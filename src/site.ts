import { computed, ref, watchEffect } from 'vue'

export const repo = 'https://github.com/GeekerwanLab/GLaDiOS'
export const releases = repo + '/releases'
export const docs = repo + '/blob/main/'
export const deploy = docs + 'Docs/部署.md'
export const jit = docs + 'Tools/Deploy/gladios-deploy/references/jit.md'
export const site = 'https://www.gladios.org/'
export const agents = site + 'AGENTS.md'
export const skill = 'downloads/emulator-perf-triage.zip'
export const skillHash = '838902edb95c96436c515640ca9fe5080550954db73bed6dbfada2d3d3a9e14e'

export const locale = ref(document.documentElement.lang.startsWith('zh') ? 'zh' : 'en')
export const zh = computed(() => locale.value === 'zh')
export const dark = ref(document.documentElement.dataset.theme === 'dark')

export function changeTheme() {
  dark.value = !dark.value
  try {
    localStorage.setItem('gladios-theme', dark.value ? 'dark' : 'light')
  } catch {
    /* Private browsing */
  }
}

export function changeLanguage() {
  locale.value = zh.value ? 'en' : 'zh'
  try {
    localStorage.setItem('gladios-locale', locale.value)
  } catch {
    /* Private browsing */
  }
}

watchEffect(() => {
  document.documentElement.dataset.theme = dark.value ? 'dark' : 'light'
  document.documentElement.lang = zh.value ? 'zh-CN' : 'en'
  document.title = zh.value ? 'GLaDiOS — 在 iPhone 和 iPad 上玩电脑游戏' : 'GLaDiOS — PC games on iPhone and iPad'
})
