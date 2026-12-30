/* 数通小白成长营 — HCIP-Datacom Advanced V1.0 Batch B (IPv6 动态路由全景、以太网高级技术与接入安全) */
(function () {
  "use strict";

  var GLOSSARY = [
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
    {
      key: "super-vlan-proxy",
      term: "Super-VLAN 与 Proxy ARP",
      aliases: ["Super-VLAN", "Sub-VLAN", "VLAN聚合", "Proxy ARP"],
      full: "VLAN Aggregation (Super-VLAN) & Inter-Sub-VLAN Proxy ARP",
      stage: "HCIP-Adv",
      oneLiner: "为了既隔离部门广播又不浪费大量子网网关/广播 IP，把多个只含物理接口的 **Sub-VLAN**（不许配三层 VLANIF）装进同一个 **Super-VLAN** 里共用 1 个大网关网段；Sub-VLAN 之间默认二层隔离，如需受控互访则在 Super-VLAN 接口开启 **Proxy ARP（代理 ARP）**代为牵线转发！",
      analogy: "就像 5 个创业小团队（Sub-VLAN）各住一间独立隔音包厢，但不再给每个包厢白配一个独立收发室和 2 个浪费的门牌号——大家共用走廊里 1 个总前台（Super-VLAN 网关），跨包厢递文件全让总前台（Proxy ARP）代转！"
    },
    {
      key: "mux-vlan",
      term: "MUX VLAN 精细隔离",
      aliases: ["MUX VLAN", "Principal VLAN", "Group VLAN", "Separate VLAN"],
      full: "Multiplex VLAN（多路复用 VLAN 三层角色隔离）",
      stage: "HCIP-Adv",
      oneLiner: "不用写一堆复杂 ACL 就能搞定企业大厅访客权限！MUX VLAN 规定三种角色：**主 VLAN（Principal，如公共服务器）**谁都能访问；**互通型从 VLAN（Group，如员工组）**组内能互聊且能访主 VLAN；**隔离型从 VLAN（Separate，如访客区）**只能访主 VLAN，**连自己同组邻居之间都不准私聊！**",
      analogy: "就像银行营业厅：大厅中央的取号机/柜台是主 VLAN（谁都能去），穿制服的员工办公室是 Group 组（同事可以商量），而排队客户席是 Separate 隔离组（客户只能找柜台办业务，彼此之间隔板挡住防搭讪偷窥）。"
    },
    {
      key: "dhcp-snooping",
      term: "DHCP Snooping 信任机制",
      aliases: ["DHCP Snooping", "信任口", "非信任口", "私接小路由"],
      full: "DHCP Snooping（DHCP 监听与信任防私接保护）",
      stage: "HCIP-Adv",
      oneLiner: "专治工位员工私接家用无线路由导致的“全楼断网”！开启后交换机把接口分为**信任口（Trusted，只接合法 DHCP 服务器上行口）**与**非信任口（Untrusted，接所有员工电脑）**，直接丢弃来自非信任口的 DHCP Offer 假响应，同时默默记下一张《IP-MAC-端口-VLAN 绑定表》！",
      analogy: "就像校园广播站保安规定：只有校长室那根专线（信任口）喊出的“教室门牌号”才算数；某个学生在座位上偷拿小喇叭喊“我是网关跟我走（非信任口发 Offer）”，保安当场没收喇叭！"
    },
    {
      key: "dai-ipsg",
      term: "DAI 与 IPSG 防伪造铁三角",
      aliases: ["DAI", "IPSG", "绑定表", "接入安全铁三角"],
      full: "Dynamic ARP Inspection & IP Source Guard",
      stage: "HCIP-Adv",
      oneLiner: "拿着 DHCP Snooping 生成的那张权威绑定表继续升级：<strong>DAI（动态 ARP 检测）</strong>核验 ARP 报文防止黑客“中间人 ARP 欺骗劫持”；<strong>IPSG（IP 源防卫）</strong>逐包检查 IP/MAC/端口/VLAN 是否与绑定表吻合，彻底堵死员工私自乱改固定 IP 盗用别人地址！",
      analogy: "DHCP Snooping 负责建立「全楼住户实名花名册」，DAI 负责在门口核对“有没有人冒充邻居骗取快递”，IPSG 则是每发一封信都核对寄件人指纹与房号完全一致——合称接入层安全铁三角！"
    },
    {
      key: "mac-flapping",
      term: "端口安全与 MAC 地址漂移",
      aliases: ["Port Security", "端口安全", "MAC漂移", "MAC Flapping"],
      full: "Port Security & MAC Address Flapping Detection",
      stage: "HCIP-Adv",
      oneLiner: "<strong>端口安全</strong>限制单个工位网口最多学习几个合法 MAC（如只准插 1 台电脑，再接集线器直接告警或关闭）；<strong>MAC 地址漂移检测</strong>则专门盯防“同一个 MAC 在几秒内一会儿出现在 1 号口、一会儿跳到 2 号口”，第一时间揪出二层环路或伪造攻击！",
      analogy: "就像工位门禁规定“1 号工位只绑 1 张工牌（端口安全）”，如果系统突然发现张三的工牌 1 秒钟内在 1 楼东口和 3 楼西口疯狂闪现（MAC 漂移），警报立刻拉响查是不是有人接错线成环路了！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-ipv6-routing",
      order: 23,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 22 分钟",
      sourceRef: "HCIP-Datacom-Advanced Routing & Switching Technology V1.0 · 第3章 IPv6 路由全景（分值 20%）",
      title: "双栈时代必修大课 —— OSPFv3 彻底重构、IS-IS(IPv6) 多拓扑与 BGP4+ 跨网",
      subtitle: "高阶考试占比并列第一（20%）！一次打通面向 128 位 IPv6 的三大主流动态路由协议核心原理",
      oneGoal: "一句话目标：吃透 OSPFv3 新增 8/9 类 LSA 实现“拓扑与前缀解耦”的妙处，分清 IS-IS(IPv6) 多拓扑与 BGP4+ 两大核心属性。",
      learnHtml: `
        <div class="story-block">
          <h2>🧩 一、OSPFv3 核心重构：把“路网骨架”和“IPv6 门牌”彻底拆开！</h2>
          <p>
            老版 OSPFv2 只能跑 32 位 IPv4，最烦人的设计缺陷就是把“路由器连线拓扑”和“接口 IP 网段”焊死在 1 类、2 类 LSA 里——只要改个接口子网，全区域路由器都得重算一遍 SPF 树！
          </p>
          <p>
            华为现代双栈考试重点考察的 <span class="term" data-term="ospfv3">OSPFv3</span> 来了一次优雅彻底的重构：邻居之间<strong>直接靠每个接口自带的链路本地地址（<code>FE80::</code>）建立邻接</strong>（哪怕没配全局 IPv6 地址也能先建邻！），并且新增了两张专用 <span class="term" data-term="ospfv3-lsa89">8 类与 9 类 LSA</span> 纸条，把拓扑与前缀彻底解耦：
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>OSPFv3 LSA 类型</th>
                <th>传播范围</th>
                <th>大白话装什么内容</th>
                <th>相比 OSPFv2 变化</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1 类 Router / 2 类 Network</td>
                <td>本区域内</td>
                <td><strong>纯拓扑骨架！</strong>只写谁连着谁、开销多大，不再塞 IPv6 地址</td>
                <td>彻底瘦身，换 IP 不再重算拓扑</td>
              </tr>
              <tr>
                <td><strong>8 类 Link-LSA（新增）</strong></td>
                <td><strong>仅当前单条链路</strong></td>
                <td>告诉直连邻居我的 <code>FE80::</code> 下一跳地址 + 本接口前缀</td>
                <td>仅限本地网线内，绝不跨路由器泛洪</td>
              </tr>
              <tr>
                <td><strong>9 类 Intra-Area-Prefix-LSA（新增）</strong></td>
                <td>本区域内</td>
                <td>把挂在每台路由器/网段上的 <strong>IPv6 业务前缀</strong>通告给全区</td>
                <td>以后改 IPv6 前缀只发 9 类，省 CPU!</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🗺️ 小提醒：OSPFv3 还是借用 32 位 IPv4 格式的 Router-ID！</div>
            <p>很多新手以为配 OSPFv3 就不需要 <code>router-id</code> 了——大错特错！如果设备没配任何 IPv4 地址，OSPFv3 进程根本起不来，必须手工敲一条如 <code>router-id 1.1.1.1</code>（纯 32 位数字标识符，不要求真能 Ping 通）。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🚄 二、IS-IS（IPv6）：加挂两个 TLV 积木 + 多拓扑（MT）防断链坑</h2>
          <p>
            对比 OSPFv3 几乎重写了整套协议，运营商用 <span class="term" data-term="isis">IS-IS</span> 拥抱 IPv6 就轻松太多了——因为 IS-IS 报文天生是积木式 TLV 结构，直接加两块新积木（<code>TLV 232</code> 接口 IPv6 地址、<code>TLV 236</code> IPv6 路由可达性）就能在同一个进程里同时跑 IPv4 和 IPv6 双栈！
          </p>
          <p>
            但双栈实战里有个隐蔽坑：如果全网 4 条链路里有一条<strong>只开了 IPv4、忘了开 IPv6</strong>，默认共享同一张 SPF 拓扑树时，IPv6 数据包一旦被算进那条链路就会直接变黑洞丢包！解决办法就是开启 <span class="term" data-term="isis-ipv6-mt">IS-IS(IPv6) 多拓扑（MT）</span>，让 IPv4 和 IPv6 各自维护独立的一张计算拓扑树，互不拖累！
          </p>
        </div>

        <div class="story-block">
          <h2>🌍 三、BGP4+ 跨自治系统传递 IPv6 路由：新货柜 MP_REACH_NLRI</h2>
          <p>
            内部靠 OSPFv3 / IS-IS(IPv6) 跑通了，跨运营商或云数据中心边界照样要请出 <span class="term" data-term="bgp">BGP</span> 的 IPv6 升级版——<span class="term" data-term="bgp4-plus">BGP4+</span>！记住两个高阶高频考点：
          </p>
          <p>
            1. <strong>两个新核心属性：</strong><code>MP_REACH_NLRI</code>（用来通告可达的 IPv6 前缀与 IPv6 下一跳）和 <code>MP_UNREACH_NLRI</code>（用来撤销断掉的 IPv6 路由）。<br/>
            2. <strong>配置避坑：</strong>华为设备上敲完 <code>peer ... enable</code> 建立邻居后，<strong>必须进入 <code>ipv6-family unicast</code> 地址族视图</strong>下再激活邻居（<code>peer ... enable</code>），否则 BGP 邻居虽然显示 Established，却一条 IPv6 路由也传不过去！
          </p>
        </div>

        <div class="story-block">
          <h2>📊 四、三大 IPv6 动态路由协议一表通关</h2>
          <table class="compare-table">
            <thead>
              <tr>
                <th>协议</th>
                <th>邻居/报活地址</th>
                <th>IPv6 扩展核心绝招</th>
                <th>典型适用场景</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="term" data-term="ospfv3">OSPFv3</span></td>
                <td>组播 <code>FF02::5 / FF02::6</code> + <code>FE80::</code></td>
                <td>1/2 类只管拓扑 + <strong>8/9 类管前缀</strong>（解耦）</td>
                <td>大型企业园区 IPv6 内网</td>
              </tr>
              <tr>
                <td><span class="term" data-term="isis-ipv6-mt">IS-IS(IPv6)</span></td>
                <td>二层链路层组播</td>
                <td>新增 TLV 232/236 + <strong>多拓扑 MT</strong></td>
                <td>电信运营商骨干网 / 双栈承载网</td>
              </tr>
              <tr>
                <td><span class="term" data-term="bgp4-plus">BGP4+</span></td>
                <td>TCP 179（支持 v4/v6 建邻）</td>
                <td><strong>MP_REACH_NLRI</strong> / <code>ipv6-family</code></td>
                <td>跨 AS 互联网 / 大型数据中心边界</td>
              </tr>
            </tbody>
          </table>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong><span class="term" data-term="ospfv3">OSPFv3</span> 必配 32 位 <code>router-id</code>，靠 <code>8 类(链路)+9 类(区内前缀)</code> 实现改 IP 不重算拓扑；<span class="term" data-term="isis-ipv6-mt">IS-IS 双栈</span>防黑洞必开 <strong>MT 多拓扑</strong>；<span class="term" data-term="bgp4-plus">BGP4+</span> 靠 <code>MP_REACH_NLRI</code> 传路，别忘在 <code>ipv6-family</code> 下激活邻居！
          </div>
        </div>

        <div class="story-block">
          <h2>🧭 五、官方 V1.0 必补考点：IPv6 静态路由（<code>ipv6 route-static</code>）</h2>
          <p>
            在分支出口或实验排查中，手工写 IPv6 静态路由依然是最常用基本功：命令格式为 <code>ipv6 route-static &lt;目的前缀&gt; &lt;前缀长度&gt; { &lt;下一跳 IPv6&gt; | &lt;出接口&gt; }</code>，例如缺省路由写成 <code>ipv6 route-static :: 0 2001:DB8::1</code>。
          </p>
          <p>
            <strong>实战高频避坑：</strong>如果下一跳填的是对方的 <strong>链路本地地址（<code>FE80::</code> 开头）</strong>，因为每个接口都会复用同一个 <code>FE80::</code> 网段，路由器光看地址根本不知道该从哪个口发出去——所以<strong>必须同时指定本地出接口</strong>（如 <code>ipv6 route-static 2001:DB8:2:: 64 GE0/0/1 FE80::2</code>），否则配置会直接报错或无法生效！
          </p>
        </div>
      `,
      vizId: "viz-ospfv3-lsa-bgp4p",
      vizIntro: "切换 5 步动态图解：对比 OSPFv3 换 IPv6 前缀时为什么不用重算 SPF 拓扑树、看懂 IS-IS 多拓扑如何避开纯 IPv4 链路黑洞，以及 BGP4+ 的 MP_REACH_NLRI 封装！",
      labId: "lab-dualstack-routing",
      labIntro: "在双栈骨干网中排掉 3 个最常见的 HCIP-Adv 实战大坑：给纯 IPv6 设备补齐 OSPFv3 Router-ID、打开 IS-IS 多拓扑救活断流，并在 BGP4+ ipv6-family 下激活邻居！",
      quizzes: [
        {
          q: "1. 在 OSPFv3 中，新增的 **8 类 Link-LSA** 和 **9 类 Intra-Area-Prefix-LSA** 各自主要承担什么职责？",
          options: [
            "8 类用于传递外部 BGP 路由；9 类用于传递默认路由",
            "8 类仅在当前单条链路内通告 `FE80::` 地址与接口前缀；9 类在区域内通告 IPv6 业务前缀，从而实现拓扑与地址解耦",
            "8 类和 9 类都会被泛洪到整个互联网所有 AS",
            "它们是用来取代 `router-id` 的"
          ],
          answer: 1,
          explain: "OSPFv3 精妙之处在于 1/2 类 LSA 只描述拓扑骨架，8 类仅限本链路（Link-Local 与接口前缀），9 类在本区域内通告业务前缀，改前缀不再触发全区重算 SPF。"
        },
        {
          q: "2. 某双栈网络运行 IS-IS 时，4 条链路中有 1 条链路临时只配置了 IPv4 而未启用 IPv6，导致部分 IPv6 业务被算进该链路后丢包。最优雅的解决办法是？",
          options: [
            "把全网 IPv4 业务全部关停",
            "在 IS-IS 中开启 `IPv6 多拓扑（MT，Multi-Topology）`，让 IPv4 与 IPv6 各自独立计算无环拓扑",
            "把接口 `MTU` 调小到 1280",
            "删除所有 `TLV 236` 报文"
          ],
          answer: 1,
          explain: "开启多拓扑（MT）后，IS-IS 会为 IPv4 和 IPv6 维护独立的 SPF 树，IPv6 自动绕开未启用 IPv6 的纯 IPv4 链路，彻底消除双栈黑洞。"
        },
        {
          q: "3. 工程师在一台纯 IPv6 路由器（没有任何 IPv4 接口地址）上开启 OSPFv3 进程时，系统提示无法启动。最直接的原因和修复方式是？",
          options: [
            "OSPFv3 不支持纯 IPv6 接口",
            "OSPFv3 依然强制需要一个 32 位点分十进制格式的 `router-id`（如手工配 `router-id 1.1.1.1`）",
            "必须先开启 `NAT Server`",
            "必须把端口改成 `Access VLAN`"
          ],
          answer: 1,
          explain: "OSPFv3 仍使用 32 位 ID 标识每台路由器；设备若无 IPv4 地址可自动选举，就必须手工指定一个 32 位 `router-id`。"
        },
        {
          q: "4. BGP4+ 在跨自治系统发布和撤销 IPv6 可达路由时，分别依赖哪两个多协议扩展属性？",
          options: [
            "`PrefVal` 和 `Local_Pref`",
            "`MP_REACH_NLRI`（发布可达路由）与 `MP_UNREACH_NLRI`（撤销路由）",
            "`AS_Path` 和 `MED`",
            "`Originator_ID` 和 `Cluster_List`"
          ],
          answer: 1,
          explain: "BGP4+ 通过 `MP_REACH_NLRI` 携带 IPv6 地址族、IPv6 下一跳与前缀进行通告，通过 `MP_UNREACH_NLRI` 撤销失效 IPv6 路由。"
        }
      ],
      bossChallenge: null
    },
    {
      id: "hcip-eth-adv",
      order: 24,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom-Advanced Routing & Switching Technology V1.0 · 第4章 以太网高级技术与接入层安全（分值 10%）",
      title: "把接入层交换机武装到牙齿 —— Super-VLAN、MUX VLAN、QinQ 与安全铁三角",
      subtitle: "省 IP、管访客、跨城透传双层标签，再用 DHCP Snooping + DAI + IPSG 彻底封杀私接小路由！",
      oneGoal: "一句话目标：分清 Super-VLAN 与 MUX VLAN 的典型场景，看懂 QinQ 双层标签原理，并掌握 DHCP Snooping + DAI + IPSG 联动防伪造。",
      learnHtml: `
        <div class="story-block">
          <h2>🧩 一、Super-VLAN 省 IP + MUX VLAN 精细管访客</h2>
          <p>
            传统 <span class="term" data-term="vlan">VLAN</span> 一个部门划一个独立网段，每个网段都要白白浪费网关、网络号和广播地址（如果只有 5 个人的小部门却给一个 <code>/24</code>，浪费 250 个 IP！）。而 <span class="term" data-term="super-vlan-proxy">Super-VLAN 与 Proxy ARP</span> 把所有小部门放进各自的 <strong>Sub-VLAN</strong>（隔离广播、不配网关），全部塞进一个大 <strong>Super-VLAN</strong> 共用同一套网关网段；部门间需要受控互访时开 <code>arp-proxy inter-sub-vlan-proxy enable</code> 即可！
          </p>
          <p>
            如果需求变成“<strong>员工互访随便聊、访客之间不许私聊、但大家都能访问大厅服务器</strong>”，不用费劲写几十条 ACL，直接上 <span class="term" data-term="mux-vlan">MUX VLAN</span> 三种角色一键搞定：
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>MUX VLAN 角色</th>
                <th>谁能连进它？</th>
                <th>同角色内部能不能互访？</th>
                <th>典型用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>主 VLAN（Principal）</strong></td>
                <td>全部成员（Group + Separate）</td>
                <td>✅ 能</td>
                <td>公共打印机、门户认证服务器</td>
              </tr>
              <tr>
                <td><strong>互通型从 VLAN（Group）</strong></td>
                <td>仅主 VLAN + 同 Group 组</td>
                <td>✅ <strong>能互访</strong></td>
                <td>同一部门员工电脑</td>
              </tr>
              <tr>
                <td><strong>隔离型从 VLAN（Separate）</strong></td>
                <td>仅能访问主 VLAN</td>
                <td>❌ <strong>绝不能互访!</strong></td>
                <td>酒店客房、写字楼免费访客 Wi-Fi</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🎒 二、QinQ 双层标签：把公司内部几十个 VLAN 打包穿越运营商城域网</h2>
          <p>
            总公司和分公司在同一个城市，内部各自划分了几十个 VLAN，中间租用运营商城域网连起来。可运营商自己的网里也有成千上万家客户的 VLAN 10、VLAN 20，直接传肯定撞车！
          </p>
          <p>
            <span class="term" data-term="qinq">QinQ（802.1Q-in-802.1Q）</span> 简单粗暴又优雅：数据帧进入运营商入口交换机时，保留你原有的<strong>内层客户标签（C-VLAN）</strong>，在外面<strong>再套一层运营商专属外层标签（S-VLAN）</strong>！运营商一路只看外层 S-VLAN 把整袋包裹送到分公司门口，撕掉外层袋子后里面的部门标签原封不动！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🎒 生活类比：套进顺丰专线大麻袋跨城托运</div>
            <p>你们公司内部贴好了「10 号财务盒、20 号研发盒（内层 C-VLAN）」，顺丰揽收时直接把整批盒子装进贴着「某某公司专袋 200（外层 S-VLAN）」的大麻袋跨城运输——全程绝不会跟别家公司的 10 号盒搞混，花一条专线的钱就能透明打通几十个部门 VLAN！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🛡️ 三、DHCP Snooping + DAI + IPSG：彻底封杀工位私接小路由！</h2>
          <p>
            每个网管员的噩梦：某天上午整栋楼一半员工突然断网，手机领到的网关竟然是 <code>192.168.1.1</code>——一查是有人在工位私插了个家用无线路由，它的 LAN 口到处乱发 <span class="term" data-term="dhcp">DHCP</span> 响应！
          </p>
          <p>
            接入层“安全铁三角”三步永久封杀这类低级事故：<br/>
            1. <strong><span class="term" data-term="dhcp-snooping">DHCP Snooping</span>（第一道防线）：</strong>只把接合法 DHCP 服务器的上行口设为 <code>trusted</code>（信任口），其余工位口全是非信任口——直接丢弃假 Offer 包，同时自动维护权威《IP + MAC + 端口 + VLAN 绑定表》！<br/>
            2. <strong><span class="term" data-term="dai-ipsg">DAI（动态 ARP 检测）</span>：</strong>拿着绑定表核验 ARP 报文，瞬间斩断 ARP 中间人欺骗劫持。<br/>
            3. <strong><span class="term" data-term="dai-ipsg">IPSG（IP 源防卫）</span>：</strong>拿着绑定表逐包校验源 IP/MAC/端口，谁敢私改固定 IP 盗用主管地址立刻丢包！
          </p>
        </div>

        <div class="story-block">
          <h2>🚨 四、最后一道锁：端口安全（Port Security）与 MAC 地址漂移告警</h2>
          <p>
            再加上 <span class="term" data-term="mac-flapping">端口安全与 MAC 地址漂移</span>，把防线补到满分：工位口限制 <code>port-security max-mac-num 1</code>（最多接 1 台电脑，多接交换机/私接路由立刻阻断）；全局开启 MAC 漂移检测，一旦某个 MAC 在短时间内在两个口疯狂来回跳变，立刻告警定位环路或 MAC 仿冒攻击！
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>省 IP 共享网关用 <strong>Super-VLAN + Proxy ARP</strong>，免 ACL 管访客用 <strong>MUX VLAN（Separate 互不聊）</strong>；跨城透传内网多 VLAN 用 <strong>QinQ 双层标签</strong>；封杀私接小路由必上 <strong>DHCP Snooping（信任口）+ DAI + IPSG</strong> 安全铁三角！
          </div>
        </div>

        <div class="story-block">
          <h2>🔐 五、官方 V1.0 必补考点：MAC 地址表安全、MACsec 加密与风暴/流量抑制</h2>
          <p>
            • <strong>MAC 地址表安全（静态 MAC 与黑洞 MAC）：</strong>把关键服务器的 MAC 手工钉死在指定端口（<code>mac-address static</code>），防止被仿冒抢线；把已确认是攻击源的恶意 MAC 丢进黑洞（<code>mac-address blackhole</code>），凡是源或目的命中该 MAC 的帧直接静默丢弃。<br/>
            • <strong>MACsec（介质访问控制安全，IEEE 802.1AE）：</strong>如果有人剪开物理光纤做分光窃听怎么办？<code>MACsec</code> 直接在<strong>二层以太网帧层面逐跳硬件加密和完整性校验</strong>，几乎零时延就能防止局域网/园区主干上的链路偷听与数据篡改。<br/>
            • <strong>交换机流量控制与风暴抑制（Storm Control）：</strong>给广播、未知组播和未知单播报文设置上限阈值（如端口下配置 <code>storm-control broadcast min-rate ... max-rate ...</code>），一旦某台终端中病毒疯狂发广播包，交换机立刻按阈值限速丢包甚至关闭端口（<code>action error-down</code>），保护整栋楼不被拖垮！
          </p>
        </div>
      `,
      vizId: "viz-supervlan-qinq-snooping",
      vizIntro: "切换 4 步动态图解：直观对比 Super-VLAN 省 IP、MUX VLAN 三角色隔离、QinQ 双层标签“大麻袋打包”，以及 DHCP Snooping 信任口怎么当场击毙私接小路由！",
      labId: "lab-mux-qinq-ipsg",
      labIntro: "亲自给接入层交换机武装三大神器：配好 MUX VLAN 隔离访客、打开 QinQ 透传双层标签，并把非法 DHCP 小路由拦在 DHCP Snooping + IPSG 信任口之外！",
      quizzes: [
        {
          q: "1. 酒店希望所有客房 Wi-Fi 都能正常访问大厅认证服务器，但不同客房的客人设备之间**绝对禁止互相直接通信**。无需写复杂 ACL，最简洁的二层技术是？",
          options: [
            "把所有客房放进 `MUX VLAN` 的隔离型从 VLAN（`Separate VLAN`），认证服务器放进主 VLAN（`Principal VLAN`）",
            "把所有客房和服务器放进同一个普通 `VLAN 1`",
            "给每个客房开一个 `OSPF Area 0`",
            "把客房网口设为 `Trunk` 口允许所有 VLAN"
          ],
          answer: 0,
          explain: "`MUX VLAN` 的 `Separate VLAN`（隔离型从 VLAN）成员只能访问 `Principal VLAN`（主 VLAN），同组内部成员之间天然严格隔离互不可访。"
        },
        {
          q: "2. 在 `Super-VLAN`（VLAN 聚合）架构中，如果两个不同的 `Sub-VLAN`（比如 Sub-VLAN 10 与 Sub-VLAN 20）之间需要相互通信，必须在哪儿开启什么功能？",
          options: [
            "在 `Super-VLAN` 的 `VLANIF` 接口上开启 `Proxy ARP`（`arp-proxy inter-sub-vlan-proxy enable`）",
            "给每个 `Sub-VLAN` 单独创建一个 `VLANIF` 接口",
            "把 `Sub-VLAN` 改成 `QinQ`",
            "关闭交换机的 `STP` 协议"
          ],
          answer: 0,
          explain: "`Sub-VLAN` 不允许创建三层 `VLANIF` 接口（所有 Sub-VLAN 共用 Super-VLAN 的网关 IP），因此 Sub-VLAN 间默认隔离，必须依靠 `Super-VLAN` 接口上的 `inter-sub-vlan Proxy ARP` 代为转发。"
        },
        {
          q: "3. 某公司员工在工位私自插了一台家用无线路由器，导致同楼层电脑领到假网关地址全员断网。开启 `DHCP Snooping` 后，正确的信任口配置是？",
          options: [
            "把所有员工工位口都设为 `Trusted`（信任口）",
            "仅把连接**合法 DHCP 服务器方向的上行级联口**设为 `Trusted`（信任口），其余员工口保持默认的非信任口（`Untrusted`）",
            "把交换机上所有端口设为 `shutdown`",
            "把无线路由器接到 `DMZ` 区域"
          ],
          answer: 1,
          explain: "`DHCP Snooping` 规定只有 `Trusted` 口允许转发 DHCP Offer/ACK 响应报文；把私接路由所在的工位口保持在 `Untrusted` 即可当场丢弃假 DHCP 响应。"
        },
        {
          q: "4. 某企业总部与分部有 30 个内部 VLAN（VLAN 10–39），通过运营商城域网透明互联且不与城域网内其他客户 VLAN 撞号。最适合使用的以太网技术是？",
          options: [
            "`QinQ`（802.1Q-in-802.1Q 双层 VLAN 标签透传）",
            "`Port Security`（限制每口最多 1 个 MAC）",
            "`DAI`（动态 ARP 检测）",
            "`DHCP Relay`（中继）"
          ],
          answer: 0,
          explain: "`QinQ` 在客户原有的内层 VLAN 标签（C-VLAN）外再封装一层运营商外层标签（S-VLAN），让多客户共享运营商城域网时几十个内部 VLAN 透传互不干扰。"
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
