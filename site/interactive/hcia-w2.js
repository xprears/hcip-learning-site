/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 3A/3B 章（WP-02）互动组件（3-1 ~ 3-5）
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

  function renderVizShell(containerEl, steps, current, svg, onChange) {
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
    var prev = containerEl.querySelector('[data-act="prev"]');
    var next = containerEl.querySelector('[data-act="next"]');
    if (prev) prev.addEventListener("click", function () { if (current > 0) onChange(current - 1); });
    if (next) next.addEventListener("click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * 3-1：VLAN 间路由（单臂路由 vs 三层交换机 VLANIF）
   * ======================================================================== */
  function mountVizIntervlan(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 二层隔离", banner: "VLAN 10（财务）和 VLAN 20（研发）彻底隔音，互不相通！", explain: "<strong>痛点出现：</strong>划完 VLAN 后安全了，但财务 PC1（<code>192.168.10.10</code>）和研发 PC2（<code>192.168.20.20</code>）既不同 VLAN 又不同网段，纯二层交换机无法直接转发！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 单臂路由", banner: "一根 Trunk 线接到路由器劈子接口（省钱但容易堵车！）", explain: "<strong>老式过渡方案：</strong>用 <code>GE0/0/1.10</code> 和 <code>.20</code> 分别拆封标签（别忘 <code>arp broadcast enable</code>），但往返流量都挤同一根网线，带宽容易成瓶颈。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. VLANIF 架构", banner: "三层交换机内部创建 Vlanif 10 / Vlanif 20 充当网关！", explain: "<strong>企业主流首选：</strong>不用再拉线绕道街对面路由器！三层交换机自带 <code>Vlanif 10 (.10.254)</code> 和 <code>Vlanif 20 (.20.254)</code> 虚拟网关口，芯片内部极速直转。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拆旧查表", banner: "包进 Vlanif 10 → 撕旧 MAC/标签 → 查路由表转 Vlanif 20！", explain: "<strong>内层 IP 锁死不变：</strong>SW1 剥掉外层 MAC（PC1 → MM-10）和 VLAN 10 标签，读到目的 IP <code>192.168.20.20</code>，匹配直连路由 <code>Vlanif 20</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 换壳送达", banner: "换上新 MAC（MM-20 → PC2）从 VLAN 20 口撕标送达！", explain: "<strong>跨 VLAN 通关：</strong>内层 IP <code>10.10 → 20.20</code> 一字未改，外层 MAC 彻底换成 <code>MM-20 → PC2</code>，从 <code>G0/0/2</code> 干干净净交给研发 PC2！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var footerText = current === 0 ? "没有三层网关 → 数据包被拦在 VLAN 10 里" : current === 1 ? "单臂路由：GE0/0/1.10 ↔ GE0/0/1.20（共用 1 根线）" : current === 2 ? "VLANIF：芯片内部直梯，不占外部物理网线" : current === 3 ? "拆掉旧 MAC(MM-10) → 查表命中 Vlanif 20" : "套上新 MAC(MM-20 → PC2) → IP 10.10→20.20 不变！";
      var routerTop = current === 1
        ? '<rect x="304" y="54" width="152" height="46" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="380" y="75" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">路由器子接口</text>' +
          '<text x="380" y="92" text-anchor="middle" fill="#fcd34d" font-size="10.2">GE0/0/1.10 / .20</text>' +
          '<line x1="380" y1="100" x2="380" y2="122" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="5 3" />'
        : "";
      var swY = current === 1 ? 122 : 96;
      var swH = current === 1 ? 68 : 90;
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="VLAN间路由单臂路由与VLANIF对比图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        routerTop +
        '<rect x="28" y="88" width="176" height="96" rx="12" fill="rgba(14,116,144,0.18)" stroke="#38bdf8" stroke-dasharray="5 3" />' +
        '<text x="116" y="112" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">VLAN 10 · 财务部</text>' +
        '<rect x="44" y="122" width="144" height="48" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="116" y="143" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 PC1</text>' +
        '<text x="116" y="160" text-anchor="middle" fill="#93c5fd" font-size="10.2">192.168.10.10/24</text>' +
        '<rect x="556" y="88" width="176" height="96" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-dasharray="5 3" />' +
        '<text x="644" y="112" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">VLAN 20 · 研发部</text>' +
        '<rect x="572" y="122" width="144" height="48" rx="8" fill="#1e293b" stroke="#10b981" />' +
        '<text x="644" y="143" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 PC2</text>' +
        '<text x="644" y="160" text-anchor="middle" fill="#6ee7b7" font-size="10.2">192.168.20.20/24</text>' +
        '<line x1="204" y1="146" x2="276" y2="146" stroke="' + (current >= 2 ? "#38bdf8" : "#64748b") + '" stroke-width="3.2" />' +
        '<line x1="484" y1="146" x2="556" y2="146" stroke="' + (current >= 4 ? "#10b981" : "#64748b") + '" stroke-width="3.2" />' +
        '<rect x="276" y="' + swY + '" width="208" height="' + swH + '" rx="12" fill="#0f172a" stroke="' + (current >= 2 ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="380" y="' + (swY + 28) + '" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (current === 1 ? "🔀 二层交换机 SW1" : "⚡ 三层交换机 SW1") + "</text>" +
        '<text x="380" y="' + (swY + 50) + '" text-anchor="middle" fill="#fde68a" font-size="10.8">' + (current === 0 ? "无三层网关 (隔离断开!)" : current === 1 ? "只透传 Trunk 标签" : "Vlanif10(.10.254) ↔ Vlanif20(.20.254)") + "</text>" +
        (current >= 2 ? '<text x="380" y="' + (swY + 72) + '" text-anchor="middle" fill="#6ee7b7" font-size="10.5">ASIC 芯片硬件线速内转</text>' : "") +
        '<rect x="130" y="200" width="500" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="219" text-anchor="middle" fill="#fde68a" font-size="11.6" font-weight="700">' + escapeHtml(footerText) + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabIntervlan(containerEl, onDone) {
    var st = { v10: "", v20: "", pc1Gw: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：给三层交换机 `Vlanif 10` 配置财务网关 `192.168.10.254/24`", done: st.v10 === "10.254" },
        { text: "任务 2：给三层交换机 `Vlanif 20` 配置研发网关 `192.168.20.254/24`", done: st.v20 === "20.254" },
        { text: "任务 3：修正财务 PC1（`192.168.10.10/24`）的默认网关", done: st.pc1Gw === "10.254" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>SW1 · interface Vlanif 10 IP</h4><select data-k="v10"><option value="">请选择...</option><option value="10.254"' + (st.v10 === "10.254" ? " selected" : "") + '>192.168.10.254/24</option><option value="20.254"' + (st.v10 === "20.254" ? " selected" : "") + '>192.168.20.254/24</option><option value="10.10"' + (st.v10 === "10.10" ? " selected" : "") + '>192.168.10.10/24</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>SW1 · interface Vlanif 20 IP</h4><select data-k="v20"><option value="">请选择...</option><option value="10.254"' + (st.v20 === "10.254" ? " selected" : "") + '>192.168.10.254/24</option><option value="20.254"' + (st.v20 === "20.254" ? " selected" : "") + '>192.168.20.254/24</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>财务 PC1 的默认网关</h4><select data-k="pc1Gw"><option value="">请选择...</option><option value="10.254"' + (st.pc1Gw === "10.254" ? " selected" : "") + '>192.168.10.254 (Vlanif 10)</option><option value="20.254"' + (st.pc1Gw === "20.254" ? " selected" : "") + '>192.168.20.254 (Vlanif 20)</option><option value="empty"' + (st.pc1Gw === "empty" ? " selected" : "") + '>留空不填</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次配好 Vlanif 10/20 网关并修正财务 PC1 的默认网关！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>PC1 → Vlanif 10 → 查表芯片内转 → Vlanif 20 → PC2 跨 VLAN 丝滑互通！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "v10") {
              st.tone = sel.value === "10.254" ? "ok" : "err";
              st.msg = sel.value === "10.254" ? "✅ 正确！Vlanif 10 作为财务网段网关设为 192.168.10.254/24。" : sel.value === "10.10" ? "❌ 撞车啦！192.168.10.10 已经被财务 PC1 用掉了，网关不能和电脑重号！" : "❌ 网段写错啦！Vlanif 10 要配财务网段 192.168.10.x 的地址！";
            } else if (k === "v20") {
              st.tone = sel.value === "20.254" ? "ok" : "err";
              st.msg = sel.value === "20.254" ? "✅ 正确！Vlanif 20 作为研发网段网关设为 192.168.20.254/24。" : "❌ Vlanif 20 应该配研发网段 192.168.20.x，不能和 VLAN 10 撞网段！";
            } else if (k === "pc1Gw") {
              st.tone = sel.value === "10.254" ? "ok" : "err";
              st.msg = sel.value === "10.254" ? "✅ 满分！电脑的默认网关必须和自己在同一个网段（192.168.10.254）。" : sel.value === "20.254" ? "❌ 跨网段了！PC1 在 10.x 网段，没法直接够到 20.254 的网关！" : "❌ 留空不填网关，PC1 只会在本网段找人，永远到不了 VLAN 20！";
            }
            render();
          });
        })(sels[i]);
      }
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
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Request", banner: "③ Request（广播!）：我选服务器 A 的 .100，B 请收回！", explain: "<strong>关键考点：</strong>电脑用<strong>广播</strong>发出 Request，一举两得：既正式向服务器 A 确认选中，又让落选的 B 听见后把 <code>.200</code> 退回池子！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Ack", banner: "④ Ack（盖章）：成交！192.168.10.100 租给你 24 小时！", explain: "<strong>正式生效：</strong>服务器 A 回复 Ack 并附带掩码、网关、DNS 和租期，电脑校验无冲突后立刻启用 IP 上网！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 50%续租", banner: "租期过半（T1=50%）：单播找原老板 A 续期！", explain: "<strong>到期前续租：</strong>第 12 小时（50%）电脑发<strong>单播 Request</strong> 续租；若 A 没回，第 21 小时（87.5%）改发广播 Request 求全场帮忙。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var arrow = "";
      if (current === 0) arrow = '<line x1="168" y1="126" x2="572" y2="96" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 3" /><line x1="168" y1="138" x2="572" y2="162" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 3" /><text x="370" y="92" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">① Discover (广播喊话)</text>';
      else if (current === 1) arrow = '<line x1="572" y1="96" x2="168" y2="126" stroke="#38bdf8" stroke-width="3" /><line x1="572" y1="162" x2="168" y2="138" stroke="#94a3b8" stroke-width="2.6" /><text x="370" y="90" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="700">② Offer: 给你 .100</text><text x="370" y="178" text-anchor="middle" fill="#cbd5e1" font-size="11">Offer: 给你 .200</text>';
      else if (current === 2) arrow = '<line x1="168" y1="126" x2="572" y2="96" stroke="#10b981" stroke-width="3.5" /><line x1="168" y1="138" x2="572" y2="162" stroke="#f43f5e" stroke-width="2.4" stroke-dasharray="5 3" /><text x="370" y="88" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">③ Request (广播): 我选 A 的 .100!</text><text x="370" y="180" text-anchor="middle" fill="#fda4af" font-size="11">B 听见后收回预留的 .200</text>';
      else if (current === 3) arrow = '<line x1="572" y1="96" x2="168" y2="126" stroke="#10b981" stroke-width="3.8" /><text x="370" y="92" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">④ Ack: 盖章生效（租期 24h）</text>';
      else arrow = '<line x1="168" y1="126" x2="572" y2="96" stroke="#38bdf8" stroke-width="3.5" /><text x="370" y="90" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="700">T1 (50% / 12h): 单播 Request 续租</text><text x="370" y="178" text-anchor="middle" fill="#fcd34d" font-size="11">若无回应 → T2 (87.5% / 21h) 改广播续租</text>';
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="DHCP DORA四步曲动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        arrow +
        '<rect x="34" y="98" width="134" height="68" rx="10" fill="#1e293b" stroke="' + (current >= 3 ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="101" y="125" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 新电脑 PC</text>' +
        '<text x="101" y="148" text-anchor="middle" fill="' + (current >= 3 ? "#6ee7b7" : "#fde68a") + '" font-size="10.8">' + (current >= 3 ? "IP: 192.168.10.100" : "IP: 0.0.0.0 (无)") + "</text>" +
        '<rect x="572" y="68" width="154" height="54" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />' +
        '<text x="649" y="92" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">🖥️ DHCP 服务器 A</text>' +
        '<text x="649" y="110" text-anchor="middle" fill="#94a3b8" font-size="10.2">池: .100 ~ .150</text>' +
        '<rect x="572" y="136" width="154" height="54" rx="10" fill="#0f172a" stroke="#64748b" stroke-width="1.8" />' +
        '<text x="649" y="160" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700">🖥️ DHCP 服务器 B</text>' +
        '<text x="649" y="178" text-anchor="middle" fill="#94a3b8" font-size="10.2">池: .200 ~ .240</text>' +
        '<rect x="130" y="202" width="500" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="221" text-anchor="middle" fill="#fde68a" font-size="11.6" font-weight="700">口诀：D(广) → O(报) → R(广! 通知落选者) → A(盖章)</text>' +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabDhcpDora(containerEl, onDone) {
    var st = { poolNet: "", exclude: "", bind: "", leaseStep: 0, msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：为 `ip pool vlan10-pool` 配对网段 `192.168.10.0/24`", done: st.poolNet === "10.0/24" },
        { text: "任务 2：用 `excluded-ip-address` 排除网关 `.254`（防止地址冲突）", done: st.exclude === "yes" },
        { text: "任务 3：在 `Vlanif 10` 绑定 `dhcp select global` 并模拟电脑领号续租", done: st.bind === "global" && st.leaseStep >= 1 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>ip pool 网段 (network)</h4><select data-k="poolNet"><option value="">请选择...</option><option value="10.0/24"' + (st.poolNet === "10.0/24" ? " selected" : "") + '>192.168.10.0 mask 255.255.255.0</option><option value="20.0/24"' + (st.poolNet === "20.0/24" ? " selected" : "") + '>192.168.20.0 mask 255.255.255.0</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>排除固定 IP（网关 .254）</h4><select data-k="exclude"><option value="">请选择...</option><option value="yes"' + (st.exclude === "yes" ? " selected" : "") + '>excluded-ip-address 192.168.10.250 .254</option><option value="no"' + (st.exclude === "no" ? " selected" : "") + '>不排除，全池随便发</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>Vlanif 10 接口绑定方式</h4><select data-k="bind"><option value="">请选择...</option><option value="global"' + (st.bind === "global" ? " selected" : "") + '>dhcp select global</option><option value="none"' + (st.bind === "none" ? " selected" : "") + '>不绑接口（只建池子）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>模拟终端领号与续租</h4><button type="button" class="btn-dark" data-act="sim">' + (st.leaseStep === 0 ? "▶ 模拟 PC 发起 DORA 领号" : "🔄 模拟 T1 (50%) 续租") + "</button></div>" +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请先配好地址池三要素，再点击按钮模拟电脑自动领号！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>电脑已通过 DORA 安全领到 <code>192.168.10.249</code>（网关 .254 被稳稳保护）！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "poolNet") {
              st.tone = sel.value === "10.0/24" ? "ok" : "err";
              st.msg = sel.value === "10.0/24" ? "✅ 正确！地址池网段必须与 VLAN 10 网关网段一致。" : "❌ 财务 VLAN 10 的网关是 192.168.10.254，发 20.x 的号电脑就没法上网啦！";
            } else if (k === "exclude") {
              st.tone = sel.value === "yes" ? "ok" : "err";
              st.msg = sel.value === "yes" ? "✅ 好习惯！排除网关和打印机静态 IP，彻底杜绝地址冲突！" : "❌ 危险！不排除网关，DHCP 可能会把 .254 发给电脑导致全网网关冲突！";
            } else if (k === "bind") {
              st.tone = sel.value === "global" ? "ok" : "err";
              st.msg = sel.value === "global" ? "✅ 已把全局地址池绑定到 Vlanif 10！" : "❌ 只建池子不在接口敲 `dhcp select global`，交换机不会往这个 VLAN 发号哦！";
            }
            render();
          });
        })(sels[i]);
      }
      var btn = containerEl.querySelector('[data-act="sim"]');
      if (btn) {
        btn.addEventListener("click", function () {
          if (st.poolNet !== "10.0/24" || st.exclude !== "yes" || st.bind !== "global") {
            st.tone = "err";
            st.msg = "⚠️ 领号失败！请先完成正确网段、排除网关 .254 并绑定 `dhcp select global`！";
          } else {
            st.leaseStep += 1;
            st.tone = "ok";
            st.msg = st.leaseStep === 1
              ? "✅ DORA 完成！Discover(广) → Offer(.249) → Request(广) → Ack，PC 成功拿到 192.168.10.249！"
              : "✅ T1（12h / 50%）单播 Request 续租成功！租期重新重置为 24 小时！";
          }
          render();
        });
      }
    }
    render();
  }

  /* ========================================================================
   * 3-3：IPv6 基础、缩写两铁律与接口初配
   * ======================================================================== */
  function mountVizIpv6Intro(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 为何升级", banner: "IPv4（32 位，约 43 亿）已发完 → IPv6（128 位，海量）！", explain: "<strong>空间对比：</strong>IPv6 把地址长度扩大了 4 倍，总量达到 <code>2^128</code>，足够给地球上每粒沙子分一个全球唯一 IP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 原始长相", banner: "8 组 × 4 个十六进制字符（冒号隔开，不区分大小写）", explain: "<strong>先看全貌：</strong>示例 <code>2001:0DB8:0000:0000:0000:0000:0010:0001</code>，每组 16 位二进制，共 <code>8 × 16 = 128</code> 位。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 去前导 0", banner: "铁律 ①：每组开头的 0 全删，全 0 留 1 个，尾 0 不删！", explain: "<strong>注意细节：</strong><code>0DB8 → DB8</code>，<code>0001 → 1</code>，<code>0010 → 10</code>（<strong>末尾的 0 绝不能删！</strong>），每组 <code>0000 → 0</code>。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 唯一 ::", banner: "铁律 ②：连续 4 组全 0 压成唯一一个 ::！", explain: "<strong>极致清爽：</strong><code>2001:DB8:0:0:0:0:10:1</code> → <strong><code>2001:DB8::10:1</code></strong>！还原时看不够 8 组就往 <code>::</code> 里补 0。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 双 :: 禁区", banner: "❌ 错例：2001:DB8::1::2（两个 :: 绝对非法！）", explain: "<strong>考试头号坑：</strong>一旦出现两个 <code>::</code>，路由器不知道左右各补几组 0，直接报错拒绝！整个地址里 <code>::</code> 最多只能用 1 次。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var displayAddr = current <= 1 ? "2001:0DB8:0000:0000:0000:0000:0010:0001" : current === 2 ? "2001:DB8:0:0:0:0:10:1" : current === 3 ? "2001:DB8::10:1" : "2001:DB8::1::2  (非法!)";
      var addrColor = current === 4 ? "#fda4af" : current === 3 ? "#6ee7b7" : "#fde68a";
      var subText = current === 0 ? "IPv4: 32位 (43亿)   vs   IPv6: 128位 (给沙子分号都够)" : current === 1 ? "8 组 × 16 位 = 128 位二进制" : current === 2 ? "0010 保留末尾 0 → 10；0000 留一个 → 0" : current === 3 ? "总共 8 组 - 已写 4 组 = :: 自动还原 4 组全 0！" : "两处 :: 有多种还原可能，RFC 标准直接禁止！";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="IPv6缩写两铁律图解">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="34" y="76" width="692" height="86" rx="14" fill="#0f172a" stroke="' + (current === 4 ? "#f43f5e" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="380" y="102" text-anchor="middle" fill="#94a3b8" font-size="11.5">当前 IPv6 地址形态</text>' +
        '<text x="380" y="136" text-anchor="middle" fill="' + addrColor + '" font-size="' + (current <= 1 ? "21" : "27") + '" font-weight="700" font-family="ui-monospace, monospace">' + escapeHtml(displayAddr) + "</text>" +
        '<rect x="90" y="182" width="580" height="44" rx="10" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="209" text-anchor="middle" fill="#cbd5e1" font-size="12.2" font-weight="700">' + escapeHtml(subText) + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabIpv6Intro(containerEl, onDone) {
    var st = { abbr: "", globalSw: "", ifaceCfg: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：为 `2001:0DB8:0000:0000:0001:0000:0000:0020` 选出合法缩写", done: st.abbr === "ok" },
        { text: "任务 2：在华为路由器系统视图先敲全局开启开关", done: st.globalSw === "ipv6" },
        { text: "任务 3：在接口 `GE0/0/1` 下启用并配通 `/64` 地址", done: st.ifaceCfg === "both" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>IPv6 合法缩写体检</h4><select data-k="abbr"><option value="">请选择...</option><option value="double"' + (st.abbr === "double" ? " selected" : "") + '>2001:DB8::1::20</option><option value="tailzero"' + (st.abbr === "tailzero" ? " selected" : "") + '>2001:DB8::1:0:0:2</option><option value="ok"' + (st.abbr === "ok" ? " selected" : "") + '>2001:DB8::1:0:0:20</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>[R1] 系统视图必敲总开关</h4><select data-k="globalSw"><option value="">请选择...</option><option value="ipv6"' + (st.globalSw === "ipv6" ? " selected" : "") + '>ipv6</option><option value="skip"' + (st.globalSw === "skip" ? " selected" : "") + '>不用敲，直接进接口</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>[R1-GE0/0/1] 接口视图配置</h4><select data-k="ifaceCfg"><option value="">请选择...</option><option value="both"' + (st.ifaceCfg === "both" ? " selected" : "") + '>ipv6 enable + ipv6 address 2001:db8:10::1 64</option><option value="noen"' + (st.ifaceCfg === "noen" ? " selected" : "") + '>只敲 ipv6 address 2001:db8:10::1 64</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请完成 IPv6 缩写体检与华为双开关接口配置！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>敲 <code>display ipv6 interface brief</code> 已看到 <code>2001:DB8:10::1/64</code> Up/Up！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "abbr") {
              st.tone = sel.value === "ok" ? "ok" : "err";
              st.msg = sel.value === "ok" ? "✅ 完全正确！只用一次 `::`，且 `0020` 保留尾 0 变成 `20`！" : sel.value === "double" ? "❌ 非法！整个地址里 `::` 最多只能出现一次，两个 `::` 无法还原！" : "❌ 丢零啦！`0020` 只能删前导 0，末尾的 0 绝不能删成 `2`！";
            } else if (k === "globalSw") {
              st.tone = sel.value === "ipv6" ? "ok" : "err";
              st.msg = sel.value === "ipv6" ? "✅ 正确！华为设备必须先在系统视图敲 `ipv6` 打开全局总开关！" : "❌ 漏了全局开关，进接口敲 IPv6 命令会直接报错哦！";
            } else if (k === "ifaceCfg") {
              st.tone = sel.value === "both" ? "ok" : "err";
              st.msg = sel.value === "both" ? "✅ 满分！`ipv6 enable` 开启接口 IPv6 并生成 FE80 地址，再配 `/64` 地址！" : "❌ 少了 `ipv6 enable`，华为接口默认没启用 IPv6 协议栈！";
            }
            render();
          });
        })(sels[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 3-4：路由表、最长匹配、优先级、静态路由与缺省路由
   * ======================================================================== */
  function mountVizRoutingTable(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 收到包裹", banner: "路由器收到目的 IP = 10.1.1.5 的数据包，翻开路由表！", explain: "<strong>查表开始：</strong>路由表里有 3 条表项都能匹配 <code>10.1.1.5</code>：<code>/16</code>、<code>/24</code> 和 <code>0.0.0.0/0</code>，到底走哪个口？" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 最长匹配", banner: "铁律 ①：/24 比 /16 和 /0 更精确，Static /24 直接胜出！", explain: "<strong>别被优先级骗了：</strong>哪怕 <code>/16</code> 是 OSPF（Pre=10），只要掩码不如 <code>/24</code> 长，就直接淘汰！<strong>先比掩码长度！</strong>" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 同掩码比Pre", banner: "铁律 ②：都是 /24 时才比 Pre → Direct(0) < OSPF(10) < Static(60)！", explain: "<strong>平手裁判：</strong>只有两条路由的网段和掩码完全一模一样，才比较可信度 <code>Pre</code>，数值越小越优先！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 缺省兜底", banner: "遇到 8.8.8.8（谁都匹配不上）→ 0.0.0.0/0 兜底送外网！", explain: "<strong>最后防线：</strong>掩码长度为 <code>0</code> 最短，专门把所有未知公网流量统统丢给运营商出口！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 双向铁律", banner: "静态路由必须去程 + 回程成对配，有去无回必丢包！", explain: "<strong>排障必查：</strong>Ping 不通先别急着重配去程，马上登到对面路由器看看有没有<strong>回程路由</strong>！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var r1Bg = current === 1 ? "#064e3b" : "#1e293b";
      var r2Bg = current === 2 ? "#0c4a6e" : "#1e293b";
      var r3Bg = current === 3 ? "#451a03" : "#1e293b";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="路由表最长匹配与优先级演示">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="34" y="60" width="692" height="28" rx="6" fill="#0f172a" stroke="#334155" />' +
        '<text x="150" y="79" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">Destination / Mask</text>' +
        '<text x="320" y="79" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">Proto (来源)</text>' +
        '<text x="450" y="79" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">Pre (越小越优)</text>' +
        '<text x="610" y="79" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">NextHop / 出接口</text>' +
        '<rect x="34" y="92" width="692" height="32" rx="6" fill="' + r1Bg + '" stroke="' + (current === 1 ? "#10b981" : "#334155") + '" stroke-width="' + (current === 1 ? "2.4" : "1") + '" />' +
        '<text x="150" y="112" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">10.1.1.0 / 24</text>' +
        '<text x="320" y="112" text-anchor="middle" fill="#fde68a" font-size="12">Static</text>' +
        '<text x="450" y="112" text-anchor="middle" fill="#fde68a" font-size="12">60</text>' +
        '<text x="610" y="112" text-anchor="middle" fill="#6ee7b7" font-size="11.5">12.1.1.2 (GE0/0/1)' + (current === 1 ? "  ✅ 胜出!" : "") + "</text>" +
        '<rect x="34" y="128" width="692" height="32" rx="6" fill="' + r2Bg + '" stroke="' + (current === 2 ? "#38bdf8" : "#334155") + '" stroke-width="' + (current === 2 ? "2.4" : "1") + '" />' +
        '<text x="150" y="148" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">10.1.0.0 / 16</text>' +
        '<text x="320" y="148" text-anchor="middle" fill="#7dd3fc" font-size="12">OSPF</text>' +
        '<text x="450" y="148" text-anchor="middle" fill="#7dd3fc" font-size="12">10</text>' +
        '<text x="610" y="148" text-anchor="middle" fill="#cbd5e1" font-size="11.5">13.1.1.2 (GE0/0/2)</text>' +
        '<rect x="34" y="164" width="692" height="32" rx="6" fill="' + r3Bg + '" stroke="' + (current === 3 ? "#f59e0b" : "#334155") + '" stroke-width="' + (current === 3 ? "2.4" : "1") + '" />' +
        '<text x="150" y="184" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">0.0.0.0 / 0</text>' +
        '<text x="320" y="184" text-anchor="middle" fill="#fcd34d" font-size="12">Static (缺省)</text>' +
        '<text x="450" y="184" text-anchor="middle" fill="#fcd34d" font-size="12">60</text>' +
        '<text x="610" y="184" text-anchor="middle" fill="#fde68a" font-size="11.5">202.100.1.1 (GE0/0/0)' + (current === 3 ? "  ✅ 兜底!" : "") + "</text>" +
        '<rect x="90" y="206" width="580" height="28" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="224" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">' + (current === 2 ? "Direct(0) < OSPF(10) < Static(60) < RIP(100)" : current === 4 ? "PC1 → R1 → R2 → PC2（去程有）  |  PC2 → R2 → ❌ 缺回程!" : "黄金顺序：① 最长掩码匹配  >  ② 优先级 Pre（越小越优）") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabRoutingTable(containerEl, onDone) {
    var st = { diag: "", backRoute: "", defRoute: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：诊断 PC1 Ping 不通 PC2 的病根（R1 有去路，R2 路由表为空）", done: st.diag === "oneway" },
        { text: "任务 2：为 R2 补上回到 PC1 网段 `192.168.1.0/24` 的静态路由", done: st.backRoute === "12.1.1.1" },
        { text: "任务 3：为边界 R2 配上外网兜底缺省路由（指向 `202.100.1.1`）", done: st.defRoute === "0.0.0.0" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>故障诊断：为何 Ping 不通？</h4><select data-k="diag"><option value="">请选择...</option><option value="oneway"' + (st.diag === "oneway" ? " selected" : "") + '>单向路由：R2 缺少回程路由</option><option value="nopre"' + (st.diag === "nopre" ? " selected" : "") + '>Static 优先级 60 太大失效</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>R2 回程路由下一跳</h4><select data-k="backRoute"><option value="">请选择...</option><option value="12.1.1.1"' + (st.backRoute === "12.1.1.1" ? " selected" : "") + '>ip route-static 192.168.1.0 24 12.1.1.1</option><option value="12.1.1.2"' + (st.backRoute === "12.1.1.2" ? " selected" : "") + '>ip route-static 192.168.1.0 24 12.1.1.2</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>R2 外网兜底缺省路由</h4><select data-k="defRoute"><option value="">请选择...</option><option value="0.0.0.0"' + (st.defRoute === "0.0.0.0" ? " selected" : "") + '>ip route-static 0.0.0.0 0 202.100.1.1</option><option value="255"' + (st.defRoute === "255" ? " selected" : "") + '>ip route-static 255.255.255.255 32 202.100.1.1</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请先诊断断网原因，再补齐回程路由与缺省出口！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>PC1 ↔ PC2 双向秒通，未知公网流量也由 <code>0.0.0.0/0</code> 顺利送出！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "diag") {
              st.tone = sel.value === "oneway" ? "ok" : "err";
              st.msg = sel.value === "oneway" ? "✅ 诊断精准！Ping 必须有去有回，R2 缺少回 PC1 的路由！" : "❌ Pre=60 在没有更优路由时完全有效，真正原因是对端缺少回程路由！";
            } else if (k === "backRoute") {
              st.tone = sel.value === "12.1.1.1" ? "ok" : "err";
              st.msg = sel.value === "12.1.1.1" ? "✅ 正确！R2 的下一跳必须写对端 R1 的互联口 12.1.1.1！" : "❌ 12.1.1.2 是 R2 自己的口！下一跳要写对面路由器的接口 IP！";
            } else if (k === "defRoute") {
              st.tone = sel.value === "0.0.0.0" ? "ok" : "err";
              st.msg = sel.value === "0.0.0.0" ? "✅ 满分！`0.0.0.0 0` 是掩码最短的兜底缺省路由！" : "❌ `255.255.255.255/32` 是全网广播地址，不能用来写缺省路由！";
            }
            render();
          });
        })(sels[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 3-5：OSPF 单区域、DR 非抢占与静默口
   * ======================================================================== */
  function mountVizOspfSingle(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. Hello建邻", banner: "① 每隔 10 秒互发 Hello 对暗号，建立邻居关系！", explain: "<strong>第一步：</strong>R1、R2、R3 核对区域号（<code>Area 0</code>）等暗号一致，互相加好友进入 <code>2-Way</code>。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 传LSA碎片", banner: "② 互传 LSA 路况小纸条（直连网段 + 开销 Cost）！", explain: "<strong>第二步：</strong>每台路由器只报自己家门口的一手实况，不传二手谣言！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 拼成LSDB", banner: "③ 所有人拼出分毫不差的全网活地图 LSDB（Full）！", explain: "<strong>第三步准备：</strong>状态机达到 <strong><code>Full</code></strong>，三台路由器的 LSDB 地图完全一模一样！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. SPF算主路", banner: "④ 各自跑 SPF 算法 → 选出最快主路 R1 → R2 → R3！", explain: "<strong>写入路由表：</strong>根据 Cost 开销算出最优无环路（这里走直连高速主线 R1 → R2 → R3）。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 断线秒切!", banner: "⑤ 主线突然被挖断！OSPF 秒发新 LSA 绕走下方备用线！", explain: "<strong>动态路由真香：</strong>无需网管半夜改配置，R1 立刻改走下方备用线 <code>R1 → R3</code>，业务自动恢复！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var mainBroken = current === 4;
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="OSPF三步曲与断线自愈动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="176" y1="108" x2="310" y2="86" stroke="' + (mainBroken ? "#f43f5e" : current === 3 ? "#10b981" : "#38bdf8") + '" stroke-width="3.5" ' + (mainBroken ? 'stroke-dasharray="6 4"' : "") + " />" +
        '<line x1="450" y1="86" x2="584" y2="108" stroke="' + (current === 3 ? "#10b981" : "#38bdf8") + '" stroke-width="3.2" />' +
        '<line x1="176" y1="138" x2="584" y2="138" stroke="' + (mainBroken ? "#10b981" : "#64748b") + '" stroke-width="' + (mainBroken ? "4" : "2.4") + '" ' + (mainBroken ? "" : 'stroke-dasharray="6 4"') + " />" +
        (mainBroken ? '<text x="242" y="84" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">✖ 主线断!</text>' : "") +
        '<text x="380" y="158" text-anchor="middle" fill="' + (mainBroken ? "#6ee7b7" : "#94a3b8") + '" font-size="11" font-weight="700">' + (mainBroken ? "✅ 秒切备用线 (新 SPF 路径!)" : "备用绕行线 (平时待命)") + "</text>" +
        '<rect x="64" y="96" width="112" height="58" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="120" y="123" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1</text>' +
        '<text x="120" y="142" text-anchor="middle" fill="#93c5fd" font-size="10.2">' + (current >= 2 ? "LSDB: Full" : current === 1 ? "发 LSA" : "发 Hello") + "</text>" +
        '<rect x="310" y="60" width="140" height="52" rx="10" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R2 (Area 0)</text>' +
        '<text x="380" y="102" text-anchor="middle" fill="#fde68a" font-size="10.2">' + (current >= 2 ? "LSDB: 一致!" : "同步中...") + "</text>" +
        '<rect x="584" y="96" width="112" height="58" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2" />' +
        '<text x="640" y="123" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R3</text>' +
        '<text x="640" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10.2">' + (current >= 2 ? "LSDB: Full" : "Area 0") + "</text>" +
        '<rect x="110" y="190" width="540" height="38" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="213" text-anchor="middle" fill="#fde68a" font-size="11.8" font-weight="700">Hello 建邻居  →  LSA 拼统一 LSDB 地图  →  SPF 算最快无环路</text>' +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabOspfSingle(containerEl, onDone) {
    var st = { prio: "1", resetDone: false, silent: "", msg: "", tone: "info", reported: false };
    function render() {
      var drNow = st.prio === "0" ? "⚠️ 无班长(卡死!)" : (st.prio === "255" && st.resetDone) ? "R4 (新班长上任!)" : "R1 (老班长仍在位)";
      var ms = [
        { text: "任务 1：将核心 R4 的 `ospf dr-priority` 调到最高 `255`", done: st.prio === "255" },
        { text: "任务 2：执行 `reset ospf process` 触发重新选举让 R4 当选 DR", done: st.prio === "255" && st.resetDone },
        { text: "任务 3：只把接财务服务器的 `GE0/0/2` 设为 `silent-interface`", done: st.silent === "ge2" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>R4 GE0/0/1 · DR 优先级</h4><select data-k="prio"><option value="1"' + (st.prio === "1" ? " selected" : "") + '>1（默认，低于老 R1 的 100）</option><option value="255"' + (st.prio === "255" ? " selected" : "") + '>255（最高优先级）</option><option value="0"' + (st.prio === "0" ? " selected" : "") + '>0（测试全员设 0 弃权）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>当前班长 DR：<strong>' + escapeHtml(drNow) + '</strong></h4><button type="button" class="btn-dark" data-act="reset">🔄 reset ospf process (重启重选)</button></div>' +
        '<div class="lab-ctrl-card"><h4>静默接口配置</h4><select data-k="silent"><option value="">请选择...</option><option value="ge2"' + (st.silent === "ge2" ? " selected" : "") + '>silent-interface GE0/0/2 (财务服务器口)</option><option value="ge1"' + (st.silent === "ge1" ? " selected" : "") + '>silent-interface GE0/0/1 (路由器互联口)</option><option value="both"' + (st.silent === "both" ? " selected" : "") + '>两个口全设静默</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 提示：改完 DR 优先级先观察 DR 变不变，再点重启重选按钮！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>R4 已接任 DR 班长，且财务服务器口已安全静默（网段照常宣告）！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "prio") {
              st.resetDone = false;
              if (sel.value === "255") {
                st.tone = "warn";
                st.msg = "⏳ 已把 R4 优先级改成 255，但看上面——DR 还是老 R1！这就是「非抢占性」，快点右边按钮重启重选！";
              } else if (sel.value === "0") {
                st.tone = "err";
                st.msg = "💥 翻车警告！优先级 0 代表弃权永不当班长，如果全员都设成 0 就没人当 DR，LSDB 永远卡死在 2-Way！";
              } else {
                st.tone = "info";
                st.msg = "已切回默认优先级 1。";
              }
            } else if (k === "silent") {
              st.tone = sel.value === "ge2" ? "ok" : "err";
              st.msg = sel.value === "ge2" ? "✅ 满分！接财务服务器的口闭嘴不发 Hello，但 10.0.4.0/24 照常宣告进 OSPF！" : "💥 警报！误把连接路由器的互联口 GE0/0/1 设成静默，OSPF 邻居当场断交啦！";
            }
            render();
          });
        })(sels[i]);
      }
      var btn = containerEl.querySelector('[data-act="reset"]');
      if (btn) {
        btn.addEventListener("click", function () {
          if (st.prio === "255") {
            st.resetDone = true;
            st.tone = "ok";
            st.msg = "✅ 已重启 OSPF 进程重新选举！最高优先级 255 的 R4 正式接任 DR 班长！";
          } else if (st.prio === "0") {
            st.tone = "err";
            st.msg = "❌ 全员弃权（优先级 0）就算重启 100 次也选不出 DR 哦！请先把 R4 改成 255！";
          } else {
            st.tone = "warn";
            st.msg = "已重启选举，但 R4 优先级只有 1（低于 R1 的 100），所以还是 R1 当班长！";
          }
          render();
        });
      }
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
