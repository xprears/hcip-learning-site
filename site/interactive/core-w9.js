/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 9/10/11 章（WP-09）互动组件
 * 注册组件：
 *   - viz-core-9-1-firewall-hardening   / lab-core-9-1-firewall-hardening
 *   - viz-core-9-2-vpn-vrf              / lab-core-9-2-vpn-vrf
 *   - viz-core-10-1-vrrp                / lab-core-10-1-vrrp
 *   - viz-core-10-2-bfd                 / lab-core-10-2-bfd
 *   - viz-core-11-1-dhcp-relay-nms      / lab-core-11-1-dhcp-relay-nms
 *   - viz-core-11-2-large-wlan-solutions / lab-core-11-2-large-wlan-solutions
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

  /* ========================================================================
   * C9-1 图解：viz-core-9-1-firewall-hardening（5 步）
   * ======================================================================== */
  regViz("viz-core-9-1-firewall-hardening", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 四大安全区", explain: "<strong>分级打分：</strong><code>Local(100)</code> 防火墙自身 ＞ <code>Trust(85)</code> 内网 ＞ <code>DMZ(50)</code> 对外服务器 ＞ <code>Untrust(5)</code> 互联网，默认域间动作全 <strong>deny</strong>！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 首包建会话", explain: "<strong>员工主动上网：</strong>第 1 个包查安全策略命中 <code>permit Trust→Untrust</code>，防火墙立刻在内存《会话表》登记造册并放行！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 回包秒放行", explain: "<strong>无需反方向规则：</strong>网站回程包抵达时，核对五元组<strong>命中已有会话记录</strong>，免查策略直接秒放行回内网！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拦杀野包", explain: "<strong>黑客主动偷袭：</strong>无会话记录 → 当新首包查策略 → 命中默认 <code>deny</code> → <strong>当场丢弃</strong>！官网放 DMZ 更安全！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. CPCAR 护脑", explain: "<strong>防刷打满 CPU：</strong>黑客狂发 ICMP/OSPF 洪水包时，<strong>CPCAR 闸门</strong>自动限速丢弃多余垃圾包，CPU 稳稳低于安全线！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body =
        '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">华为防火墙：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<rect x="34" y="64" width="150" height="86" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="109" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">Trust (85)</text><text x="109" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.5">办公电脑 10.1.1.10</text>' +
        '<rect x="295" y="48" width="170" height="120" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><text x="380" y="76" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">🔥 USG 防火墙</text><text x="380" y="96" text-anchor="middle" fill="#fde68a" font-size="10">Local = 100</text>' +
        '<rect x="312" y="106" width="136" height="48" rx="7" fill="#0f172a" stroke="' + (cur === 3 ? "#ef4444" : cur === 4 ? "#f59e0b" : "#10b981") + '"/>' +
        '<text x="380" y="126" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">' + (cur === 0 ? "默认策略: all deny" : cur === 1 ? "写会话: 10.1.1.10↔Web" : cur === 2 ? "命中会话表 ✅ 秒放" : cur === 3 ? "无会话+默认deny 🛑" : "CPCAR 限速闸机 🛡️") + '</text>' +
        '<text x="380" y="143" text-anchor="middle" fill="#94a3b8" font-size="9.5">' + (cur === 4 ? "保护 CPU 不到 100%" : "状态检测引擎") + '</text>' +
        '<rect x="576" y="64" width="150" height="86" rx="10" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/><text x="651" y="98" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">Untrust (5)</text><text x="651" y="120" text-anchor="middle" fill="#fecaca" font-size="10.5">' + (cur === 3 ? "黑客主动偷袭" : cur === 4 ? "垃圾洪水攻击" : "互联网 Web") + '</text>' +
        '<rect x="305" y="186" width="150" height="46" rx="9" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="380" y="213" text-anchor="middle" fill="#fef3c7" font-size="12" font-weight="700">DMZ (50) 对外官网</text>' +
        '<line x1="380" y1="168" x2="380" y2="186" stroke="#f59e0b" stroke-width="3"/>' +
        '<line x1="184" y1="107" x2="295" y2="107" stroke="' + (cur === 1 || cur === 2 ? "#10b981" : "#64748b") + '" stroke-width="3.5"/>' +
        '<line x1="465" y1="107" x2="576" y2="107" stroke="' + (cur === 3 ? "#ef4444" : cur === 4 ? "#f59e0b" : cur === 1 || cur === 2 ? "#10b981" : "#64748b") + '" stroke-width="3.5"/>' +
        (cur === 1 ? '<text x="380" y="242" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">→ 首包出站：Trust → Untrust 放行并建表</text>' : '') +
        (cur === 2 ? '<text x="380" y="242" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">← 网站回包：命中会话表，免查策略秒回内网</text>' : '') +
        (cur === 3 ? '<text x="380" y="242" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">🛑 黑客野包被拦截！内网零受损</text>' : '');
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C9-1 实验：lab-core-9-1-firewall-hardening
   * ======================================================================== */
  regLab("lab-core-9-1-firewall-hardening", function (containerEl, onAllMissionsDone) {
    var st = {
      webZone: "trust",
      policy: "untrust-trust",
      cpcar: false,
      checked: false,
      tone: "",
      msg: "👋 请帮公司边界防火墙完成 3 项安全加固：放对官网安全区、写对上网放行方向并开启 CPCAR 防刷限速！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "将对外公开的官网 Web 服务器放入缓冲区 `DMZ`。" },
        { done: false, text: "为内网员工上网放行正确方向的安全策略（`Trust → Untrust`）。" },
        { done: false, text: "开启 `CPCAR` 控制平面限速保护并点击验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.webZone === "dmz";
      st.missions[1].done = st.policy === "trust-untrust";
      st.missions[2].done = st.checked && st.webZone === "dmz" && st.policy === "trust-untrust" && st.cpcar;
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.webZone === "dmz" && st.policy === "trust-untrust" && st.cpcar;
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 对外官网 Web 服务器接哪个区？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.webZone === "trust" ? " active" : "") + '" data-zone="trust">Trust (85)</button>' +
        '    <button type="button" class="btn-dark' + (st.webZone === "dmz" ? " active" : "") + '" data-zone="dmz">DMZ (50)</button>' +
        '    <button type="button" class="btn-dark' + (st.webZone === "local" ? " active" : "") + '" data-zone="local">Local (100)</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 员工访问互联网放行哪条策略？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.policy === "trust-untrust" ? " active" : "") + '" data-pol="trust-untrust">Trust → Untrust</button>' +
        '    <button type="button" class="btn-dark' + (st.policy === "untrust-trust" ? " active" : "") + '" data-pol="untrust-trust">Untrust → Trust</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 设备自身 CPU 防刷加固</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.cpcar ? " active" : "") + '" data-act="cpcar">' + (st.cpcar ? "CPCAR 已开启 ✅" : "开启 CPCAR 限速") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证防火墙安全配置</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[FW] firewall zone dmz\n[FW-zone-dmz] add interface GE1/0/2\n[FW] security-policy\n[FW-policy-security] rule name OA_TO_NET\n[FW-policy-security-rule-OA_TO_NET] source-zone trust\n[FW-policy-security-rule-OA_TO_NET] destination-zone untrust\n[FW-policy-security-rule-OA_TO_NET] action permit</code></pre>' : '') +
        '</div>';
      bindDataSet(containerEl, "data-zone", function (v) { st.webZone = v; st.checked = false; st.msg = v === "dmz" ? "✅ 放对啦！DMZ 缓冲区把对外服务器与核心内网隔开。" : v === "trust" ? "⚠️ 危险！官网放 Trust 一旦被黑客攻破，财务库直接暴露！" : "❌ Local 代表防火墙自身，不能把外部服务器划进 Local。"; st.tone = v === "dmz" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-pol", function (v) { st.policy = v; st.checked = false; st.msg = v === "trust-untrust" ? "✅ 正确！员工主动出站建会话，回程包命中会话表自动放行！" : "🛑 大坑！放行 Untrust→Trust 等于把大门敞开给所有黑客偷袭！"; st.tone = v === "trust-untrust" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="cpcar"]', "click", function () { st.cpcar = !st.cpcar; st.checked = false; st.msg = st.cpcar ? "✅ CPCAR 已开启，上送 CPU 的协议洪水包会被限速挡住！" : "⚠️ CPCAR 已关闭，设备 CPU 面临洪水攻击风险。"; st.tone = st.cpcar ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 防火墙加固全部通关！状态检测 + DMZ + CPCAR 三道防线就绪！" : "还没配齐：请把官网放 `DMZ`、策略选 `Trust → Untrust` 并开启 `CPCAR`！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C9-2 图解：viz-core-9-2-vpn-vrf（5 步）
   * ======================================================================== */
  regViz("viz-core-9-2-vpn-vrf", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. GRE 明文袋", explain: "<strong>啥都能装但不加密：</strong>GRE 轻松装入 OSPF 组播心跳穿越公网，但它是透明塑料袋，半路抓包全能看清！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. IPsec ESP", explain: "<strong>防弹运钞车：</strong>IKE 先对暗号换钥匙，再用 <strong>ESP 强加密 + 防篡改</strong>锁死业务数据（还兼容 NAT-T），可惜默认不跑组播。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 黄金组合", explain: "<strong>GRE over IPsec：</strong>先把内部 IP + OSPF 装进 GRE 袋，再整个塞进 ESP 运钞车——<strong>既跑动态路由又全程加密！</strong>" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. VRF 未隔离", explain: "<strong>同网段撞车：</strong>办公网 OA 和生产网 PROD 都用 <code>192.168.10.0/24</code>，硬插同一台路由器全局表当场冲突报错！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. VRF 双宇宙", explain: "<strong>一机切多表：</strong><code>ip vpn-instance OA</code> 与 <code>PROD</code> 各持独立路由表，重叠网段和平共处、流量绝对隔离！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur <= 2) {
        var encLabel = cur === 0 ? "[ 新公网 IP ] [ GRE 头 ] [ 明文 OSPF/数据 👀 ]" : cur === 1 ? "[ 公网 IP ] [ ESP 头 ] [ 🔒 密文数据（无组播）]" : "[ 公网 IP ] [ ESP 头 ] [ 🔒 GRE + OSPF + 数据全加密 ]";
        var col = cur === 0 ? "#f59e0b" : cur === 1 ? "#38bdf8" : "#10b981";
        body =
          '<text x="380" y="34" text-anchor="middle" fill="' + col + '" font-size="14" font-weight="700">' + escapeHtml(steps[cur].shortLabel) + '：跨公网 VPN 封装对比</text>' +
          '<rect x="44" y="88" width="130" height="72" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><text x="109" y="122" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">北京总部</text><text x="109" y="142" text-anchor="middle" fill="#cbd5e1" font-size="10">10.1.0.0/16</text>' +
          '<rect x="586" y="88" width="130" height="72" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/><text x="651" y="122" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">上海分支</text><text x="651" y="142" text-anchor="middle" fill="#cbd5e1" font-size="10">10.2.0.0/16</text>' +
          '<rect x="192" y="96" width="376" height="56" rx="28" fill="#1e293b" stroke="' + col + '" stroke-width="3"/><text x="380" y="129" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + encLabel + '</text>' +
          '<text x="380" y="196" text-anchor="middle" fill="#94a3b8" font-size="11.5">' + (cur === 0 ? "⚠️ 透明明文：财务报文容易被窃听" : cur === 1 ? "🔒 强加密防篡改，但默认不透传 OSPF 组播" : "✅ 企业首选：动态路由 + 高强度加密双全！") + '</text>';
      } else {
        var iso = cur === 4;
        body =
          '<text x="380" y="34" text-anchor="middle" fill="' + (iso ? "#6ee7b7" : "#fca5a5") + '" font-size="14" font-weight="700">' + (iso ? "✅ 开启 VRF：两本独立路由表和平共处" : "❌ 未开 VRF：192.168.10.0/24 地址冲突报错") + '</text>' +
          '<rect x="46" y="66" width="170" height="64" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="131" y="94" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">办公网 OA</text><text x="131" y="114" text-anchor="middle" fill="#6ee7b7" font-size="10.5">192.168.10.0/24</text>' +
          '<rect x="46" y="150" width="170" height="64" rx="10" fill="#1e3a8a" stroke="#38bdf8" stroke-width="2"/><text x="131" y="178" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">生产网 PROD</text><text x="131" y="198" text-anchor="middle" fill="#7dd3fc" font-size="10.5">192.168.10.0/24</text>' +
          '<line x1="216" y1="98" x2="310" y2="98" stroke="#10b981" stroke-width="3"/><line x1="216" y1="182" x2="310" y2="182" stroke="#38bdf8" stroke-width="3"/>' +
          '<rect x="310" y="54" width="380" height="174" rx="14" fill="#1e293b" stroke="' + (iso ? "#10b981" : "#ef4444") + '" stroke-width="2.5"/>' +
          '<text x="500" y="78" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">同一台物理核心路由器 R1</text>' +
          (iso
            ? '<rect x="336" y="92" width="150" height="114" rx="9" fill="#064e3b" stroke="#10b981"/><text x="411" y="128" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VRF: OA 表</text><text x="411" y="152" text-anchor="middle" fill="#6ee7b7" font-size="10">192.168.10.0/24</text><text x="411" y="174" text-anchor="middle" fill="#a7f3d0" font-size="9.5">RD 65001:1</text>' +
              '<rect x="514" y="92" width="150" height="114" rx="9" fill="#1e3a8a" stroke="#38bdf8"/><text x="589" y="128" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VRF: PROD 表</text><text x="589" y="152" text-anchor="middle" fill="#7dd3fc" font-size="10">192.168.10.0/24</text><text x="589" y="174" text-anchor="middle" fill="#bae6fd" font-size="9.5">RD 65001:2</text>'
            : '<rect x="370" y="106" width="260" height="86" rx="9" fill="#7f1d1d" stroke="#ef4444"/><text x="500" y="142" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">全局唯一路由表 💥</text><text x="500" y="168" text-anchor="middle" fill="#fecaca" font-size="10.5">Error: IP address already exists!</text>');
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C9-2 实验：lab-core-9-2-vpn-vrf
   * ======================================================================== */
  regLab("lab-core-9-2-vpn-vrf", function (containerEl, onAllMissionsDone) {
    var st = {
      vpn: "gre",
      proto: "ah",
      vrf: false,
      checked: false,
      tone: "",
      msg: "👋 请选出既能跑 OSPF 又能强加密的 VPN 组合、选对加密协议并开启 VRF 隔离两套撞号内网！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "跨公网既要跑 OSPF 又要加密，选择 `GRE over IPsec`。" },
        { done: false, text: "选择支持加密且兼容 NAT 的 IPsec 安全协议 `ESP`。" },
        { done: false, text: "开启 `VRF` 隔离 OA/PROD 两套 `192.168.10.0/24` 并验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.vpn === "gre-ipsec";
      st.missions[1].done = st.proto === "esp";
      st.missions[2].done = st.checked && st.vpn === "gre-ipsec" && st.proto === "esp" && st.vrf;
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.vpn === "gre-ipsec" && st.proto === "esp" && st.vrf;
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 总部↔分支 VPN 架构选型</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.vpn === "gre" ? " active" : "") + '" data-vpn="gre">纯 GRE</button>' +
        '    <button type="button" class="btn-dark' + (st.vpn === "ipsec" ? " active" : "") + '" data-vpn="ipsec">纯 IPsec</button>' +
        '    <button type="button" class="btn-dark' + (st.vpn === "gre-ipsec" ? " active" : "") + '" data-vpn="gre-ipsec">GRE over IPsec</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② IPsec 数据封装协议</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.proto === "ah" ? " active" : "") + '" data-pr="ah">AH</button>' +
        '    <button type="button" class="btn-dark' + (st.proto === "esp" ? " active" : "") + '" data-pr="esp">ESP</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 一机切多表隔离撞号网段</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.vrf ? " active" : "") + '" data-act="vrf">' + (st.vrf ? "VRF 实例已启用 ✅" : "启用 VRF 隔离") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证 VPN 与 VRF 方案</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1] ip vpn-instance OA\n[R1-vpn-instance-OA] route-distinguisher 65001:1\n[R1] interface GE0/0/1\n[R1-GE0/0/1] ip binding vpn-instance OA\n&lt;R1&gt; display ip routing-table vpn-instance OA</code></pre>' : '') +
        '</div>';
      bindDataSet(containerEl, "data-vpn", function (v) { st.vpn = v; st.checked = false; st.msg = v === "gre-ipsec" ? "✅ 黄金组合！GRE 装 OSPF，IPsec 全程加密！" : v === "gre" ? "⚠️ 纯 GRE 不加密，财务数据在公网明文裸奔！" : "⚠️ 纯 IPsec 默认不支持 OSPF 组播报文穿透。"; st.tone = v === "gre-ipsec" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-pr", function (v) { st.proto = v; st.checked = false; st.msg = v === "esp" ? "✅ 选对 `ESP`！强加密 + 防篡改 + 兼容 NAT！" : "❌ `AH` 不加密且过 NAT 必失败，实战 99% 用 `ESP`！"; st.tone = v === "esp" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="vrf"]', "click", function () { st.vrf = !st.vrf; st.checked = false; st.msg = st.vrf ? "✅ 已创建 OA/PROD 独立 VRF 表，重叠网段和平共处！" : "⚠️ 未开 VRF 时两套 `192.168.10.0/24` 直接冲突报错！"; st.tone = st.vrf ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 全部通关！GRE over IPsec (ESP) 与 VRF 隔离已掌握！" : "请确认已选 `GRE over IPsec`、`ESP` 并启用 `VRF`！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C10-1 图解：viz-core-10-1-vrrp（5 步）
   * ======================================================================== */
  regViz("viz-core-10-1-vrrp", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 替身 VIP", explain: "<strong>统一网关：</strong>R1(120) 与 R2(100) 组成 <code>VRID 1</code> 共用虚拟 IP <strong><code>192.168.10.254</code></strong>，员工电脑网关永远只填它！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 主备值班", explain: "<strong>R1 当 Master：</strong>优先级 120 ＞ 100，R1 每 1 秒向 <code>224.0.0.18</code> 发心跳，R2 静默待命。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 断纤黑洞", explain: "<strong>未配 Track 的噩梦：</strong>R1 背后外网光纤断了，但 R1 电源还在发心跳！员工流量砸向 R1 石沉大海！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Track 让位", explain: "<strong>自扣 30 分：</strong><code>reduced 30</code> 让 R1 变成 <code>120-30=90＜100</code>，乖乖把 Master 宝座让给外网完好的 R2！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 负载分担", explain: "<strong>拒绝备机吃灰：</strong>VLAN 10 组 R1 主/R2 备，VLAN 20 组 R2 主/R1 备，平时各扛一半，一台挂了另一台全接盘！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var r1Role = (cur === 3) ? "Backup (90)" : "Master (120)";
      var r2Role = (cur === 3) ? "Master (100)" : "Backup (100)";
      var uplinkBroken = cur === 2 || cur === 3;
      var svg = bg +
        '<text x="380" y="28" text-anchor="middle" fill="' + (cur === 2 ? "#fca5a5" : "#7dd3fc") + '" font-size="13.5" font-weight="700">' + escapeHtml(steps[cur].shortLabel) + (cur === 2 ? "：R1 上行断纤却不放手 💥" : cur === 4 ? "：双备份组互为主备各扛一半" : "") + '</text>' +
        '<rect x="305" y="42" width="150" height="40" rx="9" fill="#1e293b" stroke="#94a3b8"/><text x="380" y="67" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">☁️ 运营商互联网</text>' +
        '<line x1="255" y1="112" x2="340" y2="82" stroke="' + (uplinkBroken ? "#ef4444" : "#10b981") + '" stroke-width="3.5"' + (uplinkBroken ? ' stroke-dasharray="6 5"' : '') + '/>' +
        (uplinkBroken ? '<text x="275" y="92" fill="#fca5a5" font-size="13" font-weight="800">✖ 断纤</text>' : '') +
        '<line x1="505" y1="112" x2="420" y2="82" stroke="#10b981" stroke-width="3.5"/>' +
        '<rect x="160" y="112" width="160" height="62" rx="10" fill="' + (cur === 3 ? "#1e293b" : "#064e3b") + '" stroke="' + (cur === 2 ? "#ef4444" : cur === 3 ? "#64748b" : "#10b981") + '" stroke-width="2.2"/><text x="240" y="138" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">R1 · ' + r1Role + '</text><text x="240" y="158" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (cur === 4 ? "V10主 / V20备" : "VRID 1 成员") + '</text>' +
        '<rect x="440" y="112" width="160" height="62" rx="10" fill="' + (cur === 3 ? "#064e3b" : "#1e293b") + '" stroke="' + (cur === 3 ? "#10b981" : cur === 4 ? "#38bdf8" : "#64748b") + '" stroke-width="2.2"/><text x="520" y="138" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">R2 · ' + r2Role + '</text><text x="520" y="158" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (cur === 4 ? "V20主 / V10备" : "VRID 1 成员") + '</text>' +
        '<rect x="322" y="128" width="116" height="30" rx="15" fill="#78350f" stroke="#f59e0b"/><text x="380" y="147" text-anchor="middle" fill="#fef3c7" font-size="10" font-weight="700">VIP .10.254</text>' +
        '<line x1="240" y1="174" x2="355" y2="200" stroke="' + (cur === 3 ? "#475569" : "#10b981") + '" stroke-width="3"/><line x1="520" y1="174" x2="405" y2="200" stroke="' + (cur === 3 || cur === 4 ? "#10b981" : "#475569") + '" stroke-width="3"/>' +
        '<rect x="275" y="198" width="210" height="38" rx="9" fill="#1e293b" stroke="#38bdf8"/><text x="380" y="221" text-anchor="middle" fill="#e0f2fe" font-size="11.5" font-weight="700">💻 员工电脑 (网关填 .10.254)</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + svg + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C10-1 实验：lab-core-10-1-vrrp
   * ======================================================================== */
  regLab("lab-core-10-1-vrrp", function (containerEl, onAllMissionsDone) {
    var st = {
      gw: "r1",
      reduced: "10",
      lb: false,
      checked: false,
      tone: "",
      msg: "👋 R1 优先级 120、R2 优先级 100。请给电脑填好网关、选对 Track 扣分值并开启双组负载分担！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "员工电脑默认网关填写 VRRP 虚拟 IP（`192.168.10.254`）。" },
        { done: false, text: "配置足够大的 `track reduced` 扣分值（使 `120 - reduced < 100`）。" },
        { done: false, text: "开启多备份组 `负载分担` 并点击验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.gw === "vip";
      st.missions[1].done = st.reduced === "30";
      st.missions[2].done = st.checked && st.gw === "vip" && st.reduced === "30" && st.lb;
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.gw === "vip" && st.reduced === "30" && st.lb;
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 员工电脑默认网关填谁？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.gw === "r1" ? " active" : "") + '" data-gw="r1">R1 物理口 .1</button>' +
        '    <button type="button" class="btn-dark' + (st.gw === "vip" ? " active" : "") + '" data-gw="vip">VIP .10.254</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② R1 上行口断了自扣多少分？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.reduced === "10" ? " active" : "") + '" data-red="10">reduced 10</button>' +
        '    <button type="button" class="btn-dark' + (st.reduced === "20" ? " active" : "") + '" data-red="20">reduced 20</button>' +
        '    <button type="button" class="btn-dark' + (st.reduced === "30" ? " active" : "") + '" data-red="30">reduced 30</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 避免 R2 平时吃灰</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.lb ? " active" : "") + '" data-act="lb">' + (st.lb ? "双组负载分担已开启 ✅" : "启用双组互为主备") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">模拟断纤并验证</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1-GE0/0/0] vrrp vrid 1 virtual-ip 192.168.10.254\n[R1-GE0/0/0] vrrp vrid 1 priority 120\n[R1-GE0/0/0] vrrp vrid 1 track interface GE0/0/1 reduced 30</code></pre>' : '') +
        '</div>';
      bindDataSet(containerEl, "data-gw", function (v) { st.gw = v; st.checked = false; st.msg = v === "vip" ? "✅ 正确！PC 只认替身 VIP，背后主备怎么切都无感！" : "⚠️ 填死 R1 物理 IP 的话，R1 挂了员工一样断网！"; st.tone = v === "vip" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-red", function (v) { st.reduced = v; st.checked = false; st.msg = v === "30" ? "✅ 扣 30 后变 `90 < 100`，断纤秒让位给 R2！" : v === "20" ? "⚠️ `120 - 20 = 100` 和 R2 同分，容易选不准！" : "🛑 `120 - 10 = 110 > 100`，黑洞照样发生！"; st.tone = v === "30" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="lb"]', "click", function () { st.lb = !st.lb; st.checked = false; st.msg = st.lb ? "✅ VLAN 10 走 R1 主、VLAN 20 走 R2 主，硬件利用率拉满！" : "⚠️ 单备份组下备机平时空转。"; st.tone = st.lb ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 模拟断纤成功！R1 降到 90 自动让位，业务无感切换至 R2！" : "还有未完成项：请填 `VIP .10.254`、选 `reduced 30` 并开启双组负载分担！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C10-2 图解：viz-core-10-2-bfd（5 步）
   * ======================================================================== */
  regViz("viz-core-10-2-bfd", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 默认太慢", explain: "<strong>传统心跳慢如蜗牛：</strong>VRRP 等 3.6 秒、OSPF 等 40 秒、BGP 等 180 秒，静态路由甚至完全不感知远端断链！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 隔交换机断", explain: "<strong>物理灯骗人：</strong>R1↔SW↔R2 之间，右侧光纤断了但 R1 的网口灯依然亮绿灯！只有三层端到端检测能发现！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 交叉标识符", explain: "<strong>静态 BFD 对暗号：</strong>R1 配 <code>local 10 / remote 20</code>，R2 必须反过来配 <code>local 20 / remote 10</code> 并敲 <code>commit</code>！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 30ms 报警", explain: "<strong>时间公式：</strong><code>10ms 间隔 × 3 倍数 = 30ms</code>！连续 3 次收不到脉搏包，BFD 瞬间变 Down 拉响警报！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 联动四大协议", explain: "<strong>通用快检外挂：</strong>BFD 自己不算路，一旦报警立刻联动 <strong>VRRP、OSPF、BGP、静态路由</strong>毫秒级切去备线！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var down = cur === 1 || cur === 3;
      var svg = bg +
        '<text x="380" y="30" text-anchor="middle" fill="' + (down ? "#fca5a5" : "#6ee7b7") + '" font-size="13.5" font-weight="700">BFD 心电监护仪：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<rect x="52" y="84" width="166" height="84" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="135" y="114" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1</text><text x="135" y="136" text-anchor="middle" fill="#6ee7b7" font-size="10.5">local 10 / remote 20</text><text x="135" y="154" text-anchor="middle" fill="#cbd5e1" font-size="9.5">物理口: UP 🟢</text>' +
        '<rect x="315" y="92" width="130" height="68" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2"/><text x="380" y="130" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">二层交换机 SW</text>' +
        '<rect x="542" y="84" width="166" height="84" rx="10" fill="#1e293b" stroke="' + (down ? "#ef4444" : "#38bdf8") + '" stroke-width="2"/><text x="625" y="114" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R2</text><text x="625" y="136" text-anchor="middle" fill="#7dd3fc" font-size="10.5">local 20 / remote 10</text><text x="625" y="154" text-anchor="middle" fill="' + (down ? "#fca5a5" : "#cbd5e1") + '" font-size="9.5">' + (down ? "对端光纤已断 🔴" : "commit 已生效") + '</text>' +
        '<line x1="218" y1="126" x2="315" y2="126" stroke="#10b981" stroke-width="3.5"/>' +
        '<line x1="445" y1="126" x2="542" y2="126" stroke="' + (down ? "#ef4444" : "#10b981") + '" stroke-width="3.5"' + (down ? ' stroke-dasharray="6 5"' : '') + '/>' +
        '<rect x="130" y="192" width="500" height="40" rx="10" fill="#1e293b" stroke="' + (cur === 3 ? "#f59e0b" : "#38bdf8") + '"/>' +
        '<text x="380" y="217" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (cur === 0 ? "默认超时：VRRP 3.6s ｜ OSPF 40s ｜ BGP 180s ｜ 静态路由 不感知" :
         cur === 1 ? "⚠️ R1 只看物理灯被骗了，需要 BFD 端到端脉搏探测！" :
         cur === 2 ? "local 10 ↔ remote 10 ｜ remote 20 ↔ local 20 → BFD Up ✅" :
         cur === 3 ? "⚡ 10ms × 3 = 30ms 未收到回应 → 立刻报警通知上层协议！" :
         "联动切换：VRRP ｜ OSPF ｜ BGP ｜ 静态路由（瞬切备线 ✅）") + '</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + svg + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C10-2 实验：lab-core-10-2-bfd
   * ======================================================================== */
  regLab("lab-core-10-2-bfd", function (containerEl, onAllMissionsDone) {
    var st = {
      disc: "same",
      time: "15",
      commit: false,
      checked: false,
      tone: "",
      msg: "👋 R1 已配 `local 10 / remote 20`，间隔 `15ms`、倍数 `3`。请替 R2 配好参数让 BFD 会话变 `Up`！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "为对端 R2 选对交叉对应的标识符（`local 20 / remote 10`）。" },
        { done: false, text: "算出 `15ms × 3` 的 BFD 故障检测时间（`45ms`）。" },
        { done: false, text: "执行 `commit` 提交会话并点击验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.disc === "cross";
      st.missions[1].done = st.time === "45";
      st.missions[2].done = st.checked && st.disc === "cross" && st.time === "45" && st.commit;
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.disc === "cross" && st.time === "45" && st.commit;
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 对端 R2 标识符怎么填？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.disc === "same" ? " active" : "") + '" data-d="same">local 10 / remote 20</button>' +
        '    <button type="button" class="btn-dark' + (st.disc === "cross" ? " active" : "") + '" data-d="cross">local 20 / remote 10</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 间隔 15ms × 倍数 3 = 检测时间？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.time === "15" ? " active" : "") + '" data-t="15">15 ms</button>' +
        '    <button type="button" class="btn-dark' + (st.time === "45" ? " active" : "") + '" data-t="45">45 ms</button>' +
        '    <button type="button" class="btn-dark' + (st.time === "3600" ? " active" : "") + '" data-t="3600">3.6 秒</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 提交会话生效</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.commit ? " active" : "") + '" data-act="commit">' + (st.commit ? "已执行 commit ✅" : "执行 commit") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证 BFD 会话状态</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1] bfd\n[R1] bfd R1_TO_R2 bind peer-ip 10.1.12.2\n[R1-bfd-session-R1_TO_R2] discriminator local 10\n[R1-bfd-session-R1_TO_R2] discriminator remote 20\n[R1-bfd-session-R1_TO_R2] commit\n[R1] ip route-static 192.168.2.0 24 10.1.12.2 track bfd-session R1_TO_R2</code></pre>' : '') +
        '</div>';
      bindDataSet(containerEl, "data-d", function (v) { st.disc = v; st.checked = false; st.msg = v === "cross" ? "✅ 镜像交叉对应成功！" : "🛑 填成一样的会卡在 `Down`，必须与 R1 反过来！"; st.tone = v === "cross" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-t", function (v) { st.time = v; st.checked = false; st.msg = v === "45" ? "✅ 精准！`15ms × 3 = 45ms`！" : "⚠️ 用公式：`协商间隔 × detect-multiplier` 再算一遍！"; st.tone = v === "45" ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="commit"]', "click", function () { st.commit = !st.commit; st.checked = false; st.msg = st.commit ? "✅ 已提交 `commit`，会话正式启动探测！" : "⚠️ 没敲 `commit` 的静态 BFD 不会生效。"; st.tone = st.commit ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 BFD 状态显示 `Up`，45ms 级毫秒监护上线！" : "还没配齐：请选 `local 20 / remote 10`、`45 ms` 并执行 `commit`！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C11-1 图解：viz-core-11-1-dhcp-relay-nms（5 步）
   * ======================================================================== */
  regViz("viz-core-11-1-dhcp-relay-nms", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 广播被拦", explain: "<strong>跨网段痛点：</strong>研发部 PC 广播喊“求 IP”，可路由器默认阻断广播，1 台中心 DHCP 根本听不见！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 填 giaddr", explain: "<strong>DHCP Relay 转发：</strong>部门网关把广播改成<strong>单播</strong>发给中心服务器，并写入 <code>giaddr = 10.1.10.254</code>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 精准发池", explain: "<strong>绝不发错网段：</strong>中心服务器凭 <code>giaddr</code> 匹配 <code>10.1.10.0/24</code> 池子回发 IP，1 台服务器管全楼 50 个部门！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. SNMP/NETCONF", explain: "<strong>前两代网管：</strong><strong>SNMP</strong>（轮询状态+Trap告警）负责“看病”，<strong>NETCONF+YANG</strong>（事务回滚）负责“批量下配置”。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. Telemetry", explain: "<strong>第三代主动遥测：</strong>设备主动把微突发/CPU 数据按<strong>秒级/亚秒级</strong>高速推送给分析大屏，告别轮询卡顿！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur <= 2) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">DHCP Relay 跨网段代领地址：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<rect x="44" y="92" width="144" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="116" y="124" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">研发部 PC</text><text x="116" y="145" text-anchor="middle" fill="#7dd3fc" font-size="10">广播 Discover</text>' +
          '<line x1="188" y1="128" x2="296" y2="128" stroke="#f59e0b" stroke-width="3.5"/>' +
          '<rect x="296" y="80" width="168" height="96" rx="12" fill="#1e293b" stroke="' + (cur === 0 ? "#ef4444" : "#10b981") + '" stroke-width="2.2"/><text x="380" y="114" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">部门网关 (Relay)</text><text x="380" y="136" text-anchor="middle" fill="#6ee7b7" font-size="10.5">10.1.10.254</text><text x="380" y="156" text-anchor="middle" fill="#fde68a" font-size="9.5">' + (cur === 0 ? "未开 Relay：拦广播 🛑" : "填入 giaddr=.10.254") + '</text>' +
          '<line x1="464" y1="128" x2="564" y2="128" stroke="' + (cur === 0 ? "#475569" : "#10b981") + '" stroke-width="3.5"' + (cur === 0 ? ' stroke-dasharray="5 4"' : '') + '/>' +
          '<rect x="564" y="92" width="154" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="641" y="122" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">中心 DHCP 服务器</text><text x="641" y="144" text-anchor="middle" fill="#a7f3d0" font-size="10">10.1.100.10</text>' +
          (cur === 2 ? '<text x="380" y="212" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">✅ 按 giaddr=10.1.10.254 精确发放 10.1.10.25！</text>' : '');
      } else {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">FCAPS 网管三代协议进化</text>' +
          '<rect x="44" y="76" width="210" height="120" rx="12" fill="#1e293b" stroke="#64748b" stroke-width="2"/><text x="149" y="110" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">1️⃣ SNMP (v3 加密)</text><text x="149" y="138" text-anchor="middle" fill="#cbd5e1" font-size="11">网管轮询 + Trap 告警</text><text x="149" y="164" text-anchor="middle" fill="#94a3b8" font-size="10">分钟级盯状态</text>' +
          '<rect x="275" y="76" width="210" height="120" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="380" y="110" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">2️⃣ NETCONF / REST</text><text x="380" y="138" text-anchor="middle" fill="#7dd3fc" font-size="11">YANG 模型 + 事务回滚</text><text x="380" y="164" text-anchor="middle" fill="#bae6fd" font-size="10">自动化下发配置</text>' +
          '<rect x="506" y="76" width="210" height="120" rx="12" fill="#064e3b" stroke="' + (cur === 4 ? "#10b981" : "#64748b") + '" stroke-width="2.5"/><text x="611" y="110" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">3️⃣ Telemetry</text><text x="611" y="138" text-anchor="middle" fill="#6ee7b7" font-size="11">设备主动高速推送</text><text x="611" y="164" text-anchor="middle" fill="#a7f3d0" font-size="10">亚秒级实时观测</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C11-1 实验：lab-core-11-1-dhcp-relay-nms
   * ======================================================================== */
  regLab("lab-core-11-1-dhcp-relay-nms", function (containerEl, onAllMissionsDone) {
    var st = {
      relay: false,
      cfgProto: "snmp",
      monProto: "snmp",
      checked: false,
      tone: "",
      msg: "👋 请帮 50 个部门园区配通中心 DHCP 并选对现代自动化配置与亚秒级监控协议！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "在部门网关开启 `DHCP Relay` 中继跨网段代领地址。" },
        { done: false, text: "批量事务性下发配置首选 `NETCONF`。" },
        { done: false, text: "亚秒级主动推送性能监控首选 `Telemetry` 并验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.relay;
      st.missions[1].done = st.cfgProto === "netconf";
      st.missions[2].done = st.checked && st.relay && st.cfgProto === "netconf" && st.monProto === "telemetry";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.relay && st.cfgProto === "netconf" && st.monProto === "telemetry";
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 50 个部门共用 1 台中心 DHCP</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.relay ? " active" : "") + '" data-act="relay">' + (st.relay ? "DHCP Relay 已开启 ✅" : "开启 DHCP Relay") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 自动化批量下发配置（需事务回滚）</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.cfgProto === "snmp" ? " active" : "") + '" data-cp="snmp">SNMP</button>' +
        '    <button type="button" class="btn-dark' + (st.cfgProto === "netconf" ? " active" : "") + '" data-cp="netconf">NETCONF</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 亚秒级主动推送性能遥测</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.monProto === "snmp" ? " active" : "") + '" data-mp="snmp">SNMP 轮询</button>' +
        '    <button type="button" class="btn-dark' + (st.monProto === "telemetry" ? " active" : "") + '" data-mp="telemetry">Telemetry</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证中继与网管选型</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[GW] dhcp enable\n[GW] interface Vlanif 10\n[GW-Vlanif10] dhcp select relay\n[GW-Vlanif10] dhcp relay server-ip 10.1.100.10</code></pre>' : '') +
        '</div>';
      onEl(containerEl, '[data-act="relay"]', "click", function () { st.relay = !st.relay; st.checked = false; st.msg = st.relay ? "✅ 已开启 `dhcp select relay`，网关填入 `giaddr` 转单播给中心服务器！" : "⚠️ 未开中继时广播会被路由器阻断。"; st.tone = st.relay ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-cp", function (v) { st.cfgProto = v; st.checked = false; st.msg = v === "netconf" ? "✅ `NETCONF` + YANG 支持校验与失败自动回滚！" : "⚠️ `SNMP` 擅长监控告警，不适合做事务性批量配置。"; st.tone = v === "netconf" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-mp", function (v) { st.monProto = v; st.checked = false; st.msg = v === "telemetry" ? "✅ `Telemetry` 由设备主动高速推送，亚秒级监控！" : "⚠️ `SNMP` 轮询通常只适合分钟级采集。"; st.tone = v === "telemetry" ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 全部通关！DHCP Relay 与新一代网管协议组合已就绪！" : "请确认已开启 `DHCP Relay`、选 `NETCONF` 与 `Telemetry`！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C11-2 图解：viz-core-11-2-large-wlan-solutions（5 步）
   * ======================================================================== */
  regViz("viz-core-11-2-large-wlan-solutions", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. VLAN Pool", explain: "<strong>统一 Wi-Fi 名不爆满：</strong><code>VLAN 101~104</code> 捆进同一个 Pool，上千手机按哈希分散到 4 个子网，容量翻 4 倍！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 三层漫游", explain: "<strong>跨楼层视频不断：</strong>从 1 楼(V101) 走到 8 楼(V102)，AC 建隧道锚定回归属子网，<strong>手机 IP 不变、视频不卡顿！</strong>" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 双 AC 热备", explain: "<strong>防单点瘫痪：</strong>瘦 AP 同时连主 AC 和备 AC，主控断电备 AC 秒级接管，全楼 Wi-Fi 稳稳在线。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. NAC 准入", explain: "<strong>三类门禁：</strong>打印机走 <strong>MAC 认证</strong>、访客走 <strong>Portal 网页</strong>、员工走高安全 <strong>802.1X + RADIUS</strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 三大方案", explain: "<strong>全局视野：</strong><strong>CloudCampus</strong>（园区）、<strong>CloudFabric</strong>（数据中心）、<strong>SD-WAN</strong>（多分支智能广域网）！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur === 0) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">VLAN Pool：同一 SSID Corp-WiFi 均匀分流 4 个子网</text>' +
          '<rect x="290" y="54" width="180" height="44" rx="22" fill="#1e3a8a" stroke="#38bdf8" stroke-width="2"/><text x="380" y="81" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">📶 Corp-WiFi</text>' +
          '<rect x="64" y="142" width="140" height="68" rx="10" fill="#064e3b" stroke="#10b981"/><text x="134" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VLAN 101</text><text x="134" y="192" text-anchor="middle" fill="#6ee7b7" font-size="10">250 台终端</text>' +
          '<rect x="228" y="142" width="140" height="68" rx="10" fill="#064e3b" stroke="#10b981"/><text x="298" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VLAN 102</text><text x="298" y="192" text-anchor="middle" fill="#6ee7b7" font-size="10">250 台终端</text>' +
          '<rect x="392" y="142" width="140" height="68" rx="10" fill="#064e3b" stroke="#10b981"/><text x="462" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VLAN 103</text><text x="462" y="192" text-anchor="middle" fill="#6ee7b7" font-size="10">250 台终端</text>' +
          '<rect x="556" y="142" width="140" height="68" rx="10" fill="#064e3b" stroke="#10b981"/><text x="626" y="172" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">VLAN 104</text><text x="626" y="192" text-anchor="middle" fill="#6ee7b7" font-size="10">250 台终端</text>' +
          '<line x1="340" y1="98" x2="134" y2="142" stroke="#10b981" stroke-width="2.5"/><line x1="365" y1="98" x2="298" y2="142" stroke="#10b981" stroke-width="2.5"/><line x1="395" y1="98" x2="462" y2="142" stroke="#10b981" stroke-width="2.5"/><line x1="420" y1="98" x2="626" y2="142" stroke="#10b981" stroke-width="2.5"/>';
      } else if (cur === 1 || cur === 2) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">' + (cur === 1 ? "三层漫游：跨楼层 IP 保持 10.1.101.20 不变" : "双 AC 热备：主 AC 宕机，备 AC 秒级接管 AP") + '</text>' +
          '<rect x="64" y="110" width="170" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="149" y="144" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">' + (cur === 1 ? "1 楼 AP (V101)" : "主 AC (Active)") + '</text><text x="149" y="166" text-anchor="middle" fill="#7dd3fc" font-size="10">' + (cur === 1 ? "归属子网 HA" : "故障断电 🔴") + '</text>' +
          '<rect x="526" y="110" width="170" height="82" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="611" y="144" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">' + (cur === 1 ? "8 楼 AP (V102)" : "备 AC (Standby)") + '</text><text x="611" y="166" text-anchor="middle" fill="#6ee7b7" font-size="10">' + (cur === 1 ? "当前接入位置" : "秒级接管 ✅") + '</text>' +
          '<path d="M 234 150 Q 380 68 526 150" fill="none" stroke="#10b981" stroke-width="4" stroke-dasharray="8 4"/>' +
          '<text x="380" y="96" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">' + (cur === 1 ? "AC 隧道锚定：IP 不变，视频不断线" : "双链路实时同步会话状态") + '</text>';
      } else if (cur === 3) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">NAC 网络准入控制：三道门禁各管一类终端</text>' +
          '<rect x="48" y="80" width="204" height="114" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="150" y="118" text-anchor="middle" fill="#fef3c7" font-size="13" font-weight="700">🖨️ MAC 认证</text><text x="150" y="148" text-anchor="middle" fill="#cbd5e1" font-size="11">打印机 / 摄像头</text><text x="150" y="170" text-anchor="middle" fill="#fde68a" font-size="10">无屏哑终端白名单</text>' +
          '<rect x="278" y="80" width="204" height="114" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="380" y="118" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">📱 Portal 认证</text><text x="380" y="148" text-anchor="middle" fill="#cbd5e1" font-size="11">大堂访客 / 客户</text><text x="380" y="170" text-anchor="middle" fill="#7dd3fc" font-size="10">弹网页登录免装软件</text>' +
          '<rect x="508" y="80" width="204" height="114" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="610" y="118" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">💻 802.1X 认证</text><text x="610" y="148" text-anchor="middle" fill="#cbd5e1" font-size="11">公司正式员工</text><text x="610" y="170" text-anchor="middle" fill="#6ee7b7" font-size="10">RADIUS 最高安全级</text>';
      } else {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">华为企业数通三大全景解决方案</text>' +
          '<rect x="44" y="80" width="208" height="114" rx="12" fill="#1e3a8a" stroke="#38bdf8" stroke-width="2"/><text x="148" y="118" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">CloudCampus</text><text x="148" y="144" text-anchor="middle" fill="#bae6fd" font-size="11">云园区网络</text><text x="148" y="168" text-anchor="middle" fill="#e0f2fe" font-size="9.5">写字楼/校园/WLAN</text>' +
          '<rect x="276" y="80" width="208" height="114" rx="12" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="380" y="118" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">CloudFabric</text><text x="380" y="144" text-anchor="middle" fill="#fde68a" font-size="11">云数据中心</text><text x="380" y="168" text-anchor="middle" fill="#fef3c7" font-size="9.5">Spine-Leaf / EVPN</text>' +
          '<rect x="508" y="80" width="208" height="114" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="612" y="118" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">SD-WAN</text><text x="612" y="144" text-anchor="middle" fill="#a7f3d0" font-size="11">智能广域互联</text><text x="612" y="168" text-anchor="middle" fill="#6ee7b7" font-size="9.5">多分支专线+宽带混调</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C11-2 实验：lab-core-11-2-large-wlan-solutions
   * ======================================================================== */
  regLab("lab-core-11-2-large-wlan-solutions", function (containerEl, onAllMissionsDone) {
    var st = {
      scale: "single",
      printerAuth: "portal",
      wan: "campus",
      checked: false,
      tone: "",
      msg: "👋 请帮 3000 人研发总部与 100 家全国门店完成收官架构选型！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "千人同 Wi-Fi 防爆满选用 `VLAN Pool`。" },
        { done: false, text: "无屏办公打印机准入认证选用 `MAC 认证`。" },
        { done: false, text: "100 家门店混合专线+宽带智能选路选用 `SD-WAN` 并验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.scale === "pool";
      st.missions[1].done = st.printerAuth === "mac";
      st.missions[2].done = st.checked && st.scale === "pool" && st.printerAuth === "mac" && st.wan === "sdwan";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok = st.scale === "pool" && st.printerAuth === "mac" && st.wan === "sdwan";
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 解决单个 /24 Wi-Fi 爆满</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.scale === "single" ? " active" : "") + '" data-sc="single">单个 VLAN 101</button>' +
        '    <button type="button" class="btn-dark' + (st.scale === "pool" ? " active" : "") + '" data-sc="pool">VLAN Pool</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 无屏打印机 NAC 准入方式</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.printerAuth === "mac" ? " active" : "") + '" data-pa="mac">MAC 认证</button>' +
        '    <button type="button" class="btn-dark' + (st.printerAuth === "portal" ? " active" : "") + '" data-pa="portal">Portal 网页</button>' +
        '    <button type="button" class="btn-dark' + (st.printerAuth === "8021x" ? " active" : "") + '" data-pa="8021x">802.1X</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 100 家门店广域互联方案</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.wan === "campus" ? " active" : "") + '" data-wn="campus">CloudCampus</button>' +
        '    <button type="button" class="btn-dark' + (st.wan === "sdwan" ? " active" : "") + '" data-wn="sdwan">SD-WAN</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证收官架构方案</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[AC] vlan pool OFFICE-POOL\n[AC-vlan-pool-OFFICE-POOL] vlan 101 to 104\n[AC-vlan-pool-OFFICE-POOL] assignment hash\n[AC-wlan-vap-prof-CORP] service-vlan vlan-pool OFFICE-POOL</code></pre>' : '') +
        '</div>';
      bindDataSet(containerEl, "data-sc", function (v) { st.scale = v; st.checked = false; st.msg = v === "pool" ? "✅ `VLAN Pool` 把上千终端均匀分流到 4 个子网！" : "⚠️ 单个 `/24` 最多 254 台设备，早高峰立刻爆满！"; st.tone = v === "pool" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-pa", function (v) { st.printerAuth = v; st.checked = false; st.msg = v === "mac" ? "✅ 打印机没有屏幕，走 `MAC 认证` 白名单最合适！" : "⚠️ 打印机没屏幕没浏览器，弹不了 Portal 或输不了 802.1X 账号！"; st.tone = v === "mac" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-wn", function (v) { st.wan = v; st.checked = false; st.msg = v === "sdwan" ? "✅ 精准！`SD-WAN` 专为多分支混用专线与宽带智能选路而生！" : "⚠️ `CloudCampus` 管的是园区大楼内部，不管跨城门店广域调度。"; st.tone = v === "sdwan" ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () { st.checked = true; st.tone = ok ? "ok" : "warn"; st.msg = ok ? "🎉 恭喜通关 HCIP-Core 全部 29 节保姆微课！万人园区与多分支方案满分！" : "还有未选对项：请选择 `VLAN Pool`、`MAC 认证` 和 `SD-WAN`！"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });
})();
