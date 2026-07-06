import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { ChevronRight } from "lucide-react";

const normes = [
  {
    id: "BAEL",
    color: "from-amber-500 to-orange-600",
    shadow: "shadow-primary/30",
    badge: "BAEL 91",
  },
  {
    id: "DIN",
    color: "from-blue-500 to-indigo-600",
    shadow: "shadow-slate-400/20",
    badge: "DIN 1045",
  },
];

export default function NormButtons() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
      {normes.map((norm, i) => (
        <motion.button
          key={norm.id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          // onClick={() => window.location.href = createPageUrl(`NormeElements?norme=${norm.id}`)}
          onClick={() => {
  if (norm.id === "DIN") {
    window.location.href = "/apps/ubuhinga/din/coming-soon";
  } else {
    // window.location.href = createPageUrl(`NormeElements?norme=${norm.id}`);
    // window.location.href = createPageUrl(`NormeElements?norme=${norm.id}`);
  }
}}
          className={`rounded-2xl bg-card border border-border ${norm.shadow} shadow-xl overflow-hidden text-left group hover:scale-[1.02] transition-transform duration-200`}
        >
          <div className={`bg-gradient-to-r ${norm.color} p-4 flex items-center justify-between`}>
            <div className="text-lg font-black text-white tracking-widest">{norm.id}</div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30">
                {norm.badge}
              </span>
              <ChevronRight className="w-5 h-5 text-white/60 group-hover:text-white group-hover:translate-x-1 transition-all duration-200" />
            </div>
          </div>
        </motion.button>
      ))}
    </div>
  );
}