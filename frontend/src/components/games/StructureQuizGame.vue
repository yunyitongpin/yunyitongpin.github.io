<template>
  <QuizGame
    question="下面这个汉字是什么结构？"
    :pool="characters"
    :get-prompt="(c) => c.char"
    prompt-kind="char"
    :get-answer="(c) => c.structure"
    :build-options="(item, answer) => characters.filter((other) => other.id !== item.id && other.structure !== answer).map((other) => other.structure)"
    option-kind="text"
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
