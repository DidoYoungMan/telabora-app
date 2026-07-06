import NormButtons from "../components/home/NormButtons";
import NewsSection from "../components/home/NewsSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border/60 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md gradient-steel" />
            <span className="font-bold text-sm text-foreground">StructCalc</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">· Béton Armé</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
              BAEL · DIN
            </span>
            <span className="text-xs text-muted-foreground">v1.0</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-4 py-12 md:py-16">
        <NormButtons />
        <NewsSection />
      </div>

      {/* Footer */}
      {/* <div className="border-t border-border/60 mt-8">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            © 2026 StructCalc · Tous droits réservés
          </p>
          <p className="text-xs text-muted-foreground">
            Conforme aux règles BAEL 91 rév. 99 et DIN 1045
          </p>
        </div>
      </div> */}
    </div>
  );
}