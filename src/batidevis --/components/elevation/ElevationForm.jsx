import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import OuverturesList from "./OuverturesList";
import PignonsList from "./PignonsList";
import { calcElevationMur } from "../../lib/calculations";

export default function ElevationForm({ typeMateriau = 'brique_cuite' }) {
  const [data, setData] = useState({
    longueurMur: 0, hauteurMur: 0, epaisseurMur: 0,
    dosage: 250,
    blocLongueur: 0, blocLargeur: 0, blocHauteur: 0,
    volumeBenne: 0,
  });
  const [pignons, setPignons] = useState([]);
  const [portes, setPortes] = useState([]);
  const [fenetres, setFenetres] = useState([]);

  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));
  const addPignon = () => setPignons(p => [...p, { nombre: 1, base: 0, hauteur: 0 }]);
  const removePignon = i => setPignons(p => p.filter((_, idx) => idx !== i));
  const updatePignon = (i, k, v) => setPignons(p => p.map((x, idx) => idx === i ? { ...x, [k]: v } : x));
  const addPorte = () => setPortes(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removePorte = i => setPortes(p => p.filter((_, idx) => idx !== i));
  const updatePorte = (i, k, v) => setPortes(p => p.map((x, idx) => idx === i ? { ...x, [k]: v } : x));
  const addFenetre = () => setFenetres(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeFenetre = i => setFenetres(p => p.filter((_, idx) => idx !== i));
  const updateFenetre = (i, k, v) => setFenetres(p => p.map((x, idx) => idx === i ? { ...x, [k]: v } : x));

  const result = useMemo(() => {
    if (!data.longueurMur || !data.hauteurMur || !data.epaisseurMur) return null;
    // Convert cm → m
    const convPignons = pignons.map(p => ({ ...p, base: p.base/100, hauteur: p.hauteur/100 }));
    const convOuvertures = [...portes, ...fenetres].map(o => ({ ...o, longueur: o.longueur/100, hauteur: o.hauteur/100 }));
    return calcElevationMur({
      longueurMur: data.longueurMur/100, hauteurMur: data.hauteurMur/100, epaisseurMur: data.epaisseurMur/100,
      dosage: data.dosage,
      blocLongueur: data.blocLongueur, blocLargeur: data.blocLargeur, blocHauteur: data.blocHauteur,
      typeMateriau, pignons: convPignons, ouvertures: convOuvertures,
    });
  }, [data, typeMateriau, pignons, portes, fenetres]);

  const benneSable = result && data.volumeBenne > 0 ? Math.ceil(result.sable / data.volumeBenne) : null;
  const labelMateriau = typeMateriau === 'brique_cuite' ? 'Brique cuite' : typeMateriau === 'brique_adobe' ? 'Brique adobe' : 'Bloc';
  const ratioMacon = typeMateriau === 'brique_cuite' ? '75%' : '85%';
  const ratioMortier = typeMateriau === 'brique_cuite' ? '25%' : '15%';

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/30 text-xs font-semibold text-accent">
        {labelMateriau} — maçonnerie {ratioMacon} / mortier {ratioMortier}
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du mur</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueurMur} onChange={v => update('longueurMur', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteurMur} onChange={v => update('hauteurMur', v)} />
          <InputField label="Épaisseur" unit="cm" value={data.epaisseurMur} onChange={v => update('epaisseurMur', v)} />
        </div>
      </div>
      <PignonsList items={pignons} onAdd={addPignon} onRemove={removePignon} onUpdate={updatePignon} />
      <OuverturesList title="Portes" items={portes} onAdd={addPorte} onRemove={removePorte} onUpdate={updatePorte} />
      <OuverturesList title="Fenêtres" items={fenetres} onAdd={addFenetre} onRemove={removeFenetre} onUpdate={updateFenetre} />
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du {labelMateriau.toLowerCase()}</h3>
        <div className="grid grid-cols-3 gap-4 max-w-sm">
          <InputField label="Longueur" unit="cm" value={data.blocLongueur} onChange={v => update('blocLongueur', v)} />
          <InputField label="Largeur" unit="cm" value={data.blocLargeur} onChange={v => update('blocLargeur', v)} />
          <InputField label="Hauteur" unit="cm" value={data.blocHauteur} onChange={v => update('blocHauteur', v)} />
        </div>
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dosage & Benne</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Dosage mortier" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>
      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Surface mur" value={result.surfaceMur} unit="m²" />
            <ResultCard label="Surface pignons" value={result.surfacePignons} unit="m²" />
            <ResultCard label="Ouvertures" value={result.surfaceOuvertures} unit="m²" />
            <ResultCard label="Surface nette" value={result.surfaceNette} unit="m²" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume" value={result.volume} unit="m³" />
            {result.nombreBriques !== undefined && <ResultCard label={labelMateriau} value={result.nombreBriques} unit="pièces" highlight />}
            {result.nombreBlocs !== undefined && <ResultCard label="Blocs" value={result.nombreBlocs} unit="pièces" highlight />}
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div>
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
              {benneSable !== null && <p className="text-xs text-center text-muted-foreground font-medium mt-1">≈ {benneSable} benne{benneSable > 1 ? 's' : ''}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}