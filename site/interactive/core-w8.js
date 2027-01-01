/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 7/8 章（WP-08）互动组件
 * 注册组件：
 *   - viz-core-7-1-multicast-rpf  / lab-core-7-1-multicast-rpf
 *   - viz-core-7-2-igmp-snooping  / lab-core-7-2-igmp-snooping
 *   - viz-core-7-3-pim-dm-sm      / lab-core-7-3-pim-dm-sm
 *   - viz-core-8-1-ipv6-types     / lab-core-8-1-ipv6-types
 *   - viz-core-8-2-icmpv6-ndp     / lab-core-8-2-icmpv6-ndp
 *   - viz-core-8-3-slaac-dhcpv6   / lab-core-8-3-slaac-dhcpv6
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
   * C7-1 图解：viz-core-7-1-multicast-rpf（5 步）
   * ======================================================================== */
  regViz("viz-core-7-1-multicast-rpf", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 单播炸线", explain: "<strong>1000 人同时看 10Mbps 直播：</strong>单播模式下服务器必须单独复制 1000 份，主干瞬间飙到 <strong>10 Gbps</strong> 直接瘫痪！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 广播扰民", explain: "<strong>广播发 1 份但不过路由器：</strong>就算只在同楼层 broadcast，没点播的人也被迫吃下垃圾视频流！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 组播省 99.9%", explain: "<strong>D 类频道号 <code>239.1.1.1</code>：</strong>服务器只发 <strong>1 份 10Mbps</strong>，沿途路由器到分叉路口按需复制，主干轻松如常！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 32:1 组播 MAC", explain: "<strong>二层映射秘密：</strong>固定前 25 位 <code>01-00-5E-0</code> + IP 后 23 位，丢了 5 个可变位，因此 <strong>32 个组播 IP 共用 1 个 MAC</strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. RPF 防环安检", explain: "<strong>防环铁闸：</strong>拿源 IP <code>10.1.1.1</code> 查单播路由表最优出接口是 <code>G0/0/1</code>。从 <code>G0/0/1</code> 进来放行；绕路进 <code>G0/0/2</code> 当场丢弃！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur === 0) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#fecaca" font-size="14" font-weight="700">❌ 单播推流：1000 × 10Mbps = 10 Gbps</text>' +
          '<rect x="60" y="96" width="150" height="72" rx="10" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/><text x="135" y="128" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">直播服务器</text><text x="135" y="149" text-anchor="middle" fill="#fecaca" font-size="11">CPU/网卡 100%</text>' +
          '<line x1="210" y1="112" x2="510" y2="70" stroke="#ef4444" stroke-width="3"/><line x1="210" y1="126" x2="510" y2="112" stroke="#ef4444" stroke-width="3"/>' +
          '<line x1="210" y1="140" x2="510" y2="152" stroke="#ef4444" stroke-width="3"/><line x1="210" y1="154" x2="510" y2="194" stroke="#ef4444" stroke-width="3"/>' +
          '<text x="360" y="138" text-anchor="middle" fill="#fca5a5" font-size="13" font-weight="800">× 1000 份重复流!</text>' +
          '<rect x="510" y="54" width="180" height="156" rx="10" fill="#1e293b" stroke="#64748b"/><text x="600" y="125" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">1000 名观众</text><text x="600" y="149" text-anchor="middle" fill="#fca5a5" font-size="11">画面卡成 PPT</text>';
      } else if (cur === 1) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">⚠️ 广播推流：全员被迫收流 + 无法跨路由器</text>' +
          '<rect x="70" y="96" width="150" height="72" rx="10" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="145" y="128" text-anchor="middle" fill="#fef3c7" font-size="13" font-weight="700">广播源</text><text x="145" y="149" text-anchor="middle" fill="#fde68a" font-size="11">255.255.255.255</text>' +
          '<line x1="220" y1="132" x2="360" y2="132" stroke="#f59e0b" stroke-width="4"/>' +
          '<rect x="360" y="62" width="140" height="140" rx="10" fill="#1e293b" stroke="#f59e0b"/><text x="430" y="126" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">全网泛洪</text><text x="430" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10">路由器直接拦住</text>' +
          '<rect x="550" y="62" width="150" height="58" rx="9" fill="#064e3b" stroke="#10b981"/><text x="625" y="96" text-anchor="middle" fill="#a7f3d0" font-size="11.5">想看的 PC ✅</text>' +
          '<rect x="550" y="144" width="150" height="58" rx="9" fill="#7f1d1d" stroke="#ef4444"/><text x="625" y="178" text-anchor="middle" fill="#fecaca" font-size="11.5">不想看的 PC 😩</text>';
      } else if (cur === 2) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">✅ 组播推流：主干仅 1 份 10Mbps（省 99.9% 带宽）</text>' +
          '<rect x="56" y="94" width="146" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="129" y="124" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">直播源 S</text><text x="129" y="146" text-anchor="middle" fill="#6ee7b7" font-size="11">→ 239.1.1.1</text>' +
          '<line x1="202" y1="130" x2="318" y2="130" stroke="#10b981" stroke-width="5"/><text x="260" y="116" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">仅 1 份流</text>' +
          '<rect x="318" y="88" width="140" height="84" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="388" y="125" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">核心路由器</text><text x="388" y="147" text-anchor="middle" fill="#7dd3fc" font-size="10.5">路口按需分叉</text>' +
          '<line x1="458" y1="112" x2="554" y2="78" stroke="#10b981" stroke-width="3.5"/><line x1="458" y1="148" x2="554" y2="182" stroke="#475569" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<rect x="554" y="50" width="160" height="58" rx="9" fill="#064e3b" stroke="#10b981"/><text x="634" y="84" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">已报名观众 ✅ 收流</text>' +
          '<rect x="554" y="152" width="160" height="58" rx="9" fill="#1e293b" stroke="#475569"/><text x="634" y="186" text-anchor="middle" fill="#94a3b8" font-size="11.5">未报名员工 0 干扰</text>';
      } else if (cur === 3) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">IPv4 组播 IP → 组播 MAC（32 : 1 重叠映射）</text>' +
          '<rect x="64" y="64" width="130" height="44" rx="8" fill="#334155"/><text x="129" y="91" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">1110 (4位固定)</text>' +
          '<rect x="202" y="64" width="150" height="44" rx="8" fill="#7f1d1d" stroke="#ef4444"/><text x="277" y="91" text-anchor="middle" fill="#fecaca" font-size="12" font-weight="700">5 位被丢弃! (2⁵=32)</text>' +
          '<rect x="360" y="64" width="336" height="44" rx="8" fill="#064e3b" stroke="#10b981"/><text x="528" y="91" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="700">IP 最后 23 位 → 原样抄进 MAC</text>' +
          '<text x="380" y="138" text-anchor="middle" fill="#94a3b8" font-size="13">↓ 映射到二层以太网组播 MAC ↓</text>' +
          '<rect x="110" y="156" width="246" height="48" rx="9" fill="#1e3a8a" stroke="#38bdf8"/><text x="233" y="185" text-anchor="middle" fill="#bae6fd" font-size="13" font-weight="700">01-00-5E-0 (25位固定)</text>' +
          '<rect x="364" y="156" width="286" height="48" rx="9" fill="#064e3b" stroke="#10b981"/><text x="507" y="185" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">抄来的最后 23 位</text>' +
          '<text x="380" y="230" text-anchor="middle" fill="#fde68a" font-size="11.5">例：224.1.1.1 与 225.1.1.1 → 同一个 01-00-5E-01-01-01！</text>';
      } else {
        body =
          '<text x="380" y="30" text-anchor="middle" fill="#e0f2fe" font-size="13.5" font-weight="700">RPF 安检规则：R3 单播表去源 10.1.1.1 最优出接口 = G0/0/1</text>' +
          '<rect x="52" y="88" width="136" height="72" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="120" y="120" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">直播源 S</text><text x="120" y="142" text-anchor="middle" fill="#6ee7b7" font-size="11">10.1.1.1</text>' +
          '<line x1="188" y1="112" x2="306" y2="112" stroke="#10b981" stroke-width="4.5"/><text x="247" y="100" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">进 G0/0/1 ✅ 放行</text>' +
          '<path d="M120 160 L120 212 L380 212 L380 172" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="7 5"/>' +
          '<text x="248" y="203" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="700">绕路进 G0/0/2 🛑 丢弃防环!</text>' +
          '<rect x="306" y="76" width="150" height="96" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="381" y="114" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🛡️ R3</text><text x="381" y="138" text-anchor="middle" fill="#7dd3fc" font-size="10.5">RPF 口 = G0/0/1</text>' +
          '<line x1="456" y1="124" x2="578" y2="124" stroke="#10b981" stroke-width="4"/>' +
          '<rect x="578" y="88" width="136" height="72" rx="10" fill="#064e3b" stroke="#10b981"/><text x="646" y="128" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="700">下游观众 ✅</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C7-1 实验：lab-core-7-1-multicast-rpf
   * ======================================================================== */
  regLab("lab-core-7-1-multicast-rpf", function (containerEl, onAllMissionsDone) {
    var st = {
      ipPick: "224.0.0.5",
      macMatch: "wrong",
      rpfPick: "g002",
      checked: false,
      tone: "",
      msg: "👋 请选对企业内网直播频道号、识别 32:1 同 MAC 的组播 IP，并帮 R3 完成一次 RPF 逆向安检（去往源最优口是 `G0/0/1`）！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "选择适合企业内网跨网段直播的私有 D 类地址段（`239.x.x.x`）。" },
        { done: false, text: "找出与 `224.1.1.1` 映射到同一个组播 MAC 的 IP（`225.1.1.1`）。" },
        { done: false, text: "选出 RPF 检查放行的进包接口（`G0/0/1`）并点击验证通关！" }
      ]
    };
    function sync() {
      st.missions[0].done = st.ipPick === "239.1.1.1";
      st.missions[1].done = st.macMatch === "225.1.1.1";
      st.missions[2].done = st.checked && st.ipPick === "239.1.1.1" && st.macMatch === "225.1.1.1" && st.rpfPick === "g001";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      var ok1 = st.ipPick === "239.1.1.1", ok2 = st.macMatch === "225.1.1.1", ok3 = st.rpfPick === "g001";
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 企业内网直播频道号</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.ipPick === "224.0.0.5" ? " active" : "") + '" data-ip="224.0.0.5">224.0.0.5</button>' +
        '    <button type="button" class="btn-dark' + (st.ipPick === "239.1.1.1" ? " active" : "") + '" data-ip="239.1.1.1">239.1.1.1</button>' +
        '    <button type="button" class="btn-dark' + (st.ipPick === "255.255.255.255" ? " active" : "") + '" data-ip="255.255.255.255">255.255.255.255</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 哪个 IP 与 224.1.1.1 共用 MAC 01-00-5E-01-01-01？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.macMatch === "225.1.1.1" ? " active" : "") + '" data-mac="225.1.1.1">225.1.1.1</button>' +
        '    <button type="button" class="btn-dark' + (st.macMatch === "224.1.1.2" ? " active" : "") + '" data-mac="224.1.1.2">224.1.1.2</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ R3 去源最优口为 G0/0/1，放行哪个口进来的包？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.rpfPick === "g001" ? " active" : "") + '" data-rpf="g001">G0/0/1</button>' +
        '    <button type="button" class="btn-dark' + (st.rpfPick === "g002" ? " active" : "") + '" data-rpf="g002">G0/0/2</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-primary" data-act="verify">验证配置与 RPF 安检</button>' +
        '    <button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R3] multicast routing-enable\n&lt;R3&gt; display multicast rpf-info 10.1.1.1\n# RPF 接口 = G0/0/1（必须与单播最优出接口一致）</code></pre>' : '') +
        '</div>';

      bindDataSet(containerEl, "data-ip", function (v) { st.ipPick = v; st.checked = false; st.msg = v === "239.1.1.1" ? "✅ 选对了！`239.x.x.x` 是企业私有管理组播段，安全且可跨网段路由。" : v === "224.0.0.5" ? "⚠️ `224.0.0.5` 是 OSPF 专用协议本地地址，路由器绝不跨网段转发！" : "⚠️ `255.255.255.255` 是广播地址，会打扰全楼所有人且不过路由器！"; st.tone = v === "239.1.1.1" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-mac", function (v) { st.macMatch = v; st.checked = false; st.msg = v === "225.1.1.1" ? "✅ 精准！`224` 和 `225` 只差被丢弃的高位比特，后 23 位完全一致！" : "❌ 末位是 `2` 不是 `1`，后 23 位不同，映射出来的 MAC 是 `01-00-5E-01-01-02`。"; st.tone = v === "225.1.1.1" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-rpf", function (v) { st.rpfPick = v; st.checked = false; st.msg = v === "g001" ? "✅ 放行 `G0/0/1`！进包接口 === 去往源最优出接口，无环安全！" : "🛑 警报！`G0/0/2` 不是去往源的最优口，从这里进来的包属于绕路环路包，必须丢弃！"; st.tone = v === "g001" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="verify"]', "click", function () {
        st.checked = true;
        if (ok1 && ok2 && ok3) {
          st.tone = "ok"; st.msg = "🎉 全部通关！组播频道、32:1 映射与 RPF 防环安检你已经吃透了！";
        } else {
          st.tone = "warn"; st.msg = "还没全对哦：" + (!ok1 ? "请把频道号改成 `239.1.1.1`；" : "") + (!ok2 ? "请选与 `224.1.1.1` 同 MAC 的 `225.1.1.1`；" : "") + (!ok3 ? "请把 RPF 放行口改成 `G0/0/1`。" : "");
        }
        sync(); draw();
      });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C7-2 图解：viz-core-7-2-igmp-snooping（5 步）
   * ======================================================================== */
  regViz("viz-core-7-2-igmp-snooping", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 没开 Snooping", explain: "<strong>二层泛洪灾难：</strong>PC-A 点播 4K 直播，没开 Snooping 的交换机看不懂组播，<strong>直接把视频甩给 PC-B/C/D 全楼陪跑！</strong>" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 偷听 Query", explain: "<strong>标记路由器口：</strong>网关 R1 发 IGMPv2 普遍查询（Query），交换机偷听到后记下 <strong><code>G0/0/24</code> 是路由器端口</strong>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Report 加群", explain: "<strong>精准建表：</strong>PC-A 发 <strong>IGMPv2 Report</strong> 喊“我要看 <code>239.1.1.1</code>！”，交换机把 <code>G0/0/1</code> 记成成员端口！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 精准派送", explain: "<strong>零垃圾流量：</strong>高清视频流进来后，交换机<strong>只往 <code>G0/0/1</code> 发送</strong>，PC-B 纹丝不动完全不卡顿！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. Leave 秒退群", explain: "<strong>特定组查询确认：</strong>PC-A 关直播发 <strong>Leave</strong>，R1 先发特定组查询问“还有别人看吗？”，2 秒无人回应立刻停流！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var flood = cur === 0;
      var leaving = cur === 4;
      var svg = bg +
        '<text x="380" y="30" text-anchor="middle" fill="' + (flood ? "#fca5a5" : "#a7f3d0") + '" font-size="13.5" font-weight="700">' +
        escapeHtml(steps[cur].shortLabel) + (flood ? "：视频流误泛洪全楼" : leaving ? "：IGMPv2 Leave → 特定组查询 → 停流" : "：IGMP Snooping 精准定向") + '</text>' +
        '<rect x="38" y="88" width="144" height="80" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="110" y="120" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🌐 网关 R1</text><text x="110" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10.5">' + (cur === 1 ? "发 Query 询问" : cur === 4 ? "发特定组查询" : "IGMPv2 查询器") + '</text>' +
        '<line x1="182" y1="128" x2="290" y2="128" stroke="#10b981" stroke-width="4.5"/><text x="236" y="114" text-anchor="middle" fill="#7dd3fc" font-size="10">G0/0/24 路由口</text>' +
        '<rect x="290" y="72" width="190" height="114" rx="12" fill="#1e293b" stroke="' + (flood ? "#ef4444" : "#38bdf8") + '" stroke-width="2.2"/><text x="385" y="102" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">🔀 SW1 交换机</text>' +
        '<rect x="308" y="116" width="154" height="54" rx="8" fill="#0f172a" stroke="' + (flood ? "#ef4444" : "#10b981") + '"/>' +
        '<text x="385" y="138" text-anchor="middle" fill="' + (flood ? "#fca5a5" : "#6ee7b7") + '" font-size="10.5" font-weight="700">' + (flood ? "Snooping 关闭 ❌" : cur === 1 ? "记下路由口 G0/0/24" : cur === 4 ? "准备删成员口 G0/0/1" : "239.1.1.1 → G0/0/1") + '</text>' +
        '<text x="385" y="158" text-anchor="middle" fill="#cbd5e1" font-size="9.5">' + (flood ? "看不懂组播，全口泛洪" : "偷听 IGMP 建精准表") + '</text>' +
        '<line x1="480" y1="106" x2="574" y2="76" stroke="' + (leaving ? "#f59e0b" : "#10b981") + '" stroke-width="4"/>' +
        '<line x1="480" y1="150" x2="574" y2="180" stroke="' + (flood ? "#ef4444" : "#475569") + '" stroke-width="' + (flood ? "4" : "2") + (flood ? "" : ' stroke-dasharray="5 4"') + '"/>' +
        '<rect x="574" y="42" width="150" height="68" rx="10" fill="' + (leaving ? "#78350f" : "#064e3b") + '" stroke="' + (leaving ? "#f59e0b" : "#10b981") + '"/><text x="649" y="72" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">💻 PC-A (G0/0/1)</text><text x="649" y="93" text-anchor="middle" fill="#fde68a" font-size="10">' + (cur === 2 ? "发 Report 加群" : leaving ? "发 Leave 退群!" : "看高清直播 ✅") + '</text>' +
        '<rect x="574" y="148" width="150" height="68" rx="10" fill="' + (flood ? "#7f1d1d" : "#1e293b") + '" stroke="' + (flood ? "#ef4444" : "#475569") + '"/><text x="649" y="178" text-anchor="middle" fill="' + (flood ? "#fecaca" : "#94a3b8") + '" font-size="12" font-weight="700">💻 PC-B (G0/0/2)</text><text x="649" y="199" text-anchor="middle" fill="' + (flood ? "#fca5a5" : "#64748b") + '" font-size="10">' + (flood ? "被迫收垃圾流量!" : "0 干扰很安静 ✅") + '</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + svg + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C7-2 实验：lab-core-7-2-igmp-snooping
   * ======================================================================== */
  regLab("lab-core-7-2-igmp-snooping", function (containerEl, onAllMissionsDone) {
    var st = {
      globalSnp: false,
      vlanSnp: false,
      ver: "v1",
      querier: "10.1.1.2",
      tone: "",
      msg: "👋 楼层 1 人看直播，40 人跟着卡顿！请补齐 Snooping **两处开关**、升级 **IGMPv2**，并选出正确查询器（R1=`10.1.1.1` vs R2=`10.1.1.2`）！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "同时开启交换机**全局**与 **VLAN 10** 的 `igmp-snooping enable`。" },
        { done: false, text: "将网关路由器 IGMP 升级为支持主动退群的 **IGMPv2**。" },
        { done: false, text: "正确选出 IGMPv2 查询器（IP 最小者 `10.1.1.1`）。" }
      ]
    };
    function sync() {
      st.missions[0].done = st.globalSnp && st.vlanSnp;
      st.missions[1].done = st.ver === "v2";
      st.missions[2].done = st.querier === "10.1.1.1";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 二层交换机 IGMP Snooping（双开才生效！）</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.globalSnp ? " active" : "") + '" data-act="gsnp">全局 enable：' + (st.globalSnp ? "已开" : "关") + '</button>' +
        '    <button type="button" class="btn-dark' + (st.vlanSnp ? " active" : "") + '" data-act="vsnp">VLAN 10 enable：' + (st.vlanSnp ? "已开" : "关") + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 网关路由器 IGMP 版本</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.ver === "v1" ? " active" : "") + '" data-ver="v1">IGMPv1</button>' +
        '    <button type="button" class="btn-dark' + (st.ver === "v2" ? " active" : "") + '" data-ver="v2">IGMPv2</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 双网关谁当 IGMPv2 查询器（Querier）？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.querier === "10.1.1.1" ? " active" : "") + '" data-q="10.1.1.1">R1 (10.1.1.1)</button>' +
        '    <button type="button" class="btn-dark' + (st.querier === "10.1.1.2" ? " active" : "") + '" data-q="10.1.1.2">R2 (10.1.1.2)</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[SW1] igmp-snooping enable\n[SW1] vlan 10\n[SW1-vlan10] igmp-snooping enable\n[R1-GigabitEthernet0/0/1] igmp enable\n[R1-GigabitEthernet0/0/1] igmp version 2</code></pre>' : '') +
        '</div>';

      onEl(containerEl, '[data-act="gsnp"]', "click", function () { st.globalSnp = !st.globalSnp; st.msg = st.globalSnp && !st.vlanSnp ? "⚠️ 提醒：只开了全局！还要进 `vlan 10` 再开一遍 Snooping 才会真正停掉泛洪！" : st.globalSnp && st.vlanSnp ? "✅ 全局与 VLAN 10 已双开，二层精准转发上线！" : "已关闭全局 Snooping。"; st.tone = st.globalSnp && st.vlanSnp ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="vsnp"]', "click", function () { st.vlanSnp = !st.vlanSnp; st.msg = st.vlanSnp && !st.globalSnp ? "⚠️ 提醒：还要把全局 `igmp-snooping enable` 打开！" : st.globalSnp && st.vlanSnp ? "✅ 全局与 VLAN 10 已双开，二层精准转发上线！" : "已关闭 VLAN 10 Snooping。"; st.tone = st.globalSnp && st.vlanSnp ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-ver", function (v) { st.ver = v; st.msg = v === "v2" ? "✅ 已切到 IGMPv2，支持 Leave 主动退群与特定组查询！" : "⚠️ IGMPv1 没有 Leave 退群报文，关直播后要傻等约 130 秒才停流！"; st.tone = v === "v2" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-q", function (v) { st.querier = v; st.msg = v === "10.1.1.1" ? "✅ 答对了！IGMPv2 选举查询器是 **接口 IP 最小者胜出**（10.1.1.1）！" : "❌ 记反啦！IGMPv2 选查询器是 **小 IP 胜出**（PIM DR 才是大 IP 胜出）。"; st.tone = v === "10.1.1.1" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C7-3 图解：viz-core-7-3-pim-dm-sm（5 步）
   * ======================================================================== */
  regViz("viz-core-7-3-pim-dm-sm", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. PIM-DM 推流", explain: "<strong>先推后剪：</strong>PIM-DM 把直播流往全网狂推；没观众的分支发 <strong>Prune 剪枝</strong>退回，新来人则发 <strong>Graft 嫁接</strong>秒恢复。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 指定 RP 广场", explain: "<strong>PIM-SM（企业主流）：</strong>全网统一约定中心 <strong>集合点 RP (10.9.9.9)</strong>，平时安静不乱推流量！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 观众 (*,G) 拉流", explain: "<strong>先建共享树 RPT：</strong>上海观众网关收到 Report 后，逐跳向 RP 发 <code>Join (*, 239.1.1.1)</code> 等着接流。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 源端注册 RP", explain: "<strong>主播向 RP 报到：</strong>北京源端 DR 把直播包封装进单播 <code>Register</code> 发给 RP，在 RP 顺利汇合下发！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 切最短树 SPT", explain: "<strong>RPT → SPT：</strong>网关得知源 <code>10.1.1.1</code> 真身后，直切更近的 <code>(S, G)</code> 源最短树，告别绕道 RP！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur === 0) {
        body =
          '<text x="380" y="32" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="700">PIM-DM（密集推模式）：全网扩散 → 剪枝 Prune → 嫁接 Graft</text>' +
          '<rect x="64" y="96" width="136" height="68" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="132" y="135" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">📹 直播源 S</text>' +
          '<line x1="200" y1="112" x2="350" y2="76" stroke="#10b981" stroke-width="4"/><line x1="200" y1="146" x2="350" y2="182" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 4"/>' +
          '<rect x="350" y="48" width="220" height="58" rx="9" fill="#064e3b" stroke="#10b981"/><text x="460" y="82" text-anchor="middle" fill="#a7f3d0" font-size="12">有观众分支 ✅ 保留转发</text>' +
          '<rect x="350" y="152" width="220" height="58" rx="9" fill="#7f1d1d" stroke="#ef4444"/><text x="460" y="186" text-anchor="middle" fill="#fecaca" font-size="12">无观众 → 发 Prune 剪枝!</text>' +
          '<text x="380" y="232" text-anchor="middle" fill="#94a3b8" font-size="11">适合小而密网络；每 3 分钟会重扩散一次，新观众可发 Graft 秒恢复</text>';
      } else {
        body =
          '<text x="380" y="30" text-anchor="middle" fill="#7dd3fc" font-size="13.5" font-weight="700">PIM-SM：' + escapeHtml(steps[cur].shortLabel) + '</text>' +
          '<rect x="44" y="114" width="140" height="68" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/><text x="114" y="144" text-anchor="middle" fill="#fef3c7" font-size="12.5" font-weight="700">📹 直播源 S</text><text x="114" y="164" text-anchor="middle" fill="#cbd5e1" font-size="10">10.1.1.1</text>' +
          '<rect x="308" y="46" width="144" height="66" rx="12" fill="#451a03" stroke="#f59e0b" stroke-width="2.4"/><text x="380" y="76" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🏛️ 集合点 RP</text><text x="380" y="96" text-anchor="middle" fill="#fef3c7" font-size="10">10.9.9.9</text>' +
          '<rect x="576" y="114" width="140" height="68" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="646" y="144" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">💻 观众网关</text><text x="646" y="164" text-anchor="middle" fill="#93c5fd" font-size="10">239.1.1.1</text>' +
          (cur >= 3 ? '<line x1="184" y1="126" x2="308" y2="80" stroke="#f59e0b" stroke-width="4"/><text x="228" y="90" fill="#fde68a" font-size="10.5" font-weight="700">Register 注册</text>' : '') +
          (cur >= 2 ? '<line x1="452" y1="80" x2="576" y2="126" stroke="#38bdf8" stroke-width="4"/><text x="530" y="90" fill="#7dd3fc" font-size="10.5" font-weight="700">(*,G) 共享树</text>' : '') +
          (cur === 4 ? '<line x1="184" y1="162" x2="576" y2="162" stroke="#10b981" stroke-width="5"/><rect x="262" y="182" width="236" height="32" rx="8" fill="#064e3b" stroke="#10b981"/><text x="380" y="203" text-anchor="middle" fill="#a7f3d0" font-size="11.5" font-weight="700">直切最短树 SPT (S, G) ✅</text>' : '<text x="380" y="220" text-anchor="middle" fill="#94a3b8" font-size="11">先通过 RP 碰头（RPT），熟了再直切源最短树（SPT）</text>');
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C7-3 实验：lab-core-7-3-pim-dm-sm
   * ======================================================================== */
  regLab("lab-core-7-3-pim-dm-sm", function (containerEl, onAllMissionsDone) {
    var st = {
      mode: "dm",
      rp: "mismatch",
      dr: "small",
      tone: "",
      msg: "👋 你在为 20 个分散分公司的企业搭组播网！请选对 PIM 模式、统一全网 RP 地址，并判断 PIM-SM 谁当 DR！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "选择适合稀疏分散大型企业的 **PIM-SM** 模式。" },
        { done: false, text: "将全网所有路由器的 `static-rp` 统一为 `10.9.9.9`。" },
        { done: false, text: "正确选出 PIM-SM DR 选举平手时的规则（接口 IP **更大**者胜出）。" }
      ]
    };
    function sync() {
      st.missions[0].done = st.mode === "sm";
      st.missions[1].done = st.rp === "10.9.9.9";
      st.missions[2].done = st.dr === "big";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 选择 PIM 模式</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.mode === "dm" ? " active" : "") + '" data-mode="dm">PIM-DM</button>' +
        '    <button type="button" class="btn-dark' + (st.mode === "sm" ? " active" : "") + '" data-mode="sm">PIM-SM</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 统一集合点 static-rp</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.rp === "mismatch" ? " active" : "") + '" data-rp="mismatch">各配各的</button>' +
        '    <button type="button" class="btn-dark' + (st.rp === "10.9.9.9" ? " active" : "") + '" data-rp="10.9.9.9">全网 10.9.9.9</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ PIM-SM 优先级相同时谁当 DR？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.dr === "small" ? " active" : "") + '" data-dr="small">IP 更小者</button>' +
        '    <button type="button" class="btn-dark' + (st.dr === "big" ? " active" : "") + '" data-dr="big">IP 更大者</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1] pim\n[R1-pim] static-rp 10.9.9.9\n[R1-GigabitEthernet0/0/1] pim sm\n&lt;R1&gt; display pim routing-table</code></pre>' : '') +
        '</div>';

      bindDataSet(containerEl, "data-mode", function (v) { st.mode = v; st.msg = v === "sm" ? "✅ 稀疏大型网首选 PIM-SM，按需拉流不扰民！" : "⚠️ PIM-DM 每 3 分钟会向全网狂推一轮，分散大企业会浪费大量专线带宽！"; st.tone = v === "sm" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-rp", function (v) { st.rp = v; st.msg = v === "10.9.9.9" ? "✅ 全网 RP 一致，源端与观众顺利在 10.9.9.9 碰头！" : "❌ 源去 A 广场报到、观众去 B 广场等流，永远见不到面！"; st.tone = v === "10.9.9.9" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-dr", function (v) { st.dr = v; st.msg = v === "big" ? "✅ 牢记对比！PIM-SM 选 DR 是 **大 IP 胜出**（IGMPv2 查询器才是小 IP）！" : "❌ 搞混啦！小 IP 胜出是 IGMPv2 查询器，PIM-SM 选 DR 是 **大 IP 胜出**。"; st.tone = v === "big" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-1 图解：viz-core-8-1-ipv6-types（5 步）
   * ======================================================================== */
  regViz("viz-core-8-1-ipv6-types", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. GUA 全球单播", explain: "<strong><code>2000::/3</code>（对标公网 IP）：</strong>全球互联网畅通无阻，常见运营商段如 <code>2001::</code>、<code>240e::</code>。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. ULA 唯一本地", explain: "<strong><code>FC00::/7</code>（常用 <code>FD..</code>，对标私网 IP）：</strong>企业内网各楼之间可以路由，但不出现在全球公网路由表中。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. FE80 链路本地", explain: "<strong><code>FE80::/10</code>（同屋桌号）：</strong>开 <code>ipv6 enable</code> 自动自带！<strong>绝不过路由器</strong>，专管同链路对话与建邻居。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 组播替代广播", explain: "<strong><code>FF00::/8</code>（IPv6 无广播!）：</strong><code>FF02::1</code> 全节点、<code>FF02::2</code> 全路由器、<code>FF02::1:FFxx:xxxx</code> 请求节点组播！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 任播 Anycast", explain: "<strong>一对最近的一个：</strong>多台 DNS 服务器配同一个 IPv6 地址，用户访问时路由器自动送到距离最近那一台！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body =
        '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">' + escapeHtml(steps[cur].shortLabel) + '</text>' +
        '<rect x="44" y="68" width="196" height="136" rx="12" fill="' + (cur === 0 ? "#064e3b" : "#1e293b") + '" stroke="' + (cur === 0 ? "#10b981" : "#475569") + '" stroke-width="2"/><text x="142" y="106" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">🌍 GUA</text><text x="142" y="132" text-anchor="middle" fill="#e2e8f0" font-size="11.5">2000::/3</text><text x="142" y="156" text-anchor="middle" fill="#6ee7b7" font-size="10.5">可全球路由 ✅</text>' +
        '<rect x="282" y="68" width="196" height="136" rx="12" fill="' + (cur === 1 ? "#1e3a8a" : "#1e293b") + '" stroke="' + (cur === 1 ? "#38bdf8" : "#475569") + '" stroke-width="2"/><text x="380" y="106" text-anchor="middle" fill="#bae6fd" font-size="13" font-weight="700">🏢 ULA</text><text x="380" y="132" text-anchor="middle" fill="#e2e8f0" font-size="11.5">FC00::/7 (FD..)</text><text x="380" y="156" text-anchor="middle" fill="#7dd3fc" font-size="10.5">仅内网路由 ⚠️</text>' +
        '<rect x="520" y="68" width="196" height="136" rx="12" fill="' + (cur === 2 ? "#78350f" : "#1e293b") + '" stroke="' + (cur === 2 ? "#f59e0b" : "#475569") + '" stroke-width="2"/><text x="618" y="106" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🤫 FE80 (LLA)</text><text x="618" y="132" text-anchor="middle" fill="#e2e8f0" font-size="11.5">FE80::/10</text><text x="618" y="156" text-anchor="middle" fill="#fca5a5" font-size="10.5">绝不过路由器 ❌</text>' +
        (cur === 3 ? '<rect x="120" y="212" width="520" height="28" rx="7" fill="#064e3b" stroke="#10b981"/><text x="380" y="231" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">FF02::1 (全节点)  |  FF02::2 (全路由器)  |  FF02::1:FF + 末 24 位 (请求节点组播)</text>' : cur === 4 ? '<rect x="120" y="212" width="520" height="28" rx="7" fill="#1e3a8a" stroke="#38bdf8"/><text x="380" y="231" text-anchor="middle" fill="#bae6fd" font-size="11" font-weight="700">Anycast 任播：长相同单播，多台共享 → 自动发给路由最近的一台！</text>' : '<text x="380" y="230" text-anchor="middle" fill="#94a3b8" font-size="11">记住头号铁律：IPv6 彻底取消了广播（没有 255.255.255.255）！</text>');
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-1 实验：lab-core-8-1-ipv6-types
   * ======================================================================== */
  regLab("lab-core-8-1-ipv6-types", function (containerEl, onAllMissionsDone) {
    var st = {
      typePick: "fe80",
      solPick: "ff02::1",
      pingFix: "fe80",
      tone: "",
      msg: "👋 请给企业内网私用选对 IPv6 地址类型、算出请求节点组播地址，并修复“跨路由器 Ping 不通 FE80”的经典错配！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "为企业内网跨网段互访（不上公网）选择 **ULA (`FC00::/7`)**。" },
        { done: false, text: "算出 `2001:DB8::12:3456:789A` 对应的请求节点组播地址。" },
        { done: false, text: "将跨三台路由器的 Ping 目标从 `FE80::2` 改成 **GUA 公网地址**。" }
      ]
    };
    function sync() {
      st.missions[0].done = st.typePick === "ula";
      st.missions[1].done = st.solPick === "ff02::1:ff56:789a";
      st.missions[2].done = st.pingFix === "gua";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 企业内网专用（对标 192.168）选哪类？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.typePick === "fe80" ? " active" : "") + '" data-tp="fe80">FE80 (LLA)</button>' +
        '    <button type="button" class="btn-dark' + (st.typePick === "ula" ? " active" : "") + '" data-tp="ula">FD00 (ULA)</button>' +
        '    <button type="button" class="btn-dark' + (st.typePick === "ff02" ? " active" : "") + '" data-tp="ff02">FF02 (组播)</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 2001:DB8::12:3456:789A 的请求节点组播是？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.solPick === "ff02::1" ? " active" : "") + '" data-sol="ff02::1">FF02::1</button>' +
        '    <button type="button" class="btn-dark' + (st.solPick === "ff02::1:ff56:789a" ? " active" : "") + '" data-sol="ff02::1:ff56:789a">FF02::1:FF56:789A</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 隔着 3 台路由器 Ping 对方，目标填？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.pingFix === "fe80" ? " active" : "") + '" data-pf="fe80">FE80::2</button>' +
        '    <button type="button" class="btn-dark' + (st.pingFix === "gua" ? " active" : "") + '" data-pf="gua">2001:DB8:9::2 (GUA)</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1] ipv6\n[R1-GigabitEthernet0/0/1] ipv6 enable\n[R1-GigabitEthernet0/0/1] ipv6 address 2001:DB8:1::1 64\n&lt;R1&gt; display ipv6 interface brief</code></pre>' : '') +
        '</div>';

      bindDataSet(containerEl, "data-tp", function (v) { st.typePick = v; st.msg = v === "ula" ? "✅ 选对了！ULA（FC00::/7，常用 FD）就是 IPv6 里的企业内网私网地址！" : "⚠️ `FE80` 不能跨网段路由，`FF02` 是组播地址；内网私用请选 `ULA`。"; st.tone = v === "ula" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-sol", function (v) { st.solPick = v; st.msg = v === "ff02::1:ff56:789a" ? "✅ 秒算！固定 `FF02::1:FF` + 末 24 位 `56:789A`！" : "❌ `FF02::1` 是全节点群；请求节点组播要拼 `FF02::1:FF` + 最后 6 位十六进制。"; st.tone = v === "ff02::1:ff56:789a" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-pf", function (v) { st.pingFix = v; st.msg = v === "gua" ? "✅ 跨路由器改用 GUA（或 ULA）立刻 Ping 通！" : "❌ 路由器铁律绝不跨网段转发 `FE80::` 流量！"; st.tone = v === "gua" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-2 图解：viz-core-8-2-icmpv6-ndp（5 步）
   * ======================================================================== */
  regViz("viz-core-8-2-icmpv6-ndp", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. RS 寻网关", explain: "<strong>开机发问（Type 133）：</strong>电脑向 <code>FF02::2</code>（全路由器）发 <strong>RS</strong>：“谁是默认网关？前缀是多少？”" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. RA 发前缀", explain: "<strong>网关回复（Type 134）：</strong>路由器（需先 <code>undo ipv6 nd ra halt</code>）发 <strong>RA</strong>：“我是网关，前缀 <code>2001:DB8:1::/64</code>！”" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. DAD 查撞号", explain: "<strong>试验态自检：</strong>电脑用源地址 <strong><code>::</code></strong> 发 NS 问“有人在用我这新号吗？”，没人回 NA 才转正！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. NS/NA 替代 ARP", explain: "<strong>精准敲门（Type 135/136）：</strong>往 <code>FF02::1:FF</code> 请求节点组播发 <strong>NS</strong>，只有目标 PC-B 回 <strong>NA</strong> 告知 MAC！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. Redirect 纠偏", explain: "<strong>路径重定向（Type 137）：</strong>网关告诉电脑“去那个网段直接走旁边 R2 更近”，避免绕弯路！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var arrowText = ["RS → FF02::2 (全路由器)", "RA ← 2001:DB8:1::/64", "NS (源 ::) 查撞号", "NS → 请求节点组播 / NA 回 MAC", "Redirect → 建议改走更近 R2"][cur];
      var svg = bg +
        '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">' + escapeHtml(steps[cur].shortLabel) + '：' + escapeHtml(arrowText) + '</text>' +
        '<rect x="64" y="88" width="160" height="84" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="144" y="124" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">💻 新主机 PC-A</text><text x="144" y="148" text-anchor="middle" fill="#93c5fd" font-size="10.5">' + (cur === 2 ? "Tentative 试验态" : "NDP 邻居表") + '</text>' +
        '<line x1="224" y1="130" x2="536" y2="130" stroke="' + (cur === 3 ? "#10b981" : "#38bdf8") + '" stroke-width="4.5"/><rect x="276" y="102" width="208" height="28" rx="7" fill="#1e3a8a" stroke="#38bdf8"/><text x="380" y="120" text-anchor="middle" fill="#bae6fd" font-size="10.5" font-weight="700">' + escapeHtml(arrowText) + '</text>' +
        '<rect x="536" y="88" width="160" height="84" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="616" y="124" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">' + (cur === 0 || cur === 1 || cur === 4 ? "🌐 网关 R1" : "💻 邻居 PC-B") + '</text><text x="616" y="148" text-anchor="middle" fill="#6ee7b7" font-size="10.5">' + (cur === 2 ? "没人回 NA → 安全!" : cur === 3 ? "回 NA + 真实 MAC" : "RA 公告发送者") + '</text>' +
        '<text x="380" y="218" text-anchor="middle" fill="#94a3b8" font-size="11">IPv6 用基于 ICMPv6 的 NDP 精准组播，彻底取代了吵闹的 IPv4 ARP 广播！</text>';
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + svg + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-2 实验：lab-core-8-2-icmpv6-ndp
   * ======================================================================== */
  regLab("lab-core-8-2-icmpv6-ndp", function (containerEl, onAllMissionsDone) {
    var st = {
      arpPair: "rs-ra",
      dadSrc: "new",
      raHalt: "halt",
      tone: "",
      msg: "👋 请选对替代 ARP 的 NDP 报文、DAD 发问的源地址，并解开华为路由器默认禁止发 RA 的封印！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "选出取代 IPv4 ARP 广播解析 MAC 的报文对（`NS / NA`）。" },
        { done: false, text: "选出 DAD 重复地址检测 NS 报文的源地址（`::` 未指定）。" },
        { done: false, text: "解除华为路由器接口 RA 抑制（`undo ipv6 nd ra halt`）。" }
      ]
    };
    function sync() {
      st.missions[0].done = st.arpPair === "ns-na";
      st.missions[1].done = st.dadSrc === "::";
      st.missions[2].done = st.raHalt === "undo";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 哪对报文取代了 ARP？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.arpPair === "rs-ra" ? " active" : "") + '" data-ap="rs-ra">RS / RA</button>' +
        '    <button type="button" class="btn-dark' + (st.arpPair === "ns-na" ? " active" : "") + '" data-ap="ns-na">NS / NA</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② DAD 探测撞号时 NS 的源地址是？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.dadSrc === "new" ? " active" : "") + '" data-ds="new">新配的 GUA</button>' +
        '    <button type="button" class="btn-dark' + (st.dadSrc === "::" ? " active" : "") + '" data-ds="::">:: (未指定)</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 路由器不发 RA 公告，接口下怎么配？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.raHalt === "halt" ? " active" : "") + '" data-ra="halt">保持默认 halt</button>' +
        '    <button type="button" class="btn-dark' + (st.raHalt === "undo" ? " active" : "") + '" data-ra="undo">undo ipv6 nd ra halt</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1-GigabitEthernet0/0/1] undo ipv6 nd ra halt\n&lt;R1&gt; display ipv6 neighbors</code></pre>' : '') +
        '</div>';

      bindDataSet(containerEl, "data-ap", function (v) { st.arpPair = v; st.msg = v === "ns-na" ? "✅ 正确！NS/NA 基于请求节点组播精确解析邻居 MAC！" : "⚠️ RS/RA 是找网关和领前缀的；解析 MAC 靠 **NS/NA**。"; st.tone = v === "ns-na" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-ds", function (v) { st.dadSrc = v; st.msg = v === "::" ? "✅ 精准！地址还没转正，只能用未指定源 `::` 礼貌询问！" : "❌ 还没确认撞没撞号就拿新地址当源发包会引发冲突！"; st.tone = v === "::" ? "ok" : "err"; sync(); draw(); });
      bindDataSet(containerEl, "data-ra", function (v) { st.raHalt = v; st.msg = v === "undo" ? "✅ 解开封印！华为路由器开始正常发送 RA 公告了！" : "⚠️ 华为接口默认抑制发 RA，电脑永远等不到网关前缀！"; st.tone = v === "undo" ? "ok" : "warn"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-3 图解：viz-core-8-3-slaac-dhcpv6（5 步）
   * ======================================================================== */
  regViz("viz-core-8-3-slaac-dhcpv6", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. EUI-64 插 FFFE", explain: "<strong>48 位变 64 位：</strong>把 MAC <code>00-1E-C9-22-33-44</code> 从中间劈开，塞进固定 <strong><code>FF:FE</code></strong>！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 第 7 位翻转", explain: "<strong>U/L 位翻转：</strong>第 1 字节 <code>00</code> 的左数第 7 位 <code>0→1</code> 变成 <strong><code>02</code></strong>，得到 <code>021E:C9FF:FE22:3344</code>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. M=0,O=0 纯 SLAAC", explain: "<strong>最轻盈自动配地址：</strong>电脑拿 RA 的 64 位前缀 + 接口 ID 自己拼完整地址，过 DAD 直接上网！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. M=0,O=1 无状态", explain: "<strong>SLAAC + 无状态 DHCPv6：</strong>地址自己拼，额外向 DHCPv6 要 DNS 服务器（2 步交互）！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. M=1 有状态", explain: "<strong>严格管控租期：</strong>直接走 DHCPv6 四步 <strong>SARR</strong> 领地址+DNS，但默认网关仍来自 RA <code>FE80::</code>！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur <= 1) {
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="14" font-weight="700">EUI-64 变身：00-1E-C9-22-33-44 → ' + (cur === 0 ? "001E:C9FF:FE22:3344" : "021E:C9FF:FE22:3344") + '</text>' +
          '<rect x="68" y="96" width="190" height="62" rx="10" fill="' + (cur === 1 ? "#064e3b" : "#1e293b") + '" stroke="' + (cur === 1 ? "#10b981" : "#38bdf8") + '" stroke-width="2"/><text x="163" y="132" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">' + (cur === 1 ? "021E : C9" : "001E : C9") + '</text>' +
          '<rect x="276" y="96" width="208" height="62" rx="10" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><text x="380" y="132" text-anchor="middle" fill="#fde68a" font-size="15" font-weight="800">插入 FF : FE</text>' +
          '<rect x="502" y="96" width="190" height="62" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="597" y="132" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">22 : 3344</text>' +
          '<text x="380" y="206" text-anchor="middle" fill="#fde68a" font-size="12">' + (cur === 0 ? "① 正中间劈开插入固定的 FF:FE（凑满 64 位）" : "② 第一字节 00 (0000 0000) 第 7 位翻成 1 → 02 (0000 0010) ✅") + '</text>';
      } else {
        var modeTitle = cur === 2 ? "M = 0, O = 0 → 纯 SLAAC" : cur === 3 ? "M = 0, O = 1 → SLAAC + 无状态 DHCPv6" : "M = 1 → 有状态 DHCPv6 (SARR 四步)";
        body =
          '<text x="380" y="34" text-anchor="middle" fill="#a7f3d0" font-size="14" font-weight="700">' + modeTitle + '</text>' +
          '<rect x="64" y="88" width="286" height="106" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2"/><text x="207" y="124" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">IPv6 地址来源</text><text x="207" y="154" text-anchor="middle" fill="#fff" font-size="12">' + (cur === 4 ? "DHCPv6 服务器分配 (SARR)" : "RA 前缀 + EUI-64/随机自拼") + '</text>' +
          '<rect x="410" y="88" width="286" height="106" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="553" y="124" text-anchor="middle" fill="#bae6fd" font-size="13" font-weight="700">DNS 参数来源</text><text x="553" y="154" text-anchor="middle" fill="#fff" font-size="12">' + (cur === 2 ? "无 DHCPv6 (或 RA RDNSS)" : "向 DHCPv6 服务器获取!") + '</text>' +
          '<text x="380" y="226" text-anchor="middle" fill="#fde68a" font-size="11.5">记住：无论哪种模式，默认网关都来自路由器 RA 的源 FE80:: 地址！</text>';
      }
      renderVizShell(containerEl, steps, cur, '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + body + '</svg>', function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* ========================================================================
   * C8-3 实验：lab-core-8-3-slaac-dhcpv6
   * ======================================================================== */
  regLab("lab-core-8-3-slaac-dhcpv6", function (containerEl, onAllMissionsDone) {
    var st = {
      mFlag: 1,
      oFlag: 0,
      euiPick: "0011:22FF:FE33:4455",
      gwPick: "dhcp",
      tone: "",
      msg: "👋 请把 RA 拨成 **SLAAC + 无状态 DHCPv6（M=0, O=1）**，算出 `00-11-22-33-44-55` 的 EUI-64，并答对默认网关来源！",
      cliOpen: false,
      doneFired: false,
      missions: [
        { done: false, text: "设置 RA 标志位为 `M = 0, O = 1`（SLAAC 自拼地址 + DHCPv6 给 DNS）。" },
        { done: false, text: "正确选出 MAC `00-11-22-33-44-55` 的 EUI-64（`0211:22FF:FE33:4455`）。" },
        { done: false, text: "确认 IPv6 默认网关来自 **RA 报文的源 `FE80::`**。" }
      ]
    };
    function sync() {
      st.missions[0].done = st.mFlag === 0 && st.oFlag === 1;
      st.missions[1].done = st.euiPick === "0211:22FF:FE33:4455";
      st.missions[2].done = st.gwPick === "ra";
      if (!st.doneFired && st.missions[0].done && st.missions[1].done && st.missions[2].done) {
        st.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function draw() {
      containerEl.innerHTML =
        '<div class="lab-box">' + renderMissionListHtml(st.missions) +
        '<div class="lab-controls">' +
        '  <div class="lab-control-group"><label>① 拨动 RA 的 M 位与 O 位</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.mFlag === 1 ? " active" : "") + '" data-act="tm">M 位：' + st.mFlag + '</button>' +
        '    <button type="button" class="btn-dark' + (st.oFlag === 1 ? " active" : "") + '" data-act="to">O 位：' + st.oFlag + '</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>② 00-11-22-33-44-55 的 EUI-64 是？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.euiPick === "0011:22FF:FE33:4455" ? " active" : "") + '" data-eui="0011:22FF:FE33:4455">0011:22FF:FE33:4455</button>' +
        '    <button type="button" class="btn-dark' + (st.euiPick === "0211:22FF:FE33:4455" ? " active" : "") + '" data-eui="0211:22FF:FE33:4455">0211:22FF:FE33:4455</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><label>③ 有状态 DHCPv6 时，默认网关从哪来？</label><div class="viz-btn-group">' +
        '    <button type="button" class="btn-dark' + (st.gwPick === "dhcp" ? " active" : "") + '" data-gw="dhcp">DHCPv6 Reply</button>' +
        '    <button type="button" class="btn-dark' + (st.gwPick === "ra" ? " active" : "") + '" data-gw="ra">RA 源 FE80::</button>' +
        '  </div></div>' +
        '  <div class="lab-control-group"><button type="button" class="btn-ghost" data-act="cli">' + (st.cliOpen ? "收起华为命令" : "查看华为 CLI") + '</button></div>' +
        '</div>' +
        '<div class="lab-feedback' + (st.tone ? " " + st.tone : "") + '">' + formatRichInline(st.msg) + '</div>' +
        (st.cliOpen ? '<pre class="cli-preview"><code>[R1-GigabitEthernet0/0/1] undo ipv6 nd ra halt\n[R1-GigabitEthernet0/0/1] undo ipv6 nd autoconfig managed-address-flag\n[R1-GigabitEthernet0/0/1] ipv6 nd autoconfig other-flag</code></pre>' : '') +
        '</div>';

      function feedbackMO() {
        if (st.mFlag === 0 && st.oFlag === 1) { st.msg = "✅ `M=0, O=1`：SLAAC 自拼地址 + 无状态 DHCPv6 领 DNS！"; st.tone = "ok"; }
        else if (st.mFlag === 0 && st.oFlag === 0) { st.msg = "当前是纯 SLAAC（`M=0,O=0`），不会向 DHCPv6 要 DNS！"; st.tone = "warn"; }
        else { st.msg = "当前 `M=1` 会走有状态 DHCPv6（SARR 四步），请把 M 改成 0！"; st.tone = "warn"; }
      }
      onEl(containerEl, '[data-act="tm"]', "click", function () { st.mFlag = st.mFlag ? 0 : 1; feedbackMO(); sync(); draw(); });
      onEl(containerEl, '[data-act="to"]', "click", function () { st.oFlag = st.oFlag ? 0 : 1; feedbackMO(); sync(); draw(); });
      bindDataSet(containerEl, "data-eui", function (v) { st.euiPick = v; st.msg = v === "0211:22FF:FE33:4455" ? "✅ 满分！插 FFFE 且第 1 字节 `00→02`！" : "⚠️ 别忘了第二步：第 1 字节第 7 位要翻转（`00 → 02`）！"; st.tone = v === "0211:22FF:FE33:4455" ? "ok" : "warn"; sync(); draw(); });
      bindDataSet(containerEl, "data-gw", function (v) { st.gwPick = v; st.msg = v === "ra" ? "✅ 答对了！DHCPv6 不下发默认网关，终端依然靠 RA 学默认网关！" : "❌ DHCPv6 协议本身不下发默认网关字段，得看路由器 RA 公告！"; st.tone = v === "ra" ? "ok" : "err"; sync(); draw(); });
      onEl(containerEl, '[data-act="cli"]', "click", function () { st.cliOpen = !st.cliOpen; draw(); });
    }
    draw();
  });
})();
