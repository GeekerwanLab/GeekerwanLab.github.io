import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex } from '@noble/hashes/utils.js'

// Work in small chunks. A full IPA plus a buffer copy can exceed mobile memory budgets.
self.onmessage = async ({ data: file }: MessageEvent<File>) => {
  try {
    const hash = sha256.create()
    const chunk = 4 * 1024 * 1024
    for (let offset = 0; offset < file.size; offset += chunk) {
      const bytes = await file.slice(offset, offset + chunk).arrayBuffer()
      hash.update(new Uint8Array(bytes))
      self.postMessage({ progress: (offset + bytes.byteLength) / file.size })
    }
    self.postMessage({ digest: bytesToHex(hash.digest()) })
  } catch {
    self.postMessage({ error: true })
  }
}
