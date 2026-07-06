import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcCharpente } from "../../lib/calculations";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function CharpenteForm() {
  const [modePente, setModePente] = useState("dimensions");
  const [data, setData] = useState({
    longueurBatiment: 0,
    largeurBatiment: 0,
    surfaceManuelle: "",
    petiteCote: 0,
    hauteurPoincon: 0,
    debord: 0,
    pente: 0,
    toleLongueur: 0,
    toleLargeur: 0,
  });
  const [decrochements, setDecrochements] = useState([]);

  const update = (k, v) => setData(prev => ({ ...prev, [k]: v }));

  const addDecrochement = () => setDecrochements(prev => [...prev, { longueur: 0, largeur: 0 }]);
  const removeDecrochement = (i) => setDecrochements(prev => prev.filter((_, idx) => idx !== i));
  const updateDecrochement = (i, k, v) => setDecrochements(prev => prev.map((d, idx) => idx === i ? { ...d, [k]: v } : d));

  // Surface calculée
  const surfacePrincipale = data.longueurBatiment * data.largeurBatiment;
  const surfaceDecrochements = decrochements.reduce((sum, d) => sum + (d.longueur * d.largeur), 0);
  const surfaceCalculee = Math.max(0, surfacePrincipale - surfaceDecrochements);

  // Surface finale : manuelle si saisie, sinon calculée
  const surfaceBatiment = data.surfaceManuelle !== "" ? parseFloat(data.surfaceManuelle) || 0 : surfaceCalculee;

  // Petite côte = largeur du bâtiment si non saisie séparément
  const petiteCote = data.petiteCote || data.largeurBatiment;

  const result = useMemo(() => {
    if (!surfaceBatiment || !petiteCote || !data.toleLongueur || !data.toleLargeur) return null;
    if (modePente === 'pourcentage' && !data.pente) return null;
    if (modePente === 'dimensions' && !data.hauteurPoincon) return null;
    return calcCharpente({ ...data, surfaceBatiment, petiteCote, modePente });
  }, [data, surfaceBatiment, petiteCote, modePente]);

  return (
    <div className="space-y-6">
      {/* Dimensions du bâtiment */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du bâtiment</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm mb-4">
          <InputField label="Longueur" unit="m" value={data.longueurBatiment} onChange={(v) => update('longueurBatiment', v)} />
          <InputField label="Largeur" unit="m" value={data.largeurBatiment} onChange={(v) => update('largeurBatiment', v)} />
        </div>

        {surfacePrincipale > 0 && (
          <div className="text-sm text-muted-foreground mb-4">
            Surface principale : <strong>{surfacePrincipale.toFixed(2)} m²</strong>
            {surfaceDecrochements > 0 && <> − décrochements : <strong>{surfaceDecrochements.toFixed(2)} m²</strong> = <strong className="text-foreground">{surfaceCalculee.toFixed(2)} m²</strong></>}
          </div>
        )}

        {/* Décrochements */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-muted-foreground">Décrochements (zones à soustraire)</Label>
            <Button variant="outline" size="sm" onClick={addDecrochement} className="h-7 text-xs gap-1">
              <Plus className="h-3 w-3" /> Ajouter
            </Button>
          </div>
          {decrochements.length === 0 && (
            <p className="text-xs text-muted-foreground italic">Aucun décrochement — cliquez sur Ajouter si nécessaire.</p>
          )}
          {decrochements.map((d, i) => (
            <div key={i} className="flex items-end gap-3 bg-muted/40 rounded-lg p-3">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <InputField label="Longueur" unit="m" value={d.longueur} onChange={(v) => updateDecrochement(i, 'longueur', v)} />
                <InputField label="Largeur" unit="m" value={d.largeur} onChange={(v) => updateDecrochement(i, 'largeur', v)} />
              </div>
              {d.longueur > 0 && d.largeur > 0 && (
                <div className="text-xs text-muted-foreground pb-2.5 shrink-0">{(d.longueur * d.largeur).toFixed(2)} m²</div>
              )}
              <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => removeDecrochement(i)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Surface manuelle override */}
        <div className="mt-4 border-t pt-4">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">
            Forme complexe ? Saisissez directement la surface (m²) — remplace le calcul ci-dessus
          </Label>
          <Input
            type="number"
            placeholder={surfaceCalculee > 0 ? `${surfaceCalculee.toFixed(2)}` : "Surface personnalisée..."}
            value={data.surfaceManuelle}
            onChange={(e) => update('surfaceManuelle', e.target.value)}
            className="font-mono text-sm h-10 max-w-xs"
          />
        </div>
      </div>

      {/* Pente */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Pente de la toiture</h3>
        <div className="flex gap-2 mb-4 flex-wrap">
          {['dimensions', 'pourcentage'].map(m => (
            <button
              key={m}
              onClick={() => setModePente(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${modePente === m ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground/60 hover:bg-muted'}`}
            >
              {m === 'dimensions' ? 'Par dimensions (petite côté + poinçon)' : 'En pourcentage (%)'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-sm">
          {modePente === 'dimensions' ? (
            <>
              <InputField label="Petite côté (si diff. largeur)" unit="m" value={data.petiteCote} onChange={(v) => update('petiteCote', v)} />
              <InputField label="Hauteur du poinçon" unit="m" value={data.hauteurPoincon} onChange={(v) => update('hauteurPoincon', v)} />
            </>
          ) : (
            <>
              <InputField label="Pente" unit="%" value={data.pente} onChange={(v) => update('pente', v)} />
              <InputField label="Petite côté (si diff. largeur)" unit="m" value={data.petiteCote} onChange={(v) => update('petiteCote', v)} />
            </>
          )}
          <InputField label="Débord de toit" unit="m" value={data.debord} onChange={(v) => update('debord', v)} />
        </div>
      </div>

      {/* Tôles */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de la tôle</h3>
        <p className="text-xs text-muted-foreground mb-3">Surface utile = (L − 10 cm) × (l − 10 cm)</p>
        <div className="grid grid-cols-2 gap-4 max-w-xs">
          <InputField label="Longueur tôle" unit="m" value={data.toleLongueur} onChange={(v) => update('toleLongueur', v)} />
          <InputField label="Largeur tôle" unit="m" value={data.toleLargeur} onChange={(v) => update('toleLargeur', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 flex flex-wrap gap-4 text-sm">
            <div><span className="text-muted-foreground">Surface bâtiment : </span><strong>{surfaceBatiment.toFixed(2)} m²</strong></div>
            <div><span className="text-muted-foreground">Pente : </span><strong className="text-accent">{result.pente}%</strong></div>
            <div><span className="text-muted-foreground">Longueur bâtiment : </span><strong>{result.longueurBatiment} m</strong></div>
            <div><span className="text-muted-foreground">Adjacent : </span><strong>{result.adjacent} m</strong></div>
            <div><span className="text-muted-foreground">Opposé : </span><strong>{result.oppose} m</strong></div>
            <div><span className="text-muted-foreground">Hypoténuse : </span><strong>{result.hyp} m</strong></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Surface de tôles" value={result.surfaceToles} unit="m²" />
            <ResultCard label="Surface utile / tôle" value={result.surfaceUtileTole} unit="m²" />
            <ResultCard label="Nombre de tôles" value={result.nombreToles} unit="tôles" highlight />
          </div>
        </div>
      )}
    </div>
  );
}