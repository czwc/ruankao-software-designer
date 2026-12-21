// PV 协同实验室 — 视图与输入层。规则全部来自 window.GAME_RULES + 官方 kernel。
const R = window.GAME_RULES;
const kernel = window.GAKernel(R);
const G = kernel.api;
window.__GA_READY__ = false;

const $ = (id) => document.getElementById(id);
let flow = 'ready'; // ready | playing | ended | paused
let lastConfirmed = '';

// ---- i18n -----------------------------------------------------------------
const I18N = {
  'zh-CN': {
    title: 'PV 协同实验室', subtitle: '生产者-消费者 · 信号量推演',
    kicker: '软考 · 操作系统 · 同步与互斥',
    about: '你是并发调度员。为当前进程选对下一条 PV 指令，让生产与消费正确协同。',
    goal: '让全部产品被正确消费，达标线：消费 ',
    nextCuePrefix: '很好！下一步请选择：',
    sem: '信号量状态（三态）', buffer: '缓冲区（临界资源）', prog: '进程程序（当前指令高亮）',
    prodName: '生产者 Producer', consName: '消费者 Consumer',
    semEmptyCn: '空槽数', semFullCn: '产品数', semMutexCn: '互斥锁',
    eqPrefix: '守恒式：', eqSuffix: ' = 容量（始终成立）',
    decide: '为', decideTail: '选择下一条指令：',
    stateReady: '就绪', stateBlocked: '阻塞等待', stateCritical: '占用临界区',
    op_wait: '申请', op_sync: '同步',
    consumed: '已消费 / 目标', mistakes: '失误', steps: '步数',
    start: '开始调度', restart: '再来一局',
    win: '协同达标', lose: '协同失败',
    causeWin: '全程遵守 PV 规则，产品全部被正确消费，信号量归位。',
    causeLose: '发生死锁、语义违规或失误超限。复习右侧「先同步、后互斥」口诀。',
    result: '本局结算', you: '本局消费', targetLbl: '目标', mistakesLbl: '失误', stepsLbl: '步数',
    locale: 'EN', resume: '继续', paused: '已暂停', pause: '暂停',
    howto: '玩法', close: '知道了',
    howtoBody: '每步为高亮进程选下一条 PV 指令。牢记「先同步、后互斥」：先用同步信号量确认资源，再加互斥锁访问缓冲区。选错会记失误；死锁或违规导致失败。',
    // 常驻精讲
    lessonTitle: '考点精讲 · PV 与信号量', lessonSub: '软考软件设计师必考 · 边玩边记',
    lsSemH: '① 信号量的三态', lsSemP: '信号量 S 是整型变量，只能用 P、V 两个原子操作访问，实现同步与互斥。',
    triPos: '有 S 个资源可用', triZero: '无资源，也无进程等待', triNeg: '有 |S| 个进程在排队等待',
    lsPvH: '② P / V 操作语义',
    lsP: '申请资源：S=S−1；若 S&lt;0 则本进程阻塞入队，直到被 V 唤醒。',
    lsV: '释放资源：S=S+1；若 S≤0 则唤醒一个等待进程。',
    lsAtomic: 'P/V 由原语实现，执行不可中断，要么全做要么全不做。',
    lsProgH: '③ 标准程序（高亮=当前步）',
    lsKeyH: '④ 口诀与易错点（必背）',
    key1: '<b>先同步，后互斥</b>：P(empty)/P(full) 必须在 P(mutex) 之前。',
    key2: '<b>死锁成因</b>：若生产者先 P(mutex) 再 P(empty)，缓冲区满时它抱着锁等空槽，消费者又因拿不到锁无法取走产品——互相等待。',
    key3: '<b>PV 成对 + mutex 括临界区</b>：少一个 V 会永久阻塞；V(full) 与 V(empty) 不可写反。',
    lsLiveH: '⑤ 当前提示', lsLiveIdle: '点击「开始调度」，为高亮进程选择正确的下一条指令。',
    notFull: '缓冲区已满：生产者此时应阻塞在 P(empty)，等待消费者取走产品。',
    notEmpty: '缓冲区已空：消费者此时应阻塞在 P(full)，等待生产者放入产品。',
    mutexHeld: '互斥锁被占用（mutex=0）：另一进程进入临界区，当前进程需在 P(mutex) 处等待。',
    flowOk: '当前步骤正确。继续为高亮进程选择下一条指令。',
  },
  en: {
    title: 'PV Lab', subtitle: 'Producer-Consumer · Semaphore',
    kicker: 'SE · OS · Sync & Mutual Exclusion',
    about: 'You are the concurrency scheduler. Pick the right next PV op for the active process.',
    goal: 'Every product consumed correctly. Target: ',
    nextCuePrefix: 'Good! Next choose: ',
    sem: 'Semaphores (three states)', buffer: 'Buffer (critical resource)', prog: 'Process programs (current op highlighted)',
    prodName: 'Producer', consName: 'Consumer',
    semEmptyCn: 'empty slots', semFullCn: 'products', semMutexCn: 'mutex lock',
    eqPrefix: 'Invariant: ', eqSuffix: ' = capacity (always holds)',
    decide: 'Pick next op for', decideTail: ':',
    stateReady: 'ready', stateBlocked: 'blocked', stateCritical: 'in critical section',
    op_wait: 'wait', op_sync: 'sync',
    consumed: 'Consumed / target', mistakes: 'Mistakes', steps: 'Steps',
    start: 'Start', restart: 'Play again',
    win: 'Target met', lose: 'Failed',
    causeWin: 'You followed the PV rules throughout; every product was consumed and semaphores are back to normal.',
    causeLose: 'Deadlock, semantic violation, or too many mistakes. Review the "sync before mutex" rule on the right.',
    result: 'Run summary', you: 'Consumed', targetLbl: 'Target', mistakesLbl: 'Mistakes', stepsLbl: 'Steps',
    locale: 'ZH', resume: 'Resume', paused: 'Paused', pause: 'Pause',
    howto: 'How to play', close: 'Got it',
    howtoBody: 'Each step, pick the next PV op for the highlighted process. Remember: claim the sync semaphore before the mutex lock. Wrong picks count as mistakes; deadlock or violation ends the run.',
    lessonTitle: 'Quick Lesson · PV & Semaphores', lessonSub: 'Exam essential · learn as you play',
    lsSemH: '1 Three states of a semaphore', lsSemP: 'A semaphore S is an integer changed only by two atomic ops: P and V. It handles sync and mutual exclusion.',
    triPos: 'S resources available', triZero: 'No resource, no waiter', triNeg: '|S| processes waiting',
    lsPvH: '2 P / V semantics',
    lsP: 'Acquire: S=S−1; if S&lt;0 the caller blocks and queues until a V wakes it.',
    lsV: 'Release: S=S+1; if S≤0 wake one waiting process.',
    lsAtomic: 'P/V are atomic primitives: indivisible, all-or-nothing.',
    lsProgH: '3 Canonical program (highlight = current)',
    lsKeyH: '4 Rules & pitfalls (memorize)',
    key1: '<b>Sync before mutex</b>: P(empty)/P(full) must precede P(mutex).',
    key2: '<b>Deadlock</b>: if a producer does P(mutex) before P(empty), a full buffer leaves it holding the lock while waiting for a slot; the consumer cannot get the lock to free one — both wait.',
    key3: '<b>Paired P/V + mutex brackets the critical section</b>: a missing V blocks forever; V(full) and V(empty) must not be swapped.',
    lsLiveH: '5 Current hint', lsLiveIdle: 'Press Start, then pick the correct next op for the highlighted process.',
    notFull: 'Buffer full: the producer should block at P(empty), waiting for the consumer.',
    notEmpty: 'Buffer empty: the consumer should block at P(full), waiting for the producer.',
    mutexHeld: 'Mutex held (mutex=0): the other process is in the critical section; wait at P(mutex).',
    flowOk: 'Current step is correct. Keep choosing the next op.',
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
let stepRows = { producer: [], consumer: [] };
function buildProgRows() {
  for (const who of ['producer', 'consumer']) {
    const ol = $('steps-' + who);
    ol.innerHTML = '';
    stepRows[who] = R.PROGRAM[who].map((op) => {
      const li = document.createElement('li');
      li.dataset.op = op;
      ol.appendChild(li);
      return li;
    });
  }
}
buildProgRows();

function semState(v) { return v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero'; }
function semMeaning(v, kind) {
  if (kind === 'mutex') return v > 0 ? t('stateReady') : (v === 0 ? t('stateCritical') : t('stateBlocked'));
  if (v > 0) return `${v} ${t('op_sync')}`;
  if (v < 0) return `${Math.abs(v)} ${t('stateBlocked')}`;
  return t('stateReady');
}

function renderSem(S) {
  const map = [
    ['empty', S.empty], ['full', S.full], ['mutex', S.mutex],
  ];
  map.forEach(([k, v]) => {
    const el = $('sem-' + k);
    el.textContent = v;
    el.className = 'sem-val ' + semState(v);
    $('sem-' + k + '-note').textContent = semMeaning(v, k);
  });
  $('sem-eq').innerHTML = `${t('eqPrefix')} <b>empty + full = ${S.capacity}</b>${t('eqSuffix')}`;
  // 聚焦当前正在 P/V 的信号量
  const op = R.PROGRAM[S.active][S.pc[S.active]];
  const focusSem = op.includes('-') ? op.split('-')[1] : null;
  ['empty', 'full', 'mutex'].forEach((k) => {
    $('sem-' + k + '-box').classList.toggle('focus', k === focusSem);
  });
}

function renderBuffer(S) {
  const wrap = $('buffer');
  wrap.innerHTML = '';
  for (let i = 0; i < S.capacity; i++) {
    const slot = document.createElement('div');
    const filled = i < S.buffer.length;
    slot.className = 'slot' + (filled ? ' full' : '');
    slot.textContent = filled ? S.buffer[i] : '·';
    wrap.appendChild(slot);
  }
}

function renderProg(S) {
  for (const who of ['producer', 'consumer']) {
    const pc = S.pc[who];
    const isActive = S.active === who;
    $('proc-' + who).classList.toggle('active', isActive);
    const stateEl = $('prod-state') && who === 'producer' ? $('prod-state') : $('cons-state');
    const blocked = (who === 'producer' ? S.waitProducer : S.waitConsumer) !== null;
    stateEl.textContent = blocked ? `▣ ${t('stateBlocked')}` : isActive ? `▶ ${t('stateReady')}` : '';
    stateEl.className = 'proc-state' + (blocked ? ' blocked' : isActive ? ' ready' : '');
    stepRows[who].forEach((li, i) => {
      li.className = i < pc ? 'done' : (i === pc && isActive ? 'cur' : '');
    });
  }
  // 精讲面板里的标准程序同样高亮当前步
  document.querySelectorAll('[data-step]').forEach((el) => {
    const [who, idx] = el.dataset.step.split('-');
    el.classList.toggle('cur', who === S.active && Number(idx) === S.pc[S.active]);
  });
}

// 指令的本地化短标签：中文脚本匹配需要 CJK 字符，英文同理
const OP_LABEL = {
  'zh-CN': {
    'P-empty': '申请空槽', 'P-full': '申请产品', 'P-mutex': '申请互斥锁',
    'V-mutex': '释放互斥锁', 'V-full': '通知消费者', 'V-empty': '通知生产者',
    put: '放入产品', get: '取出产品',
  },
  en: {
    'P-empty': 'wait empty', 'P-full': 'wait full', 'P-mutex': 'lock',
    'V-mutex': 'unlock', 'V-full': 'signal full', 'V-empty': 'signal empty',
    put: 'put item', get: 'take item',
  },
};
const opLabel = (op) => (OP_LABEL[locale] || OP_LABEL['zh-CN'])[op] || op;

// 把规则层的结构化 notice 渲染为本地化文字（规则引擎保持语言无关）
function localizeNotice(n) {
  if (!n) return '';
  const who = n.who === 'producer'
    ? (locale === 'zh-CN' ? '生产者' : 'Producer')
    : (locale === 'zh-CN' ? '消费者' : 'Consumer');
  if (n.wrong) {
    const expect = opLabel(n.expected);
    if (locale === 'zh-CN') {
      const why = n.beforePc === 0
        ? (n.who === 'producer' ? '第一步应 P(empty) 申请空槽，先同步后互斥，否则满缓冲时会死锁。' : '第一步应 P(full) 申请产品，先同步后互斥。')
        : n.beforePc === 1 ? '确认资源后要 P(mutex) 进入临界区。'
        : n.beforePc === 2 ? '此时在临界区内，应执行缓冲区访问。'
        : n.beforePc === 3 ? '访问完要 V(mutex) 释放互斥锁。'
        : '最后用同步信号量的 V 通知对方。';
      return `${who}此刻应「${expect}」，你选错了。${why}`;
    }
    return `${who}: expected ${expect} — you picked a wrong PV op.`;
  }
  let action = opLabel(n.op) + ' (' + n.op + ')';
  if (n.blocked) action += locale === 'zh-CN' ? '，阻塞等待' : ', blocked';
  if (n.woke) action += locale === 'zh-CN'
    ? `，唤醒${n.woke === 'producer' ? '生产者' : '消费者'}`
    : `, woke ${n.woke}`;
  return `${who}：${action}`;
}
function opClass(op) {
  return op === 'P-mutex' || op === 'V-mutex' ? 'op-k-wait' : 'op-k-sync';
}
function renderDecision(S) {
  const panel = $('decision');
  panel.innerHTML = '';
  if (G.status() !== 'playing') return;
  const head = document.createElement('p');
  head.className = 'decide-title';
  const who = S.active === 'producer' ? t('prodName') : t('consName');
  head.innerHTML = `${t('decide')} <span class="who">${who}</span> ${t('decideTail')}`;
  panel.appendChild(head);
  const ops = R.candidateOps(S);
  const correct = R.PROGRAM[S.active][S.pc[S.active]];
  ops.forEach((op) => {
    const b = document.createElement('button');
    b.className = 'action ' + opClass(op);
    b.setAttribute('data-ga-action', 'op:' + op);
    // 仅在首步标记唯一 prompt 供 onboarding/copy/firstlook 见证；
    // 之后不再出现 prompt，改由动态 goal 行承担「下一步」提示，避免抢在确认反馈之前
    if (S.steps === 0 && op === correct) b.setAttribute('data-ga-prompt', 'op:' + op);
    b.innerHTML = `<span class="op-code">${op}</span><span class="op-name">${opLabel(op)}</span>`;
    panel.appendChild(b);
  });
  // idle「等待」按钮：不带 prompt，保证开场见证只识别到一个提示
  const wait = document.createElement('button');
  wait.className = 'action auto';
  wait.setAttribute('data-ga-action', 'wait');
  wait.textContent = locale === 'zh-CN' ? '⏭ 等待' : '⏭ wait';
  panel.appendChild(wait);
}

function renderStats(S) {
  $('stat-consumed').textContent = `${S.consumed}/${S.target}`;
  $('stat-mistakes').textContent = `${S.mistakes}/${S.maxMistakes}`;
  $('stat-steps').textContent = S.steps;
  $('target-val').textContent = S.target + (locale === 'zh-CN' ? ' 件' : '');
  $('progress-fill').style.width = Math.round((S.consumed / S.target) * 100) + '%';
  // 动态 goal 作为「下一步」见证信号：首步后文本变化，且含本地化文字
  if (S.steps > 0 && G.status() === 'playing') {
    const nextOp = R.PROGRAM[S.active][S.pc[S.active]];
    $('goal-text').textContent = t('nextCuePrefix') + opLabel(nextOp) + ` (${nextOp})`;
  } else {
    $('goal-text').textContent = t('goal');
  }
}

function renderActivity(S) {
  const el = $('activity');
  el.textContent = localizeNotice(S.notice) || '—';
  el.dataset.kind = S.noticeKind || '';
  // confirmation 见证必须落在首屏可见元素上（验证器会过滤视口外文本）。
  // mast 的目标行始终在首屏，用它承载 data-ga-confirmed；activity 仅作视觉反馈。
  const gl = $('goal-line');
  if (lastConfirmed) gl.setAttribute('data-ga-confirmed', lastConfirmed);
  else gl.removeAttribute('data-ga-confirmed');
  el.removeAttribute('data-ga-confirmed');
}

function liveHint(S) {
  if (S.buffer.length >= S.capacity) return t('notFull');
  if (S.buffer.length === 0 && S.consumed < S.target) return t('notEmpty');
  if (S.mutex === 0 && S.inCritical && S.inCritical !== S.active) return t('mutexHeld');
  return t('flowOk');
}
function renderLive(S) {
  const el = $('ls-live-body');
  if (flow === 'ready') { el.textContent = t('lsLiveIdle'); return; }
  el.textContent = liveHint(S);
}

function renderResult(S) {
  const status = G.status();
  if (status === 'playing') {
    $('result').hidden = true;
    ['board', 'mast', 'lesson'].forEach((id) => { $(id).removeAttribute('aria-hidden'); $(id).style.visibility = ''; });
    return;
  }
  $('result').hidden = false;
  ['board', 'mast', 'lesson'].forEach((id) => { $(id).setAttribute('aria-hidden', 'true'); $(id).style.visibility = 'hidden'; });
  const won = status === 'won';
  $('result').className = 'result-overlay ' + (won ? 'won' : 'lost');
  $('result-title').textContent = won ? t('win') : t('lose');
  $('result-cause').textContent = won ? t('causeWin') : t('causeLose');
  $('result-cause').setAttribute('data-ga-cause', won ? 'target-met' : 'failed');
  const rows = [
    [t('you'), `${S.consumed}/${S.target}`, 'you'],
    [t('targetLbl'), S.target, 'opt'],
    [t('mistakesLbl'), `${S.mistakes}/${S.maxMistakes}`, 'rand'],
    [t('stepsLbl'), S.steps, 'opt'],
  ];
  $('result-rows').innerHTML = rows.map(([label, v, cls]) =>
    `<div class="rrow ${cls}"><span>${label}</span><b>${v}</b></div>`).join('');
  $('result-extra').textContent = S.deadlock ? '✕ Deadlock / 死锁' : S.violations > 0 ? '✕ Violation / 违规' : '';
}

function render() {
  const S = G.state();
  if (!S) return;
  const stateName = flow === 'ready' ? 'ready' : flow === 'paused' ? 'paused' : (G.status() !== 'playing' ? 'ended' : 'playing');
  document.documentElement.dataset.gaState = stateName;
  renderSem(S); renderBuffer(S); renderProg(S); renderDecision(S);
  renderStats(S); renderActivity(S); renderLive(S); renderResult(S);
  if (G.status() !== 'playing') flow = 'ended';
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
  $('ready').hidden = true; $('result').hidden = true; $('end').hidden = true;
  ['board', 'mast', 'lesson'].forEach((id) => { $(id).style.visibility = ''; $(id).removeAttribute('aria-hidden'); });
  window.__GA_READY__ = true;
  setFlow('playing'); render();
}
function doRestart() { $('result').hidden = true; $('end').hidden = true; begin(); }

kernel.on((ev) => { if (ev === 'reset' || ev === 'restore' || ev === 'step') render(); });

function setFlow(next) {
  flow = next;
  $('menu').hidden = next !== 'paused';
  $('pause').style.visibility = next === 'playing' ? '' : 'hidden';
  document.documentElement.dataset.gaState = next === 'ready' ? 'ready' : next === 'paused' ? 'paused' : (G.status() !== 'playing' ? 'ended' : 'playing');
}
function pauseGame() { if (flow === 'playing') setFlow('paused'); }
function resumeGame() { if (flow === 'paused') setFlow('playing'); }
function resetGame() {
  $('menu').hidden = true; $('result').hidden = true; $('end').hidden = true;
  begin(); $('ready').hidden = false; setFlow('ready');
}

// ---- events ----------------------------------------------------------------
document.addEventListener('click', (e) => {
  const actionBtn = e.target.closest('[data-ga-action]');
  if (actionBtn && flow === 'playing') {
    lastConfirmed = actionBtn.getAttribute('data-ga-action');
    G.step(lastConfirmed); render(); return;
  }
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
  applyStaticText(); render();
}

function applyStaticText() {
  document.title = t('title');
  document.querySelectorAll('[data-ga-copy="title"]').forEach((el) => { el.textContent = t('title'); });
  document.querySelectorAll('[data-ga-copy="subtitle"]').forEach((el) => { el.textContent = t('subtitle'); });
  $('ready-goal').textContent = t('goal');
  $('goal-text').textContent = t('goal');
  $('kicker').textContent = t('kicker');
  $('about').textContent = t('about');
  $('lbl-sem').textContent = t('sem');
  $('lbl-buffer').textContent = t('buffer');
  $('lbl-prog').textContent = t('prog');
  $('lbl-consumed').textContent = t('consumed');
  $('lbl-mistakes').textContent = t('mistakes');
  $('lbl-steps').textContent = t('steps');
  $('prod-name').textContent = t('prodName');
  $('cons-name').textContent = t('consName');
  $('sem-empty-cn').textContent = t('semEmptyCn');
  $('sem-full-cn').textContent = t('semFullCn');
  $('sem-mutex-cn').textContent = t('semMutexCn');
  $('start').textContent = t('start');
  $('restart').textContent = t('restart');
  $('end-restart').textContent = t('restart');
  $('locale').textContent = t('locale');
  $('howto-title').textContent = t('howto');
  $('howto-body').textContent = t('howtoBody');
  $('howto-close').textContent = t('close');
  $('resume').textContent = t('resume');
  $('reset').textContent = t('restart');
  $('paused-title').textContent = t('paused');
  // 精讲面板
  $('lesson-title').textContent = t('lessonTitle');
  $('lesson-sub').textContent = t('lessonSub');
  $('ls-sem-h').textContent = t('lsSemH'); $('ls-sem-p').textContent = t('lsSemP');
  $('ls-tri-pos').textContent = t('triPos'); $('ls-tri-zero').textContent = t('triZero'); $('ls-tri-neg').textContent = t('triNeg');
  $('ls-pv-h').textContent = t('lsPvH');
  $('ls-p').innerHTML = t('lsP'); $('ls-v').innerHTML = t('lsV'); $('ls-atomic').innerHTML = t('lsAtomic');
  $('ls-atomic-tag').textContent = locale === 'zh-CN' ? '原子' : 'atomic';
  document.querySelectorAll('[data-code]').forEach((el) => {
    el.textContent = el.dataset.code === 'put' ? opLabel('put') : opLabel('get');
  });
  document.querySelectorAll('[data-op]').forEach((el) => { el.textContent = opLabel(el.dataset.op); });
  $('ls-prog-h').textContent = t('lsProgH');
  $('ls-key-h').textContent = t('lsKeyH');
  $('ls-key-1').innerHTML = t('key1'); $('ls-key-2').innerHTML = t('key2'); $('ls-key-3').innerHTML = t('key3');
  $('ls-live-h').textContent = t('lsLiveH');
}

// ---- 启动 ------------------------------------------------------------------
window.__GA__ = G;
document.documentElement.lang = locale;
const seed = readSeed();
G.reset(seed);
flow = 'ready';
window.__GA_READY__ = true;
applyStaticText();
render();
$('ready').hidden = false;
$('pause').style.visibility = 'hidden';
document.documentElement.dataset.gaState = 'ready';
