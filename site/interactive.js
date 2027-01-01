/* ==========================================================================
 * 数通小白成长营 · 动态图解 (Visualizers) 与零惩罚手把手实验 (Guided Labs)
 * 暴露全局接口:
 *   window.DATACOM_INTERACTIVE = {
 *     mountVisualizer(vizId, containerEl),
 *     mountLab(labId, containerEl, onAllMissionsDone)
 *   };
 * ========================================================================== */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
   * 第一部分：动态图解 (② 看 · 动态图解)
   * ======================================================================== */

  /* ------------------------------------------------------------------------
   * 图解 1：viz-packet-journey（数据包跨网段旅行 + 快递信封拆装图，5 步）
   * ------------------------------------------------------------------------ */
  function mountVizPacketJourney(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 电脑打包",
        activeNodes: { pc: true },
        activeLinks: { l1: true },
        pktX: 115,
        pktText: "📦 准备出发",
        macTitle: "外层 MAC 信封（新套上）",
        macColor: "#f59e0b",
        macBg: "#451a03",
        macSrc: "寄件 MAC: AA-11 (小明电脑)",
        macDst: "收件 MAC: BB-22 (网关路由器!)",
        macNote: "💡 目标不在本网段，外层先写网关大门",
        explain:
          "<strong>电脑打包判断网段：</strong>小明电脑 (<code>192.168.1.10</code>) 要访问网页服务器 (<code>202.100.1.8</code>)。一比对网段发现<strong>不在同一个办公室</strong>，直接喊肯定没人理！于是<strong>内层 IP 地址单</strong>照写终极目标 <code>202.100.1.8</code>，但<strong>外层 MAC 信封收件人写的是本办公室大门——网关路由器 (<code>BB-22</code>)</strong>。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 交换机转发",
        activeNodes: { sw: true },
        activeLinks: { l1: true, l2: true },
        pktX: 266,
        pktText: "📦 二层接力中",
        macTitle: "外层 MAC 信封（原封未动）",
        macColor: "#38bdf8",
        macBg: "#0c4a6e",
        macSrc: "寄件 MAC: AA-11 (小明电脑)",
        macDst: "收件 MAC: BB-22 (网关路由器)",
        macNote: "👀 交换机不拆信封，只看 BB-22 查表放行",
        explain:
          "<strong>交换机只看外层 MAC 表：</strong>办公室交换机是「二层快递分拣员」，压根没有 IP，也不会拆开信封看里面的 IP 地址单。它只瞄一眼外层信封写着去往 <code>BB-22</code>，查一下自己的 <strong>MAC 地址表</strong>：“<code>BB-22</code> 在右边接口！”于是原封不动把包转给公司路由器。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 路由器查表",
        activeNodes: { rt: true },
        activeLinks: {},
        pktX: 467,
        pktText: "🔍 拆封查路由表",
        macTitle: "✂️ 旧 MAC 信封已撕掉！",
        macColor: "#f43f5e",
        macBg: "#4c0519",
        macSrc: "旧信封 (AA-11 → BB-22) 已丢进碎纸机",
        macDst: "正在读取内层目的 IP: 202.100.1.8 ...",
        macNote: "🧭 查 IP 路由表：去 202.100.1.0/24 走右口!",
        explain:
          "<strong>路由器拆掉旧信封、查 IP 路由表：</strong>公司路由器发现外层 MAC 写的就是自己左口 (<code>BB-22</code>)，立刻<strong>撕掉旧 MAC 信封</strong>，露出里面的内层 IP 单 <code>202.100.1.8</code>。路由器翻开<strong>IP 路由表</strong>一查：“去往 <code>202.100.1.0/24</code> 网段，应该从右边外网口 (<code>202.100.1.1 / CC-33</code>) 送出去！”"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 换信封出发",
        activeNodes: { rt: true },
        activeLinks: { l3: true },
        pktX: 578,
        pktText: "✨ 换新信封发出",
        macTitle: "外层 MAC 信封（换上全新!）",
        macColor: "#10b981",
        macBg: "#064e3b",
        macSrc: "寄件 MAC: CC-33 (路由器右口)",
        macDst: "收件 MAC: DD-44 (网页服务器)",
        macNote: "✨ 外层 MAC 彻底换新，内层 IP 一字未改！",
        explain:
          "<strong>路由器换上新网段 MAC 信封：</strong>内层 IP 地址单（<code>192.168.1.10 → 202.100.1.8</code>）<strong>一个字都不改</strong>！路由器给包裹重新套上一个<strong>新网段的 MAC 信封</strong>：寄件人改成自己右外口 <code>CC-33</code>，收件人改成服务器 <code>DD-44</code>，顺着网线发往服务器。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 服务器签收",
        activeNodes: { srv: true },
        activeLinks: { l3: true },
        pktX: 669,
        pktText: "🎉 成功签收!",
        macTitle: "✅ 服务器拆封验货完成",
        macColor: "#10b981",
        macBg: "#064e3b",
        macSrc: "核对外层收件 MAC = DD-44 (是我!)",
        macDst: "核对内层目的 IP = 202.100.1.8 (也是我!)",
        macNote: "🎯 口诀：IP 全程锁目标，MAC 过路由就换！",
        explain:
          "<strong>服务器拆封收到网页请求：</strong>网页服务器核对外层 MAC 是自己的 <code>DD-44</code>、内层目的 IP 也是 <code>202.100.1.8</code>，顺利拆封拿到里面的网页请求！<strong>小白必背黄金口诀：跨网段通信时，内层 IP 锁定终极目标全程不变，外层 MAC 信封每经过一台路由器就重新换一次！</strong>"
      }
    ];

    var current = 0;

    function buildSvg(step) {
      var pcStroke = step.activeNodes.pc ? "#38bdf8" : "#334155";
      var swStroke = step.activeNodes.sw ? "#38bdf8" : "#334155";
      var rtStroke = step.activeNodes.rt ? "#f59e0b" : "#334155";
      var srvStroke = step.activeNodes.srv ? "#10b981" : "#334155";

      var l1Color = step.activeLinks.l1 ? "#38bdf8" : "#475569";
      var l2Color = step.activeLinks.l2 ? "#38bdf8" : "#475569";
      var l3Color = step.activeLinks.l3 ? "#10b981" : "#475569";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 280" role="img" aria-label="数据包跨网段封装与转发五步图解">' +
        /* 网段背景框 */
        '<rect x="12" y="8" width="454" height="138" rx="12" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="24" y="25" fill="#93c5fd" font-size="11.5" font-weight="700">🏠 办公室局域网 (192.168.1.0/24)</text>' +
        '<rect x="476" y="8" width="272" height="138" rx="12" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="488" y="25" fill="#6ee7b7" font-size="11.5" font-weight="700">🌐 外网服务器区 (202.100.1.0/24)</text>' +

        /* 三段网线 */
        '<line x1="160" y1="90" x2="200" y2="90" stroke="' + l1Color + '" stroke-width="' + (step.activeLinks.l1 ? 4 : 2.5) + '" />' +
        '<line x1="332" y1="90" x2="372" y2="90" stroke="' + l2Color + '" stroke-width="' + (step.activeLinks.l2 ? 4 : 2.5) + '" />' +
        '<line x1="562" y1="90" x2="602" y2="90" stroke="' + l3Color + '" stroke-width="' + (step.activeLinks.l3 ? 4 : 2.5) + '" />' +

        /* 节点1：小明的电脑 */
        '<rect x="22" y="44" width="138" height="92" rx="10" fill="#1e293b" stroke="' + pcStroke + '" stroke-width="' + (step.activeNodes.pc ? 3 : 1.5) + '" />' +
        '<text x="91" y="64" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 小明的电脑</text>' +
        '<text x="91" y="83" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-weight="600">IP: 192.168.1.10</text>' +
        '<text x="91" y="100" text-anchor="middle" fill="#cbd5e1" font-size="11">MAC: AA-11</text>' +
        '<text x="91" y="117" text-anchor="middle" fill="#fcd34d" font-size="10.5">默认网关: 192.168.1.1</text>' +

        /* 节点2：办公室交换机 */
        '<rect x="200" y="48" width="132" height="84" rx="10" fill="#1e293b" stroke="' + swStroke + '" stroke-width="' + (step.activeNodes.sw ? 3 : 1.5) + '" />' +
        '<text x="266" y="70" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 办公室交换机</text>' +
        '<text x="266" y="90" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="600">二层设备 · 不配 IP</text>' +
        '<text x="266" y="110" text-anchor="middle" fill="#cbd5e1" font-size="11">只看外层 MAC 转发</text>' +

        /* 节点3：公司网关路由器 */
        '<rect x="372" y="44" width="190" height="92" rx="10" fill="#1e293b" stroke="' + rtStroke + '" stroke-width="' + (step.activeNodes.rt ? 3 : 1.5) + '" />' +
        '<text x="467" y="64" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌐 公司路由器 (网关)</text>' +
        '<text x="467" y="83" text-anchor="middle" fill="#93c5fd" font-size="11">左口: 192.168.1.1 (BB-22)</text>' +
        '<text x="467" y="100" text-anchor="middle" fill="#6ee7b7" font-size="11">右口: 202.100.1.1 (CC-33)</text>' +
        '<text x="467" y="118" text-anchor="middle" fill="#fcd34d" font-size="10.5">三层选路：拆旧信封 → 换新信封</text>' +

        /* 节点4：网页服务器 */
        '<rect x="602" y="44" width="136" height="92" rx="10" fill="#1e293b" stroke="' + srvStroke + '" stroke-width="' + (step.activeNodes.srv ? 3 : 1.5) + '" />' +
        '<text x="670" y="64" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ 网页服务器</text>' +
        '<text x="670" y="83" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="600">IP: 202.100.1.8</text>' +
        '<text x="670" y="100" text-anchor="middle" fill="#cbd5e1" font-size="11">MAC: DD-44</text>' +
        '<text x="670" y="118" text-anchor="middle" fill="#a7f3d0" font-size="10.5">目标网站终点</text>' +

        /* 浮动当前位置气泡 */
        '<rect x="' + (step.pktX - 58) + '" y="16" width="116" height="22" rx="11" fill="#2563eb" stroke="#93c5fd" stroke-width="1.2" />' +
        '<text x="' + step.pktX + '" y="31" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">' + escapeHtml(step.pktText) + "</text>" +

        /* 下半部分：快递信封拆装图 */
        '<rect x="12" y="154" width="736" height="118" rx="12" fill="#111827" stroke="#334155" stroke-width="1.5" />' +
        '<text x="26" y="173" fill="#f8fafc" font-size="12" font-weight="700">📬 快递信封拆装透视图（看这一跳信封怎么变）：</text>' +

        /* 1. 外层 MAC 信封 */
        '<rect x="24" y="182" width="258" height="80" rx="9" fill="' + step.macBg + '" stroke="' + step.macColor + '" stroke-width="2" ' + (current === 2 ? 'stroke-dasharray="5 3"' : "") + " />" +
        '<text x="36" y="200" fill="#fde68a" font-size="12" font-weight="700">' + escapeHtml(step.macTitle) + "</text>" +
        '<text x="36" y="218" fill="#f8fafc" font-size="11">' + escapeHtml(step.macSrc) + "</text>" +
        '<text x="36" y="235" fill="#ffffff" font-size="11" font-weight="700">' + escapeHtml(step.macDst) + "</text>" +
        '<text x="36" y="253" fill="#cbd5e1" font-size="10.5">' + escapeHtml(step.macNote) + "</text>" +

        /* 2. 内层 IP 地址单 */
        '<rect x="294" y="182" width="252" height="80" rx="9" fill="#172554" stroke="#3b82f6" stroke-width="1.6" />' +
        '<text x="306" y="200" fill="#93c5fd" font-size="12" font-weight="700">内层 IP 地址单（🔒 全程不变）</text>' +
        '<text x="306" y="219" fill="#e2e8f0" font-size="11">源 IP (寄件人): 192.168.1.10</text>' +
        '<text x="306" y="237" fill="#ffffff" font-size="11" font-weight="700">目的 IP (终极目标): 202.100.1.8</text>' +
        '<text x="306" y="253" fill="#93c5fd" font-size="10.5">无论过几台路由器，内层地址单不改</text>' +

        /* 3. 网页请求内容 */
        '<rect x="558" y="182" width="178" height="80" rx="9" fill="#2e1065" stroke="#8b5cf6" stroke-width="1.6" />' +
        '<text x="570" y="200" fill="#ddd6fe" font-size="12" font-weight="700">网页请求内容（包裹）</text>' +
        '<text x="570" y="222" fill="#f8fafc" font-size="11" font-weight="600">HTTP GET /index.html</text>' +
        '<text x="570" y="242" fill="#c4b5fd" font-size="10.5">“你好服务器，请把网页</text>' +
        '<text x="570" y="256" fill="#c4b5fd" font-size="10.5">首页发给我！”</text>' +
        "</svg>"
      );
    }

    function render() {
      var step = steps[current];
      var stepBtnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-step="' +
            idx +
            '">' +
            escapeHtml(s.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(step) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        "</span>" +
        step.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        stepBtnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (current > 0) {
            current -= 1;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (current < steps.length - 1) {
            current += 1;
            render();
          }
        });
      }
      var directBtns = containerEl.querySelectorAll("[data-step]");
      directBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-step"), 10);
          if (!isNaN(idx) && idx >= 0 && idx < steps.length) {
            current = idx;
            render();
          }
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
   * 图解 2：viz-ospf-handshake（OSPF 建邻居、同步 LSDB 地图、SPF 选路与断线秒切，4 步）
   * ------------------------------------------------------------------------ */
  function mountVizOspfHandshake(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. Hello 建邻居",
        explain:
          "<strong>互发 Hello 报文对暗号：</strong>路由器开机后谁也不认识谁。开启 OSPF 后，R1、R2、R3 顺着每根网线互发 <strong>Hello 问候包</strong>（核对区域号、报活时间等暗号）。一旦在对方的 Hello 名单里看到自己的名字，邻居关系立即升到 <strong><code>2-Way</code>（双向确认老铁）</strong>！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. 交换 LSA 拼地图",
        explain:
          "<strong>交换 LSA 路况小纸条，拼出完全相同的 LSDB 地图：</strong>OSPF 绝不道听途说传路由表，而是每台路由器亲自写<strong>「LSA 路况小纸条」</strong>（我连着谁、网速开销 Cost 是多少）。大家把纸条全部凑齐后，R1、R2、R3 脑海里都有了一张<strong>一模一样的 <code>LSDB 全网地图</code></strong>，状态进入 <strong><code>Full</code>（完全邻接）</strong>！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. SPF 算最优路",
        explain:
          "<strong>各自跑 SPF 导航算法：</strong>地图齐了，每台路由器以自己为起点运行 <strong>SPF（最短路径优先）算法</strong>。R1 算出来：直走底部万兆主线 <code>R1 → R3</code> 开销 Cost 只有 <code>1</code>；绕道 <code>R1 → R2 → R3</code> 开销是 <code>10 + 10 = 20</code>。于是把最快主线写进<strong>路由表</strong>，上方路径留作备胎！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. 断线秒切备线",
        explain:
          "<strong>主网线突然断掉！OSPF 秒发新 LSA 自动绕行：</strong>挖掘机把底部 <code>R1—R3</code> 主光纤挖断了！如果是<strong>静态路由</strong>，路由器只会往断口死磕导致原地断网；而 <strong>OSPF</strong> 立刻发出一张「主路已断」新 LSA，全网重算 SPF，<strong>毫秒级自动切到 <code>R1 → R2 → R3</code> 备用路线</strong>，员工刷网页毫无察觉！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      var isHello = idx === 0;
      var isLsdb = idx === 1;
      var isSpf = idx === 2;
      var isFailover = idx === 3;

      var mainColor = isSpf ? "#10b981" : isFailover ? "#ef4444" : "#38bdf8";
      var mainWidth = isSpf ? 5 : isFailover ? 3.5 : 3;
      var backupColor = isFailover ? "#10b981" : isSpf ? "#475569" : "#38bdf8";
      var backupWidth = isFailover ? 5 : isSpf ? 2 : 3;

      var leftCardTitle = "";
      var leftCardLine1 = "";
      var leftCardLine2 = "";
      var rightCardTitle = "";
      var rightCardLine1 = "";
      var rightCardLine2 = "";

      if (isHello) {
        leftCardTitle = "🤝 邻居关系表：2-Way (双向确认)";
        leftCardLine1 = "R1 ⇄ R2、R1 ⇄ R3、R2 ⇄ R3 暗号核对通过";
        leftCardLine2 = "每 10 秒发一次 Hello 保活，40 秒没动静判失联";
        rightCardTitle = "🧭 当前路由表状态";
        rightCardLine1 = "正在准备交换地图纸条 (LSA)...";
        rightCardLine2 = "还没开始计算最快路线";
      } else if (isLsdb) {
        leftCardTitle = "🗺️ LSDB 全网地图库：Full (三台 100% 同步)";
        leftCardLine1 = "纸条1: R1-R3(Cost=1) | 纸条2: R1-R2(Cost=10)";
        leftCardLine2 = "纸条3: R2-R3(Cost=10) + R3直连业务网 10.0.3.0/24";
        rightCardTitle = "💡 为什么传 LSA 而不是直接传路由？";
        rightCardLine1 = "人人手里有完整地图，自己算路绝不会绕圈死循环！";
        rightCardLine2 = "接下来准备启动 SPF 导航算法 →";
      } else if (isSpf) {
        leftCardTitle = "🧮 SPF 算法算路比拼 (R1 → R3)";
        leftCardLine1 = "✅ 主路线 R1 → R3：总开销 Cost = 1 (胜出!)";
        leftCardLine2 = "⏸️ 备路线 R1 → R2 → R3：总开销 Cost = 20 (待命)";
        rightCardTitle = "📋 R1 路由表最终采纳";
        rightCardLine1 = "去往 10.0.3.0/24 👉 下一跳直走 R3 (万兆主线)";
        rightCardLine2 = "平时走高速主线，备线安静候命不浪费";
      } else {
        leftCardTitle = "❌ 传统「静态路由」遇到断线";
        leftCardLine1 = "不会自动转弯！包裹全扔进断口，业务原地断网";
        leftCardLine2 = "只能等网管半夜爬起来手工改命令";
        rightCardTitle = "✅ OSPF 动态路由遇到断线";
        rightCardLine1 = "R1/R3 立即群发新 LSA → 重跑 SPF 秒切 R1→R2→R3";
        rightCardLine2 = "全自动自愈绕行，公司网络不断网！";
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 292" role="img" aria-label="OSPF 四步建邻居与自动绕行图解">' +
        /* 备用斜线 R1-R2 与 R2-R3 */
        '<line x1="170" y1="126" x2="312" y2="62" stroke="' + backupColor + '" stroke-width="' + backupWidth + '" ' + (isSpf ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<line x1="448" y1="62" x2="590" y2="126" stroke="' + backupColor + '" stroke-width="' + backupWidth + '" ' + (isSpf ? 'stroke-dasharray="6 4"' : "") + " />" +

        /* 底部主光纤 R1-R3 */
        '<line x1="196" y1="158" x2="564" y2="158" stroke="' + mainColor + '" stroke-width="' + mainWidth + '" ' + (isFailover ? 'stroke-dasharray="7 5"' : "") + " />" +

        /* 链路开销标签 */
        '<rect x="176" y="68" width="112" height="22" rx="6" fill="#0f172a" stroke="' + backupColor + '" />' +
        '<text x="232" y="83" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="600">千兆备线 Cost=10</text>' +
        '<rect x="472" y="68" width="112" height="22" rx="6" fill="#0f172a" stroke="' + backupColor + '" />' +
        '<text x="528" y="83" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="600">千兆备线 Cost=10</text>' +

        '<rect x="272" y="146" width="216" height="24" rx="7" fill="' + (isFailover ? "#450a0a" : "#0f172a") + '" stroke="' + mainColor + '" stroke-width="1.5" />' +
        '<text x="380" y="162" text-anchor="middle" fill="' + (isFailover ? "#fca5a5" : "#6ee7b7") + '" font-size="11.5" font-weight="700">' +
        (isFailover ? "⚡❌ 主光纤被挖断！链路 Down" : "⚡ 万兆主光纤 · Cost = 1 (最快)") +
        "</text>" +

        /* 步骤专属动态气泡 */
        (isHello
          ? '<rect x="318" y="112" width="124" height="22" rx="11" fill="#1d4ed8" />' +
            '<text x="380" y="127" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">👋 互发 Hello 对暗号</text>'
          : "") +
        (isLsdb
          ? '<rect x="292" y="110" width="176" height="24" rx="12" fill="#7c3aed" />' +
            '<text x="380" y="126" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">📝 互换 LSA 纸条拼全网地图</text>'
          : "") +
        (isSpf
          ? '<rect x="302" y="176" width="156" height="22" rx="11" fill="#059669" />' +
            '<text x="380" y="191" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">🚀 最优路线 R1 ➔ R3 通车!</text>'
          : "") +
        (isFailover
          ? '<rect x="284" y="92" width="192" height="24" rx="12" fill="#059669" stroke="#6ee7b7" />' +
            '<text x="380" y="108" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">🔄 新 LSA 触发秒切 R1➔R2➔R3!</text>'
          : "") +

        /* R2 顶部节点 */
        '<rect x="306" y="16" width="148" height="62" rx="10" fill="#1e293b" stroke="' + (isFailover ? "#10b981" : "#60a5fa") + '" stroke-width="2.2" />' +
        '<text x="380" y="40" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">📡 路由器 R2</text>' +
        '<text x="380" y="60" text-anchor="middle" fill="#93c5fd" font-size="11">' +
        (isFailover ? "✅ 已接管绕行流量!" : isLsdb || isSpf ? "🗺️ LSDB 已同步 (Full)" : "👋 Hello 邻居 2-Way") +
        "</text>" +

        /* R1 左侧节点 */
        '<rect x="32" y="122" width="164" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="114" y="146" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🏢 总部路由器 R1</text>' +
        '<text x="114" y="165" text-anchor="middle" fill="#93c5fd" font-size="11">起点 · Area 0</text>' +
        '<text x="114" y="182" text-anchor="middle" fill="#6ee7b7" font-size="10.5">' +
        (isHello ? "状态: 2-Way 互认" : "状态: Full 地图一致") +
        "</text>" +

        /* R3 右侧节点 */
        '<rect x="564" y="122" width="164" height="72" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="646" y="146" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ 业务区路由器 R3</text>' +
        '<text x="646" y="165" text-anchor="middle" fill="#6ee7b7" font-size="11">直连服务器 10.0.3.0/24</text>' +
        '<text x="646" y="182" text-anchor="middle" fill="#fcd34d" font-size="10.5">' +
        (isFailover ? "✅ 业务访问零中断!" : "目标网段所在地") +
        "</text>" +

        /* 底部双栏状态看板 */
        '<rect x="20" y="210" width="350" height="70" rx="10" fill="' + (isFailover ? "#3b0a12" : "#111827") + '" stroke="' + (isFailover ? "#f43f5e" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="34" y="230" fill="' + (isFailover ? "#fda4af" : "#93c5fd") + '" font-size="12" font-weight="700">' + escapeHtml(leftCardTitle) + "</text>" +
        '<text x="34" y="249" fill="#f8fafc" font-size="11">' + escapeHtml(leftCardLine1) + "</text>" +
        '<text x="34" y="267" fill="#cbd5e1" font-size="10.5">' + escapeHtml(leftCardLine2) + "</text>" +

        '<rect x="386" y="210" width="354" height="70" rx="10" fill="' + (isSpf || isFailover ? "#052e22" : "#111827") + '" stroke="' + (isSpf || isFailover ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="400" y="230" fill="' + (isSpf || isFailover ? "#6ee7b7" : "#fcd34d") + '" font-size="12" font-weight="700">' + escapeHtml(rightCardTitle) + "</text>" +
        '<text x="400" y="249" fill="#f8fafc" font-size="11">' + escapeHtml(rightCardLine1) + "</text>" +
        '<text x="400" y="267" fill="#cbd5e1" font-size="10.5">' + escapeHtml(rightCardLine2) + "</text>" +
        "</svg>"
      );
    }

    function render() {
      var step = steps[current];
      var stepBtnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-step="' +
            idx +
            '">' +
            escapeHtml(s.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        "</span>" +
        step.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        stepBtnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (current > 0) {
            current -= 1;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (current < steps.length - 1) {
            current += 1;
            render();
          }
        });
      }
      containerEl.querySelectorAll("[data-step]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-step"), 10);
          if (!isNaN(idx) && idx >= 0 && idx < steps.length) {
            current = idx;
            render();
          }
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
   * 图解 3：viz-ospf-areas（OSPF 多区域与特殊区域省流对比，4 模式切换）
   * ------------------------------------------------------------------------ */
  function mountVizOspfAreas(containerEl) {
    var modes = [
      {
        badge: "模式 1 / 4 · 普通区域",
        shortLabel: "普通区域 Normal",
        area2Label: "Area 2 分部 (普通 Normal)",
        area1Label: "Area 1 分部 (普通 Normal)",
        r3GateText: "🔓 不拦截：Type-3/4/5 全灌入",
        r3GateColor: "#ef4444",
        lsaBadges: [
          { text: "Type-1/2 本区 (2)", fill: "#1d4ed8", blocked: false },
          { text: "Type-3/4 跨区 (6)", fill: "#d97706", blocked: false },
          { text: "Type-5 外网 (6)", fill: "#dc2626", blocked: false }
        ],
        meterText: "14 / 6 条 爆满告警!",
        meterColor: "#ef4444",
        meterBg: "#450a0a",
        meterPct: 100,
        meterSub: "2 条本区 + 6 条跨区 + 6 条总部外网 Type-5 = 14 条，撑爆分部小路由器！",
        area1StatusTitle: "Area 1 (R4 — R5 本地专线)",
        area1StatusColor: "#f59e0b",
        area1Line1: "⚠️ 本地专线可通，但同样被总部 6 条 Type-5 洪水倒灌",
        area1Line2: "分部路由器内存同样吃紧",
        explain:
          "<strong>普通区域（Normal）不设防：</strong>总部 ASBR <code>R2</code> 引进的 6 条外部 <code>Type-5</code> 路由、跨区域 6 条 <code>Type-3/4</code> 路况，连同本区 2 条 <code>Type-1/2</code>，<strong>一共 14 条 LSA 毫无阻拦地灌进 Area 2 的老路由器 R1</strong>（内存安全上限仅 6 条），直接触发红灯爆满告警！"
      },
      {
        badge: "模式 2 / 4 · Stub 省流区",
        shortLabel: "Stub 省流区",
        area2Label: "Area 2 分部 (Stub 省流区)",
        area1Label: "Area 1 分部 (有本地 ASBR 禁设 Stub)",
        r3GateText: "🛡️ 拦 Type-4/5，改发 1 条默认",
        r3GateColor: "#f59e0b",
        lsaBadges: [
          { text: "Type-1/2 本区 (2)", fill: "#1d4ed8", blocked: false },
          { text: "Type-3 跨区+默认 (6)", fill: "#d97706", blocked: false },
          { text: "🚫 Type-5 外网已拦", fill: "#475569", blocked: true }
        ],
        meterText: "8 / 6 条 仍超标",
        meterColor: "#f59e0b",
        meterBg: "#451a03",
        meterPct: 74,
        meterSub: "已砍掉 6 条 Type-5 和 1 条 Type-4，改由 R3 发 1 条默认路由，但跨区 Type-3 仍有 5 条！",
        area1StatusTitle: "Area 1 为什么不能跟着开 Stub？",
        area1StatusColor: "#f59e0b",
        area1Line1: "⚠️ Stub 严禁内部存在本地 ASBR (R5)！",
        area1Line2: "若强开 Stub，R5 的本地外网专线就发不进来了",
        explain:
          "<strong>Stub（末节省流区）先砍外部大洪水：</strong>守门员 ABR <code>R3</code> 把总部的 6 条 <code>Type-5</code> 外网路由和 1 条 <code>Type-4</code> 统统挡在门外，只往 Area 2 塞一张<strong>「出外网全找我 R3」的 <code>Type-3</code> 默认路由 (<code>0.0.0.0/0</code>)</strong>。R1 内存立刻从 14 条降到 <strong>8 条</strong>，但跨区 <code>Type-3</code> 还在进，仍略超 6 条上限。"
      },
      {
        badge: "模式 3 / 4 · Totally Stub",
        shortLabel: "Totally Stub 极致省流",
        area2Label: "Area 2 分部 (Totally Stub)",
        area1Label: "Area 1 分部 (等待 NSSA 改造)",
        r3GateText: "🛡️🛡️ 连跨区 Type-3 也拦！只留默认",
        r3GateColor: "#10b981",
        lsaBadges: [
          { text: "Type-1/2 本区 (2)", fill: "#1d4ed8", blocked: false },
          { text: "🎫 仅1条默认 Type-3", fill: "#059669", blocked: false },
          { text: "🚫 Type-3/4/5 明细全拦", fill: "#475569", blocked: true }
        ],
        meterText: "3 / 6 条 清爽达标!",
        meterColor: "#10b981",
        meterBg: "#052e22",
        meterPct: 48,
        meterSub: "本区 2 条 Type-1/2 + 守门员 R3 给的 1 条默认路由 = 3 条！内存减负 78% 且全网照常互通！",
        area1StatusTitle: "Area 2 已完美达标！那 Area 1 呢？",
        area1StatusColor: "#93c5fd",
        area1Line1: "👉 点右侧「NSSA 本地外网特区」看带本地专线的分部",
        area1Line2: "如何既挡总部洪水、又保住自家专线！",
        explain:
          "<strong>Totally Stub（完全末节区 · 极致省流）：</strong>只需在守门员 ABR <code>R3</code> 上敲一句 <code>stub no-summary</code>，连其他分部的跨区 <code>Type-3</code> 明细也一并挡在门外！现在 R1 脑子里只记 <strong>2 条本区路况 + 1 条默认路由 = <code>3 / 6 条</code></strong>，绿灯清爽达标，去任何外网或分部直接找 R3 即可！"
      },
      {
        badge: "模式 4 / 4 · NSSA 本地外网特区",
        shortLabel: "NSSA 本地外网特区",
        area2Label: "Area 2 分部 (Totally Stub 达标)",
        area1Label: "✨ Area 1 (NSSA 本地外网特区)",
        r3GateText: "🛡️🛡️ Area 2 维持 3 条极致省流",
        r3GateColor: "#10b981",
        lsaBadges: [
          { text: "Type-1/2 本区 (2)", fill: "#1d4ed8", blocked: false },
          { text: "🎫 仅1条默认 Type-3", fill: "#059669", blocked: false },
          { text: "🟣 Area1: Type-7 ➔ Type-5", fill: "#7c3aed", blocked: false }
        ],
        meterText: "3 / 6 条 清爽达标!",
        meterColor: "#10b981",
        meterBg: "#052e22",
        meterPct: 48,
        meterSub: "Area 2 保持 3/6 条绿灯；Area 1 拦住总部 6 条 Type-5，同时放行本地 R5 专线！",
        area1StatusTitle: "✨ Area 1 开启 NSSA：两全其美！",
        area1StatusColor: "#a7f3d0",
        area1Line1: "① R4 挡住总部 6 条 Type-5 不进 Area 1",
        area1Line2: "② R5 本地专线穿「Type-7 马甲」进区，R4 翻译成 Type-5 传全网！",
        explain:
          "<strong>NSSA（Not-So-Stubby Area · 本地外网特区）：</strong>Area 1 的 <code>R5</code> 自己拉了一根合作方外网专线。如果设成 Stub 会把自家专线废掉！改设 <strong>NSSA</strong> 后：守门员 <code>R4</code> 照样拦住总部 6 条 <code>Type-5</code> 大洪水，同时特许本地 <code>R5</code> 用专属 <strong><code>Type-7 LSA</code></strong> 通告专线，走到 <code>R4</code> 门口再<strong>自动翻译成 <code>Type-5</code></strong> 分享给总部！"
      }
    ];

    var current = 0;

    function buildSvg(m, idx) {
      var isNssa = idx === 3;
      var badgesSvg = m.lsaBadges
        .map(function (b, i) {
          var bx = 22 + i * 150;
          return (
            '<g>' +
            '<rect x="' + bx + '" y="154" width="142" height="22" rx="11" fill="' + b.fill + '" opacity="' + (b.blocked ? "0.65" : "1") + '" />' +
            '<text x="' + (bx + 71) + '" y="169" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">' + escapeHtml(b.text) + "</text>" +
            "</g>"
          );
        })
        .join("");

      var barMaxW = 420;
      var barFillW = Math.round((barMaxW * m.meterPct) / 100);

      return (
        '<svg class="viz-svg" viewBox="0 0 760 302" role="img" aria-label="OSPF 特殊区域四模式流量拦截与内存占用图解">' +
        /* 三个区域背景框 */
        '<rect x="12" y="12" width="236" height="174" rx="12" fill="#0b1325" stroke="' + m.r3GateColor + '" stroke-width="1.8" />' +
        '<text x="24" y="31" fill="#93c5fd" font-size="11.5" font-weight="700">' + escapeHtml(m.area2Label) + "</text>" +

        '<rect x="254" y="12" width="252" height="174" rx="12" fill="#111827" stroke="#3b82f6" stroke-dasharray="5 4" stroke-width="1.6" />' +
        '<text x="380" y="31" text-anchor="middle" fill="#bfdbfe" font-size="11.5" font-weight="700">🏛️ Area 0 总部骨干区</text>' +

        '<rect x="512" y="12" width="236" height="174" rx="12" fill="' + (isNssa ? "#1e1038" : "#0b1325") + '" stroke="' + (isNssa ? "#a855f7" : "#475569") + '" stroke-width="' + (isNssa ? "2.4" : "1.6") + '" />' +
        '<text x="524" y="31" fill="' + (isNssa ? "#e9d5ff" : "#cbd5e1") + '" font-size="11.5" font-weight="700">' + escapeHtml(m.area1Label) + "</text>" +

        /* 连线：R1 — R3 — R2 — R4 — R5 */
        '<line x1="112" y1="92" x2="188" y2="92" stroke="' + m.r3GateColor + '" stroke-width="3.2" />' +
        '<line x1="280" y1="92" x2="326" y2="92" stroke="#60a5fa" stroke-width="3" />' +
        '<line x1="434" y1="92" x2="480" y2="92" stroke="#60a5fa" stroke-width="3" />' +
        '<line x1="572" y1="92" x2="634" y2="92" stroke="' + (isNssa ? "#c084fc" : "#64748b") + '" stroke-width="' + (isNssa ? "3.5" : "2.5") + '" />' +

        /* R1 (Area 2 分部老路由器) */
        '<rect x="22" y="58" width="90" height="68" rx="9" fill="#1e293b" stroke="' + m.meterColor + '" stroke-width="2.2" />' +
        '<text x="67" y="80" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📟 分部 R1</text>' +
        '<text x="67" y="98" text-anchor="middle" fill="#cbd5e1" font-size="10.5">老设备小内存</text>' +
        '<text x="67" y="114" text-anchor="middle" fill="' + m.meterColor + '" font-size="10.5" font-weight="700">上限 6 条</text>' +

        /* R3 (ABR 守门员，跨 Area 2 与 Area 0 边界) */
        '<rect x="188" y="54" width="92" height="76" rx="9" fill="#1e293b" stroke="' + m.r3GateColor + '" stroke-width="2.5" />' +
        '<text x="234" y="76" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ R3 (ABR)</text>' +
        '<text x="234" y="94" text-anchor="middle" fill="#fcd34d" font-size="10.5">Area 2 守门员</text>' +
        '<text x="234" y="112" text-anchor="middle" fill="#93c5fd" font-size="10">' + (idx === 0 ? "全部放行" : idx === 1 ? "stub 拦外网" : "no-summary") + "</text>" +

        /* R3 门卫横幅 */
        '<rect x="134" y="133" width="196" height="18" rx="9" fill="#0f172a" stroke="' + m.r3GateColor + '" />' +
        '<text x="232" y="146" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + escapeHtml(m.r3GateText) + "</text>" +

        /* R2 (Area 0 总部 ASBR) */
        '<rect x="326" y="54" width="108" height="76" rx="9" fill="#1e293b" stroke="#60a5fa" stroke-width="2" />' +
        '<text x="380" y="76" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">☁️ R2 (ASBR)</text>' +
        '<text x="380" y="94" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="600">引进 6 条外网</text>' +
        '<text x="380" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10">(Type-5 源头)</text>' +

        /* R4 (Area 1 ABR，跨 Area 0 与 Area 1 边界) */
        '<rect x="480" y="54" width="92" height="76" rx="9" fill="#1e293b" stroke="' + (isNssa ? "#c084fc" : "#64748b") + '" stroke-width="2.2" />' +
        '<text x="526" y="76" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ R4 (ABR)</text>' +
        '<text x="526" y="94" text-anchor="middle" fill="#e9d5ff" font-size="10.5">' + (isNssa ? "7转5 翻译官!" : "Area 1 边界") + "</text>" +
        '<text x="526" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (isNssa ? "拦总部 Type-5" : "普通转发") + "</text>" +

        /* R5 (Area 1 本地 ASBR) */
        '<rect x="634" y="54" width="104" height="76" rx="9" fill="#1e293b" stroke="' + (isNssa ? "#a855f7" : "#64748b") + '" stroke-width="2" />' +
        '<text x="686" y="76" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔌 R5 (ASBR)</text>' +
        '<text x="686" y="94" text-anchor="middle" fill="#c4b5fd" font-size="10.5">本地合作专线</text>' +
        '<text x="686" y="112" text-anchor="middle" fill="#6ee7b7" font-size="10">' + (isNssa ? "发 Type-7 进区" : "10.0.5.0/24") + "</text>" +

        /* Area 1 NSSA 翻译标签 */
        (isNssa
          ? '<rect x="492" y="152" width="244" height="24" rx="11" fill="#581c87" stroke="#d8b4fe" />' +
            '<text x="614" y="168" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">🔄 R5 发 Type-7 ➔ R4 翻译成 Type-5 送总部!</text>'
          : '<rect x="518" y="154" width="216" height="20" rx="10" fill="#1e293b" stroke="#475569" />' +
            '<text x="626" y="168" text-anchor="middle" fill="#cbd5e1" font-size="10.5">🔌 分部自带本地外网专线 (R5)</text>') +

        /* Area 2 底部彩色 LSA 流向胶囊 */
        badgesSvg +

        /* 底部左卡：R1 LSDB 内存实时进度条 */
        '<rect x="12" y="196" width="458" height="94" rx="11" fill="' + m.meterBg + '" stroke="' + m.meterColor + '" stroke-width="1.8" />' +
        '<text x="26" y="217" fill="#f8fafc" font-size="12" font-weight="700">📊 R1 实时 LSDB 内存占用表：</text>' +
        '<text x="454" y="217" text-anchor="end" fill="' + m.meterColor + '" font-size="13" font-weight="800">' + escapeHtml(m.meterText) + "</text>" +
        '<rect x="26" y="228" width="' + barMaxW + '" height="16" rx="8" fill="#0f172a" stroke="#334155" />' +
        '<rect x="26" y="228" width="' + barFillW + '" height="16" rx="8" fill="' + m.meterColor + '" />' +
        /* 安全上限刻度线 (6条对应约 52% 处) */
        '<line x1="244" y1="224" x2="244" y2="248" stroke="#f8fafc" stroke-width="2" stroke-dasharray="2 2" />' +
        '<text x="244" y="260" text-anchor="middle" fill="#cbd5e1" font-size="10">▲ 安全上限 (6条)</text>' +
        '<text x="26" y="279" fill="#e2e8f0" font-size="10.5">' + escapeHtml(m.meterSub) + "</text>" +

        /* 底部右卡：Area 1 状态说明 */
        '<rect x="482" y="196" width="266" height="94" rx="11" fill="#111827" stroke="' + (isNssa ? "#a855f7" : "#334155") + '" stroke-width="1.6" />' +
        '<text x="496" y="219" fill="' + m.area1StatusColor + '" font-size="12" font-weight="700">' + escapeHtml(m.area1StatusTitle) + "</text>" +
        '<text x="496" y="244" fill="#f8fafc" font-size="11">' + escapeHtml(m.area1Line1) + "</text>" +
        '<text x="496" y="266" fill="#cbd5e1" font-size="10.5">' + escapeHtml(m.area1Line2) + "</text>" +
        "</svg>"
      );
    }

    function render() {
      var m = modes[current];
      var modeBtnsHtml = modes
        .map(function (item, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-mode="' +
            idx +
            '">' +
            escapeHtml(item.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(m, current) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(m.badge) +
        "</span>" +
        m.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一种</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一种 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        modeBtnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (current > 0) {
            current -= 1;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (current < modes.length - 1) {
            current += 1;
            render();
          }
        });
      }
      containerEl.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-mode"), 10);
          if (!isNaN(idx) && idx >= 0 && idx < modes.length) {
            current = idx;
            render();
          }
        });
      });
    }

    render();
  }

  /* ========================================================================
   * 第二部分：零惩罚手把手实验 (③ 练 · 手把手实验)
   * ======================================================================== */

  function renderMissionListHtml(missions) {
    return (
      '<div class="lab-mission-list">' +
      missions
        .map(function (m, idx) {
          return (
            '<div class="mission-item' +
            (m.done ? " done" : "") +
            '">' +
            '<span class="mission-check">' +
            (m.done ? "✅" : "⬜") +
            "</span>" +
            "<span><strong>任务 " +
            (idx + 1) +
            "：</strong>" +
            escapeHtml(m.text) +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------------
   * 实验 1：lab-ip-gateway（同网段直达 vs 跨网段网关排错）
   * ------------------------------------------------------------------------ */
  function mountLabIpGateway(containerEl, onAllMissionsDone) {
    var state = {
      pc2Ip: "192.168.2.20/24",
      pc2Gw: "empty",
      lastTest: "idle", // "idle" | "printer-ok" | "bad-subnet" | "empty-gw" | "wrong-gw" | "cross-ok"
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>欢迎来到零惩罚排错实验室！</strong>先点一下「从 PC1 Ping 同办公室打印机」，或者直接试试「跨网段 Ping PC2」，看看数据包在真实网络里会怎么走。",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        {
          done: false,
          text: "点一次「同网段 Ping 打印机」，观察为什么同网段根本不需要找网关路由器。"
        },
        {
          done: false,
          text: "体验一次「配错网关或网段」时跨网段 Ping 卡在哪一步，看懂报错原因。"
        },
        {
          done: false,
          text: "把 PC2 的 IP 和网关都调对，成功实现跨办公室互通！"
        }
      ]
    };

    function checkCompletion() {
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var ipOk = state.pc2Ip === "192.168.2.20/24";
      var gwOk = state.pc2Gw === "192.168.2.1";
      var gwText =
        state.pc2Gw === "empty"
          ? "未填写 / 空"
          : state.pc2Gw === "192.168.1.1"
          ? "192.168.1.1 (隔壁门!)"
          : "192.168.2.1 (本区门)";

      var isPrinter = state.lastTest === "printer-ok";
      var isCrossOk = state.lastTest === "cross-ok";
      var isCrossErr =
        state.lastTest === "bad-subnet" ||
        state.lastTest === "empty-gw" ||
        state.lastTest === "wrong-gw";

      var linkPcSw = isPrinter || isCrossOk || isCrossErr ? "#10b981" : "#475569";
      var linkSwPrn = isPrinter ? "#10b981" : "#475569";
      var linkSwR1 = isCrossOk || isCrossErr ? "#10b981" : "#475569";
      var linkR1Pc2 =
        isCrossOk
          ? "#10b981"
          : state.lastTest === "bad-subnet"
          ? "#ef4444"
          : state.lastTest === "empty-gw" || state.lastTest === "wrong-gw"
          ? "#f59e0b"
          : "#475569";

      var bannerBg = "#1e293b";
      var bannerStroke = "#334155";
      var bannerText = "💡 点击下方按钮发射测试数据包，实时观察去程与回程路线";
      if (isPrinter) {
        bannerBg = "#064e3b";
        bannerStroke = "#10b981";
        bannerText = "✅ 同网段直达：PC1 (1.10) ➔ 交换机 SW1 ➔ 打印机 (1.50)，全程没麻烦路由器 R1！";
      } else if (state.lastTest === "bad-subnet") {
        bannerBg = "#450a0a";
        bannerStroke = "#ef4444";
        bannerText = "❌ 卡在 R1 右口：R1 在 192.168.2.0/24 办公室找人，但 PC2 填成了 9.20 外星球网段！";
      } else if (state.lastTest === "empty-gw") {
        bannerBg = "#451a03";
        bannerStroke = "#f59e0b";
        bannerText = "⚠️ 去程送达、回程卡死在 PC2：PC2 收到包想回信给 1.10，却没填默认网关，找不到大门！";
      } else if (state.lastTest === "wrong-gw") {
        bannerBg = "#451a03";
        bannerStroke = "#f59e0b";
        bannerText = "⚠️ 去程送达、回程卡死在 PC2：PC2 在 2.0 房间却把网关填成隔壁 1.1，自己连网关都够不着！";
      } else if (isCrossOk) {
        bannerBg = "#064e3b";
        bannerStroke = "#10b981";
        bannerText = "🎉 跨网段往返全通：PC1 ⇄ SW1 ⇄ 路由器 R1 (1.1 / 2.1) ⇄ PC2 (2.20)，0% 丢包！";
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 266" role="img" aria-label="IP与默认网关排错实验拓扑图">' +
        /* 顶部实时路径横幅 */
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + bannerBg + '" stroke="' + bannerStroke + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(bannerText) + "</text>" +

        /* 办公室 A 与 办公室 B 区域框 */
        '<rect x="14" y="48" width="310" height="206" rx="12" fill="#0b1325" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="26" y="68" fill="#93c5fd" font-size="11.5" font-weight="700">🏠 办公室 A (192.168.1.0/24)</text>' +

        '<rect x="514" y="48" width="232" height="206" rx="12" fill="#0b1325" stroke="' + (ipOk && gwOk ? "#10b981" : "#1e3a8a") + '" stroke-dasharray="5 4" />' +
        '<text x="526" y="68" fill="#6ee7b7" font-size="11.5" font-weight="700">🏢 办公室 B (192.168.2.0/24)</text>' +

        /* 连线 */
        '<line x1="158" y1="114" x2="198" y2="142" stroke="' + linkPcSw + '" stroke-width="' + (linkPcSw !== "#475569" ? 4 : 2.5) + '" />' +
        '<line x1="158" y1="202" x2="198" y2="166" stroke="' + linkSwPrn + '" stroke-width="' + (isPrinter ? 4.5 : 2.5) + '" />' +
        '<line x1="308" y1="154" x2="344" y2="154" stroke="' + linkSwR1 + '" stroke-width="' + (linkSwR1 !== "#475569" ? 4 : 2.5) + '" />' +
        '<line x1="494" y1="154" x2="544" y2="154" stroke="' + linkR1Pc2 + '" stroke-width="' + (linkR1Pc2 !== "#475569" ? 4 : 2.5) + '" ' + (isCrossErr ? 'stroke-dasharray="6 4"' : "") + " />" +

        /* PC1 */
        '<rect x="26" y="78" width="132" height="72" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="92" y="99" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 办公室 A · PC1</text>' +
        '<text x="92" y="118" text-anchor="middle" fill="#93c5fd" font-size="11">IP: 192.168.1.10/24</text>' +
        '<text x="92" y="136" text-anchor="middle" fill="#cbd5e1" font-size="10.5">网关: 192.168.1.1 ✅</text>' +

        /* 打印机 */
        '<rect x="26" y="168" width="132" height="72" rx="9" fill="#1e293b" stroke="' + (isPrinter ? "#10b981" : "#475569") + '" stroke-width="' + (isPrinter ? 2.8 : 1.6) + '" />' +
        '<text x="92" y="190" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🖨️ 本室打印机</text>' +
        '<text x="92" y="209" text-anchor="middle" fill="#6ee7b7" font-size="11">IP: 192.168.1.50/24</text>' +
        '<text x="92" y="226" text-anchor="middle" fill="#cbd5e1" font-size="10.5">与 PC1 同在 1.0 网段</text>' +

        /* SW1 */
        '<rect x="198" y="122" width="110" height="64" rx="9" fill="#1e293b" stroke="#60a5fa" stroke-width="1.8" />' +
        '<text x="253" y="149" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔀 交换机 SW1</text>' +
        '<text x="253" y="169" text-anchor="middle" fill="#cbd5e1" font-size="10.5">二层同网段直转</text>' +

        /* 路由器 R1 */
        '<rect x="344" y="100" width="150" height="108" rx="10" fill="#1e293b" stroke="' + (isPrinter ? "#475569" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="419" y="123" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌐 路由器 R1</text>' +
        '<text x="419" y="144" text-anchor="middle" fill="#93c5fd" font-size="10.5">GE0/0/1 (左大门):</text>' +
        '<text x="419" y="159" text-anchor="middle" fill="#bfdbfe" font-size="11" font-weight="700">192.168.1.1/24</text>' +
        '<text x="419" y="178" text-anchor="middle" fill="#6ee7b7" font-size="10.5">GE0/0/2 (右大门):</text>' +
        '<text x="419" y="193" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">192.168.2.1/24</text>' +
        (isPrinter
          ? '<rect x="352" y="72" width="134" height="20" rx="10" fill="#334155" />' +
            '<text x="419" y="86" text-anchor="middle" fill="#e2e8f0" font-size="10.5">😴 同网段不用找我!</text>'
          : "") +

        /* PC2 */
        '<rect x="544" y="96" width="186" height="116" rx="10" fill="#1e293b" stroke="' + (ipOk && gwOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="637" y="120" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 办公室 B · PC2</text>' +
        '<text x="637" y="144" text-anchor="middle" fill="' + (ipOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">IP: ' + escapeHtml(state.pc2Ip) + (ipOk ? " ✅" : " ❌") + "</text>" +
        '<text x="637" y="168" text-anchor="middle" fill="' + (gwOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11" font-weight="700">网关: ' + escapeHtml(gwText) + (gwOk ? " ✅" : " ⚠️") + "</text>" +
        '<text x="637" y="194" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' +
        (ipOk && gwOk ? "✨ 配置完全正确！" : "👇 请在下方调整配置并测试") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var pc2CleanIp = state.pc2Ip.split("/")[0];
      var pc2GwDisplay = state.pc2Gw === "empty" ? "<未配置>" : state.pc2Gw;
      return (
        "# 华为路由器 R1 真实配置（为两个办公室分别开启网关大门）\n" +
        "<Huawei> system-view\n" +
        "[Huawei] sysname R1\n" +
        "[R1] interface GigabitEthernet0/0/1\n" +
        "[R1-GigabitEthernet0/0/1] description To-Office-A-LAN\n" +
        "[R1-GigabitEthernet0/0/1] ip address 192.168.1.1 255.255.255.0\n" +
        "[R1-GigabitEthernet0/0/1] quit\n" +
        "[R1] interface GigabitEthernet0/0/2\n" +
        "[R1-GigabitEthernet0/0/2] description To-Office-B-LAN\n" +
        "[R1-GigabitEthernet0/0/2] ip address 192.168.2.1 255.255.255.0\n" +
        "[R1-GigabitEthernet0/0/2] quit\n\n" +
        "# 当前你在实验面板为 PC2 填写的参数：\n" +
        "# PC2 IPv4 地址: " + pc2CleanIp + "   子网掩码: 255.255.255.0   默认网关: " + pc2GwDisplay + "\n" +
        "<R1> display ip interface brief\n" +
        "Interface                   IP Address/Mask      Physical   Protocol\n" +
        "GigabitEthernet0/0/1        192.168.1.1/24       up         up\n" +
        "GigabitEthernet0/0/2        192.168.2.1/24       up         up"
      );
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) {
        state.cliOpen = detailsEl.open;
      }

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        "      <h4>① 办公室 B · PC2 的 IP 地址</h4>" +
        '      <select data-ctrl="pc2-ip" aria-label="选择 PC2 的 IP 地址">' +
        '        <option value="192.168.2.20/24"' + (state.pc2Ip === "192.168.2.20/24" ? " selected" : "") + ">192.168.2.20/24 (正确网段)</option>" +
        '        <option value="192.168.9.20/24"' + (state.pc2Ip === "192.168.9.20/24" ? " selected" : "") + ">192.168.9.20/24 (填错网段)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 办公室 B · PC2 的默认网关</h4>" +
        '      <select data-ctrl="pc2-gw" aria-label="选择 PC2 的默认网关">' +
        '        <option value="empty"' + (state.pc2Gw === "empty" ? " selected" : "") + ">未填写 / 空</option>" +
        '        <option value="192.168.1.1"' + (state.pc2Gw === "192.168.1.1" ? " selected" : "") + ">192.168.1.1 (填成了隔壁大门)</option>" +
        '        <option value="192.168.2.1"' + (state.pc2Gw === "192.168.2.1" ? " selected" : "") + ">192.168.2.1 (正确本区大门)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 发射测试包 (Ping 验证)</h4>" +
        '      <button type="button" class="lab-ctrl-btn" data-act="ping-printer">📨 从 PC1 Ping 同办公室打印机 (192.168.1.50)</button>' +
        '      <button type="button" class="lab-ctrl-btn action" data-act="ping-pc2">🚀 从 PC1 跨网段 Ping PC2</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' +
        (state.feedbackTone ? " " + state.feedbackTone : "") +
        '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' +
        (state.cliOpen ? " open" : "") +
        ">" +
        "  <summary>👀 好奇华为路由器上怎么配？点此展开真实命令对照</summary>" +
        '  <pre class="cli-pre">' +
        escapeHtml(buildCliText()) +
        "</pre>" +
        "</details>";

      var ipSel = containerEl.querySelector('[data-ctrl="pc2-ip"]');
      var gwSel = containerEl.querySelector('[data-ctrl="pc2-gw"]');
      if (ipSel) {
        ipSel.addEventListener("change", function () {
          state.pc2Ip = ipSel.value;
          state.lastTest = "idle";
          state.feedbackTone = "";
          state.feedbackHtml =
            "🔧 已把 PC2 的 IP 改为 <code>" +
            escapeHtml(state.pc2Ip) +
            "</code>。点一下 <strong>「🚀 从 PC1 跨网段 Ping PC2」</strong> 验证看看效果吧！";
          render();
        });
      }
      if (gwSel) {
        gwSel.addEventListener("change", function () {
          state.pc2Gw = gwSel.value;
          state.lastTest = "idle";
          state.feedbackTone = "";
          var label =
            state.pc2Gw === "empty"
              ? "未填写 / 空"
              : state.pc2Gw;
          state.feedbackTone = "";
          state.feedbackHtml =
            "🔧 已把 PC2 的默认网关改为 <code>" +
            escapeHtml(label) +
            "</code>。现在点 <strong>「🚀 从 PC1 跨网段 Ping PC2」</strong> 测一下往返通不通！";
          render();
        });
      }

      var btnPrinter = containerEl.querySelector('[data-act="ping-printer"]');
      if (btnPrinter) {
        btnPrinter.addEventListener("click", function () {
          state.lastTest = "printer-ok";
          state.missions[0].done = true;
          state.feedbackTone = "ok";
          state.feedbackHtml =
            "✅ <strong>同网段 Ping 打印机秒通（0ms）！</strong>发现了吗？PC1 (<code>192.168.1.10</code>) 和打印机 (<code>192.168.1.50</code>) 前三段都是 <code>192.168.1</code>，属于<strong>同一个办公室局域网</strong>。PC1 直接通过交换机把包递给打印机，<strong>根本不会去找网关路由器 R1</strong>！（哪怕路由器关机了，同办公室照样能打印！）";
          checkCompletion();
          render();
        });
      }

      var btnPc2 = containerEl.querySelector('[data-act="ping-pc2"]');
      if (btnPc2) {
        btnPc2.addEventListener("click", function () {
          if (state.pc2Ip !== "192.168.2.20/24") {
            state.lastTest = "bad-subnet";
            state.missions[1].done = true;
            state.feedbackTone = "err";
            state.feedbackHtml =
              "🔍 <strong>排错现场（网段填错）：Request timed out！</strong><br>原因大白话：路由器 R1 右边接口管辖的是 <code>192.168.2.0/24</code> 办公室，可 PC2 却给自己填了 <code>192.168.9.20/24</code>！就像整栋楼都是 2 号楼，你非把门牌写成 9 号楼，邮递员到了门口喊破嗓子也找不到你。快把 PC2 的 IP 调回 <code>192.168.2.20/24</code> 吧！";
          } else if (state.pc2Gw === "empty") {
            state.lastTest = "empty-gw";
            state.missions[1].done = true;
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "🔍 <strong>排错现场（有去无回！漏填默认网关）：</strong><br>超经典的真实故障！<strong>其实 PC1 发出的包已经成功送达 PC2 了</strong>，但 Ping 必须「有去有回」才算通！PC2 想给 <code>192.168.1.10</code> 回信时，发现对方在外网段，低头一看自己<strong>没填默认网关</strong>，不知道办公室大门在哪，回包直接憋死在本地！";
          } else if (state.pc2Gw === "192.168.1.1") {
            state.lastTest = "wrong-gw";
            state.missions[1].done = true;
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "🔍 <strong>排错现场（网关填成了隔壁房间的大门）：</strong><br>PC2 自己住在 <code>192.168.2.0/24</code>（办公室 B），却把默认网关填成了 <code>192.168.1.1</code>（办公室 A 的左大门）！<strong>铁律：电脑的默认网关必须跟自己在同一个网段</strong>，否则你连大门都够不着，回程包照样发不出去！";
          } else {
            state.lastTest = "cross-ok";
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            var extraTip = !state.missions[1].done
              ? "（💡 小提示：你一次就配对啦！不妨故意把网关改错再点一次 Ping，亲眼看看故障卡在哪一步，就能顺手点亮任务 2 哦！）"
              : !state.missions[0].done
              ? "（💡 小提示：别忘了再点一次「Ping 同办公室打印机」对比一下，就能全部通关啦！）"
              : "🎉 恭喜！本实验 3 个任务全部达成！";
            state.feedbackHtml =
              "🎉 <strong>跨办公室 Ping 完全打通（Reply from 192.168.2.20: time=1ms）！</strong><br>去程：PC1 交给左大门 <code>192.168.1.1</code> ➔ 路由器 R1 查表转给 PC2；回程：PC2 交给自己的右大门 <code>192.168.2.1</code> ➔ R1 转回 PC1，往返丝滑闭环！" +
              extraTip;
          }
          checkCompletion();
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
   * 实验 2：lab-dr-silent（OSPF 班长 DR 非抢占选举 + 静默接口防呆）
   * ------------------------------------------------------------------------ */
  function mountLabDrSilent(containerEl, onAllMissionsDone) {
    var state = {
      r4Prio: 1, // 1 | 255
      allZero: false, // 是否开启“全员优先级设 0”趣味测试
      activeDr: "R1", // "R1" | "R4" | "NONE"
      silentServer: false, // GE0/0/2 接财务服务器
      silentTransit: false, // GE0/0/1 接骨干交换机
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>当前网络有两处隐患：</strong>① 性能最差的老路由器 <code>R1</code> 占着班长 DR 位置；② 核心路由器 <code>R4</code> 正每 10 秒往财务服务器乱发 Hello 报文。请按上方 3 个任务一步步优化！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        {
          done: false,
          text: "把 R4 接服务器口 (GE0/0/2) 设为静默接口（消除乱发 Hello 告警，且服务器网段保持在线）。"
        },
        {
          done: false,
          text: "把核心路由器 R4 优先级调到 255（观察重启前老班长 R1 依然在位，亲眼验证「DR 非抢占」）。"
        },
        {
          done: false,
          text: "点击「重启 OSPF 进程重新选举」，让 R4 正式当选新班长 DR，全网健康绿灯！"
        }
      ]
    };

    function evaluateMission3() {
      if (state.activeDr === "R4" && state.silentServer && !state.silentTransit && !state.allZero) {
        state.missions[2].done = true;
      }
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var r1PrioShow = state.allZero ? 0 : 100;
      var r3PrioShow = state.allZero ? 0 : 1;
      var r4PrioShow = state.allZero ? 0 : state.r4Prio;

      var r1IsDr = state.activeDr === "R1";
      var r4IsDr = state.activeDr === "R4";
      var noDr = state.activeDr === "NONE";

      var transitBroken = state.silentTransit;
      var transitColor = transitBroken ? "#ef4444" : r4IsDr ? "#10b981" : "#38bdf8";
      var serverColor = state.silentServer ? "#10b981" : "#f59e0b";

      var statusBannerBg = "#1e293b";
      var statusBannerStroke = "#334155";
      var statusBannerText = "👑 当前班长 DR：老旧路由器 R1 (负担过重) | ⚠️ R4 正在向财务服务器乱发 Hello 报文";

      if (transitBroken) {
        statusBannerBg = "#450a0a";
        statusBannerStroke = "#ef4444";
        statusBannerText = "🚨 严重事故：R4 的路由器互联口 GE0/0/1 被设为静默，嘴被捂住无法发 Hello，邻居直接断开！";
      } else if (noDr) {
        statusBannerBg = "#451a03";
        statusBannerStroke = "#f59e0b";
        statusBannerText = "🧪 全员优先级=0 弃权现场：无人当选 DR/BDR！全网邻居永远卡在 2-Way，没法同步 LSDB！";
      } else if (r4IsDr && state.silentServer) {
        statusBannerBg = "#064e3b";
        statusBannerStroke = "#10b981";
        statusBannerText = "✅ 全网 100% 健康绿灯：高性能核心 R4 担任班长 DR，财务服务器安静零骚扰且全网可达！";
      } else if (r4IsDr && !state.silentServer) {
        statusBannerBg = "#1e3a8a";
        statusBannerStroke = "#60a5fa";
        statusBannerText = "👑 核心 R4 已当选新班长 DR！但右侧财务服务器口 GE0/0/2 还在乱发 Hello 告警哦";
      } else if (state.r4Prio === 255 && r1IsDr) {
        statusBannerBg = "#3b2506";
        statusBannerStroke = "#f59e0b";
        statusBannerText = "👀 非抢占验证中：R4 优先级已改 255，但老班长 R1 仍在任！需点「重启 OSPF 进程」才会重选";
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 282" role="img" aria-label="OSPF DR选举与静默接口实验拓扑图">' +
        /* 顶部状态条 */
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + statusBannerBg + '" stroke="' + statusBannerStroke + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(statusBannerText) + "</text>" +

        /* 连线：R1-SW, R3-SW, SW-R4(GE0/0/1), R4(GE0/0/2)-Server */
        '<line x1="202" y1="98" x2="250" y2="142" stroke="#60a5fa" stroke-width="2.8" />' +
        '<line x1="202" y1="214" x2="250" y2="170" stroke="#60a5fa" stroke-width="2.8" />' +
        '<line x1="376" y1="156" x2="438" y2="156" stroke="' + transitColor + '" stroke-width="' + (transitBroken ? 4 : 3.5) + '" ' + (transitBroken ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<line x1="600" y1="156" x2="636" y2="156" stroke="' + serverColor + '" stroke-width="3.5" />' +

        /* R1 老旧弱路由器 */
        '<rect x="20" y="54" width="182" height="88" rx="10" fill="#1e293b" stroke="' + (r1IsDr ? "#f59e0b" : "#475569") + '" stroke-width="' + (r1IsDr ? 2.6 : 1.6) + '" />' +
        '<text x="111" y="77" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🐢 老旧弱路由器 R1</text>' +
        '<text x="111" y="97" text-anchor="middle" fill="#cbd5e1" font-size="11">当前优先级: ' + r1PrioShow + (r1PrioShow === 0 ? " (弃权)" : "") + "</text>" +
        '<rect x="40" y="108" width="142" height="22" rx="11" fill="' + (r1IsDr ? "#b45309" : noDr ? "#475569" : "#1e3a8a") + '" />' +
        '<text x="111" y="123" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">' +
        (r1IsDr ? "👑 当前班长 DR (吃力)" : noDr ? "🙅 2-Way (无 DR)" : "🛡️ 退居副班长 BDR") +
        "</text>" +

        /* R3 普通路由器 */
        '<rect x="20" y="172" width="182" height="84" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.6" />' +
        '<text x="111" y="196" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📡 普通路由器 R3</text>' +
        '<text x="111" y="216" text-anchor="middle" fill="#cbd5e1" font-size="11">当前优先级: ' + r3PrioShow + (r3PrioShow === 0 ? " (弃权)" : "") + "</text>" +
        '<text x="111" y="238" text-anchor="middle" fill="#94a3b8" font-size="11">' +
        (noDr ? "🙅 卡在 2-Way 状态" : r1IsDr ? "🛡️ 副班长 BDR" : "普通组员 DROther") +
        "</text>" +

        /* 中央骨干交换机 */
        '<rect x="250" y="118" width="126" height="76" rx="10" fill="#111827" stroke="#60a5fa" stroke-width="2" />' +
        '<text x="313" y="145" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔀 骨干交换机</text>' +
        '<text x="313" y="164" text-anchor="middle" fill="#93c5fd" font-size="10.5">广播型以太网</text>' +
        '<text x="313" y="180" text-anchor="middle" fill="#cbd5e1" font-size="10">需选班长 DR 统筹</text>' +

        /* GE0/0/1 互联口状态标签 */
        '<rect x="374" y="118" width="68" height="22" rx="6" fill="' + (transitBroken ? "#7f1d1d" : "#0f172a") + '" stroke="' + transitColor + '" />' +
        '<text x="408" y="133" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">' +
        (transitBroken ? "❌ 已静默断连" : "GE0/0/1") +
        "</text>" +

        /* R4 高性能核心路由器 */
        '<rect x="438" y="92" width="162" height="128" rx="10" fill="#1e293b" stroke="' + (transitBroken ? "#ef4444" : r4IsDr ? "#10b981" : "#38bdf8") + '" stroke-width="2.6" />' +
        '<text x="519" y="115" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🚀 核心路由器 R4</text>' +
        '<text x="519" y="135" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">配置优先级: ' + r4PrioShow + (r4PrioShow === 255 ? " (最高)" : r4PrioShow === 0 ? " (弃权)" : " (默认)") + "</text>" +
        '<rect x="452" y="146" width="134" height="24" rx="12" fill="' + (transitBroken ? "#991b1b" : r4IsDr ? "#059669" : "#334155") + '" />' +
        '<text x="519" y="162" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">' +
        (transitBroken ? "🔌 邻居已断开 Down" : r4IsDr ? "👑 新任班长 DR!" : noDr ? "🙅 2-Way (无 DR)" : "组员 DROther") +
        "</text>" +
        '<text x="519" y="192" text-anchor="middle" fill="' + (state.r4Prio === 255 && r1IsDr && !transitBroken && !state.allZero ? "#fcd34d" : "#cbd5e1") + '" font-size="10.5">' +
        (transitBroken
          ? "⚠️ 互联口被捂嘴！"
          : state.r4Prio === 255 && r1IsDr && !state.allZero
          ? "⏳ 待重启后接任班长"
          : r4IsDr
          ? "✨ 算力强劲，统筹全网"
          : "性能最强，适合当班长") +
        "</text>" +

        /* GE0/0/2 服务器口标签 */
        '<rect x="596" y="118" width="46" height="22" rx="6" fill="#0f172a" stroke="' + serverColor + '" />' +
        '<text x="619" y="133" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">GE0/0/2</text>' +

        /* 财务服务器 */
        '<rect x="636" y="100" width="112" height="112" rx="10" fill="#1e293b" stroke="' + serverColor + '" stroke-width="2.2" />' +
        '<text x="692" y="124" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💼 财务服务器</text>' +
        '<text x="692" y="143" text-anchor="middle" fill="#6ee7b7" font-size="10.5">10.0.4.0/24</text>' +
        '<text x="692" y="166" text-anchor="middle" fill="' + (state.silentServer ? "#6ee7b7" : "#fcd34d") + '" font-size="10.5" font-weight="700">' +
        (state.silentServer ? "🔇 零 Hello 骚扰" : "⚠️ 被 Hello 轰炸!") +
        "</text>" +
        '<text x="692" y="186" text-anchor="middle" fill="#a7f3d0" font-size="10">网段路由照常通告 ✅</text>' +
        "</svg>"
      );
    }

    function buildCliText() {
      var prioVal = state.allZero ? 0 : state.r4Prio;
      var lines = [
        "# 华为路由器 R4 真实 OSPF 优化配置对照",
        "[R4] ospf 1 router-id 4.4.4.4"
      ];
      if (state.silentServer) {
        lines.push("[R4-ospf-1] silent-interface GigabitEthernet0/0/2   # ✅ 正确：对服务器口闭嘴不发 Hello，直连网段照常宣告");
      } else {
        lines.push("# [待优化] 尚未配置 silent-interface GigabitEthernet0/0/2（当前每 10s 向服务器发无用 Hello）");
      }
      if (state.silentTransit) {
        lines.push("[R4-ospf-1] silent-interface GigabitEthernet0/0/1   # ❌ 致命误配：把接交换机的互联口捂嘴，OSPF 邻居立刻断连！");
      }
      lines.push("[R4-ospf-1] area 0.0.0.0");
      lines.push("[R4-ospf-1-area-0.0.0.0] network 10.0.134.0 0.0.0.255");
      lines.push("[R4-ospf-1-area-0.0.0.0] network 10.0.4.0 0.0.0.255");
      lines.push("[R4-ospf-1-area-0.0.0.0] quit");
      lines.push("[R4-ospf-1] quit");
      lines.push("[R4] interface GigabitEthernet0/0/1");
      lines.push("[R4-GigabitEthernet0/0/1] ospf dr-priority " + prioVal + "      # 范围 0~255（默认 1，越大越优先；0 代表永久放弃竞选）");
      lines.push("[R4-GigabitEthernet0/0/1] quit");
      lines.push("");
      lines.push("# 为什么改完优先级 DR 没变？因为 DR 是「非抢占」的！需在用户视图重置进程重新选举：");
      lines.push("<R1> reset ospf process");
      lines.push("Warning: The OSPF process will be reset. Continue? [Y/N]: y");
      return lines.join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) {
        state.cliOpen = detailsEl.open;
      }

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 静默接口开关 (防乱发 Hello)</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.silentServer ? " good" : "") + '" data-act="toggle-server-silent">' +
        (state.silentServer ? "🔇 R4 接服务器口 (GE0/0/2)：已静默 ✅" : "📢 R4 接服务器口 (GE0/0/2)：点此设为静默") +
        "</button>" +
        '      <button type="button" class="lab-ctrl-btn" data-act="toggle-transit-silent" style="' + (state.silentTransit ? "background:#991b1b;border-color:#f87171;" : "") + '">' +
        (state.silentTransit ? "❌ R4 接路由器互联口 (GE0/0/1)：已静默(断连! 点此恢复)" : "🔗 R4 接路由器互联口 (GE0/0/1)：正常收发 Hello") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② R4 的 DR 竞选优先级</h4>" +
        '      <select data-ctrl="r4-prio" aria-label="选择 R4 的 DR 优先级">' +
        '        <option value="1"' + (!state.allZero && state.r4Prio === 1 ? " selected" : "") + ">1 (华为默认优先级)</option>" +
        '        <option value="255"' + (!state.allZero && state.r4Prio === 255 ? " selected" : "") + ">255 (最高竞选优先级)</option>" +
        (state.allZero ? '<option value="all0" selected>0 (当前处于全员优先级=0 实验)</option>' : "") +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn" data-act="toggle-all-zero">' +
        (state.allZero ? "↩️ 退出全员设 0 实验 (恢复正常优先级)" : "🧪 把所有路由器优先级全设 0 试试") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;">' +
        "      <h4>③ 触发班长换届重选</h4>" +
        '      <div style="font-size:12px;color:#cbd5e1;line-height:1.45;">OSPF 规定老班长在任时绝不自动篡位（非抢占），改完优先级必须重启进程才重选。</div>' +
        '      <button type="button" class="lab-ctrl-btn action" data-act="restart-ospf">🔄 重启 OSPF 进程重新选举</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' +
        (state.feedbackTone ? " " + state.feedbackTone : "") +
        '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' +
        (state.cliOpen ? " open" : "") +
        ">" +
        "  <summary>👀 好奇华为路由器上怎么配？点此展开真实命令对照</summary>" +
        '  <pre class="cli-pre">' +
        escapeHtml(buildCliText()) +
        "</pre>" +
        "</details>";

      var btnServerSilent = containerEl.querySelector('[data-act="toggle-server-silent"]');
      if (btnServerSilent) {
        btnServerSilent.addEventListener("click", function () {
          state.silentServer = !state.silentServer;
          if (state.silentServer) {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>太棒了！<code>GE0/0/2</code> 已设为静默接口（Silent-Interface）！</strong><br>大白话原理：财务服务器只是台电脑，根本听不懂路由器的 OSPF Hello 暗号，老往那儿发 Hello 既浪费资源又容易被黑客抓包伪造邻居。设为静默后，R4 不再往服务器口发 Hello，<strong>但 <code>10.0.4.0/24</code> 这条服务器网段路由依然会写进 LSA 正常通告全网！</strong>";
          } else {
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ 你关闭了服务器口 <code>GE0/0/2</code> 的静默保护，R4 又开始每 10 秒往财务服务器乱发无用的 Hello 报文啦！建议重新点亮静默保护。";
          }
          evaluateMission3();
          render();
        });
      }

      var btnTransitSilent = containerEl.querySelector('[data-act="toggle-transit-silent"]');
      if (btnTransitSilent) {
        btnTransitSilent.addEventListener("click", function () {
          state.silentTransit = !state.silentTransit;
          if (state.silentTransit) {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "🚨 <strong>真实排错警报：你把跟邻居说话的嘴捂住了，邻居直接断开！</strong><br><code>GE0/0/1</code> 连着骨干交换机和其他路由器！一旦把这个互联口设为 <code>silent-interface</code>，R4 就不再收发 Hello 报文，40 秒一到全网邻居直接判它失联 <code>Down</code>！<strong>切记：静默接口只能配在接电脑/服务器的终端网口，绝不能配在路由器互联口！</strong>（再点一次该按钮即可恢复）";
          } else {
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "😮‍💨 <strong>互联口 <code>GE0/0/1</code> 已恢复正常收发 Hello！</strong>R4 重新与骨干交换机上的路由器恢复邻居关系。";
          }
          evaluateMission3();
          render();
        });
      }

      var prioSel = containerEl.querySelector('[data-ctrl="r4-prio"]');
      if (prioSel) {
        prioSel.addEventListener("change", function () {
          var val = parseInt(prioSel.value, 10);
          if (val === 1 || val === 255) {
            state.allZero = false;
            if (state.activeDr === "NONE") {
              state.activeDr = "R1";
            }
            state.r4Prio = val;
            if (val === 255) {
              state.missions[1].done = true;
              if (state.activeDr === "R1") {
                state.feedbackTone = "warn";
                state.feedbackHtml =
                  "👀 <strong>仔细看拓扑图！这就是必考考点「DR 选举非抢占」！</strong><br>你已经把核心路由器 R4 的优先级调到了最高 <code>255</code>（老班长 R1 只有 <code>100</code>），<strong>但老班长 R1 此刻依然稳坐 DR 宝座！</strong>为什么？因为在真实企业网里，如果新插一台高优先级设备就立刻篡位重选，会导致全网瞬间震荡。只有老班长挂掉、或者你点击右侧<strong>「🔄 重启 OSPF 进程重新选举」</strong>，R4 才会正式接班！";
              } else {
                state.feedbackTone = "ok";
                state.feedbackHtml = "✅ R4 优先级保持在最高 <code>255</code>。";
              }
            } else {
              state.feedbackTone = "";
              state.feedbackHtml =
                "🔧 已把 R4 优先级调回默认值 <code>1</code>。想让 R4 在重选时稳赢老班长 R1（优先级 100），记得把 R4 调成 <code>255</code> 哦！";
            }
            evaluateMission3();
            render();
          }
        });
      }

      var btnAllZero = containerEl.querySelector('[data-act="toggle-all-zero"]');
      if (btnAllZero) {
        btnAllZero.addEventListener("click", function () {
          state.allZero = !state.allZero;
          if (state.allZero) {
            state.activeDr = "NONE";
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "🧪 <strong>趣味排错揭秘：全员优先级 = 0 会发生什么？</strong><br>在华为 OSPF 中，<strong>优先级设为 <code>0</code> 不是最低优先级，而是「永久放弃 DR/BDR 竞选资格」</strong>！当广播网里所有路由器优先级都是 0 时，群龙无首谁也不当班长，<strong>所有人的邻居状态都会永远卡在 <code>2-Way</code>，没法交换 LSA 进入 <code>Full</code></strong>，路由表一片空白！看懂后，再点一次按钮或下拉选回 <code>255</code> 恢复吧！";
          } else {
            state.r4Prio = 255;
            state.activeDr = "R1";
            state.missions[1].done = true;
            state.feedbackTone = "";
            state.feedbackHtml =
              "↩️ 已退出全员弃权实验，R1 恢复老班长状态，R4 优先级已为你设为 <code>255</code>。现在点击<strong>「🔄 重启 OSPF 进程重新选举」</strong>让 R4 正式上任吧！";
          }
          evaluateMission3();
          render();
        });
      }

      var btnRestart = containerEl.querySelector('[data-act="restart-ospf"]');
      if (btnRestart) {
        btnRestart.addEventListener("click", function () {
          if (state.silentTransit) {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>重选失败：R4 的互联口 <code>GE0/0/1</code> 还被你静默捂着嘴呢！</strong>R4 连竞选选票（Hello 包）都发不到交换机上，老班长 R1 只能继续连任。请先点左侧第二个按钮解除 <code>GE0/0/1</code> 的静默，再重启进程！";
          } else if (state.allZero) {
            state.activeDr = "NONE";
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "🙅 <strong>重选结果：无人当选！</strong>因为当前处于「所有路由器优先级全为 0」模式，全员弃权，邻居全部卡死在 <code>2-Way</code>。请先把 R4 优先级选回 <code>255</code> 再重启进程！";
          } else if (state.r4Prio === 255) {
            state.activeDr = "R4";
            if (state.silentServer) {
              state.missions[2].done = true;
              state.feedbackTone = "ok";
              state.feedbackHtml =
                "🎉 <strong>换届成功！高性能核心 <code>R4</code>（优先级 255 > R1 的 100）正式当选新班长 DR，全网 100% 健康绿灯！</strong><br>老路由器 R1 卸下重担退居 BDR，财务服务器口也已开启静默保护，这正是真实企业网割接优化的标准操作！";
            } else {
              state.feedbackTone = "warn";
              state.feedbackHtml =
                "👑 <strong>R4 已成功当选新班长 DR！</strong>不过全网还差最后一处黄灯告警：快去把左侧<strong>「R4 接服务器口 (GE0/0/2)」设为静默接口</strong>，就能点亮全网健康绿灯完成全部任务啦！";
            }
          } else {
            state.activeDr = "R1";
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "🤔 <strong>重启完了，怎么还是 R1 当班长？</strong>因为 R1 的优先级是 <code>100</code>，而你的核心路由器 R4 当前优先级还是默认的 <code>1</code>（<code>100 > 1</code>，比拼输啦）！请先把 R4 优先级调到 <code>255</code>，再点重启进程！";
          }
          evaluateMission3();
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
   * 实验 3：lab-stub-nssa（OSPF 特殊区域减负手术：Stub / Totally Stub / NSSA）
   * ------------------------------------------------------------------------ */
  function mountLabStubNssa(containerEl, onAllMissionsDone) {
    var state = {
      r1Mode: "normal", // "normal" | "stub"
      r3Mode: "normal", // "normal" | "stub" | "totally-stub"
      r4Mode: "normal", // "normal" | "stub" | "nssa"
      r5Mode: "normal", // "normal" | "stub" | "nssa"
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>欢迎担任 OSPF 架构减负主刀医生！</strong>当前 Area 2 的老路由器 <code>R1</code> 内存上限只有 <strong>3 条</strong>，却被灌进了 <strong>14 条 LSA</strong> 濒临死机；右侧 Area 1 还带着一根本地专线 <code>10.0.5.0/24</code>。请按上方 3 个任务完成全网减负手术！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        {
          done: false,
          text: "把 Area 2 的 R1 和 R3 双端都开启 Stub（观察 Type-5 消失，R1 内存从 14 条降到 7 条）。"
        },
        {
          done: false,
          text: "进一步升级 ABR R3 的区域类型，连跨区 Type-3 路况也一并拦住，让 R1 内存降到 3 / 3 条绿灯达标！"
        },
        {
          done: false,
          text: "给带本地外网专线的 Area 1 减负——把 R4 和 R5 双端都设为 NSSA，看到 Type-7 → Type-5 翻译成功、全网 100% 绿灯互通！"
        }
      ]
    };

    function getArea2Status() {
      var r1IsStub = state.r1Mode === "stub";
      var r3IsStubFamily = state.r3Mode === "stub" || state.r3Mode === "totally-stub";
      if (r1IsStub !== r3IsStubFamily) {
        return {
          state: "mismatch",
          count: 0,
          label: "❌ 邻居罢工断连 (E-bit 暗号不匹配!)",
          color: "#ef4444",
          barPct: 0
        };
      }
      if (!r1IsStub && state.r3Mode === "normal") {
        return {
          state: "normal",
          count: 14,
          label: "14 / 3 条 🔥 内存爆满告警!",
          color: "#ef4444",
          barPct: 100
        };
      }
      if (r1IsStub && state.r3Mode === "stub") {
        return {
          state: "stub",
          count: 7,
          label: "7 / 3 条 ⚠️ 已砍外网，仍超上限",
          color: "#f59e0b",
          barPct: 72
        };
      }
      return {
        state: "totally-stub",
        count: 3,
        label: "3 / 3 条 ✅ 清爽绿灯达标!",
        color: "#10b981",
        barPct: 42
      };
    }

    function getArea1Status() {
      if (state.r4Mode !== state.r5Mode) {
        return {
          state: "mismatch",
          label: "❌ R4—R5 邻居断连 (区域暗号不一致!)",
          sub: "同一区域内所有路由器的特殊区域类型必须成对一致",
          color: "#ef4444"
        };
      }
      if (state.r4Mode === "normal") {
        return {
          state: "normal",
          label: "⚠️ 普通模式：专线可通，但未减负",
          sub: "总部 6 条 Type-5 外网路由正倒灌进 Area 1",
          color: "#f59e0b"
        };
      }
      if (state.r4Mode === "stub") {
        return {
          state: "stub-blocked",
          label: "🚫 事故：10.0.5.0/24 专线被堵死断网！",
          sub: "Stub 严禁本地 ASBR 引入外部路由，R5 专线废了！",
          color: "#ef4444"
        };
      }
      return {
        state: "nssa-ok",
        label: "✅ NSSA 特区：Type-7 ➔ Type-5 翻译全通!",
        sub: "既挡住总部 6 条 Type-5，又保住 10.0.5.0/24 专线通全网",
        color: "#10b981"
      };
    }

    function checkMissions() {
      var a2 = getArea2Status();
      var a1 = getArea1Status();
      if (a2.state === "stub") {
        state.missions[0].done = true;
      }
      if (a2.state === "totally-stub") {
        state.missions[0].done = true;
        state.missions[1].done = true;
      }
      if (a1.state === "nssa-ok") {
        state.missions[2].done = true;
      }
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function updateAutoFeedback(source) {
      var a2 = getArea2Status();
      var a1 = getArea1Status();

      if (source === "area2") {
        if (a2.state === "mismatch") {
          state.feedbackTone = "err";
          state.feedbackHtml =
            "🚨 <strong>Area 2 连线变红：Hello 暗号 <code>E-bit</code> 不一致，邻居罢工！</strong><br>大白话原因：OSPF 的 Hello 包里有个「我接不收外网 Type-5」的暗号位（<code>E-bit</code>）。普通区域 <code>E=1</code>，Stub 区域 <code>E=0</code>。现在 <code>R1</code> 和 <code>R3</code> 一个开了一个没开，对不上暗号直接拒建邻居！<strong>记住：Stub 必须区域内所有路由器双端成对开启！</strong>";
        } else if (a2.state === "stub") {
          state.feedbackTone = "warn";
          state.feedbackHtml =
            "✅ <strong>任务 1 达成！R1 与 R3 双端成功开启 <code>Stub</code>！</strong><br>总部的 6 条 <code>Type-5</code> 外网路由和 1 条 <code>Type-4</code> 瞬间消失，由 R3 下发 1 条默认路由代替，R1 内存从 <strong>14 条降到了 7 条</strong>！但 R1 的安全上限是 <strong>3 条</strong>（还有跨区 <code>Type-3</code> 路况占着内存），快去把守门员 <code>R3(ABR)</code> 升级成 <code>Totally Stub (stub no-summary)</code> 吧！";
        } else if (a2.state === "totally-stub") {
          state.feedbackTone = "ok";
          var allGreen = a1.state === "nssa-ok";
          state.feedbackHtml =
            "🎉 <strong>任务 2 达成！<code>R3</code> 开启 <code>stub no-summary</code> 升级为 Totally Stub！</strong><br>注意看细节：分部小弟 <code>R1</code> 依然只需配普通 <code>stub</code>，只有守门员 ABR <code>R3</code> 需要加 <code>no-summary</code> 拦住跨区 <code>Type-3</code> 明细！现在 R1 脑子里只剩 <strong>2 条本区路况 + 1 条默认路由 = <code>3 / 3 条</code></strong>，绿灯完美达标！" +
            (allGreen ? " 🌟 全网三大任务已 100% 绿灯通关！" : " 接下来去拯救右侧带专线的 Area 1 吧！");
        } else {
          state.feedbackTone = "";
          state.feedbackHtml =
            "🔧 Area 2 已回到普通区域模式（R1 承受全部 14 条 LSA 冲击）。";
        }
      } else if (source === "area1") {
        if (a1.state === "mismatch") {
          state.feedbackTone = "err";
          state.feedbackHtml =
            "🚨 <strong>Area 1 连线变红：<code>R4</code> 与 <code>R5</code> 区域模式不一致，邻居直接断开！</strong><br>同在一个区域里，<code>R4(ABR)</code> 和 <code>R5(ASBR)</code> 必须说同一种方言（双端都设成 <code>NSSA</code> 才能对上 Hello 里的 <code>N-bit</code> 暗号）！请把另一端也调成一致吧。";
        } else if (a1.state === "stub-blocked") {
          state.feedbackTone = "err";
          state.feedbackHtml =
            "🚫 <strong>经典排错现场：Stub 禁止本地外网专线，<code>10.0.5.0/24</code> 被堵死断网！</strong><br>虽然 <code>R4</code> 和 <code>R5</code> 都设成了 Stub，挡住了总部外网洪水，但 <strong>Stub 区域严禁本区内部有任何 ASBR 引入外网路由</strong>！结果 R5 身后的合作方专线 <code>10.0.5.0/24</code> 连门都进不来，直接断网！这种既要省流、自己又有外网专线的分部，应该改用 <strong><code>NSSA</code> 特区</strong>！";
        } else if (a1.state === "nssa-ok") {
          state.feedbackTone = "ok";
          var a2Done = a2.state === "totally-stub";
          state.feedbackHtml =
            "🎉 <strong>任务 3 达成！Area 1 双端开启 <code>NSSA</code>，<code>Type-7 → Type-5</code> 翻译成功！</strong><br>看拓扑图右侧：守门员 <code>R4</code> 既把总部的 6 条 <code>Type-5</code> 大洪水挡在门外，又允许本地 <code>R5</code> 给专线 <code>10.0.5.0/24</code> 穿上紫色的 <strong><code>Type-7 特许马甲</code></strong> 在区内通行，走到 <code>R4</code> 门口再翻译回标准 <code>Type-5</code> 通告给总部与 Area 2！" +
            (a2Done ? " 🌟 <strong>全网 100% 绿灯互通，恭喜完美完成全部减负手术！</strong>" : "（别忘了把左侧 Area 2 也调到 3/3 绿灯达标哦！）");
        } else {
          state.feedbackTone = "";
          state.feedbackHtml =
            "🔧 Area 1 当前为普通区域（<code>10.0.5.0/24</code> 专线在线，但承受总部 6 条 Type-5 冲击）。";
        }
      }
    }

    function buildSvg() {
      var a2 = getArea2Status();
      var a1 = getArea1Status();
      var allHealthy = a2.state === "totally-stub" && a1.state === "nssa-ok";

      var r3Badge =
        state.r3Mode === "normal"
          ? "普通 Normal"
          : state.r3Mode === "stub"
          ? "Stub (拦Type-5)"
          : "Totally Stub";

      var barMaxW = 330;
      var barW = Math.round((barMaxW * a2.barPct) / 100);

      return (
        '<svg class="viz-svg" viewBox="0 0 760 296" role="img" aria-label="OSPF Stub与NSSA多区域减负实验拓扑图">' +
        /* 顶部总览横幅 */
        '<rect x="14" y="8" width="732" height="26" rx="7" fill="' + (allHealthy ? "#064e3b" : "#1e293b") + '" stroke="' + (allHealthy ? "#10b981" : "#334155") + '" />' +
        '<text x="380" y="25" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (allHealthy
          ? "🌟 全网 100% 绿灯互通！Area 2 内存 3/3 达标 + Area 1 专线 Type-7➔Type-5 翻译生效！"
          : "🩺 架构减负目标：让左区 R1 内存降到 3/3 条绿灯，同时让右区 Area 1 挡住总部洪水并保住 10.0.5.0/24 专线") +
        "</text>" +

        /* 三大区域背景框 */
        '<rect x="14" y="42" width="236" height="154" rx="11" fill="#0b1325" stroke="' + a2.color + '" stroke-width="2" />' +
        '<text x="26" y="61" fill="#93c5fd" font-size="11.5" font-weight="700">Area 2 分部 (' + escapeHtml(r3Badge) + ")</text>" +

        '<rect x="256" y="42" width="248" height="154" rx="11" fill="#111827" stroke="#3b82f6" stroke-dasharray="5 4" />' +
        '<text x="380" y="61" text-anchor="middle" fill="#bfdbfe" font-size="11.5" font-weight="700">🏛️ Area 0 骨干区 (严禁 Stub)</text>' +

        '<rect x="510" y="42" width="236" height="154" rx="11" fill="#0b1325" stroke="' + a1.color + '" stroke-width="2" />' +
        '<text x="522" y="61" fill="#e9d5ff" font-size="11.5" font-weight="700">Area 1 专线分部</text>' +

        /* 连线：R1-R3, R3-Core, Core-R4, R4-R5, R5-专线 */
        '<line x1="116" y1="112" x2="184" y2="112" stroke="' + a2.color + '" stroke-width="3.6" ' + (a2.state === "mismatch" ? 'stroke-dasharray="5 4"' : "") + " />" +
        '<line x1="274" y1="112" x2="316" y2="112" stroke="#60a5fa" stroke-width="3" />' +
        '<line x1="444" y1="112" x2="486" y2="112" stroke="#60a5fa" stroke-width="3" />' +
        '<line x1="576" y1="112" x2="632" y2="112" stroke="' + a1.color + '" stroke-width="3.6" ' + (a1.state === "mismatch" ? 'stroke-dasharray="5 4"' : "") + " />" +
        '<line x1="684" y1="146" x2="684" y2="164" stroke="' + (a1.state === "stub-blocked" ? "#ef4444" : "#10b981") + '" stroke-width="3" />' +

        /* R1 分部小路由器 */
        '<rect x="24" y="76" width="92" height="72" rx="9" fill="#1e293b" stroke="' + a2.color + '" stroke-width="2.2" />' +
        '<text x="70" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📟 分部 R1</text>' +
        '<text x="70" y="116" text-anchor="middle" fill="#cbd5e1" font-size="10.5">模式: ' + (state.r1Mode === "stub" ? "Stub" : "Normal") + "</text>" +
        '<text x="70" y="134" text-anchor="middle" fill="' + a2.color + '" font-size="10.5" font-weight="700">上限 3 条</text>' +

        /* R1-R3 连线状态提示 */
        '<rect x="52" y="162" width="176" height="22" rx="11" fill="#0f172a" stroke="' + a2.color + '" />' +
        '<text x="140" y="177" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">' +
        (a2.state === "mismatch"
          ? "❌ E-bit 暗号不一致，邻居罢工!"
          : a2.state === "totally-stub"
          ? "✅ 仅放行 1 条默认路由!"
          : a2.state === "stub"
          ? "🛡️ 已拦 Type-5，放行跨区 Type-3"
          : "🔓 未设防：14 条 LSA 全涌入") +
        "</text>" +

        /* R3 (ABR) */
        '<rect x="184" y="76" width="90" height="72" rx="9" fill="#1e293b" stroke="' + a2.color + '" stroke-width="2.2" />' +
        '<text x="229" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🛡️ R3 (ABR)</text>' +
        '<text x="229" y="116" text-anchor="middle" fill="#fcd34d" font-size="10">' +
        (state.r3Mode === "totally-stub" ? "stub no-summary" : state.r3Mode === "stub" ? "stub" : "普通 Normal") +
        "</text>" +
        '<text x="229" y="134" text-anchor="middle" fill="#93c5fd" font-size="10">Area 2 守门员</text>' +

        /* Area 0 核心与外部路由源 */
        '<rect x="316" y="74" width="128" height="76" rx="9" fill="#1e293b" stroke="#60a5fa" stroke-width="2" />' +
        '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">☁️ 总部核心群</text>' +
        '<text x="380" y="115" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="600">外网 6 条 Type-5</text>' +
        '<text x="380" y="133" text-anchor="middle" fill="#fcd34d" font-size="10.5">跨区 5 条 Type-3</text>' +
        '<text x="380" y="177" text-anchor="middle" fill="#93c5fd" font-size="10.5">全网流量中枢（必须保持普通骨干）</text>' +

        /* R4 (Area 1 ABR) */
        '<rect x="486" y="76" width="90" height="72" rx="9" fill="#1e293b" stroke="' + a1.color + '" stroke-width="2.2" />' +
        '<text x="531" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🛡️ R4 (ABR)</text>' +
        '<text x="531" y="116" text-anchor="middle" fill="#e9d5ff" font-size="10.5">模式: ' + state.r4Mode.toUpperCase() + "</text>" +
        '<text x="531" y="134" text-anchor="middle" fill="#6ee7b7" font-size="10">' +
        (a1.state === "nssa-ok" ? "🔄 7转5 翻译中!" : "Area 1 守门员") +
        "</text>" +

        /* R5 (Area 1 本地 ASBR) */
        '<rect x="632" y="76" width="104" height="70" rx="9" fill="#1e293b" stroke="' + a1.color + '" stroke-width="2.2" />' +
        '<text x="684" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔌 R5 (ASBR)</text>' +
        '<text x="684" y="116" text-anchor="middle" fill="#e9d5ff" font-size="10.5">模式: ' + state.r5Mode.toUpperCase() + "</text>" +
        '<text x="684" y="133" text-anchor="middle" fill="#cbd5e1" font-size="10">接本地外网专线</text>' +

        /* 10.0.5.0/24 专线胶囊 */
        '<rect x="526" y="164" width="210" height="22" rx="11" fill="' + (a1.state === "stub-blocked" ? "#7f1d1d" : a1.state === "nssa-ok" ? "#4c1d95" : "#0f172a") + '" stroke="' + (a1.state === "stub-blocked" ? "#ef4444" : a1.state === "nssa-ok" ? "#c084fc" : "#10b981") + '" />' +
        '<text x="631" y="179" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700">' +
        (a1.state === "stub-blocked"
          ? "🚫 专线 10.0.5.0/24 被 Stub 堵死断网!"
          : a1.state === "nssa-ok"
          ? "🟣 专线 10.0.5.0/24 (Type-7 ➔ Type-5 全通!)"
          : "🔌 本地专线 10.0.5.0/24 (在线)") +
        "</text>" +

        /* 底部双栏监控仪表盘 */
        '<rect x="14" y="206" width="360" height="80" rx="10" fill="#111827" stroke="' + a2.color + '" stroke-width="1.6" />' +
        '<text x="28" y="227" fill="#f8fafc" font-size="12" font-weight="700">📊 R1 内存监控：</text>' +
        '<text x="360" y="227" text-anchor="end" fill="' + a2.color + '" font-size="12" font-weight="800">' + escapeHtml(a2.label) + "</text>" +
        '<rect x="28" y="238" width="' + barMaxW + '" height="14" rx="7" fill="#0f172a" stroke="#334155" />' +
        '<rect x="28" y="238" width="' + barW + '" height="14" rx="7" fill="' + a2.color + '" />' +
        '<line x1="166" y1="234" x2="166" y2="256" stroke="#ffffff" stroke-width="2" stroke-dasharray="2 2" />' +
        '<text x="28" y="273" fill="#cbd5e1" font-size="10.5">' +
        (a2.state === "totally-stub"
          ? "本区 2 条 + 默认路由 1 条 = 3 条（安全线内！）"
          : a2.state === "stub"
          ? "本区 2 条 + 跨区与默认 5 条 = 7 条（仍超 3 条安全线）"
          : a2.state === "mismatch"
          ? "R1 与 R3 模式不匹配，OSPF 邻居已断开！"
          : "本区 2 + 跨区 6 + 外网 6 = 14 条（严重超标！）") +
        "</text>" +

        '<rect x="386" y="206" width="360" height="80" rx="10" fill="#111827" stroke="' + a1.color + '" stroke-width="1.6" />' +
        '<text x="400" y="229" fill="' + a1.color + '" font-size="12" font-weight="700">' + escapeHtml(a1.label) + "</text>" +
        '<text x="400" y="251" fill="#f8fafc" font-size="11">' + escapeHtml(a1.sub) + "</text>" +
        '<text x="400" y="272" fill="#94a3b8" font-size="10.5">口诀：纯末节无外网用 Stub，自带本地外网用 NSSA</text>' +
        "</svg>"
      );
    }

    function buildCliText() {
      var r1Cmd = state.r1Mode === "stub" ? " stub" : " # 当前为普通区域（未配 stub）";
      var r3Cmd =
        state.r3Mode === "totally-stub"
          ? " stub no-summary    # ABR 专属大招：连跨区 Type-3 明细也拦住，只下发 1 条默认路由"
          : state.r3Mode === "stub"
          ? " stub               # 拦住外部 Type-4/5，但跨区 Type-3 仍会进入 Area 2"
          : " # 当前为普通区域";
      var r4Cmd =
        state.r4Mode === "nssa"
          ? " nssa               # ABR 自动承担 Type-7 转 Type-5 翻译官职责"
          : state.r4Mode === "stub"
          ? " stub               # ❌ 错误：会导致本地 R5 无法引入 10.0.5.0/24 外部专线"
          : " # 当前为普通区域";
      var r5Cmd =
        state.r5Mode === "nssa"
          ? " nssa               # 与 R4 对齐 N-bit 暗号，允许本地引入外部路由生成 Type-7 LSA"
          : state.r5Mode === "stub"
          ? " stub               # ❌ 错误：Stub 路由器禁止作为 ASBR 执行 import-route"
          : " # 当前为普通区域";

      return (
        "# 1. Area 2 分部减负配置（R1 + ABR R3）\n" +
        "[R1] ospf 1\n" +
        "[R1-ospf-1] area 0.0.0.2\n" +
        "[R1-ospf-1-area-0.0.0.2]" + r1Cmd + "\n\n" +
        "[R3] ospf 1\n" +
        "[R3-ospf-1] area 0.0.0.2\n" +
        "[R3-ospf-1-area-0.0.0.2]" + r3Cmd + "\n\n" +
        "# 2. Area 1 带本地专线分部配置（ABR R4 + 本地 ASBR R5）\n" +
        "[R4] ospf 1\n" +
        "[R4-ospf-1] area 0.0.0.1\n" +
        "[R4-ospf-1-area-0.0.0.1]" + r4Cmd + "\n\n" +
        "[R5] ospf 1\n" +
        "[R5-ospf-1] import-route static   # 引入本地合作方专线 10.0.5.0/24\n" +
        "[R5-ospf-1] area 0.0.0.1\n" +
        "[R5-ospf-1-area-0.0.0.1]" + r5Cmd + "\n\n" +
        "# 3. 如果在骨干区 Area 0 敲 stub 会报什么错？\n" +
        "[R3-ospf-1-area-0.0.0.0] stub\n" +
        "Error: The backbone area cannot be configured as a stub or NSSA area."
      );
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) {
        state.cliOpen = detailsEl.open;
      }

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        "      <h4>① Area 2 · 分部 R1 区域模式</h4>" +
        '      <select data-ctrl="r1-mode" aria-label="选择 Area 2 R1 区域模式">' +
        '        <option value="normal"' + (state.r1Mode === "normal" ? " selected" : "") + ">普通区域 (Normal)</option>" +
        '        <option value="stub"' + (state.r1Mode === "stub" ? " selected" : "") + ">Stub 省流区 (stub)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② Area 2 · R3 (ABR) 区域模式</h4>" +
        '      <select data-ctrl="r3-mode" aria-label="选择 Area 2 R3 ABR 区域模式">' +
        '        <option value="normal"' + (state.r3Mode === "normal" ? " selected" : "") + ">普通区域 (Normal)</option>" +
        '        <option value="stub"' + (state.r3Mode === "stub" ? " selected" : "") + ">Stub 省流区 (stub)</option>" +
        '        <option value="totally-stub"' + (state.r3Mode === "totally-stub" ? " selected" : "") + ">Totally Stub (stub no-summary)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:7px;">' +
        "      <h4>③ Area 1 · R4(ABR) 与 R5(ASBR)</h4>" +
        '      <select data-ctrl="r4-mode" aria-label="选择 Area 1 R4 ABR 模式">' +
        '        <option value="normal"' + (state.r4Mode === "normal" ? " selected" : "") + ">R4(ABR)：普通 Normal</option>" +
        '        <option value="stub"' + (state.r4Mode === "stub" ? " selected" : "") + ">R4(ABR)：Stub 省流</option>" +
        '        <option value="nssa"' + (state.r4Mode === "nssa" ? " selected" : "") + ">R4(ABR)：NSSA 特区</option>" +
        "      </select>" +
        '      <select data-ctrl="r5-mode" aria-label="选择 Area 1 R5 ASBR 模式">' +
        '        <option value="normal"' + (state.r5Mode === "normal" ? " selected" : "") + ">R5(ASBR)：普通 Normal</option>" +
        '        <option value="stub"' + (state.r5Mode === "stub" ? " selected" : "") + ">R5(ASBR)：Stub 省流</option>" +
        '        <option value="nssa"' + (state.r5Mode === "nssa" ? " selected" : "") + ">R5(ASBR)：NSSA 特区</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;">' +
        "      <h4>④ 骨干区防呆小实验</h4>" +
        '      <div style="font-size:12px;color:#cbd5e1;line-height:1.45;">好奇如果把总部骨干 Area 0 也改成 Stub 省流，华为路由器会怎么回应？</div>' +
        '      <button type="button" class="lab-ctrl-btn" data-act="try-area0-stub">🧪 试试把 Area 0 改成 Stub？</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' +
        (state.feedbackTone ? " " + state.feedbackTone : "") +
        '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' +
        (state.cliOpen ? " open" : "") +
        ">" +
        "  <summary>👀 好奇华为路由器上怎么配？点此展开真实命令对照</summary>" +
        '  <pre class="cli-pre">' +
        escapeHtml(buildCliText()) +
        "</pre>" +
        "</details>";

      var r1Sel = containerEl.querySelector('[data-ctrl="r1-mode"]');
      var r3Sel = containerEl.querySelector('[data-ctrl="r3-mode"]');
      var r4Sel = containerEl.querySelector('[data-ctrl="r4-mode"]');
      var r5Sel = containerEl.querySelector('[data-ctrl="r5-mode"]');

      if (r1Sel) {
        r1Sel.addEventListener("change", function () {
          state.r1Mode = r1Sel.value;
          checkMissions();
          updateAutoFeedback("area2");
          render();
        });
      }
      if (r3Sel) {
        r3Sel.addEventListener("change", function () {
          state.r3Mode = r3Sel.value;
          checkMissions();
          updateAutoFeedback("area2");
          render();
        });
      }
      if (r4Sel) {
        r4Sel.addEventListener("change", function () {
          state.r4Mode = r4Sel.value;
          checkMissions();
          updateAutoFeedback("area1");
          render();
        });
      }
      if (r5Sel) {
        r5Sel.addEventListener("change", function () {
          state.r5Mode = r5Sel.value;
          checkMissions();
          updateAutoFeedback("area1");
          render();
        });
      }

      var btnArea0 = containerEl.querySelector('[data-act="try-area0-stub"]');
      if (btnArea0) {
        btnArea0.addEventListener("click", function () {
          state.feedbackTone = "err";
          state.feedbackHtml =
            "🛑 <strong>华为系统当场拦截报错：<code>Error: The backbone area cannot be configured as a stub or NSSA area.</code></strong><br>大白话原因：<code>Area 0</code> 是连接所有分部的「中央高速公路枢纽（骨干区）」。所有跨分部的路况都得借道 Area 0 中转——如果连总部中枢都闭关锁国拒收路由，全国分部就彻底失联成孤岛了！<strong>必考铁律：只有非骨干的末节分部区域才能配成 Stub 或 NSSA，Area 0 永远不行！</strong>";
          render();
        });
      }
    }

    render();
  }

  /* ========================================================================
   * 统一挂载入口
   * ======================================================================== */
  function mountVisualizer(vizId, containerEl) {
    if (!containerEl) return;
    if (window._DATACOM_VIZ_MAP && typeof window._DATACOM_VIZ_MAP[vizId] === "function") {
      window._DATACOM_VIZ_MAP[vizId](containerEl);
      return;
    }
    if (vizId === "viz-packet-journey") {
      mountVizPacketJourney(containerEl);
    } else if (vizId === "viz-ospf-handshake") {
      mountVizOspfHandshake(containerEl);
    } else if (vizId === "viz-ospf-areas") {
      mountVizOspfAreas(containerEl);
    } else {
      containerEl.innerHTML =
        '<div class="lab-feedback warn">未找到对应的动态图解组件：<code>' +
        escapeHtml(vizId) +
        "</code></div>";
    }
  }

  function mountLab(labId, containerEl, onAllMissionsDone) {
    if (!containerEl) return;
    if (window._DATACOM_LAB_MAP && typeof window._DATACOM_LAB_MAP[labId] === "function") {
      window._DATACOM_LAB_MAP[labId](containerEl, onAllMissionsDone);
      return;
    }
    if (labId === "lab-ip-gateway") {
      mountLabIpGateway(containerEl, onAllMissionsDone);
    } else if (labId === "lab-dr-silent") {
      mountLabDrSilent(containerEl, onAllMissionsDone);
    } else if (labId === "lab-stub-nssa") {
      mountLabStubNssa(containerEl, onAllMissionsDone);
    } else {
      containerEl.innerHTML =
        '<div class="lab-feedback warn">未找到对应的互动实验组件：<code>' +
        escapeHtml(labId) +
        "</code></div>";
    }
  }

  function hasCliDrill(lessonId) {
    return Boolean(
      window._DATACOM_CLI_DRILL_MAP &&
        typeof window._DATACOM_CLI_DRILL_MAP[lessonId] === "function"
    );
  }

  function mountCliDrill(lessonId, containerEl, onAllMissionsDone) {
    if (!containerEl) return;
    if (hasCliDrill(lessonId)) {
      window._DATACOM_CLI_DRILL_MAP[lessonId](containerEl, onAllMissionsDone);
    } else {
      containerEl.innerHTML =
        '<div class="lab-feedback warn">未找到对应的实机 CLI 练习组件：<code>' +
        escapeHtml(lessonId) +
        "</code></div>";
    }
  }

  window.DATACOM_INTERACTIVE = {
    mountVisualizer: mountVisualizer,
    mountLab: mountLab,
    hasCliDrill: hasCliDrill,
    mountCliDrill: mountCliDrill,
    registerVisualizer: window.DATACOM_REGISTER_VIZ,
    registerLab: window.DATACOM_REGISTER_LAB,
    registerCliDrill: window.DATACOM_REGISTER_CLI_DRILL
  };
})();
