# SafeZone — Safer spaces. Smarter cities.

SafeZone is a civic safety demo for public-space hazard reporting and simulated IoT monitoring. Citizens can submit hazards, attach an optional photo, explore reports on a Leaflet/OpenStreetMap view, and track status. City authorities can review reports, manage sensor alerts, assign maintenance, edit sample locations, and view data-driven analytics.

The interface opens in the experimental Comic Lab theme, an original abstract comic-inspired technology symposium direction. Use the Appearance control on the landing page, auth pages, or app navigation to switch to the preserved iOS Light redesign. See [DESIGN.md](DESIGN.md) for both systems. Sample locations are in Mysuru. Sensor readings and demo authentication are not production services.

## Requirements and setup

Use Node.js LTS and npm. From Windows PowerShell in the project directory:

```powershell
node -v
npm -v
.\Setup-SafeZone.ps1
npm run dev
```

Open `http://localhost:3000`. For a production build, run `npm run build`, then `npm run start`.

## Demo accounts

- Citizen: `citizen@safezone.demo` / `Citizen@123`
- Admin: `admin@safezone.demo` / `Admin@123`

Citizen registration and profile edits are browser-local demonstration behavior. Do not enter real personal information.

## Appearance and animation

The selected visual theme is stored locally in this browser. Comic Lab requests Barlow Condensed, Inter, Space Grotesk, and JetBrains Mono from Google Fonts with local fallbacks. The build environment blocks Google Fonts DNS, so the build-time `next/font/google` loader could not be used. Framer Motion handles restrained transitions, scroll reveals, and report form steps. Reduced-motion preferences are respected.

## Main routes

- Public: `/`, `/login`, `/register`
- Citizen: `/citizen`, `/citizen/report`, `/citizen/nearby`, `/citizen/complaints`, `/citizen/profile`
- Admin: `/admin`, `/admin/monitoring`, `/admin/alerts`, `/admin/reports`, `/admin/maintenance`, `/admin/locations`, `/admin/analytics`, `/admin/profile`

## Project checks

```powershell
npm run lint
npm run build
```

## Demo data and backend boundary

The API handlers use the in-memory repository in `src/lib/repository.ts`. Data resets when the server restarts. Sensor readings are simulated; an open alert is deduplicated for each location and sensor, and resolved alerts have a two-minute cooldown. Analytics are calculated from repository data and support date/category filters and CSV export.

MongoDB integration belongs to a separate handoff. Keep the repository contract and review [MONGODB_HANDOFF.md](MONGODB_HANDOFF.md) before any future provider work. This redesign does not install or connect a database.
