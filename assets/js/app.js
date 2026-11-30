/* ===== 软考学习站交互逻辑 ===== */

// ---------- 状态管理 ----------
const STORE_KEY = 'ruankao_sd_progress_v2';
// 艾宾浩斯复习节点（天）
const REVIEW_INTERVALS = [1, 3, 7, 15, 30];

let progress = loadProgress();

function loadProgress() {
  let data = {};
  try {
    const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem('ruankao_sd_progress_v1');
    if (raw) data = JSON.parse(raw);
  } catch (e) {}
  // 字段迁移：兼容 v1 老数据，补齐 v2 新字段
  return Object.assign({
    visited: {},        // 已学模块
    quizScores: {},     // 各模块测验分数
    checklist: {},      // 复习计划打勾
    lastStudy: '',      // 最后学习日
    streak: 0,          // 连续天数
    theme: 'dark',
    review: {},         // { chapterId: { stage, due } } 间隔复习
    wrongBook: {}       // { chapterId: [qIndex,...] } 错题本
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

  const dueCount = dueReviews().length;
  const wrongCount = Object.values(progress.wrongBook).reduce((a, arr) => a + arr.length, 0);

  nav.innerHTML = `
    <div class="nav-group">
      <div class="nav-label">概览</div>
      <div class="nav-item ${currentView === 'home' ? 'active' : ''}" onclick="navigate('home')">
        <span class="ico">📊</span><span>学习总览</span>
      </div>
      <div class="nav-item ${currentView === 'review' ? 'active' : ''}" onclick="navigate('review')">
        <span class="ico">🔁</span><span>今日复习</span>
        <span class="tag" style="${dueCount ? 'background:rgba(255,159,67,.2);color:var(--orange)' : ''}">${dueCount || '0'}</span>
      </div>
      <div class="nav-item ${currentView === 'wrong' ? 'active' : ''}" onclick="navigate('wrong')">
        <span class="ico">📕</span><span>错题本</span>
        <span class="tag" style="${wrongCount ? 'background:rgba(255,92,114,.2);color:var(--red)' : ''}">${wrongCount || '0'}</span>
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
  } else if (currentView === 'review') {
    title.textContent = '今日复习';
    content.innerHTML = renderReview();
  } else if (currentView === 'wrong') {
    title.textContent = '错题本';
    content.innerHTML = renderWrongBook();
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
      <div class="callout-title">💡 学习闭环</div>
      点卡片学知识点 → 做随堂测验 → 错题自动进错题本 → 系统按 1/3/7/15/30 天安排"今日复习"。<br>
      知识点的考法和依据来源都标在文末，讲错了可以到仓库 ERRATA.md 查纠错记录。<br>
      教学方法详见仓库里的 <strong>TEACHING.md</strong>，有疑问或觉得讲错了直接跟我说。
    </div>`;
}

// ---------- 今日复习页（艾宾浩斯间隔重复） ----------
function renderReview() {
  const due = dueReviews();
  const scheduled = Object.keys(progress.review).map(id => ({
    ch: getChapter(id), r: progress.review[id]
  })).filter(x => x.ch).sort((a, b) => a.r.due.localeCompare(b.r.due));

  const dueHtml = due.length ? due.map(x => `
    <div class="card" style="margin-bottom:12px">
      <div class="card-head">
        <div class="card-ico">${x.ch.icon}</div>
        <div>
          <h3>${x.ch.title}</h3>
          <div class="meta">第 ${x.stage + 1} / ${REVIEW_INTERVALS.length} 次复习 · 计划日期 ${x.r.due}</div>
        </div>
      </div>
      <p>${x.ch.desc}</p>
      <div class="card-foot">
        <button class="btn primary" onclick="navigate('chapter:${x.id}')">去复习 →</button>
        <button class="btn green" onclick="finishReview('${x.id}')">✓ 复习完成</button>
      </div>
    </div>`).join('') : `
    <div class="card" style="text-align:center;padding:40px 20px">
      <div style="font-size:40px;margin-bottom:8px">🎉</div>
      <h3>今天没有待复习内容</h3>
      <p style="margin-top:6px">学完新模块后，系统会按 1/3/7/15/30 天自动安排复习。</p>
    </div>`;

  const scheduleHtml = scheduled.length ? scheduled.map(x => `
    <li class="${x.r.due <= todayStr() ? 'checked' : ''}" style="cursor:default">
      <span class="checkbox">✓</span>
      <span style="flex:1">${x.ch.icon} ${x.ch.title}</span>
      <span style="font-size:11px;color:var(--text-3)">${x.r.due} · 第${x.r.stage + 1}次</span>
    </li>`).join('') : '<li style="color:var(--text-3);font-size:13px">暂无排期，先去学一个模块吧。</li>';

  return `
    <div class="hero">
      <h1>🔁 今日复习</h1>
      <p>按艾宾浩斯遗忘曲线安排：1 天 → 3 天 → 7 天 → 15 天 → 30 天。复习不是重读，是主动回忆。</p>
    </div>
    <div class="section-title">今天该复习（${due.length} 项）</div>
    ${dueHtml}
    <div class="section-title">全部复习排期</div>
    <div class="card"><ul class="checklist">${scheduleHtml}</ul></div>
    <div class="callout tip" style="margin-top:20px">
      <div class="callout-title">💡 怎么复习才有效</div>
      别从头读一遍。先遮住内容，自己说出 3 个关键点 → 再做该模块测验 → 错的进错题本。主动回忆比重复阅读有效得多。
    </div>`;
}

function finishReview(id) {
  completeReview(id);
  renderNav();
  renderContent();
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
      <div class="hero"><h1>📕 错题本</h1><p>测验答错的题会自动收进来，连续答对 2 次后移出。</p></div>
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
      <p>共 ${entries.length} 道错题。按模块重做，连续答对 2 次后可手动移出。</p>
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
