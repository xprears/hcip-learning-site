(function () {
  "use strict";

  var STORAGE_KEY = "datacom_camp_progress_v1";

  var state = loadProgressState();
  var currentRoute = { type: "roadmap" };
  var pendingStageScrollId = null;
  var activeStageNavId = null;
  var glossaryFilterStage = "all";
  var glossarySearchQuery = "";

  // Cached static DOM references (matched 1:1 against site/index.html)
  var dom = {
    sidebar: document.getElementById("sidebar"),
    navHome: document.getElementById("nav-home"),
    globalProgressText: document.getElementById("global-progress-text"),
    globalProgressFill: document.getElementById("global-progress-fill"),
    btnRoadmap: document.getElementById("btn-roadmap"),
    btnOpenGlossary: document.getElementById("btn-open-glossary"),
    glossaryCount: document.getElementById("glossary-count"),
    sidebarLessons: document.getElementById("sidebar-lessons"),
    sidebarStages: document.getElementById("sidebar-stages"),
    btnMobileMenu: document.getElementById("btn-mobile-menu"),
    breadcrumb: document.getElementById("breadcrumb"),
    btnTopGlossary: document.getElementById("btn-top-glossary"),
    appMain: document.getElementById("app-main"),
    termPopover: document.getElementById("term-popover"),
    popTermTitle: document.getElementById("pop-term-title"),
    popTermStage: document.getElementById("pop-term-stage"),
    popClose: document.getElementById("pop-close"),
    popTermFull: document.getElementById("pop-term-full"),
    popTermOneliner: document.getElementById("pop-term-oneliner"),
    popTermAnalogy: document.getElementById("pop-term-analogy"),
    glossaryDrawer: document.getElementById("glossary-drawer"),
    btnCloseGlossary: document.getElementById("btn-close-glossary"),
    glossarySearch: document.getElementById("glossary-search"),
    glossaryFilters: document.getElementById("glossary-filters"),
    glossaryList: document.getElementById("glossary-list")
  };

  function getGlossary() {
    return Array.isArray(window.DATACOM_GLOSSARY) ? window.DATACOM_GLOSSARY : [];
  }

  function getCurriculumStages() {
    var cur = window.DATACOM_CURRICULUM;
    return cur && Array.isArray(cur.stages) ? cur.stages : [];
  }

  function getLessons() {
    return Array.isArray(window.DATACOM_LESSONS) ? window.DATACOM_LESSONS : [];
  }

  // ============================================================================
  // 1. Progress & LocalStorage State
  // ============================================================================

  function createDefaultState() {
    return {
      completedLessons: {},
      completedLabs: {},
      quizAnswers: {}
    };
  }

  function loadProgressState() {
    var fallback = createDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      return {
        completedLessons:
          parsed.completedLessons && typeof parsed.completedLessons === "object"
            ? parsed.completedLessons
            : {},
        completedLabs:
          parsed.completedLabs && typeof parsed.completedLabs === "object"
            ? parsed.completedLabs
            : {},
        quizAnswers:
          parsed.quizAnswers && typeof parsed.quizAnswers === "object"
            ? parsed.quizAnswers
            : {}
      };
    } catch (_err) {
      return fallback;
    }
  }

  function saveProgressState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or strict privacy errors
    }
  }

  function markLessonCompleted(lessonId) {
    if (!lessonId) return;
    var alreadyDone = Boolean(state.completedLessons[lessonId]);
    state.completedLessons[lessonId] = true;
    saveProgressState();
    updateProgressAndSidebarUI();

    var headerBadge = document.getElementById("lesson-completion-badge");
    if (headerBadge) {
      headerBadge.className = "badge badge-ready";
      headerBadge.textContent = "✅ 本课已完成";
    }
    var step4Num = document.getElementById("step-tab-num-4");
    if (step4Num) {
      step4Num.textContent = "STEP 4 · 闯关验收 ✓";
    }
    return !alreadyDone;
  }

  function markLabDone(labId) {
    if (!labId) return;
    state.completedLabs[labId] = true;
    saveProgressState();

    var labBadge = document.getElementById("lesson-lab-badge");
    if (labBadge) {
      labBadge.hidden = false;
    }
    var step3Num = document.getElementById("step-tab-num-3");
    if (step3Num) {
      step3Num.textContent = "STEP 3 · 零惩罚实操 ✓";
    }
  }

  function updateProgressAndSidebarUI() {
    var lessons = getLessons();
    var total = lessons.length;
    var doneCount = 0;
    for (var i = 0; i < total; i++) {
      if (state.completedLessons[lessons[i].id]) {
        doneCount++;
      }
    }

    if (dom.globalProgressText) {
      dom.globalProgressText.textContent = doneCount + " / " + total + " 课已完成";
    }
    if (dom.globalProgressFill) {
      var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
      dom.globalProgressFill.style.width = pct + "%";
    }

    renderSidebarLessons();
    syncSidebarActivePills();
  }

  // ============================================================================
  // 2. HTML Escaping & Formatting Helpers
  // ============================================================================

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function formatIntroHtml(intro) {
    if (!intro) return "";
    var trimmed = String(intro).trim();
    if (!trimmed) return "";
    if (/^<(div|p|section|article|ul|ol|blockquote)\b/i.test(trimmed)) {
      return trimmed;
    }
    return "<p>" + trimmed + "</p>";
  }

  function stageBadgeClass(stageId) {
    if (stageId === "HCIA") return "badge-hcia";
    if (stageId === "HCIP-Core") return "badge-hcip-core";
    if (stageId === "HCIP-Adv") return "badge-hcip-adv";
    return "badge-plan";
  }

  function stageIcon(stageId) {
    if (stageId === "HCIA") return "🌱";
    if (stageId === "HCIP-Core") return "🚀";
    if (stageId === "HCIP-Adv") return "🏆";
    return "📘";
  }

  function formatAnalogyText(analogy) {
    if (!analogy) return "";
    var text = String(analogy).trim();
    if (!text) return "";
    if (/类比/.test(text) || /^[💡📦🏠📮🏢🚦🗺️]/.test(text)) {
      return text;
    }
    return "💡 生活类比：" + text;
  }

  // ============================================================================
  // 3. Sidebar & Navigation
  // ============================================================================

  function renderSidebarLessons() {
    if (!dom.sidebarLessons) return;
    var lessons = getLessons();
    var html = lessons
      .map(function (lesson, idx) {
        var isDone = Boolean(state.completedLessons[lesson.id]);
        var isActive =
          currentRoute.type === "lesson" && currentRoute.lessonId === lesson.id;
        var orderLabel = isDone ? "✓" : String(lesson.order || idx + 1);
        var cls =
          "lesson-link" +
          (isDone ? " done" : "") +
          (isActive ? " active" : "");
        return (
          '<button type="button" class="' +
          cls +
          '" data-lesson-id="' +
          escapeAttr(lesson.id) +
          '">' +
          '<span class="lesson-status-dot">' +
          escapeHtml(orderLabel) +
          "</span>" +
          '<span class="lesson-link-body">' +
          '<span class="lesson-link-title">' +
          escapeHtml(lesson.title) +
          "</span>" +
          '<span class="lesson-link-meta">' +
          escapeHtml(lesson.stage) +
          " · " +
          escapeHtml(lesson.duration) +
          "</span>" +
          "</span>" +
          "</button>"
        );
      })
      .join("");
    dom.sidebarLessons.innerHTML = html;
  }

  function renderSidebarStages() {
    if (!dom.sidebarStages) return;
    var stages = getCurriculumStages();
    var html = stages
      .map(function (stage) {
        var modCount = Array.isArray(stage.modules) ? stage.modules.length : 0;
        var isActive =
          currentRoute.type === "roadmap" && activeStageNavId === stage.id;
        return (
          '<button type="button" class="nav-pill' +
          (isActive ? " active" : "") +
          '" data-stage-id="' +
          escapeAttr(stage.id) +
          '">' +
          '<span class="nav-icon">' +
          stageIcon(stage.id) +
          "</span>" +
          "<span>" +
          escapeHtml(stage.shortName || stage.title) +
          "</span>" +
          '<span class="pill-count">' +
          modCount +
          "章</span>" +
          "</button>"
        );
      })
      .join("");
    dom.sidebarStages.innerHTML = html;
  }

  function syncSidebarActivePills() {
    if (dom.btnRoadmap) {
      if (currentRoute.type === "roadmap" && !activeStageNavId) {
        dom.btnRoadmap.classList.add("active");
      } else if (currentRoute.type === "roadmap" && activeStageNavId) {
        dom.btnRoadmap.classList.remove("active");
      } else {
        dom.btnRoadmap.classList.remove("active");
      }
    }
    if (dom.sidebarStages) {
      var pills = dom.sidebarStages.querySelectorAll(".nav-pill[data-stage-id]");
      for (var i = 0; i < pills.length; i++) {
        var sid = pills[i].getAttribute("data-stage-id");
        if (currentRoute.type === "roadmap" && activeStageNavId === sid) {
          pills[i].classList.add("active");
        } else {
          pills[i].classList.remove("active");
        }
      }
    }
  }

  function closeMobileSidebar() {
    if (dom.sidebar) {
      dom.sidebar.classList.remove("open");
    }
  }

  function navigateTo(hash) {
    closeMobileSidebar();
    hideTermPopover();
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function scrollToStageSection(stageDomId) {
    var target = document.getElementById(stageDomId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ============================================================================
  // 4. Hash Router
  // ============================================================================

  function parseHash(rawHash) {
    var clean = String(rawHash || "")
      .replace(/^#\/?/, "")
      .trim();

    if (!clean || clean === "roadmap") {
      return { type: "roadmap" };
    }

    if (clean.indexOf("stage-") === 0) {
      return { type: "roadmap", stageDomId: clean };
    }

    var parts = clean.split("/").filter(Boolean);
    if (parts[0] === "module" && parts[1]) {
      return {
        type: "module",
        moduleId: decodeURIComponent(parts[1])
      };
    }

    if (parts[0] === "lesson" && parts[1]) {
      var stepNum = parseInt(parts[2], 10);
      if (isNaN(stepNum) || stepNum < 1 || stepNum > 4) {
        stepNum = 1;
      }
      return {
        type: "lesson",
        lessonId: decodeURIComponent(parts[1]),
        step: stepNum
      };
    }

    return { type: "roadmap" };
  }

  function handleRouteChange() {
    closeMobileSidebar();
    hideTermPopover();

    var route = parseHash(window.location.hash);
    currentRoute = route;

    if (route.type !== "roadmap") {
      activeStageNavId = null;
    } else if (route.stageDomId) {
      pendingStageScrollId = route.stageDomId;
    }

    updateProgressAndSidebarUI();

    if (route.type === "lesson") {
      renderLessonView(route.lessonId, route.step);
    } else if (route.type === "module") {
      renderModuleView(route.moduleId);
    } else {
      renderRoadmapView();
    }
  }

  // ============================================================================
  // 5. View Renderers
  // ============================================================================

  function renderRoadmapView() {
    if (!dom.appMain) return;
    if (dom.breadcrumb) {
      dom.breadcrumb.textContent = "首页 / 全景学习路线图";
    }

    var lessons = getLessons();
    var stages = getCurriculumStages();
    var firstLessonId = lessons.length > 0 ? lessons[0].id : "hcia-net-basics";

    var heroHtml =
      '<section class="hero-banner">' +
      '<div class="hero-eyebrow">🌱 零基础专享 · 对齐华为 HCIA-Datacom V2.0 → HCIP V1.0 官方大纲</div>' +
      "<h1>把天书般的网络协议，翻译成看得见的人话与实验</h1>" +
      "<p>不用怕满屏英文缩写！在这里，交换机是「办公室分拣员」、路由器是「跨城转运站」、OSPF 是「路由器建群共享活地图」。跟着「学 → 看 → 练 → 测」四步走，从零读懂大公司网络排障。</p>" +
      '<div class="hero-actions">' +
      '<button type="button" class="btn-primary" data-nav="#lesson/' +
      escapeAttr(firstLessonId) +
      '/1">🚀 从零开始第 1 课</button>' +
      '<button type="button" class="btn-secondary-hero" data-action="open-glossary">📖 打开黑话小辞典</button>' +
      "</div>" +
      "</section>";

    var methodHtml =
      '<section class="method-strip" aria-label="四步互动学习法">' +
      '<div class="method-card">' +
      '<div class="method-step">STEP 01</div>' +
      "<h3>① 学 · 说人话</h3>" +
      "<p>用快递门牌号、微信群等日常类比拆解核心原理，正文虚线术语点一下即看人话解释。</p>" +
      "</div>" +
      '<div class="method-card">' +
      '<div class="method-step">STEP 02</div>' +
      "<h3>② 看 · 动态图解</h3>" +
      "<p>把肉眼看不见的数据包拆装、邻居握手和区域限流变成可单步播放的交互式拆解图。</p>" +
      "</div>" +
      '<div class="method-card">' +
      '<div class="method-step">STEP 03</div>' +
      "<h3>③ 练 · 手把手实验</h3>" +
      "<p>零倒计时、零扣血引导实验，故意配错也会用大白话告诉你卡在哪，并附真实华为命令对照。</p>" +
      "</div>" +
      '<div class="method-card">' +
      '<div class="method-step">STEP 04</div>' +
      "<h3>④ 测 · 随堂闯关</h3>" +
      "<p>用贴近真机排障的情景小测检验理解，第 3 课毕业后直通 5 关「OSPF 外科医生」实战沙盘。</p>" +
      "</div>" +
      "</section>";

    var starterCardsHtml = lessons
      .map(function (lesson, idx) {
        var isDone = Boolean(state.completedLessons[lesson.id]);
        var badgeCls = lesson.badgeClass || stageBadgeClass(lesson.stage);
        var orderNum = lesson.order || idx + 1;
        return (
          '<article class="starter-card" role="button" tabindex="0" data-nav="#lesson/' +
          escapeAttr(lesson.id) +
          '/1">' +
          "<div>" +
          '<div class="starter-top">' +
          '<span class="badge ' +
          escapeAttr(badgeCls) +
          '">' +
          escapeHtml(lesson.stage) +
          " · 第 " +
          escapeHtml(orderNum) +
          " 课</span>" +
          '<span class="badge ' +
          (isDone ? "badge-ready" : "badge-plan") +
          '">' +
          (isDone ? "✓ 已完成" : "待学习") +
          "</span>" +
          "</div>" +
          "<h3>" +
          escapeHtml(lesson.title) +
          "</h3>" +
          "<p>" +
          escapeHtml(lesson.oneGoal) +
          "</p>" +
          "</div>" +
          '<div class="starter-footer">' +
          '<span style="color: var(--text-muted); font-weight: 500;">⏱ ' +
          escapeHtml(lesson.duration) +
          "</span>" +
          "<span>开始学习 →</span>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    var startersSectionHtml =
      '<div class="section-head">' +
      "<h2>🔥 推荐起步 · 零基础互动样板课</h2>" +
      "<span>按 1 → 2 → 3 循序渐进，从第一根网线一路打通到 HCIP 多区域排障</span>" +
      "</div>" +
      '<section class="starter-grid">' +
      starterCardsHtml +
      "</section>";

    var stagesSectionHead =
      '<div class="section-head">' +
      "<h2>🗺️ 华为数通官方三阶段全景大纲</h2>" +
      "<span>蓝色高亮章节已配全套互动实验，其余章节点击可看白话考点与学习重点</span>" +
      "</div>";

    var stagesHtml = stages
      .map(function (stage) {
        var badgeCls = stage.badgeClass || stageBadgeClass(stage.id);
        var modulesHtml = (stage.modules || [])
          .map(function (mod) {
            var hasLesson = Boolean(mod.lessonId);
            var isLessonDone =
              hasLesson && Boolean(state.completedLessons[mod.lessonId]);
            var targetHash = hasLesson
              ? "#lesson/" + mod.lessonId + "/1"
              : "#module/" + mod.id;
            var tagsHtml = (mod.tags || [])
              .map(function (t) {
                return '<span class="mini-tag">' + escapeHtml(t) + "</span>";
              })
              .join("");
            if (isLessonDone) {
              tagsHtml +=
                '<span class="mini-tag" style="background: var(--emerald-soft); color: var(--emerald); font-weight: 700;">✓ 已完成</span>';
            }

            return (
              '<div class="module-card' +
              (hasLesson ? " has-lesson" : "") +
              '" role="button" tabindex="0" data-nav="' +
              escapeAttr(targetHash) +
              '">' +
              "<div>" +
              '<div class="module-meta">' +
              '<span class="badge ' +
              (hasLesson ? "badge-ready" : "badge-plan") +
              '">' +
              (hasLesson ? "✨ 已有互动课" : "📋 官方大纲解读") +
              "</span>" +
              "<span>考点占比 " +
              escapeHtml(mod.weight) +
              "</span>" +
              "</div>" +
              "<h4>" +
              escapeHtml(mod.title) +
              "</h4>" +
              "<p>" +
              escapeHtml(mod.summary) +
              "</p>" +
              "</div>" +
              '<div class="module-tags">' +
              tagsHtml +
              "</div>" +
              "</div>"
            );
          })
          .join("");

        return (
          '<section class="stage-block" id="stage-' +
          escapeAttr(stage.id) +
          '">' +
          '<div class="stage-block-header">' +
          "<div>" +
          '<span class="badge ' +
          escapeAttr(badgeCls) +
          '">' +
          escapeHtml(stage.shortName || stage.id) +
          "</span>" +
          "<h3>" +
          escapeHtml(stage.title) +
          "</h3>" +
          "<p>" +
          escapeHtml(stage.subtitle) +
          "</p>" +
          "</div>" +
          '<div class="doc-source-pill">📄 ' +
          escapeHtml(stage.sourceDoc) +
          "</div>" +
          "</div>" +
          '<div class="module-grid">' +
          modulesHtml +
          "</div>" +
          "</section>"
        );
      })
      .join("");

    dom.appMain.innerHTML =
      heroHtml + methodHtml + startersSectionHtml + stagesSectionHead + stagesHtml;

    if (pendingStageScrollId) {
      var targetId = pendingStageScrollId;
      pendingStageScrollId = null;
      window.requestAnimationFrame(function () {
        scrollToStageSection(targetId);
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function findModuleWithStage(moduleId) {
    var stages = getCurriculumStages();
    for (var s = 0; s < stages.length; s++) {
      var stage = stages[s];
      var mods = stage.modules || [];
      for (var m = 0; m < mods.length; m++) {
        if (mods[m].id === moduleId) {
          return { stage: stage, module: mods[m] };
        }
      }
    }
    return null;
  }

  function renderModuleView(moduleId) {
    if (!dom.appMain) return;
    var found = findModuleWithStage(moduleId);

    if (!found) {
      if (dom.breadcrumb) {
        dom.breadcrumb.textContent = "首页 / 章节未找到";
      }
      dom.appMain.innerHTML =
        '<div class="lesson-pane">' +
        "<h2>未找到对应的大纲章节</h2>" +
        "<p>该章节可能已移动，请返回全景学习路线图重新选择。</p>" +
        '<div class="pane-footer-nav">' +
        '<button type="button" class="btn-primary-blue" data-nav="#roadmap">← 返回全景学习路线图</button>' +
        "</div>" +
        "</div>";
      return;
    }

    var stage = found.stage;
    var mod = found.module;
    var badgeCls = stage.badgeClass || stageBadgeClass(stage.id);

    if (dom.breadcrumb) {
      dom.breadcrumb.textContent =
        "首页 / " + (stage.shortName || stage.id) + " / " + mod.title;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });

    var tagsHtml = (mod.tags || [])
      .map(function (t) {
        return '<span class="mini-tag">' + escapeHtml(t) + "</span>";
      })
      .join("");

    var pointsHtml = (mod.points || [])
      .map(function (pt, idx) {
        return (
          '<div class="syllabus-point">' +
          "<h4>" +
          (idx + 1) +
          ". " +
          escapeHtml(pt.title) +
          "</h4>" +
          "<p>" +
          escapeHtml(pt.desc) +
          "</p>" +
          "</div>"
        );
      })
      .join("");

    var lessons = getLessons();
    var starterQuickLinks = lessons
      .map(function (l) {
        return (
          '<button type="button" class="btn-ghost" data-nav="#lesson/' +
          escapeAttr(l.id) +
          '/1">第 ' +
          escapeHtml(l.order) +
          " 课 · " +
          escapeHtml(l.title) +
          " →</button>"
        );
      })
      .join("");

    var primaryJumpBtn = mod.lessonId
      ? '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
        escapeAttr(mod.lessonId) +
        '/1">✨ 进入本章互动样板课 →</button>'
      : '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
        escapeAttr(lessons[0] ? lessons[0].id : "hcia-net-basics") +
        '/1">🚀 先体验推荐起步互动课 →</button>';

    dom.appMain.innerHTML =
      '<section class="lesson-header-card">' +
      '<div class="lesson-header-top">' +
      '<span class="badge ' +
      escapeAttr(badgeCls) +
      '">' +
      escapeHtml(stage.shortName || stage.id) +
      "</span>" +
      '<span class="badge badge-plan">考点占比 ' +
      escapeHtml(mod.weight) +
      "</span>" +
      '<span class="doc-source-pill">📄 ' +
      escapeHtml(stage.sourceDoc) +
      "</span>" +
      "</div>" +
      "<h1>" +
      escapeHtml(mod.title) +
      "</h1>" +
      '<p class="lesson-one-goal">💡 <strong>本章白话导读：</strong>' +
      escapeHtml(mod.summary) +
      "</p>" +
      "</section>" +
      '<section class="lesson-pane">' +
      '<div class="story-block">' +
      "<h2>📋 官方大纲核心考点拆解</h2>" +
      "<p>以下考点严格提炼自华为官方认证大纲（" +
      escapeHtml(stage.sourceDoc) +
      "），帮你先用大白话建立全局地图，再逐步攻克细节：</p>" +
      (tagsHtml
        ? '<div class="module-tags" style="margin-bottom: 12px;">' +
          tagsHtml +
          "</div>"
        : "") +
      '<div class="syllabus-list">' +
      pointsHtml +
      "</div>" +
      "</div>" +
      '<div class="key-takeaway">' +
      "<strong>🧭 学习建议：</strong>如果你是零基础小白，建议先把站内 3 节推荐互动样板课（交换机/网关 → OSPF 建邻居 → OSPF 多区域减负）动手练熟，掌握底层通信套路后再看进阶章节会事半功倍！" +
      '<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">' +
      starterQuickLinks +
      "</div>" +
      "</div>" +
      '<div class="pane-footer-nav">' +
      '<button type="button" class="btn-ghost" data-nav="#roadmap">← 返回全景路线图</button>' +
      primaryJumpBtn +
      "</div>" +
      "</section>";
  }

  function findLessonById(lessonId) {
    var lessons = getLessons();
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].id === lessonId) {
        return { lesson: lessons[i], index: i, all: lessons };
      }
    }
    return null;
  }

  function renderLessonView(lessonId, step) {
    if (!dom.appMain) return;
    var found = findLessonById(lessonId);

    if (!found) {
      if (dom.breadcrumb) {
        dom.breadcrumb.textContent = "首页 / 课程未找到";
      }
      dom.appMain.innerHTML =
        '<div class="lesson-pane">' +
        "<h2>未找到该互动课程</h2>" +
        "<p>请从左侧课程目录或全景学习路线图中选择课程。</p>" +
        '<div class="pane-footer-nav">' +
        '<button type="button" class="btn-primary-blue" data-nav="#roadmap">← 返回全景学习路线图</button>' +
        "</div>" +
        "</div>";
      return;
    }

    var lesson = found.lesson;
    var isDone = Boolean(state.completedLessons[lesson.id]);
    var isLabDone = Boolean(state.completedLabs[lesson.labId]);
    var badgeCls = lesson.badgeClass || stageBadgeClass(lesson.stage);

    if (dom.breadcrumb) {
      dom.breadcrumb.textContent =
        "首页 / " + lesson.stage + " / " + lesson.title;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });

    var headerHtml =
      '<section class="lesson-header-card">' +
      '<div class="lesson-header-top">' +
      '<span class="badge ' +
      escapeAttr(badgeCls) +
      '">' +
      escapeHtml(lesson.stage) +
      " · 第 " +
      escapeHtml(lesson.order || found.index + 1) +
      " 课</span>" +
      '<span class="badge badge-plan">⏱ ' +
      escapeHtml(lesson.duration) +
      "</span>" +
      '<span class="doc-source-pill">📄 ' +
      escapeHtml(lesson.sourceRef) +
      "</span>" +
      '<span class="badge ' +
      (isDone ? "badge-ready" : "badge-plan") +
      '" id="lesson-completion-badge">' +
      (isDone ? "✅ 本课已完成" : "⏳ 学习中") +
      "</span>" +
      '<span class="badge badge-ready" id="lesson-lab-badge"' +
      (isLabDone ? "" : " hidden") +
      ">🧪 实验已通关</span>" +
      "</div>" +
      "<h1>" +
      escapeHtml(lesson.title) +
      "</h1>" +
      (lesson.subtitle
        ? '<p style="margin: 0 0 10px; color: var(--text-secondary); font-size: 14.5px;">' +
          escapeHtml(lesson.subtitle) +
          "</p>"
        : "") +
      '<p class="lesson-one-goal">🎯 <strong>本课目标：</strong>' +
      escapeHtml(lesson.oneGoal) +
      "</p>" +
      "</section>";

    var tabsHtml =
      '<div class="step-tabs" role="tablist" aria-label="本课四步学习标签">' +
      '<button type="button" class="step-tab' +
      (step === 1 ? " active" : "") +
      '" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/1">' +
      '<div class="step-tab-num" id="step-tab-num-1">STEP 1 · 概念秒懂</div>' +
      '<div class="step-tab-title">① 学 · 说人话</div>' +
      "</button>" +
      '<button type="button" class="step-tab' +
      (step === 2 ? " active" : "") +
      '" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/2">' +
      '<div class="step-tab-num" id="step-tab-num-2">STEP 2 · 动画拆解</div>' +
      '<div class="step-tab-title">② 看 · 动态图解</div>' +
      "</button>" +
      '<button type="button" class="step-tab' +
      (step === 3 ? " active" : "") +
      '" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/3">' +
      '<div class="step-tab-num" id="step-tab-num-3">STEP 3 · 零惩罚实操' +
      (isLabDone ? " ✓" : "") +
      "</div>" +
      '<div class="step-tab-title">③ 练 · 手把手实验</div>' +
      "</button>" +
      '<button type="button" class="step-tab' +
      (step === 4 ? " active" : "") +
      '" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/4">' +
      '<div class="step-tab-num" id="step-tab-num-4">STEP 4 · 闯关验收' +
      (isDone ? " ✓" : "") +
      "</div>" +
      '<div class="step-tab-title">④ 测 · 随堂检验</div>' +
      "</button>" +
      "</div>";

    dom.appMain.innerHTML =
      headerHtml + tabsHtml + '<section class="lesson-pane" id="lesson-pane"></section>';

    var paneEl = document.getElementById("lesson-pane");
    if (!paneEl) return;

    if (step === 1) {
      renderLessonStep1(lesson, paneEl);
    } else if (step === 2) {
      renderLessonStep2(lesson, paneEl);
    } else if (step === 3) {
      renderLessonStep3(lesson, paneEl);
    } else {
      renderLessonStep4(lesson, found.index, found.all, paneEl);
    }
  }

  function renderLessonStep1(lesson, paneEl) {
    paneEl.innerHTML =
      '<div class="lesson-learn-content">' +
      (lesson.learnHtml || "") +
      "</div>" +
      '<div class="pane-footer-nav">' +
      '<button type="button" class="btn-ghost" data-nav="#roadmap">返回路线图</button>' +
      '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/2">下一步：看动态图解 →</button>' +
      "</div>";
  }

  function renderLessonStep2(lesson, paneEl) {
    paneEl.innerHTML =
      '<div class="story-block">' +
      "<h2>🎬 动态图解 · 一步步看清底层发生了什么</h2>" +
      formatIntroHtml(lesson.vizIntro) +
      "</div>" +
      '<div id="viz-mount-target"></div>' +
      '<div class="pane-footer-nav">' +
      '<button type="button" class="btn-ghost" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/1">← 上一步：看概念</button>' +
      '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/3">下一步：手把手实验 →</button>' +
      "</div>";

    var targetDiv = document.getElementById("viz-mount-target");
    if (
      targetDiv &&
      window.DATACOM_INTERACTIVE &&
      typeof window.DATACOM_INTERACTIVE.mountVisualizer === "function"
    ) {
      window.DATACOM_INTERACTIVE.mountVisualizer(lesson.vizId, targetDiv);
    } else if (targetDiv) {
      targetDiv.innerHTML =
        '<div class="lab-feedback warn">动态图解组件正在加载中，请刷新页面重试。</div>';
    }
  }

  function renderLessonStep3(lesson, paneEl) {
    paneEl.innerHTML =
      '<div class="story-block">' +
      "<h2>🧪 手把手实验 · 放心大胆试错，看懂每一步反馈</h2>" +
      formatIntroHtml(lesson.labIntro) +
      "</div>" +
      '<div id="lab-mount-target"></div>' +
      '<div class="pane-footer-nav">' +
      '<button type="button" class="btn-ghost" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/2">← 上一步：动态图解</button>' +
      '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/4">下一步：随堂小测 →</button>' +
      "</div>";

    var targetDiv = document.getElementById("lab-mount-target");
    if (
      targetDiv &&
      window.DATACOM_INTERACTIVE &&
      typeof window.DATACOM_INTERACTIVE.mountLab === "function"
    ) {
      window.DATACOM_INTERACTIVE.mountLab(lesson.labId, targetDiv, function () {
        markLabDone(lesson.labId);
      });
    } else if (targetDiv) {
      targetDiv.innerHTML =
        '<div class="lab-feedback warn">互动实验组件正在加载中，请刷新页面重试。</div>';
    }
  }

  function areAllLessonQuizzesCorrect(lesson) {
    var quizzes = Array.isArray(lesson.quizzes) ? lesson.quizzes : [];
    if (quizzes.length === 0) return false;
    var saved = state.quizAnswers[lesson.id] || {};
    for (var i = 0; i < quizzes.length; i++) {
      if (saved[i] !== quizzes[i].answer) {
        return false;
      }
    }
    return true;
  }

  function formatOptionPrefix(optText, optIdx) {
    var letters = ["A", "B", "C", "D", "E", "F"];
    var prefix = letters[optIdx] || String(optIdx + 1);
    var trimmed = String(optText || "").trim();
    if (/^[A-F][\.\、\s：:]/i.test(trimmed)) {
      return trimmed;
    }
    return prefix + ". " + trimmed;
  }

  function formatQuestionPrefix(qText, qIdx) {
    var trimmed = String(qText || "").trim();
    if (/^(\d+[\.\、\s：:]|Q\d+[\.\、\s：:])/i.test(trimmed)) {
      return trimmed;
    }
    return (qIdx + 1) + ". " + trimmed;
  }

  function formatInlineCodeHtml(plainText) {
    return escapeHtml(plainText).replace(
      /`([^`]+)`/g,
      '<code style="background: var(--surface-soft); border: 1px solid var(--border); padding: 1px 6px; border-radius: 4px; font-size: 0.92em;">$1</code>'
    );
  }

  function renderLessonStep4(lesson, lessonIndex, allLessons, paneEl) {
    var quizzes = Array.isArray(lesson.quizzes) ? lesson.quizzes : [];
    var savedAnswers = state.quizAnswers[lesson.id] || {};
    var nextLesson =
      lessonIndex + 1 < allLessons.length ? allLessons[lessonIndex + 1] : null;

    var quizzesHtml = quizzes
      .map(function (quiz, qIdx) {
        var hasSaved = Object.prototype.hasOwnProperty.call(savedAnswers, qIdx);
        var chosenIdx = hasSaved ? savedAnswers[qIdx] : -1;
        var isChosenCorrect = hasSaved && chosenIdx === quiz.answer;

        var optsHtml = (quiz.options || [])
          .map(function (optText, optIdx) {
            var optCls = "quiz-opt";
            if (hasSaved && optIdx === chosenIdx) {
              optCls += isChosenCorrect ? " correct" : " wrong";
            }
            return (
              '<button type="button" class="' +
              optCls +
              '" data-quiz-idx="' +
              qIdx +
              '" data-opt-idx="' +
              optIdx +
              '">' +
              formatInlineCodeHtml(formatOptionPrefix(optText, optIdx)) +
              "</button>"
            );
          })
          .join("");

        var explainPrefix = isChosenCorrect
          ? "✅ 回答正确！"
          : "💡 别急，看看原因再选一次：";

        return (
          '<div class="quiz-card" data-quiz-card="' +
          qIdx +
          '">' +
          '<div class="quiz-q">' +
          formatInlineCodeHtml(formatQuestionPrefix(quiz.q, qIdx)) +
          "</div>" +
          '<div class="quiz-opts">' +
          optsHtml +
          "</div>" +
          '<div class="quiz-explain" id="quiz-explain-' +
          qIdx +
          '"' +
          (hasSaved ? "" : " hidden") +
          ">" +
          (hasSaved
            ? "<strong>" +
              explainPrefix +
              "</strong> " +
              formatInlineCodeHtml(quiz.explain)
            : "") +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var allCorrectNow = areAllLessonQuizzesCorrect(lesson);
    var autoDoneBannerHtml =
      '<div class="key-takeaway" id="quiz-all-correct-banner"' +
      (allCorrectNow ? "" : " hidden") +
      ">" +
      "🎉 <strong>全部答对！</strong>已自动为你点亮本课「已完成」进度勋章！" +
      "</div>";

    var bossHtml = "";
    if (lesson.bossChallenge) {
      var boss = lesson.bossChallenge;
      var tipsListHtml = Array.isArray(boss.tips)
        ? boss.tips
            .map(function (tip) {
              return "<li>" + escapeHtml(tip) + "</li>";
            })
            .join("")
        : "";

      bossHtml =
        '<div class="boss-card">' +
        "<div>" +
        '<span class="badge badge-ready" style="margin-bottom: 6px;">🏆 毕业终极实战检验</span>' +
        "<h3>" +
        escapeHtml(boss.title) +
        "</h3>" +
        "<p>" +
        escapeHtml(boss.desc) +
        "</p>" +
        "</div>" +
        '<a class="boss-link" href="' +
        escapeAttr(boss.href) +
        '">🎮 启动 5 关排障沙盘 →</a>' +
        (tipsListHtml
          ? '<details open style="width: 100%; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 10px; padding: 12px 16px;">' +
            '<summary style="cursor: pointer; font-weight: 700; font-size: 14px; color: #fde68a;">🎁 小白 5 关通关锦囊（点击可收起 / 展开）</summary>' +
            '<ul style="margin: 10px 0 0; padding-left: 20px; font-size: 13px; color: #e2e8f0; display: flex; flex-direction: column; gap: 6px;">' +
            tipsListHtml +
            "</ul>" +
            "</details>"
          : "") +
        "</div>";
    }

    var finishBtnLabel = nextLesson
      ? "✅ 标记本课已学完，进入下一课 →"
      : "✅ 标记本课已学完，返回路线图 →";

    paneEl.innerHTML =
      '<div class="story-block">' +
      "<h2>📝 随堂闯关小测（共 " +
      quizzes.length +
      " 题）</h2>" +
      "<p>点击选项立刻揭晓白话解析；全部答对会自动将本课标记为已完成，选错了也可以随时重选！</p>" +
      "</div>" +
      quizzesHtml +
      autoDoneBannerHtml +
      bossHtml +
      '<div class="pane-footer-nav">' +
      '<button type="button" class="btn-ghost" data-nav="#lesson/' +
      escapeAttr(lesson.id) +
      '/3">← 上一步：手把手实验</button>' +
      '<button type="button" class="btn-primary-blue" id="btn-complete-lesson">' +
      finishBtnLabel +
      "</button>" +
      "</div>";

    // Wire quiz option clicks inside paneEl
    paneEl.addEventListener("click", function (e) {
      var optBtn = e.target.closest(".quiz-opt[data-quiz-idx]");
      if (optBtn) {
        var qIdx = parseInt(optBtn.getAttribute("data-quiz-idx"), 10);
        var optIdx = parseInt(optBtn.getAttribute("data-opt-idx"), 10);
        var quiz = quizzes[qIdx];
        if (!quiz) return;

        if (!state.quizAnswers[lesson.id]) {
          state.quizAnswers[lesson.id] = {};
        }
        state.quizAnswers[lesson.id][qIdx] = optIdx;
        saveProgressState();

        var card = paneEl.querySelector('[data-quiz-card="' + qIdx + '"]');
        if (card) {
          var buttons = card.querySelectorAll(".quiz-opt");
          for (var b = 0; b < buttons.length; b++) {
            buttons[b].classList.remove("correct", "wrong");
          }
        }

        var isCorrect = optIdx === quiz.answer;
        optBtn.classList.add(isCorrect ? "correct" : "wrong");

        var explainEl = document.getElementById("quiz-explain-" + qIdx);
        if (explainEl) {
          var prefix = isCorrect
            ? "✅ 回答正确！"
            : "💡 别急，看看原因再选一次：";
          explainEl.innerHTML =
            "<strong>" + prefix + "</strong> " + formatInlineCodeHtml(quiz.explain);
          explainEl.hidden = false;
        }

        if (areAllLessonQuizzesCorrect(lesson)) {
          markLessonCompleted(lesson.id);
          var banner = document.getElementById("quiz-all-correct-banner");
          if (banner) {
            banner.hidden = false;
          }
        }
        return;
      }

      var completeBtn = e.target.closest("#btn-complete-lesson");
      if (completeBtn) {
        markLessonCompleted(lesson.id);
        if (nextLesson) {
          navigateTo("#lesson/" + nextLesson.id + "/1");
        } else {
          navigateTo("#roadmap");
        }
      }
    });
  }

  // ============================================================================
  // 6. Glossary Popover & Full Drawer
  // ============================================================================

  function findGlossaryEntry(rawTerm) {
    if (!rawTerm) return null;
    var target = String(rawTerm).trim().toLowerCase();
    if (!target) return null;
    var list = getGlossary();

    for (var i = 0; i < list.length; i++) {
      if (String(list[i].key || "").toLowerCase() === target) {
        return list[i];
      }
    }

    for (var j = 0; j < list.length; j++) {
      var item = list[j];
      if (String(item.term || "").toLowerCase() === target) {
        return item;
      }
      if (Array.isArray(item.aliases)) {
        for (var a = 0; a < item.aliases.length; a++) {
          if (String(item.aliases[a] || "").toLowerCase() === target) {
            return item;
          }
        }
      }
    }

    return null;
  }

  function showTermPopover(anchorEl, rawTermKey) {
    if (!dom.termPopover || !anchorEl) return;
    var entry = findGlossaryEntry(rawTermKey);
    if (!entry) {
      var list = getGlossary();
      if (!rawTermKey && list.length > 0) {
        entry = findGlossaryEntry("ospf") || list[0];
      }
    }
    if (!entry) return;

    if (dom.popTermTitle) dom.popTermTitle.textContent = entry.term || rawTermKey;
    if (dom.popTermStage) dom.popTermStage.textContent = entry.stage || "HCIA";
    if (dom.popTermFull) dom.popTermFull.textContent = entry.full || "";
    if (dom.popTermOneliner) dom.popTermOneliner.textContent = entry.oneLiner || "";
    if (dom.popTermAnalogy) {
      var analogyText = formatAnalogyText(entry.analogy);
      dom.popTermAnalogy.textContent = analogyText;
      dom.popTermAnalogy.hidden = !analogyText;
    }

    // Reset position before measuring so width is unconstrained by edge clipping
    dom.termPopover.style.left = "12px";
    dom.termPopover.style.top = "12px";
    dom.termPopover.hidden = false;

    var anchorRect = anchorEl.getBoundingClientRect();
    var popRect = dom.termPopover.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var margin = 12;

    var left = anchorRect.left;
    if (left + popRect.width > vw - margin) {
      left = vw - popRect.width - margin;
    }
    if (left < margin) {
      left = margin;
    }

    var top = anchorRect.bottom + 8;
    if (top + popRect.height > vh - margin) {
      var aboveTop = anchorRect.top - popRect.height - 8;
      top = aboveTop >= margin ? aboveTop : Math.max(margin, vh - popRect.height - margin);
    }

    dom.termPopover.style.left = Math.round(left) + "px";
    dom.termPopover.style.top = Math.round(top) + "px";
  }

  function hideTermPopover() {
    if (dom.termPopover) {
      dom.termPopover.hidden = true;
    }
  }

  function openGlossaryDrawer() {
    if (!dom.glossaryDrawer) return;
    hideTermPopover();
    closeMobileSidebar();
    renderGlossaryList();
    dom.glossaryDrawer.hidden = false;
    if (dom.glossarySearch) {
      dom.glossarySearch.focus();
    }
  }

  function closeGlossaryDrawer() {
    if (dom.glossaryDrawer) {
      dom.glossaryDrawer.hidden = true;
    }
  }

  function renderGlossaryList() {
    if (!dom.glossaryList) return;
    var list = getGlossary();
    var q = glossarySearchQuery.trim().toLowerCase();

    var filtered = list.filter(function (entry) {
      if (glossaryFilterStage !== "all" && entry.stage !== glossaryFilterStage) {
        return false;
      }
      if (!q) return true;

      var haystack = [
        entry.key,
        entry.term,
        Array.isArray(entry.aliases) ? entry.aliases.join(" ") : "",
        entry.full,
        entry.oneLiner,
        entry.analogy
      ]
        .join(" ")
        .toLowerCase();

      return haystack.indexOf(q) !== -1;
    });

    if (filtered.length === 0) {
      dom.glossaryList.innerHTML =
        '<div class="glossary-item">' +
        "<strong>没有找到匹配的术语</strong>" +
        "<p>试试搜缩写或大白话关键词，例如：OSPF、LSA、VLAN、网关、Stub，或切换上方阶段分类。</p>" +
        "</div>";
      return;
    }

    dom.glossaryList.innerHTML = filtered
      .map(function (entry) {
        var analogyText = formatAnalogyText(entry.analogy);
        return (
          '<div class="glossary-item">' +
          '<div class="glossary-item-head">' +
          "<div>" +
          "<strong>" +
          escapeHtml(entry.term) +
          "</strong>" +
          (entry.full
            ? '<div class="term-full">' + escapeHtml(entry.full) + "</div>"
            : "") +
          "</div>" +
          '<span class="badge ' +
          stageBadgeClass(entry.stage) +
          '">' +
          escapeHtml(entry.stage) +
          "</span>" +
          "</div>" +
          "<p>" +
          escapeHtml(entry.oneLiner) +
          "</p>" +
          (analogyText
            ? '<div class="term-analogy">' + escapeHtml(analogyText) + "</div>"
            : "") +
          "</div>"
        );
      })
      .join("");
  }

  // ============================================================================
  // 7. Event Wiring & Bootstrap
  // ============================================================================

  function bindGlobalEvents() {
    // Brand box & Roadmap button -> #roadmap
    if (dom.navHome) {
      dom.navHome.addEventListener("click", function () {
        activeStageNavId = null;
        navigateTo("#roadmap");
      });
      dom.navHome.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activeStageNavId = null;
          navigateTo("#roadmap");
        }
      });
    }

    if (dom.btnRoadmap) {
      dom.btnRoadmap.addEventListener("click", function () {
        activeStageNavId = null;
        navigateTo("#roadmap");
      });
    }

    // Mobile sidebar toggle
    if (dom.btnMobileMenu && dom.sidebar) {
      dom.btnMobileMenu.addEventListener("click", function (e) {
        e.stopPropagation();
        dom.sidebar.classList.toggle("open");
      });
    }

    // Sidebar lessons click
    if (dom.sidebarLessons) {
      dom.sidebarLessons.addEventListener("click", function (e) {
        var btn = e.target.closest(".lesson-link[data-lesson-id]");
        if (!btn) return;
        var lid = btn.getAttribute("data-lesson-id");
        if (lid) {
          navigateTo("#lesson/" + lid + "/1");
        }
      });
    }

    // Sidebar stages click -> #roadmap + smooth scroll to #stage-${stage.id}
    if (dom.sidebarStages) {
      dom.sidebarStages.addEventListener("click", function (e) {
        var btn = e.target.closest(".nav-pill[data-stage-id]");
        if (!btn) return;
        var stageId = btn.getAttribute("data-stage-id");
        if (!stageId) return;

        activeStageNavId = stageId;
        closeMobileSidebar();
        hideTermPopover();
        syncSidebarActivePills();

        var stageDomId = "stage-" + stageId;
        if (currentRoute.type === "roadmap") {
          scrollToStageSection(stageDomId);
        } else {
          pendingStageScrollId = stageDomId;
          window.location.hash = "#roadmap";
        }
      });
    }

    // Glossary drawer open/close/search/filter
    if (dom.btnOpenGlossary) {
      dom.btnOpenGlossary.addEventListener("click", openGlossaryDrawer);
    }
    if (dom.btnTopGlossary) {
      dom.btnTopGlossary.addEventListener("click", openGlossaryDrawer);
    }
    if (dom.btnCloseGlossary) {
      dom.btnCloseGlossary.addEventListener("click", closeGlossaryDrawer);
    }
    if (dom.glossaryDrawer) {
      dom.glossaryDrawer.addEventListener("click", function (e) {
        if (e.target === dom.glossaryDrawer) {
          closeGlossaryDrawer();
        }
      });
    }
    if (dom.glossarySearch) {
      dom.glossarySearch.addEventListener("input", function () {
        glossarySearchQuery = dom.glossarySearch.value || "";
        renderGlossaryList();
      });
    }
    if (dom.glossaryFilters) {
      dom.glossaryFilters.addEventListener("click", function (e) {
        var chip = e.target.closest(".filter-chip[data-filter]");
        if (!chip) return;
        glossaryFilterStage = chip.getAttribute("data-filter") || "all";
        var chips = dom.glossaryFilters.querySelectorAll(".filter-chip");
        for (var i = 0; i < chips.length; i++) {
          chips[i].classList.toggle("active", chips[i] === chip);
        }
        renderGlossaryList();
      });
    }

    // Popover close button
    if (dom.popClose) {
      dom.popClose.addEventListener("click", function (e) {
        e.stopPropagation();
        hideTermPopover();
      });
    }

    // Global delegated clicks: .term[data-term], [data-nav], [data-action="open-glossary"], outside clicks
    document.addEventListener("click", function (e) {
      var termEl = e.target.closest(".term[data-term]");
      if (termEl) {
        e.stopPropagation();
        showTermPopover(termEl, termEl.getAttribute("data-term"));
        return;
      }

      var demoTermEl = e.target.closest(".demo-term");
      if (demoTermEl) {
        e.stopPropagation();
        showTermPopover(demoTermEl, "ospf");
        return;
      }

      if (
        dom.termPopover &&
        !dom.termPopover.hidden &&
        !e.target.closest("#term-popover")
      ) {
        hideTermPopover();
      }

      if (
        dom.sidebar &&
        dom.sidebar.classList.contains("open") &&
        !e.target.closest("#sidebar") &&
        !e.target.closest("#btn-mobile-menu")
      ) {
        closeMobileSidebar();
      }

      var openGlossaryBtn = e.target.closest('[data-action="open-glossary"]');
      if (openGlossaryBtn) {
        openGlossaryDrawer();
        return;
      }

      var navEl = e.target.closest("[data-nav]");
      if (navEl) {
        var targetHash = navEl.getAttribute("data-nav");
        if (targetHash) {
          if (targetHash === "#roadmap") {
            activeStageNavId = null;
          }
          navigateTo(targetHash);
        }
      }
    });

    // Keyboard accessibility for [role="button"][data-nav] cards & Escape dismissal
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (dom.termPopover && !dom.termPopover.hidden) {
          hideTermPopover();
        }
        if (dom.glossaryDrawer && !dom.glossaryDrawer.hidden) {
          closeGlossaryDrawer();
        }
        closeMobileSidebar();
        return;
      }

      if (e.key === "Enter" || e.key === " ") {
        var active = document.activeElement;
        if (
          active &&
          active.getAttribute("role") === "button" &&
          active.hasAttribute("data-nav")
        ) {
          e.preventDefault();
          navigateTo(active.getAttribute("data-nav"));
        }
      }
    });

    window.addEventListener("hashchange", handleRouteChange);
  }

  function init() {
    if (dom.glossaryCount) {
      dom.glossaryCount.textContent = String(getGlossary().length);
    }
    renderSidebarStages();
    bindGlobalEvents();
    handleRouteChange();
  }

  init();
})();
