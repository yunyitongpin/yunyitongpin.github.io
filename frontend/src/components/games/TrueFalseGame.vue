<template>
  <div class="truefalse">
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
      <p class="prompt">下面这句话对不对？</p>
      <div class="statement">{{ question.text }}</div>

      <div class="choices">
        <button
          class="choice yes"
          :class="choiceClass(true)"
          :disabled="picked !== null"
          @click="choose(true)"
        >
          ✓ 对
        </button>
        <button
          class="choice no"
          :class="choiceClass(false)"
          :disabled="picked !== null"
          @click="choose(false)"
        >
          ✗ 错
        </button>
      </div>

      <div class="footer">
        <p v-if="picked !== null" class="feedback" :class="{ ok: correct }">
          {{ correct ? '答对了！' : question.explain }}
        </p>
        <button v-if="picked !== null" class="next" @click="nextQuestion">下一题 →</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { sample } from '../../utils/random'

const question = ref(null)
const picked = ref(null)
const correct = ref(false)
const score = ref(0)
const streak = ref(0)
const answered = ref(0)

// 各属性的命题模板：返回真实陈述与一个错误值，用于生成对/错判断题。
const templates = [
  {
    field: 'radical',
    text: (c, v) => `「${c.char}」的部首是「${v}」。`,
    explain: (c) => `「${c.char}」的部首其实是「${c.radical}」。`,
  },
  {
    field: 'strokes',
    text: (c, v) => `「${c.char}」一共有 ${v} 画。`,
    explain: (c) => `「${c.char}」其实有 ${c.strokes} 画。`,
  },
  {
    field: 'structure',
    text: (c, v) => `「${c.char}」是${v}。`,
    explain: (c) => `「${c.char}」其实是${c.structure}。`,
  },
  {
    field: 'pinyin',
    text: (c, v) => `「${c.char}」的拼音是「${v}」。`,
    explain: (c) => `「${c.char}」的拼音其实是「${c.pinyin}」。`,
  },
]

function makeQuestion() {
  const c = sample(characters)
  const template = sample(templates)
  const isTrue = Math.random() < 0.5
  let value = c[template.field]
  if (!isTrue) {
    // 从其它汉字里取一个不同的值作为错误陈述。
    const pool = characters
      .map((item) => item[template.field])
      .filter((v) => String(v) !== String(c[template.field]))
    value = sample(pool)
  }
  return {
    text: template.text(c, value),
    truth: isTrue,
    explain: template.explain(c),
  }
}

question.value = makeQuestion()

function choose(value) {
  if (picked.value !== null) {
    return
  }
  picked.value = value
  answered.value += 1
  correct.value = value === question.value.truth
  if (correct.value) {
    score.value += 10
    streak.value += 1
  } else {
    streak.value = 0
  }
}

function choiceClass(value) {
  if (picked.value === null) {
    return ''
  }
  if (value === question.value.truth) {
    return 'correct'
  }
  if (value === picked.value) {
    return 'wrong'
  }
  return 'dimmed'
}

function nextQuestion() {
  question.value = makeQuestion()
  picked.value = null
  correct.value = false
}

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])



watch(correct, (v) => { if (props.gameId && v) emit('mark-complete', score.value) })
</script>
