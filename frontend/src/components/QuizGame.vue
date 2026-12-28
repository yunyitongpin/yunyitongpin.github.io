<template>
  <div class="answer-game" :class="{ finished: roundDone }">
    <div class="hud">
      <div class="hud-item"><span>得分</span><strong>{{ score }}</strong></div>
      <div class="hud-item"><span>连击 / 最佳</span><strong>{{ streak }} / {{ bestStreak }}</strong></div>
      <div class="hud-item"><span>进度</span><strong>{{ answered }} / {{ limit }}</strong></div>
      <button type="button" class="reset" @click="restart">重新开始</button>
    </div>
    <div class="stage">
      <p class="prompt">{{ question }}</p>
      <div :class="[promptKind === 'char' ? 'char' : 'prompt-text', { long: String(prompt).length > 38 }]">{{ prompt }}</div>
      <div v-if="!roundDone" class="options" :class="{ text: optionKind === 'text' }">
        <button v-for="option in options" :key="String(option)" type="button" class="option" :class="optionClass(option)" :disabled="picked !== null" @click="choose(option)">{{ displayOption(option) }}</button>
      </div>
      <div v-if="roundDone || picked !== null" class="footer">
        <p v-if="roundDone" class="feedback ok" role="status">这一轮完成，共答对 {{ correctCount }} 题，得分 {{ score }}。</p>
        <p v-else class="feedback" :class="lastCorrect ? 'ok' : 'bad'" role="status">{{ lastCorrect ? '答对了！' : `正确答案：${displayOption(answer)}` }}</p>
        <button v-if="roundDone" type="button" class="next" @click="playAgain">再来一轮 →</button>
        <button v-else-if="picked !== null" type="button" class="next" @click="nextQuestion">下一题 →</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { shuffle } from '../utils/random'

const emit = defineEmits(['mark-complete'])
const props = defineProps({
  question: { type: String, required: true },
  pool: { type: Array, required: true },
  getPrompt: { type: Function, required: true },
  getAnswer: { type: [Function, String], required: true },
  buildOptions: { type: Function, default: null },
  formatOption: { type: Function, default: (value) => String(value) },
  promptKind: { type: String, default: 'char' },
  optionKind: { type: String, default: 'char' },
  gameId: { type: String, default: '' },
})
const limit = 10
const current = ref(null)
const options = ref([])
const answer = ref('')
const picked = ref(null)
const lastCorrect = ref(false)
const score = ref(0)
const streak = ref(0)
const bestStreak = ref(0)
const correctCount = ref(0)
const answered = ref(0)
const roundDone = computed(() => answered.value >= limit)
const prompt = computed(() => (current.value ? props.getPrompt(current.value) : ''))
const answerOf = (item) => typeof props.getAnswer === 'function' ? props.getAnswer(item) : item[props.getAnswer]
const fact = (item) => `${props.getPrompt(item)}${props.formatOption(answerOf(item))}`

// 先让候选项的唯一值去重，再排除事实与当前题目相同的其他词条。
function uniqueValues(values, currentItem) {
  return [...new Set(values.filter((value) => value !== '' && value !== null && value !== undefined && value !== props.getPrompt(currentItem)))]
}
function makeOptions(item) {
  const value = answerOf(item)
  const others = props.pool.filter((other) => other !== item && fact(other) !== fact(item))
  const alternatives = props.buildOptions ? props.buildOptions(item, value) : others.map(answerOf)
  return shuffle(uniqueValues([value, ...alternatives], item))
}
function questionReady(item) {
  const opts = makeOptions(item)
  current.value = item
  options.value = opts
  answer.value = answerOf(item)
  picked.value = null
}
function nextQuestion() {
  const candidates = props.pool
  const next = candidates[Math.floor(Math.random() * candidates.length)]
  questionReady(next || null)
}
function choose(option) {
  if (picked.value !== null || roundDone.value) return
  picked.value = option
  answered.value += 1
  lastCorrect.value = option === answer.value
  if (roundDone.value) { if (props.gameId) emit('mark-complete', score.value, true) }
  if (lastCorrect.value) {
    score.value += 10
    correctCount.value += 1
    streak.value += 1
    bestStreak.value = Math.max(bestStreak.value, streak.value)
  } else streak.value = 0
}
function optionClass(option) {
  if (picked.value === null) return ''
  if (option === answer.value) return 'correct'
  if (option === picked.value) return 'wrong'
  return 'dimmed'
}
const displayOption = (option) => props.formatOption(option)
function restart() {
  score.value = 0; streak.value = 0; bestStreak.value = 0
  correctCount.value = 0; answered.value = 0; picked.value = null
  nextQuestion()
}
watch(() => props.pool, restart)
onMounted(restart)
const playAgain = () => {
  if (props.gameId) emit('mark-complete', score.value, true)
  restart()
}

</script>
