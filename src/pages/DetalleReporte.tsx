import { useState } from 'react';

import {
  IonButton,
  IonContent,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonAlert,
  useIonToast
} from '@ionic/react';

import {
  trashOutline,
  cloudUploadOutline
} from 'ionicons/icons';

import {
  useHistory,
  useParams
} from 'react-router-dom';

import { useReportes } from '../hooks/useReportes';
import StatusBadge from '../componentes/InsigniaEstado';

import { ReportStatus } from '../models/Reporte';

interface ReportDetailProps {
  data: ReturnType<typeof useReportes>;
}

export default function ReportDetail({ data }: ReportDetailProps) {
  const { id } = useParams<{ id: string }>();

  const report = data.reportes.find(
    item => item.id === id
  );

  const history = useHistory();

  const [present] = useIonToast();
  const [confirm, setConfirm] = useState(false);

  // Verificar si existe el reporte
  if (!report) {
    return (
      <IonContent>
        <div className="page-shell">
          <h2>Reporte no encontrado</h2>

          <IonButton onClick={() => history.goBack()}>
            Volver
          </IonButton>
        </div>
      </IonContent>
    );
  }

  // Actualizar estado del reporte
  const update = async (status: ReportStatus) => {
    await data.cambiarEstado(id, status);

    present({
      message: 'Estado actualizado localmente.',
      duration: 1800,
      color: 'success'
    });
  };

  // Eliminar reporte
  const remove = async () => {
    await data.eliminarReporte(id);

    present({
      message: 'Reporte eliminado del dispositivo.',
      duration: 1800
    });

    history.replace('/tabs/reportes');
  };

  return (
    <IonContent fullscreen>
      <div className="page-shell">

        {/* Encabezado */}
        <span className="eyebrow">
          DETALLE DE INCIDENCIA
        </span>

        <h1 className="page-title">
          {report.title}
        </h1>

        <StatusBadge status={report.status} />

        {/* Fotografía del reporte */}
        {report.photo && (
          <img
            className="detail-photo"
            src={report.photo}
            alt="Evidencia del reporte"
          />
        )}

        {/* Información del reporte */}
        <div className="detail-panel">

          <span className="eyebrow">
            DESCRIPCIÓN
          </span>

          <p>{report.description}</p>

          <div className="detail-row">
            <span>Categoría</span>
            <strong>{report.category}</strong>
          </div>

          <div className="detail-row">
            <span>Prioridad</span>
            <strong>{report.priority}</strong>
          </div>

          <div className="detail-row">
            <span>Fecha</span>
            <strong>
              {new Date(report.createdAt).toLocaleString('es-CL')}
            </strong>
          </div>

          <div className="detail-row">
            <span>Sincronización</span>

            <strong>
              {report.synced
                ? 'Sincronizado'
                : 'Pendiente de sincronizar'}
            </strong>
          </div>

          {report.latitude !== undefined &&
            report.longitude !== undefined && (
              <div className="detail-row">
                <span>Coordenadas</span>

                <strong>
                  {report.latitude.toFixed(5)},{' '}
                  {report.longitude.toFixed(5)}
                </strong>
              </div>
            )}

          {report.address && (
            <div className="detail-row">
              <span>Dirección</span>
              <strong>{report.address}</strong>
            </div>
          )}

        </div>

        {/* Actualizar estado */}
        <div className="form-section">

          <h3>Actualizar estado</h3>

          <IonSelect
            value={report.status}
            onIonChange={e => void update(e.detail.value)}
            interface="popover"
            className="status-select"
          >
            {[
              'Pendiente',
              'En revisión',
              'Resuelto'
            ].map(status => (
              <IonSelectOption
                key={status}
                value={status}
              >
                {status}
              </IonSelectOption>
            ))}
          </IonSelect>

        </div>

        {/* Sincronizar reportes */}
        <IonButton
          expand="block"
          fill="outline"
          onClick={() => void data.sincronizar()}
          disabled={!data.conectado || data.sincronizando}
        
        >
          <IonIcon
            slot="start"
            icon={cloudUploadOutline}
          />

          Sincronizar pendientes
        </IonButton>

        {/* Eliminar reporte */}
        <IonButton
          expand="block"
          color="danger"
          fill="clear"
          onClick={() => setConfirm(true)}
        >
          <IonIcon
            slot="start"
            icon={trashOutline}
          />

          Eliminar reporte
        </IonButton>

        {/* Confirmación de eliminación */}
        <IonAlert
          isOpen={confirm}
          header="Eliminar reporte"
          message="¿Seguro que deseas eliminar este reporte de este dispositivo?"
          buttons={[
            {
              text: 'Cancelar',
              role: 'cancel',
              handler: () => setConfirm(false)
            },
            {
              text: 'Eliminar',
              role: 'destructive',
              handler: () => void remove()
            }
          ]}
          onDidDismiss={() => setConfirm(false)}
        />

      </div>
    </IonContent>
  );
}