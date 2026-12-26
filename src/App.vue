<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import WebGLCanvas from './components/WebGLCanvas.vue'
import { MESSAGES, type AccountType, type Locale } from './i18n/messages'

const BASE_URL = import.meta.env.BASE_URL
const LOGO_URL = `${BASE_URL}gladios.png`
const AGENTS_DOC_PATH = `${BASE_URL}AGENTS.md`
const AGENTS_FALLBACK_PUBLIC_URL = 'https://www.gladios.org/AGENTS.md'
const SKILL_URL = `${BASE_URL}downloads/emulator-perf-triage.zip`
const SKILL_FALLBACK_PUBLIC_URL =
  'https://www.gladios.org/downloads/emulator-perf-triage.zip'
const SKILL_SHA256 = '838902edb95c96436c515640ca9fe5080550954db73bed6dbfada2d3d3a9e14e'
const SKILL_SIZE = '43 KB'
const SYNC_SNIPPET = `git clone https://github.com/GeekerwanLab/GLaDiOS.git && cd GLaDiOS
python3 -B scripts/sync.py --list
python3 -B scripts/sync.py --profile app         # Lightweight App/Core work
python3 -B scripts/sync.py --profile graphics    # Mesa KosmicKrisp + DXMT + MoltenVK`

const theme = ref<'dark' | 'light'>('dark')
const locale = ref<Locale>('en')
const activeAccount = ref<AccountType>('personal')
const copiedKey = ref<string | null>(null)
const agentsAbsoluteUrl = ref(AGENTS_FALLBACK_PUBLIC_URL)
const skillAbsoluteUrl = ref(SKILL_FALLBACK_PUBLIC_URL)

const t = computed(() => MESSAGES[locale.value])
const currentAccount = computed(
  () =>
    t.value.install.accounts.find((item) => item.id === activeAccount.value) ??
    t.value.install.accounts[0],
)
const activeInstallPrompt = computed(() =>
  currentAccount.value.promptTemplate.replaceAll('{AGENTS_URL}', agentsAbsoluteUrl.value),
)
const utilityPrompts = computed(() =>
  t.value.install.utilities.map((item) => ({
    ...item,
    prompt: item.promptTemplate.replaceAll('{AGENTS_URL}', agentsAbsoluteUrl.value),
  })),
)
const skillAgentPrompt = computed(() =>
  t.value.skill.agentPromptTemplate
    .replaceAll('{URL}', skillAbsoluteUrl.value)
    .replaceAll('{SHA256}', SKILL_SHA256),
)
const skillQuickstartCmd = computed(() =>
  t.value.skill.quickstartCmdTemplate
    .replaceAll('{URL}', skillAbsoluteUrl.value)
    .replaceAll('{SHA256}', SKILL_SHA256),
)

function applyTheme(next: 'dark' | 'light') {
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
  try {
    localStorage.setItem('gladios-theme', next)
  } catch {
    // ignore storage restrictions
  }
}

function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
}

function toggleLocale() {
  const next: Locale = locale.value === 'en' ? 'zh' : 'en'
  locale.value = next
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  try {
    localStorage.setItem('gladios-locale', next)
  } catch {
    // ignore storage restrictions
  }
}

async function copyText(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = null
    }, 1800)
  } catch {
    // fallback if clipboard API unavailable
  }
}

onMounted(() => {
  const host = window.location.hostname
  const isLocal = !host || host === 'localhost' || host === '127.0.0.1' || host === '::1'
  if (!isLocal && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
    agentsAbsoluteUrl.value = new URL(AGENTS_DOC_PATH, window.location.href).href
    skillAbsoluteUrl.value = new URL(SKILL_URL, window.location.href).href
  }
  const domTheme = document.documentElement.getAttribute('data-theme')
  if (domTheme === 'light' || domTheme === 'dark') {
    theme.value = domTheme
  }
  try {
    const savedLocale = localStorage.getItem('gladios-locale')
    if (savedLocale === 'en' || savedLocale === 'zh') {
      locale.value = savedLocale
      document.documentElement.lang = savedLocale === 'zh' ? 'zh-CN' : 'en'
    }
  } catch {
    // default English
  }
})
</script>

<template>
  <div class="site-shell">
    <WebGLCanvas :theme="theme" />

    <!-- Sticky Navigation -->
    <header class="navbar">
      <div class="container nav-inner">
        <a href="#top" class="brand">
          <img :src="LOGO_URL" alt="GLaDiOS Logo" class="brand-logo" width="32" height="32" />
          <span class="brand-name">GLaDiOS</span>
        </a>

        <nav class="nav-links" aria-label="Primary">
          <a href="#architecture">{{ t.nav.architecture }}</a>
          <a href="#install">{{ t.nav.install }}</a>
          <a href="#agent-skill">{{ t.nav.skill }}</a>
          <a href="https://github.com/GeekerwanLab/GLaDiOS" target="_blank" rel="noreferrer">
            {{ t.nav.github }} ↗
          </a>
        </nav>

        <div class="nav-controls">
          <button
            type="button"
            class="btn btn-ghost"
            :aria-label="locale === 'en' ? 'Switch to Chinese' : 'Switch to English'"
            @click="toggleLocale"
          >
            {{ locale === 'en' ? '中文' : 'EN' }}
          </button>
          <button
            type="button"
            class="btn btn-ghost icon-btn"
            :aria-label="theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            @click="toggleTheme"
          >
            <svg v-if="theme === 'dark'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Hero -->
    <main id="top">
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <div class="eyebrow">{{ t.hero.eyebrow }}</div>
            <h1 class="hero-title">GLaDiOS</h1>
            <p class="hero-subtitle">{{ t.hero.subtitle }}</p>
            <p class="hero-desc">{{ t.hero.description }}</p>

            <div class="hero-actions">
              <a href="#install" class="btn btn-primary">{{ t.hero.primaryCta }}</a>
              <a
                href="https://github.com/GeekerwanLab/GLaDiOS"
                target="_blank"
                rel="noreferrer"
                class="btn btn-secondary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path
                    d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.95c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.07.78 2.15v3.19c0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"
                  />
                </svg>
                {{ t.hero.secondaryCta }}
              </a>
              <a href="#agent-skill" class="btn btn-secondary">{{ t.hero.skillCta }}</a>
            </div>
          </div>
        </div>

        <div class="container">
          <div class="telemetry-bar glass-card">
            <div v-for="item in t.hero.telemetry" :key="item.label" class="telemetry-item">
              <span class="telemetry-label">{{ item.label }}</span>
              <span class="telemetry-value mono">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Architecture & Multi-Repo -->
      <section id="architecture" class="section">
        <div class="container">
          <div class="eyebrow">{{ t.architecture.eyebrow }}</div>
          <h2 class="section-title">{{ t.architecture.title }}</h2>
          <p class="section-lead">{{ t.architecture.lead }}</p>

          <div class="bento-grid">
            <article v-for="card in t.architecture.cards" :key="card.title" class="glass-card bento-card">
              <span class="card-tag mono">{{ card.tag }}</span>
              <h3>{{ card.title }}</h3>
              <p>{{ card.description }}</p>
              <div class="pill-row">
                <span v-for="m in card.metrics" :key="m" class="pill mono">{{ m }}</span>
              </div>
            </article>
          </div>

          <div class="repos-block">
            <div class="repos-header">
              <div>
                <h3 class="sub-title">{{ t.architecture.reposTitle }}</h3>
                <p class="sub-lead">{{ t.architecture.reposLead }}</p>
              </div>
              <a
                href="https://github.com/GeekerwanLab"
                target="_blank"
                rel="noreferrer"
                class="btn btn-secondary"
              >
                github.com/GeekerwanLab ↗
              </a>
            </div>

            <div class="code-panel">
              <div class="code-panel-head">
                <span class="mono">{{ t.architecture.syncTitle }}</span>
                <button type="button" class="copy-chip" @click="copyText('sync', SYNC_SNIPPET)">
                  {{ copiedKey === 'sync' ? t.architecture.copied : t.architecture.syncCopy }}
                </button>
              </div>
              <pre class="code-pre"><code>{{ SYNC_SNIPPET }}</code></pre>
            </div>

            <div class="repo-grid">
              <a
                v-for="repo in t.architecture.repos"
                :key="repo.name"
                :href="repo.url"
                target="_blank"
                rel="noreferrer"
                class="glass-card repo-card"
              >
                <div class="repo-top">
                  <span class="repo-name mono">{{ repo.name }}</span>
                  <span class="repo-license mono">{{ repo.license }}</span>
                </div>
                <p class="repo-desc">{{ repo.summary }}</p>
                <div class="repo-meta">
                  <span class="repo-group">{{ repo.group }}</span>
                  <span class="repo-arrow">↗</span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Installation Guide (Agent-First) -->
      <section id="install" class="section">
        <div class="container">
          <div class="eyebrow">{{ t.install.eyebrow }}</div>
          <h2 class="section-title">{{ t.install.title }}</h2>
          <p class="section-lead">{{ t.install.lead }}</p>

          <div class="flow-strip">
            <div v-for="step in t.install.flowSteps" :key="step.num" class="glass-card flow-step">
              <span class="step-num mono">{{ step.num }}</span>
              <div>
                <h3 class="flow-title">{{ step.title }}</h3>
                <p class="flow-desc">{{ step.desc }}</p>
              </div>
            </div>
          </div>

          <div class="install-layout">
            <div class="glass-card install-main">
              <div class="account-picker-head">
                <span class="picker-label mono">{{ t.install.accountPickerLabel }}</span>
                <a :href="AGENTS_DOC_PATH" target="_blank" rel="noreferrer" class="agents-inline-link mono">
                  {{ t.install.viewAgentsDoc }} ↗
                </a>
              </div>

              <div class="account-grid" role="tablist" :aria-label="t.install.accountPickerLabel">
                <button
                  v-for="acc in t.install.accounts"
                  :key="acc.id"
                  type="button"
                  role="tab"
                  :aria-selected="activeAccount === acc.id"
                  :class="['account-card', { active: activeAccount === acc.id }]"
                  @click="activeAccount = acc.id"
                >
                  <div class="account-card-top">
                    <span class="account-title">{{ acc.label }}</span>
                    <span class="tab-badge mono">{{ acc.badge }}</span>
                  </div>
                  <p class="account-sub">{{ acc.subtitle }}</p>
                  <div class="account-tags">
                    <span v-for="hl in acc.highlights" :key="hl" class="account-tag">{{ hl }}</span>
                  </div>
                </button>
              </div>

              <div class="tab-body">
                <div class="install-cta-bar">
                  <button
                    type="button"
                    class="btn btn-primary"
                    @click="copyText('install-' + currentAccount.id, activeInstallPrompt)"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    {{
                      copiedKey === 'install-' + currentAccount.id
                        ? t.install.copied
                        : `${t.install.copyPromptPrimary} · ${currentAccount.label}`
                    }}
                  </button>
                  <span class="agents-url-pill mono" :title="t.install.agentsUrlLabel">
                    {{ agentsAbsoluteUrl }}
                  </span>
                </div>

                <div class="prompt-box">
                  <div class="code-panel-head">
                    <span class="mono">{{ currentAccount.promptTitle }}</span>
                    <button
                      type="button"
                      class="copy-chip"
                      @click="copyText('install-' + currentAccount.id, activeInstallPrompt)"
                    >
                      {{
                        copiedKey === 'install-' + currentAccount.id
                          ? t.install.copied
                          : t.install.copyPromptShort
                      }}
                    </button>
                  </div>
                  <pre class="code-pre prompt-pre"><code>{{ activeInstallPrompt }}</code></pre>
                </div>

                <p class="tab-note">{{ currentAccount.note }}</p>

                <div class="utilities-block">
                  <span class="utilities-title mono">{{ t.install.utilitiesTitle }}</span>
                  <div class="utilities-list">
                    <details v-for="util in utilityPrompts" :key="util.id" class="utility-item">
                      <summary class="utility-summary">
                        <span>{{ util.summary }}</span>
                        <span class="utility-chevron" aria-hidden="true">+</span>
                      </summary>
                      <div class="utility-body">
                        <p class="utility-desc">{{ util.description }}</p>
                        <div class="prompt-box utility-prompt-box">
                          <div class="code-panel-head">
                            <span class="mono">{{ util.summary }}</span>
                            <button
                              type="button"
                              class="copy-chip"
                              @click="copyText('util-' + util.id, util.prompt)"
                            >
                              {{ copiedKey === 'util-' + util.id ? t.install.copied : t.install.copyPromptShort }}
                            </button>
                          </div>
                          <pre class="code-pre prompt-pre"><code>{{ util.prompt }}</code></pre>
                        </div>
                      </div>
                    </details>
                  </div>
                </div>
              </div>
            </div>

            <aside class="glass-card install-aside">
              <h3>{{ t.install.checklistTitle }}</h3>
              <ul class="check-list">
                <li v-for="item in t.install.checklist" :key="item">
                  <span class="check-dot" aria-hidden="true">✓</span>
                  <span>{{ item }}</span>
                </li>
              </ul>

              <div class="aside-divider"></div>

              <div class="aside-manual">
                <h4>{{ t.install.manualTitle }}</h4>
                <p>{{ t.install.manualNote }}</p>
              </div>

              <div class="aside-actions">
                <a
                  :href="AGENTS_DOC_PATH"
                  target="_blank"
                  rel="noreferrer"
                  class="btn btn-secondary full-width"
                >
                  {{ t.install.agentsBtn }} ↗
                </a>
                <a
                  href="https://github.com/GeekerwanLab/GLaDiOS/releases"
                  target="_blank"
                  rel="noreferrer"
                  class="btn btn-ghost full-width"
                >
                  {{ t.install.releasesBtn }} ↗
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <!-- Agent Debug Skill Download -->
      <section id="agent-skill" class="section">
        <div class="container">
          <div class="glass-card skill-showcase">
            <div class="skill-left">
              <div class="eyebrow">{{ t.skill.eyebrow }}</div>
              <span class="skill-badge mono">{{ t.skill.badge }}</span>
              <h2 class="skill-title">{{ t.skill.title }}</h2>
              <p class="skill-lead">{{ t.skill.lead }}</p>

              <div class="skill-meta-grid">
                <div class="meta-box">
                  <span class="meta-label">{{ t.skill.sizeLabel }}</span>
                  <span class="meta-val mono">{{ SKILL_SIZE }}</span>
                </div>
                <div class="meta-box sha-box">
                  <span class="meta-label">{{ t.skill.shaLabel }}</span>
                  <div class="sha-row">
                    <code class="sha-code">{{ SKILL_SHA256 }}</code>
                    <button type="button" class="copy-chip" @click="copyText('sha', SKILL_SHA256)">
                      {{ copiedKey === 'sha' ? t.skill.copied : t.skill.copySha }}
                    </button>
                  </div>
                </div>
              </div>

              <div class="skill-cta-row">
                <a
                  :href="SKILL_URL"
                  download="emulator-perf-triage.zip"
                  class="btn btn-primary"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {{ t.skill.downloadBtn }}
                </a>
                <button
                  type="button"
                  class="btn btn-secondary"
                  @click="copyText('skill-prompt', skillAgentPrompt)"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  {{ copiedKey === 'skill-prompt' ? t.skill.copied : t.skill.copyPromptBtn }}
                </button>
              </div>

              <div class="code-panel skill-prompt-panel">
                <div class="code-panel-head">
                  <span class="mono">{{ t.skill.agentPromptTitle }}</span>
                  <button type="button" class="copy-chip" @click="copyText('skill-prompt', skillAgentPrompt)">
                    {{ copiedKey === 'skill-prompt' ? t.skill.copied : t.skill.copyPromptBtn }}
                  </button>
                </div>
                <pre class="code-pre prompt-pre"><code>{{ skillAgentPrompt }}</code></pre>
              </div>

              <div class="code-panel skill-cmd">
                <div class="code-panel-head">
                  <span class="mono">{{ t.skill.quickstartTitle }}</span>
                  <button type="button" class="copy-chip" @click="copyText('skill-cmd', skillQuickstartCmd)">
                    {{ copiedKey === 'skill-cmd' ? t.skill.copied : t.skill.copyCmd }}
                  </button>
                </div>
                <pre class="code-pre"><code>{{ skillQuickstartCmd }}</code></pre>
              </div>
            </div>

            <div class="skill-right">
              <h3 class="includes-title mono">{{ t.skill.includesTitle }}</h3>
              <ul class="includes-list">
                <li v-for="mod in t.skill.includes" :key="mod.file">
                  <code class="mod-file">{{ mod.file }}</code>
                  <span class="mod-desc">{{ mod.desc }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand">
            <img :src="LOGO_URL" alt="GLaDiOS Logo" class="brand-logo" width="28" height="28" />
            <span class="brand-name">GLaDiOS</span>
          </div>
          <p class="footer-desc">{{ t.footer.orgDesc }}</p>
          <p class="footer-legal">{{ t.footer.licenseNote }}</p>
          <p class="footer-legal mono">{{ t.footer.attribution }}</p>
        </div>

        <div class="footer-col">
          <h4>{{ t.footer.linksTitle }}</h4>
          <a href="https://github.com/GeekerwanLab/GLaDiOS" target="_blank" rel="noreferrer">GitHub Repository</a>
          <a href="https://github.com/GeekerwanLab/GLaDiOS/releases" target="_blank" rel="noreferrer">Releases</a>
          <a href="https://github.com/GeekerwanLab/GLaDiOS/issues" target="_blank" rel="noreferrer">Issue Tracker</a>
          <a href="https://github.com/GeekerwanLab" target="_blank" rel="noreferrer">GeekerwanLab Org</a>
        </div>

        <div class="footer-col">
          <h4>{{ t.footer.legalTitle }}</h4>
          <a href="https://github.com/GeekerwanLab/GLaDiOS/blob/main/LICENSE" target="_blank" rel="noreferrer">GNU GPL v3.0</a>
          <a href="https://github.com/GeekerwanLab/GLaDiOS/blob/main/legal/README.md" target="_blank" rel="noreferrer">Legal &amp; Exceptions</a>
          <a href="https://github.com/GeekerwanLab/GLaDiOS/blob/main/THIRD-PARTY-NOTICES.md" target="_blank" rel="noreferrer">Third-Party Notices</a>
          <a href="https://github.com/GeekerwanLab/.github/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Contributing</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.site-shell {
  position: relative;
  min-height: 100vh;
}

.navbar {
  position: sticky;
  top: 0;
  z-index: 30;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  border-bottom: 1px solid var(--border);
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 68px;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-logo {
  border-radius: 8px;
  box-shadow: 0 4px 16px var(--accent-glow);
}

.brand-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
}

.nav-links a:hover {
  color: var(--text);
}

.nav-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  padding: 0;
}

/* Hero */
.hero {
  position: relative;
  z-index: 2;
  padding: 96px 0 48px;
  min-height: calc(100vh - 68px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 56px;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  align-items: center;
}

.hero-copy {
  max-width: 560px;
}

.hero-title {
  margin: 0;
  font-size: clamp(52px, 8vw, 92px);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.045em;
  background: linear-gradient(135deg, var(--text) 45%, var(--accent-bright) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-subtitle {
  margin: 18px 0 0;
  font-size: clamp(18px, 2.3vw, 24px);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
}

.hero-desc {
  margin: 18px 0 32px;
  font-size: 16px;
  line-height: 1.7;
  color: var(--text-muted);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.telemetry-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 20px 24px;
  gap: 20px;
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 16px;
  border-right: 1px solid var(--border);
}

.telemetry-item:last-child {
  border-right: none;
  padding-right: 0;
}

.telemetry-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-subtle);
}

.telemetry-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}

/* Bento */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.bento-card {
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bento-card:hover {
  transform: translateY(-2px);
}

.card-tag {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-bright);
}

.bento-card h3 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.bento-card p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: var(--text-muted);
  flex: 1;
}

.pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.pill {
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-bright);
  border: 1px solid color-mix(in srgb, var(--accent) 26%, transparent);
}

/* Repos */
.repos-block {
  margin-top: 64px;
}

.repos-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.sub-title {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.sub-lead {
  margin: 0;
  font-size: 15px;
  color: var(--text-muted);
}

.code-panel {
  background: var(--bg-code);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 24px;
  color: #e6ebf5;
}

.code-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12px;
  color: #9ba5ba;
}

.code-pre {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
  font-size: 12.5px;
  line-height: 1.65;
  color: #eef2fa;
}

.copy-chip {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f4f6fa;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  transition: background-color 0.15s ease;
}

.copy-chip:hover {
  background: var(--accent);
  border-color: var(--accent);
}

.repo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.repo-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.repo-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
}

.repo-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.repo-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.repo-license {
  font-size: 11px;
  color: var(--text-subtle);
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid var(--border);
}

.repo-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);
  flex: 1;
}

.repo-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--accent-bright);
  font-weight: 600;
}

/* Install (Agent-First) */
.flow-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.flow-step {
  padding: 20px 22px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.flow-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
}

.flow-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);
}

.install-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.85fr);
  gap: 20px;
  align-items: start;
}

.install-main {
  overflow: hidden;
}

.account-picker-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 24px 12px;
}

.picker-label {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-subtle);
}

.agents-inline-link {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-bright);
}

.agents-inline-link:hover {
  text-decoration: underline;
}

.account-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 0 24px 20px;
  border-bottom: 1px solid var(--border);
}

.account-card {
  text-align: left;
  padding: 16px 18px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--bg) 52%, transparent);
  border: 1px solid var(--border);
  color: var(--text);
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
}

.account-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-1px);
}

.account-card.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  box-shadow: 0 8px 28px color-mix(in srgb, var(--accent) 16%, transparent);
}

.account-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.account-title {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.tab-badge {
  font-size: 10.5px;
  padding: 3px 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text-muted);
  white-space: nowrap;
}

.account-card.active .tab-badge {
  background: var(--accent);
  color: #ffffff;
}

.account-sub {
  margin: 0;
  font-size: 12.8px;
  line-height: 1.5;
  color: var(--text-muted);
}

.account-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.account-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--text) 6%, transparent);
  color: var(--text-muted);
}

.account-card.active .account-tag {
  background: color-mix(in srgb, var(--bg) 42%, transparent);
  color: var(--text);
}

.tab-body {
  padding: 24px;
}

.install-cta-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.agents-url-pill {
  font-size: 11.5px;
  color: var(--text-subtle);
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: color-mix(in srgb, var(--bg) 52%, transparent);
}

.step-num {
  flex: none;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-bright);
  background: var(--accent-soft);
  padding: 3px 8px;
  border-radius: 7px;
  margin-top: 2px;
}

.prompt-box {
  background: var(--bg-code);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 14px;
}

.prompt-pre {
  white-space: pre-wrap;
  word-break: break-word;
}

.tab-note {
  margin: 0;
  font-size: 12.8px;
  color: var(--text-subtle);
  line-height: 1.6;
}

.utilities-block {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.utilities-title {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-subtle);
  margin-bottom: 10px;
}

.utilities-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.utility-item {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--bg) 48%, transparent);
  overflow: hidden;
}

.utility-summary {
  list-style: none;
  cursor: pointer;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
}

.utility-summary::-webkit-details-marker {
  display: none;
}

.utility-chevron {
  font-size: 16px;
  color: var(--accent-bright);
  transition: transform 0.18s ease;
}

.utility-item[open] .utility-chevron {
  transform: rotate(45deg);
}

.utility-body {
  padding: 0 16px 14px;
}

.utility-desc {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);
}

.utility-prompt-box {
  margin-bottom: 0;
}

.install-aside {
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.install-aside h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
}

.aside-divider {
  height: 1px;
  background: var(--border);
}

.aside-manual h4 {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.aside-manual p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-muted);
}

.check-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.check-list li {
  display: flex;
  gap: 10px;
  font-size: 14px;
  line-height: 1.55;
  color: var(--text-muted);
}

.check-dot {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-bright);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  margin-top: 2px;
}

.aside-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.full-width {
  width: 100%;
}

/* Skill Showcase */
.skill-showcase {
  padding: 40px;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
  gap: 36px;
  border-color: color-mix(in srgb, var(--accent) 32%, var(--border));
}

.skill-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--accent-bright);
  margin-bottom: 14px;
  margin-left: 10px;
}

.skill-title {
  margin: 0 0 14px;
  font-size: clamp(26px, 3.2vw, 36px);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.skill-lead {
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.7;
  color: var(--text-muted);
}

.skill-meta-grid {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.meta-box {
  background: color-mix(in srgb, var(--bg) 60%, transparent);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meta-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-subtle);
  font-weight: 600;
}

.meta-val {
  font-size: 15px;
  font-weight: 700;
}

.sha-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sha-code {
  font-size: 11.5px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.skill-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 22px;
}

.skill-prompt-panel {
  margin-bottom: 16px;
}

.skill-cmd {
  margin-bottom: 0;
}

.skill-right {
  background: color-mix(in srgb, var(--bg) 52%, transparent);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
}

.includes-title {
  margin: 0 0 18px;
  font-size: 12.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-bright);
}

.includes-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.includes-list li {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.includes-list li:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.mod-file {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}

.mod-desc {
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-muted);
}

/* Footer */
.footer {
  position: relative;
  z-index: 2;
  border-top: 1px solid var(--border);
  padding: 56px 0 64px;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(16px);
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(2, minmax(0, 0.7fr));
  gap: 32px;
}

.footer-desc {
  margin: 14px 0 10px;
  font-size: 14px;
  color: var(--text-muted);
}

.footer-legal {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: var(--text-subtle);
  line-height: 1.6;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-col h4 {
  margin: 0 0 6px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text);
}

.footer-col a {
  font-size: 14px;
  color: var(--text-muted);
}

.footer-col a:hover {
  color: var(--accent-bright);
}

@media (max-width: 960px) {
  .hero-grid,
  .bento-grid,
  .flow-strip,
  .install-layout,
  .skill-showcase,
  .footer-grid {
    grid-template-columns: 1fr;
  }
  .repo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .telemetry-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .telemetry-item {
    border-right: none;
    padding-right: 0;
  }
  .nav-links {
    display: none;
  }
  .skill-showcase {
    padding: 26px;
  }
}

@media (max-width: 600px) {
  .repo-grid,
  .account-grid,
  .skill-meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
