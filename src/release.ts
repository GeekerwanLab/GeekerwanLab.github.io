import { shallowRef } from 'vue'
import { releases } from './site'

type FileInfo = { name: string; size: number; sha256: string }
type Release = { tag: string; mac: FileInfo; windows: FileInfo }

// A complete, dated release still works when the GitHub API is blocked or rate limited.
// Keep both downloads and SHA256SUMS on the same tag. Never guess a name from a version.
export const bundled: Release = {
  tag: 'v0.2.0',
  mac: {
    name: 'GLaDiOS-1023-gladios03.ipa',
    size: 311873887,
    sha256: '151a6755a26fdbf640ab1d8b23965b38eae2b7ce850cba951c76bc0b1e5d7708',
  },
  windows: {
    name: 'GLaDiOS-1023-gladios03.Windows.zip',
    size: 311965768,
    sha256: 'c5f5adb12d9ddbfc96426fdb7d6537e5906236b2065abfdfbed5d7849501d24e',
  },
}

type Asset = { name: string; size: number; digest: string }
type GitHubRelease = { tag_name: string; prerelease: boolean; draft: boolean; assets: Asset[] }

export function parseRelease(data: GitHubRelease): Release | undefined {
  if (data.draft !== false || data.prerelease !== false || !/^v\d+\.\d+\.\d+$/.test(data.tag_name)) return
  if (!Array.isArray(data.assets) || !data.assets.some((file) => file.name === 'SHA256SUMS')) return

  function asset(suffix: string) {
    const files = data.assets.filter((file) => file.name.endsWith(suffix))
    if (files.length !== 1) return
    const { name, size, digest } = files[0]
    if (!/^GLaDiOS-[\w.-]+$/.test(name) || !Number.isSafeInteger(size) || size <= 0) return
    if (!/^sha256:[0-9a-f]{64}$/.test(digest)) return
    return { name, size, sha256: digest.slice(7) }
  }

  const mac = asset('.ipa')
  const windows = asset('.Windows.zip')
  if (!mac || !windows || mac.name.slice(0, -4) + '.Windows.zip' !== windows.name) return
  return { tag: data.tag_name, mac, windows }
}

export const release = shallowRef(bundled)
export function downloadUrl(tag: string, filename: string) {
  return `${releases}/download/${tag}/${filename}`
}

let locked = false
export function lockRelease() {
  // Don't swap the version while somebody is downloading or checking a file.
  locked = true
}

export async function refreshRelease() {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 6000)
  try {
    const result = await fetch('https://api.github.com/repos/GeekerwanLab/GLaDiOS/releases/latest', {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!result.ok) return
    const next = parseRelease(await result.json())
    if (!next || locked) return
    const version = new Intl.Collator('en', { numeric: true })
    if (version.compare(next.tag, bundled.tag) > 0) release.value = next
  } catch {
    // The bundled version remains labelled by tag, with a separate link to all releases.
  } finally {
    window.clearTimeout(timer)
  }
}
