import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, HardHat, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

const WELCOME_KEY = 'Telabora_welcomed';

export default function WelcomePage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Si déjà connecté → hub. Sinon, si l'utilisateur a déjà vu l'accueil → login.
  useEffect(() => {
    // if (isAuthenticated) {
    //   localStorage.setItem(WELCOME_KEY, '1');
    //   navigate('/home', { replace: true });
    //   return;
    // }
    if (localStorage.getItem(WELCOME_KEY) === '1') {
      navigate('/login?redirect=%2Fhome', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleContinue = () => {
    localStorage.setItem(WELCOME_KEY, '1');
    navigate('/login?redirect=%2Fhome');
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/40 flex items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-xl w-full text-center animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-background/60 backdrop-blur text-xs uppercase tracking-widest text-muted-foreground mb-8">
          <Sparkles className="w-3 h-3 text-primary" /> Suite BTP professionnelle
        </div>

        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
            {/* <HardHat className="w-11 h-11 text-primary-foreground" /> */}
            <img src="/assets/Telabora-logo.png" alt="Telabora" className="w-25 h-25" />
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
          Bienvenue sur <span className="text-primary">Telabora</span>
        </h1>
        <p className="text-base md:text-lg text-muted-foreground mb-10 leading-relaxed">
          Toute votre activité BTP en un seul endroit : chantiers, devis, calculs structurels.
          Connectez-vous pour conserver vos projets et vos opérations sur votre compte.
        </p>

        <Button size="lg" onClick={handleContinue} className="font-semibold text-base px-8 h-12">
          Continuer <ArrowRight className="w-4 h-4 ml-1" />
        </Button>

        <p className="text-xs text-muted-foreground mt-8">© 2026 Telabora - Ubuhinga Colors · Suite BTP </p>
      </div>
    </div>
  );
}