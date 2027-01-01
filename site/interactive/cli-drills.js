/* ==========================================================================
 * 数通小白成长营 · 实机 CLI 手敲加练模块（Huawei YunShan OS 练习终端）
 * 纯 ES5 语法，零外部依赖，通过 window.DATACOM_REGISTER_CLI_DRILL 注册。
 *
 * 覆盖 8 节核心考点课：
 *   1. hcia-2-2-trunk-8021q      (SW1: VLAN Batch + Trunk 放行)
 *   2. hcia-3-5-ospf-single-area (R1:  OSPF 单区域 + 反掩码 + 静默口)
 *   3. hcia-4-1-acl              (R1:  高级 ACL 3000 + traffic-filter)
 *   4. hcia-4-2-nat              (R1:  Easy IP + NAT Server 端口映射)
 *   5. core-2-3-ospf-special-summary (R2: Totally Stub + ABR 路由汇总)
 *   6. core-4-1-bgp-basics-peers (R1:  IBGP LoopBack0 建邻 + next-hop-local)
 *   7. core-5-1-prefix-policy    (R1:  IP-Prefix + Route-Policy + Local_Pref)
 *   8. adv-5-3-mpls-vpn-core     (PE1: VPN-Instance + RD/RT + 接口绑定)
 * ========================================================================== */
(function () {
  "use strict";

  function regDrill(lessonId, mountFn) {
    if (typeof window.DATACOM_REGISTER_CLI_DRILL === "function") {
      window.DATACOM_REGISTER_CLI_DRILL(lessonId, mountFn);
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normCmd(raw) {
    return String(raw || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function renderMissionListHtml(missions) {
    return (
      '<ul class="lab-mission-list">' +
      missions
        .map(function (m) {
          return (
            '<li class="mission-item' +
            (m.done ? " done" : "") +
            '">' +
            '<span class="mission-check">' +
            (m.done ? "✓" : "○") +
            "</span>" +
            "<span>" +
            escapeHtml(m.text) +
            "</span>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  /* ------------------------------------------------------------------------
   * 通用华为 YunShan OS CLI 终端引擎
   * ------------------------------------------------------------------------ */
  function createCliTerminalLab(containerEl, config, onDone) {
    var uid = "cli-drill-" + String(config.id || "x").replace(/[^a-zA-Z0-9_-]/g, "");
    var st;

    function resetState() {
      st = {
        view: "user",
        data: typeof config.createInitialData === "function" ? config.createInitialData() : {},
        log: [
          {
            cls: "cli-sim-line-tip",
            text:
              "✨ 欢迎登录 " +
              config.deviceName +
              " · Huawei YunShan OS 练习终端！（支持 Tab 补全、↑/↓ 历史命令、? 帮助）"
          }
        ],
        history: [],
        histIdx: -1,
        reported: false
      };
      if (config.introTip) {
        st.log.push({ cls: "cli-sim-line-tip", text: config.introTip });
      }
    }

    function push(cls, text) {
      st.log.push({ cls: cls, text: text });
      if (st.log.length > 60) st.log.shift();
    }

    function currentPrompt() {
      if (typeof config.getPrompt === "function") {
        return config.getPrompt(st);
      }
      if (st.view === "user") return "<" + config.deviceName + ">";
      if (st.view === "sys") return "[" + config.deviceName + "]";
      return "[" + config.deviceName + "-" + st.view + "]";
    }

    function currentViewLabel() {
      if (typeof config.getViewLabel === "function") {
        return config.getViewLabel(st);
      }
      if (st.view === "user") return "用户大厅";
      if (st.view === "sys") return "系统总控室";
      return st.view;
    }

    function currentHelp() {
      if (typeof config.getHelp === "function") {
        return config.getHelp(st);
      }
      return "常用命令：system-view  display ...  quit  return";
    }

    function currentCandidates() {
      if (typeof config.getCandidates === "function") {
        return config.getCandidates(st) || [];
      }
      return [];
    }

    function execCmd(raw) {
      var cmd = String(raw || "").trim();
      if (!cmd) return;
      st.history.push(cmd);
      if (st.history.length > 40) st.history.shift();
      st.histIdx = st.history.length;

      push("cli-sim-line-cmd", currentPrompt() + " " + cmd);
      var low = normCmd(cmd);

      if (cmd === "?") {
        push("cli-sim-line-tip", currentHelp());
        render(true);
        return;
      }

      if (low === "return") {
        st.view = "user";
        push("cli-sim-line-ok", "已一键返回用户视图大厅 " + currentPrompt() + "。");
        render(true);
        return;
      }

      if (low === "quit" || low === "q") {
        if (typeof config.handleQuit === "function") {
          var qMsg = config.handleQuit(st);
          push("cli-sim-line-tip", qMsg || "已退回上一级视图。");
        } else if (st.view === "user") {
          push("cli-sim-line-tip", "你已经在最外层的用户视图大厅啦！");
        } else {
          st.view = "user";
          push("cli-sim-line-tip", "已退回用户视图大厅 " + currentPrompt() + "。");
        }
        render(true);
        return;
      }

      if (low === "system-view" || low === "sys") {
        if (st.view === "user") {
          st.view = "sys";
          if (typeof config.onEnterSys === "function") config.onEnterSys(st);
          push("cli-sim-line-ok", "Enter system view, return user view with return command.（已进入系统总控室！）");
        } else {
          push("cli-sim-line-tip", "你已经在配置视图里面啦，无需重复敲 system-view。");
        }
        render(true);
        return;
      }

      var result = config.handleCommand(st, cmd, low, push);
      if (result === false) {
        push(
          "cli-sim-line-err",
          "Error: Unrecognized command `" + cmd + "`.（白话诊断：当前房间认不出这条命令，敲 `?` 看看这里能用哪些命令！）"
        );
      }
      render(true);
    }

    function render(shouldFocusInput) {
      var missions = config.getMissions(st);
      var allDone = missions.length > 0 && missions.every(function (m) { return Boolean(m.done); });
      if (allDone && !st.reported) {
        st.reported = true;
        if (typeof onDone === "function") onDone();
      }

      var logHtml = st.log
        .map(function (item) {
          return '<div class="' + item.cls + '">' + escapeHtml(item.text) + "</div>";
        })
        .join("");

      var quicks = typeof config.getQuickChips === "function"
        ? config.getQuickChips(st)
        : (config.quickChips || []);
      var quickHtml = quicks
        .map(function (q) {
          return (
            '<button type="button" class="cli-quick-chip" data-quick="' +
            escapeHtml(q) +
            '">' +
            escapeHtml(q) +
            "</button>"
          );
        })
        .join("");

      var logId = uid + "-log";
      var inputId = uid + "-input";
      var runId = uid + "-run";
      var resetId = uid + "-reset";

      containerEl.innerHTML =
        renderMissionListHtml(missions) +
        '<div class="lab-box" style="padding:16px; background:#0f172a;">' +
        '  <div class="cli-sim-terminal" style="margin:0 auto;">' +
        '    <div class="cli-sim-bar">' +
        '      <span>' + escapeHtml(config.deviceName) + " · Huawei YunShan OS 练习终端</span>" +
        '      <span class="cli-sim-bar-right">' +
        '        <span>当前：' + escapeHtml(currentViewLabel()) + "</span>" +
        '        <button type="button" class="cli-sim-reset-btn" id="' + resetId + '">🔄 重置</button>' +
        "      </span>" +
        "    </div>" +
        '    <div class="cli-sim-log" id="' + logId + '">' + logHtml + "</div>" +
        '    <div class="cli-sim-input-row">' +
        '      <span class="cli-sim-prompt">' + escapeHtml(currentPrompt()) + "</span>" +
        '      <input type="text" class="cli-sim-input" id="' + inputId + '" placeholder="输入命令按回车（Tab 补全 / ↑↓ 历史 / ? 帮助）" />' +
        '      <button type="button" class="btn-dark active" id="' + runId + '">执行</button>' +
        "    </div>" +
        '    <div class="cli-quick-chips">' + quickHtml + "</div>" +
        "  </div>" +
        (allDone
          ? '<div class="lab-feedback ok" style="margin-top:12px;">🎉 <strong>' +
            escapeHtml(config.successTitle || "实机 CLI 加练通关！") +
            "</strong> " +
            escapeHtml(config.successMsg || "你已经亲手敲完本课最核心的华为配置与验收命令！") +
            "</div>"
          : "") +
        "</div>";

      var input = containerEl.querySelector("#" + inputId);
      var runBtn = containerEl.querySelector("#" + runId);
      var resetBtn = containerEl.querySelector("#" + resetId);
      var logBox = containerEl.querySelector("#" + logId);
      if (logBox && typeof logBox.scrollTop === "number") {
        logBox.scrollTop = 99999;
      }
      if (shouldFocusInput && input && typeof input.focus === "function") {
        input.focus();
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          resetState();
          render(true);
        });
      }

      if (runBtn && input) {
        runBtn.addEventListener("click", function () {
          execCmd(input.value);
        });
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            execCmd(input.value);
            return;
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            if (st.history.length > 0 && st.histIdx > 0) {
              st.histIdx--;
              input.value = st.history[st.histIdx];
            }
            return;
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (st.histIdx < st.history.length - 1) {
              st.histIdx++;
              input.value = st.history[st.histIdx];
            } else {
              st.histIdx = st.history.length;
              input.value = "";
            }
            return;
          }
          if (e.key === "Tab") {
            e.preventDefault();
            var rawVal = String(input.value || "");
            var trimmed = rawVal.replace(/^\s+/, "");
            var lowVal = trimmed.toLowerCase();
            if (!lowVal) return;
            var candidates = currentCandidates();
            var matches = candidates.filter(function (c) {
              return c.toLowerCase().indexOf(lowVal) === 0;
            });
            if (matches.length === 1) {
              input.value = matches[0];
            } else if (matches.length > 1) {
              var lcp = matches[0];
              for (var mi = 1; mi < matches.length; mi++) {
                var k = 0;
                while (
                  k < lcp.length &&
                  k < matches[mi].length &&
                  lcp[k].toLowerCase() === matches[mi][k].toLowerCase()
                ) {
                  k++;
                }
                lcp = lcp.slice(0, k);
              }
              push(
                "cli-sim-line-tip",
                "Tab 候选命令: " + matches.map(function (m) { return m.trim(); }).join("  |  ")
              );
              var nextVal = lcp.length > lowVal.length ? lcp : rawVal;
              render(false);
              var refreshed = containerEl.querySelector("#" + inputId);
              if (refreshed) {
                refreshed.value = nextVal;
                if (typeof refreshed.focus === "function") refreshed.focus();
              }
            }
          }
        });
      }

      var chips = containerEl.querySelectorAll("[data-quick]");
      for (var i = 0; i < chips.length; i++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            execCmd(btn.getAttribute("data-quick"));
          });
        })(chips[i]);
      }
    }

    resetState();
    render(false);
  }

  /* ========================================================================
   * 1. hcia-2-2-trunk-8021q · SW1 VLAN Batch + Trunk 放行
   * ======================================================================== */
  regDrill("hcia-2-2-trunk-8021q", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "hcia-2-2-trunk",
        deviceName: "SW1",
        introTip: "💡 场景：上行口 G0/0/1 要同时透传财务 VLAN 10 和研发 VLAN 20。先批量建 VLAN，再把口改成 Trunk 并放行 10 和 20！",
        createInitialData: function () {
          return { vlanCreated: false, isTrunk: false, allowed10: false, allowed20: false, checked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<SW1>";
          if (st.view === "sys") return "[SW1]";
          if (st.view === "int-g001") return "[SW1-GigabitEthernet0/0/1]";
          return "[SW1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          return "GE0/0/1 接口视图";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display port vlan  quit";
          if (st.view === "sys") return "可用：vlan batch 10 20  interface g0/0/1  display port vlan  quit  return";
          return "可用：port link-type trunk  port trunk allow-pass vlan 10 20  display port vlan  quit  return";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display port vlan", "quit"];
          if (st.view === "sys") return ["vlan batch 10 20", "interface g0/0/1", "display port vlan", "quit", "return"];
          return ["port link-type trunk", "port trunk allow-pass vlan 10 20", "display port vlan", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "vlan batch 10 20",
          "interface g0/0/1",
          "port link-type trunk",
          "port trunk allow-pass vlan 10 20",
          "display port vlan"
        ],
        handleQuit: function (st) {
          if (st.view === "int-g001") { st.view = "sys"; return "已退回系统视图 [SW1]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <SW1>。"; }
          return "已经在最外层的用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display port vlan" || low === "dis port vlan") {
            d.checked = true;
            var allowTxt = d.isTrunk
              ? "1 " + (d.allowed10 ? "10 " : "") + (d.allowed20 ? "20" : "")
              : "—";
            push(
              "cli-sim-line-ok",
              "Port                    Link Type    PVID  Trunk VLAN List\n" +
                "------------------------------------------------------------\n" +
                "GigabitEthernet0/0/1    " +
                (d.isTrunk ? "trunk       " : "access      ") +
                " 1     " +
                allowTxt.trim()
            );
            if (!d.isTrunk) {
              push("cli-sim-line-tip", "（提示：G0/0/1 还是默认的 access 口，记得先改成 trunk！）");
            } else if (!d.allowed10 || !d.allowed20) {
              push("cli-sim-line-tip", "（提示：Trunk 默认只放行 VLAN 1，还没同时放行 10 和 20！）");
            }
            return true;
          }
          if (low === "vlan batch 10 20" || low === "vlan batch 10 to 20") {
            if (st.view !== "sys") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：创建 VLAN 必须在方括号系统视图 [SW1] 里敲！）");
            } else {
              d.vlanCreated = true;
              push("cli-sim-line-ok", "Info: This operation may take a few seconds. Please wait... Done!（已批量建好 VLAN 10 和 VLAN 20！）");
            }
            return true;
          }
          if (low === "interface g0/0/1" || low === "int g0/0/1" || low === "interface gigabitethernet 0/0/1") {
            if (st.view === "user") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：先敲 system-view 进总控室，再钻进网口小房间！）");
            } else {
              st.view = "int-g001";
              push("cli-sim-line-ok", "已进入千兆口 G0/0/1 接口视图。");
            }
            return true;
          }
          if (low === "port link-type trunk") {
            if (st.view !== "int-g001") {
              push("cli-sim-line-err", "Error: Please enter interface g0/0/1 first!（白话诊断：要改哪个口的模式，必须先进哪个口的房间！）");
            } else {
              d.isTrunk = true;
              push("cli-sim-line-ok", "G0/0/1 已切换为 Trunk 干道模式！（默认 PVID=1，且仅放行 VLAN 1，需手动放行 10 和 20）");
            }
            return true;
          }
          if (low.indexOf("port trunk allow-pass vlan ") === 0) {
            if (st.view !== "int-g001") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：放行 VLAN 的命令必须在接口视图下敲！）");
            } else if (!d.isTrunk) {
              push(
                "cli-sim-line-err",
                "Error: Please configure link-type as trunk first!（白话诊断：还没把端口改成 Trunk 干道模式，交换机不让你敲 trunk allow-pass！先敲 port link-type trunk！）"
              );
            } else {
              if (low.indexOf("10") !== -1) d.allowed10 = true;
              if (low.indexOf("20") !== -1) d.allowed20 = true;
              if (low.indexOf("all") !== -1) { d.allowed10 = true; d.allowed20 = true; }
              push("cli-sim-line-ok", "已更新 G0/0/1 的 Trunk 放行列表！记得敲 display port vlan 核对。");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：在系统视图敲 `vlan batch 10 20` 创建部门 VLAN", done: d.vlanCreated },
            { text: "任务 2：进 `interface g0/0/1` 敲 `port link-type trunk` 切换为干道模式", done: d.isTrunk },
            { text: "任务 3：敲 `port trunk allow-pass vlan 10 20` 放行两个部门（可先不改 trunk 试试报错）", done: d.isTrunk && d.allowed10 && d.allowed20 },
            { text: "任务 4：敲 `display port vlan` 核对最终 Trunk VLAN List", done: d.checked && d.isTrunk && d.allowed10 && d.allowed20 }
          ];
        },
        successMsg: "SW1 的 Trunk 干道已成功放行 VLAN 10 和 20，跨交换机同部门电脑可以顺畅互访啦！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 2. hcia-3-5-ospf-single-area · R1 OSPF 单区域 + 反掩码 + 静默口
   * ======================================================================== */
  regDrill("hcia-3-5-ospf-single-area", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "hcia-3-5-ospf",
        deviceName: "R1",
        introTip: "💡 场景：启动 OSPF 进程 1（Router ID 1.1.1.1），在 Area 0 宣告直连网段 10.0.12.0/30，并把接 PC 的 G0/0/2 设为静默口！",
        createInitialData: function () {
          return { ospfStarted: false, netAdvertised: false, silentSet: false, peerChecked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R1>";
          if (st.view === "sys") return "[R1]";
          if (st.view === "ospf-1") return "[R1-ospf-1]";
          if (st.view === "ospf-1-area0") return "[R1-ospf-1-area-0.0.0.0]";
          return "[R1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          if (st.view === "ospf-1") return "OSPF 进程 1 视图";
          return "OSPF Area 0 视图";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display ospf peer brief  quit";
          if (st.view === "sys") return "可用：ospf 1 router-id 1.1.1.1  display ospf peer brief  quit  return";
          if (st.view === "ospf-1") return "可用：area 0  silent-interface g0/0/2  display ospf peer brief  quit  return";
          return "可用：network 10.0.12.0 0.0.0.3  display ospf peer brief  quit  return";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display ospf peer brief", "quit"];
          if (st.view === "sys") return ["ospf 1 router-id 1.1.1.1", "display ospf peer brief", "quit", "return"];
          if (st.view === "ospf-1") return ["area 0", "silent-interface g0/0/2", "display ospf peer brief", "quit", "return"];
          return ["network 10.0.12.0 0.0.0.3", "display ospf peer brief", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "ospf 1 router-id 1.1.1.1",
          "area 0",
          "network 10.0.12.0 0.0.0.3",
          "quit",
          "silent-interface g0/0/2",
          "display ospf peer brief"
        ],
        handleQuit: function (st) {
          if (st.view === "ospf-1-area0") { st.view = "ospf-1"; return "已退回 OSPF 进程 1 视图 [R1-ospf-1]。"; }
          if (st.view === "ospf-1") { st.view = "sys"; return "已退回系统视图 [R1]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R1>。"; }
          return "已经在最外层的用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display ospf peer brief" || low === "dis ospf peer brief") {
            d.peerChecked = true;
            if (d.netAdvertised) {
              push(
                "cli-sim-line-ok",
                "OSPF Process 1 with Router ID 1.1.1.1\n" +
                  "Area Id         Interface           Neighbor id     State\n" +
                  "0.0.0.0         GigabitEthernet0/0/1  2.2.2.2       Full"
              );
            } else {
              push(
                "cli-sim-line-tip",
                "OSPF Process 1 with Router ID 1.1.1.1\n（暂无邻居！白话诊断：还没在 area 0 里用 network 宣告 10.0.12.0 0.0.0.3 哦）"
              );
            }
            return true;
          }
          if (low === "ospf 1 router-id 1.1.1.1" || low === "ospf 1") {
            if (st.view !== "sys" && st.view !== "ospf-1" && st.view !== "ospf-1-area0") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：启动 OSPF 进程必须在系统视图 [R1] 里敲！）");
            } else {
              st.view = "ospf-1";
              d.ospfStarted = true;
              push("cli-sim-line-ok", "已进入 OSPF 进程 1 视图（Router ID: 1.1.1.1）。");
            }
            return true;
          }
          if (low === "area 0" || low === "area 0.0.0.0") {
            if (st.view !== "ospf-1" && st.view !== "ospf-1-area0") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：先敲 ospf 1 router-id 1.1.1.1 进 OSPF 视图！）");
            } else {
              st.view = "ospf-1-area0";
              push("cli-sim-line-ok", "已进入骨干区域 Area 0.0.0.0 视图。");
            }
            return true;
          }
          if (low.indexOf("network 10.0.12.0 ") === 0) {
            if (st.view !== "ospf-1-area0") {
              push("cli-sim-line-err", "Error: Unrecognized command!（白话诊断：network 宣告网段必须在 area 0 视图下敲！）");
            } else if (low.indexOf("255.255.255.252") !== -1) {
              push(
                "cli-sim-line-err",
                "Error: Invalid wildcard mask!（白话诊断：OSPF 的 network 后面要填「反掩码/通配符」而不是普通子网掩码！/30 的掩码 255.255.255.252 用 255 逐位去减，得到反掩码是 0.0.0.3！）"
              );
            } else if (low === "network 10.0.12.0 0.0.0.3") {
              d.netAdvertised = true;
              push("cli-sim-line-ok", "已成功在 Area 0 激活 10.0.12.0/30（反掩码 0.0.0.3），正在与 R2 互发 Hello！");
            } else {
              push("cli-sim-line-err", "Error: 反掩码不对哦！提示：/30 的反掩码是 0.0.0.3。");
            }
            return true;
          }
          if (low === "silent-interface g0/0/2" || low === "silent-interface gigabitethernet 0/0/2") {
            if (st.view !== "ospf-1") {
              push(
                "cli-sim-line-err",
                "Error: Unrecognized command!（白话诊断：silent-interface 在 OSPF 进程视图 [R1-ospf-1] 下敲，不在 area 视图里！先敲 quit 退一级！）"
              );
            } else {
              d.silentSet = true;
              push("cli-sim-line-ok", "G0/0/2 已设为静默接口：依然宣告网段，但不再向员工电脑发无用 Hello 报文！");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：系统视图敲 `ospf 1 router-id 1.1.1.1` 并进入 `area 0`", done: d.ospfStarted && (st.view === "ospf-1-area0" || d.netAdvertised) },
            { text: "任务 2：用反掩码敲 `network 10.0.12.0 0.0.0.3`（试试误敲 255.255.255.252 看报错）", done: d.netAdvertised },
            { text: "任务 3：敲 `quit` 回到 [R1-ospf-1]，敲 `silent-interface g0/0/2`", done: d.silentSet },
            { text: "任务 4：敲 `display ospf peer brief` 确认邻居升至 Full", done: d.peerChecked && d.netAdvertised }
          ];
        },
        successMsg: "OSPF 单区域邻居已达到 Full，且接终端的 G0/0/2 已被设为静默口，省带宽又更安全！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 3. hcia-4-1-acl · R1 高级 ACL 3000 + traffic-filter
   * ======================================================================== */
  regDrill("hcia-4-1-acl", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "hcia-4-1-acl",
        deviceName: "R1",
        introTip: "💡 场景：禁止访客网段 192.168.10.0/24 访问财务服务器 10.0.20.10，其他流量照常放行！提示：高级 ACL 编号是 3000~3999。",
        createInitialData: function () {
          return { acl3000: false, ruleAdded: false, applied: false, checked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R1>";
          if (st.view === "sys") return "[R1]";
          if (st.view === "acl-2000") return "[R1-acl-basic-2000]";
          if (st.view === "acl-3000") return "[R1-acl-adv-3000]";
          if (st.view === "int-g001") return "[R1-GigabitEthernet0/0/1]";
          return "[R1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          if (st.view === "acl-2000") return "基本 ACL 2000";
          if (st.view === "acl-3000") return "高级 ACL 3000";
          return "GE0/0/1 接口视图";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display acl 3000  quit";
          if (st.view === "sys") return "可用：acl 3000  acl 2000  interface g0/0/1  display acl 3000  quit  return";
          if (st.view === "acl-3000") return "可用：rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0  quit  return";
          if (st.view === "acl-2000") return "基本 ACL 仅支持匹配源 IP（destination 会报错），建议 quit 改用 acl 3000";
          return "可用：traffic-filter inbound acl 3000  display acl 3000  quit  return";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display acl 3000", "quit"];
          if (st.view === "sys") return ["acl 3000", "acl 2000", "interface g0/0/1", "display acl 3000", "quit", "return"];
          if (st.view === "acl-3000") return ["rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0", "quit", "return"];
          if (st.view === "acl-2000") return ["quit", "return"];
          return ["traffic-filter inbound acl 3000", "display acl 3000", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "acl 3000",
          "rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0",
          "quit",
          "interface g0/0/1",
          "traffic-filter inbound acl 3000",
          "display acl 3000"
        ],
        handleQuit: function (st) {
          if (st.view === "acl-2000" || st.view === "acl-3000" || st.view === "int-g001") {
            st.view = "sys";
            return "已退回系统视图 [R1]。";
          }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R1>。"; }
          return "已经在最外层的用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display acl 3000" || low === "dis acl 3000") {
            d.checked = true;
            push(
              "cli-sim-line-ok",
              "Advanced ACL 3000, " +
                (d.ruleAdded ? "1 rule" : "0 rule") +
                "\nAcl's step is 5\n" +
                (d.ruleAdded
                  ? " rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0"
                  : " （空列表，尚未添加拒绝规则）")
            );
            return true;
          }
          if (low === "acl 2000") {
            if (st.view !== "sys") { push("cli-sim-line-err", "Error: 请先进入系统视图 [R1]！"); }
            else { st.view = "acl-2000"; push("cli-sim-line-tip", "已进入基本 ACL 2000（注意：2000~2999 只能匹配源 IP，不能匹配目的 IP 哦！）"); }
            return true;
          }
          if (low === "acl 3000" || low === "acl number 3000") {
            if (st.view !== "sys") { push("cli-sim-line-err", "Error: 请先进入系统视图 [R1]！"); }
            else { st.view = "acl-3000"; d.acl3000 = true; push("cli-sim-line-ok", "已进入高级 ACL 3000（支持同时匹配源 IP、目的 IP、协议与端口）！"); }
            return true;
          }
          if (low.indexOf("rule ") === 0) {
            if (st.view === "acl-2000" && low.indexOf("destination") !== -1) {
              push(
                "cli-sim-line-err",
                "Error: Unrecognized command at 'destination'!（白话诊断：基本 ACL 2000~2999 只能看「寄件人源 IP」，看不了「收件人目的 IP」！请敲 quit 改用高级 ACL 3000~3999！）"
              );
              return true;
            }
            if (st.view !== "acl-3000") {
              push("cli-sim-line-err", "Error: 请先敲 acl 3000 进入高级 ACL 视图！");
              return true;
            }
            if (
              low.indexOf("deny ip") !== -1 &&
              low.indexOf("192.168.10.0 0.0.0.255") !== -1 &&
              low.indexOf("10.0.20.10 0") !== -1
            ) {
              d.ruleAdded = true;
              push("cli-sim-line-ok", "规则已写入 ACL 3000！别忘了：ACL 光写好没用，还必须去接口下用 traffic-filter 调用才生效！");
            } else {
              push("cli-sim-line-err", "Error: 参数不完整。参考：rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0");
            }
            return true;
          }
          if (low === "interface g0/0/1" || low === "int g0/0/1") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 先敲 system-view 进总控室！"); }
            else { st.view = "int-g001"; push("cli-sim-line-ok", "已进入面向访客网段的入接口 G0/0/1。"); }
            return true;
          }
          if (low === "traffic-filter inbound acl 3000") {
            if (st.view !== "int-g001") {
              push("cli-sim-line-err", "Error: traffic-filter 必须在接口视图 [R1-GigabitEthernet0/0/1] 下调用！");
            } else {
              d.applied = true;
              push("cli-sim-line-ok", "ACL 3000 已成功挂接在 G0/0/1 的 inbound 入方向！访客去财务服务器的包已就地拦截！");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：系统视图敲 `acl 3000` 创建高级 ACL（可先试 acl 2000 + destination 报错）", done: d.acl3000 },
            { text: "任务 2：写规则 `rule 5 deny ip source 192.168.10.0 0.0.0.255 destination 10.0.20.10 0`", done: d.ruleAdded },
            { text: "任务 3：进 `interface g0/0/1` 敲 `traffic-filter inbound acl 3000` 调用生效", done: d.applied },
            { text: "任务 4：敲 `display acl 3000` 查验规则清单", done: d.checked && d.ruleAdded && d.applied }
          ];
        },
        successMsg: "高级 ACL 3000 已编写并挂接到接口入方向，精准拦截访客访问财务服务器！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 4. hcia-4-2-nat · R1 Easy IP + NAT Server
   * ======================================================================== */
  regDrill("hcia-4-2-nat", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "hcia-4-2-nat",
        deviceName: "R1",
        introTip: "💡 场景：用 ACL 2000 匹配内网 192.168.1.0/24，在公网口 G0/0/1 配 Easy IP 上网，并把内网 Web 192.168.1.100:80 映射到公网口 8080！",
        createInitialData: function () {
          return { aclOk: false, easyIpOk: false, serverOk: false, checked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R1>";
          if (st.view === "sys") return "[R1]";
          if (st.view === "acl-2000") return "[R1-acl-basic-2000]";
          if (st.view === "int-g001") return "[R1-GigabitEthernet0/0/1]";
          return "[R1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          if (st.view === "acl-2000") return "基本 ACL 2000";
          return "公网口 GE0/0/1";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display nat outbound  quit";
          if (st.view === "sys") return "可用：acl 2000  interface g0/0/1  display nat outbound  quit  return";
          if (st.view === "acl-2000") return "可用：rule permit source 192.168.1.0 0.0.0.255  quit  return";
          return "可用：nat outbound 2000  nat server protocol tcp global current-interface 8080 inside 192.168.1.100 80  display nat outbound  quit";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display nat outbound", "quit"];
          if (st.view === "sys") return ["acl 2000", "interface g0/0/1", "display nat outbound", "quit", "return"];
          if (st.view === "acl-2000") return ["rule permit source 192.168.1.0 0.0.0.255", "quit", "return"];
          return [
            "nat outbound 2000",
            "nat server protocol tcp global current-interface 8080 inside 192.168.1.100 80",
            "display nat outbound",
            "quit",
            "return"
          ];
        },
        quickChips: [
          "system-view",
          "acl 2000",
          "rule permit source 192.168.1.0 0.0.0.255",
          "quit",
          "interface g0/0/1",
          "nat outbound 2000",
          "nat server protocol tcp global current-interface 8080 inside 192.168.1.100 80",
          "display nat outbound"
        ],
        handleQuit: function (st) {
          if (st.view === "acl-2000" || st.view === "int-g001") {
            st.view = "sys";
            return "已退回系统视图 [R1]。";
          }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R1>。"; }
          return "已经在最外层的用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display nat outbound" || low === "dis nat outbound") {
            d.checked = true;
            push(
              "cli-sim-line-ok",
              "NAT Outbound Information:\n" +
                "Interface               Acl    Address-group/IP/Interface   Type\n" +
                (d.easyIpOk
                  ? "GigabitEthernet0/0/1    2000   (current-interface)          easyip"
                  : "（尚未在公网口开启 Easy IP）")
            );
            return true;
          }
          if (low === "acl 2000" || low === "acl number 2000") {
            if (st.view !== "sys") { push("cli-sim-line-err", "Error: 请先进入系统视图 [R1]！"); }
            else { st.view = "acl-2000"; push("cli-sim-line-ok", "已进入基本 ACL 2000，用来圈定允许上网的内网网段。"); }
            return true;
          }
          if (low.indexOf("rule ") === 0 && low.indexOf("permit") !== -1 && low.indexOf("192.168.1.0 0.0.0.255") !== -1) {
            if (st.view !== "acl-2000") { push("cli-sim-line-err", "Error: 请先敲 acl 2000 进入 ACL 视图！"); }
            else { d.aclOk = true; push("cli-sim-line-ok", "已放行内网 192.168.1.0/24 参与 NAT 地址转换！"); }
            return true;
          }
          if (low === "interface g0/0/1" || low === "int g0/0/1") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "int-g001"; push("cli-sim-line-ok", "已进入外网出口 G0/0/1 接口视图。"); }
            return true;
          }
          if (low === "nat outbound 2000") {
            if (st.view !== "int-g001") {
              push(
                "cli-sim-line-err",
                "Error: Unrecognized command!（白话诊断：nat outbound 必须在连接运营商的「公网出接口 G0/0/1」视图下敲，在系统视图敲系统不知道要借哪个口的公网 IP！）"
              );
            } else {
              d.easyIpOk = true;
              push("cli-sim-line-ok", "Easy IP 已启用！内网电脑上网时将自动借用 G0/0/1 的公网 IP + 不同端口号。");
            }
            return true;
          }
          if (low.indexOf("nat server protocol tcp global current-interface 8080 inside 192.168.1.100 80") === 0) {
            if (st.view !== "int-g001") {
              push("cli-sim-line-err", "Error: 请先进入公网口 interface g0/0/1 再配 NAT Server 端口映射！");
            } else {
              d.serverOk = true;
              push("cli-sim-line-ok", "NAT Server 已生效！外部访问 公网IP:8080 会自动转发到内网 192.168.1.100:80！");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：进 `acl 2000` 并敲 `rule permit source 192.168.1.0 0.0.0.255`", done: d.aclOk },
            { text: "任务 2：进 `interface g0/0/1` 敲 `nat outbound 2000`（开启 Easy IP）", done: d.easyIpOk },
            { text: "任务 3：敲 `nat server protocol tcp global current-interface 8080 inside 192.168.1.100 80`", done: d.serverOk },
            { text: "任务 4：敲 `display nat outbound` 验收 Easy IP 绑定状态", done: d.checked && d.easyIpOk }
          ];
        },
        successMsg: "Easy IP 全公司共享上网 + 内网 Web 端口映射都已亲手敲通！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 5. core-2-3-ospf-special-summary · R2 Totally Stub + ABR 路由汇总
   * ======================================================================== */
  regDrill("core-2-3-ospf-special-summary", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "core-2-3-ospf-stub",
        deviceName: "R2",
        introTip: "💡 场景：R2 是连接 Area 0 和末节 Area 1 的 ABR。请把 Area 1 配成 Totally Stub，并把 172.16.0.0/22 汇总发往其他区域！（试试去 Area 0 敲 stub 会发生什么！）",
        createInitialData: function () {
          return { totallyStub: false, summarized: false, lsdbChecked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R2>";
          if (st.view === "sys") return "[R2]";
          if (st.view === "ospf-1") return "[R2-ospf-1]";
          if (st.view === "area-0") return "[R2-ospf-1-area-0.0.0.0]";
          return "[R2-ospf-1-area-0.0.0.1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          if (st.view === "ospf-1") return "OSPF 进程 1";
          if (st.view === "area-0") return "Area 0 (骨干区)";
          return "Area 1 (非骨干区)";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display ospf lsdb  quit";
          if (st.view === "sys") return "可用：ospf 1  display ospf lsdb  quit  return";
          if (st.view === "ospf-1") return "可用：area 0  area 1  display ospf lsdb  quit  return";
          if (st.view === "area-0") return "骨干区禁止配置 stub/nssa；请敲 area 1 切换";
          return "可用：stub no-summary  abr-summary 172.16.0.0 255.255.252.0  display ospf lsdb  quit  return";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display ospf lsdb", "quit"];
          if (st.view === "sys") return ["ospf 1", "display ospf lsdb", "quit", "return"];
          if (st.view === "ospf-1") return ["area 0", "area 1", "display ospf lsdb", "quit", "return"];
          if (st.view === "area-0") return ["stub", "nssa", "area 1", "quit", "return"];
          return ["stub no-summary", "abr-summary 172.16.0.0 255.255.252.0", "display ospf lsdb", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "ospf 1",
          "area 0",
          "stub",
          "area 1",
          "stub no-summary",
          "abr-summary 172.16.0.0 255.255.252.0",
          "display ospf lsdb"
        ],
        handleQuit: function (st) {
          if (st.view === "area-0" || st.view === "area-1") { st.view = "ospf-1"; return "已退回 OSPF 进程 1 视图。"; }
          if (st.view === "ospf-1") { st.view = "sys"; return "已退回系统视图 [R2]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R2>。"; }
          return "已经在用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display ospf lsdb" || low === "dis ospf lsdb") {
            d.lsdbChecked = true;
            push(
              "cli-sim-line-ok",
              "OSPF Process 1 with Router ID 2.2.2.2  Area: 0.0.0.1\n" +
                "Type      LinkState ID    AdvRouter       Age\n" +
                "Router    2.2.2.2         2.2.2.2         120\n" +
                (d.totallyStub
                  ? "Sum-Net   0.0.0.0         2.2.2.2         12  (← Totally Stub 注入的唯一 3 类缺省路由!)"
                  : "Sum-Net   10.0.0.0        2.2.2.2         88  (明细 3 类 LSA 仍较多)")
            );
            return true;
          }
          if (low === "ospf 1") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "ospf-1"; push("cli-sim-line-ok", "已进入 OSPF 进程 1 视图。"); }
            return true;
          }
          if (low === "area 0" || low === "area 0.0.0.0") {
            if (st.view !== "ospf-1" && st.view !== "area-1") { push("cli-sim-line-err", "Error: 请先进入 ospf 1！"); }
            else { st.view = "area-0"; push("cli-sim-line-tip", "已进入骨干区域 Area 0（试试敲 stub 或 nssa 看看华为怎么拦截！）。"); }
            return true;
          }
          if (low === "area 1" || low === "area 0.0.0.1") {
            if (st.view !== "ospf-1" && st.view !== "area-0") { push("cli-sim-line-err", "Error: 请先进入 ospf 1！"); }
            else { st.view = "area-1"; push("cli-sim-line-ok", "已进入非骨干末节区域 Area 1。"); }
            return true;
          }
          if (low === "stub" || low === "nssa") {
            if (st.view === "area-0") {
              push(
                "cli-sim-line-err",
                "Error: The backbone area cannot be configured as a stub or NSSA area.（白话诊断：Area 0 是连接全网的中央枢纽，绝不允许变成末节区断了中转路！）"
              );
            } else if (st.view === "area-1") {
              push(
                "cli-sim-line-tip",
                "已设成普通 Stub，但它仍会收到其他区域的 3 类明细 LSA。想升级成 Totally Stub（最省内存），请补敲 `stub no-summary`！"
              );
            } else {
              push("cli-sim-line-err", "Error: 请先进入 area 1 视图！");
            }
            return true;
          }
          if (low === "stub no-summary") {
            if (st.view === "area-0") {
              push("cli-sim-line-err", "Error: The backbone area cannot be configured as a stub or NSSA area.");
            } else if (st.view !== "area-1") {
              push("cli-sim-line-err", "Error: 请先进入 area 1 视图！");
            } else {
              d.totallyStub = true;
              push("cli-sim-line-ok", "Area 1 已配置为 Totally Stub！ABR 自动屏蔽 3/4/5 类明细，只下发一条 0.0.0.0 缺省 3 类 LSA！");
            }
            return true;
          }
          if (low === "abr-summary 172.16.0.0 255.255.252.0") {
            if (st.view !== "area-1") {
              push("cli-sim-line-err", "Error: abr-summary 应在被汇总明细所在的区域（area 1）视图下配置！");
            } else {
              d.summarized = true;
              push("cli-sim-line-ok", "已在 ABR 上将 Area 1 的明细汇总为 172.16.0.0/22 发往其他区域！");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：进入 `ospf 1` → `area 1`（可选：先去 `area 0` 敲 `stub` 体验官方拦截）", done: d.totallyStub || st.view === "area-1" },
            { text: "任务 2：在 `area 1` 敲 `stub no-summary` 启用 Totally Stub", done: d.totallyStub },
            { text: "任务 3：在 `area 1` 敲 `abr-summary 172.16.0.0 255.255.252.0` 做 ABR 汇总", done: d.summarized },
            { text: "任务 4：敲 `display ospf lsdb` 确认只剩 3 类缺省路由 0.0.0.0", done: d.lsdbChecked && d.totallyStub }
          ];
        },
        successMsg: "你已经掌握了 HCIP-Core 最常考的 Totally Stub 与 ABR 路由汇总命令，还踩过了 Area 0 禁配红线！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 6. core-4-1-bgp-basics-peers · R1 IBGP LoopBack0 建邻 + next-hop-local
   * ======================================================================== */
  regDrill("core-4-1-bgp-basics-peers", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "core-4-1-bgp",
        deviceName: "R1",
        introTip: "💡 场景：AS 65001 内 R1(1.1.1.1) 与 R2(2.2.2.2) 建立稳定 IBGP 邻居，并让 R1 传给 R2 的外网路由下一跳指向自己！",
        createInitialData: function () {
          return { bgpStarted: false, peerSet: false, connectLo: false, nhLocal: false, peerChecked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R1>";
          if (st.view === "sys") return "[R1]";
          return "[R1-bgp]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          return "BGP 65001 视图";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display bgp peer  quit";
          if (st.view === "sys") return "可用：bgp 65001  display bgp peer  quit  return";
          return "可用：router-id 1.1.1.1  peer 2.2.2.2 as-number 65001  peer 2.2.2.2 connect-interface LoopBack0  peer 2.2.2.2 next-hop-local  display bgp peer";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display bgp peer", "quit"];
          if (st.view === "sys") return ["bgp 65001", "display bgp peer", "quit", "return"];
          return [
            "router-id 1.1.1.1",
            "peer 2.2.2.2 as-number 65001",
            "peer 2.2.2.2 connect-interface LoopBack0",
            "peer 2.2.2.2 next-hop-local",
            "display bgp peer",
            "quit",
            "return"
          ];
        },
        quickChips: [
          "system-view",
          "bgp 65001",
          "router-id 1.1.1.1",
          "peer 2.2.2.2 as-number 65001",
          "peer 2.2.2.2 connect-interface LoopBack0",
          "peer 2.2.2.2 next-hop-local",
          "display bgp peer"
        ],
        handleQuit: function (st) {
          if (st.view === "bgp") { st.view = "sys"; return "已退回系统视图 [R1]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R1>。"; }
          return "已经在用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display bgp peer" || low === "dis bgp peer") {
            d.peerChecked = true;
            if (!d.peerSet) {
              push("cli-sim-line-tip", "BGP local router ID : 1.1.1.1\n（尚未指定 peer 邻居！）");
            } else if (!d.connectLo) {
              push(
                "cli-sim-line-err",
                "Peer       V    AS      State\n2.2.2.2    4    65001   Active\n（白话诊断：卡在 Active 啦！因为默认用物理出接口 IP 发 TCP 报文，对方不认！必须补敲 peer 2.2.2.2 connect-interface LoopBack0！）"
              );
            } else {
              push(
                "cli-sim-line-ok",
                "Peer       V    AS      State        PrefRcv\n2.2.2.2    4    65001   Established  12\n（IBGP 邻居已稳稳进入 Established 状态！）"
              );
            }
            return true;
          }
          if (low === "bgp 65001") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "bgp"; d.bgpStarted = true; push("cli-sim-line-ok", "已进入 BGP 自治系统 65001 视图。"); }
            return true;
          }
          if (st.view !== "bgp") {
            return false;
          }
          if (low === "router-id 1.1.1.1") {
            push("cli-sim-line-ok", "BGP Router ID 已设为 1.1.1.1。");
            return true;
          }
          if (low === "peer 2.2.2.2 as-number 65001") {
            d.peerSet = true;
            push("cli-sim-line-ok", "已添加同 AS 邻居 2.2.2.2（IBGP）。提示：别忘了改更新源为 LoopBack0！");
            return true;
          }
          if (low === "peer 2.2.2.2 connect-interface loopback0" || low === "peer 2.2.2.2 connect-interface loopback 0") {
            d.connectLo = true;
            push("cli-sim-line-ok", "已将 TCP 更新源绑定到 LoopBack0！单条物理线断了只要有备用路由，BGP 会话照样不掉线！");
            return true;
          }
          if (low === "peer 2.2.2.2 next-hop-local") {
            d.nhLocal = true;
            push("cli-sim-line-ok", "已开启 next-hop-local！R1 向 IBGP 邻居 R2 转发 EBGP 路由时会把下一跳改成自己，避免 R2 下一跳不可达！");
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：进入 `bgp 65001` 并敲 `peer 2.2.2.2 as-number 65001`", done: d.bgpStarted && d.peerSet },
            { text: "任务 2：敲 `peer 2.2.2.2 connect-interface LoopBack0` 解决 Active 卡顿", done: d.connectLo },
            { text: "任务 3：敲 `peer 2.2.2.2 next-hop-local` 解决下一跳不可达", done: d.nhLocal },
            { text: "任务 4：敲 `display bgp peer` 验收 Established 状态", done: d.peerChecked && d.connectLo }
          ];
        },
        successMsg: "你已亲手敲通 IBGP 建邻三大铁律：LoopBack0 更新源、next-hop-local、Established 验收！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 7. core-5-1-prefix-policy · R1 IP-Prefix + Route-Policy
   * ======================================================================== */
  regDrill("core-5-1-prefix-policy", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "core-5-1-policy",
        deviceName: "R1",
        introTip: "💡 场景：精准抓取 10.1.0.0/16 大段里所有 /24 明细路由，并在 Route-Policy node 10 里把它们的 Local_Preference 抬高到 200！",
        createInitialData: function () {
          return { prefixOk: false, policyNodeOk: false, ifMatchOk: false, applyOk: false, checked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<R1>";
          if (st.view === "sys") return "[R1]";
          if (st.view === "rp-10") return "[R1-route-policy]";
          return "[R1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          return "Route-Policy RP node 10";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display route-policy RP  quit";
          if (st.view === "sys") return "可用：ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24  route-policy RP permit node 10  display route-policy RP";
          return "可用：if-match ip-prefix P1  apply local-preference 200  display route-policy RP  quit  return";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display route-policy RP", "quit"];
          if (st.view === "sys") {
            return [
              "ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24",
              "route-policy RP permit node 10",
              "route-policy RP permit node 20",
              "display route-policy RP",
              "quit",
              "return"
            ];
          }
          return ["if-match ip-prefix P1", "apply local-preference 200", "display route-policy RP", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24",
          "route-policy RP permit node 10",
          "if-match ip-prefix P1",
          "apply local-preference 200",
          "display route-policy RP"
        ],
        handleQuit: function (st) {
          if (st.view === "rp-10") { st.view = "sys"; return "已退回系统视图 [R1]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <R1>。"; }
          return "已经在用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display route-policy rp" || low === "dis route-policy rp") {
            d.checked = true;
            push(
              "cli-sim-line-ok",
              "Route-policy : RP\n" +
                "  permit : 10\n" +
                "    Match clauses :\n" +
                "      if-match ip-prefix " + (d.ifMatchOk ? "P1" : "(未配置)") + "\n" +
                "    Apply clauses :\n" +
                "      " + (d.applyOk ? "apply local-preference 200" : "(未配置)") + "\n" +
                "（提醒：末尾默认隐含 deny all，若还要放行其余路由需另建 permit node 20！）"
            );
            return true;
          }
          if (low.indexOf("ip ip-prefix p1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24") === 0) {
            if (st.view !== "sys") { push("cli-sim-line-err", "Error: 请在系统视图 [R1] 创建 ip-prefix！"); }
            else { d.prefixOk = true; push("cli-sim-line-ok", "前缀列表 P1 已就绪！前 16 位锁死 10.1，且只精准匹配掩码长度恰好为 24 位的明细！"); }
            return true;
          }
          if (low === "route-policy rp permit node 10") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "rp-10"; d.policyNodeOk = true; push("cli-sim-line-ok", "已进入 Route-Policy RP 的 node 10 节点（permit）。"); }
            return true;
          }
          if (low === "route-policy rp permit node 20") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "rp-10"; push("cli-sim-line-ok", "好习惯！空的 permit node 20 可以放行其他未匹配的路由，避免被默认 deny all 误杀。"); }
            return true;
          }
          if (low === "if-match ip-prefix p1") {
            if (st.view !== "rp-10") { push("cli-sim-line-err", "Error: 请先进入 route-policy RP permit node 10！"); }
            else { d.ifMatchOk = true; push("cli-sim-line-ok", "已绑定匹配条件：命中前缀列表 P1 的路由！"); }
            return true;
          }
          if (low === "apply local-preference 200") {
            if (st.view !== "rp-10") { push("cli-sim-line-err", "Error: 请先进入 route-policy RP permit node 10！"); }
            else { d.applyOk = true; push("cli-sim-line-ok", "已绑定修改动作：把命中的路由 Local_Preference 改为 200（越大越优先）！"); }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：敲 `ip ip-prefix P1 index 10 permit 10.1.0.0 16 greater-equal 24 less-equal 24`", done: d.prefixOk },
            { text: "任务 2：敲 `route-policy RP permit node 10` 进入策略节点", done: d.policyNodeOk },
            { text: "任务 3：在节点内敲 `if-match ip-prefix P1` 和 `apply local-preference 200`", done: d.ifMatchOk && d.applyOk },
            { text: "任务 4：敲 `display route-policy RP` 验收策略条款与隐含 deny 提醒", done: d.checked && d.ifMatchOk && d.applyOk }
          ];
        },
        successMsg: "IP-Prefix 精准抓取 + Route-Policy 条件修改已经稳稳拿下！"
      },
      onDone
    );
  });

  /* ========================================================================
   * 8. adv-5-3-mpls-vpn-core · PE1 VRF + RD/RT + 接口绑定
   * ======================================================================== */
  regDrill("adv-5-3-mpls-vpn-core", function (containerEl, onDone) {
    createCliTerminalLab(
      containerEl,
      {
        id: "adv-5-3-mpls-vpn",
        deviceName: "PE1",
        introTip: "💡 场景：在运营商边界 PE1 上为 A 银行新建隔离路由表 BANK_A，配置 RD/RT 并绑定接口 G0/0/1！（试试先配 IP 再绑 VPN 会发生什么！）",
        createInitialData: function () {
          return { vrfCreated: false, rdOk: false, rtOk: false, bound: false, ipOk: false, checked: false };
        },
        getPrompt: function (st) {
          if (st.view === "user") return "<PE1>";
          if (st.view === "sys") return "[PE1]";
          if (st.view === "vrf") return "[PE1-vpn-instance-BANK_A]";
          if (st.view === "vrf-af4") return "[PE1-vpn-instance-BANK_A-af-ipv4]";
          return "[PE1-GigabitEthernet0/0/1]";
        },
        getViewLabel: function (st) {
          if (st.view === "user") return "用户视图大厅";
          if (st.view === "sys") return "系统视图总控室";
          if (st.view === "vrf") return "VRF BANK_A";
          if (st.view === "vrf-af4") return "VRF IPv4 地址族";
          return "GE0/0/1 接口视图";
        },
        getHelp: function (st) {
          if (st.view === "user") return "可用：system-view  display ip routing-table vpn-instance BANK_A  quit";
          if (st.view === "sys") return "可用：ip vpn-instance BANK_A  interface g0/0/1  display ip routing-table vpn-instance BANK_A  quit";
          if (st.view === "vrf") return "可用：ipv4-family  quit  return";
          if (st.view === "vrf-af4") return "可用：route-distinguisher 100:1  vpn-target 100:10 both  quit  return";
          return "可用：ip binding vpn-instance BANK_A  ip address 10.1.1.1 24  display ip routing-table vpn-instance BANK_A  quit";
        },
        getCandidates: function (st) {
          if (st.view === "user") return ["system-view", "display ip routing-table vpn-instance BANK_A", "quit"];
          if (st.view === "sys") return ["ip vpn-instance BANK_A", "interface g0/0/1", "display ip routing-table vpn-instance BANK_A", "quit", "return"];
          if (st.view === "vrf") return ["ipv4-family", "route-distinguisher 100:1", "quit", "return"];
          if (st.view === "vrf-af4") return ["route-distinguisher 100:1", "vpn-target 100:10 both", "quit", "return"];
          return ["ip binding vpn-instance BANK_A", "ip address 10.1.1.1 24", "display ip routing-table vpn-instance BANK_A", "quit", "return"];
        },
        quickChips: [
          "system-view",
          "ip vpn-instance BANK_A",
          "ipv4-family",
          "route-distinguisher 100:1",
          "vpn-target 100:10 both",
          "quit",
          "interface g0/0/1",
          "ip binding vpn-instance BANK_A",
          "ip address 10.1.1.1 24",
          "display ip routing-table vpn-instance BANK_A"
        ],
        handleQuit: function (st) {
          if (st.view === "vrf-af4") { st.view = "vrf"; return "已退回 [PE1-vpn-instance-BANK_A]。提示：再敲一次 quit 回系统视图 [PE1]。"; }
          if (st.view === "vrf" || st.view === "int-g001") { st.view = "sys"; return "已退回系统视图 [PE1]。"; }
          if (st.view === "sys") { st.view = "user"; return "已退回用户视图 <PE1>。"; }
          return "已经在用户视图大厅啦。";
        },
        handleCommand: function (st, cmd, low, push) {
          var d = st.data;
          if (low === "display ip routing-table vpn-instance bank_a" || low === "dis ip routing-table vpn-instance bank_a") {
            d.checked = true;
            push(
              "cli-sim-line-ok",
              "Routing Table : BANK_A\n" +
                (d.bound && d.ipOk
                  ? "Destination/Mask   Proto   NextHop   Interface\n10.1.1.0/24        Direct  10.1.1.1  GigabitEthernet0/0/1"
                  : "（BANK_A 专属路由表为空！记得把 G0/0/1 绑定进 BANK_A 后重新配 IP）")
            );
            return true;
          }
          if (low === "ip vpn-instance bank_a") {
            if (st.view !== "sys") { push("cli-sim-line-err", "Error: 请在系统视图 [PE1] 创建 VPN 实例！"); }
            else { st.view = "vrf"; d.vrfCreated = true; push("cli-sim-line-ok", "已创建专属虚拟路由表 BANK_A（与其他客户彻底隔离）！"); }
            return true;
          }
          if (low === "ipv4-family") {
            if (st.view !== "vrf") { push("cli-sim-line-err", "Error: 请先进入 ip vpn-instance BANK_A！"); }
            else { st.view = "vrf-af4"; push("cli-sim-line-ok", "已进入 BANK_A 的 IPv4 地址族视图，现在可以配 RD 和 RT 了！"); }
            return true;
          }
          if (low === "route-distinguisher 100:1") {
            if (st.view === "vrf") {
              push(
                "cli-sim-line-err",
                "Error: Unrecognized command!（白话诊断：华为设备上必须先敲 `ipv4-family` 进入地址族，才能配置 RD 和 RT！）"
              );
            } else if (st.view !== "vrf-af4") {
              push("cli-sim-line-err", "Error: 请先进入 VRF 的 ipv4-family 视图！");
            } else {
              d.rdOk = true;
              push("cli-sim-line-ok", "已配置 RD = 100:1！A 银行与 B 银行就算都用 10.1.1.0/24，加上不同 RD 后也绝不撞号！");
            }
            return true;
          }
          if (low === "vpn-target 100:10 both") {
            if (st.view !== "vrf-af4") { push("cli-sim-line-err", "Error: 请先进入 ipv4-family 视图！"); }
            else if (!d.rdOk) { push("cli-sim-line-err", "Error: Please configure RD first!（白话诊断：先配 route-distinguisher 100:1 再配 RT！）"); }
            else { d.rtOk = true; push("cli-sim-line-ok", "已配置 RT = 100:10（export & import）！同银行总分支的路由可以精准互通！"); }
            return true;
          }
          if (low === "interface g0/0/1" || low === "int g0/0/1") {
            if (st.view === "user") { push("cli-sim-line-err", "Error: 请先敲 system-view！"); }
            else { st.view = "int-g001"; push("cli-sim-line-ok", "已进入连接 A 银行 CE 的接口 G0/0/1。"); }
            return true;
          }
          if (low === "ip binding vpn-instance bank_a") {
            if (st.view !== "int-g001") { push("cli-sim-line-err", "Error: 请先进入 interface g0/0/1！"); }
            else {
              var wiped = d.ipOk && !d.bound;
              d.bound = true;
              if (wiped) {
                d.ipOk = false;
                push(
                  "cli-sim-line-tip",
                  "Info: All IPv4 related configurations on this interface are removed!（白话诊断：经典真机坑！绑定 VRF 会自动清空该口原有 IP，请重新敲一遍 ip address 10.1.1.1 24！）"
                );
              } else {
                push("cli-sim-line-ok", "接口 G0/0/1 已成功绑定到 BANK_A！现在可以放心配置 IP 地址了。");
              }
            }
            return true;
          }
          if (low === "ip address 10.1.1.1 24" || low === "ip address 10.1.1.1 255.255.255.0") {
            if (st.view !== "int-g001") { push("cli-sim-line-err", "Error: 请先进入 interface g0/0/1！"); }
            else if (!d.bound) {
              d.ipOk = true;
              push(
                "cli-sim-line-tip",
                "已暂时配好 IP，但注意：你还没绑定 VRF！一会儿敲 `ip binding vpn-instance BANK_A` 时这个 IP 会被华为系统自动清空，记得再配一次！"
              );
            } else {
              d.ipOk = true;
              push("cli-sim-line-ok", "已将 10.1.1.1/24 配置进 BANK_A 专属路由表！");
            }
            return true;
          }
          return false;
        },
        getMissions: function (st) {
          var d = st.data;
          return [
            { text: "任务 1：建 `ip vpn-instance BANK_A` 并进 `ipv4-family`", done: d.vrfCreated && (st.view === "vrf-af4" || d.rdOk) },
            { text: "任务 2：配置 `route-distinguisher 100:1` 与 `vpn-target 100:10 both`", done: d.rdOk && d.rtOk },
            { text: "任务 3：进 `interface g0/0/1` 先绑 `ip binding vpn-instance BANK_A` 再配 `ip address 10.1.1.1 24`", done: d.bound && d.ipOk },
            { text: "任务 4：敲 `display ip routing-table vpn-instance BANK_A` 查看隔离路由表", done: d.checked && d.bound && d.ipOk }
          ];
        },
        successMsg: "PE1 的 MPLS VPN 核心底座（VRF + RD + RT + 接口绑定顺序）全部配置成功！"
      },
      onDone
    );
  });
})();
