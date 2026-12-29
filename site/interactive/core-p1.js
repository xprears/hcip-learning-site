/* 数通小白成长营 — 阶段二 HCIP-Core 批量补充互动组件 (Batch A: 设备架构 & IS-IS) */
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

  function onEl(root, selector, eventName, handler) {
    var el = root.querySelector(selector);
    if (el) {
      el.addEventListener(eventName, handler);
    }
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
            escapeHtml(m.text) +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  /* ========================================================================
   * 图解 C1：viz-three-planes-fib（三平面分离 + MPU/LPU/SFU + RIB->FIB + 引入）
   * ======================================================================== */
  function mountVizThreePlanesFib(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. 三平面硬件分工",
        explain:
          "<strong>框式核心三大板卡各干各的：</strong>顶部 <strong>管理平面</strong> 负责 SSH/SNMP 运维；中间 <strong>控制平面（MPU 主控板）</strong> 运行 OSPF/IS-IS/BGP 算最优路由；底部 <strong>转发平面（LPU 业务线卡 + SFU 交换网板）</strong> 用硬件芯片纳秒级搬运业务包，CPU 再忙也不拖慢视频会议！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. RIB 优先级选优",
        explain:
          "<strong>RIB 像总参谋部比武台：</strong>去往 <code>10.8.8.0/24</code> 同时收到 OSPF(10)、IS-IS(15) 和静态(60) 三条候选路线。规则铁律：<strong>优先级数字越小越可信！</strong>于是 OSPF（<code>10</code>）胜出标为 <code>Active</code> 冠军，其余两位坐冷板凳。"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. 下发硬件 FIB 极速转",
        explain:
          "<strong>把干货精简贴进 LPU 芯片：</strong>RIB 选好的冠军路线（目标前缀 + 出接口 <code>G1/0/2</code> + 下一跳 MAC）被下发到业务线卡的 <strong>FIB 转发表</strong>。真实数据包从 <code>G1/0/1</code> 进来，经过 <strong>SFU 立交桥</strong> 直接从 <code>G1/0/2</code> 射出，全程根本不用打扰主控 CPU！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. 跨协议路由引入",
        explain:
          "<strong>import-route 打通两套语言：</strong>公司边界左边跑 OSPF、右边连静态专线。只要那条静态路由<strong>已经生效进入本地 RIB（Active）</strong>，敲下 <code>import-route static</code> 就能把它贴上 OSPF 外部标签（5 类 LSA）通告给全网邻居！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      var hlMgmt = idx === 0;
      var hlCtrl = idx === 0 || idx === 1 || idx === 3;
      var hlFwd = idx === 0 || idx === 2;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="高端框式路由器三平面分离与 RIB/FIB 工作流">' +
        /* 管理平面 */
        '<rect x="24" y="14" width="712" height="50" rx="10" fill="#1e293b" stroke="' + (hlMgmt ? "#8b5cf6" : "#334155") + '" stroke-width="' + (hlMgmt ? 2.4 : 1.5) + '" />' +
        '<text x="42" y="36" fill="#c4b5fd" font-size="12.5" font-weight="700">🛠️ 管理平面（运维入口）</text>' +
        '<text x="42" y="53" fill="#cbd5e1" font-size="10.8">SSH / STelnet 命令行 · SNMP 监控 · NETCONF 自动化配置（不直接参与业务包转发）</text>' +

        /* 控制平面 MPU */
        '<rect x="24" y="76" width="712" height="90" rx="11" fill="#172554" stroke="' + (hlCtrl ? "#38bdf8" : "#334155") + '" stroke-width="' + (hlCtrl ? 2.6 : 1.5) + '" />' +
        '<text x="42" y="98" fill="#7dd3fc" font-size="12.5" font-weight="700">🧠 控制平面（MPU 主控板 · CPU 软件内存）</text>' +

        '<rect x="40" y="110" width="218" height="44" rx="8" fill="#0f172a" stroke="' + (idx === 1 ? "#f59e0b" : "#38bdf8") + '" stroke-width="1.8" />' +
        '<text x="149" y="129" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">多协议候选池 (RIB)</text>' +
        '<text x="149" y="145" text-anchor="middle" fill="#e2e8f0" font-size="10">OSPF(10) · IS-IS(15) · Static(60)</text>' +

        '<line x1="258" y1="132" x2="292" y2="132" stroke="#10b981" stroke-width="2.5" />' +

        '<rect x="292" y="110" width="216" height="44" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
        '<text x="400" y="129" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">🏆 冠军 Active 路由</text>' +
        '<text x="400" y="145" text-anchor="middle" fill="#ffffff" font-size="10">10.8.8.0/24 → OSPF (Pref=10)</text>' +

        '<rect x="524" y="110" width="196" height="44" rx="8" fill="' + (idx === 3 ? "#451a03" : "#0f172a") + '" stroke="' + (idx === 3 ? "#f59e0b" : "#475569") + '" stroke-width="1.8" />' +
        '<text x="622" y="129" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">' + (idx === 3 ? "🔄 import-route 生效!" : "跨协议引入接口") + '</text>' +
        '<text x="622" y="145" text-anchor="middle" fill="#cbd5e1" font-size="9.8">仅 Active 路由可引入他协议</text>' +

        /* RIB -> FIB 箭头 */
        '<line x1="400" y1="166" x2="400" y2="188" stroke="' + (idx === 2 ? "#10b981" : "#38bdf8") + '" stroke-width="3.5" />' +
        '<text x="412" y="182" fill="#6ee7b7" font-size="10" font-weight="700">⬇ 仅下发最优表项至硬件芯片</text>' +

        /* 转发平面 LPU + SFU */
        '<rect x="24" y="190" width="712" height="72" rx="11" fill="#064e3b" fill-opacity="0.35" stroke="' + (hlFwd ? "#10b981" : "#334155") + '" stroke-width="' + (hlFwd ? 2.6 : 1.5) + '" />' +
        '<text x="42" y="210" fill="#6ee7b7" font-size="12" font-weight="700">⚡ 转发平面（硬件 ASIC/NP 芯片 · 线速不卡顿）</text>' +

        '<rect x="40" y="218" width="188" height="34" rx="7" fill="#1e293b" stroke="#10b981" />' +
        '<text x="134" y="239" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">LPU 线卡 #1 (G1/0/1 进)</text>' +

        '<line x1="228" y1="235" x2="278" y2="235" stroke="#10b981" stroke-width="4" />' +

        '<rect x="278" y="218" width="204" height="34" rx="7" fill="#064e3b" stroke="#34d399" stroke-width="1.8" />' +
        '<text x="380" y="239" text-anchor="middle" fill="#ecfdf5" font-size="10.5" font-weight="700">SFU 交换网板 + FIB 速查卡</text>' +

        '<line x1="482" y1="235" x2="532" y2="235" stroke="#10b981" stroke-width="4" />' +

        '<rect x="532" y="218" width="188" height="34" rx="7" fill="#1e293b" stroke="#10b981" />' +
        '<text x="626" y="239" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">LPU 线卡 #2 (G1/0/2 出)</text>' +
        '</svg>'
      );
    }

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, i) {
          return (
            '<button type="button" class="btn-dark' +
            (i === current ? " active" : "") +
            '" data-step="' +
            i +
            '">' +
            escapeHtml(s.shortLabel) +
            '</button>'
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        '  </div>' +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        '</span>' +
        step.explain +
        '</div>' +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        '>← 上一步</button>' +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        '>下一步 →</button>' +
        '      </div>' +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      onEl(containerEl, '[data-act="prev"]', "click", function () {
        if (current > 0) {
          current -= 1;
          render();
        }
      });
      onEl(containerEl, '[data-act="next"]', "click", function () {
        if (current < steps.length - 1) {
          current += 1;
          render();
        }
      });
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (var i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            render();
          });
        })(stepBtns[i]);
      }
    }

    render();
  }

  /* ========================================================================
   * 实验 C1：lab-rib-fib-import（RIB 优先级选优 + FIB 下发 + 静态路由引入）
   * ======================================================================== */
  function mountLabRibFibImport(containerEl, onAllMissionsDone) {
    var state = {
      pickWinner: "static",
      staticAlive: "dead",
      importCmd: "off",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>欢迎来到核心路由选优实验室！</strong>先看看 R1 的三协议候选池，判断谁会赢下 RIB 写进 FIB，再亲手把一条静态专线成功引入 OSPF！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "正确判断 OSPF(10)、IS-IS(15)、Static(60) 竞争时谁胜出下发到硬件 FIB。" },
        { done: false, text: "先确保静态路由下一跳可达（成为 Active），再开启 import-route static 成功引入 OSPF。" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.pickWinner === "ospf";
      state.missions[1].done =
        state.checked && state.staticAlive === "active" && state.importCmd === "on";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var winnerOk = state.pickWinner === "ospf";
      var importOk = state.staticAlive === "active" && state.importCmd === "on";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="RIB 优先级竞选与静态路由引入模拟图">' +
        '<rect x="18" y="12" width="724" height="26" rx="7" fill="' + (winnerOk && importOk ? "#064e3b" : "#1e293b") + '" stroke="' + (winnerOk && importOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (winnerOk && importOk
          ? "🎉 选优准确 + 静态专线已成功引入 OSPF 通告全网！"
          : "目标网段 10.8.8.0/24 竞争中：优先级数值越小越优先！") +
        '</text>' +

        /* 左：RIB 表格 */
        '<rect x="20" y="54" width="330" height="148" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="185" y="76" text-anchor="middle" fill="#7dd3fc" font-size="12.5" font-weight="700">📋 R1 RIB 路由信息库 (软件选优)</text>' +

        '<rect x="34" y="88" width="302" height="30" rx="6" fill="' + (winnerOk ? "#064e3b" : "#0f172a") + '" stroke="' + (winnerOk ? "#10b981" : "#475569") + '" />' +
        '<text x="46" y="107" fill="#f8fafc" font-size="10.8" font-weight="700">OSPF 内部  |  Pref = 10  |  10.8.8.0/24</text>' +
        '<text x="322" y="107" text-anchor="end" fill="#6ee7b7" font-size="10">Active 🏆</text>' +

        '<rect x="34" y="124" width="302" height="30" rx="6" fill="#0f172a" stroke="#475569" />' +
        '<text x="46" y="143" fill="#cbd5e1" font-size="10.8">IS-IS      |  Pref = 15  |  10.8.8.0/24</text>' +
        '<text x="322" y="143" text-anchor="end" fill="#94a3b8" font-size="10">Inactive</text>' +

        '<rect x="34" y="160" width="302" height="30" rx="6" fill="#0f172a" stroke="#475569" />' +
        '<text x="46" y="179" fill="#cbd5e1" font-size="10.8">Static     |  Pref = 60  |  10.8.8.0/24</text>' +
        '<text x="322" y="179" text-anchor="end" fill="#94a3b8" font-size="10">Inactive</text>' +

        /* 右：静态引入 */
        '<rect x="394" y="54" width="346" height="148" rx="11" fill="#1e293b" stroke="' + (importOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="567" y="76" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="700">🔄 专线 172.16.9.0/24 引入 OSPF 状态</text>' +

        '<rect x="412" y="92" width="310" height="40" rx="8" fill="' + (state.staticAlive === "active" ? "#064e3b" : "#450a0a") + '" stroke="' + (state.staticAlive === "active" ? "#10b981" : "#ef4444") + '" />' +
        '<text x="567" y="116" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' +
        (state.staticAlive === "active"
          ? "✅ 静态下一跳可达 → 已进入 RIB (Active)"
          : "❌ 下一跳断开 → 未进入本地 RIB!") +
        '</text>' +

        '<rect x="412" y="144" width="310" height="42" rx="8" fill="' + (importOk ? "#064e3b" : "#0f172a") + '" stroke="' + (importOk ? "#34d399" : "#475569") + '" />' +
        '<text x="567" y="169" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">' +
        (state.importCmd === "off"
          ? "未执行 import-route static（邻居看不到）"
          : importOk
          ? "🚀 邻居已收到 5 类 LSA (172.16.9.0/24)!"
          : "⚠️ 已敲引入，但本机没生效 → 无法发出!") +
        '</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      return (
        "# 华为 YunShan OS / VRP 查表与路由引入示例\n" +
        "<R1> display ip routing-table 10.8.8.0\n" +
        "<R1> display fib 10.8.8.0\n\n" +
        "# 静态专线与引入到 OSPF：\n" +
        (state.staticAlive === "active"
          ? "ip route-static 172.16.9.0 255.255.255.0 10.0.12.2  # 下一跳可达 ✅\n"
          : "# 静态下一跳不可达，不会进入 Active RIB ❌\n") +
        "ospf 1\n" +
        (state.importCmd === "on"
          ? " import-route static\n"
          : " # 尚未配置 import-route static\n") +
        " area 0.0.0.0"
      );
    }

    function runCheck() {
      state.checked = true;
      var msgs = [];
      if (state.pickWinner !== "ospf") {
        msgs.push("❌ <strong>FIB 冠军选错了：</strong>记住华为设备优先级<strong>越小越可信</strong>！OSPF(<code>10</code>) &lt; IS-IS(<code>15</code>) &lt; Static(<code>60</code>)，所以应选 <strong>OSPF 内部</strong>！");
      }
      if (state.staticAlive !== "active") {
        msgs.push("❌ <strong>静态路由还没生效：</strong>下一跳断着，路由连本机 RIB 都没进，敲再多遍引入命令也发不出去！");
      }
      if (state.importCmd !== "on") {
        msgs.push("⚠️ <strong>尚未开启路由引入：</strong>请在 OSPF 里开启 <code>import-route static</code>，把生效的静态专线共享给全网邻居。");
      }

      if (msgs.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>全部通关！</strong>你已经掌握了高端路由器的选优法则：OSPF(10) 赢得 <strong>RIB Active</strong> 下发至硬件 <strong>FIB</strong>；静态专线先确保本机生效，再经 <code>import-route static</code> 成功共享给全网！";
      } else {
        state.feedbackTone = "err";
        state.feedbackHtml = msgs.join("<br/>");
      }
      updateMissionsAndCheck();
      render();
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        '  </div>' +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>① 谁会胜出下发给硬件 FIB？</h4>' +
        '      <select data-ctrl="winner">' +
        '        <option value="static"' + (state.pickWinner === "static" ? " selected" : "") + '>Static 静态路由（Pref 60）</option>' +
        '        <option value="isis"' + (state.pickWinner === "isis" ? " selected" : "") + '>IS-IS 路由（Pref 15）</option>' +
        '        <option value="ospf"' + (state.pickWinner === "ospf" ? " selected" : "") + '>OSPF 内部路由（Pref 10）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② 静态专线下一跳状态</h4>' +
        '      <select data-ctrl="alive">' +
        '        <option value="dead"' + (state.staticAlive === "dead" ? " selected" : "") + '>下一跳断开（未进 Active RIB）</option>' +
        '        <option value="active"' + (state.staticAlive === "active" ? " selected" : "") + '>下一跳可达（已进 Active RIB）</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ OSPF 引入开关 &amp; 验证</h4>' +
        '      <select data-ctrl="imp">' +
        '        <option value="off"' + (state.importCmd === "off" ? " selected" : "") + '>不引入（默认隔离）</option>' +
        '        <option value="on"' + (state.importCmd === "on" ? " selected" : "") + '>开启 import-route static</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 验证 FIB 与引入结果</button>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '>' +
        '  <summary>👀 展开查看当前配置对应的华为 CLI 命令</summary>' +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + '</pre>' +
        '</details>';

      onEl(containerEl, '[data-ctrl="winner"]', "change", function (e) {
        state.pickWinner = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="alive"]', "change", function (e) {
        state.staticAlive = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="imp"]', "change", function (e) {
        state.importCmd = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  /* ========================================================================
   * 图解 C2：viz-isis-levels-dis（NET解剖 + Level分层 + DIS抢占 + CSNP/PSNP）
   * ======================================================================== */
  function mountVizIsisLevelsDis(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. NET 三段拆解",
        explain:
          "<strong>10 秒看懂 NET 地址：</strong><code>49.0001.0000.0000.0001.00</code> 拆成三段——前面 <code>49.0001</code> 是<strong>区域号（同区一致）</strong>，中间 6 字节 <code>0000.0000.0001</code> 是<strong>路由器身份证（全网唯一）</strong>，结尾永远固定 <code>00</code>！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. L1 / L2 / L1-2 建邻",
        explain:
          "<strong>边界画在“路由器身上”：</strong><strong>L1</strong> 只能跟<strong>同区</strong>的 L1 或 L1-2 建邻（靠 L1-2 的 ATT 置位拿默认路由出小区）；<strong>L2</strong> 无视区域号差异，跨区连成连续的骨干网；华为设备默认是双面人 <strong>L1-2</strong>！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. DIS 抢占（无副班长）",
        explain:
          "<strong>脾气和 OSPF 刚好相反！</strong>新接入的路由器优先级设为 <code>100</code>（大于原 DIS 默认的 <code>64</code>），立刻<strong>抢占上位</strong>成为新 DIS！而且 IS-IS 里<strong>没有备份的 BDIS</strong>，挂了再重新选。"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. CSNP / PSNP 同步",
        explain:
          "<strong>极简两步对账单：</strong>DIS 每隔 10 秒向全网广播一份完整地图目录（<strong>CSNP</strong>）；普通路由器 R2 一核对发现少了一页 <code>LSP #3</code>，立刻发一句 <strong>PSNP</strong> 索要缺页，DIS 补发完毕瞬间对齐！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="IS-IS NET 地址三段拆解示意图">' +
          '<rect x="44" y="28" width="672" height="58" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="380" y="65" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="800" font-family="ui-monospace, monospace">49.0001 . 0000.0000.0001 . 00</text>' +

          '<line x1="165" y1="86" x2="145" y2="122" stroke="#38bdf8" stroke-width="2.5" />' +
          '<line x1="380" y1="86" x2="380" y2="122" stroke="#10b981" stroke-width="2.5" />' +
          '<line x1="600" y1="86" x2="618" y2="122" stroke="#f59e0b" stroke-width="2.5" />' +

          '<rect x="34" y="124" width="218" height="106" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="143" y="150" text-anchor="middle" fill="#e0f2fe" font-size="13.5" font-weight="700">① Area ID (区域号)</text>' +
          '<text x="143" y="176" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">49.0001</text>' +
          '<text x="143" y="200" text-anchor="middle" fill="#cbd5e1" font-size="10.5">同区 L1 路由器必须一样</text>' +
          '<text x="143" y="216" text-anchor="middle" fill="#cbd5e1" font-size="10">49 代表常用私有地址空间</text>' +

          '<rect x="268" y="124" width="224" height="106" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
          '<text x="380" y="150" text-anchor="middle" fill="#d1fae5" font-size="13.5" font-weight="700">② System ID (身份证)</text>' +
          '<text x="380" y="176" text-anchor="middle" fill="#34d399" font-size="12" font-weight="700">0000.0000.0001</text>' +
          '<text x="380" y="200" text-anchor="middle" fill="#cbd5e1" font-size="10.5">固定 6 字节 · 全网绝对唯一!</text>' +
          '<text x="380" y="216" text-anchor="middle" fill="#a7f3d0" font-size="10">常用 Loopback IP 改写防撞号</text>' +

          '<rect x="508" y="124" width="218" height="106" rx="11" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="617" y="150" text-anchor="middle" fill="#fef3c7" font-size="13.5" font-weight="700">③ NSEL (固定后缀)</text>' +
          '<text x="617" y="176" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="700">00</text>' +
          '<text x="617" y="200" text-anchor="middle" fill="#cbd5e1" font-size="10.5">固定 1 字节</text>' +
          '<text x="617" y="216" text-anchor="middle" fill="#fde68a" font-size="10">IP 路由网络永远写死 00</text>' +
          '</svg>'
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="IS-IS Level-1 Level-2 Level-1-2 分层拓扑">' +
          '<rect x="20" y="34" width="276" height="188" rx="12" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="5 4" />' +
          '<text x="158" y="58" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="700">Area 49.0001 (分部小区)</text>' +

          '<rect x="464" y="34" width="276" height="188" rx="12" fill="#0b1325" stroke="#10b981" stroke-dasharray="5 4" />' +
          '<text x="602" y="58" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">Area 49.0002 (总部骨干)</text>' +

          '<line x1="176" y1="130" x2="296" y2="130" stroke="#38bdf8" stroke-width="4" />' +
          '<text x="236" y="118" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-weight="700">L1 邻接 (同区)</text>' +

          '<line x1="464" y1="130" x2="584" y2="130" stroke="#10b981" stroke-width="4" />' +
          '<text x="524" y="118" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">L2 邻接 (可跨区)</text>' +

          '<rect x="40" y="92" width="136" height="76" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="108" y="120" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R1 (Level-1)</text>' +
          '<text x="108" y="140" text-anchor="middle" fill="#93c5fd" font-size="10.5">只认本区地图</text>' +
          '<text x="108" y="156" text-anchor="middle" fill="#fde68a" font-size="9.8">默认出路指向 R2</text>' +

          '<rect x="296" y="80" width="168" height="100" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.6" />' +
          '<text x="380" y="108" text-anchor="middle" fill="#fde68a" font-size="13.5" font-weight="700">R2 (Level-1-2)</text>' +
          '<text x="380" y="130" text-anchor="middle" fill="#e2e8f0" font-size="10.5">同时维护 L1 + L2 两本图</text>' +
          '<text x="380" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10">ATT=1 → 下发缺省给 R1</text>' +
          '<text x="380" y="168" text-anchor="middle" fill="#cbd5e1" font-size="9.5">(华为默认角色就是 L1-2)</text>' +

          '<rect x="584" y="92" width="136" height="76" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="652" y="120" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">R3 (Level-2)</text>' +
          '<text x="652" y="140" text-anchor="middle" fill="#6ee7b7" font-size="10.5">跨区骨干干线</text>' +
          '<text x="652" y="156" text-anchor="middle" fill="#cbd5e1" font-size="9.8">区域号不同也能建邻</text>' +
          '</svg>'
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="IS-IS DIS 抢占选举示意图">' +
          '<rect x="26" y="18" width="708" height="32" rx="8" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="380" y="39" text-anchor="middle" fill="#fef3c7" font-size="12" font-weight="700">⚡ DIS 选举铁律：默认优先级 64 · 越大越优先 · 支持抢占 · 没有副班长 BDIS！</text>' +

          '<line x1="150" y1="168" x2="610" y2="168" stroke="#38bdf8" stroke-width="4" />' +
          '<text x="380" y="190" text-anchor="middle" fill="#7dd3fc" font-size="11">共享广播网段（以太网交换机）</text>' +

          '<rect x="70" y="80" width="176" height="72" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2" />' +
          '<text x="158" y="106" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">老班长 R1 (已退位)</text>' +
          '<text x="158" y="128" text-anchor="middle" fill="#94a3b8" font-size="11">优先级: 64 (默认)</text>' +

          '<rect x="292" y="80" width="176" height="72" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2" />' +
          '<text x="380" y="106" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="700">成员 R2 (无 BDIS!)</text>' +
          '<text x="380" y="128" text-anchor="middle" fill="#94a3b8" font-size="11">优先级: 64 (默认)</text>' +

          '<rect x="514" y="68" width="184" height="84" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2.6" />' +
          '<text x="606" y="96" text-anchor="middle" fill="#ffffff" font-size="13.5" font-weight="700">👑 新 DIS: R3</text>' +
          '<text x="606" y="118" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">优先级: 100 (抢占胜出!)</text>' +
          '<text x="606" y="138" text-anchor="middle" fill="#a7f3d0" font-size="10">一上线立刻夺得 DIS</text>' +

          '<rect x="26" y="208" width="708" height="28" rx="7" fill="#111827" stroke="#334155" />' +
          '<text x="380" y="226" text-anchor="middle" fill="#e2e8f0" font-size="10.8">对比记忆：OSPF DR 默认优先级 1、非抢占、有 BDR；IS-IS DIS 默认优先级 64、可抢占、无 BDIS！</text>' +
          '</svg>'
        );
      }

      /* Step 4: CSNP / PSNP */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 256" role="img" aria-label="IS-IS CSNP 与 PSNP 数据库同步流程图">' +
        '<rect x="44" y="24" width="166" height="52" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="127" y="54" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">👑 DIS (班长)</text>' +
        '<line x1="127" y1="76" x2="127" y2="232" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

        '<rect x="550" y="24" width="166" height="52" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="633" y="54" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 成员 R2</text>' +
        '<line x1="633" y1="76" x2="633" y2="232" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

        '<line x1="127" y1="108" x2="628" y2="108" stroke="#10b981" stroke-width="3.5" />' +
        '<rect x="200" y="92" width="360" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
        '<text x="380" y="108" text-anchor="middle" fill="#ecfdf5" font-size="11" font-weight="700">① CSNP (每 10s 广播): “这是完整目录 #1, #2, #3!”</text>' +

        '<line x1="633" y1="154" x2="132" y2="154" stroke="#f59e0b" stroke-width="3.5" />' +
        '<rect x="214" y="138" width="332" height="24" rx="12" fill="#451a03" stroke="#f59e0b" />' +
        '<text x="380" y="154" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="700">② PSNP (按需索要): “班长，我缺了 #3，补发给我！”</text>' +

        '<line x1="127" y1="202" x2="628" y2="202" stroke="#38bdf8" stroke-width="3.5" />' +
        '<rect x="206" y="186" width="348" height="24" rx="12" fill="#0c4a6e" stroke="#38bdf8" />' +
        '<text x="380" y="202" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">③ 补发 LSP #3 纸条 → 双方 LSDB 瞬间完全同步 ✅</text>' +
        '</svg>'
      );
    }

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, i) {
          return (
            '<button type="button" class="btn-dark' +
            (i === current ? " active" : "") +
            '" data-step="' +
            i +
            '">' +
            escapeHtml(s.shortLabel) +
            '</button>'
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        '  </div>' +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        '</span>' +
        step.explain +
        '</div>' +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        '>← 上一步</button>' +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        '>下一步 →</button>' +
        '      </div>' +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      onEl(containerEl, '[data-act="prev"]', "click", function () {
        if (current > 0) {
          current -= 1;
          render();
        }
      });
      onEl(containerEl, '[data-act="next"]', "click", function () {
        if (current < steps.length - 1) {
          current += 1;
          render();
        }
      });
      var stepBtns = containerEl.querySelectorAll("[data-step]");
      for (var i = 0; i < stepBtns.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            current = parseInt(btn.getAttribute("data-step"), 10);
            render();
          });
        })(stepBtns[i]);
      }
    }

    render();
  }

  /* ========================================================================
   * 实验 C2：lab-isis-net-level（NET 身份证 + Level 分层 + DIS 优先级）
   * ======================================================================== */
  function mountLabIsisNetLevel(containerEl, onAllMissionsDone) {
    var state = {
      r2Net: "dup",
      r2Level: "l1",
      disPrio: "64",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>骨干网边界调试开始！</strong>R2 需要左边连 <code>Area 49.0001</code> 的 L1（R1），右边连 <code>Area 49.0002</code> 的 L2（R3），并让核心 R2 成为 DIS。调好下面三项并点「🔍 检测邻居与 DIS」！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "给 R2 配一个全网不撞号的合法 NET 地址（Area 49.0001 + 唯一 System ID + 00）。" },
        { done: false, text: "把 R2 角色设置为 Level-1-2，同时打通左边 L1 分部与右边 L2 骨干。" },
        { done: false, text: "把 R2 的 DIS 优先级调高（如 100 > 64）抢占当选 DIS，检测全绿通关！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.r2Net === "ok";
      state.missions[1].done = state.r2Level === "l12";
      state.missions[2].done =
        state.checked && state.r2Net === "ok" && state.r2Level === "l12" && state.disPrio === "100";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var netOk = state.r2Net === "ok";
      var l1Up = netOk && (state.r2Level === "l1" || state.r2Level === "l12");
      var l2Up = netOk && (state.r2Level === "l2" || state.r2Level === "l12");
      var disOk = state.disPrio === "100";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="IS-IS 边界路由器 R2 实时建邻状态图">' +
        '<rect x="18" y="12" width="724" height="26" rx="7" fill="' + (l1Up && l2Up && disOk ? "#064e3b" : "#1e293b") + '" stroke="' + (l1Up && l2Up && disOk ? "#10b981" : "#38bdf8") + '" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.2" font-weight="700">' +
        (l1Up && l2Up && disOk
          ? "🎉 双边邻居全 Up + R2 抢占当选 DIS！"
          : "实时诊断：L1=" + (l1Up ? "Up ✅" : "Down ❌") + "  |  L2=" + (l2Up ? "Up ✅" : "Down ❌") + "  |  DIS=" + (disOk ? "R2 ✅" : "待调高优先级")) +
        '</text>' +

        '<line x1="184" y1="126" x2="292" y2="126" stroke="' + (l1Up ? "#38bdf8" : "#ef4444") + '" stroke-width="4" ' + (l1Up ? "" : 'stroke-dasharray="6 4"') + ' />' +
        '<text x="238" y="114" text-anchor="middle" fill="' + (l1Up ? "#7dd3fc" : "#fca5a5") + '" font-size="10.2" font-weight="700">' + (l1Up ? "L1 Up ✅" : "L1 Down ❌") + '</text>' +

        '<line x1="468" y1="126" x2="576" y2="126" stroke="' + (l2Up ? "#10b981" : "#ef4444") + '" stroke-width="4" ' + (l2Up ? "" : 'stroke-dasharray="6 4"') + ' />' +
        '<text x="522" y="114" text-anchor="middle" fill="' + (l2Up ? "#6ee7b7" : "#fca5a5") + '" font-size="10.2" font-weight="700">' + (l2Up ? "L2 Up ✅" : "L2 Down ❌") + '</text>' +

        '<rect x="34" y="84" width="150" height="84" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="109" y="110" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R1 (Level-1)</text>' +
        '<text x="109" y="131" text-anchor="middle" fill="#93c5fd" font-size="10">Area: 49.0001</text>' +
        '<text x="109" y="149" text-anchor="middle" fill="#cbd5e1" font-size="9.8">SysID: 0000.0000.0001</text>' +

        '<rect x="292" y="70" width="176" height="114" rx="12" fill="#1e293b" stroke="' + (l1Up && l2Up && disOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="96" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (disOk ? "👑 R2 (DIS)" : "🔀 R2 (边界)") + '</text>' +
        '<text x="380" y="118" text-anchor="middle" fill="' + (netOk ? "#6ee7b7" : "#fca5a5") + '" font-size="10">' +
        (state.r2Net === "dup" ? "SysID 撞号 0001 ❌" : state.r2Net === "wrong-area" ? "Area 错配 49.0099 ❌" : "49.0001.0000.0000.0002.00 ✅") +
        '</text>' +
        '<text x="380" y="140" text-anchor="middle" fill="#fde68a" font-size="10.5">角色: ' +
        (state.r2Level === "l12" ? "Level-1-2 ✅" : state.r2Level === "l1" ? "仅 Level-1" : "仅 Level-2") +
        '</text>' +
        '<text x="380" y="162" text-anchor="middle" fill="#cbd5e1" font-size="10">DIS 优先级: ' + state.disPrio + '</text>' +

        '<rect x="576" y="84" width="150" height="84" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="651" y="110" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">R3 (Level-2)</text>' +
        '<text x="651" y="131" text-anchor="middle" fill="#6ee7b7" font-size="10">Area: 49.0002</text>' +
        '<text x="651" y="149" text-anchor="middle" fill="#cbd5e1" font-size="9.8">SysID: 0000.0000.0003</text>' +
        '</svg>'
      );
    }

    function buildCliText() {
      var netStr =
        state.r2Net === "dup"
          ? "49.0001.0000.0000.0001.00  # ❌ 与 R1 撞号!"
          : state.r2Net === "wrong-area"
          ? "49.0099.0000.0000.0002.00  # ❌ Area ID 与 R1 不一致!"
          : "49.0001.0000.0000.0002.00";
      var lvlStr =
        state.r2Level === "l1" ? "level-1" : state.r2Level === "l2" ? "level-2" : "level-1-2";

      return (
        "# 华为 YunShan OS / VRP IS-IS 边界路由器 R2 配置\n" +
        "<R2> system-view\n" +
        "isis 1\n" +
        " is-level " + lvlStr + "\n" +
        " network-entity " + netStr + "\n#\n" +
        "interface GigabitEthernet0/0/1\n" +
        " isis enable 1\n" +
        " isis dis-priority " + state.disPrio
      );
    }

    function runCheck() {
      state.checked = true;
      var issues = [];
      if (state.r2Net === "dup") {
        issues.push("❌ <strong>System ID 撞号了！</strong>R2 和 R1 都用了 <code>0000.0000.0001</code>，就像两个人共用一张身份证，邻居根本建不起来！");
      } else if (state.r2Net === "wrong-area") {
        issues.push("❌ <strong>Area ID 不一致！</strong>R2 填了 <code>49.0099</code>，跟分部 R1 的 <code>49.0001</code> 不在同一个小区，L1 邻居直接失败！");
      }
      if (state.r2Level === "l1") {
        issues.push("❌ <strong>连不上骨干 R3：</strong>R2 现在只是 <code>Level-1</code>，无法与 <code>Level-2</code> 骨干建立 L2 邻接！请改为 <code>Level-1-2</code>。");
      } else if (state.r2Level === "l2") {
        issues.push("❌ <strong>连不上分部 R1：</strong>R2 现在只是 <code>Level-2</code>，无法与 <code>Level-1</code> 分部建立 L1 邻接！请改为 <code>Level-1-2</code>。");
      }
      if (state.disPrio !== "100") {
        issues.push("⚠️ <strong>还没抢到 DIS：</strong>默认优先级都是 <code>64</code>，把 R2 调高到 <code>100</code> 就能立刻抢占当选 DIS（无需重启协议）！");
      }

      if (issues.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>IS-IS 调试满分通过！</strong>R2 拥有唯一合法 NET（<code>49.0001.0000.0000.0002.00</code>），以 <code>Level-1-2</code> 同时打通左边 L1 与右边 L2，并以高优先级 <code>100</code> 抢占成为广播网 DIS！";
      } else {
        state.feedbackTone = state.r2Net !== "ok" || state.r2Level !== "l12" ? "err" : "warn";
        state.feedbackHtml = issues.join("<br/>");
      }
      updateMissionsAndCheck();
      render();
    }

    function render() {
      var detailsEl = containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        '  </div>' +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>① R2 的 NET 地址</h4>' +
        '      <select data-ctrl="net">' +
        '        <option value="dup"' + (state.r2Net === "dup" ? " selected" : "") + '>49.0001...0001.00 (与 R1 撞号!)</option>' +
        '        <option value="wrong-area"' + (state.r2Net === "wrong-area" ? " selected" : "") + '>49.0099...0002.00 (Area 错配)</option>' +
        '        <option value="ok"' + (state.r2Net === "ok" ? " selected" : "") + '>49.0001...0002.00 (正确唯一)</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>② R2 的 IS-IS 级别</h4>' +
        '      <select data-ctrl="lvl">' +
        '        <option value="l1"' + (state.r2Level === "l1" ? " selected" : "") + '>仅 Level-1 (只通左边)</option>' +
        '        <option value="l2"' + (state.r2Level === "l2" ? " selected" : "") + '>仅 Level-2 (只通右边)</option>' +
        '        <option value="l12"' + (state.r2Level === "l12" ? " selected" : "") + '>Level-1-2 (双面桥梁)</option>' +
        '      </select>' +
        '    </div>' +
        '    <div class="lab-ctrl-card">' +
        '      <h4>③ DIS 优先级 &amp; 验证</h4>' +
        '      <select data-ctrl="dis">' +
        '        <option value="64"' + (state.disPrio === "64" ? " selected" : "") + '>64 (出厂默认)</option>' +
        '        <option value="100"' + (state.disPrio === "100" ? " selected" : "") + '>100 (抢占当选 DIS)</option>' +
        '      </select>' +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 检测邻居与 DIS</button>' +
        '    </div>' +
        '  </div>' +
        '</div>' +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        '</div>' +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + '>' +
        '  <summary>👀 展开查看当前配置对应的华为 YunShan OS / VRP 命令</summary>' +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + '</pre>' +
        '</details>';

      onEl(containerEl, '[data-ctrl="net"]', "change", function (e) {
        state.r2Net = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="lvl"]', "change", function (e) {
        state.r2Level = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-ctrl="dis"]', "change", function (e) {
        state.disPrio = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      onEl(containerEl, '[data-act="check"]', "click", runCheck);
    }

    render();
  }

  regViz("viz-three-planes-fib", mountVizThreePlanesFib);
  regViz("viz-isis-levels-dis", mountVizIsisLevelsDis);
  regLab("lab-rib-fib-import", mountLabRibFibImport);
  regLab("lab-isis-net-level", mountLabIsisNetLevel);
})();
