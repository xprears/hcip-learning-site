/* 数通小白成长营 — 阶段一 HCIA-Datacom V2.0 第 1 章细粒度微课互动组件（1-1 ~ 1-4） */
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

  function renderVizShell(containerEl, steps, current, svg, onChange) {
    var s = steps[current];
    var btns = steps.map(function (st, idx) {
      return '<button type="button" class="btn-dark' + (idx === current ? " active" : "") + '" data-step="' + idx + '">' + escapeHtml(st.shortLabel) + "</button>";
    }).join("");
    containerEl.innerHTML =
      '<div class="viz-box"><div class="viz-stage">' + svg + '</div>' +
      '<div class="viz-caption-bar"><div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(s.badge) + "</span>" + s.explain + "</div>" +
      '<div class="viz-controls"><div class="viz-btn-group">' + btns + '</div><div class="viz-btn-group">' +
      '<button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + '>← 上一步</button>' +
      '<button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + '>下一步 →</button>' +
      "</div></div></div></div>";
    containerEl.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () { onChange(parseInt(b.getAttribute("data-step"), 10)); });
    });
    var prev = containerEl.querySelector('[data-act="prev"]');
    var next = containerEl.querySelector('[data-act="next"]');
    if (prev) prev.addEventListener("click", function () { if (current > 0) onChange(current - 1); });
    if (next) next.addEventListener("click", function () { if (current < steps.length - 1) onChange(current + 1); });
  }

  /* ========================================================================
   * 1-1：viz-hcia-mac-switch & lab-hcia-mac-switch
   * ======================================================================== */
  function mountVizHciaMacSwitch(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 刚开机空表", rows: [], banner: "SW1 刚通电，MAC 表是空白的", explain: "<strong>白纸一张：</strong>交换机 SW1 的 1/2/3 号口分别插着 A、B、C 三台电脑，刚通电时它的脑子（MAC 地址表）里一条记录都没有。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 记A + 泛洪", rows: ["MAC-A  →  1 号口 (300s)"], banner: "A → B：记下 A 在 1 口，不认识 B → 泛洪给 2、3 口！", explain: "<strong>第 1 帧（A 发给 B）：</strong>SW1 先瞄一眼源 MAC 把 <code>MAC-A → 1号口</code> 记下来；再查目的 <code>MAC-B</code> 发现表里没有 → <strong>泛洪</strong>给 2 号和 3 号口（绝不退回 1 口！）。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. B回包记B", rows: ["MAC-A  →  1 号口 (298s)", "MAC-B  →  2 号口 (300s)"], banner: "B → A：记下 B 在 2 口，查到 A 在 1 口 → 精准单播！", explain: "<strong>第 2 帧（B 回信给 A）：</strong>SW1 顺手记下 <code>MAC-B → 2号口</code>，再一查目的 <code>MAC-A</code> 就在 1 号口 → <strong>精准单播送达</strong>，3 号口的 C 完全不被打扰！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 静默单播", rows: ["MAC-A  →  1 号口 (300s)", "MAC-B  →  2 号口 (300s)"], banner: "A ↔ B 今后悄悄点对点传，300s 无活动自动老化", explain: "<strong>越用越聪明：</strong>之后 A 和 B 再聊多少 GB 文件，都只走 1 号↔2 号通道，3 号口安安静静！每一条记录都有 300 秒老化倒计时防止搬工位发错。" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 广域网 PPP", rows: ["专线两端只有唯一对手", "不用 48 位 MAC 地址!"], banner: "广域网点对点 PPP：LCP 建链 → PAP/CHAP 认证 → NCP 商 IP", explain: "<strong>对比广域网 PPP 专线：</strong>两台路由器一对一直连时不用找 MAC，直接走轻量的 <strong>PPP 三步</strong>（LCP → <code>CHAP</code> 加密认证比 <code>PAP</code> 明文更安全 → NCP/IPCP 协商 IP）！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var rowsSvg = s.rows.length
        ? s.rows.map(function (r, i) {
            return '<text x="466" y="' + (152 + i * 24) + '" fill="#a7f3d0" font-size="12" font-weight="700">' + escapeHtml(r) + "</text>";
          }).join("")
        : '<text x="466" y="160" fill="#94a3b8" font-size="12">（当前为空表）</text>';
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 236" role="img" aria-label="交换机自学习MAC地址表动画">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e3a8a"/><text x="380" y="34" text-anchor="middle" fill="#e0f2fe" font-size="12.5" font-weight="700">' + escapeHtml(s.banner) + "</text>" +
        '<line x1="150" y1="90" x2="265" y2="132" stroke="' + (current === 1 || current === 2 || current === 3 ? "#38bdf8" : "#475569") + '" stroke-width="3"/>' +
        '<line x1="150" y1="145" x2="265" y2="145" stroke="' + (current === 1 || current === 2 || current === 3 ? "#10b981" : "#475569") + '" stroke-width="3"/>' +
        '<line x1="150" y1="200" x2="265" y2="158" stroke="' + (current === 1 ? "#f59e0b" : "#475569") + '" stroke-width="3" ' + (current === 1 ? 'stroke-dasharray="6 3"' : "") + "/>" +
        '<rect x="24" y="68" width="126" height="42" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="87" y="93" text-anchor="middle" fill="#fff" font-size="12">💻 A (MAC-A)</text>' +
        '<rect x="24" y="124" width="126" height="42" rx="8" fill="#1e293b" stroke="#10b981"/><text x="87" y="149" text-anchor="middle" fill="#fff" font-size="12">💻 B (MAC-B)</text>' +
        '<rect x="24" y="180" width="126" height="42" rx="8" fill="#1e293b" stroke="#64748b"/><text x="87" y="205" text-anchor="middle" fill="#cbd5e1" font-size="12">💻 C (MAC-C)</text>' +
        '<rect x="265" y="102" width="142" height="86" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<text x="336" y="138" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 SW1</text>' +
        '<text x="336" y="160" text-anchor="middle" fill="#93c5fd" font-size="11">1口:A | 2口:B | 3口:C</text>' +
        '<rect x="444" y="92" width="294" height="114" rx="12" fill="#020617" stroke="#10b981" stroke-width="1.8"/>' +
        '<text x="466" y="118" fill="#fde68a" font-size="12.5" font-weight="700">' + (current === 4 ? "🔗 PPP 专线状态" : "📒 SW1 的 MAC 地址表") + "</text>" +
        rowsSvg +
        "</svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabHciaMacSwitch(containerEl, onDone) {
    var st = { r1Learn: "", r1Act: "", r2Act: "", r3Act: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "回合 1（空表）：A 从 1 口发给未知 B → 先学源 MAC 并选对转发动作", done: st.r1Learn === "A->1" && st.r1Act === "flood" },
        { text: "回合 2（已记住 A 在 1 口）：B 从 2 口回信给 A → 选对动作", done: st.r2Act === "unicast1" },
        { text: "回合 3：收到全 F 广播帧 `FF-FF-FF-FF-FF-FF` → 选对动作", done: st.r3Act === "flood" }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>回合 1① 记哪条源 MAC？</h4><select data-k="r1Learn"><option value="">请选择...</option><option value="A->1"' + (st.r1Learn === "A->1" ? " selected" : "") + '>MAC-A → 1 号口</option><option value="B->1"' + (st.r1Learn === "B->1" ? " selected" : "") + '>MAC-B → 1 号口</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>回合 1② 不认识 B 怎么办？</h4><select data-k="r1Act"><option value="">请选择...</option><option value="drop"' + (st.r1Act === "drop" ? " selected" : "") + '>直接丢弃</option><option value="flood"' + (st.r1Act === "flood" ? " selected" : "") + '>泛洪给 2、3 口</option><option value="back"' + (st.r1Act === "back" ? " selected" : "") + '>原路退回 1 口</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>回合 2：B 回给 A（表里已有 A→1口）</h4><select data-k="r2Act"><option value="">请选择...</option><option value="flood"' + (st.r2Act === "flood" ? " selected" : "") + '>继续泛洪吵全屋</option><option value="unicast1"' + (st.r2Act === "unicast1" ? " selected" : "") + '>精准单播只发 1 口</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>回合 3：收到 FF-FF-FF-FF-FF-FF</h4><select data-k="r3Act"><option value="">请选择...</option><option value="flood"' + (st.r3Act === "flood" ? " selected" : "") + '>除进门口外全员泛洪</option><option value="drop"' + (st.r3Act === "drop" ? " selected" : "") + '>当坏帧丢掉</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 你现在就是一台交换机！依次完成 3 回合查表转发！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>通关！</strong>你已经彻底掌握交换机「先记源、再查目的」的肌肉记忆啦！</div>' : "") +
        "</div></div>";
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k"); st[k] = sel.value;
          if (k === "r1Learn") { st.tone = sel.value === "A->1" ? "ok" : "err"; st.msg = sel.value === "A->1" ? "✅ 对！帧从 1 口进来、寄件人是 A，所以记 MAC-A → 1 号口！" : "❌ 交换机只认识“刚进门的寄件人（源 MAC）”，不能瞎猜目的 B 在哪哦！"; }
          if (k === "r1Act") { st.tone = sel.value === "flood" ? "ok" : "err"; st.msg = sel.value === "flood" ? "✅ 正确！表里没 B，就往除进门 1 号口外的 2、3 口泛洪找人！" : "❌ 不认识收件人绝不能丢弃也不能退回 1 口，必须往其他口泛洪！"; }
          if (k === "r2Act") { st.tone = sel.value === "unicast1" ? "ok" : "err"; st.msg = sel.value === "unicast1" ? "✅ 聪明！表里已有 MAC-A → 1 口，直接精准单播，绝不打扰 3 口！" : "❌ 已经认识 A 在 1 口啦，还泛洪就会白吵 3 号口的 C 哦！"; }
          if (k === "r3Act") { st.tone = sel.value === "flood" ? "ok" : "err"; st.msg = sel.value === "flood" ? "✅ 满分！全 F 是广播帧，除进门口外全部转发！" : "❌ 全 F 不是坏帧，它是“大喇叭喊全屋”的广播 MAC 地址！"; }
          render();
        });
      });
    }
    render();
  }

  /* ========================================================================
   * 1-2：viz-hcia-ipv4-mask & lab-hcia-ipv4-mask
   * ======================================================================== */
  function mountVizHciaIpv4Mask(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "1. 32位二进制", explain: "<strong>IPv4 其实是 4 组 8 盏电灯：</strong><code>192.168.1.10</code> 拆开就是 32 个 0 和 1，每段范围永远在 <code>0 ~ 255</code> 之间。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "2. 掩码划线尺", explain: "<strong>子网掩码 <code>/24</code>（<code>255.255.255.0</code>）：</strong>左边连续 <strong>24 个 1</strong> 划出「小区名（网络位）」，右边 <strong>8 个 0</strong> 划出「房号（主机位）」。" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "3. 按位与求小区", explain: "<strong>判断是不是同屋邻居：</strong>掩码 1 的位置照抄 IP，掩码 0 的位置归零 → <code>192.168.1.10/24</code> 属于小区 <strong><code>192.168.1.0</code></strong>！" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "4. 头尾不能住", explain: "<strong>为什么减 2？</strong><code>.0</code>（主机位全 0）是小区总名字「网络地址」，<code>.255</code>（全 1）是「广播大喇叭」，只有 <strong><code>.1 ~ .254</code></strong>（254 个）能分给电脑！" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "5. 三段私网IP", explain: "<strong>免费内网三兄弟：</strong><code>10.x.x.x</code>、<code>172.16~31.x.x</code>（小心别超过 31!）、<code>192.168.x.x</code>；另有 <code>127.0.0.1</code> 测自己本机。" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 232" role="img" aria-label="IPv4子网掩码按位与图解">' +
        '<rect x="28" y="22" width="490" height="72" rx="10" fill="' + (current >= 1 ? "#0c4a6e" : "#1e293b") + '" stroke="#38bdf8" stroke-width="2"/>' +
        '<text x="273" y="45" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">网络位（小区名 · 前 24 位照抄）</text>' +
        '<text x="273" y="75" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">192 . 168 . 1</text>' +
        '<rect x="528" y="22" width="204" height="72" rx="10" fill="' + (current === 3 ? "#4c0519" : "#064e3b") + '" stroke="' + (current === 3 ? "#f43f5e" : "#10b981") + '" stroke-width="2"/>' +
        '<text x="630" y="45" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">主机位（房号 · 后 8 位）</text>' +
        '<text x="630" y="75" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">' + (current === 2 ? "0" : current === 3 ? "1~254" : "10") + "</text>" +
        '<rect x="28" y="108" width="490" height="44" rx="8" fill="#1e293b" stroke="#60a5fa"/><text x="273" y="135" text-anchor="middle" fill="#bae6fd" font-size="14" font-weight="700">掩码 255 . 255 . 255  （24 个连续 1）</text>' +
        '<rect x="528" y="108" width="204" height="44" rx="8" fill="#1e293b" stroke="#64748b"/><text x="630" y="135" text-anchor="middle" fill="#94a3b8" font-size="14" font-weight="700">0  （8 个 0）</text>' +
        '<rect x="28" y="166" width="704" height="50" rx="10" fill="#020617" stroke="#334155"/>' +
        '<text x="380" y="196" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">' +
        (current === 4 ? "私网三兄弟：10.x.x.x  |  172.16.0.0~172.31.255.255  |  192.168.x.x" : current === 3 ? "🚫 .0（网络地址）与 .255（广播地址）不能配给电脑！可用：.1 ~ .254（254 个）" : "网络地址 = 192.168.1.0   ·   只要前三段都是 192.168.1 就是同网段邻居！") +
        "</text></svg>";
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabHciaIpv4Mask(containerEl, onDone) {
    var st = { q1: "", q2: "", q3: "", msg: "", tone: "info", reported: false };
    function render() {
      var ms = [
        { text: "体检 1：挑出 `/24` 下真正**可以配给电脑**的合法 IP", done: st.q1 === "192.168.1.88" },
        { text: "体检 2：揪出哪一个 **不是** 私网 IP 地址（小心 172 边界！）", done: st.q2 === "172.32.1.1" },
        { text: "体检 3：判断 `192.168.10.5/24` 和 `192.168.11.5/24` 是不是同网段", done: st.q3 === "no" }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 哪个能配给 /24 下的电脑？</h4><select data-k="q1"><option value="">请选择...</option><option value="192.168.1.0"' + (st.q1 === "192.168.1.0" ? " selected" : "") + '>192.168.1.0</option><option value="192.168.1.255"' + (st.q1 === "192.168.1.255" ? " selected" : "") + '>192.168.1.255</option><option value="192.168.1.88"' + (st.q1 === "192.168.1.88" ? " selected" : "") + '>192.168.1.88</option><option value="192.168.1.260"' + (st.q1 === "192.168.1.260" ? " selected" : "") + '>192.168.1.260</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② 哪个 <strong>不是</strong> 私网 IP？</h4><select data-k="q2"><option value="">请选择...</option><option value="10.1.1.1"' + (st.q2 === "10.1.1.1" ? " selected" : "") + '>10.1.1.1</option><option value="172.16.5.5"' + (st.q2 === "172.16.5.5" ? " selected" : "") + '>172.16.5.5</option><option value="172.32.1.1"' + (st.q2 === "172.32.1.1" ? " selected" : "") + '>172.32.1.1</option><option value="192.168.2.9"' + (st.q2 === "192.168.2.9" ? " selected" : "") + '>192.168.2.9</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ 10.5/24 与 11.5/24 同网段吗？</h4><select data-k="q3"><option value="">请选择...</option><option value="yes"' + (st.q3 === "yes" ? " selected" : "") + '>是，尾巴都是 .5</option><option value="no"' + (st.q3 === "no" ? " selected" : "") + '>不是，前 3 段小区名不同</option></select></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + formatRichInline(st.msg || "👉 请完成 3 项 IP 体检！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>体检全过！</strong>IPv4 门牌规则和私网边界你已火眼金睛！</div>' : "") +
        "</div></div>";
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k"); st[k] = sel.value;
          if (k === "q1") {
            if (sel.value === "192.168.1.88") { st.tone = "ok"; st.msg = "✅ 合法！在 `.1 ~ .254` 可用范围内！"; }
            else if (sel.value === "192.168.1.0") { st.tone = "err"; st.msg = "❌ `.0` 是主机位全 0 的「网络地址（小区名字）」，不能配给电脑！"; }
            else if (sel.value === "192.168.1.255") { st.tone = "err"; st.msg = "❌ `.255` 是主机位全 1 的「广播地址（大喇叭）」，不能配给电脑！"; }
            else if (sel.value === "192.168.1.260") { st.tone = "err"; st.msg = "❌ 8 位二进制最大只能表示 255，260 越界啦！"; }
          }
          if (k === "q2") { st.tone = sel.value === "172.32.1.1" ? "ok" : "err"; st.msg = sel.value === "172.32.1.1" ? "✅ 揪出来啦！B 类私网只到 172.31.255.255，172.32 已经进入公网啦！" : "❌ 记住三段私网：10.x / 172.16~31.x / 192.168.x，你选的这个是合法私网哦！"; }
          if (k === "q3") { st.tone = sel.value === "no" ? "ok" : "err"; st.msg = sel.value === "no" ? "✅ 正确！/24 看前 3 段：192.168.10 和 192.168.11 是两个不同小区，必须走网关！" : "❌ 不能只看尾巴！/24 下必须前 3 段完全相同才是同网段！"; }
          render();
        });
      });
    }
    render();
  }

  /* ========================================================================
   * 1-3：viz-hcia-subnetting & lab-hcia-subnetting（交互式子网切分器）
   * ======================================================================== */
  function mountVizHciaSubnetting(containerEl) {
    var modes = [
      { badge: "第 1 步 / 共 5 步", shortLabel: "/24 整块", blocks: 1, step: 256, tail: 0, explain: "<strong>原始整块 <code>/24</code>：</strong>借 0 位，掩码尾数 <code>0</code>，共 <strong>256</strong> 个地址（可用 <strong>254</strong> 台）。" },
      { badge: "第 2 步 / 共 5 步", shortLabel: "借1位 /25", blocks: 2, step: 128, tail: 128, explain: "<strong>借 1 位变 <code>/25</code>：</strong>点亮 <code>128</code> 灯，步长 <code>256-128 = 128</code> → 切成 <strong>2 块</strong>，每块可用 <strong>126 台</strong>！" },
      { badge: "第 3 步 / 共 5 步", shortLabel: "借2位 /26", blocks: 4, step: 64, tail: 192, explain: "<strong>借 2 位变 <code>/26</code>：</strong>点亮 <code>128+64=192</code>，步长 <code>256-192 = 64</code> → 切成 <strong>4 块</strong>，每块可用 <strong>62 台</strong>（50 人部门绝配！）" },
      { badge: "第 4 步 / 共 5 步", shortLabel: "借3位 /27", blocks: 8, step: 32, tail: 224, explain: "<strong>借 3 位变 <code>/27</code>：</strong>掩码尾数 <code>224</code>，步长 <code>32</code> → 切成 <strong>8 块</strong>，每块可用 <strong>30 台</strong>（25 人团队绝配！）" },
      { badge: "第 5 步 / 共 5 步", shortLabel: "借6位 /30", blocks: 64, step: 4, tail: 252, explain: "<strong>借 6 位变 <code>/30</code>：</strong>掩码尾数 <code>252</code>，步长 <code>4</code> → 每块只剩 <strong>2 个可用 IP</strong>（路由器点对点专线标配！）" }
    ];
    var current = 0;

    function render() {
      var m = modes[current];
      var colors = ["#0c4a6e", "#064e3b", "#78350f", "#4c1d95", "#831843", "#1e3a8a", "#14532d", "#7c2d12"];
      var showN = Math.min(m.blocks, 8);
      var w = 700 / showN;
      var rects = "";
      for (var i = 0; i < showN; i++) {
        var start = i * m.step;
        var end = start + m.step - 1;
        rects += '<rect x="' + (30 + i * w) + '" y="68" width="' + (w - 4) + '" height="96" rx="8" fill="' + colors[i % colors.length] + '" stroke="#93c5fd" stroke-width="1.5"/>' +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="106" text-anchor="middle" fill="#fff" font-size="' + (showN <= 4 ? 13 : 10.5) + '" font-weight="700">.' + start + "~." + end + "</text>" +
          '<text x="' + (30 + i * w + (w - 4) / 2) + '" y="132" text-anchor="middle" fill="#fde68a" font-size="' + (showN <= 4 ? 11.5 : 9.5) + '">' + (m.step - 2) + " 台可用</text>";
      }
      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="子网借位切蛋糕可视化">' +
        '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">192.168.10.0/' + (24 + (m.step === 256 ? 0 : m.step === 128 ? 1 : m.step === 64 ? 2 : m.step === 32 ? 3 : 6)) + '  （掩码尾数 .' + m.tail + ' · 步长 = 256 − ' + m.tail + ' = ' + m.step + '）</text>' +
        rects +
        (m.blocks > 8 ? '<text x="380" y="192" text-anchor="middle" fill="#a7f3d0" font-size="12">（共切出 ' + m.blocks + ' 块，上方仅展示前 8 块示例：.0~.3, .4~.7, .8~.11 ...）</text>' : '<text x="380" y="192" text-anchor="middle" fill="#a7f3d0" font-size="12">切分规则：每一块第 1 个号是网络地址，最后 1 个号是广播地址，中间才是可用 IP！</text>') +
        "</svg>";
      renderVizShell(containerEl, modes, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabHciaSubnetting(containerEl, onDone) {
    var st = { preview: 24, dept50: "", dept25: "", p2p: "", msg: "", tone: "info", reported: false };
    var info = {
      24: { tail: 0, step: 256, blocks: 1 },
      25: { tail: 128, step: 128, blocks: 2 },
      26: { tail: 192, step: 64, blocks: 4 },
      27: { tail: 224, step: 32, blocks: 8 },
      30: { tail: 252, step: 4, blocks: 64 }
    };
    function render() {
      var p = info[st.preview];
      var ms = [
        { text: "任务 1：50 人财务部 → 选出既够用又不浪费的掩码", done: st.dept50 === "26" },
        { text: "任务 2：25 人研发部 → 选出最合身的掩码", done: st.dept25 === "27" },
        { text: "任务 3：R1—R2 点对点专线（2 个可用 IP）→ 选出标准掩码", done: st.p2p === "30" }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      var chipBtns = [24, 25, 26, 27, 30].map(function (n) {
        return '<button type="button" class="btn-dark' + (st.preview === n ? " active" : "") + '" data-pre="' + n + '">/' + n + "</button>";
      }).join("");
      var sampleLines = [];
      for (var i = 0; i < Math.min(p.blocks, 4); i++) {
        var s0 = i * p.step; var s1 = s0 + p.step - 1;
        sampleLines.push("第 " + (i + 1) + " 块：<code>." + s0 + "/" + st.preview + "</code> （可用 <strong>." + (s0 + 1) + "~." + (s1 - 1) + "</strong>，广播 ." + s1 + "）");
      }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box">' +
        '  <div style="padding:14px 20px; background:#020617; border-bottom:1px solid #334155;">' +
        '    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">' +
        '      <span style="font-size:13px; font-weight:700; color:#93c5fd;">🔪 互动切分预览器（点一下实时算！）</span>' +
        '      <div class="viz-btn-group">' + chipBtns + "</div>" +
        "    </div>" +
        '    <div style="font-size:12.5px; color:#e2e8f0; line-height:1.7;">' +
        '      <div>掩码：<code>255.255.255.' + p.tail + '</code> ｜ 步长 = <code>256 − ' + p.tail + ' = ' + p.step + '</code> ｜ 每块可用 IP = <strong style="color:#6ee7b7;">' + (p.step - 2) + " 台</strong> ｜ 共 " + p.blocks + " 块</div>" +
        '      <div style="margin-top:4px; color:#cbd5e1;">' + sampleLines.join(" &nbsp;·&nbsp; ") + "</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card"><h4>① 50 人财务部选哪个？</h4><select data-k="dept50"><option value="">请选择...</option><option value="25"' + (st.dept50 === "25" ? " selected" : "") + '>/25（126台）</option><option value="26"' + (st.dept50 === "26" ? " selected" : "") + '>/26（62台）</option><option value="27"' + (st.dept50 === "27" ? " selected" : "") + '>/27（30台）</option></select></div>' +
        '    <div class="lab-ctrl-card"><h4>② 25 人研发部选哪个？</h4><select data-k="dept25"><option value="">请选择...</option><option value="26"' + (st.dept25 === "26" ? " selected" : "") + '>/26（62台）</option><option value="27"' + (st.dept25 === "27" ? " selected" : "") + '>/27（30台）</option><option value="30"' + (st.dept25 === "30" ? " selected" : "") + '>/30（2台）</option></select></div>' +
        '    <div class="lab-ctrl-card"><h4>③ R1—R2 专线（2口）选哪个？</h4><select data-k="p2p"><option value="">请选择...</option><option value="27"' + (st.p2p === "27" ? " selected" : "") + '>/27（30台）</option><option value="30"' + (st.p2p === "30" ? " selected" : "") + '>/30（2台）</option></select></div>' +
        "  </div>" +
        '  <div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '    <div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 先点上面的预览器玩一玩，再给 3 个部门挑最合身的掩码！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>子网规划通关！</strong>你已经告别“人人一个 /24”的新手阶段啦！</div>' : "") +
        "  </div>" +
        "</div>";
      containerEl.querySelectorAll("[data-pre]").forEach(function (b) {
        b.addEventListener("click", function () { st.preview = parseInt(b.getAttribute("data-pre"), 10); render(); });
      });
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var k = sel.getAttribute("data-k"); st[k] = sel.value;
          if (k === "dept50") { st.preview = parseInt(sel.value || 24, 10); st.tone = sel.value === "26" ? "ok" : "err"; st.msg = sel.value === "26" ? "✅ 绝配！/26 可用 62 台，装 50 人留点余量还不浪费！" : sel.value === "27" ? "❌ /27 只有 30 台可用，50 台电脑坐不下呀！" : "❌ /25 有 126 台，浪费了一半多地址，试试更紧凑的 /26！"; }
          if (k === "dept25") { st.preview = parseInt(sel.value || 24, 10); st.tone = sel.value === "27" ? "ok" : "err"; st.msg = sel.value === "27" ? "✅ 精准！/27 可用 30 台，装 25 人刚刚好！" : "❌ 再看看上面预览器：需要 25 台，哪个掩码既够用又最省？"; }
          if (k === "p2p") { st.preview = parseInt(sel.value || 24, 10); st.tone = sel.value === "30" ? "ok" : "err"; st.msg = sel.value === "30" ? "✅ 工程标配！/30 步长 4 减头尾刚好 2 个可用 IP！" : "❌ 路由器点对点专线只需要 2 个 IP，用 /27 浪费 28 个号啦！"; }
          render();
        });
      });
    }
    render();
  }

  /* ========================================================================
   * 1-4：viz-hcia-arp-gateway & lab-hcia-arp-gateway
   * ======================================================================== */
  function mountVizHciaArpGateway(containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 6 步", shortLabel: "1. ARP广播喊话", banner: "小明 ━━━▶ 交换机 ━━━▶ 网关（ARP 广播：寻找 192.168.1.1 的 MAC）", explain: "<strong>不知道网关 MAC 怎么办？</strong>小明电脑算出 <code>202.100.1.8</code> 不在同网段，于是先发 <strong>ARP 广播（全 F）</strong>：“谁是默认网关 <code>192.168.1.1</code>？告诉我你的 MAC！”" },
      { badge: "第 2 步 / 共 6 步", shortLabel: "2. 网关单播回信", banner: "网关 ━━━▶ 交换机 ━━━▶ 小明（ARP 单播：回告 BB-22）", explain: "<strong>ARP 单播响应：</strong>只有网关路由器回复“我就是 1.1，MAC 是 <code>BB-22</code>！”，小明立刻记进本地 <strong>ARP 缓存表</strong>！" },
      { badge: "第 3 步 / 共 6 步", shortLabel: "3. 套网关信封", banner: "小明封装双层信封（外层写网关 MAC，内层锁死终极 IP）", explain: "<strong>出门先找网关：</strong>外层 MAC 写 <code>AA-11 → <strong>BB-22(网关)</strong></code>，内层 IP 写终极目标 <code>192.168.1.10 → 202.100.1.8</code>！" },
      { badge: "第 4 步 / 共 6 步", shortLabel: "4. 交换机转发", banner: "小明 ━━━▶ 交换机 ━━━▶ 网关（查 MAC 表直传，不拆内层 IP）", explain: "<strong>二层交换机不拆信封：</strong>只瞄一眼外层目的 MAC <code>BB-22</code>，直接送给路由器左口！" },
      { badge: "第 5 步 / 共 6 步", shortLabel: "5. 路由器换壳", banner: "网关拆旧 MAC 换新壳 ━━━▶ 服务器（内层 IP 一字不改！）", explain: "<strong>拆旧换新：</strong>路由器撕掉旧 MAC，看内层 IP <code>202.100.1.8</code> 查路由表，<strong>重新套上新 MAC 信封</strong> <code>CC-33 → DD-44</code>，内层 IP 一字不改！" },
      { badge: "第 6 步 / 共 6 步", shortLabel: "6. 服务器签收", banner: "服务器核对 MAC 与 IP 签收（逐层拆盒取出网页请求）", explain: "<strong>黄金口诀：</strong>跨网段通信中，<strong>内层 IP 锁终点全程不变，外层 MAC 每经过一台路由器拆旧换新</strong>！" }
    ];
    var current = 0;

    function render() {
      var s = steps[current];
      var link1Active = current <= 1 || current === 3;
      var link2Active = current <= 1 || current === 3;
      var link3Active = current >= 4;
      var link1Color = link1Active ? (current === 1 ? "#f59e0b" : "#38bdf8") : "#475569";
      var link2Color = link2Active ? (current === 1 ? "#f59e0b" : "#38bdf8") : "#475569";
      var link3Color = link3Active ? "#10b981" : "#475569";

      var pcActive = current === 0 || current === 1 || current === 2 || current === 3;
      var swActive = current === 0 || current === 1 || current === 3;
      var gwActive = current === 0 || current === 1 || current === 3 || current === 4;
      var svActive = current === 4 || current === 5;

      var pktBox = "";
      if (current === 0) {
        pktBox =
          '<rect x="28" y="152" width="704" height="84" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="48" y="177" fill="#7dd3fc" font-size="11.5" font-weight="700">📢 外层以太网帧头（广播寻人）</text>' +
          '<text x="48" y="196" fill="#f8fafc" font-size="12" font-weight="700">MAC：AA-11  →  FF-FF-FF-FF-FF-FF（全屋广播）</text>' +
          '<rect x="44" y="204" width="672" height="24" rx="6" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1"/>' +
          '<text x="380" y="220" text-anchor="middle" fill="#fef3c7" font-size="11.5" font-weight="700">ARP 请求：谁是 192.168.1.1？请告诉 192.168.1.10</text>';
      } else if (current === 1) {
        pktBox =
          '<rect x="28" y="152" width="704" height="84" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>' +
          '<text x="48" y="177" fill="#fde68a" font-size="11.5" font-weight="700">📩 外层以太网帧头（点对点单播回复）</text>' +
          '<text x="48" y="196" fill="#f8fafc" font-size="12" font-weight="700">MAC：BB-22  →  AA-11（单播只回小明）</text>' +
          '<rect x="44" y="204" width="672" height="24" rx="6" fill="#451a03" stroke="#f59e0b" stroke-width="1"/>' +
          '<text x="380" y="220" text-anchor="middle" fill="#fef3c7" font-size="11.5" font-weight="700">ARP 响应：我是 192.168.1.1，MAC 是 BB-22</text>';
      } else {
        var outerStroke = current === 4 ? "#f59e0b" : current === 5 ? "#10b981" : "#38bdf8";
        var outerTitle = current === 4 ? "🔄 外层 MAC 信封（路由器已撕旧换新！）" : current === 5 ? "✅ 外层 MAC 信封（核对是自己，准备拆掉）" : "✉️ 外层 MAC 信封（每过一台路由器就换）";
        var outerLine =
          current === 2 ? "AA-11  →  BB-22（默认网关）" :
          current === 3 ? "AA-11  →  BB-22（交换机只看这里，不拆包）" :
          current === 4 ? "CC-33  →  DD-44（已撕掉旧 AA-11→BB-22，换新壳！）" :
          "CC-33  →  DD-44（核对是自己，拆掉外层信封）";
        var innerTag =
          current === 2 ? "（锁死终极目标）" :
          current === 3 ? "（原封不动）" :
          current === 4 ? "（一字不改）" :
          "（核对签收）";
        pktBox =
          '<rect x="28" y="152" width="704" height="84" rx="12" fill="#0f172a" stroke="' + outerStroke + '" stroke-width="2.2"/>' +
          '<text x="48" y="176" fill="' + (current === 4 ? "#fde68a" : current === 5 ? "#6ee7b7" : "#7dd3fc") + '" font-size="11.5" font-weight="700">' + outerTitle + '</text>' +
          '<text x="380" y="176" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">' + escapeHtml(outerLine) + '</text>' +
          '<rect x="44" y="188" width="672" height="38" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="1.8"/>' +
          '<text x="380" y="212" text-anchor="middle" fill="#ecfdf5" font-size="12.5" font-weight="700">📦 内层 IP 地址单：192.168.1.10  →  202.100.1.8  ' + innerTag + '</text>';
      }

      var svg =
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="ARP喊话与跨网段换信封6步图解">' +
        '<rect x="16" y="10" width="728" height="28" rx="8" fill="#1e3a8a"/>' +
        '<text x="380" y="29" text-anchor="middle" fill="#e0f2fe" font-size="12" font-weight="700">' + escapeHtml(s.banner) + '</text>' +
        '<line x1="144" y1="94" x2="202" y2="94" stroke="' + link1Color + '" stroke-width="' + (link1Active ? "4" : "2.5") + '"' + (current === 0 ? ' stroke-dasharray="6 3"' : "") + '/>' +
        '<line x1="326" y1="94" x2="384" y2="94" stroke="' + link2Color + '" stroke-width="' + (link2Active ? "4" : "2.5") + '"' + (current === 0 ? ' stroke-dasharray="6 3"' : "") + '/>' +
        '<line x1="566" y1="94" x2="620" y2="94" stroke="' + link3Color + '" stroke-width="' + (link3Active ? "4" : "2.5") + '"/>' +
        '<rect x="16" y="54" width="128" height="80" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="' + (pcActive ? "2.6" : "1.5") + '"/>' +
        '<text x="80" y="82" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">💻 小明</text>' +
        '<text x="80" y="102" text-anchor="middle" fill="#93c5fd" font-size="10.5">192.168.1.10</text>' +
        '<text x="80" y="120" text-anchor="middle" fill="#cbd5e1" font-size="10">MAC: AA-11</text>' +
        '<rect x="202" y="60" width="124" height="68" rx="10" fill="#1e293b" stroke="' + (swActive ? "#38bdf8" : "#64748b") + '" stroke-width="' + (swActive ? "2.4" : "1.6") + '"/>' +
        '<text x="264" y="90" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🔀 交换机</text>' +
        '<text x="264" y="112" text-anchor="middle" fill="#94a3b8" font-size="10.5">只看 MAC 转发</text>' +
        '<rect x="384" y="50" width="182" height="88" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="' + (gwActive ? "2.6" : "1.6") + '"/>' +
        '<text x="475" y="78" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🌐 网关路由器</text>' +
        '<text x="475" y="100" text-anchor="middle" fill="#fde68a" font-size="10.2">左: 192.168.1.1 (BB-22)</text>' +
        '<text x="475" y="120" text-anchor="middle" fill="#6ee7b7" font-size="10.2">右: 202.100.1.1 (CC-33)</text>' +
        '<rect x="620" y="54" width="124" height="80" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="' + (svActive ? "2.6" : "1.6") + '"/>' +
        '<text x="682" y="82" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">🖥️ 服务器</text>' +
        '<text x="682" y="102" text-anchor="middle" fill="#6ee7b7" font-size="10.5">202.100.1.8</text>' +
        '<text x="682" y="120" text-anchor="middle" fill="#cbd5e1" font-size="10">MAC: DD-44</text>' +
        pktBox +
        '</svg>';
      renderVizShell(containerEl, steps, current, svg, function (n) { current = n; render(); });
    }
    render();
  }

  function mountLabHciaArpGateway(containerEl, onDone) {
    var st = { pc1Gw: "none", pc2Gw: "none", msg: "", tone: "info", hitErr: false, hitOk: false, reported: false };
    function render() {
      var ms = [
        { text: "任务 1：故意留空或填错一次网关点 Ping，亲眼看「半截断网」长啥样", done: st.hitErr },
        { text: "任务 2：给 1 号办公室 PC1（192.168.1.10）填对网关 192.168.1.1", done: st.pc1Gw === "192.168.1.1" },
        { text: "任务 3：给 2 号办公室 PC2（192.168.2.20）填对回程网关 192.168.2.1 并 Ping 通！", done: st.hitOk }
      ];
      var allDone = ms.every(function (m) { return m.done; });
      if (allDone && !st.reported) { st.reported = true; if (typeof onDone === "function") onDone(); }
      containerEl.innerHTML =
        renderMissionListHtml(ms) +
        '<div class="lab-box"><div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>PC1 (192.168.1.10/24) 默认网关</h4><select data-k="pc1Gw">' +
        '<option value="none"' + (st.pc1Gw === "none" ? " selected" : "") + '>（未填写 / 留空）</option>' +
        '<option value="192.168.2.1"' + (st.pc1Gw === "192.168.2.1" ? " selected" : "") + '>192.168.2.1（隔壁网关）</option>' +
        '<option value="192.168.1.1"' + (st.pc1Gw === "192.168.1.1" ? " selected" : "") + '>192.168.1.1（自家大门）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>PC2 (192.168.2.20/24) 默认网关</h4><select data-k="pc2Gw">' +
        '<option value="none"' + (st.pc2Gw === "none" ? " selected" : "") + '>（未填写 / 留空）</option>' +
        '<option value="192.168.1.1"' + (st.pc2Gw === "192.168.1.1" ? " selected" : "") + '>192.168.1.1（隔壁网关）</option>' +
        '<option value="192.168.2.1"' + (st.pc2Gw === "192.168.2.1" ? " selected" : "") + '>192.168.2.1（自家大门）</option></select></div>' +
        '<div class="lab-ctrl-card" style="display:flex; align-items:flex-end;"><button type="button" class="lab-ctrl-btn primary" data-act="ping">🚀 从 PC1 执行 Ping PC2</button></div>' +
        '</div><div style="padding:14px 20px; background:#0f172a; border-top:1px solid #334155;">' +
        '<div class="lab-feedback ' + st.tone + '">' + (st.msg || "👉 大胆试着先直接点 Ping 看看卡在哪一步，再一个个把大门配对！") + "</div>" +
        (allDone ? '<div class="lab-feedback ok" style="margin-top:8px;">🎉 <strong>完美通关！</strong>去程 + 回程全部绿灯！你已经拿下 HCIA 第 1 章全套真功夫！</div>' : "") +
        "</div></div>";
      containerEl.querySelectorAll("select[data-k]").forEach(function (sel) {
        sel.addEventListener("change", function () { st[sel.getAttribute("data-k")] = sel.value; });
      });
      var btn = containerEl.querySelector('[data-act="ping"]');
      if (btn) btn.addEventListener("click", function () {
        if (st.pc1Gw !== "192.168.1.1") {
          st.hitErr = true; st.tone = "err";
          st.msg = st.pc1Gw === "none" ? "❌ 卡在 PC1 出门前：没填默认网关，PC1 连去程数据包都发不出去！" : "❌ 卡在 ARP 喊话：PC1 在 1 网段，却把网关填成了隔壁 2.1，根本喊不到隔壁大门！";
        } else if (st.pc2Gw !== "192.168.2.1") {
          st.hitErr = true; st.tone = "warn";
          st.msg = "⚠️ 去程送到了，但回程断了！PC2 的默认网关没配对（应为 192.168.2.1），它的回信出不了 2 号办公室大门！";
        } else {
          st.hitOk = true; st.tone = "ok";
          st.msg = "✅ Reply from 192.168.2.20: time=1ms！去程 ARP 查 1.1 → 路由换信封 → 回程 ARP 查 2.1 → 双向全通！";
        }
        render();
      });
    }
    render();
  }

  regViz("viz-hcia-mac-switch", mountVizHciaMacSwitch);
  regLab("lab-hcia-mac-switch", mountLabHciaMacSwitch);
  regViz("viz-hcia-ipv4-mask", mountVizHciaIpv4Mask);
  regLab("lab-hcia-ipv4-mask", mountLabHciaIpv4Mask);
  regViz("viz-hcia-subnetting", mountVizHciaSubnetting);
  regLab("lab-hcia-subnetting", mountLabHciaSubnetting);
  regViz("viz-hcia-arp-gateway", mountVizHciaArpGateway);
  regLab("lab-hcia-arp-gateway", mountLabHciaArpGateway);
})();
