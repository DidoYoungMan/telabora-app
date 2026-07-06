import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, FolderOpen, CheckCircle, Clock } from "lucide-react";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";

export default function NormeProjects() {
  const urlParams = new URLSearchParams(window.location.search);
  const norme = urlParams.get("norme") || "BAEL";

  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Projet.filter({ norme }, "-created_date", 50)
      .then((data) => { setProjets(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [norme]);

  const isBAEL = norme === "BAEL";
  const gradientClass = isBAEL
    ? "from-blue-700 via-primary to-blue-500"
    : "from-slate-700 via-slate-600 to-slate-500";
  const btnClass = isBAEL ? "gradient-steel" : "gradient-concrete";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientClass} px-4 py-6`}>
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => window.location.href = createPageUrl("Home")}
            className="text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">Norme {norme}</p>
            <h1 className="text-white font-bold text-xl">Mes Projets</h1>
          </div>
          <button
            onClick={() => window.location.href = createPageUrl(`NouveauProjet?norme=${norme}`)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-sm font-semibold border border-white/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            Nouveau
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : projets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-5"
          >
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
              <FolderOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground mb-1">Aucun projet {norme}</p>
              <p className="text-sm text-muted-foreground">Créez votre premier projet pour commencer</p>
            </div>
            <button
              onClick={() => window.location.href = createPageUrl(`NouveauProjet?norme=${norme}`)}
              className={`${btnClass} text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2`}
            >
              <Plus className="w-4 h-4" />
              Créer un projet {norme}
            </button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {projets.map((projet, i) => (
              <motion.button
                key={projet.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ x: 2 }}
                onClick={() => window.location.href = createPageUrl(`ProjetDetail?id=${projet.id}`)}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all text-left group"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center shrink-0`}>
                  <span className="text-white text-xs font-bold">{norme}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{projet.nom_projet}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {projet.client_nom || "Client non renseigné"} · {projet.elements?.length || 0} élément(s)
                  </p>
                </div>
                <div className="shrink-0">
                  {projet.statut === "terminé" ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Clock className="w-5 h-5 text-accent" />
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}