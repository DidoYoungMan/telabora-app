import { useState, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Plus, Trash2, Upload, Globe, Phone, Mail,
  Link as LinkIcon, X, CheckCircle, Loader2,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { COUNTRIES_DATA } from '@/lib/geoData';
import { LANGUAGES } from '@/lib/languages';
import { CATEGORIES } from '@/lib/categories';

const SOCIAL_NETWORKS = [
  'Facebook', 'Instagram', 'Twitter/X', 'TikTok', 'YouTube', 'LinkedIn',
  'WhatsApp', 'Telegram', 'Snapchat', 'Pinterest', 'WeChat', 'Line',
];

const DEVISES = ['USD','EUR','GBP','XAF','XOF','MAD','TND','EGP','NGN','KES','GHS','ZAR','BIF','RWF','CDF','BRL','JPY','CNY','INR'];

interface Reseau { nom: string; valeur: string; }
interface FormState {
  categorie: string;
  nom: string;
  prix: string;
  devise: string;
  langue: string;
  description: string;
  duree: string;
  images: string[];
  contact: { telephone: string; email: string; siteweb: string };
  reseaux: Reseau[];
  pays: string;
  etat: string;
  province: string;
  commune: string;
  quartier: string;
}

export default function PublierAnnoncePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState<FormState>({
    categorie: '',
    nom: '', prix: '', devise: 'USD', langue: 'fr', description: '', duree: '30',
    images: [],
    contact: { telephone: '', email: '', siteweb: '' },
    reseaux: [],
    pays: '', etat: '', province: '', commune: '', quartier: '',
  });

  const set = <K extends keyof FormState>(field: K, val: FormState[K]) =>
    setForm(p => ({ ...p, [field]: val }));
  const setContact = (field: keyof FormState['contact'], val: string) =>
    setForm(p => ({ ...p, contact: { ...p.contact, [field]: val } }));

  const countryObj = COUNTRIES_DATA.find(c => c.code === form.pays);
  const states = countryObj?.states || [];
  const stateObj = states.find(s => s.name === form.etat);
  const provinces = stateObj?.provinces || [];
  const provObj = provinces.find(p => p.name === form.province);
  const communes = provObj?.communes || [];
  const communeObj = communes.find(c => c.name === form.commune);
  const quartiers = communeObj?.quartiers || [];

  const addReseau = () => setForm(p => ({ ...p, reseaux: [...p.reseaux, { nom: '', valeur: '' }] }));
  const updateReseau = (i: number, field: keyof Reseau, val: string) => setForm(p => {
    const r = [...p.reseaux]; r[i] = { ...r[i], [field]: val }; return { ...p, reseaux: r };
  });
  const removeReseau = (i: number) => setForm(p => ({ ...p, reseaux: p.reseaux.filter((_, j) => j !== i) }));

  const handleImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 10 - form.images.length);
    if (!files.length) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      urls.push(file_url);
    }

    setForm(p => ({ ...p, images: [...p.images, ...urls].slice(0, 10) }));
    setUploading(false);
  };

  const removeImage = (i: number) =>
    setForm(p => ({ ...p, images: p.images.filter((_, j) => j !== i) }));

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await base44.entities.Annonce.create({
        ...form,
        prix: Number(form.prix) || 0,
        statut: 'active',
      });
      setSaved(true);
    } catch (e) {
      console.error(e);
      alert('Erreur lors de la publication.');
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
        <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Annonce publiée !</h1>
        <p className="text-muted-foreground mb-6 max-w-md">
          Votre annonce est maintenant visible dans la zone géographique choisie.
        </p>
        <button onClick={() => navigate('/home')} className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';
  const selectCls = 'w-full px-3 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';
  const labelCls = 'text-xs font-semibold text-muted-foreground uppercase mb-1 block';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-sidebar text-sidebar-foreground">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-sidebar-foreground/70 hover:text-sidebar-foreground">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/60">Publicité</div>
            <h1 className="text-lg font-bold">Publier une annonce</h1>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Steps */}
        <div className="flex items-center justify-between mb-6">
          {['Catégorie', 'Produit', 'Contact', 'Localisation'].map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <button
                onClick={() => setStep(i + 1)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  step === i + 1 ? 'bg-primary text-primary-foreground'
                  : step > i + 1 ? 'bg-green-500 text-white'
                  : 'bg-secondary text-muted-foreground'
                }`}>
                <span>{step > i + 1 ? '✓' : i + 1}</span>
                {label}
              </button>
              {i < 3 && <div className="flex-1 h-px bg-border mx-2" />}
            </div>
          ))}
        </div>

        {/* STEP 1 — Catégorie */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls}>Choisir une catégorie *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                {CATEGORIES.map(c => {
                  const Icon = c.icon;
                  const active = form.categorie === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => set('categorie', c.id)}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border text-center transition-all ${
                        active ? 'border-primary bg-primary/5 ring-2 ring-primary/30'
                               : 'border-border bg-card hover:border-primary/40'
                      }`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${c.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold leading-tight">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end">
              <button onClick={() => setStep(2)} disabled={!form.categorie}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-40">
                Suivant →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — Produit */}
        {step === 2 && (
          <div className="space-y-5">
            {/* <div>
              <label className={labelCls}>Langue de l'annonce</label>
              <select value={form.langue} onChange={e => set('langue', e.target.value)} className={selectCls}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.name} ({l.native})</option>)}
              </select>
            </div> */}

            <div>
              <label className={labelCls}>Nom du produit / service *</label>
              <input value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Ex: Téléphone Samsung Galaxy S24" className={inputCls} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className={labelCls}>Prix *</label>
                <input type="number" value={form.prix} onChange={e => set('prix', e.target.value)} placeholder="0" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Devise</label>
                <select value={form.devise} onChange={e => set('devise', e.target.value)} className={selectCls}>
                  {DEVISES.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Durée (jours)</label>
              <select value={form.duree} onChange={e => set('duree', e.target.value)} className={selectCls}>
                {['3','7','14','30','90','180','365'].map(d => <option key={d} value={d}>{d} jours</option>)}
              </select>
            </div>

            <div>
              <label className={labelCls}>Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
                placeholder="Décrivez votre produit ou service..." className={inputCls + ' resize-none'} />
            </div>

            <div>
              <label className={labelCls}>Photos ({form.images.length}/10)</label>
              <div className="grid grid-cols-4 gap-2">
                {form.images.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeImage(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {form.images.length < 10 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                    {uploading ? <Loader2 className="w-5 h-5 animate-spin text-primary" /> : (
                      <>
                        <Upload className="w-5 h-5 text-muted-foreground mb-1" />
                        <span className="text-xs text-muted-foreground">Ajouter</span>
                      </>
                    )}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImages} disabled={uploading} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setStep(3)} disabled={!form.nom || !form.prix}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-40">
                Suivant →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 — Contact */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls + ' flex items-center gap-1'}><Phone className="w-3 h-3" /> Téléphone</label>
              <input value={form.contact.telephone} onChange={e => setContact('telephone', e.target.value)} placeholder="+257 XX XXX XXX" className={inputCls} />
            </div>
            <div>
              <label className={labelCls + ' flex items-center gap-1'}><Mail className="w-3 h-3" /> Email</label>
              <input type="email" value={form.contact.email} onChange={e => setContact('email', e.target.value)} placeholder="email@exemple.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls + ' flex items-center gap-1'}><Globe className="w-3 h-3" /> Site web</label>
              <input value={form.contact.siteweb} onChange={e => setContact('siteweb', e.target.value)} placeholder="https://www.monsite.com" className={inputCls} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls + ' flex items-center gap-1 mb-0'}><LinkIcon className="w-3 h-3" /> Réseaux sociaux</label>
                <button onClick={addReseau} className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Ajouter
                </button>
              </div>
              <div className="space-y-2">
                {form.reseaux.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <select value={r.nom} onChange={e => updateReseau(i, 'nom', e.target.value)}
                      className="w-36 px-3 py-2 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                      <option value="">Réseau...</option>
                      {SOCIAL_NETWORKS.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <input value={r.valeur} onChange={e => updateReseau(i, 'valeur', e.target.value)}
                      placeholder="Lien, @username ou téléphone"
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                    <button onClick={() => removeReseau(i)} className="w-9 h-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-secondary">← Retour</button>
              <button onClick={() => setStep(4)} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90">Suivant →</button>
            </div>
          </div>
        )}

        {/* STEP 4 — Localisation */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <label className={labelCls}>Pays *</label>
              <select value={form.pays} onChange={e => { set('pays', e.target.value); set('etat',''); set('province',''); set('commune',''); set('quartier',''); }} className={selectCls}>
                <option value="">-- Choisir un pays --</option>
                {COUNTRIES_DATA.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
              </select>
            </div>

            {states.length > 0 && (
              <div>
                <label className={labelCls}>État / Région</label>
                <select value={form.etat} onChange={e => { set('etat', e.target.value); set('province',''); set('commune',''); set('quartier',''); }} className={selectCls}>
                  <option value="">-- Choisir --</option>
                  {states.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                </select>
              </div>
            )}

            {provinces.length > 0 && (
              <div>
                <label className={labelCls}>Province</label>
                <select value={form.province} onChange={e => { set('province', e.target.value); set('commune',''); set('quartier',''); }} className={selectCls}>
                  <option value="">-- Choisir --</option>
                  {provinces.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                </select>
              </div>
            )}

            {communes.length > 0 && (
              <div>
                <label className={labelCls}>Commune / Ville</label>
                <select value={form.commune} onChange={e => { set('commune', e.target.value); set('quartier',''); }} className={selectCls}>
                  <option value="">-- Choisir --</option>
                  {communes.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            )}

            {quartiers.length > 0 && (
              <div>
                <label className={labelCls}>Quartier / Colline</label>
                <select value={form.quartier} onChange={e => set('quartier', e.target.value)} className={selectCls}>
                  <option value="">-- Choisir --</option>
                  {quartiers.map(q => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
            )}

            {form.pays && (
              <div className="rounded-xl border border-border bg-muted/40 p-3">
                <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Zone de diffusion</div>
                <div className="text-sm font-medium">
                  {[countryObj?.name, form.etat, form.province, form.commune, form.quartier].filter(Boolean).join(' › ')}
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <button onClick={() => setStep(3)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-secondary">← Retour</button>
              <button onClick={handleSubmit} disabled={saving || !form.pays}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-40 flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {saving ? 'Publication...' : "Publier l'annonce"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}