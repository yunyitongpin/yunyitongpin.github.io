import { createRouter, createWebHistory } from 'vue-router'
import VideoLibraryView from '../views/VideoLibraryView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'library',
      // 打开网站先展示汉字视频与教学手帖。
      component: VideoLibraryView,
    },
    {
      path: '/videos',
      // 旧视频链接（含 ?clip= / ?lesson=）继续可用。
      redirect: (to) => ({ path: '/', query: to.query, hash: to.hash }),
    },
    {
      path: '/games',
      name: 'games',
      // 汉字游戏单独放在 /games。
      component: () => import('../views/GamesView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
