/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 4/5/6 章（WP-03）
 * 安全基础（ACL / NAT / AAA）、设备服务与加密登录（文件备份 / SSH / STelnet / SFTP）、WLAN 无线入门（射频信道 / AC+瘦AP / CAPWAP）
 * 注：已完整迁入原 lessons-hcia-p2.js 的 10 条术语，并新增 4 条高频基础术语。
 * 零跳跃顺序：4-1 ACL → 4-2 NAT → 4-3 AAA → 5-1 文件备份与SSH → 6-1 射频信道与AC+瘦AP → 6-2 CAPWAP与转发模式
 */
(function () {
  "use strict";

  var GLOSSARY = [
    /* --- 迁自原 lessons-hcia-p2.js 的 10 条术语（防止全站 unresolved data-term） --- */
    {
      key: "basic-acl",
      term: "基本 ACL（2000–2999）",
      aliases: ["Basic ACL", "基本ACL", "ACL 2000"],
      full: "Basic Access Control List（编号范围 2000–2999）",
      stage: "HCIA",
      oneLiner: "只看数据包「是谁发来的（源 IP 地址）」做放行或拦截的极简门卫规则，编号通常在 2000～2999 之间。",
      analogy: "就像小区门口只查「你是哪个小区的人」的保安——不管你要去几号楼办什么事，只要身份证显示来自访客区，一律照名单拦下或放行。"
    },
    {
      key: "advanced-acl",
      term: "高级 ACL（3000–3999）",
      aliases: ["Advanced ACL", "高级ACL", "ACL 3000"],
      full: "Advanced Access Control List（编号范围 3000–3999）",
      stage: "HCIA",
      oneLiner: "不仅看「谁发来的（源 IP）」，还能精准核对「去哪台机器（目的 IP）、走什么协议（TCP/UDP/ICMP）、访问哪个端口（如 80/443/445）」的精细安检规则。",
      analogy: "就像写字楼的智能预约闸机——不仅核对你是访客（源 IP），还查你要去几楼财务室（目的 IP）、是送快递还是修空调（协议与端口），能做到“只准访客上网，不准碰财务电脑”。"
    },
    {
      key: "napt",
      term: "NAPT 与 Easy IP",
      aliases: ["NAPT", "Easy IP", "PAT", "端口复用"],
      full: "Network Address Port Translation（网络地址端口转换）",
      stage: "HCIA",
      oneLiner: "同时转换内网电脑的「源 IP + 源端口号」，让几百上千台私网电脑只靠 1 个公网 IP 就能同时上网互不串线；Easy IP 更是最省事的用法——直接借用路由器外网接口自己的 IP 当出口公网 IP。",
      analogy: "就像公司前台只有一个总机号（1 个公网 IP），但靠「分机/转接编号（端口号）」区分张三在打电话还是李四在打电话；对方回电时总机看一眼登记表就能准确转回对应工位。"
    },
    {
      key: "nat-server",
      term: "NAT Server 服务器映射",
      aliases: ["NAT Server", "端口映射", "静态端口映射"],
      full: "NAT Server（内部服务器公网映射）",
      stage: "HCIA",
      oneLiner: "在公司出口路由器上提前写好一条「对外公开的接待窗口」规则：把公网 IP 的某个端口（如 80/443）一对一固定指向内网某台 Web 服务器，让外部客户能主动访问公司网站而不暴露整个内网。",
      analogy: "就像大厦总机设了「按 1 键直转客服部」的固定快捷键——外人不用知道客服坐哪间屋（内网私网 IP），只拨公开的总机+按键，就能精准连到内网服务器。"
    },
    {
      key: "aaa",
      term: "AAA 认证授权计费",
      aliases: ["AAA", "Authentication", "Authorization", "Accounting"],
      full: "Authentication, Authorization, and Accounting（认证、授权、计费）",
      stage: "HCIA",
      oneLiner: "企业网络安全管理的「三道门禁」：认证查“你是谁（账号密码对不对）”、授权定“你能干什么（只读巡检还是超级管理员）”、计费记“你干了多久、敲了哪些命令方便事后追责审计”。",
      analogy: "就像进公司刷工牌：门禁识别人脸核验身份（认证），系统只给你开了自己部门的楼层权限（授权），考勤与监控全程记录进出时间（计费）。"
    },
    {
      key: "ssh",
      term: "SSH 与 STelnet",
      aliases: ["SSH", "STelnet", "SSHv2"],
      full: "Secure Shell / Secure Telnet（安全外壳协议 / 安全远程登录）",
      stage: "HCIA",
      oneLiner: "华为 YunShan OS / VRP 推荐的加密远程登录协议（默认 TCP 22 端口）：先把管理员账号密码与敲的每条命令全部加密再上网线，彻底替代把密码明文裸奔在网线上的老旧 Telnet（23 端口）。",
      analogy: "Telnet 像在广场拿大喇叭喊密码，路过的人一听就会；SSH/STelnet 像两人各自戴上防窃听加密对讲机沟通，哪怕黑客蹲在网线旁抓包，听到的也全是天书乱码。"
    },
    {
      key: "sftp",
      term: "SFTP 与 SCP 安全传文件",
      aliases: ["SFTP", "SCP", "安全文件传输"],
      full: "SSH File Transfer Protocol / Secure Copy（基于 SSH 的安全文件传输协议）",
      stage: "HCIA",
      oneLiner: "搭在 SSH（22 端口）加密隧道里的「远程搬文件工具」，用来给交换机、路由器安全上传新版系统固件补丁包、或导出备份配置文件，全程防窃听防篡改。",
      analogy: "传统 FTP/TFTP 像把机密图纸直接放在敞篷三轮车上运；SFTP/SCP 则是装进上锁的装甲运钞车（SSH 加密通道）里运送，既安全又不会半路被人偷拍调包。"
    },
    {
      key: "capwap",
      term: "CAPWAP 隧道",
      aliases: ["CAPWAP", "控制隧道", "数据隧道"],
      full: "Control And Provisioning of Wireless Access Points（无线接入点控制与配置协议）",
      stage: "HCIA",
      oneLiner: "专门连接「无线大脑 AC」和成百上千个「吸顶小盒子 瘦 AP」之间的专用加密/封装通道，分为管发指令与告警的「控制隧道（UDP 5246）」和按需转发员工上网流量的「数据隧道（UDP 5247）」。",
      analogy: "就像总指挥部（AC）和各个路口执勤交警（瘦 AP）之间的专用对讲专线——哪怕中间隔着很多普通楼层交换机，总指挥也能隔空给几百个 AP 统一下命令、改 Wi-Fi 密码。"
    },
    {
      key: "ac-fit-ap",
      term: "AC + 瘦 AP 架构",
      aliases: ["AC", "瘦AP", "Fit AP", "胖AP", "Fat AP"],
      full: "Access Controller + Fit Access Point（无线控制器 + 瘦接入点架构）",
      stage: "HCIA",
      oneLiner: "中大型企业 Wi-Fi 的标准打法：天花板上的「瘦 AP」只负责收发无线信号并听从指挥，所有 Wi-Fi 名称、密码、信道功率调整和跨楼层无缝漫游全由机房里的「无线控制器 AC」一台大脑集中搞定。",
      analogy: "家用胖 AP 像单打独斗的个体户老板（自己进货自己管账），适合家里 1～2 台；AC + 瘦 AP 像连锁便利店总部 + 300 家分店，总部改一次促销价，300 家分店一秒同步生效。"
    },
    {
      key: "direct-tunnel-fwd",
      term: "直接转发与隧道转发",
      aliases: ["直接转发", "隧道转发", "本地转发", "集中转发"],
      full: "Direct Forwarding vs Tunnel Forwarding（WLAN 业务数据转发方式）",
      stage: "HCIA",
      oneLiner: "员工连 Wi-Fi 刷视频的数据怎么走？「直接转发」让流量从楼层 AP 下来后直接在接入交换机就近卸货走内网/出口，减轻 AC 压力；「隧道转发」则先全部打包塞进 CAPWAP 隧道送回机房 AC 统一安检后再放行。",
      analogy: "直接转发像同城网购就近仓库直发，速度快、不堵总部；隧道转发像所有包裹不管远近都必须先寄回总部安检中心拆箱查一遍，虽然总部更累，但安全性与集中管控最严。"
    },
    /* --- WP-03 新增 4 条安全/运维/无线基础术语 --- */
    {
      key: "wildcard-mask",
      term: "通配符掩码（反掩码）",
      aliases: ["通配符", "反掩码", "wildcard"],
      full: "Wildcard Mask（ACL / OSPF 专用匹配掩码）",
      stage: "HCIA",
      oneLiner: "和子网掩码规则刚好相反：二进制里写 `0` 的位必须严格一致，写 `1`（如十进制 `255`）的位任意不限；而且它允许 0 和 1 隔开出现，能精准挑出所有偶数或奇数 IP。",
      analogy: "就像填快递核对模板——打勾（`0`）的格子必须一字不差，打星号（`1`）的格子写啥都放行！例如 `0.0.0.255` 表示前三段死磕一致、最后一段随便几号。"
    },
    {
      key: "vty",
      term: "VTY 虚拟终端通道",
      aliases: ["VTY", "vty 0 4", "虚拟终端"],
      full: "Virtual Type Terminal（网络远程登录虚拟通道）",
      stage: "HCIA",
      oneLiner: "管理员不插 Console 线、改用 SSH 或 Telnet 从远方电脑登录设备时，设备在软件里分配的“虚拟窗口”。比如 `user-interface vty 0 4` 表示最多允许 5 位管理员同时远程登录。",
      analogy: "就像银行大厅开了 5 个远程视频办理窗口（0 号到 4 号）——你可以在里面统一贴告示“只准刷加密工牌（SSH + AAA）才能进，闲杂人等免谈”。"
    },
    {
      key: "wifi-channel",
      term: "Wi-Fi 信道与 1/6/11",
      aliases: ["信道", "Channel", "1/6/11", "同频干扰"],
      full: "Wireless Radio Channel（无线频段中的空中子车道）",
      stage: "HCIA",
      oneLiner: "Wi-Fi 信号跑在看不见的空中车道上，2.4GHz 频段里 13 条车道彼此重叠挤在一起，真正完全不打架的只有 `1、6、11` 三条黄金信道；相邻 AP 必须错开信道布置。",
      analogy: "就像对讲机频道——两支施工队挨得近却都调在 6 号频道，就会互相串音听不清；错开调到 1、6、11 号，各自清清爽爽互不打扰。"
    },
    {
      key: "poe",
      term: "PoE 以太网供电",
      aliases: ["PoE", "网线供电", "802.3af/at"],
      full: "Power over Ethernet（通过双绞线同时传输数据与直流电）",
      stage: "HCIA",
      oneLiner: "让一根普通网线同时干两件活：一边传网络数据，一边给天花板上的瘦 AP、监控摄像头或 IP 电话直接输送安全低压直流电，不用再到处撬吊顶拉 220V 强电插座。",
      analogy: "就像给手机充电时一根线同时传照片和充电——装维师傅只要把一根网线从楼层 PoE 交换机拉到吊顶吸顶 AP，插上就同时通电+联网！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 4-1：ACL 访问控制列表（基本 ACL、高级 ACL 与通配符掩码）
     * ====================================================================== */
    {
      id: "hcia-4-1-acl",
      order: 4.1,
      code: "4-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第4章 网络安全基础与网络接入",
      title: "给公司大门装保安黑白名单 —— 基本 ACL 与高级 ACL（含通配符掩码白话拆解）",
      subtitle: "全网通了却不敢让访客乱串财务室？吃透通配符掩码 0/1 口诀与自上而下命中即停的保安规则",
      oneGoal: "一句话目标：分清基本 ACL（2000–2999）和高级 ACL（3000–3999），秒懂通配符掩码，并写出先拦后放、顺序正确的精准管控规则。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一章（<code>3-1 ~ 3-5</code>）我们用 VLANIF、静态路由和 <strong><span class="term" data-term="ospf">OSPF</span></strong> 把全公司打通得四通八达。可老板立刻急了：<strong>“大厅连了免费访客 Wi-Fi，访客现在居然也能摸到财务服务器 <code>10.0.10.10</code> 的 <code>445</code> 文件共享端口！快把这扇门管住，但别影响访客正常刷网页！”</strong> 这就需要请出网络安全第一道门神——<span class="term" data-term="acl">ACL 访问控制列表</span>。</p>
        </div>

        <div class="story-block">
          <h2>🛡️ 一、两类最常用 ACL：粗心门卫 vs 精细安检闸机</h2>
          <p>华为设备里把 ACL 按“能查多细”分了编号段，新手先死死抓住这两兄弟就够用 90% 的场景：</p>
          <table class="compare-table">
            <thead>
              <tr><th>ACL 类型</th><th>编号范围</th><th>检查哪些条件（看几样东西）</th><th>挂载位置建议 &amp; 典型场景</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="term" data-term="basic-acl">基本 ACL</span></td>
                <td><code>2000–2999</code></td>
                <td><strong>只看源 IP 地址</strong>（你是谁发来的）</td>
                <td>尽量<strong>靠近目的端</strong>（以免误杀去其他地方的流量）；适合“只许运维网段登路由器”</td>
              </tr>
              <tr>
                <td><span class="term" data-term="advanced-acl">高级 ACL</span></td>
                <td><code>3000–3999</code></td>
                <td>五元组全查：源 IP、目的 IP、协议（TCP/UDP/ICMP）、源端口、目的端口</td>
                <td>尽量<strong>靠近源端</strong>（违规包一出门就拦下，省带宽）；适合“禁访客碰财务 <code>445</code>，但许刷网页”</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">📋 生活类比：保安守则第一条千万别写「所有人放行」！</div>
            <p>ACL 核对规则的铁律是：<strong>按 rule 编号从小到大逐条比对，命中第一条立刻停止！</strong> 如果你手滑把 <code>rule 5 permit ip</code>（全部放行）写在前面、把 <code>rule 10 deny ...</code>（拦访客）写在后面，访客走来直接撞上第 5 条挥手放行，第 10 条一辈子都不会被读到！<strong>黄金顺序永远是：具体的禁止放前面（小编号），兜底放行放最后（大编号）。</strong></p>
          </div>
        </div>

        <div class="story-block">
          <h2>🧮 二、零跳跃推演：通配符掩码（反掩码）3 秒看懂</h2>
          <p>很多小白看到 <code>source 192.168.20.0 0.0.0.255</code> 会发懵：“怎么掩码反着写？”记住 <span class="term" data-term="wildcard-mask">通配符掩码</span> 的唯一口诀：<strong><code>0</code> 表示必须一模一样（严格核对），<code>1</code> 表示随便是什么都行（忽略不看）！</strong></p>
          <p>
            • <strong>只抓 1 台主机 <code>10.0.10.10</code>：</strong>32 位都要严格一致 → 全写 <code>0</code> → <code>10.0.10.10 0.0.0.0</code>（华为简写为 <code>host 10.0.10.10</code>）。<br/>
            • <strong>抓整个 <code>/24</code> 网段 <code>192.168.20.0/24</code>：</strong>前三段严格一致（<code>0.0.0</code>），最后一段 0~255 全忽略（8 个 1 = <code>255</code>）→ <code>192.168.20.0 0.0.0.255</code>。<br/>
            • <strong>进阶绝活（非连续掩码）：</strong>如果写成 <code>192.168.20.0 0.0.0.254</code>，最后一段二进制是 <code>11111110</code>——前 7 位全忽略，只有<strong>最后 1 位必须为 0</strong>，正好一次性精准抓住该网段<strong>所有偶数 IP</strong>！<br/>
            • <strong>补充小常识：</strong>在华为接口上直接挂 <code>traffic-filter</code> 时，<strong>所有规则都没命中的包，默认行为是放行（permit）</strong>；但写明 <code>rule 10 permit ip</code> 是最清晰的好习惯。
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：用高级 ACL 3000 拦住访客摸财务 445 端口</div>
          <pre class="cli-decode-code">[R1] acl number 3000
[R1-acl-adv-3000] rule 5 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.10.10 0 destination-port eq 445
[R1-acl-adv-3000] rule 10 permit ip
[R1-acl-adv-3000] quit
[R1] interface GigabitEthernet 0/0/1
[R1-GigabitEthernet0/0/1] traffic-filter inbound acl 3000</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>acl number 3000</code> 创建并进入高级 ACL 3000（默认编号步长 5，方便中间插规则）</span>
            <span class="cli-word-chip"><code>rule 5 deny tcp</code> 编号 5，动作拒绝，匹配 TCP 协议</span>
            <span class="cli-word-chip"><code>source 192.168.20.0 0.0.0.255</code> 源地址是整个访客 /24 网段</span>
            <span class="cli-word-chip"><code>destination 10.0.10.10 0</code> 目的地址精确锁死财务服务器（<code>0</code> 等价 <code>0.0.0.0</code>）</span>
            <span class="cli-word-chip"><code>destination-port eq 445</code> 目的端口等于（equal）445</span>
            <span class="cli-word-chip"><code>traffic-filter inbound acl 3000</code> 在接口收包（入方向）挂上这份名单检查</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>进 ACL 视图敲 <code>undo rule 5</code> 删单条，或接口下敲 <code>undo traffic-filter inbound</code> 摘掉过滤；回 <code>&lt;R1&gt;</code> 敲 <code>display acl 3000</code> 可看每条规则命中了多少次数据包！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：为什么华为默认让 rule 编号从 <code>5、10、15</code> 跳着排，而不是 <code>1、2、3</code>？</div>
            <div class="qa-a">为了给你留出“后悔插队”的空位！如果以后老板突然要在 <code>rule 5</code> 和 <code>rule 10</code> 中间再加一条特批放行，直接敲 <code>rule 6 permit ...</code> 就能精准插进去，不用把后面几十条规则全删了重写。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：<code>traffic-filter inbound</code> 和 <code>outbound</code> 到底选哪个？</div>
            <div class="qa-a">站在<strong>路由器自己的肚子</strong>里往外看：数据包<strong>正走进路由器</strong>的那个接口用 <code>inbound</code>（入方向）；数据包<strong>已经被路由器查完表、正要走出</strong>的那个接口用 <code>outbound</code>（出方向）。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：如果只用基本 ACL 2000 拦访客，会发生什么惨案？</div>
            <div class="qa-a">因为基本 ACL 只看源 IP，一旦写了 <code>deny source 192.168.20.0 0.0.0.255</code> 挂在访客口上，访客不仅摸不到财务服务器，连外网微信和百度也一起断网！所以精细管控必须上<strong>高级 ACL 3000+</strong>。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>基本 ACL（2000–2999）</strong>只看源 IP；<strong>高级 ACL（3000–3999）</strong>查源/目 IP + 协议 + 端口，精细管控首选高级 ACL。<br/>
          2. 规则<strong>从小到大匹配、命中即停</strong>：永远把具体的 <code>deny</code> 放小编号，兜底 <code>permit</code> 放大编号。<br/>
          3. <span class="term" data-term="wildcard-mask">通配符掩码</span>口诀：<strong><code>0</code> 严格比对，<code>1</code>（255）随便不限</strong>；<code>0.0.0.0</code> 是单主机，<code>0.0.0.255</code> 是 /24。<br/>
          <em>👉 下节课（4-2）预告：内网治安管好了，可公司几百台电脑用的都是私网 IP，怎么靠 <strong>1 个公网 IP 一起上网</strong>？来看 <strong>NAT 与 Easy IP / NAT Server</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-4-1-acl",
      vizIntro: "跟着 5 步动态图解，亲眼看懂 ACL 逐条比对、写反 permit/deny 顺序会酿成什么漏洞，以及通配符掩码怎么逐位“打勾或放行”！",
      labId: "lab-hcia-4-1-acl",
      labIntro: "你是园区网安全值班员：请选对 ACL 类型、填对通配符掩码、排好 rule 5 与 rule 10 顺序并挂对方向，拦住访客访问财务 445 端口同时放行正常上网！",
      quizzes: [
        {
          q: "管理员想精准实现“禁止访客网段 `192.168.20.0/24` 访问财务服务器 `10.0.10.10` 的 TCP `445` 端口，但允许访客正常浏览网页”。应该选择哪种 ACL？",
          options: [
            "基本 ACL 2000，挂在访客网关入方向",
            "高级 ACL 3000，同时匹配源 IP、目的 IP、TCP 协议与目的端口 445",
            "基本 ACL 2999，把源地址写成 `0.0.0.0`",
            "只需开启静态路由即可实现端口拦截"
          ],
          answer: 1,
          explain: "基本 ACL（2000–2999）只能匹配源 IP，无法区分目的服务器和端口；需要同时匹配源/目 IP、协议和端口号时，必须使用高级 ACL（3000–3999）。"
        },
        {
          q: "在 ACL 规则中，管理员把 `rule 5 permit ip` 写在了前面，又在后面写了 `rule 10 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.10.10 0 destination-port eq 445`。访客访问财务 445 端口时会发生什么？",
          options: [
            "会被 `rule 10` 精准拦截，因为 `deny` 优先级高于 `permit`",
            "会被 `rule 5` 直接放行，因为 ACL 按编号从小到大匹配、命中第一条即停止",
            "路由器会报错并自动把两条规则对调顺序",
            "访客所有流量（包括外网网页）都会被全部丢弃"
          ],
          answer: 1,
          explain: "ACL 的匹配铁律是按编号从小到大顺序核对、命中即停。`rule 5 permit ip` 匹配一切流量，数据包根本不会再往下检查 `rule 10`。"
        },
        {
          q: "某条 ACL 规则写着 `source 192.168.20.0 0.0.0.254`，它实际匹配的是哪一组 IP 地址？",
          options: [
            "仅匹配 `192.168.20.0` 和 `192.168.20.254` 两个地址",
            "匹配 `192.168.20.0/24` 网段里的所有偶数 IP（最后一位二进制为 0）",
            "匹配 `192.168.20.0/24` 网段里的所有奇数 IP",
            "语法错误，通配符掩码不能写 254"
          ],
          answer: 1,
          explain: "通配符掩码 `0` 严格匹配、`1` 忽略。`254` 的二进制是 `11111110`，前 7 位忽略、最后 1 位必须与 `.0` 一样为 `0`，因此精确匹配所有偶数 IP。"
        },
        {
          q: "为了让“禁止访客访问财务 445 端口”的违规数据包尽早被丢弃、减少无谓占用核心带宽，高级 ACL 通常建议挂载在哪里？",
          options: [
            "尽量靠近流量源端（例如访客网关接口）",
            "尽量靠近目的服务器接口的出方向",
            "只能挂载在运营商外网出口",
            "随便挂载在哪台设备的 Loopback 环回口"
          ],
          answer: 0,
          explain: "高级 ACL 条件精准不会误伤其他正常业务，尽量靠近源端拦截可以第一时间丢弃无效流量、节省中间链路带宽；而基本 ACL 只看源 IP，才需要尽量靠近目的端。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 4-2：NAT 地址转换（静态、动态、NAPT、Easy IP 与 NAT Server）
     * ====================================================================== */
    {
      id: "hcia-4-2-nat",
      order: 4.2,
      code: "4-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第4章 网络安全基础与网络接入",
      title: "全公司几百台电脑怎么共用 1 个公网 IP 上网？—— 静态 NAT、NAPT、Easy IP 与 NAT Server",
      subtitle: "解开私网 IP 上网之谜：用总机分机号比喻秒懂端口复用，顺带学会把内网官网安全映射到公网",
      oneGoal: "一句话目标：分清五种常见 NAT 的适用场景，看懂 Easy IP 会话表一去一回的改写过程，并会用 NAT Server 发布内网 Web 服务器。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一节（<code>4-1</code>）我们用 ACL 管住了内网谁能访问谁。可还有个大问题：全公司 200 台电脑用的都是 <code>192.168.x.x</code> 这种<strong><span class="term" data-term="private-ip">私网 IP</span></strong>，运营商路由器看到私网地址根本不认路直接丢掉！但向运营商买 200 个公网 IP 贵上天——<strong>怎么只靠 1 个公网 IP 让全公司一起上网，还能让外面客户访问公司官网？</strong>答案就是 <span class="term" data-term="nat">NAT 地址转换</span>。</p>
        </div>

        <div class="story-block">
          <h2>☎️ 一、五种 NAT 家族全景对比：按“公网 IP 够不够”选型</h2>
          <table class="compare-table">
            <thead>
              <tr><th>NAT 类型</th><th>公网 IP 消耗</th><th>转换了什么</th><th>典型使用场景</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>静态 NAT</strong></td>
                <td>1 对 1（最费）</td>
                <td>私网 IP 永久绑定固定公网 IP</td>
                <td>少数需要独占公网 IP 的特殊设备</td>
              </tr>
              <tr>
                <td><strong>动态 NAT</strong></td>
                <td>多对多（地址池）</td>
                <td>谁先上网先借一个公网 IP（只换 IP 不换端口）</td>
                <td>有多个公网 IP，但仍少于内网员工数</td>
              </tr>
              <tr>
                <td><span class="term" data-term="napt">NAPT</span></td>
                <td>超省（池 + 端口）</td>
                <td>地址池公网 IP + <strong>源端口号</strong>同时转换</td>
                <td>中大型企业有少量公网 IP 段供上千人上网</td>
              </tr>
              <tr>
                <td><span class="term" data-term="napt">Easy IP</span></td>
                <td><strong>最省（0 额外 IP）</strong></td>
                <td>直接借用出口路由器<strong>外网口自己的 IP</strong> + 端口</td>
                <td><strong>家庭宽带、中小企业单公网/拨号出口（必考首选）</strong></td>
              </tr>
              <tr>
                <td><span class="term" data-term="nat-server">NAT Server</span></td>
                <td>反向固定映射</td>
                <td>公网 <code>IP:端口</code> 一对一指向内网服务器 <code>IP:端口</code></td>
                <td>让外部客户访问内网 Web 官网 / 邮件服务器</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🏢 生活类比：公司总机号 + 临时分机转接表</div>
            <p><strong>Easy IP</strong> 就像全公司 200 名员工往外打电话时，来电显示统一变成同一个总机号码（比如 <code>203.0.113.1</code>），但前台小妹在笔记本上记好“<code>:50001</code> 是张三打给百度的，<code>:50002</code> 是李四打给微信的”；等对方回话打进 <code>:50002</code>，前台一查表就知道立刻转给李四工位！而 <strong>NAT Server</strong> 则是固定写死“拨总机 <code>:80</code> 端口，一律转接给公司官网服务器 <code>10.0.10.20:80</code>”。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔍 二、零跳跃推演：Easy IP 一去一回改写全过程</h2>
          <p>假设张三电脑（<code>192.168.10.5</code>，临时源端口 <code>49152</code>）访问百度（<code>110.242.68.66:443</code>），出口路由器外网口 <code>GE0/0/1</code> 公网 IP 为 <code>203.0.113.1</code>：</p>
          <p>
            <strong>1. 出门改写（内 → 外）：</strong>数据包抵达 <code>GE0/0/1</code> 出方向，命中允许转换的 ACL 2000。路由器把源地址从 <code>192.168.10.5:49152</code> 改成 <code>203.0.113.1:1024</code>，并在内存记下<strong>NAT 会话表</strong>：<code>192.168.10.5:49152 ⇄ 203.0.113.1:1024</code>。<br/>
            <strong>2. 回包还原（外 → 内）：</strong>百度回包的目的地址写着 <code>203.0.113.1:1024</code>。路由器一查会话表发现“哦，1024 是张三的！”，立刻把目的地址改回 <code>192.168.10.5:49152</code> 送回张三电脑。<br/>
            <strong>3. 为什么外网客户不能直接访问内网官网？</strong>因为客户是“主动敲门的新连接”，会话表里压根没登记，必须靠管理员提前写好 <span class="term" data-term="nat-server">NAT Server</span> 开一扇固定接待窗口！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：出口路由器配齐 Easy IP 上网 + NAT Server 发布官网</div>
          <pre class="cli-decode-code">[R1] acl number 2000
[R1-acl-basic-2000] rule 5 permit source 192.168.0.0 0.0.255.255
[R1-acl-basic-2000] quit
[R1] interface GigabitEthernet 0/0/1
[R1-GigabitEthernet0/0/1] nat outbound 2000
[R1-GigabitEthernet0/0/1] nat server protocol tcp global current-interface 80 inside 10.0.10.20 80</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>acl number 2000</code> 先用基本 ACL 圈定“哪些内网网段允许被转换”</span>
            <span class="cli-word-chip"><code>nat outbound 2000</code> 不跟地址池参数，直接启用最省事的 <strong>Easy IP</strong></span>
            <span class="cli-word-chip"><code>nat server protocol tcp</code> 对 TCP 协议做反向端口映射</span>
            <span class="cli-word-chip"><code>global current-interface 80</code> 对外公开外网口当前公网 IP 的 80 端口</span>
            <span class="cli-word-chip"><code>inside 10.0.10.20 80</code> 内部实际接收流量的 Web 服务器 IP 与端口</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>接口视图敲 <code>undo nat outbound 2000</code> 或 <code>undo nat server ...</code>；排障回 <code>&lt;R1&gt;</code> 敲 <code>display nat session all</code> 实时查看每一条地址转换记录！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：Easy IP 和 NAPT 在命令上怎么一眼区分？</div>
            <div class="qa-a">看 <code>nat outbound 2000</code> 后面<strong>有没有接地址池</strong>！后面直接回车（啥都不接）就是 <strong>Easy IP</strong>（借用出接口 IP）；后面接了 <code>address-group 1</code> 且没加 <code>no-pat</code> 就是 <strong>NAPT</strong>；加了 <code>no-pat</code> 则是只换 IP 不换端口的动态 NAT。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果公司两个员工同时开网页，源端口号碰巧都是 <code>50000</code>，会不会串线？</div>
            <div class="qa-a">绝对不会！路由器会给第一位分配公网临时端口 <code>1024</code>，给第二位分配 <code>1025</code>，在 NAT 会话表里清清楚楚分开记录，回包各回各家。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：<code>nat outbound 2000</code> 里的 ACL 2000 是不是用来“封杀外网黑客”的？</div>
            <div class="qa-a">不是！这里的 ACL 只是个<strong>“筛选清单”</strong>，告诉 NAT“哪些私网源 IP 需要顺手换成公网 IP”。如果某个网段没被 ACL 2000 <code>permit</code>，它只是不被做地址转换，出不了公网而已。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 私网 IP 无法在互联网直接路由，必须靠出口路由器做 <span class="term" data-term="nat">NAT</span> 转换。<br/>
          2. 只有一个（或动态）公网 IP 供全公司上网，首选 <strong>Easy IP</strong>（<code>nat outbound 2000</code>）；靠<strong>公网 IP + 临时端口</strong>区分每台内网电脑。<br/>
          3. 让外部客户主动访问内网 Web 服务器，必须配 <span class="term" data-term="nat-server">NAT Server</span> 固定端口映射。<br/>
          <em>👉 下节课（4-3）预告：数据流量管好了，那<strong>谁能登进交换机/路由器敲命令、实习生能不能误删配置</strong>？来看 <strong>AAA 认证、授权与计费</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-4-2-nat",
      vizIntro: "跟着 5 步动态图解，追踪私网数据包怎么靠 Easy IP 换上公网 IP:端口出门、回包查会话表还原，以及 NAT Server 怎么把外部客户精准导进内网官网！",
      labId: "lab-hcia-4-2-nat",
      labIntro: "小微企业只有 1 个动态公网 IP，既要让 80 名员工同时上网，又要让外部客户打开内网官网 `10.0.10.20:80`。请选对 NAT 方案并完成 3 项配置！",
      quizzes: [
        {
          q: "某小微企业只向运营商办了 1 个动态公网 IP（直接配在出口路由器 `GE0/0/1` 上），却有 80 名员工需要同时上网。最省钱、最标准的 NAT 方案是？",
          options: [
            "静态 NAT（1 对 1 绑定）",
            "动态 NAT（加 `no-pat` 参数的地址池）",
            "Easy IP（直接借用外网口 `GE0/0/1` 的 IP 并复用端口号）",
            "不做 NAT，直接把私网网段发给运营商"
          ],
          answer: 2,
          explain: "只有一个公网 IP（尤其是动态获取的）时，Easy IP 是最完美的方案：直接借用出接口 IP 并靠不同临时端口号区分 80 台内网电脑，无需额外购买地址池。"
        },
        {
          q: "在 Huawei 设备上配置 `nat outbound 2000` 之后，员工都能正常浏览百度了，但外部客户访问公司公网 IP 的 `80` 端口却打不开内网官网 `10.0.10.20:80`。还缺少哪条配置？",
          options: [
            "把 `acl 2000` 的编号改成 `3000`",
            "在出口路由器外网口配置 `NAT Server`，把公网 `80` 端口映射给 `10.0.10.20:80`",
            "关闭路由器外网口的 IP 地址",
            "在内网电脑上再配一次静态路由指向百度"
          ],
          answer: 1,
          explain: "Easy IP 只解决内网主动出网；外部客户主动发起的访问在 NAT 会话表中没有现成记录，必须通过 `NAT Server` 建立固定端口映射。"
        },
        {
          q: "关于 NAPT（网络地址端口转换）的工作原理，以下说法正确的是？",
          options: [
            "它只转换源 IP 地址，绝不修改端口号",
            "它同时转换源 IP 和源端口号，并用会话表记录映射关系以便回包准确还原",
            "每台内网电脑在任何时候都必须独占 1 个公网 IP",
            "它只能用于 IPv6 网络，不支持 IPv4"
          ],
          answer: 1,
          explain: "NAPT（以及 Easy IP）之所以能让上百台电脑共用 1 个公网 IP，核心就是同时改写 IP 和源端口号，再靠会话表把回包精准送回原主机。"
        },
        {
          q: "运维人员怀疑 NAT 转换没有生效，想在路由器用户视图 `<R1>` 上实时查看“当前正在进行的每一条私网 ↔ 公网地址转换记录”，应该敲哪条命令？",
          options: [
            "`display acl all`",
            "`display nat session all`",
            "`display mac-address`",
            "`display stp brief`"
          ],
          answer: 1,
          explain: "`display nat session all` 会直接列出当前设备内存中记录的所有 NAT 会话表项（含转换前后的源/目的 IP 与端口号），是排查 NAT 不通的必备神器。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 4-3：AAA 认证、授权与计费
     * ====================================================================== */
    {
      id: "hcia-4-3-aaa",
      order: 4.3,
      code: "4-3",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 14 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第4章 网络安全基础与网络接入",
      title: "谁能登进交换机、能敲哪些命令？—— AAA 认证、授权与计费",
      subtitle: "告别“全公司共用一个超级密码”！用刷工牌三步曲分清认证、授权、计费，给实习生和主管发不同权限卡",
      oneGoal: "一句话目标：分清 AAA 三个字母各自负责什么环节，掌握华为本地账号 + 权限级别（level 1 vs level 15）+ VTY 绑定 AAA 的标准配置。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>前两节（<code>4-1</code>、<code>4-2</code>）保护的是<strong>路过的数据包</strong>。现在把目光转回<strong>设备本身</strong>：如果机房 30 台交换机全用同一个超级管理员密码，同事离职忘改密怎么办？实习生误把核心网口 <code>shutdown</code> 了赖谁？企业网统一靠 <span class="term" data-term="aaa">AAA 认证授权计费</span> 把设备登录管得明明白白。</p>
        </div>

        <div class="story-block">
          <h2>🪪 一、拆解 AAA 三个字母：进公司大楼的「三道门禁」</h2>
          <table class="compare-table">
            <thead>
              <tr><th>环节</th><th>大白话问题</th><th>公司日常类比</th><th>华为设备里怎么体现</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>A1 · 认证</strong><br/>Authentication</td>
                <td>你是谁？</td>
                <td>刷工牌核对人脸与密码</td>
                <td>核验 <code>local-user</code> 账号密码（小网）或远端 RADIUS/HWTACACS 服务器（大网）</td>
              </tr>
              <tr>
                <td><strong>A2 · 授权</strong><br/>Authorization</td>
                <td>你能干什么？</td>
                <td>门禁只给你开本部门楼层</td>
                <td>设置 <code>privilege level 0~15</code> 权限等级与 <code>service-type</code>（允许 SSH 还是 Web）</td>
              </tr>
              <tr>
                <td><strong>A3 · 计费</strong><br/>Accounting</td>
                <td>你干了多久/干了啥？</td>
                <td>考勤打卡与监控录像留痕</td>
                <td>记录上线/下线时间、在线时长和执行的命令日志，方便事后审计追责</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🎚️ 华为权限级别速记：0 ~ 15 共 16 档（越往上权力越大！）</div>
            <p>最常考的三档：<strong><code>level 0</code>（参观级）</strong>只能敲 ping/tracert 等极基础命令；<strong><code>level 1</code>（监控级）</strong>能敲大部分 <code>display</code> 查看状态但<strong>绝不能进 <code>system-view</code> 改配置</strong>（最适合值班实习生！）；<strong><code>level 15</code>（管理级/最高）</strong>相当于老板万能钥匙，增删改查样样通（只给资深运维主管）。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔍 二、零跳跃推演：管理员敲 SSH 登录时设备内部查了啥？</h2>
          <p>
            <strong>第 1 步（走哪扇门）：</strong>远程连接从 <span class="term" data-term="vty">VTY 虚拟终端通道</span>（如 <code>vty 0 4</code>，最多 5 人同时连）进来。<br/>
            <strong>第 2 步（问门禁规则）：</strong>VTY 看到配置了 <code>authentication-mode aaa</code>，就把人领到 <code>[R1-aaa]</code> 门卫室。<br/>
            <strong>第 3 步（核验身份 + 权限）：</strong>AAA 先查账号密码对不对（<strong>认证</strong>）；再看 <code>service-type</code> 有没有允许 <code>ssh</code>、以及 <code>privilege level</code> 是几级（<strong>授权</strong>）。<br/>
            <strong>第 4 步（放行并记账）：</strong>如果实习生敲 <code>system-view</code> 想改配置，设备立刻报错 <code>Error: Unrecognized command</code> 把他拦住，同时把登录记录写进日志（<strong>计费</strong>）。
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：给主管和实习生分别建 AAA 本地账号</div>
          <pre class="cli-decode-code">[R1] aaa
[R1-aaa] local-user admin password irreversible-cipher Admin@2027
[R1-aaa] local-user admin privilege level 15
[R1-aaa] local-user admin service-type ssh
[R1-aaa] local-user intern password irreversible-cipher Intern@2027
[R1-aaa] local-user intern privilege level 1
[R1-aaa] local-user intern service-type ssh
[R1-aaa] quit
[R1] user-interface vty 0 4
[R1-ui-vty0-4] authentication-mode aaa</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>aaa</code> 进入设备 AAA 安全管理视图</span>
            <span class="cli-word-chip"><code>local-user admin</code> 创建本地账号（也叫“一人一号”方便追责）</span>
            <span class="cli-word-chip"><code>irreversible-cipher</code> 不可逆加密保存密码，别人看配置也反推不出原密码</span>
            <span class="cli-word-chip"><code>privilege level 15 / 1</code> 分别授权最高管理员 vs 只读巡检员</span>
            <span class="cli-word-chip"><code>service-type ssh</code> 只允许该账号走加密 SSH 通道登录</span>
            <span class="cli-word-chip"><code>authentication-mode aaa</code> 让 VTY 远程窗口正式启用 AAA 门禁</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>员工离职立刻在 <code>[R1-aaa]</code> 下敲 <code>undo local-user intern</code> 注销账号，不用像共享密码那样全公司换锁！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：为什么建了账号还连不上？最容易漏敲哪两行？</div>
            <div class="qa-a">新手 90% 的翻车点是：① 忘了给账号配 <code>service-type ssh</code>（没允许他走这扇门）；② 忘了去 <code>user-interface vty 0 4</code> 里把认证模式改成 <code>authentication-mode aaa</code>！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：大公司有 500 台交换机，难道每台都要手敲一遍 <code>local-user</code>？</div>
            <div class="qa-a">不用！大型园区会架设一台中心 <strong>RADIUS</strong> 或 <strong>HWTACACS</strong> 认证服务器，所有交换机把登录请求转发给中心服务器统一核验，改一次权限全网 500 台秒同步。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <span class="term" data-term="aaa">AAA</span> 三步曲：<strong>认证</strong>（你是谁）→ <strong>授权</strong>（能干嘛）→ <strong>计费</strong>（留记录审计）。<br/>
          2. 坚持<strong>一人一号</strong>，实习生给 <code>level 1</code> 只读巡检，主管给 <code>level 15</code>；离职只需删单账号。<br/>
          3. 建完账号别忘两件事：配对 <code>service-type</code> + 在 <span class="term" data-term="vty">VTY</span> 下敲 <code>authentication-mode aaa</code>。<br/>
          <em>👉 下节课（5-1）预告：账号和权限都锁紧了，可如果用的还是老旧 Telnet，密码在网线上照样明文裸奔！来看 <strong>配置防丢与 SSH / STelnet 加密登录</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-4-3-aaa",
      vizIntro: "跟着 5 步动态图解，看清管理员和实习生分别敲门进入 VTY 通道后，如何一步步通过 AAA 的认证、授权与计费关卡！",
      labId: "lab-hcia-4-3-aaa",
      labIntro: "给核心交换机建立规范的 AAA 门禁：把资深主管与实习生的权限级别分开、指定服务类型为 SSH，并把 VTY 认证模式切到 AAA！",
      quizzes: [
        {
          q: "运维主管希望实习生小李可以远程登录交换机执行 `display` 命令巡检状态，但严禁进入系统视图修改或删除任何配置。这属于 AAA 中的哪一个功能？",
          options: [
            "Authentication（认证）",
            "Authorization（授权）",
            "Accounting（计费）",
            "Encryption（加密）"
          ],
          answer: 1,
          explain: "核验账号密码是否合法是认证（Authentication）；分配用户权限等级（如 `level 1` 只读监控）与可用服务是授权（Authorization）；记录登录时长和命令日志是计费（Accounting）。"
        },
        {
          q: "在华为设备 AAA 本地用户配置中，应该给只负责日常查看状态、不能改配置的实习生账号分配哪个权限级别（privilege level）？",
          options: [
            "`privilege level 15`",
            "`privilege level 1`",
            "`privilege level 99`",
            "不配 `service-type` 即可自动变成只读"
          ],
          answer: 1,
          explain: "华为设备权限级别范围为 `0~15`：`level 1` 为监控级（可查看绝大多数状态但不能修改配置），`level 15` 为最高管理级。"
        },
        {
          q: "管理员在 `[R1-aaa]` 下已经正确创建了 `local-user ops`、密码、权限 `15` 和 `service-type ssh`，但远程连接时依然提示未启用 AAA 认证。最可能漏掉了哪一步？",
          options: [
            "没有在 `user-interface vty 0 4` 下配置 `authentication-mode aaa`",
            "没有把 `local-user ops` 的权限改成 `0`",
            "没有重启整台交换机",
            "没有给 `Vlanif 1` 配置 `nat outbound`"
          ],
          answer: 0,
          explain: "光在 AAA 视图建好账号还不够，必须进入 `user-interface vty 0 4` 远程终端视图执行 `authentication-mode aaa`，设备才会真正调用 AAA 体系去核验远程登录请求。"
        },
        {
          q: "在大型企业园区有 300 台交换机和路由器，如果不想在每台设备上逐一手动增删员工账号，通常会配合 AAA 使用哪种集中式认证协议/服务器？",
          options: [
            "RADIUS 或 HWTACACS 服务器",
            "DHCP 地址池",
            "STP 根桥",
            "VLANIF 虚接口"
          ],
          answer: 0,
          explain: "中大型网络通常部署统一的 RADIUS 或 HWTACACS 认证服务器，所有网络设备将登录认证、授权、计费请求转发到中心服务器集中管控。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 5-1：设备文件系统、配置备份与 SSH/STelnet 加密登录
     * ====================================================================== */
    {
      id: "hcia-5-1-files-ssh",
      order: 5.1,
      code: "5-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第5章 网络服务与应用（YunShan OS 安全运维）",
      title: "别再明文裸奔登机房！—— 设备文件系统、配置备份与 SSH/STelnet 加密登录",
      subtitle: "一夜辛苦配完一断电全丢？用 Telnet 被黑客秒抓密码？拿下华为 V2.0 安全远程运维标配组合",
      oneGoal: "一句话目标：分清内存运行配置与闪存保存配置，学会用加密 SSH/STelnet（TCP 22）彻底淘汰明文 Telnet（TCP 23），并用 SFTP 安全传文件。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>在 <code>4-3</code> 里我们刚给设备装好了 <strong><span class="term" data-term="aaa">AAA</span></strong> 账号门禁。但马上又冒出两个血泪痛点：① <strong>辛辛苦苦敲了一百行配置，半夜跳闸一重启全没了！</strong>② <strong>用老旧 Telnet 远程登录时，黑客开个抓包软件就能直接看清你的超级管理员密码！</strong>今天一课把这两个大坑全填平。</p>
        </div>

        <div class="story-block">
          <h2>💾 一、内存草稿纸 vs 闪存保险柜：改完配置必敲 <code>save</code></h2>
          <p>华为 <span class="term" data-term="yunshan-os">YunShan OS</span> / VRP 设备里有两块完全不同的“存储区”：你当下敲进去立刻生效的命令存在<strong>运行内存（RAM，断电清空）</strong>，叫 <code>current-configuration</code>；只有敲下 <code>save</code>，才会写进<strong>闪存硬盘（Flash，断电不丢）</strong>的启动配置文件里（常见如 <code>vrpcfg.zip</code> 或 <code>vrpcfg.cfg</code>）。</p>
          <table class="compare-table">
            <thead>
              <tr><th>日常运维动作</th><th>用户视图 <code>&lt; &gt;</code> 命令</th><th>大白话作用</th></tr>
            </thead>
            <tbody>
              <tr><td>查磁盘与固件空间</td><td><code>dir</code> / <code>display startup</code></td><td>看看闪存里有哪些文件，升级 <code>.cc</code> 固件前先确认空间够不够</td></tr>
              <tr><td>看当前正在跑啥</td><td><code>display current-configuration</code></td><td>查看“内存草稿纸”里现在生效的所有配置</td></tr>
              <tr><td>查有没有忘保存</td><td><code>compare configuration</code></td><td>一键对比内存和闪存的差异，下班前保命神器</td></tr>
              <tr><td>写进闪存防断电</td><td><code>save</code></td><td>把内存配置抄进保险柜，断电重启依然照常工作</td></tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🔐 二、为什么 HCIA V2.0 必须淘汰 Telnet？明文抓包 vs 加密隧道</h2>
          <p>Telnet（<code>TCP 23</code>）就像在写字楼大厅拿大喇叭喊密码，局域网里任何人用抓包工具都能逐字读出你的管理员账号、密码和敲的每一条命令！所以现代网络一律改用 <span class="term" data-term="ssh">SSH / STelnet（TCP 22）</span> 远程敲命令，顺手再打开 <span class="term" data-term="sftp">SFTP / SCP（复用 TCP 22）</span> 安全上传固件包、导出备份配置。</p>
          <table class="compare-table">
            <thead>
              <tr><th>对比维度</th><th>老旧 Telnet / FTP（不推荐）</th><th><span class="term" data-term="ssh">STelnet</span> / <span class="term" data-term="sftp">SFTP</span>（V2.0 标配）</th></tr>
            </thead>
            <tbody>
              <tr><td>默认端口</td><td>Telnet <code>TCP 23</code> · FTP <code>TCP 20/21</code></td><td>统一复用加密端口 <strong><code>TCP 22</code></strong></td></tr>
              <tr><td>抓包看到啥</td><td><strong>纯明文！</strong>密码、命令一览无余</td><td><strong>高强度密文！</strong>全是随机乱码</td></tr>
              <tr><td>防伪造校验</td><td>无主机密钥核验</td><td>RSA/ECC 非对称密钥校验设备身份</td></tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🚚 生活类比：敞篷三轮车 vs 装甲运钞车</div>
            <p>Telnet / TFTP 就像把机密图纸和钥匙放在敞篷三轮车上运过闹市，路人随便一拍就泄露；<strong>STelnet + SFTP</strong> 则是装进上锁的加密装甲运钞车（TCP 22 隧道），既安全又防中途偷梁换柱。</p>
          </div>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：4 步把设备改造成 SSH + SFTP 安全堡垒</div>
          <pre class="cli-decode-code">[SW1] rsa local-key-pair create
[SW1] stelnet server enable
[SW1] sftp server enable
[SW1] ssh user admin authentication-type password
[SW1] ssh user admin service-type stelnet sftp
[SW1] user-interface vty 0 4
[SW1-ui-vty0-4] authentication-mode aaa
[SW1-ui-vty0-4] protocol inbound ssh</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>rsa local-key-pair create</code> 生成本机公私钥对（SSH 加密的前提）</span>
            <span class="cli-word-chip"><code>stelnet server enable</code> 开启加密远程登录服务</span>
            <span class="cli-word-chip"><code>sftp server enable</code> 开启加密文件传输服务</span>
            <span class="cli-word-chip"><code>ssh user admin ...</code> 声明 admin 可通过密码校验使用 STelnet 和 SFTP</span>
            <span class="cli-word-chip"><code>protocol inbound ssh</code> <strong>锁死 VTY 只准 SSH 进，彻底封杀 Telnet！</strong></span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>最后一步千万别忘！</strong>敲 <code>return</code> 回到 <code>&lt;SW1&gt;</code> 用户视图，执行 <code>save</code> 并输入 <code>y</code> 确认，否则停电全白干！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我刚敲了 <code>stelnet server enable</code>，为什么黑客还是能用 Telnet 登进我的交换机？</div>
            <div class="qa-a">因为你没在 <code>user-interface vty 0 4</code> 里锁死 <code>protocol inbound ssh</code>！默认可能是 <code>protocol inbound all</code>，只要不显式只放行 ssh，老旧 Telnet 通道就依然敞开着。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：用 SFTP 上传新固件前为什么要先敲 <code>dir</code>？</div>
            <div class="qa-a">交换机闪存空间通常不大（几十到几百 MB）。不先看剩余空间就直接传固件包，传到 90% 空间爆满不仅升级失败，还可能挤掉旧备份文件。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 运行内存 <code>current-configuration</code> 断电清空，<strong>下班前务必在 <code>&lt; &gt;</code> 视图敲 <code>save</code></strong> 写进闪存。<br/>
          2. 彻底弃用明文 Telnet（23 端口），全面改用加密 <strong>STelnet / SSH（22 端口）</strong> 并配置 <code>protocol inbound ssh</code>。<br/>
          3. 远程上传固件包和导出备份配置，统一走复用 22 端口的 <span class="term" data-term="sftp">SFTP / SCP</span>。<br/>
          <em>👉 下节课（6-1）预告：有线安全全部通关！接下来抬头看天花板——<strong>商场 300 个 Wi-Fi 吸顶盒子怎么做到走一圈不断线</strong>？来看 <strong>射频信道与 AC + 瘦 AP 架构</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-5-1-files-ssh",
      vizIntro: "切换 5 个场景亲眼对比：断电丢配置事故、Wireshark 抓包视角下 Telnet 明文裸奔 vs SSH/SFTP 全程加密隧道！",
      labId: "lab-hcia-5-1-files-ssh",
      labIntro: "把一台刚上架、开着明文 Telnet 的核心交换机改造成安全堡垒：开启 STelnet 与 SFTP、锁死 VTY 只准 SSH、并敲 save 防断电丢失！",
      quizzes: [
        {
          q: "工程师在路由器上修改了重要业务配置并测试通过，但第二天大楼意外跳闸重启后所有改动全部消失。最可能漏掉了哪一步操作？",
          options: [
            "没有关闭 `Telnet` 服务",
            "没有在用户视图执行 `save` 将内存配置写入闪存启动文件",
            "没有配置 `rsa local-key-pair create`",
            "没有在接口下执行 `undo shutdown`"
          ],
          answer: 1,
          explain: "当下输入的命令只存在掉电即失的运行内存（RAM，`current-configuration`）中；必须执行 `save` 写入闪存（Flash）才能在断电重启后保留。"
        },
        {
          q: "华为 HCIA-Datacom V2.0 课程强调使用 `STelnet (SSH)` 替代传统 `Telnet`，最核心的安全原因是？",
          options: [
            "`Telnet` 不支持通过以太网线缆传输",
            "`STelnet` 使用 `TCP 22` 端口并对账号密码与操作命令全程加密，防止抓包泄露",
            "`Telnet` 只能同时允许 1 台电脑连接",
            "`STelnet` 无需配置任何用户和密码就能直接登录"
          ],
          answer: 1,
          explain: "传统 Telnet（TCP 23）是纯明文传输，局域网抓包即可直接看到管理员密码；STelnet/SSH（TCP 22）全程加密并支持非对称密钥校验。"
        },
        {
          q: "为了彻底杜绝任何人再通过明文 Telnet 登录交换机，必须在 `user-interface vty 0 4` 下配置哪条命令？",
          options: [
            "`protocol inbound all`",
            "`protocol inbound telnet`",
            "`protocol inbound ssh`",
            "`undo stelnet server enable`"
          ],
          answer: 2,
          explain: "在 VTY 通道下配置 `protocol inbound ssh`，会强制仅接受加密的 SSH/STelnet 连接，关闭明文 Telnet 入口。"
        },
        {
          q: "要给远端核心交换机安全上传新版系统固件包（`.cc` 文件）并导出备份配置，最推荐使用哪种基于 SSH 加密通道的协议？",
          options: [
            "TFTP（UDP 69 明文）",
            "SFTP / SCP（TCP 22 加密）",
            "HTTP 明文上传",
            "Telnet 文本粘贴"
          ],
          answer: 1,
          explain: "SFTP 和 SCP 复用 SSH 的 TCP 22 加密通道，传输固件包与备份配置文件时全程防窃听、防篡改。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 6-1：WLAN 射频信道与「AC + 瘦 AP」架构
     * ====================================================================== */
    {
      id: "hcia-6-1-wlan-arch",
      order: 6.1,
      code: "6-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第6章 WLAN 无线局域网基础",
      title: "Wi-Fi 满楼走不断线的秘密 —— 2.4G/5G 射频信道与「AC + 瘦 AP」架构",
      subtitle: "满格信号却转圈圈？300 个吸顶盒子怎么一次改完密码？搞懂 1/6/11 错开信道和企业级无线大脑 AC",
      oneGoal: "一句话目标：记住 2.4GHz 互不重叠黄金信道 1/6/11，理解 2.4G/5G/6G 频段差异，并分清家用胖 AP 与企业「AC + 瘦 AP」架构。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>前面 5 章我们把有线网络（交换、路由、安全、远程加密运维）全部搭好了。可员工每天抱着笔记本和手机到处开会——<strong>怎么解决“Wi-Fi 信号满格却卡成 PPT”，以及“全楼 300 个吸顶盒子改一次密码怎么不爬 300 次梯子”？</strong>欢迎进入第 6 章 WLAN 无线世界！</p>
        </div>

        <div class="story-block">
          <h2>📻 一、为什么信号满格却巨卡？2.4G / 5G / 6G 与黄金信道 1/6/11</h2>
          <p>Wi-Fi（IEEE 802.11 家族：从 Wi-Fi 5 <code>802.11ac</code>、Wi-Fi 6 <code>802.11ax</code> 一路升级到 Wi-Fi 7 <code>802.11be</code>）跑在看不见的空中无线电频段里。为了不挤成一锅粥，频段被切分成一条条<strong><span class="term" data-term="wifi-channel">Wi-Fi 信道</span></strong>。</p>
          <p>在最拥挤的 <strong>2.4GHz</strong> 里共有 13 条信道，但它们像胖子挤公交一样彼此部分重叠——<strong>真正完全互不干扰的只有 <code>1、6、11</code> 这三个黄金信道！</strong>相邻两个 AP 如果都开信道 6，就会不停互相抢麦重发，信号再满也卡到哭！</p>
          <table class="compare-table">
            <thead>
              <tr><th>Wi-Fi 频段</th><th>穿墙与覆盖</th><th>速度与干扰</th><th>实战规划建议</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>2.4 GHz</strong></td><td>波长长，穿墙强、覆盖远</td><td>车道窄、易受蓝牙/微波炉/邻居干扰</td><td>相邻 AP 必须按 <strong><code>1 / 6 / 11</code></strong> 蜂窝式错开</td></tr>
              <tr><td><strong>5 GHz</strong></td><td>穿墙稍弱、覆盖中等</td><td>互不重叠信道多、干扰少、速度极快</td><td><strong>办公区主力首选</strong>（终端优先连 5G）</td></tr>
              <tr><td><strong>6 GHz（6E/7）</strong></td><td>覆盖半径更短</td><td>全新超宽高速车道、延迟极低</td><td>高密会议室、AR/VR 等新场景</td></tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🏪 二、个体户「胖 AP」vs 连锁总部「AC + 瘦 AP」架构</h2>
          <p>家里只有 1 台无线路由，自己管自己、插电就能用，叫<strong>胖 AP（Fat AP）</strong>。但商场或写字楼有 <strong>300 个吸顶 AP</strong>：如果用胖 AP，改一次 Wi-Fi 密码得连 300 次，跨楼层走动手机还会掉线重连！</p>
          <p>所以企业一律上 <span class="term" data-term="ac-fit-ap">AC + 瘦 AP 架构</span>：天花板上的 300 个<strong>瘦 AP（Fit AP）</strong>“把脑子交给机房”只负责收发电磁波；所有 Wi-Fi 名称（SSID）、密码、信道功率优化、无缝漫游，全部集中在机房里的那台<strong>无线控制器 AC</strong> 上统一配一遍，一秒下发全楼！</p>
          <div class="analogy-box">
            <div class="analogy-title">🏬 生活类比：夫妻便利店 vs 连锁直营总部</div>
            <p>胖 AP 像单打独斗的个体户老板，开 1 家很省心，开 300 家立刻乱套；<strong>AC + 瘦 AP</strong> 像连锁超市总部（AC）+ 300 家只管摆货收银的分店（瘦 AP），总部改一次促销价，300 家分店一秒同步生效！</p>
          </div>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在 AC 无线大脑里创建企业 Wi-Fi 模板</div>
          <pre class="cli-decode-code">[AC1] wlan
[AC1-wlan-view] regulatory-domain-profile name cn-domain
[AC1-wlan-regulate-domain-cn-domain] country-code cn
[AC1-wlan-view] ssid-profile name corp-ssid
[AC1-wlan-ssid-prof-corp-ssid] ssid Office-WiFi
[AC1-wlan-view] security-profile name corp-sec
[AC1-wlan-sec-prof-corp-sec] security wpa-wpa2 psk pass-phrase Huawei@2027 aes</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>wlan</code> 进入 AC 专属无线配置视图</span>
            <span class="cli-word-chip"><code>regulatory-domain-profile</code> 国家码模板（<code>cn</code> 自动限定中国合法信道）</span>
            <span class="cli-word-chip"><code>ssid-profile</code> 定义对外广播的 Wi-Fi 名称（<code>Office-WiFi</code>）</span>
            <span class="cli-word-chip"><code>security-profile</code> 定义 Wi-Fi 加密方式与连接密码（AES 强加密）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>想改密码只需进 <code>security-profile</code> 改一行，AC 会自动推送到全楼 300 个瘦 AP！检查所有 AP 状态用 <code>display ap all</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：2.4GHz 里信道 <code>1、2、3</code> 挨着排，算不算“错开信道”？</div>
            <div class="qa-a"><strong>完全不算！</strong> 每个 2.4GHz 信道宽度约 20MHz，但中心频率只隔 5MHz，所以 1 和 2 几乎叠在一起互相吵架！必须隔开 5 号（<strong><code>1、6、11</code></strong>）才算真正互不重叠。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：办公室为什么建议员工优先连 <code>5GHz</code> 而不是 <code>2.4GHz</code>？</div>
            <div class="qa-a">5GHz 互不重叠信道多得多、干扰极少、速率远高于 2.4GHz；虽然穿墙稍弱，但企业办公区本身就是每几间房一个吸顶 AP，根本不需要强行穿三堵承重墙。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 2.4GHz 只有 <strong><code>1、6、11</code></strong> 三个互不重叠信道，相邻 AP 必须蜂窝错开防打架。<br/>
          2. <strong>5GHz</strong> 速度更快、干扰更少，是高密度办公区主力频段。<br/>
          3. 大规模园区一律用 <span class="term" data-term="ac-fit-ap">AC + 瘦 AP</span> 架构，一次配置集中下发全楼、跨楼层无缝漫游。<br/>
          <em>👉 下节课（6-2）预告：崭新的瘦 AP 拆箱拧上天花板、插上网线，<strong>为什么不敲一行命令就能自己找到 AC 放信号</strong>？来看 <strong>PoE 供电、CAPWAP 隧道与转发模式选型</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-6-1-wlan-arch",
      vizIntro: "切换 5 步动态图解：亲眼看同频信道 6 打架有多惨、1/6/11 蜂窝错开多丝滑，以及 AC + 瘦 AP 如何吊打 300 台胖 AP！",
      labId: "lab-hcia-6-1-wlan-arch",
      labIntro: "给一栋 200 点位的新办公楼做无线规划：错开 3 个相邻 AP 的 2.4GHz 信道、选定高密办公主力频段、并拍板企业组网架构！",
      quizzes: [
        {
          q: "某办公区走廊上等距安装了 3 个 2.4GHz 吸顶 AP，员工反馈信号满格但打开网页极卡，检查发现 3 个 AP 全在信道 6。最正确的调整方式是？",
          options: [
            "把 3 个 AP 全部改到信道 1",
            "把 3 个相邻 AP 分别错开为 `1、6、11` 三个互不重叠信道",
            "把 3 个 AP 改为 `1、2、3` 挨着排",
            "关闭所有 AP 的 5GHz 频段"
          ],
          answer: 1,
          explain: "2.4GHz 频段信道彼此存在重叠，只有 `1、6、11` 完全互不干扰；改成 `1、2、3` 依然会严重邻频干扰。"
        },
        {
          q: "某大型医院计划在各楼层部署 200 个吸顶 AP，要求改一次 Wi-Fi 密码全院同步生效，且医生查房跨楼层不断线。应采用哪种 WLAN 架构？",
          options: [
            "200 台家用胖 AP（Fat AP）分别独立配置",
            "企业级 `AC + 瘦 AP（Fit AP）` 集中管控架构",
            "给每个房间拉一根 Console 线串联",
            "只买 1 台穿墙王胖 AP 放一楼大厅"
          ],
          answer: 1,
          explain: "大规模园区必须采用 AC + 瘦 AP 架构，由无线控制器 AC 统一管理配置、信道功率及无缝漫游。"
        },
        {
          q: "在企业高密度办公区（每人手机+笔记本同时在线），相比 2.4GHz，为什么通常推荐终端优先接入 5GHz 频段？",
          options: [
            "5GHz 穿墙能力比 2.4GHz 强得多",
            "5GHz 互不重叠信道更多、干扰少且传输速率更高",
            "5GHz 不受任何墙体衰减影响",
            "2.4GHz 不支持手机接入"
          ],
          answer: 1,
          explain: "5GHz 频段拥有更丰富的互不重叠信道、干扰远少于 2.4GHz 且速率更高，非常适合高密办公区（缺点只是穿墙衰减稍大）。"
        },
        {
          q: "在华为 AC 的 WLAN 视图下，哪个模板负责定义“对外广播的 Wi-Fi 名称（如 Office-WiFi）”？",
          options: [
            "`regulatory-domain-profile`",
            "`ssid-profile`",
            "`security-profile`",
            "`vlanif-profile`"
          ],
          answer: 1,
          explain: "`ssid-profile` 负责定义 SSID 名称；`regulatory-domain-profile` 管国家码与合法信道；`security-profile` 管加密算法与密码。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 6-2：CAPWAP 隧道、AP 自动上线与直接/隧道转发
     * ====================================================================== */
    {
      id: "hcia-6-2-capwap-forwarding",
      order: 6.2,
      code: "6-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第6章 WLAN 无线局域网基础",
      title: "新买的吸顶 AP 插上网线怎么自动发光？—— CAPWAP 隧道、上线流程与直接/隧道转发",
      subtitle: "一根网线同时供电+联网，AP 上电 5 步自动找 AC 领配置；搞懂员工刷视频流量该不该绕回机房 AC",
      oneGoal: "一句话目标：完整说出新瘦 AP 自动上线的 5 个步骤（含 PoE 与 DHCP Option 43），并会为不同场景选对直接转发或隧道转发。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一节（<code>6-1</code>）我们搭好了 <strong><span class="term" data-term="ac-fit-ap">AC + 瘦 AP</span></strong> 的概念框架。现在现场师傅把一个崭新的瘦 AP 拧在天花板上、插上网线——<strong>天花板没有 220V 电源插座怎么办？AP 怎么知道机房里的 AC 地址是多少？员工连上 Wi-Fi 刷视频的流量又要怎么走？</strong>答案全藏在 PoE 与 <span class="term" data-term="capwap">CAPWAP 隧道</span> 里！</p>
        </div>

        <div class="story-block">
          <h2>🚇 一、零跳跃推演：新瘦 AP 上电自动上线的 5 步奇幻漂流</h2>
          <p>
            <strong>第 1 步（<span class="term" data-term="poe">PoE 供电</span>开机 + 领 IP）：</strong>接在楼层 PoE 交换机上的网线同时送电+传数据。AP 开机后通过 <span class="term" data-term="dhcp">DHCP</span> 自动领到一个管理 IP，如果 AC 和 AP 不在同一网段（隔着路由器），DHCP 地址池会顺带通过 <strong><code>Option 43</code></strong> 字段把 AC 的 IP 地址塞给它！<br/>
            <strong>第 2 步（Discovery 喊话找总部）：</strong>AP 发送 Discovery 请求呼唤 AC；AC 核对后立刻回信认领。<br/>
            <strong>第 3 步（建立 CAPWAP 控制隧道 + 身份核验）：</strong>双方建立 <strong>CAPWAP 控制隧道（<code>UDP 5246</code>，支持 DTLS 加密）</strong>，AC 检查 AP 的 MAC/SN 序列号是否在允许上线名单内。<br/>
            <strong>第 4 步（拉取配置与升级）：</strong>AC 检查 AP 软件版本是否匹配，然后把整套 Wi-Fi 名字（SSID）、密码、VLAN 和信道配置推送给 AP。<br/>
            <strong>第 5 步（上线变绿 <code>normal</code>）：</strong>AP 状态变成 <code>normal</code>，指示灯常亮绿灯，员工手机立刻搜到公司 Wi-Fi！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">📞 生活类比：新员工入职自动领工位密码</div>
            <p>新瘦 AP 就像刚报到的连锁分店店长：插上网线通电（领制服）→ 问 HR 要总部门牌号（<code>DHCP Option 43</code>）→ 给总部打电话核验身份证（<code>UDP 5246</code> 控制隧道）→ 领走最新促销海报和收银价目表（下发配置）→ 拉开卷帘门正式营业（<code>normal</code>）！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔀 二、员工刷视频的流量怎么走？直接转发 vs 隧道转发</h2>
          <p>Wi-Fi 放出来了，员工手机发出的上网数据包有两种完全不同的走法，叫做 <span class="term" data-term="direct-tunnel-fwd">直接转发与隧道转发</span>：</p>
          <table class="compare-table">
            <thead>
              <tr><th>转发模式</th><th>真实流量路径</th><th>核心优点</th><th>适用场景</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>直接转发<br/>（本地转发）</strong></td>
                <td>手机 → 瘦 AP → <strong>楼层接入交换机直接卸货</strong> → 业务网关/外网</td>
                <td>不绕远路、极大减轻 AC 带宽压力、延迟更低</td>
                <td><strong>大流量办公区、校园宿舍、商场主力 Wi-Fi</strong></td>
              </tr>
              <tr>
                <td><strong>隧道转发<br/>（集中转发）</strong></td>
                <td>手机 → 瘦 AP → 打包进 <strong>CAPWAP 数据隧道（<code>UDP 5247</code>）</strong> → 送回机房 AC 拆封 → 再转发</td>
                <td>集中管控与安全审计最严、访客隔离容易</td>
                <td><strong>访客 Wi-Fi、金融分支等高安全审计场景</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：AC 指定隧道源口 + DHCP Option 43 + 转发模式</div>
          <pre class="cli-decode-code">[AC1] capwap source interface vlanif 100
[Core-ip-pool-ap] option 43 sub-option 2 ip-address 10.0.100.250
[AC1] wlan
[AC1-wlan-view] vap-profile name corp-vap
[AC1-wlan-vap-prof-corp-vap] forward-mode direct-forward
# 若为访客 Wi-Fi 需回总部集中安检，则改为：
[AC1-wlan-vap-prof-guest-vap] forward-mode tunnel</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>capwap source interface vlanif 100</code> 指定 AC 建立 CAPWAP 隧道用的源接口 IP</span>
            <span class="cli-word-chip"><code>option 43 sub-option 2 ip-address</code> DHCP 给跨网段瘦 AP 下发 AC 的管理 IP</span>
            <span class="cli-word-chip"><code>vap-profile</code> 虚拟接入点模板（把 SSID/安全/VLAN/转发模式绑一起）</span>
            <span class="cli-word-chip"><code>forward-mode direct-forward</code> 业务流量直接转发（本地卸货，省 AC 性能）</span>
            <span class="cli-word-chip"><code>forward-mode tunnel</code> 业务流量隧道转发（UDP 5247 回 AC 集中安检）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>排障先敲哪条？</strong>回 <code>&lt;AC1&gt;</code> 敲 <code>display ap all</code>！只要 AP 的 <code>State</code> 列显示 <strong><code>nor</code>（normal）</strong>就说明成功上线；如果一直卡在 <code>idle</code> 或 <code>fault</code>，先查 PoE 供电、管理 VLAN 和 <code>Option 43</code> 指向的 IP 是否可达！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：<code>CAPWAP</code> 的控制隧道和数据隧道端口号容易混，怎么一秒记住？</div>
            <div class="qa-a">两个紧挨着！<strong><code>UDP 5246</code> 管控制</strong>（先建指挥线发命令），<strong><code>UDP 5247</code> 管数据</strong>（后走业务流量，且只有选“隧道转发”时业务数据才进 5247）。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果选了「直接转发」，还需要建立 CAPWAP 控制隧道吗？</div>
            <div class="qa-a"><strong>必须建！</strong> 无论直接转发还是隧道转发，AC 给瘦 AP 下发配置、监控状态和告警都必须走 <code>UDP 5246</code> 控制隧道；两种模式的区别仅在于<strong>员工刷视频的业务数据</strong>走不走 <code>UDP 5247</code> 数据隧道回 AC。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 新瘦 AP 自动上线 5 步：<strong><span class="term" data-term="poe">PoE</span> 供电领 IP（跨网段靠 Option 43）→ Discovery → 建控制隧道（5246）→ 拉配置 → <code>normal</code></strong>。<br/>
          2. <strong>直接转发</strong>就近卸货、省 AC 带宽（办公主力首选）；<strong>隧道转发</strong>走 <code>UDP 5247</code> 回 AC 集中安检（访客/高安全首选）。<br/>
          3. 查 AP 上线状态黄金命令：<code>display ap all</code> 看是否到达 <code>nor</code>。<br/>
          <em>👉 恭喜！HCIA 第 4、5、6 章（安全 / 加密运维 / WLAN）全部通关！下阶段（WP-04 / 第 7~8 章）预告：<strong>Python Paramiko 自动化批量巡检、园区三层架构与云数据中心 Spine-Leaf 脊叶拓扑</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-6-2-capwap-forwarding",
      vizIntro: "跟着 5 步动态图解，追踪瘦 AP 上电后怎么靠 PoE + DHCP Option 43 找到 AC、建起 CAPWAP 隧道，再一键对比「直接转发」与「隧道转发」的真实路径！",
      labId: "lab-hcia-6-2-capwap-forwarding",
      labIntro: "排查并打通一层新办公区的瘦 AP 自动上线：开启交换机 PoE、补上跨网段 DHCP Option 43，并分别为办公网和访客网选对转发模式！",
      quizzes: [
        {
          q: "瘦 AP 与无线控制器 AC 不在同一个网段（中间隔着三层路由器）时，新 AP 上电领完 IP 后靠什么机制准确得知 AC 的 IP 地址？",
          options: [
            "发送 ARP 广播跨越三层路由器寻找 AC",
            "通过 DHCP 地址池下发的 `Option 43` 字段告知 AC 的 IP 地址",
            "靠 STP 根桥 BPDU 报文传递",
            "靠 DNS 自动猜测 AC 的 IP 地址"
          ],
          answer: 1,
          explain: "ARP 广播无法跨越三层路由器；跨网段部署时，最标准的做法是在 DHCP 地址池里配置 `Option 43`，在给 AP 分配 IP 时顺带把 AC 地址告诉它。"
        },
        {
          q: "关于 CAPWAP 隧道使用的协议与默认端口号，以下对应完全正确的是？",
          options: [
            "TCP 22 控制隧道，TCP 23 数据隧道",
            "UDP 5246 控制隧道，UDP 5247 数据隧道",
            "UDP 53 控制隧道，TCP 80 数据隧道",
            "UDP 67 控制隧道，UDP 68 数据隧道"
          ],
          answer: 1,
          explain: "CAPWAP 使用 UDP 传输：`5246` 负责控制隧道（发指令、下配置、状态保活），`5247` 负责数据隧道（隧道转发模式下封装员工业务数据）。"
        },
        {
          q: "某大学宿舍楼计划部署大量 AP 供学生看 4K 视频，为了不让庞大的视频流量全部挤爆机房里的 AC 控制器，应该选择哪种转发模式？",
          options: [
            "直接转发（本地转发），让流量在楼层接入交换机就近卸货",
            "隧道转发（集中转发），所有视频包都打包送回 AC 拆封",
            "关闭 CAPWAP 控制隧道",
            "让所有学生都改用 Console 线上网"
          ],
          answer: 0,
          explain: "直接转发（本地转发）让业务数据直接在楼层交换机就近转发，不绕远路经过 AC，极大减轻 AC 带宽和转发压力，适合大流量办公或宿舍场景。"
        },
        {
          q: "在华为 AC 上查看已上线瘦 AP 的状态时，执行 `display ap all` 后发现某台 AP 的 `State` 列显示 `nor`，这代表什么？",
          options: [
            "AP 没有检测到网络，处于离线报错状态",
            "AP 已成功与 AC 建立隧道并拉取配置，处于正常（normal）工作状态",
            "AP 正在等待工程师手动输入 Telnet 密码",
            "AP 的 PoE 供电不足，已自动关机"
          ],
          answer: 1,
          explain: "在华为 AC 的 `display ap all` 回显中，`nor` 是 `normal` 的缩写，表示 AP 已经顺利上线、拿到配置并正常广播 Wi-Fi 信号。"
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
