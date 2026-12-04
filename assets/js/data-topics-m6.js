/* ===== m6 计算机网络知识点 ===== */
const TOPICS_M6 = [
  {
    id: 'T112', moduleId: 'm6', section: '6.1 网络基础与 OSI/TCP-IP 模型', order: 112, title: '分层模型与协议归属',
    level: '必考', summary: 'OSI 七层与 TCP/IP 四层的对应、常见协议按层归类、常用端口。',
    objectives: ['能按层归类常见协议', '记住常用端口号', '能区分内部/外部网关协议'],
    concepts: [
      { term: 'OSI 七层', def: '物理、数据链路、网络、传输、会话、表示、应用（下三层管传输，上四层管应用）。' },
      { term: 'TCP/IP 四层', def: '网络接口、网际（IP/ICMP/ARP）、传输（TCP/UDP）、应用（HTTP/FTP/SMTP/DNS/Telnet）。' },
      { term: '路由协议', def: '内部网关协议 IGP：RIP、OSPF；外部网关协议 EGP：BGP。' },
      { term: '常用端口', def: 'FTP 20/21、Telnet 23、SMTP 25、DNS 53、HTTP 80、POP3 110。' }
    ],
    plain: { lead: '快递公司的分工', text: '分层像快递：应用层写包裹单（HTTP），传输层保证包裹完整送达（TCP 可靠 / UDP 快而不可靠），网络层选路线（IP），链路层走某一段路，物理层是公路本身。协议归类就记"谁负责什么"：选路=RIP/OSPF/BGP（网络层以上），发邮件=SMTP、收邮件=POP3/IMAP，传文件=FTP/TFTP，远程登录=Telnet。', why: '"协议属于哪层""端口号是多少"是每年送分题。' },
    evidence: { examId: '2020年11-9', source: 'B 级 · 真题原题（GitHub `xiaomabenten/software_designer`），题号 2020年11-9；题库题干首句有删节，按完整表述补为"自治系统内部的路由协议称为内部网关协议"', stem: '自治系统内部的路由协议称为内部网关协议，自治系统之间的协议称为外部网关协议，以下属于外部网关协议的是（ ）。', options: ['RIP', 'OSPF', 'BGP', 'UDP'], answer: 2, analysis: 'BGP 是自治系统之间的外部网关协议；RIP、OSPF 是内部网关协议；UDP 是传输层协议。选 C。', anchor: '真题原题 · 2020年11-9（题干首句已按完整表述补全校勘）' },
    hard: { title: '变式：POP3 的连接与端口', q: '收邮件时客户与 POP3 服务器通过什么协议建立连接？端口是多少？', steps: [{ t: '① 定协议', d: 'POP3 是应用层协议，承载于 TCP。' }, { t: '② 定端口', d: 'POP3 标准端口 110（SMTP 25、HTTP 80）。' }], answer: 'TCP 连接，端口 110', note: '自编变式题（非真题，对应真题 2020年11-68 双空考点；该真题题库选项串行，此处按原意重排：第一空 TCP、第二空 110）。' },
    quiz: { q: '远程登录使用的协议是（ ）。', options: ['HTTP', 'TELNET', 'SMTP', 'FTP'], answer: 1, explain: 'Telnet 用于远程登录，端口 23。（真题同款，自编复述）选 B。' },
    weakTags: ['mapping', 'term'],
    remedies: {
      mapping: { explain: '分层归类口诀：链路（ARP）、网际（IP/ICMP）、传输（TCP/UDP）、应用（HTTP/FTP/SMTP/POP3/DNS/Telnet/SNMP）。', practice: ['把十个常见协议按层归类。'] },
      term: { explain: '端口：21 FTP 控制、23 Telnet、25 SMTP、53 DNS、80 HTTP、110 POP3。IGP=RIP/OSPF，EGP=BGP。', practice: ['默写六个常用端口。'] }
    },
    takeaways: ['OSI 七层 ↔ TCP/IP 四层：应用层合并了会话/表示/应用。', 'RIP/OSPF 是 IGP，BGP 是 EGP。', 'TCP 可靠、UDP 快速；POP3 端口 110。']
  },
  {
    id: 'T113', moduleId: 'm6', section: '6.2 IP 地址与子网划分', order: 113, title: 'IP 地址分类与子网划分',
    level: '必考', summary: 'A/B/C 类地址范围、子网掩码与网络号、特殊地址。',
    objectives: ['能按第一字节判断地址类别', '会根据掩码求网络地址与主机数', '记住特殊地址段'],
    concepts: [
      { term: '地址分类', def: 'A 类 1~126（掩码 /8）、B 类 128~191（/16）、C 类 192~223（/24）；D 类组播 224~239、E 类保留。127 开头是环回。' },
      { term: '子网掩码', def: '1 的部分是网络位；网络地址 = IP 与掩码按位与。主机位 n 位 → 可用主机数 2ⁿ−2（去掉全 0 网络地址与全 1 广播地址）。' },
      { term: '特殊地址', def: '169.254.0.0/16 是 DHCP 失败时的自动专用地址（APIPA）；私有地址段 10/8、172.16/12、192.168/16。' }
    ],
    plain: { lead: '门牌号的结构', text: 'IP 地址=小区名+门牌号。掩码决定哪段是小区名：/24 表示前 24 位是小区，剩下 8 位是门牌 → 一栋楼最多 254 户（256−2，全 0 是小区门口、全 1 是广播喇叭）。第一字节像姓氏：1~126 姓 A（大小区）、128~191 姓 B、192~223 姓 C。', why: '子网计算是网络部分分值最高的题型。' },
    evidence: { examId: '2020年11-66', source: 'B 级 · 真题原题（GitHub `xiaomabenten/software_designer`），题号 2020年11-66；题库题干作"属于网络()"疑为 OCR 多字，此处按原意校勘为"属于（ ）"', stem: '采用 DHCP 动态分配 IP 地址，如果其主机开机后没有得到 DHCP 服务器的响应，则该主机获取的 IP 地址属于（ ）。', options: ['202.117.0.0/24', '192.168.1.0/24', '172.16.0.0/16', '169.254.0.0/16'], answer: 3, analysis: 'DHCP 失败时主机自动配置 169.254.0.0/16 段的专用地址（APIPA）。选 D。', anchor: '真题原题 · 2020年11-66' },
    hard: { title: '变式：子网容量计算', q: '192.168.1.0/26 可划分几个子网？每个子网可用主机数？', steps: [{ t: '① 主机位', d: '/26 → 主机位 32−26=6 位。' }, { t: '② 每子网主机', d: '2⁶−2 = 62 台可用。' }, { t: '③ 子网数', d: 'C 类默认 /24，借 2 位作子网位 → 2² = 4 个子网。' }], answer: '4 个子网，每个 62 台可用主机', note: '自编变式题（非真题）。' },
    quiz: { q: 'IP 地址 10.1.2.3 属于（ ）。', options: ['A 类私有地址', 'B 类地址', 'C 类地址', '环回地址'], answer: 0, explain: '10.0.0.0/8 是 A 类私有地址段。选 A。（自编，非真题）' },
    weakTags: ['calc', 'term'],
    remedies: {
      calc: { explain: '三步：①掩码定网络位→②按位与求网络地址→③主机位数 n 算 2ⁿ−2。第一字节判类：1-126/128-191/192-223。', practice: ['192.168.10.77/28 的网络地址（答 192.168.10.64）与可用主机数（答 14）。'] },
      term: { explain: '127.x.x.x 环回；169.254.x.x DHCP 失败自动配置；10/172.16/192.168 三段私有。', practice: ['说出 DHCP 失败时的地址段。'] }
    },
    takeaways: ['A 1-126、B 128-191、C 192-223；127 环回。', '可用主机数 = 2^主机位 − 2。', 'DHCP 失败 → 169.254.0.0/16 自动专用地址。']
  },
  {
    id: 'T114', moduleId: 'm6', section: '6.3 多媒体基础（每年 2 分左右）', order: 114, title: '多媒体基础：容量计算与压缩',
    level: '高频', summary: '图像存储容量、声音容量计算，颜色空间与常见压缩标准。',
    objectives: ['会算图像与声音的存储容量', '记住常见压缩标准与颜色空间'],
    concepts: [
      { term: '图像容量', def: '容量 = 水平像素 × 垂直像素 × 每像素位数 ÷ 8（字节）。16 色 4 位、256 色 8 位、真彩 24 位。' },
      { term: '声音容量', def: '容量 = 采样频率(Hz) × 量化位数 × 声道数 × 时长(秒) ÷ 8。' },
      { term: '颜色空间', def: 'RGB（显示）、CMYK（印刷）、YUV/YCbCr（视频，亮度与色度分离）。' },
      { term: '压缩标准', def: '静态图像 JPEG；动态视频 MPEG（VCD=MPEG-1、DVD=MPEG-2）；音频 MP3 属 MPEG 音频层。' }
    ],
    plain: { lead: '数格子算体积', text: '图像就是一张格子表：每格（像素）记颜色用的位数越多越清晰。800×600、256 色（8 位）→ 800×600×8÷8 = 48 万字节。声音是每秒"拍快照"（采样）几次、每次记多细（量化位数）、几个麦克风（声道）。压缩就像打包：JPEG 扔掉人眼不敏感的细节，MPEG 还利用前后帧的相似。', why: '容量计算公式直接套，颜色空间与标准做名词配对。' },
    evidence: { source: '教材标准结论（B- 级）', stem: '一幅 640×480 的 256 色图像，未压缩的存储容量约为（ ）。', options: ['300KB', '600KB', '150KB', '1.2MB'], answer: 0, analysis: '256 色 = 8 位/像素；640×480×8/8 = 307200B = 300KB。选 A。', anchor: '自编变式 · 教材标准结论（非真题）' },
    hard: { title: '变式：声音容量计算', q: '采样频率 44.1kHz、量化 16 位、双声道，1 分钟未压缩 WAV 容量？', steps: [{ t: '① 每秒', d: '44100 × 16 × 2 ÷ 8 = 176400 字节。' }, { t: '② 每分钟', d: '×60 = 10560000B ≈ 10.09MB（按 2²⁰ 口径约 10.1MB）。' }], answer: '约 10MB（10560000 字节）', note: '自编变式题（非真题）。' },
    quiz: { q: '静态图像压缩标准是（ ）。', options: ['MPEG', 'JPEG', 'MP3', 'H.264'], answer: 1, explain: 'JPEG 管静态图，MPEG 管动态视频。选 B。（自编，非真题）' },
    weakTags: ['calc', 'term'],
    remedies: {
      calc: { explain: '图像=像素数×位深÷8；声音=采样率×量化位×声道×秒÷8。颜色位数换算：16 色=4 位、256 色=8 位、65536 色=16 位。', practice: ['1024×768 真彩（24 位）一屏多少 KB（答 2304KB）。'] },
      term: { explain: 'RGB 显示、CMYK 印刷、YUV 视频亮度色度分离；JPEG 静态、MPEG 动态。', practice: ['配对四组标准与用途。'] }
    },
    takeaways: ['图像容量=像素×位深÷8。', '声音容量=采样率×量化位×声道×时长÷8。', 'JPEG 静态、MPEG 动态、RGB 显示、CMYK 印刷。']
  }
];

/* 自注册：新增模块只需引入脚本，无需改渲染代码 */
(function(root){ root.__TOPICS_REGISTRY = root.__TOPICS_REGISTRY || []; root.__TOPICS_REGISTRY.push(...TOPICS_M6); })(typeof globalThis !== 'undefined' ? globalThis : window);
