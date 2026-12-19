---
name: "OPERATOR — Personal Portfolio Design System"
description: "A dark-mode neo-brutalist, SOC-inspired editorial design system for Shreesh Kulkarni's personal cybersecurity and engineering workspace."
---

## Overview

OPERATOR is a dark-mode digital workspace built for cybersecurity enthusiast and developer Shreesh Kulkarni. It merges neo-brutalist structural clarity, Security Operations Center (SOC) telemetry discipline, and minimal editorial typography with subtle futuristic precision.

The interface feels like an authentic, lived-in engineering workbench: sharp rectangular geometry, deliberate negative space, thin structural borders, and high-contrast typographic hierarchy. It avoids exaggerated cyberpunk clichés, neon glow blobs, glassmorphism, and fabricated live monitoring data.

## Colors

The palette is anchored in a deep charcoal-obsidian canvas (`#101110`) paired with crisp off-white primary typography (`#E8E9E3`), muted slate-sage secondary metadata (`#858A82`), and restrained acid lime (`#B7F36B`) reserved strictly for primary actions, active navigation indicators, and live status markers.

- **Canvas & Surfaces:** `#101110` primary background with `#1B1C1B` elevated surface containers and `#30312F` structural borders.
- **Typography:** `#E8E9E3` for primary headlines and body copy; `#858A82` for technical labels, timestamps, and secondary metadata.
- **Accent:** `#B7F36B` (Acid Lime) paired with `#102000` dark foreground text for high-contrast WCAG AA compliance.

```yaml
colors:
  background: "#101110"
  on-background: "#E8E9E3"
  surface: "#101110"
  on-surface: "#E8E9E3"
  surface-container: "#1B1C1B"
  on-surface-container: "#E8E9E3"
  surface-container-high: "#30312F"
  on-surface-container-high: "#E8E9E3"
  acid-lime: "#B7F36B"
  on-acid-lime: "#102000"
  acid-lime-muted: "#1F3700"
  on-acid-lime-muted: "#D3FF99"
  secondary-text: "#858A82"
  muted-text: "#A8ADA4"
  outline: "#464745"
  outline-variant: "#30312F"
  error: "#FFB4AB"
  on-error: "#690005"
```

## Typography

A three-role typographic system pairs **Schibsted Grotesk** for bold, architectural headlines, **Commissioner** for clean editorial body copy, and **Spline Sans Mono** for technical labels, operational metadata, and navigation controls.

```yaml
typography:
  display-lg:
    fontFamily: "Schibsted Grotesk"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 68px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Schibsted Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.75px
  display-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Schibsted Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Schibsted Grotesk"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Schibsted Grotesk"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.5px
  label-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0.8px
```

## Layout & Spacing

The layout uses a structured 12-column grid on desktop (`1280px` max-width container with `32px` gutters) that collapses cleanly to a single-column fluid grid on mobile (`390px` viewport with `20px` page margins) with zero horizontal overflow. Spacing follows a strict `4px` / `8px` rhythmic scale, preserving generous editorial whitespace around the hero focal point.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  gutter-2xl: 48px
  section: 72px
  page-margin: 24px
  page-margin-mobile: 20px
```

## Elevation & Depth

Hierarchy is established through tonal surface stepping (`#101110` canvas to `#1B1C1B` operational panels) and crisp `1px` structural borders (`#30312F` and `#464745`). Drop shadows, neon glows, and `backdrop-blur` glassmorphism are strictly avoided.

## Shapes

Sharp rectangular geometry defines every container, button, and operational module. Corner radii remain `0px` by default, with `2px` micro-chamfers reserved only for compact inline tags and `9999px` used exclusively for the small live status indicator dot.

```yaml
rounded:
  none: 0px
  DEFAULT: 0px
  xs: 2px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, mechanical, and understated. Interactive hover states respond within `120ms`, navigation transitions settle smoothly over `240ms`, and the subtle status indicator and decorative network nodes move gently without distracting from content. All animations honor `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is direct, technical, and truthful. It avoids generic marketing buzzwords, fabricated system telemetry, live threat counters, or exaggerated hacker tropes.

- **Capitalisation:** Headlines use deliberate uppercase or sentence case for editorial weight; technical metadata labels use uppercase monospace (`CURRENT FOCUS`, `ENVIRONMENT`).
- **Action Labels:** Clear, outcome-oriented phrases (`Explore my work`, `Get in touch`).
- **Truthfulness:** Operational panels display static, authentic profile details (`Cybersecurity`, `Linux`, `Security research / Development`) and clearly decorative network geometry.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
