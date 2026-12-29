/* 数通小白成长营 — 阶段三 HCIP-Adv 批量补充课 (Batch A: IGP 高级 & BGP 高级) */
(function () {
  "use strict";

  var GLOSSARY = [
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
    }
  ];

  var LESSONS = [
    {
      id: "hcip-igp-adv",
      order: 21,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Advanced V1.0 · 第1章 IGP 高级特性（高分重点 17%）",
      title: "把 OSPF 和 IS-IS 调教到金融级 50ms 自愈！—— PRC、Auto FRR、FA 与路由渗透",
      subtitle: "告别断线卡好几秒：学会提前备好逃生辅路、只重算树叶不重画整棵树，并消除 IS-IS 双出口绕远路",
      oneGoal: "一句话目标：掌握 PRC + 智能定时器 + Auto FRR 的亚秒收敛组合拳，理解 FA 转发地址与 IS-IS L2→L1 路由渗透。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>⚡ 一、亚秒级收敛组合拳：BFD + 智能定时器 + PRC 部分重算</h2>',
        '  <p>',
        '    金融交易与医院手术网绝不允许主线断了等 3~40 秒才恢复！高阶工程师会给 <span class="term" data-term="ospf">OSPF</span> 和 <span class="term" data-term="isis">IS-IS</span> 打一套三连组合拳：',
        '  </p>',
        '  <p>',
        '    • <strong>1. 感知加速（<span class="term" data-term="bfd">BFD</span>）：</strong>把故障发现时间从几十秒压到 <strong>30~50ms</strong>。<br/>',
        '    • <strong>2. 计算节流（智能定时器 Intelligent Timer）：</strong>既做到第一次变动 <strong>毫秒级立刻响应</strong>，又在网线反复闪断时自动拉长间隔（避免 CPU 疯狂空转算崩）。<br/>',
        '    • <strong>3. 精准重算（<span class="term" data-term="prc-partial">PRC 部分路由计算</span>）：</strong>只是末端挂的网段（树叶）增删时，骨架没变就不重跑全量 SPF，直接更新那片叶子！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛟 二、IP Auto FRR（LFA 无环备选）：不等大脑算完，50ms 先走逃生路！</h2>',
        '  <p>',
        '    就算收敛再快，等 CPU 收齐通告再重算 FIB 表也要几百毫秒。<span class="term" data-term="lfa-auto-frr">LFA 与 Auto FRR</span> 的绝招是「<strong>平时先算好逃生备胎，预先塞进硬件芯片</strong>」：只要满足 LFA 无环不等式（备选邻居自己去目标绝不会再绕回我身上），主光模块一灭，LPU 芯片直接在 <strong>50ms 内</strong>瞬切到备选下一跳！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏎️ 生活类比：提前记住辅路出口，而不是撞见封路才查地图</div>',
        '    <p>传统收敛 = 看到前方堵死 → 停下来掏手机重算路线 → 再拐弯（易卡顿）；<span class="term" data-term="frr">FRR</span> = 出门前已经背熟了右侧无环辅路，看到红灯的一瞬间方向盘直接右打不停顿！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎯 三、OSPF 进阶细节：多进程、FA 转发地址与条件缺省</h2>',
        '  <p>',
        '    高阶工程里经常遇到三个隐藏考点：<br/>',
        '    • <strong>OSPF 多进程：</strong>同一台路由器可以跑 <code>ospf 1</code>（办公）和 <code>ospf 2</code>（生产），进程号<strong>只有本地意义</strong>，默认各自独立，互通必须手动互导。<br/>',
        '    • <strong><span class="term" data-term="forwarding-address">FA 转发地址</span>：</strong>当 ASBR 和外部真正下一跳在同一共享网段时，5/7 类 LSA 里的 FA 不填 <code>0.0.0.0</code> 而直接填真正下一跳 IP——<strong>让全网直接一步抄近道，绝不多绕 ASBR 一圈！</strong><br/>',
        '    • <strong>条件缺省路由：</strong>敲 <code>default-route-advertise</code> 时<strong>不加</strong> <code>always</code>，只有本机路由表真有一条可用默认路由时才往下发；外网一断自动撤销，防止流量掉进黑洞！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 四、IS-IS 进阶：LSP 分片与 Level-2 → Level-1 路由渗透</h2>',
        '  <p>',
        '    网络节点几百上千时，单个 IS-IS LSP 纸条塞不下所有网段，就要开启 <strong>LSP 分片扩展</strong>（扩展虚拟系统 ID，轻松扩容）。另一个超级高频的实战痛点是<strong>双出口次优路径</strong>：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>场景</th><th>不开启路由渗透（默认）</th><th>开启 <span class="term" data-term="isis-route-leak">IS-IS L2→L1 路由渗透</span></th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>分部 R1 手里有什么</strong></td><td>只有两台 L1-2 边界下发的 <code>0.0.0.0/0</code> 缺省路由</td><td>拥有骨干区里去往目的网段 <code>10.9.0.0/16</code> 的精确明细路由和总开销！</td></tr>',
        '      <tr><td><strong>双出口选路结果</strong></td><td>可能瞎选了离目标更远的那扇门（<strong>绕远路！</strong>）</td><td><strong>精准选择总开销最小的最近出口出门！</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>快速收敛靠「<strong>BFD 感知 + 智能定时器 + PRC 只算树叶</strong>」；50ms 逃生靠「<strong>LFA Auto FRR</strong>」；OSPF 抄近道看 <strong>FA 转发地址</strong>；IS-IS 双出口防绕远路靠「<strong>L2→L1 路由渗透</strong>」！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-igp-prc-frr",
      vizIntro: "点击步骤按钮，亲眼看着路由器怎么用 PRC 局部更新节省算力、用 LFA Auto FRR 在 50ms 内瞬切无环逃生路，以及 IS-IS 路由渗透怎么治好双出口绕远路！",
      labId: "lab-frr-isis-leak",
      labIntro: "你在给金融级双出口园区网调优！开启智能定时器与 IP Auto FRR、校验条件缺省防黑洞，再把 IS-IS L2 明细路由渗透进 L1 彻底消除次优路径！",
      quizzes: [
        {
          q: "某公司 OSPF 网络中只是末端一台路由器新挂了一个 `/24` 办公子网（路由器间的主干拓扑连线完全没变化）。此时其他路由器最省算力的高效重算方式是？",
          options: [
            "重启全网 OSPF 进程重新建立邻接",
            "触发 `PRC`（部分路由计算），只更新变动的叶子网段，不重算整棵 SPF 拓扑树",
            "关闭 BFD 心跳检测",
            "把所有区域改成 Stub"
          ],
          answer: 1,
          explain: "`PRC`（Partial Route Calculation）专门应对“树干拓扑没变、只是树叶网段增删”的场景，无需推倒重跑全量 SPF，大幅节省 CPU 并加快收敛！"
        },
        {
          q: "部署了 `IP Auto FRR` 后，主链路光模块突然熄灭，流量能在 **50ms 内**无感知切走的核心秘密是？",
          options: [
            "硬件芯片平时就用 `LFA` 算法算好了一条无环备用下一跳提前写进 FIB，断线瞬间直接切换不用等控制平面重算",
            "因为管理员坐在机房手动拔插了网线",
            "把 OSPF 改成了静态路由",
            "让员工电脑自己发 ARP 广播找路"
          ],
          answer: 0,
          explain: "`LFA`（无环备选算法）提前在转发面备好了“保证不会绕回自己”的逃生下一跳；主路故障时芯片直接切去备路，不等大脑重算！"
        },
        {
          q: "在双出口的 IS-IS `Level-1` 分部中，分部 R1 默认只收到两条 `0.0.0.0/0` 缺省路由，导致去往总部某网段经常绕远路。怎么从根源上消除这种次优路径？",
          options: [
            "在 `L1-2` 边界路由器上配置 **L2 向 L1 的路由渗透**（`import-route isis level-2 into level-1`）",
            "把分部所有路由器改成 OSPF 静默接口",
            "关闭分部所有路由器的 `DIS` 选举",
            "删除分部的 `NET` 地址"
          ],
          answer: 0,
          explain: "把骨干 `Level-2` 的精确明细路由渗透进 `Level-1` 后，分部 R1 就能看清从左边出门还是右边出门的总开销更小，从此精准直走最近出口！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcip-bgp-adv",
      order: 22,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 19 分钟",
      sourceRef: "HCIP-Datacom Advanced V1.0 · 第2章 BGP 高级特性与大规模反射器组网",
      title: "轻松驾驭 90 万条路由！—— AS_Path 正则、Community、ORF 与双 RR 防环集群",
      subtitle: "告别写一万条 IP 过滤清单的笨办法：用标签和正则批量管路由，给双路由反射器加上两道铁血防环锁",
      oneGoal: "一句话目标：看懂 3 个高频 AS_Path 正则、学会用 Community/ORF 省配置省带宽，牢记双 RR 防环双属性 Originator_ID 与 Cluster_List。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🔎 一、AS_Path 正则与 Community：别再手写几千条网段清单了！</h2>',
        '  <p>',
        '    面对动辄几十万条路由的 <span class="term" data-term="bgp">BGP</span> 互联网，按 IP 网段一条条写前缀列表会累到崩溃！高阶工程师靠两件神器批量操控：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th><span class="term" data-term="as-path-regex">AS_Path 正则写法</span></th><th>大白话含义</th><th>常见工程用途</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><code>^$</code></td><td>AS_Path 为空 = <strong>本地 AS 自己始发</strong></td><td>防止自己沦为两家运营商的免费中转站！</td></tr>',
        '      <tr><td><code>^100_</code></td><td>从直连邻居 <strong>AS 100 传进来</strong>的路由</td><td>针对某个上游运营商统一调整 Local_Pref</td></tr>',
        '      <tr><td><code>_200$</code></td><td><strong>最初起源于 AS 200</strong> 的路由</td><td>不管绕了几家，认准真正源头公司</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p>',
        '    另一件神器是 <span class="term" data-term="bgp-community">BGP Community 团体属性</span>——就像给路由贴上彩色便利贴！除了自定义编号（如 <code>100:20</code>），牢记两个公认著名标签：<br/>',
        '    • <strong><code>no-export</code>：</strong>绝对不能发给其他 AS（<strong>限制在本 AS 内部传</strong>，防止误把客户内网路由泄露到公网！）。<br/>',
        '    • <strong><code>no-advertise</code>：</strong>更狠——<strong>谁都不许传</strong>，连同 AS 里的 IBGP 邻居也不发！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>✂️ 二、Peer Group 与 ORF：省下 90% 重复命令与跨城带宽！</h2>',
        '  <p>',
        '    • <strong>Peer Group（对等体组）：</strong>给 50 个配置几乎一样的客户路由器建一个模板组，改一条策略全员自动继承，告别复制粘贴敲错号！<br/>',
        '    • <strong><span class="term" data-term="bgp-orf">BGP ORF 按需收路由</span>：</strong>平时在自己这边做 <code>import</code> 过滤，上游还是把 90 万条路由全塞过专线发给你（白占带宽和 CPU）；开启 ORF 后，你直接把自己想要的「前缀清单」反向推送给上游，上游只把你要的那几条发出来！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍱 生活类比：ORF 就是“提前点单”，别把整本菜单全寄我家</div>',
        '    <p>入向普通策略 = 快递天天把全城 1000 家店的传单塞进你家邮箱，你再辛苦分类扔掉 998 张；ORF = 直接告诉快递站“我只收肯德基和麦当劳的传单”，邮箱瞬间清爽！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛡️ 三、双路由反射器（RR）高可用：Originator_ID 与 Cluster_List 双重锁</h2>',
        '  <p>',
        '    全网只有 1 台路由反射器（RR）的话，它一宕机整个 IBGP 就瘫了！生产网永远部署<strong>主备双 RR</strong>——但两台 RR 互相对传反射路由时，怎么防止原地死循环？BGP 专门上了两道铁锁（<span class="term" data-term="rr-cluster-loop">Originator_ID 与 Cluster_List</span>）：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>防环属性</th><th>上面记的是谁？</th><th>谁看见立刻丢弃？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong><code>Originator_ID</code></strong></td><td>这条反射路由最初原作者（Client）的 Router-ID</td><td><strong>原作者自己</strong>收到发现上面写着自己名字 → 立刻丢弃！</td></tr>',
        '      <tr><td><strong><code>Cluster_List</code></strong></td><td>这条路由途经的所有 RR 集群 ID 历史清单</td><td><strong>RR 反射器</strong>发现自己的 Cluster ID 已经在清单里 → 立刻丢弃！</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>正则口诀「<code>^$</code> 本地、<code>^100_</code> 邻居、<code>_200$</code> 源头」；<code>no-export</code> 不出 AS、<code>no-advertise</code> 不传任何人；<strong>ORF</strong> 让上游源头按需发路由；双 RR 靠 <strong>Originator_ID + Cluster_List</strong> 锁死环路！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-bgp-community-rr",
      vizIntro: "点击步骤按钮，一口气看懂 AS_Path 正则过滤、Community `no-export` 便利贴拦截、ORF 反向推送省带宽，以及双 RR 如何用 Originator_ID 和 Cluster_List 死守防环底线！",
      labId: "lab-bgp-regex-orf",
      labIntro: "你在为跨国骨干网配置 BGP 高级策略！挑对防止充当“免费中转站”的 AS_Path 正则、贴上合适的 Community 标签、开启 ORF 源头瘦身，并检验双 RR 防环机制！",
      quizzes: [
        {
          q: "某企业同时连了电信和联通两家运营商，不想不小心把电信发来的互联网路由又转卖给联通（沦为免费中转站）。应该给发往运营商的出口策略配哪一条 `AS_Path` 正则表达式，只放行**本企业自己始发**的路由？",
          options: [
            "`^$`（匹配 AS_Path 为空的本地始发路由）",
            "`^4134_`（匹配来自电信 AS 4134 的路由）",
            "`_4837$`（匹配起源于联通 AS 4837 的路由）",
            "`.*`（匹配所有路由）"
          ],
          answer: 0,
          explain: "正则 `^$` 代表开头紧跟结尾（中间为空），在 BGP 中精准匹配 **本 AS 自己始发** 的路由！只允许 `^$` 发往运营商，就能 100% 杜绝帮别家免费中转公网流量！"
        },
        {
          q: "工程师在路由上贴了 BGP 公认团体属性 `no-export`，下游 IBGP 邻居收到这条路由后，允许把它转发给谁？",
          options: [
            "可以自由转发给所有 EBGP 运营商邻居",
            "可以在本 AS 内部的 IBGP 邻居间继续传播，但**禁止**传出到其他外部 AS（EBGP 邻居）",
            "谁也不能传，收到后自己都丢掉",
            "只能传给 OSPF 区域"
          ],
          answer: 1,
          explain: "`no-export` 的意思是不出本 AS（可以发给 IBGP 邻居，不能发给 EBGP 邻居）；`no-advertise` 才是连 IBGP 邻居也不发、谁都不许传！"
        },
        {
          q: "部署主备双路由反射器（RR1 和 RR2）并设为同一个集群（相同 `Cluster_ID`）后，RR2 收到 RR1 反射来的路由时，依靠哪一个属性识别并直接丢弃以防止集群内环路？",
          options: [
            "`MED` 属性",
            "`Cluster_List`（发现自己的 `Cluster_ID` 已在列表中）",
            "`VLAN ID`",
            "`PVID`"
          ],
          answer: 1,
          explain: "双 RR 防环双保险：RR 检查 `Cluster_List` 里是否已有自己的 Cluster ID；客户路由器（Client）则检查 `Originator_ID` 是否等于自己的 Router-ID！"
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
