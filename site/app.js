(function () {
  "use strict";

  var USER_STORAGE_KEY = "datacom_camp_user_v1";
  var SIDEBAR_COLLAPSED_KEY = "datacom_camp_sidebar_collapsed_v1";

  var currentUser = loadSavedUser();
  var state = createDefaultState();
  var syncStatus = currentUser ? "syncing" : "guest";
  var lastSyncedAt = "";
  var syncSaveTimer = null;
  var currentRoute = { type: "roadmap" };
  var lastRenderedLessonId = null;
  var pendingStageScrollId = null;
  var activeStageNavId = null;
  var glossaryFilterStage = "all";
  var glossarySearchQuery = "";
  var cheatsheetFilterCat = "all";
  var cheatsheetSearchQuery = "";
  var roadmapFilterStage = "all";
  var roadmapSearchQuery = "";
  var sidebarStageOpen = {
    ZERO: true,
    HCIA: true,
    "HCIP-Core": false,
    "HCIP-Adv": false
  };
  var examState = {
    stage: "all",
    qType: "all",
    mode: "practice",
    count: 10,
    questions: [],
    answers: {},
    submitted: false,
    reviewWrongOnly: false,
    timeLeftSec: 0,
    timedTotalSec: 900,
    autoSubmitted: false,
    masteredInRun: 0
  };
  var examTimerId = null;

  // Cached static DOM references (matched 1:1 against site/index.html)
  var dom = {
    appShell: document.querySelector(".app-shell"),
    sidebar: document.getElementById("sidebar"),
    btnCloseSidebar: document.getElementById("btn-close-sidebar"),
    navHome: document.getElementById("nav-home"),
    globalProgressText: document.getElementById("global-progress-text"),
    globalProgressFill: document.getElementById("global-progress-fill"),
    sidebarUserLabel: document.getElementById("sidebar-user-label"),
    btnSidebarUser: document.getElementById("btn-sidebar-user"),
    btnSidebarLogout: document.getElementById("btn-sidebar-logout"),
    progressSyncTip: document.getElementById("progress-sync-tip"),
    btnTopUser: document.getElementById("btn-top-user"),
    userModal: document.getElementById("user-modal"),
    btnCloseUserModal: document.getElementById("btn-close-user-modal"),
    userLoginForm: document.getElementById("user-login-form"),
    userNameInput: document.getElementById("user-name-input"),
    userModalMsg: document.getElementById("user-modal-msg"),
    userExistingList: document.getElementById("user-existing-list"),
    btnModalLogout: document.getElementById("btn-modal-logout"),
    btnRoadmap: document.getElementById("btn-roadmap"),
    btnExam: document.getElementById("btn-exam"),
    examQCount: document.getElementById("exam-q-count"),
    btnOpenGlossary: document.getElementById("btn-open-glossary"),
    glossaryCount: document.getElementById("glossary-count"),
    btnOpenCheatsheet: document.getElementById("btn-open-cheatsheet"),
    cheatsheetCount: document.getElementById("cheatsheet-count"),
    sidebarLessonCount: document.getElementById("sidebar-lesson-count"),
    sidebarLessons: document.getElementById("sidebar-lessons"),
    sidebarStages: document.getElementById("sidebar-stages"),
    btnSidebarToggle: document.getElementById("btn-sidebar-toggle"),
    btnMobileMenu: document.getElementById("btn-mobile-menu"),
    breadcrumb: document.getElementById("breadcrumb"),
    btnTopCheatsheet: document.getElementById("btn-top-cheatsheet"),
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
    glossaryList: document.getElementById("glossary-list"),
    cheatsheetDrawer: document.getElementById("cheatsheet-drawer"),
    btnCloseCheatsheet: document.getElementById("btn-close-cheatsheet"),
    cheatsheetSearch: document.getElementById("cheatsheet-search"),
    cheatsheetFilters: document.getElementById("cheatsheet-filters"),
    cheatsheetList: document.getElementById("cheatsheet-list")
  };

  function getGlossary() {
    return Array.isArray(window.DATACOM_GLOSSARY) ? window.DATACOM_GLOSSARY : [];
  }

  function getCurriculumStages() {
    var cur = window.DATACOM_CURRICULUM;
    return cur && Array.isArray(cur.stages) ? cur.stages : [];
  }

  function getLessons() {
    var raw = Array.isArray(window.DATACOM_LESSONS) ? window.DATACOM_LESSONS.slice() : [];
    raw.sort(function (a, b) {
      var oa = a && typeof a.order === "number" ? a.order : 9999;
      var ob = b && typeof b.order === "number" ? b.order : 9999;
      if (oa !== ob) return oa - ob;
      return String((a && a.id) || "").localeCompare(String((b && b.id) || ""));
    });
    return raw;
  }

  function getCheatsheet() {
    return Array.isArray(window.DATACOM_CHEATSHEET) ? window.DATACOM_CHEATSHEET : [];
  }

  function getExamBank() {
    return Array.isArray(window.DATACOM_EXAM_BANK) ? window.DATACOM_EXAM_BANK : [];
  }

  function countCheatsheetCommands() {
    var groups = getCheatsheet();
    var total = 0;
    for (var i = 0; i < groups.length; i++) {
      if (Array.isArray(groups[i].commands)) {
        total += groups[i].commands.length;
      }
    }
    return total;
  }

  function countTotalQuizzes() {
    var lessons = getLessons();
    var total = 0;
    for (var i = 0; i < lessons.length; i++) {
      if (Array.isArray(lessons[i].quizzes)) {
        total += lessons[i].quizzes.length;
      }
    }
    return total + getExamBank().length;
  }

  function getTotalCurriculumModules() {
    var stages = getCurriculumStages();
    var total = 0;
    for (var i = 0; i < stages.length; i++) {
      total += Array.isArray(stages[i].modules) ? stages[i].modules.length : 0;
    }
    return total;
  }

  // ============================================================================
  // 1. Progress & LocalStorage State
  // ============================================================================

  function createDefaultState() {
    return {
      completedLessons: {},
      completedLabs: {},
      completedCliDrills: {},
      quizAnswers: {},
      wrongQuestions: {}
    };
  }

  function loadSavedUser() {
    try {
      var raw = window.localStorage.getItem(USER_STORAGE_KEY);
      if (!raw) return "";
      var name = String(raw).trim();
      return name.length >= 1 && name.length <= 24 ? name : "";
    } catch (_err) {
      return "";
    }
  }

  function saveCurrentUserName(name) {
    try {
      if (name) {
        window.localStorage.setItem(USER_STORAGE_KEY, name);
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (_err) {
      // Ignore storage quota or strict privacy errors
    }
  }

  function normalizeProgressState(parsed) {
    var fallback = createDefaultState();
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
      completedCliDrills:
        parsed.completedCliDrills && typeof parsed.completedCliDrills === "object"
          ? parsed.completedCliDrills
          : {},
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === "object"
          ? parsed.quizAnswers
          : {},
      wrongQuestions:
        parsed.wrongQuestions && typeof parsed.wrongQuestions === "object"
          ? parsed.wrongQuestions
          : {}
    };
  }

  function formatSyncTimeShort(isoStr) {
    if (!isoStr) return "";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    var hh = String(d.getHours());
    var mm = String(d.getMinutes());
    if (hh.length < 2) hh = "0" + hh;
    if (mm.length < 2) mm = "0" + mm;
    return hh + ":" + mm;
  }

  function updateUserUI() {
    if (dom.sidebarUserLabel) {
      dom.sidebarUserLabel.textContent = currentUser
        ? "👤 " + currentUser
        : "👤 未登录";
    }
    if (dom.btnSidebarUser) {
      dom.btnSidebarUser.textContent = currentUser ? "切换" : "登录";
    }
    if (dom.btnSidebarLogout) {
      dom.btnSidebarLogout.hidden = !currentUser;
    }
    if (dom.btnTopUser) {
      dom.btnTopUser.textContent = currentUser ? "👤 " + currentUser : "👤 登录";
      dom.btnTopUser.classList.toggle("is-logged-in", Boolean(currentUser));
    }
    if (dom.btnModalLogout) {
      dom.btnModalLogout.hidden = !currentUser;
    }
    if (dom.progressSyncTip) {
      if (!currentUser) {
        dom.progressSyncTip.className = "progress-tip";
        dom.progressSyncTip.textContent = "未登录（空进度）· 登录后进度同步至 NAS";
      } else if (syncStatus === "syncing") {
        dom.progressSyncTip.className = "progress-tip";
        dom.progressSyncTip.textContent = "⏳ 正在与 NAS 同步进度…";
      } else if (syncStatus === "error") {
        dom.progressSyncTip.className = "progress-tip user-sync-warn";
        dom.progressSyncTip.textContent = "⚠️ NAS 同步失败，请检查网络连接";
      } else {
        var t = formatSyncTimeShort(lastSyncedAt);
        dom.progressSyncTip.className = "progress-tip user-sync-ok";
        dom.progressSyncTip.textContent = t
          ? "✅ 已同步至 NAS（" + t + "）"
          : "✅ 进度自动同步至 NAS";
      }
    }
  }

  function recordWrongQuestion(qid) {
    if (!qid) return;
    if (!state.wrongQuestions) state.wrongQuestions = {};
    state.wrongQuestions[qid] = true;
  }

  function clearWrongQuestion(qid) {
    if (!qid || !state.wrongQuestions) return false;
    if (Object.prototype.hasOwnProperty.call(state.wrongQuestions, qid)) {
      delete state.wrongQuestions[qid];
      return true;
    }
    return false;
  }

  function getWrongQuestionCount() {
    if (!state.wrongQuestions) return 0;
    return Object.keys(state.wrongQuestions).length;
  }

  function clearAllWrongQuestions() {
    state.wrongQuestions = {};
    saveProgressState();
  }

  function flushSaveProgressToServer() {
    if (!currentUser || typeof window.fetch !== "function") return;
    var userSnapshot = currentUser;
    var payload = JSON.stringify({ progress: state });
    syncStatus = "syncing";
    updateUserUI();
    window
      .fetch("api/progress?user=" + encodeURIComponent(userSnapshot), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: payload,
        cache: "no-store"
      })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (currentUser !== userSnapshot) return;
        syncStatus = "synced";
        lastSyncedAt = (data && data.updatedAt) || new Date().toISOString();
        updateUserUI();
      })
      .catch(function () {
        if (currentUser !== userSnapshot) return;
        syncStatus = "error";
        updateUserUI();
      });
  }

  function saveProgressState() {
    if (!currentUser) {
      syncStatus = "guest";
      updateUserUI();
      return;
    }
    if (syncSaveTimer) {
      window.clearTimeout(syncSaveTimer);
    }
    syncSaveTimer = window.setTimeout(function () {
      syncSaveTimer = null;
      flushSaveProgressToServer();
    }, 120);
  }

  function syncProgressFromServer(username, onDone) {
    if (!username || typeof window.fetch !== "function") {
      syncStatus = username ? "error" : "guest";
      updateUserUI();
      if (typeof onDone === "function") onDone(false);
      return;
    }
    syncStatus = "syncing";
    updateUserUI();
    window
      .fetch("api/progress?user=" + encodeURIComponent(username), {
        cache: "no-store"
      })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (currentUser !== username) return;
        state = normalizeProgressState(data && data.progress);
        syncStatus = "synced";
        lastSyncedAt = (data && data.updatedAt) || "";
        updateUserUI();
        updateProgressAndSidebarUI();
        handleRouteChange();
        if (typeof onDone === "function") onDone(true, data);
      })
      .catch(function () {
        if (currentUser !== username) return;
        syncStatus = "error";
        updateUserUI();
        if (typeof onDone === "function") onDone(false);
      });
  }

  function showUserModalMsg(text, tone) {
    if (!dom.userModalMsg) return;
    dom.userModalMsg.hidden = false;
    dom.userModalMsg.className = "user-modal-msg " + (tone || "");
    dom.userModalMsg.textContent = text;
  }

  function loadExistingUsersForModal() {
    if (!dom.userExistingList || typeof window.fetch !== "function") return;
    dom.userExistingList.innerHTML =
      '<span class="user-empty-tip">正在读取 NAS 用户列表…</span>';
    window
      .fetch("api/users", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        var users = (data && Array.isArray(data.users) && data.users) || [];
        if (users.length === 0) {
          dom.userExistingList.innerHTML =
            '<span class="user-empty-tip">暂无已保存账号，在上方输入新用户名即可创建！</span>';
          return;
        }
        dom.userExistingList.innerHTML = users
          .map(function (u) {
            var activeCls = u.user === currentUser ? " active" : "";
            return (
              '<button type="button" class="user-chip' +
              activeCls +
              '" data-pick-user="' +
              escapeAttr(u.user) +
              '">' +
              escapeHtml(u.user) +
              " <small>(" +
              String(u.completedCount || 0) +
              " 课)</small></button>"
            );
          })
          .join("");
      })
      .catch(function () {
        dom.userExistingList.innerHTML =
          '<span class="user-empty-tip">暂时无法读取用户列表，你仍可直接输入用户名登录。</span>';
      });
  }

  function openUserModal() {
    if (!dom.userModal) return;
    hideTermPopover();
    closeGlossaryDrawer();
    closeCheatsheetDrawer();
    closeMobileSidebar();
    dom.userModal.hidden = false;
    if (dom.userModalMsg) dom.userModalMsg.hidden = true;
    if (dom.userNameInput) {
      dom.userNameInput.value = currentUser || "";
      dom.userNameInput.focus();
    }
    updateUserUI();
    loadExistingUsersForModal();
  }

  function closeUserModal() {
    if (dom.userModal) {
      dom.userModal.hidden = true;
    }
  }

  function loginUser(rawName) {
    var name = String(rawName || "").trim();
    if (name.length < 1 || name.length > 24 || /[\/\\]|\.\./.test(name)) {
      showUserModalMsg("请输入 1~24 位合法用户名（不要包含 / 或 \\）。", "err");
      return;
    }
    if (syncSaveTimer) {
      window.clearTimeout(syncSaveTimer);
      syncSaveTimer = null;
    }
    currentUser = name;
    saveCurrentUserName(name);
    state = createDefaultState();
    lastSyncedAt = "";
    syncStatus = "syncing";
    updateUserUI();
    updateProgressAndSidebarUI();
    showUserModalMsg("正在登录并从 NAS 拉取 " + name + " 的进度…", "info");
    syncProgressFromServer(name, function (ok) {
      if (ok) {
        closeUserModal();
      } else {
        showUserModalMsg("已切换为 " + name + "，但暂时连不上 NAS 同步接口，请稍后重试。", "err");
      }
    });
  }

  function logoutUser() {
    if (syncSaveTimer) {
      window.clearTimeout(syncSaveTimer);
      syncSaveTimer = null;
    }
    currentUser = "";
    saveCurrentUserName("");
    state = createDefaultState();
    lastSyncedAt = "";
    syncStatus = "guest";
    updateUserUI();
    updateProgressAndSidebarUI();
    closeUserModal();
    handleRouteChange();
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

  function markCliDrillDone(lessonId) {
    if (!lessonId) return;
    if (!state.completedCliDrills) state.completedCliDrills = {};
    state.completedCliDrills[lessonId] = true;
    saveProgressState();

    var cliBadge = document.getElementById("lesson-cli-badge");
    if (cliBadge) {
      cliBadge.className = "badge badge-ready";
      cliBadge.textContent = "⌨️ 实机 CLI 已通关";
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
    if (dom.sidebarLessonCount) {
      dom.sidebarLessonCount.textContent = total + " 课";
    }
    if (dom.glossaryCount) {
      dom.glossaryCount.textContent = String(getGlossary().length);
    }
    if (dom.examQCount) {
      dom.examQCount.textContent = String(countTotalQuizzes());
    }
    if (dom.cheatsheetCount) {
      dom.cheatsheetCount.textContent = String(countCheatsheetCommands());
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
    return "<p>" + formatInlineCodeHtml(trimmed) + "</p>";
  }

  function getModuleLessonIds(mod) {
    if (!mod) return [];
    if (Array.isArray(mod.lessonIds) && mod.lessonIds.length > 0) {
      return mod.lessonIds.filter(Boolean);
    }
    if (mod.lessonId) return [mod.lessonId];
    return [];
  }

  function lessonDisplayCode(lesson, fallbackIdx) {
    if (lesson && lesson.code) return String(lesson.code);
    if (lesson && lesson.order !== undefined && lesson.order !== null) {
      return String(lesson.order);
    }
    return String((fallbackIdx || 0) + 1);
  }

  function stageBadgeClass(stageId) {
    if (stageId === "ZERO") return "badge-zero";
    if (stageId === "HCIA") return "badge-hcia";
    if (stageId === "HCIP-Core") return "badge-hcip-core";
    if (stageId === "HCIP-Adv") return "badge-hcip-adv";
    return "badge-plan";
  }

  function stageIcon(stageId) {
    if (stageId === "ZERO") return "🐣";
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

  function stageShortLabel(stageId) {
    if (stageId === "ZERO") return "阶段 0 · 零基础启蒙";
    if (stageId === "HCIA") return "HCIA V2.0 入门";
    if (stageId === "HCIP-Core") return "HCIP-Core 核心";
    if (stageId === "HCIP-Adv") return "HCIP-Adv 高阶";
    return stageId || "课程";
  }

  function renderSidebarLessons() {
    if (!dom.sidebarLessons) return;
    var lessons = getLessons();
    var stages = getCurriculumStages();
    var knownStageOrder = [];
    var grouped = {};

    for (var s = 0; s < stages.length; s++) {
      var stId = stages[s].id;
      if (!grouped[stId]) {
        grouped[stId] = [];
        knownStageOrder.push(stId);
      }
    }

    for (var i = 0; i < lessons.length; i++) {
      var l = lessons[i];
      var sid = l.stage || "HCIA";
      if (!grouped[sid]) {
        grouped[sid] = [];
        knownStageOrder.push(sid);
      }
      grouped[sid].push(l);
    }

    var html = knownStageOrder
      .map(function (stId) {
        var list = grouped[stId] || [];
        var doneCount = 0;
        for (var k = 0; k < list.length; k++) {
          if (state.completedLessons[list[k].id]) doneCount++;
        }
        var total = list.length;
        var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
        var isOpen = Boolean(sidebarStageOpen[stId]);

        var listHtml = "";
        if (isOpen) {
          if (list.length === 0) {
            listHtml =
              '<div class="sidebar-stage-empty">本阶段互动课整理中，可先浏览大纲</div>';
          } else {
            listHtml = list
              .map(function (lesson, idx) {
                var isDone = Boolean(state.completedLessons[lesson.id]);
                var isActive =
                  currentRoute.type === "lesson" &&
                  currentRoute.lessonId === lesson.id;
                var orderLabel = isDone ? "✓" : lessonDisplayCode(lesson, idx);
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
                  escapeHtml(lesson.duration || "") +
                  "</span>" +
                  "</span>" +
                  "</button>"
                );
              })
              .join("");
          }
        }

        return (
          '<div class="sidebar-stage-group' +
          (isOpen ? " open" : "") +
          '">' +
          '<button type="button" class="sidebar-stage-toggle" data-toggle-stage="' +
          escapeAttr(stId) +
          '" aria-expanded="' +
          (isOpen ? "true" : "false") +
          '">' +
          '<span class="stage-toggle-left">' +
          '<span class="stage-chevron">' +
          (isOpen ? "▾" : "▸") +
          "</span>" +
          "<span>" +
          stageIcon(stId) +
          " " +
          escapeHtml(stageShortLabel(stId)) +
          "</span>" +
          "</span>" +
          '<span class="stage-toggle-count">' +
          doneCount +
          "/" +
          total +
          "</span>" +
          "</button>" +
          '<div class="sidebar-stage-bar"><div class="sidebar-stage-bar-fill" style="width: ' +
          pct +
          '%"></div></div>' +
          (isOpen ? '<div class="sidebar-stage-list">' + listHtml + "</div>" : "") +
          "</div>"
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
          '<span class="nav-label" title="' +
          escapeAttr(stage.shortName || stage.title) +
          '">' +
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
      } else {
        dom.btnRoadmap.classList.remove("active");
      }
    }
    if (dom.btnExam) {
      dom.btnExam.classList.toggle("active", currentRoute.type === "exam");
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

    if (clean === "exam") {
      return { type: "exam" };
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

    if (route.type !== "exam") {
      stopExamTimer();
    }

    if (route.type !== "roadmap") {
      activeStageNavId = null;
    } else if (route.stageDomId) {
      pendingStageScrollId = route.stageDomId;
    }

    // Auto-expand active lesson's stage accordion in sidebar
    if (route.type === "lesson") {
      var activeFound = findLessonById(route.lessonId);
      if (activeFound && activeFound.lesson && activeFound.lesson.stage) {
        sidebarStageOpen[activeFound.lesson.stage] = true;
      }
    }

    updateProgressAndSidebarUI();

    if (route.type === "lesson") {
      renderLessonView(route.lessonId, route.step);
    } else if (route.type === "module") {
      renderModuleView(route.moduleId);
    } else if (route.type === "exam") {
      renderExamView();
    } else {
      renderRoadmapView();
    }
  }

  // ============================================================================
  // 5. View Renderers
  // ============================================================================

  function getFeaturedStarterLessons(allLessons) {
    var preferredIds = [
      "zero-01-network-world",
      "zero-02-binary-hex",
      "zero-03-osi-tcp-udp",
      "zero-04-yunshan-cli",
      "hcia-1-1-mac-switch",
      "hcia-1-2-ipv4-mask",
      "hcia-1-3-subnetting",
      "hcia-1-4-arp-gateway"
    ];
    var byId = {};
    for (var i = 0; i < allLessons.length; i++) {
      byId[allLessons[i].id] = allLessons[i];
    }
    var picked = [];
    for (var p = 0; p < preferredIds.length; p++) {
      if (byId[preferredIds[p]]) {
        picked.push(byId[preferredIds[p]]);
      }
    }
    if (picked.length > 0) return picked;
    return allLessons.slice(0, 3);
  }

  function computeStageLessonProgress(stage) {
    var lessons = getLessons();
    var stageLessons = [];
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].stage === stage.id) {
        stageLessons.push(lessons[i]);
      }
    }
    var done = 0;
    for (var j = 0; j < stageLessons.length; j++) {
      if (state.completedLessons[stageLessons[j].id]) done++;
    }
    var total = stageLessons.length;
    var pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done: done, total: total, pct: pct };
  }

  function renderRoadmapStagesMarkup() {
    var stages = getCurriculumStages();
    var q = roadmapSearchQuery.trim().toLowerCase();
    var matchCount = 0;
    var blocksHtml = "";

    var allLessonsMap = {};
    var allLessonsList = getLessons();
    for (var li = 0; li < allLessonsList.length; li++) {
      allLessonsMap[allLessonsList[li].id] = allLessonsList[li];
    }

    for (var s = 0; s < stages.length; s++) {
      var stage = stages[s];
      if (
        roadmapFilterStage !== "all" &&
        roadmapFilterStage !== "todo" &&
        stage.id !== roadmapFilterStage
      ) {
        continue;
      }

      var mods = stage.modules || [];
      var filteredMods = mods.filter(function (mod) {
        if (roadmapFilterStage === "todo") {
          var todoIds = getModuleLessonIds(mod);
          if (
            todoIds.length > 0 &&
            todoIds.every(function (id) {
              return Boolean(state.completedLessons[id]);
            })
          ) {
            return false;
          }
        }
        if (!q) return true;
        var pointText = Array.isArray(mod.points)
          ? mod.points
              .map(function (pt) {
                return (pt.title || "") + " " + (pt.desc || "");
              })
              .join(" ")
          : "";
        var subLessonText = getModuleLessonIds(mod)
          .map(function (id) {
            var sl = allLessonsMap[id];
            return sl ? (sl.code || "") + " " + (sl.title || "") : "";
          })
          .join(" ");
        var haystack = [
          stage.id,
          stage.shortName,
          stage.title,
          mod.title,
          mod.summary,
          Array.isArray(mod.tags) ? mod.tags.join(" ") : "",
          pointText,
          subLessonText
        ]
          .join(" ")
          .toLowerCase();
        return haystack.indexOf(q) !== -1;
      });

      if (filteredMods.length === 0) continue;
      matchCount += filteredMods.length;

      var badgeCls = stage.badgeClass || stageBadgeClass(stage.id);
      var stageProg = computeStageLessonProgress(stage);
      var modulesHtml = filteredMods
        .map(function (mod) {
          var modIds = getModuleLessonIds(mod);
          var hasLesson = modIds.length > 0;
          var doneInMod = 0;
          for (var d = 0; d < modIds.length; d++) {
            if (state.completedLessons[modIds[d]]) doneInMod++;
          }
          var isModuleDone = hasLesson && doneInMod === modIds.length;
          var targetHash =
            modIds.length === 1
              ? "#lesson/" + modIds[0] + "/1"
              : "#module/" + mod.id;
          var tagsHtml = (mod.tags || [])
            .map(function (t) {
              return '<span class="mini-tag">' + escapeHtml(t) + "</span>";
            })
            .join("");
          if (isModuleDone) {
            tagsHtml +=
              '<span class="mini-tag" style="background: var(--emerald-soft); color: var(--emerald); font-weight: 700;">✓ 已完成</span>';
          } else if (modIds.length > 1) {
            tagsHtml +=
              '<span class="mini-tag" style="background: var(--primary-soft); color: var(--primary); font-weight: 700;">进度 ' +
              doneInMod +
              "/" +
              modIds.length +
              "</span>";
          }

          var singleLesson = modIds.length === 1 ? allLessonsMap[modIds[0]] : null;
          var singleCode = singleLesson ? lessonDisplayCode(singleLesson) : "";
          var badgeText =
            modIds.length > 1
              ? "✨ 含 " + modIds.length + " 节精讲微课"
              : hasLesson
              ? singleCode
                ? "✨ 第 " + singleCode + " 课 · 精讲微课"
                : "✨ 已有互动课"
              : "📋 官方大纲解读";

          var subListHtml = "";
          if (modIds.length > 1) {
            subListHtml =
              '<div class="module-sub-list">' +
              modIds
                .map(function (lid) {
                  var subL = allLessonsMap[lid];
                  if (!subL) return "";
                  var subDone = Boolean(state.completedLessons[lid]);
                  var code = lessonDisplayCode(subL);
                  return (
                    '<button type="button" class="module-sub-pill' +
                    (subDone ? " done" : "") +
                    '" data-nav="#lesson/' +
                    escapeAttr(lid) +
                    '/1" title="' +
                    escapeAttr(subL.title) +
                    '">' +
                    (subDone ? "✓ " : "") +
                    escapeHtml(code) +
                    "</button>"
                  );
                })
                .join("") +
              "</div>";
          }

          var cardBodyHtml =
            "<div>" +
            '<div class="module-meta">' +
            '<span class="badge ' +
            (hasLesson ? "badge-ready" : "badge-plan") +
            '">' +
            badgeText +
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
            "</div>";

          if (modIds.length > 1) {
            return (
              '<div class="module-card has-lesson has-sub-lessons">' +
              '<div class="module-card-main" role="button" tabindex="0" data-nav="' +
              escapeAttr(targetHash) +
              '">' +
              cardBodyHtml +
              "</div>" +
              subListHtml +
              "</div>"
            );
          }

          return (
            '<div class="module-card' +
            (hasLesson ? " has-lesson" : "") +
            '" role="button" tabindex="0" data-nav="' +
            escapeAttr(targetHash) +
            '">' +
            cardBodyHtml +
            "</div>"
          );
        })
        .join("");

      blocksHtml +=
        '<section class="stage-block" id="stage-' +
        escapeAttr(stage.id) +
        '">' +
        '<div class="stage-block-header">' +
        '<div class="stage-header-main">' +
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
        '<div class="stage-header-side">' +
        '<div class="doc-source-pill">📄 ' +
        escapeHtml(stage.sourceDoc) +
        "</div>" +
        '<div class="stage-progress-box">' +
        '<div class="stage-progress-label">' +
        "<span>本阶段互动课进度</span>" +
        "<strong>" +
        stageProg.done +
        " / " +
        stageProg.total +
        " 已完成</strong>" +
        "</div>" +
        '<div class="progress-bar-bg">' +
        '<div class="progress-bar-fill" style="width: ' +
        stageProg.pct +
        '%"></div>' +
        "</div>" +
        "</div>" +
        "</div>" +
        "</div>" +
        '<div class="module-grid">' +
        modulesHtml +
        "</div>" +
        "</section>";
    }

    if (!blocksHtml) {
      blocksHtml =
        '<div class="lesson-pane" style="text-align: center; padding: 36px 24px;">' +
        "<h3>没有找到匹配的章节</h3>" +
        "<p style=\"color: var(--text-muted);\">试试换个关键词（如 OSPF、VLAN、BGP、IPv6），或切回「全部」查看完整大纲。</p>" +
        "</div>";
    }

    return { html: blocksHtml, count: matchCount };
  }

  function refreshRoadmapStagesDOM() {
    var container = document.getElementById("roadmap-stages-container");
    var countEl = document.getElementById("roadmap-match-count");
    if (!container) return;
    var result = renderRoadmapStagesMarkup();
    container.innerHTML = result.html;
    if (countEl) {
      countEl.textContent = "匹配 " + result.count + " 个章节";
    }
  }

  function renderRoadmapView() {
    if (!dom.appMain) return;
    if (dom.breadcrumb) {
      dom.breadcrumb.textContent = "首页 / 全景学习路线图";
    }

    var lessons = getLessons();
    var starterLessons = getFeaturedStarterLessons(lessons);
    var totalModules = getTotalCurriculumModules();
    var totalQuizzes = countTotalQuizzes();
    var firstLessonId = lessons.length > 0 ? lessons[0].id : "zero-01-network-world";

    var heroHtml =
      '<section class="hero-banner">' +
      '<div class="hero-eyebrow">🐣 零基础保姆版 · 阶段 0 启蒙 → HCIA V2.0 → HCIP V1.0 · 已上线 ' +
      lessons.length +
      " 节互动课</div>" +
      "<h1>把天书般的网络协议，翻译成看得见的人话与实验</h1>" +
      "<p>不用怕满屏英文缩写！哪怕你连「二进制」「网关」「黑框命令」都没听说过，这里也从最基础的 8 盏电灯和快递信封讲起。跟着「学 → 看 → 练 → 测」四步走，一步不跳学会大公司网络与排障。</p>" +
      '<div class="hero-actions">' +
      '<button type="button" class="btn-primary" data-nav="#lesson/' +
      escapeAttr(firstLessonId) +
      '/1">🐣 从零基础第 0-1 课开始</button>' +
      '<button type="button" class="btn-secondary-hero" data-nav="#exam">🎯 综合模拟自测（' +
      totalQuizzes +
      " 题）</button>" +
      '<button type="button" class="btn-secondary-hero" data-action="open-cheatsheet">⌨️ 华为命令速查</button>' +
      '<button type="button" class="btn-secondary-hero" data-action="open-glossary">📖 黑话小辞典</button>' +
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
      "<p>用贴近真机排障的情景小测检验理解，还可通过「综合模拟自测」随机抽题巩固复习。</p>" +
      "</div>" +
      "</section>";

    var starterCardsHtml = starterLessons
      .map(function (lesson, idx) {
        var isDone = Boolean(state.completedLessons[lesson.id]);
        var badgeCls = lesson.badgeClass || stageBadgeClass(lesson.stage);
        var orderNum = lessonDisplayCode(lesson, idx);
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
      "<h2>🆕 零基础细拆样板 · 8 节保姆微课（推荐先试读！）</h2>" +
      "<span>已上线阶段 0 启蒙（0-1~0-4）与 HCIA 第 1 章（1-1~1-4）· 全站共 " +
      lessons.length +
      " 节课</span>" +
      "</div>" +
      '<section class="starter-grid">' +
      starterCardsHtml +
      "</section>";

    var stagesSectionHead =
      '<div class="section-head">' +
      "<h2>🗺️ 四阶段学习全景大纲（阶段 → 章节 → 细粒度微课）</h2>" +
      "<span>点击含多节微课的章节可展开微课目录，也可点小胶囊直达单节微课</span>" +
      "</div>";

    var filterDefs = [
      { id: "all", label: "全部" },
      { id: "ZERO", label: "零基础启蒙" },
      { id: "HCIA", label: "HCIA" },
      { id: "HCIP-Core", label: "HCIP-Core" },
      { id: "HCIP-Adv", label: "HCIP-Adv" },
      { id: "todo", label: "仅看未完成" }
    ];
    var filterChipsHtml = filterDefs
      .map(function (f) {
        return (
          '<button type="button" class="filter-chip' +
          (roadmapFilterStage === f.id ? " active" : "") +
          '" data-roadmap-filter="' +
          escapeAttr(f.id) +
          '">' +
          escapeHtml(f.label) +
          "</button>"
        );
      })
      .join("");

    var stagesResult = renderRoadmapStagesMarkup();

    var toolbarHtml =
      '<div class="roadmap-toolbar">' +
      '<div class="roadmap-toolbar-top">' +
      '<div class="stage-filters" id="roadmap-stage-filters">' +
      filterChipsHtml +
      "</div>" +
      '<span class="roadmap-match-count" id="roadmap-match-count">匹配 ' +
      stagesResult.count +
      " 个章节</span>" +
      "</div>" +
      '<div class="roadmap-toolbar-bottom">' +
      '<input type="search" id="roadmap-search" value="' +
      escapeAttr(roadmapSearchQuery) +
      '" placeholder="搜索章节关键词，比如：OSPF、VLAN、BGP、IPv6、MPLS、STP..." />' +
      '<button type="button" class="btn-ghost" data-nav="#exam">🎯 综合自测</button>' +
      "</div>" +
      "</div>";

    var certGuideHtml =
      '<section class="cert-guide-card" aria-label="HCIP-Datacom 报考速览">' +
      '<div class="cert-guide-head">' +
      '<div class="cert-guide-title-wrap">' +
      "<h2>🎓 HCIP-Datacom 报考速览（纯小白必看）</h2>" +
      "<p>先搞清规则再备考，少走弯路、不花冤枉时间</p>" +
      "</div>" +
      '<span class="badge badge-hcip-core">2 门笔试 · 无实验机考 · 可直考</span>' +
      "</div>" +
      '<div class="cert-guide-grid">' +
      '<div class="cert-guide-item">' +
      '<div class="cert-guide-step">01 · 报考门槛</div>' +
      "<h3>无需先考 HCIA 证书</h3>" +
      "<p>HCIA <strong>不是</strong>报考 HCIP 的强制前置条件。纯零基础可按本站「阶段 0 → HCIA」打牢地基后，直接报名考 HCIP。</p>" +
      "</div>" +
      '<div class="cert-guide-item">' +
      '<div class="cert-guide-step">02 · 考试形式</div>' +
      "<h3>两门笔试 · 没有实验机考</h3>" +
      "<p>拿证需依次通过 <strong>H12-821</strong>（Core 核心）+ <strong>H12-831</strong>（Adv 高级路由交换）两门机考笔试（单选/多选/判断/填空/拖拽），无 Lab 实操考试。</p>" +
      "</div>" +
      '<div class="cert-guide-item">' +
      '<div class="cert-guide-step">03 · 冲刺定位</div>' +
      "<h3>吃透原理 + 模拟器与题库冲刺</h3>" +
      "<p>本站帮你用大白话、图解和零惩罚实验吃透核心原理与排障；考前冲刺建议搭配 eNSP / EVE-NG 练手，并刷熟多选与回显排障题。</p>" +
      "</div>" +
      "</div>" +
      '<div class="cert-guide-footer">' +
      '<button type="button" class="btn-primary-blue" data-nav="#exam">🎯 体验 HCIP 仿真模考（含多选/判断/排障）</button>' +
      '<button type="button" class="btn-ghost" data-action="open-cheatsheet">⌨️ 打开华为命令速查表</button>' +
      "</div>" +
      "</section>";

    dom.appMain.innerHTML =
      heroHtml +
      methodHtml +
      certGuideHtml +
      startersSectionHtml +
      stagesSectionHead +
      toolbarHtml +
      '<div id="roadmap-stages-container">' +
      stagesResult.html +
      "</div>";

    var searchInput = document.getElementById("roadmap-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        roadmapSearchQuery = searchInput.value || "";
        refreshRoadmapStagesDOM();
      });
    }
    var filterWrap = document.getElementById("roadmap-stage-filters");
    if (filterWrap) {
      filterWrap.addEventListener("click", function (e) {
        var chip = e.target.closest(".filter-chip[data-roadmap-filter]");
        if (!chip) return;
        roadmapFilterStage = chip.getAttribute("data-roadmap-filter") || "all";
        var allChips = filterWrap.querySelectorAll(".filter-chip");
        for (var i = 0; i < allChips.length; i++) {
          allChips[i].classList.toggle("active", allChips[i] === chip);
        }
        refreshRoadmapStagesDOM();
      });
    }

    if (pendingStageScrollId) {
      var targetId = pendingStageScrollId;
      pendingStageScrollId = null;
      // Ensure stage is visible if user jumped from sidebar stage link
      if (roadmapFilterStage !== "all" || roadmapSearchQuery) {
        roadmapFilterStage = "all";
        roadmapSearchQuery = "";
        renderRoadmapView();
        pendingStageScrollId = targetId;
        window.requestAnimationFrame(function () {
          scrollToStageSection(targetId);
          pendingStageScrollId = null;
        });
        return;
      }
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
    var modLessonIds = getModuleLessonIds(mod);
    var lessonById = {};
    for (var li = 0; li < lessons.length; li++) {
      lessonById[lessons[li].id] = lessons[li];
    }

    var microLessonsHtml = "";
    if (modLessonIds.length > 0) {
      microLessonsHtml =
        '<div class="story-block">' +
        "<h2>📚 本章细粒度保姆微课（共 " +
        modLessonIds.length +
        " 节，建议按顺序逐节学完）</h2>" +
        '<div class="micro-lesson-grid">' +
        modLessonIds
          .map(function (lid, idx) {
            var ml = lessonById[lid];
            if (!ml) return "";
            var done = Boolean(state.completedLessons[lid]);
            var code = lessonDisplayCode(ml, idx);
            return (
              '<div class="micro-lesson-card' +
              (done ? " done" : "") +
              '" role="button" tabindex="0" data-nav="#lesson/' +
              escapeAttr(lid) +
              '/1">' +
              "<div>" +
              '<div class="starter-top">' +
              '<span class="badge ' +
              escapeAttr(ml.badgeClass || badgeCls) +
              '">第 ' +
              escapeHtml(code) +
              " 课</span>" +
              '<span class="badge ' +
              (done ? "badge-ready" : "badge-plan") +
              '">' +
              (done ? "✓ 已完成" : "⏱ " + escapeHtml(ml.duration || "")) +
              "</span>" +
              "</div>" +
              "<h4>" +
              escapeHtml(ml.title) +
              "</h4>" +
              "<p>" +
              escapeHtml(ml.oneGoal || ml.subtitle || "") +
              "</p>" +
              "</div>" +
              '<div class="starter-footer"><span>学 → 看 → 练 → 测</span><span>开始学习 →</span></div>' +
              "</div>"
            );
          })
          .join("") +
        "</div>" +
        "</div>";
    }

    var starterQuickLinks = getFeaturedStarterLessons(lessons)
      .slice(0, 3)
      .map(function (l, idx) {
        return (
          '<button type="button" class="btn-ghost" data-nav="#lesson/' +
          escapeAttr(l.id) +
          '/1">第 ' +
          escapeHtml(lessonDisplayCode(l, idx)) +
          " 课 · " +
          escapeHtml(l.title) +
          " →</button>"
        );
      })
      .join("");

    var primaryJumpBtn =
      modLessonIds.length > 0
        ? '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
          escapeAttr(modLessonIds[0]) +
          '/1">✨ 进入本章第 1 节微课 →</button>'
        : '<button type="button" class="btn-primary-blue" data-nav="#lesson/' +
          escapeAttr(lessons[0] ? lessons[0].id : "zero-01-network-world") +
          '/1">🚀 先体验零基础第 0-1 课 →</button>';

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
      microLessonsHtml +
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
      "<strong>🧭 学习建议：</strong>站内已上线 " +
      lessons.length +
      " 节零基础互动课！如果你是零基础刚入门，建议先从「阶段 0 零基础启蒙营」的前 3 节微课动手练熟，再按大纲顺序逐章推进会事半功倍！" +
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
    var hasCliDrill = Boolean(
      window.DATACOM_INTERACTIVE &&
        typeof window.DATACOM_INTERACTIVE.hasCliDrill === "function" &&
        window.DATACOM_INTERACTIVE.hasCliDrill(lesson.id)
    );
    var isCliDone = Boolean(
      state.completedCliDrills && state.completedCliDrills[lesson.id]
    );
    var badgeCls = lesson.badgeClass || stageBadgeClass(lesson.stage);

    if (dom.breadcrumb) {
      dom.breadcrumb.textContent =
        "首页 / " + lesson.stage + " / " + lesson.title;
    }
    var isSameLesson = lastRenderedLessonId === lesson.id;
    lastRenderedLessonId = lesson.id;
    var isMobileViewport =
      (window.innerWidth || document.documentElement.clientWidth || 1280) <= 900;
    if (!isSameLesson || !isMobileViewport) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    var headerHtml =
      '<section class="lesson-header-card">' +
      '<div class="lesson-header-top">' +
      '<span class="badge ' +
      escapeAttr(badgeCls) +
      '">' +
      escapeHtml(lesson.stage) +
      " · 第 " +
      escapeHtml(lessonDisplayCode(lesson, found.index)) +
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
      (hasCliDrill
        ? '<span class="badge ' +
          (isCliDone ? "badge-ready" : "badge-plan") +
          '" id="lesson-cli-badge">' +
          (isCliDone ? "⌨️ 实机 CLI 已通关" : "⌨️ 含实机 CLI 手敲") +
          "</span>"
        : "") +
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
      escapeHtml(String(lesson.oneGoal || "").replace(/^一句话目标[：:]\s*/, "")) +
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

    if (isSameLesson && isMobileViewport && typeof paneEl.scrollIntoView === "function") {
      paneEl.scrollIntoView({ behavior: "smooth", block: "start" });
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

    var tables = paneEl.querySelectorAll("table.compare-table");
    for (var t = 0; t < tables.length; t++) {
      var tbl = tables[t];
      if (tbl.parentElement && tbl.parentElement.classList.contains("table-scroll")) continue;
      var wrap = document.createElement("div");
      wrap.className = "table-scroll";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    }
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
    var hasCliDrill = Boolean(
      window.DATACOM_INTERACTIVE &&
        typeof window.DATACOM_INTERACTIVE.hasCliDrill === "function" &&
        window.DATACOM_INTERACTIVE.hasCliDrill(lesson.id)
    );
    paneEl.innerHTML =
      '<div class="story-block">' +
      "<h2>🧪 手把手实验 · 放心大胆试错，看懂每一步反馈</h2>" +
      formatIntroHtml(lesson.labIntro) +
      "</div>" +
      '<div id="lab-mount-target"></div>' +
      (hasCliDrill
        ? '<section class="cli-drill-section">' +
          '<div class="cli-drill-head">' +
          '<div class="cli-drill-title-row">' +
          "<h3>⌨️ 实机 CLI 手敲加练 · Huawei YunShan OS 练习终端</h3>" +
          '<span class="badge badge-plan">考点手敲延伸</span>' +
          "</div>" +
          "<p>做完上面的图形化实验后，亲手在仿真实机黑框里敲一遍本课核心命令吧！支持 <code>Tab</code> 补全、<code>↑/↓</code> 历史记录、<code>?</code> 查看帮助；故意敲错也会看到真机报错与大白话诊断。</p>" +
          "</div>" +
          '<div id="cli-drill-mount-target"></div>' +
          "</section>"
        : "") +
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

    if (hasCliDrill) {
      var cliTarget = document.getElementById("cli-drill-mount-target");
      if (
        cliTarget &&
        window.DATACOM_INTERACTIVE &&
        typeof window.DATACOM_INTERACTIVE.mountCliDrill === "function"
      ) {
        window.DATACOM_INTERACTIVE.mountCliDrill(
          lesson.id,
          cliTarget,
          function () {
            markCliDrillDone(lesson.id);
          }
        );
      }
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
    if (/^(\d+[\.\、：:]\s*|Q\d+[\.\、：:]\s*)/i.test(trimmed)) {
      return trimmed;
    }
    return (qIdx + 1) + ". " + trimmed;
  }

  function formatInlineCodeHtml(plainText) {
    var codeTokens = [];
    var escaped = escapeHtml(plainText).replace(/`([^`]+)`/g, function (_m, code) {
      var idx = codeTokens.length;
      codeTokens.push(
        '<code style="background: var(--surface-soft); border: 1px solid var(--border); padding: 1px 6px; border-radius: 4px; font-size: 0.92em;">' +
          code +
          "</code>"
      );
      return "\u0000CODE" + idx + "\u0000";
    });
    escaped = escaped.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    return escaped.replace(/\u0000CODE(\d+)\u0000/g, function (_m, idx) {
      return codeTokens[parseInt(idx, 10)] || "";
    });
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
        '" target="_blank" rel="noopener">🎮 启动 5 关排障沙盘 →</a>' +
        '<div class="boss-local-note">ℹ️ 提示：该沙盘游戏仅在本地同时部署 <code>games/</code> 目录时可直接打开；纯静态托管环境下点击可能无法加载。</div>' +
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
  // 5B. Mock Exam Mode (#exam)
  // ============================================================================

  function stopExamTimer() {
    if (examTimerId !== null) {
      window.clearInterval(examTimerId);
      examTimerId = null;
    }
  }

  function formatTimerMMSS(sec) {
    var safe = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(safe / 60);
    var s = safe % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function startExamTimer(seconds) {
    stopExamTimer();
    examState.timeLeftSec = seconds;
    examState.autoSubmitted = false;
    examTimerId = window.setInterval(function () {
      if (examState.submitted || currentRoute.type !== "exam") {
        stopExamTimer();
        return;
      }
      examState.timeLeftSec -= 1;
      var timerText = document.getElementById("exam-timer-text");
      var timerBar = document.getElementById("exam-timer-bar");
      if (timerText) {
        timerText.textContent = formatTimerMMSS(examState.timeLeftSec);
      }
      if (timerBar) {
        timerBar.classList.toggle("urgent", examState.timeLeftSec <= 120);
      }
      if (examState.timeLeftSec <= 0) {
        stopExamTimer();
        examState.autoSubmitted = true;
        submitCurrentExam();
      }
    }, 1000);
  }

  function sortNumArray(arr) {
    return arr.slice().sort(function (a, b) {
      return a - b;
    });
  }

  function hasExamAnswer(quiz, qIdx) {
    if (!Object.prototype.hasOwnProperty.call(examState.answers, qIdx)) {
      return false;
    }
    var val = examState.answers[qIdx];
    if (quiz && quiz.type === "multi") {
      return Array.isArray(val) && val.length > 0;
    }
    return typeof val === "number";
  }

  function isExamAnswerCorrect(quiz, chosen) {
    if (!quiz) return false;
    if (quiz.type === "multi") {
      if (!Array.isArray(chosen) || !Array.isArray(quiz.answer)) return false;
      var a = sortNumArray(chosen);
      var b = sortNumArray(quiz.answer);
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
      }
      return true;
    }
    return chosen === quiz.answer;
  }

  function collectQuizPool(stageFilter, typeFilter, wrongOnly) {
    var lessons = getLessons();
    var lessonMap = {};
    var pool = [];
    var tFilter = typeFilter || "all";
    var wrongMap = state.wrongQuestions || {};

    for (var i = 0; i < lessons.length; i++) {
      var l = lessons[i];
      var code = lessonDisplayCode(l, i);
      lessonMap[l.id] = { title: l.title, order: code, stage: l.stage };

      if (stageFilter !== "all" && l.stage !== stageFilter) continue;
      if (tFilter !== "all" && tFilter !== "single") continue;

      var qs = Array.isArray(l.quizzes) ? l.quizzes : [];
      for (var q = 0; q < qs.length; q++) {
        var item = qs[q];
        if (!item || !Array.isArray(item.options)) continue;
        var qid = l.id + "::q" + q;
        if (wrongOnly && !wrongMap[qid]) continue;
        pool.push({
          qid: qid,
          type: "single",
          isCase: false,
          codeBlock: "",
          examCode: "",
          lessonId: l.id,
          lessonTitle: l.title,
          lessonOrder: code,
          stage: l.stage,
          q: item.q,
          options: item.options,
          answer: item.answer,
          explain: item.explain || ""
        });
      }
    }

    var bank = getExamBank();
    for (var b = 0; b < bank.length; b++) {
      var bk = bank[b];
      if (!bk || !Array.isArray(bk.options)) continue;
      if (stageFilter !== "all" && bk.stage !== stageFilter) continue;
      var isCaseItem = Boolean(bk.isCase);
      var bkType = bk.type || "single";
      if (tFilter === "case") {
        if (!isCaseItem) continue;
      } else if (tFilter !== "all" && bkType !== tFilter) {
        continue;
      }
      if (wrongOnly && !wrongMap[bk.id]) continue;
      var ref = lessonMap[bk.lessonId];
      pool.push({
        qid: bk.id,
        type: bkType,
        isCase: isCaseItem,
        codeBlock: bk.codeBlock || "",
        examCode: bk.examCode || "",
        lessonId: bk.lessonId || "",
        lessonTitle: ref ? ref.title : "综合考点",
        lessonOrder: ref ? ref.order : "-",
        stage: bk.stage || (ref ? ref.stage : "HCIP-Core"),
        q: bk.q,
        options: bk.options,
        answer: bk.answer,
        explain: bk.explain || ""
      });
    }

    return pool;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildNewExamSet() {
    stopExamTimer();
    var isWrongMode = examState.mode === "wrongbook";
    var isTimedMode = examState.mode === "timed";
    var pool = collectQuizPool(examState.stage, examState.qType, isWrongMode);
    var shuffled = shuffleArray(pool);
    var limit;
    if (isWrongMode) {
      limit = shuffled.length;
    } else if (isTimedMode) {
      limit = Math.min(20, shuffled.length);
    } else {
      limit = examState.count === "all" ? shuffled.length : Number(examState.count) || 10;
    }
    examState.questions = shuffled.slice(0, Math.min(limit, shuffled.length));
    examState.answers = {};
    examState.submitted = false;
    examState.reviewWrongOnly = false;
    examState.autoSubmitted = false;
    examState.masteredInRun = 0;

    if (isTimedMode && examState.questions.length > 0) {
      startExamTimer(examState.timedTotalSec);
    } else {
      examState.timeLeftSec = 0;
    }
  }

  function submitCurrentExam() {
    stopExamTimer();
    examState.submitted = true;
    examState.reviewWrongOnly = false;
    var mastered = 0;
    var qs = examState.questions;
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var hasAns = hasExamAnswer(q, i);
      var correct = hasAns && isExamAnswerCorrect(q, examState.answers[i]);
      if (!correct) {
        recordWrongQuestion(q.qid);
      } else if (clearWrongQuestion(q.qid)) {
        mastered += 1;
      }
    }
    examState.masteredInRun = mastered;
    saveProgressState();
    renderExamView();
  }

  function renderExamView() {
    if (!dom.appMain) return;
    if (dom.breadcrumb) {
      dom.breadcrumb.textContent = "首页 / 综合模拟自测";
    }

    if (examState.questions.length === 0 && examState.mode !== "wrongbook" && !examState.submitted) {
      buildNewExamSet();
    }

    var allPoolCount = collectQuizPool("all", "all", false).length;
    var stagePoolCount = collectQuizPool(examState.stage, examState.qType, examState.mode === "wrongbook").length;
    var wrongTotalCount = getWrongQuestionCount();
    var bankCount = getExamBank().length;
    var qs = examState.questions;
    var answeredCount = 0;
    var correctCount = 0;
    var wrongCount = 0;

    for (var i = 0; i < qs.length; i++) {
      if (hasExamAnswer(qs[i], i)) {
        answeredCount++;
        if (isExamAnswerCorrect(qs[i], examState.answers[i])) {
          correctCount++;
        } else {
          wrongCount++;
        }
      } else if (examState.submitted) {
        wrongCount++;
      }
    }

    var modeDefs = [
      { id: "practice", label: "📝 自由刷题" },
      { id: "timed", label: "⏱️ 限时仿真模考（15分钟·20题）" },
      { id: "wrongbook", label: "📕 错题本重练（" + wrongTotalCount + "）" }
    ];
    var modeChipsHtml = modeDefs
      .map(function (m) {
        return (
          '<button type="button" class="filter-chip' +
          (examState.mode === m.id ? " active" : "") +
          '" data-exam-mode="' +
          escapeAttr(m.id) +
          '">' +
          escapeHtml(m.label) +
          "</button>"
        );
      })
      .join("");

    var stageFilterDefs = [
      { id: "all", label: "全部阶段" },
      { id: "ZERO", label: "零基础启蒙" },
      { id: "HCIA", label: "HCIA" },
      { id: "HCIP-Core", label: "HCIP-Core" },
      { id: "HCIP-Adv", label: "HCIP-Adv" }
    ];
    var stageChipsHtml = stageFilterDefs
      .map(function (f) {
        return (
          '<button type="button" class="filter-chip' +
          (examState.stage === f.id ? " active" : "") +
          '" data-exam-stage="' +
          escapeAttr(f.id) +
          '">' +
          escapeHtml(f.label) +
          "</button>"
        );
      })
      .join("");

    var typeFilterDefs = [
      { id: "all", label: "全部题型" },
      { id: "single", label: "单选题" },
      { id: "multi", label: "多选题" },
      { id: "judge", label: "判断题" },
      { id: "case", label: "回显排障题" }
    ];
    var typeChipsHtml = typeFilterDefs
      .map(function (t) {
        return (
          '<button type="button" class="filter-chip' +
          (examState.qType === t.id ? " active" : "") +
          '" data-exam-type="' +
          escapeAttr(t.id) +
          '">' +
          escapeHtml(t.label) +
          "</button>"
        );
      })
      .join("");

    var countDefs = [
      { id: "5", label: "5 题" },
      { id: "10", label: "10 题" },
      { id: "15", label: "15 题" },
      { id: "all", label: "全部" }
    ];
    var countChipsHtml = countDefs
      .map(function (c) {
        return (
          '<button type="button" class="filter-chip' +
          (String(examState.count) === c.id ? " active" : "") +
          '" data-exam-count="' +
          escapeAttr(c.id) +
          '">' +
          escapeHtml(c.label) +
          "</button>"
        );
      })
      .join("");

    var headerHtml =
      '<section class="lesson-header-card">' +
      '<div class="lesson-header-top">' +
      '<span class="badge badge-hcip-core">🎯 综合模拟自测</span>' +
      '<span class="badge badge-plan">总题库 ' +
      allPoolCount +
      " 题</span>" +
      '<span class="badge badge-hcip-adv">仿真专项 ' +
      bankCount +
      " 题（多选/判断/回显）</span>" +
      '<span class="badge badge-ready">当前匹配 ' +
      stagePoolCount +
      " 题</span>" +
      "</div>" +
      "<h1>随堂题库 + HCIP 仿真机考题 · 限时模考与错题本</h1>" +
      '<p class="lesson-one-goal">支持自由刷题、15 分钟限时仿真模考和本地错题本重练；多选题遵循华为真实机考规则（少选、多选、错选均不得分）。</p>' +
      "</section>";

    var countRowHtml =
      examState.mode === "practice"
        ? '<div class="exam-toolbar-row">' +
          '<span class="exam-toolbar-label">抽题数量：</span>' +
          '<div class="stage-filters">' +
          countChipsHtml +
          "</div>" +
          '<button type="button" class="btn-ghost" id="btn-exam-new" style="margin-left: auto;">🎲 换一组题目</button>' +
          "</div>"
        : examState.mode === "timed"
        ? '<div class="exam-toolbar-row">' +
          '<span class="exam-toolbar-label">模考说明：</span>' +
          '<span style="font-size: 13px; color: var(--text-secondary);">按当前筛选自动抽取最多 20 题，倒计时结束自动交卷</span>' +
          '<button type="button" class="btn-ghost" id="btn-exam-new" style="margin-left: auto;">🔄 重新开考</button>' +
          "</div>"
        : '<div class="exam-toolbar-row">' +
          '<span class="exam-toolbar-label">错题管理：</span>' +
          '<span style="font-size: 13px; color: var(--text-secondary);">答错/未答题目自动入本，重练答对后自动移出</span>' +
          (wrongTotalCount > 0
            ? '<button type="button" class="btn-ghost" id="btn-exam-clear-wrong" style="margin-left: auto;">🗑️ 清空错题本</button>'
            : "") +
          "</div>";

    var controlsHtml =
      '<div class="exam-toolbar">' +
      '<div class="exam-toolbar-row">' +
      '<span class="exam-toolbar-label">练习模式：</span>' +
      '<div class="stage-filters">' +
      modeChipsHtml +
      "</div>" +
      "</div>" +
      '<div class="exam-toolbar-row">' +
      '<span class="exam-toolbar-label">考察阶段：</span>' +
      '<div class="stage-filters">' +
      stageChipsHtml +
      "</div>" +
      "</div>" +
      '<div class="exam-toolbar-row">' +
      '<span class="exam-toolbar-label">题目类型：</span>' +
      '<div class="stage-filters">' +
      typeChipsHtml +
      "</div>" +
      "</div>" +
      countRowHtml +
      "</div>";

    var timerBarHtml = "";
    if (examState.mode === "timed" && !examState.submitted && qs.length > 0) {
      timerBarHtml =
        '<div class="exam-timer-bar' +
        (examState.timeLeftSec <= 120 ? " urgent" : "") +
        '" id="exam-timer-bar">' +
        '<span>⏱️ 限时仿真模考倒计时：<strong id="exam-timer-text">' +
        formatTimerMMSS(examState.timeLeftSec) +
        "</strong></span>" +
        '<span>已作答 <strong id="exam-timer-answered">' +
        answeredCount +
        "</strong> / " +
        qs.length +
        " 题</span>" +
        "</div>";
    }

    var scoreBannerHtml = "";
    if (examState.submitted) {
      var pct = qs.length > 0 ? Math.round((correctCount / qs.length) * 100) : 0;
      var verdict = examState.autoSubmitted
        ? "⏰ 时间到，系统已自动交卷！把标红的错题再复盘一遍吧。"
        : pct >= 90
        ? "🏆 太稳了！你已经掌握得非常扎实！"
        : pct >= 70
        ? "👏 成绩不错！把下面标红的错题再看一遍就稳了。"
        : "💪 别气馁！排障高手都是踩坑练出来的，先看看错题解析吧。";
      var masteredTip =
        examState.masteredInRun > 0
          ? " · 本次已成功攻克并移出错题本 " + examState.masteredInRun + " 题"
          : "";
      var bannerTone = pct >= 80 ? "ok" : pct >= 60 ? "warn" : "err";

      scoreBannerHtml =
        '<div class="exam-score-banner ' +
        bannerTone +
        '">' +
        "<div>" +
        '<div class="exam-score-num">' +
        correctCount +
        " / " +
        qs.length +
        "（" +
        pct +
        "%）</div>" +
        "<p>" +
        verdict +
        "（答对 " +
        correctCount +
        " 题 · 答错/未答 " +
        wrongCount +
        " 题" +
        masteredTip +
        "）</p>" +
        "</div>" +
        '<div class="exam-score-actions">' +
        '<button type="button" class="btn-ghost" id="btn-exam-filter-wrong">' +
        (examState.reviewWrongOnly
          ? "显示全部题目"
          : "只看错题 (" + wrongCount + ")") +
        "</button>" +
        '<button type="button" class="btn-ghost" id="btn-exam-retry">🔄 重做本组</button>' +
        '<button type="button" class="btn-primary-blue" id="btn-exam-again">' +
        (examState.mode === "wrongbook" ? "📕 刷新错题本" : "🎲 再抽一组") +
        "</button>" +
        "</div>" +
        "</div>";
    }

    var bodyHtml = "";
    if (qs.length === 0) {
      var emptyTitle =
        examState.mode === "wrongbook"
          ? wrongTotalCount === 0
            ? "🎉 错题本目前是空的，太棒了！"
            : "当前筛选条件下没有错题"
          : "当前筛选条件下暂时没有匹配的题目";
      var emptyDesc =
        examState.mode === "wrongbook"
          ? "去「自由刷题」或「限时仿真模考」练习，答错的题目会自动收集到这里。"
          : "试试切换上方「全部阶段」或「全部题型」。";
      bodyHtml =
        '<div class="lesson-pane" style="text-align: center; padding: 36px 24px;">' +
        "<h3>" +
        emptyTitle +
        "</h3>" +
        '<p style="color: var(--text-muted);">' +
        emptyDesc +
        "</p>" +
        "</div>";
    } else {
      var cardsHtml = qs
        .map(function (quiz, idx) {
          var isMulti = quiz.type === "multi";
          var hasAns = hasExamAnswer(quiz, idx);
          var chosen = hasAns ? examState.answers[idx] : isMulti ? [] : -1;
          var isCorrect = examState.submitted && hasAns && isExamAnswerCorrect(quiz, chosen);
          var isWrong = examState.submitted && !isCorrect;

          if (examState.submitted && examState.reviewWrongOnly && isCorrect) {
            return "";
          }

          var optsHtml = quiz.options
            .map(function (optText, optIdx) {
              var cls = "quiz-opt";
              var suffix = "";
              if (isMulti) {
                var selectedArr = Array.isArray(chosen) ? chosen : [];
                var isPicked = selectedArr.indexOf(optIdx) !== -1;
                var isKeyOpt = Array.isArray(quiz.answer) && quiz.answer.indexOf(optIdx) !== -1;
                if (!examState.submitted) {
                  if (isPicked) cls += " selected";
                } else {
                  if (isKeyOpt && isPicked) cls += " correct";
                  else if (isKeyOpt && !isPicked) {
                    cls += " missed";
                    suffix = ' <span class="exam-missed-tag">漏选</span>';
                  } else if (!isKeyOpt && isPicked) {
                    cls += " wrong";
                  }
                }
                var checkChar = examState.submitted
                  ? isKeyOpt
                    ? "☑"
                    : isPicked
                    ? "☒"
                    : "☐"
                  : isPicked
                  ? "☑"
                  : "☐";
                return (
                  '<button type="button" class="' +
                  cls +
                  '" data-exam-q="' +
                  idx +
                  '" data-exam-opt="' +
                  optIdx +
                  '" data-exam-multi="1"' +
                  (examState.submitted ? " disabled" : "") +
                  ">" +
                  '<span class="exam-multi-check">' +
                  checkChar +
                  "</span>" +
                  formatInlineCodeHtml(formatOptionPrefix(optText, optIdx)) +
                  suffix +
                  "</button>"
                );
              }

              if (!examState.submitted) {
                if (chosen === optIdx) cls += " selected";
              } else {
                if (optIdx === quiz.answer) cls += " correct";
                else if (chosen === optIdx && chosen !== quiz.answer) cls += " wrong";
              }
              return (
                '<button type="button" class="' +
                cls +
                '" data-exam-q="' +
                idx +
                '" data-exam-opt="' +
                optIdx +
                '"' +
                (examState.submitted ? " disabled" : "") +
                ">" +
                formatInlineCodeHtml(formatOptionPrefix(optText, optIdx)) +
                "</button>"
              );
            })
            .join("");

          var cleanQ = String(quiz.q || "")
            .replace(/^(\d+[\.\、：:]\s*|Q\d+[\.\、：:]\s*)/i, "")
            .trim();

          var typeBadgeHtml = isMulti
            ? '<span class="badge badge-type-multi">多选题</span>'
            : quiz.type === "judge"
            ? '<span class="badge badge-type-judge">判断题</span>'
            : '<span class="badge badge-plan">单选题</span>';
          var caseBadgeHtml = quiz.isCase
            ? '<span class="badge badge-type-case">回显排障</span>'
            : "";
          var codeBadgeHtml = quiz.examCode
            ? '<span class="badge badge-exam-code">' + escapeHtml(quiz.examCode) + "</span>"
            : "";

          var codeBlockHtml = quiz.codeBlock
            ? '<pre class="exam-cli-block"><code>' + escapeHtml(quiz.codeBlock) + "</code></pre>"
            : "";

          var explainHtml = "";
          if (examState.submitted) {
            var ansLabel = "";
            if (isMulti && Array.isArray(quiz.answer)) {
              ansLabel =
                "（正确答案：" +
                sortNumArray(quiz.answer)
                  .map(function (n) {
                    return String.fromCharCode(65 + n);
                  })
                  .join("、") +
                "）";
            }
            var prefix = isCorrect
              ? "✅ 回答正确！"
              : hasAns
              ? "❌ 这题选错了" + ansLabel + "，看看解析："
              : "⏰ 这题未作答" + ansLabel + "，看看解析：";
            var sourceBtn = quiz.lessonId
              ? '<div class="exam-source-link">' +
                '<button type="button" class="btn-ghost" data-nav="#lesson/' +
                escapeAttr(quiz.lessonId) +
                '/1">↩ 回到来源课程：第 ' +
                escapeHtml(quiz.lessonOrder) +
                " 课 · " +
                escapeHtml(quiz.lessonTitle) +
                "</button>" +
                "</div>"
              : "";
            explainHtml =
              '<div class="quiz-explain' +
              (isWrong ? " exam-explain-wrong" : "") +
              '">' +
              "<strong>" +
              prefix +
              "</strong> " +
              formatInlineCodeHtml(quiz.explain) +
              sourceBtn +
              "</div>";
          }

          return (
            '<div class="quiz-card">' +
            '<div class="exam-card-meta">' +
            typeBadgeHtml +
            caseBadgeHtml +
            codeBadgeHtml +
            '<span class="badge ' +
            stageBadgeClass(quiz.stage) +
            '">' +
            escapeHtml(quiz.stage) +
            "</span>" +
            '<span class="exam-card-lesson">来源：第 ' +
            escapeHtml(quiz.lessonOrder) +
            " 课</span>" +
            (examState.submitted
              ? '<span class="badge ' +
                (isCorrect ? "badge-ready" : "badge-err") +
                '" style="margin-left: auto;">' +
                (isCorrect ? "✓ 正确" : "✗ 已入错题本") +
                "</span>"
              : "") +
            "</div>" +
            '<div class="quiz-q">' +
            (idx + 1) +
            ". " +
            formatInlineCodeHtml(cleanQ) +
            (isMulti ? ' <span class="exam-multi-hint">（可多选，少选/多选均不得分）</span>' : "") +
            "</div>" +
            codeBlockHtml +
            '<div class="quiz-opts">' +
            optsHtml +
            "</div>" +
            explainHtml +
            "</div>"
          );
        })
        .join("");

      if (examState.submitted && examState.reviewWrongOnly && wrongCount === 0) {
        cardsHtml =
          '<div class="key-takeaway" style="text-align: center;">🎉 <strong>恭喜全对！</strong>本组没有错题需要回看。</div>';
      }

      var footerHtml = !examState.submitted
        ? '<div class="pane-footer-nav">' +
          '<span style="color: var(--text-secondary); font-size: 13.5px;">已作答 <strong id="exam-answered-count">' +
          answeredCount +
          "</strong> / " +
          qs.length +
          " 题</span>" +
          '<button type="button" class="btn-primary-blue" id="btn-exam-submit">📤 提交交卷并查看解析</button>' +
          "</div>"
        : '<div class="pane-footer-nav">' +
          '<button type="button" class="btn-ghost" data-nav="#roadmap">← 返回全景路线图</button>' +
          '<button type="button" class="btn-primary-blue" id="btn-exam-again-bottom">' +
          (examState.mode === "wrongbook" ? "📕 刷新错题本" : "🎲 再抽一组新题") +
          "</button>" +
          "</div>";

      bodyHtml =
        '<section class="lesson-pane">' +
        scoreBannerHtml +
        cardsHtml +
        footerHtml +
        "</section>";
    }

    dom.appMain.innerHTML = headerHtml + controlsHtml + timerBarHtml + bodyHtml;
    window.scrollTo({ top: 0, behavior: "smooth" });

    var examMain = dom.appMain;
    var modeBtns = examMain.querySelectorAll("[data-exam-mode]");
    for (var m = 0; m < modeBtns.length; m++) {
      modeBtns[m].addEventListener("click", function () {
        examState.mode = this.getAttribute("data-exam-mode") || "practice";
        buildNewExamSet();
        renderExamView();
      });
    }
    var stageBtns = examMain.querySelectorAll("[data-exam-stage]");
    for (var s = 0; s < stageBtns.length; s++) {
      stageBtns[s].addEventListener("click", function () {
        examState.stage = this.getAttribute("data-exam-stage") || "all";
        buildNewExamSet();
        renderExamView();
      });
    }
    var typeBtns = examMain.querySelectorAll("[data-exam-type]");
    for (var t = 0; t < typeBtns.length; t++) {
      typeBtns[t].addEventListener("click", function () {
        examState.qType = this.getAttribute("data-exam-type") || "all";
        buildNewExamSet();
        renderExamView();
      });
    }
    var countBtns = examMain.querySelectorAll("[data-exam-count]");
    for (var c = 0; c < countBtns.length; c++) {
      countBtns[c].addEventListener("click", function () {
        var val = this.getAttribute("data-exam-count") || "10";
        examState.count = val === "all" ? "all" : parseInt(val, 10);
        buildNewExamSet();
        renderExamView();
      });
    }
    var btnNew = document.getElementById("btn-exam-new");
    if (btnNew) {
      btnNew.addEventListener("click", function () {
        buildNewExamSet();
        renderExamView();
      });
    }
    var btnClearWrong = document.getElementById("btn-exam-clear-wrong");
    if (btnClearWrong) {
      btnClearWrong.addEventListener("click", function () {
        clearAllWrongQuestions();
        buildNewExamSet();
        renderExamView();
      });
    }
    var optBtns = examMain.querySelectorAll(".quiz-opt[data-exam-q]");
    for (var o = 0; o < optBtns.length; o++) {
      optBtns[o].addEventListener("click", function () {
        if (examState.submitted) return;
        var qIdx = parseInt(this.getAttribute("data-exam-q"), 10);
        var oIdx = parseInt(this.getAttribute("data-exam-opt"), 10);
        var isMultiOpt = this.getAttribute("data-exam-multi") === "1";
        if (isMultiOpt) {
          var cur = Array.isArray(examState.answers[qIdx])
            ? examState.answers[qIdx].slice()
            : [];
          var pos = cur.indexOf(oIdx);
          if (pos === -1) {
            cur.push(oIdx);
            this.classList.add("selected");
          } else {
            cur.splice(pos, 1);
            this.classList.remove("selected");
          }
          var chk = this.querySelector(".exam-multi-check");
          if (chk) chk.textContent = pos === -1 ? "☑" : "☐";
          if (cur.length > 0) {
            examState.answers[qIdx] = sortNumArray(cur);
          } else {
            delete examState.answers[qIdx];
          }
        } else {
          examState.answers[qIdx] = oIdx;
          var card = this.closest(".quiz-card");
          if (card) {
            var siblings = card.querySelectorAll(".quiz-opt");
            for (var k = 0; k < siblings.length; k++) {
              siblings[k].classList.remove("selected");
            }
          }
          this.classList.add("selected");
        }
        var totalAns = 0;
        for (var ai = 0; ai < examState.questions.length; ai++) {
          if (hasExamAnswer(examState.questions[ai], ai)) totalAns++;
        }
        var ansEl = document.getElementById("exam-answered-count");
        if (ansEl) ansEl.textContent = String(totalAns);
        var tAnsEl = document.getElementById("exam-timer-answered");
        if (tAnsEl) tAnsEl.textContent = String(totalAns);
      });
    }
    var btnSubmit = document.getElementById("btn-exam-submit");
    if (btnSubmit) {
      btnSubmit.addEventListener("click", submitCurrentExam);
    }
    var btnWrongToggle = document.getElementById("btn-exam-filter-wrong");
    if (btnWrongToggle) {
      btnWrongToggle.addEventListener("click", function () {
        examState.reviewWrongOnly = !examState.reviewWrongOnly;
        renderExamView();
      });
    }
    var btnRetry = document.getElementById("btn-exam-retry");
    if (btnRetry) {
      btnRetry.addEventListener("click", function () {
        stopExamTimer();
        examState.answers = {};
        examState.submitted = false;
        examState.reviewWrongOnly = false;
        examState.autoSubmitted = false;
        examState.masteredInRun = 0;
        if (examState.mode === "timed" && examState.questions.length > 0) {
          startExamTimer(examState.timedTotalSec);
        }
        renderExamView();
      });
    }
    var btnAgain = document.getElementById("btn-exam-again");
    if (btnAgain) {
      btnAgain.addEventListener("click", function () {
        buildNewExamSet();
        renderExamView();
      });
    }
    var btnAgainBottom = document.getElementById("btn-exam-again-bottom");
    if (btnAgainBottom) {
      btnAgainBottom.addEventListener("click", function () {
        buildNewExamSet();
        renderExamView();
      });
    }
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
        entry = findGlossaryEntry("ip") || list[0];
      }
    }
    if (!entry) return;

    if (dom.popTermTitle) dom.popTermTitle.textContent = entry.term || rawTermKey;
    if (dom.popTermStage) dom.popTermStage.textContent = entry.stage || "HCIA";
    if (dom.popTermFull) dom.popTermFull.textContent = entry.full || "";
    if (dom.popTermOneliner) {
      dom.popTermOneliner.innerHTML = formatInlineCodeHtml(entry.oneLiner || "");
    }
    if (dom.popTermAnalogy) {
      var analogyText = formatAnalogyText(entry.analogy);
      dom.popTermAnalogy.innerHTML = formatInlineCodeHtml(analogyText);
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
    closeCheatsheetDrawer();
    glossarySearchQuery = "";
    glossaryFilterStage = "all";
    if (dom.glossarySearch) {
      dom.glossarySearch.value = "";
    }
    if (dom.glossaryFilters) {
      var chips = dom.glossaryFilters.querySelectorAll(".filter-chip");
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle("active", chips[i].getAttribute("data-filter") === "all");
      }
    }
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

  // ============================================================================
  // 6B. Huawei CLI Cheat Sheet Drawer
  // ============================================================================

  function copyTextToClipboard(text, btnEl) {
    function markCopied() {
      if (!btnEl) return;
      var orig = btnEl.getAttribute("data-orig-label") || "复制";
      btnEl.textContent = "✓ 已复制";
      btnEl.classList.add("copied");
      window.setTimeout(function () {
        btnEl.textContent = orig;
        btnEl.classList.remove("copied");
      }, 1500);
    }

    function fallbackCopy() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "readonly");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        markCopied();
      } catch (_err) {
        if (btnEl) btnEl.textContent = "请手动复制";
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(markCopied, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function renderCheatsheetFilters() {
    if (!dom.cheatsheetFilters) return;
    var groups = getCheatsheet();
    var cats = ["all"];
    var seen = { all: true };
    for (var i = 0; i < groups.length; i++) {
      var cat = groups[i].category;
      if (cat && !seen[cat]) {
        seen[cat] = true;
        cats.push(cat);
      }
    }
    dom.cheatsheetFilters.innerHTML = cats
      .map(function (cat) {
        var label = cat === "all" ? "全部" : cat;
        return (
          '<button type="button" class="filter-chip' +
          (cheatsheetFilterCat === cat ? " active" : "") +
          '" data-cs-cat="' +
          escapeAttr(cat) +
          '">' +
          escapeHtml(label) +
          "</button>"
        );
      })
      .join("");
  }

  function renderCheatsheetList() {
    if (!dom.cheatsheetList) return;
    var groups = getCheatsheet();
    var q = cheatsheetSearchQuery.trim().toLowerCase();

    var html = "";
    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      if (cheatsheetFilterCat !== "all" && grp.category !== cheatsheetFilterCat) {
        continue;
      }
      var cmds = Array.isArray(grp.commands) ? grp.commands : [];
      var matchedCmds;
      if (!q) {
        matchedCmds = cmds;
      } else {
        matchedCmds = cmds.filter(function (c) {
          var cmdHay = [c.cmd, c.note].join(" ").toLowerCase();
          return cmdHay.indexOf(q) !== -1;
        });
        if (matchedCmds.length === 0) {
          var grpHay = [grp.category, grp.title, grp.desc].join(" ").toLowerCase();
          if (grpHay.indexOf(q) !== -1) {
            matchedCmds = cmds;
          }
        }
      }
      if (matchedCmds.length === 0) continue;

      var rowsHtml = matchedCmds
        .map(function (c) {
          return (
            '<div class="cs-cmd-row">' +
            '<div class="cs-cmd-top">' +
            '<pre class="cs-cmd-code">' +
            escapeHtml(c.cmd) +
            "</pre>" +
            '<button type="button" class="cs-copy-btn" data-copy-cmd="' +
            escapeAttr(c.cmd) +
            '" data-orig-label="复制">复制</button>' +
            "</div>" +
            '<div class="cs-cmd-note">' +
            escapeHtml(c.note) +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      html +=
        '<div class="glossary-item cs-group-card">' +
        '<div class="glossary-item-head">' +
        "<div>" +
        "<strong>" +
        escapeHtml(grp.title) +
        "</strong>" +
        (grp.desc
          ? '<div class="term-full">' + escapeHtml(grp.desc) + "</div>"
          : "") +
        "</div>" +
        '<span class="badge badge-hcip-core">' +
        escapeHtml(grp.category) +
        "</span>" +
        "</div>" +
        '<div class="cs-cmd-list">' +
        rowsHtml +
        "</div>" +
        "</div>";
    }

    if (!html) {
      html =
        '<div class="glossary-item">' +
        "<strong>没有找到匹配的命令</strong>" +
        "<p>试试搜 vlan、ospf、stub、nat、bgp、ping、save 等关键词，或切回「全部」分类。</p>" +
        "</div>";
    }

    dom.cheatsheetList.innerHTML = html;
  }

  function openCheatsheetDrawer() {
    if (!dom.cheatsheetDrawer) return;
    hideTermPopover();
    closeMobileSidebar();
    closeGlossaryDrawer();
    cheatsheetSearchQuery = "";
    cheatsheetFilterCat = "all";
    if (dom.cheatsheetSearch) {
      dom.cheatsheetSearch.value = "";
    }
    renderCheatsheetFilters();
    renderCheatsheetList();
    dom.cheatsheetDrawer.hidden = false;
    if (dom.cheatsheetSearch) {
      dom.cheatsheetSearch.focus();
    }
  }

  function closeCheatsheetDrawer() {
    if (dom.cheatsheetDrawer) {
      dom.cheatsheetDrawer.hidden = true;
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
          formatInlineCodeHtml(entry.oneLiner) +
          "</p>" +
          (analogyText
            ? '<div class="term-analogy">' + formatInlineCodeHtml(analogyText) + "</div>"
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

    if (dom.btnExam) {
      dom.btnExam.addEventListener("click", function () {
        activeStageNavId = null;
        navigateTo("#exam");
      });
    }

    // Desktop sidebar collapse toggle
    function applySidebarCollapsed(collapsed) {
      if (!dom.appShell) return;
      dom.appShell.classList.toggle("sidebar-collapsed", collapsed);
      if (dom.btnSidebarToggle) {
        dom.btnSidebarToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
        dom.btnSidebarToggle.textContent = collapsed ? "⟩ 展开目录" : "⟨ 收起目录";
        dom.btnSidebarToggle.title = collapsed ? "展开左侧目录" : "收起左侧目录";
      }
    }

    try {
      applySidebarCollapsed(window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1");
    } catch (_err) {
      // Ignore storage errors
    }

    if (dom.btnSidebarToggle && dom.appShell) {
      dom.btnSidebarToggle.addEventListener("click", function () {
        var next = !dom.appShell.classList.contains("sidebar-collapsed");
        applySidebarCollapsed(next);
        try {
          window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
        } catch (_err) {
          // Ignore storage errors
        }
      });
    }

    // Mobile sidebar toggle
    if (dom.btnMobileMenu && dom.sidebar) {
      dom.btnMobileMenu.addEventListener("click", function (e) {
        e.stopPropagation();
        dom.sidebar.classList.toggle("open");
      });
    }
    if (dom.btnCloseSidebar) {
      dom.btnCloseSidebar.addEventListener("click", function (e) {
        e.stopPropagation();
        closeMobileSidebar();
      });
    }

    // Sidebar lessons click & stage accordion toggle
    if (dom.sidebarLessons) {
      dom.sidebarLessons.addEventListener("click", function (e) {
        var toggleBtn = e.target.closest("[data-toggle-stage]");
        if (toggleBtn) {
          e.stopPropagation();
          var stId = toggleBtn.getAttribute("data-toggle-stage");
          if (stId) {
            sidebarStageOpen[stId] = !sidebarStageOpen[stId];
            renderSidebarLessons();
          }
          return;
        }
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

    // Cheatsheet drawer open/close/search/filter/copy
    if (dom.btnTopUser) {
      dom.btnTopUser.addEventListener("click", openUserModal);
    }
    if (dom.btnSidebarUser) {
      dom.btnSidebarUser.addEventListener("click", openUserModal);
    }
    if (dom.btnSidebarLogout) {
      dom.btnSidebarLogout.addEventListener("click", logoutUser);
    }
    if (dom.btnCloseUserModal) {
      dom.btnCloseUserModal.addEventListener("click", closeUserModal);
    }
    if (dom.userModal) {
      dom.userModal.addEventListener("click", function (e) {
        if (e.target === dom.userModal) {
          closeUserModal();
        }
      });
    }
    if (dom.userLoginForm) {
      dom.userLoginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        loginUser(dom.userNameInput ? dom.userNameInput.value : "");
      });
    }
    if (dom.userExistingList) {
      dom.userExistingList.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-pick-user]");
        if (!chip) return;
        loginUser(chip.getAttribute("data-pick-user") || "");
      });
    }
    if (dom.btnModalLogout) {
      dom.btnModalLogout.addEventListener("click", logoutUser);
    }

    if (dom.btnOpenCheatsheet) {
      dom.btnOpenCheatsheet.addEventListener("click", openCheatsheetDrawer);
    }
    if (dom.btnTopCheatsheet) {
      dom.btnTopCheatsheet.addEventListener("click", openCheatsheetDrawer);
    }
    if (dom.btnCloseCheatsheet) {
      dom.btnCloseCheatsheet.addEventListener("click", closeCheatsheetDrawer);
    }
    if (dom.cheatsheetDrawer) {
      dom.cheatsheetDrawer.addEventListener("click", function (e) {
        if (e.target === dom.cheatsheetDrawer) {
          closeCheatsheetDrawer();
        }
      });
    }
    if (dom.cheatsheetSearch) {
      dom.cheatsheetSearch.addEventListener("input", function () {
        cheatsheetSearchQuery = dom.cheatsheetSearch.value || "";
        renderCheatsheetList();
      });
    }
    if (dom.cheatsheetFilters) {
      dom.cheatsheetFilters.addEventListener("click", function (e) {
        var chip = e.target.closest(".filter-chip[data-cs-cat]");
        if (!chip) return;
        cheatsheetFilterCat = chip.getAttribute("data-cs-cat") || "all";
        var chips = dom.cheatsheetFilters.querySelectorAll(".filter-chip");
        for (var i = 0; i < chips.length; i++) {
          chips[i].classList.toggle("active", chips[i] === chip);
        }
        renderCheatsheetList();
      });
    }
    if (dom.cheatsheetList) {
      dom.cheatsheetList.addEventListener("click", function (e) {
        var copyBtn = e.target.closest(".cs-copy-btn[data-copy-cmd]");
        if (!copyBtn) return;
        copyTextToClipboard(copyBtn.getAttribute("data-copy-cmd") || "", copyBtn);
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
        showTermPopover(demoTermEl, "ip");
        return;
      }

      if (
        dom.termPopover &&
        !dom.termPopover.hidden &&
        !e.target.closest("#term-popover")
      ) {
        hideTermPopover();
      }

      var clickInsideSidebar =
        Boolean(e.target.closest("#sidebar")) ||
        (typeof e.composedPath === "function" &&
          e.composedPath().indexOf(dom.sidebar) !== -1);
      if (
        dom.sidebar &&
        dom.sidebar.classList.contains("open") &&
        !clickInsideSidebar &&
        !e.target.closest("#btn-mobile-menu")
      ) {
        closeMobileSidebar();
      }

      var openGlossaryBtn = e.target.closest('[data-action="open-glossary"]');
      if (openGlossaryBtn) {
        openGlossaryDrawer();
        return;
      }

      var openCheatsheetBtn = e.target.closest('[data-action="open-cheatsheet"]');
      if (openCheatsheetBtn) {
        openCheatsheetDrawer();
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
        if (dom.cheatsheetDrawer && !dom.cheatsheetDrawer.hidden) {
          closeCheatsheetDrawer();
        }
        if (dom.userModal && !dom.userModal.hidden) {
          closeUserModal();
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
    updateUserUI();
    renderSidebarStages();
    bindGlobalEvents();
    handleRouteChange();
    if (currentUser) {
      syncProgressFromServer(currentUser);
    }
  }

  init();
})();
