(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const DAY = 24 * 3600 * 1000;
  const REC_KEY = 'review_desk_records_v1';
  const PREF_KEY = 'review_desk_pref_v1';
  const SOURCES = [
    { id: 'security', name: '信息安全情境', group: '综合营', key: 'SECURITY_RULES', path: '../games/security-game/index.html' },
    { id: 'foundations', name: '基础领域速通', group: '综合营', key: 'FOUNDATIONS_RULES', path: '../games/foundations-game/index.html' },
    { id: 'algocode', name: '算法代码补全', group: '实战营', key: 'ALGO_CODE_RULES', path: '../games/algorithm-code-game/index.html' },
    { id: 'case', name: '需求到模型案例', group: '综合营', key: 'CASE_RULES', path: '../games/case-analysis-game/index.html' },
    { id: 'exammix', name: '实战混合测验', group: '实战营', key: 'EXAM_MIX_RULES', path: '../games/exam-mix-game/index.html' },
    { id: 'fs', name: '文件系统实验室', group: '核心营', key: 'FS_RULES', path: '../games/file-system-game/index.html' },
    { id: 'maddr', name: '地址转换实验室', group: '核心营', key: 'MADDR_RULES', path: '../games/memory-address-game/index.html' },
    { id: 'pert', name: 'PERT 与关键路径', group: '综合营', key: 'PERT_RULES', path: '../games/pert-game/index.html' }
  ];

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  let records = load(REC_KEY, {});
  let pref = load(PREF_KEY, { remind: false });

  const ALL = SOURCES.flatMap(src => {
    const r = window[src.key];
    const raw = r ? (r.data || r.cases) : [];
    const arr = Array.isArray(raw) ? raw : Object.values(raw).flat();
    return arr.map((c, i) => ({
      uid: src.id + ':' + i, src: src, q: c.q, code: c.code || '',
      choices: c.choices, answer: c.answer, hint: c.hint, derive: c.derive,
      alt: c.alt || '', tag: c.tag || src.group
    }));
  });
  const selected = new Set(SOURCES.map(s => s.id));
  const S = { items: [], idx: 0, picked: null, answered: false, mode: 'mix', lastFirst: '' };

  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }
  function dueItems() {
    const now = Date.now();
    return ALL.filter(q => records[q.uid] && records[q.uid].dueAt && records[q.uid].dueAt <= now);
  }
  function updateStats() {
    const vals = Object.values(records);
    const touched = vals.filter(r => r.first !== null && r.first !== undefined).length;
    const firstOk = vals.filter(r => r.first === true).length;
    const fixed = vals.filter(r => r.corrected === true).length;
    const due = dueItems();
    $('s-touched').textContent = touched;
    $('s-first').textContent = firstOk;
    $('s-fixed').textContent = fixed;
    $('s-due').textContent = due.length;
    $('due-count').textContent = due.length + ' 题';
    $('pool-count').textContent = '题库共 ' + ALL.length + ' 题 · 已选 ' + ALL.filter(q => selected.has(q.src.id)).length + ' 题';
    $('remind').checked = !!pref.remind;
    $('banner').hidden = !(pref.remind && due.length > 0);
    $('plan-state').textContent = due.length
      ? '有 ' + due.length + ' 题已到建议复测时间；可点「只练待复测题」，也可继续别的模块，记录不清零。'
      : (touched ? '当前没有到期题；新答对的题将在 3 天后进入复测池。' : '还没有作答记录，先生成一套卷试试。');
    $('due-list').innerHTML = due.length
      ? due.slice(0, 12).map(q => '<div class="due-item"><b>' + esc(q.src.name) + '</b> · ' + esc(q.tag) + ' <span>待复测</span></div>').join('') +
        (due.length > 12 ? '<div class="due-item">另有 ' + (due.length - 12) + ' 题…</div>' : '')
      : '<p class="small">暂无到期题。休息日不累积惩罚，回来继续即可。</p>';
  }

  /* 来源选择 */
  $('sources').innerHTML = SOURCES.map(s =>
    '<label class="src on"><input type="checkbox" checked data-src="' + s.id + '">' + esc(s.name) +
    '<small>' + esc(s.group) + '</small></label>'
  ).join('');
  $('sources').addEventListener('change', e => {
    const cb = e.target.closest('input[data-src]');
    if (!cb) return;
    if (cb.checked) selected.add(cb.dataset.src);
    else selected.delete(cb.dataset.src);
    cb.closest('.src').classList.toggle('on', cb.checked);
    updateStats();
  });

  function renderChoices(q) {
    const box = $('choices');
    box.innerHTML = '';
    q.choices.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset.i = String(i);
      b.textContent = String(item);
      b.addEventListener('click', () => pick(i));
      box.appendChild(b);
    });
  }
  function show(cls, text) {
    const el = $('feedback');
    el.className = 'feedback ' + cls;
    el.textContent = text;
  }
  function reset() {
    S.answered = false;
    S.picked = null;
    $('submit').disabled = false;
    $('hint').disabled = false;
    $('next').hidden = true;
    $('feedback').className = 'feedback';
    $('feedback').textContent = '';
    $('derive').innerHTML = '';
  }
  function pick(i) {
    if (S.answered) return;
    S.picked = i;
    $('choices').querySelectorAll('button').forEach((b, j) => {
      b.classList.toggle('picked', j === i);
      if (j !== i) b.classList.remove('wrong');
    });
  }
  function render() {
    const q = S.items[S.idx];
    $('paper-title').textContent = S.mode === 'due' ? '复测卷 · 只练待复测题' : '混练卷 · 跨专题抽题';
    $('progress').textContent = '第 ' + (S.idx + 1) + ' / ' + S.items.length + ' 题';
    $('q-source').innerHTML = '来源：<a href="' + esc(q.src.path) + '">' + esc(q.src.name) + ' ↗</a>';
    $('q-tag').textContent = '知识点：' + esc(q.tag);
    $('scene').innerHTML = '<div class="qtext">' + esc(q.q) + '</div>' + (q.code ? '<pre class="code">' + esc(q.code) + '</pre>' : '');
    renderChoices(q);
    reset();
  }
  function makePaper(mode, allSources) {
    S.mode = mode;
    let pool = allSources ? ALL : ALL.filter(q => selected.has(q.src.id));
    if (mode === 'due') pool = pool.filter(q => records[q.uid] && records[q.uid].dueAt && records[q.uid].dueAt <= Date.now());
    if (!pool.length) {
      show('hint', mode === 'due' ? '当前所选范围没有到期题。先做一轮混练，或勾选更多专题。' : '请至少勾选一个专题。');
      return;
    }
    let items = shuffle(pool);
    if (mode === 'mix') items = items.slice(0, Math.min(8, items.length));
    else items = items.slice(0, Math.min(12, items.length));
    if (items[0].uid === S.lastFirst && items.length > 1) [items[0], items[1]] = [items[1], items[0]];
    S.lastFirst = items[0].uid;
    S.items = items;
    S.idx = 0;
    render();
    show('hint', mode === 'due' ? '这是只含到期题的复测卷：不看解析独立回忆，答对后顺延复测间隔。' : '已生成新卷：先独立作答，答错锁住下一题，订正后才继续。');
  }

  $('submit').addEventListener('click', () => {
    const q = S.items[S.idx];
    if (S.picked === null) { show('hint', '请先选择一个答案再提交。'); return; }
    if (S.answered) return;
    const right = q.choices[S.picked] === q.answer;
    const btn = $('choices').querySelector('[data-i="' + S.picked + '"]');
    const now = Date.now();
    const rec = records[q.uid] || { first: null, hadWrong: false, corrected: false, reviews: 0, dueAt: 0, lastAt: 0 };
    const isFirst = rec.first === null || rec.first === undefined;
    if (isFirst) {
      rec.first = right;
      rec.hadWrong = !right;
      rec.dueAt = right ? now + 3 * DAY : now;
    } else if (right) {
      rec.reviews = (rec.reviews || 0) + 1;
      rec.dueAt = now + (rec.reviews === 1 ? 7 : 14) * DAY;
    } else {
      rec.dueAt = now;
    }
    rec.lastAt = now;
    if (right && rec.hadWrong && !rec.corrected) rec.corrected = true;
    records[q.uid] = rec;
    save(REC_KEY, records);
    updateStats();

    if (right) {
      S.answered = true;
      btn.classList.add('correct');
      show('ok', isFirst ? '✓ 首次独立答对！已排入 3 天后复测。' : '✓ 复测答对！已顺延复测间隔。');
      $('derive').innerHTML = '<div class="step"><b>关键结论</b>：' + esc(q.answer) + '</div>' +
        '<div class="step"><b>逐步推理</b>：' + esc(q.derive) + '</div>' +
        (q.alt ? '<div class="step alt"><b>替代方案与权衡</b>：' + esc(q.alt) + '</div>' : '') +
        '<div class="step alt"><b>回链原关卡</b>：<a href="' + esc(q.src.path) + '" style="color:var(--blue)">' + esc(q.src.name) + ' →</a> 可查看完整讲解与同类变式。</div>';
      $('submit').disabled = true;
      $('hint').disabled = true;
      $('next').hidden = false;
    } else {
      btn.classList.add('wrong');
      show('bad', '✗ 还不对。点「给点提示」重新判断；订正正确后才能进入下一题，首次结果已被如实记录。');
      S.picked = null;
      $('choices').querySelectorAll('button').forEach(b => b.classList.remove('picked'));
      $('next').hidden = true;
    }
  });
  $('hint').addEventListener('click', () => show('hint', '思路：' + S.items[S.idx].hint));
  $('next').addEventListener('click', () => {
    if (S.idx + 1 >= S.items.length) {
      makePaper(S.mode === 'due' ? 'mix' : S.mode, false);
    } else {
      S.idx++;
      render();
    }
  });

  $('make').addEventListener('click', () => makePaper(document.querySelector('input[name="mode"]:checked').value, false));
  $('shuffle').addEventListener('click', () => makePaper(document.querySelector('input[name="mode"]:checked').value, false));
  $('go-due').addEventListener('click', () => {
    makePaper('due', true);
    $('paper').scrollIntoView({ behavior: 'smooth' });
  });
  $('remind').addEventListener('change', e => {
    pref.remind = e.target.checked;
    save(PREF_KEY, pref);
    updateStats();
  });
  $('clear').addEventListener('click', () => {
    if (!confirm('清空本机保存的首次表现、订正与复测记录？此操作不可恢复。')) return;
    records = {};
    pref = { remind: false };
    save(REC_KEY, records);
    save(PREF_KEY, pref);
    updateStats();
    show('hint', '已清空本机记录。可重新组卷开始。');
  });

  updateStats();
  makePaper('mix', false);
})();
