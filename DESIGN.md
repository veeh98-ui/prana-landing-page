---
name: Prana
description: Landing page for PRANA Training Studio, a coach-led Hybrid Training studio in Xalapa
---

# Design System: Prana

> Updated Dec 2026 for the black/white/gray rebrand (same palette as the PRANA app). The earlier lime/magenta neon + Fraunces serif system is retired.

## 1. Overview

**Creative North Star: "Look strong. Feel strong. Be ready."**

PRANA is a coach-led studio: one-hour classes that combine strength and conditioning (Hybrid Training), weekly programming and a community. The page is monochrome on purpose: a near-black canvas, white as the lead "color", and grays for structure. Intensity comes from type, scale and contrast, not from hue. About 85% of members are women, so the brand must read as strong and capable, never macho. The site is in **Mexican Spanish**.

**Key characteristics**
- Near-black surfaces; white carries CTAs and statements; grays carry secondary text, borders and cards.
- A tall condensed display face (Anton, uppercase) for statements, a clean grotesque (Barlow) for everything functional.
- The **Λ peak** stays as the brand device: the "A" in the PRΛNA wordmark, the favicon and the hero's wall-scale Λ outline (desktop).
- One authored motion: the hero entrance (lines rise, the Λ draws itself), CSS only and off under `prefers-reduced-motion`. No per-section scroll fades.

It rejects: generic corporate SaaS (blue-and-white, soft rounded cards), boutique-wellness softness (pastels, cream, sand) and macho gym cliches (camo, blood red, aggressive grit).

## 2. Colors

All tokens are achromatic OKLCH in `src/styles/global.css`.

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `oklch(0.10 0 0)` | Page canvas |
| `--color-surface` / `-raised` | `oklch(0.16 / 0.22 0 0)` | Alternating sections, cards, table rows |
| `--color-ink` | `oklch(0.98 0 0)` | Primary text on dark |
| `--color-muted` | `oklch(0.70 0 0)` | Secondary text, nav links |
| `--color-primary` | `oklch(0.98 0 0)` | Primary buttons, the inverted (white) surfaces: today's cell, the Base plan and the CTA band |
| `--color-accent*`, `--color-accent-2*` | mid to light grays | Borders, chips, subtle highlights |

**Rule:** no hue anywhere. Emphasis comes from white-on-black contrast, inversion (the white CTA band) and outline type (the hero's middle line), not from color.

## 3. Typography

- **Display:** **Anton** (`--font-display`, weight 400, uppercase). Hero lema, section headings, plan names, mobile menu, the wordmark.
- **Body / UI:** **Barlow** (`--font-body`, 400 to 800). Body copy, buttons, nav, labels, tables, FAQ.

**The split is the rule:** Anton = statements, Barlow = controls and reading. Never set a button or a paragraph in Anton.

Scale tokens: `--fs-display`, `--fs-headline`, `--fs-title`, `--fs-body`, `--fs-label` (fluid `clamp()` values).

## 4. Elevation

Flat. Sections alternate bg and surface; content is organized with rules (`--color-line`) and scale, not with bordered cards. Primary buttons get a soft white ring (`--color-primary-glow`) on hover and focus instead of a drop shadow.

## 5. Components

Astro components in `src/components/`, content from `src/data/contenido.json` (single source) and contact data from `src/data/site.ts`.

- `Nav` (desktop links + mobile overlay with the toggle kept above it), `Hero` (lema + Λ outline + weekly rotation strip with today inverted), `QueEs` (what PRANA is + "gimnasio tradicional vs PRANA" table), `Clases` (ruled list, Hybrid Training at display size), `Schedule` (time blocks + weekly rotation), `Pricing` (Base as the white panel, passes beside it), `FirstSession` (4 steps), `FAQ` (only what the page does not already answer), `Location`, `CTA` (inverted white band), `Footer`.
- **`BrandMark.astro`**: the Λ peak SVG, `currentColor`.
- **`Wordmark.astro`**: PR + Λ + N + Λ. The marks are styled through `.wordmark :global(.wordmark__mark)` because a child component's `<svg>` does not receive this file's scoped styles.

## 6. Do's and Don'ts

**Do**
- Keep it monochrome; let contrast and scale do the work.
- Keep Anton for statements and Barlow for everything else.
- Thread the Λ peak through the identity.
- Use real studio photos; the page should show the actual floor and people.
- Keep every CTA pointing to the free trial class, and keep them few: nav, hero and the closing band. No booking button inside each section.

**Don't**
- Don't repeat a fact in several sections; say it once where it is needed.
- Don't go back to grids of identical cards.
- Don't add accent hues (the old lime/magenta/violet is gone).
- Don't use pastel, cream or wellness-soft visuals, or macho fitness cliches.
- Don't put a tiny uppercase eyebrow above every section or number sections 01/02/03.
- Don't use gradient text or side-stripe colored borders.
