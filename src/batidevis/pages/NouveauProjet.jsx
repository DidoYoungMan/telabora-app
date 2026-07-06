import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useSubAppOptional, useRegisterSave } from "@/components/layout/SubAppContext";
import { toast } from "sonner";

const CATEGORIES = ["Résidentiel", "Commercial", "Industriel", "Infrastructure", "Autre"];

export default function NouveauProjet() {
  const navigate = useNavigate();
  const ctx = useSubAppOptional();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nom_projet: "",
    client_nom: "",
    adresse: "",
    categorie: CATEGORIES[0],
    description: "",
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const doSave = useCallback(async () => {
    if (!form.nom_projet) {
      throw new Error("Le nom du projet est requis");
    }
    const projet = await base44.entities.Projet.create({ ...form, app: "batidevis", statut: "en_cours" });
    return projet;
  }, [form]);

  useRegisterSave(doSave, [doSave]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const projet = await doSave();
      ctx?.setCurrentProjectId(projet.id || projet._id);
      toast.success("Projet créé");
      navigate("/apps/batidevis/Dashboard");
    } catch (e) {
      toast.error(e?.message || "Erreur lors de la création");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Retour
      </button>
      <h1 className="text-2xl font-bold mb-6">Nouveau projet BâtiDevis</h1>

      <div className="space-y-4 bg-card border rounded-xl p-6">
        <Field label="Nom du projet *" value={form.nom_projet} onChange={(v) => set("nom_projet", v)} placeholder="Ex: Villa R+1 — Bujumbura" />
        <Field label="Nom du client" value={form.client_nom} onChange={(v) => set("client_nom", v)} placeholder="Ex: SARL BTP" />
        <Field label="Adresse du chantier" value={form.adresse} onChange={(v) => set("adresse", v)} placeholder="Ex: Avenue de l'Indépendance" />
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Catégorie</label>
          <select
            value={form.categorie}
            onChange={(e) => set("categorie", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-sm"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          {/* <button
            onClick={async () => { setSaving(true); try { const p = await doSave(); ctx?.setCurrentProjectId(p.id || p._id); toast.success("Projet sauvegardé"); } catch (e) { toast.error(e?.message || "Erreur"); } finally { setSaving(false); } }}
            disabled={saving || !form.nom_projet}
            className="flex items-center gap-2 border border-border bg-card text-foreground px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-secondary disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement…" : "Sauvegarder"}
          </button> */}
          <button
            onClick={handleSave}
            disabled={saving || !form.nom_projet}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement…" : "Créer le projet"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
      />
    </div>
  );
}