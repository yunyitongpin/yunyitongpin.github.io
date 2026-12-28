<script setup>
defineProps({
  game: { type: Object, required: true },
  bestScore: { type: Number, default: 0 },
  rounds: { type: Number, default: 0 },
})
const emit = defineEmits(['back'])
</script>

<template>
  <section class="game-sheet" aria-label="游戏区域">
    <header class="game-head">
      <div class="game-identity">
        <button type="button" class="game-back" @click="emit('back')">← 返回全部游戏</button>
        <span class="kicker">{{ game.eyebrow }}</span>
        <h1 id="game-title">{{ game.title }}</h1>
        <p class="game-brief">{{ game.brief }}</p>
      </div>
      <dl class="game-record">
        <div><dt>最高分</dt><dd>{{ bestScore }}</dd></div>
        <div><dt>已闯关</dt><dd>{{ rounds }}</dd></div>
      </dl>
    </header>
    <div class="game-board">
      <slot />
    </div>
    <footer class="game-foot">
      <span>{{ game.categoryLabel }}</span>
      <span>换一局 · 换个角度写字</span>
    </footer>
  </section>
</template>

<style scoped>
.game-sheet { border: 1px solid var(--rule); border-top: 3px solid var(--pine); background: var(--sheet); }
.game-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 20px; padding: 24px 36px 26px; border-bottom: 1px solid var(--rule); }
.game-back { display: block; margin-bottom: 20px; padding: 0; border: 0; background: transparent; color: var(--ink-soft); font-size: 13px; }
.game-back:hover { color: var(--cinnabar); }
.game-head h1 { margin: 8px 0; font-size: clamp(26px, 3vw, 38px); line-height: 1.2; }
.game-brief { color: var(--ink-soft); font-size: 14px; max-width: 42em; }
.game-record { display: flex; gap: 26px; margin: 0; }
.game-record div { padding-left: 20px; border-left: 1px solid var(--rule); }
.game-record dt { color: var(--ink-soft); font-size: 12px; white-space: nowrap; }
.game-record dd { margin: 4px 0 0; font: 700 28px/1.2 var(--font-serif); font-variant-numeric: tabular-nums; }
.game-board { padding: 32px 36px; min-height: 460px; display: flex; flex-direction: column; justify-content: center; }
.game-foot { display: flex; justify-content: space-between; gap: 12px; padding: 13px 36px; border-top: 1px dashed var(--rule); color: var(--ink-soft); font-size: 12px; letter-spacing: 0.06em; }
@media (max-width: 600px) {
  .game-head { grid-template-columns: 1fr; padding: 20px 20px 18px; align-items: start; }
  .game-back { margin-bottom: 14px; }
  .game-record { grid-column: 1 / -1; gap: 36px; }
  .game-record div { padding-left: 0; padding-right: 22px; border-left: 0; border-right: 1px solid var(--rule); }
  .game-record div:last-child { border-right: 0; }
  .game-board { padding: 22px 20px; min-height: 360px; }
  .game-foot { padding: 11px 20px; }
  .game-foot span:last-child { display: none; }
}
</style>
