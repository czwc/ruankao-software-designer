(function () {
  'use strict';
  const R = window.TCP_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'seq', cases: R.data.seqCases,
      answer: c => R.seqAnswer(c),
      scene: c => '慢启动阈值 ssthresh=' + c.ssthresh + '，初始 cwnd=' + c.initCwnd + '。经过 ' + c.rounds + ' 个 RTT 后，第 ' + c.ask + ' 轮的 cwnd 是多少（单位 MSS）？',
      hint: c => 'cwnd < ssthresh 时每轮翻倍，达到后每轮 +1。写出每轮序列即可。',
      derive: (c, ans) => {
        const t = R.cwndTrace(c.ssthresh, c.initCwnd, c.rounds);
        return '<div class="step"><b>逐轮推导</b>（cwnd 与阶段）：</div>' +
          t.seq.map((v, i) => '<div class="step"><b>第' + (i + 1) + '轮</b>：' + t.phase[i] + ' → cwnd=' + v + (i === c.ask - 1 ? ' ← 题目所问' : '') + '</div>').join('') +
          '<div class="step"><b>答案</b>：第 ' + c.ask + ' 轮 cwnd = ' + ans + '</div>';
      }
    },
    {
      v: 'event', cases: R.data.eventCases,
      answer: c => R.eventAnswer(c),
      scene: c => '当前 cwnd=' + c.cwnd + '，发生拥塞事件「' + (c.event === 'timeout' ? '超时 Timeout' : '收到 3 个重复 ACK') + '」。新的 ssthresh 与 cwnd 分别是多少？',
      hint: c => c.event === 'timeout' ? '超时：ssthresh 减半、cwnd 回到 1。' : '3dup：ssthresh 减半、cwnd = ssthresh（快恢复）。',
      derive: (c, ans) => {
        const r = R.eventResponse(c.cwnd, c.event);
        return '<div class="step"><b>事件</b>：' + (c.event === 'timeout' ? '超时 Timeout' : '3 个重复 ACK') + '</div>' +
          '<div class="step"><b>ssthresh</b> = ⌊' + c.cwnd + '/2⌋ = ' + r.ssthresh + '</div>' +
          '<div class="step"><b>cwnd</b> = ' + (c.event === 'timeout' ? '1（重新慢启动）' : r.cwnd + '（快恢复，进入拥塞避免）') + '</div>' +
          '<div class="step"><b>答案</b>：' + ans + '</div>';
      }
    },
    {
      v: 'sent', cases: R.data.sentCases,
      answer: c => R.sentAnswer(c),
      scene: c => 'ssthresh=' + c.ssthresh + '，初始 cwnd=' + c.initCwnd + '。若每轮都发满窗口，前 ' + c.rounds + ' 个 RTT 累计发送多少个 MSS？',
      hint: c => '累计发送量 = 各轮 cwnd 相加。先列出每轮 cwnd 再求和。',
      derive: (c, ans) => {
        const seq = R.cwndTrace(c.ssthresh, c.initCwnd, c.rounds).seq;
        return '<div class="step"><b>各轮 cwnd</b>：' + seq.join(' + ') + '</div>' +
          '<div class="step"><b>累计</b> = ' + seq.join(' + ') + ' = ' + ans + ' MSS</div>';
      }
    }
  ];
  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, correct: 0, total: 0 }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0;
    LEVELS.forEach(L => { c += S[L.v].correct; t += S[L.v].total; });
    $('mastery').textContent = t ? c + '/' + t : '—';
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
    LEVELS.forEach(L => { $(L.v + '-view').hidden = L.v !== v; });
  }));
  function renderChoices(L, items) {
    const box = $v(L.v, 'choices'); box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[L.v] = String(i); b.textContent = String(item);
      b.addEventListener('click', () => pick(L, i));
      box.appendChild(b);
    });
  }
  function reset(L) {
    const s = S[L.v];
    s.answered = false;
    $v(L.v, 'submit').disabled = false; $v(L.v, 'hint').disabled = false;
    $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback'; $v(L.v, 'feedback').textContent = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v]; if (s.answered) return;
    s.picked = i;
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) {
    const el = $v(L.v, 'feedback'); el.className = 'feedback ' + cls; el.textContent = text;
  }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').textContent = L.scene(c);
    renderChoices(L, c.choices); reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      const ans = L.answer(c);
      const right = String(c.choices[s.picked]) === String(ans);
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + c.choices[s.picked] + '，按规则重新推一遍。');
      }
      s.answered = true; s.total++;
      if (right) s.correct++;
      $v(L.v, 'submit').disabled = true;
      if (right) $v(L.v, 'hint').disabled = true;
      $v(L.v, 'next').hidden = false;
      updateMastery();
    });
    $v(L.v, 'hint').addEventListener('click', () => show(L, 'hint', '思路：' + L.hint(L.cases[S[L.v].i])));
    $v(L.v, 'next').addEventListener('click', () => {
      const s = S[L.v]; s.i = (s.i + 1) % L.cases.length; s.picked = null; render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
