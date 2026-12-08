# Saad Bhalil — Carbon Atelier

> Engineering depth. Commercial gravity.

A bespoke, zero-template portfolio engineered from first principles for **Saad Bhalil** (*Systems Architect & Growth Engineer*). Built around an editorial luxury hardware aesthetic with three live material finishes, a raw WebGL2 studio-lit 3D kinetic sculpture, and interactive proof suites that execute real distributed systems, neural networks, and unit-economics models directly in the browser.

**Stack:** Vite 8 · React 19 · TypeScript (strict) · Vanilla CSS · Raw WebGL2 GLSL ES 3.00 · Hand-written Canvas2D · Web Audio API  
**Backend:** None — 100% static client bundle, deploys instantly to Vercel or any edge CDN.

---

## Signature Architecture & Interactive Experiences

### 1. Three Material Finishes (`AtelierBar`)
Switch the entire material palette, specular rim lighting, and 3D shader environment live in the top bar (or via `⌘K`):
- **Obsidian Gold** — Deep brushed carbon (`#09090B`) with warm 18k champagne gold (`#D9B372`) specular accents.
- **Neon Carbon** — Forged carbon (`#07080A`) with kinetic acid-volt (`#C9FF3B`) & electric cyan (`#38BDF8`) telemetry.
- **Titanium Day** — Warm architectural alabaster (`#F4F3EF`) with machined graphite ink and bronze detailing.

### 2. Studio-Lit 3D Kinetic Monolith (`src/webgl/LiquidMonolith.tsx`)
- Raw **WebGL2 GLSL ES 3.00 Signed Distance Field (SDF)** raymarched sculpture with anisotropic metallic sheen, Fresnel rim lighting, soft studio AO, and 360° pointer drag inertia.
- Smoothly morphs in real time between three geometric forms linked to Saad's core disciplines:
  - `01 · Gyro Equilibrium` — Distributed Systems & Streaming Data
  - `02 · Möbius Ribbon` — Applied ML & Decision Engines
  - `03 · Parabolic Lens` — Conversion & Revenue Architecture
- Includes an automatic high-DPI Canvas2D fallback when WebGL2 is unavailable.

### 3. The Revenue × Architecture Twin Engine (`#twin`)
An interactive laminar-flow simulation and executive calculator demonstrating how technical latency, stream backpressure, and ML intent routing compound directly into monthly ARR:
- Tune **Monthly Traffic**, **Base Conversion Rate**, and **Customer LTV**.
- Toggle **Edge Cache & Sub-40ms UI**, **Kafka Stream Backpressure**, and **Behavioral Lead Routing**, or trigger a **6× Viral Launch** stress test to watch p99 latency and revenue lift respond live.

### 4. Four Live Proof Suites (`#labs`)
Self-contained engineering sandboxes running real algorithms at 60fps:
1. **01 · Stream & Sketch Engine** — 6-partition Kafka event pipeline comparing a 1 KB **HyperLogLog** probabilistic sketch against an exact `Set` counter in real time, with worker crash & lag recovery simulation.
2. **02 · Self-Healing Mesh** — Interactive distributed topology (`Edge Anycast → API Nodes → Redis / Primary DB`). Click any API node to sever or heal it while inspecting live circuit-breaker rerouting and p99 latency.
3. **03 · Neural Intent Plane** — Pure-TypeScript 2-hidden-layer MLP trained live in the browser via analytical backpropagation and the **Adam** optimizer. Click anywhere on the decision plane to drop new Buyer or Churn training points and watch the boundary adapt.
4. **04 · Bayesian & Copy Studio** — Exact Beta-Binomial posterior density curves with Monte Carlo `P(B > A)` superiority sampling alongside a live **Headline Signal Analyzer**.

### 5. Full-Stack Slice, Multi-Currency Commissions & Concierge (`#stack`, `#commissions`, `#concierge`)
- **Vertical Stack Architecture** — Interactive 4-layer inspection (`Demand → Interface → Services → Streaming Data & ML`) paired with a 4-phase delivery cadence.
- **Transparent Commissions** — Fixed-scope engagements switchable live across **USD (`$`)**, **EUR (`€`)**, and **MAD (`DH`)** with built-in risk reversal.
- **30-Second Commission Concierge** — Interactive scope configurator generating a formatted executive dossier (`COMMISSION MEMO // SB-2026-XXXX`) with an auto-prescribed Week-1 sprint plan, 1-click clipboard copy, and direct email dispatch.
- **Spotlight Command Palette (`⌘K` / `Ctrl+K`) & Typography Calipers (`I`)** — Instant keyboard navigation across suites, finishes, currency modes, and live DOM bounding-box inspection.

---

## Local Development

Requires **Node.js 22.12+**.

```bash
npm install
npm run dev
```

Typecheck & production build:

```bash
npm run build
npm run preview
```

---

## Customization

All profile details, discipline metrics, stack layers, currencies, and commission tiers live in [`src/data/portfolio.ts`](src/data/portfolio.ts).
