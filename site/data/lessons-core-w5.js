/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 1/2 章（WP-05）零基础保姆微课
 * 对应课程：C1-1 (order 10.1), C1-2 (order 10.2),
 *           C2-1 (order 11.1), C2-2 (order 11.2), C2-3 (order 11.3)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "mpu-lpu-sfu",
      term: "MPU / LPU / SFU 三大板卡",
      aliases: ["MPU", "LPU", "SFU", "主控板", "业务板", "交换网板"],
      full: "Main Processing Unit / Line Processing Unit / Switch Fabric Unit",
      stage: "HCIP-Core",
      oneLiner: "高端框式核心交换机/路由器里的三大硬件分工：主控板（MPU）是发号施令的大脑，接口业务板（LPU）是插网线收发包的手脚，交换网板（SFU）是连接各块线卡的高速内部立交桥。",
      analogy: "就像一座现代大机场——主控板（MPU）是「塔台调度指挥中心」，业务线卡（LPU）是「各个登机口与安检通道」，交换网板（SFU）则是「地下高速行李立交传送带」，各干各的互不拖累！"
    },
    {
      key: "three-planes",
      term: "三平面分离架构",
      aliases: ["管理平面", "控制平面", "转发平面", "转控分离"],
      full: "Management / Control / Forwarding Plane Separation",
      stage: "HCIP-Core",
      oneLiner: "把高端网络设备拆成三套独立车间：管理平面管运维登录（SSH/SNMP），控制平面管算路由建邻居（OSPF/IS-IS/BGP），转发平面靠专用 ASIC/NP 硬件芯片线速搬运业务数据——哪怕 CPU 正在满负荷算路由，视频会议依然丝滑不卡。",
      analogy: "就像大型餐厅——老板在办公室管排班订货（管理平面），厨师长在白板上研究新菜单（控制平面），窗口传菜员机械手端盘子按贴好单子极速上菜（转发平面）。老板开会再忙，客人吃饭也不耽误！"
    },
    {
      key: "import-route",
      term: "路由引入 (import-route)",
      aliases: ["import-route", "路由重分发", "重发布"],
      full: "Route Redistribution / Import-Route",
      stage: "HCIP-Core",
      oneLiner: "把一种路由来源（如静态路由、直连网段、IS-IS、BGP）的路线“翻译导入”到另一种动态路由协议（如 OSPF）里共享出去，让两套不同语言的网络体系实现互通。",
      analogy: "就像两家公司合并——一家用飞书记账（OSPF），一家用 Excel 登记（静态路由），站在交界口的行政主管（ASBR）把 Excel 名单抄进飞书群（import-route），全公司才查得到彼此！"
    },
    {
      key: "route-preference",
      term: "路由优先级 (Preference)",
      aliases: ["Preference", "路由优先级", "Pre", "管理距离"],
      full: "Route Preference（路由协议可信度优先级）",
      stage: "HCIP-Core",
      oneLiner: "当路由器同时从好几个渠道学会去往同一个网段的路线时，用来裁决「最信谁」的排名数字：数值越小越可信（华为默认：直连 0 < OSPF 内部 10 < IS-IS 15 < 静态 60 < OSPF 外部 150 < BGP 255）。",
      analogy: "就像出门问路：路口交警指的路（直连 0）最权威，其次是实时高德导航（OSPF 10），再其次是路边老纸质指示牌（静态 60）——谁的排名数字小，就先听谁的！"
    },
    {
      key: "ospf-packets",
      term: "OSPF 五种协议报文",
      aliases: ["DD报文", "LSR", "LSU", "LSAck", "OSPF报文"],
      full: "Hello / DD / LSR / LSU / LSAck（OSPF 协议五种数据包）",
      stage: "HCIP-Core",
      oneLiner: "OSPF 路由器之间聊天的五种专用小纸条：Hello（打招呼保活）、DD（发数据库目录清单）、LSR（缺哪条喊一声要）、LSU（把完整 LSA 正文寄过去）、LSAck（收到啦回个签收）。",
      analogy: "就像两个同学核对复习笔记：先挥手打招呼（Hello）→ 互换目录页（DD）→ 发现缺第 3 页就开口要（LSR）→ 对方撕第 3 页递过来（LSU）→ 你回一句“收到了谢啦”（LSAck）！"
    },
    {
      key: "ospf-fsm",
      term: "OSPF 邻居状态机",
      aliases: ["2-Way", "ExStart", "Exchange", "Loading", "Full", "OSPF状态机"],
      full: "OSPF Neighbor State Machine（Down → Init → 2-Way → ExStart → Exchange → Loading → Full）",
      stage: "HCIP-Core",
      oneLiner: "两台 OSPF 路由器从陌生人变成「完全同步铁哥们」必须走过的 7 个台阶：其中停在 2-Way 叫普通邻居（DRother 之间正常），走到 Full 才叫完整邻接（互换完全部地图）。",
      analogy: "就像交朋友从陌生人（Down）→ 单方打招呼（Init）→ 互加好友（2-Way）→ 猜拳定谁先翻书（ExStart）→ 交换目录（Exchange）→ 补抄缺页（Loading）→ 笔记一模一样成为学霸搭子（Full）！"
    },
    {
      key: "ospf-e-bit",
      term: "Hello 暗号位 (E-bit / N-bit)",
      aliases: ["E-bit", "N-bit", "Options字段"],
      full: "OSPF Hello Options Flags（E-bit 外部路由位 / N-bit NSSA 位）",
      stage: "HCIP-Core",
      oneLiner: "藏在 OSPF Hello 报文里的「入群暗号」：普通区 E=1, N=0；Stub 区 E=0, N=0（禁收 5 类外部路由）；NSSA 区 E=0, N=1（特批本地 7 类）。同一区域的路由器必须暗号完全一致才能建邻！",
      analogy: "就像小区门禁对口令：左边喊“普通群（E=1）”，右边喊“省流群（E=0）”，门卫立刻认定不是一个群的人，当场关门断交！"
    },
    {
      key: "ospf-external-type",
      term: "OE1 与 OE2 外部路由开销类型",
      aliases: ["OE1", "OE2", "Type-1外部路由", "Type-2外部路由"],
      full: "OSPF External Type 1 (OE1) vs Type 2 (OE2)",
      stage: "HCIP-Core",
      oneLiner: "OSPF 引入外部路由时的两种算账方式：默认 Type-2（OE2）只看外部开销（默认 1，相等时才比去往 ASBR 的内部开销）；Type-1（OE1）则实打实把「内部路费 + 外部路费」相加，选总开销最小的路径。",
      analogy: "网购比价时，OE2 只看「商品标价」（默认包邮价都是 1，同价才看谁发货近）；OE1 则是把「商品价 + 快递费」全部加起来算总到手价，更符合真实开销！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * C1-1：框式核心三大板卡与管理/控制/转发三平面分离
     * ====================================================================== */
    {
      id: "core-1-1-chassis-planes",
      order: 10.1,
      code: "C1-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 15 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第1章 认识高端网络设备",
      title: "拆开半人高框式核心 —— MPU/LPU/SFU 三大板卡与管理/控制/转发三平面分离",
      subtitle: "为什么机房核心交换机 CPU 飙到 95% 时，全公司的高清视频会议依然丝滑不卡？揭开高端硬件“大脑与手脚分家”的秘密",
      oneGoal: "一句话目标：认清 MPU/LPU/SFU 三大板卡的分工，理解管理/控制/转发三平面分离原理，并会用华为命令查看板卡与 CPU/内存健康状态。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>恭喜你顺利通关 <strong>HCIA 全部 23 节零基础微课</strong>，正式踏入 <strong>HCIP-Datacom Core 核心进阶阶段</strong>！在 HCIA 里我们见识过像披萨盒一样扁平的「盒式 <span class="term" data-term="switch">交换机</span>」，以及它在园区三层架构里怎么接员工电脑。可是到了几千人的企业总部或运营商核心机房，一台盒式设备既插不下几百根光纤，单颗 CPU 一旦卡顿还会拖垮全楼断网——今天我们亲手拆开机房里半人高的「框式核心设备」，看看专业硬件是怎么做到稳如泰山的！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🖥️ 一、零前置拆解：盒式设备 vs 框式设备，三大板卡各管一摊</h2>',
        '  <p>',
        '    你可以把 HCIA 里常见的<strong>盒式设备</strong>想象成「一体式家用小电饭锅」：所有功能焊死在一块主板上，坏了一个重要部件可能就得整台抱走换新。而机房里的<strong>框式设备</strong>（如华为 CloudEngine S12700、NetEngine 8000）则像一个「模块化大衣柜（机箱）」——里面有十几条插槽，电源、风扇、主板、网口卡都能单独抽出来更换（专业叫<strong>热插拔</strong>，不断电直接换）！',
        '  </p>',
        '  <p>拆开框式设备的金属前盖，最核心的就是 <span class="term" data-term="mpu-lpu-sfu">MPU / LPU / SFU 三大板卡</span>：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>板卡英文与中文</th><th>大白话角色</th><th>平时具体干什么活</th><th>防故障冗余设计</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>MPU（主控板）</strong><br/>Main Processing Unit</td><td>🧠 指挥大脑</td><td>跑操作系统、运行 <span class="term" data-term="ospf">OSPF</span>/<span class="term" data-term="isis">IS-IS</span>/<span class="term" data-term="bgp">BGP</span> 算路由、响应你敲的 SSH 命令、监控整机温度与告警</td><td>通常插 <strong>2 块</strong>（一主一备热备，主挂了备瞬间接班）</td></tr>',
        '      <tr><td><strong>LPU（业务线卡）</strong><br/>Line Processing Unit</td><td>🦾 干活手脚</td><td>面板上排满 24/48 个光口或电口插网线光纤；板载专用硬件芯片（ASIC / NP）直接查表极速收发数据包</td><td>多块独立运行，支持<strong>热插拔</strong>，坏 1 块不影响其他槽位</td></tr>',
        '      <tr><td><strong>SFU（交换网板）</strong><br/>Switch Fabric Unit</td><td>🛣️ 内部立交桥</td><td>藏在机箱背板中央，负责把数据包从 1 号线卡（LPU）无阻塞高速摆渡到 8 号线卡（LPU）</td><td>通常插多块<strong>同时分担</strong>，坏 1 块只是内部带宽略降</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">✈️ 生活类比：把框式核心看作一座国际大机场</div>',
        '    <p><strong>MPU 主控板</strong>是顶楼的「塔台调度指挥中心」（规划航线、看雷达）；<strong>LPU 业务线卡</strong>是各个「登机口与安检通道」（旅客直接进出）；<strong>SFU 交换网板</strong>则是连接所有航站楼的「地下高速行李立交传送带」。正因为分工彻底，1 号登机口维修时，其他登机口照常起飞！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 二、手把手推演：管理、控制、转发「三平面分离」</h2>',
        '  <p>',
        '    有了三大板卡还不够，工程师把设备内部运行的软件和硬件任务彻底切成了互不打架的三条流水线——这就是大名鼎鼎的 <span class="term" data-term="three-planes">三平面分离架构</span>：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>逻辑平面</th><th>住在哪里</th><th>典型协议与任务</th><th>掉线/繁忙时的影响</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>① 管理平面</strong><br/>Management</td><td>MPU 主控板 CPU</td><td>SSH / STelnet 登录敲命令、SNMP 监控大屏、NETCONF 自动下发、保存配置</td><td>就算 SSH 登不上去，<strong>不影响已有业务转发</strong></td></tr>',
        '      <tr><td><strong>② 控制平面</strong><br/>Control</td><td>MPU 主控板 CPU</td><td>OSPF / IS-IS / BGP 建邻居、收发 <span class="term" data-term="lsa">LSA</span>、计算最短路径并生成路由表</td><td>决定“新路怎么走”；短暂满载<strong>不影响已建好的老路转发</strong></td></tr>',
        '      <tr><td><strong>③ 转发平面</strong><br/>Forwarding / Data</td><td>LPU 线卡硬件芯片 + SFU 交换网板</td><td>拿到真实业务数据包 → 查硬件表 → 换外层 <span class="term" data-term="mac">MAC</span> 信封 → 纳秒级从出口射出</td><td>真正搬运用户视频、网页和语音！一旦坏了立刻断流</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>跟着一个真实故障推演 3 步：</strong></p>',
        '  <p>',
        '    1. 某天隔壁分部有根网线疯狂抖动，每秒触发几百条路由更新，把核心交换机 <strong>MPU 主控板 CPU 飙升到了 95%</strong>（控制平面快忙冒烟了）。<br/>',
        '    2. 与此同时，会议室里 CEO 正在开 4K 高清视频会，他的数据包从 <strong>LPU 1 号线卡</strong>进入，只瞄一眼板载硬件芯片里的转发表，直接走 <strong>SFU 立交桥</strong>从 <strong>LPU 4 号线卡</strong>飞出去。<br/>',
        '    3. 全程<strong>压根没有敲主控 CPU 的门（不用上送控制平面）</strong>！所以虽然你此时敲命令感觉黑框有点卡顿，但 CEO 的视频会议却丝滑如初，一帧都不掉！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：巡检框式设备的板卡与健康状态</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>&lt;Core-SW&gt;</code>（用户大厅 · 只读查询，不会影响现网业务）</div>',
        '    <pre class="cli-pre">display device</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>display</code> → 查看/显示</span>',
        '      <span class="cli-word-chip"><code>device</code> → 整机各槽位硬件板卡清单（含 MPU/LPU/SFU 在位与主备状态）</span>',
        '    </div>',
        '    <pre class="cli-pre" style="margin-top:10px;">display cpu-usage\ndisplay memory-usage</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>cpu-usage</code> → 查看主控板 CPU 使用率（管理/控制平面忙不忙）</span>',
        '      <span class="cli-word-chip"><code>memory-usage</code> → 查看内存占用率（一般长期超过 80% 就要警惕告警）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>反悔/安全提示：</strong>三条命令全都是只读体检命令，<strong>不会修改任何配置</strong>，无需使用 <code>undo</code>，在生产机房巡检时可以放心随时敲！</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：既然主控板（MPU）这么重要，万一它真的烧坏了，全公司不是还是断网吗？</strong><br/>',
        '  A：好问题！关键核心机房买框式设备一定会插<strong>两块 MPU 主控板（主备热备）</strong>。主 MPU 实时把状态备份给备 MPU；主板一故障，备板接管指挥权，而且倒换期间业务线卡（LPU）依然靠自己硬件里的转发表继续跑，实现用户几乎无感知！</p>',
        '  <p><strong>Q2：是不是所有数据包都绝对不会经过 MPU 主控板 CPU？</strong><br/>',
        '  A：不是的！有两种包必须送进 CPU：① <strong>发给设备自己的协议/管理包</strong>（比如 SSH 登录包、OSPF Hello、Ping 设备网关 IP 本身）；② 硬件表查不到需要慢速处理/报警的特殊包。普通员工刷网页、看视频的「过路业务包」全走硬件转发平面。</p>',
        '  <p><strong>Q3：华为命令里的 <code>LPU</code> 和平时说的「业务板」「接口板」是一回事吗？</strong><br/>',
        '  A：完全是一回事！教材里写英文简称 <strong>LPU</strong>，机房师傅口头常叫「线卡 / 业务板 / 接口板」，指的都是插满网线光纤的那一块板子。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>框式核心靠 <strong>MPU（大脑）+ LPU（手脚线卡）+ SFU（内部高速立交）</strong> 实现模块化高可靠与热插拔。</li>',
        '    <li><strong>管理、控制、转发三平面分离</strong>，所以 CPU 飙高算路由或主备倒换时，已下发的过路业务包依然线速不卡顿。</li>',
        '    <li>日常巡检先用 <code>display device</code> 看板卡在位主备，再用 <code>display cpu-usage</code> 与 <code>display memory-usage</code> 体检大脑压力。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C1-2）：</strong>大脑（控制平面）算出来的几千条路由，是怎么经过「比武选优」精简写进手脚（转发平面）芯片里的？我们马上揭秘 <strong>RIB、FIB、路由优先级与 <code>import-route</code> 引入前提</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-1-1-chassis-planes",
      vizIntro: "点击步骤按钮，亲手拆开一台半人高的框式核心设备：从盒式痛点出发，逐一看懂 MPU 双主控、LPU+SFU 内部立交、三平面分离，以及 CPU 95% 时视频会议为何依然流畅！",
      labId: "lab-core-1-1-chassis-planes",
      labIntro: "机房值班小考！完成 3 个配对判断任务：分清三大板卡职责、把常见协议归入正确平面、并诊断主控 CPU 95% 时业务流的状态——选错会有大白话提醒！",
      quizzes: [
        {
          q: "在一台高端框式核心交换机中，负责插满光纤电口并依靠板载 ASIC 芯片高速收发数据包的板卡是？",
          options: [
            "MPU（主控板）",
            "LPU（业务线卡 / 接口板）",
            "SFU（交换网板）",
            "风扇与电源模块"
          ],
          answer: 1,
          explain: "LPU（Line Processing Unit，业务线卡）是设备的「手脚」，上面排满物理接口，并用专用硬件芯片直接完成数据包的查表与线速转发；MPU 是大脑，SFU 是板卡间的内部交换立交桥。"
        },
        {
          q: "某企业核心路由器因邻居震荡导致主控板 CPU 使用率短期达到 95%，但正在进行的跨楼层视频会议却没有卡顿。最根本的原因是？",
          options: [
            "视频会议流量绕过了路由器直接走空气传输",
            "路由器把所有路由协议自动关闭了",
            "设备采用控制平面与转发平面分离，已建流的过路数据包由业务线卡硬件芯片独立线速转发",
            "主控板 CPU 达到 95% 时会自动把内存改成网线速度"
          ],
          answer: 2,
          explain: "高端设备实现了「转控分离」：控制平面（MPU CPU）负责算路由，转发平面（LPU 硬件芯片 + SFU）负责搬运过路业务包。只要硬件转发表已有表项，业务包根本无需上送主控 CPU，因此依然丝滑！"
        },
        {
          q: "下列各项工作与其所属「平面」的对应关系中，完全正确的一项是？",
          options: [
            "运维人员通过 SSH 登录设备敲命令 —— 属于管理平面",
            "OSPF 收发 Hello 建立邻居关系 —— 属于转发平面",
            "业务线卡硬件芯片查表把网页数据包从出接口射出 —— 属于管理平面",
            "SNMP 网管大屏轮询设备温度告警 —— 属于转发平面"
          ],
          answer: 0,
          explain: "SSH/SNMP/NETCONF 属于「管理平面」；OSPF/IS-IS/BGP 协议计算属于「控制平面」；业务线卡芯片查表搬运真实用户数据属于「转发平面」。"
        },
        {
          q: "工程师准备给一台正在运行的框式核心交换机做日常只读健康巡检，下列哪组命令可以查看板卡在位主备状态与 CPU 压力，且不会改变任何配置？",
          options: [
            "reset saved-configuration 与 reboot",
            "display device 与 display cpu-usage",
            "system-view 与 undo interface",
            "save 与 format flash:"
          ],
          answer: 1,
          explain: "`display device` 查看各槽位 MPU/LPU/SFU 在位与主备状态，`display cpu-usage` 查看 CPU 负载，均为安全只读查询命令；其余选项会改动配置甚至清空/重启设备。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C1-2：RIB、FIB、路由优先级比武与 import-route 引入前提
     * ====================================================================== */
    {
      id: "core-1-2-rib-fib-import",
      order: 10.2,
      code: "C1-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第1章 IP 路由基础与路由引入",
      title: "软件选优表与硬件速查卡 —— RIB、FIB、路由优先级比武与 import-route 引入前提",
      subtitle: "同一目标收到四条路听谁的？彻底理顺 RIB 选冠军下发硬件 FIB 的全流程，以及跨协议「路由引入」必防的空引入坑",
      oneGoal: "一句话目标：分清 RIB（软件选优表）与 FIB（硬件转发表），背熟华为路由优先级排序与选路顺序，掌握 import-route 的 Active 前提。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>C1-1</code>）我们拆开了框式核心，知道「大脑控制平面」算路由，「手脚转发平面」搬数据。那问题来了：大脑里同时跑着直连、<span class="term" data-term="static-route">静态路由</span>、<span class="term" data-term="ospf">OSPF</span>、<span class="term" data-term="isis">IS-IS</span>、<span class="term" data-term="bgp">BGP</span> 好几套协议，它们各自报上来一堆路线，大脑到底怎么<strong>挑出唯一冠军</strong>交给手脚芯片？两套不同“方言”的协议又怎么互相分享路线？今天一节课彻底讲透！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📋 一、零前置对比：RIB 软件选优表 vs FIB 硬件速查卡</h2>',
        '  <p>为了既不浪费宝贵的硬件芯片内存，又保证查表快到纳秒级，路由器把路由数据拆成两张分工明确的表——<span class="term" data-term="rib-fib">RIB 与 FIB</span>：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>对比项目</th><th>RIB（Routing Information Base）</th><th>FIB（Forwarding Information Base）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>大白话别名</strong></td><td>总参谋部候选沙盘 / 软件 <span class="term" data-term="routing-table">路由表</span></td><td>高速收费站速查放行卡 / 硬件转发表</td></tr>',
        '      <tr><td><strong>住在哪一平面</strong></td><td>控制平面（MPU 主控板 CPU 内存）</td><td>转发平面（LPU 业务线卡 ASIC/NP 芯片）</td></tr>',
        '      <tr><td><strong>里面装了啥</strong></td><td>各协议上报的所有候选路径（包括 <code>Active</code> 冠军与 <code>Inactive</code> 备选）</td><td><strong>只装选优胜出的最优条目</strong>：目的前缀、出接口、下一跳、封装隧道信息</td></tr>',
        '      <tr><td><strong>华为查询命令</strong></td><td><code>display ip routing-table</code></td><td><code>display fib</code></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍽️ 生活类比：厨师长白板 vs 窗口出菜小票</div>',
        '    <p><strong>RIB</strong> 是厨师长办公室里的「全菜品比稿白板」（上面写着三版备选做法，只有打勾的那一版叫 Active）；<strong>FIB</strong> 是贴在传菜窗口的「极简出菜卡」（只写“3 号桌→从左窗端出”，传菜员扫一眼 0.1 秒就能端走）。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏆 二、手把手推演：三条路线打架，谁赢下 RIB 进 FIB？</h2>',
        '  <p>记住路由器查表与选优的三步黄金顺序——<strong>一步一关，绝不跳步</strong>：</p>',
        '  <p>',
        '    • <strong>第 1 关 · 转发匹配看「最长掩码匹配」：</strong>数据包进来查去往 <code>10.8.8.5</code> 的路由时，<code>10.8.8.0/24</code>（匹配前 24 位，更精准）永远优先于 <code>10.8.0.0/16</code>（匹配前 16 位）！<br/>',
        '    • <strong>第 2 关 · 同样前缀看「<span class="term" data-term="route-preference">路由优先级 (Preference)</span>」：</strong>如果前缀和掩码长度一模一样，比谁更可信——<strong>华为规则：数值越小越优先！</strong><br/>',
        '    • <strong>第 3 关 · 优先级相同看「开销（Cost）」：</strong>同协议且优先级相同时，选累计开销最小的那条；如果连 Cost 都完全一模一样，则同时放进表里做<strong>等价多路径负载分担（ECMP）</strong>！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>路由来源协议</th><th>华为默认优先级（Preference）</th><th>记忆提示</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>Direct（直连路由）</strong></td><td><code>0</code>（最高）</td><td>就在自家门口，最可靠</td></tr>',
        '      <tr><td><strong>OSPF（内部路由）</strong></td><td><code>10</code></td><td>企业园区主力，排名靠前</td></tr>',
        '      <tr><td><strong>IS-IS</strong></td><td><code>15</code></td><td>运营商骨干主力，略逊于 OSPF</td></tr>',
        '      <tr><td><strong>Static（静态路由）</strong></td><td><code>60</code></td><td>管理员手工写死</td></tr>',
        '      <tr><td><strong>OSPF_ASE / NSSA（外部路由）</strong></td><td><code>150</code></td><td>外网引进来的，可信度低一档</td></tr>',
        '      <tr><td><strong>IBGP / EBGP</strong></td><td><code>255</code>（默认最低）</td><td>跨自治系统外交路由</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>🧮 算例推演：</strong>R1 去往 <code>10.8.8.0/24</code>（前缀完全一样）同时收到三条路：<code>OSPF 内部 (Pref=10)</code>、<code>IS-IS (Pref=15)</code>、<code>Static (Pref=60)</code>。对比 <code>10 &lt; 15 &lt; 60</code>，于是 <strong>OSPF 内部路由胜出成为 Active 冠军并下发给硬件 FIB</strong>，另外两条留在 RIB 里当备胎（Inactive）！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔄 三、路由引入（import-route）的铁律：自己先得有！</h2>',
        '  <p>',
        '    当边界路由器一边连着 <span class="term" data-term="ospf">OSPF</span>，另一边连着一条公司旧专线的 <span class="term" data-term="static-route">静态路由</span> <code>172.16.9.0/24</code> 时，两边协议互不聊天。想让 OSPF 邻居也学会这条静态路线，就在 OSPF 进程里执行 <span class="term" data-term="import-route">路由引入（import-route）</span>。',
        '  </p>',
        '  <p>⚠️ <strong>小白最常踩的“空引入”大坑：</strong><code>import-route static</code> 只会引入本机 RIB 里<strong>已经处于 Active 生效状态</strong>的静态路由！如果那条静态路由的下一跳 IP 不通（或者接口没 UP），它连本机 Active 路由表都没挤进去，你敲十遍 <code>import-route static</code>，邻居也一条都收不到！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 四、命令逐词翻译：查 RIB、查 FIB 与引入静态路由</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>&lt;R1&gt;</code> 查询表项 / <code>[R1-ospf-1]</code> 配置引入</div>',
        '    <pre class="cli-pre">display ip routing-table 10.8.8.0\ndisplay fib 10.8.8.0</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>display ip routing-table</code> → 查看软件 RIB 路由表（看 Pre 与 Cost）</span>',
        '      <span class="cli-word-chip"><code>display fib</code> → 查看硬件 FIB 转发表（确认真正生效的出接口）</span>',
        '    </div>',
        '    <pre class="cli-pre" style="margin-top:10px;">[R1] ospf 1\n[R1-ospf-1] import-route static</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>ospf 1</code> → 进入 OSPF 1 号进程视图</span>',
        '      <span class="cli-word-chip"><code>import-route</code> → 把其他协议/来源的路由翻译导入</span>',
        '      <span class="cli-word-chip"><code>static</code> → 指定来源为本机已生效（Active）的静态路由</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>敲错怎么反悔？</strong>在 <code>[R1-ospf-1]</code> 视图下敲 <code>undo import-route static</code> 即可立刻撤销引入。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我手写了静态路由去 <code>10.8.8.0/24</code>，却还是走了 OSPF？</strong><br/>',
        '  A：因为华为默认规则里 OSPF 内部优先级是 <code>10</code>，静态路由默认是 <code>60</code>，数字越小越优先，所以 OSPF 赢了！如果你非要让静态路由压过 OSPF，必须在静态路由命令后面手动加上 <code>preference 5</code> 把数字改小。</p>',
        '  <p><strong>Q2：先比「最长掩码匹配」还是先比「路由优先级」？</strong><br/>',
        '  A：<strong>永远先比最长掩码匹配！</strong>哪怕 <code>10.8.8.0/24</code> 是 BGP 学来的（优先级 255），而 <code>10.8.0.0/16</code> 是静态路由（优先级 60），数据包去往 <code>10.8.8.5</code> 时依然选更精确的 <code>/24</code>。</p>',
        '  <p><strong>Q3：引入静态路由之后，如果后面要双向把 OSPF 也引入回静态/IS-IS，有风险吗？</strong><br/>',
        '  A：风险很大！两台边界互相引入极易造成「次优路径甚至路由环路」，到了第 5 章（<code>C5-2</code>）我们会专门学用 Tag 标签和优先级把防环死锁。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>RIB</strong> 在控制平面 CPU 里选优，只有胜出的 Active 冠军才精简下发到转发平面硬件 <strong>FIB</strong>。</li>',
        '    <li>华为默认优先级（越小越优先）：<strong>直连 0 &lt; OSPF 内部 10 &lt; IS-IS 15 &lt; 静态 60 &lt; OSPF 外部 150 &lt; BGP 255</strong>。</li>',
        '    <li>执行 <code>import-route static</code> 的硬性前提：该静态路由必须先在本机 RIB 里处于 <strong>Active 生效状态</strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C2-1）：</strong>我们正式闯入 HCIP 核心大章 <strong>OSPF 全家桶</strong>！第一站用 6 步零跳跃图解看清 OSPF 交朋友的 <strong>5 种报文与 7 个状态机</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-1-2-rib-fib-import",
      vizIntro: "点击步骤按钮，完整走完一条路由的“选秀出道”之旅：多协议入候选池 → RIB 按优先级比武 → 同协议比 Cost/ECMP → 精简下发硬件 FIB → Active 路由跨协议引入！",
      labId: "lab-core-1-2-rib-fib-import",
      labIntro: "调测总部路由器 R1！① 判断 OSPF(10)/IS-IS(15)/Static(60) 谁赢下 FIB；② 先修复静态专线下一跳让它进 Active RIB；③ 开启 import-route static 成功通知 OSPF 邻居！",
      quizzes: [
        {
          q: "关于高端路由器上的 RIB 表与 FIB 表，下列描述准确的是？",
          options: [
            "RIB 住在业务线卡芯片里负责转发数据包，FIB 住在 CPU 内存里运行 OSPF",
            "RIB 负责收集各协议候选路径并选优，只把胜出的 Active 最优路由精简下发给硬件 FIB 转发",
            "RIB 和 FIB 完全没有关系，需要管理员分别手动配置两次",
            "只有静态路由才会进入 FIB 表，OSPF 学到的路由永远不会进入 FIB"
          ],
          answer: 1,
          explain: "RIB（路由信息库）位于控制平面 MPU 内存中，汇总各协议候选路线并选优；FIB（转发信息库）位于转发平面业务线卡硬件芯片中，仅保存最优转发条目供数据包线速查表。"
        },
        {
          q: "路由器 R1 去往完全相同的网段 `10.8.8.0/24` 同时学会了三条路由：IS-IS（默认优先级 15）、静态路由（默认优先级 60）和 OSPF 内部路由（默认优先级 10）。最终会被标为 Active 并下发 FIB 的是？",
          options: [
            "静态路由，因为管理员手工配置总是最高权威",
            "IS-IS 路由，因为 15 处于中间最平衡",
            "OSPF 内部路由，因为华为默认优先级数值越小越优先（10 最小）",
            "三条同时下发 FIB 进行平均负载分担"
          ],
          answer: 2,
          explain: "华为路由优先级规则为「数值越小越可信」：Direct(0) < OSPF 内部(10) < IS-IS(15) < Static(60) < OSPF 外部(150) < BGP(255)。因此 OSPF 内部路由（10）胜出。"
        },
        {
          q: "数据包去往 `10.8.8.5` 时，路由器 RIB 里同时存在 `10.8.0.0/16`（静态路由，Pref=60）和 `10.8.8.0/24`（OSPF 外部路由，Pref=150）。路由器会选择哪一条转发？",
          options: [
            "选择 `10.8.0.0/16`，因为优先级 60 小于 150",
            "选择 `10.8.8.0/24`，因为数据转发永远先遵循「最长掩码匹配」原则（24 位比 16 位更精准）",
            "直接丢弃数据包，因为两条路由冲突",
            "两条路由按 50% / 50% 随机分流"
          ],
          answer: 1,
          explain: "查表转发时「最长掩码匹配」永远排在第一位！只有前缀和掩码长度完全相同的两条路由，才会去比较路由优先级（Preference）和开销（Cost）。"
        },
        {
          q: "边界路由器在 OSPF 进程下执行了 `import-route static`，但 OSPF 邻居却始终收不到某条静态网段 `172.16.9.0/24`。排障时最先应该核查什么？",
          options: [
            "核查该静态路由在本机 RIB 中是否已经生效（Active，例如下一跳是否可达）",
            "把该静态路由改写成 IPv6 地址再引入",
            "确认 OSPF 进程号是否改成了 100",
            "把业务线卡上的 FIB 表手动清空"
          ],
          answer: 0,
          explain: "`import-route` 的硬性前提是「自己先得有」——只会引入本机 RIB 中处于 Active 生效状态的路由。如果静态路由因下一跳不可达而没进表，引入自然为空。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C2-1：OSPF 5 种报文与 7 个状态机（Down → Full）
     * ====================================================================== */
    {
      id: "core-2-1-ospf-fsm-packets",
      order: 11.1,
      code: "C2-1",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第2章 OSPF 邻居建立与报文",
      title: "OSPF 交朋友的 5 种纸条与 7 个状态机 —— Down → Init → 2-Way → ExStart → Full 零跳跃图解",
      subtitle: "排障看到邻居卡在 Init、2-Way 或 ExStart 不再慌！看懂 5 种报文分工，一眼揪出卡壳原因",
      oneGoal: "一句话目标：背熟 OSPF 5 种协议报文作用，逐级追踪 7 个邻居状态机，分清 2-Way 邻居与 Full 邻接，并会排查 Hello 不匹配与 MTU 卡 ExStart。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>我们在 HCIA <code>3-5</code> 已经知道 <span class="term" data-term="ospf">OSPF</span> 会自动建群算最快路，还学会了选班长 <span class="term" data-term="dr-bdr">DR</span> 和静默接口。但在真实生产网里，敲完 <code>display ospf peer</code> 经常会蹦出 <code>Init</code>、<code>2-Way</code>、<code>ExStart</code>、<code>Full</code> 这些英文状态词——它们到底代表建邻卡在了哪一步？今天我们逐帧慢放拆穿它！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>✉️ 一、零前置认识：OSPF 交朋友只用 5 种小纸条</h2>',
        '  <p>不管是几台还是几百台路由器，跑 <span class="term" data-term="ospf">OSPF</span> 时彼此之间永远只传递 <span class="term" data-term="ospf-packets">OSPF 五种协议报文</span>：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>报文名</th><th>大白话外号</th><th>它负责干什么</th><th>出现阶段</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>1. Hello</strong></td><td>挥手打招呼</td><td>发现邻居、核对建邻暗号、每 10s 保活（40s 收不到判掉线）</td><td>Down → Init → 2-Way（及长期保活）</td></tr>',
        '      <tr><td><strong>2. DD</strong><br/>Database Description</td><td>笔记目录页</td><td>① 选谁当主从（空 DD）；② 互相发送 <span class="term" data-term="lsdb">LSDB</span> 的简洁目录摘要</td><td>ExStart / Exchange</td></tr>',
        '      <tr><td><strong>3. LSR</strong><br/>Link State Request</td><td>缺页申请单</td><td>对照 DD 目录发现自己缺哪条 <span class="term" data-term="lsa">LSA</span>，向对方发清单要明细</td><td>Loading</td></tr>',
        '      <tr><td><strong>4. LSU</strong><br/>Link State Update</td><td>完整正文快递</td><td>真正装着一条或多条完整 LSA 拼图正文的大包裹</td><td>Loading（及拓扑变化时）</td></tr>',
        '      <tr><td><strong>5. LSAck</strong><br/>Link State Ack</td><td>签收回执条</td><td>收到 LSU 后回复“确认收到”，确保可靠传输不丢纸条</td><td>Loading / Full</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">📒 生活类比：两个学霸核对期末复习笔记</div>',
        '    <p>先挥手打招呼确认是同班同学（<strong>Hello</strong>）→ 撕下各自的目录页互看（<strong>DD</strong>）→ 发现我少了第 3 页就开口要（<strong>LSR</strong>）→ 你把完整第 3 页递给我（<strong>LSU</strong>）→ 我回一句“收齐啦谢谢”（<strong>LSAck</strong>）！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🪜 二、零跳跃推演：7 个邻居状态机，每个状态卡住怎么查？</h2>',
        '  <p>跟着 R1 和 R2 从陌生到铁哥们，一步步走完 <span class="term" data-term="ospf-fsm">OSPF 邻居状态机</span>：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>步骤与状态名</th><th>正在发生什么</th><th>如果死死卡在这里，99% 是什么原因？</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>1. Down</strong></td><td>刚启动，还没收到对方任何 Hello</td><td>网线断了、接口没进 OSPF、或配了 <span class="term" data-term="silent-interface">静默接口</span></td></tr>',
        '      <tr><td><strong>2. Init</strong></td><td>我收到了对方的 Hello，但里面<strong>还没写我的 Router-ID</strong></td><td>单向不通（ACL 拦了）、或对端 Hello 参数/区域号/认证没对齐</td></tr>',
        '      <tr><td><strong>3. 2-Way</strong></td><td>互认成功！在对方的 Hello 里看见了我自己（建立 <strong>Neighbor 邻居</strong>）</td><td><strong>如果是两台普通员工 DRother 之间，停在 2-Way 完全正常！</strong>广播网此时选出 DR/BDR</td></tr>',
        '      <tr><td><strong>4. ExStart</strong></td><td>发空 DD 报文比谁 <strong>Router-ID 大</strong>，大者当 Master 控制后续序列号</td><td><strong>经典大坑：两端接口 MTU 不一致</strong>（且开启了 <code>ospf mtu-enable</code> 检查）！</td></tr>',
        '      <tr><td><strong>5. Exchange</strong></td><td>双方互换非空 DD 报文（完整 LSDB 目录清单）</td><td>MTU 异常、或网络丢包严重导致 DD 分片反复重传</td></tr>',
        '      <tr><td><strong>6. Loading</strong></td><td>发 LSR 要缺的 LSA、收 LSU 正文、回 LSAck 确认</td><td>链路质量差或设备内存不足导致 LSA 同步卡住</td></tr>',
        '      <tr><td><strong>7. Full</strong></td><td>双方 LSDB 一模一样！正式结成 <strong>Adjacency 邻接关系</strong> 🎉</td><td>圆满成功！只有 DR/BDR 与其他人之间、或 P2P 链路才会进 Full</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>💡 区分考场高频词：</strong><code>2-Way</code> 叫 <strong>Neighbor（普通邻居）</strong>——互相打过招呼加了微信；<code>Full</code> 叫 <strong>Adjacency（完全邻接）</strong>——已经把对方的全套笔记抄了一遍！在广播网里，两台普通 DRother 之间只停在 <code>2-Way</code>，它们都找班长 DR/BDR 进 <code>Full</code> 同步，这样大幅减少重复发包。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：看邻居状态与排查 MTU</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>&lt;R1&gt;</code> 查状态 / <code>[R1-GigabitEthernet0/0/1]</code> 调 MTU 检查</div>',
        '    <pre class="cli-pre">display ospf peer brief</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>display ospf</code> → 查看 OSPF 协议信息</span>',
        '      <span class="cli-word-chip"><code>peer</code> → 邻居/邻接关系列表</span>',
        '      <span class="cli-word-chip"><code>brief</code> → 简洁一页纸视图（一眼看到 <code>State</code> 是 <code>Full</code> 还是卡在 <code>ExStart</code>）</span>',
        '    </div>',
        '    <pre class="cli-pre" style="margin-top:10px;">[R1-GigabitEthernet0/0/1] ospf mtu-enable</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>ospf</code> → 进入接口下 OSPF 参数</span>',
        '      <span class="cli-word-chip"><code>mtu-enable</code> → 在 DD 报文里开启 MTU 大小检查（华为默认关闭；开启且两端不等时会卡 ExStart）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>敲错怎么反悔？</strong>想关掉 MTU 检查直接敲 <code>undo ospf mtu-enable</code>，或更规范的做法是把两端接口 MTU 改成一致。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我看到 R3 和 R4 状态一直停在 <code>2-Way</code>，算故障吗？</strong><br/>',
        '  A：先别急着重启！看看它俩是不是同一台交换机上的两台普通 <code>DRother</code>。在广播网中，DRother 之间<strong>本来就应该停在 2-Way</strong>，只和 DR/BDR 建立 Full，这样才不会重复传纸条！</p>',
        '  <p><strong>Q2：ExStart 选出的 Master/Slave（主从）和 DR/BDR（班长）是一回事吗？</strong><br/>',
        '  A：完全不是一回事！<strong>DR/BDR</strong> 是广播网里的长期班长（先比优先级、再比 Router-ID）；<strong>Master/Slave</strong> 只是两台路由器互换 DD 目录时临时比大小（<strong>只比 Router-ID，越大越是 Master</strong>），用来决定谁先报序列号，换完目录就没它什么事了。</p>',
        '  <p><strong>Q3：什么叫 Hello 建邻四要素必须一致？</strong><br/>',
        '  A：最常核对的是：<strong>区域 ID（Area ID）、Hello/Dead 定时器（默认 10s/40s）、认证密码、以及 E-bit/N-bit 特殊区域暗号位</strong>（下一节 <code>C2-3</code> 细讲），再加上子网掩码一致（广播网）。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li>5 种报文：<strong>Hello</strong> 交友保活，<strong>DD</strong> 换目录，<strong>LSR</strong> 要缺页，<strong>LSU</strong> 送正文，<strong>LSAck</strong> 回签收。</li>',
        '    <li>7 个状态机：<strong>Down → Init → 2-Way（Neighbor）→ ExStart（选主从/查 MTU）→ Exchange → Loading → Full（Adjacency）</strong>。</li>',
        '    <li>排障口诀：卡 <code>Init</code> 查单通/Hello 参数，卡 <code>ExStart</code> 查两端 <strong>MTU</strong>，两台 DRother 停在 <code>2-Way</code> 属正常现象。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C2-2）：</strong>状态机走到 Full 以后，路由器手里拿到的 <strong>1/2/3/4/5 类 LSA</strong> 到底各写了什么？多区域 <strong>Area 0 / ABR / ASBR</strong> 的防环铁律是什么？马上揭秘！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-2-1-ospf-fsm-packets",
      vizIntro: "点击步骤按钮，6 步慢放追踪两台 OSPF 路由器从陌生（Down）到完全同步（Full）的全过程：看清 5 种报文接力、2-Way 停驻与 ExStart 主从/MTU 校验！",
      labId: "lab-core-2-1-ospf-fsm-packets",
      labIntro: "OSPF 建邻急诊室！你面对 3 个真实告警：① 卡 Init 的 Hello 区域错配；② 卡 ExStart 的 MTU 不一致；③ 判断两台 DRother 停在 2-Way 是不是故障。全部修绿即通关！",
      quizzes: [
        {
          q: "在 OSPF 的 5 种协议报文中，当路由器对照目录后发现自己缺少某一条 LSA，会发送哪一种报文去「按需索要」缺失明细？",
          options: [
            "Hello 报文",
            "LSR（Link State Request，链路状态请求报文）",
            "LSAck（Link State Acknowledgement，链路状态确认报文）",
            "ARP 请求广播报文"
          ],
          answer: 1,
          explain: "OSPF 同步流程：DD 交换目录摘要 → 发现缺页就发 **LSR** 请求明细 → 对端回复包含完整 LSA 的 **LSU** → 收到后回 **LSAck** 确认。"
        },
        {
          q: "在一个共享以太网广播网段上接有 4 台 OSPF 路由器（R1 是 DR，R2 是 BDR，R3 和 R4 是 DRother）。正常收敛后，R3 和 R4 之间的邻居状态会稳定停留在？",
          options: [
            "Down",
            "Init",
            "2-Way",
            "ExStart"
          ],
          answer: 2,
          explain: "广播网中，DRother（R3）与 DRother（R4）之间只建立普通 Neighbor 关系，**正常稳定停在 `2-Way`**，不会再互换 DD/LSA，而是各自与 DR/BDR 建立 `Full` 邻接。"
        },
        {
          q: "两台直连运行 OSPF 的路由器执行 `display ospf peer brief` 后，发现状态长时间卡在 `ExStart`。在开启了 `ospf mtu-enable` 的场景下，最常见的原因是？",
          options: [
            "两台路由器直连网口配置的 MTU 数值不一致",
            "两台路由器的设备主机名（sysname）不一样",
            "其中一台路由器没有配置 telnet 密码",
            "没有把互联接口配置成 silent-interface"
          ],
          answer: 0,
          explain: "在 `ExStart` 阶段双方通过空 DD 报文协商 Master/Slave，若开启了 MTU 检查且两端接口 MTU 不一致，DD 协商无法通过，邻居会长期卡死在 `ExStart`。"
        },
        {
          q: "在 `ExStart` 阶段进行 Master / Slave（主从）协商时，决定哪一台成为 Master 的唯一依据是？",
          options: [
            "接口带宽更大的路由器胜出",
            "DR 优先级更高的路由器胜出",
            "Router-ID 数值更大的路由器胜出",
            "设备开机时间更早的路由器胜出"
          ],
          answer: 2,
          explain: "Master/Slave 主从选举只用于控制 DD 报文的序列号可靠性，**唯一比较依据是 Router-ID（越大越成为 Master）**，与 DR 优先级无关。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C2-2：1/2/3/4/5 类 LSA 纸条分工与多区域 Area 0/ABR/ASBR 防环铁律
     * ====================================================================== */
    {
      id: "core-2-2-ospf-lsa-calc",
      order: 11.2,
      code: "C2-2",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第2章 OSPF 多区域与 LSA 计算",
      title: "不再死背编号！—— 1/2/3/4/5 类 LSA 纸条分工与多区域 Area 0/ABR/ASBR 防环铁律",
      subtitle: "500 台路由器全挤一个群会卡死！学会分区域、看懂 5 种 LSA 小纸条和 OE1/OE2 外部路由算账法",
      oneGoal: "一句话目标：记住 Area 0 骨干防环铁律，分清 ABR 与 ASBR，一眼看穿 1/2/3/4/5 类 LSA 的生成者与泛洪范围，并算清 OE1 vs OE2。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>C2-1</code>）我们看到两台路由器通过 5 种报文走到 <code>Full</code>，把对方的 <span class="term" data-term="lsa">LSA</span> 纸条全抄齐了。可是公司如果发展到全国 <strong>500 台路由器</strong>，全部塞进一个单区域大群里，只要偏远门店一根网线闪断，全公司 500 台都要跟着重算地图，小路由器内存当场撑爆！今天我们给大网络「分群划区」，并一次性把 1/2/3/4/5 类 LSA 彻底翻译成人话！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏙️ 一、多区域架构与 Area 0 防环铁律</h2>',
        '  <p>为了缩小故障波及范围、减轻小设备内存压力，OSPF 把大网络拆分成一个个独立的 <span class="term" data-term="area">区域（Area）</span>，并诞生三个关键角色：</p>',
        '  <p>',
        '    • <strong><span class="term" data-term="area0">Area 0（骨干区域）</span> —— 总部核心枢纽：</strong><strong>防环铁律：所有非骨干区域（Area 1、Area 2……）都必须直接连着 Area 0！</strong>不允许两个非骨干区私自手拉手直连，否则跨区路由会在它们之间兜圈子形成环路。<br/>',
        '    • <strong><span class="term" data-term="abr">ABR（区域边界路由器）</span> —— 跨区双语翻译官：</strong>一只脚踩在 Area 0、另一只脚踩在普通区域（Area 1/2）的交界路由器。它不把分部内部的细碎拓扑抖出去，只整理成简洁的跨区网段摘要往外传。<br/>',
        '    • <strong><span class="term" data-term="asbr">ASBR（自治系统边界路由器）</span> —— 外网海关引进员：</strong>在 OSPF 进程里敲了 <span class="term" data-term="import-route">import-route</span>，把静态路由、IS-IS 或 BGP 等外部世界网段引进到 OSPF 大家庭的边界路由器。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏢 生活类比：一秒分清 Area 0、ABR 与 ASBR</div>',
        '    <p>把全公司想成顺丰快递网：<strong>Area 0</strong> 是全国总分拨中心；<strong>Area 1 / Area 2</strong> 是各省分公司；站在总中心与省公司门口负责交接省际包裹的经理是 <strong>ABR</strong>；而在国境线把海外包裹清关引进来的海关专员就是 <strong>ASBR</strong>！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏷️ 二、不再死背编号！1 / 2 / 3 / 4 / 5 类 LSA 纸条分工总表</h2>',
        '  <p>别再觉得 <code>Type-1 ~ Type-5 LSA</code> 吓人——它们只是不同岗位写的路况便签（6 类组播 LSA 现网不用，7 类下节课 NSSA 细讲）：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>LSA 编号与名字</th><th>谁写的（生成者）</th><th>传多大范围（泛洪范围）</th><th>纸条上的大白话内容</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>1 类（Router LSA）</strong></td><td><strong>每台</strong> OSPF 路由器</td><td>仅本区域内部</td><td>“我是谁，我家门口直连了哪些网段和邻居”</td></tr>',
        '      <tr><td><strong>2 类（Network LSA）</strong></td><td>广播网班长 <span class="term" data-term="dr-bdr">DR</span></td><td>仅本区域内部</td><td>“这台交换机广播网上连着哪几台路由器兄弟”</td></tr>',
        '      <tr><td><strong>3 类（Summary LSA）</strong></td><td>交界翻译官 <span class="term" data-term="abr">ABR</span></td><td>跨区域（传出本区，不回传）</td><td>“隔壁区域有哪些网段，找我 ABR 就能去”</td></tr>',
        '      <tr><td><strong>5 类（External LSA）</strong></td><td>海关引进员 <span class="term" data-term="asbr">ASBR</span></td><td>默认全网普通区域通传</td><td>“OSPF 外部引进了哪些网段（如专线 <code>10.9.0.0/16</code>）”</td></tr>',
        '      <tr><td><strong>4 类（ASBR Summary）</strong></td><td>交界翻译官 <span class="term" data-term="abr">ABR</span></td><td>除 ASBR 所在区外的普通区</td><td>“写 5 类纸条的那位海关 ASBR 在哪儿，找我带路！”</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p><strong>💡 为什么会有 4 类 LSA？</strong>因为 1 类纸条<strong>不许出本区域</strong>！Area 2 的小路由器收到远方 ASBR 发来的 5 类纸条后，只知道有个外部网段，却不认识 ASBR 是谁（不知道往哪走）。于是站在门口的 ABR 贴心地写一张 <strong>4 类纸条</strong>告诉 Area 2：“别找了，去那位 ASBR 的路从我这走！”</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧮 三、手把手算账：外部路由 OE1 vs OE2 到底走哪条路？</h2>',
        '  <p>引入外部路由（5 类 LSA）时，有两种开销计算模式（<span class="term" data-term="ospf-external-type">OE1 与 OE2</span>）：</p>',
        '  <p>',
        '    假设 R1 去往外部网段 <code>203.0.113.0/24</code> 有两条出口：<br/>',
        '    • <strong>走 ASBR-A：</strong>R1 到 ASBR-A 的内部开销 = <code>10</code>，外部引进开销 = <code>10</code>。<br/>',
        '    • <strong>走 ASBR-B：</strong>R1 到 ASBR-B 的内部开销 = <code>100</code>，外部引进开销 = <code>5</code>。<br/>',
        '    • <strong>如果默认是 Type-2（OE2）：</strong>路由器<strong>只比外部开销</strong>！<code>5 &lt; 10</code>，于是选了其实总路程很远的 <strong>ASBR-B</strong>！（只有外部开销完全相等时，OE2 才会再比内部开销。）<br/>',
        '    • <strong>如果改成 Type-1（OE1）：</strong>路由器把<strong>内部 + 外部全部相加</strong>！ASBR-A 总开销 = <code>10 + 10 = 20</code>，ASBR-B 总开销 = <code>100 + 5 = 105</code>，于是明智地选了总路程最短的 <strong>ASBR-A</strong>！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 四、命令逐词翻译：划多区域与查看 LSDB 纸条库</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[ABR-ospf-1]</code> 划区 / <code>&lt;ABR&gt;</code> 查纸条库</div>',
        '    <pre class="cli-pre">[ABR-ospf-1] area 0\n[ABR-ospf-1-area-0.0.0.0] network 10.0.12.0 0.0.0.255\n[ABR-ospf-1] area 2\n[ABR-ospf-1-area-0.0.0.2] network 10.0.23.0 0.0.0.255</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>area 0</code> → 进入骨干区 0（接口踩进此区）</span>',
        '      <span class="cli-word-chip"><code>area 2</code> → 同时踩进分部区 2（自动成为 ABR）</span>',
        '      <span class="cli-word-chip"><code>0.0.0.255</code> → 反掩码/通配符（0 严查，255 任意）</span>',
        '    </div>',
        '    <pre class="cli-pre" style="margin-top:10px;">&lt;ABR&gt; display ospf lsdb\n[ASBR-ospf-1] import-route static type 1</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>display ospf lsdb</code> → 列出本地收藏的 1/2/3/4/5 类全部 LSA</span>',
        '      <span class="cli-word-chip"><code>type 1</code> → 把引入的外部路由改成 OE1（叠加总开销；默认不写是 OE2）</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>敲错怎么反悔？</strong>划错区域用 <code>undo network ...</code>，想退回默认 OE2 只需重新执行 <code>import-route static</code> 或 <code>undo import-route static</code>。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我不能让 Area 1 和 Area 2 直接手拉手互通，偏要绕经过 Area 0？</strong><br/>',
        '  A：因为 OSPF 在区域间采用类似“星型总部”的防环设计——ABR 不会把从非骨干区学来的 3 类路由再传回另一个非骨干区。所以没有连着 Area 0 的分部，根本收不到跨区路由！（工程上遇到历史遗留断层才不得已用虚链路临时补救。）</p>',
        '  <p><strong>Q2：1 类和 2 类 LSA 会穿越 ABR 跑到隔壁区域去吗？</strong><br/>',
        '  A：绝对不会！1 类和 2 类只在<strong>本区域内部</strong>传播，保护了跨区设备不被无关拓扑震荡波及。跨区传递靠的是 ABR 重新生成的 3 类 LSA。</p>',
        '  <p><strong>Q3：华为 <code>import-route static</code> 默认的外部开销和类型是什么？</strong><br/>',
        '  A：默认是 <strong>Type-2（OE2）</strong>、外部开销 <strong>Cost = 1</strong>、优先级 <strong>150</strong>（比内部 OSPF 的 10 低一大截）。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>防环铁律：</strong>所有非骨干区域必须连着骨干区 <strong>Area 0</strong>；ABR 连总部与分部，ASBR 负责引进外部路由。</li>',
        '    <li><strong>LSA 分工：</strong>1/2 类本区内传（每台/DR），3 类跨区摘要（ABR），5 类外部明细（ASBR），4 类指路海关（ABR）。</li>',
        '    <li><strong>OE1 vs OE2：</strong>OE2（默认）只看外部开销；OE1 计算「内部 + 外部」真实总开销，多出口时更科学。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（C2-3）：</strong>偏远小门店路由器内存快被成百上千条 5 类、3 类 LSA 撑爆了怎么办？下一节教你用 <strong>Stub、Totally Stub、NSSA「7 转 5」和路由汇总</strong>给它一键瘦身！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-2-2-ospf-lsa-calc",
      vizIntro: "点击步骤按钮，6 步一眼看穿 OSPF 多区域与 1/2/3/4/5 类 LSA 全家族：单区爆表痛点 → 1 类自报家门 → 2 类班长点名 → 3 类 ABR 跨区摘要 → 5 类外部路由与 OE1/OE2 → 4 类指路海关！",
      labId: "lab-core-2-2-ospf-lsa-calc",
      labIntro: "多区域架构师实战！① 把违规挂在 Area 1 身后的 Area 2 正确接入 Area 0；② 匹配 1/2/3/4/5 类 LSA 各自职责；③ 算清 OE1 与 OE2 选哪条出口更合理！",
      quizzes: [
        {
          q: "关于 OSPF 多区域设计中的防环铁律，下列组网方式完全符合规范的是？",
          options: [
            "所有非骨干区域（Area 1、Area 2 等）都必须直接与骨干区域 Area 0 相连",
            "把 Area 2 只挂在 Area 1 后面，不必连接 Area 0",
            "为了省事，把全公司 600 台跨省路由器全塞进 Area 0 里",
            "不允许一台路由器同时拥有属于 Area 0 和 Area 1 的接口"
          ],
          answer: 0,
          explain: "OSPF 多区域防环核心铁律：Area 0 是全网唯一总枢纽，所有非骨干区域必须直接连接到 Area 0（中间由 ABR 衔接），否则无法正常传递跨区路由。"
        },
        {
          q: "在 OSPF 的 LSA 家族中，专门由交界翻译官 ABR 生成、用来告诉其他区域「那位引进外网的海关 ASBR 在哪里」的纸条是？",
          options: [
            "1 类 Router LSA",
            "2 类 Network LSA",
            "4 类 ASBR-Summary LSA",
            "5 类 AS-External LSA"
          ],
          answer: 2,
          explain: "因为 1 类 LSA 不能跨区域传播，其他区域的路由器看到 5 类外部路由却不知道 ASBR 的位置，必须靠 ABR 生成 **4 类 ASBR-Summary LSA** 指路！"
        },
        {
          q: "路由器 R1 去往外部网段 `203.0.113.0/24` 有两条路径：经 ASBR-A（内部开销 10，外部开销 10）与经 ASBR-B（内部开销 100，外部开销 5）。若两条外部路由均为 `OE1`（Type-1），R1 会选谁？",
          options: [
            "ASBR-B，因为外部开销 5 小于 10",
            "ASBR-A，因为 OE1 计算总开销（10+10=20 < 100+5=105）",
            "两条都选做等价负载分担",
            "都不选，因为内部开销不能超过 50"
          ],
          answer: 1,
          explain: "**OE1（Type-1）**把内部开销与外部开销相加算总账：ASBR-A 总开销 20 远小于 ASBR-B 的 105，因此选 ASBR-A；只有 **OE2（Type-2）** 才只比较外部开销！"
        },
        {
          q: "在华为设备的多区域 OSPF 网络中，下列哪两类 LSA 的泛洪范围严格被限制在「本区域内部」，绝对不会穿越 ABR 传到隔壁区域？",
          options: [
            "1 类（Router LSA）和 2 类（Network LSA）",
            "3 类（Summary LSA）和 5 类（External LSA）",
            "4 类（ASBR-Summary）和 5 类（External LSA）",
            "只有 5 类 LSA 不会穿越 ABR"
          ],
          answer: 0,
          explain: "1 类和 2 类 LSA 描述的是本区域内部精细拓扑，仅在本区域内泛洪；跨区通告网段摘要的是 3 类 LSA，全网普通区域通传外部路由的是 5 类 LSA。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * C2-3：Stub / Totally Stub / NSSA「7 转 5」与 ABR/ASBR 路由汇总
     * ====================================================================== */
    {
      id: "core-2-3-ospf-special-summary",
      order: 11.3,
      code: "C2-3",
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 20 分钟",
      sourceRef: "HCIP-Datacom Core V1.0 · 第2章 OSPF 特殊区域与路由汇总",
      title: "拯救小门店路由器内存 —— Stub、Totally Stub、NSSA「7 转 5」与 ABR/ASBR 路由汇总",
      subtitle: "偏远小门店出门只有一条路，干嘛让它背几百条外网明细？用四大省流法宝把 LSDB 压缩成 1 条默认路，顺便通关 5 关排障沙盘！",
      oneGoal: "一句话目标：分清 Stub / Totally Stub / NSSA / Totally NSSA 的拦截范围与暗号铁律，掌握 NSSA「7 转 5」以及 ABR/ASBR 路由汇总命令。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>',
        '  <p>上一节（<code>C2-2</code>）我们认识了 1/2/3/4/5 类 LSA 和 <span class="term" data-term="area0">Area 0</span>、<span class="term" data-term="abr">ABR</span>、<span class="term" data-term="asbr">ASBR</span>。但你很快会发现一个大痛点：总部 ASBR 引进的 <strong>5 类外部 LSA</strong> 默认会灌进每一个普通分部！偏远小门店（Area 2 的低配小路由器 R1）出门只有华山一条路（找 ABR），却被迫背着几百条外部明细和十几个分部的 3 类摘要，内存直接报警红灯！今天我们祭出<strong>四大瘦身法宝</strong>彻底拯救它！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>✂️ 一、零前置拆解：Stub、Totally Stub、NSSA 与路由汇总</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>区域类型</th><th>挡掉哪些纸条</th><th>留什么默认路由</th><th>能有本地 ASBR 吗？</th><th>配置铁律口诀</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>普通区域</strong></td><td>不挡（1/2/3/4/5 全收）</td><td>无自动默认路</td><td>✅ 可以（发 5 类）</td><td>默认模式，小设备易爆内存</td></tr>',
        '      <tr><td><strong><span class="term" data-term="stub">Stub 末节区</span></strong></td><td>挡 <strong>4 类、5 类</strong></td><td>ABR 发 <strong>3 类</strong> <code>0.0.0.0/0</code></td><td>❌ 严禁有 ASBR</td><td>本区<strong>所有路由器</strong>都配 <code>stub</code></td></tr>',
        '      <tr><td><strong><span class="term" data-term="totally-stub">Totally Stub</span></strong></td><td>挡 <strong>3、4、5 类</strong></td><td>ABR 发 <strong>3 类</strong> <code>0.0.0.0/0</code></td><td>❌ 严禁有 ASBR</td><td>区内配 <code>stub</code>，<strong>仅 ABR</strong> 配 <code>stub no-summary</code></td></tr>',
        '      <tr><td><strong><span class="term" data-term="nssa">NSSA 非纯末节</span></strong></td><td>挡外来 <strong>4、5 类</strong></td><td>ABR 发 <strong>7 类</strong> <code>0.0.0.0/0</code></td><td>✅ <strong>可以！发 7 类</strong></td><td>本区<strong>所有路由器</strong>都配 <code>nssa</code>，ABR 自动「7 转 5」</td></tr>',
        '      <tr><td><strong>Totally NSSA</strong></td><td>挡外来 <strong>3、4、5 类</strong></td><td>ABR 发 <strong>3 类</strong> <code>0.0.0.0/0</code></td><td>✅ 可以！发 7 类</td><td>区内配 <code>nssa</code>，<strong>仅 ABR</strong> 配 <code>nssa no-summary</code></td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍱 生活类比：帮分部小保安瘦身</div>',
        '    <p><strong>Stub：</strong>“海外代购清单（4/5 类）别往我这寄了，有人寄国外我都交给总管（ABR）。”<br/><strong>Totally Stub：</strong>“省内其他分部明细（3 类）也别寄了！只留总管一张默认名片就行。”<br/><strong>NSSA：</strong>“总部海外清单照样别寄，但我们分部自己开了个小口岸（本地 ASBR），先开 7 号内部特批条，出区时总管（ABR）帮我换成 5 号全国通行证！”</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚨 二、手把手推演：三条高压线 +「7 转 5」+ 路由汇总</h2>',
        '  <p><strong>① Stub 与 NSSA 的暗号高压线（<span class="term" data-term="ospf-e-bit">E-bit / N-bit</span>）：</strong><br/>',
        '    • 普通区域 Hello 暗号：<code>E=1, N=0</code>。<br/>',
        '    • Stub / Totally Stub 暗号：<code>E=0, N=0</code>。只改 ABR 没改区内 R1？<strong>暗号对不上，邻居当场断交！</strong><br/>',
        '    • NSSA / Totally NSSA 暗号：<code>E=0, N=1</code>。同样必须本区全员一起配 <code>nssa</code>！<br/>',
        '    • <strong>铁律：总部骨干 <code>Area 0</code> 永远禁止配成 Stub 或 NSSA！</strong>',
        '  </p>',
        '  <p><strong>② <span class="term" data-term="nssa">NSSA</span>「7 转 5」是怎么接力的？</strong><br/>',
        '    假设 Area 1 里的 R5 接了一条本地合作方专线 <code>10.0.5.0/24</code>（它是本地 ASBR），而 Area 1 又是 NSSA 区：R5 生成 <strong>7 类 LSA</strong> 只在 Area 1 内传播 → 传到 Area 1 的 ABR（R4）时，R4 自动把 7 类<strong>翻译成标准的 5 类 LSA</strong> 发进 Area 0 → 总部和其他普通区域顺畅学会 <code>10.0.5.0/24</code>！（若一个 NSSA 区有多台 ABR，由 Router-ID 更大的那台负责 7 转 5。）',
        '  </p>',
        '  <p><strong>③ <span class="term" data-term="route-summary">路由汇总</span>铁律 ——「谁写的纸条找谁打包！」</strong><br/>',
        '    • 把 <code>172.16.0.0/24 ~ 172.16.3.0/24</code> 四条<strong>跨区 3 类纸条</strong>打包成 <code>172.16.0.0/22</code>：<strong>找 ABR 配 <code>abr-summary</code></strong>。<br/>',
        '    • 把四条<strong>外部 5 类纸条</strong>打包成 1 条大网段：<strong>找 ASBR（或负责 7 转 5 的 NSSA ABR）配 <code>asbr-summary</code></strong>。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⌨️ 三、命令逐词翻译：特区瘦身与路由汇总</h2>',
        '  <div class="cli-decode-card">',
        '    <div class="cli-decode-head">📍 所在视图：<code>[R-ospf-1-area-0.0.0.2]</code>（对应区域视图）</div>',
        '    <pre class="cli-pre"># 1) Totally Stub：区内 R1 配 stub；仅 ABR R3 配 stub no-summary\n[R1-ospf-1-area-0.0.0.2] stub\n[R3-ospf-1-area-0.0.0.2] stub no-summary\n\n# 2) NSSA：Area 1 所有路由器（R4 与 R5）都配 nssa\n[R4-ospf-1-area-0.0.0.1] nssa\n[R5-ospf-1-area-0.0.0.1] nssa\n\n# 3) 汇总：3 类找 ABR，5 类找 ASBR\n[R3-ospf-1-area-0.0.0.2] abr-summary 172.16.0.0 255.255.252.0\n[R2-ospf-1] asbr-summary 192.168.0.0 255.255.252.0</pre>',
        '    <div class="cli-word-list">',
        '      <span class="cli-word-chip"><code>stub</code> → 把区域设为末节区（拒收 4/5 类）</span>',
        '      <span class="cli-word-chip"><code>no-summary</code> → 仅在 ABR 上敲，把 3 类明细也一起拦住</span>',
        '      <span class="cli-word-chip"><code>nssa</code> → 非纯末节区（允许本地 7 类 + ABR 7 转 5）</span>',
        '      <span class="cli-word-chip"><code>abr-summary</code> → 在区域视图下汇总 3 类跨区路由</span>',
        '      <span class="cli-word-chip"><code>asbr-summary</code> → 在 OSPF 进程视图下汇总 5 类外部路由</span>',
        '    </div>',
        '    <p style="margin:8px 0 0; font-size:0.9rem;">💡 <strong>敲错怎么反悔？</strong>分别在对应视图下加 <code>undo</code>（如 <code>undo stub</code>、<code>undo nssa</code>、<code>undo abr-summary ...</code>）。</p>',
        '  </div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么 Totally Stub 只需要在 ABR 上加 <code>no-summary</code>，区里其他路由器不用加？</strong><br/>',
        '  A：因为 3 类 LSA 本来就是由 ABR 负责往区里转发的！把关的门卫（ABR）不放 3 类进来就行了，Hello 暗号位依然是 <code>E=0, N=0</code>，所以区内小路由器只需配普通 <code>stub</code>，双方照样顺利建邻。</p>',
        '  <p><strong>Q2：在普通 NSSA 区域（没加 no-summary）里，ABR 会自动下发 7 类默认路由 <code>0.0.0.0/0</code> 吗？</strong><br/>',
        '  A：会的！华为设备在普通 NSSA 的 ABR 上会自动下发一条 7 类默认路由（<code>0.0.0.0/0</code>）给区内设备出网；而如果配成 <strong>Totally NSSA</strong>（<code>nssa no-summary</code>），ABR 就会改为下发一条 <strong>3 类默认路由</strong>。</p>',
        '  <p><strong>Q3：在 <code>abr-summary</code> 汇总完之后，如果下面某一条小网段网线断了，还会惊动总部重算吗？</strong><br/>',
        '  A：只要汇总大网段里还有其他存活的子网，这条汇总路由就纹丝不动，完美把闪断震荡关在了区域内部！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <strong>🎯 一页纸带走（3 条核心收获）</strong>',
        '  <ul>',
        '    <li><strong>Area 0 禁配特区</strong>；Stub（全员 <code>E=0</code>）禁 ASBR；Totally Stub 仅在 ABR 加 <code>no-summary</code> 极致省流。</li>',
        '    <li>分部既有省流需求又有本地外部专线，必须用 <strong>NSSA</strong>（全员 <code>nssa</code>），靠 <strong>7 类 → ABR 转 5 类</strong>通告全网。</li>',
        '    <li>汇总口诀：<strong>3 类找 ABR 配 <code>abr-summary</code>，5 类找 ASBR 配 <code>asbr-summary</code></strong>。</li>',
        '  </ul>',
        '  <p><strong>👉 下节课预告（WP-06 · C3-1）：</strong>攻克 OSPF 全家桶！下一站认识运营商骨干网最偏爱的另一位链路状态猛将——<strong>IS-IS 与它奇特的 NET 地址</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-core-2-3-ospf-special-summary",
      vizIntro: "点击步骤按钮，6 步直观追踪 LSA 纸条在 ABR 大门处如何被拦截或完成「7 转 5」：普通区 R1 爆红灯 → Stub → Totally Stub → NSSA 7 类 → ABR「7 转 5」→ 路由汇总打包！",
      labId: "lab-core-2-3-ospf-special-summary",
      labIntro: "终极综合排障！Area 2 的小路由器 R1 内存上限仅 3 条，Area 1 的 R5 接了一条本地外部专线 10.0.5.0/24。亲手配好 Totally Stub、NSSA、路由汇总并守住 Area 0，把全网调成 100% 绿灯！",
      quizzes: [
        {
          q: "网管把 Area 2 的 ABR（R3）配成了 `stub`，但还没来得及去区内小路由器 R1 上配 `stub`，此时会出现什么现象？",
          options: [
            "R1 会自动同步变成 Stub，邻居保持 Full",
            "R1 与 R3 的 Hello 报文 E-bit 暗号不一致（一端 E=0，一端 E=1），OSPF 邻居当场断开",
            "总部骨干区域 Area 0 会立刻瘫痪重启",
            "R3 会自动把所有 5 类路由改写成 7 类路由发给 R1"
          ],
          answer: 1,
          explain: "同一 Stub 区域内的所有路由器必须在 Hello Options 字段保持相同的 E-bit（E=0）。只配一端会导致暗号不匹配，邻居立刻中断！"
        },
        {
          q: "Area 2 配成普通 Stub 后依然被其他分部发来的多条 3 类跨区 LSA 塞满了内存。为了把 3 类明细也一并拦住只留 1 条默认路由，最标准的做法是？",
          options: [
            "把总部 Area 0 也改成 Stub 区域",
            "在 Area 2 的 ABR（R3）上改为配置 `stub no-summary`（Totally Stub），R1 保持 `stub` 即可",
            "把 R1 所有网口改成静默接口",
            "在 R3 上敲 `asbr-summary 0.0.0.0 0.0.0.0`"
          ],
          answer: 1,
          explain: "Totally Stub 只需在守门 ABR 上配置 `stub no-summary`（区内路由器保持 `stub` 即可），就能阻挡 3/4/5 类全部明细，只注入唯一 1 条 3 类默认路由 `0.0.0.0/0`。"
        },
        {
          q: "分部 Area 1 既想挡住总部灌来的海量 5 类外部路由，但区内 R5 自己又引入了一条本地合作方专线 `10.0.5.0/24` 需要让总部访问。应该把 Area 1 配成什么类型？",
          options: [
            "普通 Stub 区域",
            "Totally Stub 区域",
            "NSSA 区域（全区路由器配 `nssa`，R5 发 7 类，由 ABR 自动「7 转 5」发往 Area 0）",
            "强制把 Area 1 的区域号改成 Area 0"
          ],
          answer: 2,
          explain: "Stub/Totally Stub 严禁存在本地 ASBR。NSSA 既挡住外来 4/5 类 LSA，又允许本地 ASBR（R5）发 7 类 LSA，并由 ABR 自动翻译为 5 类 LSA 通告全网。"
        },
        {
          q: "关于 OSPF 特殊区域禁忌与路由汇总命令，下列哪一项说法完全正确？",
          options: [
            "骨干区域 Area 0 绝不能配成 Stub；汇总 3 类找 ABR 用 `abr-summary`，汇总 5 类找 ASBR 用 `asbr-summary`",
            "只要在 ABR 上敲 `abr-summary`，就能顺便把全网 5 类外部路由也全部汇总",
            "Area 1 与 Area 2 可以同时配成 Stub 后直接绕过 Area 0 建邻",
            "路由汇总必须在每一台末端小路由器上单独配置"
          ],
          answer: 0,
          explain: "谨记两条铁律：① Area 0 绝对不能做 Stub/NSSA；②「谁生成的纸条找谁打包」——3 类找 ABR 配 `abr-summary`，5 类找 ASBR（或 NSSA 7 转 5 的 ABR）配 `asbr-summary`。"
        }
      ],
      bossChallenge: {
        title: "🎮 毕业实战沙盘：OSPF LSA 外科医生（5 关真机拓扑排障）",
        desc: "恭喜！之前让你一头雾水的满屏专业黑话，现在你已经全部学懂了。去 5 关排障沙盘里检验成果吧（注：该沙盘游戏仅在本地同时部署 games/ 目录时可直接打开）：",
        href: "../games/ospf-lsa-surgeon/game/index.html?lang=zh-CN",
        tips: [
          "第 1 关（DR 与静默口）：先把接服务器的口点成「静默口」，再把核心路由器 R4 优先级调到 255，最后点 R1「重置 OSPF」触发重新选班长，点底部「提交泛洪」。",
          "第 2 关（Stub 省流）：Area 2 的 R1 和 R3(ABR) 两端都要切成 Stub（保持 Hello 暗号一致），千万别动 Area 0。",
          "第 3 关（Totally Stub）：普通 Stub 还是嫌多，点 ABR R3 切成 Totally Stub（stub no-summary），把跨区 3 类消息也折叠成 1 条默认路。",
          "第 4 关（NSSA 7转5）：Area 1 里 R5 自己接了外部网段，不能用 Stub！把 R4 和 R5 双端都切成 NSSA。",
          "第 5 关（全网综合汇总）：Area 2 配 Totally Stub + Area 1 配 NSSA + 在 ABR R3 开区域间汇总 + 在 ASBR R2 开外部汇总！"
        ]
      }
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
