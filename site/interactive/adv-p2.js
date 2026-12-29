/* ==========================================================================
 * 数通小白成长营 · HCIP-Adv Batch B 动态图解与手把手互动实验
 * 覆盖：OSPFv3(8/9类LSA)、IS-IS(IPv6 MT)、BGP4+、Super-VLAN/MUX/QinQ/Snooping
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
            '<div class="mission-item' + (m.done ? " done" : "") + '">' +
            '<span class="mission-check">' + (m.done ? "✅" : "⬜") + "</span>" +
            "<span><strong>任务 " + (idx + 1) + "：</strong>" + escapeHtml(m.text) + "</span>" +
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
          el.addEventListener(eventName, function () { handler(el); });
        })(nodes[i]);
      }
    }
  }

  function bindOne(containerEl, selector, eventName, handler) {
    if (!containerEl || !containerEl.querySelector) return;
    var el = containerEl.querySelector(selector);
    if (el && typeof el.addEventListener === "function") {
      el.addEventListener(eventName, function () { handler(el); });
    }
  }

  function bindStepVisualizer(containerEl, steps, buildSvgFn) {
    var current = 0;
    function render() {
      var step = steps[current];
      var btnsHtml = steps
        .map(function (s, idx) {
          return (
            '<button type="button" class="btn-dark' + (idx === current ? " active" : "") +
            '" data-step="' + idx + '">' + escapeHtml(s.shortLabel) + "</button>"
          );
        })
        .join("");

      containerEl.innerHTML =
        '<div class="viz-box">' +
        '  <div class="viz-stage">' + buildSvgFn(current, step) + "</div>" +
        '  <div class="viz-caption-bar">' +
        '    <div class="viz-explain"><span class="viz-step-badge">' + escapeHtml(step.badge) + "</span>" + step.explain + "</div>" +
        '    <div class="viz-controls">' +
        '      <div class="viz-btn-group">' +
        '        <button type="button" class="btn-dark" data-act="prev"' + (current === 0 ? " disabled" : "") + ">← 上一步</button>" +
        '        <button type="button" class="btn-dark" data-act="next"' + (current === steps.length - 1 ? " disabled" : "") + ">下一步 →</button>" +
        "      </div>" +
        '      <div class="viz-btn-group">' + btnsHtml + "</div>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      bindOne(containerEl, '[data-act="prev"]', "click", function () { if (current > 0) { current -= 1; render(); } });
      bindOne(containerEl, '[data-act="next"]', "click", function () { if (current < steps.length - 1) { current += 1; render(); } });
      bindAll(containerEl, "[data-step]", "click", function (btn) {
        var idx = parseInt(btn.getAttribute("data-step"), 10);
        if (!isNaN(idx) && idx >= 0 && idx < steps.length) { current = idx; render(); }
      });
    }
    render();
  }

  /* ========================================================================
   * 动态图解 1：viz-ospfv3-lsa-bgp4p（OSPFv3解耦 + IS-IS多拓扑 + BGP4+）
   * ======================================================================== */
  regViz("viz-ospfv3-lsa-bgp4p", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. OSPFv3 8类",
        title: "🔗 OSPFv3 8 类 Link-LSA：仅在当前这一段网线内互换 FE80:: 地址与前缀",
        explain:
          "<strong>绝不泛洪全区：</strong>OSPFv3 邻接关系靠链路本地地址 <code>FE80::</code> 建立，<code>8 类 Link-LSA</code> 只发给对面直连邻居，告诉它我的下一跳和本网线前缀。"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. OSPFv3 9类解耦",
        title: "✨ 9 类 Intra-Area-Prefix-LSA：换 IPv6 门牌不用重画全区 SPF 拓扑树！",
        explain:
          "<strong>两层透明描图纸：</strong>1/2 类 LSA 只描述纯拓扑连接关系，IPv6 业务前缀全由 <code>9 类 LSA</code> 单独发布——管理员新增/修改 IPv6 子网时，全区不用重算拓扑树，省 CPU 又稳定！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. IS-IS 未开 MT 翻车",
        title: "🚨 双栈隐蔽坑：某段链路没开 IPv6，共享 SPF 树会把 IPv6 算进黑洞！",
        explain:
          "<strong>没开多拓扑 MT 的后果：</strong>IS-IS 默认让 IPv4 和 IPv6 共用同一张最短路径树。如果高速主路临时只开了 IPv4、忘了开 IPv6，IPv6 报文会被硬指进主路直接丢包！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. IS-IS 开启 MT",
        title: "🚄 开启 IS-IS(IPv6) 多拓扑（MT）：IPv4 走上路，IPv6 自动绕行独立好路！",
        explain:
          "<strong>各看各的地图：</strong>加挂 <code>TLV 232 / 236</code> 并开启 <code>ipv6 enable topology ipv6</code>（多拓扑 MT）后，IPv4 与 IPv6 各自算自己的 SPF 树，彻底告别双栈黑洞！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. BGP4+ MP_REACH",
        title: "🌍 BGP4+ 跨 AS 传 IPv6：用 MP_REACH_NLRI 货柜装全球 IPv6 前缀与下一跳！",
        explain:
          "<strong>别忘了激活地址族：</strong>BGP4+ 靠 <code>MP_REACH_NLRI</code> 通告路由、<code>MP_UNREACH_NLRI</code> 撤销路由；在华为设备上务必进 <code>ipv6-family unicast</code> 敲 <code>peer ... enable</code>！"
      }
    ];

    function buildSvg(idx, step) {
      var isOspf8 = idx === 0;
      var isOspf9 = idx === 1;
      var isIsisBad = idx === 2;
      var isIsisMt = idx === 3;
      var isBgp4 = idx === 4;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 280" role="img" aria-label="OSPFv3与IS-IS多拓扑及BGP4+图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="' +
        (isIsisBad ? "#f43f5e" : isBgp4 ? "#38bdf8" : "#10b981") + '" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        (isOspf8 || isOspf9
          ? '<rect x="36" y="64" width="300" height="190" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
            '<text x="186" y="92" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="700">层 1：纯拓扑骨架（1/2 类 LSA）</text>' +
            '<text x="186" y="132" text-anchor="middle" fill="#f8fafc" font-size="11.5">R1 ━━━ R2 ━━━ R3</text>' +
            '<text x="186" y="168" text-anchor="middle" fill="#cbd5e1" font-size="10.8">只记邻接与 Cost，不含 IPv6 地址</text>' +
            '<text x="186" y="220" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">🔒 稳定不变，免重算 SPF！</text>' +
            '<rect x="424" y="64" width="300" height="190" rx="12" fill="#1e293b" stroke="' + (isOspf8 ? "#f59e0b" : "#10b981") + '" stroke-width="2.4" />' +
            '<text x="574" y="92" text-anchor="middle" fill="' + (isOspf8 ? "#fde68a" : "#6ee7b7") + '" font-size="13" font-weight="700">' +
            (isOspf8 ? "层 2：8 类 Link-LSA（单链路）" : "层 2：9 类 Intra-Area-Prefix") + "</text>" +
            '<text x="574" y="136" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="11.2">' +
            (isOspf8 ? "FE80::1 + 接口前缀 (仅对端可见)" : "2001:DB8:10::/64 (本区域发布)") + "</text>" +
            '<text x="574" y="176" text-anchor="middle" fill="#cbd5e1" font-size="10.8">' +
            (isOspf8 ? "范围：仅当前一根网线，绝不泛洪" : "范围：本 OSPF 区域内所有路由器") + "</text>" +
            '<text x="574" y="220" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">✨ 拓扑与前缀彻底解耦！</text>' +
            '<text x="380" y="164" text-anchor="middle" fill="#38bdf8" font-size="22" font-weight="800">+</text>'
          : isIsisBad || isIsisMt
          ? '<rect x="30" y="98" width="136" height="82" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
            '<text x="98" y="132" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">📡 R1 (双栈)</text>' +
            '<text x="98" y="156" text-anchor="middle" fill="#93c5fd" font-size="10.5">v4 + v6</text>' +
            '<rect x="594" y="98" width="136" height="82" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="662" y="132" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🎯 R3 (目标)</text>' +
            '<text x="662" y="156" text-anchor="middle" fill="#6ee7b7" font-size="10.5">2001:DB8::/64</text>' +
            '<line x1="166" y1="118" x2="594" y2="118" stroke="' + (isIsisBad ? "#f43f5e" : "#38bdf8") + '" stroke-width="4" />' +
            '<rect x="278" y="72" width="204" height="32" rx="8" fill="' + (isIsisBad ? "#881337" : "#1e3a8a") + '" />' +
            '<text x="380" y="92" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' +
            (isIsisBad ? "🚨 仅开 IPv4! IPv6 被塞进黑洞!" : "🔵 上路：纯 IPv4 业务专线") + "</text>" +
            '<line x1="166" y1="160" x2="594" y2="160" stroke="' + (isIsisMt ? "#10b981" : "#475569") + '" stroke-width="' + (isIsisMt ? 4.2 : 2) + '" />' +
            '<rect x="278" y="172" width="204" height="32" rx="8" fill="' + (isIsisMt ? "#065f46" : "#1e293b") + '" />' +
            '<text x="380" y="192" text-anchor="middle" fill="#f8fafc" font-size="10.8" font-weight="700">' +
            (isIsisMt ? "🟢 MT 独立树：IPv6 丝滑绕行!" : "下路：双栈链路（未开 MT 用不上）") + "</text>"
          : '<rect x="24" y="64" width="166" height="176" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
            '<text x="107" y="128" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🏢 AS 65001</text>' +
            '<text x="107" y="154" text-anchor="middle" fill="#93c5fd" font-size="10.5">BGP4+ 边界</text>' +
            '<rect x="570" y="64" width="166" height="176" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="653" y="128" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🌍 AS 65002</text>' +
            '<text x="653" y="154" text-anchor="middle" fill="#6ee7b7" font-size="10.5">接收 IPv6 前缀</text>' +
            '<rect x="214" y="84" width="332" height="136" rx="14" fill="#0b1222" stroke="#f59e0b" stroke-width="2.4" />' +
            '<text x="380" y="112" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">📦 TCP 179 · BGP4+ Update 报文</text>' +
            '<text x="380" y="142" text-anchor="middle" fill="#6ee7b7" font-family="monospace" font-size="11">MP_REACH_NLRI: 2001:DB8:88::/48</text>' +
            '<text x="380" y="166" text-anchor="middle" fill="#93c5fd" font-family="monospace" font-size="10.5">Next_Hop: 2001:DB8:12::1</text>' +
            '<text x="380" y="194" text-anchor="middle" fill="#cbd5e1" font-size="10.2">撤销路由时走 MP_UNREACH_NLRI 退件箱</text>') +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 动态图解 2：viz-supervlan-qinq-snooping（Super-VLAN/MUX/QinQ/Snooping）
   * ======================================================================== */
  regViz("viz-supervlan-qinq-snooping", function (containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 4 步",
        shortLabel: "1. Super-VLAN 省IP",
        title: "💰 Super-VLAN 聚合：多个 Sub-VLAN 共用 1 个大网关 + Proxy ARP 互访",
        explain:
          "<strong>告别 IP 浪费：</strong>部门 A（Sub-VLAN 10）和部门 B（Sub-VLAN 20）只管隔离广播、不配独立网关，全部塞进 <code>Super-VLAN 100</code> 共用 <code>10.1.0.1/24</code> 网关，跨组互访由 <code>Proxy ARP</code> 代劳！"
      },
      {
        badge: "第 2 步 / 共 4 步",
        shortLabel: "2. MUX VLAN 隔离",
        title: "🏨 MUX VLAN：访客组 Separate 只能连主服务器，彼此之间绝不私聊！",
        explain:
          "<strong>免写几十条 ACL：</strong><code>Principal</code>（服务器）人人可访，<code>Group</code>（员工组）内部能聊，<code>Separate</code>（访客组）连同组隔壁手机都互不相通！"
      },
      {
        badge: "第 3 步 / 共 4 步",
        shortLabel: "3. QinQ 双层标签",
        title: "🎒 QinQ（802.1Q-in-802.1Q）：内层保部门标签，外层套运营商大麻袋！",
        explain:
          "<strong>跨城不撞号：</strong>企业内部带着 <code>C-VLAN 10</code> 进运营商城域网，运营商入口再给它套一层 <code>S-VLAN 200</code>，送到分部门口再撕掉外袋，内部几十个 VLAN 原样透传！"
      },
      {
        badge: "第 4 步 / 共 4 步",
        shortLabel: "4. Snooping 拦私接",
        title: "🛑 DHCP Snooping 信任口：私接家用小路由乱发假网关，当场击毙！",
        explain:
          "<strong>接入层安全铁三角：</strong>只有合法 DHCP 上行口设为 <code>Trusted</code>，员工工位口全为 <code>Untrusted</code>，私接小路由的假 Offer 包被秒丢，再配 <code>DAI + IPSG</code> 死锁 IP/MAC！"
      }
    ];

    function buildSvg(idx, step) {
      return (
        '<svg class="viz-svg" viewBox="0 0 760 278" role="img" aria-label="Super-VLAN、MUX VLAN、QinQ与DHCP Snooping图解">' +
        '<rect x="12" y="8" width="736" height="28" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5" />' +
        '<text x="380" y="27" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(step.title) + "</text>" +

        (idx === 0
          ? '<rect x="110" y="54" width="540" height="202" rx="14" fill="#0b1222" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="380" y="84" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">🏢 Super-VLAN 100（共用网关 VLANIF 100: 10.1.0.1/24 + Proxy ARP）</text>' +
            '<rect x="148" y="110" width="210" height="118" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
            '<text x="253" y="144" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">Sub-VLAN 10 (财务)</text>' +
            '<text x="253" y="172" text-anchor="middle" fill="#93c5fd" font-size="10.8">10.1.0.10 – .20 (无 VLANIF)</text>' +
            '<text x="253" y="200" text-anchor="middle" fill="#6ee7b7" font-size="10">✅ 省网关 IP，隔广播</text>' +
            '<rect x="402" y="110" width="210" height="118" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />' +
            '<text x="507" y="144" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">Sub-VLAN 20 (法务)</text>' +
            '<text x="507" y="172" text-anchor="middle" fill="#fcd34d" font-size="10.8">10.1.0.21 – .30 (无 VLANIF)</text>' +
            '<text x="507" y="200" text-anchor="middle" fill="#fde68a" font-size="10">✅ 互访走 Proxy ARP</text>'
          : idx === 1
          ? '<rect x="260" y="54" width="240" height="68" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.4" />' +
            '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">👑 主 VLAN (Principal)</text>' +
            '<text x="380" y="106" text-anchor="middle" fill="#6ee7b7" font-size="10.5">认证/打印服务器（人人可访）</text>' +
            '<rect x="54" y="162" width="290" height="92" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
            '<text x="199" y="192" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">👥 互通组 (Group VLAN)</text>' +
            '<text x="199" y="218" text-anchor="middle" fill="#e2e8f0" font-size="10.8">员工A ⇄ 员工B ✅ 组内互访 OK</text>' +
            '<text x="199" y="238" text-anchor="middle" fill="#6ee7b7" font-size="10">也可访问主 VLAN</text>' +
            '<rect x="416" y="162" width="290" height="92" rx="10" fill="#1e293b" stroke="#f43f5e" stroke-width="2.2" />' +
            '<text x="561" y="192" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="700">🚧 隔离组 (Separate VLAN)</text>' +
            '<text x="561" y="218" text-anchor="middle" fill="#fca5a5" font-size="10.8">访客1 ✕ 访客2 🛑 禁私聊!</text>' +
            '<text x="561" y="238" text-anchor="middle" fill="#6ee7b7" font-size="10">仅能访问主 VLAN 服务器</text>' +
            '<line x1="250" y1="162" x2="340" y2="122" stroke="#10b981" stroke-width="3" />' +
            '<line x1="510" y1="162" x2="420" y2="122" stroke="#10b981" stroke-width="3" />'
          : idx === 2
          ? '<rect x="52" y="96" width="656" height="122" rx="16" fill="#0b1222" stroke="#f59e0b" stroke-width="2.6" />' +
            '<text x="380" y="122" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">🎒 QinQ 以太网帧结构（穿过运营商城域网时不撞号）</text>' +
            '<rect x="78" y="140" width="110" height="54" rx="8" fill="#1e293b" stroke="#64748b" /><text x="133" y="171" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">DMAC/SMAC</text>' +
            '<rect x="196" y="140" width="144" height="54" rx="8" fill="#78350f" stroke="#f59e0b" stroke-width="2.2" /><text x="268" y="164" text-anchor="middle" fill="#fde68a" font-size="10.8" font-weight="700">外层 S-VLAN 200</text><text x="268" y="182" text-anchor="middle" fill="#fcd34d" font-size="9.5">运营商专线大麻袋</text>' +
            '<rect x="348" y="140" width="144" height="54" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.2" /><text x="420" y="164" text-anchor="middle" fill="#e0f2fe" font-size="10.8" font-weight="700">内层 C-VLAN 10</text><text x="420" y="182" text-anchor="middle" fill="#93c5fd" font-size="9.5">公司部门原标签</text>' +
            '<rect x="500" y="140" width="182" height="54" rx="8" fill="#064e3b" stroke="#10b981" /><text x="591" y="171" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="700">业务数据 Data + FCS</text>'
          : '<rect x="30" y="102" width="174" height="90" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
            '<text x="117" y="134" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">✅ 合法 DHCP 服务器</text>' +
            '<text x="117" y="162" text-anchor="middle" fill="#6ee7b7" font-size="10.5">Trusted 信任口放行!</text>' +
            '<rect x="280" y="86" width="200" height="122" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2.4" />' +
            '<text x="380" y="122" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ 接入交换机</text>' +
            '<text x="380" y="150" text-anchor="middle" fill="#93c5fd" font-size="10.5">DHCP Snooping 绑定表</text>' +
            '<text x="380" y="174" text-anchor="middle" fill="#fde68a" font-size="10.2">+ DAI 防 ARP 欺骗 + IPSG</text>' +
            '<rect x="556" y="102" width="174" height="90" rx="10" fill="#4c0519" stroke="#f43f5e" stroke-width="2.2" />' +
            '<text x="643" y="134" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">🚨 私接家用小路由</text>' +
            '<text x="643" y="162" text-anchor="middle" fill="#fda4af" font-size="10.5">Untrusted 丢弃假 Offer!</text>' +
            '<line x1="204" y1="147" x2="280" y2="147" stroke="#10b981" stroke-width="4" />' +
            '<line x1="480" y1="147" x2="556" y2="147" stroke="#f43f5e" stroke-width="4" stroke-dasharray="5 4" />' +
            '<circle cx="518" cy="147" r="14" fill="#e11d48" /><text x="518" y="152" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800">✕</text>') +
        "</svg>"
      );
    }

    bindStepVisualizer(containerEl, steps, buildSvg);
  });

  /* ========================================================================
   * 手把手实验 1：lab-dualstack-routing（OSPFv3 RID + IS-IS MT + BGP4+激活）
   * ======================================================================== */
  regLab("lab-dualstack-routing", function (containerEl, onAllMissionsDone) {
    var state = {
      ospfv3Rid: false,
      isisMt: false,
      bgp4Family: false,
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>双栈骨干网故障现场：</strong>① 纯 IPv6 路由器 OSPFv3 进程起不来；② IS-IS 共享拓扑把 IPv6 算进了纯 IPv4 链路黑洞；③ BGP4+ 邻居建成了却收不到一条 IPv6 路由。请逐一排雷！",
      missions: [
        { done: false, text: "给纯 IPv6 路由器手工配置 32 位 OSPFv3 Router-ID（1.1.1.1）。" },
        { done: false, text: "开启 IS-IS(IPv6) 多拓扑（MT），绕开纯 IPv4 链路黑洞。" },
        { done: false, text: "进入 BGP4+ ipv6-family unicast 视图激活对等体（peer enable）。" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.ospfv3Rid;
      state.missions[1].done = state.isisMt;
      state.missions[2].done = state.bgp4Family;
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var allOk = state.ospfv3Rid && state.isisMt && state.bgp4Family;
      return (
        '<svg class="viz-svg" viewBox="0 0 760 218" role="img" aria-label="双栈路由三大故障排雷状态图">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (allOk ? "#064e3b" : "#1e293b") + '" stroke="' + (allOk ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (allOk ? "🎉 双栈路由全线绿灯：OSPFv3 解耦 + IS-IS MT 无黑洞 + BGP4+ 跨 AS 全通！" : "📊 诊断：OSPFv3 " + (state.ospfv3Rid ? "✅" : "❌") + "  |  IS-IS MT " + (state.isisMt ? "✅" : "❌") + "  |  BGP4+ " + (state.bgp4Family ? "✅" : "❌")) +
        "</text>" +

        '<rect x="18" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.ospfv3Rid ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="134" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🧩 OSPFv3 进程</text>' +
        '<text x="134" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (state.ospfv3Rid ? "router-id 1.1.1.1 ✅" : "缺 32 位 router-id!") + "</text>" +
        '<rect x="30" y="138" width="208" height="38" rx="8" fill="' + (state.ospfv3Rid ? "#065f46" : "#881337") + '" />' +
        '<text x="134" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (state.ospfv3Rid ? "✅ 8/9 类 LSA 正常同步" : "❌ 进程无法启动") + "</text>" +

        '<rect x="264" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.isisMt ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🚄 IS-IS(IPv6)</text>' +
        '<text x="380" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (state.isisMt ? "多拓扑 MT 已启用 ✅" : "共享单拓扑（存在黑洞）") + "</text>" +
        '<rect x="276" y="138" width="208" height="38" rx="8" fill="' + (state.isisMt ? "#065f46" : "#78350f") + '" />' +
        '<text x="380" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (state.isisMt ? "✅ v4/v6 各自独立算路" : "⚠️ IPv6 掉入纯 v4 链路") + "</text>" +

        '<rect x="510" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.bgp4Family ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="626" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🌍 BGP4+ 地址族</text>' +
        '<text x="626" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (state.bgp4Family ? "ipv6-family 已 enable ✅" : "未在 ipv6-family 激活!") + "</text>" +
        '<rect x="522" y="138" width="208" height="38" rx="8" fill="' + (state.bgp4Family ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="626" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (state.bgp4Family ? "✅ MP_REACH_NLRI 通畅" : "⚠️ 收到 0 条 IPv6 路由") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为双栈 OSPFv3 + IS-IS MT + BGP4+ 关键命令参考",
        state.ospfv3Rid ? "[R1] ospfv3 1\n[R1-ospfv3-1] router-id 1.1.1.1" : "# [待配置] ospfv3 1 下必须指定 32 位 router-id",
        state.isisMt ? "[R1] isis 1\n[R1-isis-1] ipv6 enable topology ipv6   # ✅ 开启 IPv6 多拓扑 MT" : "# [待配置] ipv6 enable topology ipv6",
        state.bgp4Family ? "[R1] bgp 65001\n[R1-bgp] ipv6-family unicast\n[R1-bgp-af-ipv6] peer 2001:DB8:12::2 enable" : "# [待激活] 进入 ipv6-family unicast 执行 peer enable"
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
        "      <h4>① OSPFv3 Router-ID</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.ospfv3Rid ? " good" : " action") + '" data-act="rid">' +
        (state.ospfv3Rid ? "🧩 已配置 router-id 1.1.1.1 ✅" : "🧩 手工补配 router-id 1.1.1.1") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② IS-IS(IPv6) 多拓扑</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.isisMt ? " good" : " action") + '" data-act="mt">' +
        (state.isisMt ? "🚄 多拓扑 MT 已开启 ✅" : "🚄 开启 ipv6 enable topology ipv6") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ BGP4+ 地址族激活</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.bgp4Family ? " good" : " action") + '" data-act="bgp">' +
        (state.bgp4Family ? "🌍 ipv6-family 已激活 ✅" : "🌍 在 ipv6-family 下激活邻居") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为 OSPFv3 / IS-IS MT / BGP4+ 命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-act="rid"]', "click", function () {
        state.ospfv3Rid = !state.ospfv3Rid;
        state.feedbackTone = state.ospfv3Rid ? "ok" : "err";
        state.feedbackHtml = state.ospfv3Rid
          ? "✅ <strong>OSPFv3 启动成功！</strong>纯 IPv6 设备手工补上 32 位 <code>router-id 1.1.1.1</code> 后，8 类/9 类 LSA 顺利同步！"
          : "❌ 删除 router-id 后，纯 IPv6 设备上的 OSPFv3 进程立即无法启动。";
        checkCompletion(); render();
      });

      bindOne(containerEl, '[data-act="mt"]', "click", function () {
        state.isisMt = !state.isisMt;
        state.feedbackTone = state.isisMt ? "ok" : "warn";
        state.feedbackHtml = state.isisMt
          ? "✅ <strong>双栈黑洞消除！</strong>开启多拓扑 MT 后，IPv6 自动绕开未启 IPv6 的纯 IPv4 链路，各跑各的 SPF 树！"
          : "⚠️ 退回共享单拓扑，IPv6 又面临被算进纯 IPv4 链路丢包的风险。";
        checkCompletion(); render();
      });

      bindOne(containerEl, '[data-act="bgp"]', "click", function () {
        state.bgp4Family = !state.bgp4Family;
        state.feedbackTone = state.bgp4Family ? "ok" : "warn";
        state.feedbackHtml = state.bgp4Family
          ? "🌍 <strong>BGP4+ 开始传路由啦！</strong>进入 <code>ipv6-family unicast</code> 激活邻居后，<code>MP_REACH_NLRI</code> 顺利跨 AS 送达全球 IPv6 前缀！"
          : "⚠️ 未在 ipv6-family 下激活邻居，虽然 TCP Established 但一条 IPv6 路由也传不过去！";
        checkCompletion(); render();
      });
    }

    render();
  });

  /* ========================================================================
   * 手把手实验 2：lab-mux-qinq-ipsg（MUX VLAN + QinQ + Snooping/IPSG）
   * ======================================================================== */
  regLab("lab-mux-qinq-ipsg", function (containerEl, onAllMissionsDone) {
    var state = {
      guestRole: "group",    // "group" | "separate"
      qinqOn: false,
      snoopMode: "none",     // "none" | "trust-user" | "trust-uplink"
      cliOpen: false,
      allDoneFired: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>接入层加固实战：</strong>现在访客彼此能扫描对方电脑、总部与分部 VLAN 跨城撞号，且工位私接的小路由正在狂发假 DHCP！请完成 3 个任务。",
      missions: [
        { done: false, text: "把访客区改设为 MUX VLAN 的 Separate（隔离型从 VLAN），禁绝访客间私聊。" },
        { done: false, text: "启用 QinQ 双层 VLAN 标签，安全透传公司内部 VLAN 穿越城域网。" },
        { done: false, text: "启用 DHCP Snooping + IPSG，且仅将合法上行级联口设为 Trusted。" }
      ]
    };

    function checkCompletion() {
      state.missions[0].done = state.guestRole === "separate";
      state.missions[1].done = state.qinqOn;
      state.missions[2].done = state.snoopMode === "trust-uplink";
      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") onAllMissionsDone();
      }
    }

    function buildSvg() {
      var muxOk = state.guestRole === "separate";
      var snOk = state.snoopMode === "trust-uplink";
      return (
        '<svg class="viz-svg" viewBox="0 0 760 218" role="img" aria-label="MUX VLAN、QinQ与DHCP Snooping实验图">' +
        '<rect x="14" y="10" width="732" height="30" rx="8" fill="' + (muxOk && state.qinqOn && snOk ? "#064e3b" : "#1e293b") + '" stroke="' + (muxOk && state.qinqOn && snOk ? "#10b981" : "#334155") + '" stroke-width="1.5" />' +
        '<text x="380" y="30" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' +
        (muxOk && state.qinqOn && snOk ? "🎉 接入层铜墙铁壁：访客隔离 + QinQ 透传 + 私接小路由彻底封杀！" : "📊 体检：MUX 隔离 " + (muxOk ? "✅" : "⚠️") + "  |  QinQ " + (state.qinqOn ? "✅" : "⚠️") + "  |  Snooping/IPSG " + (snOk ? "✅" : "❌")) +
        "</text>" +

        '<rect x="18" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (muxOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="134" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🏨 访客 MUX 角色</text>' +
        '<text x="134" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (muxOk ? "Separate 隔离型从 VLAN" : "误设 Group (访客可互扫!)") + "</text>" +
        '<rect x="30" y="138" width="208" height="38" rx="8" fill="' + (muxOk ? "#065f46" : "#78350f") + '" />' +
        '<text x="134" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (muxOk ? "✅ 仅访主服务器, 禁互聊" : "⚠️ 访客间可互相攻击") + "</text>" +

        '<rect x="264" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (state.qinqOn ? "#10b981" : "#38bdf8") + '" stroke-width="2.2" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🎒 QinQ 双层标签</text>' +
        '<text x="380" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.5">' + (state.qinqOn ? "外层 S-VLAN 200 + 内层 C-VLAN" : "单层标签（城域网易撞号）") + "</text>" +
        '<rect x="276" y="138" width="208" height="38" rx="8" fill="' + (state.qinqOn ? "#065f46" : "#1e3a8a") + '" />' +
        '<text x="380" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">' + (state.qinqOn ? "✅ 内部 VLAN 透明跨城" : "⏳ 待开启 QinQ") + "</text>" +

        '<rect x="510" y="56" width="232" height="146" rx="10" fill="#1e293b" stroke="' + (snOk ? "#10b981" : "#f43f5e") + '" stroke-width="2.2" />' +
        '<text x="626" y="84" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🛡️ DHCP Snooping</text>' +
        '<text x="626" y="112" text-anchor="middle" fill="#cbd5e1" font-size="10.4">' +
        (snOk ? "仅上行合法口为 Trusted" : state.snoopMode === "trust-user" ? "错把工位口设为 Trusted!" : "未开启 Snooping") + "</text>" +
        '<rect x="522" y="138" width="208" height="38" rx="8" fill="' + (snOk ? "#065f46" : "#881337") + '" />' +
        '<text x="626" y="161" text-anchor="middle" fill="#f8fafc" font-size="10.4" font-weight="700">' + (snOk ? "✅ 假 DHCP 与伪造全封杀" : "🚨 私接小路由劫持全楼!") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      return [
        "# 华为接入交换机 MUX VLAN + QinQ + DHCP Snooping/IPSG 参考",
        "[SW] vlan 100\n[SW-vlan100] mux-vlan",
        state.guestRole === "separate"
          ? "[SW-vlan100] subordinate separate 20   # ✅ 隔离型从 VLAN"
          : "# [待优化] 访客区请设为 subordinate separate",
        state.qinqOn
          ? "[SW-GigabitEthernet0/0/1] port link-type dot1q-tunnel\n[SW-GigabitEthernet0/0/1] port default vlan 200   # ✅ QinQ 外层标签"
          : "# [待开启] port link-type dot1q-tunnel",
        state.snoopMode === "trust-uplink"
          ? "[SW] dhcp snooping enable\n[SW-GigabitEthernet0/0/24] dhcp snooping trusted   # ✅ 仅合法上行口信任\n[SW] user-bind static ... / ip source check user-bind enable"
          : "# [高危] 请开启 dhcp snooping 并仅信任合法上行口！"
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
        "      <h4>① 访客 MUX VLAN 角色</h4>" +
        '      <select data-ctrl="mux" aria-label="选择MUX VLAN角色">' +
        '        <option value="group"' + (state.guestRole === "group" ? " selected" : "") + ">Group（互通组，访客可互访）</option>" +
        '        <option value="separate"' + (state.guestRole === "separate" ? " selected" : "") + ">Separate（隔离组，禁互聊!）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>② QinQ 城域网透传</h4>" +
        '      <button type="button" class="lab-ctrl-btn' + (state.qinqOn ? " good" : " action") + '" data-act="qinq">' +
        (state.qinqOn ? "🎒 QinQ dot1q-tunnel 已开启 ✅" : "🎒 开启 QinQ 双层 VLAN 标签") +
        "</button>" +
        "    </div>" +
        '    <div class="lab-ctrl-card" style="display:flex;flex-direction:column;gap:8px;">' +
        "      <h4>③ DHCP Snooping 信任口</h4>" +
        '      <select data-ctrl="snoop" aria-label="选择Snooping信任口">' +
        '        <option value="none"' + (state.snoopMode === "none" ? " selected" : "") + ">未开启</option>" +
        '        <option value="trust-user"' + (state.snoopMode === "trust-user" ? " selected" : "") + ">错例：把员工工位口设为 Trusted</option>" +
        '        <option value="trust-uplink"' + (state.snoopMode === "trust-uplink" ? " selected" : "") + ">正确：仅合法 DHCP 上行口 Trusted</option>" +
        "      </select>" +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' + (state.feedbackTone ? " " + state.feedbackTone : "") + '">' + state.feedbackHtml + "</div>" +
        '<details class="cli-details"' + (state.cliOpen ? " open" : "") + ">" +
        "  <summary>👀 查看华为 MUX VLAN / QinQ / DHCP Snooping 命令对照</summary>" +
        '  <pre class="cli-pre">' + escapeHtml(buildCliText()) + "</pre>" +
        "</details>";

      bindOne(containerEl, '[data-ctrl="mux"]', "change", function (el) {
        state.guestRole = el.value;
        state.feedbackTone = el.value === "separate" ? "ok" : "warn";
        state.feedbackHtml = el.value === "separate"
          ? "✅ <strong>访客隔离成功！</strong><code>Separate VLAN</code> 内的访客只能访问主 VLAN 服务器，彼此间彻底隔绝！"
          : "⚠️ <code>Group</code> 互通组允许同组互相访问，访客之间存在被扫描攻击风险。";
        checkCompletion(); render();
      });

      bindOne(containerEl, '[data-act="qinq"]', "click", function () {
        state.qinqOn = !state.qinqOn;
        state.feedbackTone = state.qinqOn ? "ok" : "warn";
        state.feedbackHtml = state.qinqOn
          ? "🎒 <strong>QinQ 双层标签封装成功！</strong>企业内部 C-VLAN 被装进外层 S-VLAN 200 大麻袋，跨城域网零撞号透传！"
          : "⚠️ 关闭 QinQ 后，单层客户 VLAN 进入城域网容易与其他租户撞号冲突。";
        checkCompletion(); render();
      });

      bindOne(containerEl, '[data-ctrl="snoop"]', "change", function (el) {
        state.snoopMode = el.value;
        if (el.value === "trust-uplink") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>铁三角就位！</strong>合法上行口设为 <code>Trusted</code>，员工私接小路由的假 DHCP Offer 被当场丢弃，并联动 <code>DAI + IPSG</code> 死锁 IP/MAC！";
        } else if (el.value === "trust-user") {
          state.feedbackTone = "err";
          state.feedbackHtml = "🚨 <strong>信任口设反啦！</strong>把工位口设为 <code>Trusted</code> 等于放行私接小路由的假网关！请只信任合法 DHCP 上行级联口。";
        } else {
          state.feedbackTone = "warn";
          state.feedbackHtml = "⚠️ 未启用 DHCP Snooping，任何员工私接家用路由都能导致整层断网。";
        }
        checkCompletion(); render();
      });
    }

    render();
  });
})();
