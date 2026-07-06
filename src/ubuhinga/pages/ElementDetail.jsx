import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Pencil, Check, FileText, FileType, Layers, Plus, Save, Settings2, PlusCircle } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import ElementStages from "../components/elements/ElementStages";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { downloadWord, downloadPDF } from "../utils/exportHelpers";
import { toast } from "sonner";

export default function ElementDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const norme = urlParams.get("norme") || "BAEL";
  const projetId = urlParams.get("projet_id");
  const [elementId, setElementId] = useState(urlParams.get("id"));
  const [type, setType] = useState(urlParams.get("type") || "Dalle");

  const [element, setElement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nom, setNom] = useState("");
  const [projet, setProjet] = useState(null);
  const [allElements, setAllElements] = useState([]);
  const [othersOpen, setOthersOpen] = useState(false);
  const [headerOpen, setHeaderOpen] = useState(false);

  const ALL_TYPES = ["Dalle", "Poutre en T", "Colonnes", "Murs branché", "Escalier", "Longrine", "Semelles", "Mur de soutènement", "Ascenseur"];

  // Charger projet + liste de tous les éléments (pour le sélecteur "Autres éléments")
  useEffect(() => {
    if (!projetId) return;
    Promise.all([
      base44.entities.Projet.filter({ id: projetId }),
      base44.entities.ElementStructural.filter({ projet_id: projetId }, "-created_date", 200),
    ]).then(([projets, elems]) => {
      setProjet(projets[0] || null);
      setAllElements(elems || []);
    }).catch(() => {});
  }, [projetId]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      if (elementId) {
        const data = await base44.entities.ElementStructural.filter({ id: elementId });
        const el = data[0] || null;
        setElement(el);
        setNom(el?.nom || "");
        if (el?.type) setType(el.type);
      } else {
        if (!projetId) {
          setLoading(false);
          return;
        }
        const newEl = await base44.entities.ElementStructural.create({
          projet_id: projetId,
          norme,
          type,
          nom: `${type} 1`,
          donnees_entree: {},
          statut_calcul: "non_calcule",
        });
        setElement(newEl);
        setNom(newEl.nom);
        setElementId(newEl.id);
        window.history.replaceState(
          null, "",
          `?id=${newEl.id}&norme=${norme}&type=${type}&projet_id=${projetId}`
        );
        setAllElements((prev) => [newEl, ...prev]);
      }
      setLoading(false);
    };
    init();
  }, [elementId]);

  const switchToElement = (el) => {
    setOthersOpen(false);
    if (el.id === elementId) return;
    setType(el.type);
    setElementId(el.id);
    window.history.replaceState(
      null, "",
      `?id=${el.id}&norme=${norme}&type=${el.type}&projet_id=${projetId}`
    );
  };

  const createAndSwitchType = async (newType) => {
    setOthersOpen(false);
    if (!projetId) return;
    try {
      const created = await base44.entities.ElementStructural.create({
        projet_id: projetId,
        norme,
        type: newType,
        nom: `${newType} 1`,
        donnees_entree: {},
        statut_calcul: "non_calcule",
      });
      setAllElements((prev) => [created, ...prev]);
      setType(newType);
      setElementId(created.id);
      window.history.replaceState(
        null, "",
        `?id=${created.id}&norme=${norme}&type=${newType}&projet_id=${projetId}`
      );
    } catch {
      toast.error("Impossible de créer l'élément");
    }
  };

  const handleSaveName = async () => {
    if (!element || !nom.trim()) return;
    await base44.entities.ElementStructural.update(element.id, { nom: nom.trim() });
    setElement((prev) => ({ ...prev, nom: nom.trim() }));
    setEditingName(false);
  };

  const handleSaveStage = async (stageKey, value) => {
    if (!element) return;
    const updated = {
      ...element,
      donnees_entree: { ...(element.donnees_entree || {}), [stageKey]: value },
    };
    await base44.entities.ElementStructural.update(element.id, {
      donnees_entree: updated.donnees_entree,
    });
    setElement(updated);
  };

  const buildExportHTML = useCallback(() => {
    const p = projet || {};
    const dataRows = Object.entries(element?.donnees_entree || {})
      .map(([k, v]) => {
        const display = typeof v === "object" ? JSON.stringify(v, null, 2) : String(v ?? "");
        return `<tr><th>${k}</th><td><pre style="white-space:pre-wrap;font-family:inherit;margin:0">${display}</pre></td></tr>`;
      })
      .join("");
    return `
      <h1>${p.nom_projet || "Projet"}</h1>
      <h3>Identification du projet</h3>
      <table>
        <tr><th>Client</th><td>${p.client_nom || "—"}</td></tr>
        <tr><th>Adresse</th><td>${p.client_adresse || "—"}</td></tr>
        <tr><th>Bureau d'Étude</th><td>${p.be_nom || "—"}</td></tr>
        <tr><th>Responsable</th><td>${p.be_responsable || "—"}</td></tr>
        <tr><th>Norme</th><td>${p.norme || norme}</td></tr>
      </table>
      <h2>${element?.type || type} — ${element?.nom || ""}</h2>
      <table>${dataRows || '<tr><td>Aucune donnée enregistrée</td></tr>'}</table>
    `;
  }, [projet, element, norme, type]);

  const safeName = (element?.nom || "element").replace(/[^a-z0-9-_]+/gi, "_");

  const handleExportPdf = async () => {
    try {
      await downloadPDF(buildExportHTML(), `${safeName}.pdf`);
      toast.success("PDF généré");
    } catch (e) {
      toast.error("Erreur lors de l'export PDF");
    }
  };

  const handleExportWord = () => {
    try {
      downloadWord(buildExportHTML(), `${safeName}.docx`);
      toast.success("Document Word généré");
    } catch (e) {
      toast.error("Erreur lors de l'export Word");
    }
  };

  const handleSaveProject = async () => {
    if (!projet) return;
    try {
      await base44.entities.Projet.update(projet.id, { nom_projet: projet.nom_projet });
      toast.success("Projet enregistré");
    } catch {
      toast.error("Échec de l'enregistrement");
    }
  };

  const handleNouveauProjet = () => {
    window.location.href = createPageUrl("NouveauProjet");
  };

  const isBAEL = norme === "BAEL";
  // const gradientClass = isBAEL
  //   ? "from-blue-700 via-primary to-blue-500"
  //   : "from-slate-700 via-slate-600 to-slate-500";
  const gradientClass = isBAEL
    ? "from-amber-500 to-orange-600"
    : "from-amber-500 to-orange-600";

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`rounded-2xl bg-gradient-to-r ${gradientClass} px-4 py-6`}>
        <div className="max-w-5xl mx-auto flex flex-col gap-4">
        

         {/* Action buttons */}
         <div className="flex flex-wrap items-center gap-2">

           <div className="flex items-center gap-4">
          <button
            onClick={() => window.location.href = createPageUrl(`ProjetDetail?id=${projetId}`)}
            className="text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 flex items-center gap-3">
            <div>
              <p className="text-white/70 text-xs font-medium">{norme} · {type}</p>
              {editingName ? (
                <input
                  autoFocus
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  className="bg-white/20 text-white font-bold text-xl rounded-lg px-2 py-0.5 border border-white/40 focus:outline-none w-64"
                />
              ) : (
                <h1 className="text-white font-bold text-xl">{element?.nom}</h1>
              )}
            </div>
            {editingName ? (
              <button onClick={handleSaveName} className="text-white/80 hover:text-white mt-4">
                <Check className="w-5 h-5" />
              </button>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-white/50 hover:text-white mt-4">
                <Pencil className="w-4 h-4" />
              </button>
            )}
          </div>
         </div>
           <button onClick={handleExportPdf}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition">
             <FileText className="w-3.5 h-3.5" /> Enregistrer PDF
           </button>
           <button onClick={handleExportWord}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition">
             <FileType className="w-3.5 h-3.5" /> Enregistrer Word
           </button>
           <button onClick={() => setOthersOpen(true)}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition">
             <Layers className="w-3.5 h-3.5" /> Autres éléments
           </button>
           <button onClick={handleNouveauProjet}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition">
             <Plus className="w-3.5 h-3.5" /> Nouveau projet
           </button>
           <button onClick={handleSaveProject}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-foreground text-xs font-semibold hover:bg-white/90 transition">
             <Save className="w-3.5 h-3.5" /> Enregistrer projet
           </button>
         </div>
        </div>
      </div>

      {/* Étapes */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-5"
        >
          <ElementStages key={element?.id} element={element} norme={norme} onSave={handleSaveStage} />
        </motion.div>
      </div>

      {/* Autres éléments modal */}
      <Dialog open={othersOpen} onOpenChange={setOthersOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Autres éléments du projet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Éléments configurés</p>
              <div className="space-y-1">
                {allElements.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2">Aucun élément configuré.</p>
                )}
                {allElements.map((el) => (
                  <button
                    key={el.id}
                    onClick={() => switchToElement(el)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition ${
                      el.id === elementId
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{el.nom}</p>
                      <p className="text-xs text-muted-foreground">{el.type} · {el.norme}</p>
                    </div>
                    {el.statut_calcul === "calcule" && (
                      <Check className="w-4 h-4 text-green-500 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Ajouter un nouvel élément</p>
              <div className="grid grid-cols-2 gap-2">
                {ALL_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => createAndSwitchType(t)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border hover:border-primary hover:bg-primary/5 text-left transition"
                  >
                    <PlusCircle className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-xs font-medium text-foreground truncate">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating header actions — bottom left */}
      <button
        type="button"
        onClick={() => setHeaderOpen(true)}
        className="fixed bottom-6 left-6 z-40 w-16 h-16 rounded-full bg-primary text-white shadow-lg flex items-center justify-center active:scale-95 transition hover:opacity-90"
        aria-label="Actions rapides"
      >
        <Settings2 className="w-6 h-6" />
      </button>
      <Dialog open={headerOpen} onOpenChange={setHeaderOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Actions rapides</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2">
            <button onClick={() => { setHeaderOpen(false); handleSaveProject(); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-secondary text-left transition">
              <Save className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Enregistrer le projet</span>
            </button>
            <button onClick={() => { setHeaderOpen(false); handleExportPdf(); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-secondary text-left transition">
              <FileText className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Enregistrer PDF</span>
            </button>
            <button onClick={() => { setHeaderOpen(false); handleExportWord(); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-secondary text-left transition">
              <FileType className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Enregistrer Word</span>
            </button>
            <button onClick={() => { setHeaderOpen(false); setOthersOpen(true); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-secondary text-left transition">
              <Layers className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Autres éléments</span>
            </button>
            <button onClick={() => { setHeaderOpen(false); handleNouveauProjet(); }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-secondary text-left transition">
              <Plus className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Nouveau projet</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}