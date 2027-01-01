/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 7/8 章（WP-08）零基础保姆微课
 * 对应课程：C7-1 (order 16.1), C7-2 (order 16.2), C7-3 (order 16.3),
 *           C8-1 (order 17.1), C8-2 (order 17.2), C8-3 (order 17.3)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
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
      key: "multicast-mac",
      term: "IPv4 组播 MAC 地址",
      aliases: ["01-00-5e", "0100.5e", "组播MAC", "32:1映射"],
      full: "IPv4 Multicast MAC Address Mapping (01-00-5E-00-00-00 ~ 01-00-5E-7F-FF-FF)",
      stage: "HCIP-Core",
      oneLiner: "二层交换机不看 IP，只看 MAC 地址。IPv4 组播 MAC 固定以 `01-00-5E`（第 25 位固定为 0）开头，后面直接抄写 D 类 IP 地址的**最后 23 位**；由于丢掉了中间 5 位可变比特，导致 **32 个不同的组播 IP 会映射到同一个组播 MAC**。",
      analogy: "就像 32 个门牌号尾号相同的住户共用一个快递柜格口——二层交换机虽然能缩小范围，但遇到撞号的组播 MAC 时，最后还得靠电脑网卡或三层 IP 再认一次真身。"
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
      key: "pim-dm",
      term: "PIM-DM 推模式",
      aliases: ["PIM-DM", "密集模式", "剪枝", "Prune", "Graft"],
      full: "Protocol Independent Multicast - Dense Mode（密集模式 / 推模式）",
      stage: "HCIP-Core",
      oneLiner: "适合小型网络且观众非常密集的组播路由协议：采用“先推后剪”策略——先把直播流向全网疯狂扩散，没有观众的分支再发 Prune（剪枝）退回，每 3 分钟重新扩散一次；若被剪掉的分支突然来人想看，就发 Graft（嫁接）秒恢复！",
      analogy: "就像在整栋宿舍楼门口发传单——先塞进每间宿舍（扩散），不需要的宿舍门上贴“拒收”（剪枝）；突然某间宿舍又想看了，喊一声“给我补一份”（嫁接）。"
    },
    {
      key: "pim-sm",
      term: "PIM-SM 与 RP 集合点",
      aliases: ["PIM", "PIM-SM", "RP", "BSR"],
      full: "Protocol Independent Multicast - Sparse Mode & Rendezvous Point",
      stage: "HCIP-Core",
      oneLiner: "在路由器之间构建无环组播分发树的协议。观众稀疏分散的大型企业网首选 PIM-SM（拉模式）：先选一台中心「集合点 RP」，观众和直播源都向 RP 报到拼成共享树（RPT），稳定后再按需切到源最短树（SPT）。",
      analogy: "PIM-SM（拉模式）像「约好在中央广场 RP 集合」——想看的人自己举手去广场领，绝不打扰不看的人！"
    },
    {
      key: "rpt-spt",
      term: "RPT 共享树与 SPT 最短树",
      aliases: ["RPT", "SPT", "共享树", "源最短树", "(*,G)", "(S,G)"],
      full: "Rendezvous Point Tree & Shortest Path Tree（PIM-SM 双树切换机制）",
      stage: "HCIP-Core",
      oneLiner: "PIM-SM 的两步走转发树：一开始不知道直播源在哪，先靠 RP 建好一棵以 RP 为根的共享树 `RPT`，表项写作 `(*, G)`；收到视频包发现源 IP 就在旁边更近的地方后，最后一跳路由器立刻发起切换，直连源建立最短路径树 `SPT`，表项写作 `(S, G)`。",
      analogy: "RPT 就像你不知道新朋友住哪，先约在市中心广场（RP）碰面；熟了以后知道他就住你隔壁小区，下次就直接串门（SPT），省下绕道市中心的时间！"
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
      key: "solicited-node",
      term: "请求节点组播地址",
      aliases: ["Solicited-Node", "FF02::1:FF", "请求节点组播"],
      full: "IPv6 Solicited-Node Multicast Address (FF02::1:FFxx:xxxx/104)",
      stage: "HCIP-Core",
      oneLiner: "IPv6 取代 ARP 广播的秘密武器：每个单播或任播地址都会自动对应加入一个专用组播组——固定前缀 `FF02::1:FF` 加上该地址的**最后 24 位（6 个十六进制字符）**。查邻居 MAC 时只往这个极小群发包，无关主机网卡在硬件层直接无视。",
      analogy: "ARP 广播像在小区群里 @所有人 问“谁是 103 室？”；请求节点组播就像只 @尾号是 103 的极小数人，其他人睡觉根本不会被吵醒！"
    },
    {
      key: "ndp-icmpv6",
      term: "ICMPv6 与 NDP 协议",
      aliases: ["NDP", "ICMPv6", "RS", "RA", "NS", "NA", "Redirect"],
      full: "Neighbor Discovery Protocol over ICMPv6（邻居发现协议）",
      stage: "HCIP-Core",
      oneLiner: "IPv6 彻底砍掉了吵闹的广播和老旧 ARP，把「找网关（RS/RA）、查邻居 MAC（NS/NA）、查地址撞号（DAD）、路径重定向（Redirect）」全交给基于优雅组播的 NDP 全能管家来实现！",
      analogy: "IPv4 的 ARP 像在小区拿大喇叭吼“谁是 1.1？”（全楼被迫听见）；IPv6 的 NDP 则是精准往特定小群里轻轻敲门，既安静又安全还兼职发网关通告！"
    },
    {
      key: "dad",
      term: "DAD 重复地址检测",
      aliases: ["DAD", "重复地址检测", "撞号检测"],
      full: "Duplicate Address Detection（IPv6 重复地址检测）",
      stage: "HCIP-Core",
      oneLiner: "任何设备拿到新 IPv6 地址（不论手配、SLAAC 还是 DHCPv6）正式启用前，都会处于 Tentative（试验）状态，先发一个源地址为 `::`（未指定）、目的地址为该新地址的请求节点组播的 NS 报文——无人回应 NA 才算没撞号，放心转正！",
      analogy: "就像搬进新工位前先朝旁边轻轻问一句：“这座位有人坐吗？”没人答应（没收到 NA）才安心坐下把包放下。"
    },
    {
      key: "eui-64",
      term: "EUI-64 接口 ID 生成",
      aliases: ["EUI-64", "FFFE", "U/L位翻转"],
      full: "Extended Unique Identifier 64-bit（基于 MAC 自动生成 IPv6 后 64 位）",
      stage: "HCIP-Core",
      oneLiner: "把 48 位 MAC 地址变身成 64 位 IPv6 接口 ID 的经典两步法：① 正中间劈开插入固定的 **`FFFE`**；② 把第一个字节的第 7 位（U/L 比特，从左数第 7 个二进制位）**0 变 1 或 1 变 0**（十六进制表现为低位 +/- 2）。",
      analogy: "就像把一张 6 字节的老工牌从中间剪开，塞进一块固定垫片 `FFFE`，再按规矩拨动左数第 7 个小开关，立刻凑成合法的 8 字节新工牌！"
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
    /* ======================================================================
     * C7-1：组播 D 类频道号、组播 MAC 与 RPF 逆向路径防环检查
     * ====================================================================== */
    {
      id: "core-7-1-multicast-rpf",
      order: 16.1,
      code: "C7-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第7章 IP 组播基础：IGMP 与 PIM",
      title: "全员视频会为啥不能单播/广播？—— 组播 D 类频道号与 RPF 逆向路径防环检查",
      subtitle: "算清千人高清直播带宽账本，看懂 01-00-5E 组播 MAC 的 32:1 秘密，掌握组播最硬核的防环铁闸 RPF",
      oneGoal: "一句话目标：分清 D 类组播分段与 01-00-5E MAC 映射规律，并能用单播路由表独立做出 RPF 放行/丢弃判断。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>第 6 章我们刚用 RSTP、MSTP 和 iStack/CSS 把公司二层交换网修得又快又稳。今天公司老板突发通知：<em>“下午全公司 1000 名员工同时在线看 10Mbps 高清发布会直播！”</em> 你突然发现——平时用得顺手的单播和广播，在这种一对多直播里居然会瞬间把服务器和主干光纤双双干趴！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📺 一、零前置拆解：单播 vs 广播 vs 组播带宽账本</h2>',
        '  <p>同样是 1000 个人同时看 1 路 <code>10 Mbps</code> 高清视频，三种转发方式的成本天差地别：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>转发方式</th><th>服务器发出几份流</th><th>主干带宽消耗</th><th>不想看的人受影响吗？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>单播（Unicast）</strong></td><td>1 对 1 给每人发 1 份（共 1000 份）</td><td><strong>10 Gbps（直接炸锅）</strong></td><td>不受干扰，但干线塞爆</td></tr>',
        '      <tr><td><strong>广播（Broadcast）</strong></td><td>发 1 份甩给全网所有人</td><td>省服务器带宽，但<strong>不过路由器</strong></td><td><strong>全员被迫收垃圾视频</strong></td></tr>',
        '      <tr><td><strong>组播（Multicast）</strong></td><td>只发 <strong>1 份</strong>到 <span class="term" data-term="multicast-addr">D 类组播频道</span></td><td><strong>主干仅占 10 Mbps！</strong></td><td>只有点播报名的观众收到</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📡 生活类比：一对一打电话 vs 拿大喇叭吼 vs 电视转播频道</div>',
        '    <p><strong>单播</strong>好比主播给 1000 名观众挨个打电话唱一遍；<strong>广播</strong>好比架着高音喇叭全城吼（不想听的也被迫听）；<strong>组播</strong>则是<strong>电视塔只发射 1 份 CCTV-5 信号</strong>——谁想看就把自家电视调到这个频道号，信号到了小区楼顶再分叉拉进各家电视！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔢 二、D 类频道号怎么分？以及 01-00-5E 组播 MAC 的 32:1 秘密</h2>',
        '  <p>IPv4 的 <span class="term" data-term="multicast-addr">D 类组播地址</span> 范围是 <strong><code>224.0.0.0 ~ 239.255.255.255</code></strong>（二进制前 4 位固定为 <code>1110</code>）。日常最常用的只有两段：</p>',
        '  <ul>',
        '    <li><strong><code>224.0.0.0 ~ 224.0.0.255</code>（永久本地组播）：</strong>只在本网段内传，路由器不转发！比如 <code>224.0.0.5 / 224.0.0.6</code> 就是 <span class="term" data-term="ospf">OSPF</span> 协议专用暗号频道。</li>',
        '    <li><strong><code>239.0.0.0 ~ 239.255.255.255</code>（管理范围私有组播）：</strong>相当于组播里的“192.168 私网段”，<strong>企业内部开视频直播首选这段</strong>，不会跑出公网干扰别人！</li>',
        '  </ul>',
        '  <p><strong>手把手推演 <span class="term" data-term="multicast-mac">IPv4 组播 MAC</span> 映射（HCIP 高频考点）：</strong></p>',
        '  <p>二层以太网只认识 48 位 <span class="term" data-term="mac">MAC 地址</span>，IEEE 规定 IPv4 组播 MAC 的<strong>前 25 位固定写死为 <code>01-00-5E-0</code>（前 24 位 01-00-5E + 第 25 位固定为 0）</strong>，剩下 <strong>23 位</strong>直接照抄组播 IPv4 地址的<strong>最后 23 位</strong>！</p>',
        '  <p>因为 IPv4 组播总共有 32 位，去掉固定前 4 位（<code>1110</code>）和抄走的最后 23 位，<strong>中间还剩 5 位（2<sup>5</sup> = 32）被直接丢掉了！</strong></p>',
        '  <p>👉 <strong>算例：</strong><code>224.1.1.1</code> 和 <code>225.1.1.1</code> 的后 23 位完全相同，映射到二层都是同一个组播 MAC <code>01-00-5E-01-01-01</code>！这就是经典的 <strong>32 : 1 重叠映射</strong>。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛡️ 三、零跳跃推演：组播防环铁闸 RPF 逆向路径检查</h2>',
        '  <p>单播包绕进环路，顶多转圈耗光 TTL 丢掉；可组播包在路口会“一分二、二分四”，一旦形成环路，几毫秒内就能复制出天文数字流量搞瘫全网！因此每台路由器转发组播前，都必须过一道硬核安检——<span class="term" data-term="rpf">RPF 逆向路径检查</span>。</p>',
        '  <p><strong>假设路由器 R3 收到一个组播包：源 IP = <code>10.1.1.1</code>（直播源 S），目的 IP = <code>239.1.1.1</code>：</strong></p>',
        '  <ol>',
        '    <li><strong>查单播路由表：</strong>R3 用包的<strong>源 IP（<code>10.1.1.1</code>）</strong>去查自己的 <span class="term" data-term="routing-table">单播路由表</span>——假设表里写着“去 <code>10.1.1.1</code> 的唯一最优出接口是 <code>G0/0/1</code>”。这个 <code>G0/0/1</code> 就叫 <strong>RPF 接口</strong>。</li>',
        '    <li><strong>核对进包接口：</strong><br/>• 如果这个组播包真是从 <strong><code>G0/0/1</code></strong> 进来的 → ✅ <strong>RPF 检查通过！</strong>说明它来自通往源的正路，放心复制转发给下游。<br/>• 如果这个组播包是从 <strong><code>G0/0/2</code></strong> 进来的 → 🛑 <strong>RPF 检查失败！</strong>说明是绕路转回来的环路包，当场丢弃！</li>',
        '  </ol>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（全局开组播 &amp; 查 RPF）</div>',
        '    <div class="cli-line"><code>[R3] multicast routing-enable</code><br/><code>&lt;R3&gt; display multicast rpf-info 10.1.1.1</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>[R3]</strong>：系统视图</span>',
        '      <span class="cli-word-chip"><strong>multicast routing-enable</strong>：开启设备三层组播转发总开关</span>',
        '      <span class="cli-word-chip"><strong>display multicast rpf-info</strong>：查去往指定源 IP 的 RPF 接口与邻居</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>如果 RPF 查不到路径，优先检查去往直播源的单播路由（<code>display ip routing-table 10.1.1.1</code>）是否可达；撤销总开关敲 <code>undo multicast routing-enable</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 RPF 要查「源 IP」去哪，而不是查「目的 IP（239.1.1.1）」？</strong><br/>',
        '  A：因为目的 IP <code>239.1.1.1</code> 只是一个虚拟频道号，全网单播路由表里根本没有它！只有<strong>直播源 S 的真实 IP</strong> 才存在于单播路由表里，拿它反查就能精准确认“来路是不是最短正路”。</p>',
        '  <p><strong>Q2：如果去往直播源有两条等价单播路由（ECMP），RPF 怎么选唯一接口？</strong><br/>',
        '  A：组播绝不能同时从两个口收同一份流！当出现等价路由时，华为设备会先比<strong>路由优先级</strong>（越小越优），若仍相同则比较<strong>RPF 邻居 IP 地址（越大越优）</strong>，确保永远只有一个 RPF 进接口。</p>',
        '  <p><strong>Q3：组播 IP 224.0.0.5 和 224.128.0.5 对应的组播 MAC 一样吗？</strong><br/>',
        '  A：一样！因为第二字节 <code>0</code>（00000000）和 <code>128</code>（10000000）只有最高位（第 9 位，被丢弃的那 5 位之一）不同，最后 23 位完全相同，都会映射到 <code>01-00-5E-00-00-05</code>。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>千人直播用<strong>组播（224~239）</strong>只发 1 份流，企业内网直播首选私有段 <strong><code>239.x.x.x</code></strong>。</li>',
        '    <li>IPv4 组播 MAC 固定前 25 位 <code>01-00-5E-0</code> + IP 后 23 位，丢弃 5 位导致 <strong>32 : 1</strong> 重叠映射。</li>',
        '    <li><strong>RPF 逆向路径检查</strong>拿组播包源 IP 查单播路由表，只有「进接口 = RPF 最优出接口」才放行转发，彻底斩断环路。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C7-2）：</strong>服务器把直播信号发出来了，员工电脑怎么在局域网里“举手报名点播”、看完又怎么秒退群？下节拆解 <strong>IGMP v1/v2/v3 与二层 IGMP Snooping</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-7-1-multicast-rpf",
      vizIntro: "点击 5 步动态图解：直观对比千人直播单播/广播/组播带宽账本、看懂 D 类地址映射到 01-00-5E MAC 的 32:1 秘密，再亲眼见证 RPF 如何拦下绕路环路包！",
      labId: "lab-core-7-1-multicast-rpf",
      labIntro: "你在给总部搭建高清视频大会网络：选对企业私有组播频道号、识别同一组播 MAC 的 IP 地址，最后替 R3 完成一次 RPF 逆向路径安检！",
      quizzes: [
        {
          q: "公司需要为 800 名员工开启内网 1080P 视频大会直播，同时希望避免单播压垮服务器、避免广播扰民。应优先选择哪个 IPv4 组播地址段作为直播频道号？",
          options: [
            "224.0.0.0 ~ 224.0.0.255（永久本地协议段）",
            "239.0.0.0 ~ 239.255.255.255（管理范围私有组播段）",
            "192.168.0.0 ~ 192.168.255.255（C 类私网单播段）",
            "255.255.255.255（受限广播地址）"
          ],
          answer: 1,
          explain: "239.0.0.0/8 是管理范围（私有）组播地址段，专门供企业园区内部使用且可跨网段组播路由；224.0.0.x 为本地链路控制协议保留段，路由器不转发。"
        },
        {
          q: "将 IPv4 组播地址映射到二层以太网组播 MAC 地址（`01-00-5E-...`）时，总共最多会有多少个不同的组播 IP 映射到同一个组播 MAC？",
          options: [
            "4 个",
            "16 个",
            "32 个",
            "256 个"
          ],
          answer: 2,
          explain: "D 类 IP 前 4 位固定为 1110，组播 MAC 仅映射 IP 最后 23 位，中间丢弃了 32 - 4 - 23 = 5 位可变比特，因此 2^5 = 32 个组播 IP 会对应同一个组播 MAC。"
        },
        {
          q: "路由器 R3 的单播路由表显示去往源 `10.1.1.1` 的唯一最优出接口是 `G0/0/1`。此时 R3 从 `G0/0/2` 收到了源 IP 为 `10.1.1.1`、目的 IP 为 `239.1.1.1` 的组播包，R3 将如何处理？",
          options: [
            "复制并向所有下游接口转发",
            "判定 RPF 检查失败，立即丢弃该组播数据包",
            "向源 `10.1.1.1` 发送 ARP 请求确认 MAC",
            "修改包的目的 IP 后再按单播转发"
          ],
          answer: 1,
          explain: "RPF 检查要求实际接收组播包的接口必须等于单播路由表中去往源 S 的最优出接口（G0/0/1）。从 G0/0/2 收到说明非最短正路，判定 RPF 失败并丢弃防环。"
        },
        {
          q: "当路由器单播路由表中去往同一个组播源存在两条优先级相同、开销也相同的等价路由（ECMP）时，RPF 检查默认会如何挑选唯一合法的 RPF 邻居？",
          options: [
            "随机轮询两个接口接收组播包",
            "选择 RPF 邻居 IP 地址较大的那一条作为唯一 RPF 路径",
            "同时从两个接口接收并合并视频流",
            "直接丢弃该组播流并报错停机"
          ],
          answer: 1,
          explain: "为防止重复收包与环路，RPF 必须选出唯一进接口；在优先级与开销完全相等时，华为设备默认优选下一跳（RPF 邻居）IP 地址较大的那条路径。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C7-2：IGMP v1/v2/v3 加退群与二层 IGMP Snooping
     * ====================================================================== */
    {
      id: "core-7-2-igmp-snooping",
      order: 16.2,
      code: "C7-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第7章 IP 组播基础：IGMP 与 PIM",
      title: "电脑怎么举手点播频道？—— IGMP v1/v2/v3 加退群与二层 IGMP Snooping",
      subtitle: "拆解「观众电脑 ↔ 网关路由器」的点名接龙，顺手治好二层交换机把组播视频当广播乱甩的毛病",
      oneGoal: "一句话目标：分清 IGMP v1/v2/v3 核心差异、查询器小 IP 胜出规则，并掌握交换机 IGMP Snooping 双端开启配置。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节课我们确定用 <code>239.1.1.1</code> 当直播频道号，并给路由器装上了 <span class="term" data-term="rpf">RPF</span> 防环铁闸。可是路由器怎么知道<strong>楼下办公室到底有没有人想看这个频道</strong>？更要命的是，二层交换机不懂组播 IP，默认会把直播视频像广播一样甩给整层楼不想看的人！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🙋 一、零前置拆解：IGMP 三代进化史（群里报名点名）</h2>',
        '  <p>跑在「<strong>观众电脑 ↔ 最后一跳网关路由器</strong>」之间的报名协议叫 <span class="term" data-term="igmp">IGMP</span>。它一共进化了三代：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>IGMP 版本</th><th>加群报名</th><th>退群离组</th><th>查询器（Querier）选举</th><th>能否挑直播源？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong>IGMPv1</strong></td><td>Report 加群</td><td><strong>无 Leave 报文</strong>（静默超时 ~130s）</td><td>靠 PIM DR 兼任，无独立选举</td><td>不能，仅 <code>(*, G)</code></td></tr>',
        '      <tr><td><strong>IGMPv2（最常见）</strong></td><td>Report 加群</td><td><strong>有 Leave 主动退群</strong> + 特定组查询</td><td><strong>独立选举：接口 IP 最小胜出</strong></td><td>不能，仅 <code>(*, G)</code></td></tr>',
        '      <tr><td><strong>IGMPv3</strong></td><td>Report 可列源</td><td>支持过滤列表变更通告</td><td>继承 v2（IP 最小胜出）</td><td><strong>能！支持 SSM <code>(S, G)</code></strong></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📱 生活类比：微信群接龙升级版</div>',
        '    <p><strong>IGMPv1</strong> 像只准举手进群、想退群只能默默不说话等班主任点名 2 分钟没应才踢；<strong>IGMPv2</strong> 学会了主动喊一声“我不看了，退群（Leave）”，班主任马上点问一句“这频道还有别人看吗？（特定组查询）”，没人答话立刻停流；<strong>IGMPv3</strong> 更挑剔——“我要进 239.1.1.1，但我只看张老师那一路信号（SSM）！”。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🦻 二、二层交换机的救星：IGMP Snooping（偷听建表）</h2>',
        '  <p>就算网关路由器知道有人看直播，把视频流往下发给楼层二层交换机时，<strong>二层交换机默认依然会把未知组播帧在同 VLAN 所有网口泛洪</strong>！1 个实习生看 4K 视频，剩下 47 名员工电脑网卡全部被迫陪跑卡顿！</p>',
        '  <p>开启 <span class="term" data-term="igmp-snooping">IGMP Snooping</span> 后，交换机会悄悄在二层“偷听”过路的 IGMP 报文，自动维护两类宝贵端口：</p>',
        '  <ol>',
        '    <li><strong>路由器端口（Router Port）：</strong>偷听到路由器定期发来的 <code>Query</code> 报文，记下“上联口 <code>G0/0/24</code> 通向网关路由器”。</li>',
        '    <li><strong>成员端口（Member Port）：</strong>偷听到某台电脑发出的 <code>Report</code> 加群报文，记下“<code>G0/0/1</code> 想看 <code>239.1.1.1</code>”。</li>',
        '  </ol>',
        '  <p>从此以后，视频流一进来，交换机<strong>只往成员端口 <code>G0/0/1</code> 精准推送</strong>，没点播的 <code>G0/0/2 ~ G0/0/48</code> 纹丝不动，零垃圾流量！</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（IGMPv2 与 Snooping 双开）</div>',
        '    <div class="cli-line"><code>[R1-GigabitEthernet0/0/1] igmp enable</code> &amp; <code>igmp version 2</code><br/><code>[SW1] igmp-snooping enable</code> → <code>[SW1-vlan10] igmp-snooping enable</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>igmp enable</strong>：在网关接口开启 IGMP</span>',
        '      <span class="cli-word-chip"><strong>igmp version 2</strong>：指定使用支持主动退群的 v2</span>',
        '      <span class="cli-word-chip"><strong>igmp-snooping enable（两处!）</strong>：全局 + VLAN 视图都必须开启</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>90% 新手配了 Snooping 不生效都是<strong>只开了全局忘了进 VLAN 视图再敲一遍</strong>！查二层组播表敲 <code>display igmp-snooping port-info vlan 10</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：同一个 VLAN 里有两台支持 IGMPv2 的网关路由器（比如 10.1.1.1 和 10.1.1.2），谁当查询器（Querier）？</strong><br/>',
        '  A：IGMPv2 有独立查询器选举机制，规则非常简单粗暴——<strong>接口 IP 地址小的那台胜出</strong>！所以 <code>10.1.1.1</code> 当选查询器，定期发普遍组查询。</p>',
        '  <p><strong>Q2：PC-A 关掉直播发 Leave 退群后，路由器会立刻把视频切断吗？</strong><br/>',
        '  A：不会盲目直接切！因为同网段可能还有 PC-C 也在看。路由器会先发<strong>特定组查询（Group-Specific Query）</strong>问一句“还有人看 239.1.1.1 吗？”，等约 2 秒没人回复 Report 才会真正停流。</p>',
        '  <p><strong>Q3：如果局域网里根本没有三层组播路由器，只有几台二层交换机直连直播源和电脑，Snooping 还能工作吗？</strong><br/>',
        '  A：默认没人发 Query 就选不出“路由器端口”，可以在交换机 VLAN 视图下开启 <code>igmp-snooping querier enable</code> 让交换机自己客串临时查询器！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>IGMP</strong> 管最后一公里报名：v1 静默超时、v2 新增 <strong>Leave 主动退群与小 IP 选查询器</strong>、v3 支持指定源 <code>(S, G)</code>。</li>',
        '    <li>二层交换机必开 <strong>IGMP Snooping</strong>（<strong>全局 + VLAN 两处双开</strong>），靠偷听维护路由器口和成员口实现精准派送。</li>',
        '    <li>收到 Leave 后先发<strong>特定组查询</strong>确认没其他观众再停流，避免误掐旁边正在看的电脑。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C7-3）：</strong>电脑已经在楼下举完手，楼上几十台路由器之间怎么把视频流从直播源 S 稳稳拉过来？下节拆解 <strong>PIM-DM 推流扩散与 PIM-SM 集合点 RP 拉流</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-7-2-igmp-snooping",
      vizIntro: "点击 5 步动态图解：完整追踪 IGMPv2 普遍查询、电脑 Report 加群、Snooping 建表精准转发，以及 Leave 退群后发特定组查询确认停流全过程！",
      labId: "lab-core-7-2-igmp-snooping",
      labIntro: "楼层 1 台电脑看直播，其他 40 台电脑跟着卡顿！按顺序开启全局与 VLAN 的 IGMP Snooping、切换 IGMPv2，并正确选出同网段双网关的查询器！",
      quizzes: [
        {
          q: "同一个 VLAN 网段内同时连接了两台运行 IGMPv2 的路由器 R1（接口 IP `192.168.10.254`）与 R2（接口 IP `192.168.10.253`）。哪台路由器会当选为该网段的 IGMP 查询器（Querier）？",
          options: [
            "R1（因为接口 IP 地址更大）",
            "R2（因为接口 IP 地址更小）",
            "两台路由器同时轮流发送查询",
            "由二层交换机随机指定"
          ],
          answer: 1,
          explain: "IGMPv2 引入了独立的查询器选举机制，同一网段多台路由器中接口 IP 地址最小的一台胜出成为 Querier（本例为 192.168.10.253）。"
        },
        {
          q: "相比 IGMPv1，IGMPv2 最大的一项实用改进是？",
          options: [
            "不再需要 IPv4 D 类组播地址",
            "新增了主机主动离开（Leave Group）报文和特定组查询，大幅缩短退群停流时间",
            "直接取代了路由器之间的 OSPF 路由协议",
            "支持按 TCP 端口号加密视频流"
          ],
          answer: 1,
          explain: "IGMPv1 主机只能静默离开等超时（约 130 秒）；IGMPv2 新增 Leave 报文与特定组查询，最后一个观众退出后几秒内即可停止转发组播流。"
        },
        {
          q: "网管在华为交换机系统视图下敲了 `igmp-snooping enable`，却发现 VLAN 10 里组播视频仍然向所有端口泛洪。最常见的原因是？",
          options: [
            "忘记在 VLAN 10 视图下也执行一次 `igmp-snooping enable`",
            "没有给交换机配置 BGP 自治系统号",
            "PC 网卡不支持 IPv6 地址",
            "默认情况下 Snooping 必须等 24 小时后生效"
          ],
          answer: 0,
          explain: "华为交换机启用 IGMP Snooping 必须“全局 + 对应 VLAN”两处同时开启；漏配 VLAN 视图下的 enable 是最常见的实验失误。"
        },
        {
          q: "运行 IGMP Snooping 的二层交换机，主要是通过“偷听”哪一种报文来自动学习并标记“路由器端口（Router Port）”的？",
          options: [
            "主机发出的 Leave 退群报文",
            "上游组播路由器发出的 IGMP General Query 普遍组查询报文（或 PIM Hello）",
            "PC 发出的 DHCP Discover 报文",
            "普通单播 HTTP GET 请求"
          ],
          answer: 1,
          explain: "交换机收到上游路由器发来的 IGMP 普遍组查询（Query）或 PIM Hello 报文后，会把收到该报文的接口记录为通往组播路由器的“路由器端口”。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C7-3：PIM-DM 推流扩散与 PIM-SM 集合点 RP 拉流
     * ====================================================================== */
    {
      id: "core-7-3-pim-dm-sm",
      order: 16.3,
      code: "C7-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第7章 IP 组播基础：IGMP 与 PIM",
      title: "路由器怎么拼无环水管树？—— PIM-DM 推流扩散与 PIM-SM 集合点 RP 拉流",
      subtitle: "看懂“协议无关组播”为何不自己算路由，彻底吃透 PIM-DM 剪枝嫁接与 PIM-SM 的 RP / RPT→SPT 切换",
      oneGoal: "一句话目标：分清 PIM-DM（密集推模式）与 PIM-SM（稀疏拉模式）适用场景，掌握 RP 集合点与 RPT 切换 SPT 的完整流程。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>前面两节，我们搞定了频道号 + <span class="term" data-term="rpf">RPF 防环</span>（C7-1），又搞定了最后一公里电脑报名 <span class="term" data-term="igmp">IGMP</span> + <span class="term" data-term="igmp-snooping">Snooping</span>（C7-2）。现在只差最后一块拼图：<strong>如果直播源在总部北京，观众在分公司上海，中间隔着十几台路由器，它们怎么协同把视频流拉过来？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌳 一、零前置拆解：什么是 PIM？（协议无关组播）</h2>',
        '  <p><strong>PIM（Protocol Independent Multicast）</strong>听起来吓人，其实“协议无关”的意思超级大白话：<strong>它自己不重新发明单播选路算法！</strong>不管你底层跑的是静态路由、<span class="term" data-term="ospf">OSPF</span> 还是 IS-IS，PIM 直接借用现成的单播路由表做 <span class="term" data-term="rpf">RPF 检查</span>，只专心干一件事——在路由器之间拼出一棵<strong>无环的组播分发树</strong>。</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>模式</th><th>核心套路</th><th>关键动作/组件</th><th>适合什么网络？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong><span class="term" data-term="pim-dm">PIM-DM</span>（密集/推模式）</strong></td><td>先假设所有人都要看，狂推全网；不要的再退回</td><td><strong>扩散 → 剪枝（Prune）→ 嫁接（Graft）</strong>（每 3 分钟重扩散）</td><td>规模小、观众非常密集</td></tr>',
        '      <tr><td><strong><span class="term" data-term="pim-sm">PIM-SM</span>（稀疏/拉模式）</strong></td><td><strong>企业主流首选！</strong>不请自来绝不推流，在中心 RP 碰头</td><td><strong>RP 集合点 + Register 注册 + (*,G) 拉流 → SPT 切换</strong></td><td>大中型企业、园区、运营商</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 二、零跳跃推演：PIM-SM 如何靠 RP 集合点优雅拉流？</h2>',
        '  <p>假设北京机房有直播源 <code>S (10.1.1.1)</code>，上海分支有观众想看 <code>239.1.1.1</code>，全网指定核心路由器 <code>RP (10.9.9.9)</code> 当集合点（可手工配 <code>static-rp</code>，或用 BSR/C-RP 动态选）：</p>',
        '  <ol>',
        '    <li><strong>观众向 RP 拉流（建 <span class="term" data-term="rpt-spt">RPT 共享树</span>）：</strong>上海网关路由器收到电脑 IGMP Report 后，逐跳向 <strong>RP</strong> 发送 <code>Join (*, 239.1.1.1)</code>，搭起一根通往 RP 的水管。</li>',
        '    <li><strong>直播源向 RP 报到（Register 注册）：</strong>北京源端 DR 路由器把直播流封装进单播 <code>Register</code> 报文发给 <strong>RP</strong>；RP 记下直播源真实 IP <code>10.1.1.1</code> 后，反向沿着最短路径把视频流正式拉到 RP 头上。</li>',
        '    <li><strong>从 RP 汇合下发：</strong>视频流顺着 RPT 共享树从 RP 稳稳流进上海观众电脑里！</li>',
        '    <li><strong>切到源最短树（<span class="term" data-term="rpt-spt">RPT → SPT</span>）：</strong>上海网关看到第一帧视频后惊觉“咦，源 <code>10.1.1.1</code> 的真实 IP 原来走另一条直连光纤更近，没必要老绕道 RP！”于是立刻向源 S 发 <code>Join (S, G)</code> 切换成<strong>源最短树 SPT</strong>，延迟和带宽双双最优！</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🤝 生活类比：先约中央广场碰头，熟了再直接串门</div>',
        '    <p><strong>PIM-DM</strong> 像挨家挨户塞外卖传单，不要的再喊退回，太吵；<strong>PIM-SM</strong> 则像先定好一个固定集合点 <strong>RP（中央广场）</strong>——观众和主播都先去广场对接（RPT 共享树），等彼此加上微信知道对方家地址后，直接点对点串门（SPT 最短树）！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（PIM-SM + 静态 RP）</div>',
        '    <div class="cli-line"><code>[R1] pim</code> → <code>static-rp 10.9.9.9</code><br/><code>[R1-GigabitEthernet0/0/1] pim sm</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>pim / static-rp 10.9.9.9</strong>：进入 PIM 视图指定全网统一集合点 RP</span>',
        '      <span class="cli-word-chip"><strong>pim sm</strong>：在互联接口启用稀疏模式（每台沿途设备都要配！）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>所有 PIM-SM 路由器的 RP 地址必须一致！查看邻居敲 <code>display pim neighbor</code>；看 <code>(*,G)</code> 与 <code>(S,G)</code> 转发树敲 <code>display pim routing-table</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：同一台网段上连着两台 PIM-SM 路由器，谁负责向 RP 发 Join 或帮源注册？</strong><br/>',
        '  A：通过 Hello 报文选举 <strong>DR（指定路由器）</strong>——先比 <strong>DR 优先级（越大越优，默认 1）</strong>，相同再比<strong>接口 IP（越大越优）</strong>。注意这和 IGMPv2 查询器（小 IP 胜出）刚好相反！</p>',
        '  <p><strong>Q2：PIM-DM 里两条路由器同时往同一个网段推同一份视频流怎么办？</strong><br/>',
        '  A：会触发 <strong>Assert（断言）机制</strong>竞选唯一转发者：先比去往源的单播路由优先级（越小越优），再比 Cost（越小越优），最后比接口 IP（越大越优），输家自动闭嘴停发。</p>',
        '  <p><strong>Q3：如果企业想在没有手动敲 static-rp 的情况下自动选 RP 呢？</strong><br/>',
        '  A：使用 <strong>动态 RP（BSR/C-RP 机制）</strong>——几台核心路由器报名候选 RP，由选举出的 BSR（自举路由器）把 RP 列表通告全网，支持主备自动倒换！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>PIM</strong> 不自己算单播路由，直接借用 OSPF/IS-IS 单播路由表做 RPF 并构建组播分发树。</li>',
        '    <li><strong>PIM-DM</strong> 适合小而密网络（扩散 → 剪枝 → 嫁接）；<strong>PIM-SM</strong> 是大型企业首选（靠 RP 按需拉流）。</li>',
        '    <li>PIM-SM 先通过 <strong>RP 建 <code>(*,G)</code> 共享树 RPT</strong> 汇合，随后最后一跳网关按需切到更近的 <strong><code>(S,G)</code> 源最短树 SPT</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C8-1）：</strong>第 7 章 IP 组播圆满通关！下一章正式杀入下一代互联网底座——<strong>IPv6 地址全家族（GUA / ULA / FE80 / 组播 / 任播）</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-7-3-pim-dm-sm",
      vizIntro: "点击 5 步动态图解：先看 PIM-DM 如何扩散剪枝，再一步步追踪 PIM-SM 源端 Register、观众 (*,G) 汇合 RP，最后丝滑切换成直连源最短树 SPT！",
      labId: "lab-core-7-3-pim-dm-sm",
      labIntro: "你在为跨省大企业搭建组播主干网：选对稀疏模式 PIM-SM、在全网统一指定 static-rp 地址，并完成 RPT 共享树到 SPT 最短树的切换验证！",
      quizzes: [
        {
          q: "某大中型企业员工分散在 20 个分支，只有少数工位需要观看高清培训组播流。应优先选择哪种组播路由协议？",
          options: [
            "PIM-DM（密集推模式）",
            "PIM-SM（稀疏拉模式，配合 RP 集合点）",
            "仅靠二层 STP 生成树",
            "单播静态路由"
          ],
          answer: 1,
          explain: "接收者稀疏分散的大型网络首选 PIM-SM（拉模式），通过中心 RP 集合点按需拉流，避免 PIM-DM 周期性向全网扩散无关组播流量。"
        },
        {
          q: "在 PIM-SM 协议中，当最后一跳路由器刚收到观众的 IGMP 加群请求、且还不知道直播源 S 的具体 IP 时，它首先会创建哪一种表项并向 RP 发起加入？",
          options: [
            "`(*, G)` 共享树（RPT）表项",
            "`(S, G)` 源最短树（SPT）表项",
            "ARP 动态缓存表项",
            "DHCP 地址租约表项"
          ],
          answer: 0,
          explain: "初始阶段不知源地址，接收者侧路由器只能向 RP 发送 Join 构建以 RP 为根的共享树 RPT，对应表项为 (*, G)；收到流量获知源 S 后才可切向 SPT (S, G)。"
        },
        {
          q: "在 PIM-DM 推模式中，如果一个先前已经发送了 Prune（剪枝）停流的下游分支突然来了新观众要看直播，它会发送什么报文来快速恢复视频流？",
          options: [
            "Graft（嫁接）报文",
            "Register（注册）报文",
            "Leave（离开）报文",
            "NS（邻居请求）报文"
          ],
          answer: 0,
          explain: "PIM-DM 中被剪枝的接口若重新出现接收者需求，不必干等 3 分钟重扩散周期，而是主动向上游发送 Graft（嫁接）报文立刻恢复组播流量。"
        },
        {
          q: "在 PIM-SM 共享以太网段选举 DR（指定路由器）时，若两台路由器接口 DR 优先级相同，则谁会胜出？（注意对比 IGMPv2 查询器选举！）",
          options: [
            "接口 IP 地址最小的一台",
            "接口 IP 地址最大的一台",
            "MAC 地址最小的一台",
            "两台同时担任 DR 共同注册"
          ],
          answer: 1,
          explain: "PIM-SM 选 DR 先比 DR 优先级（越大越优），相同再比接口 IP 地址（越大越优）；这与 IGMPv2 查询器（IP 最小胜出）刚好相反，是 HCIP 高频易混点。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C8-1：IPv6 地址全家族（GUA / ULA / FE80 / 组播 / 任播）
     * ====================================================================== */
    {
      id: "core-8-1-ipv6-types",
      order: 17.1,
      code: "C8-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第8章 IPv6 核心知识：ICMPv6、NDP 与自动配置",
      title: "IPv6 地址全家族拆解 —— GUA 公网、ULA 私网、FE80 链路本地与组播任播",
      subtitle: "回扣缩写规则并深入 IPv6 户口本：记住“彻底没有广播”的铁律，一眼看懂每个网口自带的 FE80 地址",
      oneGoal: "一句话目标：一眼辨识 GUA、ULA、FE80、组播与任播地址，明确 FE80 绝不过路由器的转发边界。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>我们在 HCIA（3-3 课）已经学过 <span class="term" data-term="ipv6">IPv6</span> 有 128 位长、去前导 0 和唯一 <code>::</code> 缩写两铁律。今天打开 IPv6 内部户口本，你会发现它不仅地址海量大到给每粒沙子发门牌，还<strong>干掉了一个 IPv4 吵了几十年的旧习惯——彻底取消广播！</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏠 一、零前置拆解：IPv6 没有广播，只分三大阵营</h2>',
        '  <p>记住 IPv6 头号铁律：<strong>再也没有 <code>255.255.255.255</code> 广播地址！</strong>所有群发任务一律改用更安静优雅的组播替代。IPv6 全部地址分为三大类：<strong>单播（一对一）、组播（一对多）、任播（一对最近的一个）</strong>。</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>地址家族 / 名字</th><th>固定开头特征</th><th>对标 IPv4</th><th>能不能跨路由器转发？</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong><span class="term" data-term="gua-ula-lla">GUA 全球单播</span></strong></td><td><code>2000::/3</code>（常见 <code>2001::</code>/<code>240e::</code>）</td><td>合法公网 IP</td><td>✅ 全球互联网畅通</td></tr>',
        '      <tr><td><strong><span class="term" data-term="gua-ula-lla">ULA 唯一本地</span></strong></td><td><code>FC00::/7</code>（实际常用 <code>FD00::/8</code>）</td><td>内网私网 IP</td><td>⚠️ 仅企业内部，不出公网</td></tr>',
        '      <tr><td><strong><span class="term" data-term="gua-ula-lla">LLA 链路本地</span></strong></td><td><strong><code>FE80::/10</code></strong></td><td>（无，自动生成）</td><td>❌ <strong>绝不过路由器</strong>，仅同网段</td></tr>',
        '      <tr><td><strong>环回 / 未指定</strong></td><td><code>::1/128</code> / <code>::/128</code></td><td><code>127.0.0.1</code> / <code>0.0.0.0</code></td><td>仅本机测试 / 尚无地址占位</td></tr>',
        '      <tr><td><strong>组播地址</strong></td><td><code>FF00::/8</code></td><td>224~239 D 类</td><td>按范围（如 <code>FF02</code> 限本链路）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏷️ 生活类比：国际护照、厂区工牌与同屋桌号</div>',
        '    <p><strong>GUA</strong> 是全球都能寄快递的<strong>国际门牌</strong>；<strong>ULA</strong> 是大厂内部不对外公开的<strong>厂区编号</strong>；而每个网口开机自带的 <strong>FE80</strong> 则是<strong>同一间会议室里的桌号</strong>——哪怕还没领正式门牌，也能立刻用 FE80 跟对面坐着的邻居和网关私聊！（后续 OSPFv3 建邻居也全靠 FE80！）</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎯 二、必背的 3 个特殊组播地址 &amp; 神秘的任播（Anycast）</h2>',
        '  <ul>',
        '    <li><strong><code>FF02::1</code>（所有节点）：</strong>本链路所有启用 IPv6 的设备都在这个群（相当于替代老广播）。</li>',
        '    <li><strong><code>FF02::2</code>（所有路由器）：</strong>本链路只有路由器在这个群，电脑找网关（RS）就往这发！</li>',
        '    <li><strong><span class="term" data-term="solicited-node">请求节点组播地址</span>（<code>FF02::1:FFxx:xxxx</code>）：</strong>每个单播地址都会自动对应加入一个专用小群——固定前缀 <code>FF02::1:FF</code> 拼上自身地址的<strong>最后 24 位</strong>（6 个十六进制字符），下节课取代 ARP 广播全靠它！</li>',
        '    <li><strong>任播（Anycast）：</strong>长相和普通单播完全一样，专门把<strong>同一个 IPv6 地址配在多台服务器上</strong>（比如多地 DNS）。用户访问时，路由器自动把流量送给<strong>路由距离最近的那一台</strong>！</li>',
        '  </ul>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（IPv6 基础双开）</div>',
        '    <div class="cli-line"><code>[R1] ipv6</code><br/><code>[R1-GigabitEthernet0/0/1] ipv6 enable</code><br/><code>[R1-GigabitEthernet0/0/1] ipv6 address 2001:DB8:1::1 64</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>[R1] ipv6</strong>：全局开启 IPv6 转发能力（漏敲后面全白配）</span>',
        '      <span class="cli-word-chip"><strong>ipv6 enable</strong>：接口启用 IPv6（立刻自动生成 FE80 地址）</span>',
        '      <span class="cli-word-chip"><strong>ipv6 address ... 64</strong>：配置 GUA 地址与 64 位前缀长度</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>查接口自动生成的 FE80 和已配的 GUA 敲 <code>display ipv6 interface brief</code>；删错地址前加 <code>undo</code> 即可。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我只敲了 <code>ipv6 enable</code> 没配任何地址，接口就已经有了一个 <code>FE80::</code> 地址？</strong><br/>',
        '  A：这是 IPv6 的贴心设计！只要启用 IPv6，接口会立刻用 EUI-64（或随机规则）自动生成 <code>FE80::</code> 链路本地地址，确保邻居发现、找网关、路由协议立刻能开口说话。</p>',
        '  <p><strong>Q2：我能用笔记本去 Ping 隔着三台路由器的另一栋楼接口上的 <code>FE80::2</code> 吗？</strong><br/>',
        '  A：<strong>绝对不行！</strong>路由器铁律规定绝不跨网段转发源或目的为 <code>FE80::</code> 的包。跨网段互访必须使用 GUA 或 ULA。</p>',
        '  <p><strong>Q3：任播地址和单播地址从数字上能一眼区分吗？</strong><br/>',
        '  A：不能！任播是从单播地址空间里划出来的，外观一模一样，区别只在于它是配在<strong>多台不同设备</strong>上，并在配置时加 <code>anycast</code> 关键字提醒路由器。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>IPv6 <strong>彻底取消广播</strong>，只保留单播、组播（<code>FF00::/8</code>）和就近响应的任播。</li>',
        '    <li>单播三大家族：<strong>GUA（<code>2000::/3</code> 公网）</strong>、<strong>ULA（<code>FC00::/7</code> 私网）</strong>、<strong>LLA（<code>FE80::/10</code> 同网段私聊不过路由器）</strong>。</li>',
        '    <li>牢记 <code>FF02::1</code>（全节点）、<code>FF02::2</code>（全路由器）与<strong>请求节点组播 <code>FF02::1:FF</code> + 末 24 位</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C8-2）：</strong>IPv6 扔掉广播和 ARP 之后，电脑怎么找网关、怎么问邻居 MAC、怎么检查地址撞号？下节揭秘全能管家 <strong>ICMPv6 与 NDP 邻居发现协议</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-8-1-ipv6-types",
      vizIntro: "点击 5 步动态图解：一张图看懂 GUA 全球公网、ULA 园区私网、FE80 同链路围栏、FF02::1/::2 与请求节点组播，以及任播就近访问！",
      labId: "lab-core-8-1-ipv6-types",
      labIntro: "给企业不同场景挑选正确的 IPv6 地址类型、算出请求节点组播地址，并排查一个“隔着路由器 Ping 不通 FE80”的经典新手错配！",
      quizzes: [
        {
          q: "关于 IPv6 接口自动生成的链路本地地址（`FE80::/10`），以下说法正确的是？",
          options: [
            "它是全球公网单播地址，可以直接用来访问外网网站",
            "它只在当前直连链路/同一网段内有效，路由器绝不会将其跨网段转发",
            "必须在路由器上搭建 DHCPv6 服务器后才能生成",
            "它取代了 IPv6 的 `FF02::1` 组播地址"
          ],
          answer: 1,
          explain: "FE80::/10 是链路本地地址（LLA），只要接口开启 ipv6 enable 就自动生成，作用范围严格限制在本地直连链路，不过路由器。"
        },
        {
          q: "某主机接口的 IPv6 单播地址是 `2001:DB8::12:3456:789A`，它自动加入的请求节点组播地址（Solicited-Node）是？",
          options: [
            "`FF02::1`",
            "`FF02::2`",
            "`FF02::1:FF56:789A`",
            "`FF02::1:FF12:3456`"
          ],
          answer: 2,
          explain: "请求节点组播地址由固定前缀 FF02::1:FF 拼接目标单播地址的最后 24 位（6 个十六进制字符）组成，即 56:789A -> FF02::1:FF56:789A。"
        },
        {
          q: "IPv6 地址中，专门用来对应 IPv4 私网地址（如 `10.0.0.0/8`、`192.168.0.0/16`）、仅在企业内部使用而不在公网路由的地址类型是？",
          options: [
            "GUA（`2000::/3`）",
            "ULA（`FC00::/7`，常用 `FD00::/8`）",
            "LLA（`FE80::/10`）",
            "任播地址（Anycast）"
          ],
          answer: 1,
          explain: "ULA（唯一本地地址，FC00::/7，当前分配使用 FD00::/8）是 IPv6 中的私有内网地址，可在园区内跨网段路由但不出现在全球公网路由表中。"
        },
        {
          q: "在华为路由器上配置 IPv6 接口地址前，为了确保设备能够正常转发 IPv6 流量并让接口生成 `FE80::` 地址，正确的开启顺序是？",
          options: [
            "仅在接口下敲 `ipv6 address` 即可，无需全局开启",
            "先在系统视图敲 `ipv6` 全局使能，再进接口视图敲 `ipv6 enable`（并配置 GUA/ULA）",
            "先敲 `multicast routing-enable`",
            "先关闭接口的以太网二层 MAC 地址"
          ],
          answer: 1,
          explain: "华为设备默认需在系统视图执行 `ipv6` 开启全局 IPv6 报文转发，然后在接口视图执行 `ipv6 enable` 使能接口 IPv6 协议栈（自动生成 FE80）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C8-2：ICMPv6 与 NDP（RS/RA、NS/NA、DAD、重定向）
     * ====================================================================== */
    {
      id: "core-8-2-icmpv6-ndp",
      order: 17.2,
      code: "C8-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第8章 IPv6 核心知识：ICMPv6、NDP 与自动配置",
      title: "IPv6 彻底扔掉了广播和 ARP！—— ICMPv6 与 NDP（RS/RA、NS/NA、DAD、重定向）",
      subtitle: "看懂全能管家 NDP 的 5 种核心报文，亲眼见证请求节点组播怎么把吵闹的 ARP 广播送进博物馆",
      oneGoal: "一句话目标：分清 NDP 的 RS/RA、NS/NA、DAD 与 Redirect 分工，理解其如何用精准组播替代 IPv4 ARP 广播。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节课刚记住：IPv6 世界里<strong>彻底没有广播</strong>！可是没有广播之后，新插上网线的电脑连三个最基础的问题都犯难了：<strong>① 谁是我的网关？② 邻居的 <span class="term" data-term="mac">MAC 地址</span> 是多少？③ 我刚配的 IP 有没有跟别人撞号？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎩 一、零前置拆解：全能管家 NDP（基于 ICMPv6 的 5 种报文）</h2>',
        '  <p>IPv6 直接把这些杂活全打包交给 <strong><span class="term" data-term="ndp-icmpv6">NDP（邻居发现协议）</span></strong>，它是跑在 ICMPv6 上的 5 种专用小纸条（记住<strong>两对 + 一个纠偏</strong>）：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>ICMPv6 Type</th><th>报文名字</th><th>发给谁？</th><th>核心职责（对标 IPv4）</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><code>133</code></td><td><strong>RS</strong>（路由器请求）</td><td><code>FF02::2</code>（全路由器）</td><td>电脑刚开机：“谁是网关？发个前缀来！”</td></tr>',
        '      <tr><td><code>134</code></td><td><strong>RA</strong>（路由器通告）</td><td><code>FF02::1</code>（全节点）或单播</td><td>路由器回答：“我是网关，前缀是 <code>2001:DB8::/64</code>”</td></tr>',
        '      <tr><td><code>135</code></td><td><strong>NS</strong>（邻居请求）</td><td><strong>请求节点组播</strong>（或单播）</td><td>问邻居 MAC / 做 <strong><span class="term" data-term="dad">DAD</span> 撞号自检</strong>（替代 <span class="term" data-term="arp">ARP</span> 请求）</td></tr>',
        '      <tr><td><code>136</code></td><td><strong>NA</strong>（邻居通告）</td><td>单播（DAD 时发 <code>FF02::1</code>）</td><td>“我就是！我的 MAC 是 XX” / 喊“这号有人在用了！”</td></tr>',
        '      <tr><td><code>137</code></td><td><strong>Redirect</strong>（重定向）</td><td>单播源主机</td><td>告诉电脑“去某网段走旁边那台路由器更近”</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔍 二、零跳跃推演：NS/NA 替代 ARP &amp; DAD 怎么查撞号？</h2>',
        '  <p><strong>场景 1：PC-A 想问 PC-B（<code>2001:DB8:1::2</code>）的 MAC 地址（替代 ARP）</strong></p>',
        '  <ol>',
        '    <li>PC-A 把目标地址末尾 24 位取出，拼成 <span class="term" data-term="solicited-node">请求节点组播地址</span> <code>FF02::1:FF00:0002</code>，发出一封 <strong>NS（Type 135）</strong>。</li>',
        '    <li>同楼层其他 49 台无关电脑的网卡在硬件层直接丢弃，<strong>只有 PC-B 收到了这封 NS！</strong></li>',
        '    <li>PC-B 立刻单播回一封 <strong>NA（Type 136）</strong>，附上自己的真实 MAC 地址。PC-A 把它记进邻居表，通信开启！</li>',
        '  </ol>',
        '  <p><strong>场景 2：PC-A 刚拿到新 IPv6 地址，做 <span class="term" data-term="dad">DAD 重复地址检测</span></strong></p>',
        '  <p>它先把新地址标成 <code>Tentative</code>（试验态），然后用<strong>源地址 <code>::</code>（未指定）</strong>、目的地址为自己新地址对应的请求节点组播发一封 <strong>NS</strong>——问一句“有人在用我这个号吗？”。<strong>如果无人回应 NA，转正成功！一旦有人往 <code>FF02::1</code> 回了 NA，立刻判定撞号冲突并停用！</strong></p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🔕 生活类比：大喇叭吼 vs 精准敲门</div>',
        '    <p>IPv4 的 ARP 像半夜在走廊拿着大喇叭喊“谁是张三？”吵醒一整层楼；IPv6 的 NS/NA 则是走到尾号匹配的那一两扇门前轻轻敲门（请求节点组播），既省电又安静还自带防伪！</p>',
        '  </div>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（查邻居表 &amp; 开 RA）</div>',
        '    <div class="cli-line"><code>&lt;R1&gt; display ipv6 neighbors</code><br/><code>[R1-GigabitEthernet0/0/1] undo ipv6 nd ra halt</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>display ipv6 neighbors</strong>：查看 NDP 邻居表（相当于 IPv4 display arp）</span>',
        '      <span class="cli-word-chip"><strong>undo ipv6 nd ra halt</strong>：解除默认抑制，允许路由器对外发送 RA 公告</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>华为路由器接口默认 <strong>禁止发 RA（halt）</strong>！如果实验里电脑迟迟收不到网关前缀，先敲一句 <code>undo ipv6 nd ra halt</code>；查邻居状态时注意 <code>REACHABLE</code> 才是新鲜可达。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么做 DAD 重复地址检测时，NS 报文的源 IP 必须是 <code>::</code>？</strong><br/>',
        '  A：因为新地址还没确认是否跟别人撞号，贸然拿它当源地址发包会污染别人的表项！所以只能用“空占位符”未指定地址 <code>::</code> 发问。</p>',
        '  <p><strong>Q2：NDP 邻居表里的 <code>INCOMPLETE</code>、<code>REACHABLE</code>、<code>STALE</code> 是什么意思？</strong><br/>',
        '  A：<code>INCOMPLETE</code> = 刚发出 NS 还在等对方回 MAC；<code>REACHABLE</code> = 刚确认完非常新鲜；<code>STALE</code> = 过了一会儿没互动，下次发包前会重新单播发 NS 复核（不像 ARP 直接删表重广播！）。</p>',
        '  <p><strong>Q3：华为路由器不敲 <code>undo ipv6 nd ra halt</code> 会影响 <code>NS/NA</code> 查 MAC 吗？</strong><br/>',
        '  A：不会！<code>ra halt</code> 只禁止路由器主动发 <strong>RA 网关通告</strong>（影响 SLAAC 和自动发现网关），正常的 NS/NA 邻居解析照常工作。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>NDP（基于 ICMPv6）</strong>用 5 种报文包办所有底层发现：<code>RS/RA</code> 找网关拿前缀、<code>NS/NA</code> 查 MAC、<code>Redirect</code> 纠偏。</li>',
        '    <li><strong>NS/NA</strong> 基于<strong>请求节点组播</strong>替代了吵闹的 IPv4 ARP 广播，大幅降低局域网干扰。</li>',
        '    <li><strong>DAD 重复地址检测</strong>用源地址 <code>::</code> 发 NS 查撞号；华为接口默认禁发 RA，需敲 <strong><code>undo ipv6 nd ra halt</code></strong> 开启。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C8-3）：</strong>路由器发出 RA 公告以后，员工电脑怎么看懂公告里的 <strong>M 位和 O 位开关</strong>，自己秒拼全球 IPv6 地址上网？下节通关 <strong>SLAAC 与 DHCPv6</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-8-2-icmpv6-ndp",
      vizIntro: "点击 5 步动态图解：完整观看 IPv6 新主机开机后的 RS/RA 寻网关、DAD 未指定源撞号自检、请求节点组播 NS/NA 替代 ARP 以及 Redirect 重定向！",
      labId: "lab-core-8-2-icmpv6-ndp",
      labIntro: "给 3 种 IPv6 通信场景选对 NDP 报文（RS/RA、NS/NA、DAD），并修复华为路由器默认“禁发 RA 公告”导致终端拿不到网关的故障！",
      quizzes: [
        {
          q: "在 IPv6 网络中，以下哪一对 ICMPv6/NDP 报文组合彻底取代了 IPv4 中用来解析目标 MAC 地址的 ARP 广播？",
          options: [
            "RS（Type 133）与 RA（Type 134）",
            "NS（Type 135）与 NA（Type 136）",
            "Redirect（Type 137）与 Echo Reply",
            "IGMP Query 与 Report"
          ],
          answer: 1,
          explain: "RS/RA 用于路由器发现与前缀通告；NS（邻居请求）和 NA（邻居通告）基于请求节点组播实现地址解析，彻底取代了 IPv4 的 ARP 广播。"
        },
        {
          q: "一台 IPv6 主机在启用新地址前执行 DAD（重复地址检测），它发出的 NS 报文中源 IPv6 地址必须是？",
          options: [
            "自己正准备启用的那个新 GUA 地址",
            "`::`（未指定地址）",
            "`FF02::1`（所有节点组播地址）",
            "`::1`（本机环回地址）"
          ],
          answer: 1,
          explain: "DAD 期间新地址尚未确认唯一，不能用作源地址对外发包，因此 RFC 规定必须使用未指定地址 `::` 作为 DAD NS 报文的源地址。"
        },
        {
          q: "主机刚插上网线想主动询问“局域网里哪台设备是我的默认网关并告诉我网段前缀？”，它会把 RS 报文发送到哪个组播地址？",
          options: [
            "`FF02::1`（本链路所有节点）",
            "`FF02::2`（本链路所有路由器）",
            "`224.0.0.5`（OSPF 所有路由器）",
            "`FE80::1`"
          ],
          answer: 1,
          explain: "RS（路由器请求）只需要本链路上的路由器听到并回应，因此目的地址固定为 FF02::2（所有路由器组播地址）。"
        },
        {
          q: "在华为路由器接口上配置好了 IPv6 前缀准备让员工电脑自动发现网关，但抓包发现路由器始终不发送 RA 报文。最可能漏敲了哪条命令？",
          options: [
            "`undo ipv6 nd ra halt`",
            "`igmp enable`",
            "`stp edged-port enable`",
            "`pim sm`"
          ],
          answer: 0,
          explain: "华为路由器接口默认处于抑制发送 RA（ra halt）状态，必须进接口视图敲 `undo ipv6 nd ra halt` 才会周期性发送或响应 RS 发送 RA 公告。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C8-3：SLAAC 无状态自动配置与有状态/无状态 DHCPv6
     * ====================================================================== */
    {
      id: "core-8-3-slaac-dhcpv6",
      order: 17.3,
      code: "C8-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第8章 IPv6 核心知识：ICMPv6、NDP 与自动配置",
      title: "插上网线秒获全球地址 —— SLAAC 无状态自动配置与有状态/无状态 DHCPv6",
      subtitle: "手把手算通 EUI-64（插 FFFE + 第 7 位翻转），一表看穿 RA 里的 M 位与 O 位怎么指挥 DHCPv6",
      oneGoal: "一句话目标：能独立算出任意 MAC 的 EUI-64 接口 ID，并根据需求正确设置 RA 报文的 M 位与 O 位。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节课我们打通了 <span class="term" data-term="ndp-icmpv6">NDP</span> 的 <code>RS/RA</code>——路由器已经能大声喊出“本小区前缀是 <code>2001:DB8:1::/64</code>！”了。那么问题来了：<strong>员工电脑拿到这前 64 位小区前缀后，后 64 位门牌号怎么自己凑齐？如果要统一发 DNS 服务器或严格登记每台电脑租期，又怎么联动 <span class="term" data-term="dhcp">DHCP</span> 的升级版 DHCPv6？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔢 一、零跳跃手把手算例：EUI-64 变身术（48 位 MAC → 64 位接口 ID）</h2>',
        '  <p>电脑在 <span class="term" data-term="slaac-dhcpv6">SLAAC 无状态自动配置</span> 中，最经典的后 64 位拼装法就是 <span class="term" data-term="eui-64">EUI-64</span>。假设电脑网卡 MAC 地址是 <strong><code>00-1E-C9-22-33-44</code></strong>：</p>',
        '  <ol>',
        '    <li><strong>正中间劈开，插入固定 <code>FFFE</code>：</strong><br/><code>001E:C9</code> + <strong><code>FF:FE</code></strong> + <code>22:3344</code> → <code>001E:C9FF:FE22:3344</code></li>',
        '    <li><strong>第 1 字节的左数第 7 个二进制位（U/L 位）翻转（0 变 1，1 变 0）：</strong><br/>原第 1 字节是 <code>00</code> = 二进制 <code>0000 00<strong>0</strong>0</code> → 第 7 位 <code>0</code> 翻成 <code>1</code> → <code>0000 00<strong>1</strong>0</code> = <strong><code>02</code></strong>！</li>',
        '    <li><strong>拼合完成：</strong>EUI-64 接口 ID = <strong><code>021E:C9FF:FE22:3344</code></strong>；再加上 RA 的 64 位前缀，最终全球 IPv6 地址就是 <code>2001:DB8:1:0:021E:C9FF:FE22:3344/64</code>！（再过一次 <span class="term" data-term="dad">DAD</span> 确认没撞号即可转正！）</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🧰 速算小技巧：懒人不用每次转二进制！</div>',
        '    <p>十六进制第 2 位字符只需<strong>加 2 或减 2</strong>（<code>0↔2, 1↔3, 4↔6, 5↔7, 8↔A, 9↔B, C↔E, D↔F</code>），例如 <code>00→02</code>、<code>52→50</code>、<code>0C→0E</code>，考试做选择题 3 秒秒杀！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎛️ 二、一表看穿 RA 里的 M 位与 O 位：三种自动配地址组合</h2>',
        '  <p>路由器发出的 RA 公告里藏着两个关键开关比特——<strong>M 位（Managed，管地址）</strong>与 <strong>O 位（Other，管 DNS 等其他参数）</strong>，直接指挥员工电脑怎么走（<span class="term" data-term="slaac-dhcpv6">SLAAC 与 DHCPv6</span>）：</p>',
        '  <table class="compare-table">',
        '    <thead><tr><th>M 位</th><th>O 位</th><th>电脑怎么拿 IPv6 地址？</th><th>怎么拿 DNS 服务器等参数？</th><th>方案名称</th></tr></thead>',
        '    <tbody>',
        '      <tr><td><strong><code>0</code></strong></td><td><strong><code>0</code></strong></td><td><strong>自己拼（SLAAC）</strong></td><td>不向 DHCPv6 要（或 RA 自带 RDNSS）</td><td>纯 SLAAC（无状态，最轻盈）</td></tr>',
        '      <tr><td><strong><code>0</code></strong></td><td><strong><code>1</code></strong></td><td><strong>自己拼（SLAAC）</strong></td><td><strong>向 DHCPv6 要 DNS（2 步交互）</strong></td><td>SLAAC + 无状态 DHCPv6</td></tr>',
        '      <tr><td><strong><code>1</code></strong></td><td><code>0 / 1</code></td><td><strong>向 DHCPv6 申请（4 步 SARR）</strong></td><td>向 DHCPv6 一起领（M=1 时忽略 O）</td><td>有状态 DHCPv6（严格管控租期）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>💡 记忆提示：</strong>IPv4 DHCP 有 DORA 四步（Discover/Offer/Request/Ack）；<strong>有状态 DHCPv6</strong> 也有对应四步，口诀叫 <strong>SARR（Solicit → Advertise → Request → Reply）</strong>！</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 YunShan OS / VRP（设置 RA M/O 标志位）</div>',
        '    <div class="cli-line"><code>[R1-GigabitEthernet0/0/1] undo ipv6 nd ra halt</code><br/><code>[R1-GigabitEthernet0/0/1] ipv6 nd autoconfig managed-address-flag</code><br/><code>[R1-GigabitEthernet0/0/1] ipv6 nd autoconfig other-flag</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>undo ipv6 nd ra halt</strong>：允许接口发送 RA 公告</span>',
        '      <span class="cli-word-chip"><strong>managed-address-flag</strong>：把 M 位拨成 1（有状态 DHCPv6 分地址）</span>',
        '      <span class="cli-word-chip"><strong>other-flag</strong>：把 O 位拨成 1（向 DHCPv6 要 DNS 等其他参数）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/排障提示：</strong>如果只想走「SLAAC + 无状态 DHCPv6（<code>M=0, O=1</code>）」，记得敲 <code>undo ipv6 nd autoconfig managed-address-flag</code> 只保留 <code>other-flag</code>！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么现在很多 Windows 电脑 / 手机在 SLAAC 下不用 EUI-64，而是随机生成后 64 位？</strong><br/>',
        '  A：出于隐私保护！因为 EUI-64 直接把你的硬件 MAC 写进了全球公网 IPv6 地址里，别人一查就知道你是同一台设备跨网漫游。现代系统默认用随机接口 ID，但 HCIP 考场依然必考 EUI-64 计算！</p>',
        '  <p><strong>Q2：既然有状态 DHCPv6（M=1）已经给电脑发了地址，电脑还需要看 RA 吗？</strong><br/>',
        '  A：<strong>必须看！</strong>因为 DHCPv6 协议本身不下发默认网关地址，电脑的默认网关仍然得靠路由器 RA 公告里的源 <code>FE80::</code> 地址来学习！</p>',
        '  <p><strong>Q3：DHCPv6 运行在哪个 UDP 端口？</strong><br/>',
        '  A：客户端监听 <strong>UDP 546</strong>，服务器监听 <strong>UDP 547</strong>（对比 IPv4 DHCP 是 68 / 67），使用组播地址 <code>FF02::1:2</code> 寻找服务器。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>EUI-64</strong> 两步法：MAC 中间插 <strong><code>FFFE</code></strong> + 第 1 字节第 7 位 U/L 比特翻转（十六进制低位 0↔2）。</li>',
        '    <li><strong>RA 标志位决策：</strong><code>M=0,O=0</code> 纯 SLAAC；<code>M=0,O=1</code> SLAAC+无状态 DHCPv6 要 DNS；<code>M=1</code> 有状态 DHCPv6（SARR 四步）。</li>',
        '    <li>无论哪种模式，IPv6 终端的<strong>默认网关依然来自 RA 报文</strong>的源 <code>FE80::</code> 地址。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C9-1）：</strong>第 8 章 IPv6 核心圆满通关！下一章（WP-09）我们给企业大门请出真保安——<strong>华为防火墙安全区域（Trust/Untrust/DMZ）、状态检测会话表与设备防刷加固</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-8-3-slaac-dhcpv6",
      vizIntro: "点击 5 步动态图解：亲眼看 48 位 MAC 通过插 FFFE + 翻转第 7 位变身 EUI-64，再分别切换 M/O 开关观看纯 SLAAC、无状态与有状态 DHCPv6！",
      labId: "lab-core-8-3-slaac-dhcpv6",
      labIntro: "亲手拨动路由器 RA 里的 M 位与 O 位开关匹配公司策略，并完成一次 MAC → EUI-64 接口 ID 推导与 RA 网关排障！",
      quizzes: [
        {
          q: "某台设备的 MAC 地址为 `00-11-22-33-44-55`，使用 EUI-64 规则生成的 64 位 IPv6 接口 ID 应该是？",
          options: [
            "`0011:22FF:FE33:4455`",
            "`0211:22FF:FE33:4455`",
            "`0211:22FE:FF33:4455`",
            "`FE80:0011:2233:4455`"
          ],
          answer: 1,
          explain: "EUI-64 两步法：① 正中间插入 FFFE 得到 0011:22FF:FE33:4455；② 第一字节 00 的第 7 位翻转（0 变 1）得到 02，最终为 0211:22FF:FE33:4455。"
        },
        {
          q: "企业希望员工电脑利用 SLAAC 自行拼接 IPv6 地址，同时由 DHCPv6 服务器统一下发 DNS 服务器地址。路由器发出的 RA 报文中 `M` 位与 `O` 位应如何设置？",
          options: [
            "`M = 0, O = 0`",
            "`M = 0, O = 1`",
            "`M = 1, O = 0`",
            "`M = 1, O = 1`"
          ],
          answer: 1,
          explain: "M 位控制是否由 DHCPv6 分配 IP 地址（0 = 否，走 SLAAC）；O 位控制是否向 DHCPv6 获取 DNS 等其他参数（1 = 是）。所以 SLAAC + 无状态 DHCPv6 对应 M=0, O=1。"
        },
        {
          q: "在有状态 DHCPv6 分配地址的过程中，客户端与服务器之间完成的四步交互顺序是？",
          options: [
            "Discover → Offer → Request → Ack",
            "Solicit → Advertise → Request → Reply",
            "RS → RA → NS → NA",
            "Hello → DD → LSR → LSU"
          ],
          answer: 1,
          explain: "IPv4 DHCP 为 DORA 四步；有状态 DHCPv6 对应为 SARR 四步（Solicit → Advertise → Request → Reply），运行在 UDP 546/547 端口。"
        },
        {
          q: "当企业采用有状态 DHCPv6（`M = 1`）为办公电脑分配全球 IPv6 地址和 DNS 时，办公电脑通常通过哪种方式获取自己的默认网关地址？",
          options: [
            "从 DHCPv6 服务器 Reply 报文中下发的网关字段获取",
            "从本链路路由器发送的 RA（路由器通告）报文的源 `FE80::` 地址学习",
            "固定默认使用 `2001::1`",
            "向 DNS 服务器发起 AAAA 查询"
          ],
          answer: 1,
          explain: "DHCPv6 协议默认不下发默认网关地址；即使在有状态 DHCPv6（M=1）模式下，IPv6 主机仍需接收路由器的 RA 报文来自动学习默认网关（源 FE80::）。"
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
