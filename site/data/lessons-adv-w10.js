/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 1/2/3 章（WP-10）零基础保姆微课
 * 对应课程：A1-1 (order 21.1), A1-2 (order 21.2), A2-1 (order 22.1),
 *           A3-1 (order 23.1), A3-2 (order 23.2)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    /* 迁移自 lessons-adv-p1.js (8 条) */
    {
      key: "prc-partial",
      term: "PRC 部分路由计算",
      aliases: ["PRC", "Partial Route Calculation", "部分重算", "智能定时器"],
      full: "Partial Route Calculation（部分路由计算）",
      stage: "HCIP-Adv",
      oneLiner: "当网络里只是某个末节子网（树叶）变动、路由器之间的主干连线骨架（树干）没变时，PRC 只重算变动的那片叶子而不推倒重画整棵 SPF 大树，收敛速度暴涨！",
      analogy: "就像城市里只是某个小区门口新开了一家便利店——导航 APP 只需在地图上标出这家小店（PRC），完全没必要把全国高速公路网重新算一遍（Full SPF）！"
    },
    {
      key: "lfa-auto-frr",
      term: "LFA 与 Auto FRR",
      aliases: ["LFA", "Auto FRR", "无环备选", "IP FRR"],
      full: "Loop-Free Alternate & IP Auto Fast Reroute",
      stage: "HCIP-Adv",
      oneLiner: "不等主线路断了才现算绕行方案，而是平时就用 LFA 算法提前找出一条“保证不把包踢回给我”的无环备用下一跳写进硬件 FIB；主光模块一灭，50 毫秒内直接瞬切！",
      analogy: "就像老司机平时就摸清了高架桥旁边的地面辅路（LFA 保证不绕回原点），高架刚封路红灯亮起，方向盘一打 0.05 秒直接切进辅路！"
    },
    {
      key: "forwarding-address",
      term: "FA 转发地址",
      aliases: ["FA", "Forwarding Address", "5类LSA FA"],
      full: "OSPF Forwarding Address（5/7 类 LSA 转发地址）",
      stage: "HCIP-Adv",
      oneLiner: "写在 OSPF 5 类/7 类 LSA 里的“真正抄近道门牌号”：当 ASBR 与真正去往外网的下一跳路由器同在一个广播网段时，FA 不写 0.0.0.0 而直接填那台路由器的 IP，让流量一步直达少绕一跳！",
      analogy: "你问前台小王去财务怎么走，小王不是说“先交给我我再转交”，而是直接贴一张纸条写上财务室门牌（FA）：“别绕我这了，你直接敲对面那扇门就行！”"
    },
    {
      key: "isis-route-leak",
      term: "IS-IS 路由渗透 (L2→L1)",
      aliases: ["路由渗透", "Route Leaking", "import-route isis level-2 into level-1"],
      full: "IS-IS Level-2 to Level-1 Route Leaking",
      stage: "HCIP-Adv",
      oneLiner: "默认情况下 L1 分部路由器只拿到 L1-2 边界下发的一条缺省路由，双出口时容易选错门绕远路！把 L2 骨干的明细网段“渗透”进 L1 区域后，分部就能精准挑出最近的出口出门。",
      analogy: "分部有两个大门通向全国，默认门口保安只贴“出门往左/往右都行”（缺省路由）；路由渗透就是给保安发一份精简版《全国各省最近大门对照表》，从此再不走冤枉路！"
    },
    {
      key: "as-path-regex",
      term: "AS_Path 正则表达式",
      aliases: ["AS_Path Filter", "ip as-path-filter", "正则匹配"],
      full: "BGP AS_Path Regular Expression Filter",
      stage: "HCIP-Adv",
      oneLiner: "用简洁符号批量筛选“从哪家运营商发来、途经哪些自治系统”的海量 BGP 路由，常见口诀：`^$` 匹配本地始发、`^100_` 匹配从 AS 100 邻居发来、`_200$` 匹配源自 AS 200！",
      analogy: "就像查快递物流轨迹的搜索公式——不用背十万个收件人门牌号，直接搜「凡是最后一站经过顺丰分拨中心（`_200$`）的包裹统统走高速通道」！"
    },
    {
      key: "bgp-community",
      term: "BGP Community 团体属性",
      aliases: ["Community", "No-Export", "No-Advertise", "团体属性"],
      full: "BGP Community Attribute（团体标签属性）",
      stage: "HCIP-Adv",
      oneLiner: "给一组 BGP 路由贴上通用的“彩色便利贴标签”（如 `100:200` 或公认标签 `No-Export` 禁止传出本 AS、`No-Advertise` 禁止传给任何邻居），跨公司协作改策略不用一条条列 IP 网段！",
      analogy: "就像给一批涉密文件统一盖上红章「限内部传阅（No-Export）」，下游部门看章办事，省得每次都要拿几千页清单逐个核对文件名。"
    },
    {
      key: "bgp-orf",
      term: "BGP ORF 按需收路由",
      aliases: ["ORF", "Outbound Route Filtering", "按需推送"],
      full: "BGP Outbound Route Filtering（出口路由按需过滤）",
      stage: "HCIP-Adv",
      oneLiner: "普通接收过滤（in 方向）是等上游把 90 万条路由全发过来再丢掉，白白浪费带宽和 CPU！ORF 允许你把自己「只想要的那几条前缀清单」反向推送给上游，让上游在源头就只发你需要的那几条！",
      analogy: "以前是外卖平台把全城 5000 份菜单全寄到你家，你再撕掉 4995 份（in 方向过滤）；ORF 是你直接把清单贴给老板：“我只吃麻辣烫，别的菜单别印给我！”"
    },
    {
      key: "rr-cluster-loop",
      term: "Originator_ID 与 Cluster_List",
      aliases: ["Originator_ID", "Cluster_List", "双RR防环", "Cluster ID"],
      full: "BGP Route Reflector Loop-Prevention Attributes",
      stage: "HCIP-Adv",
      oneLiner: "部署双路由反射器（RR）做高可用时专用的两把防环锁：Originator_ID 记下路由最初是谁发的（防反射回原作者），Cluster_List 记下路由经过了哪些 RR 集群（防反射回本集群或绕圈回来）！",
      analogy: "就像写作文接力传纸条——开头签上原作者名字（Originator_ID），每经过一位传声筒群主再盖一个群号章（Cluster_List）。谁看见自己名字或自家群章出现在纸条上，立刻丢掉绝不死循环！"
    },
    /* 迁自 lessons-adv-p2.js (3 条) */
    {
      key: "ospfv3-lsa89",
      term: "OSPFv3 的 8 类与 9 类 LSA",
      aliases: ["8类LSA", "9类LSA", "Link-LSA", "Intra-Area-Prefix-LSA"],
      full: "OSPFv3 Type-8 Link-LSA & Type-9 Intra-Area-Prefix-LSA",
      stage: "HCIP-Adv",
      oneLiner: "OSPFv3 把“谁连着谁（拓扑）”和“挂着什么 IPv6 网段（前缀）”彻底拆开：新增的 **8 类 Link-LSA** 只在当前一段网线内通告自己的 `FE80::` 链路本地地址和接口前缀；**9 类 Intra-Area-Prefix-LSA** 负责把区域内的 IPv6 业务前缀传遍本区域，改网段不再重算整棵 SPF 拓扑树！",
      analogy: "就像城市地铁图（拓扑骨架，几乎不变）和站点商铺海报（前缀清单，随时更新）印在两张透明纸上——某个站换了块新招牌，只需重印一张小海报（9 类 LSA），不用把全城地铁线路图重画一遍！"
    },
    {
      key: "isis-ipv6-mt",
      term: "IS-IS（IPv6）多拓扑（MT）",
      aliases: ["IS-IS IPv6", "多拓扑", "MT", "TLV 232", "TLV 236"],
      full: "IS-IS IPv6 Multi-Topology（IS-IS IPv6 多拓扑扩展）",
      stage: "HCIP-Adv",
      oneLiner: "得益于 IS-IS 积木式 TLV 结构，支持 IPv6 无需像 OSPF 那样重写第三版协议——只需新增两个 IPv6 积木块（`TLV 232` 接口地址与 `TLV 236` 可达性），再开启 **MT（多拓扑）**让 IPv4 和 IPv6 各自算自己的 SPF 最短路径树，避免某段链路只开 IPv4 时拖垮 IPv6 转发！",
      analogy: "就像在一条高速公路旁边加装一套独立的磁悬浮高架（多拓扑 MT）——以前小汽车和磁悬浮被迫共用一张路线图容易互相拌脚，开了 MT 后各看各的地图，双栈网络平滑共存！"
    },
    {
      key: "bgp4-plus",
      term: "BGP4+（MP_REACH_NLRI）",
      aliases: ["BGP4+", "MP_REACH_NLRI", "MP_UNREACH_NLRI"],
      full: "BGP4+ Multiprotocol Extensions for IPv6",
      stage: "HCIP-Adv",
      oneLiner: "BGP4+ 是 BGP 的 IPv6 扩展版本：照样可以使用 IPv4 或 IPv6 地址建立 TCP 179 邻居会话，但发布/撤销 IPv6 路由时改用两类通用扩展属性——`MP_REACH_NLRI`（带 IPv6 前缀与下一跳发布可达路由）和 `MP_UNREACH_NLRI`（撤销失效的 IPv6 路由）。",
      analogy: "就像老快递员换了一辆双层智能货车（TCP 会话没变），专门辟出一个叫 `MP_REACH_NLRI` 的新货柜来运 128 位超长 IPv6 门牌包裹，下线废单则放进 `MP_UNREACH_NLRI` 退件箱。"
    },
    /* 新增 2 条 (WP-10) */
    {
      key: "bgp-peer-group",
      term: "BGP Peer Group 对等体组",
      aliases: ["Peer Group", "对等体组", "group internal"],
      full: "BGP Peer Group（对等体模板组）",
      stage: "HCIP-Adv",
      oneLiner: "把配置完全相同的几十个 BGP 邻居塞进同一个“模板组”，只需要在组上写一次 AS 号、认证和路由策略，所有成员自动继承；不仅少敲 90% 重复命令，路由器还能统一打包更新节省 CPU！",
      analogy: "就像建了一个微信「分部店长通知群」——发一次通知全员同时收到，不用再复制粘贴给 50 个店长私聊发 50 遍！"
    },
    {
      key: "ipv6-static-fe80",
      term: "IPv6 静态路由 FE80 避坑",
      aliases: ["ipv6 route-static", "FE80下一跳", "链路本地下一跳"],
      full: "IPv6 Static Route with Link-Local Next-Hop",
      stage: "HCIP-Adv",
      oneLiner: "写 `ipv6 route-static` 时如果下一跳填的是 `FE80::` 开头的链路本地地址，**必须同时指定本地出接口**；因为每根网线接口都共用同一个 `FE80::/10` 网段，只写地址路由器根本不知道往哪个口发！",
      analogy: "就像只告诉快递员“送到 1 号门卫室”却不说哪栋楼——每栋楼都有 1 号门卫室，必须同时写清「从东门出去（出接口）→ 找对面 FE80::2 门卫」！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * A1-1：智能定时器、PRC 部分重算与 LFA IP Auto FRR 无环逃生备胎
     * ====================================================================== */
    {
      id: "adv-1-1-igp-convergence-frr",
      order: 21.1,
      code: "A1-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第1章 IGP 高级特性（高分重点 17%）",
      title: "金融级 50ms 自愈 —— 智能定时器、PRC 部分重算与 LFA IP Auto FRR",
      subtitle: "告别断线傻等几十秒：学会让第一次故障毫秒级响应、只重算树叶不重画整棵树，并提前备好无环逃生辅路",
      oneGoal: "一句话目标：掌握智能定时器 + PRC 部分重算如何省算力加速收敛，并会用数字验算 LFA 无环不等式。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>恭喜踏入高阶实战篇 <strong>HCIP-Adv</strong>！在 Core 阶段我们刚用 <strong>VRRP + BFD</strong> 把故障感知压到了几十毫秒。但银行交易和手术室网络还有个更狠的难题：<em>“如果主干光纤一断，虽然 BFD 30ms 就发现了，可 OSPF/IS-IS 还要等 CPU 收齐通告、重算整张地图、再刷写转发表，中间照样卡顿一两秒！怎么做到 50ms 内真正零感知切走？”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 一、亚秒级收敛三件套：BFD + 智能定时器 + PRC</h2>',
        '  <p>把动态路由协议（<span class="term" data-term="ospf">OSPF</span> / <span class="term" data-term="isis">IS-IS</span>）从“拖拉机”调校成“F1 赛车”，靠三招协同配合：</p>',
        '  <ol>',
        '    <li><strong>故障感知加速（<span class="term" data-term="bfd">BFD</span>）：</strong>心跳每 10ms 拍一次，丢 3 次立刻喊断线，把发现时间从 40 秒压到 <strong>30~50ms</strong>。</li>',
        '    <li><strong>计算节流（智能定时器 Intelligent Timer）：</strong>固定等 5 秒太慢，零延迟一抖就狂算又会把 CPU 打爆！智能定时器采用<strong>“初次极速、持续退避”</strong>策略——第 1 次变动只等极短初始时间（如 50ms）立刻算；如果某根烂网线疯狂闪断，它会自动把等待间隔翻倍拉长（50→100→200ms…），保住 CPU 不崩溃。</li>',
        '    <li><strong>精准重算（<span class="term" data-term="prc-partial">PRC 部分路由计算</span>）：</strong>如果只是末梢路由器上新插了一个办公子网（<strong>树叶变动</strong>），路由器之间的主干连线骨架（<strong>树干</strong>）完全没变，PRC 直接更新那一片叶子，绝不推倒重跑全量 <span class="term" data-term="spf">SPF</span>！</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🌳 生活类比：换店招不用重画全国高速图</div>',
        '    <p>小区门口新开了一家便利店（新增叶子网段），导航软件只需要在地图上多贴一个图标（<strong>PRC</strong>），完全没必要把全国高速公路拓扑全部推倒重算一遍（<strong>Full SPF</strong>）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛟 二、零跳跃手算推演：LFA 无环不等式与 Auto FRR 50ms 瞬切</h2>',
        '  <p>就算 PRC + BFD 再快，毕竟还要“出了事才通知大脑计算”。<span class="term" data-term="lfa-auto-frr">LFA 与 Auto FRR</span> 的绝招是：<strong>平时太平无事时，就提前算好一条无环备用下一跳，提前塞进硬件 <span class="term" data-term="rib-fib">FIB</span> 转发表！</strong></p>',
        '  <p><strong>怎么保证备选邻居 N 不会傻乎乎把包再踢回我 S（造成环路）？</strong>背住一条小学加减法就能验算的 <strong>LFA 链路保护无环不等式</strong>：</p>',
        '  <p style="text-align:center; font-weight:700; color:var(--primary);"><code>Dist(N, D) &lt; Dist(N, S) + Dist(S, D)</code></p>',
        '  <p><strong>手把手数字推演（源 S=R1，目标 D=R3，主路 R1→R3 断了，备选邻居 N=R2）：</strong></p>',
        '  <ul>',
        '    <li><strong>情况 A（满足无环 ✅）：</strong>R1–R3 开销 = <code>10</code>，R1–R2 开销 = <code>10</code>，R2–R3 开销 = <code>15</code>。<br/>代入公式：右边 = <code>Dist(R2,R1) + Dist(R1,R3) = 10 + 10 = 20</code>；左边 = <code>Dist(R2,R3) = 15</code>。<br/>因为 <code>15 &lt; 20</code>，R2 自己去 R3 走直连更快，<strong>绝对不会绕回 R1</strong> → R2 合格，写入硬件备用下一跳！</li>',
        '    <li><strong>情况 B（会成环 ❌）：</strong>假设 R2–R3 改成超慢老线，开销 = <code>50</code>。<br/>代入公式：左边 = <code>50</code>，右边 = <code>10 + 10 = 20</code>。因为 <code>50</code> 不小于 <code>20</code>，R1 若把包甩给 R2，R2 一看还是绕回 R1 更近，<strong>两台路由器当场踢皮球成环！</strong> → LFA 拒绝选 R2 为备胎。</li>',
        '  </ul>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 OSPF 智能定时器与 IP Auto FRR</div>',
        '    <div class="cli-line"><code>[R1] ospf 1</code><br/><code>[R1-ospf-1] spf-schedule-interval intelligent-timer 5000 50 200</code><br/><code>[R1-ospf-1] frr</code><br/><code>[R1-ospf-1-frr] loop-free-alternate</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>spf-schedule-interval</strong>：SPF 重算调度间隔</span>',
        '      <span class="cli-word-chip"><strong>intelligent-timer</strong>：启用智能退避定时器</span>',
        '      <span class="cli-word-chip"><strong>5000 50 200</strong>：最大等 5s / 初次等 50ms / 增量间隔 200ms</span>',
        '      <span class="cli-word-chip"><strong>frr</strong>：进入 OSPF 快速重路由视图</span>',
        '      <span class="cli-word-chip"><strong>loop-free-alternate</strong>：自动计算 LFA 无环备用下一跳</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>敲 <code>display ip routing-table 10.3.3.3 verbose</code> 若看到 <strong>BackupNexthop</strong> 字段说明 FRR 备胎已就绪；误配在 FRR 视图下敲 <code>undo loop-free-alternate</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：有了 BFD + 智能定时器，为什么还需要 Auto FRR？</strong><br/>',
        '  A：BFD 解决“发现快”，智能定时器+PRC 解决“大脑算得快”，但软件控制面收报文+算路由+下发硬件表通常仍要几百毫秒。Auto FRR 是把备选路提前算好写进芯片，断线瞬间 <strong>不等控制面算完</strong>，50ms 内硬件直接切走！</p>',
        '  <p><strong>Q2：LFA 是不是在任何三角形拓扑里都能自动算出备胎？</strong><br/>',
        '  A：不是！正如上面情况 B 算出来的，如果备选邻居去目标必须经过自己（不满足 <code>Dist(N,D) &lt; Dist(N,S)+Dist(S,D)</code>），强行切换就会成环。此时 LFA 算法会放弃，高阶网络需改用更复杂的 Remote LFA 或调整链路开销。</p>',
        '  <p><strong>Q3：OSPF 修改了业务网段掩码但没新增路由器连线，触发的是 Full SPF 还是 PRC？</strong><br/>',
        '  A：因为拓扑树干完全没变，只是挂在节点上的叶子网段变了，只会触发轻量级的 <strong>PRC（部分路由计算）</strong>，极省 CPU！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>亚秒收敛三连招：<strong>BFD 快速感知 + 智能定时器（快响应+防抖动）+ PRC（只算树叶）</strong>。</li>',
        '    <li><strong>IP Auto FRR</strong> 靠 LFA 算法平时提前把无环备用下一跳写入 FIB，断线 <strong>50ms 内</strong>硬件瞬切。</li>',
        '    <li>背熟 LFA 链路保护判据：<strong><code>Dist(N,D) &lt; Dist(N,S) + Dist(S,D)</code></strong>，不等式不成立绝不选为备胎。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A1-2）：</strong>速度拉满了，但如果选出来的路本身就是“绕远路”怎么办？下节拆解 <strong>OSPF FA 转发地址、条件缺省与 IS-IS L2→L1 路由渗透</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-1-1-igp-convergence-frr",
      vizIntro: "切换 5 步动态图解：直观看到 BFD+智能定时器防抖、PRC 局部只算树叶、LFA 数字验算挑备胎以及主纤断裂 50ms 瞬切全过程！",
      labId: "lab-adv-1-1-igp-convergence-frr",
      labIntro: "你在给金融核心三角形网络做 50ms 自愈调优：开启智能定时器、调节 R2–R3 开销使 LFA 不等式成立，并验证 BackupNexthop 生效！",
      quizzes: [
        {
          q: "某 OSPF 网络中仅末端路由器新增加了一个 `/24` 办公子网，各路由器之间的拓扑连线没有任何变化。此时最节省 CPU 的计算机制是？",
          options: [
            "触发 Full SPF 重新计算整张拓扑树",
            "触发 PRC 部分路由计算，仅更新变动的叶子网段",
            "重置所有 OSPF 邻接关系重新同步 LSDB",
            "将当前区域切换为 Stub 区域"
          ],
          answer: 1,
          explain: "PRC（Partial Route Calculation）专门用于“拓扑树干不变、仅末节叶子网段增删”的场景，无需重画整棵 SPF 树，收敛快且极省 CPU。"
        },
        {
          q: "智能定时器（Intelligent Timer）在面对某根故障光纤每秒连续闪断多次时，会采取什么保护动作？",
          options: [
            "立刻关闭整台路由器的 OSPF 进程",
            "首次变动极短时间响应，后续持续震荡时逐步拉长计算间隔以防止 CPU 过载",
            "忽略所有后续拓扑变更报文长达 1 小时",
            "把所有动态路由自动转换为静态路由"
          ],
          answer: 1,
          explain: "智能定时器兼顾“快”和“稳”：第 1 次改动毫秒级立刻计算，持续震荡则自动增大退避间隔，防止频繁全量计算打爆 CPU。"
        },
        {
          q: "已知源 R1、目标 R3、备选邻居 R2。链路开销为 R1–R3=10、R1–R2=10。若要让 R2 通过 LFA 链路保护算法成为 R1 去往 R3 的无环备份下一跳，R2–R3 的开销必须满足？",
          options: [
            "大于 20",
            "等于 20",
            "严格小于 20",
            "必须等于 10"
          ],
          answer: 2,
          explain: "代入 LFA 链路保护不等式 `Dist(N,D) < Dist(N,S) + Dist(S,D)`，即 `Dist(R2,R3) < 10 + 10 = 20`。只有严格小于 20，R2 才保证不会把包绕回 R1。"
        },
        {
          q: "部署 IP Auto FRR 后，主链路光模块突然熄灭，业务流量能在 50ms 内切走的核心原因是？",
          options: [
            "转发芯片提前在 FIB 表中预置了 LFA 算出的无环备用下一跳，断线瞬间直接切换",
            "路由器把所有流量改发广播报文泛洪全网",
            "控制器临时下发了一条默认路由",
            "BFD 协议直接代替 OSPF 完成全网路由计算"
          ],
          answer: 0,
          explain: "Auto FRR 不等控制面收齐 LSA 重算路由，而是平时提前把无环备份下一跳写进硬件 FIB，故障瞬间 50ms 内即可切换。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A1-2：OSPF 多进程、FA 转发地址、条件缺省与 IS-IS L2→L1 路由渗透
     * ====================================================================== */
    {
      id: "adv-1-2-ospf-fa-isis-leak",
      order: 21.2,
      code: "A1-2",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第1章 IGP 高级特性",
      title: "消除次优绕远路 —— OSPF 多进程、FA 转发地址、条件缺省与 IS-IS 路由渗透",
      subtitle: "看懂 ASBR 为什么贴一张抄近道纸条（FA），以及怎么让双出口 IS-IS 分部不再瞎挑远门走",
      oneGoal: "一句话目标：理解 FA 非零转发地址与条件缺省防黑洞原理，并能配通 IS-IS L2→L1 路由渗透消除次优路径。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>A1-1 我们学会了用 BFD + 智能定时器 + PRC + Auto FRR 实现 50ms 自愈。但如果<strong>平时的正常路径本身就绕了远路</strong>，跑得再快也是白费力气！今天专门收拾三类“隐蔽绕远路与黑洞”：<strong>OSPF 外部绕 ASBR</strong>、<strong>外网断了还瞎发缺省</strong>、<strong>IS-IS 双出口选错门</strong>。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎯 一、OSPF 进阶三板斧：多进程、FA 转发地址与条件缺省</h2>',
        '  <p><strong>1. OSPF 多进程：</strong>同一台路由器上可以同时跑 <code>ospf 1</code>（办公网）和 <code>ospf 2</code>（生产网）。记住两条铁律：<strong>进程号只在本地有效</strong>（邻居不比进程号）；不同进程间 <span class="term" data-term="lsdb">LSDB</span> 相互隔离，想互通必须做双向引入。</p>',
        '  <p><strong>2. <span class="term" data-term="forwarding-address">FA 转发地址</span>（消除绕 ASBR 多走一跳）：</strong><br/>假设 R1、R2（<span class="term" data-term="asbr">ASBR</span>）、R3（外部设备）三台路由器全插在同一个广播以太网交换机上！R2 把 R3 身后的外网 <code>192.168.99.0/24</code> 引入进 OSPF：</p>',
        '  <ul>',
        '    <li>如果 5 类 <span class="term" data-term="lsa">LSA</span> 里的 <code>FA = 0.0.0.0</code>，R1 只能傻乎乎先发给 R2（ASBR），R2 再同一网段原路转给 R3——<strong>白白多绕一跳！</strong></li>',
        '    <li>如果满足 <strong>3 个条件</strong>（① ASBR 到下一跳的出接口已宣告进 OSPF；② 该接口<strong>不是</strong>静默接口；③ 该接口网络类型是 <strong>Broadcast / NBMA</strong>），R2 就会在 FA 填上 <strong>R3 的真实 IP</strong>！全网路由器收到后直接一步直达 R3！</li>',
        '  </ul>',
        '  <p><strong>3. 条件缺省路由（防外网断线黑洞）：</strong>ASBR 下发默认路由敲 <code>default-route-advertise</code> <strong>不加 <code>always</code></strong> 时，只有本机路由表里真有一条可用默认路由才会向内网下发；一旦运营商出口断纤、本机默认路由消失，OSPF 立刻自动撤销缺省通告，防止双出口场景把流量吸进断网黑洞！</p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚪 生活类比：前台小王的“直达纸条（FA）”</div>',
        '    <p>你问前台小王去财务室怎么走，小王和财务室明明就在同一层走廊对面。FA=0.0.0.0 就是小王说“你把文件给我，我再帮转给对面”；非零 FA 就是小王直接贴条：“别绕我这了，直接敲对面 302 门（R3 IP）！”</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 二、IS-IS 进阶：LSP 分片扩展与 L2→L1 路由渗透</h2>',
        '  <p>大型 <span class="term" data-term="isis">IS-IS</span> 网络有两道必考题：</p>',
        '  <ul>',
        '    <li><strong>LSP 分片扩展：</strong>节点和网段上千时，单一 System ID 最多生成 256 个分片（00~FF），装不下怎么办？开启 <code>lsp-fragments-extend</code> 配虚拟系统 ID 即可把容量翻倍扩充。</li>',
        '    <li><strong><span class="term" data-term="isis-route-leak">IS-IS 路由渗透 (L2→L1)</span>：</strong>默认情况下，<code>Level-1</code> 分部只收到左右两台 L1-2 边界打上 <span class="term" data-term="isis-att-bit">ATT=1</span> 下发的 <code>0.0.0.0/0</code> 默认路由。R1 去往右上方骨干网 <code>10.9.0.0/16</code> 时，因为看不见后端开销，可能瞎挑左边 L1-2 出门绕一大圈！<strong>把 L2 明细渗透进 L1 后，R1 立刻算出右边总开销更小，直奔最近出口！</strong></li>',
        '  </ul>',
        '  <table class="compare-table">',
        '    <thead><tr><th>对比维度</th><th>默认（无路由渗透）</th><th>开启 L2→L1 路由渗透</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>L1 路由器看到的路由</strong></td><td>仅有 <code>0.0.0.0/0</code> 缺省</td><td>拥有骨干精确明细与完整总 Cost</td></tr>',
        '      <tr><td><strong>双出口选路结果</strong></td><td>可能选错门绕远路（次优）</td><td>精确挑总开销最小出口出门</td></tr>',
        '      <tr><td><strong>防回灌机制</strong></td><td>—</td><td>IS-IS 自动打上 <strong>Up/Down 标记</strong>，防 L1 再倒灌回 L2！</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · OSPF 条件缺省与 IS-IS L2→L1 渗透</div>',
        '    <div class="cli-line"><code>[R2-ospf-1] default-route-advertise</code><br/><code>[L1-2-isis-1] import-route isis level-2 into level-1 filter-policy ip-prefix TO_L1</code><br/><code>[L1-2-isis-1] lsp-fragments-extend level-1-2</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>default-route-advertise</strong>：仅本机有默认路由时才下发（无 always）</span>',
        '      <span class="cli-word-chip"><strong>import-route isis level-2 into level-1</strong>：把 L2 明细渗透进 L1</span>',
        '      <span class="cli-word-chip"><strong>filter-policy ip-prefix</strong>：只渗透需要的精简网段，省 L1 内存</span>',
        '      <span class="cli-word-chip"><strong>lsp-fragments-extend</strong>：启用虚拟系统扩展 LSP 分片容量</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>用 <code>display ospf lsdb ase</code> 检查 5 类 LSA 的 <code>Adv rtr</code> 与 <code>Fwd addr (FA)</code>；撤消渗透用 <code>undo import-route isis level-2 into level-1</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 IS-IS 渗透 L2→L1 不会把路由再倒灌回 L2 形成环路？</strong><br/>',
        '  A：协议早防了一手！渗透进 L1 的路由会被打上 <strong>Up/Down bit（置 1）</strong>，别的 L1-2 边界看到这个标记为 1 的路由，绝不会把它再通告回 L2 骨干区。</p>',
        '  <p><strong>Q2：ASBR 上如果连着外部路由器的接口被设成了 OSPF 静默接口（silent-interface），FA 还会是非零吗？</strong><br/>',
        '  A：不会！静默接口不发 Hello，不满足非零 FA 的三条件之一，此时 FA 会填回 <code>0.0.0.0</code>，流量必须先发给 ASBR 转发。</p>',
        '  <p><strong>Q3：OSPF 进程 1 和进程 2 在两台直连路由器之间能建邻居吗？</strong><br/>',
        '  A：可以！OSPF 进程号<strong>只在本地路由器有意义</strong>，报文里根本不带进程号，R1 的 <code>ospf 1</code> 和 R2 的 <code>ospf 2</code> 照样正常建邻。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>OSPF 非零 <strong>FA 转发地址</strong>让流量一步直达外部下一跳，免去绕行 ASBR 多走一跳。</li>',
        '    <li><strong>条件缺省</strong>（<code>default-route-advertise</code> 不加 <code>always</code>）可在出口断网时自动撤回默认路由，避免流量黑洞。</li>',
        '    <li>双出口 IS-IS 用 <strong>L2→L1 路由渗透</strong>消除次优绕远路，内置 <strong>Up/Down bit</strong> 防倒灌环路。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A2-1）：</strong>IGP 内部调校到巅峰了，面对互联网 90 万条路由的 <strong>BGP 高阶控制</strong>怎么玩？下节学习正则、团体属性、ORF 与双 RR 防环！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-1-2-ospf-fa-isis-leak",
      vizIntro: "切换 5 步动态图解：对比 FA=0.0.0.0 绕路 vs 非零 FA 抄近道、条件缺省断纤撤回防黑洞，以及 IS-IS L2→L1 渗透治好双出口绕远路！",
      labId: "lab-adv-1-2-ospf-fa-isis-leak",
      labIntro: "排查三处次优与黑洞隐患：让 5 类 LSA 生成非零 FA 直达 R3、去掉错误的 always 参数启用条件缺省，并开启 IS-IS L2→L1 路由渗透！",
      quizzes: [
        {
          q: "在 OSPF 5 类 LSA 中，当转发地址（FA）填写为非零 IP 地址（例如外部设备 R3 的接口 IP）时，内部路由器去往该外部网段会怎么转发？",
          options: [
            "直接按 FA 对应的最佳路径发往 R3，无需先绕行 ASBR",
            "必须先发往 ASBR，再由 ASBR 转发到 R3",
            "丢弃该外部路由不加入路由表",
            "强制转发给所在区域的 DR 路由器"
          ],
          answer: 0,
          explain: "非零 FA 告诉全网路由器“真正的下一跳就是这个 IP”，从而消除广播共享网段中绕行 ASBR 多走一跳的次优路径。"
        },
        {
          q: "双出口企业网中，若主出口 ASBR 上错误配置了 `default-route-advertise always`，当该出口运营商光纤断开时最可能发生什么？",
          options: [
            "OSPF 自动撤销该出口默认路由并无感知切往备出口",
            "即使本机已无外网路由，该 ASBR 仍继续向内网下发默认路由，导致部分流量被吸进断网黑洞",
            "备出口的 BFD 会话自动删除",
            "内网所有路由器会立刻切换为 IS-IS 协议"
          ],
          answer: 1,
          explain: "加上 `always` 参数会强制无条件通告缺省路由；去掉 `always` 使用条件缺省，出口失联后默认路由自动撤销，流量安全切向备出口。"
        },
        {
          q: "IS-IS 双出口 Level-1 分部路由器默认只收到 L1-2 下发的 `0.0.0.0/0` 缺省路由，去往骨干网某子网经常选错出口绕远路。正确的根治方案是？",
          options: [
            "把分部所有路由器改为 Level-1 且关闭 ATT 置位",
            "在 L1-2 边界上配置 L2 向 L1 的路由渗透，将骨干明细路由引入 L1",
            "禁用分部所有接口的 Hello 报文",
            "把所有 L1 路由器的 NET 区域号改成完全不同"
          ],
          answer: 1,
          explain: "将 Level-2 的精确明细路由渗透进 Level-1 后，分部路由器能看到两条出口的真实总开销，从而精准挑选最近出口。"
        },
        {
          q: "L1-2 边界把一条 Level-2 路由渗透进 Level-1 区域后，另一台 L1-2 边界收到该路由时如何避免将其再次倒灌回 Level-2 引发环路？",
          options: [
            "依赖 OSPF 的 7 转 5 规则过滤",
            "渗透后的路由会自动携带 Up/Down bit 置 1 标记，禁止再通告回 Level-2",
            "通过限制 TTL=1 阻止跨区域传播",
            "只能依赖管理员手工在每台设备上写黑洞路由"
          ],
          answer: 1,
          explain: "IS-IS 路由渗透自带防环标志 Up/Down bit：L2→L1 渗透时置 1，其他 L1-2 路由器看到该标志为 1 就绝不把它回灌给 L2。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A2-1：BGP AS_Path 正则、Community、Peer Group、ORF 与双 RR 防环
     * ====================================================================== */
    {
      id: "adv-2-1-bgp-regex-comm-orf-rr",
      order: 22.1,
      code: "A2-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 19 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第2章 BGP 高级特性（分值 10%）",
      title: "驾驭 90 万条路由 —— AS_Path 正则、Community、ORF 与双 RR 防环",
      subtitle: "告别手写几千条 IP 过滤清单：用正则和标签批量管路由，让上游源头按需发路，给双反射器加两道防环锁",
      oneGoal: "一句话目标：看懂 4 条高频 AS_Path 正则、掌握 Community 传播条件与 ORF 省带宽原理，并牢记双 RR 双防环属性。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 1 章我们把公司内部 IGP 调到了 50ms 金融级收敛且消除次优路径。现在来到互联网边界——面对 <span class="term" data-term="bgp">BGP</span> 动辄 <strong>90 万条</strong>公网路由，总不能一条条手写 IP 前缀列表吧？而且如果只有 1 台路由反射器（<span class="term" data-term="bgp-rr">RR</span>），它一宕机全网 BGP 就瘫痪！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔎 一、AS_Path 正则表达式 &amp; Community 团体贴纸</h2>',
        '  <p><strong>1. <span class="term" data-term="as-path-regex">AS_Path 正则表达式</span>（按物流轨迹批量筛路由）：</strong><br/>每经过一个 <span class="term" data-term="as-number">AS</span>，路线最左边就会贴上一个 AS 号。记住 4 个黄金正则符号（<code>^</code> 开头，<code>$</code> 结尾，<code>_</code> 分隔符/边界）：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>正则写法</th><th>大白话含义</th><th>匹配示例 <code>[100 300 200]</code>？</th><th>典型实战用途</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><code>^$</code></td><td>AS_Path 为空（<strong>本 AS 自己始发</strong>）</td><td>❌（仅匹配 <code>[]</code>）</td><td>只向运营商发自家网段，<strong>拒绝当免费中转站！</strong></td></tr>',
        '      <tr><td><code>^100_</code></td><td>从直连邻居 <strong>AS 100</strong> 传进来的</td><td>✅ 开头是 100</td><td>针对某上游运营商批量改 Local_Pref</td></tr>',
        '      <tr><td><code>_200$</code></td><td><strong>最初起源于 AS 200</strong> 的路由</td><td>✅ 结尾是 200</td><td>不管绕了几家，认准真正源头公司</td></tr>',
        '      <tr><td><code>_300_</code></td><td>途经（含开头/结尾）<strong>AS 300</strong></td><td>✅ 中间含 300</td><td>屏蔽某家口碑差的转接运营商</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>2. <span class="term" data-term="bgp-community">BGP Community 团体属性</span>（彩色便利贴标签）：</strong><br/>除了自定义编号（如 <code>65001:100</code>），背熟两个著名公认标签：<code>no-export</code>（<strong>禁止传出本 AS</strong>，IBGP 可传、EBGP 不传）；<code>no-advertise</code>（<strong>谁都不许传</strong>，连 IBGP 邻居也不发）。<br/>⚠️ <strong>高频配置大坑：</strong>华为 BGP 默认<strong>不把</strong> Community 标签发给邻居！必须显式敲 <code>peer x.x.x.x advertise-community</code>，否则贴纸全掉在自己家里！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>✂️ 二、Peer Group、ORF 按需推送与双 RR 防环双保险</h2>',
        '  <ul>',
        '    <li><strong><span class="term" data-term="bgp-peer-group">BGP Peer Group 对等体组</span>：</strong>给 50 台配置一样的客户建一个模板组，策略改一次全员继承，少敲 90% 重复命令且打包发送更省 CPU。</li>',
        '    <li><strong><span class="term" data-term="bgp-orf">BGP ORF 按需收路由</span>：</strong>普通 <code>import</code> 过滤是等上游把 90 万条路由全发过专线再丢弃；开启 ORF 后，你把自己的 <code>ip-prefix</code> 清单<strong>反向推送给上游</strong>，上游在源头就只发你需要的那几条！</li>',
        '    <li><strong>双 RR 高可用防环（<span class="term" data-term="rr-cluster-loop">Originator_ID 与 Cluster_List</span>）：</strong>生产网必配主备双 RR。为了防止两台 RR 互传或反射回原作者形成死循环，BGP 上了两把锁：<code>Originator_ID</code> 记原作者 Router-ID（<strong>原作者看见自己名字直接丢</strong>）；<code>Cluster_List</code> 记途经的集群 ID（<strong>RR 看见自家 Cluster_ID 在列表里直接丢</strong>）。</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍱 生活类比：ORF 是提前点单，不是把全城菜单寄我家再撕掉</div>',
        '    <p>入向普通策略 = 快递天天把 1000 张传单塞满你家邮箱，你再辛苦挑出 2 张；ORF = 直接把想吃的清单贴在快递站墙上，别人只把那 2 张送过来！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 正则、团体发布、ORF 与 RR 集群</div>',
        '    <div class="cli-line"><code>[R1] ip as-path-filter 1 permit ^$</code><br/><code>[R1-bgp] peer 203.0.113.2 advertise-community</code><br/><code>[R1-bgp] peer 203.0.113.2 capability-advertise orf ip-prefix both</code><br/><code>[RR1-bgp] reflector cluster-id 1</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>ip as-path-filter 1 permit ^$</strong>：新建 AS_Path 过滤器，只放行本地始发</span>',
        '      <span class="cli-word-chip"><strong>advertise-community</strong>：允许把团体属性发给该邻居（易漏！）</span>',
        '      <span class="cli-word-chip"><strong>capability-advertise orf ... both</strong>：双向协商按需推送前缀清单</span>',
        '      <span class="cli-word-chip"><strong>reflector cluster-id 1</strong>：指定 RR 所属集群号，用于防环</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>用 <code>display bgp routing-table community</code> 查看团体标签是否随路由到达；用 <code>display bgp peer verbose</code> 核对 <code>ORF</code> 能力是否协商成功。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：我同时接了电信和联通两条专线，如果忘了在出口加 <code>^$</code> 过滤会怎样？</strong><br/>',
        '  A：灾难！你会把电信的互联网路由全部通告给联通，全球流量都从你公司小水管中转，瞬间把你家专线带宽挤爆！</p>',
        '  <p><strong>Q2：我在 Route-Policy 里成功打了 <code>apply community no-export</code>，为什么邻居收到的路由还是没有标签？</strong><br/>',
        '  A：90% 是因为漏敲了 <code>peer x.x.x.x advertise-community</code>！华为 BGP 默认只本地保留 Community，不主动向外邻居通告。</p>',
        '  <p><strong>Q3：双 RR 应该配成同一个 Cluster_ID 还是不同的？</strong><br/>',
        '  A：如果两台 RR 之间存在互相反射且客户机与双 RR 全互联，设成<strong>相同 Cluster_ID</strong> 可让 RR 之间直接用 <code>Cluster_List</code> 互相丢弃重复反射路由、节省内存；若需要极致链路断后兜底互通，有时也会配不同 ID（靠客户端双活与 <code>Originator_ID</code> 防环）。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>AS_Path 正则四口诀：<strong><code>^$</code> 本地、<code>^100_</code> 邻居、<code>_200$</code> 源头、<code>_300_</code> 途经</strong>。</li>',
        '    <li>Community <code>no-export</code> 不出 AS、<code>no-advertise</code> 谁也不传，且必敲 <strong><code>advertise-community</code></strong>；<strong>ORF</strong> 让上游源头按需发路。</li>',
        '    <li>双 RR 防环双保险：<strong><code>Originator_ID</code>（原作者防回弹）+ <code>Cluster_List</code>（RR 防绕圈）</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A3-1）：</strong>正式进入高分重头戏 <strong>IPv6 路由全景（占 20%）</strong>！先搞定 <code>ipv6 route-static</code> 的 FE80 必带出接口大坑，再看 <strong>OSPFv3 8/9 类 LSA</strong> 优雅重构！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-2-1-bgp-regex-comm-orf-rr",
      vizIntro: "切换 5 步动态图解：直观验证 AS_Path 正则拦截中转、Community 标签随路由生效、ORF 反向推清单省带宽以及双 RR 防环丢包！",
      labId: "lab-adv-2-1-bgp-regex-comm-orf-rr",
      labIntro: "为跨国双出口 BGP 边界完成 3 项高阶调优：拦住帮运营商免费中转的路由、打上 Community 标签并启用发布，再开启 ORF 源头瘦身！",
      quizzes: [
        {
          q: "某企业双出口分别连接电信和联通，为防止把一家运营商的公网路由通告给另一家（沦为免费中转站），出口 AS_Path 过滤应放行哪一条正则表达式？",
          options: [
            "`^$`",
            "`^4134_`",
            "`_4837$`",
            "`_.*_`"
          ],
          answer: 0,
          explain: "`^$` 匹配空的 AS_Path，即仅放行本企业 AS 自己始发的路由，杜绝把其他 AS 的路由再转发给另一家运营商。"
        },
        {
          q: "工程师在路由策略中给 BGP 路由打上了 `community no-export`，并在邻居上成功启用了 `advertise-community`。下游 IBGP 邻居收到该路由后可以如何传播？",
          options: [
            "自由转发给所有 EBGP 外部运营商邻居",
            "仅在本 AS 内部的 IBGP 邻居间继续传播，禁止发给外部 EBGP 邻居",
            "禁止转发给任何 BGP 邻居，包括 IBGP",
            "直接丢弃该路由不放入本地 BGP 表"
          ],
          answer: 1,
          explain: "`no-export` 表示不出本 AS（可传 IBGP、禁传 EBGP）；连 IBGP 也不许传的是 `no-advertise`。"
        },
        {
          q: "相比在本端路由器上做普通的 `import` 前缀过滤，启用 BGP ORF（Outbound Route Filtering）的核心优势是？",
          options: [
            "可以把本地想要的路由前缀列表反向推送给上游，让上游在源头就只发送需要的路由，节省带宽与 CPU",
            "可以自动把 IPv4 路由转换成 IPv6 路由",
            "能够让 BGP 不再依赖 TCP 179 端口建立连接",
            "可以自动为 BGP 路由生成 OSPF LSA"
          ],
          answer: 0,
          explain: "ORF 把本端的过滤清单推给对端，使对端按需发送，避免先全量传输 90 万条路由再在本端丢弃的浪费。"
        },
        {
          q: "在部署主备双路由反射器（RR1、RR2，同一 Cluster_ID）的高可用组网中，RR2 收到 RR1 反射来的路由时靠哪个属性识别并丢弃以防集群内环路？",
          options: [
            "`MED` 属性",
            "`Cluster_List`",
            "`Local_Pref`",
            "`Next_Hop`"
          ],
          answer: 1,
          explain: "RR 检查 `Cluster_List` 中是否已包含自己的 `Cluster_ID`；而客户机 Client 检查 `Originator_ID` 是否等于自己的 `Router-ID`。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A3-1：IPv6 静态路由（FE80 避坑）与 OSPFv3 8/9 类 LSA 解耦重构
     * ====================================================================== */
    {
      id: "adv-3-1-ipv6-static-ospfv3",
      order: 23.1,
      code: "A3-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第3章 IPv6 路由全景（高分重点 20%）",
      title: "IPv6 路由第一步 —— ipv6 route-static 避坑与 OSPFv3 8/9 类 LSA 解耦重构",
      subtitle: "搞懂为什么填 FE80:: 下一跳不带出接口必报错，再看 OSPFv3 怎么把“拓扑骨架”和“IPv6 门牌”彻底拆开",
      oneGoal: "一句话目标：掌握 IPv6 静态/缺省路由及 FE80 必带出接口铁律，吃透 OSPFv3 必配 router-id 及 8/9 类 LSA 分工。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 8 章（Core 阶段）我们学会了 IPv6 的三类地址（<span class="term" data-term="gua-ula-lla">GUA / ULA / FE80</span>）、NDP 替代 ARP 和 SLAAC 自动发地址。现在来到 HCIP-Adv 占比并列最高（<strong>20%</strong>）的章节！第一站解决：<em>“IPv6 怎么写静态路由不踩坑？老版 OSPFv2 怎么优雅重构为 OSPFv3？”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 一、IPv6 静态路由与 FE80:: 必带出接口铁律</h2>',
        '  <p>写 IPv6 <span class="term" data-term="static-route">静态路由</span>和 IPv4 几乎一模一样，缺省路由写作 <code>:: 0</code>。但有一个<strong>考场与现网头号大坑</strong>——<span class="term" data-term="ipv6-static-fe80">IPv6 静态路由 FE80 避坑</span>：</p>',
        '  <ul>',
        '    <li>✅ 下一跳是全球单播 GUA（如 <code>2001:DB8::2</code>）：全球唯一，只写下一跳即可。</li>',
        '    <li>❌ 下一跳是链路本地 <code>FE80::2</code> 且<strong>没写</strong>出接口：直接报错！因为路由器 10 个接口<strong>全都共用 <code>FE80::/10</code> 网段</strong>，光给个 <code>FE80::2</code> 路由器根本不知道该从哪个口扔出去！</li>',
        '    <li>✅ 下一跳是 <code>FE80::2</code> 且<strong>带上本地出接口</strong>（如 <code>GigabitEthernet 0/0/1 FE80::2</code>）：精准定位，立刻生效！</li>',
        '  </ul>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 二、OSPFv3 核心重构：8 类与 9 类 LSA 把拓扑与前缀彻底拆开！</h2>',
        '  <p>老版 OSPFv2 有个讨厌的设计：把“谁连着谁（拓扑）”和“接口 IP 网段”焊死在 1/2 类 LSA 里，改个子网全区域都得重算 SPF！<span class="term" data-term="ospfv3">OSPFv3</span> 来了一次优雅彻底的重构：</p>',
        '  <ul>',
        '    <li><strong>用 <code>FE80::</code> 建邻 + 组播 <code>FF02::5 / FF02::6</code>：</strong>接口哪怕没配 GUA 全球地址也能先建立邻接！</li>',
        '    <li><strong>仍需 32 位 <code>router-id</code>：</strong>纯 IPv6 设备没有 IPv4 地址可自动选，<strong>必须手工配</strong>如 <code>router-id 1.1.1.1</code>，否则进程起不来！</li>',
        '    <li><strong>改为接口视图下启用：</strong>不再敲 <code>network</code>，直接进接口敲 <code>ospfv3 1 area 0.0.0.0</code>。</li>',
        '  </ul>',
        '  <table class="compare-table">',
        '    <thead><tr><th><span class="term" data-term="ospfv3-lsa89">OSPFv3 LSA 类型</span></th><th>传播范围</th><th>里面装什么？</th><th>改 IPv6 前缀会重算 SPF 吗？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>1 类 Router / 2 类 Network</strong></td><td>本区域内</td><td>纯拓扑骨架（只写谁连着谁，不含 IPv6 地址）</td><td>❌ 不变动，不重算</td></tr>',
        '      <tr><td><strong>8 类 Link-LSA（新增）</strong></td><td><strong>仅当前单条网线</strong></td><td>通告本接口的 <code>FE80::</code> 下一跳与接口前缀</td><td>❌ 仅本地同步</td></tr>',
        '      <tr><td><strong>9 类 Intra-Area-Prefix-LSA（新增）</strong></td><td>本区域内</td><td>通告本路由器/网段的 <strong>IPv6 业务前缀</strong></td><td>✅ 仅更新前缀（PRC），不重算拓扑树！</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🗺️ 生活类比：地铁线路图（1/2 类）与透明商铺海报（9 类）</div>',
        '    <p>把拓扑和地址印在两张透明纸上——某个地铁站换了新招牌（改 IPv6 前缀），只需重印一张小海报（9 类 LSA），完全不用把整张地铁线路图（1/2 类 LSA）重画一遍！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · IPv6 静态路由与 OSPFv3 基础</div>',
        '    <div class="cli-line"><code>[R1] ipv6 route-static 2001:DB8:2:: 64 GigabitEthernet 0/0/1 FE80::2</code><br/><code>[R1] ospfv3 1</code><br/><code>[R1-ospfv3-1] router-id 1.1.1.1</code><br/><code>[R1-GigabitEthernet0/0/1] ospfv3 1 area 0.0.0.0</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>ipv6 route-static</strong>：配置 IPv6 静态路由（缺省用 :: 0）</span>',
        '      <span class="cli-word-chip"><strong>GigabitEthernet 0/0/1 FE80::2</strong>：链路本地下一跳必带本地出接口</span>',
        '      <span class="cli-word-chip"><strong>router-id 1.1.1.1</strong>：纯 IPv6 设备手工必配 32 位 ID</span>',
        '      <span class="cli-word-chip"><strong>ospfv3 1 area 0.0.0.0</strong>：直接在接口视图下加入 OSPFv3 区域</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>查看 IPv6 路由表用 <code>display ipv6 routing-table</code>；查 OSPFv3 邻居用 <code>display ospfv3 peer</code>；删静态路由在命令前加 <code>undo</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 OSPFv3 改用 <code>FE80::</code> 建邻，难道不担心邻居找不到我？</strong><br/>',
        '  A：完全不担心！OSPFv3 邻居本来就在同一根直连网线上，用 <code>FE80::</code> + 链路本地组播 <code>FF02::5</code>（所有路由器）/ <code>FF02::6</code>（DR/BDR）直聊，反而省掉了配全球 IPv6 地址变动导致邻居震荡的麻烦。</p>',
        '  <p><strong>Q2：纯 IPv6 设备配了 <code>router-id 1.1.1.1</code>，这个 <code>1.1.1.1</code> 必须能 Ping 通吗？</strong><br/>',
        '  A：完全不需要！它只是一个 32 位点分十进制的“学号/身份证号”，只要全网路由器不重复即可。</p>',
        '  <p><strong>Q3：OSPFv3 8 类 LSA 会被转发到整个 Area 0 吗？</strong><br/>',
        '  A：绝不会！8 类 Link-LSA 的泛洪范围严格限制在<strong>当前这一条直连链路</strong>内，路由器不会把它转给其他网线的邻居。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>IPv6 静态路由下一跳若填 <strong><code>FE80::</code> 链路本地地址，必须同时指定出接口</strong>。</li>',
        '    <li>OSPFv3 <strong>仍强制需要 32 位 <code>router-id</code></strong>，改为在接口视图下启用且用 <code>FE80::</code> 建邻。</li>',
        '    <li>新增 <strong>8 类 Link-LSA（仅本链路）</strong>与 <strong>9 类 Intra-Area-Prefix-LSA（区域内）</strong>，实现拓扑与前缀彻底解耦。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A3-2）：</strong>IPv6 三大动态协议还剩两位双栈骨干猛将！下节打通 <strong>IS-IS（IPv6）多拓扑 MT</strong> 与 <strong>BGP4+ 跨网传递</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-3-1-ipv6-static-ospfv3",
      vizIntro: "切换 5 步动态图解：直观演示 FE80 静态路由缺出接口报错、OSPFv3 用 FE80 建邻，以及 8/9 类 LSA 如何让改前缀不重算 SPF 树！",
      labId: "lab-adv-3-1-ipv6-static-ospfv3",
      labIntro: "排查 3 个纯正 IPv6 路由大坑：补全静态路由 FE80 出接口、给纯 IPv6 设备配齐 32 位 router-id，并正确把接口划进 OSPFv3 Area 0！",
      quizzes: [
        {
          q: "工程师配置一条去往 `2001:DB8:2::/64` 的 IPv6 静态路由时，把下一跳填写为对端接口的链路本地地址 `FE80::2`。为使配置合法生效，必须同时补充哪项参数？",
          options: [
            "对端的 MAC 地址",
            "本端连接对端的出接口名称",
            "VLANIF 的管理 IP",
            "OSPFv3 的进程号"
          ],
          answer: 1,
          explain: "每台路由器的所有接口都共享 `FE80::/10` 链路本地网段，只写 `FE80::2` 无法确定从哪个接口转发，因此必须同时指定本地出接口。"
        },
        {
          q: "在一台没有任何 IPv4 接口地址的纯 IPv6 路由器上配置 OSPFv3 时，发现进程无法启动。最直接的修复方法是？",
          options: [
            "手工配置一个 32 位点分十进制格式的 `router-id`",
            "为接口添加一个 `192.168.1.1` 的私网 IPv4 地址作为下一跳",
            "把接口的链路本地地址改成 `::1`",
            "先开启 NAT64 功能"
          ],
          answer: 0,
          explain: "OSPFv3 仍使用 32 位 ID 标识每台路由器；纯 IPv6 设备没有 IPv4 地址可供自动选取，必须手工指定 `router-id`。"
        },
        {
          q: "OSPFv3 中新增的 8 类 Link-LSA 和 9 类 Intra-Area-Prefix-LSA 的泛洪范围分别是？",
          options: [
            "8 类全自治系统，9 类仅本链路",
            "8 类仅当前直连链路，9 类本区域内",
            "两者都仅限当前直连链路",
            "两者都泛洪至全区域所有邻居"
          ],
          answer: 1,
          explain: "8 类 Link-LSA 只在当前单条链路内通告本接口的 `FE80::` 与接口前缀；9 类 Intra-Area-Prefix-LSA 在本区域内通告 IPv6 业务前缀。"
        },
        {
          q: "相比 OSPFv2，OSPFv3 把拓扑信息与 IPv6 前缀拆开分别承载后，最显著的运维收益是？",
          options: [
            "修改某个业务网段的 IPv6 前缀时不再触发全区域重算 SPF 拓扑树",
            "不再需要选举 DR 和 BDR",
            "可以完全取消 Area 0 骨干区域",
            "允许用广播地址 `255.255.255.255` 发现邻居"
          ],
          answer: 0,
          explain: "1/2 类 LSA 只描述纯拓扑骨架，前缀变化只更新 9 类 LSA，因此不再引发全区域 Full SPF 重算。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A3-2：IS-IS（IPv6）TLV / 多拓扑 MT 与 BGP4+ MP_REACH_NLRI 跨网传递
     * ====================================================================== */
    {
      id: "adv-3-2-isisv6-bgp4plus",
      order: 23.2,
      code: "A3-2",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第3章 IPv6 路由全景（高分重点 20%）",
      title: "双栈骨干双猛将 —— IS-IS（IPv6）多拓扑 MT 与 BGP4+ 跨网传递",
      subtitle: "领略积木式 TLV 升级 IPv6 的优雅，彻底消除单拓扑黑洞，再用 MP_REACH_NLRI 打通跨自治系统 IPv6",
      oneGoal: "一句话目标：理解 IS-IS 多拓扑（MT）防纯 IPv4 链路黑洞的原理，并掌握 BGP4+ 的扩展属性与 ipv6-family 激活铁律。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>A3-1 我们搞定了 IPv6 静态路由和 <strong>OSPFv3（8/9 类 LSA 解耦）</strong>。今天补齐双栈骨干最后两块拼图：电信运营商最爱的 <strong>IS-IS（IPv6）</strong>，以及跨自治系统互联的 <strong>BGP4+</strong>——学完它，IPv6 路由全景（20% 高分章）彻底通关！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚄 一、IS-IS（IPv6）：加两块 TLV 积木 + 多拓扑（MT）防黑洞</h2>',
        '  <p>相比 OSPFv3 几乎重写了协议版本，IS-IS 靠天生灵活的 <span class="term" data-term="tlv">TLV</span> 积木结构，只需在原有进程里加挂两块新积木就能同时跑双栈：</p>',
        '  <ul>',
        '    <li><strong><code>TLV 232</code>：</strong>IPv6 接口地址（告诉邻居我这个口的 IPv6 地址）。</li>',
        '    <li><strong><code>TLV 236</code>：</strong>IPv6 路由可达性（通告我身后能到达哪些 IPv6 前缀）。</li>',
        '  </ul>',
        '  <p><strong>零跳跃避坑推演：为什么单拓扑（ST）会制造 IPv6 黑洞？</strong><br/>假设全网 4 条链路形成环形，其中一条高速链路（R1–R3，Cost=10）<strong>只开了 IPv4、忘了开 IPv6</strong>！<br/>• <strong>单拓扑（默认）：</strong>IPv4 和 IPv6 共用同一张 SPF 拓扑树。R1 算出走 R1–R3 最快（Cost=10），结果 IPv6 数据包一拐上 R1–R3，对方根本没开 IPv6 → <strong>直接丢包变黑洞！</strong><br/>• <strong>开启 <span class="term" data-term="isis-ipv6-mt">IS-IS（IPv6）多拓扑（MT）</span>：</strong>IPv4 和 IPv6 各自维护独立的一张 SPF 树！IPv6 自动绕开纯 IPv4 的 R1–R3，稳稳改走双栈链路 R1→R2→R3，双栈业务零黑洞！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌍 二、BGP4+ 跨自治系统传递 IPv6 路由</h2>',
        '  <p>跨公司或云数据中心边界传递 IPv6 路由，靠的是 <span class="term" data-term="bgp4-plus">BGP4+（MP_REACH_NLRI）</span>：</p>',
        '  <ul>',
        '    <li><strong><code>MP_REACH_NLRI</code>：</strong>发布可达的 IPv6 路由前缀与 IPv6 下一跳。</li>',
        '    <li><strong><code>MP_UNREACH_NLRI</code>：</strong>撤销失效的 IPv6 路由前缀。</li>',
        '    <li><strong>头号配置大坑：</strong>建好 TCP 179 邻居后，<strong>必须进入 <code>ipv6-family unicast</code> 视图再敲一次 <code>peer ... enable</code>！</strong>否则状态虽然显示 <code>Established</code>，却一条 IPv6 路由也传不过去！</li>',
        '  </ul>',
        '  <table class="compare-table">',
        '    <thead><tr><th>协议</th><th>IPv6 核心扩展机制</th><th>常见必背避坑</th><th>典型场景</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong><span class="term" data-term="ospfv3">OSPFv3</span></strong></td><td>1/2 类纯拓扑 + 8/9 类前缀</td><td>纯 IPv6 必手配 32 位 <code>router-id</code></td><td>大型企业园区 IPv6 内网</td></tr>',
        '      <tr><td><strong><span class="term" data-term="isis-ipv6-mt">IS-IS(IPv6)</span></strong></td><td>TLV 232/236 + <strong>MT 多拓扑</strong></td><td>混跑单/双栈必开 MT 防黑洞</td><td>运营商骨干 / 金融双栈网</td></tr>',
        '      <tr><td><strong><span class="term" data-term="bgp4-plus">BGP4+</span></strong></td><td><code>MP_REACH_NLRI</code> / <code>UNREACH</code></td><td>必进 <code>ipv6-family</code> 激活邻居</td><td>跨 AS 互联网 / 数据中心边界</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🛣️ 生活类比：独立的磁悬浮高架（MT）与专属货柜（MP_REACH_NLRI）</div>',
        '    <p>MT 就是给 IPv6 在高速旁另架一条磁悬浮高架，不跟只跑燃油车的路段抢同一张地图；<code>MP_REACH_NLRI</code> 则是老快递车（TCP 179）里专门运 128 位超长 IPv6 门牌包裹的新货柜！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · IS-IS(IPv6) 多拓扑与 BGP4+ 地址族激活</div>',
        '    <div class="cli-line"><code>[R1-isis-1] ipv6 enable topology ipv6</code><br/><code>[R1-GigabitEthernet0/0/1] isis ipv6 enable 1</code><br/><code>[R1-bgp] peer 2001:DB8::2 as-number 65002</code><br/><code>[R1-bgp] ipv6-family unicast</code><br/><code>[R1-bgp-af-ipv6] peer 2001:DB8::2 enable</code><br/><code>[R1-bgp-af-ipv6] network 2001:DB8:10:: 64</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>ipv6 enable topology ipv6</strong>：开启独立 IPv6 多拓扑 SPF 树</span>',
        '      <span class="cli-word-chip"><strong>isis ipv6 enable 1</strong>：在该接口启用 IS-IS 进程 1 的 IPv6 功能</span>',
        '      <span class="cli-word-chip"><strong>ipv6-family unicast</strong>：进入 IPv6 单播地址族车厢</span>',
        '      <span class="cli-word-chip"><strong>peer ... enable</strong>：在 IPv6 地址族内正式激活邻居（最易漏！）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>查 BGP4+ 邻居与路由用 <code>display bgp ipv6 peer</code> 与 <code>display bgp ipv6 routing-table</code>；撤消 MT 用 <code>undo ipv6 enable topology ipv6</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：BGP4+ 一定要用 IPv6 地址来建立 TCP 179 邻居会话吗？</strong><br/>',
        '  A：不一定！BGP4+ 既可以用 IPv6 地址建邻，也可以继续用 IPv4 地址建立 TCP 会话，只要双方进 <code>ipv6-family unicast</code> 激活并指定合适的 IPv6 下一跳即可。</p>',
        '  <p><strong>Q2：为什么 <code>display bgp ipv6 peer</code> 里什么都看不到，但 <code>display bgp peer</code> 显示 Established？</strong><br/>',
        '  A：因为你只在默认 IPv4 地址族建好了邻居，忘了进入 <code>ipv6-family unicast</code> 敲 <code>peer x enable</code>！</p>',
        '  <p><strong>Q3：IS-IS 开启 IPv6 多拓扑后，IPv4 和 IPv6 还要建两套邻居吗？</strong><br/>',
        '  A：不用！邻居关系依然共享同一套 Hello/LSP 交互机制，只是计算最短路径时分别维护独立的 IPv4 SPF 树和 IPv6 SPF 树。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>IS-IS 通过 <strong>TLV 232 / 236</strong> 平滑支持 IPv6；混跑单/双栈链路必须开 <strong>MT 多拓扑</strong>防 IPv6 黑洞。</li>',
        '    <li>BGP4+ 使用 <strong><code>MP_REACH_NLRI</code></strong> 发布、<strong><code>MP_UNREACH_NLRI</code></strong> 撤销 IPv6 路由。</li>',
        '    <li>BGP4+ 配置铁律：建立 TCP 会话后务必进入 <strong><code>ipv6-family unicast</code></strong> 执行 <strong><code>peer ... enable</code></strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A4-1 · WP-11）：</strong>动态路由全制霸！下章我们把目光切回接入层交换机，看 <strong>Super-VLAN 省 IP 与 MUX VLAN 精细管访客</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-3-2-isisv6-bgp4plus",
      vizIntro: "切换 5 步动态图解：亲眼对比单拓扑误撞纯 IPv4 黑洞 vs 多拓扑 MT 自动绕行，再追踪 BGP4+ 的 MP_REACH_NLRI 跨网封装！",
      labId: "lab-adv-3-2-isisv6-bgp4plus",
      labIntro: "拯救双栈骨干网的 3 个故障：给 IS-IS 开启多拓扑避开纯 IPv4 链路黑洞、补全接口使能，并在 BGP4+ ipv6-family 下激活邻居！",
      quizzes: [
        {
          q: "某双栈网络运行 IS-IS 时，环网中有一条高带宽链路仅启用了 IPv4 而未启用 IPv6，导致部分 IPv6 流量被算进该链路并丢包。最正确的解决方式是？",
          options: [
            "开启 IS-IS IPv6 多拓扑（MT），让 IPv4 与 IPv6 各自独立计算 SPF 树",
            "把全网所有 IPv4 业务全部关闭",
            "调低该链路的物理接口 MTU 至 1280 字节",
            "关闭整台路由器的 IPv6 协议栈"
          ],
          answer: 0,
          explain: "多拓扑（MT）让 IPv4 和 IPv6 维护独立的计算拓扑，IPv6 自动绕开未开启 IPv6 的纯 IPv4 链路，消除黑洞。"
        },
        {
          q: "IS-IS 无需像 OSPF 那样重写新协议版本就能平滑支持 IPv6，核心得益于其报文结构新增了哪两个 TLV 积木？",
          options: [
            "TLV 1 与 TLV 2",
            "TLV 232（IPv6 接口地址）与 TLV 236（IPv6 可达性）",
            "TLV 8 与 TLV 9",
            "TLV 179 与 TLV 520"
          ],
          answer: 1,
          explain: "IS-IS 通过新增 `TLV 232`（通告接口 IPv6 地址）和 `TLV 236`（通告 IPv6 路由前缀可达性）实现双栈扩展。"
        },
        {
          q: "BGP4+ 在跨自治系统发布和撤销 IPv6 可达路由时，分别依赖哪两个多协议扩展路径属性？",
          options: [
            "`PrefVal` 与 `Local_Pref`",
            "`MP_REACH_NLRI` 与 `MP_UNREACH_NLRI`",
            "`Originator_ID` 与 `Cluster_List`",
            "`AS_Path` 与 `MED`"
          ],
          answer: 1,
          explain: "`MP_REACH_NLRI` 用于发布可达的 IPv6 前缀与下一跳，`MP_UNREACH_NLRI` 用于撤销失效的 IPv6 路由。"
        },
        {
          q: "管理员配置好 BGP4+ 邻居后发现 TCP 会话状态已经是 `Established`，但在 `display bgp ipv6 peer` 中看不到任何邻居信息且收不到 IPv6 路由。最可能漏掉了哪一步？",
          options: [
            "忘记在 `ipv6-family unicast` 视图下执行 `peer ... enable` 激活邻居",
            "忘记配置 OSPF 的 `router-id`",
            "忘记关闭交换机的 `STP` 协议",
            "忘记给 BGP 邻居配置 `NAT Server`"
          ],
          answer: 0,
          explain: "华为设备上 BGP 默认仅在 IPv4 单播地址族激活邻居，传递 IPv6 路由必须进入 `ipv6-family unicast` 视图并显式执行 `peer ... enable`。"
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
