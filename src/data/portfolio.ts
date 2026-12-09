/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PORTFOLIO DATA — Single typed source of truth for Saad Bhalil.
 *  Edit your email, WhatsApp, socials, availability, or pricing right here.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SAAD = {
  name: 'Saad Bhalil',
  firstName: 'Saad',
  monogram: 'SB',
  title: 'Principal Systems Architect & Revenue Engineer',
  location: 'Casablanca, Morocco',
  countryCode: 'MA',
  timezone: 'Africa/Casablanca',
  /** EDIT ME — primary inbox for commission memos */
  email: 'hello@saadbhalil.com',
  /** EDIT ME — optional international digits only (e.g. '2126XXXXXXXX') */
  whatsapp: '',
  availability: '2 Q1 slots open',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Saad-dev-44' },
    { label: 'LinkedIn', href: '' },
    { label: 'X', href: '' },
  ],
} as const

export interface HeroPillar {
  id: 0 | 1 | 2
  index: string
  title: string
  subtitle: string
  detail: string
  metric: string
  sculptureForm: string
}

export const HERO_PILLARS: HeroPillar[] = [
  {
    id: 0,
    index: '01',
    title: 'Distributed Systems & Streaming Data',
    subtitle: 'Calm when Hacker News hugs you',
    detail:
      'Partitioned event pipelines, multi-tier caching, and high-throughput backends engineered for sub-40ms p99 tail latency and predictable cloud bills.',
    metric: 'Kafka · Go / Node · ClickHouse · Postgres',
    sculptureForm: '01 · Horological Tourbillon',
  },
  {
    id: 1,
    index: '02',
    title: 'Tactile 3D & Bespoke Product Craft',
    subtitle: 'Interfaces that feel expensive',
    detail:
      'Zero-template TypeScript, React 19, and raw GPU shaders built with Swiss-watch tolerances. Instant perceived speed that commands immediate category authority.',
    metric: 'TypeScript · React 19 · WebGL2 · 60fps',
    sculptureForm: '02 · Faceted Helical Rotor',
  },
  {
    id: 2,
    index: '03',
    title: 'Conversion & Revenue Architecture',
    subtitle: 'Code that pays its own invoice',
    detail:
      'Offer positioning, price anchoring, Bayesian A/B engines, and behavioral intent scoring wired directly into the product — turning passive traffic into pipeline.',
    metric: 'Bayesian CRO · Copy Surgery · Attribution',
    sculptureForm: '03 · Parabolic Gravity Array',
  },
]

export const HERO_REALITY_COMPARISON = {
  unified: {
    badge: 'Unified Principal Execution',
    headline: '1 brain. 0 translation loss. Shipped in days.',
    metrics: [
      { label: 'Tail Latency (p99)', value: '28 ms', tone: 'good' as const },
      { label: 'Blame-Shifting Meetings', value: '0 / week', tone: 'good' as const },
      { label: 'Qualified Funnel CVR', value: '4.18%', tone: 'good' as const },
    ],
    pins: [
      { code: 'GIMBAL-01', label: 'STREAM CORE', value: '0.4ms lag · locked' },
      { code: 'ROTOR-02', label: 'ML INTENT', value: '98.4% precision' },
      { code: 'OPTIC-03', label: 'FUNNEL LIFT', value: '+38% net ARR' },
    ],
  },
  chaos: {
    badge: 'Typical "3 Freelancers & A Prayer" Stack',
    headline: '4 Slack channels blaming each other while buyers bounce.',
    metrics: [
      { label: 'Tail Latency (p99)', value: '1,420 ms', tone: 'bad' as const },
      { label: 'Alignment Zoom Calls', value: '11 / week', tone: 'bad' as const },
      { label: 'Qualified Funnel CVR', value: '1.14%', tone: 'bad' as const },
    ],
    pins: [
      { code: 'ERR-502', label: 'BACKEND DEV', value: '"Works on my Docker"' },
      { code: 'BLOAT-JS', label: 'UI AGENCY', value: '6.4MB bundle · 0 events' },
      { code: 'GTM-404', label: 'GROWTH GURU', value: '"Need 6 more weeks"' },
    ],
  },
} as const

export interface SalesXrayNote {
  id: string
  number: string
  mechanic: string
  headline: string
  explanation: string
}

export const SALES_XRAY: Record<string, SalesXrayNote> = {
  hero: {
    id: 'hero',
    number: 'SALES MECHANIC #01',
    mechanic: 'Visceral Enemy Framing',
    headline: 'Why the "3 Freelancers & A Prayer" toggle is right in the Hero',
    explanation:
      'Founders rarely wake up wanting "React + Kafka". They wake up exhausted by coordination hell between devs who ignore revenue and marketers who cannot ship code. Letting you physically toggle that chaos in 3D makes the status-quo pain unforgettable in 4 seconds.',
  },
  simulator: {
    id: 'simulator',
    number: 'SALES MECHANIC #02',
    mechanic: 'Self-Persuading Loss Aversion',
    headline: 'Never quote a fee before quantifying the leak',
    explanation:
      'When a buyer drags their own traffic and LTV sliders and watches $40k+/mo drip into "Leaked to Competitors" from a 380ms latency bottleneck, a $3,900 engineering commission stops looking like an expense and starts looking like plugging a hole in the hull.',
  },
  suites: {
    id: 'suites',
    number: 'SALES MECHANIC #03',
    mechanic: 'Costly Signaling (Executable Proof > Adjectives)',
    headline: 'Anyone can write "Senior Architect" in a bio. Few can run it live at 60fps.',
    explanation:
      'Resumes and static case-study screenshots are low-trust because anyone can exaggerate them. Putting a real Adam-trained neural network, a 1KB HyperLogLog sketch, and a chaos mesh right under your cursor destroys technical skepticism without a single brag.',
  },
  architecture: {
    id: 'architecture',
    number: 'SALES MECHANIC #04',
    mechanic: 'Full-Stack Authority Compression',
    headline: 'Showing how database decisions move top-of-funnel CAC',
    explanation:
      'Each 3D slab explicitly links a low-level systems choice (ADRs, backpressure, sub-second LCP) to a boardroom metric (protected ad spend, higher checkout completion). That bridges the CTO and CEO buying criteria in one visual artifact.',
  },
  commissions: {
    id: 'commissions',
    number: 'SALES MECHANIC #05',
    mechanic: 'Pre-Emptive Objection Kill + Asymmetric Price Anchoring',
    headline: 'Kill the unspoken doubts before revealing the numbers',
    explanation:
      'The Objection Guillotine voices the exact skepticism in the buyer’s head ("Why not an agency?") with disarming honesty. Then the $490 Diagnostic (100% credited forward + zero-risk guarantee) creates a frictionless, high-trust entry ramp into the $3,900 flagship build.',
  },
  concierge: {
    id: 'concierge',
    number: 'SALES MECHANIC #06',
    mechanic: 'Micro-Commitment Ownership Effect',
    headline: 'Replace dead contact forms with a live Architecture Dossier',
    explanation:
      'Nobody enjoys filling out a blank "Message" box into the void. Clicking three scope pills instantly authors a personalized Week-1 Sprint Memo with a reference code — triggering psychological ownership before they even hit Dispatch.',
  },
}

export interface StackLayer {
  id: string
  layer: string
  slabCode: string
  elevationLabel: string
  name: string
  role: string
  latencyOrKpi: string
  adrTitle: string
  adrDecision: string
  failureShield: string
  summary: string
  capabilities: string[]
  synergy: string
}

export const STACK_LAYERS: StackLayer[] = [
  {
    id: 'demand',
    layer: 'SLAB 04 · TOP DECK',
    slabCode: 'L4 // REVENUE & DEMAND',
    elevationLabel: '+28–65% CVR',
    name: 'Demand, Offer & Persuasion Architecture',
    role: 'Turns cold attention into qualified, high-intent pipeline',
    latencyOrKpi: '+28–65% CVR lift target',
    adrTitle: 'ADR-04 · First-Party Behavioral Scoring over Cookie Bloat',
    adrDecision: 'Compute buyer readiness from deterministic product & scroll signals instead of 14 third-party ad pixels that tank LCP by 900ms.',
    failureShield: 'Zero ad-blocker blindness; 100% GDPR-clean first-party event contract.',
    summary:
      'Before writing a single line of application code, I engineer the commercial mechanics: offer framing, price anchoring, objection surgery, and high-contrast copy.',
    capabilities: ['Offer & Pricing Architecture', 'High-Status Copywriting', 'Funnel Unit Economics', 'Bayesian A/B Engine', 'Intent Telemetry'],
    synergy: 'Streams typed, high-signal buyer intent events directly into the UI and data layers with zero third-party script lag.',
  },
  {
    id: 'interface',
    layer: 'SLAB 03 · EXPERIENCE',
    slabCode: 'L3 // TACTILE INTERFACE & GPU',
    elevationLabel: '< 35ms INP · 60fps',
    name: 'Tactile Product & WebGL2 Interface Layer',
    role: 'Establishes instant category authority in the first 400ms',
    latencyOrKpi: '< 0.9s LCP · 60–120 fps',
    adrTitle: 'ADR-03 · Zero-Bloat Primitives & Viewport-Gated Shaders',
    adrDecision: 'Hand-craft critical interactive surfaces in strict TypeScript, Vanilla CSS tokens, and auto-pausing WebGL2 instead of shipping 1.8MB of UI kit wrappers.',
    failureShield: 'Graceful Canvas2D & reduced-motion fallbacks on low-power devices.',
    summary:
      'Hardware-grade interfaces, 3D product stages, and executive dashboards where every spring curve, keyboard shortcut, and micro-state feels inevitable.',
    capabilities: ['Strict TypeScript', 'React 19 Concurrency', 'Raw WebGL2 / GLSL 3.00', '3D CSS Perspective', 'Core Web Vitals Surgery'],
    synergy: 'Every 100ms shaved off perceived load time measurably compounds paid-acquisition ROAS and trial activation.',
  },
  {
    id: 'services',
    layer: 'SLAB 02 · RELIABILITY',
    slabCode: 'L2 // DISTRIBUTED SERVICES',
    elevationLabel: 'p99 < 42ms · 99.98%',
    name: 'Distributed Services & Chaos-Proof APIs',
    role: 'Stays ice-cold when traffic spikes 10× overnight',
    latencyOrKpi: 'p99 < 42ms · 99.98% uptime',
    adrTitle: 'ADR-02 · Idempotent Writes + Stale-While-Revalidate Edge Shield',
    adrDecision: 'Absorb read storms at the edge/Redis L1 with stampede locking while isolating checkout mutations behind idempotent queues.',
    failureShield: 'Automatic circuit-breakers degrade non-critical widgets so checkout never 502s.',
    summary:
      'Contract-first services, multi-tier caching, rate limiters, and transactional schemas designed around explicit failure modes — never wishful thinking.',
    capabilities: ['Go / Node.js / Edge APIs', 'PostgreSQL Tuning & Locks', 'Redis Stampede Shield', 'Circuit Breakers', 'OpenTelemetry Traces'],
    synergy: 'Ensures viral launch days turn into record Stripe payouts instead of an apology tweet from the CEO.',
  },
  {
    id: 'data',
    layer: 'SLAB 01 · FOUNDATION',
    slabCode: 'L1 // STREAMING DATA & ML',
    elevationLabel: 'Sub-sec lag · 1KB Sketches',
    name: 'Streaming Data Backbone & Applied ML Core',
    role: 'Real-time operational truth across millions of events',
    latencyOrKpi: 'Exactly-once · sub-second lag',
    adrTitle: 'ADR-01 · Partitioned Append Log + Probabilistic Sketching',
    adrDecision: 'Pair Kafka + ClickHouse columnar rollups with HyperLogLog / Count-Min sketches for sub-millisecond cardinality at 1/1000th the RAM.',
    failureShield: 'Replayable immutable offsets recover consumer crashes with zero double-billing.',
    summary:
      'Partitioned event streams, CDC pipelines, analytical warehouses, and low-latency ML propensity models that close the feedback loop right back into sales.',
    capabilities: ['Kafka & Partition Topology', 'ClickHouse / Lakehouse', 'Probabilistic Sketches', 'Real-Time ML Scoring', 'Automated Cohort P&L'],
    synergy: 'Feeds live LTV and churn-risk scores back up to Slab 04 so sales reps call the 8% of leads ready to wire money today.',
  },
]

export const CADENCE = [
  {
    phase: '01',
    window: 'Hours 0 – 48',
    title: 'Forensic Teardown',
    body: 'I audit your codebase, p99 flamegraphs, and funnel unit economics simultaneously — ranking every revenue leak by dollar impact per engineering day.',
    artifact: 'Output: Ranked ROI & Latency Ledger',
  },
  {
    phase: '02',
    window: 'Days 3 – 6',
    title: 'Architecture & Offer Spec',
    body: 'Concrete written ADRs, schema contracts, conversion copy hierarchy, and a live interactive shell on a preview URL. Zero 60-slide fluff decks.',
    artifact: 'Output: ADRs + Clickable Staging URL',
  },
  {
    phase: '03',
    window: 'Weeks 2 – 4',
    title: 'Weekly Production Cuts',
    body: 'Shipped, strictly typed production increments every Friday. Instrumented with first-party attribution and performance budgets from commit #1.',
    artifact: 'Output: Production Releases',
  },
  {
    phase: '04',
    window: 'Post-Launch',
    title: 'Bayesian Compounding',
    body: 'Inspect live behavioral cohorts, run statistical copy & flow experiments, and tune latency and messaging until the revenue curve visibly bends.',
    artifact: 'Output: Verified ARR Lift + Handover',
  },
] as const

export interface ObjectionItem {
  id: string
  question: string
  shortTag: string
  punchline: string
  answer: string
  proofMetric: string
}

export const OBJECTIONS: ObjectionItem[] = [
  {
    id: 'agency',
    shortTag: 'vs. Dev Agency',
    question: '“Why not just hire a 12-person agency?”',
    punchline: 'Because agencies pitch you their gray-haired partner on Tuesday and staff two juniors learning TypeScript on your dime by Thursday.',
    answer:
      'In a traditional agency, 60% of your budget pays for account managers playing telephone between a designer who doesn’t code and a developer who has never closed a sale. With me, the principal who designs your distributed architecture and conversion angle is the exact person pushing the commits.',
    proofMetric: '0 account managers · Direct principal commits on Day 3',
  },
  {
    id: 'unicorn',
    shortTag: 'One Brain?',
    question: '“Can one person really do systems architecture, 3D UI, AND sales psychology?”',
    punchline: 'Exhibit A is currently running at 60fps inside your browser tab.',
    answer:
      'Look around this page: a raw WebGL2 GLSL 3.00 raymarcher, a pure-TypeScript neural network with Adam backprop, a 1KB HyperLogLog stream engine, and a self-aware conversion teardown — all shipped in a ~99 KB gzipped static bundle. When one brain holds the whole stack, nothing gets lost in handoffs.',
    proofMetric: '~99 KB gzipped · 0 UI templates · 4 live engines',
  },
  {
    id: 'legacy',
    shortTag: 'Messy Stack',
    question: '“What if our current codebase is a fragile legacy monolith?”',
    punchline: 'Even better — clean greenfield code is rare; profitable rescues are where the real leverage hides.',
    answer:
      'I don’t demand a 6-month "rewrite from scratch" freeze that kills your roadmap. I use surgical strangler-fig isolation: wrap the hot revenue path (onboarding, pricing, checkout, or slow pipeline), drop p99 latency by 70%+, lift conversion, and let that new cash fund the rest.',
    proofMetric: 'Zero roadmap freeze · Strangler-fig isolation',
  },
  {
    id: 'roi',
    shortTag: 'ROI Speed',
    question: '“How fast until this pays for itself?”',
    punchline: 'If a feature won’t move conversion, retention, or infra margin, I’ll tell you to cut it myself.',
    answer:
      'Start with the $490 Forensic Teardown. Within 5 business days you get a recorded walkthrough and ranked fix ledger. If a team doing $50k/mo MRR lifts funnel conversion from 2.0% to just 2.4%, that is +$10,000/mo in recurring revenue — paying back a flagship build in under two weeks.',
    proofMetric: '100% of Teardown fee credited toward Full Build',
  },
]

export const COMPARISON_ROWS = [
  { criterion: 'Who writes your production code', agency: 'Junior rotating bench', threeHires: '3 strangers on Upwork', saad: 'Saad Bhalil (Principal, 100%)' },
  { criterion: 'Time to first live staging URL', agency: '4 – 7 weeks ("Discovery")', threeHires: '3 weeks of finger-pointing', saad: '72 – 96 hours' },
  { criterion: 'Conversion copy & pricing psychology', agency: 'Lorem ipsum ("Client provides")', threeHires: 'Extra $4k copywriter needed', saad: 'Engineered into the build' },
  { criterion: 'p99 latency & data reliability', agency: 'Ignored until launch crashes', threeHires: 'Frontend blames Backend', saad: 'Budgeted & load-tested Day 1' },
] as const

export interface CopySurgeryCase {
  id: string
  sector: string
  weakHeadline: string
  weakSub: string
  weakCvr: string
  weakFlaw: string
  strongHeadline: string
  strongSub: string
  strongCvr: string
  strongWhy: string
}

export const COPY_SURGERY_CASES: CopySurgeryCase[] = [
  {
    id: 'infra',
    sector: 'B2B Cloud / DevTools',
    weakHeadline: 'Next-generation AI-powered observability solutions for modern teams.',
    weakSub: 'Empowering seamless synergy across your enterprise cloud journey.',
    weakCvr: '1.1% Demo CVR',
    weakFlaw: '4 buzzwords, zero concrete nouns, zero cost of inaction. Sounds like 900 other Y Combinator rejects.',
    strongHeadline: 'Cut Datadog bills by 62% and catch p99 spikes 4 minutes before PagerDuty screams.',
    strongSub: 'Drop-in OpenTelemetry collector on ClickHouse. 5-minute Helm install, zero agent lock-in.',
    strongCvr: '4.4% Demo CVR (+300%)',
    strongWhy: 'Names the incumbent bill pain (62%), quantifies speed (4 min), and kills migration fear (5-min Helm install).',
  },
  {
    id: 'fintech',
    sector: 'Fintech / Checkout',
    weakHeadline: 'A smarter, simpler payment platform built for global scale.',
    weakSub: 'We help businesses accept payments anywhere in the world seamlessly.',
    weakCvr: '1.6% Signup CVR',
    weakFlaw: 'Vague adjectives ("smarter, simpler"). Every payment gateway on earth makes this exact claim.',
    strongHeadline: 'Recover 31% of false-declined international cards in 14 lines of TypeScript.',
    strongSub: 'Automatic multi-PSP failover across 42 countries — average +$18k recovered per $1M processed.',
    strongCvr: '4.9% Signup CVR (+206%)',
    strongWhy: 'Turns an abstract API into pure found money (+$18k per $1M) with trivial developer effort (14 lines).',
  },
  {
    id: 'ai',
    sector: 'Applied AI SaaS',
    weakHeadline: 'Revolutionize your customer support workflow with autonomous AI agents.',
    weakSub: 'Leverage cutting-edge LLMs to delight customers 24/7.',
    weakCvr: '1.4% Trial CVR',
    weakFlaw: 'Triggers buyer skepticism ("hallucination risk") and uses exhausted word "Revolutionize".',
    strongHeadline: 'Resolve 68% of Tier-1 refund & billing tickets in 9 seconds — with zero hallucinated policies.',
    strongSub: 'Deterministic guardrails citations-locked to your Stripe & HelpScout docs. Pay only per resolved ticket.',
    strongCvr: '4.6% Trial CVR (+228%)',
    strongWhy: 'Quantifies deflection (68% in 9s), directly neutralizes the #1 CTO fear (hallucinations), and aligns pricing to outcomes.',
  },
]

export type CurrencyCode = 'USD' | 'EUR' | 'MAD'

export const CURRENCIES: Record<CurrencyCode, { symbol: string; suffix?: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  MAD: { symbol: '', suffix: ' MAD', rate: 10, label: 'MAD (DH)' },
}

export interface Commission {
  id: 'teardown' | 'build' | 'partner'
  tier: string
  name: string
  usdPrice: number
  cadence: string
  paybackNote: string
  featured?: boolean
  badge?: string
  summary: string
  deliverables: string[]
  cta: string
}

export const COMMISSIONS: Commission[] = [
  {
    id: 'teardown',
    tier: '01 · FORENSIC DIAGNOSTIC',
    name: 'Revenue & Stack Teardown',
    usdPrice: 490,
    cadence: 'fixed · 5 business days',
    paybackNote: '100% credited if we build · Zero-risk guarantee',
    summary: 'Stop guessing why traffic bounces or why deploys lag. Get a brutal, ranked engineering + conversion blueprint in 5 days.',
    deliverables: [
      'Full funnel conversion teardown + codebase & p99 latency audit',
      'Private 25-min Loom walkthrough + written executive ADR memo',
      'Top 10 fixes ranked by dollar ROI per engineering day',
      '100% of your $490 credited toward a Full-Stack Build within 60 days',
    ],
    cta: 'Book Forensic Teardown',
  },
  {
    id: 'build',
    tier: '02 · FLAGSHIP PRODUCTION',
    name: 'Full-Stack Build & Launch',
    usdPrice: 3900,
    cadence: 'from · fixed-scope sprint',
    paybackNote: 'Typical payback: < 21 days post-launch',
    featured: true,
    badge: 'Most Commissioned',
    summary: 'Your product, data pipeline, or flagship revenue site — architected, written, engineered, and shipped end-to-end by one principal.',
    deliverables: [
      'System architecture blueprint, schemas & explicit ADRs',
      'Bespoke production build (SaaS app, 3D flagship site, or data engine)',
      'High-converting positioning copy + first-party intent telemetry',
      'Production deployment + 30 days of Bayesian post-launch tuning',
    ],
    cta: 'Scope Flagship Build',
  },
  {
    id: 'partner',
    tier: '03 · EMBEDDED PRINCIPAL',
    name: 'Fractional Architect & Closer',
    usdPrice: 4800,
    cadence: 'per month · max 2 companies',
    paybackNote: ' cheaper than 1/3 of a SF senior hire, 3× the surface area',
    summary: 'An unfair weapon inside your Slack: principal architecture ownership, critical PRs, and continuous revenue experimentation.',
    deliverables: [
      'System architecture ownership, critical-path code & PR reviews',
      'Bi-weekly Bayesian CRO, pricing & onboarding experiments',
      'Streaming analytics, reliability hardening & cloud cost surgery',
      'Direct private Slack/WhatsApp channel with same-day SLA',
    ],
    cta: 'Claim Retainer Slot',
  },
]

export const GUARANTEE =
  'The Asymmetric Guarantee: Start with the $490 Teardown. If it fails to uncover at least 3 concrete fixes worth 10× the fee in saved infra or recovered revenue, I refund 100% on the spot — and you keep the memo.'

export const CONCIERGE_OPTIONS = {
  objectives: [
    {
      id: 'product',
      label: 'New SaaS / AI Product',
      recommendedTier: 'Full-Stack Build ($3,900+)',
      payback: '3 – 5 weeks post-launch',
      plan: 'Week 1: Domain schema + live staging architecture shell + core activation flow instrumented end-to-end.',
    },
    {
      id: 'funnel',
      label: 'Flagship Site / Revenue Funnel',
      recommendedTier: 'Full-Stack Build ($3,900)',
      payback: '10 – 21 days at current traffic',
      plan: 'Week 1: Positioning & objection teardown + bespoke 3D/interactive hero on live URL + first-party attribution events.',
    },
    {
      id: 'data',
      label: 'Streaming Data / ML Pipeline',
      recommendedTier: 'Full-Stack Build or Retainer',
      payback: 'Immediate cloud & latency savings',
      plan: 'Week 1: Event contract spec + Kafka/ClickHouse partition topology + baseline p99 & infra cost benchmark.',
    },
    {
      id: 'scale',
      label: 'Legacy Rescue & Latency Surgery',
      recommendedTier: 'Start w/ $490 Forensic Teardown',
      payback: '< 7 days (100% credited forward)',
      plan: 'Week 1: Production flamegraph & slow-query forensics + Redis/backpressure patch plan ranked by p99 & checkout lift.',
    },
  ],
  budgets: ['Start w/ $490 Teardown', '$3.9k – $6k', '$6k – $15k', '$15k+ / Retainer'],
  timelines: ['Yesterday (Urgent)', 'Within 14 days', 'This quarter', 'Just exploring'],
  quickChips: [
    'Traffic isn’t converting',
    'p99 latency is embarrassing',
    'Replacing a slow agency',
    'Launching on HN / ProductHunt soon',
  ],
} as const
