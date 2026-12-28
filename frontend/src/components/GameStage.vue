<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import GameFrame from './GameFrame.vue'
import { getGameLoader } from './games/registry'

const props = defineProps({
  game: { type: Object, required: true },
  progress: { type: Object, required: true },
})
const emit = defineEmits(['back', 'play', 'complete'])
const currentModule = shallowRef(null)
const loadError = ref('')
let loadId = 0
let primary = {}
try { primary = JSON.parse(sessionStorage.getItem('yunyi-game-progress') || '{}') } catch { /* fall back to in-memory progress */ }
const history = ref(primary)
const formatScore = (value) => Number(value) || 0

const meta = computed(() => ({ ...props.game, eyebrow: props.game.eyebrow || props.game.label || '汉字小游戏' }))
const best = computed(() => Math.max(formatScore(history.value[props.game.id]?.bestScore), props.progress.bestScore || 0))
const rounds = computed(() => Math.max(formatScore(history.value[props.game.id]?.rounds), props.progress.rounds || 0))

function record(amount = 0) {
  const score = formatScore(amount)
    const last = history.value[props.game.id] || { bestScore: 0, rounds: 0 }
  history.value[props.game.id] = { bestScore: Math.max(last.bestScore, score), rounds: last.rounds + (score > last.bestScore || (Number(amount) === 0 ? !props.progress.rounds : false) ? 1 : 0) }
  try { sessionStorage.setItem('yunyi-game-progress', JSON.stringify(history.value)) } catch { /* storage may be unavailable */ }
  emit('complete', score)
}

watch(() => props.game.id, (id) => {
  const run = ++loadId
  currentModule.value = null
  loadError.value = ''
  if (id) emit('play')
  const loader = getGameLoader(props.game.component)
  if (!loader) { loadError.value = '暂时没有找到这一局的页面，换一局试试。'; return }
  loader().then((module) => {
    if (run === loadId) currentModule.value = module.default
  }).catch(() => { if (run === loadId) loadError.value = '这一局暂时没有打开，换一局试试。' })
}, { immediate: true })
onBeforeUnmount(() => { loadId += 1 })
</script>

<template>
  <GameFrame :game="meta" :best-score="best" :rounds="rounds" @back="emit('back')">
    <component v-if="currentModule" :is="currentModule" :game-id="game.id" :progress="progress" @mark-complete="record" @back="emit('back')" />
    <div v-else-if="loadError" class="stage-state error" role="alert">
      <p>{{ loadError }}</p>
      <button class="btn btn-primary" type="button" @click="emit('back')">返回全部游戏</button>
    </div>
    <div v-else class="stage-state" role="status">正在摆开棋盘…</div>
  </GameFrame>
</template>

<style scoped>
.stage-state { padding: 80px 20px; text-align: center; color: var(--ink-soft); }
.stage-state.error { display: flex; flex-direction: column; align-items: center; gap: 20px; }
</style>
