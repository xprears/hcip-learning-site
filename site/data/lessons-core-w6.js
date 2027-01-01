/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 3/4 章（WP-06）零基础保姆微课
 * 对应课程：C3-1 (order 12.1), C3-2 (order 12.2),
 *           C4-1 (order 13.1), C4-2 (order 13.2),
 *           C4-3 (order 13.3), C4-4 (order 13.4)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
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
      aliases: ["DIS", "指定中间系统", "抢占"],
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
    },
    {
      key: "isis-att-bit",
      term: "ATT 置位（默认路由触发位）",
      aliases: ["ATT", "ATT=1", "Attached Bit"],
      full: "Attached Bit（IS-IS Level-1-2 路由器连接骨干标识位）",
      stage: "HCIP-Core",
      oneLiner: "当 Level-1-2 边界路由器同时连着其他区域的 Level-2 骨干网时，它会在发给本区 Level-1 的 LSP 里把 ATT 位置 1；L1 路由器收到后，自动生成一条指向该 L1-2 的默认路由（0.0.0.0/0）。",
      analogy: "就像小区门口的物业大爷挂出一块牌子「本口直通高速公路（ATT=1）」——小区里的居民（L1）不用记外省几万条小路，想出远门直接往大爷这儿开就行！"
    },
    {
      key: "pseudonode",
      term: "伪节点 (Pseudonode)",
      aliases: ["伪节点", "Pseudonode", "伪节点LSP"],
      full: "IS-IS Broadcast Network Pseudonode（广播网虚拟节点）",
      stage: "HCIP-Core",
      oneLiner: "在以太网广播网里，DIS 会假想出一台「虚拟交换机节点」来代表整个网段，所有真实路由器只需跟这个伪节点连线画图，大幅减少拓扑记录体积（类似 OSPF 的 2 类 Network LSA）。",
      analogy: "就像 50 个人开群聊：与其每个人记 49 条“我认识谁”，不如在群公告里画一个「虚拟圆桌（伪节点）」，大家只记“我坐在圆桌上”即可！"
    },
    {
      key: "bgp-next-hop-local",
      term: "next-hop-local（修改下一跳为本地）",
      aliases: ["next-hop-local", "BGP下一跳", "Next_Hop"],
      full: "BGP peer next-hop-local Command",
      stage: "HCIP-Core",
      oneLiner: "边界路由器把从 EBGP 学来的外网路由转发给内部 IBGP 邻居时，默认不会改动 Next_Hop（仍填对面运营商的 IP）。如果内部路由器不知道对面运营商那段互联 IP，路由就成了「无效不可达」；配上 `next-hop-local` 即可把下一跳改成自己，彻底打通！",
      analogy: "就像前台代收快递：如果只告诉你“快递还在顺丰北京分拨中心”（原 Next_Hop），你根本找不到；前台喊一句“先放我前台桌子上，找我拿”（next-hop-local），大家就都拿得到了！"
    },
    {
      key: "bgp-origin",
      term: "BGP Origin 起源属性",
      aliases: ["Origin", "i>e>?", "Incomplete"],
      full: "BGP Origin Path Attribute（IGP / EGP / Incomplete）",
      stage: "HCIP-Core",
      oneLiner: "记录这条 BGP 路由最初是怎么诞生的公认必遵属性：`i`（IGP，通过 `network` 精准宣告）最可信，`e`（EGP，古老协议基本绝迹）其次，`?`（Incomplete，通过 `import-route` 引入）排最后，优先级 `i > e > ?`。",
      analogy: "就像商品来源标签：品牌官网直发（`i`）最靠谱，老式代购（`e`）其次，二手市场转手（`?`）排最后。"
    },
    {
      key: "bgp-med",
      term: "BGP MED 多出口鉴别器",
      aliases: ["MED", "apply cost", "Multi-Exit Discriminator"],
      full: "Multi-Exit Discriminator（BGP 多出口鉴别器）",
      stage: "HCIP-Core",
      oneLiner: "本 AS 发给相邻 AS 的「回程推荐报价单」，用来告诉对方运营商“如果有多条线都能进我家，请优先走 MED 最小的那条”（默认 0，越小越优；在华为命令行里用 `apply cost` 修改）。",
      analogy: "就像你开两家门店（电信门、联通门），在门口各挂一张运费牌：电信门写 `MED=10`，联通门写 `MED=200`——外面送货员（邻国 AS）自然优先挑便宜的电信门进来！"
    },
    {
      key: "bgp-selection",
      term: "BGP 选路黄金顺序",
      aliases: ["BGP选路", "PrefVal", "选路顺序"],
      full: "Huawei BGP Best Path Selection Algorithm",
      stage: "HCIP-Core",
      oneLiner: "华为 BGP 收到多条去往同一网段的路由且 Next_Hop 都可达时，严格从上到下逐项 PK，先分胜负即拍板：`PrefVal(↑) → Local_Pref(↑) → 本地起源 → AS_Path(短) → Origin(i>e>?) → MED(↓) → EBGP>IBGP → IGP开销(↓)`。",
      analogy: "就像公司选快递的统一打分表：第一关比老板私爱，打平再比公司协议价，再打平比中转次数……只要某一关分出高下，立刻录用绝不纠结！"
    },
    {
      key: "evpn-routes",
      term: "BGP EVPN 典型路由（Type-2/3/5）",
      aliases: ["EVPN路由", "Type-2", "Type-3", "Type-5", "MAC/IP路由"],
      full: "BGP EVPN Route Types (Type-2 MAC/IP, Type-3 IMET, Type-5 IP Prefix)",
      stage: "HCIP-Core",
      oneLiner: "现代云数据中心用 BGP EVPN 代替二层广播泛洪的核心三类路由：`Type-2` 传虚拟机 MAC/IP 身份证、`Type-3` 自动发现各台交换机 VTEP 隧道端点、`Type-5` 传跨网段 IP 前缀路由。",
      analogy: "就像给云机房建了一份电子通讯录：`Type-2` 记“张三住几号楼”，`Type-3` 记“小区有哪几栋楼能拉电梯”，`Type-5` 记“外部城市怎么走”。"
    },
    {
      key: "as-number",
      term: "AS 自治系统号",
      aliases: ["AS", "ASN", "自治系统"],
      full: "Autonomous System Number（自治系统编号）",
      stage: "HCIP-Core",
      oneLiner: "由同一个机构（如电信、联通、大型云厂商或跨国集团）统一管理的一整片网络疆域编号；互联网正是靠无数个 AS 之间通过 BGP 互相通告路由连成一张全球大网。",
      analogy: "就像物流世界里的「公司品牌代号」——顺丰是一家 AS、邮政是一家 AS、京东物流是一家 AS；每个 AS 内部自己管规矩（OSPF/IS-IS），跨 AS 合作签协议全靠 BGP。"
    },
    {
      key: "ebgp-ibgp",
      term: "EBGP 与 IBGP 邻居",
      aliases: ["EBGP", "IBGP", "BGP邻居", "水平分割"],
      full: "External BGP / Internal BGP（外部 BGP / 内部 BGP）",
      stage: "HCIP-Core",
      oneLiner: "不同 AS 号之间建立的 BGP 关系叫 EBGP（默认跳数限制 TTL=1，传路由时会把自己的 AS 号盖章写进 AS_Path 防环）；同一个 AS 内部建立的关系叫 IBGP（靠“IBGP 水平分割”防环：从某台 IBGP 邻居学来的路由，绝不再转告给另一台 IBGP 邻居）。",
      analogy: "EBGP 像两个国家的外交官互通国书（每次出境都要盖国戳防绕回本国）；IBGP 像同一部门里的同事传八卦——为防传来传去兜圈子，规矩规定“从同事那儿听来的消息，不准再原样转给另一个同事”。"
    },
    {
      key: "bgp-attr",
      term: "BGP 路径属性",
      aliases: ["PrefVal", "Local_Pref", "AS_Path", "MED", "Origin"],
      full: "BGP Path Attributes（PrefVal / Local_Pref / AS_Path / Origin / MED）",
      stage: "HCIP-Core",
      oneLiner: "BGP 收到多条去往同一目的地的路由时，不靠盲目数跳数，而是按固定顺序比拼一串“身价标签”：先比本机 PrefVal（越大越优），再比 AS 内 Local_Pref（越大越优），接着比本地起源、AS_Path 长度（越短越优）、Origin、MED（越小越优）等。",
      analogy: "就像公司挑快递承运商的评分表：先看老板私人偏爱（PrefVal，仅自己有效），再看全公司统一协议价（Local_Pref，公司内部共享），再看要经过几家中转站（AS_Path，越短越好），最后看对方给出的优惠报价（MED，越低越划算）。"
    },
    {
      key: "bgp-rr",
      term: "路由反射器（RR）",
      aliases: ["RR", "Route Reflector", "Originator_ID", "Cluster_List"],
      full: "BGP Route Reflector（路由反射器）",
      stage: "HCIP-Core",
      oneLiner: "专门破解 IBGP 水平分割导致的“全互联连线爆炸（n×(n-1)/2）”难题：选出 1 台核心路由器当传声筒（RR），允许它打破水平分割规则把客户学来的路由反射给其他客户，并靠 Originator_ID 与 Cluster_List 两个隐藏印章防环。",
      analogy: "50 个同事如果两两私聊通知消息，要建 1225 个微信群！改选 1 位大秘书（RR）建群后，大家只跟大秘书连线（只需 49 条），有任何新消息大秘书统一转发全员，每条消息还盖个“最初发言人+经手群号”印章防止死循环转发。"
    },
    {
      key: "mp-bgp-evpn",
      term: "MP-BGP 与 BGP EVPN",
      aliases: ["MP-BGP", "EVPN", "BGP EVPN", "VXLAN"],
      full: "Multiprotocol BGP & Ethernet VPN（多协议 BGP 与以太网虚拟专网）",
      stage: "HCIP-Core",
      oneLiner: "MP-BGP 是 BGP 的“多才多艺升级版”，不止能传 IPv4 路由，还能承载 IPv6、VPNv4 标签路由以及云数据中心里用来传递虚拟机 MAC/主机路由的 EVPN，让现代云网彻底告别二层泛洪广播风暴。",
      analogy: "老版 BGP 像只运普通包裹的货车；MP-BGP 则是模块化集装箱列车，换个车厢（地址族 Address-Family）就能顺畅拉 IPv6、企业专线（VPNv4）甚至虚拟机身份证清单（EVPN MAC 路由）。"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * C3-1：IS-IS 身份证（TLV 积木、NET 三段地址与 L1/L2/L1-2 建邻铁律）
     * ====================================================================== */
    {
      id: "core-3-1-isis-net-levels",
      order: 12.1,
      code: "C3-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第3章 IS-IS 核心原理与配置",
      title: "十秒看懂 IS-IS 身份证 —— TLV 积木、NET 三段地址与 Level-1/2/1-2 建邻铁律",
      subtitle: "别被一长串十六进制数字吓退！学会三刀切开 NET 地址，彻底弄清为什么电信联通骨干网更偏爱 IS-IS",
      oneGoal: "一句话目标：理解 IS-IS 跑在二层和 TLV 积木的优势，十秒拆解 NET 三段地址，并掌握 Level-1 / Level-2 / Level-1-2 建邻铁律。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>在上一章（C2-1 ~ C2-3）我们把企业园区最常用的 <span class="term" data-term="ospf">OSPF</span> 彻底摸透了：5 种报文、7 个状态机、1~5 类 LSA 和 Stub/NSSA 特殊区域。可是如果你去电信、联通或者云巨头机房上班，会发现它们的骨干网底座往往跑的不是 OSPF，而是另一位猛将——<span class="term" data-term="isis">IS-IS</span>！它长得像一串加密十六进制（比如 <code>49.0001.0000.0000.0001.00</code>），今天就把它彻底扒光成大白话！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚄 一、零前置拆解：IS-IS 是谁？为什么运营商最爱它？</h2>',
        '  <p>',
        '    <span class="term" data-term="isis">IS-IS</span> 和 OSPF 一样，都是<strong>链路状态动态路由协议</strong>——大家各自收集周边网线和网段路况，拼出一张全网地图（LSDB），然后跑同一个最短路径算法（SPF）算最优路线。但它有两大“先天外挂”，让运营商爱不释手：',
        '  </p>',
        '  <ul>',
        '    <li><strong>外挂 1 · 直接跑在二层数据链路层：</strong>OSPF 报文必须包在 IPv4 报文头里（协议号 89），所以升级 IPv6 时被迫推倒重写成 OSPFv3。而 IS-IS <strong>不依赖 IPv4 头</strong>，直接跑在二层帧上，天然安全（不易被远程 IP 攻击打中），跨协议扩展极强！</li>',
        '    <li><strong>外挂 2 · <span class="term" data-term="tlv">TLV 积木式编码</span>：</strong>IS-IS 报文里的每一项信息都按「<code>Type 类型 + Length 长度 + Value 内容</code>」封装。以后需要支持 IPv6、流量工程或新业务，只需往报文里多扣几块新积木，完全不用推翻老协议！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🧱 生活类比：乐高积木房 vs 水泥浇筑房</div>',
        '    <p>OSPF 像早期用水泥浇筑的房子，想加装一套新式太阳能板（IPv6）就得敲墙重盖；IS-IS 则像按标准卡扣拼起来的<strong>乐高积木房</strong>，想加什么新功能直接扣一块新 <strong>TLV 积木</strong>上去就能跑！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🪪 二、零跳跃推演：十秒切开 NET 地址 + Loopback 改写实战</h2>',
        '  <p>',
        '    配置 IS-IS 第一步必须给路由器发一张“身份证”，叫 <span class="term" data-term="net-address">IS-IS NET 地址</span>。看到 <code>49.0001.0000.0000.0001.00</code> 千万别慌，拿刀从右往左切三段：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>分段位置</th><th>示例值</th><th>固定长度</th><th>大白话含义与铁律</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>第 1 段：Area ID</strong><br/>区域号</td><td><code>49.0001</code></td><td>可变（1~13 字节）</td><td>你住在哪个小区；<code>49</code> 是常用私网前缀。<strong>同区域 L1 路由器此段必须完全一致！</strong></td></tr>',
        '      <tr><td><strong>第 2 段：System ID</strong><br/>系统身份证</td><td><code>0000.0000.0001</code></td><td><strong>固定 6 字节</strong>（12 位十六进制）</td><td>等价于 OSPF 的 Router-ID！<strong>全网必须绝对唯一</strong>，撞号直接建邻失败。</td></tr>',
        '      <tr><td><strong>第 3 段：NSEL</strong><br/>固定后缀</td><td><code>00</code></td><td><strong>固定 1 字节</strong></td><td>在纯 IP 路由网络里，<strong>永远写死 <code>00</code></strong>，不用改！</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>手把手推演：怎么用环回口 IP <code>10.1.2.3</code> 推导出绝对不撞号的 System ID？</strong></p>',
        '  <p>',
        '    1. 把 IPv4 地址四段各自<strong>左补零凑满 3 位</strong>：<code>10</code> → <code>010</code>，<code>1</code> → <code>001</code>，<code>2</code> → <code>002</code>，<code>3</code> → <code>003</code>。<br/>',
        '    2. 拼成一串连续 12 位数字：<code>010001002003</code>。<br/>',
        '    3. 每 4 位点一个小数点：<code>0100.0100.2003</code>！<br/>',
        '    4. 加上区域号和结尾 <code>00</code>，最终 NET 地址就是：<code>49.0001.0100.0100.2003.00</code>！一眼就知道它是 <code>10.1.2.3</code> 这台设备！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧱 三、Level-1 / Level-2 / Level-1-2：边界画在「路由器身上」！</h2>',
        '  <p>',
        '    这是新手最容易搞混 OSPF 和 IS-IS 的地方：OSPF 把区域边界画在<strong>「网口」</strong>上（左脚 Area 0，右脚 Area 1）；而 <span class="term" data-term="isis-levels">IS-IS Level 分层</span> 把角色直接画在<strong>「整台路由器身上」</strong>！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>路由器级别</th><th>建邻铁律（能跟谁牵手？）</th><th>手里存哪本路由地图？</th><th>典型放置位置</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>Level-1 (L1)</strong><br/>小区保安</td><td>只能跟<strong>同 Area ID</strong> 的 L1 或 L1-2 建邻（跨区直接拒收！）</td><td>只存本小区（L1）明细地图；出远门靠默认路由</td><td>分部边缘、分支路由器</td></tr>',
        '      <tr><td><strong>Level-2 (L2)</strong><br/>高速交警</td><td><strong>无视区域号差异！</strong>可跟任意区域的 L2 或 L1-2 建邻</td><td>存全网跨区域骨干（L2）地图</td><td>总部核心、运营商骨干</td></tr>',
        '      <tr><td><strong>Level-1-2 (L1-2)</strong><br/>双面联络官（<strong>华为默认</strong>）</td><td>跟同区 L1 建 L1 邻接，跟任意区 L2/L1-2 建 L2 邻接</td><td>同时维护 L1 + L2 <strong>两本独立地图</strong></td><td>区域边界路由器</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>💡 关键细节：</strong>当一台 L1-2 边界路由器发现自己确实连通了其他区域的 L2 骨干网时，它会在发给本区 L1 的地图纸条（LSP）里把 <span class="term" data-term="isis-att-bit">ATT 置位</span> 设为 <code>1</code>。L1 路由器看到 <code>ATT=1</code>，就会<strong>自动生成一条指向该 L1-2 的默认路由（<code>0.0.0.0/0</code>）</strong>，不用管理员手敲！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 四、命令逐词翻译：给 R2 配好 IS-IS 进程与 NET 身份证</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[R2]</code>（系统总控室）→ <code>[R2-isis-1]</code> → <code>[R2-GigabitEthernet0/0/1]</code></div>',
        '    <pre class="cli-pre">isis 1\n is-level level-1-2\n network-entity 49.0001.0000.0000.0002.00\ninterface GigabitEthernet0/0/1\n isis enable 1</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>isis 1</code> → 创建并进入本地编号为 1 的 IS-IS 进程</span>',
        '      <span class="cli-word-chip"><code>is-level level-1-2</code> → 指定本机角色（华为默认就是 level-1-2）</span>',
        '      <span class="cli-word-chip"><code>network-entity ...</code> → 写入本机唯一 NET 身份证</span>',
        '      <span class="cli-word-chip"><code>isis enable 1</code> → 在接口上激活 IS-IS 进程 1（类似 OSPF 的宣告网段）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>想删除接口上的 IS-IS，在接口视图敲 <code>undo isis enable</code>；想查邻居是否起来，回 <code>&lt;R2&gt;</code> 敲 <code>display isis peer</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：既然 OSPF 已经很强了，我是不是以后只能选一个学？</strong><br/>',
        '  A：不能偏科！企业园区内网大多跑 OSPF（资料多、易上手），而运营商骨干网、云数据中心底层（Underlay）大多跑 IS-IS（扩展性极强、收敛稳）。HCIP 考试两边分值都很重！</p>',
        '  <p><strong>Q2：两台直连路由器，一台 Area 是 <code>49.0001</code>，另一台是 <code>49.0002</code>，都是 <code>Level-2</code>，能建邻吗？</strong><br/>',
        '  A：<strong>完全可以！</strong>记住铁律：只有 <strong>Level-1</strong> 邻居才要求双方 Area ID 必须一致；<strong>Level-2</strong> 邻居天生就是用来跨区域串起骨干网的，Area ID 不同照样牵手成功！</p>',
        '  <p><strong>Q3：用 <code>10.1.2.3</code> 改写出来的 <code>0100.0100.2003</code>，为什么中间不是 <code>010.001.002.003</code>？</strong><br/>',
        '  A：好眼神！IS-IS 规定 System ID 固定写成<strong>三组、每组 4 位（<code>xxxx.xxxx.xxxx</code>）</strong>，只要按 12 位总长度每 4 位点一个点就行，并不会改变里面任何一位数字的唯一性。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>IS-IS 直接跑在二层并用 <strong>TLV 积木编码</strong>，升级 IPv6 或新特性无需推倒重写。</li>',
        '    <li>NET 地址三刀切开：<code>Area ID（同区 L1 必一致） + 6字节 System ID（全网唯一） + 00</code>。</li>',
        '    <li><strong>L1 只跟同区建邻</strong>（靠 L1-2 的 <strong>ATT=1</strong> 自动拿默认路由），<strong>L2 可跨区建邻</strong>；华为设备默认是 <strong>Level-1-2</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C3-2）：</strong>邻居牵上手之后，广播网里谁来当班长（<strong>DIS</strong>）？为什么说它的脾气和 OSPF 的 DR <strong>完全相反</strong>？我们马上揭秘 <strong>DIS 抢占与 CSNP/PSNP 两步同步</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-3-1-isis-net-levels",
      vizIntro: "点击 5 步动态图解：拆解 IS-IS 的 TLV 积木、NET 三段身份证、Loopback 改写规则，以及 Level-1/2/1-2 建邻铁律与 ATT=1 自动下发默认路由！",
      labId: "lab-core-3-1-isis-net-levels",
      labIntro: "你在调试边界路由器 R2，需要它同时牵手左边 Area 49.0001 的 L1 分部（R1）和右边 Area 49.0002 的 L2 骨干（R3）。避开 System ID 撞号与级别错配，看看 ATT=1 怎么给 R1 下发默认路由！",
      quizzes: [
        {
          q: "电信和大型云数据中心骨干网常优先选用 IS-IS 而非 OSPF，以下哪项是 IS-IS 最核心的架构优势？",
          options: [
            "IS-IS 报文基于 TCP 179 端口传输，不需要建立邻居关系",
            "IS-IS 报文直接封装在二层数据链路层上，并采用 TLV 积木式编码，扩展 IPv6 等新特性极灵活",
            "IS-IS 只支持小型办公室网络，配置步骤比静态路由更少",
            "IS-IS 完全不使用最短路径优先算法（SPF）"
          ],
          answer: 1,
          explain: "IS-IS 不依赖 IPv4 报文头，直接运行在二层数据链路层，且采用灵活的 TLV（类型-长度-值）格式编码；升级 IPv6 等新业务时只需增加新 TLV 积木即可。"
        },
        {
          q: "把路由器 Loopback0 的 IP 地址 `192.168.1.2` 按规范改写为 IS-IS 的 6 字节 `System ID`，最标准的写法是？",
          options: [
            "`192.168.1.2.00`",
            "`1921.6800.1002`",
            "`49.0001.1921.6800`",
            "`0000.1921.0002`"
          ],
          answer: 1,
          explain: "四段左补零成 3 位得 `192` `168` `001` `002`，拼成 12 位 `192168001002`，再每 4 位点一个小数点就是 `1921.6800.1002`（注意 `49.0001` 是 Area ID，`.00` 是 NSEL）。"
        },
        {
          q: "路由器 R1（`Level-1`，Area `49.0001`）与路由器 R2（`Level-2`，Area `49.0002`）直连，请问它们之间能否建立 IS-IS 邻居？",
          options: [
            "可以建立 Level-1 邻居",
            "可以建立 Level-2 邻居",
            "不能建立任何邻居，因为既没有共同的 Level，Area ID 也不同",
            "只要把接口 DIS 优先级改成 100 就能建邻"
          ],
          answer: 2,
          explain: "Level-1 只能和同区域的 L1 或 L1-2 建邻；Level-2 只能和任意区域的 L2 或 L1-2 建邻。纯 L1 与纯 L2 级别完全不相容，无法建邻。"
        },
        {
          q: "在一个包含多区域的 IS-IS 网络中，处于 `Area 49.0001` 内部的纯 `Level-1` 路由器通常是如何学会去往其他区域的外部路由的？",
          options: [
            "L1 路由器默认会直接接收并保存全网所有区域的明细 L2 地图",
            "L1-2 边界路由器连通骨干后会在发往本区的 LSP 中将 `ATT` 位置 1，L1 收到后自动生成指向该 L1-2 的默认路由",
            "必须由管理员在每台 L1 路由器上手工敲静态路由指向 R3",
            "通过 OSPF 自动跨协议广播给 L1"
          ],
          answer: 1,
          explain: "L1-2 连接其他区域的 L2 骨干时，会在 L1 LSP 中将 ATT 位置 1（Attached Bit）；L1 路由器收到后会自动生成指向该 L1-2 的默认路由 `0.0.0.0/0`。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C3-2：DIS 抢占无备胎、CSNP/PSNP 两步同步与 OSPF 全对比
     * ====================================================================== */
    {
      id: "core-3-2-isis-dis-sync",
      order: 12.2,
      code: "C3-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第3章 IS-IS 核心原理与配置",
      title: "和 OSPF 脾气相反的班长 —— DIS 抢占无备胎、CSNP/PSNP 两步同步与全对比",
      subtitle: "一次记住 HCIP 必考对比题：DIS 默认 64 可抢占无 BDIS，CSNP 发目录 + PSNP 补缺页！",
      oneGoal: "一句话目标：吃透 DIS 选举规则与伪节点作用，看懂 CSNP/PSNP 两步同步流程，并在一张表里牢记 OSPF 与 IS-IS 的核心差异。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上节课（C3-1）我们给路由器办好了 <span class="term" data-term="net-address">NET 身份证</span>，也分清了 L1/L2/L1-2 建邻铁律。可如果 10 台 IS-IS 路由器接在同一台以太网交换机上，难道要互相两两互发地图、把网络吵爆吗？当然不！IS-IS 也要选一个“班长”，它叫 <span class="term" data-term="isis-dis">DIS（指定中间系统）</span>——但它的脾气和 OSPF 的 DR <strong>几乎完全相反</strong>！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>👑 一、零前置拆解：DIS 班长选拔规则（三条反常识铁律！）</h2>',
        '  <p>',
        '    在广播以太网里，IS-IS 选出 1 台 <span class="term" data-term="isis-dis">DIS</span>，并在它脑海里虚构出一个代表整条广播网段的 <span class="term" data-term="pseudonode">伪节点 (Pseudonode)</span>。这样 10 台路由器画地图时只需各自连向伪节点，不用两两画 45 条连线！<br/>',
        '    考场最爱把 DIS 和 OSPF 的 <span class="term" data-term="dr-bdr">DR</span> 放一起考，因为下面三条脾气<strong>全都相反</strong>：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>选举规则</th><th>OSPF 的 DR（稳重派）</th><th>IS-IS 的 DIS（激进派）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>默认接口优先级</strong></td><td><code>1</code>（范围 0~255）</td><td><strong><code>64</code></strong>（范围 0~127，越大越优先）</td></tr>',
        '      <tr><td><strong>优先级设为 0 代表？</strong></td><td>弃权，绝不当 DR/BDR</td><td><strong>依然参加选举！</strong>（只是分最低，排最后）</td></tr>',
        '      <tr><td><strong>能否中途抢占？</strong></td><td><strong>非抢占！</strong>（后来者分再高也干瞪眼）</td><td><strong>支持随时抢占！</strong>（新来个优先级 100 的立刻上位）</td></tr>',
        '      <tr><td><strong>有没有副班长？</strong></td><td>有 <strong>BDR</strong> 备份</td><td><strong>没有 BDIS！</strong>（挂了直接重新秒选）</td></tr>',
        '      <tr><td><strong>优先级打平比什么？</strong></td><td>比 Router-ID 谁大</td><td>比接口 <strong>MAC 地址</strong> 谁大</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏫 生活类比：铁饭碗班长 vs 积分制值日队长</div>',
        '    <p>OSPF 的 <strong>DR</strong> 像选定任期的「铁饭碗班长」+ 一位「副班长 BDR」，中途哪怕转来个学霸也得等班长卸任；IS-IS 的 <strong>DIS</strong> 则像「随时比分数换岗的值日队长」，没有副手，谁积分高一进教室就立刻把队长袖章摘下来戴上！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📋 二、零跳跃推演：CSNP 与 PSNP 两步高效对账</h2>',
        '  <p>',
        '    班长 DIS 选好后，它最重要的日常工作就是<strong>帮全网同步地图纸条（LSP，等价于 OSPF 的 LSA）</strong>！在广播网上，同步机制比 OSPF 精简得多，全靠 <span class="term" data-term="csnp-psnp">CSNP 与 PSNP 报文</span>：',
        '  </p>',
        '  <p>',
        '    1. <strong>DIS 定时喊目录（CSNP）：</strong>DIS 每隔 <strong>10 秒</strong>向全网组播一份「完整作业目录清单（CSNP）」，里面列着当前全部 LSP 的编号和版本号。<br/>',
        '    2. <strong>成员翻自己的本子核对：</strong>比如 R2 一对账，发现自己有 <code>#1、#2</code>，但<strong>漏了 <code>#3</code></strong>（或者自己的 <code>#2</code> 版本太旧）。<br/>',
        '    3. <strong>成员喊缺页（PSNP）：</strong>R2 立刻发出一张小纸条 <strong>PSNP</strong>：“班长，我缺 <code>LSP #3</code>，帮我补发！”<br/>',
        '    4. <strong>DIS 补发正文：</strong>DIS 把完整的 <code>LSP #3</code> 组播发出来，R2 收到后写进自己的地图库（LSDB），全网瞬间完全一致！<br/>',
        '    <em>小提示：在点对点（P2P）链路上没有 DIS，双方建邻时只发一次 CSNP，之后收到新 LSP 后用 PSNP 回一句“收到啦（充当确认 ACK）”。</em>',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚔️ 三、考前救命一表：OSPF vs IS-IS 终极全对比</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比维度</th><th>OSPF</th><th>IS-IS</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>报文跑在哪层</strong></td><td>IP 层（协议号 89）</td><td><strong>二层数据链路层</strong></td></tr>',
        '      <tr><td><strong>华为默认优先级</strong></td><td>内部 <code>10</code> / 外部 <code>150</code></td><td><strong><code>15</code></strong>（内部外部默认统一 15）</td></tr>',
        '      <tr><td><strong>区域边界位置</strong></td><td>画在<strong>接口</strong>上</td><td>画在<strong>路由器</strong>上</td></tr>',
        '      <tr><td><strong>地图纸条名字</strong></td><td>LSA（1~5/7 类）</td><td>LSP（TLV 积木封装）</td></tr>',
        '      <tr><td><strong>数据库同步报文</strong></td><td>DD / LSR / LSU / LSAck</td><td>CSNP（目录）+ PSNP（请求/确认）</td></tr>',
        '      <tr><td><strong>广播网 DIS/DR 邻居</strong></td><td>DRother 之间停在 2-Way</td><td><strong>所有路由器之间都直接建到 Up！</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 四、命令逐词翻译：修改 DIS 优先级并查看 LSDB 同步状态</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[R2-GigabitEthernet0/0/1]</code>（接口配置房间）</div>',
        '    <pre class="cli-pre">isis dis-priority 100\n# 切回用户大厅验证：\ndisplay isis peer\ndisplay isis lsdb</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>isis dis-priority 100</code> → 把此接口 DIS 优先级从默认 64 改到 100（立刻抢占）</span>',
        '      <span class="cli-word-chip"><code>display isis peer</code> → 查看邻居状态、级别（L1/L2）与 DIS 标记</span>',
        '      <span class="cli-word-chip"><code>display isis lsdb</code> → 查看本机收到的全部 LSP 地图纸条（含伪节点）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>想恢复默认优先级 64，在接口视图敲 <code>undo isis dis-priority</code> 即可（不用重启进程，优先级变化后会自动触发 DIS 重新选举）。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：DIS 可以抢占，那平时新加一台路由器把 DIS 抢走了，全网业务会中断吗？</strong><br/>',
        '  A：不会像你想的那样大面积断网！因为 IS-IS 广播网上<strong>所有路由器之间都已经建立了 Up 邻居</strong>，DIS 切换主要只是换个“每 10 秒发目录的人”和更新伪节点 LSP，影响非常小。</p>',
        '  <p><strong>Q2：如果我不想让某台性能很弱的小路由器当 DIS，把它的 <code>isis dis-priority</code> 改成 <code>0</code> 行不行？</strong><br/>',
        '  A：<strong>小心考场大坑！</strong>在 IS-IS 里，优先级设为 <code>0</code> <strong>仍然可以参与选举</strong>——如果其他路由器也全是 0，它 MAC 地址最大的话还是会被强行推上去当 DIS！（这点和 OSPF 设 0 直接弃权完全不同！）</p>',
        '  <p><strong>Q3：CSNP 和 PSNP 怎么快速分清谁是谁？</strong><br/>',
        '  A：看第一个字母！<strong>C = Complete（完整总目录）</strong>，<strong>P = Partial（部分缺页清单）</strong>。记住“Complete 全目录、Partial 缺啥要啥”一辈子忘不了！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>DIS 三反常识：</strong>默认优先级 <code>64</code>、<strong>可随时抢占</strong>、<strong>无备胎 BDIS</strong>（且优先级 <code>0</code> 仍参加选举，平手比 MAC）。</li>',
        '    <li>广播网两步同步：DIS 每 10 秒发 <strong>CSNP（Complete 完整目录）</strong>，成员缺页就发 <strong>PSNP（Partial 索要/确认）</strong>。</li>',
        '    <li>华为路由表里 <strong>OSPF 内部默认优先级 10 &lt; IS-IS 默认 15</strong>，两者并存时路由器默认信 OSPF。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C4-1）：</strong>学会了管自家公司内部的 OSPF 和 IS-IS，接下来进入 <strong>HCIP-Core 分值第一大章（17%）—— BGP！</strong>看看电信、联通、阿里云之间是怎么跨国界交换路由的！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-3-2-isis-dis-sync",
      vizIntro: "切换 5 步动态图解：亲眼看懂新路由器如何凭优先级 100 抢占 DIS、伪节点怎么精简广播网地图，以及 CSNP（10s 总目录）+ PSNP（补缺页）的两步同步全流程！",
      labId: "lab-core-3-2-isis-dis-sync",
      labIntro: "在广播网段调试 R1/R2/R3 三台 IS-IS 路由器：调整接口 DIS 优先级验证「抢占上位」与「设 0 仍参选」，再模拟 R2 漏页并触发 CSNP/PSNP 补齐同步！",
      quizzes: [
        {
          q: "在一条共享以太网链路上，R1（DIS 优先级 64，MAC 较小）已经是当前 DIS。现在新接入一台 R3（DIS 优先级 100，MAC 较大），会发生什么？",
          options: [
            "R1 继续保持 DIS，R3 只能当备份 BDIS",
            "R3 立刻抢占成为新的 DIS，且网络中不存在 BDIS",
            "R1 和 R3 必须手工重启 IS-IS 进程才能重新选举",
            "两台路由器因为优先级不一致无法建立邻居关系"
          ],
          answer: 1,
          explain: "IS-IS 的 DIS 支持高优先级抢占（默认 64，越大越优），新加入的 R3（100）会立刻抢占成为新 DIS；同时 IS-IS 没有 BDIS 备份机制。"
        },
        {
          q: "以下关于 IS-IS 广播网中将某接口的 `isis dis-priority` 设为 `0` 的说法，哪一项是正确的？",
          options: [
            "与 OSPF 一样，该接口彻底失去参与选举的资格",
            "该接口仍然参与 DIS 选举，只是优先级最低（若其他设备也为 0 则改比 MAC 地址）",
            "设置后该接口会自动关闭 IS-IS 协议",
            "设置后该路由器会被强制降级为 Level-1"
          ],
          answer: 1,
          explain: "考场高频陷阱！OSPF 优先级 0 表示弃权不参选；而 IS-IS 中优先级 0 只是数值最小，依然具备参选资格！"
        },
        {
          q: "在 IS-IS 广播网络中，DIS 每隔 10 秒向全网发送用来描述数据库完整目录的报文简称是什么？",
          options: [
            "Hello",
            "CSNP",
            "PSNP",
            "DD"
          ],
          answer: 1,
          explain: "CSNP（Complete Sequence Number PDU，完全序列号报文）就是 DIS 每 10 秒广播的完整目录清单；成员发现缺页后再发 PSNP（部分序列号报文）索要。"
        },
        {
          q: "某核心路由器同时通过 OSPF（内部路由）和 IS-IS 学到了去往 `10.9.9.0/24` 的等价路由，且掩码长度相同、未修改任何默认配置。路由器最终会优先把哪一条装进路由表？",
          options: [
            "IS-IS 路由，因为 IS-IS 默认优先级为 10",
            "OSPF 内部路由，因为华为默认 OSPF 内部优先级 10 小于 IS-IS 默认优先级 15",
            "两条路由一定无法同时存在于同一台路由器",
            "随机选择其中一条"
          ],
          answer: 1,
          explain: "华为设备默认优先级数值越小越优先：OSPF 内部路由为 `10`，IS-IS 为 `15`，因此默认会优先采用 OSPF 内部路由。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C4-1：AS 自治系统、TCP 179、EBGP/IBGP 差异与 next-hop-local 避坑
     * ====================================================================== */
    {
      id: "core-4-1-bgp-basics-peers",
      order: 13.1,
      code: "C4-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第4章 BGP 核心知识与 EVPN 基础（分值 17%）",
      title: "互联网外交官上岗 —— AS 自治系统、TCP 179、EBGP/IBGP 差异与 next-hop-local 避坑",
      subtitle: "进入 HCIP-Core 最高分值章节！看懂 BGP 怎么坐 TCP 专车隔空建邻，以及新手 90% 会踩的下一跳黑洞",
      oneGoal: "一句话目标：理解为什么跨运营商必须用 BGP，分清 EBGP 与 IBGP 的防环差异，并用 next-hop-local 彻底消灭路由黑洞。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>前面两章我们学完了 <span class="term" data-term="ospf">OSPF</span> 和 <span class="term" data-term="isis">IS-IS</span>，它们在<strong>同一家公司或运营商内部</strong>算路又快又准。可如果把电信、联通、移动和全球上万家企业连成互联网，大家互不信任、不想公开内部拓扑、路由条目高达 90 多万条——OSPF/IS-IS 瞬间就会撑爆内存！今天请出互联网总外交官：<span class="term" data-term="bgp">BGP（边界网关协议）</span>。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌍 一、零前置拆解：AS 自治系统 &amp; BGP 的 TCP 179 专车</h2>',
        '  <p>',
        '    为了分工管理全球网络，每家独立机构会被分配一个 <span class="term" data-term="as-number">AS 自治系统号</span>（例如中国电信 <code>4134</code>、联通 <code>4837</code>，企业内部实验/私网常用私有 AS 号 <strong><code>64512–65534</code></strong>）。',
        '  </p>',
        '  <p>',
        '    <strong>为什么说 BGP 像「外交官」而不是「地图测绘员」？</strong><br/>',
        '    OSPF/IS-IS 要把每一条网线、每一台路由器都画出来共享；而 BGP <strong>只交换路由结论，不泄露内部拓扑机密</strong>！并且 BGP 不靠组播乱喊，而是直接搭乘可靠的 <strong><code>TCP 179</code> 端口专车</strong>点对点建邻居——好处是：',
        '  </p>',
        '  <ul>',
        '    <li><strong>免除自己做重传确认：</strong>TCP 天生保证可靠送达，BGP 只管专心传路由更新。</li>',
        '    <li><strong>可以隔空跨跳建邻！</strong>两台 BGP 路由器<strong>不必物理直连</strong>，只要 IP 能互通（比如用 <code>Loopback0</code> 环回口建邻，某根网线断了邻居也不掉！），就能隔空牵手。</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏛️ 生活类比：各国内政部门 vs 外交部</div>',
        '    <p>AS 内部跑的 OSPF/IS-IS 像「市政规划局」，需要知道每条胡同长啥样；AS 之间跑的 BGP 像「外交官」，只递交一张清单：“我这边能通 <code>203.0.113.0/24</code>，怎么走？交给我！”</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚖️ 二、EBGP vs IBGP：两大核心规矩与 <code>next-hop-local</code> 避坑</h2>',
        '  <p>同样是 BGP 邻居，看双方 <strong>AS 号是不是同一个</strong>，规矩天差地别：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比维度</th><th><span class="term" data-term="ebgp-ibgp">EBGP（跨 AS 外交）</span></th><th><span class="term" data-term="ebgp-ibgp">IBGP（AS 内部传话）</span></th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td>邻居 AS 号</td><td><strong>不同 AS</strong>（如 AS 65001 ↔ AS 4134）</td><td><strong>相同 AS</strong>（如 AS 65001 ↔ AS 65001）</td></tr>',
        '      <tr><td>默认跳数限制 (TTL)</td><td>默认 <strong><code>TTL = 1</code></strong>（非直连需配 <code>ebgp-max-hop</code>）</td><td>默认 <code>TTL = 255</code>（天然可隔空跨多跳）</td></tr>',
        '      <tr><td>防环绝招</td><td>出 AS 时把本 AS 号盖章写进 <strong><code>AS_Path</code></strong>；收到含自己 AS 号的路由立刻拒收！</td><td><strong>IBGP 水平分割：</strong>从 IBGP 邻居学来的路由，<strong>绝不再转告给另一台 IBGP 邻居</strong></td></tr>',
        '      <tr><td>传递时的 Next_Hop</td><td>默认改成自己的出接口 IP</td><td>转发 EBGP 学来的路由给 IBGP 时，<strong>默认不改 Next_Hop！</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>🚨 新手 90% 会踩的坑：<code>display bgp routing-table</code> 里看到了路由，却没有 <code>&gt;</code> 最优标记！</strong></p>',
        '  <p>',
        '    跟着推演 3 步看真相：<br/>',
        '    1. 外部运营商 <code>ISP</code>（接口 <code>202.100.1.1</code>）通过 EBGP 把云网段 <code>203.0.113.0/24</code> 告给了你的边界 <code>R1</code>，<code>Next_Hop</code> 写的是 <code>202.100.1.1</code>。<br/>',
        '    2. <code>R1</code> 把它转发给公司内部的 <code>R2</code>（IBGP 邻居）。按规矩 <strong>IBGP 默认不改 Next_Hop</strong>，所以 <code>R2</code> 收到的下一跳依然是 <code>202.100.1.1</code>。<br/>',
        '    3. <code>R2</code> 查自己内部 OSPF 路由表：“根本不知道 <code>202.100.1.1</code> 在哪啊！”——于是这条路由虽然收到了，却被标成<strong>不可用（无 <code>&gt;</code> 符号）</strong>，装不进 IP 路由表！<br/>',
        '    <strong>✅ 一行秒解：</strong>在边界 <code>R1</code> 上对着 <code>R2</code> 敲 <span class="term" data-term="bgp-next-hop-local">next-hop-local</span>，把下一跳改成 <code>R1</code> 自己，<code>R2</code> 瞬间就能找到路！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：建立 IBGP 邻居并修复下一跳黑洞</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[R1]</code> → <code>[R1-bgp]</code>（BGP 协议视图）</div>',
        '    <pre class="cli-pre">bgp 65001\n router-id 1.1.1.1\n peer 202.100.1.1 as-number 4134\n peer 2.2.2.2 as-number 65001\n peer 2.2.2.2 connect-interface LoopBack0\n peer 2.2.2.2 next-hop-local</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>bgp 65001</code> → 进入本机所属 AS 65001 的 BGP 进程</span>',
        '      <span class="cli-word-chip"><code>peer 202.100.1.1 as-number 4134</code> → 与不同 AS 的运营商建 EBGP 邻居</span>',
        '      <span class="cli-word-chip"><code>connect-interface LoopBack0</code> → 用稳定的环回口源 IP 建立 IBGP 邻居</span>',
        '      <span class="cli-word-chip"><code>next-hop-local</code> → 把外网路由下一跳改成 R1 自己，消灭 R2 黑洞！</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>回 <code>&lt;R1&gt;</code> 敲 <code>display bgp peer</code>，看到状态是 <strong><code>Established</code></strong> 才代表握手成功！删某条邻居用 <code>undo peer x.x.x.x</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么建立 IBGP 邻居时推荐用 <code>LoopBack0</code> 环回口，而不用物理接口 IP？</strong><br/>',
        '  A：假设两台核心路由器之间有两条光纤，如果用其中一根的物理 IP 建邻，那根线一断 BGP 就直接断线！改用 <code>LoopBack0</code> 逻辑口（只要还有任意一条路互通就永远 UP），可靠性飙升——但千万别忘了敲 <code>connect-interface LoopBack0</code>，否则路由器默认还是用物理出接口当源 IP 导致握手失败！</p>',
        '  <p><strong>Q2：用 <code>LoopBack0</code> 建 <strong>EBGP</strong> 邻居时，为什么老是卡在 Active 起不来？</strong><br/>',
        '  A：因为 EBGP 默认 <code>TTL = 1</code>，而从对端物理口转进 <code>LoopBack0</code> 需要多扣 1 跳！只要在两端补上 <code>peer x.x.x.x ebgp-max-hop 2</code> 放宽跳数即可秒起！</p>',
        '  <p><strong>Q3：看到 <code>display bgp routing-table</code> 里一条路由前面只有 <code>*</code> 没有 <code>&gt;</code>，是什么意思？</strong><br/>',
        '  A：<code>*</code> 表示“有效”，<code>&gt;</code> 表示“最优且已获胜”。既没有 <code>*</code> 也没有 <code>&gt;</code>，八成就是 <strong>Next_Hop 不可达</strong>（忘敲 <code>next-hop-local</code> 了）！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>BGP 用 <strong>TCP 179</strong> 在不同 <strong>AS 自治系统</strong>间交换路由结论，支持隔空 <code>LoopBack0</code> 建邻。</li>',
        '    <li><strong>EBGP</strong> 靠 <code>AS_Path</code> 防环（默认 TTL=1）；<strong>IBGP</strong> 靠水平分割防环（不转告其他 IBGP）。</li>',
        '    <li>IBGP 转发外网路由默认不改下一跳，边界必配 <strong><code>next-hop-local</code></strong>，邻居状态见 <strong><code>Established</code></strong> 为成功。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C4-2）：</strong>BGP 邻居握手成功后，怎么指挥全公司优先走电信专线？怎么解决 50 台路由器两两全互联的“1225 条连线爆炸”？马上揭秘 <strong>BGP 五大路径属性与路由反射器 RR</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-4-1-bgp-basics-peers",
      vizIntro: "切换 5 步动态图解：从 AS 自治系统、TCP 179 隔空建邻，一路看懂 EBGP AS_Path 防环、IBGP 水平分割，以及忘敲 next-hop-local 怎么导致黑洞、敲完怎么瞬间变绿！",
      labId: "lab-core-4-1-bgp-basics-peers",
      labIntro: "接手刚搭建的企业 BGP 边界：修好 Loopback 源接口与 EBGP 跳数限制让邻居达到 Established，再补上 next-hop-local 救活内部 R2 的路由黑洞！",
      quizzes: [
        {
          q: "BGP 之所以能够隔空在两台非物理直连的路由器之间建立稳定邻居，是因为它底层依赖哪个传输层协议和端口？",
          options: [
            "UDP 53",
            "TCP 179",
            "UDP 520",
            "IP 协议号 89"
          ],
          answer: 1,
          explain: "BGP 使用可靠的 TCP 179 端口单播建立对等体会话，因此不需要物理直连，只要双方 IP 可达即可建邻。"
        },
        {
          q: "边界路由器 R1 从外部 EBGP 邻居（接口 `202.100.1.1`）学到 `203.0.113.0/24` 后转发给内部 IBGP 邻居 R2。R2 在 BGP 表里能看到该路由，却因下一跳不可达无法装入 IP 路由表。最直接的修复命令是？",
          options: [
            "在 R1 上对 R2 配置 `peer next-hop-local`",
            "在 R2 上开启 `undo bgp`",
            "把 R1 和 R2 的 AS 号改成不一样",
            "把 R1 的接口改为 Access 模式"
          ],
          answer: 0,
          explain: "BGP 向 IBGP 邻居转发 EBGP 路由时默认不修改 `Next_Hop`；在边界 R1 上对 IBGP 邻居配置 `next-hop-local`，把下一跳改为 R1 自身即可解决不可达问题。"
        },
        {
          q: "两台相邻 AS 的路由器（AS 65001 与 AS 65002）使用各自稳定的 `LoopBack0` 地址建立 EBGP 邻居，路由已通但邻居始终无法达到 `Established`。最可能漏配了什么？",
          options: [
            "`isis enable 1`",
            "`connect-interface LoopBack0` 或 `ebgp-max-hop 2`",
            "`port trunk allow-pass vlan all`",
            "`default-route-advertise`"
          ],
          answer: 1,
          explain: "用环回口建 EBGP 邻居有两大必配项：① `connect-interface LoopBack0` 指定源地址；② EBGP 默认 TTL=1，必须补 `ebgp-max-hop 2`（及以上）放宽跳数限制。"
        },
        {
          q: "为了防止 AS 内部出现路由环路，IBGP 协议默认遵循的「水平分割」规则是指？",
          options: [
            "从 EBGP 邻居学来的路由绝不发给 IBGP 邻居",
            "从一台 IBGP 邻居学来的路由，绝不再转告给另一台 IBGP 邻居",
            "所有 BGP 路由每经过一台路由器就把 TTL 减 1",
            "只要看到 `AS_Path` 为空就立刻丢弃"
          ],
          answer: 1,
          explain: "IBGP 水平分割铁律：从某台 IBGP 对等体学到的路由，不会再通告给其他 IBGP 对等体（这也是后续需要 Full-Mesh 或路由反射器 RR 的根本原因）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C4-2：BGP 五大路径属性与路由反射器 RR
     * ====================================================================== */
    {
      id: "core-4-2-bgp-attr-rr",
      order: 13.2,
      code: "C4-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第4章 BGP 核心知识与 EVPN 基础（分值 17%）",
      title: "路径身价贴纸与传声筒 —— PrefVal/Local_Pref/AS_Path/Origin/MED 与路由反射器 RR",
      subtitle: "看懂控制流量的 5 张“身价贴纸”，再用 1 台传声筒 RR 把 1225 条连线骤降到 49 条！",
      oneGoal: "一句话目标：掌握 PrefVal/Local_Pref/AS_Path/Origin/MED 的作用范围与大小优劣，并理解路由反射器 RR 的反射与防环机制。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上节课（C4-1）我们打通了 EBGP 和 IBGP 邻居，还用 <span class="term" data-term="bgp-next-hop-local">next-hop-local</span> 救活了黑洞。现在公司买了电信、联通两条专线，同时收到两份外网路由——<strong>怎么精准指挥公司流量走电信？</strong>还有，如果公司内部有 50 台 BGP 路由器，因为 IBGP 水平分割不互相转告，难道要手工配 1225 对全互联邻居吗？今天一次性解决！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏷️ 一、零前置拆解：5 张决定路由身价的 BGP 路径属性贴纸</h2>',
        '  <p>',
        '    BGP 不会傻乎乎只比哪根网线短，它会给每条路由贴上一串 <span class="term" data-term="bgp-attr">BGP 路径属性</span>。最核心的 5 张贴纸，记住<strong>“管多大范围”</strong>和<strong>“越大好还是越小好”</strong>就行：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>属性名</th><th>默认值</th><th>谁更优？</th><th>传播范围</th><th>大白话用途</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong><code>PrefVal</code></strong><br/>协议首选值</td><td><code>0</code></td><td><strong>越大越优 ↑</strong></td><td>仅本机生效（<strong>绝不外传</strong>）</td><td>华为私有！老板私人偏爱，只改本机出口</td></tr>',
        '      <tr><td><strong><code>Local_Pref</code></strong><br/>本地优先级</td><td><code>100</code></td><td><strong>越大越优 ↑</strong></td><td>仅本 AS 内 IBGP 共享</td><td>指挥<strong>全公司员工</strong>出门优先走哪家专线</td></tr>',
        '      <tr><td><strong><code>AS_Path</code></strong><br/>自治系统路径</td><td>—</td><td><strong>越短越优 ↓</strong></td><td>跨 AS 全球携带</td><td>记录经手了哪些 AS；防环 + 故意重复追加可劝退流量</td></tr>',
        '      <tr><td><strong><span class="term" data-term="bgp-origin">Origin</span></strong><br/>起源类型</td><td>—</td><td><strong><code>i &gt; e &gt; ?</code></strong></td><td>跨 AS 全球携带</td><td><code>network</code> 宣告的（<code>i</code>）比 <code>import-route</code>（<code>?</code>）更靠谱</td></tr>',
        '      <tr><td><strong><span class="term" data-term="bgp-med">MED</span></strong><br/>多出口鉴别器</td><td><code>0</code></td><td><strong>越小越优 ↓</strong></td><td>只传给相邻 AS</td><td>给对面运营商的“回程推荐报价单”（华为用 <code>apply cost</code> 改）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚚 生活类比：公司选快递承运商</div>',
        '    <p><strong>PrefVal</strong> = 分拣员个人偏好（不通知别人）；<strong>Local_Pref</strong> = 全公司统一协议价（只在本公司群发）；<strong>AS_Path</strong> = 要中转几家物流公司（越少越好）；<strong>Origin</strong> = 官网直发(<code>i</code>)还是二手转手(<code>?</code>)；<strong>MED</strong> = 你挂在门口吸引对面送货员进门的运费优惠牌（越低越划算）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📡 二、零跳跃推演：路由反射器（RR）破解 IBGP 连线爆炸</h2>',
        '  <p>',
        '    假设你的 AS 65001 里有 <strong>50 台路由器</strong>，因为 IBGP 水平分割规定“从 IBGP 邻居学来的路由不转给另一个 IBGP 邻居”，传统解法只能两两建邻（Full-Mesh 全互联）：<br/>',
        '    公式计算：<code>50 × (50 - 1) ÷ 2 = 1225 对邻居！</code> 每加一台新设备就要改 50 台配置，运维直接崩溃！',
        '  </p>',
        '  <p>',
        '    于是 <span class="term" data-term="bgp-rr">路由反射器（RR）</span> 登场：挑 1 台核心设备当“传声筒群主（RR）”，其他 49 台当客户机（Client）。瞬间只需 <strong><code>49 条连线</code></strong>！<br/>',
        '    <strong>RR 转发三句口诀（超好记）：</strong><br/>',
        '    • 从 <strong>Client（客户）</strong> 学来的 → 反射给 <strong>所有人</strong>（其他客户 + 非客户 + EBGP）！<br/>',
        '    • 从 <strong>非客户 IBGP</strong> 学来的 → 只反射给 <strong>Client（客户）</strong>！<br/>',
        '    • 从 <strong>EBGP</strong> 学来的 → 发给 <strong>所有人</strong>！',
        '  </p>',
        '  <p><strong>🛡️ 打破了水平分割，不会环路吗？</strong><br/>不会！RR 反射路由时会偷偷盖两个防环印章：① <strong><code>Originator_ID</code></strong>（记录本 AS 最初发源的 Router-ID）；② <strong><code>Cluster_List</code></strong>（记录经手过的 RR 簇编号）。任何路由器一旦在印章里看到自己的名字，立刻丢弃防环！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：把核心 R3 设为 RR 传声筒</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[R3-bgp]</code>（只需在 RR 自己身上敲，客户机零额外配置！）</div>',
        '    <pre class="cli-pre">bgp 65001\n peer 4.4.4.4 reflect-client\n peer 5.5.5.5 reflect-client\n reflector cluster-id 100</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>peer 4.4.4.4 reflect-client</code> → 将 R4 指定为本机的反射客户机</span>',
        '      <span class="cli-word-chip"><code>reflector cluster-id 100</code> → 可选：指定集群 ID（双 RR 备份防环必配相同值）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>取消客户机身份用 <code>undo peer 4.4.4.4 reflect-client</code>。注意：<strong>客户机自己压根不知道 RR 的存在</strong>，不需要敲任何反射命令！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：同样是“越大越优”，<code>PrefVal</code> 和 <code>Local_Pref</code> 到底该用哪个？</strong><br/>',
        '  A：如果只想影响<strong>当前这一台路由器</strong>自己选哪条路，改 <code>PrefVal</code>（简单粗暴不外传）；如果想通知<strong>整个 AS 内所有员工/路由器</strong>统一换出口，必须改 <code>Local_Pref</code>！</p>',
        '  <p><strong>Q2：我在配置 <code>Route-Policy</code> 时找不到修改 <code>MED</code> 的命令，怎么办？</strong><br/>',
        '  A：这是华为设备的命名习惯！在华为命令行里，修改 MED 的命令叫 <strong><code>apply cost &lt;数值&gt;</code></strong>（不是 <code>apply med</code>）。</p>',
        '  <p><strong>Q3：把 <code>R3</code> 设成 RR 后，<code>R4</code> 和 <code>R5</code> 之间还需要再建 IBGP 邻居吗？</strong><br/>',
        '  A：不需要！只要 <code>R4</code> 和 <code>R5</code> 各自和 <code>R3</code> 建好 IBGP 邻居，<code>R3</code> 就会把路由在它俩之间顺畅反射过去！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>出向选路常用 <strong>PrefVal（本机 ↑）/ Local_Pref（全 AS ↑）</strong>；回程诱导常用 <strong>MED（邻国 ↓，华为叫 cost）</strong>。</li>',
        '    <li>路由反射器 <strong>RR</strong> 把 IBGP 全互联从 <code>n(n-1)/2</code> 降到 <code>n-1</code>，且客户机无需任何额外配置。</li>',
        '    <li>RR 靠 <strong><code>Originator_ID</code></strong>（记源头）和 <strong><code>Cluster_List</code></strong>（记簇群）两大属性彻底锁死反射环路。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C4-3）：</strong>如果一条路由同时改了 Local_Pref、AS_Path 和 MED，到底听谁的？我们把华为 <strong>BGP 选路黄金顺序</strong>逐条 PK 推演一遍，还送你一条秒背口诀！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-4-2-bgp-attr-rr",
      vizIntro: "切换 5 步动态图解：认识 5 张 BGP 路径属性贴纸的作用范围，直观对比 6 节点 Full-Mesh 15 条蜘蛛网与路由反射器 RR 只需 5 条线的降维打击，以及两大防环印章！",
      labId: "lab-core-4-2-bgp-attr-rr",
      labIntro: "在 AS 65001 双专线拓扑里动手调优：选对让全公司走电信的出向属性、在核心 R3 开启 RR 消除 R4/R5 黑洞，并下调电信 MED 吸引回程流量！",
      quizzes: [
        {
          q: "某公司 AS 65001 同时接入电信与联通两条专线。管理员希望**全公司所有内部路由器**统一优先选择电信 R1 作为出向出口，应该修改哪个 BGP 属性？",
          options: [
            "将电信 R1 的 `PrefVal` 调高到 200",
            "将电信 R1 入方向的 `Local_Pref` 调高到 200",
            "将电信 R1 的 `MED` 调高到 200",
            "在电信 R1 上配置 `peer reflect-client`"
          ],
          answer: 1,
          explain: "`PrefVal` 仅在本机有效不会传给其他路由器；`Local_Pref` 会在整个 AS 内部 IBGP 之间传播，且越大越优，是控制全公司统一出口的标准属性。"
        },
        {
          q: "一个 AS 内部有 10 台 BGP 路由器，若不部署路由反射器（RR）而采用全互联（Full-Mesh）方案，一共需要建立多少对 IBGP 邻居？",
          options: [
            "9 对",
            "10 对",
            "45 对",
            "90 对"
          ],
          answer: 2,
          explain: "Full-Mesh 全互联邻居对数公式为 `n × (n - 1) / 2`，代入 `n = 10` 得到 `10 × 9 / 2 = 45` 对；改用 RR 后只需 `9` 对。"
        },
        {
          q: "在 BGP 路由反射器（RR）组网中，哪两个可选非过渡属性负责防止反射路由在多个反射器之间陷入无限循环？",
          options: [
            "`PrefVal` 和 `MED`",
            "`Originator_ID` 和 `Cluster_List`",
            "`AS_Path` 和 `Origin`",
            "`ATT` 和 `CSNP`"
          ],
          answer: 1,
          explain: "RR 通过 `Originator_ID`（记录路由在本 AS 的最初发起者）和 `Cluster_List`（记录经过的簇 ID 列表）实现无环反射。"
        },
        {
          q: "以下关于 BGP `Origin` 起源属性的优先级排序（从最优到最次），正确的是哪一项？",
          options: [
            "`? > e > i`",
            "`e > i > ?`",
            "`i > e > ?`",
            "`i > ? > e`"
          ],
          answer: 2,
          explain: "BGP Origin 优先级铁律为 `i`（IGP，`network` 宣告）优于 `e`（EGP）优于 `?`（Incomplete，`import-route` 引入）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C4-3：华为 BGP 选路黄金顺序逐条 PK 推演
     * ====================================================================== */
    {
      id: "core-4-3-bgp-selection",
      order: 13.3,
      code: "C4-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第4章 BGP 核心知识与 EVPN 基础（分值 17%）",
      title: "两条专线打架听谁的？—— 华为 BGP 选路黄金顺序逐条 PK 推演（带口诀与实战）",
      subtitle: "不再死记硬背！用一场 3 条路由的擂台赛，逐关 PK 演完华为 BGP 前 8 条选路铁律",
      oneGoal: "一句话目标：背熟华为 BGP 选路黄金顺序口诀，能面对多条候选路由准确判出唯一胜出者，并理解 `*` 与 `>` 含义。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上节课（C4-2）我们认识了 5 张 BGP 路径属性贴纸（<span class="term" data-term="bgp-attr">PrefVal / Local_Pref / AS_Path / Origin / MED</span>）。可考场和真实生产网里，经常遇到这种让人抓狂的局面：<strong>路线 A 的 AS_Path 更短，路线 B 的 Local_Pref 更高，路线 C 的 MED 更小——到底听谁的？</strong>今天就来办一场“BGP 选路擂台赛”！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🥊 一、零前置前提：先过“入场安检门”（Next_Hop 必须可达！）</h2>',
        '  <p>',
        '    任何路由想上擂台 PK，<strong>第 0 关</strong>必须先检查它的 <code>Next_Hop</code>（下一跳）能不能走通！如果下一跳不可达，就算它的 <code>Local_Pref</code> 填了 <code>9999</code>，也会被直接拦在门外（只有看到 <strong><code>*</code> 有效标记</strong> 才算拿到参赛证；PK 冠军则会额外获得 <strong><code>&gt;</code> 最优标记</strong>并写入 IP 路由表）。',
        '  </p>',
        '  <p>通过安检后，严格按下面这张 <span class="term" data-term="bgp-selection">华为 BGP 选路黄金顺序</span> <strong>从第 1 关往下比，哪一关分出胜负立刻拍板，后面的全都不再看了！</strong></p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>关卡</th><th>比拼项（华为口径）</th><th>赢家规则</th><th>秒记口诀</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>第 1 关</strong></td><td><code>PrefVal</code>（协议首选值）</td><td><strong>越大越优 ↑</strong>（默认 0）</td><td><strong>偏</strong>（本机偏好）</td></tr>',
        '      <tr><td><strong>第 2 关</strong></td><td><code>Local_Pref</code>（本地优先级）</td><td><strong>越大越优 ↑</strong>（默认 100）</td><td><strong>本</strong>（本地优先）</td></tr>',
        '      <tr><td><strong>第 3 关</strong></td><td>本地起源路由</td><td>聚合 &gt; <code>network</code> &gt; <code>import</code> &gt; 邻居学来</td><td><strong>手</strong>（手工自家产）</td></tr>',
        '      <tr><td><strong>第 4 关</strong></td><td><code>AS_Path</code>（经手 AS 数）</td><td><strong>越短越优 ↓</strong></td><td><strong>路</strong>（路径越短）</td></tr>',
        '      <tr><td><strong>第 5 关</strong></td><td><code>Origin</code>（起源类型）</td><td><code>i</code> &gt; <code>e</code> &gt; <code>?</code></td><td><strong>起</strong>（起源可信度）</td></tr>',
        '      <tr><td><strong>第 6 关</strong></td><td><code>MED</code>（多出口鉴别器）</td><td><strong>越小越优 ↓</strong>（默认 0，默认仅同邻 AS 比）</td><td><strong>中</strong>（中间报价低）</td></tr>',
        '      <tr><td><strong>第 7 关</strong></td><td>邻居类型</td><td><strong>EBGP &gt; IBGP</strong></td><td><strong>外</strong>（外部直连优）</td></tr>',
        '      <tr><td><strong>第 8 关</strong></td><td>到 <code>Next_Hop</code> 的 IGP 开销</td><td><strong>越小越优 ↓</strong></td><td><strong>近</strong>（走最近出口）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🎵 考场秒背口诀：「偏 · 本 · 手 · 路 · 起 · 中 · 外 · 近」</div>',
        '    <p>把每关首字连起来念两遍：<strong>「偏本手路，起中外近」</strong>！<br/>顺便记住一个彩蛋：<strong>如果第 8 关还打平</strong>，如果配了 <code>maximum load-balancing</code> 就会一起负载分担；否则继续比 <code>Cluster_List</code> 最短、<code>Router-ID</code> 最小、<code>Peer IP</code> 最小，<strong>保证 100% 能决出唯一冠军！</strong></p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧮 二、零跳跃推演：3 条候选路由真实 PK 算题现场！</h2>',
        '  <p>路由器 <code>R3</code> 收到 3 条去往 <code>203.0.113.0/24</code> 的有效路由，属性如下：</p>',
        '  <ul>',
        '    <li><strong>路线 A：</strong><code>PrefVal=0</code> · <code>LP=100</code> · <code>AS_Path: 4134</code> (长度 1) · <code>Origin: ?</code> · <code>MED=500</code></li>',
        '    <li><strong>路线 B：</strong><code>PrefVal=0</code> · <code>LP=200</code> · <code>AS_Path: 4837 999 888</code> (长度 3) · <code>Origin: ?</code> · <code>MED=900</code></li>',
        '    <li><strong>路线 C：</strong><code>PrefVal=50</code> · <code>LP=50</code> · <code>AS_Path: 4134 222 333 444</code> (长度 4) · <code>Origin: ?</code> · <code>MED=999</code></li>',
        '  </ul>',
        '  <p><strong>跟着裁判一关一关判：</strong></p>',
        '  <p>',
        '    • <strong>比第 1 关（<code>PrefVal</code> 越大越优）：</strong>路线 A 是 <code>0</code>，路线 B 是 <code>0</code>，<strong>路线 C 是 <code>50</code>！</strong><br/>',
        '    • <strong>比赛瞬间结束！🏆 路线 C 直接夺冠！</strong>哪怕路线 C 的 <code>LP</code> 最低、<code>AS_Path</code> 最长、<code>MED</code> 最大，也完全不看后面了！<br/>',
        '    • <em>追问：如果把路线 C 的 <code>PrefVal</code> 也改回 <code>0</code> 呢？</em>第 1 关三人打平 → 进第 2 关比 <code>Local_Pref</code>（越大越优）：<strong>路线 B（<code>200</code>）</strong>瞬间碾压 A（<code>100</code>）和 C（<code>50</code>）夺冠！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：看懂 BGP 选路结果与开启负载分担</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>&lt;R3&gt;</code>（查表） / <code>[R3-bgp]</code>（可选：配等价负载分担）</div>',
        '    <pre class="cli-pre">display bgp routing-table 203.0.113.0\n# 如需多条等价专线同时干活（前 8 关全打平）：\nmaximum load-balancing 2</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>display bgp routing-table</code> → 查看所有候选路由及 <code>*</code>（有效）<code>&gt;</code>（最优）标记</span>',
        '      <span class="cli-word-chip"><code>maximum load-balancing 2</code> → 允许前 8 关打平的 2 条路同时转发分担流量</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>取消负载分担敲 <code>undo maximum load-balancing</code>。如果某条路由明明属性最强却没出现 <code>&gt;</code>，先检查它前面有没有 <code>*</code>（Next_Hop 可不可达）！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 BGP 选路默认只留 1 条最优路，不像 OSPF 那样自动两条路一起跑？</strong><br/>',
        '  A：因为跨运营商路由的属性很少刚好完全一样，默认保守地只装 1 条唯一冠军进路由表；如果确实有两条同等级专线，手工加一句 <code>maximum load-balancing 2</code> 就能让它们一起干活！</p>',
        '  <p><strong>Q2：在比较第 6 关 <code>MED</code> 时，有什么容易踩的考场陷阱？</strong><br/>',
        '  A：默认情况下，BGP <strong>只比较来自同一个相邻 AS 的路由之间的 MED</strong>！如果两条路分别来自电信（AS 4134）和联通（AS 4837），默认直接跳过 MED 比第 7 关（除非额外配了 <code>compare-different-as-med</code>）。</p>',
        '  <p><strong>Q3：如果我把 <code>AS_Path</code> 长度弄成最短，能不能压过别人调高的 <code>Local_Pref</code>？</strong><br/>',
        '  A：<strong>绝不可能！</strong><code>Local_Pref</code> 在第 2 关，<code>AS_Path</code> 在第 4 关。只要第 2 关分出了高下，裁判根本不会往下翻到第 4 关！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>第 0 关铁律：<strong>Next_Hop 必须可达</strong>（有 <code>*</code>），否则属性再强也无缘选路（拿不到 <code>&gt;</code>）。</li>',
        '    <li>牢记口诀：<strong>偏(PrefVal ↑) · 本(LP ↑) · 手(本地起源) · 路(AS_Path ↓) · 起(i&gt;e&gt;?) · 中(MED ↓) · 外(EBGP&gt;IBGP) · 近(IGP ↓)</strong>。</li>',
        '    <li>逐关淘汰、<strong>先分胜负即拍板</strong>；默认只选 1 条最优路进表，多条并行需配 <code>maximum load-balancing</code>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C4-4）：</strong>BGP 学会了管全球 IPv4 互联网，可现代云数据中心里几万台虚拟机要跨服务器迁移怎么办？看 <strong>MP-BGP 与 BGP EVPN</strong> 如何一统江湖！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-4-3-bgp-selection",
      vizIntro: "切换 5 步动态图解：跟着裁判一关一关演练「偏·本·手·路·起·中·外·近」，亲眼看路线 A/B/C 怎么在擂台上被逐一淘汰、决出唯一冠军 `>`！",
      labId: "lab-core-4-3-bgp-selection",
      labIntro: "互动 BGP 选路擂台裁判器！亲手拨动路线 A 和路线 B 的 PrefVal / Local_Pref / AS_Path / MED，完成 3 个指定夺冠挑战，彻底吃透黄金顺序！",
      quizzes: [
        {
          q: "路由器同时收到两条去往同一网段的有效 BGP 路由：路线 A（`PrefVal=0, Local_Pref=100, AS_Path 长度 1, MED=10`）和路线 B（`PrefVal=0, Local_Pref=150, AS_Path 长度 4, MED=500`）。最终谁会成为最优路由（`>`）？",
          options: [
            "路线 A，因为它的 `AS_Path` 明显更短",
            "路线 B，因为 `Local_Pref` 优先级高于 `AS_Path` 和 `MED`，且数值越大越优",
            "路线 A，因为它的 `MED` 远小于路线 B",
            "两条平局，默认自动进行负载分担"
          ],
          answer: 1,
          explain: "选路顺序是 `PrefVal → Local_Pref → 本地起源 → AS_Path → Origin → MED`。第一关 PrefVal 都是 0 打平；第二关 `Local_Pref` 路线 B（150）大于路线 A（100），直接拍板选 B！"
        },
        {
          q: "在 `display bgp routing-table` 的输出中，如果某条路由的 `Local_Pref` 为 `500`（全场最高），但左侧**既没有 `*` 也没有 `>` 标记**，最可能的原因是？",
          options: [
            "这条路由的 `Next_Hop` 下一跳不可达，未通过选路前提检查",
            "`Local_Pref` 最高不能超过 `100`",
            "该路由是通过 `network` 宣告产生的",
            "路由器开启了 `maximum load-balancing`"
          ],
          answer: 0,
          explain: "BGP 选路第 0 关就是检查 `Next_Hop` 是否可达；若不可达则不标 `*`，直接丧失参与选路 PK 的资格。"
        },
        {
          q: "当两条有效路由在前 5 关（`PrefVal`、`Local_Pref`、本地起源、`AS_Path`、`Origin`）全部打平，且它们来自同一个相邻 AS 时，第 6 关会比较哪一个属性？",
          options: [
            "比较 `Router-ID` 谁更大",
            "比较 `MED` 谁更小",
            "比较 `Cluster_List` 谁更长",
            "比较接口 MAC 地址谁更大"
          ],
          answer: 1,
          explain: "口诀「偏 · 本 · 手 · 路 · 起 · 中」：第 6 关是比较 `MED`（越小越优），且默认仅在来自同一个相邻 AS 的路由之间比较。"
        },
        {
          q: "某路由器的两份 BGP 候选路由在前 8 关完全打平（一直到 IGP 开销都相等），管理员希望这两条等价链路同时转发业务流量，应该执行哪条命令？",
          options: [
            "`peer next-hop-local`",
            "`maximum load-balancing 2`",
            "`isis dis-priority 100`",
            "`compare-different-as-med`"
          ],
          answer: 1,
          explain: "BGP 默认只选出 1 条最优路径下发路由表；只有配置 `maximum load-balancing` 后，才能将满足条件的等价路由同时用于负载分担。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C4-4：MP-BGP 多协议扩展与 BGP EVPN 典型路由入门
     * ====================================================================== */
    {
      id: "core-4-4-mpbgp-evpn",
      order: 13.4,
      code: "C4-4",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第4章 BGP 核心知识与 EVPN 基础（分值 17%）",
      title: "现代云数据中心总控 —— MP-BGP 多协议扩展与 BGP EVPN 典型路由入门",
      subtitle: "老版 BGP 只能运 IPv4？看 MP-BGP 怎么换车厢拉 IPv6/VPN/EVPN，帮云机房告别广播风暴！",
      oneGoal: "一句话目标：理解 MP-BGP 的地址族扩展原理，分清 BGP EVPN 里最常用的 Type-2 / Type-3 / Type-5 三类路由分别管什么。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>前三节课我们把传统 BGP（BGP-4）的建邻、属性、RR 反射器和选路规则全部通关了！但老版 BGP-4 有个大局限：<strong>它当年出生时，世界上只有 IPv4 一种地址。</strong>如今的云数据中心既有 IPv6、又有多租户专线，还要管理几万台随时搬家的虚拟机——今天就看看 <span class="term" data-term="mp-bgp-evpn">MP-BGP 与 BGP EVPN</span> 是怎么升级成“全能总控”的！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚆 一、零前置拆解：MP-BGP 模块化集装箱列车</h2>',
        '  <p>',
        '    为了不用给 IPv6、MPLS 专线、云数据中心各自发明一套新路由协议，工程师给老版 BGP 装上了两个万能扩展字段：<code>MP_REACH_NLRI</code>（宣告新类型路由可达）和 <code>MP_UNREACH_NLRI</code>（撤销路由）。升级后的版本叫 <span class="term" data-term="mp-bgp-evpn">MP-BGP（多协议 BGP）</span>！',
        '  </p>',
        '  <p>它的设计极其优雅：<strong>底下的 TCP 179 邻居只需要建一次</strong>，然后在上面按需挂接不同的「<strong>地址族（Address-Family）</strong>」车厢：</p>',
        '  <ul>',
        '    <li><code>ipv4-family unicast</code>：传统的 IPv4 公网路由车厢</li>',
        '    <li><code>ipv6-family unicast</code>：IPv6 双栈路由车厢（HCIP-Adv 叫 BGP4+）</li>',
        '    <li><code>ipv4-family vpnv4</code>：运营商政企 MPLS VPN 专网车厢（HCIP-Adv 第 5 章细讲）</li>',
        '    <li><strong><code>l2vpn-family evpn</code>：现代云数据中心 VXLAN 的总控车厢！</strong></li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚂 生活类比：专用货车 vs 集装箱高铁</div>',
        '    <p>老版 BGP-4 像只拉煤炭（IPv4）的老式货车；MP-BGP 则是铺好了铁轨（TCP 179）的<strong>集装箱高铁</strong>，换一节车厢（<code>address-family</code>）就能拉冷链、拉包裹、拉虚拟机身份证清单（EVPN）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>☁️ 二、零跳跃推演：为什么云机房需要 BGP EVPN？（三大典型路由）</h2>',
        '  <p>',
        '    想象一个有 1 万台服务器的云机房：VM-A（虚拟电脑 A）原本住在 1 号机柜，突然热迁移搬去了 8 号机柜。如果还用传统二层交换机靠“全网发广播泛洪”去盲找它的 MAC 地址，整个机房会被广播风暴瞬间淹没！<br/>',
        '    用 <strong>BGP EVPN 当控制平面总控</strong>后，1 号/8 号机柜的叶交换机（Leaf，也叫隧道端点 VTEP）不再乱广播，而是像发微信一样通过 BGP 直接精准同步 <span class="term" data-term="evpn-routes">BGP EVPN 典型路由</span>！入门阶段牢记这 3 类就够通杀 HCIP-Core：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>路由类型</th><th>大白话名字</th><th>里面装着什么信息？</th><th>解决什么实际问题？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>Type-2</strong><br/>MAC/IP Route</td><td>🪪 虚拟机身份证</td><td>VM 的 MAC 地址 + IP 地址 + 所在叶交换机</td><td><strong>精准同步主机位置</strong>，直接消灭二层 ARP 盲猜广播风暴！</td></tr>',
        '      <tr><td><strong>Type-3</strong><br/>IMET Route</td><td>📢 隧道群点名册</td><td>本台 VTEP 叶交换机的隧道 IP + 业务编号</td><td><strong>自动发现有哪些队友交换机</strong>，免手工一条条建 VXLAN 隧道</td></tr>',
        '      <tr><td><strong>Type-5</strong><br/>IP Prefix Route</td><td>🗺️ 网段指路牌</td><td>外部网段前缀（如 <code>10.20.0.0/24</code>）</td><td><strong>打通跨网段三层通信</strong>，把数据中心外部/分支路由带进来</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>💡 记忆口诀：</strong><strong>2 传主机（MAC/IP），3 建邻居（自动发现 VTEP），5 传网段（IP 前缀）！</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：在华为设备上开启 MP-BGP EVPN 地址族</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[Leaf-1-bgp]</code> → <code>[Leaf-1-bgp-af-evpn]</code></div>',
        '    <pre class="cli-pre">bgp 65001\n peer 10.0.0.2 as-number 65001\n l2vpn-family evpn\n  peer 10.0.0.2 enable\n  peer 10.0.0.2 advertise irb</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>l2vpn-family evpn</code> → 进入 EVPN 控制平面车厢（地址族视图）</span>',
        '      <span class="cli-word-chip"><code>peer 10.0.0.2 enable</code> → 激活该邻居传递 EVPN 路由的能力</span>',
        '      <span class="cli-word-chip"><code>advertise irb</code> → 把主机 MAC+IP（Type-2 IRB）信息一并通告出去</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>查 EVPN 邻居状态用 <code>display bgp evpn peer</code>，查收到的 Type-2/3/5 路由表用 <code>display bgp evpn all routing-table</code>；关闭某邻居只需 <code>undo peer 10.0.0.2 enable</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：EVPN 和传统的 BGP 是两套完全不同的软件吗？</strong><br/>',
        '  A：不是！它就是你刚才学的同一套 <strong>BGP（TCP 179）</strong>，只是开启了 <code>l2vpn-family evpn</code> 这个新地址族车厢，连我们学过的<strong>路由反射器 RR</strong> 都可以原样照搬过来给叶交换机反射 EVPN 路由！</p>',
        '  <p><strong>Q2：既然有了 Type-2（MAC/IP 路由），为什么还需要 Type-5（IP Prefix 路由）？</strong><br/>',
        '  A：Type-2 是给机房里单台具体虚拟机发的“点对点门牌”（/32 或 MAC）；如果外部办公网有几百个网段要连进云机房，用 Type-5 直接传一条汇总前缀（如 <code>10.50.0.0/16</code>）更省内存、更清爽！</p>',
        '  <p><strong>Q3：考试里会让我背 EVPN Type-1 ~ Type-5 所有字节结构吗？</strong><br/>',
        '  A：HCIP-Core 阶段<strong>不会</strong>！只需听懂 MP-BGP 扩展原理，准确分清 <strong>Type-2（MAC/IP）、Type-3（自动建隧道/BUM）、Type-5（IP 前缀）</strong> 各自管什么就稳稳拿分！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>MP-BGP</strong> 复用底层 TCP 179 会话，靠 <code>address-family</code> 挂接 IPv4/IPv6/VPNv4/EVPN 多节车厢。</li>',
        '    <li>云数据中心用 <strong>BGP EVPN</strong> 做控制平面，精准同步主机位置，告别二层广播风暴。</li>',
        '    <li>牢记三类核心路由：<strong>Type-2 传 MAC/IP</strong>、<strong>Type-3 自动发现 VTEP 建隧道</strong>、<strong>Type-5 传 IP 前缀网段</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（WP-07 · 第 5 章）：</strong>恭喜通关 <strong>HCIP-Core 第 3/4 章（IS-IS + BGP 全家桶）</strong>！下一站我们学习<strong>精准操控流量路径的手术刀</strong>——<code>IP-Prefix</code> 前缀列表、<code>Route-Policy</code> 双点双向防环与 <code>PBR / MQC</code> 策略路由！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-4-4-mpbgp-evpn",
      vizIntro: "切换 5 步动态图解：从老版 BGP-4 的 IPv4 局限，到 MP-BGP 集装箱高铁的多地址族车厢，再看 EVPN Type-2 / Type-3 / Type-5 如何联手管理现代云数据中心！",
      labId: "lab-core-4-4-mpbgp-evpn",
      labIntro: "化身云数据中心网络工程师：激活 BGP EVPN 地址族车厢，并把 3 个真实云机房需求精准配对给 Type-2 / Type-3 / Type-5 路由类型！",
      quizzes: [
        {
          q: "相比传统 BGP-4，MP-BGP（多协议 BGP）能够同时传递 IPv6、VPNv4 以及 EVPN 路由的核心设计机制是什么？",
          options: [
            "为每种协议重新发明一套独立于 TCP 的新端口",
            "新增 `MP_REACH_NLRI` / `MP_UNREACH_NLRI` 属性并划分不同 `address-family` 地址族车厢",
            "把所有地址强行转换成 32 位 IPv4 地址",
            "依赖二层以太网广播泛洪"
          ],
          answer: 1,
          explain: "MP-BGP 复用底层 TCP 179 会话，通过多协议扩展属性（`MP_REACH_NLRI` / `MP_UNREACH_NLRI`）和不同 `address-family` 地址族灵活承载多种网络协议路由。"
        },
        {
          q: "在基于 BGP EVPN 的现代云数据中心中，当某台虚拟机从 Leaf-1 迁移到 Leaf-2 后，交换机之间通过哪类 EVPN 路由精准同步该虚拟机的 MAC 与 IP 地址位置？",
          options: [
            "Type-2 路由（MAC/IP Advertisement Route）",
            "Type-3 路由（Inclusive Multicast Ethernet Tag Route）",
            "Type-5 路由（IP Prefix Route）",
            "OSPF 1 类 Router LSA"
          ],
          answer: 0,
          explain: "记住口诀：Type-2 传主机 MAC/IP 位置，Type-3 自动发现 VTEP 隧道端点，Type-5 传 IP 网段前缀。"
        },
        {
          q: "云机房管理员希望新上线的叶交换机（Leaf / VTEP）能够自动互相发现对方并建立转发通道，而不用手工一条条指定对端隧道。这一功能主要依赖哪类 EVPN 路由？",
          options: [
            "Type-2 路由",
            "Type-3 路由",
            "Type-5 路由",
            "ICMP 重定向报文"
          ],
          answer: 1,
          explain: "Type-3 路由（IMET）携带本端 VTEP 的隧道地址与业务标识，用于自动发现同一虚拟网络下的其他 VTEP 端点并建立 BUM 流量转发表。"
        },
        {
          q: "在华为设备上配置 BGP EVPN 时，如果已经配好了 `peer 10.0.0.2 as-number 65001`，还必须在哪个视图下执行 `peer 10.0.0.2 enable` 才能正式传递 EVPN 路由？",
          options: [
            "`[Leaf-1-isis-1]`",
            "`[Leaf-1-bgp-af-evpn]`（通过 `l2vpn-family evpn` 进入）",
            "`[Leaf-1-vlan10]`",
            "`[Leaf-1-acl-basic-2000]`"
          ],
          answer: 1,
          explain: "MP-BGP 必须在对应的地址族视图（此处为 `l2vpn-family evpn`）内显式执行 `peer x.x.x.x enable`，才能激活该邻居交换 EVPN 路由的能力。"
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
