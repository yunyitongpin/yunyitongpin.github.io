<template>
  <QuizGame
    question="下面这个拼音对应哪个汉字？"
    :pool="characters"
    :get-prompt="(c) => c.pinyin"
    prompt-kind="text"
    :format-option="(value) => value"
    :build-options="(item, answer) => characters.filter((other) => other.id !== item.id && other.char !== answer).map((other) => other.char)"
    :get-answer="(c) => c.char"
    option-kind="char"
  />
</template>

<script setup>
import QuizGame from './QuizGame.vue'
import { characters } from '../../data/characters'



</script>
