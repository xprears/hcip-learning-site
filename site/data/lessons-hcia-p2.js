/* 数通小白成长营 — HCIA-Datacom V2.0 Batch B (安全ACL/NAT/AAA、安全运维SSH/文件管理、WLAN无线) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "basic-acl",
      term: "基本 ACL（2000–2999）",
      aliases: ["Basic ACL", "基本ACL", "ACL 2000"],
      full: "Basic Access Control List（编号范围 2000–2999）",
      stage: "HCIA",
      oneLiner: "只看数据包「是谁发来的（源 IP 地址）」做放行或拦截的极简门卫规则，编号通常在 2000～2999 之间。",
      analogy: "就像小区门口只查「你是哪个小区的人」的保安——不管你要去几号楼办什么事，只要身份证显示来自访客区，一律照名单拦下或放行。"
    },
    {
      key: "advanced-acl",
      term: "高级 ACL（3000–3999）",
      aliases: ["Advanced ACL", "高级ACL", "ACL 3000"],
      full: "Advanced Access Control List（编号范围 3000–3999）",
      stage: "HCIA",
      oneLiner: "不仅看「谁发来的（源 IP）」，还能精准核对「去哪台机器（目的 IP）、走什么协议（TCP/UDP/ICMP）、访问哪个端口（如 80/443/445）」的精细安检规则。",
      analogy: "就像写字楼的智能预约闸机——不仅核对你是访客（源 IP），还查你要去几楼财务室（目的 IP）、是送快递还是修空调（协议与端口），能做到“只准访客上网，不准碰财务电脑”。"
    },
    {
      key: "napt",
      term: "NAPT 与 Easy IP",
      aliases: ["NAPT", "Easy IP", "PAT", "端口复用"],
      full: "Network Address Port Translation（网络地址端口转换）",
      stage: "HCIA",
      oneLiner: "同时转换内网电脑的「源 IP + 源端口号」，让几百上千台私网电脑只靠 1 个公网 IP 就能同时上网互不串线；Easy IP 更是最省事的用法——直接借用路由器外网接口自己的 IP 当出口公网 IP。",
      analogy: "就像公司前台只有一个总机号（1 个公网 IP），但靠「分机/转接编号（端口号）」区分张三在打电话还是李四在打电话；对方回电时总机看一眼登记表就能准确转回对应工位。"
    },
    {
      key: "nat-server",
      term: "NAT Server 服务器映射",
      aliases: ["NAT Server", "端口映射", "静态端口映射"],
      full: "NAT Server（内部服务器公网映射）",
      stage: "HCIA",
      oneLiner: "在公司出口路由器上提前写好一条「对外公开的接待窗口」规则：把公网 IP 的某个端口（如 80/443）一对一固定指向内网某台 Web 服务器，让外部客户能主动访问公司网站而不暴露整个内网。",
      analogy: "就像大厦总机设了「按 1 键直转客服部」的固定快捷键——外人不用知道客服坐哪间屋（内网私网 IP），只拨公开的总机+按键，就能精准连到内网服务器。"
    },
    {
      key: "aaa",
      term: "AAA 认证授权计费",
      aliases: ["AAA", "Authentication", "Authorization", "Accounting"],
      full: "Authentication, Authorization, and Accounting（认证、授权、计费）",
      stage: "HCIA",
      oneLiner: "企业网络安全管理的「三道门禁」：认证查“你是谁（账号密码对不对）”、授权定“你能干什么（只读巡检还是超级管理员）”、计费记“你干了多久、敲了哪些命令方便事后追责审计”。",
      analogy: "就像进公司刷工牌：门禁识别人脸核验身份（认证），系统只给你开了自己部门的楼层权限（授权），考勤与监控全程记录进出时间（计费）。"
    },
    {
      key: "ssh",
      term: "SSH 与 STelnet",
      aliases: ["SSH", "STelnet", "SSHv2"],
      full: "Secure Shell / Secure Telnet（安全外壳协议 / 安全远程登录）",
      stage: "HCIA",
      oneLiner: "华为 YunShan OS / VRP 推荐的加密远程登录协议（默认 TCP 22 端口）：先把管理员账号密码与敲的每条命令全部加密再上网线，彻底替代把密码明文裸奔在网线上的老旧 Telnet（23 端口）。",
      analogy: "Telnet 像在广场拿大喇叭喊密码，路过的人一听就会；SSH/STelnet 像两人各自戴上防窃听加密对讲机沟通，哪怕黑客蹲在网线旁抓包，听到的也全是天书乱码。"
    },
    {
      key: "sftp",
      term: "SFTP 与 SCP 安全传文件",
      aliases: ["SFTP", "SCP", "安全文件传输"],
      full: "SSH File Transfer Protocol / Secure Copy（基于 SSH 的安全文件传输协议）",
      stage: "HCIA",
      oneLiner: "搭在 SSH（22 端口）加密隧道里的「远程搬文件工具」，用来给交换机、路由器安全上传新版系统固件补丁包、或导出备份配置文件，全程防窃听防篡改。",
      analogy: "传统 FTP/TFTP 像把机密图纸直接放在敞篷三轮车上运；SFTP/SCP 则是装进上锁的装甲运钞车（SSH 加密通道）里运送，既安全又不会半路被人偷拍调包。"
    },
    {
      key: "capwap",
      term: "CAPWAP 隧道",
      aliases: ["CAPWAP", "控制隧道", "数据隧道"],
      full: "Control And Provisioning of Wireless Access Points（无线接入点控制与配置协议）",
      stage: "HCIA",
      oneLiner: "专门连接「无线大脑 AC」和成百上千个「吸顶小盒子 瘦 AP」之间的专用加密/封装通道，分为管发指令与告警的「控制隧道（UDP 5246）」和按需转发员工上网流量的「数据隧道（UDP 5247）」。",
      analogy: "就像总指挥部（AC）和各个路口执勤交警（瘦 AP）之间的专用对讲专线——哪怕中间隔着很多普通楼层交换机，总指挥也能隔空给几百个 AP 统一下命令、改 Wi-Fi 密码。"
    },
    {
      key: "ac-fit-ap",
      term: "AC + 瘦 AP 架构",
      aliases: ["AC", "瘦AP", "Fit AP", "胖AP", "Fat AP"],
      full: "Access Controller + Fit Access Point（无线控制器 + 瘦接入点架构）",
      stage: "HCIA",
      oneLiner: "中大型企业 Wi-Fi 的标准打法：天花板上的「瘦 AP」只负责收发无线信号并听从指挥，所有 Wi-Fi 名称、密码、信道功率调整和跨楼层无缝漫游全由机房里的「无线控制器 AC」一台大脑集中搞定。",
      analogy: "家用胖 AP 像单打独斗的个体户老板（自己进货自己管账），适合家里 1～2 台；AC + 瘦 AP 像连锁便利店总部 + 300 家分店，总部改一次促销价，300 家分店一秒同步生效。"
    },
    {
      key: "direct-tunnel-fwd",
      term: "直接转发与隧道转发",
      aliases: ["直接转发", "隧道转发", "本地转发", "集中转发"],
      full: "Direct Forwarding vs Tunnel Forwarding（WLAN 业务数据转发方式）",
      stage: "HCIA",
      oneLiner: "员工连 Wi-Fi 刷视频的数据怎么走？「直接转发」让流量从楼层 AP 下来后直接在接入交换机就近卸货走内网/出口，减轻 AC 压力；「隧道转发」则先全部打包塞进 CAPWAP 隧道送回机房 AC 统一安检后再放行。",
      analogy: "直接转发像同城网购就近仓库直发，速度快、不堵总部；隧道转发像所有包裹不管远近都必须先寄回总部安检中心拆箱查一遍，虽然总部更累，但安全性与集中管控最严。"
    }
  ];

  var LESSONS = [
    {
      id: "hcia-security",
      order: 5,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第4章 网络安全基础与网络接入",
      title: "大门保安、总机号码与工牌门禁 —— ACL、NAT 与 AAA 零基础入门",
      subtitle: "学会拦住乱串门的访客流量、让几百台内网电脑共享 1 个公网 IP 上网，并用 AAA 管住管理员权限",
      oneGoal: "一句话目标：分清基本 ACL 与高级 ACL 的精准度差异，掌握 Easy IP 与 NAT Server 的选型，并理解 AAA 认证/授权/计费三道防线。",
      learnHtml: `
        <div class="story-block">
          <h2>🛡️ 一、ACL 访问控制列表：站在闸机口的「顺序核对保安」</h2>
          <p>
            前面我们千辛万苦把整个园区网彻底打通了，结果老板突然发话：“等等！大楼大厅连了免费访客 Wi-Fi，<strong>访客绝不能偷偷访问财务部的服务器</strong>，但访客还是得能正常刷网页！”这时候，我们就要请出网络安全第一道门神——<span class="term" data-term="acl">ACL 访问控制列表</span>。
          </p>
          <p>
            华为设备里最常用两类 ACL：一是只管“你是谁”的 <span class="term" data-term="basic-acl">基本 ACL（2000–2999）</span>，二是把“谁、去哪、走啥协议、敲几号门”都查个遍的 <span class="term" data-term="advanced-acl">高级 ACL（3000–3999）</span>。写规则时还有个让新手抓狂的坑——<strong>ACL 匹配顺序是「从小号到大号逐条比对，命中第一条立刻停止」</strong>！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">📋 生活类比：如果第一条就写「全部放行」，后面的拦截就是摆设！</div>
            <p>假设保安的守则写成了：<code>rule 5 permit ip</code>（所有人一律放行），<code>rule 10 deny ip source 192.168.20.0 0.0.0.255</code>（禁止访客区）。访客大摇大摆走来，保安先看第 5 条“哦，符合所有人”，直接挥手放行，根本不会往下翻第 10 条！<strong>正确顺序永远是：把具体的禁止规则放前面（小编号），兜底放行放最后（大编号）。</strong>另外注意 ACL 用的是<strong>通配符掩码（反掩码）</strong>，<code>0</code> 表示必须精确一致，<code>255</code> 表示随便是什么都行（比如 <code>0.0.0.255</code> 代表整个 /24 网段）。</p>
          </div>
          <table class="compare-table">
            <thead>
              <tr>
                <th>ACL 类型</th>
                <th>编号范围</th>
                <th>检查哪些条件</th>
                <th>推荐挂载位置 &amp; 典型场景</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="term" data-term="basic-acl">基本 ACL</span></td>
                <td><code>2000–2999</code></td>
                <td>仅检查<strong>源 IP 地址</strong></td>
                <td>尽量靠近目的端；适合“只允许运维网段远程登录路由器”</td>
              </tr>
              <tr>
                <td><span class="term" data-term="advanced-acl">高级 ACL</span></td>
                <td><code>3000–3999</code></td>
                <td>源 IP、目的 IP、协议（TCP/UDP/ICMP）、端口号</td>
                <td>尽量靠近源端（省带宽）；适合“禁止访客访问财务 <code>445</code> 端口，但允许上网”</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>☎️ 二、NAT 地址转换：私网电脑怎么靠 1 个公网 IP 一起上网？</h2>
          <p>
            家里和公司内网常用的 <code>192.168.x.x</code>、<code>10.x.x.x</code> 都属于<strong>私网 IP</strong>——大家在各自园区随便免费重复用，但在互联网公共公路上运营商路由器根本不认它们！所以数据包出公司大门时，必须靠出口路由器做 <span class="term" data-term="nat">NAT 地址转换</span>，把私网源地址换成合法的公网 IP。
          </p>
          <p>
            最省钱、也是中小企业 90% 都在用的方案叫做 <span class="term" data-term="napt">NAPT 与 Easy IP</span>。它不仅把你的私网源 IP 换成公网 IP，还同时给你分配一个唯一的<strong>临时公网端口号</strong>，并在路由器内存里记下一张《NAT 会话对照表》，回包回来时一查端口就能准确还给你的电脑。
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>NAT 类型</th>
                <th>公网 IP 够不够用？</th>
                <th>怎么转换</th>
                <th>最常见使用场景</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>静态 NAT</td>
                <td>1 对 1（最费公网 IP）</td>
                <td>某台私网 IP 永久绑定 1 个公网 IP</td>
                <td>极少数需要独占独立公网 IP 的特殊设备</td>
              </tr>
              <tr>
                <td>动态 NAT</td>
                <td>多对多（地址池轮流借）</td>
                <td>谁先上网先借一个公网 IP，同时上网人数受限于池大小</td>
                <td>公网 IP 有好几个但仍少于内网员工数</td>
              </tr>
              <tr>
                <td><span class="term" data-term="napt">NAPT</span></td>
                <td>超省（几百人共用少量公网 IP）</td>
                <td>地址池公网 IP + <strong>源端口号</strong>一起复用</td>
                <td>中大型企业有多余公网 IP 段时的出口上网</td>
              </tr>
              <tr>
                <td><span class="term" data-term="napt">Easy IP</span></td>
                <td><strong>最省（0 个额外公网 IP）</strong></td>
                <td>直接借用出口路由器外网接口自己的 IP + 端口号</td>
                <td>家庭宽带、小微企业拨号/单公网 IP 出口（必考首选）</td>
              </tr>
              <tr>
                <td><span class="term" data-term="nat-server">NAT Server</span></td>
                <td>反向映射对外接客</td>
                <td>公网 IP:端口 固定转发给内网服务器私网 IP:端口</td>
                <td>让外部客户通过公网访问公司内网的 Web 官网/邮件服务器</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🌐 三、NAT Server：给内网网站开一扇「只进指定的接待窗口」</h2>
          <p>
            有同学会问：“用了 Easy IP 后，员工能主动打开百度，那外面客户怎么访问我们公司机房里的官网服务器 <code>10.0.10.20:80</code> 呢？”因为外网发来的是「主动敲门的新连接」，NAT 会话表里根本没登记，默认会被直接挡在门外！
          </p>
          <p>
            这时候只需在出口路由器的外网口敲一条 <span class="term" data-term="nat-server">NAT Server</span>（比如 <code>nat server protocol tcp global current-interface 80 inside 10.0.10.20 80</code>），就能精准把公网 80 端口的访客放行引导到内网 Web 服务器，同时把财务服务器等其他内网机器严严实实藏在后面。
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🏢 生活类比：公司总机 + 按 1 键直转官网接待</div>
            <p>Easy IP 是“员工往外打电话统一显示总机号”；NAT Server 则是“客户打进总机后指定找公开的 80 号客服窗口，总机只转给那一台官网服务器，绝不把电话乱接到老板办公室或财务室”。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🪪 四、AAA 安全三道防线：管住“谁能登进路由器、能改什么”</h2>
          <p>
            园区里放着几十台交换机和路由器，如果大家都共用一个超级管理员密码，离职同事没改密怎么办？实习生误手滑把核心口 <code>shutdown</code> 了赖谁？企业网统一靠 <span class="term" data-term="aaa">AAA 认证授权计费</span> 来定规矩：
          </p>
          <p>
            • <strong>认证（Authentication）：</strong>我是谁？先核对账号密码（小公司存在路由器本地 <code>local-user</code>，大公司连中心 RADIUS/HWTACACS 服务器）。<br/>
            • <strong>授权（Authorization）：</strong>我能干嘛？给资深运维发 <code>privilege level 15</code>（可改全网配置），给值班实习生发 <code>level 1</code>（只能看状态不能乱删东西）。<br/>
            • <strong>计费（Accounting）：</strong>我干了啥？记录登录时间、在线时长和操作审计日志，出故障一查便知谁在几点改了哪行命令。
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong><span class="term" data-term="acl">ACL</span> 写规则必须「<strong>精准拦截放前头、兜底放行放后头</strong>」；省公网 IP 上网选 <strong>Easy IP</strong>，对外公开内网网站选 <span class="term" data-term="nat-server">NAT Server</span>；管好登录设备的账号权限与审计留痕靠 <span class="term" data-term="aaa">AAA</span>！
          </div>
        </div>
      `,
      vizId: "viz-acl-nat-flow",
      vizIntro: "跟着 5 步动态图解看清：数据包经过公司出口路由器时，ACL 怎么按编号逐条安检、Easy IP 怎么改写 IP:端口，以及外网客户怎么经 NAT Server 精准访问内网官网。",
      labId: "lab-acl-nat-aaa",
      labIntro: "亲手给园区出口路由器配齐 3 道防线！可以故意把 permit 放在 deny 前面试试，亲眼看系统为什么会把违规流量放进去。",
      quizzes: [
        {
          q: "1. 管理员想实现“禁止访客网段 `192.168.20.0/24` 访问财务服务器 `10.0.10.10` 的 TCP `445` 文件共享端口，但允许访客正常访问外网网页”。应该优先选择哪种 ACL 并如何排序？",
          options: [
            "使用基本 ACL 2000，先写 `permit` 再写 `deny`",
            "使用高级 ACL 3000，小编号规则先 `deny` 访客到财务 `445` 端口，大编号规则再 `permit` 其他流量",
            "使用基本 ACL 2000，把 `deny` 放在接口出方向",
            "只要配置 Easy IP 就能自动阻止访客访问财务服务器"
          ],
          answer: 1,
          explain: "因为需要同时匹配源 IP、目的 IP、TCP 协议和 `445` 端口号，必须使用「高级 ACL（3000–3999）」。且 ACL 按编号从小到大顺序匹配、命中即停，所以必须把精准 `deny` 规则放在前面，兜底 `permit` 放在后面。"
        },
        {
          q: "2. 某小型公司只向运营商办理了 1 个动态公网 IP（直接配在出口路由器 `GE0/0/1` 上），却有 80 名员工需要同时上网。最省事、最标准的 NAT 配置是？",
          options: [
            "静态 NAT（1 对 1 绑定 80 个公网 IP）",
            "动态 NAT（先买 80 个公网 IP 地址池）",
            "Easy IP（直接借用外网口 `GE0/0/1` 的公网 IP 做端口复用转换）",
            "不需要做任何 NAT，运营商会自动路由 `192.168.1.0/24`"
          ],
          answer: 2,
          explain: "只有 1 个公网 IP（甚至还是动态获取的）时，Easy IP 是最完美的方案：它直接借用出接口本身的公网 IP，并通过不同的源端口号区分 80 台内网电脑，无需额外购买地址池。"
        },
        {
          q: "3. 公司内网有一台官网 Web 服务器 `10.0.10.20`（端口 `80`），出口路由器启用 Easy IP 后员工能正常上网，但外部客户打开公司公网 IP 却看不到官网。还缺少哪项配置？",
          options: [
            "把官网服务器接到另一台二层交换机",
            "在出口路由器外网口配置 `NAT Server`，把公网 `80` 端口映射到 `10.0.10.20:80`",
            "把 ACL 2000 的通配符掩码改为 `255.255.255.255`",
            "把路由器默认的 AAA 认证关闭"
          ],
          answer: 1,
          explain: "Easy IP 只解决「内网主动访问外网」；外部客户主动发起的访问没有现成会话记录，必须通过 `NAT Server` 建立固定端口映射，才能安全引导进内网 Web 服务器。"
        },
        {
          q: "4. 某运维主管希望新来的实习生小李能登录路由器查看状态（`display` 命令），但绝不允许修改或删除配置。这属于 AAA 中的哪一个环节？",
          options: [
            "Authentication（认证）",
            "Authorization（授权，分配较低的 `privilege level` 权限级别）",
            "Accounting（计费）",
            "Encapsulation（封装）"
          ],
          answer: 1,
          explain: "核验账号密码对不对是「认证」；决定登录进来后能敲哪些命令、权限等级多高是「授权」；记录登录时长和命令审计日志是「计费」。"
        }
      ],
      bossChallenge: null
    },
    {
      id: "hcia-services",
      order: 6,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 14 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第5章 网络服务与应用（YunShan OS 安全运维）",
      title: "告别密码明文裸奔！—— 设备文件备份、SSH/STelnet 加密登录与安全传文件",
      subtitle: "改了一晚上配置一停电全没了？用 Telnet 被黑客秒抓密码？掌握华为 V2.0 安全远程运维基本功",
      oneGoal: "一句话目标：分清设备内存当前配置与闪存保存配置的区别，用加密的 SSH/STelnet 替代 Telnet，并学会安全备份与传输系统文件。",
      learnHtml: `
        <div class="story-block">
          <h2>💾 一、内存里改完别忘按 Ctrl+S！设备文件系统与配置备份</h2>
          <p>
            刚接触真机交换机、路由器的新手，最容易犯的“惨案”就是：辛辛苦苦熬夜敲了 100 行配置，业务全通了，高高兴兴下班回家；结果第二天大楼跳闸重启，机房设备一睁眼——<strong>昨晚改的全没了！</strong>
          </p>
          <p>
            这是因为华为 YunShan OS / VRP 设备里有两套不同的“记事本”：你当下敲进去立刻生效的命令存在<strong>运行内存（RAM，断电清空）</strong>，叫做 <code>current-configuration</code>；只有敲下 <code>save</code> 命令（相当于 Word 按保存），才会真正写进<strong>闪存硬盘（Flash，断电不丢）</strong>里的启动配置文件（如 <code>vrpcfg.zip</code> 或 <code>vrpcfg.cfg</code>）。
          </p>
          <div class="analogy-box">
            <div class="analogy-title">📝 生活类比：桌面草稿纸 vs 锁进保险柜的存档</div>
            <p>平时敲命令只是写在<strong>内存草稿纸</strong>上，虽然立刻照着干活，但一停电草稿纸直接被风吹走；执行 <code>save</code> 才是把草稿抄进<strong>闪存保险柜</strong>！升级系统包（<code>.cc</code> 固件）前，也一定要先用 <code>dir</code> 看看闪存剩余空间够不够，再用 <code>copy</code> 或备份工具留一份旧配置退路。</p>
          </div>
          <table class="compare-table">
            <thead>
              <tr>
                <th>常见运维操作</th>
                <th>华为 YunShan OS / VRP 命令</th>
                <th>大白话作用</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>查看磁盘与文件空间</td>
                <td><code>dir</code> / <code>display startup</code></td>
                <td>看看闪存里有哪些配置和系统包，剩余空间够不够升级</td>
              </tr>
              <tr>
                <td>查看当前生效配置</td>
                <td><code>display current-configuration</code></td>
                <td>看一眼“内存草稿纸”里现在正在跑什么命令</td>
              </tr>
              <tr>
                <td>保存配置防断电丢失</td>
                <td><code>save</code></td>
                <td>把内存配置写入闪存启动文件，断电重启依然生效</td>
              </tr>
              <tr>
                <td>对比保存差异</td>
                <td><code>compare configuration</code></td>
                <td>检查内存里有没有刚改完但忘了按保存的命令</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🔓 二、为什么 HCIA V2.0 要把 Telnet 换掉？揭秘明文裸奔危机</h2>
          <p>
            管理机房里的几十台交换机，总不能每次都抱着笔记本蹲在冷飕飕的机柜前插 Console 线吧？早年大家常用远程登录工具 <strong>Telnet（TCP 23 端口）</strong>，但它在今天的网络里极度危险——<strong>你的管理员账号、密码和敲的每一条命令，在网线上都是纯明文裸奔！</strong>
          </p>
          <p>
            任何潜伏在同一局域网里的攻击者，只要开个抓包软件（如 Wireshark），就能像看微信聊天记录一样清清楚楚读出你的路由器超级密码。所以华为 HCIA-Datacom V2.0 重点强调：<strong>全面使用加密的 <span class="term" data-term="ssh">SSH / STelnet（TCP 22 端口）</span> 取代老旧 Telnet！</strong>
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>对比维度</th>
                <th>老旧 Telnet（不推荐）</th>
                <th><span class="term" data-term="ssh">SSH / STelnet</span>（V2.0 标配）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>默认端口号</td>
                <td><code>TCP 23</code></td>
                <td><code>TCP 22</code></td>
              </tr>
              <tr>
                <td>传输内容</td>
                <td>纯明文（抓包直接看到密码）</td>
                <td>高强度加密（抓包全是随机乱码）</td>
              </tr>
              <tr>
                <td>身份校验</td>
                <td>简单口令校验</td>
                <td>支持非对称密钥（RSA/ECC）防伪造中间人 + <span class="term" data-term="aaa">AAA</span></td>
              </tr>
              <tr>
                <td>VTY 通道建议</td>
                <td><code>protocol inbound telnet</code>（应停用）</td>
                <td><code>protocol inbound ssh</code>（只允许安全加密进入）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🔐 三、四步开启华为设备的 STelnet（SSHv2）安全大门</h2>
          <p>
            把 SSH 想象成给远程管理装上“防窃听专线 + 专属工牌门禁”，只需要清晰 4 步就能在华为设备上配好：
          </p>
          <p>
            1. <strong>生成设备钥匙对：</strong><code>rsa local-key-pair create</code>（或更现代的 ECC 密钥），相当于设备领到了自己的加密公私钥。<br/>
            2. <strong>配置 <span class="term" data-term="aaa">AAA</span> 本地管理员：</strong>创建用户名、高强度密码、权限等级，并把服务类型设为 <code>service-type ssh</code>。<br/>
            3. <strong>开启 STelnet 服务并绑定账号认证：</strong><code>stelnet server enable</code>、<code>ssh user admin authentication-type password</code>（或密钥认证）。<br/>
            4. <strong>锁死 VTY 虚拟登录通道：</strong>进入 <code>user-interface vty 0 4</code>，设 <code>authentication-mode aaa</code> 并强制 <code>protocol inbound ssh</code>，顺手把不安全的 Telnet 彻底关掉！
          </p>
        </div>

        <div class="story-block">
          <h2>🚚 四、SFTP / SCP：给固件升级包和备份配置穿上「装甲运钞车」</h2>
          <p>
            除了敲命令，日常运维经常要把几百 MB 的新系统镜像（<code>.cc</code>）传到交换机里，或者把备份好的配置导出到运维电脑。如果用老旧的 FTP 或 TFTP，密码和整个配置文件一样会在网线上明文暴露！
          </p>
          <p>
            只要设备已经配好了 <span class="term" data-term="ssh">SSH</span> 密钥和用户，我们直接顺便打开 <code>sftp server enable</code>，就能走同一个加密的 <code>TCP 22</code> 端口使用 <span class="term" data-term="sftp">SFTP 与 SCP 安全传文件</span>。这样无论是远程巡检敲命令，还是上传补丁包，全程都包裹在加密装甲里。
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>改配置先查 <code>dir</code>、改完必敲 <code>save</code> 才不怕停电；远程登录一律弃用明文 Telnet（23 端口），改用加密 <strong>STelnet / SSH（22 端口）</strong> 并只放行 <code>protocol inbound ssh</code>；远程传配置和固件走 <span class="term" data-term="sftp">SFTP / SCP</span>！
          </div>
        </div>
      `,
      vizId: "viz-ssh-vs-telnet",
      vizIntro: "切换 4 个场景亲眼对比：Wireshark 黑客抓包视角下，Telnet（23 端口）怎么把密码暴露得一干二净，而 SSH/STelnet 与 SFTP（22 端口）怎么把一切锁进加密隧道。",
      labId: "lab-ssh-file-ops",
      labIntro: "把一台刚上架、还开着明文 Telnet 的核心交换机改造成安全堡垒：关 Telnet 开 STelnet、启用 SFTP 安全备份、记得 save 保存，最后模拟一次停电重启和抓包检验！",
      quizzes: [
        {
          q: "1. 运维工程师小张在路由器上改好了关键业务配置并验证互通，但忘记执行某条命令。第二天机房意外断电重启后，昨晚的所有配置全部消失。他最可能漏掉了哪一步？",
          options: [
            "没有关闭 `Telnet` 服务",
            "没有在用户视图执行 `save` 将内存中的 `current-configuration` 写入闪存保存",
            "没有把网线插到 `Console` 口",
            "没有配置 `NAT Server`"
          ],
          answer: 1,
          explain: "当下输入的命令只存在掉电即失的运行内存（RAM，`current-configuration`）中；必须执行 `save` 写入闪存存储（Flash）里的启动配置文件，断电重启后才能保留。"
        },
        {
          q: "2. 在华为 HCIA-Datacom V2.0 安全运维规范中，为什么强烈要求使用 `STelnet (SSH)` 替代传统 `Telnet`？",
          options: [
            "`Telnet` 不支持在千兆网口上运行",
            "`STelnet` 使用 `TCP 22` 端口并对账号密码与命令全程加密，防止局域网抓包窃取明文密码",
            "`Telnet` 无法登录路由器，只能登录家用电视",
            "`STelnet` 无需任何用户名和密码，登录更快"
          ],
          answer: 1,
          explain: "传统 Telnet（TCP 23 端口）传输完全是明文，任何抓包工具都能直接读出管理员密码和执行命令；STelnet/SSH（TCP 22 端口）全程加密传输并支持密钥校验。"
        },
        {
          q: "3. 为了防止任何人再通过老旧明文 Telnet 登录交换机，只允许安全 SSH 远程管理，应该在 `user-interface vty 0 4` 下配置哪条关键命令？",
          options: [
            "`protocol inbound all`",
            "`protocol inbound telnet`",
            "`protocol inbound ssh`",
            "`stelnet server disable`"
          ],
          answer: 2,
          explain: "在 VTY 虚拟终端通道下配置 `protocol inbound ssh`，可以强制只接受加密的 SSH/STelnet 连接，把明文 Telnet 彻底拒之门外。"
        },
        {
          q: "4. 需要从运维电脑向远端核心交换机安全上传一个新版系统固件包并导出备份配置，最推荐使用哪种基于 SSH 加密隧道的协议？",
          options: [
            "TFTP（基于 UDP 69 明文传输）",
            "SFTP / SCP（复用 TCP 22 加密通道）",
            "HTTP 明文下载",
            "Telnet 文本复制粘贴"
          ],
          answer: 1,
          explain: "SFTP 和 SCP 均构建在 SSH 加密通道（TCP 22）之上，上传固件包和备份配置文件时全程防窃听、防篡改，是企业安全运维首选。"
        }
      ],
      bossChallenge: null
    },
    {
      id: "hcia-wlan",
      order: 7,
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第6章 WLAN 无线局域网基础",
      title: "商场 300 个 Wi-Fi 走一圈不掉线？—— 射频信道、AC + 瘦 AP 与 CAPWAP 隧道",
      subtitle: "告别家里单个路由器的局限，看懂企业级无线网怎么避开信道打架、让吸顶 AP 自动上线并统一放信号",
      oneGoal: "一句话目标：记住 2.4GHz「1/6/11」错开信道规律，理解 AC + 瘦 AP 与 CAPWAP 隧道自动上线流程，并会选直接转发或隧道转发。",
      learnHtml: `
        <div class="story-block">
          <h2>📻 一、Wi-Fi 为什么会“满格信号却巨卡”？2.4G / 5G / 6G 与信道错开</h2>
          <p>
            你肯定遇到过这种怪事：手机连着 Wi-Fi 信号明明满格，刷视频却一直转圈圈！十有八九不是宽带坏了，而是<strong>无线空中车道堵车、相邻 AP 在同一信道里互相打架</strong>。
          </p>
          <p>
            Wi-Fi（IEEE 802.11 家族，从 Wi-Fi 5 <code>802.11ac</code>、Wi-Fi 6 <code>802.11ax</code> 一路演进到更快的 Wi-Fi 7 <code>802.11be</code>）主要跑在免授权频段里。为了不互相踩脚，我们把每个频段划分成一条条<strong>信道（Channel）</strong>。尤其在最拥挤的 2.4GHz 频段，总共有 13 个信道，但它们彼此部分重叠，<strong>真正完全互不干扰的只有 <code>1、6、11</code> 这三个黄金信道！</strong>
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>Wi-Fi 频段</th>
                <th>穿墙与覆盖能力</th>
                <th>速度与抗干扰</th>
                <th>实战规划建议</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>2.4 GHz</strong></td>
                <td>波长长，穿墙好、覆盖远</td>
                <td>车道窄、易受蓝牙/微波炉/邻居干扰</td>
                <td>相邻 AP 必须按 <strong><code>1 / 6 / 11</code></strong> 蜂窝式错开信道</td>
              </tr>
              <tr>
                <td><strong>5 GHz</strong></td>
                <td>穿墙稍弱、覆盖中等</td>
                <td>互不重叠信道多、干扰少、速度极快</td>
                <td>办公区高密度终端主力首选（手机/电脑优先连 5G）</td>
              </tr>
              <tr>
                <td><strong>6 GHz（Wi-Fi 6E/7）</strong></td>
                <td>覆盖半径更短</td>
                <td>超宽全新专用高速车道，延迟极低</td>
                <td>未来 AR/VR、超高清会议与高密场馆新赛道</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🏪 二、个体户「胖 AP」vs 连锁总部「AC + 瘦 AP」架构</h2>
          <p>
            家里只有一个 100 平米客厅，买一台无线路由器插电就能用——这种自己独立配 Wi-Fi 名称、密码、路由功能的设备叫<strong>胖 AP（Fat AP）</strong>。但想象一下大型写字楼或医院有 <strong>300 个吸顶盒子</strong>：如果用 300 个胖 AP，改一次 Wi-Fi 密码运维要搬梯子一台台连进去改 300 遍，而且你从一楼走到五楼手机还得手动断线重连！
          </p>
          <p>
            所以企业级无线一律采用 <span class="term" data-term="ac-fit-ap">AC + 瘦 AP 架构</span>：天花板上的 300 个<strong>瘦 AP（Fit AP）</strong>“把脑子交给机房”——自己只负责收发空中电磁波；所有 Wi-Fi 名称（SSID）、密码、信道优化、安全认证和无缝漫游，全部集中在机房里的那台<strong>无线控制器（AC，Access Controller）</strong>上统一配一遍，一秒下发全楼！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🏬 生活类比：个体便利店 vs 总部直营连锁超市</div>
            <p>胖 AP 是个体夫妻店，自己进货自己定价，开 1 家很轻松，开 300 家立刻失控；AC + 瘦 AP 则是大型连锁总部（AC）+ 300 家只管摆货收银的分店（瘦 AP），总部改一次促销海报，300 家分店瞬间同步焕新。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🚇 三、CAPWAP 隧道：新买来的瘦 AP 怎么插上网线就自动上班？</h2>
          <p>
            装维师傅把一个崭新的瘦 AP 拧在天花板上、插上支持 <strong>PoE 供电</strong>的交换机网线（一根网线同时传数据+供电！），不需要敲一行命令行，它就能自己找总部报到并放出公司 Wi-Fi。背后的秘密通道就是 <span class="term" data-term="capwap">CAPWAP 隧道</span>，整个自动上线一共 5 步：
          </p>
          <p>
            1. <strong>通电领号：</strong>PoE 供电开机，AP 向 <span class="term" data-term="dhcp">DHCP</span> 服务器自动领一个管理 IP（顺带通过 <code>Option 43</code> 字段拿到 AC 的 IP 地址）。<br/>
            2. <strong>发现大脑（Discovery）：</strong>AP 发 Discovery 报文呼唤：“AC 总部在哪？”AC 收到后立刻回信认领。<br/>
            3. <strong>建隧道并核验身份（DTLS / Join）：</strong>双方建立安全的 <strong>CAPWAP 控制隧道（UDP 5246）</strong>，AC 核验 AP 的 MAC/SN 序列号是否在白名单内。<br/>
            4. <strong>拉取配置与升级：</strong>AC 检查 AP 固件版本是否一致，然后把整套 Wi-Fi 名字、密码、VLAN 和信道配置推送给 AP。<br/>
            5. <strong>正式放信号（Normal）：</strong>AP 状态变成 <code>normal</code>，天花板指示灯变绿，员工手机立刻搜到公司 Wi-Fi！
          </p>
        </div>

        <div class="story-block">
          <h2>🔀 四、直接转发 vs 隧道转发：员工刷视频的流量该绕不绕 AC？</h2>
          <p>
            AP 上线放信号后，员工连上 Wi-Fi 刷网页的数据包有两种走法，叫做 <span class="term" data-term="direct-tunnel-fwd">直接转发与隧道转发</span>：
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>转发模式</th>
                <th>流量路线怎么走</th>
                <th>优点</th>
                <th>缺点 &amp; 适用场景</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>直接转发（本地转发）</strong></td>
                <td>手机 → 瘦 AP → <strong>楼层接入交换机直接卸货</strong> → 业务网关/外网</td>
                <td>不绕远路、极大减轻 AC 带宽压力、延迟低</td>
                <td>适合大流量、高吞吐的普通办公区、大学宿舍</td>
              </tr>
              <tr>
                <td><strong>隧道转发（集中转发）</strong></td>
                <td>手机 → 瘦 AP → 打包进 <strong>CAPWAP 数据隧道（UDP 5247）</strong> → 送回 AC → 再转发</td>
                <td>集中管控与安全审计最严、容易做统一策略与访客隔离</td>
                <td>AC 转发性能压力大；适合访客 Wi-Fi 或高安全金融分支</td>
              </tr>
            </tbody>
          </table>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>2.4GHz 相邻 AP 必须错开用 <strong><code>1 / 6 / 11</code> 信道</strong>防打架；企业组网靠 <span class="term" data-term="ac-fit-ap">AC + 瘦 AP</span> 经 <span class="term" data-term="capwap">CAPWAP 隧道</span> 统一领配置上线；要高性能减轻 AC 负担选<strong>直接转发</strong>，要统一集中安检选<strong>隧道转发</strong>！
          </div>
        </div>
      `,
      vizId: "viz-wlan-capwap",
      vizIntro: "点击 5 步动态图解，追踪一个新瘦 AP 插上网线后怎么靠 PoE+DHCP 找到 AC、建起 CAPWAP 隧道自动放信号，并一键对比「直接转发」与「隧道转发」的真实流量路径。",
      labId: "lab-wlan-ac-ap",
      labIntro: "亲手搭建一层办公区的企业级 Wi-Fi：错开 3 个 AP 的信道避免打架、配好 AC + CAPWAP Option 43 让 3 个瘦 AP 全部变绿上线，再选好业务数据转发模式完成漫游验证！",
      quizzes: [
        {
          q: "1. 某办公层走廊上等距安装了 3 个 2.4GHz 吸顶 AP，员工反馈 Wi-Fi 信号满格但打开网页非常卡顿。排查发现 3 个 AP 都在用信道 6。最合理的优化方案是？",
          options: [
            "把 3 个 AP 全部改成信道 1",
            "把 3 个相邻 AP 分别错开配置为互不重叠的 `1、6、11` 信道",
            "把 3 个 AP 的信道改成 `1、2、3` 挨着排",
            "给每个 AP 增加一台 DHCP 服务器"
          ],
          answer: 1,
          explain: "2.4GHz 频段中信道彼此存在重叠（例如 1、2、3 会严重互扰），只有 `1、6、11` 三个信道完全互不重叠，相邻 AP 错开部署才能消除同频/邻频打架。"
        },
        {
          q: "2. 医院打算在全院部署 200 个吸顶 AP，希望运维人员只需在一台管理设备上改一次 Wi-Fi 密码就能让 200 个点位同时生效，且医生拿平板查房跨楼层不掉线。应选择哪种架构？",
          options: [
            "200 台家用胖 AP（Fat AP）各自独立配置",
            "企业级 `AC + 瘦 AP（Fit AP）` 集中管控架构",
            "把 200 个 AP 的管理口全部串成一条菊花链",
            "给每个医生配一根 50 米长的双绞线"
          ],
          answer: 1,
          explain: "大规模园区必须采用 AC + 瘦 AP 架构，由 AC 统一通过 CAPWAP 协议下发配置、调节信道功率并协调跨 AP 无缝漫游。"
        },
        {
          q: "3. 当瘦 AP 与无线控制器 AC 不在同一个网段（中间隔着路由器）时，新 AP 上电后怎样才能顺利找到 AC 的 IP 地址并建立 CAPWAP 隧道？",
          options: [
            "靠 ARP 广播跨路由器寻找 AC",
            "在 DHCP 地址池中下发 `Option 43` 字段告知 AP 关于 AC 的 IP 地址",
            "让员工拿手机蓝牙手动给 AP 输地址",
            "必须在 AP 上手动配置 `NAT Server`"
          ],
          answer: 1,
          explain: "跨三层网段广播包出不去，工程上最标准的自动发现方式是在 DHCP 服务器配置 `Option 43` 参数，AP 领到自己管理 IP 的同时就知道了 AC 大脑的 IP 地址。"
        },
        {
          q: "4. 某大学宿舍楼有上千名学生同时连 Wi-Fi 看高清视频，为了避免流量全部绕回核心机房把 AC 控制器跑瘫痪，业务数据转发模式应该优先选择？",
          options: [
            "隧道转发（集中转发），所有视频包全打包进 CAPWAP 数据隧道回 AC",
            "直接转发（本地转发），视频流量从 AP 下来后直接在接入交换机就近转发出去",
            "停止使用 CAPWAP 控制隧道",
            "强制把所有 AP 切换到 2.4GHz 信道 1"
          ],
          answer: 1,
          explain: "直接转发（本地转发）模式下，控制管理报文仍走 CAPWAP 去 AC，但庞大的学生视频数据直接由接入交换机就近转发，能极大减轻 AC 转发负担、降低延迟。"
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
