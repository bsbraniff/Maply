
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  NewReport,
  Report
} from '../models/Reporte';

import {
  OfflineStorageService as ServicioAlmacenamientoLocal
} from '../services/ServicioAlmacenamientoLocal';

import {
  ReportApiService as ServicioApiReportes
} from '../services/ServicioApiReportes';

import {
  NetworkService as ServicioRed
} from '../services/ServicioRed';

// Hook para administrar los reportes de Maply
export function useReportes() {
  const [reportes, setReportes] = useState<Report[]>([]);
  const [conectado, setConectado] = useState(navigator.onLine);
  const [cargando, setCargando] = useState(true);
  const [sincronizando, setSincronizando] = useState(false);

  // Actualizar los reportes desde el almacenamiento y la API
  const actualizarReportes = useCallback(async () => {
    setCargando(true);

    try {
      const reportesGuardados: Report[] =
        await ServicioAlmacenamientoLocal.getReports();

      setReportes(reportesGuardados);

      const estadoConexion = await ServicioRed.current();

      setConectado(estadoConexion);

      if (
        estadoConexion &&
        ServicioApiReportes.configured()
      ) {
        try {
          const reportesRemotos: Report[] =
            await ServicioApiReportes.list();

          const reportesCombinados: Report[] = [
            ...reportesRemotos.map((reporte: Report) => ({
              ...reporte,
              synced: true
            })),
            ...reportesGuardados.filter(
              (reporte: Report) => !reporte.synced
            )
          ];

          setReportes(reportesCombinados);

          await ServicioAlmacenamientoLocal.saveReports(
            reportesCombinados
          );

        } catch {
          // Se conserva la información local si falla la conexión.
        }
      }
    } finally {
      setCargando(false);
    }
  }, []);

  // Escuchar los cambios de conexión
  useEffect(() => {
    void actualizarReportes();

    let detenerEscucha: (() => void) | undefined;

    void ServicioRed.watch((estadoConexion: boolean) => {
      setConectado(estadoConexion);

      if (estadoConexion) {
        void actualizarReportes();
      }
    }).then((desuscribir: () => void) => {
      detenerEscucha = desuscribir;
    });

    return () => {
      detenerEscucha?.();
    };
  }, [actualizarReportes]);

  // Guardar los reportes en el estado y en el dispositivo
  const guardarReportes = useCallback(
    async (nuevosReportes: Report[]) => {
      setReportes(nuevosReportes);

      await ServicioAlmacenamientoLocal.saveReports(
        nuevosReportes
      );
    },
    []
  );

  // Registrar un nuevo reporte
  const agregarReporte = useCallback(
    async (datos: NewReport) => {
      const nuevoReporte: Report = {
        ...datos,
        id: crypto.randomUUID(),
        status: 'Pendiente',
        createdAt: new Date().toISOString(),
        synced: false
      };

      const nuevosReportes = [
        nuevoReporte,
        ...reportes
      ];

      await guardarReportes(nuevosReportes);

      const colaSincronizacion: Report[] =
        await ServicioAlmacenamientoLocal.getQueue();

      await ServicioAlmacenamientoLocal.saveQueue([
        nuevoReporte,
        ...colaSincronizacion
      ]);

      return nuevoReporte;
    },
    [guardarReportes, reportes]
  );

  // Cambiar el estado de un reporte
  const cambiarEstado = useCallback(
    async (
      id: string,
      estado: Report['status']
    ) => {
      const nuevosReportes = reportes.map(reporte =>
        reporte.id === id
          ? {
              ...reporte,
              status: estado,
              synced: false
            }
          : reporte
      );

      await guardarReportes(nuevosReportes);
    },
    [guardarReportes, reportes]
  );

  // Eliminar un reporte
  const eliminarReporte = useCallback(
    async (id: string) => {
      const nuevosReportes = reportes.filter(
        reporte => reporte.id !== id
      );

      await guardarReportes(nuevosReportes);
    },
    [guardarReportes, reportes]
  );

  // Sincronizar los reportes pendientes con la API
  const sincronizar = useCallback(async () => {
    if (!conectado) {
      throw new Error('No hay conexión a Internet.');
    }

    if (!ServicioApiReportes.configured()) {
      throw new Error(
        'Configura primero la URL de MockAPI en .env.'
      );
    }

    setSincronizando(true);

    try {
      const colaSincronizacion: Report[] =
        await ServicioAlmacenamientoLocal.getQueue();

      const pendientes: Report[] = [];

      for (const reporte of colaSincronizacion) {
        try {
          if (
            reporte.id.startsWith('local-') ||
            !reporte.synced
          ) {
            const {
              id,
              synced,
              ...datosReporte
            } = reporte;

            const reporteCreado =
              await ServicioApiReportes.create(datosReporte);

            setReportes(actuales =>
              actuales.map(actual =>
                actual.id === id
                  ? {
                      ...reporteCreado,
                      synced: true
                    }
                  : actual
              )
            );
          }
        } catch {
          pendientes.push(reporte);
        }
      }

      await ServicioAlmacenamientoLocal.saveQueue(pendientes);

      const reportesGuardados: Report[] =
        await ServicioAlmacenamientoLocal.getReports();

      const reportesActualizados: Report[] =
        reportesGuardados.map((reporte: Report) => ({
          ...reporte,
          synced: !pendientes.some(
            pendiente => pendiente.id === reporte.id
          )
        }));

      await ServicioAlmacenamientoLocal.saveReports(
        reportesActualizados
      );

      setReportes(reportesActualizados);

    } finally {
      setSincronizando(false);
    }
  }, [conectado]);

  // Calcular las estadísticas de los reportes
  const estadisticas = useMemo(() => ({
    total: reportes.length,

    pendientes: reportes.filter(
      reporte => reporte.status === 'Pendiente'
    ).length,

    enRevision: reportes.filter(
      reporte => reporte.status === 'En revisión'
    ).length,

    resueltos: reportes.filter(
      reporte => reporte.status === 'Resuelto'
    ).length

  }), [reportes]);

  return {
    reportes,
    conectado,
    cargando,
    sincronizando,
    estadisticas,
    actualizarReportes,
    agregarReporte,
    cambiarEstado,
    eliminarReporte,
    sincronizar
  };
}
