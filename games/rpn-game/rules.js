(function (global) {
  'use strict';
  /* 逆波兰式（后缀表达式）：栈实现中缀转后缀、后缀求值 */
  function isDigit(c) { return c >= '0' && c <= '9'; }
  function isOp(c) { return c === '+' || c === '-' || c === '*' || c === '/'; }
  function prec(c) { return (c === '+' || c === '-') ? 1 : 2; }

  // 中缀（单数字、含括号）转后缀，返回 {postfix, trace:[{ch,stack,out}]}
  function toPostfix(expr) {
    const stack = [], out = [], trace = [];
    for (const ch of expr) {
      if (isDigit(ch)) out.push(ch);
      else if (ch === '(') stack.push(ch);
      else if (ch === ')') {
        while (stack.length && stack[stack.length - 1] !== '(') out.push(stack.pop());
        stack.pop();
      } else if (isOp(ch)) {
        while (stack.length && isOp(stack[stack.length - 1]) && prec(stack[stack.length - 1]) >= prec(ch)) out.push(stack.pop());
        stack.push(ch);
      }
      trace.push({ ch, stack: stack.join(''), out: out.join('') });
    }
    while (stack.length) out.push(stack.pop());
    return { postfix: out.join(''), trace };
  }
  function apply(a, b, op) {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '*') return a * b;
    return Math.trunc(a / b);
  }
  // 后缀求值，返回 {value, trace:[{ch,stack}]}
  function evalPostfix(post) {
    const stack = [], trace = [];
    for (const ch of post) {
      if (isDigit(ch)) stack.push(Number(ch));
      else { const b = stack.pop(), a = stack.pop(); stack.push(apply(a, b, ch)); }
      trace.push({ ch, stack: stack.slice().join(',') });
    }
    return { value: stack[0], trace };
  }

  const convertCases = [
    { expr: '3+4*5', choices: ['345*+', '34+5*', '345+*', '345*+'.split('').reverse().join('')] },
    { expr: '(3+4)*5', choices: ['34+5*', '345*+', '345+*', '354+*'] },
    { expr: '6-2/2', choices: ['622/-', '62-2/', '622-/', '262/-'] },
    { expr: '2*(3+4)-5', choices: ['234+*5-', '234+*5', '235*4+-', '234+5*-'] }
  ];
  const evalCases = [
    { post: '345*+', choices: [23, 19, 35, 27] },
    { post: '34+5*', choices: [35, 23, 19, 40] },
    { post: '622/-', choices: [5, 2, 6, 3] },
    { post: '234+*', choices: [14, 10, 24, 18] }
  ];
  const stackCases = [
    { post: '345*+', step: 3, choices: ['3,20', '3,4,5', '20', '3,9'] },
    { post: '34+5*', step: 2, choices: ['7', '3,4', '7,5', '35'] },
    { post: '622/-', step: 3, choices: ['6,1', '6,2,2', '1', '6,0'] }
  ];

  function convertAnswer(c) { return toPostfix(c.expr).postfix; }
  function evalAnswer(c) { return evalPostfix(c.post).value; }
  function stackAnswer(c) { return evalPostfix(c.post).trace[c.step].stack; }

  global.RPN_RULES = {
    isDigit, isOp, prec, toPostfix, evalPostfix,
    convertAnswer, evalAnswer, stackAnswer,
    data: { convertCases, evalCases, stackCases }
  };
})(typeof window !== 'undefined' ? window : globalThis);
