/* 数通小白成长营 — 阶段一 HCIA 批量补充课 (Batch A: IP 互联 & 以太交换) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "vlsm",
      term: "VLSM 可变长子网掩码",
      aliases: ["VLSM", "子网划分", "CIDR"],
      full: "Variable Length Subnet Mask（可变长子网掩码）",
      stage: "HCIA",
      oneLiner: "根据每个部门实际需要多少台设备，把一个大网段灵活切成大小不同的小网段，大部门分宽院子、小部门分小房间，避免 IP 地址白白浪费。",
      analogy: "就像切生日蛋糕——大人吃大块（/25，126 个可用 IP），小孩吃小块（/27，30 个可用 IP），不用强行所有人分一样大导致剩下半块吃不完。"
    },
    {
      key: "dora",
      term: "DHCP 四步曲 (DORA)",
      aliases: ["DORA", "Discover", "Offer", "Request", "Ack"],
      full: "Discover - Offer - Request - Acknowledge（DHCP 动态取址四步报文）",
      stage: "HCIA",
      oneLiner: "新设备连网向 DHCP 服务器领 IP 的标准四句对话：广播喊话找人（Discover）→ 服务器报价发号（Offer）→ 广播确认选中哪家（Request）→ 服务器盖章正式生效（Ack）。",
      analogy: "就像去菜市场喊一嗓子“谁有空摊位？”（D）→ 两家老板回话“我这有 10 号 / 20 号”（O）→ 你大声说“谢谢大家，我租 10 号啦！”（R，顺便让另一家把号收回去）→ 老板递钥匙开单“成交，租期 24 小时”（A）。"
    },
    {
      key: "vlanif",
      term: "VLANIF 三层虚接口",
      aliases: ["VLANIF", "Vlanif", "SVI"],
      full: "VLAN Interface（三层交换机虚拟网关接口）",
      stage: "HCIA",
      oneLiner: "建在三层交换机软件里的“虚拟路由器网口”：每个 VLAN 建一个对应的 Vlanif 接口并配上 IP，就能直接充当该部门的默认网关，在芯片内部极速实现跨 VLAN 通信。",
      analogy: "就像一栋多部门写字楼里的「内部专用电梯总站」——财务部（VLAN 10）和研发部（VLAN 20）平时隔音互不打扰，想互传文件时不用跑出门绕到街对面路由器，直接坐楼内高速直梯就到了。"
    },
    {
      key: "router-on-a-stick",
      term: "单臂路由（子接口）",
      aliases: ["单臂路由", "子接口", "dot1q termination"],
      full: "Router-on-a-Stick（单臂路由 / 逻辑子接口）",
      stage: "HCIA",
      oneLiner: "路由器网口少时，在一根物理网线上用软件劈出多个虚拟子接口（如 GE0/0/1.10、GE0/0/1.20），分别拆封不同 VLAN 的 802.1Q 标签并充当各自网关，省钱省端口但带宽共享一根线。",
      analogy: "就像一条进出小区的双向主路，路口只有一个收费亭，但按车牌颜色分出「10 号财务道」和「20 号研发道」两块牌子轮流放行——省了盖两座亭子的钱，但早晚高峰大家都挤同一条路。"
    },
    {
      key: "ipv6",
      term: "IPv6 下一代地址",
      aliases: ["IPv6", "128位地址", "::缩写"],
      full: "Internet Protocol Version 6（互联网协议第 6 版）",
      stage: "HCIA",
      oneLiner: "把门牌号长度从 IPv4 的 32 位一口气扩展到 128 位，采用 8 组十六进制数并用冒号隔开，地址多到“给地球上每粒沙子分一个都富余”，彻底终结公网 IP 荒。",
      analogy: "如果 IPv4 是 4 位数电话分机号（早就分完了），IPv6 就是带国家号+省市+街道+楼栋的 32 位超长全球唯一编号——而且贴心规定了“前导 0 可省、最长连续 0 组可压成一个 ::”的缩写偷懒规则。"
    },
    {
      key: "mac-table",
      term: "MAC 地址表",
      aliases: ["MAC表", "CAM表", "display mac-address"],
      full: "MAC Address Table（交换机 MAC 地址转发表）",
      stage: "HCIA",
      oneLiner: "交换机脑子里的小本本，记录“哪个 MAC 身份证号 + 在哪个 VLAN 里 → 坐在几号网口”；靠查看进门帧的源 MAC 自动边干活边学习，超时（默认 300 秒）没动静就擦掉省内存。",
      analogy: "就像教室新来的值日生画座位表——小明递出一张纸条（源 MAC），值日生顺手记下“小明坐第 1 排第 2 座（G0/0/1）”；下次谁再找小明，直接照着座位表送到手上就行，不用再全班大喊。"
    },
    {
      key: "access-port",
      term: "Access 接入端口",
      aliases: ["Access", "Access口", "接入端口"],
      full: "Access Port（交换机接入端口）",
      stage: "HCIA",
      oneLiner: "专门用来连接电脑、打印机、监控摄像头等终端设备的交换机网口：只属于 1 个 VLAN，数据进门自动贴上本口标签，出门发给电脑前一定会把标签撕干净（因为普通电脑看不懂 VLAN 标签）。",
      analogy: "就像公司前台给访客发的临时胸牌——进门过闸机时保安顺手给你贴上「10 号财务区」，你出门离开公司回家时，保安又帮你把胸牌收回撕掉。"
    },
    {
      key: "pvid",
      term: "PVID 默认 VLAN 号",
      aliases: ["PVID", "缺省VLAN", "Native VLAN"],
      full: "Port Default VLAN ID（端口默认 VLAN 编号）",
      stage: "HCIA",
      oneLiner: "每个交换机网口出厂都自带一个默认归属编号（初始为 VLAN 1）。当收到没有贴标签的“裸奔”数据帧时，交换机就按这个 PVID 号码把它归进对应 VLAN 处理。",
      analogy: "就像快递驿站每个窗口都贴着默认区号牌——如果顾客送来一个忘了写分拣码的空白包裹，窗口管理员就直接按自己头顶这块牌子的区域号给它归类。"
    },
    {
      key: "8021q",
      term: "IEEE 802.1Q 标签",
      aliases: ["802.1Q", "Dot1q", "VLAN Tag", "VLAN标签"],
      full: "IEEE 802.1Q VLAN Tagging（以太网 VLAN 标签标准）",
      stage: "HCIA",
      oneLiner: "塞在普通以太网帧「源 MAC」和「类型」中间的一枚 4 字节彩色小卡片，里面核心记录着 12 位的 VLAN ID（范围 1~4094），让多台交换机在共用主干线上能准确认出每个帧归哪个部门。",
      analogy: "就像给原本一模一样的牛皮纸快递盒正上方多贴了一张 4 厘米宽的荧光贴纸，大字写着「VLAN 10」，分拣员扫一眼颜色就知道该扔进哪个部门通道。"
    },
    {
      key: "root-bridge",
      term: "STP 根桥 (Root Bridge)",
      aliases: ["根桥", "Root Bridge", "桥ID", "BID"],
      full: "STP Root Bridge（生成树根桥）",
      stage: "HCIA",
      oneLiner: "STP 防环大树最顶端的“总指挥交换机”，全网比拼桥 ID（优先级 + MAC 地址，数值越小越厉害！）选出唯一一台；所有其他交换机都以它为中心算最短无环路树枝，并锁住多余环路网口。",
      analogy: "就像班级郊游选总队长——谁的学号越小（优先级数字越小越靠前）谁当队长，大家排队都朝着队长站，绝不会首尾相连绕成死圈打结。"
    },
    {
      key: "eth-trunk",
      term: "Eth-Trunk 链路聚合",
      aliases: ["Eth-Trunk", "链路聚合", "LACP", "捆绑口"],
      full: "Ethernet Trunk / Link Aggregation（以太网链路聚合）",
      stage: "HCIA",
      oneLiner: "把两台设备之间并排插着的多根物理网线（比如 2~8 根千兆线）用软件捆绑成「1 根逻辑宽网线」：带宽直接翻倍、流量自动分担、断掉其中一根业务毫秒不断，而且 STP 会把它当 1 根线看不会误堵！",
      analogy: "就像把两台大楼之间并排的 2 条单行小桥，拆掉中间护栏并成 1 条双向宽车道高速桥——通行能力直接翻倍，就算有一条车道临时维修锥桶封道，另一条照样畅通无阻。"
    }
  ];

  var LESSONS = [
    {
      id: "hcia-ip-interconnect",
      order: 2,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 18 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 2A 构建互联互通的 IP 网络",
      title: "门牌怎么分、地址怎么自动发？—— 子网划分、VLAN间路由、DHCP 与 IPv6",
      subtitle: "告别“一个公司全挤在 /24”和手填 IP 的噩梦：学会按需切子网、跨 VLAN 互通、DORA 自动领号与 IPv6 缩写",
      oneGoal: "一句话目标：算清常见子网掩码能装多少台电脑，分清 VLANIF 与单臂路由，背熟 DHCP 四步曲和 IPv6 缩写两条铁律。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>🍰 一、子网划分：别再给 50 人的部门分 254 个门牌号了</h2>',
        '  <p>',
        '    第 1 章的 4 节微课里，我们一步步吃透了 MAC 转发、<span class="term" data-term="ip">IP 地址</span>与<span class="term" data-term="subnet-mask">子网掩码</span>基础、VLSM 切块以及 ARP 和默认网关。本课把它们串成完整的园区网实战——IPv4 地址一共 32 位二进制，分成 4 段十进制（每段 8 位，0~255）。很多新手开局就只会填 <code>255.255.255.0</code>（也就是 <code>/24</code>），意味着前 24 位是小区名、最后 8 位是户号——一个网段能塞下 <code>2^8 - 2 = 254</code> 台设备。',
        '  </p>',
        '  <p>',
        '    <strong>为什么要减 2？</strong>因为每切出一个子网，头尾两个特殊号码不能分给电脑用：主机位<strong>全为 0</strong> 的是「网段总名字」（<strong>网络地址</strong>，代表整个小区），主机位<strong>全为 1</strong> 的是「全区大喇叭」（<strong>广播地址</strong>，吼一嗓子全小区都听见）。',
        '  </p>',
        '  <p>',
        '    如果公司新开的分部有财务（50 人）、研发（50 人）、行政（20 人）、访客（20 人），总不能向总部要 4 个 <code>/24</code>（浪费近 900 个 IP）！这时候就轮到 <span class="term" data-term="vlsm">VLSM 可变长子网掩码</span> 出场：<strong>每往右借 1 位当网络号，网段数量翻一倍，每个网段容量砍一半！</strong>',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>掩码缩写</th><th>点分十进制</th><th>主机位数 h</th><th>总地址数 (2^h)</th><th>可用主机数 (2^h-2)</th><th>典型适用场景</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr><td><code>/24</code></td><td><code>255.255.255.0</code></td><td>8 位</td><td>256</td><td><strong>254 台</strong></td><td>整栋楼或中型办公大网段</td></tr>',
        '      <tr><td><code>/25</code></td><td><code>255.255.255.128</code></td><td>7 位</td><td>128</td><td><strong>126 台</strong></td><td>把 <code>/24</code> 对半切成 2 个部门</td></tr>',
        '      <tr><td><code>/26</code></td><td><code>255.255.255.192</code></td><td>6 位</td><td>64</td><td><strong>62 台</strong></td><td>把 <code>/24</code> 切成 4 块（如 50 人部门）</td></tr>',
        '      <tr><td><code>/27</code></td><td><code>255.255.255.224</code></td><td>5 位</td><td>32</td><td><strong>30 台</strong></td><td>20~30 人的小团队或小机房</td></tr>',
        '      <tr><td><code>/30</code></td><td><code>255.255.255.252</code></td><td>2 位</td><td>4</td><td><strong>2 台</strong></td><td>两台路由器点对点专线（刚好一对一！）</td></tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🔪 速算小口诀：256 减去掩码尾数 = 每块步长</div>',
        '    <p>遇到 <code>/26</code>（掩码尾数 <code>192</code>），拿 <code>256 - 192 = 64</code>，说明每个小网段每隔 64 号切一刀：第一块 <code>.0~.63</code>（可用 <code>.1~.62</code>）、第二块 <code>.64~.127</code>（可用 <code>.65~.126</code>）、第三块 <code>.128~.191</code>、第四块 <code>.192~.255</code>！以后再也不用掰着手指头算二进制了。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚪 二、VLAN 隔开以后怎么再对话？—— 单臂路由 vs VLANIF 虚接口</h2>',
        '  <div class="recap-box">',
        '    <strong>💡 小白前置小贴士：</strong>VLAN（虚拟局域网）与 Trunk 会在<strong>第 4 章</strong>展开精讲；这里你只需先把它理解成「把同一台交换机在逻辑上隔成财务、研发两间互不相通的独立房间」即可，完全不影响本课理解！',
        '  </div>',
        '  <p>',
        '    为了安全和减少广播垃圾，我们会把财务部放进 <strong>VLAN 10</strong>（<code>192.168.10.0/26</code>），把研发部放进 <strong>VLAN 20</strong>（<code>192.168.10.64/26</code>）。用 <span class="term" data-term="vlan">VLAN</span> 隔开后，两台电脑就算插在同一台交换机上，二层也是彻底隔音、老死不相往来的。',
        '  </p>',
        '  <p>',
        '    可财务部总得访问研发部的内部系统吧？跨网段通信必须找 <span class="term" data-term="gateway">默认网关</span>（三层设备）！华为 HCIA V2.0 里最常用的两种“开门修桥”方案如下：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>方案</th><th>怎么搭桥</th><th>优点</th><th>局限</th><th>典型命令关键词（YunShan OS）</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><span class="term" data-term="router-on-a-stick">单臂路由</span></td>',
        '        <td>在路由器 1 个物理口下切出 <code>G0/0/1.10</code>、<code>G0/0/1.20</code> 逻辑子接口，分别识别对应 VLAN 标签并当网关</td>',
        '        <td>省路由器物理网口，适合小微分支</td>',
        '        <td>所有部门跨网流量全挤在一根物理线上，容易成瓶颈</td>',
        '        <td><code>dot1q termination vid 10</code></td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="vlanif">VLANIF 虚接口</span></td>',
        '        <td>直接在三层交换机里创建虚拟接口 <code>Vlanif 10</code>、<code>Vlanif 20</code>，配好 IP 当各部门网关</td>',
        '        <td>走交换机内部硬件芯片极速转发，<strong>企业园区最主流！</strong></td>',
        '        <td>需要购买支持三层功能的交换机（汇聚/核心）</td>',
        '        <td><code>interface Vlanif10</code></td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <p>',
        '    顺便记住一个超实用细节：在单臂路由里，路由器子接口收到带 VLAN 标签的帧后，得告诉它“把哪个号撕掉、发回去时再贴上哪个号”，并且旧版/通用配置别忘了开启 ARP 广播（现代 VRP/YunShan OS 子接口下敲 <code>arp broadcast enable</code>），不然网关答不出自己的 <span class="term" data-term="mac">MAC 地址</span>！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🎫 三、告别手填 IP：DHCP 自动发号四步曲（DORA）</h2>',
        '  <p>',
        '    想象公司新搬进 300 台笔记本，网管要是一台台手动填 IP、掩码、网关、DNS，填到手抽筋不说，只要有两台填重号，当场就弹窗“IP 地址冲突”断网！于是 <span class="term" data-term="dhcp">DHCP 自动配地址</span> 协议诞生了。它靠 <span class="term" data-term="dora">DORA 四步曲</span> 全自动完成发号与租期回收：',
        '  </p>',
        '  <p>',
        '    1. <strong>Discover（广播寻租）：</strong>新电脑刚插网线，连自己是谁都不知道，只能用源 IP <code>0.0.0.0</code> 向全网 <code>255.255.255.255</code> 大喊一声：“这屋里有没有 DHCP 老板？我想领个 IP！”<br/>',
        '    2. <strong>Offer（发号报价）：</strong>DHCP 服务器从地址池挑出一个空 IP（比如 <code>192.168.10.10</code>），连同掩码、网关、租期打包回复给电脑。<br/>',
        '    3. <strong>Request（广播确认选择）：</strong><em>面试高频考点！</em>为什么这一步还要广播？因为网里可能不止一台 DHCP 服务器！电脑广播大声宣布“各位老板听好，我决定租 1 号老板给我的 <code>.10</code> 啦”，好让 2 号老板把刚才预留的空号收回给别人。<br/>',
        '    4. <strong>Ack（盖章正式成交）：</strong>1 号服务器回复确认（Ack），电脑拿到整套网络参数，先顺手发个免费 ARP 确认没人偷用这个 IP，就能丝滑上网了！（租期走到一半 <strong>50%</strong> 时，电脑会悄悄单播找服务器续租。）',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🍽️ 生活类比：自动取号排座机 + 定时收回空桌</div>',
        '    <p>DHCP 的“租期（Lease）”就像餐厅翻台机制——员工出差带走电脑不退网，租期一到，IP 自动回收进地址池分给新同事，再也不会出现“离职人员霸占工位 IP 永远满员”的尴尬。</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🚀 四、IPv6 初体验：128 位超长门牌怎么缩写不踩坑？</h2>',
        '  <p>',
        '    IPv4 只有约 43 亿个地址，全球手机、电脑、监控摄像头和智能汽车早就不够分了（只能靠 <span class="term" data-term="nat">NAT</span> 凑合撑着）。新一代 <span class="term" data-term="ipv6">IPv6 下一代地址</span> 直接暴涨到 <code>128 位</code>（<code>2^128</code> 个，多到给地球每粒沙子贴一个地址都绰绰有余）！',
        '  </p>',
        '  <p>',
        '    IPv6 写成 <strong>8 组</strong>、每组 4 个十六进制字符，用冒号 <code>:</code> 分隔，例如：<code>2001:0DB8:0000:0000:0000:0010:0000:0001</code>。这么长手敲太累，牢记<strong>两条官方偷懒缩写铁律</strong>：',
        '  </p>',
        '  <p>',
        '    • <strong>铁律 1（去前导 0）：</strong>每一组<strong>最前面</strong>的 0 可以省略，例如 <code>0DB8 → DB8</code>，<code>0010 → 10</code>，<code>0001 → 1</code>，<code>0000 → 0</code>（注意：末尾的 0 <strong>绝对不能省</strong>，<code>0010</code> 不能写成 <code>1</code>！）。<br/>',
        '    • <strong>铁律 2（<code>::</code> 全程只能用一次）：</strong>连续好几组全 0 可以压成一个双冒号 <code>::</code>，优先压最长那一段！上面那个地址最简合法写法就是 <code>2001:DB8::10:0:1</code>。如果手痒写了两次 <code>::</code>（如 <code>2001:DB8::10::1</code>），电脑就彻底懵了：“左边到底补几组 0、右边到底补几组 0？”所以系统会直接报错拒收！',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>子网划分靠「<code>256 - 掩码尾数 = 步长</code>、可用主机 = <code>2^h - 2</code>」；跨 VLAN 互通优先用三层交换机 <span class="term" data-term="vlanif">VLANIF</span>；自动领地址背熟 <span class="term" data-term="dora">DORA 四步曲</span>；IPv6 缩写记住「去前导 0 + <code>::</code> 只能用一次」！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-subnet-vlan-dhcp",
      vizIntro: "点击下方步骤按钮，一口气看懂：/24 大网段怎么切出 4 个 /26 部门子网、新电脑怎么通过 DORA 四步领 IP、跨 VLAN 流量怎么经 VLANIF 虚接口转发，以及超长 IPv6 地址怎么两步缩写成最简形态。",
      labId: "lab-subnet-vlan-dhcp",
      labIntro: "你刚接手新分公司的 IP 规划任务！需要给 50 人的财务部（VLAN 10）和 50 人的研发部（VLAN 20）选对既不浪费又够用的子网掩码、配好跨 VLAN 网关与 DHCP，最后完成一道 IPv6 缩写体检。（小贴士：VLAN 会在第 4 章详讲，这里先理解为「互相隔离的部门房间」即可。）放心试错，每次选错都会用人话解释原因！",
      quizzes: [
        {
          q: "公司新建了一个刚好有 50 台办公电脑的财务部，网管打算从 `192.168.10.0/24` 中切出一块子网给它。为了既够用又不浪费，最合适的子网掩码是？",
          options: [
            "`/27`（255.255.255.224），可用主机 30 台",
            "`/26`（255.255.255.192），可用主机 62 台",
            "`/25`（255.255.255.128），可用主机 126 台",
            "`/30`（255.255.255.252），可用主机 2 台"
          ],
          answer: 1,
          explain: "`/26` 主机位有 6 位，可用主机数为 `2^6 - 2 = 62` 台，既能装下 50 台电脑并留有少量扩容余量，又不像 `/25` 那样浪费一半多地址；`/27` 只有 30 台可用根本不够！"
        },
        {
          q: "在 DHCP 动态领地址的 DORA 四步曲中，为什么电脑在第 3 步发 `Request` 确认报文时，通常依然采用「广播」方式发送？",
          options: [
            "因为电脑此时还没学会看 DHCP 服务器的 IP 地址",
            "因为网络里可能有多台 DHCP 服务器同时报价，广播可以让没被选中的服务器立刻收回预留的 IP",
            "因为华为交换机不允许单播转发 UDP 报文",
            "为了让同网段所有邻居电脑都把自己的 IP 改掉"
          ],
          answer: 1,
          explain: "如果局域网里有两台 DHCP 服务器同时回复了 `Offer`，电脑用广播发 `Request`（里面写明选中的服务器 ID）既通知了被选中的那台“我要你的号”，也礼貌通知没被选中的那台“你可以把预留号收回啦”。"
        },
        {
          q: "在企业大中型园区网中，想让财务（VLAN 10）和研发（VLAN 20）之间高速互通，相比老旧的「单臂路由」，工程师通常更推荐哪种方案？",
          options: [
            "给每台电脑插两张网卡，同时连两个 VLAN",
            "在三层交换机上配置 `Vlanif 10` 和 `Vlanif 20` 虚接口作为各自默认网关",
            "把两台交换机的网线全部拔掉改用 Wi-Fi 直连",
            "把子网掩码统一改成 `/30` 让所有电脑直接互通"
          ],
          answer: 1,
          explain: "三层交换机的 `Vlanif` 虚接口直接通过内部硬件芯片转发跨 VLAN 流量，远比所有部门挤在一根物理线上的「单臂路由」性能高得多，是现代园区网的标准做法。"
        },
        {
          q: "下面哪个是 IPv6 地址 `2001:0DB8:0000:0000:0000:0010:0000:0001` 合法且最简的缩写形式？",
          options: [
            "`2001:DB8::10::1`",
            "`2001:DB8::1:0:1`",
            "`2001:DB8::10:0:1`",
            "`2001:0DB8::10:0:1`"
          ],
          answer: 2,
          explain: "IPv6 缩写两条铁律：① `::` 全程只能出现一次（排除 A）；② 只能省略每组最前面的 0，绝不能省末尾的 0，`0010` 只能缩成 `10` 不能缩成 `1`（排除 B）；D 没把 `0DB8` 前导 0 省掉，所以最简合法写法是 `2001:DB8::10:0:1`！"
        }
      ],
      bossChallenge: null
    },

    {
      id: "hcia-switching",
      order: 4,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 20 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 3 构建以太交换网络（核心权重 22%）",
      title: "交换机为什么不乱广播、多插一根线又为啥瘫痪？—— MAC学习、VLAN、Trunk、STP 与 Eth-Trunk",
      subtitle: "攻克 HCIA 分值最高（22%）的以太交换核心章节：管好部门隔离、锁住二层环路、把网线捆成高速宽车道",
      oneGoal: "一句话目标：看懂交换机查 MAC 表的 3 种动作、Access/Trunk 撕贴标签规则、STP 选根桥堵环路端口，以及 Eth-Trunk 链路聚合。",
      learnHtml: [
        '<div class="story-block">',
        '  <h2>📒 一、交换机的“记笔记”本能：学源 MAC、查目的 MAC、不懂就泛洪</h2>',
        '  <p>',
        '    HCIA V2.0 考试里占比最高（高达 <strong>22%</strong>）的就是以太交换网络！别怕，其实二层 <span class="term" data-term="switch">交换机</span> 的工作原理像极了一个勤快的值日生，脑子里只维持一本 <span class="term" data-term="mac-table">MAC 地址表</span>（记着“哪个 <span class="term" data-term="mac">MAC 地址</span> 在几号插口、属于哪个 VLAN”）。',
        '  </p>',
        '  <p>',
        '    每当一个以太网数据帧从某个网口钻进来，交换机机械地执行<strong>“一记一查”两步曲</strong>：<br/>',
        '    1. <strong>看源 MAC，记笔记：</strong>只要看一眼寄件人（源 MAC），立刻把 <code>源 MAC → 进门端口号</code> 记进 MAC 地址表（顺便刷新 300 秒老化倒计时）。<br/>',
        '    2. <strong>看目的 MAC，做决定：</strong>',
        '  </p>',
        '  <p>',
        '    • <strong>表里查到了（且不在进门同一口）：</strong>精准点对点<strong>单播转发（Forward）</strong>，绝不打扰其他工位！<br/>',
        '    • <strong>表里查不到，或是广播帧（<code>FF-FF-FF-FF-FF-FF</code>）：</strong>只好从<strong>除进门网口外的所有同 VLAN 网口</strong>齐声往外送——这叫<strong>泛洪（Flooding）</strong>。等目标设备一回话，交换机立刻把它的位置也记下来，下次就不再吵全班了！<br/>',
        '    • <strong>表里查到就在进门口（同一个接口）：</strong>说明两台设备自己能直达，交换机直接<strong>丢弃（Discard）</strong>，不占多余带宽。',
        '  </p>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🏫 生活类比：收发室记工位表，第一回吼一嗓子，第二回直奔工位</div>',
        '    <p>刚开学值日生谁都不认得（MAC 表是空的），小王给小李递情书，值日生顺手记下小王坐 1 号座，然后拿着情书问遍全班“谁是小李？”（泛洪）。小李举手接过并回信，值日生又记下小李坐 5 号座。打这以后，两人再互传纸条就悄悄点对点递送，全班鸦雀无声！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🏷️ 二、VLAN、Access 与 Trunk：进门贴彩色贴纸、共用电梯不串门</h2>',
        '  <p>',
        '    如果一栋 500 人的写字楼全挂在同一个大局域网里，只要有一台电脑发个广播（比如 ARP 或 DHCP Discover），500 台电脑全都得跟着耳朵疼，而且财务电脑和访客手机互通也极不安全！用 <span class="term" data-term="vlan">VLAN</span> 把它切成逻辑小格子后，关键就在于把两种网口配对：',
        '  </p>',
        '  <table class="compare-table">',
        '    <thead>',
        '      <tr><th>端口类型</th><th>一般连谁</th><th>收无标签帧（进门）</th><th>发数据帧（出门）</th><th>华为 YunShan OS 核心命令</th></tr>',
        '    </thead>',
        '    <tbody>',
        '      <tr>',
        '        <td><span class="term" data-term="access-port">Access 接入端口</span></td>',
        '        <td>电脑、打印机、IP 电话</td>',
        '        <td>强制贴上本口的 <span class="term" data-term="pvid">PVID</span> 标签</td>',
        '        <td><strong>撕掉标签</strong>，干干净净发给电脑</td>',
        '        <td><code>port link-type access</code><br/><code>port default vlan 10</code></td>',
        '      </tr>',
        '      <tr>',
        '        <td><span class="term" data-term="trunk">Trunk 干道端口</span></td>',
        '        <td>交换机 ↔ 交换机、交换机 ↔ 路由器</td>',
        '        <td>带标签直接收（如果在允许清单里）；不带则打上 PVID</td>',
        '        <td><strong>保留 <span class="term" data-term="8021q">802.1Q 标签</span></strong>发往对面（只有等于 PVID 的帧才撕标签）</td>',
        '        <td><code>port link-type trunk</code><br/><code>port trunk allow-pass vlan 10 20</code></td>',
        '      </tr>',
        '    </tbody>',
        '  </table>',
        '  <div class="analogy-box">',
        '    <div class="analogy-title">🚨 新手排查 VLAN 断网头号元凶：Trunk 忘了放行！</div>',
        '    <p>明明两台交换机上的电脑都划进了 <code>VLAN 10</code>，却怎么也 Ping 不通？90% 是中间那条 Trunk 干道口默认<strong>只放行 VLAN 1</strong>，忘了敲一句 <code>port trunk allow-pass vlan 10</code>——就像修好了共用电梯，却忘了在门禁刷卡机上授权财务部卡号，电梯门压根不开！</p>',
        '  </div>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🌀 三、多插一根备份网线，为什么全楼突然断网死机？—— STP 生成树防环</h2>',
        '  <p>',
        '    老板怕楼层交换机之间的网线被保洁拖把刮断，拍板让网管在 SW1、SW2、SW3 三台交换机之间多拉一根线围成三角形备份。结果网线刚插上的那一秒，整个公司灯狂闪、全员断网！因为二层以太帧<strong>没有 IP 包里那种 TTL 寿命计数器</strong>，只要有一个广播帧在三角形里转起来，就会被三台交换机无限复制、一圈圈越滚越大，1 秒内就能把 CPU 和带宽全部塞爆——这就是臭名昭著的<strong>二层广播风暴</strong>（还会导致 MAC 表疯狂乱跳的 MAC 漂移）！',
        '  </p>',
        '  <p>',
        '    救星就是 <span class="term" data-term="stp">STP 生成树</span>！它会自动跑一套“修剪大树”算法：<br/>',
        '    1. <strong>选唯一的 <span class="term" data-term="root-bridge">根桥（Root Bridge）</span>：</strong>所有交换机比拼桥 ID（默认优先级 <code>32768</code> + MAC 地址，<strong>谁数字小谁当老大</strong>）。工程里一定要手动把核心交换机设为主根桥（<code>stp root primary</code> 会把优先级自动设为 <code>0</code>，备份根桥 <code>stp root secondary</code> 设为 <code>4096</code>），千万别让角落里的破接入交换机凭 MAC 小意外当上全网总指挥！<br/>',
        '    2. <strong>堵住多余环路口：</strong>算出每台交换机到根桥最短的路径（根端口 RP、指定端口 DP 保持放行），剩下的那根冗余边上的某一个端口会被自动设为<strong>阻塞状态（AP / Discarding）</strong>——平时只听心跳不转业务，一旦主线断了，备用锁立刻弹开顶上！',
        '  </p>',
        '</div>',

        '<div class="story-block">',
        '  <h2>🛣️ 四、拒绝备用线干坐着吃灰：Eth-Trunk 链路聚合</h2>',
        '  <p>',
        '    STP 虽然保了命，但也有点憋屈：为了防环，两台交换机之间就算插了 2 根千兆线，STP 也得把第 2 根锁上当备胎，平时还是只能跑 1G 速度。怎么把这 2 根线的带宽<strong>全部用起来</strong>？答案是 <span class="term" data-term="eth-trunk">Eth-Trunk 链路聚合</span>！',
        '  </p>',
        '  <p>',
        '    把 2 根物理千兆线逻辑捆成 1 个 <code>Eth-Trunk 1</code> 后，在 STP 眼里它就变成了<strong>“1 根 2Gbps 的粗网线”</strong>，完全不会触发环路阻塞！不仅带宽直接翻倍、流量自动按源/目的 IP 或 MAC 分摊到两根线上，而且拔掉任意一根，另一根在毫秒级内兜住所有业务，连接不断！实战里最推荐 <strong>LACP 静态模式（<code>mode lacp-static</code>）</strong>，因为双方会发 LACP 报文互相核对，能自动发现插错口或单向故障。',
        '  </p>',
        '  <div class="key-takeaway">',
        '    <strong>🎯 本课一句话记住：</strong>二层交换靠「学源 MAC、查目的 MAC、未知泛洪」；跨交换机多部门靠「Access 进门贴标/出门撕标 + Trunk 放行指定 VLAN」；三角冗余靠「<span class="term" data-term="stp">STP</span> 选核心根桥、锁多余环路口」；并排双线靠「<span class="term" data-term="eth-trunk">Eth-Trunk</span> 捆成翻倍宽车道」！',
        '  </div>',
        '</div>'
      ].join("\n"),
      vizId: "viz-vlan-trunk-stp",
      vizIntro: "点击步骤按钮，亲眼看着数据包在交换机里完成「MAC 自学习泛洪 → VLAN 隔离与 802.1Q Trunk 标签 → 三角环路广播风暴 → STP 选根桥锁口 → 断线倒换与 Eth-Trunk 捆绑」全过程！",
      labId: "lab-vlan-trunk-stp",
      labIntro: "楼里三台交换机刚拉完冗余备份网线，结果财务电脑连不上、广播还疯跑！请你亲手调好 VLAN/Access/Trunk、开启 STP 并把核心 SW1 设成根桥，再用 Eth-Trunk 捆好双线——体检全绿即通关！",
      quizzes: [
        {
          q: "一台刚清空 MAC 地址表的二层交换机，从 `G0/0/1` 口收到 PC-A（MAC 为 `AA-AA`）发给 PC-C（MAC 为 `CC-CC`）的数据帧，它会怎么处理？",
          options: [
            "直接丢弃该帧，因为表里查不到 `CC-CC`",
            "把 `AA-AA → G0/0/1` 记进 MAC 表，然后把该帧从除 `G0/0/1` 外的所有同 VLAN 端口泛洪出去",
            "拆掉 MAC 头改成 IP 地址去查路由表",
            "只从 `G0/0/24` 干道口转发给路由器"
          ],
          answer: 1,
          explain: "交换机遵循「学源、查目的、未知泛洪」：先记录源 MAC `AA-AA` 在 `G0/0/1`；发现表里还没有 `CC-CC`，就把帧向除进门网口外的所有同 VLAN 网口泛洪，等 PC-C 回包后再记住它的位置。"
        },
        {
          q: "财务部 PC1（连在 SW1 的 `G0/0/1`）和财务部 PC2（连在 SW2 的 `G0/0/1`）都划入了 `VLAN 10`，两台交换机通过 `G0/0/24` 直连，但 Ping 不通。最该优先检查的配置是？",
          options: [
            "两台 PC 是否都配了 `default-gateway`",
            "SW1 和 SW2 的 `G0/0/24` 是否配成了 `Trunk` 并且执行了 `port trunk allow-pass vlan 10`",
            "两台 PC 的显示器分辨率是否一致",
            "是否在 SW1 上开启了 IPv6 地址缩写"
          ],
          answer: 1,
          explain: "同 VLAN（同网段）跨交换机通信不走网关，靠的是交换机之间的 `Trunk` 干道！华为交换机 `Trunk` 默认只允许 `VLAN 1` 通过，漏敲 `port trunk allow-pass vlan 10` 是新手最常见的故障。"
        },
        {
          q: "在 STP 根桥选举中，三台交换机默认的优先级都是 `32768`。工程师通常会在核心交换机 SW1 上手动执行 `stp root primary`（或把优先级改成 `4096`），原因是？",
          options: [
            "因为核心交换机的 MAC 地址一定比接入交换机大，不改可能会让边缘小交换机意外当上根桥、导致流量绕远路",
            "不改优先级 STP 就完全不生效，不会堵塞任何端口",
            "改成 `4096` 可以把千兆网口直接提速成万兆",
            "为了关闭全网的 MAC 地址学习功能"
          ],
          answer: 0,
          explain: "STP 选根桥是「桥 ID 越小越优先（先比优先级，再比 MAC 地址）」。如果全默认 `32768`，一台老旧接入交换机可能只因 MAC 地址更小就夺走根桥宝座，导致全公司流量都绕去角落里那台小机器中转！"
        },
        {
          q: "两台核心交换机之间并排连了两根 1Gbps 网线，如果把它们捆绑成一个 `Eth-Trunk 1`（开启 `mode lacp-static`），最直接的好处是？",
          options: [
            "STP 会把其中一根锁成阻塞状态，防止环路",
            "逻辑上变成一根 2Gbps 宽车道，既有负载均衡又能在一根断线时毫秒不断网，且不触发二层环路",
            "可以让 VLAN 10 和 VLAN 20 在没有网关的情况下直接三层互通",
            "自动给所有电脑分配 IPv6 全球地址"
          ],
          answer: 1,
          explain: "`Eth-Trunk` 把多根物理并行链路合并成 1 根逻辑接口，STP 把它当单线看待无需阻塞，既实现带宽叠加（2Gbps）与负载分担，又自带链路级毫秒冗余保护。"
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
