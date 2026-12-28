<template>
  <div class="match">
    <div class="hud">
      <div class="hud-item">
        <span>步数</span>
        <strong>{{ moves }}</strong>
      </div>
      <div class="hud-item">
        <span>已配对</span>
        <strong>{{ matched.length }} / {{ pool.length }}</strong>
      </div>
      <button class="reset" @click="start">重新开始</button>
    </div>

    <div v-if="won" class="win-banner">
      🎉 全部配对成功！共用 <strong>{{ moves }}</strong> 步。
    </div>

    <div class="board">
      <button
        v-for="card in deck"
        :key="card.key"
        class="card"
        :class="{
          open: isOpen(card),
          matched: matched.includes(card.pairId),
        }"
        :disabled="isOpen(card) || matched.includes(card.pairId)"
        @click="flip(card)"
      >
        <span class="card-face">{{ isOpen(card) ? card.label : '?' }}</span>
        <small v-if="isOpen(card)" class="card-kind">{{
          card.kind === 'char' ? '汉字' : '拼音'
        }}</small>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { characters } from '../../data/characters'
import { shuffle } from '../../utils/random'


const MATCH_SIZE = 8 // 每局随机抽取的汉字数量，避免题库变大后牌面过多

const pool = ref([]) // 本局参与配对的汉字子集
const deck = ref([])
const flipped = ref([]) // 当前翻开但未配对的卡片
const matched = ref([]) // 已配对的 pairId 列表
const moves = ref(0)
const locked = ref(false)

const won = computed(() => pool.value.length > 0 && matched.value.length === pool.value.length)

function buildDeck() {
  const cards = pool.value.flatMap((item) => [
    { key: `c-${item.id}`, pairId: item.id, kind: 'char', label: item.char },
    { key: `p-${item.id}`, pairId: item.id, kind: 'pinyin', label: item.pinyin },
  ])
  return shuffle(cards)
}

function start() {
  pool.value = shuffle(characters).slice(0, MATCH_SIZE)
  deck.value = buildDeck()
  flipped.value = []
  matched.value = []
  moves.value = 0
  locked.value = false
}

function isOpen(card) {
  return flipped.value.some((c) => c.key === card.key)
}

function flip(card) {
  if (locked.value || isOpen(card) || matched.value.includes(card.pairId)) {
    return
  }

  flipped.value = [...flipped.value, card]

  if (flipped.value.length < 2) {
    return
  }

  moves.value += 1
  const [first, second] = flipped.value

  if (first.pairId === second.pairId && first.kind !== second.kind) {
    matched.value = [...matched.value, first.pairId]
    flipped.value = []
    return
  }

  locked.value = true
  setTimeout(() => {
    flipped.value = []
    locked.value = false
  }, 800)
}

start()

const emit = defineEmits(['mark-complete'])
const props = defineProps({ gameId: { type: String, default: '' } })
const markComplete = (value) => emit('mark-complete', value)




watch(won, (v) => { if (props.gameId && v) markComplete(matched.value.length * 10) })
</script>
