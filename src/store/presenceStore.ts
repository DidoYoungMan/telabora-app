import { create } from 'zustand';
import { fetchEntity, updateEntity } from './_helpers';

export interface Employe {
  _id: string;
  nomComplet: string;
  fonction: string;
  estPresent: boolean;
  heureArrivee?: string;
  heureDepart?: string;
  confirmeParBiometrie: boolean;
  salaireJournalier: number;
}

export interface Engin {
  _id: string;
  typeEngin: string;
  marque: string;
  plaque: string;
  heureDemarrage?: string;
  heureCloture?: string;
  dureeMinutes: number;
  salaireParHeure: number;
  total: number;
  statut: 'en_cours' | 'pause' | 'termine' | 'inactif';
}

export interface Presence {
  _id: string;
  chantierId: string;
  date: string;
  employes: Employe[];
  engins: Engin[];
  soumis: boolean;
  createdBy: string;
}

const MOCK_PRESENCES: Presence[] = [
  {
    _id: 'pres-1',
    chantierId: 'ch-1',
    date: '2025-06-25',
    soumis: false,
    createdBy: 'user-1',
    employes: [
      { _id: 'emp-1', nomComplet: 'Koné Ibrahim', fonction: 'Maçon', estPresent: true, heureArrivee: '07:00', confirmeParBiometrie: true, salaireJournalier: 5000 },
      { _id: 'emp-2', nomComplet: 'Traoré Moussa', fonction: 'Maçon', estPresent: true, heureArrivee: '07:15', confirmeParBiometrie: false, salaireJournalier: 5000 },
      { _id: 'emp-3', nomComplet: 'Bamba Seydou', fonction: 'Chauffeur', estPresent: false, confirmeParBiometrie: false, salaireJournalier: 7000 },
      { _id: 'emp-4', nomComplet: 'Ouattara Ali', fonction: 'Menuisier', estPresent: true, heureArrivee: '06:45', confirmeParBiometrie: true, salaireJournalier: 6000 },
      { _id: 'emp-5', nomComplet: 'Diabaté Lamine', fonction: 'Ferrailleur', estPresent: true, heureArrivee: '07:30', confirmeParBiometrie: false, salaireJournalier: 5500 },
    ],
    engins: [
      { _id: 'eng-1', typeEngin: 'Pelle mécanique', marque: 'CAT 320', plaque: 'AB-1234-CI', heureDemarrage: '07:00', dureeMinutes: 0, salaireParHeure: 25000, total: 0, statut: 'en_cours' },
      { _id: 'eng-2', typeEngin: 'Camion benne', marque: 'Mercedes Actros', plaque: 'CD-5678-CI', dureeMinutes: 480, salaireParHeure: 15000, total: 120000, statut: 'termine' },
    ],
  },
];

interface PresenceState {
  presences: Presence[];
  loading: boolean;
  loaded: boolean;
  loadPresences: () => Promise<void>;
  addEmploye: (presId: string, employe: Employe) => Promise<void>;
  addEngin: (presId: string, engin: Engin) => Promise<void>;
  togglePresence: (presId: string, empId: string) => Promise<void>;
  toggleBiometrie: (presId: string, empId: string) => Promise<void>;
  updateEnginStatut: (presId: string, engId: string, statut: Engin['statut']) => Promise<void>;
  soumettre: (presId: string) => Promise<void>;
}

const persist = async (presId: string, mutator: (p: Presence) => Presence, get: () => PresenceState, set: (s: Partial<PresenceState>) => void) => {
  const next = get().presences.map((p) => (p._id === presId ? mutator(p) : p));
  set({ presences: next });
  const updated = next.find((p) => p._id === presId);
  if (updated) {
    await updateEntity<Presence>('Presence', presId, updated as any);
  }
};

export const usePresenceStore = create<PresenceState>((set, get) => ({
  presences: [],
  loading: false,
  loaded: false,
  loadPresences: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<Presence>('Presence', MOCK_PRESENCES);
    set({ presences: rows, loading: false, loaded: true });
  },
  addEmploye: (presId, employe) =>
    persist(presId, (p) => ({ ...p, employes: [...p.employes, employe] }), get, set),
  addEngin: (presId, engin) =>
    persist(presId, (p) => ({ ...p, engins: [...p.engins, engin] }), get, set),
  togglePresence: (presId, empId) =>
    persist(presId, (p) => ({
      ...p,
      employes: p.employes.map((e) =>
        e._id === empId ? { ...e, estPresent: !e.estPresent, heureArrivee: !e.estPresent ? new Date().toTimeString().slice(0, 5) : undefined } : e,
      ),
    }), get, set),
  toggleBiometrie: (presId, empId) =>
    persist(presId, (p) => ({
      ...p,
      employes: p.employes.map((e) => (e._id === empId ? { ...e, confirmeParBiometrie: !e.confirmeParBiometrie } : e)),
    }), get, set),
  updateEnginStatut: (presId, engId, statut) =>
    persist(presId, (p) => ({
      ...p,
      engins: p.engins.map((e) => (e._id === engId ? { ...e, statut } : e)),
    }), get, set),
  soumettre: (presId) =>
    persist(presId, (p) => ({ ...p, soumis: true }), get, set),
}));
