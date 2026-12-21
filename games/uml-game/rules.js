(function (global) {
  'use strict';
  /* UML 辨析：13 种图识别 / 关系辨析 / 用例 include-extend */

  // 图库：中文名, 类别(静态/动态), 关键用途, 钩子词
  const G = {
    class:      { cn: '类图', cat: '静态', use: '描述类的属性、方法以及类之间的静态关系', hook: '类结构 / 继承 / 关联' },
    object:     { cn: '对象图', cat: '静态', use: '某一时刻类图中各对象的实例及链接快照', hook: '实例快照 / 时刻' },
    component:  { cn: '构件图(组件图)', cat: '静态', use: '描述软件构件之间的依赖关系与接口', hook: '构件 / 模块依赖' },
    deployment: { cn: '部署图', cat: '静态', use: '描述系统硬件节点及软件到节点的部署', hook: '节点 / 物理部署' },
    package:    { cn: '包图', cat: '静态', use: '把模型元素分组，展示包之间的依赖', hook: '分组 / 命名空间' },
    usecase:    { cn: '用例图', cat: '动态', use: '描述系统功能需求，展示参与者与用例关系', hook: '参与者 / 功能需求' },
    sequence:   { cn: '顺序图(序列图)', cat: '动态', use: '按时间顺序展示对象间消息传递', hook: '时间顺序 / 生命线' },
    collab:     { cn: '通信图(协作图)', cat: '动态', use: '强调收发消息对象的组织结构', hook: '对象组织 / 链接' },
    state:      { cn: '状态图', cat: '动态', use: '描述对象在事件驱动下的状态变迁', hook: '状态 / 事件迁移' },
    activity:   { cn: '活动图', cat: '动态', use: '描述工作流与活动间的控制流、分支并发', hook: '工作流 / 分支汇合' },
    timing:     { cn: '定时图', cat: '动态', use: '描述对象状态随时间变化的时间约束', hook: '时间约束 / 时序' }
  };

  // 关系库：中文名, 语义, 图形, 钩子词
  const R = {
    assoc:  { cn: '关联', sem: '对象之间的结构性连接（has-a，可导航）', gly: '实线', hook: '结构连接' },
    agg:    { cn: '聚合', sem: '整体—部分，部分可独立存在（弱拥有）', gly: '空心菱形', hook: '弱拥有 / 可独立' },
    comp:   { cn: '组合', sem: '整体—部分，部分随整体存亡（强拥有）', gly: '实心菱形', hook: '强拥有 / 同生共死' },
    gen:    { cn: '泛化', sem: '一般—特殊关系，即继承（is-a）', gly: '空心三角·实线', hook: '继承 / is-a' },
    real:   { cn: '实现', sem: '类实现接口/用例实现规约', gly: '空心三角·虚线', hook: '实现接口' },
    dep:    { cn: '依赖', sem: '一个类的变化影响另一个类（use-a，临时）', gly: '虚线箭头', hook: 'use-a / 临时使用' }
  };

  // 用例关系库
  const U = {
    include: { cn: '包含(include)', sem: '把多个用例的公共行为抽出，基本用例必然调用它', arrow: '基本用例 → 被包含用例', hook: '必然发生 / 公共行为抽取' },
    extend:  { cn: '扩展(extend)', sem: '在特定条件下对基本用例的可选增强', arrow: '扩展用例 → 基本用例', hook: '可选 / 条件触发' },
    gen:     { cn: '泛化', sem: '用例之间的一般—特殊关系', arrow: '特殊用例 → 一般用例', hook: 'is-a / 特殊化' }
  };

  function mkChoices(seed, keys, dict) {
    const arr = keys.slice();
    let x = (seed * 9301 + 49297) % 233280 || 1;
    for (let i = arr.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      const j = x % (i + 1);
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr.map(k => dict[k].cn);
  }

  // 关卡一：给用途描述，选图
  const graphCases = [
    { seed: 11, k: 'class', text: '要展示系统中各个类的属性、方法，以及类之间的继承与关联关系。', distract: ['object', 'component', 'sequence'] },
    { seed: 12, k: 'sequence', text: '要按时间先后顺序展示“下单”过程中对象之间发送消息的次序。', distract: ['collab', 'activity', 'state'] },
    { seed: 13, k: 'usecase', text: '要描述系统为用户提供哪些功能，以及谁在使用这些功能。', distract: ['activity', 'class', 'sequence'] },
    { seed: 14, k: 'state', text: '要描述一个“订单”对象在事件驱动下从待付款到已发货的状态变迁。', distract: ['activity', 'sequence', 'class'] },
    { seed: 15, k: 'activity', text: '要描述审批流程中的活动顺序、条件分支与并行汇合。', distract: ['state', 'sequence', 'usecase'] },
    { seed: 16, k: 'deployment', text: '要说明软件模块分别安装在哪些服务器、网络节点上。', distract: ['component', 'class', 'package'] },
    { seed: 17, k: 'component', text: '要描述各软件构件（模块）之间的依赖关系与对外接口。', distract: ['deployment', 'class', 'package'] },
    { seed: 18, k: 'object', text: '要展示某一具体时刻系统中对象的实例值及其链接情况。', distract: ['class', 'sequence', 'state'] },
    { seed: 19, k: 'collab', text: '要突出对象之间的链接组织与消息收发的结构关系（非时间顺序）。', distract: ['sequence', 'class', 'activity'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, [c.k].concat(c.distract), G) }));

  // 关卡二：给语义/图形，选关系
  const relCases = [
    { seed: 21, k: 'agg', text: '“部门—员工”：部门撤销后员工仍可存在，整体与部分是可以分离的弱拥有关系。', distract: ['comp', 'assoc', 'gen'] },
    { seed: 22, k: 'comp', text: '“窗口—窗口上的按钮”：窗口销毁时按钮一同销毁，部分随整体存亡。', distract: ['agg', 'assoc', 'dep'] },
    { seed: 23, k: 'gen', text: '“动物—老虎”：老虎是一种动物，一般—特殊的继承关系。', distract: ['real', 'assoc', 'agg'] },
    { seed: 24, k: 'real', text: '类 “List” 兑现接口 “Iterable” 中声明的方法规约。', distract: ['gen', 'assoc', 'dep'] },
    { seed: 25, k: 'dep', text: '方法内临时用到另一个类的对象作为参数，该类变化会影响本类。', distract: ['assoc', 'agg', 'gen'] },
    { seed: 26, k: 'assoc', text: '“学生—课程”之间存在长期的结构性连接，学生可选修多门课程。', distract: ['agg', 'dep', 'real'] },
    { seed: 27, k: 'comp', text: '在 UML 类图中用“实心菱形”表示的关系是：', distract: ['agg', 'assoc', 'gen'] },
    { seed: 28, k: 'agg', text: '在 UML 类图中用“空心菱形”表示的关系是：', distract: ['comp', 'assoc', 'dep'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, [c.k].concat(c.distract), R) }));

  // 关卡三：给场景，选用例关系
  const ucCases = [
    { seed: 31, k: 'include', text: '“登录验证”被“转账”“查询余额”等多个用例共同使用，且每次执行都会经过它。', distract: ['extend', 'gen'] },
    { seed: 32, k: 'extend', text: '“打印回执”只在用户勾选时，才附加到“取款”用例之上，属于可选增强。', distract: ['include', 'gen'] },
    { seed: 33, k: 'gen', text: '“支付”是一般用例，“微信支付”“支付宝支付”是它的特殊形式。', distract: ['include', 'extend'] },
    { seed: 34, k: 'include', text: '多个用例都要做的公共行为被抽取出来单独成为一个用例，基本用例必然调用它。', distract: ['extend', 'gen'] },
    { seed: 35, k: 'extend', text: '只有在余额不足这一特定条件满足时，才触发“透支提醒”对“取款”的扩展。', distract: ['include', 'gen'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, [c.k].concat(c.distract), U) }));

  function graphAnswer(c) { return G[c.k].cn; }
  function relAnswer(c) { return R[c.k].cn; }
  function ucAnswer(c) { return U[c.k].cn; }
  function graphInfo(k) { return G[k]; }
  function relInfo(k) { return R[k]; }
  function ucInfo(k) { return U[k]; }

  global.UML_RULES = {
    G, R, U, graphInfo, relInfo, ucInfo,
    graphAnswer, relAnswer, ucAnswer,
    data: { graphCases, relCases, ucCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
