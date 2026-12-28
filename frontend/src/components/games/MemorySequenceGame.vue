<template>
  <div class="memory">
    <div class="hud">
      <div class="hud-item">
        <span>当前长度</span>
        <strong>{{ sequence.length }}</strong>
      </div>
      <div class="hud-item">
        <span>最佳</span>
        <strong>{{ best }}</strong>
      </div>
      <button class="reset" @click="start">{{ phase === 'idle' ? '开始游戏' : '重新开始' }}</button>
    </div>

    <p class="hint">{{ hint }}</p>

    <div class="board">
      <button
        v-for="(tile, index) in tiles"
        :key="tile.id"
        class="tile"
        :class="{ active: activeIndex === index, dead: phase === 'over' }"
        :disabled="phase !== 'input'"
        @click="clickTile(index)"
      >
        {{ tile.char }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { shuffle } from '../../utils/random'


const BOARD_SIZE = 6 // 固定 6 个方块的棋盘，题库变大也保持可玩
const tiles = shuffle(characters)
  .slice(0, BOARD_SIZE)
  .map((c) => ({ id: c.id, char: c.char }))

const sequence = ref([]) // 需要复现的方块下标序列
const playerPos = ref(0)
const activeIndex = ref(-1)
const phase = ref('idle') // idle | showing | input | over
const best = ref(0)

const hint = computed(() => {
  if (phase.value === 'idle') {
    return '点击“开始游戏”，记住汉字闪烁的顺序，再依次点出来。'
  }
  if (phase.value === 'showing') {
    return '请注意看……'
  }
  if (phase.value === 'input') {
    return `轮到你了：第 ${playerPos.value + 1} / ${sequence.value.length} 个`
  }
  return `记错啦！这次记住了 ${sequence.value.length - 1} 个。`
})

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function start() {
  sequence.value = []
  playerPos.value = 0
  phase.value = 'showing'
  addStep()
}

async function addStep() {
  sequence.value = [...sequence.value, Math.floor(Math.random() * tiles.length)]
  await playSequence()
}

async function playSequence() {
  phase.value = 'showing'
  activeIndex.value = -1
  await sleep(500)
  for (const idx of sequence.value) {
    activeIndex.value = idx
    await sleep(450)
    activeIndex.value = -1
    await sleep(220)
  }
  phase.value = 'input'
  playerPos.value = 0
}

function clickTile(index) {
  if (phase.value !== 'input') {
    return
  }
  if (index === sequence.value[playerPos.value]) {
    playerPos.value += 1
    if (playerPos.value === sequence.value.length) {
      best.value = Math.max(best.value, sequence.value.length)
      phase.value = 'showing'
      setTimeout(addStep, 600)
    }
  } else {
    phase.value = 'over'
  }
}


const emit = defineEmits(['mark-complete'])
const props = defineProps({ gameId: { type: String, default: '' } })
let reported = false


watch(phase, (value) => { if (props.gameId && value === 'over' && sequence.value.length > 1 && !reported.value) { reported.value = true; emit('mark-complete', (sequence.value.length - 1) * 10) } })
</script>
