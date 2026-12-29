/* 数通小白成长营 — HCIP-Datacom Core V1.0 Batch B (BGP 核心与 EVPN、路由策略与流量控制) */
(function () {
  "use strict";

  var GLOSSARY = [
    {
      key: "as-number",
      term: "AS 自治系统号",
      aliases: ["AS", "ASN", "自治系统"],
      full: "Autonomous System Number（自治系统编号）",
      stage: "HCIP-Core",
      oneLiner: "由同一个机构（如电信、联通、大型云厂商或跨国集团）统一管理的一整片网络疆域编号；互联网正是靠无数个 AS 之间通过 BGP 互相通告路由连成一张全球大网。",
      analogy: "就像物流世界里的「公司品牌代号」——顺丰是一家 AS、邮政是一家 AS、京东物流是一家 AS；每个 AS 内部自己管规矩（OSPF/IS-IS），跨 AS 合作签协议全靠 BGP。"
    },
    {
      key: "ebgp-ibgp",
      term: "EBGP 与 IBGP 邻居",
      aliases: ["EBGP", "IBGP", "BGP邻居", "水平分割"],
      full: "External BGP / Internal BGP（外部 BGP / 内部 BGP）",
      stage: "HCIP-Core",
      oneLiner: "不同 AS 号之间建立的 BGP 关系叫 EBGP（默认跳数限制 TTL=1，传路由时会把自己的 AS 号盖章写进 AS_Path 防环）；同一个 AS 内部建立的关系叫 IBGP（靠“IBGP 水平分割”防环：从某台 IBGP 邻居学来的路由，绝不再转告给另一台 IBGP 邻居）。",
      analogy: "EBGP 像两个国家的外交官互通国书（每次出境都要盖国戳防绕回本国）；IBGP 像同一部门里的同事传八卦——为防传来传去兜圈子，规矩规定“从同事那儿听来的消息，不准再原样转给另一个同事”。"
    },
    {
      key: "bgp-attr",
      term: "BGP 路径属性",
      aliases: ["PrefVal", "Local_Pref", "AS_Path", "MED", "Origin"],
      full: "BGP Path Attributes（PrefVal / Local_Pref / AS_Path / Origin / MED）",
      stage: "HCIP-Core",
      oneLiner: "BGP 收到多条去往同一目的地的路由时，不靠盲目数跳数，而是按固定顺序比拼一串“身价标签”：先比本机 PrefVal（越大越优），再比 AS 内 Local_Pref（越大越优），接着比本地起源、AS_Path 长度（越短越优）、Origin、MED（越小越优）等。",
      analogy: "就像公司挑快递承运商的评分表：先看老板私人偏爱（PrefVal，仅自己有效），再看全公司统一协议价（Local_Pref，公司内部共享），再看要经过几家中转站（AS_Path，越短越好），最后看对方给出的优惠报价（MED，越低越划算）。"
    },
    {
      key: "bgp-rr",
      term: "路由反射器（RR）",
      aliases: ["RR", "Route Reflector", "Originator_ID", "Cluster_List"],
      full: "BGP Route Reflector（路由反射器）",
      stage: "HCIP-Core",
      oneLiner: "专门破解 IBGP 水平分割导致的“全互联连线爆炸（n×(n-1)/2）”难题：选出 1 台核心路由器当传声筒（RR），允许它打破水平分割规则把客户学来的路由反射给其他客户，并靠 Originator_ID 与 Cluster_List 两个隐藏印章防环。",
      analogy: "50 个同事如果两两私聊通知消息，要建 1225 个微信群！改选 1 位大秘书（RR）建群后，大家只跟大秘书连线（只需 49 条），有任何新消息大秘书统一转发全员，每条消息还盖个“最初发言人+经手群号”印章防止死循环转发。"
    },
    {
      key: "mp-bgp-evpn",
      term: "MP-BGP 与 BGP EVPN",
      aliases: ["MP-BGP", "EVPN", "BGP EVPN", "VXLAN"],
      full: "Multiprotocol BGP & Ethernet VPN（多协议 BGP 与以太网虚拟专网）",
      stage: "HCIP-Core",
      oneLiner: "MP-BGP 是 BGP 的“多才多艺升级版”，不止能传 IPv4 路由，还能承载 IPv6、VPNv4 标签路由以及云数据中心里用来传递虚拟机 MAC/主机路由的 EVPN，让现代云网彻底告别二层泛洪广播风暴。",
      analogy: "老版 BGP 像只运普通包裹的货车；MP-BGP 则是模块化集装箱列车，换个车厢（地址族 Address-Family）就能顺畅拉 IPv6、企业专线（VPNv4）甚至虚拟机身份证清单（EVPN MAC 路由）。"
    },
    {
      key: "ip-prefix",
      term: "IP-Prefix 地址前缀列表",
      aliases: ["IP-Prefix", "ip-prefix", "前缀列表"],
      full: "IP Prefix List（IP 地址前缀列表）",
      stage: "HCIP-Core",
      oneLiner: "专门用来「精准挑选路由条目」的高级筛子：和普通 ACL 不同，它不仅能卡死网段前缀本身，还能用 `greater-equal` 和 `less-equal` 精准限定子网掩码长度范围（比如只抓 /24，绝不误伤 /16 或 /32）。",
      analogy: "普通 ACL 像只看收件人是不是“北京朝阳区”的大筛子，大箱子小信封全筛进来；IP-Prefix 则是带游标卡尺的智能分拣机，能精确下令“只挑北京朝阳区、且箱子尺寸恰好 24 号（/24）的包裹”。"
    },
    {
      key: "route-policy",
      term: "Route-Policy 路由策略",
      aliases: ["Route-Policy", "route-policy", "路由策略"],
      full: "Route-Policy（路由策略过滤与属性修改工具）",
      stage: "HCIP-Core",
      oneLiner: "按节点序号从小到大执行的「路由手术刀」：每条节点包含 `if-match`（抓哪些路由）、`permit/deny`（放行或扔掉）以及 `apply`（顺手修改 Cost、Tag、Local_Pref 等属性）；末尾默认隐藏一条「拒绝所有未命中路由」。",
      analogy: "就像流水线上的质检修改工位——先按清单挑出目标包裹（if-match），合格的盖章贴新标签或改运费优先级（apply），最后没写明放行的杂物一律默认退回（隐式 deny）。"
    },
    {
      key: "import-loop",
      term: "双点双向路由引入防环",
      aliases: ["路由引入", "import-route", "双向引入", "次优路径"],
      full: "Bidirectional Route Redistribution Loop Prevention（双点双向重分发防环）",
      stage: "HCIP-Core",
      oneLiner: "当两台边界路由器同时在两种协议（如 OSPF 与 IS-IS）之间互相执行 `import-route` 时，A 导给 B 的路由可能再被另一台边界路由器反导回 A，导致路由震荡、次优绕远甚至死循环；实战必用「Tag 标记 + Route-Policy 过滤」与「优先级 Preference 调整」双保险防环。",
      analogy: "就像两个互相抄作业的班长——张班长抄了李班长写的小抄，转身又交给另一个李班长，结果两边互相来回抄出了满屏错题死循环；只要在抄来的题旁边盖个红章（Tag），下次看到自家盖章的题直接跳过绝不倒灌！"
    },
    {
      key: "pbr",
      term: "PBR 策略路由",
      aliases: ["PBR", "策略路由", "policy-based-route"],
      full: "Policy-Based Routing（基于策略的路由）",
      stage: "HCIP-Core",
      oneLiner: "跳出“传统路由表只看目的 IP”的死规矩，允许管理员按「源 IP（哪个部门发来的）、协议、端口号甚至包大小」强行指定下一跳或出接口——优先级高于普通路由表！",
      analogy: "普通路由表像只看终点的火车时刻表（去上海一律走京沪线）；PBR 则像给领导和VIP开的“绿色特批调度单”——虽然目的地都是外网，但研发部（源 IP）强行改走电信高速专线，访客区走便宜宽带。"
    },
    {
      key: "mqc",
      term: "MQC 模块化流控",
      aliases: ["MQC", "traffic policy", "流分类", "流行为"],
      full: "Modular QoS Command-Line Interface（模块化 QoS 命令行）",
      stage: "HCIP-Core",
      oneLiner: "华为新一代路由交换平台推荐的“积木式策略引擎”，拆成三步搭积木：① `traffic classifier`（识别哪类流量）→ ② `traffic behavior`（限速/重定向下一跳/丢弃等动作）→ ③ `traffic policy`（把前两块拼在一起挂到接口上生效）。",
      analogy: "就像拼乐高自动分拣机：先装摄像头认出什么货（流分类），再装机械臂决定往哪扔或限速放行（流行为），最后把摄像头和机械臂装进同一条流水线开关上（流策略），以后改动作不用重拆摄像头！"
    }
  ];

  var LESSONS = [
    {
      id: "hcip-bgp",
      order: 13,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 22 分钟",
      sourceRef: "HCIP-Datacom-Core Technology V1.0 · 第4章 BGP 核心知识与 EVPN 基础（分值 17%）",
      title: "全球互联网的外交官 —— BGP 选路黄金法则、路由反射器 RR 与 EVPN 入门",
      subtitle: "HCIP Core 分值第一大章！看懂运营商和大厂怎么靠十余条属性精准指挥百万级路由，用 RR 消灭连线爆炸",
      oneGoal: "一句话目标：掌握 EBGP/IBGP 的防环差异、背熟华为 BGP 前 6 条高频选路优先级，并能用路由反射器 RR 破解 IBGP 全互联难题。",
      learnHtml: `
        <div class="story-block">
          <h2>🌍 一、为什么 OSPF 管不了整个互联网？AS 与 BGP 的 TCP 专车</h2>
          <p>
            前面我们学过 <span class="term" data-term="ospf">OSPF</span> 和 <span class="term" data-term="isis">IS-IS</span>，它们在一家公司内部算路又快又准。但想象一下要把电信、联通、阿里云和全球上万家运营商连起来——如果大家都跑 OSPF，全网任何一根网线闪断都会惊动全球几十万台路由器重算地图，而且各家运营商也不愿把内部拓扑机密摊开给竞争对手看！
          </p>
          <p>
            所以互联网把每家独立机构划成一个 <span class="term" data-term="as-number">AS 自治系统</span>（比如电信 4134、联通 4837、企业私有 <code>64512–65534</code>），在 AS 之间请出外交官 <span class="term" data-term="bgp">BGP 边界网关协议</span>！BGP 不靠组播乱喊，而是直接坐着可靠的 <strong>TCP 179 端口专车</strong>点对点建邻居——这意味着两台 BGP 路由器<strong>甚至不用物理直连</strong>，只要 IP 能互通（跨多跳 EBGP 记得配 <code>ebgp-max-hop</code>，IBGP 常用环回口 Loopback 建邻更稳），就能隔空握手传路由！
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>对比维度</th>
                <th><span class="term" data-term="ebgp-ibgp">EBGP（跨 AS 外交）</span></th>
                <th><span class="term" data-term="ebgp-ibgp">IBGP（AS 内部传话）</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>邻居 AS 号</td>
                <td>不同 AS（如 AS 65001 ↔ AS 65002）</td>
                <td>相同 AS（如 AS 65001 ↔ AS 65001）</td>
              </tr>
              <tr>
                <td>防环绝招</td>
                <td>出 AS 时把本 AS 号盖章写进 <code>AS_Path</code>；收到含自己 AS 号的路由立刻拒收！</td>
                <td><strong>IBGP 水平分割：</strong>从 IBGP 邻居学来的路由，<strong>绝不再转给另一台 IBGP 邻居</strong></td>
              </tr>
              <tr>
                <td>下一跳 (Next_Hop)</td>
                <td>默认改成自己的出接口 IP</td>
                <td>发给 IBGP 时<strong>默认不改 Next_Hop</strong>（常需敲 <code>next-hop-local</code> 防不可达黑洞！）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🏆 二、三条路都能到同一个网站？BGP 选路黄金法则（华为必考顺序）</h2>
          <p>
            当企业同时买了电信和联通两条专线，两家运营商都会把 <code>8.8.8.0/24</code> 告给你。BGP 选路不比谁网线更短，而是拿着一串 <span class="term" data-term="bgp-attr">BGP 路径属性</span> 从上到下逐项打分 PK，<strong>哪一项先分出胜负就立刻拍板！</strong>
          </p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>优先级</th>
                <th>属性名称（华为口径）</th>
                <th>谁更大 / 更小更优？</th>
                <th>传播范围与大白话用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1</strong></td>
                <td><code>PrefVal</code>（协议首选值）</td>
                <td><strong>越大越优</strong>（默认 0）</td>
                <td>华为私有！<strong>只在本机生效，绝不传给邻居</strong>（本机出口微调神器）</td>
              </tr>
              <tr>
                <td><strong>2</strong></td>
                <td><code>Local_Pref</code>（本地优先级）</td>
                <td><strong>越大越优</strong>（默认 100）</td>
                <td><strong>只在本 AS 内部传，不传出 EBGP</strong>；指挥全公司员工“出门优先走哪家专线”</td>
              </tr>
              <tr>
                <td><strong>3</strong></td>
                <td>本地起源路由</td>
                <td>手工聚合 &gt; 自动聚合 &gt; network &gt; import</td>
                <td>自己亲自产生的路由优先于从别人那儿听来的</td>
              </tr>
              <tr>
                <td><strong>4</strong></td>
                <td><code>AS_Path</code>（自治系统路径）</td>
                <td><strong>越短越优</strong>（少经几个 AS）</td>
                <td>公认必遵！跨 AS 必带；也常通过故意重复贴自己 AS 号（Prepend）劝退流量</td>
              </tr>
              <tr>
                <td><strong>5</strong></td>
                <td><code>Origin</code>（起源类型）</td>
                <td><code>i</code> (IGP) &gt; <code>e</code> (EGP) &gt; <code>?</code> (Incomplete)</td>
                <td><code>network</code> 宣告的（<code>i</code>）比 <code>import-route</code> 引进的（<code>?</code>）更靠谱</td>
              </tr>
              <tr>
                <td><strong>6</strong></td>
                <td><code>MED</code>（多出口鉴别器）</td>
                <td><strong>越小越优</strong>（默认 0）</td>
                <td>传给相邻 AS 的“报价单”，影响<strong>对面运营商怎么把回程流量送进我家</strong></td>
              </tr>
            </tbody>
          </table>
          <div class="analogy-box">
            <div class="analogy-title">💡 口诀秒记：华为 BGP 选路前 6 步（“偏本手路起中”）</div>
            <p><strong>1. PrefVal（我说了算，越大越好）→ 2. Local_Pref（全公司选出口，越大越好）→ 3. 本地起源 → 4. AS_Path（少转几手，越短越好）→ 5. Origin（i &gt; e &gt; ?）→ 6. MED（给邻国的报价，越小越好）！</strong>注意：所有属性都必须先满足 <code>Next_Hop</code> 可达，且默认 BGP 只选 1 条最优路写进路由表（除非配负载分担）。</p>
          </div>
        </div>

        <div class="story-block">
          <h2>📡 三、路由反射器（RR）：终结 IBGP 全互联“连线爆炸”</h2>
          <p>
            还记得刚才那条铁律吗？因为 <strong>IBGP 水平分割</strong>规定“从 IBGP 邻居学来的路由绝不转给其他 IBGP 邻居”，假设你公司 AS 65001 里有 <code>R1 - R2 - R3</code> 三台串起来的路由器，R1 告诉 R2 的外网路由，R2 死活不会告诉 R3！传统解法是让所有路由器两两手拉手建邻居（Full-Mesh 全互联）——可如果有 <strong>50 台路由器</strong>，两两连线高达 <code>50 × 49 ÷ 2 = 1225</code> 对，运维直接崩溃！
          </p>
          <p>
            于是 <span class="term" data-term="bgp-rr">路由反射器（RR）</span> 闪亮登场！选出 1 台核心路由器担任 RR“传声筒群主”，其他路由器作为它的客户机（Client）。只需一条命令 <code>peer x.x.x.x reflect-client</code>，全网瞬间从 <code>n×(n-1)/2</code> 条缩减为 <strong><code>n - 1</code> 条连线</strong>！而且 RR 反射时会悄悄贴上 <code>Originator_ID</code>（最初发布者是谁）和 <code>Cluster_List</code>（经过了哪些 RR 群号）两个印章，万一路由转一圈又回到自己手里，立刻一眼识破丢弃防环！
          </p>
        </div>

        <div class="story-block">
          <h2>☁️ 四、MP-BGP 与 BGP EVPN：现代云数据中心的幕后总控</h2>
          <p>
            今天去大厂或云数据中心面试，几乎必问 <span class="term" data-term="mp-bgp-evpn">MP-BGP 与 BGP EVPN</span>！早年 BGP 只能传递 IPv4 单播路由，而 MP-BGP（多协议扩展）给它装上了万能挂车：不仅能同时跑 IPv6、MPLS VPN（VPNv4），还能通过 <strong>EVPN 控制平面</strong>在 VXLAN 虚拟网络里优雅地传递“哪台虚拟机 MAC 在哪台服务器下面”——彻底取代传统靠广播泛洪盲猜的旧时代！
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>BGP 跑在 <code>TCP 179</code> 上做跨 AS 外交；出向选路先比 <strong>PrefVal / Local_Pref（越大越优）</strong>、回向诱导常用 <strong>MED（越小越优）</strong>，核心 <code>Next_Hop</code> 不可达先补 <code>next-hop-local</code>；内部节点太多必上 <span class="term" data-term="bgp-rr">路由反射器 RR</span>！
          </div>
        </div>
      `,
      vizId: "viz-bgp-path-rr",
      vizIntro: "切换 5 步动态图解：亲眼看懂 AS 65001 与 AS 65002 的 EBGP/IBGP 邻居差异、Local_Pref 与 MED 怎么改写选路，以及路由反射器 RR 怎么把 15 对全互联骤降为 5 条连线！",
      labId: "lab-bgp-policy-rr",
      labIntro: "接手一家双专线企业出口！调高电信方向 Local_Pref、开启路由反射器 RR 救活内部路由黑洞，再用 MED / AS_Path 引导回程流量，最后一键核验 BGP 选路结果。",
      quizzes: [
        {
          q: "1. 某企业网在 AS 65001 内同时接入电信（R1）与联通（R2）两条专线，两台出口路由器都收到了去往目标云 `203.0.113.0/24` 的 BGP 路由。管理员希望**全公司所有员工**访问该云网段时统一优先走电信 R1，最标准应该修改哪个 BGP 属性？",
          options: [
            "在 R1 上把 `PrefVal` 改大（仅对 R1 本机生效，无法通知公司内其他路由器）",
            "在 R1 入方向把 `Local_Pref` 改到 `200`（高于默认 `100`，会在整个 AS 65001 内部传递）",
            "把电信的 `MED` 改成 `500`",
            "在 R1 上删除 `AS_Path`"
          ],
          answer: 1,
          explain: "`PrefVal` 是华为本地属性，不会传给任何 BGP 邻居；要让整个 AS 65001 内部所有路由器一致选择电信 R1 出去，最标准的是调高 `Local_Pref`（越大越优，且会在 AS 内部 IBGP 间传递）。"
        },
        {
          q: "2. 在 AS 65001 中，`R1` 从外部 EBGP 邻居学到了路由并传给了内部 `R2`，`R2` 路由表里能看到这条 BGP 路由，却标记为**不优（无 `>` 符号）且没装进 IP 路由表**。最常见的新手踩坑原因是？",
          options: [
            "BGP 默认只走 UDP 53 端口",
            "`R1` 向 IBGP 邻居 `R2` 传递 EBGP 路由时默认不修改 `Next_Hop`，导致 `R2` 觉得下一跳不可达，需要在 `R1` 上配 `peer next-hop-local`",
            "`R2` 没有开启 `STP` 生成树",
            "BGP 邻居之间必须物理直连一根光纤"
          ],
          answer: 1,
          explain: "BGP 传递规则铁律：EBGP 学来的路由转发给 IBGP 邻居时默认保留原 EBGP 对端的 IP 作为 `Next_Hop`。若内部 IGP 没学到那段互联公网地址，下一跳不可达导致路由失效！配 `next-hop-local` 即可秒解。"
        },
        {
          q: "3. 如果一个大型园区网 AS 内部有 20 台 BGP 路由器，为绕开 IBGP 水平分割规则，传统全互联（Full-Mesh）方案需要手工维护多少对 IBGP 邻居关系？",
          options: [
            "20 对",
            "19 对",
            "190 对（`20 × 19 ÷ 2`）",
            "400 对"
          ],
          answer: 2,
          explain: "全互联公式是 `n × (n - 1) / 2`，20 台设备就是 `20 × 19 / 2 = 190` 对，配置与内存开销极大；引入路由反射器（RR）后可骤降为 19 对！"
        },
        {
          q: "4. 路由反射器（RR）在打破 IBGP 水平分割规则转发路由时，主要依赖哪两个可选非过渡属性来防止路由在多个反射器之间无限循环？",
          options: [
            "`PrefVal` 和 `MED`",
            "`Originator_ID` 和 `Cluster_List`",
            "`Hello` 和 `DR`",
            "`VLAN Tag` 和 `MAC`"
          ],
          answer: 1,
          explain: "RR 反射路由时会携带 `Originator_ID`（记录路由在本 AS 内的最初源头 Router ID）和 `Cluster_List`（记录经过的反射簇 ID 列表），路由器一旦在里面看到自己立刻丢弃防环。"
        }
      ],
      bossChallenge: null
    },
    {
      id: "hcip-route-control",
      order: 14,
      stage: "HCIP-Core",
      badgeClass: "badge-hcip-core",
      duration: "约 18 分钟",
      sourceRef: "HCIP-Datacom-Core Technology V1.0 · 第5章 路由策略与流量转发路径控制（分值 10%）",
      title: "我想让流量走哪条路就走哪条路 —— IP-Prefix、Route-Policy 防环与 PBR/MQC 流控",
      subtitle: "告别“能通就行”的野路子：用精准筛子抓路由、杜绝双点双向引入死循环，按部门把流量掰上 VIP 专线",
      oneGoal: "一句话目标：分清 IP-Prefix 比 ACL 强在哪、掌握双点双向引入用 Tag+Preference 防环的套路，并区分路由策略与 PBR 策略路由。",
      learnHtml: `
        <div class="story-block">
          <h2>🎯 一、抓路由为什么老手不用 ACL？IP-Prefix 地址前缀列表的绝招</h2>
          <p>
            当你想在路由器上“只放行 <code>10.1.0.0/16</code> 下面那些长度刚好是 <code>/24</code> 的部门小网段，绝不放行 <code>/16</code> 大汇总或 <code>/32</code> 主机路由”时，普通 <span class="term" data-term="acl">ACL</span> 会瞬间抓瞎——因为 ACL 只看前几位 IP 数字，<strong>根本管不了子网掩码的长度！</strong>
          </p>
          <p>
            所以控制路由条目时，HCIP 工程师一律掏出精密游标卡尺——<span class="term" data-term="ip-prefix">IP-Prefix 地址前缀列表</span>！只需一行命令：
          </p>
          <p><code>ip ip-prefix DEPT-24 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24</code></p>
          <p>大白话翻译就是：“前 16 位必须长成 <code>10.1</code>，而且子网掩码长度<strong>必须卡在 24 到 24 之间</strong>！”既精准又不会误杀任何一条路由。</p>
          <table class="compare-table">
            <thead>
              <tr>
                <th>对比项</th>
                <th>传统 ACL（用于抓路由时）</th>
                <th><span class="term" data-term="ip-prefix">IP-Prefix 地址前缀列表</span></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>能否检查掩码长度？</td>
                <td>❌ 不能（<code>10.1.1.0/24</code> 与 <code>/32</code> 分不清）</td>
                <td>✅ 精准支持 <code>greater-equal</code> ～ <code>less-equal</code> 范围</td>
              </tr>
              <tr>
                <td>最擅长干嘛？</td>
                <td>过滤真实<strong>业务数据包</strong>（如拦访客 445 端口）</td>
                <td>精准匹配并筛选<strong>路由表条目</strong></td>
              </tr>
              <tr>
                <td>末尾默认规则</td>
                <td>默认放行或视调用模块而定</td>
                <td>末尾隐藏 <code>deny 0.0.0.0/0 less-equal 32</code>（没写 permit 就全拦！）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="story-block">
          <h2>🔄 二、双点双向引入为什么会炸网？Route-Policy + Tag 防环手术</h2>
          <p>
            大型企业合并后经常一边跑着 <span class="term" data-term="ospf">OSPF</span>、一边跑着 <span class="term" data-term="isis">IS-IS</span>。为了冗余备份，工程师往往在 <strong>R2 和 R3 两台边界路由器</strong>上同时把 OSPF 引入 IS-IS、又把 IS-IS 引入 OSPF（这就是著名的 <span class="term" data-term="import-loop">双点双向路由引入</span>）。
          </p>
          <p>
            可怕的事情发生了：R2 把 OSPF 路由倒给 IS-IS 后，IS-IS 内部一传传到了 R3；R3 根本不知道这条路由本来就是自家 OSPF 出去的，反手又把它当“外部新鲜货”倒回了 OSPF！<strong>更糟的是，在华为默认优先级里，OSPF 外部路由（<code>150</code>）比 IS-IS（<code>15</code>）要“低”得多</strong>——于是另一台路由器宁可绕一大圈走次优路甚至当场形成死循环！
          </p>
          <div class="analogy-box">
            <div class="analogy-title">🏷️ 双保险手术刀：Route-Policy 打标（Tag）+ 改优先级（Preference）</div>
            <p><strong>防环招式 1（拒绝回灌）：</strong>R2 把 OSPF 路由引进 IS-IS 时，用 <span class="term" data-term="route-policy">Route-Policy</span> 盖上红章 <code>apply tag 100</code>；R3 在把 IS-IS 导回 OSPF 之前检查 <code>if-match tag 100</code>，看到自家红章当场 <code>deny</code> 拦下！<br/><strong>防环招式 2（纠偏次优）：</strong>同时按需调整外部路由 <code>preference ase</code> 优先级数值（数字越小越优先），防止路由器放着近在眼前的直路不走、偏去绕远路！</p>
          </div>
        </div>

        <div class="story-block">
          <h2>🛣️ 三、传统路由看“去哪儿”，PBR 策略路由看“是谁发来的”</h2>
          <p>
            前面讲的所有工具（OSPF、BGP、IP-Prefix、Route-Policy）本质上都在操纵路由器脑子里的 <span class="term" data-term="routing-table">路由表</span>——也就是说，它们只决定“<strong>去某个目的地该走哪条路</strong>”，没办法让同去百度的两个人走不同的线！
          </p>
          <p>
            这时候就要祭出更高优先级的绝活——<span class="term" data-term="pbr">PBR 策略路由</span>！它直接拦在转发前面，按照<strong>源 IP、端口号或协议</strong>强行掰弯流量方向：比如“<strong>研发部（<code>10.10.10.0/24</code>）去外网强行改走电信高速专线，访客区（<code>10.20.20.0/24</code>）去外网改走便宜普通宽带</strong>”！
          </p>
        </div>

        <div class="story-block">
          <h2>🧱 四、MQC 模块化搭积木：现代华为设备最优雅的流控写法</h2>
          <p>
            在华为 YunShan OS 和新一代企业路由器里，配置 PBR 重定向、限速或安全策略都统一推荐用 <span class="term" data-term="mqc">MQC 模块化流控</span> 三步搭积木：
          </p>
          <p>
            1. <strong>流分类（<code>traffic classifier</code>）：</strong>先定义“抓谁”（比如绑定匹配研发部网段的 ACL）。<br/>
            2. <strong>流行为（<code>traffic behavior</code>）：</strong>再定义“干嘛”（比如 <code>redirect ip-nexthop 202.100.1.1</code> 重定向到电信专线下一跳，或限速 <code>car</code>）。<br/>
            3. <strong>流策略（<code>traffic policy</code>）：</strong>把分类和行为配对绑定，最后挂到内网入口的 <code>inbound</code> 入方向生效！
          </p>
          <div class="key-takeaway">
            <strong>🎯 本课一句话记住：</strong>抓<strong>路由条目</strong>用能卡掩码长度的 <span class="term" data-term="ip-prefix">IP-Prefix</span>；双点双向引入防环必上 <span class="term" data-term="route-policy">Route-Policy</span>「<strong>打 Tag 拒回灌 + 调 Preference 纠次优</strong>」；想按部门/源 IP 强行指定专线出口，用优先级高于路由表的 <span class="term" data-term="pbr">PBR</span> / <span class="term" data-term="mqc">MQC</span>！
          </div>
        </div>
      `,
      vizId: "viz-route-policy-loop",
      vizIntro: "点击 4 步动态图解：先看 IP-Prefix 怎么秒杀传统 ACL 的掩码短板，再亲眼目睹双点双向引入翻车回灌现场，最后看 Tag+Preference 怎么止环、PBR 怎么把研发流量掰上电信专线！",
      labId: "lab-prefix-pbr-control",
      labIntro: "化身园区网架构师解决 3 个经典实战题：用 IP-Prefix 精准抓 /24、堵死 OSPF⇄IS-IS 双点双向回灌环路，再配好 MQC/PBR 让研发和访客各走各的出口专线！",
      quizzes: [
        {
          q: "1. 管理员想精确匹配 `10.1.0.0/16` 网段下所有子网掩码长度**刚好为 `/24`** 的子网路由，绝不能把 `10.1.0.0/16` 本身或 `/32` 主机路由也放进来。最精准的配置是？",
          options: [
            "`acl 2000` 配 `rule permit source 10.1.0.0 0.0.255.255`",
            "`ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24`",
            "`ip ip-prefix P1 index 10 permit 10.1.0.0 16`",
            "`ip ip-prefix P1 index 10 permit 0.0.0.0 0 less-equal 32`"
          ],
          answer: 1,
          explain: "ACL 无法检查子网掩码长度；`ip-prefix` 加上 `greater-equal 24 less-equal 24` 才能严格把掩码长度锁死为刚好 `/24`，既排除 `/16` 汇总也排除 `/32` 主机路由。"
        },
        {
          q: "2. 在两台边界路由器 R2 和 R3 上同时配置了 `OSPF` 与 `IS-IS` 的双向 `import-route` 后，全网出现了路由次优和震荡回灌。最标准的工程防环组合方案是？",
          options: [
            "直接拔掉 R3 的所有网线",
            "在 `Route-Policy` 中引入时打上 `Tag` 标记，在另一侧反方向引入时拒绝匹配该 `Tag` 的路由，并配合调整协议优先级 `preference`",
            "把所有设备的 `MTU` 改成 `500`",
            "把 `IS-IS` 接口全部改成 `silent-interface`"
          ],
          answer: 1,
          explain: "双点双向引入最经典的防环杀手锏就是「打 Tag 过滤（防止 A→B→A 回灌）」+「调整优先级 Preference（消除默认 OSPF 外部 150 > IS-IS 15 导致的次优绕行）」。"
        },
        {
          q: "3. 某路由器同时存在一条指向普通宽带网关的默认路由表项，以及一条挂在内网入接口上的 `PBR / MQC` 策略路由（规定研发部 `10.10.10.0/24` 强制重定向至电信专线下一跳）。当研发部员工访问百度时，路由器会怎么转发？",
          options: [
            "完全忽略 PBR，只查普通路由表走普通宽带",
            "PBR 优先级高于普通路由表！研发部流量会被强行重定向走电信高速专线",
            "把数据包复制两份同时发往两条线",
            "直接丢弃研发部数据包"
          ],
          answer: 1,
          explain: "策略路由（PBR / MQC 重定向）的转发优先级高于普通 IP 路由表，因此只要命中了流分类条件，流量就会优先按策略指定的下一跳走电信专线（若专线故障还可配置逃生回退查路由表）。"
        },
        {
          q: "4. 在华为设备上使用 `MQC` 模块化流控实现策略路由重定向时，正确的三个组件组装顺序是？",
          options: [
            "`traffic policy` → `traffic behavior` → `traffic classifier`",
            "先建流分类 `traffic classifier`（抓谁）和流行为 `traffic behavior`（干嘛），再用流策略 `traffic policy` 绑定后挂到接口",
            "只要写一条 `ip route-static` 就叫 MQC",
            "`rsa local-key-pair` → `aaa` → `stelnet`"
          ],
          answer: 1,
          explain: "MQC 遵循标准三步积木结构：先用 `traffic classifier` 匹配目标流量，再用 `traffic behavior` 定义动作（如重定向下一跳/限速），最后用 `traffic policy` 把分类和行为绑定并应用在接口上。"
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
