<script setup lang="ts">
import { computed, ref } from 'vue'
import { site, zh } from '../site'
import { codingAgents, text } from '../i18n/messages'
import CopyText from './CopyText.vue'
import Prompt from './Prompt.vue'
import Icon from './Icon.vue'
import ManualInstall from './ManualInstall.vue'

const mobile =
  /iPhone|iPad|iPod|Android/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const account = ref(0)
const renew = ref(true)
const action = computed(() => {
  if (account.value !== 2) return zh.value ? '复制安装指令' : 'Copy install prompt'
  if (renew.value) return zh.value ? '复制续签指令' : 'Copy renewal prompt'
  return zh.value ? '复制更新指令' : 'Copy update prompt'
})
</script>

<template>
  <section id="install" class="band">
    <div class="wrap">
      <div class="split install">
        <div class="intro">
          <h2>
            {{ zh ? '用 AI Agent 安装' : 'AI agent setup' }}
            <span>{{ zh ? '推荐' : 'Recommended' }}</span>
          </h2>
          <p>{{ text.agent }}</p>
          <div class="requirements">{{ text.requirements }}</div>
          <div v-if="mobile" class="handoff">
            <b>{{ zh ? '在电脑上继续安装' : 'Use a Mac or PC' }}</b>
            <CopyText :text="site + '#install'" :label="zh ? '复制安装页链接' : 'Copy setup link'" />
          </div>
        </div>

        <div class="install-action">
          <fieldset>
            <legend>{{ zh ? '获取安装指令' : 'Get your install prompt' }}</legend>
            <label v-for="([name, note], i) in text.accounts" :key="i">
              <input v-model="account" type="radio" name="account" :value="i" />
              <span>
                <b>{{ name }}</b>
                <small>{{ note }}</small>
              </span>
            </label>
          </fieldset>
          <div
            v-if="account === 2"
            class="switcher"
            role="group"
            :aria-label="zh ? '选择操作' : 'Choose an action'"
          >
            <label>
              <input v-model="renew" type="radio" name="renew" :value="true" />
              <span>{{ zh ? '只续签当前版本' : 'Renew this version' }}</span>
            </label>
            <label>
              <input v-model="renew" type="radio" name="renew" :value="false" />
              <span>{{ zh ? '更新到最新正式版' : 'Update to latest' }}</span>
            </label>
          </div>
          <Prompt
            primary
            :text="account === 2 ? text.updatePrompt(renew) : text.installPrompt(account === 1)"
            :label="action"
          />
          <p class="hint">
            {{
              zh
                ? '粘贴到电脑上的 AI Agent，发送后按提示操作。'
                : 'Paste into the AI agent on your computer, then send.'
            }}
          </p>
          <p v-if="account !== 2" class="hint capabilities">{{ text.capabilities }}</p>
          <p class="hint">{{ text.privacy }}</p>
          <details class="agent-help">
            <summary>{{ zh ? '第一次用 AI Agent？' : 'New to AI agents?' }}</summary>
            <p>
              {{
                zh
                  ? '在连接设备的电脑上，选择能联网、能在本机运行命令的编程助手。用它打开一个空文件夹，新建本地会话，粘贴上面的指令。纯网页聊天无法直接访问 USB 设备。'
                  : 'Use a coding assistant with internet and local terminal access on the connected computer. Open an empty folder, start a local session and paste the prompt. A web chat alone cannot access your USB device.'
              }}
            </p>
            <div class="links">
              <a v-for="agent in codingAgents" :key="agent.name" class="link" :href="agent.url">
                {{ agent.name }}
                <Icon name="external" />
              </a>
            </div>
          </details>
        </div>

        <div class="how">
          <ol class="steps" role="list">
            <li v-for="([title, instruction, examples, rest], i) in text.steps" :key="i">
              <b>{{ title }}</b>
              {{ instruction }}<strong v-if="examples">{{ examples }}</strong>{{ rest }}
            </li>
          </ol>
          <div class="links">
            <a class="link" href="./AGENTS.md">
              {{ zh ? 'Agent 安装指南' : 'Agent instructions' }}
              <Icon name="external" />
            </a>
            <a class="link" href="#jit">
              {{ zh ? '设置 JIT' : 'Set up JIT' }}
              <Icon name="down" />
            </a>
          </div>
        </div>
      </div>
      <ManualInstall />
    </div>
  </section>
</template>

<style scoped>
#install {
  background: var(--surface);
  padding-bottom: clamp(2.25rem, 4.5vw, 4.25rem);
}
.install {
  row-gap: 0;
  grid-template-rows: auto 1fr;
}
.install-action {
  grid-column: 2;
  grid-row: 1 / 3;
}
.intro p {
  margin: 1rem 0 0.9rem;
  color: var(--body);
  line-height: 1.68;
}
h2 span {
  display: inline-block;
  vertical-align: middle;
  padding: 0.36em 0.62em;
  background: #ffebd8;
  color: #903c00;
  font-size: 0.84rem;
  font-weight: 650;
  letter-spacing: 0;
  border-radius: 6px;
  margin-left: 0.28em;
}
.requirements {
  font-size: 0.9rem;
  color: var(--muted);
  margin-bottom: 0.55rem;
  text-wrap: pretty;
}
.handoff {
  margin: 0.85rem 0 0;
  font-size: 0.92rem;
}
.switcher {
  margin-top: 0.85rem;
  font-size: 0.92rem;
}
.agent-help {
  font-size: 0.94rem;
  color: var(--body);
}
.agent-help summary {
  padding: 0.75rem 0;
  color: var(--link);
  width: fit-content;
}
.handoff .copy {
  color: var(--link);
}
.steps li b {
  display: block;
  color: var(--ink);
  margin-bottom: 0.14rem;
}
.steps li {
  line-height: 1.62;
  font-size: 0.973rem;
}
fieldset {
  display: grid;
  gap: 0.68rem;
  margin: 0;
  padding: 0;
  border: none;
  min-inline-size: 0;
}
legend {
  font-size: 1.25rem;
  font-weight: 660;
  padding: 0 0 0.92rem;
  letter-spacing: -0.025em;
}
fieldset label {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 1.08rem 1.2rem;
  cursor: pointer;
  border-radius: 13px;
  border: 1px solid var(--line);
}
fieldset label:hover {
  border-color: var(--muted);
}
fieldset label:has(:checked) {
  border-color: var(--orange);
  background: color-mix(in srgb, var(--action) 8%, var(--surface));
  box-shadow: inset 0 0 0 0.5px var(--orange);
}
fieldset input {
  width: 1.08rem;
  height: 1.08rem;
  flex-shrink: 0;
  margin: 0.27rem 0 0;
  accent-color: var(--link);
}
b {
  color: var(--ink);
  font-weight: 620;
}
small {
  display: block;
  color: var(--body);
  font-size: 0.95rem;
  margin-top: 0.2rem;
}
.hint {
  color: var(--muted);
  font-size: 0.91rem;
  line-height: 1.65;
  margin-top: 0.95rem;
  text-wrap: pretty;
}
.hint + .hint {
  margin-top: 0.16rem;
}
.links {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.5rem;
  font-size: 0.94rem;
  margin-top: 0.4rem;
  color: var(--link);
}
@media (max-width: 830px) {
  #install .wrap {
    max-width: 620px;
  }
  .install {
    row-gap: 0.85rem;
  }
  #install {
    padding-top: 1.75rem;
  }
  .handoff {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 1rem;
    margin-top: 0.32rem;
  }
  .install-action {
    grid-row: auto;
    grid-column: auto;
  }
  .intro p {
    margin-bottom: 0.5rem;
  }
  .requirements {
    margin-bottom: 0;
  }
  .switcher {
    font-size: 0.84rem;
  }
  fieldset {
    gap: 0.5rem;
  }
  fieldset label {
    padding: 0.65rem 0.9rem;
    gap: 0.7rem;
  }
  legend {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
    overflow: hidden;
    white-space: nowrap;
  }
  small {
    font-size: 0.88rem;
  }
  .steps {
    margin-top: 1.25rem;
  }
}
@media (max-width: 550px) {
  .intro p {
    display: none;
  }
  .requirements {
    margin-top: 0.65rem;
  }
  .handoff {
    font-size: 0.88rem;
  }
  h2:lang(en) {
    font-size: 1.56rem;
  }
  .install-action .prompt {
    margin-top: 1rem;
  }
  small {
    line-height: 1.42;
  }
}
@media (max-width: 550px) and (max-height: 640px) {
  #install {
    padding-top: 1rem;
  }
  .install {
    row-gap: 0.5rem;
    grid-template-rows: auto;
  }
  .intro {
    display: contents;
  }
  .requirements {
    order: 1;
  }
  .how {
    order: 2;
  }
  fieldset label {
    gap: 0.55rem;
    padding: 0.5rem 0.7rem;
  }
  .handoff {
    margin-top: 0;
  }
}
</style>
