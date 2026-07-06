import telaboraImg from '@/assets/app-telabora.jpg';
import batidevisImg from '@/assets/app-batidevis.jpg';
import ubuhingaImg from '@/assets/app-ubuhinga.jpg';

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
    nom: 'Telabora',
    sousTitre: 'Gestion de Chantier',
    description:
      'Pilotez vos chantiers BTP au quotidien : stock, présences, journal, ordres et dépenses.',
    longDescription:
      "Telabora est la plateforme tout-en-un de pilotage de chantier pensée pour le marché africain. Suivez le stock matériaux avec triple confirmation, gérez les présences employés et engins, tenez le journal de chantier, validez les ordres et maîtrisez les dépenses. Tout en français, en temps réel, multi-rôles.",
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
    presentationPath: '/apps/telabora',
    requiresAuth: true,
  },
  {
    id: 'batidevis',
    nom: 'BâtiDevis',
    sousTitre: 'Devis & estimations BTP',
    description:
      'Générez des devis professionnels pour vos projets de construction en quelques minutes.',
    longDescription:
      "BâtiDevis vous permet de chiffrer rapidement vos projets : matériaux, main d'œuvre, marges et taxes. Templates personnalisables, calculs automatiques par lot (fondation, longrine, élévation), export PDF prêt à envoyer au client.",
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
    entryPath: '/apps/batidevis/Dashboard',
    presentationPath: '/apps/batidevis',
    requiresAuth: true,
  },
  {
    id: 'ubuhinga',
    nom: 'Ubuhinga Structure',
    sousTitre: 'Calculs structurels',
    description:
      'Outils d\'ingénierie pour fondations, longrines et élévations selon les normes en vigueur.',
    longDescription:
      "Ubuhinga Structure regroupe les calculs essentiels d'ingénierie béton armé : descente de charges, dimensionnement de fondations, longrines et poteaux d'élévation. Conforme aux normes BAEL/Eurocode 2, avec rapport imprimable.",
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
    presentationPath: '/apps/ubuhinga',
    requiresAuth: true,
  },
];

export const getApp = (id: AppId) => APPS.find((a) => a.id === id)!;