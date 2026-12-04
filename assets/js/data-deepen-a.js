/* ===== 下午案例题 a1–a6 深化层（精简版：前置 + 易混 + 例题） ===== */
const DEEPEN_A = {
  T123: {
    prereq: ['看过一张数据流图', '知道"系统边界"的概念'],
    confusions: [
      { a: '数据流', b: '控制流', key: 'DFD 只有数据流（名词性数据）；控制流（事件触发）属于流程图/结构图。图上出现"确认/触发"类箭头就是画错了。' },
      { a: '外部实体', b: '数据存储', key: '实体在系统外、是流的源/终点；存储在系统内、只能与加工交互。' }
    ],
    supplement: {
      title: '符号速查卡（考试快速核对）',
      steps: [
        { t: '① 外部实体', d: '矩形，系统边界外，只能连加工。' },
        { t: '② 加工', d: '圆/圆角矩形，编号分层（1 → 1.1）。' },
        { t: '③ 数据存储', d: '开口矩形/双横线，只连加工。' },
        { t: '④ 数据流', d: '箭头线，命名名词性数据，父子图平衡。' }
      ],
      note: '自编讲解（教材标准结论）。考前把这张卡过一遍。'
    },
    examples: [
      { level: '入门', q: '"银行柜台系统"中的"储户"是（自编）。', options: ['外部实体', '加工', '数据存储', '数据流'], answer: 0, why: '储户在系统边界外。', reinforce: '巩固 T123：外部实体' },
      { level: '巩固', q: '某加工只有输出没有输入，称为（自编）。', options: ['黑洞', '奇迹', '平衡', '冗余'], answer: 1, why: '只出不进=奇迹，需补输入流。', reinforce: '巩固 T123：黑洞/奇迹' }
    ]
  },
  T124: {
    prereq: ['掌握 T123 的符号体系', '做过至少一道图文对照题'],
    confusions: [
      { a: '补充缺失流', b: '指出错误流', key: '补充=说明有图没有；错误=图有但说明无依据或方向相反。答题方向不同，先分清问法。' },
      { a: '父子图平衡', b: '子图内部平衡', key: '平衡只要求"子图输入输出=父图对应加工的输入输出"；子图内部各加工间可自由传递。' }
    ],
    supplement: {
      title: '三问法答题模板（可直接套用）',
      steps: [
        { t: '① 问补流', d: '答：数据流名：起点→终点；依据说明第 X 句。' },
        { t: '② 问错流', d: '答：XX 流错误，因为说明中未提及/方向相反；应改为……' },
        { t: '③ 问加工/存储', d: '答：补充加工"XX 处理"（编号续排），输入……输出……' }
      ],
      note: '自编讲解（基于历年真题归纳）。按问法选模板，避免答非所问。'
    },
    examples: [
      { level: '入门', q: '题干说明"系统向客户发送账单"，图中缺失，应补充的数据流为（自编）。', options: ['账单：账单管理加工→客户', '发送：系统→客户', '账单：客户→系统', '账单信息：存储→存储'], answer: 0, why: '名称+起点+终点，方向向外。', reinforce: '巩固 T124：补流格式' },
      { level: '巩固', q: '图中出现"用户确认"数据流，判断为（自编）。', options: ['正确', '错误——属控制流', '错误——命名不规范', '正确但需编号'], answer: 1, why: '确认是控制行为，DFD 不画控制流。', reinforce: '巩固 T124：控制流判断' }
    ]
  },
  T125: {
    prereq: ['掌握上午 E-R 三要素（T099）', '能读懂业务描述'],
    confusions: [
      { a: '实体', b: '属性', key: '有多个描述信息、可独立存在的画实体；编号、名称等单值描述画属性。' },
      { a: '联系命名', b: '实体命名', key: '联系用动词/动词短语（选修、属于、负责）；实体用名词。' }
    ],
    supplement: {
      title: 'E-R 补题的"三圈法"',
      steps: [
        { t: '① 圈名词定实体', d: '"管理员工信息"→员工是实体。' },
        { t: '② 圈关系词定联系', d: '"员工属于部门"→属于是联系。' },
        { t: '③ 圈数量词定类型', d: '"一个部门多名员工"→1:n。' },
        { t: '④ 查缺件', d: '图中已给实体打勾，缺哪个补哪个。' }
      ],
      note: '自编讲解（基于历年真题归纳）。所有答案都在说明文字里。'
    },
    examples: [
      { level: '入门', q: '"供应商"与"项目"（一个供应商可供多个项目、一个项目可由多个供应商供货）是（自编）。', options: ['1:1', '1:n', 'm:n', '无联系'], answer: 2, why: '双向都多。', reinforce: '巩固 T125：联系类型' },
      { level: '巩固', q: '"选课"联系上的"成绩"属性应挂在（自编）。', options: ['学生实体', '课程实体', '选课菱形', '单独实体'], answer: 2, why: '联系属性挂菱形。', reinforce: '巩固 T125：联系属性' }
    ]
  },
  T126: {
    prereq: ['掌握 T125 的 E-R 补图', '理解主键外键概念（T102）'],
    confusions: [
      { a: '实体表主键', b: '联系表主键', key: '实体表用自身标识属性；m:n 联系表主键=两端实体主键的组合。' },
      { a: '1:n 外键位置', b: 'm:n 独立表', key: '1:n 外键放 n 端实体表；m:n 不能并入任何一端，必须独立建表。' }
    ],
    supplement: {
      title: '转表四步答题模板',
      steps: [
        { t: '① 实体表', d: '每实体一表：模式名(主键, 属性…)。' },
        { t: '② 1:1/1:n 并入', d: '外键写在"多"的一端模式里。' },
        { t: '③ m:n 独立', d: '联系表(端1主键, 端2主键, 联系属性…)。' },
        { t: '④ 标注主外键', d: '主键加下划线、外键写明引用关系——阅卷关键词。' }
      ],
      note: '自编讲解（基于历年真题归纳）。m:n 独立建表是判分硬标准。'
    },
    examples: [
      { level: '入门', q: '员工(m)-项目(n)参与的"工时"属性放哪（自编）。', options: ['员工表', '项目表', '独立的参与表', '任一端'], answer: 2, why: 'm:n 联系属性放独立联系表。', reinforce: '巩固 T126：m:n 转表' },
      { level: '巩固', q: '1:n 联系"部门-员工"的外键是（自编）。', options: ['员工表加部门号', '部门表加员工号', '独立建表', '两边都加'], answer: 0, why: '外键加在 n 端。', reinforce: '巩固 T126：外键方向' }
    ]
  },
  T127: {
    prereq: ['会写基本 SELECT 语句（T101）', '理解分组统计的业务含义'],
    confusions: [
      { a: 'WHERE', b: 'HAVING', key: 'WHERE 筛原始行（分组前）；HAVING 筛组（分组后，可用聚合）。见聚合函数只能 HAVING。' },
      { a: 'JOIN ON', b: 'WHERE 连接', key: '两种写法等价（内连接），但漏写连接条件会产生笛卡尔积——填空题常在此设空。' }
    ],
    supplement: {
      title: '高频空位清单（考前速览）',
      steps: [
        { t: '① 分位', d: 'GROUP BY 后跟分组列（"每 X"照抄 X 对应列）。' },
        { t: '② 组条件', d: 'HAVING COUNT(*) > n / HAVING SUM(列) 比较。' },
        { t: '③ 连接', d: 'A.外键 = B.主键（几乎必考一个空）。' },
        { t: '④ 聚合参数', d: 'COUNT(*) 或 COUNT(DISTINCT 列) 按语义选。' },
        { t: '⑤ 排序', d: 'ORDER BY 列 [DESC]——"最高/前几名"类题目。' }
      ],
      note: '自编讲解（基于历年真题归纳）。五个空位覆盖绝大多数 SQL 填空。'
    },
    examples: [
      { level: '入门', q: '"统计每个部门人数"的分组列是（自编）。', options: ['部门号', '员工号', '人数', '工资'], answer: 0, why: '"每个部门"→GROUP BY 部门号。', reinforce: '巩固 T127：分组列' },
      { level: '巩固', q: '"人数超过 10 的部门"条件写在（自编）。', options: ['WHERE', 'HAVING', 'ON', 'ORDER BY'], answer: 1, why: 'COUNT 是聚合，须 HAVING。', reinforce: '巩固 T127：HAVING' }
    ]
  },
  T128: {
    prereq: ['掌握上午 UML 概念（T059 系列）', '认识六种类图关系符号'],
    confusions: [
      { a: 'include', b: 'extend', key: 'include=必须执行的公共用例；extend=可选/偶发的扩展用例。箭头方向：include 从基用例指向被包含者。' },
      { a: '聚合', b: '组合', key: '组合=同生共死（实心菱形）；聚合=可独立（空心菱形）。看生命周期是否绑定。' }
    ],
    supplement: {
      title: '试题三三类问法模板',
      steps: [
        { t: '① 补关系', d: '按说明关系词选符号：是一种→泛化（实线三角）、组成→组合（实心菱形）。' },
        { t: '② 补消息', d: '顺序图按说明动词短语填消息名，同步消息实心箭头。' },
        { t: '③ 补用例', d: '参与者→用例连线，公共行为 include、偶发行为 extend。' }
      ],
      note: '自编讲解（基于历年真题归纳）。符号辨认是得分主体。'
    },
    examples: [
      { level: '入门', q: '"手机由屏幕组成，屏幕随手机报废"是（自编）。', options: ['聚合', '组合', '依赖', '泛化'], answer: 1, why: '同生共死=组合。', reinforce: '巩固 T128：组合判定' },
      { level: '巩固', q: '"支付时可选择使用优惠券"对应（自编）。', options: ['include', 'extend', 'generalize', 'realize'], answer: 1, why: '可选扩展行为→extend。', reinforce: '巩固 T128：extend 判定' }
    ]
  },
  T129: {
    prereq: ['会读写 C 基础语法（循环、数组、指针）', '了解常见算法的中文思路'],
    confusions: [
      { a: '冒泡排序', b: '选择排序', key: '冒泡比较相邻元素并交换（每轮冒出最值）；选择先记最值下标、每轮交换一次。看交换次数即可区分。' },
      { a: '顺序查找', b: '二分查找', key: '二分要求有序+三指针收缩；顺序无要求逐个比。看 mid=(low+high)/2 认二分。' }
    ],
    supplement: {
      title: '四类骨架速记卡',
      steps: [
        { t: '① 冒泡', d: 'for(i=0;i<n-1;i++) for(j=0;j<n-1-i;j++) if(a[j]>a[j+1]) 交换。' },
        { t: '② 二分', d: 'while(low<=high){ mid=(low+high)/2; 比较→收缩 low=mid+1 或 high=mid-1 }' },
        { t: '③ 字符串', d: 'while(s[i] != 0) 遍历；计数数组 cnt[s[i]-a0]++。' },
        { t: '④ 链表', d: 'p=p->next 后移；插入：q->next=p->next; p->next=q;（先接后断）。' }
      ],
      note: '自编讲解（基于历年真题归纳）。骨架在手，填空有底。'
    },
    examples: [
      { level: '入门', q: '二分查找要求序列（自编）。', options: ['任意', '有序', '无重复', '长度为 2 的幂'], answer: 1, why: '有序是二分前提。', reinforce: '巩固 T129：二分前提' },
      { level: '巩固', q: '链表插入时先执行（自编）。', options: ['p->next=q', 'q->next=p->next', 'free(p)', 'q=p'], answer: 1, why: '先接后断，防止断链。', reinforce: '巩固 T129：指针顺序' }
    ]
  },
  T130: {
    prereq: ['掌握 T129 的代码骨架', '理解"子问题"的概念'],
    confusions: [
      { a: '动态规划', b: '贪心', key: 'DP 保存所有相关子解并组合；贪心每步只取局部最优、不回头。DP 结果全局最优，贪心不一定。' },
      { a: '分治', b: 'DP', key: '子问题独立（不重复）→分治；重叠需存表→DP。' }
    ],
    supplement: {
      title: '策略问答的"三句式"模板',
      steps: [
        { t: '① 判策略', d: '直接答名称：该算法采用动态规划策略。' },
        { t: '② 给依据', d: '引用代码特征：利用数组 f[] 保存子问题的最优解……' },
        { t: '③ 概括流程', d: '输入→初始化边界→递推/递归求解→输出结果。' }
      ],
      note: '自编讲解（基于历年真题归纳）。三句式覆盖"策略+依据+思路"三问。'
    },
    examples: [
      { level: '入门', q: '带记忆化的斐波那契计算属于（自编）。', options: ['贪心', '动态规划', '回溯', '分治'], answer: 1, why: '重叠子问题+存表=DP。', reinforce: '巩固 T130：DP 判定' },
      { level: '巩固', q: 'Dijkstra 最短路径采用的策略是（自编）。', options: ['回溯', '贪心', '分治', '枚举'], answer: 1, why: '每步选当前距离最小的点，不回头。', reinforce: '巩固 T130：贪心判定' }
    ]
  },
  T131: {
    prereq: ['了解 Java 类的基本结构（T011 系列上午 OO）', '认识 interface 与 extends'],
    confusions: [
      { a: 'extends', b: 'implements', key: '继承类 extends（单）；实现接口 implements（多）。填空先看右边是类还是接口。' },
      { a: '抽象类', b: '接口', key: '抽象类可有成员变量与具体方法；接口方法默认 public abstract、变量为常量。' }
    ],
    supplement: {
      title: 'Java 填空高频空位清单',
      steps: [
        { t: '① 类声明', d: 'class A extends B implements C, D。' },
        { t: '② 方法实现', d: '实现接口方法必须 public，签名完全一致。' },
        { t: '③ 构造器', d: '构造器名=类名、无返回值；子类首行 super(...)。' },
        { t: '④ 容器声明', d: 'List<String> list = new ArrayList<>(); 泛型完整。' }
      ],
      note: '自编讲解（基于历年真题归纳）。四个空位占试题五绝大多数。'
    },
    examples: [
      { level: '入门', q: '类 A 实现接口 I 的声明是（自编）。', options: ['class A extends I', 'class A implements I', 'interface A implements I', 'class A implements I {}'], answer: 1, why: '类实现接口用 implements。', reinforce: '巩固 T131：类声明' },
      { level: '巩固', q: '子类构造器中调用父类构造的语句是（自编）。', options: ['this(...)', 'super(...)', 'parent(...)', 'base(...)'], answer: 1, why: 'super 调父类构造且须在首行。', reinforce: '巩固 T131：构造器' }
    ]
  },
  T132: {
    prereq: ['掌握上午 23 种模式的意图（T064 系列）', '具备 T131 的 Java 语法'],
    confusions: [
      { a: '单例', b: '静态工具类', key: '单例有状态、保证唯一实例；工具类无状态只提供静态方法。看到 getInstance 认单例。' },
      { a: '策略', b: '状态', key: '策略=行为可替换（客户端主动选择）；状态=行为随内部状态改变（自动切换）。骨架相似看语义。' }
    ],
    supplement: {
      title: '四大高频模式骨架（Java 版）',
      steps: [
        { t: '① 单例', d: 'private 构造器；private static X instance；public static X getInstance() 判空创建。' },
        { t: '② 工厂', d: 'Product create(String type){ if(...) return new A(); ... } 返回抽象类型。' },
        { t: '③ 观察者', d: 'Subject.list.add(o) 注册；notify(){ for(o: list) o.update(); }' },
        { t: '④ 策略', d: 'Context.setStrategy(s)；execute(){ strategy.doSomething(); }' }
      ],
      note: '自编讲解（基于历年真题归纳）。骨架四件套对应试题五全部填空。'
    },
    examples: [
      { level: '入门', q: '单例模式的构造器访问修饰是（自编）。', options: ['public', 'private', 'protected', '默认'], answer: 1, why: '禁止外部 new。', reinforce: '巩固 T132：单例' },
      { level: '巩固', q: '工厂方法返回类型应为（自编）。', options: ['具体产品类', '抽象产品类型', 'void', '工厂类'], answer: 1, why: '返回抽象类型保持多态。', reinforce: '巩固 T132：工厂' }
    ]
  },
  T133: {
    prereq: ['了解 C++ 类的基本结构', '理解指针概念'],
    confusions: [
      { a: '虚函数', b: '纯虚函数', key: '虚函数 virtual f(){} 有实现可被子类重写；纯虚 virtual f()=0 无实现，类变抽象类。' },
      { a: '.', b: '->', key: '对象用 . 访问成员；指针用 ->。填空先看左边是对象还是指针。' }
    ],
    supplement: {
      title: 'C++ 填空高频空位清单',
      steps: [
        { t: '① 虚函数声明', d: 'virtual 返回类型 函数名(参数);' },
        { t: '② 纯虚/抽象类', d: 'virtual 返回类型 f(参数) = 0;' },
        { t: '③ 继承声明', d: 'class Derived : public Base {};' },
        { t: '④ STL 操作', d: 'vector.push_back(x)、v.size()、map[key]=value。' }
      ],
      note: '自编讲解（基于历年真题归纳）。virtual 与纯虚是试题六的得分主体。'
    },
    examples: [
      { level: '入门', q: '抽象类的判定标准是（自编）。', options: ['有 virtual 函数', '含纯虚函数', '不能被继承', '没有构造器'], answer: 1, why: '含纯虚函数即抽象类。', reinforce: '巩固 T133：抽象类' },
      { level: '巩固', q: 'Base* p = new Derived(); p->f() 中 f 需（自编）。', options: ['static', 'virtual', 'inline', 'const'], answer: 1, why: 'virtual 才动态绑定。', reinforce: '巩固 T133：虚函数' }
    ]
  },
  T134: {
    prereq: ['掌握 T132 的模式骨架', '掌握 T133 的 C++ 语法'],
    confusions: [
      { a: 'Java 实现', b: 'C++ 实现', key: '逻辑相同，语法差异：接口→纯虚类、继承→: public、引用→指针。' },
      { a: 'new/delete', b: 'malloc/free', key: 'new/delete 是 C++ 对象语法（调构造析构）；malloc/free 是 C 内存语法。模式代码用 new。' }
    ],
    supplement: {
      title: 'C++ 模式骨架差异对照表',
      steps: [
        { t: '① 接口模拟', d: 'class Observer { virtual void update() = 0; };' },
        { t: '② 容器', d: 'vector<Observer*> observers; 遍历用 for(auto o : observers) o->update();' },
        { t: '③ 工厂返回', d: 'Product* create(...) { return new ConcreteProduct(); }' },
        { t: '④ 单例', d: 'static Singleton* instance; 类外初始化：Singleton* Singleton::instance = nullptr;' }
      ],
      note: '自编讲解（基于历年真题归纳）。对照 Java 骨架记忆，语法按本表替换。'
    },
    examples: [
      { level: '入门', q: 'C++ 中模拟接口的机制是（自编）。', options: ['interface 关键字', '纯虚函数类', '模板', '宏'], answer: 1, why: 'C++ 无 interface，用纯虚类。', reinforce: '巩固 T134：接口模拟' },
      { level: '巩固', q: '观察者容器元素类型为（自编）。', options: ['Observer', 'Observer*', 'Observer&', 'void*'], answer: 1, why: '存指针以便多态调用。', reinforce: '巩固 T134：容器元素' }
    ]
  }
};

/* 自注册：新增深化模块只需引入脚本，无需改渲染代码 */
(function(root){ root.__DEEPEN_REGISTRY = root.__DEEPEN_REGISTRY || {}; Object.assign(root.__DEEPEN_REGISTRY, DEEPEN_A); })(typeof globalThis !== 'undefined' ? globalThis : window);
