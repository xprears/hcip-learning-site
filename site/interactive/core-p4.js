/* 数通小白成长营 — 阶段二 HCIP-Core 批量补充互动组件 (Batch A: IP 组播 & IPv6) */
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
   * 图解 C4-1：viz-igmp-pim-rpf（带宽账本 + IGMP Snooping + PIM-SM RP + RPF）
   * ======================================================================== */
  function mountVizIgmpPimRpf(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. 单播 vs 组播账本",
        explain:
          "<strong>1000 人同时看 10Mbps 直播：</strong>单播服务器要硬挤出 <strong>10 Gbps</strong>（直接卡死！）；而组播服务器只需往频道 <code>239.1.1.1</code> 发 <strong>1 份 10Mbps 视频流</strong>，沿途路由器到分叉路口再按需复制一份，主干带宽瞬间省下 99.9%！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. IGMP + Snooping",
        explain:
          "<strong>报名加群不扰民：</strong>观众 PC-A 发 <strong>IGMPv2 Report</strong> 喊“我要看 <code>239.1.1.1</code>！”，交换机开 <strong>IGMP Snooping</strong> 偷听到后记在表里，只把高清视频发给 PC-A，旁边的办公 PC-B 丝毫不受干扰！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. PIM-SM 集合点 RP",
        explain:
          "<strong>观众与源在中央广场 RP 汇合：</strong>直播源把视频注册给 <strong>RP（集合点）</strong>，观众网关也向 RP 发 Join 拉流，拼成共享树 <strong>RPT</strong>；随后网关发现更近的直连路径，还能切到源最短树 <strong>SPT</strong>！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. RPF 逆向防环检查",
        explain:
          "<strong>组播防环铁闸：</strong>R3 查单播路由表得知去往源 <code>10.1.1.1</code> 的最优口是 <strong><code>G0/0/1</code></strong>。从 <code>G0/0/1</code> 进来的包 → <strong>✅ RPF 通过放行</strong>；从绕路背面 <code>G0/0/2</code> 进来的包 → <strong>🛑 RPF 失败当场丢弃！</strong>"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="单播与组播千人直播带宽对比">' +
          '<rect x="24" y="24" width="340" height="206" rx="12" fill="#450a0a" stroke="#ef4444" stroke-width="2" />' +
          '<text x="194" y="54" text-anchor="middle" fill="#fecaca" font-size="14" font-weight="700">❌ 单播 (Unicast) · 1000 人直播</text>' +
          '<text x="194" y="88" text-anchor="middle" fill="#f8fafc" font-size="12">服务器给每人单独复制 1 份流</text>' +
          '<rect x="64" y="106" width="260" height="44" rx="9" fill="#7f1d1d" stroke="#f87171" />' +
          '<text x="194" y="133" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800">1000 × 10Mbps = 10 Gbps!</text>' +
          '<text x="194" y="178" text-anchor="middle" fill="#fca5a5" font-size="11">服务器网卡 &amp; 骨干线瞬间挤爆瘫痪</text>' +
          '<text x="194" y="200" text-anchor="middle" fill="#fecaca" font-size="10.5">（越多人看，卡得越惨）</text>' +

          '<rect x="396" y="24" width="340" height="206" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="566" y="54" text-anchor="middle" fill="#a7f3d0" font-size="14" font-weight="700">✅ 组播 (Multicast) · 1000 人直播</text>' +
          '<text x="566" y="88" text-anchor="middle" fill="#f8fafc" font-size="12">只发 1 份到 239.1.1.1，路口按需分叉</text>' +
          '<rect x="436" y="106" width="260" height="44" rx="9" fill="#047857" stroke="#34d399" />' +
          '<text x="566" y="133" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="800">1 × 10Mbps = 仅 10 Mbps!</text>' +
          '<text x="566" y="178" text-anchor="middle" fill="#6ee7b7" font-size="11">省下 99.9% 干线带宽 · 零冗余流量</text>' +
          '<text x="566" y="200" text-anchor="middle" fill="#d1fae5" font-size="10.5">（没点播的人完全不受打扰）</text>' +
          '</svg>'
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="IGMP 加群与交换机 IGMP Snooping 精准分发">' +
          '<rect x="26" y="88" width="144" height="80" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="98" y="118" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌐 组播网关 R1</text>' +
          '<text x="98" y="140" text-anchor="middle" fill="#6ee7b7" font-size="10.5">定期发 IGMP Query</text>' +
          '<text x="98" y="156" text-anchor="middle" fill="#cbd5e1" font-size="9.5">（频道 239.1.1.1）</text>' +

          '<line x1="170" y1="128" x2="274" y2="128" stroke="#10b981" stroke-width="4.5" />' +

          '<rect x="274" y="68" width="212" height="120" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 接入交换机 SW1</text>' +
          '<rect x="292" y="110" width="176" height="60" rx="8" fill="#0f172a" stroke="#38bdf8" />' +
          '<text x="380" y="130" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="700">🦻 IGMP Snooping 已开启</text>' +
          '<text x="380" y="149" text-anchor="middle" fill="#6ee7b7" font-size="10">239.1.1.1 → 仅 G0/0/1</text>' +
          '<text x="380" y="163" text-anchor="middle" fill="#94a3b8" font-size="9.5">（G0/0/2 没报名，绝不乱发）</text>' +

          '<line x1="486" y1="104" x2="578" y2="74" stroke="#10b981" stroke-width="4.5" />' +
          '<line x1="486" y1="152" x2="578" y2="184" stroke="#475569" stroke-width="2" stroke-dasharray="5 4" />' +

          '<rect x="578" y="38" width="156" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="656" y="66" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 PC-A (观众)</text>' +
          '<text x="656" y="88" text-anchor="middle" fill="#a7f3d0" font-size="10">Report 加群 → ✅ 收到直播</text>' +

          '<rect x="578" y="148" width="156" height="72" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.6" />' +
          '<text x="656" y="176" text-anchor="middle" fill="#94a3b8" font-size="12.5" font-weight="700">💻 PC-B (办公)</text>' +
          '<text x="656" y="198" text-anchor="middle" fill="#64748b" font-size="10">未点播 → 0 垃圾流量</text>' +
          '</svg>'
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="PIM-SM RP 集合点与 RPT/SPT 切换图">' +
          '<rect x="28" y="96" width="144" height="74" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="100" y="125" text-anchor="middle" fill="#fef3c7" font-size="12.5" font-weight="700">📹 直播源 S</text>' +
          '<text x="100" y="147" text-anchor="middle" fill="#cbd5e1" font-size="10.2">10.1.1.1 → 239.1.1.1</text>' +

          '<line x1="172" y1="112" x2="306" y2="66" stroke="#f59e0b" stroke-width="3.5" />' +
          '<text x="220" y="76" fill="#fde68a" font-size="10" font-weight="700">① 注册到 RP</text>' +

          '<rect x="306" y="28" width="148" height="68" rx="12" fill="#451a03" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="380" y="56" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🏛️ 集合点 RP</text>' +
          '<text x="380" y="78" text-anchor="middle" fill="#fef3c7" font-size="10">10.9.9.9 (*, G 共享树)</text>' +

          '<line x1="454" y1="66" x2="588" y2="112" stroke="#38bdf8" stroke-width="3.5" />' +
          '<text x="536" y="76" fill="#7dd3fc" font-size="10" font-weight="700">② (*, G) 拉流</text>' +

          '<rect x="588" y="96" width="144" height="74" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="660" y="125" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">💻 观众网关</text>' +
          '<text x="660" y="147" text-anchor="middle" fill="#93c5fd" font-size="10">发起 Join 到 RP</text>' +

          '<line x1="172" y1="158" x2="588" y2="158" stroke="#10b981" stroke-width="4" stroke-dasharray="8 5" />' +
          '<rect x="260" y="176" width="240" height="34" rx="9" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="197" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">③ 稳定后直切源最短树 SPT (S, G)!</text>' +
          '<text x="380" y="232" text-anchor="middle" fill="#cbd5e1" font-size="10.5">先通过 RP 碰头（RPT）找到彼此，再走最短直路（SPT）省下绕路延迟！</text>' +
          '</svg>'
        );
      }

      /* Step 4: RPF check */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="RPF 逆向路径防环检查示意">' +
        '<rect x="28" y="14" width="704" height="30" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">R3 单播路由表记录：去往直播源 S (10.1.1.1) 的唯一最优出接口 = G0/0/1</text>' +

        '<rect x="28" y="92" width="144" height="72" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="100" y="120" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📹 直播源 S</text>' +
        '<text x="100" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10.5">10.1.1.1</text>' +

        '<line x1="172" y1="112" x2="296" y2="112" stroke="#10b981" stroke-width="4.5" />' +
        '<text x="234" y="100" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">进 G0/0/1 ✅ 放行!</text>' +

        '<path d="M 100 164 L 100 218 L 380 218 L 380 176" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="7 5" />' +
        '<text x="240" y="210" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="700">绕路进 G0/0/2 🛑 RPF 失败当场丢弃!</text>' +

        '<rect x="296" y="76" width="168" height="100" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="380" y="106" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🛡️ 路由器 R3</text>' +
        '<text x="380" y="128" text-anchor="middle" fill="#7dd3fc" font-size="10.5">RPF 接口 = G0/0/1</text>' +
        '<text x="380" y="150" text-anchor="middle" fill="#fde68a" font-size="10">只收从正门来的组播包</text>' +

        '<line x1="464" y1="126" x2="588" y2="126" stroke="#10b981" stroke-width="4.5" />' +
        '<rect x="588" y="92" width="144" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="660" y="120" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👥 下游观众</text>' +
        '<text x="660" y="142" text-anchor="middle" fill="#a7f3d0" font-size="10.2">安全无环收到视频!</text>' +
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
   * 实验 C4-1：lab-multicast-rpf（IGMPv2 + Snooping + PIM-SM + RPF 检查）
   * ======================================================================== */
  function mountLabMulticastRpf(containerEl, onAllMissionsDone) {
    var state = {
      snooping: "off",
      pimMode: "none",
      rpfPick: "g002",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>公司高清直播组播网搭建中！</strong>调好交换机 Snooping、路由器 PIM-SM 集合点，并判断 RPF 应该放行哪个接口进来的包（单播路由表去往源最优出口是 <code>G0/0/1</code>）！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "开启交换机 IGMP Snooping，防止视频流在办公 VLAN 内泛洪。" },
        { done: false, text: "启用 PIM-SM 并指定 RP 集合点（static-rp 10.9.9.9）。" },
        { done: false, text: "正确选出通过 RPF 逆向检查的进包接口（G0/0/1），点击验证全部通关！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.snooping === "on";
      state.missions[1].done = state.pimMode === "sm-rp";
      state.missions[2].done =
        state.checked && state.snooping === "on" && state.pimMode === "sm-rp" && state.rpfPick === "g001";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var snpOk = state.snooping === "on";
      var pimOk = state.pimMode === "sm-rp";
      var rpfOk = state.rpfPick === "g001";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 210" role="img" aria-label="组播与 RPF 实验实时状态">' +
        '<rect x="18" y="12" width="724" height="26" rx="7" fill="' + (snpOk && pimOk && rpfOk ? "#064e3b" : "#1e293b") + '" stroke="' + (snpOk && pimOk && rpfOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (snpOk && pimOk && rpfOk
          ? "🎉 组播网全绿通关！省 99.9% 带宽 + 零泛洪 + 无环路！"
          : "当前状态：Snooping=" + (snpOk ? "已开 ✅" : "关闭 ❌") + "  |  PIM=" + (pimOk ? "SM+RP ✅" : "待配置") + "  |  RPF=" + (rpfOk ? "G0/0/1 ✅" : "G0/0/2 ❌")) +
        '</text>' +

        '<rect x="30" y="66" width="208" height="118" rx="11" fill="#1e293b" stroke="' + (pimOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="134" y="94" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌳 PIM-SM / RP</text>' +
        '<text x="134" y="122" text-anchor="middle" fill="' + (pimOk ? "#6ee7b7" : "#fcd34d") + '" font-size="10.8">' +
        (state.pimMode === "none" ? "未启用 PIM ❌" : state.pimMode === "sm-norp" ? "开了 SM 但缺 RP ❌" : "PIM-SM + RP 10.9.9.9 ✅") +
        '</text>' +
        '<text x="134" y="152" text-anchor="middle" fill="#cbd5e1" font-size="10">组播频道: 239.1.1.1</text>' +

        '<line x1="238" y1="125" x2="276" y2="125" stroke="' + (pimOk ? "#10b981" : "#475569") + '" stroke-width="3.5" />' +

        '<rect x="276" y="66" width="208" height="118" rx="11" fill="#1e293b" stroke="' + (rpfOk ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="380" y="94" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ RPF 防环安检</text>' +
        '<text x="380" y="120" text-anchor="middle" fill="#93c5fd" font-size="10.2">去源 S 最优口: G0/0/1</text>' +
        '<text x="380" y="148" text-anchor="middle" fill="' + (rpfOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11" font-weight="700">' +
        (rpfOk ? "放行 G0/0/1 ✅" : "误选 G0/0/2 → 丢弃/环路!") +
        '</text>' +

        '<line x1="484" y1="125" x2="522" y2="125" stroke="' + (snpOk ? "#10b981" : "#f59e0b") + '" stroke-width="3.5" />' +

        '<rect x="522" y="66" width="208" height="118" rx="11" fill="#1e293b" stroke="' + (snpOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="626" y="94" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🦻 二层交换机</text>' +
        '<text x="626" y="122" text-anchor="middle" fill="' + (snpOk ? "#6ee7b7" : "#fca5a5") + '" font-size="10.8">' +
        (snpOk ? "IGMP Snooping 已开 ✅" : "未开 → 组播全楼泛洪 ❌") +
        '</text>' +
        '<text x="626" y="152" text-anchor="middle" fill="#cbd5e1" font-size="10">IGMPv2 按需加群/退群</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      return (
        "# 华为 YunShan OS / VRP 组播核心配置\n" +
        "multicast routing-enable\n" +
        (state.pimMode === "sm-rp"
          ? "pim\n static-rp 10.9.9.9\n"
          : state.pimMode === "sm-norp"
          ? "pim\n # 缺少 static-rp 配置！\n"
          : "# 尚未启用 PIM\n") +
        "#\ninterface GigabitEthernet0/0/1\n pim sm\n igmp enable\n igmp version 2\n#\n" +
        "# 接入交换机：\n" +
        (state.snooping === "on"
          ? "igmp-snooping enable\nvlan 10\n igmp-snooping enable"
          : "# 未开启 igmp-snooping，组播会在 VLAN 10 内泛洪!")
      );
    }

    function runCheck() {
      state.checked = true;
      var errs = [];
      if (state.snooping !== "on") {
        errs.push("❌ <strong>二层泛洪警告：</strong>交换机没开 <code>IGMP Snooping</code>，视频流会骚扰整层没点播的同事！");
      }
      if (state.pimMode === "none") {
        errs.push("❌ <strong>未启用 PIM-SM：</strong>路由器之间不知道怎么拉取 <code>239.1.1.1</code> 视频流。");
      } else if (state.pimMode === "sm-norp") {
        errs.push("❌ <strong>缺了集合点 RP：</strong><code>PIM-SM</code> 必须要有 <code>RP</code>，不然直播源和观众不知道去哪碰头！");
      }
      if (state.rpfPick !== "g001") {
        errs.push("❌ <strong>RPF 判断错了：</strong>去往直播源 S 的单播最优出接口是 <code>G0/0/1</code>，从 <code>G0/0/2</code> 进来的包会被判定绕路并丢弃！");
      }
      if (errs.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>组播网验证全部通过！</strong><code>IGMP Snooping</code> 精准分发不扰民，<code>PIM-SM + RP</code> 优雅汇合，且你精准通过了 <code>RPF</code> 防环安检！";
      } else {
        state.feedbackTone = "err";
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
        '      <h4>① 交换机 IGMP Snooping</h4>' +
        '      <select data-ctrl="snp">' +
        '        <option value="off"' + (state.snooping === "off" ? " selected" : "") + '>关闭（默认 · 会泛洪）</option>' +
        '        <option value="on"' + (state.snooping === "on" ? " selected" : "") + '>开启 IGMP Snooping</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② 路由器 PIM-SM 模式</h4>' +
        '      <select data-ctrl="pim">' +
        '        <option value="none"' + (state.pimMode === "none" ? " selected" : "") + '>暂不开启 PIM</option>' +
        '        <option value="sm-norp"' + (state.pimMode === "sm-norp" ? " selected" : "") + '>PIM-SM（忘配 RP）</option>' +
        '        <option value="sm-rp"' + (state.pimMode === "sm-rp" ? " selected" : "") + '>PIM-SM + static-rp 10.9.9.9</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ RPF 应该放行哪个口？</h4>' +
        '      <select data-ctrl="rpf">' +
        '        <option value="g002"' + (state.rpfPick === "g002" ? " selected" : "") + '>G0/0/2（绕路备用口）</option>' +
        '        <option value="g001"' + (state.rpfPick === "g001" ? " selected" : "") + '>G0/0/1（单播最优出接口）</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证组播与 RPF</button>' +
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

      onEl(containerEl, '[data-ctrl="snp"]', "change", function (e) {
        state.snooping = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="pim"]', "change", function (e) {
        state.pimMode = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="rpf"]', "change", function (e) {
        state.rpfPick = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  /* ========================================================================
   * 图解 C4-2：viz-ndp-slaac-flow（IPv6 三大家族 + RS/RA + DAD + NS/NA）
   * ======================================================================== */
  function mountVizNdpSlaacFlow(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. 三种 IPv6 单播",
        explain:
          "<strong>一眼认出开头前缀：</strong><code>2000::/3</code> 是全球都能路由的 <strong>GUA 公网</strong>；<code>FC00::/7</code>（常见 <code>FD</code>）是企业内部 <strong>ULA 私网</strong>；<strong><code>FE80::/10</code></strong> 是自动生成的链路本地地址，只在同网段私聊<strong>绝不过路由器！</strong>"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. RS / RA 找网关",
        explain:
          "<strong>插网线主动问前缀：</strong>电脑向所有路由器组播 <code>FF02::2</code> 发 <strong>RS</strong>：“网关大佬在吗？小区前缀是啥？”；路由器回 <strong>RA</strong> 公告前缀 <code>2001:DB8:1::/64</code>，并带上关键开关位 <strong>M 位和 O 位</strong>！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. DAD 冲突自检",
        explain:
          "<strong>上岗前先查重号：</strong>电脑拼好新 IPv6 地址后，先用源地址 <code>::</code> 发一条 <strong>NS（DAD）</strong> 问“有没有人正在用 <code>2001:DB8:1::ABCD</code>？”，没人应答才能安心正式启用！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. NS / NA 替代 ARP",
        explain:
          "<strong>安静优雅地问 MAC：</strong>IPv6 彻底删掉了吵闹的 ARP 广播！电脑只往网关对应的「请求节点组播地址」发一条 <strong>NS</strong>，网关单播回 <strong>NA</strong> 报上自己的 MAC 地址，精准不扰民！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IPv6 单播地址 GUA ULA LLA 分类图">' +
          '<rect x="26" y="34" width="222" height="176" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="137" y="66" text-anchor="middle" fill="#e0f2fe" font-size="14" font-weight="700">🌍 GUA 全球单播</text>' +
          '<text x="137" y="98" text-anchor="middle" fill="#7dd3fc" font-size="16" font-weight="800">2000::/3</text>' +
          '<text x="137" y="130" text-anchor="middle" fill="#f8fafc" font-size="11">例: 2001:DB8::1</text>' +
          '<text x="137" y="158" text-anchor="middle" fill="#a7f3d0" font-size="10.8">✅ 可跨路由器上公网</text>' +
          '<text x="137" y="182" text-anchor="middle" fill="#cbd5e1" font-size="10">对标 IPv4 公网地址</text>' +

          '<rect x="269" y="34" width="222" height="176" rx="12" fill="#2e1065" stroke="#8b5cf6" stroke-width="2.2" />' +
          '<text x="380" y="66" text-anchor="middle" fill="#ede9fe" font-size="14" font-weight="700">🏢 ULA 唯一本地</text>' +
          '<text x="380" y="98" text-anchor="middle" fill="#c4b5fd" font-size="16" font-weight="800">FC00::/7</text>' +
          '<text x="380" y="130" text-anchor="middle" fill="#f8fafc" font-size="11">例: FD00:1::10</text>' +
          '<text x="380" y="158" text-anchor="middle" fill="#fde68a" font-size="10.8">⚠️ 仅企业内部使用</text>' +
          '<text x="380" y="182" text-anchor="middle" fill="#cbd5e1" font-size="10">对标 192.168/10 私网</text>' +

          '<rect x="512" y="34" width="222" height="176" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="623" y="66" text-anchor="middle" fill="#d1fae5" font-size="14" font-weight="700">🤝 LLA 链路本地</text>' +
          '<text x="623" y="98" text-anchor="middle" fill="#34d399" font-size="16" font-weight="800">FE80::/10</text>' +
          '<text x="623" y="130" text-anchor="middle" fill="#f8fafc" font-size="11">开机自动生成</text>' +
          '<text x="623" y="158" text-anchor="middle" fill="#fca5a5" font-size="10.8">❌ 绝不过路由器!</text>' +
          '<text x="623" y="182" text-anchor="middle" fill="#cbd5e1" font-size="10">专用于同链路对话与建邻</text>' +
          '</svg>'
        );
      }

      var hlRsRa = idx === 1;
      var hlDad = idx === 2;
      var hlNsNa = idx === 3;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="NDP 邻居发现与 SLAAC 时序图">' +
        '<rect x="44" y="20" width="166" height="50" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="127" y="50" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 新电脑 (PC)</text>' +
        '<line x1="127" y1="70" x2="127" y2="232" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

        '<rect x="550" y="20" width="166" height="50" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="633" y="50" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌐 网关路由器</text>' +
        '<line x1="633" y1="70" x2="633" y2="232" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

        /* RS/RA */
        '<line x1="127" y1="98" x2="628" y2="98" stroke="' + (hlRsRa ? "#38bdf8" : "#475569") + '" stroke-width="' + (hlRsRa ? 3.5 : 1.5) + '" />' +
        '<rect x="190" y="83" width="380" height="22" rx="11" fill="' + (hlRsRa ? "#0c4a6e" : "#1e293b") + '" stroke="' + (hlRsRa ? "#38bdf8" : "#475569") + '" />' +
        '<text x="380" y="98" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">① RS (FF02::2)：“谁是网关？”  ⇄  RA：“前缀 2001:DB8:1::/64, M/O”</text>' +

        /* DAD */
        '<line x1="127" y1="146" x2="628" y2="146" stroke="' + (hlDad ? "#f59e0b" : "#475569") + '" stroke-width="' + (hlDad ? 3.5 : 1.5) + '" stroke-dasharray="6 4" />' +
        '<rect x="200" y="131" width="360" height="22" rx="11" fill="' + (hlDad ? "#451a03" : "#1e293b") + '" stroke="' + (hlDad ? "#f59e0b" : "#475569") + '" />' +
        '<text x="380" y="146" text-anchor="middle" fill="#fef3c7" font-size="10.8" font-weight="700">② DAD (源 :: 发 NS)：“有人撞我这个新地址吗？”没人回→可用!</text>' +

        /* NS/NA */
        '<line x1="127" y1="196" x2="628" y2="196" stroke="' + (hlNsNa ? "#10b981" : "#475569") + '" stroke-width="' + (hlNsNa ? 3.5 : 1.5) + '" />' +
        '<rect x="180" y="181" width="400" height="22" rx="11" fill="' + (hlNsNa ? "#064e3b" : "#1e293b") + '" stroke="' + (hlNsNa ? "#10b981" : "#475569") + '" />' +
        '<text x="380" y="196" text-anchor="middle" fill="#d1fae5" font-size="10.8" font-weight="700">③ NS (组播问网关 MAC)  ⇄  NA (单播报 MAC) → 彻底取代 ARP!</text>' +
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
   * 实验 C4-2：lab-ipv6-ndp-slaac（M/O 标志位控制 + FE80 跨路由诊断）
   * ======================================================================== */
  function mountLabIpv6NdpSlaac(containerEl, onAllMissionsDone) {
    var state = {
      mBit: "0",
      oBit: "0",
      routeDst: "fe80",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>公司要上线 IPv6 自动配置啦！</strong>需求：让电脑用 <strong>SLAAC 自己拼地址</strong>，同时通过 <strong>无状态 DHCPv6 下发统一 DNS</strong>，并帮总部选对能跨路由器访问的地址类型！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "把 RA 报文里的 M/O 位调成「SLAAC 拼地址 + 无状态 DHCPv6 发 DNS」（M=0, O=1）。" },
        { done: false, text: "选择可以跨路由器访问总部的 IPv6 目标地址类型（GUA 2001:DB8::），点击验证通关！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.mBit === "0" && state.oBit === "1";
      state.missions[1].done =
        state.checked && state.mBit === "0" && state.oBit === "1" && state.routeDst === "gua";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function getModeLabel() {
      if (state.mBit === "1") return "有状态 DHCPv6（服务器全管地址+DNS）";
      if (state.oBit === "1") return "SLAAC + 无状态 DHCPv6（✅ 目标模式）";
      return "纯 SLAAC（无 DHCPv6 DNS）";
    }

    function buildSvg() {
      var moOk = state.mBit === "0" && state.oBit === "1";
      var dstOk = state.routeDst === "gua";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 206" role="img" aria-label="IPv6 RA M/O 标志位与跨路由地址实验">' +
        '<rect x="18" y="12" width="724" height="28" rx="7" fill="' + (moOk && dstOk ? "#064e3b" : "#1e293b") + '" stroke="' + (moOk && dstOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">当前 RA: M=' + state.mBit + ", O=" + state.oBit + "  →  " + escapeHtml(getModeLabel()) + '</text>' +

        '<rect x="34" y="62" width="320" height="122" rx="11" fill="#1e293b" stroke="' + (moOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="194" y="90" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">📡 网关 RA 公告效果</text>' +
        '<text x="194" y="118" text-anchor="middle" fill="' + (moOk ? "#6ee7b7" : "#fde68a") + '" font-size="11">' +
        (state.mBit === "1" ? "地址: DHCPv6 集中分配" : "地址: PC 自拼 SLAAC") +
        '</text>' +
        '<text x="194" y="144" text-anchor="middle" fill="' + (state.oBit === "1" || state.mBit === "1" ? "#6ee7b7" : "#fca5a5") + '" font-size="11">' +
        (state.oBit === "1" || state.mBit === "1" ? "DNS: DHCPv6 统一下发 ✅" : "DNS: 未通过 DHCPv6 下发") +
        '</text>' +
        '<text x="194" y="168" text-anchor="middle" fill="#94a3b8" font-size="9.8">（M=1 时优先有状态 DHCPv6）</text>' +

        '<rect x="406" y="62" width="320" height="122" rx="11" fill="#1e293b" stroke="' + (dstOk ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="566" y="90" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🧭 跨路由器访问总部服务器</text>' +
        '<text x="566" y="122" text-anchor="middle" fill="' + (dstOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">' +
        (dstOk ? "目标: GUA 2001:DB8:9::10 ✅" : "目标: LLA FE80::10 ❌") +
        '</text>' +
        '<text x="566" y="152" text-anchor="middle" fill="#cbd5e1" font-size="10.2">' +
        (dstOk ? "可正常跨路由器直达总部！" : "FE80 绝不过路由器，网关直接丢弃!") +
        '</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      var mCmd = state.mBit === "1" ? " ipv6 nd autoconfig managed-address-flag\n" : " undo ipv6 nd autoconfig managed-address-flag\n";
      var oCmd = state.oBit === "1" ? " ipv6 nd autoconfig other-flag\n" : " undo ipv6 nd autoconfig other-flag\n";
      return (
        "# 华为 YunShan OS / VRP 网关接口 IPv6 RA 配置\n" +
        "ipv6\n" +
        "interface GigabitEthernet0/0/1\n" +
        " ipv6 enable\n" +
        " ipv6 address 2001:DB8:1::1/64\n" +
        " undo ipv6 nd ra halt\n" +
        mCmd + oCmd +
        "# 跨路由访问总部：\n" +
        (state.routeDst === "gua"
          ? "ping ipv6 2001:DB8:9::10   # ✅ GUA 可路由"
          : "ping ipv6 FE80::10         # ❌ 跨网段不可达！")
      );
    }

    function runCheck() {
      state.checked = true;
      var errs = [];
      if (state.mBit === "1") {
        errs.push("⚠️ <strong>当前是「有状态 DHCPv6」：</strong><code>M=1</code> 会让电脑放弃 SLAAC 自拼地址、改为向服务器租地址。需求要求 <strong>M=0, O=1</strong>！");
      } else if (state.oBit === "0") {
        errs.push("⚠️ <strong>DNS 没下发：</strong><code>M=0, O=0</code> 是纯 SLAAC，请把 <code>O</code> 设为 <code>1</code> 启用无状态 DHCPv6 下发 DNS！");
      }
      if (state.routeDst !== "gua") {
        errs.push("❌ <strong>FE80 跨不了路由器！</strong>链路本地地址 <code>FE80::</code> 仅限同一根网线/VLAN 内使用，跨网段访问总部必须用 <strong>GUA（<code>2001:DB8:...</code>）</strong>！");
      }
      if (errs.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>IPv6 实验满分通关！</strong><code>M=0, O=1</code> 实现轻盈的 <strong>SLAAC + 无状态 DHCPv6</strong> 协作，且总部服务器使用可全局路由的 <strong>GUA</strong> 地址顺畅互通！";
      } else {
        state.feedbackTone = state.routeDst !== "gua" ? "err" : "warn";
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
        '      <h4>① RA 报文 M 位 (管地址)</h4>' +
        '      <select data-ctrl="mbit">' +
        '        <option value="0"' + (state.mBit === "0" ? " selected" : "") + '>M = 0（电脑自己 SLAAC 拼）</option>' +
        '        <option value="1"' + (state.mBit === "1" ? " selected" : "") + '>M = 1（DHCPv6 全管地址）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② RA 报文 O 位 (管 DNS)</h4>' +
        '      <select data-ctrl="obit">' +
        '        <option value="0"' + (state.oBit === "0" ? " selected" : "") + '>O = 0（不找 DHCPv6）</option>' +
        '        <option value="1"' + (state.oBit === "1" ? " selected" : "") + '>O = 1（找 DHCPv6 拿 DNS）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ 跨路由访问总部地址</h4>' +
        '      <select data-ctrl="dst">' +
        '        <option value="fe80"' + (state.routeDst === "fe80" ? " selected" : "") + '>FE80::10 (链路本地地址)</option>' +
        '        <option value="gua"' + (state.routeDst === "gua" ? " selected" : "") + '>2001:DB8:9::10 (GUA 全球单播)</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证 IPv6 策略</button>' +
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

      onEl(containerEl, '[data-ctrl="mbit"]', "change", function (e) {
        state.mBit = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="obit"]', "change", function (e) {
        state.oBit = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="dst"]', "change", function (e) {
        state.routeDst = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  regViz("viz-igmp-pim-rpf", mountVizIgmpPimRpf);
  regViz("viz-ndp-slaac-flow", mountVizNdpSlaacFlow);
  regLab("lab-multicast-rpf", mountLabMulticastRpf);
  regLab("lab-ipv6-ndp-slaac", mountLabIpv6NdpSlaac);
})();
