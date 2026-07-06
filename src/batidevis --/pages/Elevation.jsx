import { useState, useMemo } from "react";
import { BrickWall } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import InputField from "../components/InputField";
import ResultCard from "../components/ResultCard";
import OuverturesList from "../components/elevation/OuverturesList";
import PignonsList from "../components/elevation/PignonsList";
import { calcElevationMur } from "../lib/calculations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function Elevation() {
  const [data, setData] = useState({
    longueurMur: 0, hauteurMur: 0, epaisseurMur: 0,
    typeMateriau: 'brique_cuite',
    dosage: 250,
    blocLongueur: 0, blocLargeur: 0, blocHauteur: 0,
  });

  const [pignons, setPignons] = useState([]);
  const [portes, setPortes] = useState([]);
  const [fenetres, setFenetres] = useState([]);

  const update = (key, val) => setData(prev => ({ ...prev, [key]: val }));

  const addPignon = () => setPignons(prev => [...prev, { nombre: 1, base: 0, hauteur: 0 }]);
  const removePignon = (i) => setPignons(prev => prev.filter((_, idx) => idx !== i));
  const updatePignon = (i, key, val) => setPignons(prev => prev.map((p, idx) => idx === i ? { ...p, [key]: val } : p));

  const addPorte = () => setPortes(prev => [...prev, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removePorte = (i) => setPortes(prev => prev.filter((_, idx) => idx !== i));
  const updatePorte = (i, key, val) => setPortes(prev => prev.map((p, idx) => idx === i ? { ...p, [key]: val } : p));

  const addFenetre = () => setFenetres(prev => [...prev, { nombre: 1, longueur: 0, hauteur: 0 }]);
  const removeFenetre = (i) => setFenetres(prev => prev.filter((_, idx) => idx !== i));
  const updateFenetre = (i, key, val) => setFenetres(prev => prev.map((p, idx) => idx === i ? { ...p, [key]: val } : p));

  const ouvertures = [...portes, ...fenetres];

  const result = useMemo(() => {
    if (data.longueurMur && data.hauteurMur && data.epaisseurMur) {
      return calcElevationMur({
        ...data,
        pignons,
        ouvertures,
      });
    }
    return null;
  }, [data, pignons, portes, fenetres]);

  return (
    <div>
      <SectionHeader
        icon={BrickWall}
        title="Élévation du Mur"
        subtitle="Calcul des matériaux pour les murs avec ouvertures"
      />

      <div className="space-y-6">
        {/* Dimensions mur */}
        <div className="bg-card rounded-xl border p-5">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">Dimensions du mur</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <InputField label="Longueur" unit="m" value={data.longueurMur} onChange={(v) => update('longueurMur', v)} />
            <InputField label="Hauteur" unit="m" value={data.hauteurMur} onChange={(v) => update('hauteurMur', v)} />
            <InputField label="Épaisseur" unit="m" value={data.epaisseurMur} onChange={(v) => update('epaisseurMur', v)} />
          </div>
        </div>

        {/* Pignons */}
        <PignonsList items={pignons} onAdd={addPignon} onRemove={removePignon} onUpdate={updatePignon} />

        {/* Portes */}
        <OuverturesList title="Portes" items={portes} onAdd={addPorte} onRemove={removePorte} onUpdate={updatePorte} />

        {/* Fenêtres */}
        <OuverturesList title="Fenêtres" items={fenetres} onAdd={addFenetre} onRemove={removeFenetre} onUpdate={updateFenetre} />

        {/* Type matériau */}
        <div className="bg-card rounded-xl border p-5">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">Matériau</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type</Label>
              <Select value={data.typeMateriau} onValueChange={(v) => update('typeMateriau', v)}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brique_cuite">Brique cuite</SelectItem>
                  <SelectItem value="brique_adobe">Brique adobe</SelectItem>
                  <SelectItem value="bloc">Bloc</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <InputField label="Dosage" unit="kg/m³" value={data.dosage} onChange={(v) => update('dosage', v)} />
          </div>
        </div>

        {/* Dimensions bloc/brique */}
        <div className="bg-card rounded-xl border p-5">
          <h3 className="font-semibold text-sm mb-4 text-foreground/80">
            Dimensions du {data.typeMateriau === 'brique_cuite' ? 'brique' : data.typeMateriau === 'brique_adobe' ? 'brique adobe' : 'bloc'}
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <InputField label="Longueur" unit="cm" value={data.blocLongueur} onChange={(v) => update('blocLongueur', v)} />
            <InputField label="Largeur" unit="cm" value={data.blocLargeur} onChange={(v) => update('blocLargeur', v)} />
            <InputField label="Hauteur" unit="cm" value={data.blocHauteur} onChange={(v) => update('blocHauteur', v)} />
          </div>
        </div>

        {/* Résultats */}
        {result && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Résultats</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ResultCard label="Surface mur" value={result.surfaceMur} unit="m²" />
              <ResultCard label="Surface pignons" value={result.surfacePignons} unit="m²" />
              <ResultCard label="Surface ouvertures" value={result.surfaceOuvertures} unit="m²" />
              <ResultCard label="Surface nette" value={result.surfaceNette} unit="m²" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <ResultCard label="Volume" value={result.volume} unit="m³" />
              {result.nombreBriques !== undefined && (
                <ResultCard label="Briques" value={result.nombreBriques} unit="pièces" highlight />
              )}
              {result.nombreBlocs !== undefined && (
                <ResultCard label={data.typeMateriau === 'brique_adobe' ? 'Briques adobe' : 'Blocs'} value={result.nombreBlocs} unit="pièces" highlight />
              )}
              <ResultCard label="Ciment" value={result.ciment} unit="sacs (50kg)" highlight />
              <ResultCard label="Sable" value={result.sable} unit="m³" highlight />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}