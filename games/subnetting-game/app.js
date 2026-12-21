/* 交互层：先作答 → 提交后展示推导 → 答错定位卡点 → 统计 */
(function () {
  'use strict';
  const R = window.NET_RULES;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function say(el, msg, kind) { el.textContent = msg; el.className = 'feedback' + (kind ? ' ' + kind : ''); }

  // 题干与“已知”区，按 ask 类型生成
  function promptFor(c) {
    if (c.ask === 'mask') return `求 CIDR 前缀 /${c.p} 对应的子网掩码。`;
    if (c.ask === 'hosts') return `一个子网的前缀是 /${c.p}，它最多能容纳多少台可用主机？`;
    if (c.ask === 'newPrefix' && c.need.type === 'subnets') return `要把 ${c.base}/${c.pp} 划分成至少 ${c.need.n} 个子网，新前缀应是多少？`;
    if (c.ask === 'newPrefix') return `要把 ${c.base}/${c.pp} 划分，使每个子网至少容纳 ${c.need.m} 台主机，新前缀应是多少？`;
    if (c.ask === 'subnetAddr') return `${c.base}/${c.pp} 划分为 /${c.newPrefix} 后，第 ${c.k} 个子网（从 0 计）的网络地址是？`;
    if (c.ask === 'network') return `IP ${c.ip}/${c.p} 所在的网络地址是？`;
    if (c.ask === 'broadcast') return `IP ${c.ip}/${c.p} 所在子网的广播地址是？`;
    if (c.ask === 'range') return `IP ${c.ip}/${c.p} 所在子网的可用主机地址范围是？`;
    if (c.ask === 'sameSubnet') return `${c.ip1} 与 ${c.ip2} 在掩码 /${c.p} 下是否属于同一子网？`;
  }
  function givenFor(c) {
    const rows = [];
    if (c.ip) rows.push(['主机 IP', c.ip]);
    if (c.ip1) { rows.push(['IP 甲', c.ip1]); rows.push(['IP 乙', c.ip2]); }
    if (c.base) rows.push(['起始网络', c.base + '/' + c.pp]);
    if (c.p) rows.push(['掩码', '/' + c.p + '（' + R.maskStr(c.p) + '）']);
    if (c.ask === 'subnetAddr') rows.push(['目标', '第 ' + c.k + ' 个子网 /' + c.newPrefix]);
    return rows.map(([k, v]) => `<div class="struct-row"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('');
  }
  function askFor(c) {
    return {
      mask: '选择对应的子网掩码：', hosts: '可用主机数为：', newPrefix: '新的前缀长度是：',
      subnetAddr: '该子网网络地址是：', network: '网络地址是：', broadcast: '广播地址是：',
      range: '可用主机范围是：', sameSubnet: '请选择：'
    }[c.ask];
  }
  function hintFor(c) {
    if (c.ask === 'mask') return `把 /${c.p} 按每 8 位一段拆开：前 ${Math.floor(c.p / 8)} 段是 255，看下一段占几位。`;
    if (c.ask === 'hosts') return `主机位是 32 − ${c.p} = ${32 - c.p} 位，算 2 的该次方再减 2。`;
    if (c.ask === 'newPrefix' && c.need.type === 'subnets') return `找最小的 b 使 2^b ≥ ${c.need.n}，新前缀 = ${c.pp} + b。`;
    if (c.ask === 'newPrefix') return `找最小的 h 使 2^h − 2 ≥ ${c.need.m}，新前缀 = 32 − h。`;
    if (c.ask === 'subnetAddr') return `每子网 ${Math.pow(2, 32 - c.newPrefix)} 个地址，起始 + ${c.k} × 块大小。`;
    if (c.ask === 'sameSubnet') return `分别把两个 IP 与掩码“与”，看网络地址是否相同。`;
    return `先算网络地址（IP 与掩码逐位“与”），再定广播和范围。`;
  }

  // 通用关卡控制器
  function makeLevel(cfg) {
    const key = cfg.key, List = cfg.list, view = key + '-view';
    const st = { i: 0, picked: null, answered: false, right: 0, wrong: 0 };
    const el = id => $(key + '-' + id);

    function load() {
      const c = List[st.i];
      st.case = c; st.answer = R.answerFor(c);
      st.picked = null; st.answered = false;
      el('progress').textContent = `第 ${st.i + 1} / ${List.length} 题`;
      el('prompt').textContent = promptFor(c);
      el('given').innerHTML = givenFor(c);
      el('ask').textContent = askFor(c);
      el('choices').innerHTML = c.options.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('');
      el('submit').disabled = false; el('submit').hidden = false;
      el('hint').disabled = false; el('hint').hidden = false;
      el('next').hidden = true;
      say(el('feedback'), '先自己算，再选一个答案提交。');
      badges();
    }
    function badges() {
      el('result').innerHTML = `<span class="badge">答对 ${st.right}</span><span class="badge">答错 ${st.wrong}</span>` +
        (st.i >= List.length - 1 && st.answered ? `<span class="badge ${st.wrong === 0 ? 'good' : ''}">${st.wrong === 0 ? '全部一遍过' : '已纠错 ' + st.wrong + ' 次'}</span>` : '');
    }
    function submit() {
      if (st.answered) return;
      if (st.picked === null) { say(el('feedback'), '请先选一个答案再提交。', 'hint'); return; }
      st.answered = true;
      const correct = st.picked === st.case.correct;
      el('choices').querySelectorAll('button').forEach(b => {
        const i = Number(b.dataset.i);
        b.classList.add('locked'); b.disabled = true;
        if (i === st.case.correct) b.classList.add('correct');
        else if (i === st.picked) b.classList.add('wrong');
      });
      const detail = R.explainFor(st.case);
      if (correct) {
        st.right++;
        say(el('feedback'), `✓ 正确！答案是 ${st.answer}。\n推导：${detail}\n（${st.case.note}）`, 'ok');
      } else {
        st.wrong++;
        say(el('feedback'), `✗ 你选的是 ${st.case.options[st.picked]}，正确答案是 ${st.answer}。\n推导：${detail}\n错因定位：${wrongLocate(st.case)}`, 'bad');
      }
      el('submit').hidden = true; el('hint').hidden = true; el('next').hidden = false;
      badges();
    }
    function wrongLocate(c) {
      if (c.ask === 'hosts' || c.ask === 'mask') return '检查主机位/1 的位数，以及“是否减 2”。';
      if (c.ask === 'newPrefix' && c.need.type === 'subnets') return '检查借位数是否取到“满足 2^b ≥ 需求”的最小值，别多借也别少借。';
      if (c.ask === 'newPrefix') return '检查主机位是否取到“满足 2^h − 2 ≥ 需求”的最小值。';
      if (c.ask === 'subnetAddr') return '注意子网编号从 0 开始，且每块大小 = 2^(32−新前缀)。';
      if (c.ask === 'sameSubnet') return '不要只比 IP 字符串，要各自算网络地址再比。';
      return '注意网络地址主机位全 0、广播地址主机位全 1，可用范围要去掉首尾。';
    }
    function next() {
      if (st.i >= List.length - 1) { say(el('feedback'), `本关结束：答对 ${st.right} 题，答错 ${st.wrong} 题。`); el('next').hidden = true; return; }
      st.i++; load();
    }
    el('choices').addEventListener('click', e => {
      const b = e.target.closest('button[data-i]'); if (!b || st.answered) return;
      st.picked = Number(b.dataset.i);
      el('choices').querySelectorAll('button').forEach(x => x.classList.toggle('picked', x === b));
    });
    el('submit').addEventListener('click', submit);
    el('hint').addEventListener('click', () => say(el('feedback'), '提示：' + hintFor(st.case), 'hint'));
    el('next').addEventListener('click', next);
    load();
  }

  makeLevel({ key: 'mk', list: R.maskCases });
  makeLevel({ key: 'sn', list: R.subnetCases });
  makeLevel({ key: 'lc', list: R.locateCases });

  // 标签切换：单点绑定
  const views = { mk: 'mk-view', sn: 'sn-view', lc: 'lc-view' };
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.view;
    document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
    for (const [k, id] of Object.entries(views)) $(id).hidden = (k !== v);
  }));
})();
