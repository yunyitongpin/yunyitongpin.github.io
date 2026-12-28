<template>
  <div class="companion-game">
    <div class="hud">
      <div class="score">得分：{{ score }}</div>
      <button @click="newRound">新的一局</button>
    </div>

    <div class="categories">
      <button
        v-for="(category, index) in radicalCategories"
        :key="category.radical"
        class="category-card"
        :class="{ completed: isCatComplete(index) }"
        @click="clickCategory(index)"
      >
        <strong>{{ category.radical }}</strong>
        <span>{{ category.name }}</span>
        <small>剩余 {{ getRemain(index) }}</small>
      </button>
    </div>

    <div class="characters-area">
      <p>点击汉字，再点击上方对应偏旁归类。</p>
      <div class="chars-grid">
        <button
          v-for="char in currentRoundChars"
          :key="char"
          class="char-card"
          :class="{ selected: selectedChar === char, hidden: charState[char]?.correct }"
          :disabled="charState[char]?.correct"
          @click="clickChar(char)"
        >
          {{ char }}
        </button>
      </div>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="winFlag" class="overlay">
      <div class="modal">
        <h3>归类完成</h3>
        <p>得分：{{ score }}</p>
        <button @click="newRound">再来一局</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { radicalCategories } from '../../data/addedGameData'
import { shuffle } from '../../utils/random'


const charToCat = new Map()
radicalCategories.forEach((category, index) => {
  category.chars.forEach((char) => charToCat.set(char, index))
})

const allChars = radicalCategories.flatMap((category) => category.chars)
const score = ref(0)
const selectedChar = ref(null)
const currentRoundChars = ref([])
const charState = ref({})
const feedback = ref('点击汉字，再点击对应偏旁归类。')
const feedbackKind = ref('')

const winFlag = computed(
  () =>
    currentRoundChars.value.length > 0 &&
    currentRoundChars.value.every((char) => charState.value[char]?.correct),
)

function newRound() {
  score.value = 0
  selectedChar.value = null
  currentRoundChars.value = shuffle(allChars)
  charState.value = Object.fromEntries(
    currentRoundChars.value.map((char) => [char, { correct: false, penalized: false }]),
  )
  feedback.value = '点击汉字，再点击对应偏旁归类。'
  feedbackKind.value = ''
}

function clickChar(char) {
  if (charState.value[char]?.correct) {
    return
  }
  selectedChar.value = selectedChar.value === char ? null : char
}

function clickCategory(categoryIndex) {
  if (!selectedChar.value) {
    feedback.value = '请先点击一个汉字。'
    feedbackKind.value = 'bad'
    return
  }

  const char = selectedChar.value
  const state = charState.value[char]
  if (charToCat.get(char) === categoryIndex) {
    state.correct = true
    if (!state.penalized) {
      score.value += 5
    }
    feedback.value = `“${char}”归类正确。`
    feedbackKind.value = 'ok'
  } else {
    if (!state.penalized) {
      state.penalized = true
      score.value = Math.max(0, score.value - 5)
    }
    feedback.value = `“${char}”不属于这个偏旁。`
    feedbackKind.value = 'bad'
  }
  selectedChar.value = null
}

function isCatComplete(index) {
  const category = radicalCategories[index]
  return category.chars.every((char) => charState.value[char]?.correct)
}

function getRemain(index) {
  const category = radicalCategories[index]
  return category.chars.filter((char) => !charState.value[char]?.correct).length
}

newRound()

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])



watch(winFlag, (v) => { if (props.gameId && v && score.value > 0) emit('mark-complete', score.value) })
</script>
