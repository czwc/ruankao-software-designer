(function (global) {
  'use strict';
  /* Cache 地址映射。地址位划分：标记 | 行/组索引 | 块内地址 */
  const log2 = n => Math.log2(n);

  // 主存按字节编址，块大小 B 字节，Cache 共 C 行，相联度 way（1=直接，C=全相联）
  function partition(addrBits, blockBytes, cacheLines, way) {
    const offsetBits = log2(blockBytes);
    const numSets = way >= cacheLines ? 1 : cacheLines / way;
    const indexBits = log2(numSets);
    const tagBits = addrBits - offsetBits - indexBits;
    return { addrBits, blockBytes, cacheLines, way, numSets, offsetBits, indexBits, tagBits };
  }
  // 块号 b 映射到的行/组号
  function mapLine(blockNo, cacheLines, way) {
    const numSets = way >= cacheLines ? 1 : cacheLines / way;
    return { set: blockNo % numSets, tag: Math.floor(blockNo / numSets) };
  }
  // 命中判断：cache 中该行存的标记 tagStored，是否等于请求的 tag
  function hit(blockNo, cacheLines, way, tagStored) {
    const m = mapLine(blockNo, cacheLines, way);
    if (tagStored === undefined || tagStored === null) return { hit: false, reason: '该行/组为空，未命中', set: m.set, tag: m.tag };
    if (tagStored === m.tag) return { hit: true, reason: '标记匹配，命中', set: m.set, tag: m.tag };
    return { hit: false, reason: '标记不匹配（' + tagStored + ' ≠ ' + m.tag + '），冲突未命中', set: m.set, tag: m.tag };
  }

  const partCases = [
    { addrBits: 16, blockBytes: 16, cacheLines: 64, way: 1, choices: ['6/6/4', '4/6/6', '6/4/6', '8/4/4'] },
    { addrBits: 16, blockBytes: 32, cacheLines: 64, way: 1, choices: ['5/6/5', '5/5/6', '6/5/5', '4/6/6'] },
    { addrBits: 16, blockBytes: 16, cacheLines: 64, way: 4, choices: ['6/4/6', '6/6/4', '4/4/8', '8/4/4'] },
    { addrBits: 32, blockBytes: 64, cacheLines: 256, way: 1, choices: ['18/8/6', '8/8/16', '8/16/8', '6/8/18'] }
  ];
  const mapCases = [
    { blockNo: 135, cacheLines: 64, way: 1, choices: [7, 9, 71, 23] },
    { blockNo: 200, cacheLines: 64, way: 1, choices: [8, 9, 3, 64] },
    { blockNo: 135, cacheLines: 64, way: 4, choices: [7, 9, 8, 3] },
    { blockNo: 511, cacheLines: 128, way: 1, choices: [127, 63, 3, 511] }
  ];
  const hitCases = [
    { blockNo: 135, cacheLines: 64, way: 1, tagStored: 2, choices: ['命中', '未命中'] },
    { blockNo: 135, cacheLines: 64, way: 1, tagStored: 3, choices: ['命中', '未命中'] },
    { blockNo: 200, cacheLines: 64, way: 1, tagStored: null, choices: ['命中', '未命中'] },
    { blockNo: 135, cacheLines: 64, way: 4, tagStored: 8, choices: ['命中', '未命中'] }
  ];

  function partAnswer(c) {
    const p = partition(c.addrBits, c.blockBytes, c.cacheLines, c.way);
    return p.tagBits + '/' + p.indexBits + '/' + p.offsetBits;
  }
  function mapAnswer(c) { return mapLine(c.blockNo, c.cacheLines, c.way).set; }
  function hitAnswer(c) { return hit(c.blockNo, c.cacheLines, c.way, c.tagStored).hit ? '命中' : '未命中'; }

  global.CACHE_RULES = {
    log2, partition, mapLine, hit, partAnswer, mapAnswer, hitAnswer,
    data: { partCases, mapCases, hitCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
