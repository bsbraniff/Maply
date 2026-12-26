export type ReportStatus =
  | 'Pendiente'
  | 'En revisión'
  | 'Resuelto';

export type ReportCategory =
  | 'Bache'
  | 'Luminaria'
  | 'Microbasural'
  | 'Señalética'
  | 'Fuga de agua'
  | 'Otro';

export type ReportPriority =
  | 'Baja'
  | 'Media'
  | 'Alta';

export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  status: ReportStatus;
  photo?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  address?: string;
  createdAt: string;
  synced: boolean;
}

export type NewReport = Omit<
  Report,
  'id' | 'status' | 'createdAt' | 'synced'
>;

export const REPORTS_KEY = 'maply-reports-v1';
export const QUEUE_KEY = 'maply-pending-v1';