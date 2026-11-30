/* ===== 下午《应用技术》6 道大题专项 =====
   试卷结构：6 题做 5 题，前 4 题必答，第 5/6 题 Java 与 C++ 二选一 */
const AFTERNOON_CHAPTERS = [
  {
    id: 'a1', title: '试题一 · 数据流图（DFD）', icon: '🔀', score: 15, level: '必答',
    desc: '补外部实体、补数据存储、补加工、补数据流、判断错误——下午第一题，套路极其固定，必须拿满。',
    sections: [
      {
        title: 'A1.1 DFD 基础元素',
        html: `<h3>A1.1 DFD 基础元素</h3>
        <p>数据流图（Data Flow Diagram）从<strong>数据流动和处理</strong>的角度描述系统，是结构化分析的核心工具。</p>
        <table>
          <tr><th>元素</th><th>图形</th><th>含义</th></tr>
          <tr><td>外部实体</td><td>矩形</td><td>系统外部与系统交互的人或组织（数据源/终点）</td></tr>
          <tr><td>加工（处理）</td><td>圆/圆角矩形</td><td>对数据的处理逻辑，必须有输入和输出</td></tr>
          <tr><td>数据流</td><td>箭头</td><td>数据的流向</td></tr>
          <tr><td>数据存储</td><td>平行线/开口矩形</td><td>数据的静态存储（文件、数据库表）</td></tr>
        </table>
        <div class="callout warn"><div class="callout-title">⚠️ DFD 常见错误（常考题）</div>① 加工只有输入没有输出（"黑洞"）<br>② 加工只有输出没有输入（"奇迹"）<br>③ 数据流直接从外部实体到外部实体<br>④ 数据流直接从外部实体到数据存储<br>⑤ 数据存储之间直接有数据流<br>⑥ 数据流不经过加工直接从存储到外部实体</div>
        <div class="callout tip"><div class="callout-title">💡 数据存储的读写规则（真题陷阱）</div>在<strong>整套</strong>分层数据流图中，每个数据存储<strong>必须既有读又有写</strong>；但在<strong>某一张子图</strong>中可能只出现读或写。找错误时先用"父图子图数据流平衡"原则核对。</div>`
      },
      {
        title: 'A1.2 解题步骤与套路',
        html: `<h3>A1.2 解题步骤与套路</h3>
        <ol>
          <li><strong>先读说明文字</strong>，圈出所有名词（可能是实体、存储）和动词（可能是加工）</li>
          <li><strong>补外部实体</strong>：说明中和系统交互的人/部门/外部系统</li>
          <li><strong>补数据存储</strong>：说明中"保存、记录、存档"等关键词对应的存储</li>
          <li><strong>补加工</strong>：根据输入输出数据流推断处理逻辑</li>
          <li><strong>补数据流</strong>：注意箭头方向（谁产生、谁接收）</li>
        </ol>
        <div class="callout exam"><div class="callout-title">🎯 答题技巧</div>① 数据流名称一般是<strong>名词</strong>（如"订单信息"），加工名称一般是<strong>动宾短语</strong>（如"验证用户"）。<br>② 看出现在图上的命名规律，保持一致（如"XX信息""XX表"）。<br>③ 补数据流时，先找缺失的输入或输出，一个加工必须有入有出。<br>④ 常考父图与子图的<strong>数据流平衡</strong>：子图进出的数据流要与父图对应加工一致。</div>
        <h4>分层 DFD</h4>
        <ul>
          <li><strong>顶层图</strong>：整个系统作为一个加工，只显示外部实体和主要数据流</li>
          <li><strong>0 层图</strong>：把顶层加工分解成若干子加工</li>
          <li><strong>子图</strong>：继续分解某个加工</li>
          <li>父子图必须保持<strong>数据流平衡</strong></li>
        </ul>`
      }
    ],
    quiz: [
      { q: '数据流图中，"数据存储"常用的图形表示是（ ）。', options: ['矩形', '圆形', '平行线', '箭头'], answer: 2, explain: '数据存储用两条平行线或开口矩形表示；矩形是外部实体，圆形是加工，箭头是数据流。' },
      { q: '下列关于数据流图的说法，错误的是（ ）。', options: ['加工必须有输入和输出', '外部实体可以是人或其他系统', '数据存储之间可以直接连接数据流', '父子图需要保持数据流平衡'], answer: 2, explain: '数据存储之间不能直接有数据流，必须经过加工处理。' }
    ]
  },

  {
    id: 'a2', title: '试题二 · 数据库设计', icon: '🗃️', score: 15, level: '必答',
    desc: '补 E-R 图、转关系模式、找主键外键、判断范式——下午第二题，与上午数据库知识联动。',
    sections: [
      {
        title: 'A2.1 E-R 图补全',
        html: `<h3>A2.1 E-R 图补全</h3>
        <p>题目给出不完整的 E-R 图和说明文字，要求补充实体、联系、属性或联系类型。</p>
        <div class="callout exam"><div class="callout-title">🎯 答题套路</div>① 从说明文字中找名词 → 实体或属性<br>② 找动词（"属于""包含""购买""选修"） → 联系<br>③ 判断联系类型：一对一看"每个 A 对应唯一 B"，一对多看"一个 A 对应多个 B"，多对多看"互相都是多个"<br>④ 联系本身也可能有属性（如"选修"联系有"成绩"）</div>`
      },
      {
        title: 'A2.2 E-R 转关系模式',
        html: `<h3>A2.2 E-R 图转关系模式</h3>
        <div class="formula">转换规则：
1. 每个实体 → 一个关系模式（实体名(属性1, 属性2, ...)）
2. 1:1 联系 → 合并到任意一端，在另一端主键作为外键
3. 1:n 联系 → 在 n 端加入 1 端的主键作为外键
4. m:n 联系 → 单独建一个关系模式，主键 = 双方主键组合
5. 联系有属性时，属性加入转换后的关系模式</div>
        <div class="callout tip"><div class="callout-title">💡 示例</div>"学生-课程"是 m:n 选修联系，成绩是联系属性：<br>学生(<strong>学号</strong>, 姓名, 年龄)<br>课程(<strong>课程号</strong>, 课程名, 学分)<br>选修(<strong>学号, 课程号</strong>, 成绩) ← 单独建表，主键是组合键</div>
        <h4>常见考点</h4>
        <ul>
          <li>指出关系模式的<strong>主键</strong>（能唯一标识元组的属性或属性组）</li>
          <li>指出<strong>外键</strong>（本关系中出现但属于其他关系主键的属性）</li>
          <li>判断关系模式属于第几范式，如不满足 3NF 如何进行模式分解</li>
          <li>SQL 填空：补全 SELECT 语句，常考 GROUP BY、HAVING、连接查询、子查询</li>
        </ul>`
      },
      {
        title: 'A2.3 SQL 填空套路与易失分点',
        html: `<h3>A2.3 SQL 填空套路与易失分点</h3>
        <h4>填空题套路（真题原型）</h4>
        <ul>
          <li>聚合+别名：<code>SELECT AVG(工资) AS 平均工资, MAX(工资) - MIN(工资) AS 差值</code>——注意是 <strong>列表达式 AS 别名</strong>，不是别名 AS 表达式</li>
          <li>多表连接条件：<code>WHERE Students.身份证号 = Teachers.身份证号 AND Students.类别='研究生'</code>——连接条件与筛选条件用 <strong>AND</strong> 连接（OR 是高频错项）</li>
          <li>集合查询：<code>(子查询1) INTERSECT (子查询2)</code> 求交集；UNION 并、EXCEPT 差</li>
          <li>字符串值必须带引号：<code>性别='女'</code>，数字不用：<code>工资>=3500</code>（引号缺失是高频错项）</li>
        </ul>
        <h4>易失分点</h4>
        <ul>
          <li><strong>弱实体</strong>：依赖其他实体存在（如"家属"依赖"职工"），转换时把所有者实体的主键并入弱实体的关系模式作为主键的一部分</li>
          <li>联系有属性时别忘写进转换后的关系模式（m:n 联系表尤其常见）</li>
          <li>主属性 = 出现在<strong>任何</strong>候选码中的属性，不是只指主码</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 2020 真题风格</div>"查询既是女教师又是研究生且工资≥3500 的人"→ 用 INTERSECT 交两个子查询；"在读研究生的教师平均工资"→ AVG(工资) AS 别名 + 连接条件 AND 类别='研究生'。</div>`
      }
    ],
    quiz: [
      { q: 'E-R 图中 m:n 联系转换为关系模式时，新关系模式的主键是（ ）。', options: ['任一端实体的主键', '两端实体主键的组合', '新建一个自增编号', '联系的属性'], answer: 1, explain: 'm:n 联系单独转换为关系模式，主键是两端实体主键的组合（联合主键）。' },
      { q: '关系模式"选修(学号, 课程号, 成绩)"中，外键是（ ）。', options: ['学号', '课程号', '成绩', '学号和课程号'], answer: 3, explain: '学号引用学生表主键，课程号引用课程表主键，两者都是外键；同时组合起来也是本关系的主键。' }
    ]
  },

  {
    id: 'a3', title: '试题三 · UML 建模', icon: '📐', score: 15, level: '必答',
    desc: '补类图、用例图、活动图、状态图——下午第三题，考读图能力。',
    sections: [
      {
        title: 'A3.1 常见 UML 图补题要点',
        html: `<h3>A3.1 常见 UML 图补题要点</h3>
        <h4>用例图</h4>
        <ul>
          <li><strong>参与者（Actor）</strong>：小人图标，是系统外部角色</li>
          <li><strong>用例</strong>：椭圆，表示系统功能</li>
          <li><strong>include（包含）</strong>：虚线箭头指向被包含的用例，表示必然调用（如"登录"被多个用例包含）</li>
          <li><strong>extend（扩展）</strong>：虚线箭头指向基础用例，表示可选/条件触发</li>
          <li><strong>泛化</strong>：实线空心三角，表示继承关系</li>
        </ul>
        <h4>类图</h4>
        <ul>
          <li>类分三栏：类名、属性、方法</li>
          <li><code>+ </code>public，<code>- </code>private，<code># </code>protected</li>
          <li>多重度：<code>1</code>、<code>0..1</code>、<code>1..*</code>、<code>*</code></li>
          <li>聚合（空心菱形）vs 组合（实心菱形）：看部分是否能独立存在</li>
        </ul>
        <h4>序列图与通信图</h4>
        <ul>
          <li><strong>序列图（顺序图）</strong>：动态图，按<strong>时间顺序</strong>组织对象交互；主要考察填<strong>对象名</strong>（顶部实体）和<strong>消息名</strong>（箭头上）</li>
          <li><strong>通信图（协作图）</strong>：序列图的另一种表示，<strong>不强调时间顺序</strong>、强调对象间通信，与序列图统称<strong>交互图</strong>；考察填对象名/消息</li>
        </ul>
        <h4>活动图与状态图</h4>
        <ul>
          <li>活动图：描述流程，有起点（实心圆）、终点（同心圆）、判断（菱形）、<strong>分岔/汇合</strong>（<strong>水平粗线</strong>，表示并发）</li>
          <li>状态图：<strong>方框 = 状态</strong>、箭头 = 触发事件[监护条件]/动作、实心圆点 = 起点/终点；考察填<strong>状态名</strong>和<strong>转换条件</strong></li>
        </ul>
        <h4>多重度含义（考填多重度）</h4>
        <div class="formula">1：一个对象对应另一个集合中 1 个对象
0..*：对应 0 个或多个　　1..*：对应 1 个或多个　　*：对应多个</div>
        <div class="callout tip"><div class="callout-title">💡 关系强弱与符号</div>依赖最弱（虚线箭头）&lt; 关联 &lt; 聚合（空心菱形）&lt; 组合（实心菱形）&lt; 泛化（空心三角）。<strong>菱形一端为整体</strong>。include vs extend 关键看"是否必须"：必须走 = 包含，有条件才走 = 扩展。</div>
        <div class="callout exam"><div class="callout-title">🎯 答题技巧</div>补图题一定<strong>结合说明文字</strong>。文字中出现的名词往往是类/对象/状态，动词往往是方法/用例/转换事件。看图上已有的命名规律保持一致。</div>`
      }
    ],
    quiz: [
      { q: 'UML 用例图中，表示"必然调用"的关系是（ ）。', options: ['extend', 'include', '依赖', '泛化'], answer: 1, explain: 'include（包含）表示基础用例必然调用被包含用例；extend 表示可选的扩展。' },
      { q: '类图中，"组合"关系用（ ）表示。', options: ['空心菱形', '实心菱形', '空心三角', '虚线箭头'], answer: 1, explain: '组合（强整体-部分）用实心菱形；聚合（弱）用空心菱形。' }
    ]
  },

  {
    id: 'a4', title: '试题四 · C 语言算法', icon: '🧮', score: 15, level: '必答',
    desc: '算法填空，考链表、树、查找排序和算法策略——算法题是下午最大拉分点。',
    sections: [
      {
        title: 'A4.1 常见算法模板',
        html: `<h3>A4.1 常见算法模板</h3>
        <h4>链表操作</h4>
        <div class="code">typedef struct Node {
    int data;
    struct Node *next;
} Node, *LinkList;

// 头插法建立链表
void CreateList(LinkList *L, int n) {
    *L = (LinkList)malloc(sizeof(Node));
    (*L)->next = NULL;
    for (int i = 0; i < n; i++) {
        Node *s = (Node*)malloc(sizeof(Node));
        scanf("%d", &s->data);
        s->next = (*L)->next;   // 关键：新结点指向原第一个
        (*L)->next = s;         // 头结点指向新结点
    }
}</div>
        <h4>递归与分治</h4>
        <ul>
          <li>递归要有<strong>终止条件</strong>和<strong>递归式</strong></li>
          <li>二分查找递归：<code>search(a, low, high, key)</code>，中点 <code>mid = (low+high)/2</code></li>
        </ul>
        <h4>动态规划（背包问题）</h4>
        <div class="code">// 0-1 背包：dp[i][w] 表示前 i 件物品在容量 w 下的最大价值
for (int i = 1; i <= n; i++)
    for (int w = W; w >= weight[i]; w--)   // 逆序，保证每件物品只用一次
        dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);</div>
        <div class="callout exam"><div class="callout-title">🎯 填空技巧</div>① 先看循环边界（i 从几开始、到几结束）<br>② 看数组下标越界问题<br>③ 看指针移动（p = p->next）<br>④ 时间复杂度常与循环层数相关<br>⑤ 空格处的代码往往就是"赋值 + 指针/下标更新"的组合</div>`
      },
      {
        title: 'A4.2 算法策略速记',
        html: `<h3>A4.2 算法策略速记</h3>
        <table>
          <tr><th>策略</th><th>特征</th><th>典型应用</th></tr>
          <tr><td>分治法</td><td>分解→求解→合并，子问题独立，递归</td><td>快排、归并、二分查找（"分组解决都是分治"）</td></tr>
          <tr><td>贪心法</td><td>每步局部最优，<strong>整体不一定最优</strong>、速度快</td><td>部分背包、最小生成树</td></tr>
          <tr><td>动态规划</td><td>子问题<strong>不独立</strong>、记录子问题解、填表，每步最优保证全局最优</td><td>0-1 背包、最长公共子序列</td></tr>
          <tr><td>回溯法</td><td>深度优先试探+回退，"通用解题法"</td><td>八皇后、迷宫、组合排列</td></tr>
        </table>
        <div class="formula">时间复杂度从小到大：O(1) &lt; O(log₂n) &lt; O(n) &lt; O(n log₂n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ)</div>
        <div class="callout exam"><div class="callout-title">🎯 真题作答顺序策略（三色笔记总结）</div>① <strong>特殊值计算题先做</strong>（按算法原理直接推导，不需读懂代码）；② <strong>算法策略+时间复杂度题先做</strong>（看关键词辨策略：分组=分治、局部最优=贪心、整体最优=动态规划、迷宫=回溯；复杂度看循环层数，二分必含 log）；③ <strong>代码填空最后做</strong>（但近年答案常能在代码别处"找到原型"，分治类尤其如此）。遇到原理特别复杂的算法题可战略性放弃问题 3。</div>`
      }
    ],
    quiz: [
      { q: '在单链表头插法建立链表时，新结点 s 插入后应执行（ ）。', options: ['L->next = s; s->next = L->next;', 's->next = L->next; L->next = s;', 's->next = L; L = s;', 'L->next = s;'], answer: 1, explain: '必须先让 s->next 指向原来的第一个结点，再让 L->next 指向 s，顺序反了会丢失链表。' },
      { q: '0-1 背包问题通常采用（ ）算法策略。', options: ['贪心法', '分治法', '动态规划', '回溯法'], answer: 2, explain: '0-1 背包是典型的动态规划问题，用 dp 数组记录子问题最优解。' }
    ]
  },

  {
    id: 'a5', title: '试题五 · Java 程序设计（选答）', icon: '☕', score: 15, level: '二选一',
    desc: 'Java 语法填空 + 设计模式应用，与 C++ 题二选一，建议选自己更熟的语言。',
    sections: [
      {
        title: 'A5.1 Java 语法要点',
        html: `<h3>A5.1 Java 语法要点</h3>
        <h4>类与继承</h4>
        <div class="code">interface Shape {
    double area();          // 接口方法默认是 public abstract
}

class Circle implements Shape {
    private double r;
    public Circle(double r) { this.r = r; }
    @Override
    public double area() { return Math.PI * r * r; }
}</div>
        <ul>
          <li><code>extends</code> 继承类，<code>implements</code> 实现接口</li>
          <li><code>this</code> 指向当前对象，<code>super</code> 指向父类</li>
          <li>抽象类用 <code>abstract</code>，不能实例化</li>
          <li>重载（Overload）vs 重写（Override，加 @Override）</li>
        </ul>
        <div class="callout warn"><div class="callout-title">⚠️ 抽象类 vs 接口（真题最爱辨析）</div>① 抽象类中<strong>可以有普通方法（有函数体）+ 抽象方法（无函数体，加 abstract）</strong>；接口中的方法<strong>默认全是抽象方法，无需再加任何关键字</strong>。<br>② 子类继承抽象类用 <strong>extends</strong>，实现接口用 <strong>implements</strong>。<br>③ 参数名与成员变量重名时用 <code>this.name = name</code>——填空高频。<br>④ 定义了类的对象必须先 <code>new</code> 初始化；<strong>题目给的类图很重要</strong>，类间关系和方法名都从图里找。</div>
        <h4>集合框架</h4>
        <ul>
          <li><strong>List</strong>：有序可重复（ArrayList 基于数组，LinkedList 基于链表）</li>
          <li><strong>Set</strong>：无序不重复（HashSet、TreeSet）</li>
          <li><strong>Map</strong>：键值对（HashMap、TreeMap）</li>
        </ul>`
      },
      {
        title: 'A5.2 设计模式代码模板',
        html: `<h3>A5.2 设计模式代码模板</h3>
        <h4>单例模式</h4>
        <div class="code">public class Singleton {
    private static Singleton instance = null;   // 私有静态实例
    private Singleton() {}                        // 私有构造
    public static Singleton getInstance() {
        if (instance == null) {
            instance = new Singleton();
        }
        return instance;
    }
}</div>
        <h4>观察者模式</h4>
        <div class="code">interface Observer { void update(String msg); }
class Subject {
    private List<Observer> observers = new ArrayList<>();
    public void attach(Observer o) { observers.add(o); }
    public void notifyAll(String msg) {
        for (Observer o : observers) o.update(msg);
    }
}</div>
        <div class="callout exam"><div class="callout-title">🎯 下午 Java 题套路</div>通常给出一个设计模式的类图 + 不完整代码，要求补充类声明（extends/implements）、成员变量、方法体。重点准备：<strong>单例、工厂、观察者、适配器、策略</strong>模式的 Java 实现。</div>`
      }
    ],
    quiz: [
      { q: 'Java 中实现接口使用的关键字是（ ）。', options: ['extends', 'implements', 'interface', 'abstract'], answer: 1, explain: 'implements 用于实现接口；extends 用于继承类或接口。' },
      { q: '单例模式中，构造函数通常应声明为（ ）。', options: ['public', 'protected', 'private', 'static'], answer: 2, explain: '单例模式构造函数私有化，防止外部直接 new 创建实例。' }
    ]
  },

  {
    id: 'a6', title: '试题六 · C++ 程序设计（选答）', icon: '➕', score: 15, level: '二选一',
    desc: 'C++ 语法填空 + 设计模式，与 Java 题二选一。',
    sections: [
      {
        title: 'A6.1 C++ 核心语法',
        html: `<h3>A6.1 C++ 核心语法</h3>
        <h4>类与继承</h4>
        <div class="code">class Shape {
public:
    virtual double area() = 0;      // 纯虚函数，抽象类
    virtual ~Shape() {}             // 虚析构函数
};

class Circle : public Shape {
private:
    double r;
public:
    Circle(double r) : r(r) {}
    double area() override { return 3.14 * r * r; }
};</div>
        <ul>
          <li><strong>封装</strong>：public / protected / private 三种访问权限</li>
          <li><strong>继承</strong>：<code>class B : public A</code></li>
          <li><strong>多态</strong>：虚函数 <code>virtual</code> + 重写，通过基类指针调用派生类方法</li>
          <li><strong>纯虚函数</strong>：<code>virtual 返回类型 函数名() = 0;</code>，含纯虚函数的类是抽象类</li>
        </ul>
        <h4>模板与 STL</h4>
        <div class="code">template <typename T>
T max(T a, T b) { return a > b ? a : b; }

vector<int> v;
v.push_back(10);
sort(v.begin(), v.end());</div>`
      },
      {
        title: 'A6.2 设计模式 C++ 实现',
        html: `<h3>A6.2 设计模式 C++ 实现</h3>
        <h4>单例模式</h4>
        <div class="code">class Singleton {
private:
    static Singleton* instance;
    Singleton() {}                  // 私有构造
public:
    static Singleton* getInstance() {
        if (instance == nullptr)
            instance = new Singleton();
        return instance;
    }
};
Singleton* Singleton::instance = nullptr;</div>
        <div class="callout exam"><div class="callout-title">🎯 备考建议</div>下午第 5/6 题选 Java 还是 C++，取决于你更熟悉哪门语言。两题难度相当，都考设计模式 + 语法填空。建议选定一门后重点练近 5 年真题的对应题目，形成手感。</div>`
      }
    ],
    quiz: [
      { q: 'C++ 中，声明纯虚函数的语法是（ ）。', options: ['virtual void f();', 'virtual void f() = 0;', 'void f() override;', 'abstract void f();'], answer: 1, explain: '纯虚函数声明方式：virtual 返回类型 函数名(参数) = 0;，含纯虚函数的类是抽象类。' },
      { q: 'C++ 中实现运行时多态的关键是（ ）。', options: ['函数重载', '虚函数', '模板', '内联函数'], answer: 1, explain: '虚函数配合基类指针/引用实现运行时多态（动态绑定）。' }
    ]
  }
];
