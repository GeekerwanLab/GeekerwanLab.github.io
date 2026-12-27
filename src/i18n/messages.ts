import { computed } from 'vue'
import { zh, agents, site, skill, skillHash } from '../site'

export const codingAgents = [
  { name: 'Codex', url: 'https://openai.com/codex/' },
  { name: 'Antigravity', url: 'https://antigravity.google/' },
  { name: 'Kimi Code', url: 'https://www.kimi.com/code' },
  { name: 'DeepSeek Harness', url: 'https://www.deepseek.com/harness/' },
]
const agentExamples = codingAgents.slice(0, 3).map((agent) => agent.name)

const chinese = {
  requirements: 'iOS / iPadOS 18 起可安装，内置 JIT 助手需要 26 或更高版本。',
  steps: [
    ['连接设备', '用数据线把 iPhone 或 iPad 接到 Mac 或 Windows 电脑，解锁后点「信任」。'],
    [
      '把指令发给电脑上的 AI Agent',
      '打开 ',
      agentExamples.join('、'),
      ' 等 Agent 客户端，确认能联网并运行本机命令，再粘贴指令并发送。',
    ],
    ['在设备上完成授权', '按提示登录 Apple 账号、确认系统授权。装好后，Agent 会帮你检查两个助手和内存权限。'],
  ],
  mac: [
    '下载并校验 IPA。在 Mac 上安装完整的 Xcode，在「设置 › Apple Accounts」登录。',
    '按 Mac 安装指南，用包里的工具签名并安装。保留 JIT 助手和内存助手，为主程序申请「提高内存上限」。',
  ],
  windows: [
    '下载并校验整合包，右键选「全部解压」。里面已包含 IPA。',
    '打开 1-Start-Here.Windows.html，选同目录的 GLaDiOS.ipa，按页面提示生成待签文件。',
    '用签名工具安装待签文件。首次安装可用 AltStore Classic 2.2 或更高版本，保留两个助手和「提高内存上限」。',
  ],
  check: '装好后，打开 GLaDiOS 的「设置 › 关于 GLaDiOS › 安装自检」，确认两个助手和内存权限，再设置 JIT。',
  agent: '无需手动下载或敲命令。AI Agent 会识别电脑系统，下载并校验安装包，带你完成签名和安装。',
  privacy: '密码、验证码和配对文件只留在本机，不要发给 Agent。',
  capabilities: '内置 VPN 和扩展虚拟地址空间需获得相应的签名授权。首次开启本机 JIT 前需完成配对。',
  accounts: [
    [
      '普通 Apple 账号',
      '标准免费账号，每 7 天续签一次。需用 WireGuard / AmneziaWG 等建立本机 VPN 环回开启 JIT。',
    ],
    [
      'Apple 开发者账号',
      '开发者计划会员，签名最长一年，内置 VPN 一键开启 JIT，可扩展虚拟地址空间。',
    ],
    ['更新或续签', '沿用原签名，保留游戏和存档。'],
  ],
  updatePrompt: (renew: boolean) =>
    `请按 ${agents} 帮我${renew ? '续签已安装的 GLaDiOS，只续签当前版本，不升级' : '把已安装的 GLaDiOS 更新到最新正式版'}。先只读核对原版本和签名身份，再根据电脑系统选对应安装包，校验 SHA-256 并使用同版工具。
保留原账号、团队、应用标识、钥匙串、签名渠道、游戏、存档、配对和权限。不要卸载、换团队或降低权限。覆盖前核实游戏已退出、下载和同步已结束、备份可恢复，并先征得我同意。
登录和系统授权由我在本机完成。装完核对 JIT 助手、内存助手和启动回执 runtime.memoryLimit=true，分开报告安装、自检和 JIT 结果。`,
  installPrompt: (paid: boolean) =>
    `请按 ${agents} 帮我自签并安装或更新最新版 GLaDiOS。先检查是否已有 GLaDiOS，包括旧版安装。自动判断电脑系统是 macOS 还是 Windows，下载对应的安装包并严格校验 SHA-256。
新装请用${paid ? '我的 Apple 开发者账号（Apple Developer Program 付费团队），按实际授权保留开发者能力' : '我的普通 Apple 账号（标准免费账号，Personal Team）'}。更新或续签沿用原签名工具、团队和应用标识，先核实备份和游戏退出状态，不要卸载。
首次签名为主程序申请并保留「提高内存上限」。保留 JIT 助手、内存助手、游戏、存档、设置、配对和已有权限。
注册设备、申请标识或更新授权前请先征得我同意。登录、钥匙串授权和设备信任由我在本机完成。
装完核对两个助手和启动回执 runtime.memoryLimit=true。未授权请协助修复，未经我同意不要降低权限。`,
  jitPrompt: `请按 ${agents} 只排查我已安装的 GLaDiOS 的本机 JIT、配对或 VPN。
跳过下载、重签与重装，保留现有安装、配对和 VPN。先按界面指导排查，读取本机诊断前请先征得我同意。`,
  memoryPrompt: `请按 ${agents} 修复已安装的 GLaDiOS 的「提高内存上限」权限。
先只读核对，已授权只需验证。沿用原版本、签名工具、团队和应用标识，保留游戏、存档、配对、两个助手和已有权限，不要卸载。
需要更新授权或覆盖安装时，先确认备份并征得我同意。完成后回读验证 runtime.memoryLimit=true。`,
  skillPrompt: `请帮我安装 emulator-perf-triage 性能排查技能。将 ${site + skill} 下载到临时目录。
核对 SHA-256 必须等于 ${skillHash}，不匹配就停止。
把校验通过的压缩包解压到当前项目的 .agents/skills/ 中，不要覆盖已有文件。确认 emulator-perf-triage/SKILL.md 与 references/*.md 就位后，清理临时压缩包。`,
}

const english: typeof chinese = {
  requirements: 'Requires iOS or iPadOS 18 or later. Built-in JIT requires 26 or later.',
  steps: [
    ['Connect your device', 'Plug your iPhone or iPad into a Mac or Windows PC via USB. Unlock it and tap Trust.'],
    [
      'Send the prompt to a local AI agent',
      'Open an agent client such as ',
      new Intl.ListFormat('en', { type: 'disjunction' }).format(agentExamples),
      '. Make sure it has internet and terminal access, then paste and send the prompt.',
    ],
    [
      'Approve requests yourself',
      'Sign in to Apple and approve system prompts locally. The agent will check both helpers and memory access after installation.',
    ],
  ],
  mac: [
    'Download and verify the IPA. Install the full version of Xcode and sign in under Settings › Apple Accounts.',
    'Follow the Mac guide to sign and install with the tools inside the IPA. Keep the JIT and Memory helpers and request Increased Memory Limit for the main app.',
  ],
  windows: [
    'Download and verify the Windows kit. Right-click it and choose Extract All. The IPA is included.',
    'Open 1-Start-Here.Windows.html, select GLaDiOS.ipa in the same folder and follow the steps to prepare it for signing.',
    'Sign and install the prepared file. For a new install you can use AltStore Classic 2.2 or later. Keep both helpers and Increased Memory Limit.',
  ],
  check:
    'In GLaDiOS, open Settings › About GLaDiOS › Installation Check. Check both helpers and Increased Memory Limit, then set up JIT.',
  agent:
    'Skip manual downloads and terminal commands. An AI agent finds and verifies the right package, then helps you sign and install it.',
  privacy: 'Keep passwords, verification codes and pairing files on your device. Never send them to the agent.',
  capabilities: 'The built-in VPN and Extended Virtual Addressing require signing entitlements. Pair your device before enabling local JIT for the first time.',
  accounts: [
    [
      'Personal Apple Account',
      'Free. Renew every 7 days. JIT needs a local VPN loopback via WireGuard or AmneziaWG.',
    ],
    [
      'Apple Developer Account',
      'Members can sign for up to a year, enable JIT with one tap via the built-in VPN and use Extended Virtual Addressing.',
    ],
    ['Update or renew', 'Keep your games and saves.'],
  ],
  updatePrompt: (renew: boolean) =>
    `Follow ${agents} to ${renew ? 'renew my existing GLaDiOS installation without upgrading. Keep the same build' : 'update my existing GLaDiOS installation to the latest stable version'}. Check the installed version and signing identity read-only. Choose the matching package for my computer, verify SHA-256 and use its bundled tools.
Preserve the original account, signing tool, team, bundle ID, keychain, games, saves, pairing and permissions. Never uninstall, switch teams or reduce permissions. Confirm games are closed, downloads and sync have finished and backups can be restored. Ask before overwriting.
I will sign in and authorize locally. Verify both the JIT and Memory helpers and runtime.memoryLimit=true on the startup receipt. Report installation, checks and JIT separately.`,
  installPrompt: (paid: boolean) =>
    `Follow ${agents} to sign and install or update the latest GLaDiOS. First check for existing installations, including earlier versions of GLaDiOS. Detect macOS or Windows, fetch the matching release and verify its SHA-256.
For a new install, use my ${paid ? 'Apple Developer Account (paid Apple Developer Program team) and keep eligible developer capabilities' : 'free Apple Account (Personal Team)'}. For updates and renewals, preserve the original signer, team and bundle ID. Confirm my saves are backed up and games closed. Do not uninstall.
Request and retain Increased Memory Limit for the main app at first signing. Keep both the JIT and Memory helpers, games, saves, settings, pairing and existing permissions.
Ask before registering devices, creating IDs or refreshing profiles. I will handle sign-in, Keychain approvals and device trust locally.
Verify both helpers and runtime.memoryLimit=true on the startup receipt. Help me repair missing entitlements. Never downgrade without my explicit consent.`,
  jitPrompt: `Follow ${agents} to troubleshoot only local JIT, pairing or VPN on my existing GLaDiOS installation.
Skip downloads, re-signing and reinstallation. Preserve my installation, pairing and VPN. Guide me through the device UI first and ask before reading local diagnostics.`,
  memoryPrompt: `Follow ${agents} to inspect and repair only Increased Memory Limit on my installed GLaDiOS.
Check read-only first. If granted, verify without re-signing. Keep the same build, signer, team, bundle ID, saves, games, pairing, both helpers and existing entitlements. Do not uninstall.
Confirm backups and get my consent before refreshing profiles or overwriting anything. Verify runtime.memoryLimit=true after repair.`,
  skillPrompt: `Please install the emulator-perf-triage debugging skill. Download ${site + skill} to a temporary directory.
Verify that its SHA-256 matches ${skillHash}. Stop on any mismatch.
Extract into this project's .agents/skills/ without overwriting existing files. Confirm emulator-perf-triage/SKILL.md and references/*.md are available and remove the temporary archive.`,
}

export const text = computed(() => (zh.value ? chinese : english))
