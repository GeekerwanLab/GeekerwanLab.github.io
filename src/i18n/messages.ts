export type Locale = 'en' | 'zh'

export interface InstallTab {
  id: 'macos' | 'win-personal' | 'win-dev' | 'jit'
  label: string
  badge: string
  summary: string
  steps: string[]
  promptTitle?: string
  prompt?: string
  note: string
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
    checklistTitle: string
    checklist: string[]
    releasesBtn: string
    docsBtn: string
    copyPrompt: string
    copied: string
    tabs: InstallTab[]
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
      primaryCta: 'Installation Guide',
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
      eyebrow: 'Deployment & Sideloading',
      title: 'Sign, grant memory limits, and launch in minutes.',
      lead: 'Choose your host computer and Apple account type. Every workflow preserves game saves, settings, and pairing while requesting the Increased Memory Limit entitlement on first sign.',
      checklistTitle: 'Post-Install Verification',
      checklist: [
        'Open Settings › About GLaDiOS › Installation Check on device',
        'Confirm both JIT helpers are registered and active',
        'Verify startup receipt reports memoryLimit=true (do not downgrade entitlements)',
        'Keep Apple login, 2FA, keychain approvals, and pairing files strictly local',
      ],
      releasesBtn: 'GitHub Releases',
      docsBtn: 'Full Deployment Docs',
      copyPrompt: 'Copy Agent Prompt',
      copied: 'Copied to clipboard',
      tabs: [
        {
          id: 'macos',
          label: 'macOS · Xcode',
          badge: 'Recommended',
          summary: 'Connect your iPhone or iPad to a Mac with full Xcode installed. Supports both Personal Team and Apple Developer Program.',
          steps: [
            'Download the universal GLaDiOS *.ipa and matching SHA256SUMS from GeekerwanLab/GLaDiOS Releases (or build locally via python3 -B Tools/Build/device.py).',
            'Connect your device via USB and trust the computer.',
            'Run the bundled gladios-deploy skill (Tools/Deploy/gladios-deploy) via your Coding Agent or scripts/deploy.py auto.',
            'Approve Xcode registration and keychain prompts locally; verify memoryLimit=true after launch.',
          ],
          promptTitle: 'Coding Agent Prompt (macOS)',
          prompt:
            'Using Tools/Deploy/gladios-deploy in GeekerwanLab/GLaDiOS, sign and install/update GLaDiOS onto my connected iOS device. Request and preserve the Increased Memory Limit entitlement on first signing, keep existing games/saves/pairing, and verify both helpers plus memoryLimit=true after launch.',
          note: 'Both Personal Apple IDs (7-day renewal) and paid Developer Teams (1-year validity) can request Increased Memory Limit automatically via Xcode.',
        },
        {
          id: 'win-personal',
          label: 'Windows · Personal ID',
          badge: 'No Mac Needed',
          summary: 'Sign and install GLaDiOS on Windows using a free Personal Apple ID with the bundled offline HTML assistant.',
          steps: [
            'Download *.Windows.zip from Releases and extract the entire folder (do not run inside the zip).',
            'Open 1-Start-Here.Windows.html (or Tools/Deploy/gladios-deploy/Windows.html) and select GLaDiOS.ipa.',
            'Generate the signing-ready copy and sign using a tool that requests and preserves Increased Memory Limit.',
            'Configure local JIT using AmneziaWG, WireGuard loopback, or LocalDevVPN; renew every 7 days using the same Apple ID.',
          ],
          promptTitle: 'Coding Agent Prompt (Windows Personal ID)',
          prompt:
            'Follow Tools/Deploy/gladios-deploy/SKILL.md and references/windows.md to prepare, verify SHA-256, and guide signing GLaDiOS with my Personal Apple ID on Windows. Ensure Increased Memory Limit is requested and preserved, keep existing saves and pairing, and verify memoryLimit=true.',
          note: 'Never share your Apple ID password, certificate private keys, or pairing files with any third party.',
        },
        {
          id: 'win-dev',
          label: 'Windows · Developer',
          badge: '1-Year Cert',
          summary: 'Sign directly on Windows x64 using your Apple Developer Program certificate in the Current User store and provisioning profiles.',
          steps: [
            'Extract *.Windows.zip and verify the archive against SHA256SUMS.',
            'Ensure your Apple Development/Distribution certificate and matching provisioning profiles (with Increased Memory Limit) are ready.',
            'Follow Tools/Deploy/gladios-deploy/references/windows.md or run scripts/deploy.py auto.',
            'Enable the built-in JIT packet tunnel once network extension entitlements are approved and paired.',
          ],
          note: 'Paid Developer teams support the optional built-in JIT tunnel for seamless one-tap JIT activation.',
        },
        {
          id: 'jit',
          label: 'Local JIT & VPN',
          badge: 'No Re-install',
          summary: 'Already installed GLaDiOS? Troubleshoot device pairing, RSD tunnels, WireGuard loopback, AmneziaWG, or StikDebug without re-signing.',
          steps: [
            'Open Settings › JIT & VPN inside GLaDiOS and verify your pairing file is valid for the current iOS version.',
            'With Network Extension entitlement: use the built-in tunnel (connects automatically and releases once JIT is ready).',
            'Without built-in VPN: pair the built-in JIT helper with AmneziaWG or WireGuard using WireGuard Loopback.',
            'Consult Tools/Deploy/gladios-deploy/references/jit.md for step-by-step diagnostics.',
          ],
          note: 'JIT troubleshooting never requires deleting the app or touching your game library.',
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
      install: '安装指南',
      skill: 'Agent 调优技能',
      github: 'GitHub',
    },
    hero: {
      eyebrow: '开源项目 · iOS & iPadOS · GeekerwanLab',
      subtitle: 'Games Launcher and Desktop games on iOS',
      description:
        '在 iPad 和 iPhone 上管理 Steam 游戏库，基于 Metal 3/4 与 ARM64EC JIT 本地运行 64 位 Windows 桌面游戏，并通过 MacLab 启动 Apple 芯片版原生 Mac 游戏。',
      primaryCta: '安装与部署指南',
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
      eyebrow: '安装与自签部署',
      title: '几分钟内完成自签、内存提权与真机启动。',
      lead: '按你的电脑平台与 Apple 账号类型选择方案。所有路径默认保留游戏存档、设置与配对资料，并在首次签名时即申请「提高内存上限」授权。',
      checklistTitle: '安装后必查验收清单',
      checklist: [
        '在真机打开「设置 › 关于 GLaDiOS › 安装自检」',
        '确认两项 JIT 助手扩展均已正确注册并生效',
        '确认启动回执显示 memoryLimit=true（未经确认不要降权安装）',
        'Apple 登录、二次验证、钥匙串授权与配对文件始终留在用户本机',
      ],
      releasesBtn: '前往 GitHub Releases',
      docsBtn: '完整部署文档',
      copyPrompt: '复制 Agent 提示词',
      copied: '已复制到剪贴板',
      tabs: [
        {
          id: 'macos',
          label: 'macOS · Xcode',
          badge: '推荐方式',
          summary: '使用数据线将 iPhone/iPad 连接至已装完整 Xcode 的 Mac，普通 Apple 账号与付费开发者账号均适用。',
          steps: [
            '从 GeekerwanLab/GLaDiOS Releases 下载通用 *.ipa 与同版 SHA256SUMS（或按 Mac 构建指南本地编译）。',
            '用数据线连接设备并在手机上信任此电脑。',
            '让 Coding Agent 按仓内 Tools/Deploy/gladios-deploy 技能执行，或直接运行 scripts/deploy.py auto。',
            '在本机确认 Xcode 账号注册与钥匙串弹窗；装完核对两项助手与 memoryLimit=true。',
          ],
          promptTitle: 'Coding Agent 提示词（macOS）',
          prompt:
            '请按 GeekerwanLab/GLaDiOS 仓库内的 Tools/Deploy/gladios-deploy 技能，帮我自签并安装或更新最新版 GLaDiOS。首次签名即为主程序申请并保留「提高内存上限」，保留游戏、存档、设置与配对，登录与钥匙串授权由我完成，装完核对两项助手与 memoryLimit=true。',
          note: '普通个人账号（7 天续签）与付费开发者团队（1 年有效期）均可在 Mac 上通过 Xcode 自动申请提高内存上限。',
        },
        {
          id: 'win-personal',
          label: 'Windows · 普通账号',
          badge: '无需 Mac',
          summary: '在 Windows 电脑上使用免费普通 Apple 账号，配合内置离线 HTML 助手即可完成自签与提权。',
          steps: [
            '从 Releases 下载 *.Windows.zip 并右键「全部解压」（勿在压缩包内直接运行）。',
            '打开 1-Start-Here.Windows.html（或 Tools/Deploy/gladios-deploy/Windows.html），选中同目录的 GLaDiOS.ipa。',
            '生成待签副本后，使用支持申请「提高内存上限」的自签工具完成安装。',
            '国区可用 AmneziaWG，也可使用 WireGuard 环回或 LocalDevVPN 开启本机 JIT，每 7 天用同账号续签。',
          ],
          promptTitle: 'Coding Agent 提示词（Windows 普通账号）',
          prompt:
            '请按 Tools/Deploy/gladios-deploy/SKILL.md 与 references/windows.md 帮我在 Windows 上校验并准备普通 Apple 账号的 GLaDiOS 自签包。首次签名确保申请并保留「提高内存上限」，保留现有存档与配对，装完协助核对 memoryLimit=true。',
          note: '切勿向任何第三方提供 Apple ID 密码、证书私钥或设备配对文件。',
        },
        {
          id: 'win-dev',
          label: 'Windows · 开发者证书',
          badge: '一年有效',
          summary: '在 Windows x64 上直接使用当前用户证书库中的 Apple 开发者证书与描述文件完成签名。',
          steps: [
            '解压 *.Windows.zip 并用同版 SHA256SUMS 完成完整性校验。',
            '准备包含「提高内存上限」与网络扩展授权的 Apple 描述文件与证书。',
            '参考 Tools/Deploy/gladios-deploy/references/windows.md 或运行 scripts/deploy.py auto。',
            '内置通道获批并完成配对后，即可在 GLaDiOS 内一键启用 JIT。',
          ],
          note: '付费 Apple Developer Program 团队支持内置 JIT 通道，启动游戏时自动连接并在就绪后释放。',
        },
        {
          id: 'jit',
          label: '本机 JIT 与 VPN 排障',
          badge: '无需重装',
          summary: '已装好 GLaDiOS，只想排查配对文件、RSD 通道、AmneziaWG、WireGuard 或 StikDebug？直接走专项排障。',
          steps: [
            '在 GLaDiOS 内打开「设置 › JIT 与 VPN」，确认配对文件与当前 iOS 系统版本匹配。',
            '具备网络扩展授权时优先使用内置通道；无内置 VPN 授权时，用「内置」JIT 助手配合 AmneziaWG / WireGuard 环回连接。',
            '查阅 Tools/Deploy/gladios-deploy/references/jit.md 获取逐步排查与验证命令。',
            '排障过程不会触碰游戏目录或存档数据。',
          ],
          note: '排查本机 JIT 与 VPN 问题无需卸载重装，也不会清除现有配对与存档。',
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
