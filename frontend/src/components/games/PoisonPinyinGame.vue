<template>
  <div class="poison-game">
    <div class="hud">
      <div class="hud-item">
        <span>得分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>答对</span>
        <strong>{{ rightCount }} / {{ reviewed ? reviewTotal : total }}</strong>
      </div>
      <button v-if="!reviewing" class="reset" @click="initGame">重新开始</button>
    </div>

    <div class="poison-wrap">
      <span :style="{ width: poisonRate + '%' }"></span>
    </div>
    <p class="poison-text">毒药浓度：{{ poisonRate }}%</p>

    <div class="word-box" :class="feedbackKind">
      <div class="target-word">{{ currentWord.word }}</div>
      <p>{{ faceTip }}</p>
    </div>

    <div class="options">
      <button
        v-for="option in optionList"
        :key="option"
        class="option"
        :class="optionClass(option)"
        :disabled="picked !== null || showModal"
        @click="selectAnswer(option)"
      >
        {{ option }}
      </button>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="showModal" class="overlay">
      <div class="modal">
        <h3 :class="{ win: isWin }">{{ modalTitle }}</h3>
        <p>最终得分：{{ score }}</p>
        <p>答对：{{ rightCount }} / {{ total }}</p>
        <p>毒药浓度：{{ poisonRate }}%</p>
        <p>最长连对：{{ bestStreak }} 题</p>
        <p v-if="mistakes.length && !reviewing" class="review-count">还有 {{ mistakes.length }} 个错词，再练一遍？</p>
        <p v-else-if="reviewed">重练 {{ reviewTotal }} 个错词，答对 {{ reviewCorrect }} 个。</p>
        <div class="review-actions">
          <button v-if="mistakes.length && !reviewing" class="next" @click="reviewMistakes">重练错词</button>
          <button @click="initGame">{{ reviewing ? '退出并重新开始' : '再来一局' }}</button>
          <button v-if="fromReview" class="next" @click="closeReview">返回成绩单</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { allVocabulary } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
const total = 12
const allPinyin = [...new Set(allVocabulary.map((item) => item.pinyin))]

const score = ref(0)
const rightCount = ref(0)
const answered = ref(0)
const poisonRate = ref(50)
const currentWord = ref(allVocabulary[0])
const optionList = ref([])
const picked = ref(null)
const feedback = ref('选出词语的正确拼音，答对会降低毒药浓度。')
const feedbackKind = ref('')
const showModal = ref(false)
const isWin = ref(false)
const usedWords = ref([])
const streak = ref(0)
const bestStreak = ref(0)
const mistakes = ref([])
const reviewing = ref(false)
const fromReview = ref(false)
const reviewed = ref(false)
const reviewTotal = ref(0)
const reviewCorrect = ref(0)
const reviewIndex = ref(0)
let nextTimer = null

const faceTip = computed(() => {
  if (poisonRate.value >= 80) {
    return '浓度危险，下一题要谨慎。'
  }
  if (poisonRate.value <= 25) {
    return '状态稳定，继续保持。'
  }
  return '读准声母和韵母再选择。'
})
const modalTitle = computed(() => (isWin.value ? '解毒成功' : '挑战失败'))

function nextWord() {
  picked.value = null
  feedbackKind.value = ''
  feedback.value = reviewing.value ? '再听一次，这次慢慢选。' : '选出词语的正确拼音，答对会降低毒药浓度，连对三题回血 12%。'
  if (reviewing.value) {
    if (reviewIndex.value >= mistakes.value.length) { closeReview(); return }
    currentWord.value = mistakes.value[reviewIndex.value]
  } else {
  if (usedWords.value.length >= allVocabulary.length) {
    usedWords.value = []
  }
  let item = sample(allVocabulary)
  while (usedWords.value.includes(item.word) && usedWords.value.length < allVocabulary.length) {
    item = sample(allVocabulary)
  }
  usedWords.value = [...usedWords.value, item.word]
  if (!reviewing.value) currentWord.value = item
  }
  optionList.value = shuffle([currentWord.value.pinyin, ...distractors(allPinyin, currentWord.value.pinyin, 3)])
}

function finish(win) {
  isWin.value = win
  showModal.value = true
}

function selectAnswer(option) {
  if (picked.value !== null || showModal.value) {
    return
  }

  picked.value = option
  answered.value += 1
  if (option === currentWord.value.pinyin) {
    score.value += 10
    rightCount.value += 1
    streak.value += 1
    bestStreak.value = Math.max(bestStreak.value, streak.value)
    poisonRate.value = Math.max(0, poisonRate.value - (streak.value % 3 === 0 ? 12 : 8))
    feedbackKind.value = 'ok'
    feedback.value = streak.value % 3 === 0 ? `连对三题！${currentWord.value.word}，回血 12%。` : `答对了：${currentWord.value.word} · ${currentWord.value.pinyin}，浓度下降。${streak.value === 2 ? '再连对一题有额外奖励！' : ''}`
  } else {
    streak.value = 0
    if (!mistakes.value.some((item) => item.word === currentWord.value.word)) {
      mistakes.value.push(currentWord.value)
    }
    poisonRate.value = Math.min(100, poisonRate.value + 12)
    feedbackKind.value = 'bad'
    feedback.value = `答错了，正确拼音是 ${currentWord.value.pinyin}。`
  }

  if (reviewing.value) {
    if (option === currentWord.value.pinyin) poissonReviewDone()
    else nextTimer = window.setTimeout(() => { nextWord(); picked.value = null; showModal.value = false }, 1100)
    return
  }
  if (poisonRate.value >= 100) {
    finish(false)
    return
  }
  if (answered.value >= total) {
    finish(poisonRate.value < 100)
    return
  }

  window.clearTimeout(nextTimer)
  nextTimer = window.setTimeout(nextWord, 1100)
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === currentWord.value.pinyin) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function poissonReviewDone() {
  mistakes.value = mistakes.value.filter((item) => item.word !== currentWord.value.word)
  reviewCorrect.value += 1
  reviewIndex.value += 1
  if (reviewIndex.value >= mistakes.value.length) {
    reviewTotal.value = reviewIndex.value
    nextTimer = window.setTimeout(closeReview, 1100)
    return
  }
  nextTimer = window.setTimeout(() => nextWord(), 1100)
}

function reviewMistakes() {
  if (!mistakes.value.length) return
  reviewing.value = true
  fromReview.value = true
  reviewTotal.value = mistakes.value.length
  reviewCorrect.value = 0
  reviewIndex.value = 0
  showModal.value = false
  feedback.value = '再听一次，这次慢慢选。'
  nextWord()
}

function closeReview() {
  reviewed.value = reviewed.value || fromReview.value
  reviewing.value = false
  fromReview.value = false
  showModal.value = true
}

function initGame() {
  window.clearTimeout(nextTimer)
  reviewing.value = false
  fromReview.value = false
  reviewed.value = false
  reviewTotal.value = 0
  reviewCorrect.value = 0
  reviewIndex.value = 0
  mistakes.value = []
  streak.value = 0
  bestStreak.value = 0
  score.value = 0
  rightCount.value = 0
  answered.value = 0
  poisonRate.value = 50
  showModal.value = false
  isWin.value = false
  usedWords.value = []
  feedback.value = '选出词语的正确拼音，答对会降低毒药浓度。'
  nextWord()
}

initGame()
onBeforeUnmount(() => window.clearTimeout(nextTimer))

watch(showModal, (v) => { if (props.gameId && v && score.value > 0) emit('mark-complete', score.value) })
</script>
