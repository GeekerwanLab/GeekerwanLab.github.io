export type Locale = 'en' | 'zh'

export type AccountType = 'personal' | 'developer'

export interface AccountOption {
  id: AccountType
  label: string
  badge: string
  subtitle: string
  highlights: string[]
  promptTitle: string
  promptTemplate: string
  note: string
}

export interface UtilityPrompt {
  id: 'repair-memory' | 'jit-only'
  summary: string
  description: string
  promptTemplate: string
}

export interface FeatureCard {
  tag: string
  title: string
  description: string
  metrics: string[]
}

export interface RepoItem {
  name: string
  group: string
  license: string
  summary: string
  url: string
}

export interface SiteMessages {
  nav: {
    architecture: string
    install: string
    skill: string
    github: string
  }
  hero: {
    eyebrow: string
    subtitle: string
    description: string
    primaryCta: string
    secondaryCta: string
    skillCta: string
    telemetry: { label: string; value: string }[]
  }
  architecture: {
    eyebrow: string
    title: string
    lead: string
    cards: FeatureCard[]
    reposTitle: string
    reposLead: string
    syncTitle: string
    syncCopy: string
    copied: string
    repos: RepoItem[]
  }
  install: {
    eyebrow: string
    title: string
    lead: string
    flowSteps: { num: string; title: string; desc: string }[]
    accountPickerLabel: string
    copyPromptPrimary: string
    copyPromptShort: string
    copied: string
    viewAgentsDoc: string
    agentsUrlLabel: string
    utilitiesTitle: string
    utilities: UtilityPrompt[]
    checklistTitle: string
    checklist: string[]
    manualTitle: string
    manualNote: string
    releasesBtn: string
    agentsBtn: string
    accounts: AccountOption[]
  }
  skill: {
    eyebrow: string
    title: string
    lead: string
    badge: string
    downloadBtn: string
    copyPromptBtn: string
    copySha: string
    copied: string
    sizeLabel: string
    shaLabel: string
    includesTitle: string
    includes: { file: string; desc: string }[]
    agentPromptTitle: string
    agentPromptTemplate: string
    quickstartTitle: string
    quickstartCmdTemplate: string
    copyCmd: string
  }
  footer: {
    orgDesc: string
    licenseNote: string
    attribution: string
    linksTitle: string
    legalTitle: string
  }
}

export const MESSAGES: Record<Locale, SiteMessages> = {
  en: {
    nav: {
      architecture: 'Architecture',
      install: 'Install',
      skill: 'Agent Skill',
      github: 'GitHub',
    },
    hero: {
      eyebrow: 'Open Source · iOS & iPadOS · GeekerwanLab',
      subtitle: 'Games Launcher and Desktop games on iOS',
      description:
        'Manage your Steam library, execute 64-bit Windows desktop games natively through Metal 3/4 & ARM64EC JIT, and launch Apple Silicon macOS titles on iPad and iPhone.',
      primaryCta: 'Install with Agent',
      secondaryCta: 'Explore on GitHub',
      skillCta: 'Agent Debug Skill',
      telemetry: [
        { label: 'Graphics', value: 'DXMT · D3D12 · KosmicKrisp' },
        { label: 'Execution', value: 'FEX-Emu ARM64EC + Wine' },
        { label: 'Upscaling', value: 'MetalFX · DLSS / XeSS Bridge' },
        { label: 'Native Mac', value: 'MacLab · Tolkara + Mono' },
      ],
    },
    architecture: {
      eyebrow: 'Modular Engineering',
      title: 'Built like a desktop graphics stack, engineered for Apple Silicon.',
      lead: 'Every translation layer lives in its own clean upstream fork under GeekerwanLab, locked deterministically by deps.lock.json for reproducible builds and frictionless upstreaming.',
      cards: [
        {
          tag: 'Graphics Translation',
          title: 'D3D12, DXMT & KosmicKrisp on Metal',
          description:
            'Optimized Metal 3 default path with an experimental Metal 4 backend, automatic MetalFX temporal upscaling (DLSS priority with seamless XeSS fallback), and 53 verified KosmicKrisp patches.',
          metrics: ['Metal 3 / 4', 'HDR10 BT.2020', 'Frame Generation'],
        },
        {
          tag: 'Windows Runtime',
          title: 'ARM64EC + WoW64 FEX & Wine',
          description:
            'Low-overhead x86-64/x86 translation powered by FEX-Emu and LGPL-2.1+ Wine, tuned for iOS 16 KB pages, Jetsam memory ceilings, and 5.1 Apple Spatial Audio WASAPI mixing.',
          metrics: ['LGPL-2.1+ Wine', 'ARM64EC JIT', '5.1 Spatial Audio'],
        },
        {
          tag: 'MacLab Runtime',
          title: 'Apple Silicon macOS Games on iOS',
          description:
            'Run native macOS Mach-O games directly on iPad & iPhone with adapted Tolkara AppKit/Metal shims and an iOS ARM64 Unity Mono interpreter with full Boehm GC root scanning.',
          metrics: ['Mach-O Loader', 'Unity Mono iOS', 'Zero Patch Drift'],
        },
        {
          tag: 'Clean Governance',
          title: 'Optional Multi-Repo Checkout',
          description:
            'Contributors working on SwiftUI or deployment need zero C++ clones. Pull only the runtime forks you touch via scripts/sync.py with full SHA-256 & license drift checks in CI.',
          metrics: ['14 Active Repos', 'GPL-3.0 + Legal/', 'CI Verified'],
        },
      ],
      reposTitle: 'GeekerwanLab Ecosystem',
      reposLead: 'Clone the main app lightly or pull individual subsystem forks on demand.',
      syncTitle: 'Quick Developer Sync',
      syncCopy: 'Copy',
      copied: 'Copied',
      repos: [
        {
          name: 'GLaDiOS',
          group: 'Main App',
          license: 'GPL-3.0',
          summary: 'SwiftUI app, Core logic, deploy skill, deps.lock.json & centralized legal/',
          url: 'https://github.com/GeekerwanLab/GLaDiOS',
        },
        {
          name: 'bcd-games',
          group: 'Windows RT',
          license: 'GPL-3.0',
          summary: 'Runtime host, madeira-d3d12, MadeiraDock, SwiftSteam & MetalFX/XeSS bridge',
          url: 'https://github.com/GeekerwanLab/bcd-games',
        },
        {
          name: 'wine',
          group: 'Windows RT',
          license: 'LGPL-2.1+',
          summary: 'Official fork of wine-mirror/wine with iOS ARM64EC, WoW64 & WASAPI',
          url: 'https://github.com/GeekerwanLab/wine',
        },
        {
          name: 'fex',
          group: 'Windows RT',
          license: 'MIT / GPL-3.0+',
          summary: 'Official fork of FEX-Emu/FEX for iOS ARM64EC & WoW64 execution',
          url: 'https://github.com/GeekerwanLab/fex',
        },
        {
          name: 'dxmt',
          group: 'Graphics',
          license: 'MIT / LGPL / GPL',
          summary: 'Official fork of 3Shain/dxmt with D3D11/D3D9 & Metal 3/4 optimizations',
          url: 'https://github.com/GeekerwanLab/dxmt',
        },
        {
          name: 'mesa-kosmickrisp',
          group: 'Graphics',
          license: 'MIT',
          summary: 'KosmicKrisp Vulkan-on-Metal tracking GitLab Mesa with atomic patches 0001–0053',
          url: 'https://github.com/GeekerwanLab/mesa-kosmickrisp',
        },
        {
          name: 'moltenvk',
          group: 'Graphics',
          license: 'Apache-2.0',
          summary: 'Official fork of KhronosGroup/MoltenVK with iOS build & tessellation patches',
          url: 'https://github.com/GeekerwanLab/moltenvk',
        },
        {
          name: 'tolkara',
          group: 'MacLab',
          license: 'MIT',
          summary: 'Official fork of tolkara/tolkara with GLaDiOS MacLab & BG3/Unity adapters',
          url: 'https://github.com/GeekerwanLab/tolkara',
        },
        {
          name: 'unity-mono',
          group: 'MacLab',
          license: 'MIT / LGPL',
          summary: 'Official fork of Unity-Technologies/mono with iOS ARM64 interpreter & GC roots',
          url: 'https://github.com/GeekerwanLab/unity-mono',
        },
      ],
    },
    install: {
      eyebrow: 'Agent-First Deployment',
      title: 'Copy one prompt. Let your Coding Agent handle the rest.',
      lead: 'No manual downloads or OS switching. Connect your iPhone or iPad to your Mac or Windows PC, pick your Apple account type below, and paste the prompt to a local Coding Agent.',
      flowSteps: [
        {
          num: '01',
          title: 'Connect & Unlock Device',
          desc: 'Plug your iPhone or iPad into your Mac or Windows PC via USB and trust the computer.',
        },
        {
          num: '02',
          title: 'Pick Your Apple Account',
          desc: 'Choose Personal Apple ID or Apple Developer Account and copy the prompt.',
        },
        {
          num: '03',
          title: 'Paste to Coding Agent',
          desc: 'Your Agent auto-detects macOS/Windows, fetches & SHA-256 verifies the latest build, signs, and verifies.',
        },
      ],
      accountPickerLabel: 'Select Apple Account Type',
      copyPromptPrimary: 'Copy Install Prompt',
      copyPromptShort: 'Copy Prompt',
      copied: 'Copied to clipboard',
      viewAgentsDoc: 'View AGENTS.md',
      agentsUrlLabel: 'Agent Deployment Spec',
      utilitiesTitle: 'Already installed GLaDiOS?',
      utilities: [
        {
          id: 'repair-memory',
          summary: 'Only repair "Increased Memory Limit" entitlement',
          description:
            'Read-only inspection first; keeps your existing build, team, bundle ID, saves, and pairing without uninstalling.',
          promptTemplate:
            'Follow {AGENTS_URL} to inspect and repair the "Increased Memory Limit" entitlement on my installed GLaDiOS.\n' +
            'Run a read-only check first; if already granted, verify only without re-signing.\n' +
            'Preserve the existing build version, signing tool, team, bundle ID, saves, pairing, both helper extensions, and current entitlements — do not uninstall.\n' +
            'Ask for confirmation after verifying backups before any profile refresh or overwrite, then verify runtime.memoryLimit=true.',
        },
        {
          id: 'jit-only',
          summary: 'Only troubleshoot Local JIT, Pairing, or VPN',
          description:
            'Skips IPA download and signing completely. Covers built-in VPN, AmneziaWG, WireGuard loopback, and LocalDevVPN.',
          promptTemplate:
            'Follow {AGENTS_URL} to troubleshoot local JIT for my installed GLaDiOS only.\n' +
            'Skip downloading, re-signing, or reinstalling. Preserve my existing installation, pairing, and VPN.\n' +
            'Guide me via the on-device UI first, and ask for my permission before reading any local diagnostics.',
        },
      ],
      checklistTitle: 'What Your Agent Handles & Verifies',
      checklist: [
        'Auto-detects macOS vs Windows and fetches the latest release from GitHub (no login required)',
        'Verifies SHA-256 against SHA256SUMS and unpacks the matching bundled gladios-deploy skill',
        'Requests Increased Memory Limit on first signing while keeping both JIT & Memory helpers',
        'Verifies runtime.memoryLimit=true via receipt or Settings › About GLaDiOS › Installation Check',
        'Keeps Apple login, 2FA, Keychain approvals, device trust, and pairing strictly on your machine',
      ],
      manualTitle: 'Prefer manual files or inspection?',
      manualNote:
        'You can inspect the full Agent specification or download raw unsigned releases directly from GitHub.',
      releasesBtn: 'GitHub Releases',
      agentsBtn: 'Read AGENTS.md',
      accounts: [
        {
          id: 'personal',
          label: 'Personal Apple ID',
          badge: 'Free · 7-Day',
          subtitle: 'No paid membership required. Renew every 7 days with the same Apple ID.',
          highlights: [
            'Increased Memory Limit on first sign',
            'macOS & Windows auto-detected',
            'AmneziaWG / WireGuard JIT loopback',
          ],
          promptTitle: 'Coding Agent Prompt · Personal Apple ID',
          promptTemplate:
            'Follow {AGENTS_URL} to sign and install or update the latest GLaDiOS onto my connected iOS device.\n' +
            'Auto-detect my OS (macOS or Windows), download the matching latest release asset, and verify its SHA-256.\n' +
            'For a fresh install, sign with my Personal Apple ID (Personal Team); for an upgrade or renewal, preserve the existing team.\n' +
            'Request and retain the Increased Memory Limit entitlement on the main app on first signing, and keep both helper extensions.\n' +
            'Preserve existing games, saves, settings, pairing, and permissions. I will complete login, keychain, and device trust locally.\n' +
            'After install, verify both helpers and startup receipt runtime.memoryLimit=true. Do not downgrade memory entitlements without my explicit consent.',
          note: 'Works with any free Apple ID on macOS (Xcode Personal Team) or Windows (trusted signer supporting Increased Memory Limit). Never share passwords, 2FA codes, or pairing files with any agent.',
        },
        {
          id: 'developer',
          label: 'Apple Developer Account',
          badge: 'Paid · 1-Year',
          subtitle: 'For Apple Developer Program members. Up to 1-year validity & built-in JIT VPN.',
          highlights: [
            'Increased Memory Limit + Extended VA',
            'Built-in one-tap JIT packet tunnel',
            'macOS & Windows auto-detected',
          ],
          promptTitle: 'Coding Agent Prompt · Apple Developer Account',
          promptTemplate:
            'Follow {AGENTS_URL} to sign and install or update the latest GLaDiOS onto my connected iOS device.\n' +
            'Auto-detect my OS (macOS or Windows), download the matching latest release asset, and verify its SHA-256.\n' +
            'For a fresh install, sign with my paid Apple Developer Program team; for an upgrade or renewal, preserve the existing team.\n' +
            'Request and retain the Increased Memory Limit entitlement on the main app on first signing, keep both helper extensions, and retain eligible developer capabilities.\n' +
            'Preserve existing games, saves, settings, pairing, and permissions. I will complete login, keychain, and device trust locally.\n' +
            'After install, verify both helpers and startup receipt runtime.memoryLimit=true. Do not downgrade memory entitlements without my explicit consent.',
          note: 'Once Network Extension entitlements and pairing are approved, GLaDiOS activates JIT automatically via its built-in VPN tunnel. Never share passwords, private keys, or pairing files.',
        },
      ],
    },
    skill: {
      eyebrow: 'Agent Performance Diagnostics',
      title: 'Emulator Performance Triage Skill',
      lead: 'Give your Coding Agent a structured, evidence-driven runbook for debugging low FPS, 1% low stutter, shader compilation stalls, CPU/GPU bubbles, and Jetsam OOM across GLaDiOS, Wine/DXMT, FEX, KosmicKrisp, and other compatibility layers.',
      badge: 'AGENT SKILL · ZIP ARCHIVE',
      downloadBtn: 'Download emulator-perf-triage.zip',
      copyPromptBtn: 'Copy Agent Install Prompt',
      copySha: 'Copy SHA-256',
      copied: 'Copied',
      sizeLabel: 'Package Size',
      shaLabel: 'SHA-256 Digest',
      includesTitle: 'Included Runbooks (7 Markdown Modules)',
      includes: [
        { file: 'SKILL.md', desc: 'Top-down decision flow: baseline → profiler capture → perturbation → A/B verification' },
        { file: 'references/cpu-subsystems.md', desc: 'JIT/FEX/Box64 codegen, TSO/SMC hazards, syscall/thunk & lock contention' },
        { file: 'references/gpu-subsystems.md', desc: 'DXMT/D3D12/KosmicKrisp/MoltenVK command encoding, PSO compilation & TBDR' },
        { file: 'references/sync-io-memory.md', desc: 'CPU-GPU bubbles, frame pacing, page faults, thermal throttling & Jetsam OOM' },
        { file: 'references/diff-analysis.md', desc: 'Bad vs known-good environment matrix, silent fallback detection & binary search' },
        { file: 'references/profilers.md', desc: 'Symbolicated host + guest + JIT + Metal GPU timeline capture playbooks' },
        { file: 'references/stack-playbooks.md', desc: 'Platform-specific playbooks for iOS/macOS, Android Winlator & Linux Proton' },
      ],
      agentPromptTitle: 'One-Click Coding Agent Install Prompt',
      agentPromptTemplate:
        'Please install the "emulator-perf-triage" debugging skill for me:\n' +
        '1. Download {URL} to a temporary directory.\n' +
        '2. Verify its SHA-256 matches {SHA256} (abort if mismatched).\n' +
        '3. Extract the archive into my agent skills directory (e.g., .agents/skills/ in the current workspace, or your global skills directory if none exists) so emulator-perf-triage/SKILL.md and references/*.md are available.\n' +
        '4. Remove the temporary zip file and confirm the skill is installed and ready to use.',
      quickstartTitle: 'Manual Shell Install',
      quickstartCmdTemplate:
        'curl -fLO "{URL}" && echo "{SHA256}  emulator-perf-triage.zip" | shasum -a 256 -c - && unzip -o emulator-perf-triage.zip -d .agents/skills/',
      copyCmd: 'Copy Command',
    },
    footer: {
      orgDesc: 'Open-source iOS & iPadOS desktop game runtime ecosystem by GeekerwanLab.',
      licenseNote: 'Licensed under GNU GPL v3.0 with GPL-3.0 §7 exceptions & centralized third-party notices.',
      attribution: 'Includes work from BCD by thebcd69 (https://github.com/thebcd69/bcd-games).',
      linksTitle: 'Project',
      legalTitle: 'Governance & Legal',
    },
  },
  zh: {
    nav: {
      architecture: '技术架构',
      install: 'Agent 安装',
      skill: 'Agent 调优技能',
      github: 'GitHub',
    },
    hero: {
      eyebrow: '开源项目 · iOS & iPadOS · GeekerwanLab',
      subtitle: 'Games Launcher and Desktop games on iOS',
      description:
        '在 iPad 和 iPhone 上管理 Steam 游戏库，基于 Metal 3/4 与 ARM64EC JIT 本地运行 64 位 Windows 桌面游戏，并通过 MacLab 启动 Apple 芯片版原生 Mac 游戏。',
      primaryCta: '用 Agent 一键安装',
      secondaryCta: '前往 GitHub 仓库',
      skillCta: '下载 Agent 调试 Skill',
      telemetry: [
        { label: '图形转译', value: 'DXMT · D3D12 · KosmicKrisp' },
        { label: '指令执行', value: 'FEX-Emu ARM64EC + Wine' },
        { label: '超分与插帧', value: 'MetalFX · DLSS / XeSS 桥接' },
        { label: '原生 Mac', value: 'MacLab · Tolkara + Mono' },
      ],
    },
    architecture: {
      eyebrow: '模块化多仓架构',
      title: '像桌面级图形栈一样构建，专为 Apple Silicon 精调。',
      lead: '所有外部运行时与图形层均在 GeekerwanLab 组织下以独立上游 Fork 维护，由主仓 deps.lock.json 精确锁版，兼顾轻量开发、可复现构建与上游回馈能力。',
      cards: [
        {
          tag: '图形转译层',
          title: 'D3D12、DXMT 与 KosmicKrisp on Metal',
          description:
            '默认优化 Metal 3 管线并提供实验性 Metal 4 开关，支持 MetalFX 自动时域超分（优先 DLSS，自动备用 XeSS）以及全量 SHA-256 校验的 53 项 KosmicKrisp 补丁。',
          metrics: ['Metal 3 / 4', 'HDR10 BT.2020', '帧生成插帧'],
        },
        {
          tag: 'Windows 运行时',
          title: 'ARM64EC + WoW64 FEX 与 Wine',
          description:
            '基于 FEX-Emu 与 LGPL-2.1+ Wine 提供低开销 x86-64/x86 转译，深度适配 iOS 16 KB 内存页、Jetsam 内存上限治理与 5.1 Apple 空间音频 WASAPI 混音。',
          metrics: ['LGPL-2.1+ Wine', 'ARM64EC JIT', '5.1 空间音频'],
        },
        {
          tag: 'MacLab 原生运行',
          title: '在 iOS 上启动 Apple 芯片版 Mac 游戏',
          description:
            '通过适配后的 Tolkara AppKit/Metal 垫片与 iOS ARM64 Unity Mono 解释器（含完整 Boehm GC 根扫描），在 iPad/iPhone 直接加载运行原生 macOS 游戏。',
          metrics: ['Mach-O 加载器', 'Unity Mono iOS', '零补丁漂移'],
        },
        {
          tag: '工程与合规治理',
          title: '按角色可选拉取，全链路 CI 门禁',
          description:
            '只改 SwiftUI 界面或部署工具无需拉取任何 C++ 源码；通过 scripts/sync.py 按需浅克隆对应子系统仓，CI 自动核验锁文件、许可证与隐私红线。',
          metrics: ['14 个活跃仓', 'GPL-3.0 + legal/', '双平台 CI 全绿'],
        },
      ],
      reposTitle: 'GeekerwanLab 组织仓库总览',
      reposLead: '克隆主仓即可轻量化开发，按需拉取任意底层 Fork 仓。',
      syncTitle: '开发者按需拉取命令',
      syncCopy: '复制',
      copied: '已复制',
      repos: [
        {
          name: 'GLaDiOS',
          group: '主仓',
          license: 'GPL-3.0',
          summary: 'SwiftUI 应用、Core 核心逻辑、部署技能、deps.lock.json 与集中式 legal/',
          url: 'https://github.com/GeekerwanLab/GLaDiOS',
        },
        {
          name: 'bcd-games',
          group: 'Windows 运行时',
          license: 'GPL-3.0',
          summary: 'Madeira 运行时壳、madeira-d3d12、MadeiraDock、SwiftSteam 与超分桥接',
          url: 'https://github.com/GeekerwanLab/bcd-games',
        },
        {
          name: 'wine',
          group: 'Windows 运行时',
          license: 'LGPL-2.1+',
          summary: 'wine-mirror/wine 官方 Fork，含 iOS ARM64EC、WoW64 与 WASAPI 适配',
          url: 'https://github.com/GeekerwanLab/wine',
        },
        {
          name: 'fex',
          group: 'Windows 运行时',
          license: 'MIT / GPL-3.0+',
          summary: 'FEX-Emu/FEX 官方 Fork，适配 iOS ARM64EC 与 WoW64 JIT 执行',
          url: 'https://github.com/GeekerwanLab/fex',
        },
        {
          name: 'dxmt',
          group: '图形栈',
          license: 'MIT / LGPL / GPL',
          summary: '3Shain/dxmt 官方 Fork，集成 D3D11/D3D9 与 Metal 3/4 性能优化',
          url: 'https://github.com/GeekerwanLab/dxmt',
        },
        {
          name: 'mesa-kosmickrisp',
          group: '图形栈',
          license: 'MIT',
          summary: '跟踪 GitLab Mesa 上游，以原子提交托管 KosmicKrisp 0001–0053 补丁',
          url: 'https://github.com/GeekerwanLab/mesa-kosmickrisp',
        },
        {
          name: 'moltenvk',
          group: '图形栈',
          license: 'Apache-2.0',
          summary: 'KhronosGroup/MoltenVK 官方 Fork，含 iOS 构建与曲面细分补丁',
          url: 'https://github.com/GeekerwanLab/moltenvk',
        },
        {
          name: 'tolkara',
          group: 'MacLab',
          license: 'MIT',
          summary: 'tolkara/tolkara 官方 Fork，完整内置 GLaDiOS MacLab 与 BG3/Unity 适配',
          url: 'https://github.com/GeekerwanLab/tolkara',
        },
        {
          name: 'unity-mono',
          group: 'MacLab',
          license: 'MIT / LGPL',
          summary: 'Unity-Technologies/mono 官方 Fork，含 iOS ARM64 解释器与 Boehm GC 根扫描',
          url: 'https://github.com/GeekerwanLab/unity-mono',
        },
      ],
    },
    install: {
      eyebrow: '全 Agent 自动化部署',
      title: '复制一条提示词，其余全部交给 Coding Agent。',
      lead: '无需手动区分 Windows / Mac，也无需手动下载校验文件。用数据线连接 iPhone 或 iPad，只需按你是否有 Apple 开发者账号选择下方提示词发给本机 Agent 即可。',
      flowSteps: [
        {
          num: '01',
          title: '连接并解锁设备',
          desc: '用数据线将 iPhone 或 iPad 连接到 Mac 或 Windows 电脑，并在设备上信任此电脑。',
        },
        {
          num: '02',
          title: '选择 Apple 账号类型',
          desc: '仅需区分「普通 Apple 账号」或「Apple 开发者账号」，点击复制提示词。',
        },
        {
          num: '03',
          title: '发送给本机 Coding Agent',
          desc: 'Agent 会自动识别系统、拉取并校验最新版安装包、完成签名提权与真机验收。',
        },
      ],
      accountPickerLabel: '选择你的 Apple 账号类型',
      copyPromptPrimary: '一键复制安装提示词',
      copyPromptShort: '复制提示词',
      copied: '已复制到剪贴板',
      viewAgentsDoc: '查看 AGENTS.md',
      agentsUrlLabel: 'Agent 部署规范地址',
      utilitiesTitle: '已经安装过 GLaDiOS？',
      utilities: [
        {
          id: 'repair-memory',
          summary: '仅修复「提高内存上限」授权（不卸载、保存档）',
          description:
            '先只读核对，已授权只验收；沿用原版本、原团队与应用标识，保留存档、配对与两项助手。',
          promptTemplate:
            '请按 {AGENTS_URL} 修复已安装的 GLaDiOS 的「提高内存上限」权限。\n' +
            '先只读核对，已授权只需验收。沿用原版本、签名工具、团队和应用标识，保留游戏、存档、配对、两个助手和已有权限，不要卸载。\n' +
            '需要更新授权或覆盖安装时，先确认备份并征得我同意。完成后回读验证 runtime.memoryLimit=true。',
        },
        {
          id: 'jit-only',
          summary: '仅排查本机 JIT、配对或 VPN（不下载、不重签）',
          description:
            '跳过选包与签名，直接排查内置 VPN、国区 AmneziaWG、WireGuard 环回或 LocalDevVPN。',
          promptTemplate:
            '请按 {AGENTS_URL} 只排查我已安装的 GLaDiOS 本机 JIT。\n' +
            '跳过下载、重签与重装，保留现有安装、配对和 VPN。\n' +
            '先按界面指导排查，读取本机诊断前请先征得我同意。',
        },
      ],
      checklistTitle: 'Agent 自动代劳与必查验收',
      checklist: [
        '自动判断 macOS / Windows，从 GitHub 公开拉取对应平台最新版（无需登录 GitHub）',
        '严格比对 SHA256SUMS 校验和，自动解包并执行同版内置 gladios-deploy 技能',
        '首次签名即为主程序申请「提高内存上限」，完整保留 JIT 助手与内存助手',
        '自动回读或引导通过「设置 › 关于 GLaDiOS › 安装自检」确认 memoryLimit=true',
        'Apple 登录、验证码、钥匙串授权、设备信任与配对文件始终留在你本机，不交给 Agent',
      ],
      manualTitle: '需要手动下载或查阅部署规范？',
      manualNote:
        '你可以直接阅读面向 Agent 的完整部署规范，或前往 GitHub Releases 获取未签名的原始发布包。',
      releasesBtn: '前往 GitHub Releases',
      agentsBtn: '查看 AGENTS.md',
      accounts: [
        {
          id: 'personal',
          label: '普通 Apple 账号',
          badge: '免费 · 7 天续签',
          subtitle: '无需购买付费开发者会员，到期前用同一账号续签即可。',
          highlights: [
            '首次签名即可申请提高内存上限',
            '自动适配 Mac 与 Windows',
            '国区可用 AmneziaWG / WireGuard 环回 JIT',
          ],
          promptTitle: 'Coding Agent 提示词 · 普通 Apple 账号',
          promptTemplate:
            '请按 {AGENTS_URL} 帮我自签并安装或更新最新版 GLaDiOS。\n' +
            '自动判断我的电脑系统（macOS 或 Windows），拉取对应平台最新版安装包并严格校验 SHA-256。\n' +
            '新装请用普通 Apple 账号（Personal Team）签名，更新或续签沿用原团队。\n' +
            '首次签名即为主程序申请并保留「提高内存上限」，并保留 JIT 助手和内存助手。\n' +
            '保留现有游戏、存档、设置、配对和已有权限。登录、钥匙串授权与设备信任由我本机完成。\n' +
            '装完核对两个助手和启动回执 runtime.memoryLimit=true。未授权请协助修复，未经我同意不要降权安装。',
          note: '任意免费 Apple 账号均适用（Mac 走 Xcode Personal Team，Windows 走支持提高内存上限的可信签名工具）。切勿把密码、验证码或配对文件发给 Agent。',
        },
        {
          id: 'developer',
          label: 'Apple 开发者账号',
          badge: '付费 · 1 年有效',
          subtitle: '适用于已加入 Apple Developer Program 的账号，支持内置一键 JIT 通道。',
          highlights: [
            '提高内存上限 + 扩展虚拟地址空间',
            '获批后支持内置 VPN 一键开启 JIT',
            '自动适配 Mac 与 Windows',
          ],
          promptTitle: 'Coding Agent 提示词 · Apple 开发者账号',
          promptTemplate:
            '请按 {AGENTS_URL} 帮我自签并安装或更新最新版 GLaDiOS。\n' +
            '自动判断我的电脑系统（macOS 或 Windows），拉取对应平台最新版安装包并严格校验 SHA-256。\n' +
            '新装请用我的付费 Apple 开发者团队签名，更新或续签沿用原团队。\n' +
            '首次签名即为主程序申请并保留「提高内存上限」，保留两个助手并按实际授权保留开发者扩展能力。\n' +
            '保留现有游戏、存档、设置、配对和已有权限。登录、钥匙串授权与设备信任由我本机完成。\n' +
            '装完核对两个助手和启动回执 runtime.memoryLimit=true。未授权请协助修复，未经我同意不要降权安装。',
          note: '主程序与网络扩展获批并完成首次配对后，启动游戏即可通过内置通道自动开启 JIT。切勿向任何第三方提供密码、私钥或配对文件。',
        },
      ],
    },
    skill: {
      eyebrow: 'Agent 性能调优与排障技能包',
      title: 'Emulator Performance Triage Skill',
      lead: '为你的 Coding Agent 装备一套自顶向下、证据驱动的模拟器与兼容层性能排查手册，专治低帧率、1% Low 抖动、着色器编译卡顿、CPU/GPU 气泡与 Jetsam 闪退。',
      badge: 'AGENT SKILL · ZIP 技能包',
      downloadBtn: '下载 emulator-perf-triage.zip',
      copyPromptBtn: '一键复制给 Agent 自动安装',
      copySha: '复制 SHA-256',
      copied: '已复制',
      sizeLabel: '压缩包大小',
      shaLabel: 'SHA-256 校验值',
      includesTitle: '内置排查手册（共 7 个模块）',
      includes: [
        { file: 'SKILL.md', desc: '自顶向下决策流：建基线 → 符号化采样 → 扰动切分 → 单变量 A/B 验证' },
        { file: 'references/cpu-subsystems.md', desc: 'JIT/FEX/Box64 代码生成、TSO/SMC 热点、Thunk/Syscall 与锁竞争定位' },
        { file: 'references/gpu-subsystems.md', desc: 'DXMT/D3D12/KosmicKrisp/MoltenVK 命令编码、PSO 编译与 TBDR 管线优化' },
        { file: 'references/sync-io-memory.md', desc: 'CPU-GPU 气泡、帧步调、缺页中断、温控降频与 Jetsam OOM 排查' },
        { file: 'references/diff-analysis.md', desc: 'Bad vs Known-Good 对照矩阵、静默回退核查与二分定位方法' },
        { file: 'references/profilers.md', desc: 'Host + Guest + JIT + Metal GPU 时间线可符号化 Profile 采集指南' },
        { file: 'references/stack-playbooks.md', desc: '覆盖 iOS/macOS、Android Winlator 与 Linux Proton 的分栈实操剧本' },
      ],
      agentPromptTitle: '一键复制给 Coding Agent 自动安装提示词',
      agentPromptTemplate:
        '请帮我自动下载并安装「emulator-perf-triage」性能排查 Skill：\n' +
        '1. 下载 {URL} 到临时目录。\n' +
        '2. 核对文件 SHA-256 必须等于 {SHA256}（不匹配则中止）。\n' +
        '3. 解压安装到我的 Agent 技能目录（如当前工作区的 .agents/skills/，或你的全局 skills 目录），确保 emulator-perf-triage/SKILL.md 与 references/*.md 就位。\n' +
        '4. 清理临时压缩包，并确认该 Skill 已成功安装可用。',
      quickstartTitle: '手动命令行安装',
      quickstartCmdTemplate:
        'curl -fLO "{URL}" && echo "{SHA256}  emulator-perf-triage.zip" | shasum -a 256 -c - && unzip -o emulator-perf-triage.zip -d .agents/skills/',
      copyCmd: '复制命令',
    },
    footer: {
      orgDesc: 'GeekerwanLab 开源 iOS / iPadOS 桌面游戏运行时生态。',
      licenseNote: '采用 GNU GPL v3.0 开源协议，附 GPL-3.0 §7 例外条款与集中式第三方声明。',
      attribution: 'Includes work from BCD by thebcd69 (https://github.com/thebcd69/bcd-games).',
      linksTitle: '项目入口',
      legalTitle: '治理与许可',
    },
  },
}
