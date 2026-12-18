# MongoDB handoff
Data lives in `src/lib/repository.ts` behind the `SafeZoneRepository` interface; `DemoSafeZoneRepository` is a temporary in-memory provider (resets on restart, not for production). Models are in `src/lib/types.ts` (User, PublicLocation, HazardReport, StatusHistoryEntry, SensorReading, HazardAlert).

**Collections:** users, locations, hazardReports, sensorReadings, alerts. Suggested indexes: hazardReports {status, category, createdAt, location, userId}; sensorReadings {locationId, type, at}; alerts {status, locationId, type}.

**To integrate:** implement `SafeZoneRepository` with MongoDB and change the last export in `repository.ts` to use it. UI and routes stay unchanged.

**API:** GET /api/health · GET /api/locations · GET/POST /api/reports (POST body: title, category, description, location, area, severity, userId) · GET/PATCH /api/reports/[id] (PATCH: status, assignee, adminNote) · GET /api/alerts · PATCH /api/alerts/[id] ({status}) · GET/POST /api/sensors (POST {action:"tick"|"reset"}). Errors: `{error: string}`.

**Security:** demo auth is localStorage only; API routes have no authorization. Add real auth/role checks before any public deployment.

## Additions (v2)
New repository methods to implement: `createLocation`, `listTasks`, `createTask`, `updateTask`, `deleteTask` (collection `maintenanceTasks`; index {status, dueDate, reportId}). `updateTask` must mirror status onto the linked report (see `sync()`). Analytics are computed in `src/lib/analytics.ts` from repository data — no DB change needed (or replace with aggregation pipelines).
New routes: GET/POST `/api/maintenance` (title, location, dueDate, priority, status required), PATCH/DELETE `/api/maintenance/[id]`, GET `/api/analytics?from=&to=&category=`, POST `/api/locations` (name, area, type, optional lat/lng).
**Images and location:** `HazardReport.image` remains a backward-compatible, compressed data URL for the in-memory demo only. New optional fields are `imageMimeType`, `imageSizeBytes`, `media` (an object-storage reference with `url`, `mimeType`, `sizeBytes`, and `storageId`), and `locationCoordinates` (latitude, longitude, accuracy in meters, capture time, and source). Existing clients can continue sending the original report body.

For a production media provider, integrate in `POST /api/reports` after request validation and before `repo.createReport`: decode the compressed image, upload it through an object-storage adapter, then pass only the resulting `media` reference to the repository. Do not put raw image bytes or base64 data URLs into MongoDB. The in-memory demo may retain the small `image` data URL so its report preview continues to work. The repository contract and handoff models should store the external media reference fields. Location coordinates are optional metadata; text location and area remain required for older clients and human-readable reports.
**Registration/profile** use localStorage only; replace with real auth.

**Onboarding:** the current client stores tour completion in local storage under a key derived from the stable demo user id (or normalized email fallback) and role. When real user records are introduced, move this preference into the authenticated user document (for example, a versioned onboarding completion field scoped by role). Do not store tour state alongside credentials or auth tokens, and do not use one global completion flag.
