import { useState } from "react";
import { CheckCircle, Plus, Trash2, Download } from "lucide-react";
import PredimensionnementDalle from "./PredimensionnementDalle";
import DescenteChargesDalle from "./DescenteChargesDalle";
import DimensionnementDalle from "./DimensionnementDalle";
import { exportDallesToWord } from "./WordExportDalle";
import { downloadExcel, downloadPDF } from "../../utils/exportHelpers";

const STAGES = [
  { key: "predim", num: 1, label: "Prédimensionnement" },
  { key: "descente", num: 2, label: "Descente des charges" },
  { key: "dimensionnement", num: 3, label: "Dimensionnement" },
];

function newDalle(index) {
  return { id: Date.now() + index, nom: `Dalle D${index + 1}`, predim: {}, descente: {}, dim: {} };
}

export default function DalleBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree?.dalles;
  const [dalles, setDalles] = useState(saved?.length > 0 ? saved : [newDalle(0)]);
  const [activeDalleIdx, setActiveDalleIdx] = useState(0);
  const [activeStage, setActiveStage] = useState("predim");

  const dalle = dalles[activeDalleIdx] || dalles[0];

  const updateDalle = (field, value) => {
    setDalles(prev => {
      const next = prev.map((d, i) => i === activeDalleIdx ? { ...d, [field]: value } : d);
      onSave("dalles", next);
      return next;
    });
  };

  const addDalle = () => {
    setDalles(prev => {
      const next = [...prev, newDalle(prev.length)];
      onSave("dalles", next);
      setActiveDalleIdx(next.length - 1);
      setActiveStage("predim");
      return next;
    });
  };

  const deleteDalle = (idx) => {
    if (dalles.length === 1) return;
    setDalles(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("dalles", next);
      setActiveDalleIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const hasData = (stage) => {
    if (stage === "predim") return !!(dalle?.predim?.lx);
    if (stage === "descente") return !!(dalle?.descente?.G);
    if (stage === "dimensionnement") return !!(dalle?.dim?.result);
    return false;
  };

  return (
    <div className="space-y-4">
      {/* Header dalles */}
      <div className="flex items-center gap-2 flex-wrap">
        {dalles.map((d, i) => (
          <div key={d.id} className="flex items-center gap-1">
            <button
              onClick={() => { setActiveDalleIdx(i); setActiveStage("predim"); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                activeDalleIdx === i
                  ? "bg-primary text-white border-primary"
                  : "bg-card border-border text-foreground hover:bg-secondary"
              }`}
            >
              {d.nom}
            </button>
            {dalles.length > 1 && (
              <button
                onClick={() => deleteDalle(i)}
                className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        <button
          onClick={addDalle}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all"
        >
          <Plus className="w-3.5 h-3.5" /> Nouvelle dalle
        </button>

        {/* Exports */}
        <div className="ml-auto flex items-center  gap-2">
          <button onClick={() => exportDallesToWord(dalles)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all">
            <Download className="w-3 h-3" /> Word
          </button>
          <button onClick={() => downloadPDF(`<h1>Dalles BAEL</h1>${dalles.map(d => `<h2>${d.nom}</h2><p>lx=${d.predim?.lx || '—'} cm | ht=${d.predim?.ht || '—'} cm | Pu=${d.descente?.Pu || '—'} kN/m²</p>`).join('')}`, "dalles_bael.pdf")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600  text-white text-xs font-semibold hover:bg-red-700 transition-all">
            <Download className="w-3 h-3" /> PDF
          </button>
          <button onClick={() => downloadExcel([["Dalle","lx (cm)","ly (cm)","ht (cm)","Pu (kN/m²)","G (kN/m²)","Q (kN/m²)"],...dalles.map(d => [d.nom, d.predim?.lx||'', d.predim?.ly||'', d.predim?.ht||'', d.descente?.Pu||'', d.descente?.G||'', d.descente?.Q||''])], "dalles_bael.csv")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-semibold hover:bg-green-700 transition-all">
            <Download className="w-3 h-3" /> Excel
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col md:flex-row gap-5">
        {/* Sidebar stages */}
        <div className="md:w-56 shrink-0 space-y-2">
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.key;
            return (
              <button
                key={stage.key}
                onClick={() => setActiveStage(stage.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-150 ${
                  isActive ? "bg-primary/5 border-primary/20 shadow-sm" : "border-border bg-card hover:bg-secondary"
                }`}
              >
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>
                  {stage.num}
                </span>
                <p className={`text-sm font-semibold leading-tight flex-1 ${isActive ? "text-primary" : "text-foreground"}`}>
                  {stage.label}
                </p>
                {hasData(stage.key) && !isActive && (
                  <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeStage === "predim" && (
            <PredimensionnementDalle
              key={`${dalle.id}-predim`}
              data={dalle.predim}
              onChange={(v) => updateDalle("predim", v)}
            />
          )}
          {activeStage === "descente" && (
            <DescenteChargesDalle
              key={`${dalle.id}-descente`}
              ht={dalle.predim?.ht || 12}
              data={dalle.descente}
              onChange={(v) => updateDalle("descente", v)}
            />
          )}
          {activeStage === "dimensionnement" && (
            <DimensionnementDalle
              key={`${dalle.id}-dim`}
              alfa={dalle.predim?.alfa}
              ht={dalle.predim?.ht || 12}
              lx={dalle.predim?.lx}
              Pu={dalle.descente?.Pu}
              porteDansDeuxSens={dalle.predim?.porteDansDeuxSens}
              data={dalle.dim}
              onChange={(v) => updateDalle("dim", v)}
            />
          )}
          {/* OK Button */}
          <div className="flex justify-end pt-4 border-t border-border">
            <button
              onClick={() => {
                const keys = ["predim","descente","dimensionnement"];
                const idx = keys.indexOf(activeStage);
                if (idx < keys.length - 1) setActiveStage(keys[idx + 1]);
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
              <CheckCircle className="w-4 h-4" />
              {activeStage === "dimensionnement" ? "OK — Terminé" : "OK — Étape suivante"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}