import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { calcSemelleIsolee, STEEL_SECTIONS, STEEL_DIAMETERS, round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function SemelleIsolee() {
  const [data, setData] = useState({
    baseCote1: 0, baseCote2: 0, baseHauteur: 0,
    futCote1: 0, futCote2: 0, futHauteur: 0,
    dosage: 350, nombre: 1,
  });
  const [steel, setSteel] = useState({
    section: "HA 10", espacementX: 15, espacementY: 15,
    enrobage: 3, angleCrochet: "45_90", nLits: 1,
  });
  const [fut, setFut] = useState({
    section: "HA 10", nombreBarres: 4,
    angleCrochet: "45_90", hauteurLongrine: 0,
  });

  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const updateS = (k, v) => setSteel(p => ({ ...p, [k]: v }));
  const updateF = (k, v) => setFut(p => ({ ...p, [k]: v }));

  const result = useMemo(() => {
    if (!data.baseCote1 || !data.baseCote2 || !data.baseHauteur) return null;
    // Convert cm → m
    const bC1 = data.baseCote1/100, bC2 = data.baseCote2/100, bH = data.baseHauteur/100;
    const fC1 = data.futCote1/100, fC2 = data.futCote2/100, fH = data.futHauteur/100;
    const eX = steel.espacementX/100, eY = steel.espacementY/100, enr = steel.enrobage/100;
    const hLong = fut.hauteurLongrine/100;

    const r = calcSemelleIsolee({ baseCote1: bC1, baseCote2: bC2, baseHauteur: bH, futCote1: fC1, futCote2: fC2, futHauteur: fH, dosage: data.dosage });
    const scaled = {
      ...r,
      volumeTotal: round3(r.volumeTotal * data.nombre),
      ciment: round2(r.ciment * data.nombre),
      sable: round3(r.sable * data.nombre),
      gravier: round3(r.gravier * data.nombre),
    };

    const dia = STEEL_DIAMETERS[steel.section] || 0.01;
    const mult = steel.angleCrochet === "45_90" ? 12 : 15;
    const crochet = dia * mult;
    const longueurAcierX = round3((bC1 - enr * 2) + crochet * 2);
    const nombreAciersX = Math.floor((bC2 - 2 * enr) / eX) + 1;
    const barresX = Math.ceil(longueurAcierX * nombreAciersX * steel.nLits * data.nombre * 1.15 / 12);
    const longueurAcierY = round3((bC2 - enr * 2) + crochet * 2);
    const nombreAciersY = Math.floor((bC1 - 2 * enr) / eY) + 1;
    const barresY = Math.ceil(longueurAcierY * nombreAciersY * steel.nLits * data.nombre * 1.15 / 12);

    let barresFut = 0;
    if (data.futCote1 && data.futCote2 && data.futHauteur) {
      const diaF = STEEL_DIAMETERS[fut.section] || 0.01;
      const multF = fut.angleCrochet === "45_90" ? 12 : 15;
      const longueurAttente = diaF * 50;
      const longueurBarreFut = fH + longueurAttente + hLong;
      barresFut = Math.ceil(fut.nombreBarres * longueurBarreFut * data.nombre * 1.15 / 12);
    }

    return { ...scaled, longueurAcierX, nombreAciersX, barresX, longueurAcierY, nombreAciersY, barresY, barresFut };
  }, [data, steel, fut]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de la base</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Nombre" value={data.nombre} onChange={v => update('nombre', v)} min={1} />
          <InputField label="Côté 1" unit="cm" value={data.baseCote1} onChange={v => update('baseCote1', v)} />
          <InputField label="Côté 2" unit="cm" value={data.baseCote2} onChange={v => update('baseCote2', v)} />
          <InputField label="Hauteur" unit="cm" value={data.baseHauteur} onChange={v => update('baseHauteur', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Fût de colonne</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Côté 1" unit="cm" value={data.futCote1} onChange={v => update('futCote1', v)} />
          <InputField label="Côté 2" unit="cm" value={data.futCote2} onChange={v => update('futCote2', v)} />
          <InputField label="Hauteur" unit="cm" value={data.futHauteur} onChange={v => update('futHauteur', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Aciers de la semelle</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
            <Select value={steel.section} onValueChange={v => updateS('section', v)}>
              <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <InputField label="Espacement X" unit="cm" value={steel.espacementX} onChange={v => updateS('espacementX', v)} />
          <InputField label="Espacement Y" unit="cm" value={steel.espacementY} onChange={v => updateS('espacementY', v)} />
          <InputField label="Enrobage" unit="cm" value={steel.enrobage} onChange={v => updateS('enrobage', v)} />
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Angle du crochet</Label>
            <Select value={steel.angleCrochet} onValueChange={v => updateS('angleCrochet', v)}>
              <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="45_90">45° à 90° (×12)</SelectItem>
                <SelectItem value="90_135">90° à 135° (×15)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Nombre de lits</Label>
            <Select value={String(steel.nLits)} onValueChange={v => updateS('nLits', parseInt(v))}>
              <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 lit</SelectItem>
                <SelectItem value="2">2 lits</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {(data.futCote1 > 0 || data.futHauteur > 0) && (
        <div className="bg-card rounded-xl border p-5">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">Aciers du fût de colonne</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
              <Select value={fut.section} onValueChange={v => updateF('section', v)}>
                <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <InputField label="Nombre de barres" value={fut.nombreBarres} onChange={v => updateF('nombreBarres', v)} min={1} />
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Angle du crochet</Label>
              <Select value={fut.angleCrochet} onValueChange={v => updateF('angleCrochet', v)}>
                <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="45_90">45° à 90° (×12)</SelectItem>
                  <SelectItem value="90_135">90° à 135° (×15)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField label="Haut. longrine" unit="cm" value={fut.hauteurLongrine} onChange={v => updateF('hauteurLongrine', v)} />
          </div>
        </div>
      )}

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dosage</h3>
        <div className="w-48">
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats ({data.nombre} semelle{data.nombre > 1 ? 's' : ''})</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume total" value={result.volumeTotal} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
            <ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />
          </div>
          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Aciers semelle ({steel.nLits} lit{steel.nLits > 1 ? 's' : ''})</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                <span className="text-sm">Sens X — {result.nombreAciersX} barres × {result.longueurAcierX}m × {steel.nLits} lit(s)</span>
                <strong className="text-accent font-mono">{result.barresX} barres (12m)</strong>
              </div>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-accent/5 border border-accent/20">
                <span className="text-sm">Sens Y — {result.nombreAciersY} barres × {result.longueurAcierY}m × {steel.nLits} lit(s)</span>
                <strong className="text-accent font-mono">{result.barresY} barres (12m)</strong>
              </div>
              {result.barresFut > 0 && (
                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-primary/5 border border-primary/20">
                  <span className="text-sm">Fût colonne — {fut.nombreBarres} barres</span>
                  <strong className="text-primary font-mono">{result.barresFut} barres (12m)</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}