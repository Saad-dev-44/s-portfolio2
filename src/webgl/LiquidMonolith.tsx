import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { HERO_PILLARS, HERO_REALITY_COMPARISON } from '../data/portfolio'
import { appStore, recordInteraction, sayWhisper, useStore, type FinishId } from '../core/state'
import { acoustic } from '../core/sound'

const VERT = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(P[gl_VertexID], 0.0, 1.0);
}`

/**
 * HOROLOGICAL ARCHITECTURAL CORE — Multi-Material WebGL2 GLSL ES 3.00 SDF Raymarcher.
 * Materials:
 *   0.0 = Brushed Anodized Titanium-Carbon (outer precision-fluted chamfered bezel)
 *   1.0 = High-Polish Precious Accent Metal (18k Gold / Acid Volt / Swiss Vermilion inner tourbillon & satellites)
 *   2.0 = Faceted Crystalline Prism Core (internal luminous caustic heart)
 */
const FRAG = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_rot;       // orbit angles (x=pitch, y=yaw)
uniform vec2 u_pointer;   // -1..1 studio key-light offset
uniform vec3 u_weights;   // morph weights (w0, w1, w2)
uniform vec3 u_metal;     // brushed titanium specular tint
uniform vec3 u_accent;    // precious metal / rim accent
uniform vec3 u_base;      // dark body albedo
uniform float u_lightBg;  // 0 = dark studio, 1 = titanium daylight
uniform float u_explode;  // 0..1 exploded assembly inspection
uniform float u_chaos;    // 0..1 "3 Freelancers & A Prayer" thermal wobble
uniform float u_pulse;    // 0..1 harmonic shockwave decay

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float sdRoundBox2(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdRoundBox3(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

// Machined chamfered horological bezel ring with optional radial teeth fluting
float sdMachinedRing(vec3 p, float radius, vec2 section, float bevel, float teeth, float toothDepth) {
  float r = length(p.xz);
  vec2 q = vec2(r - radius, p.y);
  float d = sdRoundBox2(q, section, bevel);
  if (teeth > 0.5) {
    float ang = atan(p.z, p.x);
    float flute = cos(ang * teeth);
    // Carve crisp watchmaker flutes along the outer perimeter only
    float outerMask = smoothstep(-0.01, 0.03, q.x);
    d += flute * toothDepth * outerMask;
  }
  return d;
}

vec2 minMat(vec2 a, vec2 b) {
  return (a.x < b.x) ? a : b;
}

// Form 0: Precision Horological Tourbillon Gimbal + Faceted Core
vec2 formTourbillon(vec3 p, float t, float ex, float ch) {
  float jitter1 = ch * 0.28 * sin(t * 7.3);
  float jitter2 = ch * 0.36 * cos(t * 9.1 + 1.2);

  // Outer brushed carbon-titanium fluted bezel
  vec3 p1 = p;
  p1.z -= ex * 0.30;
  p1.xy *= rot2(0.38 + jitter1);
  p1.xz *= rot2(t * 0.22);
  float outer = sdMachinedRing(p1, 0.94 + ex * 0.08, vec2(0.068, 0.095), 0.018, 36.0, 0.0075);
  vec2 res = vec2(outer, 0.0);

  // Middle precious-metal tourbillon cage ring
  vec3 p2 = p;
  p2.yz *= rot2(1.02 + jitter2);
  p2.xy *= rot2(-t * 0.34);
  float mid = sdMachinedRing(p2, 0.71 + ex * 0.05, vec2(0.048, 0.072), 0.015, 24.0, 0.0045);
  res = minMat(res, vec2(mid, 1.0));

  // Inner inclined precision vernier ring
  vec3 p3 = p;
  p3.z += ex * 0.28;
  p3.xz *= rot2(0.74);
  p3.yz *= rot2(t * 0.42 - jitter1 * 1.4);
  float inner = sdMachinedRing(p3, 0.49 + ex * 0.03, vec2(0.036, 0.052), 0.012, 0.0, 0.0);
  res = minMat(res, vec2(inner, 0.0));

  // Orbiting telemetry satellites
  for (int i = 0; i < 3; i++) {
    float fi = float(i) * 2.0943951 + t * (0.62 + ch * 1.1);
    vec3 sp = p1 - vec3(cos(fi) * (0.94 + ex * 0.08), 0.0, sin(fi) * (0.94 + ex * 0.08));
    float sat = length(sp) - 0.046;
    res = minMat(res, vec2(sat, 1.0));
  }

  // Central faceted twisted prism core
  vec3 pc = p;
  pc.xz *= rot2(-t * 0.55);
  pc.xy *= rot2(0.45 + jitter2);
  float oct = sdOctahedron(pc, 0.34 + 0.015 * sin(t * 2.4));
  float box = sdRoundBox3(pc, vec3(0.19), 0.03);
  float crystal = mix(oct, box, 0.38);
  res = minMat(res, vec2(crystal, 2.0));

  return res;
}

// Form 1: Faceted Helical Architectural Rotor + Twin Halo
vec2 formHelix(vec3 p, float t, float ex, float ch) {
  vec3 q = p;
  q.xz *= rot2(p.y * (1.85 + ch * 1.5) - t * 0.55);
  float column = sdRoundBox3(q, vec3(0.28 + ex * 0.04, 0.76, 0.28 + ex * 0.04), 0.045) * 0.72;
  // Carve precious golden channel along the twisted faces
  float coreBar = sdRoundBox3(q, vec3(0.14, 0.80, 0.31 + ex * 0.04), 0.025) * 0.72;
  vec2 res = minMat(vec2(column, 0.0), vec2(coreBar, 2.0));

  // Floating precision halo rings around the helix
  vec3 h1 = p - vec3(0.0, 0.32 + ex * 0.22, 0.0);
  h1.xy *= rot2(0.22 + ch * 0.3 * sin(t * 8.0));
  h1.xz *= rot2(t * 0.4);
  float ringTop = sdMachinedRing(h1, 0.76 + ex * 0.1, vec2(0.042, 0.055), 0.014, 30.0, 0.005);

  vec3 h2 = p - vec3(0.0, -0.32 - ex * 0.22, 0.0);
  h2.xy *= rot2(-0.22);
  h2.xz *= rot2(-t * 0.4);
  float ringBot = sdMachinedRing(h2, 0.76 + ex * 0.1, vec2(0.042, 0.055), 0.014, 30.0, 0.005);

  res = minMat(res, vec2(min(ringTop, ringBot), 1.0));
  return res;
}

// Form 2: Parabolic Concentric Revenue Collector Array
vec2 formCollector(vec3 p, float t, float ex, float ch) {
  vec3 q = p;
  q.xy *= rot2(0.34 + ch * 0.25 * sin(t * 6.5));
  q.xz *= rot2(t * 0.24);

  vec3 rOuterP = q - vec3(0.0, -0.14 - ex * 0.22, 0.0);
  float rOuter = sdMachinedRing(rOuterP, 0.96, vec2(0.065, 0.085), 0.02, 40.0, 0.006);

  vec3 rMidP = q - vec3(0.0, 0.04, 0.0);
  float rMid = sdMachinedRing(rMidP, 0.64 + ex * 0.06, vec2(0.048, 0.068), 0.016, 24.0, 0.004);

  vec3 rInnerP = q - vec3(0.0, 0.22 + ex * 0.22, 0.0);
  float rInner = sdMachinedRing(rInnerP, 0.36 + ex * 0.04, vec2(0.036, 0.05), 0.012, 0.0, 0.0);

  vec3 pc = q - vec3(0.0, 0.22 + ex * 0.32 + 0.03 * sin(t * 2.0), 0.0);
  pc.xz *= rot2(t * 0.8);
  float jewel = sdOctahedron(pc, 0.24);

  vec2 res = vec2(rOuter, 0.0);
  res = minMat(res, vec2(rMid, 1.0));
  res = minMat(res, vec2(rInner, 0.0));
  res = minMat(res, vec2(jewel, 2.0));
  return res;
}

vec2 mapScene(vec3 p) {
  p.yz *= rot2(u_rot.x);
  p.xz *= rot2(u_rot.y);

  // Evaluate dominant form(s) and blend distances cleanly while preserving crisp material IDs
  vec2 f0 = u_weights.x > 0.005 ? formTourbillon(p, u_time, u_explode, u_chaos) : vec2(4.0, 0.0);
  vec2 f1 = u_weights.y > 0.005 ? formHelix(p, u_time, u_explode, u_chaos) : vec2(4.0, 0.0);
  vec2 f2 = u_weights.z > 0.005 ? formCollector(p, u_time, u_explode, u_chaos) : vec2(4.0, 0.0);

  float d = 0.0;
  float totalW = 0.0;
  if (u_weights.x > 0.005) { d += u_weights.x * f0.x; totalW += u_weights.x; }
  if (u_weights.y > 0.005) { d += u_weights.y * f1.x; totalW += u_weights.y; }
  if (u_weights.z > 0.005) { d += u_weights.z * f2.x; totalW += u_weights.z; }
  d /= max(totalW, 0.001);

  // Pick material ID from whichever active form has highest weight & closest surface
  vec2 best = f0;
  if (u_weights.y > u_weights.x && u_weights.y >= u_weights.z) best = f1;
  else if (u_weights.z > u_weights.x && u_weights.z > u_weights.y) best = f2;

  return vec2(d, best.y);
}

vec3 calcNormal(vec3 p) {
  const vec2 e = vec2(0.0014, -0.0014);
  return normalize(
    e.xyy * mapScene(p + e.xyy).x +
    e.yyx * mapScene(p + e.yyx).x +
    e.yxy * mapScene(p + e.yxy).x +
    e.xxx * mapScene(p + e.xxx).x
  );
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 4; i++) {
    float h = 0.03 + 0.08 * float(i);
    float d = mapScene(pos + h * nor).x;
    occ += (h - d) * sca;
    sca *= 0.68;
  }
  return clamp(1.0 - 2.3 * occ, 0.12, 1.0);
}

// High-contrast studio HDR softbox environment reflection
vec3 studioEnv(vec3 r, vec3 accentTint) {
  float topStrip = smoothstep(0.32, 0.94, r.y) * smoothstep(-0.35, 0.45, r.x);
  float rimStrip = pow(clamp(1.0 - abs(r.y - 0.12), 0.0, 1.0), 8.0) * smoothstep(0.15, 0.9, abs(r.x));
  float warmKick = smoothstep(0.15, 0.92, -r.y) * 0.42;

  vec3 col = vec3(0.035, 0.04, 0.05) + u_metal * 0.12;
  col += u_metal * topStrip * 1.45;
  col += mix(u_metal, accentTint, 0.55) * rimStrip * 0.95;
  col += accentTint * warmKick * 0.9;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);

  vec3 ro = vec3(0.0, 0.04, 3.22);
  vec3 rd = normalize(vec3(uv, -1.62));

  // Chaos mode shifts accent toward warning molten amber-red
  vec3 activeAccent = mix(u_accent, vec3(0.95, 0.30, 0.24), u_chaos * 0.85);

  // Subtle architectural studio pedestal glow beneath the core
  float radial = length(uv);
  float studioHalo = exp(-radial * radial * 2.9) * (u_lightBg > 0.5 ? 0.10 : 0.16);
  vec3 bgGlow = mix(u_metal, activeAccent, 0.6) * studioHalo;

  // Analytical bounding-sphere cull (r = 1.48)
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 2.20;
  float disc = b * b - c;
  if (disc < 0.0) {
    fragColor = vec4(bgGlow, studioHalo * 0.8);
    return;
  }

  float t = max(0.0, -b - sqrt(disc));
  float tMax = -b + sqrt(disc);
  bool hit = false;
  float matId = 0.0;

  for (int i = 0; i < 48; i++) {
    vec2 h = mapScene(ro + rd * t);
    if (h.x < 0.0014) {
      hit = true;
      matId = h.y;
      break;
    }
    t += h.x;
    if (t > tMax) break;
  }

  if (!hit) {
    // Subtle studio floor shadow / reflection ellipse at y = -1.16
    float floorAlpha = 0.0;
    vec3 floorCol = bgGlow;
    if (rd.y < -0.05) {
      float tf = (-1.18 - ro.y) / rd.y;
      if (tf > 0.0 && tf < 6.0) {
        vec3 fp = ro + rd * tf;
        float fd = length(fp.xz);
        float ped = exp(-fd * fd * 2.4) * 0.26;
        float ringLine = smoothstep(0.018, 0.0, abs(fd - 0.92)) * 0.28;
        floorCol += activeAccent * (ped * 0.45 + ringLine);
        floorAlpha = ped + ringLine;
      }
    }
    fragColor = vec4(floorCol, clamp(studioHalo * 0.8 + floorAlpha, 0.0, 1.0));
    return;
  }

  vec3 pos = ro + rd * t;
  vec3 nor = calcNormal(pos);

  // Subtle brushed metal grain on carbon-titanium material (matId == 0)
  if (matId < 0.5) {
    float grain = sin(pos.x * 110.0 + pos.z * 110.0) * 0.025;
    nor = normalize(nor + vec3(grain, 0.0, -grain));
  }

  vec3 V = -rd;
  float ao = calcAO(pos, nor);

  vec3 keyDir = normalize(vec3(0.65 + u_pointer.x * 0.5, 0.82 - u_pointer.y * 0.4, 0.88));
  vec3 rimDir = normalize(vec3(-0.88, -0.32, -0.45));

  float diffKey = max(dot(nor, keyDir), 0.0);
  float diffRim = max(dot(nor, rimDir), 0.0);

  vec3 H = normalize(keyDir + V);
  float fresnel = pow(1.0 - max(dot(nor, V), 0.0), 3.8);
  vec3 refl = studioEnv(reflect(-V, nor), activeAccent);

  vec3 col;
  if (matId < 0.5) {
    // MAT 0: Brushed Forged Titanium-Carbon
    float spec = pow(max(dot(nor, H), 0.0), 42.0);
    vec3 body = u_lightBg > 0.5 ? mix(u_base, u_metal, 0.42) : u_base;
    col = body * (0.24 + 0.72 * diffKey) * ao;
    col += refl * mix(0.28, 0.82, fresnel) * ao;
    col += u_metal * spec * 0.85;
    col += activeAccent * (diffRim * 0.34 + fresnel * 0.36);
  } else if (matId < 1.5) {
    // MAT 1: High-Polish 18k Champagne Gold / Volt / Vermilion Bezel
    float specSharp = pow(max(dot(nor, H), 0.0), 96.0);
    float specBroad = pow(max(dot(nor, H), 0.0), 18.0);
    col = activeAccent * (0.28 + 0.68 * diffKey) * ao;
    col += refl * activeAccent * 1.15 * ao;
    col += mix(activeAccent, vec3(1.0), 0.55) * specSharp * 1.35;
    col += activeAccent * specBroad * 0.38;
  } else {
    // MAT 2: Faceted Crystalline Prism Core with internal glow
    float specDiamond = pow(max(dot(nor, H), 0.0), 128.0);
    float coreEnergy = 0.55 + 0.45 * sin(u_time * 2.6 - length(pos) * 6.0);
    col = mix(u_base, activeAccent, 0.38) * ao;
    col += refl * 1.25;
    col += activeAccent * (0.42 * coreEnergy + fresnel * 0.95);
    col += vec3(1.0) * specDiamond * 1.5;
  }

  // Click harmonic pulse wave sweeping radially outward from the core
  if (u_pulse > 0.01) {
    float waveR = (1.0 - u_pulse) * 1.45;
    float band = smoothstep(0.14, 0.0, abs(length(pos) - waveR));
    col += activeAccent * band * u_pulse * 1.6;
  }

  // ACES filmic tone curve + gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));

  float edgeAA = smoothstep(0.0, 0.07, max(dot(nor, V), 0.06));
  fragColor = vec4(col, edgeAA);
}`

interface PaletteUniforms {
  metal: [number, number, number]
  accent: [number, number, number]
  base: [number, number, number]
  lightBg: number
}

const PALETTES: Record<FinishId, PaletteUniforms> = {
  obsidian: {
    metal: [0.84, 0.85, 0.89],
    accent: [0.92, 0.75, 0.46],
    base: [0.06, 0.07, 0.095],
    lightBg: 0,
  },
  neon: {
    metal: [0.82, 0.88, 0.94],
    accent: [0.78, 1.0, 0.18],
    base: [0.045, 0.06, 0.08],
    lightBg: 0,
  },
  titanium: {
    metal: [0.68, 0.70, 0.74],
    accent: [0.86, 0.27, 0.15],
    base: [0.34, 0.35, 0.38],
    lightBg: 1,
  },
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

// Project a 3D anchor point using the exact inverse rotation applied in mapScene
function project3D(
  x: number,
  y: number,
  z: number,
  pitch: number,
  yaw: number,
): { sx: number; sy: number; behind: boolean } {
  // Inverse of p.yz *= rot2(pitch); p.xz *= rot2(yaw)
  const cosY = Math.cos(-yaw)
  const sinY = Math.sin(-yaw)
  const x1 = x * cosY - z * sinY
  const z1 = x * sinY + z * cosY

  const cp = Math.cos(-pitch)
  const sp = Math.sin(-pitch)
  const y2 = y * cp - z1 * sp
  const z2 = y * sp + z1 * cp

  const camZ = 3.22 - z2
  const fov = 1.62
  const scale = fov / Math.max(0.4, camZ)
  // Map to 0..100 SVG viewBox coordinates
  const sx = 50 + x1 * scale * 100
  const sy = 50 - (y2 - 0.04) * scale * 100
  return { sx, sy, behind: z2 < -0.55 }
}

export function LiquidMonolith() {
  const finish = useStore(appStore, (s) => s.finish)
  const pillar = useStore(appStore, (s) => s.heroPillar)
  const heroChaos = useStore(appStore, (s) => s.heroChaos)

  const [exploded, setExploded] = useState(false)
  const [dragging, setDragging] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lineRefs = useRef<(SVGLineElement | null)[]>([null, null, null])
  const dotRefs = useRef<(SVGCircleElement | null)[]>([null, null, null])
  const tagRefs = useRef<(HTMLDivElement | null)[]>([null, null, null])

  const stateRef = useRef({
    finish,
    pillar,
    exploded: false,
    chaos: false,
    weights: [1, 0, 0] as [number, number, number],
    metal: [...PALETTES[finish].metal] as [number, number, number],
    accent: [...PALETTES[finish].accent] as [number, number, number],
    base: [...PALETTES[finish].base] as [number, number, number],
    lightBg: PALETTES[finish].lightBg,
    explodeVal: 0,
    chaosVal: 0,
    pulseVal: 0,
    rotX: 0.24,
    rotY: -0.35,
    velX: 0,
    velY: 0.0042,
    dragging: false,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    ptrX: 0,
    ptrY: 0,
    visible: true,
  })

  stateRef.current.finish = finish
  stateRef.current.pillar = pillar
  stateRef.current.exploded = exploded
  stateRef.current.chaos = heroChaos

  const triggerPulse = () => {
    stateRef.current.pulseVal = 1.0
    acoustic.confirm()
    recordInteraction()
  }

  useEffect(() => {
    const stageEl = stageRef.current
    if (!stageEl) return
    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(stageEl)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    })

    let raf = 0
    const start = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const updateProjectedCallouts = (t: number, rotX: number, rotY: number, ex: number) => {
      // 3 spatial anchor points on outer gimbal, inner tourbillon, and crystal core
      const anchors: [number, number, number, number, number][] = [
        [Math.cos(t * 0.22 + 0.5) * (0.94 + ex * 0.08), 0.28, Math.sin(t * 0.22 + 0.5) * 0.4, 15, 16],
        [-0.68 - ex * 0.08, -0.22, 0.35, 14, 80],
        [0.18, 0.14 + ex * 0.16, 0.22, 84, 22],
      ]

      for (let i = 0; i < 3; i++) {
        const [ax, ay, az, tx, ty] = anchors[i]
        const proj = project3D(ax, ay, az, rotX, rotY)
        const line = lineRefs.current[i]
        const dot = dotRefs.current[i]
        const tag = tagRefs.current[i]
        const opacity = proj.behind ? '0.32' : '0.92'
        if (line) {
          line.setAttribute('x1', proj.sx.toFixed(1))
          line.setAttribute('y1', proj.sy.toFixed(1))
          line.setAttribute('x2', String(tx))
          line.setAttribute('y2', String(ty))
          line.style.opacity = opacity
        }
        if (dot) {
          dot.setAttribute('cx', proj.sx.toFixed(1))
          dot.setAttribute('cy', proj.sy.toFixed(1))
          dot.style.opacity = opacity
        }
        if (tag) {
          tag.style.opacity = proj.behind ? '0.62' : '1'
        }
      }
    }

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG)
      const prog = gl.createProgram()

      if (vs && fs && prog) {
        gl.attachShader(prog, vs)
        gl.attachShader(prog, fs)
        gl.linkProgram(prog)

        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          const uRes = gl.getUniformLocation(prog, 'u_res')
          const uTime = gl.getUniformLocation(prog, 'u_time')
          const uRot = gl.getUniformLocation(prog, 'u_rot')
          const uPtr = gl.getUniformLocation(prog, 'u_pointer')
          const uWeights = gl.getUniformLocation(prog, 'u_weights')
          const uMetal = gl.getUniformLocation(prog, 'u_metal')
          const uAccent = gl.getUniformLocation(prog, 'u_accent')
          const uBase = gl.getUniformLocation(prog, 'u_base')
          const uLightBg = gl.getUniformLocation(prog, 'u_lightBg')
          const uExplode = gl.getUniformLocation(prog, 'u_explode')
          const uChaos = gl.getUniformLocation(prog, 'u_chaos')
          const uPulse = gl.getUniformLocation(prog, 'u_pulse')

          const vao = gl.createVertexArray()
          gl.bindVertexArray(vao)

          const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.45)
            const rect = canvas.getBoundingClientRect()
            const w = Math.max(240, Math.floor(rect.width * dpr))
            const h = Math.max(240, Math.floor(rect.height * dpr))
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w
              canvas.height = h
            }
          }
          resize()
          const ro = new ResizeObserver(resize)
          ro.observe(canvas)

          const render = (now: number) => {
            const s = stateRef.current
            if (s.visible) {
              const t = reduced ? 1.5 : (now - start) * 0.001

              const targetW: [number, number, number] = [
                s.pillar === 0 ? 1 : 0,
                s.pillar === 1 ? 1 : 0,
                s.pillar === 2 ? 1 : 0,
              ]
              for (let i = 0; i < 3; i++) {
                s.weights[i] += (targetW[i] - s.weights[i]) * 0.085
              }

              const pal = PALETTES[s.finish]
              for (let i = 0; i < 3; i++) {
                s.metal[i] += (pal.metal[i] - s.metal[i]) * 0.09
                s.accent[i] += (pal.accent[i] - s.accent[i]) * 0.09
                s.base[i] += (pal.base[i] - s.base[i]) * 0.09
              }
              s.lightBg += (pal.lightBg - s.lightBg) * 0.09
              s.explodeVal += ((s.exploded ? 1 : 0) - s.explodeVal) * 0.09
              s.chaosVal += ((s.chaos ? 1 : 0) - s.chaosVal) * 0.09
              s.pulseVal = Math.max(0, s.pulseVal - 0.022)

              if (!s.dragging && !reduced) {
                s.rotY += s.velY
                s.rotX += s.velX
                s.velX *= 0.94
                const idleSpeed = s.chaos ? 0.011 : 0.0042
                s.velY = s.velY * 0.96 + idleSpeed * 0.04
                s.rotX += (0.24 - s.rotX) * 0.012
              }

              gl.viewport(0, 0, canvas.width, canvas.height)
              gl.clearColor(0, 0, 0, 0)
              gl.clear(gl.COLOR_BUFFER_BIT)
              gl.useProgram(prog)
              gl.uniform2f(uRes, canvas.width, canvas.height)
              gl.uniform1f(uTime, t)
              gl.uniform2f(uRot, s.rotX, s.rotY)
              gl.uniform2f(uPtr, s.ptrX, s.ptrY)
              gl.uniform3fv(uWeights, s.weights)
              gl.uniform3fv(uMetal, s.metal)
              gl.uniform3fv(uAccent, s.accent)
              gl.uniform3fv(uBase, s.base)
              gl.uniform1f(uLightBg, s.lightBg)
              gl.uniform1f(uExplode, s.explodeVal)
              gl.uniform1f(uChaos, s.chaosVal)
              gl.uniform1f(uPulse, s.pulseVal)
              gl.drawArrays(gl.TRIANGLES, 0, 3)

              updateProjectedCallouts(t, s.rotX, s.rotY, s.explodeVal)
            }
            raf = requestAnimationFrame(render)
          }
          raf = requestAnimationFrame(render)

          return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            gl.deleteVertexArray(vao)
            gl.deleteProgram(prog)
            gl.deleteShader(vs)
            gl.deleteShader(fs)
          }
        }
      }
    }

    // 2D Canvas graceful fallback when WebGL2 is absent
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const drawFallback = (now: number) => {
      const s = stateRef.current
      if (s.visible) {
        const t = (now - start) * 0.001
        const rect = canvas.getBoundingClientRect()
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.max(240, rect.width * dpr)
        canvas.height = Math.max(240, rect.height * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const cx = rect.width / 2
        const cy = rect.height / 2
        const R = Math.min(cx, cy) * 0.68
        const accent = s.chaos ? '#e5534b' : s.finish === 'neon' ? '#c8ff2e' : s.finish === 'titanium' ? '#d94426' : '#e5c07b'

        ctx.clearRect(0, 0, rect.width, rect.height)
        for (let i = 0; i < 3; i++) {
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(t * (0.28 + i * 0.14) * (i % 2 ? -1 : 1) + s.rotY)
          ctx.scale(1, 0.44 + 0.18 * Math.sin(t + i + s.rotX))
          ctx.beginPath()
          ctx.arc(0, 0, R * (1 - i * 0.22), 0, Math.PI * 2)
          ctx.strokeStyle = accent
          ctx.lineWidth = 3 - i * 0.5
          ctx.globalAlpha = 0.85 - i * 0.18
          ctx.stroke()
          ctx.restore()
        }
        updateProjectedCallouts(t, s.rotX, s.rotY, s.exploded ? 1 : 0)
      }
      raf = requestAnimationFrame(drawFallback)
    }
    raf = requestAnimationFrame(drawFallback)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    stateRef.current.dragging = true
    stateRef.current.downX = e.clientX
    stateRef.current.downY = e.clientY
    stateRef.current.lastX = e.clientX
    stateRef.current.lastY = e.clientY
    setDragging(true)
    acoustic.tap(0.9)
  }

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    stateRef.current.ptrX = ((e.clientX - rect.left) / rect.width) * 2 - 1
    stateRef.current.ptrY = ((e.clientY - rect.top) / rect.height) * 2 - 1

    if (!stateRef.current.dragging) return
    const dx = e.clientX - stateRef.current.lastX
    const dy = e.clientY - stateRef.current.lastY
    stateRef.current.lastX = e.clientX
    stateRef.current.lastY = e.clientY
    stateRef.current.rotY += dx * 0.009
    stateRef.current.rotX = Math.max(-1.15, Math.min(1.15, stateRef.current.rotX + dy * 0.009))
    stateRef.current.velY = dx * 0.004
    stateRef.current.velX = dy * 0.004
  }

  const onPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.dragging) return
    const moved = Math.hypot(e.clientX - stateRef.current.downX, e.clientY - stateRef.current.downY)
    stateRef.current.dragging = false
    setDragging(false)
    recordInteraction()
    // Short tap without drag triggers harmonic shockwave pulse
    if (moved < 6) {
      triggerPulse()
      sayWhisper('CORE PULSE', 'Harmonic shockwave injected across the 3D tourbillon rings. Drag anywhere to orbit 360°.')
    }
  }

  const pins = heroChaos ? HERO_REALITY_COMPARISON.chaos.pins : HERO_REALITY_COMPARISON.unified.pins
  const activeFormLabel = HERO_PILLARS[pillar].sculptureForm

  return (
    <div ref={stageRef} className={`monolith ${dragging ? 'is-dragging' : ''} ${heroChaos ? 'is-chaos' : ''}`}>
      <div className="monolith__stage">
        <canvas
          ref={canvasRef}
          className="monolith__canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          aria-label="Interactive 3D horological architectural sculpture — drag to orbit 360 degrees or click to pulse"
        />

        {/* Synchronized 3D-Projected Spatial Leader Lines */}
        <svg className="monolith__callout-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <line
                ref={(el) => {
                  lineRefs.current[i] = el
                }}
                className="monolith__leader-line"
                x1="50"
                y1="50"
                x2="20"
                y2="20"
              />
              <circle
                ref={(el) => {
                  dotRefs.current[i] = el
                }}
                className="monolith__leader-dot"
                cx="50"
                cy="50"
                r="1.15"
              />
            </g>
          ))}
        </svg>

        {/* 3D Spatial Telemetry Pins */}
        <div
          ref={(el) => {
            tagRefs.current[0] = el
          }}
          className="monolith__pin monolith__pin--tl"
        >
          <span className="monolith__pin-code">{pins[0].code} · {pins[0].label}</span>
          <strong>{pins[0].value}</strong>
        </div>

        <div
          ref={(el) => {
            tagRefs.current[1] = el
          }}
          className="monolith__pin monolith__pin--bl"
        >
          <span className="monolith__pin-code">{pins[1].code} · {pins[1].label}</span>
          <strong>{pins[1].value}</strong>
        </div>

        <div
          ref={(el) => {
            tagRefs.current[2] = el
          }}
          className="monolith__pin monolith__pin--tr"
        >
          <span className="monolith__pin-code">{pins[2].code} · {pins[2].label}</span>
          <strong>{pins[2].value}</strong>
        </div>
      </div>

      {/* Tactile 3D Stage Controls */}
      <div className="monolith__controls">
        <div className="monolith__caption">
          <span className="monolith__label">{heroChaos ? '⚠ Out-of-Sync Thermal Drift' : activeFormLabel}</span>
          <span className="monolith__dots" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={pillar === i ? 'is-active' : ''} />
            ))}
          </span>
        </div>

        <div className="monolith__btns">
          <button
            type="button"
            id="explode-3d-core-btn"
            className={`monolith__mini-btn ${exploded ? 'is-active' : ''}`}
            onClick={() => {
              const next = !exploded
              setExploded(next)
              acoustic.tap(next ? 1.16 : 0.94)
              recordInteraction()
              sayWhisper(
                '3D CAD EXPLODE',
                next
                  ? 'Exploded 3D inspection: outer carbon bezel, 18k counter-rotating tourbillon, and faceted crystal rotor.'
                  : 'Re-assembled into locked horological tolerances.',
              )
            }}
            aria-pressed={exploded}
          >
            {exploded ? 'Assemble 3D' : 'Explode 3D'}
          </button>
          <button
            type="button"
            id="pulse-3d-core-btn"
            className="monolith__mini-btn"
            onClick={() => {
              triggerPulse()
              sayWhisper('HARMONIC PULSE', 'Sub-millisecond telemetry pulse propagated through the 3D core.')
            }}
          >
            Pulse ✦
          </button>
        </div>
      </div>
    </div>
  )
}
