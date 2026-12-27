<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { zh } from '../site'
import { downloadUrl, lockRelease, release } from '../release'
import CopyText from './CopyText.vue'
import Icon from './Icon.vue'

const props = defineProps<{ mac: boolean }>()
const file = computed(() => (props.mac ? release.value.mac : release.value.windows))
const command = computed(() =>
  props.mac ? `shasum -a 256 "${file.value.name}"` : `Get-FileHash -Algorithm SHA256 ".\\${file.value.name}"`,
)

const result = ref<'idle' | 'checking' | 'match' | 'size' | 'different' | 'error'>('idle')
const progress = ref(0)
let worker: Worker | undefined

function stop() {
  worker?.terminate()
  worker = undefined
}

function check(input: Event) {
  const field = input.target as HTMLInputElement
  const selected = field.files?.[0]
  if (!selected) return
  field.value = ''
  stop()
  lockRelease()
  if (selected.size !== file.value.size) {
    result.value = 'size'
    return
  }

  progress.value = 0
  result.value = 'checking'
  function fail() {
    stop()
    result.value = 'error'
  }
  try {
    const current = new Worker(new URL('../fileCheck.worker.ts', import.meta.url), { type: 'module' })
    worker = current
    current.onerror = fail
    current.onmessage = ({ data }) => {
      if (worker !== current) return
      if (data.error) return fail()
      if (data.digest) {
        stop()
        result.value = data.digest === file.value.sha256 ? 'match' : 'different'
      } else {
        progress.value = data.progress
      }
    }
    current.postMessage(selected)
  } catch {
    fail()
  }
}
onUnmounted(stop)
</script>

<template>
  <details class="verify" @toggle="lockRelease">
    <summary>{{ zh ? '校验下载文件' : 'Verify your download' }}</summary>
    <div class="box">
      <p>
        {{
          zh
            ? '选择刚下载的原始文件。只在本机比对大小和 SHA-256，不会上传。'
            : 'Choose the original download to check its size and SHA-256 on this device. Nothing is uploaded.'
        }}
      </p>
      <code>{{ file.name }}</code>
      <label class="picker">
        <input type="file" :accept="mac ? '.ipa' : '.zip'" @change="check" />
        <span>{{ zh ? '选择文件' : 'Choose file' }}</span>
      </label>
      <progress
        v-if="result === 'checking'"
        :value="progress"
        max="1"
        :aria-label="zh ? '校验进度' : 'Verification progress'"
      ></progress>
      <div role="status" :class="result">
        <template v-if="result === 'checking'">{{ zh ? '正在校验…' : 'Checking…' }}</template>
        <template v-if="result === 'match'">
          <Icon name="check" />
          {{ zh ? '文件大小和 SHA-256 一致，可以继续。' : 'File size and SHA-256 match. You can continue.' }}
        </template>
        <template v-if="result === 'size'">
          {{
            zh
              ? '文件大小不符，请停止安装。确认下载完成，并检查平台和版本。'
              : 'Size mismatch. Stop and check that the download finished and the platform and version match.'
          }}
        </template>
        <template v-if="result === 'different'">
          {{
            zh
              ? 'SHA-256 不符。请勿安装，请从本页重新下载原始文件。'
              : 'SHA-256 mismatch. Do not install. Download a fresh copy from this page.'
          }}
        </template>
        <template v-if="result === 'error'">
          {{
            zh
              ? '无法完成校验，请用下方命令手动核对。'
              : 'Could not complete the check. Use the command below to verify manually.'
          }}
        </template>
      </div>
      <details class="manual">
        <summary>{{ zh ? '查看 SHA-256 与手动校验命令' : 'Show SHA-256 and verify manually' }}</summary>
        <p>
          {{ zh ? '在下载文件所在的文件夹打开' : 'In your download folder, open '
          }}{{ mac ? (zh ? '终端' : 'Terminal') : ' PowerShell'
          }}{{ zh ? '，运行下面的命令。' : ' and run this command.' }}
        </p>
        <pre class="sample">{{ command }}</pre>
        <CopyText :text="command" :label="zh ? '复制校验命令' : 'Copy command'" />
        <p>
          {{
            zh
              ? '将结果与下方 SHA-256 和同版本的校验文件比对。不一致时请停止安装。'
              : 'Compare the result with this SHA-256 and the release checksum file. Stop if they differ.'
          }}
        </p>
        <code>{{ file.sha256 }}</code>
        <a class="link" :href="downloadUrl(release.tag, 'SHA256SUMS')">
          SHA256SUMS
          <Icon name="download" />
        </a>
      </details>
    </div>
  </details>
</template>

<style scoped>
.verify {
  font-size: 0.93rem;
  color: var(--muted);
}
summary {
  padding-block: 0.66rem;
  width: fit-content;
}
.box {
  padding: 1rem 1.25rem 0.5rem;
  border: 1px solid var(--line);
  border-radius: 12px;
  color: var(--body);
  margin-bottom: 1.25rem;
}
code {
  display: block;
  margin: 0.5rem 0;
  font-size: 0.87rem;
}
.picker {
  position: relative;
  display: inline-block;
  border-radius: 8px;
  margin: 0.3rem 0;
}
.picker span {
  display: inline-block;
  padding: 0.7rem 0.9rem;
  font-weight: 600;
  background: var(--subtle);
  color: var(--ink);
  border-radius: inherit;
}
.picker input {
  opacity: 0;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.picker:focus-within {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}
progress {
  display: block;
  accent-color: var(--link);
  width: 100%;
}
.match {
  color: #16753b;
}
[data-theme='dark'] .match {
  color: #8ada94;
}
.error,
.size,
.different {
  font-weight: 600;
  color: var(--link);
}
</style>
