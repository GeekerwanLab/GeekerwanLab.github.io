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

const VS_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  // Single full-screen triangle covering [-1, 1]
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`

const FS_SRC = `#version 300 es
precision highp float;

in vec2 vUv;

uniform vec2 uRes;
uniform float uTime;
uniform float uTheme;    // 0.0 = dark, 1.0 = light
uniform vec2 uMouse;     // smoothed [-1, 1]
uniform float uScroll;   // [0, 1] scroll fade

out vec4 outColor;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Sculpted (2,3) trefoil / Mobius torus-knot SDF with CNC-machined longitudinal flutes
// Zero polygons, zero backface bleed-through, infinitely smooth curvature.
vec2 mapScene(vec3 p) {
  // Slow sculptural rotation + subtle cursor parallax
  p.xz *= rot(uTime * 0.24 + uMouse.x * 0.42);
  p.yz *= rot(0.32 + sin(uTime * 0.19) * 0.18 + uMouse.y * 0.28);

  // Polar sweep around major ring
  float rMajor = 1.02;
  float phi = atan(p.z, p.x);
  vec2 q = vec2(length(p.xz) - rMajor, p.y);

  // 3/2 Mobius twist along major angle (creates interlocking continuous 3-lobe ribbon)
  float twist = phi * 1.5 + uTime * 0.32;
  vec2 qt = rot(twist) * q;

  // Split cross-section into twin braided strands that weave continuously
  float braid = 0.27 + 0.03 * sin(phi * 3.0 - uTime * 0.6);
  vec2 dStrandA = qt - vec2(braid, 0.0);
  vec2 dStrandB = qt + vec2(braid, 0.0);

  // Elongated architectural chamfered ribbon cross-section (squircle / machined bar)
  vec2 sA = abs(dStrandA) / vec2(0.165, 0.115);
  float rA = (pow(pow(sA.x, 4.0) + pow(sA.y, 4.0), 0.25) - 1.0) * 0.115;

  vec2 sB = abs(dStrandB) / vec2(0.165, 0.115);
  float rB = (pow(pow(sB.x, 4.0) + pow(sB.y, 4.0), 0.25) - 1.0) * 0.115;

  // Subtle precision machined grooves along the ribbon
  float angleA = atan(dStrandA.y, dStrandA.x);
  float angleB = atan(dStrandB.y, dStrandB.x);
  float fluteA = sin(angleA * 6.0) * 0.0045;
  float fluteB = sin(angleB * 6.0) * 0.0045;

  float dRibbon = min(rA + fluteA, rB + fluteB);

  // Inner floating precision halo ring (thin machined accent band)
  vec3 pr = p;
  pr.xy *= rot(-uTime * 0.35);
  pr.yz *= rot(1.12);
  vec2 qr = vec2(length(pr.xz) - 1.56, pr.y);
  float dRing = length(qr) - 0.018;

  // Return (signed distance, material id: 0 = braided sculpture, 1 = ember ring)
  return (dRibbon < dRing) ? vec2(dRibbon * 0.72, 0.0) : vec2(dRing * 0.85, 1.0);
}

vec3 calcNormal(vec3 p) {
  const float e = 0.0018;
  vec2 h = vec2(e, -e);
  return normalize(
    h.xyy * mapScene(p + h.xyy).x +
    h.yyx * mapScene(p + h.yyx).x +
    h.yxy * mapScene(p + h.yxy).x +
    h.xxx * mapScene(p + h.xxx).x
  );
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  float w = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.055 * float(i);
    float d = mapScene(p + n * h).x;
    occ += (h - d) * w;
    w *= 0.62;
  }
  return clamp(1.0 - occ * 2.2, 0.15, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float aspect = uRes.x / max(uRes.y, 1.0);
  bool isDesktop = aspect > 1.12;

  // Position sculpture cleanly on the right on desktop, clear of navbar & hero text
  vec2 anchor = isDesktop
    ? vec2(0.56 + uScroll * 0.18, -0.04 + uScroll * 0.08)
    : vec2(0.0, -0.18 + uScroll * 0.14);

  vec2 p2 = uv - anchor;

  // Subtle architectural engineering dot-grid in hero space
  vec2 gridUv = (gl_FragCoord.xy / 44.0);
  vec2 gridCell = fract(gridUv) - 0.5;
  float dotMask = smoothstep(0.06, 0.02, length(gridCell));
  float gridFalloff = smoothstep(1.05, 0.18, length(p2)) * (1.0 - smoothstep(0.0, 0.65, uScroll));

  // Camera setup (slightly further back so the silhouette stays refined & uncrowded)
  vec3 ro = vec3(0.0, 0.0, isDesktop ? 4.85 : 5.35);
  vec3 rd = normalize(vec3(p2, -1.78));

  // Raymarch with bounding-sphere early exit for ultra-fast 60fps performance
  float t = 0.0;
  float hit = -1.0;
  float matId = 0.0;
  float minGlow = 1e5;

  // Bounding sphere radius 1.85 around origin
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.92 * 1.92;
  float disc = b * b - c;

  if (disc > 0.0) {
    float tStart = max(0.0, -b - sqrt(disc));
    float tEnd = min(8.0, -b + sqrt(disc));
    t = tStart;
    for (int i = 0; i < 64; i++) {
      vec3 pos = ro + rd * t;
      vec2 res = mapScene(pos);
      minGlow = min(minGlow, res.x);
      if (res.x < 0.0014) {
        hit = t;
        matId = res.y;
        break;
      }
      t += res.x;
      if (t > tEnd) break;
    }
  }

  // Smooth visibility envelope: fade quickly when scrolling past Hero + protect top navbar & left hero text
  float scrollVis = 1.0 - smoothstep(0.0, 0.62, uScroll) * 0.94;
  float topSafe = smoothstep(0.50, 0.28, uv.y);
  float leftSafe = isDesktop ? smoothstep(-0.14, 0.22, uv.x) : 1.0;
  float visibility = scrollVis * topSafe * leftSafe;

  // Ambient soft studio ember aura behind the sculpture (low-key, never glaring)
  float aura = exp(-length(p2) * 2.6);
  vec3 darkAura = vec3(1.0, 0.40, 0.09) * aura * 0.09 + vec3(0.30, 0.48, 0.95) * exp(-length(p2 + vec2(0.35, -0.25)) * 2.8) * 0.04;
  vec3 lightAura = vec3(0.92, 0.38, 0.08) * aura * 0.06;
  vec3 bgGlow = mix(darkAura, lightAura, uTheme) * visibility;

  // Subtle dot grid color
  vec3 gridCol = mix(vec3(1.0, 0.60, 0.36), vec3(0.20, 0.24, 0.32), uTheme);
  float gridAlpha = dotMask * gridFalloff * mix(0.13, 0.09, uTheme) * topSafe;

  if (hit > 0.0) {
    vec3 pos = ro + rd * hit;
    vec3 N = calcNormal(pos);
    vec3 V = -rd;
    float ao = calcAO(pos, N);

    // Three-point low-key studio lighting
    vec3 Lkey = normalize(vec3(2.4, 3.0, 3.6));
    vec3 Lrim = normalize(vec3(-2.8, -1.2, 1.4));
    vec3 Lfill = normalize(vec3(0.4, -2.5, 2.2));

    float diffKey = max(dot(N, Lkey), 0.0);
    float diffRim = max(dot(N, Lrim), 0.0);
    float diffFill = max(dot(N, Lfill), 0.0);

    vec3 Hkey = normalize(Lkey + V);
    vec3 Hrim = normalize(Lrim + V);
    float specKey = pow(max(dot(N, Hkey), 0.0), 72.0);
    float specSoft = pow(max(dot(N, Hkey), 0.0), 16.0);
    float specRim = pow(max(dot(N, Hrim), 0.0), 32.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

    // Subtle reflection sweep
    vec3 R = reflect(-V, N);
    float envGrad = smoothstep(-0.6, 0.85, R.y);

    vec3 col;
    if (matId < 0.5) {
      // Sculpted braided ribbon — restrained obsidian-titanium luxury finish
      vec3 darkMetal = mix(vec3(0.032, 0.038, 0.054), vec3(0.10, 0.115, 0.155), envGrad) * (0.42 + 0.58 * diffKey);
      vec3 darkRimCol = mix(vec3(0.95, 0.36, 0.07), vec3(1.0, 0.62, 0.24), envGrad);
      vec3 darkFinal = darkMetal * ao
        + vec3(0.85, 0.90, 0.98) * specKey * 0.44
        + vec3(0.36, 0.50, 0.85) * diffFill * 0.10 * ao
        + darkRimCol * (fresnel * 0.68 + diffRim * 0.18 + specRim * 0.24);

      vec3 lightMetal = mix(vec3(0.24, 0.27, 0.33), vec3(0.48, 0.52, 0.59), envGrad) * (0.48 + 0.52 * diffKey);
      vec3 lightRimCol = mix(vec3(0.86, 0.30, 0.05), vec3(0.96, 0.50, 0.14), envGrad);
      vec3 lightFinal = lightMetal * ao
        + vec3(0.98, 0.97, 0.95) * (specKey * 0.52 + specSoft * 0.12)
        + lightRimCol * (fresnel * 0.58 + diffRim * 0.18 + specRim * 0.22);

      col = mix(darkFinal, lightFinal, uTheme);
    } else {
      // Precision low-key ember accent ring
      vec3 ember = mix(vec3(0.85, 0.36, 0.09), vec3(1.0, 0.64, 0.30), fresnel + specKey * 0.45);
      vec3 lightEmber = mix(vec3(0.78, 0.28, 0.04), vec3(0.94, 0.50, 0.16), fresnel + specKey * 0.4);
      col = mix(ember, lightEmber, uTheme) * (0.52 + 0.32 * diffKey);
    }

    // Tone-map softly (ACES-inspired curve)
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    outColor = vec4(col, visibility);
  } else {
    float edgeHalo = (minGlow < 1.0) ? exp(-max(minGlow, 0.0) * 16.0) * 0.14 * visibility : 0.0;
    vec3 haloCol = mix(vec3(0.95, 0.40, 0.10), vec3(0.88, 0.34, 0.07), uTheme) * edgeHalo;
    vec3 finalBg = bgGlow + haloCol + gridCol * gridAlpha;
    float alpha = clamp(length(bgGlow) * 2.0 + edgeHalo + gridAlpha, 0.0, 0.72);
    outColor = vec4(finalBg, alpha);
  }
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

let cleanupListeners: (() => void) | null = null

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return

  const ctx = gl
  const prog = ctx.createProgram()!
  ctx.attachShader(prog, compileShader(ctx, ctx.VERTEX_SHADER, VS_SRC))
  ctx.attachShader(prog, compileShader(ctx, ctx.FRAGMENT_SHADER, FS_SRC))
  ctx.linkProgram(prog)
  if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) {
    throw new Error(ctx.getProgramInfoLog(prog) || 'Program link error')
  }

  const vao = ctx.createVertexArray()!
  const uRes = ctx.getUniformLocation(prog, 'uRes')
  const uTime = ctx.getUniformLocation(prog, 'uTime')
  const uTheme = ctx.getUniformLocation(prog, 'uTheme')
  const uMouse = ctx.getUniformLocation(prog, 'uMouse')
  const uScroll = ctx.getUniformLocation(prog, 'uScroll')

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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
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

    const t = reducedMotion ? 1.2 : (now - start) * 0.001
    smoothX += (mouseX - smoothX) * 0.045
    smoothY += (mouseY - smoothY) * 0.045
    currentTheme += (targetTheme - currentTheme) * 0.08
    const scrollProgress = Math.min(scrollY / 720, 1.0)

    ctx.clearColor(0, 0, 0, 0)
    ctx.clear(ctx.COLOR_BUFFER_BIT)
    ctx.useProgram(prog)
    ctx.bindVertexArray(vao)
    ctx.uniform2f(uRes, canvas.width, canvas.height)
    ctx.uniform1f(uTime, t)
    ctx.uniform1f(uTheme, currentTheme)
    ctx.uniform2f(uMouse, smoothX, smoothY)
    ctx.uniform1f(uScroll, scrollProgress)
    ctx.drawArrays(ctx.TRIANGLES, 0, 3)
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
