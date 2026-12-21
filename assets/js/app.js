/* ===== 软考学习站交互逻辑 ===== */

// ---------- 状态管理 ----------
const STORE_KEY = 'ruankao_sd_progress_v5';
// 全程复习节点（天）：前期密集建立记忆，后期拉长间隔维持，覆盖到考前
// 1/3/7/15 建立短期记忆 → 30/60 巩固 → 90/120/150 长期维持
const REVIEW_INTERVALS = [1, 3, 7, 15, 30, 60, 90, 120, 150];

// 考试倒计时与冲刺期判断
function daysToExam() { return daysBetween(todayStr(), EXAM_DATE); }
function isSprint() { return daysToExam() <= 30 && daysToExam() > 0; }

let progress = loadProgress();

function loadProgress() {
  let data = {};
  try {
    const raw = localStorage.getItem(STORE_KEY)
      || localStorage.getItem('ruankao_sd_progress_v4')
      || localStorage.getItem('ruankao_sd_progress_v3')
      || localStorage.getItem('ruankao_sd_progress_v2')
      || localStorage.getItem('ruankao_sd_progress_v1');
    if (raw) data = JSON.parse(raw);
  } catch (e) {}
  // 字段迁移：兼容 v1-v4 老数据，补齐 v5 新字段
  return Object.assign({
    visited: {},        // 已学模块
    quizScores: {},     // 各模块测验分数
    checklist: {},      // 复习计划打勾
    lastStudy: '',      // 最后学习日
    streak: 0,          // 连续天数
    theme: 'dark',
    review: {},         // { chapterId: { stage, due } } 间隔复习
    wrongBook: {},      // { chapterId: [qIndex,...] } 错题本
    realAnswers: {},    // { examId: chosenIndex } 真题精练作答记录
    bookAnswers: {},    // { bookId: chosenIndex } 解析精练作答记录
    lessonDone: {},     // { lessonId: { quizCorrect: bool, mastered: bool } } 讲义掌握状态
    lessonQuiz: {}      // { lessonId: chosenIndex } 讲义随堂题作答记录
  }, data);
}
function saveProgress() { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }

// 日期工具（本地时区，不用 toISOString 避免 UTC 偏移）
function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
}

// 标记模块已学 → 初始化复习计划（1 天后首复习）
function markLearned(chapterId) {
  if (progress.visited[chapterId]) return;
  progress.visited[chapterId] = true;
  progress.review[chapterId] = { stage: 0, due: todayStr(1) };
  saveProgress();
}

// 完成一次复习 → 推进到下一节点
function completeReview(chapterId) {
  const r = progress.review[chapterId];
  if (!r) return;
  r.stage = Math.min(r.stage + 1, REVIEW_INTERVALS.length - 1);
  r.due = todayStr(REVIEW_INTERVALS[r.stage]);
  saveProgress();
}

// 取今日待复习模块
function dueReviews() {
  const today = todayStr();
  return Object.keys(progress.review)
    .filter(id => progress.review[id].due <= today)
    .map(id => ({ id, ch: getChapter(id), stage: progress.review[id].stage }))
    .filter(x => x.ch);
}

function updateStreak() {
  const today = todayStr();
  if (progress.lastStudy === today) return;
  progress.streak = (progress.lastStudy === todayStr(-1)) ? progress.streak + 1 : 1;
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
  closeSidebar();
}

// 关闭移动端抽屉（桌面端调用无副作用）
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.body.classList.remove('nav-open');
  const btn = document.getElementById('menuBtn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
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

  const dueCount = todayActionCount();
  const wrongCount = Object.values(progress.wrongBook).reduce((a, arr) => a + arr.length, 0);

  nav.innerHTML = `
    <div class="nav-group">
      <div class="nav-label">概览</div>
      <div class="nav-item ${currentView === 'home' ? 'active' : ''}" onclick="navigate('home')">
        <span class="ico">📊</span><span>学习总览</span>
      </div>
      <div class="nav-item ${currentView === 'topics' || currentView.startsWith('topic:') ? 'active' : ''}" onclick="navigate('topics')">
        <span class="ico">🎯</span><span>知识点精学</span>
        <span class="tag" style="background:rgba(255,159,67,.2);color:var(--orange)">${typeof TOPICS !== 'undefined' ? TOPICS.length : 0}</span>
      </div>
      <div class="nav-item ${currentView === 'lessons' || currentView.startsWith('lesson:') ? 'active' : ''}" onclick="navigate('lessons')">
        <span class="ico">📒</span><span>课堂讲义</span>
        <span class="tag" style="background:rgba(91,140,255,.2);color:var(--accent)">${LESSONS.length}</span>
      </div>
      <div class="nav-item ${currentView === 'java' || currentView.startsWith('java:') ? 'active' : ''}" onclick="navigate('java')">
        <span class="ico">☕</span><span>Java 基础</span>
        <span class="tag" style="background:rgba(52,201,138,.2);color:var(--green)">${typeof JAVA_LESSONS !== 'undefined' ? JAVA_LESSONS.length : 0}</span>
      </div>
      <div class="nav-item ${currentView === 'review' ? 'active' : ''}" onclick="navigate('review')">
        <span class="ico">📒</span><span>学习台账</span>
        <span class="tag" style="${dueCount ? 'background:rgba(255,159,67,.2);color:var(--orange)' : ''}">${dueCount || '0'}</span>
      </div>
      <div class="nav-item ${currentView === 'wrong' ? 'active' : ''}" onclick="navigate('wrong')">
        <span class="ico">📕</span><span>错题本</span>
        <span class="tag" style="${wrongCount ? 'background:rgba(255,92,114,.2);color:var(--red)' : ''}">${wrongCount || '0'}</span>
      </div>
      <div class="nav-item ${currentView === 'plan' ? 'active' : ''}" onclick="navigate('plan')">
        <span class="ico">📅</span><span>复习计划</span>
      </div>
      <div class="nav-item ${currentView === 'realtest' ? 'active' : ''}" onclick="navigate('realtest')">
        <span class="ico">📝</span><span>真题精练</span>
        <span class="tag" style="background:rgba(64,158,255,.2);color:var(--accent)">73</span>
      </div>
      <div class="nav-item ${currentView === 'booktest' ? 'active' : ''}" onclick="navigate('booktest')">
        <span class="ico">📖</span><span>解析精练</span>
        <span class="tag" style="background:rgba(129,140,248,.2);color:#a5b4fc">44</span>
      </div>
      <div class="nav-item ${currentView === 'courses' ? 'active' : ''}" onclick="navigate('courses')">
        <span class="ico">🎬</span><span>网课对照表</span>
        <span class="tag" style="background:rgba(52,201,138,.2);color:var(--green)">151</span>
      </div>
      <a class="nav-item" href="../games/index.html" target="_blank" rel="noopener" style="text-decoration:none">
        <span class="ico">🎮</span><span>交互练习场</span>
        <span class="tag" style="background:rgba(167,139,250,.2);color:#c4b5fd">29</span>
      </a>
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
  } else if (currentView === 'topics') {
    title.textContent = '知识点精学';
    content.innerHTML = renderTopics();
  } else if (currentView.startsWith('topic:')) {
    const id = currentView.split(':')[1];
    const t = topicById(id);
    if (t) {
      title.textContent = t.title;
      content.innerHTML = renderTopic(t);
    } else {
      title.textContent = '知识点精学';
      content.innerHTML = renderTopics();
    }
  } else if (currentView === 'lessons') {
    title.textContent = '课堂讲义';
    content.innerHTML = renderLessons();
  } else if (currentView === 'java') {
    title.textContent = 'Java 基础';
    content.innerHTML = renderJavaCourse();
  } else if (currentView.startsWith('java:')) {
    const id = currentView.split(':')[1];
    const ls = JAVA_LESSONS.find(l => l.id === id);
    if (ls) {
      title.textContent = `Java 第 ${ls.no} 课 · ${ls.title}`;
      content.innerHTML = renderJavaLessonPage(id);
    } else {
      title.textContent = 'Java 基础';
      content.innerHTML = renderJavaCourse();
    }
  } else if (currentView.startsWith('lesson:')) {
    const id = currentView.split(':')[1];
    const ls = LESSONS.find(l => l.id === id);
    if (ls) {
      title.textContent = `第 ${ls.no} 课 · ${ls.title}`;
      content.innerHTML = renderLesson(ls);
    } else {
      title.textContent = '课堂讲义';
      content.innerHTML = renderLessons();
    }
  } else if (currentView === 'plan') {
    title.textContent = '复习计划';
    content.innerHTML = renderPlan();
  } else if (currentView === 'review') {
    title.textContent = '学习台账';
    content.innerHTML = renderReview();
  } else if (currentView === 'wrong') {
    title.textContent = '错题本';
    content.innerHTML = renderWrongBook();
  } else if (currentView === 'realtest') {
    title.textContent = '真题精练';
    content.innerHTML = renderRealExams();
  } else if (currentView === 'booktest') {
    title.textContent = '解析精练';
    content.innerHTML = renderBookExams();
  } else if (currentView === 'courses') {
    title.textContent = '网课对照表';
    content.innerHTML = renderCourses();
  } else if (currentView.startsWith('chapter:')) {
    const id = currentView.split(':')[1];
    const ch = getChapter(id);
    title.textContent = ch.title;
    content.innerHTML = renderChapter(ch);
    markLearned(id);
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

  // 距考试阶段提示
  const dte = daysToExam();
  const phaseHint = dte > 90
    ? `📚 当前阶段：<strong>基础学习期</strong>。还有 ${dte} 天，按模块推进，每学完一个就进入全程复习队列。`
    : dte > 30
    ? `🔁 当前阶段：<strong>真题巩固期</strong>。还有 ${dte} 天，重点做真题三刷 + 跟住复习排期。`
    : `🚨 当前阶段：<strong>考前冲刺期</strong>。仅剩 ${dte} 天，每天过一遍全部模块 + 错题本，不再学新内容。`;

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

    <div class="callout tip" style="margin-bottom:22px">
      <div class="callout-title">${phaseHint}</div>
      <p style="font-size:12px;color:var(--text-2);margin-top:4px">学过的模块会自动进入<strong>全程复习队列</strong>（1/3/7/15/30/60/90/120/150 天），确保五个月后仍然记得。详见左侧「学习台账」——那里把间隔复习、错题、讲义掌握汇成一张按优先级排好的清单。</p>
    </div>

    <div class="lesson-entry" onclick="navigate('topics')" style="border-left-color:var(--orange)">
      <div class="lesson-entry-ico">🎯</div>
      <div class="lesson-entry-body">
        <strong>知识点精学 · 按考点逐个攻破</strong>
        <span>首批 ${typeof TOPICS !== 'undefined' ? TOPICS.length : 0} 个考点独立成页，六段精讲 + 可核验真题。提问会沉淀到对应页，薄弱点自动补讲。点此进入 →</span>
      </div>
      <div class="lesson-entry-arrow">→</div>
    </div>

    <div class="lesson-entry" onclick="navigate('lessons')">
      <div class="lesson-entry-ico">📒</div>
      <div class="lesson-entry-body">
        <strong>课堂讲义 · 按课次复习</strong>
        <span>每讲完一课沉淀一页：四层讲解 + 可视化图 + 重点标注 + 随堂题。已开 ${LESSONS.length} 课，点此查看 →</span>
      </div>
      <div class="lesson-entry-arrow">→</div>
    </div>

    <div class="lesson-entry" onclick="navigate('java')" style="border-left-color:var(--green)">
      <div class="lesson-entry-ico">☕</div>
      <div class="lesson-entry-body">
        <strong>Java 基础 · 应对下午试题六 + 开发打底</strong>
        <span>8 课独立课程：程序骨架 → 面向对象三大件 → 设计模式指纹与试题六实战。学完能按"读类图 → 对指纹 → 填空"三步拿 15 分。点此开始 →</span>
      </div>
      <div class="lesson-entry-arrow">→</div>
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
      <div class="callout-title">💡 学习闭环</div>
      点卡片学知识点 → 做随堂测验 → 错题自动进错题本 → 系统按 1/3/7/15/30 天排期，全部汇总到「学习台账」。<br>
      知识点的考法和依据来源都标在文末，讲错了可以到仓库 ERRATA.md 查纠错记录。<br>
      教学方法详见仓库里的 <strong>TEACHING.md</strong>，有疑问或觉得讲错了直接跟我说。
    </div>`;
}

// ---------- 课堂讲义 ----------
const LESSON_LEVEL_CLASS = { '必考': 'kp-必考', '高频': 'kp-高频', '易错': 'kp-易错', '掌握': 'kp-掌握', '了解': 'kp-了解' };

function levelBadge(level) {
  return `<span class="kp-badge ${LESSON_LEVEL_CLASS[level] || 'kp-了解'}">${level}</span>`;
}

// 讲义筛选状态（UI 状态，不进存档）
let lessonFilter = { status: 'all', module: 'all', q: '' };
let lessonCollapsed = {};

function lessonCardHtml(l) {
  const done = progress.lessonDone[l.id] || {};
  const stars = '★'.repeat(l.star) + '☆'.repeat(3 - l.star);
  const ch = getChapter(l.moduleId);
  const quizDone = progress.lessonQuiz[l.id] !== undefined;
  return `
    <div class="lesson-card ${done.mastered ? 'mastered' : ''}" onclick="navigate('lesson:${l.id}')">
      <div class="lesson-card-top">
        <span class="lesson-no">第 ${l.no} 课</span>
        <span class="lesson-stars">${stars}</span>
        ${done.mastered ? '<span class="lesson-done">✓ 已掌握</span>' : quizDone ? '<span class="lesson-done" style="color:var(--accent)">已测未掌握</span>' : ''}
      </div>
      <h3>${l.title}</h3>
      <p>${l.concept}</p>
      <div class="lesson-card-foot">
        <span>${l.date}</span>
        <span>${ch ? ch.title : ''}</span>
        <span>${l.keyPoints.length} 个重点</span>
      </div>
    </div>`;
}

function filteredLessons() {
  const { status, module, q } = lessonFilter;
  const kw = q.trim().toLowerCase();
  return LESSONS.filter(l => {
    const done = progress.lessonDone[l.id] || {};
    if (status === 'mastered' && !done.mastered) return false;
    if (status === 'todo' && done.mastered) return false;
    if (module !== 'all' && l.moduleId !== module) return false;
    if (kw) {
      const hay = [l.title, l.concept, l.no, ...l.keyPoints.map(p => p.text)].join(' ').toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

function lessonListHtml() {
  const list = filteredLessons();
  if (!list.length) {
    return `<div class="callout"><div class="callout-title">没有匹配的讲义</div>换个关键词，或把筛选条件调回"全部"。</div>`;
  }
  // 按阶段分组（无 stage 字段的归入"未分组"）
  const groups = {};
  list.forEach(l => {
    const key = l.stage || 0;
    (groups[key] = groups[key] || []).push(l);
  });
  const stageKeys = Object.keys(groups).sort((a, b) => Number(a) - Number(b));

  return stageKeys.map(key => {
    const stageNo = Number(key);
    const plan = stageNo ? STUDY_PLAN[stageNo - 1] : null;
    const collapsed = lessonCollapsed[key];
    const items = groups[key];
    const masteredCount = items.filter(l => (progress.lessonDone[l.id] || {}).mastered).length;
    const title = plan ? `第 ${stageNo} 阶段 · ${plan.title}` : '未分组讲义';
    return `
      <div class="lesson-stage">
        <div class="lesson-stage-head" onclick="toggleLessonStage('${key}')">
          <span class="stage-toggle">${collapsed ? '▸' : '▾'}</span>
          <strong>${title}</strong>
          <span class="stage-progress">${masteredCount}/${items.length} 已掌握</span>
        </div>
        ${collapsed ? '' : `<div class="lesson-grid stage-grid">${items.map(lessonCardHtml).join('')}</div>`}
      </div>`;
  }).join('');
}

function toggleLessonStage(key) {
  lessonCollapsed[key] = !lessonCollapsed[key];
  refreshLessonList();
}
function setLessonStatus(s) {
  lessonFilter.status = s;
  refreshLessonList();
}
function setLessonModule(m) {
  lessonFilter.module = m;
  refreshLessonList();
}
function searchLessons(q) {
  lessonFilter.q = q;
  refreshLessonList();
}
function refreshLessonList() {
  const box = document.getElementById('lessonList');
  if (box) box.innerHTML = lessonListHtml();
  const bar = document.getElementById('lessonFilterBar');
  if (bar) {
    bar.querySelectorAll('.filter-chip').forEach(el => {
      el.classList.toggle('on', el.dataset.group === 'status' && el.dataset.value === lessonFilter.status);
    });
  }
}

function renderLessons() {
  const mastered = LESSONS.filter(l => progress.lessonDone[l.id] && progress.lessonDone[l.id].mastered).length;
  const totalPoints = LESSONS.reduce((sum, l) => sum + (l.keyPoints ? l.keyPoints.length : 0), 0);
  const moduleOpts = [...new Set(LESSONS.map(l => l.moduleId))].map(id => {
    const ch = getChapter(id);
    return `<option value="${id}" ${lessonFilter.module === id ? 'selected' : ''}>${ch ? ch.title : id}</option>`;
  }).join('');

  return `
    <div class="hero">
      <h1>课堂讲义 📒</h1>
      <p>每讲完一课沉淀一页：四层讲解（直觉 / 原理 / 考法 / 陷阱）+ 可视化图 + 重点标注 + 随堂题。按<strong>学习阶段</strong>分组，讲义越积越多也不会乱。</p>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${LESSONS.length}</div><div class="label">已开课次</div></div>
      <div class="stat-card"><div class="num green">${mastered}</div><div class="label">已掌握</div></div>
      <div class="stat-card"><div class="num orange">${totalPoints}</div><div class="label">重点标注</div></div>
      <div class="stat-card"><div class="num">${LESSONS.length - mastered}</div><div class="label">待复习</div></div>
    </div>
    <div class="lesson-filter-bar" id="lessonFilterBar">
      <div class="filter-chips">
        <span class="filter-chip" data-group="status" data-value="all" onclick="setLessonStatus('all')">全部</span>
        <span class="filter-chip" data-group="status" data-value="todo" onclick="setLessonStatus('todo')">未掌握</span>
        <span class="filter-chip" data-group="status" data-value="mastered" onclick="setLessonStatus('mastered')">已掌握</span>
      </div>
      <select class="filter-select" onchange="setLessonModule(this.value)">
        <option value="all">全部模块</option>
        ${moduleOpts}
      </select>
      <input class="filter-search" type="search" placeholder="搜课题、重点…" value="${lessonFilter.q}" oninput="searchLessons(this.value)">
    </div>
    <div id="lessonList">${lessonListHtml()}</div>
    <div class="callout tip" style="margin-top:24px">
      <div class="callout-title">💡 怎么用这些讲义复习</div>
      每课结尾有"带走的三句话"和重点徽章——复习时先遮住内容，对着徽章主动回忆，再重做随堂题。<br>
      讲义按<strong>课次</strong>组织、知识点按<strong>模块</strong>组织，两者互补：找"我学过什么"看讲义，查"某考点是什么"看模块。
    </div>`;
}

function renderLesson(ls, series = LESSONS) {
  const done = progress.lessonDone[ls.id] || {};
  const picked = progress.lessonQuiz[ls.id];
  const answered = picked !== undefined;
  const quiz = ls.quiz;

  const traps = (ls.traps || []).map((t, i) => `
    <li><span class="trap-no">${i + 1}</span><span>${t}</span></li>`).join('');

  const points = (ls.keyPoints || []).map(p => `
    <div class="kp-item">${levelBadge(p.level)}<span>${p.text}</span></div>`).join('');

  const options = quiz.options.map((opt, i) => {
    let cls = 'q-opt';
    if (answered) {
      if (i === quiz.answer) cls += ' correct';
      else if (i === picked) cls += ' wrong';
    } else if (picked === i) cls += ' selected';
    return `<div class="${cls}" onclick="answerLessonQuiz('${ls.id}',${i})">
      <span class="key">${'ABCD'[i]}</span><span>${opt}</span>
    </div>`;
  }).join('');

  const explain = answered
    ? `<div class="q-explain">${picked === quiz.answer ? '✅ <strong>回答正确！</strong>' : '❌ 回答错误。'} ${quiz.explain}</div>`
    : '';

  const takeaways = (ls.takeaways || []).map((t, i) => `
    <li><span class="take-no">${i + 1}</span><span>${t}</span></li>`).join('');

  const idx = series.findIndex(l => l.id === ls.id);
  const prev = idx > 0 ? series[idx - 1] : null;
  const next = idx < series.length - 1 ? series[idx + 1] : null;
  const prevLabel = prev ? (series === JAVA_LESSONS ? `Java 第 ${prev.no} 课` : `第 ${prev.no} 课`) : null;
  const nextLabel = next ? (series === JAVA_LESSONS ? `Java 第 ${next.no} 课` : `第 ${next.no} 课`) : null;
  const prevBtn = prev ? `<button class="btn" onclick="navigate('${series === JAVA_LESSONS ? 'java' : 'lesson'}:${prev.id}')">← ${prevLabel}</button>` : '<span></span>';
  const nextBtn = next ? `<button class="btn primary" onclick="navigate('${series === JAVA_LESSONS ? 'java' : 'lesson'}:${next.id}')">${nextLabel} →</button>` : '<span></span>';

  const html = `
    <div class="article lesson-article">
      <div class="lesson-head">
        <span class="lesson-no">第 ${ls.no} 课</span>
        <span class="lesson-date">${ls.date}</span>
        <span class="lesson-stars">${'★'.repeat(ls.star)}${'☆'.repeat(3 - ls.star)}</span>
      </div>
      <h2>${ls.title}</h2>
      <p class="lead">${ls.concept}</p>

      <div class="lesson-anchors">
        <span onclick="jumpLessonBlock('lesson-kp')">🎯 重点</span>
        ${ls.diagram ? "<span onclick=\"jumpLessonBlock('lesson-diagram')\">📐 图解</span>" : ''}
        <span onclick="jumpLessonBlock('lesson-intuition')">① 直觉</span>
        <span onclick="jumpLessonBlock('lesson-principle')">② 原理</span>
        <span onclick="jumpLessonBlock('lesson-exam')">③ 考法</span>
        <span onclick="jumpLessonBlock('lesson-traps')">④ 陷阱</span>
        <span onclick="jumpLessonBlock('lesson-quiz')">⑤ 随堂题</span>
        <span onclick="jumpLessonBlock('lesson-takeaways')">🗝️ 三句话</span>
      </div>

      <div class="lesson-block kp-block" id="lesson-kp">
        <h3>🎯 本课重点速览</h3>
        <div class="kp-list">${points}</div>
      </div>

      ${ls.diagram ? `<div class="lesson-block" id="lesson-diagram"><h3>📐 图解</h3><div class="lesson-diagram">${ls.diagram}</div></div>` : ''}

      <div class="lesson-block" id="lesson-intuition">
        <h3>① 直觉 · 先有感觉</h3>
        <p><strong>${ls.intuition.lead}</strong></p>
        <p>${ls.intuition.text}</p>
        <div class="callout tip"><div class="callout-title">为什么发明它</div>${ls.intuition.why}</div>
      </div>

      <div class="lesson-block" id="lesson-principle">
        <h3>② 原理 · 精确定义</h3>
        ${ls.principle}
      </div>

      <div class="lesson-block" id="lesson-exam">
        <h3>③ 考法 · 真题怎么问</h3>
        <p>${ls.exam.rule}</p>
        <p style="color:var(--text-2);font-size:13px">📊 ${ls.exam.freq}</p>
        <div class="callout"><div class="callout-title">📌 依据</div>${ls.exam.anchor}</div>
      </div>

      <div class="lesson-block" id="lesson-traps">
        <h3>④ 陷阱 · 容易错在哪</h3>
        <ol class="trap-list">${traps}</ol>
      </div>

      <div class="lesson-block quiz-block" id="lesson-quiz">
        <h3>⑤ 随堂一题</h3>
        <div class="quiz-type">${quiz.type}</div>
        <div class="q-stem">${quiz.q}</div>
        <div class="q-options">${options}</div>
        ${explain}
        ${answered ? `<button class="btn" style="margin-top:12px" onclick="resetLessonQuiz('${ls.id}')">重做本题</button>` : ''}
      </div>

      <div class="lesson-block takeaway-block" id="lesson-takeaways">
        <h3>🗝️ 这一课只带走 3 句话</h3>
        <ol class="takeaway-list">${takeaways}</ol>
      </div>

      <div class="lesson-foot">
        <button class="btn ${done.mastered ? '' : 'primary'}" onclick="toggleLessonMastered('${ls.id}')">${done.mastered ? '✓ 已掌握（点击取消）' : '标记已掌握'}</button>
        <span style="font-size:12px;color:var(--text-3)">
          ${done.mastered ? '这一课已掌握，等待复习排期提醒。' : '学完并做完随堂题后，标记已掌握。'}
        </span>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:24px;gap:12px">
      ${prevBtn}${nextBtn}
    </div>`;
  // 课题关键术语自动加背景色（课堂讲义 / Java 课共用此渲染）
  return hlTerms(html, extractTitleTerms(ls.title));
}

function jumpLessonBlock(blockId) {
  const el = document.getElementById(blockId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function answerLessonQuiz(lessonId, i) {
  if (progress.lessonQuiz[lessonId] !== undefined) return;
  progress.lessonQuiz[lessonId] = i;
  saveProgress();
  renderContent();
}

function resetLessonQuiz(lessonId) {
  delete progress.lessonQuiz[lessonId];
  saveProgress();
  renderContent();
}

function toggleLessonMastered(lessonId) {
  if (!progress.lessonDone[lessonId]) progress.lessonDone[lessonId] = {};
  const d = progress.lessonDone[lessonId];
  d.mastered = !d.mastered;
  // 讲义标记掌握 → 关联模块自动进入间隔复习队列（明天首复习）
  if (d.mastered) {
    const ls = LESSONS.find(l => l.id === lessonId) || (typeof JAVA_LESSONS !== 'undefined' ? JAVA_LESSONS.find(l => l.id === lessonId) : null);
    if (ls) markLearned(ls.moduleId);
  }
  saveProgress();
  renderNav();
  renderContent();
}

// ---------- 学习台账：统一复习项模型 ----------
// 三种复习需求（间隔复习 / 错题 / 低分测验 / 讲义掌握）按模块合并，
// 一个模块只出一条清单项，挂多个原因标签，避免同类信息堆叠。
const PRIORITY_META = {
  0: { label: '立即处理', cls: 'prio-0', hint: '逾期 / 错题堆积 / 测验不及格' },
  1: { label: '今天安排', cls: 'prio-1', hint: '今日到期 / 待巩固' },
  2: { label: '本周之内', cls: 'prio-2', hint: '7 天内到期' },
  3: { label: '稍后有序', cls: 'prio-3', hint: '7 天以后' }
};

function isAfternoonChapter(id) { return AFTERNOON_CHAPTERS.some(c => c.id === id); }
function chapterWeight(ch) { return ch.score || (isAfternoonChapter(ch.id) ? 15 : 0); }

function collectReviewItems() {
  const today = todayStr();
  const map = {};

  function ensure(chId) {
    const ch = getChapter(chId);
    if (!ch) return null;
    if (!map[chId]) {
      const aft = isAfternoonChapter(chId);
      map[chId] = {
        id: chId, ch,
        subject: aft ? '下午' : '上午',
        icon: ch.icon, title: ch.title,
        weight: chapterWeight(ch),
        sources: [], reasons: [],
        priority: 4, due: null, overdueDays: 0,
        stage: null, lessons: []
      };
    }
    return map[chId];
  }

  // 信号 1：间隔复习队列（含逾期）
  Object.keys(progress.review).forEach(id => {
    const it = ensure(id); if (!it) return;
    const r = progress.review[id];
    it.sources.push('间隔复习');
    it.stage = r.stage;
    it.due = r.due;
    const delta = daysBetween(r.due, today); // >0 逾期，=0 今天，<0 未来
    it.overdueDays = delta > 0 ? delta : 0;
    it.reasons.push(`第 ${r.stage + 1} 次 · 计划 ${r.due}`);
    if (delta > 0) {
      it.priority = Math.min(it.priority, 0);
      it.reasons.push(`逾期 ${delta} 天`);
    } else if (delta === 0) {
      it.priority = Math.min(it.priority, 1);
      it.reasons.push('今日到期');
    } else if (delta <= 7) {
      it.priority = Math.min(it.priority, 2);
    } else {
      it.priority = Math.min(it.priority, 3);
    }
  });

  // 信号 2：错题本（错题越多越紧急）
  Object.keys(progress.wrongBook).forEach(id => {
    const arr = progress.wrongBook[id] || [];
    if (!arr.length) return;
    const it = ensure(id); if (!it) return;
    it.sources.push('错题');
    it.reasons.push(`${arr.length} 道错题待重做`);
    it.priority = Math.min(it.priority, arr.length >= 3 ? 0 : 1);
  });

  // 信号 3：测验分数（低于 60 回炉，60-79 巩固）
  Object.keys(progress.quizScores).forEach(id => {
    const s = progress.quizScores[id];
    const it = ensure(id); if (!it) return;
    it.sources.push('测验');
    if (s < 60) {
      it.priority = Math.min(it.priority, 0);
      it.reasons.push(`测验 ${s}% 需回炉`);
    } else if (s < 80) {
      it.priority = Math.min(it.priority, 1);
      it.reasons.push(`测验 ${s}% 待巩固`);
    }
  });

  // 信号 4：讲义已掌握（讲义学了就应产生复习需求）
  LESSONS.forEach(l => {
    const d = progress.lessonDone[l.id];
    if (!d || !d.mastered) return;
    const it = ensure(l.moduleId); if (!it) return;
    it.sources.push('讲义');
    it.lessons.push(l.id);
    // 首复习安排在次日（P2）；正常流程下 toggleLessonMastered 已写入 review，此处仅兼容旧存档
    if (!progress.review[l.moduleId]) {
      it.priority = Math.min(it.priority, 2);
      it.due = it.due || todayStr(1);
      it.reasons.push('讲义已掌握 · 明日进入排期');
    }
  });

  // 排序：优先级 → 到期日 → 分值权重
  return Object.values(map).sort((a, b) =>
    a.priority - b.priority
    || (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99')
    || b.weight - a.weight
  );
}

function timeBucket(item) {
  if (!item.due) return '未排期';
  const d = daysBetween(todayStr(), item.due);
  if (d < 0) return '逾期';
  if (d === 0) return '今天';
  if (d === 1) return '明天';
  if (d <= 7) return '本周';
  return '以后';
}

function todayActionCount() {
  return collectReviewItems().filter(it => it.priority <= 1).length;
}

function masteryInfo(chId) {
  const score = progress.quizScores[chId];
  const wrong = (progress.wrongBook[chId] || []).length;
  if (score === undefined && wrong === 0) return { text: '学过未测', cls: 'm-new' };
  if (score !== undefined && score >= 80 && wrong === 0) return { text: '已掌握', cls: 'm-good' };
  if (score !== undefined && score < 60) return { text: '需回炉', cls: 'm-bad' };
  return { text: '待巩固', cls: 'm-mid' };
}

// ---------- 学习台账页（艾宾浩斯间隔重复 + 统一清单） ----------
function renderReview() {
  const items = collectReviewItems();
  const dte = daysToExam();
  const urgent = items.filter(it => it.priority === 0);
  const today = items.filter(it => it.priority === 1);
  const later = items.filter(it => it.priority >= 2);
  const overdueCount = items.filter(it => it.overdueDays > 0).length;

  const sprintBanner = isSprint() ? `
    <div class="callout warn" style="margin-bottom:20px">
      <div class="callout-title">🚨 冲刺期（距考试 ${dte} 天）</div>
      考前 30 天进入冲刺模式：<strong>每天把所有学过的模块快速过一遍</strong>，重点看错题本。此时不再学新知识点，只做巩固和真题。
    </div>` : '';

  // 单条清单项：一行看清「是什么 / 为什么 / 何时 / 做什么」
  function rowHtml(it) {
    const pm = PRIORITY_META[it.priority];
    const bucket = timeBucket(it);
    const src = it.sources.map(s => `<span class="src-tag-mini">${s}</span>`).join('');
    const reasons = it.reasons.slice(0, 3).map(r => `<span>${r}</span>`).join(' · ');
    const canFinish = !!progress.review[it.id];
    return `
      <div class="review-row ${pm.cls}">
        <div class="review-row-main">
          <span class="prio-badge ${pm.cls}">P${it.priority} ${pm.label}</span>
          <span class="subject-badge ${it.subject === '下午' ? 'sub-pm' : 'sub-am'}">${it.subject}</span>
          <strong class="review-title">${it.icon} ${it.title}</strong>
          <span class="review-weight">${it.weight} 分</span>
        </div>
        <div class="review-row-why">${src}<span class="why-text">${reasons}</span></div>
        <div class="review-row-foot">
          <span class="review-due ${it.overdueDays > 0 ? 'overdue' : ''}">🕒 ${it.due ? `${it.due} · ${bucket}` : '未排期'}</span>
          <span class="review-actions">
            ${it.lessons.length ? `<button class="btn" onclick="navigate('lesson:${it.lessons[0]}')">看讲义</button>` : ''}
            <button class="btn" onclick="navigate('chapter:${it.id}')">去复习</button>
            ${canFinish ? `<button class="btn green" onclick="finishReview('${it.id}')">✓ 完成</button>` : ''}
          </span>
        </div>
      </div>`;
  }

  function groupHtml(list, emptyText) {
    if (!list.length) return `<div class="review-empty">${emptyText}</div>`;
    return list.map(rowHtml).join('');
  }

  // 学习记录总览：每个学过的模块一行，掌握情况一眼可见
  const studied = Object.keys(progress.visited).map(id => getChapter(id)).filter(Boolean);
  const recordRows = studied.map(ch => {
    const m = masteryInfo(ch.id);
    const r = progress.review[ch.id];
    const wrong = (progress.wrongBook[ch.id] || []).length;
    const score = progress.quizScores[ch.id];
    return `<tr>
      <td>${ch.icon} ${ch.title}</td>
      <td>${isAfternoonChapter(ch.id) ? '下午' : '上午'} · ${chapterWeight(ch)} 分</td>
      <td><span class="mastery ${m.cls}">${m.text}</span></td>
      <td>${score !== undefined ? score + '%' : '—'}</td>
      <td>${wrong || '—'}</td>
      <td>${r ? r.due : '未排期'}</td>
    </tr>`;
  }).join('');
  const recordHtml = studied.length ? `
    <div class="card review-record">
      <table>
        <tr><th>模块</th><th>科目/分值</th><th>掌握情况</th><th>测验</th><th>错题</th><th>下次复习</th></tr>
        ${recordRows}
      </table>
    </div>` : `<div class="review-empty">还没有学习记录。去模块页学完一个模块，这里会自动记录。</div>`;

  // 时间排期：按时间桶分组，折叠展示，不堆叠
  const bucketOrder = ['逾期', '今天', '明天', '本周', '以后', '未排期'];
  const byBucket = {};
  later.forEach(it => {
    const b = timeBucket(it);
    (byBucket[b] = byBucket[b] || []).push(it);
  });
  const scheduleHtml = bucketOrder.filter(b => byBucket[b]).map(b => {
    const list = byBucket[b];
    return `<div class="schedule-group">
      <div class="schedule-head"><strong>${b}</strong><span>${list.length} 项</span></div>
      <div class="schedule-items">${list.map(it => `<span class="schedule-chip" onclick="navigate('chapter:${it.id}')">${it.icon} ${it.title}</span>`).join('')}</div>
    </div>`;
  }).join('') || '<div class="review-empty">暂无后续排期。</div>';

  return `
    <div class="hero">
      <h1>📒 学习台账</h1>
      <p>学过什么、哪里薄弱、何时复习——全部汇成一张清单。<strong>从上往下做</strong>即可：先看"立即处理"，再看"今天安排"，其余按时间排期。</p>
    </div>
    ${sprintBanner}
    <div class="stats">
      <div class="stat-card"><div class="num red">${urgent.length}</div><div class="label">立即处理</div></div>
      <div class="stat-card"><div class="num orange">${today.length}</div><div class="label">今天安排</div></div>
      <div class="stat-card"><div class="num">${overdueCount}</div><div class="label">逾期未复习</div></div>
      <div class="stat-card"><div class="num green">${studied.length}</div><div class="label">已学模块</div></div>
    </div>

    <div class="section-title">① 立即处理 <span class="section-sub">逾期 / 错题堆积 / 测验不及格</span></div>
    ${groupHtml(urgent, '✅ 没有紧急项，很好。')}

    <div class="section-title">② 今天安排 <span class="section-sub">到期 / 待巩固</span></div>
    ${groupHtml(today, '今天没有到期项。')}

    <details class="ledger-fold">
      <summary>③ 后续排期（${later.length} 项）· 按时间展开</summary>
      ${scheduleHtml}
    </details>

    <details class="ledger-fold">
      <summary>④ 学习记录（${studied.length} 个模块）· 掌握情况总览</summary>
      ${recordHtml}
    </details>

    <div class="callout tip" style="margin-top:20px">
      <div class="callout-title">💡 优先级怎么定的</div>
      <strong>P0 立即处理</strong>：复习逾期、错题 ≥3 道、测验低于 60% —— 这些是"再不补就忘光"的。<br>
      <strong>P1 今天安排</strong>：今天到期、测验 60–79% —— 今天顺手做掉。<br>
      <strong>P2/P3</strong>：7 天内 / 以后到期，按时间排期，不占今天的注意力。讲义标记掌握后次日进入排期（P2）。<br>
      同一模块的多条需求已合并成一行，原因标签告诉你"为什么它在清单里"。
    </div>`;
}

function finishReview(id) {
  completeReview(id);
  renderNav();
  renderContent();
}

// ---------- 网课对照表（151 节 → 站点模块 / 讲义） ----------
const COURSE_KIND_CLS = {
  '精讲': 'k-main', '真题': 'k-exam', '训练营': 'k-camp',
  '公开课': 'k-open', '模考': 'k-mock', '冲刺': 'k-sprint'
};
function courseDurSec(s) {
  const p = s.split(':').map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
}
function courseFmt(sec) {
  const m = Math.floor(sec / 60);
  return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') + 'm';
}

let courseQuery = '';
function courseFilter(q) {
  courseQuery = (q || '').trim();
  const box = document.getElementById('courseGroups');
  if (box) box.innerHTML = courseGroupHtml();
}

function courseGroupHtml() {
  const q = courseQuery.toLowerCase();
  const html = COURSE_GROUPS.map(g => {
    const sections = g.sections.filter(s =>
      !q || s[1].toLowerCase().includes(q) || g.name.toLowerCase().includes(q) || String(s[0]) === q
    );
    if (!sections.length) return '';
    const total = sections.reduce((a, s) => a + courseDurSec(s[2]), 0);
    const modules = (g.modules || []).map(id => {
      const ch = getChapter(id);
      return ch ? `<span class="course-chip" onclick="navigate('chapter:${id}')">${ch.title} · ${ch.score}分 →</span>` : '';
    }).join('');
    const afternoons = (g.afternoon || []).map(id => {
      const ch = getChapter(id);
      return ch ? `<span class="course-chip aft" onclick="navigate('chapter:${id}')">下午 · ${ch.title} →</span>` : '';
    }).join('');
    const rows = sections.map(s => {
      const lsId = (g.lessonMap || {})[s[0]];
      const ls = lsId && LESSONS.find(l => l.id === lsId);
      return `<div class="course-row">
        <span class="course-no">${s[0]}</span>
        <span class="course-title">${s[1]}</span>
        <span class="course-dur">${s[2]}</span>
        ${ls ? `<span class="course-chip lesson" onclick="navigate('lesson:${ls.id}')">📒 第${ls.no}课 · ${ls.title} →</span>` : '<span></span>'}
      </div>`;
    }).join('');
    return `<details class="course-group" ${q ? 'open' : (g.id === 'c04' ? 'open' : '')}>
      <summary>
        <span class="course-group-name">${g.name}</span>
        <span class="course-range">第 ${g.range} 节 · ${sections.length} 节 · ${courseFmt(total)}</span>
        <span class="course-kind ${COURSE_KIND_CLS[g.kind] || ''}">${g.kind}</span>
      </summary>
      <div class="course-note">${g.note}</div>
      <div class="course-badges">${modules}${afternoons}</div>
      <div class="course-rows">${rows}</div>
    </details>`;
  }).join('');
  return html || '<div class="card" style="text-align:center;padding:30px">没有匹配的课程，换个关键词试试。</div>';
}

function renderCourses() {
  const all = COURSE_GROUPS.flatMap(g => g.sections);
  const totalSec = all.reduce((a, s) => a + courseDurSec(s[2]), 0);
  const mainSec = COURSE_GROUPS.filter(g => g.kind === '精讲')
    .flatMap(g => g.sections).reduce((a, s) => a + courseDurSec(s[2]), 0);
  const gapScore = COURSE_GAPS.reduce((a, g) => a + g.score, 0);
  const gaps = COURSE_GAPS.map(g =>
    `<span class="course-gap" onclick="navigate('chapter:${g.id}')" title="${g.why}">${g.name} ${g.score}分 →</span>`
  ).join('');

  return `
    <div class="hero">
      <h1>🎬 网课对照表</h1>
      <p>151 节视频按段映射到站点模块与讲义。看视频时点模块徽章直达考点，点讲义徽章直达已沉淀的课次。</p>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${all.length}</div><div class="label">视频总节数</div></div>
      <div class="stat-card"><div class="num">${courseFmt(totalSec)}</div><div class="label">总时长</div></div>
      <div class="stat-card"><div class="num green">${courseFmt(mainSec)}</div><div class="label">精讲段时长</div></div>
      <div class="stat-card"><div class="num orange">${gapScore}分</div><div class="label">视频缺口</div></div>
    </div>
    <div class="callout warn" style="margin-bottom:20px">
      <div class="callout-title">⚠️ 视频没覆盖的上午模块（合计 ${gapScore} 分）</div>
      这 5 块在 151 节里没有独立精讲，必须靠站点精读材料补齐：${gaps}
    </div>
    <div class="course-toolbar">
      <span class="course-hint">按段折叠 · 点徽章跳转站点</span>
      <input class="filter-search" id="courseSearch" placeholder="搜节标题或序号，如：哈夫曼 / 47" oninput="courseFilter(this.value)">
    </div>
    <div id="courseGroups">${courseGroupHtml()}</div>
    <div class="callout tip" style="margin-top:20px">
      <div class="callout-title">💡 怎么用这张表</div>
      视频是知识输入，讲义是重点锚点。顺序不必强行同步：视频按目录 1–151 推进，讲义按学习路线走。<br>
      看某节视频 → 回站点对应模块看重点速览 → 做随堂题与真题精练 → 在学习台账打卡，才算真正学完。
    </div>`;
}

// ---------- 错题本 ----------
function renderWrongBook() {
  const entries = [];
  Object.keys(progress.wrongBook).forEach(chId => {
    const ch = getChapter(chId);
    if (!ch) return;
    progress.wrongBook[chId].forEach(qIdx => {
      const q = ch.quiz[qIdx];
      if (q) entries.push({ chId, ch, qIdx, q });
    });
  });

  if (!entries.length) {
    return `
      <div class="hero"><h1>📕 错题本</h1><p>测验答错的题会自动收进来，答对一次即自动移出。</p></div>
      <div class="card" style="text-align:center;padding:50px 20px">
        <div style="font-size:40px;margin-bottom:8px">✨</div>
        <h3>错题本是空的</h3>
        <p style="margin-top:6px">去做几个模块的测验吧，错题会自动收进来。</p>
        <button class="btn primary" style="margin-top:18px" onclick="navigate('home')">去学习 →</button>
      </div>`;
  }

  const list = entries.map((e, i) => `
    <div class="card" style="margin-bottom:12px">
      <div class="meta" style="font-size:11px;color:var(--text-3);margin-bottom:8px">${e.ch.icon} ${e.ch.title} · 第 ${e.qIdx + 1} 题</div>
      <div class="q-stem" style="font-size:14px">${e.q.q}</div>
      <div style="font-size:12px;color:var(--green);margin-top:8px">✓ 正确答案：${'ABCD'[e.q.answer]}. ${e.q.options[e.q.answer]}</div>
      <div class="q-explain" style="margin-top:10px">${e.q.explain}</div>
      <div class="card-foot">
        <button class="btn primary" onclick="openQuiz('${e.chId}')">重做本模块</button>
        <button class="btn green" onclick="removeWrong('${e.chId}', ${e.qIdx})">✓ 已掌握，移出</button>
      </div>
    </div>`).join('');

  return `
    <div class="hero">
      <h1>📕 错题本</h1>
      <p>共 ${entries.length} 道错题。按模块重做，答对一次即自动移出，也可手动移出。</p>
    </div>
    ${list}`;
}

function removeWrong(chId, qIdx) {
  const arr = progress.wrongBook[chId] || [];
  progress.wrongBook[chId] = arr.filter(i => i !== qIdx);
  saveProgress();
  renderNav();
  renderContent();
}

// ---------- 真题精练（来自公开真题库，非自编题） ----------
let realFilter = 'all';

function renderRealExams() {
  const list = typeof REAL_EXAMS !== 'undefined' ? REAL_EXAMS : [];
  const counts = list.reduce((a, q) => (a[q.chapter] = (a[q.chapter] || 0) + 1, a), {});
  const answered = list.filter(q => progress.realAnswers[q.id] !== undefined).length;
  const correct = list.filter(q => progress.realAnswers[q.id] === q.answer).length;
  const acc = answered ? Math.round(correct / answered * 100) : 0;

  const chips = ['all', ...allChapters().map(c => c.id).filter(id => counts[id])].map(id => {
    const label = id === 'all' ? '全部' : (getChapter(id)?.title || id);
    const n = id === 'all' ? list.length : counts[id];
    return `<span class="filter-chip ${realFilter === id ? 'on' : ''}" onclick="filterReal('${id}')">${label} · ${n}</span>`;
  }).join('');

  const shown = list.filter(q => realFilter === 'all' || q.chapter === realFilter);
  const items = shown.map(q => {
    const picked = progress.realAnswers[q.id];
    const done = picked !== undefined;
    const ok = picked === q.answer;
    const opts = q.options.map((opt, i) => {
      let cls = 'q-opt';
      if (done) { if (i === q.answer) cls += ' correct'; else if (i === picked) cls += ' wrong'; }
      return `<div class="${cls}" onclick="answerReal('${q.id}',${i})"><span class="key">${'ABCD'[i]}</span><span>${opt}</span></div>`;
    }).join('');
    return `<div class="card" style="margin-bottom:14px">
      <div class="meta">${q.source} · 第 ${q.no} 题${done ? (ok ? ' · <span style="color:var(--green)">✓ 答对</span>' : ' · <span style="color:var(--red)">✗ 答错</span>') : ''}</div>
      <div class="q-stem" style="margin:10px 0 14px">${q.stem}</div>
      <div class="q-options">${opts}</div>
      ${done ? `<div style="font-size:12px;color:var(--text-3);margin-top:10px">正确答案：${'ABCD'[q.answer]}. ${q.options[q.answer]}</div>` : ''}
    </div>`;
  }).join('');

  return `
    <div class="hero">
      <h1>📝 真题精练</h1>
      <p>共 ${list.length} 道上午真题，按章节筛选。点击选项立即判分，作答记录自动保存。</p>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${list.length}</div><div class="label">真题总数</div></div>
      <div class="stat-card"><div class="num">${answered}</div><div class="label">已作答</div></div>
      <div class="stat-card"><div class="num">${acc}%</div><div class="label">正确率</div></div>
    </div>
    <div class="filter-row">${chips}</div>
    ${items || '<div class="card" style="text-align:center;padding:30px">该章节暂无可提取真题</div>'}
    <div class="callout tip" style="margin-top:20px">
      <div class="callout-title">ℹ️ 关于这批真题</div>
      来源为 GitHub 公开题库中的历年真题 PDF（2020下 / 2022上 / 2022下），经文本提取与答案表解析。<strong>图片题已剔除</strong>，少量题干可能有提取残留，请以原卷为准。详细来源与局限见 SOURCES.md。
    </div>`;
}

let bookFilter = 'all';
function renderBookExams() {
  const list = typeof BOOK_QUESTIONS !== 'undefined' ? BOOK_QUESTIONS : [];
  const counts = list.reduce((a, q) => (a[q.chapter] = (a[q.chapter] || 0) + 1, a), {});
  const answered = list.filter(q => progress.bookAnswers[q.id] !== undefined).length;
  const correct = list.filter(q => progress.bookAnswers[q.id] === q.answer).length;
  const acc = answered ? Math.round(correct / answered * 100) : 0;

  const chips = ['all', ...allChapters().map(c => c.id).filter(id => counts[id])].map(id => {
    const label = id === 'all' ? '全部' : (getChapter(id)?.title || id);
    const n = id === 'all' ? list.length : counts[id];
    return `<span class="filter-chip ${bookFilter === id ? 'on' : ''}" onclick="filterBook('${id}')">${label} · ${n}</span>`;
  }).join('');

  const shown = list.filter(q => bookFilter === 'all' || q.chapter === bookFilter);
  const items = shown.map(q => {
    const picked = progress.bookAnswers[q.id];
    const done = picked !== undefined;
    const ok = picked === q.answer;
    const opts = q.options.map((opt, i) => {
      let cls = 'q-opt';
      if (done) { if (i === q.answer) cls += ' correct'; else if (i === picked) cls += ' wrong'; }
      return `<div class="${cls}" onclick="answerBook('${q.id}',${i})"><span class="key">${'ABCD'[i]}</span><span>${opt}</span></div>`;
    }).join('');
    return `<div class="card" style="margin-bottom:14px">
      <div class="meta">${q.source}${done ? (ok ? ' · <span style="color:var(--green)">✓ 答对</span>' : ' · <span style="color:var(--red)">✗ 答错</span>') : ' · 点击选项作答'}</div>
      <div class="q-stem" style="margin:10px 0 14px">${q.stem}</div>
      <div class="q-options">${opts}</div>
      ${done ? `<div class="answer-box">
        <div class="answer-title">正确答案：${'ABCD'[q.answer]}. ${q.options[q.answer]}</div>
        <div class="answer-explain">${q.explain}</div>
      </div>` : ''}
    </div>`;
  }).join('');

  return `
    <div class="hero">
      <h1>📖 解析精练</h1>
      <p>共 ${list.length} 道<strong>带详细解析</strong>的章节练习题，答完立刻看解析。按章节筛选，进度自动保存。</p>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${list.length}</div><div class="label">题目总数</div></div>
      <div class="stat-card"><div class="num">${answered}</div><div class="label">已作答</div></div>
      <div class="stat-card"><div class="num">${acc}%</div><div class="label">正确率</div></div>
    </div>
    <div class="callout warn" style="margin-bottom:16px">
      <div class="callout-title">⚠️ 这批题不是真题</div>
      来自正式出版物《软件设计师考试 32 小时通关》（薛大龙主编，2019 版）的章节练习题，<strong>带完整解析，适合学完一节就练</strong>。真题请去「真题精练」页。两者不要混用估分。
    </div>
    <div class="filter-row">${chips}</div>
    ${items || '<div class="card" style="text-align:center;padding:30px">该章节暂无题目</div>'}
    <div class="callout tip" style="margin-top:20px">
      <div class="callout-title">ℹ️ 关于来源</div>
      从 PDF 文字层提取，题干 / 选项 / 答案 / 解析齐全，已剔除解析过短的残缺题。图片题无法识别，未导入。原书 391 页清洗版存于仓库 <code>notes32/</code>。详细分级见 SOURCES.md。
    </div>`;
}
function filterBook(id) { bookFilter = id; renderContent(); }
function answerBook(id, i) {
  progress.bookAnswers[id] = i;
  saveProgress();
  renderContent();
}

function filterReal(id) { realFilter = id; renderContent(); }
function answerReal(id, i) {
  progress.realAnswers[id] = i;
  saveProgress();
  renderContent();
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
  // 每个小节末尾渲染"考法 / 依据"标签（数据里有才显示，兼容旧内容）
  const sections = ch.sections.map(s => {
    const tags = (s.examPattern || s.source) ? `
      <div class="source-tags">
        ${s.examPattern ? `<span class="src-tag exam">🎯 考法：${s.examPattern}</span>` : ''}
        ${s.source ? `<span class="src-tag source">📚 依据：${s.source}</span>` : ''}
      </div>` : '';
    return s.html + tags;
  }).join('');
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

  // 答错的题收进错题本；答对的题从错题本移除
  if (!progress.wrongBook[chapterId]) progress.wrongBook[chapterId] = [];
  questions.forEach((q, i) => {
    const wrongIdx = progress.wrongBook[chapterId].indexOf(i);
    if (answers[i] !== q.answer) {
      if (wrongIdx === -1) progress.wrongBook[chapterId].push(i);
    } else if (wrongIdx !== -1) {
      progress.wrongBook[chapterId].splice(wrongIdx, 1);
    }
  });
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

  const menuBtn = document.getElementById('menuBtn');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.addEventListener('click', () => {
    const open = document.getElementById('sidebar').classList.toggle('open');
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeSidebar(); });
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  document.getElementById('quizClose').addEventListener('click', closeQuiz);
  document.getElementById('quizModal').addEventListener('click', e => {
    if (e.target.id === 'quizModal') closeQuiz();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeQuiz(); closeSidebar(); } });

  navigate('home');
}

init();
