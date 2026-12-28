<template>
  <QuizGame
    question="下面这些部件能组成哪个汉字？"
    :pool="characters"
    :get-prompt="(c) => c.components.join('  ＋  ')"
    prompt-kind="text"
    :get-answer="(c) => c.char"
    option-kind="char"
    @mark-complete="onComplete"
  />
</template>

<script setup>
import QuizGame from '../QuizGame.vue'

const emit = defineEmits(['mark-complete'])
defineProps({ gameId: { type: String, default: '' } })
const onComplete = (score) => emit('mark-complete', score)
import { characters } from '../../data/characters'
</script>
