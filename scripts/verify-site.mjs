#!/usr/bin/env node
/**
 * Zero-dependency QA & contract verification script for the HCIA -> HCIP learning site.
 *
 * Usage:
 *   node scripts/verify-site.mjs
 *   node scripts/verify-site.mjs --strict-full
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT_DIR, "site");
const INDEX_HTML_PATH = path.join(SITE_DIR, "index.html");

const STRICT_FULL = process.argv.includes("--strict-full");
const EXPECTED_TOTAL_MODULES = 26;

const errors = [];
const warnings = [];

function addError(category, message) {
  errors.push({ category, message });
}

function addWarning(category, message) {
  warnings.push({ category, message });
}

function walkJsFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkJsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function parseScriptSources(html) {
  // Strip HTML comments before scanning script tags
  const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, "");
  const srcs = [];
  const regex = /<script\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))[^>]*>/gi;
  let match;
  while ((match = regex.exec(cleanHtml)) !== null) {
    srcs.push(match[1] ?? match[2] ?? match[3]);
  }
  return srcs;
}

function createMockClassList() {
  const classes = new Set();
  return {
    add: (...names) => names.forEach((n) => n && classes.add(n)),
    remove: (...names) => names.forEach((n) => classes.delete(n)),
    toggle: (name, force) => {
      if (force === undefined) {
        if (classes.has(name)) {
          classes.delete(name);
          return false;
        }
        classes.add(name);
        return true;
      }
      if (force) classes.add(name);
      else classes.delete(name);
      return Boolean(force);
    },
    contains: (name) => classes.has(name)
  };
}

function createMockElement(tagName = "div") {
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: String(tagName).toUpperCase(),
    id: "",
    className: "",
    innerHTML: "",
    textContent: "",
    value: "",
    checked: false,
    disabled: false,
    hidden: false,
    children: [],
    style: {
      setProperty() {},
      removeProperty() {},
      getPropertyValue() {
        return "";
      }
    },
    dataset: {},
    classList: createMockClassList(),
    parentNode: null,
    parentElement: null,
    firstChild: null,
    lastChild: null,
    nextSibling: null,
    previousSibling: null,
    appendChild(child) {
      if (child) {
        child.parentNode = el;
        child.parentElement = el;
        el.children.push(child);
        el.firstChild = el.children[0] || null;
        el.lastChild = el.children[el.children.length - 1] || null;
      }
      return child;
    },
    append(...nodes) {
      nodes.forEach((n) => el.appendChild(n));
    },
    prepend(...nodes) {
      nodes.reverse().forEach((n) => {
        if (n && typeof n === "object") {
          n.parentNode = el;
          n.parentElement = el;
        }
        el.children.unshift(n);
      });
    },
    removeChild(child) {
      el.children = el.children.filter((c) => c !== child);
      return child;
    },
    replaceChildren(...nodes) {
      el.children = [];
      el.append(...nodes);
    },
    insertAdjacentHTML(_pos, html) {
      el.innerHTML += String(html ?? "");
    },
    remove() {},
    setAttribute(name, val) {
      attrs.set(String(name), String(val));
      if (name === "id") el.id = String(val);
      if (name === "class") el.className = String(val);
    },
    getAttribute(name) {
      return attrs.has(String(name)) ? attrs.get(String(name)) : null;
    },
    hasAttribute(name) {
      return attrs.has(String(name));
    },
    removeAttribute(name) {
      attrs.delete(String(name));
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      if (!listeners.has(type)) return;
      listeners.set(
        type,
        listeners.get(type).filter((cb) => cb !== fn)
      );
    },
    dispatchEvent() {
      return true;
    },
    querySelector(selector) {
      if (!selector || typeof selector !== "string") return null;
      const html = String(el.innerHTML || "");
      if (!html) return null;
      // Split comma-separated selectors; match if any branch appears in rendered HTML
      const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
      const escapeRe = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      for (const part of parts) {
        // Check last simple selector chunk (e.g., ".box [data-ctrl=\"mask\"]" -> "[data-ctrl=\"mask\"]")
        const tokens = part.split(/\s+/).filter(Boolean);
        const leaf = tokens[tokens.length - 1] || part;
        let matched = true;
        // #id
        const idMatches = [...leaf.matchAll(/#([a-zA-Z0-9_-]+)/g)];
        for (const m of idMatches) {
          const re = new RegExp(`\\bid\\s*=\\s*(?:"${escapeRe(m[1])}"|'${escapeRe(m[1])}'|${escapeRe(m[1])}(?=[\\s>]))`, "i");
          if (!re.test(html)) matched = false;
        }
        // [attr="val"] or [attr='val'] or [attr]
        const attrMatches = [...leaf.matchAll(/\[\s*([a-zA-Z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\s*\]/g)];
        for (const m of attrMatches) {
          const attr = escapeRe(m[1]);
          const val = m[2] ?? m[3] ?? m[4];
          const re =
            val !== undefined
              ? new RegExp(`\\b${attr}\\s*=\\s*(?:"${escapeRe(val.trim())}"|'${escapeRe(val.trim())}'|${escapeRe(val.trim())}(?=[\\s>]))`, "i")
              : new RegExp(`\\b${attr}\\b`, "i");
          if (!re.test(html)) matched = false;
        }
        // .class
        const clsMatches = [...leaf.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
        for (const m of clsMatches) {
          const re = new RegExp(`\\bclass\\s*=\\s*(?:"[^"]*\\b${escapeRe(m[1])}\\b[^"]*"|'[^']*\\b${escapeRe(m[1])}\\b[^']*')`, "i");
          if (!re.test(html)) matched = false;
        }
        // Tag only fallback
        if (idMatches.length === 0 && attrMatches.length === 0 && clsMatches.length === 0) {
          const tagMatch = leaf.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
          if (tagMatch) {
            const re = new RegExp(`<${escapeRe(tagMatch[1])}\\b`, "i");
            if (!re.test(html)) matched = false;
          } else {
            matched = false;
          }
        }
        if (matched) return createMockElement("matched");
      }
      return null;
    },
    querySelectorAll() {
      return [];
    },
    closest() {
      return null;
    },
    focus() {},
    blur() {},
    scrollIntoView() {},
    getBoundingClientRect() {
      return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
    },
    cloneNode() {
      return createMockElement(tagName);
    }
  };
  return el;
}

function createSandbox() {
  const storageMap = new Map();
  const mockLocalStorage = {
    getItem: (k) => (storageMap.has(String(k)) ? storageMap.get(String(k)) : null),
    setItem: (k, v) => storageMap.set(String(k), String(v)),
    removeItem: (k) => storageMap.delete(String(k)),
    clear: () => storageMap.clear()
  };

  const mockDocument = {
    body: createMockElement("body"),
    documentElement: createMockElement("html"),
    head: createMockElement("head"),
    createElement: (tag) => createMockElement(tag),
    createElementNS: (_ns, tag) => createMockElement(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text ?? "") }),
    createDocumentFragment: () => createMockElement("fragment"),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {}
  };

  const mockWindow = {
    document: mockDocument,
    localStorage: mockLocalStorage,
    sessionStorage: mockLocalStorage,
    location: { hash: "", href: "http://localhost/site/index.html", pathname: "/site/index.html", search: "" },
    navigator: { userAgent: "node-verify", clipboard: { writeText: () => Promise.resolve() } },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
    scrollTo() {},
    requestAnimationFrame: (fn) => {
      if (typeof fn === "function") fn(0);
      return 1;
    },
    cancelAnimationFrame() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    innerWidth: 1280,
    innerHeight: 800,
    history: { replaceState() {}, pushState() {} }
  };
  mockWindow.window = mockWindow;
  mockWindow.self = mockWindow;

  const sandbox = {
    window: mockWindow,
    document: mockDocument,
    localStorage: mockLocalStorage,
    sessionStorage: mockLocalStorage,
    navigator: mockWindow.navigator,
    location: mockWindow.location,
    console,
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    requestAnimationFrame: mockWindow.requestAnimationFrame,
    cancelAnimationFrame() {},
    URL,
    URLSearchParams,
    Math,
    Date,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    TypeError,
    RangeError,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    encodeURI,
    decodeURI
  };

  return { sandbox, mockWindow, context: vm.createContext(sandbox) };
}

function extractTermKeys(html) {
  const keys = [];
  if (typeof html !== "string") return keys;
  const spanRegex = /<span\b([^>]*)>/gi;
  let match;
  while ((match = spanRegex.exec(html)) !== null) {
    const attrs = match[1];
    const isTermClass = /\bclass\s*=\s*(?:"[^"]*\bterm\b[^"]*"|'[^']*\bterm\b[^']*'|[^\s>]*\bterm\b[^\s>]*)/i.test(attrs);
    if (!isTermClass) continue;
    const dataTermMatch = attrs.match(/\bdata-term\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (dataTermMatch) {
      keys.push(dataTermMatch[1] ?? dataTermMatch[2] ?? dataTermMatch[3]);
    } else {
      keys.push("");
    }
  }
  return keys;
}

function isNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}

function getModuleLessonIds(mod) {
  if (!mod) return [];
  if (Array.isArray(mod.lessonIds) && mod.lessonIds.length > 0) {
    return mod.lessonIds.filter((id) => isNonEmptyString(id));
  }
  if (isNonEmptyString(mod.lessonId)) return [mod.lessonId];
  return [];
}

// ---------------------------------------------------------------------------
// 1. Check all JS files in site/ for syntax validity
// ---------------------------------------------------------------------------
const allSiteJsFiles = walkJsFiles(SITE_DIR);
for (const filePath of allSiteJsFiles) {
  const rel = path.relative(ROOT_DIR, filePath);
  const code = fs.readFileSync(filePath, "utf8");
  try {
    new vm.Script(code, { filename: rel });
  } catch (err) {
    addError("syntax", `${rel}: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// 2. Parse site/index.html <script src="..."> in load order
// ---------------------------------------------------------------------------
if (!fs.existsSync(INDEX_HTML_PATH)) {
  addError("html", `Missing ${path.relative(ROOT_DIR, INDEX_HTML_PATH)}`);
}

const indexHtml = fs.existsSync(INDEX_HTML_PATH) ? fs.readFileSync(INDEX_HTML_PATH, "utf8") : "";
const scriptSrcs = parseScriptSources(indexHtml);

if (scriptSrcs.length === 0) {
  addError("html", "No <script src=\"...\"> entries found in site/index.html");
}

const seenScriptSrcs = new Set();
const resolvedScripts = [];
for (const src of scriptSrcs) {
  if (/^https?:\/\//i.test(src) || src.startsWith("//")) {
    addError("html", `External CDN script detected (must be offline): ${src}`);
    continue;
  }
  const cleanSrc = src.split(/[?#]/)[0];
  if (seenScriptSrcs.has(cleanSrc)) {
    addError("html", `Duplicate <script src="${cleanSrc}"> in site/index.html`);
  }
  seenScriptSrcs.add(cleanSrc);

  const absPath = path.resolve(SITE_DIR, cleanSrc);
  const relPath = path.relative(ROOT_DIR, absPath);
  if (!fs.existsSync(absPath)) {
    addError("html", `Missing script referenced in index.html: ${src} (expected ${relPath})`);
  } else {
    resolvedScripts.push({ src: cleanSrc, absPath, relPath });
  }
}

// Check for unreferenced JS files under site/ (warning only, info for authors/integrator)
const referencedSet = new Set(resolvedScripts.map((s) => s.absPath));
for (const filePath of allSiteJsFiles) {
  if (!referencedSet.has(filePath)) {
    addWarning("unloaded-js", `${path.relative(ROOT_DIR, filePath)} exists in site/ but is not loaded by index.html`);
  }
}

// ---------------------------------------------------------------------------
// 3. Execute scripts (except app.js) in load order inside vm sandbox
// ---------------------------------------------------------------------------
const { mockWindow, context } = createSandbox();
const loadedScriptNames = [];
let skippedAppJs = false;

for (const script of resolvedScripts) {
  if (path.basename(script.absPath) === "app.js") {
    skippedAppJs = true;
    continue;
  }
  const code = fs.readFileSync(script.absPath, "utf8");
  try {
    vm.runInContext(code, context, { filename: script.relPath });
    loadedScriptNames.push(script.src);
  } catch (err) {
    addError("runtime-load", `${script.relPath}: ${err.stack ? err.stack.split("\n")[0] : err.message}`);
  }
}

// ---------------------------------------------------------------------------
// 4. Validate DATACOM_GLOSSARY
// ---------------------------------------------------------------------------
const glossary = Array.isArray(mockWindow.DATACOM_GLOSSARY) ? mockWindow.DATACOM_GLOSSARY : [];
if (!Array.isArray(mockWindow.DATACOM_GLOSSARY)) {
  addError("glossary", "window.DATACOM_GLOSSARY is missing or not an array");
}

const glossaryKeysExact = new Set();
const glossaryKeysLower = new Map();
const glossaryByStage = {};

for (let i = 0; i < glossary.length; i++) {
  const entry = glossary[i];
  const label = entry && entry.key ? `key="${entry.key}"` : `index=${i}`;
  if (!entry || typeof entry !== "object") {
    addError("glossary", `Entry at ${label} is not an object`);
    continue;
  }
  if (!isNonEmptyString(entry.key)) {
    addError("glossary", `Entry at index=${i} missing non-empty key`);
  } else {
    if (glossaryKeysExact.has(entry.key)) {
      addError("glossary", `Duplicate glossary key: "${entry.key}"`);
    }
    const lower = entry.key.trim().toLowerCase();
    if (glossaryKeysLower.has(lower) && glossaryKeysLower.get(lower) !== entry.key) {
      addError("glossary", `Case-insensitive duplicate glossary key: "${entry.key}" vs "${glossaryKeysLower.get(lower)}"`);
    }
    glossaryKeysExact.add(entry.key);
    glossaryKeysLower.set(lower, entry.key);
  }
  if (!isNonEmptyString(entry.term)) {
    addError("glossary", `Entry ${label} missing non-empty term`);
  }
  if (!isNonEmptyString(entry.oneLiner)) {
    addError("glossary", `Entry ${label} missing non-empty oneLiner`);
  }
  if (!isNonEmptyString(entry.stage)) {
    addError("glossary", `Entry ${label} missing non-empty stage`);
  } else {
    glossaryByStage[entry.stage] = (glossaryByStage[entry.stage] || 0) + 1;
  }
}

// ---------------------------------------------------------------------------
// 5. Validate DATACOM_CURRICULUM
// ---------------------------------------------------------------------------
const curriculum = mockWindow.DATACOM_CURRICULUM;
const stages = curriculum && Array.isArray(curriculum.stages) ? curriculum.stages : [];
if (!stages.length) {
  addError("curriculum", "window.DATACOM_CURRICULUM.stages is missing or empty");
}

const validStageIds = new Set(stages.map((s) => s.id));
const moduleByLessonId = new Map();
const stageStats = [];
let totalModules = 0;
let wiredModules = 0;

for (const stage of stages) {
  const mods = Array.isArray(stage.modules) ? stage.modules : [];
  const sWired = mods.filter((m) => getModuleLessonIds(m).length > 0).length;
  totalModules += mods.length;
  wiredModules += sWired;
  stageStats.push({
    id: stage.id,
    totalModules: mods.length,
    wiredModules: sWired,
    loadedLessons: 0,
    quizzes: 0
  });
}

// ---------------------------------------------------------------------------
// 6. Validate DATACOM_LESSONS + Glossary refs + Viz/Lab mount tests
// ---------------------------------------------------------------------------
const lessons = Array.isArray(mockWindow.DATACOM_LESSONS) ? mockWindow.DATACOM_LESSONS : [];
if (!Array.isArray(mockWindow.DATACOM_LESSONS)) {
  addError("lessons", "window.DATACOM_LESSONS is missing or not an array");
}

const interactive = mockWindow.DATACOM_INTERACTIVE;
if (!interactive || typeof interactive.mountVisualizer !== "function" || typeof interactive.mountLab !== "function") {
  addError("interactive", "window.DATACOM_INTERACTIVE must expose mountVisualizer() and mountLab()");
}

const lessonIds = new Set();
const lessonOrders = new Map();
let totalQuizzes = 0;
let mountedVizCount = 0;
let mountedLabCount = 0;

const stageStatsMap = new Map(stageStats.map((s) => [s.id, s]));

for (let i = 0; i < lessons.length; i++) {
  const lesson = lessons[i];
  const label = lesson && lesson.id ? lesson.id : `index=${i}`;
  if (!lesson || typeof lesson !== "object") {
    addError("lessons", `Lesson at ${label} is not an object`);
    continue;
  }

  // id
  if (!isNonEmptyString(lesson.id)) {
    addError("lessons", `Lesson at index=${i} missing non-empty id`);
  } else if (lessonIds.has(lesson.id)) {
    addError("lessons", `Duplicate lesson id: "${lesson.id}"`);
  } else {
    lessonIds.add(lesson.id);
  }

  // order
  if (typeof lesson.order !== "number" || !Number.isFinite(lesson.order)) {
    addError("lessons", `Lesson "${label}" has invalid order: ${JSON.stringify(lesson.order)}`);
  } else if (lessonOrders.has(lesson.order)) {
    addError("lessons", `Duplicate lesson order ${lesson.order}: "${lessonOrders.get(lesson.order)}" and "${label}"`);
  } else {
    lessonOrders.set(lesson.order, label);
  }

  // stage
  if (!isNonEmptyString(lesson.stage) || !validStageIds.has(lesson.stage)) {
    addError("lessons", `Lesson "${label}" has invalid stage: ${JSON.stringify(lesson.stage)} (expected one of ${[...validStageIds].join(", ")})`);
  } else {
    stageStatsMap.get(lesson.stage).loadedLessons += 1;
  }

  // learnHtml + term references
  if (!isNonEmptyString(lesson.learnHtml)) {
    addError("lessons", `Lesson "${label}" missing non-empty learnHtml`);
  } else {
    const termKeys = extractTermKeys(lesson.learnHtml);
    const missingTerms = [];
    for (const tk of termKeys) {
      if (!tk || !glossaryKeysExact.has(tk)) {
        missingTerms.push(tk === "" ? "<empty data-term>" : tk);
      }
    }
    if (missingTerms.length > 0) {
      const uniqueMissing = [...new Set(missingTerms)];
      addError("glossary-ref", `Lesson "${label}" has unresolved data-term key(s): ${uniqueMissing.join(", ")}`);
    }
  }

  // vizId
  if (!isNonEmptyString(lesson.vizId)) {
    addError("lessons", `Lesson "${label}" missing non-empty vizId`);
  } else if (interactive && typeof interactive.mountVisualizer === "function") {
    const container = createMockElement("div");
    let mountedOk = false;
    try {
      interactive.mountVisualizer(lesson.vizId, container);
      if (container.innerHTML.includes("未找到对应的动态图解组件")) {
        addError("viz-mount", `Lesson "${label}" vizId "${lesson.vizId}" is not registered or built-in`);
      } else if (!isNonEmptyString(container.innerHTML) && container.children.length === 0) {
        addError("viz-mount", `Lesson "${label}" vizId "${lesson.vizId}" rendered empty output`);
      } else {
        mountedOk = true;
      }
    } catch (err) {
      addError("viz-mount", `Lesson "${label}" vizId "${lesson.vizId}" threw on mount: ${err.message}`);
    }
    if (mountedOk) mountedVizCount += 1;
  }

  // labId
  if (!isNonEmptyString(lesson.labId)) {
    addError("lessons", `Lesson "${label}" missing non-empty labId`);
  } else if (interactive && typeof interactive.mountLab === "function") {
    const container = createMockElement("div");
    let mountedOk = false;
    try {
      interactive.mountLab(lesson.labId, container, () => {});
      if (container.innerHTML.includes("未找到对应的互动实验组件")) {
        addError("lab-mount", `Lesson "${label}" labId "${lesson.labId}" is not registered or built-in`);
      } else if (!isNonEmptyString(container.innerHTML) && container.children.length === 0) {
        addError("lab-mount", `Lesson "${label}" labId "${lesson.labId}" rendered empty output`);
      } else {
        mountedOk = true;
      }
    } catch (err) {
      addError("lab-mount", `Lesson "${label}" labId "${lesson.labId}" threw on mount: ${err.message}`);
    }
    if (mountedOk) mountedLabCount += 1;
  }

  // quizzes
  if (!Array.isArray(lesson.quizzes) || lesson.quizzes.length < 3) {
    const count = Array.isArray(lesson.quizzes) ? lesson.quizzes.length : 0;
    addError("quizzes", `Lesson "${label}" must have >= 3 quizzes (found ${count})`);
  } else {
    totalQuizzes += lesson.quizzes.length;
    if (stageStatsMap.has(lesson.stage)) {
      stageStatsMap.get(lesson.stage).quizzes += lesson.quizzes.length;
    }
    for (let qIdx = 0; qIdx < lesson.quizzes.length; qIdx++) {
      const q = lesson.quizzes[qIdx];
      const qLabel = `Lesson "${label}" quiz[${qIdx}]`;
      if (!q || typeof q !== "object") {
        addError("quizzes", `${qLabel} is not an object`);
        continue;
      }
      if (!isNonEmptyString(q.q)) {
        addError("quizzes", `${qLabel} missing non-empty q`);
      }
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !isNonEmptyString(o))) {
        addError("quizzes", `${qLabel} must have exactly 4 non-empty options`);
      }
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
        addError("quizzes", `${qLabel} answer must be integer 0..3 (got ${JSON.stringify(q.answer)})`);
      }
      if (!isNonEmptyString(q.explain)) {
        addError("quizzes", `${qLabel} missing non-empty explain`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 7. Cross-check curriculum module.lessonId / module.lessonIds wiring
// ---------------------------------------------------------------------------
for (const stage of stages) {
  for (const mod of stage.modules || []) {
    const modIds = getModuleLessonIds(mod);
    for (const lid of modIds) {
      if (moduleByLessonId.has(lid)) {
        addError("curriculum", `lessonId "${lid}" wired to multiple modules: "${moduleByLessonId.get(lid)}" and "${mod.id}"`);
      } else {
        moduleByLessonId.set(lid, mod.id);
      }
      if (!lessonIds.has(lid)) {
        addError("curriculum", `Module "${mod.id}" references missing lessonId "${lid}"`);
      }
    }
  }
}

for (const lessonId of lessonIds) {
  if (!moduleByLessonId.has(lessonId)) {
    const msg = `Loaded lesson "${lessonId}" is not wired to any curriculum module.lessonId(s)`;
    if (STRICT_FULL) addError("curriculum", msg);
    else addWarning("curriculum", msg);
  }
}

// ---------------------------------------------------------------------------
// 8. Cheat sheet summary (optional until cheatsheet.js is wired in index.html)
// ---------------------------------------------------------------------------
const cheatsheet = Array.isArray(mockWindow.DATACOM_CHEATSHEET) ? mockWindow.DATACOM_CHEATSHEET : null;
let cheatGroups = 0;
let cheatCommands = 0;
if (cheatsheet) {
  cheatGroups = cheatsheet.length;
  for (const group of cheatsheet) {
    if (Array.isArray(group.commands)) cheatCommands += group.commands.length;
  }
}

// ---------------------------------------------------------------------------
// 8b. Validate DATACOM_EXAM_BANK (multi / judge / CLI case questions)
// ---------------------------------------------------------------------------
const examBank = Array.isArray(mockWindow.DATACOM_EXAM_BANK) ? mockWindow.DATACOM_EXAM_BANK : null;
const examBankIds = new Set();
const examBankByType = { single: 0, multi: 0, judge: 0, case: 0 };
if (examBank) {
  const validTypes = new Set(["single", "multi", "judge"]);
  for (let i = 0; i < examBank.length; i++) {
    const item = examBank[i];
    const label = item && item.id ? `id="${item.id}"` : `index=${i}`;
    if (!item || typeof item !== "object") {
      addError("exam-bank", `Entry at ${label} is not an object`);
      continue;
    }
    if (!isNonEmptyString(item.id)) {
      addError("exam-bank", `Entry at index=${i} missing non-empty id`);
    } else if (examBankIds.has(item.id)) {
      addError("exam-bank", `Duplicate exam-bank id: "${item.id}"`);
    } else {
      examBankIds.add(item.id);
    }
    if (!isNonEmptyString(item.stage) || !validStageIds.has(item.stage)) {
      addError("exam-bank", `Entry ${label} has invalid stage: ${JSON.stringify(item.stage)}`);
    }
    if (!validTypes.has(item.type)) {
      addError("exam-bank", `Entry ${label} has invalid type: ${JSON.stringify(item.type)}`);
    } else {
      examBankByType[item.type] += 1;
    }
    if (item.isCase) {
      examBankByType.case += 1;
    }
    if (!isNonEmptyString(item.lessonId) || !lessonIds.has(item.lessonId)) {
      addError("exam-bank", `Entry ${label} references missing lessonId: ${JSON.stringify(item.lessonId)}`);
    }
    if (!isNonEmptyString(item.q)) {
      addError("exam-bank", `Entry ${label} missing non-empty q`);
    }
    if (!isNonEmptyString(item.explain)) {
      addError("exam-bank", `Entry ${label} missing non-empty explain`);
    }
    if (item.type === "judge") {
      if (!Array.isArray(item.options) || item.options.length !== 2 || item.options.some((o) => !isNonEmptyString(o))) {
        addError("exam-bank", `Judge entry ${label} must have exactly 2 non-empty options`);
      }
      if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer > 1) {
        addError("exam-bank", `Judge entry ${label} answer must be integer 0..1`);
      }
    } else if (item.type === "multi") {
      if (!Array.isArray(item.options) || item.options.length !== 4 || item.options.some((o) => !isNonEmptyString(o))) {
        addError("exam-bank", `Multi entry ${label} must have exactly 4 non-empty options`);
      }
      if (!Array.isArray(item.answer) || item.answer.length < 2 || item.answer.some((a) => !Number.isInteger(a) || a < 0 || a > 3)) {
        addError("exam-bank", `Multi entry ${label} answer must be array of >=2 integers in 0..3`);
      }
    } else {
      if (!Array.isArray(item.options) || item.options.length !== 4 || item.options.some((o) => !isNonEmptyString(o))) {
        addError("exam-bank", `Single entry ${label} must have exactly 4 non-empty options`);
      }
      if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer > 3) {
        addError("exam-bank", `Single entry ${label} answer must be integer 0..3`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 8c. Validate _DATACOM_CLI_DRILL_MAP (optional interactive CLI terminal drills)
// ---------------------------------------------------------------------------
const cliDrillMap =
  mockWindow._DATACOM_CLI_DRILL_MAP && typeof mockWindow._DATACOM_CLI_DRILL_MAP === "object"
    ? mockWindow._DATACOM_CLI_DRILL_MAP
    : {};
const cliDrillIds = Object.keys(cliDrillMap);
let mountedCliDrillCount = 0;
for (const drillLessonId of cliDrillIds) {
  if (!lessonIds.has(drillLessonId)) {
    addError("cli-drill", `Registered CLI drill references missing lessonId "${drillLessonId}"`);
    continue;
  }
  if (!interactive || typeof interactive.mountCliDrill !== "function") {
    addError("cli-drill", "window.DATACOM_INTERACTIVE.mountCliDrill() is missing");
    break;
  }
  const container = createMockElement("div");
  try {
    interactive.mountCliDrill(drillLessonId, container, () => {});
    if (container.innerHTML.includes("未找到对应的实机 CLI 练习组件")) {
      addError("cli-drill", `CLI drill "${drillLessonId}" failed to resolve`);
    } else if (!isNonEmptyString(container.innerHTML) && container.children.length === 0) {
      addError("cli-drill", `CLI drill "${drillLessonId}" rendered empty output`);
    } else {
      mountedCliDrillCount += 1;
    }
  } catch (err) {
    addError("cli-drill", `CLI drill "${drillLessonId}" threw on mount: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// 9. Strict full-coverage gate (Milestone 5)
// ---------------------------------------------------------------------------
if (STRICT_FULL) {
  if (totalModules < EXPECTED_TOTAL_MODULES) {
    addError("strict-full", `Expected >= ${EXPECTED_TOTAL_MODULES} curriculum modules, found ${totalModules}`);
  }
  if (wiredModules < totalModules) {
    addError("strict-full", `Only ${wiredModules} / ${totalModules} curriculum modules are wired`);
  }
  if (lessons.length < totalModules) {
    addError("strict-full", `Only ${lessons.length} / ${totalModules} lessons are loaded`);
  }
}

// ---------------------------------------------------------------------------
// 10. Print summary table
// ---------------------------------------------------------------------------
const denominator = totalModules || EXPECTED_TOTAL_MODULES;
console.log("=== HCIA -> HCIP Site Verification ===");
console.log(`Mode          : ${STRICT_FULL ? "STRICT FULL (all modules & lessons wired)" : "STANDARD"}`);
console.log(`Scripts HTML  : ${scriptSrcs.length} referenced, ${loadedScriptNames.length} executed${skippedAppJs ? " (app.js syntax-checked only)" : ""}`);
console.log(`Syntax Check  : ${allSiteJsFiles.length} JS file(s) under site/`);
console.log(`Lessons       : ${lessons.length} / ${denominator} loaded (viz mounted: ${mountedVizCount}, lab mounted: ${mountedLabCount})`);
console.log(`Modules Wired : ${wiredModules} / ${denominator}`);
console.log(`Glossary      : ${glossary.length} unique terms (${Object.entries(glossaryByStage).map(([k, v]) => `${k}: ${v}`).join(", ") || "none"})`);
console.log(`Quizzes       : ${totalQuizzes} lesson questions${examBank ? ` + ${examBank.length} exam-bank (${totalQuizzes + examBank.length} total)` : ""}`);
if (examBank) {
  console.log(`Exam Bank     : ${examBank.length} items (single: ${examBankByType.single}, multi: ${examBankByType.multi}, judge: ${examBankByType.judge}, case: ${examBankByType.case})`);
}
console.log(`Cheat Sheet   : ${cheatsheet ? `${cheatGroups} groups, ${cheatCommands} commands` : "not loaded in index.html"}`);
if (cliDrillIds.length > 0) {
  console.log(`CLI Drills    : ${mountedCliDrillCount} core exam lessons`);
}
console.log("");
console.log("Stage        | Modules | Wired | Loaded | Quizzes");
console.log("-------------+---------+-------+--------+--------");
for (const s of stageStats) {
  console.log(
    `${String(s.id).padEnd(12)} | ${String(s.totalModules).padStart(7)} | ${String(s.wiredModules).padStart(5)} | ${String(s.loadedLessons).padStart(6)} | ${String(s.quizzes).padStart(7)}`
  );
}

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) {
    console.log(`  [WARN][${w.category}] ${w.message}`);
  }
}

if (errors.length > 0) {
  console.log(`\nErrors (${errors.length}):`);
  for (const e of errors) {
    console.log(`  [ERR][${e.category}] ${e.message}`);
  }
  console.log(`\nRESULT: FAIL (${errors.length} error(s), ${warnings.length} warning(s))`);
  process.exit(1);
}

console.log(`\nRESULT: PASS (0 errors, ${warnings.length} warning(s))`);
process.exit(0);
