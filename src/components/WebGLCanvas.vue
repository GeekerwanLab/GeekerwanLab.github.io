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

// Procedural subdivided icosahedron with per-triangle outward normals
function buildGeodesic(subdivisions: number): {
  positions: Float32Array
  normals: Float32Array
  wirePositions: Float32Array
} {
  const t = (1 + Math.sqrt(5)) / 2
  const baseVerts: [number, number, number][] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ]
  const normalize = (v: [number, number, number]): [number, number, number] => {
    const len = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / len, v[1] / len, v[2] / len]
  }
  const verts = baseVerts.map(normalize)
  let faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ]

  const midCache = new Map<string, number>()
  const midpoint = (a: number, b: number): number => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`
    const cached = midCache.get(key)
    if (cached !== undefined) return cached
    const va = verts[a]
    const vb = verts[b]
    const idx = verts.length
    verts.push(normalize([(va[0] + vb[0]) * 0.5, (va[1] + vb[1]) * 0.5, (va[2] + vb[2]) * 0.5]))
    midCache.set(key, idx)
    return idx
  }

  for (let s = 0; s < subdivisions; s++) {
    const next: [number, number, number][] = []
    for (const [a, b, c] of faces) {
      const ab = midpoint(a, b)
      const bc = midpoint(b, c)
      const ca = midpoint(c, a)
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca])
    }
    faces = next
  }

  const positions = new Float32Array(faces.length * 9)
  const normals = new Float32Array(faces.length * 9)
  const edgeSet = new Set<string>()
  const wireList: number[] = []

  let ptr = 0
  for (const [ia, ib, ic] of faces) {
    const a = verts[ia]
    const b = verts[ib]
    const c = verts[ic]
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    const nx = uy * vz - uz * vy
    const ny = uz * vx - ux * vz
    const nz = ux * vy - uy * vx
    const nl = Math.hypot(nx, ny, nz) || 1
    const fn: [number, number, number] = [nx / nl, ny / nl, nz / nl]

    for (const v of [a, b, c]) {
      positions[ptr] = v[0]
      positions[ptr + 1] = v[1]
      positions[ptr + 2] = v[2]
      // Blend smooth radial normal & crisp facet normal for machined crystal look
      const bx = fn[0] * 0.72 + v[0] * 0.28
      const by = fn[1] * 0.72 + v[1] * 0.28
      const bz = fn[2] * 0.72 + v[2] * 0.28
      const bl = Math.hypot(bx, by, bz) || 1
      normals[ptr] = bx / bl
      normals[ptr + 1] = by / bl
      normals[ptr + 2] = bz / bl
      ptr += 3
    }

    for (const [e1, e2] of [[ia, ib], [ib, ic], [ic, ia]] as [number, number][]) {
      const k = e1 < e2 ? `${e1}_${e2}` : `${e2}_${e1}`
      if (!edgeSet.has(k)) {
        edgeSet.add(k)
        wireList.push(...verts[e1], ...verts[e2])
      }
    }
  }

  return { positions, normals, wirePositions: new Float32Array(wireList) }
}

function buildRing(radius: number, segments: number, tiltX: number, tiltZ: number): Float32Array {
  const out = new Float32Array(segments * 6)
  const cx = Math.cos(tiltX), sx = Math.sin(tiltX)
  const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ)
  const pt = (ang: number): [number, number, number] => {
    const x0 = Math.cos(ang) * radius
    const y0 = 0
    const z0 = Math.sin(ang) * radius
    const y1 = y0 * cx - z0 * sx
    const z1 = y0 * sx + z0 * cx
    const x2 = x0 * cz - y1 * sz
    const y2 = x0 * sz + y1 * cz
    return [x2, y2, z1]
  }
  let p = 0
  for (let i = 0; i < segments; i++) {
    const a = pt((i / segments) * Math.PI * 2)
    const b = pt(((i + 1) / segments) * Math.PI * 2)
    out[p++] = a[0]; out[p++] = a[1]; out[p++] = a[2]
    out[p++] = b[0]; out[p++] = b[1]; out[p++] = b[2]
  }
  return out
}

const SOLID_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;

uniform mat4 uProj;
uniform mat4 uModel;
uniform float uTime;

out vec3 vWorldPos;
out vec3 vNormal;
out float vPulse;

float wave(vec3 p, float t) {
  return sin(p.x * 3.1 + t * 0.9) * cos(p.y * 2.7 - t * 0.7) * sin(p.z * 3.4 + t * 0.55);
}

void main() {
  float d = wave(aPos, uTime);
  vec3 displaced = aPos * (1.0 + d * 0.085);
  vec4 world = uModel * vec4(displaced, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(uModel) * normalize(aNorm + aPos * d * 0.14));
  vPulse = d;
  gl_Position = uProj * world;
}
`

const SOLID_FS = `#version 300 es
precision highp float;
in vec3 vWorldPos;
in vec3 vNormal;
in float vPulse;

uniform float uTheme; // 0.0 = dark, 1.0 = light
uniform float uAlpha;
uniform vec3 uCamPos;

out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  vec3 L1 = normalize(vec3(2.8, 3.2, 4.0));
  vec3 L2 = normalize(vec3(-3.2, -1.6, 2.2));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  vec3 H1 = normalize(L1 + V);
  float spec = pow(max(dot(N, H1), 0.0), 42.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

  // Dark palette: obsidian carbon body + GLaDiOS luminous orange-amber rim
  vec3 darkBase = vec3(0.05, 0.058, 0.078);
  vec3 darkKey = vec3(0.16, 0.19, 0.25) * diff1 + vec3(0.95, 0.41, 0.10) * diff2 * 0.36;
  vec3 darkEmber = mix(vec3(1.0, 0.42, 0.10), vec3(1.0, 0.68, 0.28), 0.5 + 0.5 * vPulse);
  vec3 darkCol = darkBase + darkKey + darkEmber * fresnel * 1.18 + vec3(1.0, 0.78, 0.55) * spec * 0.65;

  // Light palette: sculpted anodized slate titanium + vivid burnt-orange rim
  vec3 lightBase = vec3(0.20, 0.22, 0.27);
  vec3 lightKey = vec3(0.38, 0.41, 0.47) * diff1 + vec3(0.95, 0.42, 0.10) * diff2 * 0.34;
  vec3 lightRim = mix(vec3(0.90, 0.32, 0.04), vec3(1.0, 0.54, 0.14), 0.5 + 0.5 * vPulse);
  vec3 lightCol = lightBase + lightKey + lightRim * fresnel * 0.92 + vec3(1.0, 0.92, 0.84) * spec * 0.62;

  vec3 col = mix(darkCol, lightCol, uTheme);
  outColor = vec4(col, 0.94 * uAlpha);
}
`

const WIRE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;

uniform mat4 uProj;
uniform mat4 uModel;
uniform float uTime;
uniform float uMorph;

void main() {
  float d = sin(aPos.x * 3.1 + uTime * 0.9) * cos(aPos.y * 2.7 - uTime * 0.7) * sin(aPos.z * 3.4 + uTime * 0.55);
  vec3 pos = aPos * (1.0 + d * 0.085 * uMorph);
  gl_Position = uProj * uModel * vec4(pos, 1.0);
}
`

const WIRE_FS = `#version 300 es
precision highp float;
uniform vec4 uColor;
out vec4 outColor;
void main() {
  outColor = uColor;
}
`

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

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2)
  const nf = 1 / (near - far)
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ])
}

function mat4Model(tx: number, ty: number, tz: number, rx: number, ry: number, rz: number, scale: number): Float32Array {
  const cx = Math.cos(rx), sx = Math.sin(rx)
  const cy = Math.cos(ry), sy = Math.sin(ry)
  const cz = Math.cos(rz), sz = Math.sin(rz)

  const m00 = (cy * cz) * scale
  const m01 = (cy * sz) * scale
  const m02 = (-sy) * scale
  const m10 = (sx * sy * cz - cx * sz) * scale
  const m11 = (sx * sy * sz + cx * cz) * scale
  const m12 = (sx * cy) * scale
  const m20 = (cx * sy * cz + sx * sz) * scale
  const m21 = (cx * sy * sz - sx * cz) * scale
  const m22 = (cx * cy) * scale

  return new Float32Array([
    m00, m01, m02, 0,
    m10, m11, m12, 0,
    m20, m21, m22, 0,
    tx, ty, tz, 1,
  ])
}

let cleanupListeners: (() => void) | null = null

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return

  const ctx = gl
  const solidProg = createProgram(ctx, SOLID_VS, SOLID_FS)
  const wireProg = createProgram(ctx, WIRE_VS, WIRE_FS)

  const geo = buildGeodesic(2)
  const ring1 = buildRing(1.58, 96, 0.42, 0.18)
  const ring2 = buildRing(1.92, 112, -0.55, 0.34)

  // Solid VAO
  const solidVao = ctx.createVertexArray()!
  ctx.bindVertexArray(solidVao)
  const posBuf = ctx.createBuffer()!
  ctx.bindBuffer(ctx.ARRAY_BUFFER, posBuf)
  ctx.bufferData(ctx.ARRAY_BUFFER, geo.positions, ctx.STATIC_DRAW)
  ctx.enableVertexAttribArray(0)
  ctx.vertexAttribPointer(0, 3, ctx.FLOAT, false, 0, 0)

  const normBuf = ctx.createBuffer()!
  ctx.bindBuffer(ctx.ARRAY_BUFFER, normBuf)
  ctx.bufferData(ctx.ARRAY_BUFFER, geo.normals, ctx.STATIC_DRAW)
  ctx.enableVertexAttribArray(1)
  ctx.vertexAttribPointer(1, 3, ctx.FLOAT, false, 0, 0)

  const makeLineVao = (data: Float32Array) => {
    const vao = ctx.createVertexArray()!
    ctx.bindVertexArray(vao)
    const buf = ctx.createBuffer()!
    ctx.bindBuffer(ctx.ARRAY_BUFFER, buf)
    ctx.bufferData(ctx.ARRAY_BUFFER, data, ctx.STATIC_DRAW)
    ctx.enableVertexAttribArray(0)
    ctx.vertexAttribPointer(0, 3, ctx.FLOAT, false, 0, 0)
    return { vao, count: data.length / 3 }
  }

  const meshWire = makeLineVao(geo.wirePositions)
  const orbit1 = makeLineVao(ring1)
  const orbit2 = makeLineVao(ring2)
  ctx.bindVertexArray(null)

  const uSolidProj = ctx.getUniformLocation(solidProg, 'uProj')
  const uSolidModel = ctx.getUniformLocation(solidProg, 'uModel')
  const uSolidTime = ctx.getUniformLocation(solidProg, 'uTime')
  const uSolidTheme = ctx.getUniformLocation(solidProg, 'uTheme')
  const uSolidAlpha = ctx.getUniformLocation(solidProg, 'uAlpha')
  const uSolidCam = ctx.getUniformLocation(solidProg, 'uCamPos')

  const uWireProj = ctx.getUniformLocation(wireProg, 'uProj')
  const uWireModel = ctx.getUniformLocation(wireProg, 'uModel')
  const uWireTime = ctx.getUniformLocation(wireProg, 'uTime')
  const uWireMorph = ctx.getUniformLocation(wireProg, 'uMorph')
  const uWireColor = ctx.getUniformLocation(wireProg, 'uColor')

  let mouseX = 0
  let mouseY = 0
  let smoothX = 0
  let smoothY = 0
  let scrollY = window.scrollY
  let paused = false
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onMove = (e: MouseEvent) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1
    mouseY = (e.clientY / window.innerHeight) * 2 - 1
  }
  const onScroll = () => {
    scrollY = window.scrollY
  }
  const onVis = () => {
    paused = document.hidden
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = Math.max(1, Math.floor(w * dpr))
    canvas.height = Math.max(1, Math.floor(h * dpr))
    ctx.viewport(0, 0, canvas.width, canvas.height)
  }

  window.addEventListener('mousemove', onMove, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', resize, { passive: true })
  document.addEventListener('visibilitychange', onVis)
  resize()

  cleanupListeners = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', onVis)
  }

  const start = performance.now()
  const render = (now: number) => {
    rafId = requestAnimationFrame(render)
    if (paused) return

    const t = reducedMotion ? 0.8 : (now - start) * 0.001
    smoothX += (mouseX - smoothX) * 0.045
    smoothY += (mouseY - smoothY) * 0.045
    currentTheme += (targetTheme - currentTheme) * 0.08

    const aspect = canvas.width / Math.max(1, canvas.height)
    const proj = mat4Perspective(0.74, aspect, 0.1, 40.0)
    const scrollProgress = Math.min(scrollY / 680, 1.0)
    const scrollFade = 1.0 - scrollProgress * 0.82
    const isNarrow = canvas.clientWidth < 960
    const offsetX = isNarrow ? 0.0 : 1.48 + scrollProgress * 0.35
    const offsetY = isNarrow ? -0.18 : 0.14 - scrollProgress * 0.22
    const baseScale = isNarrow ? 0.82 : 1.02 - scrollProgress * 0.14
    const depthZ = -5.0 - scrollProgress * 0.9

    ctx.clearColor(0, 0, 0, 0)
    ctx.clear(ctx.COLOR_BUFFER_BIT | ctx.DEPTH_BUFFER_BIT)
    ctx.enable(ctx.DEPTH_TEST)
    ctx.enable(ctx.BLEND)
    ctx.blendFunc(ctx.SRC_ALPHA, ctx.ONE_MINUS_SRC_ALPHA)

    const rx = t * 0.22 + smoothY * 0.32 + scrollProgress * 0.45
    const ry = t * 0.31 + smoothX * 0.45
    const rz = Math.sin(t * 0.18) * 0.22
    const coreModel = mat4Model(offsetX, offsetY, depthZ, rx, ry, rz, baseScale)

    // 1. Solid faceted geodesic crystal
    ctx.useProgram(solidProg)
    ctx.uniformMatrix4fv(uSolidProj, false, proj)
    ctx.uniformMatrix4fv(uSolidModel, false, coreModel)
    ctx.uniform1f(uSolidTime, t)
    ctx.uniform1f(uSolidTheme, currentTheme)
    ctx.uniform1f(uSolidAlpha, scrollFade)
    ctx.uniform3f(uSolidCam, 0, 0, 0)
    ctx.bindVertexArray(solidVao)
    ctx.drawArrays(ctx.TRIANGLES, 0, geo.positions.length / 3)

    // 2. Crisp glowing wireframe overlay slightly expanded
    ctx.useProgram(wireProg)
    ctx.uniformMatrix4fv(uWireProj, false, proj)
    const wireModel = mat4Model(offsetX, offsetY, depthZ, rx, ry, rz, baseScale * 1.007)
    ctx.uniformMatrix4fv(uWireModel, false, wireModel)
    ctx.uniform1f(uWireTime, t)
    ctx.uniform1f(uWireMorph, 1.0)
    const wR = 1.0 - currentTheme * 0.08
    const wG = 0.46 - currentTheme * 0.12
    const wB = 0.14 - currentTheme * 0.08
    const wA = (0.46 + currentTheme * 0.14) * scrollFade
    ctx.uniform4f(uWireColor, wR, wG, wB, wA)
    ctx.bindVertexArray(meshWire.vao)
    ctx.drawArrays(ctx.LINES, 0, meshWire.count)

    // 3. Precision orbiting wireframe rings
    const r1Model = mat4Model(offsetX, offsetY, depthZ, rx * 0.45 + 0.5, -t * 0.24 + smoothX * 0.3, 0.2, baseScale)
    ctx.uniformMatrix4fv(uWireModel, false, r1Model)
    ctx.uniform1f(uWireMorph, 0.0)
    ctx.uniform4f(uWireColor, 0.96, 0.44, 0.12, (0.46 + currentTheme * 0.12) * scrollFade)
    ctx.bindVertexArray(orbit1.vao)
    ctx.drawArrays(ctx.LINES, 0, orbit1.count)

    const r2Model = mat4Model(offsetX, offsetY, depthZ, -rx * 0.3 - 0.3, t * 0.16 - smoothX * 0.2, -0.35, baseScale)
    ctx.uniformMatrix4fv(uWireModel, false, r2Model)
    const ring2Tone = currentTheme > 0.5 ? [0.16, 0.19, 0.25, 0.32 * scrollFade] : [0.78, 0.84, 0.94, 0.24 * scrollFade]
    ctx.uniform4f(uWireColor, ring2Tone[0], ring2Tone[1], ring2Tone[2], ring2Tone[3])
    ctx.bindVertexArray(orbit2.vao)
    ctx.drawArrays(ctx.LINES, 0, orbit2.count)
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
  opacity: 0.96;
}
</style>
