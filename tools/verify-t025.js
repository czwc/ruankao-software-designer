/* 穷举验证 T025 二叉树还原题唯一性（无歧义） */
function shapes(n) {
  if (n === 0) return [null];
  const out = [];
  for (let l = 0; l < n; l++) for (const L of shapes(l)) for (const R of shapes(n - 1 - l))
    out.push({ v: null, l: clone(L), r: clone(R) });
  return out;
}
function clone(x) { return x === null ? null : { v: null, l: clone(x.l), r: clone(x.r) }; }
function pre(n, o = []) { if (!n) return o; o.push(n.v); pre(n.l, o); pre(n.r, o); return o; }
function mid(n, o = []) { if (!n) return o; mid(n.l, o); o.push(n.v); mid(n.r, o); return o; }
function post(n, o = []) { if (!n) return o; post(n.l, o); post(n.r, o); o.push(n.v); return o; }
function lev(n) { const o = [], q = [n]; while (q.length) { const x = q.shift(); if (!x) continue; o.push(x.v); q.push(x.l, x.r); } return o; }
function fillPre(root, seq) { let i = 0; (function w(n) { if (!n) return; n.v = seq[i++]; w(n.l); w(n.r); })(root); return root; }
function fillLev(root, seq) { let i = 0; const q = [root]; while (q.length) { const n = q.shift(); if (!n) continue; n.v = seq[i++]; q.push(n.l, n.r); } return root; }
const S = s => s.join('');
const problems = [];

function testPreMid(preS, midS, label, expect) {
  const p = preS.split(''), m = midS.split(''), found = [];
  for (const sh of shapes(p.length)) {
    const root = fillPre(clone(sh), p);
    if (S(mid(root)) === S(m)) found.push(S(post(root)));
  }
  const uniq = [...new Set(found)];
  const ok = uniq.length === 1 && uniq[0] === expect;
  console.log(`${label}: 前序 ${preS} / 中序 ${midS} -> ${found.length} 棵树, 后序 [${uniq.join(', ')}] ${ok ? '✓' : '✗ 期望 ' + expect}`);
  if (!ok) problems.push(label);
}
function testMidLev(midS, levS, label) {
  const m = midS.split(''), l = levS.split(''), found = [];
  for (const sh of shapes(m.length)) {
    const root = fillLev(clone(sh), l);
    if (S(mid(root)) === S(m)) found.push(S(pre(root)) + '/' + S(post(root)));
  }
  const uniq = [...new Set(found)];
  console.log(`${label}: 中序 ${midS} / 层次 ${levS} -> ${found.length} 棵树, 结构 ${uniq.length === 1 ? '✓唯一' : '✗有歧义'}`);
  if (uniq.length !== 1) problems.push(label);
}

testPreMid('ABC', 'BAC', 'evidence/入门', 'BCA');
testPreMid('ABDECF', 'DBEAFC', 'hard/进阶', 'DEBFCA');
testPreMid('ABC', 'CBA', 'remedies 自测', 'CBA');
testMidLev('BAC', 'ABC', '中序+层次');
testMidLev('DBEAFC', 'ABCDEFG', '中序+层次(6结点)');

const map = {};
for (const sh of shapes(4)) {
  const root = fillPre(clone(sh), 'ABCD'.split(''));
  const key = S(pre(root)) + '|' + S(post(root));
  (map[key] = map[key] || []).push(S(mid(root)));
}
const amb = Object.entries(map).filter(([, v]) => new Set(v).size > 1);
console.log('前序+后序反例数:', amb.length, amb.length ? '(证明不能唯一确定 ✓)' : '✗ 未找到反例');
if (!amb.length) problems.push('前序+后序反例');

console.log('问题数:', problems.length);
process.exitCode = problems.length ? 1 : 0;
