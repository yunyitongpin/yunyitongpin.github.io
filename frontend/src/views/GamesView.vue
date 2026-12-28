<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAME_CATEGORIES, games } from '../data/games'
import GameStage from '../components/GameStage.vue'

const route = useRoute()
const router = useRouter()
const activeId = computed({
  get: () => (route.query.game && games.some((game) => game.id === route.query.game) ? String(route.query.game) : ''),
  set: (id) => router.replace({ query: { ...route.query, game: id || undefined } }),
})
const current = computed(() => games.find((game) => game.id === activeId.value))
const query = ref('')
const category = ref('all')
const progress = ref({ bestScore: 0, rounds: 0 })
const history = ref({})

const visibleGames = computed(() => {
  const needle = query.value.trim().toLowerCase()
  return games.filter((game) => {
    const inCategory = category.value === 'all' || game.category === category.value
    const inSearch = !needle || `${game.title} ${game.titleEn} ${game.description} ${game.tags.join(' ')}`.toLowerCase().includes(needle)
    return inCategory && inSearch
  })
})
const featuredGames = computed(() => games.filter((game) => game.featured >= 0).sort((a, b) => a.featured - b.featured))

const openGame = (game) => {
  activeId.value = game.id
  window.scrollTo({ top: 0, behavior: 'auto' })
}
const closeGame = () => { activeId.value = ''; window.scrollTo({ top: 0, behavior: 'auto' }) }
const beginRun = () => {
  const id = activeId.value
  if (!history.value[id]) history.value[id] = { bestScore: 0, rounds: 0 }
  progress.value = { ...history.value[id] }
  window.scrollTo({ top: 0, behavior: 'auto' })
}
const archiveRun = (amount = 0) => {
  const id = activeId.value
  if (!id) return
  const last = history.value[id] || { bestScore: 0, rounds: 0 }
  history.value[id] = { bestScore: Math.max(last.bestScore, Number(amount) || 0), rounds: last.rounds + 1 }
  progress.value = { ...history.value[id] }
}
const clearFilters = () => { query.value = ''; category.value = 'all' }
watch(() => route.query.game, (id) => {
  if (id && history.value[id]) progress.value = { ...history.value[id] }
  else progress.value = { bestScore: 0, rounds: 0 }
})
</script>

<template>
  <div class="games">
    <div class="wrap page-mast">
      <div>
        <span class="kicker">汉字练习 · 从认字到用词</span>
        <h1>一笔一画，玩进中文。</h1>
        <p class="lede">从看拼音到读词语。28 个小游戏，从认字到表达，陪你多练一遍。</p>
      </div>
      <ul class="mast-stats" aria-label="游戏统计">
        <li><strong>{{ games.length }}</strong><span>个游戏</span></li>
        <li><strong>2</strong><span>类练习</span></li>
      </ul>
    </div>

    <div class="wrap">
      <GameStage v-if="activeId" :game="current" :progress="progress" @back="closeGame" @play="beginRun" @complete="archiveRun" />
      <template v-else>
        <section aria-labelledby="featured-title">
          <div class="chapter">
            <h2 id="featured-title">随手练一局</h2>
            <span class="aside">不妨从这里开始</span>
          </div>
          <div class="featured-grid">
            <article v-for="(game, i) in featuredGames" :key="game.id" class="feature">
              <div class="feature-cover" aria-hidden="true">
                <span class="feature-char">{{ ['识', '解', '读', '记'][i] }}</span>
                <span class="feature-index">0{{ i + 1 }}</span>
              </div>
              <div class="feature-body">
                <span class="feature-note">{{ game.label }}</span>
                <h3>{{ game.hook }}</h3>
                <p>{{ game.description }}</p>
                <button class="feature-open" type="button" @click="openGame(game)">试玩{{ game.title }} <span aria-hidden="true">→</span></button>
              </div>
            </article>
          </div>
        </section>

        <section aria-labelledby="all-games-title">
          <div class="chapter">
            <h2 id="all-games-title"><span class="chapter-number">01</span> 全部游戏</h2>
            <span class="aside" aria-live="polite">共 {{ visibleGames.length }} 局</span>
          </div>
          <div class="finder">
            <label class="finder-search">
              <span class="sr-only">按名称或关键词找游戏</span>
              <span aria-hidden="true" class="finder-icon">⌕</span>
              <input v-model="query" type="search" placeholder="按名称、拼音或玩法找一局…" autocomplete="off" />
            </label>
            <div class="finder-tabs" role="group" aria-label="游戏分类">
              <button v-for="item in GAME_CATEGORIES" :key="item.id" type="button" :aria-pressed="category === item.id" :class="['finder-tab', { active: category === item.id }]" @click="category = item.id">{{ item.label }}</button>
            </div>
          </div>

          <div class="catalogue">
            <article v-for="(game, index) in visibleGames" :key="game.id" class="catalogue-item">
              <div class="catalogue-row">
                <span class="catalogue-number">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="catalogue-main">
                  <h3>{{ game.title }}</h3>
                  <span class="catalogue-en">{{ game.titleEn }}</span>
                </div>
                <p class="catalogue-hook">{{ game.hook }}</p>
                <div class="catalogue-action">
                  <span class="catalogue-tag">{{ game.label }}</span>
                  <button type="button" class="catalogue-open" @click="openGame(game)" :aria-label="'开始玩：' + game.title">试玩 <span aria-hidden="true">→</span></button>
                </div>
              </div>
            </article>
          </div>
          <div v-if="!visibleGames.length" class="no-games">
            <p>这一页上没有找到符合条件的小游戏。</p>
            <button type="button" class="btn" @click="clearFilters">清除筛选条件</button>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.games { padding-bottom: 8px; }
.featured-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid var(--rule); border-left: 1px solid var(--rule); background: var(--sheet); }
.feature { min-width: 0; display: flex; flex-direction: column; border-right: 1px solid var(--rule); border-bottom: 1px solid var(--rule); }
.feature-cover { position: relative; display: flex; align-items: center; justify-content: center; min-height: 128px; border-bottom: 1px dashed var(--rule); background: #eee8d8; }
.feature:nth-child(2) .feature-cover { background: var(--pine-wash); }
.feature:nth-child(3) .feature-cover { background: var(--cinnabar-wash); }
.feature:nth-child(4) .feature-cover { background: #ebe6d5; }
.feature-char { display: grid; place-items: center; width: 78px; height: 86px; border: 1px solid rgba(30, 43, 37, 0.18); border-radius: 2px; outline: 1px dashed rgba(30, 43, 37, 0.18); outline-offset: 4px; color: var(--ink); font: 600 52px/1 var(--font-kai); }
.feature-index { position: absolute; left: 16px; top: 12px; font: 700 12px var(--font-sans); letter-spacing: 0.08em; color: var(--ink-soft); }
.feature-body { display: flex; flex-direction: column; align-items: flex-start; flex: 1; padding: 17px 19px 18px; }
.feature-note { color: var(--cinnabar); font-size: 11px; font-weight: 600; letter-spacing: 0.05em; }
.feature-body h3 { margin: 9px 0 8px; font-size: 19px; line-height: 1.45; letter-spacing: 0.02em; }
.feature-body p { flex: 1; color: var(--ink-soft); font-size: 13px; line-height: 1.8; }
.feature-open { align-self: stretch; display: flex; justify-content: space-between; align-items: center; margin-top: 19px; padding: 12px 0 0; border: 0; border-top: 1px solid var(--rule); background: transparent; color: var(--pine); font-size: 13px; font-weight: 700; text-align: left; }
.feature-open span { font-size: 17px; transition: transform 0.15s ease; }
.feature-open:hover span, .catalogue-open:hover span { transform: translateX(4px); }
.chapter-number { padding-right: 12px; color: var(--cinnabar); font: 600 13px var(--font-sans); letter-spacing: 0.1em; }
.finder { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; margin-bottom: 18px; }
.finder-search { display: inline-flex; align-items: center; gap: 10px; flex: 1 1 270px; max-width: 385px; height: 42px; padding: 0 15px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 3px; color: var(--ink-soft); }
.finder-search:focus-within { border-color: var(--pine); }
.finder-icon { font-size: 23px; line-height: 1; }
.finder-search input { width: 100%; min-width: 0; padding: 0; background: transparent; border: 0; outline: none; color: var(--ink); font-size: 14px; }
.finder-search input::placeholder { color: var(--ink-faint); opacity: 1; }
.finder-search input::-webkit-search-cancel-button { cursor: pointer; }
.finder-tabs { display: flex; border: 1px solid var(--rule); padding: 3px; border-radius: 3px; background: var(--paper); }
.finder-tab { padding: 6px 15px; background: transparent; border: 0; border-radius: 2px; color: var(--ink-soft); font-size: 13px; white-space: nowrap; }
.finder-tab:hover { color: var(--ink); }
.finder-tab.active { background: var(--pine); color: var(--sheet); }
.catalogue { border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); background: var(--sheet); }
.catalogue-item { border-bottom: 1px solid var(--rule); }
.catalogue-item:last-child { border-bottom: 0; }
.catalogue-row { display: grid; grid-template-columns: 38px minmax(148px, 1.08fr) minmax(0, 1.55fr) auto; align-items: center; gap: 18px; min-height: 91px; padding: 16px 22px 16px 20px; transition: background-color 0.15s ease; }
.catalogue-item:hover .catalogue-row { background: #f1eee1; }
.catalogue-number { color: var(--cinnabar); font: 600 13px var(--font-sans); font-variant-numeric: tabular-nums; letter-spacing: 0.05em; }
.catalogue-main { display: flex; flex-direction: column; gap: 4px; }
.catalogue-main h3 { font-size: 19px; letter-spacing: 0.03em; }
.catalogue-en { color: var(--ink-soft); font-size: 11px; letter-spacing: 0.06em; font-variant-caps: all-small-caps; }
.catalogue-hook { color: var(--ink-soft); font-size: 14px; }
.catalogue-action { display: flex; align-items: center; gap: 16px; justify-content: flex-end; }
.catalogue-tag { color: var(--ink-soft); font-size: 11px; letter-spacing: 0.04em; white-space: nowrap; }
.catalogue-open { min-width: 64px; padding: 6px 0 6px 14px; border: 0; border-left: 1px solid var(--rule); background: transparent; color: var(--pine); font-size: 13px; font-weight: 700; white-space: nowrap; }
.catalogue-open span { display: inline-block; margin-left: 4px; transition: transform 0.15s ease; }
.no-games { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 48px 20px; background: var(--sheet); border: 1px solid var(--rule); color: var(--ink-soft); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 950px) {
  .featured-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .catalogue-row { grid-template-columns: 28px minmax(140px, 1fr) minmax(0, 1.4fr) auto; gap: 12px; }
  .catalogue-tag { display: none; }
}
@media (max-width: 640px) {
  .page-mast .lede { font-size: 15px; }
  .featured-grid { grid-template-columns: 1fr; }
  .feature { display: grid; grid-template-columns: 84px minmax(0, 1fr); }
  .feature-cover { min-height: 0; border-bottom: 0; border-right: 1px dashed var(--rule); }
  .feature-char { width: 49px; height: 52px; font-size: 33px; outline-offset: 2px; }
  .feature-index { display: none; }
  .feature-body { padding: 14px 13px 15px; }
  .feature-body h3 { font-size: 16px; margin: 5px 0; }
  .feature-body p { font-size: 12px; }
  .feature-open { margin-top: 11px; padding-top: 9px; font-size: 12px; }
  .finder { align-items: stretch; }
  .finder-search { max-width: none; }
  .finder-tabs { justify-content: flex-start; overflow: auto; }
  .catalogue-row { grid-template-columns: 20px minmax(0, 1fr) auto; padding: 14px 12px; gap: 8px; }
  .catalogue-hook { display: none; }
  .catalogue-main h3 { font-size: 17px; }
  .catalogue-open { min-width: 45px; font-size: 12px; }
  .catalogue-number { font-size: 12px; }
}
</style>
