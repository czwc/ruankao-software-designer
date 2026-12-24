(function () {
  'use strict';

  /* ---------- 图标（内联 SVG path，避免 emoji） ---------- */
  const I = {
    page: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M4 14h16M9 4v16M14 4v16"/><path d="m9 11 2 2-2 2"/>',
    pv: '<path d="M12 3v3M6 21v-6a6 6 0 0 1 12 0v6"/><circle cx="12" cy="9" r="2"/><circle cx="6" cy="21" r="1.4"/><circle cx="18" cy="21" r="1.4"/><path d="M4 12h3M17 12h3"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    deadlock: '<path d="M10 6a6 6 0 0 1 8 3"/><path d="m18 3 1 6-6-1"/><path d="M14 18a6 6 0 0 1-8-3"/><path d="m6 21-1-6 6 1"/><circle cx="9" cy="9" r="1.6"/><circle cx="15" cy="15" r="1.6"/>',
    tree: '<circle cx="12" cy="4" r="2"/><circle cx="6" cy="13" r="2"/><circle cx="18" cy="13" r="2"/><circle cx="4" cy="21" r="1.6"/><circle cx="9" cy="21" r="1.6"/><circle cx="15" cy="21" r="1.6"/><circle cx="20" cy="21" r="1.6"/><path d="M12 6 7 11M12 6l5 5M6 15l-2 4M6 15l3 4M18 15l-3 4M18 15l2 4"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    tx: '<path d="M4 7h9M4 12h13M4 17h7"/><path d="m15 17 2 2 4-5"/><circle cx="15" cy="7" r="2"/><circle cx="19" cy="12" r="2"/>',
    net: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    disk: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/><path d="M12 12 19 5M3 12h2M19 12h2"/>',
    pipe: '<path d="M3 7h7M9 7l-2-2M9 7l-2 2M3 12h11M13 12l-2-2M13 12l-2 2M3 17h15M17 17l-2-2M17 17l-2 2"/>',
    cache: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 15h18M9 4v5M15 9v6M9 15v5"/>',
    rpn: '<path d="M4 5h10M4 10h14M4 15h8M4 20h12"/><path d="m17 3 3 3-3 3"/>',
    huff: '<circle cx="12" cy="3" r="1.6"/><path d="M12 5v3M12 8 6 12M12 8l6 4"/><circle cx="6" cy="14" r="1.6"/><circle cx="18" cy="14" r="1.6"/><path d="M6 16v3M18 16v3"/><circle cx="6" cy="21" r="1.3"/><circle cx="18" cy="21" r="1.3"/>',
    tcp: '<path d="M3 17h4l2-10 4 14 2-8 2 4h4"/><path d="M3 4v16"/>',
    hamming: '<rect x="3" y="4" width="4" height="4" rx="1"/><rect x="10" y="4" width="4" height="4" rx="1"/><rect x="17" y="4" width="4" height="4" rx="1"/><rect x="3" y="11" width="4" height="4" rx="1"/><rect x="10" y="11" width="4" height="4" rx="1"/><rect x="17" y="11" width="4" height="4" rx="1"/><path d="M7 6h3M14 6h3M7 13h3M14 13h3"/>',
    rel: '<rect x="3" y="4" width="8" height="6" rx="1"/><rect x="13" y="4" width="8" height="6" rx="1"/><rect x="8" y="14" width="8" height="6" rx="1"/><path d="M7 10v2h10v-2M12 12v2"/>',
    ll1: '<path d="M4 5h7l3 7-3 7H4"/><path d="M4 12h6"/><circle cx="19" cy="12" r="2"/><path d="M14 12h3"/>',
    dp: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>',
    uml: '<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="4" rx="1"/><path d="M7 14h5M7 17h8"/><path d="m14 13 3 2-3 2"/>',
    dfd: '<circle cx="4" cy="12" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="18" r="2"/><rect x="10" y="9" width="5" height="6" rx="1"/><path d="M6 12h4M15 11l4-4M15 13l4 4"/>',
    er: '<rect x="3" y="4" width="7" height="5" rx="1"/><rect x="14" y="4" width="7" height="5" rx="1"/><rect x="8.5" y="15" width="7" height="5" rx="1"/><path d="M6.5 9v3h11V9M12 12v3"/>',
    automata: '<circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="12" cy="17" r="2.5"/><path d="M9.5 7h5M8 9l3 6M16 9l-3 6"/><path d="M4.5 7H3M20.5 7H21"/>',
    copt: '<path d="M4 6h9M4 11h14M4 16h7M4 21h11"/><path d="m16 3 4 3-4 3M13 16l-2 2 2 2"/>',
    est: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M8 12h3M8 16h3M14 12h2M14 16h2"/>',
    btree: '<circle cx="12" cy="4" r="1.8"/><circle cx="5" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/><circle cx="3" cy="20" r="1.5"/><circle cx="8" cy="20" r="1.5"/><circle cx="16" cy="20" r="1.5"/><circle cx="21" cy="20" r="1.5"/><path d="M12 6 6 10M12 6l6 4M5 14l-2 4M5 14l3 4M19 14l-3 4M19 14l2 4"/>'
  };
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>';
  const svg = p => '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' + p + '</svg>';

  /* ---------- 游戏数据 ---------- */
  const GAMES = [
    {
      id: 'page', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.page,
      title: '页面置换实验室', href: 'page-replacement-game/index.html',
      desc: '在有限页框中模拟 OPT、LRU、FIFO 等置换策略，逐次观察命中与缺页，算清缺页率。',
      chips: ['OPT / LRU / FIFO', '缺页率', '工作集'], levels: '3 档难度', tag: '操作系统'
    },
    {
      id: 'pv', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.pv,
      title: 'PV 协同实验室', href: 'pv-semaphore-game/index.html',
      desc: '标准生产者—消费者问题：自己选 P/V 操作排程序，看信号量如何阻塞与唤醒，避免死锁。',
      chips: ['P / V 操作', '同步互斥', '生产者消费者'], levels: '3 关递进', tag: '操作系统'
    },
    {
      id: 'cpu', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.cpu,
      title: '进程调度实验室', href: 'process-scheduling-game/index.html',
      desc: 'FCFS、SJF、时间片轮转、优先级四种算法逐步推进，对比周转时间与等待时间。',
      chips: ['FCFS / SJF / RR', '优先级', '时间指标'], levels: '4 种算法', tag: '操作系统'
    },
    {
      id: 'deadlock', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.deadlock,
      title: '死锁实验室', href: 'deadlock-game/index.html',
      desc: '必要条件辨析、安全序列、银行家算法请求处理、资源分配图化简，四关层层深入。',
      chips: ['银行家算法', '安全序列', '资源图化简'], levels: '4 关 · 17 题', tag: '操作系统'
    },
    {
      id: 'filesystem', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.disk,
      title: '文件系统实验室', href: 'file-system-game/index.html',
      desc: '连续/链接/索引分配、目录与 inode、位示图与成组链接法、混合索引容量计算，四关讲透文件管理。',
      chips: ['物理结构', 'inode / 链接', '容量计算'], levels: '4 关 · 16 题', tag: '操作系统'
    },
    {
      id: 'memaddr', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.cache,
      title: '地址转换实验室', href: 'memory-address-game/index.html',
      desc: '分页页号偏移拆分、分段基址与越界、段页式与快表命中率、位数与容量计算，四关算清地址怎么变。',
      chips: ['页号/偏移', '段表越界', '快表 EAT'], levels: '4 关 · 16 题', tag: '操作系统'
    },
    {
      id: 'disk', cat: '操作系统', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.disk,
      title: '磁盘调度实验室', href: 'disk-scheduling-game/index.html',
      desc: 'FCFS、SSTF、SCAN、CSCAN、LOOK、CLOOK 六种算法：先自己排服务顺序、算磁头移动距离，再看逐段推导。',
      chips: ['FCFS / SSTF', 'SCAN / CSCAN', '寻道距离'], levels: '4 关 · 21 题', tag: '操作系统'
    },
    {
      id: 'ds', cat: '数据结构与算法', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.tree,
      title: '数据结构与算法实验室', href: 'data-structures-algorithms-game/index.html',
      desc: '图遍历与最短路、最小生成树、排序查找、树与查找树——从演示到真正动手的练习。',
      chips: ['BFS / DFS / Dijkstra', '排序查找', '树遍历'], levels: '多模块', tag: '数据结构'
    },
    {
      id: 'nf', cat: '数据库', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.db,
      title: '数据库范式实验室', href: 'database-normalization-game/index.html',
      desc: '函数依赖与范式判定，用闭包算法自动求候选码、定位违反点，不再靠死记硬背。',
      chips: ['1NF–BCNF', '属性闭包', '候选码'], levels: '3 关 · 12 题', tag: '数据库'
    },
    {
      id: 'tx', cat: '数据库', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.tx,
      title: '事务与并发控制实验室', href: 'transaction-game/index.html',
      desc: 'ACID 与隔离级别、并发异常识别、冲突可串行化优先图、两段锁协议，纯算法判定。',
      chips: ['ACID / 隔离级别', '可串行化', '2PL'], levels: '4 关 · 19 题', tag: '数据库'
    },
    {
      id: 'net', cat: '计算机网络', color: 'var(--net)', glow: 'rgba(192,140,255,.5)', icon: I.net,
      title: '子网划分实验室', href: 'subnetting-game/index.html',
      desc: '掩码与容量、子网划分、地址定位与同网段判断——所有答案由位运算实时算出。',
      chips: ['CIDR / 掩码', 'VLSM', '同网段'], levels: '3 关 · 13 题', tag: '计算机网络'
    },
    {
      id: 'pipe', cat: '计算机组成', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.pipe,
      title: '流水线性能实验室', href: 'pipelining-game/index.html',
      desc: '执行时间、吞吐率/加速比/效率、瓶颈与周期——先套公式算，再看逐项代入推导。',
      chips: ['时空图公式', '吞吐率', '加速比'], levels: '3 关 · 12 题', tag: '计算机组成'
    },
    {
      id: 'cache', cat: '计算机组成', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.cache,
      title: 'Cache 地址映射实验室', href: 'cache-mapping-game/index.html',
      desc: '地址字段划分、直接/组相联映射、命中判断——自己切分地址位、算 mod，再验证。',
      chips: ['地址划分', '组相联', '命中判断'], levels: '3 关 · 12 题', tag: '计算机组成'
    },
    {
      id: 'rpn', cat: '数据结构与算法', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.rpn,
      title: '逆波兰式实验室', href: 'rpn-game/index.html',
      desc: '中缀转后缀、后缀求值、栈快照——拿纸用栈模拟，提交后看完整符号轨迹。',
      chips: ['中缀转后缀', '栈求值', '表达式'], levels: '3 关 · 11 题', tag: '数据结构'
    },
    {
      id: 'huff', cat: '数据结构与算法', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.huff,
      title: '哈夫曼树实验室', href: 'huffman-game/index.html',
      desc: '合并步骤、带权路径长度 WPL、编码长度——每次取两个最小权值合并，逐次验证。',
      chips: ['哈夫曼构造', 'WPL', '前缀码'], levels: '3 关 · 9 题', tag: '数据结构'
    },
    {
      id: 'tcp', cat: '计算机网络', color: 'var(--net)', glow: 'rgba(167,139,250,.5)', icon: I.tcp,
      title: 'TCP 拥塞控制实验室', href: 'tcp-congestion-game/index.html',
      desc: '慢启动与拥塞避免的窗口变化、超时与 3dup 响应、累计发送量——逐轮算 cwnd 再看推导。',
      chips: ['cwnd 序列', '慢启动/拥塞避免', '快恢复'], levels: '3 关 · 11 题', tag: '计算机网络'
    },
    {
      id: 'hamming', cat: '计算机网络', color: 'var(--net)', glow: 'rgba(167,139,250,.5)', icon: I.hamming,
      title: '海明码与 CRC 实验室', href: 'hamming-crc-game/index.html',
      desc: '最少校验位数、偶校验海明码编码、CRC 模 2 除法——逐位构造再验证冗余码。',
      chips: ['海明码', '偶校验', 'CRC 模2除法'], levels: '3 关 · 10 题', tag: '计算机网络'
    },
    {
      id: 'rel', cat: '数据库', color: 'var(--db)', glow: 'rgba(240,185,92,.5)', icon: I.rel,
      title: '关系代数实验室', href: 'relational-algebra-game/index.html',
      desc: '选择 σ、投影 π、连接 ⋈——结果由引擎实时算出，先在草稿写出元组再提交核对。',
      chips: ['选择 σ', '投影去重', '连接 ⋈'], levels: '3 关 · 8 题', tag: '数据库'
    },
    {
      id: 'll1', cat: '编译原理', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.ll1,
      title: 'LL(1) 分析法实验室', href: 'll1-game/index.html',
      desc: 'FIRST 集、FOLLOW 集、LL(1) 判定——答错需订正，首次推导表现独立记录并可回顾本轮错题。',
      chips: ['FIRST 集', 'FOLLOW 集', 'SELECT 冲突'], levels: '3 关 · 10 题', tag: '编译原理'
    },
    {
      id: 'dp', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.dp,
      title: '设计模式实验室', href: 'design-pattern-game/index.html',
      desc: 'GOF 23 种模式：分类辨析、场景匹配、易混辨析——答错需修正，完成后查看意图与推理。',
      chips: ['23 种模式', '场景匹配', '易混辨析'], levels: '3 关 · 20 题', tag: '软件工程'
    },
    {
      id: 'uml', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.uml,
      title: 'UML 辨析实验室', href: 'uml-game/index.html',
      desc: '13 种图识别、六种关系辨析、用例 include/extend——答错需订正，首次表现独立记录，并可回顾本轮错题。',
      chips: ['13 种图', '关系辨析', 'include/extend'], levels: '3 关 · 22 题', tag: '软件工程'
    },
    {
      id: 'dfd', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.dfd,
      title: '数据流图 DFD 实验室', href: 'dfd-game/index.html',
      desc: '四元素识别、父子图平衡（集合比对实时判定）、黑洞奇迹灰洞等设计原则辨析。',
      chips: ['四元素', '父子图平衡', '设计原则'], levels: '3 关 · 16 题', tag: '软件工程'
    },
    {
      id: 'er', cat: '数据库', color: 'var(--db)', glow: 'rgba(240,185,92,.5)', icon: I.er,
      title: 'E-R 转关系模式实验室', href: 'er-model-game/index.html',
      desc: '转换规则、关系模式个数、主键外键判定——个数与码由转换引擎实时推导，先自己算再提交。',
      chips: ['1:1/1:n/m:n', '模式个数', '主键外键'], levels: '3 关 · 15 题', tag: '数据库'
    },
    {
      id: 'automata', cat: '编译原理', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.automata,
      title: '有限自动机与正规式实验室', href: 'automata-game/index.html',
      desc: 'DFA 接受判定逐字符模拟、正规式匹配、自动机概念——答错需订正，首次表现独立记录并可回顾本轮错题。',
      chips: ['DFA 接受判定', '正规式匹配', '子集构造'], levels: '3 关 · 19 题', tag: '编译原理'
    },
    {
      id: 'copt', cat: '编译原理', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.copt,
      title: '编译优化实验室', href: 'compiler-opt-game/index.html',
      desc: '优化分类、公共子表达式识别、循环优化——特别注意中间变量是否被改动这个最易错点。',
      chips: ['局部/循环优化', '公共子表达式', '强度削弱'], levels: '3 关 · 13 题', tag: '编译原理'
    },
    {
      id: 'est', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.est,
      title: '软件工程估算实验室', href: 'se-estimation-game/index.html',
      desc: 'McCabe 环形复杂度、功能点 FP、基本 COCOMO——全部由公式引擎实时计算，先套公式再提交。',
      chips: ['V(G)=E−N+2', '功能点 FP', 'COCOMO'], levels: '3 关 · 14 题', tag: '软件工程'
    },
    {
      id: 'pert', cat: '软件工程', color: 'var(--blue)', glow: 'rgba(99,164,255,.5)', icon: I.est,
      title: 'PERT 与关键路径实验室', href: 'pert-game/index.html',
      desc: '从 AOE 网络图到 ve/vl 前推后推、关键路径、松弛时间与赶工，再到 PERT 三点估算——答案由算法实时算，先推演再提交。',
      chips: ['AOE 网络图', '关键路径', '三点估算'], levels: '4 关 · 16 题', tag: '软件工程'
    },
    {
      id: 'security', cat: '软件工程', color: 'var(--blue)', glow: 'rgba(87,224,160,.48)', icon: I.est,
      title: '信息安全情境实验室', href: 'security-game/index.html',
      desc: '通过邮件钓鱼、SQL注入、签名验证、权限与备份情境，辨析CIA目标和安全机制边界。',
      chips: ['威胁辨析', '加密认证', '访问控制'], levels: '3 关 · 12 题', tag: '信息安全'
    },
    {
      id: 'foundations', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.48)', icon: I.est,
      title: '基础领域速通实验室', href: 'foundations-game/index.html',
      desc: '短关补齐软件著作权、开源许可证、ISO/IEC/GB/T 与常见专业英语辨析。',
      chips: ['知识产权', '标准化', '专业英语'], levels: '2 关 · 10 题', tag: '基础补齐'
    },
    {
      id: 'btree', cat: '数据库', color: 'var(--db)', glow: 'rgba(240,185,92,.5)', icon: I.btree,
      title: 'B树与B+树实验室', href: 'btree-game/index.html',
      desc: '关键字范围、高度与容量、B+树辨析——答错需订正，首次表现独立记录并可回顾本轮错题。',
      chips: ['m 阶约束', 'm^h−1 容量', 'B+树索引'], levels: '3 关 · 12 题', tag: '数据库'
    },
    {
      id: 'number', cat: '计算机组成', color: 'var(--os)', glow: 'rgba(99,164,255,.55)', icon: I.page,
      title: '数制与编码基础关', href: 'number-systems-game/index.html',
      desc: '从二进制位权、十六进制、地址容量到补码溢出与 IEEE 754 浮点，把后续组成原理与校验题的共同地基算熟。',
      chips: ['进制转换', '补码范围', 'IEEE 754 浮点'], levels: '新手营 · 9 题', tag: '计算机组成'
    },
    {
      id: 'program', cat: '数据结构与算法', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.cpu,
      title: '程序跟踪与复杂度基础关', href: 'program-trace-game/index.html',
      desc: '逐步追踪变量、分支、循环、形参与递归调用栈，再把操作量映射到时间复杂度。',
      chips: ['变量跟踪', '函数调用栈', 'O(n) / O(n²)'], levels: '新手营 · 8 题', tag: '数据结构'
    },
    {
      id: 'logic', cat: '计算机组成', color: 'var(--os)', glow: 'rgba(150,140,255,.5)', icon: I.cpu,
      title: '逻辑思维与真值表基础关', href: 'logic-gates-game/index.html',
      desc: '与或非异或、真值表、德摩根律与等价式反例排除，把逻辑电路和表达式化简的地基打牢。',
      chips: ['与或非异或', '真值表', '德摩根律'], levels: '新手营 · 8 题', tag: '计算机组成'
    },
    {
      id: 'testing', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.est,
      title: '软件测试设计实验室', href: 'software-testing-game/index.html',
      desc: '用等价类、边界值和判定表设计用例，辨析语句覆盖与判定覆盖的差异。',
      chips: ['等价类', '边界值', '判定覆盖'], levels: '综合营 · 5 题', tag: '软件工程'
    },
    {
      id: 'sql', cat: '数据库', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.db,
      title: 'SQL 查询与调试实验室', href: 'sql-query-game/index.html',
      desc: '练习 WHERE、GROUP BY/HAVING、连接、NULL 与去重聚合，掌握查询阶段和典型陷阱。',
      chips: ['行筛选/分组', 'JOIN', 'NULL / DISTINCT'], levels: '综合营 · 5 题', tag: '数据库'
    },
    {
      id: 'algocode', cat: '数据结构与算法', color: 'var(--ds)', glow: 'rgba(87,224,160,.5)', icon: I.cpu,
      title: '算法代码补全与边界测试', href: 'algorithm-code-game/index.html',
      desc: '面向下午题的二分边界、快排划分、递归分治与 DP/贪心：读懂代码不变量，补全缺失语句，再手跑边界输入。',
      chips: ['二分/划分', '递推式', '背包/贪心'], levels: '实战营 · 4 关 16 题', tag: '算法迁移'
    },
    {
      id: 'caseanalysis', cat: '软件工程', color: 'var(--db)', glow: 'rgba(255,200,87,.5)', icon: I.dfd,
      title: '需求到模型综合案例', href: 'case-analysis-game/index.html',
      desc: '以「图书馆借阅系统」一条业务贯穿 DFD、UML、数据库与架构权衡，每题给出结论、推理与替代方案。',
      chips: ['DFD 平衡', 'UML 关系', '范式/事务'], levels: '综合营 · 4 关 16 题', tag: '综合案例'
    },
    {
      id: 'exammix', cat: '软件工程', color: 'var(--blue)', glow: 'rgba(99,164,255,.5)', icon: I.est,
      title: '实战混合测验与延迟复测台', href: 'exam-mix-game/index.html',
      desc: '跨科目三套不重复卷（含交叉变式），首次表现与重练分开记录；自愿设定延迟复测，提醒默认关闭、休息不清零。',
      chips: ['跨科目抽卷', '错因回链', '延迟复测'], levels: '实战营 · 3 卷 16 题', tag: '实战验收'
    }
  ];

  const CATS = ['全部', '操作系统', '计算机组成', '数据结构与算法', '数据库', '计算机网络', '编译原理', '软件工程'];
  const KEY = 'ruanke_lab_seen_v1';
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { seen = {}; }

  /* ---------- 渲染筛选按钮 ---------- */
  const filters = document.getElementById('filters');
  let activeCat = '全部';
  CATS.forEach(cat => {
    const b = document.createElement('button');
    b.textContent = cat;
    b.dataset.cat = cat;
    if (cat === activeCat) b.classList.add('on');
    b.addEventListener('click', () => {
      activeCat = cat;
      filters.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      render();
    });
    filters.appendChild(b);
  });

  /* ---------- 渲染卡片 ---------- */
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  const q = document.getElementById('q');
  q.addEventListener('input', render);

  function render() {
    const kw = q.value.trim().toLowerCase();
    const list = GAMES.filter(g => {
      const catOk = activeCat === '全部' || g.cat === activeCat;
      const hay = (g.title + g.desc + g.chips.join(' ') + g.tag).toLowerCase();
      return catOk && (!kw || hay.includes(kw));
    });
    grid.innerHTML = '';
    list.forEach((g, i) => {
      const a = document.createElement('a');
      a.className = 'card' + (seen[g.id] ? ' seen' : '');
      a.href = g.href;
      a.style.setProperty('--accent', g.color);
      a.style.setProperty('--glow', g.glow);
      a.style.animationDelay = Math.min(i * 55, 400) + 'ms';
      a.innerHTML =
        '<div class="visited" title="已访问">✓</div>' +
        '<div class="card-top"><div class="icon">' + svg(g.icon) + '</div><span class="tag">' + g.tag + '</span></div>' +
        '<h3>' + g.title + '</h3>' +
        '<p class="desc">' + g.desc + '</p>' +
        '<div class="chips">' + g.chips.map(c => '<span class="chip">' + c + '</span>').join('') + '</div>' +
        '<div class="card-foot"><span class="meta"><span class="lv">' + g.levels + '</span></span>' +
        '<span class="go">进入练习 ' + ARROW + '</span></div>';
      a.addEventListener('click', () => {
        seen[g.id] = true;
        try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {}
      });
      grid.appendChild(a);
    });
    empty.hidden = list.length > 0;
  }

  /* ---------- 统计数字动画 ---------- */
  document.querySelectorAll('#stats b[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const dur = 900;
    const t0 = performance.now();
    function frame(now) {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  render();
})();
