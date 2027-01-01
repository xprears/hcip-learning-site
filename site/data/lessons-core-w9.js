/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 9/10/11 章（WP-09）零基础保姆微课
 * 对应课程：C9-1 (order 18.1), C9-2 (order 18.2), C10-1 (order 19.1),
 *           C10-2 (order 19.2), C11-1 (order 20.1), C11-2 (order 20.2)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    /* 迁移自 lessons-core-p5.js (6 条) */
    {
      key: "fw-zone",
      term: "防火墙安全区域（Zone）",
      aliases: ["Zone", "Trust", "Untrust", "DMZ", "Local"],
      full: "Firewall Security Zone（华为防火墙安全区域）",
      stage: "HCIP-Core",
      oneLiner: "华为防火墙把所有接口按“可信程度”划分为四大经典区域并打分：`Local`（防火墙自己，100 分）＞ `Trust`（内网办公区，85 分）＞ `DMZ`（对外公开服务器缓冲区，50 分）＞ `Untrust`（危险的互联网，5 分）；流量跨区域流动必须先过安全策略安检。",
      analogy: "就像机场航站楼分级安检区：指挥塔控制室是最高级的 `Local`（100 分），内部办公区是 `Trust`（85 分），接待外部旅客的候机大厅是 `DMZ`（50 分），门外马路则是鱼龙混杂的 `Untrust`（5 分）。"
    },
    {
      key: "stateful-inspection",
      term: "状态检测与会话表",
      aliases: ["状态检测", "会话表", "Session Table", "首包机制"],
      full: "Stateful Packet Inspection & Session Table（状态检测与会话表机制）",
      stage: "HCIP-Core",
      oneLiner: "防火墙比普通路由器 ACL 聪明一百倍的核心秘籍：它只对每条连接的「第一个包（首包）」严格查安全策略；一旦放行就立刻在内存《会话表》登记造册，后续同方向包与外网回程包直接查会话表秒放行，同时把外网偷袭的“无记录野包”全部挡在门外！",
      analogy: "ACL 像失忆门卫，你每次进出都得重新掏介绍信（还得单独给回程放行）；状态检测防火墙则像拿登记本的智慧前台——员工主动出门办事记一笔（建会话），办事回来前台核对登记本秒开闸，外面陌生人没登记想溜进来一律拦下！"
    },
    {
      key: "cpcar",
      term: "CPCAR 控制平面防攻击",
      aliases: ["CPCAR", "防攻击", "控制平面限速"],
      full: "Control Plane Committed Access Rate（上送 CPU 报文限速保护）",
      stage: "HCIP-Core",
      oneLiner: "路由器/交换机的转发芯片跑得飞快，但大脑 CPU 很娇贵！`CPCAR` 给上送 CPU 处理的各类协议报文（如 ARP、OSPF、ICMP、SSH）分别设好限速闸门，防止黑客发垃圾洪水包把设备 CPU 打到 100% 瘫痪断网。",
      analogy: "就像银行 VIP 大楼给进出电梯设的限流闸机——哪怕门外突然涌来一万个发传单的人（垃圾攻击包），每秒也只放少量上楼，确保大厅里的行长（CPU）依然能冷静处理正常业务指令！"
    },
    {
      key: "gre-vpn",
      term: "GRE 隧道封装",
      aliases: ["GRE", "通用路由封装", "GRE隧道"],
      full: "Generic Routing Encapsulation（通用路由封装协议）",
      stage: "HCIP-Core",
      oneLiner: "把任意协议的数据包（比如组播、IPv6 或 OSPF 动态路由报文）再套一层新公网 IP 信封，跨公共互联网直通总部和分支的「虚拟点对点专线」；优点是啥都能装，缺点是默认纯明文不加密！",
      analogy: "GRE 就像一个透明塑料防水袋——不管里面装的是普通信件还是公司内部文件（组播/OSPF），都能稳稳跨过公网大海运到对岸；但因为袋子是透明的，路人随时能偷看，所以机密业务常把 GRE 塞进 IPsec 里（`GRE over IPsec`）！"
    },
    {
      key: "ipsec-vpn",
      term: "IPsec VPN 加密隧道",
      aliases: ["IPsec", "ESP", "AH", "IKE", "GRE over IPsec"],
      full: "Internet Protocol Security VPN（IP 安全协议加密虚拟专网）",
      stage: "HCIP-Core",
      oneLiner: "在公共互联网上挖出一条防窃听、防篡改、防冒充的「高强度加密地下通道」：靠 `IKE` 自动对暗号换钥匙，再靠 `ESP`（加密+防篡改+认证）或 `AH`（仅防篡改不加密）保护分支到总部的机密业务数据。",
      analogy: "如果 GRE 是透明塑料袋，IPsec 的 `ESP` 就是配了指纹密码锁的重型防弹运钞车！哪怕货车开在人人可见的互联网高速公路上，也没有外人能偷看或调包里面的财务报表；企业实战最爱强强联手用 `GRE over IPsec`（既能跑 OSPF 又能全加密）。"
    },
    {
      key: "vrf",
      term: "VRF 虚拟路由转发实例",
      aliases: ["VRF", "VPN Instance", "多租户隔离", "虚拟路由表"],
      full: "Virtual Routing and Forwarding（虚拟路由转发 / VPN 实例）",
      stage: "HCIP-Core",
      oneLiner: "把一台物理路由器从软件上“一分为多”，切出多张完全互不可见的独立虚拟路由表（如办公网 VRF-OA、生产网 VRF-PROD）；不同 VRF 里的接口甚至可以重复使用一模一样的 `192.168.1.0/24` 网段而绝不串门！",
      analogy: "就像把一栋物理写字楼隔成两套完全独立、连电梯都不相通的保险库：A 公司（VRF-OA）和 B 公司（VRF-PROD）各拿一本自己的通讯录，哪怕两家都把前台叫“888 号分机”，电话也绝对不会打串！"
    },
    /* 迁移自 lessons-core-p6.js (7 条) */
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
      oneLiner: "几千人同时连同一个公司 Wi-Fi 名（SSID），如果只塞进一个 `/24` 网段（最多 254 个 IP）马上就挤爆断连！VLAN Pool 把多个 VLAN（如 VLAN 101~104）打成一个共享大池子，员工连上后自动按哈希或顺序均匀分散到不同子网里。",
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
    },
    /* 新增 3 条 (WP-09) */
    {
      key: "nac",
      term: "NAC 网络准入控制",
      aliases: ["NAC", "MAC认证", "Portal认证", "802.1X", "RADIUS"],
      full: "Network Access Control（网络准入控制：MAC / Portal / 802.1X）",
      stage: "HCIP-Core",
      oneLiner: "先验明正身再放行上网的门禁系统。企业常见三种：MAC 认证（适合打印机/摄像头等无屏哑终端）、Portal 认证（访客连 Wi-Fi 弹网页输密码）、802.1X 认证（配合 RADIUS 核验员工账号或证书，安全性最高）。",
      analogy: "MAC 认证像“刷车牌自动抬杆”（适合哑设备）；Portal 认证像“大堂登记填表领临时访客卡”；802.1X 则是“刷员工证+人脸核验”的高安闸机！"
    },
    {
      key: "telemetry",
      term: "Telemetry 网络遥测",
      aliases: ["Telemetry", "遥测", "主动推送"],
      full: "Network Telemetry（基于 gRPC/Protobuf 的主动高速监控遥测）",
      stage: "HCIP-Core",
      oneLiner: "新一代网络监控方式：不再靠网管服务器一遍遍轮询追问设备，而是由路由器/交换机按订阅周期或事件变化主动把性能与告警数据高速推送给分析器，轻松实现秒级甚至亚秒级实时观测。",
      analogy: "SNMP 轮询像班主任每隔 5 分钟挨个问同学“发烧没？”；Telemetry 则像智能手环——一旦心率异常或到了整点，立刻毫秒级主动把体检数据推送到医生大屏！"
    },
    {
      key: "fcaps",
      term: "FCAPS 网管模型",
      aliases: ["FCAPS", "网管五大功能"],
      full: "Fault, Configuration, Accounting, Performance, Security（网络管理五大功能模型）",
      stage: "HCIP-Core",
      oneLiner: "国际电信联盟定义的网络管理“五件事”：F 故障管理（哪里断了）、C 配置管理（批量下发改参数）、A 计费管理（算流量账单）、P 性能管理（带宽/CPU 忙不忙）、S 安全管理（谁能登录操作）。",
      analogy: "就像一个大物业管理处的五个岗位：报修电工（F）、装修队（C）、财务收费员（A）、客流统计员（P）、门口保安（S），凑齐才叫专业网管！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * C9-1：华为防火墙安全区域（Zone）、状态检测会话表与 CPCAR 设备加固
     * ====================================================================== */
    {
      id: "core-9-1-firewall-hardening",
      order: 18.1,
      code: "C9-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第9章 网络安全、华为防火墙、VPN 与 VRF",
      title: "企业边界真保安 —— 华为防火墙安全区域、状态检测会话表与 CPCAR 加固",
      subtitle: "看懂为什么 ACL 防不住偷袭，吃透 Local/Trust/DMZ/Untrust 打分与首包建表机制，顺手给路由器大脑装上限流闸机",
      oneGoal: "一句话目标：背熟防火墙四大安全区域优先级与默认全拒绝铁律，讲清首包建会话表原理，并掌握 CPCAR 与协议认证加固。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 8 章我们刚把 IPv6 地址家族、NDP 和 SLAAC/DHCPv6 全部吃透。现在公司准备把整栋办公楼接上公共互联网，老板最担心的不是“上不了网”，而是：<em>“外网黑客顺着网线摸进来删财务库、或者狂发垃圾包把出口路由器 CPU 打到 100% 瘫痪怎么办？”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏰 一、为什么路由器 ACL 不够用？认识安全区域与状态检测</h2>',
        '  <p>前面我们学过用路由器的 <span class="term" data-term="acl">ACL</span> 过滤流量，但它有个致命短板——<strong>没有记忆</strong>。如果只放行内网出去却忘了放行回程包，员工网页打不开；一旦把入方向口子放宽，黑客又能借着同一条规则主动往里偷袭。</p>',
        '  <p>华为防火墙（NGFW）干了两件事彻底解决难题：第一，按可信度把网口放进四大 <span class="term" data-term="fw-zone">防火墙安全区域（Zone）</span>；第二，自带 <span class="term" data-term="stateful-inspection">状态检测与会话表</span>。</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>安全区域（Zone）</th><th>默认优先级</th><th>典型接什么设备</th><th>生活类比</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>Local</strong></td><td><code>100</code>（最高）</td><td>防火墙设备本身（SSH / Ping 自己）</td><td>航站楼总控指挥塔</td></tr>',
        '      <tr><td><strong>Trust</strong></td><td><code>85</code>（高）</td><td>公司内部办公电脑、财务核心内网</td><td>持员工证的办公区</td></tr>',
        '      <tr><td><strong>DMZ</strong></td><td><code>50</code>（中）</td><td>对外公开访问的官网 Web / 邮件服务器</td><td>接待外宾的候机大厅</td></tr>',
        '      <tr><td><strong>Untrust</strong></td><td><code>5</code>（最低）</td><td>连接运营商的公共互联网</td><td>鱼龙混杂的外部马路</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">💡 防火墙默认动作铁律：新版本域间默认全拒绝（deny）！</div>',
        '    <p>别被“优先级高低”误导——在现代华为 USG 防火墙里，不管是高到低（<code>Trust → Untrust</code>）还是低到高（<code>Untrust → Trust</code>），<strong>默认安全策略全部是 <code>deny</code></strong>！必须由管理员明确写出放行规则，第一个包才能建起会话表。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔍 二、零跳跃推演：首包建会话表 + CPCAR 保护设备大脑</h2>',
        '  <p><strong>场景 1 · 员工小王主动打开官网（<code>10.1.1.10 → 203.0.113.5:443</code>）：</strong></p>',
        '  <ol>',
        '    <li><strong>第 1 个包（TCP SYN 首包）：</strong>防火墙先查《会话表》→ 没查到 → 去查安全策略 → 命中管理员配的 <code>permit Trust → Untrust</code> → <strong>立刻在内存写一条会话记录</strong>并放行出站。</li>',
        '    <li><strong>外网回包（<code>203.0.113.5:443 → 10.1.1.10</code>）：</strong>防火墙一看五元组（源目 IP、源目端口、协议）刚好是刚才那条会话的反向回程 → <strong>免查安全策略直接秒放行！</strong></li>',
        '  </ol>',
        '  <p><strong>场景 2 · 黑客主动偷袭（<code>198.51.100.8 → 10.1.1.10:3389</code>）：</strong>查《会话表》无记录 → 当成新首包查安全策略 → 命中默认 <code>deny</code> → <strong>当场丢弃！</strong></p>',
        '  <p><strong>别忘了保护设备自己！</strong>黑客若狂发伪造 ICMP/OSPF 垃圾包把 CPU 打满，全网照样瘫痪。必配三件护身术：① <span class="term" data-term="cpcar">CPCAR 控制平面防攻击</span>（给上送 CPU 的协议包限速）；② <span class="term" data-term="ospf">OSPF</span>/<span class="term" data-term="bgp">BGP</span> 接口开启 MD5/SHA256 认证防伪造邻居；③ 管理平面只留 SSH、关停 Telnet/HTTP。</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 USG 防火墙（入域 + 安全策略）</div>',
        '    <div class="cli-line"><code>[FW] firewall zone trust</code><br/><code>[FW-zone-trust] add interface GigabitEthernet 1/0/1</code><br/><code>[FW] security-policy</code><br/><code>[FW-policy-security] rule name OA_TO_NET</code><br/><code>[FW-policy-security-rule-OA_TO_NET] source-zone trust</code><br/><code>[FW-policy-security-rule-OA_TO_NET] destination-zone untrust</code><br/><code>[FW-policy-security-rule-OA_TO_NET] action permit</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>firewall zone trust</strong>：进入 Trust 安全区域视图</span>',
        '      <span class="cli-word-chip"><strong>add interface</strong>：把内网口划进该区域</span>',
        '      <span class="cli-word-chip"><strong>security-policy</strong>：进入安全策略配置视图</span>',
        '      <span class="cli-word-chip"><strong>rule name OA_TO_NET</strong>：新建一条命名规则</span>',
        '      <span class="cli-word-chip"><strong>action permit</strong>：允许符合条件的流量通过并建会话</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>查活着的连接用 <code>display firewall session table</code>；想删掉误配规则在 <code>security-policy</code> 视图下敲 <code>undo rule name OA_TO_NET</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：既然防火墙把所有未放行流量默认都拒绝，为什么还要给区域打分 100/85/50/5？</strong><br/>',
        '  A：早期老版防火墙曾靠优先级高低区分出站/入站方向；现代华为防火墙已改为显式 <code>security-policy</code>（默认全 <code>deny</code>），但分数依然保留用于标识区域可信级别，且 <strong>Local 固定 100 不可更改</strong>、一个接口同一时刻只能属于一个 Zone。</p>',
        '  <p><strong>Q2：公司对外官网 Web 服务器应该放在 Trust 区还是 DMZ 区？</strong><br/>',
        '  A：必须放在 <strong>DMZ 缓冲区（50 分）</strong>！因为官网必须允许外网访问，一旦被黑客攻破，如果放在 Trust 区黑客就能长驱直入摸到财务库；放在 DMZ 里，防火墙仍会严格拦住 DMZ 主动访问 Trust 内网。</p>',
        '  <p><strong>Q3：CPCAR 限速太小会怎样？</strong><br/>',
        '  A：正常业务报文（如用户上网）走硬件转发芯片不经过 CPU，不受 CPCAR 影响；只有 OSPF Hello、SSH、ARP 等上送 CPU 的协议包走 CPCAR。若把某协议 CPCAR 调得过小，可能导致正常邻居心跳被误丢而断连，一般建议保留基线并按现网告警微调。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>防火墙四大区域默认分值：<strong>Local(100) ＞ Trust(85) ＞ DMZ(50) ＞ Untrust(5)</strong>，现代版本域间默认动作全为 <strong><code>deny</code></strong>。</li>',
        '    <li><strong>状态检测</strong>只让首包查策略，放行后记入《会话表》；回程包命中表项免策略秒放，无记录野包当场拦杀。</li>',
        '    <li>设备自身加固三板斧：<strong>CPCAR 限速防打满 CPU + 路由协议认证 + 管理面收口 SSH</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C9-2）：</strong>大门防住了，那北京总部和上海分公司之间的数据怎么安全穿越公网？一台路由器又怎么隔出两套互不相干的内网？下节拆解 <strong>GRE/IPsec VPN 与 VRF</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-9-1-firewall-hardening",
      vizIntro: "切换 5 步动态图解：亲眼对比四大安全区域分值、员工首包建会话表放行回程、黑客野包秒丢、DMZ 缓冲隔离与 CPCAR 保护 CPU！",
      labId: "lab-core-9-1-firewall-hardening",
      labIntro: "给公司边界防火墙完成 3 项安全配置：把对外官网放进正确安全区、为员工上网放行正确方向的策略，并开启 CPCAR 防攻击限速！",
      quizzes: [
        {
          q: "某公司部署华为 USG 防火墙后，配置了 `Trust → Untrust` 的放行策略。当内网员工访问外网网页时，回程数据包抵达防火墙为什么无需额外配置 `Untrust → Trust` 策略？",
          options: [
            "因为防火墙默认允许 `Untrust → Trust` 方向的所有流量通过",
            "因为防火墙首包放行时生成了动态会话表，回程包命中会话表直接放行",
            "因为 `Untrust` 区域的安全优先级高于 `Trust` 区域",
            "因为网页回程包不经过安全区域检测机制"
          ],
          answer: 1,
          explain: "状态检测防火墙只对连接的「首包」检查安全策略，放行后写入会话表；后续回程包匹配该会话记录直接放行，而外部黑客主动发起的“无会话野包”仍会被拦截。"
        },
        {
          q: "华为防火墙四个经典安全区域的默认优先级从高到低排列，正确的一项是？",
          options: [
            "Trust(100) ＞ Local(85) ＞ DMZ(50) ＞ Untrust(5)",
            "Local(100) ＞ Trust(85) ＞ DMZ(50) ＞ Untrust(5)",
            "Local(100) ＞ DMZ(85) ＞ Trust(50) ＞ Untrust(5)",
            "DMZ(100) ＞ Trust(85) ＞ Untrust(50) ＞ Local(5)"
          ],
          answer: 1,
          explain: "防火墙自身 `Local` 最高为 100，内网可信区 `Trust` 为 85，对外服务器缓冲区 `DMZ` 为 50，公共互联网 `Untrust` 最低为 5。"
        },
        {
          q: "公司一台需要面向互联网提供查询服务的 Web 官网服务器，从最小暴露风险角度应该接入防火墙的哪个安全区域？",
          options: [
            "Local 区",
            "Trust 区",
            "DMZ 区",
            "直接接在核心交换机管理口"
          ],
          answer: 2,
          explain: "DMZ 是专为对外服务器设置的缓冲区：即使官网被攻破，防火墙仍能阻断其主动横向渗透进 Trust 核心内网。"
        },
        {
          q: "黑客向公司边界路由器狂发海量伪造的 ICMP 与 ARP 垃圾报文，导致转发芯片闲置但设备 CPU 飙到 100%、动态路由邻居震荡断连。最对症的防护特性是？",
          options: [
            "开启 CPCAR 对上送 CPU 的协议报文进行分类限速保护",
            "关闭路由器所有物理接口",
            "把路由器管理密码改成更长的字符串",
            "在内网电脑上配置静态 ARP"
          ],
          answer: 0,
          explain: "CPCAR（控制平面承诺访问速率）专门给上送 CPU 处理的各类协议报文设置限速闸门，防止洪水包打瘫设备大脑。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C9-2：GRE / IPsec VPN 加密隧道与 VRF 虚拟路由转发隔离
     * ====================================================================== */
    {
      id: "core-9-2-vpn-vrf",
      order: 18.2,
      code: "C9-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第9章 网络安全、华为防火墙、VPN 与 VRF",
      title: "在公网挖私密加密地道 & 一机切多表 —— GRE/IPsec VPN 与 VRF 隔离",
      subtitle: "分清透明袋 GRE 与防弹车 IPsec(ESP) 的分工，掌握企业黄金组合 GRE over IPsec，再用 VRF 让两套撞号内网互不串门",
      oneGoal: "一句话目标：能按需求在 GRE、IPsec AH/ESP 与 GRE over IPsec 间准确选型，并理解 VRF 如何隔离多张独立路由表。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上一节（C9-1）我们给总部边界装上了“带记忆的智慧保安”华为防火墙。但今天公司新开了上海分公司：两地之间租物理专线太贵，走普通公网宽带又怕机密财务报表被半路偷看；更头疼的是，总部机房只买了 1 台核心路由器，却要同时隔离“办公网 OA”和“工厂生产网 PROD”——而且两边都用了 <code>192.168.10.0/24</code>！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔐 一、GRE vs IPsec VPN：透明塑料袋与重型防弹运钞车</h2>',
        '  <p>在公共互联网上拉一条“看不见的点对点专线”，靠的就是 <strong>VPN（虚拟专用网络）</strong>。两大经典技术各有绝活：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>VPN 技术</th><th>能跑组播 / OSPF 吗？</th><th>是否加密防窃听？</th><th>兼容 NAT 吗？</th><th>实战定位</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><span class="term" data-term="gre-vpn">GRE 隧道</span></td><td>✅ 啥协议都能装</td><td>❌ <strong>纯明文</strong></td><td>✅ 兼容</td><td>内部协议穿透，极少裸跑公网</td></tr>',
        '      <tr><td><span class="term" data-term="ipsec-vpn">IPsec (AH)</span></td><td>❌ 不支持组播</td><td>❌ 不加密（仅防篡改）</td><td>❌ 不兼容 NAT</td><td>仅需完整性校验的少数场景</td></tr>',
        '      <tr><td><span class="term" data-term="ipsec-vpn">IPsec (ESP)</span></td><td>❌ 默认不支持组播</td><td>✅ <strong>强加密 + 防篡改</strong></td><td>✅ 支持 NAT-T</td><td>总部↔分支纯数据加密</td></tr>',
        '      <tr><td><strong>GRE over IPsec</strong></td><td>✅ <strong>能跑 OSPF/组播</strong></td><td>✅ <strong>ESP 全程加密！</strong></td><td>✅ 支持 NAT-T</td><td><strong>企业黄金组合</strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">💡 生活类比：先装进防水袋，再锁进防弹运钞车！</div>',
        '    <p><code>GRE</code> 像透明防水袋——连“活物”（OSPF 组播心跳）都能装进去跨河，但路人一眼就能看穿袋里写的字；<code>IPsec ESP</code> 像防弹运钞车——防偷窥又防调包，但默认不拉组播。企业最爱 <strong>GRE over IPsec</strong>：先把内部 IP + OSPF 装进 GRE 袋子，再把整个 GRE 包塞进 ESP 运钞车！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏢 二、零跳跃推演：VRF 把一台路由器切成两张平行宇宙</h2>',
        '  <p>假设核心路由器 R1 上同时接了 <code>GE0/0/1</code>（办公网 OA：<code>192.168.10.0/24</code>）和 <code>GE0/0/2</code>（生产网 PROD：也叫 <code>192.168.10.0/24</code>）：</p>',
        '  <ol>',
        '    <li><strong>没配 VRF 时：</strong>R1 只有一张全局路由表，两个接口 IP 撞号，当场报错 <code>The address already exists</code>！</li>',
        '    <li><strong>配好 <span class="term" data-term="vrf">VRF 虚拟路由转发实例</span> 后：</strong>在 R1 里新建两本独立账本——<code>ip vpn-instance OA</code> 与 <code>ip vpn-instance PROD</code>，分别把两个接口绑进去。从此 OA 包只查 OA 表，PROD 包只查 PROD 表，<strong>彻底隔离且允许网段完全重叠！</strong></li>',
        '  </ol>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 VRP（建 VRF 实例 + 绑接口 + 查独立表）</div>',
        '    <div class="cli-line"><code>[R1] ip vpn-instance OA</code><br/><code>[R1-vpn-instance-OA] route-distinguisher 65001:1</code><br/><code>[R1] interface GigabitEthernet 0/0/1</code><br/><code>[R1-GigabitEthernet0/0/1] ip binding vpn-instance OA</code><br/><code>&lt;R1&gt; display ip routing-table vpn-instance OA</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>ip vpn-instance OA</strong>：新建名为 OA 的虚拟路由表</span>',
        '      <span class="cli-word-chip"><strong>route-distinguisher</strong>：给实例贴唯一身份证号 RD</span>',
        '      <span class="cli-word-chip"><strong>ip binding vpn-instance</strong>：把网口划归 OA 专属</span>',
        '      <span class="cli-word-chip"><strong>display ... vpn-instance OA</strong>：只查看 OA 这张独立表</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>踩坑提醒：</strong>执行 <code>ip binding vpn-instance</code> 会清空该接口原有 IP 地址！务必先绑 VRF 再配 IP；想撤销就敲 <code>undo ip binding vpn-instance OA</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：IPsec 里的 IKE 是干嘛的？和 ESP 有什么区别？</strong><br/>',
        '  A：<code>IKE</code>（互联网密钥交换）负责在正式传数据前“敲门对暗号、商量加密算法并自动换钥匙”；钥匙换好后，真正扛着业务数据跑路加密的是 <code>ESP</code> 协议。</p>',
        '  <p><strong>Q2：既然有 IPsec，为什么还有人用 GRE over IPsec，而不是反过来 IPsec over GRE？</strong><br/>',
        '  A：反过来就把加密后的报文再套一层明文 GRE，虽然也能用，但通常优先 <code>GRE over IPsec</code>——因为 OSPF/组播包先由 GRE 封装成普通的单播 IP 包（目的 IP 是对端公网隧道口），再统一交给 IPsec ESP 加密保护，连隧道内路由信令都一起锁死防偷窥。</p>',
        '  <p><strong>Q3：VRF 和前面学过的 VLAN 有什么区别？</strong><br/>',
        '  A：VLAN 是<strong>二层交换机</strong>切隔离广播域；VRF 是<strong>三层路由器</strong>切独立路由表与转发表，不仅隔离二层，连三层路由和相同网段 IP 都能完全隔离！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>GRE</strong> 能装组播/OSPF 但纯明文；<strong>IPsec ESP</strong> 强加密防篡改并兼容 NAT；两者结合的 <strong>GRE over IPsec</strong> 是跨公网黄金方案。</li>',
        '    <li><strong>AH</strong> 只校验防篡改、不加密且不兼容 NAT，实战 99% 首选 <strong>ESP</strong>。</li>',
        '    <li><strong>VRF（<code>ip vpn-instance</code>）</strong>把一台物理路由器切出多张独立路由表，允许重叠私网段彻底隔离不串门。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C10-1）：</strong>安全通道建好了，可要是公司唯一的出口网关路由器半夜电源烧毁怎么办？下节拆解让员工零感知切换的 <strong>VRRP 双网关热备</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-9-2-vpn-vrf",
      vizIntro: "切换 5 步动态图解：对比 GRE 明文袋、IPsec ESP 防弹车、GRE over IPsec 双层打包，再亲眼看 VRF 如何让两套撞号的 192.168.10.0/24 在同一台路由器里互不串门！",
      labId: "lab-core-9-2-vpn-vrf",
      labIntro: "帮总部完成 3 项架构升级：为跨公网跑 OSPF 的分支选对 VPN 组合、选对加密协议并启用 VRF 隔离办公网与生产网！",
      quizzes: [
        {
          q: "北京总部和上海分支希望通过公共互联网建立 VPN，同时满足「支持动态运行 OSPF 组播路由」与「对财务数据进行高强度加密防窃听」。最合适的方案是？",
          options: [
            "仅部署普通 GRE 隧道",
            "仅部署 IPsec AH 传输模式",
            "部署 GRE over IPsec 组合（ESP 协议）",
            "关闭两端 NAT 并直接明文转发"
          ],
          answer: 2,
          explain: "GRE 支持封装 OSPF 组播但不加密；IPsec ESP 提供强加密与防篡改但默认不支持组播。GRE over IPsec（ESP）兼顾两者。"
        },
        {
          q: "关于 IPsec 协议簇中的 AH 与 ESP，下列对比哪一项准确？",
          options: [
            "AH 加密数据且兼容 NAT，ESP 不加密数据",
            "ESP 提供数据加密与防篡改并支持 NAT 穿越，AH 不加密且不兼容 NAT",
            "AH 和 ESP 都专门用来替代 OSPF 选路",
            "IKE 负责加密每一个业务数据包，ESP 只负责协商密钥"
          ],
          answer: 1,
          explain: "AH 校验了外层 IP 头（含源目 IP），经过 NAT 改地址后校验必然失败，且不提供加密；ESP 既加密又防篡改且支持 NAT-T，是实战主力。"
        },
        {
          q: "在一台物理路由器上执行 `ip binding vpn-instance OA` 把接口加入 VRF 实例后，需要格外注意什么操作细节？",
          options: [
            "该命令会自动清除接口上原有的 IP 地址，绑定后必须重新配置 IP",
            "该命令会自动把整个路由器重启",
            "绑定后该接口再也不能使用 `192.168.x.x` 网段",
            "必须在全局路由表里删除所有直连路由才能生效"
          ],
          answer: 0,
          explain: "在华为设备上将接口绑定到 VRF 实例会清空接口原有三层 IP 配置，因此标准顺序是先建 VRF → 绑接口 → 再配 IP。"
        },
        {
          q: "公司核心路由器需同时接入「办公网 OA」与「生产网 PROD」，两者都使用了 `192.168.10.0/24` 网段且严禁互访。在不添购硬件的前提下应该用？",
          options: [
            "配置两个不同 VRF（`ip vpn-instance`）分别绑定对应接口",
            "把两边网口划入同一个 Access VLAN",
            "在接口上同时配置两个相同的 IP 地址",
            "配置一条 `0.0.0.0/0` 静态缺省路由"
          ],
          answer: 0,
          explain: "VRF 为每个业务实例维护独立的路由表与转发表，天然支持不同业务使用完全重叠的私网 IP 而不冲突、不串门。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C10-1：VRRP 虚拟网关、主备抢占、上行链路追踪与负载分担
     * ====================================================================== */
    {
      id: "core-10-1-vrrp",
      order: 19.1,
      code: "C10-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第10章 网络高可靠性：VRRP 与 BFD",
      title: "一台网关坏了全公司不断网 —— VRRP 虚拟替身 IP、Track 追踪与负载分担",
      subtitle: "让 R1 和 R2 共用同一个替身网关 IP，用 track interface 斩断上行断纤黑洞，再开双备份组拒绝备机吃灰",
      oneGoal: "一句话目标：吃透 VRRP 优先级选举与抢占机制，必配 track interface 消灭上行断纤黑洞，并会设计双组互为主备负载分担。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 9 章我们把边界安全与跨城加密隧道全修好了。可现实中还有个最尴尬的事故：<em>“防火墙和专线都好好的，偏偏那台唯一的部门网关路由器半夜电源炸了——全楼 300 台电脑全部提示无法连接网关！”</em>总不能半夜挨个去改 300 台电脑的网关 IP 吧？</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏥 一、VRRP 替身网关：两台路由器共用一个「1 号值班席」</h2>',
        '  <p><span class="term" data-term="vrrp">VRRP（虚拟路由冗余协议）</span> 把两台物理路由器 <code>R1</code>、<code>R2</code> 编进同一个备份组（如 <code>VRID 1</code>），共同对外扮演一个<strong>虚拟网关 IP（VIP，如 <code>192.168.10.254</code>）</strong>。员工电脑网关永远只填这个 VIP！</p>',
        '  <ul>',
        '    <li><strong>谁当 Master（主）？</strong>比优先级（范围 <code>1~254</code>，默认 <code>100</code>，<strong>越大越优</strong>；若同分比接口 IP 越大越优）。</li>',
        '    <li><strong>心跳怎么发？</strong>Master 每隔 <code>1 秒</code> 向组播地址 <strong><code>224.0.0.18</code></strong> 发通告喊“我还活着”。</li>',
        '    <li><strong>抢占（Preempt）：</strong>默认<strong>开启</strong>！主机修好复活后会自动夺回 Master 宝座；工程上常配 <strong>延迟抢占（如 20 秒）</strong>，等路由表收敛完再稳稳接班。</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏥 生活类比：永远亮灯的「1 号急诊窗口」</div>',
        '    <p>病人只认窗台牌子「1 号窗口（VIP）」。平时张医生（Master，120 分）坐镇接诊；张医生突然离席，李医生（Backup，100 分）立刻拉椅子坐进 1 号窗口继续看病——排队的病人完全不用换队伍！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🕳️ 二、零跳跃推演：消灭「上行断纤黑洞」与双组负载分担</h2>',
        '  <p><strong>经典致命坑：</strong>假如挖掘机挖断了 <code>R1</code> 背后的外网光纤 <code>GE0/0/1</code>，但 <code>R1</code> 电源没断、内网口还在欢快发 VRRP 心跳！这时 <code>R2</code> 以为老大很健康绝不敢接班，员工流量全砸向 <code>R1</code> 后石沉大海——这就是<strong>流量黑洞</strong>！</p>',
        '  <p><strong>破解计算（<span class="term" data-term="vrrp-track">VRRP 上行链路追踪</span>）：</strong>在 <code>R1</code> 配置 <code>vrrp vrid 1 track interface GE0/0/1 reduced 30</code>：<br/>',
        '  • 正常时：<code>R1 = 120</code> ＞ <code>R2 = 100</code> → <code>R1</code> 当 Master；<br/>',
        '  • <code>GE0/0/1</code> 断开瞬间：<code>R1 = 120 - 30 = 90</code> ＜ <code>R2 = 100</code> → <code>R1</code> 主动让位，<code>R2</code> 接管流量！</p>',
        '  <p><strong>别让备机吃灰（<span class="term" data-term="vrrp-lb">VRRP 负载分担</span>）：</strong>建两个组——<code>VRID 1</code>（VLAN 10 网关）：R1 主(120) / R2 备(100)；<code>VRID 2</code>（VLAN 20 网关）：R2 主(120) / R1 备(100)。平时各扛一半，一台挂了另一台全接盘！</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 VRP（配 VRRP 虚拟网关 + Track 降级）</div>',
        '    <div class="cli-line"><code>[R1-GigabitEthernet0/0/0] vrrp vrid 1 virtual-ip 192.168.10.254</code><br/><code>[R1-GigabitEthernet0/0/0] vrrp vrid 1 priority 120</code><br/><code>[R1-GigabitEthernet0/0/0] vrrp vrid 1 preempt-mode timer delay 20</code><br/><code>[R1-GigabitEthernet0/0/0] vrrp vrid 1 track interface GigabitEthernet0/0/1 reduced 30</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>vrid 1</strong>：加入 1 号 VRRP 备份组</span>',
        '      <span class="cli-word-chip"><strong>virtual-ip</strong>：设定全组共用的虚拟网关 IP</span>',
        '      <span class="cli-word-chip"><strong>priority 120</strong>：优先级设为 120（默认 100，大优）</span>',
        '      <span class="cli-word-chip"><strong>timer delay 20</strong>：故障恢复后延迟 20 秒再抢回主位</span>',
        '      <span class="cli-word-chip"><strong>track ... reduced 30</strong>：上行口断了自扣 30 分让位</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>查主备状态敲 <code>display vrrp brief</code>；想撤销监视敲 <code>undo vrrp vrid 1 track interface GigabitEthernet0/0/1</code>。记住：扣分值必须足够大（如 <code>120-30=90 &lt; 100</code>），扣太少（比如只扣 10）没用！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 VRRP 优先级范围通常配 1~254，而不是 0 或 255？</strong><br/>',
        '  A：这两个数字是保留特权号！<code>0</code> 代表 Master 主动发“辞职退位包”让备机立刻上位；<code>255</code> 则是“虚拟 IP 刚好等于某台路由器物理接口真实 IP（IP 地址拥有者）”时自动锁死的最高分。</p>',
        '  <p><strong>Q2：如果 R1 优先级 120、R2 优先级 100，我把 Track 扣分只设成 15，会怎样？</strong><br/>',
        '  A：上行口断后 R1 变 <code>120 - 15 = 105</code>，依然比 R2 的 100 高！R1 还是死活不让位，黑洞照样发生！所以扣分一定要满足 <code>主优先级 - reduced &lt; 备优先级</code>。</p>',
        '  <p><strong>Q3：VRRP 能防止 R1 后面的「更远一跳」运营商机房故障吗？</strong><br/>',
        '  A：光靠 <code>track interface</code> 只能发现直连上行口 down；若想感知对端远跳断纤，就要结合下一节（C10-2）的 <strong>BFD 联动</strong>！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>VRRP</strong> 让两台路由器共用一个虚拟网关 IP（VIP），心跳发往 <code>224.0.0.18</code>，优先级默认 100（大优）。</li>',
        '    <li>防上行断纤黑洞必配 <strong><code>track interface ... reduced</code></strong>，且务必算准扣分后低于备机优先级。</li>',
        '    <li>多备份组<strong>互为主备（负载分担）</strong>能让两台路由器平时各扛一半流量，绝不浪费备机算力。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C10-2）：</strong>VRRP 默认要等约 <code>3.6 秒</code> 没听到心跳才切换，OSPF 甚至要等 <code>40 秒</code>！下节带你装上 30~50ms 级心电监护仪 <strong>BFD 双向转发检测</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-10-1-vrrp",
      vizIntro: "切换 5 步动态图解：亲眼见证 VRRP 替身网关主备选举、没配 Track 的上行断纤黑洞、配好 Track 扣分自动让位、以及双组负载分担！",
      labId: "lab-core-10-1-vrrp",
      labIntro: "R1 优先级 120、R2 优先级 100。请填写员工电脑网关、给 R1 配对足够大的 Track 扣分值并选对负载分担方案，防止挖掘机挖断光纤变黑洞！",
      quizzes: [
        {
          q: "某部门部署 VRRP 双网关：R1 优先级 `120`（Master），R2 优先级 `100`（Backup）。当 R1 的上行光纤 `GE0/0/1` 被挖断但 R1 电源正常时，若未配置任何追踪机制，会出现什么现象？",
          options: [
            "R2 立刻自动感知到外网断纤并抢占成为 Master",
            "R1 继续向内网发心跳霸占 Master，员工流量被送往 R1 后丢弃形成流量黑洞",
            "所有员工电脑自动切换为直连 R2 的物理接口 IP",
            "R1 自动把自己的优先级降为 0 并重启"
          ],
          answer: 1,
          explain: "未配置 Track 或 BFD 联动时，R1 仍会正常发送 VRRP 通告，R2 无法得知 R1 上行已断，流量持续砸向 R1 形成黑洞。"
        },
        {
          q: "在上一题拓扑（R1=120，R2=100）中，要在 R1 上配置 `vrrp vrid 1 track interface GE0/0/1 reduced X`，参数 `X` 设为以下哪个值才能确保断纤时成功让位给 R2？",
          options: [
            "10",
            "15",
            "20",
            "30"
          ],
          answer: 3,
          explain: "扣 10 剩 110、扣 15 剩 105 都仍大于 100；扣 20 剩 100 会进入同分比接口 IP 的不确定状态；只有扣 30 降到 90（严格小于 100）才能确保稳稳让位。"
        },
        {
          q: "VRRP 备份组中，员工 PC 的「默认网关 IP 地址」应该配置为？",
          options: [
            "R1 的物理接口 IP",
            "R2 的物理接口 IP",
            "VRRP 组对外通告的虚拟 IP（VIP）",
            "组播地址 `224.0.0.18`"
          ],
          answer: 2,
          explain: "PC 只认虚拟网关 IP（VIP），无论背后哪台物理路由器值班，终端网络配置全程零改动。"
        },
        {
          q: "公司有两台高端出口路由器 R1 与 R2，希望平时两台设备都能分担流量、避免备机长期闲置，同时互为备份。最标准的设计是？",
          options: [
            "建立两个 VRRP 组，VLAN 10 组 R1 主/R2 备，VLAN 20 组 R2 主/R1 备",
            "关闭 VRRP，让员工随机填写 R1 或 R2 的物理 IP",
            "把两台路由器的物理接口配成同一个 IP 地址",
            "只建立一个 VRRP 组并把两台优先级都设为 255"
          ],
          answer: 0,
          explain: "多备份组互为主备（VRRP 负载分担）可同时达成负载均衡与双机冗余高可用。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C10-2：BFD 双向转发检测与联动 VRRP / OSPF / BGP / 静态路由
     * ====================================================================== */
    {
      id: "core-10-2-bfd",
      order: 19.2,
      code: "C10-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 14 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第10章 网络高可靠性：VRRP 与 BFD",
      title: "30~50ms 级心电监护仪 —— BFD 双向转发检测原理与全协议联动",
      subtitle: "告别 3.6 秒、40 秒和 180 秒的慢吞吞超时！学会计算检测周期并把 BFD 外挂到 VRRP、OSPF、BGP 和静态路由",
      oneGoal: "一句话目标：记住 BFD 本地/远端标识符对应规则与检测时间公式，分清 BFD “只报警不算路”的定位及四大联动场景。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上一节（C10-1）我们学会了用 VRRP 双网关热备防宕机。但默认 VRRP 要等约 <strong>3.6 秒</strong> 没听到心跳才切换，<span class="term" data-term="ospf">OSPF</span> 要等 <strong>40 秒</strong>，<span class="term" data-term="bgp">BGP</span> 甚至要等 <strong>180 秒</strong>，而 <span class="term" data-term="static-route">静态路由</span> 隔着一台交换机根本不知道对端已经断网！对视频会议和银行交易来说，断 3 秒就足以让业务掉线报警。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>💓 一、BFD：给关键链路装上通用「高频心电监护仪」</h2>',
        '  <p><span class="term" data-term="bfd">BFD（双向转发检测）</span> 自己<strong>不算路、不建路由表</strong>！它是一套极轻量的通用快检外挂：两台设备之间每隔几十毫秒互发一个极小的心跳包，一旦连续几次收不到回应，立刻向绑定的上层协议拉响警报秒切备线！</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>协议 / 机制</th><th>默认故障发现时间</th><th>联动 BFD 后</th><th>用户体感</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><span class="term" data-term="vrrp">VRRP</span> 网关</td><td>约 3.6 秒</td><td><strong>30 ~ 50 ms</strong></td><td>高清视频会无卡顿</td></tr>',
        '      <tr><td><span class="term" data-term="ospf">OSPF</span> 路由</td><td>约 40 秒（4×10s）</td><td><strong>亚百毫秒级</strong></td><td>网页不会转圈半分钟</td></tr>',
        '      <tr><td><span class="term" data-term="bgp">BGP</span> 边界</td><td>约 180 秒</td><td><strong>亚百毫秒级</strong></td><td>跨城专线故障瞬切</td></tr>',
        '      <tr><td><span class="term" data-term="static-route">静态路由</span></td><td>不感知远端断开！</td><td><strong>毫秒级自动撤主路由</strong></td><td>死路牌变聪明</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">💓 生活类比：重症监护室的脉搏警报器</div>',
        '    <p>医生（OSPF/BGP/VRRP）不可能每 10 毫秒自己趴在床边摸一次脉搏；于是给病人夹一个 <strong>BFD 心电监护仪</strong>，一旦连续 3 次没测到心跳，监护仪“嘀嘀嘀”瞬间摇铃，值班医生 50 毫秒内立刻切备用呼吸机！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧮 二、零跳跃推演：BFD 标识符对接 &amp; 检测时间算账</h2>',
        '  <p><strong>1. 静态 BFD 会话最容易敲错的坑——标识符交叉对应！</strong><br/>',
        '  R1 上的 <code>discriminator local 10</code> 与 <code>remote 20</code>，到了对端 R2 上必须<strong>刚好反过来</strong>：<code>local 20</code> 与 <code>remote 10</code>！配顺了（两边都 local 10）会话永远起不来！</p>',
        '  <p><strong>2. 检测时间计算公式：</strong><code>实际检测时间 = 协商后的发送/接收间隔 × detect-multiplier（检测倍数）</code><br/>',
        '  例如配置 <code>min-tx-interval 10</code>（10 毫秒发一次）、<code>min-rx-interval 10</code>、<code>detect-multiplier 3</code>：<br/>',
        '  <code>10 ms × 3 = 30 ms</code>（连续 3 次没收到就判定断链报警！）。</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 VRP（建静态 BFD + 联动静态路由）</div>',
        '    <div class="cli-line"><code>[R1] bfd</code><br/><code>[R1] bfd R1_TO_R2 bind peer-ip 10.1.12.2</code><br/><code>[R1-bfd-session-R1_TO_R2] discriminator local 10</code><br/><code>[R1-bfd-session-R1_TO_R2] discriminator remote 20</code><br/><code>[R1-bfd-session-R1_TO_R2] commit</code><br/><code>[R1] ip route-static 192.168.2.0 24 10.1.12.2 track bfd-session R1_TO_R2</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>bfd</strong>：开启全局 BFD 功能总开关</span>',
        '      <span class="cli-word-chip"><strong>bind peer-ip</strong>：指定要监护的对端 IP</span>',
        '      <span class="cli-word-chip"><strong>local / remote</strong>：本端与远端标识符（两端交叉！）</span>',
        '      <span class="cli-word-chip"><strong>commit</strong>：提交生效（漏敲这句不启动！）</span>',
        '      <span class="cli-word-chip"><strong>track bfd-session</strong>：把静态路由绑到该监护仪</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障金句：</strong>查会话状态敲 <code>display bfd session all</code>，正常必须显示 <strong><code>Up</code></strong>；如果是 <code>Down</code>，优先检查两端 <code>local/remote</code> 有没有反过来以及有没有漏敲 <code>commit</code>！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么给 OSPF、BGP 配动态 BFD 不用手工写 local/remote，静态路由却要写？</strong><br/>',
        '  A：OSPF/BGP 自己会先建邻居，顺带自动协商生成 BFD 会话标识符；而静态路由没有邻居握手协议，所以需要管理员手工建好静态 BFD 并敲 <code>commit</code>。</p>',
        '  <p><strong>Q2：BFD 和网线本身的物理灯灭（Loss of Signal）检测有什么区别？</strong><br/>',
        '  A：如果两台路由器之间隔着一台二层交换机，交换机右侧光纤断了，左侧路由器网口灯依然常亮！BFD 是端到端三层心跳，隔着交换机甚至跨多跳一样能 30ms 秒级发现故障。</p>',
        '  <p><strong>Q3：检测间隔是不是越小越好，比如全网统一调成 3 毫秒？</strong><br/>',
        '  A：不是！间隔过小在设备轻微忙或短暂抖动时容易产生“误报闪断”，反而导致全网路由震荡。企业网通常结合硬件能力设为 <code>10ms~100ms × 3</code>（30~300ms）。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>BFD</strong> 是极轻量通用快检外挂（不算路），把 VRRP/OSPF/BGP/静态路由故障检测提速到 <strong>30~50ms 级</strong>。</li>',
        '    <li>静态 BFD 三大铁律：<strong>全局开 <code>bfd</code> + 两端 <code>local/remote</code> 交叉对应 + 务必敲 <code>commit</code></strong>。</li>',
        '    <li>检测时间 = <strong>收发间隔 × 检测倍数</strong>，隔着交换机也能穿透检测端到端断链。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C11-1）：</strong>我们把高可靠性补完了！接下来进入 HCIP-Core 收官章第 11 章：50 个部门怎么只用 1 台中心 DHCP 服务器，以及现代网管协议怎么从 SNMP 进化到 Telemetry！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-10-2-bfd",
      vizIntro: "切换 5 步动态图解：直观对比传统超时与 BFD 30ms 脉搏、穿透中间交换机抓出远端断纤、local/remote 交叉对接与联动四大协议！",
      labId: "lab-core-10-2-bfd",
      labIntro: "R1 已配 local 10 / remote 20，请帮对端 R2 配对标识符、算出 10ms × 3 的检测时间并勾选正确的静态路由联动动作！",
      quizzes: [
        {
          q: "关于 BFD（双向转发检测）的定位与能力，下列描述最准确的一项是？",
          options: [
            "BFD 是一套独立的动态路由协议，可以完全替代 OSPF 和 BGP",
            "BFD 仅负责毫秒级双向连通性检测，检测到故障后联动 VRRP/OSPF/BGP/静态路由快速切换",
            "BFD 只能在两台设备直连时生效，中间隔着交换机就会失效",
            "BFD 默认每隔 40 秒发送一次检测包，比 OSPF Hello 更省带宽"
          ],
          answer: 1,
          explain: "BFD 本身不计算路由，是极轻量的通用快检外挂，可单跳或多跳穿透交换机运行，把故障感知压进几十毫秒级。"
        },
        {
          q: "R1 上的静态 BFD 会话配置了 `discriminator local 10` 和 `discriminator remote 20`。为了使 BFD 会话正常进入 `Up` 状态，对端 R2 应如何配置？",
          options: [
            "local 10，remote 20（与 R1 保持完全一致）",
            "local 20，remote 10（与 R1 交叉对应），并执行 `commit`",
            "只需配置 `local 10`，无需配置 `remote`",
            "在 R2 上关闭全局 `bfd` 命令防止冲突"
          ],
          answer: 1,
          explain: "静态 BFD 两端本地/远端标识符必须镜像交叉对应，且华为 VRP 必须执行 `commit` 提交生效。"
        },
        {
          q: "某链路两端 BFD 协商后的接收/发送间隔均为 `15 ms`，检测倍数 `detect-multiplier` 设为 `3`。则该链路的 BFD 故障检测时间约为？",
          options: [
            "15 ms",
            "18 ms",
            "45 ms",
            "3.6 秒"
          ],
          answer: 2,
          explain: "BFD 故障检测时间 = 协商收发间隔 × 检测倍数 = `15 ms × 3 = 45 ms`。"
        },
        {
          q: "两条出口路由器之间隔着一台二层交换机跑静态路由。当对端交换机到备机的光纤突然断掉时，本端路由器物理口依然显示 `UP`。怎样才能毫秒级自动撤回主静态路由？",
          options: [
            "在静态路由后挂载 `track bfd-session` 联动 BFD 检测",
            "把静态路由优先级从 60 改为 255",
            "重启本端路由器",
            "关闭二层交换机的生成树协议"
          ],
          answer: 0,
          explain: "静态路由本身无法感知隔着交换机的远端故障；通过 `track bfd-session` 联动 BFD 后，会话一变 Down 主静态路由立刻撤销，流量秒切备用路由。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C11-1：DHCP Relay 跨网段中继与网管演进（FCAPS / SNMP / NETCONF / Telemetry）
     * ====================================================================== */
    {
      id: "core-11-1-dhcp-relay-nms",
      order: 20.1,
      code: "C11-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第11章 网络服务、大型园区 WLAN 与企业数通方案",
      title: "50 个部门共用 1 台 DHCP & 网管进化史 —— DHCP Relay、FCAPS 与 Telemetry",
      subtitle: "让广播领号请求轻松穿过路由器找中心服务器，再从 FCAPS 五大功能看懂 SNMP → NETCONF → Telemetry 三代进化",
      oneGoal: "一句话目标：吃透 DHCP Relay 的 giaddr 选池原理，记住 FCAPS 五大网管功能，并能按场景区分 SNMP、NETCONF 与 Telemetry。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 10 章我们用 VRRP + BFD 把核心链路修得毫秒级不断网。现在进入 HCIP-Core 收官章：公司有 <strong>50 个部门子网、上千台设备</strong>，既不可能给每个部门摆一台 DHCP 服务器，也不能靠运维天天 SSH 登进去挨个盯 CPU！今天一次搞定“集中自动发 IP”与“全网自动化网管进化史”。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📮 一、DHCP Relay 中继：帮广播请求“搭便车”穿过路由器</h2>',
        '  <p>前面我们学过 <span class="term" data-term="dhcp">DHCP</span> 自动领 IP，但新电脑发出的 Discover 报文是<strong>二层广播</strong>，而 <span class="term" data-term="router">路由器</span> 默认绝不转发广播！解决办法是在每个部门网关接口开启 <strong><span class="term" data-term="dhcp-relay">DHCP Relay 中继</span></strong>：</p>',
        '  <ol>',
        '    <li><strong>员工广播喊话：</strong>研发部 PC（<code>0.0.0.0</code>）发广播“谁能给我一个 IP？”。</li>',
        '    <li><strong>网关拦截改写（核心！）：</strong>研发网关（<code>10.1.10.254</code>）收下后改成<strong>单播</strong>发给机房唯一那台中心 DHCP 服务器（<code>10.1.100.10</code>），并把自己的网关 IP <strong><code>10.1.10.254</code> 写进报文的 <code>giaddr</code> 字段</strong>！</li>',
        '    <li><strong>服务器精准挑池：</strong>中心服务器一看 <code>giaddr = 10.1.10.254</code>，立刻知道这是研发部的请求，从 <code>10.1.10.0/24</code> 地址池挑一个空闲 IP 原路回发！</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📮 生活类比：每栋宿舍楼下的「代收宿管阿姨」</div>',
        '    <p>新同学不用跑几公里去校外快递总站（中心 DHCP），只需在 10 号楼下喊一声；宿管阿姨（Relay）在申请单上写明“10 号楼”（<code>giaddr</code>），顺路送到总站再把门牌号带回来！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 VRP（部门网关开启 DHCP Relay）</div>',
        '    <div class="cli-line"><code>[GW] dhcp enable</code><br/><code>[GW] interface Vlanif 10</code><br/><code>[GW-Vlanif10] ip address 10.1.10.254 24</code><br/><code>[GW-Vlanif10] dhcp select relay</code><br/><code>[GW-Vlanif10] dhcp relay server-ip 10.1.100.10</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>dhcp enable</strong>：打开全局 DHCP 总开关</span>',
        '      <span class="cli-word-chip"><strong>dhcp select relay</strong>：本网关工作在中继模式</span>',
        '      <span class="cli-word-chip"><strong>dhcp relay server-ip</strong>：指定中心 DHCP 服务器单播 IP</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障提示：</strong>必须确保部门网关与中心 DHCP 服务器之间<strong>三层路由双向可达</strong>！查看中继统计敲 <code>display dhcp relay statistics</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📡 二、网管进化史：FCAPS 五大功能与三代协议对比</h2>',
        '  <p>管好上千台设备离不开 <span class="term" data-term="fcaps">FCAPS 网管模型</span> 的五件事：<strong>F 故障、C 配置、A 计费、P 性能、S 安全</strong>。对应的网管协议进化了三代：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>协议代际</th><th>工作方式</th><th>数据格式 / 特点</th><th>最擅长干什么</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>第 1 代：<span class="term" data-term="snmp">SNMP</span></strong>（v1/v2c/v3）</td><td>网管定时轮询 + 设备 Trap 告警</td><td>OID/MIB 树结构，v3 支持加密认证</td><td>监控设备 CPU、端口 UP/DOWN 与收告警</td></tr>',
        '      <tr><td><strong>第 2 代：<span class="term" data-term="netconf">NETCONF</span> / RESTCONF</strong></td><td>客户端主动调用下发</td><td>YANG 数据模型 + XML/JSON，支持事务回滚</td><td>自动化批量下发与修改设备配置</td></tr>',
        '      <tr><td><strong>第 3 代：<span class="term" data-term="telemetry">Telemetry</span></strong></td><td><strong>设备主动高速推送</strong></td><td>gRPC / Protobuf 二进制，亚秒级实时</td><td>大型云网秒级性能采集与故障定位</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：50 个部门都把请求转发给同一台 DHCP 服务器，服务器怎么知道该发哪个网段的 IP？</strong><br/>',
        '  A：全靠中继网关写入报文的 <strong><code>giaddr</code> 字段</strong>（就是收到广播的那个网关接口 IP）。服务器按 <code>giaddr</code> 匹配对应网段的地址池，绝不会给研发部误发财务部的 IP。</p>',
        '  <p><strong>Q2：为什么现在大型云网监控越来越喜欢 Telemetry，而不只用 SNMP 轮询？</strong><br/>',
        '  A：SNMP 轮询是网管“一遍遍问设备”，设备越多、采集越密，网管和设备 CPU 压力越大，通常只能分钟级采样；Telemetry 是设备“主动高速推”，轻松做到秒级甚至亚秒级，抓瞬时丢包和微突发特别准！</p>',
        '  <p><strong>Q3：SNMP v1/v2c 和 v3 最大区别是什么？</strong><br/>',
        '  A：v1 和 v2c 传输团体名是<strong>明文</strong>，安全风险高；<strong>SNMPv3</strong> 增加了身份认证与数据加密机制，生产网强烈建议使用 v3。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>DHCP Relay</strong> 把广播领号请求改写为单播并填入网关 IP（<code>giaddr</code>），让 1 台中心服务器轻松服务 50 个部门网段。</li>',
        '    <li><strong>FCAPS</strong> 概括网管五大核心：故障、配置、计费、性能、安全。</li>',
        '    <li>三代协议分工：<strong>SNMP</strong>（监控/Trap）→ <strong>NETCONF+YANG</strong>（自动化下发配置）→ <strong>Telemetry</strong>（主动高速亚秒级推送）。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C11-2 · HCIP-Core 大结局）：</strong>万人园区怎么连同一个 Wi-Fi 不爆满、边走边视频不断线？下节通关 <strong>VLAN Pool、无缝漫游、双 AC 热备、NAC 准入与华为三大全景方案</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-11-1-dhcp-relay-nms",
      vizIntro: "切换 5 步动态图解：跟踪 PC 广播如何经 DHCP Relay 填上 giaddr 换回正确网段 IP，再对比 SNMP 轮询、NETCONF 下发与 Telemetry 主动推送！",
      labId: "lab-core-11-1-dhcp-relay-nms",
      labIntro: "给 50 个部门的园区完成集中领号与网管选型：填对中继转发字段、区分 SNMP/NETCONF/Telemetry 分工！",
      quizzes: [
        {
          q: "某公司有 40 个部门子网，但机房仅部署 1 台中心 DHCP 服务器。当研发部（网关 `10.1.10.254`）的 PC 发出广播 Discover 后，中继网关主要通过修改哪个字段帮助服务器选中研发部地址池？",
          options: [
            "将报文的源 MAC 地址改成 `FF-FF-FF-FF-FF-FF`",
            "在报文的 `giaddr` 字段中填入本网关接口 IP `10.1.10.254`，再以单播转发给服务器",
            "把部门 PC 的默认网关改为 `0.0.0.0`",
            "在报文中写入 `224.0.0.18` 组播地址"
          ],
          answer: 1,
          explain: "DHCP Relay 将二层广播转为单播送往中心服务器，并在 `giaddr` 中填入接收请求的网关 IP，服务器据此精准匹配 `10.1.10.0/24` 地址池。"
        },
        {
          q: "关于国际标准网管模型 `FCAPS`，下列五项职能的对应完全正确的一项是？",
          options: [
            "故障、配置、计费、性能、安全",
            "转发、控制、管理、加密、备份",
            "防环、路由、聚合、限速、审计",
            "认证、授权、计费、漫游、遥测"
          ],
          answer: 0,
          explain: "FCAPS 分别是 Fault（故障）、Configuration（配置）、Accounting（计费）、Performance（性能）、Security（安全）。"
        },
        {
          q: "大型云数据中心希望以“秒级甚至亚秒级”实时采集数千台交换机的端口微突发与 CPU 数据，且希望由设备主动高速上报以降低轮询开销。应优先选用哪种协议？",
          options: [
            "SNMPv1 周期性轮询",
            "Telemetry 主动遥测推送",
            "Telnet 登录人工敲 `display`",
            "ICMP Ping 探测"
          ],
          answer: 1,
          explain: "Telemetry 采用订阅-推送模型，由设备主动高效上报结构化性能数据，最适合大规模实时遥测监控。"
        },
        {
          q: "若运维团队希望借助 `YANG` 数据模型对几十台核心设备进行标准化、支持原子事务与失败自动回滚的批量配置下发，最适合使用的协议是？",
          options: [
            "DHCP Relay",
            "SNMPv2c Trap",
            "NETCONF",
            "ARP"
          ],
          answer: 2,
          explain: "NETCONF 基于 YANG 模型与 SSH 安全通道，天生支持配置校验、事务提交与失败回滚，是自动化配置下发的主力。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C11-2：大型园区 WLAN（VLAN Pool/漫游/双 AC/NAC）与企业三大全景方案
     * ====================================================================== */
    {
      id: "core-11-2-large-wlan-solutions",
      order: 20.2,
      code: "C11-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第11章 网络服务、大型园区 WLAN 与企业数通方案",
      title: "万人园区 Wi-Fi 与三大架构全景 —— VLAN Pool、漫游、NAC 与 SD-WAN",
      subtitle: "HCIP-Core 收官大课！吃透千人同 Wi-Fi 不爆满、跨楼层视频不断线、三种 NAC 门禁，再俯瞰 CloudCampus / CloudFabric / SD-WAN",
      oneGoal: "一句话目标：掌握大型 WLAN 四件套（VLAN Pool / 二三层漫游 / 双 AC / NAC），并能按业务场景准确对应华为三大全景方案。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上一节（C11-1）我们搞定了集中发 IP 和现代网管三代协议。今天迎来 HCIP-Core 第 29 节收官课！老板抛出万人总部终极考题：<em>“全楼 3000 人连同一个 Wi-Fi 名不能挤爆、拿着手机从 1 楼走到 8 楼开视频会不能卡断、外人蹭网要拦住，还要把全国 100 家门店成本降下来！”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📶 一、万人园区 WLAN 四件套：不爆满、不掉线、不单点、防蹭网</h2>',
        '  <ul>',
        '    <li><strong><span class="term" data-term="vlan-pool">VLAN Pool 地址池组</span>（防单个 /24 爆满）：</strong>把 <code>VLAN 101~104</code> 捆成一个池子挂到同一个 <code>Corp-WiFi</code> 上，上千台手机自动按哈希均匀分散到 4 个子网里，容量翻 4 倍、广播域缩小 4 倍！</li>',
        '    <li><strong><span class="term" data-term="wlan-roaming">WLAN 无缝漫游</span>（边走边视频不断线）：</strong>同 VLAN 子网切 AP 叫<strong>二层漫游</strong>（直接切秒通）；跨楼层换了不同 VLAN 叫<strong>三层漫游</strong>（AC 建内部隧道把流量锚定回原归属子网 HA，<strong>手机 IP 不变、视频不卡断！</strong>）。</li>',
        '    <li><strong><span class="term" data-term="ac-dual-link">AC 双链路热备</span>（防单点瘫痪）：</strong>每个瘦 AP 同时连向主备两台 AC，主 AC 断电时备 AC 秒级接管全楼无线。</li>',
        '    <li><strong><span class="term" data-term="nac">NAC 网络准入控制</span>（三类门禁）：</strong><br/>&nbsp;&nbsp;• <strong>MAC 认证：</strong>无屏哑终端（打印机、摄像头）刷 MAC 自动放行；<br/>&nbsp;&nbsp;• <strong>Portal 认证：</strong>访客连 Wi-Fi 弹出网页登录框输账号/短信验证码；<br/>&nbsp;&nbsp;• <strong>802.1X 认证：</strong>配合 RADIUS 核验员工账号/证书，<strong>安全性最高</strong>！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏟️ 生活类比：万人演唱会的分流、接力、副导演与闸机</div>',
        '    <p><strong>VLAN Pool</strong> 是同一个招牌下开 4 个大厅防挤爆；<strong>三层漫游</strong> 是跨楼层时安保把你原档案递交接力；<strong>双 AC</strong> 是实时同步剧本的副导演；<strong>NAC</strong> 则是门外分辨货车、游客与员工的三道闸机！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌍 二、架构师视角俯瞰：华为企业数通三大全景方案</h2>',
        '  <table class="compare-table">',
        '    <thead><tr><th>全景解决方案</th><th>适用场景</th><th>核心积木组合</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>CloudCampus（云园区）</strong></td><td>写字楼、校园、医院办公与无线</td><td>VLAN、OSPF、VRRP/BFD、VLAN Pool、漫游、NAC</td></tr>',
        '      <tr><td><strong>CloudFabric（云数据中心）</strong></td><td>云计算、AI 训练、金融核心机房</td><td>Spine-Leaf 脊叶全互联、BGP EVPN、无阻塞高吞吐</td></tr>',
        '      <tr><td><strong><span class="term" data-term="sd-wan">SD-WAN</span>（智能广域互联）</strong></td><td>全国/全球数百家门店分公司互联</td><td>MPLS 专线 + 普通宽带/5G 混合、按应用智能选路</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 AC（配置 VLAN Pool 扩容无线）</div>',
        '    <div class="cli-line"><code>[AC] vlan pool OFFICE-POOL</code><br/><code>[AC-vlan-pool-OFFICE-POOL] vlan 101 to 104</code><br/><code>[AC-vlan-pool-OFFICE-POOL] assignment hash</code><br/><code>[AC-wlan-vap-prof-CORP] service-vlan vlan-pool OFFICE-POOL</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>vlan pool</strong>：新建一个名为 OFFICE-POOL 的池子</span>',
        '      <span class="cli-word-chip"><strong>vlan 101 to 104</strong>：把 4 个子网装进同一个池</span>',
        '      <span class="cli-word-chip"><strong>assignment hash</strong>：按终端 MAC 哈希均匀分配（防漫游换网段）</span>',
        '      <span class="cli-word-chip"><strong>service-vlan</strong>：把池子挂到同一个 Wi-Fi 模板</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障提示：</strong>核对池子与分配情况敲 <code>display vlan pool all</code>；撤销挂载在 VAP 视图下敲 <code>undo service-vlan</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：VLAN Pool 推荐用 <code>hash</code>（哈希）分配还是 <code>even</code>（轮询）分配？</strong><br/>',
        '  A：大型办公楼推荐 <strong><code>hash</code>（默认）</strong>！因为同一部手机断线重连或漫游时按 MAC 哈希仍会落回同一个 VLAN，IP 更稳定、漫游体验更丝滑。</p>',
        '  <p><strong>Q2：三层漫游时手机跨进了 8 楼的新 VLAN，为什么 TCP 视频通话不会断？</strong><br/>',
        '  A：因为 AC 会把手机流量经内部隧道送回它最初连入的 1 楼归属子网（Home Agent），<strong>手机 IP 地址全程保持不变</strong>，上层视频连接完全无感知！</p>',
        '  <p><strong>Q3：打印机没有屏幕弹不了网页，该用哪种 NAC 准入认证？</strong><br/>',
        '  A：用 <strong>MAC 认证</strong>！把打印机合法 MAC 登记到认证服务器白名单里，插上网线/连上 Wi-Fi 自动放行，省去人工登录烦恼。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>万人 Wi-Fi 四件套：<strong>VLAN Pool</strong>（扩容防爆）、<strong>二/三层漫游</strong>（保 IP 不断流）、<strong>双 AC 热备</strong>（防单点）、<strong>NAC</strong>（MAC/Portal/802.1X）。</li>',
        '    <li>三层漫游靠 AC 隧道把流量锚定回原归属子网，<strong>IP 不变</strong>是业务不断线的关键。</li>',
        '    <li>华为三大方案：<strong>CloudCampus</strong>（园区）、<strong>CloudFabric</strong>（数据中心）、<strong>SD-WAN</strong>（多分支广域互联）。</li>',
        '  </ul>',
        '  <p><strong>🎉 恭喜通关 HCIP-Core 全部 29 节保姆微课！</strong>下阶段进入 <strong>HCIP-Adv 高阶实战篇（A1-1）</strong>，探索金融级 50ms 自愈的 IGP 快速收敛与 Auto FRR 逃生备胎！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-11-2-large-wlan-solutions",
      vizIntro: "切换 5 步动态图解：直观演示 VLAN Pool 分流千人、二/三层漫游保持 IP 不变、双 AC 热备、NAC 三种门禁与华为三大全景方案！",
      labId: "lab-core-11-2-large-wlan-solutions",
      labIntro: "帮一栋 3000 人的研发总部与全国 100 家门店完成架构选型：解决单网段爆满、打印机哑终端准入与多分支专线成本问题！",
      quizzes: [
        {
          q: "总部 1000 名员工同时连接同一个办公 Wi-Fi `Corp-WiFi`，但此前只绑定了一个 `/24` 网段导致大量终端无法获取 IP。最标准的扩容方案是？",
          options: [
            "配置 VLAN Pool（如捆绑 `VLAN 101~104`）挂载到该 SSID，让接入终端自动分散到多个子网",
            "给每层楼设置完全不同的 Wi-Fi 名称并禁止跨楼使用",
            "把 AP 全部改为胖 AP 模式",
            "直接关闭 DHCP 服务改由员工手工猜 IP"
          ],
          answer: 0,
          explain: "VLAN Pool 对用户透明保留统一 Wi-Fi 名称，底层将大量终端均匀分流至多个 VLAN 子网并有效缩减广播域。"
        },
        {
          q: "员工拿着手机边开视频会议边从 1 楼（`VLAN 101`）走上 8 楼（`VLAN 102`），发生了三层漫游。视频通话之所以不断线，核心原因是？",
          options: [
            "手机自动重启并向 8 楼重新申请了新 IP",
            "AC 通过隧道将流量锚定回原归属子网，确保手机 IP 地址全程不变",
            "8 楼 AP 临时关闭了安全加密功能",
            "路由器把视频会议切换成了广播包转发"
          ],
          answer: 1,
          explain: "视频通话等 TCP/UDP 会话强依赖源 IP；三层漫游通过隧道锚定回原归属子网（HA）保持 IP 不变，实现无感漫游。"
        },
        {
          q: "公司大堂需要给「无屏办公打印机」「外来访客手机」「正式员工笔记本」分别选择最合适的 NAC 准入认证方式，下列匹配正确的一项是？",
          options: [
            "打印机→Portal，访客→802.1X，员工→MAC",
            "打印机→MAC 认证，访客→Portal 网页认证，员工→802.1X 认证",
            "全部统一使用免认证开放接入",
            "打印机→802.1X，访客→MAC，员工→Portal"
          ],
          answer: 1,
          explain: "MAC 认证适配无屏哑终端，Portal 认证适合免装客户端的访客临时接入，802.1X 配合 RADIUS 安全性最高，适合正式员工。"
        },
        {
          q: "某全国连锁企业有 100 家门店，希望把视频会议/ERP 优先走昂贵但稳定的 MPLS 专线、普通网页走便宜宽带，并在专线抖动时自动秒切。最契合的华为全景方案是？",
          options: [
            "CloudCampus（云园区）",
            "CloudFabric（云数据中心）",
            "SD-WAN（智能广域互联）",
            "VRRP 双网关热备"
          ],
          answer: 2,
          explain: "SD-WAN 专为多分支广域互联打造，可混合调度专线与普通宽带并按应用质量智能选路。"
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
