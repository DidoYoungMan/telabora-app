import { Hammer, Paintbrush, Wrench, HardHat, GraduationCap, type LucideIcon } from 'lucide-react';

export interface AnnonceCategorie {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string; // tailwind classes for bg/text accents
}

export const CATEGORIES: AnnonceCategorie[] = [
  { id: 'gros_oeuvres',     label: 'Gros Œuvres',         icon: Hammer,       color: 'bg-amber-500/15 text-amber-600' },
  { id: 'seconds_oeuvres',  label: 'Seconds Œuvres',      icon: Paintbrush,   color: 'bg-blue-500/15 text-blue-600' },
  { id: 'appareils',        label: 'Appareils & Matériels', icon: Wrench,     color: 'bg-emerald-500/15 text-emerald-600' },
  { id: 'main_oeuvre',      label: "Main d'Œuvre",        icon: HardHat,      color: 'bg-rose-500/15 text-rose-600' },
  { id: 'formation',        label: 'Formation & Logiciel',icon: GraduationCap,color: 'bg-violet-500/15 text-violet-600' },
];

export const getCategorie = (id?: string) => CATEGORIES.find(c => c.id === id);

/** Coordonnées approximatives de quelques villes/communes clés. */
export const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  // Burundi
  'Mukaza':     { lat: -3.3869, lng: 29.3644 },
  'Ntahangwa':  { lat: -3.3531, lng: 29.3700 },
  'Muha':       { lat: -3.4150, lng: 29.3700 },
  'Bujumbura':  { lat: -3.3869, lng: 29.3644 },
  'Gitega':     { lat: -3.4271, lng: 29.9246 },
  'Giheta':     { lat: -3.4500, lng: 29.8500 },
  'Ngozi':      { lat: -2.9075, lng: 29.8306 },
  // Rwanda
  'Nyarugenge': { lat: -1.9706, lng: 30.0588 },
  'Gasabo':     { lat: -1.9286, lng: 30.1100 },
  'Kicukiro':   { lat: -1.9836, lng: 30.1116 },
  'Kigali':     { lat: -1.9441, lng: 30.0619 },
  // RDC
  'Gombe':      { lat: -4.3025, lng: 15.3043 },
  'Limete':     { lat: -4.3500, lng: 15.3500 },
  'Kinshasa':   { lat: -4.4419, lng: 15.2663 },
  'Bukavu':     { lat: -2.5083, lng: 28.8608 },
};

export const COUNTRY_COORDS: Record<string, { lat: number; lng: number }> = {
  BI: { lat: -3.3731, lng: 29.9189 },
  RW: { lat: -1.9403, lng: 29.8739 },
  CD: { lat: -4.0383, lng: 21.7587 },
  CI: { lat: 7.5400,  lng: -5.5471 },
  SN: { lat: 14.4974, lng: -14.4524 },
  CM: { lat: 7.3697,  lng: 12.3547 },
  FR: { lat: 46.2276, lng: 2.2137 },
  BE: { lat: 50.5039, lng: 4.4699 },
};

export function annonceCoords(a: { commune?: string; etat?: string; pays?: string }): { lat: number; lng: number } | null {
  if (a.commune && CITY_COORDS[a.commune]) return CITY_COORDS[a.commune];
  if (a.etat && CITY_COORDS[a.etat]) return CITY_COORDS[a.etat];
  if (a.pays && COUNTRY_COORDS[a.pays]) return COUNTRY_COORDS[a.pays];
  return null;
}

/** Distance (km) entre deux points (formule de Haversine). */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}