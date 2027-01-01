/* ==========================================================================
 * 数通小白成长营 · 阶段三 HCIP-Datacom Advanced R&S V1.0 第 4 章（WP-11）互动组件
 * 注册组件：
 *   - viz-adv-4-1-super-mux-vlan    / lab-adv-4-1-super-mux-vlan
 *   - viz-adv-4-2-qinq              / lab-adv-4-2-qinq
 *   - viz-adv-4-3-snooping-dai-ipsg / lab-adv-4-3-snooping-dai-ipsg
 *   - viz-adv-4-4-l2-hardening      / lab-adv-4-4-l2-hardening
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
   * A4-1 图解：viz-adv-4-1-super-mux-vlan（5 步）
   * ======================================================================== */
  regViz("viz-adv-4-1-super-mux-vlan", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 传统浪费IP", explain: "<strong>传统一部门一子网：</strong>20 个小团队各自占一个子网，每个网段都要扣掉网络号 + 广播号 + 网关（<strong>3 个地址</strong>），光固定损耗就浪费 60+ 个 IP！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. Super-VLAN", explain: "<strong>聚合省 IP：</strong><code>Sub-VLAN 10/20</code> 只加物理口、<strong>禁配 VLANIF</strong>；统统装进 <code>Super-VLAN 100</code> 共用 <strong>1 个</strong> <code>10.1.0.1/24</code> 网关，IP 按需共享！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Proxy ARP", explain: "<strong>跨 Sub-VLAN 牵线：</strong>Sub-VLAN 10 与 20 默认二层隔开；开启 <code>inter-sub-vlan-proxy</code> 后，网关代替对端回复 ARP 并三层代转！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. MUX VLAN", explain: "<strong>免 ACL 管访客：</strong><code>Principal</code>（主）人人可访，<code>Group</code>（互通组）组内能聊，<code>Separate</code>（隔离组）连同组邻居都<strong>严禁私聊</strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 场景选型", explain: "<strong>一句话选型：</strong>想<strong>省 IP 共享网关</strong>选 <code>Super-VLAN</code>；想<strong>二层角色精细隔离</strong>选 <code>MUX VLAN</code>（别忘端口敲 <code>port mux-vlan enable</code>）！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="256" rx="14" fill="#0f172a"/>';
      var body = '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">Super-VLAN 与 MUX VLAN：' + escapeHtml(steps[cur].shortLabel) + "</text>";
      if (cur === 0) {
        body +=
          '<rect x="52" y="64" width="196" height="148" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="2"/>' +
          '<text x="150" y="96" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">部门A · VLAN 10</text>' +
          '<text x="150" y="128" text-anchor="middle" fill="#fff" font-size="11">10.1.10.0/29</text>' +
          '<text x="150" y="156" text-anchor="middle" fill="#fca5a5" font-size="10">扣: .0 / .1 / .7</text>' +
          '<text x="150" y="182" text-anchor="middle" fill="#fde68a" font-size="10">浪费 3 个固定地址!</text>' +
          '<rect x="282" y="64" width="196" height="148" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="2"/>' +
          '<text x="380" y="96" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">部门B · VLAN 20</text>' +
          '<text x="380" y="128" text-anchor="middle" fill="#fff" font-size="11">10.1.20.0/29</text>' +
          '<text x="380" y="156" text-anchor="middle" fill="#fca5a5" font-size="10">扣: .0 / .1 / .7</text>' +
          '<text x="380" y="182" text-anchor="middle" fill="#fde68a" font-size="10">浪费 3 个固定地址!</text>' +
          '<rect x="512" y="64" width="196" height="148" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="2"/>' +
          '<text x="610" y="96" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">...共 20 个小团队</text>' +
          '<text x="610" y="132" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">白白损耗 60+ IP</text>' +
          '<text x="610" y="166" text-anchor="middle" fill="#fca5a5" font-size="10">且扩人极易没号可用</text>';
      } else if (cur === 1 || cur === 2) {
        body +=
          '<rect x="96" y="48" width="568" height="184" rx="14" fill="#0b1222" stroke="#10b981" stroke-width="2.2"/>' +
          '<text x="380" y="76" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">Super-VLAN 100（唯一 VLANIF 100: 10.1.0.1/24' + (cur === 2 ? " + Proxy ARP 已开 ✅" : " · 无物理口") + "）</text>" +
          '<rect x="136" y="102" width="210" height="106" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="241" y="132" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">Sub-VLAN 10 (物理口)</text>' +
          '<text x="241" y="158" text-anchor="middle" fill="#fff" font-size="11">PC-A: 10.1.0.10</text>' +
          '<text x="241" y="184" text-anchor="middle" fill="#fde68a" font-size="10">禁配 VLANIF</text>' +
          '<rect x="414" y="102" width="210" height="106" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>' +
          '<text x="519" y="132" text-anchor="middle" fill="#fcd34d" font-size="12" font-weight="700">Sub-VLAN 20 (物理口)</text>' +
          '<text x="519" y="158" text-anchor="middle" fill="#fff" font-size="11">PC-B: 10.1.0.21</text>' +
          '<text x="519" y="184" text-anchor="middle" fill="#fde68a" font-size="10">禁配 VLANIF</text>' +
          (cur === 2
            ? '<path d="M241 102 Q380 56 519 102" fill="none" stroke="#10b981" stroke-width="3.2" stroke-dasharray="6,4"/>' +
              '<text x="380" y="160" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">Proxy ARP 代转</text>'
            : '<text x="380" y="160" text-anchor="middle" fill="#f43f5e" font-size="11" font-weight="700">默认隔离 ✕</text>');
      } else if (cur === 3) {
        body +=
          '<rect x="256" y="48" width="248" height="62" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2"/>' +
          '<text x="380" y="75" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">👑 Principal 主 VLAN 100</text>' +
          '<text x="380" y="96" text-anchor="middle" fill="#6ee7b7" font-size="10">认证/打印服务器（人人可访）</text>' +
          '<rect x="64" y="146" width="286" height="86" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="207" y="174" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">👥 Group 互通组 (VLAN 10)</text>' +
          '<text x="207" y="198" text-anchor="middle" fill="#fff" font-size="10.8">员工A ⇄ 员工B ✅ 组内互访 OK</text>' +
          '<text x="207" y="218" text-anchor="middle" fill="#6ee7b7" font-size="10">可访问主 VLAN</text>' +
          '<rect x="410" y="146" width="286" height="86" rx="10" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/>' +
          '<text x="553" y="174" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">🚧 Separate 隔离组 (VLAN 20)</text>' +
          '<text x="553" y="198" text-anchor="middle" fill="#fca5a5" font-size="10.8">访客1 ✕ 访客2 🛑 禁私聊!</text>' +
          '<text x="553" y="218" text-anchor="middle" fill="#6ee7b7" font-size="10">仅能访问主 VLAN</text>' +
          '<line x1="250" y1="146" x2="340" y2="110" stroke="#10b981" stroke-width="3"/>' +
          '<line x1="510" y1="146" x2="420" y2="110" stroke="#10b981" stroke-width="3"/>';
      } else {
        body +=
          '<rect x="64" y="66" width="300" height="148" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2"/>' +
          '<text x="214" y="102" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">选 Super-VLAN</text>' +
          '<text x="214" y="136" text-anchor="middle" fill="#e2e8f0" font-size="11">核心痛点：省 IP + 共享网关</text>' +
          '<text x="214" y="164" text-anchor="middle" fill="#94a3b8" font-size="10">多小团队共存 1 个大网段</text>' +
          '<text x="214" y="190" text-anchor="middle" fill="#fde68a" font-size="10">互通靠 Proxy ARP</text>' +
          '<rect x="396" y="66" width="300" height="148" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="546" y="102" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">选 MUX VLAN</text>' +
          '<text x="546" y="136" text-anchor="middle" fill="#e2e8f0" font-size="11">核心痛点：免 ACL 角色隔离</text>' +
          '<text x="546" y="164" text-anchor="middle" fill="#94a3b8" font-size="10">酒店访客互隔但能访主服务器</text>' +
          '<text x="546" y="190" text-anchor="middle" fill="#fde68a" font-size="10">别漏 port mux-vlan enable</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 256">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A4-1 实验：lab-adv-4-1-super-mux-vlan
   * ======================================================================== */
  regLab("lab-adv-4-1-super-mux-vlan", function (containerEl, onAllMissionsDone) {
    var st = { gwLoc: "sub", proxyOn: false, guestRole: "group", portEnable: false, msg: "请先完成下面 3 项配置，然后点击「验证配置」！", ok: false };
    function missions() {
      return [
        { text: "仅把唯一 `VLANIF 100` 网关建在 `Super-VLAN 100`（严禁建在 Sub-VLAN 上）", done: st.gwLoc === "super" },
        { text: "在 `Vlanif 100` 下开启 `arp-proxy inter-sub-vlan-proxy enable` 打通跨 Sub-VLAN 互访", done: st.proxyOn },
        { text: "把酒店客房划分进 `Separate` 隔离组，并在成员口启用 `port mux-vlan enable`", done: st.guestRole === "separate" && st.portEnable }
      ];
    }
    function isAllDone() { return st.gwLoc === "super" && st.proxyOn && st.guestRole === "separate" && st.portEnable; }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' +
        renderMissionListHtml(missions()) +
        '<div class="lab-controls">' +
        '  <div class="lab-row"><strong>1. VLANIF 网关位置：</strong>' +
        '    <button type="button" class="btn-lab' + (st.gwLoc === "sub" ? " active" : "") + '" data-gw="sub">建在 Sub-VLAN 10/20</button>' +
        '    <button type="button" class="btn-lab' + (st.gwLoc === "super" ? " active" : "") + '" data-gw="super">仅建在 Super-VLAN 100</button>' +
        "  </div>" +
        '  <div class="lab-row"><strong>2. Sub-VLAN 间互访：</strong>' +
        '    <button type="button" class="btn-lab' + (!st.proxyOn ? " active" : "") + '" data-px="0">关闭 Proxy ARP</button>' +
        '    <button type="button" class="btn-lab' + (st.proxyOn ? " active" : "") + '" data-px="1">开启 inter-sub-vlan-proxy</button>' +
        "  </div>" +
        '  <div class="lab-row"><strong>3. 酒店客房 MUX 角色：</strong>' +
        '    <button type="button" class="btn-lab' + (st.guestRole === "group" ? " active" : "") + '" data-gr="group">Group 互通型</button>' +
        '    <button type="button" class="btn-lab' + (st.guestRole === "separate" ? " active" : "") + '" data-gr="separate">Separate 隔离型</button>' +
        '    <button type="button" class="btn-lab' + (st.portEnable ? " active" : "") + '" data-pe="1">' + (st.portEnable ? "✅ 端口已 enable" : "点击激活 port mux-vlan enable") + "</button>" +
        "  </div>" +
        '  <div class="lab-row"><button type="button" class="btn-primary" data-act="verify">🚀 验证配置</button></div>' +
        "</div>" +
        '<div class="lab-feedback' + (st.ok ? " success" : "") + '">' + formatRichInline(st.msg) + "</div>" +
        "</div>";

      bindDataSet(containerEl, "data-gw", function (v) { st.gwLoc = v; st.ok = false; draw(); });
      bindDataSet(containerEl, "data-px", function (v) { st.proxyOn = v === "1"; st.ok = false; draw(); });
      bindDataSet(containerEl, "data-gr", function (v) { st.guestRole = v; st.ok = false; draw(); });
      bindDataSet(containerEl, "data-pe", function () { st.portEnable = !st.portEnable; st.ok = false; draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        if (st.gwLoc !== "super") {
          st.msg = "❌ **大白话诊断：**交换机直接报错了！`Sub-VLAN` 禁止创建 `VLANIF` 接口，必须把唯一网关建在 `Super-VLAN 100` 上。";
          st.ok = false;
        } else if (!st.proxyOn) {
          st.msg = "❌ **大白话诊断：**部门 A 和部门 B 虽然都在 `10.1.0.0/24`，但默认二层隔离互相 ping 不通！请在 `Vlanif 100` 下开启 `inter-sub-vlan-proxy`。";
          st.ok = false;
        } else if (st.guestRole !== "separate") {
          st.msg = "❌ **大白话诊断：**酒店客房放进 `Group` 组后，隔壁房间的客人还能互相私聊偷窥！请改为 `Separate` 隔离型从 VLAN。";
          st.ok = false;
        } else if (!st.portEnable) {
          st.msg = "❌ **大白话诊断：**你在 VLAN 里选好了 `Separate`，但忘了在物理接口敲 `port mux-vlan enable`，隔离策略根本没生效！";
          st.ok = false;
        } else {
          st.msg = "🎉 **全部通关！**Super-VLAN 省下了大量固定 IP、Proxy ARP 成功代转跨组流量，酒店访客也被 `Separate + port mux-vlan enable` 严格隔开！";
          st.ok = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A4-2 图解：viz-adv-4-2-qinq（5 步）
   * ======================================================================== */
  regViz("viz-adv-4-2-qinq", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 客户VLAN撞号", explain: "<strong>痛点来了：</strong>甲公司和乙公司内部都用 <code>VLAN 10</code>，直接进同一张运营商城域网会彻底串台撞号！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 入口套外层签", explain: "<strong>基本 QinQ（Push）：</strong>甲公司帧进 <code>dot1q-tunnel</code> 口后，保留内层 <code>C-VLAN 10</code>，外面再套运营商大麻袋 <code>S-VLAN 200</code>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 双签 1526B MTU", explain: "<strong>帧头多 8 字节：</strong><code>1518 + 4(C-VLAN) + 4(S-VLAN) = 1526 字节</code>！沿途链路 MTU 必须 ≥1526B 才不丢大包！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 骨干透明转发", explain: "<strong>只看外层 S-VLAN：</strong>运营商骨干只认外层 <code>S-VLAN 200 / 300</code>，完全不用创建任何客户的 C-VLAN！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 出口撕袋还原", explain: "<strong>丝滑抵达（Pop）：</strong>到了分公司门口撕掉外层 <code>S-VLAN 200</code>，里面原汁原味的 <code>C-VLAN 10</code> 原封不动交给分公司！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="256" rx="14" fill="#0f172a"/>';
      var body = '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">QinQ 双层标签透传：' + escapeHtml(steps[cur].shortLabel) + "</text>";
      if (cur === 2) {
        body +=
          '<rect x="44" y="84" width="672" height="114" rx="14" fill="#0b1222" stroke="#f59e0b" stroke-width="2.4"/>' +
          '<text x="380" y="108" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">以太网双层标签帧（总上限 1526 字节）</text>' +
          '<rect x="66" y="124" width="118" height="54" rx="8" fill="#1e293b" stroke="#64748b"/><text x="125" y="155" text-anchor="middle" fill="#e2e8f0" font-size="10.8" font-weight="700">DMAC/SMAC (12B)</text>' +
          '<rect x="192" y="124" width="144" height="54" rx="8" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="264" y="148" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">外层 S-VLAN 200 (4B)</text><text x="264" y="166" text-anchor="middle" fill="#fcd34d" font-size="9.5">TPID: 0x8100/88a8</text>' +
          '<rect x="344" y="124" width="144" height="54" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2"/><text x="416" y="148" text-anchor="middle" fill="#e0f2fe" font-size="10.5" font-weight="700">内层 C-VLAN 10 (4B)</text><text x="416" y="166" text-anchor="middle" fill="#93c5fd" font-size="9.5">客户原部门标签</text>' +
          '<rect x="496" y="124" width="198" height="54" rx="8" fill="#064e3b" stroke="#10b981"/><text x="595" y="155" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">Data (1500B) + Type/FCS</text>' +
          '<text x="380" y="226" text-anchor="middle" fill="#fca5a5" font-size="10.5">⚠️ 1518 + 4 + 4 = 1526B · 沿途设备 MTU 不足会丢大包！</text>';
      } else {
        var tagged = cur >= 1 && cur <= 3;
        body +=
          '<rect x="34" y="88" width="146" height="90" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="107" y="124" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🏢 甲公司总部</text>' +
          '<text x="107" y="150" text-anchor="middle" fill="#93c5fd" font-size="10.5">C-VLAN 10 / 20</text>' +
          '<rect x="260" y="72" width="240" height="122" rx="12" fill="#0b1222" stroke="' + (cur === 0 ? "#f43f5e" : "#f59e0b") + '" stroke-width="2.2"/>' +
          '<text x="380" y="104" text-anchor="middle" fill="' + (cur === 0 ? "#fda4af" : "#fde68a") + '" font-size="12" font-weight="700">' + (cur === 0 ? "🚨 运营商城域网（撞号!）" : "🎒 运营商城域网（隔离透传）") + "</text>" +
          '<text x="380" y="136" text-anchor="middle" fill="#fff" font-size="11">' + (tagged ? "[S-VLAN 200] + [C-VLAN 10]" : cur === 4 ? "出口 Pop 撕掉 S-VLAN 200" : "甲 VLAN 10 vs 乙 VLAN 10") + "</text>" +
          '<text x="380" y="166" text-anchor="middle" fill="#6ee7b7" font-size="10">' + (cur === 3 ? "骨干无需创建任何 C-VLAN!" : cur === 4 ? "还原内层 C-VLAN 10 ✅" : "") + "</text>" +
          '<rect x="580" y="88" width="146" height="90" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/>' +
          '<text x="653" y="124" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">🏬 甲公司分部</text>' +
          '<text x="653" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10.5">' + (cur === 4 ? "收到原样 C-VLAN 10 ✅" : "等待透传抵达") + "</text>" +
          '<line x1="180" y1="133" x2="260" y2="133" stroke="#38bdf8" stroke-width="3"/>' +
          '<line x1="500" y1="133" x2="580" y2="133" stroke="#10b981" stroke-width="3"/>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 256">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A4-2 实验：lab-adv-4-2-qinq
   * ======================================================================== */
  regLab("lab-adv-4-2-qinq", function (containerEl, onAllMissionsDone) {
    var st = { mode: "access", mtu: 1522, stackVoice: false, msg: "请调整 3 项运营商入口参数，然后点击「测试跨城透传」！", ok: false };
    function missions() {
      return [
        { text: "将客户侧入口配置为 `dot1q-tunnel` 模式（统一封装外层 S-VLAN 200）", done: st.mode === "dot1q-tunnel" },
        { text: "将运营商骨干链路 MTU 调大至 `≥1526` 字节防止大包被丢弃", done: st.mtu >= 1526 },
        { text: "启用灵活 QinQ 将语音内层 `C-VLAN 30` 单独映射进高优先 `S-VLAN 300`", done: st.stackVoice }
      ];
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' +
        renderMissionListHtml(missions()) +
        '<div class="lab-controls">' +
        '  <div class="lab-row"><strong>1. 客户侧端口模式：</strong>' +
        '    <button type="button" class="btn-lab' + (st.mode === "access" ? " active" : "") + '" data-m="access">Access 口</button>' +
        '    <button type="button" class="btn-lab' + (st.mode === "dot1q-tunnel" ? " active" : "") + '" data-m="dot1q-tunnel">dot1q-tunnel (S-VLAN 200)</button>' +
        "  </div>" +
        '  <div class="lab-row"><strong>2. 城域网骨干 MTU：</strong>' +
        '    <button type="button" class="btn-lab' + (st.mtu === 1522 ? " active" : "") + '" data-mtu="1522">1522 字节</button>' +
        '    <button type="button" class="btn-lab' + (st.mtu === 1526 ? " active" : "") + '" data-mtu="1526">1526 字节</button>' +
        '    <button type="button" class="btn-lab' + (st.mtu === 1600 ? " active" : "") + '" data-mtu="1600">1600 字节</button>' +
        "  </div>" +
        '  <div class="lab-row"><strong>3. 灵活 QinQ 语音分流：</strong>' +
        '    <button type="button" class="btn-lab' + (!st.stackVoice ? " active" : "") + '" data-sv="0">关闭</button>' +
        '    <button type="button" class="btn-lab' + (st.stackVoice ? " active" : "") + '" data-sv="1">C-VLAN 30 → S-VLAN 300</button>' +
        "  </div>" +
        '  <div class="lab-row"><button type="button" class="btn-primary" data-act="verify">🚀 测试跨城透传</button></div>' +
        "</div>" +
        '<div class="lab-feedback' + (st.ok ? " success" : "") + '">' + formatRichInline(st.msg) + "</div>" +
        "</div>";

      bindDataSet(containerEl, "data-m", function (v) { st.mode = v; st.ok = false; draw(); });
      bindDataSet(containerEl, "data-mtu", function (v) { st.mtu = parseInt(v, 10); st.ok = false; draw(); });
      bindDataSet(containerEl, "data-sv", function (v) { st.stackVoice = v === "1"; st.ok = false; draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        if (st.mode !== "dot1q-tunnel") {
          st.msg = "❌ **大白话诊断：**`Access` 口只接收不带标签的帧！客户发来的 `C-VLAN 10/20` 帧进门就被直接扔掉了，请改配 `dot1q-tunnel`。";
          st.ok = false;
        } else if (st.mtu < 1526) {
          st.msg = "❌ **大白话诊断：**小包能通但大文件全卡死！双层标签帧上限是 `1518 + 4 + 4 = 1526` 字节，请把 MTU 调到 ≥1526B！";
          st.ok = false;
        } else if (!st.stackVoice) {
          st.msg = "❌ **大白话诊断：**办公数据通了，但语音 `C-VLAN 30` 还没按业务分流进高优先 `S-VLAN 300`，请开启灵活 QinQ 映射！";
          st.ok = false;
        } else {
          st.msg = "🎉 **全部通关！**普通数据套 `S-VLAN 200`、语音套 `S-VLAN 300` 透明穿越运营商城域网，满载大包也畅通无阻！";
          st.ok = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A4-3 图解：viz-adv-4-3-snooping-dai-ipsg（5 步）
   * ======================================================================== */
  regViz("viz-adv-4-3-snooping-dai-ipsg", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 私接小路由", explain: "<strong>全楼断网事故：</strong>员工在工位私插家用无线路由，向全楼乱发假 DHCP Offer（网关 <code>192.168.1.1</code>），同事全部断网！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 信任口拦截", explain: "<strong>DHCP Snooping：</strong>仅合法 DHCP 上行口设为 <code>Trusted</code>，工位口全为 <code>Untrusted</code>，假 Offer 当场秒丢！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 自动建花名册", explain: "<strong>权威绑定表：</strong>交换机记录合法用户的 <code>IP + MAC + 端口 + VLAN</code>（静态 IP 服务器记得补 <code>user-bind static</code>）！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. DAI 防欺骗", explain: "<strong>动态 ARP 检测：</strong>坏人发假 ARP 冒充网关，DAI 一查绑定表对不上 → 直接丢弃斩断中间人劫持！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. IPSG 锁 IP", explain: "<strong>IP 源防卫：</strong>员工私改固定 IP 盗用主管地址，IPSG 逐包核验绑定表 → 当场丢包彻底死锁！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="256" rx="14" fill="#0f172a"/>';
      var body =
        '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">接入层安全铁三角：' + escapeHtml(steps[cur].shortLabel) + "</text>" +
        '<rect x="30" y="88" width="166" height="90" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2"/>' +
        '<text x="113" y="122" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">✅ 合法 DHCP</text>' +
        '<text x="113" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10.2">' + (cur >= 1 ? "G0/0/24 · Trusted" : "10.1.0.1") + "</text>" +
        '<rect x="274" y="68" width="212" height="130" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4"/>' +
        '<text x="380" y="98" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🛡️ 接入交换机</text>' +
        '<text x="380" y="126" text-anchor="middle" fill="#93c5fd" font-size="10.3">' + (cur >= 2 ? "绑定表: IP+MAC+口+VLAN" : "未开启 Snooping") + "</text>" +
        '<text x="380" y="150" text-anchor="middle" fill="#fde68a" font-size="10.3">' + (cur >= 3 ? "✅ DAI 查表防 ARP 欺骗" : "DAI 未启用") + "</text>" +
        '<text x="380" y="174" text-anchor="middle" fill="#6ee7b7" font-size="10.3">' + (cur >= 4 ? "✅ IPSG 逐包锁死源 IP" : "IPSG 未启用") + "</text>" +
        '<rect x="564" y="88" width="166" height="90" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2"/>' +
        '<text x="647" y="122" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">' + (cur === 3 ? "🥷 ARP 欺骗者" : cur === 4 ? "🦹 私改 IP 者" : "🚨 私接小路由") + "</text>" +
        '<text x="647" y="150" text-anchor="middle" fill="#fda4af" font-size="10.2">' + (cur === 0 ? "假网关 192.168.1.1 得逞!" : "G0/0/1 · 已拦下 ✕") + "</text>" +
        '<line x1="196" y1="133" x2="274" y2="133" stroke="#10b981" stroke-width="3.6"/>' +
        '<line x1="486" y1="133" x2="564" y2="133" stroke="#f43f5e" stroke-width="3.6"' + (cur >= 1 ? ' stroke-dasharray="6,4"' : "") + "/>" +
        (cur >= 1 ? '<circle cx="525" cy="133" r="14" fill="#e11d48"/><text x="525" y="138" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">✕</text>' : "");
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 256">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A4-3 实验：lab-adv-4-3-snooping-dai-ipsg
   * ======================================================================== */
  regLab("lab-adv-4-3-snooping-dai-ipsg", function (containerEl, onAllMissionsDone) {
    var st = { upTrust: false, userTrust: false, dai: false, ipsg: false, staticBind: false, msg: "请配置接入层安全铁三角，并点击「模拟攻防验收」！", ok: false };
    function missions() {
      return [
        { text: "仅把合法 DHCP 上行口 `GE0/0/24` 设为 Trusted，工位口 `GE0/0/1` 保持 Untrusted", done: st.upTrust && !st.userTrust },
        { text: "开启 `DAI`（`arp anti-attack check user-bind enable`）拦截 ARP 欺骗", done: st.dai },
        { text: "开启 `IPSG` 并为固定 IP 打印机补配 `user-bind static` 防误杀", done: st.ipsg && st.staticBind }
      ];
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' +
        renderMissionListHtml(missions()) +
        '<div class="lab-controls">' +
        '  <div class="lab-row"><strong>1. DHCP Snooping 信任口：</strong>' +
        '    <button type="button" class="btn-lab' + (st.upTrust ? " active" : "") + '" data-t="up">G0/0/24(上行): ' + (st.upTrust ? "Trusted" : "Untrusted") + "</button>" +
        '    <button type="button" class="btn-lab' + (st.userTrust ? " active" : "") + '" data-t="user">G0/0/1(工位): ' + (st.userTrust ? "Trusted" : "Untrusted") + "</button>" +
        "  </div>" +
        '  <div class="lab-row"><strong>2. 联动防伪造：</strong>' +
        '    <button type="button" class="btn-lab' + (st.dai ? " active" : "") + '" data-t="dai">DAI: ' + (st.dai ? "开启" : "关闭") + "</button>" +
        '    <button type="button" class="btn-lab' + (st.ipsg ? " active" : "") + '" data-t="ipsg">IPSG: ' + (st.ipsg ? "开启" : "关闭") + "</button>" +
        '    <button type="button" class="btn-lab' + (st.staticBind ? " active" : "") + '" data-t="static">打印机静态绑定: ' + (st.staticBind ? "已登记" : "缺失") + "</button>" +
        "  </div>" +
        '  <div class="lab-row"><button type="button" class="btn-primary" data-act="verify">🚀 模拟攻防验收</button></div>' +
        "</div>" +
        '<div class="lab-feedback' + (st.ok ? " success" : "") + '">' + formatRichInline(st.msg) + "</div>" +
        "</div>";

      bindDataSet(containerEl, "data-t", function (v) {
        if (v === "up") st.upTrust = !st.upTrust;
        if (v === "user") st.userTrust = !st.userTrust;
        if (v === "dai") st.dai = !st.dai;
        if (v === "ipsg") st.ipsg = !st.ipsg;
        if (v === "static") st.staticBind = !st.staticBind;
        st.ok = false;
        draw();
      });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        if (!st.upTrust) {
          st.msg = "❌ **大白话诊断：**上行口 `GE0/0/24` 还是 Untrusted，连合法 DHCP 服务器的响应都被丢掉了，全楼同事领不到 IP！";
          st.ok = false;
        } else if (st.userTrust) {
          st.msg = "❌ **大白话诊断：**你把工位口 `GE0/0/1` 也设成 Trusted 了，私接家用小路由的假 Offer 照样大摇大摆放行进来！";
          st.ok = false;
        } else if (!st.dai) {
          st.msg = "❌ **大白话诊断：**私接小路由拦住了，但还没开 `DAI`，黑客发假 ARP 依然能劫持主管流量！";
          st.ok = false;
        } else if (!st.ipsg) {
          st.msg = "❌ **大白话诊断：**员工手动把 IP 改成主管地址试图蹭权限，请开启 `IPSG` 逐包核验！";
          st.ok = false;
        } else if (!st.staticBind) {
          st.msg = "❌ **大白话诊断：**安全铁三角全开了，但固定 IP 打印机不在 DHCP 动态绑定表里，被误杀断网了！请补配 `user-bind static`。";
          st.ok = false;
        } else {
          st.msg = "🎉 **全部通关！**假 DHCP 秒丢、ARP 欺骗被截、私改静态 IP 被封杀，固定 IP 打印机也稳稳在线！";
          st.ok = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * A4-4 图解：viz-adv-4-4-l2-hardening（5 步）
   * ======================================================================== */
  regViz("viz-adv-4-4-l2-hardening", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 端口隔离", explain: "<strong>同 VLAN 轻量隔离：</strong>默认 <code>L2</code> 模式隔开二层直连（三层经网关仍可通）；<code>ALL</code> 模式二三层全隔离！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 静态/黑洞MAC", explain: "<strong>MAC 表守门：</strong><code>static</code> 把核心服务器钉死在指定口防抢线；<code>blackhole</code> 命中恶意 MAC 静默丢弃！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 端口安全", explain: "<strong>防多插小交换机：</strong><code>max-mac-num 1</code> 限制单口 1 台电脑，超限动作推荐 <code>restrict</code>（丢包+告警不闭口）！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. MAC 漂移", explain: "<strong>抓二层隐蔽环路：</strong>同一 MAC 在 <code>GE0/0/5</code> 和 <code>GE0/0/12</code> 疯狂闪现 → 立刻告警锁定环路端口！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. MACsec+风暴", explain: "<strong>物理与流量装甲：</strong><code>MACsec</code> 二层帧硬件加密防光纤窃听；<code>Storm Control</code> 给广播风暴装限流阀！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="256" rx="14" fill="#0f172a"/>';
      var body = '<text x="380" y="28" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">二层交换全方位装甲：' + escapeHtml(steps[cur].shortLabel) + "</text>";
      if (cur === 0) {
        body +=
          '<rect x="110" y="84" width="210" height="106" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="215" y="128" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">GE0/0/1 · 隔离组 1</text><text x="215" y="156" text-anchor="middle" fill="#93c5fd" font-size="10.5">VLAN 10</text>' +
          '<rect x="440" y="84" width="210" height="106" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="545" y="128" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">GE0/0/2 · 隔离组 1</text><text x="545" y="156" text-anchor="middle" fill="#93c5fd" font-size="10.5">VLAN 10</text>' +
          '<line x1="320" y1="137" x2="440" y2="137" stroke="#f43f5e" stroke-width="3.6" stroke-dasharray="6,4"/>' +
          '<circle cx="380" cy="137" r="14" fill="#e11d48"/><text x="380" y="142" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">✕</text>' +
          '<text x="380" y="224" text-anchor="middle" fill="#fde68a" font-size="10.8">默认 L2 仅隔二层（三层经网关可通）· 改 ALL 则二三层全隔离</text>';
      } else if (cur === 1) {
        body +=
          '<rect x="86" y="74" width="270" height="128" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="221" y="114" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">📌 静态 MAC</text><text x="221" y="146" text-anchor="middle" fill="#6ee7b7" font-size="10.5">核心服务器钉死 GE0/0/10</text><text x="221" y="172" text-anchor="middle" fill="#e2e8f0" font-size="10">防止被伪造抢线</text>' +
          '<rect x="404" y="74" width="270" height="128" rx="12" fill="#4c0519" stroke="#f43f5e" stroke-width="2"/><text x="539" y="114" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🕳️ 黑洞 MAC</text><text x="539" y="146" text-anchor="middle" fill="#fda4af" font-size="10.5">5489-98ff-0001</text><text x="539" y="172" text-anchor="middle" fill="#e2e8f0" font-size="10">源/目的命中直接静默丢弃</text>';
      } else if (cur === 2) {
        body +=
          '<rect x="260" y="76" width="240" height="114" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.2"/><text x="380" y="114" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">工位 GE0/0/2</text><text x="380" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10.8">max-mac-num = 1</text><text x="380" y="168" text-anchor="middle" fill="#fde68a" font-size="10.2">action: restrict (丢包+告警)</text>' +
          '<text x="380" y="220" text-anchor="middle" fill="#94a3b8" font-size="10.8">原合法电脑继续上网 ✅ · 第二台违规 MAC 直接拦截并告警 🚨</text>';
      } else if (cur === 3) {
        body +=
          '<rect x="92" y="92" width="166" height="82" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="175" y="128" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">GE0/0/5</text><text x="175" y="152" text-anchor="middle" fill="#e2e8f0" font-size="10">10:00:01 出现</text>' +
          '<rect x="502" y="92" width="166" height="82" rx="10" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/><text x="585" y="128" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">GE0/0/12</text><text x="585" y="152" text-anchor="middle" fill="#e2e8f0" font-size="10">10:00:02 闪现!</text>' +
          '<path d="M258 118 Q380 56 502 118" fill="none" stroke="#f43f5e" stroke-width="3" stroke-dasharray="6,4"/>' +
          '<text x="380" y="216" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="700">🚨 MAC Flapping 告警！90% 是下游插错线成了二层环路！</text>';
      } else {
        body +=
          '<rect x="64" y="74" width="300" height="128" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2"/><text x="214" y="112" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🔐 MACsec (802.1AE)</text><text x="214" y="144" text-anchor="middle" fill="#e0f2fe" font-size="10.5">二层帧逐跳硬件加密</text><text x="214" y="170" text-anchor="middle" fill="#93c5fd" font-size="10">防物理光纤分光窃听</text>' +
          '<rect x="396" y="74" width="300" height="128" rx="12" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="546" y="112" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🌊 风暴抑制 (Storm Control)</text><text x="546" y="144" text-anchor="middle" fill="#fde68a" font-size="10.5">广播阈值 2000~5000 kbps</text><text x="546" y="170" text-anchor="middle" fill="#fcd34d" font-size="10">超限 block 保护整栋楼</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 256">' + bg + body + "</svg>", function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * A4-4 实验：lab-adv-4-4-l2-hardening
   * ======================================================================== */
  regLab("lab-adv-4-4-l2-hardening", function (containerEl, onAllMissionsDone) {
    var st = { iso: false, maxMac: 4, action: "protect", flap: false, storm: false, macsec: false, msg: "请逐项完成 4 项二层加固，然后点击「最终安全体检」！", ok: false };
    function missions() {
      return [
        { text: "为同 VLAN 客房接口开启 `port-isolate enable group 1`", done: st.iso },
        { text: "工位端口安全设为 `max-mac-num 1` 且推荐动作 `restrict`", done: st.maxMac === 1 && st.action === "restrict" },
        { text: "开启 `MAC 地址漂移检测` 及时抓出二层环路", done: st.flap },
        { text: "接入异常口启用 `storm-control`，核心光纤启用 `MACsec`", done: st.storm && st.macsec }
      ];
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' +
        renderMissionListHtml(missions()) +
        '<div class="lab-controls">' +
        '  <div class="lab-row"><strong>1. 端口隔离：</strong>' +
        '    <button type="button" class="btn-lab' + (st.iso ? " active" : "") + '" data-t="iso">' + (st.iso ? "✅ 已加入隔离组 1" : "点击开启端口隔离") + "</button>" +
        '    <strong style="margin-left:10px;">MAC 漂移：</strong>' +
        '    <button type="button" class="btn-lab' + (st.flap ? " active" : "") + '" data-t="flap">' + (st.flap ? "✅ 已开启检测" : "点击开启检测") + "</button>" +
        "  </div>" +
        '  <div class="lab-row"><strong>2. 端口安全：</strong>' +
        '    <button type="button" class="btn-lab' + (st.maxMac === 4 ? " active" : "") + '" data-mm="4">max=4</button>' +
        '    <button type="button" class="btn-lab' + (st.maxMac === 1 ? " active" : "") + '" data-mm="1">max=1</button>' +
        '    <button type="button" class="btn-lab' + (st.action === "protect" ? " active" : "") + '" data-ac="protect">protect</button>' +
        '    <button type="button" class="btn-lab' + (st.action === "restrict" ? " active" : "") + '" data-ac="restrict">restrict</button>' +
        '    <button type="button" class="btn-lab' + (st.action === "shutdown" ? " active" : "") + '" data-ac="shutdown">shutdown</button>' +
        "  </div>" +
        '  <div class="lab-row"><strong>3. 风暴与光口：</strong>' +
        '    <button type="button" class="btn-lab' + (st.storm ? " active" : "") + '" data-t="storm">风暴抑制: ' + (st.storm ? "已开启" : "关闭") + "</button>" +
        '    <button type="button" class="btn-lab' + (st.macsec ? " active" : "") + '" data-t="macsec">MACsec: ' + (st.macsec ? "已开启" : "关闭") + "</button>" +
        "  </div>" +
        '  <div class="lab-row"><button type="button" class="btn-primary" data-act="verify">🚀 最终安全体检</button></div>' +
        "</div>" +
        '<div class="lab-feedback' + (st.ok ? " success" : "") + '">' + formatRichInline(st.msg) + "</div>" +
        "</div>";

      bindDataSet(containerEl, "data-t", function (v) { st[v] = !st[v]; st.ok = false; draw(); });
      bindDataSet(containerEl, "data-mm", function (v) { st.maxMac = parseInt(v, 10); st.ok = false; draw(); });
      bindDataSet(containerEl, "data-ac", function (v) { st.action = v; st.ok = false; draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        if (!st.iso) {
          st.msg = "❌ **大白话诊断：**同 VLAN 客房端口还没开启端口隔离，隔壁客人依然可以直接二层互连！";
          st.ok = false;
        } else if (st.maxMac !== 1) {
          st.msg = "❌ **大白话诊断：**`max-mac-num` 还是 4，员工偷偷多插一个小交换机能连好几台设备，请改为 `1`！";
          st.ok = false;
        } else if (st.action !== "restrict") {
          st.msg = "❌ **大白话诊断：**`" + st.action + "` 不是现网最推荐动作：`protect` 丢包无告警难排查，`shutdown` 会误把原电脑一起断网，请选 `restrict`！";
          st.ok = false;
        } else if (!st.flap) {
          st.msg = "❌ **大白话诊断：**还没开启 `MAC 地址漂移检测`，下游如果插错线成环路运维没法第一时间发现！";
          st.ok = false;
        } else if (!st.storm || !st.macsec) {
          st.msg = "❌ **大白话诊断：**最后一步请同时开启 `storm-control`（防广播风暴）与 `MACsec`（防光纤分光窃听）！";
          st.ok = false;
        } else {
          st.msg = "🎉 **全部通关！**端口隔离、端口安全 restrict、MAC 漂移检测、风暴抑制与 MACsec 全部就位，接入层已武装到牙齿！";
          st.ok = true;
          if (typeof onAllMissionsDone === "function") onAllMissionsDone();
        }
        draw();
      });
    }
    draw();
  });
})();
