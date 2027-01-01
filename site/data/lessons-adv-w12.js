/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 5/6 章（WP-12）零基础保姆微课
 * 对应课程：A5-1~A5-4 (order 25.1~25.4), A6-1~A6-2 (order 26.1~26.2)
 * 纯静态 ES5 IIFE，无打包器、无 CDN
 * ========================================================================== */
(function () {
  "use strict";

  var GLOSSARY = [
    /* 迁移自 lessons-adv-p3.js (8 条，key 保持完全一致) */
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
    },
    /* 新增 3 条 (WP-12) */
    {
      key: "static-lsp",
      term: "静态 LSP（手工标签隧道）",
      aliases: ["static-lsp", "静态LSP", "in-label", "out-label"],
      full: "Static Label Switched Path（手工静态指定的 MPLS 标签交换路径）",
      stage: "HCIP-Adv",
      oneLiner: "不依赖 LDP 协议，由管理员在 Ingress（入节点）、Transit（中转节点）、Egress（出节点）上手工指定标签号（范围 `16~1023`）。核心铁律是上游设备的 `out-label` 必须严格等于下游设备的 `in-label`，否则数据包一进站就因对不上号被丢弃。",
      analogy: "就像人工接力递信：第一棒（Ingress）在信封写上暗号 `200` 交给第二棒，第二棒（Transit）必须认准暗号 `200` 才能接住，再换成暗号 `300` 交给第三棒（Egress）；只要上下棒暗号差一个数字，信当场就掉地上了！"
    },
    {
      key: "ospf-dn-bit",
      term: "OSPF DN 比特与 Route Tag 防环",
      aliases: ["DN bit", "DN比特", "VPN Route Tag", "domain-id"],
      full: "OSPF Down Bit & VPN Route Tag（MPLS VPN 双归属场景防环双锁）",
      stage: "HCIP-Adv",
      oneLiner: "当客户站点同时连着两台运营商 PE 时，PE1 传进站点的路由可能被另一台 PE2 再学回去引发环路！**DN 比特**在 3/5/7 类 LSA 选项位里置 `1`，PE 看到 `DN=1` 就拒收；**VPN Route Tag**（默认等于 PE 的 BGP AS 号）则给 5/7 类外部 LSA 贴来源防伪章，PE 发现标签等于自己 AS 号就绝不回灌。",
      analogy: "就像跨省公文流转盖的「已跨省转发，严禁寄回原省（DN=1）」红章和「原发部门编号（Route Tag）」：对面分部收发室看到这枚红章，哪怕顺路也绝不把它再寄回总部门口绕圈！"
    },
    {
      key: "structured-troubleshoot",
      term: "结构化排障六步法",
      aliases: ["结构化排障", "自底向上", "分治法", "对比配置"],
      full: "Structured Troubleshooting Methodology（六步闭环与三大定位战术）",
      stage: "HCIP-Adv",
      oneLiner: "面对几十台设备出事绝不瞎重启、绝不同时改五个参数！严格走完「1. 报告故障 → 2. 收集信息 → 3. 列可能原因 → 4. 单变量逐一验证 → 5. 验证恢复 → 6. 复盘归档」，并灵活搭配自底向上、分治折半和对比配置三大战术快速锁死根因。",
      analogy: "就像老中医看病「望闻问切」——先查清楚哪不舒服、调出体检报告，再列嫌疑病因一次试一味药；绝不会一上来就给病人猛灌五种药，好了也不知道是谁治好的！"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * A5-1：MPLS 4 字节标签结构、Push/Swap/Pop 转发与静态 LSP 手工衔接
     * ====================================================================== */
    {
      id: "adv-5-1-mpls-static-lsp",
      order: 25.1,
      code: "A5-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第5章 MPLS 标签交换与 BGP/MPLS IP VPN（19%）",
      title: "短数字条码一路绿灯 —— MPLS 4 字节标签结构、Push/Swap/Pop 转发与静态 LSP 手工衔接",
      subtitle: "路由器每跳都翻厚厚的 IP 路由表太累了？在二层帧头和三层 IP 头之间塞进一张 4 字节短数字标签，从此极速换签转发！",
      oneGoal: "一句话目标：背熟 MPLS 4 字节标签头 4 个字段、分清 Ingress/Transit/Egress 的 Push/Swap/Pop 动作，并按「上游出签 = 下游入签」手工串通一条静态 LSP。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在第 4 章（<strong>A4-1 ~ A4-4</strong>），我们把企业园区接入层交换机武装到了牙齿（Super-VLAN、MUX VLAN、QinQ 与二层安全铁三角）。今天跨进 HCIP-Adv 考试占比高达 <strong>19%</strong> 的压轴核心——<strong>运营商骨干网</strong>！电信/联通核心路由器每天扛着全城几十万用户流量，如果每经过一跳都要查厚厚的 IP 路由表做最长匹配，效率低、也没法轻松实现多客户隔离专网。<strong><span class="term" data-term="mpls">MPLS（多协议标签交换）</span></strong> 于是登场了！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎫 一、把厚字典换成短条码：MPLS 的「2.5 层」4 字节标签头</h2>',
        '  <p>传统 IP 转发就像邮递员每次都翻一本厚字典（IP 路由表）核对完整门牌号；<strong>MPLS</strong> 的聪明之处在于：包裹刚进运营商大门时，给它在<strong>二层以太网头</strong>和<strong>三层 IP 头</strong>之间塞进一张只有 <strong>4 字节（32 bit）</strong> 的短数字贴纸，所以常被戏称为<strong>「2.5 层协议」</strong>。</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>字段名称</th><th>长度</th><th>大白话作用</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>Label（标签值）</strong></td><td><strong>20 bit</strong></td><td>核心短数字编号（<code>0~15</code> 保留给特殊用途，<code>16~1023</code> 留给静态 LSP，<code>1024</code> 以上留给 LDP 等动态协议）</td></tr>',
        '      <tr><td><strong>EXP / TC（优先级）</strong></td><td><strong>3 bit</strong></td><td>类似贵宾等级（0~7），告诉沿途设备语音/视频包先走、下载包靠边站（QoS）</td></tr>',
        '      <tr><td><strong>S（栈底标志）</strong></td><td><strong>1 bit</strong></td><td><code>S=1</code> 表示「我是最里面那张贴纸，再撕开就是 IP 头了！」；<code>S=0</code> 表示底下还有内层标签（双层标签必考）</td></tr>',
        '      <tr><td><strong>TTL（存活时间）</strong></td><td><strong>8 bit</strong></td><td>和 IP 头一样防环路，每经过一跳标签路由器减 1，减到 0 就丢弃</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">✈️ 生活类比：机场托运行李短条码</div>',
        '    <p>你去机场托运箱子，里面装着写满详细地址的登机牌（IP 头）。值机柜台不会让搬运工一路拆箱读信，而是往提手贴一张短数字条码（<strong>MPLS 标签</strong>）。沿途分拣员扫一眼条码就知道扔哪条传送带，到达目的地再把条码撕掉取出箱子！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔄 二、零跳跃推演：R1 → R2 → R3 手工接力静态 LSP</h2>',
        '  <p>在 MPLS 网络里，一条从头走到尾的标签通道叫 <strong>LSP（标签交换路径）</strong>，同一批走同样路径的报文叫 <strong>FEC（转发等价类）</strong>。沿途三类角色动作极其单纯：</p>',
        '  <ul>',
        '    <li><strong>① 入节点 Ingress（R1，又称 LER 边缘路由器）—— 动作 <code>Push</code>（贴签）：</strong>收到普通 IP 包（去往 <code>10.0.3.3/32</code>），贴上出标签 <strong><code>200</code></strong>，从 <code>GE0/0/1</code> 发给 R2。</li>',
        '    <li><strong>② 中转节点 Transit（R2，又称 LSR 核心路由器）—— 动作 <code>Swap</code>（换签）：</strong>只认准从 <code>GE0/0/1</code> 进来且标签为 <strong><code>200</code></strong> 的包（<strong>铁律：必须等于 R1 的出标签！</strong>），把 <code>200</code> 撕掉换成新标签 <strong><code>300</code></strong>，发给 R3。</li>',
        '    <li><strong>③ 出节点 Egress（R3，边缘路由器）—— 动作 <code>Pop</code>（撕签）：</strong>认准标签 <strong><code>300</code></strong>（<strong>等于 R2 的出标签！</strong>），把标签彻底弹出，恢复普通 IP 包交还给正常 IP 转发或下游终端。</li>',
        '  </ul>',
        '  <p>注意：<span class="term" data-term="static-lsp">静态 LSP</span> 的标签范围通常为 <code>16 ~ 1023</code>，且<strong>一条 LSP 是单向的</strong>！如果想让 R3 的回包也走 MPLS 标签，必须反向再配一条 <code>R3 → R2 → R1</code> 的静态 LSP。</p>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：手工配置 R1→R2→R3 静态 LSP（以 R1 和 R2 为例）</h3>',
        '  <div class="cli-line"><code>[R1] mpls lsr-id 1.1.1.1</code><div class="cli-view-tag">系统视图 [R1] · 先给设备办 MPLS 身份证（通常用 Loopback0 IP）</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>mpls</b> 全局开 MPLS</span><span class="cli-word-chip"><b>lsr-id</b> 标签路由器编号</span><span class="cli-word-chip"><b>1.1.1.1</b> 唯一 32 位 ID</span></div>',
        '  <div class="cli-line"><code>[R1] mpls</code> &nbsp;&nbsp;<code>[R1-GigabitEthernet0/0/1] mpls</code><div class="cli-view-tag">全局视图 + 接口视图 · 两处都必须开启！</div></div>',
        '  <div class="cli-line"><code>[R1] static-lsp ingress R1toR3 destination 10.0.3.3 32 nexthop 10.0.12.2 out-label 200</code><div class="cli-view-tag">入节点 R1 · 反悔敲 undo static-lsp ingress R1toR3</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>ingress</b> 入节点(Push)</span><span class="cli-word-chip"><b>R1toR3</b> 隧道名称</span><span class="cli-word-chip"><b>destination</b> 目标网段/掩码</span><span class="cli-word-chip"><b>nexthop</b> 下一跳 IP</span><span class="cli-word-chip"><b>out-label 200</b> 贴出标签 200</span></div>',
        '  <div class="cli-line"><code>[R2] static-lsp transit R1toR3 incoming-interface GE0/0/1 in-label 200 nexthop 10.0.23.3 out-label 300</code><div class="cli-view-tag">中转 R2 · 反悔敲 undo static-lsp transit R1toR3</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>transit</b> 中转节点(Swap)</span><span class="cli-word-chip"><b>incoming-interface</b> 入接口</span><span class="cli-word-chip"><b>in-label 200</b> 对齐 R1 出签</span><span class="cli-word-chip"><b>out-label 300</b> 换出标签 300</span></div>',
        '  <div class="cli-line"><code>[R3] static-lsp egress R1toR3 incoming-interface GE0/0/1 in-label 300</code><div class="cli-view-tag">出节点 R3 · Pop 弹出标签，对齐 R2 出签 300</div></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么不能让整条路从 R1 到 R3 全都用同一个数字 <code>200</code> 呢？</strong><br/>A：标签只是<strong>本地有意义</strong>的短编号，每台路由器自己管自己的入标签表。换签（Swap）就像高速接力换不同颜色的接力棒，避免多条不同路径在 R2 上不小心撞到同一个号码。当然如果只有一条路径，你硬把 R2 的 <code>out-label</code> 也设为 <code>200</code> 语法上也通，但工程上习惯区分清楚。</p>',
        '  <p><strong>Q2：R1 发出的标签号是 <code>200</code>，但我在 R2 上不小心敲成 <code>in-label 201</code>，会发生什么？</strong><br/>A：R2 收到贴着 <code>200</code> 的数据包时，翻遍自己的转发表只看到 <code>201</code>，压根不认识 <code>200</code>，结果直接当场丢包！排障时第一眼就用 <code>display mpls static-lsp</code> 核对相邻设备的出/入标签是否严丝合缝。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🎯 一页纸带走卡片</h3>',
        '  <ul>',
        '    <li>MPLS 在二层和三层之间插入 <strong>4 字节标签头</strong>（20 位 Label + 3 位 EXP + 1 位 S 栈底 + 8 位 TTL）。</li>',
        '    <li>三段角色动作：Ingress <strong>Push</strong> 贴签 → Transit <strong>Swap</strong> 换签 → Egress <strong>Pop</strong> 撕签。</li>',
        '    <li><span class="term" data-term="static-lsp">静态 LSP</span> 标签范围 <code>16~1023</code>，死守铁律：<strong>上游 <code>out-label</code> 必须严格等于下游 <code>in-label</code></strong>，且 LSP 单向。</li>',
        '  </ul>',
        '  <p class="next-preview">👉 <strong>下节课预告（A5-2）：</strong>几百台运营商路由器靠手工敲 <code>static-lsp</code> 会敲到手抽筋！看 <strong>LDP</strong> 如何自动协商建隧道，以及 <strong>PHP（标签 3）</strong> 怎么提前帮出口路由器减负！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-5-1-mpls-static-lsp",
      vizIntro: "单步演示 IP 查表痛点、4 字节 MPLS 标签结构，以及数据包在 R1 → R2 → R3 之间完成 Push → Swap → Pop 的完整接力。",
      labId: "lab-adv-5-1-mpls-static-lsp",
      labIntro: "在 R1 → R2 → R3 上手工衔接一条静态 LSP（目标 10.0.3.3/32）：故意填错标签体会「对不上号就丢包」，再全部修正验证发包成功！",
      quizzes: [
        {
          q: "1. 在 4 字节（32 bit）MPLS 标签头部中，用于指示「当前标签是否为最内层标签（紧挨着 IP 头）」的字段是？",
          options: [
            "EXP / TC 字段（3 bit）",
            "S 栈底标志位（1 bit，置 1 表示栈底）",
            "TTL 存活时间字段（8 bit）",
            "Label 标签值字段（20 bit）"
          ],
          answer: 1,
          explain: "S（Bottom of Stack）占 1 bit：当报文中只有一层标签，或处于多层标签的最内层时，S=1；外层标签则 S=0，提示设备撕掉后下面还有一层标签。"
        },
        {
          q: "2. 管理员手工配置 `R1 → R2 → R3` 的静态 LSP 时，R1 上配置的 `out-label` 为 `200`，R2 上配置的 `in-label` 应该填多少？",
          options: [
            "必须严格等于 200",
            "必须比 200 大 1，即 201",
            "必须设置为保留标签 3",
            "任意填写 1024 以上的值"
          ],
          answer: 0,
          explain: "静态 LSP 的核心铁律是「上游的 out-label 必须严格等于下游的 in-label」。R1 贴 200 发出去，R2 就必须认 200 接住，否则查不到转发表直接丢包。"
        },
        {
          q: "3. 华为设备中，静态 LSP（手工指定）通常使用的标签值范围是？",
          options: [
            "0 ~ 15",
            "16 ~ 1023",
            "1024 ~ 1048575",
            "4096 ~ 65535"
          ],
          answer: 1,
          explain: "0~15 为特殊保留标签（如 0 是显式空标签，3 是隐式空标签），16~1023 用于静态 LSP 手工配置，1024 以上供 LDP 等动态协议自动分配。"
        },
        {
          q: "4. 关于 MPLS 静态 LSP 的单双向特性，下列说法正确的是？",
          options: [
            "配通 R1→R2→R3 后，回程流量自动共用同一条 LSP 返回",
            "一条 LSP 是单向的，往返流量均走标签转发需要分别配置双向两条 LSP",
            "只有 Egress 出节点可以做标签交换动作",
            "Ingress 节点不需要启用全局 mpls 命令也能生效"
          ],
          answer: 1,
          explain: "LSP 是严格单向的转发通道。配好 R1→R3 只管去程，回程若想也走 MPLS 标签转发，必须反向再配置一条 R3→R1 的静态 LSP。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A5-2：LDP 建邻与标签分发、自由保持/有序控制与倒数第二跳弹出 PHP（标签 3）
     * ====================================================================== */
    {
      id: "adv-5-2-ldp-php",
      order: 25.2,
      code: "A5-2",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第5章 MPLS 标签交换与 BGP/MPLS IP VPN（19%）",
      title: "自动发标签建隧道 —— LDP 建邻与标签分发、自由保持/有序控制与倒数第二跳弹出 PHP（标签 3）",
      subtitle: "告别手工敲几百条静态 LSP！看懂 LDP 怎么用 UDP/TCP 646 自动发标签，以及标签 3 如何让出口路由器少撕一次信封！",
      oneGoal: "一句话目标：掌握 LDP 发现/会话两阶段（UDP/TCP 646）、华为默认三策略（DU + Ordered + Liberal），并说清 PHP 标签 3 与显式空标签 0 的区别。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在 <strong>A5-1</strong>，我们手工敲通了 <code>R1→R2→R3</code> 的静态 LSP。可真实运营商动辄几百台路由器、上万条路由，靠人工一对一算 <code>out-label = in-label</code> 早就崩溃了！今天的主角 <strong><span class="term" data-term="ldp-php">LDP（标签分发协议）</span></strong> 就是专门替我们<strong>自动发现邻居、自动分配并同步标签</strong>的全自动管家！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🤝 一、LDP 建邻两步曲：先喊广播找朋友，再挑大哥建专线</h2>',
        '  <ol>',
        '    <li><strong>① 发现阶段（Discovery，走 <code>UDP 646</code>）：</strong>路由器接口开启 <code>mpls ldp</code> 后，定期向组播地址 <strong><code>224.0.0.2</code></strong> 发送 Hello 报文，喊道：“嘿！我支持 LDP，我的传输地址是 <code>1.1.1.1</code>！”</li>',
        '    <li><strong>② 会话阶段（Session，走 <code>TCP 646</code>）：</strong>双方互相看到 Hello 后，<strong>传输地址（默认等于 <code>mpls lsr-id</code>）更大的那一方</strong>主动发起 TCP 三次握手连接 <code>646</code> 端口！随后交互 Initialization / Keepalive 消息，状态进入 <strong><code>Operational</code></strong> 才算正式建好会话。</li>',
        '  </ol>',
        '  <p><strong>💡 实战避坑：</strong>因为要拿 <code>lsr-id</code> 当 TCP 建连的「传输地址」，<strong>所以必须保证相邻路由器的 <code>lsr-id</code> 彼此路由可达（通常配在 Loopback0 并用 OSPF/IS-IS 宣告）</strong>，否则 Hello 能收到，TCP 会话却死活建不起来！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⚙️ 二、华为 LDP 默认三策略 + 神级优化 PHP（标签 3）</h2>',
        '  <p>会话建好后，路由器按华为默认的「三驾马车」策略<strong>从下游往上发标签</strong>（去往 R3 的路由，由 R3 先给 R2 发标签，R2 再给 R1 发标签）：</p>',
        '  <ul>',
        '    <li><strong>标签发布方式 — 下游自主（DU）：</strong>不用等上游讨要，下游一有路由就主动把分配好的标签推给上游。</li>',
        '    <li><strong>标签控制方式 — 有序控制（Ordered）：</strong>必须先收到下游发来的标签（或自己是路由源头），才允许继续往上发，杜绝半截断头隧道。</li>',
        '    <li><strong>标签保持方式 — 自由保持（Liberal）：</strong>哪怕某邻居发来的标签目前不是最优路径，我也先存进兜里备用；一旦主路断了立刻秒切，不用重新申请！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🎁 倒数第二跳弹出（PHP）：提前撕掉外层塑料袋！</div>',
        '    <p>没有 PHP 时，出口路由器 <code>R3</code> 收到带标签的包，得先查一次标签表撕掉外层签，再查一次路由表（或内层私网标签表）转发——白白做了两次查表！开启 <strong><span class="term" data-term="ldp-php">PHP</span></strong>（华为默认开启）后，<strong>R3 会把特殊标签值 <code>3（Implicit Null 隐式空标签）</code> 分给倒数第二跳 R2</strong>。R2 一看「出标签是 3」，就提前帮 R3 把外层签撕掉，让 R3 舒舒服服只查一次表！</p>',
        '    <p><strong>拓展彩蛋：</strong>那标签 <strong><code>0（Explicit Null 显式空标签）</code></strong> 有啥用？当你需要<strong>保留外层标签里的 EXP 优先级（QoS）一直传到出口 R3</strong> 时，不能让 R2 提前撕掉，就分标签 <code>0</code> 让 R2 原封不动挂着空签送给 R3 自己撕！</p>',
        '  </div>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：开启 LDP 自动发标签</h3>',
        '  <div class="cli-line"><code>[R1] mpls lsr-id 1.1.1.1</code> &nbsp;→&nbsp; <code>[R1] mpls</code> &nbsp;→&nbsp; <code>[R1] mpls ldp</code><div class="cli-view-tag">系统视图 [R1] · 三连开：设 ID → 开 MPLS → 开 LDP</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>mpls lsr-id</b> 兼作 TCP 传输地址</span><span class="cli-word-chip"><b>mpls</b> 全局开启 MPLS</span><span class="cli-word-chip"><b>mpls ldp</b> 全局开启 LDP 进程</span></div>',
        '  <div class="cli-line"><code>[R1-GigabitEthernet0/0/1] mpls</code> &nbsp;→&nbsp; <code>[R1-GigabitEthernet0/0/1] mpls ldp</code><div class="cli-view-tag">接口视图 · 必须和全局同时开启（反悔敲 undo mpls ldp）</div></div>',
        '  <div class="cli-line"><code>[R1] display mpls ldp session</code> &nbsp;/&nbsp; <code>[R1] display mpls lsp</code><div class="cli-view-tag">查看 LDP 会话是否 Operational + 核对自动生成的 LSP 标签（注意 3 代表 PHP）</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>display</b> 查看</span><span class="cli-word-chip"><b>ldp session</b> 邻居会话状态</span><span class="cli-word-chip"><b>mpls lsp</b> 转发表及出/入标签</span></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么我只给 <code>10.0.3.3/32</code> 配了 LDP，结果 <code>display mpls lsp</code> 里却没看到 <code>10.0.3.0/24</code> 网段的标签？</strong><br/>A：华为路由器默认只为<strong>32 位主机路由</strong>（如各设备 Loopback0 的 <code>/32</code> 路由）触发 LDP 自动建 LSP！这是为了防止给成千上万条普通网段都建隧道撑爆内存，在后续 MPLS VPN 里也恰好只用到 PE 之间 Loopback0 的公网隧道。</p>',
        '  <p><strong>Q2：LDP 会话一直卡在 <code>Non Existent</code> 起不来，最先查哪两项？</strong><br/>A：① 查对方 <code>mpls lsr-id</code>（传输地址）在本机路由表里是否可达；② 查直连接口有没有漏敲 <code>mpls</code> 或 <code>mpls ldp</code>，或者两台设备把 <code>lsr-id</code> 配撞号了。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🎯 一页纸带走卡片</h3>',
        '  <ul>',
        '    <li>LDP 建邻两步：<strong>UDP 646</strong>（<code>224.0.0.2</code>）发 Hello 发现 → 传输地址<strong>大的一方</strong>发起 <strong>TCP 646</strong> 建会话。</li>',
        '    <li>华为默认策略：<strong>DU</strong>（下游自主）+ <strong>Ordered</strong>（有序控制）+ <strong>Liberal</strong>（自由保持），且默认只为 <strong>/32 主机路由</strong>建 LSP。</li>',
        '    <li><strong>PHP（隐式空标签 <code>3</code>）</strong>让倒数第二跳提前弹出外层标签为出口减负；<strong>显式空标签 <code>0</code></strong> 用于保留 EXP 优先级到出口。</li>',
        '  </ul>',
        '  <p class="next-preview">👉 <strong>下节课预告（A5-3）：</strong>全站最硬核的压轴大戏！把公网 LDP 隧道和 <strong>VRF + RD + RT + MP-IBGP 双层标签</strong> 拼在一起，揭秘银行和超市共用公网却绝不串门的魔术！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-5-2-ldp-php",
      vizIntro: "5 步透视 LDP 如何通过 UDP/TCP 646 自动建邻并反向分发标签，以及 PHP 标签 3 如何替出口 PE 提前撕掉外层签。",
      labId: "lab-adv-5-2-ldp-php",
      labIntro: "在 R1—R2—R3 上配置 LDP 并排除传输地址不可达与漏开接口故障，最后为 R3 选择正确的 PHP 减负标签！",
      quizzes: [
        {
          q: "1. 两台直连路由器 R1（`lsr-id 1.1.1.1`）和 R2（`lsr-id 2.2.2.2`）开启 LDP 后，在会话建立阶段由谁主动发起 TCP 646 连接？",
          options: [
            "R1 主动发起，因为它的 LSR-ID 更小",
            "R2 主动发起，因为它的传输地址（LSR-ID）更大",
            "两边同时随机发 UDP 646 替代 TCP 连接",
            "由核心网 DNS 服务器指派发起方"
          ],
          answer: 1,
          explain: "LDP 发现阶段双方都用 UDP 646 向 224.0.0.2 发 Hello；进入会话建立阶段时，传输地址（默认等于 LSR-ID）较大的一方（R2）主动发起 TCP 646 连接。"
        },
        {
          q: "2. 华为设备上 LDP 默认采用的标签发布、控制、保持三种工作方式组合是？",
          options: [
            "下游按需（DoD）+ 独立控制（Independent）+ 保守保持（Conservative）",
            "下游自主（DU）+ 有序控制（Ordered）+ 自由保持（Liberal）",
            "上游自主 + 有序控制 + 保守保持",
            "静态手工 + 自由保持 + 不发布标签"
          ],
          answer: 1,
          explain: "华为默认采用「DU（下游自主主动推标签）+ Ordered（收到下游标签才往上发）+ Liberal（非最优标签先留着备切换）」，兼顾收敛速度与可靠性。"
        },
        {
          q: "3. 关于 MPLS 特殊标签值 `3`（Implicit Null）与 `0`（Explicit Null），以下说法正确的是？",
          options: [
            "标签 3 用于倒数第二跳提前弹出外层标签（PHP），标签 0 用于保留外层标签至出口以便传递 EXP 优先级",
            "标签 3 会直接丢弃数据包，标签 0 表示路由不可达",
            "标签 0 和标签 3 功能完全一样，只是厂商不同叫法",
            "两者都只能用在静态 LSP 中"
          ],
          answer: 0,
          explain: "标签 3（隐式空标签）触发 PHP 在倒数第二跳提前弹出外层标签，减轻出口 PE 查表负担；标签 0（显式空标签）则让倒数第二跳挂着 0 号空签发给出口，保住 EXP（QoS 优先级）不被提前撕掉。"
        },
        {
          q: "4. 某路由器 LDP Hello 发现正常，但 `display mpls ldp session` 始终没有进入 `Operational` 状态，最可能的原因是？",
          options: [
            "设备没有配置 DHCP 地址池",
            "对端的 mpls lsr-id（传输地址）在本机路由表中不可达，导致 TCP 646 会话建不起来",
            "没有在交换机上开启 STP 生成树",
            "没有在接口上配置默认 ACL"
          ],
          answer: 1,
          explain: "Hello 是直连链路组播，哪怕不知道对方 Loopback0 路由也能收到；但建立 TCP 646 会话必须路由可达对方的传输地址（默认即 lsr-id），不可达就永远卡住。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A5-3：VRF + RD 消撞号 + RT 控互通 + 控制面 VPNv4 / 转发面双层标签
     * ====================================================================== */
    {
      id: "adv-5-3-mpls-vpn-core",
      order: 25.3,
      code: "A5-3",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 22 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第5章 MPLS 标签交换与 BGP/MPLS IP VPN（19%）",
      title: "同一张公网上两家银行撞号也不串门！—— VRF + RD 消撞号 + RT 控互通 + 控制面 VPNv4 / 转发面双层标签",
      subtitle: "工商银行和连锁超市都用了 192.168.1.0/24，怎么共用运营商骨干网却绝对互不可见？一次吃透 HCIP 压轴大题！",
      oneGoal: "一句话目标：记牢 VRF/RD/RT 三板斧的分工，并彻底画清「控制面从右往左传 VPNv4 路由与内层签、转发面从左往右套外公内私双层标签穿过无感知 P 路由器」。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在 <strong>A5-2</strong>，我们刚学会用 LDP 在运营商骨干网上铺好一条条自动发标签的公网隧道。现在大客户上门了：<strong>工商银行</strong>和<strong>连锁超市</strong>同时租运营商专线连全国分部，而且两家内部<strong>都用了 <code>192.168.1.0/24</code></strong>！运营商总不能为每家客户单独挖一条光纤吧？今天看 <strong>BGP/MPLS IP VPN</strong> 怎么用「抽屉 + 前缀 + 贴纸 + 双层标签」完美破局！</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🗄️ 一、先认清三个角色，再用 VRF + RD + RT 三板斧解撞号</h2>',
        '  <p>拓扑里只有三类设备：<strong>CE</strong>（客户边缘路由器，如银行分支路由器）、<strong>PE</strong>（运营商边缘路由器，直连客户，干最重活）、<strong>P</strong>（运营商核心路由器，只管低头运快递）。面对两家撞号网段，PE 掏出三件神器：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>核心神器</th><th>生活里的身份</th><th>究竟解决什么问题</th><th>配错会怎样</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong><span class="term" data-term="vrf">VRF</span></strong></td><td>带锁的独立客户抽屉</td><td>在一台物理 PE 上切出 <code>VRF-Bank</code> 和 <code>VRF-Retail</code>，彼此路由表完全隔离</td><td>两家客户私网直接混在一起</td></tr>',
        '      <tr><td><strong><span class="term" data-term="rd-vpnv4">RD（路由区分符）</span></strong></td><td>8 字节身份证前缀（A栋/B栋）</td><td>拼在 IPv4 前面变成唯一 96 位 <strong>VPNv4</strong>（<code>100:1:192.168.1.0/24</code> vs <code>200:1:192.168.1.0/24</code>），<strong>只负责消撞号！</strong></td><td>VPNv4 冲突，对端分不清是谁</td></tr>',
        '      <tr><td><strong><span class="term" data-term="rt-target">RT（路由目标）</span></strong></td><td>邮袋收发贴纸（Export/Import）</td><td><strong>只负责控互通！</strong>发出时贴 <code>Export RT</code>，接收端只收匹配自己 <code>Import RT</code> 的路由（还能灵活做出 Hub-and-Spoke 拓扑）</td><td>错配会把银行机密泄给超市，或全断通</td></tr>',
        '    </tbody>',
        '  </table>',
        '</div>',

        '<div class="story-block">',
        '  <h2>📦 二、零跳跃推演：相反方向的双重魔法（控制面 vs 转发面）</h2>',
        '  <p>学 MPLS VPN 最容易晕的是方向——死记这两条<strong>方向完全相反</strong>的路线就永远不会乱：</p>',
        '  <ul>',
        '    <li><strong>控制面（路由怎么学 · 从右往左）：</strong>银行分部 <code>CE2</code> 把 <code>192.168.2.0/24</code> 报给 <code>PE2</code> 的 <code>VRF-Bank</code> → <code>PE2</code> 给它加上 <strong>RD <code>100:1</code></strong>（变 VPNv4）+ <strong>Export RT <code>100:100</code></strong> + <strong>内层私网标签 <code>1050</code></strong> → 通过 <strong>MP-IBGP</strong>（扩展后的 <span class="term" data-term="bgp">BGP</span>）直接发给 <code>PE1</code>。<strong>关键：中间的 P 路由器压根不跑 BGP，零客户私网路由！</strong></li>',
        '    <li><strong>转发面（数据包怎么飞 · 从左往右）：</strong>银行总部发包去 <code>192.168.2.10</code> → <code>PE1</code> 查 <code>VRF-Bank</code> 套上<strong><span class="term" data-term="double-label">双层标签</span></strong>：<code>[外层 LDP 公网签 1024 | 内层 VPN 私网签 1050]</code>（外层 <code>S=0</code>，内层 <code>S=1</code>）→ <code>P</code> 路由器只认外层公网签盲运（并在 PHP 倒数第二跳提前弹出外层 <code>1024</code>！）→ <code>PE2</code> 只看剩下的内层签 <code>1050</code>，撕掉后精准送进 <code>VRF-Bank</code> 交给 <code>CE2</code>！</li>',
        '  </ul>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚚 黄金口诀：外公内私一袋套一袋，P 路由器全程闭眼盲运</div>',
        '    <p>内层银行保险袋（MP-IBGP 分的私网标签）只有两头的 <strong>PE1 和 PE2</strong> 懂；中间干线搬运工（P 路由器）只管认外层顺丰大麻袋（LDP 公网标签）往 PE2 扔——哪怕运营商有 10 万家企业客户，核心 P 路由器的内存也稳如泰山！</p>',
        '  </div>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：PE 上配置 VRF + RD/RT + MP-IBGP VPNv4</h3>',
        '  <div class="cli-line"><code>[PE1] ip vpn-instance BANK</code><div class="cli-view-tag">系统视图 · 新建银行专属保密抽屉（反悔敲 undo ip vpn-instance BANK）</div></div>',
        '  <div class="cli-line"><code>[PE1-vpn-instance-BANK] route-distinguisher 100:1</code><div class="cli-view-tag">VPN 实例视图 · 配 8 字节 RD 消除 192.168.1.0 撞号</div></div>',
        '  <div class="cli-line"><code>[PE1-vpn-instance-BANK-af-ipv4] vpn-target 100:100 both</code><div class="cli-view-tag">IPv4 地址族 · Export 与 Import RT 都设为 100:100</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>vpn-target</b> 配置 RT 贴纸</span><span class="cli-word-chip"><b>100:100</b> 团体属性值</span><span class="cli-word-chip"><b>both</b> export+import 同设</span></div>',
        '  <div class="cli-line"><code>[PE1-GigabitEthernet0/0/1] ip binding vpn-instance BANK</code><div class="cli-view-tag">接 CE 接口 · 把物理口塞进银行抽屉（会清空原 IP 需重配）</div></div>',
        '  <div class="cli-line"><code>[PE1-bgp] ipv4-family vpnv4</code> &nbsp;→&nbsp; <code>[PE1-bgp-af-vpnv4] peer 3.3.3.3 enable</code><div class="cli-view-tag">BGP 视图 · 激活 PE1 与 PE2 之间的 MP-IBGP VPNv4 邻居</div></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：既然 <code>RD</code> 已经把两家客户的 IP 区分开了，为啥还要再多配一个 <code>RT</code>？</strong><br/>A：<strong>RD 是静态身份证号</strong>（每条路由只能有 1 个，解决撞号），而 <strong>RT 是灵活的收发贴纸</strong>（可以贴多张！）。比如总行想连所有分行，但分行之间不准直接互访（Hub-and-Spoke），只靠 RD 根本做不到，必须靠 RT 精细匹配 Import/Export 才能玩转！</p>',
        '  <p><strong>Q2：PE1 和 PE2 的银行 VRF 必须配一模一样的 RD（都是 <code>100:1</code>）吗？</strong><br/>A：<strong>不用！</strong>RD 只要求能保证全球不撞号（甚至 PE1 用 <code>100:1</code>、PE2 用 <code>100:2</code> 都行）。真正决定两者能不能互学路由的，是 <strong>PE2 的 Export RT 必须匹配 PE1 的 Import RT</strong>！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🎯 一页纸带走卡片</h3>',
        '  <ul>',
        '    <li><strong>VRF 隔抽屉、RD 消撞号（拼 VPNv4）、RT 控互通（Export/Import）</strong>，三者各司其职缺一不可。</li>',
        '    <li><strong>控制面（右→左）：</strong>MP-IBGP 传 VPNv4 路由 + RT + 内层私网标签，核心 <strong>P 路由器零客户路由</strong>。</li>',
        '    <li><strong>转发面（左→右）：</strong>PE1 套<strong>「外公（LDP）内私（MP-IBGP）」双层标签</strong>，PHP 弹外层，PE2 弹内层精准入 VRF。</li>',
        '  </ul>',
        '  <p class="next-preview">👉 <strong>下节课预告（A5-4）：</strong>如果银行总分部和运营商之间也跑 OSPF，双归属回灌环路和低速后门线抢流量怎么办？认识 <strong>DN 比特、Route Tag 与 Sham-Link 伪连接</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-5-3-mpls-vpn-core",
      vizIntro: "6 步完整动画演示：从客户网段撞号 → VRF 分抽屉 → RD 消撞号 → 控制面右→左传 VPNv4/RT → 转发面左→右套双层标签穿过无感知 P 路由器！",
      labId: "lab-adv-5-3-mpls-vpn-core",
      labIntro: "为「银行 A」与「超市 B」配出绝不撞号的 RD、配对各自 Export/Import RT（故意配错会立即告警数据泄露！），并核验 P 路由器零私网路由！",
      quizzes: [
        {
          q: "1. 银行 A 和连锁超市 B 都使用了 `192.168.1.0/24` 接入同一张运营商网络。关于 `RD` 与 `RT` 的分工，以下说法最准确的是？",
          options: [
            "RD 决定哪几个分部能互访，RT 负责把 IPv4 变成 IPv6",
            "RD 加在私网前缀前组成唯一 VPNv4 地址消除撞号；RT 控制路由的导出与导入，决定站点间互通与隔离策略",
            "只要两家客户的 RD 一模一样，就一定能互通",
            "RD 和 RT 都必须配置在客户 CE 路由器上"
          ],
          answer: 1,
          explain: "牢记铁律：RD 管唯一（防撞号），RT 管互通（谁收谁的路由）。两家客户就算 RD 不同，只要 RT 不匹配也绝不会串门；两者均配在运营商 PE 的 VRF 上。"
        },
        {
          q: "2. 当银行总部的数据包从 `PE1` 发往核心 `P` 路由器时，它携带的双层 MPLS 标签分别是？",
          options: [
            "外层是 MP-IBGP 分发的私网 VPN 标签，内层是 LDP 分发的公网隧道标签",
            "外层是 LDP 分发的公网隧道标签，内层是 MP-IBGP 分发的私网 VPN 标签",
            "两层标签数值完全相同，只用于备份",
            "P 路由器收到包后需要查阅客户 VRF 路由表才能决定下一跳"
          ],
          answer: 1,
          explain: "永远记住「外公内私」：外层靠 LDP 公网签穿过核心 P 到达 PE2（P 路由器根本不知道任何客户私网路由），内层靠 MP-IBGP 私网签指导 PE2 送入对应 VRF。"
        },
        {
          q: "3. 关于 BGP/MPLS IP VPN 中的「控制面」与「转发面」，下列说法正确的是？",
          options: [
            "控制面从右向左传递 VPNv4 路由并分配内层标签，转发面从左向右套双层标签沿公网 LSP 转发",
            "核心 P 路由器必须与所有 PE 建立 MP-IBGP VPNv4 邻居",
            "将物理接口执行 `ip binding vpn-instance` 时，接口上原有的 IP 地址会自动无损保留",
            "外层标签的 S 栈底标志位应该置 1"
          ],
          answer: 0,
          explain: "路由传递（控制面）与报文转发（转发面）方向恰好相反。核心 P 不跑 VPNv4、不知道客户路由；接口绑定 VRF 会清空原 IP 需重配；只有最内层标签的 S 位才置 1。"
        },
        {
          q: "4. PE1 上 `VRF-Bank` 发出路由时的 `Export RT` 是 `100:100`，PE2 的银行抽屉 `VRF-Bank` 要想成功收到该路由，PE2 必须配置？",
          options: [
            "与 PE1 完全相同的 RD 值",
            "Import RT 包含 `100:100`",
            "把 `VRF-Bank` 的接口改绑到超市 VRF 里",
            "关闭 PE1 和 PE2 之间的 LDP"
          ],
          answer: 1,
          explain: "对端能否收到路由看的是「我方 Export RT 与对端 Import RT 是否匹配有交集」，不要求两端 RD 相等。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A5-4：MPLS VPN 典型组网与 OSPF 拓展防环（DN/Tag + Sham-Link）
     * ====================================================================== */
    {
      id: "adv-5-4-mpls-vpn-ospf",
      order: 25.4,
      code: "A5-4",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第5章 MPLS 标签交换与 BGP/MPLS IP VPN（19%）",
      title: "银行分支与运营商也跑 OSPF 怎么办？—— MPLS VPN 典型组网与 OSPF 拓展防环（DN/Tag + Sham-Link）",
      subtitle: "双归属站点的路由会不会绕一圈回灌死循环？低速备份后门线抢走专线流量怎么办？解锁 DN 比特、Route Tag 与 Sham-Link！",
      oneGoal: "一句话目标：说清 OSPF 与 MPLS VPN 结合时的两大坑（回灌环路 & 后门线抢流），并掌握 DN/Tag 防环双锁和 Sham-Link 伪连接的原理与配置。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在 <strong>A5-3</strong>，我们用 VRF + RD/RT + 双层标签把银行总分部连在了运营商公网上。现实中很多企业总分部内部原本就在跑 <strong><span class="term" data-term="ospf">OSPF</span></strong>，接入运营商 PE 时也想直接跑 OSPF 省事。这一对接立马冒出两个经典高阶考题：① <strong>一个站点同时接两台 PE，路由来回倒灌成环路怎么办？</strong> ② <strong>客户偷偷拉了一条低速 OSPF 备份线，结果所有流量居然放弃高速 MPLS 专线、全挤进慢备份线怎么办？</strong></p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔒 一、防环双锁：DN 比特与 VPN Route Tag 堵死回灌死循环</h2>',
        '  <p>假设银行分部是个重要网点（双归属站点），同时接了运营商的 <strong>PE1</strong> 和 <strong>PE2</strong>。当运营商把其他分部的路由从 <code>PE1 → 银行分部</code> 发进 OSPF 后，如果不加防备，银行分部又会按正常 OSPF 规则把这条路由发给旁边的 <strong>PE2</strong>，PE2 再重新引入 MP-BGP 传回运营商——妥妥的<strong>路由回灌环路！</strong></p>',
        '  <p>为了彻底封死这条环路，RFC 为 PE 路由器配备了 <strong><span class="term" data-term="ospf-dn-bit">DN 比特与 Route Tag 防环双锁</span></strong>：</p>',
        '  <ul>',
        '    <li><strong>① DN 比特（Down Bit，针对 3 / 5 / 7 类 LSA）：</strong>只要是 PE 从 MPLS VPN（MP-BGP）发给 CE 的 3/5/7 类 LSA，PE 都会把它的 Option 字段里的 <strong>DN 位强行置为 <code>1</code></strong>。对端 PE2 一旦在自己的 OSPF VPN 实例里收到带有 <code>DN=1</code> 的 LSA，在算路由时<strong>直接忽略拒收，绝不再次引入 BGP</strong>！</li>',
        '    <li><strong>② VPN Route Tag（针对 5 / 7 类外部 LSA）：</strong>针对外部路由，PE 会自动在 LSA 的 Tag 字段盖上自己的<strong>本地 BGP AS 号</strong>。当另一台 PE 收到同 AS 号的 Tag 时，立刻识破“这是自己人刚发出去的路由”，当场拒绝回灌！</li>',
        '  </ul>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛤️ 二、拯救被「乡间小路」抢走的流量：OSPF domain-id 与 Sham-Link</h2>',
        '  <p>再看第二个名场面：银行总部和分部之间本来花了大价钱租了<strong>高速 MPLS 专线（10G）</strong>，为了防万一又在旁边拉了一条<strong>低速备份直连线（10M，称为 Backdoor 后门链路）</strong>，且两边都属于 <code>Area 1</code>。</p>',
        '  <p><strong>为什么流量傻傻走了 10M 慢线？零跳跃推演：</strong></p>',
        '  <ol>',
        '    <li>把 MPLS 骨干网想象成一个「超级骨干（Super Backbone）」。PE 从 MP-BGP 学到对面路由再发给 CE 时，要看两端的 <strong><code>domain-id</code></strong>：<strong>相同则生成 3 类域间 LSA</strong>（<code>O_IA</code>），<strong>不同则生成 5 类外部 LSA</strong>（<code>O_ASE</code>）。</li>',
        '    <li>而那条 10M 低速后门备份线直连在同一个 <code>Area 1</code> 里，传递的是<strong>1 类域内 LSA</strong>！</li>',
        '    <li>OSPF 铁律优先级：<strong>1 类域内路由 &gt; 3 类域间路由 &gt; 5 类外部路由</strong>（哪怕 1 类线的带宽慢到怀疑人生也优先选它！）。于是业务流量全涌进了 10M 备份线！</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚇 生活类比：Sham-Link 伪连接还原「高速地铁」身份</div>',
        '    <p>怎么拯救高速专线？在 PE1 和 PE2 的客户 VRF 之间建一条 <strong><span class="term" data-term="sham-link">Sham-Link（伪连接）</span></strong>——它其实就是一条跨越 MPLS 骨干的虚拟 OSPF 点对点链路，让 PE1 和 PE2 之间能直接互传 <strong>1 类 LSA</strong>！这样一来，高速专线和慢速备份线同台比拼 <strong>1 类域内 Cost</strong>，只要把备份线 Cost 调大，流量立刻乖乖走回 10G 高速 MPLS 专线！</p>',
        '  </div>',
        '  <p><strong>⚠️ 必考建连铁律：</strong>Sham-Link 的两个端点必须是绑定了对应 VRF 的 <strong>32 位 Loopback 地址</strong>，且该 Loopback 地址<strong>必须通过 MP-BGP 传给对端 PE（严禁在 OSPF 进程里 <code>network</code> 宣告！）</strong>，否则伪连接会误走后门线自己跟自己打架！</p>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：PE 绑定 OSPF VPN 实例与 Sham-Link</h3>',
        '  <div class="cli-line"><code>[PE1] ospf 100 router-id 1.1.1.1 vpn-instance BANK</code><div class="cli-view-tag">系统视图 · 为银行抽屉单独起一个 OSPF 进程</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>ospf 100</b> 进程号</span><span class="cli-word-chip"><b>vpn-instance BANK</b> 绑定银行 VRF</span></div>',
        '  <div class="cli-line"><code>[PE1-ospf-100] domain-id 10</code><div class="cli-view-tag">OSPF 进程视图 · 两端 domain-id 一致才产生 3 类 LSA</div></div>',
        '  <div class="cli-line"><code>[PE1-ospf-100-area-0.0.0.1] sham-link 11.11.11.11 22.22.22.22 cost 1</code><div class="cli-view-tag">Area 1 视图 · 连接 PE1 与 PE2 的 VRF Loopback 地址</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>sham-link</b> 创建伪连接</span><span class="cli-word-chip"><b>11.11.11.11</b> 本端 VRF Loopback</span><span class="cli-word-chip"><b>22.22.22.22</b> 对端 VRF Loopback</span><span class="cli-word-chip"><b>cost 1</b> 设小开销优选主路</span></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：两端 PE 的 <code>domain-id</code> 不一样会导致 VPN 彻底断网吗？</strong><br/>A：不会断网！只是 PE 把收到的路由转成 <strong>5 类外部 LSA</strong> 而不是 <strong>3 类域间 LSA</strong>。在大多数没有后门备份线的场景里照样能通，但如果你希望保持 OSPF 原有的域间属性，记得把两端 <code>domain-id</code> 配成一致（默认均为 0）。</p>',
        '  <p><strong>Q2：为什么 <code>Sham-Link</code> 的端点地址不能用 OSPF 的 <code>network</code> 命令宣告出去？</strong><br/>A：因为 Sham-Link 的使命是「穿越 MPLS 公网骨干把两头连起来」。如果你把它宣告进了 OSPF，对端 PE 就会从客户后门线里学到这个地址，导致伪连接建在了慢速后门线上，彻底失去了意义！</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🎯 一页纸带走卡片</h3>',
        '  <ul>',
        '    <li>双归属站点防环双锁：<strong><span class="term" data-term="ospf-dn-bit">DN 比特（置 1）</span></strong> 防 3/5/7 类回灌，<strong>VPN Route Tag（BGP AS 号）</strong> 防 5/7 类外部回灌。</li>',
        '    <li>两端 <code>domain-id</code> 相同发 <strong>3 类 LSA</strong>，不同发 <strong>5/7 类 LSA</strong>；但都打不过后门备份线的 <strong>1 类域内路由</strong>。</li>',
        '    <li><strong><span class="term" data-term="sham-link">Sham-Link</span></strong> 把 MPLS 骨干还原成 1 类域内链路按 Cost 选路，端点为 VRF 内 <strong>32 位 Loopback</strong> 且须由 <strong>MP-BGP</strong> 传递。</li>',
        '  </ul>',
        '  <p class="next-preview">👉 <strong>下节课预告（A6-1）：</strong>恭喜通关第 5 章 MPLS VPN 全家桶！最后一章切入考试占比第一（<strong>24%</strong>）的真本事——<strong>日常巡检、端口镜像抓包与老中医式结构化排障六步法</strong>！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-5-4-mpls-vpn-ospf",
      vizIntro: "5 步演示双归属回灌环路如何被 DN/Tag 封死，以及 Sham-Link 如何把被低速后门备份线抢走的流量拉回高速 MPLS 专线。",
      labId: "lab-adv-5-4-mpls-vpn-ospf",
      labIntro: "排查银行双归属 OSPF 专网：开启 DN/Tag 防环锁、对齐 domain-id，并用正确宣告方式建立 Sham-Link 抢回高速主路径！",
      quizzes: [
        {
          q: "1. 在 MPLS VPN 的 OSPF 双归属场景中，防止 PE1 发进站点的 3/5/7 类 LSA 被另一台 PE2 重新学回 BGP 引发环路的机制是？",
          options: [
            "将 OSPF Hello 间隔改成 100 秒",
            "DN 比特置 1 以及 VPN Route Tag（默认等于 PE 的 BGP AS 号）",
            "把所有客户的 RD 改成相同值",
            "关闭 LDP 的 PHP 弹出功能"
          ],
          answer: 1,
          explain: "DN 比特用于阻止 3/5/7 类 LSA 回灌，VPN Route Tag（默认使用 BGP AS 号）用于识别并阻止 5/7 类外部 LSA 回灌，两者合称 OSPF MPLS VPN 防环双锁。"
        },
        {
          q: "2. 银行总分部之间同时有高速 MPLS 专线和低速 OSPF 后门备份线（同属 Area 1）。默认情况下流量跑进了低速后门线，根本原因是？",
          options: [
            "后门线是 1 类域内路由，优先级高于跨越 MPLS 骨干生成的 3 类域间或 5 类外部路由",
            "MPLS 骨干网不支持转发大于 64 字节的数据包",
            "后门线的带宽比 MPLS 专线更大",
            "OSPF 只信任 5 类外部路由"
          ],
          answer: 0,
          explain: "OSPF 选路铁律是域内（1 类）优先于域间（3 类）优先于外部（5 类），与链路实际带宽无关。因此哪怕后门线很慢，只要它是 1 类就会抢走流量。"
        },
        {
          q: "3. 配置 OSPF `Sham-Link` 伪连接时，关于其端点地址的正确做法是？",
          options: [
            "使用绑定了客户 VRF 的 32 位 Loopback 地址，并通过 MP-BGP 传给对端 PE",
            "使用客户办公电脑的 DHCP 地址，通过 OSPF 进程 network 宣告",
            "使用公网核心 P 路由器的物理接口地址",
            "必须把 Sham-Link 端点地址宣告进后门备份线"
          ],
          answer: 0,
          explain: "Sham-Link 端点必须是绑定在对应 VPN 实例里的 32 位 Loopback 地址，且必须由 MP-BGP 传递到对端 PE，严禁通过客户 OSPF 进程宣告，否则伪连接会误走后门线。"
        },
        {
          q: "4. 在 PE 的 OSPF VPN 实例中，关于 `domain-id` 的作用，下列说法正确的是？",
          options: [
            "如果两端 PE 的 domain-id 相同，跨 MPLS 骨干传递的 OSPF 路由默认生成 3 类 LSA；不同则生成 5/7 类 LSA",
            "domain-id 必须与客户的 VLAN ID 保持一致",
            "domain-id 不一致会导致两台 PE 的 MP-IBGP 邻居直接断开",
            "domain-id 仅用于静态路由场景"
          ],
          answer: 0,
          explain: "domain-id 用于标识路由是否属于同一个 OSPF 域。两端相同生成 3 类域间 LSA，不同则视为外部路由生成 5 类（或 NSSA 场景的 7 类）LSA。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A6-1：例行巡检（CPU/光衰/CRC）、Syslog、端口镜像抓包与结构化排障六步法
     * ====================================================================== */
    {
      id: "adv-6-1-ops-troubleshoot",
      order: 26.1,
      code: "A6-1",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 17 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第6章 网络日常运维、结构化排障与生产网割接（24%）",
      title: "像老中医一样看病不瞎重启 —— 例行巡检（CPU/光衰/CRC）、Syslog、端口镜像抓包与结构化排障六步法",
      subtitle: "最高段位的工程师从来不等电话炸了才救火！用预防性巡检提前换光模块，用端口镜像无损抓包，用六步闭环稳如老狗定位根因。",
      oneGoal: "一句话目标：盯紧四大巡检健康指标、掌握端口镜像无损抓包配置，并在故障现场严格走完「六步结构化排障闭环 + 单变量验证」。",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>前面 5 章我们把 HCIP-Adv 几乎所有硬核协议（IGP/BGP/IPv6/交换安全/MPLS VPN）全打通了。但在真实职场里，<strong>最拉开薪资差距的是占比第一（24%）的真本事——怎么管好正在跑业务的生产网！</strong> 新手一遇断网就同时改五个参数甚至拔电重启；今天我们学资深工程师怎么「防病于未然、查病如神探」。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🔎 一、防患于未然：四大巡检指标 + Syslog + 端口镜像抓包</h2>',
        '  <p>资深工程师手机半夜很少响，靠的是日常 <strong><span class="term" data-term="syslog-inspection">Syslog 集中日志与例行巡检</span></strong> 把隐患扼杀在摇篮里：</p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>必查健康指标</th><th>健康参考状态</th><th>恶化信号与潜在风险</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>CPU / 内存利用率</strong></td><td>平时稳定低于 <code>60%</code></td><td>持续飙到 <code>90%+</code> 需警惕广播风暴、路由震荡或攻击</td></tr>',
        '      <tr><td><strong>电源 / 风扇 / 温度</strong></td><td>双电源冗余 Normal</td><td>单电源掉电或风扇停转，随时可能过热宕机</td></tr>',
        '      <tr><td><strong>光模块收光功率</strong></td><td>常见如 <code>-12 ~ -20 dBm</code></td><td>掉到 <strong><code>-29 ~ -30 dBm</code></strong> 说明光纤被折弯或端面脏了，随时闪断！</td></tr>',
        '      <tr><td><strong>接口 CRC 错包数</strong></td><td>长期保持 <code>0</code> 或不增长</td><td>持续飙升往往意味着网线接触不良、光衰过大或双工不匹配</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <p>当某台服务器偶发丢包却查不出原因时，绝不能拔断主光纤串笔记本！标准做法是开启 <strong><span class="term" data-term="port-mirroring">端口镜像</span></strong>，把业务口流量悄悄复制一份送到接了 Wireshark 的<strong>观察口（observe-port）</strong>，对业务<strong>零干扰</strong>即可看清报文死在哪一步。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🧭 二、老中医看病法：<span class="term" data-term="structured-troubleshoot">结构化排障六步法</span>与三大战术</h2>',
        '  <ol>',
        '    <li><strong>① 报告故障：</strong>问清谁受影响、什么时候开始、之前做过什么变更。</li>',
        '    <li><strong>② 收集信息：</strong>看 Syslog 日志、光衰、CRC、路由与邻居状态（先收集，别急着敲配置！）。</li>',
        '    <li><strong>③ 列可能原因：</strong>结合症状按概率列出嫌疑清单。</li>',
        '    <li><strong>④ 逐一验证排错：</strong><strong>铁律——一次只改一个变量！</strong>无效就先还原再试下一个。</li>',
        '    <li><strong>⑤ 业务验证恢复：</strong>不光看 ping 通，要让业务方实测核心应用正常。</li>',
        '    <li><strong>⑥ 复盘归档文档：</strong>写清根因、修复步骤和预防措施，防止下次再踩同一个坑。</li>',
        '  </ol>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🧰 现场三大破案战术</div>',
        '    <p><strong>自底向上法</strong>（查灯 → 光衰/网线 → MAC/VLAN → IP → 路由 → 应用）；<strong>分治折半法</strong>（从长链路正中间砍一刀 Ping 测，瞬间排除一半故障范围）；<strong>对比配置法</strong>（拿正常分支和故障分支做 <code>diff</code>，一眼揪出漏敲的一行命令）。</p>',
        '  </div>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：巡检光衰/错包 + 无损端口镜像抓包</h3>',
        '  <div class="cli-line"><code>&lt;SW1&gt; display transceiver diagnosis interface GE0/0/1</code><div class="cli-view-tag">用户视图 · 查看光模块收发光功率（dBm）、温度与电压</div></div>',
        '  <div class="cli-line"><code>&lt;SW1&gt; display interface GE0/0/1</code><div class="cli-view-tag">用户视图 · 重点盯住 Input Errors / CRC 错包计数是否持续上涨</div></div>',
        '  <div class="cli-line"><code>[SW1] observe-port 1 interface GE0/0/24</code><div class="cli-view-tag">系统视图 · 把接 Wireshark 电脑的口设为 1 号观察口</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>observe-port 1</b> 定义 1 号观察口</span><span class="cli-word-chip"><b>interface GE0/0/24</b> 抓包电脑所接端口</span></div>',
        '  <div class="cli-line"><code>[SW1-GigabitEthernet0/0/1] port-mirroring to observe-port 1 both</code><div class="cli-view-tag">业务口视图 · 无损复制进出双向报文（反悔加 undo）</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>port-mirroring</b> 开启镜像</span><span class="cli-word-chip"><b>both</b> 同时抓入向和出向</span></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：为什么排查故障时严禁「同时改 VLAN、OSPF 和 ACL 三个地方」？</strong><br/>A：哪怕改完误打误撞通了，你也不知道到底是谁修好的，更可能引入新的隐藏故障！严格执行<strong>单变量验证</strong>，每次只动一个地方，不行就立刻 <code>undo</code> 退回。</p>',
        '  <p><strong>Q2：观察口（接抓包电脑的 <code>GE0/0/24</code>）还能继续给普通员工办公上网用吗？</strong><br/>A：不建议！观察口只用来单向接收被复制过来的镜像流量，可能会跑满带宽；工程上必须给抓包电脑留一个独立的专用观察口，且抓包排障结束后记得 <code>undo</code> 撤销镜像释放交换机资源。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🎯 一页纸带走卡片</h3>',
        '  <ul>',
        '    <li>例行巡检盯紧四大件：<strong>CPU/内存、电源风扇温度、光模块收光功率（警惕 <code>-30 dBm</code> 光衰）、CRC 错包</strong>。</li>',
        '    <li>偶发疑难抓包靠<strong><span class="term" data-term="port-mirroring">端口镜像</span></strong>（<code>observe-port</code> + <code>port-mirroring both</code>），零干扰不拔线。</li>',
        '    <li>遇事走完<strong>六步结构化排障闭环</strong>（一次只改一个变量），灵活组合自底向上 / 分治折半 / 对比配置。</li>',
        '  </ul>',
        '  <p class="next-preview">👉 <strong>全站最终课预告（A6-2）：</strong>凌晨 01:00 给医院换核心交换机，怎么做到零事故？解锁<strong>基线快照、业务冒烟与超时果断回退</strong>的铁血纪律，迎来 71 课大通关！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-6-1-ops-troubleshoot",
      vizIntro: "5 步浏览巡检预警仪表盘、Syslog 告警、端口镜像无损抓包原理、六步排障闭环与三大定位战术。",
      labId: "lab-adv-6-1-ops-troubleshoot",
      labIntro: "从巡检表里揪出快坏掉的光模块、在不拔线前提下配通双向端口镜像，并按单变量原则锁定真实丢包根因！",
      quizzes: [
        {
          q: "1. 在例行巡检时，你发现核心交换机某光口收光功率从正常的 `-14 dBm` 持续恶化到了 `-29.5 dBm`，且 `CRC` 错包计数不断上涨。最应该采取的动作是？",
          options: [
            "只要现在 ping 还不完全断，就假装没看见",
            "立刻记录预警，在低峰窗口期清洁光纤端面或提前更换光模块/跳纤，把隐患消灭在断网前",
            "连续重启交换机十次",
            "把观察口带宽调小"
          ],
          answer: 1,
          explain: "收光功率逼近接收灵敏度下限（如 -29.5 dBm）伴随 CRC 错包上涨，是光纤弯折、端面污染或光模块老化的典型前兆，应提前预防性处理！"
        },
        {
          q: "2. 生产网某核心业务口偶发丢包，你想抓取真实报文用 Wireshark 分析且绝不能中断业务，最标准的做法是？",
          options: [
            "趁同事没注意拔下光纤串联一台集线器抓包",
            "配置端口镜像（`observe-port` 与 `port-mirroring`），把业务口流量无干扰复制一份送到抓包观察口",
            "将交换机恢复出厂设置",
            "把该接口从 Trunk 改成 Access"
          ],
          answer: 1,
          explain: "端口镜像通过交换芯片硬件复制流量到专用观察口，对正常业务转发零干扰，是定位偶发疑难杂症的标准手段。"
        },
        {
          q: "3. 关于「结构化故障排除」的核心纪律，下列做法最专业的是？",
          options: [
            "一接到报修不看日志，直接同时修改 OSPF、VLAN 和 ACL",
            "按「报告→收集信息→列原因→单变量逐一验证→验证恢复→复盘归档」执行，无效改动先还原再试下一个",
            "先断电重启全部设备看运气",
            "故障恢复后无需记录文档直接下班"
          ],
          answer: 1,
          explain: "排障大忌是同时乱改多个变量。单变量验证 + 完整六步闭环才能准确锁定根因并沉淀团队经验。"
        },
        {
          q: "4. 一条横跨 6 台路由器的长链路突然不通，你先从正中间的第 3 台路由器分别向两端 Ping 测试，瞬间排除了左半边故障范围。这种排查战术称为？",
          options: [
            "自底向上法",
            "分治折半法",
            "配置备份法",
            "暴力重启法"
          ],
          answer: 1,
          explain: "从链路或协议栈的中间切一刀快速缩小一半排查范围，正是经典的「分治折半法」。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * A6-2：生产网割接四阶段（基线快照 → 窗口实施 → 冒烟验证 → 超时一键回退）
     * ====================================================================== */
    {
      id: "adv-6-2-cutover",
      order: 26.2,
      code: "A6-2",
      stage: "HCIP-Adv",
      badgeClass: "badge-hcip-adv",
      duration: "约 16 分钟",
      sourceRef: "HCIP-Datacom Advanced R&S V1.0 · 第6章 网络日常运维、结构化排障与生产网割接（24%）",
      title: "深夜给医院换心脏的铁血纪律 —— 生产网割接四阶段（基线快照 → 窗口实施 → 冒烟验证 → 超时一键回退）",
      subtitle: "全站 71 课大收官！把「凌晨 2 点给正在跑业务的核心网动手术」做成零事故工程，从做题家蜕变为定海神针！",
      oneGoal: "一句话目标：死守生产网割接四阶段铁律（拍基线快照 + 窗口实施 + 业务冒烟 + 到红线果断一键回退），完成全站 4 阶段 71 课通关！",
      learnHtml: [
        '<div class="recap-box">',
        '  <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>',
        '  <p>在 <strong>A6-1</strong>，我们学会了日常预防性巡检、端口镜像抓包和六步结构化排障。现在来到工程师职业生涯里<strong>心跳最快、责任最重的一晚</strong>：<strong>凌晨 01:00 给正在24小时运转的医院/银行更换核心交换机（生产网割接）！</strong> 如果没有铁血纪律，一个漏敲的命令就能让全城挂号窗口清晨瘫痪上热搜。</p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌙 一、<span class="term" data-term="cutover-rollback">生产网割接</span>四阶段铁血纪律</h2>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>割接阶段</th><th>核心必做清单</th><th>违反铁律的灾难后果</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><strong>① 准备与基线快照</strong></td><td>撰写评审通过的《割接方案》、保存配置备份、采集<strong>基线快照</strong>（路由总数、OSPF/BGP 邻居、光衰、关键业务测试）、准备<strong>一键回退脚本</strong>与<strong>最晚回退红线（如 02:30）</strong></td><td>割接完不知道原来有几条路由，出了事根本没法比对和回退！</td></tr>',
        '      <tr><td><strong>② 窗口期分步实施</strong></td><td>选深夜低峰窗口（<code>01:00~03:00</code>），<strong>双人复核</strong>（「一人敲命令，一人念步骤确认」），分步执行变更</td><td>白天高峰期切光纤直接酿成重大停摆事故</td></tr>',
        '      <tr><td><strong>③ 业务冒烟验证</strong></td><td>逐项对比基线快照（路由数、邻居 Full/Established）<strong>并请业务部门实测挂号/支付/数据库</strong></td><td>光看「ping 通了」就宣布收工，天亮医院门诊全瘫！</td></tr>',
        '      <tr><td><strong>④ 回退红线决断</strong></td><td>时钟到达预设红线（如 <code>02:30</code>）仍未确证恢复，<strong>绝不赌运气硬扛，立刻果断执行一键回退！</strong></td><td>恋战瞎试到早 8 点开诊，升级为灾难级生产事故</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏥 生活类比：外科医生的心脏搭桥手术</div>',
        '    <p>医生绝不会不等体检直接划开胸膛！术前必拍全套 CT（<strong>基线快照</strong>）、备好血袋和急救方案（<strong>配置备份 + 一键回退脚本</strong>）；缝合后必测心跳血压确认正常（<strong>业务冒烟</strong>）；一旦遇到不可控大出血且接近安全时限（<strong>回退红线</strong>），立刻按预案止血保命，绝不在手术台上瞎试偏方！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>⏰ 二、零跳跃推演：医院凌晨 01:00~03:00 割接时间轴</h2>',
        '  <ul>',
        '    <li><strong>22:00（割接前准备）：</strong>保存旧核心配置、导出路由表统计与 OSPF/BGP 邻居基线快照、核验回退光纤标签与脚本。</li>',
        '    <li><strong>01:00（窗口开启）：</strong>通知值班室进入割接期，双人复核按步骤切换光纤与配置。</li>',
        '    <li><strong>01:45（冒烟验证）：</strong>发现 <code>display bgp peer</code> 已恢复，但住院部收费数据库连不上！</li>',
        '    <li><strong>02:32（越过 02:30 红线！）：</strong>暂未定位到确定根因。<strong>总指挥拍板：立刻停止排查，执行一键回退脚本恢复旧核心！</strong> 02:45 医院业务全面恢复，白天再复盘日志、改好方案择期割接。</li>',
        '  </ul>',
        '</div>',

        '<div class="cli-decode-card">',
        '  <h3>💻 华为命令逐词拆解：割接前基线快照与差异核对</h3>',
        '  <div class="cli-line"><code>&lt;CORE&gt; save</code><div class="cli-view-tag">用户视图 · 动手前先保存当前稳定运行配置</div></div>',
        '  <div class="cli-line"><code>&lt;CORE&gt; display ip routing-table statistics</code><div class="cli-view-tag">记录割接前路由协议总数基线，割接后逐项比对</div></div>',
        '  <div class="cli-words"><span class="cli-word-chip"><b>routing-table</b> 路由表</span><span class="cli-word-chip"><b>statistics</b> 各协议数量统计</span></div>',
        '  <div class="cli-line"><code>&lt;CORE&gt; display ospf peer brief</code> &nbsp;/&nbsp; <code>&lt;CORE&gt; display bgp peer</code><div class="cli-view-tag">拍下所有动态邻居基线快照，确认割接后零掉线</div></div>',
        '  <div class="cli-line"><code>&lt;CORE&gt; compare configuration</code><div class="cli-view-tag">核对当前运行配置与已保存启动配置的全部差异</div></div>',
        '</div>',

        '<div class="qa-box">',
        '  <h3>❓ 小白灵魂发问 Q&amp;A</h3>',
        '  <p><strong>Q1：回退了是不是说明这次割接「很丢人、白忙活了」？</strong><br/>A：恰恰相反！<strong>能按红线果断无损回退，是顶级运维团队专业与成熟的标志！</strong> 留得青山在（清晨业务照常运转），白天从容分析日志就能把第二次割接做成 100% 满分。</p>',
        '  <p><strong>Q2：既然设备之间 <code>ping</code> 全通了，为啥还要叫业务部门大清早起来做「冒烟测试」？</strong><br/>A：<code>ping</code> 通只证明三层网络可达，没法证明防火墙没误拦数据库端口、ACL 没漏放行应用协议、或者光衰过大导致大包应用超时！只有真实业务跑通，割接才算真正成功。</p>',
        '</div>',

        '<div class="key-takeaway">',
        '  <h3>🏆 一页纸带走卡片 &amp; 全站 71 课圆满通关！</h3>',
        '  <ul>',
        '    <li>割接前必做两件事：<strong>采集基线快照</strong>（对比标准）+ <strong>备份配置与一键回退脚本</strong>（救命安全绳）。</li>',
        '    <li>割接验收绝不只看 <code>ping</code> 通，必须做<strong>基线对比 + 真实业务冒烟测试</strong>。</li>',
        '    <li>死守<strong>最晚回退时间红线</strong>：超时仍未确证恢复，立刻果断回退保护早高峰业务！</li>',
        '  </ul>',
        '  <p class="next-preview">🎉 <strong>恭喜你圆满通关「数通小白成长营」全部 4 阶段 · 30 模块 · 71 节零基础保姆级微课！</strong>从第一次看懂网线与 IP，到独立推演 MPLS VPN 双层标签和深夜零事故割接，你已经完成了从纯小白到准 HCIP-Datacom 架构师的完整跨越！</p>',
        '</div>'
      ].join("\n"),
      vizId: "viz-adv-6-2-cutover",
      vizIntro: "5 步沉浸式体验医院核心交换机深夜割接时间轴：基线快照 → 窗口双人切换 → 冒烟对比 → 红线警报 → 果断回退保业务！",
      labId: "lab-adv-6-2-cutover",
      labIntro: "担任医院凌晨 01:00 割接总指挥！备齐基线与回退脚本、选对窗口期、识破「仅 ping 通就收工」陷阱，并在 02:32 越过红线时做出最负责的工程决断！",
      quizzes: [
        {
          q: "1. 在正式实施生产网核心交换机割接前，最不可或缺的两项准备工作是？",
          options: [
            "提前清空旧设备配置并剪断冗余光纤",
            "采集网络基线快照（路由总数、邻居状态、光衰等）并准备好经验证的配置备份与一键回退脚本",
            "选在周一上午 10 点业务最高峰动手",
            "提前关闭全网 Syslog 日志告警"
          ],
          answer: 1,
          explain: "没有基线快照就没有验收对比依据，没有备份与一键回退脚本就等于高空走钢丝不系安全绳，这两项是零事故割接的生命线。"
        },
        {
          q: "2. 医院核心网割接窗口为 `01:00 ~ 03:00`，约定最晚回退红线为 `02:30`。当前时间 `02:32`，住院部收费数据库仍异常且根因未明。总指挥最正确的决策是？",
          options: [
            "赌运气继续熬夜排查直到早 8 点门诊开诊",
            "立刻叫停变更并执行提前备好的一键回退预案，先恢复医院旧业务，白天复盘后再择期割接",
            "直接把核心设备断电重来",
            "让所有窗口改为手工记账"
          ],
          answer: 1,
          explain: "敬畏生产网的最高准则就是严守回退红线。超过预设时间仍无法确证恢复时，必须果断回退保护清晨业务运转，绝不恋战硬扛。"
        },
        {
          q: "3. 割接切换完成后，工程师发现全网核心之间 `ping` 测试全部通畅，此时正确的收尾动作是？",
          options: [
            "直接宣布割接成功并下班睡觉",
            "逐项比对割接前基线快照，并协同业务部门完成挂号、支付、数据库等核心应用的冒烟测试",
            "顺手把未保存的配置直接清空",
            "删除所有回退脚本和割接文档"
          ],
          answer: 1,
          explain: "ping 通只代表基础网络可达，无法排除 ACL/防火墙误拦端口或应用层超时。只有对比基线并完成真实业务冒烟测试，才算验收通过。"
        },
        {
          q: "4. 华为设备上用于核对「当前正在运行的配置」与「已保存启动配置」之间全部差异的常用命令是？",
          options: [
            "compare configuration",
            "reset saved-configuration",
            "display transceiver",
            "undo port-mirroring"
          ],
          answer: 0,
          explain: "`compare configuration` 能一眼列出未保存的变更差异，防止割接后忘敲 save 或误删关键命令。"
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
