/* ===== 上午《基础知识》11 大模块知识点 ===== */
const MORNING_CHAPTERS = [
  {
    id: 'm1', title: '计算机组成与体系结构', icon: '🖥️', score: 6, level: '中',
    desc: '数据表示、进制、CPU 寄存器、Flynn、流水线、存储层次、寻址、Cache 映像、总线与 I/O、可靠性——上午 6 分左右，概念多但套路固定。',
    sections: [
      {
        title: '1.1 数据的表示（必考）',
        html: `<h3>1.1 数据的表示</h3>
        <p>计算机内部所有信息都用二进制表示。软考常考<strong>进制转换、原码、反码、补码、移码</strong>以及<strong>浮点数</strong>。</p>
        <h4>进制转换（基础必会）</h4>
        <ul>
          <li>非十进制 → 十进制：<strong>按位权展开</strong>求和</li>
          <li>十进制 → 非十进制：整数部分<strong>除 N 取余、余数倒序</strong>；小数部分<strong>乘 N 取整、整数正序</strong></li>
          <li>二进制 ↔ 八进制：<strong>3 位一组</strong>（小数点向两边分）；二进制 ↔ 十六进制：<strong>4 位一组</strong></li>
        </ul>
        <h4>四种机器数的关系（n 位字长）</h4>
        <ul>
          <li><strong>原码</strong>：最高位为符号位（0 正 1 负），其余位表示数值绝对值。<em>+0 和 -0 有两种表示</em>。</li>
          <li><strong>反码</strong>：正数同原码；负数符号位不变，其余位按位取反。<em>+0 和 -0 有两种表示</em>。</li>
          <li><strong>补码</strong>：正数同原码；负数=反码末位 +1。<em>±0 表示唯一</em>，这是补码最大的优点，也是考试最爱考的点。</li>
          <li><strong>移码</strong>：补码符号位取反，常用于浮点数阶码。<em>±0 表示唯一</em>。</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 高频考法</div>"±0 编码相同的是？" → 答案一定是<strong>补码和移码</strong>（因为只有这两个 0 的表示唯一）。此题见希赛考试简介例题 / 51CTO【2020 冲刺模拟一】，<em>属模拟题非官方真题</em>，但知识点本身是标准结论。</div>
        <h4>数值表示范围（机器字长 n 位，真题考过补码结论）</h4>
        <table>
          <tr><th>码制</th><th>定点整数范围</th></tr>
          <tr><td>原码</td><td>−(2^(n−1)−1) ~ +(2^(n−1)−1)</td></tr>
          <tr><td>反码</td><td>−(2^(n−1)−1) ~ +(2^(n−1)−1)</td></tr>
          <tr><td><strong>补码</strong></td><td><strong>−2^(n−1)</strong> ~ +(2^(n−1)−1) ← 负方向多一个数</td></tr>
          <tr><td>移码</td><td>−2^(n−1) ~ +(2^(n−1)−1)</td></tr>
        </table>
        <div class="callout tip"><div class="callout-title">💡 记忆点</div>补码比原码/反码多表示一个数（8 位补码范围 −128~127）。真题结论："采用补码表示可简化运算器设计、±0 表示唯一"。</div>
        <h4>定点数与浮点数</h4>
        <p>定点数：小数点位置固定（纯小数或纯整数）。浮点数：<code>N = 2^E × F</code>，E 为阶码（决定<strong>范围</strong>），F 为尾数（决定<strong>精度</strong>）。</p>
        <div class="formula">浮点数运算三步：对阶 → 尾数运算 → 结果规格化
对阶：小阶向大阶看齐（较小数的尾数算术右移，阶码增大）
一般尾数用补码，阶码用移码</div>
        <ul>
          <li>阶码全 0 且尾数全 0 → 机器零</li>
          <li>溢出判断：运算结果超出表示范围。双符号位 01 为正溢出，10 为负溢出</li>
        </ul>
        <h4>校验码（高频）</h4>
        <ul>
          <li><strong>奇偶校验</strong>：只能检 1 位错，不能纠错（码距变为 2）</li>
          <li><strong>海明码</strong>：能纠 1 位错、检 2 位错。若信息位 n 位，校验位 k 位，需满足 <code>2^k − 1 ≥ n + k</code></li>
          <li><strong>CRC 循环冗余校验</strong>：模 2 除法（异或运算），余数作校验码，<strong>只能检错不能纠错</strong>，广泛用于数据通信与磁介质存储</li>
        </ul>`
      },
      {
        title: '1.2 CPU 与流水线',
        html: `<h3>1.2 CPU 与流水线</h3>
        <h4>CPU 的组成（真题爱考寄存器归属）</h4>
        <p>CPU 由<strong>运算器 + 控制器 + 寄存器组</strong>组成。</p>
        <table>
          <tr><th>部件</th><th>组成</th><th>功能</th></tr>
          <tr><td rowspan="4"><strong>运算器</strong></td><td>算术逻辑单元 ALU</td><td>执行算术/逻辑运算</td></tr>
          <tr><td>累加寄存器 AC</td><td>暂存运算中间结果</td></tr>
          <tr><td>数据缓冲寄存器 DR</td><td>暂存指令/数据/操作数</td></tr>
          <tr><td>状态条件寄存器 PSW</td><td>保存指令执行后的状态（进位/溢出等）</td></tr>
          <tr><td rowspan="4"><strong>控制器</strong></td><td>指令寄存器 IR</td><td><strong>存放当前正在执行的指令</strong></td></tr>
          <tr><td>程序计数器 PC</td><td><strong>存放下一条指令的地址</strong>，具有计数功能</td></tr>
          <tr><td>地址寄存器 AR</td><td>保存当前 CPU 访问的内存单元地址</td></tr>
          <tr><td>指令译码器 ID</td><td>解析操作码，识别要完成的操作</td></tr>
        </table>
        <div class="callout warn"><div class="callout-title">⚠️ 高频辨析</div>"PC 存的是指令<strong>地址</strong>，IR 存的是指令<strong>本身</strong>"——这两个最容易混。另外多级中断保护现场用<strong>堆栈</strong>（2022 上真题，另见操作系统模块）。</div>
        <h4>CISC 与 RISC（必考对比）</h4>
        <table>
          <tr><th>对比项</th><th>CISC（复杂指令集）</th><th>RISC（精简指令集）</th></tr>
          <tr><td>指令数量</td><td>多，几百条</td><td>少，几十到百余条</td></tr>
          <tr><td>指令长度</td><td>不固定</td><td>固定，格式规整</td></tr>
          <tr><td>寻址方式</td><td>多</td><td>少</td></tr>
          <tr><td>实现</td><td>微程序控制为主</td><td><strong>硬布线逻辑为主</strong></td></tr>
          <tr><td>流水线</td><td>不易实现</td><td>容易实现</td></tr>
          <tr><td>代表</td><td>x86</td><td>ARM、MIPS、RISC-V</td></tr>
        </table>
        <div class="callout exam"><div class="callout-title">🎯 真题陷阱（2022 上）</div>"RISC 普遍采用微程序控制、CISC 普遍采用硬布线"——<strong>说反了</strong>，这是真题的正确答案项（不正确叙述）。注意 RISC 大多数指令一个时钟周期完成。</div>
        <h4>Flynn 分类法（按指令流×数据流）</h4>
        <table>
          <tr><th>类型</th><th>含义</th><th>典型</th></tr>
          <tr><td>SISD</td><td>单指令流单数据流</td><td>单处理机</td></tr>
          <tr><td><strong>SIMD</strong></td><td>单指令流多数据流</td><td><strong>阵列处理机、并行处理机</strong></td></tr>
          <tr><td>MISD</td><td>多指令流单数据流</td><td>（实际很少）</td></tr>
          <tr><td>MIMD</td><td>多指令流多数据流</td><td><strong>多处理机</strong></td></tr>
        </table>
        <h4>流水线时间计算（年年考）</h4>
        <div class="formula">流水线执行 n 条指令，m 段，每段时间 Δt（= 最长操作时间）：
T = (m + n - 1) × Δt
吞吐率 = 指令条数 / 总时间</div>
        <p>如果不采用流水线，顺序执行时间为 <code>T_seq = n × m × Δt</code>。</p>
        <div class="callout tip"><div class="callout-title">💡 加速比</div>加速比 = 顺序时间 / 流水线时间 = (n×m) / (m+n-1)。当 n 很大时，加速比趋近于 m。</div>
        <h4>流水线冒险（Hazard）</h4>
        <ul>
          <li><strong>结构冒险</strong>：资源冲突（如访存与取指同时）</li>
          <li><strong>数据冒险</strong>：后一条指令需要前一条的结果（可用转发/旁路解决）</li>
          <li><strong>控制冒险</strong>：分支指令导致流水线断流（可用分支预测）</li>
        </ul>
        <div class="callout tip"><div class="callout-title">💡 RISC 三种流水技术</div><strong>超流水线</strong>（细分时段）、<strong>超标量</strong>（多条流水线并行）、<strong>超长指令字 VLIW</strong>（多条指令合成一条）。</div>`
      },
      {
        title: '1.3 存储系统',
        html: `<h3>1.3 存储系统</h3>
        <p>存储层次（从快到慢、从小到大）：<strong>寄存器 → Cache → 主存 → 辅存（磁盘）</strong>。</p>
        <h4>存储器分类（真题爱考"断电丢失"）</h4>
        <ul>
          <li><strong>RAM</strong>（随机存取）：读写存储器，<strong>断电后信息丢失</strong>；静态 SRAM（快，作 Cache）、动态 DRAM（需刷新，作主存）</li>
          <li>只读系列：<strong>ROM</strong> 固定只读 → <strong>PROM</strong> 一次性写入 → <strong>EPROM</strong> 紫外线擦除 → <strong>EEPROM</strong> 电擦除 → <strong>闪存 FM</strong>（介于 EPROM 和 EEPROM 之间，U盘/固态硬盘）</li>
          <li><strong>相联存储器</strong>：<strong>按内容访问</strong>（不是按地址），用于 Cache 的地址映像表、TLB 快表</li>
        </ul>
        <h4>寻址方式（真题高频，注意速度排序）</h4>
        <ul>
          <li><strong>立即寻址</strong>：操作数就在指令中（最快，取指即得操作数）</li>
          <li><strong>直接寻址</strong>：指令给出操作数的内存地址</li>
          <li><strong>寄存器寻址</strong>：操作数在寄存器中，指令给出寄存器名</li>
          <li><strong>寄存器间接寻址</strong>：寄存器中存放的是操作数的内存地址</li>
          <li><strong>间接寻址</strong>：指令给出"操作数地址的地址"</li>
          <li><strong>相对寻址</strong>：本条指令地址 + 偏移量（用于程序浮动/转移）</li>
          <li><strong>变址寻址</strong>：变址寄存器内容 + 偏移量（适合处理数组/循环）</li>
        </ul>
        <div class="callout tip"><div class="callout-title">💡 速度排序</div>立即寻址 &gt; 寄存器寻址 &gt; 直接寻址 &gt; 寄存器间接寻址 &gt; 间接寻址（找操作数多绕一层，慢一层）。</div>
        <h4>Cache（高速缓存）</h4>
        <ul>
          <li>位于 CPU 与主存之间，由<strong>相联存储器</strong>实现（按内容查找）；全部功能由<strong>硬件</strong>自动实现，对程序员和操作系统均透明（真题结论）</li>
          <li>命中率：CPU 访问的数据在 Cache 中的比例。容量越大命中率越高，但成本上升</li>
          <li>平均访问时间：<code>T_avg = H×T_cache + (1-H)×T_main</code></li>
        </ul>
        <h4>Cache 地址映像三种方式</h4>
        <table>
          <tr><th>映像方式</th><th>规则</th><th>优缺点</th></tr>
          <tr><td>直接映像</td><td>主存块 ↔ Cache 块位置<strong>固定</strong></td><td>变换简单，但冲突率高、灵活差</td></tr>
          <tr><td>全相联映像</td><td>主存任一块可放 Cache <strong>任意</strong>块</td><td>冲突率最低最灵活，但速度慢成本高</td></tr>
          <tr><td>组相联映像</td><td>组间直接映像 + 组内全相联</td><td>前两者的折中（最常用）</td></tr>
        </table>
        <div class="callout exam"><div class="callout-title">🎯 记忆点</div>块冲突从少到多：<strong>全相联 → 组相联 → 直接映像</strong>。替换算法常用 LRU。</div>
        <h4>主存与地址计算</h4>
        <div class="formula">芯片数 = 目标容量 ÷ 单片容量
例：用 4K×8bit 芯片构成 7000H~EFFFH（共 32KB）空间 → 8 片</div>
        <p><strong>虚拟存储器</strong>：由操作系统和硬件共同管理，把主存和辅存统一管理，解决主存容量不足问题。分<strong>页式、段式、段页式</strong>。</p>
        <h4>磁盘阵列 RAID</h4>
        <ul><li>多台磁盘组成快速、大容量、高可靠的外存子系统（廉价冗余磁盘阵列），考点常给 RAID 级别判断：RAID0 无冗余只提高速度、RAID1 镜像、RAID5 分布式奇偶校验。</li></ul>`
      },
      {
        title: '1.4 可靠性与性能评价',
        html: `<h3>1.4 可靠性与性能评价</h3>
        <h4>串联与并联系统可靠度</h4>
        <div class="formula">串联系统：R = R1 × R2 × ... × Rn（任一失效则系统失效）
并联系统：R = 1 - (1-R1)(1-R2)...(1-Rn)（全部失效才失效）</div>
        <h4>性能评价指标</h4>
        <ul>
          <li><strong>MIPS</strong>：每秒百万条指令数</li>
          <li><strong>MFLOPS</strong>：每秒百万次浮点运算</li>
          <li><strong>Amdahl 定律</strong>：加速比 = 1 / [(1-F) + F/S]，其中 F 为可改进部分比例，S 为改进倍数。<em>重点：提升非瓶颈部分收益有限</em></li>
          <li><strong>吞吐率 vs 响应时间</strong>：吞吐率越高不一定响应时间越短</li>
          <li><strong>可靠性公式</strong>：R = MTTF / (MTTF + MTTR)（平均无故障时间占比，真题考过）；MTBF = 平均故障间隔时间</li>
        </ul>`
      },
      {
        title: '1.5 总线与 I/O 方式',
        html: `<h3>1.5 总线与 I/O 方式</h3>
        <h4>三类总线（真题考"单向/双向"）</h4>
        <table>
          <tr><th>总线</th><th>传送内容</th><th>方向</th></tr>
          <tr><td>数据总线 DB</td><td>数据信息</td><td><strong>双向</strong></td></tr>
          <tr><td>地址总线 AB</td><td>CPU 发出的地址</td><td><strong>单向</strong>；宽度决定最大寻址能力</td></tr>
          <tr><td>控制总线 CB</td><td>控制/时序/状态信号</td><td>整体看双向（每条线单向确定）</td></tr>
        </table>
        <h4>三种 I/O 方式（真题考 DMA 特点）</h4>
        <ul>
          <li><strong>程序查询</strong>：CPU 反复查询外设状态等待——浪费 CPU、不能实时响应</li>
          <li><strong>中断</strong>：外设主动通知 CPU，CPU 与外设并行；多级中断用堆栈保护现场（2022 上真题）；CPU 与 I/O 接口交换信息是<strong>异步传输</strong>（2022 上真题）</li>
          <li><strong>DMA（直接存储器存取）</strong>：数据在内存与外设间<strong>成块传送</strong>，传送过程<strong>不需要 CPU 干预</strong>（由 DMA 硬件完成），只在开始和结束时 CPU 参与</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 高频对比</div>中断方式：以<strong>指令</strong>为单位响应，CPU 每传一个数据都要介入；DMA：以<strong>数据块</strong>为单位，传输期间总线控制权交给 DMA。中断响应时机在指令执行结束时，DMA 在总线周期结束时（详见操作系统模块 4.5）。</div>`
      }
    ],
    quiz: [
      { q: '计算机中采用原码、反码、补码和移码表示数据，其中 ±0 编码相同的是（ ）。', options: ['原码和补码', '反码和补码', '补码和移码', '原码和移码'], answer: 2, explain: '补码和移码中 0 的表示唯一，原码和反码中 ±0 有两种表示。' },
      { q: '程序计数器（PC）中存放的是（ ）。', options: ['当前正在执行的指令', '下一条指令的地址', '操作的中间结果', '内存单元的地址'], answer: 1, explain: 'PC 存放下一条指令的地址并具有计数功能；存放当前指令本身的是 IR（指令寄存器）。' },
      { q: '若用 4K×8bit 的存储器芯片构成地址 7000H 至 EFFFH 的内存空间，至少需要（ ）片。', options: ['4', '6', '8', '16'], answer: 2, explain: 'EFFFH - 7000H + 1 = 8000H = 32768 字节 = 32KB。4K×8bit = 4KB，32KB / 4KB = 8 片。' },
      { q: '下列关于 RISC 的叙述中，错误的是（ ）。', options: ['指令数量少', '指令长度固定', '多采用硬布线逻辑', '寻址方式复杂多样'], answer: 3, explain: 'RISC 的特点是寻址方式少、指令格式规整，便于流水线实现。' },
      { q: 'Cache 与主存之间的地址映射由（ ）完成。', options: ['操作系统', '程序员调度', '硬件自动', '编译器'], answer: 2, explain: 'Cache 全部功能由硬件自动实现，对程序员与操作系统均透明。（真题结论）' },
      { q: '操作数包含在指令中的寻址方式是（ ）。', options: ['立即寻址', '直接寻址', '寄存器间接寻址', '变址寻址'], answer: 0, explain: '立即寻址的操作数直接包含在指令中，执行速度最快。' },
      { q: '采用 DMA 方式传送数据时，数据传送过程（ ）。', options: ['由 CPU 执行程序完成', '由 DMA 硬件控制，不需要 CPU 干预', '由中断服务程序完成', '需要 CPU 每传一个字节介入一次'], answer: 1, explain: 'DMA 在内存与外设间成块传送，传送过程由 DMA 硬件完成，CPU 只在开始（发命令）和结束时参与。' },
      { q: '地址总线的宽度决定了（ ）。', options: ['每次交换数据的位数', 'CPU 的最大寻址能力', '控制信号的数量', 'CPU 的主频'], answer: 1, explain: '地址总线宽度决定最大寻址能力；数据总线宽度决定每次交换数据的位数。地址总线是单向的。' }
    ]
  },

  {
    id: 'm2', title: '程序设计语言', icon: '⌨️', score: 6, level: '中',
    desc: '文法、有限自动机、正规式、参数传递、编译过程——偏理论，但题目套路极其固定。',
    sections: [
      {
        title: '2.1 编译与解释',
        html: `<h3>2.1 编译与解释</h3>
        <ul>
          <li><strong>编译程序</strong>：将高级语言源程序一次性翻译成<strong>独立的目标程序</strong>，之后直接执行（如 C/C++），效率高</li>
          <li><strong>解释程序</strong>：逐句翻译逐句执行，<strong>不生成可执行文件</strong>（如 Python），可控制源程序、适合调试，但执行慢</li>
          <li>程序设计语言三要素：<strong>语法</strong>（规则）、<strong>语义</strong>（含义）、<strong>语用</strong>（记号与使用者的关系）</li>
          <li>语言四成分：数据、运算、控制、传输（输入/输出/赋值）</li>
        </ul>
        <h4>编译过程的六个阶段（真题爱考"哪个可省略"）</h4>
        <div class="formula">词法分析 → 语法分析 → 语义分析 → 中间代码生成 → 代码优化 → 目标代码生成
解释方式只有前三阶段：词法、语法、语义</div>
        <ul>
          <li><strong>词法、语法、语义分析不可省略且顺序不可交换</strong>；<strong>中间代码生成和代码优化可省略</strong>（真题考点）</li>
          <li><strong>词法分析</strong>：源程序 → <strong>记号流</strong>，依据<strong>正规式</strong></li>
          <li><strong>语法分析</strong>：记号流 → <strong>语法树</strong>，依据<strong>上下文无关文法</strong></li>
          <li><strong>语义分析</strong>：进行类型分析和检查，只能发现<strong>静态语义错误</strong></li>
          <li><strong>目标代码生成</strong>：与具体机器密切相关，<strong>寄存器分配在此阶段</strong></li>
          <li><strong>符号表</strong>和<strong>错误处理</strong>贯穿全过程</li>
        </ul>
        <div class="callout warn"><div class="callout-title">⚠️ 高频辨析：静态语义 vs 动态语义</div>语义分析发现的是<strong>静态语义错误</strong>；<strong>动态语义错误运行时才能发现</strong>——如 <code>a/0</code>（除零，语法和静态语义都对，编译能通过）、<strong>死循环</strong>。有语义错误的程序是可能编译成功的——这是真题最爱设的陷阱。</div>`
      },
      {
        title: '2.2 文法与自动机（重点）',
        html: `<h3>2.2 文法与自动机</h3>
        <h4>文法的分类（Chomsky  hierarchy）</h4>
        <table>
          <tr><th>类型</th><th>名称</th><th>描述能力</th><th>对应自动机</th></tr>
          <tr><td>0 型</td><td>短语文法</td><td>图灵机</td><td>图灵机</td></tr>
          <tr><td>1 型</td><td>上下文有关文法</td><td>上下文有关</td><td>线性有界自动机</td></tr>
          <tr><td>2 型</td><td>上下文无关文法</td><td>程序设计语言语法</td><td>下推自动机</td></tr>
          <tr><td>3 型</td><td>正规文法</td><td>词法规则</td><td>有限自动机</td></tr>
        </table>
        <div class="callout exam"><div class="callout-title">🎯 记忆口诀</div>0-1-2-3 对应：图灵 - 线性有界 - 下推 - 有限自动机。考"上下文无关文法"→ 一定选"下推自动机"。</div>
        <h4>有限自动机</h4>
        <ul>
          <li><strong>DFA（确定有限自动机）</strong>：每个状态对同一输入符号只有唯一后继</li>
          <li><strong>NFA（不确定有限自动机）</strong>：可有多个后继，可有 ε 转移</li>
          <li>DFA 与 NFA 识别能力<strong>等价</strong>（都识别正规集），但 DFA 效率更高</li>
          <li>NFA 确定化 → 子集构造法；DFA 最小化 → 状态合并</li>
        </ul>
        <h4>正规式与有限自动机的等价性</h4>
        <p>正规式 <code>(a|b)*abb</code> 表示：以 abb 结尾的、由 a 和 b 组成的任意字符串。任何正规式都可转换为有限自动机，反之亦然。</p>
        <div class="callout tip"><div class="callout-title">💡 正规式运算优先级</div>从高到低：<code>*</code>（闭包）&gt; <code>连接</code>（可省略）&gt; <code>|</code>（或）。闭包 <code>A*</code> = A⁰ ∪ A⁺；正则闭包 <code>A+</code> = 所有幂的组合。</div>
        <h4>语法分析的两种方法</h4>
        <ul>
          <li><strong>自上而下</strong>：从开始符号出发<strong>推导</strong>出句子，<strong>最左推导</strong>，代表：递归下降法</li>
          <li><strong>自下而上</strong>：从输入串出发<strong>归约</strong>到开始符号，代表：<strong>移进-归约</strong>（用栈实现，栈顶形成产生式右部时归约为左部）</li>
        </ul>`
      },
      {
        title: '2.3 参数传递与语言特性',
        html: `<h3>2.3 参数传递</h3>
        <table>
          <tr><th>传递方式</th><th>特点</th></tr>
          <tr><td>传值（值调用）</td><td>形参是副本，函数内修改不影响实参</td></tr>
          <tr><td>传址（引用调用）</td><td>传地址，函数内修改<strong>会影响</strong>实参</td></tr>
          <tr><td>传名</td><td>Algol 60 特色，用实参表达式替换形参</td></tr>
        </table>
        <p>C 语言默认是<strong>传值</strong>，想修改实参必须传指针（地址）。C++ 增加了引用（&），Java 基本类型传值、对象传引用的副本。</p>
        <h4>常见语言特点</h4>
        <ul>
          <li><strong>Fortran</strong>：科学计算，早期语言</li>
          <li><strong>COBOL</strong>：商业数据处理</li>
          <li><strong>Pascal</strong>：结构化，教学常用</li>
          <li><strong>Lisp</strong>：函数式语言</li>
          <li><strong>Prolog</strong>：逻辑式语言</li>
          <li><strong>C/C++</strong>：过程式 + 面向对象，指针灵活</li>
          <li><strong>Java</strong>：面向对象，跨平台（JVM），自动内存管理</li>
          <li><strong>Python</strong>：解释型，动态类型</li>
          <li><strong>Lisp</strong>：函数式语言，符号处理、人工智能；<strong>Prolog</strong>：逻辑推理，用于数据库和专家系统（真题爱考语言与用途配对）</li>
        </ul>`
      },
      {
        title: '2.4 后缀表达式（真题计算）',
        html: `<h3>2.4 后缀表达式</h3>
        <p>表达式三种形式对应二叉树的三种遍历：<strong>中缀 = 中序、前缀 = 先序、后缀 = 后序</strong>。正常表达式是中缀，构造出树后按要求遍历即得。</p>
        <h4>快速求法（加括号法）</h4>
        <div class="formula">求后缀：从左到右给表达式按优先级加括号，
再把每个运算符移到本层括号的后面。</div>
        <div class="callout tip"><div class="callout-title">💡 例：a+b*c 的后缀式</div>加括号：(a + (b*c)) → 运算符移到括号后：a (b c *) + → <code>a b c * +</code><br>同理 (a+b)*c → <code>a b + c *</code>。注意别把优先级搞错：a+b*c ≠ (a+b)*c。</div>
        <div class="callout exam"><div class="callout-title">🎯 真题考法</div>给中缀求后缀/前缀，或给后缀式求值（用栈：遇操作数压栈，遇运算符弹出两个数计算再压回）。</div>`
      }
    ],
    quiz: [
      { q: '编译程序的过程正确的顺序是（ ）。', options: ['词法→语法→语义→中间代码→优化→目标代码', '语法→词法→语义→优化→中间代码→目标代码', '词法→语义→语法→中间代码→目标代码→优化', '语义→词法→语法→优化→中间代码→目标代码'], answer: 0, explain: '编译六阶段：词法分析→语法分析→语义分析→中间代码生成→代码优化→目标代码生成。' },
      { q: '编译过程中，可以省略的阶段是（ ）。', options: ['词法分析和语法分析', '语义分析', '中间代码生成和代码优化', '目标代码生成'], answer: 2, explain: '词法/语法/语义分析不可省略且顺序不可交换；中间代码生成和代码优化可省略。' },
      { q: '程序中存在 a/0（除零）这样的错误，编译时未报错，运行时才出现异常。这说明（ ）。', options: ['语法分析有缺陷', '除零属于动态语义错误，运行时才能发现', '语义分析能发现所有语义错误', '这是语法错误'], answer: 1, explain: '语义分析只能发现静态语义错误；a/0 符合语法和静态语义，属动态语义错误，运行时才暴露。死循环同理。' },
      { q: '与上下文无关文法对应的自动机是（ ）。', options: ['有限自动机', '下推自动机', '图灵机', '线性有界自动机'], answer: 1, explain: '2 型上下文无关文法对应下推自动机；3 型正规文法对应有限自动机。' },
      { q: '在 C 语言中，函数调用时默认的参数传递方式是（ ）。', options: ['传值', '传址', '传名', '引用'], answer: 0, explain: 'C 语言默认传值，形参是实参的副本，函数内修改形参不影响实参。' },
      { q: '表达式 (a+b)*c 对应的后缀表达式是（ ）。', options: ['a b c * +', 'a b + c *', 'a b c + *', 'a + b * c'], answer: 1, explain: '先加的先算：(a+b) 为一层，运算符 + 在其操作数后得 a b +，再与 c 相乘得 a b + c *。' },
      { q: '以 Lisp 和 Prolog 为代表的两类语言分别属于（ ）。', options: ['函数式语言和逻辑式语言', '面向对象语言和过程式语言', '脚本语言和汇编语言', '命令式语言和函数式语言'], answer: 0, explain: 'Lisp 是函数式语言（符号处理/人工智能），Prolog 是逻辑式语言（逻辑推理/专家系统）。' }
    ]
  },

  {
    id: 'm3', title: '数据结构与算法', icon: '🌳', score: 9, level: '高',
    desc: '线性表、栈队列、串数组广义表、树图、查找排序、算法策略与拓展——上午 9 分，也是下午算法题的基础。含真题必考的树度推导、图边数公式。',
    sections: [
      {
        title: '3.1 线性表、栈与队列',
        html: `<h3>3.1 线性表、栈与队列</h3>
        <h4>顺序表 vs 链表</h4>
        <table>
          <tr><th>对比</th><th>顺序表（数组）</th><th>链表</th></tr>
          <tr><td>存储</td><td>连续空间</td><td>离散空间，靠指针连接</td></tr>
          <tr><td>随机访问</td><td>O(1)，支持</td><td>O(n)，不支持</td></tr>
          <tr><td>插入删除</td><td>O(n)，需移动元素</td><td>O(1)（已知位置时）</td></tr>
          <tr><td>空间</td><td>可能有浪费/溢出</td><td>动态分配，需额外指针域</td></tr>
        </table>
        <h4>栈与队列</h4>
        <ul>
          <li><strong>栈</strong>：后进先出（LIFO）。应用：表达式求值、函数调用、括号匹配、深度优先搜索</li>
          <li><strong>队列</strong>：先进先出（FIFO）。应用：广度优先搜索、打印缓冲、消息队列</li>
          <li><strong>循环队列</strong>：解决假溢出。队空：front == rear；队满：(rear+1)%m == front（牺牲一个空间）</li>
          <li>元素个数 = (rear - front + m) % m</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 表达式转换</div>中缀转后缀（逆波兰式）用栈。例如 <code>a+b*c</code> 的后缀式是 <code>abc*+</code>。后缀式求值也用栈。</div>`
      },
      {
        title: '3.2 树与二叉树（高频）',
        html: `<h3>3.2 树与二叉树</h3>
        <h4>树的基本概念</h4>
        <ul>
          <li><strong>结点的度</strong>：该结点的子树个数；<strong>树的度</strong>：所有结点度的<strong>最大值</strong></li>
          <li><strong>叶子结点</strong>：度为 0 的结点；<strong>分支结点</strong>：度不为 0</li>
          <li><strong>深度（高度）</strong>：树的最大层数，根为第 1 层</li>
        </ul>
        <div class="formula">任意树的核心等式（真题高频）：
总结点数 n = 所有结点的度数之和 + 1
（因为除根外每个结点恰有一个双亲，故边数 = n - 1 = 度数之和）
推导出求叶子数：
n₀ = 1 + Σ (度数i − 1) × (度为 i 的结点数)</div>
        <div class="callout exam"><div class="callout-title">🎯 2022 年真题</div>树 T 度为 4：度 4 的 7 个、度 3 的 5 个、度 2 的 8 个、度 1 的 10 个，求叶子数。<br>n₀ = 1 + (4−1)×7 + (3−1)×5 + (2−1)×8 + (1−1)×10 = 1+21+10+8 = <strong>40</strong>。<br>来源：C+《三色笔记》第101页；教材第3章。</div>
        <h4>二叉树的重要性质</h4>
        <div class="formula">1. 第 i 层最多有 2^(i-1) 个结点
2. 深度为 k 的二叉树最多有 2^k - 1 个结点
3. 叶子结点数 n0 = 度为 2 的结点数 n2 + 1（二叉树特例，是上式在"度≤2"时的简化）
4. 完全二叉树：n 个结点，深度 = ⌊log2(n)⌋ + 1
5. 完全二叉树编号 i（从 1 开始）：双亲 ⌊i/2⌋，左孩子 2i，右孩子 2i+1（超 n 则无）</div>
        <h4>遍历（必考）</h4>
        <ul>
          <li><strong>前序</strong>（根左右）：根 → 左子树 → 右子树</li>
          <li><strong>中序</strong>（左根右）：左子树 → 根 → 右子树。二叉排序树中序遍历结果是<strong>有序序列</strong></li>
          <li><strong>后序</strong>（左右根）：左子树 → 右子树 → 根</li>
          <li><strong>层次遍历</strong>：用队列实现</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 经典题型</div>给前序 + 中序，求后序；或给中序 + 后序，求前序。<strong>关键：必须有中序才能唯一确定一棵二叉树</strong>（前序+后序不行）。</div>
        <h4>线索二叉树</h4>
        <ul>
          <li>目的：在遍历时能直接找到某结点的<strong>前驱和后继</strong>（普通二叉链表只能找到孩子）</li>
          <li>n 个结点的二叉链表有 <strong>n+1 个空指针域</strong>，用它存放前驱/后继，并加标志位区分"孩子"还是"线索"</li>
        </ul>
        <h4>树的存储与转换</h4>
        <ul>
          <li>树的存储：双亲表示法、孩子表示法、<strong>孩子兄弟表示法</strong>（左孩子-右兄弟）</li>
          <li>树/森林 ↔ 二叉树：用"左孩子右兄弟"法转换；树转换后二叉树根<strong>一定没有右子树</strong></li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第104–107页；B-《32小时通关》第49–51页；A 级教材第3章书页133、143。</div>
        <h4>哈夫曼树（最优二叉树）</h4>
        <ul>
          <li>带权路径长度 WPL 最小的二叉树；WPL = Σ(叶子权值 × 到根路径长度)</li>
          <li>构造：每次取权值最小的两棵树合并，直到只剩一棵</li>
          <li>n 个叶子构造出的哈夫曼树共 <strong>2n−1</strong> 个结点，其中 n−1 个度为 2</li>
          <li>应用：哈夫曼编码（前缀编码，用于数据压缩）</li>
        </ul>
        <h4>二叉排序树（BST）与平衡二叉树</h4>
        <ul>
          <li>BST：左子树 &lt; 根 &lt; 右子树，查找效率 O(log n)，最坏 O(n)</li>
          <li>AVL 树：任一结点左右子树高度差 ≤ 1，查找稳定 O(log n)</li>
        </ul>`
      },
      {
        title: '3.3 图',
        html: `<h3>3.3 图</h3>
        <h4>基本概念（真题考点）</h4>
        <div class="formula">n 个顶点的边数：
无向完全图：n(n−1)/2 条边
有向完全图：n(n−1) 条边
无向连通图 G：最少 n−1 条边（树），最多 n(n−1)/2 条边</div>
        <div class="callout exam"><div class="callout-title">🎯 真题</div>"某简单无向连通图 G 的顶点数为 n，则 G 最少和最多分别有（ ）条边" → 最少 n−1，最多 n(n−1)/2。</div>
        <ul>
          <li><strong>度</strong>：无向图中顶点的边数；有向图分<strong>出度</strong>（发出边）和<strong>入度</strong>（进入边），度 = 出度 + 入度</li>
          <li>邻接矩阵中：第 i 行非 0 元素个数 = 顶点 i 的<strong>出度</strong>，第 j 列 = 入度</li>
          <li><strong>连通分量</strong>：无向图的极大连通子图；<strong>强连通分量</strong>：有向图的极大强连通子图</li>
          <li><strong>网</strong>：边带权值的图</li>
        </ul>
        <h4>存储方式</h4>
        <ul>
          <li><strong>邻接矩阵</strong>：二维数组，适合稠密图，空间 O(n²)。无向图的邻接矩阵对称</li>
          <li><strong>邻接表</strong>：链表数组，适合稀疏图，空间 O(n+e)</li>
        </ul>
        <h4>遍历</h4>
        <ul>
          <li><strong>深度优先搜索（DFS）</strong>：类似树的前序遍历，用栈</li>
          <li><strong>广度优先搜索（BFS）</strong>：类似树的层次遍历，用队列</li>
        </ul>
        <h4>最小生成树（Prim 与 Kruskal）</h4>
        <ul>
          <li><strong>Prim</strong>：从某点出发，每次选与当前生成树相连的最小边，适合稠密图</li>
          <li><strong>Kruskal</strong>：按权值从小到大选边，避开回路，适合稀疏图</li>
          <li>n 个顶点的最小生成树有 <strong>n-1</strong> 条边</li>
        </ul>
        <h4>拓扑排序与关键路径</h4>
        <ul>
          <li><strong>AOV 网</strong>（顶点表示活动）→ 拓扑排序。若存在有向环则无法完成拓扑排序</li>
          <li><strong>AOE 网</strong>（边表示活动）→ 关键路径。关键路径是<strong>最长路径</strong>，决定项目最短工期</li>
          <li>关键活动：最早开始时间 = 最迟开始时间的活动</li>
        </ul>
        <h4>最短路径</h4>
        <ul><li><strong>Dijkstra</strong>：单源最短路径（一个点到其他所有点），贪心策略</li><li><strong>Floyd</strong>：任意两点间最短路径，动态规划</li></ul>`
      },
      {
        title: '3.4 查找与排序',
        html: `<h3>3.4 查找与排序</h3>
        <h4>查找</h4>
        <ul>
          <li><strong>顺序查找</strong>：O(n)，平均查找长度 ASL = (n+1)/2</li>
          <li><strong>二分查找</strong>：O(log n)，前提是<strong>有序顺序表</strong>（必须有序且顺序存储）。查找过程可用一棵<strong>判定树</strong>描述，判定树是平衡二叉树</li>
          <li><strong>哈希查找</strong>：O(1) 理想情况。哈希函数构造：直接定址、除留余数、平方取中。冲突处理：<strong>线性探测法、伪随机数法、再散列法、链地址法</strong></li>
        </ul>
        <h4>排序算法对比（必背表）</h4>
        <table>
          <tr><th>排序</th><th>平均时间</th><th>最坏</th><th>空间</th><th>稳定性</th></tr>
          <tr><td>直接插入</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>稳定</td></tr>
          <tr><td>希尔排序</td><td>O(n^1.3)</td><td>—</td><td>O(1)</td><td>不稳定</td></tr>
          <tr><td>冒泡排序</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>稳定</td></tr>
          <tr><td>快速排序</td><td>O(n log n)</td><td>O(n²)</td><td>O(log n)</td><td>不稳定</td></tr>
          <tr><td>简单选择</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>不稳定</td></tr>
          <tr><td>堆排序</td><td>O(n log n)</td><td>O(n log n)</td><td>O(1)</td><td>不稳定</td></tr>
          <tr><td>归并排序</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n)</td><td>稳定</td></tr>
          <tr><td>基数排序</td><td>O(d(n+r))</td><td>O(d(n+r))</td><td>O(n+r)</td><td>稳定</td></tr>
        </table>
        <p style="color:var(--muted);font-size:0.9em">基数排序：d 为关键字位数，r 为基数（如十进制 r=10）。它<strong>不基于关键字比较</strong>，适合元素多、关键字少的序列。</p>
        <div class="callout exam"><div class="callout-title">🎯 高频结论</div>① 平均最快：快速排序；② 最坏仍是 O(n log n)：堆排序、归并排序；③ 稳定排序：插入、冒泡、归并、基数（真题考过"哪个是稳定排序"→冒泡）；④ 空间 O(1)：插入、冒泡、选择、希尔、堆；⑤ 插入、冒泡在<strong>基本有序</strong>时可达 O(n)。</div>`
      },
      {
        title: '3.5 算法策略与复杂度',
        html: `<h3>3.5 算法策略与复杂度</h3>
        <h4>时间复杂度</h4>
        <p>关注循环层数与规模增长关系：单层循环 O(n)，双层嵌套 O(n²)，每层减半 O(log n)。</p>
        <h4>五大算法策略</h4>
        <ul>
          <li><strong>分治法</strong>：把问题分成若干结构相似的子问题，递归求解再合并。典型：快速排序、归并排序、二分查找</li>
          <li><strong>贪心法</strong>：每步都选当前最优，不求全局最优。典型：Prim、Kruskal、Dijkstra、哈夫曼编码</li>
          <li><strong>动态规划</strong>：记录子问题结果避免重复计算，自底向上。典型：背包问题、Floyd、最长公共子序列</li>
          <li><strong>回溯法</strong>：试探 + 失败回退，深度优先搜索解空间树。典型：八皇后、迷宫</li>
          <li><strong>分支限界法</strong>：广度优先搜索解空间树，用限界函数剪枝</li>
        </ul>
        <div class="callout tip"><div class="callout-title">💡 区分贪心与动态规划</div>贪心：当前最优，不回头；动态规划：记录所有子问题最优解，全局最优。能用贪心的问题通常有"最优子结构 + 贪心选择性质"。</div>
        <h4>算法的 5 个特性与复杂度阶</h4>
        <ul>
          <li>算法 5 特性：<strong>有穷性、确定性、可行性、输入、输出</strong></li>
          <li>复杂度增长率排序：O(1) &lt; O(log₂n) &lt; O(n) &lt; O(nlog₂n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ)</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第110、114页；B-《32小时通关》第8小时。</div>`
      },
      {
        title: '3.6 串、数组与广义表',
        html: `<h3>3.6 串、数组与广义表</h3>
        <h4>串与模式匹配</h4>
        <ul>
          <li><strong>串</strong>：仅由字符构成的有限序列。<strong>空串</strong>长度 0；<strong>空格串</strong>由空格组成（占字符长度）；<strong>子串</strong>是连续字符序列，空串是任意串的子串</li>
          <li><strong>模式匹配</strong>：找子串在主串中第一次出现的位置</li>
          <li><strong>BF 算法</strong>：朴素匹配，逐个比较，失配时主串指针回溯，最坏 O(mn)</li>
          <li><strong>KMP 算法</strong>：改进点——失配时<strong>主串指针不回溯</strong>，利用"部分匹配"把模式串向右滑动。关键是构造 next 数组</li>
        </ul>
        <h4>数组存储地址计算（真题计算题）</h4>
        <div class="formula">二维数组 A[m][n]，每元素占 L 个单元，首元素地址 Loc(a₁₁)：
行主序：Loc(aᵢⱼ) = Loc(a₁₁) + [(i−1)×n + (j−1)] × L
列主序：Loc(aᵢⱼ) = Loc(a₁₁) + [(j−1)×m + (i−1)] × L</div>
        <div class="callout"><div class="callout-title">⚠️ 小心教辅笔误</div>B-《32小时通关》第48页列主序公式第二个系数误写为 (j−1)，正确应为 <strong>(i−1)</strong>。已对照 A 级教材标准公式修正，记入 ERRATA。</div>
        <h4>矩阵与广义表</h4>
        <ul>
          <li><strong>特殊矩阵</strong>（对称/三角/对角）：元素分布有规律，可压缩存储</li>
          <li><strong>稀疏矩阵</strong>：非零元素远少于零且无规律，用<strong>三元组</strong>（行，列，值）存储</li>
          <li><strong>广义表</strong>：线性表的推广，元素可以是单元素（原子）或子表。记 LS=(a₁,…,aₙ)</li>
          <li><strong>长度</strong> = 最外层元素个数；<strong>深度</strong> = 括号的最大重数（原子深度 0，空表深度 1）</li>
          <li><strong>head(LS)</strong> 取表头（第一个元素，可为子表）；<strong>tail(LS)</strong> 取表尾（其余元素构成的表，<strong>必是表</strong>）</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第102–103页；B-《32小时通关》第47–49页；A 级教材第3章。</div>`
      },
      {
        title: '3.7 算法拓展：概率、近似与智能优化',
        html: `<h3>3.7 算法拓展</h3>
        <h4>概率算法（四类，真题考概念辨析）</h4>
        <ul>
          <li><strong>数值概率算法</strong>：求数值问题的近似解</li>
          <li><strong>蒙特卡洛算法</strong>：求精确解，但<strong>可能</strong>以小概率出错</li>
          <li><strong>拉斯维加斯算法</strong>：<strong>不会</strong>得到错误解（要么正确要么不给出）</li>
          <li><strong>舍伍德算法</strong>：<strong>总能</strong>求得一个正确解</li>
        </ul>
        <div class="callout tip"><div class="callout-title">💡 易混辨析</div>蒙特卡洛 = 可能错；拉斯维加斯 = 绝不错（可能算不出）；舍伍德 = 一定对。关键词抓"是否会出错"。</div>
        <h4>近似算法</h4>
        <ul>
          <li>放弃最优解，用<strong>近似最优解</strong>换取时间复杂度降低</li>
          <li>两个衡量标准：时间复杂度必须是<strong>多项式阶</strong>；解的近似程度（与最优解的差有界）</li>
        </ul>
        <h4>数据挖掘算法</h4>
        <ul>
          <li><strong>分类</strong>（有监督）：决策树、朴素贝叶斯、BP、SVM</li>
          <li><strong>关联规则</strong>（无监督）：Apriori、FP-growth（啤酒尿布）</li>
          <li><strong>聚类</strong>（无监督）：物以类聚，分划分/层次/密度/网格方法</li>
        </ul>
        <h4>智能优化算法</h4>
        <ul>
          <li><strong>遗传算法</strong>：模拟"优胜劣汰、适者生存"</li>
          <li><strong>模拟退火</strong>：模拟物理退火，加温→等温→冷却三阶段</li>
          <li><strong>禁忌搜索</strong>：模拟人类智力，局部邻域搜索的扩展</li>
          <li><strong>蚁群算法</strong>：找优化路径的概率型算法；<strong>粒子群</strong>：模拟鸟群觅食</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第115–117页；A 级教材第3章"算法分析"。</div>`
      }
    ],
    quiz: [
      { q: '设一棵二叉树有 10 个度为 2 的结点，则该二叉树中叶子结点的个数为（ ）。', options: ['9', '10', '11', '12'], answer: 2, explain: '由性质 n0 = n2 + 1，叶子结点数 = 10 + 1 = 11。' },
      { q: '下列排序算法中，最坏情况下时间复杂度仍为 O(n log n) 且空间复杂度为 O(1) 的是（ ）。', options: ['快速排序', '归并排序', '堆排序', '冒泡排序'], answer: 2, explain: '堆排序最坏 O(n log n) 且空间 O(1)；归并排序空间 O(n)；快排最坏 O(n²)。' },
      { q: '若对一棵二叉排序树进行（ ）遍历，可得到一个有序序列。', options: ['前序', '中序', '后序', '层次'], answer: 1, explain: '二叉排序树左子树 < 根 < 右子树，中序遍历（左根右）结果为递增有序序列。' },
      { q: '已知树 T 的度为 4，度 4 的结点 7 个、度 3 的 5 个、度 2 的 8 个、度 1 的 10 个，则叶子结点数是（ ）。', options: ['30', '35', '40', '49'], answer: 2, explain: 'n₀ = 1 + (4−1)×7 + (3−1)×5 + (2−1)×8 + 0×10 = 1+21+10+8 = 40。（2022年真题）', source: 'B+《2022上半年真题》' },
      { q: '某简单无向连通图 G 有 n 个顶点，则 G 最少和最多分别有（ ）条边。', options: ['n−1 和 n(n−1)/2', 'n 和 n(n−1)', 'n−1 和 n(n−1)', 'n 和 n(n−1)/2'], answer: 0, explain: '连通图最少是树，n−1 条边；最多是无向完全图，n(n−1)/2 条边。', source: 'B+《2022下半年真题》' },
      { q: '下列排序算法中，属于稳定排序的是（ ）。', options: ['快速排序', '堆排序', '冒泡排序', '简单选择排序'], answer: 2, explain: '冒泡、直接插入、归并、基数是稳定排序；快排、堆、选择、希尔不稳定。（2022年真题）', source: 'B+《2022上半年真题》' },
      { q: 'KMP 算法相比朴素模式匹配算法的主要改进是（ ）。', options: ['主串指针失配时不回溯', '模式串指针失配时不回溯', '不需要构造 next 数组', '时间复杂度降为 O(1)'], answer: 0, explain: 'KMP 失配时利用部分匹配结果滑动模式串，主串指针不回溯，避免重复比较。' },
      { q: '广义表 LS=(a,(b,c)) 的长度和深度分别是（ ）。', options: ['2 和 2', '2 和 3', '3 和 2', '4 和 2'], answer: 0, explain: '长度是最外层元素个数（a 和子表 (b,c) 共 2 个）；深度是括号最大重数（2 层）。' },
      { q: '拉斯维加斯算法的特点是（ ）。', options: ['可能给出错误解', '总能求得正确解', '绝不会得到不正确解', '只求数值近似解'], answer: 2, explain: '拉斯维加斯算法绝不会得到错误解（要么正确要么无解）；蒙特卡洛可能出错；舍伍德总能求得正确解。' }
    ]
  },

  {
    id: 'm4', title: '操作系统', icon: '⚙️', score: 6, level: '高',
    desc: 'OS概述、进程/PV/线程/资源图、死锁、存储、文件、设备(I/O与磁盘)、作业管理——PV、信号量范围、线程共享、段页式是必考。',
    sections: [
      {
        title: '4.0 操作系统概述（先建立框架）',
        html: `<h3>4.0 操作系统概述</h3>
        <div class="callout tip"><div class="callout-title">🧠 先看清全貌</div>操作系统就是"管家"：对内管好硬件软件资源提高效率，对外给用户一个好用的界面。它五大管理职能——<strong>进程、存储、文件、设备、作业</strong>管理，本章后面的小节就是逐个拆开讲。</div>
        <h4>两大作用</h4>
        <ul>
          <li>通过<strong>资源管理</strong>提高计算机系统效率</li>
          <li>改善人机界面，向用户提供友好工作环境</li>
        </ul>
        <h4>四个特征（易考多选）</h4>
        <p><strong>并发性、共享性、虚拟性、不确定性</strong>。其中并发≠并行：并发是宏观同时（交替执行），并行是真正同时（多核）。</p>
        <h4>五大功能</h4>
        <p>进程管理、存储管理、文件管理、设备管理、作业管理。</p>
        <h4>分类</h4>
        <p>批处理、分时（时间片轮转）、实时（快速响应）、网络、分布式、微机、嵌入式。微内核 OS 把非核心功能移到用户态，只留核心在内核态。</p>
        <div class="callout"><div class="callout-title">📌 计算机启动流程</div>BIOS → 主引导记录（MBR）→ 操作系统。来源：C+《三色笔记》第61页；B-《32小时通关》第61页。</div>`
      },
      {
        title: '4.1 进程与 PV 操作（核心难点 · 讲透样板）',
        html: `<h3>4.1 进程与 PV 操作</h3>
        <div class="callout tip"><div class="callout-title">🧠 L1 先建立直觉</div>把信号量想象成"门口取号机"：<strong>P 是进来取号，没号就排队等；V 是出去还号，顺便叫醒一个排队的人</strong>。互斥就是"一次只放一个人进去"，同步就是"前一个干完才叫后一个"。</div>

        <h4>L2 精确定义</h4>
        <h5>进程的组成</h5>
        <p>进程 = <strong>程序 + 数据 + 进程控制块 PCB</strong>。<strong>PCB 是进程存在的唯一标志</strong>（A 级教材书页187）。程序部分可多个进程共享（可再入/纯代码），数据是进程私有的。</p>

        <h5>进程三态转换</h5>
        <div class="formula">就绪 →（被调度）→ 运行 →（时间片到）→ 就绪
运行 →（等待 I/O / 事件）→ 阻塞 →（事件完成）→ 就绪</div>
        <p>注意方向：<strong>阻塞态不能直接回运行态</strong>，必须先经过就绪态排队。这是选择题高频陷阱。</p>

        <h5>五态模型（多了"挂起"）</h5>
        <p>三态基础上引入<strong>挂起</strong>（人为干预、内存不足时把进程换出到外存）：静止就绪、静止阻塞。<strong>挂起不能立即运行，必须先激活回活跃态</strong>。五种状态：运行、活跃就绪、活跃阻塞、静止就绪、静止阻塞（A 级教材书页189 图4-5）。</p>

        <h5>前趋图与进程资源图</h5>
        <ul>
          <li><strong>前趋图</strong>：表示任务间的并行与先后顺序（有向无环图）</li>
          <li><strong>进程资源图</strong>：P 指进程，R 指资源（方框内圆点数=资源个数）。R→P 表示已分配，P→R 表示请求。<strong>阻塞节点</strong>=所求资源已全部分配完；<strong>所有进程都是阻塞节点 → 死锁</strong></li>
        </ul>

        <h5>进程调度算法</h5>
        <ul>
          <li>先来先服务 FCFS、时间片轮转（固定/可变）、优先级调度、<strong>多级反馈调度</strong>（综合最优）</li>
          <li>三级调度：高级（作业）/中级（挂起）/低级（进程）</li>
        </ul>

        <h5>信号量的两类用途</h5>
        <table>
          <tr><th>类型</th><th>初值</th><th>作用</th><th>典型场景</th></tr>
          <tr><td>互斥信号量</td><td>1</td><td>保证同一时刻只有一个进程进入临界区</td><td>共享打印机、共享变量</td></tr>
          <tr><td>同步信号量</td><td>0 或资源数</td><td>协调先后顺序，表达"等某人做完"</td><td>生产者-消费者、缓冲区空/满</td></tr>
        </table>
        <div class="formula">P(S)：S = S - 1；若 S &lt; 0，本进程阻塞（没号了，去排队）
V(S)：S = S + 1；若 S ≤ 0，唤醒一个等待该信号量的进程（还号并叫人）</div>
        <p>S &gt; 0 表示可用资源数；S &lt; 0 其绝对值是等待进程数。<strong>P/V 必须成对出现，且都是原子操作</strong>（不可分割）。</p>
        <p><strong>同步 vs 互斥</strong>（教材原话）：同步是合作进程间的<strong>直接</strong>制约问题；互斥是申请临界资源进程间的<strong>间接</strong>制约问题。</p>
        <div class="callout exam"><div class="callout-title">🎯 信号量取值范围（2020 下半年真题）</div>n 个进程共享资源 R，R 可用数为 m：信号量初值 = m，最多有 (n−m) 个进程阻塞，故 S 的范围是 <strong>−(n−m) ~ m</strong>。<br>例：n≥5 个进程共享 5 个资源 → 范围 −(n−5) ~ 5。</div>

        <h4>L3 真题怎么考</h4>
        <ol>
          <li><strong>上午单选</strong>：给一段 PV 代码，问"信号量 S 的初值应为多少""S 的含义是什么""空白处填 P 还是 V"</li>
          <li><strong>上午单选</strong>：给进程状态转换图，问"哪种转换不可能发生"</li>
          <li><strong>下午偶尔</strong>：结合生产者-消费者伪代码填空</li>
        </ol>
        <div class="callout exam"><div class="callout-title">🎯 四步解题法（背下来）</div>
          <strong>① 判类型</strong>：是"互斥"（抢一个资源）还是"同步"（等一个事件）？<br>
          <strong>② 定初值</strong>：互斥 = 1；同步 = 0（等事件）或 n（数资源）<br>
          <strong>③ 排 P 序</strong>：<em>先 P 资源信号量，后 P 互斥信号量</em>（反了会死锁）<br>
          <strong>④ 配 V 序</strong>：临界区出来先 V(mutex)，再 V(另一信号量)</div>
        <h5>样板：生产者-消费者</h5>
        <div class="code">mutex = 1;   // 互斥：缓冲区同一时刻只准一人操作
empty = n;   // 同步：空缓冲区个数
full  = 0;   // 同步：满缓冲区个数

producer() {
  while (1) {
    生产一个产品;
    P(empty);   // 先申请空位（资源信号量）
    P(mutex);   // 再抢缓冲区（互斥信号量）
    放入产品;
    V(mutex);   // 先释放缓冲区
    V(full);    // 再通知消费者有货了
  }
}
consumer() {
  while (1) {
    P(full);    // 先申请产品
    P(mutex);   // 再抢缓冲区
    取出产品;
    V(mutex);
    V(empty);   // 通知生产者有位子了
  }
}</div>

        <h4>L4 高频陷阱</h4>
        <ul>
          <li>❌ 先 P(mutex) 再 P(empty)：占着缓冲区等空位，而空位要靠消费者释放，消费者又进不来 → <strong>死锁</strong></li>
          <li>❌ 记成"阻塞→运行"：必须经过就绪态，不能直接跳</li>
          <li>❌ 混淆 S 的正负含义：S&gt;0 是资源数，S&lt;0 绝对值才是等待人数</li>
        </ul>
        <div class="callout warn"><div class="callout-title">🔑 记忆口诀</div>"<strong>资源在前，互斥在后；出区先放互斥，再放资源</strong>"。P 序反了死锁，V 序反了不一定死锁但会低效。</div>

        <h4>补充：线程（2020 下半年真题）</h4>
        <p>引入线程后：<strong>线程是独立调度的最小单位，进程是拥有资源的最小单位</strong>。</p>
        <ul>
          <li>线程<strong>共享</strong>进程的：代码、全局变量、打开的文件、公共资源</li>
          <li>线程<strong>私有</strong>（不共享）的：<strong>栈指针</strong>、寄存器、线程控制块等标识数据</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 真题陷阱</div>"线程 T1、T2 可以共享 T3 的<strong>栈指针</strong>" —— <strong>错误</strong>。栈指针是线程私有，代码/文件/全局变量才共享。</div>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第64页；B-《32小时通关》第61页；A 级教材第4章；真题 2020年11-28。</div>`,
        examPattern: '上午单选高频（进程状态、信号量初值、PV 填空、线程共享），下午偶考生产者-消费者伪代码',
        source: 'A 级教材第4章 + C+笔记61-64页；真题 2020年11-27/28 已核对'
      },
      {
        title: '4.2 死锁',
        html: `<h3>4.2 死锁</h3>
        <h4>死锁产生的四个必要条件</h4>
        <ol>
          <li><strong>互斥条件</strong>：资源不能共享</li>
          <li><strong>请求和保持条件</strong>：持有资源的同时请求新资源</li>
          <li><strong>不可剥夺条件</strong>：资源不能被强行抢占</li>
          <li><strong>环路等待条件</strong>：进程形成环形等待链</li>
        </ol>
        <p>四个条件<strong>同时满足</strong>才会死锁，破坏任一条件即可预防。</p>
        <h4>银行家算法（必考计算）</h4>
        <p>核心思想：分配资源前先"试探"，检查分配后系统是否仍处于<strong>安全状态</strong>（存在一个安全序列，使所有进程都能完成）。若安全则分配，否则拒绝。</p>
        <div class="formula">Need[i][j] = Max[i][j] - Allocation[i][j]
找安全序列：从 Finish=false 的进程中找 Need ≤ Work 的，
执行后 Work += Allocation，重复直到全部 Finish=true</div>
        <h4>死锁计算问题（真题计算）</h4>
        <div class="formula">n 个进程，每个都需要 R 个同类资源：
发生死锁的最大资源数 = n × (R − 1)
不发生死锁的最小资源数 = n × (R − 1) + 1</div>
        <p>原理：若每个进程都差 1 个资源（各持 R−1 个）就都堵住 → 死锁；再多给 1 个，必有一个进程能完成并释放 → 打破死锁。</p>
        <h4>死锁处理策略</h4>
        <ul><li>预防：静态策略，破坏必要条件</li><li>避免：银行家算法，动态检查</li><li>检测与解除：允许死锁发生，检测到后撤销进程或剥夺资源</li></ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第63–64页；B-《32小时通关》第64–65页（银行家算法例题）。</div>`
      },
      {
        title: '4.3 存储管理',
        html: `<h3>4.3 存储管理</h3>
        <h4>存储结构层次</h4>
        <p>寄存器 → Cache → 主存 → 外存（速度递减、容量递增）。<strong>Cache 与主存的地址映像是硬件自动完成的</strong>（真题）。虚拟地址 = 相对地址 = 逻辑地址。</p>
        <h4>分区分配（早期方案）</h4>
        <ul>
          <li>固定分区、可变分区；可变分区算法：首次适应、循环首次适应、<strong>最佳适应、最差适应</strong></li>
        </ul>
        <h4>分页与分段</h4>
        <ul>
          <li><strong>分页</strong>：按固定大小划分，由系统决定，目的是提高内存利用率。地址 = 页号 + 页内偏移</li>
          <li><strong>分段</strong>：按程序逻辑结构划分，由程序员决定，便于共享和保护。地址 = 段号 + 段内偏移，<strong>段内偏移不能超过段长，否则越界</strong></li>
          <li><strong>段页式</strong>：先分段再分页，结合两者优点</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 段页式地址计算（真题）</div>地址由"段号|页号|页内偏移"三段位数组成：页内地址 12 位 → 页大小 2¹²=4K；页号 12 位 → 每段最多 2¹²=4096 页；段号 8 位 → 最多 2⁸=256 段。注意是"<strong>每段最大只许</strong>"而非"均为"。</div>
        <h4>快表（重要）</h4>
        <ul>
          <li>快表是<strong>相联存储器</strong>，按内容并行查找，存当前最活跃的少数页表项</li>
          <li>慢表（页表在内存）：需访问<strong>两次</strong>内存；快表（页表在 Cache）：一次 Cache + 一次内存，更快</li>
        </ul>
        <h4>虚拟存储</h4>
        <ul>
          <li>依据<strong>局部性原理</strong>：时间局部性（刚访问的很可能再访问）、空间局部性（邻近的很可能被访问）</li>
          <li>实现方式：请求分页、请求分段、段页式</li>
        </ul>
        <h4>页面置换算法（必考）</h4>
        <ul>
          <li><strong>最佳置换（OPT）</strong>：淘汰以后最长时间不用的页，理论上最优但无法实现</li>
          <li><strong>先进先出（FIFO）</strong>：淘汰最早进入的页，可能产生 Belady 异常（页面增多缺页反而增加）</li>
          <li><strong>最近最久未用（LRU）</strong>：淘汰最长时间未被访问的页，效果接近 OPT，<strong>不会产生 Belady 异常</strong></li>
          <li><strong>NRU（最近未用）</strong>：用访问位/修改位选择淘汰页</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第64–65页；B-《32小时通关》第61–62页；A 级教材第4章。</div>`
      },
      {
        title: '4.4 文件管理',
        html: `<h3>4.4 文件管理</h3>
        <h4>文件的物理结构</h4>
        <ul>
          <li><strong>顺序结构</strong>：连续存放，适合顺序访问，支持随机访问，但不便扩充</li>
          <li><strong>链接结构</strong>：用指针链接，适合顺序访问，<strong>不支持随机访问</strong></li>
          <li><strong>索引结构</strong>：建立索引表，<strong>支持随机访问</strong></li>
        </ul>
        <h4>索引文件结构（真题计算）</h4>
        <div class="formula">典型 13 个地址项（iaddr[0..12]）：
0–9 直接索引：10 块
10 一级间接：每块存 k 个地址 → k 块
11 二级间接：k² 块；12 三级间接：k³ 块
（k = 索引块大小 ÷ 地址大小，如 1KB÷4B = 256）</div>
        <div class="callout exam"><div class="callout-title">🎯 真题</div>索引块和数据块均 1KB，每地址项 4B，8 个地址项中 0–4 直接（5 块）、5–6 一级间接、7 二级间接。逻辑块 4 走直接，块 5 走一级间接（因直接只有 0–4）。最大文件 = 5 + 256 + 256² 块。</div>
        <h4>树形目录与路径</h4>
        <ul>
          <li>绝对路径：从根目录开始；相对路径：从当前目录开始</li>
          <li><strong>全文件名 = 路径 + 文件名</strong>（路径本身不含最后的文件名）</li>
          <li><strong>文件共享</strong>：硬链接（同一 inode，删一个仍可访问）、符号链接/软链接（存路径，指向的文件删了就失效）</li>
        </ul>
        <h4>空闲存储空间管理（四法）</h4>
        <ul>
          <li>空闲区表法、空闲链表法、<strong>成组链接法</strong>（结合前两者，UNIX 用）、<strong>位示图法</strong></li>
        </ul>
        <h4>位示图（高频计算）</h4>
        <p>用二进制位表示磁盘块是否空闲，0 空闲 1 已分配。块从 0 编号时：<code>字号 = ⌊块号 / 字长⌋</code>，<code>位号 = 块号 mod 字长</code>。真题注意"块从 0 编号"时要先 +1 再算。</p>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第66–67页；B-《32小时通关》第62–63页；真题 2020年11月索引节点题。</div>`
      },
      {
        title: '4.5 设备管理（I/O 与磁盘，含丰沛考点）',
        html: `<h3>4.5 设备管理</h3>
        <h4>设备分类</h4>
        <ul>
          <li>按数据组织：<strong>块设备</strong>（磁盘，按块）、<strong>字符设备</strong>（键盘，按字符）</li>
          <li>按资源分配：独占设备、共享设备、<strong>虚拟设备</strong>（SPOOLING 实现）</li>
        </ul>
        <h4>四种 I/O 控制方式（真题辨析）</h4>
        <table>
          <tr><th>方式</th><th>特点</th><th>适用场景</th></tr>
          <tr><td>程序查询</td><td>CPU 主动轮询，效率极低</td><td>简单设备</td></tr>
          <tr><td>程序中断</td><td>外设完成发中断通知 CPU，效率较高</td><td>键盘等实时性场景</td></tr>
          <tr><td>DMA</td><td>主存与外设间直接通路，CPU 只做初始化</td><td>磁盘等高速设备</td></tr>
          <tr><td>通道</td><td>专门通道处理器管理 I/O，CPU 最省力</td><td>大型系统</td></tr>
        </table>
        <div class="callout exam"><div class="callout-title">🎯 高频辨析</div>CPU 响应 <strong>DMA 请求</strong>在<strong>总线周期结束</strong>时；响应<strong>中断请求</strong>在<strong>一条指令执行结束</strong>时。多级中断用<strong>堆栈</strong>保护断点和现场（真题）。中断向量提供中断服务程序入口地址。</div>
        <h4>SPOOLING 技术（虚拟设备）</h4>
        <p>在磁盘上建<strong>输入井和输出井</strong>作为缓冲，把独占设备（打印机）改造成可共享的虚拟设备——每个进程都觉得自己独占一台打印机。</p>
        <h4>磁盘结构与调度</h4>
        <ul>
          <li>盘面 → 同心圆<strong>磁道</strong> → <strong>扇区</strong>。存取时间 = <strong>寻道时间</strong>（磁头移到磁道，<strong>耗时最长</strong>）+ 等待时间（旋转到扇区）+ 传输时间</li>
        </ul>
        <div class="formula">磁盘调度算法：
FCFS 先来先服务：公平但效率低
SSTF 最短寻道时间优先：可能"饥饿"（远处进程饿死）
SCAN 扫描/电梯算法：双向移动，无饥饿
CSCAN 单向扫描：只单向移动</div>
        <div class="callout"><div class="callout-title">📌 来源</div>C+《三色笔记》第67–68页；B-《32小时通关》第62页；A 级教材第4章。</div>`
      },
      {
        title: '4.6 作业管理',
        html: `<h3>4.6 作业管理</h3>
        <h4>作业的四个状态</h4>
        <p><strong>提交 → 后备 → 执行 → 完成</strong>。作业控制块 JCB 是作业存在的标志。</p>
        <h4>作业调度算法</h4>
        <ul>
          <li>先来先服务 FCFS、短作业优先 SJF、优先级调度</li>
          <li><strong>响应比高者优先 HRRN</strong>：响应比 = 1 + 等待时间 / 要求服务时间（兼顾等待短的和高效率的，避免饥饿）</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 来源</div>B-《32小时通关》第63页 4.6 作业管理。</div>`
      }
    ],
    quiz: [
      { q: '进程从阻塞状态转换到就绪状态，是由于（ ）。', options: ['被调度程序选中', '时间片用完', '等待的事件已发生', '执行了 P 操作'], answer: 2, explain: '阻塞→就绪是因为等待的事件（如 I/O 完成）发生。注意阻塞不能直接转运行。' },
      { q: '下列页面中，（ ）算法可能产生 Belady 异常。', options: ['OPT', 'LRU', 'FIFO', 'LFU'], answer: 2, explain: 'FIFO 算法可能出现分配的物理块增多但缺页次数反而增加的 Belady 异常。' },
      { q: '死锁产生的必要条件不包括（ ）。', options: ['互斥条件', '请求和保持条件', '不可剥夺条件', '同步条件'], answer: 3, explain: '死锁四个必要条件：互斥、请求和保持、不可剥夺、环路等待。同步不是。' },
      { q: '系统有 n（n≥5）个进程共享资源 R，R 可用数为 5，采用 PV 操作，信号量 S 的取值范围是（ ）。', options: ['−1~n−1', '−5~5', '−(n−1)~1', '−(n−5)~5'], answer: 3, explain: '初值=资源数5，最多 n−5 个进程阻塞，故范围 −(n−5)~5。（2020下半年真题）', source: 'B+《2020下半年真题》' },
      { q: '在支持多线程的操作系统中，进程 P 创建线程 T1、T2、T3，下列叙述错误的是（ ）。', options: ['T1、T2、T3 可共享进程 P 的代码', 'T1、T2 可共享 T3 的栈指针', 'T1、T2、T3 可共享 P 打开的文件', 'T1、T2、T3 可共享 P 的全局变量'], answer: 1, explain: '栈指针是线程私有，不能共享；代码/文件/全局变量共享。（2020下半年真题）', source: 'B+《2020下半年真题》' },
      { q: '系统有 n 个进程，每个进程都需要 R 个资源，则不发生死锁所需的最小资源数是（ ）。', options: ['n×(R−1)', 'n×(R−1)+1', 'n×R', 'n×R+1'], answer: 1, explain: '每个进程各持 R−1 个会全堵住，再多 1 个必有一进程能完成。最小 n(R−1)+1。' },
      { q: '计算机响应 DMA 请求的时机是（ ）。', options: ['一条指令执行结束时', '总线周期结束时', '时钟周期结束时', '任意时刻'], answer: 1, explain: 'DMA 在总线周期结束时响应；中断在一条指令执行结束时响应。' },
      { q: '为实现多级中断、保存程序现场信息，最有效的方法是使用（ ）。', options: ['队列', '堆栈', '链表', '数组'], answer: 1, explain: '多级中断嵌套用堆栈保存断点和现场，后进先出正好匹配嵌套返回顺序。（2022上半年真题）', source: 'B+《2022上半年真题》' },
      { q: '下列磁盘调度算法中，可能产生"饥饿"现象的是（ ）。', options: ['FCFS', 'SSTF', 'SCAN', 'CSCAN'], answer: 1, explain: 'SSTF 总选最近磁道，远处请求可能永远得不到服务（饥饿）。SCAN/CSCAN 无饥饿。' },
      { q: '计算机启动的基本流程是（ ）。', options: ['BIOS→主引导记录→操作系统', '操作系统→BIOS→主引导记录', '主引导记录→BIOS→操作系统', 'BIOS→操作系统→主引导记录'], answer: 0, explain: '加电先执行 BIOS，再读主引导记录 MBR，最后加载操作系统。' }
    ]
  },

  {
    id: 'm5', title: '数据库系统', icon: '🗄️', score: 6, level: '高',
    desc: 'E-R 模型、关系代数、SQL、范式、并发控制、分布式数据库——上午 6 分 + 下午数据库设计必答题，双重重要。',
    sections: [
      {
        title: '5.1 数据库基础与 E-R 模型',
        html: `<h3>5.1 数据库基础与 E-R 模型</h3>
        <h4>基本概念</h4>
        <ul>
          <li><strong>DBS（数据库系统）</strong> = 数据库 + 硬件 + 软件 + 人员（DBA、系统分析员、应用程序员、最终用户）</li>
          <li><strong>DBMS 功能</strong>：数据定义、数据库操作、运行管理、组织存储管理、建立和维护</li>
          <li><strong>DBMS 分类</strong>：关系数据库系统 RDBS、面向对象数据库系统 OODBS、对象关系数据库系统 ORDBS</li>
        </ul>
        <h4>三级模式两级映像</h4>
        <ul>
          <li><strong>概念模式</strong>（模式）：全体数据的逻辑结构和特征描述，只涉及行的描述不涉及值</li>
          <li><strong>外模式</strong>（用户模式/子模式）：用户与数据库系统的接口</li>
          <li><strong>内模式</strong>（存储模式）：数据物理结构和存储方式的描述</li>
          <li>外模式/概念模式映像 → 保证<strong>逻辑独立性</strong></li>
          <li>概念模式/内模式映像 → 保证<strong>物理独立性</strong></li>
        </ul>
        <h4>数据模型</h4>
        <ul>
          <li><strong>概念数据模型</strong>（信息模型）：按用户观点建模，如 E-R 模型，用于数据库设计</li>
          <li><strong>基本数据模型</strong>：按计算机观点建模，用于 DBMS 实现——层次（树）、网状（图）、关系（二维表）、面向对象</li>
          <li><strong>三要素</strong>：数据结构、数据操作、数据的约束条件</li>
        </ul>
        <h4>E-R 模型（下午必考）</h4>
        <ul>
          <li><strong>实体</strong>（矩形）、<strong>属性</strong>（椭圆）、<strong>联系</strong>（菱形）</li>
          <li>联系类型：1:1、1:n、m:n</li>
          <li>属性分类：<strong>简单/复合</strong>（可否再分）、<strong>单值/多值</strong>（双椭圆）、<strong>NULL 属性</strong>、<strong>派生属性</strong>（虚椭圆，可由其他属性导出，如"年龄"可由出生日期导出）</li>
          <li>扩充 E-R 模型：<strong>弱实体</strong>（双矩形，依赖其他实体存在）、特殊化、概括、聚集</li>
          <li>E-R 图转关系模式：每个实体转一个关系；1:1 联系合并到任一方；1:n 联系在 n 方加外键；<strong>m:n 联系必须单独转成关系模式</strong>，主键是双方主键的组合</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 下午题套路</div>补充 E-R 图中的实体/联系、判断联系类型、把 E-R 图转成关系模式并指出主键外键。看到 m:n 就要想到单独建表；看到"双矩形/双椭圆/虚椭圆"要能说出弱实体/多值属性/派生属性。</div>`
      },
      {
        title: '5.2 关系代数与 SQL',
        html: `<h3>5.2 关系代数与 SQL</h3>
        <h4>关系的基本概念</h4>
        <ul>
          <li><strong>元数（目/度）</strong>：属性的个数；<strong>基数</strong>：元组的个数</li>
          <li><strong>候选码</strong>：能唯一标识元组的属性或属性组；多个候选码中选定一个为<strong>主码</strong></li>
          <li><strong>主属性</strong>：包含在任何一个候选码中的属性；其余为非主属性</li>
          <li><strong>外码</strong>：不是本关系的码，但是其他关系的码</li>
          <li><strong>全码</strong>：所有属性组共同构成候选码（如"学生选课"若只有学号+课号两列时…实际全码典型例：关系模式只有码本身）</li>
          <li>三种关系类型：基本关系（基表）、查询表、<strong>视图表（虚表，只存定义）</strong></li>
        </ul>
        <h4>三类完整性约束</h4>
        <ul>
          <li><strong>实体完整性</strong>：主属性不能取空值</li>
          <li><strong>参照完整性</strong>：外码的值要么为空，要么等于被参照关系中某个元组的主码值</li>
          <li><strong>用户自定义完整性</strong>：针对具体应用的语义约束</li>
        </ul>
        <h4>关系代数运算</h4>
        <ul>
          <li><strong>5 种基本运算</strong>：并（∪）、差（−）、广义笛卡尔积（×）、投影（π，垂直选列）、选择（σ，水平选行）</li>
          <li><strong>扩展运算</strong>：交（∩）、连接（⋈）、除（÷，用于"全部/所有"类查询）</li>
          <li><strong>自然连接</strong>：按同名属性相等连接，并<strong>去掉重复列</strong></li>
          <li><strong>外连接</strong>（处理缺失信息，填 NULL）：<strong>左外连接</strong>保留左表全部元组、<strong>右外连接</strong>保留右表全部元组、<strong>全外连接</strong>两者都保留</li>
        </ul>
        <h4>SQL 体系结构与常用语句</h4>
        <ul>
          <li>SQL 三级模式对应：<strong>视图 → 外模式，基本表 → 模式，存储文件 → 内模式</strong></li>
          <li><strong>视图</strong>：从一个或多个基本表/视图导出的<strong>虚拟表</strong>，数据库只存其<strong>定义</strong>（存放在数据字典中），查询时动态生成</li>
          <li><strong>索引</strong>：CREATE [UNIQUE] [CLUSTER] INDEX——UNIQUE 唯一索引；CLUSTER 聚集索引（索引项顺序与物理顺序一致）</li>
          <li><strong>访问控制</strong>：GRANT 授权 / REVOKE 收权；WITH GRANT OPTION 允许转授；PUBLIC 授予全体用户</li>
        </ul>
        <div class="code">-- 基本查询
SELECT 列名 FROM 表名 WHERE 条件 GROUP BY 列名 HAVING 条件 ORDER BY 列名;

-- 示例：查询每个部门平均工资大于 8000 的部门
SELECT dept, AVG(salary) FROM emp
GROUP BY dept HAVING AVG(salary) > 8000;

-- 集合查询：INTERSECT 交、UNION 并、EXCEPT 差（真题考过 INTERSECT）
(SELECT 身份证号, 姓名 FROM Students WHERE 性别='女')
INTERSECT
(SELECT 身份证号, 姓名 FROM Teachers WHERE 工资>=3500);</div>
        <div class="callout warn"><div class="callout-title">⚠️ 易错点</div>① WHERE 过滤分组<strong>前</strong>的记录，HAVING 过滤分组<strong>后</strong>的组；聚合函数不能出现在 WHERE 中。② 空值在聚集函数中被忽略，但 GROUP BY 时 NULL 作为一个独立的组。③ LIKE 中 % 匹配任意串、_ 匹配单个字符。④ 视图是"虚拟表"，真题考过"数据字典中保存的是视图定义"。</div>`
      },
      {
        title: '5.3 规范化理论（重点）',
        html: `<h3>5.3 规范化理论</h3>
        <h4>函数依赖</h4>
        <ul>
          <li><strong>平凡依赖</strong>：X→Y 且 Y ⊆ X（如 学号→学号）；<strong>非平凡依赖</strong>：Y 不属于 X——讨论规范化时默认指非平凡依赖</li>
          <li><strong>完全函数依赖</strong>：属性 B 依赖于属性组 A 的整体，去掉任一真子集都不成立</li>
          <li><strong>部分函数依赖</strong>：B 只依赖于 A 的一部分（复合码时才可能出现）</li>
          <li><strong>传递函数依赖</strong>：X→Y，Y⇏X，Y→Z，则 Z 传递依赖于 X（注意 Y 不能反过来决定 X）</li>
        </ul>
        <h4>Armstrong 公理系统</h4>
        <div class="formula">三条推理规则：
A1 自反律：若 Y ⊆ X，则 X→Y
A2 增广律：若 X→Y，则 XZ→YZ
A3 传递律：若 X→Y，Y→Z，则 X→Z
三条推导规则：合并规则、伪传递规则、分解规则</div>
        <h4>求候选码（真题计算题方法）</h4>
        <div class="callout tip"><div class="callout-title">💡 实用套路</div>① 把属性按 F 中的出现情况分类：只在箭头左边出现（L 类，必在候选码中）、只在右边出现（R 类，必不在）、两边都有（LR 类）、都不出现（N 类，必在候选码中）；② L 类 + N 类属性求闭包，若已覆盖全部属性，它们就是唯一候选码；否则逐个加入 LR 类属性再试。</div>
        <h4>范式（从低到高）</h4>
        <table>
          <tr><th>范式</th><th>要求</th></tr>
          <tr><td>1NF</td><td>属性不可再分（原子性）</td></tr>
          <tr><td>2NF</td><td>在 1NF 基础上，消除非主属性对码的<strong>部分依赖</strong></td></tr>
          <tr><td>3NF</td><td>在 2NF 基础上，消除非主属性对码的<strong>传递依赖</strong></td></tr>
          <tr><td>BCNF</td><td>每个决定因素（X→Y 的 X）都必须包含码，消除主属性对码的部分和传递依赖</td></tr>
        </table>
        <p>产生冗余和异常的两个根源：<strong>部分依赖</strong>和<strong>传递依赖</strong>。规范化通过<strong>模式分解</strong>实现。</p>
        <h4>模式分解的三种等价情况</h4>
        <ul>
          <li>分解具有<strong>无损连接性</strong>（不丢失信息，可通过自然连接恢复原关系）</li>
          <li>分解<strong>保持函数依赖</strong>（F 在各子模式上的投影并起来语义等价）</li>
          <li>既无损连接又保持函数依赖（最理想）</li>
        </ul>
        <div class="callout"><div class="callout-title">📌 判断口诀</div>1NF 看属性是否原子；2NF 看是否存在"部分依赖"（复合主键时特别容易出现）；3NF 看是否存在"传递依赖"；BCNF 看所有箭头左边是否都含码。</div>`
      },
      {
        title: '5.4 并发控制与事务',
        html: `<h3>5.4 并发控制与事务</h3>
        <h4>事务的 ACID 特性</h4>
        <ul>
          <li><strong>原子性（Atomicity）</strong>：要么全做，要么全不做</li>
          <li><strong>一致性（Consistency）</strong>：事务前后数据库状态一致</li>
          <li><strong>隔离性（Isolation）</strong>：并发事务互不干扰</li>
          <li><strong>持久性（Durability）</strong>：提交后修改永久保存</li>
        </ul>
        <h4>并发引起的问题</h4>
        <ul>
          <li><strong>丢失更新</strong>：两个事务同时修改同一数据</li>
          <li><strong>脏读</strong>：读到未提交的数据</li>
          <li><strong>不可重复读</strong>：同一事务内两次读同一数据结果不同（被其他事务修改）</li>
          <li><strong>幻读</strong>：同一事务内两次查询结果集不同（被其他事务插入/删除）</li>
        </ul>
        <h4>封锁协议</h4>
        <ul>
          <li><strong>共享锁（S 锁/读锁）</strong>：加 S 锁后只能读不能改，其他事务也只能再加 S 锁</li>
          <li><strong>排他锁（X 锁/写锁）</strong>：只允许一个事务加，加 X 锁后其他事务不能加任何锁</li>
          <li><strong>三级封锁协议</strong>：一级——修改前加 X 锁直到事务结束（解决<strong>丢失修改</strong>）；二级——一级 + 读前加 S 锁读完即释放（解决<strong>读脏数据</strong>，但不保证可重复读）；三级——一级 + 读前加 S 锁直到事务结束（解决<strong>丢失修改、读脏数据、不可重复读</strong>全部三个）</li>
          <li><strong>两段锁协议</strong>：加锁阶段和解锁阶段分开，可保证可串行化调度（但不保证不发生死锁）</li>
        </ul>
        <h4>故障类型与备份恢复</h4>
        <ul>
          <li><strong>四类故障</strong>：事务内部故障（运算溢出、死锁被选为牺牲品）、系统故障/软故障（停电、OS 故障）、介质故障/硬故障（磁盘损坏，几率小但破坏性最大）、计算机病毒</li>
          <li>恢复的基本原理：<strong>建立数据冗余</strong>，手段是<strong>数据转储</strong> + <strong>登记日志文件</strong></li>
          <li>转储方式：<strong>静态</strong>（期间禁止存取/修改）/ <strong>动态</strong>（允许）；<strong>海量</strong>（每次全量）/ <strong>增量</strong>（只转上次转储后更新的数据）</li>
          <li><strong>事务恢复三步骤</strong>：反向扫描日志找该事务的更新操作 → 执行逆操作 → 继续反向扫描直到事务开始标志</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 记忆点</div>"软故障=系统故障，硬故障=介质故障；介质故障发生几率小但破坏性最大"——这三个对应关系上午直接考概念。</div>`
      },
      {
        title: '5.5 分布式数据库与数据仓库',
        html: `<h3>5.5 分布式数据库与数据仓库</h3>
        <h4>分布式数据库的四种透明性（高频选择题）</h4>
        <table>
          <tr><th>透明级别</th><th>用户不需要知道什么</th></tr>
          <tr><td><strong>分片透明</strong>（级别最高）</td><td>逻辑上访问的表具体是怎么分块存储的</td></tr>
          <tr><td><strong>复制透明</strong></td><td>数据复制到哪些节点、如何复制</td></tr>
          <tr><td><strong>位置透明</strong></td><td>数据存放的物理位置</td></tr>
          <tr><td><strong>逻辑透明</strong>（级别最低）</td><td>局部场地使用的是哪种数据模型</td></tr>
        </table>
        <h4>分布式数据库四性质</h4>
        <ul>
          <li><strong>共享性</strong>：数据存储在不同结点、数据共享</li>
          <li><strong>自治性</strong>：每结点对本地数据独立管理</li>
          <li><strong>可用性</strong>：某场地故障时可用其他场地的副本，整个系统不瘫痪（<strong>真题考过</strong>）</li>
          <li><strong>分布性</strong>：数据在不同场地上存储</li>
        </ul>
        <p>体系结构：全局外模式 → 全局概念模式 → <strong>分片模式</strong> → <strong>分布模式</strong> → 局部概念模式 → 局部内模式（全局的多四层）。</p>
        <h4>数据仓库</h4>
        <ul>
          <li><strong>四大特征</strong>：面向主题的、集成的、相对稳定的、<strong>反映历史变化</strong>的数据集合，用于支持管理决策</li>
          <li><strong>ETL</strong>：抽取 Extraction、转换 Transformation、加载 Loading</li>
          <li><strong>三类</strong>：企业仓库、数据集市、虚拟仓库</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 高频辨析</div>"分片透明 > 复制透明 > 位置透明 > 逻辑透明"——透明级别越高，用户越省心。真题常给一句描述让你选是哪种透明或哪个性质（如"副本可用"=可用性）。</div>`
      }
    ],
    quiz: [
      { q: '在 E-R 模型向关系模式转换时，m:n 联系应（ ）。', options: ['合并到任一端实体', '合并到 n 端实体', '单独转换为一个关系模式', '忽略不处理'], answer: 2, explain: 'm:n 联系必须单独转换为一个关系模式，其主键是两端实体主键的组合。' },
      { q: '关系模式 R 满足 1NF，且不存在非主属性对码的部分函数依赖，则 R 最高满足（ ）。', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: 1, explain: '消除非主属性对码的部分函数依赖即达到 2NF。' },
      { q: '事务的"要么全做，要么全不做"体现的是（ ）特性。', options: ['原子性', '一致性', '隔离性', '持久性'], answer: 0, explain: '原子性（Atomicity）要求事务是不可分割的工作单位，要么全部执行，要么全部不执行。' },
      { q: '关系模式 R<U,F>，U={A,B,C,D}，F={A→BC, B→D}，则 R 的候选码为（ ）。', options: ['A', 'B', 'C', 'D'], answer: 0, explain: 'A 只出现在依赖左部（L类）必入候选码；求闭包 A⁺={A,B,C,D} 已覆盖全部属性，故候选码唯一为 A。方法：L类+N类属性入码，求闭包验证。' },
      { q: '"当某一场地故障时，系统可以使用其他场地上的副本而不至于使整个系统瘫痪"，这是分布式数据库的（ ）。', options: ['共享性', '自治性', '可用性', '分布性'], answer: 2, explain: '可用性指某场地故障时系统可使用其他场地上的副本继续运行。（2020 下真题）' },
      { q: '为 user 表创建 user1 视图后，数据字典中保存的是（ ）。', options: ['user1 视图中的全部数据', 'user1 视图的定义', 'user 表的副本', '查询结果缓存'], answer: 1, explain: '视图是虚拟表，数据库只存放视图的定义（在数据字典中），数据仍存于基本表，查询时动态生成。（真题）' },
      { q: '三级封锁协议中，能同时防止丢失修改、读脏数据和不可重复读的是（ ）。', options: ['一级封锁协议', '二级封锁协议', '三级封锁协议', '一级加二级'], answer: 2, explain: '三级封锁协议在读数据前加 S 锁且直到事务结束才释放，可防止全部三类数据不一致。' },
      { q: '在 E-R 图中，用双椭圆表示的属性是（ ）。', options: ['派生属性', '多值属性', '复合属性', 'NULL 属性'], answer: 1, explain: 'E-R 图构件：双椭圆=多值属性，虚椭圆=派生属性，双矩形=弱实体集。' }
    ]
  },

  {
    id: 'm6', title: '计算机网络', icon: '🌐', score: 5, level: '中',
    desc: 'OSI/TCP-IP 模型、协议与端口、子网划分、设备、DHCP/VLAN/NAT/IPv6、多媒体——概念为主，子网与容量计算要练熟。',
    sections: [
      {
        title: '6.1 网络基础与 OSI/TCP-IP 模型',
        html: `<h3>6.1 网络基础与 OSI/TCP-IP 模型</h3>
        <h4>网络功能与拓扑结构</h4>
        <ul>
          <li>功能：<strong>数据通信、资源共享、负载均衡、高可靠性</strong></li>
          <li>拓扑：<strong>总线型</strong>（利用率低干扰大价格低）、<strong>星型</strong>（中央负荷大）、<strong>环型</strong>（方向固定扩充难）、树型（总线扩充）、分布式（管理难成本高）</li>
        </ul>
        <h4>OSI 七层（从下到上，真题考层-功能-设备配对）</h4>
        <table>
          <tr><th>OSI 七层</th><th>功能</th><th>典型协议/设备</th></tr>
          <tr><td>物理层</td><td>二进制比特传输</td><td>中继器、集线器 Hub（多路中继器）</td></tr>
          <tr><td>数据链路层</td><td>封装成帧、MAC 寻址</td><td>网桥、交换机（多口网桥，MAC 地址表）、PPP</td></tr>
          <tr><td>网络层</td><td>分组传输和路由选择</td><td>路由器、IP、ICMP、ARP/RARP</td></tr>
          <tr><td>传输层</td><td>端到端通信（到主机端口）</td><td>TCP、UDP</td></tr>
          <tr><td>会话层</td><td>建立/维护/结束会话</td><td>—</td></tr>
          <tr><td>表示层</td><td>格式转换、压缩、加密</td><td>—</td></tr>
          <tr><td>应用层</td><td>实现具体应用功能</td><td>HTTP、FTP、SMTP、DNS</td></tr>
        </table>
        <h4>TCP/IP 四层与关键协议</h4>
        <ul>
          <li>四层：应用层 → 传输层 → <strong>网际层</strong>（IP 层）→ <strong>网络接口层</strong></li>
          <li>网际层：<strong>IP</strong>（无连接不可靠，核心）、<strong>ICMP</strong>（检测连通性，ping 用它）、<strong>ARP</strong>（IP→物理地址）、<strong>RARP</strong>（物理地址→IP）</li>
          <li>传输层：<strong>TCP</strong> 可靠（验证机制 + <strong>三次握手</strong>建立连接）；<strong>UDP</strong> 不可靠（只管发送不确认，可能丢包），用于视频音频</li>
          <li>应用层基于 TCP（可靠）：FTP、HTTP、SMTP/POP3、Telnet；基于 UDP（不可靠）：DHCP、DNS、SNMP、TFTP</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 高频对比</div><strong>TCP</strong>：面向连接、可靠、流量/拥塞控制。<strong>UDP</strong>：无连接、不可靠、效率高。DNS 用 UDP（53 端口）是高频陷阱（部分场景 TCP，选择题默认 UDP）。</div>
        <h4>局域网与广域网协议</h4>
        <ul>
          <li>局域网：<strong>IEEE 802.3 以太网 CSMA/CD</strong>（10M→802.3u 快速 100M→802.3z 千兆）、802.5 令牌环；无线局域网 <strong>CSMA/CA</strong></li>
          <li>广域网：<strong>PPP</strong>（点对点拨号）、<strong>xDSL/ADSL</strong>（上传下载速率不对称）、DDN 数字专线、帧中继</li>
          <li><strong>DHCP</strong>：动态分配 IP，C/S 模型，<strong>租约默认 8 天</strong>，租约过半申请续租（真题考过"未获响应时获取的地址属于 169.254 自动私有地址段"）</li>
        </ul>
        <h4>常见协议与端口</h4>
        <ul><li>HTTP 80、HTTPS 443、FTP 21/20、SMTP 25、DNS 53、Telnet 23、SSH 22</li></ul>`
      },
      {
        title: '6.2 IP 地址与子网划分',
        html: `<h3>6.2 IP 地址与子网划分</h3>
        <h4>IP 地址分类</h4>
        <table>
          <tr><th>类别</th><th>首字节范围</th><th>默认掩码</th><th>用途</th></tr>
          <tr><td>A</td><td>1-126</td><td>255.0.0.0</td><td>大型网络</td></tr>
          <tr><td>B</td><td>128-191</td><td>255.255.0.0</td><td>中型网络</td></tr>
          <tr><td>C</td><td>192-223</td><td>255.255.255.0</td><td>小型网络</td></tr>
          <tr><td>D</td><td>224-239</td><td>—</td><td>组播</td></tr>
          <tr><td>E</td><td>240-255</td><td>—</td><td>科研保留</td></tr>
        </table>
        <div class="formula">子网划分：从主机位借 n 位作子网位
可划分子网数 = 2^n
每个子网可用主机数 = 2^(主机位数) - 2（去掉网络号和广播地址）
CIDR：192.168.1.0/24 → 掩码前 24 位为 1</div>
        <div class="callout tip"><div class="callout-title">💡 快速计算</div>/26 表示借了 2 位（26-24=2），可划分 4 个子网，每个子网 2^6-2=62 个可用主机。</div>
        <div class="callout warn"><div class="callout-title">⚠️ 细节陷阱</div>主机号全 0（网络地址）和全 1（广播地址）<strong>不能分配</strong>，所以主机数要 −2；而<strong>子网号可以全 0 全 1</strong>，子网数不用 −2（现考法）。</div>
        <h4>特殊地址与新技术（真题爱考）</h4>
        <ul>
          <li><strong>IPv6</strong>：地址长度 <strong>128 位</strong>（IPv4 是 32 位），解决地址枯竭；报文头简化、内置安全（身份认证与隐私）</li>
          <li><strong>NAT</strong>：地址翻译，把公司内部大量私有地址映射到少量公网 IP 出网，减少公网地址消耗</li>
          <li><strong>VLAN</strong>：虚拟局域网，逻辑分组不受物理位置限制，工作在第 2/3 层；<strong>一个 VLAN = 一个广播域</strong>，VLAN 间通信靠三层路由器</li>
          <li><strong>VPN</strong>：在公用网（Internet 等）上构建的逻辑专用网</li>
          <li>层次化网络三层：<strong>接入层</strong>（用户接入）、<strong>汇聚层</strong>（策略/过滤/寻址）、<strong>核心层</strong>（高速数据交换）</li>
          <li>默认网关：主机找不到可用网关时发给默认网关；<strong>网关 IP 必须与本机同网段</strong></li>
        </ul>
        <h4>冲突域与广播域（必考辨析）</h4>
        <table>
          <tr><th>设备</th><th>隔离冲突域</th><th>隔离广播域</th></tr>
          <tr><td>集线器（物理层）</td><td>✗</td><td>✗</td></tr>
          <tr><td>交换机/网桥（链路层）</td><td>✓</td><td>✗</td></tr>
          <tr><td>路由器（网络层）</td><td>✓</td><td>✓</td></tr>
        </table>
        <div class="callout tip"><div class="callout-title">💡 记忆</div>集线器下面整体一个冲突域一个广播域；交换机下可以分多个冲突域但仍是一个广播域；路由器全都能隔。</div>
        <h4>网络设备</h4>
        <ul>
          <li><strong>中继器/集线器</strong>：物理层，放大信号</li>
          <li><strong>网桥/交换机</strong>：数据链路层，根据 MAC 地址转发，隔离冲突域</li>
          <li><strong>路由器</strong>：网络层，根据 IP 地址路由，隔离广播域</li>
          <li><strong>网关</strong>：连接不同协议的网络</li>
        </ul>
        <h4>常用网络命令</h4>
        <ul><li><code>ipconfig</code>：查看本机网络配置</li><li><code>ping</code>：测试连通性（基于 ICMP）</li><li><code>tracert</code>：跟踪路由路径</li><li><code>nslookup</code>：查询 DNS</li><li><code>netstat</code>：查看网络连接状态</li></ul>`
      },
      {
        title: '6.3 多媒体基础（每年 2 分左右）',
        html: `<h3>6.3 多媒体基础</h3>
        <h4>媒体的五类（考定义配对）</h4>
        <ul>
          <li><strong>感觉媒体</strong>：直接作用于感官（视觉/听觉）</li>
          <li><strong>表示媒体</strong>：数据交换的编码（文字、图形、音频视频编码）</li>
          <li><strong>表现媒体</strong>：输入输出设备（键盘/麦克风、显示器/打印机）</li>
          <li><strong>存储媒体</strong>：存储介质（磁盘、光盘、内存）</li>
          <li><strong>传输媒体</strong>：传输介质（电缆、光纤、双绞线）</li>
        </ul>
        <h4>声音数字化</h4>
        <div class="formula">数字化三步：采样 → 量化 → 编码
采样频率 ≥ 信号最高频率 × 2 才不失真（人耳 20Hz~20kHz）
数据传输率(bps) = 采样频率(Hz) × 量化位数(bit) × 声道数
数据量(Byte) = 数据传输率(bps) × 持续时间(s) ÷ 8</div>
        <h4>图像与颜色</h4>
        <ul>
          <li>颜色三要素：<strong>亮度、色调（类别）、饱和度（深浅）</strong></li>
          <li>色彩空间：<strong>RGB</strong>（显示器，加法）、<strong>CMY/CMYK</strong>（印刷，减法）、<strong>YUV</strong>（电视，兼容黑白）、HSV（艺术家）</li>
          <li>图像属性：<strong>分辨率</strong>（dpi，每英寸像素点数）、<strong>像素深度</strong>（每像素二进制位数）</li>
          <li><strong>矢量图</strong>基本单位是图元；<strong>位图</strong>基本单位是像素；视频/动画基本单元是帧</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 真题考法</div>音频容量计算（注意采样率取 2 倍、声道数、时长、B 与 b 换算）和"某媒体属于五类中的哪一类"是两个必考套路。K（大写，存储 1024）与 k（小写，网络 1000）要区分。</div>`
      }
    ],
    quiz: [
      { q: '在 OSI 参考模型中，负责路由选择与 IP 寻址的是（ ）。', options: ['物理层', '数据链路层', '网络层', '传输层'], answer: 2, explain: '网络层负责路由选择和 IP 寻址，典型设备是路由器。' },
      { q: '将网络 192.168.1.0/24 划分为 /26 的子网，每个子网可用主机数是（ ）。', options: ['62', '64', '126', '128'], answer: 0, explain: '/26 主机位为 32-26=6 位，2^6-2=62 个可用主机（去掉全 0 网络地址和全 1 广播地址）。' },
      { q: '下列协议中，使用 UDP 的是（ ）。', options: ['HTTP', 'FTP', 'DNS', 'SMTP'], answer: 2, explain: 'DNS 通常使用 UDP（端口 53），HTTP/FTP/SMTP 都使用 TCP。' },
      { q: '将 IP 地址解析为物理（MAC）地址的协议是（ ）。', options: ['RARP', 'ARP', 'ICMP', 'DHCP'], answer: 1, explain: 'ARP：IP→物理地址；RARP：物理地址→IP。两者方向常互为干扰项。' },
      { q: '既能隔离冲突域又能隔离广播域的网络设备是（ ）。', options: ['集线器', '网桥', '交换机', '路由器'], answer: 3, explain: '路由器工作在网络层，两者都能隔离；交换机只隔离冲突域；集线器都不隔离。' },
      { q: 'IPv6 地址的长度是（ ）位。', options: ['32', '64', '128', '256'], answer: 2, explain: 'IPv6 地址 128 位，IPv4 是 32 位；IPv6 还简化了报文头并内置安全性。' },
      { q: '未经压缩的立体声（2 声道）数字音频，采样频率 44.1kHz、量化位数 16bit，其数据传输率约为（ ）。', options: ['88.2 kbps', '352.8 kbps', '705.6 kbps', '1411.2 kbps'], answer: 3, explain: '数据率 = 44100 × 16 × 2 = 1411200 bps ≈ 1411.2 kbps。公式：采样频率 × 量化位数 × 声道数。' },
      { q: '印刷行业使用的色彩空间是（ ）。', options: ['RGB', 'YUV', 'CMYK', 'HSV'], answer: 2, explain: 'CMYK 用于印刷（减法混色）；RGB 用于显示器（加法）；YUV 用于电视；HSV 是艺术角度划分。' }
    ]
  },

  {
    id: 'm7', title: '信息安全', icon: '🔒', score: 5, level: '中',
    desc: '加密解密、数字签名、认证、网络安全威胁——考点固定，记住算法分类和用途即可。',
    sections: [
      {
        title: '7.1 加密技术',
        html: `<h3>7.1 加密技术</h3>
        <h4>对称加密（私钥加密）</h4>
        <ul>
          <li>加密解密用<strong>同一把密钥</strong>，速度快，适合大量数据</li>
          <li>典型算法：<strong>DES</strong>（56 位密钥）、<strong>3DES</strong>、<strong>AES</strong>（128/192/256 位）、RC4、IDEA</li>
          <li>缺点：密钥分发困难，n 个用户需 n(n-1)/2 把密钥</li>
        </ul>
        <h4>非对称加密（公钥加密）</h4>
        <ul>
          <li>使用<strong>公钥 + 私钥</strong>配对，公钥公开，私钥保密</li>
          <li>公钥加密 → 私钥解密（保密通信）</li>
          <li>私钥加密 → 公钥解密（数字签名）</li>
          <li>典型算法：<strong>RSA</strong>、ElGamal、ECC（椭圆曲线）</li>
          <li>缺点：速度慢，适合少量数据</li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 必考对比</div>对称：DES、AES、3DES、RC4（速度快、密钥短、密钥分发难）<br>非对称：RSA、ECC（速度慢、密钥长、解决了密钥分发问题）</div>
        <h4>混合加密体系</h4>
        <p>实际应用中（如 HTTPS）：用非对称加密<strong>传递对称密钥</strong>，再用对称加密传输数据，兼顾安全与效率。</p>`
      },
      {
        title: '7.2 认证与完整性',
        html: `<h3>7.2 认证与完整性</h3>
        <h4>哈希（散列）函数</h4>
        <ul>
          <li>把任意长度数据映射为固定长度摘要，<strong>不可逆</strong></li>
          <li>典型算法：<strong>MD5</strong>（128 位）、<strong>SHA-1</strong>（160 位）、SHA-256</li>
          <li>特点：雪崩效应（输入微小变化导致输出巨大变化）、抗碰撞</li>
          <li>用途：验证数据完整性、口令存储</li>
        </ul>
        <h4>数字签名</h4>
        <p>发送方用<strong>自己的私钥</strong>对消息摘要加密，接收方用发送方公钥解密验证。作用：<strong>认证身份 + 保证完整性 + 不可抵赖</strong>。</p>
        <h4>数字证书与 PKI</h4>
        <ul>
          <li>数字证书由 <strong>CA（认证中心）</strong>签发，绑定实体身份与公钥</li>
          <li>包含：持有者信息、公钥、CA 签名、有效期</li>
          <li>PKI（公钥基础设施）：CA、RA、证书库、密钥备份等</li>
        </ul>`
      },
      {
        title: '7.3 网络安全威胁与防御',
        html: `<h3>7.3 网络安全威胁与防御</h3>
        <h4>常见攻击</h4>
        <ul>
          <li><strong>SQL 注入</strong>：在输入中拼接 SQL 语句，绕过认证</li>
          <li><strong>XSS（跨站脚本）</strong>：注入恶意脚本到网页</li>
          <li><strong>CSRF（跨站请求伪造）</strong>：冒用用户身份发送请求</li>
          <li><strong>DoS/DDoS</strong>：拒绝服务攻击，耗尽资源</li>
          <li><strong>中间人攻击</strong>：截获并篡改通信</li>
          <li><strong>ARP 欺骗</strong>：伪造 ARP 响应，劫持流量</li>
          <li><strong>缓冲区溢出</strong>：写入超出边界的数据</li>
        </ul>
        <h4>防御措施</h4>
        <ul>
          <li><strong>防火墙</strong>：隔离内网与外网，按规则过滤数据包</li>
          <li><strong>IDS（入侵检测）</strong>：检测并报警；<strong>IPS（入侵防御）</strong>：检测并主动阻断</li>
          <li><strong>VPN</strong>：虚拟专用网络，加密隧道传输</li>
          <li><strong>SSL/TLS</strong>：安全传输层协议（HTTPS = HTTP + SSL/TLS）</li>
          <li><strong>访问控制</strong>：身份认证、授权、审计</li>
        </ul>
        <h4>计算机病毒</h4>
        <p>特征：传染性、隐蔽性、潜伏性、破坏性、可触发性。传播途径：U 盘、网络、电子邮件。</p>`
      },
      {
        title: '7.4 威胁名词辨析与病毒实例（真题爱考配对）',
        html: `<h3>7.4 威胁名词辨析与病毒实例</h3>
        <h4>安全威胁名词（真题考"某行为属于哪种威胁"）</h4>
        <table>
          <tr><th>威胁</th><th>含义</th></tr>
          <tr><td><strong>拒绝服务</strong></td><td>合法访问被无条件拒绝或推迟（DoS）</td></tr>
          <tr><td><strong>窃听</strong></td><td>信息从被监视的通信过程中泄露</td></tr>
          <tr><td><strong>假冒</strong></td><td>一个实体假装成另一个实体</td></tr>
          <tr><td><strong>否认</strong></td><td>通信一方否认曾发生过此次交换（防否认靠数字签名）</td></tr>
          <tr><td><strong>截获/修改</strong></td><td>传输中的数据被改变、删除或替代</td></tr>
          <tr><td><strong>授权侵犯</strong></td><td>用特权系统做未授权的事</td></tr>
        </table>
        <h4>防火墙两级（真题考"层次/效率/安全度"）</h4>
        <ul>
          <li><strong>网络级防火墙</strong>：层次低、<strong>效率高</strong>、安全强度低——包过滤/状态监测，只查包的外在属性（地址、状态），对应用透明</li>
          <li><strong>应用级防火墙</strong>：层次高、<strong>效率低</strong>、安全强度高——拆包检查内容；方法：双宿主主机、屏蔽主机网关、<strong>被屏蔽子网（DMZ 非军事区，放 Web/邮件服务器）</strong></li>
          <li><strong>SSL</strong> 三方面服务：验证用户和服务器合法性、加密数据隐藏传输、保护数据完整性</li>
        </ul>
        <div class="callout warn"><div class="callout-title">⚠️ 细节</div>DMZ 中的服务器挡得住来自外部的攻击，<strong>挡不住完全来自内部服务器的攻击</strong>——真题陷阱句。</div>
        <h4>病毒与木马实例（真题考"某某属于什么病毒"）</h4>
        <ul>
          <li><strong>CIH 病毒</strong>：史上<strong>唯一破坏硬件</strong>的病毒</li>
          <li><strong>宏病毒</strong>：感染 Word/Excel 中的宏（美丽沙、台湾一号）</li>
          <li><strong>蠕虫病毒</strong>（感染 EXE）：熊猫烧香、尼姆达、冲击波、恶鹰</li>
          <li><strong>木马</strong>：后门程序，远程控制/盗取信息（QQ 消息尾巴木马、特洛伊木马）；<strong>红色代码 = 蠕虫 + 木马</strong></li>
          <li>病毒特征完整版：传染性、隐蔽性、潜伏性、破坏性、<strong>针对性、衍生性、寄生性、未知性</strong></li>
        </ul>`
      }
    ],
    quiz: [
      { q: '下列加密算法中，属于非对称加密的是（ ）。', options: ['DES', 'AES', 'RSA', 'RC4'], answer: 2, explain: 'RSA 是非对称加密算法；DES、AES、RC4 都是对称加密算法。' },
      { q: '数字签名不能实现的功能是（ ）。', options: ['身份认证', '数据完整性验证', '不可抵赖', '数据加密'], answer: 3, explain: '数字签名用于认证身份、验证完整性和不可抵赖，不用于数据加密。' },
      { q: 'MD5 算法生成的摘要长度是（ ）位。', options: ['64', '128', '160', '256'], answer: 1, explain: 'MD5 生成 128 位（16 字节）摘要；SHA-1 是 160 位。' },
      { q: '参与通信交换的一方否认曾发生过此次交换，这种安全威胁称为（ ）。', options: ['假冒', '否认', '窃听', '授权侵犯'], answer: 1, explain: '否认=抵赖曾发生的通信；防范手段是数字签名（不可抵赖性）。' },
      { q: '关于防火墙，下列说法正确的是（ ）。', options: ['网络级防火墙安全强度高于应用级', '应用级防火墙效率高于网络级', '网络级防火墙效率高但难以过滤伪装的危险包', '应用级防火墙对应用和用户透明'], answer: 2, explain: '网络级（包过滤）效率高、安全强度低，遇到伪装的危险数据包无法过滤；应用级拆包检查内容，安全强度高但效率低。' },
      { q: '历史上唯一破坏计算机硬件的病毒是（ ）。', options: ['熊猫烧香', 'CIH', '台湾一号', '特洛伊木马'], answer: 1, explain: 'CIH 病毒是史上唯一破坏硬件的病毒；台湾一号是宏病毒；熊猫烧香是蠕虫。' }
    ]
  },

  {
    id: 'm8', title: '软件工程', icon: '🔧', score: 13, level: '高',
    desc: '上午分值最高的模块（13 分）！开发模型、需求分析、设计、测试、关键路径、配置管理、风险、质量与 CMM 全覆盖。',
    sections: [
      {
        title: '8.0 预备课：软件工程到底在解决什么问题',
        examPattern: '无直接考题 · 但决定你能否听懂后面所有章节',
        source: 'S3《软件设计师教程》第5版 · 软件工程概述（概念性铺垫）',
        html: `<h3>8.0 预备课：先别背模型，先搞懂问题</h3>

        <div class="callout tip"><div class="callout-title">这一节只有一个任务</div>
        让你明白「软件开发模型」这个词是怎么来的。<strong>看完这一节，你不需要记住任何模型名字。</strong></div>

        <h4>先从一件真实的事说起</h4>
        <p>假设你和一个朋友合伙写一个点餐小程序。你们商量了一句"能点菜、能结账"，就各自开工了。</p>
        <p>三周后你把页面做好了，他才发现他以为的"点菜"是要能按桌号下单。你们互相怨，重写一遍。又过两周，客户说"其实我还想要会员折扣"——改动更大了。</p>
        <p>最后你们熬了三个月，交付的东西跟客户想要的还是对不上。</p>

        <h4>问题出在哪？</h4>
        <p>不是代码写得不好。是<strong>做事没有章法</strong>：需求没说清就开工、问题拖到最后才发现、变化来了不知道怎么接。</p>
        <p>软件越大，这种混乱越致命。于是有人专门研究"怎么让写软件这件事变得可控"，这就是<strong>软件工程</strong>。</p>

        <div class="formula">软件工程 = 用一套有章法的流程，代替靠个人天赋和碰运气</div>

        <h4>那「开发模型」又是什么？</h4>
        <p>章法说起来抽象，落到具体做法上，就变成一个个套路：<strong>先做什么、后做什么、什么时候算完成、需求变了怎么办</strong>。这些套路，就叫「开发模型」。</p>
        <p>你可以把它理解成<strong>做软件的几种"路线图"</strong>。不同的路线，适合的场景不同。</p>

        <div class="callout exam"><div class="callout-title">现在你只需要记住这一句</div>
        <strong>开发模型 = 做软件的路线图，规定步骤顺序和应对变化的方式。</strong><br>
        考试不会问你这句定义，但后面所有模型题，本质都是"给你一个场景，问你该走哪条路线"。</div>

        <div class="callout tip"><div class="callout-title">准备好了吗</div>
        下一节 <strong>8.1 只讲瀑布模型</strong>——最古老、最好懂的一条路线。一次只学一个，学完你就知道这类题怎么做了。</div>`
      },
      {
        title: '8.1 瀑布模型（第一课：一次只学一个）',
        examPattern: '上午单选：给场景关键词选模型 · "需求明确、阶段固定" → 瀑布',
        source: 'S3《软件设计师教程》第5版 · 瀑布模型；B+级真题 2020年11-29（模型辨析类）',
        html: `<h3>8.1 瀑布模型</h3>

        <div class="callout tip"><div class="callout-title">这节课只做一件事</div>
        把瀑布模型讲透。<strong>其他六个模型这节课一律不讲</strong>，下一课再说。你现在不需要对比，只需要认识这一个。</div>

        <h4>一句话认识它</h4>
        <p>瀑布模型就是<strong>像盖楼一样，一步做完才做下一步，绝不回头</strong>。</p>
        <p>瀑布的水只会往下流，流到底就结束了——这个名字就是这么来的。</p>

        <h4>用写论文来理解（你可能经历过）</h4>
        <table>
          <tr><th>论文的阶段</th><th>瀑布模型的对应阶段</th><th>必须交的东西</th></tr>
          <tr><td>想清楚写什么</td><td>需求分析</td><td>需求说明书</td></tr>
          <tr><td>列大纲、定结构</td><td>概要设计</td><td>设计文档</td></tr>
          <tr><td>细化每一章怎么写</td><td>详细设计</td><td>详细设计文档</td></tr>
          <tr><td>动笔写</td><td>编码实现</td><td>程序代码</td></tr>
          <tr><td>检查修改</td><td>测试</td><td>测试报告</td></tr>
          <tr><td>提交、以后再看</td><td>运行维护</td><td>——</td></tr>
        </table>
        <p>关键规则：<strong>上一阶段的"交的东西"没完成，就不准进下一阶段</strong>。就像论文大纲没定，不许开始写正文。</p>

        <div class="formula">需求分析 → 概要设计 → 详细设计 → 编码 → 测试 → 维护<br>（单向、顺序、每阶段有明确产出）</div>

        <h4>它的好处（为什么曾经最流行）</h4>
        <ul>
          <li>简单：每一步该干什么清清楚楚</li>
          <li>好管：进度看得见，文档齐全</li>
          <li>适合<strong>需求一开始就明确、几乎不变</strong>的项目</li>
        </ul>

        <h4>它的致命问题（考试最爱考）</h4>
        <ul>
          <li><strong>怕变化</strong>：需求中途变了，前面全白做，改起来代价极大</li>
          <li><strong>问题暴露太晚</strong>：bug 要到测试阶段才发现，而那时已经写完了，返工贵</li>
          <li><strong>用户很晚才见到东西</strong>：做完才能看，发现不对已经来不及</li>
        </ul>

        <div class="callout exam"><div class="callout-title">考试怎么考你（本课重点）</div>
        题干出现这些词，就是在说瀑布：<br>
        <strong>"需求明确" / "需求稳定" / "阶段顺序固定" / "前一阶段完成后才进入下一阶段"</strong><br><br>
        <strong>做一道最简单的：</strong><br>
        某项目需求明确且基本不变，开发过程严格按阶段顺序推进，最适合的开发模型是（　）。<br>
        A. 原型模型　B. 瀑布模型　C. 螺旋模型　D. 敏捷开发<br>
        <strong>答案 B。</strong>理由：需求明确 + 阶段固定 = 瀑布的两个招牌特征。<br>
        <span style="color:var(--text-3)">这题在章节测验里也有，学完这节就去做第 1 题。</span></div>

        <div class="callout warn"><div class="callout-title">一个最容易踩的坑</div>
        别把瀑布和"落后/不好"划等号。它<strong>在需求稳定的项目里依然是最优解</strong>——比如写一个接口规范固定的底层模块。<br>
        考试问的是"适合什么场景"，不是"哪个模型更先进"。</div>

        <div class="callout tip"><div class="callout-title">这一课你只要带走三句话</div>
        ❶ 瀑布 = 单向顺序、一步做完才做下一步。<br>
        ❷ 优点：简单好管；缺点：怕变化、问题暴露晚。<br>
        ❸ 看到"需求明确、阶段固定" → 选瀑布。<br><br>
        就这些。下一课我们再看需求不明确时该怎么办（原型、迭代、增量）。</div>`
      },
      {
        title: '8.2 其余六种模型（第二课，学完 8.1 再来看）',
        examPattern: '上午单选 1-2 题：给场景关键词选模型',
        source: 'S3《软件设计师教程》第5版 · 软件过程；B+级真题 2020年11-29（喷泉模型）',
        html: `<h3>8.2 其余六种模型</h3>

        <div class="callout tip"><div class="callout-title">先确认一件事</div>
        如果你还没学 8.1（瀑布模型），<strong>先回去学那一节</strong>。这一课默认你已经知道瀑布是什么，我们只讲它"应付不了变化"时，人们又想出了哪些别的路线。</div>

        <h4>六个模型，各记住一个钩子就够</h4>
        <table>
          <tr><th>模型</th><th>记住这一个词</th><th>什么时候选它</th></tr>
          <tr><td><strong>原型</strong></td><td>做个样品给人看</td><td>用户说不清要什么 —— 先做个能看的，让他看了再说</td></tr>
          <tr><td><strong>迭代</strong></td><td>反复打磨</td><td>需求不完全明确 —— 做一版、改一版，越来越完整</td></tr>
          <tr><td><strong>增量</strong></td><td>一块一块加</td><td>项目大、想早点用上 —— 先交核心功能，再逐步加</td></tr>
          <tr><td><strong>螺旋</strong></td><td>每轮都查风险</td><td>大型、高风险 —— 瀑布+原型+<strong>风险分析</strong></td></tr>
          <tr><td><strong>V 模型</strong></td><td>瀑布的变体，测试跟着开发走</td><td>强调早规划测试 —— 需求↔验收，设计↔单元</td></tr>
          <tr><td><strong>喷泉</strong></td><td>面向对象、无间隙</td><td>面向对象项目 —— 各阶段没有明显界限</td></tr>
        </table>

        <div class="callout warn"><div class="callout-title">头号坑：迭代 vs 增量</div>
        这两个最容易混，用方向区分：<br>
        <strong>迭代 = 纵向反复打磨同一块</strong>（同一块越改越精细）<br>
        <strong>增量 = 横向一块一块加</strong>（先给核心，再给别的）<br>
        题干说"反复精化/逐步完善" → 迭代；说"分批交付/核心先行" → 增量。</div>

        <h4>敏捷家族（单独记，别和上面混）</h4>
        <ul>
          <li><strong>Scrum</strong>：固定长度的 Sprint 迭代、每日站会、产品负责人(PO)、Scrum Master</li>
          <li><strong>XP 极限编程</strong>：结对编程、TDD 测试驱动、持续集成、重构</li>
          <li><strong>敏捷宣言</strong>：个体互动 > 流程工具；可工作软件 > 详尽文档；响应变化 > 遵循计划</li>
        </ul>

        <div class="callout exam"><div class="callout-title">关键词 → 模型 速查表</div>
        "需求不明确 / 用户说不清" → <strong>原型</strong><br>
        "风险分析 / 高风险" → <strong>螺旋</strong><br>
        "测试与开发对应 / 尽早测试" → <strong>V 模型</strong><br>
        "面向对象 / 无间隙" → <strong>喷泉</strong><br>
        "分批交付 / 核心先上线" → <strong>增量</strong><br>
        "反复修改 / 逐步精化" → <strong>迭代</strong><br>
        "需求明确 / 阶段固定" → <strong>瀑布</strong></div>

        <div class="callout exam"><div class="callout-title">真题锚点 · 2020年11月 第29题</div>
        喷泉模型是一种适合于面向（　）开发方法的软件过程模型。<br>
        A.对象　B.数据　C.数据流　D.事件<br>
        <strong>答案 A（对象）</strong>。同题第二问"特点不包括"的答案是"开发活动之间存在明显的界限"——喷泉恰恰是<strong>无间隙</strong>的。<br>
        <span style="color:var(--text-3)">（注：该真题 PDF 提取时把相邻两题文字连在了一起，此处取可靠的第一空；请以原卷为准。）</span></div>

        <div class="callout tip"><div class="callout-title">总口诀</div>
        需求不清找原型，风险当头用螺旋；<br>
        测试对应是 V 型，对象无隙是喷泉。</div>`
      },
      {
        title: '8.3 需求分析',
        html: `<h3>8.3 需求分析</h3>
        <h4>需求分类</h4>
        <ul>
          <li><strong>功能需求</strong>：系统要做什么</li>
          <li><strong>非功能需求</strong>：性能、安全性、可靠性、可用性等</li>
          <li><strong>设计约束</strong>：平台、语言、标准等限制</li>
        </ul>
        <h4>需求工程过程</h4>
        <div class="formula">需求获取 → 需求分析 → 需求规格说明书(SRS) → 需求验证 → 需求管理</div>
        <h4>结构化分析（SA）</h4>
        <ul>
          <li>核心工具：<strong>数据流图（DFD）</strong>、<strong>数据字典（DD）</strong>、加工说明</li>
          <li>DFD 四种元素：外部实体、加工、数据流、数据存储</li>
          <li>数据字典：对 DFD 中出现的所有元素进行精确定义</li>
        </ul>
        <h4>需求追踪</h4>
        <p>建立需求与后续设计、代码、测试用例之间的对应关系，便于变更影响分析。</p>`
      },
      {
        title: '8.4 软件设计',
        html: `<h3>8.4 软件设计</h3>
        <h4>内聚与耦合（必考）</h4>
        <div class="callout exam"><div class="callout-title">🎯 核心原则：高内聚、低耦合</div></div>
        <p><strong>内聚</strong>（模块内部联系紧密程度，越高越好）：偶然内聚 < 逻辑内聚 < 时间内聚 < 过程内聚 < 通信内聚 < 顺序内聚 < <strong>功能内聚</strong>（最高）</p>
        <p><strong>耦合</strong>（模块之间联系紧密程度，越低越好）：非直接耦合 < 数据耦合 < 标记耦合 < 控制耦合 < 外部耦合 < 公共耦合 < <strong>内容耦合</strong>（最高，最差）</p>
        <h4>设计原则</h4>
        <ul>
          <li>模块化、抽象、信息隐蔽、模块独立</li>
          <li><strong>深度</strong>：模块层次数；<strong>宽度</strong>：每层模块数；<strong>扇出</strong>：直接调用的下级模块数；<strong>扇入</strong>：直接调用该模块的上级模块数</li>
        </ul>
        <h4>结构化设计（SD）</h4>
        <p>基于数据流图，通过<strong>变换分析</strong>或<strong>事务分析</strong>把 DFD 转换为结构图。</p>`
      },
      {
        title: '8.5 软件测试',
        html: `<h3>8.5 软件测试</h3>
        <h4>测试层级</h4>
        <table>
          <tr><th>测试</th><th>对象</th><th>依据</th></tr>
          <tr><td>单元测试</td><td>模块/程序单元</td><td>详细设计说明书</td></tr>
          <tr><td>集成测试</td><td>模块组装后的系统</td><td>概要设计说明书</td></tr>
          <tr><td>系统测试</td><td>整个系统</td><td>需求规格说明书</td></tr>
          <tr><td>验收测试</td><td>交付给用户</td><td>用户需求/合同</td></tr>
        </table>
        <h4>测试方法</h4>
        <ul>
          <li><strong>黑盒测试</strong>（功能测试）：不看内部代码。方法：等价类划分、边界值分析、因果图、决策表、错误推测</li>
          <li><strong>白盒测试</strong>（结构测试）：看代码逻辑。方法：语句覆盖、判定覆盖、条件覆盖、判定-条件覆盖、条件组合覆盖、路径覆盖</li>
        </ul>
        <div class="formula">McCabe 环路复杂度 V(G) = 边数 - 结点数 + 2
（也等于判定结点数 + 1）</div>
        <div class="callout exam"><div class="callout-title">🎯 必考计算</div>给程序流程图，求环路复杂度，再求达到<strong>基本路径覆盖</strong>所需的最少测试用例数 = V(G)。</div>
        <h4>测试阶段划分</h4>
        <ul><li><strong>α 测试</strong>：开发方内部模拟用户测试</li><li><strong>β 测试</strong>：真实用户在实际环境测试</li></ul>`
      },
      {
        title: '8.6 软件质量、维护与项目管理',
        html: `<h3>8.6 软件质量、维护与项目管理</h3>
        <h4>软件维护类型</h4>
        <ul>
          <li><strong>正确性维护</strong>：修复 bug</li>
          <li><strong>适应性维护</strong>：适应环境变化</li>
          <li><strong>完善性维护</strong>：增加新功能（占比最大，约 50%）</li>
          <li><strong>预防性维护</strong>：为未来改进做准备</li>
        </ul>
        <h4>软件质量特性（ISO 9126）</h4>
        <p>功能性、可靠性、易用性、效率、可维护性、可移植性。</p>
        <h4>CMM/CMMI 能力成熟度模型</h4>
        <table>
          <tr><th>级别</th><th>CMM（阶段式）</th><th>CMMI（阶段式）</th></tr>
          <tr><td>1</td><td>初始级（Initial）</td><td>初始级（Initial）</td></tr>
          <tr><td>2</td><td><strong>可重复级</strong>（Repeatable）</td><td><strong>已管理级</strong>（Managed）</td></tr>
          <tr><td>3</td><td>已定义级（Defined）</td><td>已定义级（Defined）</td></tr>
          <tr><td>4</td><td>已管理级（Managed）</td><td><strong>量化管理级</strong>（Quantitatively Managed）</td></tr>
          <tr><td>5</td><td>优化级（Optimizing）</td><td>优化级（Optimizing）</td></tr>
        </table>
        <div class="callout warn"><div class="callout-title">⚠️ 别把 CMM 和 CMMI 混了</div>软考常考"CMM 2 级=可重复级"或"CMMI 4 级=量化管理级"。注意 CMM 的 2 级与 CMMI 的 2 级名称不同，这是高频混淆点。</div>
        <p>级别越高，过程越规范、可预测。CMMI 另有连续式表示（按过程域能力等级 0-3 衡量），阶段式衡量组织整体成熟度。</p>

        <h4>统一过程 UP（补充自《三色笔记》第 82 页）</h4>
        <p>UP 是一种开发过程，三大特点：<strong>用例和风险驱动、以架构为中心、迭代并且增量</strong>。</p>
        <div class="formula">四个阶段：起始（确认需求、风险评估）→ 精化（需求分析与架构设计）→ 构建（产生实现模型）→ 移交（β测试、交付系统）</div>
        <p>每次迭代都是一次完整的软件开发过程，含五个核心工作流：<strong>需求、分析、设计、实现、测试</strong>。</p>
        <div class="callout exam"><div class="callout-title">考法提示</div>UP 常考三大特点、四阶段顺序、五核心工作流。口诀：<strong>用例风险驱动，架构为中心，迭代又增量</strong>。</div>

        <h4>Gantt 图与 PERT 图（先分清，计算在 8.7）</h4>
        <ul>
          <li><strong>Gantt 图（甘特图/横道图）</strong>：横轴时间、纵轴任务，用横条表示每个任务的起止。<strong>能看并行，但看不出任务间的依赖关系</strong>，也难确定关键路径</li>
          <li><strong>PERT 图（网络图）</strong>：用有向图表示任务，<strong>能反映依赖关系和关键路径</strong>，但看不出并行关系</li>
        </ul>
        <div class="callout exam"><div class="callout-title">考法</div>题目问"能否看出依赖 / 并行 / 关键路径"，选 Gantt 还是 PERT 就靠这三个词。<br>具体时间参数（ES/EF/LS/LF/松弛时间）怎么算，见下一节 8.7。</div>`
      },
      {
        title: '8.7 关键路径计算（ES/EF/LS/LF/松弛时间）',
        examPattern: '上午单选高频：给 AOE 网络图，求工期 / 关键路径 / 某活动的松弛时间',
        source: 'C+《三色笔记》第87页；B-《32小时通关》第79页 5.6.3',
        html: `<h3>8.7 关键路径计算</h3>

        <div class="callout tip"><div class="callout-title">这一节学完你能干什么</div>
        给你一张任务网络图，能算出<strong>项目最短工期、哪条是关键路径、每个活动最多能拖几天</strong>。这是软工最高频的计算题，套路固定，练一次就会。</div>

        <h4>先理解"AOE 网"</h4>
        <p>把一个项目拆成一堆任务，用<strong>箭头表示任务</strong>、<strong>圆圈表示时间点</strong>，连成一张网。箭头上的数字是这个任务要花的天数。</p>
        <p>有些任务必须排队（做完 A 才能做 B），有些能同时做。关键路径就是<strong>从开始到结束耗时最长的那条链</strong>——它决定了整个项目最快也要这么多天。</p>

        <div class="formula">关键路径 = 网络图中最长的路径，其长度 = 项目最短工期</div>

        <h4>五个时间参数，一次讲透（用装修的例子）</h4>
        <p>假设装修分 5 步：A 设计3天 → 之后 B 水电4天 和 C 瓦工5天 <strong>可以同时干</strong> → 都做完才能 D 油漆3天 → E 验收1天。</p>
        <table>
          <tr><th>参数</th><th>全称</th><th>怎么算</th></tr>
          <tr><td><strong>ES</strong></td><td>最早开始</td><td>所有前驱里，<strong>最大的 EF</strong>（前面的都做完，最早才能开始）</td></tr>
          <tr><td><strong>EF</strong></td><td>最早完成</td><td>ES + 本任务工期 DU</td></tr>
          <tr><td><strong>LF</strong></td><td>最晚完成</td><td>所有后继里，<strong>最小的 LS</strong>（不能耽误后面的）</td></tr>
          <tr><td><strong>LS</strong></td><td>最晚开始</td><td>LF − 本任务工期 DU</td></tr>
          <tr><td><strong>松弛</strong></td><td>机动时间</td><td>LS − ES（或 LF − EF）= 这个任务<strong>最多能拖几天</strong></td></tr>
        </table>

        <div class="callout tip"><div class="callout-title">记忆口诀：正向推最早，反向推最晚</div>
        <strong>正向（从前向后）</strong>算 ES、EF：取前驱的<strong>最大</strong> EF。<br>
        <strong>反向（从后向前）</strong>算 LF、LS：取后继的<strong>最小</strong> LS。</div>

        <h4>把例子算完（跟着走一遍）</h4>
        <p><strong>正向</strong>：A(ES0→EF3) → B(ES3→EF7)、C(ES3→EF8) → D 要等 B、C 都完，ES=max(7,8)=8 → EF11 → E(ES11→EF12)。<strong>总工期 = 12 天</strong>。</p>
        <p><strong>反向</strong>：E(LF12→LS11) → D(LF11→LS8) → B(LF8→LS4)、C(LF8→LS3) → A(LF=min(4,3)=3→LS0)。</p>
        <p><strong>松弛</strong>：A=0，B=4−3=<strong>1</strong>，C=0，D=0，E=0。</p>
        <div class="formula">松弛为 0 的活动连起来 = 关键路径<br>本例：A → C → D → E（12天）　B 能拖 1 天，所以不是关键活动</div>

        <div class="callout exam"><div class="callout-title">三个必背结论</div>
        ❶ <strong>关键活动</strong>：ES = LS（松弛 = 0）的活动。<br>
        ❷ <strong>关键路径</strong>：关键活动串成的、耗时最长的路径。<br>
        ❸ <strong>缩短工期只能压关键路径</strong>；压非关键活动没用，它有松弛。</div>

        <div class="callout warn"><div class="callout-title">最容易踩的坑</div>
        "关键路径<strong>最长</strong>，工期却<strong>最短</strong>"——不矛盾！路径最长 = 这条链卡得最死 = 项目再快也得这么久。考试爱在这里绕人。</div>`
      },
      {
        title: '8.8 软件配置管理',
        examPattern: '上午单选：基线的判定、配置项归类、三种配置库的区别',
        source: 'C+《三色笔记》第88页；B-《32小时通关》5.4',
        html: `<h3>8.8 软件配置管理（SCM）</h3>

        <div class="callout tip"><div class="callout-title">一句话定位</div>
        项目越做越大，文档和代码一堆版本，不改乱套就行。配置管理就是<strong>给所有产出物"上户口、管版本、控变更"</strong>。</div>

        <h4>三个核心概念</h4>
        <ul>
          <li><strong>基线（Baseline）</strong>：开发阶段末尾的特定点，也叫<strong>里程碑</strong>，标志阶段性成果。<strong>基线一旦形成，改动要走正式变更流程</strong></li>
          <li><strong>软件配置项（SCI）</strong>：配置管理的<strong>基本单位</strong>。文档、代码、工具、数据都算</li>
          <li><strong>版本控制</strong>：配置项有三种状态——<strong>草稿 → 正式 → 修改</strong></li>
        </ul>

        <h4>六类配置项（知道有这回事即可）</h4>
        <p>环境类、定义类、设计类、编码类、测试类、维护类——对应软件生命周期各阶段。</p>

        <div class="callout exam"><div class="callout-title">🎯 必考：三种配置库</div>
        <table>
          <tr><th>库</th><th>给谁用</th><th>管控程度</th></tr>
          <tr><td><strong>开发库</strong></td><td>开发人员日常写码</td><td>宽松，频繁改</td></tr>
          <tr><td><strong>受控库</strong></td><td>阶段产品，软件配置管理<strong>管的就是它</strong></td><td>受控，也称软件配置库</td></tr>
          <tr><td><strong>产品库</strong></td><td>系统测试完成后的最终产品</td><td>最严，等待交付</td></tr>
        </table>
        口诀：<strong>开发随便改，受控要审批，产品等交付</strong>。</div>`
      },
      {
        title: '8.9 软件风险管理',
        examPattern: '上午单选：风险分类、风险曝光度计算、RMMM 属于哪个环节',
        source: 'C+《三色笔记》第88–89页',
        html: `<h3>8.9 软件风险管理</h3>

        <h4>风险的两个特性</h4>
        <div class="formula">不确定性（可能发生也可能不发生）+ 损失（发生了后果严重）</div>

        <h4>三类风险（考分类）</h4>
        <ul>
          <li><strong>项目风险</strong>：威胁<strong>项目计划</strong>——预算、进度、人员、资源、需求等问题</li>
          <li><strong>技术风险</strong>：威胁<strong>质量和交付时间</strong>——设计、实现、接口、验证、技术陈旧</li>
          <li><strong>商业风险</strong>：威胁<strong>软件生存能力</strong>——市场、策略、销售、管理、预算五种</li>
        </ul>

        <div class="callout exam"><div class="callout-title">🎯 必考公式：风险曝光度</div>
        <div class="formula">风险曝光度 = 风险发生的可能性 × 风险发生带来的损失</div>
        两个都高，曝光度才大，才最该优先处理。</div>

        <h4>风险管理四过程（记顺序）</h4>
        <div class="formula">风险识别 → 风险预测（估计）→ 风险评估 → 风险控制</div>
        <p><strong>RMMM 计划</strong>（风险缓解、监控和管理计划）属于<strong>风险控制</strong>环节；风险控制还包括风险避免、风险监控。</p>`
      },
      {
        title: '8.10 成本估算、组织结构与程序设计小组',
        examPattern: '上午单选：COCOMO 模型分类、估算方法辨析、组织/小组类型',
        source: 'C+《三色笔记》第86–87页；B-《32小时通关》5.6',
        html: `<h3>8.10 成本估算、组织结构与程序设计小组</h3>

        <h4>成本估算方法</h4>
        <ul>
          <li><strong>自顶向下</strong>（类比）：先定总额，再往下分摊</li>
          <li><strong>自底向上</strong>：从底层功能点估起，向上累加</li>
          <li><strong>差别估算</strong>：与旧项目比，相同点直接估、不同点重新估</li>
          <li><strong>专家估算</strong>：凭专家经验整体估</li>
        </ul>

        <div class="callout exam"><div class="callout-title">🎯 COCOMO 模型（考层级划分）</div>
        <table>
          <tr><th>模型</th><th>特点</th></tr>
          <tr><td><strong>基本 COCOMO</strong></td><td>静态<strong>单变量</strong>模型，只用代码行 LOC 估算</td></tr>
          <tr><td><strong>中间 COCOMO</strong></td><td>在基本之上，加入产品/硬件/人员/项目等影响因素调整</td></tr>
          <tr><td><strong>详细 COCOMO</strong></td><td>再进一步考虑各步骤（分析、设计…）的影响</td></tr>
        </table>
        <strong>COCOMO II</strong>（升级版）三个阶段性模型：应用组装模型 → 早期设计阶段模型 → 体系结构阶段模型。<br>
        <strong>Putnam 模型</strong>：<strong>动态多变量</strong>模型，假设工作量在生命周期中有特定分布（与 COCOMO 静态相对）。</div>

        <h4>项目组织结构</h4>
        <ul>
          <li><strong>项目型</strong>：项目经理绝对领导；<strong>职能型</strong>：部门领导为主；<strong>矩阵型</strong>：二者结合，权力分割</li>
        </ul>

        <h4>程序设计小组三种组织方式</h4>
        <ul>
          <li><strong>主程序员制</strong>：主程序员全权负责 + 后援工程师，<strong>适合大规模项目</strong></li>
          <li><strong>民主制</strong>（无主程序员）：成员平等、全员投票，<strong>适合小规模、用新技术</strong></li>
          <li><strong>层次式</strong>：组长 → 高级程序员 → 程序员，两级分层</li>
        </ul>`
      },
      {
        title: '8.11 软件容错与质量度量',
        examPattern: '上午单选：四种冗余技术辨析、质量模型、SQA 任务、McCabe 复杂度',
        source: 'C+《三色笔记》第89–91页；B-《32小时通关》5.4/5.7',
        html: `<h3>8.11 软件容错与质量度量</h3>

        <h4>容错 = 出错时的处理能力，核心手段是"冗余"</h4>
        <div class="callout exam"><div class="callout-title">🎯 四种冗余（考辨析）</div>
        <ul>
          <li><strong>结构冗余</strong>：静态（表决比较、少数服从多数）、动态（多重模块待机备份、故障切换）、混合</li>
          <li><strong>信息冗余</strong>：数据中加额外信息用于检错纠错，如<strong>校验码</strong></li>
          <li><strong>时间冗余</strong>：出错后<strong>重复执行</strong>，如回滚</li>
          <li><strong>冗余附加技术</strong>：实现上述冗余所需的资源和技术（程序、指令、数据、通道）</li>
        </ul></div>

        <h4>软件质量模型</h4>
        <ul>
          <li><strong>ISO/IEC 9126</strong>：六个质量特性——功能性、可靠性、易用性、效率、可维护性、可移植性</li>
          <li><strong>McCall 模型</strong>：从软件产品的<strong>运行、修正、转移</strong>三个方面确定 <strong>11 个质量特性</strong>；三层框架——质量特性 → 评价准则 → 度量指标</li>
        </ul>

        <h4>软件质量保证（SQA）3 要点 + 7 任务</h4>
        <p>要点：满足用户需求、遵循开发标准、满足隐含需求（如可理解性、可维护性）。</p>
        <p>任务：应用技术方法、正式技术评审、测试、标准实施、控制变更、度量、记录保存和报告。</p>

        <div class="callout exam"><div class="callout-title">🎯 McCabe 环路复杂度（必考计算）</div>
        <div class="formula">V(G) = m − n + 2 = 判定结点数 + 1
（m 为有向边数，n 为结点数）</div>
        对程序流程图：<strong>每条分支边是一条有向边，每条语句框是一个顶点</strong>。达到基本路径覆盖所需的最少测试用例数 = V(G)。</div>`
      }
    ],
    quiz: [
      { q: '【真题 2020年11-29】喷泉模型适合于面向（ ）开发方法的软件过程模型。', options: ['对象', '数据', '数据流', '事件'], answer: 0, explain: '真题原题。喷泉模型是面向对象的过程模型，以需求为动力、迭代、无间隙（各阶段无明显界限）、支持重用。' },
      { q: '需求不明确、用户说不清要什么的项目，最适合采用的开发模型是（ ）。', options: ['瀑布模型', '原型模型', 'V 模型', '螺旋模型'], answer: 1, explain: '原型模型通过快速构建可见样品帮助用户明确需求。瀑布要求需求明确，螺旋重在风险分析，V 模型重在测试对应。' },
      { q: '某项目强调每个开发阶段都配套规划对应的测试，开发活动与测试呈 V 字形对应关系，这是（ ）。', options: ['螺旋模型', '喷泉模型', 'V 模型', '增量模型'], answer: 2, explain: 'V 模型的核心就是开发与测试一一对应：需求↔验收、概要设计↔系统、详细设计↔单元。' },
      { q: '【真题 2020年11-16】良好的启发式设计原则上不包括（ ）。', options: ['提高模块独立性', '模块规模越小越好', '模块作用域在其控制域之内', '降低模块接口复杂性'], answer: 1, explain: '真题原题。模块规模应适中，并非越小越好——过小的模块会导致接口复杂、调用开销大。其余三项都是良好的启发式设计原则。' },
      { q: '模块内部各元素彼此结合的紧密程度称为（ ）。', options: ['耦合', '内聚', '聚合', '关联'], answer: 1, explain: '内聚是模块内部联系的紧密程度，耦合是模块之间联系的紧密程度。设计原则是高内聚低耦合。' },
      { q: '某程序流程图有 10 条边、7 个结点，其 McCabe 环路复杂度是（ ）。', options: ['3', '4', '5', '6'], answer: 2, explain: 'V(G) = 边数 - 结点数 + 2 = 10 - 7 + 2 = 5。' },
      { q: '关于关键路径，下列说法正确的是（ ）。', options: ['关键路径是耗时最短的路径', '关键活动的松弛时间为 0', '缩短非关键活动能缩短总工期', '关键路径可能有多条且长度不同'], answer: 1, explain: '关键活动 ES=LS、松弛时间=0；关键路径是耗时最长的路径，决定最短工期；只有压缩关键路径才能缩短工期；若有多条关键路径，长度必然相同。' },
      { q: '在软件开发过程中，正在被开发人员频繁修改的、控制宽松的软件配置项应存放在（ ）。', options: ['开发库', '受控库', '产品库', '基线库'], answer: 0, explain: '开发库供开发人员日常使用，修改频繁、控制宽松；受控库存放阶段产品；产品库存放测试完成后的最终产品。' },
      { q: '某风险发生概率为 0.4，一旦发生将造成 50 万元损失，其风险曝光度为（ ）万元。', options: ['10', '20', '50', '125'], answer: 1, explain: '风险曝光度 = 风险发生可能性 × 风险发生带来的损失 = 0.4 × 50 = 20 万元。' },
      { q: '采用表决和比较、少数服从多数来容错的技术属于（ ）。', options: ['信息冗余', '时间冗余', '结构冗余', '冗余附加技术'], answer: 2, explain: '结构冗余的静态方式即通过表决比较、少数服从多数；信息冗余如校验码，时间冗余如重复执行/回滚。' }
    ]
  },

  {
    id: 'm9', title: '面向对象与 UML/设计模式', icon: '🧩', score: 11, level: '高',
    desc: '上午 11 分 + 下午 UML 建模必答题。多态分类、UML 13图、23种设计模式、OOA/OOD 全覆盖。',
    sections: [
      {
        title: '9.1 面向对象基础',
        examPattern: '上午单选：多态分类、静/动态绑定、对象三组成、类的三种类型',
        source: 'A《教程》第5版 书页354；C+《三色笔记》第37页；B-《32小时通关》7.1.1',
        html: `<h3>9.1 面向对象基础</h3>
        <div class="formula">面向对象 = 对象 + 类 + 继承 + 消息通信</div>

        <h4>三大特性</h4>
        <ul>
          <li><strong>封装</strong>：隐藏对象内部实现，只暴露接口。目的是让使用者和生产者分离</li>
          <li><strong>继承</strong>：子类复用父类属性和方法，是类之间的一种关系</li>
          <li><strong>多态</strong>：不同对象收到<strong>同一消息</strong>产生不同反应。<strong>由继承机制支持</strong></li>
        </ul>

        <div class="callout exam"><div class="callout-title">🎯 教材原文：多态四分法（书页354，真题考过）</div>
        多态分两大类四小类：<br>
        <strong>通用的</strong>：❶ 参数多态（最纯粹，如泛型/模板）　❷ 包含多态（父子类型，最常见）<br>
        <strong>特定的</strong>：❸ 过载多态（同名不同上下文）　❹ 强制多态（强制类型转换）<br>
        <span style="color:var(--text-3)">另一常见问法：编译时多态=重载，运行时多态=重写（覆盖），靠动态绑定实现。</span></div>

        <h4>静态绑定 vs 动态绑定（考概念）</h4>
        <ul>
          <li><strong>静态类型</strong>：编译时确定；<strong>动态类型</strong>：运行时确定</li>
          <li><strong>静态绑定</strong>：编译时就绑定好方法；<strong>动态绑定</strong>：运行时按对象实际类型决定调用哪个方法，<strong>支持多态</strong></li>
        </ul>

        <h4>核心概念</h4>
        <ul>
          <li><strong>对象</strong>：基本运行实体，是类的实例。由<strong>对象名（标识）、属性、方法</strong>三部分组成</li>
          <li><strong>类</strong>：对象的抽象；<strong>抽象</strong>：忽略细节提取本质；<strong>接口</strong>：操作规范不含实现；<strong>消息</strong>：对象间通信的构造</li>
        </ul>

        <div class="callout exam"><div class="callout-title">🎯 类的三种类型（真题考点）</div>
        <ul>
          <li><strong>实体类</strong>：对必须存储的信息建模，需<strong>长久保存</strong>（如"客户""订单"）</li>
          <li><strong>边界类</strong>：系统<strong>内部与外部</strong>主角之间交互建模（如界面、接口）</li>
          <li><strong>控制类</strong>：对一个/几个用例特有的<strong>控制行为</strong>建模，用例执行中被动出现</li>
        </ul></div>

        <div class="callout"><div class="callout-title">📌 重载 vs 重写（别混）</div>重载（Overload）：同一类中同名不同参数，<strong>编译时</strong>多态，与父子无关；<br>重写/覆盖（Override）：子类重新定义父类方法，同名同参，<strong>运行时</strong>多态。</div>`
      },
      {
        title: '9.2 UML 建模（下午必考）',
        examPattern: '上午单选：四事物/四关系、图与视图对应、消息箭头；下午：补类图/用例图/活动图',
        source: 'C+《三色笔记》第38–43页；B-《32小时通关》7.2；A《教程》第5版 第7章',
        html: `<h3>9.2 UML 建模</h3>
        <div class="callout tip"><div class="callout-title">先记住这句话</div>UML 是<strong>统一建模语言</strong>，和具体程序设计语言<strong>无关</strong>。它用图形把系统"画"出来。</div>

        <h4>UML 三要素与四事物、四关系（上午高频）</h4>
        <div class="formula">三要素：基本构造块 + 支配构造块的规则 + 公共机制<br>基本构造块：事物 + 关系 + 图</div>
        <table>
          <tr><th>四种事物</th><th>作用</th><th>例子</th></tr>
          <tr><td>结构事物</td><td>模型的<strong>静态</strong>部分</td><td>类、接口、用例、构件</td></tr>
          <tr><td>行为事物</td><td>模型的<strong>动态</strong>部分</td><td>交互、活动、状态机</td></tr>
          <tr><td>分组事物</td><td>模型的<strong>组织</strong>部分</td><td>包</td></tr>
          <tr><td>注释事物</td><td>模型的<strong>解释</strong>部分</td><td>注解</td></tr>
        </table>
        <p><strong>四种关系</strong>：<strong>依赖、关联、泛化、实现</strong>。其中关联分为组合和聚合（都是部分-整体，<strong>组合更强</strong>）。</p>

        <h4>13 种图与五种视图（背这张表）</h4>
        <table>
          <tr><th>视图</th><th>包含的图</th></tr>
          <tr><td>静态/结构</td><td>类图、对象图、构件图（组件图）、部署图、包图、组合结构图</td></tr>
          <tr><td>动态/行为</td><td>用例图、活动图、状态图</td></tr>
          <tr><td>交互图（属行为）</td><td>序列图（顺序图）、通信图（协作图）、交互概览图、时序图</td></tr>
        </table>
        <div class="callout exam"><div class="callout-title">🎯 图的关键词对应（选图题秒杀）</div>
        对象随时间交互 → <strong>序列图</strong>；强调对象组织 → <strong>通信/协作图</strong>；单个对象状态变化 → <strong>状态图</strong>；业务流程+并发 → <strong>活动图</strong>；软件模块结构 → <strong>构件图</strong>；硬件节点部署 → <strong>部署图</strong>；某时刻对象快照 → <strong>对象图</strong>。</div>

        <h4>三个高频细节（下午题常考）</h4>
        <ul>
          <li><strong>序列图消息箭头</strong>：同步消息=<strong>实心三角</strong>（阻塞等待返回）；异步消息=<strong>空心箭头</strong>；返回消息=<strong>虚线</strong>。序列图特有<strong>生命线</strong>和<strong>控制焦点</strong></li>
          <li><strong>活动图</strong>：分岔与汇合是一条<strong>水平粗线</strong>，分支数=可同时运行的线程数，分岔下的活动可<strong>并行</strong></li>
          <li><strong>用例图关系</strong>：包含 include = <strong>必须做</strong>；扩展 extend = <strong>可做可不做</strong>；泛化 = 一般/特殊</li>
        </ul>

        <h4>类之间的关系（下午补类图必考）</h4>
        <ul>
          <li><strong>关联</strong>：普通联系，可带多重度（1、1..*、0..1 等）</li>
          <li><strong>聚合</strong>：弱"整体-部分"，部分<strong>可独立存在</strong>（空心菱形）</li>
          <li><strong>组合</strong>：强"整体-部分"，部分<strong>不能独立存在</strong>（实心菱形）</li>
          <li><strong>依赖</strong>：临时使用（虚线箭头）</li>
          <li><strong>泛化</strong>：继承（空心三角箭头）</li>
        </ul>
        <div class="callout tip"><div class="callout-title">下午题型</div>给不完整的类图/用例图/活动图，补类、方法、关系或状态。重点练类图（多重度+关系类型）和用例图（include/extend）。</div>`
      },
      {
        title: '9.3 设计模式（23 种全表 + 考法关键词）',
        examPattern: '上午单选：给"意图/场景"选模式（几乎每年必考）；下午 Java/C++ 代码实现',
        source: 'C+《三色笔记》第43–60页；B-《32小时通关》7.3；A《教程》第5版 书页398',
        html: `<h3>9.3 设计模式（GoF 23 种）</h3>
        <div class="callout tip"><div class="callout-title">考法就一种：给场景关键词，选模式</div>
        不用背类图结构，<strong>把每个模式的"钩子词"记住</strong>就行。题干出现那个词，直接选。<strong>粗体是重点模式</strong>。</div>

        <h4>创建型 5 种（解决"怎么创建对象"）</h4>
        <table>
          <tr><th>模式</th><th>钩子词（看到就选它）</th></tr>
          <tr><td><strong>抽象工厂</strong> Abstract Factory</td><td>创建<strong>一系列</strong>相关对象，不指定具体类；多个产品系列</td></tr>
          <tr><td><strong>建造者</strong> Builder</td><td><strong>复杂对象</strong>的构建与表示分离；同样构建过程得到不同表示</td></tr>
          <tr><td><strong>工厂方法</strong> Factory Method</td><td><strong>子类决定</strong>实例化哪个类；实例化延迟到子类</td></tr>
          <tr><td>原型 Prototype</td><td><strong>克隆/复制</strong>原型创建新对象；类的实例只有几种状态组合</td></tr>
          <tr><td><strong>单例</strong> Singleton</td><td>保证<strong>唯一实例</strong> + 全局访问点（配置管理器、线程池）</td></tr>
        </table>

        <h4>结构型 7 种（解决"类与对象怎么组合"）</h4>
        <table>
          <tr><th>模式</th><th>钩子词</th></tr>
          <tr><td><strong>适配器</strong> Adapter</td><td><strong>接口转换</strong>，让不兼容的类能一起工作</td></tr>
          <tr><td><strong>桥接</strong> Bridge</td><td><strong>抽象与实现分离</strong>，都可独立变化；不要固定绑定</td></tr>
          <tr><td>组合 Composite</td><td><strong>树形结构</strong>、部分-整体；单个对象和组合对象使用一致</td></tr>
          <tr><td><strong>装饰器</strong> Decorator</td><td><strong>动态</strong>给对象加职责；不能/不宜用子类扩展时</td></tr>
          <tr><td>外观 Facade</td><td>为复杂子系统提供<strong>统一简单接口</strong></td></tr>
          <tr><td>享元 Flyweight</td><td><strong>大量细粒度对象</strong>共享，减少内存开销</td></tr>
          <tr><td>代理 Proxy</td><td>为对象提供<strong>代理以控制访问</strong>（远程/虚/保护/智能引用）</td></tr>
        </table>

        <h4>行为型 11 种（解决"对象间职责与交互"）</h4>
        <table>
          <tr><th>模式</th><th>钩子词</th></tr>
          <tr><td>责任链 Chain of Responsibility</td><td>多个对象依次处理请求，<strong>连成链</strong>，不指定接收者</td></tr>
          <tr><td>命令 Command</td><td>把请求<strong>封装成对象</strong>；支持撤销/重做、日志</td></tr>
          <tr><td>解释器 Interpreter</td><td>语言需要解释，句子表示为<strong>抽象语法树</strong></td></tr>
          <tr><td>迭代器 Iterator</td><td><strong>顺序访问</strong>聚合对象元素，不暴露内部表示</td></tr>
          <tr><td>中介者 Mediator</td><td>用<strong>中介对象</strong>封装交互，对象间不直接引用；降低多对象通信复杂度</td></tr>
          <tr><td>备忘录 Memento</td><td>保存对象内部状态，可<strong>恢复</strong>到先前状态，不破坏封装</td></tr>
          <tr><td><strong>观察者</strong> Observer</td><td><strong>一对多</strong>依赖，状态改变自动通知（发布-订阅、MVC）</td></tr>
          <tr><td>状态 State</td><td>内部状态改变时<strong>行为随之改变</strong>；消除庞大分支语句</td></tr>
          <tr><td><strong>策略</strong> Strategy</td><td>定义<strong>算法族可互换</strong>；不同促销/打折方式</td></tr>
          <tr><td>模板方法 Template Method</td><td>定义<strong>算法骨架</strong>，具体步骤延迟到子类</td></tr>
          <tr><td>访问者 Visitor</td><td>不改变元素类，对其做<strong>很多不同且不相关的操作</strong></td></tr>
        </table>

        <div class="callout exam"><div class="callout-title">🎯 三组最容易混的（真题反复考）</div>
        ❶ <strong>适配器 vs 桥接</strong>：适配器=接口不兼容要转换；桥接=抽象与实现分离各自变化。<br>
        ❷ <strong>装饰 vs 代理</strong>：装饰=加功能；代理=控访问。<br>
        ❸ <strong>中介者 vs 观察者</strong>：中介者把通信<strong>集中</strong>到中介对象；观察者把通信<strong>分布</strong>到各观察者。</div>
        <div class="callout tip"><div class="callout-title">口诀速记</div>
        创建：抽工建原单；结构：适桥组装外享代；行为：责命解迭中备观状策模访。</div>`
      },
      {
        title: '9.4 面向对象分析与设计',
        examPattern: '上午单选：OOA 五活动辨识、SOLID/包设计原则判断、OO 测试层次',
        source: 'A《教程》第5版 书页354/357；C+《三色笔记》第37–38页；B-《32小时通关》7.1.2',
        html: `<h3>9.4 面向对象分析与设计（OOA/OOD）</h3>

        <div class="callout warn"><div class="callout-title">📌 必背：OOA 五个活动（教材原文，考试按这个答）</div>
        <div class="formula">认定对象 → 组织对象 → 描述对象间的相互作用 → 确定对象的操作 → 定义对象的内部信息</div>
        这五个是教材标准表述，选择题常打乱顺序或换词迷惑你。OOA 的目的是<strong>理解问题</strong>（搞清楚软件要做什么），不考虑怎么实现。</div>

        <h4>OOD 原则：SOLID 五大原则（类设计）</h4>
        <ul>
          <li><strong>单一职责（SRP）</strong>：一个类只负责一项职责</li>
          <li><strong>开放-封闭（OCP）</strong>：对扩展开放，对修改封闭</li>
          <li><strong>里氏替换（LSP）</strong>：子类可替换父类</li>
          <li><strong>接口隔离（ISP）</strong>：用多个小接口代替大接口</li>
          <li><strong>依赖倒置（DIP）</strong>：依赖抽象而非具体</li>
        </ul>
        <p>口诀：<strong>SOLID</strong>。另有<strong>迪米特法则（LoD）</strong>：最少知道原则。</p>

        <div class="callout exam"><div class="callout-title">🎯 教材补充：包设计 6 原则（书页357，易考）</div>
        <ul>
          <li><strong>重用发布等价原则（REP）</strong>：重用的粒度就是发布的粒度</li>
          <li><strong>共同封闭原则（CCP）</strong>：包中类对同类性质的变化应共同封闭（一起改）</li>
          <li><strong>共同重用原则（CRP）</strong>：包中类应共同重用</li>
          <li><strong>无环依赖原则（ADP）</strong>：包之间不能循环依赖</li>
          <li><strong>稳定依赖原则（SDP）</strong>：朝稳定方向依赖</li>
          <li><strong>稳定抽象原则（SAP）</strong>：包的抽象程度与其稳定程度一致</li>
        </ul></div>

        <h4>面向对象测试四层次（高频考点）</h4>
        <table>
          <tr><th>层次</th><th>测什么</th><th>对应传统测试</th></tr>
          <tr><td>算法层</td><td>类中每个方法</td><td>单元测试</td></tr>
          <tr><td>类层</td><td>同类方法与属性的相互作用</td><td>模块测试（OO 特有）</td></tr>
          <tr><td>模板层</td><td>一组协同类之间的相互作用</td><td>集成测试</td></tr>
          <tr><td>系统层</td><td>组装成完整系统</td><td>系统测试</td></tr>
        </table>
        <div class="callout warn"><div class="callout-title">易混：OOA vs OOD</div>
        OOA <strong>理解问题</strong>、描述"做什么"，不关注技术实现；OOD <strong>设计解决方案</strong>、<strong>要考虑实现细节</strong>。真题："面向对象设计一般不关注技术细节"——❌ 错。</div>`
      }
    ],
    quiz: [
      { q: 'UML 中，描述对象之间消息传递时间顺序的图是（ ）。', options: ['类图', '用例图', '序列图', '状态图'], answer: 2, explain: '序列图（顺序图）按时间顺序描述对象间的消息传递。' },
      { q: '保证一个类仅有一个实例，并提供一个访问它的全局访问点，这是（ ）模式。', options: ['工厂方法', '单例模式', '观察者模式', '适配器模式'], answer: 1, explain: '单例模式（Singleton）保证类只有一个实例，并提供全局访问点。' },
      { q: '"对扩展开放，对修改封闭"是（ ）原则。', options: ['单一职责', '开放-封闭', '里氏替换', '依赖倒置'], answer: 1, explain: '开放-封闭原则（OCP）：软件实体应对扩展开放，对修改封闭。' },
      { q: '面向对象分析（OOA）包含的五个活动，正确的是（ ）。', options: ['认定对象、组织对象、描述对象间相互作用、确定对象操作、定义对象内部信息', '识别对象、识别类、识别属性、识别方法、识别关系', '需求分析、概要设计、详细设计、编码、测试', '对象、类、继承、消息、多态'], answer: 0, explain: '教材原文：OOA 五活动为认定对象→组织对象→描述对象间的相互作用→确定对象的操作→定义对象的内部信息。B 是常见错误说法。' },
      { q: 'Cardelli 和 Wegner 把多态分为通用和特定两类，下列属于"通用多态"的是（ ）。', options: ['过载多态', '强制多态', '参数多态', '重写多态'], answer: 2, explain: '通用多态包括参数多态、包含多态；特定多态包括过载多态、强制多态。参数多态是最纯粹的多态。' },
      { q: '当想使用一个已经存在的类，但其接口不符合需求时，应采用（ ）模式。', options: ['桥接', '适配器', '装饰', '享元'], answer: 1, explain: '适配器模式将一个类的接口转换成客户希望的另一个接口，使接口不兼容的类能一起工作。桥接是抽象与实现分离。' },
      { q: '用一个中介对象来封装一系列对象交互，使各对象无需显式相互引用，这是（ ）模式。', options: ['观察者', '中介者', '代理', '命令'], answer: 1, explain: '中介者模式用中介对象封装交互、降低耦合；观察者是一对多通知，通信是分布式的，两者常作为对比考查。' }
    ]
  },

  {
    id: 'm10', title: '知识产权与标准化', icon: '⚖️', score: 3, level: '低',
    desc: '分值不高但送分：保护期限、著作权归属（单位开发 vs 委托开发）、不受保护情形、商标专利同日申请差异、标准代号。',
    sections: [
      {
        title: '10.1 知识产权',
        html: `<h3>10.1 知识产权</h3>
        <h4>著作权（版权）</h4>
        <ul>
          <li>自动产生：<strong>作品完成即自动享有著作权</strong>，无需登记</li>
          <li>保护期限：公民作品为<strong>作者终生 + 死后 50 年</strong>；法人作品为首次发表后 50 年</li>
          <li><strong>著作权归属（真题高频）</strong>：单位开发——合同未规定时默认归<strong>单位</strong>；<strong>委托开发</strong>——合同未规定时默认归<strong>创作方（受托方）个人</strong>。两者方向相反，是最爱考的对比</li>
        </ul>
        <h4>不受著作权法保护的情形（真题爱考）</h4>
        <ul>
          <li>法律、法规、国家机关的决议决定等官方文件及其译文</li>
          <li>时事新闻</li>
          <li><strong>历法、通用数表、通用表格和公式</strong></li>
          <li>此外注意：<strong>思想、处理过程、操作方法、数学概念不受保护</strong>（保护的是表达不是思想）</li>
        </ul>
        <h4>专利权</h4>
        <ul>
          <li>三种：发明专利、实用新型专利、外观设计专利</li>
          <li>保护期限：发明 <strong>20 年</strong>，实用新型和外观设计 <strong>10 年</strong>（从申请日起算）</li>
          <li>先申请原则：同样的发明，专利权授予<strong>最先申请</strong>的人；<strong>同日申请 → 双方协商或抽签</strong></li>
        </ul>
        <h4>商标权</h4>
        <ul>
          <li>保护期限 <strong>10 年</strong>，可续展（每次 10 年）</li>
          <li>认定与专利类似（先申请），但<strong>同日申请比专利多一步</strong>：先看谁<strong>先使用</strong> → 都没用/同时用才协商或抽签</li>
        </ul>
        <h4>商业秘密与引用</h4>
        <ul>
          <li>商业秘密：未公开、带来利益、采取保密措施；<strong>无固定保密时间，由企业自定且不能延长</strong></li>
          <li>引用资料：只能引用<strong>已发表</strong>作品；限于介绍评论；不构成自己作品的主要部分可适当引用；<strong>不必征得同意、不需支付报酬</strong></li>
        </ul>
        <div class="callout exam"><div class="callout-title">🎯 高频题型</div>给出情景判断侵权与否、给期限配对（著作 50 / 发明 20 / 实用新型外观 10 / 商标 10 可续展）、委托开发归属。合理使用（个人学习、教学科研少量使用）不算侵权。</div>`
      },
      {
        title: '10.2 标准化',
        html: `<h3>10.2 标准化</h3>
        <h4>标准的层级（从国际到项目）</h4>
        <ul>
          <li><strong>国际标准</strong>：ISO、IEC</li>
          <li><strong>国家标准</strong>：GB（中国）、ANSI（美国）、BS（英国）、JIS（日本）</li>
          <li><strong>区域标准</strong>：CEN（欧洲）等</li>
          <li><strong>行业标准</strong>：GJB（中国军标）、IEEE（美国电气电子工程师协会）</li>
          <li><strong>地方标准</strong>、<strong>企业标准</strong>、项目规范</li>
        </ul>
        <h4>标准代号（真题考代号配对）</h4>
        <ul>
          <li><strong>GB</strong> 强制性国家标准、<strong>GB/T</strong> 推荐性、<strong>GB/Z</strong> 指导性、<strong>GSB</strong> 国家实物标准</li>
          <li>地方标准：DB + 省级行政区划代码前两位；企业标准：Q/ + 企业代号</li>
          <li>编号格式：<code>GB/T 8566-2007</code> = 代号 + 顺序号 + 年代号</li>
        </ul>`
      }
    ],
    quiz: [
      { q: '我国公民的作品著作权保护期限为（ ）。', options: ['作者终生', '作者终生及死后 30 年', '作者终生及死后 50 年', '发表后 50 年'], answer: 2, explain: '公民作品著作权保护期为作者终生及死后 50 年。' },
      { q: '委托开发的软件，合同未明确约定著作权归属时，著作权默认归（ ）。', options: ['委托方（用户单位）', '受托方（开发方）', '双方共有', '国家'], answer: 1, explain: '委托创作中合同未规定归属时默认归创作方（受托方）；而单位开发（职务作品）默认归单位——方向相反是高频陷阱。' },
      { q: '下列对象中，受著作权法保护的是（ ）。', options: ['九九乘法口诀表', '时事新闻', '自行创作的软件程序', '数学公式'], answer: 2, explain: '历法、通用数表、通用表格和公式、时事新闻及官方文件不受著作权法保护；自行创作的软件程序是作品，受保护。' },
      { q: '发明专利权的保护期限是（ ）年。', options: ['10', '15', '20', '50'], answer: 2, explain: '发明专利权保护期 20 年，实用新型和外观设计专利 10 年，均从申请日起算。' },
      { q: '甲乙两人同日就相同商标提出注册申请且都未使用过，处理方式是（ ）。', options: ['直接抽签决定', '先协商，协商不成抽签', '归先使用者（都未使用则协商后抽签）', '归注册资本更大的一方'], answer: 1, explain: '商标同日申请先比使用（谁先用归谁），都未使用或同时使用则协商，协商不成抽签——比专利多"先使用"一步。' }
    ]
  },

  {
    id: 'm11', title: '专业英语', icon: '🔤', score: 5, level: '低',
    desc: '5 分左右的英文填空，出题范围基本局限于软件工程与项目管理的基础概念（名词解释范畴），靠积累。',
    sections: [
      {
        title: '11.1 备考策略与高频主题',
        html: `<h3>11.1 备考策略与高频主题</h3>
        <p>专业英语是一段 200 词左右的短文留 5 个空。出题范围<strong>基本局限于软件工程与项目管理的基础性、概念性知识</strong>，多属名词解释范畴（据《32小时通关》第14小时）。近年高频主题：</p>
        <ul>
          <li><strong>软件文档</strong>：为什么写正式文档（记录决策、沟通交流、数据库与检验表）</li>
          <li><strong>非功能需求四类</strong>：operational（操作环境）、performance（响应时间/容量/可靠性）、security（防破坏防丢失）、cultural/political（文化政治）</li>
          <li><strong>敏捷/XP</strong>：四大价值观 <strong>simplicity、communication、feedback、courage</strong>（简捷、沟通、反馈、勇气）；需要 full-time customer</li>
          <li><strong>新技术</strong>：云计算（IT 资源作为服务交付）、大数据、人工智能</li>
        </ul>
        <h4>高频专业词汇</h4>
        <table>
          <tr><th>英文</th><th>中文</th><th>英文</th><th>中文</th></tr>
          <tr><td>algorithm</td><td>算法</td><td>requirement</td><td>需求</td></tr>
          <tr><td>abstraction</td><td>抽象</td><td>specification</td><td>规格说明</td></tr>
          <tr><td>encapsulation</td><td>封装</td><td>maintenance</td><td>维护</td></tr>
          <tr><td>inheritance</td><td>继承</td><td>reliability</td><td>可靠性</td></tr>
          <tr><td>polymorphism</td><td>多态</td><td>throughput</td><td>吞吐量</td></tr>
          <tr><td>interface</td><td>接口</td><td>protocol</td><td>协议</td></tr>
          <tr><td>component</td><td>组件</td><td>transaction</td><td>事务</td></tr>
          <tr><td>deployment</td><td>部署</td><td>normalization</td><td>规范化</td></tr>
          <tr><td>validation</td><td>确认（做对的产品）</td><td>verification</td><td>验证（把产品做对）</td></tr>
          <tr><td>architecture</td><td>体系结构</td><td>iterative / incremental</td><td>迭代 / 增量</td></tr>
        </table>
        <div class="callout tip"><div class="callout-title">💡 做题技巧</div>① 先判断空格词性（名词/动词/形容词）；② 结合上下文语义与固定搭配；③ 选项常是同主题术语组（如四个需求类型），回归概念本身；④ 不必完全读懂全文，抓住主题句。</div>`
      }
    ],
    quiz: [
      { q: '"encapsulation" 在面向对象中的中文含义是（ ）。', options: ['继承', '多态', '封装', '抽象'], answer: 2, explain: 'encapsulation 是封装，inheritance 是继承，polymorphism 是多态，abstraction 是抽象。' },
      { q: '"软件需求规格说明书"的英文是（ ）。', options: ['Software Design Document', 'Software Requirement Specification', 'Test Specification', 'User Manual'], answer: 1, explain: '软件需求规格说明书 = Software Requirement Specification (SRS)。' }
    ]
  }
];
