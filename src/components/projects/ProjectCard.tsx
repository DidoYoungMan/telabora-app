import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Pencil, Trash2, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useSubAppOptional } from "@/components/layout/SubAppContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export interface ProjectLike {
  id?: string;
  _id?: string;
  app?: string;
  nom_projet?: string;
  client_nom?: string;
  categorie?: string;
  statut?: string;
  norme?: string;
}

/** Returns the route to open a project depending on which sub-app it belongs to. */
function openPathFor(p: ProjectLike): string {
  const id = p.id || p._id;
  if (p.app === "ubuhinga") return `/apps/ubuhinga/ProjetDetail?id=${id}`;
  // default: batidevis dashboard, project becomes the active one
  return `/apps/batidevis/Dashboard`;
}

export function ProjectCard({
  project,
  onChanged,
  accent = "primary",
}: {
  project: ProjectLike;
  onChanged?: () => void;
  accent?: "primary" | "accent";
}) {
  const navigate = useNavigate();
  const ctx = useSubAppOptional();
  const id = (project.id || project._id) as string;
  const active = ctx?.currentProjectId === id;

  const [editOpen, setEditOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    nom_projet: project.nom_projet || "",
    client_nom: project.client_nom || "",
    categorie: project.categorie || "",
    statut: project.statut || "en_cours",
  });

  const handleOpen = () => {
    ctx?.setCurrentProjectId(id);
    navigate(openPathFor(project));
  };

  const handleSaveEdit = async () => {
    if (!form.nom_projet) {
      toast.error("Le nom du projet est requis");
      return;
    }
    setBusy(true);
    try {
      await base44.entities.Projet.update(id, form);
      toast.success("Projet mis à jour");
      setEditOpen(false);
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message || "Échec de la mise à jour");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await base44.entities.Projet.delete(id);
      if (active) ctx?.setCurrentProjectId(null);
      toast.success("Projet supprimé");
      setDelOpen(false);
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message || "Échec de la suppression");
    } finally {
      setBusy(false);
    }
  };

  const ring = accent === "accent" ? "border-accent bg-accent/5" : "border-primary bg-primary/5";
  const text = accent === "accent" ? "text-accent" : "text-primary";

  return (
    <>
      <div
        className={`group relative rounded-xl border p-4 transition-all hover:border-primary/40 ${
          active ? ring : "bg-card"
        }`}
      >
        <button onClick={handleOpen} className="text-left w-full pr-16">
          <div className="font-semibold truncate">{project.nom_projet || "Sans titre"}</div>
          {project.client_nom && (
            <div className="text-xs text-muted-foreground mt-0.5 truncate">
              Client : {project.client_nom}
            </div>
          )}
          {project.categorie && <div className={`text-xs mt-1 ${text}`}>{project.categorie}</div>}
          {project.app && (
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mt-1">
              {project.app}
            </div>
          )}
          {active && (
            <div className={`text-[10px] uppercase font-bold mt-2 ${text}`}>● Projet actif</div>
          )}
        </button>

        <div className="absolute top-3 right-3 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleOpen}
            title="Ouvrir le projet"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setEditOpen(true)}
            title="Modifier"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDelOpen(true)}
            title="Supprimer"
            className="h-7 w-7 inline-flex items-center justify-center rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le projet</DialogTitle>
            <DialogDescription>Mettez à jour les informations principales.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Field
              label="Nom du projet *"
              value={form.nom_projet}
              onChange={(v) => setForm((p) => ({ ...p, nom_projet: v }))}
            />
            <Field
              label="Client"
              value={form.client_nom}
              onChange={(v) => setForm((p) => ({ ...p, client_nom: v }))}
            />
            <Field
              label="Catégorie"
              value={form.categorie}
              onChange={(v) => setForm((p) => ({ ...p, categorie: v }))}
            />
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Statut
              </label>
              <select
                value={form.statut}
                onChange={(e) => setForm((p) => ({ ...p, statut: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm"
              >
                <option value="en_cours">En cours</option>
                <option value="termine">Terminé</option>
                <option value="archive">Archivé</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-secondary"
            >
              Annuler
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Enregistrer
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={delOpen} onOpenChange={setDelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce projet ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est définitive. Toutes les données associées au projet «{" "}
              {project.nom_projet || "Sans titre"} » seront supprimées du backend.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={busy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
      />
    </div>
  );
}