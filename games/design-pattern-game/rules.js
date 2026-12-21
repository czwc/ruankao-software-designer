(function (global) {
  'use strict';
  /* GOF 23 种设计模式：分类辨析 / 场景匹配 / 易混辨析 */

  // 模式库：cn 中文名, cat 类别, intent 意图, hook 钩子词
  const P = {
    singleton: { cn: '单例模式', en: 'Singleton', cat: '创建型', intent: '保证一个类仅有一个实例，并提供一个访问它的全局访问点。', hook: '唯一实例' },
    factory:   { cn: '工厂方法模式', en: 'Factory Method', cat: '创建型', intent: '定义创建对象的接口，让子类决定实例化哪一个类。', hook: '子类决定' },
    afactory:  { cn: '抽象工厂模式', en: 'Abstract Factory', cat: '创建型', intent: '创建一系列相关/依赖对象，无需指定具体类。', hook: '产品族' },
    builder:   { cn: '建造者模式', en: 'Builder', cat: '创建型', intent: '将复杂对象的构建与表示分离，同样构建过程创建不同表示。', hook: '构建与表示分离' },
    prototype: { cn: '原型模式', en: 'Prototype', cat: '创建型', intent: '用原型实例指定种类，通过拷贝原型创建新对象。', hook: '克隆' },
    adapter:   { cn: '适配器模式', en: 'Adapter', cat: '结构型', intent: '将一个类的接口转换成客户希望的另一个接口。', hook: '转换接口' },
    bridge:    { cn: '桥接模式', en: 'Bridge', cat: '结构型', intent: '将抽象与实现分离，使二者都可独立变化。', hook: '抽象与实现分离' },
    composite: { cn: '组合模式', en: 'Composite', cat: '结构型', intent: '将对象组合成树形结构表示“部分-整体”层次。', hook: '部分-整体' },
    decorator: { cn: '装饰器模式', en: 'Decorator', cat: '结构型', intent: '动态地给一个对象添加一些额外职责。', hook: '动态加职责' },
    facade:    { cn: '外观模式', en: 'Facade', cat: '结构型', intent: '为子系统中的一组接口提供一致的界面。', hook: '统一界面' },
    flyweight: { cn: '享元模式', en: 'Flyweight', cat: '结构型', intent: '运用共享技术有效支持大量细粒度对象。', hook: '共享细粒度' },
    proxy:     { cn: '代理模式', en: 'Proxy', cat: '结构型', intent: '为其他对象提供代理以控制对它的访问。', hook: '控制访问' },
    chain:     { cn: '职责链模式', en: 'Chain of Responsibility', cat: '行为型', intent: '使多个对象都有机会处理请求，避免发送者与接收者耦合。', hook: '多个对象处理' },
    command:   { cn: '命令模式', en: 'Command', cat: '行为型', intent: '将请求封装为对象，可用不同请求对客户参数化、支持撤销。', hook: '请求封装成对象' },
    interpreter: { cn: '解释器模式', en: 'Interpreter', cat: '行为型', intent: '定义文法表示并定义解释器，解释语言中的句子。', hook: '文法+解释器' },
    iterator:  { cn: '迭代器模式', en: 'Iterator', cat: '行为型', intent: '顺序访问聚合对象元素，不暴露其内部表示。', hook: '顺序访问聚合' },
    mediator:  { cn: '中介者模式', en: 'Mediator', cat: '行为型', intent: '用中介对象封装一系列对象交互，降低彼此耦合。', hook: '封装对象交互' },
    memento:   { cn: '备忘录模式', en: 'Memento', cat: '行为型', intent: '不破坏封装地保存对象内部状态，支持恢复。', hook: '保存状态' },
    observer:  { cn: '观察者模式', en: 'Observer', cat: '行为型', intent: '一对多依赖，主体状态改变时通知并更新所有观察者。', hook: '一对多通知' },
    state:     { cn: '状态模式', en: 'State', cat: '行为型', intent: '对象内部状态改变时改变其行为。', hook: '状态改变行为' },
    strategy:  { cn: '策略模式', en: 'Strategy', cat: '行为型', intent: '定义并封装一系列算法，使它们可相互替换。', hook: '算法可替换' },
    template:  { cn: '模板方法模式', en: 'Template Method', cat: '行为型', intent: '定义算法骨架，将步骤延迟到子类。', hook: '算法骨架' },
    visitor:   { cn: '访问者模式', en: 'Visitor', cat: '行为型', intent: '表示作用于对象结构各元素的操作，不改动元素类。', hook: '作用于元素' }
  };

  // 确定性洗牌：线性同余，保证选项顺序可复现
  function mkChoices(seed, correctKey, otherKeys) {
    const arr = [correctKey].concat(otherKeys);
    let x = (seed * 9301 + 49297) % 233280 || 1;
    for (let i = arr.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      const j = x % (i + 1);
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr.map(k => P[k].cn);
  }

  // 关卡一：给意图/口诀，选类别
  const classCases = [
    { seed: 11, p: 'singleton', text: '保证一个类仅有一个实例，并提供一个访问它的全局访问点。' },
    { seed: 12, p: 'bridge', text: '将抽象部分与它的实现部分分离，使二者都能独立变化。' },
    { seed: 13, p: 'observer', text: '定义对象间一对多依赖，一个对象改变则全部通知并更新。' },
    { seed: 14, p: 'mediator', text: '用一个中介对象封装一系列对象交互，降低对象耦合。' },
    { seed: 15, p: 'prototype', text: '用原型实例指定对象种类，通过拷贝原型创建新对象。' },
    { seed: 16, p: 'facade', text: '为子系统中的一组接口提供一个一致的界面。' },
    { seed: 17, p: 'template', text: '定义一个操作中的算法骨架，将具体步骤延迟到子类。' }
  ].map(c => Object.assign(c, { choices: ['创建型', '结构型', '行为型'] }));

  // 关卡二：给场景，选具体模式
  const sceneCases = [
    { seed: 21, p: 'singleton', text: '系统需要确保全局只有一个数据库连接管理器，任何模块拿到的都是同一个实例。', distract: ['factory', 'proxy', 'facade'] },
    { seed: 22, p: 'adapter', text: '既有类库的接口与新系统接口不兼容，需要一个中间层把旧接口转换成新接口。', distract: ['bridge', 'decorator', 'facade'] },
    { seed: 23, p: 'composite', text: '绘图系统中，简单图形可组合成复杂图形，客户端希望统一对待单个图形和组合图形。', distract: ['decorator', 'adapter', 'proxy'] },
    { seed: 24, p: 'decorator', text: '需要动态地给文本对象叠加等功能（粗体、斜体、下划线），且不希望产生大量子类。', distract: ['proxy', 'adapter', 'bridge'] },
    { seed: 25, p: 'proxy', text: '访问远程对象开销大，用本地代表物控制对它的访问并记录调用。', distract: ['decorator', 'adapter', 'facade'] },
    { seed: 26, p: 'strategy', text: '排序有多种算法，希望在运行时根据数据规模灵活切换、互相替换。', distract: ['template', 'state', 'command'] },
    { seed: 27, p: 'state', text: '订单有“待付款/已付款/已发货”等状态，不同状态下同一操作行为不同。', distract: ['strategy', 'command', 'memento'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, c.p, c.distract) }));

  // 关卡三：易混辨析（软考经典三组 + 扩展）
  const mixCases = [
    { seed: 31, p: 'adapter', text: '【事后补救】把一个已有类的接口转换成客户期望的接口，让原本不兼容的两个类能协同工作。', distract: ['bridge', 'decorator', 'facade'] },
    { seed: 32, p: 'bridge', text: '【事前设计】把抽象与实现分离成两个维度，使它们可以各自独立扩展。', distract: ['adapter', 'decorator', 'strategy'] },
    { seed: 33, p: 'decorator', text: '包装一个对象以动态增加职责，目的是增强/扩展原对象的功能。', distract: ['proxy', 'adapter', 'facade'] },
    { seed: 34, p: 'proxy', text: '包装一个对象以控制对它的访问（如权限校验、延迟加载、远程代表）。', distract: ['decorator', 'adapter', 'bridge'] },
    { seed: 35, p: 'mediator', text: '用一个中介对象集中封装多个对象间的交互，使对象之间不再直接相互引用。', distract: ['observer', 'strategy', 'command'] },
    { seed: 36, p: 'observer', text: '一个主题维护一列依赖者，状态变化时广播通知，依赖者自行更新（发布—订阅）。', distract: ['mediator', 'chain', 'command'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, c.p, c.distract) }));

  function classAnswer(c) { return P[c.p].cat; }
  function sceneAnswer(c) { return P[c.p].cn; }
  function mixAnswer(c) { return P[c.p].cn; }
  function info(key) { return P[key]; }

  global.DP_RULES = {
    P, info, mkChoices,
    classAnswer, sceneAnswer, mixAnswer,
    data: { classCases, sceneCases, mixCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
