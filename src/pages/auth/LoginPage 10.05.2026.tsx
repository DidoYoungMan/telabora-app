import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HardHat, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/home';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate(redirect);
    } catch {
      toast.error('Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center">
        {/* <div className="flex items-center justify-center gap-3 mb-8"> */}
          {/* <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <HardHat className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold font-display">Telabora</h1> */}

          <div className="flex flex-col items-center justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
            {/* <HardHat className="w-11 h-11 text-primary-foreground" /> */}
            <img src="/assets/Telabora-logo.png" alt="Telabora" className="w-25 h-25" />
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
          Bienvenue sur <span className="text-primary">Telabora</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground mb-5 leading-relaxed">
          Toute votre activité BTP en un seul endroit : chantiers, devis, calculs structurels.
          Connectez-vous 
          {/* pour conserver vos projets et vos opérations sur votre compte. */}
        </p>
        </div>

        <Card className="border shadow-lg">
          {/* <CardHeader className="text-center">
            <CardTitle className="text-xl">Connexion</CardTitle>
            <CardDescription>Accédez à vos chantiers</CardDescription>
          </CardHeader> */}
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Se connecter
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Créer un compte
              </Link>
            </p>
            {/* <p className="text-center text-xs text-muted-foreground mt-1">
              Politique de confidentialité et conditions d'utilisation disponibles sur le site.
            </p> */}

            
            
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
