(function () {
  'use strict';

  const MODULES = window.DESKTOP_MODULES || [];
  const $ = id => document.getElementById(id);
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>';
  const svg = p => '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' + p + '</svg>';
  const KEY = 'workbench_visited_v1';

  let visited = {};
  try { visited = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { visited = {}; }

  /* 统计 */
  const ready = MODULES.filter(m => m.status === 'ready');
  const groups = Array.from(new Set(MODULES.map(m => m.group)));
  const statValues = [MODULES.length, ready.length, groups.length];
  document.querySelectorAll('#stats b[data-count]').forEach((el, i) => {
    const target = statValues[i] || 0;
    const t0 = performance.now();
    (function frame(now) {
      const p = Math.min((now - t0) / 850, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame);
    })(performance.now());
  });

  /* 分类筛选 */
  const filters = $('filters');
  let activeGroup = '全部';
  ['全部'].concat(groups).forEach(group => {
    const b = document.createElement('button');
    b.textContent = group;
    if (group === activeGroup) b.classList.add('on');
    b.addEventListener('click', () => {
      activeGroup = group;
      filters.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      render();
    });
    filters.appendChild(b);
  });

  /* 搜索 + 渲染 */
  const grid = $('grid');
  const empty = $('empty');
  const q = $('q');
  q.addEventListener('input', render);

  function render() {
    const kw = q.value.trim().toLowerCase();
    const list = MODULES.filter(m => {
      const groupOk = activeGroup === '全部' || m.group === activeGroup;
      const hay = (m.title + m.subtitle + m.desc + m.group + m.tags.join(' ')).toLowerCase();
      return groupOk && (!kw || hay.includes(kw));
    });
    grid.innerHTML = '';
    list.forEach((m, i) => {
      const isSoon = m.status === 'soon';
      const el = document.createElement(isSoon ? 'div' : 'a');
      el.className = 'card' + (visited[m.id] ? ' visited' : '') + (isSoon ? ' soon' : '');
      if (!isSoon) el.href = m.path;
      el.style.setProperty('--accent', m.color);
      el.style.animationDelay = Math.min(i * 55, 400) + 'ms';
      const stats = (m.stats || []).map(s =>
        '<span class="stat-chip"><b>' + s.value + '</b> ' + s.label + '</span>'
      ).join('');
      el.innerHTML =
        '<div class="card-top"><div class="icon">' + svg(m.icon) + '</div>' +
        '<span class="group">' + m.group + '</span></div>' +
        '<h3>' + m.title + (isSoon ? '<span class="soon-tag">筹备中</span>' : '') + '</h3>' +
        '<p class="subtitle">' + m.subtitle + '</p>' +
        '<p class="desc">' + m.desc + '</p>' +
        '<div class="stats-row">' + stats + '</div>' +
        '<div class="card-foot"><span class="meta">' +
        (isSoon ? '配置就绪后即可进入' : (visited[m.id] ? '已访问 · 再次进入' : '点击进入模块')) +
        '</span>' +
        '<span class="go">' + (isSoon ? '敬请期待' : '进入模块') + (isSoon ? '' : ARROW) + '</span></div>';
      if (!isSoon) {
        el.addEventListener('click', () => {
          visited[m.id] = true;
          try { localStorage.setItem(KEY, JSON.stringify(visited)); } catch (e) {}
        });
      }
      grid.appendChild(el);
    });
    empty.hidden = list.length > 0;
  }

  render();
})();
