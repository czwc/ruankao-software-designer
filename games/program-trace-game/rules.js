(function(){
'use strict';
const cases=[
 {title:'变量状态追踪',knowledge:'按程序执行顺序更新变量；赋值语句右侧先计算，再把结果写回左侧。',question:'执行 x = 3；x = x + 4；y = x × 2 后，y 的值是？',choices:['7','10','14','21'],answer:'14',hint:'第二句执行后 x 先变成 7，第三句再用最新的 x 计算 y。',explain:'初始 x=3；执行 x=x+4 后 x=7；最后 y=7×2=14。'},
 {title:'分支判断',knowledge:'if/else 只执行满足条件的一个分支；先判断条件，再沿对应分支继续追踪。',question:'x=8。若执行“if x>10 then y=1 else y=2”，y 的值是？',choices:['0','1','2','8'],answer:'2',hint:'8 大于 10 吗？条件为假时走 else 分支。',explain:'8>10 为假，因此不执行 y=1，而执行 else 中的 y=2。'},
 {title:'循环累计',knowledge:'循环题先确定循环变量的取值序列，再逐次更新累计变量，避免跳步。',question:'执行 sum=0；for i=1 to 4 do sum=sum+i，循环结束时 sum 是？',choices:['4','6','10','16'],answer:'10',hint:'把 i=1、2、3、4 依次加到 sum 中。',explain:'sum 依次为 1、3、6、10，因此结束时 sum=10。'},
 {title:'嵌套循环次数',knowledge:'嵌套循环的总执行次数通常是外层次数 × 内层次数；注意边界是否包含。',question:'for i=1 to 3 do for j=1 to 2 do count=count+1，count 初值为 0，结束值是？',choices:['3','5','6','9'],answer:'6',hint:'外层有 3 次，每次内层完整执行 2 次。',explain:'内层语句执行 3×2=6 次，每次加 1，所以 count=6。'},
 {title:'复杂度直觉',knowledge:'看输入规模 n 增大时基本操作次数如何增长：单层遍历通常是 O(n)，嵌套遍历通常是 O(n²)。',question:'下面哪段代码的时间复杂度通常是 O(n²)？',choices:['遍历数组一次','两个相互独立的单层循环','两层都遍历 n 个元素的嵌套循环','访问数组第 n 个元素'],answer:'两层都遍历 n 个元素的嵌套循环',hint:'关注是否每次外层迭代都会完整运行一次内层 n 次循环。',explain:'外层执行 n 次，内层每次执行 n 次，总操作约 n×n=n²，因此为 O(n²)。'}
];
window.PROGRAM_RULES={cases};
})();
