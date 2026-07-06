import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcSemelleFilante, STEEL_SECTIONS, STEEL_DIAMETERS, round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function SemelleFilante() {
  const [data, setData] = useState({
    longueur: 0, base: 0, hauteur: 0,
    poutreLongueur: 0, poutreBase: 0, poutreHauteur: 0,
    dosage: 350,
  });
  const [dalleSteel, setDalleSteel] = useState({
    section: "HA 10", espacementX: 15, espacementY: 15, enrobage: 3, angleCrochet: "45_90",
  });
  const [aciersPoutre, setAciersPoutre] = useState([{ section: "HA 10", nombre: 4 }]);
  const [espacementCadres, setEspacementCadres] = useState(15);

  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const updateDS = (k, v) => setDalleSteel(p => ({ ...p, [k]: v }));
  const addAcier = () => setAciersPoutre(p => [...p, { section: "HA 8", nombre: 2 }]);
  const removeAcier = i => setAciersPoutre(p => p.filter((_, idx) => idx !== i));
  const updateAcier = (i, k, v) => setAciersPoutre(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    if (!data.longueur || !data.base || !data.hauteur) return null;
    const L = data.longueur/100, b = data.base/100, h = data.hauteur/100;
    const pL = data.poutreLongueur/100, pb = data.poutreBase/100, ph = data.poutreHauteur/100;
    const eX = dalleSteel.espacementX/100, eY = dalleSteel.espacementY/100, enr = dalleSteel.enrobage/100;
    const eCadres = espacementCadres/100;

    const r = calcSemelleFilante({ longueur: L, base: b, hauteur: h, poutreLongueur: pL, poutreBase: pb, poutreHauteur: ph, dosage: data.dosage });

    const dia = STEEL_DIAMETERS[dalleSteel.section] || 0.01;
    const crochet = dia * (dalleSteel.angleCrochet === "45_90" ? 12 : 15);
    const longX = round3((L - enr * 2) + crochet * 2);
    const nbX = Math.floor((b - 2 * enr) / eX) + 1;
    const barresX = Math.ceil(longX * nbX * 2 * 1.15 / 12);
    const longY = round3((b - enr * 2) + crochet * 2);
    const nbY = Math.floor((L - 2 * enr) / eY) + 1;
    const barresY = Math.ceil(longY * nbY * 2 * 1.15 / 12);

    const aciersResult = aciersPoutre.map(a => ({
      section: a.section, nombre: a.nombre,
      barres: Math.ceil(a.nombre * (pL || L) * 1.15 / 12),
    }));

    const longueurPoutre = pL || L;
    const perimCadre = round3(2 * (pb + ph) + 0.12);
    const nombreCadres = eCadres > 0 ? Math.ceil(longueurPoutre / eCadres) : 0;
    const barresCadres = Math.ceil(nombreCadres * perimCadre * 1.15 / 12);

    return { ...r, longX, nbX, barresX, longY, nbY, barresY, aciersResult, perimCadre, nombreCadres, barresCadres };
  }, [data, dalleSteel, aciersPoutre, espacementCadres]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Semelle (base)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Base (largeur)" unit="cm" value={data.base} onChange={v => update('base', v)} />
          <InputField label="Hauteur" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Aciers base (dalle) — 2 lits identiques</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
            <Select value={dalleSteel.section} onValueChange={v => updateDS('section', v)}>
              <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <InputField label="Espacement X" unit="cm" value={dalleSteel.espacementX} onChange={v => updateDS('espacementX', v)} />
          <InputField label="Espacement Y" unit="cm" value={dalleSteel.espacementY} onChange={v => updateDS('espacementY', v)} />
          <InputField label="Enrobage" unit="cm" value={dalleSteel.enrobage} onChange={v => updateDS('enrobage', v)} />
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Angle du crochet</Label>
            <Select value={dalleSteel.angleCrochet} onValueChange={v => updateDS('angleCrochet', v)}>
              <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="45_90">45° à 90° (×12)</SelectItem>
                <SelectItem value="90_135">90° à 135° (×15)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Poutre de rigidité</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="cm" value={data.poutreLongueur} onChange={v => update('poutreLongueur', v)} />
          <InputField label="Base" unit="cm" value={data.poutreBase} onChange={v => update('poutreBase', v)} />
          <InputField label="Hauteur" unit="cm" value={data.poutreHauteur} onChange={v => update('poutreHauteur', v)} />
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-muted-foreground">Aciers longitudinaux poutre</p>
            <Button variant="outline" size="sm" onClick={addAcier} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Ajouter</Button>
          </div>
          {aciersPoutre.map((a, i) => (
            <div key={i} className="flex items-end gap-3 mb-2">
              <div className="flex-1">
                <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
                <Select value={a.section} onValueChange={v => updateAcier(i, 'section', v)}>
                  <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="w-24"><InputField label="Nombre" value={a.nombre} onChange={v => updateAcier(i, 'nombre', v)} min={1} /></div>
              {aciersPoutre.length > 1 && (
                <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10" onClick={() => removeAcier(i)}><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
          ))}
          <div className="mt-3 w-48">
            <InputField label="Espacement cadres" unit="cm" value={espacementCadres} onChange={setEspacementCadres} />
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dosage</h3>
        <div className="w-48"><InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} /></div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Vol. semelle" value={result.volumeSemelle} unit="m³" />
            <ResultCard label="Vol. poutre" value={result.volumePoutre} unit="m³" />
            <ResultCard label="Volume total" value={result.volumeTotal} unit="m³" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
            <ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />
          </div>
          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Aciers base — 2 lits</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                <span className="text-sm">Sens X — {result.nbX} × {result.longX}m × 2 lits</span>
                <strong className="text-accent font-mono">{result.barresX} barres (12m)</strong>
              </div>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                <span className="text-sm">Sens Y — {result.nbY} × {result.longY}m × 2 lits</span>
                <strong className="text-accent font-mono">{result.barresY} barres (12m)</strong>
              </div>
            </div>
          </div>
          {result.aciersResult.length > 0 && (
            <div className="bg-card rounded-xl border p-4">
              <h4 className="font-semibold text-sm mb-3 text-foreground/80">Aciers longitudinaux poutre</h4>
              <div className="space-y-2">
                {result.aciersResult.map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                    <span className="text-sm font-medium">{a.section} × {a.nombre}</span>
                    <strong className="text-accent font-mono">{a.barres} barres (12m)</strong>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-primary/5 border border-primary/20">
                  <span className="text-sm">Cadres ({result.nombreCadres} × {result.perimCadre}m)</span>
                  <strong className="text-primary font-mono">{result.barresCadres} barres (12m)</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}