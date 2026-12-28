<template>
  <div class="typo-game">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ lives }}</strong>
      </div>
      <div class="hud-item">
        <span>本题限时</span>
        <strong>{{ timeLeft }} 秒</strong>
      </div>
      <button class="reset" @click="resetGame">重新开始</button>
    </div>

    <div class="timer">
      <span :style="{ width: timerPercent + '%' }"></span>
    </div>

    <div class="sentence-card">
      <span>{{ sentenceParts.before }}</span>
      <span class="wrong-char" role="mark" aria-label="待修改的字">
        {{ currentQuestion.wrongChar }}
      </span>
      <span>{{ sentenceParts.after }}</span>
    </div>

    <div class="options">
      <button
        v-for="option in optionList"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="!canAnswer"
        @click="selectOption(option)"
      >
        {{ option }}
      </button>
    </div>

    <div class="footer">
      <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
        {{ feedbackText }}
      </p>
      <p v-if="picked !== null || timeLeft === 0" class="answer-sentence">正确写法：{{ correctSentence }}</p>
      <button v-if="!reviewMode" class="next" :disabled="isFinished || canAnswer" @click="skipQuestion">下一题</button>
      <button v-else class="next" :disabled="canAnswer" @click="buildQuestion">{{ typoMistakes.length ? '下一道错题' : '查看结果' }}</button>
    </div>

    <div v-if="isFinished" class="overlay">
      <div class="modal">
        <h3>{{ score >= 100 ? '错别字侦探！' : '挑战结束' }}</h3>
        <p>本轮 {{ correctCount }} / {{ answered }} 题正确 · 最高连对 {{ bestStreak }} 题</p>
        <strong>{{ score }} 分</strong><p>个人最佳：{{ typoBest }} 分</p>
        <p v-if="reviewDone && !typoMistakes.length">错题已全部答对！</p>
        <div v-if="reviewMode || typoMistakes.length" class="review-actions">
          <button v-if="!reviewMode" class="next" @click="toggleReview">重练 {{ typoMistakes.length }} 道错题</button>
          <button v-else class="next" @click="resumeReview">继续错题本</button>
          <button @click="resetGame">新的一轮</button>
        </div>
        <p v-else>没有错题，全对！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { typoDistractors, typoQuestions } from '../../data/addedGameData'
import { distractors, shuffle } from '../../utils/random'

const QUESTION_SECONDS = 10

const score = ref(0)
const typoBest = ref(0)
const typoMistakes = ref([])
const typoScore = ref(0)
const reviewMode = ref(false)
const reviewDone = ref(false)
const answered = ref(0)
const correctCount = ref(0)
const streak = ref(0)
const bestStreak = ref(0)
const currentIndex = ref(0)
const lives = ref(3)
const timeLeft = ref(QUESTION_SECONDS)
const currentQuestion = ref(typoQuestions[0])
const optionList = ref([])
const picked = ref(null)
const canAnswer = ref(false)
const feedbackText = ref('找出句中的错别字，选出正确的字。')
const feedbackKind = ref('')
const remainingIndexes = ref([])
let timerId = null


const timerPercent = computed(() => Math.max(0, (timeLeft.value / QUESTION_SECONDS) * 100))
const correctSentence = computed(() => currentQuestion.value.text.replaceAll(currentQuestion.value.wrongChar, currentQuestion.value.correctChar))
const isFinished = computed(() => score.value >= 100 || lives.value <= 0)
const sentenceParts = computed(() => {
  const { text, wrongChar } = currentQuestion.value
  const index = text.lastIndexOf(wrongChar)
  if (index === -1) {
    return { before: text, after: '' }
  }
  return {
    before: text.slice(0, index),
    after: text.slice(index + wrongChar.length),
  }
})

function refillRemainingIndexes() {
  remainingIndexes.value = shuffle(typoQuestions.map((_, index) => index))
}

function clearTimers() {
  window.clearInterval(timerId)
  timerId = null
}

function startTimer() {
  window.clearInterval(timerId)
  timerId = window.setInterval(() => {
    timeLeft.value -= 1
    if (timeLeft.value <= 0) {
      handleTimeout()
    }
  }, 1000)
}

function buildQuestion() {
  if (!remainingIndexes.value.length) {
    refillRemainingIndexes()
  }
  const [index, ...rest] = remainingIndexes.value
  remainingIndexes.value = rest
  currentQuestion.value = typoQuestions[index]
  currentIndex.value = index
  reviewMode.value = false
  optionList.value = shuffle([
    currentQuestion.value.correctChar,
    ...distractors(typoDistractors, currentQuestion.value.correctChar, 3),
  ])
  picked.value = null
  canAnswer.value = true
  timeLeft.value = QUESTION_SECONDS
  feedbackKind.value = ''
  feedbackText.value = '找出句中的错别字，选字填回句子。'
  startTimer()
}

function toggleReview() {
  clearTimers()
  reviewMode.value = true
  reviewDone.value = false
  remainingIndexes.value = [...typoMistakes.value]
  buildQuestion()
}

function resumeReview() {
  remainingIndexes.value = [...typoMistakes.value]
  reviewMode.value = true
  buildQuestion()
}

function handleTimeout() {
  if (!canAnswer.value) {
    return
  }
  canAnswer.value = false
  lives.value -= 1
  answered.value += 1
  streak.value = 0
  if (!reviewMode.value && !typoMistakes.value.includes(currentIndex.value)) typoMistakes.value.push(currentIndex.value)
  feedbackKind.value = 'bad'
  feedbackText.value = `时间到，正确写法是「${correctSentence.value}」`
  clearTimers()
}

function selectOption(option) {
  if (!canAnswer.value) {
    return
  }
  picked.value = option
  canAnswer.value = false
  answered.value += 1
  window.clearInterval(timerId)
  if (option === currentQuestion.value.correctChar) {
    const quick = timeLeft.value
    correctCount.value += 1
    streak.value += 1
    bestStreak.value = Math.max(bestStreak.value, streak.value)
    score.value += 10 + (quick >= 6 ? 5 : 0)
    feedbackKind.value = 'ok'
    feedbackText.value = `答对了！正确写法是「${correctSentence.value}」${quick >= 6 ? '，手快额外 +5' : ''}`
    if (reviewMode.value) {
      typoScore.value += 10
      typoMistakes.value.shift()
      reviewDone.value = typoMistakes.value.length === 0
    }
    typoBest.value = Math.max(typoBest.value, score.value)
  } else {
    lives.value -= 1
    streak.value = 0
    if (!reviewMode.value && !typoMistakes.value.includes(currentIndex.value)) {
      typoMistakes.value.push(currentIndex.value)
    }
    feedbackKind.value = 'bad'
    feedbackText.value = `应为「${currentQuestion.value.correctChar}」：${correctSentence.value}`
  }
  clearTimers()
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentQuestion.value.correctChar) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function skipQuestion() {
  if (isFinished.value || canAnswer.value || !picked.value) {
    return
  }
  clearTimers()
  buildQuestion()
}

function resetGame() {
  clearTimers()
  score.value = 0
  lives.value = 3
  answered.value = 0
  correctCount.value = 0
  streak.value = 0
  bestStreak.value = 0
  typoScore.value = 0
  typoMistakes.value = []
  reviewMode.value = false
  reviewDone.value = false
  refillRemainingIndexes()
  buildQuestion()
}

onMounted(resetGame)
onBeforeUnmount(clearTimers)

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])

watch(typoMistakes, () => { if (props.gameId && !typoMistakes.value.length && reviewDone.value && typoScore.value > 0) emit('mark-complete', typoScore.value) })


</script>
