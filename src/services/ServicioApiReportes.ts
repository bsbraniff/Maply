import {
  NewReport,
  Report
} from '../models/Reporte';

// URL base de la API configurada en el archivo .env
const API_URL = (
  import.meta.env.VITE_REPORTS_API_URL as string | undefined
)?.replace(/\/$/, '');

// Función genérica para realizar solicitudes HTTP
async function request<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const controller = new AbortController();

  const timeout = window.setTimeout(
    () => controller.abort(),
    10000
  );

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {})
      }
    });

    if (!response.ok) {
      throw new Error(
        `Error HTTP ${response.status}: ${response.statusText}`
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json() as T;

  } catch (error) {
    if (
      error instanceof DOMException &&
      error.name === 'AbortError'
    ) {
      throw new Error(
        'La solicitud superó el tiempo límite.'
      );
    }

    throw error;

  } finally {
    window.clearTimeout(timeout);
  }
}

export class ReportApiService {

  // Verificar si la API está configurada
  static configured(): boolean {
    return Boolean(API_URL);
  }

  // Obtener todos los reportes
  static async list(): Promise<Report[]> {
    if (!API_URL) {
      throw new Error(
        'Configura VITE_REPORTS_API_URL en el archivo .env.'
      );
    }

    return request<Report[]>(API_URL);
  }

  // Crear un nuevo reporte
  static async create(
    report: NewReport & Partial<Report>
  ): Promise<Report> {
    if (!API_URL) {
      throw new Error(
        'Configura VITE_REPORTS_API_URL en el archivo .env.'
      );
    }

    return request<Report>(API_URL, {
      method: 'POST',
      body: JSON.stringify(report)
    });
  }

  // Actualizar un reporte existente
  static async update(
    id: string,
    changes: Partial<Report>
  ): Promise<Report> {
    if (!API_URL) {
      throw new Error(
        'Configura VITE_REPORTS_API_URL en el archivo .env.'
      );
    }

    return request<Report>(`${API_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(changes)
    });
  }

  // Eliminar un reporte
  static async remove(id: string): Promise<void> {
    if (!API_URL) {
      throw new Error(
        'Configura VITE_REPORTS_API_URL en el archivo .env.'
      );
    }

    await request<void>(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
  }

  // Obtener una dirección a partir de coordenadas GPS
  static async reverseGeocode(
    lat: number,
    lon: number,
    signal?: AbortSignal
  ): Promise<string> {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
      {
        signal,
        headers: {
          'Accept-Language': 'es'
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `No se pudo consultar la dirección (HTTP ${response.status}).`
      );
    }

    const data = await response.json() as {
      display_name?: string;
    };

    return data.display_name ?? 'Dirección no disponible';
  }
}