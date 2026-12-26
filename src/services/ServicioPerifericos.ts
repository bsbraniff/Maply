
import {
  Camera,
  CameraResultType,
  CameraSource
} from '@capacitor/camera';

import {
  Geolocation,
  Position
} from '@capacitor/geolocation';

import {
  Haptics,
  ImpactStyle
} from '@capacitor/haptics';

import { Capacitor } from '@capacitor/core';

export class PeripheralsService {

  // CÁMARA
  static async tomarFotografia(): Promise<string> {
    return this.obtenerFotografia(CameraSource.Camera);
  }

  // GALERÍA
  static async seleccionarFotografia(): Promise<string> {
    return this.obtenerFotografia(CameraSource.Photos);
  }

  private static async obtenerFotografia(
    source: CameraSource
  ): Promise<string> {

    const photo = await Camera.getPhoto({
      quality: 75,
      width: 1280,
      height: 1280,
      allowEditing: false,
      correctOrientation: true,
      resultType: CameraResultType.DataUrl,
      source
    });

    if (!photo.dataUrl) {
      throw new Error('No se pudo obtener la fotografía.');
    }

    return photo.dataUrl;
  }

  // GPS
  static async getPosition(): Promise<Position> {

    // ANDROID / IOS: utilizar GPS nativo
    if (Capacitor.isNativePlatform()) {

      try {
        let permissions = await Geolocation.checkPermissions();

        if (
          permissions.location !== 'granted' &&
          permissions.coarseLocation !== 'granted'
        ) {
          permissions = await Geolocation.requestPermissions();
        }

        if (
          permissions.location !== 'granted' &&
          permissions.coarseLocation !== 'granted'
        ) {
          throw new Error(
            'Debes permitir el acceso a la ubicación en los ajustes de tu teléfono.'
          );
        }

        return await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 0
        });

      } catch (error) {
        if (error instanceof Error) {
          throw error;
        }

        throw new Error(
          'No se pudo acceder al GPS del teléfono. Comprueba que esté activado.'
        );
      }
    }

    // NAVEGADOR: utilizar geolocalización web
    return new Promise((resolve, reject) => {

      if (!navigator.geolocation) {
        reject(
          new Error('Tu navegador no permite obtener la ubicación.')
        );
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {

          resolve({
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              altitudeAccuracy: position.coords.altitudeAccuracy,
              heading: position.coords.heading,
              speed: position.coords.speed
            },
            timestamp: position.timestamp
          });

        },

        (error) => {

          let message = 'No se pudo obtener tu ubicación.';

          if (error.code === error.PERMISSION_DENIED) {
            message = 'Debes permitir el acceso a la ubicación en el navegador.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            message = 'No se pudo determinar tu ubicación. Comprueba el GPS.';
          } else if (error.code === error.TIMEOUT) {
            message = 'Se agotó el tiempo para obtener tu ubicación.';
          }

          reject(new Error(message));
        },

        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 0
        }
      );
    });
  }

  // VIBRACIÓN
  static async confirm(): Promise<void> {

    try {
      await Haptics.impact({
        style: ImpactStyle.Light
      });
    } catch {
      // La vibración no está disponible en todos los dispositivos.
    }
  }
}
