import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStockStore } from '@/store/stockStore';
import { usePermissions } from '@/hooks/usePermissions';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ExportButton } from '@/components/shared/ExportButton';
import { StockEntryForm } from '@/components/stock/StockEntryForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Bell, CheckCircle2, Search } from 'lucide-react';
import { toast } from 'sonner';

const STATUT_MAP = {
  en_attente: 'en_attente' as const,
  partiellement_confirme: 'en_attente' as const,
  confirme: 'confirme' as const,
  rejete: 'rejete' as const,
};

const STATUT_LABELS = {
  en_attente: 'En attente',
  partiellement_confirme: 'Partiel',
  confirme: 'Confirmé',
  rejete: 'Rejeté',
};

export default function StockPage() {
  const { id } = useParams<{ id: string }>();
  const { entries, addEntry, updateStatut } = useStockStore();
  const { hasPermission } = usePermissions(id);
  const [search, setSearch] = useState('');
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const [confirmComment, setConfirmComment] = useState('');

  const chantierId = id || 'ch-1';
  const chantierEntries = entries.filter((e) => e.chantierId === chantierId);
  const filtered = chantierEntries.filter((e) =>
    e.materiau.toLowerCase().includes(search.toLowerCase())
  );

  const magasinEntries = filtered.filter((e) => e.type !== 'entree_fournisseur' || e.visibleMaitre);
  const fournisseurEntries = filtered.filter((e) => e.type === 'entree_fournisseur');
  const pendingNotifs = chantierEntries.filter((e) => e.statut === 'en_attente' || e.statut === 'partiellement_confirme');

  // Stock summary
  const stockSummary = chantierEntries
    .filter((e) => e.statut === 'confirme')
    .reduce((acc, e) => {
      const key = e.materiau;
      if (!acc[key]) acc[key] = { materiau: key, unite: e.unite, entrees: 0, sorties: 0 };
      if (e.type === 'sortie') acc[key].sorties += e.quantite;
      else acc[key].entrees += e.quantite;
      return acc;
    }, {} as Record<string, { materiau: string; unite: string; entrees: number; sorties: number }>);

  const handleNewEntry = (newEntry: Parameters<typeof addEntry>[0]) => {
    addEntry(newEntry);
    setShowNewEntry(false);
    toast.success('Entrée de stock créée avec succès');
  };

  const handleConfirm = (id: string, approve: boolean) => {
    updateStatut(id, approve ? 'confirme' : 'rejete');
    setShowConfirm(null);
    setConfirmComment('');
    toast.success(approve ? 'Entrée confirmée' : 'Entrée rejetée');
  };

  const fmtNumber = (n?: number) => n != null ? new Intl.NumberFormat('fr-FR').format(n) : '—';

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold">Fiche de Stock</h1>
          <div className="flex gap-2">
            {hasPermission('stock:create') && (
              <Button onClick={() => setShowNewEntry(true)} size="sm">
                <Plus className="w-4 h-4 mr-1" /> Nouvelle entrée
              </Button>
            )}
            <ExportButton filename="stock-Telabora" title="Export stock Telabora" rows={chantierEntries.map((e) => ({ Date: e.date, Matériau: e.materiau, Unité: e.unite, Quantité: e.quantite, Statut: e.statut }))} />
          </div>
        </div>

        {/* Stock Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.values(stockSummary).map((s) => (
            <Card key={s.materiau} className="border-border/50">
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground truncate">{s.materiau}</p>
                <p className="font-mono text-lg font-bold text-primary">
                  {fmtNumber(s.entrees - s.sorties)} <span className="text-xs text-muted-foreground">{s.unite}</span>
                </p>
                <div className="flex gap-2 text-xs mt-1">
                  <span className="text-emerald-500">+{fmtNumber(s.entrees)}</span>
                  <span className="text-red-400">-{fmtNumber(s.sorties)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un matériau..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Tabs defaultValue="magasin">
          <TabsList>
            <TabsTrigger value="magasin">Stock Magasin</TabsTrigger>
            <TabsTrigger value="fournisseur">Achats Fournisseur</TabsTrigger>
            <TabsTrigger value="notifs" className="relative">
              Notifications
              {pendingNotifs.length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">
                  {pendingNotifs.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="magasin">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Matériau</TableHead>
                      <TableHead>Unité</TableHead>
                      <TableHead className="text-right">Entrée</TableHead>
                      <TableHead className="text-right">Sortie</TableHead>
                      <TableHead className="text-right">En Stock</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {magasinEntries.length === 0 ? (
                      <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Aucune entrée</TableCell></TableRow>
                    ) : (
                      magasinEntries.map((e) => (
                        <TableRow key={e._id}>
                          <TableCell className="font-mono text-xs">{e.date}</TableCell>
                          <TableCell className="font-medium">{e.materiau}</TableCell>
                          <TableCell>{e.unite}</TableCell>
                          <TableCell className="text-right font-mono text-emerald-500">
                            {e.type !== 'sortie' ? fmtNumber(e.quantite) : '—'}
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-400">
                            {e.type === 'sortie' ? fmtNumber(e.quantite) : '—'}
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold">
                            {stockSummary[e.materiau] ? fmtNumber(stockSummary[e.materiau].entrees - stockSummary[e.materiau].sorties) : '—'}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={STATUT_MAP[e.statut]} label={STATUT_LABELS[e.statut]} />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fournisseur">
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Matériau</TableHead>
                      <TableHead>Unité</TableHead>
                      <TableHead className="text-right">Qté</TableHead>
                      {hasPermission('stock:view_prices') && (
                        <>
                          <TableHead className="text-right">Prix Unit.</TableHead>
                          <TableHead className="text-right">Prix Total</TableHead>
                        </>
                      )}
                      <TableHead>Fournisseur</TableHead>
                      <TableHead>N° Facture</TableHead>
                      <TableHead>Qualité</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fournisseurEntries.length === 0 ? (
                      <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-8">Aucun achat fournisseur</TableCell></TableRow>
                    ) : (
                      fournisseurEntries.map((e) => (
                        <TableRow key={e._id}>
                          <TableCell className="font-mono text-xs">{e.date}</TableCell>
                          <TableCell className="font-medium">{e.materiau}</TableCell>
                          <TableCell>{e.unite}</TableCell>
                          <TableCell className="text-right font-mono">{fmtNumber(e.quantite)}</TableCell>
                          {hasPermission('stock:view_prices') && (
                            <>
                              <TableCell className="text-right font-mono">{fmtNumber(e.prixUnitaire)} F</TableCell>
                              <TableCell className="text-right font-mono font-bold">{fmtNumber(e.prixTotal)} F</TableCell>
                            </>
                          )}
                          <TableCell>{e.nomFournisseur || '—'}</TableCell>
                          <TableCell className="font-mono text-xs">{e.noFacture || '—'}</TableCell>
                          <TableCell>{e.qualite || '—'}</TableCell>
                          <TableCell>
                            <StatusBadge status={STATUT_MAP[e.statut]} label={STATUT_LABELS[e.statut]} />
                          </TableCell>
                          <TableCell>
                            {(hasPermission('stock:confirm_qty') || hasPermission('stock:confirm_qual')) && e.statut !== 'confirme' && e.statut !== 'rejete' && (
                              <Button size="sm" variant="outline" onClick={() => setShowConfirm(e._id)}>
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Confirmer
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
          </TabsContent>

          <TabsContent value="notifs">
            <div className="space-y-3">
              {pendingNotifs.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Aucune confirmation en attente</p>
                  </CardContent>
                </Card>
              ) : (
                pendingNotifs.map((e) => (
                  <Card key={e._id} className="border-primary/30">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{e.materiau}</p>
                        <p className="text-sm text-muted-foreground">
                          {e.quantite} {e.unite} — {e.nomFournisseur || 'Stock magasin'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{e.date}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleConfirm(e._id, true)}>Confirmer</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleConfirm(e._id, false)}>Rejeter</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* New Entry Dialog */}
      <Dialog open={showNewEntry} onOpenChange={setShowNewEntry}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle Entrée de Stock</DialogTitle></DialogHeader>
          <StockEntryForm chantierId={chantierId} onSubmit={handleNewEntry} onCancel={() => setShowNewEntry(false)} />
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={!!showConfirm} onOpenChange={() => setShowConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Confirmer l'entrée</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Commentaire (optionnel)</Label>
              <Textarea value={confirmComment} onChange={(e) => setConfirmComment(e.target.value)} placeholder="Ajouter un commentaire..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="destructive" onClick={() => showConfirm && handleConfirm(showConfirm, false)}>Rejeter</Button>
            <Button onClick={() => showConfirm && handleConfirm(showConfirm, true)}>Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
