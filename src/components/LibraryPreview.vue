<script setup lang="ts">
import { computed, ref } from 'vue'
import { zh } from '../site'
import Icon from './Icon.vue'

const games = ['Sunward', 'Tidal', 'Overdrive', 'Mossvale', 'Selene', 'Postflight'].map((name) => {
  const id = name.toLowerCase()
  return {
    name,
    cover: new URL(`../art/${id}-cover.webp`, import.meta.url).href,
    scene: new URL(`../art/${id}.webp`, import.meta.url).href,
  }
})
const index = ref(0)
const game = computed(() => games[index.value])
const gallery = ref<HTMLDialogElement>()
const previous = computed(() => (zh.value ? '上一张' : 'Previous'))
const next = computed(() => (zh.value ? '下一张' : 'Next'))

function move(direction: number) {
  index.value = (index.value + direction + games.length) % games.length
}

let swipeStart: Touch | undefined
function swipe(event: TouchEvent) {
  const touch = event.changedTouches[0]
  if (swipeStart && touch && !event.touches.length) {
    const delta = swipeStart.clientX - touch.clientX
    if (Math.abs(delta) > Math.max(40, Math.abs(swipeStart.clientY - touch.clientY) * 1.5)) {
      move(Math.sign(delta))
    }
  }
  swipeStart = undefined
}
</script>

<template>
  <figure
    class="library"
    @touchstart.passive="swipeStart = $event.touches.length === 1 ? $event.touches[0] : undefined"
    @touchend.passive="swipe"
  >
    <div class="tablet">
      <div class="screen">
        <img class="scene" :src="game.scene" width="768" height="412" alt="" fetchpriority="high" />
        <div class="hud" aria-hidden="true">
          <span class="app-name">
            <img src="../art/icon.webp" alt="" />
            GLaDiOS
          </span>
          <div class="tabs">
            <span>
              <Icon name="house" />
              {{ zh ? '主页' : 'Home' }}
            </span>
            <span>
              <Icon name="books" />
              {{ zh ? '游戏库' : 'Library' }}
            </span>
            <span>
              <Icon name="bag" />
              {{ zh ? '商店' : 'Store' }}
            </span>
            <span>
              <Icon name="download" />
              {{ zh ? '下载' : 'Downloads' }}
            </span>
          </div>
          <span class="tools">
            <Icon name="controller" />
            <Icon name="search" />
            <Icon name="sliders" />
          </span>
        </div>
        <div class="current">
          <div aria-hidden="true" class="platform">
            STEAM
            <span>·</span>
            {{ zh ? '已安装' : 'Installed' }}
          </div>
          <strong lang="en">{{ game.name }}</strong>
          <button class="art-button" type="button" @click="gallery?.showModal()">
            <Icon name="expand" />
            {{ zh ? '放大预览' : 'View artwork' }}
          </button>
        </div>
        <div class="shelf">
          <div class="shelf-title" aria-hidden="true">{{ zh ? '继续游玩' : 'Continue playing' }}</div>
          <div class="covers" role="group" :aria-label="zh ? '选择示例游戏封面' : 'Choose a sample game cover'">
            <label v-for="(entry, i) in games" :key="entry.name" class="cover">
              <input v-model="index" type="radio" name="preview" :value="i" :aria-label="entry.name" />
              <img :src="entry.cover" alt="" width="222" height="333" />
            </label>
          </div>
        </div>
        <span class="home-indicator" aria-hidden="true"></span>
      </div>
    </div>
    <figcaption>
      {{ zh ? '游戏库示意图，点选封面切换游戏' : 'Sample library. Choose a cover to explore.' }}
    </figcaption>
    <dialog
      ref="gallery"
      class="gallery"
      aria-labelledby="art-label"
      @click.self="gallery?.close()"
      @keydown.left.prevent="move(-1)"
      @keydown.right.prevent="move(1)"
    >
      <div>
        <img :src="game.scene" alt="" width="768" height="412" />
        <div class="gallery-bar">
          <span id="art-label" aria-live="polite">
            <b lang="en">{{ game.name }}</b>
            · {{ zh ? '示例插画' : 'Sample art' }}
          </span>
          <button class="icon-button" :aria-label="previous" @click="move(-1)"><Icon name="left" /></button>
          <button class="icon-button" :aria-label="next" @click="move(1)"><Icon name="right" /></button>
          <button class="icon-button" :aria-label="zh ? '关闭预览' : 'Close preview'" @click="gallery?.close()">
            <Icon name="close" />
          </button>
        </div>
      </div>
    </dialog>
  </figure>
</template>

<style scoped>
.library {
  container-type: inline-size;
  margin: 0;
  position: relative;
  align-self: center;
}
.tablet {
  padding: 2.55%;
  background: #08090b;
  border: 1px solid #0a1017;
  border-radius: 5.9cqw;
  box-shadow:
    inset 0 0 0 1px #7e8286,
    inset 0 0 0 3px #141518,
    0 0.6cqw 1cqw -0.4cqw #08132133,
    0 3.8cqw 6cqw -2.2cqw #11172755;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
}
.tablet::before {
  position: absolute;
  content: '';
  inset: 1% auto auto 50%;
  border-radius: 50%;
  background: #151829;
  width: 0.77cqw;
  height: 0.77cqw;
}
.screen {
  position: relative;
  aspect-ratio: 1.455;
  border-radius: 3.5cqw;
  background: #101520;
  color: #fff;
  overflow: hidden;
  isolation: isolate;
  font-size: 1.65cqw;
  line-height: 1.2;
}
.scene,
.screen::before {
  position: absolute;
  width: 100%;
  inset: 0;
  height: auto;
  z-index: -2;
}
.scene,
.gallery img {
  image-rendering: pixelated;
}
.screen::before {
  content: '';
  z-index: -1;
  background:
    linear-gradient(180deg, #0c10243d, transparent 25%, transparent 38%, #101520e8 66%, #101520 78%),
    linear-gradient(90deg, #0c102496, transparent 56%);
}
.hud,
.hud span,
.tabs,
.art-button,
.gallery-bar {
  display: flex;
  align-items: center;
}
.hud {
  padding: 1.9% 4%;
  justify-content: space-between;
  font-size: 1.4cqw;
  font-weight: 550;
}
.hud span {
  gap: 0.5cqw;
}
.hud svg {
  width: 1.78cqw;
  height: 1.78cqw;
}
.tools,
.app-name {
  width: 13cqw;
}
.hud .tools {
  justify-content: flex-end;
  gap: 1.6cqw;
}
.tools svg {
  width: 2.2cqw;
  height: 2.2cqw;
}
.app-name {
  font-size: 1.83cqw;
  font-weight: 700;
  letter-spacing: -0.04em;
}
.app-name img {
  width: 2.95cqw;
  border-radius: 0.8cqw;
}
.tabs {
  padding: 0.42cqw;
  border-radius: 3cqw;
  background: #11182798;
  box-shadow: inset 0 0 0 1px #ffffff1f;
}
.tabs span {
  padding: 0.75cqw 1.22cqw;
}
.tabs span:first-child {
  border-radius: 4cqw;
  background: #ffffff3d;
}
.current {
  position: absolute;
  bottom: 47.3%;
  left: 4.6%;
  text-shadow: 0 2px 0.7em #1116266b;
}
.platform {
  font-size: 1.38cqw;
  font-weight: 650;
  letter-spacing: 0.09em;
}
.platform span {
  margin: 0 0.3em;
}
.current strong {
  display: block;
  font-size: 5.15cqw;
  line-height: 1.45;
  letter-spacing: -0.035em;
}
.art-button {
  margin-top: 1.6cqw;
  gap: 0.8cqw;
  background: #b7f482;
  border-radius: 4cqw;
  padding: 1.24cqw 2.4cqw;
  color: #101722;
  font-size: 1.63cqw;
  font-weight: 640;
}
.art-button::after {
  content: '';
  position: absolute;
  inset: -40% -340% -10% -15%;
}
.art-button:hover {
  background: white;
}
.art-button:focus-visible {
  outline-color: white;
}
.shelf {
  position: absolute;
  inset: auto 4.6% 7.3%;
}
.shelf-title {
  font-size: 1.9cqw;
  font-weight: 650;
  margin-bottom: 1.7cqw;
}
.covers {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1.5cqw;
}
.cover {
  position: relative;
  border-radius: 1.25cqw;
}
.cover input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.cover img {
  pointer-events: none;
  width: 100%;
  height: auto;
  border-radius: inherit;
  display: block;
}
.cover input:checked + img {
  outline: 0.36cqw solid #fff;
  outline-offset: 0.45cqw;
}
.cover:hover img {
  filter: brightness(1.17);
}
.cover input:focus-visible + img {
  outline: 0.55cqw solid #aaf0ff;
  outline-offset: 0.35cqw;
}
.home-indicator {
  position: absolute;
  bottom: 1.6%;
  width: 25%;
  left: 37.5%;
  height: 0.55cqw;
  border-radius: 1cqw;
  background: #ffffffa6;
}
figcaption {
  text-align: center;
  font-size: 0.82rem;
  color: var(--muted);
  position: absolute;
  width: 100%;
  margin-top: 1.35rem;
}
.gallery {
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: var(--ink);
  background: var(--page);
  width: min(94vw, 1200px, (92dvh - 60px) * 1.864);
  max-width: none;
}
.gallery::backdrop {
  background: #060b14d9;
}
.gallery img {
  width: 100%;
  height: auto;
  display: block;
}
.gallery-bar {
  padding: 6px 8px 6px 18px;
}
.gallery-bar span {
  margin-right: auto;
  font-size: 0.9rem;
}
@media (max-width: 550px) {
  .art-button {
    font-size: 2.2cqw;
  }
  .gallery-bar span {
    font-size: 0.75rem;
  }
  figcaption {
    margin-top: 0.95rem;
  }
}
</style>
