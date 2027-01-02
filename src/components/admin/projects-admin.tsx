import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AdminPageHeader, AdminList, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { deleteCollectionItem, reorderCollection, saveCollectionItem, saveMedia } from "@/lib/admin.functions";
import { c, type Copy } from "@/lib/copy";
import { siteCover } from "@/lib/portfolio";
import type { PortfolioContent, Project } from "@/lib/portfolio-content";

// One function per line, in each language.
const functionLines = (items: Copy[] = []) => c(items.map(({ fr }) => fr).join("\n"), items.map(({ en }) => en).join("\n"));
const functionsOf = (text: Copy): Copy[] => {
  const [fr, en] = [text.fr.split("\n"), text.en.split("\n")];
  return Array.from({ length: Math.max(fr.length, en.length) }, (_, index) => c(fr[index] ?? "", en[index] ?? ""));
};

const blank = (): Project => ({ id: "nouvelle-realisation", name: "", org: "", year: "", subtitle: c("", ""), context: c("", ""), role: c("", ""), actions: [c("", "")], result: c("", ""), metric: c("", ""), tools: [], tags: ["ia"], media: c("", "") });

export function ProjectsAdmin({ content }: { content: PortfolioContent }) {
  const [selected, setSelected] = useState<string | null>(content.projects[0]?.id ?? null);
  const [draft, setDraft] = useState<Project>(content.projects[0] ?? blank());
  const [selectedMedia, setSelectedMedia] = useState<string[]>(content.media.filter((media) => media.projectId === draft.id).map((media) => media.id));
  const save = useServerFn(saveCollectionItem);
  const saveImage = useServerFn(saveMedia);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({
    mutationFn: async (item: Project) => {
      const { id, position, published, photo: _photo, photos: _photos, problem, aiFunctions, ...rest } = item;
      const names = (item.technologies ?? item.tools).map((name) => name.trim()).filter(Boolean);
      const functions = aiFunctions?.filter(({ fr, en }) => fr.trim() || en.trim());
      const cleaned = { ...rest, tools: names, technologies: names, ...(functions && { aiFunctions: functions }) };
      const data = problem && (problem.fr.trim() || problem.en.trim()) ? { ...cleaned, problem } : cleaned;
      await save({ data: { module: "projects", id, data, position: position ?? 0, published: published ?? true } });
      const changed = content.media.filter((media) => {
        const shouldBelong = selectedMedia.includes(media.id);
        return (media.projectId ?? null) !== (shouldBelong ? id : null);
      });
      for (const media of changed) {
        await saveImage({ data: { ...media, projectId: selectedMedia.includes(media.id) ? id : null } });
      }
    },
    onSuccess: () => refresh(),
  });
  const deleteMutation = useMutation({ mutationFn: (id: string) => remove({ data: { module: "projects", id } }), onSuccess: () => { setSelected(null); setDraft(blank()); setSelectedMedia([]); refresh(); } });
  const reorderMutation = useMutation({ mutationFn: (rows: { id: string; position: number }[]) => reorder({ data: { module: "projects", ids: rows.map((row) => row.id) } }), onSuccess: () => refresh() });
  const select = (id: string) => {
    const item = content.projects.find((entry) => entry.id === id);
    if (item) { setSelected(id); setDraft(item); setSelectedMedia(content.media.filter((media) => media.projectId === id).map((media) => media.id)); }
  };
  const move = (id: string, direction: "up" | "down") => {
    const index = content.projects.findIndex((item) => item.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= content.projects.length) return;
    const rows = content.projects.map((item, i) => ({ id: item.id, position: i }));
    [rows[index], rows[target]] = [rows[target]!, rows[index]!];
    reorderMutation.mutate(rows.map((row, i) => ({ ...row, position: i })));
  };
  const cover = siteCover(draft.id);
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  const update = (patch: Partial<Project>) => setDraft((item) => ({ ...item, ...patch }));
  return (
    <>
      <AdminPageHeader title="Projets" description="Les réalisations visibles sur le site, leurs preuves et leurs liens." action={<Button size="lg" onClick={() => { setSelected(null); setDraft(blank()); setSelectedMedia([]); }}><Plus size={15} /> Nouvelle réalisation</Button>} />
      <div className="admin-editor-layout">
        <AdminList items={content.projects} selectedId={selected} onSelect={select} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.name} getSubtitle={(item) => `${item.home ? "Grand projet" : "Autre projet"} · ${item.year}${item.published === false ? " · Brouillon" : ""}`} busy={busy} />
        <form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}>
          <section className="admin-panel">
            <h2>{selected ? "Modifier la réalisation" : "Nouvelle réalisation"}</h2>
            {!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => update({ id })} />}
            <TextField label="Nom" value={draft.name} required onChange={(name) => update({ name })} />
            <div className="admin-field-grid"><TextField label="Entreprise" value={draft.org} required onChange={(org) => update({ org })} /><TextField label="Année" value={draft.year} required onChange={(year) => update({ year })} /></div>
            <BilingualField label="Phrase sous le nom" value={draft.short ?? draft.subtitle} required onChange={(short) => update({ short, subtitle: short })} />
            <BilingualField label="Le contexte (2 phrases maximum)" value={draft.context} textarea required onChange={(context) => update({ context })} />
            <BilingualField label="Le problème" value={draft.problem ?? c("", "")} textarea onChange={(problem) => update({ problem })} />
            <p className="admin-help">Tant que « Le problème » est vide, la page du projet affiche [À COMPLÉTER].</p>
            <BilingualField label="Résultat" value={draft.result} textarea required onChange={(result) => update({ result })} />
            <BilingualField label="Votre rôle" value={draft.shownRole ?? draft.role} required onChange={(role) => update({ role, shownRole: role })} />
            <label className="admin-checkbox"><input type="checkbox" checked={draft.teamWork === true} onChange={(event) => update({ teamWork: event.target.checked })} /> Travail d’équipe : afficher « Contribution » au lieu de « Mon rôle »</label>
            <label className="admin-field"><span>Technologies, une par ligne</span><Textarea value={(draft.technologies ?? draft.tools).join("\n")} onChange={(event) => { const names = event.target.value.split("\n"); update({ tools: names, technologies: names }); }} /></label>
            <div className="admin-field-grid"><TextField label="Site en ligne (facultatif)" value={draft.liveUrl ?? ""} type="url" onChange={(liveUrl) => update({ liveUrl })} /><TextField label="GitHub (facultatif)" value={draft.githubUrl ?? ""} type="url" onChange={(githubUrl) => update({ githubUrl })} /></div>
            <label className="admin-checkbox"><input type="checkbox" checked={draft.home === true} onChange={(event) => update({ home: event.target.checked, featured: event.target.checked })} /> Grand projet (avec son image sur l’accueil)</label>
            <label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => update({ published: event.target.checked })} /> Publier cette réalisation</label>
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><h2>Ce que j’ai fait (5 points maximum affichés)</h2><Button type="button" variant="outline" size="sm" onClick={() => update({ actions: [...draft.actions, c("", "")] })}><Plus size={14} /> Ajouter</Button></div>
            {draft.actions.map((action, index) => <div className="admin-repeatable" key={index}><div className="admin-panel-heading"><span>Action {index + 1}</span>{draft.actions.length > 1 && <Button type="button" variant="ghost" size="icon-sm" aria-label={`Retirer l’action ${index + 1}`} onClick={() => update({ actions: draft.actions.filter((_, i) => i !== index) })}><X size={14} /></Button>}</div><BilingualField label="Texte" value={action} textarea required onChange={(value) => update({ actions: draft.actions.map((item, i) => i === index ? value : item) })} /></div>)}
            <BilingualField label="Fonctions de l’IA du produit, une par ligne (facultatif)" value={functionLines(draft.aiFunctions)} textarea onChange={(text) => update({ aiFunctions: functionsOf(text) })} />
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><h2>Images associées</h2><Link to="/admin/$module" params={{ module: "medias" }} activeOptions={{ exact: true, includeHash: true }} className="text-link">Gérer les médias</Link></div>
            <p className="admin-help">Cochez les images à faire apparaître sur cette réalisation. La première image sert de capture principale.</p>
            {selectedMedia.length === 0 && cover && <div className="admin-media-preview"><p className="admin-help">Image affichée tant que rien n’est coché :</p><img src={cover.url} alt={cover.alt.fr} /></div>}
            <label className="admin-checkbox"><input type="checkbox" checked={draft.noImage === true} onChange={(event) => update({ noImage: event.target.checked })} /> Projet sans image : ne pas afficher « À compléter »</label>
            <div className="admin-media-picker">{content.media.filter((media) => media.kind !== "document").map((media) => <label className={selectedMedia.includes(media.id) ? "admin-media-choice is-selected" : "admin-media-choice"} key={media.id}><input type="checkbox" checked={selectedMedia.includes(media.id)} onChange={() => setSelectedMedia((current) => current.includes(media.id) ? current.filter((id) => id !== media.id) : [...current, media.id])} /><img src={media.url} alt={media.alt?.fr ?? media.galleryLabel?.fr ?? "Média du portfolio"} /><span>{media.caption?.fr ?? media.galleryLabel?.fr ?? media.id}</span></label>)}</div>
          </section>
          <div className="admin-form-footer"><Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer la réalisation"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Réalisation et images enregistrées.</p>}</div>
        </form>
      </div>
    </>
  );
}
