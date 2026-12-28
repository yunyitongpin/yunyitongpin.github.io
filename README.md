# 云艺同品

面向中文学习者的 Vue 3 静态站点。首页展示汉字游戏目录，支持搜索、分类与单局打开；视频板块提供 3 套可搜索的教学脚本、分镜与练习。

## 本地预览

```bash
cd frontend
npm install
npm run dev       # http://localhost:2222
npm run build     # 生成 frontend/dist
npm run preview   # 预览生产构建
npx eslint src    # 源码检查
```

路由：`/` 为游戏目录，`/?game=<id>` 打开指定游戏，`/videos` 为脚本库，`/videos?lesson=<id>` 展开手帖。游戏 28 款，课程循环选项 4 个（选题允许的字数可能更多）。

## 项目范围

- 游戏数据在 `frontend/src/data/games.js`，组件映射在 `frontend/src/components/games/registry.js`。
- 单局通过 `src/components/GameStage.vue` 按需加载，成绩暂存在 `sessionStorage`，刷新后不会作为账号记录同步。
- 视频是教学脚本，尚未生成成片；卡片用本地封面 `/media/hao.png`、`/media/xiu.png` 和 `/media/ming.png`。修改 `src/data/videoLessons.js` 的 `videoUrl` 后可显示视频播放器。
- 部署在根域 `/`；Vue Router 使用 history，服务器需要把未知路径回退到 `index.html`（如部署到 GitHub Pages 请配置对应回退文件）。
