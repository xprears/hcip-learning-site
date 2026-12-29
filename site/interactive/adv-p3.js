/* ==========================================================================
 * 数通小白成长营 · HCIP-Adv Batch C (MPLS VPN 双层标签 & 排障割接回退)
 * 注册组件：
 *   - viz-mpls-vpn-double-label
 *   - lab-mpls-rd-rt-vpn
 *   - viz-cutover-rollback
 *   - lab-troubleshoot-cutover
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
   * 图解 1：viz-mpls-vpn-double-label（4 视角）
   * ======================================================================== */
  function mountVizMplsVpnDoubleLabel(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · MPLS 与 PHP",
        shortLabel: "1. Push/Swap/Pop/PHP",
        explain:
          "<strong>LDP 自动建好标签通道（LSP）：</strong>入口 PE1 <strong>Push</strong> 贴外层标签 <code>1024</code>；倒数第二跳 P 收到出口 PE2 通告的特殊标签 <code>3 (Implicit Null)</code>，提前帮它 <strong>Pop 弹出外层签（PHP）</strong>，大幅减轻出口 PE 负担！"
      },
      {
        badge: "视角 2 / 4 · 解决地址撞号",
        shortLabel: "2. VRF + RD 消撞号",
        explain:
          "<strong>两家客户都用 <code>192.168.1.0/24</code> 怎么办？</strong>在 PE 上切开两个独立抽屉 <strong>VRF</strong>，再给前缀加 8 字节唯一 <strong>RD</strong>：银行变 <code>100:1:192.168.1.0/24</code>、超市变 <code>200:1:192.168.1.0/24</code>（VPNv4），从此绝不撞号！"
      },
      {
        badge: "视角 3 / 4 · 控制面（右→左）",
        shortLabel: "3. 控制面 MP-IBGP",
        explain:
          "<strong>路由从右往左传（CE2 → PE2 → MP-IBGP → PE1 → CE1）：</strong>PE2 贴上 <code>Export RT 100:100</code> 与<strong>内层 VPN 标签 1050</strong> 经 MP-IBGP 发给 PE1；PE1 只收匹配 <code>Import RT 100:100</code> 的银行抽屉——<strong>核心 P 完全不知客户路由！</strong>"
      },
      {
        badge: "视角 4 / 4 · 转发面（左→右）",
        shortLabel: "4. 转发面双层标签",
        explain:
          "<strong>包裹从左往右飞（CE1 → PE1 → P → PE2 → CE2）：</strong>PE1 套上<strong>「外层公网 LDP 签 1024 | 内层私网 VPN 签 1050」</strong>！核心 P 只看外层盲运（并在 PHP 弹掉外层）；PE2 拆掉内层 <code>1050</code> 精准送到银行分部 CE2！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="MPLS LDP Push Swap Pop 与 PHP 示意图">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🎫 MPLS 标签转发：Push (贴签) → Swap (换签) → PHP 提前弹出 (Pop 标签3)</text>' +
          '<line x1="158" y1="128" x2="298" y2="128" stroke="#38bdf8" stroke-width="4.5" />' +
          '<line x1="462" y1="128" x2="602" y2="128" stroke="#10b981" stroke-width="4.5" stroke-dasharray="7 4" />' +
          /* 标签气泡 */
          '<rect x="180" y="88" width="96" height="26" rx="13" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="228" y="105" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">Label: 1024</text>' +
          '<rect x="480" y="88" width="106" height="26" rx="13" fill="#064e3b" stroke="#10b981" />' +
          '<text x="533" y="105" text-anchor="middle" fill="#a7f3d0" font-size="10.2" font-weight="700">已 Pop 弹出!</text>' +
          /* PE1 / P / PE2 */
          '<rect x="34" y="88" width="124" height="80" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="96" y="118" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">PE1 (入口)</text>' +
          '<text x="96" y="140" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">Push 贴签</text>' +
          '<text x="96" y="158" text-anchor="middle" fill="#cbd5e1" font-size="9.6">压入外层 1024</text>' +
          '<rect x="298" y="88" width="164" height="80" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="380" y="116" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">P 核心 (倒数第2跳)</text>' +
          '<text x="380" y="138" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">收到标签 3 → 执行 PHP!</text>' +
          '<text x="380" y="156" text-anchor="middle" fill="#cbd5e1" font-size="9.6">提前 Pop 弹掉外层签</text>' +
          '<rect x="602" y="88" width="124" height="80" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="664" y="118" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">PE2 (出口)</text>' +
          '<text x="664" y="140" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">轻松直达!</text>' +
          '<text x="664" y="158" text-anchor="middle" fill="#cbd5e1" font-size="9.6">少撕一层外签</text>' +
          '<rect x="34" y="198" width="692" height="36" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="220" text-anchor="middle" fill="#e2e8f0" font-size="11.2">💡 记住：特殊标签值 3 = Implicit Null（隐式空标签），触发倒数第二跳提前弹出 PHP！</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="VRF 与 RD 消除重叠地址撞号">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🗄️ VRF 隔离抽屉 + RD 唯一前缀：彻底消灭两家客户 192.168.1.0/24 撞号!</text>' +
          /* 银行抽屉 */
          '<rect x="44" y="58" width="318" height="148" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="203" y="84" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="700">🏦 抽屉 1: VRF-Bank (银行 A)</text>' +
          '<text x="203" y="114" text-anchor="middle" fill="#fca5a5" font-size="11">原私网: 192.168.1.0/24 (撞号!)</text>' +
          '<rect x="68" y="130" width="270" height="32" rx="8" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="203" y="150" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">RD 100:1 + IP = 100:1:192.168.1.0/24</text>' +
          '<text x="203" y="186" text-anchor="middle" fill="#7dd3fc" font-size="10.2">贴纸 Export RT: 100:100</text>' +
          /* 超市抽屉 */
          '<rect x="398" y="58" width="318" height="148" rx="11" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="557" y="84" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">🛒 抽屉 2: VRF-Retail (超市 B)</text>' +
          '<text x="557" y="114" text-anchor="middle" fill="#fca5a5" font-size="11">原私网: 192.168.1.0/24 (撞号!)</text>' +
          '<rect x="422" y="130" width="270" height="32" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="557" y="150" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-weight="700">RD 200:1 + IP = 200:1:192.168.1.0/24</text>' +
          '<text x="557" y="186" text-anchor="middle" fill="#6ee7b7" font-size="10.2">贴纸 Export RT: 200:200</text>' +
          '<rect x="44" y="218" width="672" height="28" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="236" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">✅ RD 管唯一（防撞号变成 VPNv4） ｜ RT 管互通（只允许贴纸匹配的站点互访）!</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="MPLS VPN 控制面 MP-IBGP 从右往左传路由">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#c4b5fd" font-size="13" font-weight="700">⬅️ 控制面（路由从右往左传）：MP-IBGP 跨过核心 P 直递 PE1!</text>' +
          /* MP-IBGP 飞跃虚线拱桥 */
          '<path d="M 556 112 Q 380 42 204 112" fill="none" stroke="#8b5cf6" stroke-width="4" stroke-dasharray="7 4" />' +
          '<polygon points="204,112 218,101 215,115" fill="#8b5cf6" />' +
          '<rect x="242" y="54" width="276" height="38" rx="9" fill="#2e1065" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="380" y="70" text-anchor="middle" fill="#f5f3ff" font-size="10.8" font-weight="700">VPNv4: 100:1:192.168.1.0/24</text>' +
          '<text x="380" y="85" text-anchor="middle" fill="#c4b5fd" font-size="10">Export RT 100:100 ｜ 内层签: 1050</text>' +
          /* CE1 / PE1 / P / PE2 / CE2 */
          '<rect x="26" y="114" width="88" height="68" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="70" y="144" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">银行 CE1</text>' +
          '<text x="70" y="164" text-anchor="middle" fill="#7dd3fc" font-size="9.5">总部网</text>' +
          '<rect x="142" y="114" width="124" height="68" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="204" y="140" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">PE1 (银行)</text>' +
          '<text x="204" y="160" text-anchor="middle" fill="#6ee7b7" font-size="9.8">Import 100:100 ✅</text>' +
          '<rect x="318" y="122" width="124" height="56" rx="9" fill="#1e293b" stroke="#475569" stroke-width="2" />' +
          '<text x="380" y="148" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="700">核心 P 路由器</text>' +
          '<text x="380" y="165" text-anchor="middle" fill="#fca5a5" font-size="9.6">0 条客户路由!</text>' +
          '<rect x="494" y="114" width="124" height="68" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
          '<text x="556" y="140" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">PE2 (银行)</text>' +
          '<text x="556" y="160" text-anchor="middle" fill="#fde68a" font-size="9.8">分配内签 1050</text>' +
          '<rect x="646" y="114" width="88" height="68" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="690" y="144" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">银行 CE2</text>' +
          '<text x="690" y="164" text-anchor="middle" fill="#6ee7b7" font-size="9.5">192.168.1.0</text>' +
          '<line x1="114" y1="148" x2="142" y2="148" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="618" y1="148" x2="646" y2="148" stroke="#10b981" stroke-width="3" />' +
          '<rect x="26" y="206" width="708" height="34" rx="8" fill="#1e293b" stroke="#8b5cf6" />' +
          '<text x="380" y="227" text-anchor="middle" fill="#ede9fe" font-size="11.2">💡 控制面通过 MP-IBGP 在 PE1 与 PE2 间端到端传递 VPNv4 路由 + 内层签，P 路由器彻底减负!</text>' +
          "</svg>"
        );
      }

      /* idx === 3: 转发面双层标签 */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="MPLS VPN 转发面双层标签从左往右穿越">' +
        '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">➡️ 转发面（数据包从左往右飞）：外层公网签 1024 + 内层银行签 1050!</text>' +
        /* 连线 */
        '<line x1="114" y1="116" x2="142" y2="116" stroke="#38bdf8" stroke-width="3.5" />' +
        '<line x1="266" y1="116" x2="318" y2="116" stroke="#10b981" stroke-width="5" />' +
        '<line x1="442" y1="116" x2="494" y2="116" stroke="#8b5cf6" stroke-width="5" />' +
        '<line x1="618" y1="116" x2="646" y2="116" stroke="#10b981" stroke-width="3.5" />' +
        /* 节点 */
        '<rect x="26" y="84" width="88" height="64" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="70" y="114" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">银行 CE1</text>' +
        '<text x="70" y="132" text-anchor="middle" fill="#cbd5e1" font-size="9.5">普通 IP 包</text>' +
        '<rect x="142" y="80" width="124" height="72" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="204" y="110" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">PE1 入口</text>' +
        '<text x="204" y="132" text-anchor="middle" fill="#fde68a" font-size="10">连贴双层签!</text>' +
        '<rect x="318" y="80" width="124" height="72" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" />' +
        '<text x="380" y="110" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">P 核心盲运</text>' +
        '<text x="380" y="132" text-anchor="middle" fill="#fde68a" font-size="10">PHP 弹外层 1024</text>' +
        '<rect x="494" y="80" width="124" height="72" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="556" y="110" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">PE2 出口</text>' +
        '<text x="556" y="132" text-anchor="middle" fill="#6ee7b7" font-size="10">撕内层 1050 交付</text>' +
        '<rect x="646" y="84" width="88" height="64" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="690" y="114" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">银行 CE2</text>' +
        '<text x="690" y="132" text-anchor="middle" fill="#6ee7b7" font-size="9.5">收到纯 IP 包 ✅</text>' +
        /* 底部双层标签透视图 */
        '<rect x="148" y="176" width="194" height="44" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="245" y="195" text-anchor="middle" fill="#ecfdf5" font-size="10.8" font-weight="700">外层公网签: 1024 (LDP)</text>' +
        '<text x="245" y="211" text-anchor="middle" fill="#a7f3d0" font-size="9.5">P 路由器只看这一层</text>' +
        '<rect x="350" y="176" width="194" height="44" rx="8" fill="#2e1065" stroke="#8b5cf6" stroke-width="2" />' +
        '<text x="447" y="195" text-anchor="middle" fill="#f5f3ff" font-size="10.8" font-weight="700">内层私网签: 1050 (BGP)</text>' +
        '<text x="447" y="211" text-anchor="middle" fill="#c4b5fd" font-size="9.5">PE2 凭此进银行抽屉</text>' +
        '<rect x="552" y="176" width="136" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="620" y="202" text-anchor="middle" fill="#e0f2fe" font-size="10.8" font-weight="700">原 IP 数据包</text>' +
        '<text x="380" y="242" text-anchor="middle" fill="#cbd5e1" font-size="10.5">口诀：外公内私，PE 贴撕两头管，P 路由器只运大麻袋！</text>' +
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
   * 实验 1：lab-mpls-rd-rt-vpn
   * ======================================================================== */
  function mountLabMplsRdRtVpn(containerEl, onAllMissionsDone) {
    var state = {
      retailRd: "100:1", // collides with bank RD 100:1 initially!
      bankImportRt: "200:200", // wrong initially -> leaks retail route!
      shamLink: false,
      tested: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>运营商开通工单：</strong>银行 A（固定 <code>RD 100:1</code>、<code>Export RT 100:100</code>）和超市 B <strong>都用了 <code>192.168.1.0/24</code></strong>！请消除 RD 撞号、修正 RT 严防跨客户泄密，再启用 Sham-Link 发射双层标签包！",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【RD 消撞号】将超市 B 的 RD 设为 200:1（与银行 A 的 100:1 区分开）", done: false },
        { text: "【RT 精准隔离】将银行 PE1 的 Import RT 设为 100:100（匹配银行而非超市 200:200）", done: false },
        { text: "【双层转发+防绕远】开启 OSPF Sham-Link 并点击「发射银行私网测试包」验证双层标签", done: false }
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
      var rdOk = state.retailRd === "200:1";
      var rtOk = state.bankImportRt === "100:100";
      var allOk = rdOk && rtOk && state.shamLink && state.tested;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="MPLS VPN RD RT 与双层标签实验拓扑">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + (allOk ? "#064e3b" : !rtOk ? "#450a0a" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : !rtOk ? "#ef4444" : "#475569") + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.3" font-weight="700">' +
        escapeHtml(
          allOk
            ? "🎉 专网开通大捷：[外签 1024 | 内签 1050] 盲穿核心 P 精准直达银行 CE2，超市零泄露！"
            : !rtOk
            ? "🚨 严重安全告警：银行 PE1 误收超市 RT 200:200，导致跨客户路由泄露！"
            : !rdOk
            ? "⚠️ RD 撞号：银行与超市都用 100:1，VPNv4 路由冲突！"
            : "✅ RD 与 RT 已合规！开启 Sham-Link 并点击发射测试包！"
        ) +
        "</text>" +
        /* 3 张关键配置卡 */
        '<rect x="26" y="56" width="222" height="114" rx="10" fill="#1e293b" stroke="' + (rdOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="137" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">① PE 抽屉 RD</text>' +
        '<text x="137" y="108" text-anchor="middle" fill="#7dd3fc" font-size="10.8">银行 A: 100:1</text>' +
        '<text x="137" y="130" text-anchor="middle" fill="' + (rdOk ? "#6ee7b7" : "#fca5a5") + '" font-size="10.8" font-weight="700">超市 B: ' + escapeHtml(state.retailRd) + (rdOk ? " ✅" : " (撞号!)") + "</text>" +
        '<text x="137" y="152" text-anchor="middle" fill="#cbd5e1" font-size="9.6">都用 192.168.1.0/24</text>' +

        '<rect x="269" y="56" width="222" height="114" rx="10" fill="#1e293b" stroke="' + (rtOk ? "#10b981" : "#ef4444") + '" stroke-width="2.2" />' +
        '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">② 银行 PE1 收件 RT</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#7dd3fc" font-size="10.8">银行 Export: 100:100</text>' +
        '<text x="380" y="130" text-anchor="middle" fill="' + (rtOk ? "#6ee7b7" : "#fca5a5") + '" font-size="10.8" font-weight="700">PE1 Import: ' + escapeHtml(state.bankImportRt) + (rtOk ? " ✅" : " (错收超市!)") + "</text>" +
        '<text x="380" y="152" text-anchor="middle" fill="#cbd5e1" font-size="9.6">核心 P: 0 条客户路由</text>' +

        '<rect x="512" y="56" width="222" height="114" rx="10" fill="#1e293b" stroke="' + (state.shamLink ? "#10b981" : "#475569") + '" stroke-width="2.2" />' +
        '<text x="623" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">③ OSPF Sham-Link</text>' +
        '<text x="623" y="114" text-anchor="middle" fill="' + (state.shamLink ? "#6ee7b7" : "#fcd34d") + '" font-size="11.2" font-weight="700">' + (state.shamLink ? "已启用 ✅ 走高速主干" : "未启用 (易误走低速后门)") + "</text>" +
        '<text x="623" y="148" text-anchor="middle" fill="#cbd5e1" font-size="9.8">伪装为正宗 OSPF 内部链路</text>' +

        /* 底部双层标签路径 */
        '<rect x="26" y="186" width="708" height="46" rx="9" fill="#0f172a" stroke="' + (allOk ? "#10b981" : "#334155") + '" stroke-width="1.8" />' +
        '<text x="380" y="214" text-anchor="middle" fill="' + (allOk ? "#6ee7b7" : "#cbd5e1") + '" font-size="11.2" font-weight="700">' +
        (allOk
          ? "🏦 银行 CE1 ──→ PE1 [外 LDP 1024 | 内 VPN 1050] ──→ P (PHP 弹外签) ──→ PE2 (拆内签) ──→ 银行 CE2 ✅"
          : "等待完成配置并点击下方「🚀 发射银行私网测试包」查看双层标签穿越结果") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return (
        "# ① 银行 A VRF 实例配置\n" +
        "[PE1] ip vpn-instance BankA\n" +
        "[PE1-vpn-instance-BankA] route-distinguisher 100:1\n" +
        "[PE1-vpn-instance-BankA-af-ipv4] vpn-target " + state.bankImportRt + " import-extcommunity\n" +
        "[PE1-vpn-instance-BankA-af-ipv4] vpn-target 100:100 export-extcommunity\n\n" +
        "# ② 超市 B VRF 实例配置\n" +
        "[PE1] ip vpn-instance RetailB\n" +
        "[PE1-vpn-instance-RetailB] route-distinguisher " + state.retailRd + (state.retailRd === "100:1" ? "   # ❌ 与银行 A 撞号!" : "   # ✅ 全局唯一") + "\n" +
        "[PE1-vpn-instance-RetailB-af-ipv4] vpn-target 200:200 both\n\n" +
        "# ③ OSPF Sham-Link (防低速后门线抢路)\n" +
        (state.shamLink
          ? "[PE1] ospf 10 vpn-instance BankA\n[PE1-ospf-10] area 0\n[PE1-ospf-10-area-0.0.0.0] sham-link 1.1.1.1 2.2.2.2"
          : "# ⚠️ 尚未配置 sham-link")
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
        "      <h4>① 超市 B 的 RD (银行已是 100:1)</h4>" +
        '      <select data-ctrl="retail-rd" aria-label="选择超市 B 的 RD">' +
        '        <option value="100:1"' + (state.retailRd === "100:1" ? " selected" : "") + ">100:1 (与银行撞号!)</option>" +
        '        <option value="200:1"' + (state.retailRd === "200:1" ? " selected" : "") + ">200:1 (全局唯一不撞号)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 银行 PE1 的 Import RT</h4>" +
        '      <select data-ctrl="bank-rt" aria-label="选择银行 PE1 的 Import RT">' +
        '        <option value="200:200"' + (state.bankImportRt === "200:200" ? " selected" : "") + ">200:200 (错收到超市路由!)</option>" +
        '        <option value="100:100"' + (state.bankImportRt === "100:100" ? " selected" : "") + ">100:100 (精确匹配银行分部)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ Sham-Link 与双层标签测试</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.shamLink ? " good" : " action") + '" data-act="toggle-sham">' +
        (state.shamLink ? "✅ 已启用 OSPF Sham-Link" : "🔗 开启 OSPF Sham-Link") +
        "</button>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="send-vpn">🚀 发射银行私网测试包</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开华为 VRF / RD / RT / Sham-Link 配置对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var rdSel = containerEl.querySelector('[data-ctrl="retail-rd"]');
      if (rdSel) {
        rdSel.addEventListener("change", function () {
          state.retailRd = rdSel.value;
          state.tested = false;
          if (state.retailRd === "200:1") {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>RD 撞号已消除！</strong>银行变 <code>100:1:192.168.1.0/24</code>，超市变 <code>200:1:192.168.1.0/24</code>，各自独立。";
          } else {
            state.missions[0].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 超市 B 的 RD 又和银行 A 撞成 <code>100:1</code> 啦！";
          }
          checkAllDone();
          render();
        });
      }

      var rtSel = containerEl.querySelector('[data-ctrl="bank-rt"]');
      if (rtSel) {
        rtSel.addEventListener("change", function () {
          state.bankImportRt = rtSel.value;
          state.tested = false;
          if (state.bankImportRt === "100:100") {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>RT 精准隔离生效！</strong>银行抽屉只收 <code>100:100</code>，超市路由一丝一毫不会漏进来！";
          } else {
            state.missions[1].done = false;
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>严重越权！</strong>配了 <code>Import 200:200</code> 会把超市的路由灌进银行 VRF！";
          }
          checkAllDone();
          render();
        });
      }

      var shamBtn = containerEl.querySelector('[data-act="toggle-sham"]');
      if (shamBtn) {
        shamBtn.addEventListener("click", function () {
          state.shamLink = !state.shamLink;
          state.tested = false;
          state.feedbackTone = state.shamLink ? "ok" : "warn";
          state.feedbackHtml = state.shamLink
            ? "✅ <strong>OSPF Sham-Link 已打通！</strong>点击「🚀 发射银行私网测试包」见证双层标签盲穿核心 P！"
            : "⚠️ 已关闭 Sham-Link，若存在低速备份线可能引发次优绕路。";
          render();
        });
      }

      var sendBtn = containerEl.querySelector('[data-act="send-vpn"]');
      if (sendBtn) {
        sendBtn.addEventListener("click", function () {
          state.tested = true;
          if (state.bankImportRt !== "100:100") {
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>测试拦截：</strong>银行 PE1 的 <code>Import RT</code> 错填成 <code>200:200</code>，包裹直接串门到了超市！快改回 <code>100:100</code>。";
          } else if (state.retailRd !== "200:1") {
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ <strong>VPNv4 冲突：</strong>银行和超市的 RD 都是 <code>100:1</code>，请把超市改成 <code>200:1</code> 再发！";
          } else if (!state.shamLink) {
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ <strong>主干已通但建议开启 Sham-Link：</strong>点一下「开启 OSPF Sham-Link」防止流量误走低速后门线，即可达成满星通关！";
          } else {
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "🎉 <strong>双层标签转发成功！</strong><code>PE1</code> 压入 <code>[外 1024 | 内 1050]</code> → 核心 <code>P</code> 零客户路由盲运并 PHP 弹外层 → <code>PE2</code> 拆内层直达银行 <code>CE2</code>，超市完全无感！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  /* ========================================================================
   * 图解 2：viz-cutover-rollback（4 视角）
   * ======================================================================== */
  function mountVizCutoverRollback(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · 预防性运维",
        shortLabel: "1. 巡检与镜像抓包",
        explain:
          "<strong>把断网扼杀在爆发前：</strong>盯紧 CPU/内存、<strong>光模块收光功率（如 -18dBm 健康、-31dBm 预警）</strong>、CRC 错包与 Syslog 日志；遇到偶发疑难杂症开启<strong>端口镜像</strong>无干扰复制流量给 Wireshark 破案。"
      },
      {
        badge: "视角 2 / 4 · 老中医思路",
        shortLabel: "2. 结构化排障六步",
        explain:
          "<strong>遇复杂故障绝不乱重启：</strong>严格走完「报告 → 收集 → 列原因 → <strong>单变量验证</strong> → 验收 → 复盘归档」，配合自底向上、分治折半和配置对比法，精准定位每一处隐患。"
      },
      {
        badge: "视角 3 / 4 · 深夜换核心",
        shortLabel: "3. 割接四阶段时间轴",
        explain:
          "<strong>凌晨 01:00 ~ 03:00 零事故铁律：</strong>① 事前必拍<strong>基线快照</strong> + 备好<strong>一键回退脚本</strong>；② 窗口期双人复核分步实施；③ 业务冒烟验证（对比快照 + 真实业务实测）；④ 到红线未恢复立刻回退！"
      },
      {
        badge: "视角 4 / 4 · 生死红线",
        shortLabel: "4. 回退红线决断",
        explain:
          "<strong>绝不恋战赌运气！</strong>到了约定的 <code>02:30</code> 最晚回退点，核心业务若仍异常且未找到确定根因，<strong>立刻执行一键回退恢复清晨生产</strong>，白天从容分析日志复盘后再择期重割！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="例行巡检仪表盘与端口镜像抓包">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🔎 预防性体检看板：例行巡检 + Syslog 集中告警 + 无干扰端口镜像抓包</text>' +
          '<rect x="34" y="56" width="160" height="82" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="114" y="84" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">CPU / 内存</text>' +
          '<text x="114" y="114" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="800">24% / 41%</text>' +
          '<rect x="210" y="56" width="160" height="82" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="290" y="84" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">光模块收光功率</text>' +
          '<text x="290" y="114" text-anchor="middle" fill="#fca5a5" font-size="15" font-weight="800">-30.8 dBm ⚠️</text>' +
          '<rect x="386" y="56" width="160" height="82" rx="10" fill="#1e293b" stroke="#ef4444" stroke-width="2" />' +
          '<text x="466" y="84" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="700">CRC 错包计数</text>' +
          '<text x="466" y="114" text-anchor="middle" fill="#fecaca" font-size="15" font-weight="800">+1,284 🔺</text>' +
          '<rect x="562" y="56" width="164" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="644" y="84" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">Syslog 集中日志</text>' +
          '<text x="644" y="114" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">实时告警留档</text>' +
          /* 端口镜像示意图 */
          '<rect x="34" y="158" width="692" height="84" rx="10" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="380" y="182" text-anchor="middle" fill="#ddd6fe" font-size="12.5" font-weight="700">🎥 端口镜像抓包（Port Mirroring）：业务线零中断，复制一份给 Wireshark！</text>' +
          '<text x="380" y="208" text-anchor="middle" fill="#e2e8f0" font-size="11.2">核心业务口 GE0/0/1 (正常高速转发 100%) ──→ 硬件悄悄复制副本 ──→ 观察口 GE0/0/24 ──→ 💻 抓包分析</text>' +
          '<text x="380" y="229" text-anchor="middle" fill="#6ee7b7" font-size="10.2">提前揪出快坏掉的光模块，永远不等白天断网挨骂！</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="结构化故障排除六步法">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">🧭 结构化故障排除六步闭环（一次只改一个变量！）</text>' +
          '<rect x="34" y="64" width="104" height="68" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="86" y="92" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">1. 报告故障</text>' +
          '<text x="86" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">明确影响面</text>' +
          '<rect x="152" y="64" width="104" height="68" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="204" y="92" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">2. 收集信息</text>' +
          '<text x="204" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">日志/光衰</text>' +
          '<rect x="270" y="64" width="104" height="68" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="322" y="92" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">3. 列举原因</text>' +
          '<text x="322" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">排序嫌疑人</text>' +
          '<rect x="388" y="64" width="104" height="68" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="440" y="92" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">4. 单项排错</text>' +
          '<text x="440" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">只改一变量</text>' +
          '<rect x="506" y="64" width="104" height="68" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="558" y="92" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">5. 验收恢复</text>' +
          '<text x="558" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">业务实测通</text>' +
          '<rect x="624" y="64" width="102" height="68" rx="9" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="675" y="92" text-anchor="middle" fill="#c4b5fd" font-size="11" font-weight="700">6. 复盘归档</text>' +
          '<text x="675" y="114" text-anchor="middle" fill="#cbd5e1" font-size="9.5">沉淀知识库</text>' +
          /* 3 大战术 */
          '<rect x="34" y="158" width="218" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" />' +
          '<text x="143" y="186" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">⬆️ 自底向上法</text>' +
          '<text x="143" y="212" text-anchor="middle" fill="#cbd5e1" font-size="10.2">物理灯/光衰 → MAC/VLAN → IP → 路由</text>' +
          '<rect x="271" y="158" width="218" height="82" rx="10" fill="#1e293b" stroke="#f59e0b" />' +
          '<text x="380" y="186" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">✂️ 分治折半法</text>' +
          '<text x="380" y="212" text-anchor="middle" fill="#cbd5e1" font-size="10.2">长链路正中间砍一刀，瞬间缩一半范围</text>' +
          '<rect x="508" y="158" width="218" height="82" rx="10" fill="#1e293b" stroke="#10b981" />' +
          '<text x="617" y="186" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">🔍 配置对比法</text>' +
          '<text x="617" y="212" text-anchor="middle" fill="#cbd5e1" font-size="10.2">正常分支 vs 故障分支 diff 秒揪漏配</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="生产网割接四阶段时间轴">' +
          '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🌙 零事故生产网割接时间轴（以医院 01:00 ~ 03:00 窗口为例）</text>' +
          '<line x1="60" y1="114" x2="700" y2="114" stroke="#475569" stroke-width="5" />' +
          '<rect x="34" y="64" width="160" height="106" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="114" y="90" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="700">① 割接前准备</text>' +
          '<text x="114" y="114" text-anchor="middle" fill="#f8fafc" font-size="10.5">拍基线快照</text>' +
          '<text x="114" y="134" text-anchor="middle" fill="#cbd5e1" font-size="10">配置备份 +</text>' +
          '<text x="114" y="152" text-anchor="middle" fill="#7dd3fc" font-size="10" font-weight="700">一键回退脚本!</text>' +
          '<rect x="210" y="64" width="160" height="106" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="290" y="90" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">② 01:00 分步实施</text>' +
          '<text x="290" y="114" text-anchor="middle" fill="#f8fafc" font-size="10.5">低峰业务窗口</text>' +
          '<text x="290" y="134" text-anchor="middle" fill="#cbd5e1" font-size="10">一人操作一人复核</text>' +
          '<text x="290" y="152" text-anchor="middle" fill="#fde68a" font-size="10">逐步倒换链路</text>' +
          '<rect x="386" y="64" width="160" height="106" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="466" y="90" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">③ 02:00 冒烟验收</text>' +
          '<text x="466" y="114" text-anchor="middle" fill="#f8fafc" font-size="10.5">对照基线快照</text>' +
          '<text x="466" y="134" text-anchor="middle" fill="#cbd5e1" font-size="10">路由数/邻居全齐</text>' +
          '<text x="466" y="152" text-anchor="middle" fill="#6ee7b7" font-size="10">挂号/支付实测!</text>' +
          '<rect x="562" y="64" width="164" height="106" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="2.4" />' +
          '<text x="644" y="90" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="700">④ 02:30 回退红线</text>' +
          '<text x="644" y="114" text-anchor="middle" fill="#f8fafc" font-size="10.5">若仍异常</text>' +
          '<text x="644" y="134" text-anchor="middle" fill="#fecaca" font-size="10" font-weight="700">果断一键回退!</text>' +
          '<text x="644" y="152" text-anchor="middle" fill="#cbd5e1" font-size="10">绝不赌运气硬扛</text>' +
          '<rect x="34" y="196" width="692" height="40" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="220" text-anchor="middle" fill="#e2e8f0" font-size="11.4" font-weight="700">🎯 工程名言：割接不是「一定成功」，而是「失败了也能 10 分钟内毫无损伤地回到昨晚！」</text>' +
          "</svg>"
        );
      }

      /* idx === 3: 回退红线决断 */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="割接成功收尾 vs 触发回退红线对比">' +
        '<rect x="14" y="12" width="732" height="248" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">⚖️ 凌晨 02:30 决断时刻：正常收尾 vs 果断回退</text>' +
        '<rect x="44" y="64" width="320" height="172" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="204" y="96" text-anchor="middle" fill="#ecfdf5" font-size="14" font-weight="800">✅ 基线 100% 吻合 · 放行收尾</text>' +
        '<text x="204" y="128" text-anchor="middle" fill="#a7f3d0" font-size="11">• OSPF/BGP 邻居数与快照一致</text>' +
        '<text x="204" y="152" text-anchor="middle" fill="#a7f3d0" font-size="11">• 医院挂号/影像/支付业务冒烟全绿</text>' +
        '<text x="204" y="176" text-anchor="middle" fill="#a7f3d0" font-size="11">• 留守观察 30 分钟后保存配置</text>' +
        '<text x="204" y="208" text-anchor="middle" fill="#fde68a" font-size="11.2" font-weight="700">次日输出《割接验收报告》</text>' +
        '<rect x="396" y="64" width="320" height="172" rx="12" fill="#450a0a" stroke="#ef4444" stroke-width="2.4" />' +
        '<text x="556" y="96" text-anchor="middle" fill="#fef2f2" font-size="14" font-weight="800">🛑 越过红线仍异常 · 果断回退</text>' +
        '<text x="556" y="128" text-anchor="middle" fill="#fecaca" font-size="11">• 已达 02:30，核心库仍不可达</text>' +
        '<text x="556" y="152" text-anchor="middle" fill="#fecaca" font-size="11">• 立刻停止试错，执行回退脚本</text>' +
        '<text x="556" y="176" text-anchor="middle" fill="#fecaca" font-size="11">• 恢复旧光纤确保 08:00 门诊无恙</text>' +
        '<text x="556" y="208" text-anchor="middle" fill="#fde68a" font-size="11.2" font-weight="700">回退不丢人，硬扛断网才是真事故！</text>' +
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
   * 实验 2：lab-troubleshoot-cutover
   * ======================================================================== */
  function mountLabTroubleshootCutover(containerEl, onAllMissionsDone) {
    var state = {
      prepMode: "no-backup", // "no-backup" | "snapshot-ok"
      diagMode: "reboot", // "reboot" | "mirror-ok"
      redlineDecision: "gamble", // "gamble" | "rollback-ok"
      executed: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>凌晨 01:00 总指挥任务：</strong>你正在负责一家三甲医院的核心交换机割接（窗口 <code>01:00~03:00</code>，回退红线 <code>02:30</code>）。请做好事前准备、选对排障工具，并在 <code>02:32</code> 做出最专业的工程决策！",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【割接前】采集基线快照并准备好配置备份与一键回退脚本", done: false },
        { text: "【遇异常】用 Syslog/光衰 + 端口镜像抓包做结构化单变量排查", done: false },
        { text: "【红线决断】02:32 越过红线仍未恢复，果断执行回退预案保住白天开诊", done: false }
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
      var pOk = state.prepMode === "snapshot-ok";
      var dOk = state.diagMode === "mirror-ok";
      var rOk = state.redlineDecision === "rollback-ok";
      var allOk = pOk && dOk && rOk && state.executed;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 248" role="img" aria-label="医院深夜割接与回退决策模拟器">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#475569") + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.4" font-weight="700">' +
        (allOk
          ? "🏆 完美指挥！02:32 果断回退保住医院清晨 08:00 零事故开诊，恭喜通关全部 26 课！"
          : "🌙 医院核心割接模拟（窗口 01:00~03:00 ｜ 最晚回退红线 02:30 ｜ 当前时间 02:32）") +
        "</text>" +
        '<rect x="26" y="56" width="222" height="162" rx="11" fill="#1e293b" stroke="' + (pOk ? "#10b981" : "#ef4444") + '" stroke-width="2.4" />' +
        '<text x="137" y="86" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">① 割接前准备</text>' +
        '<text x="137" y="122" text-anchor="middle" fill="' + (pOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.4" font-weight="700">' + (pOk ? "✅ 基线快照 + 回退脚本" : "❌ 无备份直接开干!") + "</text>" +
        '<text x="137" y="158" text-anchor="middle" fill="#cbd5e1" font-size="10">记录路由/邻居/光衰</text>' +
        '<text x="137" y="192" text-anchor="middle" fill="' + (pOk ? "#6ee7b7" : "#94a3b8") + '" font-size="10.5" font-weight="700">' + (pOk ? "安全绳已系牢" : "高危操作!") + "</text>" +

        '<rect x="269" y="56" width="222" height="162" rx="11" fill="#1e293b" stroke="' + (dOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="86" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">② 结构化排障</text>' +
        '<text x="380" y="122" text-anchor="middle" fill="' + (dOk ? "#6ee7b7" : "#fcd34d") + '" font-size="11.4" font-weight="700">' + (dOk ? "✅ Syslog/光衰 + 镜像抓包" : "❌ 盲目重启核心 5 次") + "</text>" +
        '<text x="380" y="158" text-anchor="middle" fill="#cbd5e1" font-size="10">单变量验证 · 零干扰</text>' +
        '<text x="380" y="192" text-anchor="middle" fill="' + (dOk ? "#6ee7b7" : "#94a3b8") + '" font-size="10.5" font-weight="700">' + (dOk ? "专业破案思路" : "易丢关键现场日志!") + "</text>" +

        '<rect x="512" y="56" width="222" height="162" rx="11" fill="#1e293b" stroke="' + (rOk ? "#10b981" : "#ef4444") + '" stroke-width="2.4" />' +
        '<text x="623" y="86" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">③ 02:32 红线决策</text>' +
        '<text x="623" y="122" text-anchor="middle" fill="' + (rOk ? "#6ee7b7" : "#fca5a5") + '" font-size="11.4" font-weight="700">' + (rOk ? "✅ 果断执行一键回退" : "❌ 硬扛赌到早上 8 点") + "</text>" +
        '<text x="623" y="158" text-anchor="middle" fill="#cbd5e1" font-size="10">保护医院门诊生命线</text>' +
        '<text x="623" y="192" text-anchor="middle" fill="' + (rOk ? "#6ee7b7" : "#94a3b8") + '" font-size="10.5" font-weight="700">' + (rOk ? "资深指挥风范" : "重大事故风险!") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return (
        "# ① 割接前基线快照采集（必须留档!）\n" +
        (state.prepMode === "snapshot-ok"
          ? "<Core-A> save pre-cutover.cfg\n<Core-A> display ip routing-table | include Total\n<Core-A> display ospf peer brief\n<Core-A> display transceiver interface GE1/0/1 verbose  # 记录光衰基线"
          : "# ❌ 未拍快照也未备份，出事后根本无法对比回退！") +
        "\n\n# ② 无干扰排障：检查光衰/CRC + 开启端口镜像\n" +
        (state.diagMode === "mirror-ok"
          ? "[Core-A] observe-port 1 interface GE1/0/24\n[Core-A] interface GE1/0/1\n[Core-A-GE1/0/1] port-mirroring to observe-port 1 both\n<Core-A> display logbuffer | include DOWN|CRC"
          : "# ❌ 盲目重启设备会冲掉现场故障日志！") +
        "\n\n# ③ 02:32 越过回退红线：执行回退预案恢复旧核心\n" +
        (state.redlineDecision === "rollback-ok"
          ? "# 切回旧光纤 + 验证基线快照 100% 吻合 + 业务冒烟绿灯，留待复盘!"
          : "# ❌ 警告：硬扛到门诊开诊将造成重大生产事故！")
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
        "      <h4>① 割接前怎么做？</h4>" +
        '      <select data-ctrl="prep-mode" aria-label="选择割接前准备方式">' +
        '        <option value="no-backup"' + (state.prepMode === "no-backup" ? " selected" : "") + ">不备份不拍快照，直接开干</option>" +
        '        <option value="snapshot-ok"' + (state.prepMode === "snapshot-ok" ? " selected" : "") + ">采集基线快照 + 备好回退脚本</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 遇丢包异常怎么查？</h4>" +
        '      <select data-ctrl="diag-mode" aria-label="选择异常排查手段">' +
        '        <option value="reboot"' + (state.diagMode === "reboot" ? " selected" : "") + ">先盲目连续重启 5 次核心</option>" +
        '        <option value="mirror-ok"' + (state.diagMode === "mirror-ok" ? " selected" : "") + ">Syslog/光衰 + 端口镜像抓包</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 02:32 越红线怎么决策？</h4>" +
        '      <select data-ctrl="redline-mode" aria-label="选择回退红线决策">' +
        '        <option value="gamble"' + (state.redlineDecision === "gamble" ? " selected" : "") + ">硬扛赌到早上 8 点门诊开诊</option>" +
        '        <option value="rollback-ok"' + (state.redlineDecision === "rollback-ok" ? " selected" : "") + ">果断执行回退预案保生产</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-cutover">🚀 执行割接决策并复盘</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开割接基线采集 / 端口镜像 / 回退核查命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var prepSel = containerEl.querySelector('[data-ctrl="prep-mode"]');
      if (prepSel) {
        prepSel.addEventListener("change", function () {
          state.prepMode = prepSel.value;
          state.executed = false;
          if (state.prepMode === "snapshot-ok") {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>割接安全绳已系牢！</strong>有了基线快照与一键回退脚本，进退都有绝对依据。";
          } else {
            state.missions[0].done = false;
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ 没有快照和回退备份就像高空不系安全绳，绝不允许上生产网操作！";
          }
          checkAllDone();
          render();
        });
      }

      var diagSel = containerEl.querySelector('[data-ctrl="diag-mode"]');
      if (diagSel) {
        diagSel.addEventListener("change", function () {
          state.diagMode = diagSel.value;
          state.executed = false;
          if (state.diagMode === "mirror-ok") {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "✅ <strong>结构化排查到位！</strong>查日志、看光衰再配端口镜像无干扰抓包，不破坏第一现场！";
          } else {
            state.missions[1].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 盲目重启不仅拖延窗口时间，还会把内存里的关键故障日志全部清空！";
          }
          checkAllDone();
          render();
        });
      }

      var redSel = containerEl.querySelector('[data-ctrl="redline-mode"]');
      if (redSel) {
        redSel.addEventListener("change", function () {
          state.redlineDecision = redSel.value;
          state.executed = false;
          state.feedbackTone = "";
          state.feedbackHtml = "🔧 已选定 02:32 决断方案，点击「🚀 执行割接决策并复盘」提交最终结果！";
          render();
        });
      }

      var runBtn = containerEl.querySelector('[data-act="run-cutover"]');
      if (runBtn) {
        runBtn.addEventListener("click", function () {
          state.executed = true;
          if (state.redlineDecision !== "rollback-ok") {
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>重大生产事故风险！</strong>越过 <code>02:30</code> 红线仍未恢复时绝不能硬扛赌运气，请改选<strong>果断执行回退预案保生产</strong>！";
          } else if (state.prepMode !== "snapshot-ok" || state.diagMode !== "mirror-ok") {
            state.missions[2].done = true;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ <strong>回退决断正确！</strong>请顺手把前面「基线快照」和「端口镜像排查」也补齐，就能零事故通关！";
          } else {
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml = "🎉 <strong>恭喜你！资深数通工程师养成达成！</strong>事前拍快照、遇事抓包结构化排查、越红线果断回退保住医院清晨 08:00 零事故开诊，你已走完 HCIA → HCIP 全景之路！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  regViz("viz-mpls-vpn-double-label", mountVizMplsVpnDoubleLabel);
  regLab("lab-mpls-rd-rt-vpn", mountLabMplsRdRtVpn);
  regViz("viz-cutover-rollback", mountVizCutoverRollback);
  regLab("lab-troubleshoot-cutover", mountLabTroubleshootCutover);
})();
