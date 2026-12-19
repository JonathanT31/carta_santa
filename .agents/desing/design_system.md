---
name: "El Buzón de Santa — Design System"
description: "Warm, refined winter-evening design system combining deep midnight pine surfaces, tactile cream parchment letter cards, cranberry wax-seal actions, and antique gold accents."
---

## Overview

**El Buzón de Santa** evokes a quiet, candlelit holiday workshop in the North Pole rather than a loud or cluttered seasonal site. The aesthetic blends **Refined Winter Evening Glassmorphism** for the outer midnight-pine environment with **Tactile Editorial Parchment** for the letter-writing and reply cards.

The interface balances emotional warmth with effortless clarity: serif headings and signatures carry the timeless charm of handwritten correspondence, while crisp geometric sans-serif controls keep form inputs, tone selectors, and archive navigation clean and legible across desktop and mobile.

## Colors

The palette pairs a deep midnight pine green (`#0F2922`) canvas with warm cream parchment (`#FAF6F0`) letter surfaces, anchored by cranberry red (`#B91C1C`) for primary wax-seal actions and antique gold (`#D4AF37`) for fine borders, stamps, and festive highlights.

- **Midnight Pine (`surface`):** `#0F2922` grounds the winter evening backdrop with subtle depth; `surface-container` (`#1C352E`) and `surface-container-high` (`#324C44`) provide translucent glassmorphic layers for navigation and archive cards.
- **Parchment (`parchment`):** `#FAF6F0` serves as the tactile letter-writing sheet and Santa's official reply stationery, paired with deep pine ink (`on-parchment: #0F2922`) for crisp readability.
- **Cranberry Red (`primary`):** `#B91C1C` drives primary call-to-action buttons and wax seal accents, paired with pure white (`on-primary: #FFFFFF`).
- **Antique Gold (`accent`):** `#D4AF37` highlights stamps, active borders, and delicate workshop ornaments; `accent-soft` (`#FFE088`) ensures high-contrast gold iconography and labels on dark pine surfaces.

```yaml
colors:
  surface: "#0F2922"
  on-surface: "#FAF6F0"
  surface-container: "#1C352E"
  on-surface-container: "#FAF6F0"
  surface-container-high: "#324C44"
  on-surface-muted: "#B0CDC2"
  parchment: "#FAF6F0"
  on-parchment: "#0F2922"
  parchment-elevated: "#FFFDF9"
  on-parchment-muted: "#4A645B"
  primary: "#B91C1C"
  on-primary: "#FFFFFF"
  primary-hover: "#93000B"
  on-primary-hover: "#FFFFFF"
  accent: "#D4AF37"
  on-accent: "#241A00"
  accent-soft: "#FFE088"
  outline: "#4A645B"
  outline-parchment: "#E2D9C5"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

**Playfair Display** brings editorial warmth and storybook authority to hero titles, letter salutations, and Santa's signature. **Raleway** handles all UI controls, form labels, navigation toggles, and archive metadata with clean geometric clarity, while **Red Hat Mono** formats character counters, postal dates, and North Pole dispatch codes.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.4px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

The application uses a **Centered Max-Width Grid** (`max-w-5xl` / `1024px`) on desktop and a **Fluid Single-Column Grid** on mobile (`390px`), built on an `8px` base spacing rhythm with `4px` half-steps for micro-adjustments.

- On **desktop**, the compact header sits above a balanced workspace: when Santa's reply is active, the letter composer and reply card sit side-by-side in a 2-column grid (`gap-lg`); otherwise, the composer centers gracefully at `max-w-2xl`. The Archive view uses a responsive 2-column card grid.
- On **mobile**, all views stack into a single column with `16px` horizontal page padding and generous vertical breathing room.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through **tonal layering and warm diffused shadows** rather than harsh borders:

- **Outer Midnight Surfaces:** Navigation pills and archive cards use subtle `surface-container` fills with soft `outline` hairline borders (`1px`) and gentle backdrop blur where appropriate, floating over the `#0F2922` winter sky.
- **Parchment Stationery Cards:** The letter composer and Santa's reply card sit at the highest visual plane with warm ambient shadows (`0 20px 45px -12px rgba(5, 20, 15, 0.55)`) and a delicate `1px` antique-gold or parchment border (`outline-parchment`), giving the tactile impression of thick cotton paper resting on a dark pine desk.

## Shapes

Corners are softly rounded to feel approachable and handcrafted: parchment stationery uses `16px` (`lg`), inner form inputs and tone pills use `12px` (`md`) or `full` (`9999px`), and the wax-seal primary CTA uses `9999px` (`full`) with a circular emblem accent.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is gentle, unhurried, and respectful of `prefers-reduced-motion`. Interactive controls respond within `120ms`, while Santa's reply card unfolds with a smooth `280ms` entrance. Background snowfall and warm bokeh lights drift at ultra-low opacity without distracting from reading or writing.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All interface copy is written in warm, natural **Spanish** (`es`).

- **Tone of voice:** Warm, magical, and sincere—never overly juvenile or cluttered with clichés. Address the writer with gentle familiarity (*"Querido Santa..."*, *"Tu carta está en camino al Polo Norte"*).
- **Capitalisation:** Sentence case for headings, form labels, and buttons (*"Enviar carta al Polo Norte"*, *"Historial de cartas"*).
- **Button & action labels:** Clear verb-first labels (*"Enviar carta al Polo Norte"*, *"Escribir otra carta"*, *"Copiar respuesta"*, *"Ver respuesta de Santa"*).
- **Empty & loading states:** When no letters are saved in the archive, display a gentle empty state inviting the user to send their first wish. During sending, show a cozy workshop note (*"Santa está leyendo tu carta junto a la chimenea..."*).
- **Dates & counters:** Format dates in Spanish (`19 dic 2026`) and character counters in monospace (`0 / 500`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
