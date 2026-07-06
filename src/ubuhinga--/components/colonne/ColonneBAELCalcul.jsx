import { useState } from "react";
import { Plus, Trash2, CheckCircle, Download } from "lucide-react";
import { downloadWord, downloadExcel, downloadPDF } from "../../utils/exportHelpers";
import PredimensionnementColonne from "./PredimensionnementColonne";
import DescenteChargesColonne from "./DescenteChargesColonne";
import DimensionnementColonne from "./DimensionnementColonne";

const STAGES = [
  { key: "predim", num: 1, label: "Prédimensionnement" },
  { key: "descente", num: 2, label: "Descente des charges" },
  { key: "dimensionnement", num: 3, label: "Dimensionnement" },
];

function newColonne(idx) {
  return { id: Date.now() + idx, nom: `Poteau P${idx + 1}`, type: "interieur", predim: {}, descente: {}, dim: {} };
}

export default function ColonneBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree?.colonnes;
  const [colonnes, setColonnes] = useState(saved?.length > 0 ? saved : [newColonne(0)]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStage, setActiveStage] = useState("predim");

  const col = colonnes[activeIdx] || colonnes[0];

  const updateColonne = (field, value) => {
    setColonnes(prev => {
      const next = prev.map((c, i) => i === activeIdx ? { ...c, [field]: value } : c);
      onSave("colonnes", next);
      return next;
    });
  };

  const addColonne = () => {
    setColonnes(prev => {
      const next = [...prev, newColonne(prev.length)];
      onSave("colonnes", next);
      setActiveIdx(next.length - 1);
      setActiveStage("predim");
      return next;
    });
  };

  const deleteColonne = (idx) => {
    if (colonnes.length === 1) return;
    setColonnes(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("colonnes", next);
      setActiveIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const hasData = (key) => {
    if (key === "predim") return !!(col?.predim?.a);
    if (key === "descente") return !!(col?.descente?.niveaux?.length);
    if (key === "dimensionnement") return !!(col?.dim?.done);
    return false;
  };

  return (
    <div className="space-y-4">
      {/* Tabs colonnes */}
      <div className="flex items-center gap-2 flex-wrap">
        {colonnes.map((c, i) => (
          <div key={c.id} className="flex items-center gap-1">
            <button onClick={() => { setActiveIdx(i); setActiveStage("predim"); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${activeIdx === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
              {c.nom}
            </button>
            {colonnes.length > 1 && (
              <button onClick={() => deleteColonne(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        <button onClick={addColonne} className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all">
          <Plus className="w-3.5 h-3.5" /> Nouveau poteau
        </button>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => downloadWord(colonnes.map(c => `<h2>${c.nom}</h2><p>a×b = ${c.predim?.a||'—'}×${c.predim?.b||'—'} cm | Niveaux = ${c.predim?.niveauxNum||'—'}</p>`).join(''), "colonnes_bael.doc")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all">
            <Download className="w-3 h-3" /> Word
          </button>
          <button onClick={() => downloadPDF(colonnes.map(c => `<h2>${c.nom}</h2><p>a=${c.predim?.a||'—'} cm b=${c.predim?.b||'—'} cm</p>`).join(''), "colonnes_bael.pdf")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all">
            <Download className="w-3 h-3" /> PDF
          </button>
          <button onClick={() => downloadExcel([["Poteau","a (cm)","b (cm)","Niveaux","Nu total (kN)"],...colonnes.map(c => [c.nom, c.predim?.a||'', c.predim?.b||'', c.predim?.niveauxNum||'', c.descente?.Pu_total||''])], "colonnes_bael.csv")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-all">
            <Download className="w-3 h-3" /> Excel
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Sidebar */}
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

        <div className="flex-1 min-w-0 space-y-4">
          {activeStage === "predim" && <PredimensionnementColonne data={col.predim} onChange={v => updateColonne("predim", v)} />}
          {activeStage === "descente" && <DescenteChargesColonne data={col.descente} predim={col.predim} onChange={v => updateColonne("descente", v)} />}
          {activeStage === "dimensionnement" && <DimensionnementColonne predim={col.predim} descente={col.descente} data={col.dim} onChange={v => updateColonne("dim", v)} />}
          {/* OK Button */}
          <div className="flex justify-end pt-2 border-t border-border">
            <button onClick={() => {
              const keys = ["predim","descente","dimensionnement"];
              const idx = keys.indexOf(activeStage);
              if (idx < keys.length - 1) setActiveStage(keys[idx + 1]);
              else updateColonne("dim", { ...(col.dim || {}), done: true });
            }} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
              <CheckCircle className="w-4 h-4" />
              {activeStage === "dimensionnement" ? "OK — Terminé" : "OK — Étape suivante"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}