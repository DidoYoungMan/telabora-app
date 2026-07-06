import { create } from 'zustand';
import { Chantier } from '@/types';
import { fetchEntity, createEntity } from './_helpers';

const MOCK_CHANTIERS: Chantier[] = [
  {
    _id: 'ch-1',
    nom: 'Résidence Les Palmiers',
    description: 'Construction résidentielle R+5 à Cocody',
    adresse: 'Cocody Riviera, Abidjan',
    dateDebut: '2025-03-01',
    dateFin: '2026-06-30',
    mode: 'fourniture_maindoeuvre',
    idCode: 'WB3K9X2P',
    inviteToken: 'tok-abc123',
    createdBy: 'user-1',
    statut: 'actif',
    membres: [
      { userId: 'user-1', role: 'maitre_ouvrage', dateAjout: '2025-03-01' },
      { userId: 'user-2', role: 'chef_chantier', dateAjout: '2025-03-05' },
      { userId: 'user-3', role: 'magasinier', dateAjout: '2025-03-05' },
    ],
    associes: [],
    rolesActifs: ['maitre_ouvrage', 'chef_chantier', 'magasinier', 'pointeur', 'fournisseur', 'surveillant_permanent'],
    createdAt: '2025-03-01',
  },
  {
    _id: 'ch-2',
    nom: 'École Primaire Kaloum',
    description: 'Construction école 12 salles de classe',
    adresse: 'Kaloum, Conakry',
    dateDebut: '2025-06-15',
    dateFin: '2026-02-28',
    mode: 'forfait',
    idCode: 'WB7M4T8N',
    inviteToken: 'tok-def456',
    createdBy: 'user-1',
    statut: 'actif',
    membres: [
      { userId: 'user-1', role: 'maitre_ouvrage', dateAjout: '2025-06-15' },
    ],
    associes: [],
    rolesActifs: ['maitre_ouvrage', 'chef_projet', 'surveillant_permanent', 'chef_chantier'],
    createdAt: '2025-06-15',
  },
];

interface ChantierState {
  chantiers: Chantier[];
  activeChantier: Chantier | null;
  loading: boolean;
  loaded: boolean;
  loadChantiers: () => Promise<void>;
  setActiveChantier: (chantier: Chantier | null) => void;
  addChantier: (chantier: Chantier) => Promise<void>;
}

export const useChantierStore = create<ChantierState>((set, get) => ({
  chantiers: [],
  activeChantier: null,
  loading: false,
  loaded: false,
  loadChantiers: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<Chantier>('Chantier', MOCK_CHANTIERS);
    set({ chantiers: rows, activeChantier: rows[0] || null, loading: false, loaded: true });
  },
  setActiveChantier: (chantier) => set({ activeChantier: chantier }),
  addChantier: async (chantier) => {
    const saved = await createEntity<Chantier>('Chantier', chantier);
    set((state) => ({ chantiers: [...state.chantiers, { ...chantier, ...saved }] }));
  },
}));
