/* ==========================================================================
 * 数通小白成长营 · HCIA Batch B 动态图解与手把手互动实验
 * 覆盖：ACL/NAT/AAA、SSH/STelnet 安全运维与文件管理、WLAN AC+瘦AP+CAPWAP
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

  function bindAll(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelectorAll) return;
    var nodes = containerEl.querySelectorAll(selector);
    if (!nodes) return;
    for (var i = 0; i < nodes.length; i += 1) {
      if (nodes[i] && typeof nodes[i].addEventListener === "function") {
        (function (el) {
          el.addEventListener(eventName, function () {
            handler(el);
          });
        })(nodes[i]);
      }
    }
  }

  function bindOne(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelector) return;
    var el = containerEl.querySelector(selector);
    if (el && typeof el.addEventListener === "function") {
      el.addEventListener(eventName, function () {
        handler(el);
      });
    }
  }

  function bindStepVisualizer(containerEl, steps, buildSvgFn) {
    var current = 0;

    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' +
            (idx === current ? " active" : "") +
            '" data-step="' +
            idx +
            '">' +
            escapeHtml(s.shortLabel) +
            "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' +
        buildSvgFn(current, step) +
        "  </div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' +
        escapeHtml(step.badge) +
        "</span>" +
        step.explain +
        "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' +
        (current === 0 ? " disabled" : "") +
        ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' +
        (current === steps.length - 1 ? " disabled" : "") +
        ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' +
        btnsHtml +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      bindOne(containerEl, '[data-act="prev"]', "click", function () {
        if (current > 0) {
          current -= 1;
          render();
        }
      });
      bindOne(containerEl, '[data-act="next"]', "click", function () {
        if (current < steps.length - 1) {
          current += 1;
          render();
        }
      });
      bindAll(containerEl, "[data-step]", "click", function (btn) {
        var idx = parseInt(btn.getAttribute("data-step"), 10);
        if (!isNaN(idx) && idx >= 0 && idx < steps.length) {
          current = idx;
          render();
        }
      });
    }

    render();
  }

  /* ========================================================================
   * 动态图解 1：viz-acl-nat-flow（ACL 过滤 + Easy IP + NAT Server 五步）
   * ======================================================================== */
  regViz("viz-acl-nat-flow", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. ACL 拦访客",
        title: "🛑 访客访问财务 445 端口 → 被高级 ACL 3000 当场拦截",
        explain:
          "<strong>高级 ACL 3000 精准门卫：</strong>访客手机（<code>192.168.20.8</code>）想偷连财务服务器（<code>10.0.10.10:445</code>）。路由器从编号小的规则开始比对，第 5 条 <code>rule 5 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.10.10 0 destination-port eq 445</code> <strong>直接命中！数据包被当场丢弃</strong>，后面的放行规则压根不会执行。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. 员工放行",
        title: "✅ 员工电脑访问外网网页 → 命中 rule 10 放行进入出口",
        explain:
          "<strong>兜底规则放行正常上网：</strong>员工电脑（<code>192.168.10.20:51234</code>）访问互联网（<code>203.0.113.88:443</code>）。第 5 条不匹配（不是访客去财务），继续往下比对命中 <code>rule 10 permit ip</code>，顺利来到出口路由器的外网口准备做 NAT 转换！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. Easy IP 换脸",
        title: "🎭 出门换总机号：私网 IP:端口 → 公网 IP:新端口",
        explain:
          "<strong>Easy IP 地址与端口同时改写：</strong>私网 IP <code>192.168.10.20</code> 在公网上没人认！出口路由器把它改成外网接口公网 IP <code>122.10.1.2:40001</code>，同时在内存的<strong>《NAT 会话表》</strong>里记一笔：“<code>40001</code> 号端口代表员工 <code>192.168.10.20:51234</code>”，这样几百名员工共用 1 个公网 IP 也不串线！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 回包查表还原",
        title: "↩️ 互联网回包抵达出口 → 查 NAT 会话表精准送回员工",
        explain:
          "<strong>总机按登记表转回分机：</strong>远端网站把网页内容发回 <code>122.10.1.2:40001</code>。出口路由器翻开会话表一看：“<code>40001</code> 是员工 <code>192.168.10.20:51234</code> 的！”立刻把目的地址还原成私网 IP 并安全递回员工浏览器，员工毫无察觉。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. NAT Server 接客",
        title: "🌐 外部客户访问公司官网 → NAT Server 固定映射进内网",
        explain:
          "<strong>反向端口映射只开一扇窗口：</strong>外部客户（<code>203.0.113.55</code>）主动敲门访问公网 <code>122.10.1.2:80</code>。虽然会话表里没有记录，但出口路由器上配了 <code>NAT Server</code>，直接把 <code>80</code> 端口的访客精准引导进内网 Web 服务器（<code>10.0.10.20:80</code>），旁边财务服务器依然稳稳藏在幕后！"
      }
    ];

    function buildSvg(idx, step) {
      var isDeny = idx === 0;
      var isAllow = idx === 1;
      var isEasyOut = idx === 2;
      var isEasyBack = idx === 3;
      var isServer = idx === 4;

      var guestLine = isDeny ? "#f43f5e" : "#334155";
      var empLine = isAllow || isEasyOut || isEasyBack ? "#10b981" : "#334155";
      var wanLine = isEasyOut ? "#f59e0b" : isEasyBack ? "#38bdf8" : isServer ? "#10b981" : "#475569";
      var srvLine = isServer ? "#10b981" : isDeny ? "#f43f5e" : "#334155";

      var natRow1 = isEasyOut || isEasyBack ? "#1e3a8a" : "#0f172a";
      var natRow2 = isServer ? "#064e3b" : "#0f172a";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 286" role="img" aria-label="ACL过滤与NAT地址转换五步流程图">' +
        /* 顶部状态条 */
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isDeny ? "#f43f5e" : isEasyOut ? "#f59e0b" : "#38bdf8") +
        '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        escapeHtml(step.title) +
        "</text>" +

        /* 内外网分区 */
        '<rect x="14" y="46" width="234" height="148" rx="10" fill="#0b1222" stroke="#1e3a8a" stroke-dasharray="5 4" />' +
        '<text x="26" y="63" fill="#93c5fd" font-size="11" font-weight="700">🏢 企业私网区 (192.168/10 网段)</text>' +
        '<rect x="526" y="46" width="220" height="148" rx="10" fill="#0b1222" stroke="#065f46" stroke-dasharray="5 4" />' +
        '<text x="538" y="63" fill="#6ee7b7" font-size="11" font-weight="700">🌍 互联网公网区</text>' +

        /* 连线 */
        '<line x1="168" y1="95" x2="292" y2="112" stroke="' + guestLine + '" stroke-width="' + (isDeny ? 4 : 2.2) + '" />' +
        '<line x1="168" y1="158" x2="292" y2="132" stroke="' + empLine + '" stroke-width="' + (isAllow || isEasyOut || isEasyBack ? 4 : 2.2) + '" />' +
        '<line x1="484" y1="120" x2="548" y2="120" stroke="' + wanLine + '" stroke-width="' + (isEasyOut || isEasyBack || isServer ? 4 : 2.2) + '" />' +
        '<line x1="388" y1="168" x2="388" y2="196" stroke="' + srvLine + '" stroke-width="2.5" stroke-dasharray="4 3" />' +

        /* 访客节点 */
        '<rect x="26" y="74" width="142" height="46" rx="8" fill="#1e293b" stroke="' + (isDeny ? "#f43f5e" : "#475569") + '" stroke-width="' + (isDeny ? 2.5 : 1.4) + '" />' +
        '<text x="97" y="93" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">📱 访客 Wi-Fi</text>' +
        '<text x="97" y="110" text-anchor="middle" fill="#fca5a5" font-size="10.5">192.168.20.8</text>' +

        /* 员工节点 */
        '<rect x="26" y="136" width="142" height="46" rx="8" fill="#1e293b" stroke="' + (isAllow || isEasyOut || isEasyBack ? "#10b981" : "#475569") + '" stroke-width="' + (isAllow || isEasyOut || isEasyBack ? 2.5 : 1.4) + '" />' +
        '<text x="97" y="155" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">💻 员工电脑</text>' +
        '<text x="97" y="172" text-anchor="middle" fill="#6ee7b7" font-size="10.5">192.168.10.20:51234</text>' +

        /* 中央出口路由器 */
        '<rect x="292" y="68" width="192" height="100" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
        '<text x="388" y="89" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🧱 出口路由器 (ACL+NAT)</text>' +
        '<text x="388" y="108" text-anchor="middle" fill="#cbd5e1" font-size="10.5">左口(内网): 私网网关</text>' +
        '<text x="388" y="124" text-anchor="middle" fill="#fcd34d" font-size="10.5" font-weight="700">右口(公网): 122.10.1.2</text>' +
        '<rect x="308" y="134" width="160" height="24" rx="6" fill="' +
        (isDeny ? "#881337" : isEasyOut ? "#78350f" : isServer ? "#065f46" : "#0f172a") +
        '" />' +
        '<text x="388" y="150" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' +
        (isDeny
          ? "⛔ ACL 3000 rule 5 丢弃!"
          : isAllow
          ? "✅ ACL rule 10 放行"
          : isEasyOut
          ? "🔄 Easy IP 改写为 :40001"
          : isEasyBack
          ? "↩️ 查表还原为 .10.20"
          : "🚪 NAT Server 转 :80") +
        "</text>" +

        /* 拦截小红叉 */
        (isDeny
          ? '<circle cx="232" cy="103" r="14" fill="#e11d48" /><text x="232" y="108" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800">✕</text>'
          : "") +

        /* 公网目标 */
        '<rect x="548" y="82" width="184" height="76" rx="10" fill="#1e293b" stroke="' + (isEasyOut || isEasyBack || isServer ? "#38bdf8" : "#475569") + '" stroke-width="2" />' +
        '<text x="640" y="106" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">' +
        (isServer ? "👤 外部网页客户" : "🌐 互联网网站") +
        "</text>" +
        '<text x="640" y="126" text-anchor="middle" fill="#93c5fd" font-size="10.5">' +
        (isServer ? "源: 203.0.113.55 → 122.10.1.2:80" : "203.0.113.88:443") +
        "</text>" +
        '<text x="640" y="144" text-anchor="middle" fill="#fcd34d" font-size="10">' +
        (isEasyOut ? "只看到总机 122.10.1.2:40001" : isEasyBack ? "回包发给 122.10.1.2:40001" : isServer ? "外部客户访问官网" : "等待请求") +
        "</text>" +

        /* 下方 NAT 会话表与内网服务器 */
        '<rect x="14" y="202" width="448" height="74" rx="10" fill="#111827" stroke="#334155" stroke-width="1.5" />' +
        '<text x="26" y="220" fill="#f8fafc" font-size="11.5" font-weight="700">📒 出口路由器内存 · NAT 转换表（实时对照）</text>' +
        '<rect x="24" y="228" width="428" height="19" rx="4" fill="' + natRow1 + '" />' +
        '<text x="32" y="241" fill="#e2e8f0" font-size="10.5">[Easy IP 动态] 192.168.10.20:51234  ⇄  122.10.1.2:40001 (上网回包靠端口找回)</text>' +
        '<rect x="24" y="251" width="428" height="19" rx="4" fill="' + natRow2 + '" />' +
        '<text x="32" y="264" fill="#a7f3d0" font-size="10.5">[NAT Server 静态] 10.0.10.20:80      ⇄  122.10.1.2:80 (对外公开官网窗口)</text>' +

        /* 内网财务 & Web 服务器 */
        '<rect x="476" y="202" width="270" height="74" rx="10" fill="#1e293b" stroke="' + srvLine + '" stroke-width="2" />' +
        '<text x="611" y="222" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🗄️ 内网核心服务器区</text>' +
        '<text x="546" y="245" text-anchor="middle" fill="' + (isDeny ? "#fda4af" : "#cbd5e1") + '" font-size="10.5">🔒 财务 10.0.10.10:445</text>' +
        '<text x="546" y="262" text-anchor="middle" fill="#fca5a5" font-size="9.5">' + (isDeny ? "受 ACL 保护，访客被挡" : "不对外公开") + "</text>" +
        '<text x="676" y="245" text-anchor="middle" fill="' + (isServer ? "#6ee7b7" : "#cbd5e1") + '" font-size="10.5">🌐 官网 10.0.10.20:80</text>' +
        '<text x="676" y="262" text-anchor="middle" fill="#6ee7b7" font-size="9.5">' + (isServer ? "✨ 正在接待外部客户!" : "经 NAT Server 映射") + "</text>" +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 动态图解 2：viz-ssh-vs-telnet（Telnet 明文 vs SSH/STelnet & SFTP 加密）
   * ======================================================================== */
  regViz("viz-ssh-vs-telnet", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. Telnet 裸奔",
        title: "🚨 老旧 Telnet (TCP 23)：管理员密码明文飞过网线，被黑客一眼看光！",
        explain:
          "<strong>千万别在生产网开 Telnet：</strong>虽然能远程登进交换机，但 <code>TCP 23</code> 端口传输的所有字符都是<strong>明文</strong>。黑客在同一局域网开个 Wireshark 抓包，就能清清楚楚拼出 <code>Admin@12345</code> 和你敲下的每一条命令！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. SSH 握手建密",
        title: "🤝 SSH / STelnet (TCP 22)：先交换 RSA/ECC 公钥，搭好防窃听加密隧道",
        explain:
          "<strong>先对身份、再筑暗道：</strong>使用 <code>STelnet</code> 连接交换机 <code>TCP 22</code> 端口时，设备先把自己的公钥指纹递给运维电脑核验身份，随后双方协商出一把只有两人知道的<strong>会话加密钥匙</strong>，把网线变成防窃听隧道！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. 命令全变乱码",
        title: "🔒 加密通信中：密码与配置全变天书密文，黑客抓包白忙活！",
        explain:
          "<strong>抓包也看不懂：</strong>此刻无论你输入管理员密码 <code>Admin@12345</code>，还是执行敏感的 <code>display current-configuration</code>，在网线上飞行的都是高强度密文 <code>7f 9a 2c e1 8b ...</code>。黑客蹲旁边抓一天包也只看到一堆乱码！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. SFTP 安全传包",
        title: "🚚 SFTP / SCP 安全搬文件：复用 22 端口隧道上传系统固件与导出备份",
        explain:
          "<strong>一根安全通道办两件事：</strong>打开 <code>sftp server enable</code> 后，运维电脑可以直接走同一条 <code>TCP 22</code> 加密隧道把新版系统镜像（<code>.cc</code>）安全传进交换机闪存，并把备份的 <code>vrpcfg.zip</code> 加密拉回本地电脑，彻底淘汰明文 TFTP/FTP！"
      }
    ];

    function buildSvg(idx, step) {
      var isTelnet = idx === 0;
      var isHandshake = idx === 1;
      var isEncrypted = idx === 2;
      var isSftp = idx === 3;

      var tunnelColor = isTelnet ? "#f43f5e" : isHandshake ? "#f59e0b" : "#10b981";
      var hackerColor = isTelnet ? "#f43f5e" : "#475569";
      var packetText = isTelnet
        ? "USER: admin | PASS: Admin@12345"
        : isHandshake
        ? "🔑 公钥指纹核验 + 会话密钥协商"
        : isEncrypted
        ? "🔒 7f 9a 2c e1 8b 44 d0 f2 19 6a"
        : "📦 SFTP put firmware.cc (已加密)";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 280" role="img" aria-label="Telnet明文抓包与SSH加密传输对比图">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' + tunnelColor + '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        /* 加密管道背景 */
        '<rect x="192" y="82" width="376" height="62" rx="31" fill="' +
        (isTelnet ? "#4c0519" : isHandshake ? "#451a03" : "#064e3b") +
        '" stroke="' + tunnelColor + '" stroke-width="2.6" ' +
        (isTelnet ? 'stroke-dasharray="7 5"' : "") + " />" +
        '<text x="380" y="106" text-anchor="middle" fill="#fde68a" font-size="11.5" font-weight="700">' +
        (isTelnet ? "⚠️ 明文通道 (TCP 23 · 无加密)" : isHandshake ? "🛡️ 正在建立 SSHv2 安全隧道 (TCP 22)" : isSftp ? "🚚 SFTP 加密文件隧道 (TCP 22)" : "🔐 SSH / STelnet 加密隧道 (TCP 22)") +
        "</text>" +
        '<text x="380" y="128" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11.5" font-weight="700">' +
        escapeHtml(packetText) +
        "</text>" +

        /* 运维电脑 */
        '<rect x="24" y="68" width="168" height="90" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
        '<text x="108" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👨‍💻 运维电脑</text>' +
        '<text x="108" y="118" text-anchor="middle" fill="#93c5fd" font-size="10.5">' + (isSftp ? "SFTP 客户端" : isTelnet ? "Telnet 客户端" : "STelnet / SSH 客户端") + "</text>" +
        '<text x="108" y="138" text-anchor="middle" fill="#cbd5e1" font-size="10">' + (isSftp ? "上传固件 / 导出配置" : "输入 admin 登录设备") + "</text>" +

        /* 交换机 */
        '<rect x="568" y="68" width="168" height="90" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
        '<text x="652" y="96" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 核心交换机</text>' +
        '<text x="652" y="118" text-anchor="middle" fill="#6ee7b7" font-size="10.5">YunShan OS / VRP</text>' +
        '<text x="652" y="138" text-anchor="middle" fill="#fcd34d" font-size="10">' + (isSftp ? "Flash 闪存接收备份" : isTelnet ? "VTY 开着 Telnet (危险)" : "protocol inbound ssh") + "</text>" +

        /* 抓包监听线 */
        '<line x1="380" y1="144" x2="380" y2="176" stroke="' + hackerColor + '" stroke-width="2.5" stroke-dasharray="5 3" />' +

        /* 黑客抓包视角框 */
        '<rect x="130" y="176" width="500" height="90" rx="12" fill="#111827" stroke="' + hackerColor + '" stroke-width="2" />' +
        '<text x="380" y="199" text-anchor="middle" fill="' + (isTelnet ? "#fda4af" : "#94a3b8") + '" font-size="12" font-weight="700">🕵️ 旁路黑客 Wireshark 抓包屏幕：</text>' +
        '<rect x="154" y="210" width="452" height="44" rx="8" fill="#0f172a" stroke="#334155" />' +
        '<text x="380" y="229" text-anchor="middle" fill="' + (isTelnet ? "#fb7185" : "#6ee7b7") + '" font-family="monospace" font-size="11.5" font-weight="700">' +
        (isTelnet
          ? "捕获明文: user=admin  pass=Admin@12345  cmd=save  😱 密码秒泄!"
          : isHandshake
          ? "仅看到公钥指纹交换（无法冒充交换机，无法偷拿私钥）"
          : isSftp
          ? "加密二进制流: a8 3d f1 99 c0 44 ... 😕 偷不到配置也看不到补丁!"
          : "加密乱码: 7f 9a 2c e1 8b 44 d0 f2 ... ✅ 完全无法破解还原!") +
        "</text>" +
        '<text x="380" y="246" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' +
        (isTelnet ? "危险等级：极高！HCIA V2.0 已建议全面弃用 Telnet！" : "安全等级：高！符合现代企业安全远程运维标准") +
        "</text>" +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 动态图解 3：viz-wlan-capwap（AC + 瘦 AP 自动上线与直接/隧道转发对比）
   * ======================================================================== */
  regViz("viz-wlan-capwap", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. PoE 通电领 IP",
        title: "⚡ 第 1 步：新瘦 AP 插上网线 PoE 供电，并从 DHCP 领管理 IP + Option 43",
        explain:
          "<strong>免敲命令行上电：</strong>装维师傅把吸顶瘦 AP 插上 <strong>PoE 交换机</strong>，一根网线同时供电和传数据！AP 开机后先找 DHCP 服务器领到管理 IP，同时通过 <code>Option 43</code> 字段顺便知道了<strong>无线控制器 AC 在 <code>10.0.100.1</code></strong>。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. Discovery 找 AC",
        title: "📡 第 2 步：AP 发 CAPWAP Discovery 报文呼唤总部 AC",
        explain:
          "<strong>跨网段也能找到总部：</strong>AP 拿着 Option 43 给的地址发 <code>Discovery Request</code> 报到信，机房里的 AC 收到后回 <code>Discovery Response</code>：“收到！我就是你的无线大脑，来和我建隧道吧！”"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 建隧道并推送配置",
        title: "🚇 第 3 步：建立 CAPWAP 控制隧道 (UDP 5246)，AC 统一推送 Wi-Fi 配置",
        explain:
          "<strong>总部集中发令：</strong>AP 与 AC 之间拉起专用 <strong>CAPWAP 控制隧道</strong>，AC 核对 AP 合法身份后，一秒把整栋楼统一的 <code>SSID</code>、密码、以及错开好的 <code>1/6/11</code> 信道参数打包推下去，AP 指示灯变绿进入 <code>normal</code> 在线状态！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. 直接转发 (推荐高吞吐)",
        title: "🚀 业务数据 · 直接转发（本地转发）：刷视频直接在楼层交换机就近卸货！",
        explain:
          "<strong>不堵总部 AC：</strong>员工手机连上办公 Wi-Fi 刷高清视频时，流量从瘦 AP 下来后<strong>直接经楼层交换机发往业务网关和外网</strong>，压根不用打包绕道机房 AC！延迟最低、AC 负担最轻，最适合高密度办公区与宿舍楼。"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 隧道转发 (严格安检)",
        title: "🛡️ 业务数据 · 隧道转发（集中转发）：全打包进 CAPWAP 数据隧道回 AC 安检！",
        explain:
          "<strong>总部统一安检：</strong>在访客 Wi-Fi 或高安全金融分支，管理员常选隧道转发——员工数据包会被塞进 <strong>CAPWAP 数据隧道（UDP 5247）</strong> 先全部送回 AC 集中做安全策略过滤后再放行，安全管控最严但 AC 压力更大。"
      }
    ];

    function buildSvg(idx, step) {
      var isBoot = idx === 0;
      var isDisc = idx === 1;
      var isCtrl = idx === 2;
      var isDirect = idx === 3;
      var isTunnel = idx === 4;

      var ctrlColor = isCtrl || isDisc ? "#f59e0b" : "#475569";
      var directColor = isDirect ? "#10b981" : "#334155";
      var tunnelColor = isTunnel ? "#38bdf8" : "#334155";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 286" role="img" aria-label="AC加瘦AP上线与CAPWAP隧道转发模式图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isDirect ? "#10b981" : isTunnel ? "#38bdf8" : "#f59e0b") +
        '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        /* 控制隧道虚线弧线（AP -> PoE -> AC） */
        '<path d="M 244 104 Q 400 44 576 104" fill="none" stroke="' + ctrlColor + '" stroke-width="' + (isCtrl || isDisc ? 3.5 : 2) + '" stroke-dasharray="7 5" />' +
        '<rect x="318" y="48" width="196" height="22" rx="11" fill="' + (isCtrl ? "#78350f" : "#0f172a") + '" stroke="' + ctrlColor + '" />' +
        '<text x="416" y="63" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">' +
        (isDisc ? "📡 Discovery 找 AC" : "🚇 CAPWAP 控制隧道 (UDP 5246)") +
        "</text>" +

        /* 数据转发 · 隧道转发路线 */
        '<path d="M 244 148 Q 406 206 576 148" fill="none" stroke="' + tunnelColor + '" stroke-width="' + (isTunnel ? 4 : 1.5) + '" />' +
        (isTunnel
          ? '<rect x="316" y="168" width="200" height="22" rx="11" fill="#0c4a6e" stroke="#38bdf8" /><text x="416" y="183" text-anchor="middle" fill="#e0f2fe" font-size="10.5" font-weight="700">🔒 CAPWAP 数据隧道 (UDP 5247)</text>'
          : "") +

        /* 手机 -> AP */
        '<line x1="126" y1="126" x2="176" y2="126" stroke="' + (isDirect || isTunnel ? "#10b981" : "#64748b") + '" stroke-width="3" stroke-dasharray="4 3" />' +

        /* AP -> PoE交换机 */
        '<line x1="296" y1="126" x2="346" y2="126" stroke="' + (isBoot || isDirect ? "#10b981" : "#64748b") + '" stroke-width="3.5" />' +

        /* PoE 交换机 -> 外网直接转发 */
        '<line x1="418" y1="164" x2="418" y2="210" stroke="' + directColor + '" stroke-width="' + (isDirect ? 4 : 2) + '" />' +

        /* PoE -> AC 主干 */
        '<line x1="490" y1="126" x2="564" y2="126" stroke="' + (isTunnel ? "#38bdf8" : "#475569") + '" stroke-width="2.5" />' +

        /* 节点：手机 */
        '<rect x="20" y="92" width="106" height="68" rx="10" fill="#1e293b" stroke="' + (isDirect || isTunnel ? "#10b981" : "#475569") + '" stroke-width="2" />' +
        '<text x="73" y="119" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📱 员工手机</text>' +
        '<text x="73" y="140" text-anchor="middle" fill="#6ee7b7" font-size="10">连公司 Wi-Fi</text>' +

        /* 节点：瘦 AP */
        '<rect x="176" y="88" width="120" height="76" rx="10" fill="#1e293b" stroke="' + (isBoot || isCtrl ? "#f59e0b" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="236" y="112" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📶 吸顶瘦 AP</text>' +
        '<text x="236" y="131" text-anchor="middle" fill="#93c5fd" font-size="10">管理 IP: DHCP 获取</text>' +
        '<text x="236" y="149" text-anchor="middle" fill="' + (idx >= 2 ? "#6ee7b7" : "#fcd34d") + '" font-size="10" font-weight="700">' +
        (isBoot ? "⚡ PoE 通电启动中" : isDisc ? "🔍 寻找 AC 中" : "✅ normal 在线") +
        "</text>" +

        /* 节点：PoE 交换机 */
        '<rect x="346" y="88" width="144" height="76" rx="10" fill="#1e293b" stroke="' + (isDirect ? "#10b981" : "#64748b") + '" stroke-width="2.2" />' +
        '<text x="418" y="112" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🔀 PoE 交换机</text>' +
        '<text x="418" y="131" text-anchor="middle" fill="#fcd34d" font-size="10">供电 + 传数据二合一</text>' +
        '<text x="418" y="149" text-anchor="middle" fill="' + (isDirect ? "#6ee7b7" : "#cbd5e1") + '" font-size="10" font-weight="700">' +
        (isDirect ? "🚀 直接卸货走外网!" : "Option 43 透传") +
        "</text>" +

        /* 节点：AC 控制器 */
        '<rect x="564" y="82" width="174" height="88" rx="10" fill="#1e293b" stroke="' + (isCtrl || isTunnel ? "#f59e0b" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="651" y="106" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🧠 无线控制器 AC</text>' +
        '<text x="651" y="126" text-anchor="middle" fill="#93c5fd" font-size="10.5">10.0.100.1</text>' +
        '<text x="651" y="146" text-anchor="middle" fill="#fcd34d" font-size="10">' +
        (isTunnel ? "🛡️ 正在集中安检转发" : "集中发 SSID / 信道 / 漫游") +
        "</text>" +

        /* 底部：本地业务出口 & DHCP */
        '<rect x="14" y="210" width="236" height="64" rx="10" fill="#111827" stroke="' + (isBoot ? "#f59e0b" : "#334155") + '" stroke-width="1.6" />' +
        '<text x="132" y="232" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🎫 DHCP 服务器</text>' +
        '<text x="132" y="252" text-anchor="middle" fill="#fcd34d" font-size="10.5">发管理 IP + Option 43 = 10.0.100.1</text>' +

        '<rect x="276" y="210" width="286" height="64" rx="10" fill="#111827" stroke="' + (isDirect ? "#10b981" : "#334155") + '" stroke-width="2" />' +
        '<text x="419" y="232" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🌐 园区业务网关 / 互联网出口</text>' +
        '<text x="419" y="252" text-anchor="middle" fill="' + (isDirect ? "#6ee7b7" : "#94a3b8") + '" font-size="10.5">' +
        (isDirect ? "✨ 直接转发：流量在此高速直达外网，AC 零压力" : "普通办公区推荐直接转发就近出海") +
        "</text>" +

        '<rect x="582" y="210" width="164" height="64" rx="10" fill="#111827" stroke="' + (isTunnel ? "#38bdf8" : "#334155") + '" stroke-width="1.6" />' +
        '<text x="664" y="232" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">🛡️ 集中安全出口</text>' +
        '<text x="664" y="252" text-anchor="middle" fill="' + (isTunnel ? "#93c5fd" : "#94a3b8") + '" font-size="10">' +
        (isTunnel ? "经 AC 安检后再放行" : "隧道转发专用") +
        "</text>" +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 手把手实验 1：lab-acl-nat-aaa（ACL 规则顺序 + Easy IP/NAT Server + AAA）
   * ======================================================================== */
  regLab("lab-acl-nat-aaa", function (containerEl, onAllMissionsDone) {
    var state = {
      aclOrder: "permit-first", // "permit-first" | "deny-first" | "basic-only"
      natMode: "none",          // "none" | "static" | "easy-ip"
      natServer: false,
      aaaPriv: "shared",        // "shared" | "rbac"
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>欢迎来到出口路由器值班台！</strong>公司刚开通 1 个动态公网 IP，且访客 Wi-Fi 能直接摸到财务服务器。请按上方 3 个任务一一加固，也可以故意选错看看系统会怎么拦截报错。",
      missions: [
        { done: false, text: "正确配置高级 ACL 3000（把拦截访客去财务 445 端口放在放行规则之前）。" },
        { done: false, text: "选用最省公网 IP 的 Easy IP 上网，并开启 NAT Server 对外映射官网 Web 服务器。" },
        { done: false, text: "配置 AAA 分级账号权限（运维 level 15 / 只读巡检 level 1，告别共用密码）。" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.aclOrder === "deny-first";
      state.missions[1].done = state.natMode === "easy-ip" && state.natServer;
      state.missions[2].done = state.aaaPriv === "rbac";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var aclOk = state.aclOrder === "deny-first";
      var natOk = state.natMode === "easy-ip" && state.natServer;
      var aaaOk = state.aaaPriv === "rbac";

      var guestStatus = aclOk ? "🛑 访客访问财务 445: 已拦截" : "⚠️ 访客访问财务 445: 漏放行!";
      var natStatus =
        state.natMode === "easy-ip"
          ? state.natServer
            ? "✅ Easy IP + 官网映射全通"
            : "⚠️ 员工能上网，但外网进不了官网"
          : state.natMode === "static"
          ? "❌ 公网 IP 不够分（只有 1 个）"
          : "❌ 内网员工无法出公网";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="ACL与NAT与AAA实验状态图">' +
        '<rect x="14" y="12" width="732" height="30" rx="8" fill="' + (aclOk && natOk && aaaOk ? "#064e3b" : "#1e293b") + '" stroke="' + (aclOk && natOk && aaaOk ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="32" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (aclOk && natOk && aaaOk ? "🎉 园区出口三大防线全部就绪！安全又省钱！" : "🛡️ 实时体检：ACL " + (aclOk ? "✅" : "⚠️") + "  |  NAT " + (natOk ? "✅" : "⚠️") + "  |  AAA " + (aaaOk ? "✅" : "⚠️")) +
        "</text>" +

        /* ACL 卡片 */
        '<rect x="18" y="58" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (aclOk ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="134" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🚧 门神 · ACL 规则表</text>' +
        '<text x="30" y="106" fill="' + (aclOk ? "#6ee7b7" : "#fca5a5") + '" font-family="monospace" font-size="10.2">' +
        (state.aclOrder === "deny-first"
          ? "rule 5  deny  tcp 访客→445"
          : state.aclOrder === "basic-only"
          ? "ACL 2000 仅看源IP (没法只拦445)"
          : "rule 5  permit ip (全放行了!)") +
        "</text>" +
        '<text x="30" y="126" fill="#cbd5e1" font-family="monospace" font-size="10.2">' +
        (state.aclOrder === "deny-first" ? "rule 10 permit ip (其余放行)" : "rule 10 deny tcp (排后面无效!)") +
        "</text>" +
        '<rect x="30" y="148" width="208" height="34" rx="8" fill="' + (aclOk ? "#065f46" : "#881337") + '" />' +
        '<text x="134" y="169" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + escapeHtml(guestStatus) + "</text>" +

        /* NAT 卡片 */
        '<rect x="264" y="58" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (natOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="380" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">☎️ 总机 · NAT 出口转换</text>' +
        '<text x="380" y="106" text-anchor="middle" fill="#93c5fd" font-size="10.8">上网模式: ' +
        (state.natMode === "easy-ip" ? "Easy IP (复用接口 IP)" : state.natMode === "static" ? "静态 NAT (1对1)" : "未启用") +
        "</text>" +
        '<text x="380" y="128" text-anchor="middle" fill="' + (state.natServer ? "#6ee7b7" : "#fcd34d") + '" font-size="10.8">官网映射: ' +
        (state.natServer ? "NAT Server (:80→10.0.10.20)" : "未配置 (客户进不来)") +
        "</text>" +
        '<rect x="276" y="148" width="208" height="34" rx="8" fill="' + (natOk ? "#065f46" : "#78350f") + '" />' +
        '<text x="380" y="169" text-anchor="middle" fill="#f8fafc" font-size="10.2" font-weight="700">' + escapeHtml(natStatus) + "</text>" +

        /* AAA 卡片 */
        '<rect x="510" y="58" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (aaaOk ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="626" y="82" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🪪 门禁 · AAA 账号权限</text>' +
        '<text x="626" y="106" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' +
        (aaaOk ? "ops-admin → privilege level 15" : "全员共用超级密码 (难追责!)") +
        "</text>" +
        '<text x="626" y="128" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' +
        (aaaOk ? "viewer    → privilege level 1 (只读)" : "实习生也能敲 shutdown") +
        "</text>" +
        '<rect x="522" y="148" width="208" height="34" rx="8" fill="' + (aaaOk ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="626" y="169" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' +
        (aaaOk ? "✅ 分级授权 + 可审计追责" : "⚠️ 权限过宽，缺乏审计") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var lines = ["# 华为 YunShan OS / VRP 出口路由器参考配置"];
      if (state.aclOrder === "deny-first") {
        lines.push("[GW] acl number 3000");
        lines.push("[GW-acl-adv-3000] rule 5 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.10.10 0 destination-port eq 445");
        lines.push("[GW-acl-adv-3000] rule 10 permit ip");
      } else if (state.aclOrder === "basic-only") {
        lines.push("# ⚠️ 基本 ACL 2000 无法区分 TCP 445 端口，会导致访客连外网也被误杀！");
        lines.push("[GW] acl number 2000");
        lines.push("[GW-acl-basic-2000] rule 5 deny source 192.168.20.0 0.0.0.255");
      } else {
        lines.push("# ❌ 错误顺序：rule 5 permit ip 直接放行所有流量，rule 10 永远不会触发！");
        lines.push("[GW] acl number 3000");
        lines.push("[GW-acl-adv-3000] rule 5 permit ip");
        lines.push("[GW-acl-adv-3000] rule 10 deny tcp source 192.168.20.0 0.0.0.255 destination 10.0.10.10 0 destination-port eq 445");
      }
      lines.push("[GW] interface GigabitEthernet0/0/1");
      if (state.natMode === "easy-ip") {
        lines.push("[GW-GigabitEthernet0/0/1] nat outbound 3000   # ✅ Easy IP：借用出接口公网 IP 做端口复用");
      } else if (state.natMode === "static") {
        lines.push("# ❌ 静态 NAT 需要 1 对 1 公网 IP，公司只有 1 个公网 IP 时无法给全员上网");
      }
      if (state.natServer) {
        lines.push("[GW-GigabitEthernet0/0/1] nat server protocol tcp global current-interface 80 inside 10.0.10.20 80");
      }
      lines.push("[GW] aaa");
      if (state.aaaPriv === "rbac") {
        lines.push("[GW-aaa] local-user ops-admin password irreversible-cipher <强密码> privilege level 15");
        lines.push("[GW-aaa] local-user viewer password irreversible-cipher <强密码> privilege level 1");
      } else {
        lines.push("# [待加固] 当前全员共用同一高权限账号，建议按职责分级授权！");
      }
      return lines.join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 高级 ACL 规则顺序</h4>" +
        '      <select data-ctrl="acl" aria-label="选择ACL规则顺序">' +
        '        <option value="permit-first"' + (state.aclOrder === "permit-first" ? " selected" : "") + ">错例：rule 5 全放行, rule 10 拦访客</option>" +
        '        <option value="basic-only"' + (state.aclOrder === "basic-only" ? " selected" : "") + ">误选：用基本 ACL 2000 拦访客</option>" +
        '        <option value="deny-first"' + (state.aclOrder === "deny-first" ? " selected" : "") + ">正确：ACL 3000 先拦 445 再全放行</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 出口 NAT 与官网映射</h4>" +
        '      <select data-ctrl="nat" aria-label="选择NAT模式">' +
        '        <option value="none"' + (state.natMode === "none" ? " selected" : "") + ">未开启 NAT</option>" +
        '        <option value="static"' + (state.natMode === "static" ? " selected" : "") + ">静态 NAT（1对1绑定）</option>" +
        '        <option value="easy-ip"' + (state.natMode === "easy-ip" ? " selected" : "") + ">Easy IP（借出接口公网 IP 复用）</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.natServer ? " good" : "") + '" data-act="toggle-nat-srv">' +
        (state.natServer ? "🌐 NAT Server 官网映射：已开启 ✅" : "🌐 点此开启 NAT Server (:80→官网)") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ AAA 管理员分级授权</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.aaaPriv === "rbac" ? " good" : " action") + '" data-act="toggle-aaa">' +
        (state.aaaPriv === "rbac" ? "🪪 已启用分级权限 (ops=15 / viewer=1) ✅" : "🪪 开启 AAA 分级账号（告别共用密码）") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看生成的华为 YunShan OS / VRP 真实命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="acl"]', "change", function (el) {
        state.aclOrder = el.value;
        if (el.value === "deny-first") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>完美！</strong>高级 ACL 3000 把精准拦截 <code>deny tcp 访客→445</code> 放在 <code>rule 5</code>，其余正常上网流量命中 <code>rule 10 permit</code> 放行！";
        } else if (el.value === "basic-only") {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ <strong>误伤提醒：</strong>基本 ACL 2000 只看「源 IP」，分不清访客是在刷网页还是偷连财务 445 端口，会把访客正常上网一起砍断！请改选高级 ACL 3000。";
        } else {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>顺序踩坑！</strong>ACL 按编号从小到大命中即停：<code>rule 5 permit ip</code> 放第一行时，访客流量一匹配就直接放行，后面的 <code>rule 10 deny</code> 永远不会执行！";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-ctrl="nat"]', "change", function (el) {
        state.natMode = el.value;
        if (el.value === "easy-ip") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>选对啦！</strong>公司只有 1 个动态公网 IP，用 <code>Easy IP</code> 直接借用出口接口 IP + 端口号复用，80 台电脑丝滑同时上网！";
        } else if (el.value === "static") {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>公网 IP 告急！</strong>静态 NAT 是 1 对 1 绑定的，公司只有 1 个公网 IP，最多只能让 1 台电脑上网，其他 79 台全部掉线！试试最省钱的 Easy IP。";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 没有开启 NAT，私网 <code>192.168.x.x</code> 数据包出去后运营商不认识，全员无法上网。";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="toggle-nat-srv"]', "click", function () {
        state.natServer = !state.natServer;
        if (state.natServer) {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>官网接待窗口已打通！</strong>外部客户访问公网 <code>80</code> 端口将被 <code>NAT Server</code> 精准转入内网 <code>10.0.10.20:80</code>，财务服务器依然藏在内网安全区。";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 已关闭 NAT Server，外部客户现在无法主动访问公司官网啦。";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="toggle-aaa"]', "click", function () {
        state.aaaPriv = state.aaaPriv === "rbac" ? "shared" : "rbac";
        if (state.aaaPriv === "rbac") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>AAA 分级授权生效！</strong>管理员一人一号可追责，值班实习生 <code>viewer</code> 只有只读 <code>level 1</code> 权限，再也不怕手滑误删核心配置！";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 退回了共用超级密码状态，出了误操作无法区分是谁敲的命令。";
        }
        checkCompletion();
        render();
      });
    }

    render();
  });

  /* ========================================================================
   * 手把手实验 2：lab-ssh-file-ops（STelnet 取代 Telnet + SFTP + save 防丢）
   * ======================================================================== */
  regLab("lab-ssh-file-ops", function (containerEl, onAllMissionsDone) {
    var state = {
      vtyProtocol: "telnet", // "telnet" | "ssh"
      sftpEnabled: false,
      savedFlash: false,
      testedReboot: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>巡检发现一台刚上架的核心交换机 SW1：</strong>目前 VTY 通道开着危险的明文 <code>Telnet (23)</code>，也没有启用 SFTP 安全备份。请完成 3 项加固并模拟重启验证！",
      missions: [
        { done: false, text: "把 VTY 远程登录通道切换为仅允许加密的 SSH/STelnet（彻底关闭明文 Telnet）。" },
        { done: false, text: "启用 SFTP 安全传文件并点击 save，把内存配置保存到闪存 Flash。" },
        { done: false, text: "点击「模拟断电重启 + 抓包检验」，确认配置不丢失且抓包为密文！" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.vtyProtocol === "ssh";
      state.missions[1].done = state.sftpEnabled && state.savedFlash;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var sshOk = state.vtyProtocol === "ssh";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 206" role="img" aria-label="SW1安全远程登录与闪存保存状态图">' +
        '<rect x="18" y="14" width="224" height="174" rx="12" fill="#1e293b" stroke="' + (sshOk ? "#10b981" : "#f43f5e") + '" stroke-width="2.4" />' +
        '<text x="130" y="42" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔑 VTY 远程登录通道</text>' +
        '<text x="130" y="72" text-anchor="middle" fill="' + (sshOk ? "#6ee7b7" : "#fda4af") + '" font-size="12" font-weight="700">' +
        (sshOk ? "protocol inbound ssh" : "protocol inbound telnet") +
        "</text>" +
        '<text x="130" y="96" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' +
        (sshOk ? "端口 TCP 22 · 全程加密" : "端口 TCP 23 · 明文裸奔!") +
        "</text>" +
        '<rect x="34" y="122" width="192" height="44" rx="8" fill="' + (sshOk ? "#065f46" : "#881337") + '" />' +
        '<text x="130" y="149" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' +
        (sshOk ? "🔒 抓包全是乱码 (安全)" : "🚨 抓包直接看到密码!") +
        "</text>" +

        '<rect x="268" y="14" width="224" height="174" rx="12" fill="#1e293b" stroke="' + (state.sftpEnabled ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="42" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🚚 文件传输通道</text>' +
        '<text x="380" y="72" text-anchor="middle" fill="' + (state.sftpEnabled ? "#6ee7b7" : "#fcd34d") + '" font-size="12" font-weight="700">' +
        (state.sftpEnabled ? "SFTP Server 已开启" : "未开启 SFTP 加密传输") +
        "</text>" +
        '<text x="380" y="96" text-anchor="middle" fill="#cbd5e1" font-size="10.5">Flash 剩余空间: 148 MB ✅</text>' +
        '<rect x="284" y="122" width="192" height="44" rx="8" fill="' + (state.sftpEnabled ? "#065f46" : "#78350f") + '" />' +
        '<text x="380" y="149" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' +
        (state.sftpEnabled ? "✅ 可安全上传固件/拉取备份" : "⏳ 等待开启安全传输") +
        "</text>" +

        '<rect x="518" y="14" width="224" height="174" rx="12" fill="#1e293b" stroke="' + (state.savedFlash ? "#10b981" : "#38bdf8") + '" stroke-width="2.4" />' +
        '<text x="630" y="42" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💾 内存 vs 闪存状态</text>' +
        '<text x="630" y="72" text-anchor="middle" fill="#93c5fd" font-size="11">RAM current-config: 最新</text>' +
        '<text x="630" y="96" text-anchor="middle" fill="' + (state.savedFlash ? "#6ee7b7" : "#fca5a5") + '" font-size="11" font-weight="700">' +
        (state.savedFlash ? "Flash startup: 已同步保存 ✅" : "Flash startup: 仍是旧空白! ⚠️") +
        "</text>" +
        '<rect x="534" y="122" width="192" height="44" rx="8" fill="' + (state.savedFlash ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="630" y="149" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">' +
        (state.savedFlash ? "🛡️ 停电重启配置不丢!" : "⚡ 此时停电会丢全部改动!") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为 SW1 安全远程登录与文件保存对照（YunShan OS / VRP）",
        "[SW1] rsa local-key-pair create",
        "[SW1] aaa",
        "[SW1-aaa] local-user ops password irreversible-cipher <强密码>",
        "[SW1-aaa] local-user ops privilege level 15",
        "[SW1-aaa] local-user ops service-type ssh",
        "[SW1-aaa] quit",
        "[SW1] stelnet server enable",
        "[SW1] ssh user ops authentication-type password",
        state.sftpEnabled
          ? "[SW1] sftp server enable                       # ✅ SFTP 安全传输已就绪"
          : "# [待开启] sftp server enable",
        "[SW1] user-interface vty 0 4",
        "[SW1-ui-vty0-4] authentication-mode aaa",
        state.vtyProtocol === "ssh"
          ? "[SW1-ui-vty0-4] protocol inbound ssh           # ✅ 仅允许加密 SSH 登录"
          : "[SW1-ui-vty0-4] protocol inbound telnet        # ❌ 危险：明文裸奔！",
        "[SW1-ui-vty0-4] quit",
        state.savedFlash
          ? "<SW1> save                                     # ✅ 已写入 flash:/vrpcfg.zip"
          : "# [未保存！] 别忘了退回用户视图执行 save"
      ].join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>① 远程登录协议</h4>" +
        '      <select data-ctrl="vty" aria-label="选择VTY登录协议">' +
        '        <option value="telnet"' + (state.vtyProtocol === "telnet" ? " selected" : "") + ">Telnet (TCP 23 · 明文老旧)</option>" +
        '        <option value="ssh"' + (state.vtyProtocol === "ssh" ? " selected" : "") + ">SSH / STelnet (TCP 22 · 加密)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② SFTP 与 Flash 保存</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.sftpEnabled ? " good" : "") + '" data-act="sftp">' +
        (state.sftpEnabled ? "🚚 SFTP 安全传输：已开启 ✅" : "🚚 开启 SFTP Server (TCP 22)") +
        "</button>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.savedFlash ? " good" : "") + '" data-act="save">' +
        (state.savedFlash ? "💾 已执行 save 保存至 Flash ✅" : "💾 执行 save（写入闪存防断电）") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;">' +
        "      <h4>③ 模拟停电与抓包</h4>" +
        '      <div style="font-size:12px;color:#cbd5e1;line-height:1.45;">随时点击验证！如果还没 save，会亲眼体验“昨晚白干”。</div>' +
        '      <button type="button" class="lab-ctrl-btn action" data-act="test">⚡ 模拟重启 + Wireshark 抓包检验</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看 SW1 安全加固华为命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="vty"]', "change", function (el) {
        state.vtyProtocol = el.value;
        state.savedFlash = false; // 改动后需重新 save，强化工程习惯！
        if (el.value === "ssh") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>安全通道已切换！</strong>VTY 现在只放行 <code>SSH / STelnet</code>。（💡 工程好习惯：配置又改动了，别忘了重新点一次 <code>save</code> 存进 Flash！）";
        } else {
          state.feedbackTone = "err";
          state.feedbackHtml = "🚨 <strong>高危警告：</strong>切回明文 Telnet 后，管理员账号密码在网线上会直接裸奔！";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="sftp"]', "click", function () {
        state.sftpEnabled = !state.sftpEnabled;
        state.savedFlash = false;
        state.feedbackTone = state.sftpEnabled ? "ok" : "warn";
        state.feedbackHtml = state.sftpEnabled
          ? "✅ <strong>SFTP 已启用！</strong>可以安全上传新固件和备份 <code>vrpcfg.zip</code> 了。记得点 <code>save</code> 写入闪存！"
          : "⚠️ 已关闭 SFTP 安全传输。";
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="save"]', "click", function () {
        state.savedFlash = true;
        state.feedbackTone = "ok";
        state.feedbackHtml = "💾 <strong>保存成功（Configuration saved to flash:/vrpcfg.zip）！</strong>现在就算机房半夜跳闸断电，最新配置也不会丢了。快点右侧按钮验货吧！";
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="test"]', "click", function () {
        if (!state.savedFlash) {
          state.feedbackTone = "err";
          state.feedbackHtml = "😱 <strong>模拟重启翻车现场！</strong>你刚才没点 <code>save</code>，断电重启后内存 <code>current-configuration</code> 全被清空，交换机退回了旧配置！这就是运维界最著名的“重启见真章”。快先点 <code>save</code> 再测试！";
        } else if (state.vtyProtocol !== "ssh") {
          state.feedbackTone = "err";
          state.feedbackHtml = "🕵️ <strong>抓包警报！</strong>配置虽然没丢，但 Wireshark 在网线上抓到了明文密码 <code>admin / Admin@12345</code>！请立刻把 VTY 协议改为 <code>SSH / STelnet</code>。";
        } else if (!state.sftpEnabled) {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 重启后 SSH 配置完好且抓包全是密文，但还没开启 SFTP 安全文件传输，无法安全备份配置文件哦！";
        } else {
          state.testedReboot = true;
          state.missions[2].done = true;
          state.feedbackTone = "ok";
          state.feedbackHtml = "🎉 <strong>满分通过！</strong>① 断电重启后所有配置完整保留；② Wireshark 抓包全是随机加密密文；③ SFTP 加密文件通道畅通无阻！";
        }
        checkCompletion();
        render();
      });
    }

    render();
  });

  /* ========================================================================
   * 手把手实验 3：lab-wlan-ac-ap（信道错开 + Option 43 上线 + 转发模式）
   * ======================================================================== */
  regLab("lab-wlan-ac-ap", function (containerEl, onAllMissionsDone) {
    var state = {
      ch1: "6",
      ch2: "6",
      ch3: "6",
      arch: "fit",        // "fat" | "fit"
      option43: false,
      fwdMode: "tunnel",  // "direct" | "tunnel"
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>新办公层刚装好 3 个吸顶 AP：</strong>现在 3 个 AP 全挤在信道 <code>6</code> 打架，而且跨网段找不到机房 AC 控制器（离线）。请按上方 3 个任务调优上线！",
      missions: [
        { done: false, text: "给相邻的 AP1 / AP2 / AP3 错开 2.4GHz 信道为互不干扰的 1、6、11（顺序不限）。" },
        { done: false, text: "保持「AC + 瘦 AP」架构并开启 DHCP Option 43，让 3 个 AP 全部变绿 online。" },
        { done: false, text: "为高吞吐办公区切换到「直接转发」模式，减轻机房 AC 转发负担。" }
      ]
    };

    function channelsOk() {
      var set = [state.ch1, state.ch2, state.ch3].sort().join(",");
      return set === "1,6,11";
    }

    function apOnline() {
      return state.arch === "fit" && state.option43;
    }

    function checkCompletion() {
      state.missions[0].done = channelsOk();
      state.missions[1].done = apOnline();
      state.missions[2].done = state.fwdMode === "direct";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var chGood = channelsOk();
      var online = apOnline();
      var direct = state.fwdMode === "direct";

      function apBox(x, label, ch) {
        var fill = online ? "#065f46" : "#450a0a";
        var stroke = online ? (chGood ? "#10b981" : "#f59e0b") : "#f43f5e";
        return (
          '<rect x="' + x + '" y="56" width="166" height="90" rx="10" fill="#1e293b" stroke="' + stroke + '" stroke-width="2.4" />' +
          '<text x="' + (x + 83) + '" y="80" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📶 ' + label + '</text>' +
          '<text x="' + (x + 83) + '" y="102" text-anchor="middle" fill="#fcd34d" font-size="11" font-weight="700">2.4GHz 信道: ' + ch + "</text>" +
          '<rect x="' + (x + 18) + '" y="114" width="130" height="22" rx="11" fill="' + fill + '" />' +
          '<text x="' + (x + 83) + '" y="129" text-anchor="middle" fill="#f8fafc" font-size="10.2" font-weight="700">' +
          (online ? "✅ normal 在线" : state.arch === "fat" ? "⚠️ 胖 AP 各自为战" : "❌ 找不到 AC 离线") +
          "</text>"
        );
      }

      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="WLAN三AP信道与上线状态拓扑图">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (chGood && online && direct ? "#064e3b" : "#1e293b") + '" stroke="' + (chGood && online && direct ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (chGood && online && direct
          ? "🎉 办公层满血 Wi-Fi 上线：1/6/11 零干扰 + CAPWAP 全绿 + 直接转发极速出海！"
          : "📊 实时状态：信道错开 " + (chGood ? "✅" : "⚠️打架中") + "  |  AP上线 " + (online ? "✅" : "❌离线") + "  |  转发模式: " + (direct ? "直接转发 ✅" : "隧道转发")) +
        "</text>" +

        apBox(46, "AP1 (东区)", state.ch1) +
        apBox(297, "AP2 (中区)", state.ch2) +
        apBox(548, "AP3 (西区)", state.ch3) +

        /* 底部 AC + 转发条 */
        '<rect x="46" y="162" width="668" height="46" rx="10" fill="#111827" stroke="' + (online ? "#38bdf8" : "#475569") + '" stroke-width="1.8" />' +
        '<text x="380" y="182" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (state.arch === "fat"
          ? "🏠 当前误选「胖 AP」：3 个盒子各自孤立，改一次密码要爬梯子连 3 遍，无法无缝漫游！"
          : "🧠 AC 控制器 (10.0.100.1)  |  Option 43: " + (state.option43 ? "已下发 ✅" : "未配置 ❌") + "  |  数据走向: " + (direct ? "🚀 直接转发 (楼层交换机就近卸货)" : "🔒 隧道转发 (全绕回 AC 安检)")) +
        "</text>" +
        '<text x="380" y="199" text-anchor="middle" fill="' + (chGood ? "#6ee7b7" : "#fca5a5") + '" font-size="10.2">' +
        (chGood ? "✨ 信道 1 / 6 / 11 完全互不重叠，空中零打架！" : "⚠️ 提示：当前存在重复或相邻重叠信道（" + state.ch1 + ", " + state.ch2 + ", " + state.ch3 + "），会产生同频/邻频干扰！") +
        "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为 AC + 瘦 AP 关键上线与转发配置参考",
        "[SW-DHCP] ip pool AP-MGMT",
        "[SW-DHCP-ip-pool-AP-MGMT] network 10.0.20.0 mask 255.255.255.0",
        "[SW-DHCP-ip-pool-AP-MGMT] gateway-list 10.0.20.1",
        state.option43
          ? "[SW-DHCP-ip-pool-AP-MGMT] option 43 sub-option 2 ip-address 10.0.100.1   # ✅ 告知 AP 去哪找 AC"
          : "# [待补充] 跨三层网段必须配置 Option 43，否则 AP 找不到 AC！",
        "[AC] capwap source interface vlanif 100",
        "[AC] wlan",
        "[AC-wlan-view] vap-profile name OFFICE",
        "[AC-wlan-vap-prof-OFFICE] forward-mode " + (state.fwdMode === "direct" ? "direct-forward   # ✅ 高吞吐园区直接转发" : "tunnel           # 隧道转发（全流量回 AC）"),
        "# 信道错开规划：AP1=ch" + state.ch1 + "  AP2=ch" + state.ch2 + "  AP3=ch" + state.ch3
      ].join("\n");
    }

    function render() {
      var detailsEl = containerEl.querySelector && containerEl.querySelector(".cli-details");
      if (detailsEl) state.cliOpen = detailsEl.open;

      function chSelect(ctrl, label, val) {
        return (
          '<label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#cbd5e1;gap:6px;">' +
          "<span>" + label + "</span>" +
          '<select data-ctrl="' + ctrl + '" style="width:92px;padding:4px 6px;">' +
          '<option value="1"' + (val === "1" ? " selected" : "") + ">信道 1</option>" +
          '<option value="3"' + (val === "3" ? " selected" : "") + ">信道 3</option>" +
          '<option value="6"' + (val === "6" ? " selected" : "") + ">信道 6</option>" +
          '<option value="11"' + (val === "11" ? " selected" : "") + ">信道 11</option>" +
          "</select></label>"
        );
      }

      containerEl.innerHTML =
        renderMissionListHtml(state.missions) +
        '<div class="lab-box">' +
        '  <div class="viz-stage">' + buildSvg() + "</div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:6px;">' +
        "      <h4>① 2.4GHz 信道规划</h4>" +
        chSelect("ch1", "AP1 (东区)", state.ch1) +
        chSelect("ch2", "AP2 (中区)", state.ch2) +
        chSelect("ch3", "AP3 (西区)", state.ch3) +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② 组网架构与 CAPWAP 发现</h4>" +
        '      <select data-ctrl="arch" aria-label="选择无线架构">' +
        '        <option value="fit"' + (state.arch === "fit" ? " selected" : "") + ">AC + 瘦 AP（企业集中管控）</option>" +
        '        <option value="fat"' + (state.arch === "fat" ? " selected" : "") + ">胖 AP（各自独立配置）</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.option43 ? " good" : " action") + '" data-act="opt43">' +
        (state.option43 ? "📡 DHCP Option 43 已开启 ✅" : "📡 开启 DHCP Option 43 (指向 AC)") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ 业务数据转发模式</h4>" +
        '      <select data-ctrl="fwd" aria-label="选择转发模式">' +
        '        <option value="tunnel"' + (state.fwdMode === "tunnel" ? " selected" : "") + ">隧道转发（全流量回 AC 安检）</option>" +
        '        <option value="direct"' + (state.fwdMode === "direct" ? " selected" : "") + ">直接转发（就近卸货减负）</option>" +
        "      </select>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为 AC + 瘦 AP 配置命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      function onChannelChange() {
        if (channelsOk()) {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>完美信道规划！</strong>3 个相邻 AP 分别占用了互不重叠的 <code>1、6、11</code> 信道，再也不会信号满格却互相打架啦！";
        } else if (state.ch1 === "3" || state.ch2 === "3" || state.ch3 === "3") {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ <strong>邻频干扰警告！</strong>信道 <code>3</code> 会同时踩到信道 <code>1</code> 和信道 <code>6</code> 的脚！2.4GHz 只有 <code>1 / 6 / 11</code> 三个完全互不干扰的黄金信道。";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 还有 AP 挤在同一信道里打架哦，请把 3 个 AP 错开设置为 <code>1、6、11</code>！";
        }
        checkCompletion();
        render();
      }

      bindOne(containerEl, '[data-ctrl="ch1"]', "change", function (el) { state.ch1 = el.value; onChannelChange(); });
      bindOne(containerEl, '[data-ctrl="ch2"]', "change", function (el) { state.ch2 = el.value; onChannelChange(); });
      bindOne(containerEl, '[data-ctrl="ch3"]', "change", function (el) { state.ch3 = el.value; onChannelChange(); });

      bindOne(containerEl, '[data-ctrl="arch"]', "change", function (el) {
        state.arch = el.value;
        if (el.value === "fat") {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ <strong>管理噩梦预警：</strong>胖 AP 没有 AC 统一指挥，哪怕只有 3 个也得分别登录配 3 次密码，大型写字楼更是没法无缝漫游！请切回「AC + 瘦 AP」。";
        } else {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ 已切回企业级 <code>AC + 瘦 AP</code> 架构！" + (state.option43 ? "3 个 AP 已顺利在线。" : "别忘了开启 DHCP Option 43 让 AP 找到 AC 哦！");
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-act="opt43"]', "click", function () {
        state.option43 = !state.option43;
        if (state.option43 && state.arch === "fit") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "🎉 <strong>CAPWAP 隧道建立成功！</strong>DHCP 把 <code>Option 43 = 10.0.100.1</code> 发给 3 个瘦 AP，它们全自动连上 AC 并拉取完 Wi-Fi 配置上线变绿！";
        } else if (!state.option43) {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ 关闭 Option 43 后，跨三层网段的瘦 AP 收不到 AC 地址，全部离线找不到总部！";
        }
        checkCompletion();
        render();
      });

      bindOne(containerEl, '[data-ctrl="fwd"]', "change", function (el) {
        state.fwdMode = el.value;
        if (el.value === "direct") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "🚀 <strong>高吞吐首选！</strong>员工上网流量从 AP 下来后直接在楼层交换机就近转发，机房 AC 只管控制信令，带宽压力直降 90%！";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "🛡️ 当前是「隧道转发」：虽然方便在 AC 集中安检（适合访客 Wi-Fi），但在高吞吐办公区会把所有视频流量全堵回 AC。建议办公区改用「直接转发」。";
        }
        checkCompletion();
        render();
      });
    }

    render();
  });
})();
