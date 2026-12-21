(function (global) {
  'use strict';
  /* 哈夫曼树：每次取两棵权最小的树合并。WPL = 所有内部结点权值之和 = Σ 叶权×路径长度 */
  function build(weights) {
    let nodes = weights.map((x, i) => ({ key: x.ch || ('w' + i), w: x.w, left: null, right: null, depth: 0 }));
    const merges = [];
    let wpl = 0;
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.w - b.w);
      const a = nodes.shift(), b = nodes.shift();
      const parent = { key: null, w: a.w + b.w, left: a, right: b };
      wpl += parent.w;
      merges.push([a.w, b.w, parent.w]);
      nodes.push(parent);
    }
    const root = nodes[0];
    (function setDepth(n, d) { n.depth = d; if (n.left) { setDepth(n.left, d + 1); setDepth(n.right, d + 1); } })(root, 0);
    const codeLen = {};
    (function collect(n) { if (!n.left) { codeLen[n.key] = n.depth; return; } collect(n.left); collect(n.right); })(root);
    return { wpl, merges, codeLen, root };
  }

  const wplCases = [
    { weights: [{ ch: 'a', w: 5 }, { ch: 'b', w: 9 }, { ch: 'c', w: 12 }, { ch: 'd', w: 13 }, { ch: 'e', w: 16 }, { ch: 'f', w: 45 }], choices: [224, 100, 259, 198] },
    { weights: [{ ch: 'a', w: 1 }, { ch: 'b', w: 3 }, { ch: 'c', w: 5 }, { ch: 'd', w: 7 }], choices: [29, 24, 32, 16] },
    { weights: [{ ch: 'a', w: 2 }, { ch: 'b', w: 4 }, { ch: 'c', w: 6 }, { ch: 'd', w: 8 }], choices: [38, 40, 20, 32] }
  ];
  const mergeCases = [
    { weights: [{ ch: 'a', w: 5 }, { ch: 'b', w: 9 }, { ch: 'c', w: 12 }, { ch: 'd', w: 13 }, { ch: 'e', w: 16 }, { ch: 'f', w: 45 }], step: 0, choices: ['5+9=14', '12+13=25', '9+12=21', '5+12=17'] },
    { weights: [{ ch: 'a', w: 1 }, { ch: 'b', w: 3 }, { ch: 'c', w: 5 }, { ch: 'd', w: 7 }], step: 0, choices: ['1+3=4', '3+5=8', '1+5=6', '5+7=12'] },
    { weights: [{ ch: 'a', w: 1 }, { ch: 'b', w: 3 }, { ch: 'c', w: 5 }, { ch: 'd', w: 7 }], step: 1, choices: ['4+5=9', '1+3=4', '5+7=12', '4+7=11'] }
  ];
  const codeCases = [
    { weights: [{ ch: 'a', w: 5 }, { ch: 'b', w: 9 }, { ch: 'c', w: 12 }, { ch: 'd', w: 13 }, { ch: 'e', w: 16 }, { ch: 'f', w: 45 }], ch: 'f', choices: [2, 3, 4, 1] },
    { weights: [{ ch: 'a', w: 5 }, { ch: 'b', w: 9 }, { ch: 'c', w: 12 }, { ch: 'd', w: 13 }, { ch: 'e', w: 16 }, { ch: 'f', w: 45 }], ch: 'a', choices: [4, 2, 3, 5] },
    { weights: [{ ch: 'a', w: 1 }, { ch: 'b', w: 3 }, { ch: 'c', w: 5 }, { ch: 'd', w: 7 }], ch: 'd', choices: [2, 1, 3, 4] }
  ];

  function wplAnswer(c) { return build(c.weights).wpl; }
  function mergeAnswer(c) { const m = build(c.weights).merges[c.step]; return m[0] + '+' + m[1] + '=' + m[2]; }
  function codeAnswer(c) { return build(c.weights).codeLen[c.ch]; }

  global.HUFF_RULES = {
    build, wplAnswer, mergeAnswer, codeAnswer,
    data: { wplCases, mergeCases, codeCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
