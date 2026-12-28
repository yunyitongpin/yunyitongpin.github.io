<template>
  <QuizGame
    question="下面这个汉字的部首是？"
    :pool="characters"
    :get-prompt="(c) => c.char"
    prompt-kind="char"
    :get-answer="(c) => c.radical"
    :build-options="(item, answer) => characters.filter((other) => other.id !== item.id && other.radical !== answer).map((other) => other.radical)"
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
