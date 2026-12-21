(function(){
'use strict';
const cases=[
 {id:'and',title:'与运算（AND）',knowledge:'逻辑与：只有两个输入都为 1 时输出才为 1，记作 A·B 或 A∧B。真值表：00→0，01→0，10→0，11→1。',question:'A=1、B=0 时，A·B 的结果是？',choices:['0','1','2','不确定'],answer:'0',hint:'与运算要求两个输入同时为 1；只要有一个是 0，输出就是 0。',explain:'A·B = 1·0 = 0。与运算只有在 A=1 且 B=1 时才输出 1。'},
 {id:'or',title:'或运算（OR）',knowledge:'逻辑或：只要有一个输入为 1 输出就为 1，记作 A+B 或 A∨B。真值表：00→0，01→1，10→1，11→1。',question:'A=0、B=1 时，A+B 的结果是？',choices:['0','1','2','不确定'],answer:'1',hint:'或运算只要有一个输入为 1 就输出 1。',explain:'A+B = 0+1 = 1。注意这里的 + 是逻辑或，不是算术加法。'},
 {id:'xor',title:'异或运算（XOR）',knowledge:'异或：两个输入相异时输出 1，相同时输出 0，记作 A⊕B。真值表：00→0，01→1，10→1，11→0。',question:'A=1、B=1 时，A⊕B 的结果是？',choices:['0','1','2','不确定'],answer:'0',hint:'异或看“是否不同”；两个输入相同（都是 1）时输出 0。',explain:'A⊕B = 1⊕1 = 0。两个输入相同输出 0，不同输出 1，这是异或与或运算的关键区别。'},
 {id:'not',title:'非运算与复合',knowledge:'非运算取反：¬0=1，¬1=0。复合表达式按“先括号、再非、再与、最后或”的优先级计算。',question:'表达式 ¬(A·B) 在 A=1、B=0 时的结果是？',choices:['0','1','A','B'],answer:'1',hint:'先算括号内 A·B，再对结果取反。',explain:'A·B = 1·0 = 0，¬(A·B) = ¬0 = 1。这也是与非门（NAND）的逻辑。'},
 {id:'demorgan',title:'德摩根定律',knowledge:'德摩根律：¬(A·B) = ¬A + ¬B，¬(A+B) = ¬A·¬B。即“与变或、或变与，同时每一项取反”。',question:'与 ¬A + ¬B 等价的表达式是？',choices:['A·B','¬(A·B)','A+B','¬(A+B)'],answer:'¬(A·B)',hint:'德摩根律把“或”变“与”，并把每个变量取反，反过来还原即可。',explain:'由 ¬(A·B) = ¬A + ¬B 可知，¬A + ¬B 等价于 ¬(A·B)。逻辑门化简中德摩根律用于在与/或之间转换。'},
 {id:'truth-table',title:'真值表补全',knowledge:'n 个输入变量有 2ⁿ 种取值组合。列真值表时按二进制顺序 00、01、10、11 逐行代入表达式求值。',question:'表达式 F = A·B + ¬A 的真值表中，A=0、B=1 这一行 F 的值是？',choices:['0','1','A','¬A'],answer:'1',hint:'A=0 时 ¬A=1，或运算只要有一项为 1 结果就是 1。',explain:'F = A·B + ¬A。当 A=0、B=1：A·B = 0，¬A = 1，所以 F = 0+1 = 1。其实 A=0 时 ¬A=1 已决定 F=1。'},
 {id:'equivalence',title:'等价式辨析（反例法）',knowledge:'验证两个表达式是否等价，可为每个变量组合代入计算；只要找到一组输入使两边不同，就说明不等价（反例）。',question:'下列哪个表达式与 A⊕B 等价？',choices:['A·B + ¬A·¬B','A·¬B + ¬A·B','A + B','¬(A·B)'],answer:'A·¬B + ¬A·B',hint:'异或是“相异为 1”：要么 A=1,B=0，要么 A=0,B=1，把这两种情况写成与项再相加。',explain:'A⊕B = A·¬B + ¬A·B。第一种情况 A=1,B=0，第二种 A=0,B=1。选项 A·B+¬A·¬B 是“相同为 1”（同或），恰好是异或的取反。'},
 {id:'simplify',title:'逻辑表达式化简',knowledge:'常用化简律：A+AB=A，A+¬A=1，A·A=A，A·1=A，A+0=A。吸收律 A+AB=A 最常用于消去冗余项。',question:'表达式 A + A·B 化简后等于？',choices:['A','B','A+B','A·B'],answer:'A',hint:'提取公因式：A + A·B = A·(1+B)，而 1+B=1。',explain:'A + A·B = A·(1+B) = A·1 = A（吸收律）。当 A=1 时两项都为 1，当 A=0 时两项都为 0，所以结果只由 A 决定。'}
];
window.LOGIC_RULES={cases};
})();
