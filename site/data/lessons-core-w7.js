/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 5/6 章（WP-07）零基础保姆微课
 * 对应课程：C5-1 (order 14.1), C5-2 (order 14.2), C5-3 (order 14.3),
 *           C6-1 (order 15.1), C6-2 (order 15.2), C6-3 (order 15.3)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "ip-prefix",
      term: "IP-Prefix 地址前缀列表",
      aliases: ["IP-Prefix", "ip-prefix", "前缀列表"],
      full: "IP Prefix List（IP 地址前缀列表）",
      stage: "HCIP-Core",
      oneLiner: "专门用来「精准挑选路由条目」的高级筛子：和普通 ACL 不同，它不仅能卡死网段前缀本身，还能用 `greater-equal` 和 `less-equal` 精准限定子网掩码长度范围（比如只抓 /24，绝不误伤 /16 或 /32）。",
      analogy: "普通 ACL 像只看收件人是不是“北京朝阳区”的大筛子，大箱子小信封全筛进来；IP-Prefix 则是带游标卡尺的智能分拣机，能精确下令“只挑北京朝阳区、且箱子尺寸恰好 24 号（/24）的包裹”。"
    },
    {
      key: "route-policy",
      term: "Route-Policy 路由策略",
      aliases: ["Route-Policy", "route-policy", "路由策略"],
      full: "Route-Policy（路由策略过滤与属性修改工具）",
      stage: "HCIP-Core",
      oneLiner: "按节点序号从小到大执行的「路由手术刀」：每条节点包含 `if-match`（抓哪些路由）、`permit/deny`（放行或扔掉）以及 `apply`（顺手修改 Cost、Tag、Local_Pref 等属性）；末尾默认隐藏一条「拒绝所有未命中路由」。",
      analogy: "就像流水线上的质检修改工位——先按清单挑出目标包裹（if-match），合格的盖章贴新标签或改运费优先级（apply），最后没写明放行的杂物一律默认退回（隐式 deny）。"
    },
    {
      key: "import-loop",
      term: "双点双向路由引入防环",
      aliases: ["路由引入", "import-route", "双向引入", "次优路径"],
      full: "Bidirectional Route Redistribution Loop Prevention（双点双向重分发防环）",
      stage: "HCIP-Core",
      oneLiner: "当两台边界路由器同时在两种协议（如 OSPF 与 IS-IS）之间互相执行 `import-route` 时，A 导给 B 的路由可能再被另一台边界路由器反导回 A，导致路由震荡、次优绕远甚至死循环；实战必用「Tag 标记 + Route-Policy 过滤」与「优先级 Preference 调整」双保险防环。",
      analogy: "就像两个互相抄作业的班长——张班长抄了李班长写的小抄，转身又交给另一个李班长，结果两边互相来回抄出了满屏错题死循环；只要在抄来的题旁边盖个红章（Tag），下次看到自家盖章的题直接跳过绝不倒灌！"
    },
    {
      key: "pbr",
      term: "PBR 策略路由",
      aliases: ["PBR", "策略路由", "policy-based-route"],
      full: "Policy-Based Routing（基于策略的路由）",
      stage: "HCIP-Core",
      oneLiner: "跳出“传统路由表只看目的 IP”的死规矩，允许管理员按「源 IP（哪个部门发来的）、协议、端口号甚至包大小」强行指定下一跳或出接口——优先级高于普通路由表！",
      analogy: "普通路由表像只看终点的火车时刻表（去上海一律走京沪线）；PBR 则像给领导和VIP开的“绿色特批调度单”——虽然目的地都是外网，但研发部（源 IP）强行改走电信高速专线，访客区走便宜宽带。"
    },
    {
      key: "mqc",
      term: "MQC 模块化流控",
      aliases: ["MQC", "traffic policy", "流分类", "流行为"],
      full: "Modular QoS Command-Line Interface（模块化 QoS 命令行）",
      stage: "HCIP-Core",
      oneLiner: "华为新一代路由交换平台推荐的“积木式策略引擎”，拆成三步搭积木：① `traffic classifier`（识别哪类流量）→ ② `traffic behavior`（限速/重定向下一跳/丢弃等动作）→ ③ `traffic policy`（把前两块拼在一起挂到接口上生效）。",
      analogy: "就像拼乐高自动分拣机：先装摄像头认出什么货（流分类），再装机械臂决定往哪扔或限速放行（流行为），最后把摄像头和机械臂装进同一条流水线开关上（流策略），以后改动作不用重拆摄像头！"
    },
    {
      key: "rstp",
      term: "RSTP 快速生成树",
      aliases: ["RSTP", "802.1w", "快速生成树"],
      full: "Rapid Spanning Tree Protocol（快速生成树协议，IEEE 802.1w）",
      stage: "HCIP-Core",
      oneLiner: "老版 STP 断线或新插网线要傻等 30~50 秒才能通；RSTP 通过细化端口角色（新增 Alternate 替补根口与 Backup 备份指定口）、精简端口状态，并引入 P/A 极速握手协商，把故障收敛压进 1 秒以内。",
      analogy: "老 STP 就像开店前必须在门口罚站发呆 30 秒确认没人乱跑才敢开门；RSTP 则是配了专业对讲机——前后岗哨一秒钟对好暗号直接抬杆放行！"
    },
    {
      key: "pa-handshake",
      term: "P/A 快速协商机制",
      aliases: ["P/A", "P/A机制", "Proposal/Agreement"],
      full: "Proposal / Agreement Mechanism（RSTP 提议/确认同步握手）",
      stage: "HCIP-Core",
      oneLiner: "RSTP 实现秒级转发的王牌武器：上游交换机主动发 Proposal（提议）问「我能不能马上转发？」；下游先临时锁住自己其他非边缘端口防止环路，然后秒回 Agreement（确认），双方接口当场跳进 Forwarding 转发态，彻底告别干等 30 秒定时器！",
      analogy: "就像铁路调度员改用「电话双确认发车」——上游喊“清道完毕我要发车（Proposal）”，下游立刻锁好旁边岔道并回“确认安全请通行（Agreement）”，列车一秒发车不用傻等红灯倒计时！"
    },
    {
      key: "edge-port",
      term: "边缘端口（Edge Port）",
      aliases: ["Edge Port", "edged-port", "边缘端口"],
      full: "RSTP Edge Port（连接终端电脑而非交换机的边缘端口）",
      stage: "HCIP-Core",
      oneLiner: "专门配在「只插电脑、打印机、服务器」的接入交换机网口上（命令 `stp edged-port enable`）。因为它不可能接出二层环路，电脑开机或插网线时绕过等待期立刻进入转发状态；且终端上下线不再惊动全网清空 MAC 表。",
      analogy: "就像小区里的「住户入户门」——不会通向环形走廊，所以业主回家直接刷卡秒进，没必要每次开门都拉响全楼防环警报！（万一有人手贱在边缘口私插小交换机收到 BPDU，它会自动退回普通端口保护网络。）"
    },
    {
      key: "alt-backup-port",
      term: "Alternate 与 Backup 端口",
      aliases: ["Alternate", "Backup", "AP端口", "BP端口"],
      full: "Alternate Port & Backup Port（RSTP 两种预备阻塞角色）",
      stage: "HCIP-Core",
      oneLiner: "RSTP 把老 STP 笼统的「阻塞口」精细拆成两个有备无患的角色：Alternate（替补口）是去往根桥的「备用上行路线」，主根口一断它秒顶上；Backup（备份口）是连在同一网段上的「备用指定口」，主指定口挂了再由它接班。",
      analogy: "Alternate 就像你导航里存好的「第二条备选高速入口」——主高速堵死立刻拐进去；Backup 则是同一家餐厅门口的「副收银员」——主收银员去上厕所时，他立马顶替上岗。"
    },
    {
      key: "mstp",
      term: "MSTP 多生成树",
      aliases: ["MSTP", "802.1s", "多生成树", "MSTI"],
      full: "Multiple Spanning Tree Protocol（多生成树协议，IEEE 802.1s）",
      stage: "HCIP-Core",
      oneLiner: "解决单生成树「备用光纤常年闲置吃灰」的绝招：把不同 VLAN 塞进不同的生成树实例（比如 VLAN 10 进 Instance 1、VLAN 20 进 Instance 2），让每个实例拥有独立的根桥与阻塞口——既防住环路，又让左右两条昂贵光纤平时各自满负荷干活！",
      analogy: "就像把双向双车道改成「分时分区专用道」——财务部车队（VLAN 10）平时走左桥、研发部车队（VLAN 20）平时走右桥，两座桥都不闲置；一旦左桥塌了，财务部车队自动借右桥绕行！"
    },
    {
      key: "istack-css",
      term: "iStack 堆叠与 CSS 集群",
      aliases: ["iStack", "CSS", "堆叠", "集群", "交换机虚拟化"],
      full: "Intelligent Stack & Cluster Switch System（华为盒式堆叠与框式集群技术）",
      stage: "HCIP-Core",
      oneLiner: "用专用高速线缆把两台或多台物理交换机「逻辑合体」成一台超大号交换机（盒式叫 iStack，框式叫 CSS）：管理只需登一个 IP，下联接入交换机把连向左、右两台主机的光纤捆成一根「跨设备 Eth-Trunk」——物理上有冗余，逻辑上是单线直连，彻底告别二层环路，无需靠 STP 堵端口！",
      analogy: "就像把两台双核电脑用高速神经线焊成「一台大脑指挥的四核超级工作站」——对面楼拉来两根网线分别插在左机和右机上，但在逻辑视角眼里就是「一条加粗双车道大马路」，既不怕环路又断一根不断网！"
    },
    {
      key: "filter-policy",
      term: "Filter-Policy 过滤策略",
      aliases: ["filter-policy", "过滤策略"],
      full: "Filter-Policy（路由接收/发布过滤工具）",
      stage: "HCIP-Core",
      oneLiner: "专门用来「只决定某条路由收不收、发不发」的轻量门禁工具：必须配合 ACL 或 IP-Prefix 使用，不能像 Route-Policy 那样修改 Cost、Tag 等路由属性；挂在 `import` 入向控制是否进路由表，挂在 `export` 出向控制是否对外通告。",
      analogy: "Filter-Policy 就像小区门卫大爷——只负责把黑名单里的人拦在门外（permit/deny），没权给来访客人的车换牌照或贴 VIP 标签（不能 apply 改属性）。"
    },
    {
      key: "route-tag",
      term: "路由标记 Tag",
      aliases: ["Tag", "apply tag", "if-match tag", "路由标签"],
      full: "Route Tag（路由标记整数标签）",
      stage: "HCIP-Core",
      oneLiner: "随外部路由一起传递的一枚“隐藏小数字印章”（如 `tag 100`）：在双点双向路由引入时，由边界路由器给导出去的路由盖章，另一台边界路由器看到自家印章就立刻跳过拒不回灌，从而彻底堵死路由环路。",
      analogy: "就像给自家寄出去的文件右上角盖一个「本部门出品」红章——哪天绕一圈又被别人递回来时，一眼看到自家红章就知道是旧账，绝不再抄一遍！"
    },
    {
      key: "bpdu-protection",
      term: "BPDU 保护",
      aliases: ["BPDU保护", "bpdu-protection"],
      full: "STP BPDU Protection（边缘端口 BPDU 保护）",
      stage: "HCIP-Core",
      oneLiner: "专门守护「边缘端口（Edge Port）」的安全护盾：平时只插员工电脑不会收到 BPDU 报文；一旦有人私接小交换机发来恶意或误接的 BPDU，开启 BPDU 保护后接口会直接自动关闭（Error-Down），防止全网根桥被抢、拓扑震荡。",
      analogy: "就像给住户入户门装了警报锁——一旦有人偷偷从窗户搭梯子连进小区环形走廊（发来 BPDU），立刻自动落锁报警，不让外面的乱线搅乱整栋楼。"
    },
    {
      key: "root-protection",
      term: "根保护（Root Protection）",
      aliases: ["根保护", "root-protection"],
      full: "STP Root Protection（指定端口根桥保护）",
      stage: "HCIP-Core",
      oneLiner: "配在核心根桥面向下联交换机的「指定端口（Designated Port）」上：如果下面哪台新插上来的交换机优先级配得比核心还低、妄图发更优 BPDU 抢根桥宝座，根保护会立刻把该接口置入 Discarding 阻塞态，牢牢保住核心根桥地位。",
      analogy: "就像公司总裁办公室门口的保安——不管下面哪个新来的实习生喊自己权有多大，只要想抢总裁椅子（更优 BPDU），直接请出门外冷静着！"
    },
    {
      key: "mad",
      term: "MAD 多主检测（防脑裂）",
      aliases: ["MAD", "多主检测", "脑裂", "Dual-Active"],
      full: "Multi-Active Detection（堆叠/集群多主检测机制）",
      stage: "HCIP-Core",
      oneLiner: "两台堆叠/集群交换机之间的专用堆叠线如果意外断开，两边都以为对方挂了而同时自称「老大（Master）」，导致全网 IP/MAC 严重冲突，这种事故叫「脑裂」。MAD 通过直连检测线或代理检测链路在毫秒级揪出双主冲突，并自动关闭备机业务口保住业务。",
      analogy: "就像两地指挥部之间的专线电话断了，两边副手都以为总部没了、同时下令调兵打架（脑裂）；MAD 就是派一名独立观察员走备用对讲机核实：“总部还活着！副手立刻静音！”"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * C5-1：IP-Prefix 前缀列表与 Route-Policy
     * ====================================================================== */
    {
      id: "core-5-1-prefix-policy",
      order: 14.1,
      code: "C5-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第5章 路由策略与流量转发路径控制",
      title: "抓路由的游标卡尺与手术刀 —— IP-Prefix 前缀列表与 Route-Policy",
      subtitle: "为什么老手抓路由绝不用普通 ACL？三分钟吃透掩码范围匹配、if-match/apply 节点顺序与末尾隐式拒绝兜底坑",
      oneGoal: "一句话目标：掌握 IP-Prefix 的掩码长度范围语法，看懂 Route-Policy 节点顺序与空 permit 兜底，分清 Filter-Policy 与 Route-Policy。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>在上一章（C4-1 ~ C4-4）我们摸透了 <span class="term" data-term="bgp-attr">BGP 路径属性</span>、选路黄金顺序和 EVPN。但你马上会发现一个新痛点：<strong>「我知道 PrefVal、Local_Pref、Cost 能控制选路，可我到底怎么精准挑出某几条路由去改它们、去拦它们？」</strong>今天我们就把网络工程师手里的两把神器——<span class="term" data-term="ip-prefix">IP-Prefix</span> 和 <span class="term" data-term="route-policy">Route-Policy</span>——拆成大白话！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📏 一、零前置拆解：为什么抓路由老手不用 ACL？</h2>',
        '  <p>',
        '    你可能还记得在 HCIA 学过的 <span class="term" data-term="acl">ACL</span>（保安黑白名单）。当你想过滤<strong>业务数据包</strong>（比如拦访客访问财务服务器 445 端口）时，ACL 很好用；可一旦你想精准筛选<strong>路由表条目</strong>，ACL 当场就抓瞎了——因为 ACL 只看前几位 IP 数字，<strong>根本管不了子网掩码的长度！</strong>',
        '  </p>',
        '  <p>',
        '    比如老板下令：<em>“只放行 <code>10.1.0.0/16</code> 下面那些长度<strong>刚好是 /24</strong> 的部门网段，绝不放行 <code>/16</code> 大汇总，也不放行 <code>/32</code> 主机路由！”</em> 普通 ACL 只能看前 16 位是 <code>10.1</code>，结果 <code>10.1.0.0/16</code>、<code>10.1.1.0/24</code>、<code>10.1.1.1/32</code> 全混在一起漏了进来！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🧰 生活类比：大筛子（ACL）vs 带游标卡尺的分拣机（IP-Prefix）</div>',
        '    <p><strong>ACL</strong> 像只看地址是不是“北京朝阳区”的粗筛子，大货柜和小信封全放进去；<strong><span class="term" data-term="ip-prefix">IP-Prefix</span></strong> 则自带游标卡尺——不仅看地址开头是不是“朝阳区”，还能精确量出“箱子尺寸必须卡在 24 号到 24 号之间（<code>greater-equal 24 less-equal 24</code>）”！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧮 二、零跳跃推演：IP-Prefix 掩码长度三道必考例题</h2>',
        '  <p>IP-Prefix 规则格式是：<code>ip ip-prefix 名字 index 序号 permit/deny 网络号 基础掩码 [greater-equal 最小] [less-equal 最大]</code>。跟着我们逐条验算：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>IP-Prefix 写法</th><th>能放行哪些路由？</th><th>小白最容易踩的坑</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><code>permit 10.1.0.0 16</code></td><td><strong>只有</strong> <code>10.1.0.0/16</code> 这一条！</td><td>不写 <code>ge/le</code> 时掩码必须严格等于 16，不会匹配 <code>/24</code>。</td></tr>',
        '      <tr><td><code>permit 10.1.0.0 16 greater-equal 24 less-equal 24</code></td><td>前 16 位是 <code>10.1</code> 且掩码<strong>刚好 /24</strong>（如 <code>10.1.2.0/24</code>）</td><td><code>10.1.0.0/16</code> 和 <code>10.1.1.1/32</code> 都会被拦下！</td></tr>',
        '      <tr><td><code>permit 0.0.0.0 0</code></td><td><strong>只有</strong>默认路由 <code>0.0.0.0/0</code> 这一条！</td><td>千万别以为它代表“放行所有路由”！</td></tr>',
        '      <tr><td><code>permit 0.0.0.0 0 less-equal 32</code></td><td><strong>全部 IPv4 路由</strong>（掩码 0~32 全包）</td><td>常用来兜底放行其余路由。</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>记住隐藏铁律：</strong>IP-Prefix 末尾自动藏着一条 <code>deny 0.0.0.0 0 less-equal 32</code>！如果你只写了 <code>deny</code> 某一条，却忘了在后面补一条 <code>permit 0.0.0.0 0 less-equal 32</code>，那<strong>全网所有路由都会被瞬间清零断网！</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔪 三、Route-Policy 手术刀 &amp; Filter-Policy 门卫大爷</h2>',
        '  <p>',
        '    挑出路由后怎么处理？这里有两个工具：只想<strong>放行或拒绝</strong>（不改任何属性）用轻量级的 <span class="term" data-term="filter-policy">Filter-Policy</span>；既要过滤又想<strong>顺手改 Cost、Tag、Local_Pref</strong>，就上全能手术刀 <span class="term" data-term="route-policy">Route-Policy</span>！',
        '  </p>',
        '  <ul>',
        '    <li><strong>node 序号从小到大匹配：</strong>路由像走安检通道，先撞 <code>node 10</code>，命中了立刻执行并退出；没命中再往下撞 <code>node 20</code>。</li>',
        '    <li><strong>同一 node 内多条 <code>if-match</code> 是“且（AND）”关系：</strong>比如同时写了 <code>if-match ip-prefix A</code> 和 <code>if-match tag 100</code>，必须两个条件同时满足才算命中！</li>',
        '    <li><strong>末尾默认隐式拒绝：</strong>只写 <code>node 10 deny</code> 拒掉一条烂路由后，<strong>必须再加一个空的 <code>route-policy RP permit node 20</code></strong>（不写 <code>if-match</code> 代表匹配所有），否则剩下好路由全被暗中扔掉！</li>',
        '  </ul>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（系统视图 <code>[R1]</code>）</div>',
        '    <div class="cli-line"><code>[R1] ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>ip ip-prefix P1</strong>：新建名叫 P1 的前缀列表</span>',
        '      <span class="cli-word-chip"><strong>index 10</strong>：规则序号 10（从小到大查）</span>',
        '      <span class="cli-word-chip"><strong>permit 10.1.0.0 16</strong>：放行前 16 位为 10.1 的网段</span>',
        '      <span class="cli-word-chip"><strong>greater-equal 24 less-equal 24</strong>：掩码长度卡死 24~24</span>',
        '    </div>',
        '    <div class="cli-line" style="margin-top:10px;"><code>[R1] route-policy RP-IN deny node 10</code><br/><code>[R1-route-policy] if-match ip-prefix P1</code><br/><code>[R1] route-policy RP-IN permit node 20</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>deny node 10</strong>：10 号工位动作是拒绝</span>',
        '      <span class="cli-word-chip"><strong>if-match ip-prefix P1</strong>：命中 P1 就拦下</span>',
        '      <span class="cli-word-chip"><strong>permit node 20</strong>：空放行工位！兜底放行其余路由</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>写错序号在系统视图敲 <code>undo ip ip-prefix P1 index 10</code> 或 <code>undo route-policy RP-IN node 10</code>；查看规则命中情况敲 <code>display ip ip-prefix P1</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我只写了一句 <code>route-policy RP deny node 10</code> 配 <code>if-match</code>，结果全网路由都没了？</strong><br/>',
        '  A：踩中了经典头号大坑！<code>Route-Policy</code> 末尾默认隐藏着「拒绝所有未命中路由」。只要想保留其余路由，<strong>务必补一条空的 <code>permit node 20</code></strong>。</p>',
        '  <p><strong>Q2：同一个 <code>node 10</code> 下面写了两行 <code>if-match</code>，是“满足其一”还是“全部满足”？</strong><br/>',
        '  A：不同 <code>if-match</code> 类型之间是<strong>且（AND）</strong>关系；而同一种 <code>if-match ip-prefix</code> 里写多条或一个列表里有多个 index 才是<strong>或（OR）</strong>关系。</p>',
        '  <p><strong>Q3：既然 Route-Policy 这么强，还有必要学 Filter-Policy 吗？</strong><br/>',
        '  A：当然！Filter-Policy 命令更简短，当你只需要“拦/放某几条路由”而不用改属性时，挂在 <code>filter-policy ip-prefix P1 import</code> 上一秒搞定。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>抓路由用 <strong>IP-Prefix</strong>（能卡死 <code>greater-equal</code> / <code>less-equal</code> 掩码范围），ACL 管不了掩码长度。</li>',
        '    <li><code>0.0.0.0 0</code> 只匹配默认路由，<code>0.0.0.0 0 less-equal 32</code> 才匹配全部路由。</li>',
        '    <li><strong>Route-Policy</strong> 按 <code>node</code> 从小到大匹配，末尾隐式拒绝——只写 <code>deny</code> 时必须补空 <code>permit</code> 兜底！</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C5-2）：</strong>手握 <code>Route-Policy</code> 手术刀后，我们马上用它去解决企业合并时最吓人的故障——<strong>双点双向路由引入死循环</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-5-1-prefix-policy",
      vizIntro: "点击 5 步动态图解：亲眼对比 ACL 与 IP-Prefix 游标卡尺抓路由的差异，并跟踪一条路由走过 Route-Policy 10 号、20 号工位和末尾隐式拒绝门！",
      labId: "lab-core-5-1-prefix-policy",
      labIntro: "你在给核心路由器写路由筛选策略：用 IP-Prefix 精准锁死 /24 网段、区分默认路由与全路由，最后补齐 Route-Policy 空 permit 兜底救活全网！",
      quizzes: [
        {
          q: "管理员想精确匹配 `10.1.0.0/16` 网段下所有子网掩码长度刚好为 `/24` 的子网路由，不放行 `/16` 汇总也不放行 `/32` 主机路由，最精准的配置是？",
          options: [
            "`acl 2000` 配 `rule permit source 10.1.0.0 0.0.255.255`",
            "`ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24`",
            "`ip ip-prefix P1 index 10 permit 10.1.0.0 16`",
            "`ip ip-prefix P1 index 10 permit 0.0.0.0 0 less-equal 32`"
          ],
          answer: 1,
          explain: "普通 ACL 无法检查子网掩码长度；`permit 10.1.0.0 16` 未加 ge/le 时仅匹配 `/16` 本身。只有加上 `greater-equal 24 less-equal 24` 才能把掩码精准卡死在 `/24`。"
        },
        {
          q: "在华为设备配置 IP-Prefix 时，下面哪条规则的真实含义是「只精准匹配默认路由 `0.0.0.0/0`」？",
          options: [
            "`ip ip-prefix DEF index 10 permit 0.0.0.0 0`",
            "`ip ip-prefix DEF index 10 permit 0.0.0.0 0 less-equal 32`",
            "`ip ip-prefix DEF index 10 permit 0.0.0.0 24 greater-equal 24`",
            "`ip ip-prefix DEF index 10 deny 0.0.0.0 0`"
          ],
          answer: 0,
          explain: "不写 `greater-equal` 和 `less-equal` 时，掩码长度必须严格等于基础掩码 `0`，因此 `permit 0.0.0.0 0` 仅匹配默认路由 `0.0.0.0/0`；加上 `less-equal 32` 才是放行所有 IPv4 路由。"
        },
        {
          q: "某工程师只想过滤掉 `192.168.99.0/24` 这一条路由，放行其余所有路由。他只敲了 `route-policy RP deny node 10` 并用 `if-match` 匹配该网段后就调用了，结果全网其他路由也全消失了。原因是什么？",
          options: [
            "Route-Policy 不支持使用 `deny` 动作",
            "Route-Policy 末尾隐藏着默认拒绝未命中路由的规则，缺少一条空的 `permit` 节点兜底放行其余路由",
            "必须把 node 序号改为 100 才会生效",
            "因为没有同时配置 PBR 重定向"
          ],
          answer: 1,
          explain: "Route-Policy 默认隐式拒绝所有未命中的路由。只写一个 `deny node 10` 而没有补空的 `permit node 20`，会导致其余所有好路由也被默认丢弃。"
        },
        {
          q: "当管理员只需要控制某个路由协议「接收或拒绝」指定网段路由，不需要修改 Cost、Tag 或 Local_Pref 等属性时，下列哪个工具最简洁直接？",
          options: [
            "Filter-Policy",
            "STP 边缘端口",
            "VLANIF 三层接口",
            "MAD 多主检测"
          ],
          answer: 0,
          explain: "Filter-Policy 专门用于配合 ACL 或 IP-Prefix 过滤路由的接收（import）或发布（export），不能修改路由属性，是最轻量的路由门禁工具。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C5-2：双点双向路由引入次优与环路（Tag + 优先级双保险）
     * ====================================================================== */
    {
      id: "core-5-2-import-loop",
      order: 14.2,
      code: "C5-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第5章 路由策略与流量转发路径控制",
      title: "两台边界互抄作业死循环！—— 双点双向路由引入次优与环路",
      subtitle: "手把手推演 OSPF（10/150）与 IS-IS（15）的“优先级陷阱”，用 Tag + Preference 双保险彻底锁死回灌",
      oneGoal: "一句话目标：看懂双点双向引入为什么会造成次优路径与死循环，并熟练运用「apply tag 拒回灌 + preference 调优先级」双保险防环。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上节课（C5-1）我们学会了用 <span class="term" data-term="ip-prefix">IP-Prefix</span> 和 <span class="term" data-term="route-policy">Route-Policy</span> 当“路由手术刀”。今天马上实战一场企业合并最容易炸网的灾难：一边分公司跑 <span class="term" data-term="ospf">OSPF</span>，一边总部跑 <span class="term" data-term="isis">IS-IS</span>，两台边界路由器 R2 和 R3 同时互相 <code>import-route</code>——<strong>为什么几秒钟后全网路由开始疯狂兜圈绕远路？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔄 一、零前置拆解：什么是双点双向引入？</h2>',
        '  <p>',
        '    为了避免只有一台边界路由器挂了就全网断联，企业一定会放 <strong>R2 和 R3 两台边界路由器</strong>（双点），并同时把 OSPF 路由导进 IS-IS、又把 IS-IS 路由导进 OSPF（双向）。这就是 HCIP 必考的 <span class="term" data-term="import-loop">双点双向路由引入</span>。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📚 生活类比：两个班长互抄作业抄成死循环</div>',
        '    <p>张班长（R2）抄了左边数学班（OSPF）的答案发进右边英语班（IS-IS）；英语班传了一圈到李班长（R3）手里，李班长根本不知道这是数学班原创的，反手又当“英语班新答案”抄回数学班！<strong>一旦没有记号区分原创和二手，两边就会来回倒灌、越绕越乱！</strong></p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>💣 二、零跳跃推演：华为默认优先级数字暗藏的“大坑”</h2>',
        '  <p>光靠想象不够直观，我们用 4 步慢动作把 <code>192.168.10.0/24</code>（原本在 OSPF 里的内网）怎么走偏演完（记住华为原则：<strong>优先级数值越小越优先！</strong>）：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>协议 / 路由类型</th><th>华为默认优先级（Preference）</th><th>谁更被路由器信任？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td>OSPF 内部路由</td><td><code>10</code></td><td>🥇 最优先（比 IS-IS 小）</td></tr>',
        '      <tr><td>IS-IS（内部 / 外部默认）</td><td><code>15</code></td><td>🥈 居中</td></tr>',
        '      <tr><td>OSPF 外部路由（<code>import-route</code> 引入的）</td><td><strong><code>150</code></strong></td><td>🥉 <strong>最不被信任！（比 IS-IS 15 差十倍！）</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <ol>',
        '    <li><strong>第 1 步（正常起源）：</strong>R1 在 OSPF 里发布 <code>192.168.10.0/24</code>，R2 和 R3 从 OSPF 学到它，优先级是 <code>10</code>。</li>',
        '    <li><strong>第 2 步（R2 引入）：</strong>R2 执行 <code>import-route ospf</code> 把它倒进 IS-IS，并传给 R3。</li>',
        '    <li><strong>第 3 步（R3 倒灌与次优诞生）：</strong>R3 此时既从 OSPF 学到了（优先级 <code>10</code>），又从 IS-IS 学到了（优先级 <code>15</code>）。此时 R3 还算清醒（<code>10 &lt; 15</code>）；<strong>可如果反过来，一条原本在 IS-IS 里的路由（15）被 R2 导成 OSPF 外部路由（<code>150</code>），再经 R3 反导，或者某条 OSPF 外部路由先被 R2 导进 IS-IS（<code>15</code>）再传到 R3 时——R3 会瞬间嫌弃 OSPF 外部的 <code>150</code>，转身信任绕远路的 IS-IS（<code>15</code>）！</strong></li>',
        '    <li><strong>第 4 步（流量打圈 / 黑洞）：</strong>R3 去目的地明明直连左边更快，却因为被 <code>15 &lt; 150</code> 骗了而往右边绕一大圈回 R2，最终形成<strong>次优路径甚至永久环路</strong>！</li>',
        '  </ol>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛡️ 三、双保险手术：Tag 拒回灌 + Preference 纠偏次优</h2>',
        '  <p>工程上治好双点双向引入，绝不靠祈祷，而是同时上两把锁：</p>',
        '  <ul>',
        '    <li><strong>第一把锁 · <span class="term" data-term="route-tag">路由标记 Tag</span>（防回灌）：</strong>R2 和 R3 把 OSPF 路由引入 IS-IS 时，用 <code>Route-Policy</code> 统一盖章 <code>apply tag 100</code>；反之从 IS-IS 引回 OSPF 时，第一条规则就写 <code>if-match tag 100</code> → <code>deny</code>，看到自家红章当场拦死绝不倒灌！</li>',
        '    <li><strong>第二把锁 · 调整优先级 <code>preference</code>（纠次优）：</strong>在 OSPF 进程下把外部路由优先级 <code>preference ase</code> 适当调小（例如改为 <code>14</code>，小于 IS-IS 的 <code>15</code>），或者调大引入后的 IS-IS 外部路由优先级（例如 <code>160</code>），让每台边界路由器永远优先相信真正的近路！</li>',
        '  </ul>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（系统与协议视图）</div>',
        '    <div class="cli-line"><code>[R2] route-policy O2I permit node 10</code><br/><code>[R2-route-policy] apply tag 100</code><br/><code>[R2] route-policy I2O deny node 10</code><br/><code>[R2-route-policy] if-match tag 100</code><br/><code>[R2] route-policy I2O permit node 20</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>O2I apply tag 100</strong>：OSPF→IS-IS 盖 100 号红章</span>',
        '      <span class="cli-word-chip"><strong>I2O deny / if-match tag 100</strong>：看到 100 章拒不倒灌回 OSPF</span>',
        '      <span class="cli-word-chip"><strong>I2O permit node 20</strong>：空放行其余真正属于 IS-IS 的路由</span>',
        '    </div>',
        '    <div class="cli-line" style="margin-top:10px;"><code>[R2-ospf-1] import-route isis 1 route-policy I2O</code><br/><code>[R2-ospf-1] preference ase 155</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>import-route isis 1</strong>：引入 IS-IS 进程 1 路由</span>',
        '      <span class="cli-word-chip"><strong>route-policy I2O</strong>：套上刚写好的防回灌策略</span>',
        '      <span class="cli-word-chip"><strong>preference ase 155</strong>：示例调整外部优先级（须按拓扑大小对比设定）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>取消引入敲 <code>undo import-route isis 1</code>；排查路由 Tag 值与优先级敲 <code>display ip routing-table 192.168.10.0 verbose</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：如果公司只有一台边界路由器 R2（单点双向），也会出现这种回灌环路吗？</strong><br/>',
        '  A：一般不会！因为只有 R2 一个口子，它自己知道路由是从哪学来的，不会自己绕一圈传回自己。<strong>只要出现两台或以上边界（双点），就必须做防环！</strong></p>',
        '  <p><strong>Q2：R2 给路由盖的 <code>Tag 100</code>，跨过 IS-IS 传到 R3 后还在不在？</strong><br/>',
        '  A：在！注意要使用 IS-IS 的 <code>cost-style wide</code>（宽度量），才能携带 Tag 信息，这是工程里常忘的小细节！</p>',
        '  <p><strong>Q3：为什么不直接把 OSPF 外部优先级改得跟内部（10）一模一样？</strong><br/>',
        '  A：千万别！如果外部路由和内部一样可信，边界路由器就分不清哪条是原生内网近路、哪条是引入的二手路，反而更容易抢走直连好路导致次优。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>双点双向引入最怕<strong>优先级倒挂</strong>（华为默认 OSPF 内部 <code>10</code> &lt; IS-IS <code>15</code> &lt; OSPF 外部 <code>150</code>）。</li>',
        '    <li><strong>防回灌第一锁：</strong>出向用 <code>Route-Policy</code> <code>apply tag</code> 盖章，反方向 <code>if-match tag</code> <code>deny</code> 拦下。</li>',
        '    <li><strong>纠次优第二锁：</strong>按实际拓扑合理调整 <code>preference</code>（让边界永远优先信任近路），并别忘了补空 <code>permit</code> 节点。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C5-3）：</strong>现在路由表已经干净无环了！可如果老板提出更刁钻的要求——<em>“研发部去百度走电信专线，访客去百度走便宜宽带”</em>，路由表只看目的地就办不到啦！下节课祭出 <strong>PBR 策略路由与 MQC 三步积木</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-5-2-import-loop",
      vizIntro: "点击 5 步动态图解：亲眼目睹 R2 与 R3 双向引入时，15 与 150 的优先级陷阱怎么把流量骗进次优回灌圈，再看 Tag 印章 + 优先级调整如何瞬间止环！",
      labId: "lab-core-5-2-import-loop",
      labIntro: "两台边界路由器 R2 和 R3 刚上线就狂丢包！一步步开启 wide 度量、给 O2I 打上 Tag 100、在 I2O 拦截 Tag 100 并调整优先级，亲手拯救崩溃的双协议核心网。",
      quizzes: [
        {
          q: "在华为路由器默认路由优先级（Preference）中，OSPF 内部、IS-IS 和 OSPF 外部路由（ASE）从最优先到最不优先的正确排序是？",
          options: [
            "OSPF 外部（10）> OSPF 内部（15）> IS-IS（150）",
            "OSPF 内部（10）> IS-IS（15）> OSPF 外部（150）",
            "IS-IS（10）> OSPF 内部（15）> OSPF 外部（150）",
            "三者优先级完全相同，都是 100"
          ],
          answer: 1,
          explain: "华为遵循「数值越小越优先」：OSPF 内部默认 10，IS-IS 默认 15，而 OSPF 外部路由默认高达 150。这个巨大落差正是双点双向引入发生次优绕路的根源。"
        },
        {
          q: "在两台边界路由器 R2 和 R3 上同时配置了 OSPF 与 IS-IS 的双点双向 `import-route` 后，出现路由震荡与次优绕行。最标准的工程防环双保险方案是？",
          options: [
            "拔掉 R3 的所有网线改成单点接入",
            "引入时通过 Route-Policy 打上 Tag 标记、反方向拒绝该 Tag 防止回灌，并配合调整协议优先级 Preference",
            "把两台路由器的 MTU 全部改成 500",
            "把所有接口都设为 `silent-interface`"
          ],
          answer: 1,
          explain: "双点双向引入防环的黄金组合就是「Tag 标记 + Route-Policy 过滤（防回灌死循环）」与「合理调整 Preference（消除优先级倒挂导致的次优路径）」。"
        },
        {
          q: "在 R2 把 OSPF 路由引入 IS-IS 并打上 `apply tag 100` 后，为什么工程里还要提醒检查 IS-IS 的度量类型 `cost-style wide`？",
          options: [
            "因为宽度量模式才能携带并把路由 Tag 属性正常传递到对端边界路由器 R3",
            "因为窄度量模式不支持 IPv4 地址",
            "因为宽度量会把 IS-IS 优先级改成 0",
            "因为不改宽度量就无法登录 SSH"
          ],
          answer: 0,
          explain: "传统窄度量（narrow）TLV 不支持携带管理 Tag；只有启用宽度量 `cost-style wide`，IS-IS 才能把 `Tag 100` 一路传给 R3，让 R3 准确识别并拒绝回灌。"
        },
        {
          q: "如果 R2 的 `I2O` 策略里写了 `route-policy I2O deny node 10` + `if-match tag 100` 和空 `permit node 20`，当一条不带 Tag（原本就属于 IS-IS 的原生网段）来到 R2 时会怎样？",
          options: [
            "在 node 10 被直接丢弃",
            "不命中 node 10，进入 node 20 后被正常放行引入 OSPF",
            "路由器会立刻重启",
            "该路由的 Tag 会自动变成 100 后被丢弃"
          ],
          answer: 1,
          explain: "原生 IS-IS 路由没有 Tag 100，所以跳过 node 10，命中空的 `permit node 20` 后顺利引入 OSPF，既防住了回灌又不影响正常跨协议互通。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C5-3：PBR 策略路由与 MQC 三步积木
     * ====================================================================== */
    {
      id: "core-5-3-pbr-mqc",
      order: 14.3,
      code: "C5-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第5章 路由策略与流量转发路径控制",
      title: "按部门强行指路 —— PBR 策略路由与 MQC 三步积木",
      subtitle: "跳出“只看目的地”的死规矩！用流分类、流行为、流策略三块乐高积木，让研发走 VIP 专线、访客走普通宽带",
      oneGoal: "一句话目标：分清路由策略与 PBR 策略路由的平面差异，熟练用 MQC 三步积木配置按源 IP 重定向，并了解专线故障回退机制。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>在 C5-1 和 C5-2 里，我们学会了用 <span class="term" data-term="ip-prefix">IP-Prefix</span> 和 <span class="term" data-term="route-policy">Route-Policy</span> 把路由表调得清清爽爽。可老板又提了个新需求：<em>“同样是访问外网百度，<strong>研发部（10.10.10.0/24）必须走电信高速专线，访客区（10.20.20.0/24）必须走便宜宽带！</strong>”</em> 这下路由表彻底懵了——因为两条流量目的地一模一样，光看目的 IP 根本分不开！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛣️ 一、零前置拆解：路由策略 vs 策略路由（PBR），别念反了！</h2>',
        '  <p>中文名字只差倒装两个字，考试却天天拿它们设陷阱！记住下面这张对比表，一辈子不会混：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>对比维度</th><th>路由策略（Route-Policy）</th><th><span class="term" data-term="pbr">策略路由（PBR / MQC）</span></th></tr></thead>',
        '    <tbody>',
        '      <tr><td>工作在哪个平面？</td><td><strong>控制平面</strong>（改路由表里怎么写）</td><td><strong>转发平面</strong>（直接插队改数据包往哪扔）</td></tr>',
        '      <tr><td>看什么做决定？</td><td>只看<strong>路由条目</strong>（目的网段/掩码/Tag/AS）</td><td>可看<strong>源 IP、目的 IP、端口、协议、包大小</strong></td></tr>',
        '      <tr><td>谁的优先级更高？</td><td>普通路由表（排在后面）</td><td>🥇 <strong>高于普通路由表！命中直接强行掰弯</strong></td></tr>',
        '      <tr><td>生活类比</td><td>修改火车时刻表（调整路线图）</td><td>VIP 绿色特批调度单（列车发车前直接改道）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚦 生活类比：普通导航 vs 交警现场特批指挥</div>',
        '    <p>普通路由表像高德导航，不管谁开车去上海都让走京沪高速；<strong>PBR 策略路由</strong>就像站在路口的高级指挥官，一眼认出“这是研发部的 VIP 车队（源 IP），给我拐上专用高速（电信专线）；后面那辆是访客观光车，照旧走国道（普通宽带）！”</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧱 二、零跳跃推演：华为 MQC 三步搭积木实战</h2>',
        '  <p>在华为 YunShan OS 和新一代路由器/交换机里，配置 PBR 重定向或限速统一推荐用优雅的 <span class="term" data-term="mqc">MQC 模块化流控</span>。只需要按顺序搭三块积木：</p>',
        '  <ol>',
        '    <li><strong>第 1 块 · 流分类（<code>traffic classifier</code>）：</strong>装个摄像头定义“<strong>抓谁</strong>”（先写条 ACL 3000 匹配源网段 <code>10.10.10.0/24</code> 研发部，再把 ACL 挂进分类里）。</li>',
        '    <li><strong>第 2 块 · 流行为（<code>traffic behavior</code>）：</strong>装条机械臂定义“<strong>干嘛</strong>”（比如 <code>redirect ip-nexthop 202.100.1.1</code> 强行掰到电信专线网关，或者顺手限速 <code>car</code>）。</li>',
        '    <li><strong>第 3 块 · 流策略（<code>traffic policy</code>）：</strong>把摄像头和机械臂配对拼在一起，最后挂到连接内网的接口 <strong><code>inbound</code> 入方向</strong>（数据包一进路由器就立刻分流）！</li>',
        '  </ol>',
        '  <p><strong>💡 贴心逃生机制：</strong>万一电信专线挖断了怎么办？只要下一跳 <code>202.100.1.1</code> 不可达，数据包不会傻傻全扔进黑洞，设备默认会<strong>回退去查普通路由表</strong>，借普通宽带应急逃生！（也可以在关键场景配合 NQA/BFD 联动探测更灵敏。）</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（系统与接口视图）</div>',
        '    <div class="cli-line"><code>[AR1] traffic classifier C-RD</code> → <code>if-match acl 3000</code><br/><code>[AR1] traffic behavior B-TELECOM</code> → <code>redirect ip-nexthop 202.100.1.1</code><br/><code>[AR1] traffic policy P-EXIT</code> → <code>classifier C-RD behavior B-TELECOM</code><br/><code>[AR1-GigabitEthernet0/0/1] traffic-policy P-EXIT inbound</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>traffic classifier C-RD</strong>：新建流分类抓研发部</span>',
        '      <span class="cli-word-chip"><strong>redirect ip-nexthop</strong>：强行重定向到电信下一跳</span>',
        '      <span class="cli-word-chip"><strong>traffic policy P-EXIT</strong>：绑定分类与行为</span>',
        '      <span class="cli-word-chip"><strong>inbound</strong>：挂在内网入口的入方向生效</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>想取消接口策略，进接口视图敲 <code>undo traffic-policy inbound</code>；排查命中包数敲 <code>display traffic policy statistics interface G0/0/1 inbound</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么流策略要挂在内网口的 <code>inbound</code> 入方向，而不是外网口的 <code>outbound</code>？</strong><br/>',
        '  A：你想想——数据包只有刚从内网口进来时，还没决定走哪个外网口！挂在 <code>inbound</code> 才能在查路由表之前及时拦住它、把研发部掰到电信口。</p>',
        '  <p><strong>Q2：如果研发部访问的是公司另一层内网服务器（<code>10.30.30.0/24</code>），会被 PBR 误伤扔去公网吗？</strong><br/>',
        '  A：非常好的警觉！所以 ACL 3000 最好先 <code>rule 5 deny ip source 10.10.10.0 0.0.0.255 destination 10.0.0.0 0.255.255.255</code> 放过内网互访，或者直接在 <code>traffic classifier</code> 前面优先放行内网流量走普通路由表！</p>',
        '  <p><strong>Q3：MQC 拆成三步写好麻烦，有什么好处？</strong><br/>',
        '  A：超级好维护！以后你想把研发部改走联通专线，只需要改 <code>traffic behavior</code> 里那一行 IP，摄像头（classifier）和接口绑定动都不用动！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>路由策略</strong>改控制平面的路由表；<strong>PBR 策略路由</strong>在转发平面插队，优先级<strong>高于普通路由表</strong>。</li>',
        '    <li>华为推荐 <strong>MQC 三步积木</strong>：<code>classifier</code>（抓谁）→ <code>behavior</code>（干嘛）→ <code>policy</code>（绑定）→ 挂内网口 <code>inbound</code>。</li>',
        '    <li>写重定向 ACL 时务必<strong>排除内网互访网段</strong>，防止把公司内网流量误扔进公网专线！</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C6-1）：</strong>第 5 章控制平面与转发路径圆满收官！下一章切换到高速园区交换机——<strong>老版 STP 断线傻等 50 秒怎么破？</strong>欢迎 <strong>RSTP 快速生成树</strong> 登场！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-5-3-pbr-mqc",
      vizIntro: "点击 5 步动态图解：看着研发部与访客区发往同一外网目的地的数据包，如何被挂在 inbound 的 MQC 积木精准拆开、分别送进电信专线与普通宽带，并在专线故障时自动回退！",
      labId: "lab-core-5-3-pbr-mqc",
      labIntro: "亲手搭建一套 MQC 流控分流方案：先排查漏排除内网互访的坑，再按顺序拼好流分类、流行为和流策略挂到内网入口 inbound，让研发与访客各走各路！",
      quizzes: [
        {
          q: "某路由器同时存在一条指向普通宽带网关的默认路由，以及挂在内网入接口上的 MQC/PBR 策略路由（将研发部 `10.10.10.0/24` 重定向至电信专线下一跳）。当研发部访问公网时，流量会怎么走？",
          options: [
            "完全忽略策略路由，按普通默认路由走普通宽带",
            "策略路由优先级高于普通路由表，研发部流量会被强行重定向走电信专线",
            "数据包会被复制两份同时发往两条线路",
            "路由器会直接丢弃该数据包并报错"
          ],
          answer: 1,
          explain: "策略路由（PBR/MQC 重定向）工作在转发平面，优先级高于普通 IP 路由表，因此命中流分类条件后会优先按策略指定的下一跳走电信专线。"
        },
        {
          q: "在华为设备上使用 MQC 模块化方式配置策略路由重定向，正确的三个组件组装顺序是？",
          options: [
            "先建 `traffic policy`，再建 `traffic behavior`，最后建 `traffic classifier`",
            "先建流分类 `traffic classifier` 和流行为 `traffic behavior`，再用 `traffic policy` 将两者绑定后应用到接口",
            "只需要写一条 `ip route-static` 即可完成 MQC 配置",
            "在全局视图下直接输入 `redirect ip-nexthop`"
          ],
          answer: 1,
          explain: "MQC 遵循经典三步积木结构：classifier（识别流量）→ behavior（定义动作如重定向/限速）→ policy（绑定二者并挂到接口方向）。"
        },
        {
          q: "给双出口企业网关配置研发部公网分流策略时，该 `traffic-policy` 通常应该挂在哪个接口的哪个方向？",
          options: [
            "连接内网部门的接口 `inbound` 入方向",
            "电信外网出口的 `outbound` 出方向",
            "普通宽带出口的 `outbound` 出方向",
            "管理网口 Console 口"
          ],
          answer: 0,
          explain: "数据包必须在刚从内网进入路由器、尚未查路由表选定出口前被拦截并改道，因此要挂在内网接口的 `inbound` 入方向。"
        },
        {
          q: "配置用于 PBR 重定向研发部流量上电信专线的 ACL 时，如果只写 `permit ip source 10.10.10.0 0.0.0.255` 而不排除公司内网目的网段，最可能引发什么故障？",
          options: [
            "研发部完全无法获得 DHCP 地址",
            "研发部访问公司其他内网网段（如财务服务器）的流量也被误重定向去电信公网出口导致断联",
            "所有交换机 MAC 地址表被清空",
            "IS-IS 邻居全部退回 Down 状态"
          ],
          answer: 1,
          explain: "不排除内网目的网段会导致内网互访流量也命中重定向策略，被强行扔向公网下一跳而访问失败；实战中应先用 deny/高优先级规则豁免内网互访流量。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C6-1：RSTP 端口角色状态改进、P/A 握手与边缘端口 EP
     * ====================================================================== */
    {
      id: "core-6-1-rstp",
      order: 15.1,
      code: "C6-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第6章 交换技术核心：RSTP、MSTP 与堆叠集群",
      title: "告别 STP 傻等 50 秒！—— RSTP 角色状态改进、P/A 握手与边缘端口 EP",
      subtitle: "从「干等倒计时」进化到「对讲机 1 秒双确认」，再给接电脑的网口装上秒通护盾（BPDU 保护 & 根保护）",
      oneGoal: "一句话目标：掌握 RSTP 3 状态与 4 角色，理解 P/A 同步握手为什么能亚秒级转发，并会给终端口配边缘端口与防误接保护。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>在 HCIA 阶段我们学过 <span class="term" data-term="stp">STP 生成树</span> 能防二层广播风暴。但到了几百人的公司里，老 STP 露出一个让人抓狂的短板：<strong>只要主光纤断开，全公司得傻等 30~50 秒才恢复（Listening 15s + Learning 15s + Max Age 20s）！</strong>连员工刚开机插网线都要干等半分钟才能上网。今天登场的第一位救星就是 <span class="term" data-term="rstp">RSTP（快速生成树，802.1w）</span>！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 一、零前置拆解：RSTP 三板斧把 50 秒压成 1 秒以内</h2>',
        '  <p>RSTP 没换防环的核心思路，但动了三场大手术：</p>',
        '  <ul>',
        '    <li><strong>① 状态大瘦身（5 种 → 3 种）：</strong>把老 STP 里让人发晕的 Disabled、Blocking、Listening 统统合并成 <strong><code>Discarding</code>（丢弃，不转发也不学 MAC）</strong>，只保留 <code>Discarding → Learning → Forwarding</code> 三态！</li>',
        '    <li><strong>② 角色更清楚（<span class="term" data-term="alt-backup-port">Alternate 与 Backup</span>）：</strong>把笼统的“阻塞口”拆成两个有备无患的角色——<code>Alternate</code> 是去往根桥的<strong>备用上行口</strong>（主根口断了直接秒顶上），<code>Backup</code> 是同一网段的<strong>备用指定口</strong>。</li>',
        '    <li><strong>③ <span class="term" data-term="pa-handshake">P/A 快速协商机制</span>：</strong>两台交换机不再干等 30 秒倒计时！上游喊一句 <code>Proposal</code>（我要马上转发），下游先临时锁住自己其他非边缘端口防环（叫 Sync 同步），立刻回 <code>Agreement</code>，双方端口一秒跳进 <code>Forwarding</code>！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📻 生活类比：傻等老红灯 vs 铁路对讲机双确认</div>',
        '    <p><strong>老 STP</strong> 像没传感器的老红灯——哪怕前方一路畅通也要罚站 30 秒；<strong>RSTP 的 P/A 握手</strong>像铁路调度员拿对讲机确认：“前方清道完毕我要发车（Proposal）”→ 对面锁好岔道秒回“安全请通行（Agreement）”，一秒直接放行！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚪 二、零跳跃推演：边缘端口（EP）与两大安全护盾</h2>',
        '  <p>接员工电脑、打印机的接入交换机端口，根本不可能接出二层环路！但如果不做优化，电脑插线照样傻等。敲上 <span class="term" data-term="edge-port">边缘端口</span> 后：</p>',
        '  <ul>',
        '    <li><strong>秒进转发：</strong>网线插上立刻进 <code>Forwarding</code>，开机秒领 DHCP IP。</li>',
        '    <li><strong>不再乱刷全网：</strong>员工每天开关机拔插网线，<strong>不再触发拓扑变更（TC）去清空全网交换机 MAC 表！</strong></li>',
        '    <li><strong>护盾 1 · <span class="term" data-term="bpdu-protection">BPDU 保护</span>：</strong>配在<strong>边缘端口</strong>所在交换机系统视图（<code>stp bpdu-protection</code>）。万一有员工手贱把小交换机插到工位网口发来 BPDU，立刻把该口自动关停（Error-Down），杜绝全网震荡！</li>',
        '    <li><strong>护盾 2 · <span class="term" data-term="root-protection">根保护</span>：</strong>配在核心根桥面向下联的<strong>指定端口</strong>（<code>stp root-protection</code>）。万一下面新接进来的交换机优先级配得更低想抢根桥，直接把该口置为 Discarding 冷静着！</li>',
        '  </ul>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（系统与接口视图）</div>',
        '    <div class="cli-line"><code>[SW1] stp mode rstp</code><br/><code>[SW1] stp bpdu-protection</code><br/><code>[SW1-GigabitEthernet0/0/10] stp edged-port enable</code><br/><code>[CORE-GigabitEthernet0/0/1] stp root-protection</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>stp mode rstp</strong>：切换为快速生成树模式</span>',
        '      <span class="cli-word-chip"><strong>stp bpdu-protection</strong>：全局守护边缘口防私接</span>',
        '      <span class="cli-word-chip"><strong>stp edged-port enable</strong>：接电脑网口秒通</span>',
        '      <span class="cli-word-chip"><strong>stp root-protection</strong>：核心指定口防抢根</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>取消边缘口敲 <code>undo stp edged-port</code>；查看角色与状态（留意 Root/Desi/Alte/Back）敲 <code>display stp brief</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：如果我给某个接电脑的口配了边缘端口，但不小心真把两根网线接成交换机环路了怎么办？</strong><br/>',
        '  A：如果没开 BPDU 保护，该口收到 BPDU 后会自动退回普通端口参与 RSTP 防环；如果开了 BPDU 保护，该口会直接 Error-Down 关闭报警，等排障完再 <code>restart</code> 恢复。</p>',
        '  <p><strong>Q2：P/A 快速握手是不是任何链路都能触发？</strong><br/>',
        '  A：必须满足<strong>点对点全双工链路</strong>（现代交换机直连光纤/网线几乎都是）；老式半双工集线器网段不行。</p>',
        '  <p><strong>Q3：根保护能不能配在核心交换机自己的 Root 根端口上？</strong><br/>',
        '  A：千万不能！根保护<strong>只能配在指定端口（Designated Port）</strong>上；根桥本身只有指定端口没有根端口。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>RSTP</strong> 精简为 <strong>3 种状态</strong>（Discarding/Learning/Forwarding）和 <strong>4 种角色</strong>（Root/Designated/Alternate/Backup）。</li>',
        '    <li><strong>P/A 握手</strong>靠“提议 → 同步阻塞非边缘口 → 确认”实现亚秒级转发。</li>',
        '    <li>接电脑必开 <strong>边缘端口</strong> + 全局 <strong>BPDU 保护</strong>；核心指定口可配 <strong>根保护</strong> 牢牢守住根桥宝座。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C6-2）：</strong>RSTP 虽然够快，可它还是只有<strong>一棵树</strong>——左边光纤跑满，右边光纤常年吃灰！下节课看 <strong>MSTP 多生成树</strong> 怎么让两条昂贵光纤一起干活！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-6-1-rstp",
      vizIntro: "点击 5 步动态图解：看着老 STP 50 秒罚站变身 RSTP 3 态 4 角色，完整演示 P/A（Proposal/Agreement）Sync 同步握手与边缘端口秒通！",
      labId: "lab-core-6-1-rstp",
      labIntro: "你在优化一栋新办公楼的二层接入网：把模式切到 RSTP、给员工电脑口配边缘端口、开启 BPDU 保护拦截私接小交换机，再给核心指定口加上根保护！",
      quizzes: [
        {
          q: "员工反映新插网线开机后要等 30 秒左右才能上网，且邻桌拔网线偶发全楼闪断。在 RSTP 网络里最直接有效的优化命令是？",
          options: [
            "在连接终端电脑的接入端口开启边缘端口：`stp edged-port enable`",
            "把交换机模式退回老旧的 `stp mode stp`",
            "直接把交换机所有光纤拔掉",
            "把所有员工电脑网关改为 `0.0.0.0`"
          ],
          answer: 0,
          explain: "接终端电脑的端口不会接出环路。配置 `stp edged-port enable` 后插线立刻进入 Forwarding 秒通，且终端上下线不再触发拓扑变更刷新全网 MAC 表。"
        },
        {
          q: "在 RSTP 的 P/A（Proposal / Agreement）快速协商过程中，下游交换机收到上游发来的 Proposal 后，在回复 Agreement 之前必须先做什么动作防环？",
          options: [
            "把所有员工电脑全部踢下线重启",
            "先将自己除了边缘端口之外的其他非边缘端口同步置入 Discarding 阻塞状态（Sync），确认无环后再回复 Agreement",
            "主动把根桥优先级改成 65535",
            "发送 30 秒广播风暴测试带宽"
          ],
          answer: 1,
          explain: "Sync（同步阻塞）是 P/A 握手秒级转发又不产生临时环路的关键：先锁住其他非边缘端口，再秒回 Agreement，双方接口立刻安全进入转发。"
        },
        {
          q: "以下关于 RSTP 两种预备阻塞角色 `Alternate` 与 `Backup` 的说法，正确的是？",
          options: [
            "Alternate 是去往根桥的备用上行口（根端口的替补）；Backup 是同一网段上指定端口的备份",
            "Alternate 专门接打印机，Backup 专门接路由器",
            "两种端口都处于 Forwarding 转发状态",
            "只有老版 STP 才有 Alternate 端口"
          ],
          answer: 0,
          explain: "RSTP 精细拆分阻塞角色：Alternate 为 Root Port 的替补（主根口断秒顶上），Backup 为同一共享网段 Designated Port 的备份。"
        },
        {
          q: "为了防止核心根桥被下面新接入的交换机误抢，工程师应在哪里配置「根保护（`stp root-protection`）」？",
          options: [
            "在核心根桥面向下联交换机的指定端口（Designated Port）上",
            "在所有员工电脑的网卡属性里",
            "在接入交换机的 Console 控制台口上",
            "在路由器连接公网运营商的接口上"
          ],
          answer: 0,
          explain: "根保护只能配置在指定端口上；一旦该端口收到更优的 BPDU 试图抢根，就会立即被置入 Discarding 状态，保住核心根桥位置。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C6-2：MSTP 多生成树实例绑定与双上行负载分担
     * ====================================================================== */
    {
      id: "core-6-2-mstp",
      order: 15.2,
      code: "C6-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第6章 交换技术核心：RSTP、MSTP 与堆叠集群",
      title: "拒绝备线常年吃灰 —— MSTP 多生成树实例绑定与双上行负载分担",
      subtitle: "把 VLAN 10 赶去走左光纤、VLAN 20 赶去走右光纤！彻底吃透 MST 域三要素一致与 active region-configuration 激活坑",
      oneGoal: "一句话目标：理解 MSTP 多实例如何实现双上行 100% 负载分担与互备，牢记同域三要素一致和激活命令，避开域分裂陷阱。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上节课（C6-1）我们用 <span class="term" data-term="rstp">RSTP</span> 解决了「断线慢」的毛病，可公司花大钱拉了左右两条万兆光纤上核心，<strong>RSTP 还是只有一棵树</strong>——财务、研发、办公几十个 <span class="term" data-term="vlan">VLAN</span> 全挤在左光纤上，右边光纤常年被堵死吃灰！今天上场的 <span class="term" data-term="mstp">MSTP（多生成树，802.1s）</span> 专治这个浪费！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚖️ 一、零前置拆解：MSTP 把一根树枝劈成两条“专属车道”</h2>',
        '  <p>MSTP 的思路非常聪明：它继承了 RSTP 的秒级 P/A 握手，同时允许你把不同 VLAN 塞进<strong>不同的生成树实例（Instance）</strong>，每个实例各自选不同的根桥：</p>',
        '  <ul>',
        '    <li><strong>Instance 1（绑定 VLAN 10 · 财务/办公）：</strong>把左核心 <code>SW1</code> 设为主根桥（<code>root primary</code>），右核心 <code>SW2</code> 设为备根（<code>root secondary</code>）。→ <strong>平时 VLAN 10 走左光纤，右边口只阻塞 VLAN 10 当备胎！</strong></li>',
        '    <li><strong>Instance 2（绑定 VLAN 20 · 研发/视频）：</strong>反过来把右核心 <code>SW2</code> 设为主根桥，左核心 <code>SW1</code> 设为备根。→ <strong>平时 VLAN 20 走右光纤，左边口只阻塞 VLAN 20 当备胎！</strong></li>',
        '    <li><strong>断线自动互备：</strong>一旦左光纤挖断或 <code>SW1</code> 断电，VLAN 10 立刻亚秒级切到右光纤绕行，业务零中断！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🌉 生活类比：一桥封死 vs 两座跨江大桥分流</div>',
        '    <p><strong>RSTP</strong> 像把右桥永久拉上封锁线，所有车队都挤左桥；<strong>MSTP</strong> 则是分车道调度——财务车队平时走左桥、研发车队平时走右桥，两座桥同时 100% 干活；哪座桥维修，车队秒借另一座桥绕行！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 二、零跳跃推演：同 MST 域三要素一致 + 必忘激活命令</h2>',
        '  <p>要想让 SW1、SW2、SW3 这三台交换机彼此认可对方分好的车道（处在同一个 <strong>MST 域 Region</strong> 内），下面<strong>三要素必须一字不差</strong>：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>MST 域三要素</th><th>华为命令</th><th>一旦不一致会怎样？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>1. 域名（Region Name）</strong></td><td><code>region-name CAMPUS</code></td><td>对不上就分裂成两个不同域，无法按实例正确分流</td></tr>',
        '      <tr><td><strong>2. 修订级别（Revision Level）</strong></td><td><code>revision-level 1</code></td><td>默认 0，哪怕域名和映射都一样，修订号不同也会分裂！</td></tr>',
        '      <tr><td><strong>3. VLAN 与实例映射表</strong></td><td><code>instance 1 vlan 10</code> / <code>instance 2 vlan 20</code></td><td>两边对 VLAN 归属理解不同，直接无法协同负载分担</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（MST 域视图 + 系统视图）</div>',
        '    <div class="cli-line"><code>[SW1] stp region-configuration</code><br/><code>[SW1-mst-region] region-name CAMPUS</code><br/><code>[SW1-mst-region] revision-level 1</code><br/><code>[SW1-mst-region] instance 1 vlan 10</code><br/><code>[SW1-mst-region] instance 2 vlan 20</code><br/><code>[SW1-mst-region] active region-configuration</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>stp region-configuration</strong>：进入 MST 域配置</span>',
        '      <span class="cli-word-chip"><strong>region-name CAMPUS</strong>：设置域名</span>',
        '      <span class="cli-word-chip"><strong>revision-level 1</strong>：设置修订号</span>',
        '      <span class="cli-word-chip"><strong>instance 1 vlan 10</strong>：VLAN 10 绑入实例 1</span>',
        '      <span class="cli-word-chip"><strong>active region-configuration</strong>：<strong>必敲！激活生效</strong></span>',
        '    </div>',
        '    <div class="cli-line" style="margin-top:10px;"><code>[SW1] stp instance 1 root primary</code><br/><code>[SW1] stp instance 2 root secondary</code></div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>忘了敲 <code>active region-configuration</code> 配置压根不会生效！核对三要素敲 <code>display stp region-configuration</code>，看每个实例的阻塞口敲 <code>display stp instance 1 brief</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：那些没有被绑进 Instance 1 或 2 的 VLAN（比如 VLAN 1）去哪了？</strong><br/>',
        '  A：所有没被手工分配的 VLAN，默认都会老老实实留在 <strong>Instance 0</strong> 里，不用担心丢包。</p>',
        '  <p><strong>Q2：为什么我把三台交换机的域名、修订号、映射表全敲对了，<code>display</code> 一看还是旧映射？</strong><br/>',
        '  A：90% 是忘了敲最后那句灵魂命令：<strong><code>active region-configuration</code></strong>！不激活它就一直躺在草稿箱里不生效。</p>',
        '  <p><strong>Q3：用 <code>stp instance 1 root primary</code> 后，交换机的优先级实际变成了多少？</strong><br/>',
        '  A：华为设备会自动把它改成 <strong><code>0</code></strong>（全网最小，稳坐主根桥）；配 <code>root secondary</code> 则会自动改成 <strong><code>4096</code></strong> 当二把手！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>MSTP</strong> 把不同 VLAN 放进不同 <strong>Instance</strong> 并分别指定主备根桥，让双上行光纤 <strong>100% 负载分担</strong>又互备。</li>',
        '    <li>同 MST 域三要素必须完全一致：<strong>域名、修订级别、VLAN-实例映射表</strong>。</li>',
        '    <li>配置完 MST 域千万别忘了敲 <strong><code>active region-configuration</code></strong> 激活，否则只是草稿不生效！</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C6-3）：</strong>MSTP 虽然把两根光纤都用活了，但配置起来还是要敲好几台设备、管理好几个实例。<strong>有没有一种办法把两台核心交换机直接“合体”变成一台，连环路本身都消灭掉？</strong>欢迎 <strong>iStack / CSS 堆叠集群</strong> 登场！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-6-2-mstp",
      vizIntro: "点击 5 步动态图解：看着 VLAN 10 走左线（Instance 1）、VLAN 20 走右线（Instance 2）实现双线跑满，并在左光纤断开时亲眼见证 VLAN 10 借右线秒级绕行！",
      labId: "lab-core-6-2-mstp",
      labIntro: "排查并调通这栋大楼的 MSTP 双核心网络：修正不一致的修订级别、把 VLAN 10/20 绑对实例、别忘敲激活命令，最后给 SW1/SW2 配好互为主备的根桥！",
      quizzes: [
        {
          q: "两台或多台运行 MSTP 的交换机若想处在同一个 MST 域内协同工作，下列哪三项配置必须完全一致？",
          options: [
            "管理 IP 地址、设备主机名、SSH 密码",
            "域名（region-name）、修订级别（revision-level）、VLAN 与实例映射关系表",
            "端口速率、光纤长度、电源功率",
            "OSPF Area 号、BGP AS 号、VLANIF 网关"
          ],
          answer: 1,
          explain: "同 MST 域三要素缺一不可：域名、修订级别、VLAN-实例映射表必须一字不差，任何一项不一致都会导致域分裂。"
        },
        {
          q: "在华为交换机上配完了 MST 域的域名、修订号和 VLAN-实例映射后，必须执行哪条命令配置才会真正生效？",
          options: [
            "`stp mode stp`",
            "`active region-configuration`",
            "`reset saved-configuration`",
            "`undo stp enable`"
          ],
          answer: 1,
          explain: "`active region-configuration` 是华为 MSTP 域配置中最经典的必敲激活命令，不执行它则映射修改不会生效。"
        },
        {
          q: "在双核心 SW1、SW2 上部署 MSTP 实现负载分担：VLAN 10 绑 Instance 1、VLAN 20 绑 Instance 2。为了平时两条上行光纤同时跑流量、单核故障互备，最合理的根桥规划是？",
          options: [
            "SW1 同时做 Instance 1 和 2 的主根桥，SW2 都做备根桥",
            "SW1 做 Instance 1 主根（Instance 2 备根）；SW2 做 Instance 2 主根（Instance 1 备根）",
            "SW1 和 SW2 都关掉生成树",
            "把 VLAN 10 和 VLAN 20 全部放进 Instance 0"
          ],
          answer: 1,
          explain: "交叉指定主备根桥才能让 VLAN 10 走 SW1（左光纤）、VLAN 20 走 SW2（右光纤），实现双上行 100% 利用和单机故障秒级接管。"
        },
        {
          q: "在华为交换机上配置 `stp instance 1 root primary` 和 `stp instance 1 root secondary` 时，设备分别会自动把该实例的桥优先级调整为多少？",
          options: [
            "0 和 4096",
            "32768 和 65535",
            "10 和 15",
            "100 和 200"
          ],
          answer: 0,
          explain: "华为默认优先级为 32768；配 `root primary` 会自动设为 `0`（稳坐主根桥），配 `root secondary` 会自动设为 `4096`（担任备根桥）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C6-3：iStack 堆叠、CSS 集群与跨设备聚合免 STP
     * ====================================================================== */
    {
      id: "core-6-3-istack-css",
      order: 15.3,
      code: "C6-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第6章 交换技术核心：RSTP、MSTP 与堆叠集群",
      title: "两台物理交换机合体变一台！—— iStack 堆叠、CSS 集群与 MAD 防脑裂",
      subtitle: "现代大中型园区核心终极架构：跨设备 Eth-Trunk 彻底消灭二层环路，再给堆叠线装上防脑裂检测保险",
      oneGoal: "一句话目标：分清 iStack 与 CSS、理解物理双机合一如何用跨设备 Eth-Trunk 告别 STP 堵口，并掌握 MAD 防脑裂原理。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>一路学下来，我们让二层防环从 <span class="term" data-term="stp">STP</span>（50 秒罚站）进化到了 <span class="term" data-term="rstp">RSTP</span>（1 秒自愈），再到 <span class="term" data-term="mstp">MSTP</span>（双线分流）。可工程师忍不住提出终极一问：<em>“既然堵端口防环这么折腾，<strong>能不能干脆让网络拓扑里连环路都不存在？</strong>”</em> 答案就是现代大型园区核心标配——<span class="term" data-term="istack-css">iStack 堆叠与 CSS 集群</span>！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 一、零前置拆解：iStack vs CSS 与“合体免 STP”魔法</h2>',
        '  <p>用专用高速堆叠线缆把两台或多台物理交换机连起来，它们就能在逻辑上<strong>合体成一台超大号超级交换机</strong>（共用一个管理 IP、一张转发表）：</p>',
        '  <ul>',
        '    <li><strong>iStack（智能堆叠）：</strong>主要用于<strong>盒式交换机</strong>（比如 S5735/S6730 接入或汇聚）。</li>',
        '    <li><strong>CSS（集群交换系统）：</strong>主要用于<strong>高端框式核心交换机</strong>（比如 S12700 这种半人高大家伙）。</li>',
        '    <li><strong>跨设备 Eth-Trunk 消灭环路：</strong>下联接入交换机 <code>SW3</code> 向上分别连向左机 <code>SW1</code> 和右机 <code>SW2</code> 的两根光纤，在合体视角下可以直接捆成<strong>一根 <span class="term" data-term="eth-trunk">Eth-Trunk</span> 聚合口</strong>！物理三角形瞬间变成逻辑上的一根双倍宽直线——<strong>零二层环路、不用靠 STP 堵口、带宽直接翻倍、断一根光纤毫秒切换！</strong></li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🤖 生活类比：两台机甲合体 + 双车道直线桥</div>',
        '    <p>就像把两台双核电脑用高速神经线焊成<strong>一台大脑指挥的四核超级工作站</strong>（Master 主机发号施令，Standby 备机实时同步热备）。对面楼拉来的两根光纤分别插在左机和右机上，但在它眼里就是<strong>一条加粗双车道大马路</strong>，既没有环路又不怕断一线！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧠 二、零跳跃推演：堆叠线断了怎么办？MAD 多主检测防“脑裂”</h2>',
        '  <p>堆叠这么香，但工程师最怕一个极端事故：<strong>万一两台核心之间的专用堆叠线突然被拔断了怎么办？</strong></p>',
        '  <p>这时两边交换机都收不到对方心跳，<strong>同时以为对方死机了，于是各自站出来自称“老大（Master）”</strong>，用着完全相同的管理 IP 和 MAC 对外收发包——全网当场冲突炸锅！这就是臭名昭著的<strong>“双主脑裂（Split-Brain）”</strong>！</p>',
        '  <p>解决办法就是开启 <span class="term" data-term="mad">MAD 多主检测</span>（支持<strong>直连检测</strong>：专门多拉一根线互相核实；或<strong>代理检测</strong>：借助下联 Eth-Trunk 里的交换机当中间裁判）。一旦发现出现两个老大，MAD 会毫秒级<strong>把竞选失败那台机器的业务口全部关闭（只留管理口）</strong>，保住另一台正常扛起全公司业务！</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>二层防环方案</th><th>故障切换速度</th><th>双上行光纤利用率</th><th>管理复杂度与适用场景</th></tr></thead>',
        '    <tbody>',
        '      <tr><td>传统 <span class="term" data-term="stp">STP</span></td><td>30 ~ 50 秒</td><td>50%（一备常闲置）</td><td>仅老旧设备兼容</td></tr>',
        '      <tr><td><span class="term" data-term="rstp">RSTP</span></td><td>亚秒级（&lt;1s）</td><td>50%（单生成树）</td><td>中小型单核二层快速收敛</td></tr>',
        '      <tr><td><span class="term" data-term="mstp">MSTP</span></td><td>亚秒级（继承 RSTP）</td><td>100%（按 VLAN 分流）</td><td>无堆叠双核心（配置偏繁琐）</td></tr>',
        '      <tr><td><span class="term" data-term="istack-css">iStack / CSS</span> + 跨设备聚合</td><td><strong>毫秒级</strong>（硬件切换）</td><td><strong>100%（带宽叠加）</strong></td><td><strong>现代大中型园区核心/汇聚标配</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（iStack 与 MAD 示例）</div>',
        '    <div class="cli-line"><code>[SW1] stack slot 0 priority 200</code><br/><code>[SW1] interface Eth-Trunk 10</code> → <code>mad detect mode direct</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>stack slot 0 priority 200</strong>：提高优先级抢当 Master 主机</span>',
        '      <span class="cli-word-chip"><strong>mad detect mode direct</strong>：开启直连 MAD 多主防脑裂检测</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>查看堆叠成员角色与拓扑敲 <code>display stack</code>；核对 MAD 防脑裂状态敲 <code>display mad verbose</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：堆叠里的两台机器谁当老大（Master）？</strong><br/>',
        '  A：一般遵循三步比较：① 先比运行时间/启动顺序（先稳定运行者优先），② 再比堆叠优先级（<strong>越大越优先</strong>，注意和 STP 相反！），③ 最后比 MAC 地址（越小越优先）。</p>',
        '  <p><strong>Q2：用了 iStack/CSS + 跨设备 Eth-Trunk 之后，是不是全网可以把 STP 彻底关掉不管了？</strong><br/>',
        '  A：虽然核心到汇聚的逻辑环路没了，但接入层下方仍可能被员工误插网线接出小环路！所以<strong>接入侧一般仍建议保留 RSTP/边缘端口做最后一道保险</strong>。</p>',
        '  <p><strong>Q3：直连 MAD 和代理 MAD 选哪个更好？</strong><br/>',
        '  A：端口富裕时直连检测最简单直接；业务口紧张时直接复用下联已有的跨设备 Eth-Trunk 配代理检测（<code>mad detect mode relay</code>），一根线都不多花！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>iStack（盒式）</strong>与 <strong>CSS（框式）</strong>将多台物理交换机逻辑合体，管理只需一个 IP。</li>',
        '    <li>合体后配合<strong>跨设备 Eth-Trunk</strong>，从架构上消除二层逻辑环路，无需 STP 堵口、带宽叠加、毫秒切换。</li>',
        '    <li>务必配置 <strong>MAD 多主检测</strong>（直连或代理），防止堆叠线意外断裂引发“双主脑裂”搞瘫全网！</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C7-1）：</strong>第 6 章交换核心圆满通关！下一章（WP-08）进入<strong>全员高清直播的省带宽黑科技——IP 组播与 RPF 逆向防环检查</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-6-3-istack-css",
      vizIntro: "点击 5 步动态图解：看着两台物理核心交换机用堆叠线合体成 1 台逻辑主机、跨设备 Eth-Trunk 消除三角环路，再模拟堆叠线意外断开触发 MAD 防脑裂！",
      labId: "lab-core-6-3-istack-css",
      labIntro: "把双核心升级为 iStack 堆叠集群：设定 Master 优先级、捆绑跨设备 Eth-Trunk，最后开启 MAD 多主检测完成一次“剪断堆叠线”防脑裂演练！",
      quizzes: [
        {
          q: "现代大型园区核心交换机普遍采用 iStack / CSS 堆叠集群，并配合下联的跨设备 Eth-Trunk。它相比传统 STP / MSTP 最大的架构优势是？",
          options: [
            "多台物理机逻辑合一，三角形变单一逻辑链路，从根本消除二层环路、带宽叠加且毫秒切换",
            "可以省掉所有交换机电源线，靠网线供电",
            "自动把 IPv4 地址升级成 IPv6 地址",
            "必须长期保留一条光纤阻塞备用才算高可靠"
          ],
          answer: 0,
          explain: "iStack（盒式堆叠）和 CSS（框式集群）将两台交换机逻辑融合为一台，下联跨设备 Eth-Trunk 消除了逻辑环路，既无需 STP 堵口又能 100% 利用双上行带宽。"
        },
        {
          q: "两台堆叠交换机之间的专用堆叠线如果意外断开，两边都以为对方故障而同时成为 Master、使用相同的 IP 与 MAC 对外发包。这种故障被称为什么？",
          options: [
            "路由黑洞",
            "双主脑裂（Split-Brain）",
            "TCP 三次握手超时",
            "ARP 免费广播"
          ],
          answer: 1,
          explain: "堆叠线断裂导致两台成员都自称 Master 冲突运行，称为双主脑裂（Split-Brain）；必须靠 MAD 多主检测识别并关闭冲突方业务口。"
        },
        {
          q: "关于华为交换机堆叠（iStack）与集群（CSS）的区分，以下说法正确的是？",
          options: [
            "iStack 用于盒式交换机堆叠，CSS 用于高端框式核心交换机集群",
            "iStack 只能用于无线 AP，CSS 只能用于防火墙",
            "两者完全不支持跨设备 Eth-Trunk",
            "开启堆叠后管理 IP 数量会翻倍"
          ],
          answer: 0,
          explain: "华为命名规范中，盒式交换机的虚拟化合体技术叫 iStack（智能堆叠），高端框式核心交换机的叫 CSS（集群交换系统），二者合体后均只需一个管理 IP。"
        },
        {
          q: "配置 MAD 多主检测并成功检测到双主脑裂冲突后，设备会采取哪种保护动作避免全网持续冲突？",
          options: [
            "把两台交换机的所有端口同时关闭断网",
            "将竞选失败的一台交换机除保留口外的业务端口全部关闭（Shutdown/Recovery 状态），由胜出方继续转发业务",
            "自动把两台交换机拆成两个独立的 OSPF 区域",
            "关闭全网 VLAN 隔离"
          ],
          answer: 1,
          explain: "MAD 检出脑裂后会自动让失败方关闭业务端口以消除 IP/MAC 冲突，让胜出方稳稳继续承载业务，待堆叠线修复后再重新合并。"
        }
      ],
      bossChallenge: null
    }
  ];

  if (typeof window.DATACOM_REGISTER_GLOSSARY === "function") {
    window.DATACOM_REGISTER_GLOSSARY(GLOSSARY);
  } else {
    window.DATACOM_GLOSSARY = (window.DATACOM_GLOSSARY || []).concat(GLOSSARY);
  }

  if (typeof window.DATACOM_REGISTER_LESSONS === "function") {
    window.DATACOM_REGISTER_LESSONS(LESSONS);
  } else {
    window.DATACOM_LESSONS = (window.DATACOM_LESSONS || []).concat(LESSONS);
  }
})();
