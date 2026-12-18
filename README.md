# SafeZone — Safer spaces. Smarter cities.

SafeZone is a civic safety demo for public-space hazard reporting and simulated IoT monitoring. Citizens can submit hazards, attach an optional photo, explore reports on a Leaflet/OpenStreetMap view, and track status. City authorities can review reports, manage sensor alerts, assign maintenance, edit sample locations, and view data-driven analytics.

The interface uses Comic Lab as its single permanent visual theme, an original abstract comic-inspired technology symposium direction. See [DESIGN.md](DESIGN.md) for the design system. Sample locations are in Mysuru. Sensor readings and demo authentication are not production services.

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

Comic Lab requests Barlow Condensed, Inter, Space Grotesk, and JetBrains Mono from Google Fonts with local fallbacks. The build environment blocks Google Fonts DNS, so the build-time `next/font/google` loader could not be used. Framer Motion handles restrained transitions, scroll reveals, and report form steps. Reduced-motion preferences are respected.

## Camera and location on reports

The report form requests camera or location access only after the citizen selects the corresponding action. Photo upload remains available if camera access is unavailable or denied. GPS is optional; citizens can enter a place name and area manually, and can adjust a detected pin on the map.

Browser camera and geolocation APIs require a secure context. `http://localhost:3000` is suitable for testing on the computer running the development server. For a physical Android or iOS phone, serve the development site through HTTPS and open that HTTPS address on the phone; a phone's `localhost` points to the phone itself. Camera hardware and permission behavior depend on the browser and device.

## Mobile PWA

SafeZone includes `src/app/manifest.webmanifest`, Comic Lab vector and 192/512 PNG application icons, standalone display metadata, and Apple mobile web app metadata. On Android, use the in-app **Install SafeZone** prompt when offered; otherwise open Chrome’s menu and choose **Install app** or **Add to Home screen**. On iPhone, open the site in Safari, tap **Share**, then **Add to Home Screen**. The app retains the Comic Lab visual system when launched from its icon.

No service worker or offline report queue is enabled. Private portal pages and personal report/API data are not cached by this app. Installation requires a secure HTTPS origin, except for local development on the same computer using `localhost`.

## First-time tours

Citizen and Admin accounts receive separate guided tours the first time they enter their portal. Progress and completion are stored in browser local storage keyed by account identifier and role; registration, login and authentication remain demo-only and browser-local. A **Help · Take a Tour** action in the portal navigation replays the relevant tour. Tour state does not store passwords or tokens. It can be reset for manual testing by clearing the browser's `safezone-onboarding-v1:*` local-storage key and `safezone-tour-active:*` session-storage key.

## Mobile and PWA checks

Use Chrome device emulation or browser responsive mode at 360, 375, 390 and 430 CSS pixels, then tablet and desktop widths. Check the bottom Citizen navigation, Admin menu, report wizard, map pin controls, dialogs and analytics charts. Test camera and location only after pressing their respective buttons. Android installation uses Chrome's install menu/prompt; iOS installation uses Safari Share → Add to Home Screen. Physical-device camera and location tests need an HTTPS URL and explicit browser permission. This demo has no offline submission or synchronization. Current implementation verification: `npm run lint` and `npm run build`; interactive phone, camera and GPS scenarios still require browser/device testing.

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
