import { useState } from "react";
import { Plus, Trash2, CheckCircle, Download } from "lucide-react";
import SemelleIsoleeForm from "./SemelleIsoleeForm";
import SemelleFilanteForm from "./SemelleFilanteForm";
import RadierGeneralForm from "./RadierGeneralForm";
import { exportSemellesToWord } from "./WordExportSemelle";

function newSemelle(idx) {
  return { id: Date.now() + idx, nom: `S${idx + 1}`, data: {}, done: false };
}

function newFilante(idx) {
  return { id: Date.now() + idx, nom: `SF${idx + 1}`, data: {}, done: false };
}

const SUB_TYPES = [
  { key: "isolee", label: "Semelle Isolée", icon: "🔲" },
  { key: "filante", label: "Semelle Filante", icon: "➖" },
  { key: "radier", label: "Radier Général", icon: "⬛" },
];

export default function SemelleBAELCalcul({ element, onSave }) {
  const saved = element?.donnees_entree || {};
  const [subType, setSubType] = useState(saved.subType || "isolee");

  // Semelles isolées
  const [semelles, setSemelles] = useState(
    saved.semelles?.length > 0 ? saved.semelles : [newSemelle(0)]
  );
  const [activeIsolee, setActiveIsolee] = useState(0);

  // Semelles filantes
  const [filantes, setFilantes] = useState(
    saved.filantes?.length > 0 ? saved.filantes : [newFilante(0)]
  );
  const [activeFilante, setActiveFilante] = useState(0);

  // Radier
  const [radierData, setRadierData] = useState(saved.radier || {});

  // Récupérer les colonnes RDC depuis les éléments du projet (si disponible)
  const colonnesRDC = saved.colonnesRDC || [];

  const updateIsolee = (data) => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIsolee ? { ...s, data } : s);
      onSave("semelles", next);
      return next;
    });
  };

  const markIsoleeOK = () => {
    setSemelles(prev => {
      const next = prev.map((s, i) => i === activeIsolee ? { ...s, done: true } : s);
      const withNew = [...next, newSemelle(next.length)];
      onSave("semelles", withNew);
      setSemelles(withNew);
      setActiveIsolee(withNew.length - 1);
      return withNew;
    });
  };

  const delIsolee = (idx) => {
    if (semelles.length === 1) return;
    setSemelles(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("semelles", next);
      setActiveIsolee(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const updateFilante = (data) => {
    setFilantes(prev => {
      const next = prev.map((s, i) => i === activeFilante ? { ...s, data } : s);
      onSave("filantes", next);
      return next;
    });
  };

  const markFilanteOK = () => {
    setFilantes(prev => {
      const next = prev.map((s, i) => i === activeFilante ? { ...s, done: true } : s);
      const withNew = [...next, newFilante(next.length)];
      onSave("filantes", withNew);
      setFilantes(withNew);
      setActiveFilante(withNew.length - 1);
      return withNew;
    });
  };

  const delFilante = (idx) => {
    if (filantes.length === 1) return;
    setFilantes(prev => {
      const next = prev.filter((_, i) => i !== idx);
      onSave("filantes", next);
      setActiveFilante(Math.min(idx, next.length - 1));
      return next;
    });
  };

  const handleExport = () => {
    exportSemellesToWord(semelles, filantes, radierData);
  };

  return (
    <div className="space-y-5">
      {/* Sélecteur type */}
      <div className="flex items-center gap-3 flex-wrap">
        {SUB_TYPES.map(t => (
          <button key={t.key} onClick={() => { setSubType(t.key); onSave("subType", t.key); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-bold transition-all ${subType === t.key ? "bg-primary text-white border-primary shadow-sm" : "bg-card border-border hover:border-primary/40 hover:bg-primary/5"}`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
        <button onClick={handleExport}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-all">
          <Download className="w-3.5 h-3.5" /> Word
        </button>
      </div>

      {/* ======= SEMELLE ISOLÉE ======= */}
      {subType === "isolee" && (
        <div className="space-y-4">
          {/* Tabs semelles */}
          <div className="flex items-center gap-2 flex-wrap">
            {semelles.map((s, i) => (
              <div key={s.id} className="flex items-center gap-1">
                <button onClick={() => setActiveIsolee(i)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all flex items-center gap-1.5
                    ${activeIsolee === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
                  {s.done && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
                  {s.nom}
                </button>
                {semelles.length > 1 && (
                  <button onClick={() => delIsolee(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground text-base border-b border-border pb-2 mb-5">
              Semelle Isolée — {semelles[activeIsolee]?.nom}
            </h3>
            <SemelleIsoleeForm
              key={semelles[activeIsolee]?.id}
              data={semelles[activeIsolee]?.data || {}}
              colonnesRDC={colonnesRDC}
              idx={activeIsolee}
              onChange={updateIsolee}
            />
            <div className="mt-6 flex justify-end">
              <button onClick={markIsoleeOK}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
                <CheckCircle className="w-4 h-4" /> OK — Semelle suivante
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======= SEMELLE FILANTE ======= */}
      {subType === "filante" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            {filantes.map((s, i) => (
              <div key={s.id} className="flex items-center gap-1">
                <button onClick={() => setActiveFilante(i)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all flex items-center gap-1.5
                    ${activeFilante === i ? "bg-primary text-white border-primary" : "bg-card border-border hover:bg-secondary"}`}>
                  {s.done && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
                  {s.nom}
                </button>
                {filantes.length > 1 && (
                  <button onClick={() => delFilante(i)} className="w-5 h-5 rounded-full bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground text-base border-b border-border pb-2 mb-5">
              Semelle Filante — {filantes[activeFilante]?.nom}
            </h3>
            <SemelleFilanteForm
              key={filantes[activeFilante]?.id}
              data={filantes[activeFilante]?.data || {}}
              colonnesRDC={colonnesRDC}
              onChange={updateFilante}
            />
            <div className="mt-6 flex justify-end">
              <button onClick={markFilanteOK}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition-all">
                <CheckCircle className="w-4 h-4" /> OK — Semelle suivante
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======= RADIER GÉNÉRAL ======= */}
      {subType === "radier" && (
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-bold text-foreground text-base border-b border-border pb-2 mb-5">Radier Général</h3>
          <RadierGeneralForm
            data={radierData}
            onChange={(d) => { setRadierData(d); onSave("radier", d); }}
          />
        </div>
      )}
    </div>
  );
}