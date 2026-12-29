# 数通小白成长营 · HCIA → HCIP 互动学习站

零基础友好的华为数通（**HCIA-Datacom V2.0 → HCIP-Datacom Core V1.0 → HCIP-Datacom Advanced V1.0**）全套互动学习网站。纯静态前端（HTML / CSS / JS），零构建工具、零 CDN、无后端与数据库依赖，学习进度自动保存在浏览器本地 `localStorage`。

## 课程总览（26 / 26 全部上线）

| 阶段 | 官方大纲模块 | 已上线互动课 | 随堂测验题 | 新增/对应术语 |
| --- | --- | --- | --- | --- |
| **HCIA-Datacom V2.0** | 9 章 | **9 / 9** | 34 题 | 50 条 |
| **HCIP-Datacom Core V1.0** | 11 章 | **11 / 11** | 40 题 | 63 条 |
| **HCIP-Datacom Advanced V1.0** | 6 章 | **6 / 6** | 22 题 | 28 条 |
| **合计** | **26 章** | **26 / 26** | **96 题** | **141 条** |

每节课均按 **① 学 · 说人话 → ② 看 · 动态图解 → ③ 练 · 手把手实验 → ④ 测 · 随堂检验** 四步设计：

- **26 个交互式动态图解（Visualizer）**：单步拆解数据包封装、OSPF 握手与多区域、VLAN/Trunk/STP、ACL/NAT/CAPWAP、BGP 反射器、MPLS 双层标签、生产割接回退等底层机制。
- **26 个零惩罚引导实验（Guided Lab）**：支持大胆试错并给出白话故障定位反馈，附真实华为 YunShan OS / VRP 命令对照。
- **141 条网络黑话翻译小辞典**：正文虚线术语点击即看人话解释与生活类比，支持全量抽屉搜索与按阶段筛选。
- **79 条华为命令速查表（12 个主题 / 5 大分类）**：覆盖基础视图与保存、接口与 VLAN/STP、IP/DHCP/NAT/ACL、OSPF/IS-IS/BGP、VRRP/BFD/MPLS/排障抓包，支持搜索、分类筛选与一键复制。
- **综合模拟自测（`#exam`）**：从全站 96 道随堂题库按阶段筛选与随机抽题（5 / 10 / 15 / 全部），自动判分、支持「只看错题」、大白话解析与一键回跳来源课程。
- **可扩展导航与进度管理**：侧边栏三阶段折叠手风琴（自动展开当前课程所在阶段并显示 `done/total`），路线图支持阶段筛选、仅看未完成、关键词检索与分阶段进度条。

> 提示：第 11 课（`hcip-ospf-areas`）末尾的「OSPF LSA 外科医生」5 关沙盘游戏为本地可选扩展，仅在同时部署 `games/` 目录时可直接打开。

## 目录结构

- `site/` — 网站静态文件（直接用任意静态 Web 服务托管即可）
  - `index.html` — 入口页面（按顺序加载注册中心、数据分片、交互模块与主应用）
  - `styles.css` — 样式表（桌面端 + 390px 移动端自适应）
  - `app.js` — 路由（`#roadmap` / `#module/*` / `#lesson/*` / `#exam`）、侧边栏折叠、进度保存、辞典/命令速查抽屉
  - `interactive.js` — 互动图解与实验统一挂载入口（优先读取注册中心动态映射，兼容内置 3 套样板组件）
  - `data/registry.js` — 模块化注册中心（最先加载，提供术语/课程去重与排序、图解/实验注册接口）
  - `data/curriculum.js` — 官方三阶段 26 章全景大纲及 `lessonId` 映射
  - `data/glossary.js` — 基础网络黑话术语表（各课程分片通过 `DATACOM_REGISTER_GLOSSARY` 追加扩展）
  - `data/cheatsheet.js` — 华为 YunShan OS / VRP 高频命令行速查表
  - `data/lessons.js` + `data/lessons-*.js` — 3 节起步样板课与 23 节分片互动课程数据
  - `interactive/*.js` — 分片动态图解与手把手实验组件（`hcia-p1..p3`、`core-p1..p6`、`adv-p1..p3`）
- `scripts/verify-site.mjs` — 零依赖 Node 校验脚本（语法检查、脚本加载、注册去重、术语解析、测验结构、全部 26 组图解/实验挂载检查）
- `docker-compose.yml` — Docker / 飞牛 fnOS 部署配置

## 本地预览与校验

直接用浏览器打开 `site/index.html`，或在项目根目录启动静态服务器：

```bash
python3 -m http.server 8080 --directory site
```

然后访问 `http://localhost:8080`。

运行全站完整校验（检查 26/26 课程、141 条术语、96 道测验题与全部图解/实验挂载）：

```bash
node scripts/verify-site.mjs --strict-full
```

## 部署到飞牛 fnOS / Docker

推荐使用 `nginx:alpine`（参见仓库根目录 `docker-compose.yml`）托管 `site/` 目录，后续更新只需 `git pull`。
