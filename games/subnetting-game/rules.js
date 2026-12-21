/* 子网划分 · 纯计算引擎（浏览器与自检共用） */
(function (root) {
  'use strict';

  // ---------- IP / 掩码基础运算 ----------
  function ipToNum(ip) {
    const p = ip.split('.').map(Number);
    if (p.length !== 4 || p.some(x => !Number.isInteger(x) || x < 0 || x > 255)) throw Error('bad ip ' + ip);
    return (((p[0] << 24) | (p[1] << 16) | (p[2] << 8) | p[3]) >>> 0);
  }
  function numToIp(n) { n = n >>> 0; return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  function maskFromPrefix(p) { if (p === 0) return 0; return (0xFFFFFFFF << (32 - p)) >>> 0; }
  function prefixFromMask(mask) {
    let n = mask >>> 0, c = 0;
    while (n & 0x80000000) { c++; n = (n << 1) >>> 0; }
    return c;
  }
  function maskStr(p) { return numToIp(maskFromPrefix(p)); }
  function hostBits(p) { return 32 - p; }
  function totalAddrs(p) { return Math.pow(2, 32 - p); }
  function usableHosts(p) { const t = totalAddrs(p); return t < 2 ? 0 : t - 2; }
  function networkNum(ip, p) { return (ipToNum(ip) & maskFromPrefix(p)) >>> 0; }
  function networkAddr(ip, p) { return numToIp(networkNum(ip, p)); }
  function broadcastNum(ip, p) { return (networkNum(ip, p) | (~maskFromPrefix(p) >>> 0)) >>> 0; }
  function broadcastAddr(ip, p) { return numToIp(broadcastNum(ip, p)); }
  function firstHost(ip, p) { return numToIp((networkNum(ip, p) + 1) >>> 0); }
  function lastHost(ip, p) { return numToIp((broadcastNum(ip, p) - 1) >>> 0); }
  function sameSubnet(ip1, ip2, p) { return networkNum(ip1, p) === networkNum(ip2, p); }
  // 借位：从父前缀 p 需要至少 n 个子网，需借 b 位使 2^b >= n
  function borrowBitsForSubnets(n) { let b = 0; while (Math.pow(2, b) < n) b++; return b; }
  // 每子网至少 m 台可用主机，主机位需 h 使 2^h - 2 >= m
  function hostBitsForHosts(m) { let h = 1; while (Math.pow(2, h) - 2 < m) h++; return h; }
  // 第 k 个子网（从 0 计）在网络 base/parentPrefix 划分到 newPrefix 后的网络地址
  function subnetAddr(base, parentPrefix, newPrefix, k) {
    const step = Math.pow(2, 32 - newPrefix);
    const start = networkNum(base, parentPrefix);
    return numToIp((start + k * step) >>> 0);
  }

  // ---------- 讲解生成（基于真实计算） ----------
  function explainMask(p) {
    const oct = Math.floor(p / 8), rem = p % 8;
    const full = oct, part = rem ? 256 - Math.pow(2, 8 - rem) : 0;
    const segs = [];
    for (let i = 0; i < 4; i++) {
      if (i < full) segs.push(255);
      else if (i === full && rem) segs.push(part);
      else segs.push(0);
    }
    return `/${p} 表示前 ${p} 位为 1：前 ${full} 个字节全 1（255），第 ${full + 1} 个字节占 ${rem} 位为 1 → 二进制 ${rem ? '1'.repeat(rem) + '0'.repeat(8 - rem) : '无'}，即 ${part}。掩码为 ${segs.join('.')}。`;
  }
  function explainHosts(p) {
    const h = hostBits(p);
    return `主机位 = 32 − ${p} = ${h} 位，可编址 2^${h} = ${totalAddrs(p)} 个，去掉网络号与广播号各 1 个，可用主机 = ${totalAddrs(p)} − 2 = ${usableHosts(p)}。`;
  }
  function explainLocate(ip, p, what) {
    const net = networkAddr(ip, p), bc = broadcastAddr(ip, p);
    const base = `先把 IP 与掩码做“与”运算得网络地址 ${net}；掩码取反再“或”得广播地址 ${bc}。`;
    if (what === 'network') return base + `所以该 IP 所在网络地址为 ${net}。`;
    if (what === 'broadcast') return base + `所以广播地址为 ${bc}。`;
    if (what === 'range') return base + `可用主机从 网络地址+1 到 广播地址−1，即 ${firstHost(ip, p)} ~ ${lastHost(ip, p)}。`;
    return base;
  }

  // ---------- 案例数据（正确答案由引擎字段给出，自检校验选项一致） ----------
  // 关卡一：掩码与容量
  const maskCases = [
    { id: 'mk1', p: 26, ask: 'mask', options: ['255.255.255.192', '255.255.255.224', '255.255.255.240', '255.255.255.128'], correct: 0, note: 'C 类默认 /24，再借 2 位。' },
    { id: 'mk2', p: 27, ask: 'hosts', options: ['30', '62', '14', '126'], correct: 0, note: '主机位 5 位。' },
    { id: 'mk3', p: 30, ask: 'hosts', options: ['2', '6', '14', '4'], correct: 0, note: '常用于点对点链路。' },
    { id: 'mk4', p: 23, ask: 'mask', options: ['255.255.254.0', '255.255.255.0', '255.255.252.0', '255.255.255.128'], correct: 0, note: '跨了两个 C 类地址块。' }
  ];

  // 关卡二：子网划分
  const subnetCases = [
    { id: 'sn1', base: '192.168.1.0', pp: 24, need: { type: 'subnets', n: 4 }, ask: 'newPrefix', options: ['/26', '/25', '/27', '/28'], correct: 0, note: '要 4 个子网，借 2 位。' },
    { id: 'sn2', base: '10.0.0.0', pp: 8, need: { type: 'subnets', n: 8 }, ask: 'newPrefix', options: ['/11', '/10', '/12', '/16'], correct: 0, note: '要 8 个子网，借 3 位。' },
    { id: 'sn3', base: '172.16.0.0', pp: 16, need: { type: 'hosts', m: 50 }, ask: 'newPrefix', options: ['/26', '/25', '/27', '/24'], correct: 0, note: '每子网至少 50 台，主机位留 6 位。' },
    { id: 'sn4', base: '192.168.1.0', pp: 24, newPrefix: 26, k: 2, ask: 'subnetAddr', options: ['192.168.1.128', '192.168.1.64', '192.168.1.96', '192.168.1.192'], correct: 0, note: '每块 64 个地址，第 2 块从 128 起。' }
  ];

  // 关卡三：地址定位
  const locateCases = [
    { id: 'lc1', ip: '192.168.1.100', p: 26, ask: 'network', options: ['192.168.1.64', '192.168.1.100', '192.168.1.0', '192.168.1.128'], correct: 0, note: '/26 每块 64。' },
    { id: 'lc2', ip: '192.168.1.100', p: 26, ask: 'broadcast', options: ['192.168.1.127', '192.168.1.255', '192.168.1.63', '192.168.1.128'], correct: 0, note: '块 64~127 的末尾。' },
    { id: 'lc3', ip: '10.20.30.40', p: 24, ask: 'range', options: ['10.20.30.1 ~ 10.20.30.254', '10.20.30.0 ~ 10.20.30.255', '10.20.30.1 ~ 10.20.30.255', '10.20.30.2 ~ 10.20.30.253'], correct: 0, note: '去掉首尾。' },
    { id: 'lc4', ip1: '192.168.1.50', ip2: '192.168.1.100', p: 26, ask: 'sameSubnet', options: ['否，分属两个子网', '是，同属一个子网'], correct: 0, note: '50 在 0~63，100 在 64~127。' },
    { id: 'lc5', ip1: '192.168.1.10', ip2: '192.168.1.60', p: 26, ask: 'sameSubnet', options: ['是，同属一个子网', '否，分属两个子网'], correct: 0, note: '两者都在 0~63。' }
  ];

  // 计算每题的正确答案字符串
  function answerFor(c) {
    if (c.ask === 'mask') return maskStr(c.p);
    if (c.ask === 'hosts') return String(usableHosts(c.p));
    if (c.ask === 'newPrefix') {
      if (c.need.type === 'subnets') return '/' + (c.pp + borrowBitsForSubnets(c.need.n));
      return '/' + (32 - hostBitsForHosts(c.need.m));
    }
    if (c.ask === 'subnetAddr') return subnetAddr(c.base, c.pp, c.newPrefix, c.k);
    if (c.ask === 'network') return networkAddr(c.ip, c.p);
    if (c.ask === 'broadcast') return broadcastAddr(c.ip, c.p);
    if (c.ask === 'range') return firstHost(c.ip, c.p) + ' ~ ' + lastHost(c.ip, c.p);
    if (c.ask === 'sameSubnet') return sameSubnet(c.ip1, c.ip2, c.p) ? '是，同属一个子网' : '否，分属两个子网';
  }
  function explainFor(c) {
    if (c.ask === 'mask') return explainMask(c.p);
    if (c.ask === 'hosts') return explainHosts(c.p);
    if (c.ask === 'newPrefix' && c.need.type === 'subnets') {
      const b = borrowBitsForSubnets(c.need.n);
      return `父网络 /${c.pp}，要划分至少 ${c.need.n} 个子网：需借 b 位使 2^b ≥ ${c.need.n}，b = ${b}（2^${b} = ${Math.pow(2, b)}）。新前缀 = ${c.pp} + ${b} = /${c.pp + b}。`;
    }
    if (c.ask === 'newPrefix') {
      const h = hostBitsForHosts(c.need.m);
      return `每子网至少 ${c.need.m} 台可用主机：主机位 h 要满足 2^h − 2 ≥ ${c.need.m}，h = ${h}（2^${h} − 2 = ${Math.pow(2, h) - 2}）。新前缀 = 32 − ${h} = /${32 - h}。`;
    }
    if (c.ask === 'subnetAddr') {
      const step = Math.pow(2, 32 - c.newPrefix);
      return `从 /${c.pp} 借到 /${c.newPrefix}，每个子网含 ${step} 个地址。第 ${c.k} 个子网网络地址 = 起始 ${networkAddr(c.base, c.pp)} + ${c.k} × ${step} = ${subnetAddr(c.base, c.pp, c.newPrefix, c.k)}。`;
    }
    if (c.ask === 'sameSubnet') {
      const n1 = networkAddr(c.ip1, c.p), n2 = networkAddr(c.ip2, c.p);
      return `${c.ip1} 的网络地址是 ${n1}，${c.ip2} 的网络地址是 ${n2}；${n1 === n2 ? '两者相同，故在同一子网' : '两者不同，故不在同一子网'}。`;
    }
    return explainLocate(c.ip || c.base, c.p || c.newPrefix, c.ask);
  }

  root.NET_RULES = {
    ipToNum, numToIp, maskFromPrefix, prefixFromMask, maskStr, hostBits, totalAddrs, usableHosts,
    networkNum, networkAddr, broadcastNum, broadcastAddr, firstHost, lastHost, sameSubnet,
    borrowBitsForSubnets, hostBitsForHosts, subnetAddr,
    explainMask, explainHosts, explainLocate,
    maskCases, subnetCases, locateCases, answerFor, explainFor
  };
})(typeof window !== 'undefined' ? window : globalThis);
