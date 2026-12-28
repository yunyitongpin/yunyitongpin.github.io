<template>
  <div class="odd">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>连击</span>
        <strong>{{ streak }}</strong>
      </div>
      <div class="hud-item">
        <span>已答</span>
        <strong>{{ answered }}</strong>
      </div>
    </div>

    <p class="prompt">下面哪个字的{{ round.label }}与众不同？</p>

    <div class="options">
      <button
        v-for="item in round.items"
        :key="item.id"
        class="option"
        :class="optionClass(item)"
        :disabled="picked !== null"
        @click="choose(item)"
      >
        {{ item.char }}
      </button>
    </div>

    <div class="footer">
      <p v-if="picked !== null" class="feedback" :class="{ ok: isCorrect }">
        {{ feedback }}
      </p>
      <button v-if="picked !== null" class="next" @click="nextRound">下一题 →</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { sample, shuffle } from '../../utils/random'

// 按某一属性把汉字分组，找出存在“多数派（≥3）”的属性取值，
// 题目从多数派取 3 个，再混入 1 个不同取值的字作为“与众不同”的答案。
const attributes = [
  { field: 'structure', label: '结构', format: (v) => v },
  { field: 'hskLevel', label: 'HSK 等级', format: (v) => `HSK ${v}` },
]

function buildCandidates() {
  const candidates = []
  for (const attr of attributes) {
    const groups = new Map()
    for (const c of characters) {
      const key = c[attr.field]
      groups.set(key, [...(groups.get(key) || []), c])
    }
    for (const [value, members] of groups) {
      const outsiders = characters.filter((c) => c[attr.field] !== value)
      if (members.length >= 3 && outsiders.length > 0) {
        candidates.push({ attr, value, members, outsiders })
      }
    }
  }
  return candidates
}

const candidates = buildCandidates()

const round = ref(makeRound())
const picked = ref(null)
const score = ref(0)
const streak = ref(0)
const answered = ref(0)

const isCorrect = computed(() => picked.value && picked.value.id === round.value.odd.id)
const feedback = computed(() => {
  if (picked.value === null) {
    return ''
  }
  const { attr, value, odd } = round.value
  if (isCorrect.value) {
    return '答对了！'
  }
  return `「${odd.char}」的${attr.label}是「${attr.format(odd[attr.field])}」，其余都是「${attr.format(value)}」。`
})

function makeRound() {
  const pick = sample(candidates)
  const same = shuffle(pick.members).slice(0, 3)
  const odd = sample(pick.outsiders)
  return {
    label: pick.attr.label,
    attr: pick.attr,
    value: pick.value,
    odd,
    items: shuffle([...same, odd]),
  }
}

function choose(item) {
  if (picked.value !== null) {
    return
  }
  picked.value = item
  answered.value += 1
  if (item.id === round.value.odd.id) {
    score.value += 10
    streak.value += 1
  } else {
    streak.value = 0
  }
}

function optionClass(item) {
  if (picked.value === null) {
    return ''
  }
  if (item.id === round.value.odd.id) {
    return 'correct'
  }
  if (item.id === picked.value.id) {
    return 'wrong'
  }
  return 'dimmed'
}

function nextRound() {
  round.value = makeRound()
  picked.value = null
}

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])



watch(score, (value) => { if (props.gameId && value > 0) emit('mark-complete', value) })
</script>
