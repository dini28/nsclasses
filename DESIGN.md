# Design

## Visual theme

Quiet faculty desk at dusk: lamp on papers, mulberry wax seal, charcoal ink. The mood lives in the brand color, not the surface. Canvas is pure white. Product UI is restrained; marketing is the same system with more air.

## Color

Strategy: Restrained. Seed hue 330 (mulberry / rose) as primary. Steel (hue 220) as accent for data and links.

| Token | Light | Dark | Role |
|---|---|---|---|
| bg | oklch(1 0 0) | oklch(0.14 0 0) | Page canvas |
| surface | oklch(0.975 0.008 330) | oklch(0.18 0.01 330) | Cards, sidebar, panels |
| ink | oklch(0.22 0.028 330) | oklch(0.95 0.01 330) | Body text |
| muted | oklch(0.48 0.02 330) | oklch(0.72 0.02 330) | Secondary text |
| line | oklch(0.90 0.012 330) | oklch(0.28 0.02 330) | Hairlines |
| primary | oklch(0.42 0.14 330) | oklch(0.68 0.12 330) | Actions, selection |
| on-primary | oklch(1 0 0) | oklch(0.16 0.04 330) | Text on primary |
| accent | oklch(0.46 0.10 220) | oklch(0.72 0.08 220) | Links, charts, info |
| success | oklch(0.42 0.10 155) | oklch(0.72 0.10 155) | Graded, present |
| warning | oklch(0.62 0.14 70) | oklch(0.78 0.12 70) | Due soon |
| danger | oklch(0.50 0.16 25) | oklch(0.70 0.14 25) | Late, error |

Text on saturated fills is white.

## Typography

IBM Plex Sans for all UI and marketing. IBM Plex Mono for data, codes, countdown timers.

Product scale (rem, ratio ~1.2): 12 caption, 14 ui, 16 body, 18 title, 22 section, 28 page, 40 display (marketing only).

## Layout

Public: max 1120px, generous vertical rhythm.
App: 248px sidebar collapsing to a top bar below 1024px. Content max 1200px.
Spacing: 4 / 8 / 12 / 16 / 24 / 32 / 48.
Radius: cards 10px, controls 8px, pills 999px.
Shadow: tinted mulberry, not black: `0 1px 2px oklch(0.22 0.028 330 / 0.06), 0 8px 24px oklch(0.22 0.028 330 / 0.06)`.

## Components

Buttons: solid primary, outline secondary, ghost tertiary. Height 40px. Active scale 0.96.
Inputs: label above, error below, 40px height, 2px focus ring in primary.
Tables: stacked definition rows below 768px.
Badges: semantic fills at low chroma with ink text, or saturated with white text.
Charts: SVG, accent + ink, no decorative 3D.

## Motion

150-220ms, ease-out. State change and feedback only. Respect prefers-reduced-motion.
