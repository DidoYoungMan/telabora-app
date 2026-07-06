import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { usePresenceStore, Engin } from '@/store/presenceStore';
import { ExportButton } from '@/components/shared/ExportButton';
import { EmployeForm, EnginForm } from '@/components/presence/PresenceForms';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Users, Fingerprint, Play, Pause, Square, Clock, Send, Truck, UserPlus, Plus } from 'lucide-react';
import { toast } from 'sonner';

function Chronometer({ engin, onStatusChange }: { engin: Engin; onStatusChange: (statut: Engin['statut']) => void }) {
  const [elapsed, setElapsed] = useState(engin.dureeMinutes * 60);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isRunning = engin.statut === 'en_cours';

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => setElapsed((p) => p + 1), 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const hours = Math.floor(elapsed / 3600);
  const mins = Math.floor((elapsed % 3600) / 60);
  const secs = elapsed % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="flex items-center gap-2">
      <span className={`font-mono text-lg font-bold ${isRunning ? 'text-primary animate-pulse' : ''}`}>
        {pad(hours)}:{pad(mins)}:{pad(secs)}
      </span>
      <div className="flex gap-1">
        {engin.statut === 'inactif' && (
          <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => onStatusChange('en_cours')}>
            <Play className="w-3 h-3" />
          </Button>
        )}
        {engin.statut === 'en_cours' && (
          <>
            <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => onStatusChange('pause')}>
              <Pause className="w-3 h-3" />
            </Button>
            <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => onStatusChange('termine')}>
              <Square className="w-3 h-3" />
            </Button>
          </>
        )}
        {engin.statut === 'pause' && (
          <>
            <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => onStatusChange('en_cours')}>
              <Play className="w-3 h-3" />
            </Button>
            <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => onStatusChange('termine')}>
              <Square className="w-3 h-3" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function PresencesPage() {
  const { id } = useParams<{ id: string }>();
  const { presences, addEmploye, addEngin, togglePresence, toggleBiometrie, updateEnginStatut, soumettre } = usePresenceStore();
  const [showEmploye, setShowEmploye] = useState(false);
  const [showEngin, setShowEngin] = useState(false);
  const chantierId = id || 'ch-1';
  const presence = presences.find((p) => p.chantierId === chantierId);

  if (!presence) {
    return (
      <AppLayout>
        <div className="text-center py-12 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="font-medium">Aucune fiche de présence pour aujourd'hui</p>
        </div>
      </AppLayout>
    );
  }

  const fonctions = [...new Set(presence.employes.map((e) => e.fonction))];
  const presentCount = presence.employes.filter((e) => e.estPresent).length;

  return (
    <AppLayout>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-bold">Liste de Présence</h1>
            <p className="text-sm text-muted-foreground">{presence.date} — {presentCount}/{presence.employes.length} présents</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowEmploye(true)}><UserPlus className="w-4 h-4 mr-1" /> Employé</Button>
            <Button variant="outline" size="sm" onClick={() => setShowEngin(true)}><Plus className="w-4 h-4 mr-1" /> Engin</Button>
            <ExportButton filename="presence-Telabora" title="Fiche de présence Telabora" format="pdf" rows={presence.employes.map((e) => ({ Nom: e.nomComplet, Fonction: e.fonction, Présent: e.estPresent ? 'Oui' : 'Non', Biométrie: e.confirmeParBiometrie ? 'Oui' : 'Non' }))} />
            <Button onClick={() => { soumettre(presence._id); toast.success('Fiche de présence soumise'); }} disabled={presence.soumis} size="sm"><Send className="w-4 h-4 mr-1" />{presence.soumis ? 'Soumise' : 'Soumettre'}</Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground">Présents</p>
              <p className="font-mono text-2xl font-bold text-emerald-500">{presentCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground">Absents</p>
              <p className="font-mono text-2xl font-bold text-red-400">{presence.employes.length - presentCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground">Engins</p>
              <p className="font-mono text-2xl font-bold text-primary">{presence.engins.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Employees by function */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5" /> Personnel
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Accordion type="multiple" defaultValue={fonctions}>
              {fonctions.map((fn) => {
                const emps = presence.employes.filter((e) => e.fonction === fn);
                const fnPresent = emps.filter((e) => e.estPresent).length;
                return (
                  <AccordionItem key={fn} value={fn}>
                    <AccordionTrigger className="px-4 hover:no-underline">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{fn}s</span>
                        <Badge variant="secondary" className="text-xs">{fnPresent}/{emps.length}</Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-3">
                      <div className="space-y-2">
                        {emps.map((emp) => (
                          <div key={emp._id} className="flex items-center justify-between p-2 rounded-lg border border-border/50 bg-card">
                            <div className="flex items-center gap-3">
                              <Checkbox
                                checked={emp.estPresent}
                                onCheckedChange={() => togglePresence(presence._id, emp._id)}
                              />
                              <div>
                                <p className="font-medium text-sm">{emp.nomComplet}</p>
                                {emp.heureArrivee && (
                                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {emp.heureArrivee}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-muted-foreground">{new Intl.NumberFormat('fr-FR').format(emp.salaireJournalier)} F</span>
                              <Button
                                size="sm"
                                variant={emp.confirmeParBiometrie ? 'default' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => {
                                  toggleBiometrie(presence._id, emp._id);
                                  toast.success(emp.confirmeParBiometrie ? 'Biométrie annulée' : 'Empreinte scannée');
                                }}
                              >
                                <Fingerprint className="w-3 h-3 mr-1" />
                                {emp.confirmeParBiometrie ? '✓' : 'Scanner'}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </CardContent>
        </Card>

        {/* Engins */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Truck className="w-5 h-5" /> Engins
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Marque</TableHead>
                  <TableHead>Plaque</TableHead>
                  <TableHead>Chronomètre</TableHead>
                  <TableHead className="text-right">Tarif/h</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {presence.engins.map((eng) => (
                  <TableRow key={eng._id}>
                    <TableCell className="font-medium">{eng.typeEngin}</TableCell>
                    <TableCell>{eng.marque}</TableCell>
                    <TableCell className="font-mono text-xs">{eng.plaque}</TableCell>
                    <TableCell>
                      <Chronometer engin={eng} onStatusChange={(s) => updateEnginStatut(presence._id, eng._id, s)} />
                    </TableCell>
                    <TableCell className="text-right font-mono">{new Intl.NumberFormat('fr-FR').format(eng.salaireParHeure)} F</TableCell>
                    <TableCell className="text-right font-mono font-bold">{new Intl.NumberFormat('fr-FR').format(eng.total)} F</TableCell>
                    <TableCell>
                      <Badge variant={eng.statut === 'termine' ? 'default' : eng.statut === 'en_cours' ? 'secondary' : 'outline'} className="text-xs">
                        {eng.statut === 'en_cours' ? 'En cours' : eng.statut === 'pause' ? 'Pause' : eng.statut === 'termine' ? 'Terminé' : 'Inactif'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <Dialog open={showEmploye} onOpenChange={setShowEmploye}>
        <DialogContent><DialogHeader><DialogTitle>Ajouter un employé</DialogTitle></DialogHeader><EmployeForm onCancel={() => setShowEmploye(false)} onSubmit={(employe) => { addEmploye(presence._id, employe); setShowEmploye(false); toast.success('Employé ajouté'); }} /></DialogContent>
      </Dialog>
      <Dialog open={showEngin} onOpenChange={setShowEngin}>
        <DialogContent><DialogHeader><DialogTitle>Ajouter un engin</DialogTitle></DialogHeader><EnginForm onCancel={() => setShowEngin(false)} onSubmit={(engin) => { addEngin(presence._id, engin); setShowEngin(false); toast.success('Engin ajouté'); }} /></DialogContent>
      </Dialog>
    </AppLayout>
  );
}
