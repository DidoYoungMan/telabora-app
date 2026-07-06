import { useState, useMemo } from "react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import OuverturesList from "./OuverturesList";
import { STEEL_SECTIONS, round2, round3 } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function MurBancheForm() {
  const [data, setData] = useState({
    longueur: 0, hauteur: 0, epaisseur: 0, dosage: 350,
    espacementAciersInf: 15, espacementAciersSup: 15,
    plancheLongueur: 250, plancheLargeur: 30, volumeBenne: 0,
  });
  const [portes, setPortes] = useState([]);
  const [fenetres, setFenetres] = useState([]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));

  const addPorte = () => setPortes(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removePorte = i => setPortes(p => p.filter((_, idx) => idx !== i));
  const updatePorte = (i, k, v) => setPortes(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));
  const addFenetre = () => setFenetres(p => [...p, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeFenetre = i => setFenetres(p => p.filter((_, idx) => idx !== i));
  const updateFenetre = (i, k, v) => setFenetres(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    if (!data.longueur || !data.hauteur || !data.epaisseur) return null;
    const longueur = data.longueur/100, hauteur = data.hauteur/100, epaisseur = data.epaisseur/100;
    const espacementAciersInf = data.espacementAciersInf/100;
    const plancheLongueur = data.plancheLongueur/100, plancheLargeur = data.plancheLargeur/100;

    const surfaceOuvertures = [...portes, ...fenetres].reduce((s, o) => s + o.nombre * o.longueur * o.hauteur, 0);
    const surfaceNette = round2(longueur * hauteur - surfaceOuvertures);
    const volume = round3(surfaceNette * epaisseur);
    const ciment = round2((volume * data.dosage) / 50);
    const sable = round3(volume * 0.4);
    const gravier = round3(volume * 0.8);

    // Aciers — dalle verticale, 2 lits
    const barresInfX = espacementAciersInf > 0 ? Math.ceil((longueur * hauteur * 1.15) / (espacementAciersInf * 12)) : 0;
    const barresInfY = espacementAciersInf > 0 ? Math.ceil((hauteur * longueur * 1.15) / (espacementAciersInf * 12)) : 0;
    const barresSupX = Math.ceil(barresInfX / 2);
    const barresSupY = Math.ceil(barresInfY / 2);

    // Coffrage × 2 (deux faces)
    const surfaceCoffrage = surfaceNette * 2 * 1.15;
    const surfacePlanche = plancheLongueur * plancheLargeur;
    const planches = surfacePlanche > 0 ? Math.ceil(surfaceCoffrage / surfacePlanche) : 0;

    const benneSable = data.volumeBenne > 0 ? Math.ceil(sable / data.volumeBenne) : null;
    const benneGravier = data.volumeBenne > 0 ? Math.ceil(gravier / data.volumeBenne) : null;

    return { surfaceNette, volume, ciment, sable, gravier, planches, barresInfX, barresInfY, barresSupX, barresSupY, benneSable, benneGravier };
  }, [data, portes, fenetres]);

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs font-semibold text-primary">
        Mur banché — béton coulé en coffrage (dalle verticale, 2 lits)
      </div>
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du mur</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur" unit="m" value={data.longueur} onChange={v => update('longueur', v)} />
          <InputField label="Hauteur" unit="m" value={data.hauteur} onChange={v => update('hauteur', v)} />
          <InputField label="Épaisseur" unit="m" value={data.epaisseur} onChange={v => update('epaisseur', v)} />
        </div>
      </div>

      <OuverturesList title="Portes" items={portes} onAdd={addPorte} onRemove={removePorte} onUpdate={updatePorte} />
      <OuverturesList title="Fenêtres" items={fenetres} onAdd={addFenetre} onRemove={removeFenetre} onUpdate={updateFenetre} />

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Armatures — 2 lits</h3>
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <InputField label="Espac. lit inf." unit="cm" value={data.espacementAciersInf} onChange={v => update('espacementAciersInf', v)} />
          <InputField label="Espac. lit sup." unit="cm" value={data.espacementAciersSup} onChange={v => update('espacementAciersSup', v)} />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Lit supérieur = moitié du lit inférieur.</p>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage & Dosage</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton" value={result.volume} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable > 1 ? 's' : ''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier > 1 ? 's' : ''}</p>}</div>
          </div>
          <ResultCard label="Planches coffrage (×2 faces)" value={result.planches} unit="pièces" highlight />
          <div className="bg-card rounded-xl border p-4">
            <h4 className="font-semibold text-sm mb-3 text-foreground/80">Armatures</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit inférieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresInfX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresInfY} barres</strong></div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                <p className="text-xs font-semibold text-muted-foreground uppercase">Lit supérieur</p>
                <div className="flex justify-between text-sm"><span>Sens X</span><strong className="text-accent">{result.barresSupX} barres</strong></div>
                <div className="flex justify-between text-sm"><span>Sens Y</span><strong className="text-accent">{result.barresSupY} barres</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}