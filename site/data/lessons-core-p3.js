/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch C (Ch06 交换技术核心：RSTP、MSTP 与堆叠集群)
 * 对应课程：order 15 (hcip-switching-core)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "rstp",
      term: "RSTP 快速生成树",
      aliases: ["RSTP", "802.1w", "快速生成树"],
      full: "Rapid Spanning Tree Protocol（快速生成树协议，IEEE 802.1w）",
      stage: "HCIP-Core",
      oneLiner: "老版 STP 断线或新插网线要傻等 30~50 秒才能通；RSTP 通过细化端口角色（新增 Alternate 替补根口与 Backup 备份指定口）、精简端口状态，并引入 P/A 极速握手协商，把故障收敛压进 1 秒以内。",
      analogy: "老 STP 就像开店前必须在门口罚站发呆 30 秒确认没人乱跑才敢开门；RSTP 则是配了专业对讲机——前后岗哨一秒钟对好暗号直接抬杆放行！"
    },
    {
      key: "pa-handshake",
      term: "P/A 快速协商机制",
      aliases: ["P/A", "P/A机制", "Proposal/Agreement"],
      full: "Proposal / Agreement Mechanism（RSTP 提议/确认同步握手）",
      stage: "HCIP-Core",
      oneLiner: "RSTP 实现秒级转发的王牌武器：上游交换机主动发 Proposal（提议）问「我能不能马上转发？」；下游先临时锁住自己其他非边缘端口防止环路，然后秒回 Agreement（确认），双方接口当场跳进 Forwarding 转发态，彻底告别干等 30 秒定时器！",
      analogy: "就像铁路调度员改用「电话双确认发车」——上游喊“清道完毕我要发车（Proposal）”，下游立刻锁好旁边岔道并回“确认安全请通行（Agreement）”，列车一秒发车不用傻等红灯倒计时！"
    },
    {
      key: "edge-port",
      term: "边缘端口（Edge Port）",
      aliases: ["Edge Port", "edged-port", "边缘端口"],
      full: "RSTP Edge Port（连接终端电脑而非交换机的边缘端口）",
      stage: "HCIP-Core",
      oneLiner: "专门配在「只插电脑、打印机、服务器」的接入交换机网口上（命令 `stp edged-port enable`）。因为它不可能接出二层环路，电脑开机或插网线时绕过等待期立刻进入转发状态；且终端上下线不再惊动全网清空 MAC 表。",
      analogy: "就像小区里的「住户入户门」——不会通向环形走廊，所以业主回家直接刷卡秒进，没必要每次开门都拉响全楼防环警报！（万一有人手贱在边缘口私插小交换机收到 BPDU，它会自动退回普通端口保护网络。）"
    },
    {
      key: "alt-backup-port",
      term: "Alternate 与 Backup 端口",
      aliases: ["Alternate", "Backup", "AP端口", "BP端口"],
      full: "Alternate Port & Backup Port（RSTP 两种预备阻塞角色）",
      stage: "HCIP-Core",
      oneLiner: "RSTP 把老 STP 笼统的「阻塞口」精细拆成两个有备无患的角色：Alternate（替补口）是去往根桥的「备用上行路线」，主根口一断它秒顶上；Backup（备份口）是连在同一网段上的「备用指定口」，主指定口挂了再由它接班。",
      analogy: "Alternate 就像你导航里存好的「第二条备选高速入口」——主高速堵死立刻拐进去；Backup 则是同一家餐厅门口的「副收银员」——主收银员去上厕所时，他立马顶替上岗。"
    },
    {
      key: "mstp",
      term: "MSTP 多生成树",
      aliases: ["MSTP", "802.1s", "多生成树", "MSTI"],
      full: "Multiple Spanning Tree Protocol（多生成树协议，IEEE 802.1s）",
      stage: "HCIP-Core",
      oneLiner: "解决单生成树「备用光纤常年闲置吃灰」的绝招：把不同 VLAN 塞进不同的生成树实例（比如 VLAN 10 进 Instance 1、VLAN 20 进 Instance 2），让每个实例拥有独立的根桥与阻塞口——既防住环路，又让左右两条昂贵光纤平时各自满负荷干活！",
      analogy: "就像把双向双车道改成「分时分区专用道」——财务部车队（VLAN 10）平时走左桥、研发部车队（VLAN 20）平时走右桥，两座桥都不闲置；一旦左桥塌了，财务部车队自动借右桥绕行！"
    },
    {
      key: "istack-css",
      term: "iStack 堆叠与 CSS 集群",
      aliases: ["iStack", "CSS", "堆叠", "集群", "交换机虚拟化"],
      full: "Intelligent Stack & Cluster Switch System（华为盒式堆叠与框式集群技术）",
      stage: "HCIP-Core",
      oneLiner: "用专用高速线缆把两台或多台物理交换机「逻辑合体」成一台超大号交换机（盒式叫 iStack，框式叫 CSS）：管理只需登一个 IP，下联接入交换机把连向左、右两台主机的光纤捆成一根「跨设备 Eth-Trunk」——物理上有冗余，逻辑上是单线直连，彻底告别二层环路，无需靠 STP 堵端口！",
      analogy: "就像把两台双核电脑用高速神经线焊成「一台大脑指挥的四核超级工作站」——对面楼拉来两根网线分别插在左机和右机上，但在逻辑视角眼里就是「一条加粗双车道大马路」，既不怕环路又断一根不断网！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-switching-core",
      order: 15,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 20 分钟",
      sourceRef: "HCIP-Datacom-Core V1.0 · 第6章 交换技术核心：RSTP、MSTP 与堆叠集群",
      title: "告别断线傻等 50 秒与光纤吃灰：RSTP 秒级自愈、MSTP 分流与 iStack/CSS 堆叠合体",
      subtitle: "企业核心交换的三大进化绝招：从「能防环」升级到「1 秒自愈、双线跑满、物理冗余逻辑无环」",
      oneGoal: "一句话目标：吃透 RSTP 的 P/A 握手与边缘端口秒通技巧，学会用 MSTP 让两条上行光纤分工不闲置，并理解 iStack/CSS 堆叠 + 跨设备 Eth-Trunk 为什么能彻底摆脱 STP 阻塞。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>⏱️ 一、老版 STP 的两大痛点：一断线就「罚站」30~50 秒！</h2>',
        '  <p>',
        '    在 HCIA 阶段我们学过 <span class="term" data-term="stp">STP 生成树</span>：只要交换机多插一根备用网线，它就能自动堵掉一个口防止二层广播风暴。但真到了几百人的大公司里，传统 STP 马上露出两个让人抓狂的短板：',
        '  </p>',
        '  <p>',
        '    <strong>痛点 1 · 太慢！</strong>老 STP 没有快速握手，端口从阻塞切换到转发，必须老老实实走完 <code>Listening（15秒）→ Learning（15秒）→ Forwarding</code>，加上故障老化等待 <code>Max Age（20秒）</code>，<strong>断一根光纤全公司要断网 30~50 秒！</strong>连员工开机插网线都要傻等半分钟才能领到 IP。<br/>',
        '    <strong>痛点 2 · 浪费！</strong>整栋楼几十个 <span class="term" data-term="vlan">VLAN</span> 全部共用<strong>同一棵生成树</strong>：左光纤永远跑 100% 流量，右光纤常年被堵死在旁边吃灰，花双倍光纤钱只用到一半带宽！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🐢 生活类比：老式交通红绿灯 vs 智能联调快速路</div>',
        '    <p><strong>老 STP</strong> 就像没有传感器的死板老红灯——哪怕前面根本没车，也必须傻等倒计时 30 秒才肯变绿；而且两条跨江大桥它永远只开左桥、把右桥封着吃灰！接下来要登场的 <strong>RSTP、MSTP、iStack/CSS</strong>，就是专门来解决「慢」和「浪费」的三大升级神器。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚡ 二、第一招 RSTP：P/A 极速握手 + 边缘端口 + 角色细分</h2>',
        '  <p>',
        '    <span class="term" data-term="rstp">RSTP（快速生成树，802.1w）</span> 把老 STP 的 5 种端口状态砍成极简的 3 种（<code>Discarding</code> 丢弃 / <code>Learning</code> 学习 / <code>Forwarding</code> 转发），并靠下面三板斧把收敛压缩到<strong>亚秒级（1 秒以内）</strong>：',
        '  </p>',
        '  <p>',
        '    • <strong><span class="term" data-term="pa-handshake">P/A 快速协商机制</span>：</strong>在点对点全双工链路上，两台 <span class="term" data-term="switch">交换机</span> 不再干等 30 秒！上游发 <code>Proposal</code>（我要立刻转发），下游先同步锁住自己其他非边缘端口防环，然后秒回 <code>Agreement</code>，双方端口当场进入 <code>Forwarding</code>！<br/>',
        '    • <strong><span class="term" data-term="edge-port">边缘端口（Edge Port）</span>：</strong>接员工电脑、打印机的网口绝不会接出环路！敲一句 <code>stp edged-port enable</code>，电脑插线立刻秒通，且员工下班关机拔网线不再触发全网刷新 <span class="term" data-term="mac">MAC</span> 地址表！<br/>',
        '    • <strong>精细角色（<span class="term" data-term="alt-backup-port">Alternate 与 Backup</span>）：</strong>把以前笼统的阻塞口拆明——<code>Alternate</code> 是去往根桥的「备用上行路」，主根口一挂无需重新选举直接秒切；<code>Backup</code> 是同一网段的「备用指定口」，随时顶替故障主口。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚖️ 三、第二招 MSTP：多个 VLAN 分走不同实例，拒绝备用光纤吃灰！</h2>',
        '  <p>',
        '    <span class="term" data-term="rstp">RSTP</span> 解决了「慢」，但还是只有一棵树，右边的光纤依然吃灰。于是 <span class="term" data-term="mstp">MSTP（多生成树，802.1s）</span> 登场了！它的思路聪明极了——<strong>把不同 <span class="term" data-term="vlan">VLAN</span> 绑进不同的生成树实例（Instance）</strong>，不同实例选不同的根桥：',
        '  </p>',
        '  <p>',
        '    • <strong>Instance 1（绑定 VLAN 10 办公/财务）：</strong>把左边核心 <code>SW1</code> 设为主根桥，流量走左光纤，右边口只对 VLAN 10 阻塞作为备胎。<br/>',
        '    • <strong>Instance 2（绑定 VLAN 20 研发/视频）：</strong>把右边核心 <code>SW2</code> 设为主根桥，流量走右光纤，左边口只对 VLAN 20 阻塞作为备胎。<br/>',
        '    结果就是：<strong>平时左、右两条 <span class="term" data-term="trunk">Trunk</span> 光纤同时跑满干活（负载均衡）</strong>；万一左边核心突然断电，VLAN 10 秒级借右边光纤绕行，业务零中断！注意同域（Region）内所有交换机的 <strong>域名、修订号、VLAN-实例映射表必须一模一样</strong>。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧩 四、第三招 iStack / CSS 堆叠集群：两台变一台，直接消灭二层环路！</h2>',
        '  <p>',
        '    工程师忍不住终极一问：<em>「既然生成树堵端口这么折腾，能不能干脆让拓扑里<strong>连环路都不存在</strong>？」</em> 答案就是现代大型园区核心标配——<strong><span class="term" data-term="istack-css">iStack（盒式堆叠）/ CSS（框式集群）</span></strong>！',
        '  </p>',
        '  <p>',
        '    用专用高速堆叠线把物理上的 <code>SW1</code> 和 <code>SW2</code> 捆成<strong>逻辑上的一台超级交换机</strong>（共用一个管理 IP、一张转发表）。下面接入交换机 <code>SW3</code> 向上连向 <code>SW1</code> 和 <code>SW2</code> 的两根光纤，就可以直接捆绑成一个<strong>跨设备 Eth-Trunk 链路聚合组</strong>！在逻辑视角里，三角形变成了干净的「一根双倍宽直线」——<strong>零环路、不用靠 STP 堵口、带宽直接翻倍、断一根光纤毫秒切换！</strong>',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>核心技术</th>',
        '        <th>故障切换速度</th>',
        '        <th>两条上行光纤利用率</th>',
        '        <th>典型适用场景</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td>传统 <span class="term" data-term="stp">STP</span></td>',
        '        <td>30 ~ 50 秒（业务明显中断）</td>',
        '        <td>50%（一条永远阻塞吃灰）</td>',
        '        <td>仅老旧遗留设备兼容</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="rstp">RSTP</span></td>',
        '        <td>亚秒级（&lt;1s，P/A 握手）</td>',
        '        <td>50%（仍是单生成树）</td>',
        '        <td>小型单核心/纯二层快速收敛</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="mstp">MSTP</span></td>',
        '        <td>亚秒级（继承 RSTP）</td>',
        '        <td>100%（按 VLAN 实例分走左右）</td>',
        '        <td>多 VLAN 独立双核心无堆叠园区</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="istack-css">iStack / CSS</span> + Eth-Trunk</td>',
        '        <td>毫秒级（链路聚合硬件切换）</td>',
        '        <td>100%（逻辑无环，带宽叠加）</td>',
        '        <td>现代大中型企业核心/汇聚标配</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>求快上 <strong><span class="term" data-term="rstp">RSTP</span></strong>（靠 <span class="term" data-term="pa-handshake">P/A 握手</span> + 接电脑开 <span class="term" data-term="edge-port">边缘端口</span>），求双线不闲置上 <strong><span class="term" data-term="mstp">MSTP</span></strong>（VLAN 10 走左实例 1、VLAN 20 走右实例 2），想彻底告别环路与堵端口就上 <strong><span class="term" data-term="istack-css">iStack / CSS 堆叠</span> + 跨设备 Eth-Trunk</strong>！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-rstp-mstp-istack",
      vizIntro: "切换下方四个演进阶段，亲眼看着同一套三角园区拓扑如何从「老 STP 傻等 50 秒、右线吃灰」一路进化成「RSTP 秒切 → MSTP 双线分流 → iStack/CSS 合体彻底去环路」。",
      labId: "lab-mstp-edge-stack",
      labIntro: "亲手调优这栋大楼的核心交换网：给接电脑网口开边缘端口、配好 MSTP 实例 1/2 实现双线负载分担，最后升级 iStack/CSS 堆叠 + 跨设备 Eth-Trunk 跑一次断线自愈压测！",
      quizzes: [
        {
          q: "1. 员工反映「刚开机或把笔记本网线插到接入交换机上，总要等 30 秒左右才能连上网，而且邻桌拔网线还偶发全楼闪烁」。在 RSTP 网络里，最直接有效的优化命令是？",
          options: [
            "把交换机所有光纤全部拔掉改成无线 Wi-Fi",
            "在连接终端电脑的接入端口上开启边缘端口：`stp edged-port enable`",
            "把交换机生成树模式退回最古老的 `stp mode stp`",
            "把所有员工电脑的默认网关都改成 `0.0.0.0`"
          ],
          answer: 1,
          explain: "接终端电脑的端口不会接出环路！配置 `stp edged-port enable` 后，网口插线绕过等待期立刻进入转发状态，而且终端上下线不再触发拓扑变更（TC）去冲刷全网 MAC 表。"
        },
        {
          q: "2. 在 RSTP 中，点对点链路上的两台交换机为什么不需要像老 STP 那样干等 30 秒的 `Listening + Learning` 定时器就能直接进入转发态？",
          options: [
            "因为 RSTP 会偷偷把网线变成路由器三层接口",
            "因为 RSTP 引入了 `P/A（Proposal / Agreement）` 握手同步机制，下游临时阻塞非边缘口防环后秒回确认，双方端口立即转发",
            "因为 RSTP 允许网络里先发生 5 秒广播风暴再慢慢治",
            "因为交换机硬件自动把 MAC 地址全部删光了"
          ],
          answer: 1,
          explain: "`P/A 快速协商机制` 是 RSTP 亚秒级收敛的灵魂：上游提议立刻转发（Proposal），下游先把除边缘口以外的其他端口暂时 Sync 阻塞防环再回复 Agreement，确认无环后双方一秒跳进 Forwarding。"
        },
        {
          q: "3. 某公司使用双汇聚 + 接入三角组网，有 `VLAN 10`（财务）和 `VLAN 20`（研发）两个大部门。若想平时两条上行光纤**同时干活负载均衡**、断一根还能自动互备，在不使用堆叠的前提下应选哪种配置思路？",
          options: [
            "保持默认单一 STP/RSTP，所有 VLAN 全部挤在 Instance 0 只走左边",
            "启用 `MSTP`：将 VLAN 10 映射到 Instance 1（左核 SW1 做根），VLAN 20 映射到 Instance 2（右核 SW2 做根），并确保同域设备域配置一致",
            "直接关掉 STP (`stp disable`) 让两条光纤自由广播",
            "把 VLAN 10 和 VLAN 20 合并成一个大广播域不隔离"
          ],
          answer: 1,
          explain: "`MSTP` 通过「多实例多根桥」打破单生成树瓶颈：VLAN 10 走左线（Instance 1）、VLAN 20 走右线（Instance 2），两条上行 100% 利用；切记同 MST 域内交换机的域名、修订级别和映射表必须完全一致。"
        },
        {
          q: "4. 现代大型园区核心交换机普遍采用 `iStack / CSS` 堆叠集群，再配合下联的**跨设备 Eth-Trunk**。它相比传统 STP / MSTP 最大的架构优势是？",
          options: [
            "把多台交换机逻辑合体成一台，三角形变成单一逻辑链路，从根本上消除二层环路且所有光纤带宽叠加、毫秒切换",
            "可以省掉所有交换机电源线，靠网线自己发电",
            "把 IPv4 地址自动升级成 IPv6 地址",
            "必须保留一条光纤长期阻塞备用才算高可靠"
          ],
          answer: 0,
          explain: "`iStack`（盒式堆叠）和 `CSS`（框式集群）把两台物理交换机融合成一台逻辑设备，跨设备 `Eth-Trunk` 既保留了物理双机双链冗余，又消除了二层逻辑环路，无需 STP 堵口、带宽直接翻倍、故障切换达毫秒级。"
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
