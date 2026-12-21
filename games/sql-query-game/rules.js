(function(){
'use strict';
const cases=[
 {title:'WHERE 条件筛选',knowledge:'WHERE 在分组前筛选行。字符串值使用单引号；条件表达式为真时，该行才进入后续计算。',question:'Student(id, name, score) 中，查询分数至少 60 分的学生，应使用哪个条件？',choices:['WHERE score >= 60','WHERE score > 60','HAVING score >= 60','ORDER BY score >= 60'],answer:'WHERE score >= 60',hint:'要筛选原始记录行，用 WHERE；“至少 60”包含 60 本身。',explain:'WHERE score >= 60 同时包含 60 分和更高分数。HAVING 用于分组后的筛选。'},
 {title:'分组与 HAVING',knowledge:'GROUP BY 将行按键分组；聚合函数在每组上计算。HAVING 用于筛选分组结果，WHERE 不能直接筛选聚合值。',question:'查询每个部门人数，并只保留人数不少于 5 人的部门，正确结构是哪一个？',choices:['SELECT dept, COUNT(*) FROM Staff WHERE COUNT(*) >= 5 GROUP BY dept','SELECT dept, COUNT(*) FROM Staff GROUP BY dept HAVING COUNT(*) >= 5','SELECT dept, COUNT(*) FROM Staff HAVING COUNT(*) >= 5','SELECT dept, COUNT(*) FROM Staff GROUP BY COUNT(*) >= 5'],answer:'SELECT dept, COUNT(*) FROM Staff GROUP BY dept HAVING COUNT(*) >= 5',hint:'先按部门分组，再根据聚合后的 COUNT 过滤分组。',explain:'GROUP BY dept 形成部门组；COUNT(*) 计算各组人数；HAVING COUNT(*) >= 5 保留符合条件的组。'},
 {title:'LEFT JOIN 保留行',knowledge:'LEFT JOIN 保留左表全部行；右表无匹配时，右侧列为 NULL。右表筛选条件放在 WHERE 中可能会丢掉这些 NULL 行。',question:'要列出所有部门及其员工（包括没有员工的部门），应优先使用哪种连接？',choices:['INNER JOIN','LEFT JOIN','RIGHT JOIN 且以员工表为左表','CROSS JOIN'],answer:'LEFT JOIN',hint:'要求保留“所有部门”，部门表应作为左表并使用保留左侧记录的连接。',explain:'以 Department 为左表执行 LEFT JOIN Staff，能保留每个部门；没有匹配员工时员工列为 NULL。'},
 {title:'NULL 判断',knowledge:'NULL 表示未知或缺失，不能用 = NULL 或 <> NULL 判断；应使用 IS NULL / IS NOT NULL。',question:'查询尚未填写邮箱的用户，正确条件是？',choices:['email = NULL','email IS NULL','email == NULL','email <> NULL'],answer:'email IS NULL',hint:'SQL 对 NULL 使用专门的空值判断语法，不使用等号。',explain:'正确写法是 email IS NULL。与 NULL 的普通比较结果不是 TRUE，因此 email = NULL 无法选出空值行。'},
 {title:'聚合与去重',knowledge:'COUNT(*) 统计行数；COUNT(列) 忽略该列为 NULL 的行；COUNT(DISTINCT 列) 统计非 NULL 的不同值个数。',question:'要统计选课表 Enrollment 中出现过的不同课程编号数量，应使用？',choices:['COUNT(*)','COUNT(course_id)','COUNT(DISTINCT course_id)','SUM(DISTINCT course_id)'],answer:'COUNT(DISTINCT course_id)',hint:'题目要求“不同课程编号”，要对列值去重后计数。',explain:'COUNT(DISTINCT course_id) 统计 course_id 的不同非 NULL 值个数；COUNT(*) 则统计记录行数。'}
];
window.SQL_RULES={cases};
})();
