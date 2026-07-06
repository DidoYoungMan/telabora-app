import { AppLayout } from '@/components/layout/AppLayout';
import { useAuthStore } from '@/store/authStore';
import { useChantierStore } from '@/store/chantierStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, Building2, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate, Link } from 'react-router-dom';

export default function ProfilPage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const chantiers = useChantierStore((s) => s.chantiers);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-heading text-2xl font-bold">Mon Profil</h1>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                {user.prenom[0]}{user.nom[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg font-bold">{user.prenom} {user.nom}</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</p>
              {user.telephone && <p className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> {user.telephone}</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Modifier les informations</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Prénom</Label><Input defaultValue={user.prenom} /></div>
              <div><Label>Nom</Label><Input defaultValue={user.nom} /></div>
            </div>
            <div><Label>Téléphone</Label><Input defaultValue={user.telephone || ''} /></div>
            <Button onClick={() => toast.success('Profil mis à jour (démo)')}>Enregistrer</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="w-4 h-4" /> Mes Chantiers</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {chantiers.map((c) => (
                <Link key={c._id} to={`/chantiers/${c._id}`} className="flex items-center justify-between p-2 rounded-lg border border-border/50 hover:border-primary/50 transition-colors">
                  <span className="font-medium text-sm">{c.nom}</span>
                  <Badge variant={c.statut === 'actif' ? 'default' : 'secondary'} className="text-xs">{c.statut}</Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button variant="destructive" onClick={handleLogout} className="w-full">
          <LogOut className="w-4 h-4 mr-2" /> Se déconnecter
        </Button>
      </div>
    </AppLayout>
  );
}
