(function () {
  'use strict';
  const R = window.CACHE_RULES;
  const $ = id => document.getElementById(id);
  const wayName = w => w === 1 ? '直接映射' : (w >= 64 ? '全相联' : w + ' 路组相联');
  const LEVELS = [
    {
      v: 'part', cases: R.data.partCases,
      answer: c => R.partAnswer(c),
      scene: c => '主存地址 ' + c.addrBits + ' 位，块大小 ' + c.blockBytes + ' 字节，Cache 共 ' + c.cacheLines + ' 行，采用' + wayName(c.way) + '。求地址划分（标记/索引/块内 各占几位）。',
      hint: c => {
        const p = R.partition(c.addrBits, c.blockBytes, c.cacheLines, c.way);
        return '块内位 = log₂' + c.blockBytes + ' = ' + p.offsetBits + '；组数 = ' + p.numSets + '，索引位 = log₂' + p.numSets + ' = ' + p.indexBits + '；标记位 = ' + c.addrBits + ' − ' + p.indexBits + ' − ' + p.offsetBits + ' = ' + p.tagBits + '。';
      },
      derive: (c, ans) => {
        const p = R.partition(c.addrBits, c.blockBytes, c.cacheLines, c.way);
        return '<div class="step"><b>块内地址位</b> = log₂(' + c.blockBytes + ') = ' + p.offsetBits + '</div>' +
          '<div class="step"><b>组数</b> = ' + c.cacheLines + ' / ' + c.way + ' = ' + p.numSets + '，<b>索引位</b> = ' + p.indexBits + '</div>' +
          '<div class="step"><b>标记位</b> = ' + p.addrBits + ' − ' + p.indexBits + ' − ' + p.offsetBits + ' = ' + p.tagBits + '</div>' +
          '<div class="step"><b>划分</b>：' + p.tagBits + '/' + p.indexBits + '/' + p.offsetBits + '</div>';
      }
    },
    {
      v: 'map', cases: R.data.mapCases,
      answer: c => R.mapAnswer(c),
      scene: c => '主存第 ' + c.blockNo + ' 块，Cache 共 ' + c.cacheLines + ' 行，' + wayName(c.way) + '。该块映射到哪个行/组号？',
      hint: c => {
        const sets = c.way >= c.cacheLines ? 1 : c.cacheLines / c.way;
        return '组数 = ' + sets + '，行/组号 = 主存块号 mod 组数 = ' + c.blockNo + ' mod ' + sets + '。';
      },
      derive: (c, ans) => {
        const m = R.mapLine(c.blockNo, c.cacheLines, c.way);
        const sets = c.way >= c.cacheLines ? 1 : c.cacheLines / c.way;
        return '<div class="step"><b>组数</b> = ' + c.cacheLines + ' / ' + c.way + ' = ' + sets + '</div>' +
          '<div class="step"><b>行/组号</b> = ' + c.blockNo + ' mod ' + sets + ' = ' + m.set + '</div>' +
          '<div class="step"><b>标记</b> = ⌊' + c.blockNo + ' / ' + sets + '⌋ = ' + m.tag + '</div>';
      }
    },
    {
      v: 'hit', cases: R.data.hitCases,
      answer: c => R.hitAnswer(c),
      scene: c => '主存第 ' + c.blockNo + ' 块（Cache ' + c.cacheLines + ' 行，' + wayName(c.way) + '）。映射到行的标记应为 ' + R.mapLine(c.blockNo, c.cacheLines, c.way).tag + '，该行当前存的标记是 ' + (c.tagStored === null ? '空（有效位0）' : c.tagStored) + '。是否命中？',
      hint: c => {
        const h = R.hit(c.blockNo, c.cacheLines, c.way, c.tagStored);
        return '先算请求标记 tag = ' + h.tag + '（行号 ' + h.set + '）。再与行内存放的标记比较' + (c.tagStored === null ? '；该行为空，属于强制未命中。' : '：相等才命中。');
      },
      derive: (c, ans) => {
        const h = R.hit(c.blockNo, c.cacheLines, c.way, c.tagStored);
        return '<div class="step"><b>请求块</b> ' + c.blockNo + ' → 行号 ' + h.set + '，标记 ' + h.tag + '</div>' +
          '<div class="step"><b>行内存放标记</b>：' + (c.tagStored === null ? '空' : c.tagStored) + '</div>' +
          '<div class="step"><b>结论</b>：' + h.reason + ' → ' + ans + '</div>';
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
