<template>
  <div class="collocation-game">
    <div class="topbar">
      <label>
        <span>学习话题</span>
        <select v-model="currentTopic" @change="initGame">
          <option v-for="topic in topicOptions" :key="topic.key" :value="topic.key">
            {{ topic.title }}
          </option>
        </select>
      </label>
      <div class="score">当前得分：{{ score }}</div>
      <button @click="shuffleWords">重新洗牌</button>
      <button @click="initGame">重新开局</button>
    </div>

    <div class="match-board">
      <section>
        <h3>左侧词语</h3>
        <button
          v-for="(item, index) in leftWords"
          :key="item.id"
          class="word-item"
          :class="{ selected: selectedLeft === index, done: item.done }"
          :disabled="item.done"
          @click="selectLeft(index)"
        >
          {{ item.text }}
        </button>
      </section>

      <section>
        <h3>右侧搭配</h3>
        <button
          v-for="(item, index) in rightWords"
          :key="item.id"
          class="word-item"
          :class="{ selected: selectedRight === index, done: item.done }"
          :disabled="item.done"
          @click="selectRight(index)"
        >
          {{ item.text }}
        </button>
      </section>
    </div>

    <p class="feedback" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="winFlag" class="overlay">
      <div class="modal">
        <h3>本话题全部搭配完成</h3>
        <p>本次总得分：{{ score }} 分</p>
        <button @click="initGame">重新开始</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { collocationTopics } from '../../data/addedGameData'
import { shuffle } from '../../utils/random'


const topicOptions = Object.entries(collocationTopics).map(([key, value]) => ({
  key,
  title: value.title,
}))

const currentTopic = ref(topicOptions[0].key)
const score = ref(0)
const leftWords = ref([])
const rightWords = ref([])
const selectedLeft = ref(null)
const selectedRight = ref(null)
const feedback = ref('点击左侧词语，再点击右侧正确搭配。')
const feedbackKind = ref('')

const winFlag = computed(() => leftWords.value.length > 0 && leftWords.value.every((item) => item.done))

function buildWords() {
  const topic = collocationTopics[currentTopic.value]
  const pairs = topic.pairs.map(([left, right], id) => ({ id, left, right }))
  leftWords.value = pairs.map((item) => ({ id: item.id, text: item.left, done: false }))
  rightWords.value = shuffle(pairs).map((item) => ({ id: item.id, text: item.right, done: false }))
}

function initGame() {
  score.value = 0
  selectedLeft.value = null
  selectedRight.value = null
  feedback.value = '点击左侧词语，再点击右侧正确搭配。'
  feedbackKind.value = ''
  buildWords()
}

function shuffleWords() {
  const unfinished = shuffle(rightWords.value.filter((item) => !item.done))
  const done = rightWords.value.filter((item) => item.done)
  rightWords.value = [...unfinished, ...done]
  selectedRight.value = null
}

function selectLeft(index) {
  if (leftWords.value[index].done) {
    return
  }
  selectedLeft.value = selectedLeft.value === index ? null : index
  tryMatch()
}

function selectRight(index) {
  if (rightWords.value[index].done) {
    return
  }
  selectedRight.value = selectedRight.value === index ? null : index
  tryMatch()
}

function tryMatch() {
  if (selectedLeft.value === null || selectedRight.value === null) {
    return
  }

  const left = leftWords.value[selectedLeft.value]
  const right = rightWords.value[selectedRight.value]
  if (left.id === right.id) {
    left.done = true
    right.done = true
    score.value += 10
    feedback.value = `搭配正确：${left.text}${right.text}`
    feedbackKind.value = 'ok'
  } else {
    feedback.value = '搭配不对，再观察词义关系。'
    feedbackKind.value = 'bad'
  }
  selectedLeft.value = null
  selectedRight.value = null
}

initGame()

const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch(winFlag, (v) => { if (props.gameId && v) emit('mark-complete', score.value) })




// 由 QuizGame 在完成实际题目后回报得分。
</script>
