/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 3A/3B 章（WP-02）V2.0 互动组件（3-1 ~ 3-5）
 * 严格使用纯 ES5 语法（var + function）兼容所有浏览器，挂载时不启动定时器，零 <select> 下拉框
 */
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

  function formatRichInline(str) {
    var tokens = [];
    var escaped = escapeHtml(str).replace(/\x60([^\x60]+)\x60/g, function (_m, code) {
      var idx = tokens.length;
      tokens.push("<code>" + code + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });
    escaped = escaped.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    return escaped.replace(/\u0000CODE(\d+)\u0000/g, function (_m, idx) {
      return tokens[parseInt(idx, 10)] || "";
    });
  }

  function renderMissionListHtml(missions) {
    var i, html = '<div class="lab-mission-list">';
    for (i = 0; i < missions.length; i++) {
      html +=
        '<div class="mission-item' + (missions[i].done ? " done" : "") + '">' +
        '<span class="mission-check">' + (missions[i].done ? "✅" : "⬜") + "</span>" +
        "<span>" + formatRichInline(missions[i].text) + "</span>" +
        "</div>";
    }
    html += "</div>";
    return html;
  }

  function renderTraceStripHtml(hops) {
    var i, html = '<div class="trunk-trace-strip">';
    for (i = 0; i < hops.length; i++) {
      if (i > 0) html += '<span class="trunk-trace-arrow">→</span>';
      html += '<span class="trunk-trace-hop ' + (hops[i].cls || "") + '">' + escapeHtml(hops[i].label) + "</span>";
    }
    html += "</div>";
    return html;
  }

  function buildPacketChip(text, bg, stroke, textColor) {
    var w = Math.max(58, text.length * 8 + 18);
    var x0 = -Math.round(w / 2);
    return (
      '<rect x="' + x0 + '" y="-12" width="' + w + '" height="24" rx="12" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.8" />' +
      '<text x="0" y="4" text-anchor="middle" fill="' + (textColor || "#f8fafc") + '" font-size="10.2" font-weight="700">' + escapeHtml(text) + "</text>"
    );
  }

  function buildAnimatedPacket(pathD, dur, begin, text, bg, stroke, textColor) {
    return (
      "<g>" +
      buildPacketChip(text, bg, stroke, textColor) +
      '<animateMotion path="' + pathD + '" dur="' + dur + '" begin="' + (begin || "0s") + '" repeatCount="indefinite" fill="freeze" />' +
      "</g>"
    );
  }

  function renderVizShell(containerEl, steps, current, svg, onChange, onReplay) {
    var s = steps[current];
    var btns = "";
    var i;
    for (i = 0; i < steps.length; i++) {
      btns += '<button type="button" class="btn-dark' + (i === current ? " active" : "") + '" data-step="' + i + '">' + escapeHtml(steps[i].shortLabel) + "</button>";
    }
    containerEl.innerHTML =
      '<div class="viz-box"><div class="viz-stage">' + svg + "</div>" +
      '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
      '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
      (typeof onReplay === "function" ? '<button type="button" class="btn-dark" data-act="replay">↻ 重播本步动画</button>' : "") +
      '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
      '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
      "</div></div></div></div>";
    var stepBtns = containerEl.querySelectorAll("[data-step]");
    for (i = 0; i < stepBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          onChange(parseInt(btn.getAttribute("data-step"), 10));
        });
      })(stepBtns[i]);
    }
    var replay = containerEl.querySelector('[data-act="replay"]');
    var prev = containerEl.querySelector('[data-act="prev"]');
    var next = containerEl.querySelector('[data-act="next"]');
    if (replay && typeof onReplay === "function") replay.addEventListener("click", function () { onReplay(); });
    if (prev) prev.addEventListener("click", function () { if (current > 0) onChange(current - 1); });
    if (next) next.addEventListener("click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * 3-1：VLAN 间路由（单臂路由 vs 三层交换机 VLANIF）
   * ======================================================================== */
  function mountVizIntervlan(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 二层隔离", banner: "VLAN 10（财务）和 VLAN 20（研发）彻底隔音，纯二层交换机无法互访！", explain: "<strong>痛点出现：</strong>划完 VLAN 后安全了，但财务 PC1（<code>192.168.10.10</code>）和研发 PC2（<code>192.168.20.20</code>）既不同 VLAN 又不同网段，数据包直接撞上隔音墙！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 单臂路由", banner: "一根 Trunk 线接到路由器劈子接口（往返挤一根线容易堵车！）", explain: "<strong>老式过渡方案：</strong>用 <code>GE0/0/1.10</code> 和 <code>.20</code> 分别拆封标签（别忘 <code>arp broadcast enable</code>），但上下行流量都挤同一根物理网线，带宽易成瓶颈。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. VLANIF 架构", banner: "三层交换机内部创建 Vlanif 10 / Vlanif 20 充当虚拟网关！", explain: "<strong>企业主流首选：</strong>不用拉线绕道街对面路由器！三层交换机自带 <code>Vlanif 10 (.10.254)</code> 和 <code>Vlanif 20 (.20.254)</code> 虚拟网关口，芯片内部极速直转。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拆旧查表", banner: "包进 Vlanif 10 → 撕旧 MAC/标签 → 查路由表命中 Vlanif 20！", explain: "<strong>内层 IP 锁死不变：</strong>SW1 剥掉外层 MAC（PC1 → MM-10）和 VLAN 10 标签，读到目的 IP <code>192.168.20.20</code>，查直连路由命中 <code>Vlanif 20</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 换壳送达", banner: "换上新 MAC（MM-20 → PC2）从 VLAN 20 出口撕标送达！", explain: "<strong>跨 VLAN 通关：</strong>内层 IP <code>10.10 → 20.20</code> 一字未改，外层 MAC 彻底换成 <code>MM-20 → PC2</code>，从 <code>G0/0/2</code> 干干净净交给研发 PC2！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(idx) {
      var bg = idx === 0 ? "#450a0a" : idx === 1 ? "#451a03" : idx === 4 ? "#064e3b" : "#0c4a6e";
      var stroke = idx === 0 ? "#f43f5e" : idx === 1 ? "#f59e0b" : idx === 4 ? "#10b981" : "#38bdf8";
      var line1 = "";
      var line2 = "";
      if (idx === 0) {
        line1 = "隔离原因：PC1(VLAN 10 / 10.10/24) ≠ PC2(VLAN 20 / 20.20/24)，缺少三层网关！";
        line2 = "数据包撞上二层 VLAN 隔音墙，无法跨广播域转发 → 丢弃！";
      } else if (idx === 1) {
        line1 = "单臂路由：SW1 ──(Trunk 1根线)── R1 子接口 GE0/0/1.10 ↔ GE0/0/1.20";
        line2 = "⚠️ 缺点：进出挤同一根线带宽减半；子接口必敲 arp broadcast enable！";
      } else if (idx === 2) {
        line1 = "外层 MAC: [ PC1 → MM-10 ]  |  内层 IP: [ 192.168.10.10 → 192.168.20.20 ]";
        line2 = "PC1 发现跨网段，先把包发给自己的虚拟网关 Vlanif 10 (192.168.10.254)";
      } else if (idx === 3) {
        line1 = "拆旧壳: 撕掉 MAC(MM-10) & TAG=10  →  查路由表: 192.168.20.0/24 Direct Vlanif20";
        line2 = "ASIC 硬件芯片内部极速直转，不占任何外部物理网线！";
      } else {
        line1 = "外层 MAC: [ MM-20 → PC2 ]  |  内层 IP: [ 192.168.10.10 → 192.168.20.20 ] (未变!)";
        line2 = "黄金铁律：跨 VLAN 转发时「内层 IP 锁死不变，外层 MAC 每过三层换新」！";
      }
      return (
        '<rect x="20" y="232" width="720" height="74" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="34" y="250" fill="#7dd3fc" font-size="10.2" font-weight="700">🔬 报文与路由 X 光透视条</text>' +
        '<rect x="30" y="258" width="700" height="40" rx="7" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.5" />' +
        '<text x="380" y="274" text-anchor="middle" fill="#f8fafc" font-size="10.6" font-weight="700">' + escapeHtml(line1) + "</text>" +
        '<text x="380" y="291" text-anchor="middle" fill="#fde68a" font-size="9.8">' + escapeHtml(line2) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var isStick = current === 1;
      var swY = isStick ? 132 : 94;
      var swH = isStick ? 78 : 112;
      var routerSvg = isStick
        ? '<line x1="380" y1="98" x2="380" y2="132" stroke="#f59e0b" stroke-width="4" stroke-dasharray="6 4" class="pkt-link-march" />' +
          '<rect x="292" y="52" width="176" height="46" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="380" y="72" text-anchor="middle" fill="#fde68a" font-size="11.2" font-weight="700">🧭 路由器 R1 (单臂路由)</text>' +
          '<text x="380" y="89" text-anchor="middle" fill="#fcd34d" font-size="9.6">GE0/0/1.10 ↔ .20 · 共用 1 根线</text>'
        : "";
      var swInner = isStick
        ? '<text x="380" y="158" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 二层 SW1</text>' +
          '<text x="380" y="178" text-anchor="middle" fill="#fde68a" font-size="9.8">仅透传 Trunk TAG=10 / 20</text>'
        : '<text x="380" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">⚡ 三层交换机 SW1</text>' +
          '<rect x="290" y="128" width="84" height="42" rx="7" fill="' + (current === 2 || current === 3 ? "#0c4a6e" : "#1e293b") + '" stroke="' + (current === 2 || current === 3 ? "#38bdf8" : "#475569") + '" stroke-width="1.6"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
          '<text x="332" y="146" text-anchor="middle" fill="#bae6fd" font-size="9.6" font-weight="700">Vlanif 10</text>' +
          '<text x="332" y="161" text-anchor="middle" fill="#93c5fd" font-size="8.6">.10.254/MM-10</text>' +
          '<rect x="386" y="128" width="84" height="42" rx="7" fill="' + (current >= 3 ? "#064e3b" : "#1e293b") + '" stroke="' + (current >= 3 ? "#10b981" : "#475569") + '" stroke-width="1.6"' + (current === 4 ? ' class="pkt-node-pulse"' : "") + " />" +
          '<text x="428" y="146" text-anchor="middle" fill="#d1fae5" font-size="9.6" font-weight="700">Vlanif 20</text>' +
          '<text x="428" y="161" text-anchor="middle" fill="#6ee7b7" font-size="8.6">.20.254/MM-20</text>' +
          '<text x="380" y="191" text-anchor="middle" fill="' + (current >= 3 ? "#6ee7b7" : "#94a3b8") + '" font-size="9.4">' + (current === 0 ? "无三层网关 (隔音断开!)" : "ASIC 芯片内部线速直转") + "</text>";

      var anim = "";
      if (current === 0) {
        anim =
          '<g class="pkt-drop-shake"><rect x="368" y="96" width="24" height="108" rx="6" fill="#7f1d1d" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="380" y="155" text-anchor="middle" fill="#fecdd3" font-size="14" font-weight="900">✕</text></g>' +
          buildAnimatedPacket("M 188 156 L 352 156 L 260 156", "2.1s", "0s", "VLAN10 ✕", "#be123c", "#fb7185", "#fff");
      } else if (current === 1) {
        anim =
          buildAnimatedPacket("M 188 164 L 380 164 L 380 96", "2.2s", "0s", "TAG=10 ↑", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 380 96 L 380 164 L 572 164", "2.2s", "1.1s", "TAG=20 ↓", "#059669", "#6ee7b7", "#fff");
      } else if (current === 2) {
        anim = buildAnimatedPacket("M 188 152 L 332 152", "2.0s", "0s", "MAC→MM-10", "#0284c7", "#38bdf8", "#fff");
      } else if (current === 3) {
        anim =
          '<g class="pkt-tag-pop"><rect x="348" y="114" width="64" height="18" rx="9" fill="#f59e0b" stroke="#fde68a" />' +
          '<text x="380" y="126" text-anchor="middle" fill="#0f172a" font-size="8.8" font-weight="700">查表换壳</text></g>' +
          buildAnimatedPacket("M 332 149 L 428 149", "1.8s", "0s", "IP:10→20", "#b45309", "#fbbf24", "#fff");
      } else {
        anim = buildAnimatedPacket("M 428 152 L 572 152", "1.9s", "0s", "MAC→PC2 ✓", "#059669", "#6ee7b7", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay-key="' + replayKey + '" viewBox="0 0 760 320" role="img" aria-label="VLAN间路由单臂路由与VLANIF动态图解">' +
        '<rect x="18" y="10" width="724" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        routerSvg +
        '<rect x="28" y="96" width="174" height="108" rx="12" fill="rgba(14,116,144,0.16)" stroke="#38bdf8" stroke-dasharray="5 3" />' +
        '<text x="115" y="116" text-anchor="middle" fill="#7dd3fc" font-size="10.4" font-weight="700">VLAN 10 · 财务部</text>' +
        '<rect x="42" y="128" width="146" height="52" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="115" y="149" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">💻 PC1 (财务)</text>' +
        '<text x="115" y="167" text-anchor="middle" fill="#93c5fd" font-size="9.6">192.168.10.10/24</text>' +
        '<rect x="558" y="96" width="174" height="108" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-dasharray="5 3" />' +
        '<text x="645" y="116" text-anchor="middle" fill="#6ee7b7" font-size="10.4" font-weight="700">VLAN 20 · 研发部</text>' +
        '<rect x="572" y="128" width="146" height="52" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.8" />' +
        '<text x="645" y="149" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">💻 PC2 (研发)</text>' +
        '<text x="645" y="167" text-anchor="middle" fill="#6ee7b7" font-size="9.6">192.168.20.20/24</text>' +
        '<line x1="188" y1="152" x2="276" y2="152" stroke="' + (current >= 1 ? "#38bdf8" : "#64748b") + '" stroke-width="3.6" />' +
        '<line x1="484" y1="152" x2="572" y2="152" stroke="' + (current === 1 || current === 4 ? "#10b981" : "#64748b") + '" stroke-width="3.6" />' +
        '<rect x="276" y="' + swY + '" width="208" height="' + swH + '" rx="12" fill="#0f172a" stroke="' + (current >= 2 ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        swInner +
        anim +
        buildXraySvg(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabIntervlan(containerEl, onDone) {
    function createInit() {
      return {
        pc1Gw: "empty",
        v10PhysUp: false,
        v10Ip: "none",
        v20Ip: "10.254"
      };
    }
    var init = createInit();
    var st = {
      pc1Gw: init.pc1Gw,
      v10PhysUp: init.v10PhysUp,
      v10Ip: init.v10Ip,
      v20Ip: init.v20Ip,
      selectedNode: "v10",
      testedOk: false,
      lastSim: null,
      runId: 0,
      reported: false
    };

    function simulatePing() {
      st.runId += 1;
      var hops = [{ label: "PC1(10.10) 发跨网段包", cls: "" }];
      if (st.pc1Gw === "empty") {
        hops.push({ label: "PC1 无默认网关 → 无法出本网段", cls: "err" });
        return { ok: false, pathType: "err-pc1", tone: "err", hops: hops, reason: "❌ <strong>卡在 PC1：</strong>默认网关留空！PC1 发现目标 <code>20.20</code> 不在本网段，但不知道把包交给谁，直接报错「目的不可达」。" };
      }
      if (st.pc1Gw === "20.254") {
        hops.push({ label: "网关 20.254 跨网段 → ARP 找不到", cls: "err" });
        return { ok: false, pathType: "err-pc1", tone: "err", hops: hops, reason: "❌ <strong>卡在 PC1：</strong>默认网关填了 <code>192.168.20.254</code>，但 PC1 自己在 <code>10.x</code> 网段，根本够不到跨网段网关！" };
      }
      hops.push({ label: "ARP 找网关 10.254", cls: "tag10" });

      if (!st.v10PhysUp) {
        hops.push({ label: "G0/0/1 Down → Vlanif 10 趴着 Down!", cls: "err" });
        return { ok: false, pathType: "err-v10", tone: "err", hops: hops, reason: "❌ <strong>卡在 Vlanif 10（经典坑！）：</strong>虽然你配了 IP，但没有任何属于 VLAN 10 的物理口处于 <code>Up</code>，虚接口 <code>Vlanif 10</code> 不会活过来！" };
      }
      if (st.v10Ip === "none") {
        hops.push({ label: "Vlanif 10 未配 IP → 网关无响应", cls: "err" });
        return { ok: false, pathType: "err-v10", tone: "err", hops: hops, reason: "❌ <strong>卡在 Vlanif 10：</strong>还没给 <code>Vlanif 10</code> 配置 IP 地址 <code>192.168.10.254/24</code>！" };
      }
      if (st.v10Ip === "10.10") {
        hops.push({ label: "IP 冲突! 网关撞车 PC1 (.10)", cls: "err" });
        return { ok: false, pathType: "err-v10", tone: "err", hops: hops, reason: "❌ <strong>地址冲突：</strong><code>192.168.10.10</code> 已经被财务 PC1 用掉了！网关应设为 <code>192.168.10.254</code>。" };
      }
      if (st.v10Ip === "20.254") {
        hops.push({ label: "Vlanif 10 网段错配 20.254", cls: "err" });
        return { ok: false, pathType: "err-v10", tone: "err", hops: hops, reason: "❌ <strong>网段错配：</strong><code>Vlanif 10</code> 是财务网关，应配 <code>192.168.10.254/24</code>！" };
      }
      hops.push({ label: "进 Vlanif 10 拆旧 MAC/标签", cls: "tag10" });

      if (st.v20Ip !== "20.254") {
        hops.push({ label: "Vlanif 20 (" + st.v20Ip + ") 配置错误 → 丢包", cls: "err" });
        return { ok: false, pathType: "err-v20", tone: "err", hops: hops, reason: "❌ <strong>卡在 Vlanif 20：</strong>研发网关 <code>Vlanif 20</code> 当前是 <code>" + (st.v20Ip === "none" ? "未配置" : "192.168.10.254 (与 VLAN 10 重叠!)") + "</code>，请改为 <code>192.168.20.254/24</code>！" };
      }
      st.testedOk = true;
      hops.push({ label: "ASIC 查表转 Vlanif 20", cls: "tag20" });
      hops.push({ label: "换新 MAC → 撕标送达 PC2", cls: "ok" });
      hops.push({ label: "PC2 经 Vlanif 20→10 回包 ✓", cls: "ok" });
      return { ok: true, pathType: "ok", tone: "ok", hops: hops, reason: "🎉 <strong>跨 VLAN 双向互通成功！</strong>PC1(10.10) → Vlanif 10(10.254) → 芯片内转 → Vlanif 20(20.254) → PC2(20.20) 并原路回包，0% 丢包！" };
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 点击节点高亮配置卡，修好 Vlanif 10/20 与 PC1 网关后点击「Ping 研发 PC2」！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      if (sim) {
        if (sim.pathType === "ok") {
          bannerBg = "#064e3b";
          banner = "✅ 实测成功：内层 IP 10.10↔20.20 不变，外层 MAC 经 VLANIF 换新双向畅通！";
          anim = buildAnimatedPacket("M 170 124 L 590 124", "2.2s", "0s", "ICMP Echo ✓", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 590 142 L 170 142", "2.2s", "1.1s", "ICMP Reply ✓", "#059669", "#6ee7b7", "#fff");
        } else if (sim.pathType === "err-pc1") {
          bannerBg = "#4c0519";
          banner = "❌ PC1 网关配置错误，数据包连交换机都出不去！";
          anim = buildAnimatedPacket("M 170 132 L 220 132 L 220 184", "1.9s", "0s", "无网关 ✕", "#be123c", "#fb7185", "#fff");
        } else if (sim.pathType === "err-v10") {
          bannerBg = "#4c0519";
          banner = "❌ 卡在 Vlanif 10！检查物理口 Up 状态与 192.168.10.254 配置！";
          anim = buildAnimatedPacket("M 170 132 L 330 132 L 330 188", "2.0s", "0s", "Vlanif10 ✕", "#be123c", "#fb7185", "#fff");
        } else {
          bannerBg = "#4c0519";
          banner = "❌ 卡在 Vlanif 20！研发网关地址重叠或缺失！";
          anim = buildAnimatedPacket("M 170 132 L 430 132 L 430 188", "2.1s", "0s", "Vlanif20 ✕", "#be123c", "#fb7185", "#fff");
        }
      }
      var v10Ok = st.v10PhysUp && st.v10Ip === "10.254";
      var v20Ok = st.v20Ip === "20.254";
      var gwOk = st.pc1Gw === "10.254";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 232" role="img" aria-label="VLANIF三层网关排错沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.3" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="170" y1="132" x2="274" y2="132" stroke="' + (st.v10PhysUp ? "#38bdf8" : "#f43f5e") + '" stroke-width="4" ' + (st.v10PhysUp ? "" : 'stroke-dasharray="6 4"') + " />" +
        '<line x1="486" y1="132" x2="590" y2="132" stroke="' + (v20Ok ? "#10b981" : "#f59e0b") + '" stroke-width="4" />' +
        '<g class="trunk-sw-clickable" data-select-node="pc1">' +
        '<rect x="28" y="96" width="142" height="72" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "pc1" ? "#38bdf8" : gwOk ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "pc1" ? "3" : "2") + '" />' +
        '<text x="99" y="119" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">💻 财务 PC1</text>' +
        '<text x="99" y="137" text-anchor="middle" fill="#93c5fd" font-size="9.5">192.168.10.10/24</text>' +
        '<text x="99" y="154" text-anchor="middle" fill="' + (gwOk ? "#6ee7b7" : "#fda4af") + '" font-size="9.2">GW: ' + (st.pc1Gw === "empty" ? "(空!)" : "192.168." + st.pc1Gw) + "</text>" +
        "</g>" +
        '<rect x="274" y="72" width="212" height="118" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="380" y="93" text-anchor="middle" fill="#f8fafc" font-size="11.8" font-weight="700">⚡ 三层交换机 SW1</text>' +
        '<g class="trunk-sw-clickable" data-select-node="v10">' +
        '<rect x="286" y="102" width="88" height="62" rx="8" fill="' + (v10Ok ? "#0c4a6e" : "#450a0a") + '" stroke="' + (st.selectedNode === "v10" ? "#38bdf8" : v10Ok ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "v10" ? "2.6" : "1.8") + '" />' +
        '<text x="330" y="121" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Vlanif 10</text>' +
        '<text x="330" y="137" text-anchor="middle" fill="#bae6fd" font-size="8.7">' + (st.v10Ip === "none" ? "未配 IP" : "192.168." + st.v10Ip) + "</text>" +
        '<text x="330" y="153" text-anchor="middle" fill="' + (st.v10PhysUp ? "#6ee7b7" : "#fda4af") + '" font-size="8.6">' + (st.v10PhysUp ? "物理口: Up" : "物理口: Down!") + "</text>" +
        "</g>" +
        '<g class="trunk-sw-clickable" data-select-node="v20">' +
        '<rect x="386" y="102" width="88" height="62" rx="8" fill="' + (v20Ok ? "#064e3b" : "#451a03") + '" stroke="' + (st.selectedNode === "v20" ? "#38bdf8" : v20Ok ? "#10b981" : "#f59e0b") + '" stroke-width="' + (st.selectedNode === "v20" ? "2.6" : "1.8") + '" />' +
        '<text x="430" y="121" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Vlanif 20</text>' +
        '<text x="430" y="137" text-anchor="middle" fill="#d1fae5" font-size="8.7">' + (st.v20Ip === "none" ? "未配 IP" : "192.168." + st.v20Ip) + "</text>" +
        '<text x="430" y="153" text-anchor="middle" fill="#6ee7b7" font-size="8.6">物理口: Up</text>' +
        "</g>" +
        '<rect x="590" y="96" width="142" height="72" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />' +
        '<text x="661" y="119" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">💻 研发 PC2</text>' +
        '<text x="661" y="137" text-anchor="middle" fill="#6ee7b7" font-size="9.5">192.168.20.20/24</text>' +
        '<text x="661" y="154" text-anchor="middle" fill="#6ee7b7" font-size="9.2">GW: 192.168.20.254</text>' +
        anim +
        '<rect x="160" y="198" width="440" height="24" rx="6" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="214" text-anchor="middle" fill="#94a3b8" font-size="9.8">点击拓扑中的 PC1 / Vlanif 10 / Vlanif 20 高亮下方配置卡</text>' +
        "</svg>"
      );
    }

    function render() {
      var ms = [
        { text: "任务 1：把 VLAN 10 的物理口 G0/0/1 设为 Up，并给 `Vlanif 10` 配对 `192.168.10.254/24`", done: st.v10PhysUp && st.v10Ip === "10.254" },
        { text: "任务 2：把 `Vlanif 20` 修正为研发网段网关 `192.168.20.254/24`", done: st.v20Ip === "20.254" },
        { text: "任务 3：修正财务 PC1 的默认网关为 `192.168.10.254`", done: st.pc1Gw === "10.254" },
        { text: "任务 4：点击「PC1 Ping 研发 PC2」实测跨 VLAN 转发 0% 丢包", done: st.testedOk }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var cliPc = "PC1> ipconfig\nIP: 192.168.10.10/24\nGateway: " + (st.pc1Gw === "empty" ? "<未设置>" : "192.168." + st.pc1Gw);
      var cliV10 = "[SW1] interface Vlanif 10\n" + (st.v10Ip === "none" ? "# 未配置 IP" : "[SW1-Vlanif10] ip address 192.168." + st.v10Ip + " 24") + "\n# Status: " + (!st.v10PhysUp ? "Down / Down (缺Up物理口!)" : st.v10Ip === "none" ? "Up / Down (物理Up，未配IP!)" : "Up / Up");
      var cliV20 = "[SW1] interface Vlanif 20\n" + (st.v20Ip === "none" ? "# 未配置 IP" : "[SW1-Vlanif20] ip address 192.168." + st.v20Ip + " 24");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-act="ping">🚀 PC1 Ping 研发 PC2 (20.20)</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-act="pit">⚡ 体验经典坑：物理口 Down / 网关错网段</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "</div>" +
        (st.lastSim ? renderTraceStripHtml(st.lastSim.hops) : "") +
        '<div class="trunk-sw-grid grid-3">' +
        '<div class="trunk-sw-card' + (st.selectedNode === "pc1" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">💻 财务 PC1</span><span class="trunk-port-badge access">VLAN 10</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">默认网关</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.pc1Gw === "empty" ? " active-amber" : "") + '" data-k="pc1Gw" data-val="empty">留空</button>' +
        '<button type="button" class="trunk-chip' + (st.pc1Gw === "10.254" ? " active" : "") + '" data-k="pc1Gw" data-val="10.254">10.254</button>' +
        '<button type="button" class="trunk-chip' + (st.pc1Gw === "20.254" ? " active-amber" : "") + '" data-k="pc1Gw" data-val="20.254">20.254(跨段)</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliPc) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "v10" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">Vlanif 10</span><span class="trunk-port-badge ' + (st.v10PhysUp ? "trunk" : "access") + '">' + (st.v10PhysUp ? "Up" : "Down") + "</span></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">物理口</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.v10PhysUp ? " active-amber" : "") + '" data-k="v10PhysUp" data-val="0">Down(未插)</button>' +
        '<button type="button" class="trunk-chip' + (st.v10PhysUp ? " active" : "") + '" data-k="v10PhysUp" data-val="1">Up(G0/0/1)</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">网关 IP</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.v10Ip === "none" ? " active-amber" : "") + '" data-k="v10Ip" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.v10Ip === "10.10" ? " active-amber" : "") + '" data-k="v10Ip" data-val="10.10">10.10(冲突)</button>' +
        '<button type="button" class="trunk-chip' + (st.v10Ip === "10.254" ? " active" : "") + '" data-k="v10Ip" data-val="10.254">10.254</button>' +
        '<button type="button" class="trunk-chip' + (st.v10Ip === "20.254" ? " active-amber" : "") + '" data-k="v10Ip" data-val="20.254">20.254</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliV10) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "v20" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">Vlanif 20</span><span class="trunk-port-badge trunk">VLAN 20</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">网关 IP</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.v20Ip === "none" ? " active-amber" : "") + '" data-k="v20Ip" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.v20Ip === "10.254" ? " active-amber" : "") + '" data-k="v20Ip" data-val="10.254">10.254(重叠)</button>' +
        '<button type="button" class="trunk-chip' + (st.v20Ip === "20.254" ? " active" : "") + '" data-k="v20Ip" data-val="20.254">20.254</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliV20) + "</pre></div>" +
        '</div><div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + (st.lastSim ? st.lastSim.tone : "info") + '">' + (st.lastSim ? st.lastSim.reason : "👉 现场已预置典型故障：物理口 Down、Vlanif 10 未配、Vlanif 20 网段重叠、PC1 网关为空。请逐一修复并实测 Ping！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🏆 <strong>实验通关！</strong>已掌握 Vlanif 虚接口 Up 条件与跨 VLAN 网关排障！</div>' : "") +
        "</div></div>";

      var nodes = containerEl.querySelectorAll("[data-select-node]");
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () {
            st.selectedNode = n.getAttribute("data-select-node");
            render();
          });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("[data-k]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-k");
            var v = btn.getAttribute("data-val");
            st.testedOk = false;
            if (k === "v10PhysUp") st.v10PhysUp = v === "1";
            else st[k] = v;
            st.selectedNode = k === "pc1Gw" ? "pc1" : k === "v20Ip" ? "v20" : "v10";
            st.lastSim = null;
            render();
          });
        })(chips[i]);
      }
      var pingBtn = containerEl.querySelector('[data-act="ping"]');
      var pitBtn = containerEl.querySelector('[data-act="pit"]');
      var resetBtn = containerEl.querySelector('[data-act="reset"]');
      if (pingBtn) pingBtn.addEventListener("click", function () { st.lastSim = simulatePing(); render(); });
      if (pitBtn) pitBtn.addEventListener("click", function () {
        st.pc1Gw = "20.254";
        st.v10PhysUp = false;
        st.v10Ip = "10.254";
        st.v20Ip = "20.254";
        st.testedOk = false;
        st.selectedNode = "v10";
        st.lastSim = simulatePing();
        render();
      });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        var r = createInit();
        st.pc1Gw = r.pc1Gw; st.v10PhysUp = r.v10PhysUp; st.v10Ip = r.v10Ip; st.v20Ip = r.v20Ip;
        st.testedOk = false; st.lastSim = null; st.selectedNode = "v10";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 3-2：DHCP 与 DORA 四步曲
   * ======================================================================== */
  function mountVizDhcpDora(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. Discover", banner: "① Discover（广播）：谁是 DHCP 服务器？给我发个 IP！", explain: "<strong>广播喊话：</strong>新电脑刚插网线没有 IP（源 IP = <code>0.0.0.0</code>），只能向 <code>255.255.255.255</code> 吼一嗓子寻找 DHCP 服务器。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. Offer", banner: "② Offer（报价）：服务器 A 和 B 同时报出空闲号码！", explain: "<strong>候选报价：</strong>局域网内两台 DHCP 服务器收到后，分别从地址池挑一个空闲 IP（如 <code>.100</code> / <code>.200</code>）回复 Offer 报价。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Request(广播!)", banner: "③ Request（广播!）：我选服务器 A 的 .100，B 请收回 .200！", explain: "<strong>核心考点：</strong>电脑故意用<strong>广播</strong>发出 Request，一举两得：既正式向 A 确认选中，又让落选的 B 听见后把 <code>.200</code> 退回池子！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Ack", banner: "④ Ack（盖章）：成交！192.168.10.100 租给你 24 小时！", explain: "<strong>正式生效：</strong>服务器 A 回复 Ack 并附带掩码、网关、DNS 和租期，电脑免费 ARP 检测无冲突后立刻启用 IP 上网！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 50%续租", banner: "租期过半（T1=50% / 12h）：单播找原老板 A 续期！", explain: "<strong>到期前续租：</strong>第 12 小时（50%）电脑发<strong>单播 Request</strong> 续租；若 A 没回，第 21 小时（87.5%）改发广播 Request 求全场帮忙。" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(idx) {
      var bg = idx === 2 || idx === 3 ? "#064e3b" : "#0c4a6e";
      var stroke = idx === 2 || idx === 3 ? "#10b981" : "#38bdf8";
      var l1 = "", l2 = "";
      if (idx === 0) {
        l1 = "源 IP: 0.0.0.0  →  目的 IP: 255.255.255.255 (广播)  |  UDP 68 → 67";
        l2 = "新电脑还没有地址，只能大喇叭喊遍整个局域网寻找 DHCP 服务器！";
      } else if (idx === 1) {
        l1 = "Server A 报价: 192.168.10.100/24  |  Server B 报价: 192.168.10.200/24";
        l2 = "两台服务器同时各自预留一个空闲号，等待客户端挑选（通常先到先得）！";
      } else if (idx === 2) {
        l1 = "Request (广播!): Selected Server = A (.100)  |  落选方 B 收到后立刻释放 .200";
        l2 = "高频考点：为什么第 3 步还用广播？为了「通知选中方 + 让落选方退号」一石二鸟！";
      } else if (idx === 3) {
        l1 = "Ack 完整参数包：IP=.100 | 掩码=/24 | 网关=.254 | DNS=114.114.114.114 | 租期=24h";
        l2 = "客户端发免费 ARP 确认无人占用该 IP 后，正式启用地址上网！";
      } else {
        l1 = "续租时间轴：[ 0h ] ── 50% T1(12h 单播找A) ── 87.5% T2(21h 广播求救) ── 100%(24h 释放重领)";
        l2 = "只要 A 正常在线，T1 单播 Request 续租成功就会把计时器立刻重置回 0h！";
      }
      return (
        '<rect x="20" y="232" width="720" height="74" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="34" y="250" fill="#7dd3fc" font-size="10.2" font-weight="700">🔬 DHCP 报文与租期 X 光透视条</text>' +
        '<rect x="30" y="258" width="700" height="40" rx="7" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.5" />' +
        '<text x="380" y="274" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' + escapeHtml(l1) + "</text>" +
        '<text x="380" y="291" text-anchor="middle" fill="#fde68a" font-size="9.8">' + escapeHtml(l2) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var lines = "";
      var anim = "";
      var bBadge = "";
      if (current === 0) {
        lines = '<line x1="176" y1="128" x2="564" y2="96" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4" class="pkt-link-march" />' +
          '<line x1="176" y1="142" x2="564" y2="174" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4" class="pkt-link-march" />';
        anim = buildAnimatedPacket("M 176 128 L 564 96", "2.1s", "0s", "Discover(广)", "#b45309", "#fbbf24", "#fff") +
          buildAnimatedPacket("M 176 142 L 564 174", "2.1s", "0.2s", "Discover(广)", "#b45309", "#fbbf24", "#fff");
      } else if (current === 1) {
        lines = '<line x1="564" y1="96" x2="176" y2="128" stroke="#38bdf8" stroke-width="3" class="pkt-link-march" />' +
          '<line x1="564" y1="174" x2="176" y2="142" stroke="#94a3b8" stroke-width="2.6" stroke-dasharray="5 3" />';
        anim = buildAnimatedPacket("M 564 96 L 176 128", "2.1s", "0s", "Offer .100", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 564 174 L 176 142", "2.3s", "0.4s", "Offer .200", "#475569", "#94a3b8", "#fff");
      } else if (current === 2) {
        lines = '<line x1="176" y1="128" x2="564" y2="96" stroke="#10b981" stroke-width="3.6" class="pkt-link-march" />' +
          '<line x1="176" y1="142" x2="564" y2="174" stroke="#f43f5e" stroke-width="2.4" stroke-dasharray="5 3" />';
        anim = buildAnimatedPacket("M 176 128 L 564 96", "2.0s", "0s", "Request:选A", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 176 142 L 564 174", "2.0s", "0.1s", "Request(广)", "#be123c", "#fb7185", "#fff");
        bBadge = '<g class="pkt-tag-pop"><rect x="492" y="182" width="76" height="19" rx="9" fill="#7f1d1d" stroke="#f43f5e" /><text x="530" y="195" text-anchor="middle" fill="#fecdd3" font-size="8.8" font-weight="700">收回 .200</text></g>';
      } else if (current === 3) {
        lines = '<line x1="564" y1="96" x2="176" y2="128" stroke="#10b981" stroke-width="3.8" class="pkt-link-march" />' +
          '<line x1="176" y1="142" x2="564" y2="174" stroke="#334155" stroke-width="1.5" stroke-dasharray="4 4" />';
        anim = buildAnimatedPacket("M 564 96 L 176 128", "2.0s", "0s", "Ack (24h✓)", "#059669", "#6ee7b7", "#fff");
      } else {
        lines = '<line x1="176" y1="128" x2="564" y2="96" stroke="#38bdf8" stroke-width="3.6" class="pkt-link-march" />';
        anim = buildAnimatedPacket("M 176 128 L 564 96", "2.0s", "0s", "T1单播续租", "#0284c7", "#38bdf8", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay-key="' + replayKey + '" viewBox="0 0 760 320" role="img" aria-label="DHCP DORA四步曲动态图解">' +
        '<rect x="18" y="10" width="724" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        lines +
        '<rect x="30" y="96" width="146" height="76" rx="10" fill="#1e293b" stroke="' + (current >= 3 ? "#10b981" : "#38bdf8") + '" stroke-width="2.2"' + (current === 3 ? ' class="pkt-node-pulse"' : "") + " />" +
        '<text x="103" y="122" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 新电脑 PC</text>' +
        '<text x="103" y="142" text-anchor="middle" fill="' + (current >= 3 ? "#6ee7b7" : "#fde68a") + '" font-size="10">' + (current >= 3 ? "192.168.10.100/24" : "IP: 0.0.0.0 (无)") + "</text>" +
        '<text x="103" y="159" text-anchor="middle" fill="#94a3b8" font-size="8.8">' + (current === 4 ? "第 12h (50%) 续租" : "UDP 端口 68") + "</text>" +
        '<rect x="564" y="64" width="164" height="58" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2.2"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
        '<text x="646" y="88" text-anchor="middle" fill="#6ee7b7" font-size="11.4" font-weight="700">🖥️ DHCP 服务器 A</text>' +
        '<text x="646" y="108" text-anchor="middle" fill="#94a3b8" font-size="9.6">地址池: .100 ~ .150</text>' +
        '<rect x="564" y="144" width="164" height="58" rx="10" fill="#0f172a" stroke="' + (current === 4 ? "#334155" : "#64748b") + '" stroke-width="1.8" opacity="' + (current === 4 ? "0.45" : "1") + '" />' +
        '<text x="646" y="168" text-anchor="middle" fill="#cbd5e1" font-size="11.4" font-weight="700">🖥️ DHCP 服务器 B</text>' +
        '<text x="646" y="188" text-anchor="middle" fill="#94a3b8" font-size="9.6">' + (current === 4 ? "静默不参与单播续租" : "地址池: .200 ~ .240") + "</text>" +
        bBadge +
        anim +
        buildXraySvg(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabDhcpDora(containerEl, onDone) {
    function createInit() {
      return {
        dhcpEnable: false,
        poolNet: "20.0/24",
        excluded: false,
        ifaceBind: "none"
      };
    }
    var init = createInit();
    var st = {
      dhcpEnable: init.dhcpEnable,
      poolNet: init.poolNet,
      excluded: init.excluded,
      ifaceBind: init.ifaceBind,
      selectedNode: "sw1",
      pcIp: "0.0.0.0",
      doraDone: false,
      renewDone: false,
      lastSim: null,
      runId: 0,
      reported: false
    };

    function runDora() {
      st.runId += 1;
      var hops = [{ label: "PC 发 Discover(广播)", cls: "tag10" }];
      if (!st.dhcpEnable) {
        st.pcIp = "0.0.0.0";
        hops.push({ label: "SW1 未开 dhcp enable → 丢弃超时", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>领号超时：</strong>系统视图忘了敲总开关 <code>dhcp enable</code>！交换机根本没启动 DHCP 服务。" };
      }
      if (st.ifaceBind !== "global") {
        st.pcIp = "0.0.0.0";
        hops.push({ label: "Vlanif 10 未绑 global → 无响应", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>接口没绑地址池：</strong>建好了池子，但忘了在 <code>Vlanif 10</code> 下敲 <code>dhcp select global</code>！" };
      }
      if (st.poolNet !== "10.0/24") {
        st.pcIp = "0.0.0.0";
        hops.push({ label: "地址池网段 20.x ≠ 网关 10.254 → 拒发", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>网段不匹配：</strong><code>Vlanif 10</code> 网关是 <code>192.168.10.254</code>，但池子填成了 <code>20.0/24</code>！" };
      }
      if (!st.excluded) {
        st.pcIp = "冲突(.250~.253!)";
        hops.push({ label: "Offer 发出已占用的静态地址 (.250~.253)", cls: "warn" });
        hops.push({ label: "免费 ARP 检测冲突 → 客户端发 DHCP Decline!", cls: "err" });
        return { ok: false, pathType: "conflict", tone: "err", hops: hops, reason: "💥 <strong>IP 冲突隐患！</strong>未配置 <code>excluded-ip-address</code>，地址池可能把已静态分配的服务器/打印机（<code>.250~.253</code>）或外部网关地址发出去（客户端检测到冲突会回 <code>DHCP Decline</code>）。<br><em>💡 真机补充：当本机同时做 DHCP 服务器与网关时，华为设备会自动保护本机 <code>Vlanif/gateway-list</code> 的 <code>.254</code>，但仍须排除其它静态地址段！</em>" };
      }
      st.pcIp = "192.168.10.249";
      st.doraDone = true;
      hops.push({ label: "Offer(.249)", cls: "tag10" });
      hops.push({ label: "Request(广)", cls: "tag20" });
      hops.push({ label: "Ack(24h) → 领号成功 ✓", cls: "ok" });
      return { ok: true, pathType: "ok", tone: "ok", hops: hops, reason: "🎉 <strong>DORA 四步曲成功！</strong>PC 安全领到 <code>192.168.10.249/24</code>（网关 <code>.254</code> 已被稳稳排除保护）。接下来试试点「T1 单播续租」！" };
    }

    function runRenew() {
      st.runId += 1;
      if (!st.doraDone) {
        return { ok: false, pathType: "err", tone: "warn", hops: [{ label: "PC 尚无 IP → 无法续租", cls: "warn" }], reason: "⚠️ 请先修好配置并点击「发起 DORA 领号」，拿到 IP 后才能体验 T1 续租！" };
      }
      st.renewDone = true;
      return {
        ok: true,
        pathType: "renew",
        tone: "ok",
        hops: [
          { label: "租期过半 T1(12h)", cls: "tag10" },
          { label: "单播 Request → SW1", cls: "tag20" },
          { label: "Ack 重置租期 24h ✓", cls: "ok" }
        ],
        reason: "✅ <strong>T1 (50% / 12h) 单播续租成功！</strong>电脑直接找原服务器 SW1 把租期重新重置为 24 小时！"
      };
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 修好 DHCP 总开关、网段、排除段与接口绑定后，发起 DORA 领号！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      if (sim) {
        if (sim.pathType === "ok") {
          bannerBg = "#064e3b";
          banner = "✅ DORA 成功：PC 已获取 192.168.10.249（网关 .254 被安全排除）！";
          anim = buildAnimatedPacket("M 186 126 L 560 126", "1.9s", "0s", "D→R", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 560 144 L 186 144", "1.9s", "0.95s", "O→Ack ✓", "#059669", "#6ee7b7", "#fff");
        } else if (sim.pathType === "renew") {
          bannerBg = "#064e3b";
          banner = "✅ T1 (50% / 12h) 单播续租成功，租期重置 24h！";
          anim = buildAnimatedPacket("M 186 135 L 560 135 L 186 135", "2.2s", "0s", "T1单播续租", "#059669", "#6ee7b7", "#fff");
        } else if (sim.pathType === "conflict") {
          bannerBg = "#4c0519";
          banner = "💥 警报：忘排除 .254，DHCP 把网关 IP 发给了 PC 导致撞车！";
          anim = '<g class="pkt-drop-shake">' + buildAnimatedPacket("M 560 135 L 230 135", "1.6s", "0s", "撞车 .254!", "#be123c", "#fb7185", "#fff") + "</g>";
        } else {
          bannerBg = "#4c0519";
          banner = "❌ DORA 失败，请查看下方逐跳追踪定位缺了哪一项配置！";
          anim = buildAnimatedPacket("M 186 135 L 390 135 L 390 184", "1.9s", "0s", "Discover ✕", "#be123c", "#fb7185", "#fff");
        }
      }
      var swOk = st.dhcpEnable && st.poolNet === "10.0/24" && st.excluded && st.ifaceBind === "global";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 226" role="img" aria-label="DHCP地址池与DORA仿真沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.3" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="186" y1="135" x2="560" y2="135" stroke="' + (swOk ? "#10b981" : "#f59e0b") + '" stroke-width="3.6" />' +
        '<g class="trunk-sw-clickable" data-select-node="pc">' +
        '<rect x="30" y="96" width="156" height="78" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "pc" ? "#38bdf8" : st.doraDone ? "#10b981" : "#f59e0b") + '" stroke-width="' + (st.selectedNode === "pc" ? "3" : "2") + '" />' +
        '<text x="108" y="121" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">💻 财务新电脑 PC</text>' +
        '<text x="108" y="141" text-anchor="middle" fill="' + (st.doraDone ? "#6ee7b7" : "#fde68a") + '" font-size="9.8" font-weight="700">IP: ' + escapeHtml(st.pcIp) + "</text>" +
        '<text x="108" y="159" text-anchor="middle" fill="#94a3b8" font-size="8.8">' + (st.renewDone ? "租期已续至 24h" : st.doraDone ? "租期: 24h (待续)" : "等待自动领号") + "</text>" +
        "</g>" +
        '<g class="trunk-sw-clickable" data-select-node="sw1">' +
        '<rect x="560" y="84" width="170" height="102" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "sw1" ? "#38bdf8" : swOk ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "sw1" ? "3" : "2") + '" />' +
        '<text x="645" y="108" text-anchor="middle" fill="#fff" font-size="11.4" font-weight="700">⚡ SW1 (DHCP 服务器)</text>' +
        '<text x="645" y="127" text-anchor="middle" fill="' + (st.dhcpEnable ? "#6ee7b7" : "#fda4af") + '" font-size="9.2">全局开关: ' + (st.dhcpEnable ? "已开" : "未开!") + "</text>" +
        '<text x="645" y="144" text-anchor="middle" fill="' + (st.poolNet === "10.0/24" ? "#6ee7b7" : "#fde68a") + '" font-size="9.2">池网段: 192.168.' + st.poolNet + "</text>" +
        '<text x="645" y="161" text-anchor="middle" fill="' + (st.excluded ? "#6ee7b7" : "#fda4af") + '" font-size="9.2">排除 .254: ' + (st.excluded ? "已排除 ✓" : "未排除!") + "</text>" +
        '<text x="645" y="177" text-anchor="middle" fill="' + (st.ifaceBind === "global" ? "#6ee7b7" : "#fda4af") + '" font-size="9">Vlanif10: ' + (st.ifaceBind === "global" ? "global ✓" : "未绑定!") + "</text>" +
        "</g>" +
        anim +
        '<rect x="160" y="194" width="440" height="22" rx="6" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="209" text-anchor="middle" fill="#94a3b8" font-size="9.6">目标：为 VLAN 10（192.168.10.0/24，网关 .254）安全自动发号并模拟续租</text>' +
        "</svg>"
      );
    }

    function render() {
      var ms = [
        { text: "任务 1：开启全局 `dhcp enable` 并将池网段改为 `192.168.10.0/24`", done: st.dhcpEnable && st.poolNet === "10.0/24" },
        { text: "任务 2：开启 `excluded-ip-address` 排除网关 `.250~.254` 防冲突", done: st.excluded },
        { text: "任务 3：在 `Vlanif 10` 绑定 `dhcp select global` 并实测 DORA 领号", done: st.ifaceBind === "global" && st.doraDone },
        { text: "任务 4：点击「模拟 T1 (50% / 12h) 单播续租」验证租期续约", done: st.renewDone }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var cliPool = (st.dhcpEnable ? "[SW1] dhcp enable\n" : "# ⚠️ 未敲 dhcp enable\n") +
        "[SW1-ip-pool-vlan10] network 192.168." + (st.poolNet === "10.0/24" ? "10.0" : "20.0") + " mask 255.255.255.0\n" +
        "[SW1-ip-pool-vlan10] gateway-list 192.168." + (st.poolNet === "10.0/24" ? "10.254" : "20.254") + "\n" +
        (st.excluded ? "[SW1-ip-pool-vlan10] excluded-ip-address 192.168.10.250 192.168.10.254" : "# ⚠️ 未排除静态段 .250~.254!");
      var cliIf = "[SW1] interface Vlanif 10\n" + (st.ifaceBind === "global" ? "[SW1-Vlanif10] dhcp select global" : "# ⚠️ 未绑定 dhcp select global");
      var cliPc = "PC> ipconfig /renew\nIP: " + st.pcIp + "\nGateway: " + (st.doraDone ? "192.168.10.254" : "-");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-act="dora">🚀 模拟 PC 发起 DORA 领号</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-act="renew">🔄 模拟 T1 (50% / 12h) 单播续租</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-act="pit">⚡ 体验经典坑：忘排除网关 .254</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "</div>" +
        (st.lastSim ? renderTraceStripHtml(st.lastSim.hops) : "") +
        '<div class="trunk-sw-grid grid-3">' +
        '<div class="trunk-sw-card' + (st.selectedNode === "sw1" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">SW1 全局与地址池</span><span class="trunk-port-badge trunk">DHCP</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">总开关</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.dhcpEnable ? " active-amber" : "") + '" data-k="dhcpEnable" data-val="0">关闭</button>' +
        '<button type="button" class="trunk-chip' + (st.dhcpEnable ? " active" : "") + '" data-k="dhcpEnable" data-val="1">开启</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">池网段</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.poolNet === "20.0/24" ? " active-amber" : "") + '" data-k="poolNet" data-val="20.0/24">20.0/24</button>' +
        '<button type="button" class="trunk-chip' + (st.poolNet === "10.0/24" ? " active" : "") + '" data-k="poolNet" data-val="10.0/24">10.0/24</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">排.254</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.excluded ? " active-amber" : "") + '" data-k="excluded" data-val="0">不排除</button>' +
        '<button type="button" class="trunk-chip' + (st.excluded ? " active" : "") + '" data-k="excluded" data-val="1">排除.250-.254</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliPool) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "iface" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">Vlanif 10 绑定</span><span class="trunk-port-badge access">三层口</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">模式</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.ifaceBind === "none" ? " active-amber" : "") + '" data-k="ifaceBind" data-val="none">未绑定</button>' +
        '<button type="button" class="trunk-chip' + (st.ifaceBind === "global" ? " active" : "") + '" data-k="ifaceBind" data-val="global">global</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliIf) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "pc" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">💻 终端状态</span><span class="trunk-port-badge ' + (st.doraDone ? "trunk" : "access") + '">' + (st.doraDone ? "已获取" : "待领号") + "</span></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(cliPc) + "</pre></div>" +
        '</div><div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + (st.lastSim ? st.lastSim.tone : "info") + '">' + (st.lastSim ? st.lastSim.reason : "👉 请逐一修复 SW1 地址池三要素与接口绑定，再发起 DORA 领号与续租测试！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🏆 <strong>实验通关！</strong>已彻底掌握 DHCP DORA 四步曲、排除网关防冲突与 T1 单播续租！</div>' : "") +
        "</div></div>";

      var nodes = containerEl.querySelectorAll("[data-select-node]");
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () {
            st.selectedNode = n.getAttribute("data-select-node");
            render();
          });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("[data-k]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-k");
            var v = btn.getAttribute("data-val");
            if (k === "dhcpEnable") st.dhcpEnable = v === "1";
            else if (k === "excluded") st.excluded = v === "1";
            else st[k] = v;
            st.doraDone = false; st.renewDone = false; st.pcIp = "0.0.0.0"; st.lastSim = null;
            st.selectedNode = k === "ifaceBind" ? "iface" : "sw1";
            render();
          });
        })(chips[i]);
      }
      var doraBtn = containerEl.querySelector('[data-act="dora"]');
      var renewBtn = containerEl.querySelector('[data-act="renew"]');
      var pitBtn = containerEl.querySelector('[data-act="pit"]');
      var resetBtn = containerEl.querySelector('[data-act="reset"]');
      if (doraBtn) doraBtn.addEventListener("click", function () { st.lastSim = runDora(); render(); });
      if (renewBtn) renewBtn.addEventListener("click", function () { st.lastSim = runRenew(); render(); });
      if (pitBtn) pitBtn.addEventListener("click", function () {
        st.dhcpEnable = true; st.poolNet = "10.0/24"; st.excluded = false; st.ifaceBind = "global";
        st.doraDone = false; st.renewDone = false;
        st.lastSim = runDora();
        render();
      });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        var r = createInit();
        st.dhcpEnable = r.dhcpEnable; st.poolNet = r.poolNet; st.excluded = r.excluded; st.ifaceBind = r.ifaceBind;
        st.pcIp = "0.0.0.0"; st.doraDone = false; st.renewDone = false; st.lastSim = null;
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 3-3：IPv6 基础、缩写两铁律与接口初配
   * ======================================================================== */
  function mountVizIpv6Intro(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 地址扩容", banner: "IPv4（32 位，约 43 亿）枯竭 → IPv6（128 位，海量空间）！", explain: "<strong>空间对比：</strong>IPv6 把地址长度扩大了 4 倍，总量达到 <code>2^128</code>，足够给地球上每粒沙子分一个全球唯一 IP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 8组拆分", banner: "8 组 × 4 个十六进制字符（冒号隔开，不区分大小写）", explain: "<strong>先看全貌：</strong>示例 <code>2001:0DB8:0000:0000:0000:0000:0010:0001</code>，每组 16 位二进制，共 <code>8 × 16 = 128</code> 位。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 去前导 0", banner: "铁律 ①：每组开头的 0 全删，全 0 留 1 个，尾 0 绝不删！", explain: "<strong>注意细节：</strong><code>0DB8 → DB8</code>，<code>0001 → 1</code>，<code>0010 → 10</code>（<strong>末尾的 0 绝不能删！</strong>），每组 <code>0000 → 0</code>。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 唯一 ::", banner: "铁律 ②：连续 4 组全 0 压成唯一一个 :: ！", explain: "<strong>极致清爽：</strong><code>2001:DB8:0:0:0:0:10:1</code> → <strong><code>2001:DB8::10:1</code></strong>！还原时看不够 8 组就往 <code>::</code> 里补 0。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 双 :: 禁区", banner: "❌ 错例：2001:DB8::1::2（两个 :: 绝对非法！）", explain: "<strong>考试头号坑：</strong>一旦出现两个 <code>::</code>，路由器不知道左右各补几组 0，直接报错拒绝！整个地址里 <code>::</code> 最多只能用 1 次。" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(idx) {
      var bg = idx === 4 ? "#450a0a" : idx === 3 ? "#064e3b" : "#0c4a6e";
      var stroke = idx === 4 ? "#f43f5e" : idx === 3 ? "#10b981" : "#38bdf8";
      var l1 = "", l2 = "";
      if (idx === 0) {
        l1 = "IPv4: 32 位 (≈ 43 亿，已耗尽)   vs   IPv6: 128 位 (≈ 3.4 × 10^38)";
        l2 = "地址空间放大 2^96 倍，彻底告别 NAT 凑合过日子的时代！";
      } else if (idx === 1) {
        l1 = "总结构：8 组 × 16 位(4 个十六进制字符) = 128 位二进制";
        l2 = "每组用冒号 : 分隔，字母 A~F 大小写完全等价。";
      } else if (idx === 2) {
        l1 = "修剪规则：0DB8→DB8 | 0000→0 | 0010→10 (保留尾0!) | 0001→1";
        l2 = "新手易错：把 0010 误删成 1 会直接变成完全不同的地址！";
      } else if (idx === 3) {
        l1 = "还原公式：总共 8 组 − 已写 4 组 = :: 自动补回 4 组 0000";
        l2 = "最终结果：2001:DB8::10:1（清爽又唯一！）";
      } else {
        l1 = "歧义爆炸：2001:DB8::1::2 可还原为 (2组0+3组0) 或 (1组0+4组0)...";
        l2 = "RFC 标准直接判定非法！整条地址里 :: 最多只能出现 1 次。";
      }
      return (
        '<rect x="20" y="232" width="720" height="74" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="34" y="250" fill="#7dd3fc" font-size="10.2" font-weight="700">🔬 IPv6 结构与缩写 X 光透视条</text>' +
        '<rect x="30" y="258" width="700" height="40" rx="7" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.5" />' +
        '<text x="380" y="274" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + escapeHtml(l1) + "</text>" +
        '<text x="380" y="291" text-anchor="middle" fill="#fde68a" font-size="9.8">' + escapeHtml(l2) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var mid = "";
      var anim = "";
      if (current === 0) {
        mid =
          '<rect x="38" y="88" width="210" height="96" rx="12" fill="#450a0a" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="143" y="122" text-anchor="middle" fill="#fecdd3" font-size="14" font-weight="700">IPv4 · 32 位</text>' +
          '<text x="143" y="148" text-anchor="middle" fill="#fda4af" font-size="11">约 43 亿（已分完!）</text>' +
          '<rect x="406" y="72" width="316" height="128" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2.4" class="pkt-node-pulse" />' +
          '<text x="564" y="122" text-anchor="middle" fill="#d1fae5" font-size="17" font-weight="700">IPv6 · 128 位</text>' +
          '<text x="564" y="150" text-anchor="middle" fill="#6ee7b7" font-size="11.5">2^128 · 每粒沙子一个号</text>' +
          '<line x1="248" y1="136" x2="406" y2="136" stroke="#38bdf8" stroke-width="3.6" stroke-dasharray="6 4" class="pkt-link-march" />';
        anim = buildAnimatedPacket("M 252 136 L 402 136", "1.9s", "0s", "升级 4 倍!", "#0284c7", "#38bdf8", "#fff");
      } else if (current === 1 || current === 2) {
        var groups = current === 1
          ? ["2001", "0DB8", "0000", "0000", "0000", "0000", "0010", "0001"]
          : ["2001", "DB8", "0", "0", "0", "0", "10", "1"];
        var gx, i, boxes = "";
        for (i = 0; i < 8; i++) {
          gx = 38 + i * 86;
          var hi = current === 2 && (i === 1 || i === 6);
          boxes +=
            '<rect x="' + gx + '" y="98" width="76" height="68" rx="9" fill="' + (hi ? "#064e3b" : "#1e293b") + '" stroke="' + (hi ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
            '<text x="' + (gx + 38) + '" y="116" text-anchor="middle" fill="#94a3b8" font-size="8.6">第 ' + (i + 1) + " 组</text>" +
            '<text x="' + (gx + 38) + '" y="144" text-anchor="middle" fill="' + (hi ? "#6ee7b7" : "#fde68a") + '" font-size="16" font-weight="700" font-family="ui-monospace, monospace">' + groups[i] + "</text>";
        }
        mid = boxes +
          (current === 2 ? '<text x="592" y="186" text-anchor="middle" fill="#6ee7b7" font-size="10.2" font-weight="700">↑ 尾 0 保留!</text>' : "");
        anim = buildAnimatedPacket("M 76 76 L 678 76", "2.6s", "0s", current === 1 ? "扫描 8×16位" : "删前导 0!", current === 1 ? "#0284c7" : "#059669", current === 1 ? "#38bdf8" : "#6ee7b7", "#fff");
      } else if (current === 3) {
        mid =
          '<rect x="64" y="92" width="632" height="84" rx="14" fill="#0f172a" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="380" y="144" text-anchor="middle" fill="#6ee7b7" font-size="30" font-weight="700" font-family="ui-monospace, monospace">2001:DB8::10:1</text>' +
          '<g class="pkt-tag-pop"><rect x="330" y="160" width="100" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="176" text-anchor="middle" fill="#d1fae5" font-size="9.5" font-weight="700">折叠 4 组全 0</text></g>';
        anim = buildAnimatedPacket("M 110 72 L 650 72", "2.2s", "0s", "唯一 :: ✓", "#059669", "#6ee7b7", "#fff");
      } else {
        mid =
          '<g class="pkt-drop-shake">' +
          '<rect x="84" y="88" width="592" height="82" rx="14" fill="#450a0a" stroke="#f43f5e" stroke-width="2.6" />' +
          '<text x="380" y="138" text-anchor="middle" fill="#fda4af" font-size="28" font-weight="700" font-family="ui-monospace, monospace">2001:DB8::1::2  ✕</text>' +
          "</g>" +
          '<text x="380" y="198" text-anchor="middle" fill="#fecdd3" font-size="11.2" font-weight="700">出现两个 :: → 还原结果不唯一，路由器直接报错拒绝！</text>';
      }

      var svg =
        '<svg class="viz-svg" data-replay-key="' + replayKey + '" viewBox="0 0 760 320" role="img" aria-label="IPv6缩写两铁律动态图解">' +
        '<rect x="18" y="10" width="724" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        mid +
        anim +
        buildXraySvg(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabIpv6Intro(containerEl, onDone) {
    function createInit() {
      return {
        abbr: "double",
        globalIpv6: false,
        ifaceEnable: false,
        ifaceAddr: "none"
      };
    }
    var init = createInit();
    var st = {
      abbr: init.abbr,
      globalIpv6: init.globalIpv6,
      ifaceEnable: init.ifaceEnable,
      ifaceAddr: init.ifaceAddr,
      selectedNode: "abbr",
      testedOk: false,
      lastSim: null,
      runId: 0,
      reported: false
    };

    function runTest() {
      st.runId += 1;
      var hops = [{ label: "检查缩写合法性", cls: "" }];
      if (st.abbr === "double") {
        hops.push({ label: "出现双 :: → 非法拒绝!", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>缩写非法：</strong><code>2001:DB8::1::20</code> 出现了两次 <code>::</code>，整个 IPv6 地址最多只能用 1 次 <code>::</code>！" };
      }
      if (st.abbr === "tailzero") {
        hops.push({ label: "0020 误删尾 0 → 地址变错!", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>丢零啦：</strong><code>0020</code> 只能去掉前导 0 写成 <code>20</code>，末尾的 0 绝不能删成 <code>2</code>！" };
      }
      hops.push({ label: "缩写合规 ✓", cls: "tag10" });

      if (!st.globalIpv6) {
        hops.push({ label: "[R1] 未开全局 ipv6 总开关 → 报错", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>漏了总开关：</strong>华为设备必须先在系统视图 <code>[R1]</code> 敲一遍 <code>ipv6</code>，否则接口下 IPv6 命令会报错！" };
      }
      if (!st.ifaceEnable) {
        hops.push({ label: "GE0/0/1 缺 ipv6 enable → 未激活", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>接口未启用：</strong>请在 <code>[R1-GE0/0/1]</code> 下先敲 <code>ipv6 enable</code>（会自动生成 FE80 链路本地地址）！" };
      }
      if (st.ifaceAddr !== "10") {
        hops.push({ label: "前缀不匹配 PC1 (2001:DB8:10::/64)", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "❌ <strong>地址未配或前缀错误：</strong>PC1 在 <code>2001:DB8:10::/64</code>，请给 R1 配 <code>2001:db8:10::1 64</code>！" };
      }
      st.testedOk = true;
      hops.push({ label: "FE80:: 自动生成 & Up/Up", cls: "tag20" });
      hops.push({ label: "ping ipv6 通 ✓", cls: "ok" });
      return { ok: true, pathType: "ok", tone: "ok", hops: hops, reason: "🎉 <strong>通关！</strong>缩写完全合法，且 <code>display ipv6 interface brief</code> 已显示 <code>2001:DB8:10::1/64</code> Up/Up，<code>ping ipv6</code> 往返 0% 丢包！" };
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 目标：为 2001:0DB8:0000:0000:0001:0000:0000:0020 选对缩写，并配通 R1 双开关与 /64！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      if (sim && sim.pathType === "ok") {
        bannerBg = "#064e3b";
        banner = "✅ IPv6 双开关已开，ping ipv6 2001:db8:10::10 成功！";
        anim = buildAnimatedPacket("M 214 134 L 546 134", "1.9s", "0s", "Echo6 →", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 546 150 L 214 150", "1.9s", "0.95s", "← Reply ✓", "#059669", "#6ee7b7", "#fff");
      } else if (sim && sim.pathType === "err") {
        bannerBg = "#4c0519";
        banner = "❌ 校验失败！请根据下方逐跳追踪修正缩写或华为双开关！";
        anim = '<g class="pkt-drop-shake">' + buildAnimatedPacket("M 214 140 L 380 140", "1.6s", "0s", "IPv6 ✕", "#be123c", "#fb7185", "#fff") + "</g>";
      }
      var abbrOk = st.abbr === "ok";
      var r1Ok = st.globalIpv6 && st.ifaceEnable && st.ifaceAddr === "10";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 226" role="img" aria-label="IPv6缩写与双开关配置沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.1" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="214" y1="140" x2="546" y2="140" stroke="' + (r1Ok ? "#10b981" : "#f59e0b") + '" stroke-width="3.6" />' +
        '<g class="trunk-sw-clickable" data-select-node="iface">' +
        '<rect x="28" y="96" width="186" height="86" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "iface" || st.selectedNode === "global" ? "#38bdf8" : r1Ok ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "iface" || st.selectedNode === "global" ? "3" : "2") + '" />' +
        '<text x="121" y="119" text-anchor="middle" fill="#fff" font-size="11.4" font-weight="700">🧭 R1 · GE0/0/1</text>' +
        '<text x="121" y="138" text-anchor="middle" fill="' + (st.globalIpv6 ? "#6ee7b7" : "#fda4af") + '" font-size="9">全局 ipv6: ' + (st.globalIpv6 ? "已开 ✓" : "未开!") + "</text>" +
        '<text x="121" y="154" text-anchor="middle" fill="' + (st.ifaceEnable ? "#6ee7b7" : "#fda4af") + '" font-size="9">接口 enable: ' + (st.ifaceEnable ? "已开 (FE80::)" : "未开!") + "</text>" +
        '<text x="121" y="170" text-anchor="middle" fill="' + (st.ifaceAddr === "10" ? "#6ee7b7" : "#fde68a") + '" font-size="9">' + (st.ifaceAddr === "10" ? "2001:DB8:10::1/64" : st.ifaceAddr === "20" ? "2001:DB8:20::1/64" : "未配地址") + "</text>" +
        "</g>" +
        '<rect x="546" y="102" width="186" height="74" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />' +
        '<text x="639" y="127" text-anchor="middle" fill="#fff" font-size="11.4" font-weight="700">💻 终端 PC1</text>' +
        '<text x="639" y="147" text-anchor="middle" fill="#6ee7b7" font-size="9.6">2001:DB8:10::10/64</text>' +
        '<text x="639" y="164" text-anchor="middle" fill="#94a3b8" font-size="8.6">GW: 2001:DB8:10::1</text>' +
        anim +
        '<rect x="130" y="194" width="500" height="24" rx="6" fill="#020617" stroke="' + (abbrOk ? "#10b981" : "#f43f5e") + '" />' +
        '<text x="380" y="210" text-anchor="middle" fill="' + (abbrOk ? "#6ee7b7" : "#fda4af") + '" font-size="9.8" font-weight="700">缩写体检：' + (st.abbr === "ok" ? "2001:DB8::1:0:0:20 ✓" : st.abbr === "double" ? "2001:DB8::1::20 (双 :: 非法!)" : "2001:DB8::1:0:0:2 (误删尾 0!)") + "</text>" +
        "</svg>"
      );
    }

    function render() {
      var ms = [
        { text: "任务 1：为 `2001:0DB8:0000:0000:0001:0000:0000:0020` 选出合法缩写", done: st.abbr === "ok" },
        { text: "任务 2：在 `[R1]` 系统视图开启全局 `ipv6` 总开关", done: st.globalIpv6 },
        { text: "任务 3：在 `GE0/0/1` 开启 `ipv6 enable` 并配 `2001:db8:10::1 64`", done: st.ifaceEnable && st.ifaceAddr === "10" },
        { text: "任务 4：点击「验证并 ping ipv6」实测全通", done: st.testedOk }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var cliGlobal = st.globalIpv6 ? "[R1] ipv6\n# 全局 IPv6 已激活" : "# ⚠️ 未敲全局 ipv6!\n# 接口敲 IPv6 将报错";
      var cliIf = "[R1-GE0/0/1]\n" + (st.ifaceEnable ? "ipv6 enable\n" : "# ⚠️ 漏敲 ipv6 enable\n") + (st.ifaceAddr === "none" ? "# 未配地址" : "ipv6 address 2001:db8:" + st.ifaceAddr + "::1 64");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-act="test">🚀 验证缩写并 ping ipv6</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-act="pit">⚡ 体验经典坑：漏敲全局 ipv6</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "</div>" +
        (st.lastSim ? renderTraceStripHtml(st.lastSim.hops) : "") +
        '<div class="trunk-sw-grid grid-3">' +
        '<div class="trunk-sw-card' + (st.selectedNode === "abbr" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">✂️ 缩写体检</span><span class="trunk-port-badge ' + (st.abbr === "ok" ? "trunk" : "access") + '">' + (st.abbr === "ok" ? "合法" : "有误") + "</span></div>" +
        '<div class="trunk-chip-row" style="margin-bottom:8px;">' +
        '<button type="button" class="trunk-chip' + (st.abbr === "double" ? " active-amber" : "") + '" data-k="abbr" data-val="double">::1::20</button>' +
        '<button type="button" class="trunk-chip' + (st.abbr === "tailzero" ? " active-amber" : "") + '" data-k="abbr" data-val="tailzero">::1:0:0:2</button>' +
        '<button type="button" class="trunk-chip' + (st.abbr === "ok" ? " active" : "") + '" data-k="abbr" data-val="ok">::1:0:0:20</button>' +
        '</div><div style="font-size:10.5px;color:#94a3b8;word-break:break-all;">原: 2001:0DB8:0000:0000:0001:0000:0000:0020</div></div>' +
        '<div class="trunk-sw-card' + (st.selectedNode === "global" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">[R1] 全局总开关</span><span class="trunk-port-badge trunk">SYS</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">ipv6</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.globalIpv6 ? " active-amber" : "") + '" data-k="globalIpv6" data-val="0">关闭</button>' +
        '<button type="button" class="trunk-chip' + (st.globalIpv6 ? " active" : "") + '" data-k="globalIpv6" data-val="1">开启</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliGlobal) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "iface" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">GE0/0/1 接口视图</span><span class="trunk-port-badge access">IF</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">enable</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.ifaceEnable ? " active-amber" : "") + '" data-k="ifaceEnable" data-val="0">关</button>' +
        '<button type="button" class="trunk-chip' + (st.ifaceEnable ? " active" : "") + '" data-k="ifaceEnable" data-val="1">开</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">地址</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.ifaceAddr === "none" ? " active-amber" : "") + '" data-k="ifaceAddr" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.ifaceAddr === "10" ? " active" : "") + '" data-k="ifaceAddr" data-val="10">10::1/64</button>' +
        '<button type="button" class="trunk-chip' + (st.ifaceAddr === "20" ? " active-amber" : "") + '" data-k="ifaceAddr" data-val="20">20::1/64</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliIf) + "</pre></div>" +
        '</div><div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + (st.lastSim ? st.lastSim.tone : "info") + '">' + (st.lastSim ? st.lastSim.reason : "👉 请选出唯一合法缩写、打开华为双开关并配通 <code>/64</code> 地址后点击验证！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🏆 <strong>实验通关！</strong>已牢记 IPv6 缩写两铁律与华为双开关接口初配！</div>' : "") +
        "</div></div>";

      var nodes = containerEl.querySelectorAll("[data-select-node]");
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () {
            st.selectedNode = n.getAttribute("data-select-node");
            render();
          });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("[data-k]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-k");
            var v = btn.getAttribute("data-val");
            if (k === "globalIpv6") st.globalIpv6 = v === "1";
            else if (k === "ifaceEnable") st.ifaceEnable = v === "1";
            else st[k] = v;
            st.testedOk = false; st.lastSim = null;
            st.selectedNode = k === "abbr" ? "abbr" : k === "globalIpv6" ? "global" : "iface";
            render();
          });
        })(chips[i]);
      }
      var testBtn = containerEl.querySelector('[data-act="test"]');
      var pitBtn = containerEl.querySelector('[data-act="pit"]');
      var resetBtn = containerEl.querySelector('[data-act="reset"]');
      if (testBtn) testBtn.addEventListener("click", function () { st.lastSim = runTest(); render(); });
      if (pitBtn) pitBtn.addEventListener("click", function () {
        st.abbr = "ok"; st.globalIpv6 = false; st.ifaceEnable = true; st.ifaceAddr = "10";
        st.testedOk = false; st.selectedNode = "global";
        st.lastSim = runTest();
        render();
      });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        var r = createInit();
        st.abbr = r.abbr; st.globalIpv6 = r.globalIpv6; st.ifaceEnable = r.ifaceEnable; st.ifaceAddr = r.ifaceAddr;
        st.testedOk = false; st.lastSim = null; st.selectedNode = "abbr";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 3-4：路由表、最长匹配、优先级、静态路由与缺省路由
   * ======================================================================== */
  function mountVizRoutingTable(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 收到包裹", banner: "路由器收到目的 IP = 10.1.1.5 的数据包，逐行扫描路由表！", explain: "<strong>查表开始：</strong>路由表里有 3 条表项都能匹配 <code>10.1.1.5</code>：<code>/24</code>、<code>/16</code> 和 <code>0.0.0.0/0</code>，到底听谁的？" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 最长匹配", banner: "铁律 ①：/24 比 /16 和 /0 更精确，Static /24 直接胜出！", explain: "<strong>别被优先级骗了：</strong>哪怕 <code>/16</code> 是 OSPF（Pre=10），只要掩码不如 <code>/24</code> 长，直接淘汰！<strong>永远先比掩码长度！</strong>" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 同掩码比Pre", banner: "铁律 ②：都是 /24 时才比 Pre → OSPF(10) 击败 Static(60)！", explain: "<strong>平手裁判：</strong>只有两条路由的网段和掩码长度完全一模一样，才比较来源可信度 <code>Pre</code>，数值越小越优先！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 缺省兜底", banner: "遇到 8.8.8.8（谁都匹配不上）→ 0.0.0.0/0 兜底送外网！", explain: "<strong>最后防线：</strong>掩码长度 <code>0</code> 最短，专门把所有未知公网流量统统丢给运营商出口！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 双向铁律", banner: "静态路由必须去程 + 回程成对配，有去无回必丢包！", explain: "<strong>排障必查：</strong>Ping 不通先别急着重配去程，马上登到对面路由器看看有没有<strong>回程路由</strong>！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(idx) {
      var bg = idx === 4 ? "#450a0a" : idx === 1 || idx === 2 ? "#064e3b" : "#0c4a6e";
      var stroke = idx === 4 ? "#f43f5e" : idx === 1 || idx === 2 ? "#10b981" : "#38bdf8";
      var l1 = "", l2 = "";
      if (idx === 0) {
        l1 = "待转发包裹 Dst IP = 10.1.1.5 → 命中 3 条：/24 (Static), /16 (OSPF), /0 (Static)";
        l2 = "路由器不是看谁排第一行，而是严格按「黄金选路顺序」裁决！";
      } else if (idx === 1) {
        l1 = "铁律 ① 最长掩码匹配：/24 (24位) > /16 (16位) > /0 (0位) → Static /24 胜出！";
        l2 = "此时根本轮不到比较 Pre (优先级) 和 Cost！";
      } else if (idx === 2) {
        l1 = "铁律 ② 同掩码比 Pre：Direct(0) < OSPF(10) < Static(60) < RIP(100)";
        l2 = "当两条路由都是 10.1.1.0/24 时，OSPF(10) 进主表，Static(60) 做备胎！";
      } else if (idx === 3) {
        l1 = "Dst IP = 8.8.8.8 → /24 ✕ · /16 ✕ → 命中 0.0.0.0/0 缺省出口 (202.100.1.1)";
        l2 = "掩码最短 (0 位)，所有未登记的公网目的地都由它兜底转发！";
      } else {
        l1 = "PC1 → R1 → R2 → PC2 (去程通✓)  |  PC2 → R2 → 查无 192.168.1.0/24 → 丢包 ✕";
        l2 = "Ping 必须有去有回，写静态路由务必两端成对配置！";
      }
      return (
        '<rect x="20" y="232" width="720" height="74" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="34" y="250" fill="#7dd3fc" font-size="10.2" font-weight="700">🔬 查表规则与往返路径 X 光透视条</text>' +
        '<rect x="30" y="258" width="700" height="40" rx="7" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.5" />' +
        '<text x="380" y="274" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + escapeHtml(l1) + "</text>" +
        '<text x="380" y="291" text-anchor="middle" fill="#fde68a" font-size="9.8">' + escapeHtml(l2) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var main = "";
      var anim = "";
      if (current === 4) {
        main =
          '<line x1="142" y1="126" x2="618" y2="126" stroke="#10b981" stroke-width="3.6" class="pkt-link-march" />' +
          '<line x1="618" y1="154" x2="458" y2="154" stroke="#f43f5e" stroke-width="3.4" stroke-dasharray="6 4" />' +
          '<rect x="30" y="106" width="112" height="62" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="86" y="134" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">PC1</text>' +
          '<text x="86" y="152" text-anchor="middle" fill="#93c5fd" font-size="9">192.168.1.10</text>' +
          '<rect x="228" y="106" width="104" height="62" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />' +
          '<text x="280" y="133" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">R1</text>' +
          '<text x="280" y="151" text-anchor="middle" fill="#6ee7b7" font-size="8.8">有去程路由 ✓</text>' +
          '<rect x="428" y="106" width="104" height="62" rx="10" fill="#450a0a" stroke="#f43f5e" stroke-width="2.2" class="pkt-drop-shake" />' +
          '<text x="480" y="133" text-anchor="middle" fill="#fecdd3" font-size="11.5" font-weight="700">R2</text>' +
          '<text x="480" y="151" text-anchor="middle" fill="#fda4af" font-size="8.8">缺回程路由 ✕</text>' +
          '<rect x="618" y="106" width="112" height="62" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="674" y="134" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">PC2</text>' +
          '<text x="674" y="152" text-anchor="middle" fill="#6ee7b7" font-size="9">192.168.2.20</text>';
        anim =
          buildAnimatedPacket("M 142 126 L 618 126", "2.1s", "0s", "Echo 去✓", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 618 154 L 480 154 L 480 202", "2.1s", "0.9s", "回包丢弃✕", "#be123c", "#fb7185", "#fff");
      } else {
        var r2Text = current === 2 ? "10.1.1.0 / 24" : "10.1.0.0 / 16";
        var r2Note = current === 2 ? "13.1.1.2 (GE0/0/2)  ✅ Pre=10 胜!" : "13.1.1.2 (GE0/0/2)" + (current === 1 ? "  (短,淘汰)" : "");
        main =
          '<rect x="34" y="62" width="692" height="28" rx="6" fill="#0f172a" stroke="#334155" />' +
          '<text x="150" y="80" text-anchor="middle" fill="#94a3b8" font-size="10.6" font-weight="700">Destination / Mask</text>' +
          '<text x="320" y="80" text-anchor="middle" fill="#94a3b8" font-size="10.6" font-weight="700">Proto (来源)</text>' +
          '<text x="446" y="80" text-anchor="middle" fill="#94a3b8" font-size="10.6" font-weight="700">Pre</text>' +
          '<text x="606" y="80" text-anchor="middle" fill="#94a3b8" font-size="10.6" font-weight="700">NextHop / 出接口</text>' +
          '<rect x="34" y="96" width="692" height="36" rx="7" fill="' + (current === 1 ? "#064e3b" : "#1e293b") + '" stroke="' + (current === 1 ? "#10b981" : "#334155") + '" stroke-width="' + (current === 1 ? "2.4" : "1") + '"' + (current === 1 ? ' class="pkt-node-pulse"' : "") + " />" +
          '<text x="150" y="118" text-anchor="middle" fill="#f8fafc" font-size="11.6" font-weight="700">10.1.1.0 / 24</text>' +
          '<text x="320" y="118" text-anchor="middle" fill="#fde68a" font-size="11.2">Static</text>' +
          '<text x="446" y="118" text-anchor="middle" fill="#fde68a" font-size="11.2">60</text>' +
          '<text x="606" y="118" text-anchor="middle" fill="#6ee7b7" font-size="11">12.1.1.2 (GE0/0/1)' + (current === 1 ? "  ✅ 最长胜出!" : current === 2 ? "  (备胎)" : "") + "</text>" +
          '<rect x="34" y="138" width="692" height="36" rx="7" fill="' + (current === 2 ? "#064e3b" : "#1e293b") + '" stroke="' + (current === 2 ? "#10b981" : "#334155") + '" stroke-width="' + (current === 2 ? "2.4" : "1") + '"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
          '<text x="150" y="160" text-anchor="middle" fill="#f8fafc" font-size="11.6" font-weight="700">' + r2Text + "</text>" +
          '<text x="320" y="160" text-anchor="middle" fill="#7dd3fc" font-size="11.2">OSPF</text>' +
          '<text x="446" y="160" text-anchor="middle" fill="#7dd3fc" font-size="11.2">10</text>' +
          '<text x="606" y="160" text-anchor="middle" fill="#cbd5e1" font-size="11">' + r2Note + "</text>" +
          '<rect x="34" y="180" width="692" height="36" rx="7" fill="' + (current === 3 ? "#451a03" : "#1e293b") + '" stroke="' + (current === 3 ? "#f59e0b" : "#334155") + '" stroke-width="' + (current === 3 ? "2.4" : "1") + '"' + (current === 3 ? ' class="pkt-node-pulse"' : "") + " />" +
          '<text x="150" y="202" text-anchor="middle" fill="#f8fafc" font-size="11.6" font-weight="700">0.0.0.0 / 0</text>' +
          '<text x="320" y="202" text-anchor="middle" fill="#fcd34d" font-size="11.2">Static (缺省)</text>' +
          '<text x="446" y="202" text-anchor="middle" fill="#fcd34d" font-size="11.2">60</text>' +
          '<text x="606" y="202" text-anchor="middle" fill="#fde68a" font-size="11">202.100.1.1 (GE0/0/0)' + (current === 3 ? "  ✅ 兜底!" : "") + "</text>";
        if (current === 0) anim = buildAnimatedPacket("M 66 114 L 66 198 L 66 114", "2.1s", "0s", "10.1.1.5", "#0284c7", "#38bdf8", "#fff");
        else if (current === 1) anim = buildAnimatedPacket("M 80 114 L 690 114", "2.0s", "0s", "/24 胜出!", "#059669", "#6ee7b7", "#fff");
        else if (current === 2) anim = buildAnimatedPacket("M 80 156 L 690 156", "2.0s", "0s", "Pre=10胜!", "#059669", "#6ee7b7", "#fff");
        else anim = buildAnimatedPacket("M 80 114 L 80 198 L 690 198", "2.3s", "0s", "8.8.8.8 兜底", "#b45309", "#fbbf24", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay-key="' + replayKey + '" viewBox="0 0 760 320" role="img" aria-label="路由表最长匹配与优先级动态图解">' +
        '<rect x="18" y="10" width="724" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        main +
        anim +
        buildXraySvg(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabRoutingTable(containerEl, onDone) {
    function createInit() {
      return {
        r1ToPc2: "12.1.1.2",
        r2ToPc1: "none",
        r2Def: "none"
      };
    }
    var init = createInit();
    var st = {
      r1ToPc2: init.r1ToPc2,
      r2ToPc1: init.r2ToPc1,
      r2Def: init.r2Def,
      selectedNode: "r2",
      pingPc2Ok: false,
      pingWanOk: false,
      lastSim: null,
      runId: 0,
      reported: false
    };

    function testPc2() {
      st.runId += 1;
      var hops = [{ label: "PC1(1.10) 发往 PC2(2.20)", cls: "" }];
      if (st.r1ToPc2 !== "12.1.1.2") {
        hops.push({ label: "R1 去程下一跳错误 (" + st.r1ToPc2 + ") → 丢包", cls: "err" });
        return { ok: false, pathType: "err-r1", tone: "err", hops: hops, reason: "❌ <strong>卡在 R1：</strong>去往 <code>192.168.2.0/24</code> 的下一跳必须是对方 R2 的互联口 <code>12.1.1.2</code>！" };
      }
      hops.push({ label: "R1 → R2 (去程通✓)", cls: "tag10" });
      if (st.r2ToPc1 === "none") {
        hops.push({ label: "R2 缺回程路由 → 回包丢弃!", cls: "err" });
        return { ok: false, pathType: "err-r2", tone: "err", hops: hops, reason: "❌ <strong>典型单向路由故障！</strong>去程已经到达 PC2，但 R2 缺少回到 <code>192.168.1.0/24</code> 的回程静态路由！" };
      }
      if (st.r2ToPc1 === "12.1.1.2") {
        hops.push({ label: "R2 下一跳错填自己 12.1.1.2 → 失效!", cls: "err" });
        return { ok: false, pathType: "err-r2", tone: "err", hops: hops, reason: "❌ <strong>经典填错坑！</strong><code>12.1.1.2</code> 是 R2 自己的接口！下一跳要写对面 R1 的接口 <code>12.1.1.1</code>！" };
      }
      st.pingPc2Ok = true;
      hops.push({ label: "R2 → R1 (回程通✓)", cls: "tag20" });
      hops.push({ label: "PC1 ↔ PC2 双向秒通 ✓", cls: "ok" });
      return { ok: true, pathType: "ok-pc2", tone: "ok", hops: hops, reason: "🎉 <strong>内网双向路由打通！</strong>PC1 ↔ PC2 去程回程成对生效，0% 丢包！别忘了再点「测外网 Ping 8.8.8.8」！" };
    }

    function testWan() {
      st.runId += 1;
      var hops = [{ label: "R2 测外网 Dst: 8.8.8.8", cls: "" }];
      if (st.r2Def === "none") {
        hops.push({ label: "R2 查无缺省路由 → 丢包", cls: "err" });
        return { ok: false, pathType: "err-wan", tone: "err", hops: hops, reason: "❌ <strong>上不了外网：</strong>R2 路由表里没有 <code>0.0.0.0/0</code> 兜底缺省路由，不认识 <code>8.8.8.8</code>！" };
      }
      if (st.r2Def === "255") {
        hops.push({ label: "255.255.255.255/32 是广播地址 → 非法!", cls: "err" });
        return { ok: false, pathType: "err-wan", tone: "err", hops: hops, reason: "❌ <strong>写反啦！</strong><code>255.255.255.255/32</code> 不是缺省路由！兜底出口应写 <code>0.0.0.0 0 202.100.1.1</code>！" };
      }
      st.pingWanOk = true;
      hops.push({ label: "命中 0.0.0.0/0 兜底", cls: "tag10" });
      hops.push({ label: "送往 ISP 202.100.1.1", cls: "tag20" });
      hops.push({ label: "ISP 回包抵达 R2 ✓", cls: "ok" });
      return { ok: true, pathType: "ok-wan", tone: "ok", hops: hops, reason: "✅ <strong>R2 外网兜底成功！</strong>R2 通过 <code>0.0.0.0/0</code> 将请求送达运营商网关 <code>202.100.1.1</code> 并收到回包（提示：若要 PC1 也直接上公网，还需给 R1 配缺省指向 R2 并配置 NAT）。" };
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 点击 R1 / R2 高亮配置卡，补齐 R2 回程路由与缺省出口并完成两项 Ping 测试！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      if (sim) {
        if (sim.pathType === "ok-pc2") {
          bannerBg = "#064e3b";
          banner = "✅ 内网双向通：PC1 ↔ R1 ↔ R2 ↔ PC2 0% 丢包！";
          anim = buildAnimatedPacket("M 118 122 L 594 122", "2.1s", "0s", "Echo 去✓", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 594 142 L 118 142", "2.1s", "1.05s", "Reply 回✓", "#059669", "#6ee7b7", "#fff");
        } else if (sim.pathType === "ok-wan") {
          bannerBg = "#064e3b";
          banner = "✅ R2 外网兜底通：0.0.0.0/0 ↔ ISP 202.100.1.1！";
          anim = buildAnimatedPacket("M 496 116 L 594 76", "1.8s", "0s", "R2→8.8.8.8", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 594 84 L 496 124", "1.8s", "0.95s", "Reply ✓", "#059669", "#6ee7b7", "#fff");
        } else if (sim.pathType === "err-r2") {
          bannerBg = "#4c0519";
          banner = "❌ 卡在 R2：缺回程路由或下一跳误填自己！";
          anim = buildAnimatedPacket("M 118 122 L 594 122", "2.0s", "0s", "去程通", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 594 142 L 392 142 L 392 190", "1.9s", "0.7s", "回包丢✕", "#be123c", "#fb7185", "#fff");
        } else if (sim.pathType === "err-wan") {
          bannerBg = "#4c0519";
          banner = "❌ 卡在 R2：缺 0.0.0.0/0 缺省路由或掩码错误！";
          anim = '<g class="pkt-drop-shake">' + buildAnimatedPacket("M 444 132 L 496 116 L 496 184", "1.6s", "0s", "R2 无缺省 ✕", "#be123c", "#fb7185", "#fff") + "</g>";
        } else {
          bannerBg = "#4c0519";
          banner = "❌ 卡在 R1：去程路由缺失或下一跳错误！";
          anim = '<g class="pkt-drop-shake">' + buildAnimatedPacket("M 118 132 L 262 132 L 262 184", "1.6s", "0s", "R1 丢包 ✕", "#be123c", "#fb7185", "#fff") + "</g>";
        }
      }
      var r2Ok = st.r2ToPc1 === "12.1.1.1" && st.r2Def === "0.0.0.0";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 226" role="img" aria-label="双向静态路由与缺省出口排错沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="118" y1="132" x2="210" y2="132" stroke="#38bdf8" stroke-width="3.2" />' +
        '<line x1="314" y1="132" x2="392" y2="132" stroke="#38bdf8" stroke-width="3.6" />' +
        '<line x1="496" y1="132" x2="594" y2="152" stroke="' + (st.r2ToPc1 === "12.1.1.1" ? "#10b981" : "#f59e0b") + '" stroke-width="3.2" />' +
        '<line x1="496" y1="116" x2="594" y2="76" stroke="' + (st.r2Def === "0.0.0.0" ? "#10b981" : "#f43f5e") + '" stroke-width="3.2" ' + (st.r2Def === "0.0.0.0" ? "" : 'stroke-dasharray="6 4"') + " />" +
        '<rect x="26" y="104" width="92" height="56" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="72" y="129" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">PC1</text>' +
        '<text x="72" y="146" text-anchor="middle" fill="#93c5fd" font-size="8.8">192.168.1.10</text>' +
        '<g class="trunk-sw-clickable" data-select-node="r1">' +
        '<rect x="210" y="98" width="104" height="68" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "r1" ? "#38bdf8" : st.r1ToPc2 === "12.1.1.2" ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "r1" ? "3" : "2") + '" />' +
        '<text x="262" y="122" text-anchor="middle" fill="#fff" font-size="11.4" font-weight="700">🧭 R1</text>' +
        '<text x="262" y="140" text-anchor="middle" fill="#93c5fd" font-size="8.8">12.1.1.1</text>' +
        '<text x="262" y="155" text-anchor="middle" fill="' + (st.r1ToPc2 === "12.1.1.2" ? "#6ee7b7" : "#fda4af") + '" font-size="8.6">去程: ' + (st.r1ToPc2 === "12.1.1.2" ? "✓" : "错!") + "</text>" +
        "</g>" +
        '<g class="trunk-sw-clickable" data-select-node="r2">' +
        '<rect x="392" y="98" width="104" height="68" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "r2" ? "#38bdf8" : r2Ok ? "#10b981" : "#f43f5e") + '" stroke-width="' + (st.selectedNode === "r2" ? "3" : "2") + '" />' +
        '<text x="444" y="122" text-anchor="middle" fill="#fff" font-size="11.4" font-weight="700">🧭 R2</text>' +
        '<text x="444" y="140" text-anchor="middle" fill="#93c5fd" font-size="8.8">12.1.1.2</text>' +
        '<text x="444" y="155" text-anchor="middle" fill="' + (r2Ok ? "#6ee7b7" : "#fda4af") + '" font-size="8.6">' + (r2Ok ? "回+缺省 ✓" : "待修复!") + "</text>" +
        "</g>" +
        '<rect x="594" y="52" width="138" height="48" rx="9" fill="#0f172a" stroke="#f59e0b" stroke-width="1.8" />' +
        '<text x="663" y="73" text-anchor="middle" fill="#fde68a" font-size="10.4" font-weight="700">☁️ 互联网 8.8.8.8</text>' +
        '<text x="663" y="89" text-anchor="middle" fill="#94a3b8" font-size="8.5">ISP: 202.100.1.1</text>' +
        '<rect x="594" y="126" width="138" height="52" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="663" y="149" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">PC2</text>' +
        '<text x="663" y="166" text-anchor="middle" fill="#6ee7b7" font-size="8.8">192.168.2.20</text>' +
        anim +
        '<rect x="160" y="194" width="440" height="22" rx="6" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="209" text-anchor="middle" fill="#94a3b8" font-size="9.5">口诀：下一跳必须写对面互联口 IP，外网出口用 0.0.0.0/0 兜底</text>' +
        "</svg>"
      );
    }

    function render() {
      var ms = [
        { text: "任务 1：确认 R1 去程静态路由指向对端 `12.1.1.2` 并补齐 R2 回程路由 `12.1.1.1`", done: st.r1ToPc2 === "12.1.1.2" && st.r2ToPc1 === "12.1.1.1" },
        { text: "任务 2：为 R2 配置外网兜底缺省路由 `0.0.0.0 0 202.100.1.1`", done: st.r2Def === "0.0.0.0" },
        { text: "任务 3：分别点击实测「PC1 Ping PC2」与「测外网 Ping 8.8.8.8」双双通畅", done: st.pingPc2Ok && st.pingWanOk }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var cliR1 = st.r1ToPc2 === "none" ? "# 未配去程路由" : "[R1] ip route-static 192.168.2.0 24 " + st.r1ToPc2;
      var cliR2 = (st.r2ToPc1 === "none" ? "# ⚠️ 缺回程路由!\n" : "[R2] ip route-static 192.168.1.0 24 " + st.r2ToPc1 + "\n") +
        (st.r2Def === "none" ? "# ⚠️ 缺外网缺省路由!" : st.r2Def === "255" ? "[R2] ip route-static 255.255.255.255 32 202.100.1.1" : "[R2] ip route-static 0.0.0.0 0 202.100.1.1");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-act="pc2">🚀 PC1 Ping PC2 (测双向)</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-act="wan">🌐 测外网 Ping 8.8.8.8</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-act="pit">⚡ 体验经典坑：R2 下一跳错填自己</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "</div>" +
        (st.lastSim ? renderTraceStripHtml(st.lastSim.hops) : "") +
        '<div class="trunk-sw-grid">' +
        '<div class="trunk-sw-card' + (st.selectedNode === "r1" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">🧭 R1 去程静态路由</span><span class="trunk-port-badge trunk">12.1.1.1</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">下一跳</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.r1ToPc2 === "none" ? " active-amber" : "") + '" data-k="r1ToPc2" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.r1ToPc2 === "12.1.1.1" ? " active-amber" : "") + '" data-k="r1ToPc2" data-val="12.1.1.1">12.1.1.1(自己)</button>' +
        '<button type="button" class="trunk-chip' + (st.r1ToPc2 === "12.1.1.2" ? " active" : "") + '" data-k="r1ToPc2" data-val="12.1.1.2">12.1.1.2(R2)</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliR1) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "r2" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">🧭 R2 回程与缺省路由</span><span class="trunk-port-badge access">12.1.1.2</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">回程</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.r2ToPc1 === "none" ? " active-amber" : "") + '" data-k="r2ToPc1" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.r2ToPc1 === "12.1.1.2" ? " active-amber" : "") + '" data-k="r2ToPc1" data-val="12.1.1.2">12.1.1.2(自己)</button>' +
        '<button type="button" class="trunk-chip' + (st.r2ToPc1 === "12.1.1.1" ? " active" : "") + '" data-k="r2ToPc1" data-val="12.1.1.1">12.1.1.1(R1)</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">缺省</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.r2Def === "none" ? " active-amber" : "") + '" data-k="r2Def" data-val="none">未配</button>' +
        '<button type="button" class="trunk-chip' + (st.r2Def === "255" ? " active-amber" : "") + '" data-k="r2Def" data-val="255">255.255.255.255</button>' +
        '<button type="button" class="trunk-chip' + (st.r2Def === "0.0.0.0" ? " active" : "") + '" data-k="r2Def" data-val="0.0.0.0">0.0.0.0 0</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliR2) + "</pre></div>" +
        '</div><div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + (st.lastSim ? st.lastSim.tone : "info") + '">' + (st.lastSim ? st.lastSim.reason : "👉 现场已预置单向路由故障：R1 有去程，但 R2 既缺回程又缺缺省出口。请先点「PC1 Ping PC2」感受单向丢包！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🏆 <strong>实验通关！</strong>内网双向与外网缺省出口全部跑通，0% 丢包！</div>' : "") +
        "</div></div>";

      var nodes = containerEl.querySelectorAll("[data-select-node]");
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () { st.selectedNode = n.getAttribute("data-select-node"); render(); });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("[data-k]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-k");
            st[k] = btn.getAttribute("data-val");
            if (k === "r1ToPc2" || k === "r2ToPc1") st.pingPc2Ok = false;
            if (k === "r2Def") st.pingWanOk = false;
            st.selectedNode = k === "r1ToPc2" ? "r1" : "r2";
            st.lastSim = null;
            render();
          });
        })(chips[i]);
      }
      var pc2Btn = containerEl.querySelector('[data-act="pc2"]');
      var wanBtn = containerEl.querySelector('[data-act="wan"]');
      var pitBtn = containerEl.querySelector('[data-act="pit"]');
      var resetBtn = containerEl.querySelector('[data-act="reset"]');
      if (pc2Btn) pc2Btn.addEventListener("click", function () { st.lastSim = testPc2(); render(); });
      if (wanBtn) wanBtn.addEventListener("click", function () { st.lastSim = testWan(); render(); });
      if (pitBtn) pitBtn.addEventListener("click", function () {
        st.r1ToPc2 = "12.1.1.2"; st.r2ToPc1 = "12.1.1.2"; st.pingPc2Ok = false; st.selectedNode = "r2";
        st.lastSim = testPc2();
        render();
      });
      if (resetBtn) resetBtn.addEventListener("click", function () {
        var r = createInit();
        st.r1ToPc2 = r.r1ToPc2; st.r2ToPc1 = r.r2ToPc1; st.r2Def = r.r2Def;
        st.pingPc2Ok = false; st.pingWanOk = false; st.lastSim = null; st.selectedNode = "r2";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 3-5：OSPF 单区域、DR 非抢占与静默口
   * ======================================================================== */
  function mountVizOspfSingle(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. Hello建邻", banner: "① 每隔 10 秒互发 Hello 对暗号，确认 Area 0 后建立邻居！", explain: "<strong>第一步：</strong>R1、R2、R3 核对区域号（<code>Area 0</code>）等暗号一致，互相加好友进入 <code>2-Way</code>。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 传LSA碎片", banner: "② 互传 LSA 路况小纸条（直连网段 + 开销 Cost）！", explain: "<strong>第二步：</strong>每台路由器只报自己家门口的一手实况（主线 Cost=1+1=2，备线 Cost=10），不传二手谣言！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 拼成LSDB", banner: "③ 所有人拼出分毫不差的全网活地图 LSDB（状态 Full）！", explain: "<strong>第三步准备：</strong>状态机达到 <strong><code>Full</code></strong>，三台路由器的 LSDB 地图完全一模一样！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. SPF算主路", banner: "④ 各自跑 SPF 算法 → 选出最快主路 R1 → R2 → R3 (Cost=2)！", explain: "<strong>写入路由表：</strong>根据 Cost 开销算出最优无环路（主线总开销 2 小于备线 10），写入主路由表。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 断线秒切!", banner: "⑤ 主线突然被挖断！OSPF 秒发新 LSA 绕走下方备用线自愈！", explain: "<strong>动态路由真香：</strong>无需网管半夜改配置，R1 立刻改走下方备用线 <code>R1 → R3 (Cost=10)</code>，业务自动恢复！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(idx) {
      var bg = idx === 4 ? "#064e3b" : "#0c4a6e";
      var stroke = idx === 4 ? "#10b981" : "#38bdf8";
      var l1 = "", l2 = "";
      if (idx === 0) {
        l1 = "Hello 报文（每 10s）：Router-ID | Area 0 | Hello/Dead=10/40s";
        l2 = "暗号一致即建立邻居关系（2-Way）！";
      } else if (idx === 1) {
        l1 = "泛洪 LSA 碎片：主线 R1—R2 (Cost=1) · R2—R3 (Cost=1) | 备线 R1—R3 (Cost=10)";
        l2 = "每台设备把自己的直连网段与接口开销分享给全群。";
      } else if (idx === 2) {
        l1 = "LSDB 状态：R1 / R2 / R3 三张全网活地图 100% 一致 → 邻居状态 Full！";
        l2 = "同步完毕后准备运行最短路径优先算法（SPF）。";
      } else if (idx === 3) {
        l1 = "SPF 最优路径：R1 → R2 → R3 (总 Cost = 2)  <  备线 R1 → R3 (Cost = 10)";
        l2 = "最优路径写入 IP 路由表（Pre = 10），备线平时待命。";
      } else {
        l1 = "故障自愈：R1—R2 断开 → 泛洪新 LSA → 全网重跑 SPF 切走 R1 → R3 (Cost=10) ✓";
        l2 = "无需人工介入改静态路由，OSPF 自动完成毫秒~秒级收敛绕行！";
      }
      return (
        '<rect x="20" y="232" width="720" height="74" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="34" y="250" fill="#7dd3fc" font-size="10.2" font-weight="700">🔬 OSPF 状态机与 SPF 开销 X 光透视条</text>' +
        '<rect x="30" y="258" width="700" height="40" rx="7" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.5" />' +
        '<text x="380" y="274" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' + escapeHtml(l1) + "</text>" +
        '<text x="380" y="291" text-anchor="middle" fill="#fde68a" font-size="9.8">' + escapeHtml(l2) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var broken = current === 4;
      var anim = "";
      if (current === 0) {
        anim = buildAnimatedPacket("M 176 124 L 312 88", "2.0s", "0s", "Hello", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 448 88 L 584 124", "2.0s", "0.5s", "Hello", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 176 156 L 584 156", "2.4s", "0.2s", "Hello", "#0284c7", "#38bdf8", "#fff");
      } else if (current === 1) {
        anim = buildAnimatedPacket("M 312 88 L 176 124", "2.0s", "0s", "LSA碎片", "#b45309", "#fbbf24", "#fff") +
          buildAnimatedPacket("M 584 124 L 448 88", "2.0s", "0.4s", "LSA碎片", "#b45309", "#fbbf24", "#fff") +
          buildAnimatedPacket("M 584 156 L 176 156", "2.3s", "0.8s", "Cost=10", "#b45309", "#fbbf24", "#fff");
      } else if (current === 2) {
        anim = '<g class="pkt-tag-pop"><rect x="316" y="182" width="128" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="198" text-anchor="middle" fill="#d1fae5" font-size="9.8" font-weight="700">LSDB 100% 一致 ✓</text></g>';
      } else if (current === 3) {
        anim = buildAnimatedPacket("M 176 124 L 380 86 L 584 124", "2.1s", "0s", "业务(Cost=2)", "#059669", "#6ee7b7", "#fff");
      } else {
        anim = '<g class="pkt-drop-shake"><text x="242" y="88" text-anchor="middle" fill="#fda4af" font-size="13" font-weight="900">✖ 挖断!</text></g>' +
          buildAnimatedPacket("M 176 156 L 584 156", "1.9s", "0s", "绕行自愈 ✓", "#059669", "#6ee7b7", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay-key="' + replayKey + '" viewBox="0 0 760 320" role="img" aria-label="OSPF三步曲与断线自愈动态图解">' +
        '<rect x="18" y="10" width="724" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="176" y1="124" x2="312" y2="88" stroke="' + (broken ? "#f43f5e" : current === 3 ? "#10b981" : "#38bdf8") + '" stroke-width="3.6" ' + (broken ? 'stroke-dasharray="6 4"' : 'class="pkt-link-march"') + " />" +
        '<line x1="448" y1="88" x2="584" y2="124" stroke="' + (current === 3 ? "#10b981" : "#38bdf8") + '" stroke-width="3.6" ' + (current === 3 ? 'class="pkt-link-march"' : "") + " />" +
        '<line x1="176" y1="156" x2="584" y2="156" stroke="' + (broken ? "#10b981" : "#64748b") + '" stroke-width="' + (broken ? "4.2" : "2.6") + '" ' + (broken ? 'class="pkt-link-march"' : 'stroke-dasharray="6 4"') + " />" +
        '<text x="234" y="122" text-anchor="middle" fill="#93c5fd" font-size="9">Cost=1</text>' +
        '<text x="526" y="122" text-anchor="middle" fill="#93c5fd" font-size="9">Cost=1</text>' +
        '<text x="380" y="176" text-anchor="middle" fill="' + (broken ? "#6ee7b7" : "#94a3b8") + '" font-size="9.8" font-weight="700">' + (broken ? "✅ 秒切备用线 R1→R3 (Cost=10)" : "备用线 Cost=10 (平时待命)") + "</text>" +
        '<rect x="64" y="110" width="112" height="62" rx="10" fill="#0f172a" stroke="' + (current >= 2 ? "#10b981" : "#38bdf8") + '" stroke-width="2.2"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
        '<text x="120" y="137" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R1</text>' +
        '<text x="120" y="156" text-anchor="middle" fill="#93c5fd" font-size="9.2">' + (current >= 2 ? "Full · LSDB" : current === 1 ? "发 LSA" : "发 Hello") + "</text>" +
        '<rect x="312" y="58" width="136" height="58" rx="10" fill="#0f172a" stroke="' + (current >= 2 ? "#10b981" : "#f59e0b") + '" stroke-width="2.2"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R2 (中转)</text>' +
        '<text x="380" y="102" text-anchor="middle" fill="#fde68a" font-size="9.2">' + (current >= 2 ? "Full · LSDB" : "Area 0") + "</text>" +
        '<rect x="584" y="110" width="112" height="62" rx="10" fill="#0f172a" stroke="' + (current >= 2 ? "#10b981" : "#38bdf8") + '" stroke-width="2.2"' + (current === 2 ? ' class="pkt-node-pulse"' : "") + " />" +
        '<text x="640" y="137" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R3</text>' +
        '<text x="640" y="156" text-anchor="middle" fill="#93c5fd" font-size="9.2">' + (current >= 2 ? "Full · LSDB" : "Area 0") + "</text>" +
        anim +
        buildXraySvg(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabOspfSingle(containerEl, onDone) {
    function createInit() {
      return {
        r4Prio: 1,
        r1Prio: 100,
        currentDr: "R1",
        silentGe1: false,
        silentGe2: false
      };
    }
    var init = createInit();
    var st = {
      r4Prio: init.r4Prio,
      r1Prio: init.r1Prio,
      currentDr: init.currentDr,
      silentGe1: init.silentGe1,
      silentGe2: init.silentGe2,
      selectedNode: "dr",
      resetDone: false,
      patrolOk: false,
      lastSim: null,
      runId: 0,
      reported: false
    };

    function doResetElection() {
      st.runId += 1;
      if (st.silentGe1) {
        return {
          ok: false, pathType: "err", tone: "err",
          hops: [{ label: "GE0/0/1 已设 silent-interface", cls: "err" }, { label: "Hello 被静默 → 无法建邻/重选 DR!", cls: "err" }],
          reason: "💥 <strong>无法选举 DR！</strong>互联口 <code>GE0/0/1</code> 被误设成了 <code>silent-interface</code>，既不发也不收 Hello 报文，根本无法与 R1 建立 OSPF 邻居！请先把 <code>GE1互联</code> 改回「正常」。"
        };
      }
      if (st.r4Prio === 0 && st.r1Prio === 0) {
        st.currentDr = "无 (卡死 2-Way!)";
        return {
          ok: false, pathType: "err", tone: "err",
          hops: [{ label: "reset ospf process", cls: "tag10" }, { label: "全员 Pri=0 弃权 → 选不出 DR!", cls: "err" }],
          reason: "💥 <strong>严重翻车！</strong>优先级 <code>0</code> 代表弃权永不当班长，全员设为 <code>0</code> 后就算重启 100 次也选不出 DR，邻居永远卡死在 <code>2-Way</code>！"
        };
      }
      if (st.r4Prio > st.r1Prio) {
        st.currentDr = "R4";
        st.resetDone = true;
        return {
          ok: true, pathType: "ok", tone: "ok",
          hops: [{ label: "在 R1/R4 用户视图 reset ospf process", cls: "tag10" }, { label: "对比 Pri: " + st.r4Prio + " > " + st.r1Prio, cls: "tag20" }, { label: "核心 R4 当选新 DR ✓", cls: "ok" }],
          reason: "✅ <strong>重选成功！</strong>重启 OSPF 进程后，最高优先级 <code>" + st.r4Prio + "</code> 的核心 R4 正式接任 DR 班长！<br><em>💡 真机考点：非抢占网段里<strong>只重置 R4 没用</strong>（R1 会继续当 DR），必须在用户视图 <code>&lt;R1&gt;</code>（现役 DR）或 <strong>R1/R4 两端同时</strong>执行 <code>reset ospf process</code>！</em>"
        };
      }
      st.currentDr = "R1";
      return {
        ok: false, pathType: "warn", tone: "warn",
        hops: [{ label: "reset ospf process", cls: "tag10" }, { label: "R4 Pri=" + st.r4Prio + " < R1(" + st.r1Prio + ") → 仍是 R1", cls: "warn" }],
        reason: "⚠️ 已重启选举，但 R4 优先级只有 <code>" + st.r4Prio + "</code>（低于老 R1 的 " + st.r1Prio + "），所以依然是 R1 当 DR！请先把 R4 调到 <code>255</code>！"
      };
    }

    function doPatrol() {
      st.runId += 1;
      var hops = [{ label: "巡检 R4 OSPF 邻居与 Hello", cls: "" }];
      if (st.silentGe1) {
        hops.push({ label: "GE0/0/1(互联口) 误设静默 → 邻居 Down!", cls: "err" });
        return { ok: false, pathType: "err", tone: "err", hops: hops, reason: "💥 <strong>警报：邻居断交！</strong>你误把连接其他路由器的互联口 <code>GE0/0/1</code> 设成了 <code>silent-interface</code>，Hello 发不出去导致 OSPF 邻居当场断开！" };
      }
      if (st.currentDr !== "R4") {
        hops.push({ label: "当前 DR=" + st.currentDr + " (非 R4)", cls: "warn" });
        return { ok: false, pathType: "warn", tone: "warn", hops: hops, reason: "⚠️ 邻居虽然正常，但 DR 依然是 <code>" + escapeHtml(st.currentDr) + "</code>！请先把 R4 优先级调到 <code>255</code> 并点击「执行 reset ospf process」完成非抢占重选！" };
      }
      if (!st.silentGe2) {
        hops.push({ label: "GE0/0/2 仍在往财务服务器狂发 Hello!", cls: "warn" });
        return { ok: false, pathType: "warn", tone: "warn", hops: hops, reason: "⚠️ <strong>安全隐患：</strong>财务服务器口 <code>GE0/0/2</code> 还没开启静默，既浪费资源又怕伪造邻居！请给 <code>GE0/0/2</code> 打开 <code>silent-interface</code>！" };
      }
      st.patrolOk = true;
      hops.push({ label: "DR=R4(Pri 255) · Full ✓", cls: "tag20" });
      hops.push({ label: "GE0/0/2 静默且网段照常宣告 ✓", cls: "ok" });
      return { ok: true, pathType: "ok", tone: "ok", hops: hops, reason: "🎉 <strong>巡检全绿通关！</strong>核心 R4 已接任 DR 班长，互联口邻居 <code>Full</code> 稳定，且财务服务器口已安全静默（<code>10.0.4.0/24</code> 照常通告全网）！" };
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 把 R4 优先级改 255 → 观察 DR 不变（非抢占）→ 重启重选 → 静默 GE0/0/2！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      if (sim && sim.pathType === "ok") {
        bannerBg = "#064e3b";
        banner = "✅ R4 已当选 DR，GE0/0/1 互联正常，GE0/0/2 安全静默！";
        anim = buildAnimatedPacket("M 170 112 L 380 112", "1.9s", "0s", "Hello ✓", "#059669", "#6ee7b7", "#fff");
      } else if (sim && sim.pathType === "err") {
        bannerBg = "#4c0519";
        banner = "❌ 巡检发现致命故障！查看下方逐跳追踪与诊断！";
        anim = '<g class="pkt-drop-shake">' + buildAnimatedPacket("M 380 112 L 220 112", "1.6s", "0s", "断交 ✕", "#be123c", "#fb7185", "#fff") + "</g>";
      } else if (!st.silentGe2) {
        anim = buildAnimatedPacket("M 516 124 L 604 124", "1.8s", "0s", "多余Hello!", "#b45309", "#fbbf24", "#fff");
      }
      var r4Dr = st.currentDr === "R4";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 226" role="img" aria-label="OSPF DR非抢占与静默口排错沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.1" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="170" y1="112" x2="366" y2="112" stroke="' + (st.silentGe1 ? "#f43f5e" : "#38bdf8") + '" stroke-width="3.6" ' + (st.silentGe1 ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<line x1="516" y1="124" x2="604" y2="124" stroke="' + (st.silentGe2 ? "#10b981" : "#f59e0b") + '" stroke-width="3.2" ' + (st.silentGe2 ? 'stroke-dasharray="5 3"' : "") + " />" +
        '<rect x="28" y="82" width="142" height="66" rx="10" fill="#0f172a" stroke="' + (st.currentDr === "R1" ? "#f59e0b" : "#64748b") + '" stroke-width="2" />' +
        '<text x="99" y="107" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">老 R1</text>' +
        '<text x="99" y="125" text-anchor="middle" fill="#fde68a" font-size="9">Pri = ' + st.r1Prio + "</text>" +
        '<text x="99" y="140" text-anchor="middle" fill="#94a3b8" font-size="8.6">' + (st.currentDr === "R1" ? "当前班长 DR" : st.r1Prio > 0 ? "副班长 BDR" : "DRother") + "</text>" +
        '<g class="trunk-sw-clickable" data-select-node="dr">' +
        '<rect x="366" y="74" width="150" height="96" rx="10" fill="#0f172a" stroke="' + (st.selectedNode === "dr" || st.selectedNode === "silent" ? "#38bdf8" : r4Dr ? "#10b981" : "#f59e0b") + '" stroke-width="' + (st.selectedNode === "dr" || st.selectedNode === "silent" ? "3" : "2") + '" />' +
        '<text x="441" y="98" text-anchor="middle" fill="#fff" font-size="11.6" font-weight="700">核心 R4</text>' +
        '<text x="441" y="116" text-anchor="middle" fill="' + (r4Dr ? "#6ee7b7" : "#fde68a") + '" font-size="9">Pri=' + st.r4Prio + " | " + (r4Dr ? "DR ✓" : "非DR") + "</text>" +
        '<text x="441" y="133" text-anchor="middle" fill="' + (st.silentGe1 ? "#fda4af" : "#6ee7b7") + '" font-size="8.6">GE1(互联): ' + (st.silentGe1 ? "静默错!" : "正常") + "</text>" +
        '<text x="441" y="149" text-anchor="middle" fill="' + (st.silentGe2 ? "#6ee7b7" : "#fde68a") + '" font-size="8.6">GE2(服务器): ' + (st.silentGe2 ? "静默 ✓" : "发Hello!") + "</text>" +
        "</g>" +
        '<rect x="604" y="90" width="128" height="68" rx="10" fill="#1e293b" stroke="' + (st.silentGe2 ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="668" y="116" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">🗄️ 财务服务器</text>' +
        '<text x="668" y="134" text-anchor="middle" fill="#93c5fd" font-size="9">10.0.4.0/24</text>' +
        '<text x="668" y="149" text-anchor="middle" fill="' + (st.silentGe2 ? "#6ee7b7" : "#fde68a") + '" font-size="8.4">' + (st.silentGe2 ? "已免打扰" : "收到多余Hello!") + "</text>" +
        anim +
        '<rect x="160" y="192" width="440" height="24" rx="6" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="208" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="700">当前现役班长 DR：' + escapeHtml(st.currentDr) + "（非抢占：改大优先级不会立刻顶掉老 R1！）</text>" +
        "</svg>"
      );
    }

    function render() {
      var ms = [
        { text: "任务 1：将核心 R4 的 `ospf dr-priority` 调到最高 `255`（观察 DR 不变）", done: st.r4Prio === 255 },
        { text: "任务 2：在现役 DR(R1) 或两端执行 `reset ospf process` 重选让 R4 当选 DR", done: st.currentDr === "R4" && st.resetDone },
        { text: "任务 3：只把接财务服务器的 `GE0/0/2` 设为 `silent-interface`（勿静默 GE0/0/1）", done: st.silentGe2 && !st.silentGe1 },
        { text: "任务 4：点击「发起 OSPF 巡检」验证全网全绿通过", done: st.patrolOk }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var cliDr = "[R4-GE0/0/1] ospf dr-priority " + st.r4Prio + "\n# 当前 DR: " + st.currentDr;
      var cliSilent = "[R4-ospf-1]\n" + (st.silentGe1 ? "silent-interface GE0/0/1  # ⚠️断邻!\n" : "") + (st.silentGe2 ? "silent-interface GE0/0/2  # ✓" : "# GE0/0/2 未静默");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn purple" data-act="reset-ospf">🔄 reset ospf process (R1/R4 重启重选)</button>' +
        '<button type="button" class="trunk-sim-btn primary" data-act="patrol">📡 发起 OSPF Hello &amp; 业务巡检</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-act="pit">⚡ 体验经典坑：全员 Pri=0 卡死</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "</div>" +
        (st.lastSim ? renderTraceStripHtml(st.lastSim.hops) : "") +
        '<div class="trunk-sw-grid">' +
        '<div class="trunk-sw-card' + (st.selectedNode === "dr" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">R4 GE0/0/1 · DR 优先级</span><span class="trunk-port-badge trunk">DR=' + escapeHtml(st.currentDr) + "</span></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">优先级</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (st.r4Prio === 0 ? " active-amber" : "") + '" data-k="r4Prio" data-val="0">0(弃权)</button>' +
        '<button type="button" class="trunk-chip' + (st.r4Prio === 1 ? " active-amber" : "") + '" data-k="r4Prio" data-val="1">1(默认)</button>' +
        '<button type="button" class="trunk-chip' + (st.r4Prio === 255 ? " active" : "") + '" data-k="r4Prio" data-val="255">255(最高)</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliDr) + "</pre></div>" +
        '<div class="trunk-sw-card' + (st.selectedNode === "silent" ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">R4 · Silent-Interface 静默口</span><span class="trunk-port-badge access">Area 0</span></div>' +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">GE1互联</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.silentGe1 ? " active" : "") + '" data-k="silentGe1" data-val="0">正常</button>' +
        '<button type="button" class="trunk-chip' + (st.silentGe1 ? " active-amber" : "") + '" data-k="silentGe1" data-val="1">静默(错!)</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">GE2财务</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!st.silentGe2 ? " active-amber" : "") + '" data-k="silentGe2" data-val="0">正常</button>' +
        '<button type="button" class="trunk-chip' + (st.silentGe2 ? " active" : "") + '" data-k="silentGe2" data-val="1">静默(对!)</button>' +
        '</div></div><pre class="trunk-cli-mini">' + escapeHtml(cliSilent) + "</pre></div>" +
        '</div><div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + (st.lastSim ? st.lastSim.tone : "info") + '">' + (st.lastSim ? st.lastSim.reason : "👉 提示：改完 R4 优先级先看上面 DR 变不变，体会「非抢占性」，再点重启重选！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🏆 <strong>实验通关！</strong>已吃透 OSPF DR 非抢占与静默口避坑原则！</div>' : "") +
        "</div></div>";

      var nodes = containerEl.querySelectorAll("[data-select-node]");
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () { st.selectedNode = n.getAttribute("data-select-node"); render(); });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("[data-k]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-k");
            var v = btn.getAttribute("data-val");
            st.patrolOk = false;
            if (k === "r4Prio") {
              st.r4Prio = parseInt(v, 10);
              st.r1Prio = 100;
              st.selectedNode = "dr";
              if (st.currentDr.indexOf("无") === 0) {
                if (st.r4Prio > 0 || st.r1Prio > 0) {
                  st.currentDr = st.r4Prio > st.r1Prio ? "R4" : "R1";
                  st.resetDone = st.currentDr === "R4";
                  st.lastSim = {
                    ok: st.currentDr === "R4", pathType: st.currentDr === "R4" ? "ok" : "warn", tone: st.currentDr === "R4" ? "ok" : "info",
                    hops: [{ label: "网段原无 DR", cls: "tag10" }, { label: "直接触发选举 → " + st.currentDr + " 当选!", cls: "ok" }],
                    reason: "💡 <strong>非抢占只针对“已有 DR”！</strong>刚才网段里没有 DR（卡死 2-Way），现在恢复非零优先级后会自动直接选出 <code>" + st.currentDr + "</code> 当 DR，无需手动重启进程！"
                  };
                } else {
                  st.resetDone = false;
                  st.lastSim = null;
                }
              } else if (st.currentDr === "R4" && st.r4Prio === 255) {
                st.resetDone = true;
                st.lastSim = {
                  ok: true, pathType: "ok", tone: "ok",
                  hops: [{ label: "R4 优先级 = 255", cls: "tag10" }, { label: "R4 已经是现役 DR ✓", cls: "ok" }],
                  reason: "✅ <strong>R4 已经是现役 DR 啦！</strong>无需重复执行 <code>reset ospf process</code>。"
                };
              } else if (st.currentDr === "R1" && st.r4Prio === 255) {
                st.resetDone = false;
                st.lastSim = {
                  ok: false, pathType: "warn", tone: "warn",
                  hops: [{ label: "R4 Pri 改为 255", cls: "tag10" }, { label: "DR 依然是 R1 (非抢占!)", cls: "warn" }],
                  reason: "⏳ <strong>见证非抢占性！</strong>虽然 R4 优先级已经改成最高 <code>255</code>，但现役 DR 依然是 <code>R1</code>！请在 <code>&lt;R1&gt;</code> 或两端点「reset ospf process」重启重选！"
                };
              } else {
                st.resetDone = false;
                st.lastSim = null;
              }
            } else if (k === "silentGe1") {
              st.silentGe1 = v === "1";
              st.selectedNode = "silent";
              st.lastSim = null;
            } else if (k === "silentGe2") {
              st.silentGe2 = v === "1";
              st.selectedNode = "silent";
              st.lastSim = null;
            }
            render();
          });
        })(chips[i]);
      }
      var roBtn = containerEl.querySelector('[data-act="reset-ospf"]');
      var pBtn = containerEl.querySelector('[data-act="patrol"]');
      var pitBtn = containerEl.querySelector('[data-act="pit"]');
      var rBtn = containerEl.querySelector('[data-act="reset"]');
      if (roBtn) roBtn.addEventListener("click", function () { st.lastSim = doResetElection(); render(); });
      if (pBtn) pBtn.addEventListener("click", function () { st.lastSim = doPatrol(); render(); });
      if (pitBtn) pitBtn.addEventListener("click", function () {
        st.r4Prio = 0; st.r1Prio = 0; st.resetDone = false; st.patrolOk = false; st.selectedNode = "dr";
        st.lastSim = doResetElection();
        render();
      });
      if (rBtn) rBtn.addEventListener("click", function () {
        var r = createInit();
        st.r4Prio = r.r4Prio; st.r1Prio = r.r1Prio; st.currentDr = r.currentDr;
        st.silentGe1 = r.silentGe1; st.silentGe2 = r.silentGe2;
        st.resetDone = false; st.patrolOk = false; st.lastSim = null; st.selectedNode = "dr";
        render();
      });
    }
    render();
  }

  regViz("viz-hcia-3-1-intervlan-routing", mountVizIntervlan);
  regLab("lab-hcia-3-1-intervlan-routing", mountLabIntervlan);
  regViz("viz-hcia-3-2-dhcp-dora", mountVizDhcpDora);
  regLab("lab-hcia-3-2-dhcp-dora", mountLabDhcpDora);
  regViz("viz-hcia-3-3-ipv6-intro", mountVizIpv6Intro);
  regLab("lab-hcia-3-3-ipv6-intro", mountLabIpv6Intro);
  regViz("viz-hcia-3-4-routing-table-static", mountVizRoutingTable);
  regLab("lab-hcia-3-4-routing-table-static", mountLabRoutingTable);
  regViz("viz-hcia-3-5-ospf-single-area", mountVizOspfSingle);
  regLab("lab-hcia-3-5-ospf-single-area", mountLabOspfSingle);
})();
