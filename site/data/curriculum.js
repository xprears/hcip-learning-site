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
          title: "4. 网络安全基础与网络接入（✨ 已细拆 3 节微课）",
          weight: "12%",
          summary: "给园区网装上大门保安与总机号码：用 ACL 黑白名单拦截违规访问（含通配符掩码），用 NAT 让全公司私网电脑共享公网 IP 安全上网，并用 AAA 管好账号权限。",
          tags: ["✨ 已细拆3课", "ACL与通配符掩码", "Easy IP与NAT Server", "AAA认证授权计费"],
          lessonIds: [
            "hcia-4-1-acl",
            "hcia-4-2-nat",
            "hcia-4-3-aaa"
          ],
          points: [
            {
              title: "4-1 基本 ACL、高级 ACL 与通配符掩码",
              desc: "掌握 2000–2999 / 3000–3999 区别、通配符 0 严查 / 1 任意口诀，以及自上而下先拦后放铁律。"
            },
            {
              title: "4-2 静态 NAT、NAPT、Easy IP 与 NAT Server",
              desc: "对比五种 NAT 选型，吃透 Easy IP 端口复用会话表和 NAT Server 80 端口映射发布官网。"
            },
            {
              title: "4-3 AAA 认证、授权与计费",
              desc: "一人一号区分 level 1 只读巡检与 level 15 最高权限，配齐 service-type ssh 与 VTY 绑定 AAA。"
            }
          ]
        },
        {
          id: "hcia-m5-services",
          title: "5. 网络服务与应用（✨ 已细拆 1 节微课）",
          weight: "3%",
          summary: "告别明文裸奔的危险远程连接！分清内存配置与闪存 save 防丢，用加密的 SSH / STelnet（TCP 22）和 SFTP 安全远程运维机房。",
          tags: ["✨ 已细拆1课", "RAM与Flash save", "SSH/STelnet加密", "SFTP安全传文件"],
          lessonIds: [
            "hcia-5-1-files-ssh"
          ],
          points: [
            {
              title: "5-1 设备文件系统、save 与 SSH / STelnet / SFTP",
              desc: "掌握 dir/compare/save 防断电丢失，用 TCP 22 STelnet + protocol inbound ssh 封杀明文 Telnet，并启用 SFTP 安全传固件。"
            }
          ]
        },
        {
          id: "hcia-m6-wlan",
          title: "6. WLAN 无线局域网基础（✨ 已细拆 2 节微课）",
          weight: "14%",
          summary: "公司几百个 Wi-Fi 吸顶盒子为什么走一圈不掉线？从 2.4G/5G 信道规划与 AC+瘦 AP 架构，一路掌握 CAPWAP 隧道自动上线与转发模式选型。",
          tags: ["✨ 已细拆2课", "1/6/11黄金信道", "AC+瘦AP架构", "CAPWAP与Option43", "直接vs隧道转发"],
          lessonIds: [
            "hcia-6-1-wlan-arch",
            "hcia-6-2-capwap-forwarding"
          ],
          points: [
            {
              title: "6-1 2.4G/5G 射频信道与「AC + 瘦 AP」架构",
              desc: "牢记 2.4GHz 互不重叠黄金信道 1/6/11、高密办公优先 5GHz，对比胖 AP 与 AC + 瘦 AP 集中管控。"
            },
            {
              title: "6-2 CAPWAP 隧道上线与直接/隧道转发",
              desc: "追踪 PoE 供电 → DHCP Option 43 → UDP 5246 控制隧道 → normal 全流程，选对直接转发与隧道转发。"
            }
          ]
        },
        {
          id: "hcia-m7-ops",
          title: "7. 网络管理、自动化运维与故障排除（✨ 已细拆 2 节微课）",
          weight: "10%",
          summary: "紧跟现代数通自动化趋势：不仅会用 SNMPv3 和新一代 YANG + NETCONF/RESTCONF 监控与安全下发配置，还能写 Python Paramiko 脚本批量巡检并用五步法系统排障。",
          tags: ["✨ 已细拆2课", "SNMPv3与Trap", "NETCONF/RESTCONF", "Python Paramiko", "五步排障法"],
          lessonIds: [
            "hcia-7-1-snmp-netconf",
            "hcia-7-2-paramiko-troubleshoot"
          ],
          points: [
            {
              title: "7-1 SNMPv3、YANG 与新一代 NETCONF / RESTCONF",
              desc: "分清 SNMP（UDP 161/162 盯状态报警）、YANG 标准模型图纸、NETCONF（SSH 830 事务回滚）与 RESTCONF（HTTPS 443 JSON 接口）。"
            },
            {
              title: "7-2 Python Paramiko 自动化与新手五步排障法",
              desc: "用 SSH 加密库 Paramiko 替代明文 telnetlib 批量巡检 50 台设备；掌握「链路双 UP → IP/网关 → 分段 Ping → Tracert → 策略/DNS」五步定位法。"
            }
          ]
        },
        {
          id: "hcia-m8-campus-dc",
          title: "8. 数据中心网络基础与园区典型组网（✨ 已细拆 2 节微课）",
          weight: "8%",
          summary: "把前面学的零散积木拼成真实工程蓝图：看懂经典企业园区的「接入-汇聚-核心」三层大楼组网与四站接力，以及 V2.0 全新加入的云数据中心脊叶（Spine-Leaf）全互联架构。",
          tags: ["✨ 已细拆2课", "园区三层架构", "四站接力复盘", "V2.0新增Spine-Leaf", "ECMP等价多路径"],
          lessonIds: [
            "hcia-8-1-campus-3tier",
            "hcia-8-2-dc-spine-leaf"
          ],
          points: [
            {
              title: "8-1 园区网三层经典架构与四站接力全串联",
              desc: "分清接入（终端/VLAN）、汇聚（VLANIF 网关/ACL）、核心（极速转发）三层职责，串通 DHCP → VLAN/网关 → OSPF → ACL/NAT 端到端旅程。"
            },
            {
              title: "8-2 数据中心 Spine-Leaf 脊叶架构与 ECMP（V2.0 新增）",
              desc: "对比南北向与东西向流量，牢记全互联 3 条铁律、三层 ECMP 全线并行（跨叶固定 1 跳 Spine）与水平扩容法则。"
            }
          ]
        }
      ]
    },
    {
      id: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      shortName: "阶段二 · HCIP-Core V1.0",
      title: "阶段二：HCIP-Datacom Core V1.0（核心进阶篇 · 11 大模块 · 29 节微课 / 32 门官方课）",
      subtitle: "官方教材 1,435 页 + YunShan 实验手册 231 页 · 考试代码 H12-821。本站将官方 32 门独立课程 / 13 大考点 / 15 个子实验整合为 11 节循序渐进的实战大课，难度逐级拉满。",
      sourceDoc: "官方依据：HCIP-Datacom-Core Technology V1.0 版本说明（32 门课程 / 13 大考点 / 10 大实验 · H12-821）",
      modules: [
        {
          id: "hcip-c1-device-routing",
          title: "C1. 认识高端网络设备与 IP 路由基础（✨ 已细拆 2 节微课）",
          weight: "3%",
          summary: "拆开机房半人高的框式核心交换机/路由器，看懂 MPU/LPU/SFU 三大板卡与三平面分离，吃透 RIB/FIB 选优比武与 import-route 引入前提。",
          tags: ["✨ 已细拆2课", "MPU/LPU/SFU", "三平面分离", "RIB与FIB", "import-route"],
          lessonIds: [
            "core-1-1-chassis-planes",
            "core-1-2-rib-fib-import"
          ],
          points: [
            {
              title: "C1-1 框式核心三大板卡与三平面分离",
              desc: "认识主控板（MPU 大脑）、业务线卡（LPU 手脚）和交换网板（SFU 内部立交桥），吃透管理/控制/转发三平面分离。"
            },
            {
              title: "C1-2 RIB、FIB、路由优先级比武与 import-route",
              desc: "掌握最长匹配 > 优先级（0/10/15/60/150/255）> Cost 顺序，理解 RIB 选优下发 FIB 与 Active 引入前提。"
            }
          ]
        },
        {
          id: "hcip-c2-ospf-core",
          title: "C2. OSPF 核心知识：状态机、LSA、特殊区域与汇总（✨ 已细拆 3 节微课）",
          weight: "16%",
          summary: "HCIP 核心重头戏！从 5 种报文与 7 个状态机逐帧排障，一路打通 1/2/3/4/5 类 LSA、OE1/OE2、Stub / Totally Stub / NSSA「7 转 5」与路由汇总。",
          tags: ["✨ 已细拆3课", "5种报文7状态机", "1~5类LSA与OE1/2", "Stub/NSSA 7转5", "路由汇总"],
          lessonIds: [
            "core-2-1-ospf-fsm-packets",
            "core-2-2-ospf-lsa-calc",
            "core-2-3-ospf-special-summary"
          ],
          points: [
            {
              title: "C2-1 OSPF 五种报文与七个状态机",
              desc: "理清 Hello/DD/LSR/LSU/LSAck 分工与 Down→Full 全流程，秒查 Init 参数不匹配、ExStart MTU 冲突与 2-Way 停驻。"
            },
            {
              title: "C2-2 1/2/3/4/5 类 LSA 与多区域防环铁律",
              desc: "掌握 Area 0 骨干铁律、ABR/ASBR 分工、1~5 类 LSA 泛洪范围与外部路由 OE1 vs OE2 算账法。"
            },
            {
              title: "C2-3 Stub、Totally Stub、NSSA「7 转 5」与汇总",
              desc: "拯救小门店路由器内存，牢记 E-bit/N-bit 暗号一致、Area 0 禁配特区，以及 abr-summary / asbr-summary 分工。"
            }
          ]
        },
        {
          id: "hcip-c3-isis",
          title: "C3. IS-IS 核心原理与配置（✨ 已细拆 2 节微课）",
          weight: "8%",
          summary: "认识运营商骨干网与大型金融网最偏爱的另一位链路状态猛将 IS-IS：看懂独特的 NET 地址、Level-1/Level-2 分层、DIS 抢占选举与 CSNP/PSNP 两步同步。",
          tags: ["✨ 已细拆2课", "NET三段地址", "Level-1/2分层", "DIS抢占无备胎", "CSNP/PSNP"],
          lessonIds: [
            "core-3-1-isis-net-levels",
            "core-3-2-isis-dis-sync"
          ],
          points: [
            {
              title: "C3-1 TLV 积木、NET 三段地址与 Level-1/2/1-2 建邻铁律",
              desc: "十秒拆穿 NET（Area + 6 字节 System ID + 00），掌握 Loopback 改写技巧与 ATT=1 自动下发默认路由。"
            },
            {
              title: "C3-2 DIS 抢占无备胎、CSNP/PSNP 两步同步与全对比",
              desc: "牢记 DIS 默认 64、可抢占、无 BDIS（设 0 仍参选），掌握 CSNP 总目录 + PSNP 补缺页及 OSPF vs IS-IS 全对比。"
            }
          ]
        },
        {
          id: "hcip-c4-bgp",
          title: "C4. BGP 核心知识与 EVPN 基础（✨ 已细拆 4 节微课）",
          weight: "17%",
          summary: "HCIP Core 分值第一大章！从 AS 与 TCP 179、EBGP/IBGP 差异与 next-hop-local 避坑，一路通关五大属性、路由反射器 RR、华为选路黄金顺序与 MP-BGP EVPN。",
          tags: ["✨ 已细拆4课", "最高分值17%", "next-hop-local", "路由反射器RR", "选路黄金顺序", "EVPN入门"],
          lessonIds: [
            "core-4-1-bgp-basics-peers",
            "core-4-2-bgp-attr-rr",
            "core-4-3-bgp-selection",
            "core-4-4-mpbgp-evpn"
          ],
          points: [
            {
              title: "C4-1 AS 自治系统、TCP 179、EBGP/IBGP 差异与 next-hop-local",
              desc: "理解隔空建邻与水平分割防环规则，用 next-hop-local 消灭内部路由器下一跳不可达黑洞。"
            },
            {
              title: "C4-2 五大路径属性与路由反射器 RR",
              desc: "吃透 PrefVal/Local_Pref/AS_Path/Origin/MED 范围与优劣，用 RR 与 Originator_ID/Cluster_List 破解全互联爆炸。"
            },
            {
              title: "C4-3 华为 BGP 选路黄金顺序逐条 PK 推演",
              desc: "背熟「偏·本·手·路·起·中·外·近」口诀，看懂 * 与 > 标记及 maximum load-balancing。"
            },
            {
              title: "C4-4 MP-BGP 多协议扩展与 BGP EVPN 典型路由入门",
              desc: "理解地址族车厢扩展，掌握云数据中心 Type-2（MAC/IP）、Type-3（IMET）、Type-5（IP Prefix）三类路由。"
            }
          ]
        },
        {
          id: "hcip-c5-route-control",
          title: "C5. 路由策略与流量转发路径控制（✨ 已细拆 3 节微课）",
          weight: "10%",
          summary: "从“网络能通就行”升级到“我想让流量走哪条专线就走哪条”：掌握抓路由的筛子（IP-Prefix）、改属性的手术刀（Route-Policy）、双点双向防环和按部门指路的策略路由（PBR / MQC）。",
          tags: ["✨ 已细拆3课", "IP-Prefix前缀列表", "Route-Policy", "双点双向防环", "PBR策略路由", "MQC流控"],
          lessonIds: [
            "core-5-1-prefix-policy",
            "core-5-2-import-loop",
            "core-5-3-pbr-mqc"
          ],
          points: [
            {
              title: "C5-1 IP-Prefix 前缀列表与 Route-Policy",
              desc: "吃透 greater-equal / less-equal 掩码长度匹配、Route-Policy 节点顺序与末尾隐式拒绝兜底，以及 filter-policy 过滤策略。"
            },
            {
              title: "C5-2 双点双向路由引入次优与环路（Tag + 优先级双保险）",
              desc: "完整推演 OSPF（10/150）与 IS-IS（15）双向引入回灌死循环，学会 apply tag 拒回灌 + preference ase 纠次优。"
            },
            {
              title: "C5-3 PBR 策略路由与 MQC 模块化流控",
              desc: "区分控制平面路由策略与转发平面策略路由，掌握 traffic classifier → behavior → policy 三步积木按部门分流。"
            }
          ]
        },
        {
          id: "hcip-c6-switching-core",
          title: "C6. 交换技术核心：RSTP、MSTP 与堆叠集群（✨ 已细拆 3 节微课）",
          weight: "7%",
          summary: "解决老版 STP 断线要傻等 30~50 秒的痛点：用 RSTP 实现秒级自愈，用 MSTP 让不同部门流量分走不同备线不闲置，再用 iStack/CSS 堆叠把多台交换机合体成一台。",
          tags: ["✨ 已细拆3课", "RSTP秒级收敛", "MSTP多实例负载", "边缘端口EP", "iStack/CSS堆叠", "MAD防脑裂"],
          lessonIds: [
            "core-6-1-rstp",
            "core-6-2-mstp",
            "core-6-3-istack-css"
          ],
          points: [
            {
              title: "C6-1 RSTP 快速生成树、P/A 握手与边缘端口 EP",
              desc: "掌握 3 状态 4 角色（Alternate/Backup）、P/A 同步秒级转发、边缘端口秒通及 BPDU 保护 / 根保护。"
            },
            {
              title: "C6-2 MSTP 多生成树实例绑定与双上行负载分担",
              desc: "将 VLAN 10/20 绑进不同 Instance 分走左右双核心，牢记同 MST 域三要素一致与 active region-configuration。"
            },
            {
              title: "C6-3 iStack 堆叠、CSS 集群与跨设备聚合免 STP",
              desc: "物理双机逻辑合一 + 跨设备 Eth-Trunk 彻底消除二层环路，掌握 MAD 多主检测防止堆叠线断裂双主脑裂。"
            }
          ]
        },
        {
          id: "hcip-c7-multicast",
          title: "C7. IP 组播基础：IGMP 与 PIM（✨ 已细拆 3 节微课）",
          weight: "9%",
          summary: "企业开全员高清视频大会时只发 1 份数据流按需复制！从 D 类频道号、01-00-5E MAC 映射与 RPF 防环，一路打通 IGMP v1/v2/v3、二层 Snooping 和 PIM-DM / PIM-SM 集合点 RP。",
          tags: ["✨ 已细拆3课", "239私有频道号", "32:1组播MAC", "RPF逆向防环", "IGMP Snooping", "PIM-SM与RP"],
          lessonIds: [
            "core-7-1-multicast-rpf",
            "core-7-2-igmp-snooping",
            "core-7-3-pim-dm-sm"
          ],
          points: [
            {
              title: "C7-1 组播 D 类频道号、01-00-5E MAC 与 RPF 防环",
              desc: "算清千人直播带宽账本，掌握 224.0.0.x 与 239.x.x.x 分段、32:1 组播 MAC 映射与 RPF 查单播表逆向防环。"
            },
            {
              title: "C7-2 IGMP v1/v2/v3 加退群与二层 IGMP Snooping",
              desc: "分清 v1 静默超时、v2 主动 Leave 与小 IP 选查询器、v3 指定源 SSM，掌握交换机全局 + VLAN 双开 Snooping。"
            },
            {
              title: "C7-3 PIM-DM 推流扩散与 PIM-SM 集合点 RP 拉流",
              desc: "对比 PIM-DM（扩散-剪枝-嫁接）与 PIM-SM（RP 集合点、Register 注册、(*,G) RPT 切换 (S,G) SPT），区分 DR 大 IP 选举。"
            }
          ]
        },
        {
          id: "hcip-c8-ipv6",
          title: "C8. IPv6 核心知识：ICMPv6、NDP 与自动配置（✨ 已细拆 3 节微课）",
          weight: "3%",
          summary: "深入 IPv6 内脏机制：彻底扔掉广播和 ARP！吃透 GUA/ULA/FE80 全家族地址、NDP 五种核心报文（RS/RA、NS/NA、DAD、Redirect），以及 EUI-64 与 M/O 标志位联动 DHCPv6。",
          tags: ["✨ 已细拆3课", "GUA/ULA/FE80", "请求节点组播", "NDP替代ARP", "EUI-64算例", "SLAAC与DHCPv6"],
          lessonIds: [
            "core-8-1-ipv6-types",
            "core-8-2-icmpv6-ndp",
            "core-8-3-slaac-dhcpv6"
          ],
          points: [
            {
              title: "C8-1 IPv6 地址全家族：GUA、ULA、FE80 与组播任播",
              desc: "掌握无广播铁律，分清全球单播、私网 ULA、绝不过路由器的 FE80，以及 FF02::1/::2 与请求节点组播。"
            },
            {
              title: "C8-2 ICMPv6 与 NDP（RS/RA、NS/NA、DAD、重定向）",
              desc: "看懂 NS/NA 基于请求节点组播替代 ARP 广播、DAD 用未指定源 :: 查撞号，以及华为接口 undo ipv6 nd ra halt。"
            },
            {
              title: "C8-3 EUI-64、SLAAC 无状态自动配置与 DHCPv6",
              desc: "手把手算通插 FFFE + 第 7 位翻转，用 RA 的 M/O 标志位精准切换纯 SLAAC、无状态与有状态 DHCPv6（SARR 四步）。"
            }
          ]
        },
        {
          id: "hcip-c9-security-vpn",
          title: "C9. 网络安全、华为防火墙、VPN 与 VRF（✨ 已细拆 2 节微课）",
          weight: "9%",
          summary: "把企业边界防守升级到专业级：掌握华为防火墙安全区域（Zone）与状态检测、设备防攻击加固（CPCAR）、跨公网加密 VPN 隧道，以及一台路由器切多张表的 VRF。",
          tags: ["✨ 已细拆2课", "防火墙安全域Zone", "状态检测", "CPCAR限速", "GRE/IPsec VPN", "VRF虚拟路由表"],
          lessonIds: [
            "core-9-1-firewall-hardening",
            "core-9-2-vpn-vrf"
          ],
          points: [
            {
              title: "C9-1 华为防火墙安全区域、状态检测与 CPCAR 加固",
              desc: "吃透 Local(100)/Trust(85)/DMZ(50)/Untrust(5) 与默认全拒绝，掌握首包建会话表放行回程、CPCAR 限速与协议认证。"
            },
            {
              title: "C9-2 GRE / IPsec VPN 加密隧道与 VRF 多租户隔离",
              desc: "分清 GRE 明文袋与 IPsec ESP/AH，掌握企业黄金组合 GRE over IPsec 与 VRF（ip vpn-instance）重叠网段隔离。"
            }
          ]
        },
        {
          id: "hcip-c10-reliability",
          title: "C10. 网络高可靠性：VRRP 双网关与 BFD 毫秒级检测（✨ 已细拆 2 节微课）",
          weight: "8%",
          summary: "企业核心网绝不允许“一台网关坏了全公司断网半天”！学会用 VRRP 搭双机热备虚拟网关，再配上 BFD 心电监护仪把故障切换压缩到几十毫秒。",
          tags: ["✨ 已细拆2课", "VRRP虚拟网关", "Track防黑洞", "双组负载分担", "BFD毫秒检测"],
          lessonIds: [
            "core-10-1-vrrp",
            "core-10-2-bfd"
          ],
          points: [
            {
              title: "C10-1 VRRP 虚拟替身 IP、Track 追踪与负载分担",
              desc: "掌握虚拟网关 VIP 与 224.0.0.18 心跳、track interface reduced 消灭上行断纤黑洞，以及多备份组互为主备负载分担。"
            },
            {
              title: "C10-2 BFD 双向转发检测原理与全协议联动",
              desc: "牢记 local/remote 交叉对应与 commit，算准间隔×倍数检测时间，将 BFD 外挂至 VRRP/OSPF/BGP/静态路由。"
            }
          ]
        },
        {
          id: "hcip-c11-wlan-solutions",
          title: "C11. 网络服务、大型园区 WLAN 与企业数通方案（✨ 已细拆 2 节微课）",
          weight: "10%",
          summary: "站在架构师视角俯瞰万人园区网：搞定跨网段 DHCP 中继与 FCAPS/Telemetry 网管进化、边走边打视频不掉线的大型无线漫游与 NAC 准入，以及园区、数据中心与 SD-WAN 全景方案。",
          tags: ["✨ 已细拆2课", "DHCP Relay中继", "FCAPS与Telemetry", "VLAN Pool与漫游", "NAC准入", "三大全景方案"],
          lessonIds: [
            "core-11-1-dhcp-relay-nms",
            "core-11-2-large-wlan-solutions"
          ],
          points: [
            {
              title: "C11-1 DHCP Relay 中继与网管演进（FCAPS/SNMP/NETCONF/Telemetry）",
              desc: "吃透网关填入 giaddr 转单播让 1 台服务器管 50 个部门，分清 SNMP 轮询/Trap、NETCONF 事务下发与 Telemetry 主动推送。"
            },
            {
              title: "C11-2 万人园区 Wi-Fi（VLAN Pool/漫游/双 AC/NAC）与三大架构全景",
              desc: "掌握 VLAN Pool 哈希扩容、二/三层漫游保 IP 不断流、MAC/Portal/802.1X 准入，以及 CloudCampus/CloudFabric/SD-WAN。"
            }
          ]
        }
      ]
    },
    {
      id: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      shortName: "阶段三 · HCIP-Adv V1.0",
      title: "阶段三：HCIP-Datacom Advanced R&S V1.0（高阶实战篇 · 6 大模块 · 15 节微课 / 12 门官方课）",
      subtitle: "官方教材 733 页 + YunShan 实验手册 100 页 · 考试代码 H12-831。本站将官方 12 门独立课程 / 8 大考点 / 6 大综合实验整合为 6 节高阶排障与架构大课。",
      sourceDoc: "官方依据：HCIP-Datacom-Advanced Routing & Switching Technology V1.0 版本说明（12 门课程 / 8 大考点 / 6 大实验 · H12-831）",
      modules: [
        {
          id: "hcip-a1-igp-adv",
          title: "A1. IGP 高级特性：快速收敛与 FRR 逃生路（✨ 已细拆 2 节微课）",
          weight: "17%",
          summary: "把 OSPF 和 IS-IS 调校到金融级毫秒响应：不用全网推倒重算地图（PRC），平时提前备好无环逃生辅路（Auto FRR），再用 FA 转发地址与 L2→L1 路由渗透消除次优绕远路。",
          tags: ["✨ 已细拆2课", "PRC部分重算", "智能定时器", "LFA Auto FRR", "FA转发地址", "IS-IS路由渗透"],
          lessonIds: [
            "adv-1-1-igp-convergence-frr",
            "adv-1-2-ospf-fa-isis-leak"
          ],
          points: [
            {
              title: "A1-1 智能定时器、PRC 部分重算与 LFA IP Auto FRR",
              desc: "联动 BFD + 智能定时器（初次毫秒响应/震荡退避）+ PRC 只算树叶，用数字验算 LFA 不等式把无环备胎提前写入 FIB 实现 50ms 瞬切。"
            },
            {
              title: "A1-2 OSPF 多进程、FA 转发地址、条件缺省与 IS-IS 路由渗透",
              desc: "消除广播网绕行 ASBR（非零 FA 三条件），去掉 always 防出口黑洞，用 L2→L1 渗透及 Up/Down bit 解决双出口绕远路。"
            }
          ]
        },
        {
          id: "hcip-a2-bgp-adv",
          title: "A2. BGP 高级特性与大规模反射器组网（✨ 已细拆 1 节微课）",
          weight: "10%",
          summary: "驾驭 90 万条路由的省心利器：用正则表达式精准筛选途经某运营商的路由，用 Community、Peer Group 和 ORF 省配置省带宽，搭高可靠双路由反射器集群。",
          tags: ["✨ 已细拆1课", "AS_Path正则", "Community团体", "ORF按需收路由", "双RR防环"],
          lessonIds: [
            "adv-2-1-bgp-regex-comm-orf-rr"
          ],
          points: [
            {
              title: "A2-1 AS_Path 正则、Community、Peer Group、ORF 与双 RR 防环",
              desc: "牢记 ^$/^100_/_200$/_300_ 正则与 advertise-community，用 ORF 反向推清单源头瘦身，掌握 Originator_ID + Cluster_List 双防环锁。"
            }
          ]
        },
        {
          id: "hcip-a3-ipv6-routing",
          title: "A3. IPv6 路由全景：静态、OSPFv3、IS-IS(IPv6) 与 BGP4+（✨ 已细拆 2 节微课）",
          weight: "20%",
          summary: "高阶考试占比并列最高（20%）的现代必修课！全面打通 IPv6 静态路由避坑以及 IPv4 + IPv6 双栈企业网与骨干网的三大动态路由协议。",
          tags: ["✨ 已细拆2课", "高分重点20%", "FE80必带出接口", "OSPFv3 8/9类LSA", "IS-IS多拓扑MT", "BGP4+"],
          lessonIds: [
            "adv-3-1-ipv6-static-ospfv3",
            "adv-3-2-isisv6-bgp4plus"
          ],
          points: [
            {
              title: "A3-1 IPv6 静态路由避坑与 OSPFv3 8/9 类 LSA 解耦重构",
              desc: "掌握 FE80:: 下一跳必带出接口铁律，纯 IPv6 设备手配 32 位 router-id，理解 8 类 Link-LSA 与 9 类 Intra-Area-Prefix-LSA 解耦。"
            },
            {
              title: "A3-2 IS-IS（IPv6）TLV/多拓扑 MT 与 BGP4+ 跨网传递",
              desc: "掌握 TLV 232/236 与 MT 多拓扑防纯 IPv4 链路黑洞，吃透 MP_REACH_NLRI / UNREACH 与 ipv6-family unicast 激活邻居铁律。"
            }
          ]
        },
        {
          id: "hcip-a4-eth-adv",
          title: "A4. 以太网高级技术与接入层交换安全（✨ 已细拆 4 节微课）",
          weight: "10%",
          summary: "把接入层交换机武装到牙齿：用 Super-VLAN 省 IP、MUX VLAN 管访客权限、QinQ 双层标签跨城透传，再用 DHCP Snooping + DAI + IPSG 与 6 件二层装甲彻底封杀私接小路由与仿冒攻击。",
          tags: ["✨ 已细拆4课", "Super-VLAN省IP", "MUX VLAN精细隔离", "QinQ双层标签", "DHCP Snooping", "二层安全装甲"],
          lessonIds: [
            "adv-4-1-super-mux-vlan",
            "adv-4-2-qinq",
            "adv-4-3-snooping-dai-ipsg",
            "adv-4-4-l2-hardening"
          ],
          points: [
            {
              title: "A4-1 Super-VLAN + Proxy ARP 聚合与 MUX VLAN 三角色精细隔离",
              desc: "算清传统子网固定 IP 浪费账本，掌握 Super-VLAN/Sub-VLAN 相反配置铁律、inter-sub-vlan-proxy，以及 MUX VLAN 主/互通/隔离三角色与 port mux-vlan enable。"
            },
            {
              title: "A4-2 QinQ（802.1Q-in-802.1Q）外层 S-VLAN 与内层 C-VLAN 透传",
              desc: "看懂 8 字节双层标签与 1526B MTU 算例，分清基本 QinQ（dot1q-tunnel）与灵活 QinQ（port vlan-stacking），掌握 TPID 对齐。"
            },
            {
              title: "A4-3 接入层安全铁三角：DHCP Snooping → DAI → IPSG",
              desc: "用信任口 + 绑定表拦截工位私接家用小路由、ARP 中间人欺骗与私改静态 IP，别忘给固定 IP 设备补配 user-bind static。"
            },
            {
              title: "A4-4 二层交换全方位装甲（隔离/MAC表/端口安全/漂移/MACsec/风暴）",
              desc: "分清端口隔离 L2 vs ALL、静态/黑洞 MAC、端口安全 max-mac-num 1 + restrict、MAC 漂移查环路、MACsec 加密与风暴抑制。"
            }
          ]
        },
        {
          id: "hcip-a5-mpls-vpn",
          title: "A5. MPLS 标签交换与 BGP/MPLS IP VPN 专网架构（✨ 已细拆 4 节微课）",
          weight: "19%",
          summary: "揭秘电信/联通怎么给银行、政企客户开通全国分支互联专线：从 4 字节标签与静态 LSP、LDP/PHP 标签 3，一路打通 VRF + RD/RT 双层标签与 OSPF Sham-Link 防环。",
          tags: ["✨ 已细拆4课", "核心大题19%", "静态LSP", "LDP与PHP标签3", "VRF+RD+RT", "OSPF防环与Sham-Link"],
          lessonIds: [
            "adv-5-1-mpls-static-lsp",
            "adv-5-2-ldp-php",
            "adv-5-3-mpls-vpn-core",
            "adv-5-4-mpls-vpn-ospf"
          ],
          points: [
            {
              title: "A5-1 MPLS 4 字节标签结构、Push/Swap/Pop 与静态 LSP 手工衔接",
              desc: "掌握 20 位 Label / 3 位 EXP / 1 位 S 栈底 / 8 位 TTL，记牢静态标签 16~1023 与「上游 out-label === 下游 in-label」铁律。"
            },
            {
              title: "A5-2 LDP 建邻与标签分发及倒数第二跳弹出 PHP（标签 3）",
              desc: "分清 UDP/TCP 646 发现与会话两阶段、华为默认 DU+Ordered+Liberal，以及标签 3（隐式空）vs 标签 0（显式空保 QoS）。"
            },
            {
              title: "A5-3 VRF + RD 消撞号 + RT 控互通 + 双层标签穿越",
              desc: "吃透控制面 MP-IBGP 从右往左传 VPNv4/RT/内层签，转发面从左往右套「外公内私」双层标签，核心 P 路由器零客户路由。"
            },
            {
              title: "A5-4 MPLS VPN 场景 OSPF 拓展防环（DN/Tag + Sham-Link）",
              desc: "用 DN 比特置 1 与 Route Tag（AS 号）阻断双归属回灌环路，借 domain-id 与 Sham-Link 伪连接夺回高速 MPLS 专线。"
            }
          ]
        },
        {
          id: "hcip-a6-ops-cutover",
          title: "A6. 网络日常运维、结构化故障排除与生产网割接（✨ 已细拆 2 节微课）",
          weight: "24%",
          summary: "高阶考试占比第一（合计 24%）的真功夫！从考证做题跨越到真实生产一线：学会日常健康巡检、端口镜像无损抓包、六步结构化排障，以及零事故深夜生产网络割接。",
          tags: ["✨ 已细拆2课", "最高占比24%", "光衰/CRC巡检", "端口镜像抓包", "结构化排障六步法", "割接基线与回退"],
          lessonIds: [
            "adv-6-1-ops-troubleshoot",
            "adv-6-2-cutover"
          ],
          points: [
            {
              title: "A6-1 例行巡检（CPU/光衰/CRC）、Syslog、端口镜像抓包与排障六步法",
              desc: "盯紧光模块收光功率与 CRC 错包预警，用 observe-port + port-mirroring 无损抓包，严格执行单变量六步闭环与三大战术。"
            },
            {
              title: "A6-2 生产网割接四阶段（基线快照 → 窗口实施 → 冒烟验证 → 一键回退）",
              desc: "掌握 save 与路由/邻居基线快照、深夜双人复核、真实业务冒烟测试，严守回退时间红线绝不恋战硬扛。"
            }
          ]
        }
      ]
    }
  ]
};
