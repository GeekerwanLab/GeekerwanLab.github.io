<script setup lang="ts">
import { deploy, docs, jit, repo, zh } from '../site'
import { text } from '../i18n/messages'
import Icon from './Icon.vue'
import Prompt from './Prompt.vue'

const questions = [
  {
    id: 'games',
    zh: [
      '我的 Steam 游戏都能玩吗？',
      '游戏库会显示你拥有的游戏。能否运行还取决于游戏版本、设备内存和图形兼容性。选 Mac 版时，先确认它支持 Apple 芯片。只有 Intel 版本的 Mac 游戏无法启动。GLaDiOS 不附带游戏。',
    ],
    en: [
      'Will every game in my Steam library work?',
      'Owning a game doesn’t guarantee it will run. The game version, available memory and graphics support all matter. Some Mac builds for Apple silicon may work. Intel-only Mac builds won’t run. Games are sold separately.',
    ],
    href: docs + 'Docs/Mac游戏.md',
    label: ['如何选择游戏版本', 'Choosing a game version (中文)'],
  },
  {
    id: 'offline',
    zh: [
      '玩游戏时，电脑还要开着吗？',
      '完成自签安装、配对和本机 JIT 设置后，游戏直接在 iPhone 或 iPad 上运行，可以断开电脑。下载游戏、验证购买或同步存档时可能还需要联网。续签时请用原来的工具和账号。',
    ],
    en: [
      'Do I need to leave my computer on?',
      'Once you’ve signed and installed the app, paired your device and set up local JIT, you can unplug. Games run on your iPhone or iPad. Downloads, ownership checks and cloud saves may still need internet access. Use your original account and signing tool to renew.',
    ],
  },
  {
    id: 'renew',
    zh: [
      '已经装了 GLaDiOS 或 iDeck，怎么更新、续签？',
      'iDeck 是旧名称。请先备份存档、退出游戏、等下载和同步结束。沿用原签名工具、账号、团队和应用标识，在原安装上更新或续签。普通账号一般每 7 天续签一次。看到卸载、换团队或清除数据的提示时，先停下来核对。',
    ],
    en: [
      'How do I update or renew GLaDiOS or iDeck?',
      'iDeck is the old name for GLaDiOS. Back up your saves, quit games and let downloads and sync finish. Renew in place with the original signer, account, team and app ID. Free signatures usually last 7 days. Stop if you’re asked to uninstall, change teams or remove data.',
    ],
    href: deploy,
    label: ['更新与续签指南', 'Update guide (中文)'],
  },
  {
    id: 'trust',
    zh: [
      '装好后提示「未受信任的开发者」怎么办？',
      '保持联网。在系统「设置 › 通用 › VPN 与设备管理 › 开发者 App」中找到自己的账号，核对无误后点「信任」。如果系统提示开启开发者模式，请到「设置 › 隐私与安全性」按提示操作。',
    ],
    en: [
      'Why does my device say “Untrusted Developer”?',
      'Stay online and open Settings › General › VPN & Device Management › Developer App. Confirm that the account belongs to you before tapping Trust. If asked, follow the Developer Mode prompts under Settings › Privacy & Security.',
    ],
  },
  {
    id: 'jit',
    zh: [
      '怎么开启 JIT？配对或 VPN 失败怎么办？',
      'JIT 是游戏运行时用到的即时编译功能。在 GLaDiOS 的「设置 › JIT 与 VPN」里确认已选内置助手，打开 Wi-Fi 并按提示配对。已有能用的连接就保留。没有内置 VPN 授权时，可用 AmneziaWG 或 WireGuard 导入本机生成的环回配置。先点「测试」，连接成功后再点「开启 JIT」。',
    ],
    en: [
      'How do I enable JIT or fix a pairing or VPN issue?',
      'JIT compiles code as games run. In GLaDiOS, go to Settings › JIT & VPN, choose the built-in helper, turn on Wi-Fi and pair if prompted. Keep a working connection. Without built-in VPN access, import the local loopback profile into AmneziaWG or WireGuard. Tap Test, then Enable JIT once connected.',
    ],
    href: jit,
    label: ['配对和 JIT 排障指南', 'Pairing and JIT guide (中文)'],
  },
  {
    id: 'memory',
    zh: [
      '自检显示「提高内存上限」未授权，怎么办？',
      '先在「设置 › 关于 GLaDiOS › 安装自检」确认内存权限和两个助手。普通账号也可以申请这项权限。确认缺失时，先备份存档，再用原工具和同一版安装包补签，保留原来的身份和扩展，最后重新自检。',
    ],
    en: [
      'What if Increased Memory Limit is missing?',
      'Check Settings › About GLaDiOS › Installation Check for the permission and both helpers. A free account can request this entitlement too. If it is missing, back up your saves, re-sign the same build using the original signer, identity and extensions, then check again.',
    ],
    href: deploy,
    label: ['内存授权修复步骤', 'Memory repair guide (中文)'],
  },
] as const
</script>

<template>
  <section id="faq" class="band">
    <div class="wrap split">
      <div>
        <h2>{{ zh ? '常见问题' : 'Common questions' }}</h2>
        <a class="link issues" :href="repo + '/issues'">
          {{ zh ? '在 GitHub 上反馈问题' : 'Report an issue on GitHub' }}
          <Icon name="external" />
        </a>
      </div>
      <div class="rows">
        <details v-for="item in questions" :key="item.id" :id="item.id">
          <summary>
            {{ item[zh ? 'zh' : 'en'][0] }}
            <Icon name="plus" />
          </summary>
          <div class="answer">
            <p>{{ item[zh ? 'zh' : 'en'][1] }}</p>
            <a v-if="'href' in item" class="link" :href="item.href">
              {{ item.label[zh ? 0 : 1] }}
              <Icon name="external" />
            </a>
            <Prompt
              v-if="item.id === 'jit'"
              :text="text.jitPrompt"
              :label="zh ? '复制 JIT 排障指令' : 'Copy JIT troubleshooting prompt'"
            />
            <Prompt
              v-if="item.id === 'memory'"
              :text="text.memoryPrompt"
              :label="zh ? '复制内存修复指令' : 'Copy memory repair prompt'"
            />
          </div>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.issues {
  margin-top: 1rem;
  color: var(--link);
}
@media (max-width: 830px) {
  .issues {
    margin-top: 0.35rem;
  }
  .split {
    gap: 1rem;
  }
}
</style>
