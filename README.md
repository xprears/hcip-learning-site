# 数通小白成长营 · HCIA → HCIP 互动学习站

零基础友好的华为数通（HCIA → HCIP-Datacom）互动学习网站。纯静态前端（HTML / CSS / JS），无后端与数据库依赖，学习进度保存在浏览器本地 `localStorage`。

## 目录结构

- `site/` — 网站静态文件（直接用任意静态 Web 服务托管即可）
  - `index.html` — 入口页面
  - `styles.css` — 样式表
  - `app.js` — 页面路由、状态与进度管理
  - `interactive.js` — 互动演示组件
  - `data/` — 课程大纲、样板课与黑话术语词典

## 本地预览

直接用浏览器打开 `site/index.html`，或在项目根目录启动静态服务器：

```bash
python3 -m http.server 8080 --directory site
```

然后访问 `http://localhost:8080`。

## 部署到飞牛 fnOS / Docker

推荐使用 `nginx:alpine` 托管 `site/` 目录，后续更新只需 `git pull`。
