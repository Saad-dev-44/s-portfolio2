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
  title: 'Systems Architect & Growth Engineer',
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
}

export const HERO_PILLARS: HeroPillar[] = [
  {
    id: 0,
    index: '01',
    title: 'Systems & Data Architecture',
    subtitle: 'Resilient under 10× load',
    detail: 'Streaming pipelines, distributed services, and schemas engineered for correctness, sub-50ms tail latency, and predictable cloud spend.',
    metric: 'Kafka · ClickHouse · Postgres · Node',
  },
  {
    id: 1,
    index: '02',
    title: 'Bespoke Product Engineering',
    subtitle: 'Interfaces that feel inevitable',
    detail: 'Zero-bloat TypeScript, React, and custom GPU/Canvas interactions crafted with hardware-grade polish and instant perceived speed.',
    metric: 'TypeScript · React 19 · WebGL2 · 60fps',
  },
  {
    id: 2,
    index: '03',
    title: 'Revenue & Conversion Systems',
    subtitle: 'Engineered to close',
    detail: 'Unit-economic funnel modeling, Bayesian experimentation, behavioral lead scoring, and sharp positioning wired straight into the codebase.',
    metric: 'CRO · Bayesian A/B · Attribution · Copy',
  },
]

export interface StackLayer {
  id: string
  layer: string
  name: string
  role: string
  latencyOrKpi: string
  summary: string
  capabilities: string[]
  synergy: string
}

export const STACK_LAYERS: StackLayer[] = [
  {
    id: 'demand',
    layer: 'LAYER 01',
    name: 'Demand, Offer & Conversion Architecture',
    role: 'Turns attention into qualified pipeline',
    latencyOrKpi: '+28–65% CVR lift target',
    summary:
      'Before writing product code, I structure the commercial engine: offer framing, pricing anchors, high-contrast copy, and friction-free qualification flows.',
    capabilities: ['Offer & Pricing Design', 'Conversion Copywriting', 'Funnel Unit Economics', 'Bayesian A/B Testing', 'Behavioral Lead Scoring'],
    synergy: 'Feeds clean, high-intent behavioral events directly into the interface and streaming layers without third-party tracking bloat.',
  },
  {
    id: 'interface',
    layer: 'LAYER 02',
    name: 'Product & Tactile Interface Layer',
    role: 'Builds immediate authority and trust',
    latencyOrKpi: '< 1.0s LCP · 60–120 fps',
    summary:
      'Luxury-grade web applications and interactive tools built without heavy UI kits. Every state transition, micro-interaction, and responsive breakpoint is deliberate.',
    capabilities: ['Strict TypeScript', 'React 19 Architecture', 'Design Systems & CSS', 'WebGL2 & Canvas Physics', 'Core Web Vitals Tuning'],
    synergy: 'Sub-second interaction speed directly compounds ad conversion rates while streaming typed telemetry downstream.',
  },
  {
    id: 'services',
    layer: 'LAYER 03',
    name: 'Distributed Services & Reliability Layer',
    role: 'Stays calm when launches go viral',
    latencyOrKpi: 'p99 < 45ms · 99.98% uptime',
    summary:
      'Contract-first APIs, multi-tier caching, rate limiting, background workers, and relational storage designed with explicit failure modes and graceful degradation.',
    capabilities: ['Node.js & Edge APIs', 'PostgreSQL & Indexing', 'Redis & Multi-Tier Cache', 'Queueing & Backpressure', 'ADRs & Observability'],
    synergy: 'Protects checkout and onboarding flows during traffic spikes so paid acquisition spend never hits a 502 error.',
  },
  {
    id: 'data',
    layer: 'LAYER 04',
    name: 'Streaming Data & Applied ML Core',
    role: 'Real-time truth across billions of events',
    latencyOrKpi: 'Exactly-once · sub-second lag',
    summary:
      'Partitioned event streams, CDC pipelines, columnar analytical warehouses, probabilistic sketches, and ML scoring models that close the loop back to sales.',
    capabilities: ['Kafka & Event Streams', 'ClickHouse / Snowflake / BigQuery', 'Spark & dbt ELT', 'CDC & Lakehouse (Iceberg)', 'ML Scoring & Sketches'],
    synergy: 'Routes live intent scores and cohort LTV back into Layer 01 so marketing and sales focus exclusively on buyers who convert.',
  },
]

export const CADENCE = [
  {
    phase: '01',
    window: 'Days 1 – 3',
    title: 'Surgical Diagnostic',
    body: 'I audit your funnel economics and technical architecture simultaneously — surfacing exact revenue leaks, latency bottlenecks, and failure risks.',
    artifact: 'Deliverable: Ranked Impact Ledger',
  },
  {
    phase: '02',
    window: 'Days 3 – 7',
    title: 'System & Offer Blueprint',
    body: 'Written specification covering data models, API contracts, UI choreography, event tracking schema, positioning angle, and explicit trade-offs.',
    artifact: 'Deliverable: Architecture Blueprint + ADRs',
  },
  {
    phase: '03',
    window: 'Weeks 2 – 5',
    title: 'Weekly Production Releases',
    body: 'Real, deployed software demonstrated every week. Strictly typed, performance-budgeted, and instrumented with conversion telemetry from commit one.',
    artifact: 'Deliverable: Live Production System',
  },
  {
    phase: '04',
    window: 'Ongoing',
    title: 'Telemetry & Compounding',
    body: 'Launch into live traffic, inspect behavioral cohorts, run Bayesian experiments on copy and flows, and tune until the revenue curve bends.',
    artifact: 'Deliverable: Verified Revenue Lift',
  },
] as const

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
  featured?: boolean
  badge?: string
  summary: string
  deliverables: string[]
  cta: string
}

export const COMMISSIONS: Commission[] = [
  {
    id: 'teardown',
    tier: '01 · DIAGNOSTIC',
    name: 'Revenue & Stack Teardown',
    usdPrice: 490,
    cadence: 'fixed · 5 business days',
    summary: 'Pinpoint every conversion leak and architectural bottleneck before spending another dollar on traffic.',
    deliverables: [
      'End-to-end funnel + codebase & data stack audit',
      'Private recorded video walkthrough + written memo',
      'Top 10 fixes ranked by expected revenue & latency lift',
      '100% credited toward a full build if we continue',
    ],
    cta: 'Commission a Teardown',
  },
  {
    id: 'build',
    tier: '02 · FLAGSHIP PRODUCTION',
    name: 'Full-Stack Build & Launch',
    usdPrice: 3900,
    cadence: 'from · scoped project',
    featured: true,
    badge: 'Most Commissioned',
    summary: 'Your product, data platform, or flagship funnel — architected, engineered, written, and launched to sell.',
    deliverables: [
      'Complete architecture blueprint & decision records',
      'Bespoke production build (web app, platform, or funnel)',
      'Conversion copywriting, telemetry & analytics pipeline',
      'Launch execution + 30 days of post-launch optimization',
    ],
    cta: 'Scope a Production Build',
  },
  {
    id: 'partner',
    tier: '03 · EMBEDDED ADVISORY',
    name: 'Fractional Principal Partner',
    usdPrice: 4800,
    cadence: 'per month · limited to 2 teams',
    summary: 'A senior systems architect and growth operator embedded directly inside your leadership and engineering loop.',
    deliverables: [
      'Architecture ownership, PR reviews & data reliability',
      'Continuous Bayesian growth & CRO experiments every sprint',
      'Weekly executive P&L + telemetry review directly with you',
      'Direct private channel with same-day response SLA',
    ],
    cta: 'Inquire About Retainer',
  },
]

export const GUARANTEE =
  'Zero-risk entry: start with the Diagnostic Teardown. If it fails to uncover at least three concrete, high-ROI revenue or architecture fixes, you pay nothing.'

export const CONCIERGE_OPTIONS = {
  objectives: [
    {
      id: 'product',
      label: 'New SaaS / Web Product',
      plan: 'Week 1: Domain data model + clickable architectural shell + core conversion onboarding flow.',
    },
    {
      id: 'funnel',
      label: 'High-Converting Funnel / Flagship Site',
      plan: 'Week 1: Positioning teardown + bespoke interactive hero prototype + full attribution event schema.',
    },
    {
      id: 'data',
      label: 'Streaming Data / AI Pipeline',
      plan: 'Week 1: Event contract specification + partition/storage topology + baseline latency & cost benchmark.',
    },
    {
      id: 'scale',
      label: 'Architecture Rescue & Latency Fix',
      plan: 'Week 1: Production flamegraph & query audit + caching/backpressure patch plan ranked by p99 impact.',
    },
  ],
  budgets: ['Under $2k', '$2k – $5k', '$5k – $15k', '$15k+'],
  timelines: ['Immediate (this week)', 'Within 30 days', 'This quarter', 'Exploratory'],
} as const
