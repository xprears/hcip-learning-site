/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 5/6 章（WP-07）互动组件
 * 注册组件：
 *   - viz-core-5-1-prefix-policy / lab-core-5-1-prefix-policy
 *   - viz-core-5-2-import-loop   / lab-core-5-2-import-loop
 *   - viz-core-5-3-pbr-mqc       / lab-core-5-3-pbr-mqc
 *   - viz-core-6-1-rstp          / lab-core-6-1-rstp
 *   - viz-core-6-2-mstp          / lab-core-6-2-mstp
 *   - viz-core-6-3-istack-css    / lab-core-6-3-istack-css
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

  /* ========================================================================
   * C5-1 图解：viz-core-5-1-prefix-policy（5 步）
   * ======================================================================== */
  regViz("viz-core-5-1-prefix-policy", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. ACL 粗筛子", explain: "<strong>ACL 管不了掩码长度：</strong>三条路由前缀都是 <code>10.1</code>，ACL 一刀全放行，<code>/16</code> 汇总和 <code>/32</code> 主机路由全混进来了！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. IP-Prefix 卡尺", explain: "<strong>游标卡尺精准抓 /24：</strong>加上 <code>greater-equal 24 less-equal 24</code>，只有 <code>10.1.2.0/24</code> 严丝合缝通过！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 默认路由陷阱", explain: "<strong>看清 0.0.0.0 0：</strong>不写 <code>less-equal 32</code> 时，它<strong>只匹配默认路由</strong>；写上 <code>less-equal 32</code> 才代表全部路由！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 节点顺序安检", explain: "<strong>Route-Policy 从小到大查：</strong>先撞 <code>node 10 deny</code> 拦掉坏路由，没命中的继续往下走。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 空 permit 兜底", explain: "<strong>救命铁律：</strong>末尾默认隐藏 <code>deny all</code>！一定要补一条空的 <code>permit node 20</code>，好路由才能安全过关！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var title = '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">';
      var body = "";
      if (cur === 0) {
        title += 'ACL 粗筛子：无法区分 /16、/24、/32 掩码长度</text>';
        body =
          '<rect x="60" y="65" width="180" height="36" rx="8" fill="#1e293b" stroke="#64748b"/><text x="150" y="88" text-anchor="middle" fill="#e2e8f0" font-size="12">10.1.0.0/16</text>' +
          '<rect x="60" y="112" width="180" height="36" rx="8" fill="#1e293b" stroke="#64748b"/><text x="150" y="135" text-anchor="middle" fill="#e2e8f0" font-size="12">10.1.2.0/24</text>' +
          '<rect x="60" y="159" width="180" height="36" rx="8" fill="#1e293b" stroke="#64748b"/><text x="150" y="182" text-anchor="middle" fill="#e2e8f0" font-size="12">10.1.1.1/32</text>' +
          '<rect x="315" y="62" width="130" height="136" rx="12" fill="#7c2d12" stroke="#f97316" stroke-width="2"/><text x="380" y="122" text-anchor="middle" fill="#fed7aa" font-size="13" font-weight="700">ACL 2000</text><text x="380" y="144" text-anchor="middle" fill="#fdba74" font-size="11">只看前 16 位</text>' +
          '<path d="M240 83 L315 83 M240 130 L315 130 M240 177 L315 177" stroke="#f97316" stroke-width="2"/>' +
          '<path d="M445 83 L520 83 M445 130 L520 130 M445 177 L520 177" stroke="#ef4444" stroke-width="2"/>' +
          '<rect x="520" y="65" width="180" height="36" rx="8" fill="#7f1d1d" stroke="#ef4444"/><text x="610" y="88" text-anchor="middle" fill="#fecaca" font-size="12">误放行 /16</text>' +
          '<rect x="520" y="112" width="180" height="36" rx="8" fill="#14532d" stroke="#22c55e"/><text x="610" y="135" text-anchor="middle" fill="#bbf7d0" font-size="12">通过 /24</text>' +
          '<rect x="520" y="159" width="180" height="36" rx="8" fill="#7f1d1d" stroke="#ef4444"/><text x="610" y="182" text-anchor="middle" fill="#fecaca" font-size="12">误放行 /32</text>';
      } else if (cur === 1) {
        title += 'IP-Prefix 游标卡尺：ge 24 le 24 只放行 /24</text>';
        body =
          '<rect x="60" y="65" width="180" height="36" rx="8" fill="#1e293b" stroke="#64748b"/><text x="150" y="88" text-anchor="middle" fill="#e2e8f0" font-size="12">10.1.0.0/16</text>' +
          '<rect x="60" y="112" width="180" height="36" rx="8" fill="#1e293b" stroke="#22c55e"/><text x="150" y="135" text-anchor="middle" fill="#bbf7d0" font-size="12">10.1.2.0/24</text>' +
          '<rect x="60" y="159" width="180" height="36" rx="8" fill="#1e293b" stroke="#64748b"/><text x="150" y="182" text-anchor="middle" fill="#e2e8f0" font-size="12">10.1.1.1/32</text>' +
          '<rect x="300" y="62" width="160" height="136" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/><text x="380" y="118" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">IP-Prefix P1</text><text x="380" y="140" text-anchor="middle" fill="#6ee7b7" font-size="11">ge 24 le 24</text><text x="380" y="160" text-anchor="middle" fill="#d1fae5" font-size="10">严格卡死掩码 24</text>' +
          '<text x="595" y="88" text-anchor="middle" fill="#f87171" font-size="12" font-weight="700">✖ 拒绝 (16≠24)</text>' +
          '<rect x="515" y="112" width="185" height="36" rx="8" fill="#14532d" stroke="#22c55e" stroke-width="2"/><text x="607" y="135" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="700">✔ 精准命中 /24</text>' +
          '<text x="595" y="182" text-anchor="middle" fill="#f87171" font-size="12" font-weight="700">✖ 拒绝 (32≠24)</text>' +
          '<path d="M240 83 L300 83 M240 130 L300 130 M240 177 L300 177" stroke="#64748b" stroke-width="2"/>' +
          '<path d="M460 130 L515 130" stroke="#22c55e" stroke-width="3"/>';
      } else if (cur === 2) {
        title += '必考陷阱：0.0.0.0 0 vs 0.0.0.0 0 less-equal 32</text>';
        body =
          '<rect x="65" y="75" width="290" height="125" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>' +
          '<text x="210" y="112" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">permit 0.0.0.0 0</text>' +
          '<text x="210" y="142" text-anchor="middle" fill="#e2e8f0" font-size="12">只匹配唯一一条：</text>' +
          '<text x="210" y="170" text-anchor="middle" fill="#fbbf24" font-size="14" font-weight="700">默认路由 0.0.0.0/0</text>' +
          '<rect x="405" y="75" width="290" height="125" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2"/>' +
          '<text x="550" y="112" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">permit 0.0.0.0 0 le 32</text>' +
          '<text x="550" y="142" text-anchor="middle" fill="#e2e8f0" font-size="12">掩码范围 0 ~ 32：</text>' +
          '<text x="550" y="170" text-anchor="middle" fill="#4ade80" font-size="14" font-weight="700">放行全部 IPv4 路由</text>';
      } else if (cur === 3) {
        title += 'Route-Policy 安检流水线：node 序号从小到大匹配</text>';
        body =
          '<rect x="45" y="95" width="130" height="65" rx="10" fill="#1e293b" stroke="#38bdf8"/><text x="110" y="124" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="700">路由进入</text><text x="110" y="144" text-anchor="middle" fill="#94a3b8" font-size="10">按序安检</text>' +
          '<rect x="225" y="80" width="165" height="95" rx="10" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/><text x="307" y="112" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="700">node 10 · deny</text><text x="307" y="135" text-anchor="middle" fill="#fca5a5" font-size="11">if-match bad-net</text><text x="307" y="156" text-anchor="middle" fill="#fef2f2" font-size="10">命中直接扔掉！</text>' +
          '<rect x="440" y="80" width="165" height="95" rx="10" fill="#334155" stroke="#94a3b" stroke-dasharray="6,4"/><text x="522" y="118" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">末尾隐式拒绝</text><text x="522" y="142" text-anchor="middle" fill="#f87171" font-size="11">未写 permit 全丢！</text>' +
          '<rect x="640" y="95" width="85" height="65" rx="10" fill="#7f1d1d" stroke="#ef4444"/><text x="682" y="132" text-anchor="middle" fill="#fecaca" font-size="12" font-weight="700">全断网!</text>' +
          '<path d="M175 127 L225 127 M390 127 L440 127 M605 127 L640 127" stroke="#ef4444" stroke-width="2.5"/>';
      } else {
        title += '正确收尾：补一条空的 permit node 20 兜底放行！</text>';
        body =
          '<rect x="45" y="95" width="130" height="65" rx="10" fill="#1e293b" stroke="#38bdf8"/><text x="110" y="124" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="700">好路由进入</text><text x="110" y="144" text-anchor="middle" fill="#94a3b8" font-size="10">跳过 node 10</text>' +
          '<rect x="220" y="80" width="160" height="95" rx="10" fill="#7f1d1d" stroke="#ef4444"/><text x="300" y="115" text-anchor="middle" fill="#fecaca" font-size="12" font-weight="700">node 10 · deny</text><text x="300" y="140" text-anchor="middle" fill="#fca5a5" font-size="11">仅拦坏路由</text>' +
          '<rect x="425" y="80" width="175" height="95" rx="10" fill="#064e3b" stroke="#22c55e" stroke-width="2.5"/><text x="512" y="114" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">node 20 · permit</text><text x="512" y="138" text-anchor="middle" fill="#bbf7d0" font-size="11">不写 if-match</text><text x="512" y="158" text-anchor="middle" fill="#dcfce7" font-size="10">兜底放行其余全部</text>' +
          '<rect x="640" y="95" width="85" height="65" rx="10" fill="#14532d" stroke="#22c55e" stroke-width="2"/><text x="682" y="132" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="700">✔ 放行</text>' +
          '<path d="M175 127 L220 127 M380 127 L425 127 M600 127 L640 127" stroke="#22c55e" stroke-width="3"/>';
      }
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + title + body + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C5-1 实验：lab-core-5-1-prefix-policy */
  regLab("lab-core-5-1-prefix-policy", function (containerEl, onAllMissionsDone) {
    var state = { m1: false, m2: false, m3: false, doneFired: false };
    var fb = "按任务清单依次调试 IP-Prefix 与 Route-Policy，配错也没关系，系统会给你大白话排障提示！";
    var fbCls = "";
    function checkAll() {
      if (state.m1 && state.m2 && state.m3 && !state.doneFired) {
        state.doneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：选出精准只抓 `10.1.0.0/16` 下 `/24` 子网的 IP-Prefix", done: state.m1 },
        { text: "任务 2：区分“仅默认路由”与“全部路由”，选出只放行 `0.0.0.0/0` 的写法", done: state.m2 },
        { text: "任务 3：补齐 `Route-Policy` 防止隐式全拒的兜底节点", done: state.m3 }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div class="lab-grid" style="display:grid;gap:12px;margin-top:12px;">' +
        '<div class="lab-step-card"><strong>1) 精准抓取 `/24` 部门子网：</strong><br/>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">' +
        '<button type="button" class="btn-dark" data-t="1a">acl 2000 permit 10.1.0.0</button>' +
        '<button type="button" class="btn-dark" data-t="1b">ip-prefix P1 permit 10.1.0.0 16</button>' +
        '<button type="button" class="btn-dark" data-t="1c">ip-prefix P1 permit 10.1.0.0 16 ge 24 le 24</button>' +
        '</div></div>' +
        '<div class="lab-step-card"><strong>2) 只放行默认路由 `0.0.0.0/0`：</strong><br/>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">' +
        '<button type="button" class="btn-dark" data-t="2a">permit 0.0.0.0 0 less-equal 32</button>' +
        '<button type="button" class="btn-dark" data-t="2b">permit 0.0.0.0 0</button>' +
        '</div></div>' +
        '<div class="lab-step-card"><strong>3) 只写 `deny node 10` 后全网断了，怎么修？</strong><br/>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">' +
        '<button type="button" class="btn-dark" data-t="3a">再加一条 deny node 20</button>' +
        '<button type="button" class="btn-dark" data-t="3b">补一条空 route-policy RP permit node 20</button>' +
        '</div></div></div>' +
        '<div class="lab-feedback ' + fbCls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-t="1a"]', "click", function () { fb = "⚠️ 排障：ACL 管不了掩码长度，会把 /16 和 /32 一起漏进来！请选带 ge/le 的 IP-Prefix。"; fbCls = "warn"; render(); });
      onEl(containerEl, '[data-t="1b"]', "click", function () { fb = "⚠️ 排障：没写 greater-equal/less-equal 时只匹配 /16 本身，抓不到 /24 子网哦！"; fbCls = "warn"; render(); });
      onEl(containerEl, '[data-t="1c"]', "click", function () { state.m1 = true; fb = "✅ 任务 1 完成！ge 24 le 24 把掩码长度死死锁在 24，绝不误伤。"; fbCls = "ok"; checkAll(); render(); });
      onEl(containerEl, '[data-t="2a"]', "click", function () { fb = "⚠️ 排障：加上 less-equal 32 会把全网所有 IPv4 路由都放行！我们要的是“仅默认路由”。"; fbCls = "warn"; render(); });
      onEl(containerEl, '[data-t="2b"]', "click", function () { state.m2 = true; fb = "✅ 任务 2 完成！permit 0.0.0.0 0 严格只匹配默认路由 0.0.0.0/0。"; fbCls = "ok"; checkAll(); render(); });
      onEl(containerEl, '[data-t="3a"]', "click", function () { fb = "⚠️ 排障：再加 deny 只会拒得更彻底，好路由还是全被扔掉！"; fbCls = "warn"; render(); });
      onEl(containerEl, '[data-t="3b"]', "click", function () { state.m3 = true; fb = "✅ 全部完成！空的 permit node 20 兜底放行了其余全部好路由，全网恢复正常！"; fbCls = "ok"; checkAll(); render(); });
    }
    render();
  });

  /* ========================================================================
   * C5-2 图解：viz-core-5-2-import-loop（5 步）
   * ======================================================================== */
  regViz("viz-core-5-2-import-loop", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 双边界拓扑", explain: "<strong>企业合并常见场景：</strong>左边是 OSPF（默认内部 <code>10</code> / 外部 <code>150</code>），右边是 IS-IS（默认 <code>15</code>），两台边界 <strong>R2 和 R3</strong> 同时互通。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 互抄回灌", explain: "<strong>双向引入开始：</strong>R2 把 OSPF 外部路由倒进 IS-IS，IS-IS 传到 R3 后，R3 根本不知道这是左边出来的老熟人！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 15<150 陷阱", explain: "<strong>优先级倒挂炸网！</strong>在 R3 眼里，IS-IS（<code>15</code>）比 OSPF 外部（<code>150</code>）可信十倍！R3 放弃近路、绕远往右回灌 R2！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Tag 红章锁", explain: "<strong>第一把锁（防回灌）：</strong>R2 在 O2I 出口给路由盖上 <code>apply tag 100</code>（开启 wide 度量传过去），R3 在 I2O 看到 <code>100</code> 当场 <code>deny</code>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 优先级纠偏", explain: "<strong>第二把锁（纠次优）：</strong>配合合理调整 <code>preference</code>，让边界路由器永远优先信任真正的近路，双协议彻底稳如老狗！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var zones =
        '<rect x="30" y="55" width="320" height="165" rx="12" fill="#172554" stroke="#3b82f6" stroke-dasharray="6,4"/><text x="115" y="80" fill="#93c5fd" font-size="12" font-weight="700">OSPF 域 (10 / 外部 150)</text>' +
        '<rect x="410" y="55" width="320" height="165" rx="12" fill="#14532d" stroke="#22c55e" stroke-dasharray="6,4"/><text x="580" y="80" fill="#86efac" font-size="12" font-weight="700">IS-IS 域 (默认 15)</text>';
      var nodes =
        '<circle cx="115" cy="140" r="24" fill="#1e40af" stroke="#93c5fd" stroke-width="2"/><text x="115" y="145" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R1</text>' +
        '<rect x="345" y="82" width="70" height="44" rx="10" fill="#334155" stroke="#facc15" stroke-width="2"/><text x="380" y="109" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="700">R2</text>' +
        '<rect x="345" y="158" width="70" height="44" rx="10" fill="#334155" stroke="#facc15" stroke-width="2"/><text x="380" y="185" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="700">R3</text>' +
        '<circle cx="635" cy="140" r="24" fill="#166534" stroke="#86efac" stroke-width="2"/><text x="635" y="145" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">R4</text>' +
        '<line x1="139" y1="130" x2="345" y2="104" stroke="#60a5fa" stroke-width="2"/>' +
        '<line x1="139" y1="150" x2="345" y2="180" stroke="#60a5fa" stroke-width="2"/>' +
        '<line x1="415" y1="104" x2="611" y2="130" stroke="#4ade80" stroke-width="2"/>' +
        '<line x1="415" y1="180" x2="611" y2="150" stroke="#4ade80" stroke-width="2"/>';
      var overlay = "";
      if (cur === 1) {
        overlay = '<path d="M380 80 C470 50, 560 95, 590 120" fill="none" stroke="#f97316" stroke-width="3" marker-end="url(#arr)"/><text x="515" y="65" fill="#fdba74" font-size="11" font-weight="700">O2I 引入扩散 →</text>' +
          '<path d="M610 165 C550 198, 460 195, 420 185" fill="none" stroke="#f97316" stroke-width="3"/><text x="515" y="206" fill="#fdba74" font-size="11" font-weight="700">← 传回 R3</text>';
      } else if (cur === 2) {
        overlay = '<path d="M415 180 C560 225, 560 65, 415 104" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="7,4"/>' +
          '<rect x="445" y="122" width="145" height="36" rx="8" fill="#7f1d1d" stroke="#ef4444"/><text x="517" y="144" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="700">⚠ 15 &lt; 150 死循环!</text>';
      } else if (cur === 3) {
        overlay = '<rect x="430" y="75" width="95" height="26" rx="6" fill="#064e3b" stroke="#22c55e"/><text x="477" y="92" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="700">盖章 Tag 100</text>' +
          '<rect x="425" y="182" width="120" height="28" rx="6" fill="#7f1d1d" stroke="#ef4444"/><text x="485" y="200" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="700">✖ 见 100 拒回灌</text>';
      } else if (cur === 4) {
        overlay = '<rect x="250" y="124" width="260" height="32" rx="8" fill="#064e3b" stroke="#22c55e" stroke-width="2"/><text x="380" y="144" text-anchor="middle" fill="#bbf7d0" font-size="12" font-weight="700">✔ Tag 拒回灌 + Preference 纠次优 = 零环路!</text>';
      }
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">双点双向路由引入防环推演（R2 / R3）</text>' + zones + nodes + overlay + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C5-2 实验：lab-core-5-2-import-loop */
  regLab("lab-core-5-2-import-loop", function (containerEl, onAllMissionsDone) {
    var s = { wide: false, tag: false, deny: false, fired: false };
    var fb = "R2 和 R3 双点双向引入后正在疯狂兜圈！依次开启 3 项防护把它救回来。";
    var cls = "";
    function check() {
      if (s.wide && s.tag && s.deny && !s.fired) {
        s.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：在 IS-IS 开启 `cost-style wide`，确保 Tag 能跨路由传递", done: s.wide },
        { text: "任务 2：在 `O2I` 策略里给导出去的路由盖章 `apply tag 100`", done: s.tag },
        { text: "任务 3：在 `I2O` 策略里拒绝 `tag 100` 并保留空 `permit node 20`", done: s.deny }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
        '<button type="button" class="btn-dark" data-a="wide">① 开启 IS-IS cost-style wide</button>' +
        '<button type="button" class="btn-dark" data-a="narrow">误选：保持窄度量 narrow</button>' +
        '<button type="button" class="btn-dark" data-a="tag">② O2I 配置 apply tag 100</button>' +
        '<button type="button" class="btn-dark" data-a="deny">③ I2O deny tag 100 + 空 permit</button>' +
        '<button type="button" class="btn-dark" data-a="onlydeny">误选：I2O 只写 deny 不补 permit</button>' +
        '</div>' +
        '<div class="lab-feedback ' + cls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-a="wide"]', "click", function () { s.wide = true; fb = "✅ 已开启宽度量 wide，IS-IS 现在可以携带 Tag 100 传给 R3 了！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="narrow"]', "click", function () { fb = "⚠️ 排障：窄度量 TLV 根本带不动 Tag 属性，R3 会收不到记号！"; cls = "warn"; render(); });
      onEl(containerEl, '[data-a="tag"]', "click", function () { s.tag = true; fb = "✅ 已在 OSPF→IS-IS 边界盖好红章 tag 100！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="deny"]', "click", function () { s.deny = true; fb = "✅ 防环锁全部落位！回灌路由被拦死，原生 IS-IS 路由正常引入！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="onlydeny"]', "click", function () { fb = "⚠️ 排障：只写 deny 忘了空 permit 兜底，会把所有原生 IS-IS 路由也全拒光！"; cls = "warn"; render(); });
    }
    render();
  });

  /* ========================================================================
   * C5-3 图解：viz-core-5-3-pbr-mqc（5 步）
   * ======================================================================== */
  regViz("viz-core-5-3-pbr-mqc", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 路由表抓瞎", explain: "<strong>同一个目的地：</strong>研发部和访客都去百度，普通路由表只看目的 IP，只能全部扔进便宜宽带！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. classifier", explain: "<strong>第 1 块积木（流分类）：</strong>装上摄像头，用 ACL 认出源 IP 是 <code>10.10.10.0/24</code> 的研发部流量（记得豁免内网互访！）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. behavior", explain: "<strong>第 2 块积木（流行为）：</strong>装上机械臂，定义动作 <code>redirect ip-nexthop 202.100.1.1</code>（电信高速专线）。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. policy inbound", explain: "<strong>第 3 块积木（流策略）：</strong>拼好分类与行为挂在内网口 <code>inbound</code>！研发插队走电信，访客照旧走普通宽带。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 专线逃生", explain: "<strong>贴心兜底：</strong>万一电信专线挖断导致下一跳不可达，流量会自动回退查普通路由表走宽带应急！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var nodes =
        '<rect x="40" y="70" width="130" height="44" rx="8" fill="#1e3a8a" stroke="#60a5fa"/><text x="105" y="96" text-anchor="middle" fill="#dbeafe" font-size="12" font-weight="700">研发 10.10.10/24</text>' +
        '<rect x="40" y="146" width="130" height="44" rx="8" fill="#334155" stroke="#94a3b8"/><text x="105" y="172" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="700">访客 10.20.20/24</text>' +
        '<rect x="300" y="65" width="150" height="130" rx="12" fill="#1e293b" stroke="#facc15" stroke-width="2"/><text x="375" y="102" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="700">AR1 出口网关</text>' +
        '<text x="375" y="128" text-anchor="middle" fill="#94a3b8" font-size="11">' + (cur >= 3 ? "MQC 挂 inbound" : (cur === 1 ? "classifier 认出研发" : (cur === 2 ? "behavior 重定向" : "普通路由表"))) + '</text>' +
        '<rect x="560" y="68" width="160" height="48" rx="8" fill="' + (cur === 4 ? "#7f1d1d" : "#064e3b") + '" stroke="' + (cur === 4 ? "#ef4444" : "#22c55e") + '" stroke-width="2"/><text x="640" y="96" text-anchor="middle" fill="' + (cur === 4 ? "#fecaca" : "#bbf7d0") + '" font-size="12" font-weight="700">' + (cur === 4 ? "✖ 电信专线中断" : "电信高速专线") + '</text>' +
        '<rect x="560" y="144" width="160" height="48" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="640" y="172" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="700">普通便宜宽带</text>';
      var lines =
        '<line x1="170" y1="92" x2="300" y2="112" stroke="#60a5fa" stroke-width="2.5"/>' +
        '<line x1="170" y1="168" x2="300" y2="148" stroke="#94a3b8" stroke-width="2.5"/>';
      if (cur === 0) {
        lines += '<path d="M450 148 L560 168" stroke="#38bdf8" stroke-width="3"/><text x="505" y="182" text-anchor="middle" fill="#7dd3fc" font-size="10">全走宽带</text>';
      } else if (cur === 3) {
        lines += '<path d="M450 112 L560 92" stroke="#22c55e" stroke-width="3.5"/><text x="505" y="88" text-anchor="middle" fill="#86efac" font-size="10">研发VIP</text>' +
          '<path d="M450 148 L560 168" stroke="#38bdf8" stroke-width="2.5"/><text x="505" y="182" text-anchor="middle" fill="#7dd3fc" font-size="10">访客宽带</text>';
      } else if (cur === 4) {
        lines += '<path d="M450 112 L560 92" stroke="#ef4444" stroke-width="2" stroke-dasharray="5,5"/>' +
          '<path d="M450 135 L560 168" stroke="#facc15" stroke-width="3.5"/><text x="502" y="142" text-anchor="middle" fill="#fde047" font-size="10">自动回退路由表!</text>';
      }
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">PBR 策略路由与 MQC 三步积木分流</text>' + nodes + lines + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C5-3 实验：lab-core-5-3-pbr-mqc */
  regLab("lab-core-5-3-pbr-mqc", function (containerEl, onAllMissionsDone) {
    var s = { acl: false, build: false, bind: false, fired: false };
    var fb = "搭建 MQC 分流方案，把研发部公网流量掰上电信专线，同时保护内网互访！";
    var cls = "";
    function check() {
      if (s.acl && s.build && s.bind && !s.fired) {
        s.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：写 ACL 时先豁免内网互访网段，避免研发访问内网服务器断联", done: s.acl },
        { text: "任务 2：按 `classifier → behavior → policy` 正确顺序搭好积木", done: s.build },
        { text: "任务 3：将 `traffic-policy` 挂载到内网入口 `inbound` 入方向", done: s.bind }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
        '<button type="button" class="btn-dark" data-a="acl-ok">① ACL 先 deny 内网互访再 permit 研发</button>' +
        '<button type="button" class="btn-dark" data-a="acl-bad">误选：ACL 直接 permit 所有研发源 IP</button>' +
        '<button type="button" class="btn-dark" data-a="build-ok">② classifier → behavior → policy</button>' +
        '<button type="button" class="btn-dark" data-a="bind-in">③ 挂在内网口 inbound</button>' +
        '<button type="button" class="btn-dark" data-a="bind-out">误选：挂在电信口 outbound</button>' +
        '</div>' +
        '<div class="lab-feedback ' + cls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-a="acl-ok"]', "click", function () { s.acl = true; fb = "✅ 已豁免内网互访，研发访问财务内网服务器不会被误扔去公网！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="acl-bad"]', "click", function () { fb = "⚠️ 排障：不排除内网目的网段，研发访问内网也会被重定向去电信专线而断联！"; cls = "warn"; render(); });
      onEl(containerEl, '[data-a="build-ok"]', "click", function () { s.build = true; fb = "✅ 三块 MQC 积木组装完毕，后续换专线只需改 behavior！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="bind-in"]', "click", function () { s.bind = true; fb = "✅ 挂在 inbound 生效！数据包进网关查表前即完成分流！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="bind-out"]', "click", function () { fb = "⚠️ 排障：挂在电信口 outbound 太晚了，数据包早就选错出口跑掉了！"; cls = "warn"; render(); });
    }
    render();
  });

  /* ========================================================================
   * C6-1 图解：viz-core-6-1-rstp（5 步）
   * ======================================================================== */
  regViz("viz-core-6-1-rstp", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 老 STP 50s", explain: "<strong>老 STP 痛点：</strong>5 种状态干等定时器，断一根光纤全楼要罚站 30~50 秒！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 3态4角色", explain: "<strong>RSTP 瘦身：</strong>合并成 3 种状态，并拆出 <code>Alternate</code>（替补根口）与 <code>Backup</code>（备份指定口）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Proposal 提议", explain: "<strong>P/A 第 1 步：</strong>上游发 <code>Proposal</code> 喊：“我要立刻进入 Forwarding 转发！”" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. Sync + Agree", explain: "<strong>P/A 第 2 步：</strong>下游先临时锁住其他非边缘口防环（Sync），秒回 <code>Agreement</code>，双方 1 秒转发！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. EP + 保护盾", explain: "<strong>接电脑口优化：</strong>开 <code>edged-port</code> 秒通 + <code>bpdu-protection</code> 防私接；核心指定口开 <code>root-protection</code> 防抢根！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var body = "";
      if (cur === 0) {
        body = '<rect x="90" y="95" width="160" height="65" rx="10" fill="#7f1d1d" stroke="#ef4444"/><text x="170" y="132" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="700">Max Age 20s</text>' +
          '<rect x="300" y="95" width="160" height="65" rx="10" fill="#7c2d12" stroke="#f97316"/><text x="380" y="132" text-anchor="middle" fill="#fed7aa" font-size="13" font-weight="700">Listening 15s</text>' +
          '<rect x="510" y="95" width="160" height="65" rx="10" fill="#713f12" stroke="#eab308"/><text x="590" y="132" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="700">Learning 15s</text>' +
          '<text x="380" y="205" text-anchor="middle" fill="#fca5a5" font-size="14" font-weight="700">合计干等 30 ~ 50 秒！业务明显掉线</text>';
      } else if (cur === 1) {
        body = '<rect x="75" y="75" width="280" height="125" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><text x="215" y="106" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="700">3 种端口状态</text><text x="215" y="138" text-anchor="middle" fill="#e2e8f0" font-size="12">Discarding（丢弃）</text><text x="215" y="160" text-anchor="middle" fill="#fde047" font-size="12">Learning（学MAC）</text><text x="215" y="182" text-anchor="middle" fill="#4ade80" font-size="12">Forwarding（转发）</text>' +
          '<rect x="405" y="75" width="280" height="125" rx="12" fill="#1e293b" stroke="#22c55e" stroke-width="2"/><text x="545" y="106" text-anchor="middle" fill="#86efac" font-size="13" font-weight="700">4 种端口角色</text><text x="545" y="138" text-anchor="middle" fill="#e2e8f0" font-size="12">Root / Designated</text><text x="545" y="162" text-anchor="middle" fill="#fbbf24" font-size="12">Alternate（替补根口）</text><text x="545" y="184" text-anchor="middle" fill="#c4b5fd" font-size="12">Backup（备份指定口）</text>';
      } else if (cur === 2 || cur === 3) {
        body = '<rect x="130" y="95" width="140" height="75" rx="12" fill="#1e40af" stroke="#93c5fd" stroke-width="2"/><text x="200" y="128" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">SW1 上游</text><text x="200" y="150" text-anchor="middle" fill="#bfdbfe" font-size="11">指定端口 DP</text>' +
          '<rect x="490" y="95" width="140" height="75" rx="12" fill="#166534" stroke="#86efac" stroke-width="2"/><text x="560" y="128" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">SW2 下游</text><text x="560" y="150" text-anchor="middle" fill="#bbf7d0" font-size="11">' + (cur === 3 ? "Sync 阻塞非边缘口" : "收到 Proposal") + '</text>' +
          '<path d="M270 116 L490 116" stroke="#facc15" stroke-width="3"/><text x="380" y="106" text-anchor="middle" fill="#fde047" font-size="12" font-weight="700">Proposal 提议 →</text>' +
          (cur === 3 ? '<path d="M490 148 L270 148" stroke="#22c55e" stroke-width="3.5"/><text x="380" y="170" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="700">← Agreement 确认（&lt;1秒转发!）</text>' : "");
      } else {
        body = '<rect x="100" y="75" width="230" height="120" rx="12" fill="#064e3b" stroke="#22c55e" stroke-width="2"/><text x="215" y="110" text-anchor="middle" fill="#a7f3d0" font-size="13" font-weight="700">边缘端口 + BPDU 保护</text><text x="215" y="140" text-anchor="middle" fill="#e2e8f0" font-size="12">插电脑立刻秒通</text><text x="215" y="168" text-anchor="middle" fill="#86efac" font-size="11">私接小交换机直接关闭保护</text>' +
          '<rect x="430" y="75" width="230" height="120" rx="12" fill="#172554" stroke="#60a5fa" stroke-width="2"/><text x="545" y="110" text-anchor="middle" fill="#bfdbfe" font-size="13" font-weight="700">核心指定口 · 根保护</text><text x="545" y="140" text-anchor="middle" fill="#e2e8f0" font-size="12">stp root-protection</text><text x="545" y="168" text-anchor="middle" fill="#93c5fd" font-size="11">下联妄图抢根直接阻塞</text>';
      }
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">RSTP 亚秒级收敛与端口防护</text>' + body + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C6-1 实验：lab-core-6-1-rstp */
  regLab("lab-core-6-1-rstp", function (containerEl, onAllMissionsDone) {
    var s = { ep: false, bpdu: false, root: false, fired: false };
    var fb = "优化办公楼 RSTP 接入网：让员工插线秒通，同时防住私接小交换机和误抢根桥！";
    var cls = "";
    function check() {
      if (s.ep && s.bpdu && s.root && !s.fired) {
        s.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：在接电脑口开启 `stp edged-port enable`", done: s.ep },
        { text: "任务 2：开启 `stp bpdu-protection` 防员工私接小交换机", done: s.bpdu },
        { text: "任务 3：在核心根桥下联**指定口**开启 `stp root-protection`", done: s.root }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
        '<button type="button" class="btn-dark" data-a="ep">① 接电脑口开启 edged-port</button>' +
        '<button type="button" class="btn-dark" data-a="bpdu">② 开启全局 bpdu-protection</button>' +
        '<button type="button" class="btn-dark" data-a="root-ok">③ 核心指定口开启 root-protection</button>' +
        '<button type="button" class="btn-dark" data-a="root-bad">误选：在接入 Root 根口开 root-protection</button>' +
        '</div>' +
        '<div class="lab-feedback ' + cls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-a="ep"]', "click", function () { s.ep = true; fb = "✅ 员工电脑插网线秒通，拔插不再冲刷全网 MAC 表！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="bpdu"]', "click", function () { s.bpdu = true; fb = "✅ 边缘口已上护盾，收到异常 BPDU 将自动 Error-Down 阻断！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="root-ok"]', "click", function () { s.root = true; fb = "✅ 全部完成！核心根桥指定口牢牢锁住，下联再也抢不走根桥！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="root-bad"]', "click", function () { fb = "⚠️ 排障：根保护只能配在根桥面向下联的指定端口（Designated Port）上，不能配在 Root 根口！"; cls = "warn"; render(); });
    }
    render();
  });

  /* ========================================================================
   * C6-2 图解：viz-core-6-2-mstp（5 步）
   * ======================================================================== */
  regViz("viz-core-6-2-mstp", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 单树右线吃灰", explain: "<strong>RSTP 的遗憾：</strong>只有一棵树，所有 VLAN 都挤左光纤，右光纤常年闲置吃灰！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 域三要素一致", explain: "<strong>同域铁律：</strong>SW1/SW2/SW3 的 <code>region-name</code>、<code>revision-level</code>、VLAN-实例映射表必须一字不差！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 实例分流", explain: "<strong>双线跑满：</strong>Instance 1（VLAN 10）选 SW1 做根走左线；Instance 2（VLAN 20）选 SW2 做根走右线！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. active 激活", explain: "<strong>别忘灵魂命令：</strong>敲完域配置一定要执行 <code>active region-configuration</code> 才能真正生效！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 左断右兜底", explain: "<strong>故障互备：</strong>左光纤挖断时，VLAN 10 秒级借右光纤绕行，业务零中断！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var topo =
        '<rect x="145" y="65" width="140" height="52" rx="10" fill="#1e40af" stroke="#60a5fa" stroke-width="2"/><text x="215" y="88" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">SW1 左核</text><text x="215" y="106" text-anchor="middle" fill="#bfdbfe" font-size="10">I1 主根 / I2 备根</text>' +
        '<rect x="475" y="65" width="140" height="52" rx="10" fill="#166534" stroke="#4ade80" stroke-width="2"/><text x="545" y="88" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">SW2 右核</text><text x="545" y="106" text-anchor="middle" fill="#bbf7d0" font-size="10">I2 主根 / I1 备根</text>' +
        '<rect x="305" y="172" width="150" height="50" rx="10" fill="#334155" stroke="#facc15" stroke-width="2"/><text x="380" y="201" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="700">SW3 接入</text>' +
        '<line x1="285" y1="91" x2="475" y2="91" stroke="#64748b" stroke-width="2.5"/>';
      var links = "";
      if (cur === 0) {
        links = '<line x1="215" y1="117" x2="345" y2="172" stroke="#38bdf8" stroke-width="4"/><text x="235" y="155" fill="#7dd3fc" font-size="11" font-weight="700">全挤左线</text>' +
          '<line x1="545" y1="117" x2="415" y2="172" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6,5"/><text x="500" y="155" fill="#fca5a5" font-size="11" font-weight="700">✖ 阻塞吃灰</text>';
      } else if (cur === 1) {
        links = '<line x1="215" y1="117" x2="345" y2="172" stroke="#94a3b8" stroke-width="2"/><line x1="545" y1="117" x2="415" y2="172" stroke="#94a3b8" stroke-width="2"/>' +
          '<rect x="260" y="122" width="240" height="36" rx="8" fill="#1e293b" stroke="#facc15"/><text x="380" y="144" text-anchor="middle" fill="#fde047" font-size="11" font-weight="700">域名 + 修订号 + 映射表 一致</text>';
      } else if (cur === 2 || cur === 3) {
        links = '<line x1="215" y1="117" x2="345" y2="172" stroke="#60a5fa" stroke-width="4"/><text x="215" y="155" fill="#93c5fd" font-size="11" font-weight="700">VLAN 10 (I1)</text>' +
          '<line x1="545" y1="117" x2="415" y2="172" stroke="#4ade80" stroke-width="4"/><text x="495" y="155" fill="#86efac" font-size="11" font-weight="700">VLAN 20 (I2)</text>' +
          (cur === 3 ? '<rect x="265" y="125" width="230" height="30" rx="8" fill="#064e3b" stroke="#22c55e"/><text x="380" y="144" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="700">✔ active region-configuration</text>' : "");
      } else {
        links = '<line x1="215" y1="117" x2="345" y2="172" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5,5"/><text x="235" y="155" fill="#fca5a5" font-size="11" font-weight="700">✖ 左光纤中断</text>' +
          '<line x1="545" y1="117" x2="415" y2="172" stroke="#facc15" stroke-width="4"/><text x="488" y="155" fill="#fde047" font-size="11" font-weight="700">VLAN 10+20 绕右</text>';
      }
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">MSTP 多实例双上行负载分担</text>' + topo + links + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C6-2 实验：lab-core-6-2-mstp */
  regLab("lab-core-6-2-mstp", function (containerEl, onAllMissionsDone) {
    var s = { rev: false, active: false, root: false, fired: false };
    var fb = "SW3 与双核心域分裂且没有负载分担！按任务清单完成 MSTP 调优。";
    var cls = "";
    function check() {
      if (s.rev && s.active && s.root && !s.fired) {
        s.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：将 SW3 的 `revision-level` 统一改为 `1`（对齐 SW1/SW2）", done: s.rev },
        { text: "任务 2：执行 `active region-configuration` 激活域配置", done: s.active },
        { text: "任务 3：让 SW1 做 I1 主根、SW2 做 I2 主根，交叉负载均衡", done: s.root }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
        '<button type="button" class="btn-dark" data-a="rev">① revision-level 改为 1</button>' +
        '<button type="button" class="btn-dark" data-a="active">② 执行 active region-configuration</button>' +
        '<button type="button" class="btn-dark" data-a="root-ok">③ SW1 主 I1 / SW2 主 I2</button>' +
        '<button type="button" class="btn-dark" data-a="root-bad">误选：SW1 同时做 I1 和 I2 主根</button>' +
        '</div>' +
        '<div class="lab-feedback ' + cls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-a="rev"]', "click", function () { s.rev = true; fb = "✅ 三台交换机的域名、修订级别、映射表终于完全一致！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="active"]', "click", function () { s.active = true; fb = "✅ 域配置已激活生效，不再躺在草稿箱里！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="root-ok"]', "click", function () { s.root = true; fb = "✅ 全部完成！VLAN 10 走左线、VLAN 20 走右线，双上行 100% 跑满！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="root-bad"]', "click", function () { fb = "⚠️ 排障：SW1 全包主根会让右边光纤再次吃灰，无法负载均衡！"; cls = "warn"; render(); });
    }
    render();
  });

  /* ========================================================================
   * C6-3 图解：viz-core-6-3-istack-css（5 步）
   * ======================================================================== */
  regViz("viz-core-6-3-istack-css", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 物理双核", explain: "<strong>合体前：</strong>两台独立核心交换机 SW1、SW2 各自为政，和下联 SW3 组成二层三角环路。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 堆叠合体", explain: "<strong>iStack / CSS：</strong>插上专用高速堆叠线，两台物理机<strong>逻辑合体成 1 台大交换机</strong>（Master + Standby）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 免 STP 聚合", explain: "<strong>跨设备 Eth-Trunk：</strong>两根上行光纤捆成逻辑上的一条双倍宽直线，<strong>彻底消灭环路、带宽叠加！</strong>" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 脑裂危机", explain: "<strong>极端故障：</strong>如果专用堆叠线意外断裂，两边都自称 Master，发生可怕的<strong>双主脑裂（IP/MAC 冲突）</strong>！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. MAD 救援", explain: "<strong>防脑裂保险：</strong><code>MAD 多主检测</code>毫秒揪出双主，自动关闭失败方业务口，保住全公司业务不断！" }
    ];
    var cur = 0;
    function draw() {
      var bg = '<rect x="0" y="0" width="760" height="250" rx="14" fill="#0f172a"/>';
      var merged = cur >= 1 && cur <= 2;
      var box = merged
        ? '<rect x="135" y="55" width="490" height="80" rx="14" fill="#064e3b" stroke="#22c55e" stroke-width="2.5" stroke-dasharray="8,4"/><text x="380" y="72" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">逻辑 1 台超级核心（单一管理 IP）</text>'
        : "";
      var sw1 = '<rect x="160" y="80" width="145" height="46" rx="8" fill="#1e40af" stroke="#60a5fa" stroke-width="2"/><text x="232" y="108" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">' + (cur === 3 ? "SW1: Master!" : (merged ? "SW1: Master" : "SW1 核心")) + '</text>';
      var sw2 = '<rect x="455" y="80" width="145" height="46" rx="8" fill="' + (cur === 4 ? "#475569" : (cur === 3 ? "#7f1d1d" : "#166534")) + '" stroke="' + (cur === 3 ? "#ef4444" : "#4ade80") + '" stroke-width="2"/><text x="527" y="108" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">' + (cur === 3 ? "SW2: Master!" : (cur === 4 ? "SW2: 业务口已关" : (merged ? "SW2: Standby" : "SW2 核心"))) + '</text>';
      var stackLine = cur === 0 ? "" :
        '<line x1="305" y1="103" x2="455" y2="103" stroke="' + (cur >= 3 ? "#ef4444" : "#facc15") + '" stroke-width="4"' + (cur >= 3 ? ' stroke-dasharray="6,6"' : "") + '/>' +
        '<text x="380" y="96" text-anchor="middle" fill="' + (cur >= 3 ? "#fca5a5" : "#fde047") + '" font-size="10" font-weight="700">' + (cur >= 3 ? "✖ 堆叠线断裂" : "专用堆叠线") + '</text>';
      var sw3 = '<rect x="305" y="176" width="150" height="46" rx="10" fill="#334155" stroke="#94a3b8" stroke-width="2"/><text x="380" y="204" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">SW3 接入交换机</text>';
      var uplinks = '<line x1="232" y1="126" x2="345" y2="176" stroke="#38bdf8" stroke-width="' + (cur === 2 ? "5" : "2.5") + '"/>' +
        '<line x1="527" y1="126" x2="415" y2="176" stroke="' + (cur === 4 ? "#64748b" : "#38bdf8") + '" stroke-width="' + (cur === 2 ? "5" : "2.5") + '"' + (cur === 4 ? ' stroke-dasharray="5,5"' : "") + '/>';
      var note = cur === 2
        ? '<rect x="275" y="142" width="210" height="24" rx="6" fill="#064e3b" stroke="#22c55e"/><text x="380" y="158" text-anchor="middle" fill="#bbf7d0" font-size="11" font-weight="700">跨设备 Eth-Trunk · 零环路!</text>'
        : (cur === 4 ? '<rect x="280" y="142" width="200" height="24" rx="6" fill="#1e293b" stroke="#facc15"/><text x="380" y="158" text-anchor="middle" fill="#fde047" font-size="11" font-weight="700">✔ MAD 检测护住 SW1 业务</text>' : "");
      var svg = '<svg class="viz-svg" viewBox="0 0 760 250">' + bg + '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">iStack / CSS 堆叠合体与 MAD 防脑裂</text>' + box + sw1 + sw2 + stackLine + uplinks + sw3 + note + "</svg>";
      renderVizShell(containerEl, steps, cur, svg, function (n) { cur = n; draw(); });
    }
    draw();
  });

  /* C6-3 实验：lab-core-6-3-istack-css */
  regLab("lab-core-6-3-istack-css", function (containerEl, onAllMissionsDone) {
    var s = { prio: false, trunk: false, mad: false, fired: false };
    var fb = "把双核心升级成 iStack 堆叠集群，并做好“剪断堆叠线”的防脑裂保险！";
    var cls = "";
    function check() {
      if (s.prio && s.trunk && s.mad && !s.fired) {
        s.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }
    function render() {
      var missions = [
        { text: "任务 1：提高 SW1 堆叠优先级（`200`）确保当选 Master（注意**越大越优**）", done: s.prio },
        { text: "任务 2：把 SW3 上行双光纤捆成跨设备 `Eth-Trunk` 消除环路", done: s.trunk },
        { text: "任务 3：开启 `MAD` 多主检测防止堆叠线断掉引发脑裂", done: s.mad }
      ];
      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
        '<button type="button" class="btn-dark" data-a="prio-ok">① SW1 堆叠优先级设为 200</button>' +
        '<button type="button" class="btn-dark" data-a="prio-bad">误选：按 STP 习惯设为 0</button>' +
        '<button type="button" class="btn-dark" data-a="trunk">② 捆绑跨设备 Eth-Trunk</button>' +
        '<button type="button" class="btn-dark" data-a="mad">③ 开启 MAD 多主检测</button>' +
        '</div>' +
        '<div class="lab-feedback ' + cls + '" style="margin-top:12px;">' + fb + "</div>";
      onEl(containerEl, '[data-a="prio-ok"]', "click", function () { s.prio = true; fb = "✅ SW1 优先级 200 > 默认 100，稳稳当选堆叠 Master！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="prio-bad"]', "click", function () { fb = "⚠️ 排障：堆叠优先级和 STP 相反，是越大越优先！设 0 反而抢不到 Master。"; cls = "warn"; render(); });
      onEl(containerEl, '[data-a="trunk"]', "click", function () { s.trunk = true; fb = "✅ 跨设备 Eth-Trunk 成立，物理三角变逻辑直线，双线带宽翻倍！"; cls = "ok"; check(); render(); });
      onEl(containerEl, '[data-a="mad"]', "click", function () { s.mad = true; fb = "✅ 全部完成！即便堆叠线意外断开，MAD 也能毫秒揪出双主并护住业务！"; cls = "ok"; check(); render(); });
    }
    render();
  });
})();
