import ciment from '@/assets/sup-ciment.jpg';
import fer from '@/assets/sup-fer.jpg';
import sable from '@/assets/sup-sable.jpg';
import brique from '@/assets/sup-brique.jpg';

export interface Fournisseur {
  id: string;
  produit: string;
  fournisseur: string;
  ville: string;
  prix: string;
  image: string;
}

export const FOURNISSEURS: Fournisseur[] = [
  { id: 'f1', produit: 'Ciment CPA 42.5', fournisseur: 'CIMAF Côte d\'Ivoire', ville: 'Abidjan', prix: '4 800 FCFA / sac', image: ciment },
  { id: 'f2', produit: 'Fer à béton HA12', fournisseur: 'SOTACI', ville: 'Abidjan', prix: '650 FCFA / kg', image: fer },
  { id: 'f3', produit: 'Sable de mer lavé', fournisseur: 'Carrière SBTP', ville: 'Grand-Bassam', prix: '18 000 FCFA / m³', image: sable },
  { id: 'f4', produit: 'Brique creuse 15', fournisseur: 'Briqueterie de Bingerville', ville: 'Bingerville', prix: '180 FCFA / pièce', image: brique },
];

export interface BlogPost {
  id: string;
  titre: string;
  extrait: string;
  date: string;
  image: string;
  categorie: string;
}

import blog1 from '@/assets/blog-1.jpg';
import blog2 from '@/assets/blog-2.jpg';

export const BLOG_POSTS: BlogPost[] = [
  { id: 'b1', titre: 'Bien préparer son chantier en saison des pluies', extrait: 'Conseils pratiques pour anticiper et protéger vos ouvrages durant la saison humide.', date: '12 avr. 2026', image: blog1, categorie: 'Bonnes pratiques' },
  { id: 'b2', titre: 'Le marché du BTP en Afrique de l\'Ouest 2026', extrait: 'Analyse des tendances, des prix matériaux et des opportunités à venir.', date: '02 avr. 2026', image: blog2, categorie: 'Marché' },
];