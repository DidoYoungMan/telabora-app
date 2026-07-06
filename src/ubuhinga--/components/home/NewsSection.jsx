import { motion } from "framer-motion";
import { Bell, ExternalLink, Megaphone } from "lucide-react";

const news = [
  {
    type: "news",
    tag: "Mise à jour",
    title: "BAEL 91 révisé 99 — Nouveaux tableaux de ferraillage disponibles",
    date: "28 fév 2026",
    color: "bg-primary/10 text-primary border-primary/20",
  },
  {
    type: "news",
    tag: "Réglementation",
    title: "Transition Eurocode 2 : calendrier et impact sur les bureaux d'études",
    date: "15 fév 2026",
    color: "bg-accent/10 text-accent border-accent/20",
  },
  {
    type: "news",
    tag: "Technique",
    title: "DIN 1045-1 : Nouvelles exigences pour les zones sismiques",
    date: "03 fév 2026",
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
];

const ads = [
  {
    title: "Logiciel ROBOT Structural Analysis",
    description: "Analyse structurelle avancée pour les ingénieurs civils. Essai gratuit 30 jours.",
    cta: "Essayer gratuitement",
    gradient: "from-primary/15 to-primary/5",
    border: "border-primary/20",
  },
  {
    title: "Formation Béton Armé — BAEL & Eurocode",
    description: "Maîtrisez le dimensionnement selon les normes françaises et européennes.",
    cta: "Voir le programme",
    gradient: "from-accent/15 to-accent/5",
    border: "border-accent/20",
  },
];

export default function NewsSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="space-y-6"
    >
      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actualités & Informations</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* News */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Actualités</h3>
          </div>
          {news.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg border ${item.color}`}>
                {item.tag}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                  {item.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.date}</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary shrink-0 mt-0.5 transition-colors" />
            </motion.div>
          ))}
        </div>

        {/* Ads */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="w-4 h-4 text-accent" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Publicités</h3>
          </div>
          {ads.map((ad, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className={`p-4 rounded-xl bg-gradient-to-br ${ad.gradient} border ${ad.border} cursor-pointer hover:shadow-md transition-all duration-200 group`}
            >
              <p className="text-xs font-bold text-foreground mb-1">{ad.title}</p>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{ad.description}</p>
              <button className="text-xs font-semibold text-primary hover:underline group-hover:gap-1.5 flex items-center gap-1 transition-all">
                {ad.cta} →
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}