/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 1 章细粒度保姆微课（1-1 ~ 1-4）
 * 严格零跳跃顺序：1-1 MAC与交换机(+PPP) → 1-2 IPv4与子网掩码 → 1-3 VLSM手把手子网划分 → 1-4 ARP与默认网关换信封
 */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "ethernet-frame",
      term: "以太网数据帧 (Ethernet Frame)",
      aliases: ["数据帧", "Frame", "以太网帧"],
      full: "Ethernet II Frame（局域网数据链路层封装格式）",
      stage: "HCIA",
      oneLiner: "数据到了第 2 层（数据链路层）被装进的“跑腿小信封”，主要写着：收件 MAC 地址（6 字节）+ 寄件 MAC 地址（6 字节）+ 里面装的是啥类型（如 IPv4=0x0800）+ 数据本体 + 末尾防破损校验码 FCS。",
      analogy: "就像办公室内部的「工位传阅牛皮纸袋」——正面只写“从 1 号工位送到 5 号工位”，交换机只看袋面，不拆开看里面的合同。"
    },
    {
      key: "flooding",
      term: "交换机泛洪 (Flooding)",
      aliases: ["泛洪", "未知单播", "Flood"],
      full: "Switch Flooding（除接收口外全员广播转发）",
      stage: "HCIA",
      oneLiner: "当交换机查自己的 MAC 地址表，发现不认识收件人 MAC 地址（或者收件人是全 F 广播地址）时，只好把帧复制一份，从「除了进门那个口以外的所有同网口」全都发出去——就叫泛洪！",
      analogy: "收发室刚开学谁都不认识，拿到给“小李”的纸条，只好大喊：“除刚递纸条的 1 号座外，谁是小李请接纸条！”"
    },
    {
      key: "broadcast-mac",
      term: "广播 MAC 地址 (FF-FF-FF-FF-FF-FF)",
      aliases: ["广播MAC", "FF-FF-FF-FF-FF-FF", "全F"],
      full: "Broadcast MAC Address (48 bits all 1s)",
      stage: "HCIA",
      oneLiner: "48 位二进制全为 1（每 4 位一个 F，总共 12 个 F），意思是“给本局域网里每一台电脑大喇叭喊话，人人都必须听一下”。ARP 查人、DHCP 领 IP 都要用到它！",
      analogy: "就像办公室大喇叭广播“全体起立！”，每个人听完看看是不是喊自己，不是自己就无视扔掉。"
    },
    {
      key: "ppp-protocol",
      term: "广域网 PPP 点对点协议",
      aliases: ["PPP", "LCP", "PAP", "CHAP", "NCP", "IPCP"],
      full: "Point-to-Point Protocol（点对点链路封装协议）",
      stage: "HCIA",
      oneLiner: "HCIA V2.0 第 1 章重点：两台路由器通过串口/专线一对一连着时，线另一头只有唯一对手，根本不用 MAC 地址！直接跑轻量的 PPP 协议，分三步：LCP 握手定参数 → PAP（明文）/ CHAP（加密挑战）验身份 → NCP/IPCP 协商 IP 地址。",
      analogy: "就像两个密室之间的一根专属对讲机直线——话筒拿起来对面一定是唯一搭档，不用喊名字（MAC），只要对一下暗号（CHAP 密码）就能直接开聊！"
    },
    {
      key: "private-ip",
      term: "私网 IP 与公网 IP",
      aliases: ["私网IP", "公网IP", "RFC 1918", "192.168", "10.0.0.0", "172.16"],
      full: "Private IP Addresses (RFC 1918) vs Public IP Addresses",
      stage: "HCIA",
      oneLiner: "全球只有 43 亿个 IPv4 不够每人分一个，所以规定了三段“企业/家庭内部免费随便用、不许直接上公网”的私网地址：`10.0.0.0~10.255.255.255`、`172.16.0.0~172.31.255.255`、`192.168.0.0~192.168.255.255`。出公网时再通过 NAT 借用公司公网 IP！",
      analogy: "私网 IP 就像每家公司内部自己的「工位号（如 101、102）」——你家公司和隔壁公司都能叫 101 互不打架，但寄对外快递必须换成全国唯一的公司街道地址（公网 IP）！"
    },
    {
      key: "network-broadcast-addr",
      term: "网络地址与广播地址（为什么减 2）",
      aliases: ["网络地址", "广播地址", "可用IP", "减2"],
      full: "Network Address (host bits all 0) & Broadcast Address (host bits all 1)",
      stage: "HCIA",
      oneLiner: "每个网段里有两个保留号码绝不能配给电脑：主机位「全为 0」的叫网络地址（代表整个小区总名字，如 `.0`）；主机位「全为 1」的叫广播地址（全小区大喇叭，如 `.255`）。所以可用电脑 IP 永远等于总地址数减 2！",
      analogy: "一栋楼有 000~255 共 256 个号牌：000 号贴在大门上当「楼名牌」，255 号装在楼顶当「大喇叭」，真正能住人的房间只剩 001~254 共 254 间！"
    },
    {
      key: "cidr-prefix",
      term: "CIDR 斜杠记法 (/24, /26)",
      aliases: ["CIDR", "斜杠记法", "/24", "/26", "前缀长度"],
      full: "Classless Inter-Domain Routing Prefix Notation",
      stage: "HCIA",
      oneLiner: "写 `255.255.255.0` 太啰嗦了！数一数它换算成二进制后左边连续有几个 `1`（24 个），直接简写成 `/24` 挂在 IP 后面（如 `192.168.1.10/24`）——既短又清楚！",
      analogy: "就像身份证省市区缩写：不写“连续 24 盏红灯亮着 + 8 盏灯灭着”，直接写 `/24` 一眼知道前 24 位是小区名！"
    },
    {
      key: "arp",
      term: "ARP 地址解析协议",
      aliases: ["ARP", "ARP表", "ARP缓存", "arp"],
      full: "Address Resolution Protocol（根据已知 IP 查出对方 MAC）",
      stage: "HCIA",
      oneLiner: "你只知道对方 IP 地址（如网关 `192.168.1.1`），但写外层信封需要填对方 MAC 地址！ARP 就发一个广播大喊：“谁是 `192.168.1.1`？快把你的 MAC 告诉我！”对方单播回复后，电脑把结果记进本地 ARP 缓存表，下次直接用！",
      analogy: "你手里只有新同事的「工位门牌号（IP）」，不知道他的「姓名工牌（MAC）」，就在大厅喊一嗓子：“坐 1 号工位的那位，你叫啥名字？”对方应一声，你记进通讯录！"
    },
    {
      key: "gratuitous-arp",
      term: "免费 ARP (Gratuitous ARP)",
      aliases: ["免费ARP", "地址冲突", "GARP"],
      full: "Gratuitous ARP（IP 冲突检测与缓存刷新）",
      stage: "HCIA",
      oneLiner: "电脑刚连上网络领到 IP 时，会故意发一个「源 IP 和目的 IP 都写自己」的 ARP 广播：“这屋里有没有人也在用 `192.168.1.10`？”如果真有人回话，电脑立刻弹窗“IP 地址冲突”避免撞车！",
      analogy: "刚进教室看到空座位，坐下前先问一嗓子“这椅子有人坐吗？”——没人应就安心坐稳，有人喊“我的！”就赶紧换座位。"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 1-1：以太网帧、MAC 身份证、交换机自学习（+ 广域网 PPP）
     * ====================================================================== */
    {
      id: "hcia-1-1-mac-switch",
      order: 1.1,
      code: "1-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 14 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第1章/第3章 数据通信基础与交换机自学习",
      title: "同一个房间怎么传消息？—— 以太网帧、MAC 身份证与交换机自学习",
      subtitle: "零跳跃揭秘二层局域网：电脑的终身身份证长什么样、交换机刚通电时“两眼一抹黑”怎么越干越聪明，以及专线 PPP 封装",
      oneGoal: "一句话目标：看懂 48 位十六进制 MAC 地址，会手工推演交换机「记源 MAC → 查目的 MAC → 泛洪/单播/丢弃」全过程，并分清局域网以太网与广域网 PPP。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>在阶段 0 里，我们已经学会了：交换机靠<strong>双绞线</strong>连起同一个办公室的电脑（0-1），电脑底层是<strong>十六进制/二进制</strong>（0-2），数据到了第 2 层叫<strong>数据帧</strong>（0-3），也会在华为黑框里进房间敲 <code>display</code> 和 <code>save</code>（0-4）。今天正式进入 HCIA V2.0 第一课：<strong>两台电脑插在同一台交换机上，还没学 IP 地址，怎么先精准把消息递过去？</strong></p>
        </div>

        <div class="story-block">
          <h2>🪪 一、每张网卡出厂刻死的「终身身份证」：MAC 地址</h2>
          <p>
            你买回家一台笔记本或一台打印机，只要它能插网线或连 Wi-Fi，它的网卡芯片上就出厂烧死了一串全球唯一的 <span class="term" data-term="mac">MAC 地址</span>（比如 <code>54-89-98-1A-2B-3C</code>）。还记得 0-2 课学的十六进制吗？它其实就是 <strong>48 位二进制</strong>（6 字节），用十六进制每 2 位一隔写成 <strong>12 个字符</strong>！
          </p>
          <p>
            • <strong>前 6 个字符（如 <code>54-89-98</code>）：</strong>厂商编号（OUI），比如华为设备很多是 <code>00-E0-FC</code> 开头的，看一眼就知道是谁家造的。<br/>
            • <strong>后 6 个字符（如 <code>1A-2B-3C</code>）：</strong>该厂家生产的流水线编号。<br/>
            • <strong>特殊广播号 <span class="term" data-term="broadcast-mac">FF-FF-FF-FF-FF-FF</span>：</strong>12 个 F（48 位全 1），代表“给同一个办公室里<strong>所有人</strong>喊大喇叭”！
          </p>
        </div>

        <div class="story-block">
          <h2>📒 二、零跳跃推演：交换机刚开机啥也不认识，怎么越用越聪明？</h2>
          <p>
            当电脑发消息时，第 2 层会给内容套上一个 <span class="term" data-term="ethernet-frame">以太网数据帧</span> 信封：正面写着 <code>寄件 MAC</code> 和 <code>收件 MAC</code>。交换机脑子里有一张白纸——<span class="term" data-term="mac-table">MAC 地址表</span>，平时每收到一个帧就死板地做<strong>“一记一查”两步</strong>：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>来包顺序</th><th>发生了什么（假设 A=1口, B=2口, C=3口）</th><th>交换机动作 ①：看源 MAC 记笔记</th><th>交换机动作 ②：看目的 MAC 怎么办</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>第 1 帧</strong></td>
                <td>A（<code>MAC-A</code>）第一次发给 B（<code>MAC-B</code>）</td>
                <td>学到：<code>MAC-A → 1号口</code>（记进表！）</td>
                <td>表里没 <code>MAC-B</code> → <strong><span class="term" data-term="flooding">泛洪</span></strong>：往 2、3 号口全发（不往进门的 1 口回发！）</td>
              </tr>
              <tr>
                <td><strong>第 2 帧</strong></td>
                <td>B 收到后回复给 A（<code>MAC-B → MAC-A</code>）</td>
                <td>学到：<code>MAC-B → 2号口</code>（表越来越全！）</td>
                <td>表里查到了 <code>MAC-A</code> 在 1 号口 → <strong>精准单播</strong>直发 1 口，C 完全不被打扰！</td>
              </tr>
              <tr>
                <td><strong>第 3 帧</strong></td>
                <td>假如 1 口下面接了个旧分线器，发来同口互传</td>
                <td>刷新 <code>MAC-A → 1号口</code> 计时器</td>
                <td>发现目的也在进门的 1 号口 → 直接<strong>丢弃</strong>，不占多余带宽！</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">⏰ 小细节：MAC 表不是刻在石头上的！</div>
            <p>如果小王把电脑拔下来搬去 8 号工位插上，交换机怎么不发错？因为 MAC 表每一行都有<strong>默认 300 秒（5 分钟）老化倒计时</strong>；只要电脑一说话，旧记录立刻刷新到新网口，没人说话满 5 分钟自动擦除！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔗 三、HCIA V2.0 第 1 章必看：广域网点对点专线不用 MAC，用 PPP！</h2>
          <p>
            以太网交换机连接着几十台电脑，必须写 MAC 区分谁是谁。但如果两台路由器拉了一根<strong>点对点广域网专线/串口线</strong>（线那头永远只有唯一的另一台路由器），还要写 12 个字符的 MAC 地址就太啰嗦了！于是就用更轻量的 <span class="term" data-term="ppp-protocol">PPP（点对点协议）</span>，连线时走三步：
          </p>
          <p>
            1. <strong>LCP（链路控制协议）：</strong>先握手商量线缆参数（比如最大包长 MTU）；<br/>
            2. <strong>身份认证（可选，防蹭线）：</strong><code>PAP</code>（两次握手，<strong>明文发密码</strong>，不安全）或 <code>CHAP</code>（三次握手，发随机数做哈希加密比对，<strong>更安全！</strong>）；<br/>
            3. <strong>NCP / IPCP（网络控制协议）：</strong>商量双方要用的 IP 地址，全部 OK 就能通数据啦！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在华为 YunShan OS 上偷看交换机的 MAC 地址表</div>
          <pre class="cli-decode-code">&lt;SW1&gt; display mac-address</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>&lt;SW1&gt;</code> 用户视图大厅（只看命令在这敲）</span>
            <span class="cli-word-chip"><code>display</code> 显示、查看（简写 <code>dis</code>）</span>
            <span class="cli-word-chip"><code>mac-address</code> 交换机学到的 MAC 地址表</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">想清空重新观察它学习？在 <code>&lt;SW1&gt;</code> 敲 <code>reset mac-address dynamic</code>（把动态学来的记录全擦掉）。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：交换机泛洪（Flooding）时，会不会把数据包原路退回进来的那个网口？</div>
            <div class="qa-a">绝对不会！那叫“自己喊给自己听”，会立刻引发混乱。泛洪的铁律永远是：<strong>除了进来的那个接口之外</strong>，向其他所有同网段/同 VLAN 接口转发。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：广播帧 <code>FF-FF-FF-FF-FF-FF</code> 会不会也会触发泛洪？</div>
            <div class="qa-a">会的！因为广播帧的目的 MAC 代表“本房间所有人”，所以交换机每次收到都会往除进门外的所有同网段端口转发一份。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：PPP 里的 PAP 和 CHAP 哪个更安全？考试常考吗？</div>
            <div class="qa-a"><strong>CHAP 更安全</strong>，非常常考！PAP 直接把账号密码明文扔线上传（容易被抓包偷看）；CHAP 用三次握手发随机挑战码做加密运算，密码本身<strong>绝不在网上裸奔</strong>！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>MAC 地址</strong>是网卡 48 位（12 个十六进制字符）出厂身份证；全 F（<code>FF-FF-FF-FF-FF-FF</code>）是全屋广播号。<br/>
          2. 交换机每收一帧只做两步：<strong>先记源 MAC 到进门口（学）</strong>，再查目的 MAC（查到 → <strong>单播</strong> / 查不到或广播 → <strong>泛洪</strong> / 同口 → <strong>丢弃</strong>）。<br/>
          3. 点对点广域网专线不认 MAC，用 <strong>PPP（LCP → PAP/CHAP → NCP）</strong>，其中 <strong>CHAP 加密认证比 PAP 明文更安全</strong>。<br/>
          <em>👉 下节课（1-2）预告：光有房间内的 MAC 身份证出不了大门！来认识跨城市通用的门牌号——<strong>IPv4 地址和子网掩码</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-mac-switch",
      vizIntro: "点击步骤按钮，盯着交换机脑子里的「MAC 地址表」从空白开始一步步长满记录，亲眼看它如何从第 1 次泛洪变身精准单播，并对比点对点 PPP！",
      labId: "lab-hcia-mac-switch",
      labIntro: "「当一回人形交换机」！3 轮真实来包，由你亲自决定：先把哪个源 MAC 记到几号口？再决定单播、泛洪还是丢弃？做错了马上用大白话告诉你哪一步忘了！",
      quizzes: [
        {
          q: "交换机 SW1 的 MAC 地址表目前是**完全空白**的。1 号口连接的电脑 A（`MAC-A`）向 2 号口的电脑 B（`MAC-B`）发了第 1 个数据帧，SW1 会怎么做？",
          options: [
            "直接丢弃这个帧，因为表里没有记录",
            "把 **`MAC-A → 1号口`** 记进表里，因为不认识 `MAC-B`，把帧**泛洪**发往除 1 号口外的所有同网段网口",
            "把 `MAC-B → 1号口` 记进表里，再原路退回给 A",
            "直接问百度服务器 `MAC-B` 在哪里"
          ],
          answer: 1,
          explain: "交换机永远“先记源 MAC（`MAC-A → 1口`），再查目的 MAC”。查不到 `MAC-B` 就向除进门 1 号口外的其他同网段端口泛洪！"
        },
        {
          q: "一台以太网设备出厂自带的 MAC 地址一共有多少位二进制、通常写成多少个十六进制字符？",
          options: [
            "32 位二进制 / 4 段十进制",
            "48 位二进制 / 12 个十六进制字符（如 `54-89-98-1A-2B-3C`）",
            "128 位二进制 / 8 组冒号分隔",
            "8 位二进制 / 2 个字符"
          ],
          answer: 1,
          explain: "IPv4 是 32 位，IPv6 是 128 位，而 MAC 地址固定是 **48 位二进制**（6 字节 = 12 个十六进制字符）！"
        },
        {
          q: "交换机收到一个目的 MAC 地址为 `FF-FF-FF-FF-FF-FF` 的数据帧时，这代表什么含义？",
          options: [
            "网卡坏掉了，直接丢弃",
            "这是一个**全网广播帧**，交换机必须泛洪转发给除接收口外的所有同网段设备",
            "这是加密视频会议专用地址",
            "只发给 1 号口连接的那台打印机"
          ],
          answer: 1,
          explain: "`FF-FF-FF-FF-FF-FF` 是 48 位全为 1 的广播 MAC 地址，意为“喊本局域网里每一台设备都听一下”。"
        },
        {
          q: "在广域网点对点串行专线中，使用 PPP 协议做身份认证时，`CHAP` 相比 `PAP` 最大的优势是？",
          options: [
            "CHAP 不需要设置密码",
            "PAP 是明文直接发送密码（易被窃听），**CHAP 通过三次握手和加密哈希比对验证身份，更安全**",
            "CHAP 可以让双绞线传输距离超过 100 公里",
            "PAP 只能用于 Wi-Fi 无线网"
          ],
          answer: 1,
          explain: "记住 PPP 三步：`LCP`（建链）→ `PAP/CHAP`（认证）→ `NCP/IPCP`（协商 IP）。其中 `CHAP` 不在网线上明文传密码，安全性远高于 `PAP`。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 1-2：IPv4 32 位真相、子网掩码按位与、公私网与特殊地址
     * ====================================================================== */
    {
      id: "hcia-1-2-ipv4-mask",
      order: 1.2,
      code: "1-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2章 IPv4 地址基础与子网掩码",
      title: "给每台电脑发门牌号 —— IPv4 32 位真相、子网掩码“划线尺”与公私网",
      subtitle: "一次搞透网络世界最核心的门牌规则：为什么每段是 0~255、子网掩码怎么切开“小区名”和“户号”、为什么头尾两个号不能用",
      oneGoal: "一句话目标：会用子网掩码判断两台电脑是不是同网段邻居，分清公私网 IP，牢记网络地址（全 0）与广播地址（全 1）不能分给电脑。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 有了 MAC 为什么还要发明 IP？</strong>
          <p>上节课（1-1）我们知道 MAC 身份证只管<strong>同一个办公室内部</strong>。但全球有几十亿台设备，身份证号乱序排布根本没法跨城市导航——就像快递员看你身份证号不知道你住北京还是深圳！所以我们需要一套<strong>带「省市小区层级」的现住门牌号</strong>，这就是 <span class="term" data-term="ip">IPv4 地址</span>！</p>
        </div>

        <div class="story-block">
          <h2>🏠 一、拆开 IPv4 门牌号：4 组 8 盏电灯 = 32 位二进制！</h2>
          <p>
            你肯定见过 <code>192.168.1.10</code>。其实在电脑眼里，它就是把 0-2 课学的「<strong>8 盏电灯</strong>」连续摆了 4 组（<code>4 × 8 = 32 位</code>），中间用小数点隔开写成人类好读的十进制（点分十进制）。所以每一段<strong>永远只能在 <code>0 ~ 255</code> 之间</strong>！
          </p>
          <p>
            一个 IP 地址永远被拆成两半：<strong>左边「网络位」（小区名）</strong> + <strong>右边「主机位」（楼里几号房）</strong>。问题是，光看 <code>192.168.1.10</code> 谁知道哪几位算小区名、哪几位算房号？—— 全靠旁边形影不离的 <span class="term" data-term="subnet-mask">子网掩码</span> 来划线！
          </p>
        </div>

        <div class="story-block">
          <h2>📏 二、子网掩码“划线尺”与斜杠记法（/24）</h2>
          <p>
            <span class="term" data-term="subnet-mask">子网掩码</span> 也是一串 32 位二进制，铁律是：<strong>左边连续全是 <code>1</code>（代表网络位/小区名），右边连续全是 <code>0</code>（代表主机位/房号），中间绝不允许穿插！</strong>
          </p>
          <table class="compare-table" style="text-align: center;">
            <thead>
              <tr><th>常见掩码</th><th>二进制（32 位）</th><th>左边有几个 1（<span class="term" data-term="cidr-prefix">CIDR 斜杠</span>）</th><th>小区名 vs 房号</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>255.0.0.0</code></td>
                <td><code>11111111.00000000.00000000.00000000</code></td>
                <td><strong><code>/8</code></strong></td>
                <td>前 1 段是小区 · 后 3 段是房号</td>
              </tr>
              <tr>
                <td><code>255.255.0.0</code></td>
                <td><code>11111111.11111111.00000000.00000000</code></td>
                <td><strong><code>/16</code></strong></td>
                <td>前 2 段是小区 · 后 2 段是房号</td>
              </tr>
              <tr>
                <td><code>255.255.255.0</code></td>
                <td><code>11111111.11111111.11111111.00000000</code></td>
                <td><strong><code>/24</code></strong>（最常见!）</td>
                <td>前 3 段是小区 · 最后 1 段是房号</td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>电脑怎么判断对面跟自己是不是“同小区邻居”？</strong>做一步小学逻辑——<strong>按位与（AND）</strong>：遇到掩码是 <code>1</code> 的地方照抄 IP 数字，遇到掩码是 <code>0</code> 的地方全部归零！比方说 <code>192.168.1.10/24</code> 盖上掩码得到小区名 <code>192.168.1.<strong>0</strong></code>；<code>192.168.1.50/24</code> 得到也是 <code>192.168.1.<strong>0</strong></code> → <strong>一模一样，是同屋邻居！</strong>而 <code>192.168.2.20/24</code> 得到的是 <code>192.168.2.0</code> → 不是同小区，必须找网关！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🔍 生活类比：掩码就像「镂空透明遮罩卡」</div>
            <p>把子网掩码想成一张纸片：<code>1</code>（<code>255</code>）的位置是透明窗，能直接看见你的小区名；<code>0</code> 的位置用黑纸盖住，全都当成 <code>0</code>。把两个人的门牌放进同一张遮罩卡底下比对，露出来的字一模一样，就是住在同一小区的邻居！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🚫 三、头尾两个号码不能住人！&amp; 公私网地址大揭秘</h2>
          <p>
            在 <code>192.168.1.0/24</code> 这个小区里，最后一段有 256 个号（<code>.0 ~ .255</code>），但牢记 <span class="term" data-term="network-broadcast-addr">网络地址与广播地址</span> 绝不能配给电脑：
          </p>
          <p>
            • <strong>主机位全 0（<code>192.168.1.0</code>）：</strong>网络地址（小区总牌坊名字，不能分配给某台电脑！）<br/>
            • <strong>主机位全 1（<code>192.168.1.255</code>）：</strong>广播地址（全小区大喇叭，发它等于喊所有人！）<br/>
            • <strong>真正能配给电脑/网关的可用 IP：</strong><code>192.168.1.1 ~ 192.168.1.254</code>（共 <strong><code>256 - 2 = 254</code></strong> 个！）
          </p>
          <p>
            另外，全球 IPv4 早就分完了，所以标准专门划出三段 <span class="term" data-term="private-ip">私网 IP 地址</span>，让所有家庭和公司在内网免费随便重复用（路由器出口会帮我们统一转换）：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>私网类别</th><th>私网地址范围（背下来超有用！）</th><th>常见生活场景</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>A 类私网</strong></td><td><code>10.0.0.0 ~ 10.255.255.255</code></td><td>大企业总部、云厂商机房内网</td></tr>
              <tr><td><strong>B 类私网</strong></td><td><code>172.16.0.0 ~ 172.31.255.255</code></td><td>中型企业、Docker 容器默认网段</td></tr>
              <tr><td><strong>C 类私网</strong></td><td><code>192.168.0.0 ~ 192.168.255.255</code></td><td>家里 Wi-Fi、小办公室最常见！</td></tr>
            </tbody>
          </table>
          <p style="font-size: 13.5px; color: var(--text-secondary);">顺便认两个特殊熟人：<strong><code>127.0.0.1</code></strong>（本机回环地址，Ping 它测自己网卡活没活，永远只在自己电脑肚子里打转）；<strong><code>0.0.0.0</code></strong>（代表任意未知地址，常用于缺省路由）。</p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在华为 YunShan OS 上给网口配第一个 IP 地址！</div>
          <pre class="cli-decode-code">[R1] interface GigabitEthernet 0/0/1
[R1-GigabitEthernet0/0/1] ip address 192.168.1.1 255.255.255.0
  （也可以偷懒简写掩码：ip address 192.168.1.1 24）</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>[R1-GE0/0/1]</code> 必须在接口小房间里配 IP</span>
            <span class="cli-word-chip"><code>ip address</code> 给这个口贴上 IP 门牌号</span>
            <span class="cli-word-chip"><code>192.168.1.1</code> 该接口 IP（常当网关）</span>
            <span class="cli-word-chip"><code>24</code> 等价于 <code>255.255.255.0</code></span>
            <span class="cli-word-chip"><code>undo ip address</code> 配错直接反悔删掉</span>
          </div>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我家里路由器是 <code>192.168.1.1</code>，朋友家也是 <code>192.168.1.1</code>，为什么全世界不冲突？</div>
            <div class="qa-a">因为 <code>192.168.x.x</code> 是<strong>私网 IP</strong>！它只在你自家门内有效，就像两栋不同小区都有“1 栋 101 室”一样。你访问外网时，宽带路由器会帮你临时换成电信给你的公网门牌号！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果电脑上提示“IP 地址不能设置为 192.168.1.0/24”，是为什么？</div>
            <div class="qa-a">因为 <code>/24</code> 掩码下，最后一段全为 0 的 <code>.0</code> 是<strong>网络地址（小区总名字）</strong>，全为 1 的 <code>.255</code> 是<strong>广播地址（大喇叭）</strong>，这两个保留号不能分给具体某台电脑，请挑 <code>.1 ~ .254</code>！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：<code>172.32.1.1</code> 是私网 IP 吗？</div>
            <div class="qa-a">不是！小心考试坑！B 类私网严格只到 <strong><code>172.31.255.255</code></strong>，<code>172.32.x.x</code> 已经跑到公网地址去了！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. IPv4 是 32 位二进制（4 段 <code>0~255</code>），靠<strong>子网掩码</strong>（左边全 1、右边全 0）切分「小区名」和「房号」。<br/>
          2. 每个网段头尾两个号（主机位全 0 网络地址 / 全 1 广播地址）<strong>不能配给电脑</strong>！<br/>
          3. 三段私网记死：<strong><code>10.x</code>、<code>172.16~31.x</code>、<code>192.168.x</code></strong>；<code>127.0.0.1</code> 是测自己的回环号。<br/>
          <em>👉 下节课（1-3）预告：公司有 50 人财务部、25 人研发部、2 台直连路由器，怎么把一个 <code>/24</code> 切得刚刚好不浪费？用 8 盏灯手把手教你<strong>子网划分（VLSM）</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-ipv4-mask",
      vizIntro: "点击步骤按钮，亲眼看着 `192.168.1.10` 拆成 32 位二进制，盖上 `/24` 透明划线尺算出网络地址 `.0`、可用范围 `.1~.254`、广播地址 `.255` 以及三段私网！",
      labId: "lab-hcia-ipv4-mask",
      labIntro: "「IP 地址体检官」！3 个典型的新手配错现场，由你亲手找出哪一个 IP 是非法/保留/跨网段错误！选错了会直接给出二进制原理诊断。",
      quizzes: [
        {
          q: "在子网 `192.168.1.0/24` 中，下面哪个 IP 地址 **可以合法地** 配置给办公室的一台电脑？",
          options: [
            "`192.168.1.0`（主机位全 0 的网络地址）",
            "`192.168.1.255`（主机位全 1 的广播地址）",
            "`192.168.1.100`（在可用范围 `.1 ~ .254` 之内）",
            "`192.168.1.280`（超过了最大值 255）"
          ],
          answer: 2,
          explain: "`/24` 下 `.0` 是网络地址、`.255` 是广播地址，都不能配给主机；`.280` 超出 8 位最大值 255。只有 `.1 ~ .254`（如 `.100`）合法！"
        },
        {
          q: "以下哪一个 IP 地址 **不属于** 国际标准规定的私网 IP 地址段（不能当作免费内网地址随便用）？",
          options: [
            "`10.20.30.40`",
            "`172.16.10.5`",
            "`172.32.10.5`（超过了 B 类私网 `172.31.255.255` 上限！）",
            "`192.168.88.1`"
          ],
          answer: 2,
          explain: "牢记三段私网：`10.x.x.x`、`172.16.0.0~172.31.255.255`、`192.168.x.x`。`172.32.x.x` 是公网地址，高频陷阱题！"
        },
        {
          q: "电脑 A 配的是 `192.168.10.25/24`，电脑 B 配的是 `192.168.11.25/24`，它们直接插在同一台普通二层交换机上，不配网关能直接互相通信吗？",
          options: [
            "能，因为最后一段都是 `.25`",
            "不能，因为 `/24` 掩码下 A 属于 `192.168.10.0` 网段、B 属于 `192.168.11.0` 网段，**不是同一个网段**",
            "能，因为插在同一台交换机上就一定是同网段",
            "只要把电脑重启一下就能直接通"
          ],
          answer: 1,
          explain: "判断同网段看「网络位（掩码为 1 的部分）」！`/24` 盖住前 3 段，A 是 `192.168.10`，B 是 `192.168.11`，不在同一个小区，必须经过路由器/网关才能通信。"
        },
        {
          q: "在华为设备上给接口配 IP 地址时，命令 `ip address 192.168.1.1 24` 中的数字 `24` 等价于哪种点分十进制子网掩码？",
          options: [
            "`255.255.0.0`",
            "`255.255.255.0`（左边连续 24 个 1）",
            "`255.255.255.192`",
            "`255.0.0.0`"
          ],
          answer: 1,
          explain: "每段 8 位，`/24` 就是 `8 + 8 + 8 = 24` 个连续的 1（三段 `255`）加 8 个 0（一段 `0`），即 `255.255.255.0`。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 1-3：用 8 盏灯手把手学会 VLSM 子网划分（切蛋糕不浪费）
     * ====================================================================== */
    {
      id: "hcia-1-3-subnetting",
      order: 1.3,
      code: "1-3",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2章 子网划分与 VLSM 实战计算",
      title: "不再怕数学！—— 用 8 盏电灯手把手学会 VLSM 子网划分与步长切蛋糕",
      subtitle: "全网小白最怕的“子网计算”其实只用两步小学减法：一步切分 /25、/26、/27、/30，当场就能给整家公司规划不浪费的网段！",
      oneGoal: "一句话目标：掌握「借几位 → 查掩码 → 256 减掩码 = 步长 → 可用数 = 步长 - 2」四连招，独立切出 /25、/26、/27、/30 四个黄金子网。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天为什么一定要学“切蛋糕”？</strong>
          <p>上节课（1-2）我们知道 <code>192.168.10.0/24</code> 整块有 <strong>254 个可用 IP</strong>。可如果公司有 4 个 50 人的小部门，加上 2 台路由器直连只需 <strong>2 个 IP</strong> 的专线——难道给每个部门和专线都发一整块 254 个号的大蛋糕吗？太浪费了！今天结合 0-2 课学过的「8 盏电灯」，教你用 <strong><span class="term" data-term="vlsm">VLSM 可变长子网掩码</span></strong> 按人数精准切蛋糕！</p>
        </div>

        <div class="story-block">
          <h2>🔪 一、借 1 位，翻一倍！用 8 盏电灯看懂子网划分的本质</h2>
          <p>
            记住 <code>/24</code> 掩码最后一段是 8 盏全灭的灯（<code>00000000 = 0</code>）。所谓<strong>“借位划子网”</strong>，就是从这 8 盏“房号灯”里，<strong>从左往右把几盏灯强行改成“小区名灯（点亮为 1）”</strong>：
          </p>
          <table class="compare-table" style="text-align: center;">
            <thead>
              <tr><th>借了几位？</th><th>新斜杠记法</th><th>最后一段亮灯（二进制）</th><th>十进制掩码尾数</th><th>步长（256 − 尾数）</th><th>可用主机数（步长 − 2）</th><th>适合谁？</th></tr>
            </thead>
            <tbody>
              <tr><td>借 <strong>0</strong> 位</td><td><code>/24</code></td><td><code>00000000</code></td><td><code>0</code></td><td>256</td><td><strong>254 台</strong></td><td>一整栋大楼</td></tr>
              <tr><td>借 <strong>1</strong> 位</td><td><strong><code>/25</code></strong></td><td><code><strong>1</strong>0000000</code></td><td><strong><code>128</code></strong></td><td><code>256-128 = <strong>128</strong></code></td><td><strong>126 台</strong></td><td>大部门（对半切 2 块）</td></tr>
              <tr><td>借 <strong>2</strong> 位</td><td><strong><code>/26</code></strong></td><td><code><strong>11</strong>000000</code></td><td><strong><code>192</code></strong></td><td><code>256-192 = <strong>64</strong></code></td><td><strong>62 台</strong></td><td>50 人部门（切 4 块）</td></tr>
              <tr><td>借 <strong>3</strong> 位</td><td><strong><code>/27</code></strong></td><td><code><strong>111</strong>00000</code></td><td><strong><code>224</code></strong></td><td><code>256-224 = <strong>32</strong></code></td><td><strong>30 台</strong></td><td>20~30 人小组（切 8 块）</td></tr>
              <tr><td>借 <strong>6</strong> 位</td><td><strong><code>/30</code></strong></td><td><code><strong>111111</strong>00</code></td><td><strong><code>252</code></strong></td><td><code>256-252 = <strong>4</strong></code></td><td><strong>2 台</strong></td><td>两台路由器点对点专线！</td></tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🍰 万能切蛋糕口诀：看清「步长 = 256 − 掩码尾数」，每一刀切完头尾不能用！</div>
            <p>比如想找 <code>192.168.10.0/26</code> 切出来的所有块：<br/>
            ① 查尾数：<code>/26</code> 是前 2 盏灯亮 = <code>128+64 = <strong>192</strong></code>。<br/>
            ② 算步长：<code>256 − 192 = <strong>64</strong></code>（每隔 64 号切一刀！）。<br/>
            ③ 列出 4 块范围：<br/>
            • 第 1 块：<code>.0 ~ .63</code>（网络号 <code>.0</code> | 可用 <strong><code>.1 ~ .62</code></strong> | 广播 <code>.63</code>）<br/>
            • 第 2 块：<code>.64 ~ .127</code>（网络号 <code>.64</code> | 可用 <strong><code>.65 ~ .126</code></strong> | 广播 <code>.127</code>）<br/>
            • 第 3 块：<code>.128 ~ .191</code>（网络号 <code>.128</code> | 可用 <strong><code>.129 ~ .190</code></strong> | 广播 <code>.191</code>）<br/>
            • 第 4 块：<code>.192 ~ .255</code>（网络号 <code>.192</code> | 可用 <strong><code>.193 ~ .254</code></strong> | 广播 <code>.255</code>）</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🎯 二、考场实战演练：手把手 10 秒解一道经典子网题！</h2>
          <p><strong>题目：</strong>公司财务部有 <strong>50 台电脑</strong>，研发部有 <strong>25 台电脑</strong>，还有 1 条 <strong>R1—R2 路由器专线</strong>（需要 2 个 IP）。请从 <code>192.168.10.0/24</code> 合理切分，绝不浪费也绝不撞车！</p>
          <p>
            <strong>黄金规矩：永远「先分最大的部门，再分小的部门」！</strong>（就像切披萨先把大块切走，零头给小的！）<br/>
            • <strong>第 1 步（最大：财务部 50 人）：</strong><code>/27</code> 只有 30 个不够，选 <strong><code>/26</code>（可用 62 台，步长 64）</strong> → 分给 <code>192.168.10.0/26</code>（占用 <code>.0 ~ .63</code>）！<br/>
            • <strong>第 2 步（其次：研发部 25 人）：</strong>接着上一个结束号 <code>.64</code> 开始！<code>/28</code>（14 个）不够，选 <strong><code>/27</code>（可用 30 台，步长 32）</strong> → 分给 <code>192.168.10.64/27</code>（占用 <code>.64 ~ .95</code>）！<br/>
            • <strong>第 3 步（最小：路由器专线 2 口）：</strong>接着 <code>.96</code> 开始！只需 2 个可用 IP，完美匹配 <strong><code>/30</code>（可用 2 台，步长 4）</strong> → 分给 <code>192.168.10.96/30</code>（占用 <code>.96 ~ .99</code>，两台路由器分别配 <code>.97</code> 和 <code>.98</code>）！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：给 R1—R2 点对点专线配最省钱的 /30 地址</div>
          <pre class="cli-decode-code">[R1-GigabitEthernet0/0/0] ip address 192.168.10.97 255.255.255.252
[R2-GigabitEthernet0/0/0] ip address 192.168.10.98 255.255.255.252</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>.97</code> /30 网段第 1 个可用 IP</span>
            <span class="cli-word-chip"><code>.98</code> /30 网段第 2 个可用 IP</span>
            <span class="cli-word-chip"><code>.252</code> 即 /30（前 6 盏灯全亮 252）</span>
            <span class="cli-word-chip"><code>.96/.99</code> 保留的网络号与广播号</span>
          </div>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我怎么判断 <code>192.168.10.70/26</code> 在哪一块蛋糕里？</div>
            <div class="qa-a">算步长！<code>/26</code> 步长是 <code>64</code>，块起点依次是 <code>0, 64, 128, 192</code>。<code>70</code> 落在 <code>64</code> 和 <code>127</code> 之间，所以它属于 <strong><code>192.168.10.64/26</code></strong> 这块（网络号 <code>.64</code>、广播号 <code>.127</code>）！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：为什么 <code>192.168.10.63</code> 在 <code>/24</code> 里能给电脑用，到了 <code>/26</code> 里反而不能用了？</div>
            <div class="qa-a">因为掩码变了！在 <code>/24</code> 里 <code>.63</code> 只是普通中间房号；一旦切成 <code>/26</code>（步长 64），第一块的尾巴刚好卡在 <code>.63</code>，它摇身一变成了第一块的<strong>广播地址（大喇叭）</strong>，所以不能再配给电脑！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：如果以后有人问我 <code>/28</code> 掩码是多少，我怎么现推？</div>
            <div class="qa-a"><code>/28</code> 就是比 <code>/24</code> 多亮 4 盏灯：<code>128 + 64 + 32 + 16 = 240</code>！步长 <code>256 - 240 = 16</code>，可用 IP = <code>16 - 2 = 14</code> 台！永远不用死背！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 牢记 4 个黄金子网：<strong><code>/25</code>(126台, .128) · <code>/26</code>(62台, .192) · <code>/27</code>(30台, .224) · <code>/30</code>(2台, .252)</strong>。<br/>
          2. 切蛋糕万能公式：<strong>步长 = 256 − 掩码尾数</strong>；<strong>可用 IP = 步长 − 2</strong>（掐头去尾）。<br/>
          3. VLSM 分配铁律：<strong>永远先给人数最多的部门切，再依次切小的！</strong><br/>
          <em>👉 下节课（1-4）预告：把本阶段最后一块拼图拼上——数据包到底是怎么通过 <strong>ARP 喊话 + 默认网关</strong> 走出房间、一路换信封去远方服务器的！</em>
        </div>
      `,
      vizId: "viz-hcia-subnetting",
      vizIntro: "点击步骤按钮，亲眼看着一块 `/24` 大蛋糕随着二进制借位（1 位 → 2 位 → 3 位 → 6 位）被整齐切成 `/25`、`/26`、`/27` 和 `/30`！",
      labId: "lab-hcia-subnetting",
      labIntro: "超直观「交互式子网借位切分器」！点一下借位按钮就实时看到整块 /24 被切成几块、每块可用范围从几到几。按公司要求完成 3 个部门规划任务！",
      quizzes: [
        {
          q: "公司要为刚好 **50 台电脑** 的财务部划分一个独立子网（希望尽量不浪费），最合适的掩码是？",
          options: [
            "`/27`（可用 30 台，装不下！）",
            "`/26`（掩码尾数 `.192`，步长 64，可用 **62 台**）",
            "`/25`（可用 126 台，浪费超过一半）",
            "`/30`（可用 2 台，路由器专线用）"
          ],
          answer: 1,
          explain: "`/26` 步长 `256 - 192 = 64`，减去头尾网络号和广播号后有 `62` 个可用 IP，刚好装下 50 台并留少量余量！"
        },
        {
          q: "两台路由器之间通过一根点对点专线直连（只需要 **2 个可用 IP**），最省地址的标准子网掩码是？",
          options: [
            "`/24`（255.255.255.0）",
            "`/26`（255.255.255.192）",
            "`/30`（255.255.255.252，步长 4，刚好 2 个可用 IP）",
            "`/25`（255.255.255.128）"
          ],
          answer: 2,
          explain: "路由器点对点专线只需两端各 1 个 IP，`/30`（`.252`）步长为 4，去掉头尾刚好剩下 **2 个可用 IP**，工程界绝对标配！"
        },
        {
          q: "IP 地址 `192.168.10.70/26` 属于哪一个子网块？该块的广播地址是什么？",
          options: [
            "属于 `192.168.10.0/26`，广播地址 `.63`",
            "属于 `192.168.10.64/26`，广播地址 **`.127`**",
            "属于 `192.168.10.128/26`，广播地址 `.191`",
            "属于 `192.168.10.0/24`，广播地址 `.255`"
          ],
          answer: 1,
          explain: "`/26` 步长为 64，块起点为 `0, 64, 128, 192`。`70` 落在 `64 ~ 127` 这一块里，所以网络号是 `.64`，广播地址是 `.127`！"
        },
        {
          q: "使用 `VLSM` 给同一个总网段下的 3 个部门（财务 50 人、研发 25 人、专线 2 口）划分 IP 时，最不容易撞车浪费的顺序是？",
          options: [
            "从**最小的部门**开始随便划",
            "从**需要 IP 最多的部门**开始依次往下划（先 `/26`，再 `/27`，最后 `/30`）",
            "全部统一给 `/24` 最省心",
            "按部门名字拼音排序划分"
          ],
          answer: 1,
          explain: "VLSM 切蛋糕黄金铁律：<strong>永远先切最大块（50 人 → `/26`），再切次大块（25 人 → `/27`），最后切最小块（2 口 → `/30`）</strong>，确保边界天然对齐不冲突！"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 1-4：ARP 喊话查 MAC、默认网关与路由器换信封全追踪
     * ====================================================================== */
    {
      id: "hcia-1-4-arp-gateway",
      order: 1.4,
      code: "1-4",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第1-2章 ARP、默认网关与跨网段转发",
      title: "包裹怎么走出房间去外地？—— ARP 喊话查 MAC、默认网关与换信封全追踪",
      subtitle: "把前 7 课全部串成一条丝滑动画！揭秘“我知道网关 IP 但不知道它 MAC 怎么办”和“半截断网”的 99% 真相",
      oneGoal: "一句话目标：看懂 ARP 广播喊话 + 免费 ARP 查冲突，彻底吃透「跨网段内层 IP 全程不变、外层 MAC 每过一台路由器拆旧换新」。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 把最后一块拼图扣上！</strong>
          <p>太棒了！你现在已经知道：同屋交换机看 <strong>MAC</strong>（1-1），跨屋找门牌看 <strong>IP 和掩码</strong>（1-2、1-3）。今天把它们全部合体！想一想：<strong>你的电脑只知道服务器 IP（<code>202.100.1.8</code>）和默认网关 IP（<code>192.168.1.1</code>），可装进网线的外层信封必须填对方 MAC 地址！不知道 MAC 怎么办？</strong></p>
        </div>

        <div class="story-block">
          <h2>📢 一、ARP 喊话协议：只有 IP 门牌号，怎么问出对方 MAC 身份证？</h2>
          <p>
            这就是每天在你电脑里悄悄跑几百次的 <span class="term" data-term="arp">ARP（地址解析协议）</span>！比如小明电脑（<code>192.168.1.10</code>）要先找默认网关（<code>192.168.1.1</code>）帮忙转发：
          </p>
          <p>
            1. <strong>ARP 请求（广播大喊）：</strong>小明电脑发一个目的 MAC 为 <code>FF-FF-FF-FF-FF-FF</code> 的广播帧，满屋大喊：“<strong>我是 1.10（MAC: AA-11），谁是 192.168.1.1？请告诉我你的 MAC！</strong>”<br/>
            2. <strong>ARP 响应（单播回信）：</strong>屋里其他电脑一看喊的不是自己就扔掉；只有网关路由器立刻悄悄<strong>单播</strong>回信给 <code>AA-11</code>：“我就是 192.168.1.1，我的 MAC 是 <strong><code>BB-22</code></strong>！”<br/>
            3. <strong>记进通讯录（ARP 缓存表）：</strong>小明把 <code>192.168.1.1 → BB-22</code> 记进本地 ARP 表里，以后一段时间再出门不用再喊啦！<br/>
            <em>彩蛋知识：</em>电脑刚连上 Wi-Fi 领到 IP 时，还会顺手喊一声 <span class="term" data-term="gratuitous-arp">免费 ARP</span>（问有没有别人撞了同一个 IP），无人应答才安心使用！
          </p>
        </div>

        <div class="story-block">
          <h2>🚪 二、默认网关 + 换壳接力：内层 IP 锁终点，外层 MAC 过路由就换！</h2>
          <p>
            拿到网关 MAC（<code>BB-22</code>）之后，小明电脑发往远方服务器 <code>202.100.1.8</code> 的包裹就开始一场精彩的接力跑（复习 0-3 课的分层封装）：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>走到哪一站</th><th>外层 MAC 信封（寄 → 收）</th><th>内层 IP 地址单（寄 → 收）</th><th>这一站干了啥</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 小明电脑发出</strong></td>
                <td><code>AA-11 → <strong>BB-22（网关!）</strong></code></td>
                <td><code>192.168.1.10 → 202.100.1.8</code></td>
                <td>发现不在同网段，外层先填 <span class="term" data-term="gateway">默认网关</span> MAC</td>
              </tr>
              <tr>
                <td><strong>② 办公室交换机</strong></td>
                <td>原封不动！</td>
                <td>原封不动！（不拆开看）</td>
                <td>查 MAC 表发现 <code>BB-22</code> 在右口，直接放行</td>
              </tr>
              <tr>
                <td><strong>③ 公司网关路由器</strong></td>
                <td><strong>撕掉旧 MAC！</strong>换上新网段：<br/><code>CC-33 → <strong>DD-44（服务器）</strong></code></td>
                <td><strong>一字不改！</strong><br/><code>192.168.1.10 → 202.100.1.8</code></td>
                <td>查 IP 路由表 → 再做 ARP 查服务器 MAC → 换新信封发出</td>
              </tr>
              <tr>
                <td><strong>④ 网页服务器签收</strong></td>
                <td>核对 <code>DD-44</code> 是自己</td>
                <td>核对 <code>202.100.1.8</code> 是自己</td>
                <td>逐层拆盒，取出里面的网页请求！</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🚧 小白排障第一神技：两大「半截断网」怪象一眼破案！</div>
            <p><strong>怪象 1：能连同屋打印机（同网段），却上不了网、连不上隔壁部门？</strong> → 99% 是自己电脑<strong>没填 <span class="term" data-term="gateway">默认网关</span></strong>，或填错成了别的网段的 IP！<br/><strong>怪象 2：自己 IP、掩码、网关全对，Ping 对面部门电脑还是超时？</strong> → 通信必须<strong>有去有回</strong>！去查一下<strong>对面电脑是不是忘了配它自己的网关</strong>，它的回信找不到大门！</p>
          </div>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：日常排障必用的 3 条 ARP &amp; 连通性命令</div>
          <pre class="cli-decode-code">arp -a                  （Windows/macOS 查看本机通讯录 ARP 缓存表）
display arp             （华为 YunShan OS 查看设备的 ARP 缓存表）
ping 192.168.2.20       （往目标发测试回声包，通了显示 Reply）</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>arp</code> 地址解析协议表</span>
            <span class="cli-word-chip"><code>-a</code> all（显示全部记录）</span>
            <span class="cli-word-chip"><code>display</code> 华为里“显示/查看”</span>
            <span class="cli-word-chip"><code>ping</code> 敲一下对面看回不回话</span>
          </div>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：小明访问 <code>202.100.1.8</code>，ARP 喊话时会问“谁是 202.100.1.8”吗？</div>
            <div class="qa-a"><strong>绝对不会！</strong>因为 ARP 广播出不了自家大门（路由器不转发二层广播）。小明电脑一算发现目标在远方，就会直接 ARP 问“<strong>谁是默认网关 192.168.1.1</strong>”！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果把电脑的默认网关填成了隔壁网段的 <code>192.168.2.1</code>（自己在 1 网段），行不行？</div>
            <div class="qa-a">不行！网关必须是<strong>跟你同一个小区、你直接摸得着的出口门</strong>（比如 1 网段的 <code>192.168.1.1</code>）。填成隔壁网段的大门，连 ARP 都喊不到它，照样断网！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：如果我 Ping 自己 <code>127.0.0.1</code> 通、Ping 网关通、但 Ping <code>www.baidu.com</code> 不通，说明啥？</div>
            <div class="qa-a">说明你屋里网线、网卡、交换机和自家网关都完好！故障在<strong>网关往外面的运营商线路、外网路由或 DNS 服务</strong>上（这就是后续学的分段排查思维！）。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话（HCIA 第 1 章细拆样板圆满完成！）：</strong><br/>
          1. <strong>ARP</strong> 靠<strong>广播请求 + 单播响应</strong>，用已知 IP 问出未知 MAC；刚连网发<strong>免费 ARP</strong> 查重号冲突。<br/>
          2. 跨网段转发黄金口诀：<strong>内层 IP 锁终点全程不变，外层 MAC 每过一台路由器拆旧换新！</strong><br/>
          3. <strong>默认网关必须和本机同网段</strong>，且<strong>通信有去有回</strong>（两边网关都得配对）！<br/>
          <em>👉 下一步：欢迎试读完这 8 节零基础保姆样板后告诉我体验怎么样——如果觉得语气和细度刚刚好，我们就按这个标准把后面全部课程一键铺开！</em>
        </div>
      `,
      vizId: "viz-hcia-arp-gateway",
      vizIntro: "点击步骤按钮，完整追踪 6 步跨网段旅行：ARP 广播喊话 → 网关单播回 MAC → 套信封出发 → 交换机直传 → 路由器拆旧换新 → 服务器签收！",
      labId: "lab-hcia-arp-gateway",
      labIntro: "「两办公室排障急救室」！亲手配好 1 号办公室 PC1 和 2 号办公室 PC2 的 IP 与网关。大胆故意配错网段或漏配对端回程网关，点 Ping 看系统怎么一步步给你画出卡断点！",
      quizzes: [
        {
          q: "小明电脑（`192.168.1.10/24`，网关 `192.168.1.1`）第一次访问远端服务器 `202.100.1.8`，此时本地 ARP 表是空的。它发出的 **ARP 广播请求** 会问谁的 MAC 地址？",
          options: [
            "直接问远端服务器 `202.100.1.8` 的 MAC",
            "问**默认网关 `192.168.1.1`** 的 MAC 地址（因为目标是跨网段，必须先交给网关）",
            "问全公司所有打印机的 MAC",
            "不发 ARP，直接瞎填一个 MAC"
          ],
          answer: 1,
          explain: "ARP 广播不能跨网段！电脑发现目标 `202.100.1.8` 与自己不同网段时，外层目的 MAC 需要填网关的，所以直接发 ARP 询问“谁是 `192.168.1.1`”！"
        },
        {
          q: "关于 ARP 协议的工作方式，下面哪一项描述是 **完全正确** 的？",
          options: [
            "请求是单播，响应是广播",
            "**请求是广播**（`FF-FF-FF-FF-FF-FF` 喊全屋），**响应是单播**（对方悄悄回复自己 MAC）",
            "请求和响应全都是单播",
            "ARP 是根据已知 MAC 去查网站域名"
          ],
          answer: 1,
          explain: "发请求时不知道对面在哪只能“广播大喊”；对方回话时已经从请求里看到你的 MAC 了，所以只需“单播悄悄回复”！"
        },
        {
          q: "数据包从小明电脑经公司路由器发往外网网页服务器（不考虑公网 NAT）的过程中，内层「目的 IP」与外层「目的 MAC」如何变化？",
          options: [
            "内层目的 IP 与外层目的 MAC 全程都不变",
            "**内层目的 IP 始终指向最终服务器不变**；**外层目的 MAC 每经过一台路由器拆旧换新**",
            "内层目的 IP 每过一台路由器就改成下一跳 IP",
            "交换机会把内层 IP 地址单撕掉重贴"
          ],
          answer: 1,
          explain: "牢记数通第一黄金口诀：IP 管全程终点不变，MAC 管当前这一跳，每过一台路由器拆掉旧 MAC 信封换上新网段下一跳的 MAC！"
        },
        {
          q: "PC1（`192.168.1.10/24`，网关 `192.168.1.1`）去 Ping PC2（`192.168.2.20/24`）一直显示超时。排查发现路由器接口都正常、PC1 配置全对，最容易被忽略的故障原因是？",
          options: [
            "PC1 的键盘没插好",
            "**PC2 没有配好它自己的默认网关（`192.168.2.1`）**，导致数据包去了但回信找不到回程大门！",
            "PC1 没有使用 HTTPS",
            "两台电脑屏幕分辨率不一样"
          ],
          answer: 1,
          explain: "网络通信永远是“有去有回”的！单方面配好 PC1 只保证了包能送过去，如果 PC2 缺了回程默认网关，回包出不了 2 号办公室大门，照样 Ping 超时！"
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
