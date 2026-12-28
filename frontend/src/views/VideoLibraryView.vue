<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { hanziVideos } from '../data/hanziVideos'

const route = useRoute()
const router = useRouter()
const keyword = ref('')
const filmStageRef = ref(null)
const videos = hanziVideos
const filteredVideos = computed(() => {
  const needle = keyword.value.trim().toLowerCase()
  if (!needle) return videos
  return videos.filter((item) => [item.char, item.source, item.duration, String(item.id), '汉字短片', '视频'].join(' ').toLowerCase().includes(needle))
})
const activeClip = computed(() => {
  const clip = route.query.clip
  return typeof clip === 'string' && videos.some((item) => item.char === clip) ? clip : null
})
const selectedVideo = computed(() => videos.find((item) => item.char === activeClip.value) || null)
const videoSeconds = computed(() => videos.reduce((total, clip) => total + clip.seconds, 0))
async function chooseVideo(clip) {
  await router.replace({ query: { ...route.query, clip: clip.char } })
  await nextTick()
  filmStageRef.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
const closeVideo = () => router.replace({ query: { ...route.query, clip: undefined } })
const clearSearch = () => { keyword.value = '' }
</script>

<template>
  <div class="library-page">
    <div class="wrap page-mast library-mast">
      <div>
        <span class="kicker">汉字短片 · 看字识形</span>
        <h1>从一个字，走进一段画面。</h1>
        <p class="lede">十八段汉字短片，先看字在画面里亮起来，再跟着画面认一认、读一读。</p>
      </div>
      <ul class="mast-stats library-stats" aria-label="视频资源统计">
        <li><strong>{{ videos.length }}</strong><span>个汉字短片</span></li>
        <li><strong>{{ videoSeconds }}</strong><span>秒视频时长</span></li>
      </ul>
    </div>

    <div class="wrap library-contents">
      <div class="chapter">
        <h2 id="clips-title"><span class="chapter-number">01</span> 汉字短片</h2>
        <span class="aside">点一个字，马上看</span>
      </div>
      <div class="finder video-finder">
        <div class="finder-result" role="status" aria-live="polite">
          <span>短片 {{ filteredVideos.length }} / {{ videos.length }}</span>
        </div>
        <div class="finder-search" role="search">
          <label class="sr-only" for="video-search">搜索汉字短片</label>
          <span aria-hidden="true" class="finder-icon">⌕</span>
          <input id="video-search" v-model="keyword" type="search" placeholder="搜汉字，如 呼、袋" autocomplete="off" />
          <button v-if="keyword" type="button" class="video-clear" aria-label="清空搜索" title="清空搜索" @click="clearSearch">×</button>
        </div>
      </div>

      <div v-if="filteredVideos.length" class="film-grid" aria-label="汉字短片列表">
        <article v-for="clip in filteredVideos" :key="clip.char" class="film-card" :class="{ 'is-active': selectedVideo?.char === clip.char }">
          <button type="button" class="film-tile" :class="{ active: selectedVideo?.char === clip.char }" :aria-pressed="selectedVideo?.char === clip.char" :aria-label="`播放「${clip.char}」字短片`" @click="chooseVideo(clip)">
            <img :src="clip.poster" :alt="`「${clip.char}」字短片封面`" width="1280" height="720" />
            <span class="film-shade" aria-hidden="true"></span>
            <span class="film-no">{{ String(clip.id).padStart(2, '0') }}</span>
            <span class="film-duration">{{ clip.duration }}</span>
            <span class="film-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
          </button>
          <div class="film-caption"><strong>{{ clip.char }}</strong><span>{{ selectedVideo?.char === clip.char ? '已展开' : '汉字短片' }}</span></div>
        </article>
      </div>
      <div v-else class="video-none">
        <p>没有找到“{{ keyword.trim() }}”的短片。</p>
        <button type="button" class="btn btn-primary" @click="clearSearch">查看全部短片</button>
      </div>

      <section v-if="selectedVideo" ref="filmStageRef" :key="selectedVideo.char" class="film-stage" aria-labelledby="film-title">
        <div class="film-stage-head">
          <div class="film-stage-seal" aria-hidden="true">{{ selectedVideo.char }}</div>
          <div class="film-stage-title">
            <span class="film-stage-meta">汉字短片 {{ String(selectedVideo.id).padStart(2, '0') }} / {{ videos.length }} · {{ selectedVideo.duration }}</span>
            <h2 id="film-title">看短片，认识「{{ selectedVideo.char }}」</h2>
            <p>先看字形亮起，再跟着画面读一读、说一说。</p>
          </div>
          <button type="button" class="film-close" @click="closeVideo">收起 ↑</button>
        </div>
        <div class="film-media">
          <video :key="selectedVideo.videoUrl" class="film-video" controls playsinline preload="metadata" :poster="selectedVideo.poster" :src="selectedVideo.videoUrl" :aria-label="`「${selectedVideo.char}」字短片`">{{ selectedVideo.char }}字短片</video>
        </div>
        <p class="film-source">画面来源：{{ selectedVideo.source }}。想继续看，点上面的其他字就行。</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.library-page { padding-bottom: 16px; }
.page-mast { align-items: center; }
.library-stats { gap: 24px; }
.library-stats li { padding-left: 24px; min-width: 77px; }
.library-stats li:first-child { border-left: 0; padding-left: 0; }
.library-stats strong { font-size: 35px; }
.library-contents { margin-top: 25px; }
.chapter-number { padding-right: 12px; color: var(--cinnabar); font: 600 13px var(--font-sans); letter-spacing: .1em; }
.finder { display: flex; align-items: center; justify-content: flex-end; flex-wrap: nowrap; gap: 12px; margin-bottom: 18px; }
.finder-result { flex-shrink: 0; color: var(--ink-soft); font-size: 13px; letter-spacing: .02em; white-space: nowrap; font-variant-numeric: tabular-nums; }
.finder-search { position: relative; display: inline-flex; align-items: center; gap: 7px; flex: 0 1 236px; width: 236px; min-width: 0; height: 34px; padding: 0 10px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 3px; color: var(--ink-soft); transition: border-color .15s, box-shadow .15s; }
.finder-search:focus-within { border-color: var(--pine); box-shadow: 0 0 0 3px #1c413512; }
.finder-icon { flex-shrink: 0; font-size: 19px; line-height: 1; }
.finder-search input { flex: 1; width: 100%; min-width: 0; height: 100%; padding: 0; background: transparent; border: 0; outline: none; color: var(--ink); font-size: 13px; }
.finder-search input:focus-visible { outline: none; }
.finder-search input::placeholder { color: var(--ink-faint); opacity: 1; }
.finder-search input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }
.video-clear { flex-shrink: 0; display: grid; place-items: center; width: 20px; height: 20px; margin-right: -3px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink-soft); font-size: 18px; line-height: 1; cursor: pointer; }
.video-clear:hover { background: var(--paper-deep); color: var(--ink); }
.video-none { display: flex; flex-direction: column; align-items: center; gap: 15px; padding: 37px 16px; background: var(--sheet); border: 1px solid var(--rule); color: var(--ink-soft); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.film-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px 12px; }
.film-card { min-width: 0; }
.film-tile { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; padding: 0; border: 1px solid var(--rule); border-radius: 2px; background: #0e1a17; overflow: hidden; cursor: pointer; transition: transform .18s, box-shadow .18s; }
.film-tile img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .3s; }
.film-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, #08110f12 0%, #08110f00 36%, #08110f3d 100%); }
.film-no, .film-duration { position: absolute; top: 8px; padding: 2px 6px; border-radius: 2px; background: #0c1714c9; color: #f6eed8; font: 600 10px/1.5 var(--font-sans); letter-spacing: .08em; }
.film-no { left: 8px; }
.film-duration { right: 8px; font-weight: 500; letter-spacing: .02em; }
.film-play { position: absolute; left: 50%; top: 50%; display: grid; place-items: center; width: 34px; height: 34px; margin: -17px 0 0 -17px; border: 1px solid #fff7e04d; border-radius: 50%; background: #0c1714c9; color: #fff7e0; pointer-events: none; transition: transform .18s, background-color .18s; }
.film-tile.active { outline: 2px solid var(--cinnabar); outline-offset: 2px; border-color: var(--cinnabar); }
.film-tile.active .film-play { background: var(--cinnabar); }
.film-caption { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; padding: 7px 2px 0; }
.film-caption strong { color: var(--ink); font: 700 17px/1.4 var(--font-serif); }
.film-caption span { color: var(--ink-faint); font-size: 11px; letter-spacing: .04em; }
.film-card.is-active .film-caption span { color: var(--pine); font-weight: 700; }
.film-stage { margin-top: 22px; border: 1px solid var(--rule); border-top: 3px solid var(--pine); border-radius: 2px; background: var(--sheet); scroll-margin-top: 18px; overflow: hidden; animation: show-film .22s ease-out; }
@keyframes show-film { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
.film-stage-head { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 20px 26px; border-bottom: 1px dashed var(--rule); background: linear-gradient(110deg, #f0edde, #fbfaf6 64%); }
.film-stage-seal { display: grid; place-items: center; flex-shrink: 0; width: 66px; height: 72px; border: 1px solid #bcae91; outline: 1px dashed #c7bca9; outline-offset: 3px; background: var(--sheet); font: 500 44px/1 var(--font-kai); }
.film-stage-title { flex: 1; min-width: 220px; }
.film-stage-meta { display: block; margin-bottom: 6px; color: var(--cinnabar); font-size: 11px; font-weight: 600; letter-spacing: .05em; }
.film-stage-title h2 { font-size: clamp(22px, 3vw, 30px); letter-spacing: .04em; }
.film-stage-title p { margin-top: 7px; color: var(--ink-soft); font-size: 14px; }
.film-close { align-self: flex-start; padding: 4px; border: 0; background: transparent; color: var(--pine); font-size: 12px; cursor: pointer; }
.film-close:hover { text-decoration: underline; }
.film-media { margin: 22px 26px 0; border: 1px solid #cac4b1; border-radius: 2px; background: #0c1412; overflow: hidden; }
.film-video { display: block; width: 100%; max-height: 600px; aspect-ratio: 16 / 9; background: #0c1412; object-fit: contain; }
.film-source { padding: 12px 26px 16px; color: var(--ink-faint); font-size: 12px; line-height: 1.8; }
@media (hover: hover) {
  .film-tile:hover { transform: translateY(-3px); box-shadow: 0 10px 22px #1e2b251f; }
  .film-tile:hover img { transform: scale(1.04); }
  .film-tile:hover .film-play { transform: scale(1.12); background: var(--cinnabar); }
}
@media (max-width: 950px) {
  .film-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .film-stage-head { padding: 18px 20px; }
  .film-media { margin-left: 20px; margin-right: 20px; }
  .film-source { padding-left: 20px; padding-right: 20px; }
}
@media (max-width: 760px) {
  .film-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 10px; }
  .film-stage { margin-top: 18px; }
  .film-stage-head { padding: 18px; gap: 15px; }
  .film-stage-title { min-width: 160px; }
  .film-stage-seal { width: 58px; height: 64px; font-size: 38px; }
  .film-media { margin: 18px 18px 0; }
  .film-source { padding: 11px 18px 14px; }
  .film-caption strong { font-size: 16px; }
  .library-stats { gap: 14px; }
  .library-stats li { padding-left: 14px; min-width: auto; }
  .library-stats strong { font-size: 28px; }
  .finder { gap: 10px; margin-bottom: 14px; }
  .finder-search { width: 210px; flex: 0 1 210px; height: 34px; padding: 0 9px; }
  .finder-result { font-size: 12px; }
}
@media (max-width: 520px) {
  .film-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .finder-search { flex: 1 1 auto; width: auto; }
}
@media (prefers-reduced-motion: reduce) { .film-stage { animation: none; } }
</style>
