import { repo, site, skill, skillHash, zh } from '../site'

// Keep the useful instructions in the clipboard, even if an agent can't read the website.
export function developmentPrompt(task: string) {
  return zh.value
    ? `请在 ${repo} 的源码上协助开发 GLaDiOS。先读项目 AGENTS.md 和 Docs/改名与兼容.md，参考 ${site}DEVELOPMENT.md。
${task || '请先准备开发环境，概述源码结构和本机可运行的测试，再问我想改什么。'}
优先复用本地检出，先核对远端、主线和未提交改动。缺少源码时克隆到新目录。保护现有工作，只获取任务需要的依赖。
按仓库指南实现并测试，说明改动、验证结果和未验证项。未经我同意，不要动已连接设备、签名、提交到远端或发布。`
    : `Help me develop GLaDiOS from ${repo}. Read the project's AGENTS.md and Docs/改名与兼容.md, then consult ${site}DEVELOPMENT.md.
${task || 'Set up the development environment first. Explain the source layout and tests available here, then ask what I want to change.'}
Reuse a local checkout if available. Check remotes, upstream and uncommitted work before editing. Otherwise clone into a new directory. Protect existing changes and fetch only the dependencies needed.
Implement and test following the repository guide. Report changes, checks and unverified items. Do not modify devices, sign, push or publish without my approval.`
}

export function tuningPrompt(task: string) {
  return zh.value
    ? `请按 ${site}DEVELOPMENT.md 的性能排查步骤，帮我定位 GLaDiOS 的性能问题。
${task || '先问我希望优化的游戏、设备型号、版本和复现步骤。'}
使用 emulator-perf-triage 技能。没有时从 ${site + skill} 下载到临时目录，核对 SHA-256 为 ${skillHash}。不匹配就停止。检查归档路径后解压到独立目录，阅读 SKILL.md 和所需参考文件。
记录当前设置和可复现的基准。区分 CPU、GPU、着色器编译、内存和温度因素。每次只改一项，给出同场景对比、结论和回退方法。无法实测请明确说明。
先征得我同意再读取设备诊断、启动游戏或改动设置。不要上传私人日志、重签或重装应用。`
    : `Help me diagnose performance in GLaDiOS following ${site}DEVELOPMENT.md.
${task || 'Ask about the game, device model, build and reproducible steps first.'}
Use emulator-perf-triage. If missing, download ${site + skill} to a temporary folder. Verify SHA-256 against ${skillHash}. Stop on mismatch. Check archive paths, extract into a separate directory and read SKILL.md and the relevant references.
Record the current settings and a reproducible baseline. Distinguish CPU, GPU, shader compilation, memory and thermal effects. Change one variable at a time. Compare the same scene and report evidence, limitations and how to revert.
Ask before accessing device diagnostics, launching a game or changing settings. Do not upload personal logs, re-sign or reinstall the app.`
}
