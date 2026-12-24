(function () {
  'use strict';
  const R = window.EXAM_MIX_RULES;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const CATS = ['A', 'B', 'C', 'D'];
  const CAT_NAME = { A: '任务A·算法程序', B: '任务B·数据库', C: '任务C·系统设计', D: '任务D·基础综合' };
  const FIRST_KEY = 'ruanke_exammix_first_v1';
  const PLAN_KEY = 'ruanke_exammix_plan_v1';

  /* 每类 4 题索引 0..3，三套卷各取 2 题；卷 3 交叉并逆序，作为变式复测 */
  const PAPERS = [
    { name: '卷一 · 基础组合', pick: i => [i * 4, i * 4 + 1], reverse: false },
    { name: '卷二 · 变式组合', pick: i => [i * 4 + 2, i * 4 + 3], reverse: false },
    { name: '卷三 · 交叉复测', pick: i => [i * 4, i * 4 + 3], reverse: true }
  ];

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  let firstRecord = load(FIRST_KEY, {}); // { '<题索引>': true|false }
  let plan = load(PLAN_KEY, { dueAt: null, remind: false });

  const S = { paper: 0, idx: 0, picked: null, answered: false, paperWrong: [], t0: Date.now(), timer: null, totalAnswered: 0 };

  function paperItems(p) {
    const spec = PAPERS[p];
    let items = [];
    CATS.forEach((_, ci) => spec.pick(ci).forEach(qi => items.push({ qi, q: R.data[qi] })));
    if (spec.reverse) items.reverse();
    return items;
  }
  function curItem() { return paperItems(S.paper)[S.idx]; }
  function firstSummary() {
    const keys = Object.keys(firstRecord);
    const ok = keys.filter(k => firstRecord[k]).length;
    return { done: keys.length, ok, total: R.data.length };
  }

  function renderPlan() {
    const box = $('plan-status');
    const due = plan.dueAt ? new Date(plan.dueAt) : null;
    const overdue = due && Date.now() >= due.getTime();
    const dateStr = due ? due.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '未安排';
    let text = '复测计划：' + dateStr;
    if (!due) text += '（自愿设定，不设也不会扣分）';
    else if (overdue) text += ' · 已到期，建议换一套新卷做一次延迟回忆；休息或跳过都可以，已有记录保留';
    else text += ' · 未到期，可随时调整或关闭';
    box.textContent = text;
    $('remind-toggle').checked = !!plan.remind;
    $('banner').hidden = !(plan.remind && overdue);
    $('plan-clear').hidden = !due;
  }

  function renderMastery() {
    const f = firstSummary();
    $('mastery').textContent = f.done ? f.ok + '/' + f.done + ' 首次独立正确' : '—';
    $('cum-first').textContent = '累计首次表现：' + f.ok + '/' + f.done + '（题库共 ' + f.total + ' 题；重练不覆盖首次记录）';
    let rv = $('review');
    if (!rv) {
      rv = document.createElement('div');
      rv.id = 'review';
      rv.style.cssText = 'margin:14px 0;padding:12px 16px;border:1px solid rgba(246,200,111,.4);border-radius:12px;background:rgba(246,200,111,.08);color:#f6c86f;font-size:13px;line-height:1.7';
      const anchor = $('mastery').closest('header');
      if (anchor && anchor.after) anchor.after(rv);
      else $('mastery').parentElement.appendChild(rv);
    }
    rv.hidden = !S.paperWrong.length;
    if (S.paperWrong.length) {
      rv.innerHTML = '<b>本卷错题回顾</b><br>' + S.paperWrong.map(x => CAT_NAME[x.q.cat] + ' · ' + x.q.tag + '（第 ' + (x.idx + 1) + ' 题）').join('；') +
        '：遮住解析，换一套新卷或用自己的话复述推理。';
    }
  }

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
    const items = paperItems(S.paper);
    const x = curItem();
    $('paper-name').textContent = PAPERS[S.paper].name;
    $('progress').textContent = '第 ' + (S.idx + 1) + ' / ' + items.length + ' 题';
    $('q-meta').textContent = CAT_NAME[x.q.cat] + ' · 回链知识点：' + x.q.tag;
    $('scene').textContent = x.q.q;
    renderChoices(x.q);
    reset();
    renderPlan();
    renderMastery();
  }

  function startPaper(p) {
    S.paper = p;
    S.idx = 0;
    S.paperWrong = [];
    S.t0 = Date.now();
    if (S.timer) clearInterval(S.timer);
    S.timer = setInterval(() => {
      const sec = Math.floor((Date.now() - S.t0) / 1000);
      $('clock').textContent = '本卷用时 ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + '（仅参考，不计分）';
    }, 1000);
    render();
  }
  document.querySelectorAll('[data-paper]').forEach(b => b.addEventListener('click', () => startPaper(Number(b.dataset.paper))));

  $('submit').addEventListener('click', () => {
    const x = curItem();
    if (S.picked === null) { show('hint', '请先选择一个答案再提交。'); return; }
    if (S.answered) return;
    const right = x.q.choices[S.picked] === x.q.answer;
    const btn = $('choices').querySelector('[data-i="' + S.picked + '"]');
    if (!(x.qi in firstRecord)) firstRecord[x.qi] = right;
    save(FIRST_KEY, firstRecord);
    S.totalAnswered++;
    if (right) {
      S.answered = true;
      btn.classList.add('correct');
      show('ok', '✓ 正确！');
      $('derive').innerHTML = '<div class="step"><b>关键结论</b>：' + esc(x.q.answer) + '</div>' +
        '<div class="step"><b>逐步推理</b>：' + esc(x.q.derive) + '</div>' +
        '<div class="step alt"><b>错因回链</b>：' + esc(CAT_NAME[x.q.cat] + ' · ' + x.q.tag) + '，可回到对应专题重练。</div>';
      $('submit').disabled = true;
      $('hint').disabled = true;
      $('next').hidden = false;
    } else {
      btn.classList.add('wrong');
      if (!S.paperWrong.some(w => w.qi === x.qi)) S.paperWrong.push({ qi: x.qi, q: x.q, idx: S.idx });
      show('bad', '✗ 还不对。点「给点提示」看线索，重新选择；订正正确后才能进入下一题。');
      S.picked = null;
      $('choices').querySelectorAll('button').forEach(b => b.classList.remove('picked'));
      $('next').hidden = true;
    }
    renderMastery();
  });
  $('hint').addEventListener('click', () => show('hint', '思路：' + curItem().q.hint));
  $('next').addEventListener('click', () => {
    const items = paperItems(S.paper);
    if (S.idx + 1 >= items.length) {
      S.paperWrong = [];
      startPaper((S.paper + 1) % PAPERS.length);
      show('hint', '已进入下一套卷（题目不同，可检验是否能迁移）。首次表现不会被重练覆盖。');
    } else {
      S.idx++;
      render();
    }
  });

  /* 自愿复测计划：提醒默认关闭，休息/断签不清零 */
  document.querySelectorAll('[data-days]').forEach(b => b.addEventListener('click', () => {
    const days = Number(b.dataset.days);
    plan.dueAt = Date.now() + days * 24 * 3600 * 1000;
    save(PLAN_KEY, plan);
    renderPlan();
    show('hint', days + ' 天后可换一套新卷做一次延迟回忆。提醒默认关闭，需要时可在下方开启；随时可取消，已有记录不会清零。');
  }));
  $('remind-toggle').addEventListener('change', e => {
    plan.remind = e.target.checked;
    save(PLAN_KEY, plan);
    renderPlan();
  });
  $('plan-clear').addEventListener('click', () => {
    plan = { dueAt: null, remind: false };
    save(PLAN_KEY, plan);
    renderPlan();
    show('hint', '已关闭复测计划。你的首次表现和练习记录都保留在本机。');
  });

  startPaper(0);
})();
