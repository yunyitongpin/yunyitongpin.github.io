<template>
  <div class="run-game">
    <div class="hud">
      <div class="hud-item">
        <span>当前分数</span>
        <strong>{{ score }} / 20</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ life }}</strong>
      </div>
      <button class="reset" @click="resetGame">重新开始</button>
    </div>

    <div class="track">
      <div class="lane"></div>
      <div class="finish-line"></div>
      <div class="runner" :class="{ jump: runnerState === 'jump', fall: runnerState === 'fall' }">
        字
      </div>
      <div class="question">
        <span>{{ questionParts.before }}</span>
        <strong>____</strong>
        <span>{{ questionParts.after }}</span>
      </div>
    </div>

    <div class="options">
      <button
        v-for="option in currentQuestion.options"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="!gameRunning || picked !== null || isFinished"
        @click="check(option)"
      >
        {{ option }}
      </button>
    </div>

    <div class="footer">
      <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
        {{ feedback }}
      </p>
      <button v-if="!gameRunning && !isFinished" class="start" @click="startGame">开始闯关练习</button>
      <button v-if="picked !== null && !isFinished" class="start" @click="nextQuestion">下一题</button>
    </div>

    <div v-if="isFinished" class="result">
      <h3>{{ score >= 20 ? '通关成功' : '闯关结束' }}</h3>
      <p>最终分数：{{ score }} / 20</p>
      <button @click="resetGame">再来一局</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { runQuestions } from '../../data/addedGameData'
import { sample } from '../../utils/random'

const score = ref(10)
const life = ref(3)
const currentQuestion = ref(runQuestions[0])
const picked = ref(null)
const feedback = ref('选择“如何 / 怎么 / 均可”，答对前进一步。')
const feedbackKind = ref('')
const gameRunning = ref(false)
const runnerState = ref('')

const isFinished = computed(() => score.value >= 20 || life.value <= 0)
const questionParts = computed(() => {
  const [before = '', after = ''] = currentQuestion.value.sentence.split('__')
  return { before, after }
})

function startGame() {
  gameRunning.value = true
  feedback.value = '看清语境后再选择。'
  feedbackKind.value = ''
}

function nextQuestion() {
  currentQuestion.value = sample(runQuestions)
  picked.value = null
  runnerState.value = ''
  feedback.value = '看清语境后再选择。'
  feedbackKind.value = ''
}

function check(option) {
  if (!gameRunning.value || picked.value !== null || isFinished.value) {
    return
  }
  picked.value = option
  if (option === currentQuestion.value.answer) {
    score.value = Math.min(20, score.value + 1)
    runnerState.value = 'jump'
    feedbackKind.value = 'ok'
    feedback.value = '判断正确，继续前进。'
  } else {
    life.value -= 1
    score.value = Math.max(0, score.value - 1)
    runnerState.value = 'fall'
    feedbackKind.value = 'bad'
    feedback.value = `判断错误，答案是“${currentQuestion.value.answer}”。`
  }
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentQuestion.value.answer) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function resetGame() {
  score.value = 10
  life.value = 3
  gameRunning.value = true
  nextQuestion()
  feedback.value = '选择“如何 / 怎么 / 均可”，答对前进一步。'
}






const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch([score, life, isFinished], () => { if (props.gameId && isFinished.value && score.value > 0) emit('mark-complete', score.value) })
</script>
