import { create } from 'zustand';
import { fetchEntity, createEntity, updateEntity } from './_helpers';

export interface Approbation {
  userId: string;
  role: string;
  approuve: boolean;
  commentaire?: string;
  date: string;
}

export interface LivreOrdre {
  _id: string;
  chantierId: string;
  date: string;
  contenu: string;
  auteur: string;
  auteurNom: string;
  approbations: Approbation[];
  touteApprouvations: boolean;
  visibleMaitre: boolean;
}

const MOCK_ORDRES: LivreOrdre[] = [
  {
    _id: 'ord-1',
    chantierId: 'ch-1',
    date: '2025-06-20',
    contenu: 'Ordre de service n°1 : Démarrage des travaux de fondation conformément au plan architectural validé le 15/06/2025.',
    auteur: 'user-5',
    auteurNom: 'Ing. Konaté',
    approbations: [
      { userId: 'user-2', role: 'chef_chantier', approuve: true, commentaire: 'Conforme', date: '2025-06-20' },
      { userId: 'user-6', role: 'surveillant_permanent', approuve: true, commentaire: 'Approuvé', date: '2025-06-21' },
    ],
    touteApprouvations: true,
    visibleMaitre: true,
  },
  {
    _id: 'ord-2',
    chantierId: 'ch-1',
    date: '2025-06-24',
    contenu: 'Ordre de service n°2 : Modification de l\'armature des poteaux du 1er étage. Passer de HA10 à HA12 pour renforcement structural.',
    auteur: 'user-5',
    auteurNom: 'Ing. Konaté',
    approbations: [
      { userId: 'user-2', role: 'chef_chantier', approuve: true, commentaire: 'Noté et appliqué', date: '2025-06-24' },
    ],
    touteApprouvations: false,
    visibleMaitre: false,
  },
  {
    _id: 'ord-3',
    chantierId: 'ch-1',
    date: '2025-06-25',
    contenu: 'Ordre de service n°3 : Suspension temporaire des travaux de terrassement côté nord en attente de l\'étude géotechnique complémentaire.',
    auteur: 'user-5',
    auteurNom: 'Ing. Konaté',
    approbations: [],
    touteApprouvations: false,
    visibleMaitre: false,
  },
];

interface OrdreState {
  ordres: LivreOrdre[];
  loading: boolean;
  loaded: boolean;
  loadOrdres: () => Promise<void>;
  addOrdre: (ordre: LivreOrdre) => Promise<void>;
  approuver: (id: string, approbation: Approbation) => Promise<void>;
}

export const useOrdreStore = create<OrdreState>((set, get) => ({
  ordres: [],
  loading: false,
  loaded: false,
  loadOrdres: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<LivreOrdre>('LivreOrdre', MOCK_ORDRES);
    set({ ordres: rows, loading: false, loaded: true });
  },
  addOrdre: async (ordre) => {
    const saved = await createEntity<LivreOrdre>('LivreOrdre', ordre);
    set((s) => ({ ordres: [{ ...ordre, ...saved }, ...s.ordres] }));
  },
  approuver: async (id, approbation) => {
    const current = get().ordres.find((o) => o._id === id);
    if (!current) return;
    const approbations = [...current.approbations, approbation];
    const touteApprouvations = approbations.length >= 2 && approbations.every((a) => a.approuve);
    const patch = { approbations, touteApprouvations, visibleMaitre: touteApprouvations };
    await updateEntity<LivreOrdre>('LivreOrdre', id, patch as any);
    set((s) => ({
      ordres: s.ordres.map((o) => (o._id === id ? { ...o, ...patch } : o)),
    }));
  },
}));
