import {
  IonCard,
  IonCardContent,
  IonIcon,
  IonImg
} from '@ionic/react';

import {
  locationOutline,
  timeOutline,
  cloudOfflineOutline
} from 'ionicons/icons';

import { Report } from '../models/Reporte';
import StatusBadge from './InsigniaEstado';

interface ReportCardProps {
  report: Report;
  onClick: () => void;
}

export default function ReportCard({ report, onClick }: ReportCardProps) {
  return (
    <IonCard
      button
      onClick={onClick}
      className="report-card"
    >
      <div className="report-card-media">
        {report.photo ? (
          <IonImg
            src={report.photo}
            alt={`Evidencia de ${report.title}`}
          />
        ) : (
          <div className="photo-placeholder">
            <IonIcon icon={locationOutline} />
          </div>
        )}
      </div>

      <IonCardContent>
        <div className="card-topline">
          <span className="category-label">
            {report.category}
          </span>

          <StatusBadge status={report.status} />
        </div>

        <h3>{report.title}</h3>

        <p className="report-description">
          {report.description}
        </p>

        <div className="report-meta">
          <span>
            <IonIcon icon={timeOutline} />
            {new Date(report.createdAt).toLocaleDateString('es-CL')}
          </span>

          <span>
            {report.address ? (
              <>
                <IonIcon icon={locationOutline} />
                {report.address.split(',').slice(0, 2).join(',')}
              </>
            ) : (
              <>
                <IonIcon icon={locationOutline} />
                Ubicación pendiente
              </>
            )}
          </span>

          {!report.synced && (
            <span className="offline-tag">
              <IonIcon icon={cloudOfflineOutline} />
              Local
            </span>
          )}
        </div>
      </IonCardContent>
    </IonCard>
  );
}