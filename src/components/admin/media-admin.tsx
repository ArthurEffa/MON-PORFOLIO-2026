import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminPageHeader, BilingualField, TextField, ConfirmDelete, useAdminRefresh, mutationMessage } from "./admin-ui";
import { deleteMedia, saveMedia, uploadMedia } from "@/lib/admin.functions";
import { c } from "@/lib/copy";
import type { MediaItem, PortfolioContent } from "@/lib/portfolio-content";

function imageDimensions(file: File) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.addEventListener("load", () => { const dimensions = { width: image.naturalWidth, height: image.naturalHeight }; URL.revokeObjectURL(url); resolve(dimensions); }, { once: true });
    image.addEventListener("error", () => { URL.revokeObjectURL(url); reject(new Error("Cette image ne peut pas être lue.")); }, { once: true });
    image.src = url;
  });
}

export function MediaAdmin({ content }: { content: PortfolioContent }) {
  const [selectedId, setSelectedId] = useState<string | null>(content.media[0]?.id ?? null);
  const selected = content.media.find((media) => media.id === selectedId) ?? null;
  const refresh = useAdminRefresh();
  return (
    <>
      <AdminPageHeader title="Médias" description="Importez vos photos et contrôlez leur publication, leurs légendes et leurs liens." />
      <div className="admin-media-layout">
        <MediaUpload onUploaded={(id) => { setSelectedId(id); refresh(); }} />
        <section className="admin-panel admin-media-library">
          <div className="admin-panel-heading"><h2>Bibliothèque</h2><span className="admin-count">{content.media.length} média(s)</span></div>
          <div className="admin-media-grid">
            {content.media.map((media) => <button type="button" className={selectedId === media.id ? "admin-media-tile is-selected" : "admin-media-tile"} key={media.id} onClick={() => setSelectedId(media.id)}><img src={media.url} alt={media.alt?.fr ?? "Média du portfolio"} /><span>{media.caption?.fr ?? media.galleryLabel?.fr ?? media.id}</span><small>{media.published ? "Publié" : "Brouillon"}</small></button>)}
          </div>
        </section>
      </div>
      {selected && <MediaEditor key={selected.id} media={selected} content={content} onDeleted={() => { setSelectedId(null); refresh(); }} />}
    </>
  );
}

function MediaUpload({ onUploaded }: { onUploaded: (id: string) => void }) {
  const upload = useServerFn(uploadMedia);
  const [altFr, setAltFr] = useState("Photo du portfolio");
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async (form: FormData) => {
      const file = form.get("file");
      if (!(file instanceof File)) throw new Error("Choisissez une image.");
      const dimensions = await imageDimensions(file);
      form.set("width", String(dimensions.width));
      form.set("height", String(dimensions.height));
      return upload({ data: form });
    },
    onSuccess: (media) => { setError(null); onUploaded(media.id); },
    onError: (cause) => setError(mutationMessage(cause)),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate(new FormData(event.currentTarget));
  };
  return (
    <section className="admin-panel">
      <h2>Importer une image</h2>
      <p className="admin-help">PNG, JPEG, WebP ou GIF · 10 Mo maximum. Le fichier est stocké dans un espace privé.</p>
      <form className="admin-form" onSubmit={submit}>
        <label className="admin-field"><span>Fichier *</span><Input name="file" type="file" accept="image/*" required /></label>
        <TextField label="Texte alternatif (français)" value={altFr} onChange={setAltFr} />
        <input type="hidden" name="altFr" value={altFr} />
        <Button type="submit" disabled={mutation.isPending}><Upload size={15} /> {mutation.isPending ? "Import…" : "Importer"}</Button>
        {error && <p className="admin-form-error" role="alert">{error}</p>}
      </form>
    </section>
  );
}

function MediaEditor({ media, content, onDeleted }: { media: MediaItem; content: PortfolioContent; onDeleted: () => void }) {
  const [draft, setDraft] = useState<MediaItem>(media);
  const save = useServerFn(saveMedia);
  const remove = useServerFn(deleteMedia);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({ mutationFn: (item: MediaItem) => save({ data: item }), onSuccess: () => refresh() });
  const deleteMutation = useMutation({ mutationFn: () => remove({ data: { id: media.id } }), onSuccess: onDeleted });
  const update = (patch: Partial<MediaItem>) => setDraft((item) => ({ ...item, ...patch }));
  return (
    <section className="admin-panel admin-media-editor">
      <div className="admin-panel-heading"><h2>Détails du média</h2><ConfirmDelete label="Supprimer ce média" onConfirm={() => deleteMutation.mutate()} pending={deleteMutation.isPending} /></div>
      <div className="admin-media-preview"><img src={draft.url} alt={draft.alt?.fr ?? "Média du portfolio"} /></div>
      <form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}>
        <div className="admin-field-grid">
          <label className="admin-field"><span>Type</span><Select value={draft.kind} onValueChange={(kind) => { if (kind === "photo" || kind === "screenshot" || kind === "document") update({ kind }); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="photo">Photo</SelectItem><SelectItem value="screenshot">Capture d’écran</SelectItem><SelectItem value="document">Document</SelectItem></SelectContent></Select></label>
        </div>
        <BilingualField label="Texte alternatif" value={draft.alt ?? c("", "")} onChange={(alt) => update({ alt })} />
        <BilingualField label="Légende" value={draft.caption ?? c("", "")} onChange={(caption) => update({ caption })} />
        <div className="admin-field-grid">
          <label className="admin-field"><span>Réalisation associée</span><Select value={draft.projectId ?? "none"} onValueChange={(value) => update({ projectId: value === "none" ? null : value })}><SelectTrigger><SelectValue placeholder="Aucune" /></SelectTrigger><SelectContent><SelectItem value="none">Aucune</SelectItem>{content.projects.map((project) => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent></Select></label>
          <label className="admin-field"><span>Formation associée</span><Select value={draft.trainingId ?? "none"} onValueChange={(value) => update({ trainingId: value === "none" ? null : value })}><SelectTrigger><SelectValue placeholder="Aucune" /></SelectTrigger><SelectContent><SelectItem value="none">Aucune</SelectItem>{content.training.map((training) => <SelectItem key={training.id} value={training.id}>{training.title}</SelectItem>)}</SelectContent></Select></label>
          <label className="admin-field"><span>Repère de profil</span><Select value={draft.profileKey ?? "none"} onValueChange={(value) => update({ profileKey: value === "none" ? null : value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Aucun</SelectItem><SelectItem value="portrait">Portrait</SelectItem></SelectContent></Select></label>
          <label className="admin-field"><span>Repère de formation</span><Select value={draft.educationKey ?? "none"} onValueChange={(value) => update({ educationKey: value === "none" ? null : value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Aucun</SelectItem><SelectItem value="soutenance">Photo de la formation académique</SelectItem></SelectContent></Select></label>
        </div>
        <div className="admin-choice-row"><label className="admin-checkbox"><input type="checkbox" checked={draft.published} onChange={(event) => update({ published: event.target.checked })} /> Publier</label></div>
        <div className="admin-form-footer"><Button type="submit" disabled={saveMutation.isPending}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer le média"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Média enregistré.</p>}{deleteMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(deleteMutation.error)}</p>}</div>
      </form>
    </section>
  );
}
