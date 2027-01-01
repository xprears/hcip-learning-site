/* ==========================================================================
 * 数通小白成长营 · 阶段二 HCIP-Datacom Core V1.0 第 1/2 章（WP-05）互动组件
 * 注册组件：
 *   - viz-core-1-1-chassis-planes       / lab-core-1-1-chassis-planes
 *   - viz-core-1-2-rib-fib-import       / lab-core-1-2-rib-fib-import
 *   - viz-core-2-1-ospf-fsm-packets     / lab-core-2-1-ospf-fsm-packets
 *   - viz-core-2-2-ospf-lsa-calc        / lab-core-2-2-ospf-lsa-calc
 *   - viz-core-2-3-ospf-special-summary / lab-core-2-3-ospf-special-summary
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
   * C1-1 图解：viz-core-1-1-chassis-planes（5 步）
   * ======================================================================== */
  regViz("viz-core-1-1-chassis-planes", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 盒式痛点",
        explain: "<strong>为什么不用普通盒式交换机当总部核心？</strong>盒式设备像一体式电饭锅：口数有限、单主控板，一旦坏掉或 CPU 卡死，全楼几百人跟着一起断网！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. MPU 双主控",
        explain: "<strong>MPU（主控板）= 双大脑热备：</strong>插 2 块主控板一主一备实时同步。它只管跑操作系统、算 OSPF/BGP 路由、响应 SSH 登录；主挂了备瞬间接班！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. LPU + SFU",
        explain: "<strong>LPU 业务线卡（手脚）+ SFU 交换网板（立交桥）：</strong>LPU 排满光口电口并板载硬件转发芯片，SFU 藏在背板高速摆渡各线卡数据，支持不断电<strong>热插拔</strong>！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 三平面分离",
        explain: "<strong>逻辑切三层互不打架：</strong>① <strong>管理平面</strong>（SSH/SNMP） ② <strong>控制平面</strong>（OSPF/IS-IS/BGP 算路由） ③ <strong>转发平面</strong>（LPU 硬件芯片 + SFU 线速搬包）。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. CPU 95% 不卡",
        explain: "<strong>实战奇迹：</strong>哪怕隔壁网线抖动把 MPU CPU 飙到 <strong>95%</strong>，CEO 的 4K 视频会依然从 <code>LPU-1 → SFU → LPU-4</code> 硬件直通，<strong>全程不敲 CPU 的门，零卡顿！</strong>"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      var hlMpu = idx === 1 || idx === 3 || idx === 4;
      var hlLpu = idx === 2 || idx === 3 || idx === 4;
      var hlSfu = idx === 2 || idx === 4;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="框式核心设备三大板卡与三平面分离">' +
        '<rect x="20" y="14" width="720" height="46" rx="10" fill="#1e293b" stroke="' + (idx === 3 ? "#a78bfa" : "#334155") + '" stroke-width="' + (idx === 3 ? 2.5 : 1.5) + '" />' +
        '<text x="38" y="34" fill="#c4b5fd" font-size="12" font-weight="700">🛠️ 管理平面：SSH / STelnet · SNMP 监控 · NETCONF</text>' +
        '<text x="38" y="50" fill="#94a3b8" font-size="10.2">与业务包转发隔离，只负责运维配置与告警</text>' +

        '<rect x="20" y="72" width="720" height="82" rx="10" fill="#172554" stroke="' + (hlMpu ? "#38bdf8" : "#334155") + '" stroke-width="' + (hlMpu ? 2.6 : 1.5) + '" />' +
        '<text x="38" y="93" fill="#7dd3fc" font-size="12" font-weight="700">🧠 控制平面：MPU 主控板（一主一备热备）</text>' +
        '<rect x="38" y="102" width="320" height="42" rx="8" fill="#0f172a" stroke="' + (idx === 4 ? "#ef4444" : "#38bdf8") + '" stroke-width="1.8" />' +
        '<text x="198" y="121" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">MPU #1 (主) · OSPF/BGP 算路由</text>' +
        '<text x="198" y="136" text-anchor="middle" fill="' + (idx === 4 ? "#fca5a5" : "#6ee7b7") + '" font-size="10">' + (idx === 4 ? "🔥 路由震荡 CPU 95% 告警!" : "CPU 正常 · 实时同步备板") + '</text>' +
        '<rect x="402" y="102" width="320" height="42" rx="8" fill="#0f172a" stroke="#64748b" stroke-width="1.6" />' +
        '<text x="562" y="121" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700">MPU #2 (备) · 随时接班</text>' +
        '<text x="562" y="136" text-anchor="middle" fill="#94a3b8" font-size="10">主挂瞬间接管控制平面</text>' +

        '<rect x="20" y="168" width="720" height="84" rx="10" fill="#064e3b" fill-opacity="0.35" stroke="' + (hlLpu || hlSfu ? "#10b981" : "#334155") + '" stroke-width="' + (hlLpu || hlSfu ? 2.6 : 1.5) + '" />' +
        '<text x="38" y="189" fill="#6ee7b7" font-size="12" font-weight="700">⚡ 转发平面：LPU 业务线卡 + SFU 交换网板（硬件芯片线速独立运行）</text>' +
        '<rect x="38" y="200" width="190" height="40" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.8" />' +
        '<text x="133" y="224" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">LPU #1 (光口进)</text>' +
        '<line x1="228" y1="220" x2="278" y2="220" stroke="' + (idx === 4 ? "#34d399" : "#10b981") + '" stroke-width="' + (idx === 4 ? 5 : 3.5) + '" />' +
        '<rect x="278" y="200" width="204" height="40" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="2" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">SFU 交换网板立交桥</text>' +
        '<text x="380" y="233" text-anchor="middle" fill="#a7f3d0" font-size="9.6">' + (idx === 4 ? "视频流直通 · 0 丢包!" : "多块负载分担") + '</text>' +
        '<line x1="482" y1="220" x2="532" y2="220" stroke="' + (idx === 4 ? "#34d399" : "#10b981") + '" stroke-width="' + (idx === 4 ? 5 : 3.5) + '" />' +
        '<rect x="532" y="200" width="190" height="40" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.8" />' +
        '<text x="627" y="224" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">LPU #4 (光口出)</text>' +
        '</svg>'
      );
    }

    function draw() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (next) {
        current = next;
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * C1-1 实验：lab-core-1-1-chassis-planes（3 任务）
   * ======================================================================== */
  regLab("lab-core-1-1-chassis-planes", function (containerEl, onAllMissionsDone) {
    var state = {
      board: "mpu",
      plane: "fwd",
      videoStatus: "down",
      checked: false,
      tone: "",
      msg: "👋 请完成下面 3 道值班判断，再点击「🔍 核验答案」查看诊断！",
      cliOpen: false,
      fired: false,
      missions: [
        { done: false, text: "选出负责「插光口电口 + 硬件芯片收发包」的板卡类型。" },
        { done: false, text: "把「OSPF 算路由建邻居」归入正确的逻辑平面。" },
        { done: false, text: "判断主控板 CPU 短时飙至 95% 时，已建好视频会议的真实状态。" }
      ]
    };

    function update() {
      state.missions[0].done = state.board === "lpu";
      state.missions[1].done = state.plane === "ctrl";
      state.missions[2].done = state.checked && state.board === "lpu" && state.plane === "ctrl" && state.videoStatus === "smooth";
      if (!state.fired && state.missions.every(function (m) { return m.done; })) {
        state.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 156" role="img" aria-label="框式设备体检仪表盘">' +
        '<rect x="18" y="16" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.board === "lpu" ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="133" y="46" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">① 物理板卡角色</text>' +
        '<text x="133" y="78" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="800">' + state.board.toUpperCase() + '</text>' +
        '<text x="133" y="106" text-anchor="middle" fill="#cbd5e1" font-size="10">插满网线光口干活的手脚</text>' +

        '<rect x="265" y="16" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.plane === "ctrl" ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="46" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">② OSPF 所在平面</text>' +
        '<text x="380" y="78" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">' + (state.plane === "mgmt" ? "管理平面" : state.plane === "ctrl" ? "控制平面" : "转发平面") + '</text>' +
        '<text x="380" y="106" text-anchor="middle" fill="#cbd5e1" font-size="10">建邻居算最短路</text>' +

        '<rect x="512" y="16" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.videoStatus === "smooth" ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="627" y="46" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">③ CPU 95% 时视频会</text>' +
        '<text x="627" y="78" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="800">' + (state.videoStatus === "smooth" ? "丝滑不卡顿 ✅" : "立刻断流卡死?") + '</text>' +
        '<text x="627" y="106" text-anchor="middle" fill="#cbd5e1" font-size="10">转发平面硬件芯片直通</text>' +
        '</svg>'
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + '</div>' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 插网线收发包的板卡</h4><select data-c="board">' +
        '<option value="mpu"' + (state.board === "mpu" ? " selected" : "") + '>MPU 主控板</option>' +
        '<option value="lpu"' + (state.board === "lpu" ? " selected" : "") + '>LPU 业务线卡</option>' +
        '<option value="sfu"' + (state.board === "sfu" ? " selected" : "") + '>SFU 交换网板</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② OSPF 算路属于哪个平面</h4><select data-c="plane">' +
        '<option value="mgmt"' + (state.plane === "mgmt" ? " selected" : "") + '>管理平面</option>' +
        '<option value="ctrl"' + (state.plane === "ctrl" ? " selected" : "") + '>控制平面</option>' +
        '<option value="fwd"' + (state.plane === "fwd" ? " selected" : "") + '>转发平面</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ CPU 95% 时已建视频会</h4><select data-c="vid">' +
        '<option value="down"' + (state.videoStatus === "down" ? " selected" : "") + '>立刻中断黑屏</option>' +
        '<option value="smooth"' + (state.videoStatus === "smooth" ? " selected" : "") + '>依然丝滑不卡顿</option></select>' +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 核验答案</button></div>' +
        '</div></div>' +
        '<div class="lab-feedback' + (state.tone ? " " + state.tone : "") + '">' + state.msg + '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 展开查看巡检板卡与 CPU 的华为命令</summary>' +
        '<pre class="cli-pre">&lt;Core-SW&gt; display device\n&lt;Core-SW&gt; display cpu-usage\n&lt;Core-SW&gt; display memory-usage</pre></details>';

      onEl(containerEl, '[data-c="board"]', "change", function (e) { state.board = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="plane"]', "change", function (e) { state.plane = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="vid"]', "change", function (e) { state.videoStatus = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.board !== "lpu") errs.push("❌ <strong>板卡选错：</strong>MPU 是大脑，SFU 是内部立交桥；真正插满光口电口干活的是 <strong>LPU 业务线卡</strong>！");
        if (state.plane !== "ctrl") errs.push("❌ <strong>平面选错：</strong>管理平面管 SSH/SNMP，转发平面搬业务包；OSPF 建邻居算路由属于 <strong>控制平面</strong>！");
        if (state.videoStatus !== "smooth") errs.push("❌ <strong>视频状态判断错：</strong>转控分离让 LPU 硬件芯片独立转发，CPU 忙冒烟也<strong>不影响已建好的视频会议</strong>！");
        if (errs.length === 0) {
          state.tone = "ok";
          state.msg = "🎉 <strong>满分通关！</strong>三大板卡与三平面分离彻底拿捏！";
        } else {
          state.tone = "err";
          state.msg = errs.join("<br/>");
        }
        update();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C1-2 图解：viz-core-1-2-rib-fib-import（5 步）
   * ======================================================================== */
  regViz("viz-core-1-2-rib-fib-import", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. 多协议入池",
        explain: "<strong>各路神仙都往 RIB 报路线：</strong>去往 <code>10.8.8.0/24</code> 同时收到 OSPF 内部（<code>Pref=10</code>）、IS-IS（<code>Pref=15</code>）和静态路由（<code>Pref=60</code>）三条候选。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 比优先级",
        explain: "<strong>华为规则：数值越小越可信！</strong><code>10 &lt; 15 &lt; 60</code>，于是 OSPF 内部胜出标为 <code>Active</code> 冠军，其余两位留在 RIB 里当备胎。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 比 Cost/ECMP",
        explain: "<strong>如果优先级一样呢？</strong>接着比累计开销 <strong>Cost</strong>（越小越好）；如果连 Cost 都一模一样，就把多条一起激活做 <strong>ECMP 负载分担</strong>！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 下发 FIB",
        explain: "<strong>精简上车硬件芯片：</strong>只有 Active 冠军（出接口 + 下一跳）被写进线卡芯片的 <strong>FIB 转发表</strong>。真实数据包纳秒级放行！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 引入前提",
        explain: "<strong>import-route 铁律：</strong>在 OSPF 下敲 <code>import-route static</code> 时，只引入本机 RIB 里<strong>已 Active 生效</strong>的静态路由，断着的路由发不出去！"
      }
    ];
    var current = 0;

    function buildSvg(idx) {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="RIB 优先级选优下发 FIB 与路由引入流程">' +
        '<rect x="20" y="20" width="330" height="162" rx="11" fill="#1e293b" stroke="' + (idx <= 2 ? "#38bdf8" : "#334155") + '" stroke-width="2.2" />' +
        '<text x="185" y="44" text-anchor="middle" fill="#7dd3fc" font-size="12.5" font-weight="700">📋 RIB 候选池 (控制平面 CPU)</text>' +
        '<rect x="36" y="58" width="298" height="34" rx="7" fill="' + (idx >= 1 ? "#064e3b" : "#0f172a") + '" stroke="' + (idx >= 1 ? "#10b981" : "#475569") + '" />' +
        '<text x="48" y="79" fill="#f8fafc" font-size="10.8" font-weight="700">OSPF 内部  |  Pref = 10  |  Cost = 20</text>' +
        '<text x="322" y="79" text-anchor="end" fill="#6ee7b7" font-size="10">' + (idx >= 1 ? "Active 🏆" : "候选") + '</text>' +
        '<rect x="36" y="98" width="298" height="34" rx="7" fill="#0f172a" stroke="#475569" />' +
        '<text x="48" y="119" fill="#cbd5e1" font-size="10.8">IS-IS      |  Pref = 15  |  Cost = 10</text>' +
        '<text x="322" y="119" text-anchor="end" fill="#94a3b8" font-size="10">Inactive</text>' +
        '<rect x="36" y="138" width="298" height="34" rx="7" fill="#0f172a" stroke="#475569" />' +
        '<text x="48" y="159" fill="#cbd5e1" font-size="10.8">Static     |  Pref = 60  |  -</text>' +
        '<text x="322" y="159" text-anchor="end" fill="#94a3b8" font-size="10">Inactive</text>' +

        '<line x1="350" y1="101" x2="404" y2="101" stroke="' + (idx === 3 ? "#34d399" : "#38bdf8") + '" stroke-width="4" />' +

        '<rect x="404" y="20" width="336" height="82" rx="11" fill="#064e3b" fill-opacity="0.45" stroke="' + (idx === 3 ? "#34d399" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="572" y="46" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">⚡ 硬件 FIB 表 (LPU 线卡芯片)</text>' +
        '<text x="572" y="72" text-anchor="middle" fill="#ffffff" font-size="11.2" font-weight="700">10.8.8.0/24 → 出口 G1/0/2 · 下一跳 10.0.12.2</text>' +
        '<text x="572" y="90" text-anchor="middle" fill="#a7f3d0" font-size="9.8">仅存唯一冠军，纳秒级转发</text>' +

        '<rect x="404" y="114" width="336" height="68" rx="11" fill="' + (idx === 4 ? "#451a03" : "#1e293b") + '" stroke="' + (idx === 4 ? "#f59e0b" : "#475569") + '" stroke-width="2.2" />' +
        '<text x="572" y="140" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">🔄 import-route static</text>' +
        '<text x="572" y="164" text-anchor="middle" fill="#f8fafc" font-size="10.5">只把本机 Active 生效的静态路由引入 OSPF</text>' +

        '<rect x="20" y="198" width="720" height="38" rx="8" fill="#0f172a" stroke="#334155" />' +
        '<text x="380" y="221" text-anchor="middle" fill="#e2e8f0" font-size="11">选路黄金顺序：① 最长掩码匹配 &gt; ② 路由优先级 (Direct 0 &lt; OSPF 10 &lt; IS-IS 15 &lt; Static 60 &lt; OSPF 外部 150 &lt; BGP 255) &gt; ③ Cost / ECMP</text>' +
        '</svg>'
      );
    }

    function draw() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (next) {
        current = next;
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * C1-2 实验：lab-core-1-2-rib-fib-import（3 任务）
   * ======================================================================== */
  regLab("lab-core-1-2-rib-fib-import", function (containerEl, onAllMissionsDone) {
    var state = {
      pickWinner: "static",
      staticAlive: "dead",
      importCmd: "off",
      checked: false,
      tone: "",
      msg: "👋 调测总部路由器 R1：先选出 RIB 冠军，再修好静态下一跳并开启 import-route static！",
      cliOpen: false,
      fired: false,
      missions: [
        { done: false, text: "正确判断 OSPF(10)、IS-IS(15)、Static(60) 竞争时谁胜出下发 FIB。" },
        { done: false, text: "把静态专线下一跳修成「可达」，让它进入本机 Active RIB。" },
        { done: false, text: "开启 `import-route static` 并核验成功引入 OSPF。" }
      ]
    };

    function update() {
      state.missions[0].done = state.pickWinner === "ospf";
      state.missions[1].done = state.staticAlive === "active";
      state.missions[2].done = state.checked && state.pickWinner === "ospf" && state.staticAlive === "active" && state.importCmd === "on";
      if (!state.fired && state.missions.every(function (m) { return m.done; })) {
        state.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var impOk = state.staticAlive === "active" && state.importCmd === "on";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 184" role="img" aria-label="RIB 优先级与路由引入实验图">' +
        '<rect x="20" y="18" width="340" height="148" rx="10" fill="#1e293b" stroke="' + (state.pickWinner === "ospf" ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="190" y="42" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">RIB 候选池 (10.8.8.0/24)</text>' +
        '<text x="38" y="76" fill="#6ee7b7" font-size="11.2" font-weight="700">• OSPF 内部: Pref = 10  🏆</text>' +
        '<text x="38" y="106" fill="#cbd5e1" font-size="11">• IS-IS:     Pref = 15</text>' +
        '<text x="38" y="136" fill="#cbd5e1" font-size="11">• Static:    Pref = 60</text>' +

        '<rect x="394" y="18" width="346" height="148" rx="10" fill="#1e293b" stroke="' + (impOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="567" y="42" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">专线 172.16.9.0/24 引入状态</text>' +
        '<rect x="412" y="58" width="310" height="38" rx="7" fill="' + (state.staticAlive === "active" ? "#064e3b" : "#450a0a") + '" />' +
        '<text x="567" y="81" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' + (state.staticAlive === "active" ? "✅ 静态可达 → Active RIB" : "❌ 静态下一跳断开 → 未进 RIB") + '</text>' +
        '<rect x="412" y="108" width="310" height="38" rx="7" fill="' + (impOk ? "#064e3b" : "#0f172a") + '" />' +
        '<text x="567" y="131" text-anchor="middle" fill="#e2e8f0" font-size="10.8" font-weight="700">' + (state.importCmd === "off" ? "未敲 import-route static" : impOk ? "🚀 OSPF 邻居已收到 5 类 LSA!" : "⚠️ 本机没生效，无法发出!") + '</text>' +
        '</svg>'
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + '</div>' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① 谁胜出下发给 FIB？</h4><select data-c="win">' +
        '<option value="static"' + (state.pickWinner === "static" ? " selected" : "") + '>Static（Pref 60）</option>' +
        '<option value="isis"' + (state.pickWinner === "isis" ? " selected" : "") + '>IS-IS（Pref 15）</option>' +
        '<option value="ospf"' + (state.pickWinner === "ospf" ? " selected" : "") + '>OSPF 内部（Pref 10）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② 静态下一跳状态</h4><select data-c="alive">' +
        '<option value="dead"' + (state.staticAlive === "dead" ? " selected" : "") + '>下一跳断开（未进 RIB）</option>' +
        '<option value="active"' + (state.staticAlive === "active" ? " selected" : "") + '>下一跳可达（Active）</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ OSPF 引入开关</h4><select data-c="imp">' +
        '<option value="off"' + (state.importCmd === "off" ? " selected" : "") + '>不引入</option>' +
        '<option value="on"' + (state.importCmd === "on" ? " selected" : "") + '>import-route static</option></select>' +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证 FIB 与引入</button></div>' +
        '</div></div>' +
        '<div class="lab-feedback' + (state.tone ? " " + state.tone : "") + '">' + state.msg + '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 展开查看对应的华为 CLI 命令</summary>' +
        '<pre class="cli-pre">display ip routing-table 10.8.8.0\ndisplay fib 10.8.8.0\nospf 1\n ' + (state.importCmd === "on" ? "import-route static" : "# 尚未开启引入") + '</pre></details>';

      onEl(containerEl, '[data-c="win"]', "change", function (e) { state.pickWinner = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="alive"]', "change", function (e) { state.staticAlive = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="imp"]', "change", function (e) { state.importCmd = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.pickWinner !== "ospf") errs.push("❌ <strong>冠军选错：</strong>华为优先级越小越优先，OSPF(10) &lt; IS-IS(15) &lt; Static(60)！");
        if (state.staticAlive !== "active") errs.push("❌ <strong>静态路由未生效：</strong>下一跳断着进不了 Active RIB，敲十遍引入也发不出去！");
        if (state.importCmd !== "on") errs.push("⚠️ <strong>尚未开启引入：</strong>请选择 <code>import-route static</code>！");
        if (errs.length === 0) {
          state.tone = "ok";
          state.msg = "🎉 <strong>通关！</strong>OSPF(10) 赢得 FIB，且生效静态路由已成功引入 OSPF！";
        } else {
          state.tone = "err";
          state.msg = errs.join("<br/>");
        }
        update();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C2-1 图解：viz-core-2-1-ospf-fsm-packets（6 步）
   * ======================================================================== */
  regViz("viz-core-2-1-ospf-fsm-packets", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 6 步", shortLabel: "1. Down→Init", explain: "<strong>单方挥手（Hello）：</strong>R1 刚启动处于 <code>Down</code>；收到 R2 发来的 Hello 但里面还没写 R1 的 Router-ID，R1 进入 <code>Init</code>。" },
      { badge: "第 2 步 / 共 6 步", shortLabel: "2. 2-Way 互认", explain: "<strong>加好友成功（Neighbor）：</strong>彼此在对方 Hello 里看到了自己！广播网此时选出 DR/BDR，<strong>普通 DRother 之间停在 2-Way 属正常！</strong>" },
      { badge: "第 3 步 / 共 6 步", shortLabel: "3. ExStart 主从", explain: "<strong>发空 DD 选主从 &amp; 查 MTU：</strong>比较 Router-ID（越大越是 Master）。<strong>若开启 MTU 检查且两端不等，就死卡在这一步！</strong>" },
      { badge: "第 4 步 / 共 6 步", shortLabel: "4. Exchange 目录", explain: "<strong>互换 DD 目录清单：</strong>Master 主导序列号，双方把各自的 LSDB 目录摘要交换一遍，核对缺了哪几页。" },
      { badge: "第 5 步 / 共 6 步", shortLabel: "5. Loading 补页", explain: "<strong>LSR / LSU / LSAck 三连：</strong>发 <code>LSR</code> 要缺页 → 对方发 <code>LSU</code> 送完整 LSA 正文 → 收到后回 <code>LSAck</code> 签收！" },
      { badge: "第 6 步 / 共 6 步", shortLabel: "6. Full 邻接!", explain: "<strong>完全同步（Adjacency）：</strong>双方 LSDB 拼图一模一样，正式进入 <code>Full</code>！接下来各自跑 SPF 算法生成最优路由表。" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var names = ["Down", "Init", "2-Way", "ExStart", "Exchange", "Loading", "Full"];
      var activeMap = [1, 2, 3, 4, 5, 6];
      var target = activeMap[idx];
      var nodes = "";
      var i;
      for (i = 0; i < names.length; i++) {
        var x = 22 + i * 103;
        var isCur = i === target;
        var isDone = i < target;
        var fill = isCur ? "#064e3b" : isDone ? "#0c4a6e" : "#1e293b";
        var stroke = isCur ? "#34d399" : isDone ? "#38bdf8" : "#475569";
        nodes +=
          '<rect x="' + x + '" y="76" width="90" height="54" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isCur ? 2.8 : 1.6) + '" />' +
          '<text x="' + (x + 45) + '" y="102" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + names[i] + '</text>' +
          '<text x="' + (x + 45) + '" y="119" text-anchor="middle" fill="#a7f3d0" font-size="9.2">' + (isCur ? "当前状态" : isDone ? "已通过 ✓" : "待到达") + '</text>';
        if (i < names.length - 1) {
          nodes += '<line x1="' + (x + 90) + '" y1="103" x2="' + (x + 103) + '" y2="103" stroke="' + (i < target ? "#38bdf8" : "#475569") + '" stroke-width="2.5" />';
        }
      }
      var pktLabels = [
        "报文：Hello（发现邻居）",
        "报文：Hello 双向互认（DR/BDR 选举）",
        "报文：空 DD（选 Master/Slave + MTU 校验）",
        "报文：DD（交换 LSDB 目录摘要）",
        "报文：LSR 要缺页 → LSU 送正文 → LSAck 签收",
        "🎉 5 种报文接力完毕，LSDB 100% 同步！"
      ];
      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="OSPF 7 个状态机与 5 种报文">' +
        '<rect x="22" y="18" width="716" height="34" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="380" y="39" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">' + pktLabels[idx] + '</text>' +
        nodes +
        '<rect x="22" y="154" width="716" height="44" rx="8" fill="#0f172a" stroke="#334155" />' +
        '<text x="380" y="174" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">排障速记：Init 查 Hello/单通 · 2-Way (DRother 间正常) · ExStart 查两端 MTU · Full = 完全邻接</text>' +
        '<text x="380" y="190" text-anchor="middle" fill="#94a3b8" font-size="9.8">Master/Slave 只比 Router-ID（越大越主），与 DR 优先级无关！</text>' +
        '</svg>'
      );
    }

    function draw() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (next) {
        current = next;
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * C2-1 实验：lab-core-2-1-ospf-fsm-packets（3 任务）
   * ======================================================================== */
  regLab("lab-core-2-1-ospf-fsm-packets", function (containerEl, onAllMissionsDone) {
    var state = {
      helloArea: "mismatch",
      mtuState: "mismatch",
      twoWayJudge: "fault",
      checked: false,
      tone: "",
      msg: "👋 OSPF 邻居急诊室！依次修好 3 个排查项并点「🔍 重新诊断」！",
      cliOpen: false,
      fired: false,
      missions: [
        { done: false, text: "修复卡在 `Init` 的 Hello 区域参数（两端统一为 Area 0）。" },
        { done: false, text: "修复卡在 `ExStart` 的接口 MTU 不一致（统一为 1500）。" },
        { done: false, text: "正确判断两台普通 `DRother` 停留在 `2-Way` 属正常状态。" }
      ]
    };

    function update() {
      state.missions[0].done = state.helloArea === "ok";
      state.missions[1].done = state.mtuState === "ok";
      state.missions[2].done = state.checked && state.helloArea === "ok" && state.mtuState === "ok" && state.twoWayJudge === "normal";
      if (!state.fired && state.missions.every(function (m) { return m.done; })) {
        state.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 160" role="img" aria-label="OSPF 邻居急诊状态面板">' +
        '<rect x="18" y="18" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.helloArea === "ok" ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="133" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R1 ↔ R2 邻居</text>' +
        '<text x="133" y="80" text-anchor="middle" fill="' + (state.helloArea === "ok" ? "#6ee7b7" : "#fca5a5") + '" font-size="14" font-weight="800">' + (state.helloArea === "ok" ? "Full ✅" : "卡 Init ❌") + '</text>' +
        '<text x="133" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (state.helloArea === "ok" ? "两端均为 Area 0" : "Area 0 vs Area 1") + '</text>' +

        '<rect x="265" y="18" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.mtuState === "ok" ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="380" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R2 ↔ R3 邻居</text>' +
        '<text x="380" y="80" text-anchor="middle" fill="' + (state.mtuState === "ok" ? "#6ee7b7" : "#fca5a5") + '" font-size="14" font-weight="800">' + (state.mtuState === "ok" ? "Full ✅" : "卡 ExStart ❌") + '</text>' +
        '<text x="380" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (state.mtuState === "ok" ? "MTU 统一 1500" : "MTU 1500 vs 1400") + '</text>' +

        '<rect x="512" y="18" width="230" height="122" rx="10" fill="#1e293b" stroke="' + (state.twoWayJudge === "normal" ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="627" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">DRother R4 ↔ R5</text>' +
        '<text x="627" y="80" text-anchor="middle" fill="#fde68a" font-size="14" font-weight="800">停在 2-Way</text>' +
        '<text x="627" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10">你的结论：' + (state.twoWayJudge === "normal" ? "正常 ✅" : "误判为故障") + '</text>' +
        '</svg>'
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + '</div>' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① R1↔R2 Hello 区域</h4><select data-c="hello">' +
        '<option value="mismatch"' + (state.helloArea === "mismatch" ? " selected" : "") + '>错配（Area 0 vs Area 1）</option>' +
        '<option value="ok"' + (state.helloArea === "ok" ? " selected" : "") + '>统一为 Area 0</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② R2↔R3 接口 MTU</h4><select data-c="mtu">' +
        '<option value="mismatch"' + (state.mtuState === "mismatch" ? " selected" : "") + '>不等（1500 vs 1400）</option>' +
        '<option value="ok"' + (state.mtuState === "ok" ? " selected" : "") + '>两端统一为 1500</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ DRother 停在 2-Way</h4><select data-c="twoway">' +
        '<option value="fault"' + (state.twoWayJudge === "fault" ? " selected" : "") + '>是严重故障必须重启</option>' +
        '<option value="normal"' + (state.twoWayJudge === "normal" ? " selected" : "") + '>完全正常无需处理</option></select>' +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 重新诊断</button></div>' +
        '</div></div>' +
        '<div class="lab-feedback' + (state.tone ? " " + state.tone : "") + '">' + state.msg + '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 展开查看排障常用的华为命令</summary>' +
        '<pre class="cli-pre">&lt;R1&gt; display ospf peer brief\n[R2-GigabitEthernet0/0/1] mtu 1500\n[R2-GigabitEthernet0/0/1] ospf mtu-enable</pre></details>';

      onEl(containerEl, '[data-c="hello"]', "change", function (e) { state.helloArea = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="mtu"]', "change", function (e) { state.mtuState = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="twoway"]', "change", function (e) { state.twoWayJudge = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.helloArea !== "ok") errs.push("❌ <strong>Hello 区域不匹配：</strong>Area ID 不一致连 2-Way 都进不去，请统一为 Area 0！");
        if (state.mtuState !== "ok") errs.push("❌ <strong>MTU 不一致：</strong>开启 <code>ospf mtu-enable</code> 后两端 MTU 不等必卡 <code>ExStart</code>！");
        if (state.twoWayJudge !== "normal") errs.push("❌ <strong>误诊了 2-Way：</strong>两台普通 DRother 之间本来就只停在 <code>2-Way</code>，它们各自找 DR/BDR 同步即可！");
        if (errs.length === 0) {
          state.tone = "ok";
          state.msg = "🎉 <strong>诊断满分！</strong>Init / ExStart / 2-Way 三大经典场景你已全部吃透！";
        } else {
          state.tone = "err";
          state.msg = errs.join("<br/>");
        }
        update();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C2-2 图解：viz-core-2-2-ospf-lsa-calc（6 步）
   * ======================================================================== */
  regViz("viz-core-2-2-ospf-lsa-calc", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 6 步", shortLabel: "1. 多区域防环", explain: "<strong>Area 0 是唯一总枢纽：</strong>非骨干区（Area 1 / Area 2）必须直接连着 Area 0，由跨区翻译官 <strong>ABR</strong> 衔接，杜绝非骨干区私连成环！" },
      { badge: "第 2 步 / 共 6 步", shortLabel: "2. 1 类 LSA", explain: "<strong>1 类 Router LSA：</strong>每台路由器自己写，<strong>仅本区内传</strong>，内容是“我是谁，我家门口连着哪些网段和邻居”。" },
      { badge: "第 3 步 / 共 6 步", shortLabel: "3. 2 类 LSA", explain: "<strong>2 类 Network LSA：</strong>广播网班长 <strong>DR</strong> 写，<strong>仅本区内传</strong>，列出这台交换机上挂了哪几台路由器兄弟。" },
      { badge: "第 4 步 / 共 6 步", shortLabel: "4. 3 类 LSA", explain: "<strong>3 类 Summary LSA：</strong><strong>ABR</strong> 写并跨区域传播，只把本区网段整理成简洁摘要告诉隔壁区域（不把细碎拓扑抖出去）。" },
      { badge: "第 5 步 / 共 6 步", shortLabel: "5. 5 类 + OE1/2", explain: "<strong>5 类 External LSA：</strong>海关 <strong>ASBR</strong> 引入外部路由，默认全网普通区通传。<strong>OE2</strong> 只看外部开销，<strong>OE1</strong> 叠加内部+外部总开销！" },
      { badge: "第 6 步 / 共 6 步", shortLabel: "6. 4 类指路", explain: "<strong>4 类 ASBR-Summary LSA：</strong>因为 1 类不出本区，远方路由器不认识 ASBR 是谁，所以由 <strong>ABR</strong> 写 4 类纸条指路：“找那位 ASBR 从我这走！”" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var lsaBadge = [
        "架构：所有非骨干区围绕 Area 0 连接",
        "📄 Type-1 (Router)：本区每台生成，仅本区内传",
        "📄 Type-2 (Network)：DR 生成，仅本区内传",
        "📄 Type-3 (Summary)：ABR 生成，跨区转告网段",
        "📄 Type-5 (External)：ASBR 生成，全网普通区通传",
        "📄 Type-4 (ASBR-Summary)：ABR 生成，告诉大家 ASBR 在哪"
      ][idx];
      return (
        '<svg class="viz-svg" viewBox="0 0 760 236" role="img" aria-label="OSPF 多区域与 1-5 类 LSA 分工">' +
        '<rect x="20" y="14" width="720" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="380" y="34" text-anchor="middle" fill="#7dd3fc" font-size="11.8" font-weight="700">' + lsaBadge + '</text>' +

        '<rect x="24" y="64" width="212" height="148" rx="11" fill="#0b1325" stroke="' + (idx === 1 || idx === 2 ? "#38bdf8" : "#334155") + '" stroke-dasharray="5 4" stroke-width="2" />' +
        '<text x="130" y="88" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">Area 2 (分部区)</text>' +
        '<rect x="56" y="114" width="148" height="58" rx="9" fill="#1e293b" stroke="#38bdf8" />' +
        '<text x="130" y="140" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">R1 (内部)</text>' +
        '<text x="130" y="158" text-anchor="middle" fill="#a7f3d0" font-size="9.6">' + (idx === 5 ? "靠 4 类找到 ASBR!" : "收 1/2/3/4/5 类") + '</text>' +

        '<rect x="274" y="64" width="212" height="148" rx="11" fill="#172554" stroke="' + (idx === 0 || idx === 3 ? "#f59e0b" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="380" y="88" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">Area 0 (骨干总枢纽)</text>' +
        '<rect x="292" y="114" width="84" height="58" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
        '<text x="334" y="140" text-anchor="middle" fill="#fef3c7" font-size="11.5" font-weight="700">ABR</text>' +
        '<text x="334" y="158" text-anchor="middle" fill="#fde68a" font-size="9.2">写 3/4 类</text>' +
        '<rect x="388" y="114" width="84" height="58" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="430" y="140" text-anchor="middle" fill="#d1fae5" font-size="11.5" font-weight="700">ASBR</text>' +
        '<text x="430" y="158" text-anchor="middle" fill="#6ee7b7" font-size="9.2">写 5 类</text>' +

        '<rect x="524" y="64" width="212" height="148" rx="11" fill="#0b1325" stroke="' + (idx === 4 ? "#10b981" : "#334155") + '" stroke-dasharray="5 4" stroke-width="2" />' +
        '<text x="630" y="88" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">外部世界 (Static/BGP)</text>' +
        '<rect x="556" y="114" width="148" height="58" rx="9" fill="#064e3b" stroke="#10b981" />' +
        '<text x="630" y="140" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">203.0.113.0/24</text>' +
        '<text x="630" y="158" text-anchor="middle" fill="#a7f3d0" font-size="9.5">' + (idx === 4 ? "OE1=总开销 / OE2=外部" : "经 ASBR 引入") + '</text>' +

        '<line x1="204" y1="143" x2="292" y2="143" stroke="#38bdf8" stroke-width="3.5" />' +
        '<line x1="472" y1="143" x2="556" y2="143" stroke="#10b981" stroke-width="3.5" />' +
        '</svg>'
      );
    }

    function draw() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (next) {
        current = next;
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * C2-2 实验：lab-core-2-2-ospf-lsa-calc（3 任务）
   * ======================================================================== */
  regLab("lab-core-2-2-ospf-lsa-calc", function (containerEl, onAllMissionsDone) {
    var state = {
      topo: "chain",
      lsa4: "asbr",
      oe1: "b",
      checked: false,
      tone: "",
      msg: "👋 请完成 3 道多区域与 LSA 选型题，点「🔍 检查设计」查看诊断！",
      cliOpen: false,
      fired: false,
      missions: [
        { done: false, text: "修复违规串联：让 Area 2 正确直接连接到骨干 Area 0。" },
        { done: false, text: "选出 4 类 ASBR-Summary LSA 的正确生成者。" },
        { done: false, text: "算出 OE1 模式下 R1 应该选哪台 ASBR（A 总 20 vs B 总 105）。" }
      ]
    };

    function update() {
      state.missions[0].done = state.topo === "star";
      state.missions[1].done = state.lsa4 === "abr";
      state.missions[2].done = state.checked && state.topo === "star" && state.lsa4 === "abr" && state.oe1 === "a";
      if (!state.fired && state.missions.every(function (m) { return m.done; })) {
        state.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 156" role="img" aria-label="多区域与 OE1 诊断面板">' +
        '<rect x="18" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (state.topo === "star" ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="133" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">① 多区域连接</text>' +
        '<text x="133" y="84" text-anchor="middle" fill="' + (state.topo === "star" ? "#6ee7b7" : "#fca5a5") + '" font-size="12" font-weight="700">' + (state.topo === "star" ? "Area 1/2 均连 Area 0 ✅" : "Area 0 — 1 — 2 ❌") + '</text>' +
        '<rect x="265" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (state.lsa4 === "abr" ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="380" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">② 谁写 4 类 LSA？</text>' +
        '<text x="380" y="84" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="800">' + state.lsa4.toUpperCase() + '</text>' +
        '<rect x="512" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (state.oe1 === "a" ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="627" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">③ OE1 选哪台出口？</text>' +
        '<text x="627" y="84" text-anchor="middle" fill="#6ee7b7" font-size="13.5" font-weight="800">ASBR-' + state.oe1.toUpperCase() + '</text>' +
        '<text x="627" y="108" text-anchor="middle" fill="#cbd5e1" font-size="9.8">A: 10+10=20 | B: 100+5=105</text>' +
        '</svg>'
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + '</div>' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① Area 2 怎么连接？</h4><select data-c="topo">' +
        '<option value="chain"' + (state.topo === "chain" ? " selected" : "") + '>挂在 Area 1 后面（违规）</option>' +
        '<option value="star"' + (state.topo === "star" ? " selected" : "") + '>直接连接到 Area 0</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② 4 类 LSA 生成者</h4><select data-c="lsa4">' +
        '<option value="asbr"' + (state.lsa4 === "asbr" ? " selected" : "") + '>ASBR</option>' +
        '<option value="abr"' + (state.lsa4 === "abr" ? " selected" : "") + '>ABR</option>' +
        '<option value="dr"' + (state.lsa4 === "dr" ? " selected" : "") + '>DR</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ OE1 最优出口</h4><select data-c="oe1">' +
        '<option value="b"' + (state.oe1 === "b" ? " selected" : "") + '>ASBR-B（外部开销 5）</option>' +
        '<option value="a"' + (state.oe1 === "a" ? " selected" : "") + '>ASBR-A（总开销 20）</option></select>' +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 检查设计</button></div>' +
        '</div></div>' +
        '<div class="lab-feedback' + (state.tone ? " " + state.tone : "") + '">' + state.msg + '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 展开查看多区域与 OE1 配置命令</summary>' +
        '<pre class="cli-pre">display ospf lsdb\nospf 1\n import-route static type 1</pre></details>';

      onEl(containerEl, '[data-c="topo"]', "change", function (e) { state.topo = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="lsa4"]', "change", function (e) { state.lsa4 = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="oe1"]', "change", function (e) { state.oe1 = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.topo !== "star") errs.push("❌ <strong>拓扑违规：</strong>非骨干区必须直接连接 <strong>Area 0</strong>！");
        if (state.lsa4 !== "abr") errs.push("❌ <strong>4 类生成者选错：</strong>4 类纸条是站在区域交界处的 <strong>ABR</strong> 写给远方设备的！");
        if (state.oe1 !== "a") errs.push("❌ <strong>OE1 算错：</strong>OE1 要把内部+外部相加：ASBR-A=20 远小于 ASBR-B=105！");
        if (errs.length === 0) {
          state.tone = "ok";
          state.msg = "🎉 <strong>满分通关！</strong>多区域防环、1~5 类 LSA 和 OE1/OE2 你已全盘拿下！";
        } else {
          state.tone = "err";
          state.msg = errs.join("<br/>");
        }
        update();
        render();
      });
    }
    render();
  });

  /* ========================================================================
   * C2-3 图解：viz-core-2-3-ospf-special-summary（6 步）
   * ======================================================================== */
  regViz("viz-core-2-3-ospf-special-summary", function (containerEl) {
    var steps = [
      { badge: "第 1 步 / 共 6 步", shortLabel: "1. 普通区爆红", explain: "<strong>灾难现场：</strong>Area 2 的小路由器 R1 内存上限只有 3 条，却收到 1/2/3/4/5 类共 14 条 LSA，直接报警红灯！" },
      { badge: "第 2 步 / 共 6 步", shortLabel: "2. Stub 拦外网", explain: "<strong>Stub（全员配 <code>stub</code>，E=0）：</strong>ABR 拦下 4 类、5 类外部纸条，发 1 条 <strong>3 类默认路由</strong>给 R1。严禁区内有 ASBR！" },
      { badge: "第 3 步 / 共 6 步", shortLabel: "3. Totally Stub", explain: "<strong>极致瘦身：</strong>仅在 ABR 加 <code>stub no-summary</code>，连跨区 3 类明细也拦下！R1 瞬间清爽绿灯！" },
      { badge: "第 4 步 / 共 6 步", shortLabel: "4. NSSA 7类", explain: "<strong>本地有专线怎么办？</strong>Area 1 配成 <strong>NSSA</strong>（全员 E=0, N=1），挡住外来 4/5 类，特批本地 R5 发 <strong>7 类 LSA</strong>！" },
      { badge: "第 5 步 / 共 6 步", shortLabel: "5. 7 转 5", explain: "<strong>神奇翻译官：</strong>R5 的 7 类 LSA 走到本区 ABR（R4）时，R4 自动把它<strong>翻译成 5 类 LSA</strong> 发往 Area 0 总部！" },
      { badge: "第 6 步 / 共 6 步", shortLabel: "6. 路由汇总", explain: "<strong>源头打包：</strong>谁生的纸条找谁打包——3 类找 ABR 配 <code>abr-summary</code>，5 类找 ASBR 配 <code>asbr-summary</code>！" }
    ];
    var current = 0;

    function buildSvg(idx) {
      var r1Mem = idx === 0 ? "14/3 条 🔥爆表" : idx === 1 ? "7/3 条 ⚠️偏多" : "2/3 条 ✅清爽";
      var r1Color = idx === 0 ? "#ef4444" : idx === 1 ? "#f59e0b" : "#10b981";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 226" role="img" aria-label="OSPF Stub Totally Stub NSSA 7转5 与汇总动画">' +
        '<rect x="24" y="54" width="196" height="140" rx="11" fill="#0b1325" stroke="' + r1Color + '" stroke-width="2.4" />' +
        '<text x="122" y="80" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Area 2 · R1 (门店)</text>' +
        '<text x="122" y="108" text-anchor="middle" fill="' + r1Color + '" font-size="12" font-weight="800">' + r1Mem + '</text>' +
        '<text x="122" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (idx === 0 ? "普通区: 收全量" : idx === 1 ? "Stub: 挡 4/5 类" : "Totally Stub: 只留默认!") + '</text>' +
        '<text x="122" y="164" text-anchor="middle" fill="#fde68a" font-size="9.6">' + (idx === 5 ? "abr-summary 3类打包" : "E-bit 须两端一致") + '</text>' +

        '<rect x="276" y="54" width="208" height="140" rx="11" fill="#172554" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="380" y="80" text-anchor="middle" fill="#7dd3fc" font-size="12.5" font-weight="700">Area 0 (骨干区)</text>' +
        '<text x="380" y="114" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">🚫 严禁配 Stub / NSSA</text>' +
        '<text x="380" y="144" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (idx === 4 ? "收到 R4 转来的 5 类!" : idx === 5 ? "asbr-summary 5类打包" : "中转全部跨区消息") + '</text>' +

        '<rect x="540" y="54" width="196" height="140" rx="11" fill="#0b1325" stroke="' + (idx >= 3 ? "#10b981" : "#64748b") + '" stroke-width="2.4" />' +
        '<text x="638" y="80" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Area 1 · R5 (专线)</text>' +
        '<text x="638" y="112" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">' + (idx >= 3 ? "NSSA: 发 7 类" : "本地接外部专线") + '</text>' +
        '<text x="638" y="144" text-anchor="middle" fill="#fde68a" font-size="10.2">' + (idx === 4 ? "R4(ABR) 自动 7 → 5 ✅" : "10.0.5.0/24") + '</text>' +

        '<line x1="220" y1="124" x2="276" y2="124" stroke="' + r1Color + '" stroke-width="4" />' +
        '<line x1="484" y1="124" x2="540" y2="124" stroke="#10b981" stroke-width="4" />' +
        '</svg>'
      );
    }

    function draw() {
      renderVizShell(containerEl, steps, current, buildSvg(current), function (next) {
        current = next;
        draw();
      });
    }
    draw();
  });

  /* ========================================================================
   * C2-3 实验：lab-core-2-3-ospf-special-summary（4 任务）
   * ======================================================================== */
  regLab("lab-core-2-3-ospf-special-summary", function (containerEl, onAllMissionsDone) {
    var state = {
      area2: "normal",
      area1: "normal",
      area0: "normal",
      summary: "none",
      checked: false,
      tone: "",
      msg: "👋 终极 OSPF 瘦身挑战！配好 Area 2 Totally Stub、Area 1 NSSA、守住 Area 0、并配对汇总！",
      cliOpen: false,
      fired: false,
      missions: [
        { done: false, text: "把 Area 2 配成 `Totally Stub`（双端 Stub + ABR `no-summary`）拯救 R1。" },
        { done: false, text: "把 Area 1 配成 `NSSA`，打通 R5 的本地专线「7 转 5」。" },
        { done: false, text: "守住铁律：骨干区域 `Area 0` 保持普通区域，绝不配特区。" },
        { done: false, text: "选对汇总位置：3 类在 ABR 配 `abr-summary`，5 类在 ASBR 配 `asbr-summary`。" }
      ]
    };

    function update() {
      state.missions[0].done = state.area2 === "tstub";
      state.missions[1].done = state.area1 === "nssa";
      state.missions[2].done = state.area0 === "normal";
      state.missions[3].done = state.checked && state.area2 === "tstub" && state.area1 === "nssa" && state.area0 === "normal" && state.summary === "both";
      if (!state.fired && state.missions.every(function (m) { return m.done; })) {
        state.fired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var a2Ok = state.area2 === "tstub";
      var a1Ok = state.area1 === "nssa";
      var a0Ok = state.area0 === "normal";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 156" role="img" aria-label="OSPF 特殊区域实时调试面板">' +
        '<rect x="18" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (a2Ok ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="133" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Area 2 (上限 3 条)</text>' +
        '<text x="133" y="84" text-anchor="middle" fill="' + (a2Ok ? "#6ee7b7" : "#fca5a5") + '" font-size="12.5" font-weight="800">' + (a2Ok ? "Totally Stub ✅" : state.area2 === "stub" ? "普通 Stub (7条仍多)" : state.area2 === "mismatch" ? "单端 Stub 断邻!" : "爆表中 14 条!") + '</text>' +

        '<rect x="265" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (a0Ok ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="380" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Area 0 (骨干总枢纽)</text>' +
        '<text x="380" y="84" text-anchor="middle" fill="' + (a0Ok ? "#6ee7b7" : "#fca5a5") + '" font-size="12.5" font-weight="800">' + (a0Ok ? "普通区域 ✅" : "❌ 严禁设成 Stub!") + '</text>' +

        '<rect x="512" y="18" width="230" height="118" rx="10" fill="#1e293b" stroke="' + (a1Ok ? "#10b981" : "#ef4444") + '" stroke-width="2" />' +
        '<text x="627" y="48" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">Area 1 (R5 接专线)</text>' +
        '<text x="627" y="84" text-anchor="middle" fill="' + (a1Ok ? "#6ee7b7" : "#fca5a5") + '" font-size="12.5" font-weight="800">' + (a1Ok ? "NSSA 7→5 ✅" : state.area1 === "stub" ? "❌ Stub 堵死专线!" : "未瘦身 (14 条)") + '</text>' +
        '</svg>'
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;
      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box"><div class="viz-stage">' + buildSvg() + '</div>' +
        '<div class="lab-controls-grid">' +
        '<div class="lab-ctrl-card"><h4>① Area 2 配置</h4><select data-c="a2">' +
        '<option value="normal"' + (state.area2 === "normal" ? " selected" : "") + '>保持普通区域（爆表）</option>' +
        '<option value="mismatch"' + (state.area2 === "mismatch" ? " selected" : "") + '>仅 ABR 配 stub（暗号断）</option>' +
        '<option value="stub"' + (state.area2 === "stub" ? " selected" : "") + '>双端配普通 stub</option>' +
        '<option value="tstub"' + (state.area2 === "tstub" ? " selected" : "") + '>Totally Stub (双端+no-summary)</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>② Area 1 与 Area 0</h4><select data-c="a1" style="margin-bottom:6px;">' +
        '<option value="normal"' + (state.area1 === "normal" ? " selected" : "") + '>Area 1：普通区域</option>' +
        '<option value="stub"' + (state.area1 === "stub" ? " selected" : "") + '>Area 1：配 Stub</option>' +
        '<option value="nssa"' + (state.area1 === "nssa" ? " selected" : "") + '>Area 1：双端配 NSSA</option></select>' +
        '<select data-c="a0">' +
        '<option value="normal"' + (state.area0 === "normal" ? " selected" : "") + '>Area 0：普通区域</option>' +
        '<option value="stub"' + (state.area0 === "stub" ? " selected" : "") + '>Area 0：强行配 Stub</option></select></div>' +
        '<div class="lab-ctrl-card"><h4>③ 路由汇总配置</h4><select data-c="sum">' +
        '<option value="none"' + (state.summary === "none" ? " selected" : "") + '>暂不汇总</option>' +
        '<option value="wrong"' + (state.summary === "wrong" ? " selected" : "") + '>只配 abr-summary 管全部</option>' +
        '<option value="both"' + (state.summary === "both" ? " selected" : "") + '>ABR配abr-summary + ASBR配asbr-summary</option></select>' +
        '<button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 提交全网体检</button></div>' +
        '</div></div>' +
        '<div class="lab-feedback' + (state.tone ? " " + state.tone : "") + '">' + state.msg + '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '><summary>👀 展开查看完整华为 CLI 参考配置</summary>' +
        '<pre class="cli-pre"># Area 2 Totally Stub\n[R1-ospf-1-area-0.0.0.2] stub\n[R3-ospf-1-area-0.0.0.2] stub no-summary\n# Area 1 NSSA\n[R4-ospf-1-area-0.0.0.1] nssa\n[R5-ospf-1-area-0.0.0.1] nssa\n# 路由汇总\n[R3-ospf-1-area-0.0.0.2] abr-summary 172.16.0.0 255.255.252.0\n[R2-ospf-1] asbr-summary 192.168.0.0 255.255.252.0</pre></details>';

      onEl(containerEl, '[data-c="a2"]', "change", function (e) { state.area2 = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="a1"]', "change", function (e) { state.area1 = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="a0"]', "change", function (e) { state.area0 = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-c="sum"]', "change", function (e) { state.summary = e.target.value; state.checked = false; update(); render(); });
      onEl(containerEl, '[data-act="check"]', "click", function () {
        state.checked = true;
        var errs = [];
        if (state.area2 === "mismatch") errs.push("❌ <strong>Area 2 断邻：</strong>只改 ABR 没改 R1，Hello E-bit 暗号不一致！");
        else if (state.area2 === "stub") errs.push("⚠️ <strong>Area 2 还是超内存：</strong>普通 Stub 还有 3 类跨区明细，请升级为 <strong>Totally Stub</strong>！");
        else if (state.area2 !== "tstub") errs.push("❌ <strong>Area 2 爆表：</strong>请配成 <strong>Totally Stub</strong>！");
        if (state.area1 === "stub") errs.push("❌ <strong>Area 1 专线断了：</strong>Stub 严禁区内有 ASBR，请改用 <strong>NSSA</strong>！");
        else if (state.area1 !== "nssa") errs.push("❌ <strong>Area 1 未瘦身：</strong>请双端配成 <strong>NSSA</strong>！");
        if (state.area0 !== "normal") errs.push("❌ <strong>严重违规：</strong>骨干区域 <strong>Area 0</strong> 绝对禁止配成 Stub！");
        if (state.summary === "wrong") errs.push("❌ <strong>汇总命令选错：</strong>`abr-summary` 只管 3 类，外部 5 类必须找 ASBR 配 `asbr-summary`！");
        else if (state.summary !== "both") errs.push("⚠️ <strong>尚未配置汇总：</strong>请选择「ABR 配 abr-summary + ASBR 配 asbr-summary」！");
        if (errs.length === 0) {
          state.tone = "ok";
          state.msg = "🎉 <strong>全网 100% 绿灯通关！</strong>OSPF 特殊区域与路由汇总已毕业，快去下方「毕业实战沙盘」挑战 5 关真机拓扑吧！";
        } else {
          state.tone = "err";
          state.msg = errs.join("<br/>");
        }
        update();
        render();
      });
    }
    render();
  });
})();
