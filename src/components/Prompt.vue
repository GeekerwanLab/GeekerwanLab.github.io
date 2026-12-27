<script setup lang="ts">
import { zh } from '../site'
import CopyText from './CopyText.vue'
defineProps<{ text: string; label: string; primary?: boolean }>()
</script>

<template>
  <div class="prompt" :class="{ prominent: primary }">
    <CopyText :text="text" :label="label" :primary="primary" />
    <details>
      <summary>{{ zh ? '查看指令' : 'Preview prompt' }}</summary>
      <p class="sample">{{ text }}</p>
    </details>
  </div>
</template>

<style scoped>
.prompt {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  column-gap: 1.25rem;
  font-size: 0.95rem;
}
.prominent {
  margin-top: 1.35rem;
  align-items: center;
}
.prompt details[open] {
  width: 100%;
}
.prompt summary {
  display: list-item;
  min-height: 44px;
  padding: 0.65rem 0;
  color: var(--muted);
}
.sample {
  font-size: 0.9rem;
  margin-top: 0;
}
@media (max-width: 440px) {
  .prompt {
    column-gap: 0.9rem;
    font-size: 0.87rem;
  }
}
</style>
