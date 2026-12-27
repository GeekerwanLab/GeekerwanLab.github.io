<script setup lang="ts">
import { computed, ref } from 'vue'
import { deploy, docs, releases, zh } from '../site'
import { downloadUrl, lockRelease, release } from '../release'
import { text } from '../i18n/messages'
import FileCheck from './FileCheck.vue'
import Icon from './Icon.vue'

const mac = ref(!/Windows/.test(navigator.userAgent))
const file = computed(() => (mac.value ? release.value.mac : release.value.windows))
const winGuide = docs + 'Tools/Deploy/gladios-deploy/references/windows.md'
</script>

<template>
  <details id="manual" class="manual-install">
    <summary>
      {{ zh ? '需要手动安装？展开下载和签名步骤' : 'Need to install manually? Show downloads and signing steps' }}
    </summary>
    <div class="split">
      <div>
        <h3>{{ zh ? '在电脑上手动安装' : 'Install from your computer' }}</h3>
        <p>
          {{
            zh
              ? '按电脑系统下载一份即可。已安装 GLaDiOS 或 iDeck 的用户，请先备份存档并沿用原账号和签名工具。'
              : 'Download just one file for your computer. If GLaDiOS or iDeck is already installed, back up your saves and use the original account and signing tool.'
          }}
        </p>
        <a class="link" :href="releases">
          {{ zh ? '所有版本' : 'All releases' }}
          <Icon name="external" />
        </a>
      </div>
      <div>
        <div class="switcher" role="group" :aria-label="zh ? '电脑系统' : 'Computer platform'">
          <label>
            <input v-model="mac" type="radio" name="platform" :value="true" />
            <span>Mac</span>
          </label>
          <label>
            <input v-model="mac" type="radio" name="platform" :value="false" />
            <span>Windows</span>
          </label>
        </div>
        <div class="get">
          <a class="primary file" :href="downloadUrl(release.tag, file.name)" @click="lockRelease">
            <Icon name="download" />
            {{ mac ? (zh ? '下载通用 IPA' : 'Download IPA') : zh ? '下载 Windows 整合包' : 'Download Windows kit' }}
          </a>
          <span>{{ release.tag }} · {{ Math.round(file.size / 1000000) }} MB</span>
        </div>
        <FileCheck :key="file.name" :mac="mac" />
        <ol class="steps" role="list">
          <li v-for="step in mac ? text.mac : text.windows" :key="step">{{ step }}</li>
          <li>{{ text.check }}</li>
        </ol>
        <div class="resources">
          <a class="link" :href="mac ? deploy : winGuide">
            {{
              mac ? (zh ? 'Mac 安装指南' : 'Mac guide (中文)') : zh ? 'Windows 安装指南' : 'Windows guide (中文)'
            }}
            <Icon name="external" />
          </a>
          <a
            v-if="!mac"
            class="link"
            href="https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows"
          >
            AltStore Classic
            <Icon name="external" />
          </a>
          <a class="link" href="#jit">
            {{ zh ? '设置 JIT' : 'Set up JIT' }}
            <Icon name="down" />
          </a>
        </div>
      </div>
    </div>
  </details>
</template>

<style scoped>
.manual-install {
  border-top: 1px solid var(--line);
  margin-top: 2rem;
}
.manual-install > summary {
  color: var(--muted);
  width: fit-content;
  max-width: 100%;
  padding-block: 1.2rem 0.4rem;
  font-size: 0.96rem;
}
.manual-install > summary:hover {
  color: var(--link);
}
.split {
  padding-top: 2rem;
}
p {
  color: var(--body);
  line-height: 1.7;
  margin-top: 0.75rem;
}
.get,
.resources {
  display: flex;
  align-items: center;
  gap: 0.6rem 1.2rem;
  flex-wrap: wrap;
}
.get {
  margin-top: 1.5rem;
  font-size: 0.93rem;
  color: var(--muted);
}
.file {
  background: var(--ink);
  color: var(--page);
  font-size: 1rem;
  min-height: 50px;
}
.file:hover {
  background: var(--body);
  color: var(--page);
}
.resources {
  border-top: 1px solid var(--line);
  padding-top: 0.75rem;
  font-size: 0.95rem;
  gap: 0.25rem 1.75rem;
}
@media (max-width: 560px) {
  .get {
    gap: 0.75rem 1rem;
    margin-top: 1.35rem;
    font-size: 0.83rem;
  }
  .file {
    padding-inline: 0.9rem;
    font-size: 0.92rem;
  }
  .resources {
    gap: 0.1rem 1.2rem;
    font-size: 0.9rem;
  }
}
</style>
