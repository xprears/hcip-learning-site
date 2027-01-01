/* 数通小白成长营 — 模块化数据与交互组件注册中心 (必须最先加载) */
(function () {
  "use strict";

  window.DATACOM_GLOSSARY = Array.isArray(window.DATACOM_GLOSSARY)
    ? window.DATACOM_GLOSSARY
    : [];
  window.DATACOM_LESSONS = Array.isArray(window.DATACOM_LESSONS)
    ? window.DATACOM_LESSONS
    : [];
  window._DATACOM_VIZ_MAP =
    window._DATACOM_VIZ_MAP && typeof window._DATACOM_VIZ_MAP === "object"
      ? window._DATACOM_VIZ_MAP
      : {};
  window._DATACOM_LAB_MAP =
    window._DATACOM_LAB_MAP && typeof window._DATACOM_LAB_MAP === "object"
      ? window._DATACOM_LAB_MAP
      : {};
  window._DATACOM_CLI_DRILL_MAP =
    window._DATACOM_CLI_DRILL_MAP &&
    typeof window._DATACOM_CLI_DRILL_MAP === "object"
      ? window._DATACOM_CLI_DRILL_MAP
      : {};

  function sortLessonsByOrder(list) {
    list.sort(function (a, b) {
      var oa = a && typeof a.order === "number" ? a.order : 9999;
      var ob = b && typeof b.order === "number" ? b.order : 9999;
      if (oa !== ob) return oa - ob;
      return String((a && a.id) || "").localeCompare(String((b && b.id) || ""));
    });
  }

  window.DATACOM_REGISTER_GLOSSARY = function (entries) {
    if (!Array.isArray(entries)) return;
    var existing = {};
    for (var i = 0; i < window.DATACOM_GLOSSARY.length; i++) {
      var k = window.DATACOM_GLOSSARY[i] && window.DATACOM_GLOSSARY[i].key;
      if (k) existing[String(k).toLowerCase()] = true;
    }
    for (var j = 0; j < entries.length; j++) {
      var item = entries[j];
      if (!item || !item.key) continue;
      var norm = String(item.key).toLowerCase();
      if (existing[norm]) continue;
      existing[norm] = true;
      window.DATACOM_GLOSSARY.push(item);
    }
  };

  window.DATACOM_REGISTER_LESSONS = function (lessons) {
    if (!Array.isArray(lessons)) return;
    var existing = {};
    for (var i = 0; i < window.DATACOM_LESSONS.length; i++) {
      var id = window.DATACOM_LESSONS[i] && window.DATACOM_LESSONS[i].id;
      if (id) existing[id] = true;
    }
    for (var j = 0; j < lessons.length; j++) {
      var lesson = lessons[j];
      if (!lesson || !lesson.id) continue;
      if (existing[lesson.id]) continue;
      existing[lesson.id] = true;
      window.DATACOM_LESSONS.push(lesson);
    }
    sortLessonsByOrder(window.DATACOM_LESSONS);
  };

  window.DATACOM_REGISTER_VIZ = function (vizId, mountFn) {
    if (!vizId || typeof mountFn !== "function") return;
    window._DATACOM_VIZ_MAP[vizId] = mountFn;
  };

  window.DATACOM_REGISTER_LAB = function (labId, mountFn) {
    if (!labId || typeof mountFn !== "function") return;
    window._DATACOM_LAB_MAP[labId] = mountFn;
  };

  window.DATACOM_REGISTER_CLI_DRILL = function (lessonId, mountFn) {
    if (!lessonId || typeof mountFn !== "function") return;
    window._DATACOM_CLI_DRILL_MAP[lessonId] = mountFn;
  };
})();
