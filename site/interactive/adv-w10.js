/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 1/2/3 章（WP-10）互动组件
 * 注册组件：
 *   - viz-adv-1-1-igp-convergence-frr   / lab-adv-1-1-igp-convergence-frr
 *   - viz-adv-1-2-ospf-fa-isis-leak     / lab-adv-1-2-ospf-fa-isis-leak
 *   - viz-adv-2-1-bgp-regex-comm-orf-rr / lab-adv-2-1-bgp-regex-comm-orf-rr
 *   - viz-adv-3-1-ipv6-static-ospfv3    / lab-adv-3-1-ipv6-static-ospfv3
 *   - viz-adv-3-2-isisv6-bgp4plus       / lab-adv-3-2-isisv6-bgp4plus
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

  /* ========================================================================
   * A1-1 图解：viz-adv-1-1-igp-convergence-frr（5 步）
   * ======================================================================== */
  regViz("viz-adv-1-1-igp-convergence-frr", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 正常主路", explain: "<strong>稳态转发：</strong><code>R1→R3</code> 直连 Cost=10，是主路径；此时平时就已开启 <strong>BFD + 智能定时器 + Auto FRR</strong>。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. PRC 只算叶", explain: "<strong>末梢网段变动：</strong><code>R3</code> 身后新挂一个办公子网，主干连线没变 → 触发轻量级 <strong>PRC</strong>，不重画整棵 SPF 树！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. LFA 验算", explain: "<strong>平时选好备胎：</strong><code>Dist(R2,R3)=15 &lt; Dist(R2,R1)+Dist(R1,R3)=10+10=20</code> ✅，R2 无环合格，提前写入 FIB BackupNexthop！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 50ms 瞬切", explain: "<strong>主纤突然中断：</strong>BFD 30ms 发现断线 → LPU 硬件<strong>不等大脑重算</strong>，直接 50ms 内切往备用下一跳 <code>R2</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 退避护CPU", explain: "<strong>持续闪断保护：</strong>如果光口每秒疯狂闪断，<strong>智能定时器</strong>自动拉长间隔（50→100→200ms…），保住 CPU 不崩溃！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var cut = cur >= 3;
      var body =
        '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">IGP 金融级收敛：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<line x1="170" y1="88" x2="550" y2="88" stroke="' + (cut ? "#ef4444" : "#10b981") + '" stroke-width="4"' + (cut ? ' stroke-dasharray="7,6"' : '') + '/>' +
        '<text x="360" y="76" text-anchor="middle" fill="' + (cut ? "#fca5a5" : "#6ee7b7") + '" font-size="11.5" font-weight="700">' + (cut ? "❌ 主路已断 (BFD 30ms 感知)" : "主路 Cost = 10") + '</text>' +
        '<line x1="150" y1="112" x2="340" y2="188" stroke="' + (cur === 2 || cur === 3 ? "#f59e0b" : "#64748b") + '" stroke-width="' + (cur === 2 || cur === 3 ? "4" : "2.5") + '"/>' +
        '<text x="215" y="168" fill="#fde68a" font-size="10.5">Cost = 10</text>' +
        '<line x1="420" y1="188" x2="570" y2="112" stroke="' + (cur === 2 || cur === 3 ? "#f59e0b" : "#64748b") + '" stroke-width="' + (cur === 2 || cur === 3 ? "4" : "2.5") + '"/>' +
        '<text x="515" y="168" fill="#fde68a" font-size="10.5">Cost = 15</text>' +
        '<rect x="70" y="64" width="104" height="52" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="122" y="88" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1 (S)</text><text x="122" y="105" text-anchor="middle" fill="#7dd3fc" font-size="9.5">' + (cur === 2 ? "FIB备胎=R2" : cur === 3 ? "50ms瞬切→R2" : cur === 4 ? "退避:50→200ms" : "主下一跳=R3") + '</text>' +
        '<rect x="546" y="64" width="104" height="52" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="598" y="88" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R3 (D)</text><text x="598" y="105" text-anchor="middle" fill="#6ee7b7" font-size="9.5">目标网段</text>' +
        (cur === 1 ? '<rect x="664" y="68" width="76" height="42" rx="7" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="702" y="87" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">新子网</text><text x="702" y="101" text-anchor="middle" fill="#6ee7b7" font-size="9">PRC更新</text><line x1="650" y1="89" x2="664" y2="89" stroke="#10b981" stroke-width="2.5"/>' : '') +
        '<rect x="328" y="168" width="104" height="52" rx="10" fill="#1e293b" stroke="' + (cur === 2 || cur === 3 ? "#f59e0b" : "#64748b") + '" stroke-width="2"/><text x="380" y="192" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R2 (N)</text><text x="380" y="209" text-anchor="middle" fill="#fde68a" font-size="9.5">' + (cur === 2 ? "15 < 20 ✅" : cur === 3 ? "无环逃生路!" : "备选邻居") + '</text>' +
        '<text x="380" y="240" text-anchor="middle" fill="#94a3b8" font-size="10.5">' + (cur === 2 ? "LFA 判据：Dist(R2,R3)=15 < Dist(R2,R1)+Dist(R1,R3)=20" : cur === 3 ? "⚡ 不等控制面重算，硬件直接沿 R1→R2→R3 转发！" : cur === 4 ? "智能定时器防止烂网线反复闪断打满 CPU" : "主路径正常时提前在 FIB 预置无环备用下一跳") + '</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A1-1 实验：lab-adv-1-1-igp-convergence-frr
   * ======================================================================== */
  regLab("lab-adv-1-1-igp-convergence-frr", function (containerEl, onAllMissionsDone) {
    var st = { timer: "fixed", r2r3Cost: 50, frrOn: false, msg: "请先调整参数，然后点击「验证 50ms 自愈能力」！" };
    function isDone() { return st.timer === "intelligent" && st.r2r3Cost < 20 && st.frrOn; }
    function draw() {
      var missions = [
        { text: "将 SPF 调度切换为 `intelligent-timer`（初次毫秒响应 + 闪断退避）", done: st.timer === "intelligent" },
        { text: "调整 `R2–R3` 链路开销使 LFA 不等式 `Dist(R2,R3) < 10 + 10` 成立", done: st.r2r3Cost < 20 },
        { text: "开启 `IP Auto FRR (loop-free-alternate)` 生成 BackupNexthop", done: st.frrOn }
      ];
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<div class="lab-card"><strong>1. SPF 定时器</strong><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-dark' + (st.timer === "fixed" ? " active" : "") + '" data-t="fixed">固定 5s</button>' +
        '<button type="button" class="btn-dark' + (st.timer === "intelligent" ? " active" : "") + '" data-t="intelligent">智能定时器</button></div></div>' +
        '<div class="lab-card"><strong>2. R2–R3 链路开销</strong><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-dark' + (st.r2r3Cost === 50 ? " active" : "") + '" data-c="50">Cost=50</button>' +
        '<button type="button" class="btn-dark' + (st.r2r3Cost === 20 ? " active" : "") + '" data-c="20">Cost=20</button>' +
        '<button type="button" class="btn-dark' + (st.r2r3Cost === 15 ? " active" : "") + '" data-c="15">Cost=15</button></div></div>' +
        '<div class="lab-card"><strong>3. Auto FRR</strong><div style="margin-top:6px;">' +
        '<button type="button" class="btn-dark' + (st.frrOn ? " active" : "") + '" data-act="toggle-frr">' + (st.frrOn ? "已开启 ✅" : "未开启") + '</button></div></div>' +
        '</div>' +
        '<button type="button" class="btn-primary" data-act="verify">🔍 验证 50ms 自愈能力</button>' +
        '<div class="lab-feedback ' + (isDone() ? "ok" : "warn") + '" style="margin-top:10px;">' + escapeHtml(st.msg) + '</div></div>';

      bindDataSet(containerEl, "data-t", function (v) { st.timer = v; st.msg = v === "intelligent" ? "✅ 已启用智能定时器：首次 50ms 响应，震荡自动退避！" : "⚠️ 固定等待 5 秒太慢，无法满足金融级收敛要求。"; draw(); });
      bindDataSet(containerEl, "data-c", function (v) {
        st.r2r3Cost = parseInt(v, 10);
        if (st.r2r3Cost === 50) st.msg = "❌ 50 不小于 10+10=20！R1 甩包给 R2 会被踢回来成环，LFA 拒绝选中！";
        else if (st.r2r3Cost === 20) st.msg = "❌ 20 等于 20 不满足严格小于！依然无法保证无环备选。";
        else st.msg = "✅ 15 < 20 成立！R2 去往 R3 走直连更快，绝不会绕回 R1！";
        draw();
      });
      onEl(containerEl, '[data-act="toggle-frr"]', "click", function () { st.frrOn = !st.frrOn; st.msg = st.frrOn ? "✅ 已在 OSPF FRR 视图开启 loop-free-alternate！" : "已关闭 Auto FRR。"; draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        if (isDone()) {
          st.msg = "🎉 验证通过！FIB 已生成 BackupNexthop=R2，主纤断瞬间 50ms 内无环瞬切，且智能定时器保护 CPU 不过载！";
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        } else {
          st.msg = "还有条件未达标：" + (st.timer !== "intelligent" ? "请选智能定时器；" : "") + (st.r2r3Cost >= 20 ? "请把 R2–R3 Cost 调到严格小于 20；" : "") + (!st.frrOn ? "请开启 Auto FRR。" : "");
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A1-2 图解：viz-adv-1-2-ospf-fa-isis-leak（5 步）
   * ======================================================================== */
  regViz("viz-adv-1-2-ospf-fa-isis-leak", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. FA=0 绕路", explain: "<strong>次优痛点：</strong>R1、R2(ASBR)、R3 同在一根交换机网段。若 5 类 LSA 的 <code>FA=0.0.0.0</code>，R1 先发给 R2 再转给 R3，白白多绕一跳！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 非零FA直达", explain: "<strong>抄近道纸条：</strong>满足三条件时，R2 把 <code>FA</code> 填为 <strong>R3 的真实 IP</strong>！R1 收到后直接一步发往 R3，省掉中间一跳！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 条件缺省", explain: "<strong>防外网黑洞：</strong><code>default-route-advertise</code> <strong>不加 always</strong>。出口一旦断纤，本机默认路由消失，OSPF 立刻撤回缺省通告！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. L1 绕远路", explain: "<strong>IS-IS 双出口痛点：</strong>无路由渗透时，分部 R1 只看到两台 L1-2 下发的 <code>0.0.0.0/0</code>，去右上 10.9/16 瞎选左门绕大圈！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 渗透选最近", explain: "<strong>L2→L1 渗透：</strong>把骨干明细带入 L1（自动打 <strong>Up/Down=1</strong> 防回灌），R1 看清右边总 Cost 更小，精准直走右门！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur <= 2) {
        body =
          '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">OSPF 进阶：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<rect x="65" y="106" width="110" height="58" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="120" y="132" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1 (内网)</text><text x="120" y="150" text-anchor="middle" fill="#7dd3fc" font-size="10">去外网 192.168.99</text>' +
          '<rect x="325" y="106" width="110" height="58" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="380" y="132" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R2 (ASBR)</text><text x="380" y="150" text-anchor="middle" fill="#fde68a" font-size="10">' + (cur === 0 ? "FA=0.0.0.0" : cur === 1 ? "FA=R3 IP" : "条件缺省") + '</text>' +
          '<rect x="585" y="106" width="110" height="58" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="640" y="132" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R3 (外部)</text><text x="640" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10">192.168.99.0/24</text>' +
          '<line x1="175" y1="135" x2="325" y2="135" stroke="' + (cur === 0 ? "#ef4444" : "#475569") + '" stroke-width="' + (cur === 0 ? "4" : "2") + '"/>' +
          '<line x1="435" y1="135" x2="585" y2="135" stroke="' + (cur === 0 ? "#ef4444" : cur === 2 ? "#ef4444" : "#475569") + '" stroke-width="' + (cur === 0 ? "4" : "2") + '"' + (cur === 2 ? ' stroke-dasharray="6,5"' : '') + '/>' +
          (cur === 1 ? '<path d="M120 104 Q380 35 640 104" fill="none" stroke="#10b981" stroke-width="4"/><text x="380" y="64" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">✅ 非零 FA：R1 一步直达 R3，少绕 ASBR！</text>' : '') +
          (cur === 0 ? '<text x="380" y="210" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="700">❌ 绕远路：R1 → R2 → R3（同网段白绕一跳）</text>' : '') +
          (cur === 2 ? '<text x="380" y="210" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">⚡ 出口断纤：因未加 always，R2 自动撤回默认路由，避免吸流量进黑洞！</text>' : '');
      } else {
        body =
          '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">IS-IS 双出口路由渗透：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<rect x="320" y="176" width="120" height="48" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="380" y="205" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">L1 分部 R1</text>' +
          '<rect x="130" y="96" width="130" height="46" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="195" y="123" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">左门 L1-2</text>' +
          '<rect x="500" y="96" width="130" height="46" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="565" y="123" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">右门 L1-2</text>' +
          '<rect x="495" y="38" width="140" height="36" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/><text x="565" y="60" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">目标 10.9.0.0/16</text>' +
          '<line x1="340" y1="176" x2="215" y2="142" stroke="' + (cur === 3 ? "#ef4444" : "#475569") + '" stroke-width="' + (cur === 3 ? "4" : "2") + '"/>' +
          '<line x1="260" y1="118" x2="495" y2="56" stroke="' + (cur === 3 ? "#ef4444" : "#475569") + '" stroke-width="' + (cur === 3 ? "3.5" : "1.5") + '"/>' +
          '<line x1="420" y1="176" x2="545" y2="142" stroke="' + (cur === 4 ? "#10b981" : "#475569") + '" stroke-width="' + (cur === 4 ? "4" : "2") + '"/>' +
          '<line x1="565" y1="96" x2="565" y2="74" stroke="' + (cur === 4 ? "#10b981" : "#475569") + '" stroke-width="' + (cur === 4 ? "4" : "2") + '"/>' +
          '<text x="380" y="242" text-anchor="middle" fill="' + (cur === 3 ? "#fca5a5" : "#6ee7b7") + '" font-size="11" font-weight="700">' + (cur === 3 ? "❌ 无渗透：只看缺省路由，瞎选左门多绕 Cost=80！" : "✅ L2→L1 渗透（Up/Down=1防环）：直选右门 Cost=20 最近出门！") + '</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A1-2 实验：lab-adv-1-2-ospf-fa-isis-leak
   * ======================================================================== */
  regLab("lab-adv-1-2-ospf-fa-isis-leak", function (containerEl, onAllMissionsDone) {
    var st = { faSilent: true, defAlways: true, leakOn: false, msg: "修复三处次优与黑洞配置，然后点击检查！" };
    function isDone() { return !st.faSilent && !st.defAlways && st.leakOn; }
    function draw() {
      var missions = [
        { text: "取消 ASBR 外部网段口的 `silent-interface`，满足非零 FA 三条件", done: !st.faSilent },
        { text: "去掉 `default-route-advertise` 后的 `always`，改用条件缺省防黑洞", done: !st.defAlways },
        { text: "在 L1-2 开启 `import-route isis level-2 into level-1` 消除双出口绕远", done: st.leakOn }
      ];
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<div class="lab-card"><strong>1. ASBR 外部接口</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (!st.faSilent ? " active" : "") + '" data-act="fa">' + (st.faSilent ? "已设静默 (FA=0)" : "正常宣告 (非零FA ✅)") + '</button></div></div>' +
        '<div class="lab-card"><strong>2. 缺省路由策略</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (!st.defAlways ? " active" : "") + '" data-act="def">' + (st.defAlways ? "含 always (有黑洞风险)" : "条件缺省 ✅") + '</button></div></div>' +
        '<div class="lab-card"><strong>3. IS-IS 路由渗透</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.leakOn ? " active" : "") + '" data-act="leak">' + (st.leakOn ? "已开 L2→L1 渗透 ✅" : "未开启") + '</button></div></div>' +
        '</div><button type="button" class="btn-primary" data-act="check">🔍 检查次优与黑洞修复结果</button>' +
        '<div class="lab-feedback ' + (isDone() ? "ok" : "warn") + '" style="margin-top:10px;">' + escapeHtml(st.msg) + '</div></div>';

      onEl(containerEl, '[data-act="fa"]', "click", function () { st.faSilent = !st.faSilent; st.msg = st.faSilent ? "⚠️ 设成静默接口不发 Hello，FA 退回 0.0.0.0，又会绕路！" : "✅ 已满足非零 FA 三条件，5 类 LSA 直接填入 R3 IP！"; draw(); });
      onEl(containerEl, '[data-act="def"]', "click", function () { st.defAlways = !st.defAlways; st.msg = st.defAlways ? "⚠️ 带 always 会在出口断纤时继续瞎发默认路由制造黑洞！" : "✅ 已启用条件缺省，断纤自动撤回默认路由！"; draw(); });
      onEl(containerEl, '[data-act="leak"]', "click", function () { st.leakOn = !st.leakOn; st.msg = st.leakOn ? "✅ 已开启 L2→L1 渗透并自动打 Up/Down=1 防回灌！" : "已关闭路由渗透。"; draw(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        if (isDone()) {
          st.msg = "🎉 全部修复！非零 FA 一步直达、条件缺省防黑洞、IS-IS 分部精准挑选最近出口！";
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        } else {
          st.msg = "仍有未修复项，请逐一检查上方 3 个任务。";
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A2-1 图解：viz-adv-2-1-bgp-regex-comm-orf-rr（5 步）
   * ======================================================================== */
  regViz("viz-adv-2-1-bgp-regex-comm-orf-rr", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. ^$防中转", explain: "<strong>AS_Path 正则：</strong>双出口企业放行 <code>^$</code>，只把自家始发路由发给电信/联通，绝不沦为免费中转站！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 团体贴纸", explain: "<strong>Community 标签：</strong>打上 <code>no-export</code> + 敲 <code>advertise-community</code> → IBGP 邻居收得到，EBGP 外网<strong>绝不转发！</strong>" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. ORF瘦身", explain: "<strong>按需推送：</strong>把想要的前缀列表反向推给上游，上游源头只发你要的那几条，不再白传 90 万条垃圾路由！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Originator", explain: "<strong>双 RR 锁 ①：</strong>路由首次反射时写上原作者 <code>Originator_ID</code>；若绕一圈回到原作者，看见自己名字<strong>直接丢弃！</strong>" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. Cluster_List", explain: "<strong>双 RR 锁 ②：</strong>RR1 反射时盖上集群章 <code>Cluster_ID=1</code>；同集群 RR2 收到发现自家章已在列表里<strong>立刻丢弃！</strong>" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body =
        '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">BGP 高阶控制：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<rect x="52" y="96" width="130" height="62" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="117" y="122" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">' + (cur <= 2 ? "电信 AS 4134" : "Client R1") + '</text><text x="117" y="142" text-anchor="middle" fill="#7dd3fc" font-size="10">' + (cur <= 2 ? "上游运营商" : "ID: 1.1.1.1") + '</text>' +
        '<rect x="315" y="88" width="130" height="78" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.5"/><text x="380" y="118" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">' + (cur <= 2 ? "本企业 AS 65001" : "RR1 (Cluster 1)") + '</text><text x="380" y="140" text-anchor="middle" fill="#fde68a" font-size="10">' + (cur === 0 ? "permit ^$" : cur === 1 ? "no-export" : cur === 2 ? "推前缀给上游" : cur === 3 ? "Orig=1.1.1.1" : "List=[1]") + '</text>' +
        '<rect x="578" y="96" width="130" height="62" rx="10" fill="#1e293b" stroke="' + (cur === 1 || cur === 4 ? "#ef4444" : "#f59e0b") + '" stroke-width="2"/><text x="643" y="122" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">' + (cur <= 2 ? "联通 AS 4837" : "RR2 (Cluster 1)") + '</text><text x="643" y="142" text-anchor="middle" fill="#fca5a5" font-size="10">' + (cur === 0 ? "拦截他家路由" : cur === 1 ? "禁止传出EBGP" : cur === 2 ? "按需回发" : cur === 4 ? "见List含1→丢" : "备反射器") + '</text>' +
        '<line x1="182" y1="127" x2="315" y2="127" stroke="' + (cur === 2 ? "#f59e0b" : "#10b981") + '" stroke-width="3.5"/>' +
        '<line x1="445" y1="127" x2="578" y2="127" stroke="' + (cur === 1 || cur === 4 ? "#ef4444" : "#10b981") + '" stroke-width="3.5"' + (cur === 1 || cur === 4 ? ' stroke-dasharray="6,5"' : '') + '/>' +
        '<text x="380" y="216" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">' + (cur === 0 ? "✅ AS_Path 为空才放行往联通发，拒绝免费中转电信流量！" : cur === 1 ? "🛑 携带 no-export：IBGP 可传，EBGP 边界立即拦下！" : cur === 2 ? "⬅ 本端把前缀清单反向推给上游，源头只发需要的那几条！" : cur === 3 ? "🛑 Originator_ID = 1.1.1.1：绕回 Client R1 当场丢弃！" : "🛑 Cluster_List 已有 [1]：RR2 收到同集群反射路由立即丢弃！") + '</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A2-1 实验：lab-adv-2-1-bgp-regex-comm-orf-rr
   * ======================================================================== */
  regLab("lab-adv-2-1-bgp-regex-comm-orf-rr", function (containerEl, onAllMissionsDone) {
    var st = { regex: "^4134_", advComm: false, orf: false, msg: "完成三项 BGP 高阶策略调优并点击验证！" };
    function isDone() { return st.regex === "^$" && st.advComm && st.orf; }
    function draw() {
      var missions = [
        { text: "选择只放行本 AS 始发路由的正则表达式（防免费中转）", done: st.regex === "^$" },
        { text: "启用 `peer ... advertise-community` 确保团体标签向外通告", done: st.advComm },
        { text: "开启 `ORF` 将过滤清单反向推送给上游运营商", done: st.orf }
      ];
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<div class="lab-card"><strong>1. 出口 AS_Path 正则</strong><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-dark' + (st.regex === "^4134_" ? " active" : "") + '" data-r="^4134_">^4134_</button>' +
        '<button type="button" class="btn-dark' + (st.regex === "^$" ? " active" : "") + '" data-r="^$">^$</button>' +
        '<button type="button" class="btn-dark' + (st.regex === "_4837$" ? " active" : "") + '" data-r="_4837$">_4837$</button></div></div>' +
        '<div class="lab-card"><strong>2. 发布 Community</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.advComm ? " active" : "") + '" data-act="comm">' + (st.advComm ? "已启用 ✅" : "未启用（标签丢失）") + '</button></div></div>' +
        '<div class="lab-card"><strong>3. 开启 ORF 按需推送</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.orf ? " active" : "") + '" data-act="orf">' + (st.orf ? "已启用 both ✅" : "未启用") + '</button></div></div>' +
        '</div><button type="button" class="btn-primary" data-act="check">🔍 验证 BGP 高阶策略</button>' +
        '<div class="lab-feedback ' + (isDone() ? "ok" : "warn") + '" style="margin-top:10px;">' + escapeHtml(st.msg) + '</div></div>';

      bindDataSet(containerEl, "data-r", function (v) {
        st.regex = v;
        if (v === "^$") st.msg = "✅ `^$` 只匹配空的 AS_Path（本地始发），成功杜绝免费中转！";
        else if (v === "^4134_") st.msg = "❌ `^4134_` 会把从电信学来的全网路由转给联通，变成免费中转站！";
        else st.msg = "❌ `_4837$` 只匹配起源于联通的路由，不能代表自家始发。";
        draw();
      });
      onEl(containerEl, '[data-act="comm"]', "click", function () { st.advComm = !st.advComm; st.msg = st.advComm ? "✅ 已开启 advertise-community，no-export 标签可正常传递给邻居！" : "⚠️ 华为默认不对外通告团体属性！"; draw(); });
      onEl(containerEl, '[data-act="orf"]', "click", function () { st.orf = !st.orf; st.msg = st.orf ? "✅ 已开启 ORF，上游只按清单发回需要的路由！" : "已关闭 ORF。"; draw(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        if (isDone()) {
          st.msg = "🎉 验证通过！出口零中转风险、团体属性正常传播、ORF 帮专线省下 90% 无用路由流量！";
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        } else {
          st.msg = "请先完成上方全部 3 项 BGP 高阶策略配置。";
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A3-1 图解：viz-adv-3-1-ipv6-static-ospfv3（5 步）
   * ======================================================================== */
  regViz("viz-adv-3-1-ipv6-static-ospfv3", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. FE80缺口报错", explain: "<strong>静态路由大坑：</strong>只写 <code>ipv6 route-static ... FE80::2</code> 不带出接口，路由器每个口都是 FE80 网段，<strong>直接报错！</strong>" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 带出接口生效", explain: "<strong>正确写法：</strong>加上本地出接口 <code>GE0/0/1 FE80::2</code>，路由器瞬间明白从哪根网线发出去！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. FE80建邻", explain: "<strong>OSPFv3 基础：</strong>手配 32 位 <code>router-id 1.1.1.1</code>，接口视图启用 <code>ospfv3 1 area 0</code>，用 <code>FE80::</code> + <code>FF02::5/6</code> 建邻！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 8类链路LSA", explain: "<strong>Type-8 Link-LSA：</strong>仅在当前<strong>单条网线</strong>内通告本接口的 <code>FE80::</code> 下一跳和前缀，绝不泛洪到全区！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 9类前缀解耦", explain: "<strong>Type-9 Intra-Area-Prefix：</strong>只负责在区域内传 IPv6 业务前缀。改网段只需更新 9 类，<strong>不再重算 1/2 类拓扑树！</strong>" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body =
        '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">IPv6 静态与 OSPFv3：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<rect x="70" y="92" width="140" height="66" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="140" y="120" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1 (GE0/0/1)</text><text x="140" y="140" text-anchor="middle" fill="#7dd3fc" font-size="10">FE80::1 | ID 1.1.1.1</text>' +
        '<rect x="330" y="92" width="140" height="66" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="400" y="120" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R2 (邻居)</text><text x="400" y="140" text-anchor="middle" fill="#6ee7b7" font-size="10">FE80::2 | ID 2.2.2.2</text>' +
        '<rect x="570" y="92" width="130" height="66" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="635" y="120" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">R3 (同区)</text><text x="635" y="140" text-anchor="middle" fill="#fde68a" font-size="10">Area 0.0.0.0</text>' +
        '<line x1="210" y1="125" x2="330" y2="125" stroke="' + (cur === 0 ? "#ef4444" : "#10b981") + '" stroke-width="3.5"' + (cur === 0 ? ' stroke-dasharray="6,5"' : '') + '/>' +
        '<line x1="470" y1="125" x2="570" y2="125" stroke="' + (cur === 3 ? "#475569" : "#38bdf8") + '" stroke-width="' + (cur === 4 ? "4" : "2.5") + '"/>' +
        '<text x="380" y="210" text-anchor="middle" fill="' + (cur === 0 ? "#fca5a5" : "#6ee7b7") + '" font-size="11.5" font-weight="700">' + (cur === 0 ? "❌ 未指定出接口：不知道把包从哪个口扔向 FE80::2！" : cur === 1 ? "✅ GE0/0/1 FE80::2：精准指向直连邻居！" : cur === 2 ? "OSPFv3 用 FE80:: + FF02::5/6 建立邻接（不依赖 GUA 地址）" : cur === 3 ? "8 类 Link-LSA 仅在 R1—R2 这一根网线内传输，不过 R2！" : "✅ 9 类前缀 LSA 传遍全区，改前缀不重算 1/2 类拓扑树！") + '</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A3-1 实验：lab-adv-3-1-ipv6-static-ospfv3
   * ======================================================================== */
  regLab("lab-adv-3-1-ipv6-static-ospfv3", function (containerEl, onAllMissionsDone) {
    var st = { outIf: false, routerId: false, intfEnable: false, msg: "修复 3 个 IPv6 静态与 OSPFv3 常见配置坑！" };
    function isDone() { return st.outIf && st.routerId && st.intfEnable; }
    function draw() {
      var missions = [
        { text: "为 `FE80::2` 下一跳的 IPv6 静态路由补齐本地出接口 `GE0/0/1`", done: st.outIf },
        { text: "给纯 IPv6 路由器手工配置 32 位 `router-id 1.1.1.1`", done: st.routerId },
        { text: "在接口视图执行 `ospfv3 1 area 0.0.0.0` 加入骨干区", done: st.intfEnable }
      ];
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<div class="lab-card"><strong>1. FE80 静态路由</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.outIf ? " active" : "") + '" data-act="if">' + (st.outIf ? "已加 GE0/0/1 ✅" : "缺出接口 (报错)") + '</button></div></div>' +
        '<div class="lab-card"><strong>2. 手工 Router-ID</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.routerId ? " active" : "") + '" data-act="rid">' + (st.routerId ? "已配 1.1.1.1 ✅" : "未配置 (无法启动)") + '</button></div></div>' +
        '<div class="lab-card"><strong>3. 接口启用 OSPFv3</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.intfEnable ? " active" : "") + '" data-act="en">' + (st.intfEnable ? "已划入 Area 0 ✅" : "未在接口启用") + '</button></div></div>' +
        '</div><button type="button" class="btn-primary" data-act="check">🔍 检查 IPv6 路由与邻居</button>' +
        '<div class="lab-feedback ' + (isDone() ? "ok" : "warn") + '" style="margin-top:10px;">' + escapeHtml(st.msg) + '</div></div>';

      onEl(containerEl, '[data-act="if"]', "click", function () { st.outIf = !st.outIf; st.msg = st.outIf ? "✅ 已补齐 GE0/0/1，IPv6 静态路由生效！" : "⚠️ 下一跳为 FE80:: 不带出接口会直接报错！"; draw(); });
      onEl(containerEl, '[data-act="rid"]', "click", function () { st.routerId = !st.routerId; st.msg = st.routerId ? "✅ 已配 32 位 router-id，纯 IPv6 OSPFv3 进程成功启动！" : "⚠️ 无 IPv4 地址时 OSPFv3 必须手配 router-id！"; draw(); });
      onEl(containerEl, '[data-act="en"]', "click", function () { st.intfEnable = !st.intfEnable; st.msg = st.intfEnable ? "✅ 接口已启用 OSPFv3，8 类与 9 类 LSA 正常交换！" : "未在接口启用则不会发送 Hello。"; draw(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        if (isDone()) {
          st.msg = "🎉 验证通过！静态路由精准出接口，OSPFv3 邻接 Full 且拓扑与前缀已解耦！";
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        } else {
          st.msg = "还有未完成的配置坑，请逐项点亮！";
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A3-2 图解：viz-adv-3-2-isisv6-bgp4plus（5 步）
   * ======================================================================== */
  regViz("viz-adv-3-2-isisv6-bgp4plus", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. TLV 232/236", explain: "<strong>IS-IS 平滑升级：</strong>不改版本号，直接新增 <code>TLV 232</code>（接口 IPv6 地址）与 <code>TLV 236</code>（IPv6 可达性）即可跑双栈！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 单拓扑黑洞", explain: "<strong>隐藏大坑：</strong>若高速链路 <code>R1–R3</code> 只开了 IPv4 没开 IPv6，默认单拓扑仍会把 IPv6 流量算进 <code>R1–R3</code> → <strong>丢包黑洞！</strong>" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. MT 多拓扑绕", explain: "<strong>开启 MT：</strong>IPv4 与 IPv6 各自维护独立 SPF 树！IPv6 自动绕开纯 IPv4 链路，走双栈 <code>R1→R2→R3</code> 零丢包！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. MP_REACH", explain: "<strong>BGP4+ 跨 AS：</strong>发布 IPv6 前缀与下一跳装进 <code>MP_REACH_NLRI</code> 货柜，撤销失效路由装进 <code>MP_UNREACH_NLRI</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 地址族激活", explain: "<strong>最后临门一脚：</strong>建立 TCP 179 后，必须进入 <code>ipv6-family unicast</code> 敲 <code>peer ... enable</code>，IPv6 路由才真正通车！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur <= 2) {
        body =
          '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">IS-IS（IPv6）：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<line x1="170" y1="88" x2="550" y2="88" stroke="' + (cur === 1 ? "#ef4444" : "#38bdf8") + '" stroke-width="4"' + (cur === 1 ? ' stroke-dasharray="7,6"' : '') + '/>' +
          '<text x="360" y="74" text-anchor="middle" fill="' + (cur === 1 ? "#fca5a5" : "#7dd3fc") + '" font-size="11" font-weight="700">' + (cur === 0 ? "双栈链路 (TLV 232/236)" : "纯 IPv4 链路 (Cost=10，未开 IPv6!)") + '</text>' +
          '<line x1="150" y1="112" x2="340" y2="188" stroke="' + (cur === 2 ? "#10b981" : "#475569") + '" stroke-width="' + (cur === 2 ? "4" : "2") + '"/>' +
          '<line x1="420" y1="188" x2="570" y2="112" stroke="' + (cur === 2 ? "#10b981" : "#475569") + '" stroke-width="' + (cur === 2 ? "4" : "2") + '"/>' +
          '<rect x="70" y="64" width="104" height="52" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="122" y="95" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1</text>' +
          '<rect x="546" y="64" width="104" height="52" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="598" y="95" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R3</text>' +
          '<rect x="328" y="168" width="104" height="50" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="380" y="198" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">R2 (双栈)</text>' +
          '<text x="380" y="240" text-anchor="middle" fill="' + (cur === 1 ? "#fca5a5" : "#6ee7b7") + '" font-size="11" font-weight="700">' + (cur === 0 ? "IS-IS 无需改版本号，加挂 TLV 232/236 即支持 IPv6" : cur === 1 ? "❌ 单拓扑共用 SPF 树：IPv6 被误送入纯 IPv4 链路直接丢包！" : "✅ 开启 MT 多拓扑：IPv6 自动改走 R1→R2→R3，零黑洞！") + '</text>';
      } else {
        body =
          '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">BGP4+ 跨自治系统：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<rect x="85" y="90" width="170" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="170" y="120" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">AS 65001 (R1)</text><text x="170" y="142" text-anchor="middle" fill="#7dd3fc" font-size="10">2001:DB8:10::/64</text>' +
          '<rect x="505" y="90" width="170" height="72" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="590" y="120" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">AS 65002 (R2)</text><text x="590" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10">' + (cur === 4 ? "ipv6-family 已激活 ✅" : "接收 IPv6 路由") + '</text>' +
          '<line x1="255" y1="126" x2="505" y2="126" stroke="#10b981" stroke-width="4"/>' +
          '<rect x="305" y="76" width="150" height="36" rx="7" fill="#064e3b" stroke="#10b981"/><text x="380" y="99" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">MP_REACH_NLRI</text>' +
          '<text x="380" y="212" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">' + (cur === 3 ? "携带 IPv6 前缀与下一跳；撤销失效前缀则用 MP_UNREACH_NLRI" : "✅ 别忘在 ipv6-family unicast 下敲 peer ... enable 才真正传路由！") + '</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A3-2 实验：lab-adv-3-2-isisv6-bgp4plus
   * ======================================================================== */
  regLab("lab-adv-3-2-isisv6-bgp4plus", function (containerEl, onAllMissionsDone) {
    var st = { mt: false, intfV6: false, bgpAf: false, msg: "修复双栈骨干的 3 个故障并点击验证！" };
    function isDone() { return st.mt && st.intfV6 && st.bgpAf; }
    function draw() {
      var missions = [
        { text: "在 IS-IS 进程开启 `ipv6 enable topology ipv6` 多拓扑防黑洞", done: st.mt },
        { text: "在双栈接口执行 `isis ipv6 enable 1` 通告 TLV 232/236", done: st.intfV6 },
        { text: "进入 BGP4+ `ipv6-family unicast` 执行 `peer ... enable` 激活邻居", done: st.bgpAf }
      ];
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:12px 0;">' +
        '<div class="lab-card"><strong>1. IS-IS 多拓扑 MT</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.mt ? " active" : "") + '" data-act="mt">' + (st.mt ? "已开 MT ✅" : "单拓扑 (有黑洞)") + '</button></div></div>' +
        '<div class="lab-card"><strong>2. 接口 IPv6 使能</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.intfV6 ? " active" : "") + '" data-act="v6">' + (st.intfV6 ? "已使能 ✅" : "未使能") + '</button></div></div>' +
        '<div class="lab-card"><strong>3. BGP4+ 地址族激活</strong><div style="margin-top:6px;"><button type="button" class="btn-dark' + (st.bgpAf ? " active" : "") + '" data-act="af">' + (st.bgpAf ? "已激活 ✅" : "漏激活 (无路由)") + '</button></div></div>' +
        '</div><button type="button" class="btn-primary" data-act="check">🔍 验证双栈骨干连通性</button>' +
        '<div class="lab-feedback ' + (isDone() ? "ok" : "warn") + '" style="margin-top:10px;">' + escapeHtml(st.msg) + '</div></div>';

      onEl(containerEl, '[data-act="mt"]', "click", function () { st.mt = !st.mt; st.msg = st.mt ? "✅ 已开启 MT 多拓扑，IPv6 自动绕开纯 IPv4 链路！" : "⚠️ 单拓扑在混跑链路下极易产生 IPv6 黑洞！"; draw(); });
      onEl(containerEl, '[data-act="v6"]', "click", function () { st.intfV6 = !st.intfV6; st.msg = st.intfV6 ? "✅ 接口已开启 IS-IS IPv6，TLV 232/236 正常通告！" : "接口未使能则不会通告 IPv6 前缀。"; draw(); });
      onEl(containerEl, '[data-act="af"]', "click", function () { st.bgpAf = !st.bgpAf; st.msg = st.bgpAf ? "✅ 已在 ipv6-family unicast 激活邻居，MP_REACH_NLRI 正常传递！" : "⚠️ 仅 Established 但未在地址族激活，一条 IPv6 路由也传不过去！"; draw(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        if (isDone()) {
          st.msg = "🎉 验证通过！IS-IS(IPv6) 双栈零黑洞，BGP4+ 跨 AS 成功交换 IPv6 路由！";
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        } else {
          st.msg = "请先完成上方全部 3 项双栈配置修复。";
        }
        draw();
      });
    }
    draw();
  });
})();
