
import { useState } from 'react';

import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonTextarea,
  IonIcon,
  IonSpinner,
  useIonToast
} from '@ionic/react';

import {
  cameraOutline,
  locationOutline,
  checkmarkCircleOutline,
  chevronDownOutline,
  imagesOutline,
  refreshOutline
} from 'ionicons/icons';

import { useHistory } from 'react-router-dom';

import { useReportes } from '../hooks/useReportes';
import { PeripheralsService } from '../services/ServicioPerifericos';
import { ReportApiService } from '../services/ServicioApiReportes';

import {
  NewReport,
  ReportCategory,
  ReportPriority
} from '../models/Reporte';

interface NewReportPageProps {
  data: ReturnType<typeof useReportes>;
}

export default function NewReportPage({ data }: NewReportPageProps) {
  const [present] = useIonToast();
  const history = useHistory();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [category, setCategory] = useState<ReportCategory>('Bache');
  const [priority, setPriority] = useState<ReportPriority>('Media');

  const [openSelect, setOpenSelect] = useState<
    'categoria' | 'prioridad' | null
  >(null);

  const [photo, setPhoto] = useState<string>();

  const [position, setPosition] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  }>();

  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);

  const categories: ReportCategory[] = [
    'Bache',
    'Luminaria',
    'Microbasural',
    'Señalética',
    'Fuga de agua',
    'Otro'
  ];

  const priorities: ReportPriority[] = [
    'Baja',
    'Media',
    'Alta'
  ];

  const capture = async () => {
    try {
      const image = await PeripheralsService.tomarFotografia();
      setPhoto(image);
    } catch (e) {
      present({
        message: e instanceof Error ? e.message : 'No se pudo abrir la cámara.',
        duration: 2800,
        color: 'warning'
      });
    }
  };

  const selectPhoto = async () => {
    try {
      const image = await PeripheralsService.seleccionarFotografia();
      setPhoto(image);
    } catch (e) {
      present({
        message: e instanceof Error ? e.message : 'No se pudo seleccionar la fotografía.',
        duration: 2800,
        color: 'warning'
      });
    }
  };

  // Obtener ubicación GPS del dispositivo
  const locate = async () => {
    if (locating) return;

    setLocating(true);

    try {
      const pos = await PeripheralsService.getPosition();

      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      };

      setPosition(coords);
      setAddress('Coordenadas GPS obtenidas correctamente.');

      try {
        const location = await ReportApiService.reverseGeocode(
          coords.latitude,
          coords.longitude
        );

        if (location) {
          setAddress(location);
        }
      } catch {
        // Las coordenadas quedan guardadas aunque no se obtenga la dirección.
        setAddress('Dirección no disponible. Se guardarán las coordenadas GPS.');
      }

      present({
        message: 'Ubicación agregada correctamente.',
        duration: 2200,
        color: 'success'
      });

    } catch (e) {
      present({
        message: e instanceof Error
          ? e.message
          : 'No se pudo obtener la ubicación. Revisa los permisos GPS.',
        duration: 3500,
        color: 'warning'
      });
    } finally {
      setLocating(false);
    }
  };

  const save = async () => {
    if (!title.trim() || !description.trim()) {
      present({
        message: 'Completa el título y la descripción.',
        duration: 2200,
        color: 'warning'
      });
      return;
    }

    setBusy(true);

    try {
      const payload: NewReport = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        photo,
        ...position,
        address: address || undefined
      };

      await data.agregarReporte(payload);
      await PeripheralsService.confirm();

      present({
        message: 'Reporte guardado en el dispositivo.',
        duration: 2200,
        color: 'success',
        icon: checkmarkCircleOutline
      });

      setTitle('');
      setDescription('');
      setCategory('Bache');
      setPriority('Media');
      setPhoto(undefined);
      setPosition(undefined);
      setAddress('');
      setOpenSelect(null);

      history.replace('/tabs/reportes');

    } catch (e) {
      present({
        message: e instanceof Error
          ? e.message
          : 'No se pudo guardar el reporte.',
        duration: 3000,
        color: 'danger'
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonContent fullscreen>
      <div className="page-shell form-shell">

        <span className="eyebrow">NUEVA INCIDENCIA</span>

        <h1 className="page-title">Crear reporte</h1>

        <p className="page-subtitle">
          Cuéntanos qué sucede. La ubicación y una foto ayudan
          a resolverlo más rápido.
        </p>

        {/* 01 - Información general */}
        <div className="form-section">

          <div className="form-section-title">
            <span>01</span>
            <div>
              <h3>Información general</h3>
              <p>Describe la incidencia</p>
            </div>
          </div>

          <IonItem className="form-item form-item-full" lines="none">
            <IonLabel position="stacked">
              Título <b>*</b>
            </IonLabel>
            <IonInput
              className="form-input-full"
              value={title}
              onIonInput={e => setTitle(e.detail.value ?? '')}
              maxlength={90}
              placeholder="Ej. Luminaria apagada en la plaza"
            />
          </IonItem>

          <IonItem className="form-item form-item-full" lines="none">
            <IonLabel position="stacked">
              Descripción <b>*</b>
            </IonLabel>
            <IonTextarea
              className="form-input-full"
              value={description}
              onIonInput={e => setDescription(e.detail.value ?? '')}
              rows={4}
              maxlength={500}
              placeholder="Indica detalles y referencias del lugar..."
            />
          </IonItem>

          <div className="two-fields">

            <div className="custom-select">
              <label>Categoría</label>
              <button
                type="button"
                className={`custom-select-trigger ${
                  openSelect === 'categoria' ? 'select-open' : ''
                }`}
                aria-expanded={openSelect === 'categoria'}
                onClick={() => setOpenSelect(
                  openSelect === 'categoria' ? null : 'categoria'
                )}
              >
                <span>{category}</span>
                <IonIcon icon={chevronDownOutline} />
              </button>

              {openSelect === 'categoria' && (
                <div className="custom-select-options">
                  {categories.map(option => (
                    <button
                      type="button"
                      key={option}
                      className={category === option ? 'option-selected' : ''}
                      onClick={() => {
                        setCategory(option);
                        setOpenSelect(null);
                      }}
                    >
                      <span>{option}</span>
                      {category === option && (
                        <IonIcon icon={checkmarkCircleOutline} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="custom-select">
              <label>Prioridad</label>
              <button
                type="button"
                className={`custom-select-trigger ${
                  openSelect === 'prioridad' ? 'select-open' : ''
                }`}
                aria-expanded={openSelect === 'prioridad'}
                onClick={() => setOpenSelect(
                  openSelect === 'prioridad' ? null : 'prioridad'
                )}
              >
                <span>{priority}</span>
                <IonIcon icon={chevronDownOutline} />
              </button>

              {openSelect === 'prioridad' && (
                <div className="custom-select-options">
                  {priorities.map(option => (
                    <button
                      type="button"
                      key={option}
                      className={priority === option ? 'option-selected' : ''}
                      onClick={() => {
                        setPriority(option);
                        setOpenSelect(null);
                      }}
                    >
                      <span>{option}</span>
                      {priority === option && (
                        <IonIcon icon={checkmarkCircleOutline} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* 02 - Evidencia fotográfica */}
        <div className="form-section">

          <div className="form-section-title">
            <span>02</span>
            <div>
              <h3>Evidencia fotográfica</h3>
              <p>Adjunta una imagen de referencia</p>
            </div>
          </div>

          {photo ? (
            <div className="photo-preview-card">
              <img src={photo} alt="Fotografía de la incidencia" />

              <div className="photo-preview-info">
                <div>
                  <IonIcon icon={checkmarkCircleOutline} />
                  <strong>Fotografía agregada</strong>
                </div>
                <button type="button" onClick={() => setPhoto(undefined)}>
                  Quitar fotografía
                </button>
              </div>
            </div>
          ) : (
            <div className="photo-upload-card">

              <div className="photo-upload-icon">
                <IonIcon icon={cameraOutline} />
              </div>

              <h4>Agrega una fotografía</h4>

              <p>
                Captura la incidencia o selecciona una imagen
                desde tu galería.
              </p>

              <button
                type="button"
                className="photo-action-button"
                onClick={capture}
              >
                <IonIcon icon={cameraOutline} />
                Tomar fotografía
              </button>

              <button
                type="button"
                className="photo-gallery-button"
                onClick={selectPhoto}
              >
                <IonIcon icon={imagesOutline} />
                Elegir de galería
              </button>

              <small>La fotografía se adjuntará a tu reporte.</small>
            </div>
          )}

        </div>

        {/* 03 - Ubicación del incidente */}
        <div className="form-section">

          <div className="form-section-title">
            <span>03</span>
            <div>
              <h3>Ubicación del incidente</h3>
              <p>Obtén las coordenadas GPS</p>
            </div>
          </div>

          <div className={`location-box ${position ? 'location-success' : ''}`}>

            <div className="location-symbol">
              <IonIcon icon={locationOutline} />
            </div>

            <div className="location-copy">
              <strong>
                {position ? 'Ubicación registrada' : 'Ubicación pendiente'}
              </strong>

              {position ? (
                <>
                  <small>
                    Latitud: {position.latitude.toFixed(5)}
                  </small>
                  <small>
                    Longitud: {position.longitude.toFixed(5)}
                  </small>
                  <small>
                    Precisión aproximada: ±{Math.round(position.accuracy)} m
                  </small>
                  {address && <small className="location-address">{address}</small>}
                </>
              ) : (
                <small>
                  Presiona el botón para obtener la ubicación GPS del dispositivo.
                </small>
              )}
            </div>

          </div>

          <IonButton
            expand="block"
            className="location-button"
            onClick={locate}
            disabled={locating}
          >
            {locating ? (
              <>
                <IonSpinner name="crescent" slot="start" />
                Obteniendo ubicación...
              </>
            ) : (
              <>
                <IonIcon
                  slot="start"
                  icon={position ? refreshOutline : locationOutline}
                />
                {position ? 'Actualizar ubicación' : 'Obtener mi ubicación'}
              </>
            )}
          </IonButton>

        </div>

        {/* Guardar reporte */}
        <IonButton
          expand="block"
          className="submit-button"
          onClick={save}
          disabled={busy}
        >
          {busy ? (
            <>
              <IonSpinner name="crescent" />
              Guardando reporte...
            </>
          ) : (
            <>
              Guardar reporte
              <IonIcon slot="end" icon={checkmarkCircleOutline} />
            </>
          )}
        </IonButton>

        <p className="privacy-note">
          Tu reporte se guarda localmente y podrá sincronizarse
          cuando haya conexión.
        </p>

      </div>
    </IonContent>
  );
}
