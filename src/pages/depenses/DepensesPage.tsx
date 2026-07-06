import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useDepenseStore } from '@/store/depenseStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ExportButton } from '@/components/shared/ExportButton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { DepenseCategorie } from '@/types';

const CATEGORIE_LABELS: Record<DepenseCategorie, string> = {
  equipement: 'Équipement',
  transport: 'Transport',
  divers: 'Divers',
  reparation: 'Réparation',
  autre: 'Autre',
};

export default function DepensesPage() {
  const { id } = useParams<{ id: string }>();
  const { depenses, addDepense, valider } = useDepenseStore();
  const chantierId = id || 'ch-1';
  const chantierDepenses = depenses.filter((d) => d.chantierId === chantierId);

  const [showNew, setShowNew] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newMontant, setNewMontant] = useState('');
  const [newCategorie, setNewCategorie] = useState<DepenseCategorie>('divers');

  const total = chantierDepenses.reduce((s, d) => s + d.montant, 0);
  const totalValide = chantierDepenses.filter((d) => d.valide).reduce((s, d) => s + d.montant, 0);
  const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

  const handleCreate = () => {
    if (!newDesc.trim() || !newMontant) { toast.error('Champs requis manquants'); return; }
    addDepense({
      _id: `dep-${Date.now()}`,
      chantierId,
      date: new Date().toISOString().slice(0, 10),
      description: newDesc,
      categorie: newCategorie,
      montant: Number(newMontant),
      createdBy: 'user-2',
      valide: false,
    });
    setShowNew(false);
    setNewDesc('');
    setNewMontant('');
    toast.success('Dépense ajoutée');
  };

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Dépenses Supplémentaires</h1>
          <div className="flex gap-2">
            <Button onClick={() => setShowNew(true)} size="sm">
              <Plus className="w-4 h-4 mr-1" /> Nouvelle dépense
            </Button>
            <ExportButton filename="depenses-Telabora" title="Dépenses supplémentaires Telabora" format="pdf" rows={chantierDepenses.map((d) => ({ Date: d.date, Description: d.description, Catégorie: CATEGORIE_LABELS[d.categorie], Montant: d.montant, Statut: d.valide ? 'Validée' : 'En attente' }))} />
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-muted-foreground">Total dépenses</p>
              <p className="font-mono text-xl font-bold">{fmt(total)} F</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <p className="text-xs text-muted-foreground">Validées</p>
              <p className="font-mono text-xl font-bold text-emerald-500">{fmt(totalValide)} F</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead>Justificatif</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chantierDepenses.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Aucune dépense</TableCell></TableRow>
                ) : (
                  chantierDepenses.map((d) => (
                    <TableRow key={d._id}>
                      <TableCell className="font-mono text-xs">{d.date}</TableCell>
                      <TableCell className="font-medium">{d.description}</TableCell>
                      <TableCell>{CATEGORIE_LABELS[d.categorie]}</TableCell>
                      <TableCell className="text-right font-mono font-bold">{fmt(d.montant)} F</TableCell>
                      <TableCell>{d.justificatifUrl ? 'Pièce jointe' : '—'}</TableCell>
                      <TableCell>
                        <StatusBadge status={d.valide ? 'confirme' : 'en_attente'} label={d.valide ? 'Validée' : 'En attente'} />
                      </TableCell>
                      <TableCell>
                        {!d.valide && (
                          <Button size="sm" variant="outline" onClick={() => { valider(d._id, 'user-1'); toast.success('Dépense validée'); }}>
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Valider
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle Dépense</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Description</Label><Input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Description..." /></div>
            <div><Label>Montant (FCFA)</Label><Input type="number" value={newMontant} onChange={(e) => setNewMontant(e.target.value)} placeholder="0" /></div>
            <div>
              <Label>Catégorie</Label>
              <Select value={newCategorie} onValueChange={(v) => setNewCategorie(v as DepenseCategorie)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORIE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNew(false)}>Annuler</Button>
            <Button onClick={handleCreate}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
