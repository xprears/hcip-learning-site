window.DATACOM_LESSONS = [
  {
    id: "hcia-net-basics",
    order: 1,
    stage: "HCIA",
    badgeClass: "badge-hcia",
    duration: "约 15 分钟",
    sourceRef: "HCIA-Datacom V2.0 · 第1-2章 数据通信基础与IP互联",
    title: "网络是怎么把消息送到对面的？—— 交换机、路由器、IP 与网关",
    subtitle: "从寄快递看懂局域网与互联网：零基础搞明白电脑、交换机、路由器是怎么接力送数据的",
    oneGoal: "一句话目标：分清 MAC 地址与 IP 地址各自管什么，弄懂「子网掩码」和「默认网关」为什么配错一个就会断网。",
    learnHtml: `
      <div class="story-block">
        <h2>📮 一、发一条微信，背后其实是一场「寄快递」</h2>
        <p>
          很多同学刚翻开网络教材就被一堆英文缩写吓退了，其实整个数据通信的世界，和我们每天收发快递一模一样。当你在电脑上敲下一句“你好”点发送时，通信三要素就已经凑齐了：你的电脑是<strong>信源</strong>（寄件人），网线、光纤或 Wi-Fi 电磁波是<strong>信道</strong>（运货的公路），而对面朋友的手机或远方的网页服务器就是<strong>信宿</strong>（收件人）。
        </p>
        <p>
          同一间办公室、同一栋楼里自己接起来的小网络，我们叫它局域网；跨城市甚至跨国连接起来的大网，就是广域网——合起来就是常说的 <span class="term" data-term="lan-wan">局域网与广域网（LAN / WAN）</span>。但问题来了：你的电脑可能是苹果的，公司设备是华为的，远端服务器又是 Linux 系统，不同厂家的机器凭什么能听懂彼此的话？答案是大家共同遵守一套沟通规矩——<strong>网络协议（Protocol）</strong>。
        </p>
        <div class="analogy-box">
          <div class="analogy-title">📦 生活类比：协议就是「全国统一的快递填单规矩」</div>
          <p>假如寄快递没有规矩，有人把收件人写在纸箱正面，有人写在箱底，有人用方言写暗号，快递员根本没法送货。网络协议（如 TCP/IP）就是强制规定：前几个格子写谁寄给谁、中间放货物、最后贴防破损校验码。只要守同一套规矩，全球任何品牌的设备都能无缝对话。</p>
        </div>
      </div>

      <div class="story-block">
        <h2>🏢 二、同屋找人靠「交换机 + MAC」，跨区远行靠「路由器 + IP」</h2>
        <p>
          既然已经有了地址，为什么每台电脑既有一个 <span class="term" data-term="mac">MAC 地址</span>，又要配一个 <span class="term" data-term="ip">IP 地址</span> 呢？岂不是多此一举？一点也不多余——它们一个相当于你的<strong>终身身份证号</strong>，另一个相当于你现在的<strong>省市街道门牌号</strong>！
        </p>
        <p>
          <strong>1. 同一间办公室内部：</strong>桌上的几台电脑和打印机，网线都插在同一台 <span class="term" data-term="switch">交换机（Switch）</span> 上。每块网卡出厂时都刻死了一串全球唯一的 <span class="term" data-term="mac">MAC 地址</span>（比如 <code>00-E0-FC-12-34-56</code>）。<span class="term" data-term="switch">交换机</span> 就像本办公室的“工位收发员”，它心里有本座位表，记着哪个身份证号坐在几号网口，同屋传文件直接按 MAC 地址精准递过去。
        </p>
        <p>
          <strong>2. 跨办公室、跨城市：</strong>光有身份证号（MAC）没法跨城市找人——快递员看到一串身份证号，哪知道这人现在住北京还是住深圳？所以网络世界又发明了有层级结构的 <span class="term" data-term="ip">IP 地址</span>（比如 <code>192.168.1.10</code>，可以手动填，也可以让 <span class="term" data-term="dhcp">DHCP</span> 自动发号）。站在各个网络路口指路的 <span class="term" data-term="router">路由器（Router）</span>，看一眼 IP 地址的前缀，就知道该把包裹往哪个城市、哪个部门送！
        </p>
        <p>
          那电脑怎么知道对方跟自己是不是“同一间屋的邻居”呢？全靠 <span class="term" data-term="subnet-mask">子网掩码（Subnet Mask）</span>！最常见的子网掩码 <code>255.255.255.0</code>（简写为 <code>/24</code>）就像一把划线尺：凡是 <code>255</code> 罩住的前三段（<code>192.168.1</code>）代表<strong>小区/办公室编号</strong>，最后一段 <code>0</code> 对应的位置（<code>.10</code>）代表<strong>屋里的工位号</strong>。发消息前，电脑先拿子网掩码一比对：前三段一样就是同屋邻居，不一样就是外地亲戚！
        </p>
        <table class="compare-table">
          <thead>
            <tr>
              <th>核心概念</th>
              <th>生活里的身份</th>
              <th>由谁主要查看</th>
              <th>主要负责的范围</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="term" data-term="mac">MAC 地址</span></td>
              <td>出厂刻死的“设备身份证号”</td>
              <td><span class="term" data-term="switch">交换机（Switch）</span></td>
              <td>同一个局域网/办公室内部面对面交接</td>
            </tr>
            <tr>
              <td><span class="term" data-term="ip">IP 地址</span></td>
              <td>有省市街道层级的“现住门牌号”</td>
              <td><span class="term" data-term="router">路由器（Router）</span></td>
              <td>跨部门、跨园区、跨互联网长途导航指路</td>
            </tr>
            <tr>
              <td><span class="term" data-term="subnet-mask">子网掩码</span></td>
              <td>区分“小区名”与“几号房”的划线尺</td>
              <td>发送方电脑 &amp; 路由器</td>
              <td>判断目标跟自己是不是同网段邻居</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="story-block">
        <h2>🚪 三、默认网关：出远门第一站该找谁？</h2>
        <p>
          用 <span class="term" data-term="subnet-mask">子网掩码</span> 比对完之后，电脑会做出截然不同的两种决定：
        </p>
        <p>
          • <strong>情况 A（同网段找邻居）：</strong>比如 <code>192.168.1.10/24</code> 要给同屋的打印机 <code>192.168.1.50/24</code> 发打印任务。前三段都是 <code>192.168.1</code>！电脑直接喊一嗓子问到打印机的 <span class="term" data-term="mac">MAC 地址</span>，通过 <span class="term" data-term="switch">交换机</span> 一步送达，<strong>压根不需要找路由器</strong>。
        </p>
        <p>
          • <strong>情况 B（跨网段出远门）：</strong>比如要访问隔壁办公室的 <code>192.168.2.20/24</code> 或远端网页服务器 <code>202.100.1.8</code>。电脑一看：“哎呀，不在一个屋，我自己出不去！”这时它必须把包裹先交给本办公室的大门出口——也就是电脑上配置的 <span class="term" data-term="gateway">默认网关（Gateway）</span>（其实就是连着本办公室的那个 <span class="term" data-term="router">路由器</span> 接口 IP，例如 <code>192.168.1.1</code>）。
        </p>
        <div class="analogy-box">
          <div class="analogy-title">🚧 新手最常踩的两个「半截断网」怪象</div>
          <p><strong>怪象 1：能用办公室打印机，却上不了网也连不上隔壁部门？</strong> 九成是因为忘了填 <span class="term" data-term="gateway">默认网关</span>，或者把网关误填成了隔壁办公室的大门（比如你在 1 网段却填了 <code>192.168.2.1</code>，连自家大门都摸不到）！<br/><strong>怪象 2：我的 IP 和网关全对，Ping 对面电脑还是超时？</strong> 别忘了通信是“有去有回”的！如果你的包裹顺利送到了对面电脑，但<strong>对面电脑没配好它自己的网关</strong>，它的回信就找不到回来的大门，照样不通！</p>
        </div>
      </div>

      <div class="story-block">
        <h2>✉️ 四、套信封与拆信封：数据包一路上的「换壳接力」</h2>
        <p>
          把上面所有角色串起来，你就看懂了教材里最核心的词——<span class="term" data-term="encapsulation">封装与解封装（Encapsulation）</span>。当你的电脑向远方服务器发请求时，会给数据套上两层“快递包装”：
        </p>
        <p>
          1. <strong>内层地址单（源 IP → 目的 IP）：</strong>写明“最初发货人（你的电脑 IP）→ 最终收货人（服务器 IP）”。只要不跨出公司公网出口做 <span class="term" data-term="nat">NAT</span> 转换，这张内层地址单<strong>全程保持不变</strong>。<br/>
          2. <strong>外层跑腿信封（源 MAC → 目的 MAC）：</strong>只管<strong>当前这一棒谁交给谁</strong>！电脑出发时，外层收件 MAC 写的是<strong>本网段网关路由器</strong>的 MAC；<span class="term" data-term="switch">交换机</span> 只看外层信封把包递给路由器；<span class="term" data-term="router">路由器</span> 接手后<strong>撕掉旧的外层 MAC 信封</strong>，看一眼内层目的 IP 决定下一站出口，再<strong>重新套上新网段的外层 MAC 信封</strong>继续往下传，直到终点服务器彻底拆封！
        </p>
        <div class="key-takeaway">
          <strong>🎯 本课一句话记住：</strong>同网段通讯靠 <span class="term" data-term="switch">交换机</span> 认 <span class="term" data-term="mac">MAC</span> 直接送；跨网段通讯先找本网段 <span class="term" data-term="gateway">默认网关</span>（<span class="term" data-term="router">路由器</span>），一路上<strong>内层 IP 指终点不变，外层 MAC 信封每过一站路由器就拆旧换新</strong>！
        </div>
      </div>

      <div class="story-block">
        <h2>🌐 五、HCIA V2.0 第 1 章补齐：广域网 PPP 封装与 HTTP / DNS 应用服务</h2>
        <p>
          <strong>1. 广域网 PPP 封装（点对点专线规矩）：</strong>办公室里用以太网线（看 MAC 地址），但两台路由器通过早期串口/专线点对点直连时，线缆另一头只有唯一对手，不用麻烦地找 MAC，直接采用轻量的 <strong>PPP（Point-to-Point Protocol，点对点协议）</strong>：先用 <code>LCP</code> 握手协商链路参数，再支持 <code>PAP</code>（明文）/ <code>CHAP</code>（哈希挑战加密）做身份认证，最后靠 <code>NCP</code>（如 IPCP）协商网络层 IP 地址。
        </p>
        <p>
          <strong>2. 浏览器打开网页的幕后搭档（DNS + HTTP）：</strong>当你在地址栏敲下网址时，背后立刻发生两步接力——先由 <strong>DNS（域名系统，UDP 53）</strong>把人类好记的域名（如 <code>www.huawei.com</code>）翻译成机器认的 IP 地址；拿到 IP 后再由 <strong>HTTP / HTTPS（TCP 80 / 443）</strong>向网页服务器发起请求并把网页文字、图片取回屏幕显示。
        </p>
        <div class="analogy-box">
          <div class="analogy-title">☎️ 生活类比：查电话簿（DNS）再打电话订餐（HTTP）</div>
          <p>你只记得店名（域名），记不住 11 位手机号（IP）。<strong>DNS</strong> 就是 114 查号台，先帮你把店名换成号码；<strong>HTTP</strong> 则是你按号码拨通电话后，用统一礼貌用语（GET/POST）把菜品清单要回来的过程！</p>
        </div>
      </div>
    `,
    vizId: "viz-packet-journey",
    vizIntro: "点击下方「下一步」，跟着小明的电脑（192.168.1.10）一步步观察：当访问远端网页服务器（202.100.1.8）时，内层 IP 地址单和外层 MAC 信封在交换机、路由器每一站究竟发生了什么变化。",
    labId: "lab-ip-gateway",
    labIntro: "轮到你亲手调通两个办公室的网络啦！大胆尝试故意配错网段或网关，没有扣分也没有倒计时——每次点击 Ping，系统都会用大白话告诉你数据包究竟卡在了哪一步。",
    quizzes: [
      {
        q: "1. 办公室小王的电脑（192.168.1.10/24）能正常用同屋的网络打印机（192.168.1.50/24）打印文件，却连不上隔壁部门电脑（192.168.2.20/24）也打不开外部网页。最可能的原因是？",
        options: [
          "小王电脑的网卡坏了或者网线彻底断了",
          "办公室交换机不认识小王电脑的 MAC 地址",
          "小王电脑的「默认网关」没填或填错了，导致跨网段出远门找不到出口大门",
          "打印机的 IP 地址占用了路由器的通道"
        ],
        answer: 2,
        explain: "同屋打印（192.168.1.10 → 192.168.1.50）属于同网段通信，直接走交换机认 MAC 地址，不经过网关，说明网线和交换机完好；一旦跨网段去 192.168.2.x 或外网就断，典型是「默认网关」缺失或填错！"
      },
      {
        q: "2. 数据包从你的电脑出发，经过公司内部路由器转发给另一网段服务器的过程中（不考虑公网 NAT），内层「目的 IP」和外层「目的 MAC」是怎么变化的？",
        options: [
          "内层目的 IP 和外层目的 MAC 全程都一成不变",
          "内层目的 IP 始终指向最终服务器不变；外层目的 MAC 每经过一台路由器就会拆旧换新，改成下一站设备的 MAC",
          "外层目的 MAC 始终写最终服务器的 MAC 不变；内层目的 IP 每过一站改一次",
          "交换机会拆掉内层 IP 地址单并改成自己的 IP"
        ],
        answer: 1,
        explain: "内层 IP 地址单记录的是「最终收货人」，全程指引方向保持不变；外层 MAC 信封只负责「当前这一段网线交给谁」，每经过一台路由器都会撕掉旧 MAC 信封、换上新网段下一跳的 MAC 信封。"
      },
      {
        q: "3. 同一间办公室里的普通二层交换机（Switch）收到一个数据帧时，主要是依据什么信息决定往哪个网口转发的？",
        options: [
          "看外层信封上的「目的 MAC 地址」对照自己的 MAC 地址表",
          "拆开包裹看里面的网页网址（URL）",
          "必须先请示默认网关路由器才能转发",
          "看两台电脑使用的是 Windows 还是苹果系统"
        ],
        answer: 0,
        explain: "普通二层交换机就像办公室内部的座位收发员，它不拆内层 IP 包，只看外层信封上的「目的 MAC 地址」，查自己的 MAC 表直接递到对应网口。"
      }
    ],
    bossChallenge: null
  },

  {
    id: "hcia-ospf-intro",
    order: 3,
    stage: "HCIA",
    badgeClass: "badge-hcia",
    duration: "约 18 分钟",
    sourceRef: "HCIA-Datacom V2.0 · IP路由与OSPF入门 & HCIP Core Ch03/Ch05",
    title: "路由器怎么自己认路？从手抄路牌（静态路由）到自动建群导航（OSPF 入门）",
    subtitle: "告别断一根网线就半夜爬起来改配置：看懂路由器怎么用 OSPF 自动加群、拼地图、算最快路线",
    oneGoal: "一句话目标：搞懂 OSPF「对暗号建邻居 → 传纸条拼地图 → 算最快路线」三步曲，并掌握 DR 选班长非抢占与静默接口两个实战避坑秘诀。",
    learnHtml: `
      <div class="story-block">
        <h2>🗺️ 一、路由表是怎么来的？「手抄纸路牌」vs「自动建群导航」</h2>
        <p>
          上一课我们知道，跨网段的包裹全靠 <span class="term" data-term="router">路由器</span> 一站接一站指路。那路由器凭什么知道往左走还是往右走？原来每台路由器脑子里都有一本指路账本，叫做 <span class="term" data-term="routing-table">路由表（Routing Table）</span>（控制层面选好最优路线后还会下发成硬件高速转发表，即 <span class="term" data-term="rib-fib">RIB 与 FIB</span>）。上面整整齐齐写着：<em>“想去 10.0.4.0/24 网段 → 请从 GE0/0/1 口出去，下一棒交给对面的 R4”</em>。如果路由表里查不到目的地，路由器只能把包裹当场丢弃。
        </p>
        <p>
          除了路由器自己家门口插着网线的“直连网段”天然认识之外，远处的网段怎么写进 <span class="term" data-term="routing-table">路由表</span> 呢？有两种截然不同的办法：
        </p>
        <table class="compare-table">
          <thead>
            <tr>
              <th>对比维度</th>
              <th><span class="term" data-term="static-route">静态路由（手抄纸质路牌）</span></th>
              <th><span class="term" data-term="dynamic-route">动态路由</span> · <span class="term" data-term="ospf">OSPF（实时导航群）</span></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>谁来写路牌</strong></td>
              <td>网管员纯手工一台台敲命令写死</td>
              <td>路由器之间自动拉群、互通消息、自己计算</td>
            </tr>
            <tr>
              <td><strong>新增一个部门网段</strong></td>
              <td>全公司几十台路由器都要人工补抄一遍</td>
              <td>新网段一接入，群里广播一条消息，全网秒懂</td>
            </tr>
            <tr>
              <td><strong>主网线突然被挖断</strong></td>
              <td>死脑筋照旧往断路上撞，除非网管半夜爬起来改配置</td>
              <td>秒级感知断线，自动重新算出备用绕行路线，业务不中断！</td>
            </tr>
            <tr>
              <td><strong>适合什么场景</strong></td>
              <td>只有两三台路由器的小微网络或固定单出口</td>
              <td>大中型企业园区网、多分支备份网络（华为数通最核心协议）</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="story-block">
        <h2>🤝 二、OSPF 自动认路三步曲：对暗号 → 拼地图 → 算最快路线</h2>
        <p>
          <span class="term" data-term="ospf">OSPF</span>（Open Shortest Path First，开放式最短路径优先）是目前全球企业内网用得最广的导航协议。别被它的全称唬住，路由器跑 OSPF 全程只干三件事：
        </p>
        <p>
          <strong>第一步：发 <span class="term" data-term="hello">Hello 报文</span> 对暗号，建立 <span class="term" data-term="neighbor">邻居（Neighbor）</span>。</strong><br/>
          开启 OSPF 后，路由器每隔 10 秒就顺着网线喊一嗓子 <span class="term" data-term="hello">Hello 报文</span>：“有人在吗？我是 R1，我在 0 号区域！”对面路由器收到后核对暗号（区域号一不一样、认证密码对不对），对上了就互相登记为好友，建立起 <span class="term" data-term="neighbor">邻居</span> 关系（状态机看到对方的名字叫 <code>2-Way</code>，彻底同步完地图叫 <code>Full</code>）。
        </p>
        <p>
          <strong>第二步：互传 <span class="term" data-term="lsa">LSA（路况小纸条）</span>，拼出全网一模一样的 <span class="term" data-term="lsdb">LSDB（完整活地图）</span>。</strong><br/>
          这一步是 OSPF 最聪明的地方！路由器传的不是“道听途说的二手路线”，而是每台路由器只写自己家门口的一手实况小纸条——<span class="term" data-term="lsa">LSA（链路状态通告）</span>，上面写着：“我直连了哪几个网段、连着哪位邻居、网线带宽多快（开销 Cost 是多少）”。小纸条在群里一传十、十传百，最终群里每台路由器都凑齐了所有人的小纸条，拼成一张<strong>分毫不差的全网活地图——<span class="term" data-term="lsdb">LSDB（链路状态数据库）</span></strong>！
        </p>
        <p>
          <strong>第三步：各自运行 <span class="term" data-term="spf">SPF 最短路径算法</span>，把最优路线写进 <span class="term" data-term="routing-table">路由表</span>。</strong><br/>
          地图虽然人人相同，但每台路由器站的位置不同。于是大家各自以自己为树根，跑一遍大名鼎鼎的 <span class="term" data-term="spf">SPF 算法</span>（就像在你手机上打开高德地图点“选最快不堵车路线”），算出通往每个网段带宽最快、无环路的最优走法，正式写入 <span class="term" data-term="routing-table">路由表</span>！一旦某根主网线断了，当事路由器立刻在群里补发一张“某路已断”的新 <span class="term" data-term="lsa">LSA</span>，大家秒换备用路线！
        </p>
        <div class="analogy-box">
          <div class="analogy-title">🧩 生活类比：拼图游戏法记牢 Hello / LSA / LSDB / SPF</div>
          <p><strong><span class="term" data-term="hello">Hello</span></strong> = 进微信群先报到打招呼；<strong><span class="term" data-term="lsa">LSA</span></strong> = 每人拍一张自家门前路口的实景拼图碎片发到群里；<strong><span class="term" data-term="lsdb">LSDB</span></strong> = 大家把群里所有碎片拼成的整座城市完整地图；<strong><span class="term" data-term="spf">SPF</span></strong> = 看着同一张完整地图，每人算出从自己家出发最快的那条路！</p>
        </div>
      </div>

      <div class="story-block">
        <h2>⚠️ 三、实战必踩的两个小坑：选班长（DR）不抢占 &amp; 静默口免打扰</h2>
        <p>
          懂了三步曲，去真机实验前还要小心两个新手 90% 会栽跟头的实战细节（也是 HCIA/HCIP 必考高频点）：
        </p>
        <p>
          <strong>小坑 ①：办公交换机上选班长 <span class="term" data-term="dr-bdr">DR / BDR</span> —— 老班长不退位，新班长绝不硬抢！</strong><br/>
          如果一台 <span class="term" data-term="switch">交换机</span> 上同时插了 5 台路由器，大家两两互发小纸条要建 10 对同步关系，机器越多越乱成一锅粥。于是 OSPF 规定在广播网络里选一位<strong>正班长 DR</strong> 和一位<strong>副班长 BDR</strong>，普通组员（DRother）只跟正副班长汇报同步，由班长统一转发（普通组员之间停留在 <code>2-Way</code> 点头之交即可）。<br/>
          选班长看谁的<strong>接口 DR 优先级</strong>高（默认是 <code>1</code>，最高 <code>255</code>；<strong>如果设为 <code>0</code> 代表直接弃权，绝不当班长</strong>；全员如果都设成 <code>0</code> 就惨了——没人当班长，全网永远卡死无法同步地图！）。<br/>
          <strong>最关键的铁律——「非抢占性」：</strong>为了防止网络频繁换班长动荡，只要老班长 DR 还在线，哪怕后来新加了一台性能超强的核心路由器、你把它的优先级改成了最高 <code>255</code>，<strong>老班长也绝不会自动让位</strong>！想让新核心路由器正式接任 DR，必须在维护窗口<strong>重启（重置）OSPF 进程</strong>触发重新选举才生效！
        </p>
        <p>
          <strong>小坑 ②：接服务器和员工电脑的网口，记得开 <span class="term" data-term="silent-interface">静默接口（Silent-Interface）</span>！</strong><br/>
          路由器把服务器网段（比如财务服务器 <code>10.0.4.0/24</code>）宣告进 OSPF 后，默认会往那个网口每 10 秒发一次 <span class="term" data-term="hello">Hello 报文</span>。但对面只有财务服务器，根本没有路由器！乱发 Hello 不仅制造垃圾流量，万一有人拿笔记本接在那个口伪装成 OSPF 路由器，就能把公司整张内网地图骗走！<br/>
          给接服务器的口开启 <span class="term" data-term="silent-interface">静默接口</span> 后：<strong>该网口立刻闭嘴不再收发 Hello 报文，但照样把这个服务器网段写进 <span class="term" data-term="lsa">LSA</span> 告诉全公司路由器</strong>！但千万看准网口：<strong>绝对不能把连接其他路由器的主干口误设成静默接口</strong>，否则相当于把跟同事说话的嘴封上了，<span class="term" data-term="neighbor">邻居</span> 当场断交！
        </p>
        <div class="key-takeaway">
          <strong>🎯 本课一句话记住：</strong>OSPF 靠 <span class="term" data-term="hello">Hello</span> 建邻居、传 <span class="term" data-term="lsa">LSA</span> 拼成统一地图 <span class="term" data-term="lsdb">LSDB</span>、跑 <span class="term" data-term="spf">SPF</span> 算最优路；改大 <span class="term" data-term="dr-bdr">DR</span> 优先级后<strong>不重启选举不会抢班长</strong>，接服务器的口开 <span class="term" data-term="silent-interface">静默接口</span>，接路由器的口千万别静默！
        </div>
      </div>
    `,
    vizId: "viz-ospf-handshake",
    vizIntro: "点击下方「下一步」，观看 R1、R2、R3 三台路由器如何从发 Hello 对暗号开始一步步拼齐 LSDB 活地图，并在第 4 步亲眼见证：当主网线突然断掉时，OSPF 如何瞬间切走备用路线！",
    labId: "lab-dr-silent",
    labIntro: "实战排障体验！当前办公网里老旧弱小的 R1 霸占着班长（DR）位置，而且核心路由器 R4 正朝着财务服务器不停乱发 Hello 告警。试着完成 3 个引导任务（你也可以故意把互联口点成静默，或者把全员优先级设成 0 看看会发生什么奇观！）。",
    quizzes: [
      {
        q: "1. 公司从 2 台路由器扩张到 30 个分支网点并拉了备用专线后，网管把「静态路由」换成了「OSPF 动态路由」，最核心的好处是？",
        options: [
          "OSPF 可以让普通网线的物理传输速度翻倍",
          "静态路由是手工写死的纸路牌，断线不会自己绕路；OSPF 能自动同步全网活地图（LSDB），主线故障时秒级自动重算切换到备用路线",
          "用了 OSPF 以后电脑就再也不需要配 IP 地址了",
          "OSPF 可以替代交换机识别电脑的 MAC 地址"
        ],
        answer: 1,
        explain: "静态路由无法自动感知远端链路故障；OSPF 通过泛洪 LSA 让所有路由器拥有实时同步的 LSDB 地图，一旦主线断开，新 LSA 触发 SPF 算法毫秒级算出备用路径写进路由表。"
      },
      {
        q: "2. 办公交换机上老路由器 R1 已经是当前班长 DR（优先级 100）。现在你把新上线的强悍核心路由器 R4 的 DR 优先级改成了最高值 255，结果一看状态，班长 DR 竟然还是 R1！为什么？",
        options: [
          "优先级数字越小越厉害，应该把 R4 改成 0 才能当班长",
          "OSPF 的 DR/BDR 选举是「非抢占」的——老班长在线时绝不自动退位，需在维护窗口重启 OSPF 进程重新选举（注：设为 0 代表弃权不当班长）",
          "R4 必须先把所有网口设为静默接口才能当班长",
          "同一个网络里最多只能有 1 台路由器开启 OSPF"
        ],
        answer: 1,
        explain: "为了网络稳定，OSPF 的 DR/BDR 选举采用「非抢占」机制！修改 dr-priority 后，只要现存 DR 没坏，身份就不会变；必须在维护时间重置（重启）OSPF 进程重新触发选举。另外切记优先级 0 代表永不参选 DR/BDR。"
      },
      {
        q: "3. 核心路由器 R4 的 GE0/0/1 口连着骨干交换机和其他 OSPF 路由器，GE0/0/2 口直接连着财务服务器（10.0.4.0/24）。关于「静默接口（silent-interface）」的正确配置是？",
        options: [
          "把 GE0/0/1 和 GE0/0/2 全部设为静默接口，全网最安静安全",
          "只把连路由器的 GE0/0/1 设为静默接口",
          "只把连财务服务器的 GE0/0/2 设为静默接口：既不再向服务器乱发 Hello 报文，又照常把 10.0.4.0/24 网段通告给全网路由器",
          "一旦开启静默接口，全公司就再也访问不到财务服务器了"
        ],
        answer: 2,
        explain: "静默接口（silent-interface）专用于接终端/服务器的业务口（GE0/0/2）：抑制收发 Hello 报文防骚扰防伪造，同时依然通过 1 类 LSA 正常宣告该直连网段。若误把连路由器的 GE0/0/1 设为静默，OSPF 邻居会当场断开！"
      }
    ],
    bossChallenge: null
  },

  {
    id: "hcip-ospf-areas",
    order: 11,
    stage: "HCIP-Core",
    badgeClass: "badge-hcip-core",
    duration: "约 20 分钟",
    sourceRef: "HCIP-Datacom Core V1.0 · Ch03-Ch05 OSPF多区域、特殊区域与汇总",
    title: "大公司网络防撑爆指南 —— OSPF 多区域、Stub 省流与 NSSA 特区",
    subtitle: "几百台路由器全挤一个群会把小门店路由器内存撑爆！用分群管理、省流特区和打包汇总彻底搞定大规模 OSPF",
    oneGoal: "一句话目标：看懂 Area 0 / ABR / ASBR 的角色与 1/2/3/4/5/7 类小纸条，学会用 Stub、Totally Stub、NSSA 与路由汇总给边缘路由器安全瘦身。",
    learnHtml: `
      <div class="story-block">
        <h2>🏙️ 一、为什么要分「区域（Area）」？认识总部、翻译官与海关</h2>
        <p>
          上一课的“建群拼地图”在十几台路由器时简直完美，但如果公司发展到全国有 <strong>500 台路由器</strong>，还把所有人拉在同一个大群里，灾难就来了：全国任何一个小门店的一根网线闪断一下，500 台路由器都要跟着收新 <span class="term" data-term="lsa">LSA</span>、重跑 <span class="term" data-term="spf">SPF 算法</span>；更要命的是，偏远小门店买的低配入门路由器，内存根本装不下几千张拼图碎片组成的庞大 <span class="term" data-term="lsdb">LSDB</span>，直接卡死罢工！
        </p>
        <p>
          怎么破？就像几千人的大公司不能所有人全挤在一个微信大群里刷屏一样——OSPF 把大网络拆分成一个个独立的 <span class="term" data-term="area">区域（Area）</span>！分群之后，每个分部只需要保留自己区域内部的详细街道拼图，并诞生了三个关键岗位：
        </p>
        <p>
          • <strong><span class="term" data-term="area0">骨干区域（Area 0）</span> —— 总部核心中转站：</strong>为了防止分部之间私自传话绕圈子（防环路），OSPF 规定 <span class="term" data-term="area0">Area 0</span> 是全网唯一的总枢纽，<strong>所有非骨干分部（Area 1、Area 2……）都必须围绕着 Area 0 连接</strong>，跨区消息一律经由 Area 0 中转。<br/>
          • <strong><span class="term" data-term="abr">ABR（区域边界路由器）</span> —— 跨区双语翻译官：</strong>同时连着 <span class="term" data-term="area0">Area 0</span> 总部和某个分部区域的交界路由器。它不把分部复杂的内部拓扑细节往外抖落，只整理成清爽的“跨区网段清单”报给总部，从而把网线闪断的影响牢牢锁死在单个区域内部！<br/>
          • <strong><span class="term" data-term="asbr">ASBR（自治系统边界路由器）</span> —— 外部世界海关引进员：</strong>站在 OSPF 网络边界，负责把 OSPF 以外的外部网段（比如运营商专线、合作伙伴网络、<span class="term" data-term="static-route">静态路由</span>，或其他路由协议如 <span class="term" data-term="isis">IS-IS</span>、<span class="term" data-term="bgp">BGP</span>）引进到 OSPF 大家庭里来的那台路由器。
        </p>
        <div class="analogy-box">
          <div class="analogy-title">🏢 生活类比：一秒分清 Area 0、ABR 和 ASBR</div>
          <p>把全公司看作顺丰快递网：<strong><span class="term" data-term="area0">Area 0</span></strong> 是全国总分拨中心；各个省分公司是普通 <strong><span class="term" data-term="area">Area 1 / Area 2</span></strong>；站在总中心与省公司交界处负责省际包裹交接的负责人叫 <strong><span class="term" data-term="abr">ABR</span></strong>；而在国境线负责把海外包裹（外网路由）清关引进来的海关专员就叫 <strong><span class="term" data-term="asbr">ASBR</span></strong>！</p>
        </div>
      </div>

      <div class="story-block">
        <h2>🏷️ 二、揭秘「1 / 2 / 3 / 4 / 5 / 7 类 LSA」：只是不同颜色的路况便签！</h2>
        <p>
          以前玩排障游戏时看到满屏的 <code>Type-1 / Type-3 / Type-5 / Type-7 LSA</code> 是不是头皮发麻？其实它们根本不是什么高深算法，只是<strong>不同岗位写的小纸条贴了不同编号标签</strong>而已（注：6 类组播 LSA 现网不用，直接忽略）：
        </p>
        <table class="compare-table">
          <thead>
            <tr>
              <th>小纸条编号</th>
              <th>是谁写的？</th>
              <th>在多大范围传？</th>
              <th>大白话内容翻译</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1 类（Router LSA）</strong></td>
              <td>每台 OSPF 路由器</td>
              <td>只在本区域内部传</td>
              <td>“我是谁，我家门口直连了哪些网段和邻居”（本区自报家门）</td>
            </tr>
            <tr>
              <td><strong>2 类（Network LSA）</strong></td>
              <td>广播网班长 <span class="term" data-term="dr-bdr">DR</span></td>
              <td>只在本区域内部传</td>
              <td>“这台办公交换机上总共接了哪几台路由器兄弟”（班长点名册）</td>
            </tr>
            <tr>
              <td><strong>3 类（Summary LSA）</strong></td>
              <td>交界翻译官 <span class="term" data-term="abr">ABR</span></td>
              <td>跨区域转告</td>
              <td>“隔壁区域有哪些网段，来找我 ABR 就能去”（跨区路况简报）</td>
            </tr>
            <tr>
              <td><strong>5 类（External LSA）</strong></td>
              <td>边界海关 <span class="term" data-term="asbr">ASBR</span></td>
              <td>默认全网普通区域通传</td>
              <td>“OSPF 外部世界引进了哪些网段”（外网进口清单，数量往往最多！）</td>
            </tr>
            <tr>
              <td><strong>4 类（ASBR Summary）</strong></td>
              <td>交界翻译官 <span class="term" data-term="abr">ABR</span></td>
              <td>除 ASBR 所在区外的普通区</td>
              <td>“那位引进外网的海关 ASBR 在哪儿，找我 ABR 带路”（海关位置指引）</td>
            </tr>
            <tr>
              <td><strong>7 类（NSSA External）</strong></td>
              <td><span class="term" data-term="nssa">NSSA</span> 区的本地 <span class="term" data-term="asbr">ASBR</span></td>
              <td>只在 NSSA 特区内传，到 ABR 转成 5 类</td>
              <td>“咱们省流特区自己拉了一条外部专线，区内特批用 7 类，出区由 ABR 换成 5 类标准件”</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="story-block">
        <h2>✂️ 三、给分部小路由器「减负瘦身」的四大法宝</h2>
        <p>
          看懂上面的表格你就会发现一个痛点：总部 <span class="term" data-term="asbr">ASBR</span> 引进的 <strong>5 类外部纸条</strong>动辄成百上千条，默认会灌进每一个普通分部！可偏远小门店（比如 Area 2 的小路由器 R1）出门只有华山一条路——找本区的 <span class="term" data-term="abr">ABR</span>！既然怎么走都是找 ABR，干嘛逼着小门店背下几百条外网明细把内存撑爆呢？华为 HCIP 给出了四招精准瘦身法：
        </p>
        <p>
          <strong>1. 法宝一：<span class="term" data-term="stub">Stub 区域（末节省流区）</span> —— 拒收外网 4/5 类，改发 1 条默认路</strong><br/>
          把分部设成 <span class="term" data-term="stub">Stub</span> 后，守门的 <span class="term" data-term="abr">ABR</span> 会把所有 <strong>4 类、5 类外部 LSA 统统拦在门外</strong>，同时往区内下发一条 <strong>3 类默认路由（<code>0.0.0.0/0</code>）</strong>：“凡是本区和跨区表里查不到的外网地址，别问细节，一律交给我 ABR！”<br/>
          ⚠️ <strong>三条高压线（踩中一条就断网）：</strong><br/>
          ① <strong>同区所有路由器必须一起配 <code>stub</code></strong>！因为 <span class="term" data-term="hello">Hello 报文</span> 里有个暗号位叫 <strong>E-bit</strong>（普通区 <code>E=1</code> 允许传 5 类，Stub 区 <code>E=0</code> 禁传 5 类），如果只改了一头没改另一头，暗号对不上，<strong><span class="term" data-term="neighbor">邻居</span> 当场断交</strong>！<br/>
          ② <strong>总部骨干 <span class="term" data-term="area0">Area 0</span> 绝对不能配成 Stub</strong>（总枢纽一旦禁传外网，全公司跨区外网全瘫痪）。<br/>
          ③ <strong>Stub 区内部绝对不能有 <span class="term" data-term="asbr">ASBR</span></strong>（不许在 Stub 区里私自引进外部路由）。
        </p>
        <p>
          <strong>2. 法宝二：<span class="term" data-term="totally-stub">Totally Stub 区域（完全末节 · 极致省流）</span> —— 连跨区 3 类也一并折叠！</strong><br/>
          如果公司有十几个分部，开了普通 <span class="term" data-term="stub">Stub</span> 后虽然没了 5 类外网，但其他十几个分部传过来的 <strong>3 类跨区小纸条</strong>还是把小路由器撑得够呛。这时<strong>只需要在守门的 <span class="term" data-term="abr">ABR</span> 上</strong>多加一个词配成 <code>stub no-summary</code>（区内小路由器保持普通 <code>stub</code> 不用动），ABR 就连 3 类跨区明细也全拦住了，只留<strong>唯一 1 条 3 类默认路由 <code>0.0.0.0/0</code></strong>！小路由器里只剩本区寥寥几条 1/2 类和 1 条默认路，瘦身效果拉满！
        </p>
        <p>
          <strong>3. 法宝三：<span class="term" data-term="nssa">NSSA 区域（非纯末节特区）</span> —— 分部自己也有外网专线时的救星（7 转 5）！</strong><br/>
          实战中最妙的场景来了：假设分部 Area 1 既想拒收总部灌过来的海量 5 类外部路由，<strong>但 Area 1 里的 R5 自己又接了一条本地合作方专线（它是本地 <span class="term" data-term="asbr">ASBR</span>）</strong>！如果硬设成 Stub，自家这条外部专线直接被禁止引入当场断网！<br/>
          改用 <span class="term" data-term="nssa">NSSA</span>（同区全员一起配 <code>nssa</code>，Hello 暗号对齐 <code>E=0, N=1</code>）就能完美兼顾：一方面照样把外来的 4/5 类挡在门外（由 ABR 下发 7 类默认路由保底；若 ABR 配 <code>nssa no-summary</code> 则连 3 类也挡住）；另一方面特批本地 R5 把自家专线写成 <strong>7 类小纸条</strong>在 Area 1 内传播，传到本区 <span class="term" data-term="abr">ABR</span> 时，再由 ABR 自动翻译成标准的 <strong>5 类小纸条</strong>发往 <span class="term" data-term="area0">Area 0</span> 总部——这就是大名鼎鼎的 <strong>“NSSA 7 转 5”</strong>！
        </p>
        <p>
          <strong>4. 法宝四：<span class="term" data-term="route-summary">路由汇总（Route Summary）</span> —— 零散网段打包成一条防刷屏</strong><br/>
          除了在边缘设特区，我们还可以在源头把连续的零散小网段（比如 <code>172.16.1.0/24</code> ～ <code>172.16.4.0/24</code>）打包折叠成一条大网段！记住<strong>“谁生的纸条找谁打包”</strong>：跨区 3 类纸条是 <span class="term" data-term="abr">ABR</span> 写的，就在 ABR 上配<strong>区域间汇总（<code>abr-summary</code>）</strong>；外部 5 类纸条是 <span class="term" data-term="asbr">ASBR</span> 写的，就在 ASBR（或负责 7 转 5 的 NSSA ABR）上配<strong>外部汇总（<code>asbr-summary</code>）</strong>！
        </p>
        <table class="compare-table">
          <thead>
            <tr>
              <th>区域类型</th>
              <th>挡住哪些纸条</th>
              <th>区内留什么默认路</th>
              <th>区内能有本地 ASBR 吗？</th>
              <th>配置口诀</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>普通区域</strong></td>
              <td>不挡（1/2/3/4/5 全收）</td>
              <td>无自动默认路</td>
              <td>可以（发 5 类）</td>
              <td>默认模式，小设备易被撑爆</td>
            </tr>
            <tr>
              <td><span class="term" data-term="stub">Stub 省流区</span></td>
              <td>挡住 4 类、5 类</td>
              <td>ABR 发 1 条 3 类默认路</td>
              <td>❌ 严禁有 ASBR</td>
              <td>本区<strong>所有路由器</strong>都配 <code>stub</code></td>
            </tr>
            <tr>
              <td><span class="term" data-term="totally-stub">Totally Stub</span></td>
              <td>挡住 3 类、4 类、5 类</td>
              <td>ABR 发 1 条 3 类默认路</td>
              <td>❌ 严禁有 ASBR</td>
              <td>区内配 <code>stub</code>，<strong>仅 ABR</strong> 配 <code>stub no-summary</code></td>
            </tr>
            <tr>
              <td><span class="term" data-term="nssa">NSSA 特区</span></td>
              <td>挡住外来 4 类、5 类</td>
              <td>ABR 发 7 类默认路（Totally NSSA 发 3 类）</td>
              <td>✅ 可以！发 7 类，到 ABR 自动「7 转 5」</td>
              <td>本区<strong>所有路由器</strong>都配 <code>nssa</code></td>
            </tr>
          </tbody>
        </table>
        <div class="key-takeaway">
          <strong>🎯 本课一句话记住：</strong><span class="term" data-term="area0">Area 0</span> 是总枢纽绝不能做 Stub；单纯想省流用 <span class="term" data-term="stub">Stub</span> 或极致省流 <span class="term" data-term="totally-stub">Totally Stub</span>（同区暗号要一致）；分部自己有外部专线必须用 <span class="term" data-term="nssa">NSSA</span> 走「7 转 5」；3 类打包找 <span class="term" data-term="abr">ABR</span>，5 类打包找 <span class="term" data-term="asbr">ASBR</span> 做 <span class="term" data-term="route-summary">路由汇总</span>！
        </div>
      </div>
    `,
    vizId: "viz-ospf-areas",
    vizIntro: "点击上方模式按钮切换「普通区域 / Stub 省流区 / Totally Stub 极致省流 / NSSA 本地外网特区」，直观追踪彩色 LSA 小纸条在 ABR 大门处如何被拦截或完成「7 转 5」，同时观察左侧小路由器 R1 的内存条如何从爆满红灯降为清爽绿灯！",
    labId: "lab-stub-nssa",
    labIntro: "终极综合热身！左侧 Area 2 的分部小路由器 R1 内存上限只有 3 条（目前被 14 条 LSA 撑爆告警），右侧 Area 1 的 R5 还接了一条本地外部专线（10.0.5.0/24）。亲手搭配 Totally Stub 与 NSSA 把全网调成 100% 绿灯互通吧！",
    quizzes: [
      {
        q: "1. 网管想把分部 Area 2 改造成 Stub 省流区。他先在交界路由器 R3（ABR）上配置了 `stub`，还没来得及去区内小路由器 R1 上敲 `stub`，此时会出现什么现象？",
        options: [
          "R1 会自动跟着变成 Stub，一切正常",
          "R1 与 R3 的 Hello 报文 E-bit 暗号不一致（一端 E=0，一端 E=1），OSPF 邻居当场断开，必须 R1 也配好 stub 才会恢复",
          "整个公司的骨干区域 Area 0 会立刻瘫痪",
          "R3 会自动把 R1 的网口变成静默接口"
        ],
        answer: 1,
        explain: "同一个 Stub 区域内的所有路由器必须在 Hello 报文的 Options 字段保持相同的 E-bit（E=0）。只配一端会导致 Hello 暗号不匹配，邻居关系立刻断开！"
      },
      {
        q: "2. Area 2 的 R1 和 R3 都配好普通 Stub 后，5 类外部路由确实消失了，但 R1 里依然塞满了其他分部传来的多条 3 类跨区 LSA，还是超出了 R1 的内存上限。最恰当的操作是？",
        options: [
          "把总部骨干 Area 0 也改成 Stub 区域",
          "在 Area 2 的 ABR（R3）上升级配置 `stub no-summary`（变为 Totally Stub），把 3 类跨区明细也拦住，只保留 1 条 3 类默认路由",
          "把 R1 连着 R3 的网口设为静默接口",
          "删除 R1 上的所有 OSPF 配置改回手写静态路由"
        ],
        answer: 1,
        explain: "Totally Stub 只需在 ABR（R3）上配置 `stub no-summary`（区内 R1 保持 `stub` 即可），就能把 3/4/5 类明细 LSA 全部挡在门外，只向区内注入唯一 1 条 3 类默认路由 0.0.0.0/0，极致节省小路由器内存。"
      },
      {
        q: "3. 分部 Area 1 既想拒收总部灌过来的海量 5 类外部路由，但区内的 R5 自己又连接了一条合作方外部专线（10.0.5.0/24）必须让总部也能访问。Area 1 应该怎么配置？",
        options: [
          "把 Area 1 配成普通 Stub 区域，R5 照样能发 5 类 LSA",
          "把 Area 1 配成 Totally Stub 区域",
          "把 Area 1 所有路由器（R4 和 R5）都配成 NSSA 区域：R5 生成 7 类 LSA 在区内传，到达 ABR（R4）时自动「7 转 5」发往 Area 0",
          "只能放弃省流，必须保持普通区域"
        ],
        answer: 2,
        explain: "Stub/Totally Stub 严禁区内存在本地 ASBR 引入外部路由（会把 10.0.5.0/24 堵死）。NSSA 专为此场景而生：既阻挡外来 4/5 类 LSA，又允许本地 ASBR（R5）以 7 类 LSA 引入外部专线，并在 ABR（R4）处自动翻译为 5 类 LSA 通告全网。"
      },
      {
        q: "4. 关于 OSPF 多区域规则与路由汇总（Route Summary），下列说法完全正确的是？",
        options: [
          "骨干区域 Area 0 绝不能配成 Stub；汇总跨区 3 类路由在 ABR 上配 `abr-summary`，汇总外部 5 类路由要在 ASBR 上配 `asbr-summary`",
          "在任意普通 ABR 上敲一条 `abr-summary`，就能顺便把全网 5 类外部路由也打包汇总掉",
          "分部 Area 1 和 Area 2 不经过 Area 0 也能直接互联互传 3 类路由",
          "开启路由汇总会让路由器内存占用翻倍"
        ],
        answer: 0,
        explain: "谨记两条核心铁律：① Area 0 是全网中转枢纽，绝对不能配置为 Stub；②「谁生成的纸条找谁打包」——ABR 生成 3 类跨区 LSA 所以用 `abr-summary`，ASBR 生成 5 类外部 LSA 所以必须在 ASBR（或 7 转 5 的 NSSA ABR）上用 `asbr-summary`！"
      }
    ],
    bossChallenge: {
      title: "🎮 毕业实战沙盘：OSPF LSA 外科医生（5 关真机拓扑排障）",
      desc: "恭喜！之前让你一头雾水的满屏专业黑话，现在你已经全部学懂了。去 5 关排障沙盘里检验成果吧（注：该沙盘游戏仅在本地同时部署 games/ 目录时可直接打开）：",
      href: "../games/ospf-lsa-surgeon/game/index.html?lang=zh-CN",
      tips: [
        "第 1 关（DR 与静默口）：先把接服务器的口点成「静默口」，再把核心路由器 R4 优先级调到 255，最后点 R1「重置 OSPF」触发重新选班长，点底部「提交泛洪」。",
        "第 2 关（Stub 省流）：Area 2 的 R1 和 R3(ABR) 两端都要切成 Stub（保持 Hello 暗号一致），千万别动 Area 0。",
        "第 3 关（Totally Stub）：普通 Stub 还是嫌多，点 ABR R3 切成 Totally Stub（stub no-summary），把跨区 3 类消息也折叠成 1 条默认路。",
        "第 4 关（NSSA 7转5）：Area 1 里 R5 自己接了外部网段，不能用 Stub！把 R4 和 R5 双端都切成 NSSA。",
        "第 5 关（全网综合汇总）：Area 2 配 Totally Stub + Area 1 配 NSSA + 在 ABR R3 开区域间汇总 + 在 ASBR R2 开外部汇总！"
      ]
    }
  }
];
