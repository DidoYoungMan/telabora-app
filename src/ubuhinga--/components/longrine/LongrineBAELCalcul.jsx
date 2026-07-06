import { useState } from "react";
import { Plus, Trash2, CheckCircle } from "lucide-react";
import PredimensionnementLongrine from "./PredimensionnementLongrine";
import DescenteChargesLongrine from "./DescenteChargesLongrine";
import DimensionnementLongrine from "./DimensionnementLongrine";

const STAGES = [
  { key: "predim", num: 1, label: "Prédimensionnement" },
  { key: "descente", num: 2, label: "Descente des charges" },
  { key: "dimensionnement", num: 3, label: "Dimensionnement" },
];

function newLongrine(idx) {
  return { id: Date.now() + idx, nom: `Longrine L${idx + 1}`, predim: {}, descente: {}, dim: {} };
}

export default function LongrineBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree?.longrines;
  const [longrines, setLongrines] = useState(saved?.length > 0 ? saved : [newLongrine(0)]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStage, setActiveStage] = useState("predim");

  const lg = longrines[activeIdx] || longrines[0];

  const update = (field, value) => {
    setLongrines(prev => {
      const next = prev.map((l, i) => i === activeIdx ? { ...l, [field]: value } : l);
      onSave("longrines", next);
      return next;
    });
  };

  const add = () => {
    setLongrines(prev => {
      const next = [...prev, newLongrine(prev.length)];
      onSave("longrines", next);
      setActiveIdx(next.length - 1);
      return next;
    });
  };

  const del = (idx) => {
    if (longrines.length === 1) return;
    setLongrines(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("longrines", next);
      setActiveIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const hasData = (key) => {
    if (key === "predim") return !!(lg?.predim?.hSelected);
    if (key === "descente") return !!(lg?.descente?.Pu);
    if (key === "dimensionnement") return !!(lg?.dim?.moments);
    return false;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        {longrines.map((l, i) => (
          <div key={l.id} className="flex items-center gap-1">
            <button onClick={() => { setActiveIdx(i); setActiveStage("predim"); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${activeIdx === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
              {l.nom}
            </button>
            {longrines.length > 1 && (
              <button onClick={() => del(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        <button onClick={add} className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all">
          <Plus className="w-3.5 h-3.5" /> Nouvelle longrine
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        <div className="md:w-56 shrink-0 space-y-2">
          {STAGES.map(stage => {
            const isActive = activeStage === stage.key;
            return (
              <button key={stage.key} onClick={() => setActiveStage(stage.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${isActive ? "bg-primary/5 border-primary/20 shadow-sm" : "border-border bg-card hover:bg-secondary"}`}>
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>{stage.num}</span>
                <p className={`text-sm font-semibold leading-tight flex-1 ${isActive ? "text-primary" : "text-foreground"}`}>{stage.label}</p>
                {hasData(stage.key) && !isActive && <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />}
              </button>
            );
          })}
        </div>
        <div className="flex-1 min-w-0">
          {activeStage === "predim" && <PredimensionnementLongrine data={lg.predim} onChange={v => update("predim", v)} />}
          {activeStage === "descente" && <DescenteChargesLongrine data={lg.descente} predim={lg.predim} onChange={v => update("descente", v)} />}
          {activeStage === "dimensionnement" && <DimensionnementLongrine predim={lg.predim} descente={lg.descente} data={lg.dim} onChange={v => update("dim", v)} />}
        </div>
      </div>
    </div>
  );
}