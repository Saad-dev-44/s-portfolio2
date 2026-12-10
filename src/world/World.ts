/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SYSTEM//SAAD — THE ISLAND
 *  A cel-shaded floating server-city rendered like an anime key visual:
 *  posterized sunset sky, toon materials, depth-based ink outlines and manga
 *  screentone in one post pass. The camera flies between "episode" stations
 *  as the visitor scrolls. "3 Freelancers & A Prayer" mode sets it on fire.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import * as THREE from 'three'

export type WorldMode = 'sunset' | 'night' | 'blood'
export type LandmarkId = 'labs' | 'stack' | 'vault' | 'lighthouse' | 'minaret' | 'river'

interface Palette {
  skyTop: THREE.Color
  skyMid: THREE.Color
  skyHor: THREE.Color
  sun: THREE.Color
  cloud: THREE.Color
  cloudHi: THREE.Color
  cloudLo: THREE.Color
  fog: THREE.Color
  key: THREE.Color
  keyI: number
  rim: THREE.Color
  rimI: number
  hemiSky: THREE.Color
  hemiGround: THREE.Color
  hemiI: number
  windows: number
  river: THREE.Color
  ink: THREE.Color
}

const C = (hex: string) => new THREE.Color(hex)

const PALETTES: Record<WorldMode, Palette> = {
  sunset: {
    skyTop: C('#7a1e2c'),
    skyMid: C('#e2452b'),
    skyHor: C('#ff9a3c'),
    sun: C('#fff0b0'),
    cloud: C('#ff7a4a'),
    cloudHi: C('#ffd59a'),
    cloudLo: C('#a82634'),
    fog: C('#f06a3a'),
    key: C('#ffd2a1'),
    keyI: 2.3,
    rim: C('#ff5a2a'),
    rimI: 1.4,
    hemiSky: C('#ffae80'),
    hemiGround: C('#4a1828'),
    hemiI: 1.0,
    windows: 1.15,
    river: C('#38f2f2'),
    ink: C('#16080c'),
  },
  night: {
    skyTop: C('#03060f'),
    skyMid: C('#0b1a33'),
    skyHor: C('#1f4a6b'),
    sun: C('#e9f6ff'),
    cloud: C('#162a46'),
    cloudHi: C('#5a82ad'),
    cloudLo: C('#08111f'),
    fog: C('#0e2238'),
    key: C('#9cc2ff'),
    keyI: 0.9,
    rim: C('#3de0ff'),
    rimI: 0.9,
    hemiSky: C('#26466e'),
    hemiGround: C('#05060c'),
    hemiI: 0.75,
    windows: 2.2,
    river: C('#41fff0'),
    ink: C('#020308'),
  },
  blood: {
    skyTop: C('#140000'),
    skyMid: C('#6a0303'),
    skyHor: C('#ff2a12'),
    sun: C('#ffe1d0'),
    cloud: C('#4a0606'),
    cloudHi: C('#ff4a2a'),
    cloudLo: C('#1c0000'),
    fog: C('#7a0808'),
    key: C('#ff4a30'),
    keyI: 1.9,
    rim: C('#ffb020'),
    rimI: 1.2,
    hemiSky: C('#ff3a20'),
    hemiGround: C('#1a0000'),
    hemiI: 0.9,
    windows: 1.6,
    river: C('#ff2a2a'),
    ink: C('#000000'),
  },
}

const PSYCHO_PALETTE: Palette = {
  skyTop: C('#050102'),
  skyMid: C('#360105'),
  skyHor: C('#bd0b0b'),
  sun: C('#fff2cf'),
  cloud: C('#210205'),
  cloudHi: C('#ff2e1a'),
  cloudLo: C('#070001'),
  fog: C('#3b0307'),
  key: C('#ff3820'),
  keyI: 2.15,
  rim: C('#ffe14d'),
  rimI: 1.65,
  hemiSky: C('#ff2414'),
  hemiGround: C('#090002'),
  hemiI: 0.85,
  windows: 2.5,
  river: C('#ff1818'),
  ink: C('#000000'),
}

interface Station {
  pos: THREE.Vector3
  look: THREE.Vector3
  shift: number // fraction of viewport width to slide the subject (desktop)
}

/** Episode camera stations, in scroll order. */
const STATIONS: Station[] = [
  { pos: new THREE.Vector3(27, 11.2, 33.5), look: new THREE.Vector3(-0.6, 2.5, -0.6), shift: 0.22 }, // hero — full floating island + minaret + sun
  { pos: new THREE.Vector3(8, 5.2, 22), look: new THREE.Vector3(1.4, -3.2, 6), shift: 0.18 }, // simulator — waterfalls & plaza in upper window
  { pos: new THREE.Vector3(-16, 7.2, 13), look: new THREE.Vector3(-4.5, -0.8, 1), shift: -0.16 }, // suites — glowing server skyline in upper window
  { pos: new THREE.Vector3(16.5, 6.8, 12.5), look: new THREE.Vector3(4.5, 0.8, 1.5), shift: 0.18 }, // architecture — floating 4-slab stack + minaret
  { pos: new THREE.Vector3(-11, 5.6, 17.5), look: new THREE.Vector3(-3.8, -0.6, 4.8), shift: -0.16 }, // commissions — vault & spinning coin in upper window
  { pos: new THREE.Vector3(19, 6.2, -13.5), look: new THREE.Vector3(6.6, 0.6, -4.4), shift: 0.18 }, // concierge — lighthouse & sweeping beam in upper window
  { pos: new THREE.Vector3(3, 27, 34), look: new THREE.Vector3(0, -2.5, 0), shift: 0 }, // footer — full island god view
]

// ─── deterministic noise for geometry ────────────────────────────────────────
function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf)
  const l = (a: number, b: number, t: number) => a + (b - a) * t
  const n = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz)
  return l(
    l(l(n(0, 0, 0), n(1, 0, 0), u), l(n(0, 1, 0), n(1, 1, 0), u), v),
    l(l(n(0, 0, 1), n(1, 0, 1), u), l(n(0, 1, 1), n(1, 1, 1), u), v),
    w,
  )
}
let seed = 1337
function rand() {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

// ─── shaders ────────────────────────────────────────────────────────────────
const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`

const SKY_FRAG = /* glsl */ `
uniform vec3 uTop, uMid, uHor, uSun, uCloud, uCloudHi, uCloudLo;
uniform vec3 uSunDir;
uniform float uTime, uChaos, uOverdrive, uPsycho;
varying vec3 vDir;

float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 sd = normalize(uSunDir);

  // posterized anime gradient
  float t = clamp(h * 1.55 + 0.12, 0.0, 1.0);
  float tb = floor(t * 9.0) / 9.0;
  t = mix(t, tb, 0.6);
  vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.42, t));
  col = mix(col, uTop, smoothstep(0.42, 1.0, t));

  // sun + stepped halo rings (morphs into Berserk Total Black Eclipse in Psycho mode!)
  float sdot = dot(d, sd);
  float halo = pow(max(sdot, 0.0), 22.0);
  halo = floor(halo * 5.0) / 5.0;
  vec3 haloCol = mix(uSun, vec3(1.0, 0.12, 0.05), uPsycho * 0.78);
  col = mix(col, haloCol, halo * (0.5 + uOverdrive * 0.22 + uPsycho * 0.28));
  float disc = smoothstep(0.9955, 0.9962, sdot);
  float cut = step(0.5, fract((d.y - sd.y) * 260.0)) * step(d.y, sd.y - 0.012);
  // normal anime sun
  vec3 normalSun = mix(col, uSun, disc * (1.0 - cut * 0.85));
  // Berserk Total Eclipse: pitch-black void core + blazing crimson/bone-white corona ring
  float coronaOuter = smoothstep(0.9936, 0.9955, sdot) * (1.0 - smoothstep(0.9957, 0.9965, sdot));
  float innerVoid = smoothstep(0.9957, 0.9963, sdot);
  vec3 eclipseCol = col + mix(vec3(1.0, 0.14, 0.04), vec3(1.0, 0.95, 0.72), coronaOuter) * coronaOuter * 2.4;
  eclipseCol = mix(eclipseCol, vec3(0.02, 0.0, 0.01), innerVoid);
  col = mix(normalSun, eclipseCol, uPsycho);

  // anime cel shooting stars / data comets in upper sky dome
  if (h > 0.03) {
    vec2 sp = vec2(atan(d.z, d.x), h * 2.1);
    mat2 rot = mat2(0.866, -0.5, 0.5, 0.866);
    vec2 rp = rot * sp * vec2(3.6, 9.0);
    float lane = floor(rp.y);
    float seed = h21(vec2(lane, 9.7));
    float activeChance = mix(0.28, 0.95, max(uOverdrive, uPsycho));
    if (seed < activeChance) {
      float spd = (1.35 + seed * 1.9) * (1.0 + max(uOverdrive, uPsycho) * 1.2);
      float cyc = fract(uTime * 0.22 * spd + seed * 13.7);
      float headX = mix(-5.0, 7.0, cyc);
      float dx = headX - rp.x;
      float dy = abs(fract(rp.y) - 0.5);
      float tail = smoothstep(2.4, 0.0, dx) * step(0.0, dx) * smoothstep(0.09, 0.015, dy);
      float head = smoothstep(0.14, 0.0, length(vec2(dx * 0.65, dy)));
      vec3 baseC = mix(vec3(1.0, 0.96, 0.78), vec3(0.28, 0.98, 1.0), step(0.45, fract(seed * 7.3)));
      vec3 psyC = mix(vec3(1.0, 0.16, 0.08), vec3(1.0, 0.88, 0.25), step(0.5, fract(seed * 5.1)));
      vec3 cCol = mix(baseC, psyC, uPsycho);
      col += cCol * (tail * 0.85 + head * 1.5) * smoothstep(0.03, 0.16, h);
    }
  }

  // cel clouds projected on a dome
  if (h > -0.02) {
    vec2 uv = d.xz / (h + 0.28) * 1.15 + vec2(uTime * (0.012 + uPsycho * 0.018), uTime * 0.004);
    float n = fbm(uv * 0.75);
    float mask = smoothstep(-0.02, 0.18, h) * (1.0 - smoothstep(0.5, 0.85, h));
    float body = smoothstep(0.545, 0.56, n);
    float nl = fbm(uv * 0.75 - sd.xz * 0.09);
    float lit = step(0.012, n - nl);
    float deep = step(0.64, n);
    vec3 cc = mix(uCloud, uCloudLo, deep * 0.55);
    cc = mix(cc, uCloudHi, lit * 0.95 * (0.5 + 0.5 * pow(max(sdot, 0.0), 2.0)));
    float edge = smoothstep(0.53, 0.545, n) - smoothstep(0.545, 0.56, n);
    col = mix(col, cc, body * mask);
    col = mix(col, uCloudLo * 0.45, edge * mask * 0.85);
  }

  // Re-reinforce pitch-black Berserk Eclipse core & blazing crimson rim through clouds
  if (uPsycho > 0.01) {
    col += vec3(1.0, 0.12, 0.04) * coronaOuter * uPsycho * 1.35;
    col = mix(col, vec3(0.015, 0.0, 0.008), innerVoid * uPsycho * 0.92);
  }

  // below the horizon → deep haze
  col = mix(col, uMid * 0.42, smoothstep(0.0, -0.35, h));
  col = mix(col, col * vec3(1.25, 0.55, 0.5), uChaos * 0.4);
  gl_FragColor = vec4(col, 1.0);
}`

const POST_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const POST_FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uNear, uFar, uInk, uTime, uChaos, uDot, uKick, uImpact, uOverdrive, uPsycho;
uniform vec3 uInkCol;
varying vec2 vUv;

float lin(float z){ float n = z * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - n * (uFar - uNear)); }
float D(vec2 uv){ return lin(texture2D(tDepth, uv).r); }

void main(){
  vec2 uv = vUv;
  // chaos & psycho micro-slice tearing
  float glitchAmt = max(uChaos, uPsycho * 0.35);
  float slice = floor(uv.y * 42.0 + floor(uTime * 14.0) * 3.0);
  float tear = (fract(sin(slice * 91.7) * 4375.5) - 0.5) * step(0.84, fract(sin(slice * 12.9 + floor(uTime * 9.0)) * 7.1));
  uv.x += tear * 0.035 * glitchAmt;

  vec2 px = (uInk * (1.0 + uPsycho * 0.25)) / uRes;
  float d  = D(uv);
  float dl = D(uv - vec2(px.x, 0.0));
  float dr = D(uv + vec2(px.x, 0.0));
  float du = D(uv + vec2(0.0, px.y));
  float dd = D(uv - vec2(0.0, px.y));
  float grad = (abs(dr - dl) + abs(du - dd)) / d;
  float lap = abs(dl + dr + du + dd - 4.0 * d) / d;
  float sky = step(uFar * 0.9, d);
  float edge = smoothstep(0.035, 0.07, grad);
  edge = max(edge, smoothstep(0.014, 0.03, lap) * (1.0 - sky));

  float split = (0.0025 + uKick * 0.006 + max(uOverdrive, uPsycho) * 0.0018) * (uChaos + uKick + max(uOverdrive, uPsycho) * 0.78);
  vec3 col;
  col.r = texture2D(tColor, uv + vec2(split, 0.0)).r;
  col.g = texture2D(tColor, uv).g;
  col.b = texture2D(tColor, uv - vec2(split, 0.0)).b;

  // manga screentone in shadows (turns arterial blood-crimson in Psycho mode!)
  float lum = sqrt(max(dot(col, vec3(0.299, 0.587, 0.114)), 0.0));
  vec2 g = gl_FragCoord.xy / uDot;
  g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * g;
  float r = length(fract(g) - 0.5);
  float rad = clamp((0.46 - lum) * (1.25 + uPsycho * 0.3), 0.0, 0.5);
  float tone = 1.0 - smoothstep(rad - 0.08, rad, r);
  vec3 toneShade = mix(col * 0.32, vec3(0.45, 0.01, 0.02), uPsycho * 0.65);
  col = mix(col, toneShade, tone * (1.0 - sky) * 0.78);

  col = mix(col, uInkCol, edge);

  // Psycho CRT scanlines & arterial heartbeat vignette
  if (uPsycho > 0.01) {
    float scan = 0.94 + 0.06 * sin(gl_FragCoord.y * 1.7);
    col *= mix(1.0, scan, uPsycho);
  }

  // Studio Trigger Sakuga Impact Frame (monochrome radial speed-slash flash)
  if (uImpact > 0.01) {
    vec2 cq = vUv - vec2(0.54, 0.48);
    cq.x *= uRes.x / max(1.0, uRes.y);
    float ang = atan(cq.y, cq.x);
    float ray = fract(sin(floor(ang * 26.0) * 73.1) * 4375.5);
    float slash = step(0.56, ray) * smoothstep(0.14, 0.52, length(cq));
    float bw = step(0.46, lum - edge * 0.75 + slash * 0.45);
    vec3 impactHi = mix(vec3(1.0, 0.96, 0.72), vec3(1.0, 0.14, 0.08), uPsycho * 0.65);
    vec3 impactCol = mix(vec3(0.05, 0.02, 0.03), impactHi, bw);
    col = mix(col, impactCol, clamp(uImpact * 0.92, 0.0, 0.92));
  }

  // vignette + heartbeat pulse in Psycho mode
  vec2 q = vUv - 0.5;
  float beat = pow(max(0.0, sin(uTime * 3.8)), 8.0) * uPsycho;
  col *= 1.0 - dot(q, q) * (0.55 + uPsycho * 0.32 + beat * 0.22);
  col += vec3(0.28, 0.0, 0.01) * dot(q, q) * beat * 0.9;

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

// ─── the world ──────────────────────────────────────────────────────────────
export class World {
  readonly renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private rt: THREE.WebGLRenderTarget
  private postScene = new THREE.Scene()
  private postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private postMat: THREE.ShaderMaterial
  private skyMat: THREE.ShaderMaterial
  private sky: THREE.Mesh
  private keyLight: THREE.DirectionalLight
  private rimLight: THREE.DirectionalLight
  private hemi: THREE.HemisphereLight
  private gradientMap: THREE.DataTexture
  private pal: Palette
  private palTarget: Palette
  private mode: WorldMode = 'sunset'
  private mobile: boolean
  private dpr = 1
  private w = 1
  private h = 1

  private stationF = 0
  private stationTarget = 0
  private camPos = new THREE.Vector3()
  private camLook = new THREE.Vector3()
  private camShift = 0
  private pointer = new THREE.Vector2()
  private pointerS = new THREE.Vector2()
  private chaos = 0
  private chaosTarget = 0
  private overdrive = 0
  private overdriveTarget = 0
  private psycho = 0
  private psychoTarget = 0
  private impact = 0
  private kick = 0
  private exploded = 1
  private explodedTarget = 1
  private orbitActive = false
  private orbitTheta = 0.89
  private orbitPhi = 0.36
  private orbitRadius = 38
  private orbitTarget = new THREE.Vector3(0, 2.2, 0)
  private time = 0
  private last = 0
  private raf = 0
  private running = false

  private towers: THREE.Mesh[] = []
  private towerBase: THREE.Vector3[] = []
  private windowMats: THREE.MeshToonMaterial[] = []
  private riverMats: THREE.ShaderMaterial[] = []
  private stackSlabs: THREE.Mesh[] = []
  private stackGroup = new THREE.Group()
  private coin!: THREE.Mesh
  private beamPivot = new THREE.Group()
  private beamMat!: THREE.ShaderMaterial
  private lampMat!: THREE.MeshBasicMaterial
  private rail!: THREE.CatmullRomCurve3
  private trainCars: THREE.Object3D[] = []
  private trainT = 0
  private airship = new THREE.Group()
  private haloRings: THREE.Mesh[] = []
  private monoliths: { group: THREE.Group; slitMat: THREE.MeshBasicMaterial; baseA: number; baseY: number }[] = []
  private embers!: THREE.Points
  private emberMat!: THREE.ShaderMaterial
  private debris: { mesh: THREE.Mesh; r: number; a: number; y: number; s: number }[] = []
  private shock!: THREE.Mesh
  private shockT = 1
  private island = new THREE.Group()
  private textures: THREE.Texture[] = []
  private _pos = new THREE.Vector3()
  private _look = new THREE.Vector3()
  private _proj = new THREE.Vector3()
  private _lerpPal = clonePalette(PALETTES.sunset)
  private _psychoPal = clonePalette(PALETTES.sunset)

  readonly landmarks: Record<LandmarkId, THREE.Vector3> = {
    labs: new THREE.Vector3(-5, 5.4, 1),
    stack: new THREE.Vector3(5, 7.6, 2),
    vault: new THREE.Vector3(-4.2, 4.6, 5.6),
    lighthouse: new THREE.Vector3(7.2, 7.4, -4.8),
    minaret: new THREE.Vector3(2, 12.4, -3),
    river: new THREE.Vector3(1.7, -1.5, 9.8),
  }

  onFrame: ((w: World) => void) | null = null

  constructor(canvas: HTMLCanvasElement, opts: { mobile: boolean }) {
    this.mobile = opts.mobile
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.NoToneMapping
    this.renderer.shadowMap.enabled = !this.mobile
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    this.pal = clonePalette(PALETTES.sunset)
    this.palTarget = PALETTES.sunset

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.5, 600)
    this.camPos.copy(STATIONS[0].pos)
    this.camLook.copy(STATIONS[0].look)
    this.camShift = STATIONS[0].shift

    const grad = new Uint8Array([70, 150, 255])
    this.gradientMap = new THREE.DataTexture(grad, grad.length, 1, THREE.RedFormat)
    this.gradientMap.minFilter = THREE.NearestFilter
    this.gradientMap.magFilter = THREE.NearestFilter
    this.gradientMap.generateMipmaps = false
    this.gradientMap.needsUpdate = true
    this.textures.push(this.gradientMap)

    // render target with safe WebGL fallback for mobile Safari / low-end GPUs
    const gl = this.renderer.getContext()
    const isWebGL2 = this.renderer.capabilities.isWebGL2
    const supportsHalfFloatRT = isWebGL2
      ? Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
      : Boolean(gl.getExtension('EXT_color_buffer_half_float'))
    const depth = new THREE.DepthTexture(4, 4, isWebGL2 ? THREE.FloatType : THREE.UnsignedIntType)
    this.rt = new THREE.WebGLRenderTarget(4, 4, {
      type: supportsHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthTexture: depth,
      depthBuffer: true,
    })

    this.postMat = new THREE.ShaderMaterial({
      vertexShader: POST_VERT,
      fragmentShader: POST_FRAG,
      uniforms: {
        tColor: { value: this.rt.texture },
        tDepth: { value: this.rt.depthTexture },
        uRes: { value: new THREE.Vector2(1, 1) },
        uNear: { value: this.camera.near },
        uFar: { value: this.camera.far },
        uInk: { value: 1.4 },
        uDot: { value: 5 },
        uTime: { value: 0 },
        uChaos: { value: 0 },
        uKick: { value: 0 },
        uImpact: { value: 0 },
        uOverdrive: { value: 0 },
        uPsycho: { value: 0 },
        uInkCol: { value: this.pal.ink.clone() },
      },
      depthTest: false,
      depthWrite: false,
    })
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat))

    // sky
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: this.pal.skyTop },
        uMid: { value: this.pal.skyMid },
        uHor: { value: this.pal.skyHor },
        uSun: { value: this.pal.sun },
        uCloud: { value: this.pal.cloud },
        uCloudHi: { value: this.pal.cloudHi },
        uCloudLo: { value: this.pal.cloudLo },
        uSunDir: { value: new THREE.Vector3(-0.56, 0.04, -0.82).normalize() },
        uTime: { value: 0 },
        uChaos: { value: 0 },
        uOverdrive: { value: 0 },
        uPsycho: { value: 0 },
      },
    })
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), this.skyMat)
    this.sky.frustumCulled = false
    this.sky.renderOrder = -1
    this.scene.add(this.sky)
    this.scene.fog = new THREE.Fog(this.pal.fog, 55, 190)

    // lights
    this.hemi = new THREE.HemisphereLight(this.pal.hemiSky, this.pal.hemiGround, this.pal.hemiI)
    this.scene.add(this.hemi)
    this.keyLight = new THREE.DirectionalLight(this.pal.key, this.pal.keyI)
    this.keyLight.position.set(14, 22, 18)
    if (!this.mobile) {
      this.keyLight.castShadow = true
      this.keyLight.shadow.mapSize.set(2048, 2048)
      const sc = this.keyLight.shadow.camera
      sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 70
      this.keyLight.shadow.bias = -0.0008
      this.keyLight.shadow.normalBias = 0.03
    }
    this.scene.add(this.keyLight)
    this.rimLight = new THREE.DirectionalLight(this.pal.rim, this.pal.rimI)
    this.rimLight.position.set(-6, 10, -30)
    this.scene.add(this.rimLight)

    this.scene.add(this.island)
    this.buildIsland()
    this.buildRiver()
    this.buildBridges()
    this.buildLabs()
    this.buildMinaret()
    this.buildHaloRings()
    this.buildStack()
    this.buildVault()
    this.buildLighthouse()
    this.buildHouses()
    this.buildRail()
    this.buildAirship()
    this.buildMonoliths()
    this.buildDebris()
    this.buildEmbers()
    this.buildShock()

    this.island.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && !(m.material as THREE.Material).transparent) {
        m.castShadow = !this.mobile
        m.receiveShadow = !this.mobile
      }
    })
  }

  // ── materials ──
  private toon(color: string, extra: Partial<THREE.MeshToonMaterialParameters> & { flatShading?: boolean } = {}) {
    const { flatShading, ...rest } = extra
    const mat = new THREE.MeshToonMaterial({ color, gradientMap: this.gradientMap, ...rest })
    if (flatShading) (mat as unknown as { flatShading: boolean }).flatShading = true
    return mat
  }

  // ── builders ──
  private buildIsland() {
    const rock = this.toon('#8a4b3b', { flatShading: true })
    const rockDark = this.toon('#5a2c2a', { flatShading: true })
    const plaza = this.toon('#e7bf86')
    const lip = this.toon('#b9724e', { flatShading: true })

    const top = new THREE.Mesh(new THREE.CylinderGeometry(10, 9.6, 1.0, 64, 1), [lip, plaza, lip])
    top.position.y = -0.5
    this.island.add(top)

    // jagged underside
    const cone = new THREE.ConeGeometry(9.6, 11, 42, 8, true)
    cone.rotateX(Math.PI)
    cone.translate(0, -6.5, 0)
    const pos = cone.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      const r = Math.hypot(x, z)
      if (r < 0.01) { pos.setY(i, y - 1.5); continue }
      const n = noise3(x * 0.35, y * 0.35, z * 0.35)
      const n2 = noise3(x * 1.1 + 9, y * 1.1, z * 1.1)
      const k = 1 + (n - 0.5) * 0.55 + (n2 - 0.5) * 0.18
      const top01 = Math.min(1, Math.max(0, (y + 1) / -11))
      pos.setX(i, x * k)
      pos.setZ(i, z * k)
      pos.setY(i, y + (n2 - 0.5) * 1.4 * top01)
    }
    const under = new THREE.Mesh(cone.toNonIndexed(), rock)
    under.geometry.computeVertexNormals()
    this.island.add(under)

    // strata band
    const band = new THREE.Mesh(new THREE.CylinderGeometry(9.75, 9.2, 1.4, 42, 1, true), rockDark)
    band.position.y = -1.6
    this.island.add(band)

    // hanging rocks
    for (let i = 0; i < 7; i++) {
      const g = new THREE.DodecahedronGeometry(0.8 + rand() * 1.4, 0)
      const m = new THREE.Mesh(g, rand() > 0.5 ? rock : rockDark)
      const a = rand() * Math.PI * 2, r = 3 + rand() * 5
      m.position.set(Math.cos(a) * r, -6 - rand() * 6, Math.sin(a) * r)
      m.rotation.set(rand() * 3, rand() * 3, rand() * 3)
      this.island.add(m)
    }

    // lighthouse mound
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), rock)
    mound.scale.set(1.2, 0.55, 1.1)
    mound.position.set(7.2, 0.1, -4.8)
    this.island.add(mound)
  }

  private riverPaths(): THREE.CatmullRomCurve3[] {
    const v = (x: number, z: number) => new THREE.Vector3(x, 0.03, z)
    return [
      new THREE.CatmullRomCurve3([v(-8.03, -5.62), v(-5.2, -3.6), v(-2.0, -1.6), v(0.2, 1.6), v(1.0, 5.0), v(1.7, 9.65)]),
      new THREE.CatmullRomCurve3([v(0.2, 1.6), v(3.2, 3.9), v(6.0, 5.0), v(8.49, 4.9)]),
    ]
  }

  private buildRiver() {
    const ribbon = (curve: THREE.CatmullRomCurve3, w: number, y: number) => {
      const N = 140
      const P: number[] = [], U: number[] = [], I: number[] = []
      const len = curve.getLength()
      for (let i = 0; i <= N; i++) {
        const t = i / N
        const p = curve.getPointAt(t)
        const tan = curve.getTangentAt(t)
        const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize().multiplyScalar(w)
        P.push(p.x + side.x, y, p.z + side.z, p.x - side.x, y, p.z - side.z)
        U.push(t * len, 0, t * len, 1)
        if (i < N) {
          const a = i * 2
          I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
        }
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2))
      g.setIndex(I)
      g.computeVertexNormals()
      return g
    }

    const bankMat = this.toon('#2a1418')
    for (const curve of this.riverPaths()) {
      const bank = new THREE.Mesh(ribbon(curve, 0.78, 0.015), bankMat)
      this.island.add(bank)
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uCol: { value: this.pal.river }, uChaos: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform float uTime, uChaos; uniform vec3 uCol; varying vec2 vUv;
          void main(){
            float e = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
            float f = fract(vUv.x * 0.55 - uTime * (0.9 + uChaos * 2.0));
            float dash = smoothstep(0.0, 0.04, f) * (1.0 - smoothstep(0.1, 0.16, f));
            float lane = step(0.42, vUv.y) * step(vUv.y, 0.58);
            vec3 deep = uCol * 0.28;
            vec3 c = mix(deep, uCol, e);
            c = mix(c, vec3(1.0), dash * lane * 0.95);
            gl_FragColor = vec4(c * 1.15, 1.0);
          }`,
      })
      this.riverMats.push(mat)
      const river = new THREE.Mesh(ribbon(curve, 0.58, 0.04), mat)
      this.island.add(river)

      // waterfall at the edge
      const end = curve.getPointAt(1)
      const outward = new THREE.Vector3(end.x, 0, end.z).normalize()
      const fallMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uCol: { value: this.pal.river }, uChaos: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          uniform float uTime, uChaos; uniform vec3 uCol; varying vec2 vUv;
          float h(float n){ return fract(sin(n) * 43758.5453); }
          void main(){
            float col = floor(vUv.x * 9.0);
            float sp = 1.2 + h(col) * 1.1;
            float s = fract(vUv.y * 5.0 + uTime * sp + h(col * 3.1));
            float streak = smoothstep(0.55, 0.62, s) * (1.0 - smoothstep(0.85, 0.95, s));
            float side = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
            float a = smoothstep(0.0, 0.75, vUv.y) * side;
            vec3 c = mix(uCol * 0.6, vec3(1.0), streak * 0.85);
            gl_FragColor = vec4(c * 1.2, a * (0.55 + streak * 0.45));
          }`,
      })
      this.riverMats.push(fallMat)
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 16, 1, 1), fallMat)
      fall.position.copy(end).addScaledVector(outward, 0.35)
      fall.position.y = -8
      fall.lookAt(fall.position.clone().add(outward))
      this.island.add(fall)
    }
  }

  private windowTexture(cols: number, rows: number) {
    const cv = document.createElement('canvas')
    cv.width = cols * 8
    cv.height = rows * 8
    const g = cv.getContext('2d')!
    g.fillStyle = '#000'
    g.fillRect(0, 0, cv.width, cv.height)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const r = rand()
        if (r < 0.45) continue
        g.fillStyle = r > 0.86 ? '#ffb347' : r > 0.7 ? '#ffffff' : '#46f3ff'
        g.fillRect(x * 8 + 2, y * 8 + 2, 4, 4)
      }
    }
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false
    this.textures.push(tex)
    return tex
  }

  private buildLabs() {
    const bodyCols = ['#2a2f3d', '#343a4a', '#1f2430', '#3a2f3a']
    const cx = -5, cz = 1
    const slots: [number, number][] = []
    for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) {
      if (Math.abs(gx) + Math.abs(gz) > 3) continue
      if (rand() < 0.22) continue
      slots.push([cx + gx * 1.25 + (rand() - 0.5) * 0.3, cz + gz * 1.25 + (rand() - 0.5) * 0.3])
    }
    for (const [x, z] of slots) {
      const dist = Math.hypot(x - cx, z - cz)
      const hgt = 1.6 + (1 - dist / 3.4) * 3.6 + rand() * 1.6
      const wd = 0.75 + rand() * 0.35
      const tex = this.windowTexture(4, Math.max(4, Math.round(hgt * 3)))
      const mat = this.toon(bodyCols[Math.floor(rand() * bodyCols.length)], {
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: tex,
        emissiveIntensity: this.pal.windows,
      })
      this.windowMats.push(mat)
      const capMat = this.toon('#15171f')
      const m = new THREE.Mesh(new THREE.BoxGeometry(wd, hgt, wd), [mat, mat, capMat, capMat, mat, mat])
      m.position.set(x, hgt / 2, z)
      this.island.add(m)
      this.towers.push(m)
      this.towerBase.push(m.position.clone())
      // roof gear
      if (rand() > 0.45) {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), this.toon('#15171f'))
        ant.position.set(0, hgt / 2 + 0.45, 0)
        m.add(ant)
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3b1f' }))
        tip.position.y = 0.45
        ant.add(tip)
      } else {
        const ac = new THREE.Mesh(new THREE.BoxGeometry(wd * 0.5, 0.25, wd * 0.4), this.toon('#8c8f99'))
        ac.position.set(0, hgt / 2 + 0.12, 0)
        m.add(ac)
      }
    }
  }

  private buildMinaret() {
    const g = new THREE.Group()
    g.position.set(2, 0, -3)
    const stone = this.toon('#efdcb6')
    const teal = this.toon('#1f8f80')
    const bronze = this.toon('#d8a23a', { emissive: new THREE.Color('#5a3a00'), emissiveIntensity: 0.6 })

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), stone)
    base.position.y = 0.5
    g.add(base)
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 9, 1.15), stone)
    shaft.position.y = 5.5
    g.add(shaft)
    // inset teal panels on each face
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.4, 0.05), teal)
      const a = (i * Math.PI) / 2
      p.position.set(Math.sin(a) * 0.6, 5.6, Math.cos(a) * 0.6)
      p.rotation.y = a
      g.add(p)
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.7, 0.06), this.toon('#15171f'))
      arch.position.set(Math.sin(a) * 0.62, 9.3, Math.cos(a) * 0.62)
      arch.rotation.y = a
      g.add(arch)
    }
    const gallery = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.6), stone)
    gallery.position.y = 10.15
    g.add(gallery)
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.7), stone)
    lantern.position.y = 11.0
    g.add(lantern)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), teal)
    dome.position.y = 11.7
    g.add(dome)
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.9, 8), bronze)
    finial.position.y = 12.5
    g.add(finial)
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: '#2de2e6' }))
    beacon.position.y = 13.0
    g.add(beacon)
    this.island.add(g)
  }

  private buildStack() {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 0.6, 6), this.toon('#2b2730', { flatShading: true }))
    plinth.position.set(5, 0.3, 2)
    this.island.add(plinth)

    this.stackGroup.position.set(5, 2.6, 2)
    const cols = ['#1b1e26', '#2de2e6', '#f2e6d0', '#ff3b1f']
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(2.5 - i * 0.12, 0.42, 2.5 - i * 0.12),
        this.toon(cols[i], i === 1 ? { emissive: new THREE.Color('#0a5a5c'), emissiveIntensity: 0.7 } : {}),
      )
      this.stackGroup.add(m)
      this.stackSlabs.push(m)
    }
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 5, 10),
      new THREE.MeshBasicMaterial({ color: '#7cfbff' }),
    )
    core.position.y = 1.6
    this.stackGroup.add(core)
    this.island.add(this.stackGroup)
  }

  private buildVault() {
    const g = new THREE.Group()
    g.position.set(-4.2, 0, 5.6)
    g.rotation.y = 0.5
    const concrete = this.toon('#bdb3a3', { flatShading: true })
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.7, 2.3), concrete)
    body.position.y = 0.85
    g.add(body)
    const crown = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 2.7), this.toon('#8c8274'))
    crown.position.y = 1.85
    g.add(crown)
    for (let i = -1; i <= 1; i++) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.5, 0.28), this.toon('#e8e0d0'))
      col.position.set(i * 1.0, 0.8, 1.25)
      g.add(col)
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.08), this.toon('#d81e10'))
    door.position.set(0, 0.55, 1.18)
    g.add(door)

    const coinMat = this.toon('#ffcc33', { emissive: new THREE.Color('#7a4a00'), emissiveIntensity: 0.55 })
    this.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 40), coinMat)
    this.coin.rotation.x = Math.PI / 2
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 32), this.toon('#c98a10'))
    rim.rotation.x = Math.PI / 2
    rim.position.y = 0.11
    this.coin.add(rim)
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.9), this.toon('#c98a10'))
    slot.position.y = 0.1
    this.coin.add(slot)
    const holder = new THREE.Group()
    holder.position.set(0, 3.3, 0)
    holder.add(this.coin)
    g.add(holder)
    this.island.add(g)
  }

  private buildLighthouse() {
    const g = new THREE.Group()
    g.position.set(7.2, 0.9, -4.8)
    const cv = document.createElement('canvas')
    cv.width = 4
    cv.height = 16
    const c2 = cv.getContext('2d')!
    for (let i = 0; i < 8; i++) {
      c2.fillStyle = i % 2 ? '#f4eee2' : '#e01a0e'
      c2.fillRect(0, i * 2, 4, 2)
    }
    const tex = new THREE.CanvasTexture(cv)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.NearestFilter
    tex.generateMipmaps = false
    this.textures.push(tex)
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 4.6, 24), this.toon('#ffffff', { map: tex }))
    tower.position.y = 2.3
    g.add(tower)
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 24), this.toon('#1b1e26'))
    deck.position.y = 4.7
    g.add(deck)
    this.lampMat = new THREE.MeshBasicMaterial({ color: '#fff2a8' })
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.75, 16), this.lampMat)
    lamp.position.y = 5.2
    g.add(lamp)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.8, 16), this.toon('#e01a0e'))
    cap.position.y = 5.98
    g.add(cap)

    // volumetric sweeping beam
    const cone = new THREE.ConeGeometry(3.2, 30, 32, 1, true)
    cone.translate(0, -15, 0)
    cone.rotateZ(Math.PI / 2)
    this.beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uCol: { value: new THREE.Color('#ffe7a0') }, uI: { value: 0.32 } },
      vertexShader: `varying float vX; varying vec3 vN; varying vec3 vV;
        void main(){ vX = position.x / 30.0; vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol; uniform float uI; varying float vX; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(abs(dot(vN, vV)), 1.6); float a = (1.0 - vX) * (1.0 - vX) * f * uI;
        gl_FragColor = vec4(uCol * a, a); }`,
    })
    const beam = new THREE.Mesh(cone, this.beamMat)
    beam.position.y = 5.2
    this.beamPivot.add(beam)
    this.beamPivot.position.copy(g.position)
    this.island.add(g)
    this.island.add(this.beamPivot)
  }

  private buildHouses() {
    const obstacles: [number, number, number][] = [
      [-5, 1, 3.4], [2, -3, 1.7], [5, 2, 2.1], [-4.2, 5.6, 2.4], [7.2, -4.8, 2.6],
    ]
    const river = this.riverPaths()
    const riverPts: THREE.Vector3[] = []
    for (const c of river) for (let i = 0; i <= 50; i++) riverPts.push(c.getPointAt(i / 50))

    const count = this.mobile ? 46 : 70
    const geo = new THREE.BoxGeometry(1, 1, 1)
    geo.translate(0, 0.5, 0)
    const mat = this.toon('#ffffff')
    const mesh = new THREE.InstancedMesh(geo, mat, count)
    const domeGeo = new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)
    const domes = new THREE.InstancedMesh(domeGeo, this.toon('#1f8f80'), count)
    const palette = ['#f4ead6', '#f4ead6', '#ead2a6', '#e3b98a', '#cf6a3e', '#f7f1e6']
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    let placed = 0, domeCount = 0, guard = 0
    while (placed < count && guard++ < 4000) {
      const a = rand() * Math.PI * 2
      const r = Math.sqrt(rand()) * 8.9
      const x = Math.cos(a) * r, z = Math.sin(a) * r
      let ok = true
      for (const [ox, oz, or] of obstacles) if (Math.hypot(x - ox, z - oz) < or) { ok = false; break }
      if (ok) for (const p of riverPts) if (Math.hypot(x - p.x, z - p.z) < 1.25) { ok = false; break }
      if (!ok) continue
      const sx = 0.55 + rand() * 0.7, sz = 0.55 + rand() * 0.7, sy = 0.4 + rand() * 0.9
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * Math.PI)
      m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sx, sy, sz))
      mesh.setMatrixAt(placed, m4)
      mesh.setColorAt(placed, new THREE.Color(palette[Math.floor(rand() * palette.length)]))
      if (rand() > 0.82) {
        const ds = Math.min(sx, sz) * 0.8
        m4.compose(new THREE.Vector3(x, sy, z), q, new THREE.Vector3(ds, ds, ds))
        domes.setMatrixAt(domeCount++, m4)
      }
      placed++
    }
    mesh.count = placed
    domes.count = domeCount
    this.island.add(mesh)
    this.island.add(domes)
  }

  private buildRail() {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      const r = 7.7 + Math.sin(a * 3) * 0.5
      pts.push(new THREE.Vector3(Math.cos(a) * r, 2.0 + Math.sin(a * 2) * 0.45, Math.sin(a) * r))
    }
    this.rail = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5)
    const track = new THREE.Mesh(new THREE.TubeGeometry(this.rail, 260, 0.09, 6, true), this.toon('#22242c'))
    this.island.add(track)
    const pylonMat = this.toon('#3a3d48')
    for (let i = 0; i < 28; i++) {
      const p = this.rail.getPointAt(i / 28)
      const py = new THREE.Mesh(new THREE.BoxGeometry(0.12, p.y, 0.12), pylonMat)
      py.position.set(p.x, p.y / 2, p.z)
      this.island.add(py)
    }
    const body = this.toon('#f4eee2')
    const stripe = this.toon('#e01a0e')
    const glass = new THREE.MeshBasicMaterial({ color: '#2de2e6' })
    for (let i = 0; i < 5; i++) {
      const car = new THREE.Group()
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.42), body)
      b.position.y = 0.24
      car.add(b)
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.08, 0.44), stripe)
      s.position.y = 0.16
      car.add(s)
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.445), glass)
      w.position.y = 0.32
      car.add(w)
      this.island.add(car)
      this.trainCars.push(car)
    }
  }

  private buildDebris() {
    const mat = this.toon('#7a4234', { flatShading: true })
    const grass = this.toon('#e2b47c')
    const n = this.mobile ? 8 : 14
    for (let i = 0; i < n; i++) {
      const s = 0.4 + rand() * 1.1
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat)
      m.scale.y = 0.75
      const capm = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.8, s * 0.7, s * 0.25, 7), grass)
      capm.position.y = s * 0.55
      m.add(capm)
      const r = 13 + rand() * 9
      const a = rand() * Math.PI * 2
      const y = -4 + rand() * 10
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
      this.island.add(m)
      this.debris.push({ mesh: m, r, a, y, s: 0.02 + rand() * 0.04 })
    }
  }

  private buildEmbers() {
    const n = this.mobile ? 140 : 360
    const pos = new Float32Array(n * 3)
    const sd = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rand() - 0.5) * 40
      pos[i * 3 + 1] = rand() * 26 - 8
      pos[i * 3 + 2] = (rand() - 0.5) * 40
      sd[i] = rand()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1))
    this.emberMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uCol: { value: new THREE.Color('#ff8a2a') }, uPx: { value: 1 }, uChaos: { value: 0 } },
      vertexShader: `
        attribute float aSeed; uniform float uTime, uPx, uChaos; varying float vA;
        void main(){
          vec3 p = position;
          float sp = 0.5 + aSeed * 0.9 + uChaos * 1.5;
          p.y = mod(p.y + uTime * sp + 8.0, 26.0) - 8.0;
          p.x += sin(uTime * 0.7 + aSeed * 40.0) * 0.8;
          p.z += cos(uTime * 0.5 + aSeed * 30.0) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (2.0 + aSeed * 3.0) * uPx * (40.0 / -mv.z);
          vA = 0.5 + 0.5 * sin(uTime * 3.0 + aSeed * 50.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uCol; varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(uCol * a * 1.6, a); }`,
    })
    this.embers = new THREE.Points(g, this.emberMat)
    this.embers.frustumCulled = false
    this.scene.add(this.embers)
  }

  private buildBridges() {
    const red = this.toon('#e01a0e')
    const dark = this.toon('#191b22')
    const glow = new THREE.MeshBasicMaterial({ color: '#46f3ff' })
    const spots: [number, number, number][] = [
      [-1.4, -0.5, 0.7],
      [1.1, 5.2, -0.2],
    ]
    for (const [x, z, ry] of spots) {
      const bg = new THREE.Group()
      bg.position.set(x, 0.05, z)
      bg.rotation.y = ry
      const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.72), dark)
      deck.position.y = 0.34
      bg.add(deck)
      for (const s of [-0.31, 0.31]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 0.06), red)
        rail.position.set(0, 0.48, s)
        bg.add(rail)
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.04, 0.07), glow)
        strip.position.set(0, 0.56, s)
        bg.add(strip)
      }
      for (const px of [-0.78, 0.78]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.82), red)
        post.position.set(px, 0.39, 0)
        bg.add(post)
      }
      this.island.add(bg)
    }
  }

  private buildHaloRings() {
    const gold = new THREE.MeshBasicMaterial({ color: '#ffe14d' })
    const cyan = new THREE.MeshBasicMaterial({ color: '#2de2e6' })
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.035, 8, 48), gold)
    r1.position.set(2, 10.6, -3)
    r1.rotation.x = Math.PI / 2.3
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.028, 8, 48), cyan)
    r2.position.set(2, 10.6, -3)
    r2.rotation.x = -Math.PI / 2.6
    this.island.add(r1, r2)
    this.haloRings.push(r1, r2)
  }

  private buildAirship() {
    const hullMat = this.toon('#f4eee2')
    const redMat = this.toon('#e01a0e')
    const darkMat = this.toon('#181a22')
    const cyanMat = new THREE.MeshBasicMaterial({ color: '#46f3ff' })

    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 12), hullMat)
    hull.scale.set(2.35, 0.78, 0.78)
    this.airship.add(hull)

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.55, 16), redMat)
    band.rotation.z = Math.PI / 2
    this.airship.add(band)

    const gondola = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.36), darkMat)
    gondola.position.set(0, -0.62, 0)
    this.airship.add(gondola)

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.38), cyanMat)
    visor.position.set(0.1, -0.6, 0)
    this.airship.add(visor)

    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.05), redMat)
      const a = (i * Math.PI) / 2
      fin.position.set(-1.35, Math.sin(a) * 0.38, Math.cos(a) * 0.38)
      fin.rotation.x = a
      this.airship.add(fin)
    }

    this.airship.position.set(10, 12.2, 0)
    this.island.add(this.airship)
  }

  private buildMonoliths() {
    const slabMat = this.toon('#0c0b10', { flatShading: true })
    const angles = [-0.28, 1.56, 2.52, -1.82]
    angles.forEach((a, idx) => {
      const grp = new THREE.Group()
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.2, 0.36), slabMat)
      grp.add(slab)
      const slitMat = new THREE.MeshBasicMaterial({ color: '#ff2414' })
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.11, 4.4, 0.4), slitMat)
      slit.position.y = 0.2
      grp.add(slit)
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.41), slitMat)
      cross.position.y = 1.45
      grp.add(cross)

      const r = 13.6 + (idx % 2) * 1.3
      const baseY = 4.2 + (idx % 2) * 1.4
      grp.position.set(Math.cos(a) * r, baseY, Math.sin(a) * r)
      grp.lookAt(0, baseY, 0)
      this.island.add(grp)
      this.monoliths.push({ group: grp, slitMat, baseA: a, baseY })
    })
  }

  private buildShock() {
    this.shock = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1, 96),
      new THREE.MeshBasicMaterial({ color: '#ffe14d', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    )
    this.shock.rotation.x = -Math.PI / 2
    this.shock.position.y = 0.12
    this.island.add(this.shock)
  }

  // ── public controls ──
  setStation(f: number) {
    this.stationTarget = Math.max(0, Math.min(STATIONS.length - 1, f))
  }
  setPointer(x: number, y: number) {
    this.pointer.set(x, y)
  }
  setChaos(on: boolean) {
    if (on && this.chaosTarget < 0.5) this.triggerImpact(0.85)
    this.chaosTarget = on ? 1 : 0
  }
  setOverdrive(on: boolean) {
    if (on !== (this.overdriveTarget > 0.5)) this.triggerImpact(1.0)
    this.overdriveTarget = on ? 1 : 0
    if (on) this.pulse()
  }
  setPsycho(on: boolean) {
    if (on !== (this.psychoTarget > 0.5)) this.triggerImpact(1.0)
    this.psychoTarget = on ? 1 : 0
    if (on) this.pulse()
  }
  setOrbitMode(on: boolean) {
    if (this.orbitActive === on) return
    this.orbitActive = on
    this.triggerImpact(0.75)
    if (on) {
      const dx = this.camPos.x, dz = this.camPos.z, dy = this.camPos.y - 2.2
      this.orbitRadius = THREE.MathUtils.clamp(Math.hypot(dx, dy, dz), 16, 58)
      this.orbitTheta = Math.atan2(dz, dx)
      this.orbitPhi = THREE.MathUtils.clamp(Math.asin(dy / Math.max(1, this.orbitRadius)), 0.12, 1.15)
      this.orbitTarget.set(0, 2.2, 0)
    }
  }
  orbitDrag(dxPx: number, dyPx: number) {
    if (!this.orbitActive) return
    this.orbitTheta += dxPx * 0.0072
    this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi + dyPx * 0.0055, 0.08, 1.24)
  }
  orbitZoom(delta: number) {
    if (!this.orbitActive) return
    this.orbitRadius = THREE.MathUtils.clamp(this.orbitRadius + delta * 0.025, 13, 62)
  }
  focusLandmark(id: LandmarkId) {
    const p = this.landmarks[id]
    this.orbitTarget.copy(p).multiplyScalar(0.65)
    this.orbitTarget.y = Math.max(1.2, p.y * 0.5)
    this.orbitTheta = Math.atan2(p.z || 1, p.x || 1) + 0.45
    this.orbitPhi = id === 'minaret' ? 0.34 : id === 'river' ? 0.18 : 0.42
    this.orbitRadius = id === 'minaret' ? 25 : 21
    this.pulse()
  }
  triggerImpact(strength = 1) {
    this.impact = Math.max(this.impact, strength)
    this.kick = Math.max(this.kick, strength * 0.85)
  }
  setExploded(on: boolean) {
    this.explodedTarget = on ? 1 : 0
  }
  setMode(mode: WorldMode) {
    this.mode = mode
    this.palTarget = PALETTES[mode]
  }
  getMode() {
    return this.mode
  }
  pulse() {
    this.shockT = 0
    this.kick = 1
  }

  /** Project a landmark to CSS pixels. */
  project(id: LandmarkId, out: { x: number; y: number; visible: boolean }) {
    const v = this._proj.copy(this.landmarks[id]).applyMatrix4(this.island.matrixWorld).project(this.camera)
    out.x = (v.x * 0.5 + 0.5) * this.w
    out.y = (-v.y * 0.5 + 0.5) * this.h
    out.visible = v.z < 1 && v.x > -1.1 && v.x < 1.1 && v.y > -1.1 && v.y < 1.1
    return out
  }

  resize(w: number, h: number) {
    this.w = w
    this.h = h
    this.mobile = w < 760 || this.mobile
    this.dpr = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 2)
    const ss = Math.min(2, Math.max(this.dpr, w < 760 ? 1.25 : 1.65))
    const maxDim = Math.min(4096, this.renderer.capabilities.maxTextureSize || 4096)
    const rw = Math.max(2, Math.min(maxDim, Math.floor(w * ss)))
    const rh = Math.max(2, Math.min(maxDim, Math.floor(h * ss)))
    const effScale = rw / Math.max(1, w)
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(w, h, false)
    this.rt.setSize(rw, rh)
    ;(this.postMat.uniforms.uRes.value as THREE.Vector2).set(rw, rh)
    this.postMat.uniforms.uInk.value = 1.05 * effScale
    this.postMat.uniforms.uDot.value = 4.6 * this.dpr
    this.emberMat.uniforms.uPx.value = effScale
    this.camera.aspect = w / h
    this.camera.fov = w < 760 ? 52 : 36
    this.camera.updateProjectionMatrix()
  }

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    const loop = (now: number) => {
      if (!this.running) return
      this.raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - this.last) / 1000)
      this.last = now
      this.tick(dt)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  dispose() {
    this.stop()
    this.rt.depthTexture?.dispose()
    this.rt.dispose()
    for (const tex of this.textures) tex.dispose()
    this.textures.length = 0
    this.renderer.dispose()
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.geometry) m.geometry.dispose()
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
      mats.forEach((x) => x.dispose())
    })
  }

  // ── frame ──
  private tick(dt: number) {
    this.time += dt
    const t = this.time
    const k = 1 - Math.exp(-dt * 3.6)

    // palette, overdrive, psycho, sakuga impact & chaos easing
    this.chaos += (this.chaosTarget - this.chaos) * (1 - Math.exp(-dt * 2.5))
    this.overdrive += (this.overdriveTarget - this.overdrive) * (1 - Math.exp(-dt * 3.0))
    this.psycho += (this.psychoTarget - this.psycho) * (1 - Math.exp(-dt * 2.8))
    this.impact *= Math.exp(-dt * 11.5)
    if (this.impact < 0.005) this.impact = 0
    this.kick *= Math.exp(-dt * 4)
    this.exploded += (this.explodedTarget - this.exploded) * (1 - Math.exp(-dt * 3))
    let target = this.chaos > 0.02 ? lerpPaletteInto(this._lerpPal, this.palTarget, PALETTES.blood, this.chaos) : this.palTarget
    if (this.psycho > 0.01) {
      target = lerpPaletteInto(this._psychoPal, target, PSYCHO_PALETTE, this.psycho)
    }
    stepPalette(this.pal, target, 1 - Math.exp(-dt * 2.4))
    this.applyPalette()

    this.pointerS.lerp(this.pointer, 1 - Math.exp(-dt * 4))

    let shift: number

    if (this.orbitActive) {
      const cosP = Math.cos(this.orbitPhi)
      this._pos.set(
        this.orbitTarget.x + Math.cos(this.orbitTheta) * cosP * this.orbitRadius,
        this.orbitTarget.y + Math.sin(this.orbitPhi) * this.orbitRadius,
        this.orbitTarget.z + Math.sin(this.orbitTheta) * cosP * this.orbitRadius,
      )
      this._look.copy(this.orbitTarget)
      shift = 0
    } else {
      // camera: orbit-interpolate between episode stations
      this.stationF += (this.stationTarget - this.stationF) * (1 - Math.exp(-dt * 2.6))
      const i0 = Math.floor(this.stationF)
      const i1 = Math.min(STATIONS.length - 1, i0 + 1)
      const f = smooth(this.stationF - i0)
      const A = STATIONS[i0], B = STATIONS[i1]
      orbitLerpInto(this._pos, A.pos, B.pos, f)
      this._look.copy(A.look).lerp(B.look, f)
      shift = A.shift + (B.shift - A.shift) * f

      const th = Math.atan2(this._pos.z, this._pos.x) + this.pointerS.x * 0.06 + Math.sin(t * 0.13) * 0.025
      const rr = Math.hypot(this._pos.x, this._pos.z)
      this._pos.set(Math.cos(th) * rr, this._pos.y + this.pointerS.y * 0.8, Math.sin(th) * rr)
    }

    this.camPos.lerp(this._pos, k)
    this.camLook.lerp(this._look, k)
    this.camShift += (shift - this.camShift) * k
    const shake = this.chaos * 0.06 + this.kick * 0.25 + this.impact * 0.18 + this.psycho * 0.014
    this.camera.position.copy(this.camPos)
    this.camera.position.x += (Math.random() - 0.5) * shake
    this.camera.position.y += (Math.random() - 0.5) * shake
    this.camera.lookAt(this.camLook)
    const desk = this.w >= 900
    const s = desk ? this.camShift : 0
    const filmW = this.camera.getFilmWidth()
    this.camera.filmOffset = -s * filmW
    this.camera.updateProjectionMatrix()

    // sky follows the camera
    this.sky.position.copy(this.camera.position)

    // animate world
    this.island.position.y = Math.sin(t * 0.6) * 0.25
    this.island.rotation.y = Math.sin(t * 0.08) * 0.03

    for (let i = 0; i < this.towers.length; i++) {
      const m = this.towers[i]
      const b = this.towerBase[i]
      const c = this.chaos
      m.position.set(
        b.x + (c > 0.01 ? Math.sin(t * 23 + i * 7) * 0.06 * c : 0),
        b.y + (c > 0.01 ? Math.abs(Math.sin(t * 9 + i)) * 0.25 * c : 0),
        b.z,
      )
      m.rotation.z = c * Math.sin(t * 5 + i) * 0.08
    }

    const boost = Math.max(this.overdrive, this.psycho)
    const gap = 0.5 + this.exploded * 0.55 + boost * 0.26
    this.stackSlabs.forEach((m, i) => {
      m.position.y = i * gap + Math.sin(t * 1.4 + i * 0.9) * 0.05
      m.rotation.y =
        t * (0.18 + i * 0.05) * (1 + boost * 1.4) * (i % 2 ? -1 : 1) +
        this.chaos * Math.sin(t * 13 + i) * 0.3
    })
    this.stackGroup.position.y = 2.6 + Math.sin(t * 0.9) * 0.15

    this.haloRings.forEach((ring, i) => {
      ring.rotation.z = t * (0.45 + boost * 1.5) * (i === 0 ? 1 : -1)
      const sRing = 1 + boost * 0.32 + Math.sin(t * 2.4 + i) * 0.04
      ring.scale.setScalar(sRing)
    })

    // SEELE floating obsidian monoliths
    this.monoliths.forEach((mn, idx) => {
      const ang = mn.baseA + t * (0.025 + this.psycho * 0.055)
      const rad = 13.8 - this.psycho * 1.4 + (idx % 2) * 1.1
      const py = mn.baseY + this.psycho * 1.6 + Math.sin(t * 0.9 + idx * 1.7) * 0.42
      mn.group.position.set(Math.cos(ang) * rad, py, Math.sin(ang) * rad)
      mn.group.lookAt(0, py - this.psycho * 1.2, 0)
      const scaleM = 0.72 + this.psycho * 0.42
      mn.group.scale.setScalar(scaleM)
      mn.slitMat.color.set(this.psycho > 0.35 ? '#ff1e0e' : '#ffe14d')
    })

    const shipAng = t * (0.14 + boost * 0.18)
    const shipR = 9.4
    this.airship.position.set(
      2 + Math.cos(shipAng) * shipR,
      11.4 + Math.sin(t * 1.2) * 0.35,
      -3 + Math.sin(shipAng) * shipR,
    )
    this.airship.rotation.y = -shipAng - Math.PI / 2

    this.coin.parent!.rotation.y = t * (1.3 + boost * 1.4)
    this.coin.parent!.position.y = 3.3 + Math.sin(t * 2) * 0.12

    const flicker = this.chaos > 0.3 ? (Math.random() > 0.15 ? 1 : 0.1) : 1
    this.beamPivot.rotation.y = t * (0.55 + boost * 0.9)
    ;(this.beamMat.uniforms.uCol.value as THREE.Color).set(this.psycho > 0.4 ? '#ff2212' : '#ffe7a0')
    this.beamMat.uniforms.uI.value = (this.mode === 'night' || this.psycho > 0.4 ? 0.58 : 0.3 + boost * 0.25) * flicker
    this.lampMat.color.setScalar(flicker > 0.5 ? 1 : 0.2)

    this.trainT = (this.trainT + dt * (0.035 + this.chaos * 0.08 + boost * 0.07)) % 1
    this.trainCars.forEach((car, i) => {
      const u = (this.trainT - i * 0.016 + 1) % 1
      const p = this.rail.getPointAt(u)
      const n = this.rail.getPointAt((u + 0.004) % 1)
      car.position.copy(p)
      car.position.y += 0.02 + (this.chaos > 0.1 ? Math.abs(Math.sin(t * 17 + i)) * 0.2 * this.chaos : 0)
      car.lookAt(n.x, n.y + car.position.y - p.y, n.z)
      car.rotateY(Math.PI / 2)
    })

    for (const d of this.debris) {
      d.a += dt * d.s * (1 + boost * 1.2)
      d.mesh.position.set(Math.cos(d.a) * d.r, d.y + Math.sin(t * 0.8 + d.r) * 0.4, Math.sin(d.a) * d.r)
      d.mesh.rotation.y += dt * 0.2
    }

    if (this.shockT < 1) {
      this.shockT = Math.min(1, this.shockT + dt * 0.8)
      const e = 1 - Math.pow(1 - this.shockT, 3)
      this.shock.scale.setScalar(0.5 + e * 15)
      ;(this.shock.material as THREE.MeshBasicMaterial).opacity = (1 - this.shockT) * 0.95
    }

    for (const m of this.riverMats) {
      m.uniforms.uTime.value = t * (1 + boost * 0.7)
      m.uniforms.uChaos.value = Math.max(this.chaos, this.psycho * 0.45)
    }
    this.emberMat.uniforms.uTime.value = t * (1 + boost * 0.8)
    this.emberMat.uniforms.uChaos.value = Math.max(this.chaos, boost * 0.75)
    this.skyMat.uniforms.uTime.value = t
    this.skyMat.uniforms.uChaos.value = this.chaos
    this.skyMat.uniforms.uOverdrive.value = this.overdrive
    this.skyMat.uniforms.uPsycho.value = this.psycho
    this.postMat.uniforms.uTime.value = t
    this.postMat.uniforms.uChaos.value = this.chaos
    this.postMat.uniforms.uKick.value = this.kick
    this.postMat.uniforms.uImpact.value = this.impact
    this.postMat.uniforms.uOverdrive.value = this.overdrive
    this.postMat.uniforms.uPsycho.value = this.psycho

    // render: scene → RT → ink/screentone composite
    this.renderer.setRenderTarget(this.rt)
    this.renderer.render(this.scene, this.camera)
    this.renderer.setRenderTarget(null)
    this.renderer.render(this.postScene, this.postCam)

    this.onFrame?.(this)
  }

  private applyPalette() {
    const p = this.pal
    const u = this.skyMat.uniforms
    ;(u.uTop.value as THREE.Color).copy(p.skyTop)
    ;(u.uMid.value as THREE.Color).copy(p.skyMid)
    ;(u.uHor.value as THREE.Color).copy(p.skyHor)
    ;(u.uSun.value as THREE.Color).copy(p.sun)
    ;(u.uCloud.value as THREE.Color).copy(p.cloud)
    ;(u.uCloudHi.value as THREE.Color).copy(p.cloudHi)
    ;(u.uCloudLo.value as THREE.Color).copy(p.cloudLo)
    ;(this.scene.fog as THREE.Fog).color.copy(p.fog)
    this.keyLight.color.copy(p.key)
    this.keyLight.intensity = p.keyI
    this.rimLight.color.copy(p.rim)
    this.rimLight.intensity = p.rimI
    this.hemi.color.copy(p.hemiSky)
    this.hemi.groundColor.copy(p.hemiGround)
    this.hemi.intensity = p.hemiI
    for (const m of this.windowMats) m.emissiveIntensity = p.windows
    for (const m of this.riverMats) (m.uniforms.uCol.value as THREE.Color).copy(p.river)
    ;(this.postMat.uniforms.uInkCol.value as THREE.Color).copy(p.ink)
    ;(this.emberMat.uniforms.uCol.value as THREE.Color).set(this.mode === 'night' ? '#46f3ff' : '#ff8a2a')
  }
}

// ─── helpers ────────────────────────────────────────────────────────────────
function smooth(x: number) {
  return x * x * (3 - 2 * x)
}

function orbitLerpInto(out: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, f: number) {
  const ta = Math.atan2(a.z, a.x)
  let tb = Math.atan2(b.z, b.x)
  let d = tb - ta
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  tb = ta + d * f
  const ra = Math.hypot(a.x, a.z), rb = Math.hypot(b.x, b.z)
  // lift slightly mid-flight so the camera arcs over the city
  const r = ra + (rb - ra) * f + Math.sin(f * Math.PI) * 3
  const y = a.y + (b.y - a.y) * f + Math.sin(f * Math.PI) * 3.5
  return out.set(Math.cos(tb) * r, y, Math.sin(tb) * r)
}

function clonePalette(p: Palette): Palette {
  const out = {} as Record<string, unknown>
  for (const [k, v] of Object.entries(p)) out[k] = v instanceof THREE.Color ? v.clone() : v
  return out as unknown as Palette
}

function lerpPaletteInto(out: Palette, a: Palette, b: Palette, f: number): Palette {
  const o = out as unknown as Record<string, unknown>
  for (const key of Object.keys(a) as (keyof Palette)[]) {
    const va = a[key], vb = b[key]
    if (va instanceof THREE.Color) (o[key] as THREE.Color).copy(va).lerp(vb as THREE.Color, f)
    else o[key] = (va as number) + ((vb as number) - (va as number)) * f
  }
  return out
}

function stepPalette(cur: Palette, target: Palette, f: number) {
  const c = cur as unknown as Record<string, unknown>
  for (const key of Object.keys(target) as (keyof Palette)[]) {
    const tv = target[key]
    if (tv instanceof THREE.Color) (c[key] as THREE.Color).lerp(tv, f)
    else c[key] = (c[key] as number) + ((tv as number) - (c[key] as number)) * f
  }
}
