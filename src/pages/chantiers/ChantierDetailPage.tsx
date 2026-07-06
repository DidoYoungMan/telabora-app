import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useChantierStore } from '@/store/chantierStore';
import { MODE_LABELS } from '@/constants/roles';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, Users, BookOpen, FileText, Receipt, MapPin, Calendar, Settings, ClipboardList } from 'lucide-react';

const MODULES = [
  { label: 'Stock', icon: Package, path: 'stock', color: 'text-primary' },
  { label: 'Présences', icon: Users, path: 'presences', color: 'text-emerald-500' },
  { label: 'Journal', icon: BookOpen, path: 'journal', color: 'text-blue-500' },
  { label: 'Ordres', icon: FileText, path: 'ordres', color: 'text-purple-500' },
  { label: 'Dépenses', icon: Receipt, path: 'depenses', color: 'text-orange-500' },
  { label: 'Membres', icon: Users, path: 'membres', color: 'text-teal-500' },
  { label: 'Paramètres', icon: Settings, path: 'parametres', color: 'text-slate-500' },
];

export default function ChantierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const chantiers = useChantierStore((s) => s.chantiers);
  const chantier = chantiers.find((c) => c._id === id);

  if (!chantier) {
    return <AppLayout><div className="text-center py-12 text-muted-foreground">Chantier introuvable</div></AppLayout>;
  }

  const statutMap = { actif: 'confirme' as const, suspendu: 'en_attente' as const, termine: 'rejete' as const };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-heading text-2xl font-bold">{chantier.nom}</h1>
            <StatusBadge status={statutMap[chantier.statut]} label={chantier.statut === 'actif' ? 'Actif' : chantier.statut === 'suspendu' ? 'Suspendu' : 'Terminé'} />
          </div>
          {chantier.description && <p className="text-sm text-muted-foreground">{chantier.description}</p>}
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
            {chantier.adresse && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {chantier.adresse}</span>}
            {chantier.dateDebut && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {chantier.dateDebut} → {chantier.dateFin || '...'}</span>}
          </div>
          <Badge variant="outline" className="mt-2 text-xs">{MODE_LABELS[chantier.mode]}</Badge>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Membres</p><p className="font-mono text-2xl font-bold">{chantier.membres.length}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Rôles actifs</p><p className="font-mono text-2xl font-bold">{chantier.rolesActifs.length}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Code</p><p className="font-mono text-lg font-bold text-primary">{chantier.idCode}</p></CardContent></Card>
          <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Mode</p><p className="text-sm font-medium">{chantier.mode === 'forfait' ? 'Forfait' : 'Fourniture'}</p></CardContent></Card>
        </div>

        {/* Modules grid */}
        <div>
          <h2 className="font-heading text-lg font-semibold mb-3">Modules</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {MODULES.map((mod) => (
              <Link key={mod.path} to={`/chantiers/${id}/${mod.path}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 flex flex-col items-center gap-2">
                    <mod.icon className={`w-6 h-6 ${mod.color}`} />
                    <span className="text-sm font-medium">{mod.label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Members preview */}
        <div>
          <h2 className="font-heading text-lg font-semibold mb-3">Membres</h2>
          <div className="flex flex-wrap gap-2">
            {chantier.membres.map((m) => (
              <RoleBadge key={m.userId} role={m.role} />
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
