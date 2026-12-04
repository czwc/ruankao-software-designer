/* ===== Java 基础分支 · 课程页渲染 =====
 * 独立课程（按课时推进），复用课堂讲义的卡片/详情渲染与进度键。
 * 依赖：data-java-lessons.js 提供 JAVA_LESSONS；app.js 提供 renderLesson(ls, series)。
 */

const JAVA_PART_LABELS = {
  1: '第 1 部分 · 程序骨架',
  2: '第 2 部分 · 面向对象核心',
  3: '第 3 部分 · 应试实战'
};

function javaCardHtml(l) {
  const done = progress.lessonDone[l.id] || {};
  const stars = '★'.repeat(l.star) + '☆'.repeat(3 - l.star);
  const quizDone = progress.lessonQuiz[l.id] !== undefined;
  return `
    <div class="lesson-card ${done.mastered ? 'mastered' : ''}" onclick="navigate('java:${l.id}')">
      <div class="lesson-card-top">
        <span class="lesson-no">第 ${l.no} 课</span>
        <span class="lesson-stars">${stars}</span>
        ${done.mastered ? '<span class="lesson-done">✓ 已掌握</span>' : quizDone ? '<span class="lesson-done" style="color:var(--accent)">已测未掌握</span>' : ''}
      </div>
      <h3>${l.title}</h3>
      <p>${l.concept}</p>
      <div class="lesson-card-foot">
        <span>${l.date}</span>
        <span>${JAVA_PART_LABELS[l.part] || ''}</span>
        <span>${l.keyPoints.length} 个重点</span>
      </div>
    </div>`;
}

let javaCollapsed = {};

function toggleJavaPart(key) {
  javaCollapsed[key] = !javaCollapsed[key];
  refreshJavaList();
}

function javaListHtml() {
  const groups = {};
  JAVA_LESSONS.forEach(l => {
    (groups[l.part] = groups[l.part] || []).push(l);
  });
  const keys = Object.keys(groups).sort((a, b) => Number(a) - Number(b));
  return keys.map(key => {
    const items = groups[key];
    const collapsed = javaCollapsed[key];
    const masteredCount = items.filter(l => (progress.lessonDone[l.id] || {}).mastered).length;
    return `
      <div class="lesson-stage">
        <div class="lesson-stage-head" onclick="toggleJavaPart('${key}')">
          <span class="stage-toggle">${collapsed ? '▸' : '▾'}</span>
          <strong>${JAVA_PART_LABELS[key]}</strong>
          <span class="stage-progress">${masteredCount}/${items.length} 已掌握</span>
        </div>
        ${collapsed ? '' : `<div class="lesson-grid stage-grid">${items.map(javaCardHtml).join('')}</div>`}
      </div>`;
  }).join('');
}

function refreshJavaList() {
  const box = document.getElementById('javaList');
  if (box) box.innerHTML = javaListHtml();
}

function renderJavaCourse() {
  const mastered = JAVA_LESSONS.filter(l => (progress.lessonDone[l.id] || {}).mastered).length;
  const quizDone = JAVA_LESSONS.filter(l => progress.lessonQuiz[l.id] !== undefined).length;
  const totalPoints = JAVA_LESSONS.reduce((sum, l) => sum + l.keyPoints.length, 0);
  const nextLesson = JAVA_LESSONS.find(l => !(progress.lessonDone[l.id] || {}).mastered);
  const nextHtml = nextLesson
    ? `<button class="btn primary" onclick="navigate('java:${nextLesson.id}')">继续学：第 ${nextLesson.no} 课 ${nextLesson.title.split('：')[0]} →</button>`
    : '<button class="btn primary" onclick="navigate(\'topics\')">全部完成！去刷 m9 面向对象知识点 →</button>';

  return `
    <div class="hero">
      <h1>Java 基础 ☕</h1>
      <p>目标：<strong>读懂下午卷试题六（Java 设计模式填空，15 分）</strong>，并为后续开发打底。8 课按"骨架 → 面向对象 → 实战"推进，每课带随堂题，不要求会写完整程序，<strong>能认、能读、能填</strong>即可。</p>
    </div>
    <div class="callout tip" style="margin-bottom:20px">
      <div class="callout-title">💡 这门课怎么用</div>
      试题五（C 算法）和试题六（Java/C++ 设计模式）二选一。学完本课你就能按"读类图 → 对指纹 → 填空"三步拿分；概念层的深入辨析请配合 <span style="color:var(--accent);cursor:pointer" onclick="navigate('topics')">🎯 知识点精学</span> 的 m9 面向对象模块。
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${JAVA_LESSONS.length}</div><div class="label">课程节数</div></div>
      <div class="stat-card"><div class="num green">${mastered}</div><div class="label">已掌握</div></div>
      <div class="stat-card"><div class="num orange">${quizDone}</div><div class="label">已做随堂题</div></div>
      <div class="stat-card"><div class="num">${totalPoints}</div><div class="label">重点标注</div></div>
    </div>
    <div style="margin:18px 0">${nextHtml}</div>
    <div id="javaList">${javaListHtml()}</div>
    <div class="callout" style="margin-top:24px">
      <div class="callout-title">📌 与考试的关系</div>
      本课覆盖试题六所需的全部语言能力：J01–J02 打骨架，J03–J05 是面向对象三大件（对应 m9 的高频考点），J06 认容器代码，J07–J08 直接对准试题六。学完建议回到 <span style="color:var(--accent);cursor:pointer" onclick="navigate('topic:T132')">a5 Java 设计模式填空页</span> 做巩固。
    </div>`;
}

function renderJavaLessonPage(id) {
  const ls = JAVA_LESSONS.find(l => l.id === id);
  if (!ls) return renderJavaCourse();
  return renderLesson(ls, JAVA_LESSONS);
}
