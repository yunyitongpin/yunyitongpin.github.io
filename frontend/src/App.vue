<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="site">
    <div class="site-atmosphere" aria-hidden="true">
      <svg class="atmo-brush atmo-brush-a" viewBox="0 0 420 110" fill="none">
        <path d="M12 78C76 20 154 94 238 46 284 20 340 22 408 40" stroke="currentColor" stroke-width="13" stroke-linecap="round" />
        <path d="M78 94C126 72 174 82 222 66" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
      </svg>
      <svg class="atmo-brush atmo-brush-b" viewBox="0 0 320 140" fill="none">
        <path d="M18 26C98 24 136 70 182 86 224 100 262 92 302 102" stroke="currentColor" stroke-width="15" stroke-linecap="round" />
        <path d="M45 116C94 108 144 118 206 124" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
      </svg>
      <span class="atmo-rad atmo-rad-1">氵</span>
      <span class="atmo-rad atmo-rad-2">亻</span>
      <span class="atmo-rad atmo-rad-3">讠</span>
      <span class="atmo-rad atmo-rad-4">木</span>
      <span class="atmo-rad atmo-rad-5">艹</span>
      <span class="atmo-rad atmo-rad-6">心</span>
      <span class="atmo-split atmo-split-1"><span>日</span><i></i><span>月</span></span>
      <span class="atmo-split atmo-split-2"><span>亻</span><i></i><span>木</span></span>
      <span class="atmo-split atmo-split-3"><span>女</span><i></i><span>子</span></span>
      <span class="atmo-split atmo-split-4"><span>山</span><i></i><span>石</span></span>
      <span class="atmo-split atmo-split-5"><span>小</span><i></i><span>大</span></span>
      <span class="atmo-split atmo-split-6"><span>口</span><i></i><span>鸟</span></span>
    </div>

    <header class="masthead">
      <div class="wrap masthead-inner">
        <RouterLink to="/" class="brand" aria-label="云艺同品首页">
          <span class="seal" aria-hidden="true">字</span>
          <span class="brand-name">云艺同品<span>国际中文学习手帖</span></span>
        </RouterLink>
        <nav class="main-nav" aria-label="主要导航">
          <RouterLink to="/games">汉字游戏</RouterLink>
          <RouterLink to="/">汉字视频</RouterLink>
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
.site { position: relative; isolation: isolate; overflow-x: clip; }
.site-atmosphere { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; user-select: none; }
.masthead, main, .colophon { position: relative; z-index: 1; }
.atmo-brush, .atmo-rad, .atmo-split { position: absolute; }
.atmo-brush { display: block; height: auto; color: var(--pine); opacity: .075; }
.atmo-brush-a { top: 418px; right: -46px; width: clamp(260px, 31vw, 430px); transform: rotate(-15deg); }
.atmo-brush-b { bottom: 110px; left: -70px; width: clamp(240px, 29vw, 390px); color: var(--cinnabar); opacity: .055; transform: rotate(11deg); }
.atmo-rad { color: var(--pine); font-family: var(--font-kai); font-size: clamp(120px, 15vw, 220px); font-weight: 400; line-height: 1; opacity: .075; }
.atmo-rad-1 { left: -54px; top: 112px; font-size: clamp(190px, 23vw, 320px); transform: rotate(-9deg); }
.atmo-rad-2 { right: .5%; top: 34%; color: var(--cinnabar); font-size: clamp(96px, 10vw, 144px); opacity: .06; transform: rotate(10deg); }
.atmo-rad-3 { left: .6%; top: 46%; color: var(--ink); font-size: clamp(92px, 10vw, 140px); opacity: .065; transform: rotate(-7deg); }
.atmo-rad-4 { right: 1.5%; top: 61%; font-size: clamp(110px, 12vw, 176px); opacity: .065; transform: rotate(12deg); }
.atmo-rad-5 { left: .8%; top: 75%; color: var(--cinnabar); font-size: clamp(96px, 10vw, 150px); opacity: .055; transform: rotate(-9deg); }
.atmo-rad-6 { right: 1%; top: 89%; color: var(--ink); font-size: clamp(86px, 9vw, 130px); opacity: .06; transform: rotate(-11deg); }
.atmo-split { display: inline-flex; align-items: center; gap: .35em; color: var(--ink); font-family: var(--font-kai); font-weight: 400; line-height: 1; white-space: nowrap; }
.atmo-split > span { display: inline-block; }
.atmo-split i { width: 1px; height: .95em; background: currentColor; opacity: .55; transform: rotate(14deg); }
.atmo-split-1 { left: 57%; top: 128px; font-size: clamp(48px, 5.2vw, 72px); opacity: .07; transform: rotate(-3deg); }
.atmo-split-2 { right: 1%; top: 43%; font-size: clamp(64px, 7vw, 104px); color: var(--pine); opacity: .075; transform: rotate(7deg); }
.atmo-split-3 { left: 1%; top: 57%; font-size: clamp(58px, 6.4vw, 96px); color: var(--cinnabar); opacity: .06; transform: rotate(-5deg); }
.atmo-split-4 { right: 1.5%; top: 71%; font-size: clamp(60px, 6.6vw, 98px); color: var(--ink); opacity: .065; transform: rotate(5deg); }
.atmo-split-5 { left: 1.2%; top: 84%; font-size: clamp(56px, 6vw, 92px); color: var(--pine); opacity: .07; transform: rotate(4deg); }
.atmo-split-6 { right: 2%; top: 94%; font-size: clamp(54px, 5.8vw, 88px); color: var(--cinnabar); opacity: .055; transform: rotate(-4deg); }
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
@media (max-width: 1100px) {
  .atmo-split-1 { display: none; }
}
@media (max-width: 640px) {
  .atmo-split-1, .atmo-split-2, .atmo-rad-2 { display: none; }
  .atmo-rad-1 { left: -78px; top: 96px; opacity: .06; }
  .atmo-rad-3 { top: 40%; opacity: .05; }
  .atmo-rad-4 { opacity: .055; }
  .atmo-rad-5 { opacity: .045; }
  .atmo-rad-6 { opacity: .05; }
  .atmo-split-3 { top: 52%; opacity: .045; }
  .atmo-split-4 { opacity: .05; }
  .atmo-split-5 { opacity: .05; }
  .atmo-split-6 { opacity: .045; }
  .atmo-brush-a { top: 360px; right: -84px; opacity: .055; }
  .atmo-brush-b { bottom: 70px; left: -96px; opacity: .045; }
  .masthead-inner { height: 68px; }
  .brand-name { font-size: 18px; }
  .brand-name span { display: none; }
  .main-nav { gap: 16px; }
  .seal { width: 32px; height: 32px; font-size: 21px; }
  .colophon { margin-top: 36px; }
}
</style>
