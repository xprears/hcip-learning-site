/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch C 动态图解与零惩罚手把手实验
 * 注册组件：
 *   - viz-rstp-mstp-istack
 *   - lab-mstp-edge-stack
 * 纯静态 ES5 IIFE，无打包器、无 CDN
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

  /* ========================================================================
   * 图解：viz-rstp-mstp-istack（4 阶段演进图解）
   * ======================================================================== */
  function mountVizRstpMstpIstack(containerEl) {
    var modes = [
      {
        badge: "演进 1 / 4 · 老 STP 痛点",
        shortLabel: "1. 老 STP (30-50s)",
        explain:
          "<strong>传统 STP（802.1D）又慢又浪费：</strong>端口切换要硬等 <code>Listening 15s + Learning 15s</code>（故障超时再加 <code>20s</code> = 最长 <strong>50 秒断网</strong>）；而且全楼所有 VLAN 共用同一棵树，右边光纤常年被堵死吃灰！"
      },
      {
        badge: "演进 2 / 4 · RSTP 秒级自愈",
        shortLabel: "2. RSTP (P/A + 边缘口)",
        explain:
          "<strong>RSTP（802.1w）靠三板斧实现亚秒级收敛：</strong>上游发 <code>Proposal</code>、下游锁好非边缘口秒回 <code>Agreement</code>，<strong>一秒进入转发</strong>！接电脑的口开 <code>Edge Port</code> 插线秒通；备用上行叫 <code>Alternate</code>，主断秒顶上。"
      },
      {
        badge: "演进 3 / 4 · MSTP 双线负载",
        shortLabel: "3. MSTP 多实例分流",
        explain:
          "<strong>MSTP（802.1s）彻底盘活备用光纤：</strong>把 <code>VLAN 10</code> 放进 <strong>Instance 1</strong>（左核 SW1 做根，走左线），把 <code>VLAN 20</code> 放进 <strong>Instance 2</strong>（右核 SW2 做根，走右线）。两条光纤平时 100% 各自干活，断一根另一根立刻接手！"
      },
      {
        badge: "演进 4 / 4 · 堆叠集群合体",
        shortLabel: "4. iStack / CSS 无环",
        explain:
          "<strong>终极方案 iStack（盒式堆叠）/ CSS（框式集群）：</strong>专用高速线把 SW1 和 SW2 融合成<strong>逻辑上的一台超级交换机</strong>！接入 SW3 向上捆成一根<strong>跨设备 Eth-Trunk</strong>——逻辑上根本没环路，不用 STP 堵口，带宽翻倍且毫秒切换！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="传统 STP 30-50s 收敛痛点">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fca5a5" font-size="13" font-weight="700">🐢 传统 STP (802.1D)：断线干等 30~50 秒 + 单树右光纤常年吃灰</text>' +
          /* 顶部连线 */
          '<line x1="258" y1="88" x2="502" y2="88" stroke="#38bdf8" stroke-width="3" />' +
          /* 左上行 active */
          '<line x1="210" y1="112" x2="342" y2="174" stroke="#38bdf8" stroke-width="4" />' +
          /* 右上行 blocked */
          '<line x1="550" y1="112" x2="418" y2="174" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5" />' +
          '<rect x="462" y="126" width="114" height="24" rx="6" fill="#450a0a" stroke="#ef4444" />' +
          '<text x="519" y="142" text-anchor="middle" fill="#fecaca" font-size="10.2" font-weight="700">🚫 Blocking (吃灰)</text>' +
          /* SW1 / SW2 / SW3 */
          '<rect x="128" y="64" width="130" height="48" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="193" y="86" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 SW1 (唯一根桥)</text>' +
          '<text x="193" y="102" text-anchor="middle" fill="#fde68a" font-size="10">所有 VLAN 挤左路</text>' +
          '<rect x="502" y="64" width="130" height="48" rx="10" fill="#1e293b" stroke="#475569" stroke-width="2" />' +
          '<text x="567" y="86" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">SW2 (非根桥)</text>' +
          '<text x="567" y="102" text-anchor="middle" fill="#94a3b8" font-size="10">平时干看着不干活</text>' +
          '<rect x="308" y="164" width="144" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="185" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW3 (接入层)</text>' +
          '<text x="380" y="200" text-anchor="middle" fill="#cbd5e1" font-size="9.8">插 PC 也要等 30s!</text>' +
          /* 底部计时器条 */
          '<rect x="44" y="220" width="212" height="32" rx="7" fill="#450a0a" stroke="#ef4444" />' +
          '<text x="150" y="240" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="700">Max Age 老化: 20s</text>' +
          '<rect x="274" y="220" width="212" height="32" rx="7" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="380" y="240" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">Listening 侦听: 15s</text>' +
          '<rect x="504" y="220" width="212" height="32" rx="7" fill="#1e293b" stroke="#38bdf8" />' +
          '<text x="610" y="240" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">Learning 学习: 15s → 共 50s!</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="RSTP P/A 握手与边缘端口示意图">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">⚡ RSTP (802.1w)：P/A 握手秒切转发 + 边缘端口插线即通</text>' +
          /* SW1 -> SW3 P/A 握手箭头 */
          '<line x1="258" y1="88" x2="502" y2="88" stroke="#38bdf8" stroke-width="2.6" />' +
          '<line x1="210" y1="114" x2="340" y2="170" stroke="#10b981" stroke-width="4" />' +
          '<rect x="134" y="130" width="166" height="23" rx="11" fill="#064e3b" stroke="#10b981" />' +
          '<text x="217" y="145" text-anchor="middle" fill="#a7f3d0" font-size="10.2" font-weight="700">Proposal ⇄ Agreement &lt;1s</text>' +
          /* Alternate 口 */
          '<line x1="550" y1="114" x2="420" y2="170" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4" />' +
          '<rect x="462" y="128" width="154" height="24" rx="11" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="539" y="144" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">AP (Alternate 替补根口)</text>' +
          /* SW1 / SW2 / SW3 */
          '<rect x="128" y="64" width="130" height="48" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="193" y="86" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 SW1 (根桥)</text>' +
          '<text x="193" y="102" text-anchor="middle" fill="#6ee7b7" font-size="10">发 Proposal 提议</text>' +
          '<rect x="502" y="64" width="130" height="48" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="567" y="86" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">SW2 (备份根路径)</text>' +
          '<text x="567" y="102" text-anchor="middle" fill="#93c5fd" font-size="10">同网段备口叫 Backup</text>' +
          '<rect x="308" y="162" width="144" height="46" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="380" y="182" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW3 (Sync 同步)</text>' +
          '<text x="380" y="198" text-anchor="middle" fill="#6ee7b7" font-size="9.8">回 Agreement 秒转发!</text>' +
          /* 接 PC 边缘端口 */
          '<line x1="380" y1="208" x2="380" y2="226" stroke="#10b981" stroke-width="3.5" />' +
          '<rect x="190" y="222" width="380" height="32" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="242" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">💻 PC 口开启 Edge Port (stp edged-port enable) → 插线 0 秒直通！</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="MSTP 多实例 VLAN 双线负载均衡">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">⚖️ MSTP (802.1s)：VLAN 10 走左实例 1 · VLAN 20 走右实例 2（双线 100% 跑满!）</text>' +
          /* 顶部互联 */
          '<line x1="274" y1="88" x2="486" y2="88" stroke="#64748b" stroke-width="2.6" stroke-dasharray="5 4" />' +
          '<text x="380" y="80" text-anchor="middle" fill="#cbd5e1" font-size="9.8">互为备胎 · 同 MST 域配置一致</text>' +
          /* 左路：VLAN 10 实例 1 主干 (蓝色) */
          '<line x1="200" y1="114" x2="342" y2="172" stroke="#38bdf8" stroke-width="5" />' +
          '<rect x="106" y="128" width="166" height="24" rx="11" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="189" y="144" text-anchor="middle" fill="#e0f2fe" font-size="10.4" font-weight="700">Instance 1: VLAN 10 主路</text>' +
          /* 右路：VLAN 20 实例 2 主干 (绿色) */
          '<line x1="560" y1="114" x2="418" y2="172" stroke="#10b981" stroke-width="5" />' +
          '<rect x="488" y="128" width="166" height="24" rx="11" fill="#064e3b" stroke="#10b981" />' +
          '<text x="571" y="144" text-anchor="middle" fill="#d1fae5" font-size="10.4" font-weight="700">Instance 2: VLAN 20 主路</text>' +
          /* SW1 / SW2 */
          '<rect x="116" y="62" width="158" height="52" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="195" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 SW1 (Inst 1 根桥)</text>' +
          '<text x="195" y="102" text-anchor="middle" fill="#7dd3fc" font-size="10">VLAN 10 财务/办公主力</text>' +
          '<rect x="486" y="62" width="158" height="52" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="565" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 SW2 (Inst 2 根桥)</text>' +
          '<text x="565" y="102" text-anchor="middle" fill="#6ee7b7" font-size="10">VLAN 20 研发/视频主力</text>' +
          /* SW3 */
          '<rect x="292" y="164" width="176" height="44" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="380" y="184" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW3 (接入交换机)</text>' +
          '<text x="380" y="200" text-anchor="middle" fill="#fde68a" font-size="9.8">两条上行 Trunk 同时干活!</text>' +
          /* 底部 VLAN 分流说明 */
          '<rect x="44" y="220" width="320" height="32" rx="8" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="204" y="240" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">左口只放行 VLAN 10（对 VLAN 20 逻辑阻塞备胎）</text>' +
          '<rect x="396" y="220" width="320" height="32" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="556" y="240" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">右口只放行 VLAN 20（对 VLAN 10 逻辑阻塞备胎）</text>' +
          "</svg>"
        );
      }

      /* idx === 3: iStack / CSS 堆叠合体 + 跨设备 Eth-Trunk */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="iStack 和 CSS 堆叠集群彻底消除环路">' +
        '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🧩 iStack / CSS 堆叠集群：两台合体成一台 + 跨设备 Eth-Trunk 彻底去环路!</text>' +
        /* 外层逻辑超级交换机虚线大框 */
        '<rect x="122" y="52" width="516" height="84" rx="16" fill="#172554" stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="8 4" />' +
        '<text x="380" y="70" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">✨ 逻辑视角：仅 1 台超级核心交换机（统一管理 IP &amp; 转发表）</text>' +
        /* 物理 SW1 & SW2 + 堆叠专用线 */
        '<rect x="152" y="78" width="166" height="46" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="235" y="100" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">物理 SW1 (主 Master)</text>' +
        '<text x="235" y="115" text-anchor="middle" fill="#7dd3fc" font-size="9.6">盒式 iStack / 框式 CSS</text>' +
        '<line x1="318" y1="95" x2="442" y2="95" stroke="#f59e0b" stroke-width="4" />' +
        '<line x1="318" y1="108" x2="442" y2="108" stroke="#f59e0b" stroke-width="4" />' +
        '<rect x="336" y="88" width="88" height="24" rx="12" fill="#451a03" stroke="#f59e0b" />' +
        '<text x="380" y="104" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="700">高速堆叠线</text>' +
        '<rect x="442" y="78" width="166" height="46" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="525" y="100" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">物理 SW2 (备 Standby)</text>' +
        '<text x="525" y="115" text-anchor="middle" fill="#6ee7b7" font-size="9.6">主挂毫秒级无缝接班</text>' +
        /* 跨设备 Eth-Trunk 捆绑圈 */
        '<line x1="250" y1="124" x2="352" y2="180" stroke="#10b981" stroke-width="4.5" />' +
        '<line x1="510" y1="124" x2="408" y2="180" stroke="#10b981" stroke-width="4.5" />' +
        '<ellipse cx="380" cy="154" rx="128" ry="14" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3" />' +
        '<rect x="304" y="142" width="152" height="23" rx="11" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="157" text-anchor="middle" fill="#ecfdf5" font-size="10.2" font-weight="700">🔗 跨设备 Eth-Trunk 捆绑</text>' +
        /* SW3 */
        '<rect x="292" y="178" width="176" height="42" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="380" y="203" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW3 (接入交换机)</text>' +
        /* 底部优势 */
        '<rect x="44" y="228" width="672" height="28" rx="8" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="246" text-anchor="middle" fill="#ecfdf5" font-size="11.2" font-weight="700">✅ 物理双机双链冗余 ｜ 逻辑单线零环路 ｜ 无需 STP 阻塞端口 ｜ 带宽 100% 叠加 + 毫秒切换!</text>' +
        "</svg>"
      );
    }

    function render() {
      var m = modes[current];
      var btnsHtml = modes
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
        buildSvg(current) +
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
        ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        btnsHtml +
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
   * 实验：lab-mstp-edge-stack
   * Edge Port + MSTP 实例分流 + iStack/CSS 堆叠去环路压测
   * ======================================================================== */
  function mountLabMstpEdgeStack(containerEl, onAllMissionsDone) {
    var state = {
      edgePort: false, // true = stp edged-port enable
      mstpMode: "single-stp", // "single-stp" | "same-root" | "split-ok"
      archMode: "standalone", // "standalone" | "istack-css"
      tested: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>欢迎来到核心交换调优实验室！</strong>依次完成三件事：① 给接 PC 网口开启边缘端口（插线秒通）；② 用 MSTP 让 VLAN 10 / 20 左右分流；③ 升级 iStack/CSS 堆叠 + 跨设备 Eth-Trunk 并点击断线压测！",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【RSTP 秒通】在接入 SW3 的 PC 网口开启边缘端口（stp edged-port enable）", done: false },
        { text: "【MSTP 分流】将 VLAN 10 → Instance 1 (左根 SW1)、VLAN 20 → Instance 2 (右根 SW2)", done: false },
        { text: "【堆叠去环路】切换为「iStack/CSS 合体 + 跨设备 Eth-Trunk」并点击断线自愈压测", done: false }
      ]
    };

    function checkAllDone() {
      var allDone = state.missions.every(function (m) { return m.done; });
      if (allDone && !state.allNotified) {
        state.allNotified = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var isStack = state.archMode === "istack-css";
      var isSplit = state.mstpMode === "split-ok";

      var leftColor = isStack ? "#10b981" : "#38bdf8";
      var rightColor = isStack ? "#10b981" : isSplit ? "#10b981" : "#ef4444";
      var rightDash = isStack || isSplit ? "" : 'stroke-dasharray="6 5"';

      var statusText = isStack
        ? state.tested
          ? "🎉 压测通过！iStack/CSS + Eth-Trunk 断左光纤，毫秒级无感知切右线！"
          : "🧩 iStack/CSS 已合体！点击下方「运行断线自愈压测」检验毫秒切换！"
        : isSplit
        ? "⚖️ MSTP 双线已跑满：VLAN 10 走左线 (SW1)、VLAN 20 走右线 (SW2)！"
        : "⚠️ 当前单生成树：右边昂贵光纤被阻塞吃灰（利用率仅 50%）";

      var bannerBg = isStack || isSplit ? "#064e3b" : "#451a03";
      var bannerBorder = isStack || isSplit ? "#10b981" : "#f59e0b";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 258" role="img" aria-label="RSTP MSTP 与 iStack 堆叠调优实验拓扑">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + bannerBg + '" stroke="' + bannerBorder + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.4" font-weight="700">' + escapeHtml(statusText) + "</text>" +

        /* 堆叠外框 */
        (isStack
          ? '<rect x="116" y="48" width="528" height="72" rx="14" fill="#172554" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="7 4" />' +
            '<text x="380" y="64" text-anchor="middle" fill="#fde68a" font-size="10.2" font-weight="700">逻辑 1 台超级核心 (iStack / CSS)</text>'
          : "") +

        /* 物理互联/堆叠线 */
        '<line x1="274" y1="88" x2="486" y2="88" stroke="' + (isStack ? "#f59e0b" : "#475569") + '" stroke-width="' + (isStack ? 5 : 2.5) + '" />' +
        (isStack
          ? '<rect x="336" y="76" width="88" height="22" rx="11" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="91" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">堆叠专用线</text>'
          : "") +

        /* 左右上行线 */
        '<line x1="200" y1="112" x2="338" y2="164" stroke="' + leftColor + '" stroke-width="4.5" />' +
        '<line x1="560" y1="112" x2="422" y2="164" stroke="' + rightColor + '" stroke-width="' + (isStack || isSplit ? 4.5 : 3) + '" ' + rightDash + " />" +

        /* 左右标签 */
        '<rect x="132" y="124" width="136" height="22" rx="10" fill="#0f172a" stroke="' + leftColor + '" />' +
        '<text x="200" y="139" text-anchor="middle" fill="#e2e8f0" font-size="9.8" font-weight="700">' +
        (isStack ? "Eth-Trunk 成员 1 ✅" : isSplit ? "Inst 1: VLAN 10 主" : "VLAN 10+20 全挤左") +
        "</text>" +
        '<rect x="492" y="124" width="136" height="22" rx="10" fill="#0f172a" stroke="' + rightColor + '" />' +
        '<text x="560" y="139" text-anchor="middle" fill="#e2e8f0" font-size="9.8" font-weight="700">' +
        (isStack ? "Eth-Trunk 成员 2 ✅" : isSplit ? "Inst 2: VLAN 20 主" : "阻塞吃灰 🚫") +
        "</text>" +

        /* SW1 / SW2 */
        '<rect x="132" y="68" width="142" height="44" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="203" y="88" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">核心 SW1</text>' +
        '<text x="203" y="103" text-anchor="middle" fill="#7dd3fc" font-size="9.6">' + (isStack ? "Stack Master" : "Instance 1 Root") + "</text>" +
        '<rect x="486" y="68" width="142" height="44" rx="9" fill="#1e293b" stroke="' + (isStack || isSplit ? "#10b981" : "#475569") + '" stroke-width="2.2" />' +
        '<text x="557" y="88" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">核心 SW2</text>' +
        '<text x="557" y="103" text-anchor="middle" fill="' + (isStack || isSplit ? "#6ee7b7" : "#94a3b8") + '" font-size="9.6">' + (isStack ? "Stack Standby" : isSplit ? "Instance 2 Root" : "备用未启用") + "</text>" +

        /* SW3 */
        '<rect x="292" y="160" width="176" height="44" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="380" y="180" text-anchor="middle" fill="#f8fafc" font-size="12.2" font-weight="700">🔀 接入 SW3</text>' +
        '<text x="380" y="196" text-anchor="middle" fill="#cbd5e1" font-size="9.8">GE0/0/10 → 接员工电脑</text>' +

        /* PC 与边缘口 */
        '<line x1="380" y1="204" x2="380" y2="220" stroke="' + (state.edgePort ? "#10b981" : "#f59e0b") + '" stroke-width="3.5" />' +
        '<rect x="174" y="218" width="412" height="30" rx="8" fill="' + (state.edgePort ? "#064e3b" : "#451a03") + '" stroke="' + (state.edgePort ? "#10b981" : "#f59e0b") + '" />' +
        '<text x="380" y="237" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' +
        (state.edgePort
          ? "💻 PC 网口已开 Edge Port → 插线 0 秒秒通，拔线不震荡全网 ✅"
          : "⚠️ PC 网口未开 Edge Port → 每次插网线要傻等 30 秒!") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var cli = "# ① 接入交换机 SW3：配置 RSTP / MSTP 及边缘端口\n";
      cli += state.edgePort
        ? "[SW3] stp mode " + (state.mstpMode === "split-ok" ? "mstp" : "rstp") + "\n" +
          "[SW3] interface GE0/0/10\n" +
          "[SW3-GE0/0/10] stp edged-port enable   # PC 插线秒通!\n"
        : "# ⚠️ GE0/0/10 尚未配置 stp edged-port enable\n";

      if (state.mstpMode === "split-ok") {
        cli +=
          "\n# ② MSTP 多实例双线负载分担（同域配置必须一致）\n" +
          "[SW1] stp region-configuration\n" +
          "[SW1-mst-region] region-name CORP\n" +
          "[SW1-mst-region] instance 1 vlan 10\n" +
          "[SW1-mst-region] instance 2 vlan 20\n" +
          "[SW1-mst-region] active region-configuration\n" +
          "[SW1] stp instance 1 root primary     # SW1 负责 VLAN 10\n" +
          "[SW2] stp instance 2 root primary     # SW2 负责 VLAN 20\n";
      } else if (state.mstpMode === "same-root") {
        cli += "\n# ❌ 错误：把 Instance 1 和 Instance 2 的根桥都设在了 SW1，右光纤依然吃灰！\n";
      }

      if (state.archMode === "istack-css") {
        cli +=
          "\n# ③ 核心升级 iStack / CSS 堆叠 + 跨设备 Eth-Trunk (彻底去环路)\n" +
          "[SW3] interface Eth-Trunk 1\n" +
          "[SW3-Eth-Trunk1] mode lacp-static\n" +
          "[SW3-Eth-Trunk1] port link-type trunk\n" +
          "[SW3-Eth-Trunk1] trunkport GE0/0/1 to GE0/0/2   # 分别连 SW1 与 SW2!\n";
      }
      return cli;
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① SW3 终端口 (GE0/0/10)</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.edgePort ? " good" : " action") + '" data-act="toggle-edge">' +
        (state.edgePort ? "✅ 已开启 stp edged-port enable" : "⚡ 开启边缘端口 (插线秒通)") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② MSTP 实例与根桥分工</h4>" +
        '      <select data-ctrl="mstp-mode" aria-label="选择 MSTP 实例映射模式">' +
        '        <option value="single-stp"' + (state.mstpMode === "single-stp" ? " selected" : "") + ">单生成树 (全挤左线，右吃灰)</option>" +
        '        <option value="same-root"' + (state.mstpMode === "same-root" ? " selected" : "") + ">Inst 1 &amp; 2 都放 SW1 当根 (仍单线)</option>" +
        '        <option value="split-ok"' + (state.mstpMode === "split-ok" ? " selected" : "") + ">Inst 1(VLAN 10)→SW1 / Inst 2(VLAN 20)→SW2</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 核心架构与断线自愈压测</h4>" +
        '      <select data-ctrl="arch-mode" aria-label="选择核心交换机架构">' +
        '        <option value="standalone"' + (state.archMode === "standalone" ? " selected" : "") + ">独立双机 (需靠 STP/MSTP 破环)</option>" +
        '        <option value="istack-css"' + (state.archMode === "istack-css" ? " selected" : "") + ">iStack/CSS 合体 + 跨设备 Eth-Trunk</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-failover">🚀 运行断左光纤自愈压测</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开华为 VRP / YunShan OS 命令对照（RSTP / MSTP / Eth-Trunk）</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var edgeBtn = containerEl.querySelector('[data-act="toggle-edge"]');
      if (edgeBtn) {
        edgeBtn.addEventListener("click", function () {
          state.edgePort = !state.edgePort;
          if (state.edgePort) {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>边缘端口已生效！</strong>接电脑的 <code>GE0/0/10</code> 插线即通，员工拔插网线再也不会触发全网刷新 MAC 表了。";
          } else {
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 你关闭了边缘端口，员工每次插网线又要傻等 30 秒啦！";
          }
          checkAllDone();
          render();
        });
      }

      var mstpSel = containerEl.querySelector('[data-ctrl="mstp-mode"]');
      if (mstpSel) {
        mstpSel.addEventListener("change", function () {
          state.mstpMode = mstpSel.value;
          if (state.mstpMode === "split-ok") {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>MSTP 双线分流成功！</strong><code>VLAN 10</code> 走左线找 <code>SW1</code>、<code>VLAN 20</code> 走右线找 <code>SW2</code>，两条昂贵光纤终于 100% 各自跑起来了！";
          } else if (state.mstpMode === "same-root") {
            state.missions[1].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ <strong>小坑！</strong>虽然开了多实例，但你把 Instance 1 和 2 的根桥<strong>全设在了同一台 SW1</strong>，结果两边流量还是挤左边，右线照样吃灰！";
          } else {
            state.missions[1].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 单生成树模式下所有 VLAN 只能挤在左光纤上，试试把 Instance 1 / 2 分给不同核心做根桥。";
          }
          checkAllDone();
          render();
        });
      }

      var archSel = containerEl.querySelector('[data-ctrl="arch-mode"]');
      if (archSel) {
        archSel.addEventListener("change", function () {
          state.archMode = archSel.value;
          state.tested = false;
          state.feedbackTone = "";
          state.feedbackHtml =
            state.archMode === "istack-css"
              ? "🔧 已升级为 <strong>iStack/CSS 逻辑合体 + 跨设备 Eth-Trunk</strong>！点击「🚀 运行断左光纤自愈压测」看看有多快！"
              : "🔧 已切回独立双机模式，此时必须依赖 STP/MSTP 才能防环。";
          render();
        });
      }

      var failBtn = containerEl.querySelector('[data-act="run-failover"]');
      if (failBtn) {
        failBtn.addEventListener("click", function () {
          state.tested = true;
          if (state.archMode === "istack-css") {
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "🎉 <strong>压测大捷（~5ms 切换，0 丢包感知）！</strong>物理上左光纤被拔断后，<code>iStack/CSS + 跨设备 Eth-Trunk</code> 硬件级瞬间把流量切进右光纤，根本不需要重新算生成树！";
          } else if (state.mstpMode === "split-ok") {
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ <strong>MSTP 亚秒级切通（约 200ms）：</strong>比老 STP 的 50 秒强太多了！但想彻底消灭 STP 堵口、再快十倍，请切到 <strong>iStack/CSS 合体 + 跨设备 Eth-Trunk</strong> 再压测一次！";
          } else {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>切换太慢 / 单线拥堵！</strong>独立双机 + 单树 STP 在断左光纤时可能要等 30~50 秒才解锁右线。请先开启 MSTP 分流，再升级 <strong>iStack/CSS</strong> 压测！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  regViz("viz-rstp-mstp-istack", mountVizRstpMstpIstack);
  regLab("lab-mstp-edge-stack", mountLabMstpEdgeStack);
})();
