/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 2 章（WP-01）以太交换互动组件（2-1 ~ 2-4）
 * 严格使用纯 ES5 语法（var + function）兼容所有浏览器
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
    var escaped = escapeHtml(str).replace(/`([^`]+)`/g, function (_m, code) {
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

  function buildPacketChip(x, y, text, bg, stroke, textColor) {
    var w = Math.max(58, text.length * 9 + 18);
    var x0 = -Math.round(w / 2);
    return (
      '<rect x="' + x0 + '" y="-12" width="' + w + '" height="24" rx="12" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.8" />' +
      '<text x="0" y="4" text-anchor="middle" fill="' + (textColor || "#f8fafc") + '" font-size="10.5" font-weight="700">' + escapeHtml(text) + "</text>"
    );
  }

  function buildAnimatedPacket(pathD, dur, begin, text, bg, stroke, textColor) {
    return (
      '<g>' +
      buildPacketChip(0, 0, text, bg, stroke, textColor) +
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
      '<div class="viz-box"><div class="viz-stage">' + svg + '</div>' +
      '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
      '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
      (typeof onReplay === "function" ? '<button type="button" class="btn-dark" data-act="replay">↻ 重播本步动画</button>' : "") +
      '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + '>← 上一步</button>' +
      '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + '>下一步 →</button>' +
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
   * 2-1：VLAN 隔离与 Access 端口（5 步真动画 + 可交互端口隔离排错沙盘）
   * ======================================================================== */
  function mountVizVlanAccess(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 广播泛洪", banner: "默认全在 VLAN 1 → PC1 喊一嗓子 ARP 广播，全楼 4 台电脑被迫一起听！", explain: "<strong>广播域太大：</strong>未划分 VLAN 时，财务 PC1 发一个 ARP 广播，连 3 号口的研发 PC3 和 4 号口的访客 PC4 都要跟着停下来处理，既浪费性能又暴露内网信息。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 砌隔音墙", banner: "VLAN 10（财务）vs VLAN 20（研发）逻辑隔音墙立起！", explain: "<strong>用软件切房间：</strong>把 <code>G0/0/1</code>、<code>G0/0/2</code> 划入 <strong>VLAN 10</strong>，<code>G0/0/3</code>、<code>G0/0/4</code> 划入 <strong>VLAN 20</strong>。物理还是 1 台 SW1，但广播域已被精准切成两半！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 进门贴标", banner: "PC1 发无标裸帧 → 进 G0/0/1 按 PVID=10 自动贴上蓝标！", explain: "<strong>Access 进门铁律：</strong>普通电脑发的是不带标签的裸帧。帧钻进 <code>G0/0/1</code> 时，交换机按本口 <code>PVID=10</code> 插入 4 字节 802.1Q 标签（<code>VID=10</code>）。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 同屋转发", banner: "仅查 VLAN 10 MAC 表转给 G0/0/2 → 研发/访客隔音拦截完全安静！", explain: "<strong>隔离生效：</strong>带着「VLAN 10」标签的帧绝不会跑进 <code>VLAN 20</code> 的 3/4 号口，哪怕发的是全 F 广播，研发 PC3 和访客 PC4 也听不到半个字！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 出门撕标", banner: "G0/0/2 核对等于 PVID=10 → 撕掉标签还原裸帧递给 PC2！", explain: "<strong>Access 出门铁律：</strong>因为普通电脑网卡看不懂 802.1Q 标签，<code>G0/0/2</code> 出门前把「VLAN 10」胸牌撕干净，还原成标准裸帧交给 PC2。" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(stepIdx) {
      var title = "🔬 交换机内部视角（broadcast domain &amp; VLAN 转发 X 光）";
      var body = "";
      var note = "";
      var noteColor = "#bae6fd";
      if (stepIdx === 0) {
        body =
          '<rect x="28" y="242" width="704" height="36" rx="6" fill="#451a03" stroke="#f59e0b" stroke-width="1.6" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#fde68a" font-size="11.2" font-weight="700">默认 VLAN 1 · 1 个大广播域：G0/0/1 → 泛洪到 G0/0/2 · G0/0/3 · G0/0/4（全部吵醒!）</text>';
        note = "痛点：设备越多广播风暴越猛，访客也能抓到财务的 ARP 与广播信息！";
        noteColor = "#fcd34d";
      } else if (stepIdx === 1) {
        body =
          '<g class="pkt-tag-pop">' +
          '<rect x="28" y="240" width="340" height="40" rx="6" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
          '<text x="198" y="257" text-anchor="middle" fill="#e0f2fe" font-size="10.8" font-weight="700">VLAN 10（财务部）· 端口: G0/0/1, G0/0/2</text>' +
          '<text x="198" y="272" text-anchor="middle" fill="#7dd3fc" font-size="9.6">PVID = 10 · 独立广播域 #1</text>' +
          '<rect x="392" y="240" width="340" height="40" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="562" y="257" text-anchor="middle" fill="#d1fae5" font-size="10.8" font-weight="700">VLAN 20（研发/访客）· 端口: G0/0/3, G0/0/4</text>' +
          '<text x="562" y="272" text-anchor="middle" fill="#6ee7b7" font-size="9.6">PVID = 20 · 独立广播域 #2（硬隔音!）</text>' +
          "</g>";
        note = "可用 VLAN 编号：1 ~ 4094（0 和 4095 保留禁用），先 vlan batch 建房再分端口！";
        noteColor = "#6ee7b7";
      } else if (stepIdx === 2) {
        body =
          '<rect x="28" y="242" width="160" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
          '<text x="108" y="264" text-anchor="middle" fill="#e2e8f0" font-size="10.2">目的/源 MAC (12B)</text>' +
          '<g class="pkt-tag-pop">' +
          '<rect x="196" y="238" width="220" height="44" rx="7" fill="#0284c7" stroke="#7dd3fc" stroke-width="2" />' +
          '<text x="306" y="256" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="800">+ 插入 4B 标签: VID = 10</text>' +
          '<text x="306" y="272" text-anchor="middle" fill="#e0f2fe" font-size="9.5">来源: Access 口 G0/0/1 的 PVID</text>' +
          "</g>" +
          '<rect x="424" y="242" width="308" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
          '<text x="578" y="264" text-anchor="middle" fill="#e2e8f0" font-size="10.2">类型 + 数据本体 + FCS 校验 (4B)</text>';
        note = "进门动作：裸帧钻进 Access 口，交换机立刻按本口 PVID 贴上专属部门胸牌！";
        noteColor = "#fde68a";
      } else if (stepIdx === 3) {
        body =
          '<rect x="28" y="242" width="340" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
          '<text x="198" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.8" font-weight="700">✅ 命中 VLAN 10 MAC 表 → 只转往 G0/0/2</text>' +
          '<g class="pkt-drop-shake">' +
          '<rect x="392" y="242" width="340" height="36" rx="6" fill="#4c0519" stroke="#f43f5e" stroke-width="1.8" />' +
          '<text x="562" y="264" text-anchor="middle" fill="#fecdd3" font-size="10.8" font-weight="700">🚫 G0/0/3、G0/0/4 (VLAN 20) 隔音拒绝</text>' +
          "</g>";
        note = "就算 PC1 和 PC3 配成同一个 IP 网段，没有三层网关也绝不会跨 VLAN 互通！";
        noteColor = "#fda4af";
      } else {
        body =
          '<rect x="28" y="242" width="210" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
          '<text x="133" y="264" text-anchor="middle" fill="#e2e8f0" font-size="10.2">目的/源 MAC (12B)</text>' +
          '<rect x="246" y="242" width="224" height="36" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="358" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.6" font-weight="700">✂️ 撕掉 VID=10 → 还原裸帧</text>' +
          '<rect x="478" y="242" width="254" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
          '<text x="605" y="264" text-anchor="middle" fill="#e2e8f0" font-size="10.2">类型 + 数据 + FCS (4B)</text>';
        note = "出门动作：普通电脑网卡看不懂 802.1Q 标签，G0/0/2 核对等于 PVID=10 后撕标放行！";
        noteColor = "#6ee7b7";
      }
      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">' + title + "</text>" +
        body +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11.1" font-weight="700">' + escapeHtml(note) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var walled = current >= 1;
      var line1 = current === 0 ? "#f59e0b" : current >= 2 ? "#38bdf8" : "#64748b";
      var line2 = current === 0 ? "#f59e0b" : current >= 3 ? "#10b981" : "#38bdf8";
      var line34 = current === 0 ? "#f59e0b" : "#475569";
      var anim = "";
      var overlay = "";

      if (current === 0) {
        anim =
          buildAnimatedPacket("M 156 96 L 310 128 L 156 164", "2.6s", "0s", "ARP 广播!", "#d97706", "#fcd34d", "#fff") +
          buildAnimatedPacket("M 156 96 L 380 128 L 604 96", "2.6s", "0.2s", "ARP 广播!", "#be123c", "#fb7185", "#fff") +
          buildAnimatedPacket("M 156 96 L 380 128 L 604 164", "2.6s", "0.4s", "ARP 广播!", "#be123c", "#fb7185", "#fff");
      } else if (current === 2) {
        anim =
          buildAnimatedPacket("M 156 96 L 236 96", "1.9s", "0s", "裸帧", "#334155", "#cbd5e1", "#f8fafc") +
          buildAnimatedPacket("M 236 96 L 340 122", "1.9s", "0.95s", "TAG=10", "#0284c7", "#38bdf8", "#fff");
        overlay =
          '<g class="pkt-tag-pop"><rect x="192" y="64" width="96" height="20" rx="10" fill="#0284c7" stroke="#bae6fd" />' +
          '<text x="240" y="77" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">① 进门贴 TAG=10</text></g>';
      } else if (current === 3) {
        anim =
          buildAnimatedPacket("M 156 96 L 330 122 L 156 164", "2.6s", "0s", "TAG=10 ✓", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 380 128 L 456 128", "1.7s", "0s", "✕ 隔音", "#be123c", "#fb7185", "#fff");
        overlay =
          '<g class="pkt-node-pulse"><rect x="454" y="88" width="22" height="80" rx="6" fill="#4c0519" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="465" y="133" text-anchor="middle" fill="#fecdd3" font-size="13" font-weight="900">✕</text></g>' +
          '<rect x="526" y="190" width="110" height="19" rx="9" fill="#064e3b" stroke="#10b981" />' +
          '<text x="581" y="203" text-anchor="middle" fill="#a7f3d0" font-size="9.2" font-weight="700">🤫 PC3/PC4 零干扰</text>';
      } else if (current === 4) {
        anim =
          buildAnimatedPacket("M 340 132 L 240 164", "1.9s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 240 164 L 156 164", "1.9s", "0.95s", "裸帧 → PC2", "#059669", "#6ee7b7", "#fff");
        overlay =
          '<rect x="190" y="182" width="102" height="20" rx="10" fill="#059669" stroke="#a7f3d0" />' +
          '<text x="241" y="195" text-anchor="middle" fill="#fff" font-size="9.4" font-weight="700">✂️ 出口撕标放行</text>';
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="VLAN隔离与Access端口贴标撕标动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.6" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        (walled
          ? '<rect x="18" y="48" width="218" height="162" rx="11" fill="rgba(14,116,144,0.16)" stroke="#38bdf8" stroke-dasharray="5 3" stroke-width="1.8" />' +
            '<text x="127" y="64" text-anchor="middle" fill="#7dd3fc" font-size="10.4" font-weight="700">VLAN 10 · 财务广播域</text>' +
            '<rect x="524" y="48" width="218" height="162" rx="11" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-dasharray="5 3" stroke-width="1.8" />' +
            '<text x="633" y="64" text-anchor="middle" fill="#6ee7b7" font-size="10.4" font-weight="700">VLAN 20 · 研发/访客 (隔音)</text>'
          : '<rect x="18" y="48" width="724" height="162" rx="11" fill="rgba(245,158,11,0.09)" stroke="#f59e0b" stroke-dasharray="6 4" stroke-width="1.8" />' +
            '<text x="380" y="64" text-anchor="middle" fill="#fcd34d" font-size="10.6" font-weight="700">默认 VLAN 1 · 全楼挤在同一个大广播域里</text>') +
        '<line x1="156" y1="96" x2="306" y2="118" stroke="' + line1 + '" stroke-width="3.6" class="' + (current === 0 || current === 2 ? "pkt-link-march" : "") + '" />' +
        '<line x1="156" y1="164" x2="306" y2="144" stroke="' + line2 + '" stroke-width="3.6" class="' + (current === 0 || current === 3 || current === 4 ? "pkt-link-march" : "") + '" />' +
        '<line x1="454" y1="118" x2="604" y2="96" stroke="' + line34 + '" stroke-width="3.2" class="' + (current === 0 ? "pkt-link-march" : "") + '" />' +
        '<line x1="454" y1="144" x2="604" y2="164" stroke="' + line34 + '" stroke-width="3.2" class="' + (current === 0 ? "pkt-link-march" : "") + '" />' +
        '<rect x="30" y="74" width="126" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="93" y="93" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 财务 PC1</text>' +
        '<text x="93" y="109" text-anchor="middle" fill="#bae6fd" font-size="9.5">G0/0/1 · Access</text>' +
        '<rect x="30" y="142" width="126" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="93" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 财务 PC2</text>' +
        '<text x="93" y="177" text-anchor="middle" fill="#bae6fd" font-size="9.5">G0/0/2 · Access</text>' +
        '<rect x="604" y="74" width="126" height="44" rx="8" fill="#1e293b" stroke="' + (current === 0 ? "#f59e0b" : "#10b981") + '" stroke-width="1.8" />' +
        '<text x="667" y="93" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 研发 PC3</text>' +
        '<text x="667" y="109" text-anchor="middle" fill="#6ee7b7" font-size="9.5">G0/0/3 · Access</text>' +
        '<rect x="604" y="142" width="126" height="44" rx="8" fill="#1e293b" stroke="' + (current === 0 ? "#f59e0b" : "#10b981") + '" stroke-width="1.8" />' +
        '<text x="667" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">📱 访客 PC4</text>' +
        '<text x="667" y="177" text-anchor="middle" fill="#6ee7b7" font-size="9.5">G0/0/4 · Access</text>' +
        '<rect x="306" y="84" width="148" height="94" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="380" y="110" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW1</text>' +
        '<text x="380" y="131" text-anchor="middle" fill="#93c5fd" font-size="10">1/2口: ' + (walled ? "PVID=10" : "PVID=1") + "</text>" +
        '<text x="380" y="148" text-anchor="middle" fill="#6ee7b7" font-size="10">3/4口: ' + (walled ? "PVID=20" : "PVID=1") + "</text>" +
        (walled ? '<line x1="380" y1="86" x2="380" y2="176" stroke="#475569" stroke-dasharray="4 3" stroke-width="1.8" />' : "") +
        overlay +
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

  function mountLabVlanAccess(containerEl, onDone) {
    function createInit() {
      return {
        p1: { mode: "trunk", vlan: 1 },
        p2: { mode: "access", vlan: 1 },
        p3: { mode: "access", vlan: 10 }
      };
    }
    var init = createInit();
    var st = {
      p1: init.p1,
      p2: init.p2,
      p3: init.p3,
      selectedPort: "p1",
      lastSim: null,
      passedSameDept: false,
      blockedCrossDept: false,
      runId: 0,
      reported: false
    };

    function simulate(targetKey) {
      var p1 = st.p1;
      var dst = st[targetKey];
      var dstPort = targetKey === "p2" ? "G0/0/2" : "G0/0/3";
      var dstName = targetKey === "p2" ? "PC2(财务)" : "PC3(研发)";
      var inVid = p1.mode === "trunk" ? 1 : p1.vlan;
      var hops = [{ label: "PC1(财务) 发裸帧", cls: "" }];
      st.runId += 1;

      if (p1.mode === "trunk") {
        hops.push({ label: "G0/0/1(Trunk默认PVID=1) 收裸帧并贴 VID=1", cls: "warn" });
      } else {
        hops.push({ label: "G0/0/1 贴标 VID=" + p1.vlan, cls: p1.vlan === 10 ? "tag10" : "warn" });
      }

      if (dst.mode === "trunk") {
        if (inVid === 1) {
          hops.push({ label: dstPort + "(Trunk默认PVID=1放行VLAN 1) 撕标送达 " + dstName, cls: "warn" });
          return {
            target: targetKey, ok: false, pathType: targetKey === "p3" ? "leak-p3" : "warn-p2", tone: "warn", hops: hops,
            reason: "⚠️ <strong>默认 VLAN 1 竟能双向通，但这是高危错配！</strong>真实华为交换机 Trunk 口默认 <code>PVID=1</code> 且放行 <code>VLAN 1</code>：入向会收裸帧打 <code>VID=1</code>，出向因 <code>VID=PVID(1)</code> 撕标发给电脑。<strong>一旦业务改到 VLAN 10/20，Trunk 接电脑就会断网或把带标帧发给不认标签的网卡丢弃！</strong>请把两端都改回 <strong>Access</strong>。"
          };
        }
        hops.push({ label: dstPort + "(Trunk默认仅放行VLAN 1) 拦截 VID=" + inVid, cls: "err" });
        return {
          target: targetKey, ok: false, pathType: targetKey === "p2" ? "err-p2" : "err-p3", tone: "err", hops: hops,
          reason: "❌ <strong>卡在出口 " + dstPort + "：</strong>该口误配成了 <code>trunk</code>（默认仅放行 VLAN 1 且 PVID=1），<code>VID=" + inVid + "</code> 无法正常裸发给电脑（就算放行也会带标发送，普通网卡不认 802.1Q 标签会直接丢弃）！请把 <code>" + dstPort + "</code> 改回 <strong>Access</strong> 模式。"
        };
      }

      if (p1.mode === "trunk") {
        if (dst.vlan === 1) {
          hops.push({ label: "同在默认 VLAN 1 → " + dstPort + " 撕标送达 " + dstName, cls: "warn" });
          return {
            target: targetKey, ok: false, pathType: targetKey === "p3" ? "leak-p3" : "warn-p2", tone: "warn", hops: hops,
            reason: "⚠️ <strong>虽然双向通了，但这是 Trunk 接电脑的隐蔽错配！</strong><code>G0/0/1</code> 配成 Trunk 后默认 <code>PVID=1</code> 且放行 <code>VLAN 1</code>，与同样在 VLAN 1 的 <code>" + dstPort + "</code> 竟然能去回程裸帧互通！但财务不能待在默认 VLAN 1，请把 <code>G0/0/1</code> 改为 <strong>Access VLAN 10</strong>。"
          };
        }
        hops.push({ label: "VID=1 ≠ " + dst.vlan + " → 隔音墙阻断", cls: "err" });
        return {
          target: targetKey, ok: false, pathType: "err-p1", tone: "err", hops: hops,
          reason: "❌ <strong>PC1 被困在默认 VLAN 1！</strong><code>G0/0/1</code> 误配成了 <code>trunk</code>，真实交换机入向<strong>不会</strong>拒收裸帧，而是按默认 <code>PVID=1</code> 贴上 <code>VID=1</code>，导致它和 <code>" + dstPort + " (VLAN " + dst.vlan + ")</code> 不在同一个房间！请把 <code>G0/0/1</code> 改回 <strong>Access VLAN 10</strong>。"
        };
      }

      if (p1.vlan === dst.vlan) {
        hops.push({ label: "同在 VLAN " + p1.vlan + " → 撕标送达 " + dstName, cls: targetKey === "p2" && p1.vlan === 10 ? "ok" : "warn" });
        if (targetKey === "p2" && p1.vlan === 10) {
          st.passedSameDept = true;
          return {
            target: targetKey, ok: true, pathType: "ok-p2", tone: "ok", hops: hops,
            reason: "🎉 <strong>同部门互通成功！</strong>PC1 与 PC2 都在 <code>Access VLAN 10</code>，帧进门贴标 10、出门撕标，0% 丢包丝滑送达！"
          };
        }
        if (targetKey === "p3") {
          return {
            target: targetKey, ok: false, pathType: "leak-p3", tone: "err", hops: hops,
            reason: "🚨 <strong>串门泄密警告！</strong>财务 PC1 竟然直接 Ping 通了研发 PC3！因为两人被误放进了同一个 <code>VLAN " + p1.vlan + "</code>。请把 <code>G0/0/3</code> 隔离到 <strong>VLAN 20</strong>！"
          };
        }
        return {
          target: targetKey, ok: false, pathType: "warn-p2", tone: "warn", hops: hops,
          reason: "⚠️ 虽然通了，但两人挤在 <code>VLAN " + p1.vlan + "</code>（不是财务专属的 VLAN 10）！请把 <code>G0/0/1</code> 和 <code>G0/0/2</code> 都改成 <strong>VLAN 10</strong>。"
        };
      }

      hops.push({ label: "VID=" + p1.vlan + " ≠ " + dst.vlan + " → 隔音墙阻断", cls: "ok" });
      if (targetKey === "p3" && p1.vlan === 10 && dst.vlan === 20) {
        st.blockedCrossDept = true;
        return {
          target: targetKey, ok: true, pathType: "block-p3", tone: "ok", hops: hops,
          reason: "✅ <strong>二层隔离验证成功！</strong><code>G0/0/1 (VLAN 10)</code> 与 <code>G0/0/3 (VLAN 20)</code> 被交换机彻底隔音，财务广播不会吵到研发！（跨部门互访将在 3-1 课配三层网关打通）"
        };
      }
      return {
        target: targetKey, ok: false, pathType: targetKey === "p2" ? "block-p2" : "block-p3", tone: "warn", hops: hops,
        reason: "⚠️ <strong>不同房间不通！</strong>PC1 在 <code>VLAN " + p1.vlan + "</code>，而 " + dstName + " 在 <code>VLAN " + dst.vlan + "</code>。" + (targetKey === "p2" ? "财务同事应该放进同一个 <strong>VLAN 10</strong> 呀！" : "建议把财务放进 <strong>VLAN 10</strong>、研发放进 <strong>VLAN 20</strong>！")
      };
    }

    function buildCli(portNum, cfg) {
      var lines = [];
      if (cfg.mode === "access") {
        if (cfg.vlan !== 1) lines.push("[SW1] vlan " + cfg.vlan);
        lines.push("[SW1] interface G0/0/" + portNum);
        lines.push("[SW1-G0/0/" + portNum + "] port link-type access");
        lines.push("[SW1-G0/0/" + portNum + "] port default vlan " + cfg.vlan);
      } else {
        lines.push("[SW1] interface G0/0/" + portNum);
        lines.push("[SW1-G0/0/" + portNum + "] port link-type trunk");
        lines.push("# 默认 PVID=1 且仅放行 VLAN 1（接电脑请改为 access！）");
      }
      return lines.join("\n");
    }

    function buildSvg() {
      var sim = st.lastSim;
      var banner = "💡 点击下方「测同部门 / 测跨部门」发射测试帧，亲眼验证 VLAN 隔音墙！";
      var bannerBg = "#1e3a8a";
      var anim = "";
      var overlay = "";
      if (sim) {
        if (sim.pathType === "ok-p2") {
          bannerBg = "#064e3b";
          banner = "✅ 财务 PC1 → PC2（同在 VLAN 10）贴标转发、撕标送达，0% 丢包！";
          anim = buildAnimatedPacket("M 156 96 L 340 124 L 156 164", "2.4s", "0s", "TAG=10 ✓", "#0284c7", "#38bdf8", "#fff");
        } else if (sim.pathType === "block-p3") {
          bannerBg = "#064e3b";
          banner = "🛡️ 隔音成功！VLAN 10 帧被挡在门外，研发 PC3 完全安静！";
          anim = buildAnimatedPacket("M 156 96 L 380 126 L 446 126", "1.9s", "0s", "TAG=10 ✕", "#059669", "#6ee7b7", "#fff");
          overlay = '<g class="pkt-node-pulse"><rect x="444" y="88" width="22" height="78" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="2" /><text x="455" y="132" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="900">🛡</text></g>';
        } else if (sim.pathType === "leak-p3") {
          bannerBg = "#4c0519";
          banner = "🚨 串门泄密！财务和研发混在同一个 VLAN " + st.p1.vlan + " 里互相听得一清二楚！";
          anim = buildAnimatedPacket("M 156 96 L 380 126 L 604 126", "2.3s", "0s", "泄密! VID=" + st.p1.vlan, "#be123c", "#fb7185", "#fff");
        } else if (sim.pathType === "err-p1") {
          bannerBg = "#4c0519";
          banner = "❌ 入口 G0/0/1 错配成了 Trunk，普通电脑无法正常接入！";
          anim = buildAnimatedPacket("M 156 96 L 298 118 L 298 188", "2.0s", "0s", "Trunk ✕", "#be123c", "#fb7185", "#fff");
        } else {
          bannerBg = "#78350f";
          banner = "⚠️ 部门端口配置不匹配，请查看下方逐跳追踪与排障诊断！";
          anim = buildAnimatedPacket("M 156 96 L 340 126 L 340 192", "2.0s", "0s", "受阻!", "#b45309", "#fbbf24", "#fff");
        }
      }

      function portColor(cfg) {
        if (cfg.mode !== "access") return "#f43f5e";
        return cfg.vlan === 10 ? "#38bdf8" : cfg.vlan === 20 ? "#10b981" : "#f59e0b";
      }

      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 250" role="img" aria-label="VLAN隔离可交互拓扑排错沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="156" y1="96" x2="306" y2="120" stroke="' + portColor(st.p1) + '" stroke-width="4" />' +
        '<line x1="156" y1="164" x2="306" y2="146" stroke="' + portColor(st.p2) + '" stroke-width="4" />' +
        '<line x1="454" y1="126" x2="604" y2="126" stroke="' + portColor(st.p3) + '" stroke-width="4" />' +
        '<g class="trunk-sw-clickable" data-select-port="p1">' +
        '<rect x="28" y="72" width="128" height="48" rx="9" fill="#0f172a" stroke="' + (st.selectedPort === "p1" ? "#38bdf8" : portColor(st.p1)) + '" stroke-width="' + (st.selectedPort === "p1" ? "3" : "2") + '" />' +
        '<text x="92" y="92" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 财务 PC1</text>' +
        '<text x="92" y="109" text-anchor="middle" fill="' + portColor(st.p1) + '" font-size="9.6" font-weight="700">G0/0/1 · ' + (st.p1.mode === "trunk" ? "TRUNK (PVID 1)" : "ACCESS V" + st.p1.vlan) + "</text>" +
        "</g>" +
        '<g class="trunk-sw-clickable" data-select-port="p2">' +
        '<rect x="28" y="140" width="128" height="48" rx="9" fill="#0f172a" stroke="' + (st.selectedPort === "p2" ? "#38bdf8" : portColor(st.p2)) + '" stroke-width="' + (st.selectedPort === "p2" ? "3" : "2") + '" />' +
        '<text x="92" y="160" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 财务 PC2</text>' +
        '<text x="92" y="177" text-anchor="middle" fill="' + portColor(st.p2) + '" font-size="9.6" font-weight="700">G0/0/2 · ' + (st.p2.mode === "trunk" ? "TRUNK (PVID 1)" : "ACCESS V" + st.p2.vlan) + "</text>" +
        "</g>" +
        '<g class="trunk-sw-clickable" data-select-port="p3">' +
        '<rect x="604" y="102" width="128" height="48" rx="9" fill="#0f172a" stroke="' + (st.selectedPort === "p3" ? "#38bdf8" : portColor(st.p3)) + '" stroke-width="' + (st.selectedPort === "p3" ? "3" : "2") + '" />' +
        '<text x="668" y="122" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 研发 PC3</text>' +
        '<text x="668" y="139" text-anchor="middle" fill="' + portColor(st.p3) + '" font-size="9.6" font-weight="700">G0/0/3 · ' + (st.p3.mode === "trunk" ? "TRUNK (PVID 1)" : "ACCESS V" + st.p3.vlan) + "</text>" +
        "</g>" +
        '<rect x="306" y="78" width="148" height="98" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="380" y="108" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW1</text>' +
        '<text x="380" y="129" text-anchor="middle" fill="#93c5fd" font-size="9.8">目标: 财务=V10 · 研发=V20</text>' +
        '<text x="380" y="148" text-anchor="middle" fill="#cbd5e1" font-size="9.5">1口:' + st.p1.vlan + ' | 2口:' + st.p2.vlan + ' | 3口:' + st.p3.vlan + "</text>" +
        overlay +
        anim +
        '<rect x="148" y="198" width="464" height="32" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#bae6fd" font-size="10.8" font-weight="700">💡 提示：点选任意电脑节点可高亮对应端口配置卡，改完立刻发包验证！</text>' +
        "</svg>"
      );
    }

    function buildPortCard(key, title, portNum, expectText) {
      var cfg = st[key];
      var selected = st.selectedPort === key;
      return (
        '<div class="trunk-sw-card' + (selected ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">' + escapeHtml(title) + '</span>' +
        '<span class="trunk-port-badge ' + cfg.mode + '">G0/0/' + portNum + " · " + cfg.mode.toUpperCase() + "</span></div>" +
        '<div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">目标：' + escapeHtml(expectText) + "</div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">类型</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (cfg.mode === "access" ? " active" : "") + '" data-port="' + key + '" data-act="mode" data-val="access">Access</button>' +
        '<button type="button" class="trunk-chip' + (cfg.mode === "trunk" ? " active-amber" : "") + '" data-port="' + key + '" data-act="mode" data-val="trunk">Trunk</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">VLAN</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (cfg.vlan === 1 ? " active-amber" : "") + '" data-port="' + key + '" data-act="vlan" data-val="1">1</button>' +
        '<button type="button" class="trunk-chip' + (cfg.vlan === 10 ? " active-blue" : "") + '" data-port="' + key + '" data-act="vlan" data-val="10">10</button>' +
        '<button type="button" class="trunk-chip' + (cfg.vlan === 20 ? " active" : "") + '" data-port="' + key + '" data-act="vlan" data-val="20">20</button>' +
        "</div></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(buildCli(portNum, cfg)) + "</pre>" +
        "</div>"
      );
    }

    function buildTraceStrip() {
      if (!st.lastSim || !st.lastSim.hops.length) {
        return '<div class="trunk-trace-strip"><span>🧭 逐跳抓包追踪：</span><span style="color:#94a3b8;">点击上方发包按钮，观察数据帧在 SW1 内部的贴标、阻断与撕标过程</span></div>';
      }
      var i, html = '<div class="trunk-trace-strip"><span>🧭 逐跳追踪：</span>';
      for (i = 0; i < st.lastSim.hops.length; i++) {
        if (i > 0) html += '<span class="trunk-trace-arrow">→</span>';
        html += '<span class="trunk-trace-hop ' + escapeHtml(st.lastSim.hops[i].cls || "") + '">' + escapeHtml(st.lastSim.hops[i].label) + "</span>";
      }
      return html + "</div>";
    }

    function render() {
      var m1 = st.p1.mode === "access" && st.p1.vlan === 10 && st.p2.mode === "access" && st.p2.vlan === 10 && st.p3.mode === "access" && st.p3.vlan === 20;
      var ms = [
        { text: "任务 1：把 `G0/0/1`、`G0/0/2` 设为 `Access VLAN 10`，把 `G0/0/3` 设为 `Access VLAN 20`", done: m1 },
        { text: "任务 2：点击「测同部门：财务 PC1 → PC2」，验证 0% 丢包互通", done: st.passedSameDept },
        { text: "任务 3：点击「测跨部门：财务 PC1 → 研发 PC3」，验证二层隔音墙拦截生效", done: st.blockedCrossDept }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      var tone = st.lastSim ? st.lastSim.tone : "info";
      var msg = st.lastSim ? st.lastSim.reason : "👉 <strong>故障现场已就绪！</strong>当前 <code>G0/0/1</code> 误配成 <strong>Trunk（默认 PVID=1）</strong>、<code>PC2</code> 在 VLAN 1、<code>PC3</code> 在 VLAN 10！先点「测同部门 / 测跨部门」或「🧪 一键体验混房泄密」观察现象，再逐口修复吧！";
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '<div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-sim="p2">📡 测同部门：财务 PC1 → PC2</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-sim="p3">📡 测跨部门：财务 PC1 → 研发 PC3</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-sim="leak">🧪 一键体验混房泄密</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-sim="reset">↺ 还原初始故障</button>' +
        "</div>" +
        buildTraceStrip() +
        '<div class="trunk-sw-grid grid-3">' +
        buildPortCard("p1", "💻 财务 PC1", "1", "Access · VLAN 10") +
        buildPortCard("p2", "💻 财务 PC2", "2", "Access · VLAN 10") +
        buildPortCard("p3", "💻 研发 PC3", "3", "Access · VLAN 20") +
        "</div>" +
        '<div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + tone + '">' + msg + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>PC1 ↔ PC2 同属 VLAN 10 丝滑互通，PC3 被稳稳隔音在 VLAN 20！</div>' : "") +
        "</div></div>";

      var i;
      var nodes = containerEl.querySelectorAll("[data-select-port]");
      for (i = 0; i < nodes.length; i++) {
        (function (node) {
          node.addEventListener("click", function () { st.selectedPort = node.getAttribute("data-select-port"); render(); });
        })(nodes[i]);
      }
      var chips = containerEl.querySelectorAll("button[data-port]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var pk = btn.getAttribute("data-port");
            var act = btn.getAttribute("data-act");
            var val = btn.getAttribute("data-val");
            st.selectedPort = pk;
            if (act === "mode") st[pk].mode = val;
            if (act === "vlan") st[pk].vlan = parseInt(val, 10);
            st.lastSim = null;
            render();
          });
        })(chips[i]);
      }
      var simBtns = containerEl.querySelectorAll("button[data-sim]");
      for (i = 0; i < simBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-sim");
            if (k === "p2" || k === "p3") {
              st.lastSim = simulate(k);
            } else if (k === "leak") {
              st.p1 = { mode: "access", vlan: 10 };
              st.p2 = { mode: "access", vlan: 10 };
              st.p3 = { mode: "access", vlan: 10 };
              st.lastSim = simulate("p3");
            } else if (k === "reset") {
              var fresh = createInit();
              st.p1 = fresh.p1;
              st.p2 = fresh.p2;
              st.p3 = fresh.p3;
              st.selectedPort = "p1";
              st.lastSim = null;
              st.passedSameDept = false;
              st.blockedCrossDept = false;
              st.reported = false;
            }
            render();
          });
        })(simBtns[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-2：802.1Q 标签、PVID 与 Trunk 干道（6 步动画帧旅程 + 可操作排错沙盘）
   * ======================================================================== */

  function mountVizTrunk8021q(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 6 步",
        shortLabel: "1. 跨楼层痛点",
        banner: "30 个部门难道拉 30 根跨楼层网线？→ 合并成 1 根共用 Trunk 干道！",
        explain: "<strong>干道动机：</strong>1 楼 SW1 和 2 楼 SW2 都有财务和研发。每部门单独拉一根线会让机房爆满！我们用 <strong>1 根共用 Trunk 干道线</strong>，配合 802.1Q 标签让所有部门同走一条高速路。"
      },
      {
        badge: "第 2 步 / 共 6 步",
        shortLabel: "2. 进Access口贴标",
        banner: "PC1 发裸帧 → 进 SW1 G0/0/1 (PVID=10) 自动贴上 4 字节 802.1Q 标签！",
        explain: "<strong>贴标瞬间：</strong>普通电脑发的帧<strong>没有标签</strong>。钻进 Access 口 <code>G0/0/1</code> 后，交换机按本口 <code>PVID=10</code> 插入 4 字节卡片：<code>TPID=0x8100</code> + 12 位 <code>VID=10</code>（范围 <code>1~4094</code>）。"
      },
      {
        badge: "第 3 步 / 共 6 步",
        shortLabel: "3. 漏放行被拦杀",
        banner: "新手头号坑：Trunk 默认只放行 VLAN 1！TAG=10 撞墙丢弃！",
        explain: "<strong>为什么配了 Trunk 还是不通？</strong>只敲 <code>port link-type trunk</code> 时，放行清单里只有默认 <code>VLAN 1</code>。<code>TAG=10</code> 的帧飞到 <code>G0/0/24</code> 出口会被无情拦下丢弃！"
      },
      {
        badge: "第 4 步 / 共 6 步",
        shortLabel: "4. 放行带标透传",
        banner: "allow-pass 放行 10 和 20 → 蓝 TAG=10 与紫 TAG=20 双部门同时过干道！",
        explain: "<strong>正常透传：</strong>两端敲上 <code>port trunk allow-pass vlan 10 20</code> 后，因 <code>10≠PVID(1)</code>、<code>20≠PVID(1)</code>，两个部门都<strong>保留彩色标签</strong>挤在同一根网线里高速直达 2 楼！"
      },
      {
        badge: "第 5 步 / 共 6 步",
        shortLabel: "5. 2楼分流撕标",
        banner: "SW2 扫标签分流到 G0/0/1 → 出 Access 口撕掉标签递给 PC2！",
        explain: "<strong>精准投递：</strong>SW2 看到 <code>TAG=10</code> 只转给财务口 <code>G0/0/1</code>，研发 PC4 完全安静。出门前撕掉 802.1Q 标签，还原成普通裸帧交给 PC2 网卡。"
      },
      {
        badge: "第 6 步 / 共 6 步",
        shortLabel: "6. PVID不一致串台",
        banner: "⚠️ SW1 PVID=10 而 SW2 PVID=1 → 出门撕标、对端误贴成 VLAN 1 串台！",
        explain: "<strong>隐蔽铁律：</strong>若帧的 <code>VID == 本口 PVID</code>，Trunk 口出门会<strong>撕掉标签裸发</strong>！SW2 收到裸帧后按自己的 <code>PVID=1</code> 贴错成 VLAN 1，财务数据直接掉进错误部门黑洞！"
      }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(stepIdx) {
      var tagSlot = "";
      var noteText = "";
      var noteColor = "#bae6fd";
      if (stepIdx === 0) {
        tagSlot =
          '<rect x="268" y="236" width="204" height="44" rx="6" fill="#0f172a" stroke="#475569" stroke-dasharray="5 4" />' +
          '<text x="370" y="255" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">无 802.1Q 标签（普通裸帧）</text>' +
          '<text x="370" y="271" text-anchor="middle" fill="#64748b" font-size="10">跨楼层混在一起分不清是谁的部门</text>';
        noteText = "痛点：普通以太网帧没有「部门编号」，多部门共用一根线必须插入 4 字节 802.1Q 标签！";
      } else if (stepIdx === 1) {
        tagSlot =
          '<g class="pkt-tag-pop">' +
          '<rect x="256" y="229" width="228" height="54" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.4" />' +
          '<rect x="264" y="237" width="102" height="38" rx="5" fill="#0284c7" />' +
          '<text x="315" y="253" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">TPID (2B)</text>' +
          '<text x="315" y="268" text-anchor="middle" fill="#e0f2fe" font-size="10">0x8100</text>' +
          '<rect x="374" y="237" width="102" height="38" rx="5" fill="#059669" />' +
          '<text x="425" y="253" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">VID (12位)</text>' +
          '<text x="425" y="268" text-anchor="middle" fill="#d1fae5" font-size="10">10（范围 1~4094）</text>' +
          "</g>";
        noteText = "✨ 帧进入 G0/0/1 时已插入 4 字节 Tag：2^12 = 4096，去掉保留的 0 和 4095 → 可用 VLAN 1 ~ 4094！";
        noteColor = "#fde68a";
      } else if (stepIdx === 2) {
        tagSlot =
          '<g class="pkt-drop-shake">' +
          '<rect x="256" y="231" width="228" height="50" rx="8" fill="#4c0519" stroke="#f43f5e" stroke-width="2.4" />' +
          '<text x="370" y="253" text-anchor="middle" fill="#fecdd3" font-size="11.5" font-weight="800">🚫 VID=10 ∉ allow-pass {1}</text>' +
          '<text x="370" y="270" text-anchor="middle" fill="#fda4af" font-size="10.2">Trunk 出口直接拒收并丢弃该帧!</text>' +
          "</g>";
        noteText = "排障第一反应：检查两端 G0/0/24 是否敲了 port trunk allow-pass vlan 10 20！";
        noteColor = "#fda4af";
      } else if (stepIdx === 3) {
        tagSlot =
          '<g class="pkt-tag-pop">' +
          '<rect x="256" y="231" width="110" height="50" rx="7" fill="#0369a1" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="311" y="252" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">TAG = 10</text>' +
          '<text x="311" y="269" text-anchor="middle" fill="#bae6fd" font-size="9.8">≠ PVID(1) 留标</text>' +
          '<rect x="374" y="231" width="110" height="50" rx="7" fill="#5b21b6" stroke="#a78bfa" stroke-width="2" />' +
          '<text x="429" y="252" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">TAG = 20</text>' +
          '<text x="429" y="269" text-anchor="middle" fill="#ddd6fe" font-size="9.8">≠ PVID(1) 留标</text>' +
          "</g>";
        noteText = "✅ 双部门并跑口诀：在 allow-pass 清单里 + VID ≠ 本口 PVID → 戴着彩色胸牌原样过干道！";
        noteColor = "#a7f3d0";
      } else if (stepIdx === 4) {
        tagSlot =
          '<rect x="268" y="236" width="204" height="44" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="370" y="255" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">✂️ 撕掉 TAG=10 → 还原裸帧</text>' +
          '<text x="370" y="271" text-anchor="middle" fill="#6ee7b7" font-size="10">普通电脑网卡看不懂 802.1Q 标签</text>';
        noteText = "SW2 G0/0/1 (Access · PVID=10) 出门撕标，PC2 收到干净的标准以太网帧，PC4 丝毫不受干扰！";
        noteColor = "#6ee7b7";
      } else {
        tagSlot =
          '<g class="pkt-drop-shake">' +
          '<rect x="256" y="231" width="228" height="50" rx="8" fill="#451a03" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="370" y="252" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">✂️ VID=10=PVID 撕标 → 对端贴 VID=1</text>' +
          '<text x="370" y="269" text-anchor="middle" fill="#fcd34d" font-size="10">SW1 与 SW2 PVID 不一致 → 串台断网!</text>' +
          "</g>";
        noteText = "⚠️ 工程铁律：互联 Trunk 干道两端的 PVID 必须配成完全一致，否则必出隐蔽串台！";
        noteColor = "#fcd34d";
      }

      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 以太网帧 X 光透视（当前阶段帧长啥样）</text>' +
        '<rect x="28" y="240" width="106" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="81" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">目的 MAC (6B)</text>' +
        '<rect x="140" y="240" width="106" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="193" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">源 MAC (6B)</text>' +
        tagSlot +
        '<rect x="494" y="240" width="134" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="561" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">类型 + 数据本体</text>' +
        '<rect x="634" y="240" width="96" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="682" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">FCS 校验 (4B)</text>' +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11.2" font-weight="700">' + escapeHtml(noteText) + "</text>"
      );
    }

    function buildSvg() {
      var s = steps[current];
      var sw1Badge = current === 2 ? "allow: 仅 1" : current === 5 ? "PVID=10 ⚠️" : "PVID=1";
      var sw2Badge = current === 2 ? "allow: 仅 1" : current === 5 ? "PVID=1 ⚠️" : "PVID=1";
      var trunkColor = current === 2 ? "#f43f5e" : current === 3 || current === 4 ? "#10b981" : current === 5 ? "#f59e0b" : "#38bdf8";
      var trunkClass = (current === 3 || current === 4 || current === 5) ? "pkt-link-march" : "";

      var middleLines = "";
      var animLayer = "";
      var overlayLayer = "";

      if (current === 0) {
        middleLines =
          '<line x1="296" y1="98" x2="464" y2="98" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4" />' +
          '<line x1="296" y1="127" x2="464" y2="127" stroke="#a78bfa" stroke-width="3" stroke-dasharray="6 4" />' +
          '<line x1="296" y1="156" x2="464" y2="156" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4" />' +
          '<rect x="322" y="79" width="116" height="19" rx="9" fill="#0c4a6e" stroke="#38bdf8" /><text x="380" y="92" text-anchor="middle" fill="#e0f2fe" font-size="9.5" font-weight="700">财务专线 (VLAN 10)</text>' +
          '<rect x="322" y="108" width="116" height="19" rx="9" fill="#2e1065" stroke="#a78bfa" /><text x="380" y="121" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">研发专线 (VLAN 20)</text>' +
          '<rect x="322" y="137" width="116" height="19" rx="9" fill="#451a03" stroke="#f59e0b" /><text x="380" y="150" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="700">行政/访客… 30根线!</text>' +
          '<rect x="314" y="170" width="132" height="24" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="1.5" />' +
          '<text x="380" y="186" text-anchor="middle" fill="#fecdd3" font-size="10.2" font-weight="700">😫 布线爆炸 → 改用Trunk</text>';
      } else {
        middleLines =
          '<line x1="296" y1="127" x2="464" y2="127" stroke="' + trunkColor + '" stroke-width="6" stroke-linecap="round" class="' + trunkClass + '" />';
      }

      if (current === 1) {
        animLayer =
          buildAnimatedPacket("M 86 94 L 185 94", "2.2s", "0s", "裸帧 (无标)", "#334155", "#cbd5e1", "#f8fafc") +
          buildAnimatedPacket("M 185 94 L 284 127", "2.2s", "1.1s", "TAG=10", "#0284c7", "#38bdf8", "#fff");
        overlayLayer =
          '<g class="pkt-tag-pop"><rect x="148" y="54" width="90" height="20" rx="10" fill="#0284c7" stroke="#bae6fd" /><text x="193" y="67" text-anchor="middle" fill="#fff" font-size="9.6" font-weight="700">① 进门贴标 10</text></g>';
      } else if (current === 2) {
        animLayer =
          buildAnimatedPacket("M 182 127 L 288 127 L 288 176", "2.2s", "0s", "TAG=10 ✕", "#be123c", "#fb7185", "#fff");
        overlayLayer =
          '<g class="pkt-node-pulse"><rect x="284" y="90" width="24" height="74" rx="6" fill="#4c0519" stroke="#f43f5e" stroke-width="2.4" />' +
          '<text x="296" y="132" text-anchor="middle" fill="#fecdd3" font-size="14" font-weight="900">✕</text></g>' +
          '<rect x="316" y="98" width="136" height="24" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="1.5" />' +
          '<text x="384" y="114" text-anchor="middle" fill="#fecdd3" font-size="10.2" font-weight="700">🚫 漏放行 VLAN 10!</text>' +
          '<text x="380" y="152" text-anchor="middle" fill="#fda4af" font-size="10">默认 allow-pass 只有 VLAN 1</text>';
      } else if (current === 3) {
        animLayer =
          buildAnimatedPacket("M 86 94 L 188 116 L 570 116 L 672 94", "3.4s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 86 158 L 188 140 L 570 140 L 672 158", "3.4s", "0.9s", "TAG=20", "#6d28d9", "#a78bfa", "#fff");
        overlayLayer =
          '<rect x="316" y="88" width="128" height="22" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />' +
          '<text x="380" y="103" text-anchor="middle" fill="#d1fae5" font-size="10" font-weight="700">✅ 共用 1 根干道双通</text>';
      } else if (current === 4) {
        animLayer =
          buildAnimatedPacket("M 410 127 L 548 127 L 598 94", "2.2s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 598 94 L 674 94", "2.2s", "1.1s", "裸帧 → PC2", "#059669", "#6ee7b7", "#fff");
        overlayLayer =
          '<rect x="518" y="54" width="108" height="20" rx="10" fill="#059669" stroke="#a7f3d0" />' +
          '<text x="572" y="67" text-anchor="middle" fill="#fff" font-size="9.6" font-weight="700">✂️ 出 G0/0/1 撕标</text>' +
          '<rect x="634" y="185" width="102" height="18" rx="9" fill="#1e293b" stroke="#475569" />' +
          '<text x="685" y="198" text-anchor="middle" fill="#94a3b8" font-size="9.4">研发 PC4 毫无干扰</text>';
      } else if (current === 5) {
        animLayer =
          buildAnimatedPacket("M 185 127 L 296 127", "1.8s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 296 127 L 464 127 L 531 182", "3.0s", "0.7s", "裸帧→贴1!", "#b45309", "#fbbf24", "#fff");
        overlayLayer =
          '<rect x="314" y="96" width="132" height="22" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="1.5" />' +
          '<text x="380" y="111" text-anchor="middle" fill="#fde68a" font-size="9.9" font-weight="700">✂️ 10=PVID 撕标裸发!</text>' +
          '<rect x="470" y="165" width="122" height="36" rx="9" fill="#451a03" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="531" y="181" text-anchor="middle" fill="#fecdd3" font-size="10" font-weight="800">🕳️ VLAN 1 串台黑洞</text>' +
          '<text x="531" y="195" text-anchor="middle" fill="#fde68a" font-size="9.1">PC2 永远收不到!</text>';
      }

      return (
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="802.1Q标签与Trunk干道动态帧旅程图解">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +

        /* 楼层背景框 */
        '<rect x="16" y="48" width="292" height="162" rx="11" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="28" y="64" fill="#93c5fd" font-size="10.5" font-weight="700">🏢 1 楼办公区</text>' +
        '<rect x="452" y="48" width="292" height="162" rx="11" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="464" y="64" fill="#6ee7b7" font-size="10.5" font-weight="700">🏢 2 楼办公区</text>' +

        /* 接入连线 */
        '<line x1="122" y1="94" x2="162" y2="94" stroke="' + (current === 1 || current === 3 ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<line x1="122" y1="158" x2="162" y2="158" stroke="' + (current === 3 ? "#a78bfa" : "#475569") + '" stroke-width="3" />' +
        '<line x1="598" y1="94" x2="638" y2="94" stroke="' + (current === 3 || current === 4 ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<line x1="598" y1="158" x2="638" y2="158" stroke="' + (current === 3 ? "#a78bfa" : "#475569") + '" stroke-width="3" />' +
        middleLines +

        /* 1楼 PC */
        '<rect x="28" y="72" width="94" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="75" y="91" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC1 财务</text>' +
        '<text x="75" y="107" text-anchor="middle" fill="#bae6fd" font-size="9.8">VLAN 10</text>' +
        '<rect x="28" y="136" width="94" height="44" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="75" y="155" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC3 研发</text>' +
        '<text x="75" y="171" text-anchor="middle" fill="#ddd6fe" font-size="9.8">VLAN 20</text>' +

        /* 2楼 PC */
        '<rect x="638" y="72" width="94" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="685" y="91" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC2 财务</text>' +
        '<text x="685" y="107" text-anchor="middle" fill="#bae6fd" font-size="9.8">VLAN 10</text>' +
        '<rect x="638" y="136" width="94" height="44" rx="8" fill="#2e1065" stroke="' + (current === 4 ? "#475569" : "#a78bfa") + '" stroke-width="1.8" />' +
        '<text x="685" y="155" text-anchor="middle" fill="' + (current === 4 ? "#94a3b8" : "#fff") + '" font-size="11" font-weight="700">💻 PC4 研发</text>' +
        '<text x="685" y="171" text-anchor="middle" fill="#ddd6fe" font-size="9.8">VLAN 20</text>' +

        /* SW1 */
        '<rect x="162" y="72" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (current === 5 ? "#f59e0b" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="229" y="98" text-anchor="middle" fill="#f8fafc" font-size="12.8" font-weight="700">🔀 SW1 (1楼)</text>' +
        '<text x="229" y="117" text-anchor="middle" fill="#93c5fd" font-size="9.6">G0/0/1: Acc(10)</text>' +
        '<text x="229" y="132" text-anchor="middle" fill="#c4b5fd" font-size="9.6">G0/0/2: Acc(20)</text>' +
        '<rect x="176" y="143" width="106" height="24" rx="6" fill="' + (current === 2 ? "#4c0519" : current === 5 ? "#451a03" : "#1e293b") + '" stroke="' + (current === 2 ? "#f43f5e" : current === 5 ? "#f59e0b" : "#38bdf8") + '" />' +
        '<text x="229" y="159" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">G0/0/24 · ' + escapeHtml(sw1Badge) + "</text>" +

        /* SW2 */
        '<rect x="464" y="72" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (current === 5 ? "#f59e0b" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="531" y="98" text-anchor="middle" fill="#f8fafc" font-size="12.8" font-weight="700">🔀 SW2 (2楼)</text>' +
        '<text x="531" y="117" text-anchor="middle" fill="#93c5fd" font-size="9.6">G0/0/1: Acc(10)</text>' +
        '<text x="531" y="132" text-anchor="middle" fill="#c4b5fd" font-size="9.6">G0/0/2: Acc(20)</text>' +
        '<rect x="478" y="143" width="106" height="24" rx="6" fill="' + (current === 2 ? "#4c0519" : current === 5 ? "#451a03" : "#1e293b") + '" stroke="' + (current === 2 ? "#f43f5e" : current === 5 ? "#f59e0b" : "#10b981") + '" />' +
        '<text x="531" y="159" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">G0/0/24 · ' + escapeHtml(sw2Badge) + "</text>" +

        overlayLayer +
        animLayer +
        buildXraySvg(current) +
        "</svg>"
      );
    }

    function render() {
      var s = steps[current];
      var btns = "";
      var i;
      for (i = 0; i < steps.length; i++) {
        btns += '<button type="button" class="btn-dark' + (i === current ? " active" : "") + '" data-step="' + i + '">' + escapeHtml(steps[i].shortLabel) + "</button>";
      }
      containerEl.innerHTML =
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
        '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
        '<button type="button" class="btn-dark" data-act="replay">↻ 重播本步动画</button>' +
        '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
        '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
        "</div></div></div></div>";
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            replayKey += 1;
            render();
          });
        })(stepBtns[i]);
      }
      var replay = containerEl.querySelector('[data-act="replay"]');
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (replay) replay.addEventListener("click", function () { replayKey += 1; render(); });
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current -= 1; replayKey += 1; render(); } });
      if (next) next.addEventListener("click", function () { if (current < steps.length - 1) { current += 1; replayKey += 1; render(); } });
    }
    render();
  }

  function mountLabTrunk8021q(containerEl, onDone) {
    function createInitialSwState() {
      return {
        sw1: { mode: "access", allow10: false, allow20: false, pvid: 1 },
        sw2: { mode: "trunk", allow10: true, allow20: false, pvid: 10 }
      };
    }

    var init = createInitialSwState();
    var st = {
      sw1: init.sw1,
      sw2: init.sw2,
      selectedSw: "sw1",
      lastSim: null,
      passedVlan10: false,
      passedVlan20: false,
      runId: 0,
      reported: false
    };

    function allowListText(sw) {
      if (sw.mode !== "trunk") return "仅 VLAN " + sw.pvid;
      var arr = ["1"];
      if (sw.allow10) arr.push("10");
      if (sw.allow20) arr.push("20");
      return arr.join(",");
    }

    function buildMiniCli(name, sw) {
      var lines = [
        "[" + name + "] interface GigabitEthernet 0/0/24",
        "[" + name + "-G0/0/24] port link-type " + sw.mode
      ];
      if (sw.mode === "trunk") {
        var vlans = [];
        if (sw.allow10) vlans.push("10");
        if (sw.allow20) vlans.push("20");
        lines.push(
          vlans.length
            ? "[" + name + "-G0/0/24] port trunk allow-pass vlan " + vlans.join(" ")
            : "# ⚠️ 未额外放行（默认仅 vlan 1）"
        );
        lines.push("[" + name + "-G0/0/24] port trunk pvid vlan " + sw.pvid);
      } else {
        lines.push("[" + name + "-G0/0/24] port default vlan " + sw.pvid);
      }
      return lines.join("\n");
    }

    function simulateTrunkPacket(vlan) {
      var sw1 = st.sw1;
      var sw2 = st.sw2;
      var srcPc = vlan === 10 ? "PC1(财务)" : "PC3(研发)";
      var dstPc = vlan === 10 ? "PC2(财务)" : "PC4(研发)";
      var tagCls = vlan === 10 ? "tag10" : "tag20";
      var hops = [
        { label: srcPc + " 发裸帧", cls: "" },
        { label: "SW1 进门贴 TAG=" + vlan, cls: tagCls }
      ];

      st.runId += 1;

      if (sw1.mode !== "trunk") {
        hops.push({ label: "SW1 G0/0/24 拦下(Access)", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw1", pathType: "drop-sw1", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 1 楼 SW1 G0/0/24：</strong>当前端口是 <code>access</code> 口（只属于 VLAN " + sw1.pvid + "），不能同时承载多个部门！请先把它改成 <strong>Trunk</strong> 模式。"
        };
      }

      var sw1Allowed = vlan === 10 ? sw1.allow10 : sw1.allow20;
      if (!sw1Allowed) {
        hops.push({ label: "SW1 漏放行 VLAN " + vlan + " → 丢弃", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw1", pathType: "drop-sw1", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 1 楼 SW1 G0/0/24：</strong>Trunk 口默认只放 VLAN 1，你还没把 <strong>VLAN " + vlan + "</strong> 加进放行清单（<code>allow-pass</code>），帧在 1 楼出口被直接丢弃！"
        };
      }

      var leftUntagged = sw1.pvid === vlan;
      if (leftUntagged) {
        hops.push({ label: "SW1 出门撕标(=" + sw1.pvid + ")", cls: "warn" });
      } else {
        hops.push({ label: "SW1 带 TAG=" + vlan + " 过干道", cls: tagCls });
      }

      if (sw2.mode !== "trunk") {
        hops.push({ label: "SW2 G0/0/24 拒收(Access)", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw2", pathType: "drop-sw2", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 2 楼 SW2 G0/0/24：</strong>对端是 <code>access</code> 口，无法处理跨楼层多 VLAN 干道帧！请把 SW2 也改成 <strong>Trunk</strong> 模式。"
        };
      }

      var sw2Allowed = vlan === 10 ? sw2.allow10 : sw2.allow20;
      if (leftUntagged && sw2.pvid !== vlan) {
        hops.push({ label: "SW2 收到裸帧误贴 TAG=" + sw2.pvid + " (串台!)", cls: "warn" });
        return {
          vlan: vlan, ok: false, failAt: "mistag", pathType: "mistag-sw2", tone: "warn", runId: st.runId,
          hops: hops,
          reason: "⚠️ <strong>发生 PVID 不一致串台！</strong>SW1 因 <code>VID " + vlan + " = PVID " + sw1.pvid + "</code> 把标签撕掉发了裸帧；SW2 收到裸帧后按自己 <code>PVID=" + sw2.pvid + "</code> 贴错成 <strong>VLAN " + sw2.pvid + "</strong>，数据包掉进错误部门黑洞！快把两端 PVID 改成一致（推荐都是 <code>1</code>）。"
        };
      }

      if (!sw2Allowed) {
        hops.push({ label: "SW2 漏放行 VLAN " + vlan + " → 丢弃", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw2", pathType: "drop-sw2", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 2 楼 SW2 G0/0/24：</strong>帧已经穿过干道到了 2 楼门口，但 SW2 的 Trunk 清单漏放行 <strong>VLAN " + vlan + "</strong>，被拒收丢弃！"
        };
      }

      if (sw2.pvid === vlan && sw1.pvid !== vlan) {
        hops.push({ label: dstPc + " 回包 → SW2 撕标(=" + sw2.pvid + ")", cls: "warn" });
        hops.push({ label: "SW1 收到裸帧误贴 TAG=" + sw1.pvid + " (回包串台!)", cls: "warn" });
        return {
          vlan: vlan, ok: false, failAt: "mistag-return", pathType: "mistag-sw1", tone: "warn", runId: st.runId,
          hops: hops,
          reason: "⚠️ <strong>去程到了，但回程发生 PVID 不一致串台！</strong>" + srcPc + " 的请求带 <code>TAG=" + vlan + "</code> 成功抵达 " + dstPc + "；但回包从 SW2 发出时，因 <code>VID " + vlan + " = SW2 PVID " + sw2.pvid + "</code> 被撕标裸发，SW1 收到裸帧后按自己 <code>PVID=" + sw1.pvid + "</code> 贴错成 <strong>VLAN " + sw1.pvid + "</strong>，导致 Ping 有去无回！快把两端 PVID 改成一致（推荐都是 <code>1</code>）。"
        };
      }

      hops.push({ label: "SW2 撕标交 " + dstPc, cls: "ok" });
      if (vlan === 10) st.passedVlan10 = true;
      if (vlan === 20) st.passedVlan20 = true;

      var otherVlan = vlan === 10 ? 20 : 10;
      var affectedHint = (sw1.pvid === otherVlan || sw2.pvid === otherVlan)
        ? "试试点击测 <strong>VLAN " + otherVlan + "</strong> 就会立刻触发 PVID 串台！记得把两端 PVID 统一为 <code>1</code>。"
        : "但属于 VLAN " + sw1.pvid + " / VLAN " + sw2.pvid + " 的帧仍会串台，建议把两端 PVID 统一为 <code>1</code>。";
      var okReason = sw1.pvid !== sw2.pvid
        ? "🎉 <strong>VLAN " + vlan + " 跨楼层互通成功（0% 丢包）！</strong>💡 <strong>为什么两端 PVID 不一致它还能通？</strong>因为 <code>VLAN " + vlan + " ≠ SW1 PVID(" + sw1.pvid + ")</code> 且 <code>≠ SW2 PVID(" + sw2.pvid + ")</code>，去回程都<strong>全程带 TAG=" + vlan + " 透传</strong>，根本不会触发 PVID 撕标/重贴！" + affectedHint
        : "🎉 <strong>跨楼层互通成功（0% 丢包）！</strong>" + srcPc + " 的数据帧经过 <code>SW1 → Trunk G0/0/24 → SW2</code> 准确送达 " + dstPc + "！";

      return {
        vlan: vlan, ok: true, failAt: "", pathType: vlan === 10 ? "ok-10" : "ok-20", tone: "ok", runId: st.runId,
        hops: hops,
        reason: okReason
      };
    }

    function buildLabSvg() {
      var sw1 = st.sw1;
      var sw2 = st.sw2;
      var sim = st.lastSim;
      var pvidMismatch = sw1.pvid !== sw2.pvid;
      var bothTrunk = sw1.mode === "trunk" && sw2.mode === "trunk";
      var trunkColor = !bothTrunk ? "#f43f5e" : pvidMismatch ? "#f59e0b" : "#10b981";
      var banner = "💡 先检查 SW1 与 SW2 的配置差异，再点下方「测财务 / 测研发」发射真实数据包！";
      var bannerBg = "#1e3a8a";
      if (sim) {
        if (sim.ok) {
          bannerBg = "#064e3b";
          banner = pvidMismatch
            ? "✅ VLAN " + sim.vlan + " 畅通（因 ≠ 两端 PVID " + sw1.pvid + "/" + sw2.pvid + "，全程带 TAG=" + sim.vlan + " 透传不受串台影响）"
            : "✅ VLAN " + sim.vlan + " 跨楼层往返畅通！帧已安全送达 2 楼 " + (sim.vlan === 10 ? "PC2 财务" : "PC4 研发") + "。";
        } else if (sim.pathType === "mistag-sw2") {
          bannerBg = "#78350f";
          banner = "⚠️ 串台事故！SW1 撕标裸发 → SW2 误贴成 VLAN " + sw2.pvid + " → 掉进黑洞！";
        } else if (sim.pathType === "mistag-sw1") {
          bannerBg = "#78350f";
          banner = "⚠️ 回程串台！去程带标到达，但回包被 SW2 撕标裸发 → SW1 误贴成 VLAN " + sw1.pvid + "！";
        } else if (sim.pathType === "drop-sw1") {
          bannerBg = "#4c0519";
          banner = "❌ VLAN " + sim.vlan + " 帧被拦在 1 楼 SW1 G0/0/24！检查模式与 allow-pass。";
        } else if (sim.pathType === "drop-sw2") {
          bannerBg = "#4c0519";
          banner = "❌ VLAN " + sim.vlan + " 帧被拦在 2 楼 SW2 G0/0/24！检查对端模式与 allow-pass。";
        }
      }

      var anim = "";
      var overlay = "";
      if (sim) {
        var colorBg = sim.vlan === 10 ? "#0284c7" : "#6d28d9";
        var colorStroke = sim.vlan === 10 ? "#38bdf8" : "#a78bfa";
        var startY = sim.vlan === 10 ? 92 : 164;
        if (sim.pathType === "drop-sw1") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 288 128 L 288 184", "2.1s", "0s", "TAG=" + sim.vlan + " ✕", "#be123c", "#fb7185", "#fff");
          overlay = '<g class="pkt-node-pulse"><rect x="284" y="92" width="22" height="72" rx="5" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2" /><text x="295" y="133" text-anchor="middle" fill="#fecdd3" font-size="13" font-weight="900">✕</text></g>';
        } else if (sim.pathType === "drop-sw2") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 460 128 L 460 184", "2.4s", "0s", "TAG=" + sim.vlan + " ✕", "#be123c", "#fb7185", "#fff");
          overlay = '<g class="pkt-node-pulse"><rect x="454" y="92" width="22" height="72" rx="5" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2" /><text x="465" y="133" text-anchor="middle" fill="#fecdd3" font-size="13" font-weight="900">✕</text></g>';
        } else if (sim.pathType === "mistag-sw2") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 296 128 L 464 128 L 531 214", "2.9s", "0s", "裸帧→贴" + sw2.pvid + "!", "#b45309", "#fbbf24", "#fff");
          overlay =
            '<rect x="316" y="98" width="128" height="21" rx="10" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="112" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">✂️ 撕标裸发</text>' +
            '<rect x="466" y="196" width="130" height="36" rx="8" fill="#451a03" stroke="#f43f5e" stroke-width="2" />' +
            '<text x="531" y="212" text-anchor="middle" fill="#fecdd3" font-size="9.8" font-weight="800">🕳️ VLAN ' + sw2.pvid + ' 串台黑洞</text>' +
            '<text x="531" y="225" text-anchor="middle" fill="#fde68a" font-size="8.9">误贴标签导致断网!</text>';
        } else if (sim.pathType === "mistag-sw1") {
          anim = buildAnimatedPacket("M 674 " + startY + " L 580 " + startY + " L 464 128 L 296 128 L 229 214", "2.9s", "0s", "回包裸帧→贴" + sw1.pvid + "!", "#b45309", "#fbbf24", "#fff");
          overlay =
            '<rect x="308" y="98" width="144" height="21" rx="10" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="112" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">✂️ 回程撕标裸发</text>' +
            '<rect x="164" y="196" width="130" height="36" rx="8" fill="#451a03" stroke="#f43f5e" stroke-width="2" />' +
            '<text x="229" y="212" text-anchor="middle" fill="#fecdd3" font-size="9.8" font-weight="800">🕳️ VLAN ' + sw1.pvid + ' 回包黑洞</text>' +
            '<text x="229" y="225" text-anchor="middle" fill="#fde68a" font-size="8.9">有去无回导致断网!</text>';
        } else {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 296 128 L 464 128 L 580 " + startY + " L 674 " + startY, "2.8s", "0s", "TAG=" + sim.vlan + " ✓", colorBg, colorStroke, "#fff");
          overlay =
            '<rect x="320" y="96" width="120" height="22" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />' +
            '<text x="380" y="111" text-anchor="middle" fill="#d1fae5" font-size="9.9" font-weight="700">' +
            (pvidMismatch ? "✅ 带 TAG=" + sim.vlan + " 透传" : "✅ 0% 丢包透传") + "</text>";
        }
      }

      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 250" role="img" aria-label="Trunk跨楼层可交互排错沙盘拓扑">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.6" font-weight="700">' + escapeHtml(banner) + "</text>" +

        /* 楼层框 */
        '<rect x="16" y="48" width="292" height="190" rx="11" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="28" y="64" fill="#93c5fd" font-size="10.4" font-weight="700">1 楼 SW1 接入区</text>' +
        '<rect x="452" y="48" width="292" height="190" rx="11" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="464" y="64" fill="#6ee7b7" font-size="10.4" font-weight="700">2 楼 SW2 接入区</text>' +

        /* 连线 */
        '<line x1="122" y1="92" x2="162" y2="92" stroke="#38bdf8" stroke-width="3" />' +
        '<line x1="122" y1="164" x2="162" y2="164" stroke="#a78bfa" stroke-width="3" />' +
        '<line x1="598" y1="92" x2="638" y2="92" stroke="#38bdf8" stroke-width="3" />' +
        '<line x1="598" y1="164" x2="638" y2="164" stroke="#a78bfa" stroke-width="3" />' +
        '<line x1="296" y1="128" x2="464" y2="128" stroke="' + trunkColor + '" stroke-width="6" stroke-linecap="round" class="' + (bothTrunk ? "pkt-link-march" : "") + '" />' +
        '<rect x="318" y="138" width="124" height="20" rx="9" fill="#020617" stroke="' + trunkColor + '" stroke-width="1.2" />' +
        '<text x="380" y="151" text-anchor="middle" fill="' + (pvidMismatch ? "#fde68a" : bothTrunk ? "#6ee7b7" : "#fda4af") + '" font-size="9.5" font-weight="700">' +
        (bothTrunk ? (pvidMismatch ? "⚠️ PVID不一致!" : "G0/0/24 Trunk 干道") : "⚠️ 未配成双端 Trunk") + "</text>" +

        /* PC */
        '<rect x="28" y="72" width="94" height="42" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="75" y="90" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC1 财务</text>' +
        '<text x="75" y="105" text-anchor="middle" fill="#bae6fd" font-size="9.5">VLAN 10</text>' +
        '<rect x="28" y="143" width="94" height="42" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="75" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC3 研发</text>' +
        '<text x="75" y="176" text-anchor="middle" fill="#ddd6fe" font-size="9.5">VLAN 20</text>' +

        '<rect x="638" y="72" width="94" height="42" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="685" y="90" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC2 财务</text>' +
        '<text x="685" y="105" text-anchor="middle" fill="#bae6fd" font-size="9.5">VLAN 10</text>' +
        '<rect x="638" y="143" width="94" height="42" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="685" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC4 研发</text>' +
        '<text x="685" y="176" text-anchor="middle" fill="#ddd6fe" font-size="9.5">VLAN 20</text>' +

        /* SW1 可点击 */
        '<g class="trunk-sw-clickable" data-select-sw="sw1">' +
        '<rect x="162" y="74" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw1" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw1" ? "2.8" : "2") + '" />' +
        '<text x="229" y="97" text-anchor="middle" fill="#f8fafc" font-size="12.6" font-weight="700">🔀 SW1 (1楼)</text>' +
        '<text x="229" y="116" text-anchor="middle" fill="' + (sw1.mode === "trunk" ? "#6ee7b7" : "#fda4af") + '" font-size="9.8" font-weight="700">模式: ' + sw1.mode.toUpperCase() + "</text>" +
        '<text x="229" y="133" text-anchor="middle" fill="#e2e8f0" font-size="9.6">放行: ' + escapeHtml(allowListText(sw1)) + "</text>" +
        '<rect x="184" y="143" width="90" height="24" rx="6" fill="' + (pvidMismatch ? "#451a03" : "#1e293b") + '" stroke="' + (pvidMismatch ? "#f59e0b" : "#38bdf8") + '" />' +
        '<text x="229" y="159" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">PVID = ' + sw1.pvid + "</text>" +
        "</g>" +

        /* SW2 可点击 */
        '<g class="trunk-sw-clickable" data-select-sw="sw2">' +
        '<rect x="464" y="74" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw2" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw2" ? "2.8" : "2") + '" />' +
        '<text x="531" y="97" text-anchor="middle" fill="#f8fafc" font-size="12.6" font-weight="700">🔀 SW2 (2楼)</text>' +
        '<text x="531" y="116" text-anchor="middle" fill="' + (sw2.mode === "trunk" ? "#6ee7b7" : "#fda4af") + '" font-size="9.8" font-weight="700">模式: ' + sw2.mode.toUpperCase() + "</text>" +
        '<text x="531" y="133" text-anchor="middle" fill="#e2e8f0" font-size="9.6">放行: ' + escapeHtml(allowListText(sw2)) + "</text>" +
        '<rect x="486" y="143" width="90" height="24" rx="6" fill="' + (pvidMismatch ? "#451a03" : "#1e293b") + '" stroke="' + (pvidMismatch ? "#f59e0b" : "#10b981") + '" />' +
        '<text x="531" y="159" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">PVID = ' + sw2.pvid + "</text>" +
        "</g>" +

        overlay +
        anim +
        "</svg>"
      );
    }

    function buildSwCard(key, title) {
      var sw = st[key];
      var selected = st.selectedSw === key;
      var isTrunk = sw.mode === "trunk";
      return (
        '<div class="trunk-sw-card' + (selected ? " selected" : "") + '" data-card-sw="' + key + '">' +
        '<div class="trunk-sw-head">' +
        '<span class="trunk-sw-title">' + escapeHtml(title) + "</span>" +
        '<span class="trunk-port-badge ' + sw.mode + '">G0/0/24 · ' + sw.mode.toUpperCase() + "</span>" +
        "</div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">端口模式</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!isTrunk ? " active-amber" : "") + '" data-sw="' + key + '" data-act="mode" data-val="access">Access</button>' +
        '<button type="button" class="trunk-chip' + (isTrunk ? " active" : "") + '" data-sw="' + key + '" data-act="mode" data-val="trunk">Trunk</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">放行VLAN</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip active" disabled>VLAN 1 ✓</button>' +
        '<button type="button" class="trunk-chip' + (sw.allow10 && isTrunk ? " active-blue" : "") + '" data-sw="' + key + '" data-act="toggle" data-val="10"' + (!isTrunk ? " disabled" : "") + ">VLAN 10</button>" +
        '<button type="button" class="trunk-chip' + (sw.allow20 && isTrunk ? " active-purple" : "") + '" data-sw="' + key + '" data-act="toggle" data-val="20"' + (!isTrunk ? " disabled" : "") + ">VLAN 20</button>" +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">本口 PVID</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 1 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="1">1</button>' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 10 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="10">10</button>' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 20 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="20">20</button>' +
        "</div></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(buildMiniCli(key.toUpperCase(), sw)) + "</pre>" +
        "</div>"
      );
    }

    function buildTraceStrip() {
      if (!st.lastSim || !st.lastSim.hops.length) {
        return '<div class="trunk-trace-strip"><span>🧭 逐跳抓包追踪：</span><span style="color:#94a3b8;">点击上方「测财务」或「测研发」，实时观察数据帧每一跳的标签变化</span></div>';
      }
      var i, html = '<div class="trunk-trace-strip"><span>🧭 逐跳追踪：</span>';
      for (i = 0; i < st.lastSim.hops.length; i++) {
        var h = st.lastSim.hops[i];
        if (i > 0) html += '<span class="trunk-trace-arrow">→</span>';
        html += '<span class="trunk-trace-hop ' + escapeHtml(h.cls || "") + '">' + escapeHtml(h.label) + "</span>";
      }
      return html + "</div>";
    }

    function render() {
      var m1Done = st.sw1.mode === "trunk" && st.sw2.mode === "trunk" && st.sw1.pvid === st.sw2.pvid;
      var ms = [
        { text: "任务 1：将 SW1 和 SW2 的 `G0/0/24` 都改为 `Trunk` 模式，且两端 PVID 保持一致", done: m1Done },
        { text: "任务 2：放行财务 `VLAN 10` 并点击「测财务：PC1 → PC2」，验证 0% 丢包互通", done: st.passedVlan10 },
        { text: "任务 3：放行研发 `VLAN 20` 并点击「测研发：PC3 → PC4」，实现双部门共用干道全通", done: st.passedVlan20 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) {
        st.reported = true;
        if (typeof onDone === "function") onDone();
      }

      var feedbackTone = st.lastSim ? st.lastSim.tone : "info";
      var feedbackHtml = st.lastSim
        ? st.lastSim.reason
        : "👉 <strong>故障现场已就绪！</strong>先直接点一下「📡 测财务：PC1 → PC2」，看看帧现在死在哪个口，再动手调下方 SW1 / SW2 配置！";

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '<div class="viz-stage">' + buildLabSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-sim="10">📡 测财务：PC1 → PC2</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-sim="20">📡 测研发：PC3 → PC4</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-sim="mistag">🧪 一键体验 PVID 串台</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-sim="reset">↺ 还原初始故障</button>' +
        "</div>" +
        buildTraceStrip() +
        '<div class="trunk-sw-grid">' +
        buildSwCard("sw1", "🔀 1楼交换机 SW1") +
        buildSwCard("sw2", "🔀 2楼交换机 SW2") +
        "</div>" +
        '<div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + feedbackTone + '">' + feedbackHtml + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>排错通关！</strong>你亲手修好了 Trunk 干道，财务 VLAN 10 和研发 VLAN 20 已经零丢包跨楼层互通！</div>' : "") +
        "</div></div>";

      var i;
      var swNodes = containerEl.querySelectorAll("[data-select-sw]");
      for (i = 0; i < swNodes.length; i++) {
        (function (node) {
          node.addEventListener("click", function () {
            st.selectedSw = node.getAttribute("data-select-sw");
            render();
          });
        })(swNodes[i]);
      }

      var chips = containerEl.querySelectorAll("button[data-sw]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var swKey = btn.getAttribute("data-sw");
            var act = btn.getAttribute("data-act");
            var val = btn.getAttribute("data-val");
            st.selectedSw = swKey;
            if (act === "mode") {
              st[swKey].mode = val;
            } else if (act === "toggle") {
              if (val === "10") st[swKey].allow10 = !st[swKey].allow10;
              if (val === "20") st[swKey].allow20 = !st[swKey].allow20;
            } else if (act === "pvid") {
              st[swKey].pvid = parseInt(val, 10);
            }
            st.lastSim = null;
            render();
          });
        })(chips[i]);
      }

      var simBtns = containerEl.querySelectorAll("button[data-sim]");
      for (i = 0; i < simBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var kind = btn.getAttribute("data-sim");
            if (kind === "10") {
              st.lastSim = simulateTrunkPacket(10);
            } else if (kind === "20") {
              st.lastSim = simulateTrunkPacket(20);
            } else if (kind === "mistag") {
              st.sw1 = { mode: "trunk", allow10: true, allow20: true, pvid: 10 };
              st.sw2 = { mode: "trunk", allow10: true, allow20: true, pvid: 1 };
              st.lastSim = simulateTrunkPacket(10);
            } else if (kind === "reset") {
              var fresh = createInitialSwState();
              st.sw1 = fresh.sw1;
              st.sw2 = fresh.sw2;
              st.selectedSw = "sw1";
              st.lastSim = null;
              st.passedVlan10 = false;
              st.passedVlan20 = false;
              st.reported = false;
            }
            render();
          });
        })(simBtns[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-3：STP 生成树防环（5 步真动画 + 实时 802.1D 选举与断线自愈沙盘）
   * ======================================================================== */
  function mountVizStp(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 广播风暴", banner: "无 STP：广播帧顺逆时针无限转圈复制，1 秒打爆 CPU！", explain: "<strong>灾难现场：</strong>二层帧没有 TTL，SW1→SW2→SW3→SW1 无限复制泛洪，交换机指示灯狂闪、MAC 地址疯狂漂移、全楼断网。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 选根桥", banner: "三边互发 BPDU 比 BID（优先级+MAC 越小越优先）→ 核心 SW1 赢！", explain: "<strong>第 1 步选举：</strong>SW1 配了 <code>stp root primary</code>（优先级 0），比 SW2/SW3（默认 32768）小得多，稳坐<strong>根桥（Root Bridge）</strong>宝座！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 选RP与DP", banner: "SW2/SW3 直连 SW1 的口当 RP，根桥所有口都是 DP！", explain: "<strong>第 2 步选举：</strong>每台非根交换机选 1 个离根桥最近的口作 <strong>RP（根端口）</strong>；根桥 SW1 上所有端口都是 <strong>DP（指定端口）</strong>。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 锁住AP", banner: "SW2↔SW3 底边 PK 后，落选的 SW3 底边口锁成 AP（阻塞）！", explain: "<strong>第 3 步破环：</strong>SW2 的 MAC（<code>0011</code>）比 SW3（<code>0022</code>）小，SW2 底边口赢 DP，<strong>SW3 底边口被锁为 AP</strong>，闭环变成无环大树！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 断线自愈", banner: "主线 SW1↔SW3 断开 → AP 自动解锁变新 RP 绕行 SW2 恢复！", explain: "<strong>备份生效：</strong>SW3 听不到根桥 BPDU 后，原本锁着的 <strong>AP 备胎口自动弹开变 RP</strong>，业务经 <code>SW3 → SW2 → SW1</code> 自动恢复！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(stepIdx) {
      var body = "";
      var note = "";
      var noteColor = "#bae6fd";
      if (stepIdx === 0) {
        body =
          '<g class="pkt-drop-shake">' +
          '<rect x="28" y="242" width="704" height="36" rx="6" fill="#4c0519" stroke="#f43f5e" stroke-width="1.8" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#fecdd3" font-size="11.2" font-weight="700">🚨 二层帧无 TTL → 广播帧每秒复制百万份 → CPU 100% + MAC 表疯狂漂移</text>' +
          "</g>";
        note = "没有防环机制时，只要多插一根备份网线，整栋楼 1 秒内就会瘫痪！";
        noteColor = "#fda4af";
      } else if (stepIdx === 1) {
        body =
          '<g class="pkt-tag-pop">' +
          '<rect x="28" y="240" width="224" height="40" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="140" y="257" text-anchor="middle" fill="#d1fae5" font-size="10.5" font-weight="800">👑 SW1: BID = 0.0033</text>' +
          '<text x="140" y="272" text-anchor="middle" fill="#6ee7b7" font-size="9.5">最小胜出 → 根桥!</text>' +
          '<rect x="268" y="240" width="224" height="40" rx="6" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="257" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="700">SW2: BID = 32768.0011</text>' +
          '<text x="380" y="272" text-anchor="middle" fill="#94a3b8" font-size="9.5">非根交换机</text>' +
          '<rect x="508" y="240" width="224" height="40" rx="6" fill="#1e293b" stroke="#475569" />' +
          '<text x="620" y="257" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="700">SW3: BID = 32768.0022</text>' +
          '<text x="620" y="272" text-anchor="middle" fill="#94a3b8" font-size="9.5">非根交换机</text>' +
          "</g>";
        note = "BID = 优先级(默认 32768) + MAC 地址；永远是数值越小越优先！";
        noteColor = "#fde68a";
      } else if (stepIdx === 2) {
        body =
          '<rect x="28" y="242" width="340" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.6" />' +
          '<text x="198" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.6" font-weight="700">SW2 直连根桥 RPC=1 (最优) → 上行口选 RP</text>' +
          '<rect x="392" y="242" width="340" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.6" />' +
          '<text x="562" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.6" font-weight="700">SW3 直连根桥 RPC=1 (最优) → 上行口选 RP</text>';
        note = "根桥 SW1 发出的 BPDU 里 RPC=0，直连它的两个口自然成为全网最优 DP ↔ RP！";
        noteColor = "#7dd3fc";
      } else if (stepIdx === 3) {
        body =
          '<rect x="28" y="242" width="224" height="36" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="140" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.4" font-weight="700">SW1 双口: DESI / FWD</text>' +
          '<rect x="268" y="242" width="224" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.4" font-weight="700">SW2 底口: DESI (MAC小赢)</text>' +
          '<rect x="508" y="242" width="224" height="36" rx="6" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="620" y="264" text-anchor="middle" fill="#fde68a" font-size="10.4" font-weight="700">SW3 底口: ALTE / BLK 🔒</text>';
        note = "底边两端比 BID：SW2 (0011) < SW3 (0022)，所以 SW3 底边口被阻塞破环！";
        noteColor = "#fcd34d";
      } else {
        body =
          '<rect x="28" y="242" width="704" height="36" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.4" font-weight="700">直连故障跳过 Max Age → Listening (15s) → Learning (15s) → Forwarding（约 30s；间接故障才需 +20s Max Age）✅</text>';
        note = "AP 平时默默听 BPDU 心跳，主线一断就会自动解锁接管，业务绕行 SW2 恢复！";
        noteColor = "#6ee7b7";
      }
      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 STP 选举表与状态 X 光透视（display stp brief）</text>' +
        body +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11.1" font-weight="700">' + escapeHtml(note) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var storm = current === 0;
      var broken = current === 4;
      var blocked = current === 3;
      var anim = "";
      var overlay = "";

      if (storm) {
        anim =
          buildAnimatedPacket("M 380 86 L 184 176 L 576 176 Z", "2.8s", "0s", "广播!", "#be123c", "#fb7185", "#fff") +
          buildAnimatedPacket("M 380 86 L 576 176 L 184 176 Z", "2.8s", "0.7s", "复制!", "#b91c1c", "#fda4af", "#fff");
        overlay = '<g class="pkt-drop-shake"><rect x="302" y="132" width="156" height="24" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="1.8" /><text x="380" y="148" text-anchor="middle" fill="#fecdd3" font-size="10.5" font-weight="800">🌀 广播风暴疯狂转圈!</text></g>';
      } else if (current === 1) {
        anim =
          buildAnimatedPacket("M 332 94 L 188 158", "2.0s", "0s", "BPDU(0)", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 428 94 L 572 158", "2.0s", "0.4s", "BPDU(0)", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 248 180 L 512 180", "2.2s", "0.8s", "BPDU(32768)", "#334155", "#94a3b8", "#f8fafc");
      } else if (current === 2) {
        anim =
          buildAnimatedPacket("M 332 94 L 188 158", "2.2s", "0s", "RPC=0", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 428 94 L 572 158", "2.2s", "0.4s", "RPC=0", "#0284c7", "#38bdf8", "#fff");
      } else if (blocked) {
        anim = buildAnimatedPacket("M 248 180 L 448 180", "2.1s", "0s", "BPDU 守门", "#d97706", "#fcd34d", "#fff");
        overlay = '<g class="pkt-drop-shake"><rect x="448" y="166" width="54" height="26" rx="7" fill="#78350f" stroke="#f59e0b" stroke-width="2" /><text x="475" y="183" text-anchor="middle" fill="#fef3c7" font-size="10.8" font-weight="800">🔒 AP</text></g>';
      } else if (broken) {
        anim = buildAnimatedPacket("M 516 180 L 184 180 L 332 88", "2.9s", "0s", "绕行 SW2 ✓", "#059669", "#6ee7b7", "#fff");
        overlay =
          '<g class="pkt-node-pulse"><text x="500" y="128" fill="#f43f5e" font-size="22" font-weight="900">✕</text></g>' +
          '<rect x="312" y="148" width="136" height="21" rx="10" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="162" text-anchor="middle" fill="#d1fae5" font-size="9.8" font-weight="700">AP 解锁 → 新 RP 恢复!</text>';
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="STP生成树防环与断线自愈动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.6" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="330" y1="98" x2="210" y2="162" stroke="' + (storm ? "#f43f5e" : "#10b981") + '" stroke-width="4" class="' + (storm || broken ? "pkt-link-march" : "") + '" />' +
        '<line x1="430" y1="98" x2="550" y2="162" stroke="' + (storm ? "#f43f5e" : broken ? "#475569" : "#10b981") + '" stroke-width="4" ' + (broken ? 'stroke-dasharray="7 6"' : storm ? 'class="pkt-link-march"' : "") + " />" +
        '<line x1="250" y1="180" x2="510" y2="180" stroke="' + (storm ? "#f43f5e" : blocked ? "#f59e0b" : "#10b981") + '" stroke-width="4" ' + (blocked ? 'stroke-dasharray="7 5"' : storm || broken ? 'class="pkt-link-march"' : "") + " />" +
        (current >= 2 ? '<text x="234" y="122" fill="#a7f3d0" font-size="10.2" font-weight="700">DP ↔ RP</text>' : "") +
        (current >= 2 && !broken ? '<text x="476" y="122" fill="#a7f3d0" font-size="10.2" font-weight="700">DP ↔ RP</text>' : "") +
        '<rect x="304" y="54" width="152" height="54" rx="11" fill="' + (current >= 1 ? "#064e3b" : "#1e293b") + '" stroke="' + (current >= 1 ? "#10b981" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="380" y="77" text-anchor="middle" fill="#f8fafc" font-size="12.6" font-weight="700">👑 SW1 核心</text>' +
        '<text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="10">' + (current >= 1 ? "0 · 根桥 (Root)" : "32768 · 默认") + "</text>" +
        '<rect x="116" y="154" width="134" height="52" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="183" y="176" text-anchor="middle" fill="#f8fafc" font-size="12.2" font-weight="700">SW2 接入</text>' +
        '<text x="183" y="194" text-anchor="middle" fill="#93c5fd" font-size="9.6">32768 · MAC 0011</text>' +
        '<rect x="510" y="154" width="134" height="52" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="577" y="176" text-anchor="middle" fill="#f8fafc" font-size="12.2" font-weight="700">SW3 接入</text>' +
        '<text x="577" y="194" text-anchor="middle" fill="#93c5fd" font-size="9.6">32768 · MAC 0022</text>' +
        overlay +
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

  function mountLabStp(containerEl, onDone) {
    var MACS = { sw1: "0033", sw2: "0011", sw3: "0001" };
    function createInit() {
      return { sw1Pri: 32768, sw2Pri: 32768, sw3Pri: 32768, link13Up: true };
    }
    var init = createInit();
    var st = {
      sw1Pri: init.sw1Pri,
      sw2Pri: init.sw2Pri,
      sw3Pri: init.sw3Pri,
      link13Up: init.link13Up,
      selectedSw: "sw1",
      lastSim: null,
      verifiedNormal: false,
      verifiedFailover: false,
      runId: 0,
      reported: false
    };

    function bidLess(a, b) {
      var pa = st[a + "Pri"], pb = st[b + "Pri"];
      if (pa !== pb) return pa < pb;
      return MACS[a] < MACS[b];
    }

    function computeStp() {
      var nodes = ["sw1", "sw2", "sw3"];
      var root = nodes[0];
      var i;
      for (i = 1; i < nodes.length; i++) {
        if (bidLess(nodes[i], root)) root = nodes[i];
      }
      var res = {
        root: root,
        roles: { l12: { sw1: "DP", sw2: "DP" }, l13: { sw1: "DP", sw3: "DP" }, l23: { sw2: "DP", sw3: "DP" } },
        blockedEdge: "",
        blockedNode: "",
        path31: st.link13Up ? "direct" : "via-sw2"
      };
      if (!st.link13Up) {
        if (root === "sw1") {
          res.roles.l12 = { sw1: "DP", sw2: "RP" };
          res.roles.l23 = { sw2: "DP", sw3: "RP" };
        } else if (root === "sw2") {
          res.roles.l12 = { sw1: "RP", sw2: "DP" };
          res.roles.l23 = { sw2: "DP", sw3: "RP" };
        } else {
          res.roles.l12 = { sw1: "RP", sw2: "DP" };
          res.roles.l23 = { sw2: "RP", sw3: "DP" };
        }
        return res;
      }
      /* 三角形闭合链路 */
      if (root === "sw1") {
        res.roles.l12 = { sw1: "DP", sw2: "RP" };
        res.roles.l13 = { sw1: "DP", sw3: "RP" };
        if (bidLess("sw2", "sw3")) {
          res.roles.l23 = { sw2: "DP", sw3: "AP" };
          res.blockedEdge = "l23"; res.blockedNode = "sw3";
        } else {
          res.roles.l23 = { sw2: "AP", sw3: "DP" };
          res.blockedEdge = "l23"; res.blockedNode = "sw2";
        }
        res.path31 = "direct";
      } else if (root === "sw2") {
        res.roles.l12 = { sw1: "RP", sw2: "DP" };
        res.roles.l23 = { sw2: "DP", sw3: "RP" };
        if (bidLess("sw1", "sw3")) {
          res.roles.l13 = { sw1: "DP", sw3: "AP" };
          res.blockedEdge = "l13"; res.blockedNode = "sw3";
          res.path31 = "via-sw2";
        } else {
          res.roles.l13 = { sw1: "AP", sw3: "DP" };
          res.blockedEdge = "l13"; res.blockedNode = "sw1";
          res.path31 = "via-sw2";
        }
      } else {
        res.roles.l13 = { sw1: "RP", sw3: "DP" };
        res.roles.l23 = { sw2: "RP", sw3: "DP" };
        if (bidLess("sw1", "sw2")) {
          res.roles.l12 = { sw1: "DP", sw2: "AP" };
          res.blockedEdge = "l12"; res.blockedNode = "sw2";
        } else {
          res.roles.l12 = { sw1: "AP", sw2: "DP" };
          res.blockedEdge = "l12"; res.blockedNode = "sw1";
        }
        res.path31 = "direct";
      }
      return res;
    }

    function edgeName(e) {
      return e === "l12" ? "SW1↔SW2" : e === "l13" ? "SW1↔SW3" : e === "l23" ? "SW2↔SW3" : "无";
    }

    function runSendPacket() {
      var stp = computeStp();
      st.runId += 1;
      if (stp.root !== "sw1") {
        var viaSw2 = stp.path31 === "via-sw2";
        return {
          stp: stp, tone: "warn", pathType: viaSw2 ? "wrong-root-via-sw2" : "wrong-root-direct",
          hops: [
            { label: "当前根桥: " + stp.root.toUpperCase() + " (篡位!)", cls: "err" },
            { label: "阻塞位置: " + edgeName(stp.blockedEdge), cls: "warn" },
            { label: viaSw2 ? "SW3→SW2→SW1 (次优绕路)" : "SW3→SW1 (非核心根)", cls: "warn" }
          ],
          reason: "⚠️ <strong>老接入 " + stp.root.toUpperCase() + " 正在篡位当根桥！</strong>因为全网默认 32768 时比 MAC 地址（<code>" + MACS[stp.root] + "</code> 最小）。虽然业务仍能按当前生成树" + (viaSw2 ? "绕行 <code>SW3 → SW2 → SW1</code> " : "经 <code>SW3 → SW1</code> ") + "通行，但核心不是根桥会导致次优路径甚至流量绕路！快把核心 <strong>SW1 优先级设为 0</strong>（并把 SW2 设为 4096 备胎）！"
        };
      }
      if (st.link13Up) {
        st.verifiedNormal = true;
        return {
          stp: stp, tone: "ok", pathType: "direct",
          hops: [
            { label: "根桥: SW1 (" + st.sw1Pri + ")", cls: "ok" },
            { label: "SW3 → 主线 RP", cls: "tag10" },
            { label: stp.blockedNode.toUpperCase() + " 底边口🔒 AP 阻塞", cls: "warn" },
            { label: "直达核心 SW1 ✓", cls: "ok" }
          ],
          reason: "🎉 <strong>稳健防环！</strong>核心 <code>SW1</code> 稳坐根桥，<code>" + stp.blockedNode.toUpperCase() + "</code> 底边口被精准锁成 <code>AP</code> 防环，业务经主线直达核心！" + (!st.verifiedFailover ? "（下一步：点「剪断 SW1↔SW3 主线」再发包试试自愈！）" : "")
        };
      }
      if (st.sw1Pri === 0 && st.sw2Pri === 4096) {
        st.verifiedFailover = true;
      }
      return {
        stp: stp, tone: "ok", pathType: "via-sw2",
        hops: [
          { label: "SW1↔SW3 主线断开 ✕", cls: "err" },
          { label: "AP 解锁 → 新 RP", cls: "warn" },
          { label: "SW3 → SW2 → SW1", cls: "ok" }
        ],
        reason: "🎉 <strong>断线自愈成功！</strong>主线断开后，原本阻塞的 <code>AP</code> 备用口自动弹开变成新 <code>RP</code>，业务自动绕行 <code>SW2</code> 回到核心 <code>SW1</code>！"
      };
    }

    function buildCli(swKey) {
      var pri = st[swKey + "Pri"];
      var name = swKey.toUpperCase();
      var lines = ["[" + name + "] stp mode stp"];
      if (pri === 0) lines.push("[" + name + "] stp root primary");
      else if (pri === 4096) lines.push("[" + name + "] stp root secondary");
      else lines.push("# 默认优先级 32768");
      lines.push("<" + name + "> display stp brief");
      return lines.join("\n");
    }

    function buildSvg(stp) {
      var bannerBg = stp.root === "sw1" ? "#064e3b" : "#78350f";
      var banner = stp.root === "sw1"
        ? (st.link13Up ? "✅ 核心 SW1 稳当根桥！底边冗余口已锁定 AP 防环" : "🔄 主线已断！AP 解锁变新 RP，业务经 SW2 绕行自愈")
        : "⚠️ 警告：角落老接入 " + stp.root.toUpperCase() + "（MAC " + MACS[stp.root] + "）篡位当了根桥！";
      var anim = "";
      if (st.lastSim) {
        if (st.lastSim.pathType === "via-sw2") {
          anim = buildAnimatedPacket("M 510 180 L 184 180 L 330 88", "2.7s", "0s", "绕行 SW2 ✓", "#059669", "#6ee7b7", "#fff");
        } else if (st.lastSim.pathType === "wrong-root-via-sw2") {
          anim = buildAnimatedPacket("M 510 180 L 184 180 L 330 88", "2.7s", "0s", "次优绕行 SW2", "#b45309", "#fbbf24", "#fff");
        } else if (st.lastSim.pathType === "wrong-root-direct") {
          anim = buildAnimatedPacket("M 550 162 L 420 96", "1.9s", "0s", "次优(非核心根)", "#b45309", "#fbbf24", "#fff");
        } else {
          anim = buildAnimatedPacket("M 550 162 L 420 96", "1.9s", "0s", "直达核心 ✓", "#0284c7", "#38bdf8", "#fff");
        }
      }
      var l12Color = stp.blockedEdge === "l12" ? "#f59e0b" : "#10b981";
      var l13Color = !st.link13Up ? "#475569" : stp.blockedEdge === "l13" ? "#f59e0b" : "#10b981";
      var l23Color = stp.blockedEdge === "l23" ? "#f59e0b" : "#10b981";
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 250" role="img" aria-label="STP选举与断线自愈可交互沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<line x1="330" y1="98" x2="210" y2="162" stroke="' + l12Color + '" stroke-width="4" ' + (stp.blockedEdge === "l12" ? 'stroke-dasharray="7 5"' : "") + " />" +
        '<line x1="430" y1="98" x2="550" y2="162" stroke="' + l13Color + '" stroke-width="4" ' + (!st.link13Up || stp.blockedEdge === "l13" ? 'stroke-dasharray="7 6"' : "") + " />" +
        '<line x1="250" y1="180" x2="510" y2="180" stroke="' + l23Color + '" stroke-width="4" ' + (stp.blockedEdge === "l23" ? 'stroke-dasharray="7 5"' : (!st.link13Up ? 'class="pkt-link-march"' : "")) + " />" +
        (!st.link13Up ? '<g class="pkt-node-pulse"><text x="498" y="130" fill="#f43f5e" font-size="22" font-weight="900">✕</text></g>' : "") +
        '<text x="234" y="122" fill="' + (stp.blockedEdge === "l12" ? "#fde68a" : "#a7f3d0") + '" font-size="10" font-weight="700">' + stp.roles.l12.sw1 + "↔" + stp.roles.l12.sw2 + (stp.blockedEdge === "l12" ? " (🔒已破环)" : "") + "</text>" +
        (st.link13Up ? '<text x="470" y="122" fill="' + (stp.blockedEdge === "l13" ? "#fde68a" : "#a7f3d0") + '" font-size="10" font-weight="700">' + stp.roles.l13.sw1 + "↔" + stp.roles.l13.sw3 + (stp.blockedEdge === "l13" ? " (🔒已破环)" : "") + "</text>" : "") +
        '<text x="380" y="170" text-anchor="middle" fill="' + (stp.blockedEdge === "l23" ? "#fde68a" : "#6ee7b7") + '" font-size="10" font-weight="700">' + stp.roles.l23.sw2 + " ↔ " + stp.roles.l23.sw3 + (stp.blockedEdge === "l23" ? " (🔒已破环)" : "") + "</text>" +
        '<g class="trunk-sw-clickable" data-select-sw="sw1">' +
        '<rect x="304" y="54" width="152" height="54" rx="11" fill="' + (stp.root === "sw1" ? "#064e3b" : "#0f172a") + '" stroke="' + (st.selectedSw === "sw1" ? "#38bdf8" : stp.root === "sw1" ? "#10b981" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw1" ? "3" : "2") + '" />' +
        '<text x="380" y="77" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">' + (stp.root === "sw1" ? "👑 " : "") + 'SW1 核心</text>' +
        '<text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="9.8">' + st.sw1Pri + " · MAC " + MACS.sw1 + "</text></g>" +
        '<g class="trunk-sw-clickable" data-select-sw="sw2">' +
        '<rect x="116" y="154" width="134" height="52" rx="11" fill="' + (stp.root === "sw2" ? "#064e3b" : "#0f172a") + '" stroke="' + (st.selectedSw === "sw2" ? "#38bdf8" : stp.root === "sw2" ? "#10b981" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw2" ? "3" : "2") + '" />' +
        '<text x="183" y="176" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">' + (stp.root === "sw2" ? "👑 " : "") + 'SW2 接入</text>' +
        '<text x="183" y="194" text-anchor="middle" fill="#93c5fd" font-size="9.6">' + st.sw2Pri + " · MAC " + MACS.sw2 + "</text></g>" +
        '<g class="trunk-sw-clickable" data-select-sw="sw3">' +
        '<rect x="510" y="154" width="134" height="52" rx="11" fill="' + (stp.root === "sw3" ? "#451a03" : "#0f172a") + '" stroke="' + (st.selectedSw === "sw3" ? "#38bdf8" : stp.root === "sw3" ? "#f59e0b" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw3" ? "3" : "2") + '" />' +
        '<text x="577" y="176" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">' + (stp.root === "sw3" ? "👑 " : "") + 'SW3 接入</text>' +
        '<text x="577" y="194" text-anchor="middle" fill="#93c5fd" font-size="9.6">' + st.sw3Pri + " · MAC " + MACS.sw3 + "</text></g>" +
        anim +
        '<rect x="148" y="216" width="464" height="24" rx="7" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="232" text-anchor="middle" fill="#bae6fd" font-size="10.2" font-weight="700">当前根桥: ' + stp.root.toUpperCase() + '（' + st[stp.root + "Pri"] + '.' + MACS[stp.root] + '）｜主线状态: ' + (st.link13Up ? "UP" : "DOWN 断开") + "</text>" +
        "</svg>"
      );
    }

    function buildSwCard(key, title) {
      var pri = st[key + "Pri"];
      var selected = st.selectedSw === key;
      return (
        '<div class="trunk-sw-card' + (selected ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">' + escapeHtml(title) + '</span>' +
        '<span class="trunk-port-badge ' + (pri === 0 ? "trunk" : "access") + '">MAC ' + MACS[key] + "</span></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">优先级</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (pri === 0 ? " active" : "") + '" data-sw="' + key + '" data-pri="0">0 (主)</button>' +
        '<button type="button" class="trunk-chip' + (pri === 4096 ? " active-blue" : "") + '" data-sw="' + key + '" data-pri="4096">4096 (备)</button>' +
        '<button type="button" class="trunk-chip' + (pri === 32768 ? " active-amber" : "") + '" data-sw="' + key + '" data-pri="32768">32768</button>' +
        "</div></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(buildCli(key)) + "</pre>" +
        "</div>"
      );
    }

    function render() {
      var stp = computeStp();
      var m1 = st.sw1Pri === 0 && st.sw2Pri === 4096;
      var ms = [
        { text: "任务 1：将核心 `SW1` 设为 `0`（主根桥），`SW2` 设为 `4096`（备份根桥）", done: m1 },
        { text: "任务 2：主线完好时点「发业务包」，确认 SW1 为根桥且底边阻塞为 `AP` 防环", done: m1 && st.verifiedNormal },
        { text: "任务 3：点「剪断 SW1↔SW3 主线」再发业务包，见证 AP 自动解锁绕行 `SW2` 自愈", done: m1 && st.verifiedFailover }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      var trace = '<div class="trunk-trace-strip"><span>🧭 逐跳追踪：</span>';
      if (st.lastSim && st.lastSim.hops.length) {
        var j;
        for (j = 0; j < st.lastSim.hops.length; j++) {
          if (j > 0) trace += '<span class="trunk-trace-arrow">→</span>';
          trace += '<span class="trunk-trace-hop ' + escapeHtml(st.lastSim.hops[j].cls || "") + '">' + escapeHtml(st.lastSim.hops[j].label) + "</span>";
        }
      } else {
        trace += '<span style="color:#94a3b8;">调好优先级后点击「发业务包：SW3 → 核心 SW1」，实时观察路径变化</span>';
      }
      trace += "</div>";
      var tone = st.lastSim ? st.lastSim.tone : "info";
      var msg = st.lastSim ? st.lastSim.reason : "👉 <strong>故障现场：</strong>当前全默认 32768，角落 <code>SW3 (MAC 0001)</code> 意外抢走了根桥！快帮核心 SW1 夺回宝座。";
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '<div class="viz-stage">' + buildSvg(stp) + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-sim="send">📡 发业务包：SW3 → 核心 SW1</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-sim="cut">' + (st.link13Up ? "✂️ 剪断 SW1↔SW3 主线" : "🔗 恢复 SW1↔SW3 主线") + "</button>" +
        '<button type="button" class="trunk-sim-btn warn" data-sim="hijack">🧪 一键复现老机篡位</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-sim="reset">↺ 还原初始故障</button>' +
        "</div>" +
        trace +
        '<div class="trunk-sw-grid grid-3">' +
        buildSwCard("sw1", "核心 SW1") +
        buildSwCard("sw2", "接入 SW2") +
        buildSwCard("sw3", "老接入 SW3") +
        "</div>" +
        '<div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + tone + '">' + msg + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>你已掌握 STP 抢根桥、AP 破环与断线自愈全流程！</div>' : "") +
        "</div></div>";

      var i;
      var nodes = containerEl.querySelectorAll("[data-select-sw]");
      for (i = 0; i < nodes.length; i++) {
        (function (node) {
          node.addEventListener("click", function () { st.selectedSw = node.getAttribute("data-select-sw"); render(); });
        })(nodes[i]);
      }
      var priBtns = containerEl.querySelectorAll("button[data-sw]");
      for (i = 0; i < priBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var swKey = btn.getAttribute("data-sw");
            st.selectedSw = swKey;
            st[swKey + "Pri"] = parseInt(btn.getAttribute("data-pri"), 10);
            st.lastSim = null;
            render();
          });
        })(priBtns[i]);
      }
      var simBtns = containerEl.querySelectorAll("button[data-sim]");
      for (i = 0; i < simBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-sim");
            if (k === "send") {
              st.lastSim = runSendPacket();
            } else if (k === "cut") {
              st.link13Up = !st.link13Up;
              st.lastSim = runSendPacket();
            } else if (k === "hijack") {
              st.sw1Pri = 32768; st.sw2Pri = 32768; st.sw3Pri = 32768; st.link13Up = true;
              st.lastSim = runSendPacket();
            } else if (k === "reset") {
              var fresh = createInit();
              st.sw1Pri = fresh.sw1Pri; st.sw2Pri = fresh.sw2Pri; st.sw3Pri = fresh.sw3Pri;
              st.link13Up = fresh.link13Up; st.selectedSw = "sw1";
              st.lastSim = null; st.verifiedNormal = false; st.verifiedFailover = false; st.reported = false;
            }
            render();
          });
        })(simBtns[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-4：Eth-Trunk 链路聚合（5 步真动画 + 可交互捆绑与拔纤容灾沙盘）
   * ======================================================================== */
  function mountVizEthTrunk(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 备线吃灰", banner: "并排插 2 根千兆线，STP 锁死第 2 根，带宽白白浪费一半！", explain: "<strong>痛点：</strong>明明花钱买了双倍光纤和光模块，STP 却为了防环堵死第 2 根，平时有效带宽永远卡在 <code>1Gbps</code>。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 逻辑捆绑", banner: "捆成 Eth-Trunk 1 → STP 当作 1 根 2Gbps 粗网线！", explain: "<strong>化零为整：</strong>把 <code>G0/0/1</code> 和 <code>G0/0/2</code> 加进 <code>Eth-Trunk 1</code> 后，STP 不再阻塞，两根线全部进入 <code>Selected</code> 满血工作！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 逐流分担", banner: "PC-A 流走 G0/0/1，PC-B 流走 G0/0/2 → 防乱序又翻倍！", explain: "<strong>哈希分担：</strong>不同电脑的流量分散走两根线，总吞吐 <code>2Gbps</code>；而同一条连接固定走同一根线，保证包不乱序（单流上限 1G）！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拔线不断", banner: "拔掉 G0/0/1 → 两条流毫秒级全汇入 G0/0/2，业务无感！", explain: "<strong>高可靠：</strong>哪怕一根光纤被意外碰掉，<code>Eth-Trunk 1</code> 依然 Up，所有流量毫秒级切换至存活成员口。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. LACP 监工", banner: "开启 mode lacp-static：互发 LACPDU 踢掉故障单通链路！", explain: "<strong>强烈推荐 LACP：</strong>比手工模式多一层质检员，自动核对两端身份、速率、双工与健康，坏线立刻踢出 <code>Unselected</code> 保护业务。" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(stepIdx) {
      var body = "";
      var note = "";
      var noteColor = "#bae6fd";
      if (stepIdx === 0) {
        body = '<rect x="28" y="242" width="704" height="36" rx="6" fill="#451a03" stroke="#f59e0b" /><text x="380" y="264" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">G0/0/1: Forwarding (1G) ｜ G0/0/2: 🔒 STP AP 阻塞 (0G) → 有效总带宽仅 1Gbps</text>';
        note = "没有聚合时，双倍花钱只能跑单倍带宽！";
        noteColor = "#fcd34d";
      } else if (stepIdx === 1) {
        body =
          '<g class="pkt-tag-pop">' +
          '<rect x="28" y="242" width="340" height="36" rx="6" fill="#064e3b" stroke="#10b981" /><text x="198" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.6" font-weight="700">G0/0/1 → Eth-Trunk 1 · Selected (1G)</text>' +
          '<rect x="392" y="242" width="340" height="36" rx="6" fill="#064e3b" stroke="#10b981" /><text x="562" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.6" font-weight="700">G0/0/2 → Eth-Trunk 1 · Selected (1G)</text>' +
          "</g>";
        note = "VLAN / Trunk 必须统一配在 interface Eth-Trunk 1 逻辑口上！";
        noteColor = "#6ee7b7";
      } else if (stepIdx === 2) {
        body =
          '<rect x="28" y="242" width="340" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" /><text x="198" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.5" font-weight="700">哈希流 #1 (PC-A) → 固定走 G0/0/1</text>' +
          '<rect x="392" y="242" width="340" height="36" rx="6" fill="#2e1065" stroke="#a78bfa" /><text x="562" y="264" text-anchor="middle" fill="#ede9fe" font-size="10.5" font-weight="700">哈希流 #2 (PC-B) → 固定走 G0/0/2</text>';
        note = "逐流分担防乱序：多用户并发总吞吐 2Gbps，单条 TCP 下载流上限 1Gbps！";
        noteColor = "#c4b5fd";
      } else if (stepIdx === 3) {
        body =
          '<rect x="28" y="242" width="340" height="36" rx="6" fill="#4c0519" stroke="#f43f5e" /><text x="198" y="264" text-anchor="middle" fill="#fecdd3" font-size="10.5" font-weight="700">G0/0/1: Down / Unselected (已摘除)</text>' +
          '<rect x="392" y="242" width="340" height="36" rx="6" fill="#064e3b" stroke="#10b981" /><text x="562" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.5" font-weight="700">G0/0/2: Selected (全量接管 PC-A + PC-B)</text>';
        note = "拔掉一根光纤时 Eth-Trunk 1 保持 Up，业务零中断！";
        noteColor = "#6ee7b7";
      } else {
        body =
          '<g class="pkt-drop-shake">' +
          '<rect x="28" y="242" width="704" height="36" rx="6" fill="#451a03" stroke="#f59e0b" /><text x="380" y="264" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">LACPDU 质检：检出 G0/0/2 单向故障 → 立刻踢为 Unselected，避免手工模式静默丢一半包！</text>' +
          "</g>";
        note = "工程首选 mode lacp-static；手工模式无报文探测，插错口会静默丢包！";
        noteColor = "#fcd34d";
      }
      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 链路聚合表 X 光透视（display eth-trunk 1）</text>' +
        body +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11.1" font-weight="700">' + escapeHtml(note) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var bundled = current >= 1;
      var line1Down = current === 3;
      var lacpFault = current === 4;
      var anim = "";
      var overlay = "";

      if (current === 0) {
        anim = buildAnimatedPacket("M 176 112 L 584 112", "2.3s", "0s", "仅跑 1G", "#0284c7", "#38bdf8", "#fff");
        overlay = '<rect x="316" y="138" width="128" height="22" rx="9" fill="#78350f" stroke="#f59e0b" /><text x="380" y="153" text-anchor="middle" fill="#fef3c7" font-size="10" font-weight="700">🔒 STP 阻塞吃灰</text>';
      } else if (current === 1) {
        anim =
          buildAnimatedPacket("M 176 112 L 584 112", "2.2s", "0s", "2G 双通", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 176 150 L 584 150", "2.2s", "0.5s", "2G 双通", "#059669", "#6ee7b7", "#fff");
      } else if (current === 2) {
        anim =
          buildAnimatedPacket("M 80 112 L 584 112 L 680 130", "2.5s", "0s", "PC-A 流", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 80 150 L 584 150 L 680 130", "2.5s", "0.6s", "PC-B 流", "#6d28d9", "#a78bfa", "#fff");
      } else if (line1Down) {
        anim =
          buildAnimatedPacket("M 80 112 L 176 150 L 584 150 L 680 130", "2.4s", "0s", "PC-A 切走", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 80 150 L 584 150 L 680 130", "2.4s", "0.8s", "PC-B 稳跑", "#6d28d9", "#a78bfa", "#fff");
        overlay = '<g class="pkt-node-pulse"><text x="380" y="118" text-anchor="middle" fill="#f43f5e" font-size="18" font-weight="900">✕ 断纤</text></g>';
      } else if (lacpFault) {
        anim =
          buildAnimatedPacket("M 176 112 L 584 112", "2.1s", "0s", "LACPDU ✓", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 584 150 L 380 150", "1.9s", "0.3s", "单通 ✕", "#b45309", "#fbbf24", "#fff");
        overlay = '<g class="pkt-drop-shake"><rect x="308" y="138" width="144" height="22" rx="9" fill="#451a03" stroke="#f59e0b" /><text x="380" y="153" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="700">自动踢出 Unselected!</text></g>';
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="Eth-Trunk链路聚合动态动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.6" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="20" y="96" width="60" height="30" rx="7" fill="#0c4a6e" stroke="#38bdf8" /><text x="50" y="115" text-anchor="middle" fill="#fff" font-size="9.8" font-weight="700">PC-A</text>' +
        '<rect x="20" y="134" width="60" height="30" rx="7" fill="#2e1065" stroke="#a78bfa" /><text x="50" y="153" text-anchor="middle" fill="#fff" font-size="9.8" font-weight="700">PC-B</text>' +
        '<line x1="80" y1="112" x2="112" y2="112" stroke="#38bdf8" stroke-width="2.5" />' +
        '<line x1="80" y1="150" x2="112" y2="150" stroke="#a78bfa" stroke-width="2.5" />' +
        '<rect x="680" y="106" width="60" height="50" rx="7" fill="#1e293b" stroke="#10b981" /><text x="710" y="135" text-anchor="middle" fill="#fff" font-size="9.8" font-weight="700">服务器</text>' +
        '<line x1="648" y1="130" x2="680" y2="130" stroke="#10b981" stroke-width="2.5" />' +
        (bundled ? '<rect x="236" y="76" width="288" height="108" rx="16" fill="rgba(16,185,129,0.11)" stroke="#10b981" stroke-dasharray="6 4" stroke-width="1.8" /><text x="380" y="91" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="700">逻辑口: Eth-Trunk 1 (2Gbps)</text>' : "") +
        '<line x1="214" y1="112" x2="546" y2="112" stroke="' + (line1Down ? "#475569" : "#38bdf8") + '" stroke-width="5" ' + (line1Down ? 'stroke-dasharray="7 6"' : 'class="pkt-link-march"') + " />" +
        '<line x1="214" y1="150" x2="546" y2="150" stroke="' + (!bundled || lacpFault ? "#f59e0b" : "#10b981") + '" stroke-width="5" ' + (!bundled || lacpFault ? 'stroke-dasharray="7 5"' : 'class="pkt-link-march"') + " />" +
        '<rect x="112" y="84" width="102" height="92" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="163" y="124" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW1</text>' +
        '<text x="163" y="145" text-anchor="middle" fill="#93c5fd" font-size="9.5">' + (bundled ? "Eth-Trunk 1" : "独立物理口") + "</text>" +
        '<rect x="546" y="84" width="102" height="92" rx="11" fill="#0f172a" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="597" y="124" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW2</text>' +
        '<text x="597" y="145" text-anchor="middle" fill="#6ee7b7" font-size="9.5">' + (bundled ? "Eth-Trunk 1" : "独立物理口") + "</text>" +
        overlay +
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

  function mountLabEthTrunk(containerEl, onDone) {
    function createInit() {
      return {
        sw1: { mode: "manual", g2Speed: "100M", vlanWhere: "phys" },
        sw2: { mode: "lacp", g2Speed: "1G", vlanWhere: "trunk-if" },
        line1Up: true,
        oneWayFault: false
      };
    }
    var init = createInit();
    var st = {
      sw1: init.sw1,
      sw2: init.sw2,
      line1Up: init.line1Up,
      oneWayFault: init.oneWayFault,
      selectedSw: "sw1",
      lastSim: null,
      passed2G: false,
      passedFailover: false,
      runId: 0,
      reported: false
    };

    function evalTrunk() {
      var modeMatch = st.sw1.mode === st.sw2.mode;
      var isLacp = st.sw1.mode === "lacp" && st.sw2.mode === "lacp";
      var speedOk = st.sw1.g2Speed === "1G" && st.sw2.g2Speed === "1G";
      var vlanOk = st.sw1.vlanWhere === "trunk-if" && st.sw2.vlanWhere === "trunk-if";
      var g1 = !st.line1Up ? "Down" : modeMatch ? "Selected" : "Unselected";
      var g2 = !modeMatch ? "Unselected" : !speedOk ? "Unselected" : (st.oneWayFault && isLacp) ? "Unselected" : "Selected";
      var bw = (g1 === "Selected" ? 1 : 0) + (g2 === "Selected" ? 1 : 0);
      return { modeMatch: modeMatch, isLacp: isLacp, speedOk: speedOk, vlanOk: vlanOk, g1: g1, g2: g2, bw: bw };
    }

    function runTest() {
      var ev = evalTrunk();
      st.runId += 1;
      if (!ev.modeMatch) {
        return {
          ev: ev, tone: "err", pathType: "mode-err",
          hops: [{ label: "SW1(" + st.sw1.mode + ") ≠ SW2(" + st.sw2.mode + ")", cls: "err" }, { label: "协商失败丢包", cls: "err" }],
          reason: "❌ <strong>两端聚合模式不一致！</strong>一端在发 LACPDU 等回复，另一端却没开 LACP，链路无法正常协商！请把两端都统一设为 <strong>LACP 静态模式</strong>。"
        };
      }
      if (!ev.speedOk) {
        return {
          ev: ev, tone: "err", pathType: "speed-err",
          hops: [{ label: "G0/0/1: 1G Selected", cls: "tag10" }, { label: "G0/0/2: 速率不一致踢出", cls: "err" }],
          reason: "❌ <strong>成员口速率不一致！</strong><code>G0/0/2</code> 有端配成了 <code>100M</code>，违反成员口“四一致”铁律，无法并入 <code>Eth-Trunk 1</code>！请把两端 <code>G0/0/2</code> 都改成 <strong>1G</strong>。"
        };
      }
      if (!ev.vlanOk) {
        return {
          ev: ev, tone: "warn", pathType: "vlan-err",
          hops: [{ label: "物理口已入组", cls: "tag10" }, { label: "VLAN 错配在物理口 → 异常", cls: "warn" }],
          reason: "⚠️ <strong>VLAN 放行位置不对！</strong>物理口加入 Eth-Trunk 后不能各自单独配 VLAN/Trunk，请统一改到 <strong>Eth-Trunk 1 逻辑口</strong> 上！"
        };
      }
      if (!st.line1Up && st.oneWayFault) {
        return {
          ev: ev, tone: "err", pathType: "blackout",
          hops: [{ label: "G0/0/1 断纤 ✕", cls: "err" }, { label: "G0/0/2 单通故障 ✕", cls: "err" }, { label: "有效带宽 0Gbps (全断)", cls: "err" }],
          reason: "💥 <strong>双线全挂（0Gbps 中断）！</strong><code>G0/0/1</code> 已拔纤，<code>G0/0/2</code> 又存在单向故障！请先插回 <code>G0/0/1</code> 或点击「🔧 修复 G0/0/2 单通光纤」！"
        };
      }
      if (st.oneWayFault && !ev.isLacp) {
        return {
          ev: ev, tone: "warn", pathType: "silent-drop",
          hops: [{ label: "手工模式无 LACPDU", cls: "warn" }, { label: "G0/0/2 单通静默丢包 50%", cls: "err" }],
          reason: "🚨 <strong>典型生产惨案：手工模式静默丢包！</strong>G0/0/2 出现单向光纤故障，但手工模式没有监工发现不了，PC-B 的流量被源源不断往黑洞里送！快把两端切回 <strong>LACP 静态模式</strong>！"
        };
      }
      if (st.oneWayFault && ev.isLacp) {
        return {
          ev: ev, tone: "ok", pathType: "lacp-kick-g2",
          hops: [{ label: "LACPDU 探测到 G0/0/2 单通", cls: "tag10" }, { label: "G0/0/2 踢为 Unselected", cls: "warn" }, { label: "G0/0/1 接管双流 (1G · 0%丢包)", cls: "ok" }],
          reason: "✅ <strong>LACP 救命成功！</strong>切回 <code>lacp-static</code> 后，LACPDU 立刻发现 <code>G0/0/2</code> 单通故障并将其踢为 <code>Unselected</code>，两条业务流全部切到 <code>G0/0/1</code>（有效带宽 1Gbps，0% 丢包）！点击「🔧 修复 G0/0/2 单通光纤」可恢复 2Gbps。"
        };
      }
      if (!st.line1Up) {
        if (ev.isLacp) {
          st.passedFailover = true;
          return {
            ev: ev, tone: "ok", pathType: "ok-failover",
            hops: [{ label: "G0/0/1 断纤 ✕", cls: "err" }, { label: "G0/0/2 全量接管 (1G)", cls: "ok" }, { label: "业务 0 中断 ✓", cls: "ok" }],
            reason: "🎉 <strong>拔纤容灾验证成功！</strong><code>G0/0/1</code> 断开后，<code>G0/0/2</code> 毫秒级接管全部两条流，业务不断网！"
          };
        }
        return {
          ev: ev, tone: "warn", pathType: "manual-failover",
          hops: [{ label: "G0/0/1 物理断纤 ✕", cls: "err" }, { label: "手工模式由 G0/0/2 接管 (1G)", cls: "warn" }],
          reason: "⚠️ 物理断纤时手工模式确实能由 <code>G0/0/2</code> 接管（1Gbps），但没有 LACPDU 保护无法防单向故障！请把两端升级为 <strong>mode lacp-static</strong>！"
        };
      }
      if (ev.isLacp) {
        st.passed2G = true;
        return {
          ev: ev, tone: "ok", pathType: "ok-2g",
          hops: [{ label: "PC-A → G0/0/1 (1G)", cls: "tag10" }, { label: "PC-B → G0/0/2 (1G)", cls: "tag20" }, { label: "总吞吐 2Gbps ✓", cls: "ok" }],
          reason: "🎉 <strong>双流压测满速 2Gbps！</strong>两口全部 <code>Selected</code>，LACPDU 实时监护中！" + (!st.passedFailover ? "（下一步：点「拔掉 G0/0/1 光纤」再测一次容灾！）" : "")
        };
      }
      return {
        ev: ev, tone: "warn", pathType: "ok-2g",
        hops: [{ label: "当前为手工模式", cls: "warn" }, { label: "无 LACP 故障探测", cls: "warn" }],
        reason: "⚠️ 当前虽能跑通 2G，但任务要求升级为更安全的 <strong>mode lacp-static</strong>（LACP 静态模式）以防止单向故障！"
      };
    }

    function buildCli(name, cfg) {
      var lines = [
        "[" + name + "] interface Eth-Trunk 1",
        "[" + name + "-Eth-Trunk1] mode " + (cfg.mode === "lacp" ? "lacp-static" : "manual load-balance"),
        "[" + name + "-Eth-Trunk1] trunkport G0/0/1 to 0/0/2",
        "# G0/0/2 速率: " + cfg.g2Speed
      ];
      if (cfg.vlanWhere === "trunk-if") {
        lines.push("[" + name + "-Eth-Trunk1] port link-type trunk");
        lines.push("[" + name + "-Eth-Trunk1] port trunk allow-pass vlan 10 20");
      } else {
        lines.push("# ⚠️ VLAN 错配在物理口下!");
      }
      return lines.join("\n");
    }

    function buildSvg(ev) {
      var bannerBg = ev.bw === 2 && ev.isLacp && ev.vlanOk ? "#064e3b" : "#78350f";
      var banner = ev.bw === 2 && ev.isLacp && ev.vlanOk
        ? "✅ Eth-Trunk 1 协商成功：双口 Selected · 有效带宽 2Gbps"
        : ev.modeMatch && ev.speedOk && ev.vlanOk && !st.line1Up && ev.g2 === "Selected" && !st.oneWayFault
          ? "🔄 G0/0/1 断纤！G0/0/2 毫秒级全量接管 · 业务不断网"
          : "⚠️ 聚合存在故障（当前有效带宽: " + ev.bw + "Gbps），请对照两端配置修复！";
      var anim = "";
      if (st.lastSim) {
        if (st.lastSim.pathType === "ok-2g") {
          anim =
            buildAnimatedPacket("M 176 106 L 584 106", "2.2s", "0s", "PC-A 1G", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 176 156 L 584 156", "2.2s", "0.5s", "PC-B 1G", "#6d28d9", "#a78bfa", "#fff");
        } else if (st.lastSim.pathType === "ok-failover") {
          anim =
            buildAnimatedPacket("M 176 156 L 584 156", "2.2s", "0s", "接管 PC-A+B", "#059669", "#6ee7b7", "#fff");
        } else if (st.lastSim.pathType === "manual-failover") {
          anim =
            buildAnimatedPacket("M 176 156 L 584 156", "2.2s", "0s", "手工接管 1G", "#b45309", "#fbbf24", "#fff");
        } else if (st.lastSim.pathType === "lacp-kick-g2") {
          anim =
            buildAnimatedPacket("M 176 106 L 584 106", "2.2s", "0s", "LACP接管 G1 ✓", "#059669", "#6ee7b7", "#fff");
        } else if (st.lastSim.pathType === "blackout") {
          anim = buildAnimatedPacket("M 176 130 L 300 130 L 300 196", "1.9s", "0s", "全网中断 ✕", "#be123c", "#fb7185", "#fff");
        } else if (st.lastSim.pathType === "silent-drop") {
          anim =
            buildAnimatedPacket("M 176 106 L 584 106", "2.2s", "0s", "PC-A ✓", "#0284c7", "#38bdf8", "#fff") +
            buildAnimatedPacket("M 176 156 L 390 156 L 390 198", "1.9s", "0.4s", "静默丢包 ✕", "#be123c", "#fb7185", "#fff");
        } else {
          anim = buildAnimatedPacket("M 176 130 L 300 130 L 300 196", "1.9s", "0s", "协商异常 ✕", "#be123c", "#fb7185", "#fff");
        }
      }
      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 250" role="img" aria-label="Eth-Trunk可交互排错与容灾沙盘">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(banner) + "</text>" +
        '<rect x="206" y="68" width="348" height="122" rx="16" fill="rgba(16,185,129,0.09)" stroke="' + (ev.modeMatch && ev.isLacp ? "#10b981" : "#f59e0b") + '" stroke-dasharray="6 4" stroke-width="1.8" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#a7f3d0" font-size="10.2" font-weight="700">Eth-Trunk 1 · 有效带宽 ' + ev.bw + 'Gbps</text>' +
        '<line x1="176" y1="106" x2="584" y2="106" stroke="' + (ev.g1 === "Selected" ? "#38bdf8" : "#475569") + '" stroke-width="5" ' + (ev.g1 === "Selected" ? 'class="pkt-link-march"' : 'stroke-dasharray="7 6"') + " />" +
        '<line x1="176" y1="156" x2="584" y2="156" stroke="' + (ev.g2 === "Selected" ? "#10b981" : "#f59e0b") + '" stroke-width="5" ' + (ev.g2 === "Selected" ? 'class="pkt-link-march"' : 'stroke-dasharray="7 5"') + " />" +
        (!st.line1Up ? '<text x="380" y="112" text-anchor="middle" fill="#f43f5e" font-size="16" font-weight="900">✕ 断纤</text>' : '<text x="380" y="99" text-anchor="middle" fill="#bae6fd" font-size="9.5" font-weight="700">G0/0/1 (1G) · ' + ev.g1 + "</text>") +
        '<text x="380" y="174" text-anchor="middle" fill="' + (ev.g2 === "Selected" ? "#a7f3d0" : "#fde68a") + '" font-size="9.5" font-weight="700">G0/0/2 (' + st.sw1.g2Speed + "/" + st.sw2.g2Speed + ") · " + ev.g2 + (st.oneWayFault ? " ⚠️单通" : "") + "</text>" +
        '<g class="trunk-sw-clickable" data-select-sw="sw1">' +
        '<rect x="64" y="80" width="112" height="98" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw1" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw1" ? "3" : "2") + '" />' +
        '<text x="120" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW1</text>' +
        '<text x="120" y="136" text-anchor="middle" fill="#93c5fd" font-size="9.5">' + st.sw1.mode.toUpperCase() + "</text>" +
        '<text x="120" y="152" text-anchor="middle" fill="#cbd5e1" font-size="9.2">G2:' + st.sw1.g2Speed + "</text></g>" +
        '<g class="trunk-sw-clickable" data-select-sw="sw2">' +
        '<rect x="584" y="80" width="112" height="98" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw2" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw2" ? "3" : "2") + '" />' +
        '<text x="640" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW2</text>' +
        '<text x="640" y="136" text-anchor="middle" fill="#6ee7b7" font-size="9.5">' + st.sw2.mode.toUpperCase() + "</text>" +
        '<text x="640" y="152" text-anchor="middle" fill="#cbd5e1" font-size="9.2">G2:' + st.sw2.g2Speed + "</text></g>" +
        anim +
        '<rect x="148" y="206" width="464" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="225" text-anchor="middle" fill="#bae6fd" font-size="10.4" font-weight="700">模式一致性: ' + (ev.modeMatch ? "✅" : "❌") + ' ｜ 速率一致: ' + (ev.speedOk ? "✅" : "❌") + ' ｜ VLAN位置: ' + (ev.vlanOk ? "✅ 逻辑口" : "❌ 物理口") + "</text>" +
        "</svg>"
      );
    }

    function buildSwCard(key, title) {
      var cfg = st[key];
      var selected = st.selectedSw === key;
      return (
        '<div class="trunk-sw-card' + (selected ? " selected" : "") + '">' +
        '<div class="trunk-sw-head"><span class="trunk-sw-title">' + escapeHtml(title) + '</span>' +
        '<span class="trunk-port-badge ' + (cfg.mode === "lacp" ? "trunk" : "access") + '">' + cfg.mode.toUpperCase() + "</span></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">聚合模式</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (cfg.mode === "manual" ? " active-amber" : "") + '" data-sw="' + key + '" data-act="mode" data-val="manual">手工 manual</button>' +
        '<button type="button" class="trunk-chip' + (cfg.mode === "lacp" ? " active" : "") + '" data-sw="' + key + '" data-act="mode" data-val="lacp">LACP 静态</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">G0/0/2 速</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (cfg.g2Speed === "100M" ? " active-amber" : "") + '" data-sw="' + key + '" data-act="speed" data-val="100M">100M</button>' +
        '<button type="button" class="trunk-chip' + (cfg.g2Speed === "1G" ? " active-blue" : "") + '" data-sw="' + key + '" data-act="speed" data-val="1G">1G</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">VLAN位置</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (cfg.vlanWhere === "phys" ? " active-amber" : "") + '" data-sw="' + key + '" data-act="vlanWhere" data-val="phys">物理口</button>' +
        '<button type="button" class="trunk-chip' + (cfg.vlanWhere === "trunk-if" ? " active" : "") + '" data-sw="' + key + '" data-act="vlanWhere" data-val="trunk-if">Eth-Trunk 1</button>' +
        "</div></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(buildCli(key.toUpperCase(), cfg)) + "</pre>" +
        "</div>"
      );
    }

    function render() {
      var ev = evalTrunk();
      var m1 = ev.isLacp && ev.speedOk && ev.vlanOk;
      var ms = [
        { text: "任务 1：两端统一设为 `lacp-static`、`G0/0/2` 速率一致 `1G`、VLAN 配在 `Eth-Trunk 1`", done: m1 },
        { text: "任务 2：双线完好时点「双流压测」，验证两口全部 `Selected` 跑满 `2Gbps`", done: m1 && st.passed2G },
        { text: "任务 3：点「拔掉 G0/0/1 光纤」再点「双流压测」，验证 `G0/0/2` 毫秒接管不断网", done: m1 && st.passedFailover }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      var trace = '<div class="trunk-trace-strip"><span>🧭 逐跳追踪：</span>';
      if (st.lastSim && st.lastSim.hops.length) {
        var j;
        for (j = 0; j < st.lastSim.hops.length; j++) {
          if (j > 0) trace += '<span class="trunk-trace-arrow">→</span>';
          trace += '<span class="trunk-trace-hop ' + escapeHtml(st.lastSim.hops[j].cls || "") + '">' + escapeHtml(st.lastSim.hops[j].label) + "</span>";
        }
      } else {
        trace += '<span style="color:#94a3b8;">修好两端配置后点击「双流压测」，验证 2Gbps 负载分担与拔纤容灾</span>';
      }
      trace += "</div>";
      var tone = st.lastSim ? st.lastSim.tone : "info";
      var msg = st.lastSim ? st.lastSim.reason : "👉 <strong>故障现场：</strong>当前两端模式冲突、<code>G0/0/2</code> 速率错配成 100M、VLAN 也配错了位置！请逐项修复后压测。";
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '<div class="viz-stage">' + buildSvg(ev) + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-sim="test">📡 双流压测（PC-A + PC-B）</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-sim="pull">' + (st.line1Up ? "✂️ 拔掉 G0/0/1 光纤" : "🔗 插回 G0/0/1 光纤") + "</button>" +
        '<button type="button" class="trunk-sim-btn warn" data-sim="oneway">' + (st.oneWayFault ? "🔧 修复 G0/0/2 单通光纤" : "🧪 体验手工模式单通坑") + "</button>" +
        '<button type="button" class="trunk-sim-btn ghost" data-sim="reset">↺ 还原初始故障</button>' +
        "</div>" +
        trace +
        '<div class="trunk-sw-grid">' +
        buildSwCard("sw1", "🔀 核心交换机 SW1") +
        buildSwCard("sw2", "🔀 核心交换机 SW2") +
        "</div>" +
        '<div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + tone + '">' + msg + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>HCIA 第 2 章以太交换全部 4 节微课 V2.0 互动沙盘圆满毕业！</div>' : "") +
        "</div></div>";

      var i;
      var nodes = containerEl.querySelectorAll("[data-select-sw]");
      for (i = 0; i < nodes.length; i++) {
        (function (node) {
          node.addEventListener("click", function () { st.selectedSw = node.getAttribute("data-select-sw"); render(); });
        })(nodes[i]);
      }
      var btns = containerEl.querySelectorAll("button[data-sw]");
      for (i = 0; i < btns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var swKey = btn.getAttribute("data-sw");
            var act = btn.getAttribute("data-act");
            var val = btn.getAttribute("data-val");
            st.selectedSw = swKey;
            if (act === "mode") st[swKey].mode = val;
            if (act === "speed") st[swKey].g2Speed = val;
            if (act === "vlanWhere") st[swKey].vlanWhere = val;
            st.lastSim = null;
            render();
          });
        })(btns[i]);
      }
      var simBtns = containerEl.querySelectorAll("button[data-sim]");
      for (i = 0; i < simBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var k = btn.getAttribute("data-sim");
            if (k === "test") {
              st.lastSim = runTest();
            } else if (k === "pull") {
              st.line1Up = !st.line1Up;
              st.lastSim = runTest();
            } else if (k === "oneway") {
              if (st.oneWayFault) {
                st.oneWayFault = false;
              } else {
                st.sw1 = { mode: "manual", g2Speed: "1G", vlanWhere: "trunk-if" };
                st.sw2 = { mode: "manual", g2Speed: "1G", vlanWhere: "trunk-if" };
                st.line1Up = true;
                st.oneWayFault = true;
              }
              st.lastSim = runTest();
            } else if (k === "reset") {
              var fresh = createInit();
              st.sw1 = fresh.sw1; st.sw2 = fresh.sw2;
              st.line1Up = fresh.line1Up; st.oneWayFault = fresh.oneWayFault;
              st.selectedSw = "sw1"; st.lastSim = null;
              st.passed2G = false; st.passedFailover = false; st.reported = false;
            }
            render();
          });
        })(simBtns[i]);
      }
    }
    render();
  }

  regViz("viz-hcia-2-1-vlan-access", mountVizVlanAccess);
  regLab("lab-hcia-2-1-vlan-access", mountLabVlanAccess);
  regViz("viz-hcia-2-2-trunk-8021q", mountVizTrunk8021q);
  regLab("lab-hcia-2-2-trunk-8021q", mountLabTrunk8021q);
  regViz("viz-hcia-2-3-stp", mountVizStp);
  regLab("lab-hcia-2-3-stp", mountLabStp);
  regViz("viz-hcia-2-4-eth-trunk", mountVizEthTrunk);
  regLab("lab-hcia-2-4-eth-trunk", mountLabEthTrunk);
})();
