(function (global) {
  'use strict';
  /* 差错控制：海明码校验位数、海明码编码、CRC 循环冗余校验 */

  // 海明码：m 位数据至少需要 k 位校验位，使 2^k >= m+k+1
  function minParityBits(m) {
    let k = 0;
    while (Math.pow(2, k) < m + k + 1) k++;
    return k;
  }
  // 偶校验海明码编码：在 1,2,4,8... 位置插入校验位，其余放数据位
  // 返回 {code, parityPositions:[...], detail}
  function hammingEncode(dataStr) {
    const m = dataStr.length, k = minParityBits(m), total = m + k;
    const bits = new Array(total + 1).fill(null); // 1-based
    const parityPos = [];
    for (let p = 1; p <= total; p *= 2) parityPos.push(p);
    // 填数据位（跳过校验位位置）
    let di = 0;
    for (let pos = 1; pos <= total; pos++) {
      if (parityPos.indexOf(pos) < 0) bits[pos] = Number(dataStr[di++]);
    }
    // 算偶校验位：位置 p 覆盖所有 pos 满足 (pos & p) !== 0
    for (const p of parityPos) {
      let sum = 0;
      for (let pos = 1; pos <= total; pos++) {
        if ((pos & p) !== 0 && bits[pos] !== null && pos !== p) sum += bits[pos];
      }
      bits[p] = sum % 2 === 0 ? 0 : 1; // 偶校验：使整组为偶
    }
    const code = bits.slice(1).join('');
    return { code, k, total, parityPos };
  }
  // CRC 模2除法求余数（FCS）
  function crcRemainder(dataStr, genStr) {
    const r = genStr.length - 1;
    const dividend = (dataStr + '0'.repeat(r)).split('').map(Number);
    const gen = genStr.split('').map(Number);
    for (let i = 0; i <= dataStr.length - 1; i++) {
      if (dividend[i] === 1) {
        for (let j = 0; j <= r; j++) dividend[i + j] ^= gen[j];
      }
    }
    return dividend.slice(dataStr.length).join('');
  }
  function codeword(dataStr, genStr) { return dataStr + crcRemainder(dataStr, genStr); }

  const kCases = [
    { m: 4, choices: [3, 2, 4, 5] },
    { m: 8, choices: [4, 3, 5, 6] },
    { m: 16, choices: [5, 4, 6, 7] },
    { m: 11, choices: [4, 3, 5, 6] }
  ];
  const hammingCases = [
    { data: '1011', choices: ['0110011', '1010101', '0110111', '1110011'] },
    { data: '1101', choices: ['1010101', '1110101', '1010111', '0010101'] },
    { data: '1001', choices: ['0011001', '1011001', '0011101', '0011011'] }
  ];
  const crcCases = [
    { data: '1101', gen: '1011', choices: ['001', '011', '101', '110'] },
    { data: '101001', gen: '1101', choices: ['001', '011', '100', '111'] },
    { data: '110100', gen: '1011', choices: ['000', '001', '010', '100'] }
  ];

  function kAnswer(c) { return minParityBits(c.m); }
  function hammingAnswer(c) { return hammingEncode(c.data).code; }
  function crcAnswer(c) { return crcRemainder(c.data, c.gen); }

  global.HAMMING_RULES = {
    minParityBits, hammingEncode, crcRemainder, codeword,
    kAnswer, hammingAnswer, crcAnswer,
    data: { kCases, hammingCases, crcCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
