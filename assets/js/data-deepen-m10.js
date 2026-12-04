/* ===== m10/m11 深化层（精简版） ===== */
const DEEPEN_M10 = {
  T119: {
    prereq: ['知道"著作权"保护创作成果', '分得清"人身权利"与"财产权利"'],
    confusions: [
      { a: '发表权', b: '署名权', key: '两者都属人身权，但署名权永久保护、发表权有 50 年期限（首次发表后）。"永久保护"题选署名/修改/保护完整。' },
      { a: '职务作品', b: '委托作品', key: '职务作品=本单位员工的工作成果（署名权外归单位）；委托作品=外包给他人开发（无合同归受托人）。' }
    ],
    supplement: {
      title: '著作权保护期速查表',
      steps: [
        { t: '① 署名权/修改权/保护完整权', d: '永久保护，无期限。' },
        { t: '② 公民普通作品财产权', d: '作者终生 + 死后 50 年（至当年 12 月 31 日）。' },
        { t: '③ 法人作品/影视等', d: '首次发表后 50 年。' },
        { t: '④ 软件著作权', d: '自开发完成之日起 50 年（注意：不是发表日）。' }
      ],
      note: '自编讲解（教材标准结论）。软件"开发完成日"与作品"发表日"是易错差异点。'
    },
    examples: [
      { level: '入门', q: '保护作品完整权的保护期（自编）。', options: ['50 年', '作者终生', '永久', '30 年'], answer: 2, why: '人身权中三项永久保护。', reinforce: '巩固 T119：永久保护' },
      { level: '巩固', q: '委托开发未签合同时著作权归（自编）。', options: ['委托方', '受托方', '双方共有', '国家'], answer: 1, why: '无约定归受托人。', reinforce: '巩固 T119：委托归属' }
    ]
  },
  T120: {
    prereq: ['理解"申请日"的含义', '知道专利是排他权'],
    confusions: [
      { a: '专利', b: '著作权', key: '专利保护"技术方案"（须申请、有期限）；著作权自动产生、保护表达形式。软件保护主要靠著作权。' },
      { a: '先申请', b: '先发明', key: '我国采先申请原则。谁申请日早谁得，与谁先想出来无关。' }
    ],
    supplement: {
      title: '专利时限速记',
      steps: [
        { t: '① 发明', d: '20 年（含软件相关的技术方案类发明）。' },
        { t: '② 实用新型', d: '10 年（"小发明"，形状构造改进）。' },
        { t: '③ 外观设计', d: '15 年（2021 年 6 月起，此前 10 年——以题目年份口径为准）。' },
        { t: '④ 共同点', d: '均自申请日起算，不可续展（商标可续展）。' }
      ],
      note: '自编讲解（教材标准结论）。外观设计 15 年为现行口径，旧真题按当时 10 年口径作答。'
    },
    examples: [
      { level: '入门', q: '甲先发明、乙先一日申请，专利归（自编）。', options: ['甲', '乙', '共有', '都无效'], answer: 1, why: '先申请原则。', reinforce: '巩固 T120：先申请' },
      { level: '巩固', q: '实用新型保护期（自编）。', options: ['10 年', '15 年', '20 年', '25 年'], answer: 0, why: '实用新型 10 年。', reinforce: '巩固 T120：保护期' }
    ]
  },
  T121: {
    prereq: ['见过 GB、ISO 等标准编号', '理解"标准"是统一的技术规定'],
    confusions: [
      { a: 'GB', b: 'GB/T', key: 'GB 强制执行；GB/T 推荐采用。考试给编号认后缀。' },
      { a: '行业标准', b: '地方标准', key: '行业标准用行业代号（如 SJ 电子）；地方标准 DB+行政区划代码。' }
    ],
    supplement: {
      title: '标准层级识别流程',
      steps: [
        { t: '① 看前缀', d: 'GB/DB/Q → 国家/地方/企业三档。' },
        { t: '② 看后缀', d: '/T 推荐、/Z 指导、无后缀强制。' },
        { t: '③ 国际对照', d: 'ISO 国际标准、IEC 电工电子、ITU 电信；GB 多采用 ISO 对应编号。' }
      ],
      note: '自编讲解（教材标准结论）。三步即可识别任何考试给出的代号。'
    },
    examples: [
      { level: '入门', q: 'GB/Z 表示（自编）。', options: ['强制性国标', '推荐性国标', '指导性技术文件', '行业标准'], answer: 2, why: 'Z=指导性。', reinforce: '巩固 T121：代号' },
      { level: '巩固', q: 'ISO 属于（自编）。', options: ['国家标准', '国际标准', '行业标准', '企业标准'], answer: 1, why: 'ISO 是国际标准化组织标准。', reinforce: '巩固 T121：国际标准' }
    ]
  },
  T122: {
    prereq: ['具备高中英语阅读能力', '了解软件工程基本术语的中文含义'],
    confusions: [
      { a: 'requirement', b: 'specification', key: 'requirement=需求（要什么）；specification=规格说明（写成文档的需求）。' },
      { a: 'verification', b: 'validation', key: 'verification 验证（做对了吗，符合设计）；validation 确认（做的是用户要的吗）。' }
    ],
    supplement: {
      title: '英语题五分钟解题流程',
      steps: [
        { t: '① 先读词库', d: '10 个备选词先扫一遍，猜大意、标词性。' },
        { t: '② 通读短文', d: '不管生词，抓主题（多半是 UML/设计模式/测试/敏捷）。' },
        { t: '③ 语法筛选', d: 'the/a 后填名词；is/are 后可填分词；by 后名词。先排除明显词性不符的。' },
        { t: '④ 语义定案', d: '按上下文搭配（如 object-oriented ____(design)）确定。' },
        { t: '⑤ 互证', d: '同段多空互相印证，避免同词重复使用。' }
      ],
      note: '自编讲解（基于历年真题题材归纳）。词性线索能先解决一半。'
    },
    examples: [
      { level: '入门', q: 'encapsulation 的含义（自编）。', options: ['继承', '封装', '多态', '重载'], answer: 1, why: 'encapsulation=封装。', reinforce: '巩固 T122：OO 术语' },
      { level: '巩固', q: '"回归测试"对应（自编）。', options: ['unit testing', 'regression testing', 'stress testing', 'smoke testing'], answer: 1, why: 'regression=回归。', reinforce: '巩固 T122：测试术语' }
    ]
  }
};

/* 自注册：新增深化模块只需引入脚本，无需改渲染代码 */
(function(root){ root.__DEEPEN_REGISTRY = root.__DEEPEN_REGISTRY || {}; Object.assign(root.__DEEPEN_REGISTRY, DEEPEN_M10); })(typeof globalThis !== 'undefined' ? globalThis : window);
