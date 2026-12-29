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
      { cmd: "tracert -a 192.168.10.1 202.100.1.8", note: "逐跳追踪数据包经过的每台路由器，定位断在那一跳" },
      { cmd: "display interface GigabitEthernet 0/0/0", note: "查接口收发包、CRC 错包、丢包计数及协商速率双工" },
      { cmd: "display arp all", note: "查看 ARP 缓存表，确认 IP 对应的 MAC 地址是否学正确" },
      { cmd: "display logbuffer", note: "查看设备最近的系统日志（接口 Flapping、邻居断连原因）" },
      { cmd: "mpls lsr-id 1.1.1.1\nmpls\nmpls ldp", note: "配置 LSR-ID 并全局使能 MPLS 与 LDP 标签分发协议" },
      { cmd: "display mpls lsp", note: "查看 MPLS 标签交换路径（LSP）表项与出入标签" },
      { cmd: "terminal monitor\nterminal debugging", note: "在远程终端实时接收系统告警日志与调试信息" },
      { cmd: "undo debugging all", note: "排查完立刻关闭全部 debug 开关，避免拖垮设备 CPU！" }
    ]
  }
];
