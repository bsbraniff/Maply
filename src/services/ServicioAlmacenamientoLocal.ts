import { Preferences } from '@capacitor/preferences';

import {
  QUEUE_KEY,
  REPORTS_KEY,
  Report
} from '../models/Reporte';

// Almacenamiento alternativo para el navegador
const browserStore = {
  get: (key: string) => localStorage.getItem(key),

  set: (key: string, value: string) => {
    localStorage.setItem(key, value);
  }
};

export class OfflineStorageService {

  // Obtener reportes almacenados
  static async getReports(): Promise<Report[]> {
    const { value } = await Preferences.get({
      key: REPORTS_KEY
    });

    const raw = value ?? browserStore.get(REPORTS_KEY);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as Report[];

    } catch {
      return [];
    }
  }

  // Guardar reportes en el dispositivo
  static async saveReports(reports: Report[]): Promise<void> {
    const value = JSON.stringify(reports);

    await Preferences.set({
      key: REPORTS_KEY,
      value
    });

    browserStore.set(REPORTS_KEY, value);
  }

  // Obtener reportes pendientes de sincronización
  static async getQueue(): Promise<Report[]> {
    const { value } = await Preferences.get({
      key: QUEUE_KEY
    });

    const raw = value ?? browserStore.get(QUEUE_KEY);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as Report[];

    } catch {
      return [];
    }
  }

  // Guardar la cola de sincronización
  static async saveQueue(reports: Report[]): Promise<void> {
    const value = JSON.stringify(reports);

    await Preferences.set({
      key: QUEUE_KEY,
      value
    });

    browserStore.set(QUEUE_KEY, value);
  }
}