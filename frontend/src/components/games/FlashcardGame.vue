<template>
  <div class="flashcard">
    <div class="hud">
      <div class="hud-item">
        <span>进度</span>
        <strong>{{ Math.min(index + 1, deck.length) }} / {{ deck.length }}</strong>
      </div>
      <div class="hud-item">
        <span>认识</span>
        <strong>{{ known }}</strong>
      </div>
      <div class="hud-item">
        <span>还不熟</span>
        <strong>{{ unsure }}</strong>
      </div>
      <button class="reset" @click="start">重新洗牌</button>
    </div>

    <div v-if="!finished" class="card-area">
      <button class="card" :class="{ flipped }" @click="flipped = !flipped">
        <div v-if="!flipped" class="face front">
          <span class="big">{{ card.char }}</span>
          <small>点击卡片查看释义</small>
        </div>
        <div v-else class="face back">
          <p class="pinyin">{{ card.pinyin }} · HSK{{ card.hskLevel }}</p>
          <p class="meaning">{{ card.meaning }}</p>
          <p class="words">组词：{{ card.words.join('、') }}</p>
        </div>
      </button>

      <div class="actions">
        <button class="mark unsure" @click="mark(false)">还不熟</button>
        <button class="mark known" @click="mark(true)">认识 ✓</button>
      </div>
    </div>

    <div v-else class="summary">
      <p class="win-banner">
        📚 这一轮复习完成！认识 <strong>{{ known }}</strong> 个，还不熟 <strong>{{ unsure }}</strong> 个。
      </p>
      <button class="next" @click="start">再来一轮 →</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { shuffle } from '../../utils/random'


const deck = ref(shuffle(characters))
const index = ref(0)
const flipped = ref(false)
const known = ref(0)
const unsure = ref(0)

const card = computed(() => deck.value[index.value])
const finished = computed(() => index.value >= deck.value.length)

function start() {
  deck.value = shuffle(characters)
  index.value = 0
  flipped.value = false
  known.value = 0
  unsure.value = 0
}

function mark(isKnown) {
  if (finished.value) {
    return
  }
  if (isKnown) {
    known.value += 1
  } else {
    unsure.value += 1
  }
  index.value += 1
  flipped.value = false
}


const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch([index, unsure], () => { if (props.gameId && index.value >= deck.value.length && known.value > unsure.value) emit('mark-complete', known.value * 10) })
</script>
