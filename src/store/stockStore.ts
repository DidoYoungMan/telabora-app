import { create } from 'zustand';
import { StockEntry, StockStatut } from '@/types';
import { fetchEntity, createEntity, updateEntity } from './_helpers';

const MOCK_STOCK: StockEntry[] = [
  {
    _id: 'stk-1',
    chantierId: 'ch-1',
    date: '2025-06-20',
    type: 'entree_fournisseur',
    materiau: 'Ciment CPA 45',
    unite: 'sac',
    quantite: 200,
    prixUnitaire: 5500,
    prixTotal: 1100000,
    nomFournisseur: 'CIMAF',
    nif: 'CI-2025-8832',
    adresse: 'Zone Industrielle Yopougon',
    noFacture: 'FA-2025-0042',
    qualite: 'Grade A',
    provenance: 'Côte d\'Ivoire',
    createdBy: 'user-4',
    statut: 'confirme',
    visibleMaitre: true,
  },
  {
    _id: 'stk-2',
    chantierId: 'ch-1',
    date: '2025-06-22',
    type: 'entree_fournisseur',
    materiau: 'Fer à béton HA 12',
    unite: 'longueur',
    quantite: 500,
    prixUnitaire: 3200,
    prixTotal: 1600000,
    nomFournisseur: 'Quincaillerie Moderne',
    nif: 'CI-2025-1204',
    adresse: 'Adjamé, Abidjan',
    noFacture: 'FA-2025-0089',
    qualite: 'HA 12mm',
    provenance: 'Turquie',
    createdBy: 'user-4',
    statut: 'en_attente',
    visibleMaitre: false,
  },
  {
    _id: 'stk-3',
    chantierId: 'ch-1',
    date: '2025-06-23',
    type: 'sortie',
    materiau: 'Ciment CPA 45',
    unite: 'sac',
    quantite: 50,
    createdBy: 'user-3',
    statut: 'confirme',
    visibleMaitre: true,
  },
  {
    _id: 'stk-4',
    chantierId: 'ch-1',
    date: '2025-06-25',
    type: 'entree_fournisseur',
    materiau: 'Sable fin',
    unite: 'm³',
    quantite: 30,
    prixUnitaire: 15000,
    prixTotal: 450000,
    nomFournisseur: 'Carrière du Sud',
    nif: 'CI-2025-5521',
    adresse: 'Grand-Bassam',
    noFacture: 'FA-2025-0102',
    qualite: 'Fin lavé',
    provenance: 'Grand-Bassam',
    createdBy: 'user-4',
    statut: 'partiellement_confirme',
    visibleMaitre: false,
  },
];

interface StockState {
  entries: StockEntry[];
  loading: boolean;
  loaded: boolean;
  loadEntries: () => Promise<void>;
  addEntry: (entry: StockEntry) => Promise<void>;
  updateStatut: (id: string, statut: StockStatut) => Promise<void>;
}

export const useStockStore = create<StockState>((set, get) => ({
  entries: [],
  loading: false,
  loaded: false,
  loadEntries: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true });
    const rows = await fetchEntity<StockEntry>('StockEntry', MOCK_STOCK);
    set({ entries: rows, loading: false, loaded: true });
  },
  addEntry: async (entry) => {
    const saved = await createEntity<StockEntry>('StockEntry', entry);
    set((s) => ({ entries: [...s.entries, { ...entry, ...saved }] }));
  },
  updateStatut: async (id, statut) => {
    const patch = { statut, visibleMaitre: statut === 'confirme' };
    await updateEntity<StockEntry>('StockEntry', id, patch as any);
    set((s) => ({
      entries: s.entries.map((e) => (e._id === id ? { ...e, ...patch } : e)),
    }));
  },
}));
