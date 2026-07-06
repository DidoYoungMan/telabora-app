import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcCrepissage } from "../../lib/calculations";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CrepissageExterieur() {
  const [longueur, setLongueur] = useState(0);
  const [largeur, setLargeur] = useState(0);
  const [hauteur, setHauteur] = useState(0);
  const [epaisseurCrepi, setEpaisseurCrepi] = useState(0.0025);
  const [dosage, setDosage] = useState(250);
  const [volumeBenne, setVolumeBenne] = useState(0);
  const [surfaceManuelle, setSurfaceManuelle] = useState("");
  const [portesExt, setPortesExt] = useState([]);
  const [fenetres, setFenetres] = useState([]);

  // Ouvertures helpers
  const addPorte = () => setPortesExt(prev => [...prev, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removePorte = (i) => setPortesExt(prev => prev.filter((_, idx) => idx !== i));
  const updatePorte = (i, k, v) => setPortesExt(prev => prev.map((p, idx) => idx === i ? { ...p, [k]: v } : p));

  const addFenetre = () => setFenetres(prev => [...prev, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeFenetre = (i) => setFenetres(prev => prev.filter((_, idx) => idx !== i));
  const updateFenetre = (i, k, v) => setFenetres(prev => prev.map((p, idx) => idx === i ? { ...p, [k]: v } : p));

  // Surface périmètre extérieur
  const surfacePerimetre = (longueur && largeur && hauteur) ? (longueur + largeur) * 2 * hauteur : 0;
  const surfacePortes = portesExt.reduce((s, p) => s + p.nombre * p.longueur * p.hauteur, 0);
  const surfaceFenetres = fenetres.reduce((s, f) => s + f.nombre * f.longueur * f.hauteur, 0);
  const surfaceAuto = Math.max(0, surfacePerimetre - surfacePortes - surfaceFenetres);

  const surface = surfaceManuelle !== "" ? parseFloat(surfaceManuelle) || 0 : surfaceAuto;

  const result = useMemo(() => {
    if (!surface || !dosage) return null;
    return calcCrepissage({ surface, dosage, epaisseur: epaisseurCrepi });
  }, [surface, dosage, epaisseurCrepi]);

  const benneSable = (result && volumeBenne > 0) ? Math.ceil(result.sable / volumeBenne) : null;

  return (
    <div className="space-y-6">
      {/* Dimensions */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du bâtiment</h3>
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <InputField label="Longueur" unit="m" value={longueur} onChange={setLongueur} />
          <InputField label="Largeur" unit="m" value={largeur} onChange={setLargeur} />
          <InputField label="Hauteur du mur" unit="m" value={hauteur} onChange={setHauteur} />
        </div>
        {surfacePerimetre > 0 && (
          <div className="mt-3 text-sm text-muted-foreground">
            Périmètre × hauteur : <strong>{surfacePerimetre.toFixed(2)} m²</strong>
          </div>
        )}
      </div>

      {/* Portes extérieures */}
      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-foreground/80">Portes extérieures (à soustraire)</h3>
          <Button variant="outline" size="sm" onClick={addPorte} className="h-7 text-xs gap-1">
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {portesExt.length === 0 && <p className="text-xs text-muted-foreground italic">Aucune porte extérieure.</p>}
        {portesExt.map((p, i) => (
          <div key={i} className="flex items-end gap-3 bg-muted/30 rounded-lg p-3 mb-2">
            <div className="grid grid-cols-3 gap-3 flex-1">
              <InputField label="Nombre" value={p.nombre} onChange={(v) => updatePorte(i, 'nombre', v)} min={1} />
              <InputField label="Largeur" unit="m" value={p.longueur} onChange={(v) => updatePorte(i, 'longueur', v)} />
              <InputField label="Hauteur" unit="m" value={p.hauteur} onChange={(v) => updatePorte(i, 'hauteur', v)} />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => removePorte(i)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Fenêtres */}
      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-foreground/80">Fenêtres (à soustraire)</h3>
          <Button variant="outline" size="sm" onClick={addFenetre} className="h-7 text-xs gap-1">
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {fenetres.length === 0 && <p className="text-xs text-muted-foreground italic">Aucune fenêtre.</p>}
        {fenetres.map((f, i) => (
          <div key={i} className="flex items-end gap-3 bg-muted/30 rounded-lg p-3 mb-2">
            <div className="grid grid-cols-3 gap-3 flex-1">
              <InputField label="Nombre" value={f.nombre} onChange={(v) => updateFenetre(i, 'nombre', v)} min={1} />
              <InputField label="Largeur" unit="m" value={f.longueur} onChange={(v) => updateFenetre(i, 'longueur', v)} />
              <InputField label="Hauteur" unit="m" value={f.hauteur} onChange={(v) => updateFenetre(i, 'hauteur', v)} />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => removeFenetre(i)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Récap surface + override manuel */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Surface nette à crépir</h3>
        {surfaceAuto > 0 && (
          <div className="mb-3 p-3 bg-muted/50 rounded-lg text-sm space-y-1">
            <div><span className="text-muted-foreground">Périmètre × H : </span><strong>{surfacePerimetre.toFixed(2)} m²</strong></div>
            {surfacePortes > 0 && <div><span className="text-muted-foreground">− Portes ext. : </span><strong>{surfacePortes.toFixed(2)} m²</strong></div>}
            {surfaceFenetres > 0 && <div><span className="text-muted-foreground">− Fenêtres : </span><strong>{surfaceFenetres.toFixed(2)} m²</strong></div>}
            <div className="border-t pt-1"><span className="text-muted-foreground">Surface nette : </span><strong>{surfaceAuto.toFixed(2)} m²</strong></div>
          </div>
        )}
        <div className="max-w-xs">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Surface à crépir — m² (modifiable)</Label>
          <Input
            type="number"
            placeholder={surfaceAuto > 0 ? `${surfaceAuto.toFixed(2)}` : "Saisir la surface..."}
            value={surfaceManuelle}
            onChange={(e) => setSurfaceManuelle(e.target.value)}
            className="font-mono text-sm h-10"
          />
        </div>
      </div>

      {/* Paramètres */}
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Paramètres</h3>
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <InputField label="Épaisseur crépissage" unit="m" value={epaisseurCrepi} onChange={setEpaisseurCrepi} step="0.0001" />
          <InputField label="Dosage ciment" unit="kg/m³" value={dosage} onChange={setDosage} />
          <InputField label="Volume benne" unit="m³" value={volumeBenne} onChange={setVolumeBenne} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="bg-muted/30 rounded-lg p-3 text-sm">
            <span className="text-muted-foreground">Surface traitée : </span><strong>{surface} m²</strong>
            <span className="mx-3 text-muted-foreground">|</span>
            <span className="text-muted-foreground">Épaisseur : </span><strong>{(epaisseurCrepi * 100).toFixed(2)} cm</strong>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Volume crépissage" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div>
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
              {benneSable !== null && (
                <p className="text-xs text-center text-muted-foreground font-medium mt-1">≈ {benneSable} benne{benneSable > 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}