/* ===== 软考学习站交互逻辑 ===== */

// ---------- 状态管理 ----------
const STORE_KEY = 'ruankao_sd_progress_v1';
let progress = loadProgress();

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { visited: {}, quizScores: {}, checklist: {}, lastStudy: '', streak: 0, theme: 'dark' };
}
function saveProgress() { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }

function updateStreak() {
  const today = new Date().toISOString().slice(0, 10);
  if (progress.lastStudy === today) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yesterday = y.toISOString().slice(0, 10);
  progress.streak = (progress.lastStudy === yesterday) ? progress.streak + 1 : 1;
  progress.lastStudy = today;
  saveProgress();
}

// ---------- 路由 ----------
let currentView = 'home';   // home | plan | chapter:id
function navigate(view) {
  currentView = view;
  renderNav();
  renderContent();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  document.getElementById('sidebar').classList.remove('open');
}

function allChapters() { return [...MORNING_CHAPTERS, ...AFTERNOON_CHAPTERS]; }
function getChapter(id) { return allChapters().find(c => c.id === id); }

// ---------- 渲染导航 ----------
function renderNav() {
  const nav = document.getElementById('nav');
  const morningItems = MORNING_CHAPTERS.map(c => `
    <div class="nav-item ${currentView === 'chapter:' + c.id ? 'active' : ''} ${progress.visited[c.id] ? 'done' : ''}" onclick="navigate('chapter:${c.id}')">
      <span class="ico">${c.icon}</span>
      <span>${c.title}</span>
      <span class="tag">${progress.visited[c.id] ? '✓' : c.score + '分'}</span>
    </div>`).join('');

  const afternoonItems = AFTERNOON_CHAPTERS.map(c => `
    <div class="nav-item ${currentView === 'chapter:' + c.id ? 'active' : ''} ${progress.visited[c.id] ? 'done' : ''}" onclick="navigate('chapter:${c.id}')">
      <span class="ico">${c.icon}</span>
      <span>${c.title}</span>
      <span class="tag">${progress.visited[c.id] ? '✓' : c.level}</span>
    </div>`).join('');

  nav.innerHTML = `
    <div class="nav-group">
      <div class="nav-label">概览</div>
      <div class="nav-item ${currentView === 'home' ? 'active' : ''}" onclick="navigate('home')">
        <span class="ico">📊</span><span>学习总览</span>
      </div>
      <div class="nav-item ${currentView === 'plan' ? 'active' : ''}" onclick="navigate('plan')">
        <span class="ico">📅</span><span>复习计划</span>
      </div>
    </div>
    <div class="nav-group">
      <div class="nav-label">上午 · 基础知识（75分）</div>
      ${morningItems}
    </div>
    <div class="nav-group">
      <div class="nav-label">下午 · 应用技术（75分）</div>
      ${afternoonItems}
    </div>`;
}

// ---------- 渲染内容 ----------
function renderContent() {
  const content = document.getElementById('content');
  const title = document.getElementById('pageTitle');

  if (currentView === 'home') {
    title.textContent = '学习总览';
    content.innerHTML = renderHome();
  } else if (currentView === 'plan') {
    title.textContent = '复习计划';
    content.innerHTML = renderPlan();
  } else if (currentView.startsWith('chapter:')) {
    const id = currentView.split(':')[1];
    const ch = getChapter(id);
    title.textContent = ch.title;
    content.innerHTML = renderChapter(ch);
    progress.visited[id] = true;
    saveProgress();
    renderNav();
  }
}

function renderHome() {
  const chapters = allChapters();
  const visited = chapters.filter(c => progress.visited[c.id]).length;
  const pct = Math.round(visited / chapters.length * 100);
  const totalQuiz = Object.keys(progress.quizScores).length;
  const quizKeys = Object.values(progress.quizScores);
  const avgScore = quizKeys.length ? Math.round(quizKeys.reduce((a, b) => a + b, 0) / quizKeys.length) : 0;

  // 倒计时
  const exam = new Date(EXAM_DATE + 'T09:00:00');
  const days = Math.max(0, Math.ceil((exam - new Date()) / 86400000));
  document.getElementById('countdown').textContent = days;
  document.getElementById('streak').textContent = progress.streak;

  // 上午模块卡片
  const morningCards = MORNING_CHAPTERS.map(c => `
    <div class="card" onclick="navigate('chapter:${c.id}')" style="cursor:pointer">
      <div class="card-head">
        <div class="card-ico">${c.icon}</div>
        <div><h3>${c.title}</h3><div class="meta">上午 ${c.score} 分 · 难度 ${c.level}</div></div>
      </div>
      <p>${c.desc}</p>
      <div class="card-foot">
        <div class="progress-wrap"><div class="progress-bar" style="width:${progress.visited[c.id] ? 100 : 0}%"></div></div>
        <span class="progress-text">${progress.visited[c.id] ? '已学' : '未开始'}</span>
      </div>
    </div>`).join('');

  // 下午模块卡片
  const afternoonCards = AFTERNOON_CHAPTERS.map(c => `
    <div class="card" onclick="navigate('chapter:${c.id}')" style="cursor:pointer">
      <div class="card-head">
        <div class="card-ico">${c.icon}</div>
        <div><h3>${c.title}</h3><div class="meta">下午 · ${c.level}</div></div>
      </div>
      <p>${c.desc}</p>
      <div class="card-foot">
        <div class="progress-wrap"><div class="progress-bar" style="width:${progress.visited[c.id] ? 100 : 0}%"></div></div>
        <span class="progress-text">${progress.visited[c.id] ? '已学' : '未开始'}</span>
      </div>
    </div>`).join('');

  // 分值分布条
  const maxScore = Math.max(...MORNING_WEIGHTS.map(w => w.score));
  const weightBars = MORNING_WEIGHTS.map(w => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <span style="width:110px;font-size:12px;color:var(--text-2);flex-shrink:0">${w.name}</span>
      <div class="progress-wrap" style="height:12px">
        <div class="progress-bar" style="width:${w.score / maxScore * 100}%"></div>
      </div>
      <span style="width:36px;font-size:12px;color:var(--accent);text-align:right;font-weight:600">${w.score}分</span>
    </div>`).join('');

  return `
    <div class="hero">
      <h1>你好，未来的软件设计师 👋</h1>
      <p>2027 上半年备考启动 · 系统学完 ${chapters.length} 个模块，两科各 45 分通关。今天也要加油。</p>
    </div>

    <div class="stats">
      <div class="stat-card"><div class="num">${pct}%</div><div class="label">总体进度</div></div>
      <div class="stat-card"><div class="num green">${visited}/${chapters.length}</div><div class="label">已完成模块</div></div>
      <div class="stat-card"><div class="num orange">${totalQuiz}</div><div class="label">完成测验次数</div></div>
      <div class="stat-card"><div class="num">${avgScore || '--'}</div><div class="label">测验平均分</div></div>
    </div>

    <div class="section-title">上午分值分布（出题权重）</div>
    <div class="card">${weightBars}</div>

    <div class="section-title">上午 · 基础知识模块</div>
    <div class="grid-2">${morningCards}</div>

    <div class="section-title">下午 · 应用技术专项</div>
    <div class="grid-2">${afternoonCards}</div>

    <div class="callout tip" style="margin-top:24px">
      <div class="callout-title">💡 使用说明</div>
      点击任意模块卡片开始学习 → 学完做随堂测验 → 进度自动保存在浏览器本地。<br>
      "复习计划"页有完整的阶段安排和每日 checklist。所有内容都在 GitHub 仓库里，可随时查看源码。
    </div>`;
}

function renderPlan() {
  const lines = STUDY_PLAN.map((p, i) => `
    <div class="tl-item">
      <div class="period">${p.period}</div>
      <h4>${p.title}</h4>
      <p>${p.goal}</p>
      <ul style="margin:8px 0 0 20px;font-size:13px;color:var(--text-2)">
        ${p.tasks.map(t => `<li>${t}</li>`).join('')}
      </ul>
    </div>`).join('');

  const checkItems = [
    '看完计算机组成与体系结构全部知识点',
    '完成程序设计语言模块 + 测验',
    '数据结构与算法：线性表、栈队列、树',
    '数据结构与算法：图、查找排序、算法策略',
    '操作系统：进程 PV、死锁、存储、文件',
    '数据库：E-R、关系代数、SQL、范式',
    '计算机网络 + 信息安全 + 知识产权 + 英语',
    '软件工程：开发模型、需求、设计、测试',
    '面向对象：UML、设计模式、OOA/OOD',
    '下午题：DFD、数据库设计专项练习',
    '下午题：UML、算法、Java/C++ 专项练习',
    '完成第一套真题（限时）'
  ];
  const checklist = checkItems.map((t, i) => `
    <li class="${progress.checklist['c' + i] ? 'checked' : ''}" onclick="toggleCheck(${i})">
      <span class="checkbox">✓</span><span>${t}</span>
    </li>`).join('');

  return `
    <div class="hero">
      <h1>📅 复习计划</h1>
      <p>${EXAM_INFO.date} · ${EXAM_INFO.pass} · ${EXAM_INFO.format}</p>
    </div>

    <div class="section-title">考试信息速览</div>
    <div class="grid-2">
      <div class="card"><h3 style="font-size:14px;margin-bottom:8px">${EXAM_INFO.morning}</h3><p>${EXAM_INFO.syllabus}</p></div>
      <div class="card"><h3 style="font-size:14px;margin-bottom:8px">${EXAM_INFO.afternoon}</h3><p>机考，两科连考，共 240 分钟。</p></div>
    </div>

    <div class="section-title">四阶段复习路线</div>
    <div class="card"><div class="timeline">${lines}</div></div>

    <div class="section-title">基础阶段 Checklist（点击打勾）</div>
    <div class="card"><ul class="checklist">${checklist}</ul></div>`;
}

function toggleCheck(i) {
  progress.checklist['c' + i] = !progress.checklist['c' + i];
  saveProgress();
  renderContent();
}

function renderChapter(ch) {
  const sections = ch.sections.map(s => s.html).join('');
  const prevIdx = allChapters().findIndex(c => c.id === ch.id) - 1;
  const nextIdx = allChapters().findIndex(c => c.id === ch.id) + 1;
  const chapters = allChapters();
  const prevBtn = prevIdx >= 0 ? `<button class="btn" onclick="navigate('chapter:${chapters[prevIdx].id}')">← ${chapters[prevIdx].title}</button>` : '<span></span>';
  const nextBtn = nextIdx < chapters.length ? `<button class="btn primary" onclick="navigate('chapter:${chapters[nextIdx].id}')">${chapters[nextIdx].title} →</button>` : '<span></span>';

  return `
    <div class="article">
      <h2>${ch.icon} ${ch.title}</h2>
      <p class="lead">${ch.desc}</p>
      ${sections}
      <div class="article-foot">
        <button class="btn primary" onclick="openQuiz('${ch.id}')">📝 随堂测验（${ch.quiz.length} 题）</button>
        <span style="font-size:12px;color:var(--text-3)">
          ${progress.quizScores[ch.id] !== undefined ? `上次得分：${progress.quizScores[ch.id]}%` : '尚未测验'}
        </span>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:24px;gap:12px">
      ${prevBtn}${nextBtn}
    </div>`;
}

// ---------- 刷题系统 ----------
let quizState = null;

function openQuiz(chapterId) {
  const ch = getChapter(chapterId);
  quizState = { chapterId, questions: ch.quiz, idx: 0, answers: [], answered: false };
  document.getElementById('quizModal').classList.add('open');
  document.getElementById('quizTitle').textContent = `${ch.title} · 随堂测验`;
  renderQuestion();
}

function closeQuiz() {
  document.getElementById('quizModal').classList.remove('open');
  quizState = null;
}

function renderQuestion() {
  const { questions, idx, answers, answered } = quizState;
  const q = questions[idx];
  const body = document.getElementById('quizBody');
  const foot = document.getElementById('quizFoot');

  const options = q.options.map((opt, i) => {
    let cls = 'q-opt';
    if (answered) {
      if (i === q.answer) cls += ' correct';
      else if (i === answers[idx]) cls += ' wrong';
    } else if (answers[idx] === i) {
      cls += ' selected';
    }
    return `<div class="${cls}" onclick="selectOption(${i})">
      <span class="key">${'ABCD'[i]}</span><span>${opt}</span>
    </div>`;
  }).join('');

  let explainHtml = '';
  if (answered) {
    const correct = answers[idx] === q.answer;
    explainHtml = `<div class="q-explain">${correct ? '✅ <strong>回答正确！</strong>' : '❌ 回答错误。'} ${q.explain}</div>`;
  }

  body.innerHTML = `
    <div class="q-count">第 ${idx + 1} / ${questions.length} 题</div>
    <div class="q-stem">${q.q}</div>
    <div class="q-options">${options}</div>
    ${explainHtml}`;

  foot.innerHTML = answered
    ? `<button class="btn primary" onclick="nextQuestion()">${idx === questions.length - 1 ? '查看结果' : '下一题 →'}</button>`
    : `<button class="btn" onclick="closeQuiz()">退出</button><button class="btn primary" onclick="submitAnswer()" ${answers[idx] === undefined ? 'disabled' : ''}>确认答案</button>`;
}

function selectOption(i) {
  if (quizState.answered) return;
  quizState.answers[quizState.idx] = i;
  renderQuestion();
}

function submitAnswer() {
  if (quizState.answers[quizState.idx] === undefined) return;
  quizState.answered = true;
  renderQuestion();
}

function nextQuestion() {
  if (quizState.idx < quizState.questions.length - 1) {
    quizState.idx++;
    quizState.answered = false;
    renderQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  const { answers, questions, chapterId } = quizState;
  const correct = answers.filter((a, i) => a === questions[i].answer).length;
  const score = Math.round(correct / questions.length * 100);
  progress.quizScores[chapterId] = score;
  saveProgress();

  let msg = score >= 80 ? '掌握得不错！继续保持 👍' : score >= 60 ? '基本掌握，错题再看一遍知识点。' : '需要加强，建议重新学习本章内容。';
  document.getElementById('quizBody').innerHTML = `
    <div class="result-box">
      <div class="score">${score}%</div>
      <div class="msg">答对 ${correct} / ${questions.length} 题 · ${msg}</div>
    </div>`;
  document.getElementById('quizFoot').innerHTML = `
    <button class="btn" onclick="openQuiz('${chapterId}')">再做一次</button>
    <button class="btn primary" onclick="closeQuiz();renderContent()">完成</button>`;
}

// ---------- 主题切换 ----------
function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  progress.theme = isLight ? 'light' : 'dark';
  saveProgress();
}

// ---------- 初始化 ----------
function init() {
  updateStreak();
  if (progress.theme === 'light') document.body.classList.add('light');

  document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  document.getElementById('quizClose').addEventListener('click', closeQuiz);
  document.getElementById('quizModal').addEventListener('click', e => {
    if (e.target.id === 'quizModal') closeQuiz();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeQuiz(); });

  navigate('home');
}

init();
