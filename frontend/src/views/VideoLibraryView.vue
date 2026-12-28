<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { videoLessons } from '../data/videoLessons'
import { hanziVideos } from '../data/hanziVideos'

const route = useRoute()
const router = useRouter()
const keyword = ref('')
const selectedLesson = ref(null)
const stageRef = ref(null)
const filmStageRef = ref(null)
const lessons = videoLessons
const videos = hanziVideos
const filteredLessons = computed(() => {
  const needle = keyword.value.trim().toLowerCase()
  if (!needle) return lessons
  return lessons.filter((item) => [item.title, item.targetText, item.type, item.level, item.aiTool, item.meaning, item.videoUrl ? '已生成 可播放' : '制作脚本 未生成 分镜', ...item.keywords].join(' ').toLowerCase().includes(needle))
})
const filteredVideos = computed(() => {
  const needle = keyword.value.trim().toLowerCase()
  if (!needle) return videos
  return videos.filter((item) => [item.char, item.source, '汉字短片', '视频'].join(' ').toLowerCase().includes(needle))
})
const activeClip = computed(() => {
  const clip = route.query.clip
  return typeof clip === 'string' && videos.some((item) => item.char === clip) ? clip : null
})
const selectedVideo = computed(() => videos.find((item) => item.char === activeClip.value) || null)
const videoSeconds = computed(() => videos.reduce((total, clip) => total + clip.seconds, 0))
const activeId = computed(() => (route.query.lesson && lessons.some((lesson) => String(lesson.id) === String(route.query.lesson)) ? Number(route.query.lesson) : null))
const selected = computed(() => lessons.find((lesson) => lesson.id === activeId.value))
const choose = (lesson) => { selectedLesson.value = lesson; router.replace({ query: { ...route.query, lesson: lesson.id, clip: undefined } }) }
async function chooseVideo(clip) {
  await router.replace({ query: { ...route.query, clip: clip.char, lesson: undefined } })
  await nextTick()
  filmStageRef.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}
const closeVideo = () => router.replace({ query: { ...route.query, clip: undefined } })
const clearSearch = () => { keyword.value = '' }
watch(activeId, (id) => {
  if (!id) { selectedLesson.value = null; return }
  selectedLesson.value = lessons.find((lesson) => lesson.id === id) || null
}, { immediate: true })
watch(filteredLessons, (items) => {
  if (selectedLesson.value && !items.some((item) => item.id === selectedLesson.value.id)) {
    selectedLesson.value = items[0] || null
  }
})
async function focusStage() {
  await nextTick()
  stageRef.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
const copyState = ref('')
async function copyText(text, label) {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
    else {
      const temp = document.createElement('textarea'); temp.value = text; temp.setAttribute('readonly', ''); document.body.appendChild(temp); temp.select(); if (!document.execCommand('copy')) throw new Error('copy'); temp.remove()
    }
    copyState.value = label
  } catch { copyState.value = '复制未成功，请手动选中文字复制。' }
}
</script>

<template>
  <div class="library-page">
    <div class="wrap page-mast library-mast">
      <div>
        <span class="kicker">汉字短片 · 教学手帖</span>
        <h1>从一个字，走进一段画面。</h1>
        <p class="lede">十八段汉字短片，三份教学手帖。先看字在画面里亮起来，再读分镜、做练习。</p>
      </div>
      <ul class="mast-stats library-stats" aria-label="视频资源统计">
        <li><strong>{{ videos.length }}</strong><span>个汉字短片</span></li>
        <li><strong>{{ lessons.length }}</strong><span>套教学手帖</span></li>
        <li><strong>{{ videoSeconds }}</strong><span>秒视频时长</span></li>
      </ul>
    </div>

    <div class="wrap library-contents">
      <div class="chapter">
        <h2 id="clips-title"><span class="chapter-number">02</span> 汉字短片</h2>
        <span class="aside">点一个字，马上看</span>
      </div>
      <div class="finder video-finder">
        <label class="finder-search">
          <span class="sr-only">搜索汉字短片与教学手帖</span>
          <span aria-hidden="true" class="finder-icon">⌕</span>
          <input v-model="keyword" type="search" placeholder="搜汉字、等级、关键词或标题…" autocomplete="off" />
        </label>
        <div class="finder-result" role="status" aria-live="polite">
          <span>短片 {{ filteredVideos.length }} / {{ videos.length }} · 手帖 {{ filteredLessons.length }} / {{ lessons.length }}</span>
          <button v-if="keyword" type="button" class="video-clear" @click="clearSearch">清空搜索</button>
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
      <div v-else class="video-none film-none">
        <p>没有找到“{{ keyword.trim() }}”的短片。</p>
        <button type="button" class="btn btn-primary" @click="clearSearch">查看全部短片</button>
      </div>

      <section v-if="selectedVideo" ref="filmStageRef" :key="selectedVideo.char" class="film-stage" aria-labelledby="film-title">
        <div class="film-stage-head">
          <div class="film-stage-seal" aria-hidden="true">{{ selectedVideo.char }}</div>
          <div class="film-stage-title">
            <span class="lesson-no">汉字短片 {{ String(selectedVideo.id).padStart(2, '0') }} / {{ videos.length }} · {{ selectedVideo.duration }}</span>
            <h2 id="film-title">看短片，认识「{{ selectedVideo.char }}」</h2>
            <p>先看字形亮起，再跟着画面读一读、说一说。</p>
          </div>
          <button type="button" class="lesson-close" @click="closeVideo">收起 ↑</button>
        </div>
        <div class="film-media">
          <video :key="selectedVideo.videoUrl" class="film-video" controls playsinline preload="metadata" :poster="selectedVideo.poster" :src="selectedVideo.videoUrl" :aria-label="`「${selectedVideo.char}」字短片`">{{ selectedVideo.char }}字短片</video>
        </div>
        <p class="film-source">画面来源：{{ selectedVideo.source }}。想继续看，点上面的其他字就行。</p>
      </section>

      <div class="chapter chapter-handbooks">
        <h2 id="handbooks-title"><span class="chapter-number">03</span> 教学手帖 · 脚本</h2>
        <span class="aside">从主题开始选一篇</span>
      </div>

      <div class="video-grid">
        <article v-for="lesson in filteredLessons" :key="lesson.id" class="clip">
          <button type="button" class="clip-cover" :class="{ active: selected?.id === lesson.id }" :aria-pressed="selected?.id === lesson.id" :aria-label="`查看脚本：${lesson.title}`" @click="choose(lesson)">
            <img :src="lesson.cover" :alt="`“${lesson.targetText}”教学脚本配图`" />
            <span class="clip-index">0{{ lesson.id }}</span>
            <span class="clip-target" aria-hidden="true">{{ lesson.targetText }}</span>
            <span class="clip-duration">{{ lesson.duration }}</span>
          </button>
          <div class="clip-body">
            <div class="clip-labels"><span>{{ lesson.type }}</span><span>{{ lesson.level }}</span><span :class="['clip-state', { ready: lesson.videoUrl }]">{{ lesson.videoUrl ? '可播放' : '脚本' }}</span></div>
            <h3>{{ lesson.title }}</h3>
            <p>{{ lesson.teachingGoal }}</p>
            <div class="clip-note"><span>{{ lesson.script.length }} 条分镜</span><span>{{ lesson.tasks.length }} 项课后任务</span></div>
            <button type="button" class="clip-open" @click="choose(lesson); focusStage()">
              {{ selected?.id === lesson.id ? '查看这份手帖' : '展开教学手帖' }} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </article>
      </div>

      <div v-if="!filteredLessons.length" class="video-none">
        <p>没有找到符合条件的手帖。</p>
        <button type="button" class="btn btn-primary" @click="clearSearch">查看全部三套</button>
      </div>

      <section v-if="selected" ref="stageRef" :key="selected.id" class="lesson-paper" aria-labelledby="lesson-title">
        <div class="lesson-paper-top">
          <div class="lesson-seal" aria-hidden="true">{{ selected.targetText }}</div>
          <div>
            <span class="lesson-no">手帖 0{{ selected.id }} / {{ selected.type }} · {{ selected.level }}</span>
            <h2 id="lesson-title">{{ selected.title }}</h2>
            <p>{{ selected.meaning }}</p>
          </div>
          <button type="button" class="lesson-close" aria-label="收起视频手帖" @click="router.replace({ query: { ...route.query, lesson: undefined } })">收起 ↑</button>
        </div>

        <div class="lesson-media">
          <video v-if="selected.videoUrl" class="lesson-video" controls playsinline preload="metadata" :poster="selected.cover" :src="selected.videoUrl" :aria-label="selected.title"></video>
          <div v-else class="lesson-placeholder">
            <span>{{ selected.duration }} · 脚本预览</span>
            <strong>{{ selected.targetText }}</strong>
            <h3>短视频尚未生成</h3>
            <p>这里展示的是分镜和旁白。生成视频后，可以用播放器边看边练。</p>
          </div>
        </div>

        <div class="lesson-info-grid">
          <div class="lesson-info"><h3>这一课的目标</h3><p>{{ selected.teachingGoal }}</p></div>
          <div class="lesson-info"><h3>制作方式</h3><p>{{ selected.aiTool }}</p><p class="lesson-note">本资源是一份脚本，不是已生成的教学成片。生成前请试讲，并核对字形、读音和示例是否符合你的学生。</p></div>
        </div>

        <div class="lesson-columns">
          <section class="lesson-section">
            <div class="lesson-subhead"><h3>分镜与旁白</h3><button type="button" @click="copyText(selected.script.join('\n'), '已复制分镜')">复制分镜</button></div>
            <ol class="script-list"><li v-for="line in selected.script" :key="line">{{ line }}</li></ol>
          </section>
          <div class="lesson-side">
            <section class="lesson-section practice">
              <div class="lesson-subhead"><h3>课后试一试</h3><span>{{ selected.tasks.length }} 题</span></div>
              <ul><li v-for="(task, index) in selected.tasks" :key="task"><span>0{{ index + 1 }}</span><p>{{ task }}</p></li></ul>
            </section>
            <section class="lesson-section keywords">
              <h3>本课关键词</h3>
              <div class="lesson-tags"><span v-for="tag in selected.keywords" :key="tag">{{ tag }}</span></div>
            </section>
          </div>
        </div>

        <section class="prompt-box">
          <div class="lesson-subhead"><h3>视频生成提示词</h3><button type="button" @click="copyText(selected.prompt, '已复制提示词')">复制提示词</button></div>
          <p>{{ selected.prompt }}</p>
          <span class="sr-only" role="status" aria-live="polite">{{ copyState }}</span>
        </section>
        <p class="copy-message" role="status" aria-live="polite">{{ copyState }}</p>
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
.finder { justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; margin-bottom: 18px; }
.finder-search { display: inline-flex; align-items: center; gap: 10px; flex: 1 1 270px; max-width: 385px; height: 42px; padding: 0 15px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 3px; color: var(--ink-soft); }
.finder-search:focus-within { border-color: var(--pine); }
.finder-icon { font-size: 23px; line-height: 1; }
.finder-search input { width: 100%; min-width: 0; padding: 0; background: transparent; border: 0; outline: none; color: var(--ink); font-size: 14px; }
.finder-search input::placeholder { color: var(--ink-faint); opacity: 1; }
.finder-result { display: flex; align-items: center; gap: 14px; color: var(--ink-soft); font-size: 13px; }
.video-clear { border: 0; padding: 6px 4px; background: transparent; color: var(--pine); cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
.video-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.clip { min-width: 0; display: flex; flex-direction: column; background: var(--sheet); border: 1px solid var(--rule); border-radius: 2px; overflow: hidden; transition: transform .18s, box-shadow .18s; }
.clip:hover { box-shadow: 0 12px 26px #1e2b2514; }
.clip-cover { position: relative; display: block; width: 100%; border: 0; background: #e6e0cf; padding: 0; text-align: left; cursor: pointer; aspect-ratio: 16 / 6.3; overflow: hidden; }
.clip-cover img { display: block; width: 100%; height: auto; object-fit: cover; transition: transform .3s; }
.clip-cover:hover img { transform: scale(1.035); }
.clip-cover.active { outline: 2px solid var(--cinnabar); outline-offset: -2px; }
.clip-index { position: absolute; top: 14px; left: 18px; padding: 4px 8px; background: #fbfaf6e8; color: var(--ink-soft); font: 600 11px/1.3 var(--font-sans); letter-spacing: .12em; }
.clip-target { position: absolute; bottom: -9px; right: 19px; font: 500 clamp(76px, 10vw, 108px) / 1.2 var(--font-kai); color: #fbfaf6e6; text-shadow: 0 5px 16px #00000036; }
.clip-duration { position: absolute; right: 11px; top: 11px; padding: 3px 7px; background: #fbfaf6f0; color: var(--ink); font-size: 12px; }
.clip-body { min-width: 0; display: flex; flex-direction: column; flex: 1; gap: 12px; padding: 17px 21px 18px; }
.clip-labels { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--cinnabar); font-size: 11px; font-weight: 600; letter-spacing: .02em; }
.clip-labels > span + span { border-left: 1px solid var(--rule); padding-left: 9px; }
.clip-labels .clip-state { color: var(--ink-soft); }
.clip-labels .clip-state.ready { color: var(--good); }
.clip h3 { font-size: 21px; line-height: 1.55; }
.clip-body > p { color: var(--ink-soft); font-size: 14px; line-height: 1.85; flex: 1; }
.clip-note { display: flex; gap: 15px; font-size: 12px; color: var(--ink-faint); }
.clip-open { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 3px; padding: 12px 0 0; border: 0; border-top: 1px solid var(--rule); background: transparent; color: var(--pine); font-size: 13px; font-weight: 700; text-align: left; cursor: pointer; }
.clip-open > span { font: 500 21px var(--font-sans); transition: transform .15s; }
.clip-open:hover > span { transform: translate(2px, -2px); }
.video-none { display: flex; flex-direction: column; align-items: center; gap: 15px; padding: 37px 16px; background: var(--sheet); border: 1px solid var(--rule); color: var(--ink-soft); }
.lesson-paper { margin-top: 28px; background: var(--sheet); border: 1px solid var(--rule); border-top: 3px solid var(--pine); border-radius: 2px; scroll-margin-top: 18px; overflow: hidden; animation: show-sheet .22s ease-out; }
@keyframes show-sheet { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
.lesson-paper-top { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 24px 26px; background: linear-gradient(110deg, #f0edde, #fbfaf6 64%); border-bottom: 1px dashed var(--rule); }
.lesson-seal { display: grid; place-items: center; width: 78px; height: 84px; flex-shrink: 0; border: 1px solid #bcae91; background: var(--sheet); outline: 1px dashed #c7bca9; outline-offset: 3px; font: 500 52px / 1 var(--font-kai); }
.lesson-paper-top > div:nth-child(2) { flex: 1; min-width: 220px; }
.lesson-no { display: block; color: var(--cinnabar); font-size: 11px; font-weight: 600; letter-spacing: .05em; margin-bottom: 6px; }
.lesson-paper-top h2 { font-size: clamp(22px, 3vw, 30px); letter-spacing: .04em; }
.lesson-paper-top p { margin-top: 7px; color: var(--ink-soft); font-size: 14px; }
.lesson-close { align-self: flex-start; background: transparent; border: 0; padding: 4px; cursor: pointer; color: var(--pine); font-size: 12px; }
.lesson-close:hover { text-decoration: underline; }
.lesson-media { margin: 26px 26px 0; }
.lesson-video, .lesson-placeholder { width: 100%; display: block; aspect-ratio: 16 / 9; max-height: 540px; border: 1px solid #cac4b1; background: #233c32; border-radius: 2px; object-fit: contain; }
.lesson-placeholder { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 24px; gap: 10px; color: #efe9d3; background: radial-gradient(ellipse at 50% 120%, #39574d, #1e392d); overflow: hidden; }
.lesson-placeholder::before { content: ''; position: absolute; inset: 14px; border: 1px solid #f4eed026; pointer-events: none; }
.lesson-placeholder::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(116deg, transparent 0 26px, #ffffff08 27px 28px, transparent 29px 69px); }
.lesson-placeholder > * { position: relative; z-index: 1; }
.lesson-placeholder > span { font-size: 11px; border: 1px solid #ebe4c566; padding: 3px 9px; letter-spacing: .1em; }
.lesson-placeholder strong { font: 400 clamp(70px, 11vw, 110px) / 1.1 var(--font-kai); color: #f4ebcb; text-shadow: 0 8px 24px #0003; }
.lesson-placeholder h3 { color: #fff6de; font-size: 21px; letter-spacing: .09em; }
.lesson-placeholder p { max-width: 420px; font-size: 12px; color: #d5e0d7; line-height: 1.75; }
.lesson-info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 22px 26px 0; }
.lesson-info { padding: 18px 19px; background: #f4f0e3; border: 1px solid var(--rule); }
.lesson-info h3, .lesson-section h3, .prompt-box h3 { font-size: 17px; margin-bottom: 10px; }
.lesson-info p { font-size: 14px; line-height: 1.85; color: var(--ink-soft); }
.lesson-info .lesson-note { margin-top: 9px; font-size: 12px; color: var(--ink-faint); }
.lesson-columns { display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr); gap: 28px; padding: 25px 26px; }
.lesson-subhead { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 12px; }
.lesson-subhead h3 { margin-bottom: 0; }
.lesson-subhead > button { border: 0; background: transparent; color: var(--pine); font-size: 12px; padding: 4px 0 4px 9px; border-left: 1px solid var(--rule); cursor: pointer; }
.lesson-subhead > button:hover { text-decoration: underline; }
.lesson-subhead > span { color: var(--ink-soft); font-size: 12px; }
.script-list { margin: 0; padding: 0; counter-reset: step; display: flex; flex-direction: column; gap: 10px; }
.script-list li { position: relative; list-style: none; padding: 9px 12px 9px 41px; border-bottom: 1px dashed var(--rule); color: var(--ink-soft); font-size: 14px; line-height: 1.9; }
.script-list li::before { counter-increment: step; content: counter(step, decimal-leading-zero); position: absolute; left: 0; top: 12px; color: var(--cinnabar); font: 600 11px var(--font-sans); }
.lesson-side { display: flex; flex-direction: column; gap: 20px; }
.practice { padding: 17px 17px 13px; background: #f3efe2; border-top: 2px solid var(--pine); }
.practice ul { padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
.practice li { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; line-height: 1.75; color: var(--ink-soft); }
.practice li > span { font: 600 10px / 2.4 var(--font-sans); color: var(--cinnabar); }
.lesson-tags { display: flex; flex-wrap: wrap; gap: 7px; }
.lesson-tags span { border: 1px solid #cbd2c2; padding: 3px 9px; color: var(--pine); background: #eaf0e5; font-size: 12px; border-radius: 2px; }
.prompt-box { padding: 23px 26px 25px; background: #eeeadc; border-top: 1px solid var(--rule); }
.prompt-box > p { max-width: 960px; margin-left: 15px; padding-left: 14px; border-left: 2px solid var(--cinnabar); color: var(--ink-soft); font-size: 14px; line-height: 1.95; }
.copy-message { padding: 0 24px 13px; text-align: right; font-size: 12px; min-height: 24px; color: var(--pine); background: #eeeadc; }
.copy-message:empty { display: none; }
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
.film-stage { margin-top: 22px; border: 1px solid var(--rule); border-top: 3px solid var(--pine); border-radius: 2px; background: var(--sheet); scroll-margin-top: 18px; overflow: hidden; animation: show-sheet .22s ease-out; }
.film-stage-head { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; padding: 20px 26px; border-bottom: 1px dashed var(--rule); background: linear-gradient(110deg, #f0edde, #fbfaf6 64%); }
.film-stage-seal { display: grid; place-items: center; flex-shrink: 0; width: 66px; height: 72px; border: 1px solid #bcae91; outline: 1px dashed #c7bca9; outline-offset: 3px; background: var(--sheet); font: 500 44px/1 var(--font-kai); }
.film-stage-title { flex: 1; min-width: 220px; }
.film-stage-title h2 { font-size: clamp(22px, 3vw, 30px); letter-spacing: .04em; }
.film-stage-title p { margin-top: 7px; color: var(--ink-soft); font-size: 14px; }
.film-media { margin: 22px 26px 0; border: 1px solid #cac4b1; border-radius: 2px; background: #0c1412; overflow: hidden; }
.film-video { display: block; width: 100%; max-height: 600px; aspect-ratio: 16 / 9; background: #0c1412; object-fit: contain; }
.film-source { padding: 12px 26px 16px; color: var(--ink-faint); font-size: 12px; line-height: 1.8; }
@media (hover: hover) {
  .clip:hover { transform: translateY(-3px); }
  .film-tile:hover { transform: translateY(-3px); box-shadow: 0 10px 22px #1e2b251f; }
  .film-tile:hover img { transform: scale(1.04); }
  .film-tile:hover .film-play { transform: scale(1.12); background: var(--cinnabar); }
}
@media (max-width: 950px) {
  .film-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .film-stage-head { padding: 18px 20px; }
  .film-media { margin-left: 20px; margin-right: 20px; }
  .film-source { padding-left: 20px; padding-right: 20px; }
  .video-grid { gap: 14px; }
  .clip-body { padding: 16px; }
  .clip h3 { font-size: 18px; }
  .lesson-columns { grid-template-columns: 1fr; gap: 18px; }
  .lesson-media, .lesson-info-grid, .lesson-columns, .prompt-box { margin-left: 20px; margin-right: 20px; }
  .lesson-columns, .prompt-box { padding-left: 0; padding-right: 0; }
  .copy-message { padding-left: 20px; padding-right: 20px; }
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
  .video-grid { grid-template-columns: 1fr; }
  .clip-cover { aspect-ratio: 16 / 7; }
  .lesson-paper { margin-top: 20px; }
  .lesson-paper-top { padding: 18px; gap: 15px; }
  .lesson-paper-top > div:nth-child(2) { min-width: 175px; }
  .lesson-info-grid { grid-template-columns: 1fr; gap: 12px; }
  .lesson-media { margin-top: 18px; }
  .lesson-placeholder { gap: 7px; padding: 12px; }
  .lesson-placeholder h3 { font-size: 17px; }
  .lesson-placeholder p { font-size: 11px; }
  .lesson-columns { padding-top: 19px; padding-bottom: 19px; }
}
@media (max-width: 520px) {
  .film-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) { .lesson-paper { animation: none; } }
</style>
