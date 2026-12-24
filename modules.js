/* ============================================================
 * 工作桌面 · 模块注册表
 * ------------------------------------------------------------
 * 新增一个系统 / 模块，只需在 MODULES 数组里加一条对象，
 * 桌面会自动渲染卡片、分类、统计与搜索，无需改动 index.html。
 *
 * 字段说明：
 *   id       唯一标识（用于访问记录 localStorage）
 *   title    模块名称
 *   subtitle 一句话定位
 *   desc     详细说明
 *   icon     SVG path（24x24 viewBox）
 *   path     入口相对路径（新窗口打开）
 *   group    分类（会自动生成筛选按钮）
 *   color    主题色变量
 *   stats    统计徽标数组 [{label, value}]
 *   tags     关键词标签（用于搜索）
 *   status   'ready' | 'soon'（soon 会显示「筹备中」且不可进入）
 * ============================================================ */
(function () {
  'use strict';

  const ICONS = {
    study: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/><path d="M2 6h2M2 12h2M2 18h2"/>',
    game: '<path d="M6 8h12a4 4 0 0 1 4 4v3a3 3 0 0 1-5.2 2L15 15H9l-1.8 2A3 3 0 0 1 2 15v-3a4 4 0 0 1 4-4Z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="12" r=".8" fill="currentColor"/>',
    notes: '<path d="M5 3h11l3 3v15H5z"/><path d="M16 3v4h3M8 11h8M8 15h8M8 19h5"/>',
    plan: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 13h3M8 17h3M14 13h3"/>',
    lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7 15h10"/>',
    ledger: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/><path d="m14 16 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };

  const MODULES = [
    {
      id: 'study',
      title: '知识点精学系统',
      subtitle: '按考点逐个精讲，学完即测',
      desc: '覆盖上午基础知识与下午应用技术的完整知识图谱，含真题精练、解析精练、错题本与九节点复习排期。',
      icon: ICONS.study,
      path: 'study/index.html',
      group: '学习',
      color: '#75a8ff',
      stats: [{ label: '考点', value: '134' }, { label: '真题', value: '73' }, { label: '解析题', value: '44' }],
      tags: ['知识点', '精学', '真题', '错题本', '复习', '课程', 'Java'],
      status: 'ready'
    },
    {
      id: 'games',
      title: '交互练习场',
      subtitle: '38 个专题，把考点玩明白',
      desc: '从数制基础到数据库、操作系统、设计模式与综合案例，先独立作答、答错订正、答对讲推理，并支持跨科目延迟复测。',
      icon: ICONS.game,
      path: 'games/index.html',
      group: '练习',
      color: '#57e0a0',
      stats: [{ label: '游戏', value: '38' }, { label: '练习', value: '449+' }, { label: '分类', value: '8' }],
      tags: ['游戏', '练习', '闯关', ' lab', '模拟', '实验', '题'],
      status: 'ready'
    },
    {
      id: 'notes',
      title: '笔记与资料库',
      subtitle: '三色笔记 + 32小时通关清洗版',
      desc: '131 页三色笔记与 391 页《32 小时通关》清洗版，按页索引，可快速定位原文依据。',
      icon: ICONS.notes,
      path: 'notes/INDEX.md',
      group: '资料',
      color: '#f6c86f',
      stats: [{ label: '三色笔记', value: '131页' }, { label: '32小时', value: '391页' }],
      tags: ['笔记', '资料', '三色笔记', '32小时', '文档', '索引'],
      status: 'ready'
    },
    {
      id: 'plan',
      title: '闯关课程大纲',
      subtitle: '基础 → 核心 → 综合 → 实战',
      desc: '按知识依赖组织的四阶段路线，把基础知识、现有专题与待补内容接成一条可执行的闯关路径。',
      icon: ICONS.plan,
      path: 'games/course-plan.html',
      group: '学习',
      color: '#c08cff',
      stats: [{ label: '阶段', value: '4' }, { label: '关卡', value: '20' }],
      tags: ['课程', '大纲', '闯关', '路线', '计划', '阶段'],
      status: 'ready'
    },
    {
      id: 'quality',
      title: '质量与信源档案',
      subtitle: '教学体系、依据来源与勘误留痕',
      desc: 'TEACHING / SOURCES / ERRATA / MASTERY 四份文档，说明怎么教、依据是什么、改过什么、掌握如何验证。',
      icon: ICONS.lab,
      path: 'README.md',
      group: '资料',
      color: '#ff8ac4',
      stats: [{ label: '文档', value: '4' }, { label: '可追溯', value: '✓' }],
      tags: ['教学', '信源', '勘误', '质量', '文档', 'README'],
      status: 'ready'
    },
    {
      id: 'review',
      title: '掌握证据与复测台账',
      subtitle: '跨模块抽卷，用证据确认掌握',
      desc: '把 8 个已有专题的 118 道标准题接成复测网：首次独立作答与订正分开记录，答对后按间隔进入复测池，并回链原关卡。默认私有，无速度排名与断签惩罚。',
      icon: ICONS.ledger,
      path: 'review-desk/index.html',
      group: '复习',
      color: '#57e0a0',
      stats: [{ label: '可复测题', value: '118' }, { label: '题源专题', value: '8' }, { label: '记录', value: '本机' }],
      tags: ['复测', '错题', '间隔复习', '掌握证据', '台账', '抽卷'],
      status: 'ready'
    }
  ];

  window.DESKTOP_MODULES = MODULES;
  window.DESKTOP_ICONS = ICONS;
})();
