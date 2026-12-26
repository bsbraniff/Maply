
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonIcon,
  IonSkeletonText
} from '@ionic/react';

import {
  add,
  arrowForward,
  checkmarkDone,
  timeOutline,
  alertCircleOutline,
  cloudUploadOutline
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';

import { useReportes } from '../hooks/useReportes';
import ReportCard from '../componentes/TarjetaReporte';

interface HomeProps {
  data: ReturnType<typeof useReportes>;
}

export default function Home({ data }: HomeProps) {
  const history = useHistory();

  const recent = data.reportes.slice(0, 3);

  return (
    <IonContent fullscreen>

      <div className="page-shell">

        {/* Panel principal */}
        <div className="hero-panel">

          <div className="hero-kicker">
            GESTIÓN CIUDADANA
            <span className="live-dot" />
            EN VIVO
          </div>

          <h1>
            Tu ciudad,
            <br />
            <span>en mejores manos.</span>
          </h1>

          <p>
            Reporta incidencias urbanas y ayúdanos a construir espacios más seguros.
          </p>

          <IonButton
            className="hero-button"
            onClick={() => history.push('/tabs/nuevo')}
          >
            Crear reporte
            <IonIcon slot="end" icon={add} />
          </IonButton>

          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />

        </div>

        {/* Resumen de actividad */}
        <div className="section-heading">

          <div>
            <span className="eyebrow">VISTA GENERAL</span>
            <h2>Resumen de actividad</h2>
          </div>

          <span className="date-chip">
            {new Date().toLocaleDateString('es-CL', {
              day: '2-digit',
              month: 'short'
            })}
          </span>

        </div>

        {/* Estadísticas */}
        <div className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon orange">
              <IonIcon icon={alertCircleOutline} />
            </div>

            <strong>{data.estadisticas.pendientes}</strong>
            <span>Pendientes</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <IonIcon icon={timeOutline} />
            </div>

            <strong>{data.estadisticas.enRevision}</strong>
            <span>En revisión</span>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <IonIcon icon={checkmarkDone} />
            </div>

            <strong>{data.estadisticas.resueltos}</strong>
            <span>Resueltos</span>
          </div>

        </div>

        {/* Reportes recientes */}
        <div className="section-heading recent-heading">

          <div>
            <span className="eyebrow">SEGUIMIENTO</span>
            <h2>Reportes recientes</h2>
          </div>

          <IonButton
            fill="clear"
            size="small"
            onClick={() => history.push('/tabs/reportes')}
          >
            Ver todos
            <IonIcon slot="end" icon={arrowForward} />
          </IonButton>

        </div>

        {/* Contenido de reportes */}
        {data.cargando ? (

          <IonCard>
            <IonCardContent>

              <IonSkeletonText
                animated
                style={{ width: '70%', height: '18px' }}
              />

              <IonSkeletonText
                animated
                style={{ width: '100%', height: '70px' }}
              />

            </IonCardContent>
          </IonCard>

        ) : recent.length > 0 ? (

          recent.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onClick={() => history.push(`/reporte/${report.id}`)}
            />
          ))

        ) : (

          <div className="empty-state">

            <div className="empty-icon">
              <IonIcon icon={cloudUploadOutline} />
            </div>

            <h3>Aún no hay reportes</h3>

            <p>
              Cuando registres una incidencia, aparecerá aquí.
            </p>

            <IonButton
              onClick={() => history.push('/tabs/nuevo')}
            >
              Crear primer reporte
            </IonButton>

          </div>

        )}

      </div>
    </IonContent>
  );
}
