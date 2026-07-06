import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3, STEEL_SECTIONS } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function NervureForm() {
  const [data, setData] = useState({
    longueur: 0, largeur: 0, hauteur: 0, dosage: 350,
    espacementCadres: 15, espacementEpingles: 30, crochet: 6,
    plancheLongueur: 250, plancheLargeur: 30,
    percheLength: 400, espacementChevrons: 50, volumeBenne: 0,
  });
  const [aciers, setAciers] = useState([{ section: "HA 10", nombre: 4 }]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const addAcier = () => setAciers(p => [...p, { section: "HA 8", nombre: 2 }]);
  const removeAcier = i => setAciers(p => p.filter((_, idx) => idx !== i));
  const updateAcier = (i, k, v) => setAciers(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    const longueur = data.longueur/100, largeur = data.largeur/100, hauteur = data.hauteur/100;
    const dosage = data.dosage;
    const espacementCadres = data.espacementCadres/100, espacementEpingles = data.espacementEpingles/100, crochet = data.crochet/100;
    const plancheLongueur = data.plancheLongueur/100, plancheLargeur = data.plancheLargeur/100;
    const percheLength = data.percheLength/100, espacementChevrons = data.espacementChevrons/100;
    if (!longueur || !largeur || !hauteur) return null;

    const b = largeur; const h = hauteur;

    // Béton
    const volume = round3(longueur * b * h);
    const ciment = round2((volume * dosage) / 50);
    const sable = round3(volume * 0.4);
    const gravier = round3(volume * 0.8);

    // Aciers longitudinaux
    const aciersResult = aciers.map(a => ({
      section: a.section, nombre: a.nombre,
      barres: Math.ceil(a.nombre * longueur * 1.15 / 12)
    }));

    // Cadres: longueur_cadre = 2*(b+h) + 2*crochet
    const longueurCadre = 2 * (b + h) + 2 * crochet;
    const nombreCadres = espacementCadres > 0 ? Math.ceil(longueur / espacementCadres) : 0;
    const barresCadres = Math.ceil(nombreCadres * longueurCadre / 12);

    // Épingles: h + 2*crochet
    const longueurEpingle = h + 2 * crochet;
    const nombreEpingles = espacementEpingles > 0 ? Math.ceil(longueur / espacementEpingles) : 0;
    const barresEpingles = Math.ceil(nombreEpingles * longueurEpingle / 12);

    // Coffrage: fond + 2 côtés
    const surfaceCoffrage = longueur * (b + 2 * h) * 1.15;
    const planches = plancheLongueur * plancheLargeur > 0
      ? Math.ceil(surfaceCoffrage / (plancheLongueur * plancheLargeur)) : 0;
    const clous = Math.ceil(surfaceCoffrage / 8);
    const perches = percheLength > 0 ? Math.ceil(longueur * 2 * 1.5 / percheLength) : 0;

    // Chevrons (tous les 50cm le long de la nervure × 2 pour les deux rives)
    const chevrons = espacementChevrons > 0 ? Math.ceil(longueur / espacementChevrons) * 2 : 0;
    // Cales (1 cale tous les 50cm)
    const cales = Math.ceil(longueur / 0.5);

    const benneSable = data.volumeBenne > 0 ? Math.ceil(sable / data.volumeBenne) : null;
    const benneGravier = data.volumeBenne > 0 ? Math.ceil(gravier / data.volumeBenne) : null;
    return { volume, ciment, sable, gravier, benneSable, benneGravier, aciersResult, nombreCadres, barresCadres, longueurCadre: round3(longueurCadre),
      nombreEpingles, barresEpingles, longueurEpingle: round3(longueurEpingle), planches, clous, perches, chevrons, cales };
  }, [data, aciers]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions de la nervure</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Longueur" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Largeur (b)" unit="cm" value={data.largeur} onChange={v => update('largeur', v)} />
          <InputField label="Hauteur (h)" unit="cm" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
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
                <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10" onClick={() => removeAcier(i)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Cadres & Épingles</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Espac. cadres" unit="cm" value={data.espacementCadres} onChange={v => update('espacementCadres', v)} />
          <InputField label="Espac. épingles" unit="cm" value={data.espacementEpingles} onChange={v => update('espacementEpingles', v)} />
          <InputField label="Longueur crochet" unit="cm" value={data.crochet} onChange={v => update('crochet', v)} />
        </div>
        {data.largeur && data.hauteur && (
          <div className="mt-3 text-xs text-muted-foreground space-y-0.5">
            <div>Longueur cadre : 2×({data.largeur}+{data.hauteur}) + 2×{data.crochet} = <strong>{round3(2*(data.largeur+data.hauteur)+2*data.crochet)} m</strong></div>
            <div>Longueur épingle : {data.hauteur} + 2×{data.crochet} = <strong>{round3(data.hauteur+2*data.crochet)} m</strong></div>
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Long. perche" unit="cm" value={data.percheLength} onChange={v => update('percheLength', v)} />
          <InputField label="Espac. chevrons" unit="cm" value={data.espacementChevrons} onChange={v => update('espacementChevrons', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable>1?'s':''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier>1?'s':''}</p>}</div>
          </div>
          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Armatures transversales</h4>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label={`Cadres (${result.nombreCadres} × ${result.longueurCadre}m)`} value={result.barresCadres} unit="barres HA (12m)" highlight />
              <ResultCard label={`Épingles (${result.nombreEpingles} × ${result.longueurEpingle}m)`} value={result.barresEpingles} unit="barres HA (12m)" highlight />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
            <ResultCard label="Perches" value={result.perches} unit="pièces" highlight />
            <ResultCard label="Clous" value={result.clous} unit="kg (~)" highlight />
            <ResultCard label="Chevrons" value={result.chevrons} unit="pièces" highlight />
            <ResultCard label="Cales" value={result.cales} unit="pièces" highlight />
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