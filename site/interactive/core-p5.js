/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch B (M4) 动态图解与手把手互动实验
 * 覆盖：华为防火墙 Zone/状态检测、CPCAR、GRE over IPsec VPN、VRF 多租户隔离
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

  function regViz(id, fn) {
    if (typeof window.DATACOM_REGISTER_VIZ === "function") {
      window.DATACOM_REGISTER_VIZ(id, fn);
    } else {
      window._DATACOM_VIZ_MAP = window._DATACOM_VIZ_MAP || {};
      window._DATACOM_VIZ_MAP[id] = fn;
    }
  }

  function regLab(id, fn) {
    if (typeof window.DATACOM_REGISTER_LAB === "function") {
      window.DATACOM_REGISTER_LAB(id, fn);
    } else {
      window._DATACOM_LAB_MAP = window._DATACOM_LAB_MAP || {};
      window._DATACOM_LAB_MAP[id] = fn;
    }
  }

  function renderMissionListHtml(missions) {
    return (
      '<div class="lab-mission-list">' +
      missions
        .map(function (m, idx) {
          return (
            '<div class="mission-item' + (m.done ? " done" : "") + '">' +
            '<span class="mission-check">' + (m.done ? "✅" : "⬜") + "</span>" +
            "<span><strong>任务 " + (idx + 1) + "：</strong>" + escapeHtml(m.text) + "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function bindAll(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelectorAll) return;
    var nodes = containerEl.querySelectorAll(selector);
    if (!nodes) return;
    for (var i = 0; i < nodes.length; i += 1) {
      if (nodes[i] && typeof nodes[i].addEventListener === "function") {
        (function (el) {
          el.addEventListener(eventName, function () { handler(el); });
        })(nodes[i]);
      }
    }
  }

  function bindOne(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelector) return;
    var el = containerEl.querySelector(selector);
    if (el && typeof el.addEventListener === "function") {
      el.addEventListener(eventName, function () { handler(el); });
    }
  }

  function bindStepVisualizer(containerEl, steps, buildSvgFn) {
    var current = 0;
    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' + (idx === current ? " active" : "") +
            '" data-step="' + idx + '">' + escapeHtml(s.shortLabel) + "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' + buildSvgFn(current, step) + "</div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(step.badge) + "</span>" + step.explain + "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' + btnsHtml + "</div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      bindOne(containerEl, '[data-act="prev"]', "click", function () { if (current > 0) { current -= 1; render(); } });
      bindOne(containerEl, '[data-act="next"]', "click", function () { if (current < steps.length - 1) { current += 1; render(); } });
      bindAll(containerEl, "[data-step]", "click", function (btn) {
        var idx = parseInt(btn.getAttribute("data-step"), 10);
        if (!isNaN(idx) && idx >= 0 && idx < steps.length) { current = idx; render(); }
      });
    }
    render();
  }

  /* ========================================================================
   * 动态图解：viz-fw-zone-ipsec（安全域/状态检测/偷袭拦截/VPN封装/VRF隔离）
   * ======================================================================== */
  regViz("viz-fw-zone-ipsec", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 首包建会话",
        title: "🟢 员工主动上网 (Trust 85 → Untrust 5)：首包过策略并写入《会话表》",
        explain:
          "<strong>聪明的状态检测防火墙：</strong>员工电脑（<code>Trust</code> 区，优先级 85）向互联网（<code>Untrust</code> 区，优先级 5）发起网页请求。防火墙核对安全策略允许后放行，并立刻在内存<strong>《会话表》</strong>记下五元组档案，方便等会儿回程秒放行！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 回包秒放行",
        title: "↩️ 网站回包抵达：命中现有《会话表》免重查策略，毫秒级放行回内网！",
        explain:
          "<strong>不用再手写反向策略：</strong>虽然没有放开 <code>Untrust → Trust</code> 规则，但这个网页回包正好匹配上了第 1 步建好的会话记录，防火墙立刻放行送回员工电脑。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 黑客偷袭秒拦",
        title: "🛑 外部黑客主动扫描 (Untrust → Trust)：无会话记录 + 默认拒绝，当场丢弃！",
        explain:
          "<strong>滴水不漏：</strong>黑客伪造扫描包直接敲门内网财务机，既不在会话表里、又命中默认 <code>deny</code> 策略，防火墙连回应都不给直接丢弃！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. GRE over IPsec",
        title: "🔐 总部 ↔ 分部：先套 GRE 透明袋（跑 OSPF），再装 IPsec ESP 防弹运钞车！",
        explain:
          "<strong>双重封装兼顾全能与加密：</strong>内层放着 OSPF 组播与财务数据 → 套一层 <strong>GRE 头</strong> → 再整体被 <strong>IPsec ESP</strong> 高强度加密打包 → 最外层写公网 IP 跨互联网安全飞到分公司！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. VRF 双表隔离",
        title: "🏢 一台路由器变两个平行宇宙：VRF-OA 与 VRF-PROD 撞号也绝不串门！",
        explain:
          "<strong>多租户独立路由表：</strong>办公网（<code>VRF-OA</code>）和生产网（<code>VRF-PROD</code>）就算同时配了 <code>192.168.10.0/24</code>，因为接口各自绑定不同 VRF 路由表，数据包绝对井水不犯河水！"
      }
    ];

    function buildSvg(idx, step) {
      var isVpn = idx === 3;
      var isVrf = idx === 4;
      var isAttack = idx === 2;
      var isBack = idx === 1;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 282" role="img" aria-label="防火墙安全域状态检测、GRE over IPsec与VRF隔离图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isAttack ? "#f43f5e" : isVpn ? "#f59e0b" : "#10b981") + '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        (isVpn
          ? '<rect x="24" y="64" width="144" height="106" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="96" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🏢 北京总部</text>' +
            '<text x="96" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.5">OSPF + 财务数据</text>' +
            '<text x="96" y="142" text-anchor="middle" fill="#fcd34d" font-size="10">10.1.0.0/16</text>' +
            '<rect x="592" y="64" width="144" height="106" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="664" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🏬 上海分支</text>' +
            '<text x="664" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.5">拆壳解密还原</text>' +
            '<text x="664" y="142" text-anchor="middle" fill="#fcd34d" font-size="10">10.2.0.0/16</text>' +
            '<rect x="192" y="60" width="376" height="114" rx="22" fill="#064e3b" stroke="#10b981" stroke-width="2.6" />' +
            '<text x="380" y="84" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">🔒 IPsec ESP 加密防弹隧道（公网黑客只能看到乱码）</text>' +
            '<rect x="220" y="96" width="320" height="62" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
            '<text x="380" y="119" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">外层新 IP 头 | ESP 加密头 | GRE 头</text>' +
            '<text x="380" y="143" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">内层: 财务机 10.1.x.x + OSPF Hello 组播报文</text>' +
            '<rect x="140" y="198" width="480" height="62" rx="10" fill="#111827" stroke="#334155" />' +
            '<text x="380" y="224" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🎯 黄金组合记忆：GRE 负责「能装 OSPF 组播」，IPsec ESP 负责「强加密 + 防篡改」！</text>' +
            '<text x="380" y="246" text-anchor="middle" fill="#cbd5e1" font-size="10.5">（注意：IPsec AH 只防篡改不加密且不兼容 NAT，实战 99% 选 ESP）</text>'
          : isVrf
          ? '<rect x="180" y="56" width="400" height="206" rx="14" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
            '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ 同一台物理核心路由器（内部软件切两半）</text>' +
            '<rect x="202" y="100" width="166" height="142" rx="10" fill="#0b1222" stroke="#10b981" stroke-width="2" />' +
            '<text x="285" y="125" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">📒 VRF-OA 路由表</text>' +
            '<text x="285" y="156" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11">192.168.10.0/24</text>' +
            '<text x="285" y="180" text-anchor="middle" fill="#cbd5e1" font-size="10.5">绑定 GE0/0/1 (办公)</text>' +
            '<text x="285" y="218" text-anchor="middle" fill="#6ee7b7" font-size="10.2">✅ 独立转发表</text>' +
            '<rect x="392" y="100" width="166" height="142" rx="10" fill="#0b1222" stroke="#f59e0b" stroke-width="2" />' +
            '<text x="475" y="125" text-anchor="middle" fill="#fcd34d" font-size="12" font-weight="700">📒 VRF-PROD 路由表</text>' +
            '<text x="475" y="156" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11">192.168.10.0/24</text>' +
            '<text x="475" y="180" text-anchor="middle" fill="#cbd5e1" font-size="10.5">绑定 GE0/0/2 (生产)</text>' +
            '<text x="475" y="218" text-anchor="middle" fill="#fcd34d" font-size="10.2">✅ 同 IP 段不冲突!</text>' +
            '<line x1="380" y1="96" x2="380" y2="248" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="6 4" />' +
            '<rect x="24" y="138" width="134" height="58" rx="9" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
            '<text x="91" y="171" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 办公网 OA</text>' +
            '<rect x="602" y="138" width="134" height="58" rx="9" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
            '<text x="669" y="171" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🏭 生产网 PROD</text>' +
            '<line x1="158" y1="167" x2="202" y2="167" stroke="#10b981" stroke-width="3" />' +
            '<line x1="558" y1="167" x2="602" y2="167" stroke="#f59e0b" stroke-width="3" />'
          : /* 防火墙 Zone + 状态检测视图 */
            '<rect x="20" y="54" width="174" height="122" rx="10" fill="#0b1222" stroke="#10b981" stroke-width="2" />' +
            '<text x="107" y="79" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">Trust 区 (优先级 85)</text>' +
            '<text x="107" y="116" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 员工电脑</text>' +
            '<text x="107" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10.2">192.168.10.20</text>' +
            '<rect x="276" y="48" width="208" height="134" rx="12" fill="#1e293b" stroke="' + (isAttack ? "#f43f5e" : "#38bdf8") + '" stroke-width="2.6" />' +
            '<text x="380" y="72" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔥 华为防火墙 (Local=100)</text>' +
            '<text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="10.5">DMZ 服务器区 (优先级 50)</text>' +
            '<rect x="296" y="112" width="168" height="52" rx="8" fill="' + (isAttack ? "#881337" : "#065f46") + '" />' +
            '<text x="380" y="135" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' +
            (isAttack ? "⛔ 无会话记录! 丢弃!" : isBack ? "⚡ 命中会话表! 秒回!" : "✅ 首包过策略→建会话") + "</text>" +
            '<text x="380" y="153" text-anchor="middle" fill="#e2e8f0" font-size="9.5">' +
            (isAttack ? "default action deny" : "tcp 192.168.10.20 → 443") + "</text>" +
            '<rect x="566" y="54" width="174" height="122" rx="10" fill="#0b1222" stroke="' + (isAttack ? "#f43f5e" : "#f59e0b") + '" stroke-width="2" />' +
            '<text x="653" y="79" text-anchor="middle" fill="' + (isAttack ? "#fda4af" : "#fcd34d") + '" font-size="12" font-weight="700">Untrust 区 (优先级 5)</text>' +
            '<text x="653" y="116" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">' + (isAttack ? "🕵️ 黑客扫描" : "🌐 互联网网站") + "</text>" +
            '<text x="653" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10.2">' + (isAttack ? "主动偷袭内网" : "203.0.113.88:443") + "</text>" +
            '<line x1="194" y1="115" x2="276" y2="115" stroke="' + (isAttack ? "#334155" : "#10b981") + '" stroke-width="4" />' +
            '<line x1="484" y1="115" x2="566" y2="115" stroke="' + (isAttack ? "#f43f5e" : isBack ? "#38bdf8" : "#10b981") + '" stroke-width="4" />' +
            '<rect x="20" y="196" width="720" height="72" rx="10" fill="#111827" stroke="#334155" />' +
            '<text x="36" y="220" fill="#f8fafc" font-size="11.5" font-weight="700">📒 防火墙内存 · 动态会话表（display firewall session table）</text>' +
            '<text x="36" y="246" fill="' + (isAttack ? "#fda4af" : "#6ee7b7") + '" font-family="monospace" font-size="11">' +
            (isAttack
              ? "检索黑客源 IP ... ❌ 未找到匹配会话！拒绝偷袭数据包！"
              : "tcp  VPN: public  192.168.10.20:51234  -->  203.0.113.88:443  [状态: ACTIVE · 剩余TTL 119s]") +
            "</text>") +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 手把手实验：lab-fw-zone-vrf-vpn（安全域策略 + GRE over IPsec + VRF）
   * ======================================================================== */
  regLab("lab-fw-zone-vrf-vpn", function (containerEl, onAllMissionsDone) {
    var state = {
      fwPolicy: "none",     // "none" | "untrust-open" | "trust-out"
      vpnMode: "gre-only",  // "gre-only" | "gre-ipsec-esp" | "ipsec-ah"
      vrfIso: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>总部边界安全加固演练：</strong>请配置防火墙安全策略、选择既能跑 OSPF 又能强加密的 VPN 方案，并开启 VRF 隔离两套撞号内网！",
      missions: [
        { done: false, text: "只放行 Trust → Untrust 出站方向（靠状态检测自动放回程，绝不放开 Untrust → Trust）。" },
        { done: false, text: "把跨公网专线升级为「GRE over IPsec (ESP)」，兼顾 OSPF 动态路由与强加密。" },
        { done: false, text: "开启 VRF（VPN Instance）把办公网 OA 与生产网 PROD 彻底隔离成两张路由表。" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.fwPolicy === "trust-out";
      state.missions[1].done = state.vpnMode === "gre-ipsec-esp";
      state.missions[2].done = state.vrfIso;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var fwOk = state.fwPolicy === "trust-out";
      var vpnOk = state.vpnMode === "gre-ipsec-esp";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 218" role="img" aria-label="防火墙策略VPN与VRF实验状态图">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (fwOk && vpnOk && state.vrfIso ? "#064e3b" : "#1e293b") + '" stroke="' + (fwOk && vpnOk && state.vrfIso ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (fwOk && vpnOk && state.vrfIso
          ? "🎉 边界钢铁长城建成：安全策略零漏洞 + GRE over IPsec 加密 + VRF 双表隔离！"
          : "📊 体检：防火墙策略 " + (fwOk ? "✅" : "⚠️") + "  |  VPN 加密 " + (vpnOk ? "✅" : "⚠️") + "  |  VRF 隔离 " + (state.vrfIso ? "✅" : "⚠️")) +
        "</text>" +

        '<rect x="18" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (fwOk ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="134" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔥 防火墙安全策略</text>' +
        '<text x="134" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.4">' +
        (fwOk ? "仅放 Trust → Untrust" : state.fwPolicy === "untrust-open" ? "高危! 放开了 Untrust→Trust" : "默认全拒绝 (员工断网)") + "</text>" +
        '<rect x="30" y="138" width="208" height="38" rx="8" fill="' + (fwOk ? "#065f46" : "#881337") + '" />' +
        '<text x="134" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' +
        (fwOk ? "✅ 回包靠会话表, 偷袭全拦!" : state.fwPolicy === "untrust-open" ? "🚨 黑客直接长驱直入!" : "❌ 员工无法打开外网") + "</text>" +

        '<rect x="264" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (vpnOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔐 总部↔分部 VPN</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.4">' +
        (vpnOk ? "GRE over IPsec (ESP)" : state.vpnMode === "gre-only" ? "纯 GRE (明文裸奔!)" : "IPsec AH (无加密/无组播)") + "</text>" +
        '<rect x="276" y="138" width="208" height="38" rx="8" fill="' + (vpnOk ? "#065f46" : "#78350f") + '" />' +
        '<text x="380" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' +
        (vpnOk ? "✅ OSPF 可通 + 强加密!" : "⚠️ 未同时满足加密与组播") + "</text>" +

        '<rect x="510" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.vrfIso ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="626" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🏢 VRF 路由表隔离</text>' +
        '<text x="626" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.4">' +
        (state.vrfIso ? "VRF-OA / VRF-PROD 独立" : "共用全局表 (192.168.10 撞号!)") + "</text>" +
        '<rect x="522" y="138" width="208" height="38" rx="8" fill="' + (state.vrfIso ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="626" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' +
        (state.vrfIso ? "✅ 同 IP 段零冲突互不可见" : "⚠️ 路由冲突且无隔离") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为防火墙安全策略 + GRE over IPsec + VRF 配置对照",
        "[FW] security-policy",
        state.fwPolicy === "trust-out"
          ? "[FW-policy-security] rule name TRUST_TO_UNTRUST\n[FW-policy-security-rule-TRUST_TO_UNTRUST] source-zone trust\n[FW-policy-security-rule-TRUST_TO_UNTRUST] destination-zone untrust\n[FW-policy-security-rule-TRUST_TO_UNTRUST] action permit"
          : "# [待加固] 请仅放行 trust → untrust，回包由状态检测会话表自动放行！",
        state.vpnMode === "gre-ipsec-esp"
          ? "[R1] ipsec proposal P1\n[R1-ipsec-proposal-P1] transform esp   # ✅ GRE over IPsec ESP 强加密"
          : "# [未达标] 请选用 GRE over IPsec (ESP)",
        state.vrfIso
          ? "[Core] ip vpn-instance OA\n[Core] ip vpn-instance PROD\n[Core-GigabitEthernet0/0/1] ip binding vpn-instance OA"
          : "# [待开启] 创建 VRF 实例并绑定对应接口"
      ].join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 防火墙安全策略</h4>" +
        '      <select data-ctrl="fw" aria-label="选择防火墙策略">' +
        '        <option value="none"' + (state.fwPolicy === "none" ? " selected" : "") + ">全默认拒绝（员工上不了网）</option>" +
        '        <option value="untrust-open"' + (state.fwPolicy === "untrust-open" ? " selected" : "") + ">错例：双向全放开（含 Untrust→Trust）</option>" +
        '        <option value="trust-out"' + (state.fwPolicy === "trust-out" ? " selected" : "") + ">正确：只放行 Trust → Untrust</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 跨公网 VPN 方案</h4>" +
        '      <select data-ctrl="vpn" aria-label="选择VPN方案">' +
        '        <option value="gre-only"' + (state.vpnMode === "gre-only" ? " selected" : "") + ">仅 GRE（能跑 OSPF，但明文裸奔）</option>" +
        '        <option value="ipsec-ah"' + (state.vpnMode === "ipsec-ah" ? " selected" : "") + ">仅 IPsec AH（不加密，不支持组播）</option>" +
        '        <option value="gre-ipsec-esp"' + (state.vpnMode === "gre-ipsec-esp" ? " selected" : "") + ">GRE over IPsec ESP（全能强加密!）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ VRF 多租户路由隔离</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.vrfIso ? " good" : " action") + '" data-act="vrf">' +
        (state.vrfIso ? "🏢 VRF-OA / VRF-PROD 已隔离 ✅" : "🏢 开启 VRF 隔离办公与生产网") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为防火墙 / IPsec / VRF 命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="fw"]', "change", function (el) {
        state.fwPolicy = el.value;
        if (el.value === "trust-out") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>满分安全策略！</strong>员工主动出站首包建好会话表，回包秒放行；外网黑客没邀请的偷袭数据包全部被拦在门外！";
        } else if (el.value === "untrust-open") {
          state.feedbackTone = "err";
          state.feedbackHtml = "🚨 <strong>门户大开！</strong>防火墙自带状态检测，<strong>绝对不需要</strong>手工放开 <code>Untrust → Trust</code> 来让回包进来，放开等于把黑客迎进内网！";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 当前所有安全域之间默认全拒绝，员工无法上网，请配置仅放行 <code>Trust → Untrust</code>。";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-ctrl="vpn"]', "change", function (el) {
        state.vpnMode = el.value;
        if (el.value === "gre-ipsec-esp") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "🔐 <strong>黄金组合就绪！</strong>GRE 透传 OSPF 组播路由，IPsec <code>ESP</code> 提供高强度加密和防篡改，财务数据稳稳穿越公网！";
        } else if (el.value === "ipsec-ah") {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ <code>AH</code> 只做校验不加密（数据仍是明文）且不支持 NAT 穿越和原生 OSPF 组播！请选 <code>GRE over IPsec ESP</code>。";
        } else {
          state.feedbackTone = "err";
          state.feedbackHtml = "🚨 纯 <code>GRE</code> 在公网上是纯明文裸奔的！财务数据会被半路抓包窃取，请升级为 <code>GRE over IPsec ESP</code>。";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="vrf"]', "click", function () {
        state.vrfIso = !state.vrfIso;
        state.feedbackTone = state.vrfIso ? "ok" : "warn";
        state.feedbackHtml = state.vrfIso
          ? "✅ <strong>平行宇宙建立！</strong>办公网 <code>VRF-OA</code> 和生产网 <code>VRF-PROD</code> 各自拥有独立路由表，就算两套网都用 <code>192.168.10.0/24</code> 也不冲突！"
          : "⚠️ 已关闭 VRF，两套撞号私网挤在全局路由表里互相冲突。";
        checkCompletion();
        render();
      });
    }

    render();
  });
})();
