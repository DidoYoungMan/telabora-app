import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcFondationFilante } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function FondationFilante() {
  const [data, setData] = useState({
    type: 'moellons',
    longueur: 0, epaisseurCm: 0, hauteurCm: 0,
    dosage: 250,
    blocLongueur: 0, blocLargeur: 0, blocHauteur: 0,
  });

  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));

  const result = useMemo(() => {
    if (data.longueur && data.epaisseurCm && data.hauteurCm) {
      return calcFondationFilante(data);
    }
    return null;
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Type de matériau</h3>
        <div className="w-64">
          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matériau</Label>
          <Select value={data.type} onValueChange={(v) => update('type', v)}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="moellons">Moellons</SelectItem>
              <SelectItem value="briques">Briques</SelectItem>
              <SelectItem value="blocs">Blocs</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Longueur totale" unit="m" value={data.longueur} onChange={(v) => update('longueur', v)} />
          <InputField label="Épaisseur" unit="cm" value={data.epaisseurCm} onChange={(v) => update('epaisseurCm', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteurCm} onChange={(v) => update('hauteurCm', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={(v) => update('dosage', v)} />
        </div>
      </div>

      {(data.type === 'briques' || data.type === 'blocs') && (
        <div className="bg-card rounded-xl border p-5">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du {data.type === 'briques' ? 'brique' : 'bloc'}</h3>
          <div className="grid grid-cols-3 gap-4">
            <InputField label="Longueur" unit="cm" value={data.blocLongueur} onChange={(v) => update('blocLongueur', v)} />
            <InputField label="Largeur" unit="cm" value={data.blocLargeur} onChange={(v) => update('blocLargeur', v)} />
            <InputField label="Hauteur" unit="cm" value={data.blocHauteur} onChange={(v) => update('blocHauteur', v)} />
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume total" value={result.volumeTotal} unit="m³" />
            {result.volumeMoellon !== undefined && (
              <ResultCard label="Vol. moellons" value={result.volumeMoellon} unit="m³" />
            )}
            {result.nombreBlocs !== undefined && (
              <ResultCard label={`Nbre ${data.type}`} value={result.nombreBlocs} unit="pièces" highlight />
            )}
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
            {result.gravier !== undefined && (
              <ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />
            )}
          </div>
        </div>
      )}
    </div>
  );
}