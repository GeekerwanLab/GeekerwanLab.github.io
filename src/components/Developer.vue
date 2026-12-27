<script setup lang="ts">
import { computed, ref } from 'vue'
import { developmentPrompt, tuningPrompt } from '../i18n/developer'
import { docs, repo, site, skill, skillHash, zh } from '../site'
import { text } from '../i18n/messages'
import { contributors } from '../projectStats'
import CopyText from './CopyText.vue'
import Prompt from './Prompt.vue'
import Icon from './Icon.vue'

const tuning = ref(false)
const change = ref('')
const symptom = ref('')
const prompt = computed(() =>
  tuning.value ? tuningPrompt(symptom.value.trim()) : developmentPrompt(change.value.trim()),
)

const groups = [
  { title: ['应用', 'App'], repos: ['GLaDiOS'] },
  { title: ['Windows 运行时', 'Windows runtime'], repos: ['bcd-games', 'wine', 'fex', 'dxmt'] },
  { title: ['图形与编译器', 'Graphics & compilers'], repos: ['mesa-kosmickrisp', 'moltenvk', 'dxc-mingw'] },
  { title: ['Mac 运行时', 'Mac runtime'], repos: ['tolkara', 'macos-on-ios-public', 'unity-mono', 'mono-corefx'] },
]
const sync = `git clone ${repo}.git && cd GLaDiOS
python3 -B scripts/sync.py --list
python3 -B scripts/sync.py --profile app`

const command = `curl -fLO "${site + skill}" &&
echo "${skillHash}  emulator-perf-triage.zip" | shasum -a 256 -c - &&
unzip -n emulator-perf-triage.zip -d .agents/skills/`
</script>

<template>
  <section class="band" id="develop">
    <div class="wrap split">
      <div>
        <h2>{{ zh ? '开发与性能调优' : 'Develop and tune' }}</h2>
        <p class="lead">
          {{
            zh
              ? '想改一个功能，或弄清某款游戏为什么卡？描述你的需求，把生成的指令发给电脑上的 AI Agent。内容只保留在当前页面。'
              : 'Describe a change or a performance problem. Your text stays on this page until you copy the instructions into your local AI agent.'
          }}
        </p>
        <a
          class="project-stat contributors"
          :href="repo + '/graphs/contributors'"
          :title="
            zh
              ? 'GitHub 主仓的贡献者账号，按账号去重并排除机器人'
              : 'Unique contributor accounts on GitHub, excluding bots'
          "
        >
          <Icon name="people" />
          <span v-if="contributors === undefined">{{ zh ? '查看 GitHub 贡献者' : 'Contributors on GitHub' }}</span>
          <span v-else-if="zh">
            已有
            <strong>{{ contributors.toLocaleString('zh-CN') }}</strong>
            位贡献者参与开发
          </span>
          <span v-else>
            <strong>{{ contributors.toLocaleString('en-US') }}</strong>
            {{ contributors === 1 ? 'contributor' : 'contributors' }} on GitHub
          </span>
          <Icon name="external" />
        </a>
        <div class="links">
          <a class="link" href="./DEVELOPMENT.md">
            {{ zh ? 'Agent 开发指南' : 'Agent development guide' }}
            <Icon name="external" />
          </a>
          <a class="link" :href="repo">
            {{ zh ? '项目源码' : 'Source code' }}
            <Icon name="external" />
          </a>
        </div>
      </div>
      <div>
        <div class="switcher" role="group" :aria-label="zh ? '要做什么' : 'Choose a task'">
          <label>
            <input v-model="tuning" type="radio" name="task" :value="false" />
            <span>{{ zh ? '开发功能' : 'Develop a feature' }}</span>
          </label>
          <label>
            <input v-model="tuning" type="radio" name="task" :value="true" />
            <span>{{ zh ? '性能调优' : 'Tune performance' }}</span>
          </label>
        </div>
        <div class="brief">
          <label v-if="tuning">
            {{ zh ? '游戏名、设备和遇到的问题（可选）' : 'Game, device and symptoms (optional)' }}
            <textarea
              v-model="symptom"
              rows="3"
              maxlength="1200"
              autocomplete="off"
              spellcheck="false"
              :placeholder="
                zh
                  ? '例如，第一次进新场景会卡两秒，重新进入就正常。'
                  : 'For example, the first visit to a new area stutters for two seconds. Revisiting it is smooth.'
              "
            />
          </label>
          <label v-else>
            {{ zh ? '你希望 GLaDiOS 有什么变化？（可选）' : 'What would you like to change? (optional)' }}
            <textarea
              v-model="change"
              rows="3"
              maxlength="1200"
              autocomplete="off"
              spellcheck="false"
              :placeholder="
                zh
                  ? '例如，在游戏库增加一个筛选项，只显示本机已下载的 Mac 版游戏。'
                  : 'For example, let me filter my library to show only Mac games installed on this device.'
              "
            />
          </label>
          <p>
            {{
              tuning
                ? zh
                  ? 'Agent 会用调优技能记录基准，逐项排查并给出回退方法。'
                  : 'The agent uses the diagnostics skill to establish a baseline, test one change at a time and explain how to revert.'
                : zh
                  ? 'Agent 会按仓库指南准备源码、实现改动并测试。留空可先搭建开发环境。'
                  : 'The agent prepares the source, makes your change and runs tests. Leave this blank for setup only.'
            }}
          </p>
          <Prompt
            primary
            :text="prompt"
            :label="
              tuning
                ? zh
                  ? '复制调优指令'
                  : 'Copy tuning prompt'
                : zh
                  ? '复制开发指令'
                  : 'Copy development prompt'
            "
          />
        </div>
        <div class="rows">
          <details id="architecture">
            <summary>
              {{ zh ? '技术架构与源码仓库' : 'Architecture and repositories' }}
              <Icon name="plus" />
            </summary>
            <div class="answer">
              <p>
                {{
                  zh
                    ? '主仓包含 SwiftUI 界面、核心逻辑和安装工具。Windows 游戏通过 Wine 和 FEX 运行，DXMT 与 KosmicKrisp 等组件把图形指令转给 Metal。MacLab 负责加载 Apple 芯片版 Mac 程序。'
                    : 'The main repository contains the SwiftUI app, core logic and deployment tools. Wine and FEX run Windows code. DXMT and KosmicKrisp help translate graphics calls to Metal. MacLab loads macOS binaries for Apple silicon.'
                }}
              </p>
              <dl>
                <template v-for="group in groups" :key="group.title[1]">
                  <dt>{{ group.title[zh ? 0 : 1] }}</dt>
                  <dd>
                    <a v-for="name in group.repos" :key="name" :href="'https://github.com/GeekerwanLab/' + name">
                      {{ name }}
                    </a>
                  </dd>
                </template>
              </dl>
              <p>
                {{
                  zh
                    ? '只改界面或安装工具时，拉取主仓即可。需要图形组件时，把最后一行的 app 改成 graphics。'
                    : 'For UI or deployment work, start with the main repository. To fetch graphics sources, replace app with graphics on the last line.'
                }}
              </p>
              <pre class="sample">{{ sync }}</pre>
              <CopyText :text="sync" :label="zh ? '复制拉取命令' : 'Copy setup commands'" />
              <div class="links">
                <a class="link" href="https://github.com/GeekerwanLab/.github/blob/main/CONTRIBUTING.md">
                  {{ zh ? '贡献指南' : 'Contributing' }}
                  <Icon name="external" />
                </a>
                <a class="link" :href="docs + 'Docs/Mac构建.md'">
                  {{ zh ? '在 Mac 上构建' : 'Build on Mac (中文)' }}
                  <Icon name="external" />
                </a>
              </div>
            </div>
          </details>
          <details id="agent-skill">
            <summary>
              {{ zh ? '单独安装性能调优 Skill' : 'Install the performance skill separately' }}
              <Icon name="plus" />
            </summary>
            <div class="answer">
              <p>
                {{
                  zh
                    ? '遇到掉帧、卡顿或内存不足导致的闪退时，可以让编程助手按这套手册排查。安装 GLaDiOS 本身无需下载这个工具。'
                    : 'Use this optional guide with a coding agent to investigate low frame rates, stutters and out-of-memory crashes. You can install GLaDiOS without it.'
                }}
              </p>
              <Prompt :text="text.skillPrompt" :label="zh ? '复制技能安装指令' : 'Copy skill prompt'" />
              <details class="manual">
                <summary>{{ zh ? '手动下载与校验' : 'Manual download and verification' }}</summary>
                <a class="link skill" :href="'./' + skill" download="emulator-perf-triage.zip">
                  <Icon name="download" />
                  emulator-perf-triage.zip · 43 KiB
                </a>
                <p>SHA-256</p>
                <code>{{ skillHash }}</code>
                <CopyText :text="skillHash" :label="zh ? '复制 SHA-256' : 'Copy SHA-256'" />
                <details class="manual">
                  <summary>{{ zh ? '从命令行安装（macOS）' : 'Install from Terminal on macOS' }}</summary>
                  <pre class="sample">{{ command }}</pre>
                  <CopyText :text="command" :label="zh ? '复制安装命令' : 'Copy install command'" />
                </details>
              </details>
              <details class="manual">
                <summary>{{ zh ? '压缩包里的 7 份文档' : 'Seven guides in this archive' }}</summary>
                <ul>
                  <li>SKILL.md · {{ zh ? '性能排查步骤' : 'Diagnostic steps' }}</li>
                  <li>cpu-subsystems.md · JIT / FEX / Box64</li>
                  <li>gpu-subsystems.md · Metal / DXMT / Vulkan</li>
                  <li>sync-io-memory.md · {{ zh ? '同步、温控和内存' : 'Frame pacing, thermals and memory' }}</li>
                  <li>diff-analysis.md · {{ zh ? '环境差异与回归分析' : 'Regression analysis' }}</li>
                  <li>profilers.md · {{ zh ? '性能采样' : 'Profiling' }}</li>
                  <li>stack-playbooks.md · iOS / macOS / Android / Linux</li>
                </ul>
              </details>
            </div>
          </details>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lead {
  color: var(--body);
  margin-top: 1.1rem;
  line-height: 1.7;
  text-wrap: pretty;
}
.contributors {
  margin-top: 0.7rem;
}
.contributors + .links {
  margin-top: 0;
}
.brief {
  margin: 1.35rem 0 2rem;
}
.brief label {
  font-weight: 600;
}
textarea {
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--muted);
  font: inherit;
  font-weight: 400;
  border-radius: 10px;
  display: block;
  padding: 0.85rem 1rem;
  width: 100%;
  resize: vertical;
  min-height: 5rem;
  margin-top: 0.6rem;
}
textarea::placeholder {
  opacity: 1;
  color: var(--muted);
}
.brief p {
  margin-top: 0.68rem;
  font-size: 0.94rem;
  color: var(--body);
}
.links {
  display: flex;
  gap: 1.4rem;
  flex-wrap: wrap;
  margin-top: 1rem;
  color: var(--link);
}
dt {
  font-size: 0.9rem;
  font-weight: 600;
  margin-top: 1rem;
  color: var(--ink);
}
dd {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.25rem;
  margin-left: 0;
}
dd a,
.manual summary {
  text-decoration: underline;
  text-underline-offset: 0.26em;
  padding-block: 0.46rem;
}
.manual {
  font-size: 0.95rem;
}
.skill {
  margin-bottom: 0.65rem;
}
@media (max-width: 830px) {
  .links {
    margin-top: 0.35rem;
  }
  .split {
    gap: 1rem;
  }
}
</style>
