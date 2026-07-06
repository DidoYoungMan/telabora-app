/**
 * Hydrate auto des stores au démarrage de l'app.
 * Évite de devoir appeler load... dans chaque page.
 */
import { useChantierStore } from './chantierStore';
import { useStockStore } from './stockStore';
import { useDepenseStore } from './depenseStore';
import { useJournalStore } from './journalStore';
import { useOrdreStore } from './ordreStore';
import { usePresenceStore } from './presenceStore';
import { useNotificationStore } from './notificationStore';
import { useAuthStore } from './authStore';
import { BACKEND_TO_USE } from '@/api/base44/config';

let started = false;
export function hydrateStores() {
  if (started || typeof window === 'undefined') return;
  started = true;
  // Rafraîchit la session si un token est présent (mode AXIOS)
  if (BACKEND_TO_USE === 'AXIOS' && localStorage.getItem('base44_access_token')) {
    void useAuthStore.getState().refreshMe();
  }
  // void useChantierStore.getState().loadChantiers();
  // void useStockStore.getState().loadEntries();
  // void useDepenseStore.getState().loadDepenses();
  // void useJournalStore.getState().loadEntries();
  // void useOrdreStore.getState().loadOrdres();
  // void usePresenceStore.getState().loadPresences();
  // void useNotificationStore.getState().loadNotifications();
}