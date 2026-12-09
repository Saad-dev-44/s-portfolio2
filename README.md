# SYSTEM//SAAD — Director's Cut (Sakuga × Psycho-Manga 3D Island)

Bespoke portfolio & live conversion machine for **Saad Bhalil** (*Principal Systems Architect & Revenue Engineer — Casablanca, Morocco*).

## Art Direction & Engineering Highlights
A three-way fusion built from scratch in **TypeScript + React 19 + Three.js + custom GLSL post-processing** (zero UI kits, zero templates):
1. **Cel-Shaded 3D Floating Server-City (`src/world/World.ts`)** — Full-viewport anime-key-visual island featuring a Casablanca minaret HQ with orbiting horological energy rings, recon airship, glowing server district, arched cyan river bridges, 4-slab floating stack, revenue vault, sweeping lighthouse beam, orbiting packet train, anime sky comets, and dual cyan data waterfalls. Rendered with custom depth-gradient + Laplacian ink outlines, rotated manga halftone screentone shadows, and **Studio Trigger Sakuga radial impact frames (`uImpact`)**.
2. **Playable 360° 3D Island Director Mode & Sakuga Overdrive (`src/components/DirectorHud.tsx`)**:
   - **`O` — 3D Island Free-Orbit**: Parts the HTML dossier curtains so visitors can freely drag-orbit 360°, scroll-zoom, and inspect all 6 3D districts with instant episode warps.
   - **`X` — ⚡ Sakuga Overdrive**: Unleashes monochrome anime impact slashes, meteor showers across the sky dome, 2× packet rail velocity, and chromatic ink energy.
   - **Right-Edge Manga Chapter Spine (`01 序` → `06 約`)** & **Kinetic Manga Onomatopoeia SFX (`src/components/MangaSfx.tsx`)** slamming comic kanji bursts (`ドーン!!`, `覚醒!!`, `崩壊!!`, `28ms!!`) on key interactions.
3. **Psychopathic Brutalist Editorial UI (`src/styles/psycho.css`)** — Hard black & blood-red offset shadows, taped paper cards, rubber stamps, marker scribbles, 3 sky modes (`1` Sunset · `2` Night Shift / Neon Carbon · `3` Blood Moon), and a **Reality Switch** (`✦ Saad` vs `⚠ 3 Freelancers & A Prayer`) that physically sets the 3D island into earthquake + slice-glitch chaos.
4. **Executable Engineering & Sales Proof** — Live Revenue × Architecture Twin Simulator, 4 interactive 60fps proof engines (Kafka + 1KB HyperLogLog, Chaos Mesh + p99 Oscilloscope, Adam Backprop Neural Net, Copy Surgery + Bayesian CRO), 3D Isometric Stack with ADRs, Sales Psychology X-Ray (`S`), Objection Guillotine, multi-currency commissions (`USD` / `EUR` / `MAD`), and a 30-second Deal Room Dossier.

## Development & Vercel Deployment

```bash
npm install
npm run dev      # local dev server
npm run build    # strict tsc + production Vite bundle in dist/
```
