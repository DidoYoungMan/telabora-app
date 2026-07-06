import { create } from 'zustand';
import { Notification } from '@/types';
import { fetchEntity, updateEntity } from './_helpers';

const MOCK_NOTIFS: Notification[] = [
  { _id: 'n-1', titre: 'Nouvelle livraison', message: 'CIMAF a livré 200 sacs de Ciment CPA 45', type: 'stock_nouvelle_entree', lue: false, chantierId: 'ch-1', lienAction: '/chantiers/ch-1/stock', createdAt: '2025-06-25T10:30:00Z' },
  { _id: 'n-2', titre: 'Confirmation requise', message: 'Confirmez la qualité du Fer à béton HA 12', type: 'stock_confirmation_requise_qual', lue: false, chantierId: 'ch-1', lienAction: '/chantiers/ch-1/stock', createdAt: '2025-06-25T09:15:00Z' },
  { _id: 'n-3', titre: 'Journal soumis', message: 'Le chef de chantier a soumis le journal du 25/06', type: 'journal_soumis', lue: true, chantierId: 'ch-1', lienAction: '/chantiers/ch-1/journal', createdAt: '2025-06-25T08:00:00Z' },
  { _id: 'n-4', titre: 'Nouvel ordre', message: 'Ordre de service n°3 en attente d\'approbation', type: 'ordre_cree', lue: false, chantierId: 'ch-1', lienAction: '/chantiers/ch-1/ordres', createdAt: '2025-06-25T07:00:00Z' },
];

interface NotifState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  loaded: boolean;
  loadNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export const useNotificationStore = create<NotifState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  loaded: false,
  loadNotifications: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<Notification>('Notification', MOCK_NOTIFS);
    set({ notifications: rows, unreadCount: rows.filter((n) => !n.lue).length, loading: false, loaded: true });
  },
  markAsRead: async (id) => {
    await updateEntity<Notification>('Notification', id, { lue: true } as any);
    set((s) => {
      const notifications = s.notifications.map((n) => (n._id === id ? { ...n, lue: true } : n));
      return { notifications, unreadCount: notifications.filter((n) => !n.lue).length };
    });
  },
  markAllRead: async () => {
    const ids = get().notifications.filter((n) => !n.lue).map((n) => n._id);
    await Promise.all(ids.map((id) => updateEntity<Notification>('Notification', id, { lue: true } as any)));
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, lue: true })),
      unreadCount: 0,
    }));
  },
}));
