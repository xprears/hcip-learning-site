/* 数通小白成长营 — 网络黑话翻译小辞典 (HCIA -> HCIP Core -> HCIP Adv) */
window.DATACOM_GLOSSARY = [
  {
    key: "ip",
    term: "IP 地址",
    aliases: ["IP", "IPv4", "IP地址"],
    full: "Internet Protocol Address（互联网协议地址）",
    stage: "HCIA",
    oneLiner: "给网络里每台设备分配的「逻辑通信地址」，用来在跨房间、跨城市的复杂网络里准确定位包裹该寄往哪个网段、哪台电脑。",
    analogy: "就像快递单上的「省、市、街道、门牌号」——搬了家（换个网络）门牌号就会跟着变，但邮递员全靠它跨城指路。"
  },
  {
    key: "subnet-mask",
    term: "子网掩码",
    aliases: ["Subnet Mask", "掩码", "/24"],
    full: "Subnet Mask（子网掩码）",
    stage: "HCIA",
    oneLiner: "和 IP 地址成对出现的一把「标尺」，用来划清 IP 地址里前半截哪部分是「小区名（网段）」、后半截哪部分是「户号（主机）」，从而一眼判断对方是不是同一个局域网的邻居。",
    analogy: "就像看两个人的地址是不是「同一个小区」的分界线：小区名一样，直接下楼喊一声就行；小区名不一样，就必须把包裹交给小区门口的快递站（网关）。"
  },
  {
    key: "gateway",
    term: "默认网关",
    aliases: ["Gateway", "网关", "缺省网关"],
    full: "Default Gateway（默认网关）",
    stage: "HCIA",
    oneLiner: "电脑要访问其他网段或外网时必须经过的「第一站出口地址」，通常是连接本局域网的那台路由器接口（或三层交换机）的 IP。",
    analogy: "就像封闭小区唯一的「大门传达室兼顺丰寄件点」——同小区串门不用找它，但只要想把包裹寄出本小区，第一步必须先交到大门传达室。"
  },
  {
    key: "mac",
    term: "MAC 地址",
    aliases: ["MAC", "物理地址", "硬件地址"],
    full: "Media Access Control Address（媒体访问控制地址）",
    stage: "HCIA",
    oneLiner: "网卡出厂时烧录好的全球唯一 48 位硬件编号，专门负责在「同一个局域网内部」完成点对点的精准签收。",
    analogy: "就像每个人与生俱来的「身份证号」——不管你搬到哪个城市（换了什么 IP 门牌号），最后快递小哥敲开门核对本人签收时，认的是你不变的身份证号。"
  },
  {
    key: "switch",
    term: "交换机",
    aliases: ["Switch", "二层交换机", "以太网交换机"],
    full: "Ethernet Switch（以太网交换机）",
    stage: "HCIA",
    oneLiner: "把同一间办公室或同一网段里的电脑、打印机连在一起的「内部接线总管」，靠记住每个插口对应的 MAC 地址，把消息精准转给目标设备而不打扰别人。",
    analogy: "就像同一栋写字楼里的「智能内部收发员」——记住几号工位坐着谁（MAC 地址表），小王给小李递文件时直接点对点送到桌上，不用拿大喇叭全楼乱喊。"
  },
  {
    key: "router",
    term: "路由器",
    aliases: ["Router", "三层路由器"],
    full: "Router（路由器）",
    stage: "HCIA",
    oneLiner: "连接不同网段、不同城市网络的「跨网交通枢纽」，专门看数据包里的目标 IP 地址，查阅自己的路由表来决定下一跳该往哪条路转。",
    analogy: "就像城市之间的「大型邮政分拣中心」——收到寄往外省的包裹，看一眼收件省市（目标 IP），立刻查全国交通图把它发往下一站干线货车。"
  },
  {
    key: "lan-wan",
    term: "LAN 与 WAN",
    aliases: ["LAN", "WAN", "局域网", "广域网"],
    full: "Local Area Network / Wide Area Network（局域网 / 广域网）",
    stage: "HCIA",
    oneLiner: "LAN（局域网）是一间办公室、一栋楼或一个园区自己建的内部小网；WAN（广域网）则是借助运营商专线或互联网，把隔着几十上百公里的多个局域网连起来的跨地域大网。",
    analogy: "LAN 就像你们公司园区内部的「步行道与内线电话」，免费又极速；WAN 就像连接北京总部和上海分公司的「跨省高速公路」，距离远、通常要向运营商租车道。"
  },
  {
    key: "encapsulation",
    term: "封装与解封装",
    aliases: ["Encapsulation", "封装", "解封装"],
    full: "Data Encapsulation & Decapsulation（数据封装与解封装）",
    stage: "HCIA",
    oneLiner: "发送消息时，网络从上到下给原始数据一层层套上「应用层→传输层→IP 地址头→MAC 帧头」保护信封叫封装；接收方收到后再由外向内一层层拆信封叫解封装。",
    analogy: "就像寄贵重礼物：先把礼物装进礼盒，贴上写有远方省市地址的面单（IP 头），再装进当前同城骑手的配送袋（MAC 头）；每过一个中转站只需换最外层的配送袋，里面的远方面单原封不动。"
  },
  {
    key: "vlan",
    term: "VLAN",
    aliases: ["虚拟局域网", "VLAN隔离"],
    full: "Virtual Local Area Network（虚拟局域网）",
    stage: "HCIA",
    oneLiner: "在一台物理交换机上用软件「画格子」，把原本连在一起的电脑划分成互不打扰的多个独立逻辑小局域网，隔离广播垃圾流量并提升安全性。",
    analogy: "就像把一整层大平层办公室用隔音玻璃隔成「财务室（VLAN 10）」和「访客区（VLAN 20）」——虽然大家脚下踩着同一块地板（同一台交换机），但财务室里说话访客区完全听不见。"
  },
  {
    key: "trunk",
    term: "Trunk 干道口",
    aliases: ["Trunk", "干道链路", "802.1Q"],
    full: "Trunk Port（干道端口 / 中继端口）",
    stage: "HCIA",
    oneLiner: "交换机与交换机之间相连的「多部门共用主干通道」，通过给每个数据帧贴上不同颜色的 VLAN 号码牌（802.1Q 标签），让一根网线能同时运送多个 VLAN 的流量而不串门。",
    analogy: "就像连接两栋办公楼的「共用货运电梯」——财务部和研发部的箱子都能上同一部电梯，只要每个箱子贴好部门彩色贴纸，出电梯后就能各回各部门绝不拿混。"
  },
  {
    key: "stp",
    term: "STP 生成树",
    aliases: ["STP", "RSTP", "MSTP", "生成树"],
    full: "Spanning Tree Protocol（生成树协议）",
    stage: "HCIA",
    oneLiner: "交换机之间为了防断线往往会多插几根备用网线，但这会造成消息无限绕圈刷屏（二层环路）；STP 会自动把多余的环路端口「临时锁上待命」，平时防绕圈、主线一断立刻解锁顶上。",
    analogy: "就像商场的「平时上锁的消防备用门」——正常营业时锁住一道门防止顾客在环形走廊里原地鬼打墙；一旦主通道堵死，备用门立刻自动弹开救场。"
  },
  {
    key: "acl",
    term: "ACL 访问控制列表",
    aliases: ["ACL", "访问控制列表"],
    full: "Access Control List（访问控制列表）",
    stage: "HCIA",
    oneLiner: "写在路由器或交换机上的「黑白名单过滤规则」，按源 IP、目标 IP 或端口号逐条比对路过的数据包，决定放行（permit）还是直接拦下丢弃（deny）。",
    analogy: "就像写字楼闸机口拿着名单核对的「保安大哥」——名单第一条写着“穿拖鞋禁止入内（deny）”，第二条写着“员工工牌放行（permit）”，按顺序一条条对号入座。"
  },
  {
    key: "nat",
    term: "NAT 地址转换",
    aliases: ["NAT", "网络地址转换", "Easy IP"],
    full: "Network Address Translation（网络地址转换）",
    stage: "HCIA",
    oneLiner: "在公司或家里出口路由器上，把成百上千台设备内部私用的局域网 IP（如 192.168.x.x）统一替换成少量合法的运营商公网 IP 去上网，彻底解决全球公网 IPv4 不够分的问题。",
    analogy: "就像一家大公司的「前台总机号码」——公司里 500 个员工分机号外人根本打不进，但大家往外打电话时，对外显示的都是同一个公司总机号，回电时总机再按记录转回对应分机。"
  },
  {
    key: "dhcp",
    term: "DHCP 自动配地址",
    aliases: ["DHCP", "动态主机配置协议"],
    full: "Dynamic Host Configuration Protocol（动态主机配置协议）",
    stage: "HCIA",
    oneLiner: "设备一插网线或连上 Wi-Fi，自动向网络里的 DHCP 服务器领一套可用的 IP 地址、子网掩码、网关和 DNS，省去人工一台台手填还容易填重号的麻烦。",
    analogy: "就像餐厅门口的「自动取号排座机」——客人一进门点一下，机器立刻吐出一张空桌号（IP）并告诉你收银台在哪（网关），客人吃完走了桌号还能回收分给下一位。"
  },
  {
    key: "routing-table",
    term: "路由表",
    aliases: ["Routing Table", "display ip routing-table"],
    full: "IP Routing Table（IP 路由表）",
    stage: "HCIA",
    oneLiner: "每台路由器脑子里最核心的「指路账本」，记录着“想去哪个目标网段 → 该从自己哪个网口发出去、交给下一跳哪台路由器”，不在表里的目的地一律迷路丢包。",
    analogy: "就像火车站大厅的「全国换乘时刻牌」——想去广州？牌子上写着“去 3 号站台坐京广线先到武汉中转”，按牌子走准没错；牌子上没写的冷门地方，车站就只能拒收。"
  },
  {
    key: "static-route",
    term: "静态路由",
    aliases: ["Static Route", "ip route-static"],
    full: "Static Route（静态路由）",
    stage: "HCIA",
    oneLiner: "由网络管理员手工一条条敲命令写死在路由器里的固定指路规则，简单省性能，但如果前方修路断线，它不会自己绕道，必须人工去改。",
    analogy: "就像路口立着的「铁皮固定指路牌」——写死“往东走上大桥”，哪怕前面大桥塌了，铁皮牌也不会自己改字，除非工人拿着扳手跑过去重换一块。"
  },
  {
    key: "dynamic-route",
    term: "动态路由",
    aliases: ["Dynamic Route", "动态路由协议"],
    full: "Dynamic Routing Protocol（动态路由协议）",
    stage: "HCIA",
    oneLiner: "路由器之间运行同一种交流协议（如 OSPF、IS-IS、BGP），自动互相通报各自连着哪些网段；一旦某条网线断了，大家自动重算并秒切备用路线，无需人工熬夜改配置。",
    analogy: "就像手机里的「高德/百度实时联网导航」——前方高速一旦追尾封路，沿途司机自动上报路况，导航立刻帮你重新规划一条不堵的省道绕过去。"
  },
  {
    key: "ospf",
    term: "OSPF 协议",
    aliases: ["OSPF", "开放式最短路径优先"],
    full: "Open Shortest Path First（开放式最短路径优先协议）",
    stage: "HCIA",
    oneLiner: "企业园区网最主流的内部动态路由协议：所有路由器先把各自周边的连线情况拼成一张全网统一的「完整活地图」，再各自独立算出到每个网段开销最小的最快路线。",
    analogy: "就像公司车队建了一个「实时路况共享群」——每位司机把自己眼前的道路宽窄报进群里拼出全市地图，然后每人用同一套导航算法算出最快路线，绝不盲听道听途说。"
  },
  {
    key: "hello",
    term: "Hello 报文",
    aliases: ["Hello", "Hello包", "OSPF Hello"],
    full: "OSPF Hello Packet（OSPF 问候与保活报文）",
    stage: "HCIA",
    oneLiner: "OSPF 路由器定期（默认每 10 秒）往网口外发送的「打招呼+心跳包」，既用来发现新朋友并对暗号（区域号、Stub 标志等必须一致），也用来确认老邻居还活着（40 秒没音讯就判定断线）。",
    analogy: "就像对讲机里每隔 10 秒喊一声「我是老王，暗号天王盖地虎，还在吗？」——暗号对上了就能拜把子交朋友；如果连喊 40 秒对面都没回音，就知道对面掉线了。"
  },
  {
    key: "neighbor",
    term: "OSPF 邻居与邻接",
    aliases: ["Neighbor", "邻居", "邻接", "Full", "2-Way"],
    full: "OSPF Neighbor & Adjacency（邻居关系与邻接关系）",
    stage: "HCIA",
    oneLiner: "两台直连路由器互相收到 Hello 报文并看到自己的名字叫建成「邻居（2-Way）」；在此基础上把双方的整本路况地图彻底同步一致，才算升格为最高级的「邻接（Full）」状态。",
    analogy: "2-Way（邻居）就像微信刚加上好友「点头之交」；Full（邻接）则是两人坐下来把各自的通讯录和地图「彻底互抄核对完毕」的铁杆拍档。"
  },
  {
    key: "lsa",
    term: "LSA 链路状态通告",
    aliases: ["LSA", "1类LSA", "3类LSA", "5类LSA", "7类LSA"],
    full: "Link-State Advertisement（链路状态通告）",
    stage: "HCIP-Core",
    oneLiner: "OSPF 路由器之间互相转发的「单条路况小纸条」，上面写着“我是谁、我身边连着哪台邻居或哪个网段、走这条路代价多大”；注意它传的是原始路况素材，还不是最终算好的路由表。",
    analogy: "就像拼图游戏里的「单块拼图碎片」——每台路由器贡献自己脚下那一小块路况拼图（LSA），大家把所有碎片凑齐了，才能拼出完整的城市交通图。"
  },
  {
    key: "lsdb",
    term: "LSDB 链路状态数据库",
    aliases: ["LSDB", "链路状态数据库"],
    full: "Link-State Database（链路状态数据库）",
    stage: "HCIP-Core",
    oneLiner: "路由器把收到的所有 LSA 路况小纸条汇总存档而成的「完整电子地图册」；在同一个 OSPF 区域内，每一台路由器的这本地图册内容必须一模一样。",
    analogy: "就像车队群里全员同步的「共享路况总账本」——不管你是大货车还是小面包车，只要在同一个区域群里，每个人手机里存的那份地图底稿都分毫不差。"
  },
  {
    key: "spf",
    term: "SPF 最短路径算法",
    aliases: ["SPF", "Dijkstra", "最短路径树"],
    full: "Shortest Path First / Dijkstra Algorithm（最短路径优先算法）",
    stage: "HCIP-Core",
    oneLiner: "路由器拿着拼好的 LSDB 全网地图，以「自己」为树根起点，算出到达每一个网段无环路且总路程代价（Cost）最小的唯一最优路线。",
    analogy: "就像打开地图以「我家」为圆心画一棵分叉的大树——把所有绕圈子的冤枉路全部剪掉，只保留去往每个目的地最快、最省油的那条树枝。"
  },
  {
    key: "dr-bdr",
    term: "DR 与 BDR",
    aliases: ["DR", "BDR", "指定路由器", "备份指定路由器"],
    full: "Designated Router & Backup Designated Router（指定路由器与备份指定路由器）",
    stage: "HCIP-Core",
    oneLiner: "在多台路由器共用一台交换机的办公网里，为防止大家两两私聊刷爆网络，选出一位正班长（DR）和一位副班长（BDR）统一收发路况；注意选班长是「非抢占」的，老班长只要不断电，新来的高优先级路由器也得等重启选举才能上位。",
    analogy: "就像 10 个人的项目组选出「1 位群主（DR）+ 1 位副群主（BDR）」——大家有消息统一汇报给群主转发，省得 10 个人两两私聊建 45 个对话框；而且只要老群主不退群，新来的领导也不会自动把群主抢走。"
  },
  {
    key: "silent-interface",
    term: "静默接口",
    aliases: ["Silent-Interface", "silent-interface", "被动接口"],
    full: "OSPF Silent Interface（OSPF 静默接口 / 被动接口）",
    stage: "HCIP-Core",
    oneLiner: "专门开在「连接电脑或服务器」的路由器网口上：让该网口停止往外乱发 OSPF Hello 报文（既省资源又防黑客伪造路由器套话），但该网口所在的服务器网段依然会正常写进 LSA 通告给全网。",
    analogy: "就像把对着员工办公区的窗户设成「只挂招牌、不拿喇叭喊话」——路由器不再冲着普通电脑瞎喊“有同行吗？”，但照样会在车队群里告诉大家“我这扇窗后面就是财务部服务器”。（切记千万别把连其他路由器的网口设成静默，否则直接断交！）"
  },
  {
    key: "area",
    term: "OSPF 区域",
    aliases: ["Area", "多区域", "OSPF区域"],
    full: "OSPF Area（OSPF 区域划分）",
    stage: "HCIP-Core",
    oneLiner: "当全网有几百台路由器时，把大网切分成一个个独立的「行政分区（如 Area 0、Area 1、Area 2）」，让详细路况变化和频繁重算地图的动静被关在各自小区内部，防止小路由器内存被撑爆。",
    analogy: "就像把全国快递网划分成「华北片区、华东片区、华南片区」——上海一条小弄堂修路（区内波动），只需要上海片区内部调整，没必要发急电让全国所有省市的快递员都重背一遍地图。"
  },
  {
    key: "area0",
    term: "Area 0 骨干区域",
    aliases: ["Area 0", "Area0", "骨干区域", "Backbone"],
    full: "OSPF Backbone Area 0（OSPF 骨干区域）",
    stage: "HCIP-Core",
    oneLiner: "OSPF 多区域架构的「绝对核心中枢」，规定所有非骨干分部区域（Area 1、Area 2 等）都必须直接围着 Area 0 连接并由它中转跨区路由，以此从根源上杜绝跨区环路，且 Area 0 绝不允许配成 Stub。",
    analogy: "就像全国航空网的「北京中央总枢纽机场」——各个地方支线机场（普通区域）之间传大宗邮件一律经过中央总枢纽中转，账目清清楚楚绝不兜圈子。"
  },
  {
    key: "abr",
    term: "ABR 区域边界路由器",
    aliases: ["ABR", "区域边界路由器"],
    full: "Area Border Router（区域边界路由器）",
    stage: "HCIP-Core",
    oneLiner: "一只脚踩在骨干区 Area 0、另一只脚踩在普通分部区域（如 Area 1）的「跨区桥梁路由器」；它同时维护两边的地图册，并把一边的路况精简成「3 类 LSA 摘要条」转告给另一边。",
    analogy: "就像站在总部大楼与上海分公司交界处的「双语联络官」——他不会把上海几百条小巷子的施工图纸原样搬去总部，而是整理成一份干净的《上海网段可达清单（3 类 LSA）》递给总部。"
  },
  {
    key: "asbr",
    term: "ASBR 自治系统边界路由器",
    aliases: ["ASBR", "自治系统边界路由器"],
    full: "Autonomous System Boundary Router（自治系统边界路由器）",
    stage: "HCIP-Core",
    oneLiner: "站在整个 OSPF 网络最外围边界、负责把「OSPF 圈外」的其他路由（比如静态路由、BGP 互联网路由或友商专线）引进（import-route）到 OSPF 大家庭里的「外事海关路由器」。",
    analogy: "就像港口海关的「进口贸易总代理」——把国外运来的洋货（外部静态/BGP 路由）贴上本国通用的流通标签（5 类或 7 类 LSA），放进国内物流网里派送。"
  },
  {
    key: "stub",
    term: "Stub 末节区域",
    aliases: ["Stub", "末节区域", "Stub区域"],
    full: "OSPF Stub Area（OSPF 末节区域）",
    stage: "HCIP-Core",
    oneLiner: "给边缘小分部区域开的「省流减负模式」：ABR 会拦住海量外部路由（4/5 类 LSA）不往该区域灌，改发一条“去外网统统来找我”的默认路由；注意该区域内所有路由器必须同时配 `stub`，否则 Hello 暗号对不上会直接断交！",
    analogy: "就像偏远小镇的「邮政代办点」——不用背全国几万个海外航班时刻表（拒收 4/5 类外部路况），县城总局（ABR）只交代一句：“凡是寄往外地的包裹，闭着眼统统先发到县城总局就行！”"
  },
  {
    key: "totally-stub",
    term: "Totally Stub 完全末节区域",
    aliases: ["Totally Stub", "stub no-summary", "完全末节区域"],
    full: "OSPF Totally Stubby Area（完全末节区域）",
    stage: "HCIP-Core",
    oneLiner: "比普通 Stub 更狠的「极致省流模式」：只需在 ABR 上多敲一句 `stub no-summary`，不仅拦住 4/5 类外部路由，连其他分部区域的 3 类跨区路由也一并拦下，分部小路由器只需记住本区内部路况 + 1 条默认出路。",
    analogy: "就像小镇代办点开启了「极简免打扰极致版」——不仅海外航班表不背，连隔壁几个县城的乡镇名单（3 类跨区路况）也不背了，除了本镇几户邻居，去任何外面的世界统统走唯一那条进城大道！"
  },
  {
    key: "nssa",
    term: "NSSA 非完全末节区域",
    aliases: ["NSSA", "7转5", "非完全末节区域"],
    full: "Not-So-Stubby Area（非完全末节区域）",
    stage: "HCIP-Core",
    oneLiner: "既想享受 Stub 拒收总部海量外部路由的清静，又允许本分部自己开一扇小门引进本地外部专线的「特批经济特区」：本地外网先用特区专供的「7 类 LSA」在区内传，到了 ABR 再自动翻译成「5 类 LSA」发往总部（著名的 7 转 5）。",
    analogy: "就像「沿海保税经济特区」——总部那边几万条繁杂的外贸清单依然不往特区里塞（省内存），但特区自己码头接进来的本地特产（本地 ASBR 外部专线），可以先开特区通行证（7 类）运到省界关卡（ABR），换发全国通行证（5 类）卖向全国。"
  },
  {
    key: "route-summary",
    term: "路由汇总（路由聚合）",
    aliases: ["Route Summary", "abr-summary", "asbr-summary", "路由汇总", "路由聚合"],
    full: "Route Summarization / Aggregation（路由汇总）",
    stage: "HCIP-Core",
    oneLiner: "在 ABR（汇总 3 类跨区路由）或 ASBR（汇总 5 类外部路由）上，把几十条连续的零碎子网段打包合并成「1 条大网段」再往外发，既大幅缩减路由表体积，又能屏蔽单个小网段忽断忽连引发的全网震荡。",
    analogy: "就像搬家打包贴箱子——不用在清单上啰嗦写满“左脚袜子、右脚袜子、短袖、长袖”几十行，直接折叠成一句「衣物一箱（10.1.0.0/16）」发走，清单瞬间清爽十倍。"
  },
  {
    key: "rib-fib",
    term: "RIB 与 FIB",
    aliases: ["RIB", "FIB", "控制平面", "转发平面"],
    full: "Routing Information Base / Forwarding Information Base（路由信息库 / 转发信息库）",
    stage: "HCIP-Core",
    oneLiner: "现代高端路由器讲究「大脑与手脚分工」：大脑（控制平面）比较各种路由协议选出最优路线存进 RIB 路由总表，然后把干货精简下发给手脚硬件芯片里的 FIB 高速转发表，实现每秒几千万个数据包不卡顿的线速转发。",
    analogy: "RIB 就像总参谋部桌上的「详尽作战沙盘」，综合各路情报深思熟虑定出最优路线；FIB 则是印出来贴在高速收费站岗亭玻璃上的「极简放行速查卡」，车一来扫一眼瞬间抬杆，绝不现场开会算路。"
  },
  {
    key: "isis",
    term: "IS-IS 路由协议",
    aliases: ["IS-IS", "ISIS", "中间系统到中间系统"],
    full: "Intermediate System to Intermediate System（中间系统到中间系统协议）",
    stage: "HCIP-Core",
    oneLiner: "和 OSPF 同属链路状态家族的另一大内部动态路由协议，报文结构采用极其灵活的积木式 TLV 编码，扩展性极强、承载百万级节点依然稳如泰山，是电信运营商骨干网和大型数据中心的首选底座。",
    analogy: "如果说 OSPF 是企业园区里分工精细的「豪华商务车队」，IS-IS 就是运营商跨省主干道上改装潜力无限、皮实抗造的「重载货运高铁」。"
  },
  {
    key: "bgp",
    term: "BGP 边界网关协议",
    aliases: ["BGP", "EBGP", "IBGP", "BGP4+"],
    full: "Border Gateway Protocol（边界网关协议）",
    stage: "HCIP-Core",
    oneLiner: "支撑整个全球互联网运转的「跨机构外交路由协议」：它不追求算微观最短网线，而是专门在电信、联通、大型云厂商和跨国企业这些独立自治王国（AS）之间，带着丰富的策略属性按商务规则传递海量路由。",
    analogy: "OSPF/IS-IS 管的是「一家公司内部的走廊怎么走最快」，而 BGP 则是「中国邮政、顺丰、FedEx 几大巨头之间签的跨国转运外交条约」——走哪家不仅看距离，更看合作协议、过路费与优先权重。"
  },
  {
    key: "vrrp",
    term: "VRRP 虚拟路由冗余",
    aliases: ["VRRP", "虚拟网关", "双机热备网关"],
    full: "Virtual Router Redundancy Protocol（虚拟路由器冗余协议）",
    stage: "HCIP-Core",
    oneLiner: "把两台真实的出口路由器绑成一个小组，对外共同扮演同一个「虚拟网关 IP」；平时主机干活、备机在旁听心跳，一旦主机断电死机，备机几秒内无缝接管虚拟网关 IP，员工电脑连网关都不用改就能继续上网。",
    analogy: "就像医院急诊窗口永远亮着牌子的「1 号值班主任席位（虚拟 IP）」——员工看病只认 1 号窗口；平时张医生（Master 主机）坐镇，张医生突发急事离席那刻，李医生（Backup 备机）立刻坐上 1 号窗口继续接诊。"
  },
  {
    key: "bfd",
    term: "BFD 毫秒级故障检测",
    aliases: ["BFD", "双向转发检测"],
    full: "Bidirectional Forwarding Detection（双向转发检测）",
    stage: "HCIP-Core",
    oneLiner: "嫌 OSPF 或 VRRP 默认几秒甚至几十秒才发现断线太慢？BFD 专门在两台设备间建立极轻量的「毫秒级高频脉搏检测」，哪怕中间隔着交换机光纤断了，几十毫秒内就能报警通知路由协议或 VRRP 瞬间切备线。",
    analogy: "就像给关键主干线路装上的「ICU 心电监护仪」——不等病人 40 秒没回应才呼救，心跳只要漏跳半拍（30~50 毫秒），警报瞬间拉响并启动备用供血通道。"
  },
  {
    key: "mpls",
    term: "MPLS 与 MPLS VPN",
    aliases: ["MPLS", "MPLS VPN", "BGP/MPLS IP VPN", "LSP"],
    full: "Multiprotocol Label Switching（多协议标签交换）",
    stage: "HCIP-Adv",
    oneLiner: "在数据包进入运营商骨干网入口时贴上简短的「数字标签」，沿途路由器无需再翻厚重的 IP 路由表，只看标签号极速换签转发；结合 MP-BGP 和 VRF，运营商还能在同一张物理公网上帮成百上千家银行客户隔离出互不可见的虚拟专网。",
    analogy: "就像机场行李托运贴上的「三位数字快速分拣条码」——沿途传送带扫一眼短条码就能秒分航线，不用每次都掏出乘客身份证查家庭住址；双层标签还能确保工商银行和建设银行的保密邮袋同坐一趟高铁却绝不混装。"
  },
  {
    key: "frr",
    term: "IGP 快速收敛与 FRR",
    aliases: ["FRR", "IP FRR", "Auto FRR", "快速重路由"],
    full: "IP Fast Reroute（IP 快速重路由）",
    stage: "HCIP-Adv",
    oneLiner: "不等主线路真断了才临时召集全网重算地图，而是平时空闲时就提前算好一条无环的「备用逃生小路」写进硬件转发表；主路一断，芯片在 50 毫秒内直接切去逃生路，语音视频通话连卡顿都感觉不到。",
    analogy: "就像老司机出门前不仅看好了主干高速，还提前在脑子里记熟了旁边那条辅路出口——高速刚看到红灯封道标志，方向盘一打立刻拐进辅路，绝不把车停在路中间现翻地图。"
  },
  {
    key: "ospfv3",
    term: "OSPFv3 与 BGP4+",
    aliases: ["OSPFv3", "BGP4+", "IPv6路由"],
    full: "OSPF Version 3 & Multiprotocol BGP for IPv6（面向 IPv6 的新一代动态路由）",
    stage: "HCIP-Adv",
    oneLiner: "专为 128 位 IPv6 网络重新打磨的动态路由协议：OSPFv3 巧妙地把「拓扑计算」和「IPv6 地址前缀」拆开解耦，邻居之间就算没配全局公网 IPv6 地址，光靠本地链路地址也能先建好邻居算通地图。",
    analogy: "如果说老版 OSPFv2 是把「道路骨架」和「门牌号码」焊死在一张纸上（门牌一改整张图重画），OSPFv3 则是用了两层透明描图纸——路网骨架一层、门牌贴纸一层，换门牌时连路网都不用重算。"
  },
  {
    key: "qinq",
    term: "Super-VLAN 与 QinQ",
    aliases: ["QinQ", "Super-VLAN", "MUX VLAN", "VLAN聚合"],
    full: "802.1Q-in-802.1Q & VLAN Aggregation（双层 VLAN 标签与 VLAN 聚合高阶交换）",
    stage: "HCIP-Adv",
    oneLiner: "Super-VLAN 让多个隔离的子 VLAN 共用同一个网关网段以节省宝贵 IP；QinQ 则给已有客户 VLAN 标签的数据帧「再套一层运营商外层 VLAN 标签」，让企业分部跨运营商城域网透传自己的几十个内部 VLAN 而不和别人撞号。",
    analogy: "QinQ 就像寄顺丰大集装袋——你们公司内部已经按部门贴好了「10 号财务盒、20 号研发盒（内层标签）」，顺丰揽收时直接把整批盒子装进一个贴着「某某公司专袋（外层标签）」的大麻袋里跨城运过去，既不露馅也不会和别家公司的 10 号盒搞混。"
  }
];
