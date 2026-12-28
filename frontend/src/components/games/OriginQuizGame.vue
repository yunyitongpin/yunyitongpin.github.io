<template>
  <QuizGame
    question="根据下面的字源描述，猜猜是哪个汉字？"
    :pool="characters"
    :get-prompt="(c) => c.origin"
    prompt-kind="text"
    :get-answer="(c) => c.char"
    option-kind="char"
    @mark-complete="onComplete"
  />
</template>

<script setup>import QuizGame from '../QuizGame.vue'

const emit = defineEmits(['mark-complete'])
defineProps({ gameId: { type: String, default: '' } })
const onComplete = (score) => emit('mark-complete', score)
import { characters } from '../../data/characters'
</script>
