/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 2 章（WP-01）以太交换全套保姆微课（2-1 ~ 2-4）
 * 课序前移说明：本模块已前移至「IP 互联与 VLAN 间路由」之前，彻底解决“先讲 VLAN 间路由后讲 VLAN”的顺序倒挂。
 * 零跳跃顺序：2-1 VLAN与Access → 2-2 802.1Q/PVID/Trunk → 2-3 STP生成树防环 → 2-4 Eth-Trunk链路聚合
 */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "broadcast-domain",
      term: "广播域 (Broadcast Domain)",
      aliases: ["广播域", "Broadcast Domain"],
      full: "Broadcast Domain（广播报文能吼到的最大范围）",
      stage: "HCIA",
      oneLiner: "一台电脑吼一嗓子广播（比如 ARP 找网关、DHCP 领 IP），所有能听见这一嗓子的电脑集合就是同一个广播域。默认情况下，一台二层交换机所有网口都在同一个大广播域里，必须靠 VLAN 或路由器才能把它隔小。",
      analogy: "就像一个没隔音墙的大礼堂——台上一个人拿喇叭喊“谁叫张三”，全礼堂 500 人全都得被迫停下手头工作听一遍；用 VLAN 隔成 5 个小会议室后，每个房间只听自己屋里的广播。"
    },
    {
      key: "broadcast-storm",
      term: "二层广播风暴 (Broadcast Storm)",
      aliases: ["广播风暴", "Broadcast Storm", "二层环路"],
      full: "Layer 2 Broadcast Storm（二层环路导致的广播无限复制崩溃）",
      stage: "HCIA",
      oneLiner: "两台或多台交换机之间如果多插了线围成闭合环路，又没开 STP 防环，因为以太网数据帧没有 IP 包里的 TTL 寿命计数器，一个广播帧就会在环里被无限复制转圈，1 秒内把网口带宽和交换机 CPU 全部塞爆，全楼断网。",
      analogy: "就像把麦克风直接贴到音箱上发出一声尖啸——声音被无限放大循环，越来越吵直到喇叭烧掉；二层环路里的广播帧也是一模一样，越转越多直到整栋楼网络瘫痪。"
    },
    {
      key: "bpdu",
      term: "BPDU 桥协议数据单元",
      aliases: ["BPDU", "配置BPDU", "TCN BPDU"],
      full: "Bridge Protocol Data Unit（STP 交换机之间对暗号的小纸条）",
      stage: "HCIA",
      oneLiner: "运行 STP 的交换机每隔 2 秒（Hello Time）互相发送的控制报文，里面写着「我以为谁是根桥、我离根桥开销有多大、我是谁的几号口」，大家交换完 BPDU 就能共同选出唯一根桥并精准锁住多余环路口。",
      analogy: "就像班级郊游选总队长时每个人每隔 2 秒递出去的小纸条：“我觉得 1 号同学学号最小当队长，我离他 1 步远，这是我的签名！”全班对完纸条立刻就排出无环队伍。"
    },
    {
      key: "stp-port-roles",
      term: "STP 端口角色 (RP / DP / AP)",
      aliases: ["RP", "DP", "AP", "根端口", "指定端口", "预备端口", "阻塞端口"],
      full: "Root Port / Designated Port / Alternate Port",
      stage: "HCIA",
      oneLiner: "STP 给交换机每个网口分配的分工：RP（根端口）是每台非根交换机上离根桥最近、负责“朝老大汇报”的唯一入口；DP（指定端口）是每条网线上负责往外转发 BPDU 的门卫（根桥所有口都是 DP）；AP（预备/阻塞端口）是多余环路线上平时上锁当备胎的端口。",
      analogy: "就像登山队里的路线标识：RP 是你脚下通往总队长最快的上山主路，DP 是每个岔路口朝下游指路的指示牌，AP 是被拉起警戒线的备用小路——主路塌方了，警戒线立刻撤掉当新路走！"
    },
    {
      key: "lacp",
      term: "LACP 链路聚合控制协议",
      aliases: ["LACP", "lacp-static", "IEEE 802.3ad"],
      full: "Link Aggregation Control Protocol (IEEE 802.3ad)",
      stage: "HCIA",
      oneLiner: "Eth-Trunk 的“智能监工协议”：开启 `mode lacp-static` 后，两台交换机会通过成员网口互相发 LACPDU 报文核对身份、速率和线缆是否健康。就算中间插错口或出现“能发不能收”的单向光纤故障，LACP 也能立刻发现并剔除坏线，防止丢包。",
      analogy: "手工捆线就像闭着眼睛用胶带把两根水管绑一起（管子接歪了都不知道）；LACP 就像两边各站一个对讲机质检员，每秒互问“咱俩是对着接的吗？水流畅通吗？”，发现哪根管子漏水就秒切去另一根。"
    },
    {
      key: "hybrid-port",
      term: "Hybrid 混杂端口（华为特色）",
      aliases: ["Hybrid", "Hybrid口", "混杂端口"],
      full: "Hybrid Port（华为交换机默认且最灵活的二层端口类型）",
      stage: "HCIA",
      oneLiner: "华为交换机特有的“万能混杂端口”：它既能像 Access 口一样撕掉标签发给普通电脑，又能像 Trunk 口一样带着标签发给对面交换机，甚至允许工程师按需指定“哪些 VLAN 带标签发、哪些 VLAN 撕标签发”。",
      analogy: "如果 Access 是只能进出 1 部门的单门闸机、Trunk 是只刷带标胸牌的共用电梯，Hybrid 就是能自己设规则的高级VIP通道——对 A 部门收胸牌、对 B 部门留胸牌，灵活度拉满！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 2-1：VLAN 隔离与 Access 端口
     * ====================================================================== */
    {
      id: "hcia-2-1-vlan-access",
      order: 2.1,
      code: "2-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第3章 构建以太交换网络（核心权重 22%）",
      title: "为什么大办公室不能全挤在一张网里？—— VLAN 隔离与 Access 端口",
      subtitle: "把一台大交换机切出“财务房”和“研发房”：看懂广播域痛点、VLAN 编号范围与 Access 口贴标撕标规则",
      oneGoal: "一句话目标：说清 VLAN 怎么缩小广播域并隔离部门，记住有效编号 1~4094，以及 Access 端口「进门贴 PVID、出门撕标签」的铁律。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>在上一章（<code>1-1 ~ 1-4</code>）里，我们搞懂了：交换机靠 MAC 表转发帧，电脑靠 <strong><span class="term" data-term="arp">ARP</span> 广播</strong>喊话查人，跨网段靠<strong><span class="term" data-term="gateway">默认网关</span></strong>。现在公司扩招到 500 人，如果财务、研发、前台、访客 Wi-Fi 全插在同一张大二层网里，一台电脑发广播全楼跟着响，访客甚至能扫到财务服务器！<strong>怎么不花钱多买一堆物理交换机，就能把不同部门彻底隔开？</strong></p>
        </div>

        <div class="story-block">
          <h2>🏠 一、广播域太大有多烦？—— 用 VLAN 把一台交换机隔成多个小房间</h2>
          <p>
            还记得上一章说的全 F 广播号（<span class="term" data-term="broadcast-mac">FF-FF-FF-FF-FF-FF</span>）吗？交换机每收到广播帧，都会往除进门外的所有端口<span class="term" data-term="flooding">泛洪</span>。默认情况下，一台 48 口交换机上所有网口都在同一个<strong><span class="term" data-term="broadcast-domain">广播域</span></strong>里——哪怕 1 号口财务电脑发个 ARP 问网关，48 号口访客手机也得被迫听一耳朵，人越多越卡、越危险！
          </p>
          <p>
            救星就是 <strong><span class="term" data-term="vlan">VLAN（虚拟局域网）</span></strong>！它用软件把一台物理交换机切成多台“逻辑独立的小交换机”：
          </p>
          <p>
            • <strong>财务部 → <code>VLAN 10</code></strong>：广播只在 <code>VLAN 10</code> 的端口间传播，研发部和访客一个字都听不见。<br/>
            • <strong>研发部 → <code>VLAN 20</code></strong>：就算财务和研发电脑插在同一台交换机相邻两个口，二层也是<strong>彻底隔音、互不相通</strong>。<br/>
            • <strong>VLAN 编号范围（必背）：</strong>标准是 12 位二进制（<code>0 ~ 4095</code>），其中 <strong><code>0</code> 和 <code>4095</code> 系统保留禁用</strong>，能用的合法范围是 <strong><code>1 ~ 4094</code></strong>！华为交换机出厂时，所有网口默认都挤在 <strong><code>VLAN 1</code></strong> 里（不建议业务直接用 VLAN 1，好习惯是建 10、20、30 等专属编号）。
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🏢 生活类比：一栋大毛坯房打隔断墙变成独立包间</div>
            <p>物理交换机就像一整层空荡荡的办公楼：以前没打墙，谁喊一嗓子全层回音（广播域太大），财务机密也被隔壁听光。<strong>VLAN 就是用软件砌起隔音墙</strong>——楼还是那栋楼，但财务 10 号包间、研发 20 号包间各自安静干活、互不串门！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🚪 二、零跳跃推演：Access 接入端口怎么处理电脑发来的帧？</h2>
          <p>
            普通办公电脑的网卡<strong>根本看不懂 VLAN 标签</strong>！它发出来的都是不带标签的普通“裸帧”。所以连接电脑、打印机、摄像头的交换机网口，最常用的是 <strong><span class="term" data-term="access-port">Access 接入端口</span></strong>。记住每个网口出厂都带着一个 <strong><span class="term" data-term="pvid">PVID（默认 VLAN 号）</span></strong>，当你把 <code>G0/0/1</code> 配成 <code>Access</code> 且加入 <code>VLAN 10</code> 时，这个口的 <code>PVID</code> 就变成了 <code>10</code>！
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>方向</th><th>帧的状态</th><th>交换机 Access 口动作（假设本口 PVID = 10）</th><th>为什么这么干？</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 进门（电脑 → 交换机）</strong></td>
                <td>不带标签（Untagged）</td>
                <td><strong>接收，并贴上 <code>VLAN 10</code> 标签</strong>（按本口 PVID 打标）</td>
                <td>进门先发一张「财务 10 号」胸牌，交换机内部才知道该放进哪个包间处理。</td>
              </tr>
              <tr>
                <td><strong>② 进门（万一收到带标帧）</strong></td>
                <td>已带标签（Tagged）</td>
                <td>标签等于 <code>10</code> 就收；<strong>不等于 <code>10</code> 直接丢弃！</strong></td>
                <td>Access 口只忠于 1 个 VLAN，混进来的其他部门包裹一律拒收。</td>
              </tr>
              <tr>
                <td><strong>③ 内部转发</strong></td>
                <td>带 <code>VLAN 10</code> 标签</td>
                <td>只查 <strong><code>VLAN 10</code></strong> 的 MAC 表；泛洪也<strong>只发给同属 <code>VLAN 10</code> 的端口</strong></td>
                <td>广播被牢牢关在 10 号隔音房里，绝不会吵到 <code>VLAN 20</code>。</td>
              </tr>
              <tr>
                <td><strong>④ 出门（交换机 → 电脑）</strong></td>
                <td>带 <code>VLAN 10</code> 标签</td>
                <td>核对标签等于本口 PVID（10）→ <strong>撕掉标签再发给电脑！</strong></td>
                <td>普通电脑网卡不认识 VLAN 标签，不撕掉它就会当成坏帧扔掉！</td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>完整走一遍：</strong>财务 PC1（插 <code>G0/0/1</code>，Access VLAN 10）给财务 PC2（插 <code>G0/0/2</code>，Access VLAN 10）发消息 → 裸帧从 <code>G0/0/1</code> 进门被贴上 <code>VLAN 10</code> 标签 → 交换机只在 <code>VLAN 10</code> 范围内转发到 <code>G0/0/2</code> → 出门前 <code>G0/0/2</code> 发现标签等于自己的 PVID 10，撕掉标签变成裸帧送到 PC2 手里！而插在 <code>G0/0/3</code>（Access VLAN 20）的研发 PC3 全程一片安静！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在华为 YunShan OS 上创建 VLAN 并把网口划进财务部</div>
          <pre class="cli-decode-code">[SW1] vlan batch 10 20
[SW1] interface GigabitEthernet 0/0/1
[SW1-GigabitEthernet0/0/1] port link-type access
[SW1-GigabitEthernet0/0/1] port default vlan 10</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>[SW1]</code> 系统视图总控室（改全局参数）</span>
            <span class="cli-word-chip"><code>vlan batch 10 20</code> 批量创建 VLAN 10 和 20（连续号用 <code>10 to 20</code>）</span>
            <span class="cli-word-chip"><code>interface GigabitEthernet 0/0/1</code> 进入 1 号千兆电口小房间</span>
            <span class="cli-word-chip"><code>port link-type access</code> 把这个口设为连接电脑的 Access 类型</span>
            <span class="cli-word-chip"><code>port default vlan 10</code> 把本口默认归属（PVID）设为 VLAN 10</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>想把网口退回默认 VLAN 1，就在该接口下敲 <code>undo port default vlan</code>；想删掉建错的 VLAN 30，在系统视图敲 <code>undo vlan 30</code>！检查成果回 <code>&lt;SW1&gt;</code> 敲 <code>display vlan</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：两台电脑插在同一台交换机上，一个在 VLAN 10、一个在 VLAN 20，就算我把它们 IP 配成同网段能 Ping 通吗？</div>
            <div class="qa-a"><strong>绝对不能！</strong>二层 VLAN 隔音墙非常硬核——PC1 发的 ARP 广播根本传不到 VLAN 20，就算硬填静态 ARP，交换机也不会把 VLAN 10 的帧转发给 VLAN 20 的口。想跨 VLAN 通信必须找三层设备（网关），我们会在<strong>第 3 章 3-1 课</strong>手把手教你打通！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：忘记先敲 <code>vlan batch 10</code>，直接去网口下敲 <code>port default vlan 10</code> 会怎样？</div>
            <div class="qa-a">交换机会直接报错（提示 VLAN 不存在）！养成先“盖房间”（<code>vlan batch</code>）、再“往房间里分门”（接口下 <code>port default vlan</code>）的肌肉记忆。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：为什么华为交换机敲完 <code>display vlan</code> 看到网口类型写着 <code>hybrid</code> 而不是 <code>access</code>？</div>
            <div class="qa-a">因为华为交换机出厂默认的二层端口模式就是自家特色的<strong><span class="term" data-term="hybrid-port">Hybrid（混杂）端口</span></strong>（下一课 2-2 会顺带对比）。不过在 HCIA 基础实验里，接电脑的口我们先统一手动敲 <code>port link-type access</code>，最清晰不容易出错！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>VLAN（1~4094）</strong>用来把一台交换机切成多个独立的<strong>广播域</strong>，隔开不同部门、挡住广播泛洪。<br/>
          2. <strong>Access 口</strong>只属于 1 个 VLAN：<strong>进门收裸帧贴 PVID 标签，出门撕掉标签发给电脑</strong>。<br/>
          3. 华为配置顺口溜：<strong>先 <code>vlan batch</code> 建房 → 进接口 → <code>port link-type access</code> → <code>port default vlan</code></strong>。<br/>
          <em>👉 下节课（2-2）预告：财务部一半人在 1 楼 SW1、一半人在 2 楼 SW2，两台交换机之间总不能一个部门拉一根线吧？来看 <strong>802.1Q 彩色标签与 Trunk 共用干道</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-2-1-vlan-access",
      vizIntro: "点击步骤或「重播本步动画」，亲眼看着：未划 VLAN 时财务广播吵醒全楼 → 砌起 VLAN 10/20 隔音墙 → Access 口进门贴标、只在同 VLAN 转发、出门撕标干干净净送给电脑！",
      labId: "lab-hcia-2-1-vlan-access",
      labIntro: "欢迎来到新办公室 VLAN 隔离沙盘！当前 `G0/0/1`（财务 PC1）误配成了 `Trunk`、`G0/0/2`（财务 PC2）还在默认 `VLAN 1`、`G0/0/3`（研发 PC3）混进了财务 `VLAN 10`。请点选切换端口模式与 VLAN，再点击「测同部门 / 测跨部门」发射真实测试帧，直到财务互通且与研发彻底隔音！",
      quizzes: [
        {
          q: "公司把一台 48 口交换机划分为 VLAN 10（财务）和 VLAN 20（研发），以下关于广播域的说法正确的是？",
          options: [
            "VLAN 10 和 VLAN 20 依然共享同一个大广播域，只是改了端口备注",
            "一台交换机被划分出 2 个相互隔离的广播域，财务部的广播不会泛洪到研发部端口",
            "划分 VLAN 后交换机的网口带宽会自动翻倍",
            "每个 VLAN 的编号范围是 0~4095，其中 0 和 4095 可以正常分配给业务部门"
          ],
          answer: 1,
          explain: "VLAN 的核心价值就是把一个物理大广播域切成多个互不干扰的逻辑小广播域；编号 0 和 4095 为系统保留禁用，合法可用范围是 1~4094。"
        },
        {
          q: "SW1 的 `G0/0/1` 已配置为 `port link-type access` 且 `port default vlan 10`。当连接在该口的财务 PC 发出一帧不带标签的数据进入交换机时，SW1 会怎么做？",
          options: [
            "直接丢弃，因为帧里没有带 VLAN 标签",
            "接收该帧，并按本口 PVID 给它打上 VLAN 10 的标签后再在内部转发",
            "把它同时复制到 VLAN 10 和 VLAN 1 两个广播域里",
            "把该帧修改成三层 IP 包后发给路由器"
          ],
          answer: 1,
          explain: "普通电脑发送的都是不带标签的裸帧，Access 口进门会按自己的 PVID（这里是 10）给裸帧贴上 VLAN 10 标签，出门发往同 VLAN 的 Access 口前再把标签撕掉。"
        },
        {
          q: "财务 PC1（VLAN 10，192.168.10.11/24）和研发 PC2（VLAN 20，192.168.10.12/24）插在同一台纯二层交换机上，没有连接任何路由器。此时 PC1 执行 `ping 192.168.10.12` 的结果是？",
          options: [
            "可以通，因为两台电脑处于同一个 IPv4 子网网段",
            "不通，因为二层 VLAN 隔离阻断了 ARP 广播与跨 VLAN 转发，必须经过三层网关",
            "只能单向通，PC1 能到 PC2 但回不来",
            "取决于两台电脑是否插在相邻的交换机网口"
          ],
          answer: 1,
          explain: "二层 VLAN 隔离比 IP 网段更底层！PC1 发出的 ARP 请求会被限制在 VLAN 10 内部，根本到不了 VLAN 20，所以纯二层环境下无法互通（跨 VLAN 互通需在 3-1 课配置网关）。"
        },
        {
          q: "在华为 YunShan OS 交换机上，想新建 VLAN 10 并把 `G0/0/5` 划入财务部，最规范的操作顺序是？",
          options: [
            "先在 `<SW1>` 视图敲 `port default vlan 10`，再进接口敲 `vlan batch 10`",
            "先在系统视图敲 `vlan batch 10`，再进 `G0/0/5` 接口依次敲 `port link-type access` 和 `port default vlan 10`",
            "直接进接口敲 `undo vlan 1`，系统就会自动创建 VLAN 10",
            "只需在电脑网卡属性里填写 VLAN 10，交换机无需任何配置"
          ],
          answer: 1,
          explain: "在华为设备上必须先创建 VLAN（`vlan batch 10`），再进入目标接口配置端口类型（`port link-type access`）并指定默认 VLAN（`port default vlan 10`）；默认 VLAN 1 不能被删除。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 2-2：802.1Q 标签、PVID 与 Trunk 干道
     * ====================================================================== */
    {
      id: "hcia-2-2-trunk-8021q",
      order: 2.2,
      code: "2-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第3章 构建以太交换网络（核心权重 22%）",
      title: "两台交换机之间怎么共用一根线传多个部门？—— 802.1Q 标签、PVID 与 Trunk",
      subtitle: "拆解 4 字节彩色小卡片、吃透 Access 与 Trunk 进出帧规则，避开新手 90% 断网元凶“Trunk 忘了放行 VLAN”",
      oneGoal: "一句话目标：看懂 802.1Q 标签长啥样，能准确推演 Trunk 口在“带标/不带标、等于/不等于 PVID、是否放行”时的转发动作。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一课（<code>2-1</code>）我们用 <strong>VLAN + Access 口</strong> 把 1 楼 SW1 切成了财务（10）和研发（20）两个隔音房。现在 2 楼又装了一台 SW2，上面也插着财务和研发电脑。<strong>如果按笨办法一个部门拉一根跨楼层网线，公司有 30 个部门难道要拉 30 根线？</strong>今天学习让 <strong>1 根共用主干线同时跑所有部门</strong> 的秘密！</p>
        </div>

        <div class="story-block">
          <h2>🏷️ 一、共用一条马路怎么不混？—— 认识 IEEE 802.1Q 彩色标签</h2>
          <p>
            要把财务（VLAN 10）和研发（VLAN 20）的数据同时塞进两台交换机之间的 <strong>1 根物理网线</strong>，就必须在每个数据帧头上贴一张“部门通行证”！行业统一标准叫 <strong><span class="term" data-term="8021q">IEEE 802.1Q 标签</span></strong>。
          </p>
          <p>
            它就是塞在<span class="term" data-term="ethernet-frame">以太网数据帧</span>「源 MAC」和「类型」中间的一枚 <strong>4 字节小卡片</strong>，里面最关键的两个字段是：
          </p>
          <p>
            • <strong>TPID（2 字节）：</strong>固定写着 <code>0x8100</code>，相当于大字标题“喂，我是带 802.1Q 标签的帧！”（没这标志的就是普通裸帧）。<br/>
            • <strong>VID（VLAN ID，12 位）：</strong>写着具体的部门号（比如 <code>10</code> 或 <code>20</code>），范围 <code>1 ~ 4094</code>（这就是上一课为什么总共只能有 4094 个 VLAN 的数学来源：<code>2^12 = 4096</code>，去掉保留的 0 和 4095！）。
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🛗 生活类比：跨楼层共用高速电梯 + 彩色胸牌</div>
            <p>Access 口是各部门门口的刷卡门禁（电脑出门撕牌、进门贴牌）；两台交换机之间的 <strong><span class="term" data-term="trunk">Trunk 干道端口</span></strong> 就是连接 1 楼和 2 楼的<strong>共用高速电梯</strong>！所有部门人员都<strong>保留胸牌</strong>坐同一部电梯上下楼，到达 2 楼 SW2 后扫一眼胸牌写着 10 还是 20，再准确分流到对应包间！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔄 二、零跳跃推演：Trunk 干道口的 4 条进出铁律（考场高频！）</h2>
          <p>
            假设 SW1 和 SW2 用 <code>G0/0/24</code> 互联，两端都配了 <code>Trunk</code>、默认 <code>PVID = 1</code>，并放行了 <code>VLAN 10 20</code>。来逐条推演 Trunk 口收到和发出帧的动作：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>方向与场景</th><th>帧的状态</th><th>Trunk 口怎么处理？</th><th>小白口诀</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>进门①</strong>：收到无标签裸帧</td>
                <td>Untagged（没有 802.1Q）</td>
                <td>贴上本口 <strong>PVID</strong> 标签 → 若允许清单包含该 PVID 就收，否则丢弃</td>
                <td>裸帧进门贴 PVID，看放不放行</td>
              </tr>
              <tr>
                <td><strong>进门②</strong>：收到带标签帧</td>
                <td>Tagged（比如带 VLAN 10）</td>
                <td>查看 <code>allow-pass</code> 放行清单：<strong>在清单里就收，不在直接丢！</strong></td>
                <td>带标进门查名单，漏放行就丢</td>
              </tr>
              <tr>
                <td><strong>出门①</strong>：标签 <strong>≠</strong> 本口 PVID</td>
                <td>比如 VLAN 10（PVID 是 1）</td>
                <td>在放行清单里 → <strong>保留标签（Tagged）原样发出！</strong></td>
                <td>不同 PVID，带标透传过干道</td>
              </tr>
              <tr>
                <td><strong>出门②</strong>：标签 <strong>=</strong> 本口 PVID</td>
                <td>比如 VLAN 1（PVID 是 1）</td>
                <td>在放行清单里 → <strong>撕掉标签（Untagged）发出！</strong></td>
                <td>等于 PVID，撕标裸发给对端</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🚨 新手排障头号元凶：Trunk 默认只放行 VLAN 1！</div>
            <p>很多新手把两台交换机互联口敲成了 <code>port link-type trunk</code> 就以为万事大吉，结果 1 楼和 2 楼的财务电脑（VLAN 10）怎么都 Ping 不通！原因就是：华为 Trunk 口出厂默认<strong>只允许 VLAN 1 通过</strong>，必须手动敲一句 <code>port trunk allow-pass vlan 10 20</code> 才开门放行！</p>
          </div>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在 SW1 和 SW2 互联口配置 Trunk 并放行财务与研发 VLAN</div>
          <pre class="cli-decode-code">[SW1] interface GigabitEthernet 0/0/24
[SW1-GigabitEthernet0/0/24] port link-type trunk
[SW1-GigabitEthernet0/0/24] port trunk allow-pass vlan 10 20
[SW1-GigabitEthernet0/0/24] port trunk pvid vlan 1</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>port link-type trunk</code> 把本口设为交换机间共用干道口</span>
            <span class="cli-word-chip"><code>port trunk allow-pass vlan 10 20</code> 允许 VLAN 10 和 20 通过（放行所有写 <code>all</code>）</span>
            <span class="cli-word-chip"><code>port trunk pvid vlan 1</code> 设置本干道口的默认 PVID（通常保持默认 1，且两端须一致）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>不小心多放行了 VLAN 30？敲 <code>undo port trunk allow-pass vlan 30</code>；记得<strong>干道线两端交换机都要配</strong>！检查命令：<code>display port vlan</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：如果 SW1 干道口改了 <code>PVID = 10</code>，但对面 SW2 干道口还是 <code>PVID = 1</code>，会出什么怪事？</div>
            <div class="qa-a">会出现超级隐蔽的<strong>“串台”</strong>！SW1 发 VLAN 10 的帧时会因为“等于自己 PVID 10”把标签撕掉发裸帧；SW2 收到裸帧后又按自己 PVID 1 给贴成 VLAN 1 标签——结果财务数据包莫名其妙掉进 VLAN 1 里彻底断网！所以工程铁律：<strong>互联 Trunk 两端的 PVID 必须配成一样！</strong></div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：能用 <code>port trunk allow-pass vlan all</code> 偷懒一把放行全部吗？</div>
            <div class="qa-a">实验里可以省事，但生产网里<strong>不推荐无脑 all</strong>！遵循最小权限原则：这根线上只跑哪几个部门（比如 10、20、30），就只放行哪几个 VLAN，能减小无效广播流量并提升安全性。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：教材里提到的华为 <span class="term" data-term="hybrid-port">Hybrid 端口</span> 和 Trunk 有啥区别？</div>
            <div class="qa-a">Trunk 只能让<strong>“等于 PVID 的那 1 个 VLAN”</strong>出门撕标签；而华为特色的 Hybrid 口更自由，你可以手动指定<strong>多个 VLAN</strong> 出门时撕标签（<code>untagged</code>）、另一些 VLAN 留标签（<code>tagged</code>）。HCIA 入门先把 Access 和 Trunk 练熟，就足够应付绝大部分园区网！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>IEEE 802.1Q</strong> 在帧里插入 <strong>4 字节标签</strong>（TPID <code>0x8100</code> + 12 位 VID），让一根 Trunk 干道线同时传递多个 VLAN。<br/>
          2. <strong>Trunk 出门规则：</strong>标签 <strong>≠ PVID</strong> 留标签发出，标签 <strong>= PVID</strong> 撕标签发出；<strong>两端 PVID 必须一致！</strong><br/>
          3. 跨交换机 VLAN 不通时，90% 是忘了敲 <strong><code>port trunk allow-pass vlan ...</code></strong>（默认只放 VLAN 1）。<br/>
          <em>👉 下节课（2-3）预告：老板怕 SW1↔SW2 干道线断了，让再多拉一根线围成三角形备份，结果全楼瞬间瘫痪！来看 <strong>STP 生成树防环</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-2-2-trunk-8021q",
      vizIntro: "点击步骤或「重播本步动画」，实时看数据帧从 1 楼 PC 出发、在 Access 口贴上 4 字节 802.1Q 标签、在 Trunk 干道上被拦截或双部门带标透传、到达 2 楼撕标分流，以及 PVID 不一致时如何发生串台事故！",
      labId: "lab-hcia-2-2-trunk-8021q",
      labIntro: "欢迎来到 2 楼跨楼层排错沙盘！当前 `SW1` 和 `SW2` 的 `G0/0/24` 被新手工程师配坏了。请你直接点击切换两端端口模式、放行 VLAN 和 PVID，再点「测财务 / 测研发」发射真实测试帧，亲眼看帧卡在哪一步，直到两个部门跨楼层全通！",
      quizzes: [
        {
          q: "IEEE 802.1Q 标准在普通以太网数据帧的「源 MAC」和「类型」字段之间插入了一段 VLAN 标签，这段标签的长度和 TPID 标识分别是？",
          options: [
            "2 字节，TPID 为 `0x0800`",
            "4 字节，TPID 为 `0x8100`",
            "6 字节，TPID 为 `0x86DD`",
            "8 字节，TPID 为 `0x0806`"
          ],
          answer: 1,
          explain: "802.1Q 标签固定占 4 字节，开头 2 字节 TPID 为 `0x8100`（表示携带 VLAN 标签），其中核心的 VID 占 12 位（可用 1~4094）。`0x0800` 是 IPv4，`0x0806` 是 ARP，`0x86DD` 是 IPv6。"
        },
        {
          q: "SW1 和 SW2 通过 `G0/0/24` 直连，两台交换机下面都连接了 VLAN 10（财务）和 VLAN 20（研发）的电脑。工程师把两端 `G0/0/24` 都敲了 `port link-type trunk` 后就离开，结果跨交换机 Ping 不通，最可能漏掉了哪条命令？",
          options: [
            "`port default vlan 10`",
            "`port trunk allow-pass vlan 10 20`",
            "`display mac-address`",
            "`undo shutdown`"
          ],
          answer: 1,
          explain: "华为交换机将端口改为 Trunk 后，默认只放行 VLAN 1！必须手动执行 `port trunk allow-pass vlan 10 20`，业务 VLAN 的帧才能穿过干道。"
        },
        {
          q: "某交换机的 `G0/0/24` 为 Trunk 口，已配置 `port trunk pvid vlan 10` 且 `port trunk allow-pass vlan 10 20`。当一个带着 **VLAN 10 标签** 的帧准备从该口发往对面交换机时，它出门会变成什么状态？",
          options: [
            "继续保留 VLAN 10 标签发出",
            "撕掉 VLAN 10 标签，以无标签（Untagged）形式发出",
            "被交换机修改成 VLAN 20 标签发出",
            "直接丢弃该数据帧"
          ],
          answer: 1,
          explain: "Trunk 口发帧铁律：若帧的 VLAN ID 等于本端口的 PVID（10 = 10）且在允许列表中，交换机会剥离标签（Untagged）后发出；VLAN 20（20 ≠ 10）则会保留标签发出。"
        },
        {
          q: "两台直连交换机的 Trunk 口如果一端 PVID 设为 `10`、另一端 PVID 保持默认的 `1`，最容易引发什么故障现象？",
          options: [
            "整条光纤物理灯直接熄灭",
            "一端撕标发送的 VLAN 10 帧会被对端误贴成 VLAN 1 标签，导致 VLAN 10 业务通信异常/串台",
            "所有 VLAN 都会自动合并成一个 VLAN 100",
            "交换机会自动把对端 PVID 强行同步改成 10"
          ],
          answer: 1,
          explain: "802.1Q 帧一旦被撕掉标签就失去部门信息，对端收到裸帧只能按自己 PVID 归类，所以互联 Trunk 两端的 PVID 必须手动保持一致。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 2-3：广播风暴与 STP 生成树防环
     * ====================================================================== */
    {
      id: "hcia-2-3-stp",
      order: 2.3,
      code: "2-3",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 18 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第3章 构建以太交换网络（核心权重 22%）",
      title: "多插一根备份网线为啥全楼瘫痪？—— 广播风暴与 STP 生成树防环",
      subtitle: "亲手拆解二层环路死机元凶，零跳跃走通 STP 选根桥 → 选 RP → 选 DP → 锁 AP 自愈四步曲",
      oneGoal: "一句话目标：解释二层环路为什么会引发广播风暴，并能独立算出三角形交换拓扑中谁是根桥、哪个口被阻塞成 AP。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一课（<code>2-2</code>）我们用一根 Trunk 干道连通了 SW1 和 SW2。老板担心保洁拖把刮断主干线会导致全公司断网，于是拍板：“SW1、SW2、SW3 三台交换机两两之间都拉根线，围成三角形互为备份！”结果网线刚插上的那一秒，<strong>机房指示灯狂闪、全员瞬间断网瘫痪！</strong>这是为什么？</p>
        </div>

        <div class="story-block">
          <h2>🌀 一、没有“寿命倒计时”的惨案：二层广播风暴与 MAC 漂移</h2>
          <p>
            三层 IP 包头里有一个叫 TTL 的“保命计数器”，每过一台路由器减 1，减到 0 就销毁。但<strong>二层以太网帧根本没有 TTL！</strong>一旦三台交换机连成闭合三角形，又没有防环机制，哪怕只有一个普通的 ARP 广播帧进去，就会触发两场灾难：
          </p>
          <p>
            1. <strong><span class="term" data-term="broadcast-storm">二层广播风暴</span>：</strong>SW1 把广播转给 SW2 和 SW3 → SW2 转给 SW3、SW3 又转给 SW2 → 顺时针、逆时针无限复制，几毫秒内就能塞满千兆网线、把交换机 CPU 打到 100%！<br/>
            2. <strong>MAC 地址表漂移：</strong>同一个电脑的 MAC 地址一会从左边口进来、一会从右边口进来，交换机的 MAC 表每秒疯狂改写几万次，完全迷失方向。
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🌳 生活类比：把闭环地铁修剪成一棵不分岔打结的大树</div>
            <p><strong><span class="term" data-term="stp">STP（生成树协议）</span></strong> 的名字就叫“生成一棵树”！大树可以从树根分出无数树枝，但<strong>绝不会两根树枝绕回来首尾相连打死结</strong>。STP 把三角形的其中一条边“悄悄上一把逻辑锁”，平时只听心跳不转业务数据，既消除环路又保留备胎！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🧮 二、零跳跃推演：STP 怎么靠 BPDU 纸条算出堵哪个口？</h2>
          <p>
            交换机们每隔 2 秒互相发送 <strong><span class="term" data-term="bpdu">BPDU 纸条</span></strong>，严格按下面 <strong>3 步选举规则</strong>（记住铁律：<strong>比拼数字永远是“越小越厉害”！</strong>）：
          </p>
          <p>
            <strong>第 1 步：全网选出唯一的 <span class="term" data-term="root-bridge">根桥（Root Bridge）</span></strong><br/>
            比拼每台交换机的 <strong>桥 ID（BID）= 优先级（默认 <code>32768</code>，必须是 4096 的倍数）+ MAC 地址</strong>。先比优先级，一样大再比 MAC，谁小谁当大树树根！<br/>
            <em>例题：SW1 设了 <code>stp root primary</code>（优先级变成 <code>0</code>），SW2/SW3 都是默认 <code>32768</code> → <strong>SW1 稳坐根桥宝座！</strong></em>
          </p>
          <p>
            <strong>第 2 步：每台非根交换机，选出 1 个离根桥最近的 <span class="term" data-term="stp-port-roles">根端口（RP）</span></strong><br/>
            依次比较：① 到达根桥的累计路径开销（RPC，千兆口通常更小）→ ② 对端交换机的 BID → ③ 对端端口号 PID → ④ 本端 PID。<br/>
            <em>例题：三角形拓扑全为千兆线（开销相同），SW2 的 <code>G0/0/1</code> 直连根桥 SW1（开销最小），所以它当选 <strong>SW2 的 RP</strong>；同理 SW3 直连 SW1 的口当选 <strong>SW3 的 RP</strong>。</em>
          </p>
          <p>
            <strong>第 3 步：每条网线两端，选 1 个指定端口（DP），剩下的那个口锁成阻塞端口（AP）！</strong><br/>
            根桥 SW1 的所有端口都是 <strong>DP</strong>；剩下的 SW2↔SW3 那条底边网线上，两端到根桥开销一样，就比谁的 BID 更小（假设 SW2 的 MAC 比 SW3 小 → SW2 的底边口赢了成为 <strong>DP</strong>）→ 最后唯一落选的 <strong>SW3 底边口</strong> 被设成 <strong>AP（Alternate / Blocking 阻塞）</strong>，把环路精准断开！
          </p>
          <p>
            <strong>主线断了怎么自愈？</strong>假如保洁真刮断了 SW1↔SW3 的主线，SW3 收不到根桥的心跳 BPDU 了，等老旧 STP 计时收敛（最长约 30~50 秒）后，SW3 的 <strong>AP 备用锁自动弹开</strong> 变成新的 RP，全网流量改走 <code>SW3 → SW2 → SW1</code> 自动恢复！（<em>后面 HCIP-Core 第 6 章还会学 1 秒内秒切的 RSTP 快速生成树！</em>）
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在核心 SW1 抢下根桥并查看每个端口的 STP 角色</div>
          <pre class="cli-decode-code">[SW1] stp mode stp
[SW1] stp root primary
[SW2] stp root secondary
&lt;SW3&gt; display stp brief</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>stp mode stp</code> 指定运行传统 STP 模式（华为默认是兼容度更高的 MSTP）</span>
            <span class="cli-word-chip"><code>stp root primary</code> 一键设为根桥（自动把优先级改成最小 <code>0</code>）</span>
            <span class="cli-word-chip"><code>stp root secondary</code> 一键设为备份根桥（优先级自动改成 <code>4096</code>）</span>
            <span class="cli-word-chip"><code>display stp brief</code> 简洁表查看每个口的 <code>ROLE</code>（ROOT/DESI/ALTE）与状态</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>想手动指定优先级？</strong>敲 <code>stp priority 4096</code>（必须是 4096 的整数倍）；敲错了想撤销用 <code>undo stp root</code> 或 <code>undo stp priority</code> 恢复默认 32768。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：如果不手动配置 <code>stp root primary</code>，全网默认 32768 会怎样？</div>
            <div class="qa-a">交换机会按 <strong>MAC 地址谁最小</strong> 选根桥！现实里往往是几年前买的老旧小接入交换机 MAC 最小，结果它意外当上总指挥，导致全大楼业务流量都绕道去角落里那台小机器中转，卡到怀疑人生。所以工程铁律：<strong>必须把核心交换机手动设为主根桥！</strong></div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：被 STP 阻塞成 AP（Discarding/Blocking）的网口，是不是彻底“睡死”什么包都不收了？</div>
            <div class="qa-a">不是！它只是<strong>不转发用户的业务数据帧，也不学习 MAC</strong>，但它依然会默默<strong>侦听 BPDU 心跳纸条</strong>。一旦主线断了收不到 BPDU，它就会立刻醒过来顶替上岗。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：为什么普通 STP 故障切换要等 30~50 秒这么久？</div>
            <div class="qa-a">为了防止网络刚闪断一下就瞎切造成震荡！传统 STP 要走 Max Age（20 秒确认失联）+ Listening（15 秒）+ Learning（15 秒）才进入 Forwarding（转发）。觉得太慢？在 HCIP-Core 里我们会学 <strong>RSTP / MSTP</strong>，直接缩到秒级甚至亚秒级！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 二层帧没有 TTL，闭合环路会引发<strong>广播风暴</strong>与 <strong>MAC 漂移</strong>，靠 <strong>STP</strong> 阻塞冗余口防环。<br/>
          2. STP 选举永远<strong>越小越优先</strong>：先比 <strong>BID（优先级+MAC）</strong> 选唯一根桥，再选 <strong>RP / DP</strong>，剩余冗余口锁为 <strong>AP</strong>。<br/>
          3. 核心必配 <strong><code>stp root primary</code>（0）</strong>、备份核心配 <strong><code>stp root secondary</code>（4096）</strong>，用 <code>display stp brief</code> 验角色。<br/>
          <em>👉 下节课（2-4）预告：STP 为了防环把第二根备份千兆线常年锁着吃灰，太浪费带宽啦！来看把多根线捆成翻倍宽车道的 <strong>Eth-Trunk 链路聚合</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-2-3-stp",
      vizIntro: "点击步骤或「重播本步动画」，亲眼看着：无 STP 时三角形环路爆发双向广播风暴 → 互发 BPDU 比 BID 选出核心 SW1 当根桥 → 标出 RP/DP 并锁住 SW3 冗余口 AP → 刮断主线后 AP 自动解锁绕行自愈！",
      labId: "lab-hcia-2-3-stp",
      labIntro: "三台交换机刚围成三角形：目前全默认优先级 `32768`，角落老接入 `SW3`（MAC 最小）意外篡位当上了根桥！请点击交换机卡片调好主/备根桥优先级，发包验证正常路径与 AP 阻塞，再亲手「剪断 SW1↔SW3 主线」见证 AP 自动解锁绕行自愈！",
      quizzes: [
        {
          q: "两台交换机多插了一根网线围成环路且未启用任何防环协议时，一个广播帧会导致全网瞬间瘫痪的根本原因是？",
          options: [
            "交换机把广播帧改造成了 IPv6 报文导致无法识别",
            "二层以太网数据帧头里没有类似 IP 的 TTL 寿命字段，广播帧会在环路里被无限复制形成广播风暴",
            "两根网线的双绞线颜色不一致发生了物理短路",
            "DHCP 服务器会把所有电脑的 IP 回收成 0.0.0.0"
          ],
          answer: 1,
          explain: "三层 IP 包有 TTL 防止无限转圈，而二层以太帧没有 TTL 计数器，一旦存在闭合环路且无 STP 阻塞，广播帧会呈指数级循环复制，瞬间塞满带宽并打爆 CPU。"
        },
        {
          q: "在 STP 根桥选举中，三台交换机配置如下：SW1 优先级 `4096`（MAC `00E0-FC00-0033`）、SW2 优先级 `32768`（MAC `00E0-FC00-0011`）、SW3 优先级 `0`（MAC `00E0-FC00-0022`）。谁会当选根桥？",
          options: [
            "SW1，因为优先级必须大于 0 才生效",
            "SW2，因为它的 MAC 地址最小",
            "SW3，因为桥 ID（BID）先比优先级，越小越优先，0 小于 4096 和 32768",
            "三台交换机平分根桥角色"
          ],
          answer: 2,
          explain: "STP 比较桥 ID（BID）的规则是先比优先级（数值越小越优先），优先级相同才比 MAC 地址；`stp root primary` 命令正是把优先级自动设为最小值 `0` 来稳拿根桥！"
        },
        {
          q: "在 STP 拓扑稳定后，被选举为预备/阻塞端口（AP / Discarding 状态）的交换机网口，以下行为描述正确的是？",
          options: [
            "彻底关闭电源，既不收业务帧也不收 BPDU 报文",
            "不转发用户业务数据帧，但继续侦听 BPDU 心跳，待主链路故障时自动接管恢复通信",
            "只丢弃单播帧，继续正常泛洪所有广播帧",
            "会自动把对端端口改成 Access 模式"
          ],
          answer: 1,
          explain: "AP 端口逻辑阻塞了业务流量以消除环路，但必须持续接收并监听 BPDU，否则无法在主链路断开时感知拓扑变化并自动切换。"
        },
        {
          q: "工程师在华为交换机上想快速核查每个网口的 STP 角色（如 `ROOT`、`DESI`、`ALTE`）和当前状态，应该在用户视图 `<SW1>` 执行哪条命令？",
          options: [
            "`display mac-address`",
            "`display stp brief`",
            "`stp root secondary`",
            "`display port vlan`"
          ],
          answer: 1,
          explain: "`display stp brief` 可以用最简洁的表格列出每个参与生成树端口的 MSTID、端口名、Role（角色：`ROOT`/`DESI`/`ALTE`）和 State（状态：`FORWARDING`/`DISCARDING`）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 2-4：Eth-Trunk 链路聚合
     * ====================================================================== */
    {
      id: "hcia-2-4-eth-trunk",
      order: 2.4,
      code: "2-4",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第3章 构建以太交换网络（核心权重 22%）",
      title: "一根千兆线不够跑怎么办？—— Eth-Trunk 链路聚合",
      subtitle: "把多根并排物理网线捆成 1 根逻辑宽车道：STP 不阻塞、带宽翻倍、断一根不断网，对比手工与 LACP 静态模式",
      oneGoal: "一句话目标：理解 Eth-Trunk 怎么同时解决带宽瓶颈与 STP 浪费，分清手工模式和 LACP 静态模式，并记住成员口必须一致的参数。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一课（<code>2-3</code>）的 STP 成功保住了公司不瘫痪，但它也挺“死板”：两台核心交换机之间并排插了两根 1Gbps 的网线，STP 一看“呀，围成双线环路了！”，咔嚓把第二根线锁死吃灰，平时还是只能跑 1Gbps！<strong>怎么把两根线的带宽全部用起来，还不触发 STP 阻塞？</strong></p>
        </div>

        <div class="story-block">
          <h2>🛣️ 一、化零为整：Eth-Trunk 链路聚合的三大神技</h2>
          <p>
            <strong><span class="term" data-term="eth-trunk">Eth-Trunk（链路聚合）</span></strong> 就是把两台设备之间并排连着的多根物理网线（华为常见最多捆绑 8 根活动线），用软件合并成 <strong>1 个逻辑大接口（如 <code>Eth-Trunk 1</code>）</strong>！捆好之后瞬间获得三个好处：
          </p>
          <p>
            1. <strong>带宽叠加、不被 STP 阻塞：</strong>2 根 1G 线捆成 <code>Eth-Trunk 1</code>，在 STP 眼里它就是<strong>“1 根 2Gbps 的粗网线”</strong>，根本没有环路，两根线全速干活！<br/>
            2. <strong>逐流负载分担（防乱序）：</strong>交换机会按数据包特征（如源/目的 IP 或 MAC）做哈希计算，把不同电脑的流量均匀分摊到两根线上——而且<strong>同一条视频/文件流永远走同一根物理线</strong>，确保数据包不会先发后到乱序！<br/>
            3. <strong>链路级毫秒冗余：</strong>如果其中 1 根光纤被碰松拔掉，另一根线在毫秒级内接管全部流量，业务几乎无感不断网！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🚗 生活类比：把两条并排小桥并成一条双向宽车道高速桥</div>
            <p>没捆绑时，STP 为了防绕圈直接给第二条小桥拉起栏杆封路；用 Eth-Trunk 拆掉中间护栏后，在地图上它就是 1 条双车道宽马路——通行量翻倍，就算一条车道临时维修锥桶封道，车流照样顺着另一车道嗖嗖跑！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>⚖️ 二、实战怎么选模式？—— 手工负载分担 vs LACP 静态模式</h2>
          <p>
            把两根线捆进 <code>Eth-Trunk 1</code> 有两种最常见模式，考试和实战强烈推荐优先看清区别：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>对比维度</th><th>手工负载分担模式（默认）</th><th>LACP 静态模式（<code>mode lacp-static</code>）</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>有没有监工发报文？</strong></td>
                <td>没有！完全靠人眼确认网线插对</td>
                <td><strong>有 <span class="term" data-term="lacp">LACP 协议</span></strong> 定时发 LACPDU 互相核对</td>
              </tr>
              <tr>
                <td><strong>插错口 / 单向光纤故障</strong></td>
                <td>发现不了！会默默丢一半包，极难排障</td>
                <td><strong>自动检测并踢掉异常链路</strong>，保住业务不丢包</td>
              </tr>
              <tr>
                <td><strong>支不支持 M:N 备份线？</strong></td>
                <td>不支持，插几根全跑几根</td>
                <td>支持（如插 3 根设 2 活动 + 1 热备，断 1 根备胎秒顶上）</td>
              </tr>
              <tr>
                <td><strong>适用场景</strong></td>
                <td>对端老设备不支持 LACP 时才将就用</td>
                <td><strong>现代企业园区与数据中心首选！</strong></td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>⚠️ 成员口捆绑铁律（配错立刻起不来）：</strong>打算捆进同一个 <code>Eth-Trunk</code> 的所有物理口，必须做到<strong>四一致</strong>——① <strong>两端模式一致</strong>（都是手工或都是 lacp-static）；② <strong>物理速率一致</strong>（不能一根千兆一根百兆混捆）；③ <strong>双工模式一致</strong>（全双工）；④ <strong>VLAN/Trunk 配置一致</strong>（直接配在 <code>Eth-Trunk 1</code> 逻辑口上，它会自动下发同步给所有成员口！）。
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：把 G0/0/1 和 G0/0/2 捆成 LACP 聚合口并放行 VLAN 10 20</div>
          <pre class="cli-decode-code">[SW1] interface Eth-Trunk 1
[SW1-Eth-Trunk1] mode lacp-static
[SW1-Eth-Trunk1] trunkport GigabitEthernet 0/0/1 to 0/0/2
[SW1-Eth-Trunk1] port link-type trunk
[SW1-Eth-Trunk1] port trunk allow-pass vlan 10 20</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>interface Eth-Trunk 1</code> 创建并进入编号为 1 的逻辑聚合口</span>
            <span class="cli-word-chip"><code>mode lacp-static</code> 启用更安全的 LACP 静态聚合模式</span>
            <span class="cli-word-chip"><code>trunkport ... 0/0/1 to 0/0/2</code> 把物理口批量拉进这个聚合群</span>
            <span class="cli-word-chip"><code>port link-type trunk</code> 后续 Trunk/VLAN 全配在逻辑口上，别单独配物理口！</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>排障与反悔：</strong>回 <code>&lt;SW1&gt;</code> 敲 <code>display eth-trunk 1</code> 看每个成员口状态是不是 <code>Selected</code>（选中干活）；想把某个物理口移出聚合群，敲 <code>undo trunkport GigabitEthernet 0/0/2</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我捆了两根 1Gbps 的网线成 2Gbps 聚合口，用一台电脑下载单个超大电影文件能跑到 2Gbps 吗？</div>
            <div class="qa-a"><strong>通常只能跑到 1Gbps！</strong>因为 Eth-Trunk 默认按“逐流”哈希分担——单个下载连接的源/目的 IP 和端口不变，为了防止包乱序，交换机会把这同一条流固定放在其中 1 根线上跑。但公司里几十上百台电脑同时上网时，大家的流会均匀分散到两条线上，总吞吐就能跑满 2Gbps！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：物理口拉进 Eth-Trunk 之前，如果原来上面配过 Access/Trunk 或 VLAN 命令会怎样？</div>
            <div class="qa-a">交换机会直接拒绝加入并报错！必须先用 <code>undo</code> 把物理口恢复成干净的默认配置，再加进 <code>Eth-Trunk</code>，之后统一在 <code>Eth-Trunk 1</code> 接口下配 VLAN/Trunk。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：SW1 的 Eth-Trunk 配了 <code>mode lacp-static</code>，SW2 忘了敲默认还是手工模式，能正常干活吗？</div>
            <div class="qa-a">不能正常协商！一端在发 LACP 纸条等回复，另一端完全不理它，聚合状态会异常甚至无法转发。<strong>两端模式必须一模一样！</strong></div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话（HCIA 第 2 章以太交换 4 课圆满完成！）：</strong><br/>
          1. <strong>Eth-Trunk</strong> 把多根物理并行线逻辑捆成 1 根宽车道，<strong>STP 当单线看、带宽叠加、断一线毫秒切换</strong>。<br/>
          2. 优先使用 <strong><code>mode lacp-static</code></strong>，能自动发现插错口与单向故障，并支持 M:N 热备。<br/>
          3. 牢记<strong>一致铁律</strong>：成员口须干净、速率/双工/模式两端一致，<strong>VLAN 与 Trunk 统一配在 Eth-Trunk 逻辑口上</strong>。<br/>
          <em>👉 下一章预告：既然二层房间（VLAN）、干道（Trunk）、防环（STP）和宽车道（Eth-Trunk）全部建好了，接下来我们就把隔开的财务和研发打通——<strong>IP 互联、VLANIF 跨网段路由、DHCP 自动发号与 IPv6</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-2-4-eth-trunk",
      vizIntro: "点击步骤或「重播本步动画」，看清两根并排千兆线怎么从“被 STP 锁一根”变成“Eth-Trunk 1 双车道 2G 全开”，以及双流哈希分担、拔纤毫秒接管与 LACPDU 监工踢掉坏线！",
      labId: "lab-hcia-2-4-eth-trunk",
      labIntro: "两台核心交换机 `SW1` 和 `SW2` 间的 `Eth-Trunk 1` 开局处处是坑：模式不一致、`G0/0/2` 速率错配成 100M、VLAN 配错位置！请点击修改两端配置，发起「双流压测」跑满 2Gbps，再亲手「拔掉 G0/0/1 光纤」验证业务不断网！",
      quizzes: [
        {
          q: "两台核心交换机之间并排连着两根 1Gbps 网线，将它们加入同一个 `Eth-Trunk 1` 后，STP（生成树协议）会如何看待这两根线？",
          options: [
            "STP 依然会认为存在二层环路，并把其中一根线阻塞成 AP 状态",
            "STP 把 `Eth-Trunk 1` 整体当作 1 根逻辑链路处理，不会触发环路阻塞，两根线可同时转发",
            "STP 会自动把两条线降速成百兆",
            "STP 会把 VLAN 10 固定放进第 1 根线、VLAN 20 固定放进第 2 根线"
          ],
          answer: 1,
          explain: "链路聚合在逻辑层把多根物理线合并成单一逻辑接口，所以在 STP 看来它就是一条无环链路，既保留冗余又释放全部带宽。"
        },
        {
          q: "相比默认的手工负载分担模式，工程中更推荐在 `Eth-Trunk` 上启用 `mode lacp-static`（LACP 静态模式）的核心原因是？",
          options: [
            "LACP 可以让两根百兆线直接跑出万兆带宽",
            "LACP 会通过报文交互自动核对对端身份与链路健康，能及时剔除插错口或单向故障链路",
            "LACP 无需两端配置相同的聚合模式就能正常协商",
            "LACP 可以免除交换机之间配置 Trunk 和 VLAN"
          ],
          answer: 1,
          explain: "手工模式没有协议交互探测，一旦接错端口或出现单向光纤故障极易静默丢包；LACP 静态模式靠 LACPDU 报文实时检测并支持 M:N 活动/备份阈值。"
        },
        {
          q: "两台交换机通过 2 根 1Gbps 光纤组成 2Gbps 的 `Eth-Trunk 1`。小明在电脑 A 上向服务器 B 发起单条大文件 TCP 下载连接，在没有其他流量竞争时，他的实际下载速率上限通常接近多少？",
          options: [
            "接近 2Gbps，因为单个文件会自动拆成两半同时走两根线",
            "接近 1Gbps，因为 Eth-Trunk 默认按逐流哈希转发，同一条连接固定走同一根物理线以防止乱序",
            "接近 500Mbps，因为另一根线会消耗一半带宽发心跳",
            "接近 100Mbps，因为汇聚口会自动限速"
          ],
          answer: 1,
          explain: "逐包负载分担容易导致数据包乱序到达并触发 TCP 重传；因此交换机默认按“逐流”分担，多用户并发总带宽可达 2Gbps，但单条流上限仍是单根成员口的 1Gbps。"
        },
        {
          q: "工程师将 `G0/0/1` 和 `G0/0/2` 加入 `Eth-Trunk 1` 后，想让这条聚合干道同时承载 `VLAN 10` 和 `VLAN 20`，以下做法最规范的是？",
          options: [
            "只给 `G0/0/1` 配 `trunk allow-pass vlan 10`，给 `G0/0/2` 配 `vlan 20`",
            "直接在逻辑口 `interface Eth-Trunk 1` 下配置 `port link-type trunk` 和 `port trunk allow-pass vlan 10 20`",
            "必须把物理口速率改成一端千兆一端百兆",
            "只需在 SW1 上配置，SW2 会自动同步变成 Trunk"
          ],
          answer: 1,
          explain: "加入聚合组后，业务属性（如 Trunk 类型、放行 VLAN）必须统一配置在 `Eth-Trunk` 逻辑口上，两端配置也必须保持一致。"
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
