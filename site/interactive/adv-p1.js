/* 数通小白成长营 — 阶段三 HCIP-Adv 批量补充互动组件 (Batch A: IGP 高级 & BGP 高级) */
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

  function onEl(root, selector, eventName, handler) {
    var el = root.querySelector(selector);
    if (el) {
      el.addEventListener(eventName, handler);
    }
  }

  function renderMissionListHtml(missions) {
    return (
      '<div class="lab-mission-list">' +
      missions
        .map(function (m) {
          return (
            '<div class="mission-item' +
            (m.done ? " done" : "") +
            '">' +
            '<span class="mission-check">' +
            (m.done ? "✅" : "⬜") +
            '</span>' +
            '<span>' +
            escapeHtml(m.text) +
            '</span>' +
            '</div>'
          );
        })
        .join("") +
      '</div>'
    );
  }

  /* ========================================================================
   * 图解 A1：viz-igp-prc-frr（PRC 树叶更新 + Auto FRR 50ms + IS-IS L2→L1 渗透）
   * ======================================================================== */
  function mountVizIgpPrcFrr(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. PRC 只算树叶",
        explain:
          "<strong>骨架没变，绝不推倒重画！</strong>末端新增一个办公网段 <code>10.5.5.0/24</code>（树叶）。开启 <strong>PRC（部分路由计算）</strong> 后，路由器直接把新叶子挂到原有 SPF 大树枝头，毫秒完成，CPU 几乎零波动！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. LFA Auto FRR 50ms",
        explain:
          "<strong>主路一灭，逃生路早就写好在芯片里！</strong>平时 <strong>LFA</strong> 已经确认备选邻居 R2 去往目标不会绕回 R1。当主光纤 R1—R3 熄灭，LPU 硬件芯片 <strong>50ms 内</strong>直接瞬切去 R2，不等大脑重算！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. OSPF FA 抄近道",
        explain:
          "<strong>FA（Forwarding Address）省下冤枉一跳：</strong>ASBR 把外网引入时，发现真正出口 R_EXT 和 R1 就在同一个局域网里！于是 5 类 LSA 里的 FA 直接填入 <code>R_EXT</code> 的 IP，R1 一步直达绝不多绕 ASBR！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. IS-IS L2→L1 渗透",
        explain:
          "<strong>治好双出口“瞎选门绕远路”：</strong>默认 L1 只拿到两条缺省路由 <code>0.0.0.0/0</code>；把骨干 L2 明细网段 <code>10.9.0.0/16</code> 渗透进 L1 后，分部 R1 一眼算出走右侧出口开销更小，从此直走最近大门！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="PRC 部分路由计算只重算叶子节点">' +
          '<rect x="26" y="18" width="708" height="28" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">⚡ 主干树干零变化 → 跳过全量 SPF，仅执行 PRC 局部挂载新树叶！</text>' +

          '<line x1="200" y1="126" x2="380" y2="126" stroke="#38bdf8" stroke-width="5" />' +
          '<line x1="380" y1="126" x2="540" y2="126" stroke="#38bdf8" stroke-width="5" />' +
          '<line x1="540" y1="126" x2="646" y2="126" stroke="#10b981" stroke-width="4" stroke-dasharray="6 4" />' +

          '<rect x="64" y="92" width="136" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="132" y="122" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R1 (根)</text>' +
          '<text x="132" y="142" text-anchor="middle" fill="#93c5fd" font-size="10">树干不变 ✅</text>' +

          '<rect x="312" y="92" width="136" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="122" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R2 (中枢)</text>' +
          '<text x="380" y="142" text-anchor="middle" fill="#93c5fd" font-size="10">跳过重算!</text>' +

          '<rect x="472" y="92" width="100" height="68" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="522" y="122" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R3</text>' +
          '<text x="522" y="142" text-anchor="middle" fill="#fde68a" font-size="10">挂载点</text>' +

          '<rect x="614" y="92" width="118" height="68" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="673" y="118" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">🍃 新网段</text>' +
          '<text x="673" y="140" text-anchor="middle" fill="#ffffff" font-size="10.5">10.5.5.0/24</text>' +

          '<rect x="26" y="194" width="708" height="32" rx="8" fill="#1e293b" stroke="#334155" />' +
          '<text x="380" y="214" text-anchor="middle" fill="#e2e8f0" font-size="11">搭配「智能定时器 Intelligent Timer」：首次变动毫秒级触发，频繁抖动自动退避防 CPU 烧满！</text>' +
          '</svg>'
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IP Auto FRR LFA 50毫秒逃生切换">' +
          '<rect x="26" y="18" width="708" height="28" rx="8" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">🛟 提前算好 LFA 无环备胎写进硬件 FIB → 主光纤刚灭，50ms 内直接走上路 R2!</text>' +

          '<line x1="164" y1="158" x2="596" y2="158" stroke="#ef4444" stroke-width="4" stroke-dasharray="8 6" />' +
          '<text x="380" y="178" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">✂️ 主链路光模块熄灭!</text>' +

          '<line x1="164" y1="138" x2="314" y2="86" stroke="#10b981" stroke-width="5" />' +
          '<line x1="446" y1="86" x2="596" y2="138" stroke="#10b981" stroke-width="5" />' +
          '<text x="220" y="96" fill="#6ee7b7" font-size="10.5" font-weight="700">⚡ 50ms 瞬切!</text>' +

          '<rect x="308" y="58" width="144" height="58" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R2 (LFA 备选)</text>' +
          '<text x="380" y="102" text-anchor="middle" fill="#a7f3d0" font-size="9.8">保证不绕回 R1 ✅</text>' +

          '<rect x="32" y="126" width="132" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="98" y="154" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R1 (源头)</text>' +
          '<text x="98" y="176" text-anchor="middle" fill="#93c5fd" font-size="9.8">FIB 预写主/备下一跳</text>' +

          '<rect x="596" y="126" width="132" height="68" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="662" y="154" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R3 (终点)</text>' +
          '<text x="662" y="176" text-anchor="middle" fill="#6ee7b7" font-size="9.8">业务零感知不断!</text>' +

          '<rect x="26" y="206" width="708" height="28" rx="7" fill="#111827" stroke="#334155" />' +
          '<text x="380" y="224" text-anchor="middle" fill="#cbd5e1" font-size="10.8">语音/视频会议甚至听不到 1 帧卡顿，控制平面随后再慢慢收尾重算新路由。</text>' +
          '</svg>'
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="OSPF 5类LSA Forwarding Address 抄近道示意图">' +
          '<rect x="36" y="42" width="688" height="162" rx="14" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="6 4" />' +
          '<text x="380" y="64" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="700">同一个广播网段（共享交换机）</text>' +

          '<rect x="64" y="102" width="144" height="66" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="136" y="132" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1 (内部)</text>' +
          '<text x="136" y="152" text-anchor="middle" fill="#93c5fd" font-size="10">收到 5 类 LSA</text>' +

          '<rect x="308" y="88" width="144" height="62" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="380" y="116" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">ASBR</text>' +
          '<text x="380" y="136" text-anchor="middle" fill="#cbd5e1" font-size="10">FA 填入 R_EXT IP!</text>' +

          '<rect x="552" y="102" width="144" height="66" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="624" y="132" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R_EXT (外网口)</text>' +
          '<text x="624" y="152" text-anchor="middle" fill="#a7f3d0" font-size="10">真正下一跳 10.0.0.3</text>' +

          '<path d="M 208 158 Q 380 206 552 158" fill="none" stroke="#10b981" stroke-width="4.5" />' +
          '<text x="380" y="190" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">✅ 按 FA=10.0.0.3 一步抄近道直达，少绕 ASBR 一跳!</text>' +

          '<text x="380" y="232" text-anchor="middle" fill="#cbd5e1" font-size="10.8">若 FA 为 0.0.0.0 则流量必须先绕给 ASBR，再被 ASBR 转给 R_EXT（产生次优路径）。</text>' +
          '</svg>'
        );
      }

      /* Step 4: IS-IS L2 -> L1 leaking */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IS-IS Level-2 到 Level-1 路由渗透消除绕远路">' +
        '<rect x="26" y="16" width="708" height="28" rx="8" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">🧭 路由渗透后：分部 R1 看清目标 10.9.0.0/16 真实开销，果断改走最近的右侧出口!</text>' +

        '<rect x="308" y="64" width="144" height="58" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="380" y="90" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1 (Level-1)</text>' +
        '<text x="380" y="109" text-anchor="middle" fill="#93c5fd" font-size="10">收到渗透明细 ✅</text>' +

        '<line x1="320" y1="122" x2="180" y2="164" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 4" />' +
        '<text x="208" y="138" fill="#94a3b8" font-size="10">总开销 120 (远!)</text>' +

        '<line x1="440" y1="122" x2="580" y2="164" stroke="#10b981" stroke-width="5" />' +
        '<text x="556" y="138" fill="#6ee7b7" font-size="10.5" font-weight="700">总开销 20 (近 ✅)</text>' +

        '<rect x="92" y="164" width="176" height="56" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="1.8" />' +
        '<text x="180" y="190" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">L1-2 左侧出口</text>' +
        '<text x="180" y="208" text-anchor="middle" fill="#94a3b8" font-size="9.8">离目标 10.9.0.0 远</text>' +

        '<rect x="492" y="164" width="176" height="56" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="580" y="190" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700">L1-2 右侧出口</text>' +
        '<text x="580" y="208" text-anchor="middle" fill="#a7f3d0" font-size="9.8">直连目标 10.9.0.0 ✅</text>' +
        '</svg>'
      );
    }

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, i) {
          return (
            '<button type="button" class="btn-dark' +
            (i === current ? " active" : "") +
            '" data-step="' +
            i +
            '">' +
            escapeHtml(s.shortLabel) +
            '</button>'
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        '  </div>' +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        '</span>' +
        step.explain +
        '</div>' +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        '>← 上一步</button>' +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        '>下一步 →</button>' +
        '      </div>' +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      onEl(containerEl, '[data-act="prev"]', "click", function () { if (current > 0) { current -= 1; render(); } });
      onEl(containerEl, '[data-act="next"]', "click", function () { if (current < steps.length - 1) { current += 1; render(); } });
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (var i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            render();
          });
        })(stepBtns[i]);
      }
    }

    render();
  }

  /* ========================================================================
   * 实验 A1：lab-frr-isis-leak（Auto FRR + 条件缺省 + IS-IS 路由渗透）
   * ======================================================================== */
  function mountLabFrrIsisLeak(containerEl, onAllMissionsDone) {
    var state = {
      frr: "off",
      defRoute: "always",
      leak: "off",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>金融级双出口调优开始！</strong>请开启 Auto FRR 实现 50ms 瞬切、选用更安全的条件缺省路由（防外网断了变黑洞），并开启 IS-IS L2→L1 路由渗透消除绕远路！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "开启 IP Auto FRR（LFA 提前准备无环备选下一跳）。" },
        { done: false, text: "将默认路由改为条件发布（不加 always，外网断线自动撤销防黑洞）。" },
        { done: false, text: "开启 IS-IS Level-2 向 Level-1 路由渗透，消除双出口绕远路并通过体检！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.frr === "on";
      state.missions[1].done = state.defRoute === "cond";
      state.missions[2].done =
        state.checked && state.frr === "on" && state.defRoute === "cond" && state.leak === "on";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var frrOk = state.frr === "on";
      var defOk = state.defRoute === "cond";
      var leakOk = state.leak === "on";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 198" role="img" aria-label="IGP 高级特性调优实时状态">' +
        '<rect x="18" y="14" width="724" height="26" rx="7" fill="' + (frrOk && defOk && leakOk ? "#064e3b" : "#1e293b") + '" stroke="' + (frrOk && defOk && leakOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="31" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (frrOk && defOk && leakOk
          ? "🎉 金融级 IGP 调优满分！50ms FRR 自愈 + 防黑洞缺省 + 最优渗透出口！"
          : "调整下方三项策略并点击「验证调优结果」") +
        '</text>' +

        '<rect x="28" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (frrOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="138" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">⚡ IP Auto FRR</text>' +
        '<text x="138" y="124" text-anchor="middle" fill="' + (frrOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">' +
        (frrOk ? "已开启 (50ms 瞬切 ✅)" : "关闭 (断线等重算!)") +
        '</text>' +
        '<text x="138" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">LFA 无环逃生下一跳</text>' +

        '<rect x="270" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (defOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🕳️ 默认路由发布</text>' +
        '<text x="380" y="124" text-anchor="middle" fill="' + (defOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11.5" font-weight="700">' +
        (defOk ? "条件发布 (防黑洞 ✅)" : "加了 always (黑洞风险!)") +
        '</text>' +
        '<text x="380" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">外网断线时自动撤销</text>' +

        '<rect x="512" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (leakOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="622" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🧭 IS-IS 路由渗透</text>' +
        '<text x="622" y="124" text-anchor="middle" fill="' + (leakOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">' +
        (leakOk ? "L2→L1 已开 (走近路 ✅)" : "未开 (双出口易绕远!)") +
        '</text>' +
        '<text x="622" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">明细开销透明下发</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      return (
        "# 华为 YunShan OS / VRP IGP 高级特性配置\n" +
        "ospf 1\n" +
        " frr\n" +
        (state.frr === "on" ? "  loop-free-alternate\n" : "  # 未启用 LFA Auto FRR\n") +
        (state.defRoute === "cond"
          ? " default-route-advertise\n"
          : " default-route-advertise always  # ⚠️ 外网断线仍会强发造成黑洞!\n") +
        "#\nisis 1\n" +
        (state.leak === "on"
          ? " import-route isis level-2 into level-1"
          : " # 尚未配置 L2 -> L1 路由渗透")
      );
    }

    function runCheck() {
      state.checked = true;
      var errs = [];
      if (state.frr !== "on") errs.push("❌ <strong>还没开 FRR：</strong>主光纤熄灭时要苦等控制平面重算，请开启 <code>loop-free-alternate</code> 实现 50ms 瞬切！");
      if (state.defRoute !== "cond") errs.push("⚠️ <strong>黑洞隐患：</strong>加了 <code>always</code> 会导致外网专线断掉后还把内网流量硬吸过来丢弃！请改成条件缺省（去掉 <code>always</code>）。");
      if (state.leak !== "on") errs.push("❌ <strong>双出口次优路径：</strong>请开启 <code>import-route isis level-2 into level-1</code> 让分部精准挑最近出口！");
      if (errs.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>金融级调优全部通关！</strong>50ms Auto FRR + 防黑洞条件缺省 + IS-IS L2→L1 路由渗透全部就绪！";
      } else {
        state.feedbackTone = state.frr !== "on" || state.leak !== "on" ? "err" : "warn";
        state.feedbackHtml = errs.join("<br/>");
      }
      updateMissionsAndCheck();
      render();
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        '  </div>' +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>① OSPF Auto FRR (LFA)</h4>' +
        '      <select data-ctrl="frr">' +
        '        <option value="off"' + (state.frr === "off" ? " selected" : "") + '>关闭（传统重算）</option>' +
        '        <option value="on"' + (state.frr === "on" ? " selected" : "") + '>开启 loop-free-alternate</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② 默认路由发布方式</h4>' +
        '      <select data-ctrl="def">' +
        '        <option value="always"' + (state.defRoute === "always" ? " selected" : "") + '>强制发布（带 always）</option>' +
        '        <option value="cond"' + (state.defRoute === "cond" ? " selected" : "") + '>条件发布（去掉 always）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ IS-IS L2→L1 路由渗透</h4>' +
        '      <select data-ctrl="leak">' +
        '        <option value="off"' + (state.leak === "off" ? " selected" : "") + '>关闭（仅缺省路由）</option>' +
        '        <option value="on"' + (state.leak === "on" ? " selected" : "") + '>开启 L2→L1 渗透</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证调优结果</button>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '>' +
        '  <summary>👀 展开查看当前配置对应的华为 CLI 命令</summary>' +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + '</pre>' +
        '</details>';

      onEl(containerEl, '[data-ctrl="frr"]', "change", function (e) { state.frr = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-ctrl="def"]', "change", function (e) { state.defRoute = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-ctrl="leak"]', "change", function (e) { state.leak = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  /* ========================================================================
   * 图解 A2：viz-bgp-community-rr（AS_Path 正则 + Community + ORF + 双 RR）
   * ======================================================================== */
  function mountVizBgpCommunityRr(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. AS_Path 正则拦截",
        explain:
          "<strong>拒当免费中转站：</strong>在发往联通运营商的出口策略里挂一条正则 <strong><code>^$</code></strong>（仅放行 AS_Path 为空的本地始发路由），把来自电信（<code>4134</code>）的路由彻底拦在家里！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. Community 便利贴",
        explain:
          "<strong>贴上 <code>no-export</code> 限制传播：</strong>路由贴上 <strong><code>no-export</code></strong> 后，可以在本 AS 内部的 IBGP 邻居间自由传递，但绝不允许越过国界发给任何外部 EBGP 运营商！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. ORF 源头按需推",
        explain:
          "<strong>别把整本 90 万条菜单寄给我：</strong>下游把自己的前缀过滤清单反向推给上游运营商（<strong>ORF</strong>），上游直接在出口只发送你要的那 50 条路由，带宽和 CPU 双省！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. 双 RR 双重防环锁",
        explain:
          "<strong>主备 RR 互备绝不绕圈：</strong>客户检查 <strong><code>Originator_ID</code></strong>（见自己名字就丢）；RR 检查 <strong><code>Cluster_List</code></strong>（见自家集群号就丢），两道锁把反射环路彻底锁死！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="AS_Path 正则过滤防免费中转示意图">' +
          '<rect x="28" y="86" width="150" height="76" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="103" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">电信 AS 4134</text>' +
          '<text x="103" y="138" text-anchor="middle" fill="#93c5fd" font-size="10">AS_Path: 4134 ...</text>' +

          '<line x1="178" y1="124" x2="290" y2="124" stroke="#38bdf8" stroke-width="3.5" />' +

          '<rect x="290" y="66" width="180" height="116" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🏢 我方 AS 65001</text>' +
          '<rect x="308" y="110" width="144" height="54" rx="8" fill="#064e3b" stroke="#34d399" />' +
          '<text x="380" y="131" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">出口正则: ^$</text>' +
          '<text x="380" y="150" text-anchor="middle" fill="#ffffff" font-size="9.8">仅放行本地始发!</text>' +

          '<line x1="470" y1="108" x2="582" y2="108" stroke="#10b981" stroke-width="4" />' +
          '<text x="526" y="96" text-anchor="middle" fill="#6ee7b7" font-size="9.8" font-weight="700">本地路由 ✅</text>' +
          '<line x1="470" y1="142" x2="582" y2="142" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4" />' +
          '<text x="526" y="160" text-anchor="middle" fill="#fca5a5" font-size="9.8" font-weight="700">4134 拦截 🛑</text>' +

          '<rect x="582" y="86" width="150" height="76" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="657" y="116" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">联通 AS 4837</text>' +
          '<text x="657" y="138" text-anchor="middle" fill="#fde68a" font-size="10">绝不免费中转</text>' +
          '</svg>'
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="BGP Community no-export 拦截示意">' +
          '<rect x="30" y="42" width="440" height="164" rx="14" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="6 4" />' +
          '<text x="250" y="66" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">本自治系统 AS 65001 (IBGP 内部)</text>' +

          '<rect x="56" y="102" width="144" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="128" y="130" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1 (源头)</text>' +
          '<text x="128" y="150" text-anchor="middle" fill="#fde68a" font-size="10">贴章: no-export</text>' +

          '<line x1="200" y1="136" x2="296" y2="136" stroke="#10b981" stroke-width="4" />' +
          '<text x="248" y="122" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="700">IBGP ✅ 可传</text>' +

          '<rect x="296" y="102" width="144" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="368" y="130" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R2 (AS 边界)</text>' +
          '<text x="368" y="150" text-anchor="middle" fill="#fca5a5" font-size="10">见章拦下!</text>' +

          '<line x1="440" y1="136" x2="578" y2="136" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="6 5" />' +
          '<text x="514" y="122" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="700">🛑 禁发 EBGP!</text>' +

          '<rect x="578" y="102" width="152" height="68" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="2" />' +
          '<text x="654" y="130" text-anchor="middle" fill="#fecaca" font-size="12.5" font-weight="700">外部 AS 65002</text>' +
          '<text x="654" y="150" text-anchor="middle" fill="#fca5a5" font-size="10">收不到此路由</text>' +
          '</svg>'
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="BGP ORF 反向推送前缀清单示意">' +
          '<rect x="44" y="74" width="210" height="104" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="149" y="106" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🌐 上游运营商</text>' +
          '<text x="149" y="130" text-anchor="middle" fill="#cbd5e1" font-size="10.5">手里 90 万条路由</text>' +
          '<text x="149" y="152" text-anchor="middle" fill="#6ee7b7" font-size="10">按清单只发 50 条!</text>' +

          '<line x1="506" y1="104" x2="258" y2="104" stroke="#38bdf8" stroke-width="3.5" />' +
          '<text x="380" y="92" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="700">① 反向推送前缀清单 (ORF send)</text>' +

          '<line x1="258" y1="150" x2="506" y2="150" stroke="#10b981" stroke-width="4.5" />' +
          '<text x="380" y="170" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">② 源头过滤 → 仅送 50 条所需路由 ✅</text>' +

          '<rect x="506" y="74" width="210" height="104" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="611" y="106" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">🏢 企业边界路由器</text>' +
          '<text x="611" y="130" text-anchor="middle" fill="#a7f3d0" font-size="10.5">带宽省 99.9%</text>' +
          '<text x="611" y="152" text-anchor="middle" fill="#d1fae5" font-size="10">CPU &amp; 内存清爽!</text>' +
          '</svg>'
        );
      }

      /* Step 4: Dual RR loop prevention */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="双 RR 集群 Originator_ID 与 Cluster_List 双重防环">' +
        '<rect x="190" y="20" width="380" height="114" rx="14" fill="#172554" stroke="#38bdf8" stroke-dasharray="6 4" />' +
        '<text x="380" y="42" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="700">同集群高可用 (Cluster_ID = 1.1.1.1)</text>' +

        '<rect x="218" y="54" width="136" height="62" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="286" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">RR1 (主反射)</text>' +
        '<text x="286" y="100" text-anchor="middle" fill="#6ee7b7" font-size="9.5">追加 Cluster 1.1.1.1</text>' +

        '<line x1="354" y1="85" x2="406" y2="85" stroke="#ef4444" stroke-width="3" stroke-dasharray="5 4" />' +
        '<text x="380" y="75" text-anchor="middle" fill="#fca5a5" font-size="9.2" font-weight="700">撞ID丢弃!</text>' +

        '<rect x="406" y="54" width="136" height="62" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="474" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">RR2 (备反射)</text>' +
        '<text x="474" y="100" text-anchor="middle" fill="#fde68a" font-size="9.5">查 Cluster_List</text>' +

        '<line x1="286" y1="116" x2="360" y2="170" stroke="#38bdf8" stroke-width="3" />' +
        '<line x1="474" y1="116" x2="400" y2="170" stroke="#38bdf8" stroke-width="3" />' +

        '<rect x="274" y="166" width="212" height="62" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="380" y="192" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">Client 客户路由器</text>' +
        '<text x="380" y="212" text-anchor="middle" fill="#cbd5e1" font-size="9.8">查 Originator_ID 防反射回自己!</text>' +
        '</svg>'
      );
    }

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, i) {
          return (
            '<button type="button" class="btn-dark' +
            (i === current ? " active" : "") +
            '" data-step="' +
            i +
            '">' +
            escapeHtml(s.shortLabel) +
            '</button>'
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        '  </div>' +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        '</span>' +
        step.explain +
        '</div>' +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        '>← 上一步</button>' +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        '>下一步 →</button>' +
        '      </div>' +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      onEl(containerEl, '[data-act="prev"]', "click", function () { if (current > 0) { current -= 1; render(); } });
      onEl(containerEl, '[data-act="next"]', "click", function () { if (current < steps.length - 1) { current += 1; render(); } });
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (var i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            render();
          });
        })(stepBtns[i]);
      }
    }

    render();
  }

  /* ========================================================================
   * 实验 A2：lab-bgp-regex-orf（AS_Path 正则 + Community + ORF + RR 防环）
   * ======================================================================== */
  function mountLabBgpRegexOrf(containerEl, onAllMissionsDone) {
    var state = {
      regex: "all",
      comm: "none",
      orf: "off",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>跨国 BGP 策略实验台！</strong>请配好防止免费中转的正则、给内部客户路由贴上“不出 AS”标签，并开启 ORF 让上游源头减负！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "选择只放行本 AS 始发路由的 AS_Path 正则（^$）。" },
        { done: false, text: "为不想传出公网的内部路由贴上 Community: no-export。" },
        { done: false, text: "开启 ORF 按需推送前缀清单（capability-advertise orf），点击验证通关！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.regex === "local";
      state.missions[1].done = state.comm === "no-export";
      state.missions[2].done =
        state.checked && state.regex === "local" && state.comm === "no-export" && state.orf === "on";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var rxOk = state.regex === "local";
      var cmOk = state.comm === "no-export";
      var ofOk = state.orf === "on";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 198" role="img" aria-label="BGP 高级策略实时检测台">' +
        '<rect x="18" y="14" width="724" height="26" rx="7" fill="' + (rxOk && cmOk && ofOk ? "#064e3b" : "#1e293b") + '" stroke="' + (rxOk && cmOk && ofOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="31" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (rxOk && cmOk && ofOk
          ? "🎉 BGP 高级策略全部通关！防中转 + 防泄露 + 源头省带宽！"
          : "调整三项 BGP 高级策略并点击「验证 BGP 策略」") +
        '</text>' +

        '<rect x="28" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (rxOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="138" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔎 AS_Path 正则</text>' +
        '<text x="138" y="124" text-anchor="middle" fill="' + (rxOk ? "#6ee7b7" : "#fca5a5") + '" font-size="12" font-weight="700">' +
        (state.regex === "local" ? "^$ (仅本地始发 ✅)" : state.regex === "as100" ? "^100_ (错放运营商!)" : ".* (危险!全转发)") +
        '</text>' +
        '<text x="138" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">杜绝帮别家免费中转</text>' +

        '<rect x="270" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (cmOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🏷️ Community 标签</text>' +
        '<text x="380" y="124" text-anchor="middle" fill="' + (cmOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11.5" font-weight="700">' +
        (state.comm === "no-export" ? "no-export (✅ 不出 AS)" : state.comm === "no-adv" ? "no-advertise (太狠!)" : "无标签 (可能泄露)") +
        '</text>' +
        '<text x="380" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">本 AS 可传，禁发 EBGP</text>' +

        '<rect x="512" y="62" width="220" height="114" rx="11" fill="#1e293b" stroke="' + (ofOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="622" y="92" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">✂️ BGP ORF</text>' +
        '<text x="622" y="124" text-anchor="middle" fill="' + (ofOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">' +
        (ofOk ? "已开启 (源头过滤 ✅)" : "关闭 (收 90 万条废路由)") +
        '</text>' +
        '<text x="622" y="152" text-anchor="middle" fill="#94a3b8" font-size="9.8">省下跨城专线与 CPU</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      var rxStr = state.regex === "local" ? "^$" : state.regex === "as100" ? "^100_" : ".*";
      var cmStr = state.comm === "no-export" ? " apply community no-export\n" : state.comm === "no-adv" ? " apply community no-advertise\n" : " # 未贴 Community 标签\n";
      return (
        "# 华为 YunShan OS / VRP BGP 高级策略配置\n" +
        "ip as-path-filter ONLY_LOCAL permit " + rxStr + "\n#\n" +
        "route-policy SET_COMM permit node 10\n" + cmStr + "#\n" +
        "bgp 65001\n" +
        " peer 10.0.12.1 advertise-community\n" +
        (state.orf === "on"
          ? " peer 202.100.1.1 capability-advertise orf ip-prefix send"
          : " # 尚未开启 ORF 按需推送")
      );
    }

    function runCheck() {
      state.checked = true;
      var errs = [];
      if (state.regex !== "local") {
        errs.push("❌ <strong>AS_Path 正则不对：</strong>只放行本 AS 始发路由必须用 <code>^$</code>（空路径），否则可能帮两家运营商免费中转流量！");
      }
      if (state.comm === "none") {
        errs.push("❌ <strong>未贴 Community：</strong>内部路由可能会被误发给外部运营商！");
      } else if (state.comm === "no-adv") {
        errs.push("⚠️ <strong><code>no-advertise</code> 太狠啦：</strong>连本 AS 内部的 IBGP 邻居都收不到了！需求是「本 AS 内可传、不出公网」，请选 <code>no-export</code>。");
      }
      if (state.orf !== "on") {
        errs.push("❌ <strong>还没开 ORF：</strong>开启 <code>capability-advertise orf ip-prefix send</code> 让上游只推你需要的前缀！");
      }
      if (errs.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>BGP 高级实验全部通关！</strong>正则 <code>^$</code> 防免费中转、<code>no-export</code> 防泄露、<code>ORF</code> 让上游源头减负，专业度拉满！";
      } else {
        state.feedbackTone = state.regex !== "local" || state.orf !== "on" || state.comm === "none" ? "err" : "warn";
        state.feedbackHtml = errs.join("<br/>");
      }
      updateMissionsAndCheck();
      render();
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        '  </div>' +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>① 出口 AS_Path 正则</h4>' +
        '      <select data-ctrl="rx">' +
        '        <option value="all"' + (state.regex === "all" ? " selected" : "") + '>.*（放行所有路由）</option>' +
        '        <option value="as100"' + (state.regex === "as100" ? " selected" : "") + '>^100_（来自 AS 100）</option>' +
        '        <option value="local"' + (state.regex === "local" ? " selected" : "") + '>^$（仅本地始发）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② Community 团体标签</h4>' +
        '      <select data-ctrl="comm">' +
        '        <option value="none"' + (state.comm === "none" ? " selected" : "") + '>不贴标签</option>' +
        '        <option value="no-adv"' + (state.comm === "no-adv" ? " selected" : "") + '>no-advertise（谁都不传）</option>' +
        '        <option value="no-export"' + (state.comm === "no-export" ? " selected" : "") + '>no-export（不出本 AS）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ BGP ORF 源头过滤</h4>' +
        '      <select data-ctrl="orf">' +
        '        <option value="off"' + (state.orf === "off" ? " selected" : "") + '>关闭 ORF</option>' +
        '        <option value="on"' + (state.orf === "on" ? " selected" : "") + '>开启 ORF send</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证 BGP 策略</button>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '>' +
        '  <summary>👀 展开查看当前配置对应的华为 CLI 命令</summary>' +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + '</pre>' +
        '</details>';

      onEl(containerEl, '[data-ctrl="rx"]', "change", function (e) { state.regex = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-ctrl="comm"]', "change", function (e) { state.comm = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-ctrl="orf"]', "change", function (e) { state.orf = e.target.value; state.checked = false; updateMissionsAndCheck(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  regViz("viz-igp-prc-frr", mountVizIgpPrcFrr);
  regViz("viz-bgp-community-rr", mountVizBgpCommunityRr);
  regLab("lab-frr-isis-leak", mountLabFrrIsisLeak);
  regLab("lab-bgp-regex-orf", mountLabBgpRegexOrf);
})();
