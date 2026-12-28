<template>
  <div class="scramble">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>已完成</span>
        <strong>{{ solved }}</strong>
      </div>
      <button class="reset" @click="newRound">{{ active ? '换一个词' : '再练一次' }}</button>
    </div>

    <p class="prompt">点击汉字，把它们排成正确的词语：</p>

    <div class="slots">
      <button
        v-for="(char, index) in building"
        :key="index"
        class="slot filled"
        :class="status"
        title="收回这个字"
        @click="undo"
      >
        {{ char }}
      </button>
      <span v-for="n in missing" :key="`empty-${n}`" class="slot"></span>
    </div>

    <div class="pool">
      <button
        v-for="tile in tiles"
        :key="tile.id"
        class="tile"
        :class="{ used: tile.used }"
        :disabled="tile.used || status === 'done' || active"
        @click="pick(tile)"
      >
        {{ tile.char }}
      </button>
    </div>

    <div class="footer">
      <p v-if="status === 'done'" class="feedback ok">拼对啦：{{ target }} <span v-if="streak >= 2">· 连对 {{ streak }} 题，额外 +{{ bonus }} 分</span></p>
      <p v-else-if="retry" class="feedback bad">{{ active ? '差一点，再排一次这个词。' : (building.join('') === target ? `这次对了！再用一次正确的汉字：${target}` : `不是这个顺序。把「${lastWord}」换成正确词语「${target}」。`) }}</p>
      <button v-if="!active" class="next" @click="newRound">下一题 →</button>
      <button v-if="active" class="next" @click="startRetry">{{ retry ? '继续' : '重排正确的词' }}</button>
      <button v-if="building.length && status !== 'done' && !active" class="clear" @click="undo">撤回最后一个字</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { sample, shuffle } from '../../utils/random'

// 取所有多字词语作为题库。
const words = [...new Set(characters.flatMap((c) => c.words))].filter((w) => [...w].length > 1)

const target = ref('')
const tiles = ref([])
const building = ref([])
const status = ref('playing') // playing | done | wrong
const score = ref(0)
const solved = ref(0)
const active = ref(false)
const retry = ref(false)
const answer = ref('')
const missing = computed(() => {
  const word = active.value ? answer.value : target.value
  return Math.max(0, [...word].length - building.value.length)
})
const streak = ref(0)
const bonus = ref(0)
const missed = ref([])
let lastWord = ''

function newRound() {
  active.value = retry.value
  if (active.value) {
    status.value = 'playing'
    building.value = []
    retry.value = false
    startRetry()
    return
  }
  const corrected = answer.value
  let word = sample(words)
  while (word === (corrected || target.value)) word = sample(words)
  target.value = word
  lastWord = word
  const chars = [...target.value]
  let order = shuffle(chars)
  // 尽量保证打乱后与原词不同。
  if (chars.length > 1) {
    let guard = 0
    while (order.join('') === target.value && guard < 10) {
      order = shuffle(chars)
      guard += 1
    }
  }
  tiles.value = order.map((char, i) => ({ id: i, char, used: false }))
  building.value = []
  status.value = 'playing'
  retry.value = false
}

function startRetry() {
  tiles.value = [...answer.value].map((char, i) => ({ id: i, char, used: false }))
  building.value = []
  status.value = 'playing'
  retry.value = true
  active.value = false
}

function pick(tile) {
  if (tile.used || status.value === 'done' || active.value) {
    return
  }
  tile.used = true
  building.value = [...building.value, tile.char]
  if (building.value.length === [...target.value].length) {
    if (building.value.join('') === target.value) {
      status.value = 'done'
      if (!active.value && !retry.value) {
        streak.value += 1
        bonus.value = streak.value >= 2 ? (streak.value - 1) * 5 : 0
        score.value += 10 + bonus.value
        solved.value += 1
      }
      missed.value = []
      answer.value = active.value ? answer.value : target.value
      retry.value = true
    } else {
      missed.value.push(target.value)
      retry.value = true
    }
  }
}

function undo() {
  if (status.value === 'done' || !building.value.length) return
  const last = building.value.pop()
  const tile = tiles.value.find((item) => item.char === last && item.used)
  if (tile) tile.used = false
  status.value = 'playing'
  retry.value = true
}

newRound()

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch(score, (v) => { if (props.gameId && status.value === 'done') emit('mark-complete', v) })
</script>

<style scoped>
.scramble .slots button.slot { border-top: 0; border-left: 0; border-right: 0; padding: 0; cursor: pointer; font: 500 30px / 1 var(--font-kai); }
.scramble .slots button:disabled { cursor: default; }
</style>
