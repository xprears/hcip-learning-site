/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 5/6 章（WP-12）互动组件
 * 注册组件：
 *   - viz-adv-5-1-mpls-static-lsp   / lab-adv-5-1-mpls-static-lsp
 *   - viz-adv-5-2-ldp-php           / lab-adv-5-2-ldp-php
 *   - viz-adv-5-3-mpls-vpn-core     / lab-adv-5-3-mpls-vpn-core
 *   - viz-adv-5-4-mpls-vpn-ospf     / lab-adv-5-4-mpls-vpn-ospf
 *   - viz-adv-6-1-ops-troubleshoot  / lab-adv-6-1-ops-troubleshoot
 *   - viz-adv-6-2-cutover           / lab-adv-6-2-cutover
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

  function bindDataSet(containerEl, attr, onPick) {
    var els = containerEl.querySelectorAll("[" + attr + "]");
    var i;
    for (i = 0; i < els.length; i++) {
      (function (el) {
        el.addEventListener("click", function () {
          onPick(el.getAttribute(attr));
        });
      })(els[i]);
    }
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

  function svgBox(x, y, w, h, title, sub, fill, stroke, textColor) {
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 - 4) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + (textColor || "#0f172a") + '">' + escapeHtml(title) + "</text>" +
      (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 14) + '" text-anchor="middle" font-size="11" fill="' + (textColor || "#475569") + '">' + escapeHtml(sub) + "</text>" : "")
    );
  }

  function svgTag(x, y, w, text, bg, fg) {
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="24" rx="12" fill="' + bg + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (fg || "#fff") + '">' + escapeHtml(text) + "</text>"
    );
  }

  /* ========================================================================
   * A5-1 图解：viz-adv-5-1-mpls-static-lsp（5 步）
   * ======================================================================== */
  regViz("viz-adv-5-1-mpls-static-lsp", function (containerEl) {
    var steps = [
      { shortLabel: "1. IP痛点", badge: "Step 1/5", explain: "传统 IP 转发每一跳都要翻厚厚的路由表做最长匹配。MPLS 在二层头和三层 IP 头之间插入 <strong>4 字节短数字标签</strong>，从此只需扫条码极速换签！" },
      { shortLabel: "2. 4字节头", badge: "Step 2/5", explain: "32 位 MPLS 标签头包含：<strong>20 bit Label</strong>（编号）+ <strong>3 bit EXP</strong>（QoS 优先级）+ <strong>1 bit S</strong>（栈底标志）+ <strong>8 bit TTL</strong>（防环）。" },
      { shortLabel: "3. Push 200", badge: "Step 3/5", explain: "入节点 <strong>Ingress (R1)</strong> 收到去往 <code>10.0.3.3/32</code> 的普通 IP 包，执行 <strong>Push</strong> 贴上出标签 <code>200</code>（S=1）发给 R2。" },
      { shortLabel: "4. Swap 300", badge: "Step 4/5", explain: "中转节点 <strong>Transit (R2)</strong> 认准入标签 <code>200</code>（必须等于 R1 出标签！），执行 <strong>Swap</strong> 换成出标签 <code>300</code> 发给 R3。" },
      { shortLabel: "5. Pop 交付", badge: "Step 5/5", explain: "出节点 <strong>Egress (R3)</strong> 认准入标签 <code>300</code>，执行 <strong>Pop</strong> 撕掉标签，还原成普通 IP 包交付终端！记住 LSP 是单向的。" }
    ];
    var cur = 0;
    function draw() {
      var body = "";
      if (cur === 1) {
        body =
          '<text x="360" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">MPLS「2.5 层」4 字节（32 bit）标签头部结构</text>' +
          svgBox(35, 70, 95, 62, "二层头", "Ethernet", "#e2e8f0", "#64748b", "#334155") +
          svgBox(140, 70, 210, 62, "Label (20 bit)", "16~1023 静态 / 1024+ 动态", "#fef3c7", "#d97706", "#92400e") +
          svgBox(355, 70, 82, 62, "EXP (3)", "QoS 0~7", "#dbeafe", "#2563eb", "#1e40af") +
          svgBox(442, 70, 60, 62, "S (1)", "栈底=1", "#dcfce7", "#16a34a", "#166534") +
          svgBox(507, 70, 80, 62, "TTL (8)", "防环减1", "#fce7f3", "#db2777", "#9d174d") +
          svgBox(597, 70, 90, 62, "IP 头", "三层载荷", "#e2e8f0", "#64748b", "#334155") +
          '<text x="360" y="176" text-anchor="middle" font-size="12" fill="#475569">0~15 特殊保留（如 3=PHP 隐式空、0=显式空） · 夹在二层和三层之间故称 2.5 层</text>';
      } else {
        body =
          '<line x1="150" y1="110" x2="295" y2="110" stroke="#94a3b8" stroke-width="4"/>' +
          '<line x1="425" y1="110" x2="570" y2="110" stroke="#94a3b8" stroke-width="4"/>' +
          svgBox(40, 78, 120, 64, "R1 · Ingress", "Push (贴签)", cur === 2 ? "#fef3c7" : "#f1f5f9", cur === 2 ? "#d97706" : "#94a3b8") +
          svgBox(300, 78, 120, 64, "R2 · Transit", "Swap (换签)", cur === 3 ? "#dbeafe" : "#f1f5f9", cur === 3 ? "#2563eb" : "#94a3b8") +
          svgBox(560, 78, 120, 64, "R3 · Egress", "Pop (撕签)", cur === 4 ? "#dcfce7" : "#f1f5f9", cur === 4 ? "#16a34a" : "#94a3b8") +
          (cur === 0 ? svgTag(250, 32, 220, "痛点：每跳查完整 IP 表太慢", "#64748b", "#fff") : "") +
          (cur === 2 ? svgTag(172, 68, 116, "out-label: 200", "#d97706", "#fff") : "") +
          (cur === 3 ? svgTag(172, 68, 116, "in-label: 200", "#2563eb", "#fff") + svgTag(432, 68, 116, "out-label: 300", "#2563eb", "#fff") : "") +
          (cur === 4 ? svgTag(432, 68, 116, "in-label: 300", "#16a34a", "#fff") + svgTag(575, 160, 90, "纯 IP 交付", "#16a34a", "#fff") : "") +
          '<text x="360" y="182" text-anchor="middle" font-size="12" fill="#475569">目标 FEC：10.0.3.3/32 · 铁律：上游 out-label === 下游 in-label</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 210">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A5-1 实验：lab-adv-5-1-mpls-static-lsp */
  regLab("lab-adv-5-1-mpls-static-lsp", function (containerEl, onDone) {
    var s = { r1Out: "200", r2In: "201", r2Out: "300", r3In: "301", tested: false, ok: false };
    function diag() {
      if (s.r1Out !== s.r2In) {
        return { cls: "err", msg: "❌ <strong>丢包诊断（R1→R2 断裂）：</strong>R1 贴出 <code>out-label " + s.r1Out + "</code>，但 R2 只认 <code>in-label " + s.r2In + "</code>，对不上号当场丢包！请让 R2 的 in-label 等于 R1 的 out-label。" };
      }
      if (s.r2Out !== s.r3In) {
        return { cls: "err", msg: "❌ <strong>丢包诊断（R2→R3 断裂）：</strong>R2 换出 <code>out-label " + s.r2Out + "</code>，但 R3 只认 <code>in-label " + s.r3In + "</code>！请让 R3 的 in-label 等于 R2 的 out-label。" };
      }
      return { cls: "ok", msg: "✅ <strong>静态 LSP 贯通！</strong>数据包在 R1 贴 <code>" + s.r1Out + "</code> → R2 换 <code>" + s.r2Out + "</code> → R3 撕签 <code>Pop</code> 成功交付 <code>10.0.3.3/32</code>！" };
    }
    function render() {
      var missions = [
        { text: "对齐 `R1 out-label` 与 `R2 in-label`（消除 R1→R2 断链）", done: s.r1Out === s.r2In },
        { text: "对齐 `R2 out-label` 与 `R3 in-label`（消除 R2→R3 断链）", done: s.r2Out === s.r3In },
        { text: "点击「发射测试包」验证 R1→R2→R3 标签接力成功", done: s.ok }
      ];
      var fb = s.tested ? diag() : { cls: "info", msg: "💡 提示：当前 R2 和 R3 的入标签故意错配了 1 个数字，试试直接点「发射测试包」看报错诊断！" };
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0;">' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>R1 (Ingress) out-label</strong><select id="l51-r1o" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="200"' + (s.r1Out === "200" ? " selected" : "") + '>200</option><option value="250"' + (s.r1Out === "250" ? " selected" : "") + '>250</option></select></label>' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>R2 (Transit) in-label</strong><select id="l51-r2i" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="201"' + (s.r2In === "201" ? " selected" : "") + '>201 (错配)</option><option value="200"' + (s.r2In === "200" ? " selected" : "") + '>200</option><option value="250"' + (s.r2In === "250" ? " selected" : "") + '>250</option></select></label>' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>R2 (Transit) out-label</strong><select id="l51-r2o" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="300"' + (s.r2Out === "300" ? " selected" : "") + '>300</option><option value="350"' + (s.r2Out === "350" ? " selected" : "") + '>350</option></select></label>' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>R3 (Egress) in-label</strong><select id="l51-r3i" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="301"' + (s.r3In === "301" ? " selected" : "") + '>301 (错配)</option><option value="300"' + (s.r3In === "300" ? " selected" : "") + '>300</option><option value="350"' + (s.r3In === "350" ? " selected" : "") + '>350</option></select></label>' +
        '</div>' +
        '<button type="button" class="btn-dark" id="l51-send">🚀 发射测试包到 10.0.3.3/32</button>' +
        '<div class="lab-feedback ' + fb.cls + '" style="margin-top:10px;">' + fb.msg + "</div>";

      onEl(containerEl, "#l51-r1o", "change", function (e) { s.r1Out = e.target.value; s.ok = false; render(); });
      onEl(containerEl, "#l51-r2i", "change", function (e) { s.r2In = e.target.value; s.ok = false; render(); });
      onEl(containerEl, "#l51-r2o", "change", function (e) { s.r2Out = e.target.value; s.ok = false; render(); });
      onEl(containerEl, "#l51-r3i", "change", function (e) { s.r3In = e.target.value; s.ok = false; render(); });
      onEl(containerEl, "#l51-send", "click", function () {
        s.tested = true;
        s.ok = s.r1Out === s.r2In && s.r2Out === s.r3In;
        render();
        if (s.ok && typeof onDone === "function") onDone();
      });
    }
    render();
  });

  /* ========================================================================
   * A5-2 图解：viz-adv-5-2-ldp-php（5 步）
   * ======================================================================== */
  regViz("viz-adv-5-2-ldp-php", function (containerEl) {
    var steps = [
      { shortLabel: "1. UDP发现", badge: "Step 1/5", explain: "发现阶段：直连路由器接口开启 <code>mpls ldp</code> 后，通过 <strong>UDP 646</strong> 向组播 <code>224.0.0.2</code> 发送 Hello 互相发现。" },
      { shortLabel: "2. TCP会话", badge: "Step 2/5", explain: "会话阶段：<strong>传输地址（默认 lsr-id）更大的一方</strong>（R2 / R3）主动发起 <strong>TCP 646</strong> 建连，进入 <code>Operational</code>。" },
      { shortLabel: "3. DU发签", badge: "Step 3/5", explain: "华为默认 <strong>DU + Ordered + Liberal</strong>：标签从下游往上游主动推送（默认只为 /32 主机路由建 LSP）。" },
      { shortLabel: "4. 无PHP痛点", badge: "Step 4/5", explain: "若没有 PHP，出口 R3 收到带签包得<strong>先查标签表撕外层，再查路由表/私网签表</strong>，白白累两次！" },
      { shortLabel: "5. PHP标签3", badge: "Step 5/5", explain: "开启 PHP 后，R3 给倒数第二跳 R2 分发特殊标签 <strong><code>3</code>（Implicit Null）</strong>，R2 提前弹出外层签，R3 只查一次表！" }
    ];
    var cur = 0;
    function draw() {
      var body =
        '<line x1="160" y1="108" x2="295" y2="108" stroke="#94a3b8" stroke-width="4"/>' +
        '<line x1="425" y1="108" x2="560" y2="108" stroke="#94a3b8" stroke-width="4"/>' +
        svgBox(40, 76, 120, 64, "R1 (1.1.1.1)", "Ingress", cur === 0 ? "#dbeafe" : "#f1f5f9", cur === 0 ? "#2563eb" : "#94a3b8") +
        svgBox(300, 76, 120, 64, "R2 (2.2.2.2)", "倒数第二跳", cur === 4 ? "#dcfce7" : "#f1f5f9", cur === 4 ? "#16a34a" : "#94a3b8") +
        svgBox(560, 76, 120, 64, "R3 (3.3.3.3)", "Egress", cur === 3 ? "#fee2e2" : "#f1f5f9", cur === 3 ? "#dc2626" : "#94a3b8") +
        (cur === 0 ? svgTag(166, 48, 124, "UDP 646 Hello", "#2563eb", "#fff") + svgTag(430, 48, 124, "UDP 646 Hello", "#2563eb", "#fff") : "") +
        (cur === 1 ? svgTag(164, 48, 130, "R2→R1 TCP 646", "#7c3aed", "#fff") + svgTag(426, 48, 130, "R3→R2 TCP 646", "#7c3aed", "#fff") : "") +
        (cur === 2 ? svgTag(434, 48, 118, "← 分发标签 1024", "#d97706", "#fff") + svgTag(170, 48, 118, "← 分发标签 1025", "#d97706", "#fff") : "") +
        (cur === 3 ? svgTag(545, 38, 150, "累！查2次表", "#dc2626", "#fff") + svgTag(430, 134, 116, "仍带外层签 1024", "#dc2626", "#fff") : "") +
        (cur === 4 ? svgTag(424, 48, 132, "← 分配标签 3 (PHP)", "#16a34a", "#fff") + svgTag(280, 152, 160, "R2 提前弹出外层签!", "#16a34a", "#fff") : "") +
        '<text x="360" y="192" text-anchor="middle" font-size="12" fill="#475569">彩蛋：若需保留 QoS 优先级(EXP)到 R3，则分配显式空标签 0</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 210">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A5-2 实验：lab-adv-5-2-ldp-php */
  regLab("lab-adv-5-2-ldp-php", function (containerEl, onDone) {
    var s = { idReach: false, intfLdp: false, labelChoice: "1024", checked: false };
    function render() {
      var doneAll = s.idReach && s.intfLdp && s.labelChoice === "3";
      var missions = [
        { text: "打通全网 `lsr-id`（Loopback0）的 OSPF 路由可达性", done: s.idReach },
        { text: "在 R1—R2—R3 的直连接口开启 `mpls` 与 `mpls ldp`", done: s.intfLdp },
        { text: "为出口 R3 选择正确的 PHP 减负特殊标签（`3`）", done: s.labelChoice === "3" }
      ];
      var fb = "";
      if (!s.idReach) {
        fb = { cls: "err", msg: "⚠️ 会话卡在 `Non Existent`：虽然收到了 UDP 646 Hello，但对端 `lsr-id` 路由不可达，TCP 646 建不起来！" };
      } else if (!s.intfLdp) {
        fb = { cls: "err", msg: "⚠️ 路由通了，但接口漏敲 `mpls ldp`，连 Hello 报文都发不出去！" };
      } else if (s.labelChoice !== "3") {
        fb = { cls: "err", msg: "⚠️ LDP 会话已 `Operational`！但 R3 分配的是 `" + s.labelChoice + "`，" + (s.labelChoice === "0" ? "标签 `0` 是显式空标签（保留 EXP 用），不会提前弹出。" : "出口 R3 仍要查两次表！") + "请选择触发 PHP 的标签值。" };
      } else {
        fb = { cls: "ok", msg: "🎉 <strong>完美通关！</strong>LDP 会话全部 `Operational`，且 R3 分发标签 `3（Implicit Null）` 成功触发 PHP 提前弹出外层签！" };
      }
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;">' +
        '<button type="button" class="btn-dark' + (s.idReach ? " active" : "") + '" id="l52-reach">' + (s.idReach ? "✅" : "⬜") + " 宣告 lsr-id 路由可达</button>" +
        '<button type="button" class="btn-dark' + (s.intfLdp ? " active" : "") + '" id="l52-intf">' + (s.intfLdp ? "✅" : "⬜") + " 接口开启 mpls + mpls ldp</button>" +
        '<label style="background:#f8fafc;padding:6px 10px;border-radius:8px;border:1px solid #e2e8f0;font-size:13px;">R3 分发给 R2 的标签：' +
        '<select id="l52-lbl" style="margin-left:6px;padding:4px;">' +
        '<option value="1024"' + (s.labelChoice === "1024" ? " selected" : "") + ">1024 (普通动态签)</option>" +
        '<option value="0"' + (s.labelChoice === "0" ? " selected" : "") + ">0 (显式空标签)</option>" +
        '<option value="3"' + (s.labelChoice === "3" ? " selected" : "") + ">3 (隐式空标签 PHP)</option></select></label>" +
        '</div><div class="lab-feedback ' + fb.cls + '">' + fb.msg + "</div>";

      onEl(containerEl, "#l52-reach", "click", function () { s.idReach = !s.idReach; render(); if (s.idReach && s.intfLdp && s.labelChoice === "3" && typeof onDone === "function") onDone(); });
      onEl(containerEl, "#l52-intf", "click", function () { s.intfLdp = !s.intfLdp; render(); if (s.idReach && s.intfLdp && s.labelChoice === "3" && typeof onDone === "function") onDone(); });
      onEl(containerEl, "#l52-lbl", "change", function (e) { s.labelChoice = e.target.value; render(); if (s.idReach && s.intfLdp && s.labelChoice === "3" && typeof onDone === "function") onDone(); });
      if (doneAll && typeof onDone === "function") onDone();
    }
    render();
  });

  /* ========================================================================
   * A5-3 图解：viz-adv-5-3-mpls-vpn-core（6 步）
   * ======================================================================== */
  regViz("viz-adv-5-3-mpls-vpn-core", function (containerEl) {
    var steps = [
      { shortLabel: "1. 撞号", badge: "Step 1/6", explain: "工商银行和连锁超市都用了 <code>192.168.1.0/24</code>！直接传进运营商 PE 路由器必定撞号混成一锅粥。" },
      { shortLabel: "2. VRF抽屉", badge: "Step 2/6", explain: "PE 上先用 <strong>VRF</strong> 切出独立保密抽屉：<code>VRF-Bank</code> 和 <code>VRF-Retail</code>，路由表物理级隔离。" },
      { shortLabel: "3. RD唯一", badge: "Step 3/6", explain: "加上 8 字节 <strong>RD</strong> 拼成唯一 <strong>VPNv4</strong>：银行 <code>100:1:192.168.1.0/24</code> vs 超市 <code>200:1:192.168.1.0/24</code>，彻底消撞号！" },
      { shortLabel: "4. 控制面←", badge: "Step 4/6", explain: "<strong>控制面（右→左）：</strong>PE2 通过 <strong>MP-IBGP</strong> 把 VPNv4 + <code>Export RT 100:100</code> + <strong>内层私网签 1050</strong> 传给 PE1。<strong>P 路由器零客户路由！</strong>" },
      { shortLabel: "5. 双层签→", badge: "Step 5/6", explain: "<strong>转发面（左→右）：</strong>PE1 套上 <strong>[外层 LDP 1024 | 内层 VPN 1050]</strong>，核心 P 只认外层大麻袋盲运（S=0 外层 / S=1 内层）。" },
      { shortLabel: "6. 精准交付", badge: "Step 6/6", explain: "P 在倒数第二跳 PHP 提前弹掉外层 <code>1024</code>；PE2 只撕内层 <code>1050</code>，精准放进银行抽屉 <code>VRF-Bank</code> 交付 CE2！" }
    ];
    var cur = 0;
    function draw() {
      var body =
        '<line x1="120" y1="100" x2="205" y2="100" stroke="#94a3b8" stroke-width="3"/>' +
        '<line x1="305" y1="100" x2="415" y2="100" stroke="#94a3b8" stroke-width="3"/>' +
        '<line x1="515" y1="100" x2="600" y2="100" stroke="#94a3b8" stroke-width="3"/>' +
        svgBox(20, 68, 100, 64, "CE1 银行", "192.168.1.0", "#fef3c7", "#d97706") +
        svgBox(185, 58, 120, 84, "PE1", cur >= 1 ? "VRF: Bank/Retail" : "全局表撞号!", cur === 0 ? "#fee2e2" : "#dbeafe", cur === 0 ? "#dc2626" : "#2563eb") +
        svgBox(335, 68, 86, 64, "P 核心", "零私网路由", cur >= 3 ? "#f1f5f9" : "#e2e8f0", "#64748b") +
        svgBox(450, 58, 120, 84, "PE2", cur >= 2 ? "RD 100:1 / 200:1" : "VRF: Bank/Retail", "#dbeafe", "#2563eb") +
        svgBox(600, 68, 100, 64, "CE2 分行", "192.168.2.0", "#fef3c7", "#d97706") +
        (cur === 2 ? svgTag(210, 16, 300, "100:1:192.168.1.0 ≠ 200:1:192.168.1.0", "#7c3aed", "#fff") : "") +
        (cur === 3 ? svgTag(195, 16, 330, "← MP-IBGP: VPNv4 + RT 100:100 + 内层签 1050", "#0284c7", "#fff") : "") +
        (cur === 4 ? svgTag(205, 16, 310, "→ 套双层签 [外LDP 1024 | 内VPN 1050]", "#d97706", "#fff") : "") +
        (cur === 5 ? svgTag(310, 158, 150, "PHP 弹外层 1024", "#16a34a", "#fff") + svgTag(470, 158, 160, "PE2 弹内层 1050 → CE2", "#16a34a", "#fff") : "") +
        '<text x="360" y="196" text-anchor="middle" font-size="11" fill="#475569">口诀：RD 管唯一防撞号 · RT 管互通控隔离 · 控制面右→左 / 转发面左→右</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 212">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A5-3 实验：lab-adv-5-3-mpls-vpn-core */
  regLab("lab-adv-5-3-mpls-vpn-core", function (containerEl, onDone) {
    var s = { bankRd: "100:1", retailRd: "100:1", bankImp: "200:200", pAware: false };
    function render() {
      var rdOk = s.bankRd !== s.retailRd;
      var rtOk = s.bankImp === "100:100";
      var pOk = !s.pAware;
      var doneAll = rdOk && rtOk && pOk;
      var missions = [
        { text: "让「银行 A」与「超市 B」拥有不撞号的独立 `RD`", done: rdOk },
        { text: "修复 PE2 银行抽屉的 `Import RT` 为 `100:100`（严防跨客户泄露！）", done: rtOk },
        { text: "保持核心 `P` 路由器不存任何客户私网路由（只跑 LDP）", done: pOk }
      ];
      var fb;
      if (!rdOk) {
        fb = { cls: "err", msg: "❌ <strong>RD 撞号告警：</strong>银行和超市都用了 <code>" + s.bankRd + "</code>，VPNv4 路由直接冲突！请修改超市 RD。" };
      } else if (!rtOk) {
        fb = { cls: "err", msg: "🚨 <strong>安全泄露告警：</strong>PE2 银行抽屉的 Import RT 误配成了 <code>" + s.bankImp + "</code>（超市贴纸）！银行将收错路由且无法连接总部！" };
      } else if (!pOk) {
        fb = { cls: "err", msg: "⚠️ <strong>架构错误：</strong>你把 P 路由器也拉进了 BGP VPNv4，导致核心设备背负海量客户私网路由！请保持 P 路由器零私网路由。" };
      } else {
        fb = { cls: "ok", msg: "🎉 <strong>双层标签测试通过！</strong>银行（RD 100:1 / RT 100:100）与超市（RD 200:1 / RT 200:200）彻底隔离，P 路由器只看外层 LDP 签高速盲运！" };
      }
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:12px 0;">' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>超市 VRF RD</strong><select id="l53-rrd" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="100:1"' + (s.retailRd === "100:1" ? " selected" : "") + ">100:1 (与银行撞号)</option>" +
        '<option value="200:1"' + (s.retailRd === "200:1" ? " selected" : "") + ">200:1 (全局唯一)</option></select></label>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>PE2 银行 Import RT</strong><select id="l53-brt" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="200:200"' + (s.bankImp === "200:200" ? " selected" : "") + ">200:200 (误收超市!)</option>" +
        '<option value="100:100"' + (s.bankImp === "100:100" ? " selected" : "") + ">100:100 (匹配银行 Export)</option></select></label>" +
        '<div style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;display:flex;flex-direction:column;justify-content:center;"><strong>核心 P 路由器角色</strong><button type="button" class="btn-dark' + (!s.pAware ? " active" : "") + '" id="l53-p" style="margin-top:6px;">' + (s.pAware ? "错误：开启 VPNv4" : "✅ 仅跑 LDP 盲运") + "</button></div>" +
        '</div><div class="lab-feedback ' + fb.cls + '">' + fb.msg + "</div>";

      onEl(containerEl, "#l53-rrd", "change", function (e) { s.retailRd = e.target.value; render(); });
      onEl(containerEl, "#l53-brt", "change", function (e) { s.bankImp = e.target.value; render(); });
      onEl(containerEl, "#l53-p", "click", function () { s.pAware = !s.pAware; render(); });
      if (doneAll && typeof onDone === "function") onDone();
    }
    render();
  });

  /* ========================================================================
   * A5-4 图解：viz-adv-5-4-mpls-vpn-ospf（5 步）
   * ======================================================================== */
  regViz("viz-adv-5-4-mpls-vpn-ospf", function (containerEl) {
    var steps = [
      { shortLabel: "1. 回灌风险", badge: "Step 1/5", explain: "双归属站点同时接 PE1 和 PE2：若不防环，PE1 发进站点的路由会被 PE2 学回再灌进 BGP，形成死循环！" },
      { shortLabel: "2. DN/Tag防环", badge: "Step 2/5", explain: "PE 发出的 3/5/7 类 LSA 置 <strong>DN=1</strong>，外部路由再贴 <strong>Route Tag（BGP AS 号）</strong>。PE2 看到直接拒收，彻底封死环路！" },
      { shortLabel: "3. 后门抢流", badge: "Step 3/5", explain: "客户偷偷拉了条 <strong>10M 低速备份线</strong>（Area 1 域内 1 类 LSA），而跨 MPLS 骨干默认是 3 类/5 类。1 类 &gt; 3 类，流量全挤进慢线！" },
      { shortLabel: "4. Sham-Link", badge: "Step 4/5", explain: "在 PE1 与 PE2 的 VRF 之间建 <strong>Sham-Link 伪连接</strong>（32 位 Loopback 经 <strong>MP-BGP</strong> 互传），把 MPLS 骨干还原成 1 类域内链路！" },
      { shortLabel: "5. 优选专线", badge: "Step 5/5", explain: "现在两条路同属 1 类域内路由比拼 Cost！把后门线 Cost 调大，流量立刻乖乖走回 <strong>10G 高速 MPLS 专线</strong>！" }
    ];
    var cur = 0;
    function draw() {
      var body =
        '<line x1="170" y1="82" x2="550" y2="82" stroke="' + (cur >= 3 ? "#16a34a" : "#2563eb") + '" stroke-width="' + (cur >= 3 ? "5" : "3") + '"' + (cur >= 3 ? ' stroke-dasharray="10 5"' : "") + "/>" +
        '<line x1="120" y1="138" x2="600" y2="138" stroke="' + (cur === 2 ? "#dc2626" : "#94a3b8") + '" stroke-width="' + (cur === 2 ? "5" : "2") + '"/>' +
        svgBox(40, 106, 110, 56, "CE1 总部", "Area 1", "#fef3c7", "#d97706") +
        svgBox(190, 50, 120, 58, "PE1", "VRF-Bank", "#dbeafe", "#2563eb") +
        svgBox(410, 50, 120, 58, "PE2", "VRF-Bank", "#dbeafe", "#2563eb") +
        svgBox(570, 106, 110, 56, "CE2 分部", "Area 1", "#fef3c7", "#d97706") +
        (cur === 0 ? svgTag(250, 14, 220, "⚠️ 回灌环路风险：PE1→CE→PE2", "#dc2626", "#fff") : "") +
        (cur === 1 ? svgTag(215, 14, 290, "🔒 DN=1 + Route Tag(AS号) 拒收回灌", "#16a34a", "#fff") : "") +
        (cur === 2 ? svgTag(255, 152, 210, "10M 后门线(1类) 抢走流量!", "#dc2626", "#fff") + svgTag(295, 36, 130, "3类域间 (输)", "#64748b", "#fff") : "") +
        (cur === 3 ? svgTag(245, 14, 230, "Sham-Link 伪连接 (1类域内)", "#16a34a", "#fff") : "") +
        (cur === 4 ? svgTag(235, 14, 250, "✅ 优选 10G MPLS 专线 (Cost=1)", "#16a34a", "#fff") + svgTag(280, 152, 160, "备份线 Cost=100 待命", "#64748b", "#fff") : "");
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 205">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A5-4 实验：lab-adv-5-4-mpls-vpn-ospf */
  regLab("lab-adv-5-4-mpls-vpn-ospf", function (containerEl, onDone) {
    var s = { dnTag: false, domainSame: false, slAdv: "ospf" };
    function render() {
      var doneAll = s.dnTag && s.domainSame && s.slAdv === "bgp";
      var missions = [
        { text: "开启 `DN 比特` 与 `VPN Route Tag` 双归属防环锁", done: s.dnTag },
        { text: "对齐两端 PE 的 `domain-id`（保持跨骨干 3 类 LSA 一致性）", done: s.domainSame },
        { text: "将 `Sham-Link` 32 位 Loopback 通过正确的协议（`MP-BGP`）宣告", done: s.slAdv === "bgp" }
      ];
      var fb;
      if (!s.dnTag) {
        fb = { cls: "err", msg: "⚠️ 双归属站点存在 OSPF 回灌环路风险！请开启 DN 比特与 Route Tag 防环锁。" };
      } else if (!s.domainSame) {
        fb = { cls: "err", msg: "⚠️ 两端 `domain-id` 不一致，跨 VPN 路由被降级成 5 类外部 LSA！请对齐两端 `domain-id`。" };
      } else if (s.slAdv !== "bgp") {
        fb = { cls: "err", msg: "❌ <strong>常见误区：</strong>你把 Sham-Link 的 Loopback 宣告进了客户 OSPF！结果伪连接自己钻进了低速后门线！必须改用 <strong>MP-BGP</strong> 传递。" };
      } else {
        fb = { cls: "ok", msg: "🎉 <strong>OSPF + MPLS VPN 完美收官！</strong>环路彻底封死，Sham-Link 穿越 MPLS 骨干把流量牢牢拉回 10G 高速专线！" };
      }
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;">' +
        '<button type="button" class="btn-dark' + (s.dnTag ? " active" : "") + '" id="l54-dn">' + (s.dnTag ? "✅" : "⬜") + " 开启 DN=1 + Route Tag 防环</button>" +
        '<button type="button" class="btn-dark' + (s.domainSame ? " active" : "") + '" id="l54-dom">' + (s.domainSame ? "✅" : "⬜") + " 对齐两端 domain-id = 10</button>" +
        '<label style="background:#f8fafc;padding:6px 10px;border-radius:8px;border:1px solid #e2e8f0;font-size:13px;">Sham-Link 端点宣告方式：' +
        '<select id="l54-adv" style="margin-left:6px;padding:4px;">' +
        '<option value="ospf"' + (s.slAdv === "ospf" ? " selected" : "") + ">OSPF network (误走后门)</option>" +
        '<option value="bgp"' + (s.slAdv === "bgp" ? " selected" : "") + ">MP-BGP 传递 (正确)</option></select></label>" +
        '</div><div class="lab-feedback ' + fb.cls + '">' + fb.msg + "</div>";

      onEl(containerEl, "#l54-dn", "click", function () { s.dnTag = !s.dnTag; render(); });
      onEl(containerEl, "#l54-dom", "click", function () { s.domainSame = !s.domainSame; render(); });
      onEl(containerEl, "#l54-adv", "change", function (e) { s.slAdv = e.target.value; render(); });
      if (doneAll && typeof onDone === "function") onDone();
    }
    render();
  });

  /* ========================================================================
   * A6-1 图解：viz-adv-6-1-ops-troubleshoot（5 步）
   * ======================================================================== */
  regViz("viz-adv-6-1-ops-troubleshoot", function (containerEl) {
    var steps = [
      { shortLabel: "1. 健康巡检", badge: "Step 1/5", explain: "日常巡检盯紧四大件：<strong>CPU/内存、电源风扇温度、光模块收光功率、接口 CRC 错包</strong>，发现 <code>-29.5 dBm</code> 提前换新！" },
      { shortLabel: "2. Syslog日志", badge: "Step 2/5", explain: "全网设备自动把端口翻动、邻居掉线、光衰预警推送给集中 <strong>Syslog 服务器</strong>，不再靠人肉逐台登录翻日志。" },
      { shortLabel: "3. 端口镜像", badge: "Step 3/5", explain: "偶发丢包不拔线！开启 <strong>Port Mirroring</strong> 将业务口流量无损复制到接了 Wireshark 的专用观察口 <code>observe-port 1</code>。" },
      { shortLabel: "4. 六步闭环", badge: "Step 4/5", explain: "严格走完：<strong>报告 → 收集信息 → 列可能原因 → 单变量逐一验证 → 业务验证 → 复盘归档</strong>，绝不同时乱改 5 个参数！" },
      { shortLabel: "5. 三大战术", badge: "Step 5/5", explain: "现场灵活组合：<strong>自底向上</strong>（从灯查到应用）、<strong>分治折半</strong>（中间切一刀缩一半范围）、<strong>对比配置</strong>（diff 正常设备）。" }
    ];
    var cur = 0;
    function draw() {
      var body = "";
      if (cur <= 1) {
        body =
          svgBox(36, 56, 150, 74, "CPU / 内存", "32% / 41% 正常", "#dcfce7", "#16a34a") +
          svgBox(200, 56, 150, 74, "电源 / 风扇", "双电冗余 Normal", "#dcfce7", "#16a34a") +
          svgBox(364, 56, 160, 74, "光模块收光功率", "-29.5 dBm 预警!", "#fee2e2", "#dc2626", "#991b1b") +
          svgBox(538, 56, 146, 74, "CRC 错包计数", "↑ 持续增长!", "#fef3c7", "#d97706", "#92400e") +
          (cur === 1 ? svgTag(220, 152, 280, "→ 实时推送告警至 Syslog 集中服务器", "#2563eb", "#fff") : svgTag(230, 152, 260, "正常参考：-12~-20 dBm / CRC=0", "#475569", "#fff"));
      } else if (cur === 2) {
        body =
          '<line x1="150" y1="90" x2="290" y2="90" stroke="#16a34a" stroke-width="4"/>' +
          '<line x1="410" y1="90" x2="550" y2="90" stroke="#16a34a" stroke-width="4"/>' +
          '<line x1="350" y1="122" x2="350" y2="152" stroke="#2563eb" stroke-width="3" stroke-dasharray="6 4"/>' +
          svgBox(35, 62, 120, 56, "业务服务器", "GE0/0/1", "#dcfce7", "#16a34a") +
          svgBox(290, 62, 120, 56, "SW1 核心", "硬件镜像复制", "#dbeafe", "#2563eb") +
          svgBox(550, 62, 120, 56, "核心路由器", "业务零中断", "#dcfce7", "#16a34a") +
          svgBox(255, 150, 190, 44, "Wireshark 抓包电脑", "observe-port 1 (GE0/0/24)", "#fef3c7", "#d97706");
      } else {
        var cols = ["1.报告", "2.收集", "3.列因", "4.单变量验", "5.验证", "6.复盘"];
        var i;
        for (i = 0; i < cols.length; i++) {
          body += svgBox(24 + i * 114, 58, 102, 54, cols[i], i === 3 ? "一次改1项" : "", i === 3 ? "#fef3c7" : "#dbeafe", i === 3 ? "#d97706" : "#2563eb");
        }
        body += svgTag(115, 142, 490, cur === 4 ? "三大战术：自底向上法 · 分治折半法 · 对比配置法 (diff)" : "严禁同时修改多个参数，无效改动立刻 undo 还原！", "#334155", "#fff");
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 210">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A6-1 实验：lab-adv-6-1-ops-troubleshoot */
  regLab("lab-adv-6-1-ops-troubleshoot", function (containerEl, onDone) {
    var s = { badPort: "", mirrorMode: "unplug", stepStyle: "multi" };
    function render() {
      var doneAll = s.badPort === "GE0/0/1" && s.mirrorMode === "both" && s.stepStyle === "single";
      var missions = [
        { text: "从巡检数据中找出异常光模块端口（`-29.5 dBm` + CRC 飙升）", done: s.badPort === "GE0/0/1" },
        { text: "选择无干扰抓包方式：配置双向端口镜像 `both`", done: s.mirrorMode === "both" },
        { text: "坚持专业排障原则：单变量逐一验证", done: s.stepStyle === "single" }
      ];
      var fb;
      if (s.badPort !== "GE0/0/1") {
        fb = { cls: "err", msg: "🔍 请先查看巡检表：`GE0/0/1` 收光功率 `-29.5 dBm` 且 CRC=1284，远差于 `GE0/0/2`（-14.2 dBm / CRC=0）！" };
      } else if (s.mirrorMode !== "both") {
        fb = { cls: "err", msg: "❌ 生产网严禁拔光纤串联电脑抓包！请改为 `port-mirroring both` 无损镜像到观察口。" };
      } else if (s.stepStyle !== "single") {
        fb = { cls: "err", msg: "❌ 同时改 VLAN/OSPF/ACL 会掩盖真根因甚至制造新故障！必须坚持单变量逐一验证。" };
      } else {
        fb = { cls: "ok", msg: "🎉 <strong>老中医级排障满分！</strong>你精准锁死老化光模块、无损抓包取证，并用单变量纪律完成故障定位与归档！" };
      }
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>1. 哪口光衰异常？</strong><select id="l61-port" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value=""' + (s.badPort === "" ? " selected" : "") + ">-- 请选择 --</option>" +
        '<option value="GE0/0/2"' + (s.badPort === "GE0/0/2" ? " selected" : "") + ">GE0/0/2 (-14.2 dBm / CRC=0)</option>" +
        '<option value="GE0/0/1"' + (s.badPort === "GE0/0/1" ? " selected" : "") + ">GE0/0/1 (-29.5 dBm / CRC=1284)</option></select></label>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>2. 如何抓取丢包？</strong><select id="l61-mir" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="unplug"' + (s.mirrorMode === "unplug" ? " selected" : "") + ">拔下光纤串笔记本</option>" +
        '<option value="both"' + (s.mirrorMode === "both" ? " selected" : "") + ">端口镜像 observe-port both</option></select></label>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>3. 排障验证策略？</strong><select id="l61-st" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="multi"' + (s.stepStyle === "multi" ? " selected" : "") + ">同时改 3 个协议碰运气</option>" +
        '<option value="single"' + (s.stepStyle === "single" ? " selected" : "") + ">单变量逐一验证+无效还原</option></select></label>" +
        '</div><div class="lab-feedback ' + fb.cls + '">' + fb.msg + "</div>";

      onEl(containerEl, "#l61-port", "change", function (e) { s.badPort = e.target.value; render(); });
      onEl(containerEl, "#l61-mir", "change", function (e) { s.mirrorMode = e.target.value; render(); });
      onEl(containerEl, "#l61-st", "change", function (e) { s.stepStyle = e.target.value; render(); });
      if (doneAll && typeof onDone === "function") onDone();
    }
    render();
  });

  /* ========================================================================
   * A6-2 图解：viz-adv-6-2-cutover（5 步）
   * ======================================================================== */
  regViz("viz-adv-6-2-cutover", function (containerEl) {
    var steps = [
      { shortLabel: "22:00 基线", badge: "Step 1/5", explain: "准备阶段：<strong>保存配置、拍基线快照</strong>（路由总数/OSPF与BGP邻居/光衰）、备好<strong>一键回退脚本</strong>与红线 <code>02:30</code>。" },
      { shortLabel: "01:00 实施", badge: "Step 2/5", explain: "深夜低峰窗口开启：执行<strong>双人复核</strong>（一人敲、一人念步骤确认），按方案分步切换核心光纤与配置。" },
      { shortLabel: "01:45 冒烟", badge: "Step 3/5", explain: "验收绝不只看 ping 通！逐项比对基线快照 + 业务团队实测发现：<strong>住院部收费数据库连不上！</strong>" },
      { shortLabel: "02:32 红线!", badge: "Step 4/5", explain: "警报！时钟越过预设最晚回退红线 <code>02:30</code>，根因仍未确证。<strong>严禁赌运气恋战硬扛到早 8 点！</strong>" },
      { shortLabel: "02:45 回退", badge: "Step 5/5", explain: "总指挥果断执行<strong>一键回退脚本</strong>恢复旧核心！02:45 业务全面正常，白天从容查日志复盘再择期割接！" }
    ];
    var cur = 0;
    function draw() {
      var labels = ["22:00 准备基线", "01:00 窗口实施", "01:45 业务冒烟", "02:32 越过红线", "02:45 一键回退"];
      var body = '<line x1="80" y1="100" x2="640" y2="100" stroke="#cbd5e1" stroke-width="6"/>';
      var i, color, fill;
      for (i = 0; i < labels.length; i++) {
        color = i === 3 ? "#dc2626" : (i === 4 ? "#16a34a" : (i <= cur ? "#2563eb" : "#94a3b8"));
        fill = i === cur ? color : "#ffffff";
        body +=
          '<circle cx="' + (80 + i * 140) + '" cy="100" r="' + (i === cur ? "18" : "13") + '" fill="' + fill + '" stroke="' + color + '" stroke-width="4"/>' +
          '<text x="' + (80 + i * 140) + '" y="142" text-anchor="middle" font-size="11" font-weight="' + (i === cur ? "700" : "500") + '" fill="' + color + '">' + escapeHtml(labels[i]) + "</text>";
      }
      var banner = [
        "save + display ip routing-table statistics + 回退脚本",
        "双人复核 · 低峰窗口 01:00 ~ 03:00",
        "⚠️ 仅 ping 通不算过！住院部数据库异常",
        "🚨 已超过 02:30 回退红线！立即止损",
        "🏆 回退成功保住早 8 点门诊 · 零生产事故！"
      ][cur];
      body += svgTag(170, 32, 380, banner, cur === 3 ? "#dc2626" : (cur === 4 ? "#16a34a" : "#0f172a"), "#fff");
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 720 190">' + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* A6-2 实验：lab-adv-6-2-cutover */
  regLab("lab-adv-6-2-cutover", function (containerEl, onDone) {
    var s = { baseline: false, winTime: "day", verify: "ping", decision: "push" };
    function render() {
      var doneAll = s.baseline && s.winTime === "night" && s.verify === "smoke" && s.decision === "rollback";
      var missions = [
        { text: "割接前完成 `基线快照 + 配置备份 + 一键回退脚本`", done: s.baseline },
        { text: "选择合规的深夜低峰割接窗口（`01:00~03:00`）", done: s.winTime === "night" },
        { text: "拒绝「仅 ping 通就收工」，执行 `基线对比 + 业务冒烟测试`", done: s.verify === "smoke" },
        { text: "`02:32` 越过 `02:30` 红线时，果断选择 `一键回退保早高峰`", done: s.decision === "rollback" }
      ];
      var fb;
      if (!s.baseline) {
        fb = { cls: "err", msg: "⚠️ 没拍基线快照和回退脚本就敢动医院核心？请先补齐割接前准备！" };
      } else if (s.winTime !== "night") {
        fb = { cls: "err", msg: "❌ 周一上午 10 点挂号最高峰切光纤会酿成重大停摆事故！请改选深夜低峰窗口。" };
      } else if (s.verify !== "smoke") {
        fb = { cls: "err", msg: "❌ 只测 `ping` 发现不了防火墙拦端口或应用超时！必须做基线对比 + 业务冒烟测试。" };
      } else if (s.decision !== "rollback") {
        fb = { cls: "err", msg: "🚨 <strong>高危决策：</strong>已经 `02:32` 越过回退红线！继续熬夜赌运气会导致早 8 点门诊瘫痪！" };
      } else {
        fb = { cls: "ok", msg: "🏆 <strong>恭喜通关全站 4 阶段 · 71 节微课！</strong>你做出了最成熟、最负责的工程师决断——敬畏生产网、严守红线、零事故护航业务！" };
      }
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin:12px 0;">' +
        '<div style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>1. 割接前准备</strong><button type="button" class="btn-dark' + (s.baseline ? " active" : "") + '" id="l62-base" style="width:100%;margin-top:6px;">' + (s.baseline ? "✅ 基线与回退已备" : "⬜ 采集基线+备脚本") + "</button></div>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>2. 割接窗口</strong><select id="l62-win" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="day"' + (s.winTime === "day" ? " selected" : "") + ">周一 10:00 (高峰)</option>" +
        '<option value="night"' + (s.winTime === "night" ? " selected" : "") + ">凌晨 01:00~03:00</option></select></label>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>3. 验收标准</strong><select id="l62-ver" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="ping"' + (s.verify === "ping" ? " selected" : "") + ">ping 通直接收工</option>" +
        '<option value="smoke"' + (s.verify === "smoke" ? " selected" : "") + ">基线对比+业务冒烟</option></select></label>" +
        '<label style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0;"><strong>4. 02:32 决断</strong><select id="l62-dec" style="width:100%;margin-top:6px;padding:6px;">' +
        '<option value="push"' + (s.decision === "push" ? " selected" : "") + ">赌运气硬扛排查</option>" +
        '<option value="rollback"' + (s.decision === "rollback" ? " selected" : "") + ">果断执行一键回退</option></select></label>" +
        '</div><div class="lab-feedback ' + fb.cls + '">' + fb.msg + "</div>";

      onEl(containerEl, "#l62-base", "click", function () { s.baseline = !s.baseline; render(); });
      onEl(containerEl, "#l62-win", "change", function (e) { s.winTime = e.target.value; render(); });
      onEl(containerEl, "#l62-ver", "change", function (e) { s.verify = e.target.value; render(); });
      onEl(containerEl, "#l62-dec", "change", function (e) { s.decision = e.target.value; render(); });
      if (doneAll && typeof onDone === "function") onDone();
    }
    render();
  });
})();
