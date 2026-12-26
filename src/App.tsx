
import { useMemo } from 'react';

import {
  IonApp,
  IonContent,
  IonHeader,
  IonMenu,
  IonMenuButton,
  IonPage,
  IonRouterOutlet,
  IonSplitPane,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonTitle,
  IonToolbar,
  IonIcon,
  IonLabel,
  IonList,
  IonItem,
  IonBadge
} from '@ionic/react';

import { IonReactRouter } from '@ionic/react-router';

import {
  Redirect,
  Route,
  useLocation,
  useHistory
} from 'react-router-dom';

import {
  homeOutline,
  documentTextOutline,
  addCircleOutline,
  mapOutline,
  menuOutline,
  syncOutline, 
  informationCircleOutline,
  cloudOutline
} from 'ionicons/icons';

// Pantallas de la aplicación
import Home from './pages/Home';
import Reports from './pages/Reportes';
import NewReportPage from './pages/PaginaNuevoReporte';
import MapPage from './pages/MapPage';
import ReportDetail from './pages/DetalleReporte';

// Componentes reutilizables
import OfflineBanner from './componentes/AvisoSinConexion';

// Hook principal para gestionar los reportes
import { useReportes } from './hooks/useReportes';

// Estructura principal de navegación
function Shell() {
  const data = useReportes();

  const location = useLocation();
  const history = useHistory();

  // Determinar el título según la pantalla actual
  const pageTitle = useMemo(() => {
    if (location.pathname.includes('reportes')) {
      return 'Reportes';
    }

    if (location.pathname.includes('nuevo')) {
      return 'Nuevo reporte';
    }

    if (location.pathname.includes('mapa')) {
      return 'Mapa';
    }

    if (location.pathname.includes('/reporte/')) {
      return 'Detalle';
    }

    return 'Maply';
  }, [location.pathname]);

  // Sincronizar los reportes pendientes
  const handleSync = async () => {
    try {
      await data.sincronizar();

      window.alert('Sincronización finalizada.');

    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : 'Error de sincronización.'
      );
    }
  };

  return (
    <IonSplitPane
      contentId="main-content"
      when="lg"
    >
      {/* Menú lateral */}
      <IonMenu
        contentId="main-content"
        type="overlay"
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>Maply</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent>
          <div className="menu-profile">
            <div className="brand-mark">M</div>

            <div>
              <strong>Maply</strong>
              <small>Gestión urbana ciudadana</small>
            </div>
          </div>

          <IonList lines="none">

            <IonItem
              button
              routerLink="/tabs/inicio"
              routerDirection="root"
            >
              <IonIcon
                slot="start"
                icon={homeOutline}
              />
              <IonLabel>Inicio</IonLabel>
            </IonItem>

            <IonItem
              button
              routerLink="/tabs/reportes"
              routerDirection="root"
            >
              <IonIcon
                slot="start"
                icon={documentTextOutline}
              />
              <IonLabel>Todos los reportes</IonLabel>

              <IonBadge slot="end">
                {data.estadisticas.total}
              </IonBadge>
            </IonItem>

            <IonItem
              button
              routerLink="/tabs/nuevo"
              routerDirection="root"
            >
              <IonIcon
                slot="start"
                icon={addCircleOutline}
              />
              <IonLabel>Crear incidencia</IonLabel>
            </IonItem>

            <IonItem
              button
              routerLink="/tabs/mapa"
              routerDirection="root"
            >
              <IonIcon
                slot="start"
                icon={mapOutline}
              />
              <IonLabel>Mapa</IonLabel>
            </IonItem>

            <IonItem
              button
              onClick={() => void handleSync()}
            >
              <IonIcon
                slot="start"
                icon={syncOutline}
              />
              <IonLabel>Sincronizar ahora</IonLabel>
            </IonItem>

            <IonItem>
              <IonIcon
                slot="start"
                icon={cloudOutline}
              />

              <IonLabel>Conectividad</IonLabel>

              <IonBadge
                slot="end"
                color={data.conectado ? 'success' : 'warning'}
              >
                {data.conectado ? 'Online' : 'Offline'}
              </IonBadge>
            </IonItem>

            <IonItem>
              <IonIcon
                slot="start"
                icon={informationCircleOutline}
              />

              <IonLabel>Maply · v1.0</IonLabel>
            </IonItem>

          </IonList>
        </IonContent>
      </IonMenu>

      {/* Contenido principal */}
      <IonPage id="main-content">

        {/* Encabezado */}
        <IonHeader className="app-header">
          <IonToolbar>

            <IonMenuButton slot="start">
              <IonIcon icon={menuOutline} />
            </IonMenuButton>

            <IonTitle>
              {pageTitle}
            </IonTitle>

            <div
              slot="end"
              className={`connection-indicator ${
                data.conectado ? 'is-online' : 'is-offline'
              }`}
            >
              <span />
              {data.conectado ? 'Online' : 'Offline'}
            </div>

          </IonToolbar>
        </IonHeader>

        {/* Aviso cuando no existe conexión */}
        <OfflineBanner connected={data.conectado} />

        {/* Navegación y pantallas */}
        <IonTabs>

          <IonRouterOutlet>

            <Route exact path="/tabs/inicio">
              <Home data={data} />
            </Route>

            <Route exact path="/tabs/reportes">
              <Reports data={data} />
            </Route>

            <Route exact path="/tabs/nuevo">
              <NewReportPage data={data} />
            </Route>

            <Route exact path="/tabs/mapa">
              <MapPage data={data} />
            </Route>

            <Route exact path="/reporte/:id">
              <ReportDetail data={data} />
            </Route>

            <Route exact path="/">
              <Redirect to="/tabs/inicio" />
            </Route>

          </IonRouterOutlet>

          {/* Barra de navegación inferior */}
          <IonTabBar slot="bottom">

            <IonTabButton
              tab="inicio"
              href="/tabs/inicio"
            >
              <IonIcon icon={homeOutline} />
              <IonLabel>Inicio</IonLabel>
            </IonTabButton>

            <IonTabButton
              tab="reportes"
              href="/tabs/reportes"
            >
              <IonIcon icon={documentTextOutline} />
              <IonLabel>Reportes</IonLabel>
            </IonTabButton>

            <IonTabButton
              tab="nuevo"
              href="/tabs/nuevo"
            >
              <IonIcon icon={addCircleOutline} />
              <IonLabel>Nuevo</IonLabel>
            </IonTabButton>

            <IonTabButton
              tab="mapa"
              href="/tabs/mapa"
            >
              <IonIcon icon={mapOutline} />
              <IonLabel>Mapa</IonLabel>
            </IonTabButton>

          </IonTabBar>

        </IonTabs>
      </IonPage>
    </IonSplitPane>
  );
}

// Componente principal de la aplicación
export default function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <Shell />
      </IonReactRouter>
    </IonApp>
  );
}
