/* 数通小白成长营 — 阶段 0：零基础启蒙预备营（4 节保姆级微课：0-1 ~ 0-4）
 * 教学铁律：绝不假设读者懂任何前置术语、二进制、十六进制、端口、TCP/UDP 或命令行操作。
 */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "bit-byte",
      term: "比特 (bit) 与字节 (Byte)",
      aliases: ["bit", "Byte", "Mbps", "MB/s", "带宽", "网速"],
      full: "Bit (b, 二进制位) vs Byte (B, 字节) · 1 Byte = 8 bits",
      stage: "ZERO",
      oneLiner: "宽带广告里的 Mbps 用的是小写 b（比特），软件下载显示的 MB/s 用的是大写 B（字节）。因为 1 字节等于 8 比特，所以 100M 宽带理论最高下载速度是 100 ÷ 8 = 12.5 MB/s！",
      analogy: "就像买饮用水：广告说每秒流过 100 小杯水（b），但下载器按大壶（B，1 大壶 = 8 小杯）记账，所以 100 小杯只装满 12.5 大壶。"
    },
    {
      key: "twisted-pair-fiber",
      term: "双绞线 (RJ45) 与光纤 (SFP)",
      aliases: ["网线", "双绞线", "RJ45", "水晶头", "光纤", "光模块", "SFP"],
      full: "Twisted Pair (Ethernet Cable / RJ45) & Optical Fiber (SFP Transceiver)",
      stage: "ZERO",
      oneLiner: "双绞线就是我们平时插电脑的水晶头网线（走电信号，便宜耐弯，单根最多跑 100 米）；光纤里面是玻璃丝（走激光光信号，不惧干扰，能跑几公里到几十公里），需要插进「光模块（SFP）」才能接设备。",
      analogy: "双绞线像小区里的普通柏油路（短距离实惠）；光纤像跨城高铁轨道（速度极快、一跑几十公里还不堵车），光模块就是高铁站台接口。"
    },
    {
      key: "console-port",
      term: "Console 调试口",
      aliases: ["Console", "console", "串口线", "配置线"],
      full: "Console Management Port（设备本地初始调试接口）",
      stage: "ZERO",
      oneLiner: "一台全新买来的企业交换机/路由器刚拆箱时，连 IP 也没有、Wi-Fi 也没有，根本没法远程连。工程师必须拿一根专门的 Console 调试线，把笔记本电脑直接捅进设备的 Console 口里，才能打开黑框敲下第一行配置。",
      analogy: "就像刚装修完还没通门铃的毛坯房，第一次进去装指纹锁，你必须拿房东给的「原始物理备用钥匙（Console 线）」直接开门。"
    },
    {
      key: "topology",
      term: "网络拓扑图 (Topology)",
      aliases: ["拓扑", "拓扑图", "星型", "树型", "网状"],
      full: "Network Topology（网络设备连接结构图）",
      stage: "ZERO",
      oneLiner: "把「谁用哪根线连着谁、几号口对几号口」画在纸上或屏幕上的简易地图。常见的有星型（大家连中心）、树型（公司大楼分层）、全网状（两两全连最稳但最贵）。",
      analogy: "网络拓扑图就是网络世界的「地铁线路图」——不按真实地理比例尺画，但一眼就能看懂坐哪一站换乘、哪条线断了会断哪片区。"
    },
    {
      key: "binary-system",
      term: "二进制 (0 和 1)",
      aliases: ["二进制", "Binary", "位权", "权重"],
      full: "Binary Numeral System（逢二进一计数法）",
      stage: "ZERO",
      oneLiner: "人类长了 10 根手指习惯用十进制（0~9 满十进一）；电脑内部全是小开关，只有「断电 = 0」和「通电 = 1」两种状态，所以只能用二进制。8 个开关排成一排，从左到右代表 128、64、32、16、8、4、2、1。",
      analogy: "把 8 个二进制位想成 8 盏标好价格的电灯（128 元、64 元……1 元）：亮着（1）就算钱，灭着（0）就不算，把亮灯的数字加起来就是十进制！"
    },
    {
      key: "hexadecimal",
      term: "十六进制 (0~9, A~F)",
      aliases: ["十六进制", "Hex", "0x", "A~F"],
      full: "Hexadecimal Numeral System（逢十六进一 · 用来把二进制变短）",
      stage: "ZERO",
      oneLiner: "二进制写出来太长（比如 11111111），人类看花眼！十六进制把每 4 个二进制位打包成 1 个字符：0~9 照旧，10~15 分别用字母 A~F 表示。MAC 地址和 IPv6 地址都是用它来缩短长度的。",
      analogy: "就像把散装的 4 颗鸡蛋装进 1 个小纸盒贴个缩写号——`1010`（10）直接写 `A`，`1111`（15）直接写 `F`，长度一下缩短 4 倍！"
    },
    {
      key: "osi-tcpip",
      term: "OSI 七层与 TCP/IP 分层模型",
      aliases: ["OSI", "OSI七层", "TCP/IP", "分层模型", "解封装"],
      full: "OSI 7-Layer Model & TCP/IP Reference Model",
      stage: "ZERO",
      oneLiner: "把「发消息」这件超级复杂的事拆成几个分工明确的小工位：应用层准备内容 → 传输层管可靠与软件门牌 → 网络层写最终 IP 门牌 → 数据链路层写下一跳 MAC → 物理层变电信号发出去。发信叫「封装（层层套盒）」，收信叫「解封装（层层拆盒）」。",
      analogy: "寄易碎花瓶不可能裸着扔给快递员：先套泡泡膜（应用）、再装木盒贴「轻拿轻放+分机号」（传输）、再贴城市快递单（网络）、装进麻袋贴中转站标签（数据链路）、最后装卡车上公路（物理）。"
    },
    {
      key: "tcp-udp",
      term: "TCP 与 UDP（传输层双兄弟）",
      aliases: ["TCP", "UDP", "三次握手", "四次挥手", "可靠传输"],
      full: "Transmission Control Protocol (TCP) vs User Datagram Protocol (UDP)",
      stage: "ZERO",
      oneLiner: "TCP 像打「挂号电话」：先三次握手确认双方在听，发丢了自动重发、乱序自动排好，慢一点但绝不丢字（网页/文件下载/微信文字）；UDP 像「喊大喇叭/寄明信片」：不管对面有没有接着直接狂发，极速低延迟（直播/语音通话/DNS 查询）。",
      analogy: "给老板发合同金额必须用 TCP（挂号签收确认）；看世界杯足球直播必须用 UDP（卡了半秒直接看最新画面，绝不要回头补发 3 秒前的旧球！）"
    },
    {
      key: "port-number",
      term: "端口号 (Port Number)",
      aliases: ["端口", "Port", "端口号", "80", "443", "53", "22"],
      full: "TCP / UDP Port Number (0–65535)",
      stage: "ZERO",
      oneLiner: "一台电脑同时开着浏览器、微信和音乐软件，数据包送到这台电脑后怎么知道该交给哪个软件？全靠 0~65535 的「端口号（软件窗口号）」！例如 HTTP 网页默认 80、HTTPS 加密网页 443、DNS 查域名 53、SSH 远程管理 22。",
      analogy: "IP 地址找到了「你们公司大楼」，但大楼里有前台、财务、快递柜几十个窗口；端口号就是具体的「分机号 / 业务窗口号」（比如 80 号窗口是网页服务）。"
    },
    {
      key: "dns-http",
      term: "DNS 域名解析与 HTTP/HTTPS 网页协议",
      aliases: ["DNS", "HTTP", "HTTPS", "域名", "URL"],
      full: "Domain Name System (UDP 53) & Hypertext Transfer Protocol (TCP 80/443)",
      stage: "ZERO",
      oneLiner: "电脑只认数字 IP 地址，但人类记不住 `110.242.68.3`，只记得 `www.baidu.com`。打开网页时，先由 DNS（默认 UDP 53）把域名翻译成 IP 地址，再由 HTTP（80）或加密版 HTTPS（443）把网页内容拉回浏览器显示。",
      analogy: "DNS 就是「114 查号台」（报店名给你查手机号）；HTTP/HTTPS 就是你拨通电话后礼貌点餐把网页端回来——带 S 的 HTTPS 相当于讲暗号加密通话，偷听者看不懂。"
    },
    {
      key: "yunshan-os",
      term: "华为 YunShan OS（云山操作系统）",
      aliases: ["YunShan", "YunShan OS", "VRP", "V600", "华为操作系统"],
      full: "Huawei YunShan OS (Next-Gen Network Operating System for HCIA V2.0)",
      stage: "ZERO",
      oneLiner: "就像你的手机跑鸿蒙/Android、电脑跑 Windows 一样，华为的企业交换机和路由器内部也有自己的操作系统！HCIA V2.0 正式由老款 VRP 升级到新一代 YunShan OS，但日常最核心的敲命令逻辑几乎一脉相承。",
      analogy: "相当于从旧款手机系统升级到最新版系统——界面更现代、安全更强，但你依然靠「点进设置 → 改配置 → 点保存」的同一套肌肉记忆来操作。"
    },
    {
      key: "cli-views",
      term: "命令行三级视图与 undo 反悔",
      aliases: ["用户视图", "系统视图", "接口视图", "system-view", "quit", "undo", "save"],
      full: "User View < > / System View [ ] / Interface View [ -GE... ] & undo / save",
      stage: "ZERO",
      oneLiner: "华为黑框命令分三层房间：尖括号 `<HUAWEI>` 是「参观大厅」（只能看状态和 save 保存）；敲 `system-view` 进方括号 `[HUAWEI]`「总控室」（改全局设置）；敲 `interface g0/0/1` 进 `[HUAWEI-GE0/0/1]`「某个网口小房间」。敲错了前面加 `undo` 就能撤销！",
      analogy: "千万别在客厅（尖括号）里找卧室灯的开关！先推门进对房间（看清括号形状和提示符名字），敲完记得回大厅敲 `save` 点保存，不然一断电全白敲。"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 0-1：认识网络世界、硬件长相、线缆、网速与拓扑
     * ====================================================================== */
    {
      id: "zero-01-network-world",
      order: 0.1,
      code: "0-1",
      stage: "ZERO",
      badgeClass: "badge-zero",
      duration: "约 12 分钟",
      sourceRef: "阶段 0 启蒙预备营 · 对应 HCIA V2.0 第1章零基础前置",
      title: "网线插上为什么就能上网？—— 认识网络硬件长相、线缆接口与网速真相",
      subtitle: "真正从零开始！不讲任何天书缩写，先认清公司机房里那些闪灯的铁盒子、各种线长什么样、为什么 100M 宽带下载只有 12.5MB/s",
      oneGoal: "一句话目标：分清家用路由器与企业交换机/路由器/防火墙各自干嘛，认得双绞线/光纤/Console 线，会算 100M 宽带真实下载速度。",
      learnHtml: `
        <div class="recap-box">
          <strong>👋 欢迎来到零基础启蒙第 0-1 课！（无需任何前置知识）</strong>
          <p>如果你以前一听“协议、交换机、子网掩码”就头大，完全正常——那不是你笨，是教材跳过了太多“以为你早就知道”的常识！从这一课起，我们把你当成<strong>第一次摸网线的纯小白</strong>，一格一格把楼梯垫稳。学完阶段 0 的 4 节小课，你再去看正式 HCIA 课程就会发现跟看故事书一样轻松！</p>
        </div>

        <div class="story-block">
          <h2>🏠 一、你家的「小无线路由器」其实一人打了四份工！</h2>
          <p>
            你肯定见过家里客厅那个长着几根天线的白色小盒子——我们平时叫它“路由器”。但其实，如果把家里那个小盒子放到 200 人的公司里，它当场就会累瘫！因为在企业机房里，它一个人干的四份活是被拆给<strong>四台专业铁盒子</strong>分别去干的：
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>专业设备名字</th>
                <th>长什么样（机房一眼认出）</th>
                <th>大白话职责</th>
                <th>家里小盒子里的“兼职部位”</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="term" data-term="switch">交换机（Switch）</span></td>
                <td>扁平长条盒，前面密密麻麻排着 <strong>24 个或 48 个网口</strong></td>
                <td>管“同一个房间/楼层内部”，让几十台电脑、打印机连在一起互传文件</td>
                <td>背面那 4 个黄色 LAN 插口</td>
              </tr>
              <tr>
                <td><span class="term" data-term="router">路由器（Router）</span></td>
                <td>接口数量较少，常带光纤口或专线口，机箱更厚实</td>
                <td>管“出远门跨网络”，把公司内网连到电信/联通互联网、选最好的路</td>
                <td>背面那个蓝色 WAN 口 + 拨号选路功能</td>
              </tr>
              <tr>
                <td><strong>防火墙（Firewall）</strong></td>
                <td>外形类似路由器，但标签常写 <code>FW / USG</code></td>
                <td>站在公司大门口的“安检保安”，拦住黑客扫描、木马和违规访问</td>
                <td>设置界面里简陋的“防蹭网/黑名单”</td>
              </tr>
              <tr>
                <td><strong>AC + 瘦 AP（无线）</strong></td>
                <td>AP 是天花板上的白色圆盘，AC 是机房里的管理盒</td>
                <td>把 Wi-Fi 信号铺满整栋大楼，员工拿着手机从 1 楼走到 8 楼不断线</td>
                <td>家用盒子上那几根小天线</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🏪 生活类比：街边小夫妻店 vs 大型购物中心</div>
            <p>家用路由器像街边小夫妻店——老板娘一个人既当收银、又理货、又看门、又送外卖；企业园区网像大型购物中心——必须拆成专业分工的<strong>保洁分拣队（交换机）+ 外部货运站（路由器）+ 安保特警队（防火墙）+ 广播覆盖系统（AC+AP）</strong>，各司其职才扛得住上千人同时上网！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔌 二、连接这些铁盒子的 3 种常见线缆（别再插错口！）</h2>
          <p>把设备买回机房摆上机柜后，要用线把它们接起来。入门最常碰到的就这 3 种线，记住 <span class="term" data-term="twisted-pair-fiber">双绞线、光纤</span> 和 <span class="term" data-term="console-port">Console 调试线</span>：</p>
          <p>
            1. <strong>双绞线（平时说的“网线”）：</strong>透明塑料头叫 <strong>RJ45 水晶头</strong>，插进写着 <code>GE</code>（千兆电口）的方口会“咔哒”一声锁住。内部是 8 根两两缠绕的铜丝，走的是<strong>电信号</strong>。便宜耐折，但<strong>有效传输距离最多 100 米</strong>——超过了信号就衰弱掉包！<br/>
            2. <strong>光纤 + 光模块（SFP）：</strong>光纤芯是细如头发丝的玻璃，走的是<strong>激光信号</strong>，一跑就是几公里甚至几十公里还不怕雷电干扰！不过玻璃丝不能直接捅进方网口，得先插进一个叫 <strong>SFP 光模块</strong>的银色小金属块，再推进设备的 SFP 光口里。<em>⚠️ 千万别拿眼睛直视亮着的光纤口，不可见激光可能伤眼！</em><br/>
            3. <strong><span class="term" data-term="console-port">Console 调试线</span>：</strong>新设备刚拆箱时没有任何 IP 地址，没法通过网线远程登录。工程师必须用这根浅蓝色扁平线（或 USB 转 Console 线），一头插笔记本、一头插设备标着 <code>CONSOLE</code> 的口，才能敲下人生第一行配置命令！
          </p>
        </div>

        <div class="story-block">
          <h2>💧 三、揭秘宽带最大误会：为什么 100M 宽带下载最高只有 12.5 MB/s？</h2>
          <p>
            几乎每个小白都骂过运营商：“我明明办了 <strong>100M</strong> 宽带，怎么下载游戏最快才 <strong>12 MB/s</strong>，是不是坑我钱？！”其实运营商没骗你，只是<strong>大小写字母不一样</strong>——这就是 <span class="term" data-term="bit-byte">比特 (b) 与字节 (B)</span> 的坑！
          </p>
          <p>
            • <strong>运营商广告单位：</strong><code>100 Mbps</code>（注意是<strong>小写 <code>b</code></strong>，bit，比特），代表每秒传输 100 兆个 0 或 1。<br/>
            • <strong>浏览器/迅雷下载单位：</strong><code>12.5 MB/s</code>（注意是<strong>大写 <code>B</code></strong>，Byte，字节），电脑存文件按“字节”算账。<br/>
            • <strong>铁律换算公式：</strong><strong><code>1 字节 (B) = 8 比特 (b)</code></strong>！所以以后看到任何宽带数值，<strong>直接除以 8</strong> 就是真实理论下载速度：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>宽带套餐（小写 b）</th><th>除以 8 的计算过程</th><th>理论最高下载速度（大写 B）</th></tr>
            </thead>
            <tbody>
              <tr><td><code>100 Mbps</code>（百兆）</td><td><code>100 ÷ 8</code></td><td><strong><code>12.5 MB/s</code></strong></td></tr>
              <tr><td><code>300 Mbps</code>（三百兆）</td><td><code>300 ÷ 8</code></td><td><strong><code>37.5 MB/s</code></strong></td></tr>
              <tr><td><code>1000 Mbps</code>（千兆）</td><td><code>1000 ÷ 8</code></td><td><strong><code>125 MB/s</code></strong>（现实中受损耗约 110~120 MB/s）</td></tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🗺️ 四、拓扑图（Topology）：工程师画给彼此看的“网络地铁图”</h2>
          <p>
            以后你会看到满教材都是方块、圆柱和折线组成的图，叫 <span class="term" data-term="topology">网络拓扑图（Topology）</span>。画法就跟地铁线路图一样：长方扁盒一般画交换机、圆饼十字箭头画路由器、砖墙图标画防火墙、云朵代表运营商互联网。最常见的 3 种连法：
          </p>
          <p>
            • <strong>星型：</strong>所有电脑都连向中间那台交换机（最常见，加电脑容易，但中心坏了全瘫）。<br/>
            • <strong>树型：</strong>大公司大楼的经典画法（一楼层层汇到总机房核心，易扩建，高层挂了影响一大片）。<br/>
            • <strong>网状（部分/全网状）：</strong>重点设备两两多拉备用线（一条被挖断还有另一条兜底，最稳但更花钱）。
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">🖥️ 零基础也能立刻试的小命令（先感受一下“查看自己电脑网络状态”）</div>
          <pre class="cli-decode-code">Windows 打开 cmd 黑框输入：  ipconfig
macOS 打开「终端」输入：     ifconfig</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>ip</code> 网际协议地址</span>
            <span class="cli-word-chip"><code>config</code> configuration（配置信息）</span>
            <span class="cli-word-chip"><code>if</code> interface（网络接口/网卡）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">这节课不用记背命令！只是让你知道：每个看着吓人的英文命令，拆开都是很直白的英文单词缩写。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我怎么分辨交换机和路由器？它们长得都像铁盒子啊！</div>
            <div class="qa-a">看正面网口数量和名字！<strong>交换机</strong>通常密密麻麻有 24 或 48 个电口（插员工电脑），型号多带 <code>S</code>（如 Huawei S5735）；<strong>路由器</strong>口少得多（常只有几个电口/光口），型号多带 <code>AR / NE</code>。当然最本质的区别是职责：交换机管屋里互传，路由器管跨网指路。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：买了一根 150 米的双绞线网线把仓库和办公室直接连起来，行不行？</div>
            <div class="qa-a">不行！普通双绞线电信号标准极限是 <strong>100 米</strong>，150 米会出现严重丢包甚至连灯都不亮。正确做法是在中间加一台交换机接力，或者直接改拉<strong>光纤 + 光模块</strong>。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：如果我家里办了千兆宽带，为什么电脑测速还是卡在 90 多 Mbps（不到 12 MB/s）？</div>
            <div class="qa-a">十有八九是中间某一段用了老旧的<strong>百兆网线（只有 4 芯通）</strong>或老旧百兆路由器接口，把千兆水流卡成了百兆小水管！记住：木桶装多少水取决于最细的那一截。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 企业把家用盒子拆成四份专业工种：<strong>交换机（屋里连设备）、路由器（跨网选路）、防火墙（门口安检）、AC+AP（全楼 Wi-Fi）</strong>。<br/>
          2. <strong>双绞线</strong>便宜但限 100 米；<strong>光纤 + 光模块</strong>跑几公里不怕干扰；新设备开箱第一次配置要靠 <strong>Console 线</strong>。<br/>
          3. 宽带换算铁律：<strong>小写 <code>b</code>（Mbps）÷ 8 = 大写 <code>B</code>（MB/s）</strong>！<br/>
          <em>👉 下节课（0-2）预告：我们用「8 盏电灯」玩游戏，5 分钟让你彻底看懂二进制 0/1 和十六进制 A~F，以后看 IP 地址和子网掩码再也不发怵！</em>
        </div>
      `,
      vizId: "viz-zero-network-world",
      vizIntro: "点击下方「下一步」，直观对比家用四合一 vs 企业专业铁盒子，看懂 3 种常见线缆、100M÷8=12.5MB/s 的水管换算，以及网络拓扑图的 3 种基本形态！",
      labId: "lab-zero-network-world",
      labIntro: "你第一天去小公司机房当实习生！按主管的 3 个小任务挑对设备、选对线缆、算出真实下载速度。随便选错也没关系，每次都会用人话告诉你为什么！",
      quizzes: [
        {
          q: "公司办了 `200 Mbps` 的光纤宽带，在没有任何损耗的理想情况下，电脑下载电影软件显示的最高速度是多少？",
          options: [
            "`200 MB/s`",
            "`25 MB/s`（因为 `1 Byte = 8 bits`，`200 ÷ 8 = 25`）",
            "`100 MB/s`",
            "`1600 MB/s`"
          ],
          answer: 1,
          explain: "牢记大小写区别：宽带用小写 `b`（比特 Mbps），下载软件用大写 `B`（字节 MB/s），换算要除以 8：`200 ÷ 8 = 25 MB/s`。"
        },
        {
          q: "行政部要从 1 号楼机房拉一根线到距离 **800 米** 外的仓库机房，既要稳定抗雷电干扰又要高速传输。应该选哪种线缆方案？",
          options: [
            "直接拉一根 800 米的普通 RJ45 双绞线网线",
            "拉一条 Console 浅蓝色调试线",
            "拉**光纤**，并在两端设备上插上匹配的 **SFP 光模块**",
            "把两根普通电话线拧在一起"
          ],
          answer: 2,
          explain: "普通双绞线电信号最大有效距离只有 100 米！超过 100 米甚至跨楼宇（如 800 米），必须使用光纤配合 SFP 光模块传输光信号。"
        },
        {
          q: "刚从纸箱里拆出一台全新的华为企业交换机，它没有任何 IP 地址也没连网，你想给它敲下第一行配置命令，第一步应该怎么连？",
          options: [
            "用手机蓝牙搜它的名字直接连",
            "用专门的 **Console 调试线**，连接电脑与交换机标着 `CONSOLE` 的管理口",
            "直接往电脑浏览器里输入 `www.huawei.com`",
            "给它插一根 500 米的光纤就会自动出现桌面"
          ],
          answer: 1,
          explain: "全新未配置设备没有任何网络地址，无法远程 SSH 登录，第一次初始化必须用 Console 线直连本地 `CONSOLE` 口打开命令行界面。"
        },
        {
          q: "在一个标准企业机房里，哪台设备主要负责「插满几十台同办公室电脑的网线，让它们在同一个房间内高速互传文件」？",
          options: [
            "交换机（Switch，正面通常有 24 或 48 个网口）",
            "SFP 光模块",
            "Console 调试线",
            "显示器电源线"
          ],
          answer: 0,
          explain: "交换机是局域网内部的“插线板 + 分拣员”，正面通常排满 24/48 个网口，负责同一房间/楼层内部的高速数据交换。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 0-2：8 盏电灯搞懂二进制、十进制与十六进制
     * ====================================================================== */
    {
      id: "zero-02-binary-hex",
      order: 0.2,
      code: "0-2",
      stage: "ZERO",
      badgeClass: "badge-zero",
      duration: "约 14 分钟",
      sourceRef: "阶段 0 启蒙预备营 · IP 子网划分与 MAC/IPv6 必备数学基础",
      title: "电脑只认识 0 和 1？—— 用 8 盏电灯 5 分钟学会二进制、十进制与十六进制",
      subtitle: "别再害怕背公式！只要会小学加法（128+64=192），就能亲手把任意 IP 数字、子网掩码和 MAC 字母翻译得明明白白",
      oneGoal: "一句话目标：记住 8 盏电灯的权重 128~1，能把 8 位二进制和十进制互转，并看懂十六进制 0~9/A~F 为什么用于 MAC 和 IPv6。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天为什么要学“数数”？</strong>
          <p>上节课我们知道，网线里跑的是电信号，光纤里跑的是光信号——不管是电还是光，设备最容易辨认的只有两种状态：<strong>亮/高电平（记作 <code>1</code>）</strong>和<strong>灭/低电平（记作 <code>0</code>）</strong>。以后看 IP 地址里的 <code>192.168.1.10</code>、子网掩码 <code>255.255.255.192</code>、甚至 MAC 地址里的 <code>00-E0-FC-1A</code>，背后全都是 <code>0</code> 和 <code>1</code>！今天花 10 分钟学会这个小魔术，后面学子网划分直接像作弊一样简单！</p>
        </div>

        <div class="story-block">
          <h2>💡 一、8 盏标好数字的电灯（背下这一排数字，受用一生！）</h2>
          <p>
            人类因为长了 10 根手指，所以数到 9 就“满十进一”（十进制）。电脑没有手指，只有无数个小开关，所以“满二进一”（<span class="term" data-term="binary-system">二进制</span>）。网络世界最爱把 <strong>8 个开关打包成一组</strong>（刚好是 <code>1 字节 / 8 比特</code>，比如 IP 地址的每一段都是这样 8 个开关！）。
          </p>
          <p>
            现在把这 8 个开关想象成 <strong>8 盏排成一列的魔法电灯</strong>——从右往左每往左走一格，灯身上的数字就<strong>翻一倍</strong>：
          </p>
          <table class="compare-table" style="text-align: center;">
            <thead>
              <tr>
                <th>第 1 盏</th><th>第 2 盏</th><th>第 3 盏</th><th>第 4 盏</th><th>第 5 盏</th><th>第 6 盏</th><th>第 7 盏</th><th>第 8 盏</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong><code>128</code></strong></td>
                <td><strong><code>64</code></strong></td>
                <td><strong><code>32</code></strong></td>
                <td><strong><code>16</code></strong></td>
                <td><strong><code>8</code></strong></td>
                <td><strong><code>4</code></strong></td>
                <td><strong><code>2</code></strong></td>
                <td><strong><code>1</code></strong></td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🎁 游戏规则超级简单：亮灯（1）就加上它的数字，灭灯（0）就当 0！</div>
            <p>如果 8 盏灯<strong>全部熄灭</strong>（<code>00000000</code>）= <strong><code>0</code></strong>；如果 8 盏灯<strong>全部亮起</strong>（<code>11111111</code>）= <code>128+64+32+16+8+4+2+1</code> = <strong><code>255</code></strong>！这就是为什么你在电脑里看到的 IP 地址每一段<strong>永远只能在 <code>0 ~ 255</code> 之间，不可能出现 <code>256</code> 或 <code>300</code>！</strong></p>
          </div>
        </div>

        <div class="story-block">
          <h2>✏️ 二、零跳跃手把手算 3 个最常见的网络数字！</h2>
          <p>以后学 IP 地址和子网掩码，天天都能撞见这几个老熟人。我们一步一步当场算一遍：</p>
          <p>
            <strong>例题 1：把二进制 <code>11000000</code> 翻成十进制</strong><br/>
            对号入座摆到 8 盏灯上：第 1 盏（<code>128</code>）亮着、第 2 盏（<code>64</code>）亮着、剩下 6 盏全灭！<br/>
            → 加起来：<code>128 + 64 = <strong>192</strong></code>！（熟不熟？<code>192.168.x.x</code> 的 <code>192</code> 和子网掩码 <code>.192</code> 就是这么来的！）
          </p>
          <p>
            <strong>例题 2：把十进制 <code>168</code> 翻成 8 位二进制（减法挑灯法！）</strong><br/>
            口诀：<strong>从左往右试灯，装得下就点亮（写 1）并减掉，装不下就灭灯（写 0）！</strong><br/>
            • <code>168 ≥ 128</code>？够！第 1 盏亮（<strong>1</strong>），剩 <code>168 - 128 = 40</code><br/>
            • <code>40 ≥ 64</code>？不够！第 2 盏灭（<strong>0</strong>），仍剩 <code>40</code><br/>
            • <code>40 ≥ 32</code>？够！第 3 盏亮（<strong>1</strong>），剩 <code>40 - 32 = 8</code><br/>
            • <code>8 ≥ 16</code>？不够！第 4 盏灭（<strong>0</strong>），仍剩 <code>8</code><br/>
            • <code>8 ≥ 8</code>？刚刚好！第 5 盏亮（<strong>1</strong>），剩 <code>0</code>！剩下三盏全灭（<strong>000</strong>）<br/>
            → 拼在一起就是 <strong><code>10101000</code></strong>！验算：<code>128 + 32 + 8 = 168</code>，分毫不差！
          </p>
          <p>
            <strong>例题 3：提前剧透一个子网掩码超常用数列（以后直接秒背！）</strong><br/>
            从左往右连续点亮 1 盏 = <code>128</code>；连续亮 2 盏 = <code>128+64 = <strong>192</strong></code>；亮 3 盏 = <code>192+32 = <strong>224</strong></code>；亮 4 盏 = <code><strong>240</strong></code>；亮 5 盏 = <code><strong>248</strong></code>；亮 6 盏 = <code><strong>252</strong></code>；亮 7 盏 = <code><strong>254</strong></code>；全亮 8 盏 = <code><strong>255</strong></code>！
          </p>
        </div>

        <div class="story-block">
          <h2>🧩 三、为什么 MAC 地址里有字母 A~F？认识「十六进制」打包术</h2>
          <p>
            一台电脑的身份证（MAC 地址）有整整 <strong>48 位二进制</strong>，要是直接写 48 个 0 和 1，人类看一眼就眼花！所以聪明人发明了 <span class="term" data-term="hexadecimal">十六进制</span>：<strong>每 4 个二进制位（只用后四盏灯 <code>8、4、2、1</code>）打包压缩成 1 个字符！</strong>
          </p>
          <p>
            4 盏灯全灭是 <code>0</code>，全亮是 <code>8+4+2+1 = 15</code>。从 0 到 9 正常写数字，但 <strong>10 到 15 如果写两位数会混淆，于是借用英文字母 A~F 来顶班</strong>：
          </p>
          <table class="compare-table" style="text-align: center;">
            <thead>
              <tr><th>十进制</th><th>0~9</th><th>10</th><th>11</th><th>12</th><th>13</th><th>14</th><th>15</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>十六进制</strong></td><td><code>0~9</code></td><td><strong><code>A</code></strong></td><td><strong><code>B</code></strong></td><td><strong><code>C</code></strong></td><td><strong><code>D</code></strong></td><td><strong><code>E</code></strong></td><td><strong><code>F</code></strong></td></tr>
              <tr><td><strong>4 位二进制</strong></td><td><code>0000~1001</code></td><td><code>1010</code></td><td><code>1011</code></td><td><code>1100</code></td><td><code>1101</code></td><td><code>1110</code></td><td><code>1111</code></td></tr>
            </tbody>
          </table>
          <p>
            比如刚才的 8 位二进制 <code>11111111</code>（255），劈成两半：左边 <code>1111</code> → <code>F</code>，右边 <code>1111</code> → <code>F</code>，合起来就是超帅的 <strong><code>FF</code></strong>（通常前面加个 <code>0x</code> 标记十六进制，写作 <code>0xFF</code>）！以后你看到 MAC 地址 <code>FF-FF-FF-FF-FF-FF</code>，一眼就知道它其实是“全都是 1（全网广播喊话）”！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">🛠️ 日常自查技巧：其实不用手算，但一定要懂原理！</div>
          <pre class="cli-decode-code">0x1A  →  拆成左半 1 (0001) + 右半 A=10 (1010)  →  0001 1010  =  16 + 8 + 2  =  26</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>0x</code> 前缀：声明后面是十六进制，不是十进制</span>
            <span class="cli-word-chip"><code>1</code> 左半 4 位 = 16（1×16）</span>
            <span class="cli-word-chip"><code>A</code> 代表数字 10（8+2）</span>
            <span class="cli-word-chip"><code>26</code> 最终十进制值（16+10）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">实战中 Windows 自带「计算器 → 切换到程序员模式」一秒转换；但考场没有计算器，熟练掌握 8 盏灯加法能让你稳拿 IPv4 子网题和 IPv6 缩写题！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我必须把 0 到 255 每个数的二进制都背下来吗？</div>
            <div class="qa-a">千万别死背！你只需要记住那 <strong>8 个灯的数字（128, 64, 32, 16, 8, 4, 2, 1）</strong>，外加左边连续亮灯的 <code>128/192/224/240/248/252/254/255</code>。其他任何数字 5 秒钟现场加减就出来了！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：十六进制里的 <code>0x10</code> 是十吗？</div>
            <div class="qa-a">不是！这是新手最常栽的坑！十六进制“满十六才进一”，所以 <code>0x10</code> 左边那个 <code>1</code> 代表 <strong>1 个 16</strong>，加上右边 <code>0</code>，在十进制里其实是 <strong>16</strong>！十进制的 10 在十六进制里写作 <code>A</code>。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：学 MAC 地址或 IPv6 时大小写 <code>a~f</code> 和 <code>A~F</code> 有区别吗？</div>
            <div class="qa-a">完全没有区别！<code>0x1a</code> 和 <code>0x1A</code> 表示的数值一模一样，写哪一种设备都能认懂。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 8 盏二进制灯权重：<strong><code>128 · 64 · 32 · 16 · 8 · 4 · 2 · 1</code></strong>，亮写 1、灭写 0，全灭 0、全亮 255。<br/>
          2. 牢记左边连续亮灯速查：<strong><code>128 · 192 · 224 · 240 · 248 · 252 · 254 · 255</code></strong>（下章子网划分天天用！）。<br/>
          3. <strong>十六进制</strong>就是把 4 个二进制位打包成 1 个符号（<code>10~15 = A~F</code>），专治超长二进制眼花。<br/>
          <em>👉 下节课（0-3）预告：揭秘「快递七层打包法」（OSI/TCP-IP）、为什么微信文字不丢字而直播不卡（TCP/UDP）和软件门牌号（端口）！</em>
        </div>
      `,
      vizId: "viz-zero-binary-hex",
      vizIntro: "点击步骤按钮，看着 8 盏权重电灯一盏盏点亮，直观拆解 192、168、255，以及如何 4 位一打包变身十六进制 0xFF 与 0x1A！",
      labId: "lab-zero-binary-hex",
      labIntro: "超好玩的「8 盏电灯实时计算器」！亲手点击每一盏灯开关，实时看二进制、十进制、十六进制同步跳动。完成 3 个点亮目标即可通关！",
      quizzes: [
        {
          q: "IP 地址的每一段都是 8 位二进制数，那么下面哪一个数字 **不可能** 出现在合法的 IPv4 地址里？",
          options: [
            "`0`（8 盏灯全灭）",
            "`192`（128 + 64 亮起）",
            "`255`（8 盏灯全亮）",
            "`260`（超过了 8 位二进制能表示的最大值 255）"
          ],
          answer: 3,
          explain: "8 盏灯全部点亮时 `128+64+32+16+8+4+2+1 = 255`，所以 IPv4 每段十进制数字绝对只能在 `0 ~ 255` 之间，出现 `260` 一定是写错了！"
        },
        {
          q: "8 位二进制 `11100000` 转换成十进制是多少？（提示：左边前 3 盏灯亮起）",
          options: [
            "`192`（128 + 64）",
            "`224`（128 + 64 + 32）",
            "`240`（128 + 64 + 32 + 16）",
            "`128`"
          ],
          answer: 1,
          explain: "前 3 盏灯权重分别为 `128`、`64`、`32`，相加得 `128 + 64 + 32 = 224`！记住它，后面子网掩码 `/27` 就是 `255.255.255.224`。"
        },
        {
          q: "十六进制字母 `F` 对应十进制的哪个数、以及 4 位二进制的哪一串？",
          options: [
            "十进制 `15`，二进制 `1111`",
            "十进制 `16`，二进制 `10000`",
            "十进制 `10`，二进制 `1010`",
            "十进制 `14`，二进制 `1110`"
          ],
          answer: 0,
          explain: "十六进制里 `0~9` 照旧，`A=10, B=11, C=12, D=13, E=14, F=15`。`F` 对应 4 盏灯全亮：`8+4+2+1 = 15`，写作 `1111`。"
        },
        {
          q: "在看设备抓包信息时看到一个数字 `0x10`，它换算成人类熟悉的十进制其实是？",
          options: [
            "`10`",
            "`8`",
            "`16`（十六进制逢十六进一）",
            "`255`"
          ],
          answer: 2,
          explain: "看到 `0x` 就提醒自己这是十六进制！左边的 `1` 代表 `1 × 16 = 16`，加上右边 `0` 等于十进制 `16`（十进制的 `10` 在十六进制写作 `A`）。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 0-3：OSI/TCP-IP 分层、TCP vs UDP、端口号、DNS 与 HTTP
     * ====================================================================== */
    {
      id: "zero-03-osi-tcp-udp",
      order: 0.3,
      code: "0-3",
      stage: "ZERO",
      badgeClass: "badge-zero",
      duration: "约 15 分钟",
      sourceRef: "阶段 0 启蒙预备营 · 对应 HCIA V2.0 第1章协议分层与应用层服务",
      title: "快递七层打包法 —— OSI/TCP-IP 分层、TCP vs UDP 三次握手与端口号",
      subtitle: "搞懂浏览器敲下网址的那一瞬间发生了什么：为什么有 DNS/HTTP、TCP 为啥要聊三句话才发数据、80/443/53/22 这些端口数字是谁",
      oneGoal: "一句话目标：能按顺序说出 TCP/IP 常见分层分工，分清 TCP（可靠慢）与 UDP（极速无连接）的适用场景，记住 4 个最常见端口号。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么痛点？</strong>
          <p>上节课我们知道电脑底层其实全是一堆 <code>0</code> 和 <code>1</code>。但你发微信时打的是汉字，电脑同时还开着抖音、网页和音乐软件。把文字变成 <code>0/1</code> 安全送到对方<strong>正确的那个软件里</strong>，步骤太多太乱了！于是工程师发明了「<strong>分层分工打包法</strong>」——每一层只管好自己手头那一件小事。</p>
        </div>

        <div class="story-block">
          <h2>📦 一、寄易碎花瓶 = TCP/IP 分层封装（OSI 七层 &amp; 实用五层对照）</h2>
          <p>
            书上常把网络分成 <strong>OSI 七层</strong>（理论教科书版）和 <strong>TCP/IP 对等五层</strong>（真实干活版），本质完全一样！理解 <span class="term" data-term="osi-tcpip">OSI 与 TCP/IP 分层</span> 最好的办法就是想象你在网上寄一个花瓶（每往下走一层，就多套一个盒子写一张新单子，叫 <span class="term" data-term="encapsulation">封装</span>；对面收到后一层层拆盒子，叫<strong>解封装</strong>）：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>TCP/IP 层次</th><th>对应 OSI 七层</th><th>生活寄花瓶步骤</th><th>这层贴的“核心单子/数据叫啥”</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>应用层</strong></td>
                <td>应用/表示/会话层</td>
                <td>写好要送的话、包好花瓶本身</td>
                <td><strong>数据（Data）</strong> · HTTP 网页、DNS 域名、SSH</td>
              </tr>
              <tr>
                <td><strong>传输层</strong></td>
                <td>传输层</td>
                <td>选「挂号签收」还是「大喇叭直喊」，并标出<strong>交给哪个软件</strong></td>
                <td><strong>数据段（Segment）</strong> · TCP / UDP + <strong>端口号</strong></td>
              </tr>
              <tr>
                <td><strong>网络层</strong></td>
                <td>网络层</td>
                <td>写明最终收件人的<strong>省市门牌号</strong>（全程不变）</td>
                <td><strong>数据包（Packet）</strong> · 源/目的 <strong>IP 地址</strong>（路由器看这层）</td>
              </tr>
              <tr>
                <td><strong>数据链路层</strong></td>
                <td>数据链路层</td>
                <td>写明<strong>这一段路交给哪位中转站</strong></td>
                <td><strong>数据帧（Frame）</strong> · 源/目的 <strong>MAC 地址</strong>（交换机看这层）</td>
              </tr>
              <tr>
                <td><strong>物理层</strong></td>
                <td>物理层</td>
                <td>真正把盒子装上卡车开上公路</td>
                <td><strong>比特流（Bit）</strong> · 0 和 1 的电信号/光脉冲</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">💡 为什么一定要分层，不能全糊成一团？</div>
            <p>因为分层之后<strong>换一层不影响其他层</strong>！你家把“网线（物理层）”换成“Wi-Fi”，你微信发文字（应用层）的代码一行都不用改！哪层出故障也能逐层排查。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🤝 二、传输层双兄弟：TCP「打挂号电话」vs UDP「喊大喇叭」</h2>
          <p>到了传输层，数据要二选一挑个快递性格——这就是大名鼎鼎的 <span class="term" data-term="tcp-udp">TCP 与 UDP</span>：</p>
          <p>
            <strong>1. TCP（Transmission Control Protocol，可靠但稍慢）：</strong>发送正式数据前，双方必须先来一段<strong>「三次握手」</strong>确认彼此在场（就跟打电话确认信号一样）：<br/>
            • 第 1 句（你 → 服务器）：<code>SYN</code> “喂，能听见吗？我想建个连接！”<br/>
            • 第 2 句（服务器 → 你）：<code>SYN + ACK</code> “听得见！我也准备好啦，你听得见我吗？”<br/>
            • 第 3 句（你 → 服务器）：<code>ACK</code> “听得见！开始正式传数据吧！”<br/>
            传输过程中，每发一段都要对方签收（ACK），<strong>丢了一段自动重发、乱序自动排好</strong>，适合<strong>网页、下载文件、微信文字、发邮件</strong>等绝不能错一个字的场景！
          </p>
          <p>
            <strong>2. UDP（User Datagram Protocol，极速无连接）：</strong>压根不打招呼握手！拿起来就往外甩，丢了也不补发。听着好像不靠谱？但在<strong>直播、视频通话、在线吃鸡、DNS 域名查询</strong>里它简直是神！试想你在打语音电话，3 秒前有个字卡丢了，你肯定不希望等它回头重新念那个字导致全程延迟吧？
          </p>
        </div>

        <div class="story-block">
          <h2>🪟 三、端口号（Port）与你每天都在用的 DNS / HTTP / HTTPS</h2>
          <p>
            如果一台服务器既提供网站服务，又允许工程师远程登录管理，数据包抵达这台服务器后怎么知道敲哪扇门？靠传输层里写着的 <span class="term" data-term="port-number">端口号（Port，0~65535）</span>！小白先记死这 <strong>5 个高频王牌端口</strong>：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>常见协议</th><th>传输层用谁</th><th>默认端口号</th><th>大白话干嘛用的</th></tr>
            </thead>
            <tbody>
              <tr><td><strong><span class="term" data-term="dns-http">DNS</span></strong></td><td>UDP（为主）</td><td><strong><code>53</code></strong></td><td>“114 查号台”：把 <code>www.baidu.com</code> 翻译成数字 IP</td></tr>
              <tr><td><strong><span class="term" data-term="dns-http">HTTP</span></strong></td><td>TCP</td><td><strong><code>80</code></strong></td><td>普通明文网页（地址栏 <code>http://</code>，容易被偷看）</td></tr>
              <tr><td><strong><span class="term" data-term="dns-http">HTTPS</span></strong></td><td>TCP</td><td><strong><code>443</code></strong></td><td><strong>加密安全网页</strong>（地址栏小锁头 <code>https://</code>）</td></tr>
              <tr><td><strong>SSH / STelnet</strong></td><td>TCP</td><td><strong><code>22</code></strong></td><td>工程师加密远程登录机房设备敲命令</td></tr>
              <tr><td><strong>Telnet（老旧已淘汰）</strong></td><td>TCP</td><td><strong><code>23</code></strong></td><td>明文裸奔远程登录（密码直接暴露在网线上，现网禁用！）</td></tr>
            </tbody>
          </table>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">🖥️ 逐词翻译：用命令行亲眼看看 DNS 查电话簿！</div>
          <pre class="cli-decode-code">nslookup www.huawei.com</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>ns</code> Name Server（域名服务器）</span>
            <span class="cli-word-chip"><code>lookup</code> 查一查、查询</span>
            <span class="cli-word-chip"><code>www.huawei.com</code> 你记得的网址（域名）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">在自己电脑的 cmd / 终端里敲这行，就能亲眼看到 DNS（UDP 53）怎么把好记的字母域名瞬间翻译成一串数字 IP！（以后断网排障“QQ 能登但网页打不开”，九成就是 DNS 挂了！）</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：为什么微信/QQ 聊天有时能发出去，但浏览器死活打不开网页？</div>
            <div class="qa-a">因为 QQ/微信可能缓存了服务器 IP 直接就能连，而打开新网页必须先靠 <strong>DNS（端口 53）</strong>把域名翻译成 IP！DNS 服务器地址填错或断了，就会出现“聊天正常、网页打不开”的经典现象。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：交换机和路由器各自拆到第几层盒子？</div>
            <div class="qa-a">普通二层<strong>交换机</strong>只看<strong>数据链路层（第 2 层）的 MAC 地址</strong>，不拆里面的 IP；<strong>路由器</strong>会拆到<strong>网络层（第 3 层）看 IP 地址</strong>指路！这就是大家常说“交换机是二层设备、路由器是三层设备”的原因。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：我的浏览器访问 HTTPS 443，那我自己电脑上的端口也是 443 吗？</div>
            <div class="qa-a">不是！<strong>服务器</strong>用固定众所周知的端口（如 443）等大家来敲门；<strong>你自己电脑</strong>会随机挑一个闲置高位端口（比如 51234）发起连接，这样你同时开 10 个网页标签页回包也不会互相串台！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 寄数据按 <strong>应用 → 传输 → 网络 → 数据链路 → 物理</strong> 逐层套盒（封装），收信逐层拆盒（解封装）。<br/>
          2. <strong>TCP</strong> 先三次握手、可靠防丢（网页/文件）；<strong>UDP</strong> 不握手直接发、极速低延迟（直播/语音/DNS）。<br/>
          3. 先记死 4 个王牌端口：<strong>DNS = 53 · HTTP = 80 · HTTPS = 443 · SSH = 22</strong>。<br/>
          <em>👉 下节课（0-4）预告：终于要亲手摸华为交换机的黑框命令行啦！教你三级视图、按 <code>?</code> 和 <code>Tab</code> 偷懒、敲错怎么 <code>undo</code> 反悔，最后 <code>save</code> 保存防断电！</em>
        </div>
      `,
      vizId: "viz-zero-osi-tcp-udp",
      vizIntro: "点击步骤按钮，跟着「打开网页」的请求体验一次完整的五层封装打包、TCP 三次握手对话、以及 DNS 53 → HTTPS 443 接力过程！",
      labId: "lab-zero-osi-tcp-udp",
      labIntro: "3 个零惩罚互动小任务：把快递打包层序排对、帮 4 种日常业务选对 TCP/UDP，再把 4 个协议对应到正确的端口号！",
      quizzes: [
        {
          q: "你正在用浏览器访问一个带小锁头的加密购物网站 `https://...`，它默认在传输层使用哪种协议和端口号？",
          options: [
            "`UDP 53`",
            "`TCP 443`（HTTPS 加密网页，可靠不丢字）",
            "`TCP 80`（明文 HTTP）",
            "`TCP 23`（老旧 Telnet）"
          ],
          answer: 1,
          explain: "带小锁头的加密网页是 `HTTPS`，为了保证订单金额和页面不错不漏，它走可靠的 `TCP`，默认端口号是 `443`（明文 HTTP 才是 80）。"
        },
        {
          q: "以下哪一种场景最适合使用 **UDP** 协议（不握手、极速直发、偶尔丢一包也不回头重发）？",
          options: [
            "去银行网站转账 10 万元",
            "下载一份公司年度 Excel 财务报表",
            "正在进行的 **实时高清语音/视频会议**",
            "用 SSH 登录核心交换机修改路由配置"
          ],
          answer: 2,
          explain: "实时语音/视频最怕延迟卡顿，宁愿偶尔糊一帧也不能等几秒重传旧画面，所以最适合 UDP；转账、下载、SSH 必须一字不差，用 TCP！"
        },
        {
          q: "在 TCP/IP 五层模型中，数据从你的电脑往下发出时，最先贴的是哪个地址、然后才是哪个地址（由内到外封装顺序）？",
          options: [
            "先装数据（应用）→ 贴端口号（传输）→ 贴 IP 地址（网络）→ 贴 MAC 地址（数据链路）→ 变电/光信号（物理）",
            "先变电信号 → 再贴 IP 地址 → 最后写微信文字内容",
            "先贴 MAC 地址 → 再贴端口号 → 最后贴 IP 地址",
            "全部混在一起随机放，交换机自己猜"
          ],
          answer: 0,
          explain: "封装是从上到下逐层套盒：应用层（数据）→ 传输层（端口）→ 网络层（IP）→ 数据链路层（MAC）→ 物理层（0/1 比特流）。"
        },
        {
          q: "“家里微信还能收发文字，但浏览器输任何新网址都打不开”，排查时你最先应该怀疑哪项基础服务出了问题？",
          options: [
            "显示器亮度太低",
            "<strong>DNS 域名解析服务（默认 UDP 53）</strong>，无法把字母网址翻译成 IP",
            "网线的水晶头颜色不对",
            "SSH 远程登录没打开"
          ],
          answer: 1,
          explain: "微信可能直接缓存了服务器 IP 所以能通，而访问新域名必须靠 `DNS（53 端口）`先翻译成 IP。DNS 故障最典型的症状就是“部分聊天软件能用、网页打不开”！"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 0-4：华为 YunShan OS 命令行零基础初体验
     * ====================================================================== */
    {
      id: "zero-04-yunshan-cli",
      order: 0.4,
      code: "0-4",
      stage: "ZERO",
      badgeClass: "badge-zero",
      duration: "约 15 分钟",
      sourceRef: "阶段 0 启蒙预备营 · 对应 HCIA V2.0 实验 1 YunShan OS 基本操作",
      title: "第一次打开华为黑框怎么敲？—— YunShan OS 三级视图、Tab/?、undo 反悔与 save 保存",
      subtitle: "零基础克服“黑框恐惧症”！把命令行想象成进不同的房间做事，学会两个神键和防断电救命命令",
      oneGoal: "一句话目标：看懂尖括号与方括号的区别，熟练在用户/系统/接口三级视图间来回进出，会用 Tab/?、undo 撤销和 save 保存。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 为什么工程师不用鼠标点网页，非要敲黑框？</strong>
          <p>前面 3 课我们认清了硬件和线缆（0-1）、看懂了 0/1 密码（0-2）、弄明了分层和端口（0-3）。现在你手里拿到了真实的华为交换机，它没有 Windows 桌面也没有鼠标！无论是老款 <strong>VRP</strong> 还是 HCIA V2.0 全新升级的 <span class="term" data-term="yunshan-os">华为 YunShan OS</span>，工程师都是通过一个黑底白字的命令行（CLI）来下达精准指令的——速度快、能批量复制、还不易点错！</p>
        </div>

        <div class="story-block">
          <h2>🚪 一、看清「括号形状」就知道自己在哪个房间（三级视图）</h2>
          <p>新手敲华为命令 80% 的报错都是因为“<strong>站在错误的房间里喊命令</strong>”！记住 <span class="term" data-term="cli-views">华为命令行三级视图</span> 就像一栋大楼的三层房间，低头看一眼最左边的提示符就知道自己站在哪儿：</p>
          <table class="compare-table">
            <thead>
              <tr><th>你看到的提示符</th><th>房间名字</th><th>生活比喻</th><th>这里能干嘛？</th><th>怎么进去 / 退出来？</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>&lt;HUAWEI&gt;</code><br/>（<strong>尖括号</strong>）</td>
                <td><strong>用户视图</strong><br/>User View</td>
                <td>一楼<strong>参观大厅</strong></td>
                <td>只能看（<code>display</code>）、测试（<code>ping</code>）和保存（<code>save</code>），<strong>不能改配置！</strong></td>
                <td>一开机默认就在这儿</td>
              </tr>
              <tr>
                <td><code>[HUAWEI]</code><br/>（<strong>方括号</strong>）</td>
                <td><strong>系统视图</strong><br/>System View</td>
                <td>二楼<strong>总控办公室</strong></td>
                <td>可以改全局配置：改设备名、建部门 VLAN、开路由协议</td>
                <td>大厅敲 <code>system-view</code> 进；敲 <code>quit</code> 退回大厅</td>
              </tr>
              <tr>
                <td><code>[SW1-GE0/0/1]</code><br/>（<strong>带横杠方括号</strong>）</td>
                <td><strong>接口视图</strong><br/>Interface View</td>
                <td>三楼<strong>1 号网口小房间</strong></td>
                <td>只管这一根网线插口：配 IP、开/关端口（<code>undo shutdown</code>）</td>
                <td>总控室敲 <code>interface g0/0/1</code> 进；<code>quit</code> 退一层，<code>return</code> 一键回大厅！</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">⚠️ 记死这条保命规律：尖括号只看和存，方括号才能改！</div>
            <p>以后只要黑框报 <code>Unrecognized command</code>（不认识的命令），<strong>第一反应别慌，先看最左边的括号是不是不对！</strong>比如在大厅 <code>&lt;HUAWEI&gt;</code> 里敲改名命令 <code>sysname SW1</code> 肯定报错，先敲 <code>system-view</code> 变方括号再敲就行！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>⌨️ 二、华为黑框里让新手瞬间变大神的 4 个偷懒/救命法宝</h2>
          <p>真实工程师从来不把几十个字母全敲完！记住这 4 个习惯，敲命令又快又稳：</p>
          <p>
            1. <strong><code>Tab</code> 键（自动补全）：</strong>敲一半字母（比如 <code>sys</code>）按一下键盘左边的 <code>Tab</code>，它自动补成 <code>system-view</code>，绝对不会拼错单词！<br/>
            2. <strong><code>?</code> 键（随时求助）：</strong>忘词了就打一个英文问号 <code>?</code>（如 <code>display ?</code>），设备立刻把当前位置所有能敲的命令全列成中文/英文提示给你看！<br/>
            3. <strong>简写敲法：</strong>只要不产生歧义，命令都能省着敲——例如 <code>system-view</code> 简写 <code>sys</code>、<code>display</code> 简写 <code>dis</code>、<code>interface g0/0/1</code> 简写 <code>int g0/0/1</code>。<br/>
            4. <strong><code>undo</code>（万能反悔橡皮擦）+ <code>save</code>（防断电存档）：</strong>敲错了某行配置，只要在原命令最前面加上 <strong><code>undo </code></strong> 就能原样撤回！更关键的是——<strong>你敲的配置平时只存在内存里，一停电全清空！</strong>敲完一定要退回 <code>&lt;尖括号大厅&gt;</code> 敲 <strong><code>save</code></strong> 存入硬盘（闪存），才会断电不丢！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：第一次给华为交换机“改名 + 开网口 + 存档”</div>
          <pre class="cli-decode-code">&lt;HUAWEI&gt; system-view
[HUAWEI] sysname SW1
[SW1] interface GigabitEthernet 0/0/1
[SW1-GigabitEthernet0/0/1] undo shutdown
[SW1-GigabitEthernet0/0/1] return
&lt;SW1&gt; save</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>system-view</code> 进系统视图（总控室）</span>
            <span class="cli-word-chip"><code>sysname</code> system name（改设备名字）</span>
            <span class="cli-word-chip"><code>interface</code> 进入某个网口房间</span>
            <span class="cli-word-chip"><code>GigabitEthernet 0/0/1</code> 千兆电口 0槽0卡1号口</span>
            <span class="cli-word-chip"><code>undo shutdown</code> 撤销关闭 = <strong>开启端口!</strong></span>
            <span class="cli-word-chip"><code>return</code> 一键直接回到尖括号大厅</span>
            <span class="cli-word-chip"><code>save</code> 保存到硬盘防断电丢配置</span>
          </div>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：为什么开启端口要反着说 <code>undo shutdown</code>，而不是直接说 <code>open</code>？</div>
            <div class="qa-a">这是全球网络设备（华为/思科/H3C）约定俗成的幽默历史习惯——默认动作是关闭（<code>shutdown</code>），所以用“撤销关闭（<code>undo shutdown</code>）”代表打开！看习惯了以后肌肉记忆自然就敲出来了。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：<code>quit</code> 和 <code>return</code> 都是退出，到底有啥区别？</div>
            <div class="qa-a"><code>quit</code> 是<strong>一级一级往外退</strong>（从网口退回总控室，再敲一次退回大厅）；<code>return</code>（或快捷键 <code>Ctrl+Z</code>）是坐电梯<strong>直接一步跳回最外面的尖括号大厅 <code>&lt; &gt;</code></strong>！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：我敲完配置忘记 <code>save</code> 了，机房晚上突然停电会怎样？</div>
            <div class="qa-a">惨剧！来电重启后设备只会读上一次 <code>save</code> 存进闪存的老文件，你没保存的几百行改动<strong>全部蒸发</strong>！所以老工程师的口头禅永远是：“改完先 <code>display this</code> 看一眼，测通立刻回大厅 <code>save</code>！”</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话（阶段 0 圆满结业！）：</strong><br/>
          1. 看括号认房间：<strong><code>&lt; &gt;</code> 大厅只看和存</strong> → <code>system-view</code> → <strong><code>[ ]</code> 总控室改全局</strong> → <code>int g0/0/1</code> → <strong><code>[ -口]</code> 网口改单口</strong>。<br/>
          2. 偷懒双神器 <strong><code>Tab</code> 补全 + <code>?</code> 求助</strong>；反悔橡皮擦 <strong><code>undo 原命令</code></strong>。<br/>
          3. <strong>不敲 <code>save</code>，断电白敲！</strong>（回大厅 <code>return</code> 再 <code>save</code>）。<br/>
          <em>🎉 恭喜你完成阶段 0 零基础启蒙！下节课进入正式 HCIA V2.0 第 1-1 课：看看两个电脑插在同一台交换机上，消息到底是怎么认准人发过去的！</em>
        </div>
      `,
      vizId: "viz-zero-yunshan-cli",
      vizIntro: "点击步骤按钮，跟着小人物一步步走进华为 YunShan OS 的三个房间：大厅 `<HUAWEI>` → 总控室 `[HUAWEI]` → 网口小房间 `[SW1-GE0/0/1]` → `return` 回大厅 → `save` 写硬盘！",
      labId: "lab-zero-yunshan-cli",
      labIntro: "你的第一次真机级黑框体验！下面是一台迷你华为 YunShan OS 模拟终端（可以自己打字敲，也可以直接点下方快捷命令按钮）。故意在大厅敲错命令也会用人话教你该怎么改！",
      quizzes: [
        {
          q: "你刚连上华为交换机，屏幕上显示的是尖括号 `<HUAWEI>`。你直接敲 `sysname SW1` 想改名，结果报错了。最正确的原因和解决办法是？",
          options: [
            "交换机坏了，必须重启",
            "尖括号 `<HUAWEI>` 是只能看和保存的**用户视图**，必须先敲 `system-view` 进入方括号 `[HUAWEI]` 系统视图再改名",
            "应该把 `SW1` 换成纯数字",
            "需要先敲 `save` 才能改名"
          ],
          answer: 1,
          explain: "牢记“尖括号只看和存，方括号才能改”！`<HUAWEI>` 里无法改配置，先敲 `system-view`（可简写 `sys`）进入 `[HUAWEI]` 后再执行 `sysname SW1`。"
        },
        {
          q: "你现在正站在接口小房间 `[SW1-GigabitEthernet0/0/1]` 里，想**一步直接回到**用户视图 `<SW1>` 去执行保存命令，最省事的命令是？",
          options: [
            "`return`（一键直达最外层尖括号用户视图）",
            "`shutdown`",
            "`undo system-view`",
            "直接拔掉设备电源"
          ],
          answer: 0,
          explain: "`quit` 是一层层往外退，而 `return`（或快捷键 `Ctrl+Z`）会从任何深层配置房间一步跳回最外层的 `<SW1>` 用户视图！"
        },
        {
          q: "在华为设备接口视图里，不小心把某个端口给 `shutdown` 关掉了，或者敲错了某条命令想反悔撤销，标准做法是？",
          options: [
            "敲 `open`",
            "敲 `delete`",
            "在原命令前面加上 **`undo `**（例如 `undo shutdown` 重新开启端口）",
            "重买一台新交换机"
          ],
          answer: 2,
          explain: "`undo` 就是华为命令行里的万能橡皮擦！哪里敲错就在原命令前面加上 `undo `，撤销关闭端口就是 `undo shutdown`。"
        },
        {
          q: "辛苦敲了一下午交换机配置，最后**必须**在用户视图 `<SW1>` 敲下哪条命令，才能保证明天机房停电重启后配置不会全部丢失？",
          options: [
            "`display this`",
            "`save`（把内存里的运行配置写入断电不丢的闪存文件中）",
            "`system-view`",
            "`quit`"
          ],
          answer: 1,
          explain: "平时敲的命令只存在临时内存里，断电即清空！必须回到用户视图 `<SW1>` 敲 `save` 并确认，配置才会永久写入硬盘/闪存。"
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
