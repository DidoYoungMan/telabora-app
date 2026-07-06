import { useState } from "react";
import { CheckCircle, Plus, Trash2, Download } from "lucide-react";
import PredimensionnementPoutre from "./PredimensionnementPoutre";
import DescenteChargesPoutre from "./DescenteChargesPoutre";
import DimensionnementPoutre from "./DimensionnementPoutre";
import VerificationELSPoutre from "./VerificationELSPoutre";
import { downloadWord, downloadExcel, downloadPDF } from "../../utils/exportHelpers";

const STAGES = [
  { key: "predim", num: 1, label: "Prédimensionnement" },
  { key: "descente", num: 2, label: "Descente des charges" },
  { key: "dimensionnement", num: 3, label: "Dimensionnement" },
  { key: "els", num: 4, label: "Vérification ELS" },
];

const STAGE_KEYS = STAGES.map(s => s.key);

function newPoutre(idx) {
  return { id: Date.now() + idx, nom: `Poutre P${idx + 1}`, predim: {}, descente: {}, dim: {}, els: {}, done: false };
}

function buildWordHtml(poutres) {
  const f = (n, d = 3) => (n !== undefined && !isNaN(Number(n)) ? Number(n).toFixed(d) : "—");
  let html = `<h1>Calcul des Poutres en T — BAEL 91</h1>`;
  poutres.forEach(p => {
    const pr = p.predim || {}, dc = p.descente || {};
    html += `<h2>${p.nom}</h2>
    <h3>Prédimensionnement</h3>
    <table><tr><th>Paramètre</th><th>Valeur</th></tr>
    <tr><td>h</td><td>${pr.hSelected || "—"} cm</td></tr>
    <tr><td>b₀</td><td>${pr.b0 || "—"} cm</td></tr>
    </table>
    <h3>Descente des charges</h3>
    <table><tr><th>G</th><th>Q</th><th>Pu</th></tr>
    <tr><td>${f(dc.G)} kN/ml</td><td>${f(dc.Q)} kN/ml</td><td>${f(dc.Pu)} kN/ml</td></tr>
    </table>`;
  });
  return html;
}

function buildExcelRows(poutres) {
  const f = (n, d = 3) => (n !== undefined && !isNaN(Number(n)) ? Number(n).toFixed(d) : "");
  const rows = [["Poutre", "h (cm)", "b₀ (cm)", "G (kN/ml)", "Q (kN/ml)", "Pu (kN/ml)", "Méthode"]];
  poutres.forEach(p => {
    const pr = p.predim || {}, dc = p.descente || {};
    rows.push([p.nom, pr.hSelected || "", pr.b0 || "", f(dc.G), f(dc.Q), f(dc.Pu), dc.methode || ""]);
  });
  return rows;
}

export default function PoutreBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree?.poutres;
  const [poutres, setPoutres] = useState(saved?.length > 0 ? saved : [newPoutre(0)]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStage, setActiveStage] = useState("predim");

  const poutre = poutres[activeIdx] || poutres[0];

  const updatePoutre = (field, value) => {
    setPoutres(prev => {
      const next = prev.map((p, i) => i === activeIdx ? { ...p, [field]: value } : p);
      onSave("poutres", next);
      return next;
    });
  };

  const addPoutre = () => {
    setPoutres(prev => {
      const next = [...prev, newPoutre(prev.length)];
      onSave("poutres", next);
      setActiveIdx(next.length - 1);
      setActiveStage("predim");
      return next;
    });
  };

  const deletePoutre = (idx) => {
    if (poutres.length === 1) return;
    setPoutres(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("poutres", next);
      setActiveIdx(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const handleOK = () => {
    // Mark current stage done, go to next
    const idx = STAGE_KEYS.indexOf(activeStage);
    if (idx < STAGE_KEYS.length - 1) {
      setActiveStage(STAGE_KEYS[idx + 1]);
    } else {
      // Last stage — mark poutre done
      setPoutres(prev => {
        const next = prev.map((p, i) => i === activeIdx ? { ...p, done: true } : p);
        onSave("poutres", next);
        return next;
      });
    }
  };

  const hasData = (key) => {
    if (key === "predim") return !!(poutre?.predim?.L);
    if (key === "descente") return !!(poutre?.descente?.Pu);
    if (key === "dimensionnement") return !!(poutre?.dim?.moments);
    if (key === "els") return !!(poutre?.els?.done);
    return false;
  };

  const handleExport = (format) => {
    if (format === "word") downloadWord(buildWordHtml(poutres), "poutres_bael.doc");
    else if (format === "excel") downloadExcel(buildExcelRows(poutres), "poutres_bael.csv");
    else downloadPDF(buildWordHtml(poutres), "poutres_bael.pdf");
  };

  return (
    <div className="space-y-4">
      {/* Header poutres */}
      <div className="flex items-center gap-2 flex-wrap">
        {poutres.map((p, i) => (
          <div key={p.id} className="flex items-center gap-1">
            <button onClick={() => { setActiveIdx(i); setActiveStage("predim"); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all flex items-center gap-1.5 ${activeIdx === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
              {p.done && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
              {p.nom}
            </button>
            {poutres.length > 1 && (
              <button onClick={() => deletePoutre(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        <button onClick={addPoutre} className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-all">
          <Plus className="w-3.5 h-3.5" /> Nouvelle poutre
        </button>

        {/* Exports */}
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => handleExport("word")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-all">
            <Download className="w-3 h-3" /> Word
          </button>
          <button onClick={() => handleExport("pdf")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all">
            <Download className="w-3 h-3" /> PDF
          </button>
          <button onClick={() => handleExport("excel")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-all">
            <Download className="w-3 h-3" /> Excel
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5">
        {/* Sidebar */}
        <div className="md:w-56 shrink-0 space-y-2">
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.key;
            return (
              <button key={stage.key} onClick={() => setActiveStage(stage.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-150 ${isActive ? "bg-primary/5 border-primary/20 shadow-sm" : "border-border bg-card hover:bg-secondary"}`}>
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${isActive ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>{stage.num}</span>
                <p className={`text-sm font-semibold leading-tight flex-1 ${isActive ? "text-primary" : "text-foreground"}`}>{stage.label}</p>
                {hasData(stage.key) && !isActive && <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 overflow-x-auto space-y-4">
          {activeStage === "predim" && (
            <PredimensionnementPoutre data={poutre.predim} onChange={v => updatePoutre("predim", v)} />
          )}
          {activeStage === "descente" && (
            <DescenteChargesPoutre data={poutre.descente} nTravees={poutre.predim?.nTravees || 1}
              spans={poutre.predim?.spans || []} predim={poutre.predim} onChange={v => updatePoutre("descente", v)} />
          )}
          {activeStage === "dimensionnement" && (
            <DimensionnementPoutre predim={poutre.predim} descente={poutre.descente}
              data={poutre.dim} onChange={v => updatePoutre("dim", v)} />
          )}
          {activeStage === "els" && (
            <VerificationELSPoutre predim={poutre.predim} descente={poutre.descente}
              dim={poutre.dim} data={poutre.els} onChange={v => updatePoutre("els", v)} />
          )}

          {/* OK Button */}
          <div className="flex justify-end pt-2 border-t border-border">
            <button onClick={handleOK}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
              <CheckCircle className="w-4 h-4" />
              {STAGE_KEYS.indexOf(activeStage) < STAGE_KEYS.length - 1 ? "OK — Étape suivante" : "OK — Terminé"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}