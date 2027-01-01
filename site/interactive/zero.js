/* 数通小白成长营 — 阶段 0：零基础启蒙预备营互动组件（0-1 ~ 0-4 · V2.0 升级版）
 * 严格使用纯 ES5 语法（var + function），零定时器，兼容 390px 移动端与 prefers-reduced-motion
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

  function buildPacketChip(text, bg, stroke, textColor) {
    var w = Math.max(54, text.length * 8.6 + 18);
    var x0 = -Math.round(w / 2);
    return (
      '<rect x="' + x0 + '" y="-11" width="' + w + '" height="22" rx="11" fill="' + bg + '" stroke="' + stroke + '" stroke-width="1.6" />' +
      '<text x="0" y="3.5" text-anchor="middle" fill="' + (textColor || "#f8fafc") + '" font-size="10" font-weight="700">' + escapeHtml(text) + "</text>"
    );
  }

  function buildAnimatedPacket(pathD, dur, begin, text, bg, stroke, textColor) {
    return (
      "<g>" +
      buildPacketChip(text, bg, stroke, textColor) +
      '<animateMotion path="' + pathD + '" dur="' + dur + '" begin="' + (begin || "0s") + '" repeatCount="indefinite" fill="freeze" />' +
      "</g>"
    );
  }

  function buildAnimatedDot(pathD, dur, begin, r, fill) {
    return (
      '<circle r="' + (r || 5) + '" fill="' + (fill || "#fde047") + '">' +
      '<animateMotion path="' + pathD + '" dur="' + dur + '" begin="' + (begin || "0s") + '" repeatCount="indefinite" fill="freeze" />' +
      "</circle>"
    );
  }

  function renderTraceStrip(hops) {
    var i, parts = [];
    for (i = 0; i < hops.length; i++) {
      if (i > 0) parts.push('<span class="trunk-trace-arrow">→</span>');
      parts.push('<span class="trunk-trace-hop ' + (hops[i].cls || "") + '">' + escapeHtml(hops[i].text) + "</span>");
    }
    return '<div class="trunk-trace-strip">' + parts.join("") + "</div>";
  }

  function renderVizShell(containerEl, steps, current, svg, onChange, onReplay) {
    var s = steps[current];
    var btns = "";
    var i;
    for (i = 0; i < steps.length; i++) {
      btns += '<button type="button" class="btn-dark' + (i === current ? " active" : "") + '" data-step="' + i + '">' + escapeHtml(steps[i].shortLabel) + "</button>";
    }
    containerEl.innerHTML =
      '<div class="viz-box"><div class="viz-stage">' + svg + "</div>" +
      '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + (s.explain || s.note || "") + "</div>" +
      '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
      (typeof onReplay === "function" ? '<button type="button" class="btn-dark" data-act="replay">↻ 重播本步动画</button>' : "") +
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
    var replay = containerEl.querySelector('[data-act="replay"]');
    var prev = containerEl.querySelector('[data-act="prev"]');
    var next = containerEl.querySelector('[data-act="next"]');
    if (replay && typeof onReplay === "function") replay.addEventListener("click", function () { onReplay(); });
    if (prev) prev.addEventListener("click", function () { if (current > 0) onChange(current - 1); });
    if (next) next.addEventListener("click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * 0-1：认识网络硬件、线缆与网速真相（viz-zero-network-world & lab-zero-network-world）
   * ======================================================================== */
  function mountVizZeroNetworkWorld(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 家里四合一",
        banner: "家用小路由器一人打 4 份工：5 人家里够用，200 人公司流量一挤直接卡爆！",
        explain:
          "<strong>家用小无线路由器其实一人打四份工：</strong>背面黄色口当交换机、蓝色口当路由器、简易防蹭网当防火墙、外面几根天线当 Wi-Fi AP。家里 5 个人够用，200 人公司一秒卡爆！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 企业专业分工",
        banner: "企业机房把 4 种活拆给 4 台专业铁盒子，数据包按分工流水线接力！",
        explain:
          "<strong>企业机房把活拆给 4 台专业铁盒子：</strong>交换机（24/48 口连办公电脑）→ 路由器（连运营商跨网选路）→ 防火墙（门口安检拦黑客）→ AC + 天花板瘦 AP（管全楼无线漫游）。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 三种常见线缆",
        banner: "电信号双绞线最多 100m · 激光光纤跑数公里 · 浅蓝 Console 线开局救命！",
        explain:
          "<strong>认清三种最常见线：</strong>① 双绞线（RJ45 水晶头，走电，最多 <strong>100 米</strong>）；② 光纤 + SFP 光模块（走激光，跑几公里不怕干扰）；③ 浅蓝 Console 调试线（新设备没 IP 时直连敲第一行命令）。"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 宽带 ÷8 真相",
        banner: "100 Mbps 小水杯每秒倒进「÷ 8」漏斗 → 电脑收到 12.5 MB/s 大水壶！",
        explain:
          "<strong>100M 宽带为什么下载只有 12.5MB/s？</strong>运营商写的是小写 <code>b</code>（比特 Mbps），电脑存文件用大写 <code>B</code>（字节 MB/s）。<strong>1 字节 = 8 比特</strong>，所以 <code>100 ÷ 8 = 12.5 MB/s</code>，不是运营商偷流量！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 网络拓扑图",
        banner: "星型怕中心坏 · 树型逐层汇聚 · 网状主路断一根立刻自动切换备份线！",
        explain:
          "<strong>工程师看图说话的 3 种拓扑：</strong>星型（最常见，全插一台中心交换机）、树型（公司大楼逐层汇聚）、网状（关键节点多拉备份线，断一根还能走另一根）。"
      }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXray(idx) {
      var body = "";
      var note = "";
      var noteColor = "#bae6fd";
      if (idx === 0) {
        body =
          '<g class="pkt-tag-pop">' +
          '<rect x="28" y="242" width="166" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="111" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.5" font-weight="700">黄口 LAN = 兼职交换机</text>' +
          '<rect x="204" y="242" width="166" height="36" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="287" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.5" font-weight="700">蓝口 WAN = 兼职路由器</text>' +
          '<rect x="380" y="242" width="170" height="36" rx="6" fill="#4c0519" stroke="#f43f5e" />' +
          '<text x="465" y="264" text-anchor="middle" fill="#fecdd3" font-size="10.5" font-weight="700">防蹭网 = 兼职防火墙</text>' +
          '<rect x="560" y="242" width="172" height="36" rx="6" fill="#2e1065" stroke="#a78bfa" />' +
          '<text x="646" y="264" text-anchor="middle" fill="#ede9fe" font-size="10.5" font-weight="700">小天线 = 兼职 Wi-Fi AP</text>' +
          "</g>";
        note = "瓶颈：小 CPU + 小内存扛不住 200 人同时刷视频，必须拆成企业专用设备！";
        noteColor = "#fcd34d";
      } else if (idx === 1) {
        body =
          '<rect x="28" y="242" width="166" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="111" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.4" font-weight="700">S 系列 · 交换机 (24/48口)</text>' +
          '<rect x="204" y="242" width="166" height="36" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="287" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.4" font-weight="700">AR/NE · 路由器 (跨网选路)</text>' +
          '<rect x="380" y="242" width="170" height="36" rx="6" fill="#4c0519" stroke="#f43f5e" />' +
          '<text x="465" y="264" text-anchor="middle" fill="#fecdd3" font-size="10.4" font-weight="700">USG · 防火墙 (安检拦黑客)</text>' +
          '<rect x="560" y="242" width="172" height="36" rx="6" fill="#2e1065" stroke="#a78bfa" />' +
          '<text x="646" y="264" text-anchor="middle" fill="#ede9fe" font-size="10.4" font-weight="700">AC+瘦 AP · 全楼无线漫游</text>';
        note = "记住华为设备家族代号：交换机 S / 路由器 AR & NE / 防火墙 USG / 无线 AC+AP！";
        noteColor = "#6ee7b7";
      } else if (idx === 2) {
        body =
          '<rect x="28" y="242" width="228" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="142" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.4" font-weight="700">RJ45 双绞线 | 铜丝电信号 | ≤100m</text>' +
          '<rect x="266" y="242" width="228" height="36" rx="6" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#fde68a" font-size="10.4" font-weight="700">光纤 + SFP | 激光脉冲 | 数公里+</text>' +
          '<rect x="504" y="242" width="228" height="36" rx="6" fill="#2e1065" stroke="#a78bfa" />' +
          '<text x="618" y="264" text-anchor="middle" fill="#ede9fe" font-size="10.4" font-weight="700">Console 线 | 近距串口 | 开箱必用</text>';
        note = "避坑：500m 跨楼拉普通网线必衰耗！光纤口绝不能用肉眼直视激光！";
        noteColor = "#fda4af";
      } else if (idx === 3) {
        body =
          '<rect x="28" y="242" width="228" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="142" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.8" font-weight="700">100 Mbps ÷ 8 = 12.5 MB/s</text>' +
          '<rect x="266" y="242" width="228" height="36" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.8" font-weight="700">300 Mbps ÷ 8 = 37.5 MB/s</text>' +
          '<rect x="504" y="242" width="228" height="36" rx="6" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="618" y="264" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">1000 Mbps ÷ 8 = 125 MB/s</text>';
        note = "换算铁律：小写 b = bit（比特），大写 B = Byte（字节），1 Byte = 8 bits！";
        noteColor = "#fde68a";
      } else {
        body =
          '<rect x="28" y="242" width="228" height="36" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="142" y="264" text-anchor="middle" fill="#e0f2fe" font-size="10.4" font-weight="700">星型：成本低 · 怕中心 SW 挂</text>' +
          '<rect x="266" y="242" width="228" height="36" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="264" text-anchor="middle" fill="#d1fae5" font-size="10.4" font-weight="700">树型：核心→汇聚→接入易扩展</text>' +
          '<rect x="504" y="242" width="228" height="36" rx="6" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="618" y="264" text-anchor="middle" fill="#fde68a" font-size="10.4" font-weight="700">网状：多备份高可靠 · 线缆贵</text>';
        note = "企业核心区常用网状/双上行冗余，普通办公工位用星型挂在接入交换机上！";
        noteColor = "#6ee7b7";
      }
      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 工程师 X 光对照栏（关键参数与口诀）</text>' +
        body +
        '<text x="380" y="300" text-anchor="middle" fill="' + noteColor + '" font-size="11" font-weight="700">' + escapeHtml(note) + "</text>"
      );
    }

    function buildStage(idx) {
      if (idx === 0) {
        return (
          '<line x1="115" y1="86" x2="220" y2="112" stroke="#38bdf8" stroke-width="3" class="pkt-link-march" />' +
          '<line x1="115" y1="168" x2="220" y2="146" stroke="#a78bfa" stroke-width="3" class="pkt-link-march" />' +
          '<line x1="540" y1="128" x2="650" y2="128" stroke="#10b981" stroke-width="3.5" class="pkt-link-march" />' +
          '<rect x="24" y="64" width="92" height="44" rx="8" fill="#1e293b" stroke="#38bdf8" /><text x="70" y="90" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">💻 电脑</text>' +
          '<rect x="24" y="146" width="92" height="44" rx="8" fill="#1e293b" stroke="#a78bfa" /><text x="70" y="172" text-anchor="middle" fill="#ede9fe" font-size="11" font-weight="700">📱 手机</text>' +
          '<rect x="220" y="52" width="320" height="154" rx="14" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" class="pkt-node-pulse" />' +
          '<text x="380" y="75" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">🏠 家用小盒子（四合一挤在一起）</text>' +
          '<rect x="236" y="88" width="136" height="46" rx="8" fill="#0c4a6e" stroke="#38bdf8" /><text x="304" y="115" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">黄口 LAN · 交换机</text>' +
          '<rect x="388" y="88" width="136" height="46" rx="8" fill="#064e3b" stroke="#10b981" /><text x="456" y="115" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">蓝口 WAN · 路由器</text>' +
          '<rect x="236" y="146" width="136" height="46" rx="8" fill="#4c0519" stroke="#f43f5e" /><text x="304" y="173" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">防蹭网 · 防火墙</text>' +
          '<rect x="388" y="146" width="136" height="46" rx="8" fill="#2e1065" stroke="#a78bfa" /><text x="456" y="173" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">天线 · Wi-Fi AP</text>' +
          '<rect x="650" y="96" width="88" height="64" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="694" y="124" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">🌐 外网</text>' +
          '<text x="694" y="142" text-anchor="middle" fill="#a7f3d0" font-size="9.5">运营商光猫</text>' +
          buildAnimatedPacket("M 115 86 L 245 110 L 520 110 L 650 128", "2.6s", "0s", "刷视频", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 115 168 L 245 168 L 456 122 L 650 128", "2.8s", "0.9s", "Wi-Fi", "#6d28d9", "#c4b5fd", "#fff") +
          '<g class="pkt-drop-shake"><rect x="556" y="64" width="82" height="24" rx="12" fill="#4c0519" stroke="#fb7185" />' +
          '<text x="597" y="80" text-anchor="middle" fill="#fecdd3" font-size="9.4" font-weight="700">200人=爆!</text></g>'
        );
      }
      if (idx === 1) {
        return (
          '<line x1="168" y1="128" x2="216" y2="128" stroke="#38bdf8" stroke-width="3.6" class="pkt-link-march" />' +
          '<line x1="358" y1="128" x2="404" y2="128" stroke="#a78bfa" stroke-width="3.6" class="pkt-link-march" />' +
          '<line x1="546" y1="128" x2="594" y2="128" stroke="#10b981" stroke-width="3.6" class="pkt-link-march" />' +
          '<rect x="26" y="72" width="142" height="112" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="97" y="106" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🔀 交换机</text>' +
          '<text x="97" y="129" text-anchor="middle" fill="#bae6fd" font-size="10.5">24/48 口接电脑</text>' +
          '<text x="97" y="150" text-anchor="middle" fill="#7dd3fc" font-size="10">型号带 S</text>' +
          '<rect x="216" y="72" width="142" height="112" rx="12" fill="#2e1065" stroke="#a78bfa" stroke-width="2" />' +
          '<text x="287" y="106" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">📡 AC+AP</text>' +
          '<text x="287" y="129" text-anchor="middle" fill="#ddd6fe" font-size="10.5">吸顶无线漫游</text>' +
          '<text x="287" y="150" text-anchor="middle" fill="#c4b5fd" font-size="10">集中管全楼</text>' +
          '<rect x="404" y="72" width="142" height="112" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="475" y="106" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🌐 路由器</text>' +
          '<text x="475" y="129" text-anchor="middle" fill="#a7f3d0" font-size="10.5">跨网选路出口</text>' +
          '<text x="475" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10">型号带 AR/NE</text>' +
          '<rect x="594" y="72" width="142" height="112" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="2" />' +
          '<text x="665" y="106" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🛡️ 防火墙</text>' +
          '<text x="665" y="129" text-anchor="middle" fill="#fecdd3" font-size="10.5">安检拦黑客</text>' +
          '<text x="665" y="150" text-anchor="middle" fill="#fda4af" font-size="10">型号带 USG</text>' +
          buildAnimatedPacket("M 97 192 L 287 192 L 475 192 L 665 192", "2.8s", "0s", "合规流量 ✓", "#059669", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 744 62 L 665 62", "1.9s", "0.5s", "扫描包 ✕", "#be123c", "#fb7185", "#fff")
        );
      }
      if (idx === 2) {
        return (
          '<rect x="24" y="54" width="224" height="150" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="136" y="80" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="700">🔌 双绞线 (RJ45)</text>' +
          '<line x1="48" y1="118" x2="224" y2="118" stroke="#60a5fa" stroke-width="6" stroke-linecap="round" />' +
          '<text x="136" y="150" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">极限距离：≤ 100 米</text>' +
          '<text x="136" y="176" text-anchor="middle" fill="#cbd5e1" font-size="10.5">铜丝走电信号 · 同层办公</text>' +
          buildAnimatedDot("M 50 118 L 222 118", "1.6s", "0s", 6, "#38bdf8") +
          '<rect x="268" y="54" width="224" height="150" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="380" y="80" text-anchor="middle" fill="#fcd34d" font-size="13" font-weight="700">✨ 光纤 + SFP 模块</text>' +
          '<line x1="292" y1="118" x2="468" y2="118" stroke="#fbbf24" stroke-width="4.5" stroke-dasharray="10 4" class="pkt-link-march" />' +
          '<text x="380" y="150" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">距离：数公里 ~ 几十公里</text>' +
          '<text x="380" y="176" text-anchor="middle" fill="#cbd5e1" font-size="10.5">激光高速传输 · 跨楼骨干</text>' +
          buildAnimatedDot("M 294 118 L 466 118", "0.9s", "0s", 5.5, "#fef08a") +
          '<rect x="512" y="54" width="224" height="150" rx="12" fill="#1e293b" stroke="#a78bfa" stroke-width="2" />' +
          '<text x="624" y="80" text-anchor="middle" fill="#c4b5fd" font-size="13" font-weight="700">🛠️ Console 调试线</text>' +
          '<line x1="536" y1="118" x2="712" y2="118" stroke="#818cf8" stroke-width="5" stroke-dasharray="4 4" class="pkt-link-march" />' +
          '<text x="624" y="150" text-anchor="middle" fill="#e9d5ff" font-size="11.5" font-weight="700">新设备开箱救命线</text>' +
          '<text x="624" y="176" text-anchor="middle" fill="#cbd5e1" font-size="10.5">没 IP 时直连敲首条命令</text>' +
          buildAnimatedPacket("M 548 118 L 700 118", "2.0s", "0s", "CLI>", "#5b21b6", "#c4b5fd", "#fff")
        );
      }
      if (idx === 3) {
        return (
          '<rect x="28" y="64" width="248" height="128" rx="14" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="152" y="96" text-anchor="middle" fill="#bae6fd" font-size="11.5" font-weight="700">运营商广告单位（小写 b）</text>' +
          '<text x="152" y="138" text-anchor="middle" fill="#fff" font-size="30" font-weight="800">100 Mbps</text>' +
          '<text x="152" y="168" text-anchor="middle" fill="#e0f2fe" font-size="11">每秒 100 兆小杯水 (bit)</text>' +
          '<line x1="276" y1="128" x2="484" y2="128" stroke="#f59e0b" stroke-width="4" class="pkt-link-march" />' +
          '<rect x="330" y="98" width="100" height="60" rx="30" fill="#f59e0b" class="pkt-node-pulse" />' +
          '<text x="380" y="136" text-anchor="middle" fill="#0f172a" font-size="22" font-weight="800">÷ 8</text>' +
          '<text x="380" y="182" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">8 bits → 1 Byte</text>' +
          '<rect x="484" y="64" width="248" height="128" rx="14" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="608" y="96" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">下载软件显示（大写 B）</text>' +
          '<text x="608" y="138" text-anchor="middle" fill="#fff" font-size="30" font-weight="800">12.5 MB/s</text>' +
          '<text x="608" y="168" text-anchor="middle" fill="#d1fae5" font-size="11">每秒 12.5 大壶水 (Byte)</text>' +
          buildAnimatedPacket("M 262 76 L 380 76", "1.4s", "0s", "8×bit", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 380 76 L 498 76", "1.4s", "0.7s", "1×Byte", "#059669", "#6ee7b7", "#fff")
        );
      }
      return (
        '<rect x="20" y="50" width="224" height="156" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6" />' +
        '<text x="132" y="74" text-anchor="middle" fill="#38bdf8" font-size="12.5" font-weight="700">⭐ 星型拓扑（最常见）</text>' +
        '<line x1="132" y1="128" x2="72" y2="98" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="132" y1="128" x2="192" y2="98" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="132" y1="128" x2="72" y2="162" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="132" y1="128" x2="192" y2="162" stroke="#94a3b8" stroke-width="2" />' +
        '<circle cx="132" cy="128" r="16" fill="#2563eb" /><text x="132" y="132" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">SW</text>' +
        '<circle cx="72" cy="98" r="9" fill="#475569" /><circle cx="192" cy="98" r="9" fill="#475569" />' +
        '<circle cx="72" cy="162" r="9" fill="#475569" /><circle cx="192" cy="162" r="9" fill="#475569" />' +
        buildAnimatedDot("M 72 98 L 132 128 L 192 162", "1.9s", "0s", 4.5, "#38bdf8") +
        '<text x="132" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">加电脑容易 · 怕中心挂</text>' +
        '<rect x="268" y="50" width="224" height="156" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="1.6" />' +
        '<text x="380" y="74" text-anchor="middle" fill="#34d399" font-size="12.5" font-weight="700">🌳 树型拓扑（大楼分层）</text>' +
        '<line x1="380" y1="96" x2="330" y2="132" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="380" y1="96" x2="430" y2="132" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="330" y1="132" x2="304" y2="164" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="330" y1="132" x2="356" y2="164" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="430" y1="132" x2="404" y2="164" stroke="#94a3b8" stroke-width="2" />' +
        '<line x1="430" y1="132" x2="456" y2="164" stroke="#94a3b8" stroke-width="2" />' +
        '<circle cx="380" cy="96" r="12" fill="#059669" /><circle cx="330" cy="132" r="10" fill="#0284c7" /><circle cx="430" cy="132" r="10" fill="#0284c7" />' +
        '<circle cx="304" cy="164" r="7" fill="#475569" /><circle cx="356" cy="164" r="7" fill="#475569" /><circle cx="404" cy="164" r="7" fill="#475569" /><circle cx="456" cy="164" r="7" fill="#475569" />' +
        buildAnimatedDot("M 304 164 L 330 132 L 380 96 L 430 132 L 456 164", "2.4s", "0s", 4.5, "#34d399") +
        '<text x="380" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">核心 → 汇聚 → 接入</text>' +
        '<rect x="516" y="50" width="224" height="156" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6" />' +
        '<text x="628" y="74" text-anchor="middle" fill="#fcd34d" font-size="12.5" font-weight="700">🕸️ 网状拓扑（高可靠）</text>' +
        '<polygon points="628,90 572,126 592,166 664,166 684,126" fill="none" stroke="#f59e0b" stroke-width="2" />' +
        '<line x1="628" y1="90" x2="592" y2="166" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" class="pkt-link-march" />' +
        '<line x1="628" y1="90" x2="664" y2="166" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" />' +
        '<line x1="572" y1="126" x2="684" y2="126" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" />' +
        '<circle cx="628" cy="90" r="9" fill="#d97706" /><circle cx="572" cy="126" r="9" fill="#d97706" />' +
        '<circle cx="684" cy="126" r="9" fill="#d97706" /><circle cx="592" cy="166" r="9" fill="#d97706" /><circle cx="664" cy="166" r="9" fill="#d97706" />' +
        buildAnimatedDot("M 572 126 L 628 90 L 664 166 L 592 166", "2.1s", "0s", 4.5, "#fde047") +
        '<text x="628" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">断一线立刻绕道备线</text>'
      );
    }

    function render() {
      var s = steps[current];
      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="零基础认识网络硬件、线缆与网速动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        buildStage(current) +
        buildXray(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabZeroNetworkWorld(containerEl, onDone) {
    function initCfg() {
      return { cable: "utp", speed: "300", boot: "wifi" };
    }
    var cfg = initCfg();
    var selected = "cable";
    var verified = { cable: false, speed: false, boot: false };
    var tested = false;
    var replayKey = 0;
    var feedback = "👉 当前机房开局存在 3 个经典新手坑！点击下方卡片切换正确选型，再点「🚀 发起机房验收测试」验证！";
    var tone = "info";
    var reported = false;

    function evalAll() {
      var okCable = cfg.cable === "fiber";
      var okSpeed = cfg.speed === "37.5";
      var okBoot = cfg.boot === "console";
      return { okCable: okCable, okSpeed: okSpeed, okBoot: okBoot };
    }

    function runAcceptance() {
      var r = evalAll();
      tested = true;
      replayKey += 1;
      verified.cable = r.okCable;
      verified.speed = r.okSpeed;
      verified.boot = r.okBoot;
      if (r.okCable && r.okSpeed && r.okBoot) {
        tone = "ok";
        feedback = "✅ 机房验收 3/3 全绿通过！500m 光纤光衰 -3dBm 稳如磐石、300M 宽带实测约 37.5 MB/s、Console 串口成功进入 <HUAWEI>！";
      } else {
        var errs = [];
        if (!r.okCable) {
          errs.push(cfg.cable === "utp" ? "① 500m 拉双绞线超 100m 极限，接口 UP 不了" : "① Console 线仅数米调试用，不能当跨楼干线");
        }
        if (!r.okSpeed) {
          errs.push(cfg.speed === "300" ? "② 宽带 300Mbps 需 ÷8 换算成 MB/s" : "② 12.5MB/s 是 100M 宽带速度，300M 是它的 3 倍");
        }
        if (!r.okBoot) {
          errs.push("③ 新拆箱交换机无 IP 无 Wi-Fi，远程进不去，必须插 Console 线");
        }
        tone = "err";
        feedback = "❌ 验收未通过：" + errs.join("；") + "。";
      }
      render();
    }

    function buildSvg() {
      var r = evalAll();
      var cOk = tested && r.okCable;
      var cErr = tested && !r.okCable;
      var sOk = tested && r.okSpeed;
      var sErr = tested && !r.okSpeed;
      var bOk = tested && r.okBoot;
      var bErr = tested && !r.okBoot;

      var cStroke = selected === "cable" ? "#fde047" : cOk ? "#10b981" : cErr ? "#f43f5e" : "#38bdf8";
      var sStroke = selected === "speed" ? "#fde047" : sOk ? "#10b981" : sErr ? "#f43f5e" : "#38bdf8";
      var bStroke = selected === "boot" ? "#fde047" : bOk ? "#10b981" : bErr ? "#f43f5e" : "#38bdf8";

      var cableAnim = cOk
        ? buildAnimatedPacket("M 66 96 L 194 96", "1.4s", "0s", "激光 ✓", "#059669", "#6ee7b7", "#fff")
        : cErr
        ? buildAnimatedPacket("M 66 96 L 136 96", "1.4s", "0s", "衰耗 ✕", "#be123c", "#fb7185", "#fff")
        : "";
      var speedAnim = sOk
        ? buildAnimatedPacket("M 314 96 L 444 96", "1.5s", "0s", "37.5MB/s", "#059669", "#6ee7b7", "#fff")
        : sErr
        ? buildAnimatedPacket("M 314 96 L 384 96", "1.5s", "0s", "算错 ✕", "#be123c", "#fb7185", "#fff")
        : "";
      var bootAnim = bOk
        ? buildAnimatedPacket("M 564 96 L 694 96", "1.5s", "0s", "CLI> ✓", "#059669", "#6ee7b7", "#fff")
        : bErr
        ? buildAnimatedPacket("M 564 96 L 634 96", "1.5s", "0s", "不通 ✕", "#be123c", "#fb7185", "#fff")
        : "";

      return (
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 176" role="img" aria-label="机房入职第一天3项实测验收拓扑">' +
        '<rect x="16" y="14" width="228" height="148" rx="12" fill="#0f172a" stroke="' + cStroke + '" stroke-width="2.2" class="trunk-sw-clickable' + (cErr ? " pkt-drop-shake" : "") + '" data-sel="cable" />' +
        '<text x="130" y="38" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">① 500m 跨楼连线</text>' +
        '<line x1="56" y1="96" x2="204" y2="96" stroke="' + (cOk ? "#10b981" : cErr ? "#f43f5e" : "#64748b") + '" stroke-width="4" class="' + (tested ? "pkt-link-march" : "") + '" />' +
        '<circle cx="56" cy="96" r="14" fill="#1e3a8a" stroke="#38bdf8" /><text x="56" y="100" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">仓库</text>' +
        '<circle cx="204" cy="96" r="14" fill="#1e3a8a" stroke="#38bdf8" /><text x="204" y="100" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">办公</text>' +
        cableAnim +
        '<text x="130" y="142" text-anchor="middle" fill="#93c5fd" font-size="10.8" font-weight="700">当前：' + (cfg.cable === "fiber" ? "光纤+SFP" : cfg.cable === "utp" ? "双绞线(≤100m)" : "Console线") + "</text>" +

        '<rect x="266" y="14" width="228" height="148" rx="12" fill="#0f172a" stroke="' + sStroke + '" stroke-width="2.2" class="trunk-sw-clickable' + (sErr ? " pkt-drop-shake" : "") + '" data-sel="speed" />' +
        '<text x="380" y="38" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">② 300Mbps 宽带测速</text>' +
        '<line x1="306" y1="96" x2="454" y2="96" stroke="' + (sOk ? "#10b981" : sErr ? "#f43f5e" : "#64748b") + '" stroke-width="4" class="' + (tested ? "pkt-link-march" : "") + '" />' +
        '<rect x="288" y="80" width="44" height="32" rx="6" fill="#0c4a6e" stroke="#38bdf8" /><text x="310" y="100" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">300M</text>' +
        '<rect x="428" y="80" width="44" height="32" rx="6" fill="#064e3b" stroke="#10b981" /><text x="450" y="100" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">÷8</text>' +
        speedAnim +
        '<text x="380" y="142" text-anchor="middle" fill="#93c5fd" font-size="10.8" font-weight="700">当前填报：' + escapeHtml(cfg.speed) + " MB/s</text>" +

        '<rect x="516" y="14" width="228" height="148" rx="12" fill="#0f172a" stroke="' + bStroke + '" stroke-width="2.2" class="trunk-sw-clickable' + (bErr ? " pkt-drop-shake" : "") + '" data-sel="boot" />' +
        '<text x="630" y="38" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">③ 新机无 IP 开局</text>' +
        '<line x1="556" y1="96" x2="704" y2="96" stroke="' + (bOk ? "#10b981" : bErr ? "#f43f5e" : "#64748b") + '" stroke-width="4" class="' + (tested ? "pkt-link-march" : "") + '" />' +
        '<rect x="538" y="80" width="40" height="32" rx="6" fill="#2e1065" stroke="#a78bfa" /><text x="558" y="100" text-anchor="middle" fill="#fff" font-size="9">💻</text>' +
        '<rect x="682" y="80" width="44" height="32" rx="6" fill="#1e293b" stroke="#38bdf8" /><text x="704" y="100" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">SW3</text>' +
        bootAnim +
        '<text x="630" y="142" text-anchor="middle" fill="#93c5fd" font-size="10.8" font-weight="700">当前：' + (cfg.boot === "console" ? "Console 直连" : cfg.boot === "wifi" ? "连 Wi-Fi" : "浏览器访问") + "</text>" +
        "</svg>"
      );
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var ms = [
        { text: "任务 1：500m 跨楼连线选对 **光纤 + SFP 光模块** 并验收通过", done: verified.cable },
        { text: "任务 2：300 Mbps 宽带理论下载选对 **37.5 MB/s** 并验收通过", done: verified.speed },
        { text: "任务 3：新拆箱无 IP 交换机选对 **Console 直连** 并验收通过", done: verified.boot }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var hops = [
        { text: "① 500m 链路: " + (cfg.cable === "fiber" ? "光纤 ✓" : "超距/错线 ✕"), cls: tested ? (cfg.cable === "fiber" ? "ok" : "err") : "" },
        { text: "② 宽带÷8: " + (cfg.speed === "37.5" ? "37.5 MB/s ✓" : cfg.speed + " MB/s ✕"), cls: tested ? (cfg.speed === "37.5" ? "ok" : "err") : "" },
        { text: "③ 开局方式: " + (cfg.boot === "console" ? "Console ✓" : "无法连入 ✕"), cls: tested ? (cfg.boot === "console" ? "ok" : "err") : "" }
      ];

      var cliPreview =
        "# 机房验收摘要 (display interface / transceiver)\n" +
        "GE0/0/1 (500m): " + (cfg.cable === "fiber" ? "UP (1000BASE-LX 光模块, RxPower -3.2dBm)" : cfg.cable === "utp" ? "DOWN (超100米电口衰减!)" : "ERROR (Console线无法插业务口)") + "\n" +
        "WAN 300Mbps 理论上限: " + (cfg.speed === "37.5" ? "37.5 MB/s [300 ÷ 8 = 37.5 OK]" : cfg.speed + " MB/s [单位换算错误!]") + "\n" +
        "SW3 Console 0: " + (cfg.boot === "console" ? "CONNECTED -> <HUAWEI> 准备开局" : "UNREACHABLE (无 IP / 无 Wi-Fi)");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="test">🚀 发起机房验收测试</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 体验经典坑（500m硬拉双绞线）</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始故障</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid grid-3">' +
        '    <div class="trunk-sw-card' + (selected === "cable" ? " selected" : "") + '">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">① 500m 跨楼线缆</span><span class="trunk-port-badge ' + (cfg.cable === "fiber" ? "trunk" : "access") + '">物理层</span></div>' +
        '      <div class="trunk-chip-row">' + chips("cable", [{ v: "utp", label: "双绞线(RJ45)" }, { v: "fiber", label: "光纤+SFP" }, { v: "console", label: "Console线" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card' + (selected === "speed" ? " selected" : "") + '">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">② 300Mbps 理论下载</span><span class="trunk-port-badge ' + (cfg.speed === "37.5" ? "trunk" : "access") + '">÷8 换算</span></div>' +
        '      <div class="trunk-chip-row">' + chips("speed", [{ v: "300", label: "300 MB/s" }, { v: "37.5", label: "37.5 MB/s" }, { v: "12.5", label: "12.5 MB/s" }]) + "</div>" +
        "    </div>" +
        '    <div class="trunk-sw-card' + (selected === "boot" ? " selected" : "") + '">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">③ 新机无 IP 开局</span><span class="trunk-port-badge ' + (cfg.boot === "console" ? "trunk" : "access") + '">Console</span></div>' +
        '      <div class="trunk-chip-row">' + chips("boot", [{ v: "wifi", label: "连 Wi-Fi" }, { v: "console", label: "Console 直连" }, { v: "browser", label: "浏览器访问" }]) + "</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>全部通关！</strong>入职机房第一天的 3 项硬核验收全部拿下！</div>' : "") +
        "  </div>" +
        "</div>";

      var selNodes = containerEl.querySelectorAll("[data-sel]");
      var i;
      for (i = 0; i < selNodes.length; i++) {
        (function (n) {
          n.addEventListener("click", function () { selected = n.getAttribute("data-sel"); render(); });
        })(selNodes[i]);
      }
      var chipBtns = containerEl.querySelectorAll("[data-k][data-v]");
      for (i = 0; i < chipBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            var k = b.getAttribute("data-k");
            var v = b.getAttribute("data-v");
            cfg[k] = v;
            selected = k;
            verified[k] = false;
            tested = false;
            tone = "info";
            feedback = "已切换选项！点「🚀 发起机房验收测试」查看真实诊断结果。";
            render();
          });
        })(chipBtns[i]);
      }
      var btnTest = containerEl.querySelector('[data-act="test"]');
      var btnPit = containerEl.querySelector('[data-act="pitfall"]');
      var btnReset = containerEl.querySelector('[data-act="reset"]');
      if (btnTest) btnTest.addEventListener("click", runAcceptance);
      if (btnPit) btnPit.addEventListener("click", function () {
        cfg.cable = "utp";
        selected = "cable";
        runAcceptance();
      });
      if (btnReset) btnReset.addEventListener("click", function () {
        cfg = initCfg();
        verified = { cable: false, speed: false, boot: false };
        tested = false;
        selected = "cable";
        tone = "info";
        feedback = "已还原初始故障现场，请重新选型并验收！";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 0-2：8 盏电灯学二进制与十六进制（viz-zero-binary-hex & lab-zero-binary-hex）
   * ======================================================================== */
  function mountVizZeroBinaryHex(containerEl) {
    var examples = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 8 盏灯权重", bits: [0,0,0,0,0,0,0,0], hiNibble: "none", explain: "<strong>认识 8 盏电灯：</strong>从右往左每格翻一倍（<code>1, 2, 4, 8, 16, 32, 64, 128</code>）。全灭 = <code>0</code>；以后看 IP 每一段就是看哪几盏灯亮着！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 拼出 192", bits: [1,1,0,0,0,0,0,0], hiNibble: "high", explain: "<strong>点亮前 2 盏灯 → <code>11000000</code>：</strong><code>128 + 64 = <strong>192</strong></code>！熟不熟？<code>192.168.1.1</code> 和子网掩码 <code>.192</code> 就是这么诞生的！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 拼出 168", bits: [1,0,1,0,1,0,0,0], hiNibble: "both", explain: "<strong>减法挑灯拼出 <code>168</code>：</strong><code>128 + 32 + 8 = <strong>168</strong></code> → 二进制写作 <code>10101000</code>！只需小学加法就能算任意 IP 段！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 全亮 255/FF", bits: [1,1,1,1,1,1,1,1], hiNibble: "both", explain: "<strong>8 盏灯全亮 → 最大值 <code>255</code>：</strong><code>128+64+32+16+8+4+2+1 = 255</code>！切两半 <code>1111</code>(F) 和 <code>1111</code>(F) = 十六进制 <strong><code>0xFF</code></strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 4位打包 0x1A", bits: [0,0,0,1,1,0,1,0], hiNibble: "low", explain: "<strong>十六进制 4 位一打包：</strong>左 4 位 <code>0001</code> = <strong><code>1</code></strong>，右 4 位 <code>1010</code> = <code>8+2 = 10</code> = <strong><code>A</code></strong> → 写作 <strong><code>0x1A</code></strong>（十进制 <code>16+10 = 26</code>）！" }
    ];
    var weights = [128, 64, 32, 16, 8, 4, 2, 1];
    var current = 0;
    var replayKey = 0;

    function calc(bits) {
      var dec = 0, i;
      for (i = 0; i < 8; i++) if (bits[i]) dec += weights[i];
      var hi = (dec >> 4).toString(16).toUpperCase();
      var lo = (dec & 15).toString(16).toUpperCase();
      return { dec: dec, hex: hi + lo, hiHex: hi, loHex: lo, bin: bits.slice(0, 4).join("") + " " + bits.slice(4).join("") };
    }

    function render() {
      var s = examples[current];
      var v = calc(s.bits);
      var i, lampsSvg = "", pulsesSvg = "";
      var litParts = [];
      for (i = 0; i < 8; i++) {
        var x = 24 + i * 90;
        var cx = x + 38;
        var on = s.bits[i] === 1;
        if (on) litParts.push(weights[i]);
        lampsSvg +=
          '<g class="' + (on ? "pkt-tag-pop" : "") + '">' +
          '<rect x="' + x + '" y="62" width="76" height="106" rx="12" fill="' + (on ? "#451a03" : "#1e293b") + '" stroke="' + (on ? "#f59e0b" : "#334155") + '" stroke-width="' + (on ? 2.5 : 1.5) + '" />' +
          '<text x="' + cx + '" y="94" text-anchor="middle" font-size="22">' + (on ? "💡" : "⚪") + "</text>" +
          '<text x="' + cx + '" y="122" text-anchor="middle" fill="' + (on ? "#fde68a" : "#94a3b8") + '" font-size="14" font-weight="800">' + weights[i] + "</text>" +
          '<rect x="' + (x + 18) + '" y="135" width="40" height="22" rx="11" fill="' + (on ? "#f59e0b" : "#0f172a") + '" />' +
          '<text x="' + cx + '" y="150" text-anchor="middle" fill="' + (on ? "#0f172a" : "#94a3b8") + '" font-size="13" font-weight="800">' + s.bits[i] + "</text>" +
          "</g>";
        if (on) {
          pulsesSvg +=
            '<line x1="' + cx + '" y1="168" x2="' + cx + '" y2="218" stroke="#f59e0b" stroke-width="2" class="pkt-link-march" />' +
            buildAnimatedDot("M " + cx + " 168 L " + cx + " 218", "1.1s", (i * 0.12).toFixed(2) + "s", 4.2, "#fde047");
        }
      }
      var formula = litParts.length ? litParts.join(" + ") + " = " + v.dec : "全灭 = 0（最低值）";
      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="8盏二进制电灯汇流动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.6" font-weight="700">加法公式：' + escapeHtml(formula) + "  →  十六进制 0x" + v.hex + "</text>" +
        '<rect x="20" y="45" width="352" height="14" rx="4" fill="' + (s.hiNibble === "high" || s.hiNibble === "both" ? "#0369a1" : "#1e293b") + '" />' +
        '<text x="196" y="56" text-anchor="middle" fill="#bae6fd" font-size="9.6" font-weight="700">左 4 位（高位）→ ' + s.bits.slice(0, 4).join("") + " = 0x" + v.hiHex + "</text>" +
        '<rect x="388" y="45" width="352" height="14" rx="4" fill="' + (s.hiNibble === "low" || s.hiNibble === "both" ? "#5b21b6" : "#1e293b") + '" />' +
        '<text x="564" y="56" text-anchor="middle" fill="#ddd6fe" font-size="9.6" font-weight="700">右 4 位（低位）→ ' + s.bits.slice(4).join("") + " = 0x" + v.loHex + "</text>" +
        '<line x1="380" y1="45" x2="380" y2="210" stroke="#475569" stroke-dasharray="4 4" />' +
        lampsSvg +
        pulsesSvg +
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 1 字节 (8 bits) X 光汇总栏</text>' +
        '<rect x="28" y="242" width="228" height="40" rx="8" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="142" y="258" text-anchor="middle" fill="#bae6fd" font-size="10">二进制 (Binary)</text>' +
        '<text x="142" y="275" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">' + v.bin + "</text>" +
        '<rect x="266" y="242" width="228" height="40" rx="8" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="258" text-anchor="middle" fill="#a7f3d0" font-size="10">十进制 (IP 里的数字)</text>' +
        '<text x="380" y="275" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">' + v.dec + "</text>" +
        '<rect x="504" y="242" width="228" height="40" rx="8" fill="#2e1065" stroke="#a78bfa" />' +
        '<text x="618" y="258" text-anchor="middle" fill="#ddd6fe" font-size="10">十六进制 (MAC / IPv6)</text>' +
        '<text x="618" y="275" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">0x' + v.hex + "</text>" +
        '<text x="380" y="301" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">1 字节永远只能表达 0 ~ 255（共 256 个状态），绝不会出现 256！</text>' +
        "</svg>";
      renderVizShell(
        containerEl,
        examples,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabZeroBinaryHex(containerEl, onDone) {
    var weights = [128, 64, 32, 16, 8, 4, 2, 1];
    var bits = [0, 0, 0, 0, 0, 0, 0, 0];
    var done192 = false, done224 = false, done26 = false, reported = false;
    var feedback = "👉 点击下方任意灯泡开关，或点快捷按钮体验全亮 255 (0xFF)！凑齐 192 / 224 / 0x1A 即通关。";
    var tone = "info";
    var replayKey = 0;

    function getVal() {
      var dec = 0, i;
      for (i = 0; i < 8; i++) if (bits[i]) dec += weights[i];
      var hi = (dec >> 4).toString(16).toUpperCase();
      var lo = (dec & 15).toString(16).toUpperCase();
      return { dec: dec, hex: hi + lo, hiHex: hi, loHex: lo, binHi: bits.slice(0, 4).join(""), binLo: bits.slice(4).join("") };
    }

    function render() {
      var v = getVal();
      if (v.dec === 192) { done192 = true; tone = "ok"; feedback = "🎯 命中挑战 1！128 + 64 = 192（192.168.x.x 和掩码 .192 就是它！）"; }
      if (v.dec === 224) { done224 = true; tone = "ok"; feedback = "🎯 命中挑战 2！128 + 64 + 32 = 224（/27 子网掩码尾数 255.255.255.224！）"; }
      if (v.dec === 26) { done26 = true; tone = "ok"; feedback = "🎯 命中挑战 3！16 + 8 + 2 = 26 = 0x1A（左 0001→1，右 1010→A！）"; }

      var ms = [
        { text: "挑战 1：亲手点亮灯泡凑出十进制 **192**（提示：128 + 64）", done: done192 },
        { text: "挑战 2：再点亮一盏凑出子网掩码常用数 **224**（128 + 64 + 32）", done: done224 },
        { text: "挑战 3：凑出十六进制 **0x1A**（即十进制 26 = 16 + 8 + 2）", done: done26 }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var i, parts = [], lampsHtml = "";
      for (i = 0; i < 8; i++) {
        var on = bits[i] === 1;
        if (on) parts.push(weights[i]);
        lampsHtml +=
          '<button type="button" class="bit-lamp' + (on ? " on" : "") + '" data-lamp="' + i + '">' +
          '<span class="lamp-bulb">' + (on ? "💡" : "⚪") + "</span>" +
          '<span class="lamp-weight">' + weights[i] + "</span>" +
          '<span class="lamp-bit">' + (on ? "1" : "0") + "</span>" +
          "</button>";
      }
      var sumText = parts.length ? parts.join(" + ") + " = " + v.dec : "全灭 = 0";

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 148" role="img" aria-label="高低四位合并成IP段与十六进制字节动画">' +
        '<rect x="24" y="20" width="210" height="106" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
        '<text x="129" y="45" text-anchor="middle" fill="#bae6fd" font-size="11" font-weight="700">左 4 位（高位 nibble）</text>' +
        '<text x="129" y="80" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">' + v.binHi + "</text>" +
        '<text x="129" y="108" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">Hex 高位: ' + v.hiHex + "</text>" +

        '<rect x="256" y="20" width="210" height="106" rx="12" fill="#2e1065" stroke="#a78bfa" stroke-width="1.8" />' +
        '<text x="361" y="45" text-anchor="middle" fill="#ddd6fe" font-size="11" font-weight="700">右 4 位（低位 nibble）</text>' +
        '<text x="361" y="80" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">' + v.binLo + "</text>" +
        '<text x="361" y="108" text-anchor="middle" fill="#c4b5fd" font-size="12" font-weight="700">Hex 低位: ' + v.loHex + "</text>" +

        '<line x1="466" y1="73" x2="520" y2="73" stroke="#f59e0b" stroke-width="3.5" class="pkt-link-march" />' +
        (v.dec > 0 ? buildAnimatedDot("M 466 73 L 520 73", "1.0s", "0s", 5, "#fde047") : "") +

        '<rect x="520" y="20" width="216" height="106" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="628" y="45" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">合并 1 字节结果</text>' +
        '<text x="628" y="80" text-anchor="middle" fill="#fff" font-size="26" font-weight="800">' + v.dec + "  /  0x" + v.hex + "</text>" +
        '<text x="628" y="108" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">192.168.1.' + v.dec + "</text>" +
        "</svg>";

      var hops = [
        { text: "左4位 " + v.binHi + " → " + v.hiHex, cls: "tag10" },
        { text: "右4位 " + v.binLo + " → " + v.loHex, cls: "tag20" },
        { text: "相加: " + sumText, cls: "warn" },
        { text: "结果: " + v.dec + " / 0x" + v.hex, cls: "ok" }
      ];

      var cliPreview =
        "# 实时映射华为配置片段\n" +
        (v.dec === 192 || v.dec === 224 || v.dec === 128 || v.dec === 240 || v.dec === 248 || v.dec === 252
          ? "[R1-GE0/0/1] ip address 192.168.1.1 255.255.255." + v.dec + "  # 合法掩码尾数!\n"
          : v.dec === 0
            ? "# ⚠️ 192.168.1.0 是 /24 网络地址，不能配给主机或路由器接口!\n"
            : v.dec === 255
              ? "# ⚠️ 192.168.1.255 是 /24 广播地址，不能配给主机或路由器接口!\n"
              : "[R1-GE0/0/1] ip address 192.168.1." + v.dec + " 255.255.255.0  # 当前第4段十进制=" + v.dec + "\n") +
        "# 对应十六进制字节: 0x" + v.hex + " (MAC 地址或 IPv6 每组同样按 4 位打包)";

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg +
        '    <div style="font-size:12.5px; color:#93c5fd; margin:10px 0 6px;">👇 点击任意一盏灯泡开/关，实时观察三种进制同步变化！</div>' +
        '    <div class="bit-lamp-grid">' + lampsHtml + "</div>" +
        "  </div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="ff">🎯 快捷体验：255 (全亮 0xFF)</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：为什么没有 256？</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="clear">🔄 全部关灯清零</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>三个数字全部点亮通关！</strong>你已经彻底驯服二进制和十六进制啦！</div>' : "") +
        "  </div>" +
        "</div>";

      var lampBtns = containerEl.querySelectorAll("[data-lamp]");
      for (i = 0; i < lampBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var idx = parseInt(btn.getAttribute("data-lamp"), 10);
            bits[idx] = bits[idx] ? 0 : 1;
            replayKey += 1;
            tone = "info";
            feedback = "已切换灯泡！继续调整凑出目标数值。";
            render();
          });
        })(lampBtns[i]);
      }
      var btnFf = containerEl.querySelector('[data-act="ff"]');
      var btnPit = containerEl.querySelector('[data-act="pitfall"]');
      var btnClr = containerEl.querySelector('[data-act="clear"]');
      if (btnFf) btnFf.addEventListener("click", function () {
        bits = [1, 1, 1, 1, 1, 1, 1, 1];
        replayKey += 1;
        tone = "ok";
        feedback = "✨ 8 盏灯全亮！128+64+32+16+8+4+2+1 = 255 = 0xFF，这就是 1 字节的极限天花板！";
        render();
      });
      if (btnPit) btnPit.addEventListener("click", function () {
        bits = [1, 1, 1, 1, 1, 1, 1, 1];
        replayKey += 1;
        tone = "warn";
        feedback = "⚠️ 为什么没有 256？8 位二进制全部拉满才 255；第 256 个状态是「全灭的 0」！所以 IP 地址写 192.168.1.256 设备会直接报错！";
        render();
      });
      if (btnClr) btnClr.addEventListener("click", function () {
        bits = [0, 0, 0, 0, 0, 0, 0, 0];
        replayKey += 1;
        tone = "info";
        feedback = "已全部关灯清零，当前 = 0 (0x00)。";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 0-3：OSI/TCP-IP 分层封装、三次握手与端口号（viz-zero-osi-tcp-udp & lab-zero-osi-tcp-udp）
   * ======================================================================== */
  function mountVizZeroOsiTcpUdp(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. DNS查地址", banner: "① 浏览器先发 UDP 53 查询：www.huawei.com 的 IP 是多少？", explain: "<strong>先查 114 电话簿：</strong>你在浏览器输入 <code>www.huawei.com</code>，电脑先给 DNS 服务器（<strong>UDP 端口 53</strong>）发个极快的小纸条，问出它对应的数字 IP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. TCP三次握手", banner: "② 确认双方都在听：SYN → SYN+ACK → ACK 三句寒暄完成建链！", explain: "<strong>挂号电话确认在听：</strong>准备取网页前，电脑和网页服务器先聊 3 句（<code>SYN → SYN+ACK → ACK</code>），确保双方都在且线路畅通，再开始传正文。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 逐层封装", banner: "③ 快递套盒出发：应用数据 → +TCP:443 → +IP → +MAC → 0/1 比特！", explain: "<strong>快递逐层套盒：</strong>应用层写好网页请求 → 传输层贴 <strong>TCP 端口 443</strong> → 网络层贴 <strong>IP 地址</strong> → 数据链路层贴 <strong>MAC 地址</strong> → 物理层变 0/1 电光信号发出！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 路上谁看哪层", banner: "④ 交换机只拆到第 2 层看 MAC · 路由器拆到第 3 层看 IP！", explain: "<strong>各司其职不越界：</strong>途中<strong>交换机</strong>只拆到第 2 层看 MAC；<strong>路由器</strong>拆到第 3 层看 IP；只有最终<strong>服务器</strong>才一路拆到应用层。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 对面解封装", banner: "⑤ 服务器剥壳交软件：剥 MAC → 核 IP → 看端口 443 交给 HTTPS！", explain: "<strong>层层拆盒交软件：</strong>服务器剥掉 MAC → 核对是自己的 IP → 看端口 <strong>443</strong> 交给加密网页服务程序，把漂亮的网页送回你的屏幕！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXray(idx) {
      var macFill = idx === 2 || idx === 3 ? "#78350f" : "#1e293b";
      var ipFill = idx === 2 || idx === 3 ? "#064e3b" : "#1e293b";
      var l4Fill = idx === 0 || idx === 1 || idx === 2 || idx === 4 ? "#1e3a8a" : "#1e293b";
      var dataFill = idx === 0 || idx === 4 ? "#4c1d95" : "#1e293b";
      var l4Text = idx === 0 ? "UDP : 53" : idx === 1 ? "TCP : 443 (SYN/ACK)" : "TCP : 443";
      var dataText = idx === 0 ? "查域名?" : idx === 1 ? "(握手无载荷)" : "HTTPS 请求";
      var note =
        idx === 0 ? "DNS 追求快，默认走 UDP 53 端口，一问一答不啰嗦！" :
        idx === 1 ? "TCP 三次握手确保连接可靠，适合网页/下载/微信文字！" :
        idx === 2 ? "发信自上而下「套盒封装」：每往下一层就加一层新信封头！" :
        idx === 3 ? "交换机看 MAC（二层），路由器看 IP（三层），绝不多拆浪费算力！" :
        "收信自下而上「拆盒解封装」：按端口号 443 准确投递给网页程序！";

      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 报文 X 光透视（从外到内四层信封）</text>' +
        '<g class="pkt-tag-pop">' +
        '<rect x="28" y="242" width="166" height="38" rx="6" fill="' + macFill + '" stroke="#fbbf24" stroke-width="1.6" />' +
        '<text x="111" y="265" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="700">L2 · MAC 帧头</text>' +
        '<rect x="202" y="242" width="166" height="38" rx="6" fill="' + ipFill + '" stroke="#34d399" stroke-width="1.6" />' +
        '<text x="285" y="265" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">L3 · IP 地址头</text>' +
        '<rect x="376" y="242" width="166" height="38" rx="6" fill="' + l4Fill + '" stroke="#60a5fa" stroke-width="1.6" />' +
        '<text x="459" y="265" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">L4 · ' + l4Text + "</text>" +
        '<rect x="550" y="242" width="182" height="38" rx="6" fill="' + dataFill + '" stroke="#a78bfa" stroke-width="1.6" />' +
        '<text x="641" y="265" text-anchor="middle" fill="#ede9fe" font-size="11" font-weight="700">Data · ' + dataText + "</text>" +
        "</g>" +
        '<text x="380" y="300" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">' + escapeHtml(note) + "</text>"
      );
    }

    function render() {
      var s = steps[current];
      var anim = "";
      if (current === 0) {
        anim =
          buildAnimatedPacket("M 134 118 L 626 84", "1.9s", "0s", "DNS? UDP:53", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 626 84 L 134 118", "1.9s", "0.95s", "IP=1.2.3.4", "#059669", "#6ee7b7", "#fff");
      } else if (current === 1) {
        anim =
          buildAnimatedPacket("M 134 102 L 626 102", "2.4s", "0s", "① SYN", "#0284c7", "#7dd3fc", "#fff") +
          buildAnimatedPacket("M 626 130 L 134 130", "2.4s", "0.8s", "② SYN+ACK", "#d97706", "#fde047", "#fff") +
          buildAnimatedPacket("M 134 158 L 626 158", "2.4s", "1.6s", "③ ACK OK!", "#059669", "#6ee7b7", "#fff");
      } else if (current === 2) {
        anim =
          buildAnimatedPacket("M 134 128 L 284 128", "1.8s", "0s", "Data→+L4→+IP→+MAC", "#5b21b6", "#c4b5fd", "#fff");
      } else if (current === 3) {
        anim =
          buildAnimatedPacket("M 134 128 L 306 128", "1.8s", "0s", "拆L2看MAC", "#b45309", "#fcd34d", "#fff") +
          buildAnimatedPacket("M 306 128 L 466 128", "1.8s", "0.6s", "拆L3看IP", "#047857", "#6ee7b7", "#fff") +
          buildAnimatedPacket("M 466 128 L 626 128", "1.8s", "1.2s", "直达服务器", "#0284c7", "#7dd3fc", "#fff");
      } else {
        anim =
          buildAnimatedPacket("M 466 128 L 626 128", "1.6s", "0s", "拆到443!", "#5b21b6", "#c4b5fd", "#fff") +
          buildAnimatedPacket("M 626 158 L 134 158", "2.2s", "0.7s", "返回网页 ✓", "#059669", "#6ee7b7", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="TCP/IP五层封装与三次握手动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="134" y1="128" x2="626" y2="128" stroke="#475569" stroke-width="3.5" class="pkt-link-march" />' +
        '<rect x="24" y="76" width="110" height="104" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="79" y="114" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">💻 电脑</text>' +
        '<text x="79" y="138" text-anchor="middle" fill="#93c5fd" font-size="10">浏览器端</text>' +
        '<text x="79" y="156" text-anchor="middle" fill="#cbd5e1" font-size="9.5">随机源端口</text>' +

        '<rect x="248" y="88" width="112" height="80" rx="11" fill="#1e293b" stroke="' + (current === 3 ? "#fbbf24" : "#64748b") + '" stroke-width="' + (current === 3 ? "2.6" : "1.6") + '" />' +
        '<text x="304" y="122" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🔀 交换机</text>' +
        '<text x="304" y="144" text-anchor="middle" fill="#fde68a" font-size="9.8">只看 L2 MAC</text>' +

        '<rect x="410" y="88" width="112" height="80" rx="11" fill="#1e293b" stroke="' + (current === 3 ? "#34d399" : "#64748b") + '" stroke-width="' + (current === 3 ? "2.6" : "1.6") + '" />' +
        '<text x="466" y="122" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🌐 路由器</text>' +
        '<text x="466" y="144" text-anchor="middle" fill="#6ee7b7" font-size="9.8">只看 L3 IP</text>' +

        '<rect x="626" y="62" width="112" height="48" rx="10" fill="#0c4a6e" stroke="' + (current === 0 ? "#fde047" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="682" y="83" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">📖 DNS</text>' +
        '<text x="682" y="99" text-anchor="middle" fill="#bae6fd" font-size="9.8">UDP 53</text>' +

        '<rect x="626" y="124" width="112" height="62" rx="10" fill="#2e1065" stroke="' + (current >= 1 ? "#fde047" : "#a78bfa") + '" stroke-width="2" />' +
        '<text x="682" y="150" text-anchor="middle" fill="#fff" font-size="11.2" font-weight="700">🔒 Web 服务器</text>' +
        '<text x="682" y="170" text-anchor="middle" fill="#ddd6fe" font-size="9.8">HTTPS TCP 443</text>' +
        anim +
        buildXray(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabZeroOsiTcpUdp(containerEl, onDone) {
    function initCfg() {
      return { live: "tcp", file: "udp", dnsPort: "80", httpsPort: "23" };
    }
    var cfg = initCfg();
    var verified = { live: false, file: false, web: false };
    var lastTest = "";
    var replayKey = 0;
    var feedback = "👉 当前 4 项业务全部配反了！先点下方芯片改对协议与端口，再用 3 个发包按钮逐项实测！";
    var tone = "info";
    var reported = false;

    function testLive() {
      lastTest = "live";
      replayKey += 1;
      if (cfg.live === "udp") {
        verified.live = true;
        tone = "ok";
        feedback = "✅ 视频会议测试通过！UDP 无三次握手、不卡着重传旧画面，延迟仅 18ms，流畅不卡顿！";
      } else {
        verified.live = false;
        tone = "err";
        feedback = "❌ 视频会议卡成 PPT！TCP 为了重传丢掉的 1 帧画面停住等确认，实时语音/视频会越拖越慢！试试切回 UDP。";
      }
      render();
    }

    function testFile() {
      lastTest = "file";
      replayKey += 1;
      if (cfg.file === "tcp") {
        verified.file = true;
        tone = "ok";
        feedback = "✅ 财务报表下载通过！TCP 自动确认 + 丢包重传，1000 行账单一个字节都没差！";
      } else {
        verified.file = false;
        tone = "err";
        feedback = "❌ 报表损坏！用 UDP 下载财务 Excel 途中丢了 2 个包，对方不管不补，账目直接少两行！快切回 TCP！";
      }
      render();
    }

    function testWeb() {
      lastTest = "web";
      replayKey += 1;
      if (cfg.dnsPort === "53" && cfg.httpsPort === "443") {
        verified.web = true;
        tone = "ok";
        feedback = "✅ 网页打开成功！先发 UDP 53 查出 IP，再连 TCP 443 完成 HTTPS 加密握手，小锁头点亮！";
      } else {
        verified.web = false;
        tone = "err";
        var errs = [];
        if (cfg.dnsPort !== "53") errs.push("DNS 端口错配成 " + cfg.dnsPort + "（应为 UDP 53）");
        if (cfg.httpsPort !== "443") errs.push("HTTPS 端口错配成 " + cfg.httpsPort + "（应为 TCP 443，80 是明文 HTTP，23 是 Telnet）");
        tone = "err";
        feedback = "❌ 网页打不开：" + errs.join("；") + "。";
      }
      render();
    }

    function chips(key, opts) {
      var i, out = "";
      for (i = 0; i < opts.length; i++) {
        out += '<button type="button" class="trunk-chip' + (cfg[key] === opts[i].v ? " active" : "") + '" data-k="' + key + '" data-v="' + opts[i].v + '">' + escapeHtml(opts[i].label) + "</button>";
      }
      return out;
    }

    function render() {
      var ms = [
        { text: "任务 1：把「实时高清视频会议」设为 **UDP** 并实测通过", done: verified.live },
        { text: "任务 2：把「下载财务报表 Excel」设为 **TCP** 并实测通过", done: verified.file },
        { text: "任务 3：分别设对 **DNS=53** 与 **HTTPS=443** 并实测打开网页", done: verified.web }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !reported) { reported = true; if (typeof onDone === "function") onDone(); }

      var anim = "";
      if (lastTest === "live") {
        anim = buildAnimatedPacket("M 150 96 L 606 54", "1.4s", "0s", cfg.live.toUpperCase() + (cfg.live === "udp" ? " 低延迟 ✓" : " 卡顿 ✕"), cfg.live === "udp" ? "#059669" : "#be123c", cfg.live === "udp" ? "#6ee7b7" : "#fb7185", "#fff");
      } else if (lastTest === "file") {
        anim = buildAnimatedPacket("M 150 96 L 606 96", "1.5s", "0s", cfg.file.toUpperCase() + (cfg.file === "tcp" ? " 完整 ✓" : " 缺行 ✕"), cfg.file === "tcp" ? "#059669" : "#be123c", cfg.file === "tcp" ? "#6ee7b7" : "#fb7185", "#fff");
      } else if (lastTest === "web") {
        anim =
          buildAnimatedPacket("M 150 96 L 606 138", "1.5s", "0s", "DNS:" + cfg.dnsPort + " + HTTPS:" + cfg.httpsPort, cfg.dnsPort === "53" && cfg.httpsPort === "443" ? "#059669" : "#be123c", "#fde047", "#fff");
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 178" role="img" aria-label="TCP与UDP及端口分发测试沙盘">' +
        '<line x1="150" y1="96" x2="606" y2="50" stroke="' + (verified.live ? "#10b981" : "#475569") + '" stroke-width="2.6" class="' + (lastTest === "live" ? "pkt-link-march" : "") + '" />' +
        '<line x1="150" y1="96" x2="606" y2="96" stroke="' + (verified.file ? "#10b981" : "#475569") + '" stroke-width="2.6" class="' + (lastTest === "file" ? "pkt-link-march" : "") + '" />' +
        '<line x1="150" y1="96" x2="606" y2="142" stroke="' + (verified.web ? "#10b981" : "#475569") + '" stroke-width="2.6" class="' + (lastTest === "web" ? "pkt-link-march" : "") + '" />' +
        '<rect x="28" y="62" width="122" height="68" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="89" y="94" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">💻 办公电脑</text>' +
        '<text x="89" y="114" text-anchor="middle" fill="#bae6fd" font-size="10">传输层封装台</text>' +
        '<rect x="606" y="28" width="130" height="40" rx="9" fill="#1e293b" stroke="' + (verified.live ? "#10b981" : "#64748b") + '" stroke-width="2" />' +
        '<text x="671" y="52" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">📹 视频 (' + cfg.live.toUpperCase() + ")</text>" +
        '<rect x="606" y="76" width="130" height="40" rx="9" fill="#1e293b" stroke="' + (verified.file ? "#10b981" : "#64748b") + '" stroke-width="2" />' +
        '<text x="671" y="100" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">📊 报表 (' + cfg.file.toUpperCase() + ")</text>" +
        '<rect x="606" y="124" width="130" height="40" rx="9" fill="#1e293b" stroke="' + (verified.web ? "#10b981" : "#64748b") + '" stroke-width="2" />' +
        '<text x="671" y="148" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">🌐 ' + cfg.dnsPort + " / " + cfg.httpsPort + "</text>" +
        anim +
        "</svg>";

      var hops = [
        { text: "视频: " + cfg.live.toUpperCase(), cls: verified.live ? "ok" : "warn" },
        { text: "报表: " + cfg.file.toUpperCase(), cls: verified.file ? "ok" : "warn" },
        { text: "DNS: UDP/" + cfg.dnsPort, cls: cfg.dnsPort === "53" ? "tag10" : "err" },
        { text: "HTTPS: TCP/" + cfg.httpsPort, cls: cfg.httpsPort === "443" ? "tag20" : "err" }
      ];

      var cliPreview =
        "# 模拟传输层会话与端口匹配 (display tcp/udp status)\n" +
        "MEETING_APP   -> protocol=" + cfg.live.toUpperCase() + (cfg.live === "udp" ? "  [低延迟 OK]" : "  [WARN: 重传导致卡顿]") + "\n" +
        "FINANCE_EXCEL -> protocol=" + cfg.file.toUpperCase() + (cfg.file === "tcp" ? "  [可靠重传 OK]" : "  [ERROR: 可能丢字节]") + "\n" +
        "DNS_LOOKUP    -> udp dst-port " + cfg.dnsPort + (cfg.dnsPort === "53" ? "  [OK]" : "  [ERROR: 应为53]") + "\n" +
        "HTTPS_WEB     -> tcp dst-port " + cfg.httpsPort + (cfg.httpsPort === "443" ? "  [OK]" : "  [ERROR: 应为443]");

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + svg + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="live">📹 测视频会议</button>' +
        '    <button type="button" class="trunk-sim-btn purple" data-act="file">📊 测财务报表</button>' +
        '    <button type="button" class="trunk-sim-btn primary" data-act="web">🌐 测DNS+HTTPS网页</button>' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：UDP传报表</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 还原初始错配</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div class="trunk-sw-grid">' +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">协议选型（TCP vs UDP）</span><span class="trunk-port-badge trunk">L4 传输层</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">视频会议</span><div class="trunk-chip-row">' + chips("live", [{ v: "tcp", label: "TCP（重传）" }, { v: "udp", label: "UDP（极速）" }]) + "</div></div>" +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">财务报表</span><div class="trunk-chip-row">' + chips("file", [{ v: "tcp", label: "TCP（可靠）" }, { v: "udp", label: "UDP（不管丢）" }]) + "</div></div>" +
        "    </div>" +
        '    <div class="trunk-sw-card">' +
        '      <div class="trunk-sw-head"><span class="trunk-sw-title">常用端口号绑定</span><span class="trunk-port-badge access">Port</span></div>' +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">DNS 查域名</span><div class="trunk-chip-row">' + chips("dnsPort", [{ v: "53", label: "53" }, { v: "80", label: "80" }, { v: "22", label: "22" }]) + "</div></div>" +
        '      <div class="trunk-cfg-row"><span class="trunk-cfg-label">HTTPS 网页</span><div class="trunk-chip-row">' + chips("httpsPort", [{ v: "80", label: "80" }, { v: "443", label: "443" }, { v: "23", label: "23" }]) + "</div></div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="trunk-lab-footer">' +
        '    <pre class="trunk-cli-mini">' + escapeHtml(cliPreview) + "</pre>" +
        '    <div class="lab-feedback ' + tone + '" style="margin-top:10px;">' + feedback + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>全部通关！</strong>TCP/UDP 与 4 大常用端口你已经拿捏得稳稳的！</div>' : "") +
        "  </div>" +
        "</div>";

      var chipBtns = containerEl.querySelectorAll("[data-k][data-v]");
      var i;
      for (i = 0; i < chipBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () {
            var k = b.getAttribute("data-k");
            cfg[k] = b.getAttribute("data-v");
            if (k === "live") verified.live = false;
            if (k === "file") verified.file = false;
            if (k === "dnsPort" || k === "httpsPort") verified.web = false;
            tone = "info";
            feedback = "已修改参数，点击上方对应测试按钮实测一下吧！";
            render();
          });
        })(chipBtns[i]);
      }
      var bLive = containerEl.querySelector('[data-act="live"]');
      var bFile = containerEl.querySelector('[data-act="file"]');
      var bWeb = containerEl.querySelector('[data-act="web"]');
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bLive) bLive.addEventListener("click", testLive);
      if (bFile) bFile.addEventListener("click", testFile);
      if (bWeb) bWeb.addEventListener("click", testWeb);
      if (bPit) bPit.addEventListener("click", function () { cfg.file = "udp"; testFile(); });
      if (bRst) bRst.addEventListener("click", function () {
        cfg = initCfg();
        verified = { live: false, file: false, web: false };
        lastTest = "";
        tone = "info";
        feedback = "已还原初始错配，请重新配置并逐项实测！";
        render();
      });
    }
    render();
  }

  /* ========================================================================
   * 0-4：华为 YunShan OS 三级视图与 save（viz-zero-yunshan-cli & lab-zero-yunshan-cli）
   * ======================================================================== */
  function mountVizZeroYunshanCli(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 大厅 < >", banner: "刚登录在一楼用户视图 <HUAWEI>：只能看状态、ping、save，改配置必报错！", explain: "<strong>用户视图 <code>&lt;HUAWEI&gt;</code>：</strong>刚连上设备就在一楼参观大厅。这里只能<strong>看状态（display）</strong>、<strong>测连通（ping）</strong>和<strong>存配置（save）</strong>，改配置会报错！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 总控室 [ ]", banner: "敲 system-view 推门进二楼 [SW1]：改名字、建 VLAN、配全局参数！", explain: "<strong>系统视图 <code>[HUAWEI]</code>：</strong>敲 <code>system-view</code>（简写 <code>sys</code>）推门进二楼总控室！提示符变成<strong>方括号</strong>，现在能改名字、建 VLAN、配路由啦！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 网口小房间", banner: "敲 interface g0/0/1 进三楼网口小房间：专门开关该口或配 IP！", explain: "<strong>接口视图 <code>[SW1-GE0/0/1]</code>：</strong>敲 <code>interface g0/0/1</code> 钻进 1 号网口小房间，专门开关这一个口（<code>undo shutdown</code>）或配 IP。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 退回命令", banner: "quit 一层层往外退 · return（Ctrl+Z）坐直达电梯瞬间回大厅！", explain: "<strong>quit vs return：</strong><code>quit</code> 是一层层往外退；<code>return</code>（或 <code>Ctrl+Z</code>）是坐电梯<strong>直接一步跳回大厅 <code>&lt;SW1&gt;</code></strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. save 防断电", banner: "平时配置只在易失内存 RAM 里！必须回大厅敲 save 写入 Flash 硬盘！", explain: "<strong>不保存 = 白干：</strong>平时配置只在内存里，必须回大厅 <code>&lt;SW1&gt;</code> 敲 <strong><code>save</code></strong> 写进硬盘闪存，明天停电重启也不会丢！" }
    ];
    var current = 0;
    var replayKey = 0;

    function buildXray(idx) {
      var prompt = idx === 0 ? "<HUAWEI>" : idx === 1 ? "[SW1]" : idx === 2 ? "[SW1-GE0/0/1]" : "<SW1>";
      var allow = idx === 0 || idx === 4 ? "display / ping / save / system-view" : idx === 1 ? "sysname / vlan / interface g0/0/1 / quit" : idx === 2 ? "undo shutdown / shutdown / ip address / quit" : "quit (退一层)  |  return / Ctrl+Z (直回大厅)";
      var ram = idx === 0 ? "默认出厂配置" : idx === 4 ? "新配置 (已同步到 Flash ✓)" : "新配置 (仅在内存! 断电即丢)";
      var flashColor = idx === 4 ? "#064e3b" : "#451a03";
      var flashStroke = idx === 4 ? "#10b981" : "#f59e0b";

      return (
        '<rect x="16" y="218" width="728" height="92" rx="11" fill="#020617" stroke="#334155" stroke-width="1.5" />' +
        '<text x="28" y="234" fill="#94a3b8" font-size="10.2" font-weight="700">🔬 当前提示符与 RAM / Flash 持久化 X 光</text>' +
        '<rect x="28" y="242" width="160" height="38" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="108" y="265" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="800">' + escapeHtml(prompt) + "</text>" +
        '<rect x="198" y="242" width="292" height="38" rx="6" fill="#1e293b" stroke="#64748b" />' +
        '<text x="344" y="265" text-anchor="middle" fill="#e2e8f0" font-size="10.3" font-weight="700">可用命令：' + escapeHtml(allow) + "</text>" +
        '<rect x="500" y="242" width="232" height="38" rx="6" fill="' + flashColor + '" stroke="' + flashStroke + '" />' +
        '<text x="616" y="265" text-anchor="middle" fill="#fef3c7" font-size="10.2" font-weight="700">' + escapeHtml(ram) + "</text>" +
        '<text x="380" y="300" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">口诀：尖括号看与存，方括号改配置；敲完 return 回大厅，save 落盘才安心！</text>'
      );
    }

    function render() {
      var s = steps[current];
      var anim = "";
      if (current === 0) anim = buildAnimatedPacket("M 130 184 L 130 132", "1.6s", "0s", "🧑‍💻 你在此", "#0284c7", "#7dd3fc", "#fff");
      if (current === 1) anim = buildAnimatedPacket("M 130 116 L 380 116", "1.8s", "0s", "sys →", "#059669", "#6ee7b7", "#fff");
      if (current === 2) anim = buildAnimatedPacket("M 380 116 L 630 116", "1.8s", "0s", "int g0/0/1 →", "#7c3aed", "#c4b5fd", "#fff");
      if (current === 3) anim = buildAnimatedPacket("M 630 162 Q 380 218 130 162", "2.0s", "0s", "return 电梯!", "#d97706", "#fde047", "#fff");
      if (current === 4) anim = buildAnimatedPacket("M 130 156 L 380 194", "1.5s", "0s", "save → Flash ✓", "#059669", "#6ee7b7", "#fff");

      var rooms = [
        { x: 24, title: "一楼：用户视图", prompt: current >= 3 ? "<SW1>" : "<HUAWEI>", sub: "只看 · ping · save", hi: current === 0 || current === 4, color: "#0c4a6e", stroke: "#38bdf8" },
        { x: 274, title: "二楼：系统视图", prompt: "[SW1]", sub: "改全局 · 建 VLAN", hi: current === 1, color: "#064e3b", stroke: "#10b981" },
        { x: 524, title: "三楼：接口视图", prompt: "[SW1-GE0/0/1]", sub: "管单个网口开关/IP", hi: current === 2, color: "#2e1065", stroke: "#a78bfa" }
      ];
      var i, boxes = "";
      for (i = 0; i < rooms.length; i++) {
        var r = rooms[i];
        boxes +=
          '<rect x="' + r.x + '" y="56" width="212" height="106" rx="13" fill="' + r.color + '" stroke="' + (r.hi ? "#fde047" : r.stroke) + '" stroke-width="' + (r.hi ? 3.2 : 1.5) + '" class="' + (r.hi ? "pkt-node-pulse" : "") + '" />' +
          '<text x="' + (r.x + 106) + '" y="86" text-anchor="middle" fill="#e2e8f0" font-size="12.5" font-weight="700">' + r.title + "</text>" +
          '<text x="' + (r.x + 106) + '" y="116" text-anchor="middle" fill="#a7f3d0" font-size="15.5" font-weight="800">' + escapeHtml(r.prompt) + "</text>" +
          '<text x="' + (r.x + 106) + '" y="142" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' + r.sub + "</text>";
      }

      var svg =
        '<svg class="viz-svg" data-replay="' + replayKey + '" viewBox="0 0 760 318" role="img" aria-label="华为YunShan OS三级视图与保存动画">' +
        '<rect x="16" y="10" width="728" height="30" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        boxes +
        '<text x="255" y="102" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">sys →</text>' +
        '<text x="255" y="122" text-anchor="middle" fill="#94a3b8" font-size="9.5">← quit</text>' +
        '<text x="505" y="102" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">int →</text>' +
        '<text x="505" y="122" text-anchor="middle" fill="#94a3b8" font-size="9.5">← quit</text>' +
        '<path d="M 630 162 Q 380 218 130 162" fill="none" stroke="' + (current === 3 ? "#fde047" : "#64748b") + '" stroke-width="2" stroke-dasharray="5 4" class="' + (current === 3 ? "pkt-link-march" : "") + '" />' +
        '<rect x="304" y="182" width="152" height="24" rx="12" fill="' + (current === 4 ? "#065f46" : "#1e293b") + '" stroke="' + (current === 4 ? "#10b981" : "#475569") + '" />' +
        '<text x="380" y="198" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">' + (current === 4 ? "💾 Flash 已写入保存 ✓" : "return 直达电梯 / save") + "</text>" +
        anim +
        buildXray(current) +
        "</svg>";
      renderVizShell(
        containerEl,
        steps,
        current,
        svg,
        function (n) { current = n; replayKey += 1; render(); },
        function () { replayKey += 1; render(); }
      );
    }
    render();
  }

  function mountLabZeroYunshanCli(containerEl, onDone) {
    function makeInit() {
      return {
        view: "user",
        name: "HUAWEI",
        portUp: false,
        saved: false,
        savedName: "HUAWEI",
        savedPortUp: false,
        enteredSys: false,
        renamed: false,
        replayKey: 0,
        log: [
          { cls: "cli-sim-line-tip", text: "✨ 欢迎登录华为 YunShan OS 迷你练习终端！（可手动打字按回车，也可点下方快捷命令）" },
          { cls: "cli-sim-line-tip", text: "💡 试试先敲 `?` 看帮助，或者点「🔥 经典坑：大厅敲 sysname」看报错！最后还可以模拟断电重启验证 save！" }
        ],
        reported: false
      };
    }
    var st = makeInit();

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
      st.replayKey += 1;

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
          if (newName) {
            st.name = newName;
            st.saved = false;
            if (newName.toUpperCase() === "SW1") st.renamed = true;
            push("cli-sim-line-ok", "设备名已改为 " + st.name + "！（提示：目前只在内存，回大厅 save 才不怕断电）");
          }
        }
        render(); return;
      }
      if (low === "interface g0/0/1" || low === "int g0/0/1" || low === "interface gigabitethernet 0/0/1" || low === "interface gigabitethernet0/0/1" || low === "int gigabitethernet0/0/1") {
        if (st.view === "user") push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：大厅不能直接进网口房间，请先敲 system-view 进总控室！）");
        else { st.view = "int"; push("cli-sim-line-ok", "已进入千兆 1 号网口小房间 [G0/0/1]！（当前端口状态：" + (st.portUp ? "UP" : "SHUTDOWN 关闭") + "）"); }
        render(); return;
      }
      if (low === "undo shutdown") {
        if (st.view !== "int") push("cli-sim-line-err", "Error: 请先进入 interface g0/0/1 网口房间再开端口！");
        else { st.portUp = true; st.saved = false; push("cli-sim-line-ok", "Interface GigabitEthernet0/0/1 has turned into UP state!（网口已成功点亮开启！）"); }
        render(); return;
      }
      if (low === "shutdown") {
        if (st.view !== "int") push("cli-sim-line-err", "Error: 请先进入接口视图！");
        else { st.portUp = false; st.saved = false; push("cli-sim-line-tip", "端口已关闭（想反悔请敲 undo shutdown）"); }
        render(); return;
      }
      if (low === "quit" || low === "q") {
        if (st.view === "int") { st.view = "sys"; push("cli-sim-line-tip", "已退回上一级【系统视图】"); }
        else if (st.view === "sys") { st.view = "user"; push("cli-sim-line-tip", "已退回【用户视图大厅 < >】"); }
        else push("cli-sim-line-tip", "你已经在最外面的大厅啦！");
        render(); return;
      }
      if (low === "return") {
        if (st.view === "user") {
          push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：你已经在尖括号大厅 <" + st.name + "> 了，return 只能在系统视图/接口视图里用来退回大厅哦！）");
        } else {
          st.view = "user"; push("cli-sim-line-ok", "坐电梯一键直达【用户视图大厅 <" + st.name + ">】！");
        }
        render(); return;
      }
      if (low === "save") {
        if (st.view !== "user") push("cli-sim-line-err", "Error: 只能在尖括号【用户视图大厅】保存！请先敲 return 回大厅再 save！");
        else {
          st.saved = true;
          st.savedName = st.name;
          st.savedPortUp = st.portUp;
          push("cli-sim-line-ok", "Configuration saved successfully!（配置已安全写入闪存 Flash，断电不丢！）");
        }
        render(); return;
      }
      push("cli-sim-line-err", "Error: 没认出命令 `" + cmd + "`，可以敲 `?` 查看当前房间能用的命令哦！");
      render();
    }

    function simulateReboot() {
      var hadUnsaved = st.name !== st.savedName || st.portUp !== st.savedPortUp;
      st.view = "user";
      st.replayKey += 1;
      st.name = st.savedName;
      st.portUp = st.savedPortUp;
      st.saved = true;
      st.renamed = st.savedName.toUpperCase() === "SW1";
      if (!hadUnsaved) {
        push("cli-sim-line-ok", "⚡ 断电重启完成！当前 RAM 与 Flash 配置一致，成功恢复设备名 " + st.name + "、G0/0/1=" + (st.portUp ? "UP" : "DOWN") + "！");
      } else {
        push("cli-sim-line-err", "⚡ 断电重启完成！惨了——因为你没敲 save，内存里未保存的配置全丢了，恢复成 Flash 里的旧状态：" + st.name + " / G0/0/1=" + (st.portUp ? "UP" : "DOWN") + "！");
      }
      render();
    }

    function render() {
      var ms = [
        { text: "任务 1：敲 `system-view` 进入方括号系统视图（总控室）", done: st.enteredSys },
        { text: "任务 2：在系统视图敲 `sysname SW1` 把设备改名为 SW1", done: st.renamed },
        { text: "任务 3：进 `interface g0/0/1` 并敲 `undo shutdown` 开启网口", done: st.portUp },
        { text: "任务 4：敲 `return` 回尖括号大厅，再敲 `save` 存档防断电", done: st.saved && st.renamed && st.portUp }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }

      var liveSvg =
        '<svg class="viz-svg" data-replay="' + st.replayKey + '" viewBox="0 0 760 116" role="img" aria-label="实时三级视图与RAM/Flash状态图">' +
        '<rect x="20" y="16" width="160" height="82" rx="10" fill="' + (st.view === "user" ? "#0369a1" : "#1e293b") + '" stroke="' + (st.view === "user" ? "#fde047" : "#475569") + '" stroke-width="' + (st.view === "user" ? "2.6" : "1.5") + '" class="' + (st.view === "user" ? "pkt-node-pulse" : "") + '" />' +
        '<text x="100" y="48" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">一楼：用户视图</text>' +
        '<text x="100" y="72" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="800">&lt;' + escapeHtml(st.name) + "&gt;</text>" +
        '<rect x="206" y="16" width="160" height="82" rx="10" fill="' + (st.view === "sys" ? "#047857" : "#1e293b") + '" stroke="' + (st.view === "sys" ? "#fde047" : "#475569") + '" stroke-width="' + (st.view === "sys" ? "2.6" : "1.5") + '" class="' + (st.view === "sys" ? "pkt-node-pulse" : "") + '" />' +
        '<text x="286" y="48" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">二楼：系统视图</text>' +
        '<text x="286" y="72" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="800">[' + escapeHtml(st.name) + "]</text>" +
        '<rect x="392" y="16" width="166" height="82" rx="10" fill="' + (st.view === "int" ? "#5b21b6" : "#1e293b") + '" stroke="' + (st.view === "int" ? "#fde047" : "#475569") + '" stroke-width="' + (st.view === "int" ? "2.6" : "1.5") + '" class="' + (st.view === "int" ? "pkt-node-pulse" : "") + '" />' +
        '<text x="475" y="46" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">三楼：G0/0/1</text>' +
        '<circle cx="445" cy="72" r="6" fill="' + (st.portUp ? "#10b981" : "#f43f5e") + '" />' +
        '<text x="484" y="76" text-anchor="middle" fill="' + (st.portUp ? "#6ee7b7" : "#fecdd3") + '" font-size="11" font-weight="800">' + (st.portUp ? "UP" : "DOWN") + "</text>" +
        '<rect x="582" y="16" width="158" height="82" rx="10" fill="' + (st.saved ? "#064e3b" : "#451a03") + '" stroke="' + (st.saved ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="661" y="46" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">💾 Flash 闪存</text>' +
        '<text x="661" y="72" text-anchor="middle" fill="' + (st.saved ? "#6ee7b7" : "#fde68a") + '" font-size="11" font-weight="800">' + (st.saved ? "已保存 ✓" : "未保存 !") + "</text>" +
        "</svg>";

      var hops = [
        { text: "<用户视图>", cls: st.view === "user" ? "tag10" : "" },
        { text: "[系统视图]", cls: st.view === "sys" ? "ok" : "" },
        { text: "[G0/0/1]", cls: st.view === "int" ? "tag20" : "" },
        { text: st.saved ? "Flash 已落盘 ✓" : "未 save（断电丢失）", cls: st.saved ? "ok" : "warn" }
      ];

      var i, logHtml = "";
      for (i = 0; i < st.log.length; i++) {
        logHtml += '<div class="' + st.log[i].cls + '">' + escapeHtml(st.log[i].text) + "</div>";
      }
      var quicks = ["system-view", "sysname SW1", "interface g0/0/1", "undo shutdown", "return", "save", "quit", "?"];
      var quickHtml = "";
      for (i = 0; i < quicks.length; i++) {
        quickHtml += '<button type="button" class="cli-quick-chip" data-quick="' + escapeHtml(quicks[i]) + '">' + escapeHtml(quicks[i]) + "</button>";
      }

      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + liveSvg + "</div>" +
        '  <div class="trunk-sim-bar">' +
        '    <button type="button" class="trunk-sim-btn warn" data-act="pitfall">🔥 经典坑：大厅敲 sysname</button>' +
        '    <button type="button" class="trunk-sim-btn purple" data-act="reboot">⚡ 模拟断电重启（验证 save）</button>' +
        '    <button type="button" class="trunk-sim-btn ghost" data-act="reset">🔄 重置终端</button>' +
        "  </div>" +
        renderTraceStrip(hops) +
        '  <div style="padding:14px 16px; background:#0f172a;">' +
        '    <div class="cli-sim-terminal" style="margin:0 auto;">' +
        '      <div class="cli-sim-bar"><span>Huawei YunShan OS · 练习终端</span><span>当前房间：' + (st.view === "user" ? "用户大厅" : st.view === "sys" ? "系统总控室" : "GE0/0/1 网口") + "</span></div>" +
        '      <div class="cli-sim-log" id="cli-sim-log-box">' + logHtml + "</div>" +
        '      <div class="cli-sim-input-row">' +
        '        <span class="cli-sim-prompt">' + escapeHtml(promptStr()) + "</span>" +
        '        <input type="text" class="cli-sim-input" id="cli-sim-input-box" placeholder="输入命令按回车（支持 Tab 补全，或敲 ?）" />' +
        '        <button type="button" class="btn-dark active" id="cli-sim-run-btn">执行</button>' +
        "      </div>" +
        '      <div class="cli-quick-chips">' + quickHtml + "</div>" +
        "    </div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:12px;">🎉 <strong>恭喜通关！</strong>你已经亲手在华为黑框里完成「进房间 → 改名 → 开网口 → 回大厅保存」整套基本功啦！</div>' : "") +
        "  </div>" +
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
            var lowVal = rawVal.replace(/^\s+/, "").toLowerCase();
            if (!lowVal) return;
            var candidates =
              st.view === "user"
                ? ["system-view", "display version", "save", "quit"]
                : st.view === "sys"
                ? ["sysname ", "interface g0/0/1", "display version", "quit", "return"]
                : ["undo shutdown", "shutdown", "quit", "return"];
            var matches = [];
            for (var ci = 0; ci < candidates.length; ci++) {
              if (candidates[ci].toLowerCase().indexOf(lowVal) === 0) matches.push(candidates[ci]);
            }
            if (matches.length === 1) {
              input.value = matches[0];
            } else if (matches.length > 1) {
              var lcp = matches[0];
              for (var mi = 1; mi < matches.length; mi++) {
                var k = 0;
                while (k < lcp.length && k < matches[mi].length && lcp[k].toLowerCase() === matches[mi][k].toLowerCase()) k++;
                lcp = lcp.slice(0, k);
              }
              push("cli-sim-line-tip", "Tab 候选命令: " + matches.join("  |  "));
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
      var quickBtns = containerEl.querySelectorAll("[data-quick]");
      for (i = 0; i < quickBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () { execCmd(b.getAttribute("data-quick")); });
        })(quickBtns[i]);
      }
      var bPit = containerEl.querySelector('[data-act="pitfall"]');
      var bReb = containerEl.querySelector('[data-act="reboot"]');
      var bRst = containerEl.querySelector('[data-act="reset"]');
      if (bPit) bPit.addEventListener("click", function () {
        st.view = "user";
        execCmd("sysname SW1");
      });
      if (bReb) bReb.addEventListener("click", simulateReboot);
      if (bRst) bRst.addEventListener("click", function () {
        st = makeInit();
        render();
      });
    }
    render();
  }

  regViz("viz-zero-network-world", mountVizZeroNetworkWorld);
  regLab("lab-zero-network-world", mountLabZeroNetworkWorld);
  regViz("viz-zero-binary-hex", mountVizZeroBinaryHex);
  regLab("lab-zero-binary-hex", mountLabZeroBinaryHex);
  regViz("viz-zero-osi-tcp-udp", mountVizZeroOsiTcpUdp);
  regLab("lab-zero-osi-tcp-udp", mountLabZeroOsiTcpUdp);
  regViz("viz-zero-yunshan-cli", mountVizZeroYunshanCli);
  regLab("lab-zero-yunshan-cli", mountLabZeroYunshanCli);
})();
