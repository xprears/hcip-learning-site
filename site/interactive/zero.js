/* 数通小白成长营 — 阶段 0：零基础启蒙预备营互动组件（0-1 ~ 0-4） */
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
    return (
      '<div class="lab-mission-list">' +
      missions
        .map(function (m) {
          return (
            '<div class="mission-item' +
            (m.done ? " done" : "") +
            '">' +
            '<span class="mission-check">' +
            (m.done ? "✅" : "⬜") +
            "</span>" +
            "<span>" +
            formatRichInline(m.text) +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  /* ========================================================================
   * 图解 0-1：viz-zero-network-world
   * ======================================================================== */
  function mountVizZeroNetworkWorld(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 家里四合一",
        explain:
          "<strong>家用小无线路由器其实一人打四份工：</strong>背面黄色口当交换机、蓝色口当路由器、简易防蹭网当防火墙、外面几根天线当 Wi-Fi AP。家里 5 个人够用，200 人公司一秒卡爆！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 企业专业分工",
        explain:
          "<strong>企业机房把活拆给 4 台专业铁盒子：</strong>交换机（24/48 口连办公电脑）→ 路由器（连运营商跨网选路）→ 防火墙（门口安检拦黑客）→ AC + 天花板瘦 AP（管全楼无线漫游）。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 三种常见线缆",
        explain:
          "<strong>认清三种最常见线：</strong>① 双绞线（RJ45 水晶头，走电，最多 <strong>100 米</strong>）；② 光纤 + SFP 光模块（走激光，跑几公里不怕干扰）；③ 浅蓝 Console 调试线（新设备没 IP 时直连敲第一行命令）。"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 宽带 ÷8 真相",
        explain:
          "<strong>100M 宽带为什么下载只有 12.5MB/s？</strong>运营商写的是小写 <code>b</code>（比特 Mbps），电脑存文件用大写 <code>B</code>（字节 MB/s）。<strong>1 字节 = 8 比特</strong>，所以 <code>100 ÷ 8 = 12.5 MB/s</code>，不是运营商偷流量！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 网络拓扑图",
        explain:
          "<strong>工程师看图说话的 3 种拓扑：</strong>星型（最常见，全插一台中心交换机）、树型（公司大楼逐层汇聚）、网状（关键节点多拉备份线，断一根还能走另一根）。"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="家用路由器四合一功能图">' +
          '<rect x="200" y="30" width="360" height="190" rx="18" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/>' +
          '<text x="380" y="58" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">🏠 家里客厅的白色小盒子（一人打 4 份工）</text>' +
          '<rect x="224" y="76" width="148" height="58" rx="10" fill="#0c4a6e" stroke="#38bdf8"/>' +
          '<text x="298" y="100" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">黄色 LAN 口</text>' +
          '<text x="298" y="120" text-anchor="middle" fill="#bae6fd" font-size="11">兼职：交换机</text>' +
          '<rect x="388" y="76" width="148" height="58" rx="10" fill="#064e3b" stroke="#10b981"/>' +
          '<text x="462" y="100" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">蓝色 WAN 口</text>' +
          '<text x="462" y="120" text-anchor="middle" fill="#a7f3d0" font-size="11">兼职：路由器</text>' +
          '<rect x="224" y="148" width="148" height="56" rx="10" fill="#4c0519" stroke="#f43f5e"/>' +
          '<text x="298" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">防蹭网/黑名单</text>' +
          '<text x="298" y="191" text-anchor="middle" fill="#fecdd3" font-size="11">兼职：防火墙</text>' +
          '<rect x="388" y="148" width="148" height="56" rx="10" fill="#2e1065" stroke="#a78bfa"/>' +
          '<text x="462" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">小天线发射信号</text>' +
          '<text x="462" y="191" text-anchor="middle" fill="#ddd6fe" font-size="11">兼职：无线 AP</text>' +
          '</svg>'
        );
      }
      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="企业机房专业分工架构图">' +
          '<line x1="170" y1="125" x2="215" y2="125" stroke="#38bdf8" stroke-width="3"/>' +
          '<line x1="365" y1="125" x2="410" y2="125" stroke="#10b981" stroke-width="3"/>' +
          '<line x1="560" y1="125" x2="605" y2="125" stroke="#f43f5e" stroke-width="3"/>' +
          '<rect x="20" y="65" width="150" height="120" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="95" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🔀 交换机</text>' +
          '<text x="95" y="122" text-anchor="middle" fill="#bae6fd" font-size="11">24 / 48 个网口</text>' +
          '<text x="95" y="144" text-anchor="middle" fill="#e0f2fe" font-size="10.5">管同楼层电脑互传</text>' +
          '<text x="95" y="166" text-anchor="middle" fill="#7dd3fc" font-size="10">型号常带 S</text>' +
          '<rect x="215" y="65" width="150" height="120" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/>' +
          '<text x="290" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🌐 路由器</text>' +
          '<text x="290" y="122" text-anchor="middle" fill="#a7f3d0" font-size="11">口少但算力强</text>' +
          '<text x="290" y="144" text-anchor="middle" fill="#d1fae5" font-size="10.5">跨城市/连互联网</text>' +
          '<text x="290" y="166" text-anchor="middle" fill="#6ee7b7" font-size="10">型号常带 AR / NE</text>' +
          '<rect x="410" y="65" width="150" height="120" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="2"/>' +
          '<text x="485" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🛡️ 防火墙</text>' +
          '<text x="485" y="122" text-anchor="middle" fill="#fecdd3" font-size="11">门口特警安检</text>' +
          '<text x="485" y="144" text-anchor="middle" fill="#ffe4e6" font-size="10.5">拦黑客与违规流量</text>' +
          '<text x="485" y="166" text-anchor="middle" fill="#fda4af" font-size="10">型号常带 USG</text>' +
          '<rect x="605" y="65" width="135" height="120" rx="12" fill="#2e1065" stroke="#a78bfa" stroke-width="2"/>' +
          '<text x="672" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">📡 AC+AP</text>' +
          '<text x="672" y="122" text-anchor="middle" fill="#ddd6fe" font-size="11">全楼吸顶 Wi-Fi</text>' +
          '<text x="672" y="144" text-anchor="middle" fill="#ede9fe" font-size="10.5">边走边视频不断</text>' +
          '<text x="672" y="166" text-anchor="middle" fill="#c4b5fd" font-size="10">集中下发密码</text>' +
          '</svg>'
        );
      }
      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="三种常见网络线缆对比">' +
          '<rect x="20" y="32" width="224" height="186" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="132" y="60" text-anchor="middle" fill="#38bdf8" font-size="13.5" font-weight="700">🔌 双绞线 (RJ45)</text>' +
          '<line x1="48" y1="95" x2="216" y2="95" stroke="#60a5fa" stroke-width="6" stroke-linecap="round"/>' +
          '<text x="132" y="128" text-anchor="middle" fill="#f8fafc" font-size="12">铜丝走电信号 · 透明水晶头</text>' +
          '<text x="132" y="154" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">极限距离：100 米</text>' +
          '<text x="132" y="182" text-anchor="middle" fill="#94a3b8" font-size="11">便宜好折，连同层电脑常用</text>' +
          '<rect x="268" y="32" width="224" height="186" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>' +
          '<text x="380" y="60" text-anchor="middle" fill="#fcd34d" font-size="13.5" font-weight="700">✨ 光纤 + SFP 模块</text>' +
          '<line x1="296" y1="95" x2="464" y2="95" stroke="#fbbf24" stroke-width="4" stroke-dasharray="10 4"/>' +
          '<text x="380" y="128" text-anchor="middle" fill="#f8fafc" font-size="12">玻璃丝走激光 · 需插光模块</text>' +
          '<text x="380" y="154" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">距离：数公里 ~ 几十公里</text>' +
          '<text x="380" y="182" text-anchor="middle" fill="#94a3b8" font-size="11">跨楼/骨干网，勿直视激光!</text>' +
          '<rect x="516" y="32" width="224" height="186" rx="12" fill="#1e293b" stroke="#a78bfa" stroke-width="2"/>' +
          '<text x="628" y="60" text-anchor="middle" fill="#c4b5fd" font-size="13.5" font-weight="700">🛠️ Console 调试线</text>' +
          '<line x1="544" y1="95" x2="712" y2="95" stroke="#38bdf8" stroke-width="5" stroke-dasharray="4 4"/>' +
          '<text x="628" y="128" text-anchor="middle" fill="#f8fafc" font-size="12">浅蓝色扁线 · 插 CONSOLE 口</text>' +
          '<text x="628" y="154" text-anchor="middle" fill="#e9d5ff" font-size="12" font-weight="700">新设备开箱救命钥匙</text>' +
          '<text x="628" y="182" text-anchor="middle" fill="#94a3b8" font-size="11">没 IP 时直连笔记本敲首条命令</text>' +
          '</svg>'
        );
      }
      if (idx === 3) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="100Mbps除以8等于12.5MB/s换算图">' +
          '<rect x="28" y="42" width="280" height="156" rx="14" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.2"/>' +
          '<text x="168" y="76" text-anchor="middle" fill="#bae6fd" font-size="12.5" font-weight="700">运营商广告单位（小写 b）</text>' +
          '<text x="168" y="124" text-anchor="middle" fill="#fff" font-size="34" font-weight="800">100 Mbps</text>' +
          '<text x="168" y="160" text-anchor="middle" fill="#e0f2fe" font-size="12">每秒 100 兆小杯水 (bit)</text>' +
          '<rect x="332" y="92" width="96" height="56" rx="28" fill="#f59e0b"/>' +
          '<text x="380" y="126" text-anchor="middle" fill="#0f172a" font-size="22" font-weight="800">÷ 8</text>' +
          '<text x="380" y="176" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">1 Byte = 8 bits</text>' +
          '<rect x="452" y="42" width="280" height="156" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2.2"/>' +
          '<text x="592" y="76" text-anchor="middle" fill="#a7f3d0" font-size="12.5" font-weight="700">下载软件显示（大写 B）</text>' +
          '<text x="592" y="124" text-anchor="middle" fill="#fff" font-size="34" font-weight="800">12.5 MB/s</text>' +
          '<text x="592" y="160" text-anchor="middle" fill="#d1fae5" font-size="12">每秒 12.5 大壶水 (Byte)</text>' +
          '</svg>'
        );
      }
      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="三种常见网络拓扑结构">' +
        '<rect x="20" y="26" width="224" height="198" rx="12" fill="#1e293b" stroke="#38bdf8"/>' +
        '<text x="132" y="52" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="700">⭐ 星型拓扑（最常见）</text>' +
        '<line x1="132" y1="120" x2="72" y2="85" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="132" y1="120" x2="192" y2="85" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="132" y1="120" x2="72" y2="165" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="132" y1="120" x2="192" y2="165" stroke="#94a3b8" stroke-width="2"/>' +
        '<circle cx="132" cy="120" r="18" fill="#2563eb"/><text x="132" y="124" text-anchor="middle" fill="#fff" font-size="10">SW</text>' +
        '<circle cx="72" cy="85" r="10" fill="#475569"/><circle cx="192" cy="85" r="10" fill="#475569"/>' +
        '<circle cx="72" cy="165" r="10" fill="#475569"/><circle cx="192" cy="165" r="10" fill="#475569"/>' +
        '<text x="132" y="202" text-anchor="middle" fill="#cbd5e1" font-size="11">加电脑容易 · 怕中心坏</text>' +
        '<rect x="268" y="26" width="224" height="198" rx="12" fill="#1e293b" stroke="#10b981"/>' +
        '<text x="380" y="52" text-anchor="middle" fill="#34d399" font-size="13" font-weight="700">🌳 树型拓扑（大楼分层）</text>' +
        '<line x1="380" y1="86" x2="330" y2="132" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="380" y1="86" x2="430" y2="132" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="330" y1="132" x2="302" y2="170" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="330" y1="132" x2="358" y2="170" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="430" y1="132" x2="402" y2="170" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="430" y1="132" x2="458" y2="170" stroke="#94a3b8" stroke-width="2"/>' +
        '<circle cx="380" cy="86" r="14" fill="#059669"/><circle cx="330" cy="132" r="11" fill="#0284c7"/><circle cx="430" cy="132" r="11" fill="#0284c7"/>' +
        '<circle cx="302" cy="170" r="8" fill="#475569"/><circle cx="358" cy="170" r="8" fill="#475569"/><circle cx="402" cy="170" r="8" fill="#475569"/><circle cx="458" cy="170" r="8" fill="#475569"/>' +
        '<text x="380" y="202" text-anchor="middle" fill="#cbd5e1" font-size="11">核心 → 汇聚 → 接入</text>' +
        '<rect x="516" y="26" width="224" height="198" rx="12" fill="#1e293b" stroke="#f59e0b"/>' +
        '<text x="628" y="52" text-anchor="middle" fill="#fcd34d" font-size="13" font-weight="700">🕸️ 网状拓扑（高可靠）</text>' +
        '<polygon points="628,80 572,126 594,174 662,174 684,126" fill="none" stroke="#f59e0b" stroke-width="2"/>' +
        '<line x1="628" y1="80" x2="594" y2="174" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<line x1="628" y1="80" x2="662" y2="174" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<line x1="572" y1="126" x2="684" y2="126" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<circle cx="628" cy="80" r="10" fill="#d97706"/><circle cx="572" cy="126" r="10" fill="#d97706"/>' +
        '<circle cx="684" cy="126" r="10" fill="#d97706"/><circle cx="594" cy="174" r="10" fill="#d97706"/><circle cx="662" cy="174" r="10" fill="#d97706"/>' +
        '<text x="628" y="202" text-anchor="middle" fill="#cbd5e1" font-size="11">断一根还有备线 · 成本高</text>' +
        '</svg>'
      );
    }

    function render() {
      var s = steps[current];
      var btns = steps
        .map(function (st, idx) {
          return '<button type="button" class="btn-dark' + (idx === current ? " active" : "") + '" data-step="' + idx + '">' + escapeHtml(st.shortLabel) + "</button>";
        })
        .join("");
      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' + buildSvg(current) + "</div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' + btns + "</div>" +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () { current = parseInt(b.getAttribute("data-step"), 10); render(); });
      });
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current--; render(); } });
      if (next) next.addEventListener("click", function () { if (current < steps.length - 1) { current++; render(); } });
    }
    render();
  }

  /* 实验 0-1：lab-zero-network-world */
  function mountLabZeroNetworkWorld(containerEl, onDone) {
    var state = { cable: "", speed: "", boot: "", feedback: "", tone: "info", reported: false };
    function missions() {
      return [
        { text: "任务 1：把 500 米外的仓库机房和办公楼连起来，选对合适的传输线缆", done: state.cable === "fiber" },
        { text: "任务 2：帮老板核实 300 Mbps 宽带的理论最高下载速度（记住 ÷ 8）", done: state.speed === "37.5" },
        { text: "任务 3：全新交换机拆箱没 IP，选对第一次敲命令用的连接方式", done: state.boot === "console" }
      ];
    }
    function render() {
      var ms = missions();
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !state.reported) { state.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card"><h4>① 500 米跨楼连机房用什么线？</h4><select data-k="cable">' +
        '      <option value="">请选择...</option><option value="utp"' + (state.cable === "utp" ? " selected" : "") + '>普通 RJ45 双绞线网线</option>' +
        '      <option value="fiber"' + (state.cable === "fiber" ? " selected" : "") + '>光纤 + SFP 光模块</option>' +
        '      <option value="console"' + (state.cable === "console" ? " selected" : "") + '>Console 调试线</option></select></div>' +
        '    <div class="lab-ctrl-card"><h4>② 300 Mbps 宽带理想下载多快？</h4><select data-k="speed">' +
        '      <option value="">请选择...</option><option value="300"' + (state.speed === "300" ? " selected" : "") + '>300 MB/s</option>' +
        '      <option value="37.5"' + (state.speed === "37.5" ? " selected" : "") + '>37.5 MB/s</option>' +
        '      <option value="12.5"' + (state.speed === "12.5" ? " selected" : "") + '>12.5 MB/s</option></select></div>' +
        '    <div class="lab-ctrl-card"><h4>③ 新拆箱没 IP 的交换机怎么连？</h4><select data-k="boot">' +
        '      <option value="">请选择...</option><option value="wifi"' + (state.boot === "wifi" ? " selected" : "") + '>连它的 Wi-Fi 密码</option>' +
        '      <option value="console"' + (state.boot === "console" ? " selected" : "") + '>插 Console 调试线直连电脑</option>' +
        '      <option value="browser"' + (state.boot === "browser" ? " selected" : "") + '>浏览器输 baidu.com</option></select></div>' +
        "  </div>" +
        '  <div style="padding: 14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        (state.feedback ? '<div class="lab-feedback ' + state.tone + '">' + state.feedback + "</div>" : '<div class="lab-feedback info">👉 请在上方 3 张卡片里分别做出选择，每次选择都会立刻给你白话反馈！</div>') +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>全部通关！</strong>你已经顺利完成入职机房第一天的 3 个基础判断！</div>' : "") +
        "  </div>" +
        "</div>";
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k");
          state[k] = sel.value;
          if (k === "cable") {
            if (sel.value === "fiber") { state.tone = "ok"; state.feedback = "✅ 选对啦！超过 100 米跨楼宇必须用「光纤 + SFP 光模块」，激光传输稳如老狗！"; }
            else if (sel.value === "utp") { state.tone = "err"; state.feedback = "❌ 双绞线电信号最多跑 100 米！500 米会严重衰减掉包甚至亮不了灯，试试光纤吧！"; }
            else if (sel.value === "console") { state.tone = "err"; state.feedback = "❌ Console 线只能插几米远近距离敲命令，不能当跨楼通信干线哦！"; }
          } else if (k === "speed") {
            if (sel.value === "37.5") { state.tone = "ok"; state.feedback = "✅ 算得准！300 Mbps（小写 b）÷ 8 = 37.5 MB/s（大写 B）！"; }
            else if (sel.value === "300") { state.tone = "err"; state.feedback = "❌ 小心大小写陷阱！1 字节(B) = 8 比特(b)，不能直接照抄 300 哦，试试除以 8！"; }
            else if (sel.value === "12.5") { state.tone = "err"; state.feedback = "❌ 12.5 MB/s 是 100M 宽带的理论速度，300M 是它的 3 倍哦！"; }
          } else if (k === "boot") {
            if (sel.value === "console") { state.tone = "ok"; state.feedback = "✅ 完全正确！新设备没有 IP，必须用「Console 调试线」捅进 CONSOLE 口打开黑框初始化！"; }
            else if (sel.value) { state.tone = "err"; state.feedback = "❌ 新拆箱的企业交换机没配 IP 也没开 Wi-Fi，远程进不去，必须用物理调试线直连！"; }
          }
          render();
        });
      });
    }
    render();
  }

  /* ========================================================================
   * 图解 0-2：viz-zero-binary-hex
   * ======================================================================== */
  function mountVizZeroBinaryHex(containerEl) {
    var examples = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 8 盏灯权重", bits: [0,0,0,0,0,0,0,0], note: "<strong>认识 8 盏电灯：</strong>从右往左每格翻一倍（<code>1, 2, 4, 8, 16, 32, 64, 128</code>）。全灭 = <code>0</code>；以后看 IP 每一段就是看哪几盏灯亮着！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 拼出 192", bits: [1,1,0,0,0,0,0,0], note: "<strong>点亮前 2 盏灯 → <code>11000000</code>：</strong><code>128 + 64 = <strong>192</strong></code>！熟不熟？<code>192.168.1.1</code> 和子网掩码 <code>.192</code> 就是这么诞生的！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 拼出 168", bits: [1,0,1,0,1,0,0,0], note: "<strong>减法挑灯拼出 <code>168</code>：</strong><code>128 + 32 + 8 = <strong>168</strong></code> → 二进制写作 <code>10101000</code>！只需小学加法就能算任意 IP 段！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 全亮 255/FF", bits: [1,1,1,1,1,1,1,1], note: "<strong>8 盏灯全亮 → 最大值 <code>255</code>：</strong><code>128+64+32+16+8+4+2+1 = 255</code>！切两半 <code>1111</code>(F) 和 <code>1111</code>(F) = 十六进制 <strong><code>0xFF</code></strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 4位打包 0x1A", bits: [0,0,0,1,1,0,1,0], note: "<strong>十六进制 4 位一打包：</strong>左 4 位 <code>0001</code> = <strong><code>1</code></strong>，右 4 位 <code>1010</code> = <code>8+2 = 10</code> = <strong><code>A</code></strong> → 写作 <strong><code>0x1A</code></strong>（十进制 <code>16+10 = 26</code>）！" }
    ];
    var weights = [128, 64, 32, 16, 8, 4, 2, 1];
    var current = 0;

    function calc(bits) {
      var dec = 0;
      for (var i = 0; i < 8; i++) if (bits[i]) dec += weights[i];
      var hex = dec.toString(16).toUpperCase();
      if (hex.length < 2) hex = "0" + hex;
      return { dec: dec, hex: hex, bin: bits.slice(0, 4).join("") + " " + bits.slice(4).join("") };
    }

    function render() {
      var s = examples[current];
      var v = calc(s.bits);
      var lampsSvg = weights.map(function (w, i) {
        var x = 24 + i * 90;
        var on = s.bits[i] === 1;
        return (
          '<rect x="' + x + '" y="36" width="76" height="106" rx="12" fill="' + (on ? "#451a03" : "#1e293b") + '" stroke="' + (on ? "#f59e0b" : "#334155") + '" stroke-width="' + (on ? 2.5 : 1.5) + '"/>' +
          '<text x="' + (x + 38) + '" y="68" text-anchor="middle" font-size="22">' + (on ? "💡" : "⚪") + "</text>" +
          '<text x="' + (x + 38) + '" y="97" text-anchor="middle" fill="' + (on ? "#fde68a" : "#94a3b8") + '" font-size="14" font-weight="800">' + w + "</text>" +
          '<rect x="' + (x + 18) + '" y="109" width="40" height="22" rx="11" fill="' + (on ? "#f59e0b" : "#0f172a") + '"/>' +
          '<text x="' + (x + 38) + '" y="124" text-anchor="middle" fill="' + (on ? "#0f172a" : "#94a3b8") + '" font-size="13" font-weight="800">' + s.bits[i] + "</text>"
        );
      }).join("");
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 228" role="img" aria-label="8盏二进制电灯演示">' +
        '<text x="200" y="24" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-weight="700">左 4 位（十六进制高位）</text>' +
        '<text x="560" y="24" text-anchor="middle" fill="#c4b5fd" font-size="11.5" font-weight="700">右 4 位（十六进制低位）</text>' +
        '<line x1="378" y1="16" x2="378" y2="152" stroke="#475569" stroke-dasharray="4 4"/>' +
        lampsSvg +
        '<rect x="24" y="160" width="230" height="52" rx="10" fill="#0c4a6e" stroke="#38bdf8"/>' +
        '<text x="139" y="180" text-anchor="middle" fill="#bae6fd" font-size="11">二进制 (Binary)</text>' +
        '<text x="139" y="201" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">' + v.bin + "</text>" +
        '<rect x="268" y="160" width="224" height="52" rx="10" fill="#064e3b" stroke="#10b981"/>' +
        '<text x="380" y="180" text-anchor="middle" fill="#a7f3d0" font-size="11">十进制 (IP 里的数字)</text>' +
        '<text x="380" y="201" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">' + v.dec + "</text>" +
        '<rect x="506" y="160" width="230" height="52" rx="10" fill="#2e1065" stroke="#a78bfa"/>' +
        '<text x="621" y="180" text-anchor="middle" fill="#ddd6fe" font-size="11">十六进制 (MAC/IPv6)</text>' +
        '<text x="621" y="201" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">0x' + v.hex + "</text>" +
        "</svg>";
      var btns = examples.map(function (st, idx) {
        return '<button type="button" class="btn-dark' + (idx === current ? " active" : "") + '" data-step="' + idx + '">' + escapeHtml(st.shortLabel) + "</button>";
      }).join("");
      containerEl.innerHTML =
        '<div class="viz-box"><div class="viz-stage">' + svg + '</div>' +
        '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.note + "</div>" +
        '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
        '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + '>← 上一步</button>' +
        '<button type="button" class="btn-dark" data-act="next"' + (current === examples.length - 1 ? " disabled" : "") + '>下一步 →</button>' +
        "</div></div></div></div>";
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () { current = parseInt(b.getAttribute("data-step"), 10); render(); });
      });
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current--; render(); } });
      if (next) next.addEventListener("click", function () { if (current < examples.length - 1) { current++; render(); } });
    }
    render();
  }

  /* 实验 0-2：lab-zero-binary-hex（可点击 8 盏电灯计算器） */
  function mountLabZeroBinaryHex(containerEl, onDone) {
    var weights = [128, 64, 32, 16, 8, 4, 2, 1];
    var bits = [0, 0, 0, 0, 0, 0, 0, 0];
    var done192 = false, done224 = false, done26 = false, reported = false;

    function getVal() {
      var dec = 0;
      for (var i = 0; i < 8; i++) if (bits[i]) dec += weights[i];
      var hex = dec.toString(16).toUpperCase();
      if (hex.length < 2) hex = "0" + hex;
      return { dec: dec, hex: hex, bin: bits.slice(0, 4).join("") + " " + bits.slice(4).join("") };
    }

    function render() {
      var v = getVal();
      if (v.dec === 192) done192 = true;
      if (v.dec === 224) done224 = true;
      if (v.dec === 26) done26 = true;
      var ms = [
        { text: "挑战 1：亲手点亮灯泡凑出十进制 192（提示：128 + 64）", done: done192 },
        { text: "挑战 2：再点亮一盏凑出子网掩码常用数 224（128 + 64 + 32）", done: done224 },
        { text: "挑战 3：凑出十六进制 0x1A（即十进制 26 = 16 + 8 + 2）", done: done26 }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var parts = [];
      for (var i = 0; i < 8; i++) if (bits[i]) parts.push(weights[i]);
      var sumText = parts.length ? parts.join(" + ") + " = " + v.dec : "全灭 = 0";

      var lampsHtml = weights.map(function (w, i) {
        var on = bits[i] === 1;
        return (
          '<button type="button" class="bit-lamp' + (on ? " on" : "") + '" data-lamp="' + i + '">' +
          '<span class="lamp-bulb">' + (on ? "💡" : "⚪") + "</span>" +
          '<span class="lamp-weight">' + w + "</span>" +
          '<span class="lamp-bit">' + (on ? "1" : "0") + "</span>" +
          "</button>"
        );
      }).join("");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        '    <div style="font-size:13px; color:#93c5fd; margin-bottom:6px;">👇 点击任意一盏灯泡开/关，实时观察三种进制同步变化！</div>' +
        '    <div class="bit-lamp-grid">' + lampsHtml + "</div>" +
        '    <div class="bit-stat-grid">' +
        '      <div style="background:#0c4a6e; border:1px solid #38bdf8; border-radius:10px; padding:10px; text-align:center;"><div style="font-size:11px; color:#bae6fd;">二进制</div><div class="bit-stat-val" style="font-size:16px; font-weight:800;">' + v.bin + "</div></div>" +
        '      <div style="background:#064e3b; border:1px solid #10b981; border-radius:10px; padding:10px; text-align:center;"><div style="font-size:11px; color:#a7f3d0;">十进制</div><div class="bit-stat-val" style="font-size:18px; font-weight:800;">' + v.dec + "</div></div>" +
        '      <div style="background:#2e1065; border:1px solid #a78bfa; border-radius:10px; padding:10px; text-align:center;"><div style="font-size:11px; color:#ddd6fe;">十六进制</div><div class="bit-stat-val" style="font-size:18px; font-weight:800;">0x' + v.hex + "</div></div>" +
        "    </div>" +
        '    <div style="margin-top:10px; font-size:12.5px; color:#fde68a;">加法算式：' + sumText + "</div>" +
        "  </div>" +
        '  <div style="padding:12px 20px; background:#1e293b; border-top:1px solid #334155; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
        '    <span style="font-size:12.5px; color:#cbd5e1;">' + (allDone ? "🎉 三个数字全部点亮通关！你已经彻底驯服二进制和十六进制啦！" : "💡 小提示：先灭掉全部灯再点目标数值最快哦！") + "</span>" +
        '    <button type="button" class="btn-dark" data-act="clear">全部关灯清零</button>' +
        "  </div>" +
        "</div>";

      containerEl.querySelectorAll("[data-lamp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-lamp"), 10);
          bits[idx] = bits[idx] ? 0 : 1;
          render();
        });
      });
      var clr = containerEl.querySelector('[data-act="clear"]');
      if (clr) clr.addEventListener("click", function () { bits = [0,0,0,0,0,0,0,0]; render(); });
    }
    render();
  }

  /* ========================================================================
   * 图解 0-3：viz-zero-osi-tcp-udp
   * ======================================================================== */
  function mountVizZeroOsiTcpUdp(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. DNS查地址", explain: "<strong>先查 114 电话簿：</strong>你在浏览器输入 <code>www.huawei.com</code>，电脑先给 DNS 服务器（<strong>UDP 端口 53</strong>）发个极快的小纸条，问出它对应的数字 IP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. TCP三次握手", explain: "<strong>挂号电话确认在听：</strong>准备取网页前，电脑和网页服务器先聊 3 句（<code>SYN → SYN+ACK → ACK</code>），确保双方都在且线路畅通，再开始传正文。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 逐层封装", explain: "<strong>快递逐层套盒：</strong>应用层写好网页请求 → 传输层贴 <strong>TCP 端口 443</strong> → 网络层贴 <strong>IP 地址</strong> → 数据链路层贴 <strong>MAC 地址</strong> → 物理层变 0/1 电光信号发出！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 路上谁看哪层", explain: "<strong>各司其职不越界：</strong>途中<strong>交换机</strong>只拆到第 2 层看 MAC；<strong>路由器</strong>拆到第 3 层看 IP；只有最终<strong>服务器</strong>才一路拆到应用层。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 对面解封装", explain: "<strong>层层拆盒交软件：</strong>服务器剥掉 MAC → 核对是自己的 IP → 看端口 <strong>443</strong> 交给加密网页服务程序，把漂亮的网页送回你的屏幕！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var layers = [
        { name: "应用层 (Data)", sub: "HTTP/HTTPS · DNS · SSH", color: "#4c1d95", stroke: "#a78bfa", hi: idx === 0 || idx === 4 },
        { name: "传输层 (Segment)", sub: "TCP / UDP + 端口号 (443 / 53)", color: "#1e3a8a", stroke: "#60a5fa", hi: idx === 1 || idx === 2 },
        { name: "网络层 (Packet)", sub: "源/目的 IP 地址 (路由器看这层)", color: "#065f46", stroke: "#34d399", hi: idx === 2 || idx === 3 },
        { name: "数据链路层 (Frame)", sub: "源/目的 MAC 地址 (交换机看这层)", color: "#78350f", stroke: "#fbbf24", hi: idx === 2 || idx === 3 },
        { name: "物理层 (Bit)", sub: "0 和 1 的电信号 / 激光脉冲", color: "#334155", stroke: "#94a3b8", hi: idx === 2 }
      ];
      var leftRows = layers.map(function (l, i) {
        var y = 34 + i * 40;
        return '<rect x="30" y="' + y + '" width="290" height="34" rx="7" fill="' + l.color + '" stroke="' + (l.hi ? "#fde047" : l.stroke) + '" stroke-width="' + (l.hi ? 2.6 : 1.2) + '"/>' +
          '<text x="175" y="' + (y + 15) + '" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">' + l.name + "</text>" +
          '<text x="175" y="' + (y + 28) + '" text-anchor="middle" fill="#e2e8f0" font-size="9.8">' + l.sub + "</text>";
      }).join("");
      var rightPanel = "";
      if (idx === 1) {
        rightPanel =
          '<rect x="380" y="34" width="350" height="194" rx="12" fill="#1e293b" stroke="#60a5fa" stroke-width="2"/>' +
          '<text x="555" y="60" text-anchor="middle" fill="#93c5fd" font-size="13.5" font-weight="700">📞 TCP 三次握手对话</text>' +
          '<text x="410" y="96" fill="#6ee7b7" font-size="12" font-weight="700">① 你 → 服务器：SYN（能听见吗？）</text>' +
          '<text x="410" y="136" fill="#fde68a" font-size="12" font-weight="700">② 服务器 → 你：SYN+ACK（能！你呢？）</text>' +
          '<text x="410" y="176" fill="#93c5fd" font-size="12" font-weight="700">③ 你 → 服务器：ACK（OK 开始传！）</text>' +
          '<text x="555" y="210" text-anchor="middle" fill="#cbd5e1" font-size="11">丢包重发 · 适合网页/下载/微信文字</text>';
      } else {
        rightPanel =
          '<rect x="380" y="34" width="350" height="194" rx="12" fill="#1e293b" stroke="#a78bfa" stroke-width="1.6"/>' +
          '<text x="555" y="62" text-anchor="middle" fill="#ddd6fe" font-size="13.5" font-weight="700">🚪 常用王牌“软件窗口号”（端口）</text>' +
          '<text x="414" y="98" fill="#fde68a" font-size="12.5" font-weight="700">DNS 查网址  →  UDP 53</text>' +
          '<text x="414" y="128" fill="#93c5fd" font-size="12.5" font-weight="700">HTTP 明文网页 → TCP 80</text>' +
          '<text x="414" y="158" fill="#6ee7b7" font-size="12.5" font-weight="700">HTTPS 加密网页 → TCP 443</text>' +
          '<text x="414" y="188" fill="#c4b5fd" font-size="12.5" font-weight="700">SSH 远程敲命令 → TCP 22</text>';
      }
      return '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="TCP/IP分层封装与端口图解">' +
        '<text x="175" y="22" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">⬇️ 封装（发信套盒） / ⬆️ 解封装（收信拆盒）</text>' +
        leftRows + rightPanel + "</svg>";
    }

    function render() {
      var s = steps[current];
      var btns = steps.map(function (st, idx) {
        return '<button type="button" class="btn-dark' + (idx === current ? " active" : "") + '" data-step="' + idx + '">' + escapeHtml(st.shortLabel) + "</button>";
      }).join("");
      containerEl.innerHTML =
        '<div class="viz-box"><div class="viz-stage">' + buildSvg(current) + '</div>' +
        '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
        '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
        '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + '>← 上一步</button>' +
        '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + '>下一步 →</button>' +
        "</div></div></div></div>";
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () { current = parseInt(b.getAttribute("data-step"), 10); render(); });
      });
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current--; render(); } });
      if (next) next.addEventListener("click", function () { if (current < steps.length - 1) { current++; render(); } });
    }
    render();
  }

  /* 实验 0-3：lab-zero-osi-tcp-udp */
  function mountLabZeroOsiTcpUdp(containerEl, onDone) {
    var st = { live: "", file: "", dnsPort: "", httpsPort: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：给「实时高清视频会议」选对最合适的传输协议", done: st.live === "udp" },
        { text: "任务 2：给「下载银行对账单 Excel」选对最合适的传输协议", done: st.file === "tcp" },
        { text: "任务 3：分别选对 DNS（查域名）和 HTTPS（加密网页）的默认端口", done: st.dnsPort === "53" && st.httpsPort === "443" }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 实时视频会议用谁？</h4><select data-k="live"><option value="">请选择...</option><option value="tcp"' + (st.live === "tcp" ? " selected" : "") + '>TCP（慢但必重传）</option><option value="udp"' + (st.live === "udp" ? " selected" : "") + '>UDP（极速低延迟）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② 下载财务报表用谁？</h4><select data-k="file"><option value="">请选择...</option><option value="tcp"' + (st.file === "tcp" ? " selected" : "") + '>TCP（可靠不丢字）</option><option value="udp"' + (st.file === "udp" ? " selected" : "") + '>UDP（丢了不管）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ DNS 查域名默认端口？</h4><select data-k="dnsPort"><option value="">请选择...</option><option value="53"' + (st.dnsPort === "53" ? " selected" : "") + '>53</option><option value="80"' + (st.dnsPort === "80" ? " selected" : "") + '>80</option><option value="22"' + (st.dnsPort === "22" ? " selected" : "") + '>22</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>④ HTTPS 加密网页端口？</h4><select data-k="httpsPort"><option value="">请选择...</option><option value="80"' + (st.httpsPort === "80" ? " selected" : "") + '>80</option><option value="443"' + (st.httpsPort === "443" ? " selected" : "") + '>443</option><option value="23"' + (st.httpsPort === "23" ? " selected" : "") + '>23</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 在上面 4 个下拉框里配对 TCP/UDP 与端口号！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>全部答对！</strong>TCP/UDP 和 4 大常用端口你已经拿捏稳了！</div>' : "") +
        "</div></div>";
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k"); st[k] = sel.value;
          if (k === "live") { st.tone = sel.value === "udp" ? "ok" : "err"; st.msg = sel.value === "udp" ? "✅ 对！实时视频怕卡顿延迟，宁丢一帧不回头补发！" : "❌ 直播/语音如果等 TCP 慢慢重传，画面会越卡越慢哦！"; }
          if (k === "file") { st.tone = sel.value === "tcp" ? "ok" : "err"; st.msg = sel.value === "tcp" ? "✅ 稳！财务报表差一个数字都完蛋，必须用可靠 TCP！" : "❌ 用 UDP 下报表少了一行账目都不知道，太危险啦！"; }
          if (k === "dnsPort") { st.tone = sel.value === "53" ? "ok" : "err"; st.msg = sel.value === "53" ? "✅ 记牢啦！DNS 默认 UDP 53 端口。" : "❌ 提示：80 是 HTTP 明文网页，22 是 SSH，DNS 是 53！"; }
          if (k === "httpsPort") { st.tone = sel.value === "443" ? "ok" : "err"; st.msg = sel.value === "443" ? "✅ 完美！带锁头的加密网页 HTTPS 默认 TCP 443！" : "❌ 提示：80 是不加密 HTTP，23 是老旧 Telnet，HTTPS 是 443！"; }
          render();
        });
      });
    }
    render();
  }

  /* ========================================================================
   * 图解 0-4：viz-zero-yunshan-cli
   * ======================================================================== */
  function mountVizZeroYunshanCli(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 大厅 < >", explain: "<strong>用户视图 <code>&lt;HUAWEI&gt;</code>：</strong>刚连上设备就在一楼参观大厅。这里只能<strong>看状态（display）</strong>、<strong>测连通（ping）</strong>和<strong>存配置（save）</strong>，改配置会报错！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 总控室 [ ]", explain: "<strong>系统视图 <code>[HUAWEI]</code>：</strong>敲 <code>system-view</code>（简写 <code>sys</code>）推门进二楼总控室！提示符变成<strong>方括号</strong>，现在能改名字、建 VLAN、配路由啦！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 网口小房间", explain: "<strong>接口视图 <code>[SW1-GE0/0/1]</code>：</strong>敲 <code>interface g0/0/1</code> 钻进 1 号网口小房间，专门开关这一个口（<code>undo shutdown</code>）或配 IP。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 退回命令", explain: "<strong>quit vs return：</strong><code>quit</code> 是一层层往外退；<code>return</code>（或 <code>Ctrl+Z</code>）是坐电梯<strong>直接一步跳回大厅 <code>&lt;SW1&gt;</code></strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. save 防断电", explain: "<strong>不保存 = 白干：</strong>平时配置只在内存里，必须回大厅 <code>&lt;SW1&gt;</code> 敲 <strong><code>save</code></strong> 写进硬盘闪存，明天停电重启也不会丢！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var rooms = [
        { x: 24, title: "一楼：用户视图", prompt: "<HUAWEI>", sub: "只看 · ping · save", hi: idx === 0 || idx === 4, color: "#0c4a6e", stroke: "#38bdf8" },
        { x: 274, title: "二楼：系统视图", prompt: "[SW1]", sub: "改全局配置 · 建 VLAN", hi: idx === 1, color: "#064e3b", stroke: "#10b981" },
        { x: 524, title: "三楼：接口视图", prompt: "[SW1-GE0/0/1]", sub: "管单个网口开关/IP", hi: idx === 2, color: "#2e1065", stroke: "#a78bfa" }
      ];
      var boxes = rooms.map(function (r) {
        return '<rect x="' + r.x + '" y="48" width="212" height="126" rx="14" fill="' + r.color + '" stroke="' + (r.hi ? "#fde047" : r.stroke) + '" stroke-width="' + (r.hi ? 3.2 : 1.5) + '"/>' +
          '<text x="' + (r.x + 106) + '" y="82" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="700">' + r.title + "</text>" +
          '<text x="' + (r.x + 106) + '" y="118" text-anchor="middle" fill="#a7f3d0" font-size="16" font-weight="800">' + escapeHtml(r.prompt) + "</text>" +
          '<text x="' + (r.x + 106) + '" y="150" text-anchor="middle" fill="#cbd5e1" font-size="11.5">' + r.sub + "</text>";
      }).join("");
      return (
        '<svg class="viz-svg" viewBox="0 0 760 236" role="img" aria-label="华为YunShan OS三级视图房间图">' +
        boxes +
        '<text x="255" y="100" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">sys →</text>' +
        '<text x="255" y="126" text-anchor="middle" fill="#94a3b8" font-size="10">← quit</text>' +
        '<text x="505" y="100" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">int →</text>' +
        '<text x="505" y="126" text-anchor="middle" fill="#94a3b8" font-size="10">← quit</text>' +
        '<path d="M 630 182 Q 380 232 130 182" fill="none" stroke="' + (idx === 3 ? "#fde047" : "#64748b") + '" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<text x="380" y="218" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">return (或 Ctrl+Z)：一键电梯直回 &lt;大厅&gt; 敲 save！</text>' +
        "</svg>"
      );
    }

    function render() {
      var s = steps[current];
      var btns = steps.map(function (st, idx) {
        return '<button type="button" class="btn-dark' + (idx === current ? " active" : "") + '" data-step="' + idx + '">' + escapeHtml(st.shortLabel) + "</button>";
      }).join("");
      containerEl.innerHTML =
        '<div class="viz-box"><div class="viz-stage">' + buildSvg(current) + '</div>' +
        '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
        '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
        '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + '>← 上一步</button>' +
        '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + '>下一步 →</button>' +
        "</div></div></div></div>";
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () { current = parseInt(b.getAttribute("data-step"), 10); render(); });
      });
      var prev = containerEl.querySelector('[data-act="prev"]');
      var next = containerEl.querySelector('[data-act="next"]');
      if (prev) prev.addEventListener("click", function () { if (current > 0) { current--; render(); } });
      if (next) next.addEventListener("click", function () { if (current < steps.length - 1) { current++; render(); } });
    }
    render();
  }

  /* 实验 0-4：lab-zero-yunshan-cli（真实可输入的华为 YunShan OS 模拟器） */
  function mountLabZeroYunshanCli(containerEl, onDone) {
    var st = {
      view: "user", // user | sys | int
      name: "HUAWEI",
      portUp: false,
      saved: false,
      enteredSys: false,
      renamed: false,
      log: [
        { cls: "cli-sim-line-tip", text: "✨ 欢迎登录华为 YunShan OS 迷你练习终端！（可手动打字按回车，也可点下方快捷命令）" },
        { cls: "cli-sim-line-tip", text: "💡 试试先敲 `?` 看帮助，或者故意在大厅直接敲 `sysname SW1` 看看会报什么错！" }
      ],
      reported: false
    };

    function promptStr() {
      if (st.view === "user") return "<" + st.name + ">";
      if (st.view === "sys") return "[" + st.name + "]";
      return "[" + st.name + "-GigabitEthernet0/0/1]";
    }

    function push(cls, text) {
      st.log.push({ cls: cls, text: text });
      if (st.log.length > 40) st.log.shift();
    }

    function execCmd(raw) {
      var cmd = String(raw || "").trim();
      if (!cmd) return;
      push("cli-sim-line-cmd", promptStr() + " " + cmd);
      var low = cmd.toLowerCase();

      if (cmd === "?") {
        if (st.view === "user") push("cli-sim-line-tip", "当前【用户视图】常用命令:  system-view(进总控室)  display version  save(保存配置)");
        else if (st.view === "sys") push("cli-sim-line-tip", "当前【系统视图】常用命令:  sysname <名字>  interface g0/0/1  quit(退一层)  return(回大厅)");
        else push("cli-sim-line-tip", "当前【接口视图】常用命令:  undo shutdown(开启网口)  shutdown(关闭)  quit  return");
        render(); return;
      }
      if (low === "display version" || low === "dis ver") {
        push("cli-sim-line-ok", "Huawei YunShan OS Software (练习仿真版) · 设备当前名: " + st.name + " · G0/0/1 状态: " + (st.portUp ? "UP" : "DOWN"));
        render(); return;
      }
      if (low === "system-view" || low === "sys") {
        if (st.view === "user") { st.view = "sys"; st.enteredSys = true; push("cli-sim-line-ok", "Enter system view, return user view with return command.（已进入二楼总控室！）"); }
        else push("cli-sim-line-tip", "你已经在配置视图里面啦，不用再敲 system-view。");
        render(); return;
      }
      if (low.indexOf("sysname ") === 0) {
        if (st.view !== "sys") {
          push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：不能在" + (st.view === "user" ? "尖括号大厅" : "接口小房间") + "改名字！先去 [方括号系统视图] 再敲！）");
        } else {
          var newName = cmd.slice(8).trim();
          if (newName) { st.name = newName; if (newName.toUpperCase() === "SW1") st.renamed = true; push("cli-sim-line-ok", "设备名已改为 " + st.name + "！"); }
        }
        render(); return;
      }
      if (low === "interface g0/0/1" || low === "int g0/0/1" || low === "interface gigabitethernet 0/0/1") {
        if (st.view === "user") push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：大厅不能直接进网口房间，请先敲 system-view 进总控室！）");
        else { st.view = "int"; push("cli-sim-line-ok", "已进入千兆 1 号网口小房间 [G0/0/1]！（当前端口默认状态：" + (st.portUp ? "UP" : "SHUTDOWN 关闭") + "）"); }
        render(); return;
      }
      if (low === "undo shutdown") {
        if (st.view !== "int") push("cli-sim-line-err", "Error: 请先进入 interface g0/0/1 网口房间再开端口！");
        else { st.portUp = true; push("cli-sim-line-ok", "Interface GigabitEthernet0/0/1 has turned into UP state!（网口已成功点亮开启！）"); }
        render(); return;
      }
      if (low === "shutdown") {
        if (st.view !== "int") push("cli-sim-line-err", "Error: 请先进入接口视图！");
        else { st.portUp = false; push("cli-sim-line-tip", "端口已关闭（想反悔请敲 undo shutdown）"); }
        render(); return;
      }
      if (low === "quit" || low === "q") {
        if (st.view === "int") { st.view = "sys"; push("cli-sim-line-tip", "已退回上一级【系统视图】"); }
        else if (st.view === "sys") { st.view = "user"; push("cli-sim-line-tip", "已退回【用户视图大厅 < >】"); }
        else push("cli-sim-line-tip", "你已经在最外面的大厅啦！");
        render(); return;
      }
      if (low === "return") {
        st.view = "user"; push("cli-sim-line-ok", "坐电梯一键直达【用户视图大厅 <" + st.name + ">】！");
        render(); return;
      }
      if (low === "save") {
        if (st.view !== "user") push("cli-sim-line-err", "Error: 只能在尖括号【用户视图大厅】保存！请先敲 return 回大厅再 save！");
        else { st.saved = true; push("cli-sim-line-ok", "Configuration saved successfully!（配置已安全写入闪存，断电不丢！）"); }
        render(); return;
      }
      push("cli-sim-line-err", "Error: 没认出命令 `" + cmd + "`，可以敲 `?` 查看当前房间能用的命令哦！");
      render();
    }

    function render() {
      var ms = [
        { text: "任务 1：敲 `system-view` 进入方括号系统视图（总控室）", done: st.enteredSys },
        { text: "任务 2：在系统视图敲 `sysname SW1` 把设备改名为 SW1", done: st.renamed },
        { text: "任务 3：进 `interface g0/0/1` 并敲 `undo shutdown` 开启网口", done: st.portUp },
        { text: "任务 4：敲 `return` 回尖括号大厅，再敲 `save` 存档防断电", done: st.saved && st.renamed && st.portUp }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      var logHtml = st.log.map(function (item) {
        return '<div class="' + item.cls + '">' + escapeHtml(item.text) + "</div>";
      }).join("");
      var quicks = ["system-view", "sysname SW1", "interface g0/0/1", "undo shutdown", "return", "save", "quit", "?"];
      var quickHtml = quicks.map(function (q) {
        return '<button type="button" class="cli-quick-chip" data-quick="' + escapeAttr(q) + '">' + escapeHtml(q) + "</button>";
      }).join("");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box" style="padding:16px; background:#0f172a;">' +
        '  <div class="cli-sim-terminal" style="margin:0 auto;">' +
        '    <div class="cli-sim-bar"><span>Huawei YunShan OS · 练习终端</span><span>当前房间：' + (st.view === "user" ? "用户大厅" : st.view === "sys" ? "系统总控室" : "GE0/0/1 网口") + "</span></div>" +
        '    <div class="cli-sim-log" id="cli-sim-log-box">' + logHtml + "</div>" +
        '    <div class="cli-sim-input-row">' +
        '      <span class="cli-sim-prompt">' + escapeHtml(promptStr()) + "</span>" +
        '      <input type="text" class="cli-sim-input" id="cli-sim-input-box" placeholder="输入命令按回车（支持 Tab 补全，或敲 ?）" />' +
        '      <button type="button" class="btn-dark active" id="cli-sim-run-btn">执行</button>' +
        "    </div>" +
        '    <div class="cli-quick-chips">' + quickHtml + "</div>" +
        "  </div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:12px;">🎉 <strong>恭喜通关！</strong>你已经亲手在华为黑框里完成「进房间 → 改名 → 开网口 → 回大厅保存」整套基本功啦！</div>' : "") +
        "</div>";

      var input = containerEl.querySelector("#cli-sim-input-box");
      var runBtn = containerEl.querySelector("#cli-sim-run-btn");
      var logBox = containerEl.querySelector("#cli-sim-log-box");
      if (logBox && typeof logBox.scrollTop === "number") logBox.scrollTop = 99999;
      if (runBtn && input) {
        runBtn.addEventListener("click", function () { execCmd(input.value); });
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            execCmd(input.value);
            return;
          }
          if (e.key === "Tab") {
            e.preventDefault();
            var rawVal = String(input.value || "");
            var lowVal = rawVal.trimStart().toLowerCase();
            if (!lowVal) return;
            var candidates =
              st.view === "user"
                ? ["system-view", "display version", "save", "quit"]
                : st.view === "sys"
                ? ["sysname ", "interface g0/0/1", "display version", "quit", "return"]
                : ["undo shutdown", "shutdown", "quit", "return"];
            var matches = candidates.filter(function (c) {
              return c.toLowerCase().indexOf(lowVal) === 0;
            });
            if (matches.length === 1) {
              input.value = matches[0];
            } else if (matches.length > 1) {
              var lcp = matches[0];
              for (var mi = 1; mi < matches.length; mi++) {
                var k = 0;
                while (k < lcp.length && k < matches[mi].length && lcp[k].toLowerCase() === matches[mi][k].toLowerCase()) {
                  k++;
                }
                lcp = lcp.slice(0, k);
              }
              push("cli-sim-line-tip", "Tab 候选命令: " + matches.map(function (m) { return m.trim(); }).join("  |  "));
              var nextVal = lcp.length > lowVal.length ? lcp : rawVal;
              render();
              var refreshedInput = containerEl.querySelector("#cli-sim-input-box");
              if (refreshedInput) {
                refreshedInput.value = nextVal;
                refreshedInput.focus();
              }
            }
          }
        });
      }
      containerEl.querySelectorAll("[data-quick]").forEach(function (b) {
        b.addEventListener("click", function () { execCmd(b.getAttribute("data-quick")); });
      });
    }
    render();
  }

  function escapeAttr(s) { return escapeHtml(s); }

  regViz("viz-zero-network-world", mountVizZeroNetworkWorld);
  regLab("lab-zero-network-world", mountLabZeroNetworkWorld);
  regViz("viz-zero-binary-hex", mountVizZeroBinaryHex);
  regLab("lab-zero-binary-hex", mountLabZeroBinaryHex);
  regViz("viz-zero-osi-tcp-udp", mountVizZeroOsiTcpUdp);
  regLab("lab-zero-osi-tcp-udp", mountLabZeroOsiTcpUdp);
  regViz("viz-zero-yunshan-cli", mountVizZeroYunshanCli);
  regLab("lab-zero-yunshan-cli", mountLabZeroYunshanCli);
})();
