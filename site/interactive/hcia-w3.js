/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 4/5/6 章（WP-03）互动组件（4-1 ~ 6-2）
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

  function bindSelects(containerEl, st, onPick) {
    var sels = containerEl.querySelectorAll("select[data-k]");
    var i;
    for (i = 0; i < sels.length; i++) {
      (function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k");
          st[k] = sel.value;
          onPick(k, sel.value);
        });
      })(sels[i]);
    }
  }

  /* ========================================================================
   * 4-1：ACL 访问控制列表（基本 vs 高级、顺序陷阱、通配符掩码）
   * ======================================================================== */
  regViz("viz-hcia-4-1-acl", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 痛点场景", banner: "访客 Wi-Fi 与财务服务器全通，急需精准拦截 445 端口！", explain: "<strong>为什么不能用基本 ACL？</strong>如果用 2000 只拦源 IP <code>192.168.20.0/24</code>，访客连百度也断了！必须上<strong>高级 ACL 3000</strong> 查五元组。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 通配符核对", banner: "通配符 0 严格比对，1 (255) 随便不限！", explain: "<strong>核对公式：</strong><code>192.168.20.0 0.0.0.255</code> 抓住整个访客 /24；<code>10.0.10.10 0</code> 精确锁死单台财务服务器。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 顺序踩坑", banner: "危险！若 rule 5 写成 permit ip，rule 10 永久作废！", explain: "<strong>新手头号大坑：</strong>ACL 从小编号到大编号逐条比对、<strong>命中第一条即停</strong>。先放行一切会导致后面拦截根本不被读取！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 拦截违规", banner: "正确顺序：rule 5 deny 放前面 → 访客摸 445 当场拦死！", explain: "<strong>精准拦截：</strong>访客访问 <code>10.0.10.10:445</code> 率先撞上 <code>rule 5 deny</code>，数据包在靠近源端的入方向立刻丢弃！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 正常放行", banner: "访客刷网页 443 → 跳过 rule 5 → 命中 rule 10 permit！", explain: "<strong>业务两不误：</strong>访客访问百度 HTTPS 443 不符合 <code>rule 5</code>，顺着往下命中 <code>rule 10 permit ip</code>，丝滑畅游互联网！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var r5Bad = current === 2;
      var rule1Fill = r5Bad ? "#064e3b" : "#7f1d1d";
      var rule1Text = r5Bad ? "rule 5: permit ip  ← 先撞上直接放行!" : "rule 5: deny tcp 访客→财务:445";
      var rule2Text = r5Bad ? "rule 10: deny 财务:445 (永远读不到!)" : "rule 10: permit ip (兜底放行其他)";
      var rule2Fill = r5Bad ? "#334155" : "#064e3b";
      var resultText = current === 0 ? "未挂 ACL：访客能直接摸到财务 445 端口" : current === 1 ? "0 = 严查，255 = 任意（0.0.0.255 抓整段 /24）" : current === 2 ? "漏洞！访客摸财务 445 居然顺利通过！" : current === 3 ? "成功拦截！DROP 财务 445 违规包" : "成功放行！访客刷网页 443 畅通无阻";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="ACL自上而下匹配与顺序对比图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="30" y="88" width="160" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="110" y="116" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📱 访客 Wi-Fi</text>' +
        '<text x="110" y="138" text-anchor="middle" fill="#7dd3fc" font-size="10.5">192.168.20.0/24</text>' +
        '<line x1="190" y1="124" x2="236" y2="124" stroke="' + (current === 3 ? "#ef4444" : "#38bdf8") + '" stroke-width="3.2" />' +
        '<rect x="236" y="64" width="292" height="122" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="382" y="86" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">🛡️ 高级 ACL 3000（按编号从小到大）</text>' +
        '<rect x="252" y="96" width="260" height="34" rx="7" fill="' + rule1Fill + '" stroke="' + (r5Bad ? "#10b981" : "#f87171") + '" />' +
        '<text x="382" y="117" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' + escapeHtml(rule1Text) + "</text>" +
        '<rect x="252" y="138" width="260" height="34" rx="7" fill="' + rule2Fill + '" stroke="' + (r5Bad ? "#64748b" : "#34d399") + '" />' +
        '<text x="382" y="159" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' + escapeHtml(rule2Text) + "</text>" +
        '<line x1="528" y1="108" x2="574" y2="96" stroke="' + (current === 3 ? "#ef4444" : "#f59e0b") + '" stroke-width="2.8" stroke-dasharray="' + (current === 3 ? "5 4" : "none") + '" />' +
        '<line x1="528" y1="148" x2="574" y2="154" stroke="' + (current >= 4 ? "#10b981" : "#64748b") + '" stroke-width="2.8" />' +
        '<rect x="574" y="68" width="156" height="48" rx="8" fill="#1e293b" stroke="#f87171" />' +
        '<text x="652" y="89" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">🔒 财务 10.0.10.10</text>' +
        '<text x="652" y="105" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (current === 3 ? "TCP 445 ❌ 已拦截" : "TCP 445 端口") + "</text>" +
        '<rect x="574" y="130" width="156" height="48" rx="8" fill="#1e293b" stroke="#10b981" />' +
        '<text x="652" y="151" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">🌍 外网网页</text>' +
        '<text x="652" y="167" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (current >= 4 ? "TCP 443 ✅ 放行" : "TCP 443 端口") + "</text>" +
        '<rect x="120" y="202" width="520" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="221" text-anchor="middle" fill="#fde68a" font-size="11.6" font-weight="700">' + escapeHtml(resultText) + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-4-1-acl", function (containerEl, onDone) {
    var st = { aclType: "", wildcard: "", order: "", dir: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：选择能匹配目的 IP 与 TCP `445` 端口的 ACL 类型", done: st.aclType === "3000" },
        { text: "任务 2：填写匹配整个访客 `/24` 网段的通配符掩码", done: st.wildcard === "0.0.0.255" },
        { text: "任务 3：排好规则顺序（先 `deny` 财务 445，再 `permit ip`）", done: st.order === "deny-first" },
        { text: "任务 4：在访客网关接口选择正确的 `traffic-filter` 方向", done: st.dir === "inbound" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done && ms[3].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>ACL 编号类型</h4><select data-k="aclType"><option value="">请选择...</option><option value="2000"' + (st.aclType === "2000" ? " selected" : "") + '>基本 ACL 2000</option><option value="3000"' + (st.aclType === "3000" ? " selected" : "") + '>高级 ACL 3000</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>访客 192.168.20.0 通配符</h4><select data-k="wildcard"><option value="">请选择...</option><option value="255.255.255.0"' + (st.wildcard === "255.255.255.0" ? " selected" : "") + '>255.255.255.0</option><option value="0.0.0.0"' + (st.wildcard === "0.0.0.0" ? " selected" : "") + '>0.0.0.0</option><option value="0.0.0.255"' + (st.wildcard === "0.0.0.255" ? " selected" : "") + '>0.0.0.255</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>rule 5 / rule 10 顺序</h4><select data-k="order"><option value="">请选择...</option><option value="permit-first"' + (st.order === "permit-first" ? " selected" : "") + '>rule 5 permit → rule 10 deny</option><option value="deny-first"' + (st.order === "deny-first" ? " selected" : "") + '>rule 5 deny 445 → rule 10 permit ip</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>访客网关挂载方向</h4><select data-k="dir"><option value="">请选择...</option><option value="inbound"' + (st.dir === "inbound" ? " selected" : "") + '>inbound（收包入方向）</option><option value="outbound"' + (st.dir === "outbound" ? " selected" : "") + '>outbound（发包出方向）</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次配置 4 项 ACL 参数，试试把 rule 顺序配反看看系统怎么报警！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>访客摸财务 445 当场拦截，刷百度 443 丝滑放行！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "aclType") { st.tone = v === "3000" ? "ok" : "warn"; st.msg = v === "3000" ? "✅ 正确！高级 ACL 3000 才能同时核对源/目 IP、TCP 与 445 端口。" : "⚠️ 基本 ACL 2000 只看源 IP，挂上后访客连外网网页都上不了！"; }
        if (k === "wildcard") { st.tone = v === "0.0.0.255" ? "ok" : "warn"; st.msg = v === "0.0.0.255" ? "✅ 正确！0 严格比对前三段，255 忽略最后一段整段匹配 /24。" : v === "255.255.255.0" ? "⚠️ 写反啦！那是普通子网掩码，ACL 通配符要用反掩码 0.0.0.255。" : "⚠️ 0.0.0.0 只会匹配 192.168.20.0 单个地址，拦不住访客电脑！"; }
        if (k === "order") { st.tone = v === "deny-first" ? "ok" : "warn"; st.msg = v === "deny-first" ? "✅ 正确！精准 deny 放小编号，兜底 permit 放大编号。" : "🚨 漏洞！先写 rule 5 permit ip 会命中即停，访客直接穿过防线摸到财务库！"; }
        if (k === "dir") { st.tone = v === "inbound" ? "ok" : "warn"; st.msg = v === "inbound" ? "✅ 正确！访客流量正走进路由器网关口，挂 inbound 第一时间拦截。" : "⚠️ 方向反啦！outbound 是路由器往访客发回包的方向。"; }
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 4-2：NAT（Easy IP 与 NAT Server）
   * ======================================================================== */
  regViz("viz-hcia-4-2-nat", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 私网被拒", banner: "私网 192.168.10.5 直接出门，运营商直接丢掉！", explain: "<strong>为什么必须 NAT？</strong>私网 IP 全世界大家都在重复用，互联网公网路由器根本没有回程路由，必须换合法公网 IP。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. Easy IP 改写", banner: "出门换上公网口 IP + 临时端口，并记会话表！", explain: "<strong>Easy IP：</strong><code>192.168.10.5:49152</code> 被改写成 <code>203.0.113.1:1024</code>，路由器内存登记这张对照表。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 回包还原", banner: "百度回包找 :1024 → 查表还原送回张三电脑！", explain: "<strong>端口不串线：</strong>即便 200 位员工同时上网，每人占一个不同临时端口，回包一查会话表各回各家。" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 外网被挡", banner: "外部客户主动访问公网 :80，会话表里没记录被拒！", explain: "<strong>痛点出现：</strong>Easy IP 只管“内网主动出门”，外部客户主动敲门访问官网时默认会被挡在门外。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. NAT Server", banner: "NAT Server 固定映射 :80 → 内网官网 10.0.10.20:80！", explain: "<strong>安全接客：</strong>只开放指定的 80 号接待窗口转发到官网服务器，财务机等其他内网设备依然藏得严严实实！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var tableTxt = current === 0 ? "会话表：(空) 私网 IP 无法直出互联网" : current === 1 ? "会话表：192.168.10.5:49152 → 203.0.113.1:1024" : current === 2 ? "回包查表：203.0.113.1:1024 → 192.168.10.5:49152" : current === 3 ? "外网来访 :80 → 无映射记录 → DROP!" : "NAT Server：203.0.113.1:80 → 10.0.10.20:80 (官网)";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="NAT Easy IP 与 NAT Server 转换图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="30" y="70" width="168" height="48" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="114" y="91" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 员工 PC</text>' +
        '<text x="114" y="108" text-anchor="middle" fill="#93c5fd" font-size="10.2">192.168.10.5:49152</text>' +
        '<rect x="30" y="134" width="168" height="48" rx="8" fill="#1e293b" stroke="#10b981" />' +
        '<text x="114" y="155" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🖥️ 内网官网 Web</text>' +
        '<text x="114" y="172" text-anchor="middle" fill="#6ee7b7" font-size="10.2">10.0.10.20:80</text>' +
        '<line x1="198" y1="94" x2="278" y2="112" stroke="' + (current <= 2 ? "#38bdf8" : "#475569") + '" stroke-width="2.8" />' +
        '<line x1="198" y1="158" x2="278" y2="140" stroke="' + (current === 4 ? "#10b981" : "#475569") + '" stroke-width="2.8" />' +
        '<rect x="278" y="82" width="204" height="88" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2.2" />' +
        '<text x="380" y="110" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">🔀 出口路由器 R1</text>' +
        '<text x="380" y="132" text-anchor="middle" fill="#e2e8f0" font-size="10.6">GE0/0/1: 203.0.113.1</text>' +
        '<text x="380" y="154" text-anchor="middle" fill="#6ee7b7" font-size="10.2">' + (current >= 4 ? "NAT Server 端口映射开启" : "Easy IP 会话转换中") + "</text>" +
        '<line x1="482" y1="126" x2="564" y2="126" stroke="' + (current === 0 || current === 3 ? "#ef4444" : "#10b981") + '" stroke-width="3.2" stroke-dasharray="' + (current === 0 || current === 3 ? "5 4" : "none") + '" />' +
        '<rect x="564" y="88" width="166" height="76" rx="10" fill="#1e293b" stroke="#a78bfa" stroke-width="2" />' +
        '<text x="647" y="118" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">☁️ 互联网 / 客户</text>' +
        '<text x="647" y="140" text-anchor="middle" fill="#c4b5fd" font-size="10.2">' + (current >= 3 ? "访问 203.0.113.1:80" : "百度 110.242.68.66") + "</text>" +
        '<rect x="110" y="200" width="540" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="219" text-anchor="middle" fill="#fde68a" font-size="11.4" font-weight="700">' + escapeHtml(tableTxt) + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-4-2-nat", function (containerEl, onDone) {
    var st = { natMode: "", iface: "", mapping: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：为 80 名员工（仅 1 个动态公网 IP）选定最省钱的 NAT 模式", done: st.natMode === "easy-ip" },
        { text: "任务 2：把 `nat outbound 2000` 绑定在出口路由器的正确接口", done: st.iface === "wan" },
        { text: "任务 3：配置让外部客户访问内网官网 `10.0.10.20:80` 的映射规则", done: st.mapping === "nat-server" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>员工上网 NAT 模式</h4><select data-k="natMode"><option value="">请选择...</option><option value="static"' + (st.natMode === "static" ? " selected" : "") + '>静态 NAT（1 对 1）</option><option value="dynamic"' + (st.natMode === "dynamic" ? " selected" : "") + '>动态 NAT（no-pat）</option><option value="easy-ip"' + (st.natMode === "easy-ip" ? " selected" : "") + '>Easy IP（借用出接口 IP+端口）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>nat outbound 绑定接口</h4><select data-k="iface"><option value="">请选择...</option><option value="lan"' + (st.iface === "lan" ? " selected" : "") + '>内网口 GE0/0/0</option><option value="wan"' + (st.iface === "wan" ? " selected" : "") + '>外网出口 GE0/0/1</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>对外发布内网官网</h4><select data-k="mapping"><option value="">请选择...</option><option value="none"' + (st.mapping === "none" ? " selected" : "") + '>不配置映射，靠 Easy IP</option><option value="nat-server"' + (st.mapping === "nat-server" ? " selected" : "") + '>NAT Server（global 80 → inside 10.0.10.20:80）</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次为出口路由器配好 Easy IP 上网和 NAT Server 官网映射！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>80 名员工共用 1 个公网 IP 畅游外网，客户也能精准访问官网 80 端口！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "natMode") { st.tone = v === "easy-ip" ? "ok" : "warn"; st.msg = v === "easy-ip" ? "✅ 正确！Easy IP 无需额外买地址池，靠端口号即可带 80 人上网。" : "⚠️ 静态 NAT 和 no-pat 动态 NAT 都要消耗大量公网 IP，1 个 IP 根本不够分！"; }
        if (k === "iface") { st.tone = v === "wan" ? "ok" : "warn"; st.msg = v === "wan" ? "✅ 正确！NAT 转换要挂在连接公网的外网出口 GE0/0/1 上。" : "⚠️ 挂在内网口 GE0/0/0 会把方向搞反，数据包出不了公网！"; }
        if (k === "mapping") { st.tone = v === "nat-server" ? "ok" : "warn"; st.msg = v === "nat-server" ? "✅ 正确！NAT Server 为公网 80 端口开了专属接待窗口转发给官网。" : "⚠️ 外部客户是主动发起的新连接，Easy IP 会话表没记录会直接丢弃！"; }
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 4-3：AAA 认证、授权与计费
   * ======================================================================== */
  regViz("viz-hcia-4-3-aaa", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 共享密码风险", banner: "所有人共用一个超级密码，离职不改密、误删赖别人！", explain: "<strong>为什么上 AAA？</strong>没有一人一号就没有责任人，实习生手滑把核心口 <code>shutdown</code> 全公司跟着背锅。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. A1 认证", banner: "Authentication（认证）：你是谁？核对账号与密码！", explain: "<strong>第一道门禁：</strong>登录请求从 VTY 窗口进入 <code>[aaa]</code> 门卫室，先核验用户名和不可逆加密保存的密码。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. A2 授权", banner: "Authorization（授权）：主管 level 15 vs 实习生 level 1！", explain: "<strong>第二道门禁：</strong>实习生只拿到 <code>level 1</code>（监控级），能 <code>display</code> 查状态，敲 <code>system-view</code> 直接被拒！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. A3 计费", banner: "Accounting（计费）：记录登录时间与操作命令审计日志！", explain: "<strong>第三道门禁：</strong>谁在几点连进来、敲过哪些命令全部留痕，事后排查故障一目了然。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. VTY 绑定", banner: "别忘最后一步：user-interface vty 0 4 → authentication-mode aaa！", explain: "<strong>闭环生效：</strong>只有把 VTY 远程窗口绑上 AAA，远程登录才会真正走完认证 → 授权 → 计费三步曲！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="AAA认证授权计费流程图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="28" y="88" width="138" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="97" y="116" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">👨‍💻 运维登录</text>' +
        '<text x="97" y="138" text-anchor="middle" fill="#93c5fd" font-size="10.2">VTY 0 4 窗口</text>' +
        '<line x1="166" y1="124" x2="210" y2="124" stroke="#38bdf8" stroke-width="3" />' +
        '<rect x="210" y="78" width="140" height="92" rx="10" fill="' + (current === 1 ? "#1e3a8a" : "#0f172a") + '" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="280" y="108" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">A1 · 认证</text>' +
        '<text x="280" y="130" text-anchor="middle" fill="#e2e8f0" font-size="10.5">你是谁？</text>' +
        '<text x="280" y="150" text-anchor="middle" fill="#94a3b8" font-size="9.8">核对账号 + 密码</text>' +
        '<line x1="350" y1="124" x2="394" y2="124" stroke="#10b981" stroke-width="3" />' +
        '<rect x="394" y="78" width="140" height="92" rx="10" fill="' + (current === 2 ? "#065f46" : "#0f172a") + '" stroke="#10b981" stroke-width="2" />' +
        '<text x="464" y="108" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">A2 · 授权</text>' +
        '<text x="464" y="130" text-anchor="middle" fill="#e2e8f0" font-size="10.5">能干什么？</text>' +
        '<text x="464" y="150" text-anchor="middle" fill="#94a3b8" font-size="9.8">level 1 vs 15</text>' +
        '<line x1="534" y1="124" x2="578" y2="124" stroke="#f59e0b" stroke-width="3" />' +
        '<rect x="578" y="78" width="148" height="92" rx="10" fill="' + (current === 3 ? "#78350f" : "#0f172a") + '" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="652" y="108" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">A3 · 计费</text>' +
        '<text x="652" y="130" text-anchor="middle" fill="#e2e8f0" font-size="10.5">干了多久/啥？</text>' +
        '<text x="652" y="150" text-anchor="middle" fill="#94a3b8" font-size="9.8">审计日志追责</text>' +
        '<rect x="130" y="198" width="500" height="32" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#fde68a" font-size="11.4" font-weight="700">' + (current === 4 ? "VTY 绑定 authentication-mode aaa → 三道防线正式接管！" : "一人一号 + 最小权限原则（实习生只读，主管全权）") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-4-3-aaa", function (containerEl, onDone) {
    var st = { internLvl: "", svc: "", vtyMode: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：给只负责巡检查看状态的实习生分配安全权限级别", done: st.internLvl === "1" },
        { text: "任务 2：为运维账号指定加密远程登录 `service-type`", done: st.svc === "ssh" },
        { text: "任务 3：在 `user-interface vty 0 4` 下启用 AAA 认证模式", done: st.vtyMode === "aaa" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>实习生 privilege level</h4><select data-k="internLvl"><option value="">请选择...</option><option value="15"' + (st.internLvl === "15" ? " selected" : "") + '>level 15（最高管理员）</option><option value="1"' + (st.internLvl === "1" ? " selected" : "") + '>level 1（只读监控级）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>local-user service-type</h4><select data-k="svc"><option value="">请选择...</option><option value="telnet"' + (st.svc === "telnet" ? " selected" : "") + '>telnet（明文不安全）</option><option value="ssh"' + (st.svc === "ssh" ? " selected" : "") + '>ssh（加密安全）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>VTY authentication-mode</h4><select data-k="vtyMode"><option value="">请选择...</option><option value="password"' + (st.vtyMode === "password" ? " selected" : "") + '>password（共享单密码）</option><option value="aaa"' + (st.vtyMode === "aaa" ? " selected" : "") + '>aaa（一人一号+授权）</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次配置 3 项 AAA 门禁参数，让实习生只看不能删！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>AAA 一人一号、权限分级、VTY 联动全部就位！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "internLvl") { st.tone = v === "1" ? "ok" : "warn"; st.msg = v === "1" ? "✅ 正确！level 1 只能查看状态，防止实习生误删配置。" : "🚨 危险！给实习生 level 15 等于把保险柜万能钥匙交给他！"; }
        if (k === "svc") { st.tone = v === "ssh" ? "ok" : "warn"; st.msg = v === "ssh" ? "✅ 正确！允许走加密 SSH 通道登录。" : "⚠️ Telnet 明文裸奔，请改用加密的 ssh！"; }
        if (k === "vtyMode") { st.tone = v === "aaa" ? "ok" : "warn"; st.msg = v === "aaa" ? "✅ 正确！VTY 启用 authentication-mode aaa 后才能按个人账号查权限。" : "⚠️ password 模式所有人共用同一密码，无法区分是谁敲的命令！"; }
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 5-1：设备文件系统、save 防丢与 SSH/STelnet vs Telnet
   * ======================================================================== */
  regViz("viz-hcia-5-1-files-ssh", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 断电惨案", banner: "刚敲的命令只在 RAM 内存！不 save 一停电全没！", explain: "<strong>内存 vs 闪存：</strong><code>current-configuration</code> 存在易失内存里，虽然立刻生效，但掉电就清空！" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. save 存档", banner: "敲 save 写入 Flash 闪存保险柜，重启依然生效！", explain: "<strong>工程好习惯：</strong>下班前敲 <code>compare configuration</code> 核对差异，再执行 <code>save</code> 确认写入。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. Telnet 泄密", banner: "抓包视角：Telnet (TCP 23) 把管理员密码明文裸奔！", explain: "<strong>高危风险：</strong>黑客在局域网开 Wireshark 就能一字不差看到你敲的账号 <code>admin</code> 和密码！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. SSH 加密", banner: "STelnet (TCP 22) 加密隧道：抓包全是随机天书乱码！", explain: "<strong>V2.0 标配：</strong>开启 <code>stelnet server enable</code> 并锁死 VTY <code>protocol inbound ssh</code>，彻底封杀 Telnet！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. SFTP 备份", banner: "SFTP (复用 TCP 22) 给固件和配置备份穿上装甲车！", explain: "<strong>安全搬运：</strong>升级系统前先 <code>dir</code> 查空间，再用加密 SFTP 上传 <code>.cc</code> 固件包或导出备份。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var isLeak = current === 2;
      var packetTxt = isLeak ? "抓包明文：user=admin pwd=Huawei@123" : current >= 3 ? "抓包密文：9f#A2x!7q@L0$mZ8..." : current === 0 ? "RAM(掉电丢) ⚠️ 未执行 save!" : "Flash(保险柜) ✅ 配置已安全保存!";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Telnet明文与SSH加密及save保存对比图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="34" y="82" width="160" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="114" y="114" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 运维电脑</text>' +
        '<text x="114" y="138" text-anchor="middle" fill="#93c5fd" font-size="10.4">' + (isLeak ? "Telnet 客户端" : current >= 3 ? "STelnet / SFTP" : "Console / 管理口") + "</text>" +
        '<line x1="194" y1="123" x2="564" y2="123" stroke="' + (isLeak ? "#ef4444" : "#10b981") + '" stroke-width="' + (current >= 3 ? "7" : "3.5") + '" stroke-dasharray="' + (isLeak ? "6 4" : "none") + '" />' +
        '<rect x="242" y="96" width="276" height="54" rx="10" fill="' + (isLeak ? "#7f1d1d" : "#064e3b") + '" stroke="' + (isLeak ? "#f87171" : "#34d399") + '" stroke-width="2" />' +
        '<text x="380" y="119" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' + (isLeak ? "👁️ Wireshark 抓包：明文密码泄露!" : current >= 3 ? "🔒 TCP 22 加密隧道（防窃听）" : current === 0 ? "⚡ 断电演练：RAM 内存清空!" : "💾 Flash 闪存永久保存") + "</text>" +
        '<text x="380" y="139" text-anchor="middle" fill="#fde68a" font-size="10.2">' + escapeHtml(packetTxt) + "</text>" +
        '<rect x="564" y="82" width="162" height="82" rx="10" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="645" y="114" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🗄️ 核心交换机</text>' +
        '<text x="645" y="138" text-anchor="middle" fill="#fde68a" font-size="10.4">' + (current === 0 ? "未保存配置" : "已 save 存档") + "</text>" +
        '<rect x="130" y="198" width="500" height="32" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#fde68a" font-size="11.4" font-weight="700">' + (isLeak ? "立即弃用 TCP 23 Telnet，改用 TCP 22 STelnet / SSH！" : current >= 4 ? "SFTP / SCP 复用同一加密通道传输 .cc 固件与备份" : "运维铁律：改完必 save · 远程必 SSH") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-5-1-files-ssh", function (containerEl, onDone) {
    var st = { proto: "", fileTool: "", saved: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：在 `vty 0 4` 封杀明文 Telnet，只允许加密协议进入", done: st.proto === "ssh" },
        { text: "任务 2：选择安全加密的远程文件备份与固件上传工具", done: st.fileTool === "sftp" },
        { text: "任务 3：在 `<SW1>` 用户视图把配置写入 Flash 防止停电丢失", done: st.saved === "save" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>VTY protocol inbound</h4><select data-k="proto"><option value="">请选择...</option><option value="all"' + (st.proto === "all" ? " selected" : "") + '>all（仍放行 Telnet）</option><option value="ssh"' + (st.proto === "ssh" ? " selected" : "") + '>ssh（只准 STelnet/SSH）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>远程上传固件协议</h4><select data-k="fileTool"><option value="">请选择...</option><option value="tftp"' + (st.fileTool === "tftp" ? " selected" : "") + '>TFTP（UDP 69 明文）</option><option value="sftp"' + (st.fileTool === "sftp" ? " selected" : "") + '>SFTP（TCP 22 加密）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>断电重启前最后一步</h4><select data-k="saved"><option value="">请选择...</option><option value="reboot"' + (st.saved === "reboot" ? " selected" : "") + '>直接 reboot 重启生效</option><option value="save"' + (st.saved === "save" ? " selected" : "") + '>先敲 save 写入 Flash</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请完成 3 项安全加固与防丢存档操作！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>Telnet 已封杀、SFTP 安全通道就绪，模拟停电重启配置完好无损！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "proto") { st.tone = v === "ssh" ? "ok" : "warn"; st.msg = v === "ssh" ? "✅ 正确！protocol inbound ssh 彻底关死了明文 Telnet 大门。" : "🚨 风险！protocol inbound all 依然允许黑客用 Telnet 窃听密码。"; }
        if (k === "fileTool") { st.tone = v === "sftp" ? "ok" : "warn"; st.msg = v === "sftp" ? "✅ 正确！SFTP 复用 TCP 22 加密通道，传固件防篡改。" : "⚠️ TFTP 明文传输无加密无校验，不适合企业生产网！"; }
        if (k === "saved") { st.tone = v === "save" ? "ok" : "warn"; st.msg = v === "save" ? "✅ 正确！先 save 再重启，config 稳稳留在闪存里！" : "🚨 惨案！没 save 就重启，今晚敲的 100 行配置当场归零！"; }
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 6-1：WLAN 射频信道与 AC + 瘦 AP 架构
   * ======================================================================== */
  regViz("viz-hcia-6-1-wlan-arch", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 信道打架", banner: "3 个相邻 AP 全开 2.4G 信道 6 → 信号满格却卡爆！", explain: "<strong>同频干扰：</strong>2.4GHz 的 13 条信道彼此重叠，AP 都挤在 6 号就像三支施工队共用一个对讲频道吵架。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 1/6/11 错开", banner: "相邻 AP 改为 1 / 6 / 11 → 完全互不重叠！", explain: "<strong>黄金规划：</strong>2.4GHz 只有 <code>1、6、11</code> 三个完全不重叠信道，蜂窝错开立刻丝滑！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 5G 宽车道", banner: "高密度办公区主力优先接入 5GHz（信道多、速率快）！", explain: "<strong>扬长避短：</strong>5GHz 穿墙虽弱，但企业每几间房就有吸顶 AP，享受超多干净宽车道！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 胖 AP 困境", banner: "300 台家用胖 AP：改一次密码爬 300 次梯子！", explain: "<strong>规模失控：</strong>个体户模式适合家里 1 台路由，放到医院或商场立刻变成运维噩梦。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. AC + 瘦 AP", banner: "机房 AC 集中发令 → 300 个瘦 AP 一秒同步改密+漫游！", explain: "<strong>企业标配：</strong>所有 Wi-Fi 名称、密码、信道功率全在 AC 上配一遍，自动统一下发全楼！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var chLabels = current === 0 ? ["CH 6", "CH 6", "CH 6"] : ["CH 1", "CH 6", "CH 11"];
      var chColors = current === 0 ? ["#ef4444", "#ef4444", "#ef4444"] : ["#38bdf8", "#10b981", "#f59e0b"];
      var acBox = current >= 4
        ? '<rect x="275" y="152" width="210" height="36" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="2" />' +
          '<text x="380" y="174" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🧠 无线大脑 AC（集中下发）</text>' +
          '<line x1="150" y1="126" x2="310" y2="152" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3" />' +
          '<line x1="380" y1="126" x2="380" y2="152" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3" />' +
          '<line x1="610" y1="126" x2="450" y2="152" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3" />'
        : '<rect x="210" y="154" width="340" height="32" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="380" y="174" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' + (current === 3 ? "胖 AP 各自为战：300 个盒子要登 300 遍!" : current === 2 ? "5GHz：多条不重叠宽车道，办公主力首选" : current === 1 ? "1 / 6 / 11 互不干扰，空中车道清清爽爽" : "全部挤在信道 6，互相抢麦重传卡顿") + "</text>";
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="Wi-Fi信道规划与AC+瘦AP架构图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<circle cx="150" cy="96" r="46" fill="rgba(56,189,248,0.12)" stroke="' + chColors[0] + '" stroke-width="2.5" />' +
        '<text x="150" y="92" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">AP-1</text>' +
        '<text x="150" y="111" text-anchor="middle" fill="' + chColors[0] + '" font-size="11.5" font-weight="700">' + chLabels[0] + "</text>" +
        '<circle cx="380" cy="96" r="46" fill="rgba(16,185,129,0.12)" stroke="' + chColors[1] + '" stroke-width="2.5" />' +
        '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">AP-2</text>' +
        '<text x="380" y="111" text-anchor="middle" fill="' + chColors[1] + '" font-size="11.5" font-weight="700">' + chLabels[1] + "</text>" +
        '<circle cx="610" cy="96" r="46" fill="rgba(245,158,11,0.12)" stroke="' + chColors[2] + '" stroke-width="2.5" />' +
        '<text x="610" y="92" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">AP-3</text>' +
        '<text x="610" y="111" text-anchor="middle" fill="' + chColors[2] + '" font-size="11.5" font-weight="700">' + chLabels[2] + "</text>" +
        acBox +
        '<rect x="130" y="202" width="500" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="221" text-anchor="middle" fill="#fde68a" font-size="11.4" font-weight="700">' + (current >= 4 ? "AC + 瘦 AP：改一次密码全楼同步 · 跨楼层无缝漫游" : "牢记：2.4GHz 错开 1 / 6 / 11 · 高密办公优先 5GHz") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-6-1-wlan-arch", function (containerEl, onDone) {
    var st = { chPlan: "", band: "", arch: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：为走廊相邻 3 个 2.4GHz AP 选择互不重叠信道", done: st.chPlan === "1-6-11" },
        { text: "任务 2：为高密度办公区指定主力优先接入频段", done: st.band === "5g" },
        { text: "任务 3：为 200 点位办公楼拍板集中管控无线架构", done: st.arch === "ac-fit" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>3 个相邻 2.4G AP 信道</h4><select data-k="chPlan"><option value="">请选择...</option><option value="6-6-6"' + (st.chPlan === "6-6-6" ? " selected" : "") + '>全部用 6 / 6 / 6</option><option value="1-2-3"' + (st.chPlan === "1-2-3" ? " selected" : "") + '>挨着排 1 / 2 / 3</option><option value="1-6-11"' + (st.chPlan === "1-6-11" ? " selected" : "") + '>黄金错开 1 / 6 / 11</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>高密办公主力频段</h4><select data-k="band"><option value="">请选择...</option><option value="24g"' + (st.band === "24g" ? " selected" : "") + '>只用 2.4GHz</option><option value="5g"' + (st.band === "5g" ? " selected" : "") + '>优先 5GHz</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>200 点位组网架构</h4><select data-k="arch"><option value="">请选择...</option><option value="fat"' + (st.arch === "fat" ? " selected" : "") + '>200 台胖 AP 各自配</option><option value="ac-fit"' + (st.arch === "ac-fit" ? " selected" : "") + '>AC + 瘦 AP 集中管控</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次完成 3 项企业无线规划决策！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>信道不打架、5G 飞快跑、AC 一次改密全楼同步！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "chPlan") { st.tone = v === "1-6-11" ? "ok" : "warn"; st.msg = v === "1-6-11" ? "✅ 正确！1 / 6 / 11 是 2.4GHz 唯一完全互不重叠的三条信道。" : "⚠️ 6/6/6 同频撞车，1/2/3 依然严重邻频重叠，还是会卡！"; }
        if (k === "band") { st.tone = v === "5g" ? "ok" : "warn"; st.msg = v === "5g" ? "✅ 正确！5GHz 信道干净、速率高，适合高密度办公。" : "⚠️ 2.4GHz 车道太窄且易被蓝牙微波炉干扰。"; }
        if (k === "arch") { st.tone = v === "ac-fit" ? "ok" : "warn"; st.msg = v === "ac-fit" ? "✅ 正确！AC + 瘦 AP 才能统一管理 200 个点位并支持无缝漫游。" : "⚠️ 200 台胖 AP 改一次密码会让人崩溃，且漫游容易断线！"; }
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * 6-2：CAPWAP 隧道自动上线与直接/隧道转发
   * ======================================================================== */
  regViz("viz-hcia-6-2-capwap-forwarding", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. PoE+Option43", banner: "PoE 网线送电开机 + DHCP Option 43 告知 AC 地址！", explain: "<strong>跨网段找大脑：</strong>ARP 不能跨路由器，DHCP 下发 IP 时顺带通过 <code>Option 43</code> 把机房 AC 的 IP 塞给瘦 AP。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 控制隧道", banner: "建立 CAPWAP 控制隧道（UDP 5246）核验身份！", explain: "<strong>指挥专线：</strong>AC 核对 AP 的 MAC/SN 是否在白名单，建起安全的控制隧道管命令与告警。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 自动上线", banner: "下发 SSID/密码/VLAN → AP 变绿显示 nor！", explain: "<strong>正式营业：</strong>AP 零手工配置自动拉完参数，<code>display ap all</code> 状态变成 <code>nor (normal)</code>！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 直接转发", banner: "直接转发（本地）：流量在楼层交换机就近卸货！", explain: "<strong>办公主力首选：</strong>手机刷 4K 视频直接走楼层交换机去网关，不绕 AC，省带宽延迟低！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 隧道转发", banner: "隧道转发（集中）：打包进 UDP 5247 送回 AC 安检！", explain: "<strong>访客/高安全首选：</strong>业务数据全部封装回机房 AC 拆封做统一安检审计，AC 压力较大。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var isDirect = current === 3;
      var isTunnel = current === 4;
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="CAPWAP隧道上线与直接转发vs隧道转发图">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<rect x="30" y="84" width="142" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="101" y="114" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">📡 瘦 AP</text>' +
        '<text x="101" y="136" text-anchor="middle" fill="#6ee7b7" font-size="10.2">' + (current >= 2 ? "State: nor ✅" : "PoE 上电中…") + "</text>" +
        '<line x1="172" y1="120" x2="256" y2="120" stroke="#38bdf8" stroke-width="3.2" />' +
        '<rect x="256" y="84" width="186" height="72" rx="10" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="349" y="112" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">🔀 楼层 PoE 交换机</text>' +
        '<text x="349" y="134" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (isDirect ? "业务流量就近卸货!" : "供电 + 透传 CAPWAP") + "</text>" +
        '<line x1="442" y1="106" x2="554" y2="96" stroke="' + (isDirect ? "#10b981" : "#475569") + '" stroke-width="' + (isDirect ? "4" : "2") + '" />' +
        '<line x1="442" y1="136" x2="554" y2="152" stroke="' + (isTunnel ? "#f59e0b" : "#38bdf8") + '" stroke-width="' + (isTunnel ? "4.5" : "2.5") + '" stroke-dasharray="' + (current >= 1 ? "none" : "5 4") + '" />' +
        '<rect x="554" y="68" width="174" height="48" rx="8" fill="#1e293b" stroke="#10b981" />' +
        '<text x="641" y="90" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">🌐 业务网关 / 外网</text>' +
        '<text x="641" y="106" text-anchor="middle" fill="#cbd5e1" font-size="9.8">' + (isDirect ? "直接转发路径 ✅" : "正常出网出口") + "</text>" +
        '<rect x="554" y="128" width="174" height="52" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="2" />' +
        '<text x="641" y="150" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">🧠 无线大脑 AC</text>' +
        '<text x="641" y="168" text-anchor="middle" fill="#fde68a" font-size="9.6">' + (isTunnel ? "控制5246 + 数据5247" : "控制隧道 UDP 5246") + "</text>" +
        '<rect x="110" y="200" width="540" height="30" rx="8" fill="#020617" stroke="#334155" />' +
        '<text x="380" y="219" text-anchor="middle" fill="#fde68a" font-size="11.4" font-weight="700">' + (isDirect ? "直接转发：大流量不压垮 AC，办公区首选" : isTunnel ? "隧道转发：所有业务数据回 AC 集中安检，访客首选" : "跨网段上线必配：PoE 供电 + DHCP Option 43") + "</text>" +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  });

  regLab("lab-hcia-6-2-capwap-forwarding", function (containerEl, onDone) {
    var st = { opt43: "", officeFwd: "", guestFwd: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "任务 1：AP 与 AC 跨网段时，靠什么机制让新 AP 找到 AC 的 IP", done: st.opt43 === "option43" },
        { text: "任务 2：为大流量办公区 Wi-Fi 选定不压垮 AC 的转发模式", done: st.officeFwd === "direct" },
        { text: "任务 3：为需要回总部集中安检审计的访客 Wi-Fi 选定转发模式", done: st.guestFwd === "tunnel" }
      ];
      var allDone = ms[0].done && ms[1].done && ms[2].done;
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>跨网段发现 AC 机制</h4><select data-k="opt43"><option value="">请选择...</option><option value="arp"' + (st.opt43 === "arp" ? " selected" : "") + '>ARP 广播跨路由寻找</option><option value="option43"' + (st.opt43 === "option43" ? " selected" : "") + '>DHCP Option 43 下发 AC IP</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>办公区 Wi-Fi 转发模式</h4><select data-k="officeFwd"><option value="">请选择...</option><option value="direct"' + (st.officeFwd === "direct" ? " selected" : "") + '>direct-forward（直接转发）</option><option value="tunnel"' + (st.officeFwd === "tunnel" ? " selected" : "") + '>tunnel（隧道转发）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>访客 Wi-Fi 转发模式</h4><select data-k="guestFwd"><option value="">请选择...</option><option value="direct"' + (st.guestFwd === "direct" ? " selected" : "") + '>direct-forward（直接转发）</option><option value="tunnel"' + (st.guestFwd === "tunnel" ? " selected" : "") + '>tunnel（隧道转发）</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 请依次完成 AP 跨网段上线与两套 Wi-Fi 转发模式选型！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>AP 自动变绿 nor，办公直转低延迟、访客隧道集中安检！</div>' : "") +
        "</div></div>";
      bindSelects(containerEl, st, function (k, v) {
        if (k === "opt43") { st.tone = v === "option43" ? "ok" : "warn"; st.msg = v === "option43" ? "✅ 正确！DHCP Option 43 是跨三层网段告知 AP 关于 AC IP 的标准方案。" : "⚠️ ARP 广播出不了三层路由器，AP 会一直卡在 idle！"; }
        if (k === "officeFwd") { st.tone = v === "direct" ? "ok" : "warn"; st.msg = v === "direct" ? "✅ 正确！直接转发就近卸货，不会把大流量全塞回 AC。" : "⚠️ 办公大流量全走隧道转发容易把 AC 性能挤爆！"; }
        if (k === "guestFwd") { st.tone = v === "tunnel" ? "ok" : "warn"; st.msg = v === "tunnel" ? "✅ 正确！访客流量经 UDP 5247 回 AC 集中安检隔离最安全。" : "⚠️ 访客直接转发难以在 AC 上做统一的集中安检与审计！"; }
        render();
      });
    }
    render();
  });
})();
