<template>
  <div class="quiz">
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
        <span>最高连击</span>
        <strong>{{ bestStreak }}</strong>
      </div>
      <div class="hud-item">
        <span>已答</span>
        <strong>{{ answered }}</strong>
      </div>
    </div>

    <div class="stage">
      <p class="prompt">下面这个汉字的拼音是？</p>
      <div class="char">{{ current.char }}</div>

      <div class="options">
        <button
          v-for="option in options"
          :key="option"
          class="option"
          :class="optionClass(option)"
          :disabled="picked !== null"
          @click="choose(option)"
        >
          {{ option }}
        </button>
      </div>

      <div class="footer">
        <p v-if="picked !== null" class="feedback" :class="{ ok: isCorrect }">
          {{ isCorrect ? '答对了！' : `正确答案：${current.pinyin}` }}
        </p>
        <button v-if="picked !== null" class="next" @click="nextQuestion">下一题 →</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { characters } from '../../data/characters'
import { sample, distractors, shuffle } from '../../utils/random'

const allPinyin = characters.map((item) => item.pinyin)

const current = ref(characters[0])
const options = ref([])
const picked = ref(null)
const score = ref(0)
const streak = ref(0)
const bestStreak = ref(0)
const answered = ref(0)

const emit = defineEmits(['mark-complete'])
defineProps({ gameId: { type: String, default: '' } })

const isCorrect = computed(() => picked.value === current.value.pinyin)

function nextQuestion() {
  current.value = sample(characters)
  options.value = shuffle([current.value.pinyin, ...distractors(allPinyin, current.value.pinyin, 3)]).slice(0, 4)
  picked.value = null
}

function choose(option) {
  if (picked.value !== null) {
    return
  }

  picked.value = option
  answered.value += 1

  if (option === current.value.pinyin) {
    score.value += 10
    streak.value += 1
    bestStreak.value = Math.max(bestStreak.value, streak.value)
  } else {
    streak.value = 0
  }
  if (answered.value === 10) emit('mark-complete', score.value, true)
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option === current.value.pinyin) {
    return 'correct'
  }
  if (option === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

nextQuestion()

</script>
