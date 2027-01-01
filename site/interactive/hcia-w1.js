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
   * 2-2：802.1Q 标签、PVID 与 Trunk 干道（6 步动画帧旅程 + 可操作排错沙盘）
   * ======================================================================== */
  function buildPacketChip(x, y, text, bg, stroke, textColor) {
    var w = Math.max(58, text.length * 9 + 18);
    var x0 = -Math.round(w / 2);
    return (
      '<rect x="' + x0 + '" y="-12" width="' + w + '" height="24" rx="12" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.8" />' +
      '<text x="0" y="4" text-anchor="middle" fill="' + (textColor || "#f8fafc") + '" font-size="10.5" font-weight="700">' + escapeHtml(text) + "</text>"
    );
  }

  function buildAnimatedPacket(pathD, dur, begin, text, bg, stroke, textColor) {
    return (
      '<g>' +
      buildPacketChip(0, 0, text, bg, stroke, textColor) +
      '<animateMotion path="' + pathD + '" dur="' + dur + '" begin="' + (begin || "0s") + '" repeatCount="indefinite" fill="freeze" />' +
      "</g>"
    );
  }

  function mountVizTrunk8021q(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 6 步",
        shortLabel: "1. 跨楼层痛点",
        banner: "30 个部门难道拉 30 根跨楼层网线？→ 合并成 1 根共用 Trunk 干道！",
        explain: "<strong>干道动机：</strong>1 楼 SW1 和 2 楼 SW2 都有财务和研发。每部门单独拉一根线会让机房爆满！我们用 <strong>1 根共用 Trunk 干道线</strong>，配合 802.1Q 标签让所有部门同走一条高速路。"
      },
      {
        badge: "第 2 步 / 共 6 步",
        shortLabel: "2. 进Access口贴标",
        banner: "PC1 发裸帧 → 进 SW1 G0/0/1 (PVID=10) 自动贴上 4 字节 802.1Q 标签！",
        explain: "<strong>贴标瞬间：</strong>普通电脑发的帧<strong>没有标签</strong>。钻进 Access 口 <code>G0/0/1</code> 后，交换机按本口 <code>PVID=10</code> 插入 4 字节卡片：<code>TPID=0x8100</code> + 12 位 <code>VID=10</code>（范围 <code>1~4094</code>）。"
      },
      {
        badge: "第 3 步 / 共 6 步",
        shortLabel: "3. 漏放行被拦杀",
        banner: "新手头号坑：Trunk 默认只放行 VLAN 1！TAG=10 撞墙丢弃！",
        explain: "<strong>为什么配了 Trunk 还是不通？</strong>只敲 <code>port link-type trunk</code> 时，放行清单里只有默认 <code>VLAN 1</code>。<code>TAG=10</code> 的帧飞到 <code>G0/0/24</code> 出口会被无情拦下丢弃！"
      },
      {
        badge: "第 4 步 / 共 6 步",
        shortLabel: "4. 放行带标透传",
        banner: "allow-pass 放行 10 和 20 → 蓝 TAG=10 与紫 TAG=20 双部门同时过干道！",
        explain: "<strong>正常透传：</strong>两端敲上 <code>port trunk allow-pass vlan 10 20</code> 后，因 <code>10≠PVID(1)</code>、<code>20≠PVID(1)</code>，两个部门都<strong>保留彩色标签</strong>挤在同一根网线里高速直达 2 楼！"
      },
      {
        badge: "第 5 步 / 共 6 步",
        shortLabel: "5. 2楼分流撕标",
        banner: "SW2 扫标签分流到 G0/0/1 → 出 Access 口撕掉标签递给 PC2！",
        explain: "<strong>精准投递：</strong>SW2 看到 <code>TAG=10</code> 只转给财务口 <code>G0/0/1</code>，研发 PC4 完全安静。出门前撕掉 802.1Q 标签，还原成普通裸帧交给 PC2 网卡。"
      },
      {
        badge: "第 6 步 / 共 6 步",
        shortLabel: "6. PVID不一致串台",
        banner: "⚠️ SW1 PVID=10 而 SW2 PVID=1 → 出门撕标、对端误贴成 VLAN 1 串台！",
        explain: "<strong>隐蔽铁律：</strong>若帧的 <code>VID == 本口 PVID</code>，Trunk 口出门会<strong>撕掉标签裸发</strong>！SW2 收到裸帧后按自己的 <code>PVID=1</code> 贴错成 VLAN 1，财务数据直接掉进错误部门黑洞！"
      }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXraySvg(stepIdx) {
      var tagSlot = "";
      var noteText = "";
      var noteColor = "#bae6fd";
      if (stepIdx === 0) {
        tagSlot =
          '<rect x="268" y="236" width="204" height="44" rx="6" fill="#0f172a" stroke="#475569" stroke-dasharray="5 4" />' +
          '<text x="370" y="255" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="700">无 802.1Q 标签（普通裸帧）</text>' +
          '<text x="370" y="271" text-anchor="middle" fill="#64748b" font-size="10">跨楼层混在一起分不清是谁的部门</text>';
        noteText = "痛点：普通以太网帧没有「部门编号」，多部门共用一根线必须插入 4 字节 802.1Q 标签！";
      } else if (stepIdx === 1) {
        tagSlot =
          '<g class="pkt-tag-pop">' +
          '<rect x="256" y="229" width="228" height="54" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.4" />' +
          '<rect x="264" y="237" width="102" height="38" rx="5" fill="#0284c7" />' +
          '<text x="315" y="253" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">TPID (2B)</text>' +
          '<text x="315" y="268" text-anchor="middle" fill="#e0f2fe" font-size="10">0x8100</text>' +
          '<rect x="374" y="237" width="102" height="38" rx="5" fill="#059669" />' +
          '<text x="425" y="253" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">VID (12位)</text>' +
          '<text x="425" y="268" text-anchor="middle" fill="#d1fae5" font-size="10">10（范围 1~4094）</text>' +
          "</g>";
        noteText = "✨ 帧进入 G0/0/1 时已插入 4 字节 Tag：2^12 = 4096，去掉保留的 0 和 4095 → 可用 VLAN 1 ~ 4094！";
        noteColor = "#fde68a";
      } else if (stepIdx === 2) {
        tagSlot =
          '<g class="pkt-drop-shake">' +
          '<rect x="256" y="231" width="228" height="50" rx="8" fill="#4c0519" stroke="#f43f5e" stroke-width="2.4" />' +
          '<text x="370" y="253" text-anchor="middle" fill="#fecdd3" font-size="11.5" font-weight="800">🚫 VID=10 ∉ allow-pass {1}</text>' +
          '<text x="370" y="270" text-anchor="middle" fill="#fda4af" font-size="10.2">Trunk 出口直接拒收并丢弃该帧!</text>' +
          "</g>";
        noteText = "排障第一反应：检查两端 G0/0/24 是否敲了 port trunk allow-pass vlan 10 20！";
        noteColor = "#fda4af";
      } else if (stepIdx === 3) {
        tagSlot =
          '<g class="pkt-tag-pop">' +
          '<rect x="256" y="231" width="110" height="50" rx="7" fill="#0369a1" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="311" y="252" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">TAG = 10</text>' +
          '<text x="311" y="269" text-anchor="middle" fill="#bae6fd" font-size="9.8">≠ PVID(1) 留标</text>' +
          '<rect x="374" y="231" width="110" height="50" rx="7" fill="#5b21b6" stroke="#a78bfa" stroke-width="2" />' +
          '<text x="429" y="252" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">TAG = 20</text>' +
          '<text x="429" y="269" text-anchor="middle" fill="#ddd6fe" font-size="9.8">≠ PVID(1) 留标</text>' +
          "</g>";
        noteText = "✅ 双部门并跑口诀：在 allow-pass 清单里 + VID ≠ 本口 PVID → 戴着彩色胸牌原样过干道！";
        noteColor = "#a7f3d0";
      } else if (stepIdx === 4) {
        tagSlot =
          '<rect x="268" y="236" width="204" height="44" rx="6" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="370" y="255" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">✂️ 撕掉 TAG=10 → 还原裸帧</text>' +
          '<text x="370" y="271" text-anchor="middle" fill="#6ee7b7" font-size="10">普通电脑网卡看不懂 802.1Q 标签</text>';
        noteText = "SW2 G0/0/1 (Access · PVID=10) 出门撕标，PC2 收到干净的标准以太网帧，PC4 丝毫不受干扰！";
        noteColor = "#6ee7b7";
      } else {
        tagSlot =
          '<g class="pkt-drop-shake">' +
          '<rect x="256" y="231" width="228" height="50" rx="8" fill="#451a03" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="370" y="252" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="800">✂️ VID=10=PVID 撕标 → 对端贴 VID=1</text>' +
          '<text x="370" y="269" text-anchor="middle" fill="#fcd34d" font-size="10">SW1 与 SW2 PVID 不一致 → 串台断网!</text>' +
          "</g>";
        noteText = "⚠️ 工程铁律：互联 Trunk 干道两端的 PVID 必须配成完全一致，否则必出隐蔽串台！";
        noteColor = "#fcd34d";
      }

      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 以太网帧 X 光透视（当前阶段帧长啥样）</text>' +
        '<rect x="28" y="240" width="106" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="81" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">目的 MAC (6B)</text>' +
        '<rect x="140" y="240" width="106" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="193" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">源 MAC (6B)</text>' +
        tagSlot +
        '<rect x="494" y="240" width="134" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="561" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">类型 + 数据本体</text>' +
        '<rect x="634" y="240" width="96" height="36" rx="5" fill="#1e293b" stroke="#64748b" />' +
        '<text x="682" y="262" text-anchor="middle" fill="#e2e8f0" font-size="10.5">FCS 校验 (4B)</text>' +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11.2" font-weight="700">' + escapeHtml(noteText) + "</text>"
      );
    }

    function buildSvg() {
      var s = steps[current];
      var sw1Badge = current === 2 ? "allow: 仅 1" : current === 5 ? "PVID=10 ⚠️" : "PVID=1";
      var sw2Badge = current === 2 ? "allow: 仅 1" : current === 5 ? "PVID=1 ⚠️" : "PVID=1";
      var trunkColor = current === 2 ? "#f43f5e" : current === 3 || current === 4 ? "#10b981" : current === 5 ? "#f59e0b" : "#38bdf8";
      var trunkClass = (current === 3 || current === 4 || current === 5) ? "pkt-link-march" : "";

      var middleLines = "";
      var animLayer = "";
      var overlayLayer = "";

      if (current === 0) {
        middleLines =
          '<line x1="296" y1="98" x2="464" y2="98" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4" />' +
          '<line x1="296" y1="127" x2="464" y2="127" stroke="#a78bfa" stroke-width="3" stroke-dasharray="6 4" />' +
          '<line x1="296" y1="156" x2="464" y2="156" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4" />' +
          '<rect x="322" y="79" width="116" height="19" rx="9" fill="#0c4a6e" stroke="#38bdf8" /><text x="380" y="92" text-anchor="middle" fill="#e0f2fe" font-size="9.5" font-weight="700">财务专线 (VLAN 10)</text>' +
          '<rect x="322" y="108" width="116" height="19" rx="9" fill="#2e1065" stroke="#a78bfa" /><text x="380" y="121" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">研发专线 (VLAN 20)</text>' +
          '<rect x="322" y="137" width="116" height="19" rx="9" fill="#451a03" stroke="#f59e0b" /><text x="380" y="150" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="700">行政/访客… 30根线!</text>' +
          '<rect x="314" y="170" width="132" height="24" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="1.5" />' +
          '<text x="380" y="186" text-anchor="middle" fill="#fecdd3" font-size="10.2" font-weight="700">😫 布线爆炸 → 改用Trunk</text>';
      } else {
        middleLines =
          '<line x1="296" y1="127" x2="464" y2="127" stroke="' + trunkColor + '" stroke-width="6" stroke-linecap="round" class="' + trunkClass + '" />';
      }

      if (current === 1) {
        animLayer =
          buildAnimatedPacket("M 86 94 L 185 94", "2.2s", "0s", "裸帧 (无标)", "#334155", "#cbd5e1", "#f8fafc") +
          buildAnimatedPacket("M 185 94 L 284 127", "2.2s", "1.1s", "TAG=10", "#0284c7", "#38bdf8", "#fff");
        overlayLayer =
          '<g class="pkt-tag-pop"><rect x="148" y="54" width="90" height="20" rx="10" fill="#0284c7" stroke="#bae6fd" /><text x="193" y="67" text-anchor="middle" fill="#fff" font-size="9.6" font-weight="700">① 进门贴标 10</text></g>';
      } else if (current === 2) {
        animLayer =
          buildAnimatedPacket("M 182 127 L 288 127 L 288 176", "2.2s", "0s", "TAG=10 ✕", "#be123c", "#fb7185", "#fff");
        overlayLayer =
          '<g class="pkt-node-pulse"><rect x="284" y="90" width="24" height="74" rx="6" fill="#4c0519" stroke="#f43f5e" stroke-width="2.4" />' +
          '<text x="296" y="132" text-anchor="middle" fill="#fecdd3" font-size="14" font-weight="900">✕</text></g>' +
          '<rect x="316" y="98" width="136" height="24" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="1.5" />' +
          '<text x="384" y="114" text-anchor="middle" fill="#fecdd3" font-size="10.2" font-weight="700">🚫 漏放行 VLAN 10!</text>' +
          '<text x="380" y="152" text-anchor="middle" fill="#fda4af" font-size="10">默认 allow-pass 只有 VLAN 1</text>';
      } else if (current === 3) {
        animLayer =
          buildAnimatedPacket("M 86 94 L 188 116 L 570 116 L 672 94", "3.4s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 86 158 L 188 140 L 570 140 L 672 158", "3.4s", "0.9s", "TAG=20", "#6d28d9", "#a78bfa", "#fff");
        overlayLayer =
          '<rect x="316" y="88" width="128" height="22" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />' +
          '<text x="380" y="103" text-anchor="middle" fill="#d1fae5" font-size="10" font-weight="700">✅ 共用 1 根干道双通</text>';
      } else if (current === 4) {
        animLayer =
          buildAnimatedPacket("M 410 127 L 548 127 L 598 94", "2.2s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 598 94 L 674 94", "2.2s", "1.1s", "裸帧 → PC2", "#059669", "#6ee7b7", "#fff");
        overlayLayer =
          '<rect x="518" y="54" width="108" height="20" rx="10" fill="#059669" stroke="#a7f3d0" />' +
          '<text x="572" y="67" text-anchor="middle" fill="#fff" font-size="9.6" font-weight="700">✂️ 出 G0/0/1 撕标</text>' +
          '<rect x="634" y="185" width="102" height="18" rx="9" fill="#1e293b" stroke="#475569" />' +
          '<text x="685" y="198" text-anchor="middle" fill="#94a3b8" font-size="9.4">研发 PC4 毫无干扰</text>';
      } else if (current === 5) {
        animLayer =
          buildAnimatedPacket("M 185 127 L 296 127", "1.8s", "0s", "TAG=10", "#0284c7", "#38bdf8", "#fff") +
          buildAnimatedPacket("M 296 127 L 464 127 L 531 182", "3.0s", "0.7s", "裸帧→贴1!", "#b45309", "#fbbf24", "#fff");
        overlayLayer =
          '<rect x="314" y="96" width="132" height="22" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="1.5" />' +
          '<text x="380" y="111" text-anchor="middle" fill="#fde68a" font-size="9.9" font-weight="700">✂️ 10=PVID 撕标裸发!</text>' +
          '<rect x="470" y="165" width="122" height="36" rx="9" fill="#451a03" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="531" y="181" text-anchor="middle" fill="#fecdd3" font-size="10" font-weight="800">🕳️ VLAN 1 串台黑洞</text>' +
          '<text x="531" y="195" text-anchor="middle" fill="#fde68a" font-size="9.1">PC2 永远收不到!</text>';
      }

      return (
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="802.1Q标签与Trunk干道动态帧旅程图解">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.8" font-weight="700">' + escapeHtml(s.banner) + "</text>" +

        /* 楼层背景框 */
        '<rect x="16" y="48" width="292" height="162" rx="11" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="28" y="64" fill="#93c5fd" font-size="10.5" font-weight="700">🏢 1 楼办公区</text>' +
        '<rect x="452" y="48" width="292" height="162" rx="11" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="464" y="64" fill="#6ee7b7" font-size="10.5" font-weight="700">🏢 2 楼办公区</text>' +

        /* 接入连线 */
        '<line x1="122" y1="94" x2="162" y2="94" stroke="' + (current === 1 || current === 3 ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<line x1="122" y1="158" x2="162" y2="158" stroke="' + (current === 3 ? "#a78bfa" : "#475569") + '" stroke-width="3" />' +
        '<line x1="598" y1="94" x2="638" y2="94" stroke="' + (current === 3 || current === 4 ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<line x1="598" y1="158" x2="638" y2="158" stroke="' + (current === 3 ? "#a78bfa" : "#475569") + '" stroke-width="3" />' +
        middleLines +

        /* 1楼 PC */
        '<rect x="28" y="72" width="94" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="75" y="91" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC1 财务</text>' +
        '<text x="75" y="107" text-anchor="middle" fill="#bae6fd" font-size="9.8">VLAN 10</text>' +
        '<rect x="28" y="136" width="94" height="44" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="75" y="155" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC3 研发</text>' +
        '<text x="75" y="171" text-anchor="middle" fill="#ddd6fe" font-size="9.8">VLAN 20</text>' +

        /* 2楼 PC */
        '<rect x="638" y="72" width="94" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="685" y="91" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">💻 PC2 财务</text>' +
        '<text x="685" y="107" text-anchor="middle" fill="#bae6fd" font-size="9.8">VLAN 10</text>' +
        '<rect x="638" y="136" width="94" height="44" rx="8" fill="#2e1065" stroke="' + (current === 4 ? "#475569" : "#a78bfa") + '" stroke-width="1.8" />' +
        '<text x="685" y="155" text-anchor="middle" fill="' + (current === 4 ? "#94a3b8" : "#fff") + '" font-size="11" font-weight="700">💻 PC4 研发</text>' +
        '<text x="685" y="171" text-anchor="middle" fill="#ddd6fe" font-size="9.8">VLAN 20</text>' +

        /* SW1 */
        '<rect x="162" y="72" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (current === 5 ? "#f59e0b" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="229" y="98" text-anchor="middle" fill="#f8fafc" font-size="12.8" font-weight="700">🔀 SW1 (1楼)</text>' +
        '<text x="229" y="117" text-anchor="middle" fill="#93c5fd" font-size="9.6">G0/0/1: Acc(10)</text>' +
        '<text x="229" y="132" text-anchor="middle" fill="#c4b5fd" font-size="9.6">G0/0/2: Acc(20)</text>' +
        '<rect x="176" y="143" width="106" height="24" rx="6" fill="' + (current === 2 ? "#4c0519" : current === 5 ? "#451a03" : "#1e293b") + '" stroke="' + (current === 2 ? "#f43f5e" : current === 5 ? "#f59e0b" : "#38bdf8") + '" />' +
        '<text x="229" y="159" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">G0/0/24 · ' + escapeHtml(sw1Badge) + "</text>" +

        /* SW2 */
        '<rect x="464" y="72" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (current === 5 ? "#f59e0b" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="531" y="98" text-anchor="middle" fill="#f8fafc" font-size="12.8" font-weight="700">🔀 SW2 (2楼)</text>' +
        '<text x="531" y="117" text-anchor="middle" fill="#93c5fd" font-size="9.6">G0/0/1: Acc(10)</text>' +
        '<text x="531" y="132" text-anchor="middle" fill="#c4b5fd" font-size="9.6">G0/0/2: Acc(20)</text>' +
        '<rect x="478" y="143" width="106" height="24" rx="6" fill="' + (current === 2 ? "#4c0519" : current === 5 ? "#451a03" : "#1e293b") + '" stroke="' + (current === 2 ? "#f43f5e" : current === 5 ? "#f59e0b" : "#10b981") + '" />' +
        '<text x="531" y="159" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">G0/0/24 · ' + escapeHtml(sw2Badge) + "</text>" +

        overlayLayer +
        animLayer +
        buildXraySvg(current) +
        "</svg>"
      );
    }

    function render() {
      var s = steps[current];
      var btns = "";
      var i;
      for (i = 0; i < steps.length; i++) {
        btns += '<button type="button" class="btn-dark' + (i === current ? " active" : "") + '" data-step="' + i + '">' + escapeHtml(steps[i].shortLabel) + "</button>";
      }
      containerEl.innerHTML =
        '<div class="viz-box"><div class="viz-stage">' + buildSvg() + "</div>" +
        '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
        '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
        '<button type="button" class="btn-dark" data-act="replay">↻ 重播本步动画</button>' +
        '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
        '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
        "</div></div></div></div>";
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            replayKey += 1;
            render();
          });
        })(stepBtns[i]);
      }
      var replay = containerEl.querySelector('[data-act="replay"]');
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (replay) replay.addEventListener("click", function () { replayKey += 1; render(); });
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current -= 1; replayKey += 1; render(); } });
      if (next) next.addEventListener("click", function () { if (current < steps.length - 1) { current += 1; replayKey += 1; render(); } });
    }
    render();
  }

  function mountLabTrunk8021q(containerEl, onDone) {
    function createInitialSwState() {
      return {
        sw1: { mode: "access", allow10: false, allow20: false, pvid: 1 },
        sw2: { mode: "trunk", allow10: true, allow20: false, pvid: 10 }
      };
    }

    var init = createInitialSwState();
    var st = {
      sw1: init.sw1,
      sw2: init.sw2,
      selectedSw: "sw1",
      lastSim: null,
      passedVlan10: false,
      passedVlan20: false,
      runId: 0,
      reported: false
    };

    function allowListText(sw) {
      if (sw.mode !== "trunk") return "仅 VLAN " + sw.pvid;
      var arr = ["1"];
      if (sw.allow10) arr.push("10");
      if (sw.allow20) arr.push("20");
      return arr.join(",");
    }

    function buildMiniCli(name, sw) {
      var lines = [
        "[" + name + "] interface GigabitEthernet 0/0/24",
        "[" + name + "-G0/0/24] port link-type " + sw.mode
      ];
      if (sw.mode === "trunk") {
        var vlans = [];
        if (sw.allow10) vlans.push("10");
        if (sw.allow20) vlans.push("20");
        lines.push(
          vlans.length
            ? "[" + name + "-G0/0/24] port trunk allow-pass vlan " + vlans.join(" ")
            : "# ⚠️ 未额外放行（默认仅 vlan 1）"
        );
        lines.push("[" + name + "-G0/0/24] port trunk pvid vlan " + sw.pvid);
      } else {
        lines.push("[" + name + "-G0/0/24] port default vlan " + sw.pvid);
      }
      return lines.join("\n");
    }

    function simulateTrunkPacket(vlan) {
      var sw1 = st.sw1;
      var sw2 = st.sw2;
      var srcPc = vlan === 10 ? "PC1(财务)" : "PC3(研发)";
      var dstPc = vlan === 10 ? "PC2(财务)" : "PC4(研发)";
      var tagCls = vlan === 10 ? "tag10" : "tag20";
      var hops = [
        { label: srcPc + " 发裸帧", cls: "" },
        { label: "SW1 进门贴 TAG=" + vlan, cls: tagCls }
      ];

      st.runId += 1;

      if (sw1.mode !== "trunk") {
        hops.push({ label: "SW1 G0/0/24 拦下(Access)", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw1", pathType: "drop-sw1", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 1 楼 SW1 G0/0/24：</strong>当前端口是 <code>access</code> 口（只属于 VLAN " + sw1.pvid + "），不能同时承载多个部门！请先把它改成 <strong>Trunk</strong> 模式。"
        };
      }

      var sw1Allowed = vlan === 10 ? sw1.allow10 : sw1.allow20;
      if (!sw1Allowed) {
        hops.push({ label: "SW1 漏放行 VLAN " + vlan + " → 丢弃", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw1", pathType: "drop-sw1", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 1 楼 SW1 G0/0/24：</strong>Trunk 口默认只放 VLAN 1，你还没把 <strong>VLAN " + vlan + "</strong> 加进放行清单（<code>allow-pass</code>），帧在 1 楼出口被直接丢弃！"
        };
      }

      var leftUntagged = sw1.pvid === vlan;
      if (leftUntagged) {
        hops.push({ label: "SW1 出门撕标(=" + sw1.pvid + ")", cls: "warn" });
      } else {
        hops.push({ label: "SW1 带 TAG=" + vlan + " 过干道", cls: tagCls });
      }

      if (sw2.mode !== "trunk") {
        hops.push({ label: "SW2 G0/0/24 拒收(Access)", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw2", pathType: "drop-sw2", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 2 楼 SW2 G0/0/24：</strong>对端是 <code>access</code> 口，无法处理跨楼层多 VLAN 干道帧！请把 SW2 也改成 <strong>Trunk</strong> 模式。"
        };
      }

      var sw2Allowed = vlan === 10 ? sw2.allow10 : sw2.allow20;
      if (leftUntagged && sw2.pvid !== vlan) {
        hops.push({ label: "SW2 收到裸帧误贴 TAG=" + sw2.pvid + " (串台!)", cls: "warn" });
        return {
          vlan: vlan, ok: false, failAt: "mistag", pathType: "mistag-sw2", tone: "warn", runId: st.runId,
          hops: hops,
          reason: "⚠️ <strong>发生 PVID 不一致串台！</strong>SW1 因 <code>VID " + vlan + " = PVID " + sw1.pvid + "</code> 把标签撕掉发了裸帧；SW2 收到裸帧后按自己 <code>PVID=" + sw2.pvid + "</code> 贴错成 <strong>VLAN " + sw2.pvid + "</strong>，数据包掉进错误部门黑洞！快把两端 PVID 改成一致（推荐都是 <code>1</code>）。"
        };
      }

      if (!sw2Allowed) {
        hops.push({ label: "SW2 漏放行 VLAN " + vlan + " → 丢弃", cls: "err" });
        return {
          vlan: vlan, ok: false, failAt: "sw2", pathType: "drop-sw2", tone: "err", runId: st.runId,
          hops: hops,
          reason: "❌ <strong>卡在 2 楼 SW2 G0/0/24：</strong>帧已经穿过干道到了 2 楼门口，但 SW2 的 Trunk 清单漏放行 <strong>VLAN " + vlan + "</strong>，被拒收丢弃！"
        };
      }

      hops.push({ label: "SW2 撕标交 " + dstPc, cls: "ok" });
      if (vlan === 10) st.passedVlan10 = true;
      if (vlan === 20) st.passedVlan20 = true;

      return {
        vlan: vlan, ok: true, failAt: "", pathType: vlan === 10 ? "ok-10" : "ok-20", tone: "ok", runId: st.runId,
        hops: hops,
        reason: "🎉 <strong>跨楼层互通成功（0% 丢包）！</strong>" + srcPc + " 的数据帧经过 <code>SW1 → Trunk G0/0/24 → SW2</code> 准确送达 " + dstPc + "！" + (sw1.pvid !== sw2.pvid ? "（提醒：当前两端 PVID 仍不一致，记得顺手统一哦！）" : "")
      };
    }

    function buildLabSvg() {
      var sw1 = st.sw1;
      var sw2 = st.sw2;
      var sim = st.lastSim;
      var pvidMismatch = sw1.pvid !== sw2.pvid;
      var bothTrunk = sw1.mode === "trunk" && sw2.mode === "trunk";
      var trunkColor = !bothTrunk ? "#f43f5e" : pvidMismatch ? "#f59e0b" : "#10b981";
      var banner = "💡 先检查 SW1 与 SW2 的配置差异，再点下方「测财务 / 测研发」发射真实数据包！";
      var bannerBg = "#1e3a8a";
      if (sim) {
        if (sim.ok) {
          bannerBg = "#064e3b";
          banner = "✅ VLAN " + sim.vlan + " 跨楼层往返畅通！帧已安全送达 2 楼 " + (sim.vlan === 10 ? "PC2 财务" : "PC4 研发") + "。";
        } else if (sim.pathType === "mistag-sw2") {
          bannerBg = "#78350f";
          banner = "⚠️ 串台事故！SW1 撕标裸发 → SW2 误贴成 VLAN " + sw2.pvid + " → 掉进黑洞！";
        } else if (sim.pathType === "drop-sw1") {
          bannerBg = "#4c0519";
          banner = "❌ VLAN " + sim.vlan + " 帧被拦在 1 楼 SW1 G0/0/24！检查模式与 allow-pass。";
        } else if (sim.pathType === "drop-sw2") {
          bannerBg = "#4c0519";
          banner = "❌ VLAN " + sim.vlan + " 帧被拦在 2 楼 SW2 G0/0/24！检查对端模式与 allow-pass。";
        }
      }

      var anim = "";
      var overlay = "";
      if (sim) {
        var colorBg = sim.vlan === 10 ? "#0284c7" : "#6d28d9";
        var colorStroke = sim.vlan === 10 ? "#38bdf8" : "#a78bfa";
        var startY = sim.vlan === 10 ? 92 : 164;
        if (sim.pathType === "drop-sw1") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 288 128 L 288 184", "2.1s", "0s", "TAG=" + sim.vlan + " ✕", "#be123c", "#fb7185", "#fff");
          overlay = '<g class="pkt-node-pulse"><rect x="284" y="92" width="22" height="72" rx="5" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2" /><text x="295" y="133" text-anchor="middle" fill="#fecdd3" font-size="13" font-weight="900">✕</text></g>';
        } else if (sim.pathType === "drop-sw2") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 460 128 L 460 184", "2.4s", "0s", "TAG=" + sim.vlan + " ✕", "#be123c", "#fb7185", "#fff");
          overlay = '<g class="pkt-node-pulse"><rect x="454" y="92" width="22" height="72" rx="5" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2" /><text x="465" y="133" text-anchor="middle" fill="#fecdd3" font-size="13" font-weight="900">✕</text></g>';
        } else if (sim.pathType === "mistag-sw2") {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 296 128 L 464 128 L 531 214", "2.9s", "0s", "裸帧→贴" + sw2.pvid + "!", "#b45309", "#fbbf24", "#fff");
          overlay =
            '<rect x="316" y="98" width="128" height="21" rx="10" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="112" text-anchor="middle" fill="#fde68a" font-size="9.6" font-weight="700">✂️ 撕标裸发</text>' +
            '<rect x="466" y="196" width="130" height="36" rx="8" fill="#451a03" stroke="#f43f5e" stroke-width="2" />' +
            '<text x="531" y="212" text-anchor="middle" fill="#fecdd3" font-size="9.8" font-weight="800">🕳️ VLAN ' + sw2.pvid + ' 串台黑洞</text>' +
            '<text x="531" y="225" text-anchor="middle" fill="#fde68a" font-size="8.9">误贴标签导致断网!</text>';
        } else {
          anim = buildAnimatedPacket("M 86 " + startY + " L 180 " + startY + " L 296 128 L 464 128 L 580 " + startY + " L 674 " + startY, "2.8s", "0s", "TAG=" + sim.vlan + " ✓", colorBg, colorStroke, "#fff");
          overlay =
            '<rect x="320" y="96" width="120" height="22" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />' +
            '<text x="380" y="111" text-anchor="middle" fill="#d1fae5" font-size="9.9" font-weight="700">✅ 0% 丢包透传</text>';
        }
      }

      return (
        '<svg class="viz-svg" data-sim-run="' + st.runId + '" viewBox="0 0 760 250" role="img" aria-label="Trunk跨楼层可交互排错沙盘拓扑">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="' + bannerBg + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.6" font-weight="700">' + escapeHtml(banner) + "</text>" +

        /* 楼层框 */
        '<rect x="16" y="48" width="292" height="190" rx="11" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="28" y="64" fill="#93c5fd" font-size="10.4" font-weight="700">1 楼 SW1 接入区</text>' +
        '<rect x="452" y="48" width="292" height="190" rx="11" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="464" y="64" fill="#6ee7b7" font-size="10.4" font-weight="700">2 楼 SW2 接入区</text>' +

        /* 连线 */
        '<line x1="122" y1="92" x2="162" y2="92" stroke="#38bdf8" stroke-width="3" />' +
        '<line x1="122" y1="164" x2="162" y2="164" stroke="#a78bfa" stroke-width="3" />' +
        '<line x1="598" y1="92" x2="638" y2="92" stroke="#38bdf8" stroke-width="3" />' +
        '<line x1="598" y1="164" x2="638" y2="164" stroke="#a78bfa" stroke-width="3" />' +
        '<line x1="296" y1="128" x2="464" y2="128" stroke="' + trunkColor + '" stroke-width="6" stroke-linecap="round" class="' + (bothTrunk ? "pkt-link-march" : "") + '" />' +
        '<rect x="318" y="138" width="124" height="20" rx="9" fill="#020617" stroke="' + trunkColor + '" stroke-width="1.2" />' +
        '<text x="380" y="151" text-anchor="middle" fill="' + (pvidMismatch ? "#fde68a" : bothTrunk ? "#6ee7b7" : "#fda4af") + '" font-size="9.5" font-weight="700">' +
        (bothTrunk ? (pvidMismatch ? "⚠️ PVID不一致!" : "G0/0/24 Trunk 干道") : "⚠️ 未配成双端 Trunk") + "</text>" +

        /* PC */
        '<rect x="28" y="72" width="94" height="42" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="75" y="90" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC1 财务</text>' +
        '<text x="75" y="105" text-anchor="middle" fill="#bae6fd" font-size="9.5">VLAN 10</text>' +
        '<rect x="28" y="143" width="94" height="42" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="75" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC3 研发</text>' +
        '<text x="75" y="176" text-anchor="middle" fill="#ddd6fe" font-size="9.5">VLAN 20</text>' +

        '<rect x="638" y="72" width="94" height="42" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="685" y="90" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC2 财务</text>' +
        '<text x="685" y="105" text-anchor="middle" fill="#bae6fd" font-size="9.5">VLAN 10</text>' +
        '<rect x="638" y="143" width="94" height="42" rx="8" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="685" y="161" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">💻 PC4 研发</text>' +
        '<text x="685" y="176" text-anchor="middle" fill="#ddd6fe" font-size="9.5">VLAN 20</text>' +

        /* SW1 可点击 */
        '<g class="trunk-sw-clickable" data-select-sw="sw1">' +
        '<rect x="162" y="74" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw1" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw1" ? "2.8" : "2") + '" />' +
        '<text x="229" y="97" text-anchor="middle" fill="#f8fafc" font-size="12.6" font-weight="700">🔀 SW1 (1楼)</text>' +
        '<text x="229" y="116" text-anchor="middle" fill="' + (sw1.mode === "trunk" ? "#6ee7b7" : "#fda4af") + '" font-size="9.8" font-weight="700">模式: ' + sw1.mode.toUpperCase() + "</text>" +
        '<text x="229" y="133" text-anchor="middle" fill="#e2e8f0" font-size="9.6">放行: ' + escapeHtml(allowListText(sw1)) + "</text>" +
        '<rect x="184" y="143" width="90" height="24" rx="6" fill="' + (pvidMismatch ? "#451a03" : "#1e293b") + '" stroke="' + (pvidMismatch ? "#f59e0b" : "#38bdf8") + '" />' +
        '<text x="229" y="159" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">PVID = ' + sw1.pvid + "</text>" +
        "</g>" +

        /* SW2 可点击 */
        '<g class="trunk-sw-clickable" data-select-sw="sw2">' +
        '<rect x="464" y="74" width="134" height="108" rx="11" fill="#0f172a" stroke="' + (st.selectedSw === "sw2" ? "#38bdf8" : "#475569") + '" stroke-width="' + (st.selectedSw === "sw2" ? "2.8" : "2") + '" />' +
        '<text x="531" y="97" text-anchor="middle" fill="#f8fafc" font-size="12.6" font-weight="700">🔀 SW2 (2楼)</text>' +
        '<text x="531" y="116" text-anchor="middle" fill="' + (sw2.mode === "trunk" ? "#6ee7b7" : "#fda4af") + '" font-size="9.8" font-weight="700">模式: ' + sw2.mode.toUpperCase() + "</text>" +
        '<text x="531" y="133" text-anchor="middle" fill="#e2e8f0" font-size="9.6">放行: ' + escapeHtml(allowListText(sw2)) + "</text>" +
        '<rect x="486" y="143" width="90" height="24" rx="6" fill="' + (pvidMismatch ? "#451a03" : "#1e293b") + '" stroke="' + (pvidMismatch ? "#f59e0b" : "#10b981") + '" />' +
        '<text x="531" y="159" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">PVID = ' + sw2.pvid + "</text>" +
        "</g>" +

        overlay +
        anim +
        "</svg>"
      );
    }

    function buildSwCard(key, title) {
      var sw = st[key];
      var selected = st.selectedSw === key;
      var isTrunk = sw.mode === "trunk";
      return (
        '<div class="trunk-sw-card' + (selected ? " selected" : "") + '" data-card-sw="' + key + '">' +
        '<div class="trunk-sw-head">' +
        '<span class="trunk-sw-title">' + escapeHtml(title) + "</span>" +
        '<span class="trunk-port-badge ' + sw.mode + '">G0/0/24 · ' + sw.mode.toUpperCase() + "</span>" +
        "</div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">端口模式</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (!isTrunk ? " active-amber" : "") + '" data-sw="' + key + '" data-act="mode" data-val="access">Access</button>' +
        '<button type="button" class="trunk-chip' + (isTrunk ? " active" : "") + '" data-sw="' + key + '" data-act="mode" data-val="trunk">Trunk</button>' +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">放行VLAN</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip active" disabled>VLAN 1 ✓</button>' +
        '<button type="button" class="trunk-chip' + (sw.allow10 && isTrunk ? " active-blue" : "") + '" data-sw="' + key + '" data-act="toggle" data-val="10"' + (!isTrunk ? " disabled" : "") + ">VLAN 10</button>" +
        '<button type="button" class="trunk-chip' + (sw.allow20 && isTrunk ? " active-purple" : "") + '" data-sw="' + key + '" data-act="toggle" data-val="20"' + (!isTrunk ? " disabled" : "") + ">VLAN 20</button>" +
        "</div></div>" +
        '<div class="trunk-cfg-row"><span class="trunk-cfg-label">本口 PVID</span><div class="trunk-chip-row">' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 1 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="1">1</button>' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 10 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="10">10</button>' +
        '<button type="button" class="trunk-chip' + (sw.pvid === 20 ? " active-amber" : "") + '" data-sw="' + key + '" data-act="pvid" data-val="20">20</button>' +
        "</div></div>" +
        '<pre class="trunk-cli-mini">' + escapeHtml(buildMiniCli(key.toUpperCase(), sw)) + "</pre>" +
        "</div>"
      );
    }

    function buildTraceStrip() {
      if (!st.lastSim || !st.lastSim.hops.length) {
        return '<div class="trunk-trace-strip"><span>🧭 逐跳抓包追踪：</span><span style="color:#94a3b8;">点击上方「测财务」或「测研发」，实时观察数据帧每一跳的标签变化</span></div>';
      }
      var i, html = '<div class="trunk-trace-strip"><span>🧭 逐跳追踪：</span>';
      for (i = 0; i < st.lastSim.hops.length; i++) {
        var h = st.lastSim.hops[i];
        if (i > 0) html += '<span class="trunk-trace-arrow">→</span>';
        html += '<span class="trunk-trace-hop ' + escapeHtml(h.cls || "") + '">' + escapeHtml(h.label) + "</span>";
      }
      return html + "</div>";
    }

    function render() {
      var m1Done = st.sw1.mode === "trunk" && st.sw2.mode === "trunk" && st.sw1.pvid === st.sw2.pvid;
      var ms = [
        { text: "任务 1：将 SW1 和 SW2 的 `G0/0/24` 都改为 `Trunk` 模式，且两端 PVID 保持一致", done: m1Done },
        { text: "任务 2：放行财务 `VLAN 10` 并点击「测财务：PC1 → PC2」，验证 0% 丢包互通", done: st.passedVlan10 },
        { text: "任务 3：放行研发 `VLAN 20` 并点击「测研发：PC3 → PC4」，实现双部门共用干道全通", done: st.passedVlan20 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) {
        st.reported = true;
        if (typeof onDone === "function") onDone();
      }

      var feedbackTone = st.lastSim ? st.lastSim.tone : "info";
      var feedbackHtml = st.lastSim
        ? st.lastSim.reason
        : "👉 <strong>故障现场已就绪！</strong>先直接点一下「📡 测财务：PC1 → PC2」，看看帧现在死在哪个口，再动手调下方 SW1 / SW2 配置！";

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '<div class="viz-stage">' + buildLabSvg() + "</div>" +
        '<div class="trunk-sim-bar">' +
        '<button type="button" class="trunk-sim-btn primary" data-sim="10">📡 测财务：PC1 → PC2</button>' +
        '<button type="button" class="trunk-sim-btn purple" data-sim="20">📡 测研发：PC3 → PC4</button>' +
        '<button type="button" class="trunk-sim-btn warn" data-sim="mistag">🧪 一键体验 PVID 串台</button>' +
        '<button type="button" class="trunk-sim-btn ghost" data-sim="reset">↺ 还原初始故障</button>' +
        "</div>" +
        buildTraceStrip() +
        '<div class="trunk-sw-grid">' +
        buildSwCard("sw1", "🔀 1楼交换机 SW1") +
        buildSwCard("sw2", "🔀 2楼交换机 SW2") +
        "</div>" +
        '<div class="trunk-lab-footer">' +
        '<div class="lab-feedback ' + feedbackTone + '">' + feedbackHtml + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>排错通关！</strong>你亲手修好了 Trunk 干道，财务 VLAN 10 和研发 VLAN 20 已经零丢包跨楼层互通！</div>' : "") +
        "</div></div>";

      var i;
      var swNodes = containerEl.querySelectorAll("[data-select-sw]");
      for (i = 0; i < swNodes.length; i++) {
        (function (node) {
          node.addEventListener("click", function () {
            st.selectedSw = node.getAttribute("data-select-sw");
            render();
          });
        })(swNodes[i]);
      }

      var chips = containerEl.querySelectorAll("button[data-sw]");
      for (i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var swKey = btn.getAttribute("data-sw");
            var act = btn.getAttribute("data-act");
            var val = btn.getAttribute("data-val");
            st.selectedSw = swKey;
            if (act === "mode") {
              st[swKey].mode = val;
            } else if (act === "toggle") {
              if (val === "10") st[swKey].allow10 = !st[swKey].allow10;
              if (val === "20") st[swKey].allow20 = !st[swKey].allow20;
            } else if (act === "pvid") {
              st[swKey].pvid = parseInt(val, 10);
            }
            st.lastSim = null;
            render();
          });
        })(chips[i]);
      }

      var simBtns = containerEl.querySelectorAll("button[data-sim]");
      for (i = 0; i < simBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var kind = btn.getAttribute("data-sim");
            if (kind === "10") {
              st.lastSim = simulateTrunkPacket(10);
            } else if (kind === "20") {
              st.lastSim = simulateTrunkPacket(20);
            } else if (kind === "mistag") {
              st.sw1 = { mode: "trunk", allow10: true, allow20: true, pvid: 10 };
              st.sw2 = { mode: "trunk", allow10: true, allow20: true, pvid: 1 };
              st.lastSim = simulateTrunkPacket(10);
            } else if (kind === "reset") {
              var fresh = createInitialSwState();
              st.sw1 = fresh.sw1;
              st.sw2 = fresh.sw2;
              st.selectedSw = "sw1";
              st.lastSim = null;
              st.passedVlan10 = false;
              st.passedVlan20 = false;
              st.reported = false;
            }
            render();
          });
        })(simBtns[i]);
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
