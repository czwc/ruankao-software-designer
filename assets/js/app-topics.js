/* ===== 知识点精学页面渲染（独立于 app.js，避免主文件膨胀） ===== */
/* 依赖：TOPICS / WEAK_TAG_DEFS（data-topics.js）、STUDY_STATE（data-study-state.js） */

// 知识点注册表：data-topics.js 定义 TOPICS，data-topics-m*.js 自注册追加
if (typeof globalThis !== 'undefined' && globalThis.__TOPICS_REGISTRY) {
  TOPICS.push(...globalThis.__TOPICS_REGISTRY);
  globalThis.__TOPICS_REGISTRY.length = 0;
}

let topicFilter = { module: 'all', keyword: '', status: 'all' };
let topicCollapsed = {};

// 讲解深化层：前置自测 / 易混对比 / 深度拆解 / 分层例题（按知识点 id 挂接）
const TOPIC_DEEPEN = Object.assign({},
  (typeof globalThis !== 'undefined' && globalThis.__DEEPEN_REGISTRY) ? globalThis.__DEEPEN_REGISTRY : {},
  (typeof DEEPEN_M1 !== 'undefined' ? DEEPEN_M1 : {}),
  (typeof DEEPEN_M3 !== 'undefined' ? DEEPEN_M3 : {})
);

function topicById(id) { return TOPICS.find(t => t.id === id); }
function topicModuleName(id) {
  const ch = allChapters().find(c => c.id === id);
  return ch ? ch.title : id;
}

// 该知识点是否已学/掌握（读 localStorage 进度 + 状态文件）
function topicStatus(t) {
  const qa = (STUDY_STATE.topicQA || []).filter(x => x.topicId === t.id).length;
  const logged = (STUDY_STATE.learningLog || []).some(x => x.refId === t.id && x.mastered);
  return { learned: logged || qa > 0, mastered: logged, qa };
}

// ---------- 知识点列表页 ----------
function renderTopics() {
  const learned = TOPICS.filter(t => topicStatus(t).learned).length;
  const mastered = TOPICS.filter(t => topicStatus(t).mastered).length;
  const qaCount = (STUDY_STATE.topicQA || []).length;
  const weakCount = Object.keys(STUDY_STATE.weakPoints || {}).length;

  return `
    <div class="hero">
      <h1>知识点精学 🎯</h1>
      <p>每个考点按"前置自测 → 目标 → 概念 → 通俗 → 真题 → 难点 → 深度拆解 → 易混对比 → 分层例题 → 自测"十段展开：先确认基础，再听懂原理，最后用带巩固标注的例题练透。提问后答疑写回本页。</p>
    </div>
    <div class="stats">
      <div class="stat-card"><div class="num">${TOPICS.length}</div><div class="label">知识点总数</div></div>
      <div class="stat-card"><div class="num green">${learned}</div><div class="label">已学</div></div>
      <div class="stat-card"><div class="num orange">${mastered}</div><div class="label">已掌握</div></div>
      <div class="stat-card"><div class="num">${qaCount}</div><div class="label">答疑沉淀</div></div>
    </div>
    ${weakCount ? `<div class="callout warn" style="margin-top:18px">
      <div class="callout-title">⚠️ 你的薄弱点画像</div>
      ${Object.entries(STUDY_STATE.weakPoints).sort((a,b)=>b[1].count-a[1].count).slice(0,5).map(([k,v])=>{
        const def = WEAK_TAG_DEFS[k];
        return `<span class="weak-chip">${def ? def.icon + ' ' + def.name : k} ×${v.count}</span>`;
      }).join('')}
      <div style="margin-top:8px;font-size:13px;color:var(--text-2)">进入相关知识点页时，会自动插入针对这些薄弱点的补充讲解与练习提示。</div>
    </div>` : ''}
    <div class="topic-filter-bar" id="topicFilterBar">
      <select id="topicFilterModule" onchange="setTopicFilter('module',this.value)">
        <option value="all">全部模块</option>
        ${[...new Set(TOPICS.map(t=>t.moduleId))].map(id=>`<option value="${id}" ${topicFilter.module===id?'selected':''}>${topicModuleName(id)}</option>`).join('')}
      </select>
      <div class="filter-chips">
        <button class="filter-chip ${topicFilter.status==='all'?'on':''}" data-group="status" data-value="all" onclick="setTopicFilter('status','all')">全部</button>
        <button class="filter-chip ${topicFilter.status==='todo'?'on':''}" data-group="status" data-value="todo" onclick="setTopicFilter('status','todo')">未学</button>
        <button class="filter-chip ${topicFilter.status==='learned'?'on':''}" data-group="status" data-value="learned" onclick="setTopicFilter('status','learned')">已学</button>
      </div>
      <input id="topicSearch" class="filter-search" type="text" placeholder="搜知识点/概念…" value="${escAttr(topicFilter.keyword)}" oninput="searchTopics(this.value)">
    </div>
    <div id="topicGroups">${topicGroupsHtml()}</div>
    <div class="callout tip" style="margin-top:24px">
      <div class="callout-title">💡 怎么用</div>
      点开一个知识点 → 按六段顺序学 → 不懂就在对话里问我（带上知识点编号如 T021），我回答后会把答疑<strong>写回这一页</strong>并更新你的薄弱点画像。下次进来就能看到"答疑沉淀"和自动补充的讲解。
    </div>`;
}

function escAttr(s) { return String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }

function filteredTopics() {
  const kw = topicFilter.keyword.trim().toLowerCase();
  return TOPICS.filter(t => {
    if (topicFilter.module !== 'all' && t.moduleId !== topicFilter.module) return false;
    if (topicFilter.status === 'todo' && topicStatus(t).learned) return false;
    if (topicFilter.status === 'learned' && !topicStatus(t).learned) return false;
    if (kw) {
      const hay = [t.title, t.summary, ...t.concepts.map(c=>c.term+c.def), ...t.weakTags].join(' ').toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

function topicGroupsHtml() {
  const list = filteredTopics();
  if (!list.length) return '<div class="empty-state">没有匹配的知识点，换个关键词试试。</div>';
  // 按模块 → section 分组
  const groups = {};
  list.forEach(t => {
    const key = t.moduleId + '|' + t.section;
    (groups[key] = groups[key] || { moduleId: t.moduleId, section: t.section, items: [] }).items.push(t);
  });
  return Object.keys(groups).map(key => {
    const g = groups[key];
    const collapsed = topicCollapsed[key];
    const done = g.items.filter(t=>topicStatus(t).learned).length;
    return `<div class="topic-group">
      <div class="topic-group-head" onclick="toggleTopicGroup('${key}')">
        <span class="topic-group-toggle">${collapsed ? '▶' : '▼'}</span>
        <span class="topic-group-title">${topicModuleName(g.moduleId)} · ${g.section}</span>
        <span class="topic-group-progress">${done}/${g.items.length} 已学</span>
      </div>
      ${collapsed ? '' : `<div class="topic-grid">${g.items.map(topicCardHtml).join('')}</div>`}
    </div>`;
  }).join('');
}

function topicCardHtml(t) {
  const st = topicStatus(t);
  const weakHit = (STUDY_STATE.weakPoints || {});
  const hit = t.weakTags.filter(tag => weakHit[tag]).length;
  const exCount = ((TOPIC_DEEPEN[t.id] || {}).examples || []).length;
  return `<div class="topic-card ${st.mastered?'mastered':''}" onclick="navigate('topic:${t.id}')">
    <div class="topic-card-top">
      <span class="topic-code">${t.id}</span>
      <span class="topic-level lvl-${t.level}">${t.level}</span>
      ${st.mastered ? '<span class="topic-done">✓ 掌握</span>' : st.learned ? '<span class="topic-learning">学习中</span>' : ''}
    </div>
    <h3>${t.title}</h3>
    <p>${t.summary}</p>
    <div class="topic-card-foot">
      <span>${st.qa ? st.qa + ' 条答疑' : '未提问'}</span>
      ${exCount ? `<span>📝 ${exCount} 道例题</span>` : ''}
      ${hit ? `<span class="topic-weak">⚠️ ${hit} 个薄弱点</span>` : ''}
    </div>
  </div>`;
}

function setTopicFilter(key, value) {
  topicFilter[key] = value;
  refreshTopicList();
}
function searchTopics(v) {
  topicFilter.keyword = v;
  const el = document.getElementById('topicGroups');
  if (el) el.innerHTML = topicGroupsHtml();
}
function toggleTopicGroup(key) {
  topicCollapsed[key] = !topicCollapsed[key];
  const el = document.getElementById('topicGroups');
  if (el) el.innerHTML = topicGroupsHtml();
}
function refreshTopicList() {
  const el = document.getElementById('topicGroups');
  if (el) el.innerHTML = topicGroupsHtml();
  document.querySelectorAll('.filter-chip[data-group="status"]').forEach(chip => {
    if (chip.classList && chip.classList.toggle) chip.classList.toggle('on', chip.dataset.value === topicFilter.status);
  });
}

// ---------- 知识点详情页（六段结构） ----------
function renderTopic(t) {
  const objectives = t.objectives.map(o=>`<li>${o}</li>`).join('');
  const concepts = t.concepts.map(c=>`<div class="topic-concept"><strong>${c.term}</strong><span>${c.def}</span></div>`).join('');
  const hardSteps = t.hard.steps.map(s=>`<div class="hard-step"><div class="hard-step-t">${s.t}</div><div class="hard-step-d">${s.d}</div></div>`).join('');
  const st = topicStatus(t);

  // ===== 讲解深化层 =====
  const dp = TOPIC_DEEPEN[t.id] || {};

  // 前置自测：先判断理解水平，基础不够先补再学
  const prereqHtml = (dp.prereq && dp.prereq.length) ? `
    <div class="lesson-block" id="topic-pre">
      <h3>② 前置自测 · 先确认基础</h3>
      <p class="block-hint">下面这些你能答上来吗？答不上先回头补，再往下学——比硬啃省心得多。</p>
      <ul class="prereq-list">${dp.prereq.map(p=>`<li>${p}</li>`).join('')}</ul>
    </div>` : '';

  // 深度拆解：把只给结论的推演过程手把手走一遍
  const supplementHtml = dp.supplement ? `
    <div class="lesson-block" id="topic-supplement">
      <h3>⑦ 深度拆解 · ${dp.supplement.title}</h3>
      <div class="deep-steps">${dp.supplement.steps.map((s,i)=>`
        <div class="deep-step"><span class="deep-step-n">${i+1}</span><div class="deep-step-body"><strong>${s.t}</strong><div>${s.d}</div></div></div>`).join('')}</div>
      <div class="deep-note">${dp.supplement.note || ''}</div>
    </div>` : '';

  // 易混对比：默认展示，不再依赖薄弱点命中
  const confHtml = (dp.confusions && dp.confusions.length) ? `
    <div class="lesson-block" id="topic-confusions">
      <h3>⑧ 易混淆点对比</h3>
      ${dp.confusions.map(c=>`
        <div class="conf-item">
          <div class="conf-pair"><span>${c.a}</span><span class="conf-vs">VS</span><span>${c.b}</span></div>
          <div class="conf-key">${c.key}</div>
        </div>`).join('')}
    </div>` : '';

  // 下午案例题专有段落：答题模板 / 采分点 / 常见失分
  const cs = t.caseStudy;
  const caseHtml = cs ? `
    <div class="lesson-block" id="topic-case">
      <h3>⑦ 下午案例题 · 答题模板与采分点</h3>
      ${cs.template && cs.template.length ? `<div class="case-subtitle">答题模板（按这个顺序写）</div>
      <div class="case-template">${cs.template.map((s,i)=>`<div class="case-step"><span class="case-step-n">${i+1}</span><div><strong>${s.t}</strong><div>${s.d}</div></div></div>`).join('')}</div>` : ''}
      ${cs.scoring && cs.scoring.length ? `<div class="case-subtitle">采分点（写到这些关键词才得分）</div>
      <ul class="case-scoring">${cs.scoring.map(s=>`<li>${s}</li>`).join('')}</ul>` : ''}
      ${cs.mistakes && cs.mistakes.length ? `<div class="case-subtitle">常见失分（这些坑别踩）</div>
      <div class="case-mistakes">${cs.mistakes.map(m=>`<div class="case-mistake"><span class="case-mistake-wrong">✗ ${m.wrong}</span><span class="case-mistake-fix">→ ${m.fix}</span></div>`).join('')}</div>` : ''}
      ${cs.note ? `<div class="deep-note">${cs.note}</div>` : ''}
    </div>` : '';

  // 分层例题：入门→巩固→进阶，每题显式标注巩固的知识点
  const exHtml = (dp.examples && dp.examples.length) ? `
    <div class="lesson-block" id="topic-examples">
      <h3>⑨ 分层例题与练习</h3>
      <p class="block-hint">按 入门 → 巩固 → 进阶 递进。点选项即时判分，每道题都标了它巩固的知识点。</p>
      ${dp.examples.map((ex,i)=>{
        const lv = { '入门':'easy', '巩固':'mid', '进阶':'hard' }[ex.level] || 'mid';
        return `<div class="ex-item" id="exItem-${t.id}-${i}">
          <div class="ex-head"><span class="ex-level lv-${lv}">${ex.level}</span><span class="ex-q">${ex.q}</span></div>
          <div class="ex-options">${ex.options.map((o,j)=>`<button class="ex-opt" onclick="answerDeepenExample('${t.id}',${i},${j})">${'ABCD'[j]}. ${o}</button>`).join('')}</div>
          <div class="ex-result" id="exResult-${t.id}-${i}"></div>
          <div class="ex-reinforce">🎯 ${ex.reinforce}</div>
        </div>`;
      }).join('')}
    </div>` : '';

  // 薄弱点命中 → 插入补充讲解
  const weakHit = STUDY_STATE.weakPoints || {};
  const hitTags = t.weakTags.filter(tag => weakHit[tag]);
  const remedyHtml = hitTags.map(tag => {
    const def = WEAK_TAG_DEFS[tag];
    const r = t.remedies[tag];
    if (!r) return '';
    return `<div class="remedy-block">
      <div class="remedy-head">${def ? def.icon : '⚠️'} 针对你的薄弱点：${def ? def.name : tag} <span class="remedy-count">已命中 ${weakHit[tag].count} 次</span></div>
      <div class="remedy-explain">${r.explain}</div>
      <div class="remedy-practice"><strong>练习提示</strong><ul>${(r.practice||[]).map(p=>`<li>${p}</li>`).join('')}</ul></div>
    </div>`;
  }).join('');

  // 答疑沉淀：从状态文件读取该知识点的历史问答
  const qa = (STUDY_STATE.topicQA || []).filter(x => x.topicId === t.id);
  const qaHtml = qa.length
    ? qa.map(q=>`<div class="qa-item">
        <div class="qa-date">${q.date} <span class="qa-tags">${(q.tags||[]).map(tag=>{
          const d=WEAK_TAG_DEFS[tag]; return `<span class="qa-tag">${d?d.icon+' '+d.name:tag}</span>`;
        }).join('')}</span></div>
        <div class="qa-q"><strong>问：</strong>${q.question}</div>
        <div class="qa-a"><strong>答：</strong>${q.answer}</div>
      </div>`).join('')
    : '<div class="qa-empty">还没有答疑记录。在对话里提问（带上 ' + t.id + '），回答会自动沉淀到这里。</div>';

  // 段落锚点（按实际存在的段落生成）
  const anchors = ['obj'];
  if (prereqHtml) anchors.push('pre');
  anchors.push('concepts','plain','evidence','hard');
  if (caseHtml) anchors.push('case');
  if (supplementHtml) anchors.push('supplement');
  if (confHtml) anchors.push('confusions');
  if (exHtml) anchors.push('examples');
  anchors.push('quiz');
  if (remedyHtml) anchors.push('remedy');
  anchors.push('qa');
  const anchorNames = {obj:'目标',pre:'前置',concepts:'概念',plain:'通俗',evidence:'真题',hard:'难点',case:'模板',supplement:'拆解',confusions:'易混',examples:'例题',quiz:'自测',remedy:'补充',qa:'答疑'};

  const html = `<div class="topic-detail">
    <div class="topic-breadcrumb">
      <span onclick="navigate('topics')">知识点精学</span> / 
      <span>${topicModuleName(t.moduleId)}</span> / 
      <span>${t.section}</span> / <strong>${t.title}</strong>
    </div>
    <div class="topic-detail-head">
      <div class="topic-detail-code">${t.id} · ${t.level}</div>
      <h1>${t.title}</h1>
      <p class="lead">${t.summary}</p>
      ${st.mastered?'<span class="topic-done">✓ 已掌握</span>':''}
    </div>
    <div class="lesson-anchors">
      ${anchors.map(a=>`<button class="anchor-chip" onclick="jumpTopicBlock('topic-${a}')">${anchorNames[a]}</button>`).join('')}
    </div>

    <div class="lesson-block" id="topic-obj">
      <h3>① 学习目标</h3>
      <p class="block-hint">学完这一页，你应该能：</p>
      <ul class="obj-list">${objectives}</ul>
    </div>
    ${prereqHtml}

    <div class="lesson-block" id="topic-concepts">
      <h3>③ 核心概念</h3>
      <div class="topic-concepts">${concepts}</div>
    </div>

    <div class="lesson-block" id="topic-plain">
      <h3>④ 通俗讲解</h3>
      <div class="plain-lead">${t.plain.lead}</div>
      <p>${t.plain.text}</p>
      <div class="plain-why"><strong>为什么发明它：</strong>${t.plain.why}</div>
    </div>

    <div class="lesson-block" id="topic-evidence">
      <h3>⑤ 真实可核验案例</h3>
      <div class="evidence-source">${t.evidence.examId ? `<span class="src-badge src-real">真题原题</span> ${t.evidence.label || t.evidence.examId} · 可在「真题精练」按题号核对` : `<span class="src-badge src-book">教材结论</span> 自编变式 · 非真题`}</div>
      <div class="evidence-stem">${t.evidence.stem}</div>
      <div class="evidence-options">${t.evidence.options.map((o,i)=>`<div class="ev-opt ${i===t.evidence.answer?'correct':''}">${'ABCD'[i]}. ${o}</div>`).join('')}</div>
      <div class="evidence-analysis"><strong>解析：</strong>${t.evidence.analysis}</div>
      <div class="evidence-foot">${t.evidence.source || t.evidence.anchor || ''}</div>
      ${t.evidence.examId ? `<button class="btn primary" style="margin-top:12px" onclick="navigate('realtest')">去真题精练核对 →</button>` : ''}
    </div>

    <div class="lesson-block" id="topic-hard">
      <h3>⑥ 难点示例 · 逐步说明</h3>
      <div class="hard-title">${t.hard.title}</div>
      <div class="hard-q">${t.hard.q}</div>
      <div class="hard-steps">${hardSteps}</div>
      <div class="hard-answer"><strong>答案：</strong>${t.hard.answer}</div>
      <div class="hard-note">${t.hard.note}</div>
    </div>
    ${caseHtml}
    ${supplementHtml}
    ${confHtml}
    ${exHtml}

    <div class="lesson-block quiz-block" id="topic-quiz">
      <h3>⑩ 自测题</h3>
      <div class="quiz-q">${t.quiz.q}</div>
      <div class="quiz-options" id="topicQuizOpts">
        ${t.quiz.options.map((o,i)=>`<button class="quiz-opt" onclick="answerTopicQuiz('${t.id}',${i})">${'ABCD'[i]}. ${o}</button>`).join('')}
      </div>
      <div id="topicQuizResult"></div>
    </div>

    ${remedyHtml ? `<div class="lesson-block" id="topic-remedy"><h3>🎯 针对你的薄弱点 · 补充讲解</h3>${remedyHtml}</div>` : ''}

    <div class="lesson-block qa-block" id="topic-qa">
      <h3>💬 答疑沉淀 <span class="qa-count">${qa.length}</span></h3>
      <p class="block-hint">这里记录你在对话里针对本知识点问过的问题。不懂就问，回答会自动写回这一页。</p>
      ${qaHtml}
      <div class="qa-howto">在对话里这样说即可：<code>讲讲 ${t.id} 的${t.concepts[0].term}</code> 或 <code>${t.title}怎么算</code></div>
    </div>

    <div class="lesson-block takeaway-block">
      <h3>🗝️ 只带走 3 句话</h3>
      <ol class="takeaway-list">${t.takeaways.map(x=>`<li>${x}</li>`).join('')}</ol>
    </div>
    <div style="margin:20px 0 40px">
      <button class="btn primary" onclick="navigate('topics')">← 返回知识点列表</button>
    </div>
  </div>`;
  // 核心术语自动加背景色，强化记忆锚点
  return hlTerms(html, t.concepts.map(c => c.term));
}

// 分层例题作答：即时反馈 + 显示巩固映射
function answerDeepenExample(topicId, exIdx, choice) {
  const dp = TOPIC_DEEPEN[topicId] || {};
  const ex = (dp.examples || [])[exIdx];
  if (!ex) return;
  const ok = choice === ex.answer;
  const box = document.getElementById('exResult-' + topicId + '-' + exIdx);
  if (box) {
    box.innerHTML = `<div class="ex-feedback ${ok ? 'ok' : 'no'}">
      <strong>${ok ? '✓ 答对了' : '✗ 再想想'}</strong> · 正确答案 ${'ABCD'[ex.answer]}
      <div>${ex.why}</div>
    </div>`;
  }
  const wrap = document.getElementById('exItem-' + topicId + '-' + exIdx);
  if (wrap && wrap.querySelectorAll) {
    wrap.querySelectorAll('.ex-opt').forEach((b, i) => {
      if (!b.classList) return;
      b.classList.toggle('picked', i === choice);
      b.classList.toggle('correct', i === ex.answer);
      b.classList.toggle('wrong', !ok && i === choice);
    });
  }
}

function jumpTopicBlock(id) {
  const el = document.getElementById(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function answerTopicQuiz(id, i) {
  const t = topicById(id);
  const ok = i === t.quiz.answer;
  const box = document.getElementById('topicQuizResult');
  if (box) box.innerHTML = `<div class="quiz-feedback ${ok?'ok':'no'}">${ok?'✓ 回答正确':'✗ 再想想'} —— ${t.quiz.explain}</div>`;
  document.querySelectorAll('#topicQuizOpts .quiz-opt').forEach((b,idx)=>{
    if (b.classList) b.classList.toggle('picked', idx === i);
  });
}
