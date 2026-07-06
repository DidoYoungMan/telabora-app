import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useChantierStore } from '@/store/chantierStore';
import { ChantierMode, UserRole, Chantier } from '@/types';
import { ROLE_LABELS, ROLES_BY_MODE, MODE_LABELS } from '@/constants/roles';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ArrowLeft, ArrowRight, Check, Copy, QrCode, HardHat } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const STEPS = [
  { title: 'Informations générales', description: 'Nom, adresse, dates et mode de gestion' },
  { title: 'Rôles du chantier', description: 'Sélectionnez les rôles nécessaires' },
  { title: 'Associés', description: 'Définissez les associés du projet' },
  { title: 'Code d\'invitation', description: 'Partagez le code pour inviter les membres' },
];

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'WB';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export default function NouveauChantierPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    nom: '',
    description: '',
    adresse: '',
    dateDebut: '',
    dateFin: '',
    mode: 'fourniture_maindoeuvre' as ChantierMode,
    rolesActifs: ['maitre_ouvrage'] as UserRole[],
    associes: [{ fonction: '' }],
  });
  const [generatedCode] = useState(generateCode());
  const navigate = useNavigate();
  const addChantier = useChantierStore((s) => s.addChantier);
  const setActiveChantier = useChantierStore((s) => s.setActiveChantier);

  const update = (field: string, value: any) => setForm((f) => ({ ...f, [field]: value }));

  const toggleRole = (role: UserRole) => {
    if (role === 'maitre_ouvrage') return;
    const roles = form.rolesActifs.includes(role)
      ? form.rolesActifs.filter((r) => r !== role)
      : [...form.rolesActifs, role];
    update('rolesActifs', roles);
  };

  const handleFinish = () => {
    const chantier: Chantier = {
      _id: `ch-${Date.now()}`,
      nom: form.nom,
      description: form.description,
      adresse: form.adresse,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      mode: form.mode,
      idCode: generatedCode,
      inviteToken: `tok-${Date.now()}`,
      createdBy: 'user-1',
      statut: 'actif',
      membres: [{ userId: 'user-1', role: 'maitre_ouvrage', dateAjout: new Date().toISOString() }],
      associes: [],
      rolesActifs: form.rolesActifs,
      createdAt: new Date().toISOString(),
    };
    addChantier(chantier);
    setActiveChantier(chantier);
    toast.success('Chantier créé avec succès !');
    navigate('/dashboard');
  };

  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    toast.success('Code copié !');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/join/${generatedCode}`);
    toast.success('Lien copié !');
  };

  const canNext = () => {
    if (step === 0) return form.nom.trim().length > 0;
    return true;
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Nouveau Chantier</h1>
          <p className="text-muted-foreground text-sm">Créez un nouveau chantier en quelques étapes</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium shrink-0 transition-colors',
                i < step ? 'bg-primary text-primary-foreground' :
                i === step ? 'bg-primary text-primary-foreground' :
                'bg-muted text-muted-foreground'
              )}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={cn('h-0.5 flex-1', i < step ? 'bg-primary' : 'bg-border')} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{STEPS[step].title}</CardTitle>
                <CardDescription>{STEPS[step].description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Step 0: General info */}
                {step === 0 && (
                  <>
                    <div className="space-y-2">
                      <Label>Nom du chantier *</Label>
                      <Input placeholder="Ex: Résidence Les Palmiers" value={form.nom} onChange={(e) => update('nom', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea placeholder="Description du projet..." value={form.description} onChange={(e) => update('description', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Adresse</Label>
                      <Input placeholder="Adresse du chantier" value={form.adresse} onChange={(e) => update('adresse', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Date de début</Label>
                        <Input type="date" value={form.dateDebut} onChange={(e) => update('dateDebut', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date de fin prévue</Label>
                        <Input type="date" value={form.dateFin} onChange={(e) => update('dateFin', e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label>Mode de gestion *</Label>
                      {(Object.keys(MODE_LABELS) as ChantierMode[]).map((mode) => (
                        <label
                          key={mode}
                          className={cn(
                            'flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                            form.mode === mode ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/30'
                          )}
                        >
                          <input
                            type="radio"
                            name="mode"
                            className="mt-0.5 accent-[hsl(var(--primary))]"
                            checked={form.mode === mode}
                            onChange={() => {
                              update('mode', mode);
                              update('rolesActifs', ['maitre_ouvrage']);
                            }}
                          />
                          <span className="text-sm">{MODE_LABELS[mode]}</span>
                        </label>
                      ))}
                    </div>
                  </>
                )}

                {/* Step 1: Roles */}
                {step === 1 && (
                  <div className="space-y-2">
                    {ROLES_BY_MODE[form.mode].map((role) => (
                      <label
                        key={role}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                          form.rolesActifs.includes(role) ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/30',
                          role === 'maitre_ouvrage' && 'opacity-70 cursor-not-allowed'
                        )}
                      >
                        <Checkbox
                          checked={form.rolesActifs.includes(role)}
                          onCheckedChange={() => toggleRole(role)}
                          disabled={role === 'maitre_ouvrage'}
                        />
                        <RoleBadge role={role} />
                        <span className="text-sm">{ROLE_LABELS[role]}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Step 2: Associés */}
                {step === 2 && (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Définissez les fonctions des associés (optionnel). Vous pourrez les inviter après la création.
                    </p>
                    {form.associes.map((a, i) => (
                      <div key={i} className="flex gap-2">
                        <Input
                          placeholder={`Fonction de l'associé ${i + 1} (ex: Président)`}
                          value={a.fonction}
                          onChange={(e) => {
                            const associes = [...form.associes];
                            associes[i] = { fonction: e.target.value };
                            update('associes', associes);
                          }}
                        />
                        {form.associes.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => update('associes', form.associes.filter((_, j) => j !== i))}
                          >
                            ✕
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => update('associes', [...form.associes, { fonction: '' }])}>
                      + Ajouter un associé
                    </Button>
                  </div>
                )}

                {/* Step 3: Invite code */}
                {step === 3 && (
                  <div className="text-center space-y-6">
                    <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                      <HardHat className="w-10 h-10 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Code d'invitation</p>
                      <p className="text-4xl font-bold font-mono tracking-widest">{generatedCode}</p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button variant="outline" onClick={copyCode}>
                        <Copy className="w-4 h-4 mr-2" />Copier le code
                      </Button>
                      <Button variant="outline" onClick={copyLink}>
                        <Copy className="w-4 h-4 mr-2" />Copier le lien
                      </Button>
                    </div>
                    <div className="w-40 h-40 bg-muted rounded-xl flex items-center justify-center mx-auto">
                      <QrCode className="w-20 h-20 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Partagez ce code ou le lien avec les membres pour qu'ils rejoignent votre chantier.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => step > 0 ? setStep(step - 1) : navigate('/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />{step === 0 ? 'Annuler' : 'Précédent'}
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)} disabled={!canNext()}>
              Suivant <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleFinish}>
              <Check className="w-4 h-4 mr-2" />Créer le chantier
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
