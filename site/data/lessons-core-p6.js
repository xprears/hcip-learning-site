/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch C (Ch10 高可靠性 VRRP/BFD + Ch11 大型 WLAN 与全景方案)
 * 对应课程：order 19 (hcip-reliability), order 20 (hcip-wlan-solutions)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "vrrp-track",
      term: "VRRP 上行链路追踪",
      aliases: ["VRRP Track", "track interface", "上行追踪"],
      full: "VRRP Track Uplink Interface（VRRP 监视上行接口联动降级机制）",
      stage: "HCIP-Core",
      oneLiner: "如果 Master 主机自己没断电，但它背后的外网光纤断了怎么办？开启 `track interface` 后，一旦上行口 down，Master 会自动把自己的优先级扣减（如从 120 减 30 变 90），主动让位给外网完好的 Backup 备机，彻底杜绝流量黑洞。",
      analogy: "就像 1 号急诊窗口的张医生虽然坐在岗上没晕倒，但他身后通往药房的门被反锁了——系统立刻扣分让他主动起身，让身后药房畅通的李医生（Backup）接管 1 号窗口！"
    },
    {
      key: "vrrp-lb",
      term: "VRRP 负载分担",
      aliases: ["VRRP负载分担", "多备份组"],
      full: "VRRP Load Balancing（多备份组互为主备负载分担）",
      stage: "HCIP-Core",
      oneLiner: "如果只建一个 VRRP 组，备机平时永远光吃电不干活。做法是同时创建两个组：组 1（VLAN 10 网关）让 R1 当主、R2 当备；组 2（VLAN 20 网关）让 R2 当主、R1 当备。平时两台路由器各扛一半流量，任一台挂了对方立刻全部接盘！",
      analogy: "就像开着 1 号和 2 号两个窗口：上午张医生主看内科、给外科当替补；李医生主看外科、给内科当替补——两个人平时都忙得充实，谁请假另一个立马两头兼顾！"
    },
    {
      key: "dhcp-relay",
      term: "DHCP Relay 中继",
      aliases: ["DHCP Relay", "DHCP中继", "dhcp select relay"],
      full: "DHCP Relay Agent（跨网段动态主机配置中继代理）",
      stage: "HCIP-Core",
      oneLiner: "电脑领 IP 时的广播喊话默认穿不过路由器！大公司有 50 个部门总不能摆 50 台 DHCP 服务器吧？只需在各部门网关上开启 `DHCP Relay`，它就能把员工的广播领号请求打包成单播，跨网段精准转发给机房里唯一那台中心 DHCP 服务器。",
      analogy: "就像每栋宿舍楼一楼都有一位「代收快递的宿管阿姨（Relay）」——同学不用自己跑几公里去校外快递总站（中心 DHCP），在楼下喊一声，宿管阿姨帮忙把申请单捎到总站再把门牌号带回来！"
    },
    {
      key: "vlan-pool",
      term: "VLAN Pool 地址池组",
      aliases: ["VLAN Pool", "vlan-pool", "地址池组"],
      full: "VLAN Pool（面向大规模无线接入的多 VLAN 动态地址池）",
      stage: "HCIP-Core",
      oneLiner: "几千人同时连同一个公司 Wi-Fi 名（SSID），如果只塞进一个 `/24` 网段（最多 254 个 IP）马上就挤爆断连！VLAN Pool 把多个 VLAN（如 VLAN 101~104）打成一个共享大池子，员工连上后自动按哈希均匀分散到不同子网里。",
      analogy: "就像一家网红餐厅虽然只有一个大招牌（同一个 Wi-Fi 名），但门口服务员会把源源不断来的客人自动分流到 A 厅、B 厅、C 厅、D 厅（VLAN 101~104），绝不会让所有人全挤死在 1 号大厅！"
    },
    {
      key: "wlan-roaming",
      term: "WLAN 无缝漫游",
      aliases: ["无线漫游", "二层漫游", "三层漫游", "漫游"],
      full: "WLAN L2 / L3 Seamless Roaming（企业无线局域网二/三层漫游）",
      stage: "HCIP-Core",
      oneLiner: "员工拿着手机边开微信视频边从 1 楼走到 8 楼，手机在多个 AP 之间自动切换信号不断线的过程。二层漫游（同 VLAN/子网）直接换 AP 秒通；三层漫游（跨 VLAN/子网）由 AC 通过隧道把流量锚定回原来的归属子网，保证手机 IP 不变、视频通话不卡断！",
      analogy: "就像接力赛跑递接力棒——从 1 楼交棒给 8 楼时，AC 裁判提前帮你把通信档案递过去，你边跑边视频，完全感觉不到刚换过好几个吸顶 AP。"
    },
    {
      key: "ac-dual-link",
      term: "AC 双链路热备/冷备",
      aliases: ["AC双机", "双链路热备", "双AC高可靠"],
      full: "AC Dual-Link High Availability（无线控制器双机冗余保护）",
      stage: "HCIP-Core",
      oneLiner: "企业几百个瘦 AP 全靠 AC 控制器统管，单台 AC 一旦宕机全公司 Wi-Fi 就瘫痪！通过部署主备双 AC，每个瘦 AP 同时与主 AC 和备 AC 建立两道备份关系，主 AC 掉线时备 AC 秒级接管并同步会话，员工无线不断网。",
      analogy: "就像演唱会现场同时配了一位「主控总导演」和一位「实时同步剧本的副导演」——主控台突然跳闸断电，副导演一秒推上备用推杆继续直播！"
    },
    {
      key: "sd-wan",
      term: "SD-WAN 智能广域网",
      aliases: ["SD-WAN", "CloudCampus", "CloudFabric"],
      full: "Software-Defined Wide Area Network（软件定义广域互联网络）",
      stage: "HCIP-Core",
      oneLiner: "把「昂贵但稳定的 MPLS 专线」和「便宜但大带宽的普通宽带/5G」混合接入各个分公司：靠中央大脑实时监测延迟与丢包，自动把视频会议/ERP 财税等关键业务走专线、普通刷网页走便宜宽带，专线抖动时毫秒级切换！",
      analogy: "就像给全国分公司的货车队装了「实时路况智能调度大脑」——贵重精密仪器（视频会议）优先走收费顺畅高速（MPLS 专线），普通日用品（网页浏览）走免费国道（Internet 宽带），哪条堵车立刻智能分流！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-reliability",
      order: 19,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom-Core V1.0 · 第10章 网络高可靠性：VRRP 与 BFD",
      title: "一台核心挂了全公司不能断网！VRRP 双网关热备与 BFD 毫秒级心电监护",
      subtitle: "打造金融级不断网的出口网关：搞懂虚拟替身 IP、防「上行断纤黑洞」Track，以及把切换压进 50 毫秒的 BFD",
      oneGoal: "一句话目标：吃透 VRRP 主备与多组负载分担原理，记住必须配 track interface 防止上行断线黑洞，并学会用 BFD 把故障检测从几十秒压缩到几十毫秒。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🏥 一、VRRP 虚拟网关：两台路由器共用一个「1 号值班主任席位」</h2>',
        '  <p>',
        '    员工电脑上网全靠一个 <span class="term" data-term="gateway">默认网关</span> IP。如果整个部门只接了一台出口 <span class="term" data-term="router">路由器</span>，一旦它半夜电源烧毁，全楼几百台电脑瞬间断网，总不能跑去逐台改电脑网关吧？',
        '  </p>',
        '  <p>',
        '    于是有了 <span class="term" data-term="vrrp">VRRP（虚拟路由冗余协议）</span>！把物理上的 <code>R1</code> 和 <code>R2</code> 编成同一个备份组（如 VRID 1），共同对外扮演一个<strong>虚拟网关 IP</strong>（例如 <code>192.168.10.254</code>）。员工电脑的网关永远只填这个虚拟 IP！平时优先级高的 <strong>Master（主，如 R1 优先级 120）</strong> 坐镇转发；<strong>Backup（备，如 R2 优先级 100）</strong> 默默听组播心跳（<code>224.0.0.18</code>），一旦主挂了，备机立刻接过虚拟 IP 继续干活，员工全程零改动！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏥 生活类比：永远亮灯的「1 号值班窗口」</div>',
        '    <p>病人看病只认窗口牌子「1 号窗口（虚拟 IP）」。平时张医生（Master）坐镇接诊；一旦张医生突发离席，旁边的李医生（Backup）立刻拉椅子坐进 1 号窗口继续看病——排队的病人都不用换队伍！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🕳️ 二、实战大坑：R1 没断电但外网光纤断了？必配 Track 与负载分担！</h2>',
        '  <p>',
        '    新手配 VRRP 最容易漏掉一个致命隐患：<strong>假如挖掘机把 <code>R1</code> 后面的外网光纤挖断了，但 <code>R1</code> 自己没断电、对着内网还在不停发心跳呢？</strong>这时 <code>R2</code> 以为老大好好的，绝不敢抢位；而员工流量全往 <code>R1</code> 送，到了断口直接石沉大海——这就是经典的<strong>流量黑洞</strong>！',
        '  </p>',
        '  <p>',
        '    破解神器就是 <strong><span class="term" data-term="vrrp-track">VRRP 上行链路追踪（track interface）</span></strong>：命令 <code>vrrp vrid 1 track interface GE0/0/1 reduced 30</code>！一旦 <code>R1</code> 发现自己背后外网口 down 了，立刻自扣 30 分（<code>120 - 30 = 90</code>），比 <code>R2</code> 的 100 分低，乖乖把 Master 宝座让给外网完好的 <code>R2</code>！',
        '  </p>',
        '  <p>',
        '    同时，如果嫌 <code>R2</code> 平时光吃电不干活太浪费，就用 <strong><span class="term" data-term="vrrp-lb">VRRP 负载分担</span></strong>：建 2 个备份组——VLAN 10 网关让 <code>R1</code> 主 / <code>R2</code> 备，VLAN 20 网关让 <code>R2</code> 主 / <code>R1</code> 备！平时各扛一半流量，任一台故障对方全接盘。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>💓 三、嫌 3 秒还是慢？BFD「心电监护仪」把切换压进 50 毫秒！</h2>',
        '  <p>',
        '    默认情况下，VRRP 要等约 <code>3.6 秒</code> 没听到心跳才切换，<span class="term" data-term="ospf">OSPF</span> 要等 <code>40 秒</code>，<span class="term" data-term="bgp">BGP</span> 甚至要等 <code>180 秒</code>！对于银行交易和高清视频会议来说，卡 3 秒就能把客户气跑。',
        '  </p>',
        '  <p>',
        '    <span class="term" data-term="bfd">BFD（双向转发检测）</span> 就是给关键主干链路装上的「极轻量高频脉搏监护仪」：两台设备之间每隔 <strong>10 毫秒</strong> 互发一次迷你心跳包，连续 3 次没回应（总共约 <strong>30~50 毫秒</strong>）立刻拉响警报！BFD 自己不选路，它是一个<strong>通用快检外挂</strong>，能同时联动 <strong>VRRP、OSPF、IS-IS、BGP 和 <span class="term" data-term="static-route">静态路由</span></strong>，实现业务无感知的毫秒级秒切！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>协议 / 检测方式</th>',
        '        <th>默认断线发现时间</th>',
        '        <th>联动 BFD 后切换时间</th>',
        '        <th>用户体验感受</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><span class="term" data-term="vrrp">VRRP</span> 网关</td>',
        '        <td>约 3.6 秒</td>',
        '        <td><strong>30 ~ 50 毫秒</strong></td>',
        '        <td>视频通话连卡顿都听不出来</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="ospf">OSPF</span> 动态路由</td>',
        '        <td>约 40 秒（4×Hello）</td>',
        '        <td><strong>亚百毫秒级</strong></td>',
        '        <td>不再整整半分钟网页转圈</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="bgp">BGP</span> 边界路由</td>',
        '        <td>约 180 秒</td>',
        '        <td><strong>亚百毫秒级</strong></td>',
        '        <td>跨城专线故障瞬间绕行</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="static-route">静态路由</span></td>',
        '        <td>不会自己感知远端断!</td>',
        '        <td><strong>毫秒级自动撤销主路由</strong></td>',
        '        <td>让固定铁皮路牌也变聪明</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>网关不断电靠 <strong><span class="term" data-term="vrrp">VRRP</span> 双机共用虚拟 IP</strong>，防上行断纤变黑洞必配 <strong><span class="term" data-term="vrrp-track">track interface</span> 自降优先级</strong>，不想备机吃灰就配 <strong><span class="term" data-term="vrrp-lb">双组负载分担</span></strong>，追求无感秒切就全线挂上 <strong><span class="term" data-term="bfd">BFD 毫秒级脉搏检测</span></strong>！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-vrrp-bfd-switch",
      vizIntro: "切换下方四个模式，直观体验：VRRP 虚拟网关主备、上行光纤断掉时的「黑洞 vs Track 降级」、双组负载分担，以及 BFD 毫秒级心电监护怎么联动各大协议。",
      labId: "lab-vrrp-bfd-track",
      labIntro: "挖掘机即将挖断 R1 背后的外网光纤！请提前配好 VRRP Track 降级监视、开启 BFD 毫秒联动并选对负载分担模式，然后按下「模拟断纤」测试切换速度！",
      quizzes: [
        {
          q: "1. 某部门部署了 VRRP 双网关：R1 优先级 `120`（Master），R2 优先级 `100`（Backup）。突然 R1 背后的外网光纤 `GE0/0/1` 断了，但 R1 电源正常仍在向内网发心跳。如果不做额外配置，会发生什么？",
          options: [
            "R2 会自动感知到外网断了并立刻接管 Master",
            "R1 死守 Master 位置不放手，所有员工流量依然送往 R1 后在断口丢弃，形成「流量黑洞」",
            "所有员工电脑会自动把网关改成自己的 IP 地址",
            "VRRP 会自动变成 OSPF 协议"
          ],
          answer: 1,
          explain: "这就是经典「上行断纤黑洞」！因为 R1 还能发 VRRP 心跳，R2 以为它依然健康。必须配置 `vrrp vrid 1 track interface GE0/0/1 reduced 30`，让 R1 发现上行断了就自降优先级（120→90<100），主动把主位让给 R2。"
        },
        {
          q: "2. 下面关于 `BFD（双向转发检测）` 的描述，哪一项是正确的？",
          options: [
            "BFD 是一套独立的路由协议，用来替代 OSPF 和 BGP",
            "BFD 只管给两台设备做高频毫秒级心跳检测；检测到断线后，能联动 VRRP、OSPF、BGP 和静态路由快速切换备用路径",
            "BFD 只能检测网线有没有插紧，隔着交换机就完全失效",
            "BFD 默认每隔 40 秒发一次检测包，比 OSPF 还慢"
          ],
          answer: 1,
          explain: "BFD 本身不算路，它是极轻量的「通用毫秒级心电监护仪」（~30-50ms 检测故障），能跨交换机运行，一旦脉搏中断立刻报警联动 VRRP/OSPF/BGP/静态路由瞬间切换！"
        },
        {
          q: "3. 公司买了两台高端出口路由器 R1 和 R2 做双网关，老板嫌「如果只建 1 个 VRRP 组，平时 R2 什么都不干纯浪费电」。最优雅的解决方案是？",
          options: [
            "把 R2 拆下来放回仓库吃灰",
            "配置 VRRP 多备份组「负载分担」：让 VLAN 10 组里 R1 当主、R2 当备；VLAN 20 组里 R2 当主、R1 当备",
            "关掉 VRRP 让员工自己猜哪个网关能用",
            "把两台路由器的管理 IP 设成一模一样"
          ],
          answer: 1,
          explain: "通过多个 VRID 备份组实现「互为主备负载分担」：平时 R1 和 R2 各扛一半部门的流量充分利用硬件性能，任一台宕机对方立刻接手全部部门网关！"
        },
        {
          q: "4. 在一条默认配置 `VRRP` 的链路上，员工电脑上填写的「默认网关 IP 地址」应该是？",
          options: [
            "R1 的物理接口 IP 地址",
            "R2 的物理接口 IP 地址",
            "R1 与 R2 共同扮演的 VRRP「虚拟网关 IP 地址（VIP）」",
            "组播地址 `224.0.0.18`"
          ],
          answer: 2,
          explain: "终端电脑永远只认 VRRP 虚拟网关 IP（VIP），这样无论背后是 R1 还是 R2 在值班接管，员工电脑全程零改动！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcip-wlan-solutions",
      order: 20,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom-Core V1.0 · 第11章 网络服务、大型园区 WLAN 与企业数通方案",
      title: "万人园区怎么连 Wi-Fi 不爆满不掉线？DHCP 中继、VLAN Pool、无缝漫游与 SD-WAN 全景",
      subtitle: "从办公室小网升级到万人总部架构师视角：一台中心 DHCP 管全楼、千人同 Wi-Fi 不挤爆、跨楼层视频不断线",
      oneGoal: "一句话目标：理解跨网段 DHCP Relay 中继的作用，掌握大型 WLAN 的 VLAN Pool + 二三层漫游 + 双 AC 热备组合拳，并建立对 CloudCampus / CloudFabric / SD-WAN 三大方案的全局视野。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>📮 一、50 个部门不用摆 50 台服务器！DHCP Relay 跨网段代领地址</h2>',
        '  <p>',
        '    前面学过 <span class="term" data-term="dhcp">DHCP</span> 自动发 IP，但有个关键细节：新电脑喊出“谁能给我个 IP？”用的是<strong>二层广播</strong>，而 <span class="term" data-term="router">路由器</span> 默认是不转发广播的！那一个拥有 50 个部门网段的大公司，难道要在每个部门弱电间里都摆一台 DHCP 服务器吗？',
        '  </p>',
        '  <p>',
        '    当然不用！只需要把所有 IP 池统一放在机房里<strong>1 台中心 DHCP 服务器</strong>上，然后在每个部门网关（VLANIF 或路由器子接口）上开启 <strong><span class="term" data-term="dhcp-relay">DHCP Relay 中继</span></strong>（命令 <code>dhcp select relay</code>）。当员工发出广播喊话时，网关立刻把它<strong>打包改成单播</strong>精准转给中心服务器，服务器按来源网段回发对应 IP！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📶 二、万人园区 WLAN 三件套：VLAN Pool + 无缝漫游 + 双 AC 热备</h2>',
        '  <p>',
        '    几千名员工在总部大楼里同时连着同一个公司 Wi-Fi 名称（比如 <code>Corp-WiFi</code>），后端靠的正是这三件法宝：',
        '  </p>',
        '  <p>',
        '    • <strong><span class="term" data-term="vlan-pool">VLAN Pool 地址池组</span>（防单个网段爆满）：</strong>一个 <code>/24</code> 网段最多只够 254 台设备！把 <code>VLAN 101 / 102 / 103 / 104</code> 捆成一个池子绑到同一个 SSID 上，1,000 部手机连进来会被自动均匀分配到 4 个子网里，顺便把广播流量缩小 4 倍！<br/>',
        '    • <strong><span class="term" data-term="wlan-roaming">WLAN 二/三层无缝漫游</span>（边走边视频不断线）：</strong>员工从 1 楼走到 8 楼，若新旧 AP 在同一 <span class="term" data-term="vlan">VLAN</span> 子网叫<strong>二层漫游</strong>（直接切 AP 秒通）；若跨楼层换了不同 VLAN 子网叫<strong>三层漫游</strong>（AC 自动建一条内部隧道把流量锚定回原归属子网，<strong>手机 IP 依然不变，视频会一秒不卡！</strong>）。<br/>',
        '    • <strong><span class="term" data-term="ac-dual-link">AC 双链路热备</span>（防控制器单点故障）：</strong>部署主备两台 AC 无线控制器，主 AC 断电时备 AC 瞬间接管全楼 AP，业务不中断。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏟️ 生活类比：万人演唱会的「大门口分流 + 接力对讲 + 副导演」</div>',
        '    <p><strong>VLAN Pool</strong> 是同一个演唱会大招牌下开 4 个检票口（A/B/C/D 四个 VLAN）防止挤爆；<strong>无缝漫游</strong> 是你从 1 楼逛到 8 楼时安保悄悄接力护送；<strong>双 AC 热备</strong> 则是后台永远站着一位实时同步剧本的副导演！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌍 三、站在架构师高度俯瞰：华为企业数通三大全景方案</h2>',
        '  <p>',
        '    恭喜你即将完成 HCIP-Core 核心篇全部模块！最后我们拉远镜头，把你学过的零散技术装进华为真实商业交付的三大全景解决方案里：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>全景解决方案</th>',
        '        <th>解决哪类场景</th>',
        '        <th>你学过的核心积木</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><strong>CloudCampus（云园区）</strong></td>',
        '        <td>写字楼、校园、医院办公与无线网</td>',
        '        <td><span class="term" data-term="vlan">VLAN</span>、<span class="term" data-term="ospf">OSPF</span>、<span class="term" data-term="vrrp">VRRP</span>/<span class="term" data-term="bfd">BFD</span>、VLAN Pool、无缝漫游</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>CloudFabric（云数据中心）</strong></td>',
        '        <td>云计算、AI 训练、金融核心服务器机房</td>',
        '        <td>Spine-Leaf 脊叶全互联、<span class="term" data-term="bgp">BGP</span> EVPN、无阻塞高吞吐</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong><span class="term" data-term="sd-wan">SD-WAN</span>（智能广域互联）</strong></td>',
        '        <td>全国/全球几百家分公司与总部互联</td>',
        '        <td>MPLS 专线 + 普通宽带双链混合、按应用智能选路</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>全楼几十个网段靠网关 <strong><span class="term" data-term="dhcp-relay">DHCP Relay</span></strong> 集中找 1 台中心服务器；万人 Wi-Fi 靠 <strong><span class="term" data-term="vlan-pool">VLAN Pool</span></strong> 防爆满、靠 <strong><span class="term" data-term="wlan-roaming">二/三层漫游</span></strong> 不掉线、靠 <strong><span class="term" data-term="ac-dual-link">AC 双链路</span></strong> 抗故障；宏观上看懂 <strong>CloudCampus / CloudFabric / <span class="term" data-term="sd-wan">SD-WAN</span></strong>，你就拥有了完整的企业数通架构视野！',
        '  </div>',
        '</div>',
        '<div class="story-block">',
        '  <h2>🛡️ 四、官方 V1.0 必补考点：WLAN 网络准入控制（NAC）与网络管理协议全景</h2>',
        '  <p>',
        '    <strong>1. 大型 WLAN 网络准入控制技术（NAC，先验明正身再放行上网）：</strong>公司大楼 Wi-Fi 覆盖到大堂和停车场，总不能谁都能蹭网进内网吧？企业级准入控制提供三种常用认证：<strong>MAC 认证</strong>（适合打印机、摄像头等无屏哑终端，靠登记过的 MAC 自动放行）、<strong>Portal 认证</strong>（连上 Wi-Fi 弹出网页登录框输入账号密码，常见于访客/咖啡厅）以及安全性最高的 <strong>802.1X 认证</strong>（配合 RADIUS 服务器核验员工账号/证书，认证通过后才动态放行网络并下发权限）。',
        '  </p>',
        '  <p>',
        '    <strong>2. 网络管理协议发展与分类（管好上千台设备的眼睛和手）：</strong>网管系统围绕五大功能特征（<strong>FCAPS</strong>：故障、配置、计费、性能、安全）演进了三代协议：早期依赖 <strong>SNMP（v1/v2c/v3）</strong>轮询采集设备 CPU/端口状态与接收 Trap 告警；自动化时代引入基于 XML 与 <code>YANG</code> 数据模型的 <strong>NETCONF / RESTCONF</strong> 做可编程配置下发；大规模云网则进一步采用设备主动高速推送数据的 <strong>Telemetry</strong>，实现秒级甚至亚秒级实时监控。',
        '  </p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-roaming-sdwan",
      vizIntro: "切换下方四个视角，从「DHCP Relay 跨网段代领」看到「VLAN Pool 分流」、再看「二/三层漫游不断视频」与「CloudCampus / CloudFabric / SD-WAN 三大企业全景方案」。",
      labId: "lab-dhcp-relay-wlan",
      labIntro: "帮一栋 800 人的 8 层研发总部升级网络：解决跨网段发 IP、千人 Wi-Fi 地址不够用、AC 单点故障与总部-分支专线抖动问题，一键跑通全楼漫游与断链模拟！",
      quizzes: [
        {
          q: "1. 某大型园区有 40 个不同部门子网，但机房里只部署了 1 台中心 DHCP 服务器。为了让所有部门电脑都能自动领到各自网段的 IP，应该在每个部门的网关接口上开启什么功能？",
          options: [
            "开启 `DHCP Relay` 中继，把本网段广播领号请求转成单播发给中心 DHCP 服务器",
            "把 40 个部门全部合并进同一个 `/24` 网段",
            "把每台员工电脑的网关改成 DHCP 服务器的 MAC 地址",
            "关闭所有部门路由器的 IP 地址"
          ],
          answer: 0,
          explain: "DHCP 广播包默认过不了路由器！在各个部门网关上配 `dhcp select relay` 并指定中心服务器 IP，就能让 1 台中心服务器轻松服务全公司 40 个网段。"
        },
        {
          q: "2. 总部大楼 800 名员工每天同时连接同一个办公 Wi-Fi 名称 `Corp-WiFi`，但此前只配了一个 `/24` 子网（最多 254 个地址），结果一到上班点大量手机连不上。最标准的扩容方案是？",
          options: [
            "要求员工按姓氏轮流上半天班",
            "配置 `VLAN Pool`（如将 `VLAN 101~104` 绑成一个地址池组挂到同一个 SSID），让接入终端自动分散到多个子网",
            "给每个 Wi-Fi AP 改一个完全不同的奇怪名字",
            "直接把公司宽带拔了改用手机热点"
          ],
          answer: 1,
          explain: "`VLAN Pool` 既保留了员工无感知的「统一 Wi-Fi 名称」，又在底层把终端均匀分流到多个 VLAN 子网里，轻松扩容千级甚至万级接入并有效控制广播域大小！"
        },
        {
          q: "3. 员工拿着手机边打视频会议边从 1 楼（`VLAN 101`）走进 8 楼（`VLAN 102`），发生了**三层漫游**。为了保证视频通话不断线，核心关键是什么？",
          options: [
            "强行把手机重启一次重新领新 IP",
            "让手机保持原来的归属 IP 地址不变（通过 AC 隧道把流量锚定回原来的归属子网 HA），上层视频会话就不会中断",
            "让手机同时连上 8 楼的打印机",
            "关闭 8 楼的所有 Wi-Fi 信号"
          ],
          answer: 1,
          explain: "TCP/UDP 视频通话会话绑定着源 IP！三层漫游跨子网时，通过 AC/WAC 把流量经隧道送回原归属子网（Home Agent），确保终端 IP 始终不变、业务丝滑不断线。"
        },
        {
          q: "4. 一家在全国有 100 家门店的企业想降低昂贵专线成本，同时保证「财务 ERP 和视频会议优先走稳定专线、普通网页走便宜宽带，专线一抖动立刻切换」。最契合的华为解决方案是？",
          options: [
            "`SD-WAN`（软件定义广域互联，混合专线与宽带按应用智能选路）",
            "手工在每家门店插一根 1000 公里的超长双绞线",
            "给所有门店装上老式 Hub 集线器",
            "只用单台家用路由器不做任何冗余"
          ],
          answer: 0,
          explain: "`SD-WAN` 正是专门解决多分支广域互联痛点的方案：把 MPLS 专线与普通 Internet/5G 宽带混合统一调度，按应用 SLA 智能选路并秒级切换故障链路。"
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
