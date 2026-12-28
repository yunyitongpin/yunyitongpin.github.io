<template>
  <div class="input-game">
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

    <div class="stage">
      <p class="prompt">请输入这个汉字的拼音（可不带声调）：</p>
      <div class="char">{{ current.char }}</div>

      <form class="entry" @submit.prevent="submit">
        <input
          ref="box"
          v-model="guess"
          class="field"
          :disabled="submitted"
          placeholder="例如 ri / rì"
          autocomplete="off"
        />
        <button v-if="!submitted" class="action" type="submit">提交</button>
        <button v-else class="action" type="button" @click="nextQuestion">下一题 →</button>
      </form>

      <p v-if="submitted" class="feedback" :class="{ ok: correct }">
        {{ correct ? '答对了！' : `正确答案：${current.pinyin}` }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { sample } from '../../utils/random'

const current = ref(sample(characters))
const guess = ref('')
const submitted = ref(false)
const correct = ref(false)
const score = ref(0)
const streak = ref(0)
const answered = ref(0)
const box = ref(null)

// 去掉声调、空格后比较，初学者输入无声调拼音也算正确。
function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function submit() {
  if (submitted.value || guess.value.trim() === '') {
    return
  }
  submitted.value = true
  answered.value += 1
  correct.value = normalize(guess.value) === normalize(current.value.pinyin)
  if (correct.value) {
    score.value += 10
    streak.value += 1
  } else {
    streak.value = 0
  }
}

async function nextQuestion() {
  current.value = sample(characters)
  guess.value = ''
  submitted.value = false
  correct.value = false
  await nextTick()
  box.value?.focus()
}






const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch(correct, (v) => { if (props.gameId && v) emit('mark-complete', score.value) })
</script>
