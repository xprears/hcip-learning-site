/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 3/4 章（WP-06）互动组件
 * 注册组件：
 *   - viz-core-3-1-isis-net-levels  / lab-core-3-1-isis-net-levels
 *   - viz-core-3-2-isis-dis-sync    / lab-core-3-2-isis-dis-sync
 *   - viz-core-4-1-bgp-basics-peers / lab-core-4-1-bgp-basics-peers
 *   - viz-core-4-2-bgp-attr-rr      / lab-core-4-2-bgp-attr-rr
 *   - viz-core-4-3-bgp-selection    / lab-core-4-3-bgp-selection
 *   - viz-core-4-4-mpbgp-evpn       / lab-core-4-4-mpbgp-evpn
 * 严格纯 ES5 语法（var + function）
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

  function onEl(root, selector, eventName, handler) {
    var el = root.querySelector(selector);
    if (el) el.addEventListener(eventName, handler);
  }

  function renderVizShell(containerEl, steps, current, svg, onChange) {
    var s = steps[current];
    var btns = "";
    var i;
    for (i = 0; i < steps.length; i++) {
      btns +=
        '<button type="button" class="btn-dark' +
        (i === current ? " active" : "") +
        '" data-step="' + i + '">' +
        escapeHtml(steps[i].shortLabel) +
        "</button>";
    }
    containerEl.innerHTML =
      '<div class="viz-box"><div class="viz-stage">' + svg + "</div>" +
      '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' +
      escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
      '<div class="viz-controls"><div class="viz-btn-group">' + btns + "</div>" +
      '<div class="viz-btn-group">' +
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
    onEl(containerEl, '[data-act="prev"]', "click", function () { if (current > 0) onChange(current - 1); });
    onEl(containerEl, '[data-act="next"]', "click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * C3-1 图解：viz-core-3-1-isis-net-levels（5 步）
   * ======================================================================== */
  regViz("viz-core-3-1-isis-net-levels", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. TLV 乐高积木",
        explain: "<strong>为什么运营商偏爱 IS-IS？</strong>它直接跑在<strong>二层数据链路层</strong>（不依赖 IPv4 头），并用 <strong>TLV（类型-长度-值）</strong> 乐高积木格式打包。想加 IPv6 或新业务？扣一块新积木上去就行！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. NET 三段拆解",
        explain: "<strong>10 秒看懂身份证：</strong><code>49.0001.0000.0000.0001.00</code> = ① <strong>Area ID</strong>（同区 L1 必须相同） + ② <strong>6 字节 System ID</strong>（全网绝对唯一） + ③ 固定结尾 <strong><code>00</code></strong>。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. Loopback 改写",
        explain: "<strong>防撞号小窍门：</strong>把环回口 IP <code>10.1.2.3</code> 每段左补零到 3 位 → <code>010001002003</code> → 每 4 位点一个点 → <strong><code>0100.0100.2003</code></strong>！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. L1 / L2 建邻铁律",
        explain: "<strong>边界画在“路由器身上”：</strong><strong>L1</strong> 只能跟<strong>同区</strong>的 L1/L1-2 建邻；<strong>L2</strong> 无视区域号跨区连成骨干；华为设备默认是双面联络官 <strong>L1-2</strong>！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. ATT=1 默认路由",
        explain: "<strong>小区居民怎么出远门？</strong>L1-2 连上其他区域的 L2 骨干后，会在 L1 LSP 里将 <strong>ATT 位置 1</strong>；L1 路由器收到后<strong>自动生成指向 L1-2 的默认路由 <code>0.0.0.0/0</code></strong>！"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS 二层封装与 TLV 积木结构">' +
          '<rect x="30" y="24" width="700" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="51" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">二层以太网帧头（直接跑在数据链路层，无需 IPv4 头！）</text>' +
          '<rect x="30" y="84" width="210" height="122" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="135" y="114" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">🧱 Type（类型）</text>' +
          '<text x="135" y="144" text-anchor="middle" fill="#7dd3fc" font-size="11.5">这块积木装的是什么？</text>' +
          '<text x="135" y="170" text-anchor="middle" fill="#cbd5e1" font-size="10.5">如: IPv4 / IPv6 / 区域号</text>' +
          '<rect x="275" y="84" width="210" height="122" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="380" y="114" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">📏 Length（长度）</text>' +
          '<text x="380" y="144" text-anchor="middle" fill="#6ee7b7" font-size="11.5">这块积木有多长？</text>' +
          '<text x="380" y="170" text-anchor="middle" fill="#cbd5e1" font-size="10.5">按字节精准指示边界</text>' +
          '<rect x="520" y="84" width="210" height="122" rx="11" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="625" y="114" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700">📦 Value（具体内容）</text>' +
          '<text x="625" y="144" text-anchor="middle" fill="#fde68a" font-size="11.5">真正要传递的数据</text>' +
          '<text x="625" y="170" text-anchor="middle" fill="#cbd5e1" font-size="10.5">升级新特性直接扣新积木!</text>' +
          '<text x="380" y="232" text-anchor="middle" fill="#94a3b8" font-size="11">提示：遇到不认识的新 TLV 积木，老设备可以直接按 Length 跳过不崩溃！</text>' +
          "</svg>"
        );
      }
      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS NET 地址三段解剖">' +
          '<rect x="44" y="24" width="672" height="58" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="61" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="800" font-family="ui-monospace, monospace">49.0001 . 0000.0000.0001 . 00</text>' +
          '<line x1="165" y1="82" x2="145" y2="118" stroke="#38bdf8" stroke-width="2.5" />' +
          '<line x1="380" y1="82" x2="380" y2="118" stroke="#10b981" stroke-width="2.5" />' +
          '<line x1="600" y1="82" x2="618" y2="118" stroke="#f59e0b" stroke-width="2.5" />' +
          '<rect x="34" y="120" width="218" height="106" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="143" y="146" text-anchor="middle" fill="#e0f2fe" font-size="13.5" font-weight="700">① Area ID (区域号)</text>' +
          '<text x="143" y="172" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">49.0001</text>' +
          '<text x="143" y="196" text-anchor="middle" fill="#cbd5e1" font-size="10.5">同区 L1 路由器必须一致</text>' +
          '<text x="143" y="213" text-anchor="middle" fill="#cbd5e1" font-size="10">49 代表常用私有地址空间</text>' +
          '<rect x="268" y="120" width="224" height="106" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="380" y="146" text-anchor="middle" fill="#d1fae5" font-size="13.5" font-weight="700">② System ID (身份证)</text>' +
          '<text x="380" y="172" text-anchor="middle" fill="#34d399" font-size="12" font-weight="700">0000.0000.0001</text>' +
          '<text x="380" y="196" text-anchor="middle" fill="#cbd5e1" font-size="10.5">固定 6 字节 · 全网唯一!</text>' +
          '<text x="380" y="213" text-anchor="middle" fill="#a7f3d0" font-size="10">撞号会导致邻居异常</text>' +
          '<rect x="508" y="120" width="218" height="106" rx="11" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="617" y="146" text-anchor="middle" fill="#fef3c7" font-size="13.5" font-weight="700">③ NSEL (固定后缀)</text>' +
          '<text x="617" y="172" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="700">00</text>' +
          '<text x="617" y="196" text-anchor="middle" fill="#cbd5e1" font-size="10.5">固定 1 字节</text>' +
          '<text x="617" y="213" text-anchor="middle" fill="#fde68a" font-size="10">IP 路由网络永远写死 00</text>' +
          "</svg>"
        );
      }
      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Loopback IP 改写为 System ID 推演">' +
          '<rect x="44" y="26" width="672" height="50" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="56" text-anchor="middle" fill="#7dd3fc" font-size="18" font-weight="700" font-family="ui-monospace, monospace">Loopback0 IP：10 . 1 . 2 . 3</text>' +
          '<text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">⬇ 第 1 步：每段左补零凑满 3 位</text>' +
          '<rect x="130" y="106" width="500" height="44" rx="9" fill="#0f172a" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="380" y="134" text-anchor="middle" fill="#6ee7b7" font-size="18" font-weight="700" font-family="ui-monospace, monospace">010   001   002   003  →  010001002003</text>' +
          '<text x="380" y="170" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">⬇ 第 2 步：每 4 位点一个小数点，前后拼上 Area 与 00</text>' +
          '<rect x="64" y="182" width="632" height="50" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="2.2" />' +
          '<text x="380" y="213" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="800" font-family="ui-monospace, monospace">49.0001.0100.0100.2003.00 ✅</text>' +
          "</svg>"
        );
      }
      var isAtt = idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS Level 分层与 ATT 置位">' +
        '<rect x="20" y="28" width="276" height="190" rx="12" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="5 4" />' +
        '<text x="158" y="52" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">Area 49.0001 (分部小区)</text>' +
        '<rect x="464" y="28" width="276" height="190" rx="12" fill="#0b1325" stroke="#10b981" stroke-dasharray="5 4" />' +
        '<text x="602" y="52" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">Area 49.0002 (总部骨干)</text>' +
        '<line x1="176" y1="126" x2="296" y2="126" stroke="' + (isAtt ? "#f59e0b" : "#38bdf8") + '" stroke-width="4" />' +
        '<text x="236" y="114" text-anchor="middle" fill="' + (isAtt ? "#fde68a" : "#93c5fd") + '" font-size="10.2" font-weight="700">' + (isAtt ? "LSP ATT=1 ⬇" : "L1 邻接 (同区)") + "</text>" +
        '<line x1="464" y1="126" x2="584" y2="126" stroke="#10b981" stroke-width="4" />' +
        '<text x="524" y="114" text-anchor="middle" fill="#6ee7b7" font-size="10.2" font-weight="700">L2 邻接 (跨区)</text>' +
        '<rect x="40" y="88" width="136" height="78" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="108" y="116" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R1 (Level-1)</text>' +
        '<text x="108" y="136" text-anchor="middle" fill="#93c5fd" font-size="10">只存本区 L1 地图</text>' +
        '<text x="108" y="154" text-anchor="middle" fill="#fde68a" font-size="9.8">' + (isAtt ? "自动生成 0.0.0.0/0 → R2" : "待收 ATT 默认路由") + "</text>" +
        '<rect x="296" y="76" width="168" height="102" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.6" />' +
        '<text x="380" y="104" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">R2 (Level-1-2)</text>' +
        '<text x="380" y="126" text-anchor="middle" fill="#e2e8f0" font-size="10.5">维护 L1 + L2 两本图</text>' +
        '<text x="380" y="146" text-anchor="middle" fill="' + (isAtt ? "#fde68a" : "#6ee7b7") + '" font-size="10" font-weight="700">' + (isAtt ? "ATT=1 已向 R1 通告!" : "华为默认角色就是 L1-2") + "</text>" +
        '<text x="380" y="164" text-anchor="middle" fill="#cbd5e1" font-size="9.5">连着其他区 L2 骨干</text>' +
        '<rect x="584" y="88" width="136" height="78" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="652" y="116" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R3 (Level-2)</text>' +
        '<text x="652" y="136" text-anchor="middle" fill="#6ee7b7" font-size="10">跨区骨干干线</text>' +
        '<text x="652" y="154" text-anchor="middle" fill="#cbd5e1" font-size="9.8">Area 不同也能建邻</text>' +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (nextIdx) {
        current = nextIdx;
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C3-1 实验：lab-core-3-1-isis-net-levels（3 任务）
   * ======================================================================== */
  regLab("lab-core-3-1-isis-net-levels", function (containerEl, onAllMissionsDone) {
    var state = {
      r2Net: "dup",
      r2Level: "l1",
      checked: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>IS-IS 边界路由器调试台：</strong>R2 左连 <code>Area 49.0001</code> 的 L1（R1），右连 <code>Area 49.0002</code> 的 L2（R3）。请调好 NET 地址与角色并点「🔍 检测邻居与 ATT」！",
      missions: [
        { done: false, text: "给 R2 配置合法且不与 R1 撞号的 NET 地址（Area `49.0001` + 唯一 System ID + `00`）。" },
        { done: false, text: "将 R2 角色改为 `Level-1-2`，同时打通左边 L1 与右边 L2 邻居。" },
        { done: false, text: "点击检测确认双边 `Up` 且 R1 自动收到 `ATT=1` 默认路由！" }
      ]
    };

    function updateMissions() {
      state.missions[0].done = state.r2Net === "ok";
      state.missions[1].done = state.r2Level === "l12";
      state.missions[2].done = state.checked && state.r2Net === "ok" && state.r2Level === "l12";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var netOk = state.r2Net === "ok";
      var l1Up = netOk && (state.r2Level === "l1" || state.r2Level === "l12");
      var l2Up = netOk && (state.r2Level === "l2" || state.r2Level === "l12");
      var allOk = l1Up && l2Up;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 212" role="img" aria-label="IS-IS NET 与 Level 建邻实验图">' +
        '<rect x="18" y="12" width="724" height="26" rx="7" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (allOk ? "🎉 双边邻居全 Up · R2 已向 R1 下发 ATT=1 默认路由 0.0.0.0/0！" : "诊断：L1=" + (l1Up ? "Up ✅" : "Down ❌") + "  |  L2=" + (l2Up ? "Up ✅" : "Down ❌")) +
        "</text>" +
        '<line x1="184" y1="122" x2="292" y2="122" stroke="' + (l1Up ? "#38bdf8" : "#ef4444") + '" stroke-width="4" ' + (l1Up ? "" : 'stroke-dasharray="6 4"') + " />" +
        '<line x1="468" y1="122" x2="576" y2="122" stroke="' + (l2Up ? "#10b981" : "#ef4444") + '" stroke-width="4" ' + (l2Up ? "" : 'stroke-dasharray="6 4"') + " />" +
        '<rect x="34" y="80" width="150" height="84" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="109" y="106" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1 (Level-1)</text>' +
        '<text x="109" y="127" text-anchor="middle" fill="#93c5fd" font-size="10">Area: 49.0001</text>' +
        '<text x="109" y="146" text-anchor="middle" fill="' + (allOk ? "#fde68a" : "#94a3b8") + '" font-size="9.5">' + (allOk ? "默认路由 → R2 ✅" : "无出小区默认路由") + "</text>" +
        '<rect x="292" y="68" width="176" height="108" rx="12" fill="#1e293b" stroke="' + (allOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R2 (边界路由)</text>' +
        '<text x="380" y="120" text-anchor="middle" fill="' + (netOk ? "#6ee7b7" : "#fca5a5") + '" font-size="9.8">' +
        (state.r2Net === "dup" ? "SysID 撞号 0001 ❌" : state.r2Net === "wrong-area" ? "Area 错配 49.0099 ❌" : "49.0001...0002.00 ✅") +
        "</text>" +
        '<text x="380" y="144" text-anchor="middle" fill="#fde68a" font-size="10.5">级别: ' + (state.r2Level === "l12" ? "Level-1-2 ✅" : state.r2Level === "l1" ? "仅 Level-1" : "仅 Level-2") + "</text>" +
        '<rect x="576" y="80" width="150" height="84" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="651" y="106" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R3 (Level-2)</text>' +
        '<text x="651" y="127" text-anchor="middle" fill="#6ee7b7" font-size="10">Area: 49.0002</text>' +
        '<text x="651" y="146" text-anchor="middle" fill="#cbd5e1" font-size="9.5">SysID: 0000.0000.0003</text>' +
        "</svg>"
      );
    }

    function buildCli() {
      var netStr = state.r2Net === "dup" ? "49.0001.0000.0000.0001.00  # ❌ 与 R1 撞号!" : state.r2Net === "wrong-area" ? "49.0099.0000.0000.0002.00  # ❌ Area 与 R1 不同!" : "49.0001.0000.0000.0002.00";
      var lvlStr = state.r2Level === "l1" ? "level-1" : state.r2Level === "l2" ? "level-2" : "level-1-2";
      return "[R2] isis 1\n[R2-isis-1] is-level " + lvlStr + "\n[R2-isis-1] network-entity " + netStr + "\n[R2-GigabitEthernet0/0/1] isis enable 1\n<R2> display isis peer";
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① R2 的 NET 地址</h4><select data-ctrl="net">' +
        '<option value="dup"' + (state.r2Net === "dup" ? " selected" : "") + ">49.0001...0001.00 (撞号!)</option>" +
        '<option value="wrong-area"' + (state.r2Net === "wrong-area" ? " selected" : "") + ">49.0099...0002.00 (Area错)</option>" +
        '<option value="ok"' + (state.r2Net === "ok" ? " selected" : "") + ">49.0001...0002.00 (正确)</option></select></div>" +
        '<div class="lab-ctrl-card"><h4>② R2 的 IS-IS 级别</h4><select data-ctrl="lvl">' +
        '<option value="l1"' + (state.r2Level === "l1" ? " selected" : "") + ">仅 Level-1</option>" +
        '<option value="l2"' + (state.r2Level === "l2" ? " selected" : "") + ">仅 Level-2</option>" +
        '<option value="l12"' + (state.r2Level === "l12" ? " selected" : "") + ">Level-1-2 (双面桥梁)</option></select></div>" +
        '<div class="lab-ctrl-card"><h4>③ 检测建邻状态</h4><button type="button" class="lab-ctrl-btn action" data-act="check">🔍 检测邻居与 ATT</button></div>' +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + "><summary>👀 查看华为 IS-IS 配置与查询命令</summary><pre class=\"cli-pre\">" + escapeHtml(buildCli()) + "</pre></details>";

      onEl(containerEl, '[data-ctrl="net"]', "change", function (e) { state.r2Net = e.target.value; state.checked = false; updateMissions(); render(); });
      onEl(containerEl, '[data-ctrl="lvl"]', "change", function (e) { state.r2Level = e.target.value; state.checked = false; updateMissions(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.r2Net === "dup") errs.push("❌ <strong>System ID 撞号：</strong>R2 和 R1 都用了 <code>0000.0000.0001</code>，邻居无法正常建立！");
        else if (state.r2Net === "wrong-area") errs.push("❌ <strong>Area ID 错配：</strong>R2 的 <code>49.0099</code> 和 R1 的 <code>49.0001</code> 不在同区，L1 建邻失败！");
        if (state.r2Level === "l1") errs.push("❌ <strong>连不上 R3：</strong>纯 Level-1 无法和 Level-2 建邻，请改为 <code>Level-1-2</code>。");
        else if (state.r2Level === "l2") errs.push("❌ <strong>连不上 R1：</strong>纯 Level-2 无法和 Level-1 建邻，请改为 <code>Level-1-2</code>。");
        if (errs.length === 0) {
          state.feedbackTone = "ok";
          state.feedbackHtml = "🎉 <strong>通关成功！</strong>R2 双边邻接全部 <code>Up</code>，同时作为 L1-2 连通骨干后向 R1 发出 <strong>ATT=1</strong>，R1 自动生成默认路由 <code>0.0.0.0/0</code> 指向 R2！";
        } else {
          state.feedbackTone = "err";
          state.feedbackHtml = errs.join("<br/>");
        }
        updateMissions();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C3-2 图解：viz-core-3-2-isis-dis-sync（5 步）
   * ======================================================================== */
  regViz("viz-core-3-2-isis-dis-sync", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 广播网需班长", explain: "<strong>为什么需要 DIS？</strong>广播网里 10 台路由器如果两两互发拓扑，会有 45 条连线！选出 <strong>DIS（指定中间系统）</strong> 生成虚拟「伪节点」，大家只连伪节点即可！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 抢占无备胎", explain: "<strong>脾气和 OSPF 相反：</strong>DIS 默认优先级 <code>64</code>，<strong>没有 BDIS 备份</strong>，新来一台优先级 <code>100</code> 的路由器会<strong>立刻抢占上位</strong>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 设 0 仍参选", explain: "<strong>考场大坑！</strong>在 OSPF 里优先级设 <code>0</code> 表示弃权；在 IS-IS 里设 <code>0</code> <strong>仍然参选</strong>——只是分数最低，打平就改比 <strong>MAC 地址</strong>！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. CSNP 发目录", explain: "<strong>第一步对账：</strong>DIS 每隔 <strong>10 秒</strong> 向广播网发送 <strong>CSNP（完全序列号报文）</strong>，内容就是完整地图目录 <code>#1, #2, #3</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. PSNP 补缺页", explain: "<strong>第二步补齐：</strong>成员 R2 核对发现少了 <code>LSP #3</code>，立刻发 <strong>PSNP（部分序列号报文）</strong> 索要，DIS 补发正文后全网完全同步！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx < 3) {
        var r3Win = idx >= 1;
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS DIS 选举与伪节点">' +
          '<rect x="26" y="16" width="708" height="32" rx="8" fill="' + (idx === 2 ? "#450a0a" : "#451a03") + '" stroke="' + (idx === 2 ? "#ef4444" : "#f59e0b") + '" />' +
          '<text x="380" y="37" text-anchor="middle" fill="#fef3c7" font-size="11.8" font-weight="700">' +
          (idx === 0 ? "📡 广播网段虚拟「伪节点」代表整条以太网，大幅精简拓扑" : idx === 1 ? "⚡ 新来 R3（优先级 100 > 64）直接抢占成为新 DIS（无 BDIS!）" : "⚠️ 注意：优先级设 0 依然参选！打平改比接口 MAC 地址大小") +
          "</text>" +
          '<line x1="150" y1="176" x2="610" y2="176" stroke="#38bdf8" stroke-width="4" />' +
          '<circle cx="380" cy="176" r="16" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="180" text-anchor="middle" fill="#e0f2fe" font-size="8.8" font-weight="700">伪节点</text>' +
          '<rect x="64" y="76" width="176" height="74" rx="10" fill="' + (!r3Win ? "#064e3b" : "#1e293b") + '" stroke="' + (!r3Win ? "#10b981" : "#64748b") + '" stroke-width="2" />' +
          '<text x="152" y="103" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (!r3Win ? "👑 R1 (DIS)" : "R1 (退位)") + "</text>" +
          '<text x="152" y="126" text-anchor="middle" fill="#cbd5e1" font-size="11">' + (idx === 2 ? "优先级: 0 (仍参选)" : "优先级: 64 (默认)") + "</text>" +
          '<rect x="292" y="76" width="176" height="74" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2" />' +
          '<text x="380" y="103" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">R2 (无 BDIS!)</text>' +
          '<text x="380" y="126" text-anchor="middle" fill="#94a3b8" font-size="11">' + (idx === 2 ? "优先级: 0 (MAC更大胜)" : "优先级: 64 (默认)") + "</text>" +
          '<rect x="520" y="70" width="180" height="82" rx="11" fill="' + (r3Win ? "#064e3b" : "#1e293b") + '" stroke="' + (r3Win ? "#10b981" : "#475569") + '" stroke-width="2.4" />' +
          '<text x="610" y="99" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">' + (r3Win ? "👑 新 DIS: R3" : "待接入 R3") + "</text>" +
          '<text x="610" y="123" text-anchor="middle" fill="#6ee7b7" font-size="11.2" font-weight="700">' + (idx === 2 ? "优先级: 0 (MAC最小)" : "优先级: 100") + "</text>" +
          '<text x="380" y="224" text-anchor="middle" fill="#cbd5e1" font-size="10.8">所有路由器之间在 IS-IS 广播网上都直接建立 Up 邻居关系！</text>' +
          "</svg>"
        );
      }
      var isReq = idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS CSNP 与 PSNP 两步同步">' +
        '<rect x="44" y="22" width="166" height="50" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="127" y="52" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">👑 DIS (班长)</text>' +
        '<line x1="127" y1="72" x2="127" y2="230" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +
        '<rect x="550" y="22" width="166" height="50" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="633" y="52" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 成员 R2</text>' +
        '<line x1="633" y1="72" x2="633" y2="230" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +
        '<line x1="127" y1="104" x2="628" y2="104" stroke="#10b981" stroke-width="3.5" />' +
        '<rect x="195" y="88" width="370" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="104" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">① CSNP (每 10s 广播): 完整目录 #1, #2, #3</text>' +
        (isReq
          ? '<line x1="633" y1="152" x2="132" y2="152" stroke="#f59e0b" stroke-width="3.5" />' +
            '<rect x="210" y="136" width="340" height="24" rx="12" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="152" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="700">② PSNP (部分清单): “我缺 LSP #3，补发我!”</text>' +
            '<line x1="127" y1="200" x2="628" y2="200" stroke="#38bdf8" stroke-width="3.5" />' +
            '<rect x="206" y="184" width="348" height="24" rx="12" fill="#0c4a6e" stroke="#38bdf8" />' +
            '<text x="380" y="200" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">③ DIS 补发 LSP #3 正文 → LSDB 完全同步 ✅</text>'
          : '<text x="380" y="168" text-anchor="middle" fill="#94a3b8" font-size="12">点击「下一步」查看 R2 发现缺页后如何用 PSNP 补齐！</text>') +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (n) { current = n; render(); });
    }
    render();
  });

  /* ========================================================================
   * C3-2 实验：lab-core-3-2-isis-dis-sync（3 任务）
   * ======================================================================== */
  regLab("lab-core-3-2-isis-dis-sync", function (containerEl, onAllMissionsDone) {
    var state = {
      r3Prio: "64",
      zeroTrap: "",
      synced: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>DIS 选举与同步实验台：</strong>当前 R1（64）是 DIS。请完成下面 3 个实操任务验证 IS-IS 的反常识脾气！",
      missions: [
        { done: false, text: "将 R3 的 `isis dis-priority` 调高至 `100`，亲眼验证抢占上位成为新 DIS。" },
        { done: false, text: "回答正确：把接口优先级设为 `0` 时，IS-IS 路由器是否仍参加 DIS 选举？" },
        { done: false, text: "点击触发 `CSNP → PSNP` 对账，帮助漏页的 R2 补齐 `LSP #3`！" }
      ]
    };

    function check() {
      state.missions[0].done = state.r3Prio === "100";
      state.missions[1].done = state.zeroTrap === "yes";
      state.missions[2].done = state.synced;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      var r3Wins = state.r3Prio === "100";
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' +
        '<svg class="viz-svg" viewBox="0 0 760 198" role="img" aria-label="DIS 抢占与同步实验面板">' +
        '<rect x="18" y="12" width="724" height="26" rx="7" fill="' + (r3Wins && state.synced ? "#064e3b" : "#1e293b") + '" stroke="' + (r3Wins && state.synced ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">当前 DIS: ' + (r3Wins ? "👑 R3 (优先级 100 抢占成功!)" : "R1 (默认 64)") + "  |  R2 LSDB: " + (state.synced ? "已补齐 #3 ✅" : "缺少 LSP #3 ⚠️") + "</text>" +
        '<rect x="34" y="60" width="210" height="114" rx="10" fill="' + (!r3Wins ? "#064e3b" : "#1e293b") + '" stroke="' + (!r3Wins ? "#10b981" : "#64748b") + '" stroke-width="2" />' +
        '<text x="139" y="92" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (!r3Wins ? "👑 R1 (DIS)" : "R1 (已退位)") + "</text>" +
        '<text x="139" y="120" text-anchor="middle" fill="#cbd5e1" font-size="11">优先级: 64</text>' +
        '<text x="139" y="148" text-anchor="middle" fill="#94a3b8" font-size="10">LSP: #1 #2 #3</text>' +
        '<rect x="275" y="60" width="210" height="114" rx="10" fill="#1e293b" stroke="' + (state.synced ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R2 (无 BDIS)</text>' +
        '<text x="380" y="120" text-anchor="middle" fill="#cbd5e1" font-size="11">优先级: 64</text>' +
        '<text x="380" y="148" text-anchor="middle" fill="' + (state.synced ? "#6ee7b7" : "#fde68a") + '" font-size="10.5" font-weight="700">' + (state.synced ? "LSP: #1 #2 #3 ✅" : "LSP: #1 #2 (缺 #3!)") + "</text>" +
        '<rect x="516" y="60" width="210" height="114" rx="10" fill="' + (r3Wins ? "#064e3b" : "#1e293b") + '" stroke="' + (r3Wins ? "#10b981" : "#475569") + '" stroke-width="2.2" />' +
        '<text x="621" y="92" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (r3Wins ? "👑 新 DIS: R3" : "R3") + "</text>" +
        '<text x="621" y="120" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">优先级: ' + state.r3Prio + "</text>" +
        '<text x="621" y="148" text-anchor="middle" fill="#94a3b8" font-size="10">LSP: #1 #2 #3</text>' +
        "</svg></div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① R3 的 DIS 优先级</h4><select data-ctrl="prio">' +
        '<option value="64"' + (state.r3Prio === "64" ? " selected" : "") + ">64 (默认，与 R1 打平)</option>" +
        '<option value="100"' + (state.r3Prio === "100" ? " selected" : "") + ">100 (抢占上位!)</option></select></div>" +
        '<div class="lab-ctrl-card"><h4>② 设优先级 0 仍参选吗？</h4><select data-ctrl="zero">' +
        '<option value=""' + (state.zeroTrap === "" ? " selected" : "") + ">请选择判断…</option>" +
        '<option value="no"' + (state.zeroTrap === "no" ? " selected" : "") + ">不参选（弃权）</option>" +
        '<option value="yes"' + (state.zeroTrap === "yes" ? " selected" : "") + '>仍参选（打平比 MAC）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ 触发数据库同步</h4><button type="button" class="lab-ctrl-btn action" data-act="sync">' + (state.synced ? "✅ LSDB 已同步" : "📨 发送 CSNP/PSNP 补齐") + "</button></div>" +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 查看华为 DIS 配置与 LSDB 命令</summary><pre class="cli-pre">[R3-GigabitEthernet0/0/1] isis dis-priority ' + state.r3Prio + '\n<R3> display isis peer\n<R2> display isis lsdb</pre></details>';

      onEl(containerEl, '[data-ctrl="prio"]', "change", function (e) {
        state.r3Prio = e.target.value;
        state.feedbackTone = state.r3Prio === "100" ? "ok" : "warn";
        state.feedbackHtml = state.r3Prio === "100" ? "✅ <strong>抢占成功！</strong>R3 优先级 <code>100 &gt; 64</code>，无需重启协议立刻夺得 DIS 席位！" : "⚠️ 已退回默认 64。";
        check(); render();
      });
      onEl(containerEl, '[data-ctrl="zero"]', "change", function (e) {
        state.zeroTrap = e.target.value;
        if (e.target.value === "yes") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>答对了！</strong>别被 OSPF 带偏——在 IS-IS 中优先级设为 <code>0</code> 依然参加 DIS 选举，只是数值最低！";
        } else if (e.target.value === "no") {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>踩到考场陷阱啦：</strong>只有 <strong>OSPF</strong> 设 0 才是弃权；<strong>IS-IS</strong> 设 0 仍然参选！";
        }
        check(); render();
      });
      onEl(containerEl, '[data-act="sync"]', "click", function () {
        state.synced = true;
        state.feedbackTone = "ok";
        state.feedbackHtml = "📨 <strong>两步同步完成！</strong>DIS 广播 <code>CSNP</code> 目录 → R2 发现缺 <code>#3</code> 回发 <code>PSNP</code> → DIS 补发 <code>LSP #3</code>，三台 LSDB 完全一致！";
        check(); render();
      });
    }
    render();
  });

  /* ========================================================================
   * C4-1 图解：viz-core-4-1-bgp-basics-peers（5 步）
   * ======================================================================== */
  regViz("viz-core-4-1-bgp-basics-peers", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. AS 自治系统", explain: "<strong>为什么需要 BGP？</strong>全球有 90 多万条路由，每家运营商划成一个 <strong>AS 自治系统</strong>（如电信 4134、私网 64512–65534），内部跑 IGP，跨 AS 全靠外交官 BGP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. TCP 179 专车", explain: "<strong>隔空牵手建邻：</strong>BGP 直接跑在可靠的 <strong>TCP 179</strong> 上，不用物理直连！推荐用稳定的 <code>LoopBack0</code> 建邻（IBGP 记得配 <code>connect-interface</code>，EBGP 再加 <code>ebgp-max-hop</code>）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. EBGP vs IBGP", explain: "<strong>两大防环铁律：</strong><strong>EBGP</strong> 跨 AS 必盖 <code>AS_Path</code> 戳防绕回；<strong>IBGP</strong> 靠「水平分割」防环——从 IBGP 学来的路由绝不再转给另一台 IBGP！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 下一跳黑洞!", explain: "<strong>新手 90% 踩坑现场：</strong>R1 把外网路由转给 IBGP 邻居 R2 时<strong>默认不改 Next_Hop</strong>（仍是 <code>202.100.1.1</code>）！R2 找不到这个公网 IP，路由变无效（无 <code>&gt;</code>）！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. next-hop-local", explain: "<strong>一行命令秒解：</strong>在边界 R1 上敲 <code>peer 2.2.2.2 next-hop-local</code>，把下一跳改成 R1 自己！R2 立刻标出 <code>*&gt;</code> 有效最优，全网秒通！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var isBlackhole = idx === 3;
      var isFixed = idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="BGP EBGP IBGP 与 next-hop-local 图解">' +
        '<rect x="20" y="34" width="190" height="178" rx="12" fill="#0b1325" stroke="#f59e0b" stroke-dasharray="5 4" />' +
        '<text x="115" y="58" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">AS 4134 (运营商 ISP)</text>' +
        '<rect x="242" y="34" width="498" height="178" rx="12" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="5 4" />' +
        '<text x="491" y="58" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">AS 65001 (企业内部网络)</text>' +
        '<line x1="184" y1="126" x2="274" y2="126" stroke="#f59e0b" stroke-width="4" />' +
        '<text x="229" y="112" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">EBGP (TCP 179)</text>' +
        '<line x1="424" y1="126" x2="546" y2="126" stroke="' + (isBlackhole ? "#ef4444" : "#10b981") + '" stroke-width="4" ' + (isBlackhole ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<text x="485" y="112" text-anchor="middle" fill="' + (isBlackhole ? "#fca5a5" : "#6ee7b7") + '" font-size="10" font-weight="700">' + (isFixed ? "Next_Hop=R1 ✅" : isBlackhole ? "NH=202.100.1.1 ❌" : "IBGP (TCP 179)") + "</text>" +
        '<rect x="44" y="88" width="140" height="76" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="114" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">ISP 路由器</text>' +
        '<text x="114" y="138" text-anchor="middle" fill="#fde68a" font-size="10">202.100.1.1</text>' +
        '<text x="114" y="154" text-anchor="middle" fill="#cbd5e1" font-size="9.3">203.0.113.0/24</text>' +
        '<rect x="274" y="84" width="150" height="84" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="349" y="112" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">边界 R1</text>' +
        '<text x="349" y="134" text-anchor="middle" fill="#93c5fd" font-size="9.8">Loop0: 1.1.1.1</text>' +
        '<text x="349" y="152" text-anchor="middle" fill="' + (isFixed ? "#6ee7b7" : "#cbd5e1") + '" font-size="9.5">' + (isFixed ? "已配 next-hop-local!" : "默认不改 Next_Hop") + "</text>" +
        '<rect x="546" y="84" width="170" height="84" rx="10" fill="#1e293b" stroke="' + (isBlackhole ? "#ef4444" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="631" y="112" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">内部 R2</text>' +
        '<text x="631" y="134" text-anchor="middle" fill="#93c5fd" font-size="9.8">Loop0: 2.2.2.2</text>' +
        '<text x="631" y="152" text-anchor="middle" fill="' + (isBlackhole ? "#fca5a5" : "#6ee7b7") + '" font-size="9.8" font-weight="700">' + (isBlackhole ? "无效! 无 > 标记 ❌" : isFixed ? "*> 最优已入表 ✅" : "IBGP 邻居") + "</text>" +
        '<text x="380" y="232" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' + (isBlackhole ? "排障口诀：看到路由却没 *> ，先查 Next_Hop 可不可达！" : "EBGP 默认 TTL=1，用 LoopBack 建 EBGP 必加 ebgp-max-hop 2！") + "</text>" +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (n) { current = n; render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-1 实验：lab-core-4-1-bgp-basics-peers（3 任务）
   * ======================================================================== */
  regLab("lab-core-4-1-bgp-basics-peers", function (containerEl, onAllMissionsDone) {
    var state = {
      srcLoop: false,
      ebgpHop: false,
      nhLocal: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>BGP 建邻排障台：</strong>现在 EBGP 卡在 Active、IBGP 源地址不匹配，且内部 R2 出现了下一跳黑洞。请逐项补齐配置！",
      missions: [
        { done: false, text: "启用 `connect-interface LoopBack0`，用稳定环回口建立 IBGP 邻居。" },
        { done: false, text: "启用 `ebgp-max-hop 2`，放宽跨环回口 EBGP 默认 TTL=1 限制。" },
        { done: false, text: "在边界 R1 开启 `next-hop-local`，让内部 R2 的路由变成 `*>` 最优！" }
      ]
    };

    function check() {
      state.missions[0].done = state.srcLoop;
      state.missions[1].done = state.ebgpHop;
      state.missions[2].done = state.nhLocal;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      var allOk = state.srcLoop && state.ebgpHop && state.nhLocal;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' +
        '<svg class="viz-svg" viewBox="0 0 760 190" role="img" aria-label="BGP 建邻排障状态面板">' +
        '<rect x="18" y="12" width="724" height="28" rx="8" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + (allOk ? "🎉 EBGP/IBGP 全部 Established · R2 路由表已出现 *> 最优!" : "状态体检：IBGP源=" + (state.srcLoop ? "OK" : "错") + "  |  EBGP跳数=" + (state.ebgpHop ? "OK" : "TTL=1卡死") + "  |  R2下一跳=" + (state.nhLocal ? "*>最优" : "不可达")) + "</text>" +
        '<rect x="34" y="64" width="210" height="100" rx="10" fill="#1e293b" stroke="' + (state.ebgpHop ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="139" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">EBGP (ISP ↔ R1)</text>' +
        '<text x="139" y="126" text-anchor="middle" fill="' + (state.ebgpHop ? "#6ee7b7" : "#fca5a5") + '" font-size="11" font-weight="700">' + (state.ebgpHop ? "Established ✅" : "Active (TTL=1 不足) ❌") + "</text>" +
        '<rect x="275" y="64" width="210" height="100" rx="10" fill="#1e293b" stroke="' + (state.srcLoop ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">IBGP (R1 ↔ R2)</text>' +
        '<text x="380" y="126" text-anchor="middle" fill="' + (state.srcLoop ? "#6ee7b7" : "#fde68a") + '" font-size="11" font-weight="700">' + (state.srcLoop ? "Established ✅" : "源 IP 不匹配 ⚠️") + "</text>" +
        '<rect x="516" y="64" width="210" height="100" rx="10" fill="#1e293b" stroke="' + (state.nhLocal ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="621" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R2 BGP 路由表</text>' +
        '<text x="621" y="126" text-anchor="middle" fill="' + (state.nhLocal ? "#6ee7b7" : "#fca5a5") + '" font-size="11" font-weight="700">' + (state.nhLocal ? "*> 203.0.113.0/24 ✅" : "无 *> (NH 不可达) ❌") + "</text>" +
        "</svg></div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① IBGP 环回源接口</h4><button type="button" class="lab-ctrl-btn' + (state.srcLoop ? " good" : " action") + '" data-act="src">' + (state.srcLoop ? "✅ LoopBack0 源已开启" : "开启 connect-interface") + "</button></div>" +
        '<div class="lab-ctrl-card"><h4>② EBGP 跨跳限制</h4><button type="button" class="lab-ctrl-btn' + (state.ebgpHop ? " good" : " action") + '" data-act="hop">' + (state.ebgpHop ? "✅ ebgp-max-hop 2 已开启" : "开启 ebgp-max-hop 2") + "</button></div>" +
        '<div class="lab-ctrl-card"><h4>③ R1 修改下一跳</h4><button type="button" class="lab-ctrl-btn' + (state.nhLocal ? " good" : " action") + '" data-act="nh">' + (state.nhLocal ? "✅ next-hop-local 已开启" : "开启 next-hop-local") + "</button></div>" +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 查看华为 BGP 建邻配置参考</summary><pre class="cli-pre">[R1] bgp 65001\n' +
        (state.ebgpHop ? " peer 202.100.1.1 ebgp-max-hop 2\n" : " # 待补: ebgp-max-hop 2\n") +
        (state.srcLoop ? " peer 2.2.2.2 connect-interface LoopBack0\n" : " # 待补: connect-interface LoopBack0\n") +
        (state.nhLocal ? " peer 2.2.2.2 next-hop-local\n" : " # 待补: next-hop-local\n") +
        "<R1> display bgp peer</pre></details>";

      onEl(containerEl, '[data-act="src"]', "click", function () { state.srcLoop = !state.srcLoop; state.feedbackTone = state.srcLoop ? "ok" : "warn"; state.feedbackHtml = state.srcLoop ? "✅ <strong>IBGP 源地址已锁定 LoopBack0！</strong>物理单线闪断也不会掉邻居。" : "⚠️ 已关闭 connect-interface。"; check(); render(); });
      onEl(containerEl, '[data-act="hop"]', "click", function () { state.ebgpHop = !state.ebgpHop; state.feedbackTone = state.ebgpHop ? "ok" : "warn"; state.feedbackHtml = state.ebgpHop ? "✅ <strong>EBGP TTL 已放宽到 2！</strong>环回口 EBGP 邻居瞬间达到 <code>Established</code>！" : "⚠️ 恢复默认 TTL=1。"; check(); render(); });
      onEl(containerEl, '[data-act="nh"]', "click", function () { state.nhLocal = !state.nhLocal; state.feedbackTone = state.nhLocal ? "ok" : "err"; state.feedbackHtml = state.nhLocal ? "🎉 <strong>路由黑洞已修复！</strong>R2 现在看到 Next_Hop 是 R1，路由成功标记为 <code>*&gt;</code> 装入 IP 路由表！" : "❌ 关闭后 R2 下一跳再次不可达！"; check(); render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-2 图解：viz-core-4-2-bgp-attr-rr（5 步）
   * ======================================================================== */
  regViz("viz-core-4-2-bgp-attr-rr", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 5 张属性贴纸", explain: "<strong>BGP 路径属性分工：</strong><code>PrefVal</code>（本机 ↑）、<code>Local_Pref</code>（全 AS ↑）、<code>AS_Path</code>（经手 AS ↓）、<code>Origin</code>（<code>i&gt;e&gt;?</code>）、<code>MED</code>（给邻国的回程报价 ↓）。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. Local_Pref 控出向", explain: "<strong>全公司统一换出口：</strong>把电信 R1 的 <code>Local_Pref</code> 调成 <code>200</code>（高于联通默认 <code>100</code>），该属性只在 AS 65001 内部传播，全公司员工出口齐刷刷走向电信！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. MED 控回程", explain: "<strong>吸引对面运营商进哪门：</strong>华为里用 <code>apply cost</code> 修改 MED，数值<strong>越小越优</strong>（如电信 <code>10</code> &lt; 联通 <code>200</code>），且默认只在同一相邻 AS 内比较。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 全互联爆炸", explain: "<strong>IBGP 水平分割痛点：</strong>6 台路由器需要 <code>6×5÷2 = 15</code> 对连线！50 台路由器竟要维护 <strong>1225 对</strong>蜘蛛网邻居，运维直接崩盘！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. RR + 双防环印章", explain: "<strong>传声筒 RR 救场：</strong>选 R3 当 RR，连线骤降到 <strong>5 条</strong>！反射时盖上 <code>Originator_ID</code>（记源头）和 <code>Cluster_List</code>（记簇号），见自己名字立刻丢弃防环！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var isMesh = idx === 3;
      var isRr = idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="BGP 路径属性与路由反射器 RR">' +
        '<rect x="18" y="20" width="356" height="210" rx="12" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="196" y="42" text-anchor="middle" fill="#93c5fd" font-size="11.8" font-weight="700">🏷️ BGP 路径属性（控制双向流量）</text>' +
        '<rect x="34" y="58" width="324" height="32" rx="7" fill="#1e293b" stroke="' + (idx === 0 ? "#38bdf8" : "#334155") + '" /><text x="48" y="79" fill="#e2e8f0" font-size="10.6">PrefVal (默认 0) · 越大越优 · 仅本机生效</text>' +
        '<rect x="34" y="96" width="324" height="32" rx="7" fill="' + (idx === 1 ? "#064e3b" : "#1e293b") + '" stroke="' + (idx === 1 ? "#10b981" : "#334155") + '" /><text x="48" y="117" fill="#e2e8f0" font-size="10.6">Local_Pref (默认 100) · 越大越优 · 全 AS 共享</text>' +
        '<rect x="34" y="134" width="324" height="32" rx="7" fill="#1e293b" stroke="#334155" /><text x="48" y="155" fill="#e2e8f0" font-size="10.6">AS_Path · 越短越优  |  Origin · i &gt; e &gt; ?</text>' +
        '<rect x="34" y="172" width="324" height="32" rx="7" fill="' + (idx === 2 ? "#451a03" : "#1e293b") + '" stroke="' + (idx === 2 ? "#f59e0b" : "#334155") + '" /><text x="48" y="193" fill="#e2e8f0" font-size="10.6">MED (默认 0) · 越小越优 · 华为命令 apply cost</text>' +
        '<rect x="394" y="20" width="348" height="210" rx="12" fill="#111827" stroke="' + (isMesh ? "#f43f5e" : isRr ? "#10b981" : "#334155") + '" stroke-width="1.8" />' +
        '<text x="568" y="42" text-anchor="middle" fill="#f8fafc" font-size="11.8" font-weight="700">' + (isRr ? "📡 RR 反射器：只需 5 条线 ✅" : isMesh ? "🕸️ 全互联：15 条蜘蛛网!" : "6 节点 IBGP 拓扑对比") + "</text>" +
        (isMesh
          ? '<g stroke="#f43f5e" stroke-width="1.4" opacity="0.8">' +
            '<line x1="568" y1="80" x2="462" y2="128" /><line x1="568" y1="80" x2="674" y2="128" /><line x1="568" y1="80" x2="486" y2="202" /><line x1="568" y1="80" x2="650" y2="202" /><line x1="568" y1="80" x2="568" y2="146" />' +
            '<line x1="462" y1="128" x2="674" y2="128" /><line x1="462" y1="128" x2="486" y2="202" /><line x1="462" y1="128" x2="650" y2="202" /><line x1="462" y1="128" x2="568" y2="146" />' +
            '<line x1="674" y1="128" x2="486" y2="202" /><line x1="674" y1="128" x2="650" y2="202" /><line x1="674" y1="128" x2="568" y2="146" />' +
            '<line x1="486" y1="202" x2="650" y2="202" /><line x1="486" y1="202" x2="568" y2="146" /><line x1="650" y1="202" x2="568" y2="146" /></g>'
          : '<g stroke="' + (isRr ? "#10b981" : "#475569") + '" stroke-width="' + (isRr ? 2.6 : 1.5) + '">' +
            '<line x1="568" y1="146" x2="568" y2="80" /><line x1="568" y1="146" x2="462" y2="128" /><line x1="568" y1="146" x2="674" y2="128" /><line x1="568" y1="146" x2="486" y2="202" /><line x1="568" y1="146" x2="650" y2="202" /></g>') +
        '<circle cx="568" cy="80" r="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="568" y="84" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">R1</text>' +
        '<circle cx="462" cy="128" r="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="462" y="132" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">R2</text>' +
        '<circle cx="674" cy="128" r="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="674" y="132" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">R4</text>' +
        '<circle cx="486" cy="202" r="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="486" y="206" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">R5</text>' +
        '<circle cx="650" cy="202" r="16" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="650" y="206" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">R6</text>' +
        '<circle cx="568" cy="146" r="22" fill="' + (isRr ? "#065f46" : "#1e293b") + '" stroke="' + (isRr ? "#10b981" : "#f59e0b") + '" stroke-width="2.5" />' +
        '<text x="568" y="150" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (isRr ? "RR" : "R3") + "</text>" +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (n) { current = n; render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-2 实验：lab-core-4-2-bgp-attr-rr（3 任务）
   * ======================================================================== */
  regLab("lab-core-4-2-bgp-attr-rr", function (containerEl, onAllMissionsDone) {
    var state = {
      lpTelecom: 100,
      rrEnabled: false,
      medTelecom: 100,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>AS 65001 双专线与 RR 实验台：</strong>调好 Local_Pref、开启 RR 反射器并下调 MED，实现全网出向回程全走电信！",
      missions: [
        { done: false, text: "将电信 R1 的 `Local_Pref` 调到 `200`（高于联通 `100`），统一全公司出向走电信。" },
        { done: false, text: "在核心 R3 上启用路由反射器（RR），破解 IBGP 水平分割黑洞。" },
        { done: false, text: "将电信方向 `MED` 降到 `10`（小于联通 `100`），诱导回程走电信！" }
      ]
    };

    function check() {
      state.missions[0].done = state.lpTelecom === 200;
      state.missions[1].done = state.rrEnabled;
      state.missions[2].done = state.medTelecom === 10;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      var lpOk = state.lpTelecom === 200;
      var medOk = state.medTelecom === 10;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' +
        '<svg class="viz-svg" viewBox="0 0 760 190" role="img" aria-label="BGP 双出口属性与 RR 实验面板">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + (lpOk && state.rrEnabled && medOk ? "#064e3b" : "#1e293b") + '" stroke="' + (lpOk && state.rrEnabled && medOk ? "#10b981" : "#334155") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + (lpOk && state.rrEnabled && medOk ? "🎉 满分通关：出向走电信(LP 200) + RR 同步 + 回程走电信(MED 10)！" : "体检：LP " + (lpOk ? "✅" : "⚠️") + "  |  RR " + (state.rrEnabled ? "✅" : "❌黑洞") + "  |  MED " + (medOk ? "✅" : "⚠️")) + "</text>" +
        '<rect x="18" y="54" width="232" height="120" rx="10" fill="#1e293b" stroke="' + (lpOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="134" y="88" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">出向 Local_Pref</text>' +
        '<text x="134" y="120" text-anchor="middle" fill="' + (lpOk ? "#6ee7b7" : "#fde68a") + '" font-size="11.5" font-weight="700">电信: ' + state.lpTelecom + " vs 联通: 100</text>" +
        '<rect x="264" y="54" width="232" height="120" rx="10" fill="#1e293b" stroke="' + (state.rrEnabled ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="380" y="88" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">核心 R3 (RR 反射)</text>' +
        '<text x="380" y="120" text-anchor="middle" fill="' + (state.rrEnabled ? "#6ee7b7" : "#fca5a5") + '" font-size="11" font-weight="700">' + (state.rrEnabled ? "已开启 ✅ 全员同步" : "关闭 ❌ R4/R5 黑洞") + "</text>" +
        '<rect x="510" y="54" width="232" height="120" rx="10" fill="#1e293b" stroke="' + (medOk ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="626" y="88" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">回程 MED (apply cost)</text>' +
        '<text x="626" y="120" text-anchor="middle" fill="' + (medOk ? "#6ee7b7" : "#93c5fd") + '" font-size="11.5" font-weight="700">电信: ' + state.medTelecom + " vs 联通: 100</text>" +
        "</svg></div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 电信 Local_Pref</h4><select data-ctrl="lp"><option value="100"' + (state.lpTelecom === 100 ? " selected" : "") + '>100 (默认打平)</option><option value="200"' + (state.lpTelecom === 200 ? " selected" : "") + '>200 (优选电信!)</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② 核心 R3 反射器</h4><button type="button" class="lab-ctrl-btn' + (state.rrEnabled ? " good" : " action") + '" data-act="rr">' + (state.rrEnabled ? "✅ RR 已开启" : "开启 peer reflect-client") + "</button></div>" +
        '<div class="lab-ctrl-card"><h4>③ 电信方向 MED</h4><select data-ctrl="med"><option value="100"' + (state.medTelecom === 100 ? " selected" : "") + '>100 (默认打平)</option><option value="10"' + (state.medTelecom === 10 ? " selected" : "") + '>10 (吸引回程!)</option></select></div>' +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 查看华为 BGP 属性与 RR 命令参考</summary><pre class="cli-pre">[R1-route-policy] apply local-preference ' + state.lpTelecom + '\n[R1-route-policy] apply cost ' + state.medTelecom + '\n[R3-bgp] ' + (state.rrEnabled ? "peer 4.4.4.4 reflect-client  # ✅" : "# 待开启 RR") + "</pre></details>";

      onEl(containerEl, '[data-ctrl="lp"]', "change", function (e) { state.lpTelecom = parseInt(e.target.value, 10); state.feedbackTone = state.lpTelecom === 200 ? "ok" : "warn"; state.feedbackHtml = state.lpTelecom === 200 ? "✅ <code>Local_Pref = 200</code> 会在全 AS 内传播，全公司统一走电信！" : "⚠️ 数值与联通打平。"; check(); render(); });
      onEl(containerEl, '[data-act="rr"]', "click", function () { state.rrEnabled = !state.rrEnabled; state.feedbackTone = state.rrEnabled ? "ok" : "err"; state.feedbackHtml = state.rrEnabled ? "✅ RR 开启并附带 <code>Originator_ID</code> 与 <code>Cluster_List</code> 防环，黑洞修复！" : "❌ 关闭后 R4/R5 再次收不到路由！"; check(); render(); });
      onEl(containerEl, '[data-ctrl="med"]', "change", function (e) { state.medTelecom = parseInt(e.target.value, 10); state.feedbackTone = state.medTelecom === 10 ? "ok" : "warn"; state.feedbackHtml = state.medTelecom === 10 ? "✅ <code>MED = 10</code> 越小越优，成功吸引对面运营商回程走电信！" : "⚠️ MED 偏大。"; check(); render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-3 图解：viz-core-4-3-bgp-selection（5 步）
   * ======================================================================== */
  regViz("viz-core-4-3-bgp-selection", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 第0关安检", explain: "<strong>Next_Hop 可达才是入场券！</strong>如果下一跳不可达，属性再高也没有 <code>*</code> 标记，直接丧失擂台 PK 资格！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 偏·本 (1~2关)", explain: "<strong>第 1 关 <code>PrefVal</code>（↑）→ 第 2 关 <code>Local_Pref</code>（↑）：</strong>只要本机偏好分出高下，立刻拍板！打平才看 Local_Pref！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 手·路 (3~4关)", explain: "<strong>第 3 关 本地起源 → 第 4 关 <code>AS_Path</code>（短）：</strong>前两关全平手才比本地起源，再平手就比谁经过的 AS 数量更少！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 起·中 (5~6关)", explain: "<strong>第 5 关 <code>Origin</code>（<code>i&gt;e&gt;?</code>）→ 第 6 关 <code>MED</code>（↓）：</strong>注意 MED 默认只在来自同一个相邻 AS 的路由之间比较！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 外·近 (7~8关)", explain: "<strong>第 7 关 <code>EBGP &gt; IBGP</code> → 第 8 关 IGP 开销（↓）：</strong>若还打平且配了 <code>maximum load-balancing</code> 则并行负载分担！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var rows = [
        { k: "0", n: "Next_Hop 可达 (*)", r: "入场前提" },
        { k: "1", n: "PrefVal (偏)", r: "越大越优 ↑" },
        { k: "2", n: "Local_Pref (本)", r: "越大越优 ↑" },
        { k: "3", n: "本地起源 (手)", r: "聚合>net>imp" },
        { k: "4", n: "AS_Path (路)", r: "越短越优 ↓" },
        { k: "5", n: "Origin (起)", r: "i > e > ?" },
        { k: "6", n: "MED (中)", r: "越小越优 ↓" },
        { k: "7", n: "EBGP > IBGP (外)", r: "外部优先" },
        { k: "8", n: "IGP 开销 (近)", r: "越小越优 ↓" }
      ];
      var hl = idx === 0 ? [0] : idx === 1 ? [1, 2] : idx === 2 ? [3, 4] : idx === 3 ? [5, 6] : [7, 8];
      var html = '<svg class="viz-svg" viewBox="0 0 760 258" role="img" aria-label="华为 BGP 选路黄金顺序">' +
        '<text x="380" y="24" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">口诀：「偏 · 本 · 手 · 路 · 起 · 中 · 外 · 近」（先分胜负立刻拍板！）</text>';
      var i;
      for (i = 0; i < rows.length; i++) {
        var col = i < 5 ? 0 : 1;
        var row = i < 5 ? i : i - 5;
        var x = col === 0 ? 28 : 396;
        var y = 40 + row * 42;
        var isHl = hl.indexOf(i) !== -1;
        html += '<rect x="' + x + '" y="' + y + '" width="336" height="34" rx="8" fill="' + (isHl ? "#064e3b" : "#1e293b") + '" stroke="' + (isHl ? "#10b981" : "#334155") + '" stroke-width="' + (isHl ? 2.4 : 1.2) + '" />' +
          '<text x="' + (x + 14) + '" y="' + (y + 22) + '" fill="' + (isHl ? "#ffffff" : "#cbd5e1") + '" font-size="11.5" font-weight="700">第 ' + rows[i].k + " 关 · " + rows[i].n + "</text>" +
          '<text x="' + (x + 322) + '" y="' + (y + 22) + '" text-anchor="end" fill="' + (isHl ? "#6ee7b7" : "#94a3b8") + '" font-size="10.8" font-weight="700">' + rows[i].r + "</text>";
      }
      html += "</svg>";
      return html;
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (n) { current = n; render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-3 实验：lab-core-4-3-bgp-selection（3 任务）
   * ======================================================================== */
  regLab("lab-core-4-3-bgp-selection", function (containerEl, onAllMissionsDone) {
    var state = {
      prefA: 0,
      lpA: 100,
      asA: 2,
      medA: 50,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>BGP 选路擂台裁判器！</strong>路线 B 固定为 <code>PrefVal=0, LP=150, AS_Path=3, MED=100</code>。请拨动路线 A 的参数完成 3 个夺冠挑战！",
      missions: [
        { done: false, text: "【挑战 1】保持 `PrefVal=0`，仅靠调高 `Local_Pref` 到 `200` 让路线 A 压过 B 夺冠。" },
        { done: false, text: "【挑战 2】调高 `PrefVal` 到 `50`（哪怕 `LP` 调回 `100`），验证第 1 关绝对碾压第 2 关！" },
        { done: false, text: "【挑战 3】把 `PrefVal=0`、`LP=150` 打平，靠更短 `AS_Path=1` 击败 B（长 3）！" }
      ]
    };

    function judge() {
      if (state.prefA !== 0) return { winner: "A", reason: "第 1 关 PrefVal (" + state.prefA + " > 0) 瞬间拍板!" };
      if (state.lpA !== 150) return state.lpA > 150 ? { winner: "A", reason: "第 2 关 Local_Pref (" + state.lpA + " > 150) 获胜!" } : { winner: "B", reason: "第 2 关 Local_Pref (150 > " + state.lpA + ") 获胜!" };
      if (state.asA !== 3) return state.asA < 3 ? { winner: "A", reason: "第 4 关 AS_Path 长度 (" + state.asA + " < 3) 获胜!" } : { winner: "B", reason: "第 4 关 AS_Path 长度 (3 < " + state.asA + ") 获胜!" };
      if (state.medA !== 100) return state.medA < 100 ? { winner: "A", reason: "第 6 关 MED (" + state.medA + " < 100) 获胜!" } : { winner: "B", reason: "第 6 关 MED (100 < " + state.medA + ") 获胜!" };
      return { winner: "B", reason: "前 6 关全平，继续比后续规则" };
    }

    function check() {
      if (state.prefA === 0 && state.lpA === 200) state.missions[0].done = true;
      if (state.prefA === 50 && state.lpA === 100) state.missions[1].done = true;
      if (state.prefA === 0 && state.lpA === 150 && state.asA === 1) state.missions[2].done = true;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      var res = judge();
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' +
        '<svg class="viz-svg" viewBox="0 0 760 184" role="img" aria-label="BGP 选路实时 PK 面板">' +
        '<rect x="18" y="10" width="724" height="30" rx="8" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🏆 当前冠军：路线 ' + res.winner + "（*>）  —  " + escapeHtml(res.reason) + "</text>" +
        '<rect x="28" y="58" width="336" height="110" rx="11" fill="' + (res.winner === "A" ? "#064e3b" : "#1e293b") + '" stroke="' + (res.winner === "A" ? "#10b981" : "#475569") + '" stroke-width="2.4" />' +
        '<text x="196" y="88" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">' + (res.winner === "A" ? "👑 *> 路线 A（可调）" : "* 路线 A（落败）") + "</text>" +
        '<text x="196" y="118" text-anchor="middle" fill="#cbd5e1" font-size="11.2">PrefVal=' + state.prefA + "  |  LP=" + state.lpA + "</text>" +
        '<text x="196" y="142" text-anchor="middle" fill="#cbd5e1" font-size="11.2">AS_Path长=' + state.asA + "  |  MED=" + state.medA + "</text>" +
        '<rect x="396" y="58" width="336" height="110" rx="11" fill="' + (res.winner === "B" ? "#064e3b" : "#1e293b") + '" stroke="' + (res.winner === "B" ? "#10b981" : "#475569") + '" stroke-width="2.4" />' +
        '<text x="564" y="88" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">' + (res.winner === "B" ? "👑 *> 路线 B（基准）" : "* 路线 B（落败）") + "</text>" +
        '<text x="564" y="118" text-anchor="middle" fill="#cbd5e1" font-size="11.2">PrefVal=0  |  LP=150</text>' +
        '<text x="564" y="142" text-anchor="middle" fill="#cbd5e1" font-size="11.2">AS_Path长=3  |  MED=100</text>' +
        "</svg></div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>路线 A：PrefVal</h4><select data-ctrl="pref"><option value="0"' + (state.prefA === 0 ? " selected" : "") + '>0</option><option value="50"' + (state.prefA === 50 ? " selected" : "") + '>50 (第1关绝杀!)</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>路线 A：Local_Pref</h4><select data-ctrl="lp"><option value="100"' + (state.lpA === 100 ? " selected" : "") + '>100</option><option value="150"' + (state.lpA === 150 ? " selected" : "") + '>150 (打平 B)</option><option value="200"' + (state.lpA === 200 ? " selected" : "") + '>200 (高于 B)</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>路线 A：AS_Path 长度</h4><select data-ctrl="as"><option value="1"' + (state.asA === 1 ? " selected" : "") + '>1 (短于 B)</option><option value="2"' + (state.asA === 2 ? " selected" : "") + '>2</option><option value="3"' + (state.asA === 3 ? " selected" : "") + '>3 (打平 B)</option></select></div>' +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 查看 display bgp routing-table 示例</summary><pre class="cli-pre"><R3> display bgp routing-table 203.0.113.0\n  *> 203.0.113.0/24  (冠军路线 ' + res.winner + ' — ' + escapeHtml(res.reason) + ")</pre></details>";

      onEl(containerEl, '[data-ctrl="pref"]', "change", function (e) { state.prefA = parseInt(e.target.value, 10); state.feedbackTone = "ok"; state.feedbackHtml = "⚖️ 已更新 <code>PrefVal = " + state.prefA + "</code>，" + judge().reason; check(); render(); });
      onEl(containerEl, '[data-ctrl="lp"]', "change", function (e) { state.lpA = parseInt(e.target.value, 10); state.feedbackTone = "ok"; state.feedbackHtml = "⚖️ 已更新 <code>Local_Pref = " + state.lpA + "</code>，" + judge().reason; check(); render(); });
      onEl(containerEl, '[data-ctrl="as"]', "change", function (e) { state.asA = parseInt(e.target.value, 10); state.feedbackTone = "ok"; state.feedbackHtml = "⚖️ 已更新 <code>AS_Path 长度 = " + state.asA + "</code>，" + judge().reason; check(); render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-4 图解：viz-core-4-4-mpbgp-evpn（5 步）
   * ======================================================================== */
  regViz("viz-core-4-4-mpbgp-evpn", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. MP-BGP 列车", explain: "<strong>一趟高铁挂多节车厢：</strong>底层 <code>TCP 179</code> 邻居只建一次，上面挂接 <code>ipv4-family</code>、<code>ipv6-family</code>、<code>vpnv4</code>、<strong><code>l2vpn-family evpn</code></strong> 四节车厢！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 传统二层痛点", explain: "<strong>云机房广播风暴：</strong>1 万台虚拟机随时搬家，如果靠传统交换机发广播盲找 MAC，全机房会被 ARP 泛洪淹没！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Type-2 身份证", explain: "<strong>Type-2（MAC/IP 路由）：</strong>Leaf-1 直接通过 BGP 把“VM-A 的 MAC+IP 在我这里”精准同步给所有叶交换机，彻底告别二层泛洪！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Type-3 点名册", explain: "<strong>Type-3（IMET 路由）：</strong>新上线的叶交换机（VTEP）互报隧道 IP，<strong>自动发现队友并建好 VXLAN 转发通道</strong>，免手工配置！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. Type-5 指路牌", explain: "<strong>Type-5（IP Prefix 路由）：</strong>把外部办公网或分支的网段前缀（如 <code>10.20.0.0/24</code>）带进云数据中心，打通跨网段三层通信！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="MP-BGP 与 EVPN Type-2/3/5 路由图解">' +
        '<rect x="24" y="18" width="712" height="44" rx="10" fill="#1e293b" stroke="' + (idx === 0 ? "#38bdf8" : "#475569") + '" stroke-width="2" />' +
        '<text x="380" y="45" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="700">🚆 底层复用同一条 TCP 179 会话（MP_REACH_NLRI / MP_UNREACH_NLRI 多协议车厢）</text>' +
        '<rect x="24" y="78" width="164" height="36" rx="8" fill="#0f172a" stroke="#475569" /><text x="106" y="101" text-anchor="middle" fill="#cbd5e1" font-size="11">IPv4 Unicast</text>' +
        '<rect x="206" y="78" width="164" height="36" rx="8" fill="#0f172a" stroke="#475569" /><text x="288" y="101" text-anchor="middle" fill="#cbd5e1" font-size="11">IPv6 Unicast</text>' +
        '<rect x="388" y="78" width="164" height="36" rx="8" fill="#0f172a" stroke="#475569" /><text x="470" y="101" text-anchor="middle" fill="#cbd5e1" font-size="11">VPNv4 专线</text>' +
        '<rect x="570" y="78" width="166" height="36" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="2.2" /><text x="653" y="101" text-anchor="middle" fill="#6ee7b7" font-size="11.2" font-weight="700">L2VPN EVPN ⭐</text>' +
        '<rect x="24" y="132" width="224" height="96" rx="11" fill="' + (idx === 2 ? "#064e3b" : "#1e293b") + '" stroke="' + (idx === 2 ? "#10b981" : "#334155") + '" stroke-width="2" />' +
        '<text x="136" y="160" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">Type-2 · MAC/IP</text>' +
        '<text x="136" y="186" text-anchor="middle" fill="#6ee7b7" font-size="11">虚拟机身份证</text>' +
        '<text x="136" y="210" text-anchor="middle" fill="#cbd5e1" font-size="10">消灭 ARP 泛洪风暴</text>' +
        '<rect x="268" y="132" width="224" height="96" rx="11" fill="' + (idx === 3 ? "#0c4a6e" : "#1e293b") + '" stroke="' + (idx === 3 ? "#38bdf8" : "#334155") + '" stroke-width="2" />' +
        '<text x="380" y="160" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">Type-3 · IMET</text>' +
        '<text x="380" y="186" text-anchor="middle" fill="#7dd3fc" font-size="11">隧道群点名册</text>' +
        '<text x="380" y="210" text-anchor="middle" fill="#cbd5e1" font-size="10">自动发现 VTEP 建隧道</text>' +
        '<rect x="512" y="132" width="224" height="96" rx="11" fill="' + (idx === 4 ? "#451a03" : "#1e293b") + '" stroke="' + (idx === 4 ? "#f59e0b" : "#334155") + '" stroke-width="2" />' +
        '<text x="624" y="160" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">Type-5 · IP Prefix</text>' +
        '<text x="624" y="186" text-anchor="middle" fill="#fde68a" font-size="11">网段指路牌</text>' +
        '<text x="624" y="210" text-anchor="middle" fill="#cbd5e1" font-size="10">传递外部三层网段前缀</text>' +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (n) { current = n; render(); });
    }
    render();
  });

  /* ========================================================================
   * C4-4 实验：lab-core-4-4-mpbgp-evpn（3 任务）
   * ======================================================================== */
  regLab("lab-core-4-4-mpbgp-evpn", function (containerEl, onAllMissionsDone) {
    var state = {
      evpnAf: false,
      matchMac: "",
      matchPrefix: "",
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml: "👋 <strong>云数据中心 EVPN 配对实验：</strong>开启 EVPN 地址族，并为两个典型云机房需求选出正确的 EVPN 路由类型！",
      missions: [
        { done: false, text: "激活 `l2vpn-family evpn` 地址族并启用邻居传递能力。" },
        { done: false, text: "为「虚拟机迁移同步 MAC/IP 位置」选对 EVPN 路由类型。" },
        { done: false, text: "为「传递外部办公网段前缀 `10.50.0.0/16`」选对 EVPN 路由类型！" }
      ]
    };

    function check() {
      state.missions[0].done = state.evpnAf;
      state.missions[1].done = state.matchMac === "t2";
      state.missions[2].done = state.matchPrefix === "t5";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;
      var allOk = state.evpnAf && state.matchMac === "t2" && state.matchPrefix === "t5";
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' +
        '<svg class="viz-svg" viewBox="0 0 760 170" role="img" aria-label="EVPN 路由类型配对面板">' +
        '<rect x="18" y="14" width="724" height="30" rx="8" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + (allOk ? "🎉 云数据中心 BGP EVPN 控制平面就绪！2传主机 / 3建隧道 / 5传网段！" : "状态：EVPN地址族 " + (state.evpnAf ? "✅" : "❌未开") + "  |  主机配对 " + (state.matchMac === "t2" ? "✅" : "⏳") + "  |  网段配对 " + (state.matchPrefix === "t5" ? "✅" : "⏳")) + "</text>" +
        '<rect x="34" y="64" width="214" height="84" rx="10" fill="#1e293b" stroke="' + (state.evpnAf ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="141" y="96" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">l2vpn-family evpn</text>' +
        '<text x="141" y="124" text-anchor="middle" fill="' + (state.evpnAf ? "#6ee7b7" : "#fde68a") + '" font-size="11">' + (state.evpnAf ? "peer enable ✅" : "未激活") + "</text>" +
        '<rect x="273" y="64" width="214" height="84" rx="10" fill="#1e293b" stroke="' + (state.matchMac === "t2" ? "#10b981" : "#475569") + '" stroke-width="2" />' +
        '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">VM 迁移同步 MAC/IP</text>' +
        '<text x="380" y="124" text-anchor="middle" fill="' + (state.matchMac === "t2" ? "#6ee7b7" : "#94a3b8") + '" font-size="11">' + (state.matchMac === "t2" ? "Type-2 ✅" : "待选择") + "</text>" +
        '<rect x="512" y="64" width="214" height="84" rx="10" fill="#1e293b" stroke="' + (state.matchPrefix === "t5" ? "#10b981" : "#475569") + '" stroke-width="2" />' +
        '<text x="619" y="96" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">外部网段 10.50.0.0/16</text>' +
        '<text x="619" y="124" text-anchor="middle" fill="' + (state.matchPrefix === "t5" ? "#6ee7b7" : "#94a3b8") + '" font-size="11">' + (state.matchPrefix === "t5" ? "Type-5 ✅" : "待选择") + "</text>" +
        "</svg></div>" +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 开启 EVPN 地址族</h4><button type="button" class="lab-ctrl-btn' + (state.evpnAf ? " good" : " action") + '" data-act="af">' + (state.evpnAf ? "✅ EVPN 已激活" : "开启 l2vpn-family evpn") + "</button></div>" +
        '<div class="lab-ctrl-card"><h4>② VM 迁移同步用哪类？</h4><select data-ctrl="mac"><option value=""' + (state.matchMac === "" ? " selected" : "") + '>请选择…</option><option value="t2"' + (state.matchMac === "t2" ? " selected" : "") + '>Type-2 (MAC/IP)</option><option value="t3"' + (state.matchMac === "t3" ? " selected" : "") + '>Type-3 (IMET)</option><option value="t5"' + (state.matchMac === "t5" ? " selected" : "") + '>Type-5 (IP Prefix)</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ 外部网段前缀用哪类？</h4><select data-ctrl="pfx"><option value=""' + (state.matchPrefix === "" ? " selected" : "") + '>请选择…</option><option value="t2"' + (state.matchPrefix === "t2" ? " selected" : "") + '>Type-2 (MAC/IP)</option><option value="t3"' + (state.matchPrefix === "t3" ? " selected" : "") + '>Type-3 (IMET)</option><option value="t5"' + (state.matchPrefix === "t5" ? " selected" : "") + '>Type-5 (IP Prefix)</option></select></div>' +
        "</div></div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 查看华为 BGP EVPN 配置命令</summary><pre class="cli-pre">[Leaf-1-bgp] l2vpn-family evpn\n' + (state.evpnAf ? " peer 10.0.0.2 enable\n peer 10.0.0.2 advertise irb\n" : " # 待激活 peer enable\n") + "<Leaf-1> display bgp evpn all routing-table</pre></details>";

      onEl(containerEl, '[data-act="af"]', "click", function () { state.evpnAf = !state.evpnAf; state.feedbackTone = state.evpnAf ? "ok" : "warn"; state.feedbackHtml = state.evpnAf ? "✅ EVPN 地址族已激活，邻居可以开始交换 Type-2/3/5 路由！" : "⚠️ 已关闭 EVPN 地址族。"; check(); render(); });
      onEl(containerEl, '[data-ctrl="mac"]', "change", function (e) { state.matchMac = e.target.value; state.feedbackTone = e.target.value === "t2" ? "ok" : "err"; state.feedbackHtml = e.target.value === "t2" ? "✅ <strong>精准配对！</strong><code>Type-2</code> 专门传递虚拟机 MAC 与 IP 地址位置。" : "❌ 记口诀：<code>2</code> 传主机 MAC/IP、<code>3</code> 自动发现 VTEP、<code>5</code> 传 IP 网段！"; check(); render(); });
      onEl(containerEl, '[data-ctrl="pfx"]', "change", function (e) { state.matchPrefix = e.target.value; state.feedbackTone = e.target.value === "t5" ? "ok" : "err"; state.feedbackHtml = e.target.value === "t5" ? "✅ <strong>精准配对！</strong><code>Type-5</code> 专门传递外部三层 IP 网段前缀。" : "❌ 记口诀：<code>2</code> 传主机 MAC/IP、<code>3</code> 自动发现 VTEP、<code>5</code> 传 IP 网段！"; check(); render(); });
    }
    render();
  });
})();
