/* ==========================================================================
 * 数通小白成长营 · HCIA Batch C (M7 网络自动化与排障 + M8 园区三层与数据中心脊叶)
 * 对应课程：order 8 (hcia-ops), order 9 (hcia-campus-dc)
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
      analogy: "就像全国统一的「空白标准登记表模板」——上面画死第一格填姓名、第二格填手机号（必须是 11 位数字）、第三格选部门；NETCONF（寄纸质表）和 RESTCONF（发电子表）都照着这张模板填，彻底告别乱写小作文。"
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
    }
  ];

  var LESSONS = [
    {
      id: "hcia-ops",
      order: 8,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 18 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第7章 网络管理、自动化运维与故障排除",
      title: "别再一台台手敲命令了！从 SNMP / NETCONF 到 Python Paramiko 自动化与排障套路",
      subtitle: "看懂现代网管怎么用「结构化模型 + 加密脚本」管好上百台设备，并学会新手遇断网不慌的三步排障法",
      oneGoal: "一句话目标：分清 SNMP 与 NETCONF/RESTCONF+YANG 的分工，知道为什么 V2.0 用 Paramiko 取代明文 Telnetlib，并养成「链路 → IP/网关 → Ping/Tracert」的科学排障习惯。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>📡 一、设备一多就手忙脚乱：从「人工查表」到 SNMP 与 NETCONF / YANG</h2>',
        '  <p>',
        '    家里只有一台路由器时，坏了重启一下就行；可一家公司有 80 台 <span class="term" data-term="switch">交换机</span>、10 台 <span class="term" data-term="router">路由器</span>，难道运维工程师每天搬着小板凳挨个插线看 CPU 温度、看哪个口断了吗？当然不行！于是网络世界先有了经典的监控协议——<span class="term" data-term="snmp">SNMP（简单网络管理协议）</span>。',
        '  </p>',
        '  <p>',
        '    <span class="term" data-term="snmp">SNMP</span> 非常擅长「读状态、收告警」：网管大屏每隔几分钟查一下设备的数字指标编号（OID），端口掉线时设备也会主动发 Trap 报警。但它有个老毛病——结构太古早、用数字串找指标极其拗口，想让它安全批量下发复杂的 <span class="term" data-term="vlan">VLAN</span> 或 <span class="term" data-term="ospf">OSPF</span> 配置就很吃力。',
        '  </p>',
        '  <p>',
        '    所以现代数通网络（也是 HCIA V2.0 重点强调的趋势）引入了「<strong>模型图纸 + 现代接口</strong>」黄金组合：先用 <span class="term" data-term="yang">YANG 数据模型</span> 画好统一的标准登记表，再通过 <span class="term" data-term="netconf">NETCONF</span>（走加密 SSH，用 XML 传配置，支持事务回滚）或 <span class="term" data-term="restconf">RESTCONF</span>（走 HTTPS，用 JSON 传配置，对网页/云平台开发最友好）去读写设备！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏥 生活类比：老式体检卡 vs 电子化标准病历系统</div>',
        '    <p><strong>SNMP</strong> 就像护士拿纸质体温表定时巡房抄数字 + 床头按铃报警（看状态很顺手）；<strong>YANG 模型</strong>是全国医院统一的「电子表单字段标准」；<strong>NETCONF / RESTCONF</strong> 则是医生在电脑上一键批量开出电子处方——格式规范、不怕听岔，而且开错一项还能整单自动撤回！</p>',
        '  </div>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>运维协议</th>',
        '        <th>主要擅长什么</th>',
        '        <th>数据格式与通道</th>',
        '        <th>小白记住它的关键词</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><span class="term" data-term="snmp">SNMP</span></td>',
        '        <td>监控体检指标（CPU/流量/告警）</td>',
        '        <td>OID 数字编号 / UDP 161、162</td>',
        '        <td>传统「查表 + 响铃报警」</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="netconf">NETCONF</span></td>',
        '        <td>批量安全配置下发与自动回滚</td>',
        '        <td>XML（遵循 <span class="term" data-term="yang">YANG</span>）/ SSH 830</td>',
        '        <td>加密通道 + 事务级「防配崩」</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="restconf">RESTCONF</span></td>',
        '        <td>对接网页管理平台 / 云管 API</td>',
        '        <td>JSON 或 XML（遵循 <span class="term" data-term="yang">YANG</span>）/ HTTPS 443</td>',
        '        <td>Web 开发者最爱的轻量接口</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🐍 二、HCIA V2.0 重磅更新：Python + Paramiko 取代明文 Telnetlib！</h2>',
        '  <p>',
        '    如果设备比较老、或者你只是想快速巡检 50 台华为 YunShan OS 交换机的版本和接口状态，怎么自动化？老版教材里常教一个叫 <code>telnetlib</code> 的 Python 库——但 Telnet 在网线里传输账号密码是<strong>明文裸奔</strong>的，黑客只要在旁边抓个包就能把密码看个精光，而且新版 Python（3.13+）已正式移除它！',
        '  </p>',
        '  <p>',
        '    因此 HCIA-Datacom V2.0 全面升级为 <strong><span class="term" data-term="paramiko">Python + Paramiko</span></strong>：它底层走的是加密的 <strong>SSH 协议（TCP 端口 22）</strong>，密码和敲进去的每一条命令在网线上都被严密加密。你只需要把 50 台设备的 <span class="term" data-term="ip">IP 地址</span> 放进列表，写一个十几行的 <code>for</code> 循环，一杯咖啡的时间就能自动登录、跑完 <code>display version</code> 与 <code>display interface brief</code>、并把巡检报表存成文本文件。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🔐 为什么必须从 Telnet 换到 SSH / Paramiko？</div>',
        '    <p>Telnet 就像在人来人往的办公室里拿大喇叭喊「管理员密码是 Huawei@123！」；<strong>SSH + Paramiko</strong> 则是用加密对讲机给 50 台设备派发任务——旁人就算偷听网线信号，听到的也全是乱码！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🩺 三、遇到「上不了网」别再瞎重启！新手三步结构化排障法</h2>',
        '  <p>',
        '    刚入门最怕听到同事喊「网断了！」。没有套路的人只会拔插头、重启路由器碰运气；懂工程套路的工程师就像老中医看病，永远<strong>从最底层、离自己最近的地方一层层往外查</strong>：',
        '  </p>',
        '  <p>',
        '    <strong>第一步 · 查物理链路（灯亮不亮、口起没起）：</strong>先看网线插紧没、网卡指示灯闪不闪，在华为设备上敲 <code>display interface brief</code> 检查端口的 Physical（物理）与 Protocol（协议）是不是双 <code>up</code>。如果显示 <code>administratively down</code>，说明端口被手动关停了，进接口敲 <code>undo shutdown</code> 就醒了！<br/>',
        '    <strong>第二步 · 查本机 IP 与默认网关：</strong>网线通了再看门牌号。是不是领到了 <code>169.254.x.x</code>（没找到 <span class="term" data-term="dhcp">DHCP</span> 服务器）？<span class="term" data-term="subnet-mask">子网掩码</span> 和 <span class="term" data-term="gateway">默认网关</span> 是不是跟自己不在一个网段？<br/>',
        '    <strong>第三步 · 分段 Ping + Tracert 逐跳定位：</strong>① 先 <code>ping 127.0.0.1</code>（验自己系统网卡协议栈）；② 再 <code>ping 默认网关</code>（验自己到路由器大门这段通不通）；③ 最后用 <code>ping 目标IP</code> 和 <span class="term" data-term="tracert">tracert 目标IP</span> 沿途追查到底卡在了哪一台路由器！',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>日常监控看状态用 <span class="term" data-term="snmp">SNMP</span>，模型化自动配置用 <strong><span class="term" data-term="yang">YANG</span> + <span class="term" data-term="netconf">NETCONF</span> / <span class="term" data-term="restconf">RESTCONF</span></strong>，加密批量跑命令用 <strong><span class="term" data-term="paramiko">Python Paramiko</span></strong>（彻底告别明文 Telnetlib）；遇故障永远照着「<strong>先看口灯 UP → 再查 IP/网关 → 后分段 Ping / <span class="term" data-term="tracert">Tracert</span></strong>」三步走！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-netconf-paramiko",
      vizIntro: "切换下方四个标签，直观对比：传统 SNMP 查数字指标、YANG 统一数据模型图纸、NETCONF/RESTCONF 结构化自动下发，以及 HCIA V2.0 新推的 Python Paramiko 加密批量运维。",
      labId: "lab-ops-troubleshoot",
      labIntro: "员工 PC 突然喊「上不了网」！别急着重启设备，按真实工程师的三步排障顺序：查端口 UP → 查 IP/网关并用 Ping/Tracert 逐跳验证 → 选对安全自动化工具完成 50 台设备批量巡检。",
      quizzes: [
        {
          q: "1. 运维团队想通过 Python 脚本每周定时登录 60 台华为交换机批量抓取巡检信息，HCIA-Datacom V2.0 推荐用哪个库替代已经淘汰且不安全的 `telnetlib`？",
          options: [
            "继续强行用 `telnetlib` 走 TCP 23 端口传输明文密码",
            "使用基于加密 SSH（TCP 22 端口）的 `paramiko` 库",
            "使用只负责分配 IP 地址的 `DHCP` 协议登录设备",
            "让工程师每周抱着笔记本逐台插 `Console` 线手抄"
          ],
          answer: 1,
          explain: "传统 Telnet (`telnetlib`) 以明文传输账号密码与命令，极易被抓包窃听且新版 Python 已移除该库；HCIA V2.0 明确升级为基于 SSH 加密通道的 `paramiko` 来安全完成批量 CLI 运维。"
        },
        {
          q: "2. 下面关于 `SNMP`、`YANG`、`NETCONF`、`RESTCONF` 的分工配合，哪一种说法最准确？",
          options: [
            "`YANG` 负责把网线信号变成 Wi-Fi 信号",
            "`SNMP` 擅长下发复杂事务回滚配置，而 `NETCONF` 只能看 CPU 温度",
            "`YANG` 定义统一的数据模型图纸；`NETCONF`（XML/SSH）和 `RESTCONF`（JSON/HTTPS）按这份图纸自动读写设备配置，传统 `SNMP` 则偏重状态监控与告警",
            "`RESTCONF` 只能在断网情况下通过串口线使用"
          ],
          answer: 2,
          explain: "记住铁三角分工：`YANG` 是「标准表单图纸」，`NETCONF`（走 SSH 830、传 XML、支持事务回滚）与 `RESTCONF`（走 HTTPS 443、传 JSON、Web 友好）是按图纸读写配置的传输协议；`SNMP` 则继续胜任状态监控与 Trap 告警。"
        },
        {
          q: "3. 同事报修「打开公司内网服务器 `10.1.1.100` 超时」。你在华为交换机上敲 `display interface brief` 看到员工网口显示 `Physical: administratively down`，第一步最该做什么？",
          options: [
            "直接修改公司核心路由器的 OSPF 区域号",
            "马上重装员工电脑的操作系统",
            "检查该网口为什么被手动关闭，进入接口视图执行 `undo shutdown` 恢复端口 UP",
            "连续 Ping 100 次 `10.1.1.100` 看看能不能把它唤醒"
          ],
          answer: 2,
          explain: "排障黄金铁律是「先底层后上层」：`administratively down` 代表端口被管理员手工关闭了，物理链路根本没起来，此时改路由或疯狂 Ping 都是白忙活，先用 `undo shutdown` 让接口变 UP 再往下查！"
        },
        {
          q: "4. 员工能成功 `ping` 通自己的默认网关 `192.168.10.1`，但 `ping` 远端服务器 `10.1.1.100` 失败。想快速查出数据包究竟断在哪一台中间路由器，最趁手的命令是？",
          options: [
            "`tracert 10.1.1.100`（逐跳追踪路径，看具体停在哪一跳）",
            "`display clock`（查看设备当前系统时间）",
            "`save`（保存当前配置到闪存）",
            "`ipconfig /release`（立刻释放自己的 IP 地址）"
          ],
          answer: 0,
          explain: "`ping` 只能回答「通/不通」，而 `tracert` 可以逐跳打印经过的每一台路由器 IP 和延迟，精准定位数据包具体在哪个中转站点失踪。"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcia-campus-dc",
      order: 9,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第8章 数据中心网络基础与园区典型组网",
      title: "把零散积木拼成大楼与云机房：园区三层架构、Spine-Leaf 脊叶拓扑与全流程大串联",
      subtitle: "从一栋写字楼的「接入-汇聚-核心」到云数据中心的「脊叶无阻塞」，一次串通整套 HCIA 知识闭环",
      oneGoal: "一句话目标：分清园区网三层架构每一层该干什么活，看懂 V2.0 新增数据中心 Spine-Leaf 脊叶拓扑为什么不怕东西向流量爆炸，并亲手串起员工打开网页的完整数据包旅程。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🏢 一、一栋企业总部大楼怎么布网？经典「接入 → 汇聚 → 核心」三层架构</h2>',
        '  <p>',
        '    前面几课我们学了 <span class="term" data-term="vlan">VLAN</span>、<span class="term" data-term="stp">STP</span>、<span class="term" data-term="ospf">OSPF</span>、<span class="term" data-term="acl">ACL</span> 和 <span class="term" data-term="nat">NAT</span>，但到了真实公司盖大楼时，几百台设备该怎么分层摆放？答案就是最经典的 <span class="term" data-term="campus-three-tier">园区网三层架构</span>：',
        '  </p>',
        '  <p>',
        '    • <strong>接入层（Access）：</strong>离员工最近的楼层弱电间交换机。密密麻麻的网口插满办公电脑、网络打印机和 PoE 供电的无线吸顶 AP，主要负责划分部门 <span class="term" data-term="vlan">VLAN</span> 和把设备接进网络。<br/>',
        '    • <strong>汇聚层（Aggregation）：</strong>每一层楼或每栋分楼的「区域管家」。把底下多台接入交换机通过 <span class="term" data-term="trunk">Trunk</span> 汇聚上来，通常是各部门的 <strong>VLANIF 默认网关</strong>，集中做 <span class="term" data-term="acl">ACL</span> 安全控制和 <span class="term" data-term="stp">STP</span> / 冗余切换。<br/>',
        '    • <strong>核心层（Core）：</strong>大楼机房最昂贵、端口带宽最大的「高速心脏」。它的唯一使命就是<strong>极速转发</strong>——连接各汇聚交换机、出口路由器/防火墙（做 <span class="term" data-term="nat">NAT</span> 出公网）和数据中心入口，尽量不在这里塞繁琐策略拖慢速度。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🛣️ 生活类比：城市道路分级</div>',
        '    <p><strong>接入层</strong>是小区门口的支路（接住每家每户）；<strong>汇聚层</strong>是带红绿灯和交警岗亭的区域主干道（管网关、管谁能进财务区）；<strong>核心层</strong>则是全程无红绿灯的跨城高架快速路（追求极致吞吐与高可靠）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>☁️ 二、HCIA V2.0 新增重点：云数据中心为什么偏爱 Spine-Leaf（脊叶）架构？</h2>',
        '  <p>',
        '    办公大楼里的员工大多是在刷外网网页、发邮件——流量主要是从下往上进出大楼的，我们叫它<strong>南北向流量</strong>。可到了云计算、大数据和 AI 时代，机房里几千台服务器之间每天在疯狂互传数据库副本、调用微服务接口，这种<strong>服务器横向互访</strong>叫 <span class="term" data-term="east-west-traffic">东西向流量</span>，占了数据中心总流量的 70% 以上！',
        '  </p>',
        '  <p>',
        '    如果数据中心继续用老式三层树形架构：不仅服务器互访经常要绕到顶层核心折返、延迟抖动大，还会被 <span class="term" data-term="stp">STP</span> 锁掉一半备份链路白白浪费钱。于是现代数据中心改用了扁平两层的 <strong><span class="term" data-term="spine-leaf">Spine-Leaf（脊叶）架构</span></strong>：',
        '  </p>',
        '  <p>',
        '    • <strong>Leaf（叶交换机）：</strong>摆在每个服务器机柜顶部（ToR），直接插服务器。<br/>',
        '    • <strong>Spine（脊交换机）：</strong>数据中心高速转发中枢，只连接 Leaf，不直接插服务器。<br/>',
        '    • <strong>全互联黄金铁律：</strong><strong>每一台 Leaf 都同时连向每一台 Spine</strong>；Leaf 之间不直接手拉手、Spine 之间也不直接互联。配合三层等价多路径（ECMP）负载分担，所有线缆平时全部跑满干活，任意两台跨机柜服务器之间<strong>永远只跳固定 1 台 Spine（Leaf → Spine → Leaf）</strong>，延迟又低又稳定！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>对比维度</th>',
        '        <th>经典园区网三层架构</th>',
        '        <th>云数据中心 <span class="term" data-term="spine-leaf">Spine-Leaf</span> 架构</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><strong>主流流量方向</strong></td>',
        '        <td><span class="term" data-term="east-west-traffic">南北向</span>为主（员工上网 / 访问机房）</td>',
        '        <td><span class="term" data-term="east-west-traffic">东西向</span>为主（服务器之间高频互访）</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>层级结构</strong></td>',
        '        <td>三层：接入 → 汇聚 → 核心</td>',
        '        <td>两层扁平：Leaf（叶）全互联 Spine（脊）</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>路径跳数与延迟</strong></td>',
        '        <td>跨区可能绕行多层，延迟随层级波动</td>',
        '        <td>跨叶固定 <code>Leaf → Spine → Leaf</code>，可预测极低延迟</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>链路利用率与扩容</strong></td>',
        '        <td>依赖 STP/MSTP 防环，扩节点易动全局</td>',
        '        <td>三层 ECMP 全链路并行干活；缺口加 Leaf、缺带宽加 Spine</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔁 三、HCIA 知识大闭环：员工打开一个网页的「四站接力复盘」</h2>',
        '  <p>',
        '    恭喜你走到 HCIA 阶段最后一站！现在把你学过的所有积木一次串起来，追踪一位新员工插上网线打开百度首页的完整旅程：',
        '  </p>',
        '  <p>',
        '    <strong>第 1 站 · 自动领号（<span class="term" data-term="dhcp">DHCP</span>）：</strong>电脑刚连上接入交换机，通过 DORA 四步广播喊话，自动领到自己的 <span class="term" data-term="ip">IP 地址</span>、<span class="term" data-term="subnet-mask">子网掩码</span> 和 <span class="term" data-term="gateway">默认网关</span>。<br/>',
        '    <strong>第 2 站 · 隔部门与找大门（<span class="term" data-term="vlan">VLAN</span> / <span class="term" data-term="trunk">Trunk</span> / 网关）：</strong>数据帧带着本部门的 VLAN 标签穿过 Trunk 干道来到汇聚层网关（VLANIF），剥掉旧 <span class="term" data-term="mac">MAC</span> 信封准备跨网段出发。<br/>',
        '    <strong>第 3 站 · 园区内动态认路（<span class="term" data-term="ospf">OSPF</span>）：</strong>汇聚层与核心层之间早已靠 <span class="term" data-term="ospf">OSPF</span> 自动拼好地图、算好最快路径，把包稳稳送到园区总出口路由器。<br/>',
        '    <strong>第 4 站 · 安检与换总机号出网（<span class="term" data-term="acl">ACL</span> / <span class="term" data-term="nat">NAT</span>）：</strong>出口路由器先按 <span class="term" data-term="acl">ACL</span> 白名单核查「该员工允许上网」，再用 <span class="term" data-term="nat">NAT</span>（如 Easy IP）把内网私用地址 <code>192.168.x.x</code> 换成公司合法公网 IP，正式奔向互联网！',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>写字楼办公看<strong>园区三层（接入管终端 / 汇聚管网关与策略 / 核心管高速转发）</strong>，云机房互访看 <strong><span class="term" data-term="spine-leaf">Spine-Leaf 脊叶全互联</span>（专治东西向流量、固定跳数无阻塞）</strong>；记住「<strong>DHCP 领号 → VLAN/网关出门 → OSPF 找路 → ACL 安检 + NAT 出公网</strong>」，你就真正把 HCIA 织成了一张活网！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-campus-spine-leaf",
      vizIntro: "切换下方四个视角：对比「园区经典三层架构（南北向）」与「数据中心 Spine-Leaf 脊叶全互联（东西向）」、看看断线与扩容有多丝滑，最后一键串起整套 HCIA 端到端转发全流程。",
      labId: "lab-campus-dc-design",
      labIntro: "轮到你当一回小型架构师！给园区三层选对设备分工、把数据中心 Spine-Leaf 脊叶拓扑连成无阻塞全互联，再配通出口 ACL 与 NAT 让员工的网页请求一路绿灯冲出互联网。",
      quizzes: [
        {
          q: "1. 在经典的「接入 → 汇聚 → 核心」三层企业园区网中，最适合部署「各部门 VLANIF 默认网关与日常访问控制 ACL 策略」的是哪一层？",
          options: [
            "员工电脑自己的桌面插座上",
            "汇聚层（Aggregation）—— 承上启下汇总楼层流量并集中管理网关与策略",
            "核心层最外侧的光纤跳线盒里",
            "只能部署在运营商的跨省海缆中"
          ],
          answer: 1,
          explain: "三层分工讲究各司其职：接入层负责密集接入电脑与 PoE AP；汇聚层负责汇总楼层流量、做部门 VLANIF 网关与 ACL/冗余策略；核心层只专注超高速无阻塞转发，避免繁琐策略拖慢整栋楼。"
        },
        {
          q: "2. 现代云数据中心（HCIA V2.0 新增重点）为什么越来越多采用 `Spine-Leaf` 脊叶两层架构，而不是传统三层树形架构？",
          options: [
            "因为 Spine-Leaf 不需要插任何网线或光纤",
            "因为数据中心以服务器之间横向「东西向流量」为主；Spine-Leaf 通过每台 Leaf 全互联每台 Spine + 等价多路径，消除 STP 阻塞并让跨机柜转发固定跳数、低延迟、易扩容",
            "因为传统交换机不支持超过 2 台电脑同时开机",
            "因为 Spine-Leaf 专门用来替代员工桌上的 Wi-Fi 路由器"
          ],
          answer: 1,
          explain: "云数据中心超过 70% 是服务器之间互访的「东西向流量」。Spine-Leaf 全互联配合 ECMP 让所有上行线同时跑流量（不用 STP 堵掉一半备线），任意跨叶通信永远走 `Leaf → Spine → Leaf` 固定低延迟路径，扩机器只需加 Leaf、扩带宽只需加 Spine。"
        },
        {
          q: "3. 一台新入职员工的电脑插上网线后成功打开了外部公网网页，下面哪个端到端接力顺序是完全正确的？",
          options: [
            "`NAT 转公网` → `DHCP 领 IP` → `ACL 安检` → `OSPF 找路`",
            "`OSPF 找路` → `DHCP 领 IP` → `VLAN 出门` → `NAT 转公网`",
            "`DHCP 领 IP/网关` → `VLAN/Trunk 到汇聚网关` → `OSPF 园区选路` → `出口 ACL 放行 + NAT 换公网 IP`",
            "`ACL 放行` → `Spine-Leaf 互访` → `DHCP 领 IP` → `拆掉网关`"
          ],
          answer: 2,
          explain: "这就是整套 HCIA 知识大闭环：① 先靠 DHCP 领到自己的 IP 与网关；② 帧贴 VLAN 标签过 Trunk 到汇聚网关；③ 经 OSPF 算出的最优路径送往园区出口；④ 出口按 ACL 核查放行，并用 NAT 把私网 IP 换成合法公网 IP 后发出。"
        },
        {
          q: "4. 在标准的 `Spine-Leaf` 脊叶数据中心拓扑里，当机房需要「新增 40 台服务器（多加两个机柜）」时，最标准规范的接线扩容方式是？",
          options: [
            "直接把新服务器全部插在现有 Spine 脊交换机上",
            "把两台新 Leaf 叶交换机手拉手串接在旧 Leaf 交换机下面形成长链",
            "新增对应的 Leaf（叶交换机）接入服务器，并将每台新 Leaf 分别上联连接到所有现有 Spine（脊交换机）",
            "拆除一半 Spine 脊交换机来省电"
          ],
          answer: 2,
          explain: "Spine-Leaf 的铁律是：服务器只接 Leaf，Spine 只接 Leaf（不接服务器），且每台 Leaf 与每台 Spine 全互联。想加服务器机柜就加 Leaf 并把新 Leaf 连上所有 Spine，绝不能串接 Leaf 或把服务器直插 Spine。"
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
