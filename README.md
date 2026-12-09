# SYSTEM//SAAD — Psycho-Manga 3D Island Portfolio

Bespoke portfolio & live conversion machine for **Saad Bhalil** (*Principal Systems Architect & Revenue Engineer — Casablanca, Morocco*).

## Art Direction & Architecture
A three-way fusion built from scratch in **TypeScript + React 19 + Three.js + custom GLSL post-processing** (zero UI kits, zero templates):
1. **Cel-Shaded 3D Floating Server-City (`src/world/World.ts`)** — Full-viewport anime-key-visual island featuring a Casablanca minaret HQ, glowing server district, 4-slab floating stack, revenue vault, sweeping lighthouse beam, orbiting elevated packet train, and dual cyan data waterfalls. Rendered with posterized anime sky/sun shaders, custom depth-gradient + Laplacian ink outlines, and rotated manga halftone screentone shadows.
2. **Episode Camera Flight (`src/world/WorldCanvas.tsx`)** — Scrolling flies the 3D camera across 7 orbital stations (`EP.01 The Architect` → `EP.02 The Leak` → `EP.03 Live Fire` → `EP.04 The Tower` → `EP.05 The Price` → `EP.06 The Deal` → `God-View Colophon`) with dynamic manga speed-lines on fast scroll and 3D-projected clickable landmark markers.
3. **Psychopathic Brutalist Editorial UI (`src/styles/psycho.css`)** — Hard black & blood-red offset shadows, taped paper cards, rubber stamps, marker scribbles, katakana accents, 3 sky modes (`Sunset` · `Night Shift / Neon Carbon` · `Blood Moon`), and a **Reality Switch** (`✦ Saad` vs `⚠ 3 Freelancers & A Prayer`) that physically sets the 3D island into earthquake + slice-glitch chaos.
4. **Executable Engineering & Sales Proof** — Live Revenue × Architecture Twin Simulator, 4 interactive 60fps proof engines (Kafka + 1KB HyperLogLog, Chaos Mesh + p99 Oscilloscope, Adam Backprop Neural Net, Copy Surgery + Bayesian CRO), 3D Isometric Stack with ADRs, Sales Psychology X-Ray (`S`), Objection Guillotine, multi-currency commissions (`USD` / `EUR` / `MAD`), and a 30-second Deal Room Dossier.

## Development & Vercel Deployment

```bash
npm install
npm run dev      # local dev server
npm run build    # strict tsc + production Vite bundle in dist/
```
