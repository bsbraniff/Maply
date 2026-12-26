import { IonBadge } from '@ionic/react';
import { ReportStatus } from '../models/Reporte';

interface StatusBadgeProps {
  status: ReportStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const color =
    status === 'Resuelto'
      ? 'success'
      : status === 'En revisión'
        ? 'warning'
        : 'medium';

  return (
    <IonBadge
      color={color}
      className="status-badge"
    >
      {status}
    </IonBadge>
  );
}