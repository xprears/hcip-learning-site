/* 数通小白成长营 — 阶段二 HCIP-Core 批量补充课 (Batch A: IP 组播 & IPv6 核心) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "multicast-addr",
      term: "组播 D 类地址",
      aliases: ["组播地址", "224.0.0.0", "239.255.255.255", "D类地址"],
      full: "IPv4 Multicast Class D Address (224.0.0.0 ~ 239.255.255.255)",
      stage: "HCIP-Core",
      oneLiner: "专门用来当“频道号”而不是单台设备门牌号的特殊 IP 段（224.0.0.0~239.255.255.255）：想看哪场直播就加入对应频道号，服务器只发 1 份视频流，沿途路由器在分叉口按需复制。",
      analogy: "就像电视里的「CCTV-5 频道号」——不管全国有 1 万还是 1 亿观众打开这个频道，电视台信号塔只需发射 1 份节目，家里有订阅的电视机才会接收。"
    },
    {
      key: "igmp",
      term: "IGMP 组播加群协议",
      aliases: ["IGMP", "IGMPv1", "IGMPv2", "IGMPv3"],
      full: "Internet Group Management Protocol（互联网组管理协议）",
      stage: "HCIP-Core",
      oneLiner: "跑在「用户电脑 ↔ 最后一跳网关路由器」之间的报名点名协议：电脑举手说我要看哪个组播频道（Report 加群），路由器定期点名确认还有没有观众（Query），IGMPv2 起还支持观众主动退群（Leave）！",
      analogy: "就像楼栋微信群里的「直播间报名接龙」——v1 只能进来不能主动退（等点名没回才踢）；v2 学会了主动喊“我不看了（Leave）”；v3 还能挑剔地说“我只看张老师那一路信号（指定源 S,G）”！"
    },
    {
      key: "igmp-snooping",
      term: "IGMP Snooping",
      aliases: ["Snooping", "二层组播嗅探", "组播转发"],
      full: "IGMP Snooping（二层交换机 IGMP 侦听）",
      stage: "HCIP-Core",
      oneLiner: "防止二层交换机把组播视频流傻乎乎地当成广播甩给整层楼所有人的省带宽神器：交换机悄悄“偷听”电脑发给路由器的 IGMP 加群报文，记住几号网口想看哪个频道，精准定向派送！",
      analogy: "没有它，全楼 50 台电脑里只要 1 个人看高清直播，剩下 49 个没点播的人也被迫收垃圾视频流；开了 IGMP Snooping，收发员记下谁举了手，只往那个工位递视频！"
    },
    {
      key: "pim-sm",
      term: "PIM-SM 与 RP 集合点",
      aliases: ["PIM", "PIM-SM", "PIM-DM", "RP", "RPT", "SPT"],
      full: "Protocol Independent Multicast - Sparse Mode & Rendezvous Point",
      stage: "HCIP-Core",
      oneLiner: "在路由器之间构建无环组播分发树的协议。观众稀疏分散的大型企业网首选 PIM-SM（拉模式）：先选一台中心「集合点 RP」，观众和直播源都向 RP 报到拼成共享树（RPT），稳定后再按需切到源最短树（SPT）。",
      analogy: "PIM-DM（推模式）像发传单——先往每条街狂塞，没人要再退回（适合小且观众密集的网）；PIM-SM（拉模式）则像「约好在中央广场 RP 集合」——想看的人自己举手去广场领，绝不打扰不看的人！"
    },
    {
      key: "rpf",
      term: "RPF 逆向路径检查",
      aliases: ["RPF", "逆向路径转发", "防环检查"],
      full: "Reverse Path Forwarding（组播逆向路径检查）",
      stage: "HCIP-Core",
      oneLiner: "组播世界最硬核的防环安检门：路由器收到一份组播视频包时，回头查一眼单播路由表——“如果我要去直播源 S，是不是该从当前进包这个网口出去？”是就放行复制，不是就立刻丢弃防环路！",
      analogy: "就像单行道门卫核查来客——先看你来的方向是不是官方通往总部（源 S）的最短正路；要是发现你是从背后小巷绕了一圈转回来的，直接拒收防止死循环！"
    },
    {
      key: "gua-ula-lla",
      term: "GUA / ULA / FE80 地址",
      aliases: ["GUA", "ULA", "Link-Local", "FE80", "链路本地地址"],
      full: "Global Unicast / Unique Local / Link-Local IPv6 Address",
      stage: "HCIP-Core",
      oneLiner: "IPv6 单播地址的三大家族：GUA（2000::/3，相当于全球公网 IP）、ULA（FC00::/7，相当于内网私网 IP）、链路本地地址（FE80::/10，每个启用 IPv6 的网口自动自带，只在同网段面对面私聊绝不过路由器）。",
      analogy: "GUA 像全球都能寄到的「国际邮编门牌」，ULA 像园区内部专用的「厂区编号」，而 FE80 则是「同一间屋子里的桌号」——刚搬来还没领正式门牌也能立刻靠 FE80 跟对面路由器打招呼！"
    },
    {
      key: "ndp-icmpv6",
      term: "ICMPv6 与 NDP 协议",
      aliases: ["NDP", "ICMPv6", "RS", "RA", "NS", "NA", "DAD"],
      full: "Neighbor Discovery Protocol over ICMPv6（邻居发现协议）",
      stage: "HCIP-Core",
      oneLiner: "IPv6 彻底砍掉了吵闹的广播和老旧 ARP，把「找网关（RS/RA）、查邻居 MAC（NS/NA）、查地址撞号（DAD）」全交给基于优雅组播的 NDP 全能管家来实现！",
      analogy: "IPv4 的 ARP 像在小区拿大喇叭吼“谁是 1.1？”（全楼被迫听见）；IPv6 的 NDP 则是精准往特定小群里轻轻敲门，既安静又安全还兼职发网关通告！"
    },
    {
      key: "slaac-dhcpv6",
      term: "SLAAC 与 DHCPv6",
      aliases: ["SLAAC", "无状态自动配置", "DHCPv6", "M位", "O位"],
      full: "Stateless Address Autoconfiguration & DHCPv6",
      stage: "HCIP-Core",
      oneLiner: "IPv6 插网线秒上网的两种配地址姿势：SLAAC（无状态）靠路由器 RA 喊出小区前缀，电脑自己拼出后半截地址直接上网；需要精细下发 DNS 或集中管租期时，再配合 RA 里的 O 位/M 位联动 DHCPv6！",
      analogy: "SLAAC 就像小区公告栏写着“本小区统一前缀 2001:DB8:1::”（RA），住户直接拿自家身份证号（MAC/随机串）拼上门牌就能住；有状态 DHCPv6 则是物业逐户发正式房产证登记册。"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-multicast",
      order: 16,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第7章 IP 组播基础：IGMP 与 PIM",
      title: "千人同时看高清直播怎么不瘫痪？—— IP 组播、IGMP、PIM-SM 与 RPF 防环",
      subtitle: "算清省带宽账本：单播累死服务器、广播骚扰全公司，组播只发 1 份流在路口按需分叉复制！",
      oneGoal: "一句话目标：分清 IGMP 管终端加群、PIM-SM 靠 RP 建分发树，以及核心防环关卡 RPF 逆向路径检查。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>📺 一、单播 vs 广播 vs 组播：一笔一眼看穿的带宽账本</h2>',
        '  <p>',
        '    公司要开全员 1080P 高清视频大会（每路 10Mbps），一共有 1000 名员工在线观看：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>传输方式</th><th>服务器发出多少份流量</th><th>带宽消耗</th><th>不想看的人受影响吗？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>单播 (Unicast)</strong></td><td>给每人单独发 1 份（共 1000 份）</td><td><strong>10 Gbps（直接瘫痪!）</strong></td><td>不受干扰，但干线塞爆</td></tr>',
        '      <tr><td><strong>广播 (Broadcast)</strong></td><td>发 1 份甩给全网所有人</td><td>省服务器带宽，但无法跨网段</td><td><strong>全员被迫收垃圾流量</strong></td></tr>',
        '      <tr><td><strong>组播 (Multicast)</strong></td><td><strong>只发 1 份到 <span class="term" data-term="multicast-addr">D 类组播频道</span></strong></td><td><strong>主干仅占 10 Mbps！</strong></td><td>只有点播报名的人收到</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p>',
        '    记住 IPv4 组播专用段：<strong><code>224.0.0.0 ~ 239.255.255.255</code></strong>（例如 <code>224.0.0.5</code> 是 OSPF 专用频道，<code>239.x.x.x</code> 则是留给企业内网随便用的私有频道！）。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🙋 二、最后一公里：IGMP 报名加群 + 二层 Snooping 省带宽</h2>',
        '  <p>',
        '    主机和最后一跳网关路由器之间靠 <span class="term" data-term="igmp">IGMP 组播加群协议</span> 对接：',
        '  </p>',
        '  <p>',
        '    • <strong>IGMPv1：</strong>只能主动举手加群（Report），想退群只能默默不吭声等路由器点名超时。<br/>',
        '    • <strong>IGMPv2（最常用）：</strong>新增了<strong>主动退群（Leave）</strong>和特定组查询，关掉直播秒停流！<br/>',
        '    • <strong>IGMPv3：</strong>还能指定“我只看某台源服务器 <code>(S, G)</code> 发的频道”（支持 SSM 指定源组播）。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🦻 别忘了交换机也要开 IGMP Snooping！</div>',
        '    <p>如果接入交换机没开 <span class="term" data-term="igmp-snooping">IGMP Snooping</span>，它看不懂组播 MAC 地址，会把 1 个人看的 4K 视频直接泛洪给同楼层其他 40 台电脑！开了 Snooping，交换机偷偷记住谁报了名，只从对应网口精准输出。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌳 三、沿途路由器怎么引流？PIM-DM vs PIM-SM（RP 集合点）</h2>',
        '  <p>',
        '    观众举手报完名，沿途路由器之间怎么把视频流从直播源 <code>S</code> 拉过来？靠的是 <strong>PIM（协议无关组播）</strong>——注意它自己不重算路由表，直接借用你配好的 OSPF/IS-IS 单播路由表！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>PIM 模式</th><th>运作套路</th><th>适合什么场景</th><th>关键机制</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>PIM-DM（密集/推模式）</strong></td><td>先假设所有人都要看，往全网狂推；没人看的网口再发剪枝（Prune）退回</td><td>小网络、观众非常密集</td><td>扩散 → 剪枝 → 定期重扩散</td></tr>',
        '      <tr><td><strong>PIM-SM（稀疏/拉模式）</strong></td><td><strong>主流推荐！</strong>先选一台中心 <span class="term" data-term="pim-sm">RP 集合点</span>，直播源和观众都在 RP 碰头（RPT），随后按需切到源最短树（SPT）</td><td>大中型企业与运营商网</td><td>RP 汇合 + (*,G) 共享树 / (S,G) 最短树</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛡️ 四、组播防环铁闸：RPF 逆向路径检查</h2>',
        '  <p>',
        '    组播一旦出现环路，流量会在几毫秒内复制成天文数字瘫痪全网。因此每台路由器收到组播包时，必须过一道安检——<span class="term" data-term="rpf">RPF 逆向路径检查</span>！',
        '  </p>',
        '  <p>',
        '    <strong>RPF 口诀一句话：</strong>路由器拿包的<strong>源 IP（直播源 S）</strong>去查自己的单播路由表——看去往 S 的最优出接口是不是<strong>正好等于我收到这个组播包的进接口</strong>？<strong>是</strong>（顺路而来）→ 放行复制！<strong>不是</strong>（绕路回来的假路）→ 当场丢弃，从根源斩断组播环路！',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>组播用 <code>224~239</code> 频道号只发 1 份流；最后一公里靠 <strong>IGMP（+ Snooping）</strong>报名；路由器间首选 <strong>PIM-SM（RP 集合点）</strong>拉流；转发前必过 <strong>RPF 逆向检查</strong>杜绝环路！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-igmp-pim-rpf",
      vizIntro: "点击步骤按钮，追踪一场全员视频直播的完整旅程：看单播 vs 组播的巨大带宽差距、IGMP 加群与 Snooping、PIM-SM 如何借 RP 汇合拉流，以及 RPF 怎样一秒拦下绕路回来的环路包！",
      labId: "lab-multicast-rpf",
      labIntro: "你在给总部搭建高清视频大会组播网！选对私有组播频道、开启 IGMPv2 与二层 Snooping、部署 PIM-SM + RP，最后亲手做一次 RPF 逆向检查判断哪个口进来的包该放行、哪个该丢弃！",
      quizzes: [
        {
          q: "某企业内网有 500 人同时观看 10Mbps 的全员高清直播，且观众分散在十几个楼层。为了最省主干带宽且避免打扰不看的人，最推荐的组合方案是？",
          options: [
            "单播推流（由服务器分别发送 500 份）",
            "广播推流（向全公司发广播包）",
            "IP 组播 + `IGMPv2` + 交换机 `IGMP Snooping` + `PIM-SM`",
            "关闭所有交换机 VLAN 隔离"
          ],
          answer: 2,
          explain: "观众分散的大型网首选组播 `PIM-SM`（只推 1 份流按需拉取），配合 `IGMPv2` 支持秒级加群/退群，接入交换机开 `IGMP Snooping` 防止视频流在二层误泛洪！"
        },
        {
          q: "路由器 R3 查单播路由表得知：去往直播源 `10.1.1.1` 的唯一最优出接口是 `G0/0/1`。此时 R3 突然从 `G0/0/2` 收到了源 IP 为 `10.1.1.1` 的组播视频包。按照 RPF 检查规则，R3 会怎么做？",
          options: [
            "照常复制转发给所有下游邻居",
            "判定 RPF 检查失败（进接口 ≠ 去往源的最优出接口），立刻丢弃该组播包以防环路",
            "自动修改源 IP 为自己的接口 IP",
            "把该包转成 TCP 单播发回给源"
          ],
          answer: 1,
          explain: "这就是 RPF（逆向路径检查）铁律：只有**实际进包接口 === 单播路由表去往源 S 的最优出接口**时才放行，否则一律当成绕路环路包丢弃！"
        },
        {
          q: "在二层接入交换机上如果不开启 `IGMP Snooping`，当 1 号网口的电脑点播了一路 20Mbps 组播视频后，会发生什么现象？",
          options: [
            "1 号网口完全收不到视频",
            "交换机默认把该组播流量在所属 VLAN 内所有网口进行泛洪，导致其他未点播的电脑也被迫接收 20Mbps 垃圾流量",
            "交换机自动升级为 PIM-SM 集合点 RP",
            "视频流会自动加密成 IPsec VPN"
          ],
          answer: 1,
          explain: "普通二层交换机不认识组播 MAC 对应哪个端口，不开 `IGMP Snooping` 时只能按广播一样向同 VLAN 所有端口泛洪，白白浪费大量接入带宽！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcip-ipv6",
      order: 17,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第8章 IPv6 核心知识：ICMPv6、NDP 与自动配置",
      title: "IPv6 为什么彻底砍掉了广播和 ARP？—— GUA/ULA/FE80、NDP 管家与 SLAAC 秒配地址",
      subtitle: "深入 IPv6 的五脏六腑：看懂每个网口自带的 FE80 地址，以及全能管家 NDP 怎么靠组播干完所有杂活",
      oneGoal: "一句话目标：一眼分清 GUA / ULA / FE80 地址，掌握 NDP（RS/RA、NS/NA、DAD）替代 ARP 的机制，分清 SLAAC 与 DHCPv6。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🏠 一、IPv6 地址三大家族：一眼认出“公网、私网、同屋私聊号”</h2>',
        '  <p>',
        '    前面 HCIA 已经学会了 IPv6 的缩写规则，现在来拆解它内部最重要的三种单播地址（<span class="term" data-term="gua-ula-lla">GUA / ULA / FE80</span>）——另外记住一个颠覆认知的铁律：<strong>IPv6 彻底取消了广播地址（再也没有 255.255.255.255）</strong>，所有群发全用组播（<code>FF00::/8</code>）和任播替代！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>地址类型</th><th>开头特征</th><th>对标 IPv4</th><th>能不能过路由器？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>GUA 全球单播地址</strong></td><td><code>2000::/3</code>（如 <code>2001:...</code>）</td><td>合法公网 IP</td><td>✅ 全球互联网畅通</td></tr>',
        '      <tr><td><strong>ULA 唯一本地地址</strong></td><td><code>FC00::/7</code>（常用 <code>FD...</code>）</td><td>私网 IP（192.168/10）</td><td>⚠️ 仅企业内部路由，不出公网</td></tr>',
        '      <tr><td><strong>LLA 链路本地地址</strong></td><td><strong><code>FE80::/10</code></strong></td><td>（无，自动生成）</td><td>❌ <strong>绝不过路由器</strong>，仅同网段对话</td></tr>',
        '      <tr><td><strong>组播地址</strong></td><td><code>FF00::/8</code>（如 <code>FF02::1</code> 所有节点）</td><td>224~239 D 类地址</td><td>按组播范围转发</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🤫 小白必知：为什么网口刚开 IPv6 就自带一个 FE80 地址？</div>',
        '    <p>只要在接口敲一句 <code>ipv6 enable</code>，就算你还没配任何公网地址，系统也会立刻自动算出一个 <code>FE80::</code> 开头的链路本地地址——好让它马上能跟同一根网线对面的邻居、网关打招呼（后续 OSPFv3 也是靠 FE80 建邻居的！）。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎩 二、全能管家 NDP（基于 ICMPv6）：把 ARP 广播送进博物馆</h2>',
        '  <p>',
        '    IPv4 查 MAC 要靠吵闹的 ARP 广播，查网关要靠手动填或 DHCP。IPv6 直接把这些活全部打包交给 <span class="term" data-term="ndp-icmpv6">ICMPv6 与 NDP 邻居发现协议</span>，一共 <strong>5 种核心报文（记成两对 + 一个自检）</strong>：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>NDP 报文对</th><th>方向与作用</th><th>取代了 IPv4 的什么？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>RS / RA</strong><br/>（路由器请求/通告）</td><td>电脑发 RS 问“谁是网关，咱们小区前缀是啥？”→ 路由器发 RA 公布前缀、MTU、默认网关</td><td>自动找网关 + 自动拿网段前缀</td></tr>',
        '      <tr><td><strong>NS / NA</strong><br/>（邻居请求/通告）</td><td>用「请求节点组播地址」精确问某 IP 的 MAC 地址（NS）→ 对方回 NA 告知 MAC</td><td><strong>彻底取代 ARP 广播！</strong></td></tr>',
        '      <tr><td><strong>DAD</strong><br/>（重复地址检测）</td><td>刚拿到新 IPv6 地址先发个 NS（源地址 <code>::</code>）问一句“有人在用我这个号吗？”，没人回 NA 才放心启用</td><td>取代 IPv4 免费 ARP 冲突检测</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 三、插网线秒上网：SLAAC 无状态 vs DHCPv6 有状态（看 M 位与 O 位）</h2>',
        '  <p>',
        '    路由器定时发出的 <strong>RA 公告</strong>里藏着两个关键开关比特——<strong>M 位</strong> 和 <strong>O 位</strong>，直接决定电脑怎么自动配地址（<span class="term" data-term="slaac-dhcpv6">SLAAC 与 DHCPv6</span>）：',
        '  </p>',
        '  <p>',
        '    • <strong>M = 0, O = 0（纯 SLAAC 无状态）：</strong>最轻盈！电脑拿 RA 里的 64 位前缀 + 自己算出的 64 位接口 ID（EUI-64 或隐私随机串），<strong>自己拼出完整 IPv6 地址秒上网</strong>，不记账不需要服务器。<br/>',
        '    • <strong>M = 0, O = 1（SLAAC + 无状态 DHCPv6）：</strong>地址还是电脑自己拼，但额外去问一下 DHCPv6 服务器“DNS 服务器地址是多少？”。<br/>',
        '    • <strong>M = 1（有状态 DHCPv6）：</strong>公司想严格管控每台电脑分到哪个 IP 和租期！电脑直接老老实实向 DHCPv6 服务器申请完整地址和 DNS（注意 M=1 时，O 位通常忽略）。',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>IPv6 没有广播！牢记 <strong>GUA（2000:: 公网）/ ULA（FC00:: 私网）/ LLA（FE80:: 同网段私聊）</strong>；<strong>NDP</strong> 用 <code>RS/RA</code> 找网关、<code>NS/NA</code> 替代 ARP、<code>DAD</code> 查冲突；看 RA 里的 <strong>M/O 比特</strong>决定走 SLAAC 还是 DHCPv6！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-ndp-slaac-flow",
      vizIntro: "点击步骤按钮，亲眼看一台全新电脑插上网线后，怎么在没有 ARP 广播的 IPv6 世界里，靠 NDP 的 RS/RA 领前缀、DAD 查冲突、NS/NA 问邻居 MAC，以及 M/O 标志位如何切换 SLAAC 与 DHCPv6！",
      labId: "lab-ipv6-ndp-slaac",
      labIntro: "你在为公司办公网配置 IPv6 自动下发策略！亲手拨动 RA 报文里的 M 位与 O 位，测试电脑分别会走纯 SLAAC、无状态 DHCPv6 还是有状态 DHCPv6，并诊断一个 FE80 跨路由错配陷阱！",
      quizzes: [
        {
          q: "路由器 R1 与 R2 通过同一根网线直连并开启 IPv6，在两台接口上都能看到自动生成的 `FE80::` 地址。关于这个地址说法正确的是？",
          options: [
            "它是全球公网地址，可以直接用来访问百度",
            "它是链路本地地址（LLA），只能用于同一条链路/网段内部通信，路由器绝不会把目的地址为 `FE80::` 的包跨网段转发",
            "它必须手工从 DHCPv6 服务器申请才能生成",
            "两台设备可以使用完全一模一样的 `FE80::1` 地址不冲突"
          ],
          answer: 1,
          explain: "`FE80::/10` 是链路本地地址，启用 IPv6 自动生成，专门用于同链路的 NDP、找网关、建 OSPFv3 邻居，**转发范围严格限制在本链路内，不过路由器**！"
        },
        {
          q: "在 IPv6 网络里，以下哪一组 NDP 报文彻底取代了 IPv4 中吵闹的「ARP 广播」来解析邻居的 MAC 地址？",
          options: [
            "`RS` 与 `RA`",
            "`NS` 与 `NA`（基于请求节点组播地址）",
            "`Discover` 与 `Offer`",
            "`Hello` 与 `LSA`"
          ],
          answer: 1,
          explain: "`RS/RA` 用来发现网关和通告网段前缀；`NS/NA`（邻居请求/邻居通告）基于精准组播解析目标 IPv6 对应的 MAC 地址，彻底取代了 IPv4 的 ARP 广播！"
        },
        {
          q: "企业网管希望员工电脑使用 **SLAAC 自己拼出 IPv6 地址**，但同时希望通过 **无状态 DHCPv6 下发统一的 DNS 服务器地址**。路由器 RA 报文中的 `M` 位和 `O` 位应该怎么设？",
          options: [
            "`M = 0, O = 0`",
            "`M = 0, O = 1`",
            "`M = 1, O = 0`",
            "`M = 1, O = 1`"
          ],
          answer: 1,
          explain: "`M`（Managed）控制是否由 DHCPv6 管地址，`O`（Other）控制是否由 DHCPv6 管 DNS 等其他参数！所以「自己拼地址 + DHCPv6 给 DNS」就是 **`M = 0, O = 1`**。"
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
