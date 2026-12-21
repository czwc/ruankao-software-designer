(function(){
'use strict';
const cases=[
 {title:'变量状态追踪',knowledge:'按程序执行顺序更新变量；赋值语句右侧先计算，再把结果写回左侧。',question:'执行 x = 3；x = x + 4；y = x × 2 后，y 的值是？',choices:['7','10','14','21'],answer:'14',hint:'第二句执行后 x 先变成 7，第三句再用最新的 x 计算 y。',explain:'初始 x=3；执行 x=x+4 后 x=7；最后 y=7×2=14。'},
 {title:'分支判断',knowledge:'if/else 只执行满足条件的一个分支；先判断条件，再沿对应分支继续追踪。',question:'x=8。若执行“if x>10 then y=1 else y=2”，y 的值是？',choices:['0','1','2','8'],answer:'2',hint:'8 大于 10 吗？条件为假时走 else 分支。',explain:'8>10 为假，因此不执行 y=1，而执行 else 中的 y=2。'},
 {title:'循环累计',knowledge:'循环题先确定循环变量的取值序列，再逐次更新累计变量，避免跳步。',question:'执行 sum=0；for i=1 to 4 do sum=sum+i，循环结束时 sum 是？',choices:['4','6','10','16'],answer:'10',hint:'把 i=1、2、3、4 依次加到 sum 中。',explain:'sum 依次为 1、3、6、10，因此结束时 sum=10。'},
 {title:'嵌套循环次数',knowledge:'嵌套循环的总执行次数通常是外层次数 × 内层次数；注意边界是否包含。',question:'for i=1 to 3 do for j=1 to 2 do count=count+1，count 初值为 0，结束值是？',choices:['3','5','6','9'],answer:'6',hint:'外层有 3 次，每次内层完整执行 2 次。',explain:'内层语句执行 3×2=6 次，每次加 1，所以 count=6。'},
 {title:'复杂度直觉',knowledge:'看输入规模 n 增大时基本操作次数如何增长：单层遍历通常是 O(n)，嵌套遍历通常是 O(n²)。',question:'下面哪段代码的时间复杂度通常是 O(n²)？',choices:['遍历数组一次','两个相互独立的单层循环','两层都遍历 n 个元素的嵌套循环','访问数组第 n 个元素'],answer:'两层都遍历 n 个元素的嵌套循环',hint:'关注是否每次外层迭代都会完整运行一次内层 n 次循环。',explain:'外层执行 n 次，内层每次执行 n 次，总操作约 n×n=n²，因此为 O(n²)。'},
 {title:'形参与实参',knowledge:'调用时把实参的值传给形参，形参是函数内部的新变量。值传递下，函数内修改形参不会影响外部实参。',question:'函数 f(x){ x = x + 10; return x; }，主程序 a=5，调用 f(a) 后 a 的值是？',choices:['5','10','15','20'],answer:'5',hint:'值传递只把 5 复制给形参 x；函数里改的是副本，主程序的 a 没被改动。',explain:'调用 f(a) 时，实参 a=5 的值复制给形参 x。函数内 x 变为 15 并返回 15，但主程序的 a 仍是 5。这是值传递的关键特征。'},
 {title:'递归出口',knowledge:'递归必须有终止条件（递归出口），否则无限递归；递归 = 递推到边界 + 逐层回归。',question:'函数 fact(n){ if(n<=1) return 1; return n*fact(n-1); }，fact(4) 的结果是？',choices:['12','16','24','32'],answer:'24',hint:'展开成 4×3×2×fact(1)，fact(1) 命中出口返回 1。',explain:'fact(4)=4×fact(3)=4×3×fact(2)=4×3×2×fact(1)=4×3×2×1=24。n<=1 是递归出口，避免无限调用。'},
 {title:'调用栈展开',knowledge:'每调用一次函数就压入一个新的栈帧，保存形参和局部变量；函数返回时弹出栈顶帧，回到上一层继续执行。',question:'f(n){ if(n==0) return 0; return f(n-1)+n; }，调用 f(3) 时，递归过程中最多同时存在几个栈帧（含最外层）？',choices:['3','4','5','6'],answer:'4',hint:'从 f(3) 一路压到 f(0)，数一数这条调用链上共有几层。',explain:'调用链为 f(3)→f(2)→f(1)→f(0)，在 f(0) 尚未返回时栈中有 4 个栈帧，这是最大深度。f(0) 返回后逐层弹出，最终得 6。'}
];
window.PROGRAM_RULES={cases};
})();
