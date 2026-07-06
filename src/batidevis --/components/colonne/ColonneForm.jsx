import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcLongrine, STEEL_SECTIONS, round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ColonneForm() {
  const [data, setData] = useState({
    nombreColonnes: 1,
    cote1: 20, cote2: 20, // cm
    hauteur: 300, dosage: 350,
    plancheLongueur: 250, plancheLargeur: 30,
    percheLength: 400, espacement: 15,
  });
  const [aciers, setAciers] = useState([{ section: "HA 10", nombre: 4 }]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const addAcier = () => setAciers(p => [...p, { section: "HA 8", nombre: 2 }]);
  const removeAcier = i => setAciers(p => p.filter((_, idx) => idx !== i));
  const updateAcier = (i, k, v) => setAciers(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    const { nombreColonnes, cote1, cote2, hauteur, dosage, plancheLongueur, plancheLargeur, percheLength, espacement } = data;
    if (!nombreColonnes || !cote1 || !cote2 || !hauteur) return null;

    const c1 = cote1 / 100, c2 = cote2 / 100;
    const h = hauteur / 100;
    const pL = plancheLongueur / 100, pl = plancheLargeur / 100;
    const perc = percheLength / 100, esp = espacement / 100;

    const longueurTotale = h * nombreColonnes;
    const base = calcLongrine({
      longueur: longueurTotale, hauteur: c1, epaisseur: c2,
      dosage, plancheLongueur: pL, plancheLargeur: pl,
      aciers: aciers.map(a => ({ ...a })), espacement: esp, percheLength: perc
    });

    const perimetreSection = 2 * (c1 + c2);
    const surfaceCoffrage = perimetreSection * h * nombreColonnes * 1.15;
    const planches = pL * pl > 0 ? Math.ceil(surfaceCoffrage / (pL * pl)) : 0;
    const clous = Math.ceil(surfaceCoffrage / 8);
    const perches = perc > 0 ? Math.ceil(longueurTotale * 2 * 1.5 / perc) : 0;

    const section_cm2 = cote1 * cote2;
    const madriers_par_col = section_cm2 <= 600 ? 4 : Math.ceil((section_cm2 / 600) * 4);
    const madriers = madriers_par_col * nombreColonnes;

    const aciersResult = aciers.map(a => ({
      section: a.section, nombre: a.nombre,
      barres: Math.ceil(a.nombre * h * nombreColonnes * 1.15 / 12)
    }));
    const cadres = esp > 0 ? Math.ceil(h / esp) * nombreColonnes : 0;

    return { volume: base.volume, ciment: base.ciment, sable: base.sable, gravier: base.gravier, planches, clous, perches, madriers, aciersResult, cadres, section_cm2 };
  }, [data, aciers]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions des colonnes</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Nombre de colonnes" value={data.nombreColonnes} onChange={v => update('nombreColonnes', v)} min={1} />
          <InputField label="Côté 1 (section)" unit="cm" value={data.cote1} onChange={v => update('cote1', v)} />
          <InputField label="Côté 2 (section)" unit="cm" value={data.cote2} onChange={v => update('cote2', v)} />
          <InputField label="Hauteur colonne" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
        {data.cote1 && data.cote2 && (
          <div className="mt-3 text-sm text-muted-foreground">
            Section : <strong>{data.cote1 * data.cote2} cm²</strong>
            {data.cote1 * data.cote2 <= 600 ? " → 4 madriers / colonne" : ` → ${Math.ceil((data.cote1 * data.cote2 / 600) * 4)} madriers / colonne`}
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage</h3>
        <div className="grid grid-cols-3 gap-4 max-w-md">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Long. perche" unit="cm" value={data.percheLength} onChange={v => update('percheLength', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm text-foreground/80">Aciers longitudinaux</h3>
          <Button variant="outline" size="sm" onClick={addAcier} className="h-8 text-xs gap-1.5"><Plus className="h-3.5 w-3.5" /> Ajouter</Button>
        </div>
        <div className="space-y-3">
          {aciers.map((a, i) => (
            <div key={i} className="flex items-end gap-3">
              <div className="flex-1">
                <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
                <Select value={a.section} onValueChange={v => updateAcier(i, 'section', v)}>
                  <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="w-24"><InputField label="Nombre" value={a.nombre} onChange={v => updateAcier(i, 'nombre', v)} min={1} /></div>
              {aciers.length > 1 && (
                <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10" onClick={() => removeAcier(i)}><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Cadres</h3>
        <div className="w-48"><InputField label="Espacement cadres" unit="cm" value={data.espacement} onChange={v => update('espacement', v)} /></div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
            <ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Madriers" value={result.madriers} unit="pièces" highlight />
            <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
            <ResultCard label="Perches" value={result.perches} unit="pièces" highlight />
            <ResultCard label="Clous" value={result.clous} unit="kg (~)" highlight />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Cadres" value={result.cadres} unit="pièces" highlight />
          </div>
          {result.aciersResult.length > 0 && (
            <div className="bg-card rounded-xl border p-5">
              <h4 className="font-semibold text-sm mb-3 text-foreground/80">Aciers longitudinaux</h4>
              <div className="space-y-2">
                {result.aciersResult.map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                    <span className="text-sm font-medium">{a.section} × {a.nombre}</span>
                    <span className="font-mono font-bold text-accent">{a.barres} barres <span className="text-xs text-muted-foreground font-normal">(de 12m)</span></span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}