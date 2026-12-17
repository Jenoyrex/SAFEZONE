# SafeZone design system

Comic Lab is SafeZone's single permanent visual theme: an original comic and technology-conference direction used throughout public, Citizen, and Admin pages.

## Comic Lab

This is an original abstract comic and technology-conference visual language. It uses editorial display type, offset panel edges, restrained halftone fields, geometric web-line SVGs, split red/blue emphasis, technical metadata, and deliberate whitespace. All visual marks are original CSS/SVG geometry; no character art, franchise logos, film artwork, or borrowed illustrations are used.

### Palette and type

- Spider Red `#E63946` for primary actions and urgent highlights.
- Electric Blue `#1769E0` for monitoring, informational emphasis, and drawn geometry.
- Midnight Navy `#101828` for text, panel outlines, and technical contrast.
- White `#FFFFFF`, Soft Grey `#F4F5F7`, and Accent Yellow `#FFD447` for surfaces and warning panels.
- Inter is the body face; Space Grotesk is used for section headings; Barlow Condensed leads display headings; JetBrains Mono labels IDs, times, and technical metadata. A Google Fonts stylesheet loads these with local generic fallback stacks. Next's `next/font/google` build-time fetch failed in this DNS-restricted environment, so it is not used in this build.

### Composition

Panels use restrained asymmetric corners, fine ink outlines, and small offset shadows. A subtle halftone is limited to the page canvas and illustrative surface. Actions, status, and severity retain readable text labels. Charts use actual application data; the landing map-like panel is decorative and clearly marked sample data.

### Motion

Framer Motion powers route entrance, modest scroll reveals, report-card hover feedback, SVG line drawing, and the report form's three-step transitions/photo progress. Motion uses short opacity and transform changes. `useReducedMotion` disables nonessential movement and progress animation; CSS also honors `prefers-reduced-motion`.

## Shared interaction and accessibility

The role-aware responsive navigation, keyboard focus, Radix dialogs, Leaflet map, data filters, status badges, tables, and forms share the Comic Lab design system. The mobile drawer dismisses with Escape, backdrop, or navigation. Reduced-motion and reduced-transparency settings are respected. The hazard report requests camera and location access only after the citizen chooses those actions; both features retain manual alternatives.

## Backend boundary

The existing Next.js pages, API contracts, in-memory repository, simulated sensors, and `MONGODB_HANDOFF.md` remain in place. No database integration is included.
