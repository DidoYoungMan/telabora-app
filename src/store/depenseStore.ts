import { create } from 'zustand';
import { DepenseCategorie } from '@/types';
import { fetchEntity, createEntity, updateEntity } from './_helpers';

export interface Depense {
  _id: string;
  chantierId: string;
  date: string;
  description: string;
  categorie: DepenseCategorie;
  montant: number;
  justificatifUrl?: string;
  createdBy: string;
  valide: boolean;
  validatePar?: string;
}

const MOCK_DEPENSES: Depense[] = [
  { _id: 'dep-1', chantierId: 'ch-1', date: '2025-06-20', description: 'Location groupe électrogène', categorie: 'equipement', montant: 150000, createdBy: 'user-2', valide: true, validatePar: 'user-1' },
  { _id: 'dep-2', chantierId: 'ch-1', date: '2025-06-22', description: 'Transport matériaux vers chantier', categorie: 'transport', montant: 75000, createdBy: 'user-2', valide: false },
  { _id: 'dep-3', chantierId: 'ch-1', date: '2025-06-24', description: 'Réparation bétonnière', categorie: 'reparation', montant: 45000, createdBy: 'user-2', valide: true, validatePar: 'user-1' },
  { _id: 'dep-4', chantierId: 'ch-1', date: '2025-06-25', description: 'Achat EPI ouvriers', categorie: 'divers', montant: 120000, createdBy: 'user-2', valide: false },
];

interface DepenseState {
  depenses: Depense[];
  loading: boolean;
  loaded: boolean;
  loadDepenses: () => Promise<void>;
  addDepense: (d: Depense) => Promise<void>;
  valider: (id: string, userId: string) => Promise<void>;
}

export const useDepenseStore = create<DepenseState>((set, get) => ({
  depenses: [],
  loading: false,
  loaded: false,
  loadDepenses: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<Depense>('Depense', MOCK_DEPENSES);
    set({ depenses: rows, loading: false, loaded: true });
  },
  addDepense: async (d) => {
    const saved = await createEntity<Depense>('Depense', d);
    set((s) => ({ depenses: [{ ...d, ...saved }, ...s.depenses] }));
  },
  valider: async (id, userId) => {
    const patch = { valide: true, validatePar: userId };
    await updateEntity<Depense>('Depense', id, patch as any);
    set((s) => ({
      depenses: s.depenses.map((d) => (d._id === id ? { ...d, ...patch } : d)),
    }));
  },
}));
