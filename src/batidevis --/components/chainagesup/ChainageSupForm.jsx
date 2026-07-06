import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcLongrine, STEEL_SECTIONS } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ChainageSupForm() {
  const [data, setData] = useState({
    longueur: 0, hauteur: 0, epaisseur: 0, dosage: 350,
    plancheLongueur: 250, plancheLargeur: 30,
    percheLength: 400, espacement: 15,
    longueurPortes: 0, longueurFenetres: 0,
  });
  const [aciers, setAciers] = useState([{ section: "HA 10", nombre: 4 }]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const addAcier = () => setAciers(p => [...p, { section: "HA 8", nombre: 2 }]);
  const removeAcier = i => setAciers(p => p.filter((_, idx) => idx !== i));
  const updateAcier = (i, k, v) => setAciers(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    const L = data.longueur/100, h = data.hauteur/100, e = data.epaisseur/100;
    if (!L || !h || !e) return null;
    const base = calcLongrine({
      longueur: L, hauteur: h, epaisseur: e, dosage: data.dosage,
      plancheLongueur: data.plancheLongueur/100, plancheLargeur: data.plancheLargeur/100,
      aciers, espacement: data.espacement/100, percheLength: data.percheLength/100
    });
    const percheEtais = Math.ceil((data.longueurPortes/100 + data.longueurFenetres/100) / 0.5);
    return { ...base, percheEtais };
  }, [data, aciers]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Épaisseur" unit="cm" value={data.epaisseur} onChange={v => update('epaisseur', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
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
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Étais (perches d'étaiement)</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Long. totale portes" unit="cm" value={data.longueurPortes} onChange={v => update('longueurPortes', v)} />
          <InputField label="Long. totale fenêtres" unit="cm" value={data.longueurFenetres} onChange={v => update('longueurFenetres', v)} />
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
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Cadres / Épingles</h3>
        <div className="w-48"><InputField label="Espacement" unit="cm" value={data.espacement} onChange={v => update('espacement', v)} /></div>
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
            <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
            <ResultCard label="Perches coffrage" value={result.perches} unit="pièces" highlight />
            <ResultCard label="Perches étais" value={result.percheEtais} unit="pièces" highlight />
            <ResultCard label="Clous" value={result.clous} unit="kg (~)" highlight />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Cadres/Épingles" value={result.cadres} unit="pièces" highlight />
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