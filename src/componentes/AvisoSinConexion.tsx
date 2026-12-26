import { IonIcon } from '@ionic/react';
import { cloudOfflineOutline } from 'ionicons/icons';

interface OfflineBannerProps {
  connected: boolean;
}

export default function OfflineBanner({ connected }: OfflineBannerProps) {
  if (connected) {
    return null;
  }

  return (
    <div className="offline-banner">
      <IonIcon icon={cloudOfflineOutline} />
      Sin conexión · Los reportes se guardarán en este dispositivo
    </div>
  );
}