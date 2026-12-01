/* ===== 课堂讲义数据 =====
 * 每讲完一课就在这里追加一页，结构统一，站点自动渲染。
 * 字段说明：
 *   no        课次序号
 *   date      授课日期（YYYY-MM-DD）
 *   stage     所属学习阶段 1-6（对应 STUDY_PLAN，用于列表分组）
 *   moduleId  关联上午/下午模块 id（用于联动）
 *   title     课题（一个核心概念）
 *   concept   一句话点题
 *   star      重要度 1-3（列表页显示）
 *   intuition L1 直觉：生活类比
 *   principle L2 原理：精确定义 + 对比表/公式（HTML）
 *   exam      L3 考法：真题怎么考 + 判定规则
 *   traps     L4 陷阱：易错点数组
 *   diagram   内嵌 SVG 可视化（用站点 CSS 变量，自动适配明暗主题）
 *   keyPoints 重点标注数组 { level, text }，level ∈ 必考|高频|易错|掌握|了解
 *   quiz      随堂题 { q, options, answer, explain, type }
 *   takeaways 带走的三句话
 */

const LESSONS = [
  {
    id: 'L01',
    no: 1,
    date: '2026-12-01',
    stage: 1,
    moduleId: 'm3',
    title: '线性表 · 顺序表 vs 链表',
    concept: '一串有先后次序的数据，在内存里怎么摆，决定了查和改的快慢。',
    star: 3,
    intuition: {
      lead: '电影院连号座位 vs 寻宝游戏',
      text: '顺序表像<strong>连号座位</strong>——拿到"第 8 排 12 座"就能直接走过去；链表像<strong>寻宝游戏</strong>——每张纸条只写"内容 + 下一张藏在哪"，想找第 8 张必须从第 1 张顺着摸下去。',
      why: '为什么发明它：要存一串<strong>有先后次序</strong>的数据（如全班成绩按学号排）。"排成一排"只是逻辑规定，在内存里怎么放有两种完全不同的摆法，性能差很远。'
    },
    principle: `
      <p>线性表是 n 个数据元素的<strong>有限序列</strong>。"线性"只规定一件事：除首尾外，每个元素有且仅有一个前驱和一个后继。至于在内存里怎么放，是另一回事。</p>
      <table class="lesson-table">
        <tr><th>对比维度</th><th>顺序表（数组）</th><th>链表</th></tr>
        <tr><td>存储</td><td>连续空间</td><td>离散空间，靠指针串</td></tr>
        <tr><td>按序号访问</td><td><span class="hl good">O(1)</span> 直接算地址</td><td><span class="hl bad">O(n)</span> 从头顺着摸</td></tr>
        <tr><td>插入删除</td><td><span class="hl bad">O(n)</span> 要挪元素</td><td><span class="hl good">O(1)</span>（已知位置时）</td></tr>
        <tr><td>空间</td><td>可能浪费/溢出</td><td>动态分配，但每结点多一个指针域</td></tr>
      </table>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">一句话记法：<strong>连号座位查得快、改得慢；寻宝纸条地址随便放、改得快、找得慢。</strong></p>`,
    exam: {
      rule: '上午选择题两种典型问法：① 给场景让你判"该用哪种存储"——<strong>频繁查 → 顺序表；频繁改 → 链表</strong>；② 直接问"链表结点地址是否必须连续"——<strong>连续不连续都行</strong>。',
      freq: '上午单选，1 题左右；也是下午 C 算法题的存储基础。',
      anchor: '本课的"按序号访问 O(1) / 插入删除 O(n)"是教材第 3 章标准结论，随堂题据此自编（非真题）。'
    },
    traps: [
      '链表插入删除 O(1) <strong>有前提</strong>——位置已找到。若题目说"在第 i 个位置插入"，还要先遍历 O(n) 找位置，总耗时 O(n)。',
      '顺序表"插入慢"慢在<strong>挪元素</strong>，不是慢在找位置——它找位置恰恰最快。',
      '链表结点地址<strong>不需要连续</strong>，但也不是"必须不连续"，连续照样能串成链。'
    ],
    diagram: `<svg viewBox="0 0 680 234" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>顺序表与链表的存储方式对比</title>
  <desc>上方顺序表元素存放在连续地址，可按下标直达；下方链表元素地址分散，靠指针串成一条链。</desc>
  <defs>
    <marker id="lessonArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="40" y="26" fill="var(--accent)" font-size="14" font-weight="500">顺序表：地址连号，按下标直达</text>
  <g fill="var(--panel-2)" stroke="var(--accent)" stroke-width="0.5">
    <rect x="40" y="38" width="80" height="52" rx="8"/><rect x="128" y="38" width="80" height="52" rx="8"/><rect x="216" y="38" width="80" height="52" rx="8"/><rect x="304" y="38" width="80" height="52" rx="8"/><rect x="392" y="38" width="80" height="52" rx="8"/>
  </g>
  <g fill="var(--text)" font-size="14" text-anchor="middle" dominant-baseline="central">
    <text x="80" y="60">a0</text><text x="168" y="60">a1</text><text x="256" y="60">a2</text><text x="344" y="60">a3</text><text x="432" y="60">a4</text>
  </g>
  <g fill="var(--accent)" font-size="11" text-anchor="middle" dominant-baseline="central">
    <text x="80" y="79">1000</text><text x="168" y="79">1004</text><text x="256" y="79">1008</text><text x="344" y="79">1012</text><text x="432" y="79">1016</text>
  </g>
  <text x="496" y="72" fill="var(--text-2)" font-size="13">地址 +4 递增</text>
  <text x="40" y="122" fill="var(--orange)" font-size="14" font-weight="500">链表：地址分散，靠指针串起来</text>
  <g fill="var(--panel-2)" stroke="var(--orange)" stroke-width="0.5">
    <rect x="45" y="134" width="90" height="52" rx="8"/><rect x="235" y="134" width="90" height="52" rx="8"/><rect x="425" y="134" width="90" height="52" rx="8"/>
  </g>
  <g fill="var(--text)" font-size="14" text-anchor="middle" dominant-baseline="central">
    <text x="90" y="156">a</text><text x="280" y="156">b</text><text x="470" y="156">c</text>
  </g>
  <g fill="var(--orange)" font-size="11" text-anchor="middle" dominant-baseline="central">
    <text x="90" y="175">2000</text><text x="280" y="175">1030</text><text x="470" y="175">4096</text>
  </g>
  <path d="M137 160 L231 160" fill="none" stroke="var(--orange)" stroke-width="1.5" marker-end="url(#lessonArrow)"/>
  <path d="M327 160 L421 160" fill="none" stroke="var(--orange)" stroke-width="1.5" marker-end="url(#lessonArrow)"/>
  <path d="M517 160 L545 160" fill="none" stroke="var(--orange)" stroke-width="1.5" marker-end="url(#lessonArrow)"/>
  <text x="552" y="165" fill="var(--text-2)" font-size="12" dominant-baseline="central">NULL</text>
  <text x="45" y="214" fill="var(--text-2)" font-size="12">按下标找 O(1)　插入删除挪动 O(n)</text>
  <text x="365" y="214" fill="var(--text-2)" font-size="12">按下标找 O(n)　已知位置插删 O(1)</text>
</svg>`,
    keyPoints: [
      { level: '必考', text: '按序号访问：顺序表 O(1)，链表 O(n)' },
      { level: '必考', text: '插入删除：链表 O(1)（位置已知），顺序表 O(n)（挪元素）' },
      { level: '易错', text: '链表插删 O(1) 的前提是"位置已找到"，否则查找 O(n) 是总耗时' },
      { level: '高频', text: '选择判定：频繁查 → 顺序表；频繁改 → 链表' },
      { level: '掌握', text: '链表结点地址连续/不连续均可' },
      { level: '了解', text: '顺序表可能浪费或溢出；链表每结点多一个指针域' }
    ],
    quiz: {
      q: '线性表采用链式存储时，各结点的存储地址（ ）。',
      options: ['必须是连续的', '必须是不连续的', '连续或不连续均可', '与结点的值有关'],
      answer: 2,
      explain: '链式存储靠指针串联，结点地址不必连续，也不必不连续——连续也能串成链，所以"均可"。选 C。',
      type: '自编练习题 · 教材标准结论（非真题）'
    },
    takeaways: [
      '线性表就是"排成一队"的数据，顺序是它唯一的逻辑规矩。',
      '顺序表 = 连号座位：查得快 O(1)，改得慢 O(n)。',
      '链表 = 寻宝纸条：地址随便放，改得快，找第 i 个得从头摸 O(n)。'
    ]
  }
];
