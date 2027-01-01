/* ==========================================================================
 * 数通小白成长营 · 阶段一 HCIA-Datacom V2.0 第 7/8 章（WP-04）互动组件
 * 注册组件：
 *   - viz-hcia-7-1-snmp-netconf   / lab-hcia-7-1-snmp-netconf
 *   - viz-hcia-7-2-paramiko-troubleshoot / lab-hcia-7-2-paramiko-troubleshoot
 *   - viz-hcia-8-1-campus-3tier   / lab-hcia-8-1-campus-3tier
 *   - viz-hcia-8-2-dc-spine-leaf  / lab-hcia-8-2-dc-spine-leaf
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
    var prev = containerEl.querySelector('[data-act="prev"]');
    var next = containerEl.querySelector('[data-act="next"]');
    if (prev) prev.addEventListener("click", function () { if (current > 0) onChange(current - 1); });
    if (next) next.addEventListener("click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * 7-1 图解：viz-hcia-7-1-snmp-netconf（5 步）
   * ======================================================================== */
  regViz("viz-hcia-7-1-snmp-netconf", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 手工痛点",
        explain: "<strong>100 台设备怎么管？</strong>如果靠工程师搬小板凳一台台插 Console 线看 CPU、看端口、改 VLAN，查完一圈天都黑了！必须引入集中网管监控与自动化配置协议。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. SNMP 监控",
        explain: "<strong>SNMP（UDP 161 查 / 162 报警）：</strong>网管大屏定时拿数字编号 <code>OID</code> 问询 CPU 与流量；端口一断设备立刻发 <strong>Trap</strong> 报警。生产环境务必开启加密的 <strong>SNMPv3</strong>！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. YANG 图纸",
        explain: "<strong>YANG 统一数据模型：</strong>提前画死接口名、IP 地址、开关状态的树形规范，不管是哪家厂商设备，都能按同一张模板生成整齐的 <strong>XML</strong> 或 <strong>JSON</strong>。"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. NETCONF",
        explain: "<strong>NETCONF（SSH 830 · XML）：</strong>专为安全批量下发配置而生！最大绝招是<strong>先核验、Commit 生效；只要错 1 条，整包自动 Rollback 回滚原样</strong>。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. RESTCONF",
        explain: "<strong>RESTCONF（HTTPS 443 · JSON）：</strong>把 YANG 模型搬到网页开发者最爱的 HTTPS 接口上，用 <code>GET/POST/PUT/DELETE</code> 轻松对接云平台与网页后台！"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="手工巡检100台设备的痛点">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="38" text-anchor="middle" fill="#fca5a5" font-size="13.5" font-weight="700">😫 痛点：100 台交换机/路由器，人工挨台登录根本管不过来！</text>' +
          '<rect x="44" y="76" width="160" height="106" rx="12" fill="#450a0a" stroke="#ef4444" stroke-width="2" />' +
          '<text x="124" y="114" text-anchor="middle" fill="#fecaca" font-size="14" font-weight="700">🏃 小王运维</text>' +
          '<text x="124" y="138" text-anchor="middle" fill="#fca5a5" font-size="11">背着笔记本跑机房</text>' +
          '<text x="124" y="158" text-anchor="middle" fill="#fca5a5" font-size="10.5">手敲 100 遍易手滑!</text>' +
          '<line x1="204" y1="100" x2="310" y2="82" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4" />' +
          '<line x1="204" y1="128" x2="310" y2="128" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4" />' +
          '<line x1="204" y1="156" x2="310" y2="174" stroke="#ef4444" stroke-width="2" stroke-dasharray="5 4" />' +
          '<rect x="314" y="62" width="128" height="38" rx="8" fill="#1e293b" stroke="#64748b" />' +
          '<text x="378" y="85" text-anchor="middle" fill="#e2e8f0" font-size="12">SW-01 (已查)</text>' +
          '<rect x="314" y="110" width="128" height="38" rx="8" fill="#1e293b" stroke="#64748b" />' +
          '<text x="378" y="133" text-anchor="middle" fill="#e2e8f0" font-size="12">SW-02 (敲错!)</text>' +
          '<rect x="314" y="158" width="128" height="38" rx="8" fill="#1e293b" stroke="#64748b" />' +
          '<text x="378" y="181" text-anchor="middle" fill="#e2e8f0" font-size="12">SW-03 ... 100</text>' +
          '<rect x="478" y="76" width="234" height="106" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="595" y="106" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">🎯 我们急需两类帮手</text>' +
          '<text x="595" y="130" text-anchor="middle" fill="#e2e8f0" font-size="11">① 盯状态/收报警 → SNMPv3</text>' +
          '<text x="595" y="152" text-anchor="middle" fill="#6ee7b7" font-size="11">② 批量改配置 → YANG +</text>' +
          '<text x="595" y="168" text-anchor="middle" fill="#6ee7b7" font-size="11">NETCONF / RESTCONF</text>' +
          "</svg>"
        );
      }
      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="SNMP 轮询与 Trap 告警">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="38" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">📡 SNMP：OID 数字查表（UDP 161）+ Trap 主动按铃（UDP 162）</text>' +
          '<rect x="44" y="72" width="184" height="114" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="136" y="104" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🖥️ 网管大屏 NMS</text>' +
          '<text x="136" y="128" text-anchor="middle" fill="#38bdf8" font-size="11">定时轮询 CPU / 流量</text>' +
          '<text x="136" y="150" text-anchor="middle" fill="#6ee7b7" font-size="11">推荐加密 SNMPv3 🔒</text>' +
          '<line x1="228" y1="108" x2="516" y2="108" stroke="#38bdf8" stroke-width="3.2" />' +
          '<polygon points="516,102 530,108 516,114" fill="#38bdf8" />' +
          '<rect x="268" y="78" width="212" height="24" rx="12" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="374" y="94" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">UDP 161 · GET OID 1.3.6.1...</text>' +
          '<line x1="530" y1="156" x2="242" y2="156" stroke="#f59e0b" stroke-width="3.2" stroke-dasharray="7 4" />' +
          '<polygon points="242,150 228,156 242,162" fill="#f59e0b" />' +
          '<rect x="264" y="164" width="220" height="24" rx="12" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="374" y="180" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">UDP 162 · 🔔 Trap: GE0/0/1 断了!</text>' +
          '<rect x="530" y="72" width="184" height="114" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="622" y="104" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 交换机 Agent</text>' +
          '<text x="622" y="128" text-anchor="middle" fill="#cbd5e1" font-size="11">内置 MIB 体检库</text>' +
          '<text x="622" y="150" text-anchor="middle" fill="#94a3b8" font-size="10.5">强监控 · 弱批量回滚</text>' +
          "</svg>"
        );
      }
      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="YANG 数据模型树形结构">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#c4b5fd" font-size="13.5" font-weight="700">📐 YANG 数据模型：所有厂商共用一张「标准登记表图纸」</text>' +
          '<rect x="38" y="54" width="320" height="168" rx="10" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="58" y="78" fill="#ddd6fe" font-size="12" font-weight="700">🌳 YANG 模型树</text>' +
          '<rect x="64" y="92" width="248" height="26" rx="6" fill="#2e1065" stroke="#8b5cf6" />' +
          '<text x="78" y="109" fill="#f5f3ff" font-size="11" font-weight="700">module: interfaces</text>' +
          '<rect x="84" y="126" width="240" height="24" rx="6" fill="#0f172a" stroke="#38bdf8" />' +
          '<text x="96" y="142" fill="#7dd3fc" font-size="10.8">├─ name: string (GE0/0/1)</text>' +
          '<rect x="84" y="156" width="240" height="24" rx="6" fill="#0f172a" stroke="#10b981" />' +
          '<text x="96" y="172" fill="#6ee7b7" font-size="10.8">├─ ip: ipv4 (10.0.1.1)</text>' +
          '<rect x="84" y="186" width="240" height="24" rx="6" fill="#0f172a" stroke="#f59e0b" />' +
          '<text x="96" y="202" fill="#fde68a" font-size="10.8">└─ enabled: boolean (true)</text>' +
          '<line x1="364" y1="106" x2="404" y2="106" stroke="#38bdf8" stroke-width="3" />' +
          '<polygon points="404,100 416,106 404,112" fill="#38bdf8" />' +
          '<line x1="364" y1="176" x2="404" y2="176" stroke="#10b981" stroke-width="3" />' +
          '<polygon points="404,170 416,176 404,182" fill="#10b981" />' +
          '<rect x="422" y="56" width="300" height="78" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8" />' +
          '<text x="440" y="77" fill="#38bdf8" font-size="11.5" font-weight="700">📄 XML → 交给 NETCONF (SSH 830)</text>' +
          '<text x="440" y="99" fill="#cbd5e1" font-size="10.5" font-family="monospace">&lt;interface&gt;&lt;name&gt;GE0/0/1&lt;/name&gt;</text>' +
          '<text x="440" y="116" fill="#6ee7b7" font-size="10.5" font-family="monospace">  &lt;enabled&gt;true&lt;/enabled&gt;&lt;/interface&gt;</text>' +
          '<rect x="422" y="144" width="300" height="78" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="440" y="165" fill="#6ee7b7" font-size="11.5" font-weight="700">📦 JSON → 交给 RESTCONF (HTTPS 443)</text>' +
          '<text x="440" y="187" fill="#cbd5e1" font-size="10.5" font-family="monospace">{ "name": "GE0/0/1",</text>' +
          '<text x="440" y="204" fill="#fde68a" font-size="10.5" font-family="monospace">  "ip": "10.0.1.1", "enabled": true }</text>' +
          "</svg>"
        );
      }
      if (idx === 3) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="NETCONF 事务级提交与自动回滚">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="38" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">🔒 NETCONF（SSH 830 · XML）：事务级核验，错 1 条整包自动回滚！</text>' +
          '<rect x="38" y="84" width="150" height="92" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="113" y="122" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">1. 下发 XML</text>' +
          '<text x="113" y="144" text-anchor="middle" fill="#7dd3fc" font-size="10.5">进 candidate 草稿库</text>' +
          '<line x1="188" y1="130" x2="232" y2="130" stroke="#38bdf8" stroke-width="3" />' +
          '<polygon points="232,124 244,130 232,136" fill="#38bdf8" />' +
          '<rect x="246" y="84" width="160" height="92" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="326" y="122" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">2. 整批校验</text>' +
          '<text x="326" y="144" text-anchor="middle" fill="#cbd5e1" font-size="10.5">语法/冲突全检查</text>' +
          '<line x1="406" y1="108" x2="466" y2="88" stroke="#10b981" stroke-width="3" />' +
          '<polygon points="464,82 478,84 468,94" fill="#10b981" />' +
          '<line x1="406" y1="152" x2="466" y2="174" stroke="#ef4444" stroke-width="3" />' +
          '<polygon points="468,168 478,178 464,180" fill="#ef4444" />' +
          '<rect x="480" y="58" width="242" height="58" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="601" y="83" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="700">✅ 全部合格 → Commit 生效</text>' +
          '<text x="601" y="102" text-anchor="middle" fill="#6ee7b7" font-size="10.5">40 台设备配置 100% 一致</text>' +
          '<rect x="480" y="142" width="242" height="58" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="2" />' +
          '<text x="601" y="167" text-anchor="middle" fill="#fecaca" font-size="12" font-weight="700">❌ 有 1 条出错 → Rollback</text>' +
          '<text x="601" y="186" text-anchor="middle" fill="#fca5a5" font-size="10.5">整包自动撤回原样，绝不半残!</text>' +
          "</svg>"
        );
      }
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="RESTCONF 云管 HTTPS JSON API">' +
        '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="38" text-anchor="middle" fill="#6ee7b7" font-size="13.5" font-weight="700">🌐 RESTCONF（HTTPS 443 · JSON）：像调网页接口一样管网络设备</text>' +
        '<rect x="44" y="74" width="184" height="114" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.4" />' +
        '<text x="136" y="108" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">💻 网页云管平台</text>' +
        '<text x="136" y="132" text-anchor="middle" fill="#a7f3d0" font-size="11">前端 / 运维后台 API</text>' +
        '<text x="136" y="154" text-anchor="middle" fill="#cbd5e1" font-size="10.5">轻巧 JSON · 零门槛对接</text>' +
        '<line x1="228" y1="130" x2="516" y2="130" stroke="#10b981" stroke-width="3.6" />' +
        '<polygon points="516,124 530,130 516,136" fill="#10b981" />' +
        '<rect x="256" y="84" width="236" height="36" rx="10" fill="#064e3b" stroke="#10b981" />' +
        '<text x="374" y="106" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">HTTPS 443 · GET / POST / PUT / DELETE</text>' +
        '<rect x="266" y="142" width="216" height="34" rx="8" fill="#0f172a" stroke="#334155" />' +
        '<text x="374" y="163" text-anchor="middle" fill="#fde68a" font-size="10.5" font-family="monospace">{"enabled": true}</text>' +
        '<rect x="530" y="74" width="184" height="114" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="622" y="108" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 YunShan OS</text>' +
        '<text x="622" y="132" text-anchor="middle" fill="#7dd3fc" font-size="11">遵循统一 YANG 模型</text>' +
        '<text x="622" y="154" text-anchor="middle" fill="#cbd5e1" font-size="10.5">返回标准状态码 200 OK</text>' +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (nextIdx) {
        current = nextIdx;
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 7-1 实验：lab-hcia-7-1-snmp-netconf
   * ======================================================================== */
  regLab("lab-hcia-7-1-snmp-netconf", function (containerEl, onAllMissionsDone) {
    var st = {
      s1: "snmpv2c",
      s2: "snmpv3",
      s3: "telnet",
      feedbackTone: "",
      feedbackHtml: "请为下方 3 个真实运维需求分别选出最合适的协议，然后点击「验证架构选型」。",
      cliOpen: false,
      allNotified: false,
      missions: [
        { text: "任务 1：为「实时盯 100 台 CPU 温度与断口报警」选出安全协议", done: false },
        { text: "任务 2：为「批量下发配置且出错自动整包回滚」选出事务协议", done: false },
        { text: "任务 3：为「网页云管后台提供轻量 JSON 接口」选出 REST 协议", done: false }
      ]
    };

    function check() {
      var msgs = [];
      st.missions[0].done = st.s1 === "snmpv3";
      st.missions[1].done = st.s2 === "netconf";
      st.missions[2].done = st.s3 === "restconf";

      if (st.s1 === "snmpv2c") msgs.push("⚠️ 需求 1：SNMPv2c 用明文团体名传数据，生产网易泄密，请升级为加密的 **SNMPv3**！");
      else if (st.s1 !== "snmpv3") msgs.push("⚠️ 需求 1：盯 CPU 指标和主动断口 Trap 报警最擅长的是 **SNMPv3**（UDP 161/162）。");

      if (st.s2 !== "netconf") msgs.push("⚠️ 需求 2：需要「先核验再 Commit、出错整包自动 Rollback 回滚」，请选 **NETCONF + YANG**（SSH 830）！");

      if (st.s3 === "telnet") msgs.push("❌ 需求 3：Telnet 是明文命令行，根本不是给网页后台调用的 JSON API！请选 **RESTCONF + YANG**。");
      else if (st.s3 !== "restconf") msgs.push("⚠️ 需求 3：网页平台最爱 HTTPS 443 + JSON 轻接口，请选 **RESTCONF + YANG**！");

      var allOk = st.missions[0].done && st.missions[1].done && st.missions[2].done;
      if (allOk) {
        st.feedbackTone = "ok";
        st.feedbackHtml = "🎉 <strong>满分架构师！</strong>SNMPv3 盯状态报警、NETCONF 事务级保安全、RESTCONF 对接云平台 JSON API——三大网管协议分工拿捏得死死的！";
        if (!st.allNotified) {
          st.allNotified = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
      } else {
        st.feedbackTone = "warn";
        st.feedbackHtml = msgs.join("<br/>");
      }
      render();
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) st.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(st.missions) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 盯 100 台 CPU 与断口 Trap 报警</h4>' +
        '<select data-k="s1" aria-label="需求1协议">' +
        '<option value="snmpv2c"' + (st.s1 === "snmpv2c" ? " selected" : "") + ">SNMPv2c (明文团体名)</option>" +
        '<option value="snmpv3"' + (st.s1 === "snmpv3" ? " selected" : "") + ">SNMPv3 (认证+加密 · UDP 161/162)</option>" +
        '<option value="telnet"' + (st.s1 === "telnet" ? " selected" : "") + ">Telnet (TCP 23)</option>" +
        "</select></div>" +
        '<div class="lab-ctrl-card"><h4>② 批量下发配置 + 出错整包回滚</h4>' +
        '<select data-k="s2" aria-label="需求2协议">' +
        '<option value="snmpv3"' + (st.s2 === "snmpv3" ? " selected" : "") + ">SNMPv3 (监控为主)</option>" +
        '<option value="netconf"' + (st.s2 === "netconf" ? " selected" : "") + ">NETCONF + YANG (SSH 830 · XML)</option>" +
        '<option value="dhcp"' + (st.s2 === "dhcp" ? " selected" : "") + ">DHCP (自动发 IP)</option>" +
        "</select></div>" +
        '<div class="lab-ctrl-card"><h4>③ 给网页云管提供轻量 JSON API</h4>' +
        '<select data-k="s3" aria-label="需求3协议">' +
        '<option value="telnet"' + (st.s3 === "telnet" ? " selected" : "") + ">Telnet (明文命令行)</option>" +
        '<option value="snmpv3"' + (st.s3 === "snmpv3" ? " selected" : "") + ">SNMPv3 (OID 数字串)</option>" +
        '<option value="restconf"' + (st.s3 === "restconf" ? " selected" : "") + ">RESTCONF + YANG (HTTPS 443 · JSON)</option>" +
        "</select></div>" +
        '</div><div style="margin-top:12px;"><button type="button" class="lab-ctrl-btn action" data-act="verify">✅ 验证架构选型</button></div></div>' +
        '<div class="lab-feedback' + (st.feedbackTone ? " " + st.feedbackTone : "") + '">' + formatRichInline(st.feedbackHtml).replace(/&lt;br\/&gt;/g, "<br/>").replace(/&lt;strong&gt;/g, "<strong>").replace(/&lt;\/strong&gt;/g, "</strong>") + "</div>" +
        '<details class="cli-details"' + (st.cliOpen ? " open" : "") + ">" +
        "<summary>👀 展开华为 YunShan OS 开启 SNMPv3 &amp; NETCONF 参考命令</summary>" +
        '<pre class="cli-pre">[SW1] snmp-agent sys-info version v3\n[SW1] snmp-agent target-host trap address udp-domain 10.0.100.200 params securityname ops v3 privacy\n[SW1] snetconf server enable\n[SW1] commit</pre>' +
        "</details>";

      var sels = containerEl.querySelectorAll("select[data-k]");
      for (var i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            st[sel.getAttribute("data-k")] = sel.value;
          });
        })(sels[i]);
      }
      var btn = containerEl.querySelector('[data-act="verify"]');
      if (btn) btn.addEventListener("click", check);
    }
    render();
  });

  /* ========================================================================
   * 7-2 图解：viz-hcia-7-2-paramiko-troubleshoot（5 步）
   * ======================================================================== */
  regViz("viz-hcia-7-2-paramiko-troubleshoot", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 淘汰 telnetlib",
        explain: "<strong>为什么不能再用 <code>telnetlib</code>？</strong>它走明文 TCP 23，账号密码在网线里裸奔易被抓包窃听，而且 Python 3.13 已正式移除！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. Paramiko 巡检",
        explain: "<strong>HCIA V2.0 新标准：<code>Python + Paramiko</code>！</strong>走加密 <strong>SSH（TCP 22）</strong>，一个 <code>for</code> 循环几秒钟安全巡检 50 台交换机。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 排障①② 链路与IP",
        explain: "<strong>遇断网先看最底层：</strong>① <code>display interface brief</code> 确认端口双 <code>up</code>（不是 <code>admin down</code>）；② 检查 IP 与默认网关没变 <code>169.254.x.x</code> 且同网段。"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 排障③ 分段 Ping",
        explain: "<strong>由近到远分段 Ping：</strong>先 <code>127.0.0.1</code>（验本机）→ 再 <code>默认网关</code>（验到路由器这段）→ 最后 <code>目标 IP</code>！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 排障④⑤ Tracert",
        explain: "<strong>精准揪出断点：</strong>Ping 通网关但 Ping 不通远端时，敲 <code>tracert 目标IP</code> 逐跳查停在哪台路由；IP 通但域名打不开就查 <strong>DNS</strong>！"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="明文 telnetlib 抓包泄密警示">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="38" text-anchor="middle" fill="#fca5a5" font-size="13.5" font-weight="700">❌ 老版 telnetlib (TCP 23)：密码明文裸奔，Python 3.13 已移除！</text>' +
          '<rect x="44" y="78" width="170" height="96" rx="10" fill="#1e293b" stroke="#ef4444" stroke-width="2" />' +
          '<text x="129" y="118" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="700">运维脚本</text>' +
          '<text x="129" y="140" text-anchor="middle" fill="#fca5a5" font-size="11">import telnetlib</text>' +
          '<line x1="214" y1="126" x2="532" y2="126" stroke="#ef4444" stroke-width="3.6" stroke-dasharray="8 5" />' +
          '<rect x="260" y="78" width="230" height="36" rx="10" fill="#450a0a" stroke="#ef4444" />' +
          '<text x="375" y="100" text-anchor="middle" fill="#fecaca" font-size="11.5" font-weight="700">👁️ 抓包看到: Huawei@123 !</text>' +
          '<rect x="304" y="142" width="142" height="30" rx="8" fill="#7f1d1d" />' +
          '<text x="375" y="161" text-anchor="middle" fill="#fee2e2" font-size="11" font-weight="700">🕵️ 黑客偷听成功!</text>' +
          '<rect x="536" y="78" width="176" height="96" rx="10" fill="#1e293b" stroke="#ef4444" stroke-width="2" />' +
          '<text x="624" y="118" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">SW1 (TCP 23)</text>' +
          '<text x="624" y="140" text-anchor="middle" fill="#fca5a5" font-size="11">无加密风险极高</text>' +
          "</svg>"
        );
      }
      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Python Paramiko 加密批量巡检">' +
          '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="38" text-anchor="middle" fill="#6ee7b7" font-size="13.5" font-weight="700">✅ HCIA V2.0：Python + Paramiko 走加密 SSH (TCP 22) 批量巡检</text>' +
          '<rect x="36" y="64" width="234" height="126" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="153" y="88" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🐍 运维机 Paramiko</text>' +
          '<text x="50" y="114" fill="#7dd3fc" font-size="10.5" font-family="monospace">ssh = paramiko.SSHClient()</text>' +
          '<text x="50" y="134" fill="#6ee7b7" font-size="10.5" font-family="monospace">for ip in [sw1, sw2, sw3]:</text>' +
          '<text x="58" y="154" fill="#fde68a" font-size="10.5" font-family="monospace">connect(ip, port=22)</text>' +
          '<text x="153" y="176" text-anchor="middle" fill="#10b981" font-size="10.5" font-weight="700">🔒 全程密文 · 3 秒收工</text>' +
          '<line x1="270" y1="92" x2="508" y2="78" stroke="#10b981" stroke-width="3" />' +
          '<line x1="270" y1="126" x2="508" y2="126" stroke="#10b981" stroke-width="3" />' +
          '<line x1="270" y1="160" x2="508" y2="174" stroke="#10b981" stroke-width="3" />' +
          '<rect x="332" y="113" width="122" height="26" rx="12" fill="#064e3b" stroke="#10b981" />' +
          '<text x="393" y="130" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">🔐 SSH TCP 22</text>' +
          '<rect x="510" y="58" width="210" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="615" y="81" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">SW1 · 已回传 version ✅</text>' +
          '<rect x="510" y="107" width="210" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="615" y="130" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">SW2 · 已回传 version ✅</text>' +
          '<rect x="510" y="156" width="210" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="615" y="179" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">SW3 · 已回传 version ✅</text>' +
          "</svg>"
        );
      }
      var active = idx === 2 ? 1 : idx === 3 ? 2 : 3;
      function box(x, label, sub, hi, color) {
        return (
          '<rect x="' + x + '" y="76" width="124" height="106" rx="10" fill="#1e293b" stroke="' + (hi ? color : "#475569") + '" stroke-width="' + (hi ? "3" : "1.8") + '" />' +
          '<text x="' + (x + 62) + '" y="114" text-anchor="middle" fill="' + (hi ? "#f8fafc" : "#94a3b8") + '" font-size="12" font-weight="700">' + label + "</text>" +
          '<text x="' + (x + 62) + '" y="138" text-anchor="middle" fill="' + (hi ? color : "#64748b") + '" font-size="10.2">' + sub + "</text>"
        );
      }
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="新手五步结构化排障流程图">' +
        '<rect x="14" y="12" width="732" height="226" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="38" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">🩺 新手五步排障法：从物理底层一路查到应用层，绝不瞎重启！</text>' +
        box(32, "① 查物理", "端口双 up?", active === 1, "#38bdf8") +
        '<text x="164" y="134" fill="#64748b" font-size="16">→</text>' +
        box(176, "② 查 IP", "网关对不对?", active === 1, "#38bdf8") +
        '<text x="308" y="134" fill="#64748b" font-size="16">→</text>' +
        box(320, "③ 分段 Ping", "127→网关→目标", active === 2, "#10b981") +
        '<text x="452" y="134" fill="#64748b" font-size="16">→</text>' +
        box(464, "④ Tracert", "揪出断点跳", active === 3, "#f59e0b") +
        '<text x="596" y="134" fill="#64748b" font-size="16">→</text>' +
        box(608, "⑤ 策略/DNS", "路由/ACL/NAT", active === 3, "#a78bfa") +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (nextIdx) {
        current = nextIdx;
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 7-2 实验：lab-hcia-7-2-paramiko-troubleshoot
   * ======================================================================== */
  regLab("lab-hcia-7-2-paramiko-troubleshoot", function (containerEl, onAllMissionsDone) {
    var st = {
      lib: "telnetlib",
      port: "23",
      scriptOk: false,
      portUp: false,
      gw: "192.168.20.1",
      tracertOk: false,
      cliOpen: false,
      allNotified: false,
      feedbackTone: "",
      feedbackHtml: "请完成 4 步实战：① 把巡检脚本升级为 Paramiko + SSH 22；② 开启 SW1 端口；③ 修正 PC 默认网关；④ 跑通 Tracert 10.1.1.100！",
      missions: [
        { text: "任务 1：将自动化脚本库改为 `paramiko`、端口改为 `22` 并测试运行", done: false },
        { text: "任务 2：执行 `undo shutdown` 恢复 `SW1 GE0/0/1` 端口为 UP", done: false },
        { text: "任务 3：修正 PC 默认网关为 `192.168.10.1`", done: false },
        { text: "任务 4：执行 `tracert 10.1.1.100` 验证全程 2 跳贯通", done: false }
      ]
    };

    function checkDone() {
      var all = st.missions.every(function (m) { return m.done; });
      if (all && !st.allNotified) {
        st.allNotified = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) st.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(st.missions) +
        '<div class="lab-box">' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 补全 Python 加密巡检脚本</h4>' +
        '<select data-k="lib" aria-label="Python库">' +
        '<option value="telnetlib"' + (st.lib === "telnetlib" ? " selected" : "") + ">import telnetlib (老旧明文)</option>" +
        '<option value="paramiko"' + (st.lib === "paramiko" ? " selected" : "") + ">import paramiko (SSH 加密)</option>" +
        "</select>" +
        '<select data-k="port" style="margin-top:6px;" aria-label="端口">' +
        '<option value="23"' + (st.port === "23" ? " selected" : "") + ">port = 23 (Telnet)</option>" +
        '<option value="22"' + (st.port === "22" ? " selected" : "") + ">port = 22 (SSH)</option>" +
        "</select>" +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="run-py">🚀 运行巡检脚本</button></div>' +
        '<div class="lab-ctrl-card"><h4>② 链路层：SW1 GE0/0/1</h4>' +
        '<p style="font-size:12px;margin:4px 0 8px;color:' + (st.portUp ? "#6ee7b7" : "#fca5a5") + ';">当前状态：' + (st.portUp ? "up / up ✅" : "administratively down ❌") + "</p>" +
        '<button type="button" class="lab-ctrl-btn' + (st.portUp ? " good" : " action") + '" data-act="toggle-port">' + (st.portUp ? "✅ 已开启端口" : "🔧 执行 undo shutdown") + "</button></div>" +
        '<div class="lab-ctrl-card"><h4>③④ 网关与 Tracert 追踪</h4>' +
        '<select data-k="gw" aria-label="PC默认网关">' +
        '<option value="192.168.20.1"' + (st.gw === "192.168.20.1" ? " selected" : "") + ">192.168.20.1 (错填隔壁网段)</option>" +
        '<option value="192.168.10.1"' + (st.gw === "192.168.10.1" ? " selected" : "") + ">192.168.10.1 (正确 R1 网关)</option>" +
        "</select>" +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="run-tr">🧭 执行 tracert 10.1.1.100</button></div>' +
        "</div></div>" +
        '<div class="lab-feedback' + (st.feedbackTone ? " " + st.feedbackTone : "") + '">' + st.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (st.cliOpen ? " open" : "") + ">" +
        "<summary>👀 展开排障回显与 Paramiko 代码预览</summary>" +
        '<pre class="cli-pre">client = paramiko.SSHClient()\nclient.connect("10.0.0.1", port=' + escapeHtml(st.port) + ', username="ops", password="***")\n\nPC> tracert 10.1.1.100\n' +
        (!st.portUp ? "* * * Request timed out (SW1 GE0/0/1 admin down!)" : st.gw !== "192.168.10.1" ? "Destination host unreachable (网关错误 " + st.gw + ")" : "1  1ms  192.168.10.1\n2  2ms  10.1.1.100  (追踪成功!)") +
        "</pre></details>";

      var sels = containerEl.querySelectorAll("select[data-k]");
      for (var i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            var k = sel.getAttribute("data-k");
            st[k] = sel.value;
            if (k === "gw" && st.gw === "192.168.10.1") {
              st.missions[2].done = true;
              st.feedbackTone = "ok";
              st.feedbackHtml = "✅ 已将 PC 默认网关修正为 <code>192.168.10.1</code>！快点击「执行 tracert 10.1.1.100」验证全程通路吧！";
              checkDone();
            } else if (k === "gw") {
              st.missions[2].done = false;
              st.tracertOk = false;
            }
            render();
          });
        })(sels[i]);
      }

      containerEl.querySelector('[data-act="run-py"]').addEventListener("click", function () {
        if (st.lib !== "paramiko") {
          st.feedbackTone = "err";
          st.feedbackHtml = "❌ <strong>安全拦截！</strong><code>telnetlib</code> 明文裸奔且 Python 3.13 已移除，请改选 <code>import paramiko</code>！";
        } else if (st.port !== "22") {
          st.feedbackTone = "warn";
          st.feedbackHtml = "⚠️ <code>paramiko</code> 走的是加密 SSH，默认端口必须是 <strong>22</strong>（不是 23）！";
        } else {
          st.scriptOk = true;
          st.missions[0].done = true;
          st.feedbackTone = "ok";
          st.feedbackHtml = "🎉 <strong>Paramiko 脚本运行成功！</strong>走加密 SSH 22 端口 3 秒巡检完 50 台设备。";
        }
        checkDone();
        render();
      });

      containerEl.querySelector('[data-act="toggle-port"]').addEventListener("click", function () {
        st.portUp = !st.portUp;
        st.missions[1].done = st.portUp;
        st.feedbackTone = st.portUp ? "ok" : "warn";
        st.feedbackHtml = st.portUp
          ? "✅ <strong>链路恢复！</strong>SW1 的 <code>GE0/0/1</code> 已变为 <code>up / up</code>，下一步检查网关并执行 Tracert！"
          : "⚠️ 端口又被关回 <code>administratively down</code> 了。";
        if (!st.portUp) { st.tracertOk = false; st.missions[3].done = false; }
        checkDone();
        render();
      });

      containerEl.querySelector('[data-act="run-tr"]').addEventListener("click", function () {
        if (!st.portUp) {
          st.feedbackTone = "err";
          st.feedbackHtml = "❌ <strong>Tracert 第 1 跳就全超时！</strong>别跳过底层：SW1 <code>GE0/0/1</code> 还是 <code>admin down</code>，先点「执行 undo shutdown」！";
        } else if (st.gw !== "192.168.10.1") {
          st.feedbackTone = "warn";
          st.feedbackHtml = "⚠️ <strong>找不到大门！</strong>PC 网关填成了隔壁网段 <code>" + escapeHtml(st.gw) + "</code>，先改为 <code>192.168.10.1</code> 再追踪！";
        } else {
          st.tracertOk = true;
          st.missions[2].done = true;
          st.missions[3].done = true;
          st.feedbackTone = "ok";
          st.feedbackHtml = "🎉 <strong>Tracert 全程贯通！</strong>第 1 跳 <code>192.168.10.1</code> (1ms) → 第 2 跳 <code>10.1.1.100</code> (2ms)。";
        }
        checkDone();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 8-1 图解：viz-hcia-8-1-campus-3tier（5 步）
   * ======================================================================== */
  regViz("viz-hcia-8-1-campus-3tier", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 接入层", explain: "<strong>接入层（Access）：</strong>摆在每层楼弱电间，插满办公电脑、打印机和 PoE 无线 AP，按部门划分 <strong>VLAN</strong>（Access 口）。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 汇聚层", explain: "<strong>汇聚层（Aggregation）：</strong>用 Trunk 汇总楼层流量，承担各部门 <strong>VLANIF 默认网关</strong> 与日常 <strong>ACL 安全策略</strong>。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 核心层", explain: "<strong>核心层（Core）：</strong>大楼机房的高速心脏，<strong>专管极速无阻塞转发</strong>，绝不乱堆繁琐策略拖慢整栋楼！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 出口路由器", explain: "<strong>总出口路由器/防火墙：</strong>跑缺省路由 <code>0.0.0.0/0</code>、出口 <strong>ACL</strong> 安检，并用 <strong>NAT Easy IP</strong> 把私网 IP 换成公网 IP 上网。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 四站大串联", explain: "<strong>HCIA 完整闭环：</strong>① <code>DHCP</code> 领号 → ② 带 <code>VLAN</code> 过 <code>Trunk</code> 找汇聚网关 → ③ <code>OSPF</code> 选路 → ④ <code>ACL + NAT</code> 出公网！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var hiAcc = idx === 0 || idx === 4;
      var hiAgg = idx === 1 || idx === 4;
      var hiCore = idx === 2 || idx === 4;
      var hiEdge = idx === 3 || idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="园区网接入汇聚核心三层与出口架构">' +
        '<rect x="14" y="10" width="732" height="244" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<rect x="506" y="34" width="210" height="46" rx="10" fill="#1e293b" stroke="' + (hiEdge ? "#f43f5e" : "#475569") + '" stroke-width="' + (hiEdge ? "3" : "1.8") + '" />' +
        '<text x="611" y="54" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">④ 出口路由器 → 互联网</text>' +
        '<text x="611" y="70" text-anchor="middle" fill="#fda4af" font-size="10">ACL 安检 + NAT Easy IP</text>' +
        '<line x1="430" y1="57" x2="506" y2="57" stroke="' + (hiEdge ? "#f43f5e" : "#475569") + '" stroke-width="3" />' +
        '<rect x="150" y="34" width="280" height="46" rx="10" fill="#1e293b" stroke="' + (hiCore ? "#f59e0b" : "#475569") + '" stroke-width="' + (hiCore ? "3" : "1.8") + '" />' +
        '<text x="290" y="54" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">③ 核心层 Core (极速转发)</text>' +
        '<text x="290" y="70" text-anchor="middle" fill="#fde68a" font-size="10">OSPF 选路 · 不堆繁琐策略</text>' +
        '<line x1="220" y1="80" x2="180" y2="112" stroke="' + (hiAgg || hiCore ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<line x1="360" y1="80" x2="420" y2="112" stroke="' + (hiAgg || hiCore ? "#38bdf8" : "#475569") + '" stroke-width="3" />' +
        '<rect x="66" y="112" width="228" height="48" rx="10" fill="#1e293b" stroke="' + (hiAgg ? "#38bdf8" : "#475569") + '" stroke-width="' + (hiAgg ? "3" : "1.8") + '" />' +
        '<text x="180" y="133" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">② 汇聚层 Agg-1</text>' +
        '<text x="180" y="149" text-anchor="middle" fill="#7dd3fc" font-size="10">VLANIF 网关 · ACL · Trunk 汇总</text>' +
        '<rect x="316" y="112" width="228" height="48" rx="10" fill="#1e293b" stroke="' + (hiAgg ? "#38bdf8" : "#475569") + '" stroke-width="' + (hiAgg ? "3" : "1.8") + '" />' +
        '<text x="430" y="133" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">② 汇聚层 Agg-2</text>' +
        '<text x="430" y="149" text-anchor="middle" fill="#7dd3fc" font-size="10">VLANIF 网关 · ACL · 冗余切换</text>' +
        '<line x1="180" y1="160" x2="180" y2="190" stroke="' + (hiAcc ? "#10b981" : "#475569") + '" stroke-width="2.6" />' +
        '<line x1="430" y1="160" x2="430" y2="190" stroke="' + (hiAcc ? "#10b981" : "#475569") + '" stroke-width="2.6" />' +
        '<rect x="66" y="190" width="228" height="46" rx="10" fill="#1e293b" stroke="' + (hiAcc ? "#10b981" : "#475569") + '" stroke-width="' + (hiAcc ? "3" : "1.8") + '" />' +
        '<text x="180" y="210" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">① 接入层 (1F 办公 / AP)</text>' +
        '<text x="180" y="226" text-anchor="middle" fill="#6ee7b7" font-size="10">DHCP 领 IP · Access 划 VLAN</text>' +
        '<rect x="316" y="190" width="228" height="46" rx="10" fill="#1e293b" stroke="' + (hiAcc ? "#10b981" : "#475569") + '" stroke-width="' + (hiAcc ? "3" : "1.8") + '" />' +
        '<text x="430" y="210" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">① 接入层 (2F 财务 / 研发)</text>' +
        '<text x="430" y="226" text-anchor="middle" fill="#6ee7b7" font-size="10">PoE 供电 · 隔离广播域</text>' +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (nextIdx) {
        current = nextIdx;
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 8-1 实验：lab-hcia-8-1-campus-3tier
   * ======================================================================== */
  regLab("lab-hcia-8-1-campus-3tier", function (containerEl, onAllMissionsDone) {
    var st = {
      pc: "core",
      poe: "agg",
      vlanif: "acc",
      acl: "core",
      fast: "acc",
      nat: "acc",
      tested: false,
      feedbackTone: "",
      feedbackHtml: "请把 6 个园区组件放到最正确的层级，然后点击「发射上网数据包验证」！",
      allNotified: false,
      missions: [
        { text: "任务 1：接入层放好「办公 PC/打印机」与「PoE 无线 AP」", done: false },
        { text: "任务 2：汇聚层放好「部门 VLANIF 网关」与「日常访问控制 ACL」", done: false },
        { text: "任务 3：核心层放好「高速无阻塞转发」", done: false },
        { text: "任务 4：出口路由器放好「NAT Easy IP 出公网」并验证四站贯通", done: false }
      ]
    };

    function verify() {
      var m1 = st.pc === "acc" && st.poe === "acc";
      var m2 = st.vlanif === "agg" && st.acl === "agg";
      var m3 = st.fast === "core";
      var m4 = st.nat === "edge";
      st.missions[0].done = m1;
      st.missions[1].done = m2;
      st.missions[2].done = m3;
      st.missions[3].done = m1 && m2 && m3 && m4;

      if (m1 && m2 && m3 && m4) {
        st.tested = true;
        st.feedbackTone = "ok";
        st.feedbackHtml = "🎉 <strong>四站接力全绿贯通！</strong>员工 PC (接入) → VLANIF 网关 &amp; ACL (汇聚) → 极速转发 (核心) → NAT Easy IP (出口) → 互联网！";
        if (!st.allNotified) {
          st.allNotified = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
      } else {
        var tips = [];
        if (!m1) tips.push("• 终端电脑和 PoE AP 应该插在楼层 <strong>接入层</strong>。");
        if (!m2) tips.push("• 部门 VLANIF 网关与日常 ACL 策略最适合放在 <strong>汇聚层</strong>（别塞核心拖慢速度！）。");
        if (!m3) tips.push("• 高速无阻塞转发是 <strong>核心层</strong> 的唯一使命。");
        if (!m4) tips.push("• NAT Easy IP 把私网换公网应该放在 <strong>出口路由器</strong>。");
        st.feedbackTone = "warn";
        st.feedbackHtml = "⚠️ 架构还有错位，请对照调整：<br/>" + tips.join("<br/>");
      }
      render();
    }

    function selHtml(k, val) {
      return (
        '<select data-k="' + k + '">' +
        '<option value="acc"' + (val === "acc" ? " selected" : "") + ">接入层</option>" +
        '<option value="agg"' + (val === "agg" ? " selected" : "") + ">汇聚层</option>" +
        '<option value="core"' + (val === "core" ? " selected" : "") + ">核心层</option>" +
        '<option value="edge"' + (val === "edge" ? " selected" : "") + ">出口路由器</option>" +
        "</select>"
      );
    }

    function render() {
      containerEl.innerHTML =
        renderMissionListHtml(st.missions) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>办公 PC / 打印机</h4>' + selHtml("pc", st.pc) + "</div>" +
        '<div class="lab-ctrl-card"><h4>PoE 无线吸顶 AP</h4>' + selHtml("poe", st.poe) + "</div>" +
        '<div class="lab-ctrl-card"><h4>部门 VLANIF 默认网关</h4>' + selHtml("vlanif", st.vlanif) + "</div>" +
        '<div class="lab-ctrl-card"><h4>部门日常 ACL 策略</h4>' + selHtml("acl", st.acl) + "</div>" +
        '<div class="lab-ctrl-card"><h4>全楼高速无阻塞转发</h4>' + selHtml("fast", st.fast) + "</div>" +
        '<div class="lab-ctrl-card"><h4>NAT Easy IP 出公网</h4>' + selHtml("nat", st.nat) + "</div>" +
        '</div><div style="margin-top:12px;"><button type="button" class="lab-ctrl-btn action" data-act="go">🚀 发射上网数据包验证</button></div></div>' +
        '<div class="lab-feedback' + (st.feedbackTone ? " " + st.feedbackTone : "") + '">' + st.feedbackHtml + "</div>";

      var sels = containerEl.querySelectorAll("select[data-k]");
      for (var i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            st[sel.getAttribute("data-k")] = sel.value;
          });
        })(sels[i]);
      }
      containerEl.querySelector('[data-act="go"]').addEventListener("click", verify);
    }
    render();
  });

  /* ========================================================================
   * 8-2 图解：viz-hcia-8-2-dc-spine-leaf（5 步）
   * ======================================================================== */
  regViz("viz-hcia-8-2-dc-spine-leaf", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 南北 vs 东西", explain: "<strong>流量变天了！</strong>办公楼主要是进出外网的<strong>南北向流量</strong>；云机房 70% 以上是服务器横向互访的<strong>东西向流量</strong>！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 传统三层硬伤", explain: "<strong>为什么抛弃树形三层？</strong>跨机柜互访常绕行多层延迟抖动，还要开 STP <strong>白白锁死一半备份光纤</strong>。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 脊叶全互联", explain: "<strong>2 脊 × 4 叶 = 8 根全互联！</strong>Leaf 摆机柜顶接服务器，Spine 只连 Leaf，严禁 Leaf 间串联或把服务器直插 Spine。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. ECMP 1 跳", explain: "<strong>固定 1 跳 Spine + ECMP 并行：</strong>跨叶服务器永远走 <code>Leaf → Spine → Leaf</code>，8 条线平时全跑满零闲置！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 故障与扩容", explain: "<strong>抗毁与水平秒扩容：</strong>1 台 Spine 断电，其余 Spine 秒级接管不断网；缺服务器口加 <strong>Leaf</strong>（连满所有 Spine），缺带宽加 <strong>Spine</strong>！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 254" role="img" aria-label="南北向流量与东西向流量对比">' +
          '<rect x="14" y="10" width="732" height="234" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">🧭 办公楼「南北向」 vs 云数据中心「东西向 (70%+)」</text>' +
          '<rect x="44" y="54" width="316" height="170" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="202" y="80" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">🏢 南北向流量（纵向进出外网）</text>' +
          '<line x1="202" y1="100" x2="202" y2="196" stroke="#f59e0b" stroke-width="4" />' +
          '<polygon points="196,104 202,90 208,104" fill="#f59e0b" />' +
          '<polygon points="196,192 202,206 208,192" fill="#f59e0b" />' +
          '<text x="202" y="218" text-anchor="middle" fill="#cbd5e1" font-size="10.5">员工刷网页 / 顾客访问官网</text>' +
          '<rect x="400" y="54" width="316" height="170" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="558" y="80" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">☁️ 东西向流量（横向服务器互访）</text>' +
          '<rect x="430" y="122" width="76" height="44" rx="8" fill="#0f172a" stroke="#10b981" />' +
          '<text x="468" y="148" text-anchor="middle" fill="#f8fafc" font-size="11">Server A</text>' +
          '<rect x="610" y="122" width="76" height="44" rx="8" fill="#0f172a" stroke="#10b981" />' +
          '<text x="648" y="148" text-anchor="middle" fill="#f8fafc" font-size="11">Server B</text>' +
          '<line x1="510" y1="144" x2="606" y2="144" stroke="#10b981" stroke-width="4" />' +
          '<polygon points="516,138 506,144 516,150" fill="#10b981" />' +
          '<polygon points="600,138 610,144 600,150" fill="#10b981" />' +
          '<text x="558" y="218" text-anchor="middle" fill="#a7f3d0" font-size="10.5">数据库同步 / 微服务 / AI 训练</text>' +
          "</svg>"
        );
      }
      var spine1Dead = idx === 4;
      var lineStyle = idx === 1 ? 'stroke="#ef4444" stroke-dasharray="6 5"' : 'stroke="#10b981"';
      var s1Color = spine1Dead ? "#ef4444" : "#38bdf8";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 254" role="img" aria-label="Spine-Leaf 脊叶两层全互联拓扑">' +
        '<rect x="14" y="10" width="732" height="234" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13.5" font-weight="700">' +
        (idx === 1 ? "⚠️ 传统三层容易绕行且被 STP 堵掉一半备线！" : idx === 4 ? "🔥 Spine-1 断电演练：所有流量秒切 Spine-2 不断网!" : "☁️ Spine-Leaf 全互联 (2 脊 × 4 叶 = 8 条 ECMP 并行链路)") +
        "</text>" +
        '<line x1="260" y1="92" x2="120" y2="162" ' + (spine1Dead ? 'stroke="#ef4444" stroke-dasharray="5 5"' : lineStyle) + ' stroke-width="2.8" />' +
        '<line x1="260" y1="92" x2="294" y2="162" ' + (spine1Dead ? 'stroke="#ef4444" stroke-dasharray="5 5"' : 'stroke="#10b981"') + ' stroke-width="2.8" />' +
        '<line x1="260" y1="92" x2="466" y2="162" ' + (spine1Dead ? 'stroke="#ef4444" stroke-dasharray="5 5"' : 'stroke="#10b981"') + ' stroke-width="2.8" />' +
        '<line x1="260" y1="92" x2="640" y2="162" ' + (spine1Dead ? 'stroke="#ef4444" stroke-dasharray="5 5"' : 'stroke="#10b981"') + ' stroke-width="2.8" />' +
        '<line x1="500" y1="92" x2="120" y2="162" stroke="#10b981" stroke-width="3" />' +
        '<line x1="500" y1="92" x2="294" y2="162" stroke="#10b981" stroke-width="3" />' +
        '<line x1="500" y1="92" x2="466" y2="162" stroke="#10b981" stroke-width="3" />' +
        '<line x1="500" y1="92" x2="640" y2="162" stroke="#10b981" stroke-width="3" />' +
        '<rect x="190" y="52" width="140" height="42" rx="10" fill="#1e293b" stroke="' + s1Color + '" stroke-width="2.4" />' +
        '<text x="260" y="77" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">' + (spine1Dead ? "Spine-1 ❌ 断电" : "Spine-1 (脊)") + "</text>" +
        '<rect x="430" y="52" width="140" height="42" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="500" y="77" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">Spine-2 (脊 ✅)</text>' +
        '<rect x="54" y="162" width="132" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="120" y="183" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Leaf-1 (叶)</text>' +
        '<text x="120" y="198" text-anchor="middle" fill="#6ee7b7" font-size="9.5">接机柜 1 服务器</text>' +
        '<rect x="228" y="162" width="132" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="294" y="183" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Leaf-2 (叶)</text>' +
        '<text x="294" y="198" text-anchor="middle" fill="#6ee7b7" font-size="9.5">接机柜 2 服务器</text>' +
        '<rect x="400" y="162" width="132" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="466" y="183" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Leaf-3 (叶)</text>' +
        '<text x="466" y="198" text-anchor="middle" fill="#6ee7b7" font-size="9.5">接机柜 3 服务器</text>' +
        '<rect x="574" y="162" width="132" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="640" y="183" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Leaf-4 (叶)</text>' +
        '<text x="640" y="198" text-anchor="middle" fill="#6ee7b7" font-size="9.5">接机柜 4 服务器</text>' +
        '<text x="380" y="230" text-anchor="middle" fill="#cbd5e1" font-size="11">任意跨叶通信：Leaf → Spine → Leaf（固定 1 跳脊交换机）</text>' +
        "</svg>"
      );
    }

    function render() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (nextIdx) {
        current = nextIdx;
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 8-2 实验：lab-hcia-8-2-dc-spine-leaf
   * ======================================================================== */
  regLab("lab-hcia-8-2-dc-spine-leaf", function (containerEl, onAllMissionsDone) {
    var st = {
      wiring: "daisy-chain",
      fwd: "stp",
      failTested: false,
      scaleChoice: "on-spine",
      feedbackTone: "",
      feedbackHtml: "请按 Spine-Leaf 铁律完成 4 个云机房规划任务，体验无阻塞全互联与故障秒切！",
      allNotified: false,
      missions: [
        { text: "任务 1：将 2 脊 × 4 叶连线改为「全互联（8 条线，Leaf 不串联）」", done: false },
        { text: "任务 2：转发机制从 `STP` 切换为 `三层 ECMP`（8 条线同时并行）", done: false },
        { text: "任务 3：点击「模拟 Spine-1 断电」，验证流量秒切 Spine-2 不断网", done: false },
        { text: "任务 4：为「新增 2 个服务器机柜」选出正确扩容方案", done: false }
      ]
    };

    function checkAll() {
      if (st.missions.every(function (m) { return m.done; }) && !st.allNotified) {
        st.allNotified = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function verifyPlan() {
      st.missions[0].done = st.wiring === "full-mesh";
      st.missions[1].done = st.fwd === "ecmp";
      st.missions[3].done = st.scaleChoice === "add-leaf";
      var msgs = [];
      if (!st.missions[0].done) msgs.push("❌ 连线违规：Leaf 之间手拉手串联或把服务器直插 Spine 都会破坏扁平架构，必须选 <strong>全互联（8 条线）</strong>！");
      if (!st.missions[1].done) msgs.push("⚠️ 转发浪费：用 STP 会锁掉一半备线，必须切为 <strong>三层 ECMP 等价多路径</strong> 让全部 8 条线同时满载！");
      if (!st.missions[3].done) msgs.push("❌ 扩容违规：新增服务器机柜绝不能直插 Spine 或串联旧 Leaf，请选 <strong>新增 Leaf 并连满所有 Spine</strong>！");
      if (msgs.length === 0) {
        st.feedbackTone = "ok";
        st.feedbackHtml = st.failTested
          ? "🎉 <strong>云机房 4 项全通关！</strong>恭喜完成 HCIA-Datacom V2.0 全部 23 节保姆微课！"
          : "✅ 规划完全正确！别忘了再点一次「🔥 模拟 Spine-1 断电」完成任务 3 哦！";
      } else {
        st.feedbackTone = "warn";
        st.feedbackHtml = msgs.join("<br/>");
      }
      checkAll();
      render();
    }

    function render() {
      containerEl.innerHTML =
        renderMissionListHtml(st.missions) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 2 脊 × 4 叶连线方式</h4>' +
        '<select data-k="wiring">' +
        '<option value="daisy-chain"' + (st.wiring === "daisy-chain" ? " selected" : "") + ">把 Leaf-1~4 手拉手串联</option>" +
        '<option value="full-mesh"' + (st.wiring === "full-mesh" ? " selected" : "") + ">每台 Leaf 全互联每台 Spine (8 条)</option>" +
        "</select></div>" +
        '<div class="lab-ctrl-card"><h4>② 转发与防环机制</h4>' +
        '<select data-k="fwd">' +
        '<option value="stp"' + (st.fwd === "stp" ? " selected" : "") + ">二层 STP（阻塞一半备线）</option>" +
        '<option value="ecmp"' + (st.fwd === "ecmp" ? " selected" : "") + ">三层 ECMP（全线并行无阻塞）</option>" +
        "</select></div>" +
        '<div class="lab-ctrl-card"><h4>④ 新增 2 个服务器机柜怎么扩？</h4>' +
        '<select data-k="scaleChoice">' +
        '<option value="on-spine"' + (st.scaleChoice === "on-spine" ? " selected" : "") + ">把服务器直接插到 Spine 上</option>" +
        '<option value="chain-leaf"' + (st.scaleChoice === "chain-leaf" ? " selected" : "") + ">把新 Leaf 串联在 Leaf-4 下面</option>" +
        '<option value="add-leaf"' + (st.scaleChoice === "add-leaf" ? " selected" : "") + ">新增 Leaf 并连满所有现有 Spine</option>" +
        "</select></div>" +
        '</div><div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" class="lab-ctrl-btn action" data-act="verify">✅ 核验机房蓝图</button>' +
        '<button type="button" class="lab-ctrl-btn" data-act="fail">🔥 模拟 Spine-1 断电</button>' +
        "</div></div>" +
        '<div class="lab-feedback' + (st.feedbackTone ? " " + st.feedbackTone : "") + '">' + st.feedbackHtml + "</div>";

      var sels = containerEl.querySelectorAll("select[data-k]");
      for (var i = 0; i < sels.length; i++) {
        (function (sel) {
          sel.addEventListener("change", function () {
            st[sel.getAttribute("data-k")] = sel.value;
          });
        })(sels[i]);
      }
      containerEl.querySelector('[data-act="verify"]').addEventListener("click", verifyPlan);
      containerEl.querySelector('[data-act="fail"]').addEventListener("click", function () {
        if (st.wiring !== "full-mesh" || st.fwd !== "ecmp") {
          st.feedbackTone = "err";
          st.feedbackHtml = "❌ <strong>切换失败！</strong>请先把连线改为 <strong>全互联（8 条）</strong> 并切为 <strong>三层 ECMP</strong>，再来测试 Spine-1 断电自愈！";
        } else {
          st.failTested = true;
          st.missions[2].done = true;
          st.feedbackTone = "ok";
          st.feedbackHtml = "🎉 <strong>Spine-1 断电演练通过！</strong>Leaf-1 访 Leaf-4 的流量毫秒级切换至 <code>Leaf-1 → Spine-2 → Leaf-4</code>（仍为 1 跳），业务零中断！";
        }
        checkAll();
        render();
      });
    }
    render();
  });
})();
