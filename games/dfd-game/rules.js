(function (global) {
  'use strict';
  /* 数据流图 DFD：四元素识别 / 父子图平衡 / 设计原则辨析 */

  // 四元素库
  const E = {
    source: { cn: '外部实体', sem: '系统之外与系统交互的人或事物，是数据的来源或归宿', hook: '系统之外 / 数据源终点' },
    process:{ cn: '加工(处理)', sem: '对数据流进行变换处理，有编号、有输入有输出', hook: '变换 / 处理逻辑' },
    flow:   { cn: '数据流', sem: '数据流动的通道，用带箭头的线表示', hook: '箭头 / 数据流动' },
    store:  { cn: '数据存储', sem: '静态存放数据的地方（文件/表/库），用双横线或开口矩形', hook: '存放 / 静态数据' }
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

  // 关卡一：给描述，选 DFD 元素
  const elemCases = [
    { seed: 11, k: 'source', text: '“顾客”向系统提交订单并接收回执，它位于系统边界之外。', distract: ['process', 'flow', 'store'] },
    { seed: 12, k: 'process', text: '把“订单信息”经过校验、计算后生成“发货单”的处理环节，编号 2.1。', distract: ['source', 'flow', 'store'] },
    { seed: 13, k: 'flow', text: '从“仓库”流向“会计”的“库存报表”，在图中用带箭头的线表示。', distract: ['source', 'process', 'store'] },
    { seed: 14, k: 'store', text: '长期保存客户资料、可供多个加工反复读取的“客户档案表”。', distract: ['source', 'process', 'flow'] },
    { seed: 15, k: 'process', text: '编号 3.2 的“核算费用”环节：读入订单、输出账单，完成一次数据变换。', distract: ['source', 'flow', 'store'] },
    { seed: 16, k: 'store', text: '在图中用两条平行线表示、用于暂存并供后续读取的“订单文件”。', distract: ['source', 'process', 'flow'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, [c.k].concat(c.distract), E) }));

  // 关卡二：父子图平衡判定（可计算）
  // parentIn/parentOut: 父图中该加工的输入/输出数据流名集合
  // subIn/subOut: 子图作为一个整体对外呈现的输入/输出流集合（边界流）
  // 平衡条件：子图边界流集合与父加工流集合分别相等
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    const s = new Set(a);
    return b.every(x => s.has(x));
  }
  function balanceAnswer(c) {
    const inOk = sameSet(c.parentIn, c.subIn);
    const outOk = sameSet(c.parentOut, c.subOut);
    return (inOk && outOk) ? '平衡' : '不平衡';
  }
  const balanceCases = [
    { seed: 21, parentIn: ['订单'], parentOut: ['发货单'], subIn: ['订单'], subOut: ['发货单'],
      note: '父加工 2：输入“订单”、输出“发货单”；子图边界流：输入“订单”、输出“发货单”。' },
    { seed: 22, parentIn: ['订单'], parentOut: ['发货单'], subIn: ['订单','客户信息'], subOut: ['发货单'],
      note: '父加工 2：输入“订单”、输出“发货单”；子图边界流：输入“订单”和“客户信息”、输出“发货单”。' },
    { seed: 23, parentIn: ['付款','订单'], parentOut: ['发票','发货单'], subIn: ['付款','订单'], subOut: ['发票','发货单'],
      note: '父加工 3：输入“付款、订单”、输出“发票、发货单”；子图边界流与之相同。' },
    { seed: 24, parentIn: ['付款'], parentOut: ['发票'], subIn: ['付款'], subOut: [],
      note: '父加工 3：输入“付款”、输出“发票”；子图边界流：只有输入“付款”，无对外输出。' },
    { seed: 25, parentIn: ['请求'], parentOut: ['结果'], subIn: ['请求'], subOut: ['结果','日志'],
      note: '父加工 1：输入“请求”、输出“结果”；子图边界流：输入“请求”、输出“结果”和“日志”。' }
  ].map(c => Object.assign(c, { choices: ['平衡', '不平衡'] }));

  // 关卡三：设计原则辨析
  const PR = {
    blackhole: { cn: '黑洞', sem: '只有输入没有输出的加工，数据有进无出', fix: '补上该加工应有的输出数据流' },
    miracle:   { cn: '奇迹', sem: '只有输出没有输入的加工，数据凭空产生', fix: '补上该加工应有的输入数据流' },
    grayhole:  { cn: '灰洞', sem: '输入不足以产生输出（输出多于输入所需信息）', fix: '补充必要的输入数据流' },
    p2p:       { cn: '加工间直接相连', sem: '两个加工之间直接连数据流，缺少数据存储中转', fix: '在二者之间加入数据存储' },
    naming:    { cn: '命名/编号规范', sem: '数据流须Named、加工须编号，不能只写“数据/信息”等笼统词', fix: '为每个流和加工取明确名字并编号' }
  };
  const principleCases = [
    { seed: 31, k: 'blackhole', text: '某加工只接收“订单”，图中再也没有从它流出的数据流。这属于什么问题？', distract: ['miracle','grayhole','p2p'] },
    { seed: 32, k: 'miracle', text: '某加工直接输出“统计报表”，但图中没有任何数据流流入它。这属于什么问题？', distract: ['blackhole','grayhole','naming'] },
    { seed: 33, k: 'p2p', text: '加工 1 的输出直接连到加工 2 的输入，中间没有任何数据存储。违反了哪条原则？', distract: ['blackhole','miracle','naming'] },
    { seed: 34, k: 'naming', text: '图中多条数据流都标成“信息”，加工也没有编号。违反了哪条原则？', distract: ['blackhole','grayhole','p2p'] },
    { seed: 35, k: 'grayhole', text: '加工仅读入“客户编号”，却输出了包含姓名、地址、信用的完整客户档案。这属于什么问题？', distract: ['blackhole','miracle','p2p'] }
  ].map(c => Object.assign(c, { choices: mkChoices(c.seed, [c.k].concat(c.distract), PR) }));

  function elemAnswer(c) { return E[c.k].cn; }
  function elemInfo(k) { return E[k]; }
  function principleAnswer(c) { return PR[c.k].cn; }
  function principleInfo(k) { return PR[k]; }

  global.DFD_RULES = {
    E, PR, elemInfo, principleInfo, sameSet, balanceAnswer,
    elemAnswer, principleAnswer,
    data: { elemCases, balanceCases, principleCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
