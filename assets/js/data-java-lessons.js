/* ===== Java 基础分支 · 应试向课程数据 =====
 * 目标：读懂下午卷试题六（Java 设计模式填空），并为后续开发打底。
 * 复用课堂讲义的渲染结构（四层讲解 + 重点 + 随堂题），
 * 额外字段：part 课程分组（1 基础语法 / 2 面向对象 / 3 应试实战）。
 * 注意：代码块用 .codeblock 样式，泛型尖括号必须写 &lt; &gt;。
 */

const JAVA_LESSONS = [
  {
    id: 'J01',
    no: 1,
    date: '2026-12-04',
    part: 1,
    moduleId: 'm9',
    title: 'Java 程序的骨架：从 HelloWorld 看懂一切',
    concept: 'Java 的一切代码都住在类里——先认骨架，再看血肉。',
    star: 2,
    intuition: {
      lead: '每个 Java 文件都是一间"教室"',
      text: 'Java 规定：<strong>所有代码必须写在类（class）里面</strong>，就像所有学生必须在教室里上课。文件名叫 <code>Student.java</code>，里面就必须有一个 <code>class Student</code>——文件名和公开类名必须一致。程序从 <code>main</code> 方法开始跑，它是教室里的"讲台"，JVM 只认这个入口。',
      why: '为什么这么设计：Java 是纯面向对象语言，连程序入口都不允许游离在类外，这保证了"万物皆对象"的纪律，也让代码天然按类组织、便于管理。'
    },
    principle: `
      <p>一段最小的 Java 程序，五脏俱全：</p>
      <div class="codeblock">public class Hello {                    // 公开类，文件名必须是 Hello.java
    public static void main(String[] args) {   // 程序入口，签名固定
        System.out.println("Hello, 软考!");     // 打印一行，相当于 C 的 printf
    }
}</div>
      <p>运行流程与其他语言的差异：</p>
      <table class="lesson-table">
        <tr><th>环节</th><th>Java</th><th>C 语言</th></tr>
        <tr><td>编译产物</td><td>.class <strong>字节码</strong>（不是机器码）</td><td>.exe / 机器码</td></tr>
        <tr><td>运行方式</td><td>JVM（Java 虚拟机）解释执行字节码</td><td>操作系统直接执行</td></tr>
        <tr><td>跨平台</td><td class="hl good">一次编译，到处运行</td><td>各平台分别编译</td></tr>
        <tr><td>入口签名</td><td colspan="2">都是 <code>main</code>，但 Java 的签名<strong>固定</strong>为 <code>public static void main(String[] args)</code></td></tr>
      </table>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">记法：<strong>源码 → javac 编译 → 字节码 → JVM 运行</strong>。"跨平台"靠的不是源码，而是各平台都装了对应版本的 JVM。</p>`,
    exam: {
      rule: '试题六不考运行原理，但<strong>类文件同名规则</strong>和<strong>main 签名固定</strong>决定了你看代码的第一眼：见到 <code>public class X</code> 就知道整段代码的结构边界。上午卷偶尔考"Java 跨平台靠 JVM/字节码"这一句。',
      freq: '上午偶尔 1 题（跨平台机制）；试题六的背景知识。',
      anchor: '自编讲义（教材标准结论：字节码 + JVM 实现跨平台是 Java 的定义性特征）。'
    },
    traps: [
      'Java 是<strong>编译 + 解释</strong>混合：先编译成字节码，再由 JVM 解释/即时编译执行。说"Java 是纯解释型"或"纯编译型"都不准确。',
      '一个 .java 文件可以有多个类，但<strong>只能有一个 public 类</strong>，且文件名必须与这个 public 类同名。',
      'main 的 <code>String[] args</code> 不能省略写成 <code>String args</code>——参数必须是字符串数组。'
    ],
    keyPoints: [
      { level: '掌握', text: '所有代码都在类中；文件名与 public 类名一致' },
      { level: '必考', text: 'main 签名固定：public static void main(String[] args)' },
      { level: '高频', text: '源码 → 字节码 → JVM，跨平台的本质是 JVM 各平台都有' }
    ],
    quiz: {
      q: 'Java 实现跨平台"一次编译，到处运行"的关键机制是（ ）。',
      options: ['源码直接在各平台运行', '编译成字节码，由各平台的 JVM 执行', '编译成机器码后自动适配', '使用解释器逐行翻译源码'],
      answer: 1,
      explain: 'javac 把源码编译成 .class 字节码（与平台无关），各平台安装对应版本的 JVM 来执行字节码。选 B。（自编，教材标准结论）',
      type: '单选 · 运行机制'
    },
    takeaways: [
      'Java 万物皆在类中，文件名跟 public 类名走。',
      'main 签名背死：public static void main(String[] args)。',
      '跨平台 = 字节码 + 各平台的 JVM。'
    ]
  },

  {
    id: 'J02',
    no: 2,
    date: '2026-12-04',
    part: 2,
    moduleId: 'm9',
    title: '类与对象：字段、方法、构造器',
    concept: '类是图纸，对象是照着图纸盖出来的房子——new 一次，盖一间。',
    star: 3,
    intuition: {
      lead: '图纸 vs 房子',
      text: '<strong>类（class）是图纸</strong>：规定房子有几个房间（字段）、能做什么事（方法）。<strong>对象是房子</strong>：用 <code>new</code> 关键字照图纸盖出来，盖多少间互不干扰。<code>this</code> 就是房子里的"我家"两个字——区分"我家的门"和"别人家的门"。',
      why: '为什么发明它：把<strong>数据（字段）</strong>和<strong>操作数据的代码（方法）</strong>捆在一起，才有了"封装"。C 语言的 struct 只能装数据，装不了行为。'
    },
    principle: `
      <p>类的完整写法与对象的创建：</p>
      <div class="codeblock">public class Student {
    private String name;              // 字段（成员变量），private = 外部不能直接碰
    private int score;

    public Student(String name) {     // 构造器：名字 = 类名，没有返回类型
        this.name = name;             // this.name 是字段，name 是参数——用 this 区分
        this.score = 0;
    }

    public void study(int delta) {    // 方法（成员函数）
        this.score += delta;
    }

    public int getScore() {           // getter：外部想读分数，只能走这个公开方法
        return this.score;
    }
}

// 使用：new 一次 = 创建一个对象
Student a = new Student("小明");
a.study(10);
System.out.println(a.getScore());     // 10</div>
      <table class="lesson-table">
        <tr><th>概念</th><th>Java 写法</th><th>对应软考概念（m9）</th></tr>
        <tr><td>字段</td><td>类里声明的变量</td><td>属性（attribute）</td></tr>
        <tr><td>方法</td><td>类里定义的函数</td><td>操作（operation）</td></tr>
        <tr><td>构造器</td><td>与类同名、无返回类型</td><td>对象创建时的初始化</td></tr>
        <tr><td>访问控制</td><td>private / 默认 / protected / public</td><td>封装（信息隐蔽）</td></tr>
      </table>`,
    exam: {
      rule: '试题六代码里最常出现的填空点：<strong>构造器</strong>（补类名或补 <code>this.x = x;</code>）和<strong> private 字段 + public 方法</strong>的封装结构。看到"字段全 private、方法全 public"就该想到考封装。',
      freq: '试题六每题都是这个骨架；上午卷考封装概念约 1 分。',
      anchor: '自编讲义（教材标准结论，与 m9 封装/类与对象知识点对应）。'
    },
    traps: [
      '构造器<strong>没有返回类型</strong>（连 void 都不写）——写了返回类型就不是构造器，而是普通方法。',
      '<code>this.name = name</code> 里两个 name 不是笔误：左边是字段、右边是参数，靠 this 区分。没有 this 就是自己赋给自己（参数自赋值），字段永远拿不到值。',
      'private 不是"绝对不可访问"，而是"类外不可直接访问"——同类的其他对象之间可以互相访问 private 字段。'
    ],
    keyPoints: [
      { level: '必考', text: '构造器与类同名、无返回类型；new 创建对象' },
      { level: '高频', text: 'this 用于区分同名字段与参数' },
      { level: '必考', text: 'private 字段 + public 方法 = 封装的 Java 标准写法' }
    ],
    quiz: {
      q: `观察以下代码，第 3 行的错误是（ ）。<div class="codeblock">1  public class Dog {
2      private String name;
3      public void Dog(String name) { this.name = name; }
4  }</div>`,
      options: ['缺少返回类型，但这里是构造器所以正确', '带了 void 返回类型，它不再是构造器，而是普通方法', 'this 用法错误', 'private 字段不能在方法里赋值'],
      answer: 1,
      explain: '构造器不能写任何返回类型（包括 void）。写了 void 后它变成名为 Dog 的普通方法，不再是构造器——new Dog("旺财") 时字段不会被赋值。选 B。（自编，经典易错点）',
      type: '单选 · 构造器辨析'
    },
    takeaways: [
      '类是图纸、对象是房子，new 一次盖一间。',
      '构造器三特征：与类同名、无返回类型、创建对象时自动调用。',
      'private 藏数据、public 给接口，这就是封装的落地写法。'
    ]
  },

  {
    id: 'J03',
    no: 3,
    date: '2026-12-04',
    part: 2,
    moduleId: 'm9',
    title: '继承：extends、super 与方法重写',
    concept: '子类免费拿到父类的一切，再挑不合适的改掉——复用靠继承，改造靠重写。',
    star: 3,
    intuition: {
      lead: '子女继承家产，但可以改行',
      text: '<code>class Dog extends Animal</code> 意思是：狗<strong>自动拥有</strong>动物的全部字段和方法（继承家产），不用的方法可以<strong>重新实现</strong>（改行，叫重写 override）。<code>super</code> 是"找我爸"——调父类的构造器或父类版本的方法。',
      why: '为什么发明它：多个类有共同部分时，抽出来放父类，子类只写差异——这就是<strong>泛化/特化</strong>关系，UML 类图里的空心三角箭头就是它。'
    },
    principle: `
      <div class="codeblock">public class Animal {
    protected String name;                  // protected：子类可以访问
    public Animal(String name) {
        this.name = name;
    }
    public void speak() {
        System.out.println("动物叫");
    }
}

public class Dog extends Animal {           // extends = 继承，Java 只能单继承
    public Dog(String name) {
        super(name);                        // super(...) 必须是构造器第一行
    }
    @Override                               // 注解：标记"我在重写父类方法"（可省略但强烈建议）
    public void speak() {
        System.out.println("汪汪");         // 重写：同签名、覆盖父类实现
    }
    public void fetch() {                   // 子类新增行为
        System.out.println("捡球");
    }
}</div>
      <table class="lesson-table">
        <tr><th>规则</th><th>说明</th></tr>
        <tr><td>单继承</td><td>一个类只能 <code>extends</code> <strong>一个</strong>父类（C++ 支持多继承，Java 不支持，用接口补足）</td></tr>
        <tr><td>构造顺序</td><td>先跑父类构造器（<code>super(...)</code>），再跑子类构造器</td></tr>
        <tr><td>重写条件</td><td>方法名、参数、返回类型都相同；访问权限只能<strong>放宽不能收紧</strong></td></tr>
        <tr><td>访问范围</td><td>子类能看到父类的 protected / public 成员，看不到 private</td></tr>
      </table>`,
    exam: {
      rule: '试题六高频填空：<strong>extends 类名</strong>（认出泛化关系）、<strong>super(...)</strong>（子类构造器第一行）、<strong>重写方法的返回类型/参数</strong>。上午卷考"Java 单继承"和"重写的条件"。',
      freq: '上午约 1 题；试题六几乎每题都涉及 extends 或 super。',
      anchor: '自编讲义（教材标准结论，对应 m9 继承与 UML 泛化关系）。'
    },
    traps: [
      'Java <strong>不支持多继承</strong>（一个类一个 extends），但一个接口可以继承多个接口、一个类可以实现多个接口——别混。',
      '<code>super(...)</code> 若不显式写，编译器自动补一个无参的 <code>super()</code>；如果父类只有带参构造器而子类没显式调 super，<strong>编译报错</strong>。',
      '方法名相同但参数不同，那不是重写，是<strong>重载</strong>——重载发生在同一个类里或继承体系中，是两个不同的机制（下一课细讲）。'
    ],
    keyPoints: [
      { level: '必考', text: 'extends 单继承；子类构造器先调 super(...)' },
      { level: '高频', text: '重写 = 同签名覆盖父类方法；权限只能放宽' },
      { level: '掌握', text: 'UML 泛化（空心三角）= Java 的 extends' }
    ],
    quiz: {
      q: '关于 Java 继承，下列说法正确的是（ ）。',
      options: ['一个类可以同时继承两个类', '子类构造器中 super(...) 必须写在第一行', '子类重写方法时可以把 public 改成 private', 'private 成员会被子类继承且可直接访问'],
      answer: 1,
      explain: 'B 正确：super(...) 必须是子类构造器的第一条语句。A 错——Java 单继承；C 错——重写只能放宽权限不能收紧；D 错——private 成员虽然存在于子类对象中（由父类构造），但子类代码不能直接访问。选 B。（自编，教材标准结论）',
      type: '单选 · 继承规则'
    },
    takeaways: [
      'extends 单继承，super(...) 占构造器第一行。',
      '重写覆盖父类实现，权限只能放宽。',
      'UML 空心三角箭头 = Java 的 extends。'
    ]
  },

  {
    id: 'J04',
    no: 4,
    date: '2026-12-04',
    part: 2,
    moduleId: 'm9',
    title: '接口与抽象类：试题六最常挖的坑',
    concept: '接口是"纯合同"，抽象类是"半成品"——认出这两个词，试题六成功一半。',
    star: 3,
    intuition: {
      lead: '合同 vs 半成品',
      text: '<strong>接口（interface）是一份纯合同</strong>：只规定"你必须会做什么"，不提供任何实现（Java 8 前）。<strong>抽象类（abstract class）是半成品</strong>：一部分方法写好了，留几个 abstract 的空着，让子类补齐。一个类可以<strong>签多份合同</strong>（实现多个接口），但<strong>只能有一个亲爹</strong>（单继承）。',
      why: '为什么发明它：面向对象要"面向接口编程"——调用方只依赖合同（接口），不依赖具体实现，换实现不用改调用代码。这就是设计模式里大量出现 interface 的原因。'
    },
    principle: `
      <div class="codeblock">// 接口：纯合同
public interface Flyable {
    void fly();                            // 抽象方法：没有方法体
}

// 抽象类：半成品
public abstract class Bird {               // abstract 类，不能直接 new
    protected String name;
    public Bird(String name) { this.name = name; }
    public abstract void sing();           // 抽象方法：留给子类补
    public void eat() {                    // 具体方法：子类直接继承用
        System.out.println("吃虫子");
    }
}

// 具体类：extends 一个抽象类 + implements 多个接口
public class Swan extends Bird implements Flyable {
    public Swan(String name) { super(name); }
    @Override public void sing() { System.out.println("嘎嘎"); }   // 补齐抽象方法
    @Override public void fly()  { System.out.println("天鹅飞"); } // 实现接口方法
}</div>
      <table class="lesson-table">
        <tr><th>对比维度</th><th>抽象类</th><th>接口</th></tr>
        <tr><td>关键字</td><td>abstract class / extends</td><td>interface / implements</td></tr>
        <tr><td>能否有实现代码</td><td class="hl good">可以（具体方法）</td><td>Java 8 前不能；8 之后允许 default 方法</td></tr>
        <tr><td>能否有构造器</td><td class="hl good">有（供子类 super 调用）</td><td>没有</td></tr>
        <tr><td>成员变量</td><td>任意</td><td>只能常量（public static final）</td></tr>
        <tr><td>数量限制</td><td>单继承（一个）</td><td>可实现多个</td></tr>
        <tr><td>语义</td><td>"是什么"（is-a，共享代码）</td><td>"能做什么"（can-do，能力合同）</td></tr>
      </table>`,
    exam: {
      rule: '试题六最经典填空三连：<strong>implements 接口名</strong>、<strong>abstract 方法补空</strong>（抽象方法没有方法体、直接分号结尾）、<strong>@Override 实现方法</strong>。看到类图里 <code>&lt;&lt;interface&gt;&gt;</code> 构造型，Java 代码里必然对应 interface。',
      freq: '试题六高频；上午卷考"接口与抽象类区别"约 1 题。',
      anchor: '自编讲义（教材标准结论；接口 default 方法为 Java 8 引入，现行软考教材已收录该口径）。'
    },
    traps: [
      '抽象类<strong>不能 new</strong>，但<strong>可以有构造器</strong>——构造器是给子类 super(...) 用的，两者不矛盾。',
      '抽象方法<strong>没有大括号</strong>：<code>abstract void sing();</code> 直接分号结尾。写成 <code>abstract void sing() {}</code> 反而编译错（有方法体就不能 abstract）。',
      '接口里的字段自动是 <code>public static final</code> 常量；Java 8 之前接口方法自动 public abstract。老教材说"接口完全无实现"，Java 8+ 有 default 方法——考试若出现按"接口可以有 default 方法"的新口径判断。'
    ],
    keyPoints: [
      { level: '必考', text: 'implements 接口；一个类可实现多个接口' },
      { level: '必考', text: '抽象方法无方法体、分号结尾；抽象类不能 new 但有构造器' },
      { level: '高频', text: 'UML 的 <<interface>> 对应 Java interface' }
    ],
    quiz: {
      q: '以下哪个声明是合法的抽象方法？（ ）',
      options: ['abstract void sing() { }', 'void abstract sing();', 'abstract void sing();', 'abstract void sing() { System.out.print("s"); }'],
      answer: 2,
      explain: '抽象方法 = abstract 修饰 + 无方法体 + 分号结尾。A、D 带了方法体（有实现就不能 abstract）；B 修饰符顺序错，应为 void 前置 abstract。选 C。（自编，试题六常见填空原形）',
      type: '单选 · 抽象方法语法'
    },
    takeaways: [
      '接口是纯合同（能做什么），抽象类是半成品（是什么）。',
      '单继承、多实现——Java 用接口绕开多继承难题。',
      '抽象方法没有大括号，分号直接收尾。'
    ]
  },

  {
    id: 'J05',
    no: 5,
    date: '2026-12-04',
    part: 2,
    moduleId: 'm9',
    title: '多态：同一句话，不同的反应',
    concept: '父类引用指向子类对象，调用的是子类版本的方法——这就是动态绑定。',
    star: 3,
    intuition: {
      lead: '一声"吃饭"，猫狗反应不同',
      text: '<code>Animal a = new Dog();</code>——变量 a 的<strong>声明类型</strong>是 Animal（账面身份），<strong>实际对象</strong>是 Dog（真实身份）。调用 <code>a.speak()</code> 时，JVM 看的是真实身份，执行 Dog 的版本。<strong>同一句代码，喂不同的对象，得到不同的反应</strong>——这就是多态。',
      why: '为什么发明它：调用方写一句 <code>a.speak()</code> 就能应对所有动物，新增一种动物不用改调用代码。试题六里"父类引用 + 子类实现"的结构反复出现，本质都是它。'
    },
    principle: `
      <div class="codeblock">Animal a = new Dog();      // 向上转型：子类对象赋给父类引用，自动、安全
a.speak();                 // 输出"汪汪"——运行时绑定到 Dog 的版本（动态绑定）

// Dog 特有的方法，父类引用不能直接调：
// a.fetch();              // 编译错误！声明类型 Animal 没有 fetch

Dog d = (Dog) a;           // 向下转型：必须显式，且要真实身份匹配
d.fetch();                 // OK

if (a instanceof Dog) {    // 判断真实身份，向下转型前先问一句
    ((Dog) a).fetch();
}</div>
      <table class="lesson-table">
        <tr><th>对比</th><th>重载 Overload</th><th>重写 Override</th></tr>
        <tr><td>发生位置</td><td>同一个类（或继承体系）中</td><td>子类覆盖父类方法</td></tr>
        <tr><td>参数列表</td><td class="hl bad">必须不同</td><td class="hl good">必须相同</td></tr>
        <tr><td>绑定时机</td><td>编译期（静态绑定）</td><td>运行期（<strong>动态绑定</strong>）</td></tr>
        <tr><td>多态关系</td><td>与多态无关</td><td>多态的实现基础</td></tr>
      </table>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">记法：<strong>重载看参数，重写看身份</strong>。编译器按"声明类型"检查方法存不存在，JVM 按"真实类型"决定执行哪个版本。</p>`,
    exam: {
      rule: '上午卷经典题："给出父类引用指向子类对象的代码，问输出什么"——按<strong>真实类型</strong>找方法版本。试题六填空常见：<strong>父类引用作为参数/字段类型</strong>（策略模式、观察者模式的骨架就靠它）。',
      freq: '上午约 1~2 题（多态 + 重载重写辨析）；试题六结构性知识。',
      anchor: '自编讲义（教材标准结论：动态绑定/晚绑定是多态的实现机制）。'
    },
    traps: [
      '能调用哪些方法由<strong>声明类型</strong>决定（编译期检查），实际执行谁的版本由<strong>真实类型</strong>决定（运行期绑定）——两个阶段看的东西不同，这是最大陷阱。',
      '重载是编译期决定调哪个，跟多态无关；把"重载实现了多态"当正确说法是错的。',
      '向上转型自动，向下转型必须显式强转；强转前用 <code>instanceof</code> 检查，否则类型不匹配会抛 ClassCastException。'
    ],
    keyPoints: [
      { level: '必考', text: '父类引用指子类对象，方法按真实类型执行（动态绑定）' },
      { level: '高频', text: '重载编译期看参数，重写运行期看身份' },
      { level: '掌握', text: 'instanceof 判真实身份，向下转型须显式' }
    ],
    quiz: {
      q: '有 Animal a = new Cat();，Animal 有 eat() 方法，Cat 重写了 eat() 且新增 catch() 方法。下列说法正确的是（ ）。',
      options: ['a.eat() 执行 Animal 的版本', 'a.catch() 可以直接调用', 'a.eat() 执行 Cat 的版本', 'a.catch() 编译和运行都正常'],
      answer: 2,
      explain: '动态绑定：eat() 按 a 的真实类型 Cat 执行 Cat 的版本（C 对，A 错）。catch() 不在声明类型 Animal 里，编译期就报错（B、D 错）——必须先向下转型。选 C。（自编，经典输出题模型）',
      type: '单选 · 动态绑定'
    },
    takeaways: [
      '编译看声明类型，运行看真实类型。',
      '重载看参数（编译期），重写看身份（运行期）。',
      '向下转型显式强转，先 instanceof 再转。'
    ]
  },

  {
    id: 'J06',
    no: 6,
    date: '2026-12-04',
    part: 2,
    moduleId: 'm9',
    title: '集合与泛型：试题六代码里的常客',
    concept: 'ArrayList 装"一串对象"，HashMap 装"键值对"——认出它们，读代码不卡壳。',
    star: 2,
    intuition: {
      lead: '智能收纳箱 vs 带标签的储物柜',
      text: '<strong>ArrayList</strong> 像<strong>会自动扩容的收纳箱</strong>：往里放对象，按顺序取，不用管容量（对比数组的定长）。<strong>HashMap</strong> 像<strong>带标签的储物柜</strong>：给一个键（标签）存东西，之后凭标签直接取。<strong>泛型 <code>&lt;String&gt;</code> 是箱子上贴的类型标签</strong>——规定只装这种类型，放错了编译期就报错。',
      why: '为什么发明它：数组定长、类型松散，实际开发需要能伸缩、类型安全的容器。集合框架 + 泛型让"装什么、怎么取"既灵活又安全。'
    },
    principle: `
      <div class="codeblock">import java.util.List;
import java.util.ArrayList;

List&lt;Observer&gt; observers = new ArrayList&lt;Observer&gt;();   // 泛型：只装 Observer 类型
observers.add(obsA);                       // 放入对象
for (Observer o : observers) {             // 增强 for：逐个取出
    o.update();                            // 典型的观察者遍历通知
}

import java.util.Map;
import java.util.HashMap;

Map&lt;String, Student&gt; room = new HashMap&lt;String, Student&gt;();
room.put("2025001", xiaoming);             // 键 → 值
Student s = room.get("2025001");           // 凭键取值</div>
      <table class="lesson-table">
        <tr><th>容器</th><th>用途</th><th>核心方法</th></tr>
        <tr><td>ArrayList</td><td>顺序集合（可重复）</td><td>add / remove / get / size</td></tr>
        <tr><td>HashMap</td><td>键值映射</td><td>put / get / containsKey</td></tr>
        <tr><td>泛型 &lt;T&gt;</td><td>约束元素类型</td><td>写在接口/类名后，编译期检查</td></tr>
        <tr><td>增强 for</td><td>遍历容器</td><td>for (类型 x : 容器) { … }</td></tr>
      </table>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">试题六视角：不需要会写容器算法，<strong>见到 <code>List&lt;XXX&gt;</code> 就知道是"装一批 XXX 的有序仓库"</strong>，配合增强 for 逐个处理——观察者、组合等模式的骨架就是这么写的。</p>`,
    exam: {
      rule: '试题六里出现 <code>List&lt;XXX&gt;</code> + 增强 for 遍历 + <code>o.方法()</code> 的组合，基本就是<strong>观察者模式的 notify 循环</strong>或<strong>组合模式的处理循环</strong>。填空常考 add 的对象类型或循环变量类型。',
      freq: '试题六结构性代码，不单独命题；上午卷集合概念偶尔出现。',
      anchor: '自编讲义（java.util 标准类库的公开定义，泛型为 Java 5 引入、现行教材口径）。'
    },
    traps: [
      '泛型尖括号里写的是<strong>类型</strong>，不是对象：<code>List&lt;Observer&gt;</code> 对，<code>List(observer)</code> 错。',
      '接口类型可以做泛型参数：<code>List&lt;Shape&gt;</code> 里实际装的可以是 Circle、Rect 等任何 Shape 子类对象——容器 + 多态的组合。',
      '增强 for 的循环变量类型必须与容器元素类型一致（或其父类），试题六常挖这个填空。'
    ],
    keyPoints: [
      { level: '高频', text: 'List 装有序序列，Map 装键值对；add/put 存，get 取' },
      { level: '掌握', text: '泛型 <T> 约束元素类型，编译期检查' },
      { level: '高频', text: '增强 for 遍历容器是设计模式骨架代码的标准件' }
    ],
    quiz: {
      q: 'List&lt;Shape&gt; list = new ArrayList&lt;Shape&gt;(); 其中 Circle extends Shape。以下哪句能通过编译？（ ）',
      options: ['list.add(new Object())', 'list.add(new Circle())', 'list.get(0).circleMethod()', 'list.add("circle")'],
      answer: 1,
      explain: '泛型约束元素必须是 Shape 或其子类，Circle 是 Shape 子类，B 正确。A、D 类型不符；C 中 get(0) 的声明类型是 Shape，没有 circleMethod（需强转）。选 B。（自编，容器+多态组合题）',
      type: '单选 · 泛型容器'
    },
    takeaways: [
      'ArrayList 装一串，HashMap 装键值，泛型管类型。',
      'List<子类> 可以装任何子类对象——容器与多态天然配合。',
      '增强 for + 容器 = 设计模式骨架代码的标准组合。'
    ]
  },

  {
    id: 'J07',
    no: 7,
    date: '2026-12-04',
    part: 3,
    moduleId: 'm9',
    title: '设计模式的 Java 代码指纹',
    concept: '每个模式在代码里都有固定的长相——背下指纹，看一眼就认出是哪个模式。',
    star: 3,
    intuition: {
      lead: '认脸不认名',
      text: '试题六的套路是<strong>给你一份去掉关键字的代码 + 类图，让你认出模式并填空</strong>。所以别背模式的文字定义，要背<strong>代码指纹</strong>：单例必有 <code>private</code> 构造器 + <code>static getInstance</code>；工厂必有"生产方法返回接口类型"；观察者必有 <code>List</code> 存观察者 + 遍历通知。',
      why: '为什么这样学：模式的定义在 m9 知识点页已讲透，这里补的是"定义 → 代码"的翻译层——试题六恰恰考这层。'
    },
    principle: `
      <p>五个高频模式的 Java 指纹（考频与 m9/a6 知识点页一致）：</p>
      <div class="codeblock">// ① 单例 Singleton：构造器私有 + 静态方法发对象
public class Singleton {
    private static Singleton instance = new Singleton();
    private Singleton() {}                          // 外部 new 不出来
    public static Singleton getInstance() {         // 全世界只有这一个入口
        return instance;
    }
}

// ② 工厂方法 Factory Method：生产方法返回接口类型
public interface Product { void use(); }
public abstract class Creator {
    public abstract Product createProduct();        // 填空热点：返回类型是接口
}

// ③ 策略 Strategy：字段是接口，随时换实现
public interface SortStrategy { void sort(int[] a); }
public class Context {
    private SortStrategy strategy;                  // 面向接口编程的典型字段
    public void setStrategy(SortStrategy s) { this.strategy = s; }
    public void doSort(int[] a) { strategy.sort(a); }
}

// ④ 观察者 Observer：容器 + 注册 + 遍历通知
public interface Observer { void update(String msg); }
public class Subject {
    private List&lt;Observer&gt; observers = new ArrayList&lt;Observer&gt;();
    public void attach(Observer o) { observers.add(o); }     // 注册
    public void notifyAll(String msg) {
        for (Observer o : observers) o.update(msg);          // 遍历通知
    }
}

// ⑤ 装饰器 Decorator：实现同一接口 + 持有同接口的引用
public interface Coffee { double cost(); }
public class Milk implements Coffee {
    private Coffee inner;                           // 包着另一杯咖啡
    public Milk(Coffee c) { this.inner = c; }
    public double cost() { return inner.cost() + 2; }  // 加价装饰
}</div>
      <table class="lesson-table">
        <tr><th>看到这些特征</th><th>认出的模式</th></tr>
        <tr><td>private 构造器 + static getInstance()</td><td>单例</td></tr>
        <tr><td>方法返回接口类型 + 子类决定 new 谁</td><td>工厂方法</td></tr>
        <tr><td>接口字段 + setter 换实现</td><td>策略</td></tr>
        <tr><td>List 存接口对象 + attach + 遍历 update</td><td>观察者</td></tr>
        <tr><td>实现同一接口且构造器收同类型参数</td><td>装饰器</td></tr>
      </table>`,
    exam: {
      rule: '试题六固定流程：<strong>① 看类图定关系（implements=实现、extends=泛化、字段=关联）→ ② 对指纹认模式 → ③ 按模式填空</strong>。空位 90% 落在：接口名、方法返回类型、容器元素类型、super 调用、构造器参数。',
      freq: '试题六必考（与 C 算法题二选一）；上午卷设计模式概念约 2~3 分。',
      anchor: '自编讲义（GoF 23 模式的标准 Java 实现，与 m9 设计模式知识点、a6 案例题页对应）。'
    },
    traps: [
      '单例的构造器必须是 <code>private</code>——填 public 就答错了；getInstance 必须 <code>static</code>，因为调用时还没有对象。',
      '装饰器与代理长得像：装饰器的构造器参数是<strong>同接口</strong>（为了层层包装加功能），代理通常由工厂/系统创建并控制访问。考试按"构造器收同类型参数"认装饰器。',
      '观察者的通知方法名不一定是 update，题目可能改成 response/notify 等——认结构（容器+遍历调用），别死记方法名。'
    ],
    keyPoints: [
      { level: '必考', text: '单例指纹：private 构造器 + static getInstance' },
      { level: '必考', text: '观察者指纹：List 容器 + attach 注册 + 遍历 update' },
      { level: '高频', text: '策略/装饰器的共同底色：字段或参数是接口类型' }
    ],
    quiz: {
      q: '某类代码特征：private 构造器、静态字段持有自身实例、公开静态方法返回该实例。这是（ ）模式的实现。',
      options: ['工厂方法', '单例', '观察者', '装饰器'],
      answer: 1,
      explain: 'private 构造器禁止外部 new + 静态方法统一发放唯一实例 = 单例的标准指纹。选 B。（自编，试题六填空原形）',
      type: '单选 · 模式识别'
    },
    takeaways: [
      '认模式看指纹不看名字：构造器私有=单例，List+attach=观察者。',
      '字段/参数是接口类型 → 策略、装饰器一族的底色。',
      '填空位 90% 在接口名、返回类型、容器类型、super 调用。'
    ]
  },

  {
    id: 'J08',
    no: 8,
    date: '2026-12-04',
    part: 3,
    moduleId: 'm9',
    title: '试题六实战：三步锁定全部填空',
    concept: '读类图 → 对指纹 → 按套路填空，一道真题风格题完整走一遍。',
    star: 3,
    intuition: {
      lead: '先认脸，再填空，不逐行读代码',
      text: '试题六最大的误区是<strong>从头逐行读代码</strong>。正确姿势：先看<strong>类图</strong>（10 秒定关系），再对<strong>指纹</strong>（3 秒认模式），最后<strong>只读空位附近</strong>的代码填空。模式认对了，空位答案基本是模板化的。',
      why: '为什么这样练：考场时间紧，试题六是选择题式的填空（四选一），不需要写出完整程序——识图能力远比编码能力重要。'
    },
    principle: `
      <p><strong>例题（真题风格改编，非真题）</strong>：某气象站系统，当温度变化时需自动通知多个显示终端。类图给出 <code>Subject</code>、<code>Observer</code>（接口）、<code>CurrentDisplay</code>。代码如下：</p>
      <div class="codeblock">public interface Observer {
    void update(float temp);                  // 空①：抽象方法无方法体
}

public class WeatherData {                    // 主题（被观察者）
    private List&lt;Observer&gt; observers = new ArrayList&lt;Observer&gt;();
    private float temp;

    public void registerObserver(Observer o) {
        observers.add(【空②】);               // 把传入的观察者装进容器
    }
    public void measurementsChanged() {
        for (Observer o : observers) {
            o.update(【空③】);                // 通知时传入当前温度
        }
    }
}

public class CurrentDisplay implements Observer {   // 空④：实现接口用 implements
    private float temp;
    public void update(float temp) {
        this.temp = temp;
        display();
    }
}</div>
      <p><strong>三步解法</strong>：</p>
      <table class="lesson-table">
        <tr><th>步骤</th><th>动作</th><th>本题落点</th></tr>
        <tr><td>① 读类图</td><td>Observer 是接口（斜体/构造型）；WeatherData 持有 Observer 列表（关联）</td><td>认定观察者模式</td></tr>
        <tr><td>② 对指纹</td><td>List + register + 遍历 update = 观察者标准指纹</td><td>确认无变异写法</td></tr>
        <tr><td>③ 填空</td><td>只读空位上下文，按模式套路填</td><td>①分号结尾无方法体 ②参数 o ③字段 temp ④implements</td></tr>
      </table>
      <p><strong>答案</strong>：空① <code>void update(float temp);</code>；空② <code>o</code>；空③ <code>temp</code>；空④ <code>Observer</code>。</p>
      <p style="color:var(--text-2);font-size:13px;margin-top:10px">判断依据：空②③都在方法体内，按"容器收参数、通知传字段"的观察者套路直接锁定；空④认类图关系——实现用 implements、继承用 extends。</p>`,
    exam: {
      rule: '填空的四大来源：<strong>① abstract 方法的分号结尾 ② 容器 add 的参数 ③ 方法调用的实参 ④ implements/extends 的接口或类名</strong>。四个空认齐模式后都是模板答案。',
      freq: '试题六每年 1 题（15 分），与试题五（C 算法）二选一。',
      anchor: '自编实战讲解（按观察者模式标准结构改编；历年试题六题材集中于气象站/ pub-sub / 绘图系统等观察者与策略场景）。'
    },
    traps: [
      '类图上接口名字是斜体或有 <code>&lt;&lt;interface&gt;&gt;</code> 构造型——漏看会导致 implements/extends 填反。',
      '填空答案大小写敏感：类名首字母大写、接口名同样首字母大写（题目通常按 IObserver/Observer 风格给出），抄错大小写丢分。',
      '同一个空有时两个选项都"能编译"——此时按<strong>模式的语义</strong>选：观察者的通知就该传主题的状态数据，而不是随便一个常量。'
    ],
    keyPoints: [
      { level: '必考', text: '三步法：读类图 → 对指纹 → 只读空位附近' },
      { level: '必考', text: '填空四来源：abstract 分号、add 参数、调用实参、implements 名' },
      { level: '高频', text: '逐行读代码是最大误区——模式认对，空位即模板' }
    ],
    quiz: {
      q: '试题六实战中的空② observers.add(【空②】)，正确答案是（ ）。',
      options: ['new Observer()', 'o（方法参数 registerObserver(Observer o) 的 o）', 'this', 'observers'],
      answer: 1,
      explain: '注册方法的语义是把调用者传入的观察者装进容器——直接 add(o)。new Observer() 编译错误（接口不能实例化）；this 是 WeatherData 自己，语义错；observers 是容器本身。选 B。（自编，对应 J08 例题空②）',
      type: '单选 · 实战填空'
    },
    takeaways: [
      '试题六三步走：类图定关系、指纹认模式、空位套模板。',
      '填空答案藏在这四处：abstract 分号、add 参数、调用实参、implements 名。',
      '认对模式比读懂每行代码重要十倍。'
    ]
  }
];

/* 自注册：供 app-java.js 使用 */
if (typeof globalThis !== 'undefined') {
  globalThis.__JAVA_LESSONS = JAVA_LESSONS;
}
