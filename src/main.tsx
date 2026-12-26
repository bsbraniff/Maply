
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Estilos oficiales de Ionic
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

// Utilidades de Ionic
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';

// Variables y configuración general
import './theme/Variables.css';
import './theme/Global.css';

// Estructura y navegación
import './theme/componentes/Estructura.css';
import './theme/componentes/Encabezado.css';
import './theme/componentes/Navegacion.css';

// Pantallas y componentes
import './theme/componentes/Inicio.css';
import './theme/componentes/TarjetaReporte.css';
import './theme/componentes/InsigniaEstado.css';
import './theme/componentes/Reportes.css';
import './theme/componentes/AvisoSinConexion.css';
import './theme/componentes/Formularios.css';
import './theme/componentes/Mapa.css';
import './theme/componentes/Menu.css';
import './theme/componentes/DetalleReporte.css';

// Diseño adaptable
import './theme/componentes/Adaptable.css';

ReactDOM.createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
