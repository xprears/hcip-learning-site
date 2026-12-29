/* ==========================================================================
 * 数通小白成长营 · HCIP-Core Batch B 动态图解与手把手互动实验
 * 覆盖：BGP 核心选路与路由反射器 RR、IP-Prefix/Route-Policy 防环与 PBR/MQC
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

  function bindAll(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelectorAll) return;
    var nodes = containerEl.querySelectorAll(selector);
    if (!nodes) return;
    for (var i = 0; i < nodes.length; i += 1) {
      if (nodes[i] && typeof nodes[i].addEventListener === "function") {
        (function (el) {
          el.addEventListener(eventName, function () {
            handler(el);
          });
        })(nodes[i]);
      }
    }
  }

  function bindOne(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelector) return;
    var el = containerEl.querySelector(selector);
    if (el && typeof el.addEventListener === "function") {
      el.addEventListener(eventName, function () {
        handler(el);
      });
    }
  }

  function bindStepVisualizer(containerEl, steps, buildSvgFn) {
    var current = 0;

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-step="' +
            idx +
            '">' +
            escapeHtml(s.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvgFn(current, step) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        "</span>" +
        step.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      bindOne(containerEl, '[data-act="prev"]', "click", function () {
        if (current > 0) {
          current -= 1;
          render();
        }
      });
      bindOne(containerEl, '[data-act="next"]', "click", function () {
        if (current < steps.length - 1) {
          current += 1;
          render();
        }
      });
      bindAll(containerEl, "[data-step]", "click", function (btn) {
        var idx = parseInt(btn.getAttribute("data-step"), 10);
        if (!isNaN(idx) && idx >= 0 && idx < steps.length) {
          current = idx;
          render();
        }
      });
    }

    render();
  }

  /* ========================================================================
   * 动态图解 1：viz-bgp-path-rr（BGP 邻居、选路属性 PK、IBGP 全互联 vs RR）
   * ======================================================================== */
  regViz("viz-bgp-path-rr", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. EBGP 与 IBGP",
        title: "🌐 坐着 TCP 179 专车建邻：跨国界叫 EBGP，本公司叫 IBGP",
        explain:
          "<strong>不同规矩防环：</strong>AS 65001 与外部运营商 AS 4134 / 4837 建立 <strong>EBGP</strong> 邻居（传路由时盖章 <code>AS_Path</code> 防绕回）；公司内部路由器之间建 <strong>IBGP</strong> 邻居（靠「IBGP 水平分割」防环，且边界发给 IBGP 时常需敲 <code>next-hop-local</code>）。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. Local_Pref 选出口",
        title: "🏆 出向选路 PK：电信 Local_Pref=200 ＞ 联通 Local_Pref=100，全公司统一走电信！",
        explain:
          "<strong>比拼身价标签：</strong>两家运营商都发来了 <code>203.0.113.0/24</code>。管理员把电信 R1 的 <code>Local_Pref</code> 调成 <code>200</code>（越大越优），该属性在 AS 65001 内部广而告之，于是全公司所有员工出口一致选中高速电信专线！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. AS_Path 与 MED",
        title: "📏 远距看 AS_Path（越短越优），回程诱导看 MED（越小越优）！",
        explain:
          "<strong>控制双向流量：</strong>如果 <code>PrefVal</code> 与 <code>Local_Pref</code> 打平，就比 <code>AS_Path</code> 长度（少经过几个 AS 越优）；想影响对面运营商怎么把回程包送进我家，就在出口下调希望对方优先走的 <code>MED</code> 值（默认 0，<strong>越小越优</strong>）。"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. IBGP 全互联爆炸",
        title: "🕸️ IBGP 水平分割痛点：6 台路由器竟要两两拉 15 条线（50 台要 1225 条）！",
        explain:
          "<strong>为什么连线会爆炸？</strong>因为 IBGP 铁律“从 IBGP 邻居学来的路由绝不转给另一个 IBGP 邻居”。如果只连成一条直线，中间路由就传断了！传统办法只能两两全互联 <code>n×(n-1)/2</code>，规模一大立刻崩溃。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 路由反射器 RR",
        title: "📡 路由反射器 RR 救场：只需 5 条连线全员同步，贴 Originator_ID 防环！",
        explain:
          "<strong>破局神器：</strong>把核心 <code>R3</code> 设为 <strong>RR（路由反射器）</strong>，其他 5 台设为客户机（Client）。R3 打破水平分割统一把路由反射给所有客户，并悄悄印上 <code>Originator_ID</code> 与 <code>Cluster_List</code>，又省线又绝对防环！"
      }
    ];

    function buildSvg(idx, step) {
      var isRr = idx === 4;
      var isMesh = idx === 3;
      var isLp = idx === 1;
      var isMed = idx === 2;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 286" role="img" aria-label="BGP选路属性与路由反射器RR图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isMesh ? "#f43f5e" : isRr || isLp ? "#10b981" : "#38bdf8") +
        '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        /* 左侧：BGP 双出口选路 */
        '<rect x="18" y="48" width="380" height="226" rx="12" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="32" y="68" fill="#93c5fd" font-size="11.5" font-weight="700">🏢 企业网 AS 65001（出向选路 PK）</text>' +

        /* 电信出口 */
        '<rect x="34" y="84" width="160" height="72" rx="9" fill="#1e293b" stroke="' + (isLp || idx === 0 ? "#10b981" : "#475569") + '" stroke-width="2.4" />' +
        '<text x="114" y="106" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🚀 电信出口 R1</text>' +
        '<text x="114" y="125" text-anchor="middle" fill="#6ee7b7" font-size="10.2">EBGP ↔ AS 4134</text>' +
        '<text x="114" y="143" text-anchor="middle" fill="#fcd34d" font-size="10.2">' +
        (isLp ? "Local_Pref: 200 ⭐胜!" : isMed ? "MED: 10 (回程优选)" : "PrefVal:0 | LP:100") +
        "</text>" +

        /* 联通出口 */
        '<rect x="34" y="176" width="160" height="72" rx="9" fill="#1e293b" stroke="' + (isMed ? "#f59e0b" : "#475569") + '" stroke-width="2" />' +
        '<text x="114" y="198" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">📡 联通出口 R2</text>' +
        '<text x="114" y="217" text-anchor="middle" fill="#93c5fd" font-size="10.2">EBGP ↔ AS 4837</text>' +
        '<text x="114" y="235" text-anchor="middle" fill="#cbd5e1" font-size="10.2">' +
        (isLp ? "Local_Pref: 100 (备线)" : isMed ? "MED: 200 (次选)" : "AS_Path: 4837 999") +
        "</text>" +

        /* 内部核心 R3 */
        '<rect x="242" y="128" width="138" height="76" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="311" y="152" text-anchor="middle" fill="#f8fafc" font-size="11.8" font-weight="700">🧠 内部核心 R3</text>' +
        '<text x="311" y="172" text-anchor="middle" fill="#93c5fd" font-size="10">IBGP (TCP 179)</text>' +
        '<text x="311" y="191" text-anchor="middle" fill="#6ee7b7" font-size="10" font-weight="700">' +
        (isLp ? "→ 优选电信 R1 出海!" : "→ 接收双出口路由") +
        "</text>" +

        /* 连接线 */
        '<line x1="194" y1="120" x2="242" y2="156" stroke="' + (isLp ? "#10b981" : "#38bdf8") + '" stroke-width="' + (isLp ? 4 : 2.2) + '" />' +
        '<line x1="194" y1="212" x2="242" y2="178" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />' +

        /* 右侧：IBGP 全互联 vs 路由反射器 RR */
        '<rect x="412" y="48" width="334" height="226" rx="12" fill="#111827" stroke="' + (isRr ? "#10b981" : isMesh ? "#f43f5e" : "#334155") + '" stroke-width="1.8" />' +
        '<text x="579" y="68" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (isRr ? "📡 路由反射器 RR：只需 5 条连线 ✅" : isMesh ? "🕸️ 全互联 Full-Mesh：15 条蜘蛛网!" : "📊 6 节点 IBGP 拓扑对比") +
        "</text>" +

        /* 全互联蜘蛛网连线（仅 isMesh） */
        (isMesh
          ? '<g stroke="#f43f5e" stroke-width="1.4" opacity="0.8">' +
            '<line x1="579" y1="100" x2="469" y2="150" /><line x1="579" y1="100" x2="689" y2="150" />' +
            '<line x1="579" y1="100" x2="494" y2="232" /><line x1="579" y1="100" x2="664" y2="232" />' +
            '<line x1="579" y1="100" x2="579" y2="172" />' +
            '<line x1="469" y1="150" x2="689" y2="150" /><line x1="469" y1="150" x2="494" y2="232" />' +
            '<line x1="469" y1="150" x2="664" y2="232" /><line x1="469" y1="150" x2="579" y2="172" />' +
            '<line x1="689" y1="150" x2="494" y2="232" /><line x1="689" y1="150" x2="664" y2="232" />' +
            '<line x1="689" y1="150" x2="579" y2="172" /><line x1="494" y1="232" x2="664" y2="232" />' +
            '<line x1="494" y1="232" x2="579" y2="172" /><line x1="664" y1="232" x2="579" y2="172" />' +
            "</g>"
          : '<g stroke="' + (isRr ? "#10b981" : "#475569") + '" stroke-width="' + (isRr ? 2.6 : 1.6) + '">' +
            '<line x1="579" y1="172" x2="579" y2="100" />' +
            '<line x1="579" y1="172" x2="469" y2="150" />' +
            '<line x1="579" y1="172" x2="689" y2="150" />' +
            '<line x1="579" y1="172" x2="494" y2="232" />' +
            '<line x1="579" y1="172" x2="664" y2="232" />' +
            "</g>") +

        /* 6 个路由器圆点 */
        '<circle cx="579" cy="100" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="579" y="104" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">R1</text>' +
        '<circle cx="469" cy="150" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="469" y="154" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">R2</text>' +
        '<circle cx="689" cy="150" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="689" y="154" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">R4</text>' +
        '<circle cx="494" cy="232" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="494" y="236" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">R5</text>' +
        '<circle cx="664" cy="232" r="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2" /><text x="664" y="236" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">R6</text>' +
        '<circle cx="579" cy="172" r="24" fill="' + (isRr ? "#065f46" : "#1e293b") + '" stroke="' + (isRr ? "#10b981" : "#f59e0b") + '" stroke-width="2.6" />' +
        '<text x="579" y="170" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (isRr ? "RR" : "R3") + "</text>" +
        '<text x="579" y="183" text-anchor="middle" fill="#fde68a" font-size="8.5">' + (isRr ? "反射器" : "核心") + "</text>" +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 动态图解 2：viz-route-policy-loop（IP-Prefix、双向引入防环、PBR 分流）
   * ======================================================================== */
  regViz("viz-route-policy-loop", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. IP-Prefix 精筛",
        title: "🎯 筛子对决：ACL 分不清掩码长度，IP-Prefix 精准锁死 /24！",
        explain:
          "<strong>别再拿 ACL 瞎抓路由：</strong><code>10.1.0.0/16</code>、<code>10.1.1.0/24</code>、<code>10.1.1.1/32</code> 前 16 位一模一样，ACL 会全部误抓；而 <code>ip-prefix ... 16 greater-equal 24 less-equal 24</code> 只精准放行 <code>/24</code>！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. 双向引入翻车",
        title: "🚨 双点双向引入灾难：R2 把 OSPF 导给 IS-IS，R3 又当新货倒回 OSPF！",
        explain:
          "<strong>路由回灌 + 次优死循环：</strong>R2 和 R3 同时做双向 <code>import-route</code> 且没加过滤时，原本属于 OSPF 的路由会绕一圈再被 R3 倒回 OSPF，不仅造成次优绕路，甚至在链路波动时引发全网路由震荡死循环！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. Tag 标记止环",
        title: "🏷️ 手术刀修复：R2 打上 Tag 100 红章，R3 见章直接拒收防回灌！",
        explain:
          "<strong>双保险铁律：</strong>在 <code>Route-Policy</code> 中给从 OSPF 引进来的路由盖上 <code>apply tag 100</code>；在 R3 反方向导回 OSPF 前加一条 <code>if-match tag 100 → deny</code>，自家出去的路由绝不再倒灌回来！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. PBR/MQC 分流",
        title: "🛣️ PBR 策略路由：研发部强行改走电信高速专线，访客区走便宜宽带！",
        explain:
          "<strong>高于普通路由表的调度权：</strong>虽然大家都去互联网，但 MQC <code>traffic classifier</code> 认出源 IP 是研发部后，<code>traffic behavior</code> 直接把流量重定向（<code>redirect ip-nexthop</code>）到高速电信专线！"
      }
    ];

    function buildSvg(idx, step) {
      var isPrefix = idx === 0;
      var isLoop = idx === 1;
      var isTag = idx === 2;
      var isPbr = idx === 3;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 280" role="img" aria-label="IP-Prefix与双向引入防环及PBR图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isLoop ? "#f43f5e" : isTag || isPrefix ? "#10b981" : "#38bdf8") +
        '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        (isPrefix
          ? /* IP-Prefix 对比卡片 */
            '<rect x="24" y="54" width="336" height="206" rx="12" fill="#1e293b" stroke="#f43f5e" stroke-width="2" />' +
            '<text x="192" y="82" text-anchor="middle" fill="#fda4af" font-size="13" font-weight="700">❌ 普通 ACL 2000（盲抓掩码）</text>' +
            '<text x="48" y="114" fill="#fca5a5" font-family="monospace" font-size="11.5">10.1.0.0/16   ← 被误抓! (大汇总)</text>' +
            '<text x="48" y="144" fill="#6ee7b7" font-family="monospace" font-size="11.5">10.1.1.0/24   ← 想要抓的</text>' +
            '<text x="48" y="174" fill="#fca5a5" font-family="monospace" font-size="11.5">10.1.1.1/32   ← 被误抓! (单主机)</text>' +
            '<text x="192" y="224" text-anchor="middle" fill="#cbd5e1" font-size="11">ACL 根本看不见斜杠后面的掩码长度</text>' +
            '<rect x="400" y="54" width="336" height="206" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
            '<text x="568" y="82" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">✅ IP-Prefix (16 ge 24 le 24)</text>' +
            '<text x="424" y="114" fill="#94a3b8" font-family="monospace" font-size="11.5">10.1.0.0/16   → 🚫 拒收 (掩码≠24)</text>' +
            '<text x="424" y="144" fill="#6ee7b7" font-family="monospace" font-size="11.5">10.1.1.0/24   → ✅ 精准放行!</text>' +
            '<text x="424" y="174" fill="#94a3b8" font-family="monospace" font-size="11.5">10.1.1.1/32   → 🚫 拒收 (掩码≠24)</text>' +
            '<text x="568" y="224" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">游标卡尺级精准匹配，杜绝误伤！</text>'
          : isPbr
          ? /* PBR 分流视图 */
            '<rect x="24" y="70" width="166" height="72" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="107" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 研发部</text>' +
            '<text x="107" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.5">10.10.10.0/24</text>' +
            '<rect x="24" y="174" width="166" height="72" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
            '<text x="107" y="202" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📱 访客 Wi-Fi</text>' +
            '<text x="107" y="224" text-anchor="middle" fill="#fcd34d" font-size="10.5">10.20.20.0/24</text>' +
            '<rect x="280" y="96" width="194" height="122" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
            '<text x="377" y="128" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛣️ 汇聚网关 (MQC/PBR)</text>' +
            '<text x="377" y="152" text-anchor="middle" fill="#93c5fd" font-size="10.5">优先按「源 IP」分流：</text>' +
            '<text x="377" y="174" text-anchor="middle" fill="#6ee7b7" font-size="10.2">研发 → redirect 电信专线</text>' +
            '<text x="377" y="194" text-anchor="middle" fill="#fcd34d" font-size="10.2">访客 → 默认查表走宽带</text>' +
            '<rect x="564" y="70" width="172" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="650" y="98" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🚀 电信高速专线</text>' +
            '<text x="650" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.2">下一跳: 202.100.1.1</text>' +
            '<rect x="564" y="174" width="172" height="72" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
            '<text x="650" y="202" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🌐 普通宽带出口</text>' +
            '<text x="650" y="224" text-anchor="middle" fill="#fcd34d" font-size="10.2">低成本上网通道</text>' +
            '<line x1="190" y1="106" x2="280" y2="140" stroke="#10b981" stroke-width="3.6" />' +
            '<line x1="190" y1="210" x2="280" y2="176" stroke="#f59e0b" stroke-width="3.2" />' +
            '<line x1="474" y1="140" x2="564" y2="106" stroke="#10b981" stroke-width="3.6" />' +
            '<line x1="474" y1="176" x2="564" y2="210" stroke="#f59e0b" stroke-width="3.2" />'
          : /* 双点双向引入与 Tag 止环 */
            '<rect x="24" y="64" width="190" height="186" rx="12" fill="#0b1222" stroke="#38bdf8" stroke-dasharray="5 4" />' +
            '<text x="119" y="88" text-anchor="middle" fill="#93c5fd" font-size="12.5" font-weight="700">OSPF 区域 (左网)</text>' +
            '<text x="119" y="160" text-anchor="middle" fill="#cbd5e1" font-size="11">业务网段 10.1.1.0/24</text>' +
            '<rect x="546" y="64" width="190" height="186" rx="12" fill="#0b1222" stroke="#10b981" stroke-dasharray="5 4" />' +
            '<text x="641" y="88" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">IS-IS 区域 (右网)</text>' +
            '<text x="641" y="160" text-anchor="middle" fill="#cbd5e1" font-size="11">互通骨干网</text>' +
            '<rect x="278" y="66" width="204" height="62" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
            '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔀 边界路由器 R2 (上)</text>' +
            '<text x="380" y="112" text-anchor="middle" fill="#fde68a" font-size="10.2">' + (isTag ? "导入 IS-IS 时盖章: tag 100 ✅" : "OSPF → IS-IS 双向引入") + "</text>" +
            '<rect x="278" y="186" width="204" height="62" rx="10" fill="#1e293b" stroke="' + (isLoop ? "#f43f5e" : "#10b981") + '" stroke-width="2.4" />' +
            '<text x="380" y="212" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔀 边界路由器 R3 (下)</text>' +
            '<text x="380" y="232" text-anchor="middle" fill="' + (isLoop ? "#fda4af" : "#6ee7b7") + '" font-size="10.2">' +
            (isLoop ? "❌ 把原 OSPF 路由反导回来了!" : "🛑 见 tag 100 直接 deny 止环!") +
            "</text>" +
            '<line x1="214" y1="98" x2="278" y2="98" stroke="#10b981" stroke-width="3.5" />' +
            '<line x1="482" y1="98" x2="546" y2="98" stroke="#10b981" stroke-width="3.5" />' +
            '<line x1="546" y1="216" x2="482" y2="216" stroke="' + (isLoop ? "#f43f5e" : "#64748b") + '" stroke-width="3.5" />' +
            '<line x1="278" y1="216" x2="214" y2="216" stroke="' + (isLoop ? "#f43f5e" : "#64748b") + '" stroke-width="3.5" ' + (isTag ? 'stroke-dasharray="5 5"' : "") + " />" +
            (isTag
              ? '<circle cx="246" cy="216" r="14" fill="#10b981" /><text x="246" y="220" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800">🛡</text>'
              : '<text x="380" y="160" text-anchor="middle" fill="#fda4af" font-size="13" font-weight="700">↻ 无限回灌死循环!</text>')) +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 手把手实验 1：lab-bgp-policy-rr（Local_Pref 选路 + RR 反射 + MED 诱导）
   * ======================================================================== */
  regLab("lab-bgp-policy-rr", function (containerEl, onAllMissionsDone) {
    var state = {
      lpTelecom: 100,   // 100 | 200
      rrEnabled: false,
      medTelecom: 100,  // 100 | 10
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>AS 65001 双出口 BGP 实验台：</strong>现在内部核心路由器 <code>R4/R5</code> 学不到外网路由（IBGP 水平分割阻断），而且电信与联通两条专线选路打平。请完成 3 个任务实现全网最优！",
      missions: [
        { done: false, text: "把电信出口 R1 的 Local_Pref 调到 200（高于联通 100），统一全公司出向走电信。" },
        { done: false, text: "在核心 R3 上启用路由反射器（RR），破解 IBGP 水平分割黑洞。" },
        { done: false, text: "把电信方向 MED 降到 10（小于联通 100），诱导对面回程优先走电信！" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.lpTelecom === 200;
      state.missions[1].done = state.rrEnabled;
      state.missions[2].done = state.medTelecom === 10;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var lpOk = state.lpTelecom === 200;
      var medOk = state.medTelecom === 10;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 218" role="img" aria-label="BGP双出口选路与RR实验面板">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (lpOk && state.rrEnabled && medOk ? "#064e3b" : "#1e293b") + '" stroke="' + (lpOk && state.rrEnabled && medOk ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (lpOk && state.rrEnabled && medOk
          ? "🎉 BGP 全网满分：出向走电信(LP 200) + RR 全员同步 + 回程走电信(MED 10)！"
          : "📊 体检：出向 LP " + (lpOk ? "✅" : "⚠️") + "  |  RR 反射 " + (state.rrEnabled ? "✅" : "❌黑洞") + "  |  回程 MED " + (medOk ? "✅" : "⚠️")) +
        "</text>" +

        '<rect x="18" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (lpOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="134" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🚀 出向选路 (Local_Pref)</text>' +
        '<text x="134" y="108" text-anchor="middle" fill="#93c5fd" font-size="11">电信 R1: ' + state.lpTelecom + "  |  联通 R2: 100</text>" +
        '<rect x="30" y="138" width="208" height="38" rx="8" fill="' + (lpOk ? "#065f46" : "#78350f") + '" />' +
        '<text x="134" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' + (lpOk ? "✅ 优选电信 (越大越优)" : "⚠️ 数值打平，未优先电信") + "</text>" +

        '<rect x="264" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.rrEnabled ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📡 AS 内同步 (RR 反射器)</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' + (state.rrEnabled ? "R3 已设为 RR，客户端收齐路由" : "水平分割阻断 R4/R5 学不到路由") + "</text>" +
        '<rect x="276" y="138" width="208" height="38" rx="8" fill="' + (state.rrEnabled ? "#065f46" : "#881337") + '" />' +
        '<text x="380" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' + (state.rrEnabled ? "✅ 全网免 Full-Mesh 通畅" : "❌ R4/R5 存在路由黑洞") + "</text>" +

        '<rect x="510" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (medOk ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="626" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">↩️ 回程诱导 (MED 报价)</text>' +
        '<text x="626" y="108" text-anchor="middle" fill="#93c5fd" font-size="11">电信 MED: ' + state.medTelecom + "  |  联通: 100</text>" +
        '<rect x="522" y="138" width="208" height="38" rx="8" fill="' + (medOk ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="626" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' + (medOk ? "✅ 诱导回程走电信 (越小越优)" : "⚠️ MED 偏大，未吸引回程") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为 BGP 选路调优与路由反射器 RR 配置参考",
        "[R1] route-policy SET-LP permit node 10",
        "[R1-route-policy] apply local-preference " + state.lpTelecom,
        "[R1] route-policy SET-MED permit node 10",
        "[R1-route-policy] apply cost " + state.medTelecom + "     # 华为里 apply cost 就是修改 MED！",
        "[R1] bgp 65001",
        "[R1-bgp] peer 202.100.1.1 route-policy SET-LP import",
        "[R1-bgp] peer 202.100.1.1 route-policy SET-MED export",
        "[R1-bgp] peer 10.0.0.3 next-hop-local     # 关键：防止 IBGP 下一跳不可达！",
        state.rrEnabled
          ? "[R3-bgp] peer R4-R5 reflect-client        # ✅ 开启路由反射器 RR"
          : "# [待开启] 在核心 R3 上配置 peer <client-ip> reflect-client"
      ].join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 电信 R1 的 Local_Pref</h4>" +
        '      <select data-ctrl="lp" aria-label="设置Local_Pref">' +
        '        <option value="100"' + (state.lpTelecom === 100 ? " selected" : "") + ">100 (默认，与联通打平)</option>" +
        '        <option value="200"' + (state.lpTelecom === 200 ? " selected" : "") + ">200 (调高，优先电信出向!)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 核心 R3 路由反射器 RR</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.rrEnabled ? " good" : " action") + '" data-act="rr">' +
        (state.rrEnabled ? "📡 R3 路由反射器 RR：已开启 ✅" : "📡 开启 R3 路由反射器 (Reflect-Client)") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 电信方向 MED (Cost)</h4>" +
        '      <select data-ctrl="med" aria-label="设置MED">' +
        '        <option value="100"' + (state.medTelecom === 100 ? " selected" : "") + ">100 (与联通一样大)</option>" +
        '        <option value="10"' + (state.medTelecom === 10 ? " selected" : "") + ">10 (调小，吸引回程走电信!)</option>" +
        "      </select>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为 BGP 选路与 RR 配置命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="lp"]', "change", function (el) {
        state.lpTelecom = parseInt(el.value, 10);
        state.feedbackTone = state.lpTelecom === 200 ? "ok" : "warn";
        state.feedbackHtml = state.lpTelecom === 200
          ? "✅ <strong>出向选路锁定电信！</strong><code>Local_Pref = 200</code> 会在整个 AS 65001 内部传播，所有员工访问外网一致优选电信 R1。"
          : "⚠️ 电信 Local_Pref 退回默认 100，和联通打平了。";
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="rr"]', "click", function () {
        state.rrEnabled = !state.rrEnabled;
        state.feedbackTone = state.rrEnabled ? "ok" : "err";
        state.feedbackHtml = state.rrEnabled
          ? "✅ <strong>IBGP 黑洞彻底修复！</strong>R3 作为 RR 合法打破水平分割，同时携带 <code>Originator_ID</code> 与 <code>Cluster_List</code> 防环，R4/R5 瞬间收齐全部外网路由！"
          : "❌ 关闭 RR 后，IBGP 水平分割再次拦住路由转发，R4/R5 变回孤岛。";
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-ctrl="med"]', "change", function (el) {
        state.medTelecom = parseInt(el.value, 10);
        state.feedbackTone = state.medTelecom === 10 ? "ok" : "warn";
        state.feedbackHtml = state.medTelecom === 10
          ? "✅ <strong>回程诱导生效！</strong>记住黄金口诀：<code>Local_Pref</code> 越大越优，而 <code>MED</code> <strong>越小越优</strong>（华为命令行里叫 <code>apply cost</code>）！"
          : "⚠️ MED 数值仍偏大，对面运营商不会优先选电信回程。";
        checkCompletion();
        render();
      });
    }

    render();
  });

  /* ========================================================================
   * 手把手实验 2：lab-prefix-pbr-control（IP-Prefix + Tag防环 + MQC/PBR）
   * ======================================================================== */
  regLab("lab-prefix-pbr-control", function (containerEl, onAllMissionsDone) {
    var state = {
      matcher: "acl",       // "acl" | "prefix-loose" | "prefix-exact"
      tagFilter: false,
      pbrMode: "normal",    // "normal" | "mqc-pbr"
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>园区路由与流量手术台：</strong>当前同时存在 3 个问题：① 路由筛选用了 ACL 误伤了 `/16` 和 `/32`；② OSPF⇄IS-IS 双向引入正在回灌震荡；③ 研发部还在挤普通宽带。请逐个动手修复！",
      missions: [
        { done: false, text: "改用 IP-Prefix 精确匹配 10.1.0.0/16 下的 /24 路由（ge 24 le 24）。" },
        { done: false, text: "启用 Tag 100 过滤 + 优先级纠偏，切断双点双向引入回灌环路。" },
        { done: false, text: "启用 MQC / PBR 策略路由，让研发部强行改走电信高速专线！" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.matcher === "prefix-exact";
      state.missions[1].done = state.tagFilter;
      state.missions[2].done = state.pbrMode === "mqc-pbr";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var mOk = state.matcher === "prefix-exact";
      var pOk = state.pbrMode === "mqc-pbr";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 218" role="img" aria-label="IP-Prefix与双向引入防环及PBR实验图">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (mOk && state.tagFilter && pOk ? "#064e3b" : "#1e293b") + '" stroke="' + (mOk && state.tagFilter && pOk ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (mOk && state.tagFilter && pOk
          ? "🎉 精准掌控全网流量：/24 精筛 + 零引入环路 + 研发直走电信专线！"
          : "📊 诊断：路由筛子 " + (mOk ? "✅" : "⚠️误抓") + "  |  双向防环 " + (state.tagFilter ? "✅" : "❌回灌中") + "  |  PBR分流 " + (pOk ? "✅" : "⚠️未开启")) +
        "</text>" +

        '<rect x="18" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (mOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="134" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🎯 路由匹配筛子</text>' +
        '<text x="134" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.4">' +
        (mOk ? "IP-Prefix 16 ge 24 le 24" : state.matcher === "acl" ? "ACL 2000 (无法卡掩码!)" : "IP-Prefix 16 (没写 ge/le!)") +
        "</text>" +
        '<rect x="30" y="138" width="208" height="38" rx="8" fill="' + (mOk ? "#065f46" : "#78350f") + '" />' +
        '<text x="134" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (mOk ? "✅ 只放 /24，零误伤" : "⚠️ 误抓 /16 或 /32 路由") + "</text>" +

        '<rect x="264" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.tagFilter ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔄 双点双向防环</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (state.tagFilter ? "Tag 100 拦截 + Preference 调优" : "R2→R3→OSPF 正在无限回灌!") + "</text>" +
        '<rect x="276" y="138" width="208" height="38" rx="8" fill="' + (state.tagFilter ? "#065f46" : "#881337") + '" />' +
        '<text x="380" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (state.tagFilter ? "✅ 无环无次优路径" : "🚨 路由震荡/次优绕远") + "</text>" +

        '<rect x="510" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (pOk ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="626" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛣️ 研发部专线分流</text>' +
        '<text x="626" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (pOk ? "MQC: redirect 202.100.1.1" : "普通路由表（全员挤宽带）") + "</text>" +
        '<rect x="522" y="138" width="208" height="38" rx="8" fill="' + (pOk ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="626" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (pOk ? "✅ 研发走专线 · 访客走宽带" : "⏳ 待启用 PBR/MQC") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为 IP-Prefix、Route-Policy Tag 防环与 MQC 策略路由参考",
        state.matcher === "prefix-exact"
          ? "[R2] ip ip-prefix DEPT-24 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24"
          : "# [待优化] 请使用带 greater-equal 24 less-equal 24 的 IP-Prefix",
        state.tagFilter
          ? "[R2-route-policy] apply tag 100   # R3 上: if-match tag 100 → deny 阻断回灌！"
          : "# [高危] 双向引入未配 Tag 过滤，存在回灌环路！",
        state.pbrMode === "mqc-pbr"
          ? "[GW] traffic classifier C-RD\n[GW-classifier-C-RD] if-match acl 3010\n[GW] traffic behavior B-TELECOM\n[GW-behavior-B-TELECOM] redirect ip-nexthop 202.100.1.1\n[GW] traffic policy P-OUT\n[GW-trafficpolicy-P-OUT] classifier C-RD behavior B-TELECOM"
          : "# [待开启] MQC/PBR 策略路由未下发至内网入接口"
      ].join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 路由匹配工具</h4>" +
        '      <select data-ctrl="matcher" aria-label="选择路由匹配工具">' +
        '        <option value="acl"' + (state.matcher === "acl" ? " selected" : "") + ">普通 ACL 2000（易误抓）</option>" +
        '        <option value="prefix-loose"' + (state.matcher === "prefix-loose" ? " selected" : "") + ">IP-Prefix 10.1.0.0 16（缺 ge/le）</option>" +
        '        <option value="prefix-exact"' + (state.matcher === "prefix-exact" ? " selected" : "") + ">IP-Prefix 16 ge 24 le 24（精准!）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 双点双向防环</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.tagFilter ? " good" : " action") + '" data-act="tag">' +
        (state.tagFilter ? "🏷️ Tag 100 防回灌已启用 ✅" : "🏷️ 启用 Tag 100 标记与过滤") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ PBR / MQC 专线分流</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.pbrMode === "mqc-pbr" ? " good" : " action") + '" data-act="pbr">' +
        (state.pbrMode === "mqc-pbr" ? "🛣️ MQC 重定向已启用 ✅" : "🛣️ 开启 MQC 让研发走电信专线") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为 IP-Prefix / Route-Policy / MQC 命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="matcher"]', "change", function (el) {
        state.matcher = el.value;
        if (el.value === "prefix-exact") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>游标卡尺精准匹配！</strong>只有前 16 位匹配 <code>10.1</code> 且掩码长度刚好为 <code>/24</code> 的路由会被放行，<code>/16</code> 汇总和 <code>/32</code> 主机路由统统拒之门外！";
        } else if (el.value === "prefix-loose") {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ <strong>还差一步：</strong>不写 <code>greater-equal</code> / <code>less-equal</code> 时，它只会严格匹配 <code>10.1.0.0/16</code> 这一条汇总路由，漏掉了下面的 <code>/24</code>！";
        } else {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>老坑提醒：</strong>普通 ACL 无法区分掩码长度，会把 <code>/16</code>、<code>/24</code>、<code>/32</code> 全部一锅端误抓！";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="tag"]', "click", function () {
        state.tagFilter = !state.tagFilter;
        state.feedbackTone = state.tagFilter ? "ok" : "err";
        state.feedbackHtml = state.tagFilter
          ? "✅ <strong>环路切断！</strong>R2 引入时贴 <code>tag 100</code>，R3 反方向看到 <code>tag 100</code> 直接 <code>deny</code>，再配合优先级调整彻底消除次优路径！"
          : "🚨 关闭 Tag 过滤后，双点双向引入的路由回灌风险瞬间回归！";
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="pbr"]', "click", function () {
        state.pbrMode = state.pbrMode === "mqc-pbr" ? "normal" : "mqc-pbr";
        state.feedbackTone = state.pbrMode === "mqc-pbr" ? "ok" : "warn";
        state.feedbackHtml = state.pbrMode === "mqc-pbr"
          ? "🚀 <strong>MQC 策略路由生效！</strong>优先级高于普通路由表：研发部流量命中 <code>classifier</code> 后被直接 <code>redirect</code> 上高速电信专线，访客区仍走普通宽带！"
          : "⚠️ 已关闭 PBR/MQC，所有部门重新共用默认路由表挤宽带。";
        checkCompletion();
        render();
      });
    }

    render();
  });
})();
