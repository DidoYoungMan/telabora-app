export interface Quartier {}

export interface Commune {
  name: string;
  quartiers?: string[];
}

export interface Province {
  name: string;
  communes?: Commune[];
}

export interface State {
  name: string;
  provinces?: Province[];
}

export interface Country {
  code: string;
  name: string;
  flag: string;
  states?: State[];
}

/**
 * Données géographiques minimales — focus Afrique des Grands Lacs + quelques pays.
 * Étendre librement selon les besoins métier.
 */
export const COUNTRIES_DATA: Country[] = [
  {
    code: 'BI',
    name: 'Burundi',
    flag: '🇧🇮',
    states: [
      {
        name: 'Bujumbura Mairie',
        provinces: [
          {
            name: 'Bujumbura',
            communes: [
              { name: 'Mukaza', quartiers: ['Rohero', 'Asiatique', 'Buyenzi'] },
              { name: 'Ntahangwa', quartiers: ['Kamenge', 'Kinama', 'Cibitoke'] },
              { name: 'Muha', quartiers: ['Kanyosha', 'Musaga', 'Kinindo'] },
            ],
          },
        ],
      },
      {
        name: 'Gitega',
        provinces: [
          {
            name: 'Gitega',
            communes: [
              { name: 'Gitega', quartiers: ['Magarama', 'Yoba'] },
              { name: 'Giheta' },
            ],
          },
        ],
      },
      { name: 'Ngozi', provinces: [{ name: 'Ngozi', communes: [{ name: 'Ngozi' }] }] },
    ],
  },
  {
    code: 'RW',
    name: 'Rwanda',
    flag: '🇷🇼',
    states: [
      {
        name: 'Kigali',
        provinces: [
          {
            name: 'Kigali',
            communes: [
              { name: 'Nyarugenge', quartiers: ['Nyamirambo', 'Kiyovu'] },
              { name: 'Gasabo', quartiers: ['Kacyiru', 'Remera'] },
              { name: 'Kicukiro', quartiers: ['Niboye', 'Gatenga'] },
            ],
          },
        ],
      },
    ],
  },
  {
    code: 'CD',
    name: 'RD Congo',
    flag: '🇨🇩',
    states: [
      { name: 'Kinshasa', provinces: [{ name: 'Kinshasa', communes: [{ name: 'Gombe' }, { name: 'Limete' }] }] },
      { name: 'Sud-Kivu', provinces: [{ name: 'Sud-Kivu', communes: [{ name: 'Bukavu' }] }] },
    ],
  },
  { code: 'CI', name: "Côte d'Ivoire", flag: '🇨🇮' },
  { code: 'SN', name: 'Sénégal', flag: '🇸🇳' },
  { code: 'CM', name: 'Cameroun', flag: '🇨🇲' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'BE', name: 'Belgique', flag: '🇧🇪' },
];