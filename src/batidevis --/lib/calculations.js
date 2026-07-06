// Utility functions for construction calculations

export function round2(val) {
  return Math.round(val * 100) / 100;
}

export function round3(val) {
  return Math.round(val * 1000) / 1000;
}

// Semelle Isolée calculations
export function calcSemelleIsolee({ baseCote1, baseCote2, baseHauteur, futCote1, futCote2, futHauteur, dosage }) {
  const volumeBase = (baseCote1 * baseCote2 * baseHauteur);
  const volumeFut = (futCote1 * futCote2 * futHauteur);
  const volumeTotal = volumeBase + volumeFut;
  const ciment = (volumeTotal * dosage) / 50;
  const sable = volumeTotal * 0.4;
  const gravier = volumeTotal * 0.8;
  return { volumeBase: round3(volumeBase), volumeFut: round3(volumeFut), volumeTotal: round3(volumeTotal), ciment: round2(ciment), sable: round3(sable), gravier: round3(gravier) };
}

// Semelle Filante calculations
export function calcSemelleFilante({ longueur, base, hauteur, poutreLongueur, poutreBase, poutreHauteur, dosage }) {
  const volumeSemelle = longueur * base * hauteur;
  const volumePoutre = poutreLongueur * poutreBase * poutreHauteur;
  const volumeTotal = volumeSemelle + volumePoutre;
  const ciment = (volumeTotal * dosage) / 50;
  const sable = volumeTotal * 0.4;
  const gravier = volumeTotal * 0.8;
  return { volumeSemelle: round3(volumeSemelle), volumePoutre: round3(volumePoutre), volumeTotal: round3(volumeTotal), ciment: round2(ciment), sable: round3(sable), gravier: round3(gravier) };
}

// Fondation Filante calculations
export function calcFondationFilante({ type, longueur, epaisseurCm, hauteurCm, dosage, blocLongueur, blocLargeur, blocHauteur }) {
  const epaisseur = epaisseurCm / 100;
  const hauteur = hauteurCm / 100;
  const volumeTotal = longueur * epaisseur * hauteur;

  if (type === 'moellons') {
    const volumeMoellon = volumeTotal;
    const sable = round3(volumeTotal * 0.35 * 0.4);
    const gravier = round3(volumeTotal * 0.35 * 0.8);
    const ciment = round2((volumeTotal * 0.35 * dosage) / 50);
    return { volumeTotal: round3(volumeTotal), volumeMoellon: round3(volumeMoellon), sable, gravier, ciment };
  } else {
    // briques ou blocs
    const volumeBloc = (blocLongueur / 100) * (blocLargeur / 100) * (blocHauteur / 100);
    const nombreBlocs = volumeBloc > 0 ? Math.ceil((volumeTotal * 0.75) / volumeBloc) : 0;
    const sable = round3(volumeTotal * 0.25 * 1.2);
    const ciment = round2((volumeTotal * 0.25 * dosage) / 50);
    return { volumeTotal: round3(volumeTotal), volumeBloc: round3(volumeBloc), nombreBlocs, sable, ciment };
  }
}

// Longrine / Chaînage inférieur
export function calcLongrine({ longueur, hauteur, epaisseur, dosage, plancheLongueur, plancheLargeur, aciers, espacement, percheLength = 4 }) {
  const volume = longueur * hauteur * epaisseur;
  const ciment = round2((volume * dosage) / 50);
  const sable = round3(volume * 0.4);
  const gravier = round3(volume * 0.8);
  
  // Planches
  const surfacePlanche = plancheLongueur * plancheLargeur;
  const surfaceCoffrage = longueur * hauteur * 2 * 1.15;
  const planches = surfacePlanche > 0 ? Math.ceil(surfaceCoffrage / surfacePlanche) : 0;

  // Perches
  const perches = percheLength > 0 ? Math.ceil(longueur * 2 * 1.5 / percheLength) : 0;

  // Clous
  const clous = Math.ceil(surfaceCoffrage / 8);
  
  // Aciers longitudinaux
  const aciersResult = aciers.map(a => ({
    section: a.section,
    nombre: a.nombre,
    barres: Math.ceil((a.nombre * longueur * 1.15) / 12)
  }));
  
  // Cadres/épingles
  const cadres = espacement > 0 ? Math.ceil(longueur / espacement) : 0;

  return { volume: round3(volume), ciment, sable, gravier, planches, perches, clous, aciersResult, cadres };
}

// Elevation du mur
export function calcElevationMur({ longueurMur, hauteurMur, epaisseurMur, pignons, ouvertures, typeMateriau, dosage, blocLongueur, blocLargeur, blocHauteur }) {
  const surfaceMur = longueurMur * hauteurMur;
  const surfacePignons = pignons.reduce((sum, p) => sum + (p.nombre * 0.5 * p.base * p.hauteur), 0);
  const surfaceOuvertures = ouvertures.reduce((sum, o) => sum + (o.nombre * o.longueur * o.hauteur), 0);
  const surfaceNette = surfaceMur + surfacePignons - surfaceOuvertures;
  const volume = surfaceNette * epaisseurMur;
  const volumeBloc = (blocLongueur / 100) * (blocLargeur / 100) * (blocHauteur / 100);

  const base = { surfaceMur: round2(surfaceMur), surfacePignons: round2(surfacePignons), surfaceOuvertures: round2(surfaceOuvertures), surfaceNette: round2(surfaceNette), volume: round3(volume) };

  if (typeMateriau === 'brique_cuite') {
    // 75% maçonnerie, 25% mortier
    const nombreBriques = volumeBloc > 0 ? Math.ceil((volume * 0.75) / volumeBloc) : 0;
    const sable = round3(volume * 0.25 * 1.15);
    const ciment = round2((volume * 0.25 * dosage) / 50);
    return { ...base, nombreBriques, sable, ciment };
  } else if (typeMateriau === 'brique_adobe') {
    // 85% maçonnerie, 15% mortier
    const nombreBriques = volumeBloc > 0 ? Math.ceil((volume * 0.85) / volumeBloc) : 0;
    const sable = round3(volume * 0.15 * 1.15);
    const ciment = round2((volume * 0.15 * dosage) / 50);
    return { ...base, nombreBriques, sable, ciment };
  } else {
    // bloc: 85% maçonnerie, 15% mortier
    const nombreBlocs = volumeBloc > 0 ? Math.ceil((volume * 0.85) / volumeBloc) : 0;
    const sable = round3(volume * 0.15 * 1.15);
    const ciment = round2((volume * 0.15 * dosage) / 50);
    return { ...base, nombreBlocs, sable, ciment };
  }
}

// Charpente
export function calcCharpente({ surfaceBatiment, petiteCote, hauteurPoincon, debord, pente, modePente, toleLongueur, toleLargeur }) {
  let adjacent, oppose, pct;
  if (modePente === 'pourcentage') {
    // pente en % → tan(angle) = pente/100, adj = (petiteCote/2 + debord), opp = adj * pente/100
    adjacent = petiteCote / 2 + debord;
    oppose = adjacent * (pente / 100);
    pct = round2(pente);
  } else {
    // petite côté + hauteur poinçon
    adjacent = petiteCote / 2 + debord;
    oppose = hauteurPoincon;
    pct = round2((hauteurPoincon / (petiteCote / 2)) * 100);
  }
  const hyp = Math.sqrt(adjacent * adjacent + oppose * oppose);
  const longueurBatiment = petiteCote > 0 ? surfaceBatiment / petiteCote : 0;
  const surfaceToles = 2 * hyp * longueurBatiment;
  const surfaceUtileTole = (toleLongueur - 0.1) * (toleLargeur - 0.1);
  const nombreToles = surfaceUtileTole > 0 ? Math.ceil(surfaceToles / surfaceUtileTole) : 0;
  return {
    pente: pct,
    adjacent: round3(adjacent),
    oppose: round3(oppose),
    hyp: round3(hyp),
    longueurBatiment: round2(longueurBatiment),
    surfaceToles: round2(surfaceToles),
    surfaceUtileTole: round3(surfaceUtileTole),
    nombreToles
  };
}

// Crépissage
export function calcCrepissage({ surface, dosage, epaisseur = 0.0025 }) {
  const volume = surface * epaisseur;
  const sable = round3(volume * 1.15);
  const ciment = round2((volume * dosage) / 50);
  return { volume: round3(volume), sable, ciment };
}

// Steel section diameters (m)
export const STEEL_DIAMETERS = {
  "HA 6": 0.006, "HA 8": 0.008, "HA 10": 0.010, "HA 12": 0.012,
  "HA 14": 0.014, "HA 16": 0.016, "HA 20": 0.020, "HA 25": 0.025, "HA 32": 0.032
};

// Steel section options
export const STEEL_SECTIONS = [
  "HA 6", "HA 8", "HA 10", "HA 12", "HA 14", "HA 16", "HA 20", "HA 25", "HA 32"
];