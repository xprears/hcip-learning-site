/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 3A/3B 章（WP-02）
 * IP 互联进阶、DHCP、IPv6、路由表与 OSPF 单区域入门保姆微课（3-1 ~ 3-5）
 * 注：已完整迁入原 lessons-hcia-p1.js 的 11 条术语，并新增 3 条路由基础术语。
 * 零跳跃顺序：3-1 VLAN间路由 → 3-2 DHCP/DORA → 3-3 IPv6基础 → 3-4 路由表与静态/缺省路由 → 3-5 OSPF单区域
 */
(function () {
  "use strict";

  var GLOSSARY = [
    /* --- 迁自原 lessons-hcia-p1.js 的 11 条术语（防止全站 unresolved data-term） --- */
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
    },
    /* --- WP-02 新增 3 条路由基础术语 --- */
    {
      key: "longest-match",
      term: "最长掩码匹配",
      aliases: ["最长匹配", "Longest Match", "掩码最长优先"],
      full: "Longest Prefix Match（路由表查表第一铁律）",
      stage: "HCIA",
      oneLiner: "当数据包的目的 IP 同时匹配路由表里的多条表项时，路由器无条件选择子网掩码位数最长（最精确、范围最小）的那一条，根本不先比较优先级或开销。",
      analogy: "就像寄快递同时看到两块路牌：“去北京市 → 往东”和“去北京市朝阳区望京 → 往北”。你一定会听更精确的那块路牌往北走，哪怕另一块路牌字写得再大！"
    },
    {
      key: "route-preference",
      term: "路由优先级 (Preference)",
      aliases: ["Pre", "优先级", "管理距离", "AD"],
      full: "Route Preference（不同来源路由的可信度打分，越小越优先）",
      stage: "HCIA",
      oneLiner: "只有当目的地网段和掩码长度完全一模一样时，路由器才比较来源可信度（Pre 数值越小越厉害）：华为默认直连 Direct=0 > OSPF 内部=10 > 静态 Static=60 > RIP=100。",
      analogy: "就像两份地图都标着同一条小巷的走法，你会优先信“自己刚走过的直连脚印（0分）”，其次信“实时导航群 OSPF（10分）”，最后才看“去年手抄的旧路牌静态路由（60分）”。"
    },
    {
      key: "default-route",
      term: "缺省路由 (0.0.0.0/0)",
      aliases: ["缺省路由", "默认路由", "0.0.0.0/0"],
      full: "Default Route（掩码长度最短的兜底指路牌）",
      stage: "HCIA",
      oneLiner: "目的网段和掩码全写 0 的特殊静态路由（0.0.0.0/0）。因为掩码长度为 0（最短），只有路由表里其他更精确的路由全都没匹配上时，它才负责兜底把外网流量统统送往出口。",
      analogy: "就像写字楼大厅保安的终极口诀：“认识的部门照通讯录走，实在查不到的外部访客，一律出门右转找前台大门（运营商出口）！”"
    }
  ];

  var LESSONS = [
    /* ======================================================================
     * 3-1：VLAN 间路由（单臂路由 vs 三层交换机 VLANIF）
     * ====================================================================== */
    {
      id: "hcia-3-1-intervlan-routing",
      order: 3.1,
      code: "3-1",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 16 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2A章 构建互联互通的 IP 网络",
      title: "VLAN 隔开了财务和研发怎么受控互访？—— 单臂路由与三层交换机 VLANIF",
      subtitle: "拆懂“隔离后怎么开门修桥”：对比单臂路由子接口与三层交换机 VLANIF 芯片内转，手把手配通跨 VLAN 网关",
      oneGoal: "一句话目标：分清单臂路由和 VLANIF 虚接口的优缺点，看懂跨 VLAN 转发时“内层 IP 不变、外层 MAC 换新”的完整流程，并配通 VLANIF 网关。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>在上一章（<code>2-1 ~ 2-4</code>）里，我们学会了用 <strong><span class="term" data-term="vlan">VLAN</span></strong> 把财务部（<code>VLAN 10</code>）和研发部（<code>VLAN 20</code>）隔进不同的广播域，用 <strong>Trunk + <span class="term" data-term="8021q">802.1Q</span></strong> 共用一根线跨楼层传输。可新痛点来了：<strong>财务部现在要访问研发部的内部报销系统，纯二层交换机把门锁得死死的，怎么在保留隔离的前提下受控互访？</strong></p>
        </div>

        <div class="story-block">
          <h2>🚪 一、为什么二层隔开了，必须找“三层网关”才能串门？</h2>
          <p>
            财务 PC1（<code>192.168.10.10/24</code>，<code>VLAN 10</code>）和研发 PC2（<code>192.168.20.20/24</code>，<code>VLAN 20</code>）不仅属于不同的 VLAN，还处于不同的 IP 网段。PC1 发出的数据包必须先发给自己的<strong><span class="term" data-term="gateway">默认网关</span></strong>（三层设备），由三层设备拆掉旧的 <code>VLAN 10</code> 标签和旧 MAC 信封，再查路由表换上 <code>VLAN 20</code> 出口的新 MAC 信封送给 PC2！
          </p>
          <p>在企业网里，有两种最经典的“修桥开门”方案：</p>
          <table class="compare-table">
            <thead>
              <tr><th>对比维度</th><th><span class="term" data-term="router-on-a-stick">单臂路由（Router-on-a-Stick）</span></th><th><span class="term" data-term="vlanif">三层交换机 VLANIF</span>（企业主流）</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>长什么样</strong></td>
                <td>二层交换机拉 <strong>1 根 Trunk 线</strong>接到普通路由器，路由器在软件里劈出多个虚拟子接口（如 <code>GE0/0/1.10</code>、<code>.20</code>）</td>
                <td>直接在<strong>三层交换机</strong>内部为每个 VLAN 建一个虚拟三层接口（<code>Vlanif 10</code>、<code>Vlanif 20</code>）当网关</td>
              </tr>
              <tr>
                <td><strong>转发速度</strong></td>
                <td>流量进出都挤同一根物理线（容易变瓶颈），且路由器用 CPU 软转发较慢</td>
                <td>直接在交换机专用芯片（ASIC）内部<strong>硬件线速转发</strong>，又快又不占网线</td>
              </tr>
              <tr>
                <td><strong>配置易错点</strong></td>
                <td>子接口必须配 <code>dot1q termination vid</code> 拆标签，且<strong>极易漏敲 <code>arp broadcast enable</code></strong></td>
                <td>创建 VLAN 后建 <code>Vlanif</code> 配 IP 即可；至少要有一个属于该 VLAN 的物理口 Up，<code>Vlanif</code> 才会 Up</td>
              </tr>
              <tr>
                <td><strong>适用场景</strong></td>
                <td>预算极紧、终端很少的小门店临时过渡</td>
                <td><strong>绝大多数中大型企业园区网的标准首选</strong></td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🏢 生活类比：街对面收费亭 vs 大楼内部直梯</div>
            <p><strong>单臂路由</strong>就像财务部（10 楼）和研发部（20 楼）之间没有内部电梯，每次送文件都得下到街对面唯一一座收费亭（路由器的一根线），排队换证再上楼；<strong>三层交换机 VLANIF</strong> 就像大楼里自带的高速直达电梯总站——在楼内芯片里一秒直达，不堵门口那条马路！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🔍 二、零跳跃推演：数据包穿过 VLANIF 的 4 步换装秀</h2>
          <p>假设三层交换机 SW1 已配好 <code>Vlanif 10 = 192.168.10.254/24</code>（MAC 为 <code>MM-10</code>）和 <code>Vlanif 20 = 192.168.20.254/24</code>（MAC 为 <code>MM-20</code>）：</p>
          <p>
            <strong>第 1 步（PC1 发出）：</strong>PC1（<code>192.168.10.10</code>）对比掩码发现目标 <code>192.168.20.20</code> 不在本网段，于是先用 ARP 查到网关 <code>192.168.10.254</code> 的 MAC <code>MM-10</code>，发出包裹：<strong>外层 MAC：PC1 → MM-10</strong>，<strong>内层 IP：10.10 → 20.20</strong>。<br/>
            <strong>第 2 步（进 SW1 拆封）：</strong>帧从 <code>G0/0/1</code>（Access VLAN 10）进入 SW1，发现目的 MAC 就是自己的 <code>Vlanif 10</code>！SW1 立刻撕掉旧 MAC 信封和 VLAN 10 标签。<br/>
            <strong>第 3 步（查路由表选路）：</strong>SW1 看到内层目的 IP 是 <code>192.168.20.20</code>，一查路由表发现 <code>192.168.20.0/24</code> 就是自己直连的 <code>Vlanif 20</code>！<br/>
            <strong>第 4 步（换新信封送达）：</strong>SW1 查 ARP 找到 PC2 的 MAC，套上新外层信封（<strong>源 MAC：MM-20 → 目的 MAC：PC2</strong>），从 <code>G0/0/2</code>（Access VLAN 20）撕掉标签送到 PC2！整个过程<strong>内层 IP 一字未改，外层 MAC 彻底换新</strong>！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在三层交换机配 VLANIF 网关 + 顺手记住单臂路由 3 条关键命令</div>
          <pre class="cli-decode-code">[SW1] vlan batch 10 20
[SW1] interface Vlanif 10
[SW1-Vlanif10] ip address 192.168.10.254 255.255.255.0
[SW1] interface Vlanif 20
[SW1-Vlanif20] ip address 192.168.20.254 24
# 附：若用老式路由器做单臂路由（子接口必敲 arp broadcast enable）
[R1] interface GigabitEthernet 0/0/1.10
[R1-GigabitEthernet0/0/1.10] dot1q termination vid 10
[R1-GigabitEthernet0/0/1.10] ip address 192.168.10.254 24
[R1-GigabitEthernet0/0/1.10] arp broadcast enable</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>interface Vlanif 10</code> 创建并进入 VLAN 10 的虚拟三层网关口</span>
            <span class="cli-word-chip"><code>ip address ... 24</code> 给网关配 IP（掩码 <code>24</code> 和 <code>255.255.255.0</code> 等价）</span>
            <span class="cli-word-chip"><code>GE0/0/1.10</code> 在 1 号物理口上劈出的 10 号逻辑子接口</span>
            <span class="cli-word-chip"><code>dot1q termination vid 10</code> 识别并剥离 VLAN 10 的 802.1Q 标签</span>
            <span class="cli-word-chip"><code>arp broadcast enable</code> 允许子接口发 ARP 广播（漏敲必不通！）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>删掉某个网关虚接口，在系统视图敲 <code>undo interface Vlanif 10</code>；验证所有网关口是否双 Up，回 <code>&lt;SW1&gt;</code> 敲 <code>display ip interface brief</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我明明给 <code>Vlanif 10</code> 配了 IP，为什么 <code>display ip interface brief</code> 里它的状态还是 <code>Down</code>？</div>
            <div class="qa-a">因为虚拟接口不能凭空活着！<strong>SW1 上必须至少有一个物理网口属于 VLAN 10 且插好网线处于 Up 状态</strong>（或者有放行了 VLAN 10 的 Trunk 口 Up），<code>Vlanif 10</code> 才会自动变成 Up。如果只是新建了 VLAN 10 还没把任何电脑/干道口划进去，它就会一直趴着 Down。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：单臂路由子接口为什么必须多敲一句 <code>arp broadcast enable</code>？</div>
            <div class="qa-a">华为路由器子接口默认<strong>不转发 ARP 广播报文</strong>。如果漏敲这句，路由器想把包发给 PC2 却发不出 ARP 喊话查 PC2 的 MAC，结果就是死活 Ping 不通！这是 HCIA 实操考试最爱挖的坑之一。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：配好 VLANIF 以后财务和研发全通了，我想“只允许访问报销服务器、禁止访问财务工资库”怎么办？</div>
            <div class="qa-a">现在网关就在 SW1 手里，所有跨 VLAN 流量都得从它这儿过关卡！等到了<strong>第 4 章 4-1 课（ACL 访问控制列表）</strong>，我们就可以在闸口挂一份“黑白名单”，精准放行或拦截。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. VLAN 隔开后，跨 VLAN 通信必须经过<strong>三层网关</strong>，过程遵守「内层 IP 不变、外层 MAC 换新」。<br/>
          2. <strong>单臂路由</strong>省口但一根线成瓶颈（别忘 <code>arp broadcast enable</code>）；<strong>三层交换机 VLANIF</strong> 芯片内转是企业网首选。<br/>
          3. 排查 <code>Vlanif</code> 不通先看两件事：<strong>物理口有没有 Up</strong> + <strong>电脑默认网关填没填对</strong>。<br/>
          <em>👉 下节课（3-2）预告：网关都配好了，难道要给公司 300 台新电脑一台台手填 IP 和网关吗？来看 <strong>DHCP 与 DORA 自动领号四步曲</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-3-1-intervlan-routing",
      vizIntro: "点击步骤或「↻ 重播本步动画」，先对比单臂路由双向挤一根线的瓶颈，再看三层交换机如何用 VLANIF 10/20 在芯片内拆旧标签、查路由表、换新 MAC 信封，配合底部 X 光透视条一秒看穿「内层 IP 不变、外层 MAC 换新」！",
      labId: "lab-hcia-3-1-intervlan-routing",
      labIntro: "可交互 VLANIF 排错沙盘：现场已预置物理口 Down、Vlanif 10 未配、Vlanif 20 网段重叠与 PC1 网关留空。点击拓扑节点高亮配置卡，边改边看实时华为 CLI，还能一键体验经典坑并发起 Ping 实测！",
      quizzes: [
        {
          q: "财务部（VLAN 10）与研发部（VLAN 20）隔开后，企业园区网最推荐用哪种方案实现高速跨 VLAN 通信？",
          options: [
            "把两个部门的网口全部改回 VLAN 1",
            "在三层交换机上分别为 VLAN 10 和 VLAN 20 创建 VLANIF 三层虚接口作为网关，利用芯片硬件转发",
            "把两台电脑的网线直接剪开拧在一起",
            "给两台电脑都接在单臂路由的同一根百兆线上跑千兆业务"
          ],
          answer: 1,
          explain: "三层交换机的 VLANIF 虚接口在专用芯片内部完成三层查表和硬件线速转发，没有单臂路由“所有流量挤同一根物理线”的带宽瓶颈，是园区网主流方案。"
        },
        {
          q: "工程师用老式路由器做单臂路由，已经配置了 `GE0/0/1.10` 子接口、`dot1q termination vid 10` 和 IP 地址，交换机互联口也配好了 Trunk 并放行 VLAN 10，但 PC1 还是 Ping 不通网关和 PC2，最可能漏敲了哪条命令？",
          options: [
            "`port link-type access`",
            "`arp broadcast enable`",
            "`vlan batch 10`",
            "`undo shutdown`"
          ],
          answer: 1,
          explain: "华为路由器子接口默认关闭 ARP 广播功能，漏敲 `arp broadcast enable` 会导致设备无法通过 ARP 获取终端 MAC 地址，从而跨 VLAN 不通。"
        },
        {
          q: "在三层交换机 SW1 上敲完 `vlan 10` 和 `interface Vlanif 10` 并配置 `ip address 192.168.10.254 24` 后，用 `display ip interface brief` 看到 `Vlanif10` 物理状态为 Down，最常见原因是？",
          options: [
            "IP 地址最后一段不能写 254",
            "SW1 上目前没有任何处于 Up 状态的物理端口（或 Trunk 口）属于并放行 VLAN 10",
            "必须先把 Vlanif 10 的端口模式改为 access",
            "三层交换机最多只能创建一个 Vlanif 接口"
          ],
          answer: 1,
          explain: "VLANIF 是逻辑虚接口，必须至少有一个属于该 VLAN（或放行该 VLAN 的 Trunk）的物理端口处于 Up 状态，它才会自动 Up。"
        },
        {
          q: "PC1（VLAN 10，192.168.10.10）经三层交换机 VLANIF 转发访问 PC2（VLAN 20，192.168.20.20）时，数据包在离开 SW1 发往 PC2 前发生了什么变化？",
          options: [
            "源 IP 和目的 IP 都改成了交换机的 IP，MAC 地址不变",
            "内层源/目的 IP 地址保持不变，外层源/目的 MAC 地址被重新封装为 Vlanif 20 与 PC2 的 MAC",
            "源 IP 和目的 MAC 同时被删掉",
            "数据包直接带着 VLAN 10 标签原封不动发给 PC2"
          ],
          answer: 1,
          explain: "跨网段三层转发的黄金规律：内层 IP 锁定起点和终极终点全程不变，外层 MAC 信封每经过一次三层路由/网关就拆旧换新。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 3-2：DHCP 与 DORA 四步曲
     * ====================================================================== */
    {
      id: "hcia-3-2-dhcp-dora",
      order: 3.2,
      code: "3-2",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2A章 构建互联互通的 IP 网络",
      title: "几百台电脑怎么自动领 IP 不冲突？—— DHCP 与 DORA 四步曲",
      subtitle: "告别手工一台台填 IP 的噩梦：吃透广播喊话→报价→确认→盖章四步对话、租期续租与地址池排除网关避坑",
      oneGoal: "一句话目标：能按顺序说出 DORA 四步报文谁发、为什么 Request 用广播，会用华为命令配全球地址池并排除网关 IP。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一课（<code>3-1</code>）我们把公司各部门的 <code>Vlanif</code> 网关都配好了。但新问题来了：公司 300 个工位加上访客手机每天连进 Wi-Fi，<strong>总不能网管员抱着笔记本挨个工位手填 IP、子网掩码、网关和 DNS 吧？</strong>只要一个人填重号，两台电脑立刻 IP 冲突双双断网！</p>
        </div>

        <div class="story-block">
          <h2>🎫 一、DHCP 四步曲（DORA）：新电脑连网怎么领到合法门牌号？</h2>
          <p>
            救星就是 <strong><span class="term" data-term="dhcp">DHCP（动态主机配置协议）</span></strong>。在公司里，我们通常直接让三层交换机或路由器兼职当“自动发号管理员”。新电脑插上网线（此时它自己还没有 IP，源 IP 写 <code>0.0.0.0</code>）后，会严格按 <strong><span class="term" data-term="dora">DORA 四步曲</span></strong> 跟服务器完成对话：
          </p>
          <table class="compare-table">
            <thead>
              <tr><th>步骤</th><th>报文名字</th><th>谁发 → 发给谁（常用方式）</th><th>大白话台词</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① D</strong></td>
                <td><strong>DHCP Discover</strong>（发现）</td>
                <td>电脑 → <strong>广播</strong>（<code>255.255.255.255</code>）</td>
                <td>“我刚来啥也没有，哪位大哥是 DHCP 服务器？给我发个 IP！”</td>
              </tr>
              <tr>
                <td><strong>② O</strong></td>
                <td><strong>DHCP Offer</strong>（提供）</td>
                <td>服务器 → 电脑（报价候选 IP）</td>
                <td>“我这儿有空闲的 <code>192.168.10.253</code>，网关和 DNS 都在里面，你要吗？”</td>
              </tr>
              <tr>
                <td><strong>③ R</strong></td>
                <td><strong>DHCP Request</strong>（请求）</td>
                <td>电脑 → <strong>广播</strong>（关键考点！）</td>
                <td>“太好了，<strong>我决定选服务器 A 的 <code>.253</code>！</strong>顺便广播通知其他落选服务器把刚才留给我的号收回去吧！”</td>
              </tr>
              <tr>
                <td><strong>④ A</strong></td>
                <td><strong>DHCP Ack</strong>（确认）</td>
                <td>服务器 A → 电脑（盖章生效）</td>
                <td>“成交！<code>.253</code> 正式租给你 24 小时，快填好网卡上网吧！”</td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">🏪 生活类比：租房市场的“广播喊话选房法”</div>
            <p>如果同时有两家 DHCP 服务器 A 和 B 都给你报了价（都发了 Offer），你在第 3 步 <strong>Request 故意用大喇叭广播</strong>，就是为了“一声吆喝两件事”：既告诉 A 我选定你的房子了，又让落选的 B 听见后赶紧把预留房间退回池子，防止白白占着茅坑不拉屎！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>⏳ 二、零跳跃推演：IP 是“租”的不是“送”的！50% / 87.5% 续租机制</h2>
          <p>
            员工出差或访客离开后，如果 IP 永久归他，地址池很快就会被掏空。所以 DHCP 发出来的每个地址都有<strong>租期（Lease）</strong>（华为设备默认通常是 <strong>1 天 = 24 小时</strong>）：
          </p>
          <p>
            • <strong>租期过半（<code>50%</code>，即第 12 小时）—— T1 时刻：</strong>电脑偷偷向<strong>原服务器 A 发单播 Request</strong>：“哥，这号我还在用，能帮我续个期吗？”如果 A 回复 Ack，租期立刻重新从 0 开始计算！<br/>
            • <strong>租期还剩八分之一（<code>87.5%</code>，即第 21 小时）—— T2 时刻：</strong>如果第 12 小时服务器 A 没理它（可能宕机了），电脑就着急了，开始向<strong>全网广播 Request</strong>：“谁能帮我把这个号续上啊？”<br/>
            • <strong>到期（<code>100%</code>，第 24 小时）：</strong>依然没人应答，电脑必须乖乖释放这个 IP，重新从第 1 步 Discover 喊话领新号！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：华为 YunShan OS 配置 DHCP 全局地址池（并排除网关防冲突）</div>
          <pre class="cli-decode-code">[SW1] dhcp enable
[SW1] ip pool vlan10-pool
[SW1-ip-pool-vlan10-pool] network 192.168.10.0 mask 255.255.255.0
[SW1-ip-pool-vlan10-pool] gateway-list 192.168.10.254
[SW1-ip-pool-vlan10-pool] dns-list 114.114.114.114 8.8.8.8
[SW1-ip-pool-vlan10-pool] excluded-ip-address 192.168.10.250 192.168.10.254
[SW1-ip-pool-vlan10-pool] lease day 1 hour 0
[SW1] interface Vlanif 10
[SW1-Vlanif10] dhcp select global</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>dhcp enable</code> 全局开启 DHCP 服务开关（不敲必失效！）</span>
            <span class="cli-word-chip"><code>ip pool vlan10-pool</code> 创建名叫 vlan10-pool 的发号池</span>
            <span class="cli-word-chip"><code>network ... mask ...</code> 指定这个池子发哪个网段的号</span>
            <span class="cli-word-chip"><code>gateway-list</code> 随号附赠给电脑的默认网关</span>
            <span class="cli-word-chip"><code>excluded-ip-address</code> 拉黑排除段（如网关、打印机固定 IP）</span>
            <span class="cli-word-chip"><code>dhcp select global</code> 告诉 Vlanif 10 从全局地址池挑号发</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>排除错的地址敲 <code>undo excluded-ip-address ...</code>，想停用某个池子先取消接口绑定再 <code>undo ip pool vlan10-pool</code>。检查谁领了号：<code>display ip pool name vlan10-pool</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我配置了 <code>gateway-list 192.168.10.254</code>，万一忘了用 <code>excluded-ip-address</code> 排除网关会怎样？</div>
            <div class="qa-a">如果网关 IP 在其他设备上且没排除，DHCP 服务器可能会傻乎乎把 <code>.254</code> 也发给某台新电脑，瞬间引发<strong>全网最可怕的网关 IP 冲突</strong>！把服务器、打印机、网关等静态 IP 统一排除，是零事故运维铁律。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：华为交换机除了“全局地址池（<code>dhcp select global</code>）”，还有别的方式吗？</div>
            <div class="qa-a">还有更省事的“接口地址池（<code>dhcp select interface</code>）”，直接按该接口自己的网段往外发。但中大型企业更爱用<strong>全局地址池</strong>，因为好几个 VLAN 的池子能统一命名、集中排查管理。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：电脑领到 IP 之前连 IP 都没有，那它怎么保证不和别人撞号？</div>
            <div class="qa-a">聪明的 DHCP 客户端拿到 <code>Offer/Ack</code> 后，会顺手发一次“免费 ARP”问问全网：“有没有人已经在用这个 IP 啦？”如果没人吭声才安心启用，有人占用就会发 <code>DHCP Decline</code> 拒绝并重新申请！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>DHCP DORA 四步曲：</strong>Discover(广播) → Offer → Request(<strong>广播</strong>通知落选服务器) → Ack(盖章生效)。<br/>
          2. <strong>租期续租口诀：</strong><code>50%</code> T1 单播找原老板续租，<code>87.5%</code> T2 广播找全场帮忙，<code>100%</code> 到期重领。<br/>
          3. <strong>华为三步走：</strong><code>dhcp enable</code> → 建 <code>ip pool</code>（记得 <code>excluded-ip-address</code> 排除网关）→ 接口 <code>dhcp select global</code>。<br/>
          <em>👉 下节课（3-3）预告：IPv4 的 43 亿个地址已经发完了！来认识给地球上每粒沙子都能发一个门牌号的 <strong>128 位 IPv6 基础与缩写两铁律</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-3-2-dhcp-dora",
      vizIntro: "点击步骤或「↻ 重播本步动画」，围观新电脑双路广播 Discover、两家服务器报价 Offer、广播 Request 一石二鸟让落选者收回号码、Ack 盖章生效，以及 T1（50% / 12h）单播续租时间轴 X 光透视！",
      labId: "lab-hcia-3-2-dhcp-dora",
      labIntro: "可交互 DHCP 地址池与 DORA 仿真沙盘：点击节点高亮配置卡，修复总开关、网段、排除 .250~.254 与接口绑定，支持一键体验「忘排除网关 .254 撞车」经典坑，实测 DORA 领号与 T1 单播续租！",
      quizzes: [
        {
          q: "在 DHCP 的 DORA 四步曲中，为什么客户端在第 3 步发送 `DHCP Request` 时通常依然使用「广播」方式？",
          options: [
            "因为此时客户端网卡不支持单播发送",
            "为了同时告诉选中的那台服务器“我要你的号”，并通知其他落选的 DHCP 服务器收回预留地址",
            "为了让路由器把这条消息转发到全互联网",
            "因为 DHCP 协议里没有任何单播报文"
          ],
          answer: 1,
          explain: "多台 DHCP 服务器同时响应 Offer 时，客户端通过广播 Request 明确选中某一家，其他服务器收到后就会把之前预留的 IP 放回地址池复用。"
        },
        {
          q: "一台办公电脑通过 DHCP 领到了 IP，租期为 24 小时。在它一切正常在线的情况下，它首次向原 DHCP 服务器发起单播续租请求（T1）是在领号后的第几小时？",
          options: [
            "第 6 小时（25%）",
            "第 12 小时（50%）",
            "第 21 小时（87.5%）",
            "第 24 小时（100%）"
          ],
          answer: 1,
          explain: "DHCP 客户端在租期的 50%（T1，这里是 12 小时）向原服务器发起单播 Request 续租；若无回应，在 87.5%（T2，21 小时）改为广播 Request 续租。"
        },
        {
          q: "在华为设备上配置 DHCP 全局地址池时，以下哪条命令是让 `Vlanif 10` 真正开始从全局地址池分配 IP 的开关？",
          options: [
            "在 `Vlanif 10` 接口下配置 `dhcp select global`",
            "在 `Vlanif 10` 接口下配置 `port link-type access`",
            "在 `Vlanif 10` 接口下配置 `arp broadcast enable`",
            "只需要敲 `ip pool vlan10-pool`，不需要在接口绑定"
          ],
          answer: 0,
          explain: "必须同时满足：系统视图 `dhcp enable`、创建并配好全局 `ip pool`，以及在对应三层接口下执行 `dhcp select global`，缺一不可。"
        },
        {
          q: "为了避免把网络设备的固定地址误发给员工电脑导致 IP 冲突，配置 DHCP 地址池时最应该使用哪条命令？",
          options: [
            "`lease day 0`",
            "`excluded-ip-address 192.168.10.250 192.168.10.254`",
            "`undo network`",
            "`silent-interface`"
          ],
          answer: 1,
          explain: "`excluded-ip-address` 用于把网关、服务器、打印机等固定静态 IP 从自动分配池中剔除，防止发生 IP 地址冲突。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 3-3：IPv6 基础、缩写两铁律与接口初配
     * ====================================================================== */
    {
      id: "hcia-3-3-ipv6-intro",
      order: 3.3,
      code: "3-3",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 15 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2A章 构建互联互通的 IP 网络",
      title: "IPv4 用光了怎么办？—— 128 位 IPv6 基础、缩写两铁律与接口初配",
      subtitle: "5 分钟不再害怕超长冒号地址！用两条傻瓜缩写铁律化繁为简，亲手在华为设备上配通第一个 IPv6 接口",
      oneGoal: "一句话目标：记住 IPv6 是 128 位 8 组十六进制，熟练运用“去前导 0 + 唯一 ::”两条缩写铁律识别正误，并会敲华为 IPv6 基础配置。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>前面我们一直用 <code>192.168.x.x</code> 这种 32 位 <strong>IPv4</strong> 地址。它一共只能拼出约 <strong>43 亿个</strong>号码——光地球上的手机、电脑、摄像头、智能汽车加起来早就突破几百亿了，<strong>公网 IPv4 已经彻底分完！</strong>今天认识的 <strong><span class="term" data-term="ipv6">IPv6</span></strong> 就是为了彻底终结地址荒而生的终极方案。</p>
        </div>

        <div class="story-block">
          <h2>🌌 一、128 位 IPv6 长什么样？—— 8 组十六进制 + 冒号分隔</h2>
          <p>
            IPv4 是 <code>32 位</code>二进制（4 组十进制，点号隔开）；<strong>IPv6 直接升级到 <code>128 位</code>二进制</strong>（地址总量高达 <code>2^128</code>，约 3.4 × 10^38 个，夸张到给地球上每粒沙子分一个都绰绰有余！）。因为太长了，IPv6 借用了阶段 0（<code>0-2</code> 课）学的<strong>十六进制</strong>（<code>0~9, A~F</code>，不区分大小写），写成 <strong>8 组、每组 4 个十六进制字符、中间用冒号 <code>:</code> 隔开</strong>：
          </p>
          <p style="text-align:center; font-size:1.05em;"><code>2001:0DB8:0000:0000:0000:0000:0010:0001</code></p>
          <p>这么长敲起来肯定手抽筋，所以国际标准贴心制定了<strong>“IPv6 偷懒缩写两铁律”</strong>：</p>
          <div class="analogy-box">
            <div class="analogy-title">✂️ 缩写两铁律（背熟这两条，考试白送分！）</div>
            <p>
              <strong>铁律 ①：每组开头的 <code>0</code>（前导 0）可以全部删掉！</strong>但注意：中间或末尾的 0 <strong>绝不能删</strong>（<code>0010</code> 缩成 <code>10</code>，不能写成 <code>1</code>！）；如果整组 4 个全是 <code>0000</code>，至少留 <strong>1 个 <code>0</code></strong>。<br/>
              <strong>铁律 ②：连续的全 <code>0</code> 组可以打包压成一个双冒号 <code>::</code>，但整个地址里 <code>::</code> 最多只能出现 1 次！</strong>（如果允许出现 2 次，还原时谁知道两边各补几组 0？）
            </p>
          </div>
        </div>

        <div class="story-block">
          <h2>✍️ 二、零跳跃手把手推演：3 个例题一次看穿正误</h2>
          <table class="compare-table">
            <thead>
              <tr><th>完整 8 组原始地址</th><th>套用铁律 ①（去前导 0）</th><th>套用铁律 ②（唯一 ::）</th><th>是否合法 / 避坑点</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>2001:0DB8:0000:0000:0000:0000:0010:0001</code></td>
                <td><code>2001:DB8:0:0:0:0:10:1</code></td>
                <td><strong><code>2001:DB8::10:1</code></strong></td>
                <td>✅ 合法！<code>0010</code> 保留尾 0 变 <code>10</code></td>
              </tr>
              <tr>
                <td><code>FE80:0000:0000:0000:0000:0000:0000:0001</code></td>
                <td><code>FE80:0:0:0:0:0:0:1</code></td>
                <td><strong><code>FE80::1</code></strong></td>
                <td>✅ 合法！连续 7 组全 0 一次压光</td>
              </tr>
              <tr>
                <td><code>2001:0DB8:0000:0000:0001:0000:0000:0002</code></td>
                <td><code>2001:DB8:0:0:1:0:0:2</code></td>
                <td><code>2001:DB8::1:0:0:2</code><br/>（❌ 错例：<code>2001:DB8::1::2</code>）</td>
                <td>⚠️ <strong>绝不能出现两个 <code>::</code>！</strong>两段等长时通常压缩靠左那一段</td>
              </tr>
            </tbody>
          </table>
          <p>另外顺带认一个熟脸：<code>2001:DB8::/32</code> 是全球统一留给大家写教材和做实验的“文档测试地址”，就像电影里的 555 电话号码一样放心敲，不会撞到真实公网网站！</p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在华为 YunShan OS 路由器接口上配通第一个 IPv6 地址</div>
          <pre class="cli-decode-code">[R1] ipv6
[R1] interface GigabitEthernet 0/0/1
[R1-GigabitEthernet0/0/1] ipv6 enable
[R1-GigabitEthernet0/0/1] ipv6 address 2001:db8:10::1 64
[R1-GigabitEthernet0/0/1] quit
&lt;R1&gt; display ipv6 interface brief</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>[R1] ipv6</code> <strong>全局开启</strong> IPv6 转发总开关（新手最常漏！）</span>
            <span class="cli-word-chip"><code>ipv6 enable</code> 在当前接口打开 IPv6 功能（还会自动生成 FE80 地址）</span>
            <span class="cli-word-chip"><code>ipv6 address ... 64</code> 配置 IPv6 地址，<code>64</code> 为前缀长度（类似 /24）</span>
            <span class="cli-word-chip"><code>display ipv6 interface brief</code> 一眼查看所有接口 IPv6 地址与状态</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>想删掉配错的地址，在接口视图敲 <code>undo ipv6 address 2001:db8:10::1 64</code>！想测试连通性直接 <code>ping ipv6 2001:db8:10::2</code>。</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我已经在接口下敲了 <code>ipv6 enable</code>，为啥还报错说没开启 IPv6？</div>
            <div class="qa-a">华为设备实行“双开关”安全机制：必须先在<strong>系统视图 <code>[R1]</code></strong> 敲一遍 <code>ipv6</code> 打开全局总开关，再去具体接口敲 <code>ipv6 enable</code>！少敲全局开关直接白忙活。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：IPv6 还有没有子网掩码 <code>255.255.255.0</code> 这种写法？</div>
            <div class="qa-a"><strong>彻底告别了！</strong>IPv6 全部改用更清爽的“<strong>前缀长度</strong>”，比如 <code>/64</code>（前 64 位是网络前缀、后 64 位是接口 ID，相当于 IPv4 的 <code>/24</code> 常用子网）。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：IPv6 里为什么一敲 <code>ipv6 enable</code>，设备自己会多出一个 <code>FE80::...</code> 开头的地址？</div>
            <div class="qa-a">那是 IPv6 自带的<strong>链路本地地址（Link-Local）</strong>，就像只在“本办公室内部”好使的工牌号，用来在局域网里自动发现邻居！它的更多神通会在 <strong>HCIP-Core 第 8 章</strong>细讲。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>IPv6 = 128 位</strong> = 8 组 4 位十六进制数（冒号分隔），彻底告别 IPv4 地址枯竭。<br/>
          2. <strong>缩写两铁律：</strong>① 每组<strong>只去前导 0</strong>（全 0 留一个 0）；② 最长连续全 0 组压成 <code>::</code>，<strong>全地址只能用 1 次</strong>！<br/>
          3. <strong>华为三步走：</strong>全局 <code>ipv6</code> → 接口 <code>ipv6 enable</code> → <code>ipv6 address ... 64</code>。<br/>
          <em>👉 下节课（3-4）预告：网段和地址都会配了，路由器面对十几个网段是怎么翻“指路账本”选路的？来看 <strong>最长掩码匹配、优先级与静态/缺省路由</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-3-3-ipv6-intro",
      vizIntro: "点击步骤或「↻ 重播本步动画」，直观看懂 IPv4 到 128 位 IPv6 的扩容、8 组十六进制拆分、去前导 0（保留尾 0！）、折叠唯一 ::，以及双 :: 歧义被路由器抖动拒收的全过程！",
      labId: "lab-hcia-3-3-ipv6-intro",
      labIntro: "可交互 IPv6 缩写体检与华为双开关沙盘：点选合法缩写、开启 `[R1]` 全局 `ipv6` 与 `GE0/0/1` 双开关并配 `/64` 地址，实时生成华为 CLI，支持一键体验「漏敲全局 ipv6」并发起 `ping ipv6` 实测！",
      quizzes: [
        {
          q: "关于 IPv6 地址的长度与表示方法，以下说法正确的是？",
          options: [
            "64 位二进制，分为 4 组十进制，用点号分隔",
            "128 位二进制，分为 8 组十六进制，用冒号分隔",
            "128 位二进制，分为 16 组十进制，用横杠分隔",
            "48 位二进制，分为 6 组十六进制，用冒号分隔"
          ],
          answer: 1,
          explain: "IPv6 长度为 128 位，写成 8 组、每组 16 位（4 个十六进制字符），中间用冒号分隔。48 位是 MAC 地址，32 位是 IPv4 地址。"
        },
        {
          q: "把完整地址 `2001:0DB8:0000:0000:0001:0000:0000:0020` 按规范进行缩写，下列哪一项是**合法**的？",
          options: [
            "`2001:DB8::1::20`",
            "`2001:DB8::1:0:0:2`",
            "`2001:DB8::1:0:0:20`",
            "`2001:DB8:0:0:1::2`"
          ],
          answer: 2,
          explain: "只能用一次 `::`（排除 A）；每组只能去掉前导 0，末尾的 `0020` 必须保留为 `20` 不能删成 `2`（排除 B 和 D），因此 C 完全正确。"
        },
        {
          q: "以下哪个 IPv6 地址缩写违反了 RFC 标准（不合法）？",
          options: [
            "`FE80::1`",
            "`2001:DB8:0:0:1:0:0:1`",
            "`2001::100::1`",
            "`::1`"
          ],
          answer: 2,
          explain: "`2001::100::1` 中出现了两次 `::`，还原时无法确定左右各包含多少组全 0，因此绝对非法！`::1` 是合法的 IPv6 本地环回地址。"
        },
        {
          q: "在华为设备上第一次为接口 `GE0/0/1` 配置 IPv6 地址时，除了在接口下输入 `ipv6 enable` 和 `ipv6 address ... 64`，还必须提前在系统视图执行哪条命令？",
          options: [
            "`dhcp enable`",
            "`ipv6`",
            "`vlan batch 64`",
            "`arp broadcast enable`"
          ],
          answer: 1,
          explain: "华为设备必须先在系统视图 `[R1]` 输入 `ipv6` 打开全局总开关，才能在具体接口上启用和配置 IPv6 地址。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 3-4：路由表、最长匹配、优先级、静态路由与缺省路由
     * ====================================================================== */
    {
      id: "hcia-3-4-routing-table-static",
      order: 3.4,
      code: "3-4",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 17 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2B章 IP 路由原理与 OSPF 动态路由入门",
      title: "路由器脑子里的指路账本 —— 最长匹配、优先级、静态路由与缺省路由",
      subtitle: "一次看懂路由器查表的黄金裁判顺序：先比掩码谁更精细，同掩码再比来源可信度，并学会修好单向断网与缺省出口",
      oneGoal: "一句话目标：能看懂 `display ip routing-table` 关键字段，背熟“最长匹配 > 优先级”，会配双向静态路由和 `0.0.0.0/0` 缺省路由。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>前面我们给局域网电脑、三层网关甚至 IPv6 接口都配好了地址。可一旦公司有总部和分部两台以上路由器，<strong>R1 收到一个去往 <code>10.1.1.5</code> 的包裹，它脑子里到底靠什么决定从左边口发还是右边口发？如果同时有好几条路都能到，听谁的？</strong></p>
        </div>

        <div class="story-block">
          <h2>📒 一、看懂路由表（Routing Table）的 5 个核心栏目</h2>
          <p>每台路由器都有一本指路账本——<strong><span class="term" data-term="routing-table">路由表</span></strong>（敲 <code>display ip routing-table</code> 查看，控制面选好最优后还会同步成硬件高速表 <strong><span class="term" data-term="rib-fib">RIB / FIB</span></strong>）：</p>
          <table class="compare-table">
            <thead>
              <tr><th>Destination/Mask（去哪）</th><th>Proto（谁教的）</th><th>Pre（可信度）</th><th>Cost（开销）</th><th>NextHop（下一跳）</th><th>Interface（出口）</th></tr>
            </thead>
            <tbody>
              <tr><td><code>10.1.1.0/24</code></td><td><code>OSPF</code></td><td><code>10</code></td><td><code>2</code></td><td><code>12.1.1.2</code></td><td><code>GE0/0/1</code></td></tr>
              <tr><td><code>10.1.0.0/16</code></td><td><code>Static</code></td><td><code>60</code></td><td><code>0</code></td><td><code>13.1.1.2</code></td><td><code>GE0/0/2</code></td></tr>
              <tr><td><code>0.0.0.0/0</code></td><td><code>Static</code></td><td><code>60</code></td><td><code>0</code></td><td><code>202.100.1.1</code></td><td><code>GE0/0/0</code></td></tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">⚖️ 路由器选路两大黄金铁律（顺序绝不能反！）</div>
            <p>
              <strong>铁律 ①（绝对老大）：<span class="term" data-term="longest-match">最长掩码匹配</span>！</strong><br/>
              只要目的 IP 同时命中好几条表项，<strong>先比掩码谁更长（更精确）</strong>！上面表里收到目的 IP <code>10.1.1.5</code> 时，虽然 <code>/16</code>、<code>/24</code>、<code>/0</code> 全都能匹配，但 <strong><code>/24</code> 最精细，立刻直接胜出走 <code>GE0/0/1</code></strong>，根本不先看 Pre 和 Cost！<br/>
              <strong>铁律 ②（平手再比）：<span class="term" data-term="route-preference">路由优先级（Pre）</span>，数值越小越厉害！</strong><br/>
              只有两条路由的<strong>网段和掩码完全一模一样</strong>（比如都是 <code>10.1.1.0/24</code>），才比来源可信度：华为默认 <strong>直连 <code>Direct (0)</code> &lt; <code>OSPF 内部 (10)</code> &lt; 静态 <code>Static (60)</code> &lt; <code>RIP (100)</code></strong>！
            </p>
          </div>
        </div>

        <div class="story-block">
          <h2>🧭 二、零跳跃推演：静态路由“有去无回”头号坑 &amp; 缺省路由兜底</h2>
          <p>
            <strong><span class="term" data-term="static-route">静态路由</span></strong>就是网管员手工写死路牌。新手 80% 踩过的坑叫<strong>「单向静态路由」</strong>：
          </p>
          <p>
            假设 <code>PC1 (192.168.1.10)</code> — <code>R1</code> — <code>R2</code> — <code>PC2 (192.168.2.20)</code>：<br/>
            • 你只在 <strong>R1</strong> 上配了“去 <code>192.168.2.0/24</code> 找 R2”。PC1 发出的 Ping 包顺利到了 PC2！<br/>
            • 但 Ping 是要回信的！<strong>R2 收到 PC2 回给 <code>192.168.1.10</code> 的包，翻遍路由表没找到去 <code>192.168.1.0/24</code> 的路，当场丢弃！</strong><br/>
            • <strong>铁律：通信永远是双向的，静态路由必须“去程 + 回程”成对配置！</strong>
          </p>
          <p>
            而面对互联网上几百万个未知网段，总不能一条条手写静态路由吧？用一条 <strong><span class="term" data-term="default-route">缺省路由（<code>0.0.0.0/0</code>）</span></strong> 就能完美兜底：掩码长度是 <code>0</code>（全场最短），凡是路由表里更精确的表项全都没匹配上，统统丢给运营商出口！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：配置双向静态路由与缺省路由出口</div>
          <pre class="cli-decode-code"># R1 去程静态路由（去 PC2 网段找 R2 的互联口 12.1.1.2）
[R1] ip route-static 192.168.2.0 255.255.255.0 12.1.1.2
# R2 回程静态路由（回 PC1 网段找 R1 的互联口 12.1.1.1）
[R2] ip route-static 192.168.1.0 24 12.1.1.1
# R2 外网兜底缺省路由（未知流量全丢给运营商网关 202.100.1.1）
[R2] ip route-static 0.0.0.0 0.0.0.0 202.100.1.1</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>ip route-static</code> 声明手工写一条 IPv4 静态路由</span>
            <span class="cli-word-chip"><code>192.168.2.0 24</code> 目标网络号和掩码（也支持写 <code>255.255.255.0</code>）</span>
            <span class="cli-word-chip"><code>12.1.1.2</code> 下一跳 IP（对面路由器朝向你的那个口！）</span>
            <span class="cli-word-chip"><code>0.0.0.0 0.0.0.0</code> 缺省路由（可简写成 <code>0.0.0.0 0</code>）</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>原样在前面加 <code>undo</code>：<code>undo ip route-static 192.168.2.0 24 12.1.1.2</code>。写完必敲 <code>display ip routing-table</code> 验证是否出现在账本里！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我刚配了一条静态路由（Pre=60），它和 OSPF（Pre=10）目的地都是 <code>10.1.1.0/24</code>，为啥路由表里只看到 OSPF 看不到静态？</div>
            <div class="qa-a">因为掩码完全相同（都是 <code>/24</code>），进入铁律 ② 比优先级：<strong><code>OSPF (10) &lt; Static (60)</code></strong>，OSPF 更优所以进了主路由表，静态路由先当“备胎”躲在后台——万一 OSPF 哪天挂了，静态备胎就会立刻顶上！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果静态路由写的是 <code>10.1.1.0/24</code>，而 OSPF 学到的是 <code>10.1.0.0/16</code>，去往 <code>10.1.1.5</code> 走哪条？</div>
            <div class="qa-a"><strong>走静态路由！</strong>别被 OSPF 的 Pre=10 骗了！路由器永远<strong>先执行铁律 ①「最长掩码匹配」</strong>——<code>/24</code> 比 <code>/16</code> 精确，根本轮不到比 Pre！</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：为什么我的静态路由敲上去了，但在 <code>display ip routing-table</code> 里却根本找不到？</div>
            <div class="qa-a">99% 是因为<strong>下一跳 IP 不可达</strong>（比如对方网口还是 Down、网线没插、或你把下一跳写成了自己家的 IP）！下一跳不通的路由不会被放进有效路由表。</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. 查表铁律：<strong>先比最长掩码匹配</strong>，掩码长度一模一样才比<strong>优先级 Pre（越小越优：Direct 0 &lt; OSPF 10 &lt; Static 60）</strong>。<br/>
          2. <strong>静态路由必须双向成对配</strong>（有去无回必丢包），外网出口用 <strong><code>0.0.0.0/0</code> 缺省路由</strong>兜底。<br/>
          3. 写静态路由前先确认<strong>下一跳 IP 是对方直连接口且能 Ping 通</strong>。<br/>
          <em>👉 下节课（3-5）预告：分公司一多，手工写静态路由会改到怀疑人生！来看让路由器自动建群算最快路的 <strong>OSPF 单区域、DR 非抢占与静默口</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-3-4-routing-table-static",
      vizIntro: "点击步骤或「↻ 重播本步动画」，亲眼看着目的 IP 10.1.1.5 逐行扫描路由表按「最长掩码匹配」秒选 /24、同掩码比 Pre(10<60)、8.8.8.8 走 0.0.0.0/0 兜底，以及单向路由回包在 R2 丢弃抖动的动画！",
      labId: "lab-hcia-3-4-routing-table-static",
      labIntro: "可交互双向静态路由排错沙盘：现场已预置单向路由故障！点击 R1/R2 节点高亮配置卡，补齐 R2 回程路由与缺省出口 0.0.0.0/0，支持一键体验「下一跳错填自己」，分别实测内网双向与外网 8.8.8.8！",
      quizzes: [
        {
          q: "某路由器路由表中同时存在两条表项：`10.1.0.0/16`（OSPF，Pre=10）和 `10.1.1.0/24`（Static，Pre=60）。现在收到一个目的 IP 为 `10.1.1.8` 的数据包，路由器会选择哪条？",
          options: [
            "选择 `10.1.0.0/16`，因为 OSPF 优先级 10 小于静态 60",
            "选择 `10.1.1.0/24`，因为路由器先执行最长掩码匹配（/24 比 /16 更精确）",
            "两条路由各分一半流量负载分担",
            "直接丢弃，因为协议来源冲突"
          ],
          answer: 1,
          explain: "路由选路第一铁律是「最长掩码匹配」：只有掩码长度完全一致时才比较优先级（Pre）。`/24` 比 `/16` 精确，因此直接选中静态路由。"
        },
        {
          q: "在华为设备默认情况下，关于同一条目的网段（掩码相同）的不同路由来源优先级（Pre），从最优先到最不优先排序正确的是？",
          options: [
            "Static(60) > OSPF(10) > Direct(0)",
            "Direct(0) > OSPF(10) > Static(60)",
            "OSPF(10) > Direct(0) > Static(60)",
            "Direct(0) > Static(60) > OSPF(10)"
          ],
          answer: 1,
          explain: "优先级数值越小越优先：直连路由 `Direct = 0` 最可靠，其次是 `OSPF 内部 = 10`，然后是静态路由 `Static = 60`。"
        },
        {
          q: "拓扑为 `PC1(192.168.1.10) — R1 — R2 — PC2(192.168.2.20)`。网管在 R1 上配了去 `192.168.2.0/24` 下一跳指 R2 的静态路由，但 PC1 还是 Ping 不通 PC2，最可能的原因是？",
          options: [
            "静态路由不能用于 192.168 开头的私网地址",
            "R2 上缺少回到 `192.168.1.0/24` 网段的回程路由，导致回包被丢弃",
            "R1 上必须同时开启 `dhcp enable`",
            "静态路由只支持单播 UDP，不支持 Ping"
          ],
          answer: 1,
          explain: "通信永远是双向的！只配去程路由会导致“去得了回不来”，必须在 R2 上补齐指向 R1 的回程路由。"
        },
        {
          q: "在企业出口路由器 R2 上配置一条把所有未知外网流量发往运营商网关 `202.100.1.1` 的缺省路由，正确的命令是？",
          options: [
            "`ip route-static 255.255.255.255 32 202.100.1.1`",
            "`ip route-static 0.0.0.0 0.0.0.0 202.100.1.1`",
            "`ip route-static 192.168.0.0 16 202.100.1.1`",
            "`ipv6 route-static :: 0 202.100.1.1`"
          ],
          answer: 1,
          explain: "IPv4 缺省路由（默认路由）的目的网段与掩码全为 0，即 `0.0.0.0 0.0.0.0`（或简写 `0.0.0.0 0`），掩码长度最短作为最后兜底。"
        }
      ],
      bossChallenge: null
    },

    /* ======================================================================
     * 3-5：OSPF 单区域、DR 非抢占与静默口
     * ====================================================================== */
    {
      id: "hcia-3-5-ospf-single-area",
      order: 3.5,
      code: "3-5",
      stage: "HCIA",
      badgeClass: "badge-hcia",
      duration: "约 18 分钟",
      sourceRef: "HCIA-Datacom V2.0 · 第2B章 IP 路由原理与 OSPF 动态路由入门",
      title: "路由器怎么自动建群算最快路？—— OSPF 单区域、DR 非抢占与静默口",
      subtitle: "告别断一根网线就半夜爬起来改静态路由：吃透 OSPF 三步曲、选班长非抢占铁律与静默接口避坑",
      oneGoal: "一句话目标：讲清 OSPF「Hello → LSDB → SPF」三步曲，掌握 DR 优先级 0 弃权且非抢占，以及静默接口只配在接服务器/电脑口的原则。",
      learnHtml: `
        <div class="recap-box">
          <strong>🔁 上节回忆 &amp; 今天解决什么问题？</strong>
          <p>上一课（<code>3-4</code>）我们学会了手工抄写的 <strong><span class="term" data-term="static-route">静态路由</span></strong>。在两三台路由器的小网里很好用，但如果公司扩到 30 个分支还有备用专线，<strong>一旦主网线被挖断，静态路由还是死脑筋往断路上撞！</strong>今天请出企业内网最核心的“自动导航群”——<strong><span class="term" data-term="ospf">OSPF</span></strong>！</p>
        </div>

        <div class="story-block">
          <h2>🤝 一、OSPF 自动导航三步曲：对暗号 → 拼地图 → 算最快路</h2>
          <p>
            <strong><span class="term" data-term="ospf">OSPF（开放式最短路径优先）</span></strong>是全球企业园区网用得最广的<strong><span class="term" data-term="dynamic-route">动态路由</span></strong>协议。路由器跑 OSPF 全程只干 3 件事：
          </p>
          <p>
            <strong>① 发 <span class="term" data-term="hello">Hello 报文</span> 对暗号，建 <span class="term" data-term="neighbor">邻居</span>：</strong>每隔 10 秒顺着网线喊一嗓子“我是 R1，我在 <code>Area 0</code>！”对面核对区域号等暗号一致，就互加好友建立邻居（<code>2-Way</code> → 同步完地图变成 <strong><code>Full</code></strong>）。<br/>
            <strong>② 互传 <span class="term" data-term="lsa">LSA（路况小纸条）</span>，拼出统一 <span class="term" data-term="lsdb">LSDB（全网活地图）</span>：</strong>每台路由器只写自己家门口直连网段和开销（Cost），大家群里共享所有小纸条，最终每人手上都有一张<strong>一模一样的全网完整活地图</strong>！<br/>
            <strong>③ 跑 <span class="term" data-term="spf">SPF 算法</span>，把最优路写进路由表：</strong>大家各自以自己为起点，算出带宽最快、无环路的最优路径写进 <strong><span class="term" data-term="routing-table">路由表</span></strong>。主线突然断开？当事路由器立刻群发新 LSA，全网秒级重算切走备用线！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🧩 生活类比：微信群拼图法秒记四个缩写</div>
            <p><strong>Hello</strong> = 进群报到打招呼；<strong>LSA</strong> = 每人拍一张自家门口的拼图碎片发群里；<strong>LSDB</strong> = 大家把碎片拼成的整座城市地图；<strong>SPF</strong> = 看着同一张地图，每人用高德导航算出从自家出发最快的那条路！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>⚠️ 二、实战必踩的两大高频坑：DR 非抢占 &amp; 静默口免打扰</h2>
          <p>
            <strong>大坑 ①：广播网选班长 <span class="term" data-term="dr-bdr">DR / BDR</span> —— 老班长不退位，新班长绝不硬抢！</strong><br/>
            一台交换机上如果插了 5 台 OSPF 路由器，两两互传纸条会乱成一锅粥，于是大家会选 1 个<strong>正班长 DR</strong> 和 1 个<strong>副班长 BDR</strong> 统一汇总。选举看接口 <strong>DR 优先级（0~255，默认 1，越大越厉害；设为 <code>0</code> 代表弃权永不当班长！）</strong>。若全员都设成 <code>0</code>，没人当班长就彻底卡死。<br/>
            <strong>最核心铁律——「非抢占性」：</strong>只要老班长 DR 还活着，哪怕你给新上线的核心路由器 R4 改了最高优先级 <code>255</code>，<strong>老班长也绝不自动让位！</strong>必须在维护窗口执行 <code>reset ospf process</code> 重启进程重新选举！
          </p>
          <p>
            <strong>大坑 ②：接服务器/电脑的口要开 <span class="term" data-term="silent-interface">静默接口（Silent-Interface）</span>！</strong><br/>
            路由器把财务服务器网段（<code>10.0.4.0/24</code>）宣告进 OSPF 后，默认每 10 秒都会往服务器口乱发 Hello，既浪费又怕有人伪装路由器骗走全网地图！开启 <code>silent-interface</code> 后，<strong>该口立刻闭嘴不再收发 Hello，但照常把这个网段写进 LSA 告诉全网</strong>。切记：<strong>绝对不能把连接其他路由器的主干口误设成静默口</strong>，否则邻居当场断交！
          </p>
        </div>

        <div class="cli-decode-card">
          <div class="cli-decode-title">⌨️ 逐词翻译：在华为 YunShan OS 开启单区域 OSPF、调 DR 优先级与静默口</div>
          <pre class="cli-decode-code">[R4] ospf 1 router-id 4.4.4.4
[R4-ospf-1] silent-interface GigabitEthernet 0/0/2
[R4-ospf-1] area 0
[R4-ospf-1-area-0.0.0.0] network 10.0.4.0 0.0.0.255
[R4-ospf-1-area-0.0.0.0] network 12.1.1.0 0.0.0.255
[R4] interface GigabitEthernet 0/0/1
[R4-GigabitEthernet0/0/1] ospf dr-priority 255
# 维护窗口重新触发 DR 选举（在用户视图执行，需输入 Y 确认）
&lt;R4&gt; reset ospf process</pre>
          <div class="cli-word-list">
            <span class="cli-word-chip"><code>ospf 1 router-id 4.4.4.4</code> 启动进程 1 并指定唯一身份证号</span>
            <span class="cli-word-chip"><code>silent-interface GE0/0/2</code> 把接服务器的口设静默（闭嘴但照常宣告）</span>
            <span class="cli-word-chip"><code>area 0</code> 进入骨干区域 0（单区域推荐都写 0）</span>
            <span class="cli-word-chip"><code>network ... 0.0.0.255</code> 宣告网段（反掩码概念将在 <strong>4-1 ACL</strong> 课细拆）</span>
            <span class="cli-word-chip"><code>ospf dr-priority 255</code> 把本口竞选 DR 的优先级调到最高</span>
          </div>
          <p style="margin: 8px 0 0; font-size: 12.5px; color: #cbd5e1;">💡 <strong>敲错了怎么反悔？</strong>取消静默敲 <code>undo silent-interface GE0/0/2</code>；查邻居有没有变成 <code>Full</code> 敲 <code>display ospf peer brief</code>！</p>
        </div>

        <div class="qa-box">
          <h3>❓ 小白灵魂发问 Q&amp;A</h3>
          <div class="qa-item">
            <div class="qa-q">Q1：我刚把 R4 的 <code>ospf dr-priority</code> 改成 <code>255</code>，为啥 <code>display ospf peer</code> 里 DR 还是老旧的 R1？</div>
            <div class="qa-a">这就是经典的<strong>非抢占机制</strong>！只要现役班长 R1 还在线，就不会自动让位。想让 R4 正式上任，需要在维护时间窗口重置相关路由器的 OSPF 进程（<code>reset ospf process</code>）触发重新选举。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q2：如果把接财务服务器的口配成了 <code>silent-interface</code>，别的部门还能访问财务服务器吗？</div>
            <div class="qa-a"><strong>完全能访问！</strong>静默口只是“停止收发 OSPF Hello 报文”，并不会阻断业务数据，也不会取消这个直连网段的通告。</div>
          </div>
          <div class="qa-item">
            <div class="qa-q">Q3：宣告网段后面的 <code>0.0.0.255</code> 是什么鬼？怎么跟子网掩码 <code>255.255.255.0</code> 正好反过来？</div>
            <div class="qa-a">你太敏锐了！它叫<strong>通配符掩码（反掩码）</strong>，规则就是“<code>0</code> 表示必须严格匹配，<code>1</code> 表示随便”。这里你先记住 <code>/24</code> 对应 <code>0.0.0.255</code>，我们在下一章 <strong>4-1 课（ACL 访问控制列表）</strong>里会用 8 盏灯把它彻底拆透！</div>
          </div>
        </div>

        <div class="key-takeaway">
          <strong>🎯 本课带走 3 句话：</strong><br/>
          1. <strong>OSPF 三步曲：</strong>发 <strong>Hello</strong> 建邻居 → 互传 <strong>LSA</strong> 拼出一致 <strong>LSDB</strong> 地图 → 跑 <strong>SPF</strong> 算最优路，断线秒级自愈。<br/>
          2. <strong>DR/BDR 选举：</strong>优先级 <code>0~255</code>（<code>0</code> 代表弃权不当班长），且<strong>非抢占</strong>，改大后需重启 OSPF 进程才生效。<br/>
          3. <strong>静默口原则：</strong>接服务器/电脑的口开 <code>silent-interface</code>，<strong>接路由器的互联口千万别静默</strong>！<br/>
          <em>👉 下章（WP-03 · 第 4 章 4-1）预告：全网已经四通八达了，怎么防止访客随便偷看财务服务器？来看给公司大门装保安黑白名单的 <strong>ACL 与通配符掩码</strong>！</em>
        </div>
      `,
      vizId: "viz-hcia-3-5-ospf-single-area",
      vizIntro: "点击步骤或「↻ 重播本步动画」，观看 R1/R2/R3 三角链路互发 Hello、泛洪 LSA 碎片、LSDB 100% 一致进入 Full、SPF 算出主路 Cost=2，以及主线被挖断时秒切备用线自愈动画与开销 X 光透视！",
      labId: "lab-hcia-3-5-ospf-single-area",
      labIntro: "可交互 OSPF DR 非抢占与静默口沙盘：把 R4 优先级调到 255 亲眼见证 DR 不变（非抢占），点 `reset ospf process` 重启重选，只静默财务服务器口，并可一键体验「全员 Pri=0 卡死 2-Way」经典坑！",
      quizzes: [
        {
          q: "关于 OSPF 动态路由“自动认路”的工作顺序，以下哪一项描述正确？",
          options: [
            "先运行 SPF 算路由表 → 再发 Hello 找邻居 → 最后同步 LSA",
            "先发 Hello 报文对暗号建立邻居 → 互传 LSA 拼出全网一致的 LSDB 地图 → 各自运行 SPF 算法算出最优路写入路由表",
            "每台路由器只需把自己的路由表直接发给邻居即可，无需 LSDB",
            "只需配置好 DR 优先级，不需要宣告任何网段"
          ],
          answer: 1,
          explain: "OSPF 的标准三步曲是：Hello 建邻居 → 泛洪 LSA 拼成统一 LSDB 活地图 → 各自跑 SPF 最短路径算法并写入路由表。"
        },
        {
          q: "老路由器 R1 已当选当前广播网的 DR（优先级 100）。管理员随后将新接入的核心路由器 R4 的 `ospf dr-priority` 改为 `255`，结果发现 DR 依然是 R1，原因是？",
          options: [
            "DR 优先级数值越小越优先，应该改成 0",
            "OSPF 的 DR/BDR 选举具有非抢占性，只要现役 DR 在线就不自动退位，需在维护窗口重启 OSPF 进程重选",
            "同一网段最多只能有一台路由器运行 OSPF",
            "R4 必须先把互联口设为 silent-interface 才能竞选 DR"
          ],
          answer: 1,
          explain: "为了避免网络频繁震荡，DR/BDR 选举是非抢占的。优先级 `0` 代表弃权不参选；修改优先级后必须等原 DR 故障或执行 `reset ospf process` 重新选举。"
        },
        {
          q: "核心路由器 R4 的 `GE0/0/1` 连接其他 OSPF 路由器，`GE0/0/2` 直接连接财务服务器（10.0.4.0/24）。关于 `silent-interface` 的正确配置是？",
          options: [
            "把 `GE0/0/1` 和 `GE0/0/2` 都设为静默接口",
            "只把连其他路由器的 `GE0/0/1` 设为静默接口",
            "只把连财务服务器的 `GE0/0/2` 设为静默接口，抑制发 Hello 的同时仍把 `10.0.4.0/24` 宣告给全网",
            "开启静默接口会导致所有部门都无法访问财务服务器"
          ],
          answer: 2,
          explain: "接终端/服务器的业务口（GE0/0/2）开启静默接口可以防骚扰和防伪造邻居，且不影响网段通告和业务流量；若误配在互联口（GE0/0/1），邻居会当场断开。"
        },
        {
          q: "如果在同一个广播型以太网里，管理员误把**所有** OSPF 路由器的互联接口 `ospf dr-priority` 都设成了 `0`，会导致什么后果？",
          options: [
            "所有路由器都会轮流当 1 分钟 DR",
            "所有路由器都放弃竞选 DR/BDR，导致无法选出班长，OSPF 邻居无法正常同步到 Full",
            "OSPF 会自动改成静态路由模式继续转发",
            "没有任何影响，因为 Router ID 最大的会自动顶上"
          ],
          answer: 1,
          explain: "DR 优先级设为 `0` 表示“绝不参选 DR/BDR”。若全员都设为 `0`，网络中无法选出 DR/BDR，普通路由器（DRother）之间只会停留在 `2-Way`，无法完成 LSDB 同步。"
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
