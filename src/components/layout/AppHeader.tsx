import { useNavigate, Link } from 'react-router-dom';
import { useChantierStore } from '@/store/chantierStore';
import { useAuthStore } from '@/store/authStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { NotificationBell } from '@/components/shared/NotificationBell';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function AppHeader() {
  const activeChantier = useChantierStore((s) => s.activeChantier);
  const user = useAuthStore((s) => s.user);

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        {activeChantier ? (
          <>
            <Link to={`/chantiers/${activeChantier._id}`} className="text-lg font-semibold hover:text-primary transition-colors">
              {activeChantier.nom}
            </Link>
            <StatusBadge status={activeChantier.statut} />
          </>
        ) : (
          <h2 className="text-lg font-semibold">Tableau de bord</h2>
        )}
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <Link to="/profil" className="flex items-center gap-2">
          <Avatar className="w-9 h-9">
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {user ? `${user.prenom[0]}${user.nom[0]}` : '?'}
            </AvatarFallback>
          </Avatar>
          {user && (
            <span className="text-sm font-medium hidden sm:block">
              {user.prenom} {user.nom}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
