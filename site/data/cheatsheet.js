/* 数通小白成长营 — 华为 YunShan OS / VRP 高频命令行速查表 */
window.DATACOM_CHEATSHEET = [
  {
    category: "基础视图与保存",
    title: "视图切换、设备命名与配置保存",
    desc: "华为设备从尖括号 <Huawei> 用户视图进方括号 [Huawei] 系统视图，改完务必 save，否则重启全丢。",
    commands: [
      { cmd: "system-view", note: "从用户视图进入系统视图（简写 sys），开始改配置" },
      { cmd: "quit", note: "退回上一级视图（return 或 Ctrl+Z 直接回用户视图）" },
      { cmd: "sysname SW1", note: "给设备改名，方便远程登录时一眼认出是哪台机器" },
      { cmd: "undo shutdown", note: "在接口视图下启用物理端口（shutdown 为手动关闭）" },
      { cmd: "display this", note: "查看当前所在视图已经敲过的所有配置" },
      { cmd: "display current-configuration", note: "查看内存里正在运行的全部配置（简写 dis cur）" },
      { cmd: "display saved-configuration", note: "查看已保存到闪存、重启后生效的配置文件" },
      { cmd: "save", note: "在用户视图下把当前配置保存进闪存，断电不丢失" },
      { cmd: "display version", note: "查看设备型号、YunShan OS / VRP 系统版本与运行时长" }
    ]
  },
  {
    category: "基础视图与保存",
    title: "SSH / STelnet 安全远程登录",
    desc: "HCIA V2.0 推荐用加密 SSH 替代明文 Telnet，保护管理员账号密码不被窃听。",
    commands: [
      { cmd: "rsa local-key-pair create", note: "生成设备本地 RSA 密钥对，用于 SSH 加密握手" },
      { cmd: "stelnet server enable", note: "开启设备 SSH（STelnet）远程登录服务" },
      { cmd: "aaa\nlocal-user admin password irreversible-cipher Admin@123\nlocal-user admin service-type ssh\nlocal-user admin privilege level 15", note: "在 AAA 下创建 SSH 管理员账号（最高权限 15 级）" },
      { cmd: "user-interface vty 0 4\nauthentication-mode aaa\nprotocol inbound ssh", note: "限制 VTY 远程终端只允许 AAA 认证且仅接受 SSH 登录" },
      { cmd: "ssh user admin authentication-type password", note: "指定 SSH 用户使用密码方式认证" }
    ]
  },
  {
    category: "接口与 VLAN/STP",
    title: "VLAN 划分、Access / Trunk 与 Eth-Trunk",
    desc: "接电脑的口配 Access，连交换机的干道口配 Trunk，多根网线捆绑提速冗余配 Eth-Trunk。",
    commands: [
      { cmd: "vlan batch 10 20 30", note: "一次性批量创建 VLAN 10、20、30" },
      { cmd: "interface GigabitEthernet 0/0/1\nport link-type access\nport default vlan 10", note: "将接终端的端口设为 Access 并划入 VLAN 10" },
      { cmd: "interface GigabitEthernet 0/0/24\nport link-type trunk\nport trunk allow-pass vlan 10 20", note: "将交换机互联口设为 Trunk 并放行 VLAN 10、20" },
      { cmd: "display vlan", note: "查看所有 VLAN 列表以及每个 VLAN 包含的端口" },
      { cmd: "interface Vlanif 10\nip address 192.168.10.254 24", note: "在三层交换机创建 VLANIF 10 虚接口作为网关" },
      { cmd: "interface Eth-Trunk 1\nmode lacp-static\ntrunkport GigabitEthernet 0/0/22 0/0/23", note: "创建 LACP 动态协商模式的链路聚合组并捆绑成员口" },
      { cmd: "display eth-trunk 1", note: "检查聚合口总带宽、工作模式与各成员口状态" }
    ]
  },
  {
    category: "接口与 VLAN/STP",
    title: "STP / RSTP / MSTP 生成树防环",
    desc: "冗余环路靠生成树临时阻塞备用端口来消除广播风暴，根桥建议手动指定在核心交换机上。",
    commands: [
      { cmd: "stp mode rstp", note: "将生成树模式切换为收敛更快的 RSTP（默认为 MSTP）" },
      { cmd: "stp root primary", note: "将当前核心交换机设为根桥（优先级自动降为 0）" },
      { cmd: "stp root secondary", note: "将备用核心交换机设为备份根桥（优先级自动设为 4096）" },
      { cmd: "interface GigabitEthernet 0/0/1\nstp edged-port enable", note: "把接电脑的端口设为边缘端口，跳过等待立刻转发" },
      { cmd: "display stp brief", note: "一表看清每个端口的 STP 角色（ROOT/DESI/ALTE）与状态" },
      { cmd: "display mac-address", note: "查看交换机自学习到的 MAC 地址表（含对应端口和 VLAN）" }
    ]
  },
  {
    category: "IP/DHCP/NAT/ACL",
    title: "IPv4 / IPv6、静态路由与缺省路由",
    desc: "路由器跨网段转发全靠路由表，查表先看最长掩码匹配，再看优先级（Preference）和开销（Cost）。",
    commands: [
      { cmd: "interface GigabitEthernet 0/0/0\nip address 192.168.1.1 255.255.255.0", note: "给路由器接口配置 IPv4 地址和子网掩码（也可简写 24）" },
      { cmd: "ip route-static 10.0.2.0 24 12.1.1.2", note: "配置一条去往 10.0.2.0/24、下一跳 12.1.1.2 的静态路由" },
      { cmd: "ip route-static 0.0.0.0 0 202.100.1.2", note: "配置缺省（默认）路由，兜底所有未知外网流量" },
      { cmd: "display ip interface brief", note: "快速一览所有三层接口的 IP 与物理/协议 Up/Down 状态" },
      { cmd: "display ip routing-table", note: "查看设备当前的 IPv4 路由表（排障必敲高频命令）" },
      { cmd: "ipv6\ninterface GigabitEthernet 0/0/0\nipv6 enable\nipv6 address 2001:db8:1::1/64", note: "全局与接口开启 IPv6 并配置全球单播地址" }
    ]
  },
  {
    category: "IP/DHCP/NAT/ACL",
    title: "DHCP 自动发地址",
    desc: "全局地址池适合跨网段集中管理，接口地址池适合本网段极简开局。",
    commands: [
      { cmd: "dhcp enable", note: "全局开启 DHCP 服务（必须先敲这句）" },
      { cmd: "ip pool office\nnetwork 192.168.10.0 mask 24\ngateway-list 192.168.10.254\ndns-list 223.5.5.5\nexcluded-ip-address 192.168.10.1 192.168.10.10", note: "创建全局地址池，配好网段、网关、DNS 和保留地址" },
      { cmd: "interface Vlanif 10\ndhcp select global", note: "在网关接口上绑定调用全局 DHCP 地址池" },
      { cmd: "interface Vlanif 20\ndhcp select interface\ndhcp server dns-list 223.5.5.5", note: "直接启用接口地址池，自动以本接口网段和 IP 作网关发号" },
      { cmd: "display ip pool name office", note: "查看地址池总数、已分配、空闲与冲突 IP 统计" }
    ]
  },
  {
    category: "IP/DHCP/NAT/ACL",
    title: "ACL 访问控制列表与 NAT 地址转换",
    desc: "ACL 负责黑白名单匹配与过滤；Easy IP 是最常用的出公网上网方式，NAT Server 把内网服务暴露到外网。",
    commands: [
      { cmd: "acl 2000\nrule 5 deny source 192.168.20.0 0.0.0.255\nrule 10 permit", note: "基本 ACL（2000-2999）：只匹配源 IP（注意用反掩码）" },
      { cmd: "acl 3000\nrule 5 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.1.10 0 destination-port eq 445", note: "高级 ACL（3000-3999）：可精准限制源/目 IP 与协议端口" },
      { cmd: "interface GigabitEthernet 0/0/1\ntraffic-filter inbound acl 3000", note: "在接口入方向挂载 ACL 实施流量拦截/放行" },
      { cmd: "interface GigabitEthernet 0/0/2\nnat outbound 2000", note: "在公网出口配置 Easy IP，直接借用出口公网 IP 转换上网" },
      { cmd: "interface GigabitEthernet 0/0/2\nnat server protocol tcp global current-interface 8080 inside 192.168.10.8 80", note: "端口映射：把外网 8080 端口映射到内网 Web 服务器 80 端口" },
      { cmd: "display nat session all", note: "查看当前 NAT 地址转换会话表，核对公私网映射是否生效" }
    ]
  },
  {
    category: "OSPF/IS-IS/BGP",
    title: "OSPF 单区域、多区域、Stub / NSSA 与汇总",
    desc: "企业内网核心协议：记住 DR 非抢占需重置进程、Area 0 不可配 Stub、汇总找生成 LSA 的路由器。",
    commands: [
      { cmd: "ospf 1 router-id 1.1.1.1\narea 0\nnetwork 10.0.12.0 0.0.0.255", note: "启动 OSPF 进程、固定 Router-ID 并在 Area 0 宣告网段" },
      { cmd: "interface GigabitEthernet 0/0/0\nospf dr-priority 255", note: "调高接口 DR 优先级（设为 0 代表放弃竞选 DR/BDR）" },
      { cmd: "ospf 1\nsilent-interface GigabitEthernet 0/0/2", note: "把接服务器/终端的网口设为静默口，不再乱发 Hello" },
      { cmd: "reset ospf process", note: "在用户视图下重启 OSPF 进程，使新 DR 优先级或 Router-ID 生效" },
      { cmd: "ospf 1\narea 2\nstub no-summary", note: "在 Area 2 的 ABR 上配 Totally Stub（区内其他路由配 stub）" },
      { cmd: "ospf 1\narea 1\nnssa", note: "在 NSSA 区域所有路由器上配置 nssa，支持 7 转 5 引入外部路由" },
      { cmd: "ospf 1\narea 0\nabr-summary 172.16.0.0 255.255.252.0", note: "在 ABR 上汇总跨区 3 类路由，减少 LSDB 条目" },
      { cmd: "ospf 1\nasbr-summary 10.10.0.0 255.255.252.0", note: "在 ASBR 上汇总引入的 5 类外部路由" },
      { cmd: "display ospf peer brief", note: "查看 OSPF 邻居状态（正常应为 Full 或 DRother 间 2-Way）" },
      { cmd: "display ospf lsdb", note: "查看链路状态数据库（核对 1/2/3/4/5/7 类 LSA 数量）" }
    ]
  },
  {
    category: "OSPF/IS-IS/BGP",
    title: "IS-IS 骨干路由协议",
    desc: "运营商与大型数据中心常用 IS-IS，依靠 NET 地址标识区域和系统 ID，Level-1/2 划分清晰。",
    commands: [
      { cmd: "isis 1\nis-level level-2\nnetwork-entity 49.0001.0000.0000.0001.00", note: "创建 IS-IS 进程，配置级别与唯一 NET 实体地址" },
      { cmd: "interface GigabitEthernet 0/0/0\nisis enable 1\nisis circuit-type p2p", note: "在接口启用 IS-IS，并将以太网口优化为 P2P 类型免选 DIS" },
      { cmd: "display isis peer", note: "查看 IS-IS 邻居是否达到 Up 状态及电路类型" },
      { cmd: "display isis lsdb", note: "查看 IS-IS 链路状态数据库（LSP 列表）" },
      { cmd: "display isis route", note: "查看 IS-IS 协议计算出的路由条目" }
    ]
  },
  {
    category: "OSPF/IS-IS/BGP",
    title: "BGP 跨域路由与选路控制",
    desc: "BGP 基于 TCP 179 端口在自治系统（AS）之间交换路由，靠丰富路径属性实现精准选路。",
    commands: [
      { cmd: "bgp 65001\nrouter-id 1.1.1.1\npeer 10.0.12.2 as-number 65002", note: "启动 BGP 进程并指定对等体 IP 与对方 AS 号" },
      { cmd: "bgp 65001\npeer 2.2.2.2 as-number 65001\npeer 2.2.2.2 connect-interface LoopBack 0", note: "用环回口稳定建立 IBGP 对等体（更抗单条链路故障）" },
      { cmd: "bgp 65001\nipv4-family unicast\nnetwork 192.168.100.0 24", note: "将路由表中已存在的精确网段宣告进 BGP" },
      { cmd: "display bgp peer", note: "查看 BGP 邻居状态（正常应为 Established 并统计收发前缀）" },
      { cmd: "display bgp routing-table", note: "查看 BGP 路由表（*> 代表有效且最优，i 代表 IBGP 学到）" },
      { cmd: "display bgp routing-table 192.168.100.0", note: "查看指定前缀的完整 BGP 属性（AS_Path/Local_Pref/MED）" }
    ]
  },
  {
    category: "VRRP/BFD/MPLS/排障抓包",
    title: "VRRP 网关冗余与 BFD 毫秒级检测",
    desc: "VRRP 给局域网提供一个虚拟网关备份组，BFD 把故障切换从秒级压缩到毫秒级。",
    commands: [
      { cmd: "interface Vlanif 10\nvrrp vrid 1 virtual-ip 192.168.10.254\nvrrp vrid 1 priority 120", note: "配置 VRRP 虚拟网关 IP 并调高主路由器优先级（默认 100）" },
      { cmd: "interface Vlanif 10\nvrrp vrid 1 track interface GigabitEthernet 0/0/1 reduced 30", note: "上行口断开时自动降优先级 30，让备网关顺利抢占接管" },
      { cmd: "display vrrp brief", note: "快速检查 VRRP 备份组主备状态（Master / Backup）" },
      { cmd: "bfd\nquit\nospf 1\nbfd all-interfaces enable", note: "全局开启 BFD 并联动 OSPF，实现链路中断毫秒级收敛" },
      { cmd: "display bfd session all", note: "确认 BFD 会话是否处于 Up 状态" }
    ]
  },
  {
    category: "VRRP/BFD/MPLS/排障抓包",
    title: "MPLS 与日常排障抓包",
    desc: "从底层物理连通、逐跳路径追踪到协议日志诊断，这套组合拳覆盖 80% 的现场故障定位。",
    commands: [
      { cmd: "ping -c 5 -a 192.168.10.1 192.168.20.1", note: "指定源 IP 发 5 个探测包，验证双端来回路径是否都通" },
      { cmd: "tracert -a 192.168.10.1 202.100.1.8", note: "逐跳追踪数据包经过的每台路由器，定位断在哪一跳" },
      { cmd: "display interface GigabitEthernet 0/0/0", note: "查接口收发包、CRC 错包、丢包计数及协商速率双工" },
      { cmd: "display arp all", note: "查看 ARP 缓存表，确认 IP 对应的 MAC 地址是否学正确" },
      { cmd: "display logbuffer", note: "查看设备最近的系统日志（接口 Flapping、邻居断连原因）" },
      { cmd: "mpls lsr-id 1.1.1.1\nmpls\nmpls ldp", note: "配置 LSR-ID 并全局使能 MPLS 与 LDP 标签分发协议" },
      { cmd: "display mpls lsp", note: "查看 MPLS 标签交换路径（LSP）表项与出入标签" },
      { cmd: "terminal monitor\nterminal debugging", note: "在远程终端实时接收系统告警日志与调试信息" },
      { cmd: "undo debugging all", note: "排查完立刻关闭全部 debug 开关，避免拖垮设备 CPU！" }
    ]
  },
  {
    category: "路由策略与选路控制",
    title: "IP-Prefix 前缀列表、Route-Policy 与 MQC 策略路由",
    desc: "HCIP 高频选路工具：IP-Prefix 精准匹配网段与掩码范围，Route-Policy 按 node 序号逐条 if-match / apply，末尾隐含拒绝一切未匹配路由。",
    commands: [
      { cmd: "ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24", note: "精准抓取 10.1.0.0/16 范围内且掩码长度恰好为 /24 的子网路由" },
      { cmd: "ip ip-prefix P1 index 20 deny 0.0.0.0 0 less-equal 32", note: "显式拒绝其余所有网段（等价于默认末尾隐含拒绝）" },
      { cmd: "route-policy RP1 permit node 10\nif-match ip-prefix P1\napply cost 100\napply tag 200\nroute-policy RP1 permit node 20", note: "命中 P1 的路由改开销与打 Tag 防环；空 node 20 用于放行其余未匹配路由" },
      { cmd: "ospf 1\nimport-route isis 1 route-policy RP1", note: "将 IS-IS 路由引入 OSPF 时调用 Route-Policy 过滤与打标，避免双点双向环路" },
      { cmd: "ospf 1\nfilter-policy ip-prefix P1 import", note: "仅在本地 OSPF 计算结果加进全局路由表前进行过滤（不影响向邻居泛洪 LSA）" },
      { cmd: "display ip ip-prefix\ndisplay route-policy", note: "检查前缀列表与路由策略的节点顺序、匹配计数与动作" },
      { cmd: "traffic classifier C1 operator or\nif-match acl 3000\ntraffic behavior B1\nredirect ip-nexthop 10.0.12.2\ntraffic policy P1\nclassifier C1 behavior B1", note: "MQC 策略路由三步积木：定义流分类、流行为、绑定为流策略再挂接口生效" }
    ]
  },
  {
    category: "路由策略与选路控制",
    title: "BGP 进阶选路、RR 路由反射器与 Community",
    desc: "掌控大型 BGP 骨干网的核心命令：IBGP 必改下一跳、RR 打破全互联限制、Community 团体属性配合正则灵活控制路由传播范围。",
    commands: [
      { cmd: "bgp 65001\npeer 2.2.2.2 next-hop-local", note: "ASBR 向 IBGP 邻居通告路由时把下一跳改为自己，解决下一跳不可达导致无 *> 问题" },
      { cmd: "bgp 65001\nreflector cluster-id 10\npeer 2.2.2.2 reflect-client", note: "配置 BGP 路由反射器（RR）与客户机，并指定防环簇 ID（Cluster_ID）" },
      { cmd: "bgp 65001\npeer 10.0.12.2 preferred-value 200", note: "调整华为私有首选值 PrefVal（仅本地有效、数值越大越优，选路排第 1 位）" },
      { cmd: "bgp 65001\ndefault local-preference 200", note: "调整本 AS 默认 Local_Pref（选路排第 2 位、数值越大越优，仅在 IBGP 内传递）" },
      { cmd: "route-policy COMM permit node 10\napply community no-export\nbgp 65001\npeer 2.2.2.2 advertise-community", note: "给路由打上 no-export 团体属性（禁止发往其他 AS），并开启向邻居传递团体属性" },
      { cmd: "ip as-path-filter 1 permit ^65002$\nbgp 65001\npeer 10.0.12.2 as-path-filter 1 import", note: "用正则表达式 ^65002$ 精准只放行直连 AS 65002 起源的 BGP 路由" },
      { cmd: "display bgp routing-table community\ndisplay bgp routing-table peer 10.0.12.2 advertised-routes", note: "核查携带团体属性的 BGP 路由以及实际向指定对等体通告的路由列表" }
    ]
  },
  {
    category: "MPLS VPN 与高阶交换",
    title: "MPLS L3VPN（VRF / RD / RT / VPNv4 / Sham-Link）",
    desc: "同一张运营商公网上隔离多租户私网的完整命令链：建 VRF → 配 RD 消撞号 → 配 RT 控互通 → 建 VPNv4 → OSPF 场景可选配 Sham-Link。",
    commands: [
      { cmd: "ip vpn-instance BANK_A\nipv4-family\nroute-distinguisher 100:1\nvpn-target 100:1 export-extcommunity\nvpn-target 100:1 import-extcommunity", note: "创建虚拟路由表（VRF），配置 RD 区分重名私网，配置 Export/Import RT 控制互通" },
      { cmd: "interface GigabitEthernet 0/0/1\nip binding vpn-instance BANK_A\nip address 10.1.1.254 24", note: "将连接客户 CE 的接口绑定进对应 VRF（注意：绑定会清空接口原有 IP，需后配地址）" },
      { cmd: "bgp 100\nipv4-family vpnv4\npeer 3.3.3.3 enable", note: "在 PE 路由器间使能 MP-BGP VPNv4 地址族，用于传递带 RD/RT 与私网标签的路由" },
      { cmd: "bgp 100\nipv4-family vpn-instance BANK_A\nimport-route ospf 10", note: "在 PE 的 VRF 地址族下将私网 OSPF 路由引入 BGP 并自动转换成 VPNv4 路由" },
      { cmd: "ospf 10 vpn-instance BANK_A\ndomain-id 10\narea 0\nsham-link 11.11.11.11 33.33.33.33", note: "在双 PE 之间建立 OSPF 伪链接（Sham-Link），让 1/2 类 LSA 优先走 MPLS 骨干而非低速后门链路" },
      { cmd: "display ip vpn-instance verbose\ndisplay ip routing-table vpn-instance BANK_A", note: "排查 VRF 的 RD、Export/Import RT 是否匹配以及客户独立路由表内容" },
      { cmd: "display bgp vpnv4 all routing-table\nping -vpn-instance BANK_A 10.2.1.1", note: "检查 PE 收到的全部 VPNv4 路由并指定 VRF 实例发起连通性测试" }
    ]
  },
  {
    category: "MPLS VPN 与高阶交换",
    title: "高阶二层安全（Super-VLAN / Snooping / DAI / IPSG）与 IPv6 路由",
    desc: "覆盖 HCIP-Adv 园区安全铁三角、省 IP 利器 Super-VLAN 以及 OSPFv3 / BGP4+ 双栈骨干核心命令。",
    commands: [
      { cmd: "vlan 100\naggregate-vlan\naccess-vlan 10 20\ninterface Vlanif 100\nip address 192.168.100.254 24\narp-proxy inter-sub-vlan-proxy enable", note: "配置 Super-VLAN 聚合多个 Sub-VLAN 共用同一网段与网关，开启子 VLAN 间 ARP 代理互通" },
      { cmd: "dhcp snooping enable\ninterface GigabitEthernet 0/0/24\ndhcp snooping trusted", note: "全局开启 DHCP Snooping 并只将连合法 DHCP 服务器的上行口设为信任口，防私接小路由" },
      { cmd: "interface GigabitEthernet 0/0/1\narp anti-attack check user-bind enable\nip source check user-bind enable", note: "基于 Snooping 绑定表在接入口联动开启 DAI（防 ARP 欺骗）与 IPSG（防伪造源 IP）" },
      { cmd: "ospfv3 1\nrouter-id 1.1.1.1\ninterface GigabitEthernet 0/0/0\nospfv3 1 area 0\ndisplay ospfv3 peer", note: "启动 OSPFv3（与 IP 地址解耦，必须手动配 Router-ID）并直接在接口下加入对应区域" },
      { cmd: "bgp 65001\nipv6-family unicast\npeer 2001:db8::2 enable\ndisplay bgp ipv6 routing-table", note: "在 BGP4+ 中使能 IPv6 单播地址族邻居并查看 IPv6 BGP 选路表" }
    ]
  }
];
