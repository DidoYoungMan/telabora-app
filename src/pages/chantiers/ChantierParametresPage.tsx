import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useChantierStore } from '@/store/chantierStore';
import { MODE_LABELS } from '@/constants/roles';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ChantierParametresPage() {
  const { id } = useParams<{ id: string }>();
  const chantiers = useChantierStore((s) => s.chantiers);
  const chantier = chantiers.find((c) => c._id === id);

  if (!chantier) {
    return <AppLayout><div className="text-center py-12 text-muted-foreground">Chantier introuvable</div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-heading text-2xl font-bold">Paramètres du Chantier</h1>

        <Card>
          <CardHeader><CardTitle className="text-base">Informations générales</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div><Label>Nom</Label><Input defaultValue={chantier.nom} /></div>
            <div><Label>Description</Label><Input defaultValue={chantier.description || ''} /></div>
            <div><Label>Adresse</Label><Input defaultValue={chantier.adresse || ''} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Date début</Label><Input type="date" defaultValue={chantier.dateDebut || ''} /></div>
              <div><Label>Date fin</Label><Input type="date" defaultValue={chantier.dateFin || ''} /></div>
            </div>
            <div><Label>Mode de gestion</Label><Input readOnly value={MODE_LABELS[chantier.mode]} className="text-muted-foreground" /></div>
            <Button onClick={() => toast.success('Paramètres sauvegardés (démo)')}>Enregistrer</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Code d'invitation</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Input readOnly value={chantier.idCode} className="font-mono max-w-xs" />
              <Button variant="outline" onClick={() => toast.success('Code régénéré (démo)')}>
                <RefreshCw className="w-4 h-4 mr-1" /> Régénérer
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive/50">
          <CardHeader><CardTitle className="text-base text-destructive flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Zone dangereuse</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Archiver le chantier</p>
                <p className="text-xs text-muted-foreground">Le chantier sera en lecture seule</p>
              </div>
              <Button variant="outline" onClick={() => toast.info('Fonctionnalité disponible prochainement')}>Archiver</Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Supprimer le chantier</p>
                <p className="text-xs text-muted-foreground">Action irréversible</p>
              </div>
              <Button variant="destructive" onClick={() => toast.info('Fonctionnalité disponible prochainement')}>
                <Trash2 className="w-4 h-4 mr-1" /> Supprimer
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
