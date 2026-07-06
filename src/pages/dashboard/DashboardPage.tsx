import { AppLayout } from '@/components/layout/AppLayout';
import { useChantierStore } from '@/store/chantierStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Link } from 'react-router-dom';
import { Package, Users, BookOpen, FileText, Plus, HardHat, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { chantiers, activeChantier, setActiveChantier } = useChantierStore();

  const stats = [
    { label: 'Chantiers actifs', value: chantiers.filter((c) => c.statut === 'actif').length, icon: HardHat, color: 'text-primary' },
    { label: 'Matériaux en stock', value: 247, icon: Package, color: 'text-emerald-600' },
    { label: "Présences aujourd'hui", value: 34, icon: Users, color: 'text-blue-600' },
    { label: 'Ordres en attente', value: 2, icon: FileText, color: 'text-amber-600' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Tableau de bord</h1>
            <p className="text-muted-foreground text-sm">Vue d'ensemble de vos chantiers</p>
          </div>
          <Button asChild>
            <Link to="/chantiers/nouveau"><Plus className="w-4 h-4 mr-2" />Nouveau Chantier</Link>
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} {...fadeUp} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <p className="text-2xl font-bold font-mono">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Chantiers list */}
        <div>
          <h2 className="text-lg font-semibold mb-3">Mes Chantiers</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {chantiers.map((chantier, i) => (
              <motion.div key={chantier._id} {...fadeUp} transition={{ delay: 0.1 + i * 0.05 }}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => setActiveChantier(chantier)}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{chantier.nom}</CardTitle>
                      <StatusBadge status={chantier.statut} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {chantier.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{chantier.description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-mono">{chantier.idCode}</span>
                      <span>{chantier.membres.length} membres</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {chantier.dateDebut && new Date(chantier.dateDebut).toLocaleDateString('fr-FR')}
                      </span>
                      <Link
                        to={`/chantiers/${chantier._id}/stock`}
                        className="text-xs text-primary font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Ouvrir <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
