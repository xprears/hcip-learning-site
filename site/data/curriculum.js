/* 数通小白成长营 — 华为官方三阶段全景学习大纲 (HCIA V2.0 -> HCIP Core V1.0 -> HCIP Adv V1.0) */
window.DATACOM_CURRICULUM = {
  stages: [
    {
      id: "ZERO",
      badgeClass: "badge-zero",
      shortName: "阶段 0 · 零基础启蒙",
      title: "阶段 0：零基础启蒙预备营（4 节保姆微课 · 真正从 0 开始）",
      subtitle: "专为完全没学过网络的纯小白设计！不预设任何术语基础，先用大白话和互动游戏拿下硬件长相、8 盏电灯二进制/十六进制、分层端口与华为黑框基本功。",
      sourceDoc: "前置启蒙营：对接 HCIA-Datacom V2.0（零跳跃衔接 1-1 ~ 1-4）",
      modules: [
        {
          id: "zero-m1-hardware",
          title: "0-1. 认识网络硬件、线缆与网速真相",
          weight: "启蒙",
          summary: "分清家用小盒子和企业四台专业设备，认得双绞线/光纤/Console 线，搞懂为什么 100M 宽带下载最高只有 12.5MB/s。",
          tags: ["纯小白第1站", "硬件长相", "双绞线vs光纤", "b与B÷8"],
          lessonId: "zero-01-network-world",
          points: [
            { title: "家用四合一 vs 企业专业分工", desc: "交换机（24/48口）、路由器、防火墙、AC+AP 各自管哪一摊。" },
            { title: "3 种常见线缆与 Console 救命线", desc: "双绞线限 100 米、光纤+光模块跑几公里、新机初始化靠 Console 线。" },
            { title: "100Mbps ÷ 8 = 12.5MB/s", desc: "彻底弄清小写比特 b 与大写字节 B 的 8 倍换算关系。" }
          ]
        },
        {
          id: "zero-m2-binary",
          title: "0-2. 8 盏电灯搞懂二进制与十六进制",
          weight: "启蒙",
          summary: "不用死背公式！点亮 128/64/32/16/8/4/2/1 八盏灯，5 分钟看懂 192、224、255 和十六进制 0~9/A~F。",
          tags: ["8盏灯计算器", "二进制", "十六进制", "IP前置数学"],
          lessonId: "zero-02-binary-hex",
          points: [
            { title: "8 盏权重电灯（128~1）", desc: "亮写 1、灭写 0，全灭 0、全亮 255，解释为何 IP 每段不超过 255。" },
            { title: "常用掩码数列速推", desc: "连续亮灯 128/192/224/240/248/252/254/255，子网划分必备。" },
            { title: "4 位一打包十六进制", desc: "A~F 代表 10~15，把 MAC 和 IPv6 长度一下缩短 4 倍。" }
          ]
        },
        {
          id: "zero-m3-osi",
          title: "0-3. 快递分层、TCP/UDP 与端口号",
          weight: "启蒙",
          summary: "用寄花瓶看懂 OSI/TCP-IP 分层封装，搞清 TCP 三次握手 vs UDP 极速传输，背熟 53/80/443/22 四大端口。",
          tags: ["OSI/TCP-IP", "TCP三次握手", "UDP直播", "常用端口"],
          lessonId: "zero-03-osi-tcp-udp",
          points: [
            { title: "五层封装与解封装", desc: "应用 → 传输 → 网络 → 数据链路 → 物理逐层套盒拆盒。" },
            { title: "TCP 可靠 vs UDP 极速", desc: "网页/文件用 TCP 三次握手不丢字，语音/直播/DNS 用 UDP 低延迟。" },
            { title: "DNS/HTTP/HTTPS/SSH 端口", desc: "牢记 53、80、443、22，学会用 nslookup 排查打不开网页。" }
          ]
        },
        {
          id: "zero-m4-cli",
          title: "0-4. 华为 YunShan OS 黑框初体验",
          weight: "启蒙",
          summary: "克服黑框恐惧症！看清尖括号 < > 与方括号 [ ] 三个房间，学会 Tab/?、undo 反悔和 save 防断电存档。",
          tags: ["YunShan OS", "三级视图", "模拟终端", "undo与save"],
          lessonId: "zero-04-yunshan-cli",
          points: [
            { title: "看括号认房间（三级视图）", desc: "用户大厅 < > 只看和存，系统总控室 [ ] 改全局，接口小房间改单口。" },
            { title: "偷懒双神器与反悔键", desc: "Tab 自动补全、? 随时求助、undo 原样撤销、return 一键回大厅。" },
            { title: "save 写闪存防断电", desc: "配完不敲 save，停电重启全部白敲！" }
          ]
        }
      ]
    },
    {
      id: "HCIA",
      badgeClass: "badge-hcia",
      shortName: "阶段一 · HCIA V2.0 入门",
      title: "阶段一：HCIA-Datacom V2.0（零基础筑基篇 · 9 大模块）",
      subtitle: "官方教材 1,076 页 · 考试代码 H12-811（YunShan OS / V600）。从「网线插上为什么能上网」讲起，打通中小型园区网的交换、IP 路由、无线、自动化与数据中心基础。",
      sourceDoc: "官方依据：HCIA-Datacom V2.0 版本说明（2025-12-31 发布 · 9 有效模块 / 10 实验单元 / 1,076 页教材）",
      modules: [
        {
          id: "hcia-m1-basics",
          title: "1. 数据通信、MAC、IP、子网与网关筑基（✨ 已细拆 4 节微课）",
          weight: "12%",
          summary: "零基础样板第一章！把原来的 1 节压缩大课彻底拆成 4 节零跳跃保姆微课：从 MAC 与交换机自学习（含广域网 PPP），一步步走到 IPv4/掩码、8 盏灯切子网和 ARP+网关换信封。",
          tags: ["✨ 细拆样板4课", "MAC自学习+PPP", "IPv4与掩码", "VLSM切蛋糕", "ARP与网关"],
          lessonIds: [
            "hcia-1-1-mac-switch",
            "hcia-1-2-ipv4-mask",
            "hcia-1-3-subnetting",
            "hcia-1-4-arp-gateway"
          ],
          points: [
            {
              title: "1-1 以太网帧、MAC 身份证与交换机自学习（+ 广域网 PPP）",
              desc: "48 位 MAC 身份证、全 F 广播号、交换机“记源查目/泛洪/单播”及广域网 PPP 三步与 CHAP 加密认证。"
            },
            {
              title: "1-2 IPv4 32 位真相、子网掩码与公私网",
              desc: "点分十进制 0~255、按位与判断同网段、头尾保留地址（网络号/广播号）以及三段免费私网 IP。"
            },
            {
              title: "1-3 8 盏灯手把手学会 VLSM 子网划分",
              desc: "用“步长 = 256 − 掩码尾数”秒切 /25、/26、/27、/30 黄金子网，先大后小不浪费不撞车。"
            },
            {
              title: "1-4 ARP 喊话查 MAC、默认网关与换信封全追踪",
              desc: "广播请求/单播响应、免费 ARP 冲突检测，吃透“内层 IP 锁终点不变、外层 MAC 过路由拆旧换新”和双边网关排障。"
            }
          ]
        },
        {
          id: "hcia-m3-switching",
          title: "2. 构建以太交换网络（✨ 已细拆 4 节微课）",
          weight: "22%",
          summary: "HCIA 占比最高的重头戏！已前移至 IP 互联之前，彻底解决课序倒挂。彻底吃透 VLAN 隔离、802.1Q 与 Trunk 干道、STP 生成树防环及 Eth-Trunk 链路聚合。",
          tags: ["✨ 已细拆4课", "VLAN与Access", "802.1Q与Trunk", "STP防环路", "Eth-Trunk聚合"],
          lessonIds: [
            "hcia-2-1-vlan-access",
            "hcia-2-2-trunk-8021q",
            "hcia-2-3-stp",
            "hcia-2-4-eth-trunk"
          ],
          points: [
            {
              title: "2-1 VLAN 隔离与 Access 端口",
              desc: "缩小广播域、牢记 VLAN 1~4094，掌握 Access 口「进门贴 PVID 标签、出门撕标签给电脑」。"
            },
            {
              title: "2-2 802.1Q 标签、PVID 与 Trunk 干道",
              desc: "拆解 4 字节 802.1Q 标签（TPID 0x8100），吃透 Trunk 放行清单与两端 PVID 必须一致铁律。"
            },
            {
              title: "2-3 广播风暴与 STP 生成树防环",
              desc: "二层无 TTL 引发广播风暴，STP 比 BID 选根桥、定 RP/DP 并锁住多余 AP 口，断线自动自愈。"
            },
            {
              title: "2-4 Eth-Trunk 链路聚合",
              desc: "多根物理线逻辑捆成宽车道免 STP 阻塞，对比手工与 LACP 静态模式及成员口一致铁律。"
            }
          ]
        },
        {
          id: "hcia-m2a-ip-interconnect",
          title: "3A. IP 互联进阶：VLAN 间路由、DHCP 与 IPv6（✨ 已细拆 3 节微课）",
          weight: "10%",
          summary: "打通隔离后的 VLAN 部门互访，学会用 DHCP 四步曲自动发 IP，并用两条铁律彻底拿捏 128 位 IPv6 缩写与配置。",
          tags: ["✨ 已细拆3课", "VLANIF与单臂路由", "DHCP与DORA", "IPv6缩写与初配"],
          lessonIds: [
            "hcia-3-1-intervlan-routing",
            "hcia-3-2-dhcp-dora",
            "hcia-3-3-ipv6-intro"
          ],
          points: [
            {
              title: "3-1 单臂路由与三层交换机 VLANIF",
              desc: "对比单臂路由子接口（必敲 arp broadcast enable）与 VLANIF 硬件芯片线速内转，吃透跨 VLAN 换 MAC 不换 IP。"
            },
            {
              title: "3-2 DHCP 与 DORA 四步曲",
              desc: "掌握 Discover/Offer/Request(广播)/Ack 四步对话、50%/87.5% 续租机制与 excluded-ip-address 排除网关。"
            },
            {
              title: "3-3 IPv6 基础、缩写两铁律与接口初配",
              desc: "牢记去前导 0 与唯一 :: 铁律，掌握华为全局 ipv6 + 接口 ipv6 enable + ipv6 address 三步走。"
            }
          ]
        },
        {
          id: "hcia-m2b-routing-ospf",
          title: "3B. IP 路由表、静态路由与 OSPF 入门（✨ 已细拆 2 节微课）",
          weight: "9%",
          summary: "彻底吃透路由器查表黄金顺序（最长掩码匹配 > 优先级），修好单向静态路由与缺省出口，再进阶到 OSPF 自动导航群。",
          tags: ["✨ 已细拆2课", "最长掩码匹配", "静态与缺省路由", "OSPF建邻与DR", "静默接口避坑"],
          lessonIds: [
            "hcia-3-4-routing-table-static",
            "hcia-3-5-ospf-single-area"
          ],
          points: [
            {
              title: "3-4 路由表、最长匹配与静态/缺省路由",
              desc: "看懂 display ip routing-table，背熟最长匹配优先与 Pre（Direct 0 < OSPF 10 < Static 60），双向配静态+0.0.0.0/0 兜底。"
            },
            {
              title: "3-5 OSPF 单区域、DR 非抢占与静默口",
              desc: "掌握 Hello → LSDB → SPF 三步曲、DR 优先级 0 弃权且非抢占需重启重选，以及静默接口只配在接服务器口。"
            }
          ]
        },
        {
          id: "hcia-m4-security",
          title: "4. 网络安全基础与网络接入",
          weight: "12%",
          summary: "给园区网装上大门保安与总机号码：用 ACL 黑白名单拦截违规访问，用 NAT 让全公司私网电脑共享公网 IP 安全上网，并用 AAA 管好账号权限。",
          tags: ["ACL过滤", "NAT地址转换", "AAA认证授权"],
          lessonId: "hcia-security",
          points: [
            {
              title: "ACL 访问控制列表（门卫黑白名单）",
              desc: "掌握基本 ACL（只看谁发来的）与高级 ACL（看谁发给谁、访问什么端口），实现诸如“访客区禁止访问财务服务器”的精准管控。"
            },
            {
              title: "NAT 私网转公网与端口映射",
              desc: "吃透静态 NAT、动态 NAT、NAPT 与最省公网 IP 的 Easy IP，以及怎么把内网 Web 服务器安全映射到公网供外部访问。"
            },
            {
              title: "AAA 网络接入安全（你是谁？能干嘛？）",
              desc: "理解认证（Authentication）、授权（Authorization）、计费（Accounting）三步曲，管住谁能登录设备、谁能连入公司内网。"
            }
          ]
        },
        {
          id: "hcia-m5-services",
          title: "5. 网络服务与应用",
          weight: "3%",
          summary: "告别明文裸奔的危险远程连接！学会管理网络设备的配置文件与系统固件，并用加密的 SSH / STelnet 安全远程运维机房。",
          tags: ["SSH安全登录", "STelnet", "设备文件管理"],
          lessonId: "hcia-services",
          points: [
            {
              title: "设备文件系统与配置备份恢复",
              desc: "分清当前运行内存里的配置与断电不丢的保存文件，养成改配置前先备份、升级系统前先核查空间的工程好习惯。"
            },
            {
              title: "SSH / STelnet 加密远程登录（替代老旧 Telnet）",
              desc: "V2.0 重点更新：传统 Telnet 输密码在网线上是明文裸奔，学会配置更安全的 SSH / STelnet 远程管理机房交换机和路由器。"
            },
            {
              title: "远程文件安全传输维护",
              desc: "掌握通过安全通道上传系统补丁包、导出配置存档的日常远程运维基本操作。"
            }
          ]
        },
        {
          id: "hcia-m6-wlan",
          title: "6. WLAN 无线局域网基础",
          weight: "14%",
          summary: "公司几百个 Wi-Fi 吸顶盒子为什么走一圈不掉线？从家用单个无线路由，跨越到企业级「AC 控制器 + 瘦 AP」统一管控架构。",
          tags: ["Wi-Fi射频基础", "AC+瘦AP架构", "CAPWAP隧道", "无线配置上线"],
          lessonId: "hcia-wlan",
          points: [
            {
              title: "Wi-Fi 频段、信道与 802.11 演进",
              desc: "搞懂 2.4GHz（穿墙好但易堵车）和 5GHz/6GHz（车道宽网速快）的区别，明白相邻吸顶 AP 为什么要错开信道防互相干扰。"
            },
            {
              title: "家用胖 AP vs 企业「AC + 瘦 AP」架构",
              desc: "家里改个 Wi-Fi 密码只登一台路由，商场 300 个吸顶 AP 怎么改？看懂无线控制器（AC）集中下发配置的省心秘诀。"
            },
            {
              title: "CAPWAP 隧道与 AP 自动上线流程",
              desc: "追踪一个新吸顶 AP 插上网线 PoE 供电后，怎么领 IP、找到 AC 大脑、建好 CAPWAP 管理隧道并自动放出公司 Wi-Fi 信号。"
            },
            {
              title: "直接转发与隧道转发选型",
              desc: "分清员工刷视频流量是直接在楼层交换机就近卸货（直接转发），还是先打包送回核心机房 AC 统一安检（隧道转发）。"
            }
          ]
        },
        {
          id: "hcia-m7-ops",
          title: "7. 网络管理、自动化运维与故障排除",
          weight: "10%",
          summary: "紧跟现代数通自动化趋势：不仅会用 SNMP 和新一代 NETCONF/RESTCONF 监控全网，还能写 Python Paramiko 脚本批量下发配置并系统排障。",
          tags: ["SNMP与NETCONF", "Python Paramiko", "网络自动化", "基础排障"],
          lessonId: "hcia-ops",
          points: [
            {
              title: "从传统 SNMP 到新一代 NETCONF / RESTCONF",
              desc: "了解网管大屏怎么实时采集设备 CPU 和端口流量，以及 V2.0 新增的基于 YANG 模型的结构化自动配置接口。"
            },
            {
              title: "Python + Paramiko 自动化批量运维",
              desc: "V2.0 由老旧 Telnetlib 全面升级为加密 SSH 库 Paramiko：用几十行 Python 代码替你凌晨自动巡检 100 台交换机。"
            },
            {
              title: "新手必备的网络故障排除套路",
              desc: "遇到“上不了网”不再瞎猜乱重启：掌握从网线指示灯→本机 IP/网关→分段 Ping/Tracert 的科学定位步骤。"
            }
          ]
        },
        {
          id: "hcia-m8-campus-dc",
          title: "8. 数据中心网络基础与园区典型组网",
          weight: "8%",
          summary: "把前面学的零散积木拼成真实工程蓝图：看懂经典企业园区的「接入-汇聚-核心」三层大楼组网，以及 V2.0 全新加入的云数据中心脊叶（Spine-Leaf）架构。",
          tags: ["V2.0新增数据中心", "Spine-Leaf脊叶", "园区三层架构", "综合实战"],
          lessonId: "hcia-campus-dc",
          points: [
            {
              title: "中大型园区网三层经典架构",
              desc: "看懂一栋总部大楼为什么分成接入层（插员工电脑与 AP）、汇聚层（做部门网关与策略）、核心层（高速转发去外网与服务器）。"
            },
            {
              title: "数据中心网络基础与 Spine-Leaf 脊叶拓扑（V2.0 新增）",
              desc: "云时代的服务器之间东西向流量暴增，认识扁平无阻塞的「脊（Spine）- 叶（Leaf）」两层高速数据中心网络长什么样。"
            },
            {
              title: "园区网端到端全流程串联复盘",
              desc: "从员工打开笔记本自动领 DHCP 地址、跨 VLAN 找网关、过 OSPF 路由、经 ACL/NAT 出公网，完整串起整套 HCIA 知识闭环。"
            }
          ]
        }
      ]
    },
    {
      id: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      shortName: "阶段二 · HCIP-Core V1.0",
      title: "阶段二：HCIP-Datacom Core V1.0（核心进阶篇 · 11 节大课 / 32 门官方课）",
      subtitle: "官方教材 1,435 页 + YunShan 实验手册 231 页 · 考试代码 H12-821。本站将官方 32 门独立课程 / 13 大考点 / 15 个子实验整合为 11 节循序渐进的实战大课，难度逐级拉满。",
      sourceDoc: "官方依据：HCIP-Datacom-Core Technology V1.0 版本说明（32 门课程 / 13 大考点 / 10 大实验 · H12-821）",
      modules: [
        {
          id: "hcip-c1-device-routing",
          title: "1. 认识高端网络设备与 IP 路由基础",
          weight: "3%",
          summary: "拆开机房半人高的框式核心交换机/路由器，看懂大脑（控制平面）与手脚芯片（转发平面）为什么必须分离，以及 RIB 与 FIB 两张表的配合。",
          tags: ["框式设备架构", "三平面分离", "RIB与FIB", "路由引入基础"],
          lessonId: "hcip-device-routing",
          points: [
            {
              title: "框式核心设备的三大硬件模块",
              desc: "认识主控板（MPU 大脑）、业务线卡（LPU 插网线干活的手脚）和交换网板（SFU 内部立交桥）各司其职的高可靠设计。"
            },
            {
              title: "管理平面、控制平面与转发平面分离",
              desc: "为什么路由器 CPU 正在满负荷算几万条路由时，已经建好的视频会议依然丝滑不卡？揭秘硬件芯片独立线速转发的奥秘。"
            },
            {
              title: "RIB 路由表与 FIB 转发表 + 路由引入初识",
              desc: "搞懂各路路由协议怎么在 RIB 里比武选优再下发给硬件 FIB，以及不同路由协议交界处怎么做路由引入（Import-Route）。"
            }
          ]
        },
        {
          id: "hcip-c2-ospf-core",
          title: "2. OSPF 核心知识：多区域、特殊区域与汇总",
          weight: "16%",
          summary: "HCIP 核心重头戏！彻底攻克 1/2/3/4/5/7 类 LSA 纸条分工，学会用多区域划分、Stub / Totally Stub / NSSA 特区和路由汇总拯救分部小路由器内存。",
          tags: ["多区域Area0", "6种核心LSA", "Stub/Totally Stub", "NSSA 7转5", "路由汇总"],
          lessonId: "hcip-ospf-areas",
          points: [
            {
              title: "多区域分层架构（Area 0 骨干、ABR 与 ASBR）",
              desc: "为什么几百台路由器不能塞进同一个群？理解骨干区 Area 0 中转防环铁律，分清跨区联络官 ABR 与外网引进官 ASBR。"
            },
            {
              title: "区域内、区域间与外部路由计算（LSA 家族全解）",
              desc: "不再死记硬背编号：用“区内原始拼图（1/2 类）、跨区摘要清单（3 类）、外网海关通行证（4/5 类）”一眼看穿算路全过程。"
            },
            {
              title: "Stub 与 Totally Stub 省流末节区域",
              desc: "给边缘门店小路由器瘦身：拦住外部 4/5 类甚至跨区 3 类消息，改发一条默认出路，牢记同区 E-bit 暗号必须一致的实战铁律。"
            },
            {
              title: "NSSA 非完全末节区域与「7 转 5」机制",
              desc: "分部既想省内存拒收总部海量外网，自己又拉了一条本地专线怎么办？看懂 7 类特批条在 ABR 自动换成 5 类全国通行证的妙招。"
            },
            {
              title: "ABR 区域间汇总与 ASBR 外部路由汇总",
              desc: "把几十条零散小网段折叠打包成 1 条大网段发出去，既大幅缩减路由表，又防止单根网线闪断惊动全网重算地图。"
            }
          ]
        },
        {
          id: "hcip-c3-isis",
          title: "3. IS-IS 核心原理与配置",
          weight: "8%",
          summary: "认识运营商骨干网与大型金融网最偏爱的另一位链路状态猛将 IS-IS：看懂独特的 NET 地址、Level-1/Level-2 分层与积木式 TLV 扩展优势。",
          tags: ["运营商骨干首选", "NET地址", "Level-1/Level-2", "对比OSPF"],
          lessonId: "hcip-isis",
          points: [
            {
              title: "IS-IS 基本概念与奇特的 NET 地址",
              desc: "别被一长串十六进制吓到！把 NET 地址拆成「区域号 + 系统身份证号（System ID） + 固定结尾 00」三段，十秒就能读懂。"
            },
            {
              title: "Level-1 / Level-2 与 Level-1-2 角色分工",
              desc: "对比 OSPF 的 Area 0 与 ABR，看懂 IS-IS 怎么把边界画在路由器身上（而不是接口上），实现更灵活的骨干网平滑扩容。"
            },
            {
              title: "DIS 选举与两步高效同步（CSNP / PSNP）",
              desc: "为什么 IS-IS 的班长（DIS）跟 OSPF 的 DR 相反——支持高优先级随时抢占且没有副班长？弄清这两种协议的核心脾气差异。"
            }
          ]
        },
        {
          id: "hcip-c4-bgp",
          title: "4. BGP 核心知识与 EVPN 基础",
          weight: "17%",
          summary: "HCIP Core 分值第一大章！掌握连接各大运营商、云数据中心与跨国总部的「互联网外交官」BGP，吃透十余条选路黄金法则与路由反射器。",
          tags: ["最高分值17%", "EBGP与IBGP", "BGP选路规则", "路由反射器RR", "EVPN入门"],
          lessonId: "hcip-bgp",
          points: [
            {
              title: "自治系统（AS）与 EBGP / IBGP 邻居建立",
              desc: "理解为什么 BGP 直接坐着可靠的 TCP 专车建邻居（甚至不用物理直连），以及跨国界（EBGP）与国内互传（IBGP）的不同防环规矩。"
            },
            {
              title: "BGP 丰富路径属性与选路黄金法则",
              desc: "当去往同一个目的地收到三条不同运营商发来的路线时，怎么用 PrefVal、Local_Pref、AS_Path、MED 等属性精准指挥走哪家。"
            },
            {
              title: "路由反射器（RR）破解 IBGP 全互联难题",
              desc: "内部有 50 台路由器难道要两两手拉手建 1225 对邻居？引入一台“传声筒群主（路由反射器 RR）”，瞬间把连线复杂度降到极简。"
            },
            {
              title: "MP-BGP 与 BGP EVPN 现代云网基础",
              desc: "初识多协议扩展 MP-BGP 怎么不止传 IPv4，还能帮现代云数据中心传递二层 MAC 与虚拟网络路由（EVPN）。"
            }
          ]
        },
        {
          id: "hcip-c5-route-control",
          title: "5. 路由策略与流量转发路径控制",
          weight: "10%",
          summary: "从“网络能通就行”升级到“我想让流量走哪条专线就走哪条”：掌握抓路由的筛子（IP-Prefix）、改属性的手术刀（Route-Policy）和按需指路的策略路由（PBR）。",
          tags: ["IP-Prefix前缀列表", "Route-Policy", "双点双向防环", "PBR策略路由", "MQC流控"],
          lessonId: "hcip-route-control",
          points: [
            {
              title: "路由匹配筛子（ACL vs IP-Prefix 地址前缀列表）",
              desc: "为什么抓路由时老手都爱用 IP-Prefix 而不是普通 ACL？因为它不仅能卡网段数字，还能精准卡死掩码长度范围！"
            },
            {
              title: "Route-Policy 路由策略与路由引入防环",
              desc: "在 OSPF 和 IS-IS/BGP 互相倒腾路由的交界口，用标签（Tag）和优先级调整严防“左边导给右边、右边又导回左边”的路由次优与环路。"
            },
            {
              title: "PBR 策略路由与 MQC 模块化流量控制",
              desc: "传统路由表只看“去哪儿”；PBR 和 MQC 能看“是谁发来的”——让研发部走电信高速专线、访客 Wi-Fi 走便宜宽带。"
            }
          ]
        },
        {
          id: "hcip-c6-switching-core",
          title: "6. 交换技术核心：RSTP、MSTP 与堆叠集群",
          weight: "7%",
          summary: "解决老版 STP 断线要傻等 30~50 秒的痛点：用 RSTP 实现秒级自愈，用 MSTP 让不同部门流量分走不同备线不闲置，再用堆叠把多台交换机合体成一台。",
          tags: ["RSTP秒级收敛", "MSTP多实例负载", "边缘端口EP", "iStack/CSS堆叠"],
          lessonId: "hcip-switching-core",
          points: [
            {
              title: "RSTP 快速生成树：从苦等 50 秒到 1 秒自愈",
              desc: "看懂 P/A 握手协商机制与接电脑的「边缘端口（Edge Port）」，让员工开机插网线立刻秒通、主干断线瞬间切换。"
            },
            {
              title: "MSTP 多生成树：拒绝备用网线常年闲置吃灰",
              desc: "把 VLAN 10 绑定实例 1 走左路、VLAN 20 绑定实例 2 走右路，两根上行光纤平时一起干活分担流量，断了一根再互相兜底。"
            },
            {
              title: "交换机堆叠（iStack）与集群（CSS）虚拟化",
              desc: "用专用堆叠线把两台物理核心交换机“合体”变成逻辑上的一台大交换机，跨设备捆绑网线直接消除环路，无需再靠 STP 堵端口！"
            }
          ]
        },
        {
          id: "hcip-c7-multicast",
          title: "7. IP 组播基础：IGMP 与 PIM",
          weight: "9%",
          summary: "企业开全员高清视频大会时，服务器要是给 1000 个人单发 1000 份视频流早就瘫痪了！组播只发 1 份数据流，沿途路由器在分叉路口按需复制派送。",
          tags: ["组播省带宽", "IGMP加群点播", "PIM分发树", "RPF逆向防环"],
          lessonId: "hcip-multicast",
          points: [
            {
              title: "单播、广播与组播的带宽账本",
              desc: "算清为什么全网直播绝不能用单播（服务器累死）或广播（不想看的人也被强塞垃圾流量），认识 224.0.0.0~239.255.255.255 专属频道号。"
            },
            {
              title: "IGMP 协议：局域网电脑怎么举手“我要看这个频道”",
              desc: "掌握电脑和最后一跳网关路由器之间的报名加群、定期点名与静默退群机制（IGMPv1/v2/v3 与交换机 IGMP Snooping）。"
            },
            {
              title: "PIM 组播路由与 RPF 逆向路径防环检查",
              desc: "沿途路由器怎么拼出一棵从直播源通往所有观众的无环水管树？弄懂适合观众密集的推流模式（PIM-DM）与观众分散的集合点拉流模式（PIM-SM）。"
            }
          ]
        },
        {
          id: "hcip-c8-ipv6",
          title: "8. IPv6 核心知识：ICMPv6、NDP 与自动配置",
          weight: "3%",
          summary: "深入 IPv6 的内脏机制：为什么 IPv6 彻底取消了广播和 ARP？看懂全能管家 NDP 邻居发现协议，以及插网线秒获全球地址的 SLAAC 无状态自动配置。",
          tags: ["IPv6地址分类", "ICMPv6与NDP", "替代ARP", "SLAAC与DHCPv6"],
          lessonId: "hcip-ipv6",
          points: [
            {
              title: "IPv6 单播、组播与任播地址精细拆解",
              desc: "分清全球单播地址（GUA 公网号）、唯一本地地址（ULA 私网号）和每个接口自带的链路本地地址（FE80 开头的面对面私聊号）。"
            },
            {
              title: "ICMPv6 与 NDP 邻居发现协议（告别 ARP 广播风暴）",
              desc: "看懂 RS/RA 找网关、NS/NA 查邻居 MAC 地址以及 DAD 重复地址自检，如何用优雅的组播彻底取代吵闹的 IPv4 ARP 广播。"
            },
            {
              title: "SLAAC 无状态自动配置与 DHCPv6 协同",
              desc: "路由器喊一声“咱们小区前缀是啥（RA 报文）”，电脑自己拼出完整 IPv6 地址就能上网；需要精细发 DNS 时再配合有状态/无状态 DHCPv6。"
            }
          ]
        },
        {
          id: "hcip-c9-security-vpn",
          title: "9. 网络安全、华为防火墙、VPN 与 VRF",
          weight: "9%",
          summary: "把企业边界防守升级到专业级：掌握华为防火墙安全区域（Zone）与状态检测、设备防攻击加固、跨公网加密 VPN 隧道，以及一台路由器切多张表的 VRF。",
          tags: ["防火墙安全域Zone", "状态检测", "设备安全加固", "GRE/IPsec VPN", "VRF虚拟路由表"],
          lessonId: "hcip-security-vpn",
          points: [
            {
              title: "华为防火墙安全区域（Trust / Untrust / DMZ）与状态检测",
              desc: "为什么防火墙比路由器 ACL 聪明得多？内网员工主动访问外网网页时，防火墙会自动记住会话状态，让回程数据包顺畅放行而拦截外部偷袭。"
            },
            {
              title: "网络设备自身安全加固策略",
              desc: "保护管理入口、控制平面限速防刷（CPCAR）与路由协议密码认证，防止黑客先把路由器大脑打瘫。"
            },
            {
              title: "VPN 加密隧道与 VRF 多租户路由隔离",
              desc: "弄清怎么在公共互联网上挖一条加密私密地道（GRE / IPsec VPN），以及怎么用 VRF 把一台物理路由器切成办公网、生产网两套完全隔离的路由表。"
            }
          ]
        },
        {
          id: "hcip-c10-reliability",
          title: "10. 网络高可靠性：VRRP 双网关与 BFD 毫秒级检测",
          weight: "8%",
          summary: "企业核心网绝不允许“一台网关坏了全公司断网半天”！学会用 VRRP 搭双机热备虚拟网关，再配上 BFD 心电监护仪把故障切换压缩到几十毫秒。",
          tags: ["VRRP虚拟网关", "主备自动顶班", "BFD毫秒检测", "BFD联动切换"],
          lessonId: "hcip-reliability",
          points: [
            {
              title: "VRRP 虚拟网关：两台路由器共用一个替身 IP",
              desc: "员工电脑网关填虚拟 IP，平时 Master 主机转发，主机一挂 Backup 备机立刻接过替身 IP 继续服务，终端全程零改动。"
            },
            {
              title: "VRRP 上行链路追踪与负载分担",
              desc: "如果主机自己没断电、但它背后的外网光纤断了怎么办？配置上行接口监视自动自降优先级，主动把主位让给外网完好的备机。"
            },
            {
              title: "BFD 双向转发检测与协议联动",
              desc: "把默认 3~40 秒的迟钝超时检测，提速到 30~50 毫秒的极速脉搏监控，联动 VRRP / OSPF / BGP / 静态路由实现用户无感知的秒切。"
            }
          ]
        },
        {
          id: "hcip-c11-wlan-solutions",
          title: "11. 网络服务、大型园区 WLAN 与企业数通方案",
          weight: "10%",
          summary: "站在架构师视角俯瞰万人园区网：搞定跨网段 DHCP 中继、边走边打视频不掉线的大型无线漫游架构，以及园区、数据中心与 SD-WAN 全景方案。",
          tags: ["DHCP Relay中继", "大型WLAN漫游", "VLAN Pool", "园区/DC/SD-WAN方案"],
          lessonId: "hcip-wlan-solutions",
          points: [
            {
              title: "DHCP Relay 跨网段中继与安全网管演进",
              desc: "全公司 50 个部门不用摆 50 台 DHCP 服务器！网关开启 DHCP Relay 把员工的领号广播打包转给机房唯一那台中心服务器即可。"
            },
            {
              title: "大型 WLAN 部署：VLAN Pool、无缝漫游与双机高可靠",
              desc: "几千人同时连同一个公司 Wi-Fi 名怎么防一个网段挤爆（VLAN Pool）？拿着手机从 1 楼走到 8 楼开视频会怎么做到二三层漫游不掉线？"
            },
            {
              title: "企业数通三大全景解决方案（园区 / 数据中心 / SD-WAN）",
              desc: "建立宏观视野：认识华为 CloudCampus 云园区、CloudFabric 云数据中心以及多分支智能选路的 SD-WAN 广域互联架构。"
            }
          ]
        }
      ]
    },
    {
      id: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      shortName: "阶段三 · HCIP-Adv V1.0",
      title: "阶段三：HCIP-Datacom Advanced R&S V1.0（高阶实战篇 · 6 节大课 / 12 门官方课）",
      subtitle: "官方教材 733 页 + YunShan 实验手册 100 页 · 考试代码 H12-831。本站将官方 12 门独立课程 / 8 大考点 / 6 大综合实验整合为 6 节高阶排障与架构大课。",
      sourceDoc: "官方依据：HCIP-Datacom-Advanced Routing & Switching Technology V1.0 版本说明（12 门课程 / 8 大考点 / 6 大实验 · H12-831）",
      modules: [
        {
          id: "hcip-a1-igp-adv",
          title: "1. IGP 高级特性：快速收敛与 FRR 逃生路",
          weight: "17%",
          summary: "把 OSPF 和 IS-IS 调校到金融级毫秒响应：不用全网推倒重算地图（PRC），平时提前备好无环逃生辅路（Auto FRR），主路一断 50ms 瞬切。",
          tags: ["PRC部分重算", "智能定时器", "IP FRR毫秒自愈", "IS-IS路由渗透"],
          lessonId: "hcip-igp-adv",
          points: [
            {
              title: "OSPF / IS-IS 亚秒级快速收敛组合拳",
              desc: "联动 BFD + 智能定时器 + PRC（只重算变动的树叶而不重画整棵大树），把大型网络断线恢复时间从几秒压进百毫秒内。"
            },
            {
              title: "IP Auto FRR 快速重路由（提前备好逃生备胎）",
              desc: "利用 LFA 无环备选算法提前在硬件转发表里写好备用下一跳，主链路光模块一灭，无需等大脑重算就直接切去备线。"
            },
            {
              title: "OSPF 多进程控制、Forwarding Address 与缺省路由精调",
              desc: "吃透高阶工程里常见的多进程互导、5/7 类 LSA 里的 FA 转发地址防次优路径机制，以及按条件动态下发缺省路由。"
            },
            {
              title: "IS-IS 分片扩展与 Level-2 向 Level-1 路由渗透",
              desc: "解决大规模网络 LSP 装不下的分片扩容，以及怎么把骨干区明细路由渗透给分部区域以消除“就近出门却绕远路”的次优路径。"
            }
          ]
        },
        {
          id: "hcip-a2-bgp-adv",
          title: "2. BGP 高级特性与大规模反射器组网",
          weight: "10%",
          summary: "驾驭几十万条路由的省心利器：用正则表达式精准筛选途经某运营商的路由，用 Peer Group 和 ORF 省配置省带宽，搭高可靠双路由反射器集群。",
          tags: ["AS_Path正则过滤", "Community团体属性", "ORF按需收路由", "双RR防环组网"],
          lessonId: "hcip-bgp-adv",
          points: [
            {
              title: "AS_Path Filter 正则表达式与 Community 团体属性标签",
              desc: "不用死记成百上千个 IP 网段！直接给路由贴上“来自华东分部 / 禁止传出公网（No-Export）”的团体贴纸，或按途经的 AS 号批量筛选。"
            },
            {
              title: "Peer Group 对等体组、ORF 按需推送与 BGP 安全性",
              desc: "把只想要的那几条前缀清单反向推给上游运营商（ORF），让人家从源头就别把无关垃圾路由发过来，省下宝贵跨城带宽与 CPU。"
            },
            {
              title: "同集群/多集群双路由反射器（RR）高可用组网",
              desc: "单台反射器挂了全网 BGP 就瘫了；学会部署主备双 RR，并用 Cluster_List 与 Originator_ID 两道保险锁死反射环路。"
            }
          ]
        },
        {
          id: "hcip-a3-ipv6-routing",
          title: "3. IPv6 路由全景：OSPFv3、IS-IS(IPv6) 与 BGP4+",
          weight: "20%",
          summary: "高阶考试占比并列最高（20%）的现代必修课！全面打通 IPv4 + IPv6 双栈企业网与骨干网的三大动态路由协议。",
          tags: ["高分重点20%", "OSPFv3重构", "IS-IS IPv6双栈", "BGP4+跨网", "双栈综合实验"],
          lessonId: "hcip-ipv6-routing",
          points: [
            {
              title: "OSPFv3 核心重构：拓扑与地址彻底解耦",
              desc: "看懂新增的 8 类（Link LSA）和 9 类（Intra-Area-Prefix LSA）：换门牌前缀不再触发全区重算 SPF 拓扑树，设计优雅度大幅跃升。"
            },
            {
              title: "IS-IS（IPv6）：新增两个 TLV 轻松兼容双栈",
              desc: "领略 IS-IS 积木式 TLV 的威力——无需像 OSPF 那样重写第三版协议，只需加挂 IPv6 可达性积木块并开启多拓扑（MT）即可平滑支持 IPv6。"
            },
            {
              title: "BGP4+ 跨自治系统传递 IPv6 路由",
              desc: "通过 MP_REACH_NLRI 与 MP_UNREACH_NLRI 扩展属性，在跨运营商与大型园区边界顺畅传递全球 IPv6 路由与下一跳信息。"
            }
          ]
        },
        {
          id: "hcip-a4-eth-adv",
          title: "4. 以太网高级技术与接入层交换安全",
          weight: "10%",
          summary: "把接入层交换机武装到牙齿：用 Super-VLAN 省 IP、MUX VLAN 管访客权限、QinQ 双层标签跨城透传，再用 DHCP Snooping + IPSG 彻底封杀私接小路由与仿冒攻击。",
          tags: ["Super-VLAN省IP", "MUX VLAN精细隔离", "QinQ双层标签", "DHCP Snooping", "IPSG防仿冒"],
          lessonId: "hcip-eth-adv",
          points: [
            {
              title: "VLAN 聚合（Super-VLAN）与 MUX VLAN 精细隔离",
              desc: "既想把不同部门隔开广播，又不想每个几人的小部门都浪费一整个子网网段？Super-VLAN 共享同一网关 + Proxy ARP 完美破局；MUX VLAN 则一键搞定“员工都能找服务器、访客之间不许私聊”。"
            },
            {
              title: "QinQ 双层标签穿越运营商城域网",
              desc: "给企业原有的 VLAN 标签外面再套一层运营商专属公网标签，花一条专线的钱就能把总部分部的几十个内部 VLAN 原样打通。"
            },
            {
              title: "DHCP Snooping、DAI 与 IPSG 接入安全铁三角",
              desc: "谁在工位私插了一个家用无线路由导致全楼领到假网关断网？开启 DHCP Snooping 信任口机制，自动生成绑定表拦截假服务器与 IP/MAC 盗用。"
            },
            {
              title: "端口隔离、端口安全与 MAC 地址漂移检测",
              desc: "限制单个工位网口最多允许接入的电脑 MAC 数量，实时揪出引发环路或黑客伪造的 MAC 地址疯狂跳变端口。"
            }
          ]
        },
        {
          id: "hcip-a5-mpls-vpn",
          title: "5. MPLS 标签交换与 BGP/MPLS IP VPN 专网架构",
          weight: "19%",
          summary: "揭秘电信/联通怎么给银行、政企客户开通全国分支互联专线：看懂 MPLS 标签转发、LDP 自动发标签，以及用 VRF + RD/RT + 双层标签实现多客户共享公网却绝对隔离。",
          tags: ["核心大题19%", "MPLS标签交换", "LDP建隧道", "VRF+RD+RT", "双层标签转发"],
          lessonId: "hcip-mpls-vpn",
          points: [
            {
              title: "MPLS 标签结构与 LDP 自动建立标签通道（LSP）",
              desc: "搞懂 Push（贴签）、Swap（换签）、Pop（撕签）与倒数第二跳弹出（PHP），看懂数据包怎么贴着短标签在运营商核心网一路绿灯飞奔。"
            },
            {
              title: "为什么需要 RD 与 RT？（解决两家客户都用 192.168.1.0 的撞号难题）",
              desc: "在运营商 PE 路由器上：用 VRF 分开客户抽屉，用 RD 给撞号的私网 IP 加上客户专属前缀变成唯一 VPNv4 地址，再用 RT 收发贴纸精准控制哪几个分部能互通。"
            },
            {
              title: "BGP/MPLS IP VPN 控制面传路由 vs 转发面双层标签穿越",
              desc: "把整套魔术串成闭环：控制面靠 MP-IBGP 从右往左传路由贴内层私网标签，转发面数据包从左往右套上「外层公网隧道签 + 内层客户私网签」精准直达对端分部（P 路由器甚至根本不用知道任何客户私网路由！）。"
            },
            {
              title: "OSPF 在 MPLS VPN 场景下的防环与 Sham-Link 拓展",
              desc: "当银行客户分部与运营商之间也跑 OSPF 时，怎么保留原有的区域内/区域间路由级别并防止双出口倒灌环路。"
            }
          ]
        },
        {
          id: "hcip-a6-ops-cutover",
          title: "6. 网络日常运维、结构化故障排除与生产网割接",
          weight: "24%",
          summary: "高阶考试占比第一（合计 24%）的真功夫！从考证做题跨越到真实生产一线：学会日常健康巡检、像老中医一样分层结构化排障，以及零事故完成深夜生产网络割接。",
          tags: ["最高占比24%", "日常巡检与抓包", "结构化排障思维", "生产网深夜割接", "回退预案"],
          lessonId: "hcip-ops-cutover",
          points: [
            {
              title: "日常例行维护、日志告警与镜像抓包工具",
              desc: "掌握设备健康度巡检清单（CPU/内存/光衰/错包）、Syslog 日志中心与端口镜像抓包（Port Mirroring），把隐患消灭在断网报警之前。"
            },
            {
              title: "结构化故障排除流程（分块定位 + 分层排查）",
              desc: "面对几十台设备的复杂故障绝不手忙脚乱：遵循“报告故障→收集确认→列可能原因→逐一排错→验证恢复→复盘归档”的科学闭环，灵活运用自底向上、分治折半与对比配置法。"
            },
            {
              title: "真实生产网络割接全流程（准备 → 实施 → 测试 → 回退）",
              desc: "给正在跑业务的医院或银行换核心交换机，为什么必须写《割接方案》与《一键回退脚本》？掌握割接前拍快照基线、割接窗口期分步操作、业务冒烟验证与超时果断回退的铁血工程纪律！"
            }
          ]
        }
      ]
    }
  ]
};
