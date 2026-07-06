import { motion } from "framer-motion";

export default function HeroSection() {
  return (
    <div className="relative text-center mb-12">
      {/* Background decorative elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/8 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo / Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl gradient-steel flex items-center justify-center shadow-2xl shadow-primary/30">
              <svg viewBox="0 0 40 40" className="w-11 h-11 text-white" fill="currentColor">
                <rect x="4" y="28" width="32" height="4" rx="1" opacity="0.5" />
                <rect x="4" y="22" width="32" height="4" rx="1" opacity="0.7" />
                <rect x="4" y="16" width="32" height="4" rx="1" />
                <rect x="9" y="8" width="4" height="20" rx="1" />
                <rect x="27" y="8" width="4" height="20" rx="1" />
                <rect x="4" y="8" width="32" height="4" rx="1" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">✓</span>
            </div>
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
          <span className="text-gradient">StructCalc</span>
        </h1>
        <p className="text-lg text-muted-foreground font-medium mb-1">
          Dimensionnement de Structures en Béton Armé
        </p>
        <p className="text-sm text-muted-foreground/70 max-w-md mx-auto">
          Calculs conformes aux normes internationales · Résultats précis et fiables
        </p>
      </motion.div>
    </div>
  );
}