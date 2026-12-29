/* 数通小白成长营 — HCIP-Datacom Core V1.0 Batch B (防火墙安全区域、状态检测、VPN 与 VRF) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "fw-zone",
      term: "防火墙安全区域（Zone）",
      aliases: ["Zone", "Trust", "Untrust", "DMZ", "Local"],
      full: "Firewall Security Zone（华为防火墙安全区域）",
      stage: "HCIP-Core",
      oneLiner: "华为防火墙把所有接口按“可信程度”划分为四大经典区域并打分：`Local`（防火墙自己，100 分）＞ `Trust`（内网办公区，85 分）＞ `DMZ`（对外公开服务器缓冲区，50 分）＞ `Untrust`（危险的互联网，5 分）；流量跨区域流动必须先过安全策略安检。",
      analogy: "就像机场航站楼分级安检区：指挥塔控制室是最高级的 `Local`（100 分），内部办公区是 `Trust`（85 分），接待外部旅客的候机大厅是 `DMZ`（50 分），门外马路则是鱼龙混杂的 `Untrust`（5 分）。"
    },
    {
      key: "stateful-inspection",
      term: "状态检测与会话表",
      aliases: ["状态检测", "会话表", "Session Table", "首包机制"],
      full: "Stateful Packet Inspection & Session Table（状态检测与会话表机制）",
      stage: "HCIP-Core",
      oneLiner: "防火墙比普通路由器 ACL 聪明一百倍的核心秘籍：它只对每条连接的「第一个包（首包）」严格查安全策略；一旦放行就立刻在内存《会话表》登记造册，后续同方向包与外网回程包直接查会话表秒放行，同时把外网偷袭的“无记录野包”全部挡在门外！",
      analogy: "ACL 像失忆门卫，你每次进出都得重新掏介绍信（还得单独给回程放行）；状态检测防火墙则像拿登记本的智慧前台——员工主动出门办事记一笔（建会话），办事回来前台核对登记本秒开闸，外面陌生人没登记想溜进来一律拦下！"
    },
    {
      key: "cpcar",
      term: "CPCAR 控制平面防攻击",
      aliases: ["CPCAR", "防攻击", "控制平面限速"],
      full: "Control Plane Committed Access Rate（上送 CPU 报文限速保护）",
      stage: "HCIP-Core",
      oneLiner: "路由器/交换机的转发芯片跑得飞快，但大脑 CPU 很娇贵！`CPCAR` 给上送 CPU 处理的各类协议报文（如 ARP、OSPF、ICMP、SSH）分别设好限速闸门，防止黑客发垃圾洪水包把设备 CPU 打到 100% 瘫痪断网。",
      analogy: "就像银行VIP大楼给进出电梯设的限流闸机——哪怕门外突然涌来一万个发传单的人（垃圾攻击包），每秒也只放少量上楼，确保大厅里的行长（CPU）依然能冷静处理正常业务指令！"
    },
    {
      key: "gre-vpn",
      term: "GRE 隧道封装",
      aliases: ["GRE", "通用路由封装", "GRE隧道"],
      full: "Generic Routing Encapsulation（通用路由封装协议）",
      stage: "HCIP-Core",
      oneLiner: "把任意协议的数据包（比如组播、IPv6 或 OSPF 动态路由报文）再套一层新公网 IP 信封，跨公共互联网直通总部和分支的「虚拟点对点专线」；优点是啥都能装，缺点是默认<strong>纯明文不加密</strong>！",
      analogy: "GRE 就像一个透明塑料防水袋——不管里面装的是普通信件还是公司内部文件（组播/OSPF），都能稳稳跨过公网大海运到对岸；但因为袋子是透明的，路人随时能偷看，所以机密业务常把 GRE 塞进 IPsec 里（`GRE over IPsec`）！"
    },
    {
      key: "ipsec-vpn",
      term: "IPsec VPN 加密隧道",
      aliases: ["IPsec", "ESP", "AH", "IKE", "GRE over IPsec"],
      full: "Internet Protocol Security VPN（IP 安全协议加密虚拟专网）",
      stage: "HCIP-Core",
      oneLiner: "在公共互联网上挖出一条防窃听、防篡改、防冒充的「高强度加密地下通道」：靠 `IKE` 自动对暗号换钥匙，再靠 `ESP`（加密+防篡改+认证）或 `AH`（仅防篡改不加密）保护分支到总部的机密业务数据。",
      analogy: "如果 GRE 是透明塑料袋，IPsec 的 `ESP` 就是配了指纹密码锁的重型防弹运钞车！哪怕货车开在人人可见的互联网高速公路上，也没有外人能偷看或调包里面的财务报表；企业实战最爱强强联手用 `GRE over IPsec`（既能跑 OSPF 又能全加密）。"
    },
    {
      key: "vrf",
      term: "VRF 虚拟路由转发实例",
      aliases: ["VRF", "VPN Instance", "多租户隔离", "虚拟路由表"],
      full: "Virtual Routing and Forwarding（虚拟路由转发 / VPN 实例）",
      stage: "HCIP-Core",
      oneLiner: "把一台物理路由器从软件上“一分为多”，切出多张完全互不可见的独立虚拟路由表（如办公网 VRF-OA、生产网 VRF-PROD）；不同 VRF 里的接口甚至可以重复使用一模一样的 `192.168.1.0/24` 网段而绝不串门！",
      analogy: "就像把一栋物理写字楼隔成两套完全独立、连电梯都不相通的保险库：A 公司（VRF-OA）和 B 公司（VRF-PROD）各拿一本自己的通讯录，哪怕两家都把前台叫“888 号分机”，电话也绝对不会打串！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-security-vpn",
      order: 18,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 20 分钟",
      sourceRef: "HCIP-Datacom-Core Technology V1.0 · 第9章 网络安全、华为防火墙、VPN 与 VRF（分值 9%）",
      title: "企业边界的钢铁长城 —— 防火墙安全域、状态检测、IPsec VPN 与 VRF 多租户隔离",
      subtitle: "升级边界防守思路：看懂防火墙怎么靠会话表防偷袭、用 GRE over IPsec 加密跨城专线，把一台路由器切成多张隔离表",
      oneGoal: "一句话目标：记住华为防火墙四大安全域优先级与状态检测首包机制，分清 GRE 与 IPsec 的分工，并理解 VRF 如何隔离多套路由表。",
      learnHtml: `
        <div class="story-block">
          <h2>🏰 一、华为防火墙安全区域（Zone）：比路由器 ACL 更严的边界安检</h2>
          <p>
            前面我们学过用路由器的 <span class="term" data-term="acl">ACL</span> 过滤流量，但它有个致命短板——<strong>ACL 没有“记忆”！</strong>假设你允许内网员工访问外网网页，但外网回包想进来时，如果你没在入方向专门放开回包规则，网页打不开；一旦你放开入方向，黑客又能借着同样的规则主动往里偷袭！
          </p>
          <p>
            于是企业边界请出了专业选手——<strong>华为下一代防火墙（NGFW）</strong>！它首先把所有网口按信任高低放进四大 <span class="term" data-term="fw-zone">防火墙安全区域（Zone）</span>，并且天生自带 <span class="term" data-term="stateful-inspection">状态检测与会话表</span>：<strong>员工主动出门的第一个包（首包）查完策略放行后立刻登记进《会话表》，外网回包对上暗号秒放行，而外部黑客没经邀请的主动偷袭一律当场丢弃！</strong>
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>安全区域（Zone）</th>
                <th>默认安全优先级</th>
                <th>一般接什么设备</th>
                <th>生活类比</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Local</strong></td>
                <td><code>100</code>（最高）</td>
                <td>防火墙设备本身（如 SSH/Ping 防火墙自己）</td>
                <td>航站楼总控指挥塔</td>
              </tr>
              <tr>
                <td><strong>Trust</strong></td>
                <td><code>85</code>（高）</td>
                <td>公司内部办公电脑、财务核心内网</td>
                <td>持员工证的内部办公区</td>
              </tr>
              <tr>
                <td><strong>DMZ</strong></td>
                <td><code>50</code>（中）</td>
                <td>需要对外公开访问的官网 Web / 邮件服务器</td>
                <td>面向客户接待的候机大厅</td>
              </tr>
              <tr>
                <td><strong>Untrust</strong></td>
                <td><code>5</code>（最低）</td>
                <td>连接运营商的公共互联网</td>
                <td>鱼龙混杂的外部大马路</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">💡 防火墙默认动作铁律：新版本安全域之间默认全拒绝！</div>
            <p>别被“优先级高低”误导——在华为现代防火墙（USG 系列）里，无论是 <code>Trust → Untrust</code> 还是 <code>Untrust → Trust</code>，<strong>默认安全策略（default action）都是 <code>deny</code>（全拦）</strong>！必须由管理员明确写出安全策略（如“允许 Trust 到 Untrust 的 HTTP/HTTPS”），首包才能建起会话表放行！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🛡️ 二、别让黑客把路由器大脑打瘫：设备自身安全加固与 CPCAR</h2>
          <p>
            很多新手以为“保护好了内网电脑就行”，却忘了<strong>路由器、交换机自己也是最容易被攻击的靶子！</strong>比如黑客向路由器狂发几万个伪造 OSPF Hello 包或 Ping 洪水包，就能把设备的 CPU 打满到 100%，导致全网邻居断连、整栋楼瞬间断网。
          </p>
          <p>
            企业网必备三招“护身术”：<br/>
            1. <strong><span class="term" data-term="cpcar">CPCAR 控制平面防攻击</span>：</strong>给每一类需要上送 CPU 的协议报文设置流量上限，哪怕外网狂刷垃圾包，CPU 依然稳如泰山。<br/>
            2. <strong>路由协议加密认证：</strong>在 <span class="term" data-term="ospf">OSPF</span> / BGP 接口上开启 MD5/SHA256 密码认证，防止黑客接台伪造路由器篡改全网指路账本。<br/>
            3. <strong>管理平面收口：</strong>只允许运维网段通过加密 SSH 登录管理口，关掉一切无用服务（Telnet / HTTP / FTP）。
          </p>
        </div>

        <div class="story-block">
          <h2>🔐 三、GRE vs IPsec VPN：跨公网拉一条“又安全又全能”的加密地道</h2>
          <p>
            北京总部和上海分公司之间，租一条运营商物理专线太贵，走普通宽带公网又怕机密财务数据被半路偷窥！解决方案就是搭一条跨越互联网的 <strong>VPN（虚拟专用网络）</strong>——把两种经典技术一比较你就秒懂：
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>VPN 技术</th>
                <th>能不能跑组播/OSPF？</th>
                <th>是否加密防窃听？</th>
                <th>典型实战用法</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="term" data-term="gre-vpn">GRE 隧道</span></td>
                <td>✅ 能（啥协议都能装）</td>
                <td>❌ <strong>默认纯明文</strong></td>
                <td>仅在可信内网做协议穿透，极少裸跑公网</td>
              </tr>
              <tr>
                <td><span class="term" data-term="ipsec-vpn">IPsec (ESP)</span></td>
                <td>❌ 默认不支持组播</td>
                <td>✅ <strong>高强度加密 + 防篡改</strong></td>
                <td>总部↔分支常规点对点加密通信</td>
              </tr>
              <tr>
                <td><strong>GRE over IPsec</strong></td>
                <td>✅ <strong>全能！能跑 OSPF</strong></td>
                <td>✅ <strong>全程加密装甲！</strong></td>
                <td><strong>企业黄金组合：</strong>先装进 GRE 袋，再塞进 IPsec 运钞车！</td>
              </tr>
            </tbody>
          </table>
          <p>记住 IPsec 里的两个护卫名字：<strong><code>AH</code></strong>（只验证身份防篡改、不加密，且不兼容 NAT）；<strong><code>ESP</code></strong>（既加密数据又防篡改，实战 99% 都用它！）。</p>
        </div>

        <div class="story-block">
          <h2>🏢 四、VRF 虚拟路由转发：把一台路由器切成互不可见的“平行宇宙”</h2>
          <p>
            想象园区机房同时跑着<strong>办公网（OA）</strong>和<strong>工厂生产网（PROD）</strong>两套敏感业务，预算只够买 1 台高端核心路由器，又要求两套网<strong>路由表彻底物理级隔离、哪怕两套网都用了 <code>192.168.10.0/24</code> 也不准撞号串门！</strong>
          </p>
          <p>
            只需在路由器上创建两个 <span class="term" data-term="vrf">VRF 虚拟路由转发实例</span>（华为命令行叫 <code>ip vpn-instance OA</code> 和 <code>ip vpn-instance PROD</code>），把对应接口分别绑进去！从此这台设备脑子里就拥有了两本完全独立、互不搭理的 <span class="term" data-term="routing-table">路由表</span>——这同时也是后面 HCIP-Adv 阶段 <span class="term" data-term="mpls">MPLS VPN</span> 的核心地基！
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>华为防火墙靠 <strong>Zone（100/85/50/5）+ 首包建会话表</strong>精准防偷袭；保护设备大脑靠 <strong>CPCAR + 协议认证</strong>；跨公网既想跑 OSPF 又想强加密必用 <strong>GRE over IPsec (ESP)</strong>；一台路由器切多张隔离路由表用 <span class="term" data-term="vrf">VRF</span>！
          </div>
        </div>
      `,
      vizId: "viz-fw-zone-ipsec",
      vizIntro: "切换 5 步动态图解：亲眼对比员工主动上网怎么首包建会话表放行回包、黑客偷袭为什么秒拒、GRE over IPsec 怎么双重打包，以及 VRF 怎么隔离两套撞号私网！",
      labId: "lab-fw-zone-vrf-vpn",
      labIntro: "给总部边界网关完成 3 项企业级加固：写好防火墙安全策略、把明文 GRE 升级为 GRE over IPsec (ESP)，并开启 VRF 把办公网与生产网彻底隔离！",
      quizzes: [
        {
          q: "1. 某公司部署华为防火墙后，允许内网 `Trust` 区的员工访问公网 `Untrust` 区的网站。当网站的回程网页包抵达防火墙时，为什么不需要再单独写一条 `Untrust → Trust` 的放行策略？",
          options: [
            "因为防火墙默认放行 `Untrust → Trust` 的所有流量",
            "因为防火墙采用「状态检测与会话表」机制，员工首包出站时已创建会话记录，回程包命中会话表直接放行",
            "因为 `Untrust` 的安全优先级高于 `Trust`",
            "因为网页回包走的是 `VRF` 隔离隧道"
          ],
          answer: 1,
          explain: "状态检测防火墙只对连接的「首包」检查安全策略，放行后自动生成动态会话表；后续回程包直接命中会话表放行，而黑客发起的“无会话野包”仍会被死死拦在门外。"
        },
        {
          q: "2. 华为防火墙四大经典安全区域的默认优先级从高到低排列，完全正确的一项是？",
          options: [
            "`Trust (100) > Local (85) > DMZ (50) > Untrust (5)`",
            "`Local (100) > Trust (85) > DMZ (50) > Untrust (5)`",
            "`DMZ (100) > Trust (85) > Untrust (50) > Local (5)`",
            "`Untrust (100) > DMZ (85) > Trust (50) > Local (5)`"
          ],
          answer: 1,
          explain: "设备本身 `Local` 最高（100），内部可信网 `Trust`（85），对外服务器缓冲区 `DMZ`（50），外部互联网 `Untrust` 最低（5）。"
        },
        {
          q: "3. 北京总部和上海分公司想通过普通公网建立 VPN 隧道，要求既能**在隧道里动态跑 OSPF 组播路由**，又必须**对财务数据进行高强度加密防窃听**。最标准的方案是？",
          options: [
            "只配普通 `GRE` 隧道",
            "只配 `IPsec AH` 模式",
            "采用 `GRE over IPsec (ESP)` 组合（先用 GRE 封装支持 OSPF，再用 IPsec ESP 全程加密）",
            "在出口路由器关闭 `NAT` 和防火墙"
          ],
          answer: 2,
          explain: "GRE 能透传 OSPF 组播但不加密；IPsec 的 `ESP` 提供强加密与防篡改但默认不支持组播。两者结合成 `GRE over IPsec (ESP)` 兼顾动态路由与高强度加密！"
        },
        {
          q: "4. 一台核心路由器需要同时承载「办公网 OA」和「生产网 PROD」，两者都恰好使用了 `192.168.10.0/24` 网段且严禁相互访问。在不增加物理路由器的前提下，应该使用什么技术？",
          options: [
            "开启 `VRF（VPN Instance）` 把两个网段的接口分别绑入独立虚拟路由表",
            "把两根网线插在同一个 `Access VLAN`",
            "在路由器上开启 `Telnet`",
            "配置一条 `0.0.0.0/0` 默认路由"
          ],
          answer: 0,
          explain: "VRF 为每个租户/业务维护一张完全独立的虚拟路由表与转发表，不仅严格隔离流量，还允许不同 VRF 使用完全重叠的私网 IP 网段而不冲突。"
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
