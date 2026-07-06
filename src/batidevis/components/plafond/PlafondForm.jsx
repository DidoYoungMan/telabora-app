import { useState, useMemo } from "react";
import { useSurfaceAjustement } from "../SurfaceAjustement";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const TYPES = [
  { value: 'platre', label: 'Plafond en plâtre (Gypsum)' },
  { value: 'pvc', label: 'Plafond en PVC' },
  { value: 'triplex', label: 'Triplex / Unalites' },
  { value: 'verre', label: 'Plafond en verre' },
  { value: 'toile', label: 'Plafond en toile tendue' },
];
const MATERIALS = [
  { value: 'chevron_bois', label: 'Chevron bois' },
  { value: 'acier', label: 'Acier (profilé)' },
  { value: 'aluminium', label: 'Aluminium' },
];
const DESIGNS = [
  { value: 'aucun', label: 'Pas de design', coeff: 1.15 },
  { value: 'simple', label: 'Design simple', coeff: 1.45 },
  { value: 'complique', label: 'Design compliqué', coeff: 1.65 },
];

export default function PlafondForm() {
  const { surfaceAjustement, ui: surfaceAjustUI } = useSurfaceAjustement();
  const [data, setData] = useState({
    typePlafond: 'platre', typeMateriau: 'chevron_bois', design: 'aucun',
    longueur: 0, largeur: 0,
    espacementGitage: 50, longueurPiece: 400,
    longueurMateriau: 100, largeurMateriau: 60,
  });
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const designInfo = DESIGNS.find(d => d.value === data.design) || DESIGNS[0];

  const result = useMemo(() => {
    const longueur = data.longueur/100, largeur = data.largeur/100;
    const espacementGitage = data.espacementGitage/100, longueurPiece = data.longueurPiece/100;
    const longueurMateriau = data.longueurMateriau/100, largeurMateriau = data.largeurMateriau/100;
    if (!longueur || !largeur) return null;

    const surface = round2(Math.max(0, longueur * largeur + surfaceAjustement));
    const coeff = designInfo.coeff;

    // Gitages: (longueur / espacement) × 2 × 1.3 × largeur / longueurPiece
    const gitagesBruts = longueurPiece > 0
      ? Math.ceil(((longueur / espacementGitage) * 2 * 1.3 * largeur / longueurPiece))
      : 0;
    const gitages = Math.ceil(gitagesBruts * coeff);

    // Faux plafond: surface / surface_materiau
    const surfaceMateriau = longueurMateriau * largeurMateriau;
    const panneaux = surfaceMateriau > 0 ? Math.ceil((surface / surfaceMateriau) * coeff) : 0;

    return { surface, gitages, panneaux, coeff };
  }, [data, designInfo, surfaceAjustement]);

  return (
    <div className="space-y-6">
      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Type de plafond</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matériau plafond</Label>
            <Select value={data.typePlafond} onValueChange={v => update('typePlafond', v)}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent>{TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matériau gitages</Label>
            <Select value={data.typeMateriau} onValueChange={v => update('typeMateriau', v)}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent>{MATERIALS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Design</Label>
            <Select value={data.design} onValueChange={v => update('design', v)}>
              <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
              <SelectContent>{DESIGNS.map(d => <SelectItem key={d.value} value={d.value}>{d.label} (×{d.coeff})</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Longueur pièce" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur pièce" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
        </div>
      </div>

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Gitages</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Espacement gitages" unit="cm" value={data.espacementGitage} onChange={v => update('espacementGitage', v)} />
          <InputField label="Long. pièce (matériau)" unit="cm" value={data.longueurPiece} onChange={v => update('longueurPiece', v)} />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Formule : (longueur ÷ espacement) × 2 × 1,3 × largeur ÷ longueur pièce × coeff design</p>
      </div>

      {surfaceAjustUI}

      <div className="bg-c rounded-xl border p-2">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du matériau de faux plafond</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Longueur panneau" unit="cm" value={data.longueurMateriau} onChange={v => update('longueurMateriau', v)} />
          <InputField label="Largeur panneau" unit="cm" value={data.largeurMateriau} onChange={v => update('largeurMateriau', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats (coeff design : ×{result.coeff})</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Surface" value={result.surface} unit="m²" />
            <ResultCard label="Gitages" value={result.gitages} unit="pièces" highlight />
            <ResultCard label="Panneaux plafond" value={result.panneaux} unit="pièces" highlight />
          </div>
        </div>
      )}
    </div>
  );
}