<template>
  <div class="snake-game">
    <div class="hud">
      <div class="hud-item">
        <span>当前积分</span>
        <strong>{{ score }}</strong>
      </div>
      <div class="hud-item">
        <span>生命</span>
        <strong>{{ life }}</strong>
      </div>
    <div class="hud-item target">
      <span>目标组词</span>
      <strong>{{ targetWord[0] }} + ? = {{ targetWord }}</strong>
    </div>
    </div>

    <div class="speed-box">
      <span>速度</span>
      <button :class="{ active: currentSpeed === 550 }" @click="setSpeed(550)">超慢速</button>
      <button :class="{ active: currentSpeed === 400 }" @click="setSpeed(400)">慢速</button>
      <button :class="{ active: currentSpeed === 280 }" @click="setSpeed(280)">中速</button>
    </div>

    <canvas ref="canvasRef" class="snake-canvas" width="600" height="600"></canvas>

    <div class="buttons">
      <button @click="startGame">开始游戏</button>
      <button @click="resetAll">重新开局</button>
    </div>

    <div class="dpad">
      <button @click="setDirection('up')">↑</button>
      <button @click="setDirection('left')">←</button>
      <button @click="setDirection('down')">↓</button>
      <button @click="setDirection('right')">→</button>
    </div>

    <p class="tip" role="status" :class="{ ok: feedbackKind === 'ok', bad: feedbackKind === 'bad' }">
      {{ feedback }}
    </p>

    <div v-if="isFinished" class="overlay">
      <div class="modal">
        <h3>{{ score >= 100 ? '组词通关！' : '游戏结束' }}</h3>
        <p>最终积分：{{ score }} · 最长吃对 {{ bestStreak }} 次</p>
        <p v-if="missedWords.length"><template v-for="word in missedWords" :key="word">{{ word }} </template><br>记住：吃到上面词语里的字才算对哦。</p>
        <button @click="resetAll">再来一局</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { snakeWords } from '../../data/addedGameData'
import { distractors, sample, shuffle } from '../../utils/random'

const W = 600
const H = 600
const CELL = 30
const COLS = W / CELL
const ROWS = H / CELL

const canvasRef = ref(null)
const score = ref(0)
const life = ref(3)
const bestStreak = ref(0)
const missedWords = ref([])
const streak = ref(0)
const targetWord = ref(snakeWords[0])
const currentSpeed = ref(400)
const gameRunning = ref(false)
const feedback = ref('方向键或屏幕按钮控制小蛇，吃到能组成目标词语的汉字。')
const feedbackKind = ref('')
let canvas = null
let ctx = null
let snake = []
let direction = 'right'
let nextDirection = 'right'
let foods = []
let moveTimer = null
let queuedTurns = []

const isFinished = computed(() => score.value >= 100 || life.value <= 0)

function randomCell() {
  return {
    x: Math.floor(Math.random() * COLS),
    y: Math.floor(Math.random() * ROWS),
  }
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y
}

function resetSnake() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ]
  direction = 'right'
  nextDirection = 'right'
}

function pickRandomWord() {
  let word = sample(snakeWords)
  while (word === targetWord.value && snakeWords.length > 1) {
    word = sample(snakeWords)
  }
  targetWord.value = word
}

function createFoods() {
  foods = []
  const correctChar = targetWord.value[1]
  const pool = [...new Set(snakeWords.map((word) => word[1]))]
  const chars = shuffle([correctChar, ...distractors(pool, correctChar, 3)])
  foods = chars.map((char) => {
    let cell = randomCell()
    while (snake.some((part) => sameCell(part, cell)) || foods.some((food) => sameCell(food, cell))) {
      cell = randomCell()
    }
    return {
      ...cell,
      char,
      correct: char === correctChar,
    }
  })
}

function drawBoard() {
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  for (let i = 0; i <= COLS; i += 1) {
    ctx.beginPath()
    ctx.moveTo(i * CELL, 0)
    ctx.lineTo(i * CELL, H)
    ctx.stroke()
  }
  for (let i = 0; i <= ROWS; i += 1) {
    ctx.beginPath()
    ctx.moveTo(0, i * CELL)
    ctx.lineTo(W, i * CELL)
    ctx.stroke()
  }
}

function drawSnake() {
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#174236' : '#2f5d50'
    roundCell(part.x, part.y, 8)
    ctx.fill()
    if (index === 0) {
      ctx.fillStyle = 'white'
      ctx.font = '700 22px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(targetWord.value[0], part.x * CELL + CELL / 2, part.y * CELL + CELL / 2)
    }
  })
}

function drawFoods() {
  foods.forEach((food) => {
    ctx.fillStyle = food.correct ? '#f59e0b' : '#ffffff'
    ctx.strokeStyle = food.correct ? '#d97706' : '#cbd5e1'
    ctx.lineWidth = 2
    roundCell(food.x, food.y, 10)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = food.correct ? 'white' : '#174236'
    ctx.font = '700 22px "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(food.char, food.x * CELL + CELL / 2, food.y * CELL + CELL / 2)
  })
  if (snake.length) {
    const head = snake[0]
    ctx.strokeStyle = '#a58a62'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(W - 26, head.y * CELL + CELL / 2)
    ctx.lineTo(W - 7, head.y * CELL + CELL / 2)
    ctx.moveTo(W - 7, head.y * CELL + CELL / 2)
    ctx.lineTo(W - 14, head.y * CELL + CELL / 2 - 6)
    ctx.moveTo(W - 7, head.y * CELL + CELL / 2)
    ctx.lineTo(W - 14, head.y * CELL + CELL / 2 + 6)
    ctx.stroke()
  }
}

function roundCell(x, y, radius) {
  const px = x * CELL + 3
  const py = y * CELL + 3
  const size = CELL - 6
  ctx.beginPath()
  ctx.moveTo(px + radius, py)
  ctx.lineTo(px + size - radius, py)
  ctx.quadraticCurveTo(px + size, py, px + size, py + radius)
  ctx.lineTo(px + size, py + size - radius)
  ctx.quadraticCurveTo(px + size, py + size, px + size - radius, py + size)
  ctx.lineTo(px + radius, py + size)
  ctx.quadraticCurveTo(px, py + size, px, py + size - radius)
  ctx.lineTo(px, py + radius)
  ctx.quadraticCurveTo(px, py, px + radius, py)
  ctx.closePath()
}

function render() {
  if (!ctx) {
    return
  }
  drawBoard()
  drawFoods()
  drawSnake()
}

function moveSnake() {
  if (!gameRunning.value || isFinished.value) {
    return
  }

  if (queuedTurns.length) nextDirection = queuedTurns.shift()
  direction = nextDirection
  const head = { ...snake[0] }
  if (direction === 'up') head.y -= 1
  if (direction === 'down') head.y += 1
  if (direction === 'left') head.x -= 1
  if (direction === 'right') head.x += 1

  const hitsWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS
  const eats = foods.some((food) => sameCell(food, head))
  const safeFromTail = snake.slice(0, -1).some((part) => sameCell(part, head))
  if (hitsWall || (!eats && safeFromTail)) {
    life.value -= 1
    feedback.value = hitsWall ? '碰到边界了，扣 1 点生命。' : '撞到身体了，扣 1 点生命。'
    feedbackKind.value = 'bad'
    if (life.value <= 0) {
      gameRunning.value = false
      clearInterval(moveTimer)
    }
    if (life.value > 0) resetSnake()
    render()
    return
  }

  snake.unshift(head)
  const foodIndex = foods.findIndex((food) => sameCell(food, head))
  if (foodIndex >= 0) {
    handleFood(foods[foodIndex])
  } else {
    snake.pop()
  }
  render()
}

function handleFood(food) {
  if (food.correct) {
    score.value += 10
    streak.value += 1
    bestStreak.value = Math.max(bestStreak.value, streak.value)
    feedback.value = `吃对了：${targetWord.value}`
    feedbackKind.value = 'ok'
    if (score.value >= 100) {
      gameRunning.value = false
      clearInterval(moveTimer)
      return
    }
    pickRandomWord()
    createFoods()
  } else {
    life.value -= 1
    streak.value = 0
    if (missedWords.value.length < 3 && !missedWords.value.includes(targetWord.value)) missedWords.value.push(targetWord.value)
    snake.pop()
    feedback.value = `吃错了，目标是“${targetWord.value[1]}”。`
    feedbackKind.value = 'bad'
    createFoods()
    if (life.value <= 0) {
      gameRunning.value = false
      clearInterval(moveTimer)
    }
  }
}

function setDirection(next) {
  if (gameRunning.value) queueDirection(next)
}

function queueDirection(next) {
  const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' }
  if (!next || opposite[next] === nextDirection || next === nextDirection) return
  const last = queuedTurns.length ? queuedTurns[queuedTurns.length - 1] : nextDirection
  if (opposite[next] === last || queuedTurns.length >= 2) return
  queuedTurns.push(next)
}

function keyHandler(event) {
  const map = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
  }
  if (map[event.key]) {
    if (!gameRunning.value) {
      return
    }
    event.preventDefault()
    setDirection(map[event.key])
  }
}

function startGame() {
  if (isFinished.value) {
    resetAll()
  }
  gameRunning.value = true
  clearInterval(moveTimer)
  moveTimer = window.setInterval(moveSnake, currentSpeed.value)
}

function setSpeed(speed) {
  currentSpeed.value = speed
  if (gameRunning.value) {
    startGame()
  }
}

function resetAll() {
  clearInterval(moveTimer)
  queuedTurns = []
  score.value = 0
  life.value = 3
  bestStreak.value = 0
  streak.value = 0
  missedWords.value = []
  gameRunning.value = false
  feedback.value = '方向键或屏幕按钮控制小蛇，吃到能组成目标词语的汉字。'
  feedbackKind.value = ''
  resetSnake()
  pickRandomWord()
  createFoods()
  render()
}

onMounted(() => {
  canvas = canvasRef.value
  ctx = canvas.getContext('2d')
  window.addEventListener('keydown', keyHandler)
  resetAll()
})

onBeforeUnmount(() => {
  clearInterval(moveTimer)
  window.removeEventListener('keydown', keyHandler)
})






const props = defineProps({ gameId: { type: String, default: '' } })
const emit = defineEmits(['mark-complete'])
watch([score, isFinished], () => { if (props.gameId && score.value > 0 && isFinished.value) emit('mark-complete', score.value) })
</script>
