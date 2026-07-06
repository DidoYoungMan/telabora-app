import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '@/types';
import { base44 } from '@/api/base44Client';
import { BACKEND_TO_USE } from '@/api/base44/config';

// Utilisateur de secours quand le backend n'est pas joignable (mode démo).
const MOCK_USER: User = {
  _id: 'user-1',
  nom: 'Diallo',
  prenom: 'Amadou',
  email: 'amadou@Telabora.app',
  telephone: '+225 07 00 00 00',
  createdAt: new Date().toISOString(),
};

/** Convertit un user backend (id, email, full_name, ...) vers le User local. */
function toLocalUser(raw: any): User {
  if (!raw) return MOCK_USER;
  const fullName: string = raw.full_name || raw.fullName || '';
  const [prenom, ...rest] = fullName.split(' ');
  return {
    _id: raw._id || raw.id || raw.email,
    email: raw.email,
    nom: raw.nom || rest.join(' ') || '',
    prenom: raw.prenom || prenom || '',
    telephone: raw.telephone || raw.phone || '',
    createdAt: raw.createdAt || new Date().toISOString(),
  } as User;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Partial<User> & { password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      login: async (email, password) => {
        set({ loading: true });
        try {
          const raw = await (base44.auth as any).login({ email, password });
          set({ user: toLocalUser(raw), isAuthenticated: true });
        } catch (err) {
          if (BACKEND_TO_USE === 'AXIOS') {
            console.warn('[auth] backend indisponible — login refusé', err);
            throw err;
          }
          // Mode BROWSER : login simulé
          set({ user: MOCK_USER, isAuthenticated: true });
        } finally {
          set({ loading: false });
        }
      },
      register: async (data) => {
        set({ loading: true });
        try {
          const fullName = `${data.prenom || ''} ${data.nom || ''}`.trim();
          const raw = await (base44.auth as any).register({
            email: data.email!,
            password: data.password,
            full_name: fullName,
          });
          set({ user: toLocalUser({ ...raw, telephone: data.telephone }), isAuthenticated: true });
        } catch (err) {
          if (BACKEND_TO_USE === 'AXIOS') {
            console.warn('[auth] backend indisponible — inscription refusée', err);
            throw err;
          }
          set({ user: { ...MOCK_USER, ...data } as User, isAuthenticated: true });
        } finally {
          set({ loading: false });
        }
      },
      logout: async () => {
        try { await (base44.auth as any).logout(); } catch {}
        set({ user: null, isAuthenticated: false });
      },
      refreshMe: async () => {
        try {
          const raw = await (base44.auth as any).me();
          if (raw) set({ user: toLocalUser(raw), isAuthenticated: true });
        } catch {
          // token invalide ou expiré : on déconnecte silencieusement en mode AXIOS
          if (BACKEND_TO_USE === 'AXIOS') set({ user: null, isAuthenticated: false });
        }
      },
    }),
    {
      name: 'Telabora_auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
);
