<table width="100%"><tr><td><img src="https://img.shields.io/badge/SMART_CITY_%C2%B7_IoT-E63946?style=flat-square" alt="SMART CITY · IoT"></td><td align="right"><sub><mark>PROJECT SHOWCASE</mark></sub></td></tr></table>

# SAFEZONE

<strong><mark>See the Hazard. Report the Risk. Make Spaces Safer.</mark></strong>

<img src="docs/assets/Pulsing Lightning Over Neon City (0.75x).gif" alt="Animated neon city with pulsing lightning, supplied as the SafeZone README hero artwork." width="100%">

![Next.js 16.5.2](https://img.shields.io/badge/Next.js-16.5.2-101828?style=flat-square) ![React 19.2.3](https://img.shields.io/badge/React-19.2.3-101828?style=flat-square) ![TypeScript 5.9.3](https://img.shields.io/badge/TypeScript-5.9.3-101828?style=flat-square) ![Tailwind CSS 3.4.13](https://img.shields.io/badge/Tailwind_CSS-3.4.13-101828?style=flat-square) ![MongoDB Driver 6.21.0](https://img.shields.io/badge/MongoDB_Driver-6.21.0-16A34A?style=flat-square)

[![LIVE DEMO](https://img.shields.io/badge/LIVE_DEMO-Open_SafeZone-E63946?style=for-the-badge)](https://safezone-plum-mu.vercel.app/) [![GITHUB](https://img.shields.io/badge/GITHUB-View_Repository-1769E0?style=for-the-badge)](https://github.com/Jenoyrex/SAFEZONE)

**A safer public space starts with one report.**  
Citizen reporting · GPS intelligence · Shared hazard map · Admin monitoring · Hazard resolution

[Project overview](#project-overview) · [Features](#features) · [Live hazard map](#live-hazard-map) · [Architecture](#architecture) · [Getting started](#getting-started) · [Verification status](#verification-status)

> [!IMPORTANT]
> **Project status:** SafeZone's MongoDB repository, server-side authentication, GridFS media storage, and shared hazard-map features have been implemented in the development codebase. However, the latest live Atlas checks are currently blocked by TLS handshake failures (`ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR`). Do not treat database-backed reporting, image uploads, or map persistence as end-to-end verified until the integration tests pass. Sensor readings remain simulated; this is an academic project prototype, not an emergency-response service.

## Project overview

**SafeZone** is an IoT-based public-space hazard reporting and resolution platform. It gives citizens a way to report issues with a location and optional photograph, while giving administrators a shared view to review, assign, track, and resolve reported hazards.

The application has two role-based experiences:

- **Citizen:** create an account, submit a hazard report, attach a photo, capture a GPS position or choose a point on the map, and follow report status.
- **Admin:** review reports, manage statuses and assignments, monitor simulated sensor readings and alerts, manage locations and maintenance tasks, and view analytics.

The project uses the **Comic Lab** visual identity: an original comic-inspired interface with a bold red, blue, navy, white, and yellow palette. The animated hero above is the supplied SafeZone artwork and is intentionally retained as the README banner.

## Why SafeZone?

Public-space issues can be difficult to communicate without a clear location and a visible follow-up process. SafeZone brings reporting, location context, and administrative resolution into one workflow. Its shared map is intended to help citizens understand nearby reported hazards and help administrators see the reports that need attention.

Example report categories include streetlights, roads and potholes, footpaths, garbage, drainage, noise, air quality, crowds, and other public-space concerns. Categories and severity are application classifications, not official emergency or engineering standards.

## Features

### Citizen portal

- Account registration, sign-in, sign-out, and server-managed sessions.
- Citizen dashboard, profile, and report history.
- Hazard reporting with title, description, category, severity, and readable location details.
- Optional image selection from the camera or device gallery.
- Client-side image compression and server-side image validation.
- Optional GPS capture after an explicit user action, including capture accuracy and time where available.
- Leaflet map pin selection with draggable/manual location adjustment.
- Report status tracking and status-history display.
- Citizen map showing sanitised, geolocated community reports.
- Responsive navigation and guided first-use tour with Help replay.

### Shared live hazard map

The shared map is designed to use report records from the MongoDB-backed application API rather than hardcoded map markers.

- Geolocated reports are represented by map markers.
- Stored GeoJSON uses `[longitude, latitude]`; map rendering converts it to Leaflet's `[latitude, longitude]` order.
- Marker popups show report information such as title, category, severity, status, and reported time.
- Category, severity, and status/resolution filters help users explore reports.
- A legend explains marker states.
- The map refreshes while its browser tab is visible (30-second polling is implemented) so reports created by another session can appear without a manual page reload.
- The Admin map links into the report-management workflow.
- Reports without valid coordinates remain available in report lists; SafeZone does not invent map positions for them.
- Citizen-facing map responses are designed to omit reporter identity and private administrator notes.

> [!NOTE]
> The shared map implementation is present in the development codebase, but live marker creation, cross-session refresh, status updates, and reload persistence have not yet been verified against Atlas because of the current TLS connectivity issue.

### Admin portal

- Admin dashboard and report overview.
- Report search/filtering, detail review, status changes, and team assignment.
- Administrative notes and report status history.
- Shared map for geolocated reports and links to report management.
- Simulated streetlight, crowd, noise, and air-quality sensor monitoring.
- Threshold-based alerts with acknowledgement and resolution workflows.
- Location management.
- Maintenance task creation and status management.
- Analytics charts and CSV export.
- Admin-specific guided tour and Help replay.

### Photo storage

- Server-side image handling through MongoDB GridFS using the `reportImages` bucket.
- Supported formats: JPEG, PNG, and WebP.
- Compressed upload limit: 1 MiB per report image.
- Server-side MIME/signature checks and media metadata linked to the report.
- Authenticated image retrieval with citizen ownership checks and Admin access checks.
- Cleanup logic for a GridFS file when the corresponding report creation fails.

GridFS stores image data in the MongoDB database; it does not create extra storage capacity. The Atlas M0 cluster's storage allowance is shared by documents, indexes, and GridFS files. Monitor usage and avoid treating the free tier as unlimited media storage.

### Security and privacy

The current implementation includes:

- Scrypt password hashing rather than plaintext password storage.
- MongoDB-backed expiring sessions and HttpOnly cookies.
- Server-side role checks for Citizen and Admin operations.
- Citizen ownership checks for report access and image retrieval.
- Same-origin checks for state-changing requests.
- Sanitised authentication diagnostics and per-account login-failure throttling.
- Map API responses that omit private reporter identity and admin-only notes from citizen views.

The security work is implemented in the development codebase, but the latest Atlas connection failure prevents a fresh end-to-end verification of login and session operations. Password reset, email verification, and second-factor authentication are not included. Trusted edge/IP-based login throttling remains a production follow-up. Do not use the application to store sensitive real-world personal or emergency information until the full security and deployment review is complete.

## How it works

### Citizen report to administrative resolution

```mermaid
flowchart LR
    C[Citizen] --> F[Enter hazard details]
    F --> L[Capture GPS or choose map point]
    L --> I[Optional photo]
    I --> API[Next.js report API]
    API --> DB[(MongoDB hazardReports)]
    DB --> MAP[Shared Citizen and Admin map]
    MAP --> A[Admin reviews and assigns]
    A --> M[Maintenance and status workflow]
    M --> U[Citizen tracks the update]
```

### Report location and map rendering

```mermaid
flowchart TB
    GPS[GPS capture or selected map point] --> GEO[Validate coordinates]
    GEO --> DOC[Store GeoJSON as longitude, latitude]
    DOC --> API[Authenticated map reports API]
    API --> SAFE[Return role-appropriate fields]
    SAFE --> LEAF[Convert to Leaflet latitude, longitude]
    LEAF --> PIN[Render marker and popup]
```

### Simulated sensor and alert loop

```mermaid
flowchart LR
    UI[Admin monitoring page] --> API[Next.js sensor API]
    API --> SIM[Simulated sensor readings]
    SIM --> TH[Demo thresholds]
    TH --> ALERT[Create or update alert]
    ALERT --> UI
```

Sensor readings are simulated in software. SafeZone does not currently claim a live connection to physical IoT devices or a municipal sensor network. Thresholds are illustrative configuration values, not official safety standards.

## Technology stack

| Area | Technology | Purpose |
| --- | --- | --- |
| Application framework | Next.js 16.5.2 | App Router pages and server API routes |
| UI | React 19.2.3 · TypeScript 5.9.3 | Interactive, typed application UI |
| Styling | Tailwind CSS 3.4.13 · project CSS | Comic Lab design system and responsive layouts |
| Motion | Framer Motion 12.16.0 | Page and interaction transitions |
| Maps | Leaflet 1.9.4 · React Leaflet 5.0.0 | Citizen/Admin maps, markers, and location selection |
| Charts | Recharts 3.7.0 | Admin analytics and sensor visualisations |
| Icons/dialogs | lucide-react · Radix Dialog | Interface icons and dialog primitives |
| Database | MongoDB Atlas | Application persistence |
| Database driver | MongoDB Node.js driver 6.21.0 | Server-side MongoDB connectivity and repository operations |
| Image storage | MongoDB GridFS | Report image storage in the `reportImages` bucket |
| Map tiles | OpenStreetMap tile service | Leaflet basemap tiles; internet access and attribution required |
| Runtime | Node.js 22 LTS recommended | Supported runtime for the installed MongoDB driver |

## Architecture

```mermaid
flowchart TB
    subgraph Browser[Citizen and Admin browsers]
        Citizen[Citizen portal]
        Admin[Admin portal]
        Map[Shared Leaflet hazard map]
        Capture[Camera and GPS APIs]
    end
    subgraph App[Next.js application]
        Pages[App Router pages]
        Routes[Authenticated API routes]
        Auth[Server-side authentication and sessions]
        Repo[MongoDB repository]
        Media[GridFS media service]
        Sim[Simulated IoT sensor engine]
    end
    subgraph Atlas[MongoDB Atlas - safezone]
        Users[(users and sessions)]
        Reports[(hazardReports)]
        Locations[(locations)]
        Tasks[(maintenanceTasks)]
        Alerts[(alerts)]
        Sensors[(sensorReadings)]
        Files[(reportImages GridFS bucket)]
    end
    Tiles[OpenStreetMap tiles]
    Citizen --> Pages
    Admin --> Pages
    Pages --> Routes
    Routes --> Auth
    Routes --> Repo
    Routes --> Media
    Repo --> Users
    Repo --> Reports
    Repo --> Locations
    Repo --> Tasks
    Repo --> Alerts
    Repo --> Sensors
    Media --> Files
    Routes --> Sim
    Citizen --> Map
    Admin --> Map
    Map --> Tiles
    Capture --> Citizen
```

### MongoDB data areas

The application is designed around collections for users, hazard reports, locations, sensor readings, alerts, and maintenance tasks, together with authentication/session data. Report images are stored in the `reportImages` GridFS bucket and referenced from report records. Geospatial queries use GeoJSON coordinates in `[longitude, latitude]` order and a `2dsphere` index where configured.

## Getting started

### Requirements

- Node.js 22 LTS (the installed MongoDB Node.js driver 6.21.0 is documented as compatible with Node 22).
- npm.
- MongoDB Atlas credentials for the SafeZone application user, or a separately configured test MongoDB instance.
- A modern browser. Camera and geolocation require a secure context; `localhost` is allowed for local development.

Check the active runtime before starting:

```powershell
node --version
npm --version
```

Use Node.js 22 for this project. If multiple Node versions are installed, ensure the terminal running Next.js is using Node 22 rather than Node 25.

### Install and run on Windows PowerShell

```powershell
git clone https://github.com/Jenoyrex/SAFEZONE.git
cd SAFEZONE
npm ci
npm run dev
```

Open <http://localhost:3000>.

If you already have the repository locally, open the existing `E:\SAFEZONE` folder rather than cloning over it.

### Environment configuration

Create a local `.env.local` file in the project root. Do not commit this file.

```env
MONGODB_URI=mongodb+srv://safezone_app:<URL_ENCODED_PASSWORD>@<CLUSTER_HOST>/?retryWrites=true&w=majority
MONGODB_DB=safezone
```

Replace the placeholders with the connection string for the `safezone_app` SCRAM user and the SafeZone cluster. URL-encode reserved characters in the password. Never use the Atlas administrator account in application code. Never publish the URI, password, or `.env.local` contents.

The Atlas IP Access List must allow the public IP address of the machine or hosting environment connecting to the cluster. Add only the required `/32` address; do not use `0.0.0.0/0` as a shortcut.

### Create an Admin account

Admin creation is an explicit operation. Use the existing `npm run auth:create-admin` script after setting `SAFEZONE_ADMIN_EMAIL` and `SAFEZONE_ADMIN_PASSWORD` in the local process environment. Use a strong, unique password, run the command, then remove the temporary environment variables. Do not create an Admin account through the public Citizen registration flow.

### Useful commands

```powershell
# Development server
npm run dev

# Lint
npm run lint

# Production build (Webpack path used in local validation)
npm run build -- --webpack

# Check the database health endpoint while the dev server is running
Invoke-RestMethod http://localhost:3000/api/health | ConvertTo-Json -Depth 5
```

The optional seed script must not be run against an existing database unless its safeguards and target environment have been reviewed. Never seed or overwrite user data just to make a demo appear populated.

## Mobile installation

SafeZone includes PWA metadata, a manifest, and Comic Lab app icons. Camera and geolocation requests are user initiated. Installation and device capture should be tested on a physical device using an HTTPS deployment; no offline queue or offline report synchronization is claimed.

## API overview

The Next.js App Router contains API routes for health, authentication, reports, map reports, alerts, sensors, locations, maintenance, and analytics. Access is role-protected where required. The shared map reads sanitised report data from `GET /api/map/reports`; unauthenticated access to protected report/map/alert routes is expected to be rejected.

For exact route payloads and implementation details, inspect the route handlers under `src/app/api/` and the handoff notes in `MONGODB_HANDOFF.md`.

## Verification status

The following status reflects the latest implementation and diagnostic reports available for this development checkout. **Implemented does not mean end-to-end verified.**

| Area | Status | Notes |
| --- | --- | --- |
| Comic Lab interface and responsive layouts | Implemented | Preserve the existing design system. |
| MongoDB repository and connection module | Implemented; live connection unstable | Direct ping succeeded in an earlier test, but the latest Node 22 checks failed during TLS negotiation. |
| Server-side authentication | Implemented; latest live test blocked | Earlier citizen registration/login/logout tests passed; subsequent login checks could not reach account lookup because Atlas connectivity failed. |
| Shared Citizen/Admin hazard map | Implemented; live data unverified | Map API, sanitised data, filters, popups and visible-tab polling are present; real Atlas-backed marker behaviour remains to be tested. |
| GridFS report image storage | Implemented; live upload unverified | JPEG/PNG/WebP path and access checks are implemented; upload, retrieval and cleanup need live verification. |
| Report CRUD and persistence | Not end-to-end verified | Submit, retrieve, update, and restart-persistence tests are pending. |
| Admin workflows | Implemented; live database workflows unverified | Reports, alerts, locations, maintenance and analytics need end-to-end checks. |
| Sensor monitoring | Simulated | No physical IoT sensor integration is claimed. |
| Production deployment parity | Unverified | The live demo URL is retained above, but its active commit and production environment have not been matched to this development checkout. |

Latest reported code-quality checks:

- `npm run lint` — passed with 0 errors and 4 warnings.
- `npm run build -- --webpack` — passed.
- `git diff --check` — passed (Git reported line-ending conversion warnings).

Latest live Atlas diagnostic:

- SRV and host DNS resolution — passed.
- TCP connectivity to the Atlas nodes on port 27017 — passed.
- Strict TLS negotiation — failed with `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR` on all three nodes.
- MongoDB ping and `/api/health` — failed while the TLS connection was unavailable.

The current blocker is at the network/TLS connection stage, before MongoDB authentication. Do not interpret it as proof of an incorrect Citizen password or password hash.

## Known limitations and next steps

- Restore a stable, verified TLS connection to MongoDB Atlas, then repeat authentication and CRUD tests.
- Verify that a newly submitted report appears on both Citizen and Admin maps, survives reload, and updates after an Admin status change.
- Verify GridFS image uploads, retrieval permissions, and cleanup against Atlas.
- Complete Admin workflow testing with real persisted records.
- Complete a security review, including production rate limiting, session settings, and deployment environment configuration.
- Configure and verify a free hosting path that can securely reach Atlas; do not weaken database network restrictions to force deployment.
- Add physical IoT sensor hardware only if the academic scope requires real devices; current sensor values are simulated.
- Add email verification, password-reset delivery, and second-factor authentication only if a free, secure provider/workflow is available and required.
- Test camera, GPS, PWA installation, and responsive behavior on supported physical Android/iOS devices.

## Contributing

Issues and pull requests are welcome. Include a clear reproduction, expected behavior, actual behavior, and test results. Never include real citizen details, passwords, MongoDB URIs, password hashes, or session tokens in an issue or pull request. Preserve the Comic Lab identity and existing API contracts unless a change is explicitly scoped.

## License

No `LICENSE` file is currently confirmed in the repository. The project should not be assumed to be available for unrestricted reuse or redistribution until the owner selects and adds a license.

---

<div align="center">

**SafeZone · See the Hazard. Report the Risk. Make Spaces Safer.**

<sub>Original Comic Lab artwork · Shared hazard map · MongoDB-backed application design · Simulated IoT readings</sub>

</div>
