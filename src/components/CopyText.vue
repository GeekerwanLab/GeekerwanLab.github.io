<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue'
import { zh } from '../site'
import Icon from './Icon.vue'

const props = defineProps<{ text: string; label: string; primary?: boolean }>()
const state = ref<'idle' | 'copied' | 'manual'>('idle')
const manual = ref<HTMLTextAreaElement>()
let timer: number
let revision = 0

function reset() {
  revision++
  window.clearTimeout(timer)
  state.value = 'idle'
}
watch([() => props.text, () => props.label], reset)
onUnmounted(reset)

async function copy() {
  reset()
  const current = revision
  try {
    await navigator.clipboard.writeText(props.text)
    if (current !== revision) return
    state.value = 'copied'
    timer = window.setTimeout(reset, 2200)
  } catch {
    if (current !== revision) return
    state.value = 'manual'
    await nextTick()
    manual.value?.focus()
    manual.value?.select()
  }
}
</script>

<template>
  <div class="copy">
    <button type="button" :class="primary ? 'primary' : 'link'" @click="copy">
      <Icon :name="state === 'copied' ? 'check' : 'copy'" />
      <span aria-live="polite">{{ state === 'copied' ? (zh ? '已复制' : 'Copied') : label }}</span>
    </button>
    <label v-if="state === 'manual'" class="manual">
      {{ zh ? '浏览器无法自动复制，请手动复制下方内容。' : 'Clipboard unavailable. Copy the selected text below.' }}
      <textarea
        ref="manual"
        readonly
        :rows="text.length > 100 ? 6 : 2"
        :value="text"
        @click="manual?.select()"
      ></textarea>
    </label>
  </div>
</template>

<style scoped>
.copy {
  min-width: 0;
}
.manual {
  display: block;
  font-size: 0.9rem;
  line-height: 1.6;
  margin-top: 0.4rem;
}
textarea {
  display: block;
  width: 100%;
  margin: 0.4rem 0;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
  padding: 0.65em;
}
</style>
