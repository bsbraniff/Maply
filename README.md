# Maply — Reporta. Ubica. Conecta.

Aplicación híbrida para registrar, consultar y gestionar incidencias urbanas. Implementada con Ionic React, TypeScript y Capacitor.

## Requisitos
- Node.js LTS y npm
- Ionic CLI (`npm install -g @ionic/cli`)
- Android Studio y Android SDK para probar en Android

## Instalación y ejecución web
```bash
npm install
ionic serve
```

## API REST
La app funciona localmente sin configurar un backend. Para CRUD remoto, crea un recurso `reports` en MockAPI y copia su URL:

1. Duplica `.env.example` como `.env`.
2. Define `VITE_REPORTS_API_URL=https://TU_ID.mockapi.io/api/v1/reports`.
3. Reinicia `ionic serve`.

El servicio centralizado implementa GET, POST, PUT y DELETE con timeout y errores HTTP explícitos. La geocodificación inversa usa OpenStreetMap Nominatim al capturar GPS; respeta sus políticas de uso y evita consultas masivas.

## Android / Capacitor
```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Tras cambios web, ejecuta `npm run build` y `npx cap sync android`. En Android, verifica los permisos de cámara y ubicación en el diálogo del sistema. Prueba cámara y GPS en un emulador compatible o dispositivo físico; el navegador puede no disponer de esos periféricos.

## Funciones incluidas
- Navegación Ionic por pestañas, menú lateral, lista de reportes, búsqueda, mapa y detalle.
- Formulario con validación, captura/selección de foto optimizada y GPS con precisión.
- Estado de red reactivo, persistencia local y cola de reportes para sincronización manual o al reconectar.
- API de reportes configurable y geocodificación inversa Nominatim.
- Toasts, carga y feedback táctil cuando el plugin está disponible.

## Estructura
- `src/models`: modelos TypeScript.
- `src/components`: componentes reutilizables.
- `src/pages`: pantallas.
- `src/services`: API, periféricos, conectividad y persistencia.
- `src/hooks`: estado compartido y lógica de reportes.
- `src/theme/variables.css`: tokens de color y estilos globales.

