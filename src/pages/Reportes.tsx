
import { useMemo, useState } from 'react';

import {
  IonContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonButton,
  IonIcon,
  IonSpinner
} from '@ionic/react';

import {
  refreshOutline
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';

import { useReportes } from '../hooks/useReportes';
import TarjetaReporte from '../componentes/TarjetaReporte';

interface ReportesProps {
  data: ReturnType<typeof useReportes>;
}

export default function Reportes({ data }: ReportesProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todos');
  const [actualizando, setActualizando] = useState(false);

  const historial = useHistory();

  const reportesFiltrados = useMemo(() => {
    return data.reportes.filter(reporte => {
      const coincideFiltro =
        filtro === 'Todos' || reporte.status === filtro;

      const textoBusqueda = `
        ${reporte.title}
        ${reporte.description}
        ${reporte.category}
      `.toLowerCase();

      const coincideBusqueda = textoBusqueda.includes(
        busqueda.toLowerCase().trim()
      );

      return coincideFiltro && coincideBusqueda;
    });
  }, [data.reportes, filtro, busqueda]);

  const actualizar = async () => {
    if (actualizando) return;

    setActualizando(true);

    try {
      await data.actualizarReportes();
    } finally {
      setActualizando(false);
    }
  };

  return (
    <IonContent fullscreen>
      <div className="page-shell reportes-page">

        {/* Encabezado */}
        <div className="reports-header">
          <div>
            <span className="eyebrow">
              CENTRO DE INCIDENCIAS
            </span>

            <h1 className="page-title">
              Reportes
            </h1>

            <p className="page-subtitle">
              Consulta y realiza seguimiento de cada incidencia.
            </p>
          </div>

          <IonButton
            fill="clear"
            className="reports-refresh"
            onClick={actualizar}
            disabled={actualizando}
            aria-label="Actualizar reportes"
          >
            {actualizando ? (
              <IonSpinner name="crescent" />
            ) : (
              <IonIcon icon={refreshOutline} />
            )}
          </IonButton>
        </div>

        {/* Búsqueda */}
        <div className="reports-search-container">
          <IonSearchbar
            value={busqueda}
            onIonInput={evento =>
              setBusqueda(evento.detail.value ?? '')
            }
            debounce={350}
            placeholder="Buscar por título o categoría"
            className="custom-search"
          />
        </div>

        {/* Filtros */}
        <div className="reports-filter-container">
          <IonSegment
            value={filtro}
            onIonChange={evento =>
              setFiltro(String(evento.detail.value))
            }
            scrollable
            className="filter-segment"
          >
            {[
              'Todos',
              'Pendiente',
              'En revisión',
              'Resuelto'
            ].map(estado => (
              <IonSegmentButton
                key={estado}
                value={estado}
              >
                <IonLabel>{estado}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </div>

        {/* Contador */}
        <div className="reports-list-header">
          <div>
            <h3>Mis incidencias</h3>
            <p>
              {reportesFiltrados.length}{' '}
              {reportesFiltrados.length === 1
                ? 'reporte encontrado'
                : 'reportes encontrados'}
            </p>
          </div>
        </div>

        {/* Listado */}
        <div className="reports-list">
          {reportesFiltrados.length > 0 ? (
            reportesFiltrados.map(reporte => (
              <div
                className="report-list-item"
                key={reporte.id}
              >
                <TarjetaReporte
                  report={reporte}
                  onClick={() =>
                    historial.push(`/reporte/${reporte.id}`)
                  }
                />
              </div>
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <IonIcon icon={refreshOutline} />
              </div>

              <h3>Sin resultados</h3>

              <p>
                No encontramos incidencias con esos criterios.
                Prueba con otra búsqueda o cambia el filtro.
              </p>
            </div>
          )}
        </div>

      </div>
    </IonContent>
  );
}
