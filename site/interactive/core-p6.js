/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch C (Ch10 高可靠 & Ch11 大型 WLAN 与全景方案)
 * 注册组件：
 *   - viz-vrrp-bfd-switch
 *   - lab-vrrp-bfd-track
 *   - viz-roaming-sdwan
 *   - lab-dhcp-relay-wlan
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
   * 图解 1：viz-vrrp-bfd-switch（4 视角）
   * ======================================================================== */
  function mountVizVrrpBfdSwitch(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · VRRP 主备替身",
        shortLabel: "1. VRRP 虚拟网关",
        explain:
          "<strong>员工永远只认同一个虚拟网关 IP（<code>192.168.10.254</code>）：</strong>平时优先级高的 <strong>R1 (Master 120)</strong> 转发流量，<strong>R2 (Backup 100)</strong> 静默听组播心跳（<code>224.0.0.18</code>）。一旦 R1 断电，R2 无缝接过虚拟 IP，终端全程零改动！"
      },
      {
        badge: "视角 2 / 4 · 上行断纤防黑洞",
        shortLabel: "2. Track 上行追踪",
        explain:
          "<strong>最阴险的故障：R1 没断电但背后外网光纤断了！</strong>不配 Track 的话 R1 会死守主位造成流量黑洞；配了 <code>track GE0/0/1 reduced 30</code>，R1 立刻自降为 <strong>90 分（&lt; R2 的 100 分）</strong>，乖乖让位给外网畅通的 R2！"
      },
      {
        badge: "视角 3 / 4 · 双组负载分担",
        shortLabel: "3. 双组负载分担",
        explain:
          "<strong>告别备机光吃电不干活：</strong>组 1（VLAN 10）R1 当主 / R2 当备；组 2（VLAN 20）R2 当主 / R1 当备！平时两台路由器各扛 50% 业务流量，任意一台挂掉另一台瞬间接盘全部网关！"
      },
      {
        badge: "视角 4 / 4 · BFD 毫秒联动",
        shortLabel: "4. BFD 毫秒检测",
        explain:
          "<strong>给关键链路装上「ICU 心电监护仪」：</strong>默认 VRRP 超时 ~3.6s、OSPF 40s、BGP 180s；开启 <strong>BFD（10ms × 3 = ~30ms）</strong> 后，脉搏刚断瞬间拉响警报，联动 VRRP / OSPF / BGP / 静态路由实现用户零感知秒切！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="VRRP 虚拟网关主备示意图">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🏥 VRRP 虚拟网关：两台路由器共用同一个替身 IP (192.168.10.254)</text>' +
          /* Internet */
          '<rect x="296" y="48" width="168" height="32" rx="16" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="69" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">☁️ 企业外网 / 互联网</text>' +
          '<line x1="210" y1="106" x2="340" y2="80" stroke="#10b981" stroke-width="3.5" />' +
          '<line x1="550" y1="106" x2="420" y2="80" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 4" />' +
          /* R1 / R2 */
          '<rect x="116" y="106" width="188" height="58" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.5" />' +
          '<text x="210" y="128" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 R1 · Master (主)</text>' +
          '<text x="210" y="148" text-anchor="middle" fill="#6ee7b7" font-size="10.5">优先级: 120 ｜ 正在转发!</text>' +
          '<rect x="456" y="106" width="188" height="58" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="550" y="128" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ R2 · Backup (备)</text>' +
          '<text x="550" y="148" text-anchor="middle" fill="#fde68a" font-size="10.5">优先级: 100 ｜ 听心跳待命</text>' +
          /* 组播心跳 */
          '<line x1="304" y1="135" x2="456" y2="135" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 4" />' +
          '<rect x="316" y="123" width="128" height="22" rx="11" fill="#0f172a" stroke="#38bdf8" />' +
          '<text x="380" y="138" text-anchor="middle" fill="#7dd3fc" font-size="9.6" font-weight="700">心跳 224.0.0.18</text>' +
          /* 虚拟网关圈 */
          '<line x1="210" y1="164" x2="340" y2="196" stroke="#10b981" stroke-width="4" />' +
          '<line x1="550" y1="164" x2="420" y2="196" stroke="#64748b" stroke-width="2.4" stroke-dasharray="5 4" />' +
          '<rect x="242" y="182" width="276" height="28" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="380" y="200" text-anchor="middle" fill="#ecfdf5" font-size="11.2" font-weight="700">✨ 虚拟网关 VIP: 192.168.10.254 (VRID 1)</text>' +
          /* PC */
          '<rect x="190" y="218" width="380" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
          '<text x="380" y="238" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 员工电脑网关永远填 192.168.10.254 — 主备切换零感知!</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="VRRP 上行链路 Track 降级防黑洞">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🕳️ 上行光纤断了但 R1 没断电？Track 联动自降 30 分让位给 R2!</text>' +
          '<rect x="296" y="48" width="168" height="32" rx="16" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="69" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">☁️ 企业外网 / 互联网</text>' +
          /* 左断线，右接管 */
          '<line x1="210" y1="112" x2="340" y2="80" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="6 4" />' +
          '<rect x="184" y="82" width="106" height="20" rx="6" fill="#450a0a" stroke="#ef4444" />' +
          '<text x="237" y="96" text-anchor="middle" fill="#fecaca" font-size="9.5" font-weight="700">💥 上行光纤断!</text>' +
          '<line x1="550" y1="112" x2="420" y2="80" stroke="#10b981" stroke-width="4.5" />' +
          /* R1 自降 / R2 接管 */
          '<rect x="108" y="112" width="204" height="62" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="210" y="135" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">R1 · 主动退为 Backup</text>' +
          '<text x="210" y="154" text-anchor="middle" fill="#fca5a5" font-size="10.8" font-weight="700">120 - 30 = 90 分 (&lt;100)</text>' +
          '<text x="210" y="168" text-anchor="middle" fill="#cbd5e1" font-size="9.5">track GE0/0/1 reduced 30</text>' +
          '<rect x="448" y="112" width="204" height="62" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.6" />' +
          '<text x="550" y="135" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">👑 R2 · 立刻升任 Master!</text>' +
          '<text x="550" y="154" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">优先级 100 胜出 ✅</text>' +
          '<text x="550" y="168" text-anchor="middle" fill="#cbd5e1" font-size="9.5">无缝接管全部外网流量!</text>' +
          /* 下行流量拐弯走 R2 */
          '<line x1="380" y1="212" x2="550" y2="174" stroke="#10b981" stroke-width="4.5" />' +
          '<line x1="380" y1="212" x2="210" y2="174" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4" />' +
          '<rect x="190" y="212" width="380" height="34" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="233" text-anchor="middle" fill="#ecfdf5" font-size="11.2" font-weight="700">✅ 拒绝流量黑洞：流量自动拐右绕过断口，员工丝毫不断网!</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="VRRP 多组负载分担示意图">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">⚖️ VRRP 多备份组负载分担：R1 与 R2 互为主备，100% 不闲置!</text>' +
          '<rect x="92" y="64" width="236" height="90" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="210" y="88" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌐 网关 R1</text>' +
          '<text x="210" y="112" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">VRID 1 (VLAN 10): Master (120)</text>' +
          '<text x="210" y="134" text-anchor="middle" fill="#94a3b8" font-size="10.5">VRID 2 (VLAN 20): Backup (100)</text>' +
          '<rect x="432" y="64" width="236" height="90" rx="11" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="550" y="88" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌐 网关 R2</text>' +
          '<text x="550" y="112" text-anchor="middle" fill="#94a3b8" font-size="10.5">VRID 1 (VLAN 10): Backup (100)</text>' +
          '<text x="550" y="134" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">VRID 2 (VLAN 20): Master (120)</text>' +
          '<line x1="210" y1="154" x2="210" y2="196" stroke="#38bdf8" stroke-width="4.5" />' +
          '<line x1="550" y1="154" x2="550" y2="196" stroke="#10b981" stroke-width="4.5" />' +
          '<rect x="92" y="196" width="236" height="44" rx="9" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="210" y="216" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">VLAN 10 财务/办公 (50% 流量)</text>' +
          '<text x="210" y="232" text-anchor="middle" fill="#7dd3fc" font-size="10">网关: 192.168.10.254 → 走 R1</text>' +
          '<rect x="432" y="196" width="236" height="44" rx="9" fill="#064e3b" stroke="#10b981" />' +
          '<text x="550" y="216" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">VLAN 20 研发/视频 (50% 流量)</text>' +
          '<text x="550" y="232" text-anchor="middle" fill="#6ee7b7" font-size="10">网关: 192.168.20.254 → 走 R2</text>' +
          "</svg>"
        );
      }

      /* idx === 3: BFD 毫秒级联动 */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="BFD 毫秒级检测联动四大协议">' +
        '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💓 BFD 双向转发检测：把超时发现从 40s / 180s 压缩到 30~50ms!</text>' +
        /* BFD 心跳横条 */
        '<rect x="44" y="56" width="672" height="58" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="380" y="80" text-anchor="middle" fill="#ecfdf5" font-size="13" font-weight="800">R1 ⇄ ⚡ BFD 迷你脉冲 (每 10ms × 连续 3 次丢包 = 30ms 报警!) ⇄ R2</text>' +
        '<text x="380" y="101" text-anchor="middle" fill="#a7f3d0" font-size="10.8">通用快检外挂 · 不管中间隔了多少台二层交换机都能毫秒级发现光纤断开</text>' +
        /* 4 个联动卡片 */
        '<rect x="44" y="138" width="156" height="92" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="122" y="164" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="700">联动 VRRP</text>' +
        '<text x="122" y="188" text-anchor="middle" fill="#fca5a5" font-size="10.5">原: ~3.6 秒</text>' +
        '<text x="122" y="210" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">现: ~30-50ms ⚡</text>' +
        '<rect x="216" y="138" width="156" height="92" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="294" y="164" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">联动 OSPF</text>' +
        '<text x="294" y="188" text-anchor="middle" fill="#fca5a5" font-size="10.5">原: 40 秒</text>' +
        '<text x="294" y="210" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">现: 亚百毫秒 ⚡</text>' +
        '<rect x="388" y="138" width="156" height="92" rx="10" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
        '<text x="466" y="164" text-anchor="middle" fill="#c4b5fd" font-size="13" font-weight="700">联动 BGP</text>' +
        '<text x="466" y="188" text-anchor="middle" fill="#fca5a5" font-size="10.5">原: 180 秒</text>' +
        '<text x="466" y="210" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">现: 亚百毫秒 ⚡</text>' +
        '<rect x="560" y="138" width="156" height="92" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="638" y="164" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">联动 静态路由</text>' +
        '<text x="638" y="188" text-anchor="middle" fill="#fca5a5" font-size="10.5">原: 感知不到断</text>' +
        '<text x="638" y="210" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">现: 自动撤销切备 ⚡</text>' +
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
        ">← 上一个</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一个 →</button>" +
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
   * 实验 1：lab-vrrp-bfd-track
   * ======================================================================== */
  function mountLabVrrpBfdTrack(containerEl, onAllMissionsDone) {
    var state = {
      trackOn: false,
      bfdOn: false,
      lbMode: "single-group", // "single-group" | "dual-lb"
      cutSimulated: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>演练背景：</strong>R1 是当前 Master（优先级 120），R2 是 Backup（优先级 100）。先试着直接点「⚡ 模拟挖断 R1 上行光纤」，看看不配 Track 会发生多可怕的黑洞！",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【防黑洞】开启 R1 上行口追踪（vrrp vrid 1 track interface GE0/0/1 reduced 30）", done: false },
        { text: "【毫秒快检】开启 BFD 会话并与 VRRP / 路由协议联动（~30-50ms）", done: false },
        { text: "【满载演练】切换「双组负载分担」并点击「模拟挖断 R1 上行光纤」验证无缝秒切", done: false }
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
      var r1Active = !(state.cutSimulated && state.trackOn);
      var r2Active = state.cutSimulated && state.trackOn;
      var blackhole = state.cutSimulated && !state.trackOn;
      var r1Prio = state.cutSimulated && state.trackOn ? 90 : 120;

      var bannerBg = blackhole ? "#450a0a" : state.cutSimulated && state.trackOn ? "#064e3b" : "#1e293b";
      var bannerBorder = blackhole ? "#ef4444" : state.cutSimulated && state.trackOn ? "#10b981" : "#475569";
      var bannerText = blackhole
        ? "💥 流量黑洞！R1 外网断了却死守 120 分不让位，全公司断网！"
        : state.cutSimulated && state.trackOn
        ? "✅ 成功自愈！R1 自降为 90 分，R2 接管 VIP (" + (state.bfdOn ? "BFD ~35ms 秒切!" : "默认心跳 ~3.6s") + ")"
        : "🛡️ 正常待演练：当前 R1 (120) 为 Master ｜ BFD: " + (state.bfdOn ? "已开启 ✅" : "未开启") + " ｜ 负载: " + (state.lbMode === "dual-lb" ? "双组互备" : "单组主备");

      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="VRRP Track 与 BFD 断纤演练拓扑">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + bannerBg + '" stroke="' + bannerBorder + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.3" font-weight="700">' + escapeHtml(bannerText) + "</text>" +
        /* 外网 */
        '<rect x="296" y="48" width="168" height="30" rx="15" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="380" y="67" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">☁️ 互联网 / 总部骨干</text>' +
        '<line x1="210" y1="104" x2="340" y2="78" stroke="' + (state.cutSimulated ? "#ef4444" : "#10b981") + '" stroke-width="3.5" ' + (state.cutSimulated ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<line x1="550" y1="104" x2="420" y2="78" stroke="' + (r2Active || state.lbMode === "dual-lb" ? "#10b981" : "#64748b") + '" stroke-width="3.5" />' +
        /* R1 / R2 */
        '<rect x="116" y="104" width="188" height="60" rx="10" fill="#1e293b" stroke="' + (blackhole ? "#ef4444" : r1Active ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="210" y="126" text-anchor="middle" fill="#f8fafc" font-size="12.2" font-weight="700">' + (r1Active ? "👑 R1 · Master" : "R1 · 退为 Backup") + "</text>" +
        '<text x="210" y="146" text-anchor="middle" fill="' + (r1Prio < 100 ? "#fca5a5" : "#6ee7b7") + '" font-size="10.6" font-weight="700">优先级: ' + r1Prio + (state.trackOn ? " (Track ✅)" : " (未监视 ⚠️)") + "</text>" +
        '<rect x="456" y="104" width="188" height="60" rx="10" fill="#1e293b" stroke="' + (r2Active ? "#10b981" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="550" y="126" text-anchor="middle" fill="#f8fafc" font-size="12.2" font-weight="700">' + (r2Active ? "👑 R2 · 接管 Master!" : "🛡️ R2 · Backup") + "</text>" +
        '<text x="550" y="146" text-anchor="middle" fill="#fde68a" font-size="10.6" font-weight="700">优先级: 100' + (state.lbMode === "dual-lb" ? " (组2主)" : "") + "</text>" +
        /* BFD 心跳 */
        '<line x1="304" y1="134" x2="456" y2="134" stroke="' + (state.bfdOn ? "#10b981" : "#38bdf8") + '" stroke-width="3" ' + (state.bfdOn ? "" : 'stroke-dasharray="5 4"') + " />" +
        '<rect x="316" y="122" width="128" height="22" rx="11" fill="' + (state.bfdOn ? "#064e3b" : "#0f172a") + '" stroke="' + (state.bfdOn ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="137" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">' + (state.bfdOn ? "💓 BFD 30ms" : "VRRP 3.6s") + "</text>" +
        /* VIP & PC */
        '<line x1="210" y1="164" x2="340" y2="196" stroke="' + (r1Active ? (blackhole ? "#ef4444" : "#10b981") : "#475569") + '" stroke-width="4" />' +
        '<line x1="550" y1="164" x2="420" y2="196" stroke="' + (r2Active || state.lbMode === "dual-lb" ? "#10b981" : "#475569") + '" stroke-width="4" />' +
        '<rect x="200" y="196" width="360" height="36" rx="9" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">💻 员工 PC · VIP 网关: 192.168.10.254' + (state.lbMode === "dual-lb" ? " &amp; 20.254" : "") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var cli =
        "# 华为路由器 R1 核心 VRRP 配置\n" +
        "[R1] interface GE0/0/2\n" +
        "[R1-GE0/0/2] vrrp vrid 1 virtual-ip 192.168.10.254\n" +
        "[R1-GE0/0/2] vrrp vrid 1 priority 120\n";
      cli += state.trackOn
        ? "[R1-GE0/0/2] vrrp vrid 1 track interface GE0/0/1 reduced 30   # 防上行黑洞!\n"
        : "# ⚠️ 未配置 track interface，R1 上行断线时不会让位！\n";
      cli += state.bfdOn
        ? "\n# 开启 BFD 毫秒级检测并联动 VRRP\n" +
          "[R1] bfd\n" +
          "[R1] bfd R1-R2 bind peer-ip 192.168.10.2\n" +
          "[R1-bfd-session-R1-R2] discriminator local 1\n" +
          "[R1-bfd-session-R1-R2] discriminator remote 2\n" +
          "[R1-bfd-session-R1-R2] min-tx-interval 10\n" +
          "[R1-bfd-session-R1-R2] min-rx-interval 10\n" +
          "[R1-GE0/0/2] vrrp vrid 1 track bfd-session 1 reduced 30\n"
        : "\n# ⚠️ 未开启 BFD，默认切换约 3.6s（OSPF 甚至要 40s）\n";
      if (state.lbMode === "dual-lb") {
        cli +=
          "\n# 双组负载分担（VLAN 20 由 R2 当 Master）\n" +
          "[R2-GE0/0/2] vrrp vrid 2 virtual-ip 192.168.20.254\n" +
          "[R2-GE0/0/2] vrrp vrid 2 priority 120\n";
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
        "      <h4>① 上行链路追踪 (Track)</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.trackOn ? " good" : " action") + '" data-act="toggle-track">' +
        (state.trackOn ? "✅ 已开启 track GE0/0/1 (-30)" : "🛡️ 开启 Track 上行监视") +
        "</button>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.bfdOn ? " good" : " action") + '" data-act="toggle-bfd">' +
        (state.bfdOn ? "✅ 已开启 BFD 毫秒检测" : "💓 开启 BFD 毫秒联动") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 备份组部署模式</h4>" +
        '      <select data-ctrl="lb-mode" aria-label="选择 VRRP 备份组模式">' +
        '        <option value="single-group"' + (state.lbMode === "single-group" ? " selected" : "") + ">单备份组 (R2 平时光吃电)</option>" +
        '        <option value="dual-lb"' + (state.lbMode === "dual-lb" ? " selected" : "") + ">双组互备负载分担 (各扛 50%)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 故障模拟演练</h4>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="sim-cut">' +
        (state.cutSimulated ? "🔄 恢复 R1 上行光纤" : "⚡ 模拟挖断 R1 上行光纤") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开华为 VRRP Track &amp; BFD 真实配置对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var trBtn = containerEl.querySelector('[data-act="toggle-track"]');
      if (trBtn) {
        trBtn.addEventListener("click", function () {
          state.trackOn = !state.trackOn;
          if (state.trackOn) {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>Track 上行监视已启用！</strong>一旦 <code>GE0/0/1</code> 断开，R1 优先级自动 <code>120 → 90</code>，主动让位给 R2 杜绝黑洞。";
          } else {
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 你关闭了 Track，如果此时挖断 R1 外网口，就会形成全公司流量黑洞！";
          }
          checkAllDone();
          render();
        });
      }

      var bfdBtn = containerEl.querySelector('[data-act="toggle-bfd"]');
      if (bfdBtn) {
        bfdBtn.addEventListener("click", function () {
          state.bfdOn = !state.bfdOn;
          if (state.bfdOn) {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>BFD 毫秒级脉搏检测已挂接！</strong>切换延迟从 3.6 秒压进 <strong>~30-50ms</strong>，视频会议完全无感知。";
          } else {
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 已关闭 BFD，回退到默认慢速心跳检测。";
          }
          checkAllDone();
          render();
        });
      }

      var lbSel = containerEl.querySelector('[data-ctrl="lb-mode"]');
      if (lbSel) {
        lbSel.addEventListener("change", function () {
          state.lbMode = lbSel.value;
          state.feedbackTone = "";
          state.feedbackHtml =
            state.lbMode === "dual-lb"
              ? "🔧 已切到 <strong>双组互备负载分担</strong>，点击「⚡ 模拟挖断 R1 上行光纤」完成演练！"
              : "🔧 已切回单备份组模式，建议改成双组负载分担让 R2 也分担流量。";
          render();
        });
      }

      var cutBtn = containerEl.querySelector('[data-act="sim-cut"]');
      if (cutBtn) {
        cutBtn.addEventListener("click", function () {
          state.cutSimulated = !state.cutSimulated;
          if (!state.cutSimulated) {
            state.feedbackTone = "";
            state.feedbackHtml = "🔄 R1 上行光纤已修复，优先级恢复 120。";
          } else if (!state.trackOn) {
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>发生流量黑洞！</strong>R1 外网断了却依然拿着 120 优先级赖着不走，全公司上不了网！快点「开启 Track 上行监视」拯救全楼！";
          } else if (state.lbMode === "dual-lb") {
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "🎉 <strong>金融级演练通关！</strong>R1 上行一断立刻降为 90 分，R2 " +
              (state.bfdOn ? "在 <strong>~35ms (BFD)</strong> 内" : "在 ~3.6s 内") +
              "无缝接管 VIP，双组流量全部安全绕过断口！";
          } else {
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>成功避开黑洞！</strong>再把备份组模式改成「双组互备负载分担」并演练一次，就能达成全部 3 项高可靠任务！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  /* ========================================================================
   * 图解 2：viz-roaming-sdwan（4 视角）
   * ======================================================================== */
  function mountVizRoamingSdwan(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · 跨网段发 IP",
        shortLabel: "1. DHCP Relay 中继",
        explain:
          "<strong>50 个部门只需 1 台中心 DHCP 服务器：</strong>DHCP 广播过不了路由器！在部门网关开启 <code>dhcp select relay</code>，网关就把广播打包成<strong>单播</strong>递给机房中心服务器，按来源网段回发准确 IP！"
      },
      {
        badge: "视角 2 / 4 · 防单个网段爆满",
        shortLabel: "2. VLAN Pool 扩容",
        explain:
          "<strong>千人同连 Corp-WiFi 不挤爆：</strong>单个 <code>/24</code> 只有 254 个 IP。用 <strong>VLAN Pool</strong> 把 <code>VLAN 101~104</code> 打成一个共享池子挂在同一个 Wi-Fi 名下，员工自动均匀分流到 4 个子网！"
      },
      {
        badge: "视角 3 / 4 · 视频不断线",
        shortLabel: "3. 二/三层无缝漫游",
        explain:
          "<strong>边走边开视频会不卡顿：</strong>同子网切 AP 叫<strong>二层漫游</strong>（直接秒切）；跨楼层跨子网叫<strong>三层漫游</strong>（AC 自动建隧道把流量锚定回原归属子网 HA），<strong>保证手机 IP 始终不变！</strong>"
      },
      {
        badge: "视角 4 / 4 · 架构师全景图",
        shortLabel: "4. 三大企业全景方案",
        explain:
          "<strong>把所有技术装进真实商业方案：</strong>办公楼看 <strong>CloudCampus 云园区</strong>，服务器机房看 <strong>CloudFabric 云数据中心（Spine-Leaf）</strong>，全国多门店互联看 <strong>SD-WAN（专线 + 宽带智能选路）</strong>！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="DHCP Relay 跨网段中继流程">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">📮 DHCP Relay 中继：广播变单播，1 台中心服务器管全公司 50 个网段!</text>' +
          '<rect x="34" y="88" width="152" height="92" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="110" y="120" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 员工电脑</text>' +
          '<text x="110" y="142" text-anchor="middle" fill="#7dd3fc" font-size="10.5">VLAN 10 刚开机</text>' +
          '<text x="110" y="160" text-anchor="middle" fill="#cbd5e1" font-size="9.8">喊广播: 求个 IP!</text>' +
          '<line x1="186" y1="134" x2="296" y2="134" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="6 4" />' +
          '<rect x="196" y="102" width="90" height="22" rx="6" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="241" y="117" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">广播 Discover</text>' +
          '<rect x="296" y="76" width="168" height="116" rx="11" fill="#1e293b" stroke="#10b981" stroke-width="2.5" />' +
          '<text x="380" y="112" text-anchor="middle" fill="#f8fafc" font-size="12.8" font-weight="700">🛡️ 部门网关</text>' +
          '<text x="380" y="135" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">开启 DHCP Relay</text>' +
          '<text x="380" y="156" text-anchor="middle" fill="#cbd5e1" font-size="9.8">把广播包装成单播</text>' +
          '<text x="380" y="173" text-anchor="middle" fill="#93c5fd" font-size="9.5">带上网段标签 GIADDR</text>' +
          '<line x1="464" y1="134" x2="574" y2="134" stroke="#10b981" stroke-width="4" />' +
          '<rect x="474" y="102" width="90" height="22" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="519" y="117" text-anchor="middle" fill="#a7f3d0" font-size="9.6" font-weight="700">单播跨网段</text>' +
          '<rect x="574" y="88" width="152" height="92" rx="10" fill="#1e293b" stroke="#8b5cf6" stroke-width="2.2" />' +
          '<text x="650" y="120" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🖥️ 中心 DHCP</text>' +
          '<text x="650" y="142" text-anchor="middle" fill="#c4b5fd" font-size="10.5">10.100.1.10</text>' +
          '<text x="650" y="160" text-anchor="middle" fill="#cbd5e1" font-size="9.8">统一管理 50 个池子</text>' +
          '<rect x="34" y="210" width="692" height="32" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="230" text-anchor="middle" fill="#e2e8f0" font-size="11">💡 省钱又省心：不用在每层楼摆 DHCP 服务器，改 DNS 只需在中心改一次！</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="VLAN Pool 解决单网段爆满">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">🏟️ VLAN Pool：同一个 Wi-Fi 招牌，底层自动分流到 4 个大厅防挤爆!</text>' +
          '<rect x="230" y="54" width="300" height="44" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="380" y="75" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">📶 统一 SSID: Corp-WiFi (800+ 人同时连)</text>' +
          '<text x="380" y="91" text-anchor="middle" fill="#7dd3fc" font-size="10">绑定 VLAN Pool · 自动按哈希均匀分配</text>' +
          '<line x1="290" y1="98" x2="112" y2="148" stroke="#10b981" stroke-width="3" />' +
          '<line x1="350" y1="98" x2="290" y2="148" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="410" y1="98" x2="470" y2="148" stroke="#8b5cf6" stroke-width="3" />' +
          '<line x1="470" y1="98" x2="648" y2="148" stroke="#f59e0b" stroke-width="3" />' +
          '<rect x="38" y="148" width="148" height="58" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="112" y="172" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">VLAN 101</text>' +
          '<text x="112" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">~200 人 / 254 IP</text>' +
          '<rect x="216" y="148" width="148" height="58" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="290" y="172" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">VLAN 102</text>' +
          '<text x="290" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">~200 人 / 254 IP</text>' +
          '<rect x="396" y="148" width="148" height="58" rx="9" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="470" y="172" text-anchor="middle" fill="#c4b5fd" font-size="12" font-weight="700">VLAN 103</text>' +
          '<text x="470" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">~200 人 / 254 IP</text>' +
          '<rect x="574" y="148" width="148" height="58" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="648" y="172" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">VLAN 104</text>' +
          '<text x="648" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">~200 人 / 254 IP</text>' +
          '<rect x="38" y="218" width="684" height="30" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="237" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">✅ 总容量 1000+ IP 且广播风暴缩小 4 倍，员工全程只连同一个 Corp-WiFi！</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="WLAN 二三层无缝漫游图解">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🚶 二/三层无缝漫游 + 双 AC 热备：从 1 楼走到 8 楼开视频不掉线!</text>' +
          /* 双 AC */
          '<rect x="196" y="52" width="156" height="44" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="274" y="72" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🧠 主 AC-1 (Active)</text>' +
          '<text x="274" y="88" text-anchor="middle" fill="#6ee7b7" font-size="9.6">三层锚定原 IP 不变</text>' +
          '<rect x="408" y="52" width="156" height="44" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="486" y="72" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🧠 备 AC-2 (Standby)</text>' +
          '<text x="486" y="88" text-anchor="middle" fill="#fde68a" font-size="9.6">主 AC 断电秒接管</text>' +
          '<line x1="352" y1="74" x2="408" y2="74" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3" />' +
          /* CAPWAP 隧道 */
          '<line x1="250" y1="96" x2="174" y2="146" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="300" y1="96" x2="586" y2="146" stroke="#10b981" stroke-width="3" stroke-dasharray="6 4" />' +
          /* AP1 & AP2 */
          '<rect x="78" y="146" width="192" height="52" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="174" y="168" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📡 1F · AP-1 (VLAN 101)</text>' +
          '<text x="174" y="186" text-anchor="middle" fill="#7dd3fc" font-size="10">原归属子网 (HA 锚点)</text>' +
          '<rect x="490" y="146" width="192" height="52" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="586" y="168" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📡 8F · AP-2 (VLAN 102)</text>' +
          '<text x="586" y="186" text-anchor="middle" fill="#6ee7b7" font-size="10">经隧道回原 HA 保 IP 不变!</text>' +
          /* 漫游箭头 */
          '<line x1="276" y1="172" x2="480" y2="172" stroke="#f59e0b" stroke-width="3.2" />' +
          '<polygon points="478,166 490,172 478,178" fill="#f59e0b" />' +
          '<text x="380" y="163" text-anchor="middle" fill="#fde68a" font-size="10.4" font-weight="700">📱 边走边打视频电话</text>' +
          '<rect x="78" y="212" width="604" height="32" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="232" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">✅ 二层漫游（同 VLAN 直接切） ｜ 三层漫游（跨 VLAN 锚定隧道保 IP 不变）！</text>' +
          "</svg>"
        );
      }

      /* idx === 3: 三大全景解决方案 */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="华为企业数通三大全景方案">' +
        '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🌍 华为企业数通三大全景解决方案（架构师宏观视野）</text>' +
        /* CloudCampus */
        '<rect x="34" y="56" width="218" height="178" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="143" y="88" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="800">🏢 CloudCampus</text>' +
        '<text x="143" y="108" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">云园区网络</text>' +
        '<text x="143" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10.5">写字楼 / 学校 / 医院</text>' +
        '<text x="143" y="162" text-anchor="middle" fill="#7dd3fc" font-size="10.2">VLAN · OSPF · VRRP/BFD</text>' +
        '<text x="143" y="182" text-anchor="middle" fill="#7dd3fc" font-size="10.2">VLAN Pool · 无缝漫游</text>' +
        '<text x="143" y="212" text-anchor="middle" fill="#94a3b8" font-size="10">关注办公接入体验与安全</text>' +
        /* CloudFabric */
        '<rect x="271" y="56" width="218" height="178" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="380" y="88" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="800">☁️ CloudFabric</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">云数据中心网络</text>' +
        '<text x="380" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10.5">云计算 / AI 算力机房</text>' +
        '<text x="380" y="162" text-anchor="middle" fill="#a7f3d0" font-size="10.2">Spine-Leaf 全互联</text>' +
        '<text x="380" y="182" text-anchor="middle" fill="#a7f3d0" font-size="10.2">BGP EVPN · 东西向无阻塞</text>' +
        '<text x="380" y="212" text-anchor="middle" fill="#94a3b8" font-size="10">关注超大带宽与极低延迟</text>' +
        /* SD-WAN */
        '<rect x="508" y="56" width="218" height="178" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" />' +
        '<text x="617" y="88" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">🌐 SD-WAN</text>' +
        '<text x="617" y="108" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">智能广域互联</text>' +
        '<text x="617" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10.5">全国/全球多分支连锁门店</text>' +
        '<text x="617" y="162" text-anchor="middle" fill="#fcd34d" font-size="10.2">MPLS 专线 + 宽带混跑</text>' +
        '<text x="617" y="182" text-anchor="middle" fill="#fcd34d" font-size="10.2">按应用智能选路秒切换</text>' +
        '<text x="617" y="212" text-anchor="middle" fill="#94a3b8" font-size="10">省专线费又保关键业务</text>' +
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
        ">← 上一个</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一个 →</button>" +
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
   * 实验 2：lab-dhcp-relay-wlan
   * ======================================================================== */
  function mountLabDhcpRelayWlan(containerEl, onAllMissionsDone) {
    var state = {
      dhcpMode: "no-relay", // "no-relay" | "fifty-servers" | "relay-ok"
      ssidMode: "single-24", // "single-24" | "vlan-pool-ok"
      haWanMode: "single-ac", // "single-ac" | "dual-sdwan-ok"
      tested: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>总部升级任务：</strong>800 名员工每天抢一个 <code>/24</code> Wi-Fi 导致集体断连，40 个子网跨网段领不到 IP，还担心 AC 宕机与分支专线抖动！请配好下面 3 项并点击运行模拟。",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【跨网段发 IP】在网关开启 DHCP Relay 统一指向中心服务器 10.100.1.10", done: false },
        { text: "【防 IP 枯竭】将 Corp-WiFi 升级为 VLAN Pool (VLAN 101-104 容 1000+ 人)", done: false },
        { text: "【高可用与广域】选用「双 AC 热备 + SD-WAN 智能选路」并点击运行 800 人模拟", done: false }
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
      var dOk = state.dhcpMode === "relay-ok";
      var pOk = state.ssidMode === "vlan-pool-ok";
      var hOk = state.haWanMode === "dual-sdwan-ok";
      var allOk = dOk && pOk && hOk && state.tested;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="大型园区 DHCP Relay 与 VLAN Pool 改造拓扑">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#475569") + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.4" font-weight="700">' +
        (allOk
          ? "🎉 800 人全楼测试通关：DHCP 中继顺畅 · VLAN Pool 不爆满 · 双 AC + SD-WAN 稳如磐石！"
          : "🏗️ 总部改造进行中：请逐项把红/黄短板升级成绿色高可靠方案！") +
        "</text>" +
        /* 3 张状态卡片 */
        '<rect x="26" y="56" width="224" height="168" rx="11" fill="#1e293b" stroke="' + (dOk ? "#10b981" : "#ef4444") + '" stroke-width="2.4" />' +
        '<text x="138" y="84" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">① 跨网段 DHCP</text>' +
        '<text x="138" y="114" text-anchor="middle" fill="' + (dOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.5" font-weight="700">' +
        escapeHtml(
          state.dhcpMode === "relay-ok"
            ? "✅ DHCP Relay → 10.100.1.10"
            : state.dhcpMode === "fifty-servers"
            ? "⚠️ 摆 40 台服务器 (烧钱难管)"
            : "❌ 未开 Relay (广播被拦)"
        ) +
        "</text>" +
        '<text x="138" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.2">40 个部门统一领号</text>' +
        '<text x="138" y="170" text-anchor="middle" fill="#93c5fd" font-size="10">单播精准转发</text>' +
        '<text x="138" y="204" text-anchor="middle" fill="' + (dOk ? "#6ee7b7" : "#94a3b8") + '" font-size="11" font-weight="700">' + (dOk ? "已达标 ✅" : "待优化") + "</text>" +

        '<rect x="268" y="56" width="224" height="168" rx="11" fill="#1e293b" stroke="' + (pOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">② Corp-WiFi 容量</text>' +
        '<text x="380" y="114" text-anchor="middle" fill="' + (pOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11.5" font-weight="700">' +
        escapeHtml(
          pOk ? "✅ VLAN Pool (101~104)" : "❌ 单 /24 (仅 254 IP)"
        ) +
        "</text>" +
        '<text x="380" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.2">800 人同时连同一个 SSID</text>' +
        '<text x="380" y="170" text-anchor="middle" fill="#7dd3fc" font-size="10">' + (pOk ? "1000+ IP 裕量充足!" : "546 人直接连不上!") + "</text>" +
        '<text x="380" y="204" text-anchor="middle" fill="' + (pOk ? "#6ee7b7" : "#94a3b8") + '" font-size="11" font-weight="700">' + (pOk ? "已达标 ✅" : "待扩容") + "</text>" +

        '<rect x="510" y="56" width="224" height="168" rx="11" fill="#1e293b" stroke="' + (hOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="622" y="84" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">③ 双 AC &amp; 广域网</text>' +
        '<text x="622" y="114" text-anchor="middle" fill="' + (hOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11.5" font-weight="700">' +
        escapeHtml(
          hOk ? "✅ 双 AC 热备 + SD-WAN" : "❌ 单 AC 无冗余"
        ) +
        "</text>" +
        '<text x="622" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.2">跨楼层三层漫游不断视频</text>' +
        '<text x="622" y="170" text-anchor="middle" fill="#fde68a" font-size="10">' + (hOk ? "专线+宽带智能选路!" : "AC 一挂全楼 Wi-Fi 瘫!") + "</text>" +
        '<text x="622" y="204" text-anchor="middle" fill="' + (hOk ? "#6ee7b7" : "#94a3b8") + '" font-size="11" font-weight="700">' + (hOk ? "已达标 ✅" : "待加固") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return (
        "# ① 部门网关：开启 DHCP Relay 跨网段中继\n" +
        (state.dhcpMode === "relay-ok"
          ? "[Agg-SW] interface Vlanif101\n[Agg-SW-Vlanif101] dhcp select relay\n[Agg-SW-Vlanif101] dhcp relay server-ip 10.100.1.10\n"
          : "# ⚠️ 尚未配置 dhcp select relay\n") +
        "\n# ② AC 控制器：配置 VLAN Pool 扩容至 1000+ 终端\n" +
        (state.ssidMode === "vlan-pool-ok"
          ? "[AC1] vlan pool CorpPool\n[AC1-vlan-pool-CorpPool] vlan 101 to 104\n[AC1-vlan-pool-CorpPool] assignment hash\n"
          : "# ⚠️ 单 VLAN /24 最多仅 254 个可用 IP！\n") +
        "\n# ③ AC 双链路热备 + 广域 SD-WAN 智能选路\n" +
        (state.haWanMode === "dual-sdwan-ok"
          ? "[AC1-wlan-view] ap-system-profile name default\n[AC1-wlan-ap-system-prof-default] primary-access ac-ip 10.0.0.1\n[AC1-wlan-ap-system-prof-default] backup-access ac-ip 10.0.0.2\n# SD-WAN: ERP/视频优先走 MPLS 专线，网页走宽带，抖动自动切换"
          : "# ⚠️ 单 AC 存在单点故障风险")
      );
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
        '    <div class="lab-ctrl-card">' +
        "      <h4>① 40 个部门怎么发 IP？</h4>" +
        '      <select data-ctrl="dhcp-mode" aria-label="选择 DHCP 部署方案">' +
        '        <option value="no-relay"' + (state.dhcpMode === "no-relay" ? " selected" : "") + ">不开 Relay（广播过不去网关）</option>" +
        '        <option value="fifty-servers"' + (state.dhcpMode === "fifty-servers" ? " selected" : "") + ">每个部门摆 1 台独立 DHCP</option>" +
        '        <option value="relay-ok"' + (state.dhcpMode === "relay-ok" ? " selected" : "") + ">网关开 DHCP Relay 找中心 10.100.1.10</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 800 人同连 Corp-WiFi</h4>" +
        '      <select data-ctrl="ssid-mode" aria-label="选择无线地址池方案">' +
        '        <option value="single-24"' + (state.ssidMode === "single-24" ? " selected" : "") + ">单个 /24 网段（254 IP 爆满）</option>" +
        '        <option value="vlan-pool-ok"' + (state.ssidMode === "vlan-pool-ok" ? " selected" : "") + ">VLAN Pool (VLAN 101-104)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ AC 可靠性与分支互联</h4>" +
        '      <select data-ctrl="hawan-mode" aria-label="选择 AC 与广域网方案">' +
        '        <option value="single-ac"' + (state.haWanMode === "single-ac" ? " selected" : "") + ">单 AC 无备 + 单一专线</option>" +
        '        <option value="dual-sdwan-ok"' + (state.haWanMode === "dual-sdwan-ok" ? " selected" : "") + ">双 AC 热备 + SD-WAN 智能选路</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-sim">🚀 运行 800 人漫游与断链模拟</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开华为 DHCP Relay / VLAN Pool / 双 AC 热备配置对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var dhcpSel = containerEl.querySelector('[data-ctrl="dhcp-mode"]');
      if (dhcpSel) {
        dhcpSel.addEventListener("change", function () {
          state.dhcpMode = dhcpSel.value;
          state.tested = false;
          if (state.dhcpMode === "relay-ok") {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>DHCP Relay 部署正确！</strong>只需 1 台中心服务器就能服务全公司 40 个部门子网，运维成本直降！";
          } else if (state.dhcpMode === "fifty-servers") {
            state.missions[0].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 摆 40 台独立服务器太烧钱且改一次 DNS 要改 40 遍！试试在网关开启 <strong>DHCP Relay</strong>。";
          } else {
            state.missions[0].done = false;
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ 广播过不了路由器，未开 Relay 的部门员工将一直领到 <code>169.254.x.x</code> 断网！";
          }
          checkAllDone();
          render();
        });
      }

      var ssidSel = containerEl.querySelector('[data-ctrl="ssid-mode"]');
      if (ssidSel) {
        ssidSel.addEventListener("change", function () {
          state.ssidMode = ssidSel.value;
          state.tested = false;
          if (state.ssidMode === "vlan-pool-ok") {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>VLAN Pool 已生效！</strong>4 个子网提供 1000+ 可用 IP，员工全程无感知共享同一个 <code>Corp-WiFi</code>。";
          } else {
            state.missions[1].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 单个 <code>/24</code> 网段只有 254 个可用地址，800 人一上班就会挤爆大半！";
          }
          checkAllDone();
          render();
        });
      }

      var hwSel = containerEl.querySelector('[data-ctrl="hawan-mode"]');
      if (hwSel) {
        hwSel.addEventListener("change", function () {
          state.haWanMode = hwSel.value;
          state.tested = false;
          state.feedbackTone = "";
          state.feedbackHtml = "🔧 已调整 AC 与广域网方案，点击「🚀 运行 800 人漫游与断链模拟」进行验证！";
          render();
        });
      }

      var runBtn = containerEl.querySelector('[data-act="run-sim"]');
      if (runBtn) {
        runBtn.addEventListener("click", function () {
          state.tested = true;
          if (state.haWanMode !== "dual-sdwan-ok") {
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>演练告警：</strong>主 AC 故障导致全楼 800 人 Wi-Fi 瞬间中断，且单一专线抖动无备路！请切换为 <strong>双 AC 热备 + SD-WAN 智能选路</strong>。";
          } else if (state.dhcpMode !== "relay-ok" || state.ssidMode !== "vlan-pool-ok") {
            state.missions[2].done = true;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ <strong>高可靠已达标，但还有短板：</strong>请顺手把前面的 DHCP Relay 和 VLAN Pool 也勾绿，800 人模拟就能满星通关！";
          } else {
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "🎉 <strong>HCIP-Core 总部升级大满贯！</strong>DHCP Relay 精准发号、VLAN Pool 轻松容纳 800+ 终端、三层漫游视频不断线、双 AC 热备 + SD-WAN 智能选路全线绿灯！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  regViz("viz-vrrp-bfd-switch", mountVizVrrpBfdSwitch);
  regLab("lab-vrrp-bfd-track", mountLabVrrpBfdTrack);
  regViz("viz-roaming-sdwan", mountVizRoamingSdwan);
  regLab("lab-dhcp-relay-wlan", mountLabDhcpRelayWlan);
})();
