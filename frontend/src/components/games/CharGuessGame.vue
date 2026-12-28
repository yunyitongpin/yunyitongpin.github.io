<template>
  <div class="guess">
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

    <div class="clues">
      <p class="clue-title">根据线索，猜猜是哪个汉字：</p>
      <ul>
        <li><b>字义：</b>{{ current.meaning }}</li>
        <li><b>部件：</b>{{ current.components.join(' ＋ ') }}</li>
        <li><b>结构：</b>{{ current.structure }}（{{ current.strokes }} 画）</li>
        <li><b>字源：</b>{{ current.origin }}</li>
      </ul>
    </div>

    <div class="options">
      <button
        v-for="option in options"
        :key="option.id"
        class="option"
        :class="optionClass(option)"
        :disabled="picked !== null"
        @click="choose(option)"
      >
        {{ option.char }}
      </button>
    </div>

    <div class="footer">
      <p v-if="picked !== null" class="feedback" :class="{ ok: isCorrect }">
        {{ isCorrect ? '答对了！' : `正确答案是「${current.char}」` }}
      </p>
      <button v-if="picked !== null" class="next" @click="nextQuestion">下一题 →</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { sample, distractors, shuffle } from '../../utils/random'

const current = ref(characters[0])
const options = ref([])
const picked = ref(null)
const score = ref(0)
const streak = ref(0)
const answered = ref(0)

const isCorrect = computed(() => picked.value?.id === current.value.id)

function nextQuestion() {
  current.value = sample(characters)
  options.value = shuffle([current.value, ...distractors(characters, current.value, 3)])
  picked.value = null
}

function choose(option) {
  if (picked.value !== null) {
    return
  }

  picked.value = option
  answered.value += 1

  if (option.id === current.value.id) {
    score.value += 10
    streak.value += 1
  } else {
    streak.value = 0
  }
}

function optionClass(option) {
  if (picked.value === null) {
    return ''
  }
  if (option.id === current.value.id) {
    return 'correct'
  }
  if (option.id === picked.value.id) {
    return 'wrong'
  }
  return 'dimmed'
}

nextQuestion()

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])



watch(score, (v) => { if (props.gameId && v > 0) emit('mark-complete', v) })
</script>
