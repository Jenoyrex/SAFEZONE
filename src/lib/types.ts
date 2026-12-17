export type Role = 'citizen' | 'admin';
export const CATEGORIES = ['Streetlight','Road/Pothole','Footpath','Garbage','Drainage','Noise','Air Quality','Crowd','Other'] as const;
export const SEVERITIES = ['Low','Medium','High'] as const;
export const STATUSES = ['Pending Review','Approved','Assigned','In Progress','Resolved','Rejected'] as const;
export type Category = (typeof CATEGORIES)[number];
export type Severity = (typeof SEVERITIES)[number];
export type Status = (typeof STATUSES)[number];
export type SensorType = 'light' | 'crowd' | 'noise' | 'aqi';
export interface User { id: string; name: string; email: string; role: Role }
export interface PublicLocation { id: string; name: string; area: string; type: string; lat: number; lng: number }
export interface StatusHistoryEntry { status: Status; at: string; note?: string }
export interface ReportCoordinates { latitude: number; longitude: number; accuracyMeters: number | null; capturedAt: string; source: 'gps' | 'map' }
export interface ReportMediaReference { url: string; mimeType: string; sizeBytes: number; storageId: string }
export interface HazardReport { id: string; title: string; category: Category; description: string; location: string; area: string; severity: Severity; status: Status; userId: string; createdAt: string; updatedAt: string; image?: string; imageMimeType?: string; imageSizeBytes?: number; media?: ReportMediaReference; locationCoordinates?: ReportCoordinates; assignee?: string; adminNote?: string; history: StatusHistoryEntry[] }
export type NewReport = Pick<HazardReport, 'title'|'category'|'description'|'location'|'area'|'severity'|'image'|'imageMimeType'|'imageSizeBytes'|'media'|'locationCoordinates'>;
export interface SensorReading { locationId: string; type: SensorType; value: number; at: string }
export interface HazardAlert { id: string; locationId: string; type: SensorType; severity: 'Warning'|'Critical'; value: number; threshold: number; status: 'Active'|'Acknowledged'|'Resolved'; at: string; updatedAt: string }
export const TASK_STATUSES = ['Pending','Assigned','In Progress','Completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export interface MaintenanceTask { id: string; title: string; description: string; location: string; priority: Severity; assignee: string; status: TaskStatus; reportId?: string; createdAt: string; dueDate: string }
export type NewTask = Omit<MaintenanceTask, 'id' | 'createdAt'>;
