/* 数通小白成长营 — HCIP 仿真题库（多选题 / 判断题 / 回显与拓扑排障题） */
(function () {
  "use strict";

  window.DATACOM_EXAM_BANK = [
    /* ======================================================================
     * 一、多选题（10 题，覆盖 H12-821 / H12-831 核心考点）
     * ====================================================================== */
    {
      id: "eb-multi-ospf-neighbor",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-2-1-ospf-fsm-packets",
      q: "两台华为路由器通过以太网接口直连，尝试建立 OSPF 邻居关系。下列哪些参数必须两端保持一致，否则邻居无法正常建立到 Full 状态？",
      options: [
        "接口所属的 OSPF 区域 ID（Area ID）",
        "接口发送 Hello 报文的间隔与死亡时间（Hello / Dead Timer）",
        "两台路由器的 OSPF 进程号（Process ID）",
        "区域的认证方式与认证密钥"
      ],
      answer: [0, 1, 3],
      explain: "OSPF 建邻要求 Area ID、Hello/Dead 时间、认证方式及密钥、特殊区域标记（如 Stub/NSSA）以及同网段掩码（MA 网络）等一致；进程号仅具有本地意义，两端可以不同（如 R1 用 ospf 1、R2 用 ospf 100）。"
    },
    {
      id: "eb-multi-bgp-loop",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-4-1-bgp-basics-peers",
      q: "关于 BGP 协议防环机制的描述，下列哪些说法是正确的？",
      options: [
        "EBGP 路由通过检查 AS_Path 属性中是否包含本 AS 号来防止 AS 间环路",
        "IBGP 水平分割规则规定：从 IBGP 邻居学到的路由不再通告给其他 IBGP 邻居",
        "路由反射器（RR）使用 Originator_ID 和 Cluster_List 属性防止反射引起的环路",
        "BGP 依靠 TTL=1 就能彻底防止全网所有类型的路由环路"
      ],
      answer: [0, 1, 2],
      explain: "BGP 三大经典防环：① AS 间靠 AS_Path；② AS 内靠 IBGP 水平分割；③ 部署 RR 后靠 Originator_ID（防单簇内环）和 Cluster_List（防多簇间环）。TTL=1 仅限制直连 EBGP 会话建立范围，无法防路由环路。"
    },
    {
      id: "eb-multi-isis-vs-ospf",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-3-2-isis-dis-sync",
      q: "在大型骨干网中对比 IS-IS 与 OSPF，下列哪些属于 IS-IS 的典型特征？",
      options: [
        "基于数据链路层（OSI CLNP）直接封装，不依赖 IP 协议即可运行",
        "广播网中选举的 DIS 支持抢占，且不存在类似 BDR 的备份角色",
        "使用灵活的 TLV（Type-Length-Value）结构扩展，天生易于支持 IPv6 双栈",
        "广播网络中所有路由器都必须与 DIS 建立邻接关系并等待 40 秒选举时间"
      ],
      answer: [0, 1, 2],
      explain: "IS-IS 直接封装在二层帧上、TLV 扩展性极强，且 DIS 支持抢占、无备胎（无 BDR）。DIS 选举没有 OSPF 那种 40 秒 Waiting 时间，通常只需几个 Hello 间隔即可完成抢占选举。"
    },
    {
      id: "eb-multi-rstp-features",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-6-1-rstp",
      q: "相比传统 STP（802.1D），RSTP（802.1w）通过哪些改进将拓扑收敛时间从 30~50 秒压缩到秒级？",
      options: [
        "引入 P/A（Proposal/Agreement）快速握手协商机制，在点对点链路免等待转发",
        "新增 Alternate（预备）端口和 Backup（备份）端口角色，实现根口或指定口故障快速切换",
        "将监听（Listening）与学习（Learning）合并为 Discarding 状态并精简端口状态",
        "取消所有 BPDU 报文的周期性发送，仅在链路断开时发送报文"
      ],
      answer: [0, 1, 2],
      explain: "RSTP 仍会每 2 秒周期性发送 BPDU（且非根桥也独立按 Hello Time 发送，而不是只转发根桥 BPDU）。其提速核心靠：P/A 握手、Alternate/Backup 备胎角色、精简为 3 种状态及边缘端口（EP）。"
    },
    {
      id: "eb-multi-route-policy",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-5-1-prefix-policy",
      q: "关于华为设备 `route-policy` 与 `ip ip-prefix` 的匹配逻辑，下列哪些表述正确？",
      options: [
        "同一条 `node` 下存在多个 `if-match` 条件时，彼此之间是“与（AND）”的关系",
        "同一个 `if-match ip-prefix` 引用多个前缀列表项或同一前缀列表有多个 index 时，按序号从小到大匹配",
        "`route-policy` 末尾存在隐含的 `deny all`，若只配置了局部 permit 节点且无空 permit 节点，其余路由会被拒绝",
        "配置了空的 `route-policy RP1 permit node 20`（无任何 if-match）会拒绝所有剩余路由"
      ],
      answer: [0, 1, 2],
      explain: "牢记口诀：同一 node 内不同 `if-match` 是“与”关系，不同 node 之间是“或”关系（从小到大依次比，命中即停），末尾隐含拒绝一切；空的 `permit` 节点表示匹配所有剩余路由并放行！"
    },
    {
      id: "eb-multi-vrrp-bfd",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-10-2-bfd",
      q: "在企业园区核心层部署 VRRP 网关冗余并联动 BFD 时，下列哪些说法是正确的？",
      options: [
        "BFD 可以把传统 VRRP 秒级（约 3 秒）的主备感知切换时间缩短至毫秒级",
        "VRRP 既可以通过 `track interface` 监控上行链路，也可以通过 `track bfd-session` 实现跨设备感知故障",
        "BFD 检测会话只能用于 VRRP，无法联动 OSPF 或 BGP 协议",
        "主网关恢复后若开启了抢占模式（默认开启），通常建议配合抢占延迟（preempt-mode timer delay）避免业务震荡"
      ],
      answer: [0, 1, 3],
      explain: "BFD 是通用毫秒级心电监护仪，可同时联动静态路由、OSPF、IS-IS、BGP 和 VRRP；主网关回切时配合抢占延迟，可等路由收敛稳定后再接管流量。"
    },
    {
      id: "eb-multi-ipv6-ndp",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: false,
      lessonId: "core-8-2-icmpv6-ndp",
      q: "IPv6 取消了广播和 ARP 协议，改由基于 ICMPv6 的邻居发现协议（NDP）承担多种核心职能。下列哪些功能是由 NDP 实现的？",
      options: [
        "地址解析（通过 NS / NA 报文替代 IPv4 ARP 解析目标 MAC）",
        "重复地址检测（DAD，确保接口新配 IPv6 地址在链路上唯一）",
        "路由器发现与前缀通告（RS / RA 报文支持 SLAAC 无状态自动配置）",
        "动态计算跨多跳自治系统之间的 BGP 最优 AS_Path 路径"
      ],
      answer: [0, 1, 2],
      explain: "NDP 负责链路层与同网段发现工作：地址解析（NS/NA）、DAD、RS/RA（SLAAC 无状态配置）、邻居状态追踪（NUD）和重定向。跨 AS 选路是 BGP4+ 的职责。"
    },
    {
      id: "eb-multi-mpls-rd-rt",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "multi",
      isCase: false,
      lessonId: "adv-5-3-mpls-vpn-core",
      q: "在 MPLS L3VPN 网络中，某运营商同时承载 A 银行和 B 银行两家客户，两家私网都使用了 `10.1.0.0/16` 网段。关于 RD 与 RT 的分工，下列哪些描述正确？",
      options: [
        "RD（Route Distinguisher）与 IPv4 前缀拼接成 96 位 VPNv4 地址，用于在控制平面区分撞号的重叠私网路由",
        "RT（Route Target）本质上是 BGP 扩展团体属性，分为 Export RT 与 Import RT，用于精确控制各 VRF 之间的路由互通策略",
        "只要两端 PE 上配置的 RD 完全相同，两个 VRF 就一定能互相学习对方的路由",
        "一台 PE 上不同客户的 VPN 实例之间可以拥有不同的 Export / Import RT，以实现 Hub-and-Spoke 或局部互通"
      ],
      answer: [0, 1, 3],
      explain: "黄金区分：RD 只管“防撞号起唯一身份证”（不同 PE 的同客户甚至可以配不同 RD）；RT 才管“谁能接收谁的路由”（本端 Export RT 必须与对端 Import RT 有交集）。"
    },
    {
      id: "eb-multi-l2-sec-trio",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "multi",
      isCase: false,
      lessonId: "adv-4-3-snooping-dai-ipsg",
      q: "在企业接入层交换机上部署「DHCP Snooping + DAI + IPSG」安全铁三角时，下列哪些配置原则是正确的？",
      options: [
        "将连接合法 DHCP 服务器的上行接口设为 `dhcp snooping trusted` 信任口",
        "将连接普通办公工位电脑的接口保留为非信任口（Untrusted），防止员工私接小路由冒充 DHCP 服务器",
        "DAI 和 IPSG 都依赖 DHCP Snooping 动态生成的「IP + MAC + 接口 + VLAN」绑定表进行报文合法性校验",
        "开启 DHCP Snooping 后，必须把所有接员工电脑的口全部设为信任口，否则员工无法领到 IP"
      ],
      answer: [0, 1, 2],
      explain: "接入层默认非信任口会丢弃伪造的 DHCP Offer/ACK 报文，只有连合法服务器的上行口才配 trusted；若把员工口也设成 trusted，私接路由器发假 IP 就拦不住了！"
    },
    {
      id: "eb-multi-cutover",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "multi",
      isCase: false,
      lessonId: "adv-6-2-cutover",
      q: "某金融企业计划在凌晨 01:00–04:00 进行核心交换机割接升级。按照工程规范，下列哪些做法是割接前与割接中必须执行的？",
      options: [
        "割接前保存并采集现网路由表、邻居状态、关键接口状态和业务连通性基线快照",
        "提前编写并评审可执行的回退方案与明确的时间触发点（回退红线）",
        "割接后逐项执行冒烟验证（管理平面、路由邻居、核心业务 Ping/应用访问）并观察指标",
        "为了节省窗口时间，割接前不备份原配置，遇到异常直接现场恢复出厂重敲"
      ],
      answer: [0, 1, 2],
      explain: "割接铁血四阶段：基线快照与回退预案 → 窗口变更 → 冒烟验证 → 超时未达标立即无条件回退。不留配置备份和回退红线是生产网大忌！"
    },

    /* ======================================================================
     * 二、判断题（8 题，覆盖高频概念陷阱）
     * ====================================================================== */
    {
      id: "eb-judge-ospf-stub",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-2-3-ospf-special-summary",
      q: "判断：OSPF 骨干区域（Area 0）可以配置为 Stub（末节）区域，以减少核心路由器的 LSDB 内存占用。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 1,
      explain: "错误！OSPF 规定 Area 0 绝不能配置为 Stub / Totally Stub / NSSA 区域，且 Stub 区域内不能存在 ASBR，虚链路也不能穿越 Stub 区域。"
    },
    {
      id: "eb-judge-ibgp-nhl",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-4-1-bgp-basics-peers",
      q: "判断：默认情况下，AS 边界路由器（ASBR）将从 EBGP 邻居学到的路由再通告给本 AS 内的 IBGP 邻居时，不会自动修改该路由的 Next_Hop 属性。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 0,
      explain: "正确！BGP 默认向 EBGP 邻居发路由时把下一跳改成自己，但向 IBGP 邻居转发 EBGP 路由时**保留原下一跳不变**，因此通常需要手工敲 `peer x.x.x.x next-hop-local`。"
    },
    {
      id: "eb-judge-isis-dis",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-3-2-isis-dis-sync",
      q: "判断：在 IS-IS 广播网络中，若现役 DIS 已经正常稳定运行，新加入一台优先级更高的路由器不会抢占成为新的 DIS。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 1,
      explain: "错误！这正是 IS-IS 和 OSPF 最容易考混的相反脾气：OSPF 的 DR **不抢占**，而 IS-IS 的 DIS **支持抢占**（且没有备份 BDR）。"
    },
    {
      id: "eb-judge-rstp-ep",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-6-1-rstp",
      q: "判断：在 RSTP 中，已配置为边缘端口（Edged Port）的接口一旦收到对端发来的 BPDU 报文，会立即丧失边缘端口属性并退化为普通 RSTP 端口重新参与生成树计算。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 0,
      explain: "正确！边缘端口正常接电脑跳过等待直接转发；但如果有人私接了交换机导致它收到 BPDU，它会立刻变回普通端口重新防环（若想直接阻断关口防私接，可另配 BPDU 保护）。"
    },
    {
      id: "eb-judge-nssa-7to5",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-2-3-ospf-special-summary",
      q: "判断：在 OSPF NSSA 区域中，由该区域内的 ASBR 引入外部路由后先生成 7 类 LSA，再由连接该区域的 ABR 负责将其转换为 5 类 LSA 泛洪到 Area 0 及其他普通区域。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 0,
      explain: "正确！NSSA 区域不允许直接存在 5 类 LSA，所以 ASBR 只发 7 类（仅本 NSSA 内可见），走出 NSSA 大门时由 ABR（多台 ABR 时由 Router-ID 最大者）执行“7 转 5”。"
    },
    {
      id: "eb-judge-mpls-php",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "judge",
      isCase: false,
      lessonId: "adv-5-2-ldp-php",
      q: "判断：MPLS 的倒数第二跳弹出（PHP）机制使用特殊隐式空标签值 `3`；倒数第二跳 LSR 弹出外层标签后再将报文转发给 Egress 出口路由器，从而减少 Egress 一次查标签表的开销。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 0,
      explain: "正确！记住高频数字 `3` = Implicit Null（隐式空标签）。Egress 给倒数第二跳分配标签 `3`，让它在发给最后一跳前先剥掉公网标签。"
    },
    {
      id: "eb-judge-ipv6-arp",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "judge",
      isCase: false,
      lessonId: "core-8-2-icmpv6-ndp",
      q: "判断：IPv6 网络中仍然存在广播地址（例如全 1 广播），并且继续使用传统的二层 ARP 协议将 IPv6 地址解析为 MAC 地址。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 1,
      explain: "错误！IPv6 彻底取消了广播地址和传统 ARP，所有类似功能统一改为更高效、更安全的组播报文 + ICMPv6 NDP（NS / NA）实现。"
    },
    {
      id: "eb-judge-bgp-noexport",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "judge",
      isCase: false,
      lessonId: "adv-2-1-bgp-regex-comm-orf-rr",
      q: "判断：给某条 BGP 路由打上公认团体属性 `no-export` 后，接收该路由的路由器不会将其通告给任何 EBGP 邻居（但仍可在当前 AS 内的 IBGP 邻居间传递）。",
      options: [
        "正确（True）",
        "错误（False）"
      ],
      answer: 0,
      explain: "正确！牢记两个易混团体属性：`no-export` 不出本 AS（可以发 IBGP，不能发给其他 AS 的 EBGP）；`no-advertise` 更狠，IBGP 和 EBGP 都不再往外发！"
    },

    /* ======================================================================
     * 三、命令回显 / 拓扑排障题（10 题，isCase: true，带真实华为回显块）
     * ====================================================================== */
    {
      id: "eb-case-ospf-exstart",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-2-1-ospf-fsm-packets",
      q: "在 R1 上执行 `display ospf peer` 查看直连邻居 R2，状态长时间停留在 `ExStart` 无法进入 `Full`。结合下面回显，最可能的原因与排查方向是？",
      codeBlock: "<R1> display ospf peer brief\n OSPF Process 1 with Router ID 1.1.1.1\n        Peer Statistic Information\n -------------------------------------------------------------\n Area Id         Interface              Neighbor id     State\n 0.0.0.0         GigabitEthernet0/0/1   2.2.2.2         ExStart\n -------------------------------------------------------------\n<R1> display interface GigabitEthernet0/0/1 | include MTU\n The Maximum Transmit Unit is 1500\n<R2> display interface GigabitEthernet0/0/1 | include MTU\n The Maximum Transmit Unit is 1400",
      options: [
        "两端接口的 MTU 不一致（1500 vs 1400），导致 DD 报文协商卡在 ExStart",
        "两端接口的 OSPF Area ID 不一致",
        "两端路由器的 Router-ID 发生了冲突",
        "R1 上把该接口配置成了 silent-interface 静默口"
      ],
      answer: 0,
      explain: "OSPF 卡在 `ExStart` / `Exchange` 最经典的原因就是两端接口 MTU 不一致（且开启了 `ospf mtu-enable` 检查）！Area ID 不一致或 silent-interface 根本不会建立到 ExStart。"
    },
    {
      id: "eb-case-ospf-2way",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-2-1-ospf-fsm-packets",
      q: "某以太网段接入了 R1、R2、R3 三台路由器。管理员在 R1 上查看与 R2 的 OSPF 邻居回显如下，为什么双方一直停在 `2-Way` 状态？",
      codeBlock: "<R1> display ospf peer\n Area 0.0.0.0 interface 10.0.123.1(GigabitEthernet0/0/0)'s neighbors\n Router ID: 2.2.2.2     Address: 10.0.123.2\n   State: 2-Way          Mode:Nbr is  Slave   Priority: 0\n   DR: 10.0.123.3        BDR: None            MTU: 0\n Local DR Priority: 0",
      options: [
        "R1 与 R2 的 DR 优先级都被设为 0（均为 DRother），在 MA 网络中 DRother 之间停在 2-Way 属正常现象",
        "R1 与 R2 的 Hello 间隔时间配置不一致",
        "R1 与 R2 的密码认证失败",
        "R1 所在区域没有配置 Area 0 骨干区域"
      ],
      answer: 0,
      explain: "在广播（MA）网络中，为了减少泛洪压力，所有路由器只和 DR、BDR 建立 `Full` 邻接；DRother 之间永远停在 `2-Way`（双方都能互相认出对方），这是**完全正常**的设计！"
    },
    {
      id: "eb-case-bgp-no-best",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-4-1-bgp-basics-peers",
      q: "R3（IBGP 内部路由器）查看 BGP 路由表，发现前缀 `100.1.1.0/24` 前面只有 `i` 而没有 `*>`（最优有效标记），导致路由无法下发进 IP 路由表。结合回显应如何修复？",
      codeBlock: "<R3> display bgp routing-table\n BGP Local router ID is 3.3.3.3\n Status codes: * - valid, > - best, i - internal\n\n      Network          NextHop        MED        LocPrf    PrefVal Path/Ogn\n i    100.1.1.0/24     202.100.1.2               100       0       200i\n\n<R3> display ip routing-table 202.100.1.2\n (No matching route found)",
      options: [
        "在 AS 边界路由器 R2 上对其 IBGP 邻居 R3 配置 `peer 3.3.3.3 next-hop-local`",
        "在 R3 上将 `100.1.1.0/24` 的 Local_Pref 改成 0",
        "把 R3 的 BGP AS 号改成与外部相同的 200",
        "在 R3 上配置 `undo summary` 关闭自动汇总"
      ],
      answer: 0,
      explain: "回显非常典型：R3 收到的下一跳是外网公网口 `202.100.1.2`，但 R3 内部路由表查不到它（下一跳不可达 → 没有 `*` 有效标记）！最标准做法是在边界 R2 上配 `peer 3.3.3.3 next-hop-local`。"
    },
    {
      id: "eb-case-bgp-select",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-4-3-bgp-selection",
      q: "R1 的 BGP 路由表同时收到了两条去往 `172.16.10.0/24` 的有效路径。根据华为 BGP 选路黄金顺序，R1 最终会优选哪一条？依据哪个属性？",
      codeBlock: "<R1> display bgp routing-table 172.16.10.0\n Path #1: NextHop 10.0.12.2  PrefVal: 0    LocPrf: 150   Path: 65002 65003 i\n Path #2: NextHop 10.0.13.3  PrefVal: 100  LocPrf: 100   Path: 65004 65005 65003 i",
      options: [
        "优选 Path #2，因为首选值 PrefVal 排在选路第 1 位（100 > 0，越大越优）",
        "优选 Path #1，因为 Local_Pref 排在最前面（150 > 100）",
        "优选 Path #1，因为 AS_Path 长度更短（2 个 AS < 3 个 AS）",
        "两条路径都会被同时加表实现等价负载分担"
      ],
      answer: 0,
      explain: "华为 BGP 选路口诀第 1、2 句：**一比首选值（PrefVal，本地有效，大优），二比本地优先级（LocPrf，大优）**！虽然 Path #1 的 LocPrf 更高、AS_Path 更短，但第 1 关 PrefVal 已经分出胜负。"
    },
    {
      id: "eb-case-ip-prefix",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "multi",
      isCase: true,
      lessonId: "core-5-1-prefix-policy",
      q: "某路由过滤策略引用了如下前缀列表 `FILTER_IN`。下列哪些路由条目能够被该前缀列表 **permit 放行**？",
      codeBlock: "<R1> display ip ip-prefix FILTER_IN\n Prefix-list FILTER_IN\n Permitted 0\n Denied 0\n     index: 10    permit  10.1.0.0/16    greater-equal 24   less-equal 25",
      options: [
        "`10.1.10.0/24`",
        "`10.1.20.0/25`",
        "`10.1.0.0/16`",
        "`10.1.10.0/26`"
      ],
      answer: [0, 1],
      explain: "前 16 位必须匹配 `10.1.x.x`，且掩码长度必须落在 `[24, 25]` 闭区间内。因此 `/24` 和 `/25` 命中放行，而 `/16`（太短）和 `/26`（太长）都会落入末尾隐含 deny 被拒绝。"
    },
    {
      id: "eb-case-stp-brief",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-6-1-rstp",
      q: "管理员在交换机 SW3 上查看 `display stp brief` 输出如下。哪个端口当前被阻塞以消除环路？当根端口 `GE0/0/1` 断开时最可能由哪个端口接管？",
      codeBlock: "<SW3> display stp brief\n MSTID  Port                        Role  STP State     Protection\n   0    GigabitEthernet0/0/1        ROOT  FORWARDING      NONE\n   0    GigabitEthernet0/0/2        ALTE  DISCARDING      NONE\n   0    GigabitEthernet0/0/10       DESI  FORWARDING      NONE",
      options: [
        "`GE0/0/2` 当前阻塞防环，主根口断开时它将迅速升级为新 ROOT 端口接管",
        "`GE0/0/10` 当前阻塞防环，主根口断开时由 `GE0/0/10` 接管",
        "`GE0/0/1` 当前阻塞防环，因此 SW3 本身就是根桥",
        "三个端口都在转发，该交换机网络目前肯定存在广播风暴"
      ],
      answer: 0,
      explain: "`ALTE`（Alternate 预备端口）处于 `DISCARDING` 阻塞态负责防环，同时它就是现役 `ROOT` 根端口的备胎！一旦 `GE0/0/1` 断线，SW3 会立刻将 `GE0/0/2` 切换为新 ROOT 口。"
    },
    {
      id: "eb-case-vrrp-track",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-10-1-vrrp",
      q: "SW1 是 VRRP 主网关，SW2 是备网关（优先级 100）。管理员拔掉 SW1 的上行口 `GE0/0/1` 测试故障切换，却发现 SW1 依然牢牢霸占 `Master` 没让出流量。结合配置回显，问题出在哪里？",
      codeBlock: "[SW1-Vlanif10] display this\n interface Vlanif10\n  ip address 192.168.10.252 255.255.255.0\n  vrrp vrid 1 virtual-ip 192.168.10.254\n  vrrp vrid 1 priority 130\n  vrrp vrid 1 track interface GigabitEthernet0/0/1 reduced 20\n\n[SW2-Vlanif10] display this\n interface Vlanif10\n  ip address 192.168.10.253 255.255.255.0\n  vrrp vrid 1 virtual-ip 192.168.10.254\n  vrrp vrid 1 priority 100",
      options: [
        "SW1 上行断开后优先级降为 `130 - 20 = 110`，依然高于 SW2 的 `100`，所以 SW2 无法抢占！应把 reduced 值调大到 40 以上",
        "VRRP 的虚拟 IP 地址必须在 SW1 和 SW2 上配置为不同值",
        "SW1 和 SW2 的 VLANIF 真实 IP 不能在同一网段",
        "VRRP 默认不允许主备之间比较优先级"
      ],
      answer: 0,
      explain: "典型算术坑！`130 - 20 = 110 > 100`，SW1 虽然自罚了 20 分，但还是比备胎高，结果流量继续往断了上行线的死路里送。只需把 `reduced` 改为 `40`（降到 `90 < 100`）即可顺利切换。"
    },
    {
      id: "eb-case-isis-peer",
      stage: "HCIP-Core",
      examCode: "H12-821",
      type: "single",
      isCase: true,
      lessonId: "core-3-1-isis-net-levels",
      q: "R1 和 R2 直连启用了 IS-IS，但执行 `display isis peer` 一直为空。对比两台设备的配置回显，最直接的故障原因是什么？",
      codeBlock: "[R1] isis 1\n is-level level-1\n network-entity 49.0001.0000.0000.0001.00\n\n[R2] isis 1\n is-level level-1\n network-entity 49.0002.0000.0000.0002.00",
      options: [
        "两台设备都是纯 Level-1 路由器，但区域 ID 不同（`49.0001` vs `49.0002`），L1 只能在同区域内建邻",
        "两台设备的 System ID 不一致，必须改为完全相同",
        "两台设备的 IS-IS 进程号都是 1，发生了进程号冲突",
        "两台设备的 NET 地址末尾 NSEL 字节都用了 `00`"
      ],
      answer: 0,
      explain: "IS-IS 铁律：**Level-1 邻居必须在同一个 Area ID 内**（如都是 `49.0001`），跨区域只能建立 Level-2 邻居！而 System ID 必须全网唯一、NSEL 固定为 `00`。"
    },
    {
      id: "eb-case-mpls-php",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "single",
      isCase: true,
      lessonId: "adv-5-2-ldp-php",
      q: "在 MPLS 骨干网的倒数第二跳路由器 P1 上查看 `display mpls lsp`，发现去往目的地 `3.3.3.3/32` 的出标签值为 `3`（如下）。这意味着 P1 在转发报文给下一跳 PE2 时会做什么操作？",
      codeBlock: "<P1> display mpls lsp\n ----------------------------------------------------------------------\n FEC                In/Out Label   In/Out IF           Vrf Name\n 3.3.3.3/32         1025/3         -/GE0/0/1\n ----------------------------------------------------------------------",
      options: [
        "触发倒数第二跳弹出（PHP）：把收到的外层标签 `1025` 弹出剥掉，以原始 IP（或仅留内层 VPN 标签）发往 PE2",
        "丢弃该报文，因为标签值小于 16 属于非法错误标签",
        "把标签从 `1025` 替换成 `3` 后带着标签 `3` 发给 PE2",
        "重新触发 LDP 邻居断连并重算路由表"
      ],
      answer: 0,
      explain: "看到 `In/Out Label` 为 `1025/3` 时，千万别以为设备把 `3` 贴到线上发走了！标签 `3`（Implicit Null）就是倒数第二跳弹出（PHP）指令：**剥掉外层公网标签再往最后一跳转发**。"
    },
    {
      id: "eb-case-vpn-rt",
      stage: "HCIP-Adv",
      examCode: "H12-831",
      type: "single",
      isCase: true,
      lessonId: "adv-5-3-mpls-vpn-core",
      q: "PE1 和 PE2 之间 BGP VPNv4 邻居已建立 `Established`，但 PE2 始终学不到 PE1 上 `BANK_A` 的私网路由 `10.1.1.0/24`。检查两台 PE 的 VRF 配置回显如下，根因是什么？",
      codeBlock: "[PE1] display ip vpn-instance verbose BANK_A\n  Route Distinguisher : 100:1\n  Export VPN Targets  : 100:10\n  Import VPN Targets  : 100:10\n\n[PE2] display ip vpn-instance verbose BANK_A\n  Route Distinguisher : 100:2\n  Export VPN Targets  : 100:20\n  Import VPN Targets  : 100:20",
      options: [
        "两端 VRF 的 Export RT 与 Import RT 没有交集（PE1 导出 `100:10`，PE2 只导入 `100:20`），导致 VPNv4 路由被丢弃",
        "两端 VRF 的 RD 不一致（`100:1` vs `100:2`），MPLS VPN 强制要求 RD 完全相同",
        "PE1 和 PE2 上的 VPN 实例名称必须不一样",
        "PE1 缺少 `undo mpls ldp` 命令"
      ],
      answer: 0,
      explain: "RD 两端可以不同（它只负责给路由消撞号）；真正决定互通的是 **RT 交叉匹配**：PE1 发的标签是 `Export 100:10`，PE2 的门卫只放 `Import 100:20`，自然拒之门外！把 PE2 加上 `vpn-target 100:10 import-extcommunity`（同理 PE1 补导入）即可互通。"
    }
  ];
})();
