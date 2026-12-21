/* 交互层：三关共用「先作答 → 提交后讲原因 → 答错定位卡点 → 统计掌握度」 */
(function () {
  'use strict';
  const R = window.NORM_RULES;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const levelOrder = ['1NF', '2NF', '3NF', 'BCNF'];
  const fdHTML = F => F.map(fd => `<span class="fd">${esc(fd.l.join(''))} → ${esc(fd.r.join(''))}</span>`).join('');

  // ---------- 通用：反馈样式 ----------
  function say(el, msg, kind) { el.textContent = msg; el.className = 'feedback' + (kind ? ' ' + kind : ''); }

  // ---------- 关卡一：范式判定 ----------
  const nf = { i: 0, picked: null, answered: false, right: 0, wrong: 0 };
  function nfLoad() {
    const c = R.nfCases[nf.i];
    const j = R.judgeNF(c.U, c.F);
    nf.answer = j.level; nf.judge = j;
    nf.picked = null; nf.answered = false;
    $('nf-progress').textContent = `第 ${nf.i + 1} / ${R.nfCases.length} 题`;
    $('nf-note').textContent = c.note;
    $('nf-attrs').textContent = c.U.join('、');
    $('nf-fd').innerHTML = fdHTML(c.F);
    $('nf-choices').querySelectorAll('button').forEach(b => {
      b.className = ''; b.disabled = false;
    });
    $('nf-submit').disabled = false; $('nf-submit').hidden = false;
    $('nf-hint').disabled = false; $('nf-hint').hidden = false;
    $('nf-next').hidden = true;
    say($('nf-feedback'), '先自己判断：它卡在 1NF→2NF→3NF→BCNF 的哪一级？');
    nfRenderBadges();
  }
  function nfRenderBadges() {
    $('nf-result').innerHTML = `<span class="badge">答对 ${nf.right}</span><span class="badge">答错 ${nf.wrong}</span>` +
      (nf.i >= R.nfCases.length ? `<span class="badge ${nf.wrong === 0 ? 'good' : ''}">${nf.wrong === 0 ? '全部一遍过' : '已纠错 ' + nf.wrong + ' 次'}</span>` : '');
  }
  function nfExplain(level) {
    const j = nf.judge, c = R.nfCases[nf.i];
    let s = `候选码：${j.keys.map(k => '（' + k.join(',') + '）').join('、')}；非主属性：${j.nonPrime.join('、') || '无'}。`;
    if (level === '1NF') s += ' 属性都是原子的，满足 1NF。';
    else if (level === '2NF') s += ' 无非主属性对码的部分依赖，达到 2NF。';
    else if (level === '3NF') s += ' 非主属性既不部分也不传递依赖码，达到 3NF。';
    else s += ' 每个非平凡依赖的决定因素都含码，达到 BCNF。';
    // 说明止步原因
    if (j.violate2) s += ` 但存在部分依赖：${j.violate2.det.join('')} → ${j.violate2.dep}，所以到不了 2NF。`;
    else if (j.violate3) s += ` 但存在传递依赖：${j.violate3.det.join('')} → ${j.violate3.dep}（其决定因素不是码），所以到不了 3NF。`;
    else if (j.violateB) s += ` 但依赖 ${j.violateB.det.join('')} → ${j.violateB.dep.join('')} 的决定因素不含码，所以到不了 BCNF。`;
    return s;
  }
  function nfSubmit() {
    if (nf.answered) return;
    if (!nf.picked) { say($('nf-feedback'), '请先选一个范式等级再提交。', 'hint'); return; }
    nf.answered = true;
    const correct = nf.picked === nf.answer;
    const c = R.nfCases[nf.i];
    $('nf-choices').querySelectorAll('button').forEach(b => {
      b.classList.add('locked'); b.disabled = true;
      if (b.dataset.nf === nf.answer) b.classList.add('correct');
      else if (b.dataset.nf === nf.picked) b.classList.add('wrong');
    });
    if (correct) {
      nf.right++;
      say($('nf-feedback'), `✓ 正确！最高范式是 ${nf.answer}。${nfExplain()}`, 'ok');
    } else {
      nf.wrong++;
      const reason = (c.reasons && c.reasons[nf.picked]) || '再对照下面的逐级原因想想。';
      say($('nf-feedback'), `✗ 你选了 ${nf.picked}，但正确答案是 ${nf.answer}。${reason}\n\n逐级分析：${nfExplain()}`, 'bad');
    }
    $('nf-submit').hidden = true;
    $('nf-hint').hidden = true;
    $('nf-next').hidden = false;
    nfRenderBadges();
  }
  function nfNext() {
    if (nf.i >= R.nfCases.length - 1) {
      $('nf-feedback').textContent = `本关结束：答对 ${nf.right} 题，答错 ${nf.wrong} 题。`;
      $('nf-next').hidden = true;
      return;
    }
    nf.i++; nfLoad();
  }
  $('nf-choices').addEventListener('click', e => {
    const b = e.target.closest('button[data-nf]'); if (!b || nf.answered) return;
    nf.picked = b.dataset.nf;
    $('nf-choices').querySelectorAll('button').forEach(x => x.classList.toggle('picked', x === b));
  });
  $('nf-submit').addEventListener('click', nfSubmit);
  $('nf-hint').addEventListener('click', () => {
    const p = levelOrder.indexOf(nf.answer);
    const hint = p === 0 ? '看非主属性有没有只依赖码的一部分。' :
      p === 1 ? '已满足 2NF；再看非主属性有没有传递依赖码。' :
        p === 2 ? '已满足 3NF；再看每个依赖的左部是不是都含码。' :
          '四个条件都满足，往最高了猜。';
    say($('nf-feedback'), '提示：' + hint, 'hint');
  });
  $('nf-next').addEventListener('click', nfNext);

  // ---------- 关卡二：属性闭包 ----------
  const cl = { i: 0, picked: new Set(), answered: false, right: 0, wrong: 0 };
  function clLoad() {
    const c = R.closureCases[cl.i];
    cl.case = c; cl.answer = c.answer.slice().sort().join('');
    cl.picked = new Set(); cl.answered = false;
    $('cl-progress').textContent = `第 ${cl.i + 1} / ${R.closureCases.length} 题`;
    $('cl-U').textContent = c.U.join('、');
    $('cl-F').innerHTML = fdHTML(c.F);
    $('cl-X').textContent = '（' + c.X.join('、') + '）⁺ = ?';
    $('cl-attrs').innerHTML = c.U.map(a => `<button data-cl="${esc(a)}">${esc(a)}</button>`).join('');
    $('cl-submit').disabled = false; $('cl-submit').hidden = false;
    $('cl-hint').disabled = false; $('cl-hint').hidden = false; $('cl-next').hidden = true;
    say($('cl-feedback'), '勾选所有属于闭包的属性（提示：X 自身一定在里面）。');
    clBadges();
  }
  function clBadges() {
    $('cl-result').innerHTML = `<span class="badge">答对 ${cl.right}</span><span class="badge">答错 ${cl.wrong}</span>`;
  }
  // 逐步展示闭包推导链，作为讲解
  function clSteps() {
    const c = cl.case, res = new Set(c.X), steps = [];
    steps.push('初始：' + [...res].join(''));
    let changed = true;
    while (changed) {
      changed = false;
      for (const fd of c.F) {
        if (fd.l.every(a => res.has(a))) {
          const add = fd.r.filter(b => !res.has(b));
          if (add.length) { add.forEach(b => res.add(b)); steps.push(`由 ${fd.l.join('')}→${fd.r.join('')} 加入 ${add.join('')}：${[...res].join('')}`); changed = true; }
        }
      }
    }
    return steps.join('；');
  }
  function clSubmit() {
    if (cl.answered) return;
    if (!cl.picked.size) { say($('cl-feedback'), '请至少勾选属性（X 自身也要选）。', 'hint'); return; }
    cl.answered = true;
    const got = [...cl.picked].sort().join('');
    const ans = $('cl-attrs').querySelectorAll('button');
    ans.forEach(b => {
      b.classList.add('locked'); b.disabled = true;
      if (cl.answer.includes(b.dataset.cl)) b.classList.add('correct');
      else if (cl.picked.has(b.dataset.cl)) b.classList.add('wrong');
    });
    const chain = clSteps();
    if (got === cl.answer) { cl.right++; say($('cl-feedback'), `✓ 正确！X⁺ = {${cl.answer.split('').join(', ')}}。推导：${chain}。${cl.case.note}`, 'ok'); }
    else {
      cl.wrong++;
      const miss = cl.answer.split('').filter(a => !cl.picked.has(a));
      const extra = [...cl.picked].filter(a => !cl.answer.includes(a));
      let why = '';
      if (miss.length) why += `漏了 ${miss.join('、')}——它们能由已有属性经 F 推出。`;
      if (extra.length) why += `多选了 ${extra.join('、')}——它们无法从 X 推出。`;
      say($('cl-feedback'), `✗ 闭包是 {${cl.answer.split('').join(', ')}}。${why}\n推导：${chain}。`, 'bad');
    }
    $('cl-submit').hidden = true; $('cl-hint').hidden = true; $('cl-next').hidden = false;
    clBadges();
  }
  function clNext() {
    if (cl.i >= R.closureCases.length - 1) { $('cl-feedback').textContent = `本关结束：答对 ${cl.right} 题，答错 ${cl.wrong} 题。`; $('cl-next').hidden = true; return; }
    cl.i++; clLoad();
  }
  $('cl-attrs').addEventListener('click', e => {
    const b = e.target.closest('button[data-cl]'); if (!b || cl.answered) return;
    const a = b.dataset.cl;
    if (cl.picked.has(a)) { cl.picked.delete(a); b.classList.remove('picked'); }
    else { cl.picked.add(a); b.classList.add('picked'); }
  });
  $('cl-submit').addEventListener('click', clSubmit);
  $('cl-hint').addEventListener('click', () => {
    const c = cl.case;
    // 找出 X 直接/间接能推出的第一个属性作提示
    const first = c.F.find(fd => fd.l.every(a => c.X.includes(a) || R.closure(c.X, c.F).has(a)) && !c.X.includes(fd.r[0]));
    say($('cl-feedback'), '提示：从 X 出发，找左部已被包含的那条依赖，把它的右部加进来，反复做。', 'hint');
  });
  $('cl-next').addEventListener('click', clNext);

  // ---------- 关卡三：候选码 ----------
  const ky = { i: 0, picked: null, answered: false, right: 0, wrong: 0 };
  function kyLoad() {
    const c = R.keyCases[ky.i];
    ky.case = c;
    const allKeys = R.candidateKeys(c.U, c.F).map(k => k.slice().sort().join(''));
    ky.allKeys = allKeys;
    ky.picked = null; ky.answered = false;
    $('ky-progress').textContent = `第 ${ky.i + 1} / ${R.keyCases.length} 题`;
    $('ky-U').textContent = c.U.join('、');
    $('ky-F').innerHTML = fdHTML(c.F);
    $('ky-choices').innerHTML = c.options.map((opt, idx) => `<button data-ky="${idx}">（${esc(opt.join(', '))}）</button>`).join('');
    ky.case.optionKeys = c.options.map(o => o.slice().sort().join(''));
    ky.answer = kstr(c.answer);
    $('ky-submit').disabled = false; $('ky-submit').hidden = false;
    $('ky-hint').disabled = false; $('ky-hint').hidden = false; $('ky-next').hidden = true;
    say($('ky-feedback'), '候选码 = 能决定全部属性、且去掉任一属性就不行的极小集合。');
    kyBadges();
  }
  function kstr(a) { return a.slice().sort().join(''); }
  function kyBadges() { $('ky-result').innerHTML = `<span class="badge">答对 ${ky.right}</span><span class="badge">答错 ${ky.wrong}</span>`; }
  function kySubmit() {
    if (ky.answered) return;
    if (ky.picked === null) { say($('ky-feedback'), '请先选一组属性再提交。', 'hint'); return; }
    ky.answered = true;
    const chosenKey = ky.case.optionKeys[ky.picked];
    const correct = chosenKey === ky.answer;
    const btns = $('ky-choices').querySelectorAll('button');
    btns.forEach((b, idx) => {
      b.classList.add('locked'); b.disabled = true;
      if (ky.case.optionKeys[idx] === ky.answer) b.classList.add('correct');
      else if (idx === ky.picked) b.classList.add('wrong');
    });
    const c = ky.case;
    let detail = `全部候选码：${ky.allKeys.map(k => '（' + k.split('').join(',') + '）').join('、')}。`;
    detail += `其中（${c.answer.join(', ')}）⁺ = {${[...R.closure(c.answer, c.F)].sort().join(',')}}，能决定全部属性。`;
    if (correct) { ky.right++; say($('ky-feedback'), `✓ 正确！${detail} ${c.note}`, 'ok'); }
    else {
      ky.wrong++;
      const isSuper = c.options[ky.picked].slice().sort().join('') === ky.answer;
      say($('ky-feedback'), `✗ 正确答案是（${c.answer.join(', ')}）。${detail} ${c.note}\n想想两个条件：能推出全部属性，且极小（去掉任一属性就不行）。`, 'bad');
    }
    $('ky-submit').hidden = true; $('ky-hint').hidden = true; $('ky-next').hidden = false;
    kyBadges();
  }
  function kyNext() {
    if (ky.i >= R.keyCases.length - 1) { $('ky-feedback').textContent = `本关结束：答对 ${ky.right} 题，答错 ${ky.wrong} 题。`; $('ky-next').hidden = true; return; }
    ky.i++; kyLoad();
  }
  $('ky-choices').addEventListener('click', e => {
    const b = e.target.closest('button[data-ky]'); if (!b || ky.answered) return;
    ky.picked = Number(b.dataset.ky);
    $('ky-choices').querySelectorAll('button').forEach(x => x.classList.toggle('picked', x === b));
  });
  $('ky-submit').addEventListener('click', kySubmit);
  $('ky-hint').addEventListener('click', () => {
    const c = ky.case;
    const forced = c.U.filter(a => !c.F.some(fd => fd.r.includes(a)));
    say($('ky-feedback'), '提示：' + (forced.length ? `属性 ${forced.join('、')} 从不出现在任何依赖右部，必然属于每个候选码；再用闭包补齐。` : '对每个选项算闭包，能覆盖全部属性且极小才是候选码。'), 'hint');
  });
  $('ky-next').addEventListener('click', kyNext);

  // ---------- 标签切换（单点绑定，统一高亮 + 显隐） ----------
  const views = { nf: 'nf-view', cl: 'cl-view', ky: 'ky-view' };
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
    for (const [k, id] of Object.entries(views)) $(id).hidden = (k !== v);
  }));

  // 初始化
  nfLoad(); clLoad(); kyLoad();
})();
