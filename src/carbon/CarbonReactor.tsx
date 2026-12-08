import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ui, useStore, type ReactorMode } from '../lib/store'
import { unlock } from '../lib/achievements'
import { sfx } from '../lib/audio'
import { triggerCutIn } from '../components/CutIn'

const VERT = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  gl_Position = vec4(P[gl_VertexID], 0.0, 1.0);
  vUv = P[gl_VertexID] * 0.5 + 0.5;
}`

/**
 * NEON CARBON // DOMAIN SINGULARITY SHADER (Analytic Volumetric GLSL ES 3.00)
 * Blazing-fast single-pass anime climax visuals:
 *  - Abyssal Obsidian Event Horizon Core with Fresnel chromatic dispersion
 *  - Rotating 8-fold Moroccan Khatam Sacred Geometry plasma mandala
 *  - Dual intersecting relativistic orbital rings (Crimson / Volt / Cyan)
 *  - Volumetric radial anime god-rays & high-speed plasma filaments
 *  - Subtle 2x2 woven carbon micro-lattice in the dark halo
 *  - Interactive click detonation shockwave + Black-Flash surge
 */
const FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec2 u_pulsePos;
uniform float u_pulseAge;
uniform int u_mode;       // 0 = sakuga carbon, 1 = thermal berserk, 2 = cad cyan
uniform float u_overclock;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot(0.55) * p * 2.05;
    a *= 0.5;
  }
  return v;
}

// 8-fold Moroccan Khatam star SDF
float sdKhatam(vec2 p, float r, float pinch) {
  float a = atan(p.y, p.x);
  float sector = 3.14159265 / 4.0;
  float k = abs(mod(a + sector * 0.5, sector) - sector * 0.5);
  float d = length(p) * cos(k - pinch);
  return abs(d - r);
}

// Elliptical tilted relativistic ring
float orbitalRing(vec2 p, float tilt, float radius, float squash, float width) {
  vec2 q = rot(tilt) * p;
  q.y /= squash;
  float d = abs(length(q) - radius);
  return width / (d + width * 0.35);
}

// Evaluate domain energy intensity at a point (called 3x with tiny RGB offset for chromatic dispersion!)
vec3 evalField(vec2 p, float t, float surge, float wave, vec3 cVolt, vec3 cCrim, vec3 cCyan) {
  float r = length(p);
  float a = atan(p.y, p.x);

  // Subtle woven carbon micro-lattice emerging around the domain
  vec2 cg = p * 34.0;
  vec2 cell = floor(cg);
  vec2 cf = fract(cg);
  float warp = step(2.0, mod(cell.x + cell.y, 4.0));
  float fiber = warp > 0.5 ? sin(cf.x * 3.14159) : sin(cf.y * 3.14159);
  float carbonHalo = fiber * exp(-r * 1.45) * 0.085;

  // Seamless cyclic swirling plasma filaments (zero atan branch cut!)
  vec2 swirl = vec2(cos(a + r * 2.4 - t * 0.65), sin(a + r * 2.4 - t * 0.65)) * (1.2 + r * 1.8) + vec2(t * 0.35, -t * 0.28);
  float nebula = fbm(swirl);
  float filaments = pow(nebula, 2.2) * exp(-abs(r - 0.54) * 3.1);

  // Volumetric anime radial god-rays
  float rays = pow(max(0.0, sin(a * 8.0 - t * 0.7) * 0.5 + 0.5), 4.0) * 0.48
             + pow(max(0.0, sin(a * 16.0 + t * 1.15) * 0.5 + 0.5), 6.0) * 0.36;
  rays *= exp(-r * 1.8) * smoothstep(0.18, 0.44, r);

  // Rotating 8-fold Khatam sacred geometry domain rings
  vec2 k1 = rot(t * 0.24 + u_mouse.x * 0.4) * p;
  vec2 k2 = rot(-t * 0.18 - u_mouse.y * 0.35 + 0.3927) * p;
  float star1 = 0.0046 / (sdKhatam(k1, 0.52 + surge * 0.05, 0.26) + 0.004);
  float star2 = 0.0034 / (sdKhatam(k2, 0.68 + surge * 0.04, 0.18) + 0.005);

  // Relativistic tilted orbital rings
  float ringA = orbitalRing(p, 0.42 + u_mouse.y * 0.28 + sin(t * 0.3) * 0.08, 0.72, 0.28, 0.0068);
  float ringB = orbitalRing(p, -0.68 - u_mouse.x * 0.26, 0.80, 0.22, 0.0048);

  // Event horizon accretion rim + pitch-black obsidian singularity center
  float rimDist = abs(r - (0.30 + 0.014 * sin(t * 3.4) + surge * 0.035));
  float eventRim = 0.0135 / (rimDist + 0.008);
  float coreMask = smoothstep(0.275, 0.305, r);

  // Inner carved carbon core pattern inside the singularity
  vec2 innerP = rot(-t * 0.45) * p;
  float innerStar = 0.0030 / (sdKhatam(innerP, 0.155, 0.32) + 0.004) * (1.0 - coreMask);

  vec3 col = vec3(carbonHalo);
  col += mix(cCrim, cCyan, 0.5 + 0.5 * sin(a * 2.0 + t)) * filaments * 1.45;
  col += mix(cVolt, cCyan, 0.35) * rays * (0.95 + surge * 0.95);
  col += cVolt * clamp(star1 * 0.44, 0.0, 1.45);
  col += cCyan * clamp(star2 * 0.34, 0.0, 1.05);
  col += cCrim * clamp(ringA * 0.52, 0.0, 1.6);
  col += cVolt * clamp(ringB * 0.36, 0.0, 1.25);
  col += mix(cVolt, vec3(1.0), 0.48) * clamp(eventRim * 0.7, 0.0, 2.3);

  // Carve the pitch-black obsidian singularity center (leaving razor inner Khatam rune)
  col *= (0.14 + 0.86 * coreMask);
  col += cVolt * clamp(innerStar * 0.9, 0.0, 1.65);

  // Click shockwave detonation
  col += mix(cVolt, cCrim, 0.45) * wave * 1.6;

  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  // Subtle magnetic cursor parallax
  vec2 p = uv * 2.15 - u_mouse * 0.12;

  float spd = 1.0 + u_overclock * 1.35;
  float t = u_time * spd;
  float surge = exp(-u_pulseAge * 3.0) * step(0.001, u_pulseAge);

  // Expanding shockwave ring from click point
  float pDist = length(p - u_pulsePos * 0.85);
  float waveR = u_pulseAge * 2.2;
  float wave = exp(-abs(pDist - waveR) * 14.0) * exp(-u_pulseAge * 1.9) * step(0.001, u_pulseAge);

  // High-voltage anime triadic palettes
  vec3 cVolt = vec3(0.85, 1.0, 0.0);    // Acid Volt #D9FF00
  vec3 cCrim = vec3(1.0, 0.0, 0.24);    // Sakuga Crimson #FF003C
  vec3 cCyan = vec3(0.0, 0.94, 1.0);    // Hyper Cyan #00F0FF

  if (u_mode == 1) {
    cVolt = vec3(1.0, 0.72, 0.0);       // Berserk Gold
    cCrim = vec3(1.0, 0.02, 0.16);      // Blood Crimson
    cCyan = vec3(1.0, 0.26, 0.0);       // Molten Orange
  } else if (u_mode == 2) {
    cVolt = vec3(0.0, 0.94, 1.0);       // CAD Cyan
    cCrim = vec3(0.0, 0.52, 1.0);       // Blueprint Cobalt
    cCyan = vec3(0.85, 1.0, 0.0);       // Caliper Volt
  }

  // Chromatic aberration split (intensifies on detonation surge & overclock!)
  float ca = 0.008 + surge * 0.032 + u_overclock * 0.012;
  vec2 dir = normalize(p + vec2(0.0001));
  float rCh = evalField(p + dir * ca, t, surge, wave, cVolt, cCrim, cCyan).r;
  float gCh = evalField(p, t, surge, wave, cVolt, cCrim, cCyan).g;
  float bCh = evalField(p - dir * ca, t, surge, wave, cVolt, cCrim, cCyan).b;
  vec3 col = vec3(rCh, gCh, bCh);

  // Diagonal katana slash flare on click detonation
  if (surge > 0.05) {
    float slash = exp(-abs(p.y - p.x * 0.45) * 42.0) * surge;
    col += mix(vec3(1.0), cVolt, 0.5) * slash * 2.2;
  }

  // ACES filmic tone map
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

  // Seamless feather to 0.0 strictly inside the canvas radius (0.495) — ZERO rectangular seam!
  float edgeFade = smoothstep(0.495, 0.18, length(uv));
  float alpha = clamp(edgeFade * (0.25 + max(col.r, max(col.g, col.b)) * 1.4), 0.0, 1.0);
  fragColor = vec4(col * edgeFade, alpha);
}`

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh)
    gl.deleteShader(sh)
    throw new Error(log || 'Shader compile error')
  }
  return sh
}

function drawCanvasFallback(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  mx: number,
  my: number,
  pulseAge: number,
  mode: ReactorMode,
) {
  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.5 - mx * 18
  const cy = h * 0.5 + my * 18
  const R = Math.min(w, h) * 0.32

  const c1 = mode === 'thermal' ? '#ffb800' : mode === 'wire' ? '#00f0ff' : '#d9ff00'
  const c2 = mode === 'thermal' ? '#ff003c' : mode === 'wire' ? '#0088ff' : '#ff003c'

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'

  // Outer crimson tilted ring
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(0.45 + my * 0.25)
  ctx.scale(1, 0.3)
  ctx.strokeStyle = c2
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.arc(0, 0, R * 1.35, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // Rotating 8-fold Khatam stars
  for (let k = 0; k < 2; k++) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(t * (k === 0 ? 0.3 : -0.22) + (k * Math.PI) / 8)
    ctx.strokeStyle = k === 0 ? c1 : '#00f0ff'
    ctx.lineWidth = k === 0 ? 2 : 1.3
    ctx.beginPath()
    const pts = 16
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2
      const rad = i % 2 === 0 ? R * (0.95 + k * 0.22) : R * (0.62 + k * 0.14)
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad)
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
    }
    ctx.stroke()
    ctx.restore()
  }

  // Obsidian singularity core
  ctx.globalCompositeOperation = 'source-over'
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.46, 0, Math.PI * 2)
  ctx.fillStyle = '#040508'
  ctx.fill()
  ctx.strokeStyle = c1
  ctx.lineWidth = 2.6
  ctx.stroke()

  if (pulseAge < 1.4) {
    ctx.strokeStyle = c1
    ctx.globalAlpha = Math.max(0, 1 - pulseAge / 1.4)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, pulseAge * R * 2.4, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

export function CarbonReactor() {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const blueprint = useStore(ui, (s) => s.blueprint)
  const overclock = useStore(ui, (s) => s.overclock)
  const userMode = useStore(ui, (s) => s.reactorMode)
  const activeMode: ReactorMode = blueprint ? 'wire' : overclock ? 'thermal' : userMode

  const [engine, setEngine] = useState<'WEBGL2' | 'CANVAS2D'>('WEBGL2')
  const [fps, setFps] = useState(60)
  const [pulses, setPulses] = useState(0)

  const live = useRef({
    mx: 0.12,
    my: 0.08,
    tx: 0.12,
    ty: 0.08,
    pulseX: 0,
    pulseY: 0,
    pulseAt: -10,
    mode: activeMode,
    overclock,
    visible: true,
    w: 1,
    h: 1,
    dpr: 1,
  })
  live.current.mode = activeMode
  live.current.overclock = overclock

  useEffect(() => {
    const cv = cvRef.current!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let gl: WebGL2RenderingContext | null = null
    let prog: WebGLProgram | null = null
    let vao: WebGLVertexArrayObject | null = null
    let uRes: WebGLUniformLocation | null = null
    let uTime: WebGLUniformLocation | null = null
    let uMouse: WebGLUniformLocation | null = null
    let uPulsePos: WebGLUniformLocation | null = null
    let uPulseAge: WebGLUniformLocation | null = null
    let uMode: WebGLUniformLocation | null = null
    let uOverclock: WebGLUniformLocation | null = null
    let ctx2d: CanvasRenderingContext2D | null = null

    try {
      gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
      if (!gl) throw new Error('No WebGL2')
      const vs = compile(gl, gl.VERTEX_SHADER, VERT)
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
      prog = gl.createProgram()!
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed')
      }
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      vao = gl.createVertexArray()
      uRes = gl.getUniformLocation(prog, 'u_res')
      uTime = gl.getUniformLocation(prog, 'u_time')
      uMouse = gl.getUniformLocation(prog, 'u_mouse')
      uPulsePos = gl.getUniformLocation(prog, 'u_pulsePos')
      uPulseAge = gl.getUniformLocation(prog, 'u_pulseAge')
      uMode = gl.getUniformLocation(prog, 'u_mode')
      uOverclock = gl.getUniformLocation(prog, 'u_overclock')
      setEngine('WEBGL2')
    } catch {
      gl = null
      ctx2d = cv.getContext('2d')
      setEngine('CANVAS2D')
    }

    const fit = () => {
      const r = cv.getBoundingClientRect()
      const s = live.current
      s.w = Math.max(1, r.width)
      s.h = Math.max(1, r.height)
      s.dpr = Math.min(1.5, window.devicePixelRatio || 1)
      cv.width = Math.round(s.w * s.dpr)
      cv.height = Math.round(s.h * s.dpr)
      if (gl) gl.viewport(0, 0, cv.width, cv.height)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => (live.current.visible = e.isIntersecting), { rootMargin: '120px' })
    io.observe(cv)

    let raf = 0
    let last = performance.now()
    let simT = 0
    let frames = 0
    let acc = 0

    const onPulseEvent = () => {
      live.current.pulseAt = simT
    }
    cv.addEventListener('sb:pulse', onPulseEvent)

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const s = live.current
      if (!s.visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      simT += reduced ? dt * 0.15 : dt

      frames++
      acc += dt
      if (acc >= 0.5) {
        setFps(Math.round(frames / acc))
        frames = 0
        acc = 0
      }

      const k = 1 - Math.exp(-dt * 8)
      s.mx += (s.tx - s.mx) * k
      s.my += (s.ty - s.my) * k

      const pulseAge = Math.max(0, simT - s.pulseAt)

      if (gl && prog && vao) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(prog)
        gl.bindVertexArray(vao)
        gl.uniform2f(uRes, cv.width, cv.height)
        gl.uniform1f(uTime, simT)
        gl.uniform2f(uMouse, s.mx, s.my)
        gl.uniform2f(uPulsePos, s.pulseX, s.pulseY)
        gl.uniform1f(uPulseAge, pulseAge)
        gl.uniform1i(uMode, s.mode === 'thermal' ? 1 : s.mode === 'wire' ? 2 : 0)
        gl.uniform1f(uOverclock, s.overclock ? 1.0 : 0.0)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      } else if (ctx2d) {
        ctx2d.save()
        ctx2d.scale(s.dpr, s.dpr)
        drawCanvasFallback(ctx2d, s.w, s.h, simT, s.mx, s.my, pulseAge, s.mode)
        ctx2d.restore()
      }
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      cv.removeEventListener('sb:pulse', onPulseEvent)
      if (gl && prog) gl.deleteProgram(prog)
      if (gl && vao) gl.deleteVertexArray(vao)
    }
  }, [])

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    live.current.tx = ((e.clientX - r.left) / r.width) * 2 - 1
    live.current.ty = -(((e.clientY - r.top) / r.height) * 2 - 1)
  }

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    live.current.pulseX = ((e.clientX - r.left) / r.width) * 2 - 1
    live.current.pulseY = -(((e.clientY - r.top) / r.height) * 2 - 1)
    e.currentTarget.dispatchEvent(new Event('sb:pulse'))
    setPulses((n) => n + 1)
    sfx.pulse()
    unlock('lantern')
    triggerCutIn('DOMAIN SINGULARITY // DETONATED', 'BLACK FLASH PULSE', activeMode === 'thermal' ? 'crimson' : 'volt', true)
  }

  const switchMode = (m: ReactorMode) => {
    ui.set({ reactorMode: m })
    sfx.tick(m === 'thermal' ? 0.85 : m === 'wire' ? 1.25 : 1.0)
  }

  return (
    <div className="reactor">
      <div className="reactor__stage">
        <canvas
          ref={cvRef}
          className="reactor__canvas"
          onPointerMove={onMove}
          onPointerLeave={() => {
            live.current.tx = 0.12
            live.current.ty = 0.08
          }}
          onPointerDown={onDown}
          data-cursor="detonate"
          role="img"
          aria-label="Live WebGL2 Neon Carbon Domain Singularity with rotating Moroccan Khatam plasma geometry. Click to detonate a Black Flash shockwave."
        />
        <div className="reactor__telemetry">
          <span className="reactor__chip">
            <span className="led led--accent led--pulse" />
            DOMAIN // {engine} · {fps} FPS · PULSES {String(pulses).padStart(2, '0')}
          </span>
          <div className="reactor__modes" role="group" aria-label="Domain shader mode">
            {(['carbon', 'thermal', 'wire'] as const).map((m) => (
              <button
                key={m}
                className={`reactor__m ${activeMode === m ? 'is-on' : ''}`}
                onClick={() => switchMode(m)}
                aria-pressed={activeMode === m}
                data-cursor="shader"
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="reactor__plaque">
        <div className="reactor__plaque-top">
          <span className="reactor__plaque-word">MAÂLEM // DOMAIN CORE</span>
          <span className="reactor__plaque-ar" lang="ar">
            مْعلّم
          </span>
        </div>
        <p>
          8-fold Moroccan Khatam geometry fused into a live WebGL2 chromatic singularity.{' '}
          <strong>Click the core to trigger an impact flash.</strong>
        </p>
      </div>
    </div>
  )
}
