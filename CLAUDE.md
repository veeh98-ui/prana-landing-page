# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Single-page **Astro** marketing site for PRANA Training Studio (coach-led Hybrid Training studio in Xalapa, Veracruz). Static output, no backend, no tests yet. Content is in **Mexican Spanish**.

## Commands

- `npm run dev` — local dev server (http://localhost:4321)
- `npm run build` — production build to `dist/` (this is the source-of-truth check; must stay green)
- `npm run preview` — serve the built site
- `npx astro check` — type-check.

There is no lint step or test suite configured.

## Architecture

- `src/pages/index.astro` — the only page; composes the section components and holds a small inline script that marks today (Xalapa time) on every `[data-dia]` of the weekly rotation. No animation library: the hero entrance is CSS only.
- `src/layouts/Layout.astro` — `<html lang="es-MX">`, head/meta, font preloads and the scroll-progress rail. Content is always visible by default; never hide it waiting for JS.
- `src/data/contenido.json` — **fuente única del contenido** (marca, clases, horarios, planes, FAQ). Los componentes lo leen; edítalo ahí. `src/data/site.ts` guarda Instagram y dirección.
- `src/components/` — `Nav`, `Hero`, `QueEs`, `Clases`, `Schedule` (horarios por rotación semanal), `Pricing`, `FirstSession` (cómo empezar), `FAQ`, `Location`, `CTA`, `Footer`, más `Wordmark` (logotipo oficial como imagen).
- `src/horario.ts` — live schedule read from the app's public `horarioPublico` collection. Every non-`main` Cloudflare branch uses the dev project; production stays on the fixed schedule until `PUBLIC_FIREBASE_PROJECT_ID` is set. Booking needs more variables (see HANDOFF.md).
- `src/styles/global.css` — all design tokens (OKLCH colors, type scale, spacing, motion, z-index) + base/element/button styles. Component styles live in each `.astro` file's scoped `<style>`.
- `public/` — `logo-prana.webp` and `isotipo-prana.webp` (official logos, never redraw them), `favicon.png` and `apple-touch-icon.png`, `letrero.webp` (sign, black and white, used in Ubicación), `og.jpg` (share image) and `signage-*.jpg` (color originals of the sign, not used on the page).
- `resources/` — source brand assets and reference material (not served); see `oficial-image-sources-and-data.txt` for real address, IG, and Maps data.

The hero and `QueEs` photos are still Unsplash placeholders; real studio shots (@pranaxl) should replace them. Contact is Instagram only (no WhatsApp, phone or form).

## Design Context

- **PRODUCT.md**: strategic brief — coach-led Hybrid Training studio; the page's one goal is booking the free trial class; ~85% of customers are women, so the brand must read as strong and inclusive, not macho.
- **DESIGN.md**: the live visual system — **black, white and gray only** (same as the app); **Anton for statements + Barlow for UI**; the official **Λ isotipo** as brand device; one hero entrance as the only authored motion. Re-run `/impeccable document` after major visual changes to keep it current.
