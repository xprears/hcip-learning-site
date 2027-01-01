# WORKPLAN — 数通小白成长营「零基础保姆级微课」全站细拆总蓝图

> **单一事实来源**：本文档用于把 **HCIA-Datacom V2.0 → HCIP-Datacom Core V1.0 → HCIP-Datacom Advanced R&S V1.0** 全部课程按「纯零基础、零跳跃、一课只啃一个点」的标准拆细并分批交给**不同对话**完成。
>
> **目标体量**：4 阶段 · 30 个大纲模块 · **71 节保姆级微课**（阶段 0 启蒙 4 课 + HCIA 23 课 + HCIP-Core 29 课 + HCIP-Adv 15 课）。每节微课标配 **1 个专属动态图解 + 1 个专属零惩罚互动实验 + 4 道情景随堂测验**。

---

## 一、进度总看板（每完成一个工作包，在此打勾 `[x]` 并 commit）

| 工作包 | 状态 | 阶段 | 新增微课数 | 新建数据 / 交互文件 | 替换 / 退役的旧课与旧文件 | 建议对话数 |
| --- | :---: | --- | :---: | --- | --- | :---: |
| **WP-00** | ✅ | 架构 + 阶段 0（`0-1~0-4`）+ HCIA 第 1 章（`1-1~1-4`） | **8** | `lessons-zero.js`、`interactive/zero.js`、`lessons-hcia-p0.js`、`interactive/hcia-p0.js` | 已退役 `lessons.js` 中的 `hcia-net-basics` | 已完成（样板） |
| **WP-01** | ✅ | HCIA 第 3 章（以太交换全套 · **顺带前移解决课序倒挂**） | **4** | `lessons-hcia-w1.js`、`interactive/hcia-w1.js` | 替换 `hcia-switching`（保留 `hcia-ip-interconnect` 给 WP-02） | 1 对话 |
| **WP-02** | ✅ | HCIA 第 2A/2B 章（VLAN 间路由、DHCP、IPv6、路由表与 OSPF） | **5** | `lessons-hcia-w2.js`、`interactive/hcia-w2.js` | 退役 `lessons-hcia-p1.js`、`interactive/hcia-p1.js`；移除 `lessons.js` 中 `hcia-ospf-intro` | 1 对话 |
| **WP-03** | ✅ | HCIA 第 4/5/6 章（ACL、NAT、AAA、SSH/STelnet、WLAN） | **6** | `lessons-hcia-w3.js`、`interactive/hcia-w3.js` | 退役 `lessons-hcia-p2.js`、`interactive/hcia-p2.js` | 1 对话 |
| **WP-04** | ✅ | HCIA 第 7/8 章（网管自动化、Paramiko、园区三层、Spine-Leaf） | **4** | `lessons-hcia-w4.js`、`interactive/hcia-w4.js` | 退役 `lessons-hcia-p3.js`、`interactive/hcia-p3.js`（**HCIA 23 课全满**） | 1 对话 |
| **WP-05** | ✅ | HCIP-Core 第 1/2 章（框式硬件/RIB-FIB + OSPF 核心全家桶） | **5** | `lessons-core-w5.js`、`interactive/core-w5.js` | 替换 `hcip-device-routing`（`lessons-core-p1.js` 暂留 `hcip-isis`）+ 移除 `lessons.js` 中 `hcip-ospf-areas` | 1 对话 |
| **WP-06** | ✅ | HCIP-Core 第 3/4 章（IS-IS 全套 + BGP 全家桶与 EVPN） | **6** | `lessons-core-w6.js`、`interactive/core-w6.js` | 退役 `lessons-core-p1.js`、`interactive/core-p1.js`；替换 `hcip-bgp`（`core-p2` 暂留 `hcip-route-control`） | 1 对话 |
| **WP-07** | ✅ | HCIP-Core 第 5/6 章（路由策略/PBR/MQC + RSTP/MSTP/堆叠） | **6** | `lessons-core-w7.js`、`interactive/core-w7.js` | 退役 `lessons-core-p2.js`、`interactive/core-p2.js`、`lessons-core-p3.js`、`interactive/core-p3.js` | 1 对话 |
| **WP-08** | ✅ | HCIP-Core 第 7/8 章（组播全家桶 + IPv6 核心全家桶） | **6** | `lessons-core-w8.js`、`interactive/core-w8.js` | 退役 `lessons-core-p4.js`、`interactive/core-p4.js` | 1 对话 |
| **WP-09** | ✅ | HCIP-Core 第 9/10/11 章（防火墙/VPN/VRF、VRRP/BFD、WLAN/方案） | **6** | `lessons-core-w9.js`、`interactive/core-w9.js` | 退役 `lessons-core-p5.js`、`interactive/core-p5.js`、`lessons-core-p6.js`、`interactive/core-p6.js`（**HCIP-Core 29 课全满**） | 1 对话 |
| **WP-10** | ✅ | HCIP-Adv 第 1/2/3 章（IGP 高阶 + BGP 高阶 + IPv6 路由全景） | **5** | `lessons-adv-w10.js`、`interactive/adv-w10.js` | 退役 `lessons-adv-p1.js`、`interactive/adv-p1.js`；替换 `hcip-ipv6-routing`（`adv-p2` 暂留 `hcip-eth-adv`） | 1 对话 |
| **WP-11** | ✅ | HCIP-Adv 第 4 章（Super-VLAN、MUX VLAN、QinQ、交换安全） | **4** | `lessons-adv-w11.js`、`interactive/adv-w11.js` | 退役 `lessons-adv-p2.js`、`interactive/adv-p2.js` | 1 对话 |
| **WP-12** | ✅ | HCIP-Adv 第 5/6 章（MPLS VPN 全家桶 + 运维/排障/割接） | **6** | `lessons-adv-w12.js`、`interactive/adv-w12.js` | 退役 `lessons-adv-p3.js`、`interactive/adv-p3.js`（**全站 71 课圆满收官**） | 1 对话 |

> 合计核对：`8 + 4 + 5 + 6 + 4 + 5 + 6 + 6 + 6 + 6 + 5 + 4 + 6 = 71` 节保姆微课（`ZERO: 4` · `HCIA: 23` · `HCIP-Core: 29` · `HCIP-Adv: 15`）。

---

## 二、「零基础保姆级」教学与交互质量红线（所有对话必守）

**核心人设**：把读者当成**没有任何网络基础、第一次摸网线和黑框的纯小白**。宁可多写 3 句生活比喻和推演步骤，也绝不写成考前压缩提纲！

### 2.1 每节微课 `learnHtml` 必备 6 段结构
所有微课必须严格包含以下 6 块（且 CSS 类名固定，便于自动校验）：
1. **上节回忆 & 本节痛点（`<div class="recap-box">`）**：用 2~3 句复习上一节刚学会的知识，再抛出真实生活/公司痛点回答「为什么必须学今天这个东西」。
2. **零前置大白话拆解 + 生活类比（`<div class="story-block">` + `<div class="analogy-box">`）**：任何英文缩写、数字、符号首次出现必须当场翻成大白话，并挂载 `<span class="term" data-term="...">`（所有 `data-term` 必须已注册在 `DATACOM_GLOSSARY`）。
3. **零跳跃手把手推演**：算术计算、报文来回握手、查表转发、选路对比必须一步不跳完整演完例题。
4. **命令/实操逐词翻译（`<div class="cli-decode-card">`）**：给出真实华为 YunShan OS / VRP 命令（或排障命令），用 `.cli-word-chip` 把**每个英文单词逐词翻成中文**，明确所在视图（`< >` / `[ ]` / `[ -口]`）以及敲错怎么 `undo` 反悔。
5. **小白灵魂发问 Q&A（`<div class="qa-box">`）**：每课主动预设并耐心解答 **2~3 个**零基础最容易卡壳的“为什么”。
6. **一页纸带走卡片（`<div class="key-takeaway">`）**：提炼 **3 条核心收获** + **下节课预告**。

### 2.2 互动组件与测验标准（已升级 V2.0，详见第七节）
- **动态图解（`DATACOM_REGISTER_VIZ`）**：5~6 步真正会动的 SVG 帧/状态动画（使用 `<animateMotion>` 与 `.pkt-link-march` / `.pkt-tag-pop` / `.pkt-drop-shake` 等动效），禁止“静态底图只改文字和线色”；底部配实时 **报文/表项 X 光透视条**，工具栏含 **「↻ 重播本步动画」** 与「上一步 / 下一步 / 步骤直达按钮」；**纯 ES5 语法**（`var` + `function`），兼容 `prefers-reduced-motion`，且挂载时不得启动 `setTimeout`/`setInterval`。
- **零惩罚手把手实验（`DATACOM_REGISTER_LAB`）**：严禁写成纯 `<select>` 下拉选择题；须提供**实时可交互拓扑 + 点选/切换式配置面板 + 真实协议规则发包/触发测试按钮 + 逐跳抓包追踪条（`.trunk-trace-strip`）+ 实时华为 CLI 预览（`.trunk-cli-mini`）+ 一键经典坑演示与还原初始故障按钮**。3~4 个任务清单须通过「改对配置 + 实测跑通」解锁，允许故意配错并给出针对性大白话排障诊断（`.lab-feedback`），全部完成时调用 `onDone()` / `onAllMissionsDone()`。
- **随堂小测（`quizzes`）**：每节固定 **4 道**贴近零基础场景的单选题，每题 4 个选项（`answer` 为 0~3 整数），解析 `explain` 需耐心讲透为什么对、为什么错。**出题红线**：正确选项禁止自带剧透括号或公式提示，干扰项须具备真实考场迷惑性（避免明显搞笑/一眼假选项）。
- **依赖零倒挂铁律**：正文绝不提前甩出后面章节还没讲过的缩写或机制；若必须顺带提及，先用一句话大白话说明并预告后面哪节课细讲。

### 2.3 参考样板文件（新对话开工前先瞄一眼对齐语气与样式）
- 文本结构样板：[lessons-zero.js](file:///Users/Xprears/Downloads/project/hcip学习/site/data/lessons-zero.js)、[lessons-hcia-p0.js](file:///Users/Xprears/Downloads/project/hcip学习/site/data/lessons-hcia-p0.js)
- **V2.0 互动样板（动效图解 + 排错沙盘标杆）**：[hcia-w1.js](file:///Users/Xprears/Downloads/project/hcip学习/site/interactive/hcia-w1.js) 中的 `mountVizTrunk8021q` & `mountLabTrunk8021q`（`2-2` 课），以及配套样式 [styles.css](file:///Users/Xprears/Downloads/project/hcip学习/site/styles.css) 中的 `.pkt-*` 与 `.trunk-*` 类。

---

## 三、工程接线与防踩坑规范（血泪总结，务必逐条检查）

1. **脚本加载顺序红线（极其重要！）**：
   - [lessons.js](file:///Users/Xprears/Downloads/project/hcip学习/site/data/lessons.js) 顶层使用 `window.DATACOM_LESSONS = [...]` 直接赋值。
   - **所有新建 `site/data/lessons-*.js` 必须在 [index.html](file:///Users/Xprears/Downloads/project/hcip学习/site/index.html) 中放在 `data/lessons.js` 之后加载！**（否则前面注册的微课会被清空覆盖！）
   - 所有 `site/interactive/*.js` 必须放在 `interactive.js` 之后、`app.js` 之前加载。
2. **课程编号 `code` 与排序 `order` 约定**：
   - 每节微课必须设置 `code`（例如 `2-1`、`3-1`、`C1-1`、`A5-1`）与**全局唯一小数 `order`**（绝不能与任何现存未拆分旧课撞号）。
   - 推荐区间：阶段 0 用 `0.1~0.4`；HCIA 用 `1.1~8.9`；HCIP-Core 用 `10.1~20.9`；HCIP-Adv 用 `21.1~26.9`。
3. **术语 key 零重复与零遗漏**：
   - 新增术语前先用搜索确认 `key` 未在 `site/data/` 中存在；正文所有 `<span class="term" data-term="...">` 必须能被 `glossary` 解析。
   - **重要提示**：当你要**退役旧数据文件**（如 `lessons-hcia-p1.js`）时，旧文件顶部通过 `DATACOM_REGISTER_GLOSSARY` 注册的术语会跟着一起消失！**退役旧文件前，务必把该旧文件里仍被新课或保留旧课引用的术语迁移进新文件或 `glossary.js`**，否则 `verify-site.mjs` 会报 `unresolved data-term` 错误！
4. **退役旧课清理规则**：
   - 如果旧文件里的**所有**课都已被替换：先迁移其被引用的术语 → 删除旧 `data/lessons-*.js` 与旧 `interactive/*.js` → 从 `site/index.html` 移除对应 `<script>` 引用（防止 `unloaded-js` 警告）。
   - 如果旧文件里还有**未拆**的旧课（如 `lessons.js`、`lessons-core-p1.js`、`lessons-core-p2.js`、`lessons-adv-p2.js`）：**只删除已被替代的那一个课程对象**，保留同文件内的术语数组和未拆课程对象。
5. **大纲 `curriculum.js` 挂载与课序**：
   - 把对应模块的 `lessonId: "..."` 改为 `lessonIds: ["...", "..."]`（数组），并同步更新模块 `title`、`summary`、`tags`、`points`。
   - **WP-01 必做**：把 `hcia-m3-switching` 移到 `hcia-m2a-ip-interconnect` 之前，彻底根治“先讲 VLAN 间路由后讲 VLAN”的历史课序倒挂。
6. **缓存破坏版本号**：
   - 每次修改 `site/` 下任意 CSS/JS 后，统一升级 [index.html](file:///Users/Xprears/Downloads/project/hcip学习/site/index.html) 中对应的 `?v=YYYYMMDDx`（当前样板为 `?v=20261230d`）。
7. **本地双项验收命令（每完成一个工作包必跑）**：
   ```bash
   # 1. 官方零依赖全量校验（必须 PASS 0 errors, 0 warning(s)）
   node scripts/verify-site.mjs --strict-full

   # 2. 检查本包新微课 6 段保姆结构与 4 题完整性（把 <NEW_FILE> 换成新文件名）
   node -e '
   const fs=require("fs"), vm=require("vm");
   const w={window:{}}; w.window=w; const ctx=vm.createContext(w);
   vm.runInContext(fs.readFileSync("site/data/registry.js","utf8"),ctx);
   vm.runInContext(fs.readFileSync("site/data/<NEW_FILE>","utf8"),ctx);
   const req=["recap-box","analogy-box","cli-decode-card","qa-box","key-takeaway"];
   let bad=0;
   for(const l of w.DATACOM_LESSONS){
     const miss=req.filter(c=>!l.learnHtml.includes(c));
     const okQ=Array.isArray(l.quizzes)&&l.quizzes.length===4;
     console.log(`[${l.code}] ${l.id} | order=${l.order} | q=${l.quizzes.length} | miss=${miss.join(",")||"none"}`);
     if(miss.length||!okQ) bad++;
   }
   if(bad) process.exit(1);
   '
   ```
8. **暂不主动删除 `site/app.js` 里的 `preferredIds`**：除非用户明确要求调整首页置顶样板课；若某个被置顶 ID 改名，须同步检查 `getFeaturedStarterLessons()`。

---

## 四、WP-01 ~ WP-12 逐包详细拆解清单

### 阶段一：HCIA-Datacom V2.0（H12-811 · 剩余 19 节微课）

#### WP-01｜HCIA 以太交换全套（4 课）
- **文件**：新建 `site/data/lessons-hcia-w1.js`、`site/interactive/hcia-w1.js`
- **大纲调整**：修改 `curriculum.js` —— 将 `hcia-m3-switching` **移动至 `hcia-m2a-ip-interconnect` 之前**（彻底解决“先讲 VLAN 间路由后讲 VLAN”的顺序倒挂！），挂载以下 4 课。
- **退役处理**：从 `site/data/lessons-hcia-p1.js` 中**仅移除** `hcia-switching` 对象（保留 `hcia-ip-interconnect` 和该文件术语表给 WP-02）。
- **微课清单**：
  1. `2-1` `hcia-2-1-vlan-access`（`order: 2.1`）：为什么大办公室不能全挤在一张网里？—— VLAN 隔离与 Access 端口（图解：广播域切隔离房；实验：把财务/研发电脑插进对应 VLAN Access 口）
  2. `2-2` `hcia-2-2-trunk-8021q`（`order: 2.2`）：两台交换机之间怎么共用一根线传多个部门？—— 802.1Q 标签、PVID 与 Trunk（图解：帧进出 Access/Trunk 贴签撕签动画；实验：修好忘记放行 VLAN 的 Trunk 干道）
  3. `2-3` `hcia-2-3-stp`（`order: 2.3`）：多插一根备份网线为啥全楼瘫痪？—— 广播风暴与 STP 生成树防环（图解：根桥选举 → 阻塞冗余口 → 主线断自动切换；实验：手动调低优先级抢根桥并断开主线观察自愈）
  4. `2-4` `hcia-2-4-eth-trunk`（`order: 2.4`）：一根千兆线不够跑怎么办？—— Eth-Trunk 链路聚合（图解：双线捆绑逻辑大马路+断一线不断网；实验：核对两端速率/模式一致捆绑 LACP 聚合口）

#### WP-02｜HCIA IP 互联进阶、路由表与 OSPF 入门（5 课）
- **文件**：新建 `site/data/lessons-hcia-w2.js`、`site/interactive/hcia-w2.js`
- **大纲挂载**：`hcia-m2a-ip-interconnect`（3 课：`3-1~3-3`）+ `hcia-m2b-routing-ospf`（2 课：`3-4~3-5`）
- **退役处理**：
  - 迁移 `lessons-hcia-p1.js` 中仍需使用的术语（`vlsm`、`dora`、`vlanif`、`router-on-a-stick`、`ipv6`、`mac-table`、`access-port`、`pvid`、`8021q`、`root-bridge`、`eth-trunk` 等，确保不重复），然后**删除** `site/data/lessons-hcia-p1.js` 与 `site/interactive/hcia-p1.js` 并从 `index.html` 移除引用。
  - 从 `site/data/lessons.js` 中**仅移除** `hcia-ospf-intro`（保留 `hcip-ospf-areas` 给 WP-05）。
- **微课清单**：
  1. `3-1` `hcia-3-1-intervlan-routing`（`order: 3.1`）：VLAN 隔开了财务和研发怎么受控互访？—— 单臂路由与三层交换机 VLANIF（图解：子接口 vs VLANIF 芯片内转；实验：为 VLAN 10/20 配通 VLANIF 网关）
  2. `3-2` `hcia-3-2-dhcp-dora`（`order: 3.2`）：几百台电脑怎么自动领 IP 不冲突？—— DHCP 与 DORA 四步曲（图解：Discover/Offer/Request/Ack 广播与单播；实验：配地址池、排除网关 IP 并模拟电脑领号续租）
  3. `3-3` `hcia-3-3-ipv6-intro`（`order: 3.3`）：IPv4 用光了怎么办？—— 128 位 IPv6 基础、缩写两铁律与接口初配（图解：去前导 0 与唯一 `::`；实验：互动 IPv6 合法缩写体检器 + 接口配地址）
  4. `3-4` `hcia-3-4-routing-table-static`（`order: 3.4`）：路由器脑子里的指路账本 —— 最长匹配、优先级、静态路由与缺省路由（图解：查路由表匹配动画；实验：修好单向静态路由与 `0.0.0.0/0` 出口）
  5. `3-5` `hcia-3-5-ospf-single-area`（`order: 3.5`）：路由器怎么自动建群算最快路？—— OSPF 单区域、DR 非抢占与静默口（图解：Hello→LSDB→SPF+断线秒切；实验：调 DR 优先级重启重选 + 把接服务器口设静默）

#### WP-03｜HCIA 安全基础、设备服务与 WLAN 无线入门（6 课）
- **文件**：新建 `site/data/lessons-hcia-w3.js`、`site/interactive/hcia-w3.js`
- **大纲挂载**：`hcia-m4-security`（3 课）+ `hcia-m5-services`（1 课）+ `hcia-m6-wlan`（2 课）
- **退役处理**：迁移 `lessons-hcia-p2.js` 中有效术语 → **删除** `site/data/lessons-hcia-p2.js` 与 `site/interactive/hcia-p2.js` 并从 `index.html` 移除引用。
- **微课清单**：
  1. `4-1` `hcia-4-1-acl`（`order: 4.1`）：给公司大门装保安黑白名单 —— 基本 ACL 与高级 ACL（含通配符掩码白话拆解）（图解：逐条自上而下匹配；实验：写规则拦访客访问财务服务器同时放行其他）
  2. `4-2` `hcia-4-2-nat`（`order: 4.2`）：全公司几百台电脑怎么共用 1 个公网 IP 上网？—— 静态 NAT、NAPT、Easy IP 与 NAT Server（图解：私网→公网换地址表；实验：配 Easy IP 上网 + 内网 Web 端口映射）
  3. `4-3` `hcia-4-3-aaa`（`order: 4.3`）：谁能登进交换机、能敲哪些命令？—— AAA 认证、授权与计费（图解：检票-发权限卡-记账本；实验：建本地运维账号并区分只读 vs 管理员级别）
  4. `5-1` `hcia-5-1-files-ssh`（`order: 5.1`）：别再明文裸奔登机房！—— 设备文件系统、配置备份与 SSH/STelnet 加密登录（图解：Telnet 明文抓包 vs SSH 加密；实验：排查 Telnet 风险并完成 STelnet 安全配置）
  5. `6-1` `hcia-6-1-wlan-arch`（`order: 6.1`）：Wi-Fi 满楼走不断线的秘密 —— 2.4G/5G 射频信道与「AC + 瘦 AP」架构（图解：信道不重叠 1/6/11 + 胖 AP vs AC 瘦 AP；实验：错开相邻 AP 信道并选型架构）
  6. `6-2` `hcia-6-2-capwap-forwarding`（`order: 6.2`）：新买的吸顶 AP 插上网线怎么自动发光？—— CAPWAP 隧道、上线流程与直接/隧道转发（图解：PoE 供电→领 IP→建隧道→下发 SSID；实验：选对转发模式并完成 AP 上线排障）

#### WP-04｜HCIA 网管自动化、园区三层与数据中心 Spine-Leaf（4 课）
- **文件**：新建 `site/data/lessons-hcia-w4.js`、`site/interactive/hcia-w4.js`
- **大纲挂载**：`hcia-m7-ops`（2 课）+ `hcia-m8-campus-dc`（2 课）
- **退役处理**：迁移 `lessons-hcia-p3.js` 中有效术语 → **删除** `site/data/lessons-hcia-p3.js` 与 `site/interactive/hcia-p3.js` 并从 `index.html` 移除引用。（至此 **HCIA V2.0 全部 23 课零基础细拆完毕**！）
- **微课清单**：
  1. `7-1` `hcia-7-1-snmp-netconf`（`order: 7.1`）：网管大屏怎么一眼盯住 100 台设备？—— SNMP 与新一代 NETCONF / RESTCONF（图解：轮询/Trap 告警 vs YANG 结构化配置；实验：对比选型监控与自动下发接口）
  2. `7-2` `hcia-7-2-paramiko-troubleshoot`（`order: 7.2`）：让电脑替你半夜批量巡检！—— Python Paramiko 自动化与新手五步排障法（图解：SSH 批量巡检脚本流程+从灯到 Ping 分段定位；实验：补全 Paramiko 连接关键行并定位“上不了网”故障）
  3. `8-1` `hcia-8-1-campus-3tier`（`order: 8.1`）：一栋总部大楼的标准组网蓝图 —— 接入、汇聚、核心三层架构全串联（图解：数据包从笔记本穿过 DHCP→VLAN→OSPF→ACL/NAT 出公网；实验：把 6 个功能组件摆对三层位置）
  4. `8-2` `hcia-8-2-dc-spine-leaf`（`order: 8.2`）：云机房为啥不用传统三层？—— 数据中心基础与 Spine-Leaf 脊叶架构（V2.0 新增）（图解：南北向 vs 东西向流量、全互联无阻塞脊叶拓扑；实验：规划两脊四叶连线并验证任意两叶只隔 1 跳脊）

---

### 阶段二：HCIP-Datacom Core V1.0（H12-821 · 29 节微课，对齐官方 32 门课）

#### WP-05｜HCIP-Core 硬件路由底座 + OSPF 核心全家桶（5 课）
- **文件**：新建 `site/data/lessons-core-w5.js`、`site/interactive/core-w5.js`
- **大纲挂载**：`hcip-c1-device-routing`（2 课）+ `hcip-c2-ospf-core`（3 课）
- **退役处理**：从 `lessons-core-p1.js` 仅移除 `hcip-device-routing`（留 `hcip-isis` 给 WP-06）；从 `lessons.js` 移除 `hcip-ospf-areas`（若 `lessons.js` 已空，改为 `window.DATACOM_LESSONS = window.DATACOM_LESSONS || [];` 或保留空数组并同步确认 `index.html` 加载顺序）。
- **微课清单**：
  1. `C1-1` `core-1-1-chassis-planes`（`order: 10.1`）：拆开半人高框式核心 —— MPU/LPU/SFU 三大板卡与管理/控制/转发三平面分离
  2. `C1-2` `core-1-2-rib-fib-import`（`order: 10.2`）：软件选优表与硬件速查卡 —— RIB、FIB、路由优先级比武与 `import-route` 引入前提
  3. `C2-1` `core-2-1-ospf-fsm-packets`（`order: 11.1`）：OSPF 交朋友的 5 种纸条与 7 个状态机 —— Down → Init → 2-Way → ExStart → Full 零跳跃图解
  4. `C2-2` `core-2-2-ospf-lsa-calc`（`order: 11.2`）：不再死背编号！—— 1/2/3/4/5 类 LSA 纸条分工与多区域 Area 0/ABR/ASBR 防环铁律
  5. `C2-3` `core-2-3-ospf-special-summary`（`order: 11.3`）：拯救小门店路由器内存 —— Stub、Totally Stub、NSSA「7 转 5」与 ABR/ASBR 路由汇总

#### WP-06｜HCIP-Core IS-IS + BGP 全家桶与 EVPN（6 课）
- **文件**：新建 `site/data/lessons-core-w6.js`、`site/interactive/core-w6.js`
- **大纲挂载**：`hcip-c3-isis`（2 课）+ `hcip-c4-bgp`（4 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-core-p1.js`、`interactive/core-p1.js`；从 `lessons-core-p2.js` 仅移除 `hcip-bgp`（留 `hcip-route-control` 给 WP-07）。
- **微课清单**：
  1. `C3-1` `core-3-1-isis-net-levels`（`order: 12.1`）：十秒看懂 IS-IS 身份证 —— TLV 积木、NET 三段地址与 Level-1/2/1-2 建邻铁律
  2. `C3-2` `core-3-2-isis-dis-sync`（`order: 12.2`）：和 OSPF 脾气相反的班长 —— DIS 抢占无备胎、CSNP/PSNP 两步同步与全对比
  3. `C4-1` `core-4-1-bgp-basics-peers`（`order: 13.1`）：互联网外交官上岗 —— AS 自治系统、TCP 179、EBGP/IBGP 差异与 `next-hop-local` 避坑
  4. `C4-2` `core-4-2-bgp-attr-rr`（`order: 13.2`）：路径身价贴纸与传声筒 —— PrefVal/Local_Pref/AS_Path/Origin/MED 与路由反射器 RR
  5. `C4-3` `core-4-3-bgp-selection`（`order: 13.3`）：两条专线打架听谁的？—— 华为 BGP 选路黄金顺序逐条 PK 推演（带口诀与实战）
  6. `C4-4` `core-4-4-mpbgp-evpn`（`order: 13.4`）：现代云数据中心总控 —— MP-BGP 多协议扩展与 BGP EVPN 典型路由入门

#### WP-07｜HCIP-Core 路由控制 + 交换核心（6 课）
- **文件**：新建 `site/data/lessons-core-w7.js`、`interactive/core-w7.js`
- **大纲挂载**：`hcip-c5-route-control`（3 课）+ `hcip-c6-switching-core`（3 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-core-p2.js`、`interactive/core-p2.js`、`lessons-core-p3.js`、`interactive/core-p3.js` 并从 `index.html` 移除引用。
- **微课清单**：
  1. `C5-1` `core-5-1-prefix-policy`（`order: 14.1`）：抓路由的游标卡尺与手术刀 —— IP-Prefix 前缀列表与 Route-Policy `if-match/apply`
  2. `C5-2` `core-5-2-import-loop`（`order: 14.2`）：两台边界互抄作业死循环！—— 双点双向路由引入次优与环路（Tag + 优先级双保险）
  3. `C5-3` `core-5-3-pbr-mqc`（`order: 14.3`）：按部门强行指路 —— PBR 策略路由与 MQC 流分类/流行为/流策略三步积木
  4. `C6-1` `core-6-1-rstp`（`order: 15.1`）：告别 STP 傻等 50 秒！—— RSTP 端口角色状态改进、P/A 快速握手与边缘端口 EP
  5. `C6-2` `core-6-2-mstp`（`order: 15.2`）：拒绝备线常年吃灰 —— MSTP 多生成树实例绑定与双上行负载分担
  6. `C6-3` `core-6-3-istack-css`（`order: 15.3`）：两台物理交换机合体变一台！—— iStack 堆叠、CSS 集群与跨设备聚合免 STP

#### WP-08｜HCIP-Core 组播全套 + IPv6 核心全套（6 课）
- **文件**：新建 `site/data/lessons-core-w8.js`、`interactive/core-w8.js`
- **大纲挂载**：`hcip-c7-multicast`（3 课）+ `hcip-c8-ipv6`（3 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-core-p4.js`、`interactive/core-p4.js` 并从 `index.html` 移除引用。
- **微课清单**：
  1. `C7-1` `core-7-1-multicast-rpf`（`order: 16.1`）：全员视频会为啥不能单播/广播？—— 组播 D 类频道号与 RPF 逆向路径防环检查
  2. `C7-2` `core-7-2-igmp-snooping`（`order: 16.2`）：电脑怎么举手点播频道？—— IGMP v1/v2/v3 加退群与二层 IGMP Snooping
  3. `C7-3` `core-7-3-pim-dm-sm`（`order: 16.3`）：路由器怎么拼无环水管树？—— PIM-DM 推流扩散与 PIM-SM 集合点 RP 拉流
  4. `C8-1` `core-8-1-ipv6-types`（`order: 17.1`）：IPv6 地址全家族拆解 —— GUA 公网、ULA 私网、FE80 链路本地与组播任播
  5. `C8-2` `core-8-2-icmpv6-ndp`（`order: 17.2`）：IPv6 彻底扔掉了广播和 ARP！—— ICMPv6 与 NDP（RS/RA、NS/NA、DAD、重定向）
  6. `C8-3` `core-8-3-slaac-dhcpv6`（`order: 17.3`）：插上网线秒获全球地址 —— SLAAC 无状态自动配置与有状态/无状态 DHCPv6

#### WP-09｜HCIP-Core 安全 VPN + 高可靠 + 大型 WLAN 与企业方案（6 课）
- **文件**：新建 `site/data/lessons-core-w9.js`、`interactive/core-w9.js`
- **大纲挂载**：`hcip-c9-security-vpn`（2 课）+ `hcip-c10-reliability`（2 课）+ `hcip-c11-wlan-solutions`（2 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-core-p5.js`、`interactive/core-p5.js`、`lessons-core-p6.js`、`interactive/core-p6.js` 并从 `index.html` 移除引用。（至此 **HCIP-Core 29 课全满**！）
- **微课清单**：
  1. `C9-1` `core-9-1-firewall-hardening`（`order: 18.1`）：企业边界真保安 —— 华为防火墙安全区域（Trust/Untrust/DMZ）、状态检测会话表与设备防刷加固（CPCAR）
  2. `C9-2` `core-9-2-vpn-vrf`（`order: 18.2`）：在公网挖私密加密地道 & 一机切多表 —— GRE/IPsec VPN 概念与 VRF 虚拟路由表隔离
  3. `C10-1` `core-10-1-vrrp`（`order: 19.1`）：一台网关坏了全公司不断网 —— VRRP 虚拟替身 IP、主备抢占、上行链路追踪与负载分担
  4. `C10-2` `core-10-2-bfd`（`order: 19.2`）：30~50ms 级心电监护仪 —— BFD 双向转发检测原理及联动 VRRP/OSPF/BGP/静态路由
  5. `C11-1` `core-11-1-dhcp-relay-nms`（`order: 20.1`）：50 个部门共用 1 台 DHCP & 网管进化史 —— DHCP Relay 中继与 FCAPS/SNMP/NETCONF/Telemetry
  6. `C11-2` `core-11-2-large-wlan-solutions`（`order: 20.2`）：万人园区 Wi-Fi 与三大架构全景 —— VLAN Pool、二三层无缝漫游、双 AC 热备、NAC（MAC/Portal/802.1X）及 CloudCampus/CloudFabric/SD-WAN

---

### 阶段三：HCIP-Datacom Advanced R&S V1.0（H12-831 · 15 节微课，对齐官方 12 门课）

#### WP-10｜HCIP-Adv IGP 高阶 + BGP 高阶 + IPv6 路由全景（5 课）
- **文件**：新建 `site/data/lessons-adv-w10.js`、`interactive/adv-w10.js`
- **大纲挂载**：`hcip-a1-igp-adv`（2 课）+ `hcip-a2-bgp-adv`（1 课）+ `hcip-a3-ipv6-routing`（2 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-adv-p1.js`、`interactive/adv-p1.js`；从 `lessons-adv-p2.js` 仅移除 `hcip-ipv6-routing`（留 `hcip-eth-adv` 给 WP-11）。
- **微课清单**：
  1. `A1-1` `adv-1-1-igp-convergence-frr`（`order: 21.1`）：金融级 50ms 自愈 —— 智能定时器、PRC 部分重算与 LFA IP Auto FRR 无环逃生备胎
  2. `A1-2` `adv-1-2-ospf-fa-isis-leak`（`order: 21.2`）：消除次优绕远路 —— OSPF 多进程、5/7 类 FA 转发地址、条件缺省与 IS-IS L2→L1 路由渗透
  3. `A2-1` `adv-2-1-bgp-regex-comm-orf-rr`（`order: 22.1`）：驾驭 90 万条路由 —— AS_Path 正则、Community（No-Export/No-Advertise）、Peer Group、ORF 按需推送与双 RR 防环
  4. `A3-1` `adv-3-1-ipv6-static-ospfv3`（`order: 23.1`）：IPv6 路由第一步 —— `ipv6 route-static`（FE80 必带出接口避坑）与 OSPFv3 8/9 类 LSA 解耦重构
  5. `A3-2` `adv-3-2-isisv6-bgp4plus`（`order: 23.2`）：双栈骨干双猛将 —— IS-IS（IPv6）TLV/多拓扑 MT 与 BGP4+ `MP_REACH_NLRI` 跨网传递

#### WP-11｜HCIP-Adv 以太网高阶与交换安全（4 课）
- **文件**：新建 `site/data/lessons-adv-w11.js`、`interactive/adv-w11.js`
- **大纲挂载**：`hcip-a4-eth-adv`（4 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-adv-p2.js`、`interactive/adv-p2.js` 并从 `index.html` 移除引用。
- **微课清单**：
  1. `A4-1` `adv-4-1-super-mux-vlan`（`order: 24.1`）：省 IP 又管访客 —— Super-VLAN + Proxy ARP 聚合与 MUX VLAN 三角色精细隔离
  2. `A4-2` `adv-4-2-qinq`（`order: 24.2`）：双层标签穿越运营商城域网 —— QinQ（802.1Q-in-802.1Q）外层 S-VLAN 与内层 C-VLAN 透传
  3. `A4-3` `adv-4-3-snooping-dai-ipsg`（`order: 24.3`）：封杀工位私接小路由！—— 接入层安全铁三角：DHCP Snooping（信任口+绑定表）→ DAI → IPSG
  4. `A4-4` `adv-4-4-l2-hardening`（`order: 24.4`）：二层交换全方位装甲 —— 端口隔离、静态/黑洞 MAC、端口安全、MAC 漂移检测、MACsec（802.1AE）与风暴抑制

#### WP-12｜HCIP-Adv MPLS VPN 全家桶 + 运维、排障与割接（6 课）
- **文件**：新建 `site/data/lessons-adv-w12.js`、`interactive/adv-w12.js`
- **大纲挂载**：`hcip-a5-mpls-vpn`（4 课）+ `hcip-a6-ops-cutover`（2 课）
- **退役处理**：迁移有效术语 → **删除** `lessons-adv-p3.js`、`interactive/adv-p3.js` 并从 `index.html` 移除引用。（至此 **全站 4 阶段 71 节保姆微课 100% 圆满收官**！）
- **微课清单**：
  1. `A5-1` `adv-5-1-mpls-static-lsp`（`order: 25.1`）：短数字条码一路绿灯 —— MPLS 4 字节标签结构、Push/Swap/Pop 转发与静态 LSP（`static-lsp`）手工衔接
  2. `A5-2` `adv-5-2-ldp-php`（`order: 25.2`）：自动发标签建隧道 —— LDP 建邻与标签分发、自由保持/有序控制与倒数第二跳弹出 PHP（标签 `3`）
  3. `A5-3` `adv-5-3-mpls-vpn-core`（`order: 25.3`）：同一张公网上两家银行撞号也不串门！—— VRF + RD 消撞号 + RT 控互通 + 控制面 VPNv4 / 转发面双层标签穿越无感知 P 路由器
  4. `A5-4` `adv-5-4-mpls-vpn-ospf`（`order: 25.4`）：银行分支与运营商也跑 OSPF 怎么办？—— MPLS VPN 典型组网与 OSPF 拓展防环（DN/Tag + Sham-Link）
  5. `A6-1` `adv-6-1-ops-troubleshoot`（`order: 26.1`）：像老中医一样看病不瞎重启 —— 例行巡检（CPU/光衰/CRC）、Syslog、端口镜像抓包与结构化排障六步法
  6. `A6-2` `adv-6-2-cutover`（`order: 26.2`）：深夜给医院换心脏的铁血纪律 —— 生产网割接四阶段（基线快照 → 窗口实施 → 冒烟验证 → 超时一键回退）

---

## 五、可直接复制给新对话的「标准派单提示词模板」

打开一个新对话，直接复制下面这段文字，**只改 `<WP-XX>`** 即可无缝接力：

```text
请先完整阅读项目根目录的 WORKPLAN.md、AGENTS.md，以及样板文件
site/data/lessons-zero.js、site/data/lessons-hcia-p0.js、site/interactive/zero.js、site/interactive/hcia-p0.js。

本次对话只完成工作包：<WP-XX>（严格按照 WORKPLAN.md 中该包的微课清单、命名、order、退役清理规则与 6 段保姆级结构编写）。
用户是没有任何网络基础的纯小白，绝不要假设用户懂前置知识，也绝不要写成考前压缩提纲！

要求：
1. 每节微课含完整 6 段结构（recap-box / story-block+analogy-box / 零跳跃推演 / cli-decode-card / qa-box / key-takeaway）+ 4 道情景测验 + 专属 5~6 步 SVG 动态图解 + 专属零惩罚交互实验（ES5 语法，错配给大白话诊断）。
2. 新 lessons-*.js 必须在 site/index.html 的 data/lessons.js 之后加载；退役旧文件前先迁移仍被引用的术语 key；同步更新 ?v= 缓存版本号。
3. 在 WORKPLAN.md 的进度总看板把 <WP-XX> 勾选为 ✅。
4. 跑完 node scripts/verify-site.mjs --strict-full（必须 PASS 0 errors, 0 warning(s)）和 WORKPLAN.md 第 3 节的结构自检脚本，再把改动汇报给我。
```

### 阶段性提交与 NAS 部署（建议每完成 1~2 个包执行一次）
```bash
git status && git add site/ scripts/ WORKPLAN.md
git commit -m "feat(lessons): complete WP-XX zero-basis micro-lessons"
git push origin main
```
随后使用 `fnos-cli --profile memini file upload --overwrite replace --yes` 将改动文件同步至 `/vol2/1000/Docker/hcip-learning-site/site` 对应目录（详见 `AGENTS.md` 第 4 节，无需重建 nginx 镜像）。

---

## 六、新手体验与 HCIP 考证专项待办（2026-12-30 实测审计）

> 来源：2026-12-30 以「零基础备考 HCIP-Datacom 小白」身份在 NAS 站点实测 6 节跨阶段课程（`0-1`、`0-4`、`1-2`、第 3 课、第 13 课、第 25 课）及术语辞典、命令速查、综合模拟自测后沉淀的专项改进清单。本清单独立于 `WP-01 ~ WP-12` 细拆，可单开对话或穿插修复。

### P0｜UI 与导航交互 Bug 修复
- [x] **抽屉模式侧边栏点阶段折叠自动关闭 Bug**：课程页或窄屏浮层抽屉下点击阶段标题展开/收起时，不应顺带关闭抽屉。
- [x] **首页卡片与侧边栏编号体系统一**：消除首页 HCIA（`1、2A、2B、3..8`）与侧边栏（`1-1..1-4、2..9`）、首页 HCIP-Core（`1..11`）与侧边栏（`10..20`）编号错位。
- [x] **排版溢出与对比度修复**：1280px 宽度打开侧边栏浮层时顶部 `☰ 课程目录` 按钮左侧轻微裁切；宽对比表（如第 13 课）右侧轻微裁切；展开的 CLI 代码块长注释（如第 3 课）横向溢出；`0-1` 实验区初始浅黄提示字白底对比度偏低。

### P1｜HCIP 考证闭环补强
- [x] **首页路线图增加「HCIP-Datacom 报考速览卡」**：向纯小白说明 HCIA 非报考 HCIP 强制前置、拿证需考过 `H12-821`（Core）+ `H12-831`（Adv）两门笔试且无实验机考，明确「本站吃透原理 + 配套模拟器/题库冲刺」的定位。
- [x] **提升 `#exam` 综合模拟自测仿真度与题库质量**：清理存量测验中选项透底（如 `1-2`、`13` 课）和搞笑干扰项（如 `25` 课）；逐步扩充贴近 H12-821 / H12-831 真实机考的**多选题、判断题、命令回显/拓扑排障题**，并考虑加入限时模考与错题本持久化。
- [x] **补齐全局「华为命令速查表」HCIP 高阶命令**：将 VRF / RD / RT / Sham-Link、Route-Policy / IP-Prefix / Community 等高频 HCIP 配置与排障命令收入 `site/data/cheatsheet.js`（当前仅散落在对应课程 Step 3 折叠区，全局搜索不到）。

### P2｜实机 CLI 动手体验延伸
- [x] **核心考点课逐步引入轻量交互式 CLI 终端实验**：新建通用终端引擎 `site/interactive/cli-drills.js`（支持 `Tab` 补全、`↑/↓` 历史、`?` 上下文帮助、`🔄 重置`、真机报错 + 大白话诊断与本地进度持久化），已覆盖 8 节核心考点课：`2-2` Trunk、`3-5` OSPF 单区域、`4-1` 高级 ACL、`4-2` Easy IP & NAT Server、`C2-3` Totally Stub & ABR 汇总、`C4-1` IBGP LoopBack0 & `next-hop-local`、`C5-1` IP-Prefix & Route-Policy、`A5-3` MPLS VPN（VRF/RD/RT/接口绑定）。

---

## 七、全站互动体验 V2.0 升级路线图（`IX-01 ~ IX-12`）

> **背景**：2027-01-01 实测反馈指出，早期批量生成的课程图解退化为「静态 SVG 只改文字/线色」，实验退化为「`<select>` 下拉选择题」。已在 **HCIA · 第 2-2 课**（`hcia-2-2-trunk-8021q`）完成 V2.0 标杆重构并实测通过，后续按以下标准和路线图分批升级全站其余课程。

### 7.1 V2.0 互动质量红线（以 `2-2` 为标杆）

1. **动态图解（② 看 · 动态图解）**：
   - **5~6 步真动画**：每步必须有明确的拓扑/状态/数据帧运动变化（复用 `<animateMotion>` 与 `.pkt-link-march` / `.pkt-tag-pop` / `.pkt-drop-shake`），严禁多步共用同一张静态底图只换字。
   - **底部 X 光透视条**：随步骤实时展示当前帧封装、报文头字段、路由/MAC/LSA 表项或状态机变化。
   - **交互与兼容**：工具栏内置 **「↻ 重播本步动画」** 按钮；动画兼容 `@media (prefers-reduced-motion: reduce)`；严格使用 **ES5 语法**（`var` + `function`）；挂载时不启动 `setTimeout` / `setInterval`（避免干扰 `verify-site.mjs` mock DOM）。
2. **手把手实验（③ 练 · 手把手实验）**：
   - **禁止纯 `<select>` 下拉选择题**：必须围绕本课真实场景构建可操作拓扑沙盘。
   - **必备交互闭环**：
     - 实时联动 SVG 拓扑（支持点击设备/端口高亮对应配置卡）；
     - 触感清晰的切换式配置控件（复用 `.trunk-sw-grid` / `.trunk-sw-card` / `.trunk-chip` 等样式体系）；
     - **真实协议规则仿真 + 发射测试按钮**（例如「测财务 / 测研发」「触发收敛 / 模拟断线 / 发起 Ping」）；
     - **逐跳抓包/事件追踪条**（`.trunk-trace-strip`），明确指出卡在哪台设备哪个口、为什么丢包/错配；
     - **实时华为 CLI 预览**（`.trunk-cli-mini`），随配置按钮同步生成对应 YunShan OS / VRP 命令；
     - **一键体验经典坑 + 还原初始故障** 按钮（默认进入真实故障现场而非空白选项）；
     - 3~4 个任务清单须通过「配对参数 + 实测跑通」触发完成回调。
   - **移动端适配**：`<=900px`（重点测试 `390px` 宽度）下双栏配置卡自动折叠为单列，动作按钮合理换行不溢出，SVG 保持 `viewBox` + 横向可滑或自适应。

### 7.2 升级进度总看板（`IX-01 ~ IX-12`）

| 编号 | 状态 | 目标文件 | 覆盖章节与课数 | 备注 |
| --- | :---: | --- | --- | --- |
| **IX-01** | ✅ 已完成 | `site/interactive/hcia-w1.js` | HCIA 第 2 章（4 课） | `2-1 VLAN`、`2-2 Trunk`、`2-3 STP`、`2-4 Eth-Trunk` 全部完成 V2.0 升级 ✅ |
| **IX-02** | ✅ 已完成 | `site/interactive/zero.js` + `hcia-p0.js` | 阶段 0 + HCIA 第 1 章（8 课） | `0-1~0-4` + `1-1~1-4` 全部 8 课完成 V2.0 升级 ✅ |
| **IX-03** | ✅ 已完成 | `site/interactive/hcia-w2.js` | HCIA 第 3 章（5 课） | `3-1 VLANIF`、`3-2 DHCP DORA`、`3-3 IPv6`、`3-4 路由表`、`3-5 OSPF 单区域` 全部完成 V2.0 升级 ✅ |
| **IX-04** | ⬜ 待开始 | `site/interactive/hcia-w3.js` | HCIA 第 4~6 章（6 课） | ACL 过滤、NAT 转换、AAA、SSH、WLAN 信道与 CAPWAP |
| **IX-05** | ⬜ 待开始 | `site/interactive/hcia-w4.js` | HCIA 第 7~8 章（4 课） | SNMP/NETCONF、Paramiko/排障、园区三层、Spine-Leaf |
| **IX-06** | ⬜ 待开始 | `site/interactive/core-w5.js` | HCIP-Core 第 1~2 章（5 课） | 框式硬件/RIB-FIB、OSPF 状态机/LSA/特殊区域与汇总 |
| **IX-07** | ⬜ 待开始 | `site/interactive/core-w6.js` | HCIP-Core 第 3~4 章（6 课） | IS-IS NET/DIS 同步、BGP 建邻/属性/选路 PK/EVPN |
| **IX-08** | ⬜ 待开始 | `site/interactive/core-w7.js` | HCIP-Core 第 5~6 章（6 课） | IP-Prefix/Route-Policy、双点双向防环、PBR/MQC、RSTP/MSTP/堆叠 |
| **IX-09** | ⬜ 待开始 | `site/interactive/core-w8.js` | HCIP-Core 第 7~8 章（6 课） | 组播 RPF/IGMP/PIM、IPv6 地址/NDP/SLAAC/DHCPv6 |
| **IX-10** | ⬜ 待开始 | `site/interactive/core-w9.js` | HCIP-Core 第 9~11 章（6 课） | 防火墙会话表、VPN/VRF、VRRP/BFD、DHCP 中继与大型 WLAN |
| **IX-11** | ⬜ 待开始 | `site/interactive/adv-w10.js` + `adv-w11.js` | HCIP-Adv 第 1~4 章（9 课） | IGP FRR/FA/渗透、BGP 正则/Community/ORF、IPv6 路由、QinQ/二层安全 |
| **IX-12** | ⬜ 待开始 | `site/interactive/adv-w12.js` | HCIP-Adv 第 5~6 章（6 课） | MPLS 静态 LSP/LDP PHP/VPN 双层标签/Sham-Link、巡检排障与割接 |

### 7.3 互动升级专属派单提示词模板（`IX-XX`）

打开一个新对话，复制下面这段文字，**只改 `<IX-XX>`**（以及可选的目标课号）：

```text
请先完整阅读项目根目录的 WORKPLAN.md（重点看第二节 2.2/2.3 与第七节）、AGENTS.md，
以及 V2.0 互动样板 site/interactive/hcia-w1.js 中的 mountVizTrunk8021q 与 mountLabTrunk8021q（2-2 课）
和 site/styles.css 中的 .pkt-* 与 .trunk-* 样式。

本次对话完成互动升级包：<IX-XX>（严格按 WORKPLAN.md 第 7.1 节 V2.0 标准升级）。

要求：
1. 动态图解升级为 5~6 步真动画（<animateMotion> + .pkt-* 动效 + 底部报文/表项 X 光透视条 + 「↻ 重播本步动画」），严禁静态底图只换字。
2. 手把手实验彻底去掉纯 <select> 下拉选择题，改为可交互拓扑 + 点选式配置卡 + 真实协议仿真发包/触发按钮 + 逐跳追踪条 + 实时华为 CLI 预览 + 一键体验经典坑与还原故障。
3. 保持纯 ES5 语法（var + function），挂载时不启动定时器，兼容 390px 移动端与 prefers-reduced-motion。
4. 同步更新对应 lessons-*.js 的 vizIntro/labIntro 和 site/index.html 的 ?v= 缓存版本号，并在 WORKPLAN.md 第 7.2 节更新 <IX-XX> 状态。
5. 完成后运行 node --check 和 node scripts/verify-site.mjs --strict-full，确保 PASS (0 errors, 0 warning(s))。
```
