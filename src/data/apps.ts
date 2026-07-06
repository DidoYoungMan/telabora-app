import telaboraImg from '@/assets/Gestion-Chantier.png';
import batidevisImg from '@/assets/Calcul-Avant.png';
import ubuhingaImg from '@/assets/Calcul-Structure.png';

export type AppId = 'telabora' | 'batidevis' | 'ubuhinga';

export interface AppDescriptor {
  id: AppId;
  nom: string;
  sousTitre: string;
  description: string;
  longDescription: string;
  image: string;
  couleur: string; // tailwind gradient classes
  badge: string;
  fonctionnalites: string[];
  entryPath: string; // path to enter the app once authenticated
  presentationPath: string; // marketing/presentation page
  requiresAuth: boolean;
}

export const APPS: AppDescriptor[] = [
  {
    id: 'telabora',
    nom: 'Gestion de Chantier',
    sousTitre: 'Gestion de Chantier',
    description:
      'Pilotez vos chantiers BTP au quotidien : stock, présences, journal, ordres et dépenses.',
    longDescription:
      "Telabora est la plateforme tout-en-un de pilotage de chantier pensée pour le marché africain.",
    image: telaboraImg,
    couleur: 'from-amber-500 to-orange-600',
    badge: 'Phare',
    fonctionnalites: [
      'Multi-rôles (maître d\'ouvrage, chef chantier, magasinier...)',
      'Stock avec confirmation à 3 niveaux',
      'Présences employés & engins (chronomètre live)',
      'Journal du chantier avec workflow validation',
      'Livre des ordres à double approbation',
      'Suivi des dépenses & exports PDF/Excel',
    ],
    entryPath: '/apps/telabora/coming-soon',
    presentationPath: '/apps/telabora/coming-soon',
    // presentationPath: '/apps/telabora',
    requiresAuth: true,
  },
   {
    id: 'ubuhinga',
    nom: 'Note de calcul',
    sousTitre: 'Calculs structurels',
    description:
      'Outils d\'ingénierie pour fondations, longrines et élévations selon les normes en vigueur.',
    longDescription:
      "Ubuhinga Structure regroupe les calculs essentiels d'ingénierie béton armé  ",
    image: ubuhingaImg,
    couleur: 'from-cyan-600 to-blue-700',
    badge: 'Pro',
    fonctionnalites: [
      'Descente de charges automatisée',
      'Dimensionnement fondations',
      'Calcul longrines & semelles',
      'Poteaux d\'élévation',
      'Conforme BAEL / Eurocode 2',
    ],
    entryPath: '/apps/ubuhinga/Home',
    presentationPath: '/apps/ubuhinga/Home',
    // presentationPath: '/apps/ubuhinga',
    requiresAuth: true,
  },
  {
    id: 'batidevis',
    nom: 'Avant métré ',
    sousTitre: 'Devis & estimations BTP',
    description:
      'Générez des devis professionnels pour vos projets de construction en quelques minutes.',
    longDescription:
      "BâtiDevis vous permet de chiffrer rapidement vos projets : matériaux, main d'œuvre, marges et taxes. ",
    image: batidevisImg,
    couleur: 'from-blue-500 to-indigo-600',
    badge: 'Nouveau',
    fonctionnalites: [
      'Bibliothèque de matériaux et prix',
      'Calculs automatiques par lot',
      'Marges, TVA, remises configurables',
      'Export PDF professionnel',
      'Historique et suivi des devis',
    ],
    entryPath: '/apps/batidevis/devis',
    presentationPath: '/apps/batidevis/devis',
    // presentationPath: '/apps/batidevis',
    requiresAuth: true,
  }
];

export const getApp = (id: AppId) => APPS.find((a) => a.id === id)!;