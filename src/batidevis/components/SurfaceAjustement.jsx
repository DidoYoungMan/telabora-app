import { useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import InputField from "./InputField";
import { round2 } from "../lib/calculations";

const FORMES = [
  { value: "rectangulaire", label: "Rectangulaire" },
  { value: "circulaire", label: "Circulaire / Ovale" },
  { value: "triangulaire", label: "Triangulaire" },
  { value: "trapezoidale", label: "Trapézoïdale" },
];

const FRACTIONS_CERCLE = [
  { value: 1, label: "Cercle entier" },
  { value: 0.5, label: "Demi-cercle (½)" },
  { value: 0.333, label: "1/3 de cercle" },
  { value: 0.25, label: "Quart de cercle (¼)" },
  { value: 0.75, label: "3/4 de cercle" },
];

function calcSurface(forme) {
  switch (forme.type) {
    case "rectangulaire":
      return (forme.longueur || 0) * (forme.largeur || 0);
    case "circulaire": {
      const fraction = parseFloat(forme.fraction) || 1;
      if (forme.isOvale) {
        return Math.PI * (forme.rayonA || 0) * (forme.rayonB || 0) * fraction;
      }
      return Math.PI * Math.pow(forme.rayon || 0, 2) * fraction;
    }
    case "triangulaire":
      return ((forme.base || 0) * (forme.hauteur || 0)) / 2;
    case "trapezoidale":
      return (((forme.base1 || 0) + (forme.base2 || 0)) / 2) * (forme.hauteur || 0);
    default:
      return 0;
  }
}

function FormeInputs({ forme, onChange }) {
  const upd = (k, v) => onChange({ ...forme, [k]: v });

  if (forme.type === "rectangulaire") return (
    <div className="grid grid-cols-2 gap-3">
      <InputField label="Longueur" unit="m" value={forme.longueur || 0} onChange={v => upd("longueur", v)} step="0.1" />
      <InputField label="Largeur" unit="m" value={forme.largeur || 0} onChange={v => upd("largeur", v)} step="0.1" />
    </div>
  );

  if (forme.type === "circulaire") return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={!!forme.isOvale} onChange={e => upd("isOvale", e.target.checked)} className="rounded" />
          Ovale (deux rayons différents)
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {forme.isOvale ? (
          <>
            <InputField label="Rayon A" unit="m" value={forme.rayonA || 0} onChange={v => upd("rayonA", v)} step="0.1" />
            <InputField label="Rayon B" unit="m" value={forme.rayonB || 0} onChange={v => upd("rayonB", v)} step="0.1" />
          </>
        ) : (
          <InputField label="Rayon" unit="m" value={forme.rayon || 0} onChange={v => upd("rayon", v)} step="0.1" />
        )}
      </div>
      <div>
        <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Fraction du cercle</Label>
        <Select value={String(forme.fraction || 1)} onValueChange={v => upd("fraction", parseFloat(v))}>
          <SelectTrigger className="h-9 max-w-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            {FRACTIONS_CERCLE.map(f => <SelectItem key={f.value} value={String(f.value)}>{f.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  if (forme.type === "triangulaire") return (
    <div className="grid grid-cols-2 gap-3">
      <InputField label="Base" unit="m" value={forme.base || 0} onChange={v => upd("base", v)} step="0.1" />
      <InputField label="Hauteur" unit="m" value={forme.hauteur || 0} onChange={v => upd("hauteur", v)} step="0.1" />
    </div>
  );

  if (forme.type === "trapezoidale") return (
    <div className="grid grid-cols-3 gap-3">
      <InputField label="Base 1 (grande)" unit="m" value={forme.base1 || 0} onChange={v => upd("base1", v)} step="0.1" />
      <InputField label="Base 2 (petite)" unit="m" value={forme.base2 || 0} onChange={v => upd("base2", v)} step="0.1" />
      <InputField label="Hauteur" unit="m" value={forme.hauteur || 0} onChange={v => upd("hauteur", v)} step="0.1" />
    </div>
  );

  return null;
}

function SectionFormes({ title, color, items, onAdd, onRemove, onUpdate }) {
  const [open, setOpen] = useState(false);
  const total = round2(items.reduce((s, f) => s + calcSurface(f), 0));

  return (
    <div className={`rounded-xl border p-4 ${color}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <button onClick={() => setOpen(o => !o)} className="flex items-center gap-1.5 font-semibold text-sm">
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {title}
          </button>
          {total > 0 && <span className="text-xs font-mono bg-white/50 rounded px-2 py-0.5">{total} m²</span>}
        </div>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1 bg-white/60" onClick={onAdd}>
          <Plus className="h-3 w-3" /> Ajouter
        </Button>
      </div>

      {open && items.length === 0 && (
        <p className="text-xs text-muted-foreground mt-2">Aucune surface ajoutée.</p>
      )}

      {open && items.map((forme, i) => {
        const s = round2(calcSurface(forme));
        return (
          <div key={i} className="mt-3 bg-white/60 rounded-lg p-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-3">
                <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Forme</Label>
                <Select value={forme.type} onValueChange={v => onUpdate(i, { type: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{FORMES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 mt-5" onClick={() => onRemove(i)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            <FormeInputs forme={forme} onChange={v => onUpdate(i, v)} />
            {s > 0 && (
              <div className="text-xs font-semibold text-right text-foreground/70">= {s} m²</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Hook + UI pour gérer les surfaces additionnelles et à retrancher.
 * Retourne { surfaceAjustement, ui } 
 *   - surfaceAjustement: valeur en m² à ajouter à la surface de base (peut être négative)
 */
export function useSurfaceAjustement() {
  const [additions, setAdditions] = useState([]);
  const [retraits, setRetraits] = useState([]);

  const addAddition = () => setAdditions(p => [...p, { type: "rectangulaire" }]);
  const removeAddition = i => setAdditions(p => p.filter((_, idx) => idx !== i));
  const updateAddition = (i, v) => setAdditions(p => p.map((f, idx) => idx === i ? v : f));

  const addRetrait = () => setRetraits(p => [...p, { type: "rectangulaire" }]);
  const removeRetrait = i => setRetraits(p => p.filter((_, idx) => idx !== i));
  const updateRetrait = (i, v) => setRetraits(p => p.map((f, idx) => idx === i ? v : f));

  const totalAdditions = round2(additions.reduce((s, f) => s + calcSurface(f), 0));
  const totalRetraits = round2(retraits.reduce((s, f) => s + calcSurface(f), 0));
  const surfaceAjustement = round2(totalAdditions - totalRetraits);

  const ui = (
    <div className="bg-c rounded-xl border p-2 space-y-3">
      <h3 className="font-semibold text-sm text-foreground/80">Ajustements de surface</h3>
      <p className="text-xs text-muted-foreground">Ajoutez des surfaces de formes diverses à additionner ou retrancher de la surface principale.</p>

      <SectionFormes
        title="Surfaces à additionner"
        color="bg-green-50 border-green-200"
        items={additions}
        onAdd={addAddition}
        onRemove={removeAddition}
        onUpdate={updateAddition}
      />
      <SectionFormes
        title="Surfaces à retrancher"
        color="bg-red-50 border-red-200"
        items={retraits}
        onAdd={addRetrait}
        onRemove={removeRetrait}
        onUpdate={updateRetrait}
      />

      {(totalAdditions > 0 || totalRetraits > 0) && (
        <div className="flex flex-wrap gap-4 text-sm bg-muted/40 rounded-lg p-3">
          {totalAdditions > 0 && <span className="text-green-700">+ {totalAdditions} m²</span>}
          {totalRetraits > 0 && <span className="text-red-600">− {totalRetraits} m²</span>}
          <span className="font-bold">= {surfaceAjustement >= 0 ? "+" : ""}{surfaceAjustement} m² net</span>
        </div>
      )}
    </div>
  );

  return { surfaceAjustement, totalAdditions, totalRetraits, ui };
}