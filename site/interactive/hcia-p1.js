/* 数通小白成长营 — 阶段一 HCIA 批量补充互动组件 (Batch A: IP 互联 & 以太交换) */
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
   * 图解 A1：viz-subnet-vlan-dhcp（子网切块 + DORA 四步 + VLANIF + IPv6 缩写）
   * ======================================================================== */
  function mountVizSubnetVlanDhcp(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. /26 子网切块",
        explain:
          "<strong>按需切蛋糕（VLSM 子网划分）：</strong>手里有一个 <code>192.168.10.0/24</code>（256 个地址），借用 <strong>2 位</strong>当子网号变成 <code>/26</code>（掩码 <code>.192</code>），步长 <code>256 - 192 = 64</code>。立刻切成 4 个互不打架的部门网段，每块掐头（网络号）去尾（广播号）剩 <strong>62 个可用 IP</strong>，装 50 人刚刚好！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. DHCP 寻租 (D/O)",
        explain:
          "<strong>DORA 前两步（Discover 广播 → Offer 报价）：</strong>新电脑刚插网线没有 IP，只好用 <code>0.0.0.0</code> 向全网大喊 <strong>Discover</strong>：“谁能发我个 IP？”。DHCP 服务器立刻从地址池挑出空号 <code>192.168.10.10</code>，回复 <strong>Offer</strong> 报价单（附带掩码 <code>/26</code> 与网关 <code>.1</code>）。"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. DHCP 确认 (R/A)",
        explain:
          "<strong>DORA 后两步（Request 广播 → Ack 盖章）：</strong>电脑依然用<strong>广播</strong>喊出 <strong>Request</strong>：“大家听好了，我选用这台服务器给的 <code>192.168.10.10</code>！”，好让其他候选 DHCP 服务器把预留空号收回。服务器回 <strong>Ack</strong> 正式盖章生效，租期走到 50% 自动续租！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. VLANIF 跨网段",
        explain:
          "<strong>三层交换机 VLANIF 搭高速内梯：</strong>财务 PC（<code>VLAN 10 · 10.10/26</code>）想访问研发服务器（<code>VLAN 20 · 10.70/26</code>）。两块子网互不相识，PC 先把包发给本区网关 <strong><code>Vlanif 10 (10.1)</code></strong>，三层交换机芯片内部极速查路由表，直接从 <strong><code>Vlanif 20 (10.65)</code></strong> 转交给研发服务器！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. IPv6 缩写两铁律",
        explain:
          "<strong>128 位超长 IPv6 两步瘦身：</strong>① 每一组<strong>最前面的 0</strong> 可以去掉（<code>0DB8→DB8</code>，<code>0010→10</code>，末尾 0 不能去！）；② 最长连续全 0 组压成一个 <strong><code>::</code></strong>（<strong>全地址只能用一次！</strong>），瞬间从 39 字符缩成 <code>2001:DB8::10:0:1</code>！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="192.168.10.0/24 切分为四个 /26 子网示意图">' +
          '<rect x="16" y="14" width="728" height="46" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />' +
          '<text x="380" y="34" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">原始整块大蛋糕：192.168.10.0/24（共 256 个地址 · .0 ~ .255）</text>' +
          '<text x="380" y="51" text-anchor="middle" fill="#93c5fd" font-size="11">借用 2 位主机位变为 /26（掩码 255.255.255.192）→ 步长 = 256 − 192 = 64 → 切成 4 个等大部门子网</text>' +

          /* 切割箭头 */
          '<line x1="110" y1="62" x2="104" y2="92" stroke="#38bdf8" stroke-width="2" />' +
          '<line x1="290" y1="62" x2="288" y2="92" stroke="#10b981" stroke-width="2" />' +
          '<line x1="470" y1="62" x2="472" y2="92" stroke="#f59e0b" stroke-width="2" />' +
          '<line x1="650" y1="62" x2="656" y2="92" stroke="#8b5cf6" stroke-width="2" />' +

          /* 子网 1 */
          '<rect x="16" y="96" width="172" height="122" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="102" y="119" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="700">VLAN 10 · 财务部</text>' +
          '<text x="102" y="140" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="700">192.168.10.0/26</text>' +
          '<text x="102" y="162" text-anchor="middle" fill="#f8fafc" font-size="10.8">可用: .1 ~ .62（62台）</text>' +
          '<text x="102" y="181" text-anchor="middle" fill="#fde68a" font-size="10.5">网关: .1 | 广播: .63</text>' +
          '<text x="102" y="203" text-anchor="middle" fill="#a7f3d0" font-size="10">✅ 50 人财务部刚刚好</text>' +

          /* 子网 2 */
          '<rect x="201" y="96" width="172" height="122" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="287" y="119" text-anchor="middle" fill="#d1fae5" font-size="13" font-weight="700">VLAN 20 · 研发部</text>' +
          '<text x="287" y="140" text-anchor="middle" fill="#34d399" font-size="12" font-weight="700">192.168.10.64/26</text>' +
          '<text x="287" y="162" text-anchor="middle" fill="#f8fafc" font-size="10.8">可用: .65 ~ .126（62台）</text>' +
          '<text x="287" y="181" text-anchor="middle" fill="#fde68a" font-size="10.5">网关: .65 | 广播: .127</text>' +
          '<text x="287" y="203" text-anchor="middle" fill="#a7f3d0" font-size="10">✅ 50 人研发部刚刚好</text>' +

          /* 子网 3 */
          '<rect x="386" y="96" width="172" height="122" rx="11" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="472" y="119" text-anchor="middle" fill="#fef3c7" font-size="13" font-weight="700">VLAN 30 · 办公预留</text>' +
          '<text x="472" y="140" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="700">192.168.10.128/26</text>' +
          '<text x="472" y="162" text-anchor="middle" fill="#f8fafc" font-size="10.8">可用: .129 ~ .190（62台）</text>' +
          '<text x="472" y="181" text-anchor="middle" fill="#fde68a" font-size="10.5">网络: .128 | 广播: .191</text>' +
          '<text x="472" y="203" text-anchor="middle" fill="#cbd5e1" font-size="10">📦 可继续切成两块 /27</text>' +

          /* 子网 4 */
          '<rect x="571" y="96" width="173" height="122" rx="11" fill="#2e1065" stroke="#8b5cf6" stroke-width="2" />' +
          '<text x="657" y="119" text-anchor="middle" fill="#ede9fe" font-size="13" font-weight="700">VLAN 40 · 访客Wi-Fi</text>' +
          '<text x="657" y="140" text-anchor="middle" fill="#c4b5fd" font-size="12" font-weight="700">192.168.10.192/26</text>' +
          '<text x="657" y="162" text-anchor="middle" fill="#f8fafc" font-size="10.8">可用: .193 ~ .254（62台）</text>' +
          '<text x="657" y="181" text-anchor="middle" fill="#fde68a" font-size="10.5">网络: .192 | 广播: .255</text>' +
          '<text x="657" y="203" text-anchor="middle" fill="#cbd5e1" font-size="10">🔒 隔离防蹭网</text>' +

          '<rect x="16" y="232" width="728" height="28" rx="8" fill="#111827" stroke="#334155" />' +
          '<text x="380" y="250" text-anchor="middle" fill="#e2e8f0" font-size="11.2">💡 黄金公式：可用主机数 = 2^(32−掩码位) − 2（头一个「网络号」和最后一个「广播号」不能分给电脑用！）</text>' +
          "</svg>"
        );
      }

      if (idx === 1 || idx === 2) {
        var stepDO = idx === 1;
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="DHCP DORA 四步自动领地址流程图">' +
          /* 左列 新电脑 */
          '<rect x="34" y="24" width="166" height="54" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="117" y="47" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 新电脑 (客户端)</text>' +
          '<text x="117" y="65" text-anchor="middle" fill="#93c5fd" font-size="10.5">' + (stepDO ? "当前 IP: 0.0.0.0 (裸机)" : "确认接收: 192.168.10.10") + "</text>" +
          '<line x1="117" y1="78" x2="117" y2="252" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

          /* 中列 DHCP 1 */
          '<rect x="314" y="24" width="180" height="54" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2" />' +
          '<text x="404" y="47" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ DHCP 服务器 #1</text>' +
          '<text x="404" y="65" text-anchor="middle" fill="#6ee7b7" font-size="10.5">地址池: .10 ~ .62 (192.168.10.1)</text>' +
          '<line x1="404" y1="78" x2="404" y2="252" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

          /* 右列 备用 DHCP 2 */
          '<rect x="556" y="24" width="170" height="54" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />' +
          '<text x="641" y="47" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🖥️ DHCP 服务器 #2</text>' +
          '<text x="641" y="65" text-anchor="middle" fill="#fcd34d" font-size="10.5">(用来演示为何 R 要广播)</text>' +
          '<line x1="641" y1="78" x2="641" y2="252" stroke="#334155" stroke-width="2" stroke-dasharray="5 4" />' +

          /* ① Discover */
          '<line x1="117" y1="106" x2="635" y2="106" stroke="' + (stepDO ? "#38bdf8" : "#475569") + '" stroke-width="' + (stepDO ? 3.5 : 1.5) + '" />' +
          '<rect x="190" y="91" width="290" height="24" rx="12" fill="' + (stepDO ? "#0c4a6e" : "#1e293b") + '" stroke="' + (stepDO ? "#38bdf8" : "#475569") + '" />' +
          '<text x="335" y="107" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">① Discover (广播)：“谁有空 IP 分我一个？”</text>' +

          /* ② Offer */
          '<line x1="404" y1="146" x2="123" y2="146" stroke="' + (stepDO ? "#10b981" : "#475569") + '" stroke-width="' + (stepDO ? 3.5 : 1.5) + '" />' +
          '<rect x="148" y="131" width="234" height="24" rx="12" fill="' + (stepDO ? "#064e3b" : "#1e293b") + '" stroke="' + (stepDO ? "#10b981" : "#475569") + '" />' +
          '<text x="265" y="147" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">② Offer：“我这有 .10/26 网关 .1！”</text>' +

          /* ③ Request */
          '<line x1="117" y1="188" x2="635" y2="188" stroke="' + (!stepDO ? "#f59e0b" : "#475569") + '" stroke-width="' + (!stepDO ? 3.5 : 1.5) + '" />' +
          '<rect x="180" y="173" width="340" height="24" rx="12" fill="' + (!stepDO ? "#451a03" : "#1e293b") + '" stroke="' + (!stepDO ? "#f59e0b" : "#475569") + '" />' +
          '<text x="350" y="189" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="700">③ Request (广播)：“我选 #1 的 .10，#2 请收回！”</text>' +

          /* ④ Ack */
          '<line x1="404" y1="229" x2="123" y2="229" stroke="' + (!stepDO ? "#10b981" : "#475569") + '" stroke-width="' + (!stepDO ? 3.5 : 1.5) + '" />' +
          '<rect x="144" y="214" width="242" height="24" rx="12" fill="' + (!stepDO ? "#064e3b" : "#1e293b") + '" stroke="' + (!stepDO ? "#10b981" : "#475569") + '" />' +
          '<text x="265" y="230" text-anchor="middle" fill="#d1fae5" font-size="11" font-weight="700">④ Ack：“成交！租期 24 小时，祝上网愉快”</text>' +
          (!stepDO
            ? '<rect x="556" y="210" width="170" height="28" rx="8" fill="#1e293b" stroke="#f59e0b" />' +
              '<text x="641" y="228" text-anchor="middle" fill="#fcd34d" font-size="10.5">收到广播 → 回收预留号</text>'
            : "") +
          "</svg>"
        );
      }

      if (idx === 3) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="三层交换机 VLANIF 虚接口实现跨 VLAN 通信">' +
          '<rect x="20" y="22" width="214" height="226" rx="12" fill="#0b1325" stroke="#38bdf8" stroke-dasharray="5 4" />' +
          '<text x="127" y="44" text-anchor="middle" fill="#93c5fd" font-size="12" font-weight="700">VLAN 10 · 财务部</text>' +
          '<rect x="38" y="88" width="178" height="92" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="127" y="114" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 财务 PC</text>' +
          '<text x="127" y="136" text-anchor="middle" fill="#93c5fd" font-size="11.2">IP: 192.168.10.10/26</text>' +
          '<text x="127" y="156" text-anchor="middle" fill="#fde68a" font-size="10.8">网关: 192.168.10.1</text>' +
          '<text x="127" y="218" text-anchor="middle" fill="#cbd5e1" font-size="10.5">① 目标在 .64 网段 → 找网关</text>' +

          '<line x1="216" y1="134" x2="274" y2="134" stroke="#38bdf8" stroke-width="4" />' +

          /* 三层交换机 */
          '<rect x="274" y="42" width="212" height="190" rx="14" fill="#1e293b" stroke="#f59e0b" stroke-width="2.6" />' +
          '<text x="380" y="68" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🏢 三层核心交换机</text>' +
          '<rect x="292" y="84" width="176" height="44" rx="8" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="103" text-anchor="middle" fill="#e0f2fe" font-size="11.2" font-weight="700">Vlanif 10 (虚接口)</text>' +
          '<text x="380" y="119" text-anchor="middle" fill="#93c5fd" font-size="10.5">192.168.10.1/26</text>' +

          '<line x1="380" y1="128" x2="380" y2="152" stroke="#f59e0b" stroke-width="3.5" />' +
          '<text x="380" y="144" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="700">② 内部硬件直转</text>' +

          '<rect x="292" y="152" width="176" height="44" rx="8" fill="#064e3b" stroke="#10b981" />' +
          '<text x="380" y="171" text-anchor="middle" fill="#d1fae5" font-size="11.2" font-weight="700">Vlanif 20 (虚接口)</text>' +
          '<text x="380" y="187" text-anchor="middle" fill="#6ee7b7" font-size="10.5">192.168.10.65/26</text>' +
          '<text x="380" y="218" text-anchor="middle" fill="#cbd5e1" font-size="10">不用再外挂单臂路由挤一根线!</text>' +

          '<line x1="486" y1="134" x2="544" y2="134" stroke="#10b981" stroke-width="4" />' +

          '<rect x="526" y="22" width="214" height="226" rx="12" fill="#0b1325" stroke="#10b981" stroke-dasharray="5 4" />' +
          '<text x="633" y="44" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="700">VLAN 20 · 研发部</text>' +
          '<rect x="544" y="88" width="178" height="92" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="633" y="114" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ 研发服务器</text>' +
          '<text x="633" y="136" text-anchor="middle" fill="#6ee7b7" font-size="11.2">IP: 192.168.10.70/26</text>' +
          '<text x="633" y="156" text-anchor="middle" fill="#fde68a" font-size="10.8">网关: 192.168.10.65</text>' +
          '<text x="633" y="218" text-anchor="middle" fill="#a7f3d0" font-size="10.5">③ 成功签收 · 毫秒直达!</text>' +
          "</svg>"
        );
      }

      /* Step 5: IPv6 abbreviation */
      return (
        '<svg class="viz-svg" viewBox="0 0 760 272" role="img" aria-label="IPv6 地址两步缩写规则图解">' +
        '<rect x="24" y="18" width="712" height="58" rx="11" fill="#1e293b" stroke="#8b5cf6" stroke-width="2" />' +
        '<text x="380" y="38" text-anchor="middle" fill="#c4b5fd" font-size="11.5" font-weight="700">原始完整 128 位 IPv6 地址（共 8 组十六进制）</text>' +
        '<text x="380" y="62" text-anchor="middle" fill="#f8fafc" font-size="17" font-weight="700" font-family="ui-monospace, monospace">2001 : 0DB8 : 0000 : 0000 : 0000 : 0010 : 0000 : 0001</text>' +

        '<text x="380" y="96" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="700">↓ 铁律 1：删掉每一组“最前面”的 0（末尾 0 绝不能删！）</text>' +

        '<rect x="64" y="106" width="632" height="52" rx="11" fill="#172554" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="380" y="138" text-anchor="middle" fill="#e0f2fe" font-size="17" font-weight="700" font-family="ui-monospace, monospace">2001 : DB8 : 0 : 0 : 0 : 10 : 0 : 1</text>' +

        '<text x="380" y="178" text-anchor="middle" fill="#34d399" font-size="12" font-weight="700">↓ 铁律 2：挑最长一段连续全 0 压成一个 ::（全程只能用一次！）</text>' +

        '<rect x="130" y="188" width="500" height="54" rx="12" fill="#064e3b" stroke="#10b981" stroke-width="2.5" />' +
        '<text x="380" y="218" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="800" font-family="ui-monospace, monospace">2001:DB8::10:0:1</text>' +
        '<text x="380" y="235" text-anchor="middle" fill="#a7f3d0" font-size="10.5">✅ 最简合法形式！右边单个 :0: 保留（写成 ::10::1 会歧义报错！）</text>' +

        '<rect x="24" y="248" width="712" height="20" rx="6" fill="#450a0a" />' +
        '<text x="380" y="262" text-anchor="middle" fill="#fca5a5" font-size="10.5">❌ 常见错误示范：2001:DB8::10::1（用了两次 ::） / 2001:DB8::1:0:1（错把 0010 的末尾 0 删了）</text>' +
        "</svg>"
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
          if (current < steps.length - 1) {
            current += 1;
            render();
          }
        });
      }
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () {
          current = parseInt(b.getAttribute("data-step"), 10);
          render();
        });
      });
    }

    render();
  }

  /* ========================================================================
   * 实验 A1：lab-subnet-vlan-dhcp（子网规划 + VLANIF/DHCP + IPv6 缩写体检）
   * ======================================================================== */
  function mountLabSubnetVlanDhcp(containerEl, onAllMissionsDone) {
    var state = {
      mask: "/27",
      gwMode: "none",
      dhcpMode: "static",
      ipv6Pick: "none",
      tested: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>新分公司开网啦！</strong>请为 50 人财务部（VLAN 10）和 50 人研发部（VLAN 20）选对子网掩码、跨 VLAN 网关、DHCP 模式和 IPv6 缩写，然后点「🚀 仿真验证」查看诊断！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "从 192.168.10.0/24 选出刚好满足 50 人且不浪费的子网掩码（/26）。" },
        { done: false, text: "配置正确的跨 VLAN 网关（VLANIF 或完整单臂路由）并开启正确 DHCP 地址池，点击仿真验证互通。" },
        { done: false, text: "正确选出 2001:0DB8:0000:0000:0000:0010:0000:0001 的最简合法 IPv6 缩写。" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.mask === "/26";
      var gwGood = state.gwMode === "vlanif" || state.gwMode === "roas-ok";
      state.missions[1].done = state.tested && state.mask === "/26" && gwGood && state.dhcpMode === "ok";
      state.missions[2].done = state.ipv6Pick === "2001:DB8::10:0:1";

      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var maskColor = state.mask === "/26" ? "#10b981" : state.mask === "/27" ? "#ef4444" : "#f59e0b";
      var gwGood = state.gwMode === "vlanif" || state.gwMode === "roas-ok";
      var gwLabel =
        state.gwMode === "none"
          ? "未配三层网关 ❌"
          : state.gwMode === "roas-bad"
          ? "单臂路由漏配 dot1q ❌"
          : state.gwMode === "roas-ok"
          ? "单臂路由 (.10/.20) ✅"
          : "VLANIF 10 / 20 ✅";
      var dhcpLabel =
        state.dhcpMode === "static"
          ? "手工逐台填 IP"
          : state.dhcpMode === "bad-gw"
          ? "DHCP 下发错误网关 .254 ❌"
          : "DHCP 自动下发 (.1/.65) ✅";

      var capText =
        state.mask === "/27"
          ? "可用 30 台 (<50 爆满!)"
          : state.mask === "/26"
          ? "可用 62 台 (正好!)"
          : state.mask === "/25"
          ? "可用 126 台 (略浪费)"
          : "可用 254 台 (极度浪费)";

      var linkColor = gwGood && state.dhcpMode === "ok" && state.mask === "/26" ? "#10b981" : "#475569";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 220" role="img" aria-label="子网规划与 VLANIF 及 DHCP 实时状态拓扑">' +
        '<rect x="16" y="14" width="728" height="28" rx="8" fill="#1e293b" stroke="' + maskColor + '" stroke-width="1.5" />' +
        '<text x="380" y="32" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">当前掩码 ' + escapeHtml(state.mask) + "：" + escapeHtml(capText) + "  |  网关：" + escapeHtml(gwLabel) + "  |  发地址：" + escapeHtml(dhcpLabel) + "</text>" +

        '<rect x="28" y="64" width="194" height="132" rx="11" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="125" y="90" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">💻 财务部 (VLAN 10)</text>' +
        '<text x="125" y="114" text-anchor="middle" fill="#bae6fd" font-size="11">需求: 50 台办公电脑</text>' +
        '<text x="125" y="138" text-anchor="middle" fill="' + maskColor + '" font-size="11" font-weight="700">' + (state.mask === "/26" ? "192.168.10.0/26" : "掩码待调整 " + state.mask) + "</text>" +
        '<text x="125" y="164" text-anchor="middle" fill="#e2e8f0" font-size="10.5">' + (state.dhcpMode === "ok" ? "DHCP ✅ 自动领 .10" : state.dhcpMode === "bad-gw" ? "网关拿到 .254 ❌" : "等待手动/自动配 IP") + "</text>" +

        '<line x1="222" y1="130" x2="276" y2="130" stroke="' + linkColor + '" stroke-width="' + (gwGood ? 4 : 2.5) + '" />' +

        '<rect x="276" y="58" width="208" height="144" rx="12" fill="#1e293b" stroke="' + (gwGood ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="84" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 核心交换 / 网关</text>' +
        '<text x="380" y="110" text-anchor="middle" fill="' + (gwGood ? "#6ee7b7" : "#fcd34d") + '" font-size="11" font-weight="700">' + escapeHtml(gwLabel) + "</text>" +
        '<text x="380" y="136" text-anchor="middle" fill="#cbd5e1" font-size="10.5">VLAN 10 网关: 192.168.10.1</text>' +
        '<text x="380" y="156" text-anchor="middle" fill="#cbd5e1" font-size="10.5">VLAN 20 网关: 192.168.10.65</text>' +
        '<text x="380" y="180" text-anchor="middle" fill="' + (state.dhcpMode === "ok" ? "#6ee7b7" : "#94a3b8") + '" font-size="10.5">DHCP Server: ' + (state.dhcpMode === "ok" ? "运行中 ✅" : state.dhcpMode === "bad-gw" ? "参数异常 ⚠️" : "未开启") + "</text>" +

        '<line x1="484" y1="130" x2="538" y2="130" stroke="' + linkColor + '" stroke-width="' + (gwGood ? 4 : 2.5) + '" />' +

        '<rect x="538" y="64" width="194" height="132" rx="11" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
        '<text x="635" y="90" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🖥️ 研发部 (VLAN 20)</text>' +
        '<text x="635" y="114" text-anchor="middle" fill="#a7f3d0" font-size="11">需求: 50 台研发主机</text>' +
        '<text x="635" y="138" text-anchor="middle" fill="' + maskColor + '" font-size="11" font-weight="700">' + (state.mask === "/26" ? "192.168.10.64/26" : "掩码待调整 " + state.mask) + "</text>" +
        '<text x="635" y="164" text-anchor="middle" fill="#e2e8f0" font-size="10.5">' + (state.ipv6Pick === "2001:DB8::10:0:1" ? "IPv6 ✅ 2001:DB8::10:0:1" : "IPv6 待核对") + "</text>" +
        "</svg>"
      );
    }

    function buildCliText() {
      var gwCli =
        state.gwMode === "vlanif"
          ? "interface Vlanif10\n ip address 192.168.10.1 255.255.255.192\n dhcp select global\n#\ninterface Vlanif20\n ip address 192.168.10.65 255.255.255.192\n dhcp select global"
          : state.gwMode === "roas-ok"
          ? "interface GigabitEthernet0/0/1.10\n dot1q termination vid 10\n ip address 192.168.10.1 255.255.255.192\n arp broadcast enable\n#\ninterface GigabitEthernet0/0/1.20\n dot1q termination vid 20\n ip address 192.168.10.65 255.255.255.192\n arp broadcast enable"
          : state.gwMode === "roas-bad"
          ? "interface GigabitEthernet0/0/1.10\n # 漏了 dot1q termination vid 10 和 arp broadcast enable!\n ip address 192.168.10.1 255.255.255.192"
          : "# 当前尚未配置 VLAN 10 / 20 的三层网关接口";

      var poolGw = state.dhcpMode === "bad-gw" ? "192.168.10.254  # ❌ 错误网关!" : "192.168.10.1";
      var dhcpCli =
        state.dhcpMode === "static"
          ? "# 当前未开启 DHCP（需要给 100 台电脑手工填 IP）"
          : "dhcp enable\nip pool vlan10\n gateway-list " + poolGw + "\n network 192.168.10.0 mask 255.255.255.192\n dns-list 223.5.5.5";

      return (
        "# 华为 YunShan OS / VRP 园区子网、VLANIF 与 DHCP 核心配置\n" +
        "<Huawei> system-view\n" +
        "vlan batch 10 20\n#\n" +
        gwCli + "\n#\n" +
        dhcpCli + "\n#\n" +
        "# 接口启用 IPv6 示例：\n" +
        "ipv6\n" +
        "interface Vlanif20\n" +
        " ipv6 enable\n" +
        " ipv6 address 2001:DB8::10:0:1/64"
      );
    }

    function runSimulation() {
      state.tested = true;
      if (state.mask === "/27") {
        state.feedbackTone = "err";
        state.feedbackHtml =
          "❌ <strong>地址不够分了！</strong><code>/27</code>（<code>.224</code>）只有 5 位主机位，可用 IP 为 <code>2^5 - 2 = 30</code> 台。财务部有 50 人，第 31 台电脑开机直接拿不到地址！提示：试试把主机位多留 1 位（<code>/26</code>）。";
      } else if (state.mask === "/24" || state.mask === "/25") {
        state.feedbackTone = "warn";
        state.feedbackHtml =
          "⚠️ <strong>虽然够用，但切得太大浪费了！</strong><code>" +
          escapeHtml(state.mask) +
          "</code> 的容量远超 50 人，而且按 <code>192.168.10.0/24</code> 规划根本切不出 4 个部门网段。试试 <code>/26</code>（62 台可用），刚刚好！";
      } else if (state.gwMode === "none") {
        state.feedbackTone = "err";
        state.feedbackHtml =
          "❌ <strong>子网划分对了，但跨 VLAN 不通！</strong>财务（VLAN 10）和研发（VLAN 20）被二层隔离了，没有三层网关就像两间没开门的办公室。请选择「三层交换机 VLANIF 10/20」或「单臂路由（完整配置）」。";
      } else if (state.gwMode === "roas-bad") {
        state.feedbackTone = "err";
        state.feedbackHtml =
          "❌ <strong>单臂路由子接口不认 VLAN 标签！</strong>漏配了 <code>dot1q termination vid</code>（不知道该撕哪张标签）和 <code>arp broadcast enable</code>，路由器直接把带标签的数据帧丢掉了！";
      } else if (state.dhcpMode === "static") {
        state.feedbackTone = "warn";
        state.feedbackHtml =
          "⚠️ <strong>手工填 IP 太容易撞号啦！</strong>100 台电脑建议开启「DHCP 自动下发」，让 DORA 四步曲替你自动发 IP、掩码和网关。";
      } else if (state.dhcpMode === "bad-gw") {
        state.feedbackTone = "err";
        state.feedbackHtml =
          "❌ <strong>DHCP 拿到了 IP，但跨 VLAN Ping 超时！</strong>看 CLI 发现 <code>gateway-list</code> 错配成了 <code>192.168.10.254</code>（不在 <code>.0/26</code> 网段里，连自家网关大门都摸不到！），请改为正确网关。";
      } else {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>仿真全通！</strong>财务 PC 通过 DORA 自动领到 <code>192.168.10.10/26</code>（网关 <code>.1</code>），经 " +
          (state.gwMode === "vlanif" ? "三层交换机 <code>Vlanif 10 → Vlanif 20</code>" : "单臂路由子接口 <code>G0/0/1.10 → .20</code>") +
          " 顺畅访问研发服务器 <code>192.168.10.70/26</code>，0% 丢包！";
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
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        "      <h4>① 部门子网掩码（每部 50 人）</h4>" +
        '      <select data-ctrl="mask">' +
        '        <option value="/24"' + (state.mask === "/24" ? " selected" : "") + ">/24 (255.255.255.0 · 254台)</option>" +
        '        <option value="/25"' + (state.mask === "/25" ? " selected" : "") + ">/25 (255.255.255.128 · 126台)</option>" +
        '        <option value="/26"' + (state.mask === "/26" ? " selected" : "") + ">/26 (255.255.255.192 · 62台)</option>" +
        '        <option value="/27"' + (state.mask === "/27" ? " selected" : "") + ">/27 (255.255.255.224 · 30台)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 跨 VLAN 网关方案</h4>" +
        '      <select data-ctrl="gw">' +
        '        <option value="none"' + (state.gwMode === "none" ? " selected" : "") + ">暂不配置三层网关</option>" +
        '        <option value="roas-bad"' + (state.gwMode === "roas-bad" ? " selected" : "") + ">单臂路由（漏配 dot1q）</option>" +
        '        <option value="roas-ok"' + (state.gwMode === "roas-ok" ? " selected" : "") + ">单臂路由（G0/0/1.10/.20 完整）</option>" +
        '        <option value="vlanif"' + (state.gwMode === "vlanif" ? " selected" : "") + ">三层交换机 VLANIF 10/20 (推荐)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>③ DHCP 地址分配</h4>" +
        '      <select data-ctrl="dhcp">' +
        '        <option value="static"' + (state.dhcpMode === "static" ? " selected" : "") + ">手工逐台填写 IP</option>" +
        '        <option value="bad-gw"' + (state.dhcpMode === "bad-gw" ? " selected" : "") + ">DHCP 池（错配网关 .254）</option>" +
        '        <option value="ok"' + (state.dhcpMode === "ok" ? " selected" : "") + ">DHCP 池（正确下发 .1/.65）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>④ IPv6 缩写核对</h4>" +
        '      <select data-ctrl="ipv6">' +
        '        <option value="none"' + (state.ipv6Pick === "none" ? " selected" : "") + ">缩略 2001:0DB8:0000:0000:0000:0010:0000:0001</option>" +
        '        <option value="2001:DB8::10::1"' + (state.ipv6Pick === "2001:DB8::10::1" ? " selected" : "") + ">2001:DB8::10::1</option>" +
        '        <option value="2001:DB8::1:0:1"' + (state.ipv6Pick === "2001:DB8::1:0:1" ? " selected" : "") + ">2001:DB8::1:0:1</option>" +
        '        <option value="2001:DB8::10:0:1"' + (state.ipv6Pick === "2001:DB8::10:0:1" ? " selected" : "") + ">2001:DB8::10:0:1</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="run">🚀 仿真验证：领 IP 并跨 VLAN 互通</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' +
        (state.feedbackTone ? " " + state.feedbackTone : "") +
        '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' +
        (state.cliOpen ? " open" : "") +
        ">" +
        "  <summary>👀 展开查看当前配置对应的华为 YunShan OS / VRP 命令</summary>" +
        '  <pre class="cli-pre">' +
        escapeHtml(buildCliText()) +
        "</pre>" +
        "</details>";

      containerEl.querySelector('[data-ctrl="mask"]').addEventListener("change", function (e) {
        state.mask = e.target.value;
        state.tested = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="gw"]').addEventListener("change", function (e) {
        state.gwMode = e.target.value;
        state.tested = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="dhcp"]').addEventListener("change", function (e) {
        state.dhcpMode = e.target.value;
        state.tested = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="ipv6"]').addEventListener("change", function (e) {
        state.ipv6Pick = e.target.value;
        if (state.ipv6Pick === "2001:DB8::10::1") {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>IPv6 报错：</strong><code>::</code> 在同一个地址里只能用<strong>一次</strong>！用了两次电脑不知道两边各该补几组 0。";
        } else if (state.ipv6Pick === "2001:DB8::1:0:1") {
          state.feedbackTone = "err";
          state.feedbackHtml = "❌ <strong>IPv6 缩写错误：</strong>只能删掉每组<strong>前面</strong>的 0，<code>0010</code> 末尾那个 0 绝对不能删，否则就变成 <code>0001</code> 了！";
        } else if (state.ipv6Pick === "2001:DB8::10:0:1") {
          state.feedbackTone = "ok";
          state.feedbackHtml = "✅ <strong>IPv6 缩写完全正确！</strong>前导 0 全去掉，且只把最长的 3 组连续全 0 压成了一次 <code>::</code>。";
        }
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-act="run"]').addEventListener("click", runSimulation);
    }

    render();
  }

  /* ========================================================================
   * 图解 A2：viz-vlan-trunk-stp（MAC学习 -> VLAN/Trunk -> 环路风暴 -> STP选根桥 -> Eth-Trunk）
   * ======================================================================== */
  function mountVizVlanTrunkStp(containerEl) {
    var steps = [
      {
        badge: "第 1 步 / 共 5 步",
        shortLabel: "1. MAC 自学习泛洪",
        explain:
          "<strong>记笔记 + 喊一嗓子：</strong>PC-A（<code>AA</code>）刚发包找 PC-C（<code>CC</code>）。SW1 先看源 MAC，把 <code>AA → G0/0/1</code> 记进 MAC 表；查不到 <code>CC</code> 就只能从<strong>其他所有同 VLAN 网口泛洪</strong>。等 PC-C 一回包，SW1 立刻记住它的座位，下次精准单播直达！"
      },
      {
        badge: "第 2 步 / 共 5 步",
        shortLabel: "2. VLAN 与 Trunk 标签",
        explain:
          "<strong>Access 撕贴纸，Trunk 带贴纸过共用电梯：</strong>财务 PC-A 的数据帧从 Access 口进入 SW1 时贴上 <strong>802.1Q 蓝色标签 (<code>VID=10</code>)</strong>；经过两台交换机之间的 <strong>Trunk 干道</strong>时标签原样保留；到达 SW2 的 Access 口出门前再把标签撕掉——旁边的访客区（<code>VLAN 20</code>）完全听不见！"
      },
      {
        badge: "第 3 步 / 共 5 步",
        shortLabel: "3. 二层环路广播风暴",
        explain:
          "<strong>危险！三角连线没开 STP：</strong>为了防断线多插了一根备份网线，SW1—SW2—SW3 围成死圈。因为二层帧没有 TTL 寿命限制，一个广播帧会顺时针和逆时针<strong>无限复制转圈</strong>，1 秒内塞爆全部网口导致全楼瘫痪！"
      },
      {
        badge: "第 4 步 / 共 5 步",
        shortLabel: "4. STP 选根桥锁口",
        explain:
          "<strong>STP 优雅破环：</strong>全网比拼桥 ID（优先级 + MAC，越小越优先），核心 <strong>SW1 (<code>优先级 4096</code>)</strong> 当选<strong>根桥 (Root)</strong>。STP 自动把冗余边 SW2—SW3 上的一个端口设成 <strong>AP 阻塞锁住</strong>，死圈瞬间断开变成无环大树！"
      },
      {
        badge: "第 5 步 / 共 5 步",
        shortLabel: "5. 断线切换 & Eth-Trunk",
        explain:
          "<strong>主线断了备线顶上 + 双线捆绑翻倍带宽：</strong>① 若左侧 SW1—SW2 主线意外断了，STP 立刻解锁 SW2—SW3 的 AP 备口接管；② 在 SW1—SW2 之间并排拉两根千兆线并捆成 <strong><code>Eth-Trunk 1</code></strong>，STP 当作「1 根 2Gbps 粗网线」，带宽翻倍且绝不堵口！"
      }
    ];

    var current = 0;

    function buildSvg(idx) {
      if (idx === 0) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="交换机 MAC 地址自学习与泛洪示意图">' +
          '<rect x="28" y="34" width="150" height="72" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="103" y="62" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 PC-A (发件人)</text>' +
          '<text x="103" y="84" text-anchor="middle" fill="#93c5fd" font-size="11">MAC: AA-AA</text>' +

          '<line x1="178" y1="70" x2="274" y2="112" stroke="#38bdf8" stroke-width="4" />' +
          '<text x="210" y="76" fill="#7dd3fc" font-size="10.5" font-weight="700">源 AA → 目的 CC</text>' +

          '<rect x="274" y="68" width="212" height="114" rx="12" fill="#1e293b" stroke="#f59e0b" stroke-width="2.2" />' +
          '<text x="380" y="94" text-anchor="middle" fill="#f8fafc" font-size="13.5" font-weight="700">🔀 交换机 SW1</text>' +
          '<rect x="292" y="106" width="176" height="62" rx="8" fill="#0f172a" stroke="#475569" />' +
          '<text x="380" y="123" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="700">📒 MAC 地址表（边干边学）</text>' +
          '<text x="380" y="142" text-anchor="middle" fill="#6ee7b7" font-size="10.5">AA-AA  →  G0/0/1  (刚学会!)</text>' +
          '<text x="380" y="158" text-anchor="middle" fill="#fca5a5" font-size="10.5">CC-CC  →  查不到 → 泛洪!</text>' +

          '<line x1="486" y1="106" x2="582" y2="68" stroke="#f59e0b" stroke-width="3.5" stroke-dasharray="6 4" />' +
          '<line x1="486" y1="142" x2="582" y2="180" stroke="#10b981" stroke-width="3.5" stroke-dasharray="6 4" />' +

          '<rect x="582" y="34" width="150" height="72" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.8" />' +
          '<text x="657" y="62" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 PC-B (路人)</text>' +
          '<text x="657" y="84" text-anchor="middle" fill="#cbd5e1" font-size="10.5">MAC: BB-BB (不是我, 丢弃)</text>' +

          '<rect x="582" y="146" width="150" height="72" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="657" y="174" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">💻 PC-C (目标)</text>' +
          '<text x="657" y="196" text-anchor="middle" fill="#6ee7b7" font-size="10.5">MAC: CC-CC (收下并回包!)</text>' +

          '<rect x="28" y="226" width="704" height="26" rx="7" fill="#111827" stroke="#334155" />' +
          '<text x="380" y="243" text-anchor="middle" fill="#e2e8f0" font-size="11">💡 口诀：进门看「源 MAC」记座位，出门看「目的 MAC」查表格；查不到才往同 VLAN 其他口泛洪。</text>' +
          "</svg>"
        );
      }

      if (idx === 1) {
        return (
          '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="Access 与 Trunk 802.1Q VLAN 标签转发过程">' +
          '<rect x="20" y="54" width="132" height="76" rx="10" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2" />' +
          '<text x="86" y="82" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 财务 PC1</text>' +
          '<text x="86" y="102" text-anchor="middle" fill="#93c5fd" font-size="10.5">VLAN 10 (无标签裸帧)</text>' +

          '<rect x="20" y="148" width="132" height="76" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="1.8" />' +
          '<text x="86" y="176" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">📱 访客 PC</text>' +
          '<text x="86" y="196" text-anchor="middle" fill="#fcd34d" font-size="10.5">VLAN 20 (隔离开)</text>' +

          '<line x1="152" y1="92" x2="210" y2="112" stroke="#38bdf8" stroke-width="3.5" />' +
          '<line x1="152" y1="186" x2="210" y2="156" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3" />' +

          '<rect x="210" y="82" width="110" height="106" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="265" y="114" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW1</text>' +
          '<text x="265" y="138" text-anchor="middle" fill="#7dd3fc" font-size="10">Access 进门:</text>' +
          '<text x="265" y="156" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">贴上 VID=10</text>' +

          /* Trunk */
          '<line x1="320" y1="135" x2="440" y2="135" stroke="#8b5cf6" stroke-width="9" />' +
          '<line x1="320" y1="135" x2="440" y2="135" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="8 8" />' +
          '<rect x="330" y="72" width="100" height="44" rx="8" fill="#2e1065" stroke="#8b5cf6" stroke-width="1.8" />' +
          '<text x="380" y="91" text-anchor="middle" fill="#ede9fe" font-size="11" font-weight="700">Trunk 干道</text>' +
          '<text x="380" y="107" text-anchor="middle" fill="#c4b5fd" font-size="10">放行 10, 20</text>' +
          '<rect x="336" y="150" width="88" height="24" rx="6" fill="#0c4a6e" stroke="#38bdf8" />' +
          '<text x="380" y="166" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">🏷️ Tag: 10</text>' +

          '<rect x="440" y="82" width="110" height="106" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" />' +
          '<text x="495" y="114" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW2</text>' +
          '<text x="495" y="138" text-anchor="middle" fill="#7dd3fc" font-size="10">Access 出门:</text>' +
          '<text x="495" y="156" text-anchor="middle" fill="#10b981" font-size="10.5" font-weight="700">撕掉标签!</text>' +

          '<line x1="550" y1="112" x2="608" y2="92" stroke="#10b981" stroke-width="3.5" />' +
          '<line x1="550" y1="156" x2="608" y2="186" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />' +

          '<rect x="608" y="54" width="132" height="76" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2.2" />' +
          '<text x="674" y="82" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">💻 财务 PC2</text>' +
          '<text x="674" y="102" text-anchor="middle" fill="#a7f3d0" font-size="10.5">VLAN 10 (✅ 收到!)</text>' +

          '<rect x="608" y="148" width="132" height="76" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.5" />' +
          '<text x="674" y="176" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="700">📱 访客区</text>' +
          '<text x="674" y="196" text-anchor="middle" fill="#64748b" font-size="10.5">VLAN 20 (听不见)</text>' +

          '<text x="380" y="246" text-anchor="middle" fill="#cbd5e1" font-size="11">记住：普通电脑不认识 802.1Q 标签，所以只有 Trunk 干道带标签跑，进出 Access 口时贴/撕！</text>' +
          "</svg>"
        );
      }

      /* Steps 3, 4, 5 share the SW1-SW2-SW3 triangle */
      var isStorm = idx === 2;
      var isStp = idx === 3;
      var isFailover = idx === 4;

      return (
        '<svg class="viz-svg" viewBox="0 0 760 264" role="img" aria-label="STP 防环、根桥选举与 Eth-Trunk 聚合示意图">' +
        (isStorm
          ? '<rect x="18" y="10" width="724" height="28" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.8" />' +
            '<text x="380" y="28" text-anchor="middle" fill="#fecaca" font-size="12" font-weight="700">🚨 广播风暴爆发！二层帧无 TTL 限制，在三角形里每秒疯狂转圈几十万次导致全网瘫痪！</text>'
          : isStp
          ? '<rect x="18" y="10" width="724" height="28" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="1.8" />' +
            '<text x="380" y="28" text-anchor="middle" fill="#a7f3d0" font-size="12" font-weight="700">✅ STP 已破环：核心 SW1 当选根桥 (4096)，底部 SW2—SW3 锁住一个端口 (AP 阻塞)！</text>'
          : '<rect x="18" y="10" width="724" height="28" rx="8" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.8" />' +
            '<text x="380" y="28" text-anchor="middle" fill="#bae6fd" font-size="12" font-weight="700">🚀 双重保险：主线断 → AP 备口自动解锁接管；平行双线捆成 Eth-Trunk 1 → 带宽翻倍不堵口！</text>') +

        /* Links */
        (isFailover
          ? '<line x1="336" y1="88" x2="196" y2="184" stroke="#ef4444" stroke-width="3" stroke-dasharray="6 5" />' +
            '<text x="234" y="128" fill="#fca5a5" font-size="11" font-weight="700">✂️ 主线断!</text>' +
            /* Parallel Eth-Trunk on SW1-SW3 */
            '<line x1="420" y1="86" x2="556" y2="180" stroke="#10b981" stroke-width="5" />' +
            '<line x1="430" y1="78" x2="566" y2="172" stroke="#10b981" stroke-width="5" />' +
            '<rect x="462" y="104" width="126" height="24" rx="12" fill="#064e3b" stroke="#34d399" />' +
            '<text x="525" y="120" text-anchor="middle" fill="#ecfdf5" font-size="10.5" font-weight="700">Eth-Trunk 1 (2G)</text>'
          : '<line x1="336" y1="88" x2="196" y2="184" stroke="' + (isStorm ? "#ef4444" : "#10b981") + '" stroke-width="4.5" ' + (isStorm ? 'stroke-dasharray="8 6"' : "") + " />" +
            '<line x1="424" y1="88" x2="564" y2="184" stroke="' + (isStorm ? "#ef4444" : "#10b981") + '" stroke-width="4.5" ' + (isStorm ? 'stroke-dasharray="8 6"' : "") + " />") +

        '<line x1="256" y1="204" x2="504" y2="204" stroke="' + (isStorm ? "#ef4444" : isStp ? "#f59e0b" : "#10b981") + '" stroke-width="' + (isStp ? 3 : 4.5) + '" ' + (isStorm || isStp ? 'stroke-dasharray="8 6"' : "") + " />" +

        (isStp
          ? '<rect x="330" y="189" width="100" height="30" rx="8" fill="#451a03" stroke="#f59e0b" stroke-width="2" />' +
            '<text x="380" y="208" text-anchor="middle" fill="#fde68a" font-size="11" font-weight="700">🔒 AP 阻塞口</text>'
          : isFailover
          ? '<rect x="326" y="189" width="108" height="30" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="2" />' +
            '<text x="380" y="208" text-anchor="middle" fill="#a7f3d0" font-size="11" font-weight="700">🔓 已解锁顶上!</text>'
          : '<text x="380" y="195" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="700">↻ ↺ 无限死循环风暴!</text>') +

        /* SW1 Root */
        '<rect x="302" y="48" width="156" height="62" rx="11" fill="#1e293b" stroke="' + (isStorm ? "#ef4444" : "#38bdf8") + '" stroke-width="2.6" />' +
        '<text x="380" y="74" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">' + (isStorm ? "🔀 SW1 核心" : "👑 SW1 核心 (根桥)") + "</text>" +
        '<text x="380" y="96" text-anchor="middle" fill="' + (isStorm ? "#fca5a5" : "#7dd3fc") + '" font-size="10.8">' + (isStorm ? "STP 已关闭 (危险!)" : "优先级: 4096 (最小胜出)") + "</text>" +

        /* SW2 */
        '<rect x="100" y="172" width="156" height="62" rx="11" fill="#1e293b" stroke="' + (isStorm ? "#ef4444" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="178" y="198" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW2 楼层</text>' +
        '<text x="178" y="220" text-anchor="middle" fill="#cbd5e1" font-size="10.8">优先级: 32768 (默认)</text>' +

        /* SW3 */
        '<rect x="504" y="172" width="156" height="62" rx="11" fill="#1e293b" stroke="' + (isStorm ? "#ef4444" : "#10b981") + '" stroke-width="2.2" />' +
        '<text x="582" y="198" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">🔀 SW3 汇聚</text>' +
        '<text x="582" y="220" text-anchor="middle" fill="#cbd5e1" font-size="10.8">优先级: 32768 (默认)</text>' +
        "</svg>"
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

      var prevBtn = containerEl.querySelector('[data-act="prev"]');
      var nextBtn = containerEl.querySelector('[data-act="next"]');
      if (prevBtn) prevBtn.addEventListener("click", function () { if (current > 0) { current -= 1; render(); } });
      if (nextBtn) nextBtn.addEventListener("click", function () { if (current < steps.length - 1) { current += 1; render(); } });
      containerEl.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () { current = parseInt(b.getAttribute("data-step"), 10); render(); });
      });
    }

    render();
  }

  /* ========================================================================
   * 实验 A2：lab-vlan-trunk-stp（VLAN + Trunk + STP 根桥 + Eth-Trunk 体检台）
   * ======================================================================== */
  function mountLabVlanTrunkStp(containerEl, onAllMissionsDone) {
    var state = {
      accessVlan: "1",
      trunkMode: "access",
      stpMode: "off",
      ethTrunk: "single",
      checked: false,
      feedbackTone: "",
      feedbackHtml:
        "👋 <strong>办公楼交换网刚接完线！</strong>试试现在直接点「🔍 运行二层连通与防环体检」，看看有哪些坑，再一项项修复到全绿通关！",
      cliOpen: false,
      allDoneFired: false,
      missions: [
        { done: false, text: "把 SW2 的财务电脑口设为 Access VLAN 10，并把交换机间上行口设为 Trunk 放行 VLAN 10 和 20。" },
        { done: false, text: "开启 STP 并将核心 SW1 设为主根桥（stp root primary / priority 0）消除环路风险。" },
        { done: false, text: "把 SW1—SW2 平行双线捆绑为 Eth-Trunk 1 (LACP)，点击体检全部通过！" }
      ]
    };

    function updateMissionsAndCheck() {
      state.missions[0].done = state.accessVlan === "10" && state.trunkMode === "trunk-10-20";
      state.missions[1].done = state.stpMode === "root-4096";
      state.missions[2].done =
        state.checked &&
        state.accessVlan === "10" &&
        state.trunkMode === "trunk-10-20" &&
        state.stpMode === "root-4096" &&
        state.ethTrunk === "lacp";

      if (!state.allDoneFired && state.missions.every(function (m) { return m.done; })) {
        state.allDoneFired = true;
        if (typeof onAllMissionsDone === "function") {
          onAllMissionsDone();
        }
      }
    }

    function buildSvg() {
      var vlanOk = state.accessVlan === "10" && state.trunkMode === "trunk-10-20";
      var stpOk = state.stpMode === "root-4096";
      var ethOk = state.ethTrunk === "lacp";

      var bannerBg = state.stpMode === "off" ? "#450a0a" : vlanOk && stpOk && ethOk ? "#064e3b" : "#1e293b";
      var bannerStroke = state.stpMode === "off" ? "#ef4444" : vlanOk && stpOk && ethOk ? "#10b981" : "#38bdf8";
      var bannerMsg =
        state.stpMode === "off"
          ? "🚨 警报：STP 未开启！SW1—SW2—SW3 三角连线正发生二层广播风暴！"
          : vlanOk && stpOk && ethOk
          ? "🎉 满分园区底座：VLAN 10 畅通 + Trunk 放行完整 + SW1 根桥锁环 + Eth-Trunk 2G 聚合！"
          : "🔧 调整下方选项并点击「运行体检」，观察实时拓扑变化";

      return (
        '<svg class="viz-svg" viewBox="0 0 760 232" role="img" aria-label="VLAN Trunk STP Eth-Trunk 实验拓扑">' +
        '<rect x="16" y="10" width="728" height="28" rx="8" fill="' + bannerBg + '" stroke="' + bannerStroke + '" stroke-width="1.6" />' +
        '<text x="380" y="28" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">' + escapeHtml(bannerMsg) + "</text>" +

        /* SW1 - SW2 (supports Eth-Trunk double line) */
        (ethOk
          ? '<line x1="322" y1="84" x2="188" y2="152" stroke="#10b981" stroke-width="4.5" />' +
            '<line x1="330" y1="94" x2="196" y2="162" stroke="#10b981" stroke-width="4.5" />' +
            '<rect x="190" y="96" width="120" height="22" rx="10" fill="#064e3b" stroke="#34d399" />' +
            '<text x="250" y="111" text-anchor="middle" fill="#ecfdf5" font-size="10" font-weight="700">Eth-Trunk 1 (2G LACP)</text>'
          : '<line x1="326" y1="88" x2="192" y2="156" stroke="' + (vlanOk ? "#38bdf8" : "#f59e0b") + '" stroke-width="3.5" ' + (state.stpMode === "off" ? 'stroke-dasharray="6 4"' : "") + " />" +
            '<text x="234" y="108" fill="#fcd34d" font-size="10" font-weight="700">' + (state.trunkMode === "trunk-10-20" ? "Trunk 10,20" : state.trunkMode === "trunk-20" ? "漏放 VLAN 10!" : "Access(错误!)") + "</text>") +

        /* SW1 - SW3 */
        '<line x1="434" y1="88" x2="568" y2="156" stroke="' + (state.stpMode === "off" ? "#ef4444" : "#38bdf8") + '" stroke-width="3.5" ' + (state.stpMode === "off" ? 'stroke-dasharray="6 4"' : "") + " />" +

        /* SW2 - SW3 */
        '<line x1="256" y1="178" x2="504" y2="178" stroke="' + (state.stpMode === "off" ? "#ef4444" : "#f59e0b") + '" stroke-width="3" stroke-dasharray="6 5" />' +
        (state.stpMode === "off"
          ? '<text x="380" y="170" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="700">↻ 广播风暴死循环!</text>'
          : '<rect x="330" y="164" width="100" height="24" rx="7" fill="#451a03" stroke="#f59e0b" />' +
            '<text x="380" y="180" text-anchor="middle" fill="#fde68a" font-size="10.2" font-weight="700">🔒 AP 阻塞口</text>') +

        /* SW1 */
        '<rect x="304" y="48" width="152" height="58" rx="10" fill="#1e293b" stroke="' + (stpOk ? "#10b981" : "#f59e0b") + '" stroke-width="2.4" />' +
        '<text x="380" y="72" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">' + (stpOk ? "👑 SW1 核心 (根桥)" : "🔀 SW1 核心") + "</text>" +
        '<text x="380" y="92" text-anchor="middle" fill="' + (stpOk ? "#6ee7b7" : "#fcd34d") + '" font-size="10.2">' + (state.stpMode === "off" ? "STP: 关闭 ❌" : state.stpMode === "default" ? "优先级 32768 (有风险)" : "优先级 0 ✅") + "</text>" +

        /* SW2 */
        '<rect x="104" y="148" width="152" height="60" rx="10" fill="#1e293b" stroke="' + (state.accessVlan === "10" ? "#10b981" : "#f59e0b") + '" stroke-width="2.2" />' +
        '<text x="180" y="172" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW2 (接财务 PC)</text>' +
        '<text x="180" y="192" text-anchor="middle" fill="' + (state.accessVlan === "10" ? "#6ee7b7" : "#fca5a5") + '" font-size="10.2">G0/0/1: VLAN ' + escapeHtml(state.accessVlan) + (state.accessVlan === "10" ? " ✅" : " ❌") + "</text>" +

        /* SW3 */
        '<rect x="504" y="148" width="152" height="60" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />' +
        '<text x="580" y="172" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="700">🔀 SW3 汇聚</text>' +
        '<text x="580" y="192" text-anchor="middle" fill="#cbd5e1" font-size="10.2">默认优先级 32768</text>' +
        "</svg>"
      );
    }

    function buildCliText() {
      var trunkCli =
        state.trunkMode === "access"
          ? "port link-type access  # ❌ 无法同时传多个 VLAN!"
          : state.trunkMode === "trunk-20"
          ? "port link-type trunk\nport trunk allow-pass vlan 20  # ❌ 漏了 VLAN 10!"
          : "port link-type trunk\nport trunk allow-pass vlan 10 20";

      var stpCli =
        state.stpMode === "off"
          ? "undo stp enable  # 🚨 危险！可能引发广播风暴"
          : state.stpMode === "default"
          ? "stp enable\n# SW1 保持默认优先级 32768，小交换机可能抢走根桥"
          : "stp enable\nstp mode stp\nstp root primary   # 自动将 SW1 优先级设为 0（备根 secondary 为 4096）";

      var ethCli =
        state.ethTrunk === "lacp"
          ? "interface Eth-Trunk1\n mode lacp-static\n " + trunkCli.replace(/\n/g, "\n ") + "\n trunkport GigabitEthernet 0/0/23 to 0/0/24"
          : "interface GigabitEthernet0/0/24\n " + trunkCli.replace(/\n/g, "\n ");

      return (
        "# 华为 YunShan OS / VRP 交换机核心配置\n" +
        "<SW1> system-view\n" +
        "vlan batch 10 20\n#\n" +
        stpCli + "\n#\n" +
        ethCli + "\n#\n" +
        "# SW2 接入财务电脑网口：\n" +
        "interface GigabitEthernet0/0/1\n" +
        " port link-type access\n" +
        " port default vlan " + state.accessVlan
      );
    }

    function runCheck() {
      state.checked = true;
      var issues = [];
      if (state.stpMode === "off") {
        issues.push("🚨 <strong>二层环路风暴！</strong>STP 关着，三台交换机围成的三角形正在无限刷广播，必须立刻开启 STP！");
      } else if (state.stpMode === "default") {
        issues.push("⚠️ <strong>根桥隐患：</strong>虽然开了 STP，但核心 SW1 仍是默认优先级 <code>32768</code>，建议设为 <code>stp root primary (优先级 0)</code> 防止角落交换机夺权！");
      }
      if (state.accessVlan !== "10") {
        issues.push("❌ <strong>接入 VLAN 错位：</strong>财务电脑被分进了 <code>VLAN " + escapeHtml(state.accessVlan) + "</code>，应该划入 <code>VLAN 10</code>！");
      }
      if (state.trunkMode === "access") {
        issues.push("❌ <strong>上行口模式错误：</strong>交换机之间用 <code>Access</code> 无法带标签透传多个部门，请改为 <code>Trunk</code>！");
      } else if (state.trunkMode === "trunk-20") {
        issues.push("❌ <strong>Trunk 漏放行 VLAN 10：</strong>干道口只放行了 VLAN 20，财务部流量直接被门禁拦在外面！");
      }
      if (state.ethTrunk !== "lacp") {
        issues.push("💡 <strong>带宽可翻倍：</strong>平行双线还没捆成 <code>Eth-Trunk 1 (LACP)</code>，记得升级为链路聚合消除备线闲置！");
      }

      if (issues.length === 0) {
        state.feedbackTone = "ok";
        state.feedbackHtml =
          "🎉 <strong>二层体检全部绿灯通过！</strong>财务 <code>VLAN 10</code> 跨交换机丝滑互通，核心 SW1 稳坐根桥、冗余口自动处于 AP 阻塞防环状态，且 <code>Eth-Trunk 1 (2Gbps LACP)</code> 让双线一起满血工作！";
      } else {
        state.feedbackTone = state.stpMode === "off" || state.accessVlan !== "10" || state.trunkMode !== "trunk-10-20" ? "err" : "warn";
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
        "  </div>" +
        '  <div class="lab-controls-grid">' +
        '    <div class="lab-ctrl-card">' +
        "      <h4>① SW2 财务电脑口 (Access)</h4>" +
        '      <select data-ctrl="access">' +
        '        <option value="1"' + (state.accessVlan === "1" ? " selected" : "") + ">VLAN 1（出厂默认 · 错）</option>" +
        '        <option value="20"' + (state.accessVlan === "20" ? " selected" : "") + ">VLAN 20（误入访客区）</option>" +
        '        <option value="10"' + (state.accessVlan === "10" ? " selected" : "") + ">VLAN 10（财务部 · 正确）</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>② 交换机间上行口 (G0/0/24)</h4>" +
        '      <select data-ctrl="trunk">' +
        '        <option value="access"' + (state.trunkMode === "access" ? " selected" : "") + ">Access 模式（不能传多 VLAN）</option>" +
        '        <option value="trunk-20"' + (state.trunkMode === "trunk-20" ? " selected" : "") + ">Trunk 仅放行 VLAN 20（漏放 10）</option>" +
        '        <option value="trunk-10-20"' + (state.trunkMode === "trunk-10-20" ? " selected" : "") + ">Trunk allow-pass vlan 10 20</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>③ STP 防环与根桥</h4>" +
        '      <select data-ctrl="stp">' +
        '        <option value="off"' + (state.stpMode === "off" ? " selected" : "") + ">关闭 STP（危险！）</option>" +
        '        <option value="default"' + (state.stpMode === "default" ? " selected" : "") + ">开启 STP（全默认 32768）</option>" +
        '        <option value="root-4096"' + (state.stpMode === "root-4096" ? " selected" : "") + ">开启 STP + SW1 设主根桥 (priority 0)</option>" +
        "      </select>" +
        "    </div>" +
        '    <div class="lab-ctrl-card">' +
        "      <h4>④ 平行双线 Eth-Trunk</h4>" +
        '      <select data-ctrl="eth">' +
        '        <option value="single"' + (state.ethTrunk === "single" ? " selected" : "") + ">单根独立线（1Gbps）</option>" +
        '        <option value="lacp"' + (state.ethTrunk === "lacp" ? " selected" : "") + ">Eth-Trunk 1 (LACP · 2Gbps)</option>" +
        "      </select>" +
        '      <button type="button" class="lab-ctrl-btn action" style="margin-top:8px;" data-act="check">🔍 运行二层连通与防环体检</button>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="lab-feedback' +
        (state.feedbackTone ? " " + state.feedbackTone : "") +
        '">' +
        state.feedbackHtml +
        "</div>" +
        '<details class="cli-details"' +
        (state.cliOpen ? " open" : "") +
        ">" +
        "  <summary>👀 展开查看当前配置对应的华为 YunShan OS / VRP 命令</summary>" +
        '  <pre class="cli-pre">' +
        escapeHtml(buildCliText()) +
        "</pre>" +
        "</details>";

      containerEl.querySelector('[data-ctrl="access"]').addEventListener("change", function (e) {
        state.accessVlan = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="trunk"]').addEventListener("change", function (e) {
        state.trunkMode = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="stp"]').addEventListener("change", function (e) {
        state.stpMode = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-ctrl="eth"]').addEventListener("change", function (e) {
        state.ethTrunk = e.target.value;
        state.checked = false;
        updateMissionsAndCheck();
        render();
      });
      containerEl.querySelector('[data-act="check"]').addEventListener("click", runCheck);
    }

    render();
  }

  regViz("viz-subnet-vlan-dhcp", mountVizSubnetVlanDhcp);
  regViz("viz-vlan-trunk-stp", mountVizVlanTrunkStp);
  regLab("lab-subnet-vlan-dhcp", mountLabSubnetVlanDhcp);
  regLab("lab-vlan-trunk-stp", mountLabVlanTrunkStp);
})();
