import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { appStore, useStore, recordInteraction, type FinishId } from '../core/state'
import { acoustic } from '../core/sound'

const VERT = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(P[gl_VertexID], 0.0, 1.0);
}`

/**
 * LIQUID MONOLITH — Bespoke Studio-Lit 3D Morphing Metal & Carbon Sculpture.
 * Smoothly blends between three architectural forms:
 *   w0 (Architecture) — Triple Interlocking Gyroscopic Equilibrium Rings + Liquid Core
 *   w1 (Product)      — Continuous Twisted Möbius Ribbon Torus
 *   w2 (Revenue)      — Focused Parabolic Gravity Lens & Focal Sphere
 * Supports 360° drag inertia orbit + live material finish transitions.
 */
const FRAG = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_rot;       // accumulated orbit angles (x=pitch, y=yaw)
uniform vec2 u_pointer;   // -1..1 studio light offset
uniform vec3 u_weights;   // morph weights (w0, w1, w2), sum = 1
uniform vec3 u_metal;     // primary metal specular tint
uniform vec3 u_accent;    // rim / core emissive accent
uniform vec3 u_base;      // dark body albedo
uniform float u_lightBg;  // 0 = dark studio, 1 = titanium daylight

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Form 0: Triple Interlocking Gyroscopic Rings + Ferrofluid Core
float formArchitecture(vec3 p, float t) {
  vec3 r1 = p;
  r1.xy *= rot2(0.45);
  r1.xz *= rot2(t * 0.25);
  float d1 = sdTorus(r1, vec2(0.92, 0.068));

  vec3 r2 = p;
  r2.yz *= rot2(1.05);
  r2.xy *= rot2(-t * 0.32);
  float d2 = sdTorus(r2, vec2(0.72, 0.058));

  vec3 r3 = p;
  r3.xz *= rot2(0.8);
  r3.yz *= rot2(t * 0.22 + 0.7);
  float d3 = sdTorus(r3, vec2(0.52, 0.048));

  // Subtle organic ferrofluid ripple on inner sphere
  float wave = 0.022 * sin(p.x * 7.0 + t * 1.8) * sin(p.y * 7.0 - t * 1.5) * sin(p.z * 7.0 + t);
  float core = length(p) - 0.27 + wave;

  float rings = smin(d1, smin(d2, d3, 0.08), 0.08);
  return smin(rings, core, 0.10);
}

// Form 1: Sculpted Twisted Möbius Ribbon Torus
float formProduct(vec3 p, float t) {
  float ang = atan(p.z, p.x);
  vec2 q = vec2(length(p.xz) - 0.78, p.y);
  // Half-twist around the ring (1.5x symmetry + gentle rotation)
  q *= rot2(ang * 1.5 + t * 0.65);
  float ribbon = sdRoundBox(q, vec2(0.24, 0.075), 0.038);
  // Subtle machined flute groove along the ribbon face
  float groove = length(q - vec2(0.0, 0.075)) - 0.024;
  ribbon = max(ribbon, -groove * 0.6);
  return ribbon * 0.82;
}

// Form 2: Parabolic Gravity Lens & Focal Singularity
float formRevenue(vec3 p, float t) {
  vec3 q = p;
  q.xy *= rot2(0.32);
  // Outer parabolic collector ring
  float outer = sdTorus(q, vec2(0.90, 0.085));
  // Inner accelerating ring
  vec3 q2 = q;
  q2.y -= 0.06 * sin(t * 1.6);
  float mid = sdTorus(q2, vec2(0.54, 0.055));
  // Levitating focal jewel
  float jewel = length(q - vec3(0.0, 0.04 * cos(t * 1.6), 0.0)) - 0.25;
  return smin(smin(outer, mid, 0.14), jewel, 0.14);
}

float mapScene(vec3 p) {
  // Apply user orbit + gentle idle breathing
  p.yz *= rot2(u_rot.x);
  p.xz *= rot2(u_rot.y);

  float d = 0.0;
  if (u_weights.x > 0.001) d += u_weights.x * formArchitecture(p, u_time);
  if (u_weights.y > 0.001) d += u_weights.y * formProduct(p, u_time);
  if (u_weights.z > 0.001) d += u_weights.z * formRevenue(p, u_time);
  return d;
}

vec3 calcNormal(vec3 p) {
  const vec2 e = vec2(0.0022, -0.0022);
  return normalize(
    e.xyy * mapScene(p + e.xyy) +
    e.yyx * mapScene(p + e.yyx) +
    e.yxy * mapScene(p + e.yxy) +
    e.xxx * mapScene(p + e.xxx)
  );
}

// Procedural studio softbox environment reflection for luxury liquid metal sheen
vec3 studioEnv(vec3 r) {
  float topBox = smoothstep(0.35, 0.92, r.y) * smoothstep(-0.6, 0.4, r.x);
  float sideStrip = smoothstep(0.55, 0.96, abs(r.x)) * smoothstep(-0.3, 0.6, r.y);
  float horizon = exp(-abs(r.y + 0.12) * 7.0);
  vec3 env = u_base * 0.45;
  env += mix(vec3(0.95, 0.96, 0.98), u_metal, 0.45) * topBox * 1.35;
  env += u_metal * sideStrip * 0.75;
  env += u_accent * horizon * 0.55;
  return env;
}

float calcAO(vec3 pos, vec3 nor) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.04 * float(i);
    float d = mapScene(pos + h * nor);
    occ += (h - d) * sca;
    sca *= 0.72;
  }
  return clamp(1.0 - 2.4 * occ, 0.15, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);

  vec3 ro = vec3(0.0, 0.0, 3.35);
  vec3 rd = normalize(vec3(uv, -1.62));

  // Subtle ambient halo behind the sculpture
  float r2d = length(uv);
  float halo = exp(-r2d * 4.2) * 0.24;

  // Tight bounding sphere (r = 1.38) for instant background skip
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.38 * 1.38;
  float disc = b * b - c;

  vec3 col = u_accent * halo * (u_lightBg > 0.5 ? 0.35 : 0.75);
  float alpha = halo * (u_lightBg > 0.5 ? 0.28 : 0.65);

  if (disc > 0.0) {
    float t = max(0.0, -b - sqrt(disc));
    float tMax = -b + sqrt(disc);
    bool hit = false;

    for (int i = 0; i < 40; i++) {
      vec3 pos = ro + rd * t;
      float d = mapScene(pos);
      if (d < 0.0018) {
        hit = true;
        break;
      }
      t += d * 0.92;
      if (t > tMax) break;
    }

    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 n = calcNormal(pos);
      vec3 v = -rd;
      float ao = calcAO(pos, n);

      // Subtle brushed anisotropic micro-grain
      float grain = sin((pos.x * 90.0 + pos.y * 90.0)) * 0.012;
      vec3 nPerturb = normalize(n + vec3(grain, -grain, grain * 0.5));

      vec3 refl = reflect(-v, nPerturb);
      vec3 env = studioEnv(refl);

      // Key light steered smoothly by cursor
      vec3 keyDir = normalize(vec3(u_pointer.x * 1.6 + 0.9, u_pointer.y * 1.4 + 1.2, 1.8));
      vec3 rimDir = normalize(vec3(-1.5, -0.9, -0.6));

      float diff = max(dot(nPerturb, keyDir), 0.0);
      vec3 hVec = normalize(keyDir + v);
      float spec = pow(max(dot(nPerturb, hVec), 0.0), 64.0);
      float fres = pow(1.0 - max(dot(nPerturb, v), 0.0), 3.4);
      float backRim = pow(max(dot(nPerturb, rimDir), 0.0), 2.5);

      // Inner core proximity warmth
      float coreProx = smoothstep(0.62, 0.22, length(pos));

      vec3 surf = u_base * (0.28 + diff * 0.65);
      surf += env * (0.42 + fres * 0.68);
      surf += mix(vec3(1.0), u_metal, 0.5) * spec * 1.15;
      surf += u_accent * fres * 0.72;
      surf += u_accent * backRim * 0.32;
      surf += u_accent * coreProx * 0.36;
      surf *= ao;

      // Filmic tone mapping
      surf = (surf * (2.51 * surf + 0.03)) / (surf * (2.43 * surf + 0.59) + 0.14);
      col = pow(clamp(surf, 0.0, 1.0), vec3(1.0 / 2.2));
      alpha = 1.0;
    } else {
      col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    }
  } else {
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  }

  // Smooth circular edge feather so alpha reaches 0 strictly before canvas border
  float feather = smoothstep(0.495, 0.36, r2d);
  float outA = clamp(mix(alpha * feather, alpha, step(0.99, alpha)), 0.0, 1.0);
  fragColor = vec4(col * outA, outA);
}`

interface FinishPalette {
  metal: [number, number, number]
  accent: [number, number, number]
  base: [number, number, number]
  lightBg: number
  stroke2d: string
}

const FINISH_SHADER: Record<FinishId, FinishPalette> = {
  obsidian: {
    metal: [0.92, 0.82, 0.64],
    accent: [0.9, 0.72, 0.42],
    base: [0.055, 0.06, 0.075],
    lightBg: 0,
    stroke2d: '#e5c07b',
  },
  neon: {
    metal: [0.85, 0.94, 0.96],
    accent: [0.78, 1.0, 0.18],
    base: [0.04, 0.055, 0.07],
    lightBg: 0,
    stroke2d: '#c8ff2e',
  },
  titanium: {
    metal: [0.78, 0.77, 0.74],
    accent: [0.85, 0.27, 0.15],
    base: [0.22, 0.22, 0.24],
    lightBg: 1,
    stroke2d: '#d94426',
  },
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh)
    gl.deleteShader(sh)
    throw new Error(info || 'GLSL compile failed')
  }
  return sh
}

function drawFallback2D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  rx: number,
  ry: number,
  stroke: string,
) {
  ctx.clearRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  const R = Math.min(w, h) * 0.34

  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2)
  g.addColorStop(0, stroke + '22')
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  for (let ring = 0; ring < 3; ring++) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(ry * 0.6 + ring * 1.05 + t * 0.25 * (ring % 2 ? -1 : 1))
    ctx.scale(1, 0.36 + 0.15 * Math.sin(rx + ring))
    ctx.strokeStyle = stroke
    ctx.globalAlpha = 0.85 - ring * 0.2
    ctx.lineWidth = 2.2 - ring * 0.4
    ctx.beginPath()
    ctx.arc(0, 0, R * (0.95 - ring * 0.2), 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
}

const FORM_LABELS = ['01 · Gyro Equilibrium', '02 · Möbius Ribbon', '03 · Parabolic Lens'] as const

export function LiquidMonolith() {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const finish = useStore(appStore, (s) => s.finish)
  const pillar = useStore(appStore, (s) => s.heroPillar)
  const [dragging, setDragging] = useState(false)

  const sim = useRef({
    finish,
    pillar,
    weights: [1, 0, 0] as [number, number, number],
    metal: [...FINISH_SHADER[finish].metal] as [number, number, number],
    accent: [...FINISH_SHADER[finish].accent] as [number, number, number],
    base: [...FINISH_SHADER[finish].base] as [number, number, number],
    lightBg: FINISH_SHADER[finish].lightBg,
    rx: 0.32,
    ry: 0.4,
    vx: 0,
    vy: 0.22,
    px: 0.15,
    py: 0.2,
    tx: 0.15,
    ty: 0.2,
    isDown: false,
    lastX: 0,
    lastY: 0,
    visible: true,
    w: 1,
    h: 1,
    dpr: 1,
  })
  sim.current.finish = finish
  sim.current.pillar = pillar

  useEffect(() => {
    const cv = cvRef.current!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let gl: WebGL2RenderingContext | null = null
    let prog: WebGLProgram | null = null
    let vao: WebGLVertexArrayObject | null = null
    let locs: Record<string, WebGLUniformLocation | null> = {}
    let ctx2d: CanvasRenderingContext2D | null = null

    try {
      gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
      if (!gl) throw new Error('No WebGL2')
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG)
      prog = gl.createProgram()!
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Link error')
      }
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      vao = gl.createVertexArray()
      locs = {
        res: gl.getUniformLocation(prog, 'u_res'),
        time: gl.getUniformLocation(prog, 'u_time'),
        rot: gl.getUniformLocation(prog, 'u_rot'),
        pointer: gl.getUniformLocation(prog, 'u_pointer'),
        weights: gl.getUniformLocation(prog, 'u_weights'),
        metal: gl.getUniformLocation(prog, 'u_metal'),
        accent: gl.getUniformLocation(prog, 'u_accent'),
        base: gl.getUniformLocation(prog, 'u_base'),
        lightBg: gl.getUniformLocation(prog, 'u_lightBg'),
      }
    } catch {
      gl = null
      ctx2d = cv.getContext('2d')
    }

    const fit = () => {
      const r = cv.getBoundingClientRect()
      const s = sim.current
      s.w = Math.max(1, r.width)
      s.h = Math.max(1, r.height)
      s.dpr = Math.min(1.35, window.devicePixelRatio || 1)
      cv.width = Math.round(s.w * s.dpr)
      cv.height = Math.round(s.h * s.dpr)
      if (gl) gl.viewport(0, 0, cv.width, cv.height)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => (sim.current.visible = e.isIntersecting), { rootMargin: '120px' })
    io.observe(cv)

    let raf = 0
    let last = performance.now()
    let t = 0

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const s = sim.current
      if (!s.visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += reduced ? dt * 0.15 : dt

      // Smooth morph weight interpolation
      const km = 1 - Math.exp(-dt * 4.5)
      for (let i = 0; i < 3; i++) {
        const target = s.pillar === i ? 1 : 0
        s.weights[i] += (target - s.weights[i]) * km
      }
      const wSum = s.weights[0] + s.weights[1] + s.weights[2] || 1
      const nw0 = s.weights[0] / wSum
      const nw1 = s.weights[1] / wSum
      const nw2 = s.weights[2] / wSum

      // Smooth finish palette interpolation
      const pal = FINISH_SHADER[s.finish]
      const kc = 1 - Math.exp(-dt * 6)
      for (let i = 0; i < 3; i++) {
        s.metal[i] += (pal.metal[i] - s.metal[i]) * kc
        s.accent[i] += (pal.accent[i] - s.accent[i]) * kc
        s.base[i] += (pal.base[i] - s.base[i]) * kc
      }
      s.lightBg += (pal.lightBg - s.lightBg) * kc

      // Smooth pointer light tracking & physical orbit inertia
      s.px += (s.tx - s.px) * kc
      s.py += (s.ty - s.py) * kc

      if (!s.isDown) {
        s.vx *= Math.pow(0.06, dt)
        s.vy = s.vy * Math.pow(0.12, dt) + (reduced ? 0.04 : 0.24) * (1 - Math.pow(0.12, dt))
        s.rx = Math.max(-1.25, Math.min(1.25, s.rx + s.vx * dt))
        s.ry += s.vy * dt
      }

      if (gl && prog && vao) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(prog)
        gl.bindVertexArray(vao)
        gl.uniform2f(locs.res, cv.width, cv.height)
        gl.uniform1f(locs.time, t)
        gl.uniform2f(locs.rot, s.rx, s.ry)
        gl.uniform2f(locs.pointer, s.px, s.py)
        gl.uniform3f(locs.weights, nw0, nw1, nw2)
        gl.uniform3f(locs.metal, s.metal[0], s.metal[1], s.metal[2])
        gl.uniform3f(locs.accent, s.accent[0], s.accent[1], s.accent[2])
        gl.uniform3f(locs.base, s.base[0], s.base[1], s.base[2])
        gl.uniform1f(locs.lightBg, s.lightBg)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      } else if (ctx2d) {
        ctx2d.save()
        ctx2d.scale(s.dpr, s.dpr)
        drawFallback2D(ctx2d, s.w, s.h, t, s.rx, s.ry, pal.stroke2d)
        ctx2d.restore()
      }
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      if (gl && prog) gl.deleteProgram(prog)
      if (gl && vao) gl.deleteVertexArray(vao)
    }
  }, [])

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const s = sim.current
    s.isDown = true
    s.lastX = e.clientX
    s.lastY = e.clientY
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    recordInteraction()
  }

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const s = sim.current
    s.tx = ((e.clientX - r.left) / r.width) * 2 - 1
    s.ty = -(((e.clientY - r.top) / r.height) * 2 - 1)
    if (s.isDown) {
      const dx = e.clientX - s.lastX
      const dy = e.clientY - s.lastY
      s.lastX = e.clientX
      s.lastY = e.clientY
      s.ry += dx * 0.0085
      s.rx = Math.max(-1.25, Math.min(1.25, s.rx + dy * 0.0085))
      s.vy = dx * 0.14
      s.vx = dy * 0.14
    }
  }

  const onUp = () => {
    sim.current.isDown = false
    setDragging(false)
  }

  const cycleForm = () => {
    const next = ((pillar + 1) % 3) as 0 | 1 | 2
    appStore.set({ heroPillar: next })
    acoustic.tap(1 + next * 0.12)
  }

  return (
    <div className="monolith">
      <div className={`monolith__stage ${dragging ? 'is-dragging' : ''}`}>
        <canvas
          ref={cvRef}
          className="monolith__canvas"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label="Interactive 3D liquid carbon and brushed metal kinetic sculpture. Drag to orbit 360 degrees or select a discipline to morph its geometry."
        />
        <div className="monolith__caption">
          <span className="monolith__state">{FORM_LABELS[pillar]}</span>
          <div className="monolith__dots" role="group" aria-label="Sculpture geometry state">
            {([0, 1, 2] as const).map((idx) => (
              <button
                key={idx}
                type="button"
                className={`monolith__dot ${pillar === idx ? 'is-active' : ''}`}
                onClick={() => {
                  appStore.set({ heroPillar: idx })
                  acoustic.tap(1 + idx * 0.1)
                }}
                aria-label={FORM_LABELS[idx]}
                aria-pressed={pillar === idx}
              />
            ))}
          </div>
          <button type="button" className="monolith__hint" onClick={cycleForm}>
            Drag 360° · Morph ↻
          </button>
        </div>
      </div>
    </div>
  )
}
