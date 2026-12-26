import {
  IonContent,
  IonIcon
} from '@ionic/react';

import {
  locationOutline,
  mapOutline
} from 'ionicons/icons';

import { useReportes } from '../hooks/useReportes';

interface MapPageProps {
  data: ReturnType<typeof useReportes>;
}

export default function MapPage({ data }: MapPageProps) {
  const located = data.reportes.filter(
    report =>
      report.latitude !== undefined &&
      report.longitude !== undefined
  );

  return (
    <IonContent fullscreen>
      <div className="page-shell">

        {/* Encabezado */}
        <span className="eyebrow">
          GEORREFERENCIA
        </span>

        <h1 className="page-title">
          Mapa de incidencias
        </h1>

        <p className="page-subtitle">
          Ubicaciones registradas mediante el GPS del dispositivo.
        </p>

        {/* Vista del mapa */}
        <div className="map-placeholder">
          <div className="map-grid" />

          <div className="map-center">
            <IonIcon icon={mapOutline} />

            <strong>Vista geográfica</strong>

            <span>
              {located.length} reportes con coordenadas
            </span>
          </div>

          {/* Marcadores de ubicación */}
          {located.slice(0, 8).map((report, index) => (
            <div
              key={report.id}
              className="map-pin"
              style={{
                left: `${18 + (index * 19) % 65}%`,
                top: `${22 + (index * 23) % 58}%`
              }}
            >
              <IonIcon icon={locationOutline} />
            </div>
          ))}
        </div>

        {/* Información del mapa */}
        <div className="map-note">
          <IonIcon icon={locationOutline} />

          <span>
            Esta vista resume las coordenadas capturadas.
            Para visualizar un mapa cartográfico real se puede
            incorporar Leaflet y OpenStreetMap.
          </span>
        </div>

        {/* Listado de ubicaciones */}
        <div className="map-list">
          {located.map(report => (
            <div
              className="map-list-item"
              key={report.id}
            >
              <strong>{report.title}</strong>

              <small>
                {report.latitude?.toFixed(5)},{' '}
                {report.longitude?.toFixed(5)}
              </small>
            </div>
          ))}
        </div>

      </div>
    </IonContent>
  );
}