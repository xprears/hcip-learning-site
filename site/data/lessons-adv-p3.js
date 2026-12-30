/* ==========================================================================
 * 数通小白成长营 · HCIP-Adv Batch C (Ch05 MPLS VPN 专网 + Ch06 运维排障与深夜割接)
 * 对应课程：order 25 (hcip-mpls-vpn), order 26 (hcip-ops-cutover)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "ldp-php",
      term: "LDP 与倒数第二跳弹出（PHP）",
      aliases: ["LDP", "PHP", "倒数第二跳弹出", "Push/Swap/Pop", "LSP"],
      full: "Label Distribution Protocol & Penultimate Hop Popping（标签分发协议与倒数第二跳弹出）",
      stage: "HCIP-Adv",
      oneLiner: "LDP 让运营商骨干网路由器自动协商一条「标签隧道（LSP）」，沿途完成 Push（入口贴签）、Swap（中间换签）、Pop（出口撕签）。为了减轻出口 PE 的压力，倒数第二跳 P 路由器看到特殊标签 `3`（Implicit Null）会提前帮出口把外层公网签撕掉，这就是著名的 PHP！",
      analogy: "就像机场 VIP 通道——倒数第二个检票员（P）提前把外层登机套袋撕掉，让旅客走到终审窗口（PE）时直接露出里面的私密签证，不用 PE 连撕两层信封累得气喘吁吁！"
    },
    {
      key: "rd-vpnv4",
      term: "RD 路由区分符与 VPNv4",
      aliases: ["RD", "VPNv4", "Route Distinguisher"],
      full: "Route Distinguisher（路由区分符，8 字节唯一前缀）",
      stage: "HCIP-Adv",
      oneLiner: "工商银行和连锁超市都用了 `192.168.1.0/24`，传到运营商一台共享 PE 路由器里就撞号了！给每个客户抽屉加上全局唯一的 8 字节前缀 RD（如银行 `100:1`、超市 `200:1`），拼成 `100:1:192.168.1.0/24`（VPNv4 路由），从此全天下绝不撞号！",
      analogy: "就像两栋居民楼里都有「101 室」，快递单如果只写 101 必送错；只要在门牌前焊上「A栋-101（RD 100:1）」和「B栋-101（RD 200:1）」，两条地址瞬间唯一清楚！"
    },
    {
      key: "rt-target",
      term: "RT 路由目标（Import / Export）",
      aliases: ["RT", "VPN-Target", "Import RT", "Export RT"],
      full: "Route Target（BGP 扩展团体属性：控制 VPN 路由收发互通规则）",
      stage: "HCIP-Adv",
      oneLiner: "RD 只负责解决撞号，真正决定「哪几个分部能互访、绝不能窜到竞争对手那里」的是 RT 贴纸！发出路由时贴 `Export RT`（寄出标签），接收端只把符合自己 `Import RT`（收件清单）的路由收进对应客户抽屉里。",
      analogy: "RD 是身份证号（区分是谁），RT 则是「机密部门邮袋贴纸」——银行总部发出时贴「仅限银行系拆阅（Export 100:100）」，银行分部只认这张贴纸（Import 100:100），超市分部就算看到也绝不拆开！"
    },
    {
      key: "double-label",
      term: "MPLS VPN 双层标签转发",
      aliases: ["双层标签", "外层标签", "内层标签"],
      full: "BGP/MPLS IP VPN Two-Label Stack（外层公网 LSP 标签 + 内层私网 VPN 标签）",
      stage: "HCIP-Adv",
      oneLiner: "数据面穿越运营商核心时要套两层短标签：外层公网隧道签（LDP 发，指引怎么穿过核心 P 路由器到达对端 PE2），内层客户私网签（MP-IBGP 发，告诉 PE2 撕掉外层后该放进哪家客户的 VRF 抽屉）。核心 P 路由器完全不需要知道任何客户私网路由！",
      analogy: "就像银行跨省运钞——先装进贴着「工商银行金库号」的内层保险袋（内层签），再装进贴着「发往上海中转站」的外层顺丰大麻袋（外层签）；沿途高铁搬运工（P 路由器）只管认大麻袋往哪运，根本看不见里面是谁家的钱！"
    },
    {
      key: "sham-link",
      term: "OSPF Sham-Link 伪连接",
      aliases: ["Sham-Link", "伪连接", "OSPF MPLS VPN"],
      full: "OSPF Sham-Link（MPLS VPN 跨骨干虚拟直连逻辑链路）",
      stage: "HCIP-Adv",
      oneLiner: "当银行总分部之间既买了运营商 MPLS 专线、又偷偷拉了一根低速备份直连线且全网跑 OSPF 时，通过运营商 VPN 传过去的路由默认会降级成 3 类/5 类路由，反而被「低速备份线上的 1 类内部路由」抢走流量！在两个 PE 的 VRF 之间建一条 Sham-Link，就能把 MPLS 骨干伪装成普通 OSPF 内部链路，完美保留最优主路径选路！",
      analogy: "就像银行总部和分部之间本来有一条高速地铁（MPLS VPN），但因为跨市改了票面颜色，导航傻傻让员工走了旁边那条慢悠悠的乡间小路（后门备份线）；拉一条 Sham-Link 伪连接后，导航就能看清高速地铁才是正宗主干道！"
    },
    {
      key: "port-mirroring",
      term: "端口镜像与抓包",
      aliases: ["Port Mirroring", "端口镜像", "镜像抓包", "observe-port"],
      full: "Port Mirroring（交换机流量复制镜像抓包排障技术）",
      stage: "HCIP-Adv",
      oneLiner: "生产网断线丢包时总不能拔断网线串联电脑吧？开启交换机「端口镜像」，把业务端口上飞过的数据包实时悄悄复制一份送到接了抓包电脑（如 Wireshark）的观察口，完全不影响正常业务转发，就能当场看清报文死在哪一步。",
      analogy: "就像高速公路旁的「无干扰测速监控摄像头」——不拦停任何一辆正常行驶的货车，却能把每辆车的车牌和轨迹清清楚楚拍下来回放破案！"
    },
    {
      key: "syslog-inspection",
      term: "Syslog 日志与例行巡检",
      aliases: ["Syslog", "巡检", "光衰", "CRC错包"],
      full: "Syslog Centralized Logging & Preventive Inspection（集中日志与预防性健康巡检）",
      stage: "HCIP-Adv",
      oneLiner: "高阶工程师绝不等电话报警才干活！平时靠集中 Syslog 日志服务器收集全网告警，定期巡检核心设备的 CPU/内存、光模块收光功率（如光衰恶化预警）、接口 CRC 错包数，在业务真断网前就把快坏掉的光模块换下来。",
      analogy: "就像飞机每次起飞前的「机务例行体检」——不等发动机空中熄火才急着迫降，看到某个零件温度偏高或振动异常（光衰变差/CRC 飙升）就提前在地面换新！"
    },
    {
      key: "cutover-rollback",
      term: "生产网割接与回退预案",
      aliases: ["割接", "回退预案", "割接窗口", "基线快照"],
      full: "Production Network Cutover & Rollback Plan（零事故深夜网络变更工程规范）",
      stage: "HCIP-Adv",
      oneLiner: "给正在跑业务的医院、银行或电商核心换设备绝不是「拔了旧的插新的」！必须遵循铁血工程纪律：割接前先拍业务与路由基线快照、写好一键回退脚本与最晚回退时间红线；在深夜低峰窗口期分步实施、做完业务冒烟验证；一旦超时仍异常，绝不赌运气硬扛，果断按预案回退恢复生产！",
      analogy: "就像外科医生做心脏搭桥手术——术前拍全套 CT 基线、备好备用血袋和急救预案；如果窗口期遇到不可控大出血，立刻按预案止血保命，绝不在手术台上瞎试偏方！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-mpls-vpn",
      order: 25,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 22 分钟",
      sourceRef: "HCIP-Datacom-Adv V1.0 · 第5章 MPLS 标签交换与 BGP/MPLS IP VPN",
      title: "揭秘运营商专线魔术：MPLS 双层标签、RD/RT 消撞号与 BGP/MPLS IP VPN",
      subtitle: "同一张运营商公网上，工商银行和连锁超市都用 192.168.1.0/24 却绝对互不可见？一次吃透 HCIP 压轴大题！",
      oneGoal: "一句话目标：分清 MPLS 的 Push/Swap/Pop/PHP、记牢 RD 解决撞号与 RT 控制互通的分工，并彻底画清「控制面从右往左传 VPNv4 路由、转发面从左往右套双层标签穿过无感知 P 路由器」。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🎫 一、MPLS 标签交换：贴上短数字条码一路绿灯，PHP 替出口减负！</h2>',
        '  <p>',
        '    运营商骨干网每天承载百万条路由，如果每经过一台核心路由器都要翻厚厚的 IP 路由表查最长匹配，太耗算力了！<span class="term" data-term="mpls">MPLS（多协议标签交换）</span> 的思路极简：在包裹刚进入骨干网入口（Ingress PE）时贴上一张简短的 4 字节数字标签；核心 P 路由器只扫一眼短标签号极速换签转发！',
        '  </p>',
        '  <p>',
        '    这些数字标签是由 <strong><span class="term" data-term="ldp-php">LDP 协议</span></strong> 自动协商建好通道（LSP）的，沿途只有三个动作：<strong>Push</strong>（入口贴签）→ <strong>Swap</strong>（中间换签）→ <strong>Pop</strong>（出口撕签）。还有个聪明优化叫 <strong><span class="term" data-term="ldp-php">PHP（倒数第二跳弹出）</span></strong>：出口 PE 会分配一个特殊标签 <code>3（Implicit Null）</code> 给倒数第二跳 P，让 P 路由器提前帮它撕掉外层标签，省得 PE 连撕两遍！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🗄️ 二、两家银行都用 192.168.1.0/24？VRF + RD + RT 三板斧！</h2>',
        '  <p>',
        '    当运营商想在同一张物理公网上给「银行 A」和「超市 B」同时拉全国分支专线时，马上撞上大难题：<strong>两家客户内部都用了 <code>192.168.1.0/24</code>！</strong> 运营商 PE 路由器靠下面三个神器彻底破局：',
        '  </p>',
        '  <p>',
        '    • <strong>VRF（虚拟路由转发表）：</strong>先把一台物理 PE 路由器切出两格独立的「保密抽屉」——<code>VRF-Bank</code> 和 <code>VRF-Retail</code>，彼此绝对隔离。<br/>',
        '    • <strong><span class="term" data-term="rd-vpnv4">RD（路由区分符）</span>：</strong>只管<strong>解决撞号</strong>！把银行的路由前缀加上 <code>100:1</code>、超市加上 <code>200:1</code>，变成全局唯一的 <code>VPNv4</code> 路由：<code>100:1:192.168.1.0/24</code> vs <code>200:1:192.168.1.0/24</code>。<br/>',
        '    • <strong><span class="term" data-term="rt-target">RT（路由目标 Export / Import）</span>：</strong>只管<strong>谁能看谁</strong>！银行 PE 发出路由时贴上 <code>Export RT 100:100</code>，对端只有配了 <code>Import RT 100:100</code> 的银行抽屉才会接收；超市抽屉配的是 <code>200:200</code>，一条也不会串门！',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>核心角色/字段</th>',
        '        <th>生活里的身份</th>',
        '        <th>究竟解决什么问题</th>',
        '        <th>如果配错会怎样</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><strong>VRF</strong></td>',
        '        <td>带锁的独立客户抽屉</td>',
        '        <td>在一台 PE 上隔离不同客户路由表</td>',
        '        <td>两家客户私网直接混在一起</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="rd-vpnv4">RD</span></td>',
        '        <td>身份证前缀（A栋 / B栋）</td>',
        '        <td>消除 <code>192.168.1.0/24</code> 撞号</td>',
        '        <td>VPNv4 冲突，对端分不清是谁</td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="rt-target">RT</span></td>',
        '        <td>邮袋收发贴纸（仅限银行）</td>',
        '        <td>控制哪几个站点能互相学习路由</td>',
        '        <td>配错 Import RT 会导致跨客户泄露或断通</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📦 三、控制面 vs 转发面双层标签 + OSPF Sham-Link 防绕远</h2>',
        '  <p>',
        '    把整套压轴大戏串成最清晰的两条相反方向：',
        '  </p>',
        '  <p>',
        '    • <strong>控制面（路由怎么传，从右往左）：</strong>对端 <code>CE2 → PE2</code> 学到银行私网路由，贴上 RD + Export RT + <strong>内层私网标签（如 1050）</strong>，通过 <strong>MP-IBGP</strong> 专车直接送给 <code>PE1</code>——注意<strong>中间的核心 P 路由器压根不收任何客户私网路由！</strong><br/>',
        '    • <strong>转发面（数据包怎么飞，从左往右）：</strong>数据包到达 <code>PE1</code> 后套上 <strong><span class="term" data-term="double-label">双层标签</span></strong>——<code>[外层公网 LDP 签 1024 | 内层 VPN 签 1050]</code>。P 路由器只看外层公网签高速转发（并在 PHP 提前撕掉外层）；<code>PE2</code> 只需撕掉内层 <code>1050</code> 就精准送进银行分部 <code>CE2</code>！',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚚 黄金口诀：一袋套一袋，P 路由器全程「闭眼盲运」</div>',
        '    <p>内层银行保险袋（私网 VPN 标签）只有两头的 <strong>PE1 和 PE2</strong> 才懂怎么贴和撕；中间高速干线上的 <strong>P 路由器</strong>只认外层顺丰大麻袋（LDP 公网标签），哪怕运营商有 10 万家企业客户，P 路由器的内存也稳如泰山！另外，当客户还拉了低速 <span class="term" data-term="ospf">OSPF</span> 备份线时，记得在 PE 间建一条 <strong><span class="term" data-term="sham-link">Sham-Link 伪连接</span></strong>，防止流量傻傻走低速后门线！</p>',
        '  </div>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>运营商专网靠 <strong>VRF 隔抽屉 + <span class="term" data-term="rd-vpnv4">RD</span> 消撞号 + <span class="term" data-term="rt-target">RT</span> 管互通</strong>；记住<strong>控制面 MP-IBGP 从右往左分内层签，转发面从左往右套<span class="term" data-term="double-label">「外公内私」双层标签</span></strong>（<span class="term" data-term="ldp-php">PHP</span> 在倒数第二跳提前弹出外层，P 路由器零客户路由）！',
        '  </div>',
        '</div>',
        '<div class="story-block">',
        '  <h2>🛠️ 四、官方 V1.0 必补考点：静态 LSP 配置（<code>static-lsp</code>，手工铺设标签隧道）</h2>',
        '  <p>',
        '    在理解 LDP 动态发标签之前，官方教材还会考最基础的<strong>静态 LSP（Static Label Switched Path）</strong>——它不需要跑 LDP 协议，而是由管理员在沿途每台设备上按「入节点 Ingress → 中转节点 Transit → 出节点 Egress」三段手工指定标签号，牢记铁律：<strong>上游设备的出标签（<code>out-label</code>）必须严格等于下游设备的入标签（<code>in-label</code>）</strong>，否则数据包一进站就因对不上标签被直接丢弃！',
        '  </p>',
        '  <p>',
        '    常见命令三步：入节点 <code>static-lsp ingress R1toR3 destination 10.0.3.3 32 nexthop 10.0.12.2 out-label 200</code> → 中转节点 <code>static-lsp transit R1toR3 incoming-interface GE0/0/1 in-label 200 nexthop 10.0.23.3 out-label 300</code> → 出节点 <code>static-lsp egress R1toR3 incoming-interface GE0/0/1 in-label 300</code>。',
        '  </p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-mpls-vpn-double-label",
      vizIntro: "切换下方四个视角，从 MPLS 的 Push/Swap/Pop/PHP 一路透视到 VRF+RD 消撞号、控制面 MP-IBGP (RT 贴纸) 与转发面「外公内私」双层标签穿越！",
      labId: "lab-mpls-rd-rt-vpn",
      labIntro: "给运营商 PE 路由器配置「银行 A」与「超市 B」两条绝对隔离的专网：消掉 192.168.1.0/24 撞号、严防 RT 误配造成银行数据泄给超市，并开启 Sham-Link 发射双层标签测试包！",
      quizzes: [
        {
          q: "1. 在 BGP/MPLS IP VPN 架构里，银行 A 和连锁超市 B 都使用了 `192.168.1.0/24`。关于 `RD` 和 `RT` 各自的分工，最准确的说法是？",
          options: [
            "`RD` 只负责控制哪两个站点互访；`RT` 负责把 IPv4 变成 IPv6",
            "`RD` 加在私网前缀前组成唯一 `VPNv4` 解决地址撞号；`RT`（Export/Import）决定 VPN 路由的收发与站点互通隔离策略",
            "只要配了 `RD`，`RT` 就完全不需要配了",
            "`RD` 和 `RT` 都必须配在客户自己的办公电脑上"
          ],
          answer: 1,
          explain: "牢记黄金区分：RD 管唯一（防撞号），RT 管互通（谁能收谁的路由）！两者缺一不可，且都配在运营商 PE 路由器的 VRF 上。"
        },
        {
          q: "2. 某数据包从总部 `CE1` 经 `PE1 → P → PE2` 发往银行分部 `CE2`。当它刚被 `PE1` 发往核心 `P` 路由器时，上面贴的双层标签含义分别是？",
          options: [
            "外层是 MP-IBGP 发的私网标签，内层是 LDP 发的公网标签",
            "外层是 LDP 分配的公网隧道标签（指引穿过 P 到达 PE2），内层是 MP-IBGP 分配的私网 VPN 标签（指引 PE2 放进对应 VRF）",
            "两层标签一模一样，只是为了防止刮花",
            "核心 P 路由器必须保存所有客户私网路由才能看懂外层标签"
          ],
          answer: 1,
          explain: "永远是「外公内私」：外层靠 LDP 公网隧道签让 P 路由器盲运直达 PE2（P 不知任何客户路由！），内层靠 MP-IBGP 私网签让 PE2 精准交付到对应客户 VRF。"
        },
        {
          q: "3. MPLS 中的 `PHP（倒数第二跳弹出）` 机制通常把哪个特殊标签值分配给倒数第二跳 P 路由器，目的是什么？",
          options: [
            "标签值 `3`（Implicit Null），让倒数第二跳提前弹出外层公网标签，减轻出口 PE 连拆两次标签的负担",
            "标签值 `0`，让数据包原地销毁",
            "标签值 `9999`，让数据包再绕全网跑一圈",
            "把所有客户的私网数据明文打印在控制台"
          ],
          answer: 0,
          explain: "`PHP` 通过特殊标签值 `3`（隐式空标签）通知倒数第二跳 P 提前弹掉外层公网标签，这样出口 PE 只需查一次内层私网签即可交付！"
        },
        {
          q: "4. 客户总分部既买了运营商 MPLS VPN 专线，又有一条低速 OSPF 后门备份线，结果业务竟然跑进了低速后门线。最对症的高阶特性是？",
          options: [
            "在两个 PE 的客户 VRF 之间建立 OSPF `Sham-Link` 伪连接，让 MPLS 骨干在选路眼中保持为正宗 OSPF 内部链路",
            "直接把客户的 OSPF 密码删掉",
            "把两家不同客户的 RT 配成一模一样",
            "关闭运营商全网所有 LDP 协议"
          ],
          answer: 0,
          explain: "通过 VPN 跨骨干传过去的 OSPF 路由默认变成 3/5 类路由，优先级不如后门备份线上的 1 类域内路由；建一条 `Sham-Link` 就能让 OSPF 正确优选高速 MPLS 主干！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcip-ops-cutover",
      order: 26,
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom-Adv V1.0 · 第6章 网络日常运维、结构化排障与生产网割接",
      title: "资深数通工程师的真功夫：巡检抓包、结构化排障与零事故深夜生产网割接",
      subtitle: "从「考证做题家」跨入「生产网定海神针」：把隐患扼杀在断网前，把凌晨 2 点的换核心手术做到零事故！",
      oneGoal: "一句话目标：掌握预防性巡检与端口镜像抓包思路，遇故障严格走「六步结构化排障闭环」，并牢记生产网割接「基线快照 → 窗口实施 → 冒烟验证 → 超时果断回退」的铁血纪律。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🔎 一、最高段位的运维是「防患于未然」：例行巡检 + Syslog + 端口镜像</h2>',
        '  <p>',
        '    真正厉害的资深工程师，手机从来不是半夜狂响的那一个！因为他们平时就靠 <strong><span class="term" data-term="syslog-inspection">例行巡检与 Syslog 日志</span></strong> 把故障掐死在摇篮里：',
        '  </p>',
        '  <p>',
        '    • <strong>四大必查健康指标：</strong>CPU/内存利用率、电源风扇温度、<strong>光模块收光功率</strong>（比如正常 <code>-12 ~ -20 dBm</code>，掉到 <code>-30 dBm</code> 说明光纤快折断或灰尘积厚了！）、接口 <strong>CRC 错包</strong>。<br/>',
        '    • <strong><span class="term" data-term="port-mirroring">端口镜像与抓包</span>：</strong>当某台服务器偶发丢包却查不出原因时，绝不拔网线打断业务！开启交换机端口镜像把报文悄悄复制一份到抓包电脑，打开 Wireshark 当场破案。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 二、结构化排障六步法：几十台设备出事也绝不抓瞎！</h2>',
        '  <p>',
        '    面对复杂生产故障，新手第一反应是「重启动试试」，老手则是稳如老狗地走完<strong>六步科学闭环</strong>：',
        '  </p>',
        '  <p>',
        '    <strong>1. 报告故障</strong>（明确影响谁、何时开始）→ <strong>2. 收集信息</strong>（看日志、查光衰、对比变更记录）→ <strong>3. 列可能原因</strong> → <strong>4. 逐一验证排错</strong>（一次只改一个变量！）→ <strong>5. 业务验证恢复</strong> → <strong>6. 复盘归档文档</strong>。',
        '  </p>',
        '  <p>',
        '    排查时灵活组合三大战术：<strong>自底向上法</strong>（物理层灯/光衰 → 链路 → IP → 路由 → 应用）、<strong>分治折半法</strong>（从长链路正中间砍一刀，秒缩一半范围）、<strong>对比配置法</strong>（拿正常的同型号分支和故障分支 diff 一眼揪出漏敲的一行命令）。',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌙 三、凌晨 1 点给医院换核心：<span class="term" data-term="cutover-rollback">生产网割接与回退红线</span></h2>',
        '  <p>',
        '    什么是 HCIP-Adv 考试占比最高（24% 运维排障割接）的真本事？就是<strong>在正在跑业务的医院、银行或电商核心网上做「换心脏手术（割接）」还能零事故！</strong> 必须死守四阶段铁律：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr>',
        '        <th>割接阶段</th>',
        '        <th>核心必做动作</th>',
        '        <th>违反铁律的灾难后果</th>',
        '      </tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><strong>① 准备与基线快照</strong></td>',
        '        <td>写《割接方案》、备份配置、采集<strong>基线快照</strong>（路由表/OSPF 邻居/BGP 状态）、备好<strong>一键回退脚本</strong></td>',
        '        <td>割接完不知道原来到底有几条路由，出事根本退不回去！</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>② 窗口期分步实施</strong></td>',
        '        <td>选深夜低峰窗口（如 <code>01:00~03:00</code>），明确双人复核操作</td>',
        '        <td>白天高峰期切光纤直接上热搜挨罚</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>③ 业务冒烟验证</strong></td>',
        '        <td>对比基线快照 + 业务团队实测挂号/支付/数据库</td>',
        '        <td>光看 ping 通就宣布收工，天亮医院门诊全瘫</td>',
        '      </tr>',
        '      <tr>',
        '        <td><strong>④ 回退红线决断</strong></td>',
        '        <td>提前定死最晚回退点（如 <code>02:30</code>）；超时仍未恢复<strong>立刻果断回退！</strong></td>',
        '        <td>恋战硬扛赌运气到天亮，酿成重大生产事故！</td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏆 写给通关全站 26 课的你</div>',
        '    <p>从第 1 课「一根网线插上为什么能上网」，走到第 26 课「凌晨 2 点零事故割接银行核心」，你已经完整走完华为 <strong>HCIA V2.0 → HCIP Core V1.0 → HCIP Adv V1.0</strong> 的全景认知路线！记住：技术命令会迭代，但<strong>分层思维、基线意识与敬畏生产网的回退纪律</strong>，会伴随你成为顶尖网络工程师。</p>',
        '  </div>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>日常靠 <strong><span class="term" data-term="syslog-inspection">Syslog/光衰巡检</span> + <span class="term" data-term="port-mirroring">端口镜像抓包</span></strong> 早发现隐患；出事走<strong>六步结构化排障</strong>（一次只改一个变量）；深夜割接死守<strong>「拍基线快照 + 备回退脚本 + 业务冒烟 + 到红线果断回退」</strong>！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-cutover-rollback",
      vizIntro: "切换下方四个视角，完整预览资深工程师的日常巡检仪表盘、六步结构化排障闭环、深夜割接四阶段时间轴，以及「回退红线」决断图！",
      labId: "lab-troubleshoot-cutover",
      labIntro: "深夜 01:00 医院核心交换机割接实战模拟！做好基线快照、用结构化方法定位丢包异常，并在 02:32 越过回退红线时做出最专业、最负责的工程决策！",
      quizzes: [
        {
          q: "1. 某核心交换机业务端口偶发应用卡顿丢包，你想在不中断正常业务流量的前提下抓取真实报文用 Wireshark 分析，最标准的手段是？",
          options: [
            "半夜偷偷拔掉主光纤把笔记本串接在中间",
            "在交换机上配置 `端口镜像（Port Mirroring）`，把业务口流量无干扰复制一份送到抓包观察口",
            "把交换机恢复出厂设置",
            "连续重启所有员工电脑"
          ],
          answer: 1,
          explain: "`端口镜像` 通过硬件把业务口飞过的数据包悄悄复制一份送到观察口，对生产网零干扰，是定位偶发疑难杂症的利器！"
        },
        {
          q: "2. 下面哪种做法符合专业资深工程师的结构化故障排除纪律？",
          options: [
            "一接到报修同时改 OSPF、VLAN 和 ACL 五个地方，碰运气看能不能通",
            "遵循「报告 → 收集信息 → 列可能原因 → 逐一单变量验证 → 验证恢复 → 复盘归档」，结合自底向上、分治折半或对比配置法",
            "先什么日志都不看，直接把核心交换机断电重启三次",
            "修好了立马回家睡觉，不记录任何根因和变更文档"
          ],
          answer: 1,
          explain: "排障大忌是「同时乱改多个变量」！哪怕误打误撞通了也不知道真根因。结构化六步闭环 + 单变量验证才是专业工程规范。"
        },
        {
          q: "3. 医院核心网割接窗口定为 `01:00 ~ 03:00`，提前约定最晚回退红线为 `02:30`。现在已经 `02:32`，住院部挂号数据库仍未恢复正常，且暂未找到确定根因。总指挥最正确的决策是？",
          options: [
            "赌一把运气，继续熬夜瞎试各种命令直到早上 8 点门诊开诊",
            "果断叫停并立即执行提前备好的一键回退预案，先恢复医院旧业务；留待白天分析日志复盘后再择期割接",
            "悄悄关机装作今晚没来过",
            "让医院所有医生改用微信群人工开药"
          ],
          answer: 1,
          explain: "对生产网最高的敬畏就是严守回退红线！超过预定时间仍无法确证恢复时，必须立刻回退保护清晨业务开诊，绝不恋战硬扛。"
        },
        {
          q: "4. 在正式实施生产网割接之前，最不可或缺的两项准备工作是？",
          options: [
            "把旧设备的配置彻底清空并把备用光纤剪断",
            "提前采集网络基线快照（路由表、邻居状态、光衰等）并准备好经过验证的配置备份与一键回退脚本",
            "选在周一上午 10 点全公司最忙的时候动手",
            "提前删掉所有 Syslog 历史日志"
          ],
          answer: 1,
          explain: "没有「基线快照」就没有验收对比标准，没有「备份与回退脚本」就等于在高空走钢丝不系安全绳！这两项是所有零事故割接的命脉。"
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
