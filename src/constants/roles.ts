import { UserRole, Permission, ChantierMode } from '@/types';

export const ROLE_LABELS: Record<UserRole, string> = {
  maitre_ouvrage: "Maître d'ouvrage",
  associe: 'Associé',
  surveillant_principal: 'Surveillant Principal',
  chef_projet: 'Chef de Projet',
  surveillant_permanent: 'Surveillant Permanent',
  chef_entreprise: "Chef d'Entreprise",
  ingenieur_travaux: 'Ingénieur Travaux',
  chef_chantier: 'Chef de Chantier',
  magasinier: 'Magasinier',
  pointeur: 'Pointeur',
  fournisseur: 'Fournisseur',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  maitre_ouvrage: 'bg-primary text-primary-foreground',
  associe: 'bg-blue-500/15 text-blue-700 border border-blue-200',
  surveillant_principal: 'bg-purple-500/15 text-purple-700 border border-purple-200',
  chef_projet: 'bg-indigo-500/15 text-indigo-700 border border-indigo-200',
  surveillant_permanent: 'bg-violet-500/15 text-violet-700 border border-violet-200',
  chef_entreprise: 'bg-emerald-500/15 text-emerald-700 border border-emerald-200',
  ingenieur_travaux: 'bg-teal-500/15 text-teal-700 border border-teal-200',
  chef_chantier: 'bg-orange-500/15 text-orange-700 border border-orange-200',
  magasinier: 'bg-cyan-500/15 text-cyan-700 border border-cyan-200',
  pointeur: 'bg-slate-500/15 text-slate-700 border border-slate-200',
  fournisseur: 'bg-amber-500/15 text-amber-700 border border-amber-200',
};

export const PERMISSION_MAP: Record<Permission, UserRole[]> = {
  'stock:create': ['fournisseur'],
  'stock:confirm_qty': ['magasinier'],
  'stock:confirm_qual': ['chef_chantier', 'surveillant_permanent'],
  'stock:view_prices': ['maitre_ouvrage', 'associe', 'chef_entreprise', 'ingenieur_travaux'],
  'stock:view_all': ['maitre_ouvrage', 'chef_entreprise'],
  'presence:create': ['pointeur'],
  'presence:view': ['chef_chantier', 'ingenieur_travaux', 'surveillant_permanent', 'maitre_ouvrage'],
  'journal:create': ['chef_chantier'],
  'journal:confirm': ['surveillant_permanent'],
  'journal:view': ['maitre_ouvrage', 'associe', 'surveillant_principal', 'chef_projet', 'surveillant_permanent', 'chef_entreprise', 'ingenieur_travaux', 'chef_chantier', 'magasinier', 'pointeur', 'fournisseur'],
  'ordre:create': ['chef_projet'],
  'ordre:approve': ['chef_chantier', 'surveillant_permanent'],
  'ordre:view': ['maitre_ouvrage', 'associe', 'chef_projet'],
  'depense:create': ['chef_chantier', 'ingenieur_travaux'],
  'depense:validate': ['maitre_ouvrage'],
  'membres:manage': ['maitre_ouvrage'],
  'commentaire:associe': ['associe'],
  'rapport:receive': ['maitre_ouvrage', 'associe'],
};

export const ROLES_BY_MODE: Record<ChantierMode, UserRole[]> = {
  fourniture_maindoeuvre: [
    'maitre_ouvrage', 'associe', 'surveillant_principal', 'chef_projet',
    'surveillant_permanent', 'chef_chantier', 'magasinier', 'pointeur', 'fournisseur',
  ],
  fourniture_seule: [
    'maitre_ouvrage', 'associe', 'surveillant_principal', 'chef_projet',
    'surveillant_permanent', 'chef_entreprise', 'ingenieur_travaux',
    'chef_chantier', 'magasinier', 'pointeur', 'fournisseur',
  ],
  forfait: [
    'maitre_ouvrage', 'associe', 'surveillant_principal', 'chef_projet',
    'surveillant_permanent', 'chef_entreprise', 'ingenieur_travaux', 'chef_chantier',
  ],
};

export const MODE_LABELS: Record<ChantierMode, string> = {
  fourniture_maindoeuvre: "Fourniture + Main d'œuvre par le maître d'ouvrage",
  fourniture_seule: "Fourniture maître d'ouvrage + Main d'œuvre entrepreneur",
  forfait: 'Forfait total',
};
