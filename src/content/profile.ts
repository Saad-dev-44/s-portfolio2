/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONTENT — the only file you need to touch to make this portfolio yours.
 *  Every word on the site that isn't a live system lives here.
 *  Search for "EDIT ME" to find the values you must set before deploying.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const profile = {
  name: 'Saad Bhalil',
  first: 'Saad',
  initials: 'S.B.',
  codename: 'NEON CARBON // MK.IV',
  role: 'Systems Architect × Growth Operator',
  location: 'Morocco',
  locationCode: 'MA',
  timezone: 'Africa/Casablanca',
  /** EDIT ME — the address the contact form sends briefs to. */
  email: 'hello@saadbhalil.com',
  /** EDIT ME — optional. International format, digits only (e.g. 2126XXXXXXXX). Empty = hidden. */
  whatsapp: '',
  availability: 'Taking 2 new builds for Q1',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Saad-dev-44' },
    /** EDIT ME — add LinkedIn / X / Malt etc. Empty hrefs are not rendered. */
    { label: 'LinkedIn', href: '' },
    { label: 'X / Twitter', href: '' },
  ],
}

export const hero = {
  lines: ['Systems that', 'scale. Software'],
  punch: 'that sells.',
  stats: [
    { value: '09', label: 'Live systems running in-tab' },
    { value: '3-IN-1', label: 'Architect · engineer · closer' },
    { value: '60 FPS', label: 'Raw WebGL2 SDF + Canvas' },
    { value: '0 KB', label: 'UI kits or templates used' },
  ],
}

/**
 * The page re-composes itself for whoever is reading. Same proof — ordered by
 * what this reader values. `**bold**` is supported in `sub`.
 */
export const personas = [
  {
    id: 'any',
    label: 'Everyone',
    short: 'everyone',
    sub: 'I architect the products, streaming data platforms, ML engines and growth systems that bring revenue in — engineered with raw precision, sold with conviction. **The architect, the engineer and the closer,** in one person.',
    cta: 'Enter Command Deck',
    order: ['signalnet', 'datariver', 'loadlab', 'zellige', 'funnel', 'splitmind', 'copyforge', 'leadradar', 'thissite'],
    featured: 'build',
  },
  {
    id: 'founder',
    label: 'Founder',
    short: 'founders',
    sub: 'You need software that **pays for itself,** not a codebase to babysit. I design it, build it and engineer the demand behind it — then stay until the revenue numbers move.',
    cta: 'Inspect revenue systems',
    order: ['funnel', 'splitmind', 'leadradar', 'copyforge', 'signalnet', 'datariver', 'loadlab', 'zellige', 'thissite'],
    featured: 'build',
  },
  {
    id: 'growth',
    label: 'Growth lead',
    short: 'growth leads',
    sub: 'Your funnel leaks somewhere between the ad click and the close. I rebuild that path as **one closed-loop machine** — pages, tracking, Bayesian tests, predictive scoring — and prove every lift with math.',
    cta: 'Inspect growth engines',
    order: ['splitmind', 'copyforge', 'funnel', 'leadradar', 'signalnet', 'datariver', 'zellige', 'loadlab', 'thissite'],
    featured: 'teardown',
  },
  {
    id: 'cto',
    label: 'CTO',
    short: 'technical leaders',
    sub: 'Architecture first, then distributed services, real-time streams and ML pipelines that stay **ice-cold under load** — typed, measured, documented — with unit economics wired in.',
    cta: 'Inspect architecture bay',
    order: ['datariver', 'loadlab', 'signalnet', 'zellige', 'thissite', 'splitmind', 'funnel', 'leadradar', 'copyforge'],
    featured: 'fractional',
  },
  {
    id: 'hiring',
    label: 'Hiring',
    short: 'hiring teams',
    sub: 'Nine live systems spanning GPU shaders, distributed chaos, real-time Kafka streams, neural networks and conversion economics — the leverage of **three senior hires** running right inside this tab.',
    cta: 'Test all 9 systems',
    order: ['signalnet', 'datariver', 'loadlab', 'zellige', 'funnel', 'splitmind', 'thissite', 'copyforge', 'leadradar'],
    featured: 'fractional',
  },
] as const

export const thesis = {
  statement:
    'Most engineers build masterpieces nobody buys. Most marketers push hype backed by fragile code. A *maâlem* never splits the craft — one *rule,* machined to the *millimeter,* engineered under *pressure.* I build systems to survive failure. Then I wire them to *sell.*',
  pillars: [
    {
      id: '01',
      title: 'Architecture',
      tag: 'The chassis',
      body: 'Structure dictates ceiling. Data topology, backpressure, failure modes, unit cost — mapped before a single line ships. Get the chassis rigid and scale stops being scary.',
      points: ['Distributed systems & streaming', 'Failure-mode & capacity modeling', 'Written Architecture Decision Records'],
    },
    {
      id: '02',
      title: 'Engineering',
      tag: 'The metal',
      body: 'Zero bloat, zero template glue. Strict TypeScript, raw WebGL2/Canvas when frames matter, resilient APIs and data pipelines that stay calm when traffic spikes 10×.',
      points: ['TypeScript · React · Node · SQL', 'WebGL2 shaders & real-time Canvas', 'Sub-second latency as a feature'],
    },
    {
      id: '03',
      title: 'Demand',
      tag: 'The ignition',
      body: 'One parameter bends the entire trajectory. Offer framing, conversion copy, Bayesian testing, behavioral lead routing — tuned relentlessly until the machine prints cash.',
      points: ['Unit-economic funnel modeling', 'Bayesian CRO & high-contrast copy', 'On-device telemetry & closing'],
    },
  ],
}

/** Verified Dossier — every row links directly to live proof inside the Command Deck. */
export const mastery = {
  title: 'Verified Engineering Dossier',
  holder: 'Saad Bhalil',
  rank: 'Maâlem — Systems × Growth',
  issuer: 'Verified live in-browser',
  standard: 'Zero screenshots · 100% executable proof',
  serial: 'SB-NC-04-MA',
  disciplines: [
    { code: 'MLF', name: 'Neural networks & ML decision systems', proof: 'SYS-08 · Signal Net', href: '#sys-signalnet' },
    { code: 'DAT', name: 'Data engineering & stream processing', proof: 'SYS-07 · Data River', href: '#sys-datariver' },
    { code: 'ARC', name: 'Distributed architecture & chaos', proof: 'SYS-02 · Load Lab', href: '#sys-loadlab' },
    { code: 'GEO', name: 'Computational geometry & WebGL2 shaders', proof: 'SYS-00 · Zellige Engine', href: '#sys-zellige' },
    { code: 'REV', name: 'Revenue & cohort unit economics', proof: 'SYS-01 · Funnel Engine', href: '#sys-funnel' },
    { code: 'EXP', name: 'Bayesian experimentation & statistics', proof: 'SYS-03 · Split Mind', href: '#sys-splitmind' },
    { code: 'CPY', name: 'Conversion copywriting & NLP scoring', proof: 'SYS-04 · Copy Forge', href: '#sys-copyforge' },
    { code: 'INT', name: 'Behavioral sales intelligence', proof: 'SYS-05 · Lead Radar', href: '#sys-leadradar' },
    { code: 'PRF', name: 'Performance telemetry & ADRs', proof: 'SYS-06 · This Site', href: '#sys-thissite' },
    { code: 'CLS', name: 'Discovery & closing protocol', proof: 'The brief, below', href: '#contact' },
  ],
}

export const process = [
  {
    n: '01',
    title: 'Diagnose',
    time: 'Days 1–3',
    body: 'I tear down the funnel and the stack in one pass — where cash bleeds, where latency cracks under load. You get a ranked surgical plan, not generic slides.',
  },
  {
    n: '02',
    title: 'Blueprint',
    time: 'Days 3–7',
    body: 'Written engineering spec: data model, stream topology, UI architecture, analytics schema, offer angle. Every trade-off locked before build starts.',
  },
  {
    n: '03',
    title: 'Forge & Ship',
    time: 'Weeks 2–5',
    body: 'Weekly live deployments of production code. Strict types, measured performance, zero fluff — with conversion telemetry wired from commit one.',
  },
  {
    n: '04',
    title: 'Overclock',
    time: 'Ongoing',
    body: 'Launch into real traffic, read the telemetry, run Bayesian iterations on copy and code. I stay until the revenue curve bends.',
  },
]

/** EDIT ME — your real offers and prices. These are sensible starting points. */
export const offers = [
  {
    id: 'teardown',
    name: 'Revenue Teardown',
    price: '$490',
    cadence: 'one-time',
    pitch: 'Find every leak before you burn another dirham on ads.',
    items: [
      'Full funnel + tech stack architecture audit',
      'Recorded walkthrough + written engineering dossier',
      'Top 10 fixes ranked by revenue & latency impact',
      'Delivered in 5 business days',
    ],
    cta: 'Book a teardown',
    featured: false,
  },
  {
    id: 'build',
    name: 'Build & Launch',
    price: '$3,900',
    cadence: 'from / project',
    pitch: 'The product or funnel — architected, forged in code, and launched to sell.',
    items: [
      'Architecture blueprint + decision records (ADRs)',
      'Production build — web app, data system or funnel',
      'Conversion copy, event tracking & live analytics',
      'Launch execution + 30 days of data-driven tuning',
    ],
    cta: 'Scope my build',
    featured: true,
  },
  {
    id: 'fractional',
    name: 'Fractional Architect',
    price: '$4,800',
    cadence: 'per month',
    pitch: 'A systems architect & growth operator embedded directly in your team.',
    items: [
      'Architecture ownership, code & data reviews',
      'High-velocity growth experiments every sprint',
      'Weekly P&L + telemetry review directly with you',
      'Priority access — same-day turnaround',
    ],
    cta: 'Lock retainer',
    featured: false,
  },
]

/** EDIT ME — risk reversal shown under the offers. Only promise what you'll honour. */
export const offersNote = {
  guarantee: 'Not sure yet? Start with the Teardown. If it doesn’t surface at least 3 fixable revenue leaks, you don’t pay.',
  fine: 'Prices in USD. MAD pricing for Moroccan businesses on request.',
}

export const contact = {
  needs: ['A new product', 'A funnel / landing page', 'Fix my architecture', 'A data / AI system', 'A growth machine'],
  budgets: ['< $1k', '$1k – $5k', '$5k – $15k', '$15k+'],
  timelines: ['ASAP', 'This month', 'This quarter', 'Just exploring'],
}

export const skills = {
  nodes: [
    // architecture
    { id: 'sysdesign', label: 'System design', group: 'arch', note: 'Data flow, boundaries, failure modes — drawn before written.', proof: 'loadlab' },
    { id: 'data', label: 'Data modeling', group: 'arch', note: 'Schemas that answer business questions, not just store rows.', proof: 'datariver' },
    { id: 'scale', label: 'Scalability', group: 'arch', note: 'Caching, queues, horizontal scale — stress-test in SYS-02.', proof: 'loadlab' },
    { id: 'adr', label: 'Decision records', group: 'arch', note: 'Every trade-off written down. Read them live in SYS-06.', proof: 'thissite' },
    { id: 'apis', label: 'API design', group: 'arch', note: 'Contracts first. Predictable, versioned, strictly typed.' },
    // engineering
    { id: 'ts', label: 'TypeScript', group: 'eng', note: 'Daily driver. Types as executable documentation.' },
    { id: 'react', label: 'React', group: 'eng', note: 'This entire portfolio. Zero UI kit dependencies.', proof: 'thissite' },
    { id: 'node', label: 'Node.js', group: 'eng', note: 'High-throughput APIs, workers, event processors.' },
    { id: 'sql', label: 'PostgreSQL', group: 'eng', note: 'Relational by default, tuned for real query plans.' },
    { id: 'perf', label: 'Performance', group: 'eng', note: 'Measured at build & runtime. Lazy bays by default.', proof: 'thissite' },
    { id: 'canvas', label: 'WebGL2 / Canvas', group: 'eng', note: 'Raw GLSL SDF raymarching & hand-written 60fps loops.', proof: 'zellige' },
    // growth
    { id: 'funnels', label: 'Funnels', group: 'growth', note: 'Modeled as deterministic cohort systems — SYS-01.', proof: 'funnel' },
    { id: 'cro', label: 'CRO', group: 'growth', note: 'Small hinges swing massive revenue doors.' },
    { id: 'ab', label: 'Bayesian A/B', group: 'growth', note: 'Beta posteriors & expected loss a CEO understands — SYS-03.', proof: 'splitmind' },
    { id: 'analytics', label: 'Analytics', group: 'growth', note: 'Event streams, intent scoring, attribution — SYS-05.', proof: 'leadradar' },
    { id: 'ads', label: 'Paid acquisition', group: 'growth', note: 'CAC is an engineering optimization problem in disguise.' },
    { id: 'seo', label: 'SEO', group: 'growth', note: 'Fast, structured, semantic — architecture first.' },
    // sales
    { id: 'copy', label: 'Copywriting', group: 'sales', note: 'High-contrast words that move money — SYS-04.', proof: 'copyforge' },
    { id: 'offers', label: 'Offer design', group: 'sales', note: 'Packaging value and risk reversal so “yes” is obvious.' },
    { id: 'crm', label: 'CRM & pipelines', group: 'sales', note: 'Behavioral lead scoring, routing, automation — SYS-05.', proof: 'leadradar' },
    { id: 'closing', label: 'Discovery & closing', group: 'sales', note: 'Diagnose deeply, prescribe precisely, close cleanly.' },
    { id: 'pricing', label: 'Pricing', group: 'sales', note: 'Anchors, decoy structure, value-based tiers.' },
    // data — the layer in the middle that every other discipline reads from
    { id: 'kafka', label: 'Kafka · streaming', group: 'data', note: 'Partitioned logs, consumer groups, exactly-once. Drown one in SYS-07.', proof: 'datariver' },
    { id: 'spark', label: 'Spark', group: 'data', note: 'Distributed batch over billions of rows — partition & shuffle aware.' },
    { id: 'warehouse', label: 'Warehousing', group: 'data', note: 'BigQuery, Snowflake, ClickHouse — columnar & clustered for revenue queries.' },
    { id: 'dbt', label: 'dbt · ELT', group: 'data', note: 'Transformations as code: tested, versioned, documented.' },
    { id: 'airflow', label: 'Orchestration', group: 'data', note: 'Airflow / Dagster DAGs with retries, backfills and SLAs.' },
    { id: 'lake', label: 'Lakehouse', group: 'data', note: 'Parquet + Iceberg on object storage: open, time-travel capable.' },
    { id: 'cdc', label: 'CDC', group: 'data', note: 'Change data capture from Postgres directly into the stream.' },
    { id: 'sketch', label: 'Sketches', group: 'data', note: 'HyperLogLog & Count-Min: billions of events in kilobytes — SYS-07.', proof: 'datariver' },
    { id: 'ml', label: 'ML / Neural Nets', group: 'data', note: 'Feature pipelines & live non-linear classifiers — train one in SYS-08.', proof: 'signalnet' },
  ] as { id: string; label: string; group: string; note: string; proof?: string }[],
  links: [
    ['sysdesign', 'data'], ['sysdesign', 'scale'], ['sysdesign', 'adr'], ['sysdesign', 'apis'],
    ['data', 'sql'], ['data', 'analytics'], ['scale', 'perf'], ['scale', 'node'], ['apis', 'node'],
    ['ts', 'react'], ['ts', 'node'], ['react', 'canvas'], ['react', 'perf'], ['node', 'sql'],
    ['perf', 'seo'], ['perf', 'cro'], ['funnels', 'cro'], ['funnels', 'ads'], ['funnels', 'analytics'],
    ['cro', 'ab'], ['ab', 'analytics'], ['analytics', 'crm'], ['ads', 'copy'], ['seo', 'copy'],
    ['copy', 'offers'], ['copy', 'cro'], ['offers', 'pricing'], ['offers', 'closing'], ['crm', 'closing'],
    ['crm', 'node'], ['pricing', 'funnels'], ['adr', 'ts'], ['canvas', 'funnels'], ['apis', 'crm'],
    ['sql', 'cdc'], ['cdc', 'kafka'], ['kafka', 'sketch'], ['kafka', 'lake'], ['scale', 'kafka'], ['node', 'kafka'],
    ['spark', 'lake'], ['lake', 'warehouse'], ['warehouse', 'dbt'], ['dbt', 'airflow'], ['airflow', 'spark'],
    ['data', 'warehouse'], ['warehouse', 'analytics'], ['sketch', 'analytics'], ['ml', 'crm'], ['ml', 'warehouse'],
    ['ml', 'ab'], ['dbt', 'funnels'], ['ml', 'canvas'],
  ] as [string, string][],
}
