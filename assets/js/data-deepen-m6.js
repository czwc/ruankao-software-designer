/* ===== m6 计算机网络深化层 ===== */
const DEEPEN_M6 = {
  T112: {
    prereq: ['知道"协议"是通信双方约定的规则', '听说过 IP 地址'],
    confusions: [
      { a: 'TCP', b: 'UDP', key: 'TCP 面向连接、可靠、有确认重传（文件传输、邮件）；UDP 无连接、快但不可靠（视频、DNS）。' },
      { a: 'IGP', b: 'EGP', key: '内部网关协议管"自家院子"（AS 内）的 RIP/OSPF；外部网关协议 BGP 管"院子之间"。' }
    ],
    supplement: {
      title: '常用端口速记表（真题高频）',
      steps: [
        { t: '① 文件类', d: 'FTP 控制 21、数据 20；TFTP 69（UDP）。' },
        { t: '② 远程类', d: 'Telnet 23、SSH 22。' },
        { t: '③ 邮件类', d: 'SMTP 发 25、POP3 收 110、IMAP 143。' },
        { t: '④ 网页与域名', d: 'HTTP 80、HTTPS 443、DNS 53。' }
      ],
      note: '自编讲解（教材标准结论）。真题爱考 POP3=110、SMTP=25。'
    },
    examples: [
      { level: '入门', q: '可靠传输协议是（自编）。', options: ['UDP', 'TCP', 'IP', 'ARP'], answer: 1, why: 'TCP 有确认重传机制。', reinforce: '巩固 T112：TCP/UDP' },
      { level: '巩固', q: 'POP3 默认端口（自编）。', options: ['25', '80', '110', '21'], answer: 2, why: 'POP3=110，SMTP=25。', reinforce: '巩固 T112：端口' },
      { level: '进阶', q: '属于内部网关协议的是（自编）。', options: ['BGP', 'OSPF', 'IP', 'ICMP'], answer: 1, why: 'OSPF 用于自治系统内部。', reinforce: '巩固 T112：网关协议' }
    ]
  },
  T113: {
    prereq: ['会二进制与十进制转换', '理解"掩码定分界"'],
    confusions: [
      { a: '网络地址', b: '广播地址', key: '网络地址=主机位全 0（小区名）；广播地址=主机位全 1（大喇叭）。可用主机在两者之间。' },
      { a: '私有地址', b: '自动专用地址', key: '私有段 10/172.16/192.168 是"分配好的内网号"；169.254 是 DHCP 失败后"自谋生路"的临时号。' }
    ],
    supplement: {
      title: '子网计算完整算例（192.168.10.77/28）',
      steps: [
        { t: '① 拆掩码', d: '/28 → 前 28 位网络位、4 位主机位。' },
        { t: '② 块大小', d: '第四字节步长 = 256−(2⁴ 掩码剩余)→ /28 掩码 255.255.255.240，块 16：0,16,32,...,64,80...。' },
        { t: '③ 定网络', d: '77 落在 64~79 块 → 网络地址 192.168.10.64，广播 192.168.10.79。' },
        { t: '④ 主机数', d: '2⁴−2 = 14 台可用。' },
        { t: '⑤ 验证', d: '按位与：77 AND 240 = 64 ✓。' }
      ],
      note: '自编讲解（教材标准结论）。求网络地址最稳的方法是"按位与"。'
    },
    examples: [
      { level: '入门', q: '地址 202.113.1.5 属于（自编）。', options: ['A 类', 'B 类', 'C 类', 'D 类'], answer: 2, why: '第一字节 202 在 192~223。', reinforce: '巩固 T113：地址分类' },
      { level: '巩固', q: '/26 的可用主机数（自编）。', options: ['62', '64', '30', '126'], answer: 0, why: '主机位 6 位，2⁶−2=62。', reinforce: '巩固 T113：主机数' }
    ]
  },
  T114: {
    prereq: ['理解"像素"与"采样"的概念', '会单位换算 KB/MB'],
    confusions: [
      { a: 'JPEG', b: 'MPEG', key: 'JPEG 静态图像压缩；MPEG 动态视频压缩（MPEG-1 VCD、MPEG-2 DVD）。MP3 是 MPEG 的音频层。' },
      { a: 'RGB', b: 'CMYK', key: 'RGB 加色（屏幕发光）；CMYK 减色（印刷吸墨）。' }
    ],
    supplement: {
      title: '容量计算的单位陷阱与换算口径',
      steps: [
        { t: '① 公式', d: '图像 = 横×纵×位深÷8；声音 = 采样率×量化位×声道×时长÷8。' },
        { t: '② 位深换算', d: '16 色→4 位、256 色→8 位、真彩 24 位。' },
        { t: '③ 单位口径', d: '1KB=1024B 还是 1000B 以题目为准；考试常见 1024 口径。' },
        { t: '④ 算例', d: '640×480×8/8 = 307200B = 300KB（1024 口径）。' }
      ],
      note: '自编讲解（教材标准结论）。先算字节再换算，别跳步。'
    },
    examples: [
      { level: '入门', q: '256 色图像每像素占（自编）位。', options: ['4', '8', '16', '24'], answer: 1, why: '2⁸=256。', reinforce: '巩固 T114：位深' },
      { level: '巩固', q: 'MPEG-2 对应的载体是（自编）。', options: ['VCD', 'DVD', 'MP3', 'BMP'], answer: 1, why: 'MPEG-2 用于 DVD。', reinforce: '巩固 T114：压缩标准' }
    ]
  }
};

/* 自注册：新增深化模块只需引入脚本，无需改渲染代码 */
(function(root){ root.__DEEPEN_REGISTRY = root.__DEEPEN_REGISTRY || {}; Object.assign(root.__DEEPEN_REGISTRY, DEEPEN_M6); })(typeof globalThis !== 'undefined' ? globalThis : window);
