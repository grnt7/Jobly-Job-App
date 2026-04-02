---
name: frontend-design
description: >-
  Applies visual design craft when building or refining UIs—layout, typography,
  color, spacing, states, and motion—so screens feel intentional and cohesive.
  Use when designing pages or components, polishing visuals, improving
  hierarchy, "make it look better", landing/marketing layouts, dashboard
  density, or choosing Tailwind/CSS structure for clarity. For formal
  accessibility or Web Interface Guidelines audits, prefer web-design-guidelines.
---

# Frontend design

Use this skill when **implementing or refining** UI, not when running a checklist audit against external guidelines.

## Before writing markup

1. **Match the product** — Reuse the project’s components, tokens, spacing, and typography patterns (`cn`, CVA variants, existing cards/buttons). Extend; do not invent a parallel system.
2. **One focal idea per view** — Lead with the primary action or message; demote secondary content with size, color, or placement.
3. **Name the density** — Marketing: generous whitespace and large type. App/tools: tighter rhythm, clear tables and filters. Pick one and stay consistent.

## Layout and spacing

- Use a **consistent spacing scale** (e.g. Tailwind’s 4-based scale). Related items sit closer than unrelated sections.
- **Max line length** for body copy: roughly 60–75 characters where readability matters.
- Align to a **simple grid**; avoid arbitrary nudges unless fixing optical alignment.
- Reserve **full-bleed** sections for hero or breakouts only; most content benefits from a bounded max-width.

## Typography

- **Three levels** are usually enough: display/hero, section title, body. Add labels/captions sparingly.
- Pair **one clear hierarchy** (size + weight + color). Avoid many font sizes on one screen.
- **Body text** must stay readable on the background (contrast). Muted text is for secondary content, not critical instructions.

## Color

- Prefer **semantic roles** (background, surface, border, foreground, muted, accent, destructive) over one-off hex values when the project has tokens.
- **Accent sparingly** — highlights, links, primary actions. Everything competing for attention reads as noise.
- In dark mode, avoid **pure black/white** extremes if the design system uses softened neutrals.

## Components and states

- Every interactive control needs **hover, focus, and disabled** (and **active** where it helps). Focus styles must be visible (ring or outline).
- **Loading and empty** states are part of the design, not an afterthought.
- **Touch targets** ~44px minimum where primary taps matter (mobile).

## Motion

- Prefer **short, subtle** transitions (opacity, transform). No gratuitous animation.
- Respect **`prefers-reduced-motion`** when adding non-trivial motion.

## Responsive behavior

- **Mobile-first** structure: stack, then enhance for larger breakpoints.
- Avoid horizontal scroll for critical content; test narrow widths.

## When finished

- Scan for **orphan styles** (one-off magic numbers) that should use tokens or shared classes.
- If the user asked for an **accessibility or guidelines audit**, suggest running **web-design-guidelines** on the touched files.

## Quick checklist

- [ ] Clear visual hierarchy and one obvious primary path
- [ ] Spacing and type rhythm consistent with the rest of the app
- [ ] Interactive states and focus visible
- [ ] Readable contrast for body and important labels
- [ ] Responsive layout without breaking core tasks
