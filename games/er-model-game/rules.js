(function (global) {
  'use strict';
  /* E-R 图转关系模式：转换规则 / 关系模式个数 / 主键外键判定（引擎自动推导） */

  // ---------- 核心引擎：把 E-R 结构转换为关系模式集合 ----------
  // er = { entities:[{name, code, attrs:[]}], rels:[{name, type, one/many/between, attrs:[]}] }
  // type: '1n' | '1q'(1:1) | 'mn' | 'ternary'(三实体 m:n)
  function convert(er) {
    const relations = er.entities.map(e => ({
      rel: e.name,
      attrs: e.attrs.slice(),
      pk: [e.code],
      fk: [],
      from: '实体'
    }));
    const byName = {};
    relations.forEach(r => byName[r.rel] = r);

    er.rels.forEach(rel => {
      if (rel.type === 'mn' || rel.type === 'ternary') {
        // m:n（含三元）必须单独转换成一个关系模式，码=各端码的并集
        const codes = (rel.between || []).map(n => byName[n].pk[0]);
        const attrs = codes.concat(rel.attrs || []);
        relations.push({ rel: rel.name, attrs, pk: codes.slice(), fk: codes.slice(), from: '联系(m:n)' });
      } else if (rel.type === '1n') {
        // 1:n 不单独转换，把 1 端码作为外键加入 n 端关系
        const oneCode = byName[rel.one].pk[0];
        const many = byName[rel.many];
        many.attrs.push(oneCode);
        many.fk.push(oneCode);
      } else if (rel.type === '1q') {
        // 1:1 不单独转换，把一端码作为外键加入另一端（这里加入 b 端）
        const aCode = byName[rel.a].pk[0];
        const b = byName[rel.b];
        b.attrs.push(aCode);
        b.fk.push(aCode);
      }
    });
    return relations;
  }
  function relationCount(er) { return convert(er).length; }
  function pkOf(er, relName) {
    const r = convert(er).find(x => x.rel === relName);
    return r ? r.pk.join(' + ') : null;
  }
  function fkOf(er, relName) {
    const r = convert(er).find(x => x.rel === relName);
    return r ? r.fk.slice() : null;
  }
  function shuffle(seed, arr) {
    const a = arr.slice();
    let x = (seed * 9301 + 49297) % 233280 || 1;
    for (let i = a.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      const j = x % (i + 1);
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- 关卡一：转换规则辨析 ----------
  const RU = {
    entity: { cn: '转为独立关系模式', sem: '每个实体集单独转为一个关系模式，属性=实体属性，码=实体码。' },
    mn:     { cn: 'm:n 单独成模式', sem: 'm:n 联系必须单独转为关系模式，码=两端实体码的组合，联系属性也并入。' },
    oneN:   { cn: '1:n 并入 n 端', sem: '1:n 联系不单独转换，把 1 端实体的码作为外键加入 n 端关系模式。' },
    oneOne: { cn: '1:1 并入一端', sem: '1:1 联系不单独转换，把一端的码作为外键并入另一端关系模式。' },
    ternary:{ cn: '三元 m:n 单独成模式', sem: '三个实体间的 m:n 联系单独转为一个关系模式，码=三个实体码的组合。' }
  };
  function ruChoices(seed, keys) { return shuffle(seed, keys.map(k => RU[k].cn)); }
  const ruleCases = [
    { seed: 11, k: 'mn', text: '“学生”与“课程”是多对多联系（含成绩属性），这个联系应如何处理？', distract: ['oneN','oneOne'], ans: RU.mn.cn, choices: ruChoices(11, ['mn','oneN','oneOne','entity']) },
    { seed: 12, k: 'oneN', text: '“部门”与“员工”是一对多联系，转换时通常怎么做？', distract: ['mn','entity'], ans: RU.oneN.cn, choices: ruChoices(12, ['oneN','mn','entity','oneOne']) },
    { seed: 13, k: 'oneOne', text: '“人”与“身份证”是一对一联系，转换时通常怎么做？', distract: ['mn','entity'], ans: RU.oneOne.cn, choices: ruChoices(13, ['oneOne','mn','entity','oneN']) },
    { seed: 14, k: 'entity', text: '把 E-R 图转换为关系模式时，每个实体集如何处理？', distract: ['mn','oneN'], ans: RU.entity.cn, choices: ruChoices(14, ['entity','mn','oneN','oneOne']) },
    { seed: 15, k: 'ternary', text: '“供应商—零件—项目”三者之间是多对多联系，应如何处理？', distract: ['oneN','oneOne'], ans: RU.ternary.cn, choices: ruChoices(15, ['ternary','oneN','oneOne','mn']) }
  ];

  // ---------- 关卡二：关系模式个数（引擎算） ----------
  const ER_sc = { entities:[{name:'学生',code:'学号',attrs:['学号','姓名']},{name:'课程',code:'课程号',attrs:['课程号','课程名']}], rels:[{name:'选课',type:'mn',between:['学生','课程'],attrs:['成绩']}] };
  const ER_dn = { entities:[{name:'部门',code:'部门号',attrs:['部门号','部门名']},{name:'员工',code:'工号',attrs:['工号','姓名']}], rels:[{name:'属于',type:'1n',one:'部门',many:'员工',attrs:[]}] };
  const ER_three = { entities:[{name:'学生',code:'学号',attrs:['学号','姓名']},{name:'课程',code:'课程号',attrs:['课程号','课程名']},{name:'教师',code:'教师号',attrs:['教师号','姓名']}], rels:[{name:'授课',type:'ternary',between:['学生','课程','教师'],attrs:['成绩']}] };
  const ER_mix = { entities:[{name:'读者',code:'读者号',attrs:['读者号','姓名']},{name:'图书',code:'书号',attrs:['书号','书名']},{name:'出版社',code:'出版社号',attrs:['出版社号','名称']}], rels:[{name:'借阅',type:'mn',between:['读者','图书'],attrs:['日期']},{name:'出版',type:'1n',one:'出版社',many:'图书',attrs:[]}] };
  const ER_plain = { entities:[{name:'用户',code:'用户号',attrs:['用户号','昵称']},{name:'订单',code:'订单号',attrs:['订单号','金额']}], rels:[] };

  const countCases = [
    { seed: 21, er: ER_sc, text: '学生(学号,姓名)、课程(课程号,课程名)，二者 m:n“选课”(成绩)。共转成几个关系模式？' },
    { seed: 22, er: ER_dn, text: '部门(部门号)、员工(工号)，1:n“属于”。共转成几个关系模式？' },
    { seed: 23, er: ER_three, text: '学生、课程、教师三者间三元 m:n“授课”。共转成几个关系模式？' },
    { seed: 24, er: ER_mix, text: '读者、图书、出版社；读者与图书 m:n“借阅”，出版社与图书 1:n“出版”。共转成几个关系模式？' },
    { seed: 25, er: ER_plain, text: '用户(用户号)、订单(订单号)，二者之间没有联系。共转成几个关系模式？' }
  ].map(c => {
    const n = relationCount(c.er);
    const set = shuffle(c.seed, [String(n-1), String(n), String(n+1), String(n+2)]).filter((v,i,a)=>a.indexOf(v)===i);
    // 保证 n 在内且选项唯一
    if (set.indexOf(String(n)) < 0) set[0] = String(n);
    return Object.assign(c, { choices: shuffle(c.seed+1, set) });
  });

  // ---------- 关卡三：主键/外键判定（引擎算） ----------
  const keyCases = [
    { seed: 31, kind: 'pk', er: ER_sc, rel: '选课', text: '学生—课程 m:n“选课”转成的关系模式，其主键是？', distract: ['学号','课程号','成绩'] },
    { seed: 32, kind: 'fk', er: ER_dn, rel: '员工', text: '部门—员工 1:n 转换后，“员工”关系模式中的外键是？', distract: ['工号','姓名','部门名'] },
    { seed: 33, kind: 'pk', er: ER_three, rel: '授课', text: '学生—课程—教师三元 m:n“授课”关系模式的主键是？', distract: ['学号 + 课程号','课程号 + 教师号','成绩'] },
    { seed: 34, kind: 'fk', er: ER_mix, rel: '图书', text: '出版社—图书 1:n 转换后，“图书”关系模式中的外键是？', distract: ['书号','书名','读者号'] },
    { seed: 35, kind: 'pk', er: ER_mix, rel: '借阅', text: '读者—图书 m:n“借阅”转成的关系模式，其主键是？', distract: ['读者号','书号','日期'] }
  ].map(c => {
    const ans = c.kind === 'pk' ? pkOf(c.er, c.rel) : fkOf(c.er, c.rel)[0];
    const ds = c.distract.filter(d => d !== ans);
    const opts = shuffle(c.seed, [ans].concat(ds));
    return Object.assign(c, { answerText: ans, choices: opts });
  });

  function ruleAnswer(c) { return c.ans; }
  function ruleInfo(k) { return RU[k]; }
  function countAnswer(c) { return String(relationCount(c.er)); }
  function keyAnswer(c) { return c.answerText; }

  global.ER_RULES = {
    convert, relationCount, pkOf, fkOf, RU, ruleInfo,
    ruleAnswer, countAnswer, keyAnswer,
    data: { ruleCases, countCases, keyCases, ER_sc, ER_dn, ER_three, ER_mix, ER_plain }
  };
})(typeof window !== 'undefined' ? window : globalThis);
