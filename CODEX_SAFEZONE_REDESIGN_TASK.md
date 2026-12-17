# CODEX TASK — SAFEZONE iOS-INSPIRED LIGHT REDESIGN

You are working directly in the existing SafeZone workspace, opened by the owner in Codex (Windows path: `E:\SAFEZONE`). This is a fresh coding session. The repository on disk is the source of truth. Inspect it before editing.

## 1. Project context

**SafeZone — IoT-Based Public Space Hazard Monitoring and Resolution System** is a Smart City civic-safety web application.

It has two roles:
- **Citizen:** submit public-space hazards, attach an optional photo, view nearby hazards on a map, and track complaint status.
- **Admin/authority:** monitor simulated IoT readings, receive alerts, manage reports, assign maintenance tasks, manage locations, and view analytics.

The owner has already run the project locally. The terminal previously showed Next.js 14.2.15 at `http://localhost:3000`. The current UI has been rated 1/10: it feels plain, generic, and like a basic CRUD assignment. The owner wants a complete visual redesign, not a backend rewrite.

## 2. Non-negotiable rules

1. Work in this existing workspace. Do not scaffold a new app.
2. Inspect the real `package.json`, lockfile, Next/Tailwind config, routes, components, CSS, repository/data layer, and API handlers before editing.
3. Preserve all working functionality, routes, API contracts, domain logic, and demo behavior.
4. **Do not add MongoDB, Mongoose, Prisma, SQL, or any database connection.** The owner's teammate is responsible for MongoDB.
5. Preserve the in-memory demo repository and `MONGODB_HANDOFF.md`.
6. Do not remove pages, actions, filters, validation, map behavior, sensor simulation, or existing workflows.
7. Every visible button, link, menu, filter, dialog, and form must actually work.
8. Avoid framework upgrades and unnecessary dependency changes. Reuse existing Radix, Lucide, Tailwind, Leaflet, and chart packages where possible.
9. Do not claim that a skill, test, build, or browser check was run unless it actually was.
10. Do not modify files outside this project.

## 3. Desired design

The owner wants a **premium, iOS-inspired, light-themed interface** across BOTH Citizen and Admin. No dark admin dashboard.

A supplied reference image (PIO Executive Dashboard) shows the structural style desired:
- light, clean canvas
- left navigation
- strong page heading and concise greeting
- compact KPI summaries
- large, legible charts
- restrained blue/teal accents
- balanced spacing and clear hierarchy

Use the image as inspiration for hierarchy and clarity, not as a template. Do not copy the PIO branding.

### Visual personality
Calm, crisp, precise, warm, restrained, tactile, and trustworthy. It should feel like a carefully designed civic-tech product, not a generic SaaS template.

### Suggested token palette

Use centralized CSS variables and tune them deliberately:

```css
:root {
  --background: #F5F6F8;
  --surface: #FFFFFF;
  --surface-secondary: #F8F9FB;
  --surface-tertiary: #EEF1F5;
  --foreground: #17212F;
  --foreground-secondary: #5F6B7A;
  --foreground-tertiary: #8993A1;
  --border: #E3E7ED;
  --border-strong: #D3DAE3;
  --accent: #3478F6;
  --accent-soft: #EAF2FF;
  --teal: #1B9B83;
  --warning: #D99126;
  --warning-soft: #FFF4DD;
  --danger: #D94C4C;
  --danger-soft: #FDECEC;
  --success: #23866C;
  --success-soft: #E6F6F0;
}
```

Use the accent sparingly. Severity and status must include text labels; do not rely on colour alone.

### Typography
Prefer a system font stack:
`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", sans-serif`

This is only a fallback stack. Do not bundle proprietary Apple fonts or claim they are installed. Build hierarchy from weight, size, line-height and restrained tracking. Keep body text comfortable and readable.

### Explicitly avoid “AI slop”
- purple/pink/blue decorative gradients
- glowing orbs, blobs, floating decorative circles
- glassmorphism everywhere
- giant marketing headings inside dashboard pages
- piles of nested rounded cards
- every metric inside an oversized card
- excessive pills/badges
- decorative or fake charts
- tiny chart labels and unreadable axes
- emoji icons
- random shadows and inconsistent spacing/radii
- generic SaaS copy
- unrelated stock illustrations
- excessive staggered animations or constant pulsing
- low-contrast thin text
- huge empty hero sections

Every component must earn its place.

## 4. Skills and references — inspect, then use honestly

The owner says **Motion AI Kit** is installed globally in their coding environment. Check the available Codex/agent skill directories and read its actual instructions before using motion. If unavailable, say so and use official Motion documentation at https://motion.dev/. Never pretend to have used an unavailable skill.

The owner also requests Emil Kowalski's Apple Design skill:
- Repository: https://github.com/emilkowalski/skills
- Apple design: https://github.com/emilkowalski/skills/tree/main/skills/apple-design

Read the actual `apple-design` skill instructions, not just the README. If the skill isn't installed, retrieve/read the official instructions if network access is available. The repo documents `npx skills@latest add emilkowalski/skills`. If you cannot access it, state that and apply the principles below manually.

Relevant skills when available: `apple-design`, `find-animation-opportunities`, `remove-animations`, `review-animations`, `animation-performance`, `mobile-native`, `break-ui`, `learn-taste`.

The owner also previously supplied a GitHub frontend reference list. If `top-frontend-design-repos.md` exists in the workspace, read it. Relevant references:
- https://github.com/shadcn-ui/ui
- https://github.com/radix-ui/primitives
- https://github.com/tailwindlabs/tailwindcss
- https://motion.dev/
- https://github.com/lucide-icons/lucide
- https://github.com/thedaviddias/Front-End-Checklist
- https://github.com/alexpate/awesome-design-systems
- IBM Carbon, Shopify Polaris, GitHub Primer

Do not install every library. Inspect the current dependencies and use only a small, compatible set. Reuse existing Radix and Lucide components.

### Apple-style design and motion principles
- Purpose: every component must serve a user need.
- Agency: users stay in control; avoid needless confirmation dialogs.
- Familiarity: navigation and interactions should be predictable.
- Simplicity, not emptiness: make the important thing obvious.
- Craft: alignment, type, spacing, labels, states, and motion are deliberate.
- Provide immediate press and selection feedback.
- Motion should explain a state change or spatial relationship.
- Use restrained, critically damped movement for ordinary UI; no gratuitous bounce.
- Keep enter/exit paths spatially consistent.
- Use springs only when a physical/direct manipulation quality is useful.
- Avoid animating every card, every chart, or every section on load.
- Do not delay actions for animations.
- Prefer transform/opacity over layout-property animation.
- Respect `prefers-reduced-motion: reduce`.
- Make menus/dialogs keyboard accessible and dismissible.

## 5. Shared application shell

### Desktop
- Light sidebar, roughly 232–256px wide.
- SafeZone branding at top.
- Grouped navigation with Lucide icons and clear active state.
- Account/profile area near bottom.
- Consistent responsive content padding and a useful max width.
- Compact page heading with title, contextual subtitle and relevant actions.
- No dark sidebar.

### Mobile
- Intentional compact top bar with drawer or appropriate bottom navigation.
- Do not squeeze desktop sidebar into phone width.
- Comfortable touch targets and safe-area spacing.
- Drawer closes on navigation, Escape, and backdrop interaction.
- Restrained, purposeful transitions.

Role navigation must remain:
Citizen: Overview, Report a Hazard, Nearby Hazards, My Complaints, Profile.
Admin: Overview, Live Monitoring, Hazard Alerts, Manage Reports, Maintenance, Locations, Analytics, Profile.

All routes must work.

## 6. Redesign every page

Redesign the entire app, not only the landing page.

### Public landing page
Distinct SafeZone identity, concise civic-safety purpose, citizen sign-in/register, appropriate admin demo entry, brief explanation of reporting/monitoring/resolution, and a discreet demo-data notice. No generic gradient hero.

### Login and registration
Refined light forms, clear labels, inline validation, helpful error states. Keep demo-login buttons discoverable but secondary. Registration remains citizen-only in demo mode. Preserve current demo authentication.

### Citizen overview
Clear greeting, submitted/open/resolved summaries with good hierarchy, recent report activity, prominent Report a Hazard action, optional nearby-risk summary based on actual data. Avoid oversized KPI card grids.

### Report a Hazard
Group issue details, location, severity, optional image logically. Refined inputs and inline validation. Preserve image preview, validation, removal, and report submission.

### Nearby Hazards
Use the actual Leaflet/OpenStreetMap map, not an image. Balance map and list. Search/filters work. Selected row and map marker stay synchronized. Refine popups/details. Clearly identify sample locations.

### My Complaints
Dedicated readable report list with search, category, status and date filters. Show report ID, title, location, severity, status and date. Make status history/admin notes clear. Good empty state.

### Citizen and Admin profiles
Consistent settings layout, preserve viewing/editing behavior and demo-authentication notice.

### Admin overview
Follow reference hierarchy:
- clear “Operations overview” title and concise subtitle
- KPI strip: total reports, pending review, in progress, resolved, active alerts
- one prominent useful trend/status chart based on real data
- recent reports and high-priority alerts
- useful quick links
- avoid a wall of identical cards

### Live Monitoring
Refined sensor/location matrix for streetlight, crowd, noise, air quality. Clear Normal/Warning/Critical text and restrained colour. Keep pause/resume/reset. Readable history chart. Clearly say readings are simulated. Avoid layout jumping on each tick.

### Hazard Alerts
Critical alerts first, then warnings. Show location, sensor, reading, threshold, timestamp and status. Filters work. Preserve acknowledge/resolve/reopen. Avoid a wall of red cards.

### Manage Reports
Professional desktop table and mobile list. Search/filter, severity/status, team assignment and admin notes work. Keep save feedback and current Radix confirmation dialogs.

### Maintenance
Clear task form and refined list/table. Show priority, status, team, linked report, location, due date and overdue state. Preserve create/edit/delete/status actions.

### Locations
Clean create/edit form, search/type filters, report/alert counts and risk. Open on map must still focus the selected location. Preserve coordinate validation.

### Analytics
Readable charts with titles, legends, axes and ticks. Thoughtful chart proportions. Date/category filters and CSV export work. Use actual analytics/repository data, not invented static values. Handle empty states.

## 7. Functionality that must remain intact

The owner has already run and viewed this application locally. Preserve:
- Citizen demo login and Admin demo login
- demo registration and profile behavior
- hazard submission and photo preview/validation
- nearby hazards and Leaflet map
- My Complaints and status history
- admin overview/KPIs
- simulated sensor readings and thresholds
- automatic alert creation and duplicate-open-alert prevention
- alert acknowledge/resolve/reopen
- report search/filter/status/team/note updates
- maintenance create/edit/delete/status and linked report behavior
- location create/edit, coordinate validation and open-on-map
- analytics filters/charts and CSV export
- all existing API handlers/contracts and repository interface
- `MONGODB_HANDOFF.md`

Do not silently change API request/response formats or data types.

## 8. Database boundary

MongoDB belongs to the owner's teammate. Do not install or integrate MongoDB, Mongoose, Prisma, or SQL. Do not connect to Atlas. Do not change DB environment variables. Keep the in-memory demo repository and API contracts exactly as they are. Preserve `MONGODB_HANDOFF.md`.

## 9. Implementation process

1. Inspect the workspace and write a concise checklist of existing pages/components and planned design changes.
2. Create/update `DESIGN.md` with colour, type, spacing, radii, borders, shadows, components, states, and motion rules.
3. Build reusable components: buttons, fields, page header, nav item, status/severity, stats, table/list, dialog/sheet, toast/feedback, filters, chart frame, loading/empty/error states.
4. Redesign the shared shell/navigation.
5. Redesign public/auth pages.
6. Redesign all Citizen pages.
7. Redesign all Admin pages.
8. Review desktop/mobile and interaction behavior.
9. Run checks and test existing workflows.
10. Update documentation.

Avoid a monolithic component and avoid duplicate styling. Keep TypeScript types strong.

## 10. Testing requirements

- Inspect package scripts and lockfile.
- Install only if dependencies actually changed.
- Run lint if configured.
- Run `npm run build`.
- Fix TypeScript/build errors.
- Test every route and role navigation.
- Test report submission and admin status update.
- Test simulated sensor alerts.
- Test maintenance updates.
- Test location edit/open-on-map.
- Test analytics filters and CSV export.
- Test dialogs, keyboard focus and reduced motion.
- Check desktop/mobile sizes and browser console if tools are available.
- Use `break-ui` if available for empty lists, long names, long labels, large counts and narrow widths.

Do not claim a test was run unless it was. If browser testing is unavailable, state that clearly.

## 11. Deliverables

Create:
- `SafeZone-iOS-Light-Redesign.zip` — complete updated project.
- `Setup-SafeZone.ps1` — working Windows setup script.
- Updated `README.md`.
- Updated `IMPLEMENTATION_STATUS.md`.
- `DESIGN.md`.
- Preserve `MONGODB_HANDOFF.md`.

Setup script must check Node/npm, install dependencies, print startup steps, and never delete the owner's project files.

In your final response include pages/components redesigned, skills actually read/invoked, libraries changed, exact commands and results, tests actually performed, limitations, and links to the ZIP/setup script.

## 12. Start

Do not stop at a plan. Inspect this workspace and implement the redesign in the actual files. Do not ask which page to start with. If a specific skill is unavailable, be transparent and continue with the written guidance. Do not rewrite the backend or touch MongoDB.

The target is a cohesive, premium, light, iOS-inspired civic-tech product — intentional, calm, responsive, and free of generic AI dashboard styling.
