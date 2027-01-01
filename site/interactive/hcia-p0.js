/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 1 章细粒度微课互动组件（1-1 ~ 1-4 · V2.0 升级版）
 * 严格使用纯 ES5 语法（var + function），零定时器，兼容 390px 移动端与 prefers-reduced-motion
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

  function buildPacketChip(text, bg, stroke, textColor) {
    var w = Math.max(54, text.length * 8.6 + 18);
    var x0 = -Math.round(w / 2);
    return (
      '<rect x="' + x0 + '" y="-11" width="' + w + '" height="22" rx="11" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.6" />' +
      '<text x="0" y="3.5" text-anchor="middle" fill="' + (textColor || "#f8fafc") + '" font-size="10" font-weight="700">' + escapeHtml(text) + "</text>"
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

  function renderTraceStrip(hops) {
    var i, parts = [];
    for (i = 0; i < hops.length; i++) {
      if (i > 0) parts.push('<span class="trunk-trace-arrow">→</span>');
      parts.push('<span class="trunk-trace-hop ' + (hops[i].cls || "") + '">' + escapeHtml(hops[i].text) + "</span>");
    }
    return '<div class="trunk-trace-strip">' + parts.join("") + "</div>";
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
   * 1-1：以太网帧、MAC 与交换机自学习（viz-hcia-mac-switch & lab-hcia-mac-switch）
   * ======================================================================== */
  function mountVizHciaMacSwitch(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 刚开机空表", rows: [], banner: "SW1 刚通电，脑子里的 MAC 地址表一片空白", frame: "等待 A 发出第 1 个数据帧...", action: "空表待学习", explain: "<strong>白纸一张：</strong>交换机 SW1 的 1/2/3 号口分别插着 A、B、C 三台电脑，刚通电时它的脑子（MAC 地址表）里一条记录都没有。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 记A + 泛洪", rows: ["MAC-A  →  1 号口 (300s)"], banner: "A → B：记下源 MAC-A 在 1 口，不认识 B → 泛洪给 2、3 口！", frame: "源: MAC-A | 目的: MAC-B", action: "记 A→1口 · 泛洪 2/3 口", explain: "<strong>第 1 帧（A 发给 B）：</strong>SW1 先瞄一眼源 MAC 把 <code>MAC-A → 1号口</code> 记下来；再查目的 <code>MAC-B</code> 发现表里没有 → <strong>泛洪</strong>给 2 号和 3 号口（绝不退回 1 口！）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. B回包记B", rows: ["MAC-A  →  1 号口 (298s)", "MAC-B  →  2 号口 (300s)"], banner: "B → A：记下 B 在 2 口，查到 A 在 1 口 → 精准单播！", frame: "源: MAC-B | 目的: MAC-A", action: "记 B→2口 · 单播 1 口", explain: "<strong>第 2 帧（B 回信给 A）：</strong>SW1 顺手记下 <code>MAC-B → 2号口</code>，再一查目的 <code>MAC-A</code> 就在 1 号口 → <strong>精准单播送达</strong>，3 号口的 C 完全不被打扰！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 静默单播", rows: ["MAC-A  →  1 号口 (300s)", "MAC-B  →  2 号口 (300s)"], banner: "A ↔ B 今后悄悄点对点传，300s 无活动自动老化", frame: "源: MAC-A | 目的: MAC-B", action: "双向精准单播 · 3口安静", explain: "<strong>越用越聪明：</strong>之后 A 和 B 再聊多少 GB 文件，都只走 1 号↔2 号通道，3 号口安安静静！每一条记录都有 300 秒老化倒计时防止搬工位发错。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 广域网 PPP", rows: ["点对点专线唯一对手", "无需 48 位 MAC 地址!"], banner: "广域网 PPP 专线：LCP 建链 → CHAP/PAP 认证 → NCP 协商 IP", frame: "PPP 帧 (无 MAC 字段)", action: "LCP → CHAP → NCP", explain: "<strong>对比广域网 PPP 专线：</strong>两台路由器一对一直连时不用找 MAC，直接走轻量的 <strong>PPP 三步</strong>（LCP → <code>CHAP</code> 加密认证比 <code>PAP</code> 明文更安全 → NCP/IPCP 协商 IP）！" }
    ];
    var current = 0;
    var replayKey = 0;

    function render() {
      var s = steps[current];
      var i, rowsSvg = "";
      if (s.rows.length) {
        for (i = 0; i < s.rows.length; i++) {
          rowsSvg += '<text x="466" y="' + (134 + i * 24) + '" fill="#a7f3d0" font-size="11.5" font-weight="700">' + escapeHtml(s.rows[i]) + "</text>";
        }
      } else {
        rowsSvg = '<text x="466" y="142" fill="#94a3b8" font-size="11.5">（当前为空表）</text>';
      }

      var anim = "";
      if (current === 1) {
        anim =
          buildAnimatedPacket("M 150 76 L 265 118", "1.6s", "0s", "A→B", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 265 128 L 150 128", "1.6s", "0.7s", "泛洪→B", "#d97706", "#fde047", "#fff") +
          buildAnimatedPacket("M 265 138 L 150 180", "1.6s", "0.7s", "泛洪→C", "#d97706", "#fde047", "#fff");
      } else if (current === 2) {
        anim =
          buildAnimatedPacket("M 150 128 L 265 128", "1.6s", "0s", "B→A", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 265 118 L 150 76", "1.6s", "0.8s", "单播→A", "#059669", "#6ee7b7", "#fff");
      } else if (current === 3) {
        anim =
          buildAnimatedPacket("M 150 76 L 265 118 L 150 128", "2.0s", "0s", "A↔B 单播", "#0284c7", "#7dd3fc", "#fff");
      } else if (current === 4) {
        anim =
          buildAnimatedPacket("M 150 128 L 265 128", "1.8s", "0s", "LCP", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 265 128 L 150 128", "1.8s", "0.6s", "CHAP", "#7c3aed", "#c4b5fd", "#fff") +
          buildAnimatedPacket("M 150 128 L 265 128", "1.8s", "1.2s", "NCP(IP)", "#059669", "#6ee7b7", "#fff");
      }

      var topoSvg = current === 4
        ? (
          '<line x1="150" y1="128" x2="265" y2="128" stroke="#10b981" stroke-width="4" class="pkt-link-march" />' +
          '<rect x="24" y="96" width="126" height="64" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="87" y="124" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌐 R1 (总部)</text>' +
          '<text x="87" y="144" text-anchor="middle" fill="#93c5fd" font-size="9.8">Serial 1/0/0</text>' +
          '<rect x="265" y="96" width="142" height="64" rx="11" fill="#0f172a" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="336" y="124" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌐 R2 (分部)</text>' +
          '<text x="336" y="144" text-anchor="middle" fill="#6ee7b7" font-size="9.8">PPP 串口专线</text>'
        )
        : (
          '<line x1="150" y1="76" x2="265" y2="118" stroke="' + (current >= 1 && current <= 3 ? "#38bdf8" : "#475569") + '" stroke-width="3.2" class="' + (current >= 1 && current <= 3 ? "pkt-link-march" : "") + '" />' +
          '<line x1="150" y1="128" x2="265" y2="128" stroke="' + (current >= 1 ? "#10b981" : "#475569") + '" stroke-width="3.2" class="' + (current >= 1 ? "pkt-link-march" : "") + '" />' +
          '<line x1="150" y1="180" x2="265" y2="138" stroke="' + (current === 1 ? "#f59e0b" : "#475569") + '" stroke-width="3" class="' + (current === 1 ? "pkt-link-march" : "") + '" />' +
          '<rect x="24" y="56" width="126" height="40" rx="8" fill="#1e293b" stroke="#38bdf8" /><text x="87" y="80" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">💻 A (MAC-A)</text>' +
          '<rect x="24" y="108" width="126" height="40" rx="8" fill="#1e293b" stroke="#10b981" /><text x="87" y="132" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">💻 B (MAC-B)</text>' +
          '<rect x="24" y="160" width="126" height="40" rx="8" fill="#1e293b" stroke="' + (current === 1 ? "#f59e0b" : "#64748b") + '" /><text x="87" y="184" text-anchor="middle" fill="#cbd5e1" font-size="11.2" font-weight="700">💻 C (MAC-C)</text>' +
          '<rect x="265" y="84" width="142" height="88" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="336" y="118" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW1</text>' +
          '<text x="336" y="142" text-anchor="middle" fill="#93c5fd" font-size="10.2">1口:A | 2口:B | 3口:C</text>'
        );

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="交换机自学习MAC地址表动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        topoSvg +
        '<rect x="444" y="76" width="294" height="104" rx="12" fill="#020617" stroke="#10b981" stroke-width="1.8" />' +
        '<text x="466" y="104" fill="#fde68a" font-size="12" font-weight="700">' + (current === 4 ? "🔗 PPP 专线三步状态" : "📒 SW1 的 MAC 地址表") + "</text>" +
        rowsSvg +
        anim +
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 交换机转发 X 光（先看源 MAC 学习，再看目的 MAC 转发）</text>' +
        '<rect x="28" y="242" width="340" height="38" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="198" y="265" text-anchor="middle" fill="#e0f2fe" font-size="11.2" font-weight="700">当前帧：' + escapeHtml(s.frame) + "</text>" +
        '<rect x="380" y="242" width="352" height="38" rx="6" fill="#064e3b" stroke="#10b981" />' +
        '<text x="556" y="265" text-anchor="middle" fill="#d1fae5" font-size="11.2" font-weight="700">动作：' + escapeHtml(s.action) + "</text>" +
        '<text x="380" y="300" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">铁律：永远不把帧退回它进来的那个口；广播帧 FF-FF-FF-FF-FF-FF 除进门口外全员泛洪！</text>' +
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

  function mountLabHciaMacSwitch(containerEl, onDone) {
    function initCfg() {
      return { r1Learn: "B->1", r1Act: "drop", r2Act: "flood", r3Act: "drop" };
    }
    var cfg = initCfg();
    var verified = { r1: false, r2: false, r3: false };
    var ran = false;
    var replayKey = 0;
    var feedback = "👉 你现在就是一台刚开机的 SW1！先改对 3 个回合的动作，再点「🚀 执行全部 3 回合转发演练」！";
    var tone = "info";
    var reported = false;

    function runDrill() {
      ran = true;
      replayKey += 1;
      verified.r1 = cfg.r1Learn === "A->1" && cfg.r1Act === "flood";
      verified.r2 = cfg.r2Act === "unicast1";
      verified.r3 = cfg.r3Act === "flood";
      if (verified.r1 && verified.r2 && verified.r3) {
        tone = "ok";
        feedback = "✅ 3 回合全部正确！MAC 表已学会 A→1口、B→2口；未知单播泛洪、已知单播精准直发、广播全员泛洪！";
      } else {
        var errs = [];
        if (!verified.r1) errs.push(cfg.r1Learn !== "A->1" ? "回合 1 应记寄件人 MAC-A→1口（不能瞎猜 B）" : "回合 1 表里没 B 应泛洪给 2、3 口（绝不能丢弃或退回 1 口）");
        if (!verified.r2) errs.push("回合 2 表里已有 A→1口，应精准单播发 1 口");
        if (!verified.r3) errs.push("回合 3 全 F 广播帧应除进门口外全员泛洪");
        tone = "err";
        feedback = "❌ 演练发现错误：" + errs.join("；") + "。";
      }
      render();
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var ms = [
        { text: "回合 1（空表，A 从 1 口发给 B）：记 **MAC-A → 1口** 并 **泛洪 2、3 口**", done: verified.r1 },
        { text: "回合 2（已有 A→1口，B 回信给 A）：**精准单播只发 1 口**", done: verified.r2 },
        { text: "回合 3（全 F 广播帧）：**除进门口外全员泛洪**", done: verified.r3 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var anim = "";
      if (ran) {
        if (verified.r1) {
          anim += buildAnimatedPacket("M 140 52 L 320 92 L 140 92", "1.9s", "0s", "泛洪→B", "#0284c7", "#7dd3fc", "#fff") +
            buildAnimatedPacket("M 140 52 L 320 92 L 140 132", "1.9s", "0.2s", "泛洪→C", "#0284c7", "#7dd3fc", "#fff");
        } else anim += buildAnimatedPacket("M 140 52 L 260 80", "1.4s", "0s", "R1错误✕", "#be123c", "#fb7185", "#fff");
        if (verified.r2) anim += buildAnimatedPacket("M 140 92 L 320 92 L 140 52", "1.9s", "0.6s", "R2单播✓", "#059669", "#6ee7b7", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 176" role="img" aria-label="人形交换机三回合MAC转发沙盘">' +
        '<line x1="140" y1="52" x2="290" y2="86" stroke="' + (verified.r1 && ran ? "#38bdf8" : "#475569") + '" stroke-width="3" class="' + (ran ? "pkt-link-march" : "") + '" />' +
        '<line x1="140" y1="92" x2="290" y2="92" stroke="' + (verified.r2 && ran ? "#10b981" : "#475569") + '" stroke-width="3" class="' + (ran ? "pkt-link-march" : "") + '" />' +
        '<line x1="140" y1="132" x2="290" y2="98" stroke="' + (verified.r3 && ran ? "#f59e0b" : "#475569") + '" stroke-width="3" class="' + (ran ? "pkt-link-march" : "") + '" />' +
        '<rect x="24" y="34" width="116" height="34" rx="7" fill="#1e293b" stroke="#38bdf8" /><text x="82" y="55" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">1口: 💻 A</text>' +
        '<rect x="24" y="75" width="116" height="34" rx="7" fill="#1e293b" stroke="#10b981" /><text x="82" y="96" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">2口: 💻 B</text>' +
        '<rect x="24" y="116" width="116" height="34" rx="7" fill="#1e293b" stroke="#f59e0b" /><text x="82" y="137" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">3口: 💻 C</text>' +
        '<rect x="290" y="50" width="136" height="84" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="358" y="88" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🔀 SW1</text>' +
        '<text x="358" y="110" text-anchor="middle" fill="#93c5fd" font-size="10">由你掌管转发</text>' +
        '<rect x="460" y="28" width="276" height="122" rx="11" fill="#020617" stroke="#10b981" stroke-width="1.6" />' +
        '<text x="480" y="54" fill="#fde68a" font-size="11.5" font-weight="700">📒 实时 MAC 地址表</text>' +
        '<text x="480" y="82" fill="' + (!ran ? "#94a3b8" : cfg.r1Learn === "A->1" ? "#6ee7b7" : "#fb7185") + '" font-size="11" font-weight="700">① 学习: ' + (!ran ? (cfg.r1Learn === "A->1" ? "MAC-A → G0/0/1 (待演练)" : "MAC-B → G0/0/1 (待演练)") : cfg.r1Learn === "A->1" ? "MAC-A → G0/0/1 ✓" : "MAC-B → G0/0/1 (错!)") + "</text>" +
        '<text x="480" y="106" fill="' + (verified.r2 ? "#6ee7b7" : "#94a3b8") + '" font-size="11" font-weight="700">② 学习: MAC-B → G0/0/2</text>' +
        '<text x="480" y="130" fill="#bae6fd" font-size="10.5">老化时间: 300s (Dynamic)</text>' +
        anim +
        "</svg>";

      var hops = [
        { text: "R1: " + cfg.r1Learn + " / " + (cfg.r1Act === "flood" ? "泛洪" : cfg.r1Act === "drop" ? "丢弃" : "退回"), cls: ran ? (verified.r1 ? "ok" : "err") : "" },
        { text: "R2: " + (cfg.r2Act === "unicast1" ? "单播1口" : "泛洪"), cls: ran ? (verified.r2 ? "ok" : "err") : "" },
        { text: "R3(广播): " + (cfg.r3Act === "flood" ? "全员泛洪" : "丢弃"), cls: ran ? (verified.r3 ? "ok" : "err") : "" }
      ];

      var cliPreview =
        "<SW1> display mac-address\n" +
        "MAC Address      VLAN   Port      Type\n" +
        (cfg.r1Learn === "A->1" ? "0001-0001-000A   1      GE0/0/1   dynamic  # 正确学自源MAC!\n" : "0002-0002-000B   1      GE0/0/1   ERROR!   # 错学了目的MAC!\n") +
        (ran && verified.r2 ? "0002-0002-000B   1      GE0/0/2   dynamic\n" : "# 待执行回合 2 学习 MAC-B -> GE0/0/2");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="run">🚀 执行全部 3 回合转发演练</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：不认识就丢弃</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 清空 MAC 表重置</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid grid-3">' +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">回合 1 (A→未知B)</span><span class="trunk-port-badge access">空表</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">学源MAC</span><div class="trunk-chip-row">' + chips("r1Learn", [{ v: "A->1", label: "A→1口" }, { v: "B->1", label: "B→1口" }]) + "</div></div>" +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">查目的</span><div class="trunk-chip-row">' + chips("r1Act", [{ v: "flood", label: "泛洪2,3口" }, { v: "drop", label: "丢弃" }, { v: "back", label: "退回1口" }]) + "</div></div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">回合 2 (B回A)</span><span class="trunk-port-badge trunk">已知A</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">动作</span><div class="trunk-chip-row">' + chips("r2Act", [{ v: "unicast1", label: "单播1口" }, { v: "flood", label: "继续泛洪" }]) + "</div></div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">回合 3 (全F广播)</span><span class="trunk-port-badge access">广播</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">动作</span><div class="trunk-chip-row">' + chips("r3Act", [{ v: "flood", label: "除进门外泛洪" }, { v: "drop", label: "当坏帧丢掉" }]) + "</div></div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>你已经彻底掌握交换机「先记源、再查目的」的肌肉记忆啦！</div>' : "") +
        "  </div>" +
        "</div>";

      var chipBtns = containerEl.querySelectorAll("[data-k][data-v]");
      var i;
      for (i = 0; i < chipBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            cfg[b.getAttribute("data-k")] = b.getAttribute("data-v");
            ran = false;
            verified = { r1: false, r2: false, r3: false };
            tone = "info";
            feedback = "已切换动作，点「🚀 执行全部 3 回合转发演练」验证！";
            render();
          });
        })(chipBtns[i]);
      }
      var bRun = containerEl.querySelector('[data-act="run"]');
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bRun) bRun.addEventListener("click", runDrill);
      if (bPit) bPit.addEventListener("click", function () { cfg.r1Act = "drop"; runDrill(); });
      if (bRst) bRst.addEventListener("click", function () {
        cfg = initCfg();
        ran = false;
        verified = { r1: false, r2: false, r3: false };
        tone = "info";
        feedback = "MAC 表已清空，请重新完成 3 回合决策！";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 1-2：IPv4 32位、子网掩码与私网边界（viz-hcia-ipv4-mask & lab-hcia-ipv4-mask）
   * ======================================================================== */
  function mountVizHciaIpv4Mask(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 32位二进制", banner: "IPv4 的 4 段数字各占 8 位二进制，每段永远在 0 ~ 255 之间！", explain: "<strong>IPv4 其实是 4 组 8 盏电灯：</strong><code>192.168.1.10</code> 拆开就是 32 个 0 和 1，每段范围永远在 <code>0 ~ 255</code> 之间。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 掩码划线尺", banner: "透明划线尺 /24（255.255.255.0）：左 24 位网络位，右 8 位主机位！", explain: "<strong>子网掩码 <code>/24</code>（<code>255.255.255.0</code>）：</strong>左边连续 <strong>24 个 1</strong> 划出「小区名（网络位）」，右边 <strong>8 个 0</strong> 划出「房号（主机位）」。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 按位与求小区", banner: "按位与扫描：掩码 1 处照抄 IP，掩码 0 处全部归零 → 192.168.1.0！", explain: "<strong>判断是不是同屋邻居：</strong>掩码 1 的位置照抄 IP，掩码 0 的位置归零 → <code>192.168.1.10/24</code> 属于小区 <strong><code>192.168.1.0</code></strong>！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 头尾不能住", banner: "主机位全 0 (.0) = 网络地址 · 全 1 (.255) = 广播地址 · 均禁止配给电脑！", explain: "<strong>为什么减 2？</strong><code>.0</code>（主机位全 0）是小区总名字「网络地址」，<code>.255</code>（全 1）是「广播大喇叭」，只有 <strong><code>.1 ~ .254</code></strong>（254 个）能分给电脑！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 三段私网IP", banner: "免费内网三兄弟：10.x | 172.16~31.x（注意32是公网!） | 192.168.x", explain: "<strong>免费内网三兄弟：</strong><code>10.x.x.x</code>、<code>172.16~31.x.x</code>（小心别超过 31!）、<code>192.168.x.x</code>；另有 <code>127.0.0.1</code> 测自己本机。" }
    ];
    var current = 0;
    var replayKey = 0;

    function render() {
      var s = steps[current];
      var beamAnim = buildAnimatedPacket("M 60 124 L 700 124", "2.4s", "0s", current === 2 ? "IP & Mask" : current === 3 ? "检查 .0/.255" : "划线尺 /24", "#0284c7", "#7dd3fc", "#fff");
      var xrayMsg =
        current === 4 ? "RFC 1918 私网：10.0.0.0/8 · 172.16.0.0/12 (16~31) · 192.168.0.0/16 · 环回: 127.0.0.1" :
        current === 3 ? "🚫 .0（网络地址）与 .255（广播地址）不可配给主机！可用范围：.1 ~ .254（共 254 台）" :
        "192.168.1.10  AND  255.255.255.0  =  192.168.1.0  （网络位相同 = 同网段直连）";

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="IPv4子网掩码按位与动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<g class="' + (current >= 1 ? "pkt-tag-pop" : "") + '">' +
        '<rect x="28" y="54" width="490" height="62" rx="10" fill="' + (current >= 1 ? "#0c4a6e" : "#1e293b") + '" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="273" y="75" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-weight="700">网络位（小区名 · 前 24 位照抄）</text>' +
        '<text x="273" y="102" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">192 . 168 . 1</text>' +
        '<rect x="528" y="54" width="204" height="62" rx="10" fill="' + (current === 3 ? "#4c0519" : "#064e3b") + '" stroke="' + (current === 3 ? "#f43f5e" : "#10b981") + '" stroke-width="2" />' +
        '<text x="630" y="75" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">主机位（房号 · 后 8 位）</text>' +
        '<text x="630" y="102" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">' + (current === 2 ? "0" : current === 3 ? "1~254" : "10") + "</text>" +
        "</g>" +
        '<line x1="28" y1="124" x2="732" y2="124" stroke="#38bdf8" stroke-width="2.2" class="pkt-link-march" />' +
        beamAnim +
        '<rect x="28" y="142" width="490" height="46" rx="8" fill="#1e293b" stroke="#60a5fa" />' +
        '<text x="273" y="170" text-anchor="middle" fill="#bae6fd" font-size="13.5" font-weight="700">掩码 255 . 255 . 255  （24 个连续 1）</text>' +
        '<rect x="528" y="142" width="204" height="46" rx="8" fill="#1e293b" stroke="#64748b" />' +
        '<text x="630" y="170" text-anchor="middle" fill="#94a3b8" font-size="13.5" font-weight="700">0  （8 个 0）</text>' +
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 按位与 (AND) 与地址分类 X 光</text>' +
        '<rect x="28" y="242" width="704" height="38" rx="6" fill="#0f172a" stroke="#f59e0b" />' +
        '<text x="380" y="265" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">' + escapeHtml(xrayMsg) + "</text>" +
        '<text x="380" y="300" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">排障第一反应：先看两人掩码划线后，左边「小区名」一不一样！</text>' +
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

  function mountLabHciaIpv4Mask(containerEl, onDone) {
    function initCfg() {
      return { q1: "192.168.1.0", q2: "172.16.5.5", q3: "yes" };
    }
    var cfg = initCfg();
    var verified = { q1: false, q2: false, q3: false };
    var ran = false;
    var replayKey = 0;
    var feedback = "👉 当前 3 处 IP 配置全有经典坑！点击卡片修正后，点「🔍 运行 IP 体检」查看逐项诊断！";
    var tone = "info";
    var reported = false;

    function runCheck() {
      ran = true;
      replayKey += 1;
      verified.q1 = cfg.q1 === "192.168.1.88";
      verified.q2 = cfg.q2 === "172.32.1.1";
      verified.q3 = cfg.q3 === "no";
      if (verified.q1 && verified.q2 && verified.q3) {
        tone = "ok";
        feedback = "✅ 体检 3/3 全绿！.88 在可用范围 .1~.254、成功揪出公网 172.32.1.1、确认 10.5/24 与 11.5/24 跨网段必须走网关！";
      } else {
        var errs = [];
        if (!verified.q1) {
          errs.push(cfg.q1 === "192.168.1.0" ? "① .0 是网络地址禁止配给电脑" : cfg.q1 === "192.168.1.255" ? "① .255 是广播地址禁止配给电脑" : "① 260 超过 8 位最大值 255");
        }
        if (!verified.q2) errs.push("② " + cfg.q2 + " 是合法私网 IP（B 类私网只到 172.31.255.255）");
        if (!verified.q3) errs.push("③ /24 看前 3 段，10 和 11 小区名不同，不能直连");
        tone = "err";
        feedback = "❌ 体检未通过：" + errs.join("；") + "。";
      }
      render();
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var ms = [
        { text: "体检 1：挑出 `/24` 下真正**可以配给电脑**的合法 IP (`192.168.1.88`) 并体检通过", done: verified.q1 },
        { text: "体检 2：揪出 **不是** 私网 IP 的地址 (`172.32.1.1`) 并体检通过", done: verified.q2 },
        { text: "体检 3：确认 `192.168.10.5/24` 与 `192.168.11.5/24` **不同网段**", done: verified.q3 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 156" role="img" aria-label="IPv4合法性、私网边界与同网段体检图">' +
        '<rect x="16" y="16" width="232" height="122" rx="11" fill="#0f172a" stroke="' + (ran ? (verified.q1 ? "#10b981" : "#f43f5e") : "#38bdf8") + '" stroke-width="2" class="' + (ran && !verified.q1 ? "pkt-drop-shake" : "") + '" />' +
        '<text x="132" y="42" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">① /24 合法主机检测</text>' +
        '<text x="132" y="78" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">' + escapeHtml(cfg.q1) + "</text>" +
        '<text x="132" y="112" text-anchor="middle" fill="' + (ran ? (verified.q1 ? "#6ee7b7" : "#fecdd3") : "#93c5fd") + '" font-size="10.8" font-weight="700">' + (cfg.q1 === "192.168.1.88" ? "在 .1~.254 内 ✓" : "非法/保留地址 ✕") + "</text>" +

        '<rect x="264" y="16" width="232" height="122" rx="11" fill="#0f172a" stroke="' + (ran ? (verified.q2 ? "#10b981" : "#f43f5e") : "#38bdf8") + '" stroke-width="2" class="' + (ran && !verified.q2 ? "pkt-drop-shake" : "") + '" />' +
        '<text x="380" y="42" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">② 私网安检门 (找公网)</text>' +
        '<text x="380" y="78" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">' + escapeHtml(cfg.q2) + "</text>" +
        '<text x="380" y="112" text-anchor="middle" fill="' + (ran ? (verified.q2 ? "#6ee7b7" : "#fecdd3") : "#93c5fd") + '" font-size="10.8" font-weight="700">' + (cfg.q2 === "172.32.1.1" ? "公网! 揪出成功 ✓" : "这是私网 IP") + "</text>" +

        '<rect x="512" y="16" width="232" height="122" rx="11" fill="#0f172a" stroke="' + (ran ? (verified.q3 ? "#10b981" : "#f43f5e") : "#38bdf8") + '" stroke-width="2" class="' + (ran && !verified.q3 ? "pkt-drop-shake" : "") + '" />' +
        '<text x="628" y="42" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700">③ 10.5/24 vs 11.5/24</text>' +
        '<text x="628" y="78" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">' + (cfg.q3 === "no" ? "不同小区 → 走网关" : "误判为同网段") + "</text>" +
        '<text x="628" y="112" text-anchor="middle" fill="#fde68a" font-size="10.4">192.168.10.0 ≠ 192.168.11.0</text>' +
        "</svg>";

      var hops = [
        { text: "① 主机IP: " + cfg.q1, cls: ran ? (verified.q1 ? "ok" : "err") : "" },
        { text: "② 非私网: " + cfg.q2, cls: ran ? (verified.q2 ? "ok" : "err") : "" },
        { text: "③ 关系: " + (cfg.q3 === "no" ? "跨网段" : "同网段"), cls: ran ? (verified.q3 ? "ok" : "err") : "" }
      ];

      var cliPreview =
        "[SW1-Vlanif10] ip address " + cfg.q1 + " 255.255.255.0\n" +
        (cfg.q1 === "192.168.1.88" ? "# ✅ 配置成功! 可用主机范围 192.168.1.1 ~ 192.168.1.254\n" : "# ❌ Error: Bad IP address (网络/广播/越界地址不可用!)\n") +
        "# 私网速查: 10.x.x.x | 172.16~31.x.x | 192.168.x.x";

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="check">🔍 运行 IP 体检</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：配 .0 网络地址</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid grid-3">' +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">① 合法 /24 主机</span><span class="trunk-port-badge trunk">IP</span></div>' +
        '      <div class="trunk-chip-row">' + chips("q1", [{ v: "192.168.1.0", label: ".0" }, { v: "192.168.1.255", label: ".255" }, { v: "192.168.1.88", label: ".88" }, { v: "192.168.1.260", label: ".260" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">② 找出非私网 IP</span><span class="trunk-port-badge access">公私网</span></div>' +
        '      <div class="trunk-chip-row">' + chips("q2", [{ v: "10.1.1.1", label: "10.1.1.1" }, { v: "172.16.5.5", label: "172.16.5.5" }, { v: "172.32.1.1", label: "172.32.1.1" }, { v: "192.168.2.9", label: "192.168.2.9" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">③ 10.5 与 11.5 (/24)</span><span class="trunk-port-badge trunk">掩码</span></div>' +
        '      <div class="trunk-chip-row">' + chips("q3", [{ v: "yes", label: "同网段直连" }, { v: "no", label: "不同网段走网关" }]) + "</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>体检全过！</strong>IPv4 门牌规则和私网边界你已火眼金睛！</div>' : "") +
        "  </div>" +
        "</div>";

      var chipBtns = containerEl.querySelectorAll("[data-k][data-v]");
      var i;
      for (i = 0; i < chipBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            cfg[b.getAttribute("data-k")] = b.getAttribute("data-v");
            ran = false;
            verified = { q1: false, q2: false, q3: false };
            tone = "info";
            feedback = "已切换选项，点「🔍 运行 IP 体检」查看诊断！";
            render();
          });
        })(chipBtns[i]);
      }
      var bChk = containerEl.querySelector('[data-act="check"]');
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bChk) bChk.addEventListener("click", runCheck);
      if (bPit) bPit.addEventListener("click", function () { cfg.q1 = "192.168.1.0"; runCheck(); });
      if (bRst) bRst.addEventListener("click", function () {
        cfg = initCfg();
        ran = false;
        verified = { q1: false, q2: false, q3: false };
        tone = "info";
        feedback = "已还原初始故障，请重新选择并运行体检！";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 1-3：VLSM 子网划分与步长切蛋糕（viz-hcia-subnetting & lab-hcia-subnetting）
   * ======================================================================== */
  function mountVizHciaSubnetting(containerEl) {
    var modes = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "/24 整块", pfx: 24, borrow: 0, blocks: 1, step: 256, tail: 0, explain: "<strong>原始整块 <code>/24</code>：</strong>借 0 位，掩码尾数 <code>0</code>，共 <strong>256</strong> 个地址（可用 <strong>254</strong> 台）。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "借1位 /25", pfx: 25, borrow: 1, blocks: 2, step: 128, tail: 128, explain: "<strong>借 1 位变 <code>/25</code>：</strong>点亮 <code>128</code> 灯，步长 <code>256-128 = 128</code> → 切成 <strong>2 块</strong>，每块可用 <strong>126 台</strong>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "借2位 /26", pfx: 26, borrow: 2, blocks: 4, step: 64, tail: 192, explain: "<strong>借 2 位变 <code>/26</code>：</strong>点亮 <code>128+64=192</code>，步长 <code>256-192 = 64</code> → 切成 <strong>4 块</strong>，每块可用 <strong>62 台</strong>（50 人部门绝配！）" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "借3位 /27", pfx: 27, borrow: 3, blocks: 8, step: 32, tail: 224, explain: "<strong>借 3 位变 <code>/27</code>：</strong>掩码尾数 <code>224</code>，步长 <code>32</code> → 切成 <strong>8 块</strong>，每块可用 <strong>30 台</strong>（25 人团队绝配！）" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "借6位 /30", pfx: 30, borrow: 6, blocks: 64, step: 4, tail: 252, explain: "<strong>借 6 位变 <code>/30</code>：</strong>掩码尾数 <code>252</code>，步长 <code>4</code> → 每块只剩 <strong>2 个可用 IP</strong>（路由器点对点专线标配！）" }
    ];
    var current = 0;
    var replayKey = 0;

    function render() {
      var m = modes[current];
      var colors = ["#0c4a6e", "#064e3b", "#78350f", "#4c1d95", "#831843", "#1e3a8a", "#14532d", "#7c2d12"];
      var showN = Math.min(m.blocks, 8);
      var w = 700 / showN;
      var i, rects = "";
      for (i = 0; i < showN; i++) {
        var start = i * m.step;
        var end = start + m.step - 1;
        rects +=
          '<g class="pkt-tag-pop">' +
          '<rect x="' + (30 + i * w) + '" y="74" width="' + (w - 4) + '" height="104" rx="8" fill="' + colors[i % colors.length] + '" stroke="#93c5fd" stroke-width="1.5" />' +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="114" text-anchor="middle" fill="#fff" font-size="' + (showN <= 4 ? 13 : 10) + '" font-weight="700">.' + start + "~." + end + "</text>" +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="142" text-anchor="middle" fill="#fde68a" font-size="' + (showN <= 4 ? 11.5 : 9.2) + '">' + (m.step - 2) + " 台可用</text>" +
          "</g>";
      }

      var cutAnim = buildAnimatedPacket("M 30 62 L 730 62", "2.2s", "0s", "切蛋糕 步长=" + m.step, "#d97706", "#fde047", "#fff");

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="子网借位切蛋糕动态可视化">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.6" font-weight="700">192.168.10.0/' + m.pfx + "  ·  借 " + m.borrow + " 位  ·  掩码 255.255.255." + m.tail + "</text>" +
        '<line x1="30" y1="62" x2="730" y2="62" stroke="#f59e0b" stroke-width="2" class="pkt-link-march" />' +
        rects +
        cutAnim +
        (m.blocks > 8 ? '<text x="380" y="198" text-anchor="middle" fill="#a7f3d0" font-size="11.2">（共切出 ' + m.blocks + " 块，上方仅展示前 8 块示例：.0~.3, .4~.7, .8~.11 ...）</text>" : '<text x="380" y="198" text-anchor="middle" fill="#a7f3d0" font-size="11.2">每块第 1 个号是网络地址，最后 1 个号是广播地址，中间才是可用 IP！</text>') +
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 步长公式 X 光（不用背整张表！）</text>' +
        '<rect x="28" y="242" width="166" height="38" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="111" y="265" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">借位数：' + m.borrow + " 位</text>" +
        '<rect x="204" y="242" width="176" height="38" rx="6" fill="#451a03" stroke="#f59e0b" />' +
        '<text x="292" y="265" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">步长：256 − ' + m.tail + " = " + m.step + "</text>" +
        '<rect x="390" y="242" width="162" height="38" rx="6" fill="#2e1065" stroke="#a78bfa" />' +
        '<text x="471" y="265" text-anchor="middle" fill="#ede9fe" font-size="11" font-weight="700">块数：' + m.blocks + " 块</text>" +
        '<rect x="562" y="242" width="170" height="38" rx="6" fill="#064e3b" stroke="#10b981" />' +
        '<text x="647" y="265" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">每块可用：' + (m.step - 2) + " 台</text>" +
        '<text x="380" y="300" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">速记：/25→126 · /26→62 · /27→30 · /28→14 · /29→6 · /30→2（P2P 专线标配）</text>' +
        "</svg>";
      renderVizShell(
        containerEl,
        modes,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabHciaSubnetting(containerEl, onDone) {
    var info = {
      24: { tail: 0, step: 256, blocks: 1 },
      25: { tail: 128, step: 128, blocks: 2 },
      26: { tail: 192, step: 64, blocks: 4 },
      27: { tail: 224, step: 32, blocks: 8 },
      30: { tail: 252, step: 4, blocks: 64 }
    };
    function initCfg() {
      return { dept50: 27, dept25: 30, p2p: 27 };
    }
    var cfg = initCfg();
    var preview = 24;
    var verified = { dept50: false, dept25: false, p2p: false };
    var ran = false;
    var replayKey = 0;
    var feedback = "👉 先点切分预览按钮看蛋糕怎么切，再为 3 个部门选对最合身的掩码并点「🚀 下发子网规划验收」！";
    var tone = "info";
    var reported = false;

    function runVerify() {
      ran = true;
      replayKey += 1;
      verified.dept50 = cfg.dept50 === 26;
      verified.dept25 = cfg.dept25 === 27;
      verified.p2p = cfg.p2p === 30;
      if (verified.dept50 && verified.dept25 && verified.p2p) {
        tone = "ok";
        feedback = "✅ 规划验收全过！50人部门用 /26（62台）、25人部门用 /27（30台）、专线用 /30（2台），精准不浪费！";
      } else {
        var errs = [];
        if (!verified.dept50) errs.push(cfg.dept50 === 27 ? "财务部 50 人给 /27(30台) 根本坐不下!" : "财务部 50 人给 /" + cfg.dept50 + " 太浪费地址!");
        if (!verified.dept25) errs.push(cfg.dept25 === 30 ? "研发部 25 人给 /30(2台) 严重不足!" : "研发部 25 人给 /" + cfg.dept25 + " 浪费了一半多地址!");
        if (!verified.p2p) errs.push("点对点专线只需 2 个 IP，用 /30 最标准!");
        tone = "err";
        feedback = "❌ 验收未通过：" + errs.join("；") + "。";
      }
      render();
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var p = info[preview];
      var ms = [
        { text: "任务 1：50 人财务部选对 **/26**（可用 62 台）并验收通过", done: verified.dept50 },
        { text: "任务 2：25 人研发部选对 **/27**（可用 30 台）并验收通过", done: verified.dept25 },
        { text: "任务 3：R1—R2 专线（2 个口）选对 **/30**（可用 2 台）并验收通过", done: verified.p2p }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var showN = Math.min(p.blocks, 8);
      var w = 700 / showN;
      var i, rects = "";
      var colors = ["#0c4a6e", "#064e3b", "#78350f", "#4c1d95", "#831843", "#1e3a8a", "#14532d", "#7c2d12"];
      for (i = 0; i < showN; i++) {
        var s0 = i * p.step;
        var s1 = s0 + p.step - 1;
        rects +=
          '<rect x="' + (30 + i * w) + '" y="46" width="' + (w - 4) + '" height="66" rx="7" fill="' + colors[i % colors.length] + '" stroke="#93c5fd" stroke-width="1.4" />' +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="74" text-anchor="middle" fill="#fff" font-size="' + (showN <= 4 ? 12 : 9.5) + '" font-weight="700">.' + s0 + "~." + s1 + "</text>" +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="96" text-anchor="middle" fill="#fde68a" font-size="' + (showN <= 4 ? 10.5 : 8.8) + '">' + (p.step - 2) + "台</text>";
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 142" role="img" aria-label="子网预览切分器与三部门规划">' +
        '<text x="380" y="28" text-anchor="middle" fill="#93c5fd" font-size="12.5" font-weight="700">🔪 实时切分预览：192.168.10.0/' + preview + "（掩码 ." + p.tail + " · 步长 " + p.step + " · 每块可用 " + (p.step - 2) + " 台）</text>" +
        rects +
        '<text x="380" y="130" text-anchor="middle" fill="#cbd5e1" font-size="10.5">当前规划：财务(50人) /' + cfg.dept50 + " · 研发(25人) /" + cfg.dept25 + " · 专线(2口) /" + cfg.p2p + "</text>" +
        "</svg>";

      var preBtns = "";
      var plist = [24, 25, 26, 27, 30];
      for (i = 0; i < plist.length; i++) {
        preBtns += '<button type="button" class="trunk-chip' + (preview === plist[i] ? " active-blue" : "") + '" data-pre="' + plist[i] + '">预览 /' + plist[i] + "</button>";
      }

      var hops = [
        { text: "财务50人: /" + cfg.dept50 + " (" + (info[cfg.dept50].step - 2) + "台)", cls: ran ? (verified.dept50 ? "ok" : "err") : "" },
        { text: "研发25人: /" + cfg.dept25 + " (" + (info[cfg.dept25].step - 2) + "台)", cls: ran ? (verified.dept25 ? "ok" : "err") : "" },
        { text: "专线2口: /" + cfg.p2p + " (" + (info[cfg.p2p].step - 2) + "台)", cls: ran ? (verified.p2p ? "ok" : "err") : "" }
      ];

      var overlap = cfg.dept50 === 25 || cfg.dept25 === 26;
      var cliPreview =
        "[R1-GE0/0/1] ip address 192.168.10.1 255.255.255." + info[cfg.dept50].tail + "  # 财务网关\n" +
        "[R1-GE0/0/2] ip address 192.168.10.65 255.255.255." + info[cfg.dept25].tail + " # 研发网关\n" +
        "[R1-GE0/0/0] ip address 192.168.10.97 255.255.255." + info[cfg.p2p].tail + " # R1-R2专线" +
        (overlap ? "\n# ❌ Error: The specified address conflicts with another address（掩码过大导致接口网段重叠！）" : "");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg +
        '    <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin-top:8px;">' + preBtns + "</div>" +
        "  </div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="verify">🚀 下发子网规划验收</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：50人给 /27</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原默认</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid grid-3">' +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">① 50 人财务部</span><span class="trunk-port-badge trunk">≥50</span></div>' +
        '      <div class="trunk-chip-row">' + chips("dept50", [{ v: 25, label: "/25 (126)" }, { v: 26, label: "/26 (62)" }, { v: 27, label: "/27 (30)" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">② 25 人研发部</span><span class="trunk-port-badge trunk">≥25</span></div>' +
        '      <div class="trunk-chip-row">' + chips("dept25", [{ v: 26, label: "/26 (62)" }, { v: 27, label: "/27 (30)" }, { v: 30, label: "/30 (2)" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">③ R1-R2 专线</span><span class="trunk-port-badge access">2口</span></div>' +
        '      <div class="trunk-chip-row">' + chips("p2p", [{ v: 27, label: "/27 (30)" }, { v: 30, label: "/30 (2)" }]) + "</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>子网规划通关！</strong>你已经告别“人人一个 /24”的新手阶段啦！</div>' : "") +
        "  </div>" +
        "</div>";

      var pBtns = containerEl.querySelectorAll("[data-pre]");
      for (i = 0; i < pBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () { preview = parseInt(b.getAttribute("data-pre"), 10); replayKey += 1; render(); });
        })(pBtns[i]);
      }
      var cBtns = containerEl.querySelectorAll("[data-k][data-v]");
      for (i = 0; i < cBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            var k = b.getAttribute("data-k");
            var v = parseInt(b.getAttribute("data-v"), 10);
            cfg[k] = v;
            preview = v;
            ran = false;
            verified[k] = false;
            tone = "info";
            feedback = "已切换为 /" + v + "（预览器已同步刷新），点「🚀 下发子网规划验收」检查！";
            render();
          });
        })(cBtns[i]);
      }
      var bVer = containerEl.querySelector('[data-act="verify"]');
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bVer) bVer.addEventListener("click", runVerify);
      if (bPit) bPit.addEventListener("click", function () { cfg.dept50 = 27; preview = 27; runVerify(); });
      if (bRst) bRst.addEventListener("click", function () {
        cfg = initCfg();
        preview = 24;
        ran = false;
        verified = { dept50: false, dept25: false, p2p: false };
        tone = "info";
        feedback = "已还原默认设置，请重新规划并验收！";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 1-4：ARP 喊话、默认网关与跨网段换信封（viz-hcia-arp-gateway & lab-hcia-arp-gateway）
   * ======================================================================== */
  function mountVizHciaArpGateway(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 6 步", shortLabel: "1. ARP广播喊话", banner: "小明 ━━━▶ 交换机 ━━━▶ 网关（ARP 广播：谁是 192.168.1.1？）", explain: "<strong>不知道网关 MAC 怎么办？</strong>小明电脑算出 <code>202.100.1.8</code> 不在同网段，于是先发 <strong>ARP 广播（全 F）</strong>：“谁是默认网关 <code>192.168.1.1</code>？告诉我你的 MAC！”" },
      { badge: "第 2 步 / 共 6 步", shortLabel: "2. 网关单播回信", banner: "网关 ━━━▶ 交换机 ━━━▶ 小明（ARP 单播：回告 BB-22）", explain: "<strong>ARP 单播响应：</strong>只有网关路由器回复“我就是 1.1，MAC 是 <code>BB-22</code>！”，小明立刻记进本地 <strong>ARP 缓存表</strong>！" },
      { badge: "第 3 步 / 共 6 步", shortLabel: "3. 套网关信封", banner: "小明封装双层信封（外层写网关 MAC，内层锁死终极 IP）", explain: "<strong>出门先找网关：</strong>外层 MAC 写 <code>AA-11 → <strong>BB-22(网关)</strong></code>，内层 IP 写终极目标 <code>192.168.1.10 → 202.100.1.8</code>！" },
      { badge: "第 4 步 / 共 6 步", shortLabel: "4. 交换机转发", banner: "小明 ━━━▶ 交换机 ━━━▶ 网关（查 MAC 表直传，不拆内层 IP）", explain: "<strong>二层交换机不拆信封：</strong>只瞄一眼外层目的 MAC <code>BB-22</code>，直接送给路由器左口！" },
      { badge: "第 5 步 / 共 6 步", shortLabel: "5. 路由器换壳", banner: "网关拆旧 MAC 换新壳 ━━━▶ 服务器（内层 IP 一字不改！）", explain: "<strong>拆旧换新：</strong>路由器撕掉旧 MAC，看内层 IP <code>202.100.1.8</code> 查路由表，<strong>重新套上新 MAC 信封</strong> <code>CC-33 → DD-44</code>，内层 IP 一字不改！" },
      { badge: "第 6 步 / 共 6 步", shortLabel: "6. 服务器签收", banner: "服务器核对 MAC 与 IP 签收（逐层拆盒取出网页请求）", explain: "<strong>黄金口诀：</strong>跨网段通信中，<strong>内层 IP 锁终点全程不变，外层 MAC 每经过一台路由器拆旧换新</strong>！" }
    ];
    var current = 0;
    var replayKey = 0;

    function render() {
      var s = steps[current];
      var link1Active = current <= 1 || current === 3;
      var link3Active = current >= 4;
      var link1Color = link1Active ? (current === 1 ? "#f59e0b" : "#38bdf8") : "#475569";
      var link3Color = link3Active ? "#10b981" : "#475569";

      var anim = "";
      if (current === 0) anim = buildAnimatedPacket("M 138 112 L 420 112", "2.0s", "0s", "ARP 谁是1.1?", "#0284c7", "#7dd3fc", "#fff");
      if (current === 1) anim = buildAnimatedPacket("M 420 112 L 138 112", "2.0s", "0s", "MAC=BB-22", "#d97706", "#fde047", "#fff");
      if (current === 2) anim = buildAnimatedPacket("M 80 156 L 80 184", "1.4s", "0s", "套双层信封", "#5b21b6", "#c4b5fd", "#fff");
      if (current === 3) anim = buildAnimatedPacket("M 138 112 L 264 112 L 384 112", "2.0s", "0s", "AA→BB", "#0284c7", "#7dd3fc", "#fff");
      if (current === 4) anim = buildAnimatedPacket("M 566 112 L 642 112", "1.6s", "0s", "CC→DD (换壳!)", "#059669", "#6ee7b7", "#fff");
      if (current === 5) anim = buildAnimatedPacket("M 682 152 L 682 184", "1.4s", "0s", "拆盒签收 ✓", "#059669", "#6ee7b7", "#fff");

      var xrayTitle = "";
      var outerLine = "";
      var innerLine = "";
      var outerStroke = "#38bdf8";
      if (current === 0) {
        xrayTitle = "📢 外层以太网帧头（广播寻人）";
        outerLine = "MAC：AA-11  →  FF-FF-FF-FF-FF-FF（全屋广播）";
        innerLine = "ARP 请求：谁是 192.168.1.1？请告诉 192.168.1.10";
      } else if (current === 1) {
        outerStroke = "#f59e0b";
        xrayTitle = "📩 外层以太网帧头（点对点单播回复）";
        outerLine = "MAC：BB-22  →  AA-11（单播只回小明）";
        innerLine = "ARP 响应：我是 192.168.1.1，MAC 是 BB-22";
      } else if (current === 4) {
        outerStroke = "#f59e0b";
        xrayTitle = "🔄 外层 MAC 信封（路由器已撕旧换新！）";
        outerLine = "CC-33  →  DD-44（已撕掉旧 AA-11→BB-22！）";
        innerLine = "📦 内层 IP：192.168.1.10  →  202.100.1.8 （一字不改!）";
      } else if (current === 5) {
        outerStroke = "#10b981";
        xrayTitle = "✅ 外层 MAC 信封（核对是自己，拆掉外层）";
        outerLine = "CC-33  →  DD-44（核对 DD-44 是本人网卡）";
        innerLine = "📦 内层 IP：192.168.1.10  →  202.100.1.8 （核对签收!）";
      } else {
        xrayTitle = "✉️ 外层 MAC 信封（每过一台路由器就换）";
        outerLine = current === 2 ? "AA-11  →  BB-22（默认网关）" : "AA-11  →  BB-22（交换机只看这里，不拆包）";
        innerLine = "📦 内层 IP：192.168.1.10  →  202.100.1.8 （锁死终极目标）";
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="ARP喊话与跨网段换信封6步动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="144" y1="112" x2="202" y2="112" stroke="' + link1Color + '" stroke-width="' + (link1Active ? "4" : "2.5") + '" class="' + (link1Active ? "pkt-link-march" : "") + '" />' +
        '<line x1="326" y1="112" x2="384" y2="112" stroke="' + link1Color + '" stroke-width="' + (link1Active ? "4" : "2.5") + '" class="' + (link1Active ? "pkt-link-march" : "") + '" />' +
        '<line x1="566" y1="112" x2="620" y2="112" stroke="' + link3Color + '" stroke-width="' + (link3Active ? "4" : "2.5") + '" class="' + (link3Active ? "pkt-link-march" : "") + '" />' +
        '<rect x="16" y="72" width="128" height="80" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="' + (current <= 3 ? "2.6" : "1.5") + '" />' +
        '<text x="80" y="100" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">💻 小明</text>' +
        '<text x="80" y="120" text-anchor="middle" fill="#93c5fd" font-size="10.2">192.168.1.10</text>' +
        '<text x="80" y="138" text-anchor="middle" fill="#cbd5e1" font-size="9.8">MAC: AA-11</text>' +
        '<rect x="202" y="78" width="124" height="68" rx="10" fill="#1e293b" stroke="' + (current <= 1 || current === 3 ? "#38bdf8" : "#64748b") + '" stroke-width="2" />' +
        '<text x="264" y="108" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🔀 交换机</text>' +
        '<text x="264" y="130" text-anchor="middle" fill="#94a3b8" font-size="10">只看 MAC 转发</text>' +
        '<rect x="384" y="68" width="182" height="88" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="' + (current === 4 ? "3" : "2") + '" class="' + (current === 4 ? "pkt-node-pulse" : "") + '" />' +
        '<text x="475" y="96" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🌐 网关路由器</text>' +
        '<text x="475" y="118" text-anchor="middle" fill="#fde68a" font-size="10">左: 192.168.1.1 (BB-22)</text>' +
        '<text x="475" y="138" text-anchor="middle" fill="#6ee7b7" font-size="10">右: 202.100.1.1 (CC-33)</text>' +
        '<rect x="620" y="72" width="124" height="80" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="' + (current >= 4 ? "2.6" : "1.5") + '" />' +
        '<text x="682" y="100" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🖥️ 服务器</text>' +
        '<text x="682" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.2">202.100.1.8</text>' +
        '<text x="682" y="138" text-anchor="middle" fill="#cbd5e1" font-size="9.8">MAC: DD-44</text>' +
        anim +
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="' + outerStroke + '" stroke-width="1.8" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">' + xrayTitle + "</text>" +
        '<g class="pkt-tag-pop">' +
        '<rect x="28" y="242" width="704" height="24" rx="5" fill="#1e293b" stroke="' + outerStroke + '" />' +
        '<text x="380" y="258" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + escapeHtml(outerLine) + "</text>" +
        '<rect x="28" y="272" width="704" height="28" rx="6" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="290" text-anchor="middle" fill="#ecfdf5" font-size="11.5" font-weight="700">' + escapeHtml(innerLine) + "</text>" +
        "</g>" +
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

  function mountLabHciaArpGateway(containerEl, onDone) {
    function initCfg() {
      return { pc1Gw: "none", pc2Gw: "none" };
    }
    var cfg = initCfg();
    var selected = "pc1";
    var hitErr = false;
    var hitOk = false;
    var lastStatus = "idle"; // idle | fail1 | fail2 | ok
    var replayKey = 0;
    var feedback = "👉 大胆直接点「🚀 PC1 Ping PC2」亲眼看漏配网关卡在哪一步，再依次配好两边的默认网关！";
    var tone = "info";
    var reported = false;

    function runPing() {
      replayKey += 1;
      if (cfg.pc1Gw !== "192.168.1.1") {
        hitErr = true;
        lastStatus = "fail1";
        tone = "err";
        feedback = cfg.pc1Gw === "none"
          ? "❌ 卡在 PC1 出门前：没填默认网关，PC1 根本不知道该把跨网段包交给谁，去程直接丢弃！"
          : "❌ 卡在 ARP 喊话：PC1 在 1 网段，却把网关填成了隔壁 2.1，根本喊不到隔壁大门！";
      } else if (cfg.pc2Gw !== "192.168.2.1") {
        hitErr = true;
        lastStatus = "fail2";
        tone = "warn";
        feedback = "⚠️ 去程送到了，但回程断了（半截断网）！PC2 的默认网关没配对（应为 192.168.2.1），回信出不了 2 号办公室大门！";
      } else {
        hitOk = true;
        lastStatus = "ok";
        tone = "ok";
        feedback = "✅ Reply from 192.168.2.20: time=1ms！去程 ARP 查 1.1 → R1 换壳 → 回程 ARP 查 2.1 → 双向全通！";
      }
      render();
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var ms = [
        { text: "任务 1：故意留空或填错一次网关点 Ping，亲眼看「半截断网 / 出不去」", done: hitErr },
        { text: "任务 2：给 1 号办公室 PC1（192.168.1.10）填对网关 **192.168.1.1**", done: cfg.pc1Gw === "192.168.1.1" },
        { text: "任务 3：给 2 号办公室 PC2（192.168.2.20）填对回程网关 **192.168.2.1** 并 Ping 通！", done: hitOk }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var anim = "";
      if (lastStatus === "fail1") {
        anim = buildAnimatedPacket("M 134 92 L 220 92", "1.4s", "0s", "出不去 ✕", "#be123c", "#fb7185", "#fff");
      } else if (lastStatus === "fail2") {
        anim =
          buildAnimatedPacket("M 134 78 L 626 78", "2.0s", "0s", "去程 ✓", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 626 108 L 540 108", "1.4s", "0.7s", "回程断 ✕", "#d97706", "#fde047", "#fff");
      } else if (lastStatus === "ok") {
        anim =
          buildAnimatedPacket("M 134 78 L 626 78", "2.0s", "0s", "Echo Req ✓", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 626 108 L 134 108", "2.0s", "0.9s", "Echo Reply ✓", "#059669", "#6ee7b7", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 176" role="img" aria-label="双办公室跨网段Ping与ARP排障沙盘">' +
        '<line x1="142" y1="92" x2="294" y2="92" stroke="' + (lastStatus === "fail1" ? "#f43f5e" : "#38bdf8") + '" stroke-width="3.4" class="' + (lastStatus !== "idle" ? "pkt-link-march" : "") + '" />' +
        '<line x1="466" y1="92" x2="618" y2="92" stroke="' + (lastStatus === "fail2" ? "#f59e0b" : lastStatus === "ok" ? "#10b981" : "#64748b") + '" stroke-width="3.4" class="' + (lastStatus === "fail2" || lastStatus === "ok" ? "pkt-link-march" : "") + '" />' +
        '<rect x="18" y="44" width="124" height="94" rx="10" fill="#1e293b" stroke="' + (selected === "pc1" ? "#fde047" : "#38bdf8") + '" stroke-width="2.4" class="trunk-sw-clickable' + (lastStatus === "fail1" ? " pkt-drop-shake" : "") + '" data-sel="pc1" />' +
        '<text x="80" y="72" text-anchor="middle" fill="#fff" font-size="11.8" font-weight="700">💻 PC1</text>' +
        '<text x="80" y="92" text-anchor="middle" fill="#93c5fd" font-size="10">192.168.1.10/24</text>' +
        '<text x="80" y="114" text-anchor="middle" fill="' + (cfg.pc1Gw === "192.168.1.1" ? "#6ee7b7" : "#fca5a5") + '" font-size="9.6" font-weight="700">GW: ' + escapeHtml(cfg.pc1Gw === "none" ? "未填!" : cfg.pc1Gw) + "</text>" +
        '<rect x="294" y="44" width="172" height="94" rx="11" fill="#0f172a" stroke="#f59e0b" stroke-width="2.2" />' +
        '<text x="380" y="74" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🌐 网关 R1</text>' +
        '<text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="10">左: 192.168.1.1</text>' +
        '<text x="380" y="116" text-anchor="middle" fill="#6ee7b7" font-size="10">右: 192.168.2.1</text>' +
        '<rect x="618" y="44" width="124" height="94" rx="10" fill="#1e293b" stroke="' + (selected === "pc2" ? "#fde047" : "#10b981") + '" stroke-width="2.4" class="trunk-sw-clickable' + (lastStatus === "fail2" ? " pkt-drop-shake" : "") + '" data-sel="pc2" />' +
        '<text x="680" y="72" text-anchor="middle" fill="#fff" font-size="11.8" font-weight="700">💻 PC2</text>' +
        '<text x="680" y="92" text-anchor="middle" fill="#6ee7b7" font-size="10">192.168.2.20/24</text>' +
        '<text x="680" y="114" text-anchor="middle" fill="' + (cfg.pc2Gw === "192.168.2.1" ? "#6ee7b7" : "#fca5a5") + '" font-size="9.6" font-weight="700">GW: ' + escapeHtml(cfg.pc2Gw === "none" ? "未填!" : cfg.pc2Gw) + "</text>" +
        anim +
        "</svg>";

      var hops = [
        { text: "PC1→GW(" + (cfg.pc1Gw === "none" ? "空" : cfg.pc1Gw) + ")", cls: cfg.pc1Gw === "192.168.1.1" ? "tag10" : "err" },
        { text: "R1 换 MAC", cls: lastStatus === "fail2" || lastStatus === "ok" ? "warn" : "" },
        { text: "PC2→GW(" + (cfg.pc2Gw === "none" ? "空" : cfg.pc2Gw) + ")", cls: cfg.pc2Gw === "192.168.2.1" ? "ok" : "err" },
        { text: lastStatus === "ok" ? "双向 Ping 通 ✓" : lastStatus === "fail2" ? "半截断网" : lastStatus === "fail1" ? "去程失败" : "待测试", cls: lastStatus === "ok" ? "ok" : lastStatus === "idle" ? "" : "err" }
      ];

      var cliPreview =
        "PC1> ping 192.168.2.20\n" +
        (lastStatus === "idle" ? "# 点击「🚀 PC1 Ping PC2」开始双向实测...\n" :
         lastStatus === "fail1" ? "Request timeout! (本地无有效默认网关 192.168.1.1，无法触发 ARP 寻网关)\n" :
         lastStatus === "fail2" ? "Request timeout! (去程已到 PC2，但 PC2 无回程网关 192.168.2.1，回包丢弃!)\n" :
         "Reply from 192.168.2.20: bytes=32 time=1ms TTL=127  [0% packet loss]\n") +
        "<R1> display arp  # 左口 192.168.1.10 <-> 右口 192.168.2.20";

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="ping">🚀 PC1 Ping PC2（双向实测）</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：只配 PC1（半截断网）</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid">' +
        '    <div class="trunk-sw-card' + (selected === "pc1" ? " selected" : "") + '">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">💻 PC1 (192.168.1.10/24)</span><span class="trunk-port-badge ' + (cfg.pc1Gw === "192.168.1.1" ? "trunk" : "access") + '">去程大门</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">默认网关</span><div class="trunk-chip-row">' + chips("pc1Gw", [{ v: "none", label: "未填写/留空" }, { v: "192.168.2.1", label: "192.168.2.1" }, { v: "192.168.1.1", label: "192.168.1.1" }]) + "</div></div>" +
        "    </div>" +
        '    <div class="trunk-sw-card' + (selected === "pc2" ? " selected" : "") + '">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">💻 PC2 (192.168.2.20/24)</span><span class="trunk-port-badge ' + (cfg.pc2Gw === "192.168.2.1" ? "trunk" : "access") + '">回程大门</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">默认网关</span><div class="trunk-chip-row">' + chips("pc2Gw", [{ v: "none", label: "未填写/留空" }, { v: "192.168.1.1", label: "192.168.1.1" }, { v: "192.168.2.1", label: "192.168.2.1" }]) + "</div></div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>完美通关！</strong>去程 + 回程全部绿灯！你已经拿下 HCIA 第 1 章全套真功夫！</div>' : "") +
        "  </div>" +
        "</div>";

      var selNodes = containerEl.querySelectorAll("[data-sel]");
      var i;
      for (i = 0; i < selNodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () { selected = n.getAttribute("data-sel"); render(); });
        })(selNodes[i]);
      }
      var cBtns = containerEl.querySelectorAll("[data-k][data-v]");
      for (i = 0; i < cBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            var k = b.getAttribute("data-k");
            cfg[k] = b.getAttribute("data-v");
            selected = k === "pc1Gw" ? "pc1" : "pc2";
            lastStatus = "idle";
            tone = "info";
            feedback = "已修改默认网关，点击「🚀 PC1 Ping PC2（双向实测）」查看效果！";
            render();
          });
        })(cBtns[i]);
      }
      var bPing = containerEl.querySelector('[data-act="ping"]');
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bPing) bPing.addEventListener("click", runPing);
      if (bPit) bPit.addEventListener("click", function () { cfg.pc1Gw = "192.168.1.1"; cfg.pc2Gw = "none"; runPing(); });
      if (bRst) bRst.addEventListener("click", function () {
        cfg = initCfg();
        lastStatus = "idle";
        tone = "info";
        feedback = "已还原初始故障，请重新排查两台电脑的默认网关！";
        render();
      });
    }
    render();
  }

  regViz("viz-hcia-mac-switch", mountVizHciaMacSwitch);
  regLab("lab-hcia-mac-switch", mountLabHciaMacSwitch);
  regViz("viz-hcia-ipv4-mask", mountVizHciaIpv4Mask);
  regLab("lab-hcia-ipv4-mask", mountLabHciaIpv4Mask);
  regViz("viz-hcia-subnetting", mountVizHciaSubnetting);
  regLab("lab-hcia-subnetting", mountLabHciaSubnetting);
  regViz("viz-hcia-arp-gateway", mountVizHciaArpGateway);
  regLab("lab-hcia-arp-gateway", mountLabHciaArpGateway);
})();
