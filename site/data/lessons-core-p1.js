/* 数通小白成长营 — 阶段二 HCIP-Core 批量补充课 (Batch A: 高端设备架构 & IS-IS) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "mpu-lpu-sfu",
      term: "MPU / LPU / SFU 三大板卡",
      aliases: ["MPU", "LPU", "SFU", "主控板", "业务板", "交换网板"],
      full: "Main Processing Unit / Line Processing Unit / Switch Fabric Unit",
      stage: "HCIP-Core",
      oneLiner: "高端框式核心交换机/路由器里的三大硬件分工：主控板（MPU）是发号施令的大脑，接口业务板（LPU）是插网线收发包的手脚，交换网板（SFU）是连接各块线卡的高速内部立交桥。",
      analogy: "就像一座现代大机场——主控板（MPU）是「塔台调度指挥中心」，业务线卡（LPU）是「各个登机口与安检通道」，交换网板（SFU）则是「地下高速行李立交传送带」，各干各的互不拖累！"
    },
    {
      key: "three-planes",
      term: "三平面分离架构",
      aliases: ["管理平面", "控制平面", "转发平面", "转控分离"],
      full: "Management / Control / Forwarding Plane Separation",
      stage: "HCIP-Core",
      oneLiner: "把高端网络设备拆成三套独立车间：管理平面管运维登录（SSH/SNMP），控制平面管算路由建邻居（OSPF/IS-IS/BGP），转发平面靠专用 ASIC/NP 硬件芯片线速搬运业务数据——哪怕 CPU 正在满负荷算路由，视频会议依然丝滑不卡。",
      analogy: "就像大型餐厅——老板在办公室管排班订货（管理平面），厨师长在白板上研究新菜单（控制平面），窗口传菜员机械手端盘子按贴好单子极速上菜（转发平面）。老板开会再忙，客人吃饭也不耽误！"
    },
    {
      key: "import-route",
      term: "路由引入 (import-route)",
      aliases: ["import-route", "路由重分发", "重发布"],
      full: "Route Redistribution / Import-Route",
      stage: "HCIP-Core",
      oneLiner: "把一种路由来源（如静态路由、直连网段、IS-IS、BGP）的路线“翻译导入”到另一种动态路由协议（如 OSPF）里共享出去，让两套不同语言的网络体系实现互通。",
      analogy: "就像两家公司合并——一家用飞书记账（OSPF），一家用 Excel 登记（静态路由），站在交界口的行政主管（ASBR）把 Excel 名单抄进飞书群（import-route），全公司才查得到彼此！"
    },
    {
      key: "net-address",
      term: "IS-IS NET 地址",
      aliases: ["NET", "NSAP", "System ID", "network-entity"],
      full: "Network Entity Title（IS-IS 网络实体名称）",
      stage: "HCIP-Core",
      oneLiner: "IS-IS 路由器的专属门牌身份证，由三段十六进制组成：变长的「区域号（Area ID）」+ 固定 6 字节的「系统身份证号（System ID，通常从 IP 改写）」+ 固定结尾「00」。",
      analogy: "看到 `49.0001.0000.0000.0001.00` 别发慌，它就是「`49.0001` 华东区」+「`0000.0000.0001` 1 号员工工号」+「`00` 固定邮编后缀」，十秒就能看懂！"
    },
    {
      key: "isis-levels",
      term: "IS-IS Level 分层",
      aliases: ["Level-1", "Level-2", "Level-1-2", "L1", "L2", "L1/L2"],
      full: "IS-IS Level-1 / Level-2 / Level-1-2 Routing Hierarchy",
      stage: "HCIP-Core",
      oneLiner: "IS-IS 把边界画在「路由器身上」而不是接口上：Level-1 只管自家小区（同区域建邻），Level-2 负责跨省骨干干线（可跨区域建邻），Level-1-2 是兼管两张地图的双面边界路由器。",
      analogy: "如果 OSPF 是把一条国境线画在「门口」上（接口分属 Area 0 和 Area 1），IS-IS 则是直接看「这个人有没有办理跨省通行证」——L1 是社区保安，L2 是高速交警，L1/L2 是站在高速入口两头都认的协调员。"
    },
    {
      key: "isis-dis",
      term: "IS-IS DIS 指定中间系统",
      aliases: ["DIS", "伪节点", "抢占"],
      full: "Designated Intermediate System（IS-IS 指定中间系统）",
      stage: "HCIP-Core",
      oneLiner: "类似 OSPF 的 DR 班长，在广播网里负责发 CSNP 对账单；但脾气相反：DIS 选举支持「高优先级随时抢占」，且没有副班长（无 BDIS），默认值 64、越大越优先。",
      analogy: "OSPF 的 DR 像「任期内稳坐不动的班长」（非抢占 + 有副班长 BDR）；IS-IS 的 DIS 则像「随时比分数换岗的值日队长」（谁分高谁立刻接手，也没有副队长）。"
    },
    {
      key: "csnp-psnp",
      term: "CSNP 与 PSNP 报文",
      aliases: ["CSNP", "PSNP", "LSP", "数据库同步"],
      full: "Complete / Partial Sequence Number PDU（完全/部分序列号报文）",
      stage: "HCIP-Core",
      oneLiner: "IS-IS 用来同步全网地图（LSDB）的两步对账纸条：DIS 每 10 秒广播一份完整目录清单叫 CSNP；成员核对发现漏了哪条，就发 PSNP 喊一句“帮我补发第 X 号纸条”！",
      analogy: "CSNP 就像班长定期往群里发的「全部作业目录总表」；同学一对照发现少抄了第 3 课笔记，就私发一句 PSNP：“班长，第 3 课缺页，补发我一下！”"
    },
    {
      key: "tlv",
      term: "TLV 积木式编码",
      aliases: ["TLV", "Type-Length-Value"],
      full: "Type-Length-Value（类型-长度-值编码格式）",
      stage: "HCIP-Core",
      oneLiner: "IS-IS 报文采用「类型（这是啥积木）+ 长度（多长）+ 内容（具体数据）」的灵活打包格式，以后要支持 IPv6 或新业务只需挂一块新积木，不用把协议推倒重写。",
      analogy: "就像标准尺寸的乐高积木——老房子（IPv4）想加装太阳能板（IPv6），直接扣一块新积木上去就行，不用拆房重盖！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-device-routing",
      order: 10,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第1章 认识高端网络设备与 IP 路由基础",
      title: "高端框式核心为什么不卡顿？—— 三大板卡、转控分离、RIB/FIB 与路由引入",
      subtitle: "拆开机房半人高的大框子交换机：看懂大脑与手脚如何分离、软件算好的路由怎么变成硬件芯片的极速放行卡",
      oneGoal: "一句话目标：分清 MPU/LPU/SFU 与三平面分离，理解 RIB（软件选优表）与 FIB（硬件转发表）的分工及路由引入基础。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🖥️ 一、拆开半人高的框式核心：MPU、LPU、SFU 各司其职</h2>',
        '  <p>',
        '    HCIA 阶段我们摸的都是像披萨盒一样扁平的「盒式交换机」；到了大中型企业总部和运营商机房，核心节点全换成了能插十几块板卡、双电源热备的<strong>框式设备</strong>。拆开铁皮外壳，核心就是 <span class="term" data-term="mpu-lpu-sfu">MPU / LPU / SFU 三大板卡</span>：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>硬件板卡</th><th>大白话角色</th><th>平时干什么活</th><th>高可靠冗余设计</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>MPU 主控板</strong></td><td>指挥大脑</td><td>跑操作系统、算 OSPF/IS-IS/BGP 路由、管理全机状态</td><td>通常插 2 块（一主一备热备）</td></tr>',
        '      <tr><td><strong>LPU 业务线卡</strong></td><td>干活手脚</td><td>上面排满光口/电口插网线，硬件芯片直接查表收发包</td><td>可热插拔，坏一块不拖垮整机</td></tr>',
        '      <tr><td><strong>SFU 交换网板</strong></td><td>内部立交桥</td><td>把数据从 1 号线卡高速摆渡到 8 号线卡（无阻塞背板）</td><td>多块同时负载分担</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">✈️ 生活类比：为什么拔掉一块备用主控板，全公司视频会议不断？</div>',
        '    <p>因为主控板（大脑）平时只管「规划航线」，已经起飞的航班（正在转发的数据流）是由各个登机口业务板（LPU）和高速传送带（SFU）自己独立跑的！就算主大脑正在重启或切换给备胎大脑，手脚芯片照样不掉一帧数据。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 二、三平面分离：为什么 CPU 飙到 90% 业务流还能丝滑跑？</h2>',
        '  <p>',
        '    对应上面的硬件分工，现代高端网络设备把软件逻辑也拆成了 <span class="term" data-term="three-planes">三平面分离架构</span>：',
        '  </p>',
        '  <p>',
        '    • <strong>管理平面（Management Plane）：</strong>管你敲 SSH 命令行、看 SNMP 监控大屏、导出配置文件。<br/>',
        '    • <strong>控制平面（Control Plane）：</strong>运行在主控板 CPU 上，管发 <span class="term" data-term="hello">Hello</span> 建邻居、收发 <span class="term" data-term="lsa">LSA</span>、算最短路径树，决定“去某个网段哪条路最好”。<br/>',
        '    • <strong>转发平面（Forwarding Plane / 数据平面）：</strong>运行在业务线卡的专用硬件芯片（ASIC / NP）上，不参与吵吵闹闹的协议计算，只负责拿到数据包后<strong>纳秒级查表、拆旧 MAC 换新 MAC、从出口射出去</strong>！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📋 三、RIB 与 FIB：总参谋部沙盘 vs 收费站速查卡</h2>',
        '  <p>',
        '    控制平面算完路由，不会直接把所有杂乱信息都塞进硬件芯片，而是严格区分两张表（<span class="term" data-term="rib-fib">RIB 与 FIB</span>）：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比维度</th><th>RIB 路由信息库（IP 路由表）</th><th>FIB 转发信息库（转发表）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>住在哪</strong></td><td>主控板 CPU 内存（控制平面）</td><td>业务线卡硬件芯片（转发平面）</td></tr>',
        '      <tr><td><strong>存什么</strong></td><td>各协议报来的所有候选路径（Active 与备用）</td><td><strong>只存筛选后的最优出接口 + 下一跳 + 封装信息</strong></td></tr>',
        '      <tr><td><strong>查看命令</strong></td><td><code>display ip routing-table</code></td><td><code>display fib</code></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p>',
        '    多条协议同时学会去往 <code>10.1.0.0/16</code> 的路线时，RIB 会先比<strong>路由优先级（Preference，数值越小越可信）</strong>：直连 <code>0</code> &gt; OSPF 内部 <code>10</code> &gt; IS-IS <code>15</code> &gt; 静态 <code>60</code> &gt; OSPF 外部 <code>150</code> &gt; BGP <code>255</code>；优先级一样再比 <strong>开销 Cost</strong>！胜出的 Active 最优路由才会被下发到硬件 FIB 里。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔄 四、路由引入（import-route）初识：打通两套“方言”网络</h2>',
        '  <p>',
        '    大公司并购或连着一条老旧静态专线时，左侧跑着 <span class="term" data-term="ospf">OSPF</span>，右侧连着 <span class="term" data-term="static-route">静态路由</span> 或 <span class="term" data-term="isis">IS-IS</span>。两种协议各自维护独立数据库，互不聊天！这时就需要在交界路由器上敲 <span class="term" data-term="import-route">路由引入（import-route）</span>，比如在 OSPF 进程里敲 <code>import-route static</code>。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">⚠️ 新手踩坑提醒：引入的前提是“自己先得有”！</div>',
        '    <p>执行 <code>import-route static</code> 时，路由器只会把<strong>已经成功写进自己 RIB 路由表（Active 状态）</strong>的静态路由引入出去。如果那条静态路由的下一跳不通、压根没进表，就算敲十遍引入命令也发不出去！（而且双向引入时要小心“左右互导形成环路”，第 5 章路由策略会重点教你加 Tag 防环！）</p>',
        '  </div>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>高端设备靠「<strong>MPU 大脑 + LPU 手脚 + SFU 立交桥</strong>」实现三平面分离；控制平面在 <strong>RIB</strong> 比优先级选出唯一 Active 冠军，再精简下发给硬件 <strong>FIB</strong> 极速转发；跨协议互通靠边界设备做 <strong>import-route</strong>！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-three-planes-fib",
      vizIntro: "点击步骤按钮，拆解一台框式核心路由器的「大脑与手脚」：看看管理、控制、转发三平面如何互不干扰，RIB 如何按优先级挑出冠军下发给硬件 FIB，以及跨协议路由引入怎么生效！",
      labId: "lab-rib-fib-import",
      labIntro: "你正在调测总部核心路由器 R1！模拟直连/OSPF/静态/IS-IS 四条路线同时竞争同一个目标网段，观察哪条赢下 RIB 并下发 FIB，再亲手打通静态路由引入到 OSPF——选错也会给你大白话诊断！",
      quizzes: [
        {
          q: "某公司核心框式交换机主控板 CPU 因遭遇路由震荡短暂飙升到 95%，但员工已经在跑的高清视频会议画面却依然流畅不卡顿。最核心的原因是？",
          options: [
            "因为视频会议流量压根不经过核心交换机",
            "因为高端设备采用「控制平面与转发平面分离」，已下发到业务线卡硬件 FIB 表的流量由专用芯片独立线速转发",
            "因为交换机自动关闭了所有端口的 MAC 地址学习",
            "因为视频会议数据包只看 HTTP 网址不看 IP"
          ],
          answer: 1,
          explain: "框式核心设备把「算路由的 CPU 控制平面（MPU/RIB）」和「搬运数据包的硬件转发平面（LPU/FIB）」彻底分离。控制平面再忙，业务线卡芯片依然照着 FIB 表高速转发！"
        },
        {
          q: "路由器 R1 同时通过 OSPF（内部优先级 10）、静态路由（默认优先级 60）和 IS-IS（默认优先级 15）学会了去往同一网段 `10.8.8.0/24` 的三条路径。最终会被写进硬件 FIB 表的是哪一条？",
          options: [
            "静态路由（因为管理员手工敲的永远最高）",
            "IS-IS（因为 15 居中更稳妥）",
            "OSPF 内部路由（因为优先级数值 10 最小、最可信）",
            "三条全都写进 FIB 平均分摊"
          ],
          answer: 2,
          explain: "华为设备路由优先级规则是「数值越小越优先」：直连 `0` < OSPF 内部 `10` < IS-IS `15` < 静态 `60` < OSPF 外部 `150` < BGP `255`。所以 OSPF（10）胜出并下发到 FIB！"
        },
        {
          q: "工程师在边界路由器 OSPF 进程下敲了 `import-route static`，却发现隔壁 OSPF 邻居死活没收到那条静态网段 `172.16.9.0/24`。最可能的原因是？",
          options: [
            "该静态路由在边界路由器本地压根没有生效（未进入 RIB Active 路由表）",
            "OSPF 不允许引入任何静态路由",
            "忘记给 `import-route` 配置 IPv6 地址",
            "因为 FIB 表里不能保存外部路由"
          ],
          answer: 0,
          explain: "`import-route` 只会引入本机路由表（RIB）中已经处于 **Active 生效状态** 的对应协议路由。如果静态路由下一跳不可达导致没进表，引入就无从谈起！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcip-isis",
      order: 12,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第3章 IS-IS 核心原理与配置",
      title: "运营商骨干网为什么偏爱 IS-IS？—— NET 地址、Level-1/2 分层与 DIS 抢占选举",
      subtitle: "别被一长串十六进制吓退！十秒拆穿 NET 身份证，搞懂 IS-IS 和 OSPF 到底哪里长得像、哪里脾气完全相反",
      oneGoal: "一句话目标：看懂 NET 地址三段结构，分清 Level-1 / Level-2 / Level-1-2 建邻规则，牢记 DIS 抢占且无副班长、CSNP/PSNP 同步机制。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🚄 一、IS-IS 是谁？为什么电信联通骨干网最爱它？</h2>',
        '  <p>',
        '    前面学了企业园区最常用的 <span class="term" data-term="ospf">OSPF</span>，而 <span class="term" data-term="isis">IS-IS</span> 是和它并驾齐驱的另一位<strong>链路状态动态路由猛将</strong>（同样收集路况拼地图、跑 SPF 算最短路！）。',
        '  </p>',
        '  <p>',
        '    它最大的绝招是采用了积木式的 <span class="term" data-term="tlv">TLV 积木式编码</span>——而且<strong>报文直接跑在二层数据链路层上（不依赖 IPv4 头）</strong>！所以当年升级 IPv6 时，OSPF 被迫推倒重写成 OSPFv3，而 IS-IS 只需多扣两块 IPv6 积木就丝滑兼容双栈，难怪全球运营商骨干网和大型数据中心都把它当底座首选。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🪪 二、十秒读懂奇特的 NET 地址（Area + System ID + 00）</h2>',
        '  <p>',
        '    新手配 IS-IS 第一眼都会被 <code>network-entity 49.0001.0000.0000.0001.00</code> 这串数字吓到。其实拆成三刀，<span class="term" data-term="net-address">IS-IS NET 地址</span> 超简单：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>分段位置</th><th>示例值</th><th>代表什么含义</th><th>实战铁律</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>第 1 段：Area ID</strong></td><td><code>49.0001</code></td><td>你属于哪个区域（<code>49</code> 是常用私网前缀）</td><td>同区域路由器此段必须一致</td></tr>',
        '      <tr><td><strong>第 2 段：System ID</strong></td><td><code>0000.0000.0001</code></td><td>固定 6 字节「路由器身份证号」（对应 OSPF Router-ID）</td><td><strong>全网绝对唯一！</strong>撞号直接断邻</td></tr>',
        '      <tr><td><strong>第 3 段：NSEL 后缀</strong></td><td><code>00</code></td><td>固定 1 字节业务标识</td><td>在 IP 路由网络中<strong>永远写死 <code>00</code></strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏷️ 小白速写技巧：从 Loopback0 IP 直接改出 System ID</div>',
        '    <p>如果路由器 R1 的环回口是 <code>1.1.1.1</code>，补齐成 12 位就是 <code>001.001.001.001</code>，每 4 位点一个小数点就成了 <code>0010.0100.1001</code>！这样一眼就能认出这串十六进制是谁，再也不用瞎编号码怕撞车了。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧱 三、Level-1 / Level-2 / Level-1-2：边界画在“人”身上！</h2>',
        '  <p>',
        '    OSPF 是把区域边界画在「网口」上（一台 <span class="term" data-term="abr">ABR</span> 左脚踩 Area 0、右脚踩 Area 1）；而 <span class="term" data-term="isis-levels">IS-IS Level 分层</span> 则是把角色直接定在「路由器身上」：',
        '  </p>',
        '  <p>',
        '    • <strong>Level-1（L1 小区保安）：</strong>只跟<strong>同一区域（Area ID 相同）</strong>的 L1 或 L1/L2 建邻居，只维护本小区地图。想去外地怎么办？找本区最近的 L1/L2 路由器拿一条<strong>自动下发的默认路由（ATT 置位触发）</strong>！<br/>',
        '    • <strong>Level-2（L2 骨干高速交警）：</strong><strong>不管区域号是否相同</strong>，都能和别的 L2 或 L1/L2 建邻居，共同撑起连续的骨干网！<br/>',
        '    • <strong>Level-1-2（L1/L2 双面联络官）：</strong>华为设备<strong>默认就是 Level-1-2</strong>！同时维护 L1 和 L2 两本独立地图册，把自家小区（L1）路由汇总传进骨干（L2）。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚔️ 四、考场必背对比：IS-IS 与 OSPF 的四大核心脾气差</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>关键机制</th><th>OSPF（企业园区常用）</th><th>IS-IS（运营商骨干常用）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>报文封装层</strong></td><td>直接跑在 IP 层（协议号 89）</td><td><strong>直接跑在二层数据链路层</strong>（拓展极快）</td></tr>',
        '      <tr><td><strong>区域边界位置</strong></td><td>画在<strong>接口</strong>上（Area 0 为骨干）</td><td>画在<strong>路由器</strong>上（连续 L2 构成骨干）</td></tr>',
        '      <tr><td><strong>班长选举</strong></td><td><span class="term" data-term="dr-bdr">DR + BDR</span>，默认优先级 <code>1</code>，<strong>非抢占</strong></td><td><span class="term" data-term="isis-dis">DIS</span>（<strong>无备份 BDIS!</strong>），默认优先级 <code>64</code>，<strong>支持抢占！</strong></td></tr>',
        '      <tr><td><strong>广播网同步</strong></td><td>DD / LSR / LSU / LSAck 四步确认</td><td><span class="term" data-term="csnp-psnp">CSNP（10s 定时发目录）+ PSNP（缺啥要啥）</span></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>NET 地址拆成「<code>Area + System ID + 00</code>」；IS-IS 只有 <strong>L1（同区）/ L2（跨区骨干）/ L1-2（默认双面人）</strong>；牢记班长 <strong>DIS 没副班长、默认优先级 64 且随时可抢占</strong>，同步全靠 <strong>CSNP 发总目录 + PSNP 补缺页</strong>！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-isis-levels-dis",
      vizIntro: "点击步骤按钮，一口气看穿 IS-IS 的三张王牌：NET 地址三段解剖、Level-1/Level-2 建邻铁律（以及 ATT 默认路由）、DIS 抢占选举（对比 OSPF DR），还有 CSNP/PSNP 两步高效对账！",
      labId: "lab-isis-net-level",
      labIntro: "你在给骨干网路由器 R2 配 IS-IS，需要它既连着 Area 49.0001 的 L1 分部 R1，又连着 Area 49.0002 的 L2 骨干 R3，同时避免 System ID 撞号并验证 DIS 抢占效果！放心试错，每种错配都有人话诊断。",
      quizzes: [
        {
          q: "在配置 IS-IS 路由器时，一条典型的 NET 地址是 `49.0001.0000.0000.0002.00`。下面哪一部分在全网必须保持「绝对唯一」，否则会引发邻居建立异常或路由混乱？",
          options: [
            "开头的 `49.0001`（Area ID）",
            "中间的 6 字节 `0000.0000.0002`（System ID）",
            "末尾固定的 `00`（NSEL）",
            "整个 NET 地址在全网必须一模一样"
          ],
          answer: 1,
          explain: "同区域路由器共享同一个 `Area ID`（如 `49.0001`），结尾 `NSEL` 固定为 `00`；真正用来区分每台设备的身份证号是中间 6 字节的 `System ID`，全网必须唯一！"
        },
        {
          q: "路由器 R1 是 `Level-1`（区域 `49.0001`），路由器 R2 是 `Level-1`（区域 `49.0002`），两台直连运行 IS-IS。它们能建立邻居关系吗？",
          options: [
            "可以，只要 System ID 不同就能建 Level-1 邻居",
            "不可以，因为 `Level-1` 邻居要求双方 `Area ID` 必须完全相同；跨区域建邻必须使用 `Level-2`",
            "可以，但会自动变成 OSPF 邻居",
            "只要把 DIS 优先级改成 0 就能建邻"
          ],
          answer: 1,
          explain: "`Level-1` 路由器只负责本小区内部，建邻铁律是 **Area ID 必须一致**；跨区域建邻必须靠 `Level-2`（或 `Level-1-2`）的 L2 级别来建立！"
        },
        {
          q: "对比 OSPF 的 DR/BDR 选举，下列关于 IS-IS `DIS`（指定中间系统）的说法哪一项是正确的？",
          options: [
            "IS-IS 和 OSPF 一样是非抢占的，且必须同时选出备份 BDIS",
            "IS-IS 的 DIS 支持高优先级随时抢占，并且没有备份的 BDIS，默认接口优先级为 `64`",
            "DIS 优先级数值越小越容易当选",
            "IS-IS 在广播网上不需要选 DIS，所有人两两发送全量 LSA"
          ],
          answer: 1,
          explain: "考场高频对比点：OSPF DR 默认优先级 `1`、**非抢占**、有 `BDR`；而 IS-IS DIS 默认优先级 `64`（越大越优先）、**支持抢占**、**没有 BDIS**！"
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
