/* ===== 下午案例题知识点 a1–a6（kind：案例，带 caseStudy 三段） =====
 * 下午题为填空/问答式，不设四选一；evidence 提供应试说明，caseStudy 提供模板、采分点、失分点。
 */
const TOPICS_A = [
  {
    id: 'T123', moduleId: 'a1', section: 'A1.1 DFD 基础元素', order: 123, title: '数据流图（DFD）基础元素',
    level: '必考', summary: 'DFD 四种符号的规范画法与父子图平衡原则。',
    objectives: ['能辨认 DFD 四种符号', '理解数据流与控制流的区别', '掌握父子图平衡原则'],
    concepts: [
      { term: '外部实体（E）', def: '矩形/正方形：系统之外的人、组织或系统，是数据的源点或终点。' },
      { term: '加工（P）', def: '圆形/圆角矩形：对数据的处理变换，须命名（动词短语）。' },
      { term: '数据存储（D）', def: '开口矩形/双横线：静态数据的存放处，须命名（名词）。' },
      { term: '数据流', def: '带箭头的线：流动的数据，必须命名（名词性数据），不允许控制流。' }
    ],
    plain: { lead: '数据在系统里怎么"流"', text: 'DFD 只关心数据"从哪来、被怎么加工、存到哪、到哪去"。外部实体只站在系统边界外；每个加工必须既有输入又有输出（只有进没有出是"黑洞"，只有出没有进是"奇迹"）；数据流上写的是数据不是动作。', why: '符号辨认与黑洞/奇迹判断是填空题的常客。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）DFD 补全题常考：补充缺失的数据流、指出错误数据流、给加工命名。', options: [], answer: 0, analysis: '作答要点：先看父图有哪些数据流入/流出该加工，再检查子图是否全部覆盖。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 读说明抓实体', d: '从题干描述里圈出人/组织/外部系统 → 外部实体。' },
        { t: '② 圈动词找加工', d: '"登记、统计、审核、生成"等动词 → 加工，命名用"动词+名词"。' },
        { t: '③ 圈名词找数据流与存储', d: '"报表、申请单、台账" → 数据流；"XX 表、XX 文件、XX 库" → 数据存储。' },
        { t: '④ 查平衡', d: '子图的输入输出数据流必须与父图对应加工完全一致。' }
      ],
      scoring: ['外部实体在系统边界之外（画对矩形）', '加工有编号且父子编号对应（如 1 → 1.1/1.2）', '每个加工都有输入和输出数据流', '数据流命名为名词性数据', '父子图数据流平衡'],
      mistakes: [
        { wrong: '数据流上写了动作词（如"发送通知单"）', fix: '改写为名词性数据"通知单"' },
        { wrong: '画出了控制流（如"确认按钮按下"）', fix: 'DFD 不画控制流，删除或改写为数据流' },
        { wrong: '子图数据流比父图多出一条', fix: '补到父图或删除——违反平衡原则是最高频失分点' },
        { wrong: '外部实体直接连数据存储', fix: '外部实体与存储之间必须经过加工' }
      ]
    },
    hard: { title: '变式：黑洞与奇迹', q: '某加工只有输入没有输出，命名上该怎么纠正？', steps: [{ t: '① 判型', d: '只有进不出=黑洞；只出不进=奇迹。' }, { t: '② 修法', d: '补缺失的数据流：黑洞补输出（加工结果流向何处），奇迹补输入（依据什么加工）。' }], answer: '补齐缺失一侧的数据流', note: '自编应试说明（非真题）。' },
    quiz: { q: 'DFD 中描述"静态数据存放处"的符号是（ ）。', options: ['外部实体', '加工', '数据存储', '数据流'], answer: 2, explain: '数据存储描述静态数据的存放。（自编，非真题）选 C。' },
    weakTags: ['term', 'mapping'],
    remedies: { term: { explain: '矩形实体、圆加工、双线存储、箭头数据流。', practice: ['默画四个符号并命名。'] }, mapping: { explain: '父图编号 1 → 子图 1.1、1.2；数据流父子必须平衡。', practice: ['判断：子图可多一条父图没有的流（错）。'] } },
    takeaways: ['DFD 四符号：实体、加工、存储、数据流。', '加工必须有进有出。', '父子图数据流必须平衡。']
  },
  {
    id: 'T124', moduleId: 'a1', section: 'A1.2 解题步骤与套路', order: 124, title: 'DFD 解题步骤与套路',
    level: '必考', summary: '三大题型（补数据流/找错误/补加工）的通用解题顺序。',
    objectives: ['掌握三问答题顺序', '会用"说明→图"逐句对照法'],
    concepts: [
      { term: '逐句对照法', def: '把题干说明按句子拆开，每句找"谁→做什么→产出什么"，与图一一比对。' },
      { term: '三大题型', def: '①补充数据流（说明里有但图上没画）②指出错误数据流（图上画了但说明没有/方向反）③补充加工或存储。' },
      { term: '答句格式', def: '通常要求"起点-终点"格式，如"XX 申请单：从 XX 到 YY"。' }
    ],
    plain: { lead: '拿着说明书找茬', text: 'DFD 题的本质是"图文对照找差异"。先把题干说明切成短句，每句都去图上找对应的数据流：说明提到、图上没有 → 补；图上有、说明没提 → 可能是错流。回答时按题目要求的格式写"数据流名：起点→终点"，漏了起点终点会丢分。', why: '套路固定，练 3 套真题即可稳拿。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）"请指出图中数据流的错误/补充缺失的数据流"是试题一固定问法。', options: [], answer: 0, analysis: '作答时严格按题目要求的"名称：起点→终点"格式书写。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 拆说明', d: '逐句编号：S1、S2……每句提取"主体-动作-数据"。' },
        { t: '② 对图', d: '每条信息在图中定位：找得到→打勾；找不到→候选补充项。' },
        { t: '③ 辨方向', d: '确认每条流的方向与说明一致（提交类向内、通知类向外）。' },
        { t: '④ 按格式答', d: '"数据流名：起点→终点"，写全不写缩写。' }
      ],
      scoring: ['补的流在说明中有明确文字依据', '方向与说明一致', '名称与说明用词一致（不要自己翻译）', '格式完整：名称+起点+终点'],
      mistakes: [
        { wrong: '补了说明里没有依据的流（凭感觉补）', fix: '每条流必须能指出对应的说明句子' },
        { wrong: '名称写简称或同义词', fix: '照抄说明中的原词，阅卷按关键词给分' },
        { wrong: '漏写起点或终点', fix: '严格按"名称：起点→终点"三要素作答' }
      ]
    },
    hard: { title: '变式：找错误数据流', q: '如何快速锁定"图中多余的数据流"？', steps: [{ t: '① 反向对照', d: '以图为准，逐条流回到说明里找依据。' }, { t: '② 找不到依据的', d: '候选错误项；再看方向是否与说明相反。' }, { t: '③ 答题', d: '写明错误理由并给出正确画法。' }], answer: '逐条流回说明找依据，无依据或方向相反者为错', note: '自编应试说明（非真题）。' },
    quiz: { q: '补充数据流的作答格式应为（ ）。', options: ['只写数据流名', '名称：起点→终点', '只写起点', '画图表示'], answer: 1, explain: '标准格式含名称、起点、终点三要素。（自编，非真题）选 B。' },
    weakTags: ['why', 'mapping'],
    remedies: { why: { explain: '图文对照是唯一依据，绝不凭经验补流。', practice: ['练习一套真题的逐句对照。'] }, mapping: { explain: '提交/申请类流指向系统，通知/报表类流指向外部实体。', practice: ['判断方向练习三题。'] } },
    takeaways: ['拆句→对图→补缺→查方向。', '作答格式：名称：起点→终点。', '用词照抄说明原文。']
  },
  {
    id: 'T125', moduleId: 'a2', section: 'A2.1 E-R 图补全', order: 125, title: 'E-R 图补全',
    level: '必考', summary: '从文字描述中识别实体、联系、属性并补全 E-R 图。',
    objectives: ['能从说明中抽出实体与联系', '能正确标注联系类型'],
    concepts: [
      { term: '实体识别', def: '说明中"管理/存储 XX 信息"的名词多为实体（如员工、项目）。' },
      { term: '联系识别', def: '"A 与 B 之间有 XX 关系" → 菱形联系，联系可带属性。' },
      { term: '联系类型标注', def: '按业务含义标 1:1、1:n、m:n，注意题目有时用数量词暗示（"一个……多个……"）。' }
    ],
    plain: { lead: '把中文描述翻译成图形', text: '下午 E-R 题给一段业务描述和一张缺件的 E-R 图。做法：先圈出所有"XX 信息"（实体），再找"A 和 B 有什么关系"（联系），最后按数量词标 1:n/m:n。缺的实体画矩形、缺的联系画菱形，属性用椭圆挂上去。', why: '固定题型，按句抽取即可。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题二第一问通常为"补全 E-R 图中的实体/联系/联系类型"。', options: [], answer: 0, analysis: '所有答案都能在说明文字中找到依据，避免自由发挥。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 圈实体', d: '"XX 信息/XX 记录" → 实体，对照图中已给出的找缺漏。' },
        { t: '② 找联系', d: '"A 与 B 之间……" → 联系，命名用说明原词。' },
        { t: '③ 标类型', d: '按数量词或业务常识标 1:1 / 1:n / m:n。' },
        { t: '④ 挂属性', d: '说明中"XX 的属性有……"逐个挂到对应实体。' }
      ],
      scoring: ['实体用矩形、联系用菱形、属性用椭圆（符号正确）', '联系类型标注正确', '联系有语义命名', '主键/标识属性常以下划线标记'],
      mistakes: [
        { wrong: '把属性画成实体（如"部门编号"画成矩形）', fix: '编号类是属性；能独立存在、有多个属性描述的才是实体' },
        { wrong: '联系类型凭感觉标', fix: '回说明找数量词："一个部门多名员工"=1:n' },
        { wrong: 'm:n 联系漏画联系属性（如"成绩"）', fix: '联系自己的属性挂在菱形上' }
      ]
    },
    hard: { title: '变式：判断 m:n', q: '"一个学生可选修多门课程，一门课程可被多个学生选修"是什么联系？', steps: [{ t: '① 两头各问', d: '学生→课程：多；课程→学生：多。' }, { t: '② 结论', d: 'm:n。' }], answer: 'm:n 联系', note: '自编应试说明（非真题）。' },
    quiz: { q: '联系自身的属性应挂在（ ）。', options: ['任一实体上', '菱形（联系）上', '两实体各挂一半', '不画属性'], answer: 1, explain: '联系属性挂在菱形上。（自编，非真题）选 B。' },
    weakTags: ['mapping', 'term'],
    remedies: { mapping: { explain: '数量词决定联系类型：都多=m:n、一多一单=1:n、都单=1:1。', practice: ['从三句描述中抽取联系类型。'] }, term: { explain: '矩形=实体、菱形=联系、椭圆=属性。', practice: ['默画三符号。'] } },
    takeaways: ['实体、联系、属性都能在说明中找到依据。', '联系类型按数量词判定。', '联系属性挂菱形。']
  },
  {
    id: 'T126', moduleId: 'a2', section: 'A2.2 E-R 转关系模式', order: 126, title: 'E-R 图转关系模式',
    level: '必考', summary: '1:1、1:n、m:n 三种联系转表的规则与主外键安排。',
    objectives: ['掌握三种联系的转表规则', '能确定主键与外键'],
    concepts: [
      { term: '1:1 联系', def: '并入任一端实体表：加对方主键作外键（+联系属性）。' },
      { term: '1:n 联系', def: '并入 n 端实体表：加 1 端主键作外键（+联系属性）。' },
      { term: 'm:n 联系', def: '必须单独建表，主键=两端主键的组合（联合主键），联系属性放入该表。' }
    ],
    plain: { lead: '联系往"少的那头"并', text: '转表规则一句话：1:1 随便并、1:n 并到多的那头、m:n 单独立表。主键判断：实体表用自身标识（如员工号）；m:n 联系表用"两端主键拼起来"（如学号+课程号），成绩这类联系属性就住在这张表里。', why: '下午题第二问固定考"转关系模式并指出主外键"。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）要求写出关系模式并标明主键，常附带"是否存在冗余/异常"的追问。', options: [], answer: 0, analysis: 'm:n 联系独立建表是标准答案；把 m:n 并入实体表会被判错。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 每实体一表', d: '每个实体转一张表，属性照搬，标识属性作主键。' },
        { t: '② 处理 1:1 / 1:n', d: '联系并入"n"端（1:1 任选一端），加对方主键为外键。' },
        { t: '③ 处理 m:n', d: '独立建联系表，联合主键=两端主键，联系属性加进来。' },
        { t: '④ 标主外键', d: '答题时明确写出"主键：XX；外键：XX"。' }
      ],
      scoring: ['实体表齐全、属性无遗漏', 'm:n 联系单独建表（判分关键）', '主键、外键标注正确', '模式名与联系名符合说明'],
      mistakes: [
        { wrong: '把 m:n 联系的属性（如成绩）放进学生表或课程表', fix: '成绩属于联系，必须放入独立的选课表' },
        { wrong: '联合主键漏掉一端', fix: 'm:n 表主键=两端主键的组合，缺一不可' },
        { wrong: '外键方向写反（1:n 的外键写到了 1 端）', fix: '外键永远加在"多"的那一端' }
      ]
    },
    hard: { title: '变式：选课表的主键', q: '学生-选课-课程中，选课表的主键是什么？', steps: [{ t: '① 判联系', d: '学生与课程是 m:n。' }, { t: '② 立表', d: '选课表独立建。' }, { t: '③ 主键', d: '(学号, 课程号) 联合主键，成绩为非主属性。' }], answer: '联合主键（学号，课程号）', note: '自编应试说明（非真题）。' },
    quiz: { q: '1:n 联系转关系模式时，外键应放在（ ）。', options: ['1 端表', 'n 端表', '单独建表', '两端都放'], answer: 1, explain: '外键加在"多"的一端。（自编，非真题）选 B。' },
    weakTags: ['mapping'],
    remedies: { mapping: { explain: '转表口诀：1:1 随意并、1:n 并 n 端、m:n 独立表。', practice: ['给三种联系各写一个转表方案。'] } },
    takeaways: ['m:n 必须独立建表。', '外键加在 n 端。', '联系表主键=两端主键组合。']
  },
  {
    id: 'T127', moduleId: 'a2', section: 'A2.3 SQL 填空套路与易失分点', order: 127, title: 'SQL 填空套路与易失分点',
    level: '必考', summary: 'SELECT-FROM-WHERE、GROUP BY/HAVING、连接查询的填空套路。',
    objectives: ['掌握 SELECT 基本结构填空', '掌握分组统计与连接查询的填空点'],
    concepts: [
      { term: '基本结构', def: 'SELECT 列 FROM 表 WHERE 条件 GROUP BY 分组列 HAVING 组条件 ORDER BY 排序。' },
      { term: '分组统计', def: 'COUNT/SUM/AVG 配 GROUP BY；"每组中"的条件写 HAVING 不写 WHERE。' },
      { term: '连接查询', def: '多表用 JOIN ON 或 FROM A, B WHERE A.x=B.x；子查询常用 IN / EXISTS / NOT EXISTS。' },
      { term: '权限与视图', def: 'CREATE VIEW 视图 AS SELECT……；GRANT 权限 ON 表 TO 用户。' }
    ],
    plain: { lead: '照葫芦画瓢填空', text: 'SQL 填空题一般给出一条残缺的语句和业务描述。套路：①看空格前后补语法件（GROUP BY 后跟分组列、HAVING 后跟组条件）；②看"每/各"字眼→GROUP BY；③看"至少/所有"→子查询或 HAVING COUNT；④多表查询别忘了连接条件。', why: '填空位置高度规律，掌握高频空位即可。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题二第三问为 SQL 填空，涉及 SELECT/GROUP BY/连接/子查询/权限语句。', options: [], answer: 0, analysis: '高频空位：分组列、HAVING 条件、连接条件、聚合函数参数、GRANT 对象。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 定主表', d: 'FROM 后填什么表：看查询对象与条件涉及谁。' },
        { t: '② 定条件', d: 'WHERE 放普通条件；涉及"每组/每类"的放 HAVING。' },
        { t: '③ 定分组', d: '题目出现"每""各"→ GROUP BY 分组列。' },
        { t: '④ 连接检查', d: '多表必有连接条件：A.外键=B.主键。' }
      ],
      scoring: ['语法完整（SELECT 列与 GROUP BY 列匹配）', '聚合函数使用正确（COUNT(*)、SUM(列)）', '连接条件无遗漏（不产生笛卡尔积）', 'HAVING/WHERE 使用位置正确'],
      mistakes: [
        { wrong: '把组条件写进 WHERE', fix: '聚合后的条件用 HAVING（WHERE 先于分组执行）' },
        { wrong: 'SELECT 的列没出现在 GROUP BY 中', fix: '非聚合列必须全部出现在 GROUP BY 里' },
        { wrong: '两表查询漏写连接条件', fix: '检查是否形成笛卡尔积——漏连接条件是最常见空位' },
        { wrong: 'COUNT(列) 与 COUNT(*) 混用', fix: 'COUNT(列) 忽略 NULL，按业务含义选择' }
      ]
    },
    hard: { title: '变式："全部/至少"类查询', q: '"查询选修了全部课程的学生"SQL 思路是什么？', steps: [{ t: '① 语义', d: '对每个课程都存在选课记录（关系除法）。' }, { t: '② 实现', d: '双重 NOT EXISTS：不存在一门课程是该学生没选的。' }, { t: '③ 或计数', d: 'GROUP BY 学生 HAVING COUNT(DISTINCT 课程号)=(SELECT COUNT(*) FROM 课程)。' }], answer: '双重 NOT EXISTS 或 COUNT 比对', note: '自编应试说明（非真题）。' },
    quiz: { q: '分组后的条件过滤应使用（ ）。', options: ['WHERE', 'HAVING', 'ORDER BY', 'ON'], answer: 1, explain: '分组后的条件用 HAVING。（自编，非真题）选 B。' },
    weakTags: ['calc', 'confuse'],
    remedies: { calc: { explain: '高频空位清单：GROUP BY 列、HAVING 条件、连接条件、聚合参数、GRANT 语法。', practice: ['完成两套真题 SQL 填空。'] }, confuse: { explain: 'WHERE 在分组前、HAVING 在分组后；ON 是连接条件。', practice: ['判断：聚合函数条件可写在 WHERE（错）。'] } },
    takeaways: ['"每/各"→GROUP BY，组条件→HAVING。', '多表必写连接条件。', '全部/至少类查询用 NOT EXISTS 或 COUNT 比对。']
  },
  {
    id: 'T128', moduleId: 'a3', section: 'A3.1 常见 UML 图补题要点', order: 128, title: 'UML 建模补题要点',
    level: '必考', summary: '类图、用例图、顺序图、状态图的填空要点与关系辨析。',
    objectives: ['能按图选对填空内容', '掌握类图六种关系的填空特征'],
    concepts: [
      { term: '类图关系', def: '泛化（空心三角实线）、实现（空心三角虚线）、组合（实心菱形）、聚合（空心菱形）、关联（实线）、依赖（虚线箭头）。' },
      { term: '用例图', def: '参与者、用例、泛化、include（必须执行）、extend（可选扩展）。' },
      { term: '顺序图', def: '生命线、消息（同步实心箭头/异步开箭头/返回虚线）、激活条。' },
      { term: '状态图', def: '初态（实心圆）、终态（带环圆）、状态圆角矩形、转移（事件[条件]/动作）。' }
    ],
    plain: { lead: '看箭头形状答题', text: 'UML 填空一半靠"认符号"：空心三角=泛化/实现（虚线是接口）、菱形=整体部分（实心=同生共死的组合）、虚线箭头=依赖。用例图里 include 是"一定会走"，extend 是"可能走"。顺序图按时间从上往下读消息。', why: '试题三的填空几乎全部围绕符号辨认与关系选择。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题三常考：补类之间的关系、补消息名称、辨析 include/extend。', options: [], answer: 0, analysis: '答案来自图与说明的对应：说明里"由…组成"多为聚合/组合，"是一种"为泛化。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 读说明找关系词', d: '"是一种/属于"→泛化；"由…组成/包含"→聚合或组合；"使用/调用"→依赖。' },
        { t: '② 对符号', d: '按关系词填对箭头类型（空心三角/菱形/虚线）。' },
        { t: '③ 消息按时间排', d: '顺序图填消息名：照说明中的动词短语，注意同步/异步箭头形状。' },
        { t: '④ 状态图对转移', d: '转移标注格式：事件[条件]/动作。' }
      ],
      scoring: ['关系类型与符号画法正确', '泛化与实现（接口）区分正确', '组合与聚合按"同生共死"判定', '消息/转移标注符合标注语法'],
      mistakes: [
        { wrong: '聚合与组合混淆', fix: '组合=整体消亡部分消亡（同生共死），聚合=可独立存在（如班级与学生）' },
        { wrong: '泛化与实现混淆', fix: '实现指向接口用虚线三角；泛化指向父类用实线三角' },
        { wrong: 'include 与 extend 用反', fix: '必须执行的公共行为→include；偶发扩展行为→extend' }
      ]
    },
    hard: { title: '变式：关系词到符号', q: '"汽车由发动机组成，发动机随汽车报废而消亡"用什么关系？', steps: [{ t: '① 整体-部分', d: '汽车-发动机是部分与整体。' }, { t: '② 生命周期', d: '同生共死 → 组合（实心菱形）。' }], answer: '组合关系（实心菱形）', note: '自编应试说明（非真题）。' },
    quiz: { q: '依赖关系使用（ ）箭头。', options: ['实线三角', '虚线三角', '虚线开放箭头', '实线菱形'], answer: 2, explain: '依赖=虚线开放箭头。（自编，非真题）选 C。' },
    weakTags: ['confuse', 'mapping'],
    remedies: { confuse: { explain: '组合实心菱形（同生死）、聚合空心菱形（可独立）；泛化实线三角（类）、实现虚线三角（接口）。', practice: ['画出六种关系符号。'] }, mapping: { explain: 'include 必走、extend 可选；顺序图实心箭头=同步消息。', practice: ['完成一套用例图与顺序图填空。'] } },
    takeaways: ['关系词定关系类型，符号定填空内容。', '组合同生共死、聚合可独立。', '转移标注：事件[条件]/动作。']
  },
  {
    id: 'T129', moduleId: 'a4', section: 'A4.1 常见算法模板', order: 129, title: 'C 算法题常见模板',
    level: '必考', summary: '排序、查找、字符串、链表四类高频代码模板与填空位。',
    objectives: ['掌握四类算法的代码骨架', '能按算法逻辑填空'],
    concepts: [
      { term: '冒泡/选择排序', def: '双层循环 + 比较交换（冒泡）或选最值再交换（选择）。空位常在"内层循环边界"与"交换语句"。' },
      { term: '二分查找', def: 'low/high/mid 三指针，mid=(low+high)/2；空位常在"区间收缩语句"。' },
      { term: '字符串处理', def: '双指针或计数数组；空位常在"边界判断 s[i]!=\\0"。' },
      { term: '链表操作', def: '指针后移 p=p->next；插入先接后断；空位常在"指针链接顺序"。' }
    ],
    plain: { lead: '背骨架、按逻辑填空', text: 'C 算法题是"读代码补代码"。先把整体骨架认出来（是排序？查找？递归？），再逐空推：循环边界空看"到 length-1 还是 length"；交换空看临时变量；递归空看"返回条件"。填完把代码在脑中跑一遍小例子验证。', why: '试题四分值 15 分，模板熟悉度直接决定得分。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题四为 C 代码填空+算法说明，常考排序、查找、字符串、动态规划。', options: [], answer: 0, analysis: '填空后必须用题干给的示例数据在脑中走一遍验证。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 认骨架', d: '先判断算法类别（排序/查找/递归/DP），对照记忆中的模板。' },
        { t: '② 读注释', d: '真题常在空格上方给注释，注释即答案提示。' },
        { t: '③ 逐空推', d: '按前后语句的变量与逻辑推填空内容。' },
        { t: '④ 代值验证', d: '用题目给出的输入示例手动走一遍填好的代码。' }
      ],
      scoring: ['填空与算法逻辑一致', '循环边界正确（off-by-one 是判分点）', '指针操作顺序正确（先接后断）', '递归终止条件完整'],
      mistakes: [
        { wrong: '循环边界多一或少一', fix: '用 n=1、n=2 的最小例子验证边界' },
        { wrong: '链表插入先断后接导致断链', fix: '先连新节点的 next，再改前驱的 next' },
        { wrong: '递归漏终止条件', fix: '检查函数开头是否有 if(边界) return' }
      ]
    },
    hard: { title: '变式：二分查找收缩', q: '在升序数组中查找 x，a[mid]>x 时下一步区间怎么变？', steps: [{ t: '① 判方向', d: '中间值偏大 → 目标在左半。' }, { t: '② 收缩', d: 'high = mid − 1（注意减 1，避免死循环）。' }], answer: 'high = mid − 1', note: '自编应试说明（非真题）。' },
    quiz: { q: '冒泡排序内层循环的比较相邻元素应写成（ ）。', options: ['a[i] 与 a[i+1]', 'a[i] 与 a[i-1] 各处随意', 'a[low] 与 a[high]', 'a[mid] 与 x'], answer: 0, explain: '冒泡比较相邻元素 a[i] 与 a[i+1]。（自编，非真题）选 A。' },
    weakTags: ['calc', 'why'],
    remedies: { calc: { explain: '模板四件套：冒泡双层循环、二分三指针、字符串 \\0 边界、链表 p=p->next。', practice: ['默写冒泡与二分的骨架代码。'] }, why: { explain: '每个空都要能解释"为什么这么填"，真题追问思路题的依据。', practice: ['给一个填空写出理由。'] } },
    takeaways: ['先认算法骨架再填空。', '注释常常就是答案提示。', '填完用示例数据代值验证。']
  },
  {
    id: 'T130', moduleId: 'a4', section: 'A4.2 算法策略速记', order: 130, title: '算法策略辨析与思路问答',
    level: '高频', summary: '分治/动态规划/贪心/回溯的特征与"该算法采用了什么策略"的答法。',
    objectives: ['能按特征辨析四种策略', '会答算法策略与思路题'],
    concepts: [
      { term: '分治', def: '拆成独立子问题分别求解再合并（归并排序、二分）。' },
      { term: '动态规划', def: '子问题重叠、最优子结构，自底向上填表，保存中间结果。' },
      { term: '贪心', def: '每步取局部最优，不回退，不保证全局最优（Dijkstra、Huffman）。' },
      { term: '回溯', def: '试探+撤销，走不通退回上一步（八皇后、子集枚举）。' }
    ],
    plain: { lead: '四个词的行为画像', text: '分治=切块各算再拼；动态规划=小问题算好存起来反复用；贪心=每次都拿眼前最好的、绝不后悔；回溯=试试不行就回头。真题思路问答往往问"该算法采用了什么策略、为什么"，答题公式："该算法将问题分解为……/保存了子问题的解……/每步选择局部最优……，因此属于 XX 策略"。', why: '思路题有固定句式，背公式即可得分。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题四常以"该算法采用的算法策略是______"或"简述算法思路"设问。', options: [], answer: 0, analysis: '策略判断看两点：是否保存子问题解（DP）、是否回退（回溯）、是否合并子解（分治）、是否只前进不回退（贪心）。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 找特征', d: '有数组/表格存中间结果→DP；有递归+撤销→回溯；有合并→分治；有"每次选最"→贪心。' },
        { t: '② 套句式', d: '答"该算法采用______策略"，再用一句话说明依据。' },
        { t: '③ 思路题', d: '按"输入→核心步骤→输出"三段描述，引用代码中的变量名。' }
      ],
      scoring: ['策略名称准确（分治/动态规划/贪心/回溯）', '依据说明引用代码特征（如"利用数组 f 保存子问题解"）', '思路描述覆盖输入、处理、输出'],
      mistakes: [
        { wrong: '把记忆化的递归说成纯分治', fix: '保存了子问题解（重叠子问题）就是动态规划' },
        { wrong: '贪心与 DP 混淆', fix: '贪心不回头、不保存所有子问题；DP 保存并组合最优子解' },
        { wrong: '思路题只写结论不写过程', fix: '按题干变量分步骤描述，阅卷按步骤给分' }
      ]
    },
    hard: { title: '变式：策略判断', q: '归并排序采用什么策略？依据是什么？', steps: [{ t: '① 拆分', d: '数组一分为二分别排序。' }, { t: '② 合并', d: '两有序子数组合并为整体。' }, { t: '③ 结论', d: '子问题独立+合并 → 分治。' }], answer: '分治策略（分解-求解-合并）', note: '自编应试说明（非真题）。' },
    quiz: { q: '八皇后问题采用的策略是（ ）。', options: ['贪心', '动态规划', '回溯', '分治'], answer: 2, explain: '试探放置失败则撤销回退，属回溯。（自编，非真题）选 C。' },
    weakTags: ['term', 'confuse'],
    remedies: { term: { explain: '四策略特征词：合并=分治、存表=DP、不回头=贪心、回退=回溯。', practice: ['给四个经典算法标注策略。'] }, confuse: { explain: '分治子问题独立；DP 子问题重叠需存表——这是两者唯一分界。', practice: ['判断：斐波那契递归带记忆化属于 DP（对）。'] } },
    takeaways: ['看代码特征辨策略。', '思路题按"输入-步骤-输出"三段答。', 'DP 与分治的分界是子问题是否重叠。']
  },
  {
    id: 'T131', moduleId: 'a5', section: 'A5.1 Java 语法要点', order: 131, title: 'Java 语法要点（选答题）',
    level: '高频', summary: '接口、抽象类、多态、集合的填空要点。',
    objectives: ['掌握接口与抽象类的语法差异', '能按多态机制填空'],
    concepts: [
      { term: '接口', def: 'interface 定义，方法默认 public abstract；实现用 implements，可实现多个。' },
      { term: '抽象类', def: 'abstract class，可含具体方法与成员变量，继承用 extends（单继承）。' },
      { term: '多态', def: '父类引用指向子类对象：Animal a = new Dog(); a.speak() 调用 Dog 的实现。' },
      { term: '集合', def: 'List 有序可重复、Set 不可重复、Map 键值对；ArrayList 随机访问快、LinkedList 插删快。' }
    ],
    plain: { lead: '认出"考的是多态"', text: 'Java 选做题的填空集中在：类声明（extends/implements）、接口方法实现（@Override 后的方法签名）、多态调用（运行时看右边 new 的类型）、容器遍历。看到 interface 就想 implements，看到 abstract 就想子类必须重写抽象方法。', why: '试题五填空位置规律强，语法点固定。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题五常考设计模式代码的填空：类声明、成员声明、方法实现。', options: [], answer: 0, analysis: '填空依据：接口/继承关系声明、方法签名与父类或接口一致、构造器名称=类名。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 看类声明空', d: '继承 extends、实现接口 implements，多接口逗号分隔。' },
        { t: '② 看成员空', d: '私有成员 private 类型 变量名；常量 final。' },
        { t: '③ 看方法空', d: '实现接口方法时签名（含返回类型、参数表）必须与接口完全一致。' },
        { t: '④ 看构造空', d: '构造器名=类名、无返回类型；子类构造先 super(...)。' }
      ],
      scoring: ['extends/implements 使用正确', '方法签名与接口完全一致', '多态调用处类型声明正确', '泛型声明完整（List<String>）'],
      mistakes: [
        { wrong: 'implements 与 extends 用混', fix: '类继承类用 extends；类实现接口用 implements' },
        { wrong: '实现接口方法时漏写 public', fix: '接口方法默认 public，实现类必须也写 public（不能降低可见性）' },
        { wrong: '多态判断按左边类型想', fix: '方法调用看右边实际对象类型（运行时绑定）' }
      ]
    },
    hard: { title: '变式：多态输出判断', q: 'Animal a = new Dog(); a.speak() 输出什么？', steps: [{ t: '① 编译期', d: '看左边：Animal 必须有 speak 声明，否则编译错。' }, { t: '② 运行期', d: '看右边实际对象：调用 Dog 的 speak。' }], answer: '输出 Dog 的 speak 实现（运行时绑定）', note: '自编应试说明（非真题）。' },
    quiz: { q: '类实现多个接口使用（ ）关键字。', options: ['extends', 'implements', 'interface', 'abstract'], answer: 1, explain: '类实现接口用 implements。（自编，非真题）选 B。' },
    weakTags: ['term'],
    remedies: { term: { explain: 'extends 继承、implements 实现；接口方法实现必须 public。', practice: ['写一个接口+实现类骨架。'] } },
    takeaways: ['接口用 implements，可多实现。', '方法签名必须与接口一致。', '多态运行时看实际对象类型。']
  },
  {
    id: 'T132', moduleId: 'a5', section: 'A5.2 设计模式代码模板', order: 132, title: 'Java 设计模式代码填空要点',
    level: '必考', summary: '工厂、单例、观察者、策略等高频模式的代码骨架。',
    objectives: ['认出代码对应的设计模式', '按模式骨架填空'],
    concepts: [
      { term: '单例模式', def: '私有构造器 + static 实例 + getInstance()。空位常在"private 构造器"与"返回唯一实例"。' },
      { term: '工厂模式', def: '工厂类按参数创建产品对象返回父类引用。空位常在"new 具体产品"与"返回类型=抽象产品"。' },
      { term: '观察者模式', def: 'Subject 维护观察者列表，notifyObservers 遍历调用 update。空位常在"注册/通知循环"。' },
      { term: '策略模式', def: '策略接口 + 具体策略 + Context 持有策略引用调用。空位常在"策略注入与调用"。' }
    ],
    plain: { lead: '先认模式再填空', text: '试题五/六的代码就是设计模式骨架。看到 getInstance() → 单例；看到 createProduct → 工厂；看到 observers 列表和 update() → 观察者；看到 setStrategy → 策略。认出模式后，每个空位都在骨架的固定位置上，按记忆的骨架填即可。', why: '模式骨架熟悉 = 试题五六直接送分。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题五/六明确给出模式名称，填空围绕该模式的固定骨架展开。', options: [], answer: 0, analysis: '题目会写明模式名，先回忆骨架再回代码定位空格。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 确认模式', d: '题干明说模式名 → 回忆该模式的类图与骨架。' },
        { t: '② 定角色', d: '给每个类贴角色标签（Subject/Observer、Factory/Product、Context/Strategy）。' },
        { t: '③ 骨架定位', d: '按骨架填空：构造器私有、实例返回、注册方法、遍历通知等。' },
        { t: '④ 验证调用链', d: '把主流程走一遍：谁创建、谁调用、谁被通知。' }
      ],
      scoring: ['角色对应关系正确', '骨架关键语句完整（如 getInstance 返回 static 实例）', '多态调用正确（父类引用调子类实现）', '与题干给的模式名称一致'],
      mistakes: [
        { wrong: '单例模式忘了私有构造器', fix: '单例三件套：private 构造器 + private static 实例 + public static getInstance' },
        { wrong: '观察者通知漏写遍历', fix: '通知必须 for 循环调用每个观察者的 update' },
        { wrong: '工厂返回具体类型而非抽象类型', fix: '工厂方法返回抽象产品类型，保持多态' }
      ]
    },
    hard: { title: '变式：单例骨架', q: '写出单例模式 getInstance 的核心语句。', steps: [{ t: '① 判空', d: '实例未创建时初始化。' }, { t: '② 骨架', d: 'if (instance == null) instance = new Singleton(); return instance;' }], answer: '判空创建后返回唯一实例', note: '自编应试说明（非真题）。' },
    quiz: { q: '观察者模式中 Subject 通知观察者调用其（ ）方法。', options: ['init', 'update', 'run', 'main'], answer: 1, explain: '观察者接收通知的约定方法为 update。（自编，非真题）选 B。' },
    weakTags: ['mapping'],
    remedies: { mapping: { explain: '按关键词认模式：getInstance→单例、create→工厂、update/notify→观察者、setStrategy→策略。', practice: ['给四段代码认模式。'] } },
    takeaways: ['题干会给模式名，先回忆骨架。', '单例三件套缺一不可。', '工厂返回抽象类型。']
  },
  {
    id: 'T133', moduleId: 'a6', section: 'A6.1 C++ 核心语法', order: 133, title: 'C++ 核心语法要点（选答题）',
    level: '高频', summary: '类与构造、虚函数与多态、继承语法、STL 要点。',
    objectives: ['掌握虚函数与多态语法', '掌握构造/析构调用顺序'],
    concepts: [
      { term: '虚函数', def: 'virtual 声明，子类 override，通过基类指针调用时动态绑定——C++ 多态的必要条件。' },
      { term: '纯虚函数', def: 'virtual 返回类型 f() = 0; 含纯虚函数的类是抽象类，不能实例化。' },
      { term: '构造/析构顺序', def: '构造：基类→成员→自身；析构：相反。基类析构函数应声明为 virtual。' },
      { term: 'STL 常用', def: 'vector 动态数组、map 键值对、string；push_back/size/迭代器遍历。' }
    ],
    plain: { lead: 'virtual 是 C++ 多态的开关', text: 'Java 天生多态，C++ 必须写 virtual 才动态绑定——这是两个选做题最大的语法差异。看到基类指针调用方法，先检查该方法是不是 virtual：不是就按指针类型（静态绑定）调用。析构函数加 virtual 是为了 delete 基类指针时能正确调用子类析构。', why: 'virtual 与纯虚函数是试题六最高频填空。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题六填空集中在：virtual/override 声明、纯虚函数、构造初始化列表、STL 方法名。', options: [], answer: 0, analysis: '看到"=0"填纯虚函数；看到基类指针多态调用填 virtual。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 认虚函数空', d: '需要动态绑定的成员函数声明前填 virtual。' },
        { t: '② 认抽象类空', d: '接口类的方法填 virtual ... = 0（纯虚）。' },
        { t: '③ 构造空', d: '初始化列表格式：构造函数 : 成员(初值) {}。' },
        { t: '④ STL 方法空', d: 'vector 加元素 push_back、取长度 size()、map 插入 pair 或 []。' }
      ],
      scoring: ['virtual/纯虚函数使用正确', '析构函数声明为 virtual（基类）', '构造初始化列表语法正确', 'STL 方法名与参数正确'],
      mistakes: [
        { wrong: '该写 virtual 的地方漏写', fix: '基类中将被多态调用的函数必须 virtual，否则静态绑定按基类执行' },
        { wrong: '纯虚函数漏写 =0', fix: '纯虚函数语法：virtual 返回类型 函数名(参数) = 0;' },
        { wrong: '构造顺序想反', fix: '先基类后子类；析构相反——考"输出顺序"题时按此推' }
      ]
    },
    hard: { title: '变式：析构顺序', q: 'delete 基类指针指向的子类对象，析构顺序是什么？', steps: [{ t: '① 前提', d: '基类析构为 virtual。' }, { t: '② 顺序', d: '先子类析构，再成员析构，最后基类析构（与构造相反）。' }], answer: '子类析构 → 基类析构', note: '自编应试说明（非真题）。' },
    quiz: { q: '含纯虚函数的类（ ）。', options: ['可以实例化', '不能实例化', '不能被继承', '不能有成员变量'], answer: 1, explain: '抽象类不能实例化，只能被继承。（自编，非真题）选 B。' },
    weakTags: ['term', 'why'],
    remedies: { term: { explain: 'virtual=动态绑定开关；=0=纯虚；抽象类不可实例化。', practice: ['写出抽象类骨架。'] }, why: { explain: '基类析构设 virtual 是为了 delete 基类指针时正确析构子类部分。', practice: ['解释为什么要虚析构。'] } },
    takeaways: ['C++ 多态必须 virtual。', '纯虚函数 =0，类变抽象类。', '构造基类先、析构子类先。']
  },
  {
    id: 'T134', moduleId: 'a6', section: 'A6.2 设计模式 C++ 实现', order: 134, title: '设计模式 C++ 实现要点',
    level: '必考', summary: '用 C++ 实现高频设计模式的填空位置与语法差异。',
    objectives: ['按 C++ 语法填模式骨架', '区分与 Java 实现的语法差异'],
    concepts: [
      { term: '接口模拟', def: 'C++ 无 interface 关键字，用"纯虚函数类"模拟接口。' },
      { term: '单例（C++）', def: '静态成员指针 + getInstance 判空；注意 static 成员需类外初始化。' },
      { term: '观察者（C++）', def: 'Observer 基类含纯虚 update；Subject 用 vector<Observer*> 保存并遍历通知。' },
      { term: '工厂（C++）', def: '返回抽象产品指针 Product*，内部 new 具体产品。' }
    ],
    plain: { lead: '同样的骨架、C++ 的语法', text: '模式逻辑与 Java 版完全一样，差别在语法：接口=纯虚类、多态=virtual、容器=STL、对象=指针（new/delete）。填空时注意指针符号 * 和 -> 的使用，返回抽象类型写成 Product*。', why: '试题六与试题五同源，语法则按 C++ 口径。' },
    evidence: { source: '应试说明（基于历年真题归纳）', stem: '（案例题说明）试题六给出模式名称与 C++ 代码框架，填空围绕 virtual 声明、指针类型、容器操作。', options: [], answer: 0, analysis: '与 Java 版模式骨架一一对应，语法按 C++：virtual、*、->、vector。', anchor: '应试策略说明（非单选真题）' },
    caseStudy: {
      template: [
        { t: '① 认模式与角色', d: '同试题五方法：题干给模式名，先贴角色标签。' },
        { t: '② 填 virtual', d: '需要多态的方法声明前加 virtual；接口方法加 = 0。' },
        { t: '③ 填指针与容器', d: '成员用 Product* / Observer*；集合用 vector<Observer*>。' },
        { t: '④ 走调用链', d: '验证：工厂 new 出的对象通过基类指针调用虚函数。' }
      ],
      scoring: ['virtual/=0 位置正确', '指针类型与 -> 调用正确', '容器类型与方法（push_back/size）正确', '模式骨架与题干名称一致'],
      mistakes: [
        { wrong: '用 . 调用指针指向对象的方法', fix: '指针用 ->，对象才用 .' },
        { wrong: '接口类漏写 virtual ... = 0', fix: 'C++ 模拟接口必须用纯虚函数' },
        { wrong: '返回类型写成具体类', fix: '工厂/上下文持有抽象类型指针，保持多态' }
      ]
    },
    hard: { title: '变式：观察者通知循环', q: '用 C++ 写出通知所有观察者的核心语句。', steps: [{ t: '① 容器', d: 'vector<Observer*> observers。' }, { t: '② 循环', d: 'for (auto o : observers) o->update();' }], answer: '遍历容器，逐个调用 update()（指针用 ->）', note: '自编应试说明（非真题）。' },
    quiz: { q: 'C++ 中通过基类指针调用子类重写方法，基类方法必须声明为（ ）。', options: ['static', 'virtual', 'const', 'inline'], answer: 1, explain: 'virtual 才能动态绑定。（自编，非真题）选 B。' },
    weakTags: ['calc'],
    remedies: { calc: { explain: 'C++ 与 Java 模式实现差异清单：interface→纯虚类、extends→: public、List→vector、方法调用→->。', practice: ['把一个 Java 模式改写成 C++。'] } },
    takeaways: ['C++ 接口=纯虚函数类。', '指针调用用 ->。', '模式骨架与 Java 版相同。']
  }
];

/* 自注册：新增模块只需引入脚本，无需改渲染代码 */
(function(root){ root.__TOPICS_REGISTRY = root.__TOPICS_REGISTRY || []; root.__TOPICS_REGISTRY.push(...TOPICS_A); })(typeof globalThis !== 'undefined' ? globalThis : window);
