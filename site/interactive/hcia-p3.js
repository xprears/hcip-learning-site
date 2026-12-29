/* ==========================================================================
 * 数通小白成长营 · HCIA Batch C 动态图解与零惩罚手把手实验
 * 注册组件：
 *   - viz-netconf-paramiko
 *   - lab-ops-troubleshoot
 *   - viz-campus-spine-leaf
 *   - lab-campus-dc-design
 * 纯静态 ES5 IIFE，无打包器、无 CDN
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

  function renderMissionListHtml(missions) {
    return (
      '<div class="lab-mission-list">' +
      missions
        .map(function (m, idx) {
          return (
            '<div class="mission-item' +
            (m.done ? " done" : "") +
            '">' +
            '<span class="mission-check">' +
            (m.done ? "✅" : "⬜") +
            "</span>" +
            "<span><strong>任务 " +
            (idx + 1) +
            "：</strong>" +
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
   * 图解 1：viz-netconf-paramiko
   * SNMP vs YANG / NETCONF / RESTCONF vs Python Paramiko (V2.0 取代 Telnetlib)
   * ======================================================================== */
  function mountVizNetconfParamiko(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · 传统监控",
        shortLabel: "1. SNMP 监控",
        explain:
          "<strong>SNMP（UDP 161 / 162）擅长「体检抄表 + 告警按铃」：</strong>网管大屏拿一长串数字编号 <code>OID (.1.3.6.1...)</code> 定期问询 CPU 和端口流量；设备断口时主动发 <strong>Trap</strong> 告警。但想批量下发复杂配置并自动回滚，SNMP 就非常笨重了。"
      },
      {
        badge: "视角 2 / 4 · 统一图纸",
        shortLabel: "2. YANG 模型",
        explain:
          "<strong>YANG 是给机器看的「标准空白登记表模板」：</strong>它把交换机的接口名、IP 地址、VLAN ID 定义成清清楚楚的树形结构与字段类型。不管哪家厂商设备，只要按同一张 <strong>YANG 图纸</strong>输出 XML 或 JSON，程序再也不用费劲去猜屏幕上的杂乱文字了！"
      },
      {
        badge: "视角 3 / 4 · 模型化配置",
        shortLabel: "3. NETCONF / RESTCONF",
        explain:
          "<strong>现代自动化双接口：</strong><strong>NETCONF</strong> 走加密 SSH（830 端口）传 XML，最大王牌是支持<strong>事务级核验与一键回滚</strong>（配错半条自动整包撤销）；<strong>RESTCONF</strong> 走 HTTPS（443 端口）传轻量 JSON，最受网页后台和云平台开发者欢迎。"
      },
      {
        badge: "视角 4 / 4 · V2.0 脚本升级",
        shortLabel: "4. Python Paramiko",
        explain:
          "<strong>HCIA V2.0 核心变化：告别明文 <code>telnetlib</code>，全面升级为 <code>paramiko</code>！</strong>几十行 Python 脚本走加密 <strong>SSH（TCP 22）</strong> 同时巡检 SW1 / SW2 / SW3，账号密码和回显全程加密，绝不给黑客留抓包窃听的机会。"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 270" role="img" aria-label="SNMP 轮询与 Trap 告警示意图">' +
          '<rect x="14" y="12" width="732" height="246" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">📡 传统 SNMP：数字编号 OID 查体检指标 + Trap 主动响铃</text>' +
          /* NMS */
          '<rect x="44" y="76" width="184" height="120" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
          '<text x="136" y="106" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">🖥️ 网管监控大屏</text>' +
          '<text x="136" y="128" text-anchor="middle" fill="#38bdf8" font-size="11.5">(NMS 管理端)</text>' +
          '<text x="136" y="152" text-anchor="middle" fill="#cbd5e1" font-size="11">定时问询 CPU / 内存 / 流量</text>' +
          '<text x="136" y="172" text-anchor="middle" fill="#fcd34d" font-size="10.5">UDP 161 主动问 / 162 收报警</text>' +
          /* 箭头 1 GET */
          '<line x1="228" y1="112" x2="512" y2="112" stroke="#38bdf8" stroke-width="3.2" />' +
          '<polygon points="512,106 526,112 512,118" fill="#38bdf8" />' +
          '<rect x="272" y="82" width="208" height="24" rx="12" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="376" y="98" text-anchor="middle" fill="#e0f2fe" font-size="11" font-weight="700">GET OID: 1.3.6.1.2.1.2.2...</text>' +
          /* 箭头 2 TRAP */
          '<line x1="526" y1="162" x2="242" y2="162" stroke="#f59e0b" stroke-width="3.2" stroke-dasharray="7 4" />' +
          '<polygon points="242,156 228,162 242,168" fill="#f59e0b" />' +
          '<rect x="268" y="169" width="216" height="24" rx="12" fill="#451a03" stroke="#f59e0b" />' +
          '<text x="376" y="185" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">🔔 Trap 告警: GE0/0/1 掉线了!</text>' +
          /* 设备 */
          '<rect x="526" y="76" width="188" height="120" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="620" y="106" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="700">🔀 核心交换机</text>' +
          '<text x="620" y="128" text-anchor="middle" fill="#6ee7b7" font-size="11.5">(SNMP Agent 代理)</text>' +
          '<text x="620" y="152" text-anchor="middle" fill="#cbd5e1" font-size="11">内置 MIB 体检数据表</text>' +
          '<text x="620" y="172" text-anchor="middle" fill="#94a3b8" font-size="10.5">监控强 · 复杂批量改配置弱</text>' +
          /* 底部提示条 */
          '<rect x="44" y="212" width="670" height="32" rx="8" fill="#1e293b" stroke="#475569" />' +
          '<text x="379" y="232" text-anchor="middle" fill="#e2e8f0" font-size="11.5">💡 记住：看设备健康状态选 SNMP（安全部署优先用加密的 SNMPv3）！</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 270" role="img" aria-label="YANG 数据模型树形结构图">' +
          '<rect x="14" y="12" width="732" height="246" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#c4b5fd" font-size="13" font-weight="700">📐 YANG 数据模型：给所有厂商画一张「标准结构化图纸」</text>' +
          /* 左侧 YANG 树 */
          '<rect x="34" y="56" width="332" height="186" rx="10" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="52" y="80" fill="#ddd6fe" font-size="12.5" font-weight="700">🌳 YANG 模型树 (模板规范)</text>' +
          '<line x1="66" y1="92" x2="66" y2="212" stroke="#8b5cf6" stroke-width="2" />' +
          '<rect x="82" y="92" width="210" height="26" rx="6" fill="#2e1065" stroke="#8b5cf6" />' +
          '<text x="94" y="109" fill="#f5f3ff" font-size="11.5" font-weight="700">module: interfaces (接口模块)</text>' +
          '<line x1="66" y1="142" x2="96" y2="142" stroke="#8b5cf6" stroke-width="2" />' +
          '<rect x="96" y="129" width="220" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" />' +
          '<text x="108" y="146" fill="#7dd3fc" font-size="11">├─ name: string (必填接口名)</text>' +
          '<line x1="66" y1="176" x2="96" y2="176" stroke="#8b5cf6" stroke-width="2" />' +
          '<rect x="96" y="163" width="220" height="26" rx="6" fill="#0f172a" stroke="#10b981" />' +
          '<text x="108" y="180" fill="#6ee7b7" font-size="11">├─ ip-addr: ipv4 (合法 IP 格式)</text>' +
          '<line x1="66" y1="210" x2="96" y2="210" stroke="#8b5cf6" stroke-width="2" />' +
          '<rect x="96" y="197" width="220" height="26" rx="6" fill="#0f172a" stroke="#f59e0b" />' +
          '<text x="108" y="214" fill="#fde68a" font-size="11">└─ enabled: boolean (开 / 关)</text>' +
          /* 中间转换箭头 */
          '<line x1="370" y1="118" x2="404" y2="118" stroke="#38bdf8" stroke-width="3" />' +
          '<polygon points="404,112 416,118 404,124" fill="#38bdf8" />' +
          '<line x1="370" y1="190" x2="404" y2="190" stroke="#10b981" stroke-width="3" />' +
          '<polygon points="404,184 416,190 404,196" fill="#10b981" />' +
          /* 右上 XML */
          '<rect x="420" y="56" width="306" height="90" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8" />' +
          '<text x="436" y="77" fill="#38bdf8" font-size="12" font-weight="700">📄 生成 XML → 交给 NETCONF 下发</text>' +
          '<text x="436" y="98" fill="#cbd5e1" font-size="10.8" font-family="monospace">&lt;interface&gt;</text>' +
          '<text x="448" y="114" fill="#7dd3fc" font-size="10.8" font-family="monospace">&lt;name&gt;GE0/0/1&lt;/name&gt;</text>' +
          '<text x="448" y="130" fill="#6ee7b7" font-size="10.8" font-family="monospace">&lt;enabled&gt;true&lt;/enabled&gt;</text>' +
          /* 右下 JSON */
          '<rect x="420" y="156" width="306" height="86" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="1.8" />' +
          '<text x="436" y="177" fill="#6ee7b7" font-size="12" font-weight="700">📦 生成 JSON → 交给 RESTCONF 下发</text>' +
          '<text x="436" y="198" fill="#cbd5e1" font-size="10.8" font-family="monospace">{ "name": "GE0/0/1",</text>' +
          '<text x="448" y="216" fill="#fde68a" font-size="10.8" font-family="monospace">"ip": "10.0.1.1", "enabled": true }</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 270" role="img" aria-label="NETCONF 与 RESTCONF 对比示意图">' +
          '<rect x="14" y="12" width="732" height="246" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="36" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">⚡ 模型驱动自动化：NETCONF 事务级保安全，RESTCONF 对接云平台</text>' +
          /* 控制端 */
          '<rect x="34" y="88" width="160" height="108" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="114" y="122" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🤖 自动化控制器</text>' +
          '<text x="114" y="146" text-anchor="middle" fill="#93c5fd" font-size="11">iMaster NCE / 脚本</text>' +
          '<text x="114" y="168" text-anchor="middle" fill="#cbd5e1" font-size="10.5">按 YANG 模板生成数据</text>' +
          /* 上通道 NETCONF */
          '<line x1="194" y1="112" x2="544" y2="112" stroke="#38bdf8" stroke-width="3.6" />' +
          '<polygon points="544,106 558,112 544,118" fill="#38bdf8" />' +
          '<rect x="234" y="62" width="272" height="42" rx="9" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="370" y="80" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🔒 NETCONF (SSH 端口 830 · XML)</text>' +
          '<text x="370" y="96" text-anchor="middle" fill="#7dd3fc" font-size="10.5">校验 → Commit 生效 | 出错自动 Rollback 回滚</text>' +
          /* 下通道 RESTCONF */
          '<line x1="194" y1="172" x2="544" y2="172" stroke="#10b981" stroke-width="3.6" />' +
          '<polygon points="544,166 558,172 544,178" fill="#10b981" />' +
          '<rect x="234" y="182" width="272" height="42" rx="9" fill="#064e3b" stroke="#10b981" />' +
          '<text x="370" y="200" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🌐 RESTCONF (HTTPS 端口 443 · JSON)</text>' +
          '<text x="370" y="216" text-anchor="middle" fill="#a7f3d0" font-size="10.5">GET 查 / POST 增 / PUT 改 / DELETE 删</text>' +
          /* 设备 */
          '<rect x="558" y="88" width="166" height="108" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="641" y="120" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 YunShan OS</text>' +
          '<text x="641" y="142" text-anchor="middle" fill="#fde68a" font-size="11">华为园区交换机/路由器</text>' +
          '<text x="641" y="164" text-anchor="middle" fill="#6ee7b7" font-size="10.5">✅ 配置锁 + 原子回滚</text>' +
          '<text x="641" y="181" text-anchor="middle" fill="#cbd5e1" font-size="10">告别半截改错断全网</text>' +
          "</svg>"
        );
      }

      /* idx === 3: Python + Paramiko vs Telnetlib */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 270" role="img" aria-label="Python Paramiko SSH 批量运维对比 Telnetlib">' +
        '<rect x="14" y="12" width="732" height="246" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="36" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">🐍 HCIA V2.0 新标准：Python + Paramiko (SSH 加密) 取代明文 Telnetlib</text>' +
        /* 左侧 Python 脚本 */
        '<rect x="34" y="64" width="234" height="132" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="151" y="88" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🐍 运维机 Python + Paramiko</text>' +
        '<text x="48" y="112" fill="#7dd3fc" font-size="10.5" font-family="monospace">ssh = paramiko.SSHClient()</text>' +
        '<text x="48" y="130" fill="#6ee7b7" font-size="10.5" font-family="monospace">for ip in [sw1, sw2, sw3]:</text>' +
        '<text x="58" y="148" fill="#fde68a" font-size="10.5" font-family="monospace">ssh.connect(ip, port=22)</text>' +
        '<text x="58" y="166" fill="#cbd5e1" font-size="10.5" font-family="monospace">send("display version")</text>' +
        '<text x="151" y="185" text-anchor="middle" fill="#10b981" font-size="10.5" font-weight="700">🔒 全程密文传输 · 一键巡检</text>' +
        /* 三条加密 SSH 隧道 */
        '<line x1="268" y1="98" x2="508" y2="78" stroke="#10b981" stroke-width="3" />' +
        '<line x1="268" y1="130" x2="508" y2="130" stroke="#10b981" stroke-width="3" />' +
        '<line x1="268" y1="162" x2="508" y2="182" stroke="#10b981" stroke-width="3" />' +
        '<rect x="332" y="118" width="122" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
        '<text x="393" y="134" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">🔐 SSH TCP 22</text>' +
        /* 右侧 3 台交换机 */
        '<rect x="510" y="58" width="212" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="616" y="81" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">SW1 (10.0.0.1) ✅ 已巡检</text>' +
        '<rect x="510" y="111" width="212" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="616" y="134" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">SW2 (10.0.0.2) ✅ 已巡检</text>' +
        '<rect x="510" y="164" width="212" height="38" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
        '<text x="616" y="187" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">SW3 (10.0.0.3) ✅ 已巡检</text>' +
        /* 底部红框警示 Telnetlib */
        '<rect x="34" y="210" width="688" height="34" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.5" />' +
        '<text x="378" y="232" text-anchor="middle" fill="#fecaca" font-size="11.5" font-weight="700">❌ 老版 telnetlib (TCP 23)：密码明文裸奔易被抓包，且 Python 3.13 已正式移除！</text>' +
        "</svg>"
      );
    }

    function render() {
      var m = modes[current];
      var btnsHtml = modes
        .map(function (item, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-mode="' +
            idx +
            '">' +
            escapeHtml(item.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(m.badge) +
        "</span>" +
        m.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一个</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一个 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (current > 0) {
            current -= 1;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (current < modes.length - 1) {
            current += 1;
            render();
          }
        });
      }
      containerEl.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-mode"), 10);
          if (!isNaN(idx) && idx >= 0 && idx < modes.length) {
            current = idx;
            render();
          }
        });
      });
    }

    render();
  }

  /* ========================================================================
   * 实验 1：lab-ops-troubleshoot
   * 三步结构化排障 (链路 UP -> IP/网关 + Ping/Tracert -> 安全自动化巡检)
   * ======================================================================== */
  function mountLabOpsTroubleshoot(containerEl, onAllMissionsDone) {
    var state = {
      portState: "admin-down", // "admin-down" | "up"
      pcGw: "192.168.20.1", // wrong initially; right is "192.168.10.1"
      autoMethod: "telnetlib", // "telnetlib" | "console" | "paramiko" | "netconf"
      tracertPassed: false,
      autoPassed: false,
      lastAction: "idle", // "idle" | "link" | "ping-gw" | "tracert" | "auto"
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>员工报修：</strong>「电脑 <code>192.168.10.25</code> 打开内网服务器 <code>10.1.1.100</code> 超时了！」请按老中医套路从左到右：先查网口状态 → 再调网关跑 <code>Tracert</code> → 最后选安全自动化工具巡检 50 台设备。",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【第一步 · 链路层】在 SW1 上恢复 GE0/0/1 端口（从 admin down 改为 undo shutdown UP）", done: false },
        { text: "【第二步 · IP/网关与逐跳追踪】修正 PC 默认网关为 192.168.10.1 并执行 Tracert 通到 10.1.1.100", done: false },
        { text: "【第三步 · 自动化巡检】选用 HCIA V2.0 推荐的安全工具（Paramiko 或 NETCONF+YANG）完成 50 台批量巡检", done: false }
      ]
    };

    function checkAllDone() {
      var allDone = state.missions.every(function (m) { return m.done; });
      if (allDone && !state.allNotified) {
        state.allNotified = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var linkUp = state.portState === "up";
      var gwOk = state.pcGw === "192.168.10.1";
      var pathFull = linkUp && gwOk && state.tracertPassed;

      var l1Color = linkUp ? "#10b981" : "#ef4444";
      var l2Color = linkUp && gwOk ? "#10b981" : "#475569";
      var l3Color = pathFull ? "#10b981" : "#475569";

      var bannerBg = "#1e293b";
      var bannerBorder = "#475569";
      var bannerText = "🩺 排障状态：请从 ① 物理链路 开始逐层定位（切忌跳步瞎猜！）";

      if (!linkUp) {
        bannerBg = "#450a0a";
        bannerBorder = "#ef4444";
        bannerText = "🚨 故障点 1：SW1 GE0/0/1 处于 administratively down（网口被关闭，指示灯不亮）";
      } else if (!gwOk) {
        bannerBg = "#451a03";
        bannerBorder = "#f59e0b";
        bannerText = "⚠️ 故障点 2：网口已 UP，但 PC 默认网关填错为 " + state.pcGw + "（跨网段找不到路由器 R1！）";
      } else if (!state.tracertPassed) {
        bannerBg = "#0c4a6e";
        bannerBorder = "#38bdf8";
        bannerText = "🔍 链路与网关已就绪！点击「追踪 Tracert 10.1.1.100」验证全程三跳通路";
      } else if (!state.autoPassed) {
        bannerBg = "#064e3b";
        bannerBorder = "#10b981";
        bannerText = "✅ 业务已全通！接下来用 ③ 安全自动化工具 批量巡检全网 50 台设备";
      } else {
        bannerBg = "#064e3b";
        bannerBorder = "#10b981";
        bannerText = "🎉 全部完成！单机排障 + 50 台安全自动化巡检双重通关！";
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 250" role="img" aria-label="三步排障与自动化巡检实验拓扑">' +
        '<rect x="14" y="10" width="732" height="28" rx="8" fill="' + bannerBg + '" stroke="' + bannerBorder + '" stroke-width="1.5" />' +
        '<text x="380" y="29" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(bannerText) + "</text>" +
        /* 链路 */
        '<line x1="156" y1="112" x2="220" y2="112" stroke="' + l1Color + '" stroke-width="4" ' + (linkUp ? "" : 'stroke-dasharray="6 5"') + " />" +
        '<line x1="354" y1="112" x2="418" y2="112" stroke="' + l2Color + '" stroke-width="4" />' +
        '<line x1="556" y1="112" x2="608" y2="112" stroke="' + l3Color + '" stroke-width="4" />' +
        /* 端口状态角标 */
        '<rect x="162" y="84" width="52" height="19" rx="9" fill="' + (linkUp ? "#064e3b" : "#450a0a") + '" stroke="' + l1Color + '" />' +
        '<text x="188" y="97" text-anchor="middle" fill="' + (linkUp ? "#6ee7b7" : "#fca5a5") + '" font-size="9.5" font-weight="700">' + (linkUp ? "UP ✅" : "DOWN ❌") + "</text>" +
        /* 节点 1 PC */
        '<rect x="20" y="64" width="136" height="96" rx="10" fill="#1e293b" stroke="' + (gwOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="88" y="88" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 员工 PC</text>' +
        '<text x="88" y="109" text-anchor="middle" fill="#93c5fd" font-size="10.8">192.168.10.25/24</text>' +
        '<text x="88" y="129" text-anchor="middle" fill="' + (gwOk ? "#6ee7b7" : "#fcd34d") + '" font-size="10.5" font-weight="700">GW: ' + escapeHtml(state.pcGw) + "</text>" +
        '<text x="88" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (gwOk ? "网关正确 ✅" : "网段填错 ❌") + "</text>" +
        /* 节点 2 SW1 */
        '<rect x="220" y="68" width="134" height="88" rx="10" fill="#1e293b" stroke="' + (linkUp ? "#10b981" : "#ef4444") + '" stroke-width="2.2" />' +
        '<text x="287" y="94" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 接入 SW1</text>' +
        '<text x="287" y="116" text-anchor="middle" fill="#cbd5e1" font-size="10.5">端口: GE0/0/1</text>' +
        '<text x="287" y="138" text-anchor="middle" fill="' + (linkUp ? "#6ee7b7" : "#fca5a5") + '" font-size="10.5" font-weight="700">' + (linkUp ? "up / up" : "admin down") + "</text>" +
        /* 节点 3 R1 */
        '<rect x="418" y="64" width="138" height="96" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="487" y="88" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌐 网关 R1</text>' +
        '<text x="487" y="109" text-anchor="middle" fill="#93c5fd" font-size="10.5">左: 192.168.10.1</text>' +
        '<text x="487" y="128" text-anchor="middle" fill="#6ee7b7" font-size="10.5">右: 10.0.12.1</text>' +
        '<text x="487" y="147" text-anchor="middle" fill="#cbd5e1" font-size="10">已配去 10.1.1.0 路由</text>' +
        /* 节点 4 Server */
        '<rect x="608" y="68" width="132" height="88" rx="10" fill="#1e293b" stroke="' + (pathFull ? "#10b981" : "#475569") + '" stroke-width="2.2" />' +
        '<text x="674" y="94" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🖥️ 内网服务器</text>' +
        '<text x="674" y="116" text-anchor="middle" fill="#6ee7b7" font-size="10.8">10.1.1.100</text>' +
        '<text x="674" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (pathFull ? "2ms 连通 ✅" : "等待 Tracert") + "</text>" +
        /* 底部 NMS 自动化条 */
        '<rect x="20" y="180" width="720" height="54" rx="10" fill="#111827" stroke="' + (state.autoPassed ? "#10b981" : "#334155") + '" stroke-width="1.8" />' +
        '<text x="40" y="203" fill="#93c5fd" font-size="11.5" font-weight="700">🤖 运维自动化中心 (管理全网 50 台设备):</text>' +
        '<text x="40" y="222" fill="' + (state.autoPassed ? "#6ee7b7" : "#cbd5e1") + '" font-size="11">当前方案：' +
        escapeHtml(
          state.autoMethod === "telnetlib"
            ? "Python telnetlib（明文 TCP 23 — 危险且已淘汰）"
            : state.autoMethod === "console"
            ? "人工抱笔记本逐台插 Console 线（50 台累到明天）"
            : state.autoMethod === "paramiko"
            ? "Python + Paramiko（SSH TCP 22 加密批量巡检）"
            : "NETCONF + YANG（SSH 830 事务级结构化下发）"
        ) +
        (state.autoPassed ? "  ✅ 已安全通关" : "") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var swLines =
        "# 华为 YunShan OS 交换机 SW1 排障命令\n" +
        "<SW1> display interface brief | include GE0/0/1\n" +
        "Interface        PHY         Protocol\n" +
        "GE0/0/1          " + (state.portState === "up" ? "up          up" : "*down       down   (administratively down)") + "\n";

      if (state.portState === "up") {
        swLines +=
          "[SW1] interface GE0/0/1\n" +
          "[SW1-GE0/0/1] undo shutdown\n" +
          "[SW1-GE0/0/1] commit\n";
      }

      swLines +=
        "\n# PC 端逐跳路由追踪结果\n" +
        "PC> tracert 10.1.1.100\n" +
        (state.portState !== "up"
          ? "Request timed out! (本机网卡链路未 UP，包根本发不出网线)"
          : state.pcGw !== "192.168.10.1"
          ? "  1   *   *   *   Destination host unreachable (默认网关 " + state.pcGw + " 与本机不同网段!)"
          : "  1   1 ms   192.168.10.1   (网关 R1)\n  2   2 ms   10.1.1.100     (内网服务器 — 追踪成功!)");

      if (state.autoMethod === "paramiko") {
        swLines +=
          "\n\n# HCIA V2.0 Python + Paramiko 加密批量巡检示例\n" +
          "import paramiko\n" +
          "client = paramiko.SSHClient()\n" +
          "client.set_missing_host_key_policy(paramiko.AutoAddPolicy())\n" +
          "client.connect('10.0.0.1', port=22, username='ops', password='***')\n" +
          "stdin, stdout, stderr = client.exec_command('display version')\n" +
          "print(stdout.read().decode())";
      } else if (state.autoMethod === "netconf") {
        swLines +=
          "\n\n# NETCONF + YANG (SSH 830) 事务级配置示例\n" +
          "<rpc message-id=\"101\">\n" +
          "  <edit-config><target><candidate/></target>\n" +
          "    <config><interfaces><interface><name>GE0/0/1</name><enabled>true</enabled></interface></interfaces></config>\n" +
          "  </edit-config>\n" +
          "</rpc>";
      }

      return swLines;
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 链路层：SW1 GE0/0/1 端口</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.portState === "up" ? " good" : " action") + '" data-act="toggle-port">' +
        (state.portState === "up" ? "✅ 已执行 undo shutdown (端口 UP)" : "🔧 执行 undo shutdown 开启网口") +
        "</button>" +
        '      <button type="button" class="lab-ctrl-btn" data-act="ping-gw">📶 分段 Ping 默认网关</button>' +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 网络层：PC 网关与 Tracert</h4>" +
        '      <select data-ctrl="pc-gw" aria-label="选择 PC 默认网关">' +
        '        <option value="192.168.20.1"' + (state.pcGw === "192.168.20.1" ? " selected" : "") + ">192.168.20.1 (错填隔壁网段)</option>" +
        '        <option value="192.168.10.1"' + (state.pcGw === "192.168.10.1" ? " selected" : "") + ">192.168.10.1 (正确 R1 网关)</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-tracert">🧭 执行 Tracert 10.1.1.100</button>' +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 自动化：批量巡检 50 台设备</h4>" +
        '      <select data-ctrl="auto-method" aria-label="选择批量自动化巡检方式">' +
        '        <option value="telnetlib"' + (state.autoMethod === "telnetlib" ? " selected" : "") + ">Python telnetlib (明文 TCP 23)</option>" +
        '        <option value="console"' + (state.autoMethod === "console" ? " selected" : "") + ">人工逐台插 Console 线</option>" +
        '        <option value="paramiko"' + (state.autoMethod === "paramiko" ? " selected" : "") + ">Python + Paramiko (SSH 22 加密)</option>" +
        '        <option value="netconf"' + (state.autoMethod === "netconf" ? " selected" : "") + ">NETCONF + YANG (SSH 830 事务)</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-auto">🚀 启动 50 台批量巡检</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开华为 YunShan OS 排障命令 &amp; Python Paramiko / NETCONF 对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var toggleBtn = containerEl.querySelector('[data-act="toggle-port"]');
      if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
          state.portState = state.portState === "up" ? "admin-down" : "up";
          if (state.portState === "up") {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>第一步排通！</strong>SW1 的 <code>GE0/0/1</code> 已从 <code>administratively down</code> 恢复为 <code>up / up</code>，物理指示灯亮起。下一步去检查 PC 默认网关并运行 <code>Tracert</code>！";
          } else {
            state.tracertPassed = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 你又把端口关回 <code>admin down</code> 了，可以再点一下看看跳过链路排查会报什么错！";
          }
          checkAllDone();
          render();
        });
      }

      var pingGwBtn = containerEl.querySelector('[data-act="ping-gw"]');
      if (pingGwBtn) {
        pingGwBtn.addEventListener("click", function () {
          if (state.portState !== "up") {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>物理链路都没通，Ping 网关直接超时！</strong>记住口诀：<code>administratively down</code> 说明网口被关了，先点「执行 undo shutdown」让灯亮起来再测 Ping。";
          } else if (state.pcGw !== "192.168.10.1") {
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ <strong>Ping " + escapeHtml(state.pcGw) + " 不通！</strong>PC 自己是 <code>192.168.10.25/24</code>，却把网关填成了隔壁网段 <code>" + escapeHtml(state.pcGw) + "</code>，跨网段大门根本找不到，改成 <code>192.168.10.1</code> 试试！";
          } else {
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>Ping 网关 192.168.10.1 成功 (1ms)！</strong>证明「电脑 → 交换机 → 网关路由器」这一段完全健康，快点「执行 Tracert 10.1.1.100」检验全程三跳吧！";
          }
          render();
        });
      }

      var gwSel = containerEl.querySelector('[data-ctrl="pc-gw"]');
      if (gwSel) {
        gwSel.addEventListener("change", function () {
          state.pcGw = gwSel.value;
          state.tracertPassed = false;
          state.feedbackTone = "";
          state.feedbackHtml = "🔧 已将 PC 默认网关设为 <code>" + escapeHtml(state.pcGw) + "</code>，点击「执行 Tracert 10.1.1.100」查看数据包能走几跳！";
          render();
        });
      }

      var trBtn = containerEl.querySelector('[data-act="run-tracert"]');
      if (trBtn) {
        trBtn.addEventListener("click", function () {
          if (state.portState !== "up") {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>Tracert 第 1 跳就全星号超时！</strong>原因：SW1 的 <code>GE0/0/1</code> 仍处于 <code>admin down</code>，包裹根本出不了网线。请先完成第一步！";
          } else if (state.pcGw !== "192.168.10.1") {
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ <strong>Tracert 卡在出发前（Destination host unreachable）！</strong>你的 PC 网关错填为 <code>" + escapeHtml(state.pcGw) + "</code>，找不到 R1 大门。改成 <code>192.168.10.1</code> 再追一次！";
          } else {
            state.tracertPassed = true;
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "🎉 <strong>Tracert 全程贯通！</strong>第 1 跳 <code>192.168.10.1</code> (R1, 1ms) → 第 2 跳 <code>10.1.1.100</code> (服务器, 2ms)。现在去完成第三步：为 50 台设备选对安全自动化巡检工具！";
          }
          checkAllDone();
          render();
        });
      }

      var autoSel = containerEl.querySelector('[data-ctrl="auto-method"]');
      if (autoSel) {
        autoSel.addEventListener("change", function () {
          state.autoMethod = autoSel.value;
          state.autoPassed = false;
          state.feedbackTone = "";
          state.feedbackHtml = "🔧 已切换自动化方案，点击「启动 50 台批量巡检」看看安全性与效率表现！";
          render();
        });
      }

      var autoBtn = containerEl.querySelector('[data-act="run-auto"]');
      if (autoBtn) {
        autoBtn.addEventListener("click", function () {
          if (state.autoMethod === "telnetlib") {
            state.autoPassed = false;
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>安全拦截！</strong><code>telnetlib</code> 走明文 TCP 23 端口，账号密码在网线上裸奔极易被窃听，而且新版 Python 已正式删除它！请改选 <strong>Python + Paramiko</strong> 或 <strong>NETCONF + YANG</strong>。";
          } else if (state.autoMethod === "console") {
            state.autoPassed = false;
            state.feedbackTone = "warn";
            state.feedbackHtml =
              "⚠️ <strong>太累啦！</strong>Console 线适合设备首次开局，50 台日常巡检要是人工挨个插线要干到明天！请选 <strong>Python + Paramiko</strong> 或 <strong>NETCONF + YANG</strong> 实现秒级自动化。";
          } else if (state.autoMethod === "paramiko") {
            state.autoPassed = true;
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "🎉 <strong>巡检完成（3.2 秒搞定 50 台）！</strong><code>Python + Paramiko</code> 正是 HCIA V2.0 推荐替代 telnetlib 的 SSH 加密批量运维方案，全程密文安全可靠！";
          } else {
            state.autoPassed = true;
            state.missions[2].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "🎉 <strong>事务级下发成功（50 台全一致）！</strong><code>NETCONF + YANG</code> 走加密 SSH 830 端口，输出标准 XML 结构，一旦有一台校验失败还能自动整包回滚，是大型网管平台的王牌利器！";
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  /* ========================================================================
   * 图解 2：viz-campus-spine-leaf
   * 园区网三层经典架构 vs 数据中心 Spine-Leaf 脊叶架构 + 端到端串联复盘
   * ======================================================================== */
  function mountVizCampusSpineLeaf(containerEl) {
    var modes = [
      {
        badge: "视角 1 / 4 · 园区网经典三层",
        shortLabel: "1. 园区三层架构",
        explain:
          "<strong>经典写字楼分工（南北向流量为主）：</strong><strong>接入层</strong>插员工电脑与 PoE AP；<strong>汇聚层</strong>管部门 VLANIF 网关与 ACL 策略；<strong>核心层</strong>专注超高速转发去出口防火墙/外网。流量主要呈垂直「南北向」进出大楼。"
      },
      {
        badge: "视角 2 / 4 · V2.0 新增数据中心",
        shortLabel: "2. Spine-Leaf 脊叶",
        explain:
          "<strong>云数据中心王者（东西向流量为主）：</strong>机房里服务器之间互相调数据占 70% 以上！<strong>每台 Leaf（叶）全互联每台 Spine（脊）</strong>，绝不把 Leaf 之间手拉手串联。跨机柜服务器固定走 <code>Leaf → Spine → Leaf</code>，延迟极低且完全确定。"
      },
      {
        badge: "视角 3 / 4 · 扩容与抗毁对比",
        shortLabel: "3. 扩容与抗断线",
        explain:
          "<strong>为什么 Spine-Leaf 又快又省心？</strong>跑三层路由 ECMP 等价多路径，<strong>所有线缆平时全部跑满（不再被 STP 锁掉一半备线）</strong>！某台 Spine 断电时，流量毫秒级均分给其余 Spine；缺服务器位就加 <strong>Leaf</strong>，缺总带宽就加 <strong>Spine</strong>！"
      },
      {
        badge: "视角 4 / 4 · HCIA 全程大复盘",
        shortLabel: "4. 端到端接力",
        explain:
          "<strong>整套 HCIA 知识点串成一条线：</strong>① <code>DHCP</code> 自动领 IP/网关 → ② 带 <code>VLAN</code> 过 <code>Trunk</code> 找汇聚网关 → ③ <code>OSPF</code> 选最快路到出口 → ④ 出口 <code>ACL</code> 安检放行 + <code>NAT</code> 把私网 IP 换成公网 IP 奔向互联网！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="园区网接入汇聚核心三层架构">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="340" y="34" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🏢 企业园区网经典三层架构（接入 → 汇聚 → 核心）</text>' +
          /* 南北向箭头 */
          '<line x1="696" y1="62" x2="696" y2="230" stroke="#f59e0b" stroke-width="4" />' +
          '<polygon points="690,66 696,52 702,66" fill="#f59e0b" />' +
          '<polygon points="690,226 696,240 702,226" fill="#f59e0b" />' +
          '<text x="684" y="142" text-anchor="end" fill="#fde68a" font-size="11" font-weight="700">南北向</text>' +
          '<text x="684" y="158" text-anchor="end" fill="#cbd5e1" font-size="10">进出外网</text>' +
          /* 核心层 */
          '<rect x="206" y="48" width="268" height="48" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.4" />' +
          '<text x="340" y="70" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🚀 核心层 Core（极速转发引擎）</text>' +
          '<text x="340" y="86" text-anchor="middle" fill="#fde68a" font-size="10.2">直连出口路由器 / 防火墙 → 互联网</text>' +
          /* 连线 核心-汇聚 */
          '<line x1="274" y1="96" x2="210" y2="128" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="406" y1="96" x2="470" y2="128" stroke="#38bdf8" stroke-width="3" />' +
          /* 汇聚层 */
          '<rect x="86" y="128" width="224" height="48" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="198" y="150" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ 汇聚层 Agg-1</text>' +
          '<text x="198" y="166" text-anchor="middle" fill="#7dd3fc" font-size="10.2">VLANIF 网关 · ACL · 路由策略</text>' +
          '<rect x="370" y="128" width="224" height="48" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="482" y="150" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ 汇聚层 Agg-2</text>' +
          '<text x="482" y="166" text-anchor="middle" fill="#7dd3fc" font-size="10.2">VLANIF 网关 · ACL · 路由策略</text>' +
          /* 连线 汇聚-接入 */
          '<line x1="150" y1="176" x2="112" y2="206" stroke="#10b981" stroke-width="2.6" />' +
          '<line x1="246" y1="176" x2="270" y2="206" stroke="#10b981" stroke-width="2.6" />' +
          '<line x1="434" y1="176" x2="412" y2="206" stroke="#10b981" stroke-width="2.6" />' +
          '<line x1="530" y1="176" x2="570" y2="206" stroke="#10b981" stroke-width="2.6" />' +
          /* 接入层 */
          '<rect x="44" y="206" width="136" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="112" y="226" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">接入层 · 1F 办公</text>' +
          '<text x="112" y="241" text-anchor="middle" fill="#6ee7b7" font-size="9.8">PC / 打印机 / PoE AP</text>' +
          '<rect x="202" y="206" width="136" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="270" y="226" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">接入层 · 2F 研发</text>' +
          '<text x="270" y="241" text-anchor="middle" fill="#6ee7b7" font-size="9.8">划分 VLAN 隔离广播</text>' +
          '<rect x="358" y="206" width="136" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="426" y="226" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">接入层 · 3F 财务</text>' +
          '<text x="426" y="241" text-anchor="middle" fill="#6ee7b7" font-size="9.8">划分 VLAN 严控安全</text>' +
          '<rect x="514" y="206" width="136" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="582" y="226" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">接入层 · 访客区</text>' +
          '<text x="582" y="241" text-anchor="middle" fill="#6ee7b7" font-size="9.8">隔离内网防乱串</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="数据中心 Spine-Leaf 脊叶全互联拓扑">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">☁️ 云数据中心 Spine-Leaf 脊叶架构（每台 Leaf 全互联每台 Spine）</text>' +
          /* 全互联连线 (2 Spine × 4 Leaf = 8 条) */
          '<line x1="250" y1="98" x2="120" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="250" y1="98" x2="294" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          '<line x1="250" y1="98" x2="466" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          '<line x1="250" y1="98" x2="640" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="510" y1="98" x2="120" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          '<line x1="510" y1="98" x2="294" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          '<line x1="510" y1="98" x2="466" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          '<line x1="510" y1="98" x2="640" y2="162" stroke="#38bdf8" stroke-width="2.4" />' +
          /* Spine 节点 */
          '<rect x="172" y="54" width="156" height="44" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5" />' +
          '<text x="250" y="75" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🦴 Spine-1 (脊)</text>' +
          '<text x="250" y="90" text-anchor="middle" fill="#fde68a" font-size="10">不插服务器 · 纯高速交换</text>' +
          '<rect x="432" y="54" width="156" height="44" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5" />' +
          '<text x="510" y="75" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🦴 Spine-2 (脊)</text>' +
          '<text x="510" y="90" text-anchor="middle" fill="#fde68a" font-size="10">ECMP 等价多路径并跑</text>' +
          /* Leaf 节点 */
          '<rect x="48" y="162" width="144" height="42" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="120" y="182" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🍃 Leaf-1 (Web)</text>' +
          '<text x="120" y="196" text-anchor="middle" fill="#6ee7b7" font-size="9.6">柜顶 ToR 接入服务器</text>' +
          '<rect x="222" y="162" width="144" height="42" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="294" y="182" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🍃 Leaf-2 (App)</text>' +
          '<text x="294" y="196" text-anchor="middle" fill="#7dd3fc" font-size="9.6">柜顶 ToR 接入服务器</text>' +
          '<rect x="394" y="162" width="144" height="42" rx="9" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="466" y="182" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🍃 Leaf-3 (缓存)</text>' +
          '<text x="466" y="196" text-anchor="middle" fill="#7dd3fc" font-size="9.6">柜顶 ToR 接入服务器</text>' +
          '<rect x="568" y="162" width="144" height="42" rx="9" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="640" y="182" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🍃 Leaf-4 (DB)</text>' +
          '<text x="640" y="196" text-anchor="middle" fill="#6ee7b7" font-size="9.6">柜顶 ToR 接入服务器</text>' +
          /* 东西向横向箭头 */
          '<line x1="120" y1="224" x2="640" y2="224" stroke="#10b981" stroke-width="3.2" stroke-dasharray="6 4" />' +
          '<polygon points="638,218 652,224 638,230" fill="#10b981" />' +
          '<polygon points="122,218 108,224 122,230" fill="#10b981" />' +
          '<rect x="208" y="212" width="344" height="24" rx="12" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="228" text-anchor="middle" fill="#a7f3d0" font-size="10.8" font-weight="700">⇄ 东西向流量：固定只跳 Leaf-1 → Spine-1 → Leaf-4！</text>' +
          "</svg>"
        );
      }

      if (idx === 2) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="Spine-Leaf 抗毁与扩容优势图">' +
          '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">⚖️ 为什么都爱 Spine-Leaf？断一根线自动平摊，想扩就加！</text>' +
          /* 左卡片：传统 STP 浪费 */
          '<rect x="34" y="54" width="332" height="190" rx="10" fill="#1e293b" stroke="#ef4444" stroke-width="2" />' +
          '<text x="200" y="79" text-anchor="middle" fill="#fca5a5" font-size="12.5" font-weight="700">❌ 传统三层 + STP 防环</text>' +
          '<line x1="120" y1="120" x2="200" y2="176" stroke="#38bdf8" stroke-width="3.5" />' +
          '<line x1="280" y1="120" x2="200" y2="176" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5" />' +
          '<rect x="218" y="138" width="90" height="20" rx="6" fill="#450a0a" stroke="#ef4444" />' +
          '<text x="263" y="152" text-anchor="middle" fill="#fecaca" font-size="9.5" font-weight="700">阻塞! 50%闲置</text>' +
          '<text x="200" y="210" text-anchor="middle" fill="#cbd5e1" font-size="11">买了两根光纤却被 STP 锁掉一根</text>' +
          '<text x="200" y="229" text-anchor="middle" fill="#94a3b8" font-size="10.5">服务器横向流量越大越容易堵车</text>' +
          /* 右卡片：Spine-Leaf 全开 */
          '<rect x="394" y="54" width="332" height="190" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="560" y="79" text-anchor="middle" fill="#6ee7b7" font-size="12.5" font-weight="700">✅ Spine-Leaf + ECMP 全部跑满</text>' +
          '<line x1="480" y1="120" x2="560" y2="176" stroke="#10b981" stroke-width="3.5" />' +
          '<line x1="640" y1="120" x2="560" y2="176" stroke="#10b981" stroke-width="3.5" />' +
          '<rect x="448" y="96" width="64" height="24" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="480" y="112" text-anchor="middle" fill="#a7f3d0" font-size="10" font-weight="700">Spine-1</text>' +
          '<rect x="608" y="96" width="64" height="24" rx="6" fill="#064e3b" stroke="#10b981" />' +
          '<text x="640" y="112" text-anchor="middle" fill="#a7f3d0" font-size="10" font-weight="700">Spine-2</text>' +
          '<text x="560" y="210" text-anchor="middle" fill="#cbd5e1" font-size="11">两条上行 100% 并行分摊 · 断一自动切二</text>' +
          '<text x="560" y="229" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">➕ 缺机柜加 Leaf ｜ ➕ 缺带宽加 Spine</text>' +
          "</svg>"
        );
      }

      /* idx === 3: 端到端全流程大复盘 */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="HCIA 端到端报文接力四站复盘">' +
        '<rect x="14" y="12" width="732" height="254" rx="12" fill="#0b1222" stroke="#334155" />' +
        '<text x="380" y="36" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">🔁 HCIA 知识大闭环：员工插上网线打开网页的「四站接力」</text>' +
        /* 箭头连接 4 张卡片 */
        '<line x1="190" y1="128" x2="210" y2="128" stroke="#38bdf8" stroke-width="3.5" />' +
        '<line x1="370" y1="128" x2="390" y2="128" stroke="#10b981" stroke-width="3.5" />' +
        '<line x1="550" y1="128" x2="570" y2="128" stroke="#f59e0b" stroke-width="3.5" />' +
        /* 第 1 站 */
        '<rect x="34" y="70" width="156" height="118" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="112" y="96" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">第 1 站 · 领门牌</text>' +
        '<text x="112" y="124" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="800">DHCP</text>' +
        '<text x="112" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.5">DORA 四步自动领</text>' +
        '<text x="112" y="166" text-anchor="middle" fill="#93c5fd" font-size="10.5">IP + 掩码 + 网关</text>' +
        /* 第 2 站 */
        '<rect x="210" y="70" width="160" height="118" rx="11" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="290" y="96" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">第 2 站 · 过楼层</text>' +
        '<text x="290" y="124" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">VLAN / 网关</text>' +
        '<text x="290" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.5">贴标签过 Trunk 干道</text>' +
        '<text x="290" y="166" text-anchor="middle" fill="#6ee7b7" font-size="10.5">抵达汇聚层 VLANIF</text>' +
        /* 第 3 站 */
        '<rect x="390" y="70" width="160" height="118" rx="11" fill="#1e293b" stroke="#8b5cf6" stroke-width="2.2" />' +
        '<text x="470" y="96" text-anchor="middle" fill="#c4b5fd" font-size="11.5" font-weight="700">第 3 站 · 找最快路</text>' +
        '<text x="470" y="124" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="800">OSPF</text>' +
        '<text x="470" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.5">汇聚 ↔ 核心自动算路</text>' +
        '<text x="470" y="166" text-anchor="middle" fill="#c4b5fd" font-size="10.5">精准送达园区总出口</text>' +
        /* 第 4 站 */
        '<rect x="570" y="70" width="156" height="118" rx="11" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
        '<text x="648" y="96" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">第 4 站 · 出大门</text>' +
        '<text x="648" y="124" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">ACL + NAT</text>' +
        '<text x="648" y="148" text-anchor="middle" fill="#cbd5e1" font-size="10.5">保安核验允许上网</text>' +
        '<text x="648" y="166" text-anchor="middle" fill="#fde68a" font-size="10.5">私网 IP 换公网出网!</text>' +
        /* 底部总结 */
        '<rect x="34" y="210" width="692" height="36" rx="8" fill="#1e293b" stroke="#475569" />' +
        '<text x="380" y="233" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🎯 恭喜！从零基础插网线到出口上公网，这就是完整的一张企业数通全景图！</text>' +
        "</svg>"
      );
    }

    function render() {
      var m = modes[current];
      var btnsHtml = modes
        .map(function (item, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-mode="' +
            idx +
            '">' +
            escapeHtml(item.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvg(current) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(m.badge) +
        "</span>" +
        m.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一个</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === modes.length - 1 ? " disabled" : "") +
        ">下一个 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (current > 0) {
            current -= 1;
            render();
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (current < modes.length - 1) {
            current += 1;
            render();
          }
        });
      }
      containerEl.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-mode"), 10);
          if (!isNaN(idx) && idx >= 0 && idx < modes.length) {
            current = idx;
            render();
          }
        });
      });
    }

    render();
  }

  /* ========================================================================
   * 实验 2：lab-campus-dc-design
   * 园区三层分工 + Spine-Leaf 全互联连线 + 端到端 ACL/NAT 出网测试
   * ======================================================================== */
  function mountLabCampusDcDesign(containerEl, onAllMissionsDone) {
    var state = {
      gwLayer: "core-wrong", // "access-wrong" | "agg-ok" | "core-wrong"
      dcWiring: "stp-tree", // "stp-tree" | "leaf-daisy" | "spine-leaf"
      egressPolicy: "no-nat", // "no-nat" | "acl-deny" | "acl-nat-ok"
      tested: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>架构设计任务：</strong>请帮公司同时搭好「写字楼园区三层」和「云数据中心 Spine-Leaf」，然后配通出口 ACL+NAT 并点击 <strong>「🚀 运行端到端全链路测试」</strong>！",
      cliOpen: true,
      allNotified: false,
      missions: [
        { text: "【园区三层】把「部门 VLANIF 网关与 ACL 策略」放到正确的层级（汇聚层 Aggregation）", done: false },
        { text: "【数据中心】选择「Spine-Leaf 全互联（ECMP 无阻塞）」消除东西向流量拥堵", done: false },
        { text: "【端到端出网】配好「ACL 放行 + NAT Easy IP」并点击运行测试，全链路绿灯通关", done: false }
      ]
    };

    function checkAllDone() {
      var allDone = state.missions.every(function (m) { return m.done; });
      if (allDone && !state.allNotified) {
        state.allNotified = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var gwOk = state.gwLayer === "agg-ok";
      var dcOk = state.dcWiring === "spine-leaf";
      var egressOk = state.egressPolicy === "acl-nat-ok";
      var flowOk = gwOk && dcOk && egressOk && state.tested;

      var dcLines = "";
      if (state.dcWiring === "spine-leaf") {
        dcLines =
          '<line x1="480" y1="100" x2="430" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="480" y1="100" x2="560" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="480" y1="100" x2="678" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="636" y1="100" x2="430" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="636" y1="100" x2="560" y2="162" stroke="#10b981" stroke-width="3" />' +
          '<line x1="636" y1="100" x2="678" y2="162" stroke="#10b981" stroke-width="3" />';
      } else if (state.dcWiring === "leaf-daisy") {
        dcLines =
          '<line x1="480" y1="100" x2="430" y2="162" stroke="#f59e0b" stroke-width="3" />' +
          '<line x1="430" y1="184" x2="560" y2="184" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="5 4" />' +
          '<line x1="560" y1="184" x2="678" y2="184" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="5 4" />';
      } else {
        dcLines =
          '<line x1="480" y1="100" x2="430" y2="162" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="480" y1="100" x2="560" y2="162" stroke="#38bdf8" stroke-width="3" />' +
          '<line x1="636" y1="100" x2="560" y2="162" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 5" />' +
          '<line x1="636" y1="100" x2="678" y2="162" stroke="#38bdf8" stroke-width="3" />';
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="园区三层与数据中心 Spine-Leaf 联合设计实验">' +
        /* 左侧园区框 */
        '<rect x="14" y="14" width="346" height="236" rx="12" fill="#0b1222" stroke="' + (gwOk && egressOk ? "#10b981" : "#1e3a8a") + '" stroke-dasharray="5 4" />' +
        '<text x="28" y="34" fill="#93c5fd" font-size="11.5" font-weight="700">🏢 企业园区网三层 + 出口 (南北向)</text>' +
        /* 出口层 */
        '<rect x="44" y="48" width="286" height="36" rx="8" fill="#1e293b" stroke="' + (egressOk ? "#10b981" : "#f59e0b") + '" stroke-width="2" />' +
        '<text x="187" y="70" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🌐 出口/核心: ' +
        escapeHtml(
          state.egressPolicy === "no-nat"
            ? "漏配 NAT (私网出不去!)"
            : state.egressPolicy === "acl-deny"
            ? "ACL deny any (全拦死!)"
            : "ACL 放行 + NAT Easy IP ✅"
        ) +
        "</text>" +
        '<line x1="187" y1="84" x2="187" y2="108" stroke="' + (egressOk ? "#10b981" : "#64748b") + '" stroke-width="3" />' +
        /* 汇聚层 */
        '<rect x="64" y="108" width="246" height="44" rx="9" fill="#1e293b" stroke="' + (gwOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="187" y="128" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🛡️ 汇聚层 (Aggregation)</text>' +
        '<text x="187" y="144" text-anchor="middle" fill="' + (gwOk ? "#6ee7b7" : "#fcd34d") + '" font-size="10">' +
        (gwOk ? "VLANIF 网关 + ACL 已归位 ✅" : "当前把网关错放到了别的层 ⚠️") +
        "</text>" +
        '<line x1="187" y1="152" x2="187" y2="176" stroke="#38bdf8" stroke-width="3" />' +
        /* 接入层 */
        '<rect x="84" y="176" width="206" height="36" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="187" y="198" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 接入层: 员工 PC / PoE AP</text>' +
        /* 底部流程状态条 */
        '<text x="187" y="234" text-anchor="middle" fill="' + (flowOk ? "#6ee7b7" : "#cbd5e1") + '" font-size="10.2" font-weight="700">' +
        (flowOk ? "🎉 DHCP → VLAN/网关 → OSPF → ACL+NAT 全通!" : "等待点击下方运行端到端全链路测试") +
        "</text>" +

        /* 右侧数据中心框 */
        '<rect x="376" y="14" width="370" height="236" rx="12" fill="#0b1222" stroke="' + (dcOk ? "#10b981" : "#334155") + '" stroke-dasharray="5 4" />' +
        '<text x="392" y="34" fill="#6ee7b7" font-size="11.5" font-weight="700">☁️ 云数据中心 (东西向流量 · V2.0 新增)</text>' +
        dcLines +
        /* Spine 1/2 */
        '<rect x="424" y="60" width="112" height="40" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
        '<text x="480" y="84" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🦴 Spine-1</text>' +
        '<rect x="580" y="60" width="112" height="40" rx="9" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
        '<text x="636" y="84" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🦴 Spine-2</text>' +
        /* Leaf 1/2/3 */
        '<rect x="388" y="162" width="84" height="42" rx="8" fill="#1e293b" stroke="' + (dcOk ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="430" y="187" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">Leaf-1</text>' +
        '<rect x="518" y="162" width="84" height="42" rx="8" fill="#1e293b" stroke="' + (dcOk ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="560" y="187" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">Leaf-2</text>' +
        '<rect x="636" y="162" width="84" height="42" rx="8" fill="#1e293b" stroke="' + (dcOk ? "#10b981" : "#38bdf8") + '" stroke-width="2" />' +
        '<text x="678" y="187" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">Leaf-3</text>' +
        /* DC 状态文字 */
        '<text x="560" y="234" text-anchor="middle" fill="' + (dcOk ? "#6ee7b7" : "#fcd34d") + '" font-size="10.2" font-weight="700">' +
        escapeHtml(
          dcOk
            ? "✅ 全互联 ECMP 无阻塞：任意两台服务器固定只跳 1 台 Spine！"
            : state.dcWiring === "leaf-daisy"
            ? "❌ 警告：Leaf 之间串接成糖葫芦，延迟高且易环路！"
            : "⚠️ 传统树形：STP 阻塞备线，东西向流量易拥堵"
        ) +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var natLines =
        state.egressPolicy === "acl-nat-ok"
          ? "[Core-GW] acl number 2000\n[Core-GW-acl-basic-2000] rule 5 permit source 192.168.10.0 0.0.0.255\n[Core-GW] interface GE0/0/0\n[Core-GW-GE0/0/0] nat outbound 2000   # Easy IP 私网转公网"
          : state.egressPolicy === "acl-deny"
          ? "[Core-GW] acl number 2000\n[Core-GW-acl-basic-2000] rule 5 deny source any   # ❌ 误把所有人全拦死了！"
          : "# ❌ 出口未配置 nat outbound，私网 192.168.10.x 在公网上会被直接丢弃！";

      return (
        "# ① 园区网汇聚层：配置部门 VLANIF 默认网关 + OSPF 通告\n" +
        "[Agg-SW] interface Vlanif10\n" +
        "[Agg-SW-Vlanif10] ip address 192.168.10.1 255.255.255.0\n" +
        "[Agg-SW-Vlanif10] dhcp select interface\n" +
        "[Agg-SW] ospf 1\n" +
        "[Agg-SW-ospf-1] area 0\n" +
        "[Agg-SW-ospf-1-area-0.0.0.0] network 192.168.10.0 0.0.0.255\n\n" +
        "# ② 数据中心 Spine-Leaf (ECMP 等价多路径视图)\n" +
        (state.dcWiring === "spine-leaf"
          ? "<Leaf-1> display ip routing-table 10.200.3.0\nDestination/Mask   NextHop        Cost  Flag\n10.200.3.0/24      10.1.1.1       10    D  (经 Spine-1)\n10.200.3.0/24      10.1.2.1       10    D  (经 Spine-2 — 并行负载!)"
          : "# 当前尚未采用 Spine-Leaf 全互联，无法享受三层 ECMP 全部链路并跑。") +
        "\n\n# ③ 出口 ACL 与 NAT 策略\n" +
        natLines
      );
    }

    function render() {
      var d = containerEl.querySelector(".cli-details");
      if (d) state.cliOpen = d.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' +
        buildSvg() +
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        "      <h4>① 园区三层：部门网关放在哪一层？</h4>" +
        '      <select data-ctrl="gw-layer" aria-label="选择部门网关所在层级">' +
        '        <option value="core-wrong"' + (state.gwLayer === "core-wrong" ? " selected" : "") + ">全塞在核心层（易拖慢高速骨干）</option>" +
        '        <option value="access-wrong"' + (state.gwLayer === "access-wrong" ? " selected" : "") + ">全塞在接入层（小交换机压力大）</option>" +
        '        <option value="agg-ok"' + (state.gwLayer === "agg-ok" ? " selected" : "") + ">汇聚层 Aggregation（标准黄金分工）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 数据中心：怎么连 Spine 与 Leaf？</h4>" +
        '      <select data-ctrl="dc-wiring" aria-label="选择数据中心拓扑连线方式">' +
        '        <option value="stp-tree"' + (state.dcWiring === "stp-tree" ? " selected" : "") + ">传统树形（STP 阻塞 50% 备线）</option>" +
        '        <option value="leaf-daisy"' + (state.dcWiring === "leaf-daisy" ? " selected" : "") + ">把 Leaf 之间手拉手串联</option>" +
        '        <option value="spine-leaf"' + (state.dcWiring === "spine-leaf" ? " selected" : "") + ">Spine-Leaf 全互联 (ECMP 无阻塞)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 出口策略 + 全链路端到端验证</h4>" +
        '      <select data-ctrl="egress-policy" aria-label="选择出口 ACL 和 NAT 策略">' +
        '        <option value="no-nat"' + (state.egressPolicy === "no-nat" ? " selected" : "") + ">仅配私网直出（漏配 NAT）</option>" +
        '        <option value="acl-deny"' + (state.egressPolicy === "acl-deny" ? " selected" : "") + ">ACL 误配 deny any（全拦死）</option>" +
        '        <option value="acl-nat-ok"' + (state.egressPolicy === "acl-nat-ok" ? " selected" : "") + ">ACL 放行 + NAT Easy IP</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" data-act="run-e2e">🚀 运行端到端全链路测试</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 展开园区 VLANIF / OSPF / ACL+NAT 与 Spine-Leaf ECMP 命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      var gwSel = containerEl.querySelector('[data-ctrl="gw-layer"]');
      if (gwSel) {
        gwSel.addEventListener("change", function () {
          state.gwLayer = gwSel.value;
          state.tested = false;
          if (state.gwLayer === "agg-ok") {
            state.missions[0].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>园区三层分工正确！</strong>把部门 <code>VLANIF</code> 网关与 <code>ACL</code> 策略放在<strong>汇聚层</strong>，既保护了核心层专心极速转发，又方便按楼层统一管控策略。";
          } else if (state.gwLayer === "core-wrong") {
            state.missions[0].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 核心层是整栋楼的高速快速路，把琐碎网关和 ACL 策略全堆上去会拖慢主干转发速度！试试选<strong>汇聚层</strong>。";
          } else {
            state.missions[0].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 接入层数量多、性能轻，主要干接电脑和 PoE AP 的活；把网关与 ACL 放<strong>汇聚层</strong>更易集中运维！";
          }
          checkAllDone();
          render();
        });
      }

      var dcSel = containerEl.querySelector('[data-ctrl="dc-wiring"]');
      if (dcSel) {
        dcSel.addEventListener("change", function () {
          state.dcWiring = dcSel.value;
          state.tested = false;
          if (state.dcWiring === "spine-leaf") {
            state.missions[1].done = true;
            state.feedbackTone = "ok";
            state.feedbackHtml =
              "✅ <strong>Spine-Leaf 脊叶全互联搭建完成！</strong>每台 Leaf 同时上联所有 Spine，配合三层 ECMP 等价多路径，所有光纤 100% 并行干活，跨机柜互访固定只跳 1 台 Spine！";
          } else if (state.dcWiring === "leaf-daisy") {
            state.missions[1].done = false;
            state.feedbackTone = "err";
            state.feedbackHtml = "❌ <strong>违反 Spine-Leaf 铁律！</strong>把 Leaf 之间手拉手串联会拉长跳数延迟，还极易产生二层环路。每台 Leaf 必须直接全互联所有 Spine！";
          } else {
            state.missions[1].done = false;
            state.feedbackTone = "warn";
            state.feedbackHtml = "⚠️ 传统树形靠 STP 防环会锁掉一半备用光纤，服务器东西向流量一暴增就会卡顿。切换到 <strong>Spine-Leaf 全互联</strong>试试！";
          }
          checkAllDone();
          render();
        });
      }

      var egressSel = containerEl.querySelector('[data-ctrl="egress-policy"]');
      if (egressSel) {
        egressSel.addEventListener("change", function () {
          state.egressPolicy = egressSel.value;
          state.tested = false;
          state.feedbackTone = "";
          state.feedbackHtml = "🔧 已调整出口策略，点击「🚀 运行端到端全链路测试」检验员工网页请求能不能顺利出公网！";
          render();
        });
      }

      var runBtn = containerEl.querySelector('[data-act="run-e2e"]');
      if (runBtn) {
        runBtn.addEventListener("click", function () {
          state.tested = true;
          if (state.egressPolicy === "no-nat") {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>卡在第 4 站（出口 NAT）：</strong>数据包已经靠 DHCP 领号、过 VLAN 到网关、经 OSPF 走到总出口了，但因为<strong>漏配 NAT</strong>，私网 IP <code>192.168.10.25</code> 一出公网就被运营商丢弃！改成「ACL 放行 + NAT Easy IP」。";
          } else if (state.egressPolicy === "acl-deny") {
            state.feedbackTone = "err";
            state.feedbackHtml =
              "❌ <strong>卡在第 4 站（出口 ACL）：</strong>保安手滑写了 <code>rule 5 deny source any</code>，把全公司正常员工也一刀切拦死了！改成「ACL 放行 + NAT Easy IP」。";
          } else {
            state.missions[2].done = true;
            if (state.missions[0].done && state.missions[1].done) {
              state.feedbackTone = "ok";
              state.feedbackHtml =
                "🎉 <strong>大满贯通关！</strong>写字楼园区三层分工清晰、云数据中心 Spine-Leaf 无阻塞全互联，员工请求顺利走完 <strong>DHCP → VLAN/网关 → OSPF → ACL 放行 + NAT Easy IP</strong> 四站冲上互联网！";
            } else {
              state.feedbackTone = "ok";
              state.feedbackHtml =
                "✅ <strong>第 4 站出网测试通过！</strong>再顺手检查上面还没打勾的园区三层或数据中心 Spine-Leaf 选项，就能完成全部 3 项架构任务！";
            }
          }
          checkAllDone();
          render();
        });
      }
    }

    render();
  }

  regViz("viz-netconf-paramiko", mountVizNetconfParamiko);
  regLab("lab-ops-troubleshoot", mountLabOpsTroubleshoot);
  regViz("viz-campus-spine-leaf", mountVizCampusSpineLeaf);
  regLab("lab-campus-dc-design", mountLabCampusDcDesign);
})();
