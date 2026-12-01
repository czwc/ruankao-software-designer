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
  },
  {
    id: 'L02',
    no: 2,
    date: '2026-12-01',
    stage: 1,
    moduleId: 'm3',
    title: '栈与队列 · 循环队列',
    concept: '两个"操作受限的线性表"：栈只从顶端进出，队列两端分工；循环队列用取模解决假溢出。',
    star: 3,
    intuition: {
      lead: '叠盘子 vs 排队买票',
      text: '栈像<strong>叠盘子</strong>——只能在最上面放、最上面取，最后放的先被拿走；队列像<strong>排队买票</strong>——从队尾进、队头出，先来的先服务。',
      why: '为什么限制操作：不是所有场景都需要"任意位置插删"。只允许在一端操作，能把复杂度压到 O(1)，正好匹配表达式求值、遍历等特定问题的天然结构。'
    },
    principle: `
      <p>栈和队列都是<strong>线性表的特例</strong>——逻辑上仍是一对一，"线性"没变，只是把"能在哪里插删"限制住了。</p>
      <table class="lesson-table">
        <tr><th>对比维度</th><th>栈</th><th>队列</th></tr>
        <tr><td>操作规则</td><td>只在<span class="hl good">栈顶</span>插删，栈底固定</td><td><span class="hl good">队尾</span>插、<span class="hl good">队头</span>删</td></tr>
        <tr><td>次序</td><td><strong>后进先出 LIFO</strong></td><td><strong>先进先出 FIFO</strong></td></tr>
        <tr><td>常见操作</td><td>push 入栈 / pop 出栈 / top 读栈顶<br>顺序栈空：<code>top = -1</code></td><td>入队 / 出队<br>front 指队头，rear 指队尾下一位</td></tr>
        <tr><td>典型应用</td><td>表达式求值、括号匹配、递归、深度优先遍历</td><td>广度优先遍历、层次遍历、打印缓冲</td></tr>
      </table>
      <p style="margin-top:12px"><strong>循环队列（必考）</strong>：把顺序队列的数组首尾相接，用取模绕回开头，解决"假溢出"（rear 到末尾但前面还有空位）。设数组容量为 m：</p>
      <div class="formula">队空：front == rear　　队满：(rear + 1) % m == front　　队长：(rear - front + m) % m</div>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">队满要<strong>牺牲一个存储单元</strong>，否则无法区分队空和队满——所以容量为 m 的循环队列最多存 <strong>m−1</strong> 个元素。</p>`,
    exam: {
      rule: '三种典型问法：① 给入栈序列判断出栈序列是否合法——<strong>模拟入栈，过程中随时可出栈</strong>；② 给 front/rear/m 算队长或判空满——直接套三条公式；③ 应用匹配——需"回头/回溯"用栈，按序处理用队列。',
      freq: '上午单选高频考点，循环队列几乎每年必考；也是下午算法题与树/图遍历的前置基础。',
      anchor: '本课判定公式与出栈序列规则为教材第 3 章标准结论，随堂题据此自编（非真题）；m3 模块已收录相关真题，可在「真题精练」按章节筛选。'
    },
    traps: [
      '容量为 m 的循环队列<strong>最多存 m−1 个元素</strong>——那一个位置是特意空出来判满的。',
      '<code>rear == m−1</code> <strong>不代表队满</strong>，只是"假溢出"，取模绕回去还有空间。',
      '判断出栈序列时别默认"全部入完再出"——<strong>入栈过程中随时能出栈</strong>。例：入栈 1,2,3,4，出栈序列 4,1,2,3 不可能（4 先出则 1,2,3 已在栈内，只能 3 先出）。',
      '栈和队列是<strong>逻辑结构</strong>（操作受限的线性表），顺序存储和链式存储都能实现，别把"栈"和"顺序栈"混为一谈。',
      '教材约定 front 指向队头元素、rear 指向队尾元素的<strong>下一个位置</strong>；个别题目约定不同，先看题干说明再套公式。'
    ],
    diagram: `<svg viewBox="0 0 680 252" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>栈与队列的进出方向对比</title>
  <desc>栈只在顶端进出，后进先出；队列从队尾入、队头出，先进先出。</desc>
  <defs>
    <marker id="lessonArrow2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="40" y="26" fill="var(--accent)" font-size="14" font-weight="500">栈：只从顶端进出（LIFO）</text>
  <text x="380" y="26" fill="var(--orange)" font-size="14" font-weight="500">队列：两端分工（FIFO）</text>
  <g fill="var(--panel-2)" stroke="var(--accent)" stroke-width="0.5">
    <rect x="150" y="44" width="160" height="32" rx="8"/><rect x="150" y="84" width="160" height="32" rx="8"/><rect x="150" y="124" width="160" height="32" rx="8"/><rect x="150" y="164" width="160" height="32" rx="8"/>
  </g>
  <g fill="var(--text)" font-size="13" text-anchor="middle" dominant-baseline="central">
    <text x="230" y="60">4 ← 栈顶</text><text x="230" y="100">3</text><text x="230" y="140">2</text><text x="230" y="180">1 ← 栈底</text>
  </g>
  <path d="M340 48 L340 30" fill="none" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#lessonArrow2)"/>
  <path d="M352 30 L352 48" fill="none" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#lessonArrow2)"/>
  <text x="346" y="22" fill="var(--accent)" font-size="11" text-anchor="middle">入/出</text>
  <g fill="var(--panel-2)" stroke="var(--orange)" stroke-width="0.5">
    <rect x="400" y="96" width="52" height="46" rx="8"/><rect x="460" y="96" width="52" height="46" rx="8"/><rect x="520" y="96" width="52" height="46" rx="8"/><rect x="580" y="96" width="52" height="46" rx="8"/>
  </g>
  <g fill="var(--text)" font-size="14" text-anchor="middle" dominant-baseline="central">
    <text x="426" y="119">A</text><text x="486" y="119">B</text><text x="546" y="119">C</text><text x="606" y="119">D</text>
  </g>
  <text x="400" y="84" fill="var(--orange)" font-size="11" text-anchor="middle">队头 front</text>
  <text x="606" y="84" fill="var(--orange)" font-size="11" text-anchor="middle">队尾 rear</text>
  <path d="M400 156 L364 156" fill="none" stroke="var(--orange)" stroke-width="1.5" marker-end="url(#lessonArrow2)"/>
  <path d="M632 156 L638 156" fill="none" stroke="var(--orange)" stroke-width="1.5" marker-end="url(#lessonArrow2)"/>
  <text x="380" y="176" fill="var(--orange)" font-size="12" text-anchor="middle">出队</text>
  <text x="612" y="176" fill="var(--orange)" font-size="12" text-anchor="middle">入队</text>
  <text x="40" y="218" fill="var(--text-2)" font-size="12">栈：4 先出，1 最后出 · 表达式 / 递归 / 深度优先遍历</text>
  <text x="380" y="218" fill="var(--text-2)" font-size="12">队列：A 先出，D 最后出 · 广度优先 / 层次遍历</text>
  <text x="40" y="238" fill="var(--text-2)" font-size="12">两者都是线性表的特例——只是限制了"能在哪里插删"</text>
</svg>`,
    keyPoints: [
      { level: '必考', text: '栈后进先出 LIFO；队列先进先出 FIFO' },
      { level: '必考', text: '循环队列：队空 front==rear；队满 (rear+1)%m==front；队长 (rear−front+m)%m' },
      { level: '易错', text: '容量为 m 的循环队列最多存 m−1 个元素，牺牲一个单元判满' },
      { level: '高频', text: '出栈序列合法性：模拟入栈，过程中随时可出栈' },
      { level: '高频', text: '应用匹配：回溯/表达式/DFS 用栈；层次遍历/缓冲用队列' },
      { level: '掌握', text: '假溢出：rear 到数组末尾不等于队满，取模绕回' },
      { level: '了解', text: '栈和队列是逻辑结构，顺序存储与链式存储均可实现' }
    ],
    quiz: {
      q: '某循环队列顺序存储在数组 A[0..m−1] 中，front 指向队头元素，rear 指向队尾元素的下一个位置，则判断队列为满的条件是（ ）。',
      options: ['front == rear', '(rear + 1) % m == front', '(front + 1) % m == rear', 'rear == m − 1'],
      answer: 1,
      explain: 'A 是队空条件，不是队满；B 正确——rear 绕回后若与 front 重合即满，故必须空出一格区分空满；C 把 front 和 rear 写反了；D 是"假溢出"的错觉，rear 到末尾不代表真满，取模绕回还有空间。选 B。',
      type: '自编练习题 · 教材标准结论（非真题）'
    },
    takeaways: [
      '栈只从栈顶进出，后进先出；队列队尾进、队头出，先进先出。',
      '循环队列用取模解决假溢出：队空 front==rear，队满 (rear+1)%m==front，最多存 m−1 个。',
      '栈和队列都是操作受限的线性表——要"回头"用栈，要"按序处理"用队列。'
    ]
  }
];
