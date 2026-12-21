(function () {
  'use strict';
  const R = window.REL_RULES;
  const $ = id => document.getElementById(id);
  const LEVELS = [
    {
      v: 'select', cases: R.data.selectCases,
      answer: c => R.selectAnswer(c),
      scene: c => '对关系 ' + (c.source === 'SC' ? 'SC(Sno,Cno,Grade)' : 'S(Sno,Sname,Age)') + ' 作选择运算，条件：' + c.cond.col + ' ' + c.cond.op + ' ' + c.cond.val + '。结果是哪些元组？',
      hint: c => '选择 σ 是水平筛行：逐行判断条件 ' + c.cond.op + ' ' + c.cond.val + '，满足的整行保留。',
      derive: (c, ans) => {
        const rel = c.source === 'SC' ? R.R2 : R.R1;
        const rows = R.selectRows(rel, c.cond);
        return '<div class="step"><b>关系</b>：' + rel.attrs.join(' / ') + '</div>' +
          '<div class="step"><b>逐行判断</b> ' + c.cond.col + ' ' + c.cond.op + ' ' + c.cond.val + '：保留 ' + rows.length + ' 行</div>' +
          '<div class="step"><b>结果</b>：' + (ans || '（空）') + '</div>';
      }
    },
    {
      v: 'project', cases: R.data.projectCases,
      answer: c => R.projectAnswer(c),
      scene: c => '对关系 ' + (c.source === 'SC' ? 'SC' : 'S') + ' 作投影运算 π(' + c.cols.join(',') + ')。结果是什么（注意去重）？',
      hint: c => '投影 π 是垂直选列，只保留指定列，并自动去除重复元组。',
      derive: (c, ans) => {
        const rel = c.source === 'SC' ? R.R2 : R.R1;
        const withDup = rel.rows.map(r => c.cols.map(x => r[rel.attrs.indexOf(x)]));
        const uniq = R.projectRows(rel, c.cols);
        return '<div class="step"><b>取列</b>（去重前 ' + withDup.length + ' 行）：' + R.fmtRows(withDup) + '</div>' +
          '<div class="step"><b>去重后 ' + uniq.length + ' 行</b>：' + ans + '</div>';
      }
    },
    {
      v: 'join', cases: R.data.joinCases,
      answer: c => R.joinAnswer(c),
      scene: c => '学生 S 与选课 SC 按 Sno 作连接，输出列 ' + c.proj.join('、') + '。结果是什么？',
      hint: c => '按 Sno 相等配对：S1 匹配两条选课、S2 一条、S3 一条、S4 无选课被丢弃。',
      derive: (c, ans) => {
        const joined = R.joinRows(R.R1, R.R2, c.onCol);
        return '<div class="step"><b>按 ' + c.onCol + ' 相等配对</b>：共 ' + joined.length + ' 个组合（S4 无匹配被丢弃）</div>' +
          '<div class="step"><b>投影到 ' + c.proj.join('、') + '</b>：' + ans + '</div>';
      }
    }
  ];
  const S = {};
  LEVELS.forEach(L => { S[L.v] = { i: 0, picked: null, answered: false, correct: 0, total: 0, firstTotal: 0, firstCorrect: 0, wrongs: 0, wrongItems: [], recorded: new Set() }; });
  const $v = (v, s) => $(v + '-' + s);
  function updateMastery() {
    let c = 0, t = 0, ft = 0, fc = 0, fw = 0;
    const lines = [];
    LEVELS.forEach(L => {
      const s = S[L.v];
      c += s.correct; t += s.total;
      ft += s.firstTotal; fc += s.firstCorrect; fw += s.wrongs;
      s.wrongItems.forEach(x => { const tab=document.querySelector('[data-view="'+L.v+'"]'); const vn=tab?tab.textContent.replace(/^[①②③④⑤⑥]\s*/,''):L.v; lines.push(vn+' 第 '+(x+1)+' 题'); });
    });
    $('mastery').textContent = ft ? fc + '/' + ft + ' 首次正确 · ' + fw + ' 题订正' : '—';
    let rv = $('review');
    if (!rv) {
      rv = document.createElement('div');
      rv.id = 'review';
      rv.style.cssText = 'margin:14px 0;padding:12px 16px;border:1px solid rgba(246,200,111,.4);border-radius:12px;background:rgba(246,200,111,.08);color:#f6c86f;font-size:13px;line-height:1.7';
      const anchor = $('mastery').closest('header');
      if (anchor && anchor.after) anchor.after(rv);
      else $('mastery').parentElement.appendChild(rv);
    }
    rv.hidden = !lines.length;
    if (lines.length) rv.innerHTML = '<b>本轮错题回顾</b><br>' + lines.join('、') + '：遮住解析，换一组数据重算一遍。';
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
    $v(L.v, 'choices').querySelectorAll('button').forEach((b, j) => {
      b.classList.toggle('picked', j === i);
      if (j !== i) b.classList.remove('wrong');
    });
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
      if (s.answered) return;
      const ans = L.answer(c);
      const right = c.choices[s.picked] === ans;
      const btn = $v(L.v, 'choices').querySelector('[data-' + L.v + '="' + s.picked + '"]');
      if (!s.recorded.has(s.i)) {
        s.recorded.add(s.i);
        s.firstTotal++;
        if (right) s.firstCorrect++;
        else { s.wrongs++; s.wrongItems.push(s.i); }
      }
      s.total++;
      if (right) {
        s.correct++;
        s.answered = true;
        btn.classList.add('correct');
        show(L, 'ok', '✓ 正确！答案 ' + ans + '。');
        $v(L.v, 'derive').innerHTML = L.derive(c, ans);
        $v(L.v, 'submit').disabled = true;
        $v(L.v, 'hint').disabled = true;
        $v(L.v, 'next').hidden = false;
      } else {
        btn.classList.add('wrong');
        show(L, 'bad', '✗ 还不对。点「给点提示」看线索，重新选择；订正正确后才能进入下一题。');
        s.picked = null;
        $v(L.v, 'choices').querySelectorAll('button').forEach(b => b.classList.remove('picked'));
        $v(L.v, 'next').hidden = true;
      }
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
  window.APP = { S, LEVELS };
})();
