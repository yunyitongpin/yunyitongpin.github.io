<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="site">
    <header class="masthead">
      <div class="wrap masthead-inner">
        <RouterLink to="/" class="brand" aria-label="云艺同品首页">
          <span class="seal" aria-hidden="true">字</span>
          <span class="brand-name">云艺同品<span>国际中文学习手帖</span></span>
        </RouterLink>
        <nav class="main-nav" aria-label="主要导航">
          <RouterLink to="/">汉字游戏</RouterLink>
          <RouterLink to="/videos">汉字视频</RouterLink>
        </nav>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <footer class="colophon">
      <div class="wrap colophon-inner">
        <span class="colophon-brand">云艺同品 <i>Yún Yì Tóng Pǐn</i></span>
        <span>认真写字，慢慢学中文。</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.masthead { background: var(--paper); border-bottom: 1px solid var(--rule); }
.masthead-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 82px; }
.brand { display: inline-flex; align-items: center; gap: 12px; text-decoration: none; }
.seal { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 3px; background: var(--cinnabar); color: var(--sheet); font: 700 25px/1 var(--font-kai); }
.brand-name { display: flex; align-items: baseline; gap: 12px; font: 700 20px var(--font-serif); letter-spacing: 0.06em; }
.brand-name span { padding-left: 12px; border-left: 1px solid var(--rule); color: var(--ink-soft); font: 400 11px var(--font-sans); letter-spacing: 0.12em; }
.main-nav { display: flex; gap: 28px; align-self: stretch; }
.main-nav a { display: inline-flex; align-items: center; color: var(--ink-soft); font-size: 14px; font-weight: 600; text-decoration: none; border-bottom: 2px solid transparent; padding-top: 2px; transition: color 0.15s ease; }
.main-nav a:hover { color: var(--ink); }
.main-nav a.router-link-exact-active { color: var(--ink); border-bottom-color: var(--cinnabar); }
.colophon { margin-top: 56px; border-top: 1px solid var(--rule); padding: 24px 0 32px; }
.colophon-inner { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; color: var(--ink-soft); font-size: 12px; letter-spacing: 0.04em; }
.colophon-brand { color: var(--ink); font-family: var(--font-serif); font-weight: 700; }
.colophon-brand i { margin-left: 8px; font: 400 11px var(--font-sans); color: var(--ink-soft); }
@media (max-width: 640px) {
  .masthead-inner { height: 68px; }
  .brand-name { font-size: 18px; }
  .brand-name span { display: none; }
  .main-nav { gap: 16px; }
  .seal { width: 32px; height: 32px; font-size: 21px; }
  .colophon { margin-top: 36px; }
}
</style>
