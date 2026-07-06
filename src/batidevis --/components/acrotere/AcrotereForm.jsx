import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import OuverturesList from "../elevation/OuverturesList";
import { calcElevationMur, round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const TYPES = [
  { value: 'brique_cuite', label: 'Briques cuites', ratioMacon: 0.75, ratioMortier: 0.25 },
  { value: 'brique_adobe', label: 'Briques adobe', ratioMacon: 0.85, ratioMortier: 0.15 },
  { value: 'bloc', label: 'Blocs', ratioMacon: 0.85, ratioMortier: 0.15 },
];

export default function AcrotereForm() {
  const [typeMateriau, setTypeMateriau] = useState('brique_cuite');
  const [data, setData] = useState({
    longueurMur: 0, hauteurMur: 0, epaisseurMur: 0,
    dosage: 250, blocLongueur: 0, blocLargeur: 0, blocHauteur: 0,
    volumeBenne: 0,
  });
  const [ouvertures, setOuvertures] = useState([]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const addOuv = () => setOuvertures(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeOuv = i => setOuvertures(p => p.filter((_, idx) => idx !== i));
  const updateOuv = (i, k, v) => setOuvertures(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const typeInfo = TYPES.find(t => t.value === typeMateriau);

  const result = useMemo(() => {
    if (!data.longueurMur || !data.hauteurMur || !data.epaisseurMur) return null;
    const convOuvertures = ouvertures.map(o => ({ ...o, longueur: o.longueur/100, hauteur: o.hauteur/100 }));
    return calcElevationMur({
      ...data,
      longueurMur: data.longueurMur/100, hauteurMur: data.hauteurMur/100, epaisseurMur: data.epaisseurMur/100,
      typeMateriau, pignons: [], ouvertures: convOuvertures,
    });
  }, [data, typeMateriau, ouvertures]);

  const benneSable = result && data.volumeBenne > 0 ? Math.ceil(result.sable / data.volumeBenne) : null;

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Type de matériau</h3>
        <div className="w-64">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matériau</Label>
          <Select value={typeMateriau} onValueChange={setTypeMateriau}>
            <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
            <SelectContent>{TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {typeInfo && (
          <div className="mt-2 text-xs text-muted-foreground">
            Maçonnerie {Math.round(typeInfo.ratioMacon * 100)}% / Mortier {Math.round(typeInfo.ratioMortier * 100)}%
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de l'acrotère</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueurMur} onChange={v => update('longueurMur', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteurMur} onChange={v => update('hauteurMur', v)} />
          <InputField label="Épaisseur" unit="cm" value={data.epaisseurMur} onChange={v => update('epaisseurMur', v)} />
        </div>
      </div>

      <OuverturesList title="Ouvertures" items={ouvertures} onAdd={addOuv} onRemove={removeOuv} onUpdate={updateOuv} />

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions {typeInfo?.label.toLowerCase()}</h3>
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
            <ResultCard label="Surface nette" value={result.surfaceNette} unit="m²" />
            <ResultCard label="Volume" value={result.volume} unit="m³" />
            {result.nombreBriques !== undefined && <ResultCard label={typeInfo?.label} value={result.nombreBriques} unit="pièces" highlight />}
            {result.nombreBlocs !== undefined && <ResultCard label="Blocs" value={result.nombreBlocs} unit="pièces" highlight />}
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div>
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
              {benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {benneSable} benne{benneSable > 1 ? 's' : ''}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}