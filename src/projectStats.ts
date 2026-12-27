import { ref } from 'vue'

export const downloads = ref<number>()
export const contributors = ref<number>()

const api = 'https://api.github.com/repos/GeekerwanLab/GLaDiOS'
const cacheDuration = 15 * 60 * 1000

type Release = {
  draft: boolean
  prerelease: boolean
  assets: { id: number; name: string; state: string; download_count: number }[]
}
type Contributor = { id: number; type: string; login: string }
type Resources = { releases: Release; contributors: Contributor }

// Only follow pagination for the same public endpoint. Never show a partial sum.
async function* pages<K extends keyof Resources>(resource: K, signal: AbortSignal) {
  for (let page = 1; ; page++) {
    const url = `${api}/${resource}?per_page=100&page=${page}`
    const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal })
    if (!response.ok) throw new Error('GitHub data unavailable')
    const items = await response.json()
    if (!Array.isArray(items)) throw new Error('Invalid GitHub response')
    yield items as Resources[K][]
    const link = response.headers.get('link')
    if (link ? !link.includes('rel="next"') : items.length < 100) return
  }
}

function isCount(value: number) {
  return Number.isSafeInteger(value) && value >= 0
}

async function packageDownloads(signal: AbortSignal) {
  const seen = new Set<number>()
  let total = 0
  for await (const releases of pages('releases', signal)) {
    for (const release of releases) {
      if (release.draft || release.prerelease) continue
      if (release.draft !== false || release.prerelease !== false) throw new Error('Missing release status')
      for (const asset of release.assets) {
        if (asset.state !== 'uploaded' || !/^GLaDiOS-[\w.-]+(?:\.ipa|\.Windows\.zip)$/.test(asset.name)) continue
        if (!isCount(asset.id) || !isCount(asset.download_count)) throw new Error('Missing asset data')
        if (seen.has(asset.id)) continue
        seen.add(asset.id)
        total += asset.download_count
      }
    }
  }
  return total
}

async function contributorCount(signal: AbortSignal) {
  const accounts = new Set<number>()
  for await (const users of pages('contributors', signal)) {
    for (const user of users) {
      if (user.type !== 'User' || user.login.endsWith('[bot]')) continue
      if (!isCount(user.id)) throw new Error('Missing contributor ID')
      accounts.add(user.id)
    }
  }
  return accounts.size
}

// Store only the complete count and timestamp, never contributor details or asset metadata.
async function getCount(key: string, load: (signal: AbortSignal) => Promise<number>) {
  try {
    const cached = JSON.parse(localStorage.getItem(key) || 'null')
    const age = Date.now() - cached?.time
    if (age >= 0 && age < cacheDuration && isCount(cached.count)) return cached.count as number
  } catch {
    // Storage is optional.
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 6500)
  try {
    const count = await load(controller.signal)
    if (!isCount(count)) return
    try {
      localStorage.setItem(key, JSON.stringify({ count, time: Date.now() }))
    } catch {
      // Still show the result in private browsing.
    }
    return count
  } catch {
    // Leave the GitHub link available when the API is offline or rate-limited.
    return undefined
  } finally {
    clearTimeout(timer)
  }
}

export function refreshStats() {
  getCount('gladios-stable-downloads', packageDownloads).then((value) => (downloads.value = value))
  getCount('gladios-contributors', contributorCount).then((value) => (contributors.value = value))
}
