# 云艺同品

面向中文学习者的 Vue 3 静态站点。首页展示 18 个可点播的汉字短片与 3 套可搜索的教学手帖、分镜与练习；汉字游戏目录在 `/games`，支持搜索、分类与单局打开。

## 本地预览

```bash
cd frontend
npm install
npm run dev       # http://localhost:2222
npm run build     # 生成 frontend/dist
npm run preview   # 预览生产构建
npx eslint src    # 源码检查
```

路由：`/` 为汉字视频与手帖首页，`/?clip=<汉字>` 展开对应短片，`/?lesson=<id>` 展开手帖；旧的 `/videos` 链接会自动跳到 `/` 并保留参数。`/games` 为游戏目录，`/games?game=<id>` 打开指定游戏。游戏 28 款，课程循环选项 4 个（选题允许的字数可能更多）。

## 项目范围

- 游戏数据在 `frontend/src/data/games.js`，组件映射在 `frontend/src/components/games/registry.js`。
- 单局通过 `src/components/GameStage.vue` 按需加载，成绩暂存在 `sessionStorage`，刷新后不会作为账号记录同步。
- 视频页的 18 个汉字短片和封面在 `frontend/public/video/`，片目与时长在 `src/data/hanziVideos.js`；点卡片即可展开播放。3 套教学手帖在 `src/data/videoLessons.js`，仍为脚本与分镜（尚未生成成片），卡片继续用本地封面 `/media/hao.png`、`/media/xiu.png` 和 `/media/ming.png`。
- 部署在根域 `/`；Vue Router 使用 history，服务器需要把未知路径回退到 `index.html`（如部署到 GitHub Pages 请配置对应回退文件）。
