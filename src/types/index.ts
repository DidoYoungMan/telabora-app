export type UserRole =
  | 'maitre_ouvrage'
  | 'associe'
  | 'surveillant_principal'
  | 'chef_projet'
  | 'surveillant_permanent'
  | 'chef_entreprise'
  | 'ingenieur_travaux'
  | 'chef_chantier'
  | 'magasinier'
  | 'pointeur'
  | 'fournisseur';

export type ChantierMode = 'fourniture_maindoeuvre' | 'fourniture_seule' | 'forfait';
export type ChantierStatut = 'actif' | 'suspendu' | 'termine';
export type StockType = 'entree_fournisseur' | 'entree_retour' | 'sortie';
export type StockStatut = 'en_attente' | 'partiellement_confirme' | 'confirme' | 'rejete';
export type Meteo = 'soleil' | 'nuageux' | 'pluie' | 'orage';
export type DepenseCategorie = 'equipement' | 'transport' | 'divers' | 'reparation' | 'autre';

export type Permission =
  | 'stock:create'
  | 'stock:confirm_qty'
  | 'stock:confirm_qual'
  | 'stock:view_prices'
  | 'stock:view_all'
  | 'presence:create'
  | 'presence:view'
  | 'journal:create'
  | 'journal:confirm'
  | 'journal:view'
  | 'ordre:create'
  | 'ordre:approve'
  | 'ordre:view'
  | 'depense:create'
  | 'depense:validate'
  | 'membres:manage'
  | 'commentaire:associe'
  | 'rapport:receive';

export interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  photo?: string;
  createdAt: string;
}

export interface ChantierMembre {
  userId: string;
  user?: User;
  role: UserRole;
  tachesSurveillance?: string[];
  dateAjout: string;
}

export interface Associe {
  userId: string;
  user?: User;
  fonction: string;
}

export interface Chantier {
  _id: string;
  nom: string;
  description?: string;
  adresse?: string;
  dateDebut?: string;
  dateFin?: string;
  mode: ChantierMode;
  idCode: string;
  inviteToken: string;
  createdBy: string;
  statut: ChantierStatut;
  membres: ChantierMembre[];
  associes: Associe[];
  rolesActifs: UserRole[];
  createdAt: string;
}

export interface StockEntry {
  _id: string;
  chantierId: string;
  date: string;
  type: StockType;
  materiau: string;
  unite: string;
  quantite: number;
  prixUnitaire?: number;
  prixTotal?: number;
  nomFournisseur?: string;
  nif?: string;
  adresse?: string;
  noFacture?: string;
  qualite?: string;
  provenance?: string;
  createdBy: string;
  statut: StockStatut;
  visibleMaitre: boolean;
}

export interface Notification {
  _id: string;
  titre: string;
  message: string;
  type: string;
  lue: boolean;
  chantierId?: string;
  lienAction?: string;
  createdAt: string;
}
