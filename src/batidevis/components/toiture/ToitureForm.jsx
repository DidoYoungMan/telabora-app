import { useState, useMemo } from "react";
import { useSurfaceAjustement } from "../SurfaceAjustement";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcCharpente } from "../../lib/calculations";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { round2 } from "../../lib/calculations";

export default function ToitureForm() {
  const { surfaceAjustement, ui: surfaceAjustUI } = useSurfaceAjustement();
  const [modePente, setModePente] = useState("dimensions");
  const [data, setData] = useState({
    longueurBatiment: 0, largeurBatiment: 0, surfaceManuelle: "",
    petiteCote: 0, hauteurPoincon: 0, debord: 0, pente: 0,
    toleLongueur: 0, toleLargeur: 0,
    // Note: batiment en cm, toles en cm
  });
  const [decrochements, setDecrochements] = useState([]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const addD = () => setDecrochements(p => [...p, { longueur: 0, largeur: 0 }]);
  const removeD = i => setDecrochements(p => p.filter((_, idx) => idx !== i));
  const updateD = (i, k, v) => setDecrochements(p => p.map((d, idx) => idx === i ? { ...d, [k]: v } : d));

  const L = data.longueurBatiment/100, l = data.largeurBatiment/100;
  const surfacePrincipale = L * l;
  const surfaceDecrochements = decrochements.reduce((s, d) => s + (d.longueur/100) * (d.largeur/100), 0);
  const surfaceCalculee = Math.max(0, surfacePrincipale - surfaceDecrochements + surfaceAjustement);
  const surfaceBatiment = data.surfaceManuelle !== "" ? parseFloat(data.surfaceManuelle) || 0 : surfaceCalculee;
  const petiteCote = (data.petiteCote || data.largeurBatiment) / 100;

  const result = useMemo(() => {
    if (!surfaceBatiment || !petiteCote || !data.toleLongueur || !data.toleLargeur) return null;
    if (modePente === 'pourcentage' && !data.pente) return null;
    if (modePente === 'dimensions' && !data.hauteurPoincon) return null;
    const res = calcCharpente({ ...data, surfaceBatiment, petiteCote, hauteurPoincon: data.hauteurPoincon/100, debord: data.debord/100, toleLongueur: data.toleLongueur/100, toleLargeur: data.toleLargeur/100, modePente });

    // Accessoires
    const clous = round2((res.nombreToles * 12) / 120); // kg
    const crochetsVis = res.nombreToles * 12;

    return { ...res, clous, crochetsVis };
  }, [data, surfaceBatiment, petiteCote, modePente]);

  return (
    <div className="space-y-6">
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du bâtiment</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm mb-4">
          <InputField label="Longueur" unit="cm" value={data.longueurBatiment} onChange={v => update('longueurBatiment', v)} />
          <InputField label="Largeur" unit="cm" value={data.largeurBatiment} onChange={v => update('largeurBatiment', v)} />
        </div>
        {surfacePrincipale > 0 && (
          <div className="text-sm text-muted-foreground mb-4">
            Surface : <strong>{surfacePrincipale.toFixed(2)} m²</strong>
            {surfaceDecrochements > 0 && <> − décrochements = <strong className="text-foreground">{surfaceCalculee.toFixed(2)} m²</strong></>}
          </div>
        )}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-muted-foreground">Décrochements</Label>
            <Button variant="outline" size="sm" onClick={addD} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Ajouter</Button>
          </div>
          {decrochements.map((d, i) => (
            <div key={i} className="flex items-end gap-3 bg-muted/40 rounded-lg p-3">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <InputField label="Longueur" unit="cm" value={d.longueur} onChange={v => updateD(i, 'longueur', v)} />
                <InputField label="Largeur" unit="cm" value={d.largeur} onChange={v => updateD(i, 'largeur', v)} />
              </div>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => removeD(i)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
        {surfaceAjustUI}
        <div className="mt-4 border-t pt-4">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Surface personnalisée (m²)</Label>
          <Input type="number" placeholder={surfaceCalculee > 0 ? `${surfaceCalculee.toFixed(2)}` : "Surface..."}
            value={data.surfaceManuelle} onChange={e => update('surfaceManuelle', e.target.value)}
            className="font-mono text-sm h-10 max-w-xs" />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Pente de la toiture</h3>
        <div className="flex gap-2 mb-4 flex-wrap">
          {['dimensions', 'pourcentage'].map(m => (
            <button key={m} onClick={() => setModePente(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${modePente === m ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground/60 hover:bg-muted'}`}>
              {m === 'dimensions' ? 'Par dimensions (poinçon)' : 'En pourcentage (%)'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          {modePente === 'dimensions' ? (
            <>
              <InputField label="Petite côté" unit="cm" value={data.petiteCote} onChange={v => update('petiteCote', v)} />
              <InputField label="Hauteur du poinçon" unit="cm" value={data.hauteurPoincon} onChange={v => update('hauteurPoincon', v)} />
            </>
          ) : (
            <>
              <InputField label="Pente" unit="%" value={data.pente} onChange={v => update('pente', v)} />
              <InputField label="Petite côté" unit="cm" value={data.petiteCote} onChange={v => update('petiteCote', v)} />
            </>
          )}
          <InputField label="Débord de toit" unit="cm" value={data.debord} onChange={v => update('debord', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de la tôle</h3>
        <p className="text-xs text-muted-foreground mb-3">Surface utile = (L − 10 cm) × (l − 10 cm)</p>
        <div className="grid grid-cols-2 gap-4 max-w-xs">
          <InputField label="Longueur tôle" unit="cm" value={data.toleLongueur} onChange={v => update('toleLongueur', v)} />
          <InputField label="Largeur tôle" unit="cm" value={data.toleLargeur} onChange={v => update('toleLargeur', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 flex flex-wrap gap-4 text-sm">
            <div><span className="text-muted-foreground">Pente : </span><strong className="text-accent">{result.pente}%</strong></div>
            <div><span className="text-muted-foreground">Hyp. : </span><strong>{result.hyp} m</strong></div>
            <div><span className="text-muted-foreground">Surface tôles : </span><strong>{result.surfaceToles} m²</strong></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Nombre de tôles" value={result.nombreToles} unit="tôles" highlight />
            <ResultCard label="Clous" value={result.clous} unit="kg" highlight />
            <ResultCard label="Crochets / Vis" value={result.crochetsVis} unit="pièces" highlight />
          </div>
        </div>
      )}
    </div>
  );
}