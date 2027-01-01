/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 4 章（WP-11）零基础保姆微课
 * 对应课程：A4-1 (order 24.1), A4-2 (order 24.2), A4-3 (order 24.3), A4-4 (order 24.4)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    /* 迁移自 lessons-adv-p2.js (5 条，key 保持完全一致) */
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
    },
    /* 新增 3 条 (WP-11) */
    {
      key: "port-isolate",
      term: "端口隔离（Port Isolate）",
      aliases: ["端口隔离", "Port Isolate", "L2隔离", "ALL隔离"],
      full: "Port Isolation（同 VLAN 内端口间二层/三层隔离）",
      stage: "HCIP-Adv",
      oneLiner: "不用拆分多个 VLAN，就能把同一个隔离组内的端口彼此挡开！默认 **L2 模式**仅二层隔离（同网段不能直接发帧，但经网关三层仍可互访）；**ALL 模式**二层和三层全部隔离，连经过网关转发也一并拒绝。",
      analogy: "就像住同一个公寓楼层的单身公寓（同 VLAN）：**L2 隔离**是不许直接敲隔壁邻居房门，但可以去楼下物业前台（网关）转交物品；**ALL 隔离**是连物业前台都严禁你们互相转交！"
    },
    {
      key: "macsec",
      term: "MACsec 二层链路加密",
      aliases: ["MACsec", "802.1AE", "二层加密"],
      full: "MAC Security（IEEE 802.1AE 介质访问控制安全）",
      stage: "HCIP-Adv",
      oneLiner: "在以太网数据帧（二层）层面逐跳进行**硬件线速加密与完整性校验**的安全技术，专门防备黑客剪开物理光纤做分光窃听或篡改数据帧，且几乎不增加转发时延。",
      analogy: "普通网线像用透明塑料袋寄信，谁半路偷看（光纤分光）都能看光；MACsec 则给每一帧套上了硬件自动锁死的高强度保险箱，只有对面合法交换机能解开，半路偷窥只能看到乱码！"
    },
    {
      key: "storm-control",
      term: "风暴控制（Storm Control）",
      aliases: ["Storm Control", "风暴抑制", "广播风暴抑制"],
      full: "Traffic Storm Control（广播/未知组播/未知单播抑制）",
      stage: "HCIP-Adv",
      oneLiner: "在交换机端口上为广播、未知组播和未知单播报文设置速率上下限阈值。当某台终端中病毒或局部成环疯狂喷发广播包时，交换机自动丢包限速或直接关闭端口（error-down），保护整栋楼不被拖垮。",
      analogy: "就像给每户人家装的**智能水表限流阀**：平时正常用水畅通无阻，一旦某户水管爆裂疯狂喷水（病毒广播风暴），阀门立刻限流甚至直接关闸，免得把整栋楼都淹了！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * A4-1：Super-VLAN + Proxy ARP 聚合与 MUX VLAN 三角色精细隔离
     * ====================================================================== */
    {
      id: "adv-4-1-super-mux-vlan",
      order: 24.1,
      code: "A4-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第4章 以太网高级技术与接入层安全（10%）",
      title: "省 IP 又管访客 —— Super-VLAN + Proxy ARP 聚合与 MUX VLAN 三角色精细隔离",
      subtitle: "既要隔离广播又不想浪费 IP 子网？用 Super-VLAN 共享一个大网关；不用写几十条 ACL 管住访客互访？用 MUX VLAN 三角色一键搞定！",
      oneGoal: "一句话目标：算清传统 VLAN 的 IP 浪费账本，掌握 Super-VLAN + Proxy ARP 共享网关原理，并分清 MUX VLAN 三种角色的访问权限。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在第 3 章（<strong>A3-1 / A3-2</strong>）我们刚打通了 IPv6 动态路由全景（OSPFv3、IS-IS 多拓扑与 BGP4+）。现在回到企业每天都会碰到的<strong>园区接入层交换机</strong>：老板提了两个接地气的要求——① <em>“我们写字楼有 20 个几人的小创业团队，既要隔离广播又不能把公司珍贵的公网/内网 IP 全浪费在网关和广播号上！”</em> ② <em>“大厅免费 Wi-Fi 里，所有访客都能访问认证服务器，但访客手机之间绝不许私下互连偷窥，别给我写几百条 <span class="term" data-term="acl">ACL</span>！”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>💰 一、算一笔明白账：Super-VLAN 怎么省下海量 IP？</h2>',
        '  <p>在传统的 <span class="term" data-term="vlan">VLAN</span> 方案里，每个部门必须独占一个独立的 IP 子网，而<strong>每个子网都要白白扣掉 3 个固定地址</strong>：网络号（第 1 个）+ 广播地址（最后 1 个）+ 网关地址（通常 <code>.1</code>）。</p>',
        '  <p><strong>零跳跃手算对比（假设有 20 个小团队，每团队 5 台电脑）：</strong></p>',
        '  <ul>',
        '    <li><strong>传统粗放分法（每队给一个 <code>/24</code>）：</strong>20 × 256 = <strong>5120 个 IP</strong>，实际只用了 100 台电脑，浪费率高达 <strong>98%</strong>！</li>',
        '    <li><strong>传统抠门分法（每队给一个 <code>/29</code>，共 8 个地址）：</strong>每个小网段要扣掉网络号 + 广播号 + 网关 = <strong>3 个固定地址</strong>，20 个小队光固定损耗就浪费 <strong>20 × 3 = 60 个 IP</strong>！而且某个队突然来了第 6 个人直接没号可用，扩展性极差。</li>',
        '    <li><strong><span class="term" data-term="super-vlan-proxy">Super-VLAN 与 Proxy ARP</span>（VLAN 聚合）：</strong>把这 20 个小队分别放进 <code>Sub-VLAN 10、20、30…</code>（隔离各自广播），但<strong>严禁给 Sub-VLAN 配三层 VLANIF 网关</strong>；然后把它们统统装进同一个 <code>Super-VLAN 100</code>，全楼只配 <strong>1 个</strong> <code>VLANIF 100: 10.1.0.1/24</code>！总共只扣 1 套（3 个）固定地址，IP 像池塘一样动态按需分配，哪个队扩人都不愁！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏢 生活类比：共享前台的独立隔音包厢</div>',
        '    <p>20 个创业小团队（<strong>Sub-VLAN</strong>）各住一间独立隔音包厢，互相听不到对方吵闹（隔离广播）；但不再给每个包厢都白配一个收发室和 3 个浪费的门牌号——大家共用走廊里 <strong>1 个总前台（Super-VLAN 网关）</strong>。如果 10 号包厢想给 20 号包厢递文件怎么办？<strong>直接交给总前台代理转发（Proxy ARP）！</strong></p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔄 二、零跳跃推演：Sub-VLAN 10 的电脑 A 怎么找 Sub-VLAN 20 的电脑 B？</h2>',
        '  <p>虽然电脑 A（<code>10.1.0.10/24</code>）和电脑 B（<code>10.1.0.21/24</code>）<strong>在同一个网段</strong>，但它们分属不同 Sub-VLAN，二层广播发不到对方那里！开启 <strong>Proxy ARP（代理 ARP）</strong>后，数据一步步这样走通：</p>',
        '  <ol>',
        '    <li>电脑 A 发 <span class="term" data-term="arp">ARP</span> 广播询问：“谁是 <code>10.1.0.21</code>？”因为被 Sub-VLAN 隔开，电脑 B <strong>收不到</strong>。</li>',
        '    <li><strong>Super-VLAN 100 的网关</strong>听到了这个请求，发现开启了 <code>inter-sub-vlan-proxy</code>，于是网关<strong>冒充电脑 B</strong> 回复电脑 A：“我就是！把包发给我的 MAC 吧！”</li>',
        '    <li>电脑 A 把数据包发给网关；网关查表知道 <code>10.1.0.21</code> 在 <code>Sub-VLAN 20</code>，再代为发 ARP 找到电脑 B 的真实 MAC，<strong>把包三层转发过去！</strong></li>',
        '  </ol>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 Super-VLAN 与 Sub-VLAN 间 Proxy ARP</div>',
        '    <div class="cli-line"><code>[SW] vlan batch 10 20 100</code><br/><code>[SW] vlan 100</code><br/><code>[SW-vlan100] aggregate-vlan</code><br/><code>[SW-vlan100] access-vlan 10 20</code><br/><code>[SW] interface Vlanif 100</code><br/><code>[SW-Vlanif100] ip address 10.1.0.1 24</code><br/><code>[SW-Vlanif100] arp-proxy inter-sub-vlan-proxy enable</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>aggregate-vlan</strong>：把 VLAN 100 声明为聚合主 Super-VLAN</span>',
        '      <span class="cli-word-chip"><strong>access-vlan 10 20</strong>：把 Sub-VLAN 10 和 20 纳入聚合</span>',
        '      <span class="cli-word-chip"><strong>Vlanif 100</strong>：只给 Super-VLAN 配唯一三层网关</span>',
        '      <span class="cli-word-chip"><strong>inter-sub-vlan-proxy</strong>：开启 Sub-VLAN 之间的代理 ARP</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>硬性铁律 / 反悔提示：</strong>Super-VLAN 里<strong>绝不能直接加入物理端口</strong>，Sub-VLAN 里<strong>绝不能创建 VLANIF 接口</strong>；误配代理可在 <code>Vlanif 100</code> 视图敲 <code>undo arp-proxy inter-sub-vlan-proxy enable</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏨 三、MUX VLAN：免写 ACL 的三角色精细隔离神器</h2>',
        '  <p>如果公司需求变成“<strong>员工内部可以互传文件，访客之间严禁私聊，但大家都能访问大厅打印机/认证服务器</strong>”，直接祭出 <span class="term" data-term="mux-vlan">MUX VLAN</span> 三角色，零 ACL 一键搞定：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>MUX VLAN 角色</th><th>能访问谁？</th><th>同组内部能不能互访？</th><th>典型场景</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>主 VLAN（Principal）</strong></td><td>所有成员（Group + Separate）</td><td>✅ 可以</td><td>认证服务器、公共打印机</td></tr>',
        '      <tr><td><strong>互通型从 VLAN（Group）</strong></td><td>主 VLAN + 同一个 Group 组</td><td>✅ <strong>可以互访</strong></td><td>同部门员工电脑</td></tr>',
        '      <tr><td><strong>隔离型从 VLAN（Separate）</strong></td><td><strong>仅能</strong>访问主 VLAN</td><td>❌ <strong>绝不能互访！</strong></td><td>酒店客房、写字楼访客 Wi-Fi</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为 MUX VLAN 配置（别忘了最后在端口开启！）</div>',
        '    <div class="cli-line"><code>[SW] vlan 100</code><br/><code>[SW-vlan100] mux-vlan</code><br/><code>[SW-vlan100] subordinate group 10</code><br/><code>[SW-vlan100] subordinate separate 20</code><br/><code>[SW] interface GigabitEthernet 0/0/1</code><br/><code>[SW-GigabitEthernet0/0/1] port default vlan 20</code><br/><code>[SW-GigabitEthernet0/0/1] port mux-vlan enable</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>mux-vlan</strong>：把 VLAN 100 设为主 VLAN（Principal）</span>',
        '      <span class="cli-word-chip"><strong>subordinate group 10</strong>：指定 VLAN 10 为互通型从 VLAN</span>',
        '      <span class="cli-word-chip"><strong>subordinate separate 20</strong>：指定 VLAN 20 为隔离型从 VLAN</span>',
        '      <span class="cli-word-chip"><strong>port mux-vlan enable</strong>：在成员接口真正激活隔离功能！</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>小白高频坑：</strong>只在 VLAN 里配角色却忘了在物理口敲 <code>port mux-vlan enable</code>，隔离策略根本不会生效！撤销时敲 <code>undo port mux-vlan enable</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：Super-VLAN 和普通 VLAN 最大的配置区别是什么？</strong><br/>',
        '  A：记住一对相反的铁律：<strong>Super-VLAN 只能配 VLANIF 网关、不能加物理接口</strong>；<strong>Sub-VLAN 只能加物理接口、不能配 VLANIF 网关</strong>！把两者搞混交换机直接报错。</p>',
        '  <p><strong>Q2：MUX VLAN 里能不能创建 2 个 Separate（隔离型从 VLAN）？</strong><br/>',
        '  A：在华为设备上，一个主 VLAN 下<strong>只能绑定 1 个 Separate 隔离型从 VLAN</strong>，但可以绑定多个不同的 <strong>Group 互通型从 VLAN</strong>（不同 Group 之间也彼此隔离）。</p>',
        '  <p><strong>Q3：同一个公司，既想让不同部门互访又想省 IP，怎么选 Super-VLAN 还是 MUX VLAN？</strong><br/>',
        '  A：<strong>看核心痛点！</strong>核心诉求是“<strong>省 IP + 共享网关</strong>”选 <strong>Super-VLAN</strong>；核心诉求是“<strong>二层访问权限控制（谁能访服务器、访客禁私聊）</strong>”选 <strong>MUX VLAN</strong>。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>Super-VLAN + Proxy ARP</strong> 让多个 Sub-VLAN 共享 1 个大网关省 IP；Sub-VLAN 默认隔离，开 <code>inter-sub-vlan-proxy</code> 才能互访。</li>',
        '    <li><strong>MUX VLAN</strong> 免 ACL 实现精细控制：<code>Principal</code> 人人可访，<code>Group</code> 组内互通，<code>Separate</code> 只能访主、绝不能私聊。</li>',
        '    <li>配置 MUX VLAN 千万别漏在每个成员接口上敲 <strong><code>port mux-vlan enable</code></strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A4-2）：</strong>内部 VLAN 规划好了，如果总公司和分公司要租用运营商线路跨城互联，内部几十个 VLAN 标签撞车怎么办？下节拆解 <strong>QinQ 双层标签（802.1Q-in-802.1Q）</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-4-1-super-mux-vlan",
      vizIntro: "切换 5 步动态图解：直观对比传统分网段浪费 IP、Super-VLAN 聚合共享网关、Proxy ARP 代为牵线转发，以及 MUX VLAN 三角色权限边界！",
      labId: "lab-adv-4-1-super-mux-vlan",
      labIntro: "你在给写字楼配置省 IP 与访客隔离方案：把 Sub-VLAN 正确装进 Super-VLAN 并开启 Proxy ARP，再配齐 MUX VLAN 三角色！",
      quizzes: [
        {
          q: "某公司部署了 Super-VLAN 100，并把 Sub-VLAN 10 与 Sub-VLAN 20 聚合在内。关于接口配置，以下哪项完全符合华为交换机规则？",
          options: [
            "物理端口加入 Super-VLAN 100，VLANIF 网关创建在 Sub-VLAN 10 和 20 上",
            "物理端口分别加入 Sub-VLAN 10 和 20，唯一的三层 VLANIF 100 网关创建在 Super-VLAN 100 上",
            "同时在 Super-VLAN 100 和 Sub-VLAN 10 上创建 VLANIF 接口做双网关备份",
            "物理端口加入 Sub-VLAN 10 后，无需任何三层配置 Sub-VLAN 10 和 20 即可直接互访"
          ],
          answer: 1,
          explain: "Super-VLAN 铁律：Super-VLAN 只能建 VLANIF 逻辑网关、禁止加入物理口；Sub-VLAN 只能加物理口、禁止建 VLANIF 接口。跨 Sub-VLAN 互访还需开启 Proxy ARP。"
        },
        {
          q: "酒店希望所有客房手机都能访问大厅认证服务器，但客房与客房之间禁止直接二层互访。用 MUX VLAN 实现时，客房应划分进哪种角色？",
          options: [
            "主 VLAN（Principal VLAN）",
            "互通型从 VLAN（Group VLAN）",
            "隔离型从 VLAN（Separate VLAN）",
            "聚合主 VLAN（Super-VLAN）"
          ],
          answer: 2,
          explain: "Separate VLAN（隔离型从 VLAN）内的设备只能访问 Principal 主 VLAN，连同一个 Separate VLAN 内的邻居之间都严禁互访，最适合酒店客房与访客 Wi-Fi。"
        },
        {
          q: "某工程师已在 SW 上完成 `vlan 100` 下 `mux-vlan`、`subordinate group 10` 与 `subordinate separate 20` 的角色定义，但测试发现访客之间依然能互相 ping 通，最可能漏了哪一步？",
          options: [
            "漏在成员物理接口下执行 `port mux-vlan enable`",
            "漏在交换机上开启 OSPF 进程",
            "漏把所有成员端口改为 `dot1q-tunnel` 模式",
            "漏给 Separate VLAN 配置独立的三层 VLANIF 网关"
          ],
          answer: 0,
          explain: "在 VLAN 视图下定义 MUX VLAN 角色后，必须在各成员接口下显式启用 `port mux-vlan enable`，二层隔离规则才会真正生效。"
        },
        {
          q: "在 Super-VLAN 场景下，Sub-VLAN 10 的 PC-A 与 Sub-VLAN 20 的 PC-B 处于同一 IP 网段（`10.1.0.0/24`）。默认不开启任何辅助功能时，两者互 ping 的结果是？",
          options: [
            "因为在同一网段，二层直接互通",
            "无法互通，必须在 `Vlanif 100` 下开启 `arp-proxy inter-sub-vlan-proxy enable` 才能互通",
            "自动触发 STP 重新选举根桥后互通",
            "只有 PC-A 能 ping 通 PC-B，反向不通"
          ],
          answer: 1,
          explain: "Sub-VLAN 之间天然二层广播隔离，PC-A 的 ARP 广播到达不了 PC-B。必须在 Super-VLAN 的 VLANIF 接口开启子 VLAN 间代理 ARP（inter-sub-vlan-proxy），由网关代为应答和三层转发。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A4-2：QinQ（802.1Q-in-802.1Q）外层 S-VLAN 与内层 C-VLAN 透传
     * ====================================================================== */
    {
      id: "adv-4-2-qinq",
      order: 24.2,
      code: "A4-2",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第4章 以太网高级技术与接入层安全（10%）",
      title: "双层标签穿越运营商城域网 —— QinQ（802.1Q-in-802.1Q）外层 S-VLAN 与内层 C-VLAN 透传",
      subtitle: "总部和分部各自有几十个内部 VLAN，租用一条运营商城域网怎么原封不动透传、还不跟别的公司 VLAN 撞号？",
      oneGoal: "一句话目标：看懂 QinQ 8 字节双层标签帧结构与 1526B MTU 变化，区分基本 QinQ 与灵活 QinQ 的适用场景与 TPID 作用。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节（<strong>A4-1</strong>）我们学会了在园区内部用 Super-VLAN 省 IP、用 MUX VLAN 精细管访客。现在老板把业务扩到了同城分部：<em>“总部和分部内部都划了 VLAN 10（财务）、VLAN 20（研发）、VLAN 30（语音）……总共 30 个 VLAN，我们租了运营商一条二层专线把两地连起来。可运营商说全城有几百家公司也都在用 VLAN 10 和 20，直接传全串台了！怎么破？”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎒 一、QinQ 核心原理：给包裹再套一层“运营商专属大麻袋”</h2>',
        '  <p><span class="term" data-term="qinq">QinQ</span> 的全称叫 <strong>802.1Q-in-802.1Q</strong>，思路极其简单粗暴又优雅：</p>',
        '  <ul>',
        '    <li>你们公司的内部帧本来就带着 1 层 <strong>4 字节内层标签</strong>，叫 <strong>C-VLAN（Customer VLAN，客户标签）</strong>，比如 <code>VLAN 10</code>、<code>VLAN 20</code>。</li>',
        '    <li>数据帧一进运营商边缘交换机的接口，交换机<strong>绝不撕掉你的内层标签</strong>，而是在外面<strong>再套一层 4 字节外层标签</strong>，叫 <strong>S-VLAN（Service VLAN，运营商业务标签）</strong>，比如 <code>S-VLAN 200</code>。</li>',
        '    <li>在运营商骨干网里一路只认外层 <code>S-VLAN 200</code> 转发，哪怕隔壁 B 公司也有 <code>VLAN 10</code>，人家的外层麻袋是 <code>S-VLAN 300</code>，绝不撞号！</li>',
        '    <li>送到分公司门口时，运营商把外层 <code>S-VLAN 200</code> 麻袋撕掉（Pop），里面完好无损的 <code>C-VLAN 10 / 20 / 30</code> 原样交给分公司交换机！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🎒 生活类比：顺丰跨城专线大麻袋</div>',
        '    <p>总部内部贴好了「10 号财务盒、20 号研发盒（<strong>C-VLAN</strong>）」，顺丰揽收时直接整批塞进写着「甲公司专袋 200（<strong>S-VLAN</strong>）」的大麻袋里跨城运送——到了分部拆开大麻袋，里面的盒子编号一字不差！而且一个外层标签就能装下你内部最多 4094 个 VLAN，运营商标签资源瞬间省出 <strong>4094 × 4094 ≈ 1600 万</strong>种组合！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📏 二、零跳跃算帧长：为什么开 QinQ 必须留意 MTU 变成 1526 字节？</h2>',
        '  <p>面试和现网排障超爱考的一个小算术——<strong>为什么明明开了 QinQ，小包能 ping 通，大文件一传就断？</strong>一步步加给你看：</p>',
        '  <ul>',
        '    <li>标准不带标签以太网帧上限：<strong>1518 字节</strong>（6B 目的 MAC + 6B 源 MAC + 2B 类型 + 1500B 数据 + 4B FCS）。</li>',
        '    <li>加上公司内部 <strong>1 层 802.1Q 标签（4 字节）</strong>：<code>1518 + 4 = 1522 字节</code>。</li>',
        '    <li>再套上运营商 <strong>第 2 层 S-VLAN 标签（再加 4 字节）</strong>：<code>1522 + 4 = 1526 字节</code>！</li>',
        '  </ul>',
        '  <p>⚠️ <strong>血泪避坑：</strong>如果运营商中间某台老交换机默认允许的最大帧长（MTU / Jumbo Frame）卡在 1522 字节以下，带双层标签的满载大包就会被悄悄丢弃！所以部署 QinQ 时，记得确认运营商沿途链路至少支持 <strong>1526 字节</strong>（现网通常直接调大到 1600 或 9216 字节）。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚖️ 三、基本 QinQ vs 灵活 QinQ &amp; TPID 字段</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比维度</th><th>基本 QinQ（Port-based）</th><th>灵活 QinQ（Selective QinQ）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>打外层标签规则</strong></td><td>不管内层是啥，进这个口<strong>统一套同一个</strong> S-VLAN</td><td>按<strong>内层 C-VLAN 范围/业务</strong>分别套不同 S-VLAN</td></tr>',
        '      <tr><td><strong>典型用途</strong></td><td>整家公司只有一条统一宽带专线透传</td><td>数据 C-VLAN 10~20 走 S-VLAN 200，语音 C-VLAN 30 走高优先 S-VLAN 300</td></tr>',
        '      <tr><td><strong>关键端口模式</strong></td><td><code>port link-type dot1q-tunnel</code></td><td><code>hybrid</code> 口 + <code>port vlan-stacking</code></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>TPID（Tag Protocol Identifier）是什么？</strong>它写在 802.1Q 标签的开头 2 字节，用来告诉对面交换机“<em>嘿，我后面跟着的是 VLAN 标签哦</em>”。默认标准值是 <strong><code>0x8100</code></strong>；如果运营商老设备要求外层标签用 <strong><code>0x88a8</code></strong> 或 <strong><code>0x9100</code></strong> 才能识别，只需在接口敲 <code>qinq protocol 88a8</code> 对齐即可。</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为基本 QinQ 与灵活 QinQ 配置</div>',
        '    <div class="cli-line"><code># 基本 QinQ（连接客户侧入口）</code><br/><code>[PE-GigabitEthernet0/0/1] port link-type dot1q-tunnel</code><br/><code>[PE-GigabitEthernet0/0/1] port default vlan 200</code><br/><br/><code># 灵活 QinQ（按内层 C-VLAN 分类套外层标签）</code><br/><code>[PE-GigabitEthernet0/0/2] port link-type hybrid</code><br/><code>[PE-GigabitEthernet0/0/2] qinq vlan-translation enable</code><br/><code>[PE-GigabitEthernet0/0/2] port vlan-stacking vlan 30 stack-vlan 300</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>dot1q-tunnel</strong>：开启端口基本 QinQ 隧道模式</span>',
        '      <span class="cli-word-chip"><strong>port default vlan 200</strong>：给进站的所有帧统一套外层 S-VLAN 200</span>',
        '      <span class="cli-word-chip"><strong>qinq vlan-translation enable</strong>：启用灵活 QinQ/标签转换</span>',
        '      <span class="cli-word-chip"><strong>port vlan-stacking</strong>：把内层 30 号帧外层叠加上 S-VLAN 300</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>别忘了在运营商骨干互联的 Trunk 口上放行外层 <code>S-VLAN 200/300</code>！误配可敲 <code>undo port vlan-stacking vlan 30 stack-vlan 300</code> 或改回 <code>undo port link-type</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么不能把运营商接入客户口直接配成 Access 口？</strong><br/>',
        '  A：Access 口只能处理<strong>不带标签</strong>的帧；客户发来的是已经带着 <code>C-VLAN 10</code> 标签的帧，Access 口会直接丢弃！而 <code>dot1q-tunnel</code> 口会“不嫌弃”内层标签，直接在外面再套一层外层 <code>S-VLAN</code>。</p>',
        '  <p><strong>Q2：客户在两地之间用 QinQ 透传，运营商中间的 P 交换机需要建客户的 VLAN 10、20、30 吗？</strong><br/>',
        '  A：<strong>完全不需要！</strong>中间交换机只认外层 <code>S-VLAN 200</code>，对里面的几十个 <code>C-VLAN</code> 视而不见、原封不动透传，极大减轻运营商核心配置负担。</p>',
        '  <p><strong>Q3：对接不同品牌运营商设备时，QinQ 不通先查哪两样？</strong><br/>',
        '  A：① 查外层 <strong>TPID 值</strong>两端是否一致（<code>0x8100</code> vs <code>0x88a8</code> vs <code>0x9100</code>）；② 查沿途接口是否放行外层 <strong>S-VLAN</strong> 且支持 <strong>1526B</strong> 以上帧长。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>QinQ</strong> 保留内层客户 <code>C-VLAN</code>，外层再套运营商 <code>S-VLAN</code>，实现跨城多 VLAN 透传且互不撞号。</li>',
        '    <li>双层 802.1Q 标签占 <strong>8 字节</strong>，最大帧长增至 <strong>1526 字节</strong>，沿途链路必须确保 MTU 足够大。</li>',
        '    <li>统一套一个外层标签用<strong>基本 QinQ（<code>dot1q-tunnel</code>）</strong>；按内层 VLAN 区分业务优先级用<strong>灵活 QinQ（<code>port vlan-stacking</code>）</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A4-3）：</strong>某个员工在工位偷插了一个家用无线路由器，结果全楼同事领到假网关集体断网！下节祭出接入层安全铁三角：<strong>DHCP Snooping → DAI → IPSG</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-4-2-qinq",
      vizIntro: "切换 5 步动态图解：亲眼看着两家公司的 VLAN 10 如何套进不同外层 S-VLAN 麻袋、帧长如何变 1526B，以及出口如何撕袋原样还原！",
      labId: "lab-adv-4-2-qinq",
      labIntro: "你担任城域网接入工程师：为客户入口配好基本 QinQ、调大干道口 MTU 并放行 S-VLAN 200，再用灵活 QinQ 把语音流量送进 S-VLAN 300！",
      quizzes: [
        {
          q: "某企业已部署 QinQ，测试发现小包 ping 非常正常，但跨城复制大文件时连接频繁卡顿丢包。最可能的原因是？",
          options: [
            "中间某台设备最大允许帧长（MTU）不足 1526 字节，丢弃了带双层标签的满载大帧",
            "QinQ 不允许传输 TCP 报文，只能传 ICMP",
            "内层 C-VLAN 编号必须是偶数",
            "客户交换机没有开启 Proxy ARP"
          ],
          answer: 0,
          explain: "标准带单层 VLAN 帧最大 1522 字节，QinQ 再加 4 字节外层标签后达到 1526 字节；若中间链路最大帧长低于 1526B，小包能过但满载大包会被直接丢弃。"
        },
        {
          q: "运营商希望把某政企客户来自内层 C-VLAN 10~20 的普通办公流量封装进 S-VLAN 200，把来自内层 C-VLAN 30 的高优先级语音流量封装进 S-VLAN 300。应该采用哪种技术？",
          options: [
            "基本 QinQ（端口所有流量统一加同一个外层标签）",
            "灵活 QinQ（Selective QinQ，按内层 VLAN 分流封装不同外层标签）",
            "Super-VLAN（VLAN 聚合）",
            "MACsec 链路加密"
          ],
          answer: 1,
          explain: "基本 QinQ 只能给同一端口所有流量打统一的外层 S-VLAN；灵活 QinQ（`port vlan-stacking`）可以根据内层 C-VLAN ID 范围封装不同的外层 S-VLAN，满足差异化业务承载。"
        },
        {
          q: "两家公司 A 与 B 内部都使用了 VLAN 10，共同接入同一台运营商城域网设备并分别打上外层 S-VLAN 200 与 S-VLAN 300。在运营商骨干交换机上需要做什么配置？",
          options: [
            "只需要创建并放行外层 S-VLAN 200 和 300，完全无需创建内层 C-VLAN 10",
            "必须把公司 A 的内部 VLAN 10 改名为 VLAN 110 才能通信",
            "必须在骨干交换机上同时创建并映射 C-VLAN 10 和 S-VLAN 200/300",
            "关闭骨干交换机所有的 MAC 地址学习功能"
          ],
          answer: 0,
          explain: "QinQ 透明转发的核心优势在于运营商骨干网只看外层 S-VLAN 进行二层交换与隔离，完全不需要感知客户内部使用的 C-VLAN。"
        },
        {
          q: "华为交换机与第三方厂商设备对接 QinQ 时，链路物理 Up 且外层 S-VLAN 已放行，但对端无法识别外层标签，应优先检查哪一项参数？",
          options: [
            "两端外层标签的 TPID 值是否一致（如 `0x8100` 与 `0x88a8` 是否对齐）",
            "交换机的系统时间是否同步",
            "接口描述信息（description）是否填写一致",
            "DHCP Snooping 信任口是否开启"
          ],
          answer: 0,
          explain: "不同厂商默认使用的外层 QinQ TPID 可能不同（华为默认 `0x8100`，部分运营商要求 `0x88a8` 或 `0x9100`），两端不一致会导致对端无法识别外层 VLAN 标签。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A4-3：接入层安全铁三角：DHCP Snooping → DAI → IPSG
     * ====================================================================== */
    {
      id: "adv-4-3-snooping-dai-ipsg",
      order: 24.3,
      code: "A4-3",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第4章 以太网高级技术与接入层安全（10%）",
      title: "封杀工位私接小路由！—— 接入层安全铁三角：DHCP Snooping → DAI → IPSG",
      subtitle: "一次工位私插家用小路由引发全楼断网？用信任口 + 绑定表 + 三层联动校验彻底终结假网关、ARP 欺骗和偷改 IP！",
      oneGoal: "一句话目标：吃透 DHCP Snooping、DAI、IPSG 三者的递进依赖关系，能正确配置信任口与静态绑定表排查断网故障。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节（<strong>A4-2</strong>）我们把总部分部的几十个 VLAN 打包穿越了城域网。今天回到每位网管员都经历过的真实噩梦：<em>“周一上午 9 点，整层楼一半同事突然喊上不了网！你跑去一看，大家手机和电脑自动领到的网关竟然变成了 <code>192.168.1.1</code>——一查是新员工嫌工位 Wi-Fi 弱，偷偷从家里带了个 99 元无线路由器把 LAN 口插进了墙上网口！”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛡️ 一、接入层安全铁三角：从“一根绳”织成“防盗网”</h2>',
        '  <p>为什么 <span class="term" data-term="dhcp-snooping">DHCP Snooping</span>、<span class="term" data-term="dai-ipsg">DAI</span>、<span class="term" data-term="dai-ipsg">IPSG</span> 被称为铁三角？因为它们<strong>严格递进、共享同一张花名册</strong>：</p>',
        '  <ol>',
        '    <li><strong>第一道防线 · DHCP Snooping（发证 + 建花名册）：</strong>交换机把所有接口默认划为<strong>非信任口（Untrusted）</strong>，只允许你手动把连接合法 <span class="term" data-term="dhcp">DHCP</span> 服务器方向的上行口设为<strong>信任口（Trusted）</strong>。私接小路由发来的假 DHCP Offer / ACK 响应从非信任口进来，<strong>当场丢弃！</strong>同时交换机默默偷听合法的分配过程，自动记下一张权威的 <strong>《DHCP Snooping 绑定表》（IP + MAC + 端口 + VLAN）</strong>。<br/><em>加餐防饿死：</em>黑客如果狂改请求包里的 CHADDR 字段把地址池领光怎么办？敲 <code>dhcp snooping check dhcp-chaddr enable</code> 核对帧头源 MAC 与 CHADDR 是否一致，立刻秒杀！</li>',
        '    <li><strong>第二道防线 · DAI（动态 ARP 检测，防中间人劫持）：</strong>员工 A 想找网关，坏人 B 疯狂发假 ARP 喊“我才是网关！”。开启 DAI 后，交换机每收到一个 ARP 包都去查那张权威绑定表——<strong>IP 与 MAC/端口对不上？直接丢弃！</strong></li>',
        '    <li><strong>第三道防线 · IPSG（IP 源防卫，防私改静态 IP）：</strong>某员工为了绕过限制，自己在电脑里手动把 IP 改成主管的 <code>10.1.0.88</code>。开启 IPSG 后，交换机<strong>对每个进站 IP 数据包逐包核验</strong>源 IP + 源 MAC + 端口 + VLAN 是否吻合绑定表，不匹配直接丢包！</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏘️ 生活类比：小区门禁三重实名认证</div>',
        '    <p><strong>DHCP Snooping</strong> = 只有物业大厅（信任口）能发门禁卡，顺便登记《全楼住户实名花名册》；<strong>DAI</strong> = 防冒充邻居骗快递；<strong>IPSG</strong> = 每寄一封信都核对寄件人指纹与房号和花名册完全一致！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚙️ 二、命令逐词翻译与静态 IP 服务器避坑</h2>',
        '  <p>⚠️ <strong>血泪大坑：</strong>公司里总有几台<strong>手动配静态 IP 的打印机或财务服务器</strong>，它们从来不走 DHCP 领号，所以动态绑定表里<strong>没有它们的记录！</strong>如果你一刀切全开 IPSG 和 DAI，这几台服务器当场就会断网——必须提前用 <code>user-bind static</code> 手工把它们写进花名册！</p>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为接入层安全铁三角一键联动</div>',
        '    <div class="cli-line"><code>[SW] dhcp enable</code><br/><code>[SW] dhcp snooping enable</code><br/><code>[SW-GigabitEthernet0/0/24] dhcp snooping trusted</code><br/><code>[SW-vlan10] dhcp snooping enable</code><br/><code>[SW-vlan10] arp anti-attack check user-bind enable</code><br/><code>[SW-vlan10] ip source check user-bind enable</code><br/><code>[SW] user-bind static ip-address 10.1.0.200 mac-address 5489-9811-2233 interface GE0/0/10 vlan 10</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>dhcp snooping trusted</strong>：放行合法 DHCP 上行口（其余口默认不信任）</span>',
        '      <span class="cli-word-chip"><strong>arp anti-attack check user-bind</strong>：开启 DAI 查绑定表防 ARP 欺骗</span>',
        '      <span class="cli-word-chip"><strong>ip source check user-bind</strong>：开启 IPSG 逐包核验防私改静态 IP</span>',
        '      <span class="cli-word-chip"><strong>user-bind static</strong>：给静态 IP 服务器手工补登花名册防误杀</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>敲 <code>display dhcp snooping user-bind all</code> 一眼查看所有合法绑定记录；误拦正常服务器时先核对该表，或临时敲 <code>undo ip source check user-bind enable</code> 恢复。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：开启 DHCP Snooping 时，如果忘了把连接合法 DHCP 服务器的上行口设为 Trusted，会发生什么？</strong><br/>',
        '  A：所有接口默认都是 <strong>Untrusted（非信任口）</strong>！结果就是<strong>连合法 DHCP 服务器的 Offer/ACK 响应也被交换机丢弃</strong>，全楼员工谁都领不到 IP——所以必须第一时间把上行口设为 <code>trusted</code>。</p>',
        '  <p><strong>Q2：DAI 和 IPSG 一定要依赖 DHCP Snooping 吗？</strong><br/>',
        '  A：准确地说，它们依赖的是<strong>《IP-MAC-端口-VLAN 绑定表》</strong>！这张表既可以由 <strong>DHCP Snooping 动态自动生成</strong>，也可以由管理员通过 <strong><code>user-bind static</code> 手工静态创建</strong>。</p>',
        '  <p><strong>Q3：DHCP Snooping 信任口只拦 DHCP Offer，那会不会拦员工电脑发出的 DHCP Discover 请求？</strong><br/>',
        '  A：不会！客户端发的 Discover/Request 请求包是允许从非信任口进站的；非信任口<strong>只丢弃“服务器方向”发来的 Offer、ACK、NAK 响应报文</strong>。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>DHCP Snooping</strong>：仅合法 DHCP 上行口设 <code>trusted</code>，丢弃非信任口假 Offer，并自动生成权威绑定表。</li>',
        '    <li><strong>DAI</strong> 查绑定表拦下 ARP 中间人欺骗；<strong>IPSG</strong> 查绑定表逐包拦下私改固定 IP 盗用。</li>',
        '    <li>全开 DAI/IPSG 前，务必给<strong>手动配固定 IP 的服务器/打印机</strong>补配 <code>user-bind static</code> 防误杀！</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（A4-4）：</strong>安全铁三角防住了 DHCP/ARP/IP 层攻击，那二层 MAC 表、物理光纤被分光窃听、病毒广播风暴又怎么防？下节完成<strong>二层交换全方位装甲</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-4-3-snooping-dai-ipsg",
      vizIntro: "切换 5 步动态图解：从私接家用小路由导致断网，到 DHCP Snooping 信任口拦截、自动建绑定表，再到 DAI 防 ARP 欺骗与 IPSG 拦截私改 IP！",
      labId: "lab-adv-4-3-snooping-dai-ipsg",
      labIntro: "你在给办公楼接入交换机止血：把上行口设为 Trusted、工位口保持 Untrusted，开启 DAI 与 IPSG，并别忘了给静态 IP 服务器补登绑定表！",
      quizzes: [
        {
          q: "某公司开启 DHCP Snooping 后，全楼所有员工电脑都无法通过 DHCP 获取到 IP 地址（连合法服务器也发不下地址），最可能的原因是？",
          options: [
            "忘记把连接合法 DHCP 服务器方向的上行接口配置为 `dhcp snooping trusted`",
            "忘记把所有员工工位口都配置为 `dhcp snooping trusted`",
            "DHCP Snooping 与 STP 生成树不能同时开启",
            "忘记在核心交换机上配置 `dot1q-tunnel`"
          ],
          answer: 0,
          explain: "DHCP Snooping 开启后所有接口默认均为非信任口（Untrusted），会丢弃所有 DHCP Offer/ACK 响应；必须将合法服务器方向上行口设为 Trusted。"
        },
        {
          q: "在接入层安全铁三角中，某员工绕过 DHCP 手动将自己电脑改成财务主管的静态 IP 地址试图冒用权限，能够**逐包核验并直接丢弃该仿冒 IP 报文**的技术是？",
          options: [
            "仅靠 DHCP Snooping（它只检查 DHCP 报文）",
            "IPSG（IP Source Guard，IP 源防卫）",
            "VLAN 聚合（Super-VLAN）",
            "QinQ 双层标签"
          ],
          answer: 1,
          explain: "DHCP Snooping 只管 DHCP 报文，管不住手工改静态 IP；IPSG 对进站 IP 报文逐包核对源 IP/MAC/端口/VLAN 是否与绑定表一致，不符立即丢弃。"
        },
        {
          q: "管理员在 VLAN 10 中开启了 DAI 与 IPSG 后，DHCP 员工电脑均正常，但原本手动配置固定 IP 的网络打印机突然全员无法访问，应如何解决？",
          options: [
            "用 `user-bind static` 手工将该打印机的 IP/MAC/端口/VLAN 添加进静态绑定表",
            "把打印机所在接口也改为 `dhcp snooping trusted`",
            "关闭整栋楼的 DHCP Snooping",
            "把打印机改放进 Separate VLAN"
          ],
          answer: 0,
          explain: "静态 IP 设备不会触发 DHCP 交互，因此动态绑定表中没有其记录，开启 DAI/IPSG 后会被当成非法设备拦截；只需补充 `user-bind static` 静态表项即可恢复。"
        },
        {
          q: "关于 DHCP Snooping 的防“地址池饿死攻击”检查命令 `dhcp snooping check dhcp-chaddr enable`，它的核心校验逻辑是？",
          options: [
            "核对 DHCP 报文里的 `CHADDR` 字段与以太网帧头的源 MAC 地址是否一致",
            "限制每个 VLAN 最多只能分配 10 个 IP 地址",
            "禁止所有笔记本电脑连接 Wi-Fi",
            "把 DHCP 租期强制改成 10 秒"
          ],
          answer: 0,
          explain: "DHCP 饿死攻击常用同一个真实网卡 MAC 不断篡改报文内 `CHADDR` 伪造海量请求耗尽地址池；该命令核对两者一致性，不符即丢弃。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A4-4：二层交换全方位装甲（端口隔离、静态/黑洞 MAC、端口安全、MAC 漂移、MACsec、风暴抑制）
     * ====================================================================== */
    {
      id: "adv-4-4-l2-hardening",
      order: 24.4,
      code: "A4-4",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第4章 以太网高级技术与接入层安全（10%）",
      title: "二层交换全方位装甲 —— 端口隔离、静态/黑洞 MAC、端口安全、MAC 漂移、MACsec 与风暴抑制",
      subtitle: "一次学齐考纲里零散但超爱考的 6 件二层防御装备，从工位网口、MAC 地址表一直保护到物理光纤本身！",
      oneGoal: "一句话目标：分清端口隔离 L2 vs ALL、静态/黑洞 MAC、端口安全三种动作、MAC 漂移排查、MACsec 加密与风暴抑制阈值保护。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>上节（<strong>A4-3</strong>）我们用 DHCP Snooping + DAI + IPSG 封杀了私接小路由、ARP 欺骗和偷改 IP。今天是第 4 章收官课，我们把二层交换机剩下的 6 处薄弱环节一次性补满：<em>“同 VLAN 端口怎么互隔？核心服务器 MAC 怕被冒充？工位网口不想让人多插小交换机？局域网暗环怎么第一时间抓现行？光纤被剪开窃听怎么防？电脑中病毒狂发广播包怎么不拖垮全楼？”</em></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧱 一、6 件二层装甲一张全景表（零跳跃速查）</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>装甲名称</th><th>它专门防什么？</th><th>关键要点 / 常见坑点</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>1. <span class="term" data-term="port-isolate">端口隔离</span></strong></td><td>同一 VLAN 内的两个端口之间互访</td><td>默认 <strong>L2 模式</strong>（二层隔离，经网关三层仍可互访）；<strong>ALL 模式</strong>（二三层全隔离）</td></tr>',
        '      <tr><td><strong>2. 静态 / 黑洞 MAC</strong></td><td>服务器 MAC 被仿冒、恶意主机流量</td><td><code>mac-address static</code> 钉死在指定口防抢线；<code>mac-address blackhole</code> 命中源或目的直接静默丢弃</td></tr>',
        '      <tr><td><strong>3. <span class="term" data-term="mac-flapping">端口安全</span></strong></td><td>工位私插集线器/多台电脑蹭网</td><td>限制单口 <code>max-mac-num 1</code> + Sticky 粘贴保存；动作：<strong>protect</strong>(仅丢包) / <strong>restrict</strong>(丢包+告警，推荐) / <strong>shutdown</strong>(直接闭口)</td></tr>',
        '      <tr><td><strong>4. <span class="term" data-term="mac-flapping">MAC 漂移检测</span></strong></td><td>二层隐蔽环路、黑客 MAC 仿冒攻击</td><td>同一 MAC 短时间在两个端口间疯狂跳变即告警，可选惩罚动作 <code>quit-vlan</code> 或 <code>error-down</code></td></tr>',
        '      <tr><td><strong>5. <span class="term" data-term="macsec">MACsec (802.1AE)</span></strong></td><td>物理光纤被分光窃听与帧篡改</td><td>二层帧硬件线速加密 + 完整性校验，几乎零时延</td></tr>',
        '      <tr><td><strong>6. <span class="term" data-term="storm-control">风暴抑制</span></strong></td><td>中病毒电脑疯狂喷发广播包拖垮全楼</td><td>限制广播/未知组播/未知单播速率阈值，超限限速或直接 <code>error-down</code></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏰 生活类比：一栋写字楼的 6 道安保</div>',
        '    <p><strong>端口隔离</strong> = 同楼层隔板防私敲门；<strong>静态/黑洞 MAC</strong> = 贵宾专属车位+通缉黑名单；<strong>端口安全</strong> = 一张工牌只准 1 人刷卡；<strong>MAC 漂移</strong> = 同一张工牌 1 秒闪现东门和西门立刻拉警报；<strong>MACsec</strong> = 给光纤里跑的信套防窃听保险箱；<strong>风暴抑制</strong> = 爆水管自动关闸的水表限流阀！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 二、命令逐词翻译 · 二层加固高频命令速览</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">⌨️ 命令逐词翻译 · 华为交换机二层全方位加固</div>',
        '    <div class="cli-line"><code># 1. 端口隔离（默认 L2；需要连三层也隔改 all）</code><br/><code>[SW-GE0/0/1] port-isolate enable group 1</code><br/><code># 2. 黑洞 MAC（封杀已确认攻击源）</code><br/><code>[SW] mac-address blackhole 5489-98ff-0001 vlan 10</code><br/><code># 3. 端口安全（限制最多 1 台电脑，超限丢包并告警）</code><br/><code>[SW-GE0/0/2] port-security enable</code><br/><code>[SW-GE0/0/2] port-security max-mac-num 1</code><br/><code>[SW-GE0/0/2] port-security protect-action restrict</code><br/><code># 4. 风暴抑制（广播超过 5000kbps 开始拦截）</code><br/><code>[SW-GE0/0/3] storm-control broadcast min-rate 2000 max-rate 5000</code><br/><code>[SW-GE0/0/3] storm-control action block</code></div>',
        '    <div class="cli-words">',
        '      <span class="cli-word-chip"><strong>port-isolate enable group 1</strong>：把端口加入隔离组 1 互不相通</span>',
        '      <span class="cli-word-chip"><strong>mac-address blackhole</strong>：命中该 MAC 的帧直接静默丢弃</span>',
        '      <span class="cli-word-chip"><strong>max-mac-num 1</strong>：该工位最多只准学习 1 个合法 MAC</span>',
        '      <span class="cli-word-chip"><strong>protect-action restrict</strong>：超限丢包并上报 SNMP 告警</span>',
        '      <span class="cli-word-chip"><strong>storm-control action block</strong>：广播超上限时阻塞该类报文保护全楼</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>排障/反悔提示：</strong>若某工位因触发 <code>shutdown</code> 或 <code>error-down</code> 断网，先查 <code>display error-down recovery</code> 排除故障后在接口下敲 <code>undo shutdown</code>（或配 <code>error-down auto-recovery</code>）恢复。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：端口隔离和之前学的 MUX VLAN 都能隔开同网段设备，有啥区别？</strong><br/>',
        '  A：<strong>端口隔离</strong>只作用在<strong>本台交换机</strong>的指定端口组里（跨交换机管不了，简单轻量）；而 <strong>MUX VLAN</strong> 基于 VLAN 标签，可以<strong>跨越多台交换机</strong>统一实施主/互通/隔离三级角色管控！</p>',
        '  <p><strong>Q2：端口安全的 <code>protect</code>、<code>restrict</code>、<code>shutdown</code> 三种动作现网最推荐哪一种？</strong><br/>',
        '  A：<code>protect</code> 静默丢包不留日志，排查困难；<code>shutdown</code> 直接关口，员工拔掉私接设备后还得等网管手动恢复。现网最常用的是 <strong><code>restrict</code></strong>（丢弃非法包 + 发出告警通知运维，又不影响原合法电脑正常办公）。</p>',
        '  <p><strong>Q3：看到交换机日志疯狂报 MAC Flapping（MAC 漂移），第一步该查什么？</strong><br/>',
        '  A：90% 是下面有人<strong>插错网线形成了二层环路</strong>，剩下 10% 是虚拟化迁移或恶意 MAC 仿冒。先看告警里的两个冲突端口号，用 <code>display mac-address flapping record</code> 锁定故障口。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>端口隔离</strong>轻量隔本机同 VLAN 端口（区分 <code>L2</code> vs <code>ALL</code>）；<strong>静态/黑洞 MAC</strong> 分别钉死服务器和封杀攻击源。</li>',
        '    <li><strong>端口安全</strong>推荐 <code>max-mac-num 1 + restrict</code>；看到 <strong>MAC 漂移告警</strong>优先排查二层私接环路。</li>',
        '    <li><strong>MACsec</strong> 硬件二层逐跳防光纤窃听；<strong>风暴抑制</strong>给广播/未知组播/未知单播设限速阀保整楼稳定。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（第 5 章 · A5-1）：</strong>园区接入层已经固若金汤！下章我们正式揭秘运营商核心黑科技：<strong>MPLS 4 字节标签交换与 BGP/MPLS IP VPN 专网架构</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-4-4-l2-hardening",
      vizIntro: "切换 5 步动态图解：一图看清端口隔离 L2 vs ALL、静态/黑洞 MAC、端口安全限 1 MAC、MAC 漂移跨口跳变告警，以及 MACsec 与风暴抑制！",
      labId: "lab-adv-4-4-l2-hardening",
      labIntro: "你在为企业接入层做上线前最终安全体检：配置端口隔离、端口安全 restrict、MAC 漂移检测，并为异常口开启风暴抑制与核心光口 MACsec！",
      quizzes: [
        {
          q: "同一台交换机的 VLAN 10 中，GE0/0/1 和 GE0/0/2 加入了同一个端口隔离组（默认 L2 模式）。关于两台电脑的通信情况，以下说法正确的是？",
          options: [
            "两台电脑二层直接转发被隔离，但若上游开启三层网关转发（如 Proxy ARP），三层仍可互访",
            "两台电脑无论二层还是三层都绝对无法互访",
            "只有 GE0/0/1 能访问 GE0/0/2，反向不行",
            "端口隔离会自动把 GE0/0/2 挪进 VLAN 20"
          ],
          answer: 0,
          explain: "华为端口隔离默认是 **L2 模式**，仅隔离二层直接互通，三层仍可经网关转发；若需二层和三层彻底隔离，必须显式配置为 **ALL 模式**。"
        },
        {
          q: "管理员为工位接口配置了 `port-security enable` 与 `max-mac-num 1`，既希望丢弃违规接入的第二台设备报文并发送告警通知运维，又不想直接把端口关闭导致原合法电脑也断网。应选择哪种惩罚动作？",
          options: [
            "`protect`",
            "`restrict`",
            "`shutdown`",
            "`blackhole`"
          ],
          answer: 1,
          explain: "`restrict` 会丢弃超出上限的非法源 MAC 报文并上报 SNMP 告警，原合法 MAC 仍可正常通信；`protect` 仅丢包不告警，`shutdown` 会直接关闭端口进入 error-down。"
        },
        {
          q: "交换机日志突然频繁提示同一 MAC 地址在 GE0/0/5 与 GE0/0/12 两个接口之间每隔 1 秒反复跳变（MAC Flapping），最常见的原因是？",
          options: [
            "下游网络出现了二层环路（或存在 MAC 地址仿冒攻击）",
            "核心交换机的 NTP 时钟慢了 5 分钟",
            "VLANIF 接口开启了 Proxy ARP",
            "该接口忘记配置 `description`"
          ],
          answer: 0,
          explain: "MAC 地址漂移（MAC Flapping）最典型的现网原因就是下游有人私接网线造成二层环路，导致同一数据帧从两个端口反复回到交换机。"
        },
        {
          q: "某金融企业担心园区两栋大楼之间的直连光纤被黑客剪开做物理分光窃听，希望在不明显增加转发时延的前提下对以太网帧进行逐跳硬件加密，最合适的技术是？",
          options: [
            "Storm Control（风暴抑制）",
            "MACsec（IEEE 802.1AE）",
            "DHCP Snooping",
            "Super-VLAN"
          ],
          answer: 1,
          explain: "MACsec（IEEE 802.1AE）直接在二层以太网帧层面提供硬件线速加密和完整性校验，专门防御光纤分光窃听与数据帧篡改。"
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
