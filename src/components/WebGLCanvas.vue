<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  theme: 'dark' | 'light'
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

let rafId = 0
let gl: WebGL2RenderingContext | null = null
let targetTheme = props.theme === 'light' ? 1.0 : 0.0
let currentTheme = targetTheme

watch(
  () => props.theme,
  (val) => {
    targetTheme = val === 'light' ? 1.0 : 0.0
  },
)

// Shader 1: Crisp WebGL2 line & geometric shard renderer (NDC pixel-mapped)
const LINE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;   // pixel coords
layout(location = 1) in vec4 aColor; // rgba

uniform vec2 uRes;
out vec4 vColor;

void main() {
  vec2 ndc = (aPos / uRes) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  gl_Position = vec4(ndc, 0.0, 1.0);
  vColor = aColor;
}
`

const LINE_FS = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}
`

// Shader 2: Crisp anti-aliased point / diamond nodes
const POINT_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
layout(location = 1) in float aSize;
layout(location = 2) in vec4 aColor;

uniform vec2 uRes;
out vec4 vColor;

void main() {
  vec2 ndc = (aPos / uRes) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = aSize;
  vColor = aColor;
}
`

const POINT_FS = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  // Crisp rotated diamond / square SDF
  float d = abs(p.x) + abs(p.y);
  float alpha = 1.0 - smoothstep(0.68, 1.0, d);
  if (alpha <= 0.01) discard;
  outColor = vec4(vColor.rgb, vColor.a * alpha);
}
`

interface NodePt {
  x: number
  y: number
  vx: number
  vy: number
  baseVx: number
  baseVy: number
  kind: number // 0 = dot, 1 = crosshair, 2 = mini hexagon/diamond
  phase: number
  energy: number // boosted on click impulse
}

interface Ripple {
  x: number
  y: number
  age: number
  maxAge: number
  maxRadius: number
  sides: number
  rot: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  maxAge: number
  len: number
}

function compileShader(ctx: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = ctx.createShader(type)!
  ctx.shaderSource(s, src)
  ctx.compileShader(s)
  if (!ctx.getShaderParameter(s, ctx.COMPILE_STATUS)) {
    throw new Error(ctx.getShaderInfoLog(s) || 'Shader compile error')
  }
  return s
}

function createProgram(ctx: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = ctx.createProgram()!
  ctx.attachShader(p, compileShader(ctx, ctx.VERTEX_SHADER, vs))
  ctx.attachShader(p, compileShader(ctx, ctx.FRAGMENT_SHADER, fs))
  ctx.linkProgram(p)
  if (!ctx.getProgramParameter(p, ctx.LINK_STATUS)) {
    throw new Error(ctx.getProgramInfoLog(p) || 'Program link error')
  }
  return p
}

let cleanupListeners: (() => void) | null = null

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return

  const ctx = gl
  const lineProg = createProgram(ctx, LINE_VS, LINE_FS)
  const pointProg = createProgram(ctx, POINT_VS, POINT_FS)

  const uLineRes = ctx.getUniformLocation(lineProg, 'uRes')
  const uPointRes = ctx.getUniformLocation(pointProg, 'uRes')

  // Dynamic buffers (pre-allocated, zero GC churn per frame)
  const MAX_LINE_VERTS = 16000
  const lineData = new Float32Array(MAX_LINE_VERTS * 6) // x, y, r, g, b, a
  const lineVao = ctx.createVertexArray()!
  const lineBuf = ctx.createBuffer()!
  ctx.bindVertexArray(lineVao)
  ctx.bindBuffer(ctx.ARRAY_BUFFER, lineBuf)
  ctx.bufferData(ctx.ARRAY_BUFFER, lineData.byteLength, ctx.DYNAMIC_DRAW)
  ctx.enableVertexAttribArray(0)
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 24, 0)
  ctx.enableVertexAttribArray(1)
  ctx.vertexAttribPointer(1, 4, ctx.FLOAT, false, 24, 8)

  const MAX_POINTS = 512
  const pointData = new Float32Array(MAX_POINTS * 7) // x, y, size, r, g, b, a
  const pointVao = ctx.createVertexArray()!
  const pointBuf = ctx.createBuffer()!
  ctx.bindVertexArray(pointVao)
  ctx.bindBuffer(ctx.ARRAY_BUFFER, pointBuf)
  ctx.bufferData(ctx.ARRAY_BUFFER, pointData.byteLength, ctx.DYNAMIC_DRAW)
  ctx.enableVertexAttribArray(0)
  ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 28, 0)
  ctx.enableVertexAttribArray(1)
  ctx.vertexAttribPointer(1, 1, ctx.FLOAT, false, 28, 8)
  ctx.enableVertexAttribArray(2)
  ctx.vertexAttribPointer(2, 4, ctx.FLOAT, false, 28, 12)
  ctx.bindVertexArray(null)

  let width = 1
  let height = 1
  let dpr = 1
  let paused = false
  let pointerX = -9999
  let pointerY = -9999
  let pointerActive = false
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const nodes: NodePt[] = []
  const ripples: Ripple[] = []
  const sparks: Spark[] = []

  function seedNodes() {
    nodes.length = 0
    const count = Math.min(76, Math.max(36, Math.floor((width * height) / 26000)))
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2
      const spd = (0.14 + Math.random() * 0.28) * (reducedMotion ? 0.15 : 1.0)
      const kindRoll = Math.random()
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        baseVx: Math.cos(ang) * spd,
        baseVy: Math.sin(ang) * spd,
        kind: kindRoll > 0.8 ? 2 : kindRoll > 0.56 ? 1 : 0,
        phase: Math.random() * Math.PI * 2,
        energy: 0,
      })
    }
  }

  function triggerClickEffect(clientX: number, clientY: number) {
    const x = clientX * dpr
    const y = clientY * dpr

    // Dual concentric geometric shockwaves (octagon + crisp circle)
    ripples.push({
      x,
      y,
      age: 0,
      maxAge: 0.95,
      maxRadius: Math.min(width, height) * 0.28,
      sides: 8,
      rot: Math.PI / 8,
    })
    ripples.push({
      x,
      y,
      age: -0.08,
      maxAge: 1.15,
      maxRadius: Math.min(width, height) * 0.38,
      sides: 48,
      rot: 0,
    })

    // Radial kinetic ticks / geometric vector sparks
    const sparkCount = reducedMotion ? 8 : 16
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.18
      const speed = (2.6 + Math.random() * 4.4) * dpr
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        age: 0,
        maxAge: 0.45 + Math.random() * 0.35,
        len: (8 + Math.random() * 14) * dpr,
      })
    }

    // Elastic shockwave impulse to nearby floating geometric nodes
    const influence = 340 * dpr
    for (const n of nodes) {
      const dx = n.x - x
      const dy = n.y - y
      const dist = Math.hypot(dx, dy)
      if (dist < influence && dist > 1) {
        const falloff = 1 - dist / influence
        const impulse = falloff * falloff * 5.2 * dpr
        n.vx += (dx / dist) * impulse
        n.vy += (dy / dist) * impulse
        n.energy = Math.min(1.0, n.energy + falloff * 1.15)
      }
    }
  }

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
    canvas.width = width
    canvas.height = height
    ctx.viewport(0, 0, width, height)
    if (nodes.length === 0) seedNodes()
  }

  const onMove = (e: PointerEvent) => {
    pointerX = e.clientX * dpr
    pointerY = e.clientY * dpr
    pointerActive = true
  }
  const onLeave = () => {
    pointerActive = false
  }
  const onDown = (e: PointerEvent) => {
    pointerX = e.clientX * dpr
    pointerY = e.clientY * dpr
    pointerActive = true
    triggerClickEffect(e.clientX, e.clientY)
  }
  const onVis = () => {
    paused = document.hidden
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerleave', onLeave, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('resize', resize, { passive: true })
  document.addEventListener('visibilitychange', onVis)
  resize()

  cleanupListeners = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVis)
  }

  let lVerts = 0
  let pCount = 0

  function pushLine(x1: number, y1: number, x2: number, y2: number, r: number, g: number, b: number, a: number) {
    if (lVerts + 2 > MAX_LINE_VERTS || a <= 0.004) return
    let o = lVerts * 6
    lineData[o++] = x1; lineData[o++] = y1; lineData[o++] = r; lineData[o++] = g; lineData[o++] = b; lineData[o++] = a
    lineData[o++] = x2; lineData[o++] = y2; lineData[o++] = r; lineData[o++] = g; lineData[o++] = b; lineData[o++] = a
    lVerts += 2
  }

  function pushPolygon(cx: number, cy: number, radius: number, sides: number, rot: number, r: number, g: number, b: number, a: number) {
    if (a <= 0.004 || radius <= 0.5) return
    for (let i = 0; i < sides; i++) {
      const a0 = rot + (i / sides) * Math.PI * 2
      const a1 = rot + ((i + 1) / sides) * Math.PI * 2
      pushLine(
        cx + Math.cos(a0) * radius,
        cy + Math.sin(a0) * radius,
        cx + Math.cos(a1) * radius,
        cy + Math.sin(a1) * radius,
        r, g, b, a,
      )
    }
  }

  function pushCross(cx: number, cy: number, arm: number, rot: number, r: number, g: number, b: number, a: number) {
    const c = Math.cos(rot) * arm
    const s = Math.sin(rot) * arm
    pushLine(cx - c, cy - s, cx + c, cy + s, r, g, b, a)
    pushLine(cx + s, cy - c, cx - s, cy + c, r, g, b, a)
  }

  function pushPoint(x: number, y: number, size: number, r: number, g: number, b: number, a: number) {
    if (pCount >= MAX_POINTS || a <= 0.004) return
    let o = pCount * 7
    pointData[o++] = x; pointData[o++] = y; pointData[o++] = size
    pointData[o++] = r; pointData[o++] = g; pointData[o++] = b; pointData[o++] = a
    pCount++
  }

  let lastTime = performance.now()
  const render = (now: number) => {
    rafId = requestAnimationFrame(render)
    if (paused) {
      lastTime = now
      return
    }

    const dt = Math.min(0.05, (now - lastTime) * 0.001)
    lastTime = now
    const t = now * 0.001
    currentTheme += (targetTheme - currentTheme) * 0.09

    // Theme palettes (smooth dark <-> light interpolation)
    const lr = 0.56 * (1 - currentTheme) + 0.12 * currentTheme
    const lg = 0.64 * (1 - currentTheme) + 0.15 * currentTheme
    const lb = 0.76 * (1 - currentTheme) + 0.22 * currentTheme

    const ar = 1.0 * (1 - currentTheme) + 0.88 * currentTheme
    const ag = 0.44 * (1 - currentTheme) + 0.32 * currentTheme
    const ab = 0.12 * (1 - currentTheme) + 0.04 * currentTheme

    lVerts = 0
    pCount = 0

    // 1. Subtle architectural framing lines (right-side drafting accents, super low contrast)
    const frameAlpha = 0.055 * (1 - currentTheme) + 0.06 * currentTheme
    const gridStep = Math.round(96 * dpr)
    for (let x = gridStep; x < width; x += gridStep) {
      const bias = x > width * 0.52 ? 1.0 : 0.35
      pushLine(x, 0, x, height, lr, lg, lb, frameAlpha * bias)
    }
    for (let y = gridStep; y < height; y += gridStep) {
      pushLine(width * 0.48, y, width, y, lr, lg, lb, frameAlpha * 0.7)
    }

    // 2. Slow-drifting monumental wireframe corner geometry (right side of viewport, pure hairlines)
    const geoCx = width * 0.82
    const geoCy = height * 0.36
    const geoR = Math.min(width, height) * 0.24
    const geoRot = reducedMotion ? 0.3 : t * 0.07
    pushPolygon(geoCx, geoCy, geoR, 6, geoRot, lr, lg, lb, 0.09)
    pushPolygon(geoCx, geoCy, geoR * 0.68, 6, -geoRot * 1.4, ar, ag, ab, 0.11)
    pushPolygon(geoCx, geoCy, geoR * 1.24, 3, geoRot * 0.55, lr, lg, lb, 0.055)
    pushCross(geoCx, geoCy, 14 * dpr, geoRot * 0.5, ar, ag, ab, 0.24)

    // 3. Update & render floating abstract nodes + proximity constellation lines
    const linkDist = 175 * dpr
    const cursorDist = 210 * dpr

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      // Gently relax kinetic impulse back toward calm drift velocity
      n.vx += (n.baseVx - n.vx) * Math.min(1, dt * 2.8)
      n.vy += (n.baseVy - n.vy) * Math.min(1, dt * 2.8)
      n.energy = Math.max(0, n.energy - dt * 1.25)

      if (pointerActive && !reducedMotion) {
        const dx = pointerX - n.x
        const dy = pointerY - n.y
        const dist = Math.hypot(dx, dy)
        if (dist < cursorDist && dist > 18 * dpr) {
          const pull = (1 - dist / cursorDist) * 0.08
          n.x += (dx / dist) * pull * dpr
          n.y += (dy / dist) * pull * dpr
        }
      }

      n.x += n.vx * (dt * 60)
      n.y += n.vy * (dt * 60)

      // Soft wrap around viewport margin
      const pad = 40 * dpr
      if (n.x < -pad) n.x = width + pad
      else if (n.x > width + pad) n.x = -pad
      if (n.y < -pad) n.y = height + pad
      else if (n.y > height + pad) n.y = -pad

      // Constellation connections
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j]
        const dx = n.x - m.x
        const dy = n.y - m.y
        const d2 = dx * dx + dy * dy
        if (d2 < linkDist * linkDist) {
          const dist = Math.sqrt(d2)
          const f = 1 - dist / linkDist
          const boost = Math.max(n.energy, m.energy)
          const cr = lr * (1 - boost) + ar * boost
          const cg = lg * (1 - boost) + ag * boost
          const cb = lb * (1 - boost) + ab * boost
          const baseA = (0.13 + boost * 0.42) * f * f
          pushLine(n.x, n.y, m.x, m.y, cr, cg, cb, baseA)
        }
      }

      // Cursor tether line
      if (pointerActive) {
        const dx = pointerX - n.x
        const dy = pointerY - n.y
        const dist = Math.hypot(dx, dy)
        if (dist < cursorDist) {
          const f = 1 - dist / cursorDist
          pushLine(n.x, n.y, pointerX, pointerY, ar, ag, ab, f * f * 0.34)
        }
      }

      // Render individual abstract geometric glyph
      const e = n.energy
      const nr = lr * (1 - e) + ar * e
      const ng = lg * (1 - e) + ag * e
      const nb = lb * (1 - e) + ab * e
      if (n.kind === 2) {
        const rad = (5.5 + e * 5.0) * dpr
        pushPolygon(n.x, n.y, rad, 4, t * 0.4 + n.phase, nr, ng, nb, 0.24 + e * 0.55)
      } else if (n.kind === 1) {
        pushCross(n.x, n.y, (4.2 + e * 3.5) * dpr, n.phase, nr, ng, nb, 0.22 + e * 0.55)
      } else {
        pushPoint(n.x, n.y, (3.2 + e * 4.2) * dpr, nr, ng, nb, 0.34 + e * 0.6)
      }
    }

    // Subtle cursor precision reticle
    if (pointerActive) {
      pushPolygon(pointerX, pointerY, 16 * dpr, 4, t * 0.6, ar, ag, ab, 0.24)
      pushCross(pointerX, pointerY, 5 * dpr, 0, ar, ag, ab, 0.35)
    }

    // 4. Click-triggered expanding geometric ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      rp.age += dt
      if (rp.age >= rp.maxAge) {
        ripples.splice(i, 1)
        continue
      }
      if (rp.age < 0) continue
      const p = rp.age / rp.maxAge
      const eased = 1 - Math.pow(1 - p, 3)
      const rad = 10 * dpr + eased * rp.maxRadius
      const alpha = (1 - p) * (1 - p) * 0.72
      pushPolygon(rp.x, rp.y, rad, rp.sides, rp.rot + p * 0.45, ar, ag, ab, alpha)
      // Inner echo ticks
      if (rp.sides === 8) {
        pushCross(rp.x, rp.y, (8 + eased * 18) * dpr, p * 0.9, ar, ag, ab, alpha * 0.65)
      }
    }

    // 5. Click-triggered radial geometric vector sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i]
      sp.age += dt
      if (sp.age >= sp.maxAge) {
        sparks.splice(i, 1)
        continue
      }
      const p = sp.age / sp.maxAge
      const drag = Math.pow(0.06, dt)
      sp.vx *= drag
      sp.vy *= drag
      sp.x += sp.vx * (dt * 60)
      sp.y += sp.vy * (dt * 60)
      const spd = Math.hypot(sp.vx, sp.vy) || 1
      const dx = (sp.vx / spd) * sp.len * (1 - p * 0.6)
      const dy = (sp.vy / spd) * sp.len * (1 - p * 0.6)
      const alpha = (1 - p) * 0.85
      pushLine(sp.x, sp.y, sp.x - dx, sp.y - dy, ar, ag, ab, alpha)
      pushPoint(sp.x, sp.y, (3.6 * (1 - p) + 1.4) * dpr, ar, ag, ab, alpha)
    }

    // Draw frame
    ctx.clearColor(0, 0, 0, 0)
    ctx.clear(ctx.COLOR_BUFFER_BIT)
    ctx.enable(ctx.BLEND)
    ctx.blendFunc(ctx.SRC_ALPHA, ctx.ONE_MINUS_SRC_ALPHA)

    if (lVerts > 0) {
      ctx.useProgram(lineProg)
      ctx.uniform2f(uLineRes, width, height)
      ctx.bindVertexArray(lineVao)
      ctx.bindBuffer(ctx.ARRAY_BUFFER, lineBuf)
      ctx.bufferSubData(ctx.ARRAY_BUFFER, 0, lineData.subarray(0, lVerts * 6))
      ctx.drawArrays(ctx.LINES, 0, lVerts)
    }

    if (pCount > 0) {
      ctx.useProgram(pointProg)
      ctx.uniform2f(uPointRes, width, height)
      ctx.bindVertexArray(pointVao)
      ctx.bindBuffer(ctx.ARRAY_BUFFER, pointBuf)
      ctx.bufferSubData(ctx.ARRAY_BUFFER, 0, pointData.subarray(0, pCount * 7))
      ctx.drawArrays(ctx.POINTS, 0, pCount)
    }
  }

  rafId = requestAnimationFrame(render)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  cleanupListeners?.()
  gl = null
})
</script>

<template>
  <canvas ref="canvasRef" class="webgl-canvas" aria-hidden="true" />
</template>

<style scoped>
.webgl-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
}
</style>
