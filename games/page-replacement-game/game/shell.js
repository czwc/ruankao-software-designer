// 页面置换实验室 — 视图与输入层。规则全部来自 window.GAME_RULES + 官方 kernel。
const R = window.GAME_RULES;
const kernel = window.GAKernel(R);
const G = kernel.api;
window.__GA_READY__ = false;

const $ = (id) => document.getElementById(id);
const EMPTY = -1;
let flow = 'ready'; // ready | playing | ended | paused
let lastStatus = 'playing';
let lastConfirmed = ''; // 最近确认的动作 id，用于 data-ga-confirmed 引导见证

// ---- i18n -----------------------------------------------------------------
const I18N = {
  'zh-CN': {
    title: '页面置换实验室',
    subtitle: '内存调度挑战',
    about: '你是内存调度员。每次缺页都要决定淘汰哪一页。',
    goal: '让缺页次数尽量接近 OPT 理论最优，达标线：',
    kicker: '软考 · 操作系统 · 存储管理',
    seq: '页面访问序列',
    frames: '内存页框',
    faults: '缺页',
    hits: '命中',
    step: '进度',
    decide: '选择要淘汰的页框',
    decideHint: '提示：淘汰「未来最晚才会用到、或以后再也不用的页」是最优解（OPT）。',
    advance: '命中！进入下一页',
    load: '有空闲页框，装入',
    autoHint: '自动淘汰(FIFO)',
    start: '开始调度',
    restart: '再来一局',
    win: '调度达标',
    lose: '超出达标线',
    causeWin: '你的淘汰决策接近理论最优，内存调度合格。',
    causeLose: '缺页次数超过达标线，试试用 OPT 思路：淘汰未来最晚使用的页。',
    result: '本局结算',
    you: '你的缺页',
    opt: 'OPT 最优',
    lru: 'LRU',
    fifo: 'FIFO',
    decisions: '淘汰决策',
    correct: '命中最优',
    nextAccess: '下一个访问',
    current: '当前',
    visited: '已访问',
    upcoming: '待访问',
    hitLabel: '命中',
    faultLabel: '缺页',
    loaded: '装入',
    evicted: '淘汰',
    locale: 'EN',
    resume: '继续',
    paused: '已暂停',
    pause: '暂停',
    resume: '继续',
    paused: '已暂停',
    howto: '玩法',
    howtoBody: '页面不在内存就是「缺页」。内存满时必须淘汰一页再装入。你的目标：用最少的缺页完成整条访问序列。结算会对比 OPT / LRU / FIFO。',
    close: '知道了',
    fair: '公平提示：本页刚刚被使用，淘汰它通常代价高。',
  },
  en: {
    title: 'Page Replacement Lab',
    subtitle: 'Memory Scheduling Challenge',
    about: 'You are the memory scheduler. On every page fault, decide which page to evict.',
    goal: 'Keep page faults close to the OPT bound. Target: ',
    kicker: 'Software Exam · OS · Memory',
    seq: 'Reference string',
    frames: 'Memory frames',
    faults: 'Faults',
    hits: 'Hits',
    step: 'Progress',
    decide: 'Choose a frame to evict',
    decideHint: 'Hint: evict the page used farthest in the future, or never again (OPT).',
    advance: 'Hit! Next page',
    load: 'Free frame available — load',
    autoHint: 'Auto evict (FIFO)',
    start: 'Start scheduling',
    restart: 'Play again',
    win: 'Target met',
    lose: 'Over target',
    causeWin: 'Your evictions stayed close to the theoretical optimum. Scheduling passed.',
    causeLose: 'Faults exceeded the target. Try OPT: evict the page used farthest in the future.',
    result: 'Run summary',
    you: 'Your faults',
    opt: 'OPT',
    lru: 'LRU',
    fifo: 'FIFO',
    decisions: 'Evictions',
    correct: 'Optimal picks',
    nextAccess: 'Next access',
    current: 'Current',
    visited: 'Visited',
    upcoming: 'Upcoming',
    hitLabel: 'Hit',
    faultLabel: 'Fault',
    loaded: 'loaded',
    evicted: 'evicted',
    locale: 'ZH',
    resume: 'Resume',
    paused: 'Paused',
    pause: 'Pause',
    resume: 'Resume',
    paused: 'Paused',
    howto: 'How to play',
    howtoBody: 'A page not in memory is a fault. When memory is full, evict one page before loading. Goal: finish the reference string with as few faults as possible. Results compare OPT / LRU / FIFO.',
    close: 'Got it',
    fair: 'Fair hint: this page was just used; evicting it is usually costly.',
  },
};
let locale = 'zh-CN';
const t = (k) => (I18N[locale] || I18N['zh-CN'])[k] || k;

function currentLocale() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && I18N[q]) return q;
  return 'zh-CN';
}
locale = currentLocale();

// ---- render ----------------------------------------------------------------
function pageColor(p) {
  const palette = ['#6a97ff', '#4ade9f', '#ffc061', '#ff8296', '#b388ff', '#4fd3e0', '#e0e6f5'];
  return palette[p % palette.length];
}

let seqCells = [];
let seqKey = '';
function renderSeq(S) {
  const seqEl = $('seq');
  const key = S.seed + ':' + S.seq.join(',');
  if (key !== seqKey) {
    // 序列变化时才重建 DOM（reset），后续步骤只更新 class —— 降低点击响应时间
    seqEl.innerHTML = '';
    seqCells = S.seq.map((p, i) => {
      const cell = document.createElement('span');
      cell.className = 'seq-cell';
      cell.style.setProperty('--pc', pageColor(p));
      cell.textContent = p;
      cell.title = `#${i + 1}`;
      seqEl.appendChild(cell);
      return cell;
    });
    seqKey = key;
  }
  seqCells.forEach((cell, i) => {
    const cls = 'seq-cell' + (i < S.i ? ' visited' : i === S.i ? ' current' : '');
    if (cell.className !== cls) cell.className = cls;
    if (i === S.i) cell.setAttribute('data-ga-current', 'true');
    else cell.removeAttribute('data-ga-current');
  });
}

function renderFrames(S) {
  const wrap = $('frames');
  wrap.innerHTML = '';
  const legal = G.legalActions();
  const evictable = new Set(legal.filter((a) => a.id.startsWith('evict-')).map((a) => Number(a.id.slice(6))));
  S.frames.forEach((p, k) => {
    const f = document.createElement('div');
    const isEmpty = p === EMPTY;
    f.className = 'frame' + (isEmpty ? ' empty' : '') + (evictable.has(k) ? ' evictable' : '');
    f.style.setProperty('--pc', isEmpty ? '#3a4052' : pageColor(p));
    const num = document.createElement('div');
    num.className = 'frame-num';
    num.textContent = isEmpty ? '—' : p;
    const cap = document.createElement('div');
    cap.className = 'frame-cap';
    cap.textContent = isEmpty ? t('nextAccess') : `#${k + 1}`;
    f.appendChild(num);
    f.appendChild(cap);
    wrap.appendChild(f);
  });
}

function renderStats(S) {
  $('stat-faults').textContent = S.faults;
  $('stat-hits').textContent = S.hits;
  $('stat-progress').textContent = `${S.i}/${S.seq.length}`;
  const pct = Math.round((S.i / S.seq.length) * 100);
  $('progress-fill').style.width = pct + '%';
  $('target-val').textContent = S.target;
}

function renderDecision(S) {
  const panel = $('decision');
  const legal = G.legalActions();
  panel.innerHTML = '';
  const status = G.status();

  if (status !== 'playing') return;

  if (legal.length === 1 && (legal[0].id === 'advance' || legal[0].id === 'load')) {
    const b = document.createElement('button');
    b.className = 'action primary';
    b.setAttribute('data-ga-action', legal[0].id);
    b.setAttribute('data-ga-prompt', legal[0].id);
    b.textContent = legal[0].id === 'advance' ? t('advance') : t('load');
    panel.appendChild(b);
  } else {
    const head = document.createElement('p');
    head.className = 'decide-title';
    head.textContent = t('decide');
    panel.appendChild(head);
    legal.forEach((a) => {
      if (a.id === 'auto') {
        const b = document.createElement('button');
        b.className = 'action auto';
        b.setAttribute('data-ga-action', 'auto');
        b.setAttribute('data-ga-prompt', 'auto');
        b.textContent = t('autoHint') || '自动(FIFO)';
        panel.appendChild(b);
        return;
      }
      const k = Number(a.id.slice(6));
      const b = document.createElement('button');
      b.className = 'action evict';
      b.setAttribute('data-ga-action', a.id);
      b.setAttribute('data-ga-prompt', a.type || a.id);
      b.style.setProperty('--pc', pageColor(S.frames[k]));
      const page = document.createElement('span');
      page.className = 'evict-page';
      page.textContent = S.frames[k];
      const label = document.createElement('span');
      label.textContent = `${t('evicted')} #${k + 1}`;
      b.appendChild(page);
      b.appendChild(label);
      panel.appendChild(b);
    });
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = t('decideHint');
    panel.appendChild(hint);
  }
}

function renderResult(S) {
  const status = G.status();
  if (status === 'playing') {
    $('result').hidden = true;
    $('board').removeAttribute('aria-hidden');
    $('board').style.visibility = '';
    $('mast').removeAttribute('aria-hidden');
    $('mast').style.visibility = '';
    return;
  }
  $('result').hidden = false;
  // 结算覆盖层打开时隐藏底层面板与页眉，避免可见文字被覆盖层遮挡的误判
  $('board').setAttribute('aria-hidden', 'true');
  $('board').style.visibility = 'hidden';
  $('mast').setAttribute('aria-hidden', 'true');
  $('mast').style.visibility = 'hidden';
  const won = status === 'won';
  $('result').className = 'result-overlay ' + (won ? 'won' : 'lost');
  $('result-title').textContent = won ? t('win') : t('lose');
  $('result-cause').textContent = won ? t('causeWin') : t('causeLose');
  $('result-cause').setAttribute('data-ga-cause', won ? 'target-met' : 'over-target');

  const rows = [
    [t('you'), S.faults, 'you'],
    [t('opt'), S.optFaults, 'opt'],
    [t('lru'), S.lruFaults, 'lru'],
    [t('fifo'), S.fifoFaults, 'fifo'],
  ];
  $('result-rows').innerHTML = rows.map(([label, v, cls]) =>
    `<div class="rrow ${cls}"><span>${label}</span><b>${v}</b></div>`).join('');
  $('result-extra').textContent = `${t('decisions')}: ${S.decisions} · ${t('correct')}: ${S.correct}`;
}

function renderActivity(S) {
  const el = $('activity');
  const map = {
    hit: `${t('hitLabel')} · ${S.seq[S.i - 1]}`,
    load: `${t('loaded')} · ${S.seq[S.i - 1]}`,
    evict: `${t('evicted')} → ${t('loaded')} · ${S.seq[S.i - 1]}`,
    'evict-auto': `FIFO ${t('evicted')} → ${t('loaded')} · ${S.seq[S.i - 1]}`,
  };
  el.textContent = map[S.notice] || '—';
  el.dataset.kind = S.notice || '';
  // 引导见证：确认动作后标记，下一个动作的 prompt 会自然变化形成 next cue
  if (lastConfirmed) el.setAttribute('data-ga-confirmed', lastConfirmed);
  else el.removeAttribute('data-ga-confirmed');
}

function render() {
  const S = G.state();
  if (!S) return;
  // controls 契约：把流程状态同步到 <html data-ga-state>
  const stateName = flow === 'ready' ? 'ready' : flow === 'paused' ? 'paused' : (G.status() !== 'playing' ? 'ended' : 'playing');
  document.documentElement.dataset.gaState = stateName;
  renderSeq(S);
  renderFrames(S);
  renderStats(S);
  renderDecision(S);
  renderActivity(S);
  renderResult(S);
  const status = G.status();
  lastStatus = status;
  if (status !== 'playing') flow = 'ended';
}

// ---- flow ------------------------------------------------------------------
function readSeed() {
  const q = new URLSearchParams(location.search);
  const s = Number(q.get('seed'));
  return Number.isFinite(s) && s > 0 ? s : (Date.now() % 100000) + 1;
}

function begin() {
  const seed = readSeed();
  G.reset(seed);
  $('ready').hidden = true;
  $('result').hidden = true;
  $('end').hidden = true;
  $('board').style.visibility = '';
  $('mast').style.visibility = '';
  $('board').removeAttribute('aria-hidden');
  $('mast').removeAttribute('aria-hidden');
  window.__GA_READY__ = true;
  setFlow('playing');
  render();
}

function doRestart() {
  $('result').hidden = true;
  $('end').hidden = true;
  begin();
}

// ---- events ----------------------------------------------------------------
kernel.on((ev) => {
  if (ev === 'reset' || ev === 'restore') { render(); return; }
  if (ev === 'step') { render(); return; }
});

function setFlow(next) {
  flow = next;
  $('menu').hidden = next !== 'paused';
  $('pause').style.visibility = next === 'playing' ? '' : 'hidden';
  document.documentElement.dataset.gaState = next === 'ready' ? 'ready' : next === 'paused' ? 'paused' : (G.status() !== 'playing' ? 'ended' : 'playing');
}

function pauseGame() { if (flow === 'playing') setFlow('paused'); }
function resumeGame() { if (flow === 'paused') setFlow('playing'); }
function resetGame() {
  // reset 回到 ready：重新开始并展示引导层
  $('menu').hidden = true;
  $('result').hidden = true;
  $('end').hidden = true;
  begin();
  $('ready').hidden = false;
  setFlow('ready');
}

document.addEventListener('click', (e) => {
  const actionBtn = e.target.closest('[data-ga-action]');
  if (actionBtn && flow === 'playing') {
    const id = actionBtn.getAttribute('data-ga-action');
    lastConfirmed = id;
    G.step(id);
    render();
    return;
  }
  // 引导/流程控件（用 closest 覆盖按钮内的子元素）
  const ui = e.target.closest('[data-ga-ui]');
  const uiName = ui && ui.getAttribute('data-ga-ui');
  if (uiName === 'start') begin();
  else if (uiName === 'pause') pauseGame();
  else if (uiName === 'resume') resumeGame();
  else if (uiName === 'reset') resetGame();
  else if (uiName === 'restart') doRestart();
  else {
    const id = e.target.closest('button')?.id;
    if (id === 'locale') toggleLocale();
    else if (id === 'howto-btn') $('howto').hidden = false;
    else if (id === 'howto-close') $('howto').hidden = true;
    else if (id === 'end-restart') doRestart();
  }
});

// 键盘：Enter 开始、Escape 切换暂停、R 在暂停/结束时重来
document.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea')) return;
  if (e.key === 'Enter' && flow === 'ready') { e.preventDefault(); begin(); }
  else if (e.key === 'Escape' && flow === 'playing') { e.preventDefault(); pauseGame(); }
  else if (e.key === 'Escape' && flow === 'paused') { e.preventDefault(); resumeGame(); }
  else if (e.key.toLowerCase() === 'r' && (flow === 'paused' || flow === 'ended')) { e.preventDefault(); resetGame(); }
});

function toggleLocale() {
  locale = locale === 'zh-CN' ? 'en' : 'zh-CN';
  document.documentElement.lang = locale;
  const url = new URL(location.href);
  url.searchParams.set('lang', locale);
  history.replaceState(null, '', url);
  applyStaticText();
  render();
}

function applyStaticText() {
  document.title = t('title');
  $('title').textContent = t('title');
  document.querySelectorAll('[data-ga-copy="title"]').forEach((el) => { el.textContent = t('title'); });
  document.querySelectorAll('[data-ga-copy="subtitle"]').forEach((el) => { el.textContent = t('subtitle'); });
  // 只设置 ready 遮罩内的目标行；mast 里的 goal 由 goal-text + target-val 组合渲染，避免覆盖子元素
  $('ready-goal').textContent = t('goal');
  $('goal-text').textContent = t('goal');
  $('kicker').textContent = t('kicker');
  $('about').textContent = t('about');
  $('lbl-seq').textContent = t('seq');
  $('lbl-frames').textContent = t('frames');
  $('lbl-faults').textContent = t('faults');
  $('lbl-hits').textContent = t('hits');
  $('lbl-progress').textContent = t('step');
  $('start').textContent = t('start');
  $('restart').textContent = t('restart');
  $('end-restart').textContent = t('restart');
  $('locale').textContent = t('locale');
  $('result-title').textContent = G.status() === 'won' ? t('win') : t('lose');
  $('howto-title').textContent = t('howto');
  $('howto-body').textContent = t('howtoBody');
  $('howto-close').textContent = t('close');
  $('resume').textContent = t('resume');
  $('reset').textContent = t('restart');
  $('paused-title').textContent = t('paused');
}

// ---- 启动：规则与初始状态就绪后立即暴露 API -------------------------------
window.__GA__ = G;
document.documentElement.lang = locale;
const params = new URLSearchParams(location.search);
const seed = readSeed();

// 先 reset，使 state()/status() 立即可用（Game API 契约）
G.reset(seed);
flow = 'ready';
window.__GA_READY__ = true;
applyStaticText();
render();
$('ready').hidden = false;
$('pause').style.visibility = 'hidden';
document.documentElement.dataset.gaState = 'ready';

// seed 只固定随机种子，不跳过开场引导（onboarding / controls 检查需要看到 start）
// 录制可用 fast=1 跳过动画，但引导层始终呈现，点击 start 才进入游戏
void params;
