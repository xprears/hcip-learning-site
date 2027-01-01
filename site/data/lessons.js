window.DATACOM_LESSONS = [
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
