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
   * 2-1：VLAN 隔离与 Access 端口
   * ======================================================================== */
  function mountVizVlanAccess(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 未划VLAN", banner: "默认所有口都在 VLAN 1 → 一个广播吵醒全办公室！", explain: "<strong>广播域太大：</strong>未划分 VLAN 时，财务 PC1 发一个 ARP 广播，连 3 号口的研发电脑和访客手机全都得跟着听一遍，既浪费性能又泄密。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 切隔音房", banner: "VLAN 10（财务）vs VLAN 20（研发）逻辑隔墙立起！", explain: "<strong>用软件砌隔音墙：</strong><code>G0/0/1</code> 与 <code>G0/0/2</code> 划进 <strong>VLAN 10</strong>，<code>G0/0/3</code> 划进 <strong>VLAN 20</strong>。物理还是同一台 SW1，但广播域已经被切成两半！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 进门贴标", banner: "PC1 发无标裸帧 → G0/0/1 按 PVID=10 贴上蓝标！", explain: "<strong>Access 进门动作：</strong>普通电脑发的是不带标签的裸帧。帧钻进 <code>G0/0/1</code> 时，交换机按本口 <code>PVID=10</code> 自动给它贴上一张「VLAN 10」胸牌。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 仅同屋转", banner: "只在 VLAN 10 内转发到 G0/0/2，研发 PC3 完全安静！", explain: "<strong>隔离生效：</strong>带着「VLAN 10」标签的帧绝不会跑进 <code>VLAN 20</code> 的 3 号口，哪怕 PC1 发的是全 F 广播，PC3 也一个字都听不到！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 出门撕标", banner: "G0/0/2 核对等于 PVID=10 → 撕掉标签发给 PC2！", explain: "<strong>Access 出门动作：</strong>因为普通电脑网卡看不懂 802.1Q 标签，<code>G0/0/2</code> 出门前把「VLAN 10」胸牌撕干净，还原成普通裸帧递给 PC2。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var walled = current >= 1;
      var lineColor12 = current >= 2 ? "#38bdf8" : "#f59e0b";
      var lineColor3 = current === 0 ? "#f59e0b" : "#475569";
      var tagText = current === 2 ? "进门贴 [VLAN 10]" : current === 3 ? "内部只转 VLAN 10" : current === 4 ? "出门撕标 → 裸帧" : "广播扩散中...";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="VLAN隔离与Access端口贴标撕标动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        (walled
          ? '<rect x="24" y="60" width="212" height="114" rx="12" fill="rgba(14,116,144,0.18)" stroke="#38bdf8" stroke-dasharray="5 3" stroke-width="1.8" />' +
            '<text x="130" y="78" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">VLAN 10 · 财务广播域</text>' +
            '<rect x="524" y="60" width="212" height="170" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-dasharray="5 3" stroke-width="1.8" />' +
            '<text x="630" y="78" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">VLAN 20 · 研发广播域 (隔音!)</text>'
          : '<rect x="24" y="60" width="712" height="170" rx="12" fill="rgba(245,158,11,0.10)" stroke="#f59e0b" stroke-dasharray="6 4" stroke-width="1.8" />' +
            '<text x="380" y="78" text-anchor="middle" fill="#fcd34d" font-size="11.5" font-weight="700">默认 VLAN 1 · 全楼挤在同一个大广播域</text>') +
        '<line x1="208" y1="114" x2="296" y2="128" stroke="' + lineColor12 + '" stroke-width="3.2" />' +
        '<line x1="208" y1="154" x2="296" y2="148" stroke="' + lineColor12 + '" stroke-width="' + (current >= 3 ? "3.6" : "2.4") + '" />' +
        '<line x1="464" y1="138" x2="548" y2="138" stroke="' + lineColor3 + '" stroke-width="3" ' + (current === 0 ? 'stroke-dasharray="6 3"' : "") + " />" +
        '<rect x="40" y="92" width="168" height="36" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="124" y="114" text-anchor="middle" fill="#f8fafc" font-size="11.5">💻 财务 PC1 (1口)</text>' +
        '<rect x="40" y="134" width="168" height="36" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="124" y="156" text-anchor="middle" fill="#f8fafc" font-size="11.5">💻 财务 PC2 (2口)</text>' +
        '<rect x="548" y="118" width="168" height="44" rx="8" fill="#1e293b" stroke="' + (current === 0 ? "#f59e0b" : "#10b981") + '" />' +
        '<text x="632" y="144" text-anchor="middle" fill="#f8fafc" font-size="11.5">💻 研发 PC3 (3口)</text>' +
        '<rect x="296" y="96" width="168" height="90" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="380" y="128" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW1</text>' +
        '<text x="380" y="150" text-anchor="middle" fill="#93c5fd" font-size="11">1/2口: PVID=10</text>' +
        '<text x="380" y="168" text-anchor="middle" fill="#6ee7b7" font-size="11">3口: PVID=20</text>' +
        '<rect x="196" y="198" width="368" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="217" text-anchor="middle" fill="#fde68a" font-size="11.8" font-weight="700">' + escapeHtml(tagText) + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabVlanAccess(containerEl, onDone) {
    var st = { p1Type: "", p1Vlan: "", p2Vlan: "", p3Vlan: "", pingCheck: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：将连接财务 PC1 的 `G0/0/1` 设为 `Access` 并划入 `VLAN 10`", done: st.p1Type === "access" && st.p1Vlan === "10" },
        { text: "任务 2：将财务 PC2（`G0/0/2`）划入 `VLAN 10`，将研发 PC3（`G0/0/3`）划入 `VLAN 20`", done: st.p2Vlan === "10" && st.p3Vlan === "20" },
        { text: "任务 3：判断隔离结果——纯二层下财务 PC1 能直接 Ping 通研发 PC3 吗？", done: st.pingCheck === "no" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>G0/0/1（财务 PC1）端口类型</h4><select data-k="p1Type"><option value="">请选择...</option><option value="access"' + (st.p1Type === "access" ? " selected" : "") + '>access（接入电脑）</option><option value="trunk"' + (st.p1Type === "trunk" ? " selected" : "") + '>trunk（交换机干道）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>G0/0/1（财务 PC1）VLAN</h4><select data-k="p1Vlan"><option value="">请选择...</option><option value="1"' + (st.p1Vlan === "1" ? " selected" : "") + '>VLAN 1（默认）</option><option value="10"' + (st.p1Vlan === "10" ? " selected" : "") + '>VLAN 10（财务）</option><option value="20"' + (st.p1Vlan === "20" ? " selected" : "") + '>VLAN 20（研发）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>G0/0/2（财务 PC2）VLAN</h4><select data-k="p2Vlan"><option value="">请选择...</option><option value="10"' + (st.p2Vlan === "10" ? " selected" : "") + '>VLAN 10（财务）</option><option value="20"' + (st.p2Vlan === "20" ? " selected" : "") + '>VLAN 20（研发）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>G0/0/3（研发 PC3）VLAN</h4><select data-k="p3Vlan"><option value="">请选择...</option><option value="10"' + (st.p3Vlan === "10" ? " selected" : "") + '>VLAN 10（财务）</option><option value="20"' + (st.p3Vlan === "20" ? " selected" : "") + '>VLAN 20（研发）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>验证：PC1 能否直接 Ping 通 PC3？</h4><select data-k="pingCheck"><option value="">请选择...</option><option value="yes"' + (st.pingCheck === "yes" ? " selected" : "") + '>能通（插同一台交换机）</option><option value="no"' + (st.pingCheck === "no" ? " selected" : "") + '>不通（二层 VLAN 已隔离）</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次把 3 台电脑插进正确的 VLAN 房间并验证隔离效果！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>PC1 ↔ PC2 同属 VLAN 10 丝滑互通，PC3 被稳稳隔音在 VLAN 20！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "p1Type") {
              st.tone = sel.value === "access" ? "ok" : "err";
              st.msg = sel.value === "access" ? "✅ 正确！接电脑、打印机等终端用 Access 口，出门会自动撕标签！" : "❌ 接普通电脑不能用 Trunk，电脑看不懂带 802.1Q 标签的数据帧哦！";
            } else if (k === "p1Vlan" || k === "p2Vlan") {
              st.tone = sel.value === "10" ? "ok" : "err";
              st.msg = sel.value === "10" ? "✅ 已把财务电脑放进 VLAN 10 财务包间！" : "❌ 这是财务电脑，要放进 VLAN 10 才不会和别的部门混在一起哦！";
            } else if (k === "p3Vlan") {
              st.tone = sel.value === "20" ? "ok" : "err";
              st.msg = sel.value === "20" ? "✅ 已把研发 PC3 放进 VLAN 20 研发包间！" : "❌ 研发 PC3 要划进 VLAN 20，否则就和财务混在一个广播域了！";
            } else if (k === "pingCheck") {
              st.tone = sel.value === "no" ? "ok" : "err";
              st.msg = sel.value === "no" ? "✅ 满分！没有三层网关时，VLAN 10 与 VLAN 20 在二层彻底隔音不通！" : "❌ 划了不同 VLAN 后就算插同一台交换机也不能直接通，必须经过三层网关（3-1 课学）！";
            }
            render();
          });
        })(sels[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-2：802.1Q 标签、PVID 与 Trunk 干道
   * ======================================================================== */
  function mountVizTrunk8021q(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 跨楼层难题", banner: "1 楼 SW1 与 2 楼 SW2 都有财务和研发，总不能拉 30 根线！", explain: "<strong>干道动机：</strong>部门越来越多时，每部门拉一根跨楼层网线会彻底炸锅。我们只需要 <strong>1 根共用 Trunk 干道线</strong>！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 802.1Q 标签", banner: "在源 MAC 与类型之间插入 4 字节彩色小卡片！", explain: "<strong>标签长相：</strong>开头 2 字节 <code>TPID = 0x8100</code>（告诉交换机我带标签了），核心 <code>VID</code> 占 <strong>12 位</strong>（有效范围 <code>1 ~ 4094</code>）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 漏放行丢包", banner: "Trunk 默认只放 VLAN 1！漏敲 allow-pass 直接被拦！", explain: "<strong>新手头号坑：</strong>只敲了 <code>port link-type trunk</code> 却忘了放行 VLAN 10，带 <code>VLAN 10</code> 标签的帧直接被干道口拒收丢弃！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 带标透传", banner: "标签 10 ≠ PVID 1 且已放行 → 保留标签原样过干道！", explain: "<strong>正常通行：</strong>执行 <code>port trunk allow-pass vlan 10 20</code> 后，VLAN 10（≠ PVID 1）和 VLAN 20（≠ PVID 1）都<strong>戴着胸牌</strong>安全坐电梯到达 SW2！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 等于PVID撕标", banner: "标签 = PVID 时出门撕标，所以两端 PVID 必须一致！", explain: "<strong>关键铁律：</strong>若 frames 的 VLAN ID 正好<strong>等于本口 PVID</strong>，Trunk 口出门会撕掉标签裸发！如果对面 PVID 不一样，对端就会贴错标签导致串台！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var svg;
      if (current === 1) {
        svg =
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="802.1Q四字节标签结构">' +
          '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
          '<rect x="26" y="88" width="110" height="66" rx="6" fill="#334155" stroke="#94a3b8" /><text x="81" y="125" text-anchor="middle" fill="#f8fafc" font-size="12">目的 MAC (6B)</text>' +
          '<rect x="142" y="88" width="110" height="66" rx="6" fill="#334155" stroke="#94a3b8" /><text x="197" y="125" text-anchor="middle" fill="#f8fafc" font-size="12">源 MAC (6B)</text>' +
          '<rect x="258" y="76" width="224" height="90" rx="10" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.5" />' +
          '<text x="370" y="99" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">802.1Q Tag（4 字节彩色卡片）</text>' +
          '<rect x="272" y="110" width="96" height="44" rx="6" fill="#0369a1" /><text x="320" y="130" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">TPID (2B)</text><text x="320" y="146" text-anchor="middle" fill="#bae6fd" font-size="10.5">0x8100</text>' +
          '<rect x="374" y="110" width="94" height="44" rx="6" fill="#047857" /><text x="421" y="130" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">VID (12位)</text><text x="421" y="146" text-anchor="middle" fill="#a7f3d0" font-size="10.5">1 ~ 4094</text>' +
          '<rect x="488" y="88" width="136" height="66" rx="6" fill="#334155" stroke="#94a3b8" /><text x="556" y="125" text-anchor="middle" fill="#f8fafc" font-size="12">类型 + 数据本体</text>' +
          '<rect x="630" y="88" width="104" height="66" rx="6" fill="#334155" stroke="#94a3b8" /><text x="682" y="125" text-anchor="middle" fill="#f8fafc" font-size="12">FCS 校验 (4B)</text>' +
          '<rect x="120" y="190" width="520" height="34" rx="8" fill="#020617" stroke="#334155" />' +
          '<text x="380" y="211" text-anchor="middle" fill="#fde68a" font-size="11.8">2^12 = 4096，去掉保留的 0 和 4095 → 可用 VLAN ID 刚好 1 ~ 4094！</text>' +
          "</svg>";
      } else {
        var trunkStroke = current === 2 ? "#f43f5e" : current === 3 ? "#10b981" : current === 4 ? "#f59e0b" : "#38bdf8";
        var midLabel = current === 2 ? "🚫 漏放行 VLAN 10！丢弃!" : current === 3 ? "TAG=10 & TAG=20 带标透传 ✅" : current === 4 ? "TAG=PVID 出门撕标 → 两端须一致!" : "共用 1 根 G0/0/24 Trunk 干道";
        svg =
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Trunk干道帧透传与撕标示意图">' +
          '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
          '<rect x="44" y="88" width="144" height="90" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="116" y="124" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW1 (1楼)</text>' +
          '<text x="116" y="146" text-anchor="middle" fill="#7dd3fc" font-size="10.8">G0/0/24 · Trunk</text>' +
          '<text x="116" y="164" text-anchor="middle" fill="#fde68a" font-size="10.5">PVID = ' + (current === 4 ? "10" : "1") + "</text>" +
          '<rect x="572" y="88" width="144" height="90" rx="12" fill="#0f172a" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="644" y="124" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW2 (2楼)</text>' +
          '<text x="644" y="146" text-anchor="middle" fill="#6ee7b7" font-size="10.8">G0/0/24 · Trunk</text>' +
          '<text x="644" y="164" text-anchor="middle" fill="#fde68a" font-size="10.5">PVID = ' + (current === 4 ? "10" : "1") + "</text>" +
          '<line x1="188" y1="133" x2="572" y2="133" stroke="' + trunkStroke + '" stroke-width="6" ' + (current === 2 ? 'stroke-dasharray="8 6"' : "") + " />" +
          '<rect x="234" y="100" width="292" height="26" rx="12" fill="#020617" stroke="' + trunkStroke + '" stroke-width="1.6" />' +
          '<text x="380" y="117" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + escapeHtml(midLabel) + "</text>" +
          '<rect x="140" y="198" width="480" height="32" rx="8" fill="#020617" stroke="#334155" />' +
          '<text x="380" y="218" text-anchor="middle" fill="#bae6fd" font-size="11.5">口诀：≠ PVID 保留标签发 · = PVID 撕标签发 · 没在 allow-pass 里直接丢！</text>' +
          "</svg>";
      }
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabTrunk8021q(containerEl, onDone) {
    var st = { linkType: "", allowPass: "", pvidMatch: "", tagAct: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：将 SW1↔SW2 互联口 `G0/0/24` 改为正确的干道端口类型", done: st.linkType === "trunk" },
        { text: "任务 2：修补放行清单，让财务 `VLAN 10` 和研发 `VLAN 20` 都能过干道", done: st.allowPass === "10-20" },
        { text: "任务 3：保持两端 `G0/0/24` 的 PVID 一致，并判断 `TAG=PVID` 出门动作", done: st.pvidMatch === "1" && st.tagAct === "untag" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>G0/0/24 端口类型</h4><select data-k="linkType"><option value="">请选择...</option><option value="access"' + (st.linkType === "access" ? " selected" : "") + '>access</option><option value="trunk"' + (st.linkType === "trunk" ? " selected" : "") + '>trunk</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>port trunk allow-pass vlan</h4><select data-k="allowPass"><option value="">请选择...</option><option value="1"' + (st.allowPass === "1" ? " selected" : "") + '>只保留默认 vlan 1</option><option value="10"' + (st.allowPass === "10" ? " selected" : "") + '>仅 vlan 10（漏了 20）</option><option value="10-20"' + (st.allowPass === "10-20" ? " selected" : "") + '>vlan 10 20</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>对端 SW2 的 PVID 设为？</h4><select data-k="pvidMatch"><option value="">请选择...</option><option value="1"' + (st.pvidMatch === "1" ? " selected" : "") + '>与 SW1 一致（PVID 1）</option><option value="10"' + (st.pvidMatch === "10" ? " selected" : "") + '>随便改成 PVID 10</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>若 frames 的 VID = 本口 PVID 出门？</h4><select data-k="tagAct"><option value="">请选择...</option><option value="keep"' + (st.tagAct === "keep" ? " selected" : "") + '>保留标签发出</option><option value="untag"' + (st.tagAct === "untag" ? " selected" : "") + '>撕掉标签（Untagged）发出</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 快帮 1 楼和 2 楼修好这条 Trunk 共用干道吧！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>跨楼层 VLAN 10 和 VLAN 20 已经带着 802.1Q 彩色标签畅通无阻啦！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "linkType") {
              st.tone = sel.value === "trunk" ? "ok" : "err";
              st.msg = sel.value === "trunk" ? "✅ 正确！交换机之间共用一根线传多个 VLAN 必须配 Trunk！" : "❌ Access 口只属于 1 个 VLAN，没法同时承载财务和研发哦！";
            } else if (k === "allowPass") {
              st.tone = sel.value === "10-20" ? "ok" : "err";
              st.msg = sel.value === "10-20" ? "✅ 完美！VLAN 10 和 20 都拿到通行证了！" : "❌ 漏放行哪个部门，哪个部门就会跨楼层断网！";
            } else if (k === "pvidMatch") {
              st.tone = sel.value === "1" ? "ok" : "err";
              st.msg = sel.value === "1" ? "✅ 铁律记牢！互联 Trunk 两端 PVID 必须一致！" : "❌ 两端 PVID 不一致会导致一端撕标、一端贴错标签，引发隐蔽串台！";
            } else if (k === "tagAct") {
              st.tone = sel.value === "untag" ? "ok" : "err";
              st.msg = sel.value === "untag" ? "✅ 满分！等于 PVID 就撕标发出，不等于 PVID 才留标透传！" : "❌ 再回忆一下：Trunk 口只有 ≠ PVID 才留标签，= PVID 一定会撕掉！";
            }
            render();
          });
        })(sels[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-3：STP 生成树防环
   * ======================================================================== */
  function mountVizStp(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 三角风暴", banner: "无 STP：广播帧在三角形里无限转圈，1 秒瘫痪！", explain: "<strong>灾难现场：</strong>二层帧没有 TTL，SW1→SW2→SW3→SW1 无限复制泛洪，指示灯狂闪、CPU 100%、MAC 地址疯狂漂移。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 选根桥", banner: "比 BID（优先级+MAC 越小越优先）→ 核心 SW1 赢！", explain: "<strong>第 1 步选举：</strong>SW1 敲了 <code>stp root primary</code>（优先级 0），比 SW2/SW3（默认 32768）小得多，稳坐<strong>根桥（Root Bridge）</strong>宝座！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 选RP与DP", banner: "SW2/SW3 直连 SW1 的口当 RP，根桥所有口都是 DP！", explain: "<strong>第 2 步选举：</strong>每台非根交换机选 1 个离根桥最近的口作 <strong>RP（根端口）</strong>；根桥 SW1 上所有端口都是 <strong>DP（指定端口）</strong>。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 锁住AP", banner: "SW2↔SW3 链路 PK 后，落选的 SW3 底边口锁成 AP！", explain: "<strong>第 3 步破环：</strong>假设 SW2 的 MAC 比 SW3 小，则 SW2 底边口当 DP，<strong>SW3 底边口被锁为 AP（阻塞）</strong>，三角形变成无环大树！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 断线自愈", banner: "主线 SW1↔SW3 断开 → AP 自动解锁顶上恢复通信！", explain: "<strong>备份生效：</strong>SW3 听不到根桥 BPDU 后，原本锁着的 <strong>AP 备胎口自动弹开变 RP</strong>，业务经 SW3→SW2→SW1 自动恢复！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var storm = current === 0;
      var broken = current === 4;
      var blocked = current === 3;
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="STP生成树防环与断线自愈动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        /* 连线：SW1-SW2 */
        '<line x1="336" y1="106" x2="210" y2="188" stroke="' + (storm ? "#f43f5e" : "#10b981") + '" stroke-width="4" />' +
        /* 连线：SW1-SW3 */
        '<line x1="424" y1="106" x2="550" y2="188" stroke="' + (storm ? "#f43f5e" : broken ? "#475569" : "#10b981") + '" stroke-width="4" ' + (broken ? 'stroke-dasharray="7 6"' : "") + " />" +
        /* 连线：SW2-SW3 */
        '<line x1="252" y1="202" x2="508" y2="202" stroke="' + (storm ? "#f43f5e" : blocked ? "#f59e0b" : "#10b981") + '" stroke-width="4" ' + (blocked ? 'stroke-dasharray="7 5"' : "") + " />" +
        (broken ? '<text x="502" y="138" fill="#f43f5e" font-size="22" font-weight="900">✕</text>' : "") +
        (blocked ? '<rect x="444" y="188" width="54" height="26" rx="6" fill="#78350f" stroke="#f59e0b" stroke-width="1.8" /><text x="471" y="205" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="700">🔒 AP</text>' : "") +
        (current >= 2 ? '<text x="242" y="140" fill="#a7f3d0" font-size="11" font-weight="700">DP ↔ RP</text>' : "") +
        (current >= 2 && !broken ? '<text x="466" y="140" fill="#a7f3d0" font-size="11" font-weight="700">DP ↔ RP</text>' : "") +
        (current === 4 ? '<text x="380" y="192" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">AP 解锁 → 新 RP！绕行恢复 ✅</text>' : "") +
        /* SW1 根桥 */
        '<rect x="304" y="64" width="152" height="58" rx="11" fill="' + (current >= 1 ? "#064e3b" : "#1e293b") + '" stroke="' + (current >= 1 ? "#10b981" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="380" y="88" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">👑 SW1 核心</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#fde68a" font-size="10.5">' + (current >= 1 ? "优先级 0 · 根桥!" : "默认 32768") + "</text>" +
        /* SW2 */
        '<rect x="116" y="176" width="136" height="54" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="184" y="198" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">SW2 接入</text>' +
        '<text x="184" y="216" text-anchor="middle" fill="#93c5fd" font-size="10">优先级 32768 · MAC小</text>' +
        /* SW3 */
        '<rect x="508" y="176" width="136" height="54" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="576" y="198" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">SW3 接入</text>' +
        '<text x="576" y="216" text-anchor="middle" fill="#93c5fd" font-size="10">优先级 32768 · MAC大</text>' +
        (storm ? '<text x="380" y="166" text-anchor="middle" fill="#fda4af" font-size="13" font-weight="800">🌀 广播帧无限复制循环中！</text>' : "") +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabStp(containerEl, onDone) {
    var st = { rootCmd: "", blockPort: "", failover: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：把核心 SW1 设为主根桥（抢回优先级最低宝座，防 SW3 篡位）", done: st.rootCmd === "primary" },
        { text: "任务 2：SW1 当根桥后，指出 `SW2↔SW3` 底边上应被阻塞为 `AP` 的端口（SW2 MAC 更小）", done: st.blockPort === "sw3" },
        { text: "任务 3：模拟保洁刮断 `SW1↔SW3` 主线，确认 AP 端口会怎么动作", done: st.failover === "open" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>在核心 SW1 执行？</h4><select data-k="rootCmd"><option value="">请选择...</option><option value="default"' + (st.rootCmd === "default" ? " selected" : "") + '>保持默认优先级 32768</option><option value="primary"' + (st.rootCmd === "primary" ? " selected" : "") + '>stp root primary（设为 0）</option><option value="high"' + (st.rootCmd === "high" ? " selected" : "") + '>stp priority 61440</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>SW2↔SW3 谁的口阻塞成 AP？</h4><select data-k="blockPort"><option value="">请选择...</option><option value="sw1"' + (st.blockPort === "sw1" ? " selected" : "") + '>根桥 SW1 的端口</option><option value="sw2"' + (st.blockPort === "sw2" ? " selected" : "") + '>SW2（MAC 较小）底边口</option><option value="sw3"' + (st.blockPort === "sw3" ? " selected" : "") + '>SW3（MAC 较大）底边口</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>主线 SW1↔SW3 断开后 AP 会？</h4><select data-k="failover"><option value="">请选择...</option><option value="stay"' + (st.failover === "stay" ? " selected" : "") + '>永远锁死，全楼断网</option><option value="open"' + (st.failover === "open" ? " selected" : "") + '>感知丢 BPDU 后自动解锁变 RP</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 核心 SW1 的根桥被抢走了！快来帮它夺回并验证防环自愈！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>你已经会算根桥、找阻塞口、还能讲清断线自愈啦！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "rootCmd") {
              st.tone = sel.value === "primary" ? "ok" : "err";
              st.msg = sel.value === "primary" ? "✅ 对！stp root primary 把优先级改为 0，核心稳当根桥！" : "❌ STP 规则是数值越小越优先！改大或默认都会让老交换机篡位！";
            } else if (k === "blockPort") {
              st.tone = sel.value === "sw3" ? "ok" : "err";
              st.msg = sel.value === "sw3" ? "✅ 满分！根桥所有口都是 DP，底边比 BID 时 SW2 更小赢 DP，所以 SW3 落选变 AP！" : "❌ 记住：根桥口永不阻塞；两台非根交换机比 BID 时，数值更小的赢 DP，更大的被锁成 AP！";
            } else if (k === "failover") {
              st.tone = sel.value === "open" ? "ok" : "err";
              st.msg = sel.value === "open" ? "✅ 正确！AP 一直在默默听 BPDU 心跳，主线一断就自动解锁顶上！" : "❌ 备份口可不是摆设，它平时阻塞防环、主线断了就会自动接管！";
            }
            render();
          });
        })(sels[i]);
      }
    }
    render();
  }

  /* ========================================================================
   * 2-4：Eth-Trunk 链路聚合
   * ======================================================================== */
  function mountVizEthTrunk(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 备线吃灰", banner: "并排插 2 根千兆线，STP 锁死第 2 根只剩 1G 可用！", explain: "<strong>痛点：</strong>明明花钱买了双倍线缆和光模块，STP 却为了防环堵死一根，平时带宽永远卡在 1Gbps。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 逻辑捆绑", banner: "捆成 Eth-Trunk 1 → STP 当作 1 根 2Gbps 粗网线！", explain: "<strong>化零为整：</strong>把 <code>G0/0/1</code> 和 <code>G0/0/2</code> 加进 <code>Eth-Trunk 1</code> 后，STP 不再阻塞，两根线全部满血工作！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 逐流分担", banner: "不同电脑流量均匀分摊，同一条流固定走一线防乱序", explain: "<strong>哈希分担：</strong>PC-A 的下载流走 1 号线，PC-B 的视频流走 2 号线——总吞吐 2Gbps，同时保证单个连接包不乱序！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拔线不断", banner: "拔掉 1 号线 → 毫秒级全部切去 2 号线，业务无感！", explain: "<strong>高可靠：</strong>哪怕一根光纤被意外碰掉，<code>Eth-Trunk 1</code> 依然 Up，流量毫秒内自动汇入存活成员口。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. LACP监工", banner: "开启 mode lacp-static：互发报文防插错口与单通故障！", explain: "<strong>强烈推荐 LACP：</strong>比手工模式多一层质检员，自动核对两端身份、速率、双工，坏线立刻踢出保护业务。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var bundled = current >= 1;
      var line1Down = current === 3;
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Eth-Trunk链路聚合带宽叠加与冗余切换动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="48" y="86" width="144" height="96" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="120" y="128" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW1</text>' +
        '<text x="120" y="150" text-anchor="middle" fill="#93c5fd" font-size="10.8">' + (bundled ? "Eth-Trunk 1" : "独立物理口") + "</text>" +
        '<rect x="568" y="86" width="144" height="96" rx="12" fill="#0f172a" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="640" y="128" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW2</text>' +
        '<text x="640" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10.8">' + (bundled ? "Eth-Trunk 1" : "独立物理口") + "</text>" +
        (bundled ? '<rect x="218" y="86" width="324" height="96" rx="16" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-dasharray="6 4" stroke-width="1.8" />' : "") +
        '<line x1="192" y1="114" x2="568" y2="114" stroke="' + (line1Down ? "#475569" : "#38bdf8") + '" stroke-width="5" ' + (line1Down ? 'stroke-dasharray="7 6"' : "") + " />" +
        '<line x1="192" y1="154" x2="568" y2="154" stroke="' + (!bundled ? "#f59e0b" : "#10b981") + '" stroke-width="5" ' + (!bundled ? 'stroke-dasharray="7 5"' : "") + " />" +
        '<text x="380" y="106" text-anchor="middle" fill="' + (line1Down ? "#fda4af" : "#bae6fd") + '" font-size="11" font-weight="700">' + (line1Down ? "✕ G0/0/1 断开" : "G0/0/1 (1G) · " + (current === 2 ? "PC-A 流 →" : "Forwarding")) + "</text>" +
        '<text x="380" y="172" text-anchor="middle" fill="' + (!bundled ? "#fcd34d" : "#a7f3d0") + '" font-size="11" font-weight="700">' + (!bundled ? "🔒 G0/0/2 被 STP 阻塞吃灰" : line1Down ? "G0/0/2 (1G) 全量接管不断网 ✅" : "G0/0/2 (1G) · " + (current === 2 ? "PC-B 流 →" : "Forwarding")) + "</text>" +
        '<rect x="150" y="200" width="460" height="32" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="220" text-anchor="middle" fill="#fde68a" font-size="11.8" font-weight="700">' + (current === 4 ? "LACPDU 心跳核对中：速率/双工/模式全部一致 ✅" : bundled ? (line1Down ? "当前有效带宽：1Gbps（业务零中断！）" : "当前有效带宽：2Gbps（STP 当作 1 根无环线）") : "当前有效带宽：仅 1Gbps（另一根被锁）") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabEthTrunk(containerEl, onDone) {
    var st = { mode: "", speed: "", vlanWhere: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：为 `Eth-Trunk 1` 选择能防插错口与单向故障的推荐模式", done: st.mode === "lacp" },
        { text: "任务 2：核对成员口 `G0/0/1` 和 `G0/0/2` 物理速率条件", done: st.speed === "same" },
        { text: "任务 3：选择放行 `VLAN 10 20` 的规范配置位置", done: st.vlanWhere === "trunk-if" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>Eth-Trunk 1 工作模式</h4><select data-k="mode"><option value="">请选择...</option><option value="manual"' + (st.mode === "manual" ? " selected" : "") + '>手工模式（无协议检测）</option><option value="lacp"' + (st.mode === "lacp" ? " selected" : "") + '>mode lacp-static（LACP 静态）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>成员口物理速率搭配</h4><select data-k="speed"><option value="">请选择...</option><option value="mix"' + (st.speed === "mix" ? " selected" : "") + '>一根 1G + 一根 100M 混捆</option><option value="same"' + (st.speed === "same" ? " selected" : "") + '>两根都是 1G 全双工一致</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>VLAN 10 20 Trunk 应配在哪？</h4><select data-k="vlanWhere"><option value="">请选择...</option><option value="phys"' + (st.vlanWhere === "phys" ? " selected" : "") + '>分别配在 G0/0/1 和 G0/0/2 上</option><option value="trunk-if"' + (st.vlanWhere === "trunk-if" ? " selected" : "") + '>统一配在 interface Eth-Trunk 1 下</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 把两根千兆线安全捆成 2Gbps Eth-Trunk 宽车道吧！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>HCIA 第 2 章以太交换全部 4 节微课圆满毕业！</div>' : "") +
        "</div></div>";
      var sels = containerEl.querySelectorAll("select[data-k]");
      var i;
      for (i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "mode") {
              st.tone = sel.value === "lacp" ? "ok" : "err";
              st.msg = sel.value === "lacp" ? "✅ 推荐！LACP 静态模式能自动剔除插错口与单向故障链路！" : "❌ 手工模式没监工发报文，插错口会静默丢一半包哦！";
            } else if (k === "speed") {
              st.tone = sel.value === "same" ? "ok" : "err";
              st.msg = sel.value === "same" ? "✅ 正确！速率与双工一致才能顺利加入同一个聚合群！" : "❌ 不同速率（1G 混 100M）违反成员口一致铁律，无法正常聚合！";
            } else if (k === "vlanWhere") {
              st.tone = sel.value === "trunk-if" ? "ok" : "err";
              st.msg = sel.value === "trunk-if" ? "✅ 满分！业务 VLAN/Trunk 统一配在 Eth-Trunk 逻辑口，自动同步给成员口！" : "❌ 物理口加入后不能各自单独配 VLAN，必须统一在 Eth-Trunk 1 下配置！";
            }
            render();
          });
        })(sels[i]);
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
