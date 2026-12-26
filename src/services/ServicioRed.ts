import {
  Network,
  ConnectionStatus
} from '@capacitor/network';

export class NetworkService {

  // Consultar el estado actual de la conexión
  static async current(): Promise<boolean> {
    try {
      const status = await Network.getStatus();

      return status.connected;

    } catch {
      return navigator.onLine;
    }
  }

  // Escuchar cambios en el estado de la conexión
  static async watch(
    callback: (connected: boolean) => void
  ): Promise<() => void> {

    try {
      const listener = await Network.addListener(
        'networkStatusChange',
        (status: ConnectionStatus) => {
          callback(status.connected);
        }
      );

      // Obtener el estado inicial de la conexión
      const status = await Network.getStatus();

      callback(status.connected);

      // Función para eliminar el listener
      return () => {
        void listener.remove();
      };

    } catch {

      // Alternativa para navegadores
      const online = () => callback(true);
      const offline = () => callback(false);

      window.addEventListener('online', online);
      window.addEventListener('offline', offline);

      callback(navigator.onLine);

      // Eliminar los eventos al finalizar
      return () => {
        window.removeEventListener('online', online);
        window.removeEventListener('offline', offline);
      };
    }
  }
}