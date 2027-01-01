/* ==========================================================================
 * 数通小白成长营 · 阶段一 HCIA-Datacom V2.0 第 7/8 章（WP-04）零基础保姆微课
 * 对应课程：7-1 (order 7.1), 7-2 (order 7.2), 8-1 (order 8.1), 8-2 (order 8.2)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "snmp",
      term: "SNMP 简单网络管理协议",
      aliases: ["SNMP", "SNMPv2c", "SNMPv3", "OID", "Trap"],
      full: "Simple Network Management Protocol（简单网络管理协议）",
      stage: "HCIA",
      oneLiner: "网管大屏用来「定时问询体检指标」和「接收设备主动报警」的传统监控协议：设备里每个指标（如 CPU 温度、端口流量）都有一串数字编号（OID），网管机按编号来查，或设备出事时主动发 Trap 报警。",
      analogy: "就像医院病房的「老式床头体检表与紧急呼叫铃」——护士每隔几分钟来抄一次体温血压（GET 轮询），病人不舒服就自己猛按床头铃（Trap 告警）；适合监控体检，但要批量大改几十台设备的复杂配置就有点力不从心。"
    },
    {
      key: "netconf",
      term: "NETCONF 网络配置协议",
      aliases: ["NETCONF", "netconf"],
      full: "Network Configuration Protocol（网络配置协议）",
      stage: "HCIA",
      oneLiner: "专为「程序自动化批量下发配置」而生的新一代标准协议：走加密的 SSH 通道（默认端口 830），用结构清晰的 XML 格式传配置，还支持「先整批核验、有错自动整包回滚」的事务级保护。",
      analogy: "就像给装修队发一份「严格分项的电子施工单（XML）」——不像口头喊命令那样容易漏改错改；而且自带「全部合格才签字生效、有一项出错立刻一键撤回原样」的保险机制。"
    },
    {
      key: "restconf",
      term: "RESTCONF 协议",
      aliases: ["RESTCONF", "restconf"],
      full: "RESTful Configuration Protocol（基于 REST 风格的自动化配置协议）",
      stage: "HCIA",
      oneLiner: "把 NETCONF 的能力搬到 Web 工程师最熟悉的 HTTPS（端口 443）接口上，使用轻巧好读的 JSON 格式和 GET/POST/PUT/DELETE 操作读写网络设备配置，轻松对接网页后台与云平台。",
      analogy: "如果 NETCONF 是严谨的「银行柜台专用对公表单（XML + SSH）」，RESTCONF 就是手机 App 都能直接调用的「外卖平台标准 API（JSON + HTTPS）」——网页开发程序员一看就能上手给路由器配参数。"
    },
    {
      key: "yang",
      term: "YANG 数据模型",
      aliases: ["YANG", "yang", "YANG模型"],
      full: "Yet Another Next Generation（面向网络配置与状态的数据建模语言）",
      stage: "HCIA",
      oneLiner: "用来规定「网络设备有哪些参数、每个参数是什么类型、能不能为空」的统一标准化图纸；有了 YANG 模型，不管是华为还是其他厂家的设备，NETCONF / RESTCONF 传出来的 XML 或 JSON 数据都能像填空表一样整齐统一。",
      analogy: "就像全国统一的「空白标准登记表模板」——上面画死第一格填姓名、第二格填手机号（必须是 11 位数字）、第三格选部门；NETCONF 和 RESTCONF 都照着这张模板填，彻底告别乱写小作文。"
    },
    {
      key: "paramiko",
      term: "Python Paramiko 库",
      aliases: ["Paramiko", "paramiko", "SSH自动化"],
      full: "Paramiko（Python 加密 SSH2 远程连接与自动化库）",
      stage: "HCIA",
      oneLiner: "HCIA-Datacom V2.0 重点升级推荐的自动化工具（全面取代老旧明文的 telnetlib）：让你用几十行 Python 代码通过加密 SSH（端口 22）同时登录几十上百台交换机或路由器，自动巡检、备份配置、批量改参数。",
      analogy: "就像给运维工程师配了一支「带密码锁的加密传令机器人小队」——以前要自己背着笔记本跑 100 次机房敲命令（或者用不安全大喇叭 Telnet 明文喊密码），现在写好任务清单，机器人走加密密道几秒钟帮你全部跑完。"
    },
    {
      key: "tracert",
      term: "Tracert 路由追踪",
      aliases: ["Tracert", "tracert", "traceroute"],
      full: "Trace Route（逐跳路由路径追踪命令）",
      stage: "HCIA",
      oneLiner: "Ping 只能告诉你「最终通不通」，而 Tracert 能一步一步揪出数据包从你电脑出发后「先后经过了哪几台路由器、每跳花了多少毫秒、具体断在哪一跳」，是跨网段排障的黄金透视镜。",
      analogy: "Ping 就像问「我寄的快递到了没？」（只答到或没到）；Tracert 则是打开「快递全链路物流轨迹」——清楚看到快递经过了上海分拣站、南京中转站，最后卡在了哪一个站点一直没出发。"
    },
    {
      key: "campus-three-tier",
      term: "园区网三层架构",
      aliases: ["三层架构", "接入层", "汇聚层", "核心层"],
      full: "Three-Tier Campus Architecture（接入层 / 汇聚层 / 核心层经典园区组网）",
      stage: "HCIA",
      oneLiner: "中大型企业办公楼最经典的分工设计：接入层（Access）负责插员工电脑与 Wi-Fi AP；汇聚层（Aggregation）汇总楼层流量并承担部门网关、ACL 与路由策略；核心层（Core）只管用超高带宽把流量飞速送往外网出口和数据中心。",
      analogy: "就像一座大城市的「交通分级体系」：接入层是家门口的社区支路（接住每家每户），汇聚层是各个区的主干道和交通岗亭（管辖区域规则），核心层则是全程高架快速环线（专管极速通行，不许随便设红绿灯堵车）。"
    },
    {
      key: "spine-leaf",
      term: "Spine-Leaf 脊叶架构",
      aliases: ["Spine-Leaf", "Spine", "Leaf", "脊叶架构", "脊叶拓扑"],
      full: "Spine-Leaf Clos Fabric（数据中心扁平两层脊叶无阻塞网络架构）",
      stage: "HCIA",
      oneLiner: "HCIA-Datacom V2.0 新增重点！现代云数据中心抛弃易拥堵的传统三层树形架构，改用「下层 Leaf（叶交换机接服务器）× 上层 Spine（脊交换机做高速交叉互联）」——每一台 Leaf 都直连每一台 Spine，任意两台服务器之间永远只跳固定路径且全链路并行转发。",
      analogy: "就像高铁时代的「直达交叉立交枢纽」——每个站台（Leaf）都同时修好通往每条中央主干高架（Spine）的匝道；A 站去 B 站固定上一次高架再下一次站台，既不用绕好几层楼，多条高架还能同时分担车流绝不闲置！"
    },
    {
      key: "east-west-traffic",
      term: "东西向流量与南北向流量",
      aliases: ["东西向流量", "南北向流量", "东西向", "南北向"],
      full: "East-West Traffic vs North-South Traffic（横向服务器互访 vs 纵向进出外网流量）",
      stage: "HCIA",
      oneLiner: "南北向流量是指「外部用户访问机房」或「员工上网」的垂直进出流量；东西向流量是指「机房内部成百上千台服务器之间」的横向高频协同流量（如微服务调用、数据库同步、AI 训练集群）。云时代东西向流量往往占数据中心总流量的 70% 以上！",
      analogy: "南北向就像「顾客从商场大门进出买单」的客流；东西向则是「后厨配菜员、炒菜师傅、传菜员之间疯狂端盘子交接」的横向人流——后厨要是还只修一条窄走廊（传统三层架构），很快就会撞作一团。"
    },
    {
      key: "ecmp",
      term: "ECMP 等价多路径",
      aliases: ["ECMP", "等价多路径", "负载分担"],
      full: "Equal-Cost Multi-Path Routing（等价多路径负载分担）",
      stage: "HCIA",
      oneLiner: "当路由器去往同一个目的网段有多条「开销（Cost）完全一样」的路径时，不再只选一条而让其他线闲置，而是把流量同时平均分摊到所有等价路径上一起跑；一条线断了，其余线毫秒级接管全部流量。",
      analogy: "去火车站有 4 条一样宽、一样近的高架桥（通往 4 台 Spine），导航不再傻傻让所有车挤在 1 号桥上，而是 4 座桥同时放行，运力直接翻 4 倍；哪怕 1 号桥施工封路，车流也能立刻分给另外 3 座桥！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 7-1：SNMP 与新一代 NETCONF / RESTCONF + YANG
     * ====================================================================== */
    {
      id: "hcia-7-1-snmp-netconf",
      order: 7.1,
      code: "7-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第7章 网络管理与自动化运维",
      title: "网管大屏怎么一眼盯住 100 台设备？—— SNMP 与新一代 NETCONF / RESTCONF",
      subtitle: "告别搬着小板凳挨台插线体检！先看懂老牌监控协议 SNMP 的抄表与按铃，再掌握 YANG + NETCONF / RESTCONF 自动化黄金组合",
      oneGoal: "一句话目标：分清 SNMP（状态监控与 Trap 告警）、YANG（统一模型图纸）、NETCONF（SSH 830 事务级配置）与 RESTCONF（HTTPS 443 云管 API）各自擅长干什么。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>6-2</code>）我们见识了无线控制器 AC 如何通过 CAPWAP 隧道集中管理几十个瘦 AP。可是一家公司机房和楼道里还躺着 <strong>100 台 <span class="term" data-term="switch">交换机</span> 和 <span class="term" data-term="router">路由器</span></strong>——它们没有 AC，难道运维工程师每天搬着小板凳逐台登录查 CPU 温度、看哪个口断了、改 <span class="term" data-term="vlan">VLAN</span> 吗？今天我们把「集中盯梢 + 自动下发配置」的三大武器一次学透！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📡 一、老牌体检员：SNMP 怎么盯着 100 台设备不眨眼？</h2>',
        '  <p>',
        '    <span class="term" data-term="snmp">SNMP（简单网络管理协议）</span> 是网络世界最经典的监控协议。它只有两个角色：坐在机房大屏后面发问的 <strong>NMS（网管工作站）</strong>，和跑在每台交换机/路由器肚子里负责汇报的 <strong>Agent（代理进程）</strong>。',
        '  </p>',
        '  <p>',
        '    设备里每个体检指标（CPU 利用率、内存、风扇转速、接口流量）都被编成一串像电话号码一样的数字编号，叫做 <strong>OID</strong>（例如 <code>1.3.6.1.2.1...</code>）。它们通过两个 UDP 端口协作：<br/>',
        '    • <strong>NMS 主动查指标（<code>UDP 161</code>）：</strong>每隔 5 分钟发一次 <code>GET</code> 请求：“喂，把你 1 号口的流量报上来！”<br/>',
        '    • <strong>设备主动报警（<code>UDP 162</code>）：</strong>一旦某根光纤突然拔掉，设备不等轮询，立刻主动向 NMS 发射一条 <strong><code>Trap</code></strong> 紧急告警！',
        '  </p>',
        '  <p>',
        '    <strong>安全版本提醒：</strong>早期的 SNMPv1 和 <strong>SNMPv2c</strong> 只靠一串明文“暗号（团体名）”校验，黑客抓包就能偷看甚至伪造；正式生产环境强烈建议上 <strong>SNMPv3</strong>，它自带用户认证和内容加密，像给体检表上了密码锁！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏥 生活类比：老式床头体检卡 + 紧急呼叫铃</div>',
        '    <p><strong>SNMP</strong> 就像护士拿纸质本子每隔几分钟巡房抄体温（<code>GET / UDP 161</code>），病人不舒服就自己猛按床头铃（<code>Trap / UDP 162</code>）。它盯状态特别顺手，但要是想让它给 100 台设备安全批量改一套复杂的 <span class="term" data-term="ospf">OSPF</span> 策略，数字串 OID 就太笨重了！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 二、新一代自动化双雄：YANG 图纸 + NETCONF / RESTCONF</h2>',
        '  <p>',
        '    为了彻底解决“靠人工敲命令行易出错、SNMP 不擅长批量改配置”的痛点，现代数通网络（HCIA V2.0 重点）推出了「<strong>统一图纸 + 双通道传输</strong>」：',
        '  </p>',
        '  <p>',
        '    1. <strong><span class="term" data-term="yang">YANG 数据模型</span>（统一标准图纸）：</strong>它提前画死一张树形表单——哪个字段叫接口名（字符串）、哪个叫 IP（合法 IPv4 格式）、哪个叫开关（布尔值 <code>true/false</code>）。不管哪家厂商的设备，按同一张 YANG 图纸输出的数据都整整齐齐，程序一眼就能读懂！<br/>',
        '    2. <strong><span class="term" data-term="netconf">NETCONF</span>（严谨事务通道）：</strong>走加密的 <span class="term" data-term="ssh">SSH</span> <strong>TCP 830 端口</strong>，传输格式是 <strong>XML</strong>。它最厉害的王牌是<strong>「先校验、再 Commit 生效；哪怕 10 条里错 1 条，整包自动 Rollback 回滚原样」</strong>，绝不把设备配成半残断网！<br/>',
        '    3. <strong><span class="term" data-term="restconf">RESTCONF</span>（Web 友好轻量通道）：</strong>走熟悉的 <strong>HTTPS TCP 443 端口</strong>，传输轻巧好读的 <strong>JSON</strong>，直接用网页开发天天用的 <code>GET</code>（查）/ <code>POST</code>（增）/ <code>PUT</code>（改）/ <code>DELETE</code>（删），最适合对接云平台和可视化网页后台！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>协议</th><th>默认端口与通道</th><th>数据格式</th><th>最擅长的活</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong><span class="term" data-term="snmp">SNMP</span></strong></td><td>UDP 161（问）/ 162（报警）</td><td>OID 数字编号</td><td>实时状态监控与 Trap 故障告警（优先 SNMPv3）</td></tr>',
        '      <tr><td><strong><span class="term" data-term="netconf">NETCONF</span></strong></td><td>TCP 830（走 SSH 加密）</td><td>XML（基于 <span class="term" data-term="yang">YANG</span>）</td><td>批量安全下发配置，支持事务级整包回滚</td></tr>',
        '      <tr><td><strong><span class="term" data-term="restconf">RESTCONF</span></strong></td><td>TCP 443（走 HTTPS 加密）</td><td>JSON / XML（基于 <span class="term" data-term="yang">YANG</span>）</td><td>对接网页后台、云管平台与开发者 API</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <div class="cli-decode-title">⌨️ 逐词翻译：华为 YunShan OS 开启 SNMPv3 监控与 NETCONF 服务</div>',
        '  <pre class="cli-decode-code">[SW1] snmp-agent sys-info version v3',
        '[SW1] snmp-agent mib-view included view_all iso',
        '[SW1] snmp-agent target-host trap address udp-domain 10.0.100.200 params securityname ops_user v3 privacy',
        '[SW1] snetconf server enable',
        '[SW1] netconf',
        '[SW1-netconf] callhome default',
        '# 返回用户视图检查 SNMP 状态，或用 undo 关闭不需要的服务：',
        '&lt;SW1&gt; display snmp-agent sys-info',
        '[SW1] undo snetconf server enable</pre>',
        '  <div class="cli-word-list">',
        '    <span class="cli-word-chip"><code>snmp-agent sys-info version v3</code> 只启用带认证加密的 SNMPv3 版本</span>',
        '    <span class="cli-word-chip"><code>target-host trap address</code> 指定端口断了时把 Trap 报警发给哪台网管机</span>',
        '    <span class="cli-word-chip"><code>v3 privacy</code> 使用最高等级“认证 + 加密”传输告警防窃听</span>',
        '    <span class="cli-word-chip"><code>snetconf server enable</code> 开启基于 SSH 加密的 NETCONF 服务端</span>',
        '    <span class="cli-word-chip"><code>display snmp-agent sys-info</code> 查看设备当前启用的 SNMP 版本与信息</span>',
        '  </div>',
        '  <p style="margin:8px 0 0;font-size:12.5px;color:#cbd5e1;">💡 <strong>反悔提醒：</strong>所有服务开关在系统视图 <code>[SW1]</code> 下加一个 <code>undo</code> 就能立刻撤销，例如 <code>undo snetconf server enable</code>。</p>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q1：既然有了 NETCONF 和 RESTCONF，SNMP 是不是彻底没用了？</div>',
        '    <div class="qa-a"><strong>不是的！</strong> 目前绝大多数企业的网管大屏（如 Zabbix、iMaster NCE）依然大量使用 <strong>SNMPv3</strong> 做轻量的指标采集与断口 Trap 告警，而把 <strong>NETCONF / RESTCONF</strong> 用来做结构化的配置下发和自动化编排，两者是<strong>黄金搭档</strong>。</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q2：<code>XML</code> 和 <code>JSON</code> 看起来好高深，我需要会写吗？</div>',
        '    <div class="qa-a">HCIA 阶段<strong>完全不需要你手写</strong>！你只需要认得长什么样：带尖括号 <code>&lt;name&gt;GE0/0/1&lt;/name&gt;</code> 的是 XML（配 NETCONF）；带花括号 <code>{"name": "GE0/0/1"}</code> 的是 JSON（配 RESTCONF），而且两者都是照着 <strong>YANG 图纸</strong>自动填出来的。</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q3：NETCONF 的 830 端口和普通 SSH 的 22 端口有什么区别？</div>',
        '    <div class="qa-a">它们底层都走安全的 SSH 加密隧道，但 <strong>22 端口</strong>主要给人和脚本敲命令行文字；<strong>830 端口</strong>是专门留给程序收发结构化 XML 配置和执行事务回滚的专用通道。</div>',
        '  </div>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 本课带走 3 句话：</strong><br/>',
        '  1. <strong><span class="term" data-term="snmp">SNMP</span></strong> 擅长查状态（UDP 161）和收主动报警 Trap（UDP 162），生产环境务必用加密的 <strong>SNMPv3</strong>。<br/>',
        '  2. <strong><span class="term" data-term="yang">YANG</span></strong> 是统一数据模型图纸；<strong><span class="term" data-term="netconf">NETCONF</span></strong>（SSH 830 / XML）强在事务校验与自动回滚，<strong><span class="term" data-term="restconf">RESTCONF</span></strong>（HTTPS 443 / JSON）强在对接网页云平台。<br/>',
        '  3. 遇到批量改配置怕半截配崩，优先选 <strong>NETCONF + YANG</strong>。<br/>',
        '  <em>👉 下节（<code>7-2</code>）预告：如果只有几十台常规设备想写个小脚本半夜自动巡检、或者同事突然喊“上不了网”，怎么用 <strong>Python Paramiko</strong> 和<strong>五步排障法</strong>轻松搞定？</em>',
        '</div>'
      ].join("\n"),
      vizId: "viz-hcia-7-1-snmp-netconf",
      vizIntro: "切换 5 步动态图解，直观对比：人工体检痛点 → SNMP 轮询与 Trap 告警 → YANG 标准模型树 → NETCONF 事务级回滚 → RESTCONF 云管 JSON 接口！",
      labId: "lab-hcia-7-1-snmp-netconf",
      labIntro: "化身网管架构师！给公司 3 个真实运维场景（状态告警、事务级批量改配置、网页云管 API）选对协议与安全版本，选错会给出大白话排障诊断。",
      quizzes: [
        {
          q: "1. 网管工作站想通过 SNMP 协议定期查询交换机接口流量，同时接收交换机在光纤断开时主动发出的 Trap 告警，这两个动作分别使用什么默认传输层协议和端口？",
          options: [
            "查询走 UDP 161，主动 Trap 告警走 UDP 162",
            "查询走 TCP 22，主动 Trap 告警走 TCP 23",
            "查询走 UDP 5246，主动 Trap 告警走 UDP 5247",
            "查询走 TCP 443，主动 Trap 告警走 TCP 830"
          ],
          answer: 0,
          explain: "SNMP 使用 UDP 传输：`161` 端口负责 NMS 向设备发起查询/请求（GET/SET），`162` 端口负责接收设备主动推送的 Trap 故障告警。TCP 22/23 是 SSH/Telnet，UDP 5246/5247 是 CAPWAP。"
        },
        {
          q: "2. 下面关于 `YANG`、`NETCONF` 与 `RESTCONF` 三者关系的描述，哪一项最准确？",
          options: [
            "YANG 是替代以太网双绞线的新型光纤标准",
            "YANG 定义统一的结构化数据模型图纸，NETCONF 与 RESTCONF 都遵循该图纸分别通过 XML/SSH 和 JSON/HTTPS 读写配置",
            "NETCONF 只能在断开加密的明文 HTTP 80 端口运行",
            "RESTCONF 仅用于给交换机端口提供 PoE 电力"
          ],
          answer: 1,
          explain: "记住铁三角分工：YANG 是标准表单图纸；NETCONF（默认 SSH 830，XML，支持事务回滚）与 RESTCONF（默认 HTTPS 443，JSON，Web 友好）是按图纸传输配置数据的通道。"
        },
        {
          q: "3. 某银行需要向核心区 40 台交换机批量下发同一套新配置，且硬性要求「必须先整批核验，只要有一条语法或冲突出错就自动整包撤回原样，绝不能半截生效」，最适合选用哪种协议？",
          options: [
            "明文传输团体名的 SNMPv2c",
            "基于 UDP 的 DHCP 协议",
            "支持事务校验与自动回滚的 NETCONF（搭配 YANG 模型）",
            "直接用广播 ARP 请求同步配置"
          ],
          answer: 2,
          explain: "NETCONF 原生支持候选配置库（candidate）校验与事务级 Commit/Rollback：整批检查通过才生效，出错可自动整包回滚，非常适合高安全要求的批量变更。"
        },
        {
          q: "4. 公司的软件研发团队想在内部 Web 运维门户里用轻量级 JSON 格式和 `GET / POST / PUT / DELETE` 方法查询和修改网络参数，最契合他们习惯的协议是？",
          options: [
            "Telnet（TCP 23 明文终端）",
            "RESTCONF（HTTPS 443 + JSON）",
            "STP 生成树协议",
            "ICMPv4 Ping 协议"
          ],
          answer: 1,
          explain: "RESTCONF 基于 REST 风格架构，运行在 Web 开发者最熟悉的 HTTPS（443）上，默认支持轻巧易读的 JSON 与标准 HTTP 动词，对接云管和网页后台最省力。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 7-2：Python Paramiko 自动化与新手五步排障法
     * ====================================================================== */
    {
      id: "hcia-7-2-paramiko-troubleshoot",
      order: 7.2,
      code: "7-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 17 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第7章 Python Paramiko 自动化与故障排除",
      title: "让电脑替你半夜批量巡检！—— Python Paramiko 自动化与新手五步排障法",
      subtitle: "告别明文 Telnetlib！看懂 4 行 Paramiko 加密巡检脚本，并学会遇到「上不了网」不瞎重启的五步科学定位套路",
      oneGoal: "一句话目标：理解 HCIA V2.0 用 Python Paramiko（SSH 22）替代 telnetlib 的安全原因，能读懂连接/执行脚本，并严格按「链路 → IP/网关 → 分段 Ping → Tracert → 策略/DNS」排查断网。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>7-1</code>）我们学了大型网管平台常用的 SNMPv3、YANG 与 NETCONF / RESTCONF。但在日常中小园区里，很多时候你只是想<strong>写个十几行的小脚本，凌晨自动登录 50 台设备保存 <code>display version</code> 巡检结果</strong>；而白天同事喊“网断了！”，你又该从哪一步查起才不显得像在碰运气？</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🐍 一、HCIA V2.0 重磅升级：为什么用 Python Paramiko 全面取代 telnetlib？</h2>',
        '  <p>',
        '    早年老教材喜欢教一个叫 <code>telnetlib</code> 的 Python 模块去自动登录交换机。但它在工程上有两个致命硬伤：<br/>',
        '    • <strong>不安全：</strong>Telnet（TCP 23）在网线里传输账号、密码和敲进去的每一条命令都是<strong>明文裸奔</strong>，黑客抓个包就能看光！<br/>',
        '    • <strong>已淘汰：</strong>Python 3.13 起官方已正式把 <code>telnetlib</code> 彻底移除！',
        '  </p>',
        '  <p>',
        '    所以 HCIA-Datacom V2.0 全面升级为 <strong><span class="term" data-term="paramiko">Python Paramiko</span></strong>：底层走的是我们在 <code>5-1</code> 课学过的加密 <strong><span class="term" data-term="ssh">SSH</span>（TCP 22）</strong>！只要把 50 台交换机的 <span class="term" data-term="ip">IP</span> 放进一个列表，写一个 <code>for</code> 循环，电脑就能替你走加密密道几秒钟全部巡检完。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🔐 生活类比：大喇叭喊密码 vs 加密对讲机机器人</div>',
        '    <p><code>telnetlib</code> 就像站在办公区中央拿大喇叭喊：“10.0.0.1 的管理员密码是 Huawei@123！”；<strong>Paramiko + SSH</strong> 则是派出带密码锁的加密对讲机机器人，就算有人蹲在网线旁边偷听，也只能听到一堆乱码！</p>',
        '  </div>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <div class="cli-decode-title">⌨️ 逐行翻译：Python Paramiko 加密登录并巡检华为设备（仅需 5 行核心！）</div>',
        '  <pre class="cli-decode-code">import paramiko',
        'client = paramiko.SSHClient()',
        'client.set_missing_host_key_policy(paramiko.AutoAddPolicy())',
        'client.connect("10.0.0.1", port=22, username="ops", password="***")',
        'stdin, stdout, stderr = client.exec_command("display version")',
        'print(stdout.read().decode())',
        'client.close()</pre>',
        '  <div class="cli-word-list">',
        '    <span class="cli-word-chip"><code>SSHClient()</code> 创建一个加密 SSH 客户端机器人</span>',
        '    <span class="cli-word-chip"><code>AutoAddPolicy()</code> 首次连新设备时自动信任对方公钥指纹（免卡住等输 yes）</span>',
        '    <span class="cli-word-chip"><code>port=22</code> SSH 默认加密端口（千万别写成明文 23！）</span>',
        '    <span class="cli-word-chip"><code>exec_command("...")</code> 远程下发一条巡检命令并拿回输出（多条交互式命令用 <code>invoke_shell()</code>）</span>',
        '    <span class="cli-word-chip"><code>client.close()</code> 干完活礼貌断开连接，别占着设备 VTY 登录名额</span>',
        '  </div>',
        '  <p style="margin:8px 0 0;font-size:12.5px;color:#cbd5e1;">💡 <strong>排障提示：</strong>如果脚本报连接失败，先回华为交换机确认已配好 <code>stelnet server enable</code>、<code>protocol inbound ssh</code> 和对应 AAA 账号（<code>5-1</code> 课）。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🩺 二、零跳跃实战：遇到「上不了网」别瞎重启！新手五步结构化排障法</h2>',
        '  <p>老中医看病讲究望闻问切，网络工程师排障讲究<strong>「从最底层、离自己最近的地方一层一层往外查」</strong>：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>步骤</th><th>查什么（大白话）</th><th>怎么验证 / 常见症状</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>第 1 步</strong></td><td>物理链路（线紧没、灯亮没）</td><td>交换机敲 <code>display interface brief</code>：看 PHY/Protocol 是不是双 <code>up</code>；若显示 <code>administratively down</code> 就进接口敲 <code>undo shutdown</code>！</td></tr>',
        '      <tr><td><strong>第 2 步</strong></td><td>本机 IP、掩码与默认网关</td><td>检查有没有变成 <code>169.254.x.x</code>（说明没连上 <span class="term" data-term="dhcp">DHCP</span>），以及 <span class="term" data-term="gateway">默认网关</span> 和自己是否在同一个网段！</td></tr>',
        '      <tr><td><strong>第 3 步</strong></td><td>分段 <code>ping</code>（由近到远）</td><td>① <code>ping 127.0.0.1</code>（验本机网卡协议栈）→ ② <code>ping 默认网关</code>（验到路由器这段通不通）→ ③ <code>ping 目标 IP</code>。</td></tr>',
        '      <tr><td><strong>第 4 步</strong></td><td><span class="term" data-term="tracert"><code>tracert</code></span> 逐跳定位断点</td><td>如果能 Ping 通网关但 Ping 不通远端服务器，敲 <code>tracert 目标IP</code> 一眼看清数据包停在哪一台中间路由器！</td></tr>',
        '      <tr><td><strong>第 5 步</strong></td><td>查路由、安全策略与 DNS</td><td>若 IP 能通但打不开网页域名，重点查 DNS；若卡在某台路由/出口，再查路由表、<span class="term" data-term="acl">ACL</span> 拦截与 <span class="term" data-term="nat">NAT</span>。</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q1：我能直接 <code>ping</code> 百度失败就立刻去改核心路由器的 OSPF 吗？</div>',
        '    <div class="qa-a"><strong>千万别！</strong> 很多时候只是员工电脑网线松了、口被 <code>shutdown</code> 了、或者网关尾数填错了。不查底层就去动核心路由，不仅白忙活，还容易把本来好好的全楼网络改崩！</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q2：Paramiko 里 <code>exec_command()</code> 和 <code>invoke_shell()</code> 有啥区别？</div>',
        '    <div class="qa-a">执行单条查询命令（如 <code>display version</code>）用 <code>exec_command()</code> 最省事；如果需要像真人敲黑框一样<strong>连续进入多个视图</strong>（比如 <code>system-view</code> → <code>interface ...</code> → <code>commit</code>），就用交互式的 <code>invoke_shell()</code>！</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q3：如果 <code>ping 192.168.10.1</code>（网关）能通，<code>ping 8.8.8.8</code> 也通，但打开 <code>www.baidu.com</code> 失败，最可能是什么坏了？</div>',
        '    <div class="qa-a">说明二层网线、网关、路由和出口 NAT 全都健康！问题八成出在<strong>域名翻译官 DNS</strong> 配置错误或不可达，可以用 <code>nslookup</code> 快速确认。</div>',
        '  </div>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 本课带走 3 句话：</strong><br/>',
        '  1. HCIA V2.0 自动化批量运维请用 <strong><span class="term" data-term="paramiko">Python + Paramiko</span>（SSH 22 加密）</strong>，彻底告别明文且已移除的 <code>telnetlib</code>。<br/>',
        '  2. 排障铁律五步走：<strong>看口灯双 UP → 查 IP/网关 → 分段 Ping（127.0.0.1→网关→目标）→ <span class="term" data-term="tracert">Tracert</span> 找断点 → 查路由/ACL/NAT/DNS</strong>。<br/>',
        '  3. 遇到 <code>administratively down</code> 说明口被手动关了，进接口敲 <code>undo shutdown</code> 就能救活！<br/>',
        '  <em>👉 下节（<code>8-1</code>）预告：单点技能和排障全毕业了！接下来我们把 DHCP、VLAN、Trunk、OSPF、ACL 和 NAT 全部拼进<strong>一栋真实总部大楼的三层架构蓝图</strong>里！</em>',
        '</div>'
      ].join("\n"),
      vizId: "viz-hcia-7-2-paramiko-troubleshoot",
      vizIntro: "切换 5 步动态图解：对比明文 telnetlib 泄密风险与 Paramiko 加密批量巡检，再按顺序走完新手五步排障法！",
      labId: "lab-hcia-7-2-paramiko-troubleshoot",
      labIntro: "双料实战！先补全 Paramiko 脚本的加密库与端口号，再按严格五步顺序修好「PC 192.168.10.25 访 10.1.1.100 超时」的真实故障！",
      quizzes: [
        {
          q: "1. 运维团队想通过 Python 脚本每周定时登录 60 台华为交换机抓取巡检信息，HCIA-Datacom V2.0 推荐用哪个库替代已经淘汰且不安全的 `telnetlib`？",
          options: [
            "继续强行用 `telnetlib` 走 TCP 23 端口传输",
            "使用基于加密 SSH（TCP 22 端口）的 `paramiko` 库",
            "使用只负责分配 IP 地址的 `DHCP` 协议登录设备",
            "使用只负责探测单跳连通性的 `ICMP` 协议执行命令"
          ],
          answer: 1,
          explain: "传统 `telnetlib` 以明文传输账号密码与命令，极易被抓包窃听且 Python 3.13 已正式移除；HCIA V2.0 升级为基于 SSH 加密通道的 `paramiko`。"
        },
        {
          q: "2. 同事报修「打开内网服务器 `10.1.1.100` 超时」。你在华为交换机上敲 `display interface brief` 看到员工网口显示 `Physical: administratively down`，第一步最该做什么？",
          options: [
            "直接修改核心路由器的 OSPF 区域号",
            "马上重装员工电脑的操作系统",
            "进入该接口视图执行 `undo shutdown` 恢复端口 UP",
            "连续 Ping 100 次 `10.1.1.100` 等待链路自动恢复"
          ],
          answer: 2,
          explain: "排障黄金铁律是「先底层后上层」：`administratively down` 表示网口被管理员手动关闭，物理链路根本没通，先 `undo shutdown` 让接口变 UP 再往下查。"
        },
        {
          q: "3. 员工能成功 `ping` 通默认网关 `192.168.10.1`，但 `ping` 远端服务器 `10.1.1.100` 失败。想快速查出数据包究竟断在哪一台中间路由器，最趁手的命令是？",
          options: [
            "`tracert 10.1.1.100`",
            "`display clock`",
            "`save`",
            "`ipconfig /release`"
          ],
          answer: 0,
          explain: "`ping` 只能告诉你通或不通，而 `tracert` 可以逐跳打印沿途经过的路由器 IP 与耗时，精准揪出断点。"
        },
        {
          q: "4. 员工电脑可以正常 `ping` 通 `8.8.8.8`，但在浏览器输入 `www.baidu.com` 却提示无法访问网页，最应该优先排查哪一项？",
          options: [
            "电脑网线是否没插紧",
            "二层交换机的 STP 根桥优先级",
            "DNS 域名解析配置是否错误或不可达",
            "笔记本电脑的屏幕亮度"
          ],
          answer: 2,
          explain: "能 Ping 通公网 IP `8.8.8.8` 说明物理链路、网关、路由和出口 NAT 全都正常；输入域名打不开网页，最常见原因就是 DNS 无法把域名翻译成 IP。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 8-1：园区网经典三层架构全串联
     * ====================================================================== */
    {
      id: "hcia-8-1-campus-3tier",
      order: 8.1,
      code: "8-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第8章 园区典型组网",
      title: "一栋总部大楼的标准组网蓝图 —— 接入、汇聚、核心三层架构全串联",
      subtitle: "把前面 21 节课学过的 VLAN、Trunk、DHCP、OSPF、ACL 和 NAT 一次拼成真实写字楼网络，看懂数据包四站接力出公网",
      oneGoal: "一句话目标：分清园区网「接入 / 汇聚 / 核心」三层各自该干什么活、绝不乱塞功能，并能从头到尾追踪新员工打开外部网页的四站接力旅程。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>到 <code>7-2</code> 为止，我们已经把单个积木（<span class="term" data-term="vlan">VLAN</span>、<span class="term" data-term="trunk">Trunk</span>、<span class="term" data-term="stp">STP</span>、<span class="term" data-term="dhcp">DHCP</span>、<span class="term" data-term="ospf">OSPF</span>、<span class="term" data-term="acl">ACL</span>、<span class="term" data-term="nat">NAT</span>、排障）全学齐了。可是真正给一栋 10 层总部大楼布网时，<strong>哪些功能该放在哪一台交换机上？为什么不把所有员工电脑全插在一台超大核心交换机上？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏢 一、经典园区网三层架构：各司其职才不会挤成一锅粥</h2>',
        '  <p>中大型企业办公楼最经典的设计叫做 <span class="term" data-term="campus-three-tier">园区网三层架构</span>，就像一座大城市的交通分工：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>层级</th><th>摆放在哪里</th><th>核心职责（该放什么）</th><th>避坑禁忌（别乱放什么）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>接入层<br/>(Access)</strong></td><td>每层楼弱电间</td><td>密密麻麻接员工 PC、打印机、<span class="term" data-term="poe">PoE</span> 无线 AP；划部门 VLAN（Access 口）</td><td>别在这里堆复杂三层路由与出口 NAT</td></tr>',
        '      <tr><td><strong>汇聚层<br/>(Aggregation)</strong></td><td>每几层/每栋楼</td><td>用 <span class="term" data-term="trunk">Trunk</span> 汇总接入交换机；做各部门 <strong>VLANIF 网关</strong>、集中 <span class="term" data-term="acl">ACL</span> 策略与冗余</td><td>别把所有办公桌网线直接甩到这层</td></tr>',
        '      <tr><td><strong>核心层<br/>(Core)</strong></td><td>总部中心机房</td><td>超高带宽、<strong>极速无阻塞转发</strong>；连接各汇聚层、数据中心与出口路由器/防火墙</td><td><strong>尽量别塞繁琐 ACL 策略</strong>，避免拖慢整栋楼！</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🛣️ 生活类比：小区支路 → 主干道岗亭 → 全程高架快速路</div>',
        '    <p><strong>接入层</strong>是家门口的小区支路（接住每户电脑）；<strong>汇聚层</strong>是带交警岗亭的区域主干道（管网关、管谁能进财务区）；<strong>核心层</strong>则是全程无红绿灯的跨城高架（专管极速通行，如果往高架上硬装十个安检口，整座城都会堵死）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔁 二、零跳跃串联：新员工插网线打开百度首页的「四站接力」</h2>',
        '  <p>把你学过的知识全连成一条活生生的转发流水线：</p>',
        '  <p>',
        '    <strong>第 1 站 · 自动领号（<span class="term" data-term="dhcp">DHCP</span>）：</strong>新笔记本刚插上接入交换机，通过 DORA 四步广播领到自己的 <span class="term" data-term="ip">IP 地址</span>、<span class="term" data-term="subnet-mask">子网掩码</span> 与 <span class="term" data-term="gateway">默认网关</span>。<br/>',
        '    <strong>第 2 站 · 进部门与找大门（<span class="term" data-term="vlan">VLAN</span> / <span class="term" data-term="trunk">Trunk</span> / 网关）：</strong>数据帧被接入层 Access 口贴上部门 VLAN 标签，经 Trunk 干道送到汇聚层 <strong>VLANIF 网关</strong>；网关拆掉旧 <span class="term" data-term="mac">MAC</span> 信封、换上新 MAC 准备跨网段前进（内层 IP 锁死终点不变！）。<br/>',
        '    <strong>第 3 站 · 园区内动态认路（<span class="term" data-term="ospf">OSPF</span>）：</strong>汇聚层与核心层之间早已靠 OSPF 自动建群算好最快路，把包飞速送到园区总出口路由器。<br/>',
        '    <strong>第 4 站 · 安检与换总机号出网（<span class="term" data-term="acl">ACL</span> / <span class="term" data-term="nat">NAT</span>）：</strong>出口路由器先按 ACL 核查“允许上网”，再用 NAT（Easy IP）把私网 <code>192.168.x.x</code> 换成公司合法公网 IP，正式冲向互联网！',
        '  </p>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <div class="cli-decode-title">⌨️ 逐词翻译：园区三层交付验收「四连查」黄金命令</div>',
        '  <pre class="cli-decode-code">&lt;ACC-1F&gt; display vlan',
        '&lt;AGG-1&gt; display ip interface brief',
        '&lt;CORE&gt; display ospf peer brief',
        '&lt;EDGE-R1&gt; display nat session all</pre>',
        '  <div class="cli-word-list">',
        '    <span class="cli-word-chip"><code>display vlan</code> 在接入层核对各办公口是不是挂对了部门 VLAN</span>',
        '    <span class="cli-word-chip"><code>display ip interface brief</code> 在汇聚层确认所有 VLANIF 网关是不是双 up</span>',
        '    <span class="cli-word-chip"><code>display ospf peer brief</code> 在核心层确认和各汇聚的 OSPF 邻居全到达 Full</span>',
        '    <span class="cli-word-chip"><code>display nat session all</code> 在出口路由器亲眼看到私网 IP 正在被翻译成公网 IP 上网</span>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q1：我们公司只有 30 个人，也要硬凑「接入-汇聚-核心」三层吗？</div>',
        '    <div class="qa-a"><strong>不用！</strong> 小微企业完全可以简化为<strong>「核心+汇聚合并」的两层架构</strong>，甚至一台路由器加两台交换机搞定；三层架构主要面向几百上千人的中大型总部大楼与校园网。</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q2：为什么数据包从接入走到出口，内层 IP 一直不变而外层 MAC 每过三层设备就换一次？</div>',
        '    <div class="qa-a">回忆 <code>1-4</code> 课的快递信封比喻：<strong>IP 地址是最终收件人（百度服务器）</strong>，全程不变；<strong>MAC 地址是下一站中转司机的名字</strong>，每穿过一台三层网关/路由器就必须撕掉旧信封换上新的！</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q3：如果整栋楼员工都能访问公司内网财务系统，唯独打不开百度外网，先去查哪一站？</div>',
        '    <div class="qa-a">说明接入层 VLAN、汇聚层网关和核心 OSPF 内部全通！问题大概率在<strong>第 4 站（园区总出口路由器）</strong>：缺省路由 <code>0.0.0.0/0</code>、出口 <strong>ACL</strong> 策略或 <strong>NAT Easy IP</strong> 出网转换。</div>',
        '  </div>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 本课带走 3 句话：</strong><br/>',
        '  1. <span class="term" data-term="campus-three-tier">园区三层架构</span>铁律：<strong>接入管终端与 VLAN、汇聚管 VLANIF 网关与 ACL、核心管超高速转发</strong>。<br/>',
        '  2. 员工上网四站接力：<strong>DHCP 领号 → VLAN/Trunk 找网关 → OSPF 园区选路 → ACL 安检 + NAT 出公网</strong>。<br/>',
        '  3. 验收四连查：接入看 <code>display vlan</code>、汇聚看网关、核心看 OSPF 邻居 <code>Full</code>、出口看 <code>nat session</code>。<br/>',
        '  <em>👉 下节（<code>8-2</code>，HCIA 收官课！）预告：办公大楼用三层架构很棒，可为什么现代云机房、大数据和 AI 算力中心却抛弃了它，改用 <strong>Spine-Leaf 脊叶架构</strong>？</em>',
        '</div>'
      ].join("\n"),
      vizId: "viz-hcia-8-1-campus-3tier",
      vizIntro: "跟着 5 步动态图解，逐层点亮园区接入/汇聚/核心与出口，再亲眼追踪员工上网数据包完成四站接力！",
      labId: "lab-hcia-8-1-campus-3tier",
      labIntro: "当一回园区网架构师！把 6 个核心功能组件摆放到接入层、汇聚层、核心层与出口路由器的正确位置，摆对后发射数据包验证四站全绿贯通！",
      quizzes: [
        {
          q: "1. 在经典的「接入 → 汇聚 → 核心」三层企业园区网中，最适合部署「各部门 VLANIF 默认网关与日常访问控制 ACL 策略」的是哪一层？",
          options: [
            "接入层下端的员工办公电脑网卡上",
            "汇聚层（Aggregation）",
            "核心层最外侧的光纤配线架里",
            "只能部署在运营商的跨省传输网中"
          ],
          answer: 1,
          explain: "三层分工讲究各司其职：接入层负责密集接入终端与 PoE AP；汇聚层汇总楼层流量并集中做部门 VLANIF 网关与 ACL/冗余策略；核心层只专注极速转发。"
        },
        {
          q: "2. 为什么园区架构设计原则强调「核心层（Core）尽量不要堆积复杂的 ACL 过滤策略和终端接入」？",
          options: [
            "因为核心交换机不支持任何网线或光纤",
            "因为核心层承载全楼汇聚上来的海量高速流量，保持轻量极速转发才能避免拖慢整栋楼网络",
            "因为核心层只负责给终端分配 DHCP 地址，不参与数据转发",
            "因为核心层没有电源接口"
          ],
          answer: 1,
          explain: "核心层好比全程无红绿灯的跨城高架快速路，若在这里塞满繁琐安检和海量终端，会消耗宝贵性能并放大故障爆炸半径。"
        },
        {
          q: "3. 一台新入职员工的电脑插上网线后成功打开了外部公网网页，下面哪个端到端接力顺序是完全正确的？",
          options: [
            "`NAT 转公网` → `DHCP 领 IP` → `ACL 安检` → `OSPF 找路`",
            "`OSPF 找路` → `DHCP 领 IP` → `VLAN 出门` → `NAT 转公网`",
            "`DHCP 领 IP/网关` → `VLAN/Trunk 到汇聚网关` → `OSPF 园区选路` → `出口 ACL 放行 + NAT 换公网 IP`",
            "`ACL 放行` → `STP 阻塞端口` → `DHCP 领 IP` → `拆掉网关`"
          ],
          answer: 2,
          explain: "完整闭环顺序是：① DHCP 领号 → ② 带 VLAN 标签过 Trunk 到汇聚网关 → ③ OSPF 园区内选最优路 → ④ 出口 ACL 放行 + NAT 换合法公网 IP。"
        },
        {
          q: "4. 某栋办公楼员工互相访问内网文件服务器完全正常，但全员都无法打开外部互联网网页，应该最先在哪个位置排查故障？",
          options: [
            "把所有员工电脑的网线全部拔掉重插",
            "接入层交换机的 PoE 供电开关",
            "园区总出口路由器的缺省路由、ACL 放行规则与 NAT 出网转换",
            "员工会议室无线 AP 的 Wi-Fi 名称"
          ],
          answer: 2,
          explain: "内网互访正常说明接入 VLAN、汇聚网关与内部路由都通；全员唯独不能出外网，首要排查点就是园区出口路由器的缺省路由、ACL 和 NAT 会话。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 8-2：数据中心基础与 Spine-Leaf 脊叶架构（V2.0 新增 · HCIA 收官课）
     * ====================================================================== */
    {
      id: "hcia-8-2-dc-spine-leaf",
      order: 8.2,
      code: "8-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第8章 数据中心网络基础（新增重点）",
      title: "云机房为啥不用传统三层？—— 数据中心基础与 Spine-Leaf 脊叶架构（V2.0 新增）",
      subtitle: "南北向 vs 东西向流量一图看穿！掌握现代云机房「两脊四叶全互联 + ECMP 全线满载 + 水平秒扩容」的黄金架构（HCIA 收官课）",
      oneGoal: "一句话目标：分清南北向与东西向流量，牢记 Spine-Leaf 脊叶全互联 3 条铁律，理解 ECMP 为何让所有链路同时满载无阻塞，并会按正确方法扩容。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>8-1</code>）我们搭好了一栋非常标准的写字楼园区网——接入、汇聚、核心三层各司其职。可到了云计算、大数据和 AI 训练机房里，<strong>为什么工程师却宁愿抛弃经典三层树形架构，改用全新的「Spine-Leaf 脊叶两层拓扑」？</strong>这是 HCIA-Datacom V2.0 全新加入的核心考点！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 一、先分清流量方向：南北向 vs 东西向</h2>',
        '  <p>',
        '    • <strong><span class="term" data-term="east-west-traffic">南北向流量</span>（上下进出）：</strong>办公楼员工刷外网、手机用户从互联网访问公司网站。就像<strong>顾客从商场大门进出买单</strong>。<br/>',
        '    • <strong><span class="term" data-term="east-west-traffic">东西向流量</span>（横向互访）：</strong>云机房里几千台服务器之间疯狂互传数据库副本、调用微服务、同步 AI 模型参数！在现代数据中心里，<strong>东西向流量往往占总流量的 70% 以上</strong>！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍳 生活类比：为什么后厨不能只修一条窄走廊？</div>',
        '    <p>南北向是“顾客进出店门”；东西向是“配菜员、炒菜师傅、传菜员之间疯狂端盘子交接”。如果机房继续沿用传统三层树形架构，会有两大硬伤：① 跨机柜服务器互访要一路爬到顶层核心再绕下来，<strong>跳数多、延迟抖动大</strong>；② 二层为了防环得开 <span class="term" data-term="stp">STP</span>，<strong>白白锁死一半昂贵的备份光纤</strong>！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>☁️ 二、Spine-Leaf 脊叶架构：3 条黄金连线铁律与 ECMP</h2>',
        '  <p>于是云数据中心换上了扁平两层的 <strong><span class="term" data-term="spine-leaf">Spine-Leaf（脊叶）架构</span></strong>：</p>',
        '  <p>',
        '    • <strong>Leaf（叶交换机）：</strong>放在每个服务器机柜顶部（ToR），直接插服务器。<br/>',
        '    • <strong>Spine（脊交换机）：</strong>数据中心高速转发中枢，只连 Leaf，<strong>绝不直接插服务器</strong>。<br/>',
        '    • <strong>全互联黄金铁律：</strong><strong>每一台 Leaf 必须同时直连每一台 Spine</strong>；Leaf 之间不直接手拉手、Spine 之间也不直接互联！<br/>',
        '    • <strong>配合 <span class="term" data-term="ecmp">ECMP（等价多路径）</span>：</strong>上层全跑三层路由，所有 <code>Leaf → Spine</code> 链路<strong>同时满载并行干活</strong>（彻底告别 STP 阻塞浪费！），任意两台跨机柜服务器永远走固定 1 跳 Spine：<code>Leaf → Spine → Leaf</code>，延迟又低又确定！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比维度</th><th>传统园区三层架构</th><th>云数据中心 <span class="term" data-term="spine-leaf">Spine-Leaf</span> 架构</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>主流流量</strong></td><td>南北向为主（员工上网 / 进出机房）</td><td>东西向为主（服务器横向互访 70%+）</td></tr>',
        '      <tr><td><strong>拓扑跳数</strong></td><td>三层树形，跨区绕行延迟波动</td><td>两层扁平，跨叶固定 <code>Leaf → Spine → Leaf</code></td></tr>',
        '      <tr><td><strong>链路利用率</strong></td><td>常靠 STP/MSTP 锁掉部分备线</td><td>三层 <span class="term" data-term="ecmp">ECMP</span> 全线并行转发，零闲置</td></tr>',
        '      <tr><td><strong>水平扩容</strong></td><td>易牵动汇聚/核心全局调整</td><td>缺服务器口加 <strong>Leaf</strong>（连满所有 Spine）；缺总带宽加 <strong>Spine</strong>（连满所有 Leaf）</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <div class="cli-decode-title">⌨️ 逐词翻译：核对脊叶拓扑连线与 ECMP 等价多路径</div>',
        '  <pre class="cli-decode-code">&lt;Leaf-1&gt; display lldp neighbor brief',
        'Local Intf      Neighbor Dev    Neighbor Intf',
        '100GE1/0/1      Spine-1         100GE1/0/1',
        '100GE1/0/2      Spine-2         100GE1/0/1',
        '&lt;Leaf-1&gt; display ip routing-table 10.20.4.0',
        'Destination/Mask   Proto  Pre  Cost  NextHop       Interface',
        '10.20.4.0/24       OSPF   10   2     10.0.1.1      100GE1/0/1',
        '                                     10.0.2.1      100GE1/0/2</pre>',
        '  <div class="cli-word-list">',
        '    <span class="cli-word-chip"><code>display lldp neighbor brief</code> 一眼看清这台 Leaf 是不是连满了每一台 Spine</span>',
        '    <span class="cli-word-chip"><code>100GE1/0/1</code> 数据中心常见 100G 超高速光纤接口</span>',
        '    <span class="cli-word-chip">两条 <code>NextHop</code> Cost 相同 → 触发 <strong>ECMP 等价多路径</strong>同时并行跑流量！</span>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q1：两脊四叶（2 台 Spine + 4 台 Leaf）标准全互联，一共要插几根主干光纤？</div>',
        '    <div class="qa-a">算术超简单：<strong>Spine 数量 × Leaf 数量 = 2 × 4 = 8 根</strong>！每台 Leaf 都各出 2 根分别接向 Spine-1 和 Spine-2，一条都不多一条都不少。</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q2：如果 Spine-1 突然断电炸了，机房会断网吗？</div>',
        '    <div class="qa-a"><strong>不会断！</strong> 因为每一台 Leaf 都同时连着 Spine-2，路由协议和 ECMP 会立刻把原本分给 Spine-1 的流量切到 Spine-2，业务照常运行（只是总带宽暂时降为一半）。</div>',
        '  </div>',
        '  <div class="qa-item">',
        '    <div class="qa-q">Q3：机房明天要新加 2 个机柜（40 台服务器），能不能图省事把新 Leaf 串联在旧 Leaf 下面？</div>',
        '    <div class="qa-a"><strong>绝对不行！</strong> Leaf 之间严禁串联，否则又变回高延迟的树形架构！正确做法是<strong>新增 Leaf 接入新服务器，再把每台新 Leaf 分别上联连满所有现有 Spine</strong>。</div>',
        '  </div>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 本课带走 3 句话：</strong><br/>',
        '  1. 云数据中心超过 70% 是服务器横向互访的 <strong><span class="term" data-term="east-west-traffic">东西向流量</span></strong>，需要低延迟扁平无阻塞网络。<br/>',
        '  2. <strong><span class="term" data-term="spine-leaf">Spine-Leaf</span> 铁律</strong>：Leaf 接服务器、Spine 只连 Leaf、每台 Leaf 全互联每台 Spine、搭配 <strong><span class="term" data-term="ecmp">ECMP</span></strong> 让全部链路并行满载（跨叶固定 1 跳 Spine）。<br/>',
        '  3. 扩容口诀：<strong>缺服务器口加 Leaf（连满全部 Spine），缺总带宽加 Spine（连满全部 Leaf）</strong>！<br/>',
        '  <em>🎉 <strong>恭喜大通关！你已拿下阶段 0（4 课）+ HCIA-Datacom V2.0（23 课）全部零基础保姆微课！</strong>下一步即将踏入 <strong>阶段二 · HCIP-Datacom Core V1.0</strong>，拆解半人高框式核心硬件与多区域 OSPF 全家桶！</em>',
        '</div>'
      ].join("\n"),
      vizId: "viz-hcia-8-2-dc-spine-leaf",
      vizIntro: "切换 5 步动态图解：南北/东西向流量对比 → 传统三层绕行痛点 → 2 脊 4 叶全互联拓扑 → ECMP 固定 1 跳并行转发 → 单 Spine 故障秒切与水平扩容！",
      labId: "lab-hcia-8-2-dc-spine-leaf",
      labIntro: "亲手搭建两脊四叶（2 Spine × 4 Leaf）云机房！完成全互联连线、把 STP 切为三层 ECMP、验证跨叶 1 跳 Spine 并通过单 Spine 断电与扩容测试！",
      quizzes: [
        {
          q: "1. 在现代云数据中心里，服务器集群之间进行数据库同步、微服务互相调用和 AI 模型参数交换，这类横向流量称为什么？",
          options: [
            "南北向流量",
            "东西向流量",
            "广播域泛洪流量",
            "Console 串口管理流量"
          ],
          answer: 1,
          explain: "外部用户访问机房或员工上外网是纵向的「南北向流量」；机房内部服务器之间的横向高频互访叫做「东西向流量」，在云时代往往占总流量的 70% 以上。"
        },
        {
          q: "2. 相比传统三层树形架构，现代云数据中心采用 `Spine-Leaf` 脊叶两层全互联架构搭配 `ECMP` 的核心优势是什么？",
          options: [
            "不再需要插入任何光纤或网线",
            "彻底消除 STP 阻塞浪费，所有上联链路并行负载分担，且任意跨机柜服务器固定经过 1 跳 Spine 实现低延迟确定转发",
            "把所有服务器都强行限制在 10Mbps 速率下省电",
            "专门用于替代员工家里的家用无线路由器"
          ],
          answer: 1,
          explain: "Spine-Leaf 每台 Leaf 全互联每台 Spine，配合三层 ECMP 让所有链路同时满载干活，跨叶通信固定走 `Leaf → Spine → Leaf`，延迟低且完全可预测。"
        },
        {
          q: "3. 某标准 `Spine-Leaf` 数据中心当前有 2 台 Spine 和 4 台 Leaf。当机房需要新增 2 个服务器机柜（增加 Leaf-5 和 Leaf-6）时，最规范的连线方式是？",
          options: [
            "把新服务器直接插在现有 Spine-1 和 Spine-2 上",
            "把 Leaf-5 和 Leaf-6 手拉手串接在 Leaf-4 下面",
            "将 Leaf-5 和 Leaf-6 分别上联连接到全部现有 Spine（Spine-1 与 Spine-2），保持全互联",
            "拆除 Spine-2 腾出机柜空间"
          ],
          answer: 2,
          explain: "Spine-Leaf 严禁服务器直插 Spine，也严禁 Leaf 之间串联；新增 Leaf 时必须将其分别上联连满所有现有 Spine，保证任意两叶仍只隔 1 跳 Spine。"
        },
        {
          q: "4. 在一个拥有 3 台 Spine 和 6 台 Leaf 的标准全互联 `Spine-Leaf` 网络中，Spine 与 Leaf 之间一共需要多少条互联链路（假设每对节点间 1 条线）？",
          options: [
            "9 条",
            "18 条",
            "12 条",
            "3 条"
          ],
          answer: 1,
          explain: "标准全互联的链路数量公式非常简单：`Spine 数量 × Leaf 数量 = 3 × 6 = 18` 条。"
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
