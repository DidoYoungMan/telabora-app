import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowRight, Check, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { APPS, AppId, getApp } from '@/data/apps';
import { FOURNISSEURS } from '@/data/fournisseurs';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export default function AppPresentationPage() {
  const { appId } = useParams<{ appId: AppId }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const app = appId && APPS.find((a) => a.id === appId) ? getApp(appId as AppId) : null;

  if (!app) {
    return (
      <div className="min-h-screen bg-background">
        <PublicHeader />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-2">Application introuvable</h1>
          <Button asChild className="mt-4"><Link to="/">Retour à l'accueil</Link></Button>
        </div>
      </div>
    );
  }

  const handleEnter = () => {
    if (isAuthenticated || !app.requiresAuth) {
      navigate(app.entryPath);
    } else {
      toast.info('Connectez-vous pour accéder à ' + app.nom);
      navigate(`/login?redirect=${encodeURIComponent(app.entryPath)}`);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />

      {/* Hero présentation */}
      <section className={`bg-gradient-to-br ${app.couleur} text-white`}>
        <div className="container mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <Badge className="mb-3 bg-white/20 hover:bg-white/30 text-white border-0">{app.badge}</Badge>
            <div className="text-sm uppercase tracking-widest opacity-80 mb-2">{app.sousTitre}</div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{app.nom}</h1>
            <p className="text-lg opacity-95 mb-8 leading-relaxed">{app.longDescription}</p>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" variant="secondary" onClick={handleEnter} className="font-semibold">
                {isAuthenticated ? (
                  <>Entrer dans l'application <ArrowRight className="w-4 h-4" /></>
                ) : (
                  <><LogIn className="w-4 h-4" /> Se connecter pour accéder</>
                )}
              </Button>
              {!isAuthenticated && (
                <Button size="lg" variant="outline" asChild className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white">
                  <Link to="/register">Créer un compte</Link>
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/20">
            <img src={app.image} alt={app.nom} className="w-full h-full object-cover" width={1024} height={640} />
          </div>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">Ce que vous pouvez faire</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {app.fonctionnalites.map((f) => (
            <div key={f} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card">
              <div className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm">{f}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-12">
        <Card className="bg-sidebar text-sidebar-foreground border-0">
          <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xl font-bold mb-1">Prêt à démarrer avec {app.nom} ?</div>
              <div className="text-sm text-sidebar-foreground/70">
                {isAuthenticated ? 'Vous êtes connecté. Entrez directement.' : 'Une seule connexion donne accès à toutes les apps Telabora.'}
              </div>
            </div>
            <Button size="lg" onClick={handleEnter} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {isAuthenticated ? 'Entrer' : 'Se connecter'} <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Pubs fournisseurs */}
      <section className="bg-muted/30 border-t border-border mt-auto">
        <div className="container mx-auto px-4 py-10">
          <div className="mb-5">
            <h3 className="text-xl font-bold">Nos partenaires fournisseurs</h3>
            <p className="text-sm text-muted-foreground">Matériaux et équipements disponibles auprès de nos partenaires.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FOURNISSEURS.map((f) => (
              <Card key={f.id} className="overflow-hidden group">
                <div className="aspect-square overflow-hidden bg-muted">
                  <img src={f.image} alt={f.produit} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <CardContent className="p-3 text-center">
                  <div className="font-semibold text-sm">{f.produit}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{f.fournisseur}</div>
                  <div className="text-xs text-muted-foreground">{f.ville}</div>
                  <div className="text-sm font-mono-data text-primary mt-2">{f.prix}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-sidebar text-sidebar-foreground py-6">
        <div className="container mx-auto px-4 text-center text-sm">© 2026 Telabora · {app.nom}</div>
      </footer>
    </div>
  );
}