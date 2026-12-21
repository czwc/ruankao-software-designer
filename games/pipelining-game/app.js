(function () {
  'use strict';
  const R = window.PIPE_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'time', cases: R.data.timeCases,
      answer: c => R.calc(c.stages, c.n).pipeTime,
      scene: c => '某流水线共 ' + c.stages.length + ' 段，每段耗时均为 ' + c.stages[0] + ' 个时间单位，连续处理 ' + c.n + ' 个任务。求流水线的总执行时间。',
      hint: c => '套公式 T = (k + n − 1) × Δt。这里 k=' + c.stages.length + '，n=' + c.n + '，Δt=' + c.stages[0] + '。',
      derive: (c, ans) => {
        const r = R.calc(c.stages, c.n);
        return '<div class="step"><b>段数 k</b> = ' + r.k + '，<b>任务数 n</b> = ' + r.n + '，<b>周期 Δt</b> = ' + r.cycle + '</div>' +
          '<div class="step"><b>代入公式</b>：T = (k + n − 1) × Δt = (' + r.k + ' + ' + r.n + ' − 1) × ' + r.cycle + ' = ' + r.pipeTime + '</div>' +
          '<div class="step"><b>对比</b>：顺序执行需 ' + r.seqTime + '，流水线节省 ' + (r.seqTime - r.pipeTime) + '</div>';
      }
    },
    {
      v: 'metric', cases: R.data.metricCases,
      answer: c => R.metricAnswer(c),
      scene: c => '流水线 ' + c.stages.length + ' 段、每段耗时 ' + c.stages[0] + '，处理 ' + c.n + ' 个任务。求「' + R.METRIC_LABEL[c.metric] + '」（保留三位小数）。',
      hint: c => {
        const r = R.calc(c.stages, c.n);
        return '先算 T=(k+n−1)Δt=' + r.pipeTime + '，顺序时间=' + r.seqTime + '。' +
          (c.metric === 'tp' ? '吞吐率 = n / T。' : c.metric === 'speedup' ? '加速比 = 顺序时间 / T。' : '效率 = 顺序时间 / (k × T)。');
      },
      derive: (c, ans) => {
        const r = R.calc(c.stages, c.n);
        let expr = c.metric === 'tp' ? r.n + ' / ' + r.pipeTime
          : c.metric === 'speedup' ? r.seqTime + ' / ' + r.pipeTime
            : r.seqTime + ' / (' + r.k + ' × ' + r.pipeTime + ')';
        return '<div class="step"><b>流水时间 T</b> = ' + r.pipeTime + '，<b>顺序时间</b> = ' + r.seqTime + '</div>' +
          '<div class="step"><b>' + R.METRIC_LABEL[c.metric] + '</b> = ' + expr + ' = ' + ans + '</div>';
      }
    },
    {
      v: 'cycle', cases: R.data.cycleCases,
      answer: c => Math.max.apply(null, c.stages),
      scene: c => '某流水线各段耗时依次为 [' + c.stages.join(', ') + ']。这条流水线的时钟周期 Δt 是多少？',
      hint: c => '流水线的时钟周期由耗时最长的那段决定，看数组里最大的数。',
      derive: (c, ans) => '<div class="step"><b>各段耗时</b>：' + c.stages.join('、') + '</div>' +
        '<div class="step"><b>瓶颈段</b> = ' + ans + '（最大），故周期 Δt = ' + ans + '</div>'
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
    const box = $v(L.v, 'choices');
    box.innerHTML = '';
    items.forEach((item, i) => {
      const b = document.createElement('button');
      b.dataset[L.v] = String(i);
      b.textContent = String(item);
      b.addEventListener('click', () => pick(L, i));
      box.appendChild(b);
    });
  }
  function reset(L) {
    const s = S[L.v];
    s.answered = false;
    $v(L.v, 'submit').disabled = false;
    $v(L.v, 'hint').disabled = false;
    $v(L.v, 'next').hidden = true;
    $v(L.v, 'feedback').className = 'feedback';
    $v(L.v, 'feedback').textContent = '';
    $v(L.v, 'derive').innerHTML = '';
  }
  function pick(L, i) {
    const s = S[L.v];
    if (s.answered) return;
    s.picked = i;
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => b.classList.toggle('picked', j === i));
  }
  function show(L, cls, text) {
    const el = $v(L.v, 'feedback');
    el.className = 'feedback ' + cls;
    el.textContent = text;
  }
  function render(L) {
    const s = S[L.v], c = L.cases[s.i];
    $v(L.v, 'progress').textContent = '第 ' + (s.i + 1) + ' / ' + L.cases.length + ' 题';
    $v(L.v, 'scene').textContent = L.scene(c);
    renderChoices(L, c.choices);
    reset(L);
  }
  LEVELS.forEach(L => {
    $v(L.v, 'submit').addEventListener('click', () => {
      const s = S[L.v], c = L.cases[s.i];
      if (s.picked === null) { show(L, 'hint', '请先选择一个答案再提交。'); return; }
      const ans = L.answer(c);
      const right = c.choices[s.picked] === ans;
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (right) {
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案是 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 再想想。你选的是 ' + c.choices[s.picked] + '，先按提示重新算一遍。');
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
      const s = S[L.v];
      s.i = (s.i + 1) % L.cases.length;
      s.picked = null;
      render(L);
    });
    render(L);
  });
  updateMastery();
  window.APP = { S, LEVELS };
})();
