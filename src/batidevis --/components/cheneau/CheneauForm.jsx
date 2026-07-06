import { useState, useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import InputField from "../InputField";
import ResultCard from "../ResultCard";
import { round2, round3, STEEL_SECTIONS } from "../../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function CheneauForm() {
  const [data, setData] = useState({
    longueur: 0,
    // Dalle
    largeurDalle: 40, epaisseurDalle: 10,
    espacementAciersLongDalle: 15,
    espacementAciersTransv: 20,
    // Poutre
    largeurPoutre: 20, hauteurPoutre: 25,
    espacementCadres: 15,
    dosage: 350,
    plancheLongueur: 250, plancheLargeur: 30,
    madrieurLongueur: 300, espacementMadriers: 50,
    volumeBenne: 0,
  });
  const [aciersLongPoutre, setAciersLongPoutre] = useState([{ section: "HA 10", nombre: 4 }]);
  const update = (k, v) => setData(p => ({ ...p, [k]: v }));
  const addAcier = () => setAciersLongPoutre(p => [...p, { section: "HA 8", nombre: 2 }]);
  const removeAcier = i => setAciersLongPoutre(p => p.filter((_, idx) => idx !== i));
  const updateAcier = (i, k, v) => setAciersLongPoutre(p => p.map((a, idx) => idx === i ? { ...a, [k]: v } : a));

  const result = useMemo(() => {
    const longueur = data.longueur/100;
    const largeurDalle = data.largeurDalle/100, epaisseurDalle = data.epaisseurDalle/100;
    const espacementAciersLongDalle = data.espacementAciersLongDalle/100;
    const espacementAciersTransv = data.espacementAciersTransv/100;
    const largeurPoutre = data.largeurPoutre/100, hauteurPoutre = data.hauteurPoutre/100;
    const espacementCadres = data.espacementCadres/100;
    const dosage = data.dosage;
    const plancheLongueur = data.plancheLongueur/100, plancheLargeur = data.plancheLargeur/100;
    const madrieurLongueur = data.madrieurLongueur/100, espacementMadriers = data.espacementMadriers/100;
    const volumeBenne = data.volumeBenne;
    if (!longueur || !largeurDalle || !largeurPoutre) return null;

    // Béton
    const volumeDalle = longueur * largeurDalle * epaisseurDalle;
    const volumePoutre = longueur * largeurPoutre * hauteurPoutre;
    const volumeTotal = round3(volumeDalle + volumePoutre);
    const ciment = round2((volumeTotal * dosage) / 50);
    const sable = round3(volumeTotal * 0.4);
    const gravier = round3(volumeTotal * 0.8);
    const benneSable = volumeBenne > 0 ? Math.ceil(sable / volumeBenne) : null;
    const benneGravier = volumeBenne > 0 ? Math.ceil(gravier / volumeBenne) : null;

    // Aciers longitudinaux — partie DALLE: (largeur / espac) × longueur
    const nbBDalleUnit = espacementAciersLongDalle > 0 ? Math.ceil(largeurDalle / espacementAciersLongDalle) : 0;
    const totalLongDalle = nbBDalleUnit * longueur; // longueur totale d'acier dalle

    // Aciers longitudinaux — partie POUTRE (entrée utilisateur)
    const totalLongPoutre = aciersLongPoutre.reduce((sum, a) => sum + a.nombre * longueur, 0);

    // Total longitudinal → barres de 12m
    const barresLongTotal = Math.ceil((totalLongDalle + totalLongPoutre) * 1.15 / 12);

    // Cadres poutre: nb cadres × longueur cadre = 2*(larg+haut) + crochets (≈2×0.06)
    const longueurCadre = round3(2 * (largeurPoutre + hauteurPoutre) + 0.12);
    const nombreCadres = espacementCadres > 0 ? Math.ceil(longueur / espacementCadres) : 0;
    const barresCadres = Math.ceil(nombreCadres * longueurCadre * 1.15 / 12);

    // Aciers transversaux: (longueur / espac_transv) pièces × (largeur_dalle + 3 côtés poutre)
    const longueurPieceTransv = round3(largeurDalle + largeurPoutre + 2 * hauteurPoutre);
    const nombrePiecesTransv = espacementAciersTransv > 0 ? Math.ceil(longueur / espacementAciersTransv) : 0;
    const barresTransvTotal = Math.ceil(nombrePiecesTransv * longueurPieceTransv * 1.15 / 12);

    // Planches
    const surfaceCoffrage = (longueur * (largeurDalle + largeurPoutre + 2 * hauteurPoutre)) * 1.15;
    const surfacePlanche = plancheLongueur * plancheLargeur;
    const planches = surfacePlanche > 0 ? Math.ceil(surfaceCoffrage / surfacePlanche) : 0;

    // Madriers
    const madriers = madrieurLongueur > 0
      ? Math.ceil(((longueur / espacementMadriers) * 2 * (largeurDalle + largeurPoutre)) / madrieurLongueur) : 0;

    return {
      volumeTotal, ciment, sable, gravier, benneSable, benneGravier,
      nbBDalleUnit, totalLongDalle,
      longueurCadre, nombreCadres, barresCadres,
      longueurPieceTransv, nombrePiecesTransv, barresTransvTotal,
      barresLongTotal, planches, madriers,
    };
  }, [data, aciersLongPoutre]);

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions générales</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Longueur chéneau" unit="cm" value={data.longueur} onChange={v => update('longueur', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dalle</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Largeur dalle" unit="cm" value={data.largeurDalle} onChange={v => update('largeurDalle', v)} />
          <InputField label="Épaisseur dalle" unit="cm" value={data.epaisseurDalle} onChange={v => update('epaisseurDalle', v)} />
          <InputField label="Espac. aciers long. dalle" unit="cm" value={data.espacementAciersLongDalle} onChange={v => update('espacementAciersLongDalle', v)} />
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Poutre rectangulaire</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Largeur poutre" unit="cm" value={data.largeurPoutre} onChange={v => update('largeurPoutre', v)} />
          <InputField label="Hauteur poutre" unit="cm" value={data.hauteurPoutre} onChange={v => update('hauteurPoutre', v)} />
          <InputField label="Espac. cadres" unit="cm" value={data.espacementCadres} onChange={v => update('espacementCadres', v)} />
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-muted-foreground">Aciers longitudinaux poutre</p>
            <Button variant="outline" size="sm" onClick={addAcier} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" /> Ajouter</Button>
          </div>
          {aciersLongPoutre.map((a, i) => (
            <div key={i} className="flex items-end gap-3 mb-2">
              <div className="flex-1">
                <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Section</Label>
                <Select value={a.section} onValueChange={v => updateAcier(i, 'section', v)}>
                  <SelectTrigger className="h-10 font-mono text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>{STEEL_SECTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="w-24"><InputField label="Nombre" value={a.nombre} onChange={v => updateAcier(i, 'nombre', v)} min={1} /></div>
              {aciersLongPoutre.length > 1 && (
                <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10" onClick={() => removeAcier(i)}><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Aciers transversaux & Dosage</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InputField label="Espac. aciers transv." unit="cm" value={data.espacementAciersTransv} onChange={v => update('espacementAciersTransv', v)} />
          <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={v => update('dosage', v)} />
        </div>
        {data.longueur > 0 && data.largeurDalle > 0 && data.largeurPoutre > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            Long. pièce transv. = larg. dalle + larg. poutre + 2×haut. poutre = <strong>{round3(data.largeurDalle + data.largeurPoutre + 2 * data.hauteurPoutre)} m</strong>
          </p>
        )}
      </div>

      <div className="bg-card rounded-xl border p-5">
        <h3 className="font-semibold text-sm mb-4 text-foreground/80">Coffrage & Benne</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputField label="Long. planche" unit="cm" value={data.plancheLongueur} onChange={v => update('plancheLongueur', v)} />
          <InputField label="Larg. planche" unit="cm" value={data.plancheLargeur} onChange={v => update('plancheLargeur', v)} />
          <InputField label="Long. madrier" unit="cm" value={data.madrieurLongueur} onChange={v => update('madrieurLongueur', v)} />
          <InputField label="Espac. madriers" unit="cm" value={data.espacementMadriers} onChange={v => update('espacementMadriers', v)} />
          <InputField label="Volume benne" unit="m³" value={data.volumeBenne} onChange={v => update('volumeBenne', v)} />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <ResultCard label="Volume béton" value={result.volumeTotal} unit="m³" />
            <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
            <div><ResultCard label="Sable" value={result.sable} unit="m³" highlight />{result.benneSable && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneSable} benne{result.benneSable>1?'s':''}</p>}</div>
            <div><ResultCard label="Gravier" value={result.gravier} unit="m³" highlight />{result.benneGravier && <p className="text-xs text-center text-muted-foreground mt-1">≈ {result.benneGravier} benne{result.benneGravier>1?'s':''}</p>}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ResultCard label="Planches" value={result.planches} unit="pièces" highlight />
            <ResultCard label="Madriers" value={result.madriers} unit="pièces" highlight />
          </div>
          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Aciers longitudinaux</h4>
            <div className="text-xs text-muted-foreground">Dalle : {result.nbBDalleUnit} barres/m × {data.longueur}m | Poutre : aciers saisis — total × 1,15 ÷ 12</div>
            <ResultCard label="Total aciers longitudinaux" value={result.barresLongTotal} unit="barres HA (12m)" highlight />
            <div className="mt-2">
              <div className="text-xs text-muted-foreground mb-1">Cadres poutre ({result.nombreCadres} × {result.longueurCadre}m)</div>
              <ResultCard label="Barres cadres" value={result.barresCadres} unit="barres HA (12m)" highlight />
            </div>
          </div>
          <div className="bg-card rounded-xl border p-4 space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Aciers transversaux</h4>
            <div className="text-xs text-muted-foreground">{result.nombrePiecesTransv} pièces × {result.longueurPieceTransv}m × 1,15 ÷ 12</div>
            <ResultCard label="Total aciers transversaux" value={result.barresTransvTotal} unit="barres HA (12m)" highlight />
          </div>
        </div>
      )}
    </div>
  );
}