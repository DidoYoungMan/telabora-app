import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";
import { Button } from "@/components/ui/button";

export default function RejointoyageForm() {
  const [data, setData] = useState({
    longueur: 0, hauteur: 0,
    epaisseur: 2, dosage: 250, volumeBenne: 0,
  });
  const [portes, setPortes] = useState([]);
  const [fenetres, setFenetres] = useState([]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const addPorte = () => setPortes(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removePorte = i => setPortes(p => p.filter((_, idx) => idx !== i));
  const updatePorte = (i, k, v) => setPortes(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));
  const addFenetre = () => setFenetres(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeFenetre = i => setFenetres(p => p.filter((_, idx) => idx !== i));
  const updateFenetre = (i, k, v) => setFenetres(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    if (!data.longueur || !data.hauteur) return null;
    const L = data.longueur/100, H = data.hauteur/100, ep = data.epaisseur/100;
    const surfaceOuvertures = [...portes, ...fenetres].reduce((s, o) => s + o.nombre * (o.longueur/100) * (o.hauteur/100), 0);
    const surfaceNette = round2(L * H - surfaceOuvertures);
    const volume = round3(surfaceNette * 2 * ep * 0.15);
    const sable = round3(volume * 1.5);
    const ciment = round2((volume * data.dosage) / 50);
    const benneSable = data.volumeBenne > 0 ? Math.ceil(sable / data.volumeBenne) : null;
    return { surfaceOuvertures: round2(surfaceOuvertures), surfaceNette, volume, sable, ciment, benneSable };
  }, [data, portes, fenetres]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Mur à rejointer</h3>
        <p className="text-xs text-muted-foreground mb-4">Formule : (Surface − Baies) × 2 côtés × épaisseur × 15%</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Épaisseur joint" unit="cm" value={data.epaisseur} onChange={v => update('epaisseur', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-foreground/80">Portes</h3>
          <Button variant="outline" size="sm" onClick={addPorte} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Ajouter</Button>
        </div>
        {portes.length === 0 && <p className="text-xs text-muted-foreground italic">Aucune porte.</p>}
        {portes.map((p, i) => (
          <div key={i} className="flex items-end gap-3 mb-2 bg-muted/30 rounded-lg p-3">
            <div className="flex-1 grid grid-cols-3 gap-3">
              <InputField label="Nombre" value={p.nombre} onChange={v => updatePorte(i, 'nombre', v)} min={1} />
              <InputField label="Largeur" unit="m" value={p.longueur} onChange={v => updatePorte(i, 'longueur', v)} />
              <InputField label="Hauteur" unit="m" value={p.hauteur} onChange={v => updatePorte(i, 'hauteur', v)} />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => removePorte(i)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-foreground/80">Fenêtres</h3>
          <Button variant="outline" size="sm" onClick={addFenetre} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Ajouter</Button>
        </div>
        {fenetres.length === 0 && <p className="text-xs text-muted-foreground italic">Aucune fenêtre.</p>}
        {fenetres.map((f, i) => (
          <div key={i} className="flex items-end gap-3 mb-2 bg-muted/30 rounded-lg p-3">
            <div className="flex-1 grid grid-cols-3 gap-3">
              <InputField label="Nombre" value={f.nombre} onChange={v => updateFenetre(i, 'nombre', v)} min={1} />
              <InputField label="Largeur" unit="m" value={f.longueur} onChange={v => updateFenetre(i, 'longueur', v)} />
              <InputField label="Hauteur" unit="m" value={f.hauteur} onChange={v => updateFenetre(i, 'hauteur', v)} />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => removeFenetre(i)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <div className="w-48"><InputField label="Dosage ciment" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} /></div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-muted/30 rounded-lg p-3 text-sm space-y-1">
            <div><span className="text-muted-foreground">Baies : </span><strong>{result.surfaceOuvertures} m²</strong></div>
            <div><span className="text-muted-foreground">Surface nette : </span><strong>{result.surfaceNette} m²</strong></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Volume mortier" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div>
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
              {result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable > 1 ? 's' : ''}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}