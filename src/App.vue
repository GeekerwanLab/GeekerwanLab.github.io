<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { changeLanguage, changeTheme, dark, releases, repo, zh, docs } from './site'
import { refreshRelease, release } from './release'
import { downloads, refreshStats } from './projectStats'
import Icon from './components/Icon.vue'
import DevicePreview from './components/DevicePreview.vue'
import InstallGuide from './components/InstallGuide.vue'
import Help from './components/Help.vue'
import Developer from './components/Developer.vue'

const menu = ref(false)
const toggle = ref<HTMLButtonElement>()
const header = ref<HTMLElement>()

function closeMenu(event: Event) {
  if (!header.value?.contains(event.target as Node)) menu.value = false
}

function dismissMenu() {
  if (!menu.value) return
  menu.value = false
  toggle.value?.focus()
}

function visitFragment() {
  const target = document.getElementById(location.hash.slice(1))
  if (!target) return
  if (target instanceof HTMLDetailsElement) target.open = true
  target.scrollIntoView({ behavior: 'instant' })
}

onMounted(() => {
  visitFragment()
  refreshRelease()
  refreshStats()
  window.addEventListener('hashchange', visitFragment)
  document.addEventListener('pointerdown', closeMenu)
  document.addEventListener('focusin', closeMenu)
})
onUnmounted(() => {
  window.removeEventListener('hashchange', visitFragment)
  document.removeEventListener('pointerdown', closeMenu)
  document.removeEventListener('focusin', closeMenu)
})
</script>

<template>
  <a class="skip" href="#install">{{ zh ? '跳到安装指南' : 'Skip to installation' }}</a>
  <header ref="header" @keydown.esc="dismissMenu">
    <div class="wrap bar">
      <a href="#top" class="brand" @click="menu = false">
        <img src="./art/icon.webp" width="36" height="36" alt="" />
        GLaDiOS
      </a>
      <div class="settings">
        <button class="icon-button language" type="button" :lang="zh ? 'en' : 'zh-CN'" @click="changeLanguage">
          <Icon name="globe" />
          {{ zh ? 'EN' : '中文' }}
        </button>
        <button
          class="icon-button"
          type="button"
          @click="changeTheme"
          :aria-label="zh ? (dark ? '切换到浅色' : '切换到深色') : dark ? 'Use light theme' : 'Use dark theme'"
        >
          <Icon :name="dark ? 'sun' : 'moon'" />
        </button>
        <button
          ref="toggle"
          class="icon-button menu"
          type="button"
          aria-controls="nav"
          :aria-expanded="menu"
          :aria-label="zh ? '导航菜单' : 'Menu'"
          @click="menu = !menu"
        >
          <Icon :name="menu ? 'close' : 'menu'" />
        </button>
      </div>
      <nav id="nav" :class="{ open: menu }" :aria-label="zh ? '主导航' : 'Main'" @click="menu = false">
        <a href="#install">{{ zh ? 'AI Agent 安装' : 'Install with AI' }}</a>
        <a href="#develop">{{ zh ? '开发与调优' : 'Development' }}</a>
        <a href="#faq">{{ zh ? '常见问题' : 'FAQ' }}</a>
        <a :href="repo">
          GitHub
          <Icon name="external" />
        </a>
      </nav>
    </div>
  </header>

  <main id="top">
    <section class="wrap hero" aria-labelledby="headline">
      <div class="intro">
        <h1 id="headline" v-if="zh">
          在 iPhone 和 iPad 上
          <br />
          玩电脑游戏<span class="period">。</span>
        </h1>
        <h1 id="headline" v-else>
          Play PC games
          <br />
          on iPhone and iPad<span class="period">.</span>
        </h1>
        <p>
          {{
            zh
              ? '用 GLaDiOS 打开你的 Steam 游戏库，直接在本机运行兼容的 Windows 游戏。Apple 芯片版 Mac 游戏也可以试试。'
              : 'GLaDiOS runs compatible Windows games from your Steam library right on your device. Support for Apple silicon Mac games is experimental.'
          }}
        </p>
        <div class="actions">
          <a class="primary" href="#install">
            <Icon name="terminal" />
            {{ zh ? '用 AI Agent 安装' : 'Install with an AI agent' }}
          </a>
          <a
            class="link release-link"
            :href="releases + '/tag/' + release.tag"
            :aria-label="release.tag + (zh ? ' 更新说明' : ' release notes')"
          >
            {{ release.tag }}
            <span>{{ zh ? '更新说明' : 'Release notes' }}</span>
            <Icon name="external" />
          </a>
        </div>
        <small>
          {{
            zh
              ? '免费开源 · 用 Mac 或 Windows 电脑，普通 Apple 账号即可'
              : 'Free and open source. Install from a Mac or Windows PC.'
          }}
          <span class="project-info">
            <span class="downloads">
              <template v-if="downloads !== undefined">
                <template v-if="zh">据 GitHub 统计，正式版累计下载 <strong>{{ downloads.toLocaleString('zh-CN') }}</strong> 次。</template>
                <template v-else>GitHub reports <strong>{{ downloads.toLocaleString('en-US') }}</strong> stable release {{ downloads === 1 ? 'download' : 'downloads' }}.</template>
              </template>
            </span>
            <span class="credit">
              <img src="./art/geekerwan.jpg" width="16" height="16" alt="" />
              {{ zh ? '极客湾 Geekerwan 制作 · 使用 GPT 和 Gemini' : 'Made by Geekerwan with GPT and Gemini' }}
            </span>
          </span>
        </small>
      </div>
      <DevicePreview />
    </section>
    <InstallGuide />
    <Developer />
    <Help />
  </main>

  <footer>
    <div class="wrap">
      <div class="foot-row">
        <a class="brand" href="#top">
          <img src="./art/icon.webp" width="29" height="29" alt="" />
          GLaDiOS
        </a>
        <a href="https://github.com/GeekerwanLab">GeekerwanLab</a>
        <a :href="docs + 'LICENSE'">GPL-3.0</a>
        <a :href="docs + 'legal/README.md'">{{ zh ? '许可与例外' : 'License exceptions' }}</a>
        <a :href="docs + 'THIRD-PARTY-NOTICES.md'">{{ zh ? '第三方声明' : 'Third-party notices' }}</a>
      </div>
      <div class="legal">
        <span>Includes work from BCD by thebcd69 (https://github.com/thebcd69/bcd-games)</span>
        <span>
          {{
            zh
              ? 'GeekerwanLab 独立开发，与 Valve 和 Apple 无官方隶属关系。'
              : 'Independently developed by GeekerwanLab. No affiliation with Valve or Apple.'
          }}
        </span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.skip {
  position: fixed;
  top: -6rem;
  left: 1rem;
  z-index: 10;
  background: var(--surface);
  padding: 0.85rem;
}
.skip:focus {
  top: 0.75rem;
}
header {
  background: var(--page);
  position: sticky;
  top: 0;
  z-index: 5;
  border-bottom: 1px solid var(--line);
}
.bar,
nav,
nav a,
.settings,
.brand,
.foot-row,
.legal {
  display: flex;
  align-items: center;
}
.bar {
  min-height: var(--header);
}
.brand {
  font-size: 1.38rem;
  letter-spacing: -0.055em;
  font-weight: 760;
  gap: 0.63rem;
  margin-right: auto;
}
.brand img {
  border-radius: 25%;
}
nav {
  gap: clamp(20px, 2.45vw, 40px);
  font-size: 0.96rem;
  font-weight: 540;
}
nav a {
  gap: 3px;
  min-height: 44px;
}
.settings {
  order: 1;
  margin-right: -10px;
}
.settings::before {
  content: '';
  height: 20px;
  width: 1px;
  background: var(--line);
  margin: 0 1rem 0 clamp(20px, 2.45vw, 40px);
}
.language {
  font-size: 0.92rem;
  font-weight: 600;
  gap: 0.45rem;
  padding-inline: 0.6rem;
}
.language svg {
  width: 1.15rem;
  height: 1.15rem;
}
.menu {
  display: none;
}
.hero {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 4.5%;
  align-items: center;
  padding-block: clamp(3.5rem, 5.7vw, 5.4rem) clamp(4rem, 6vw, 6rem);
}
.intro {
  margin-bottom: -0.35rem;
}
h1 {
  font-size: clamp(2rem, 4.03vw, 3.8rem);
  letter-spacing: -0.043em;
  line-height: 1.08;
  font-weight: 750;
}
:lang(zh) h1 {
  font-size: clamp(2rem, 3.82vw, 3.65rem);
  line-height: 1.22;
  letter-spacing: -0.032em;
}
.period {
  color: var(--orange);
}
.intro p {
  font-size: clamp(1.04rem, 1.3vw, 1.22rem);
  line-height: 1.67;
  margin: 1.5rem 0 2.15rem;
  color: var(--body);
  max-width: 26em;
  text-wrap: balance;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem clamp(1.25rem, 2vw, 2.25rem);
  align-items: center;
}
.release-link {
  font-size: 0.93rem;
}
small {
  display: block;
  margin-top: 1.12rem;
  color: var(--muted);
  font-size: 0.9rem;
}
.project-info {
  display: block;
  margin-top: 0.3rem;
  /* Reserve space for the count without leaving a gap above the credit if it fails. */
  min-height: calc(2lh + 0.3rem);
}
.downloads:not(:empty) {
  display: block;
  margin-bottom: 0.3rem;
  font-variant-numeric: tabular-nums;
}
.credit {
  display: block;
  font-size: 0.94em;
}
.credit img {
  width: 1.2em;
  height: 1.2em;
  vertical-align: -0.22em;
  border-radius: 24%;
  margin-right: 0.2em;
}
footer {
  border-top: 1px solid var(--line);
  padding: 2.55rem 0 calc(2.5rem + env(safe-area-inset-bottom));
}
.foot-row {
  flex-wrap: wrap;
  gap: 0.5rem 1.65rem;
  font-size: 0.92rem;
}
.foot-row .brand {
  font-size: 1.15rem;
}
.foot-row a {
  padding-block: 0.5rem;
}
.legal {
  margin-top: 1rem;
  gap: 0.45rem 1.5rem;
  flex-wrap: wrap;
  justify-content: space-between;
  font-size: 0.84rem;
  color: var(--muted);
}
.legal span {
  overflow-wrap: anywhere;
}
@media (max-width: 1060px) {
  .hero {
    gap: 3.5%;
    grid-template-columns: 0.95fr 1.05fr;
  }
  .intro p {
    margin-block: 1.15rem 1.55rem;
  }
  .foot-row .brand {
    width: 100%;
  }
}
@media (max-width: 830px) {
  .hero {
    display: flex;
    flex-direction: column;
    padding-block: 3.2rem 3.5rem;
    gap: 3rem;
  }
  .intro {
    max-width: 35rem;
    text-align: center;
  }
  .intro p {
    max-width: 31rem;
    margin-inline: auto;
  }
  .hero figure {
    width: min(100%, 565px);
  }
  h1,
  :lang(zh) h1 {
    font-size: clamp(1.75rem, 9vw, 3.55rem);
  }
  .actions {
    justify-content: center;
  }
  .menu {
    display: inline-flex;
  }
  .settings::before {
    display: none;
  }
  nav {
    display: none;
  }
  nav.open {
    display: grid;
    gap: 0;
    position: absolute;
    inset: 100% 0 auto;
    padding: 0.5rem var(--gutter) 0.85rem;
    border-bottom: 1px solid var(--line);
    background: var(--page);
    box-shadow: 0 26px 36px -28px #08122255;
  }
  nav a {
    min-height: 48px;
  }
}
@media (max-width: 550px) {
  .hero {
    padding-block: 2.6rem 3rem;
    gap: 2.3rem;
  }
  .bar .brand {
    font-size: 1.16rem;
    gap: 8px;
  }
  .bar .brand img {
    width: 31px;
    height: 31px;
  }
  .intro p {
    font-size: 1rem;
    line-height: 1.625;
    margin: 1.1rem auto 1.45rem;
  }
  .actions {
    gap: 0.5rem 1rem;
  }
  .release-link {
    font-size: 0.85rem;
  }
  .release-link:lang(en) span {
    display: none;
  }
  small {
    font-size: 0.8rem;
    margin-top: 0.8rem;
    text-wrap: balance;
  }
  .foot-row {
    gap: 0 1.2rem;
  }
}
@media (max-width: 550px) and (max-height: 740px) {
  .hero {
    padding-top: 1.35rem;
    gap: 1.2rem;
  }
  h1,
  :lang(zh) h1 {
    font-size: clamp(1.75rem, 8.35vw, 2.35rem);
  }
  .intro p {
    font-size: 0.98rem;
    line-height: 1.48;
    margin: 0.7rem auto 1rem;
  }
  small {
    margin-top: 0.5rem;
  }
  .hero figure {
    width: min(100%, 48svh);
  }
  .hero:lang(en) figure {
    width: min(100%, 44svh);
  }
}
@media (max-width: 550px) and (max-height: 600px) {
  .hero {
    padding-top: 0.9rem;
    gap: 0.85rem;
  }
  .hero figure,
  .hero:lang(en) figure {
    width: min(100%, 39svh);
  }
}
@media (max-width: 376px) {
  .release-link span {
    display: none;
  }
}
@media (max-width: 360px) {
  .actions .primary {
    padding-inline: 0.75rem;
  }
  .actions .primary:lang(en) svg {
    display: none;
  }
}
</style>
