import { create } from 'zustand';
import { Meteo } from '@/types';
import { fetchEntity, createEntity, updateEntity } from './_helpers';

export type JournalStatut = 'brouillon' | 'soumis' | 'confirme' | 'modification_demandee';

export interface JournalEntry {
  _id: string;
  chantierId: string;
  date: string;
  contenu: string;
  meteo: Meteo;
  avancement: number;
  createdBy: string;
  statut: JournalStatut;
  confirmationSurveillant?: {
    confirme: boolean;
    commentaire?: string;
    date: string;
    demandeModification: boolean;
    motifModification?: string;
  };
  transmisAuMaitre: boolean;
}

const MOCK_JOURNAL: JournalEntry[] = [
  {
    _id: 'jrn-1',
    chantierId: 'ch-1',
    date: '2025-06-24',
    contenu: 'Coulage de la dalle du RDC terminé. Ferraillage du 1er étage en cours. 3 équipes de maçons mobilisées.',
    meteo: 'soleil',
    avancement: 35,
    createdBy: 'user-2',
    statut: 'confirme',
    confirmationSurveillant: { confirme: true, commentaire: 'Bon avancement', date: '2025-06-24', demandeModification: false },
    transmisAuMaitre: true,
  },
  {
    _id: 'jrn-2',
    chantierId: 'ch-1',
    date: '2025-06-25',
    contenu: 'Ferraillage poteaux 1er étage. Livraison de ciment réceptionnée. Retard chauffeur camion benne.',
    meteo: 'nuageux',
    avancement: 38,
    createdBy: 'user-2',
    statut: 'soumis',
    transmisAuMaitre: false,
  },
  {
    _id: 'jrn-3',
    chantierId: 'ch-1',
    date: '2025-06-23',
    contenu: 'Travaux de fondation terminés. Préparation du coffrage pour la dalle RDC.',
    meteo: 'pluie',
    avancement: 30,
    createdBy: 'user-2',
    statut: 'modification_demandee',
    confirmationSurveillant: { confirme: false, commentaire: '', date: '2025-06-23', demandeModification: true, motifModification: 'Veuillez préciser le nombre de m³ de béton utilisé.' },
    transmisAuMaitre: false,
  },
];

interface JournalState {
  entries: JournalEntry[];
  loading: boolean;
  loaded: boolean;
  loadEntries: () => Promise<void>;
  addEntry: (entry: JournalEntry) => Promise<void>;
  updateStatut: (id: string, statut: JournalStatut) => Promise<void>;
  confirmer: (id: string, confirme: boolean, commentaire?: string, motif?: string) => Promise<void>;
}

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  loading: false,
  loaded: false,
  loadEntries: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<JournalEntry>('JournalEntry', MOCK_JOURNAL);
    set({ entries: rows, loading: false, loaded: true });
  },
  addEntry: async (entry) => {
    const saved = await createEntity<JournalEntry>('JournalEntry', entry);
    set((s) => ({ entries: [{ ...entry, ...saved }, ...s.entries] }));
  },
  updateStatut: async (id, statut) => {
    const patch = { statut, transmisAuMaitre: statut === 'confirme' };
    await updateEntity<JournalEntry>('JournalEntry', id, patch as any);
    set((s) => ({ entries: s.entries.map((e) => (e._id === id ? { ...e, ...patch } : e)) }));
  },
  confirmer: async (id, confirme, commentaire, motif) => {
    const patch = {
      statut: (confirme ? 'confirme' : 'modification_demandee') as JournalStatut,
      transmisAuMaitre: confirme,
      confirmationSurveillant: {
        confirme,
        commentaire,
        date: new Date().toISOString(),
        demandeModification: !confirme,
        motifModification: motif,
      },
    };
    await updateEntity<JournalEntry>('JournalEntry', id, patch as any);
    set((s) => ({ entries: s.entries.map((e) => (e._id === id ? { ...e, ...patch } : e)) }));
  },
}));
