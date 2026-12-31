import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, AdminList, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { LogoField } from "./logo-field";
import { deleteCollectionItem, reorderCollection, saveCollectionItem } from "@/lib/admin.functions";
import { c } from "@/lib/copy";
import type { EducationItem, MediaItem, PortfolioContent, TrainingItem } from "@/lib/portfolio-content";

export function EducationAdmin({ content }: { content: PortfolioContent }) {
  const [tab, setTab] = useState<"academic" | "training">("academic");
  return <><AdminPageHeader title="Formations" description="Vos diplômes, puis les formations que vous donnez." /><div className="admin-tabs" role="tablist" aria-label="Type de formation"><Button type="button" variant={tab === "academic" ? "default" : "outline"} onClick={() => setTab("academic")}>Diplômes</Button><Button type="button" variant={tab === "training" ? "default" : "outline"} onClick={() => setTab("training")}>Formations données</Button></div>{tab === "academic" ? <AcademicAdmin items={content.education} media={content.media} /> : <TrainingAdmin items={content.training} />}</>;
}

const blankAcademic = (): EducationItem => ({ id: "nouvelle-formation", year: "", title: c("", ""), school: "" });
function AcademicAdmin({ items, media }: { items: EducationItem[]; media: MediaItem[] }) {
  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const [draft, setDraft] = useState<EducationItem>(items[0] ?? blankAcademic());
  const save = useServerFn(saveCollectionItem);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({ mutationFn: (item: EducationItem) => { const { id, position, published, ...data } = item; return save({ data: { module: "education_items", id, data, position: position ?? 0, published: published ?? true } }); }, onSuccess: () => refresh() });
  const deleteMutation = useMutation({ mutationFn: (id: string) => remove({ data: { module: "education_items", id } }), onSuccess: () => { setSelected(null); setDraft(blankAcademic()); refresh(); } });
  const reorderMutation = useMutation({ mutationFn: (ids: string[]) => reorder({ data: { module: "education_items", ids } }), onSuccess: () => refresh() });
  const move = (id: string, direction: "up" | "down") => { const index = items.findIndex((item) => item.id === id); const target = direction === "up" ? index - 1 : index + 1; if (index < 0 || target < 0 || target >= items.length) return; const ids = items.map((item) => item.id); [ids[index], ids[target]] = [ids[target]!, ids[index]!]; reorderMutation.mutate(ids); };
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  return <div className="admin-editor-layout"><AdminList items={items} selectedId={selected} onSelect={(id) => { const item = items.find((entry) => entry.id === id); if (item) { setSelected(id); setDraft(item); } }} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.title.fr} getSubtitle={(item) => `${item.year} · ${item.school}`} busy={busy} /><form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}><section className="admin-panel"><div className="admin-panel-heading"><h2>{selected ? "Modifier le diplôme" : "Nouveau diplôme"}</h2><Button type="button" variant="ghost" size="sm" onClick={() => { setSelected(null); setDraft(blankAcademic()); }}><Plus size={14} /> Nouveau</Button></div>{!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => setDraft((item) => ({ ...item, id }))} />}<div className="admin-field-grid"><TextField label="Période" value={draft.year} required onChange={(year) => setDraft((item) => ({ ...item, year }))} /><TextField label="Établissement" value={draft.school} required onChange={(school) => setDraft((item) => ({ ...item, school }))} /></div><BilingualField label="Diplôme" value={draft.title} required onChange={(title) => setDraft((item) => ({ ...item, title }))} /><LogoField value={draft.logo} media={media} onChange={(logo) => setDraft(({ logo: _old, ...item }) => (logo ? { ...item, logo } : item))} /><label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft((item) => ({ ...item, published: event.target.checked }))} /> Publier</label><div className="admin-form-footer"><Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Formation enregistrée.</p>}</div></section></form></div>;
}

const blankTraining = (): TrainingItem => ({ id: "nouvelle-formation-continue", title: "", kind: c("", ""), text: c("", "") });
function TrainingAdmin({ items }: { items: TrainingItem[] }) {
  const [selected, setSelected] = useState<string | null>(items[0]?.id ?? null);
  const [draft, setDraft] = useState<TrainingItem>(items[0] ?? blankTraining());
  const save = useServerFn(saveCollectionItem);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({ mutationFn: (item: TrainingItem) => { const { id, position, published, photos: _photos, ...data } = item; return save({ data: { module: "training_items", id, data, position: position ?? 0, published: published ?? true } }); }, onSuccess: () => refresh() });
  const deleteMutation = useMutation({ mutationFn: (id: string) => remove({ data: { module: "training_items", id } }), onSuccess: () => { setSelected(null); setDraft(blankTraining()); refresh(); } });
  const reorderMutation = useMutation({ mutationFn: (ids: string[]) => reorder({ data: { module: "training_items", ids } }), onSuccess: () => refresh() });
  const move = (id: string, direction: "up" | "down") => { const index = items.findIndex((item) => item.id === id); const target = direction === "up" ? index - 1 : index + 1; if (index < 0 || target < 0 || target >= items.length) return; const ids = items.map((item) => item.id); [ids[index], ids[target]] = [ids[target]!, ids[index]!]; reorderMutation.mutate(ids); };
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  return <div className="admin-editor-layout"><AdminList items={items} selectedId={selected} onSelect={(id) => { const item = items.find((entry) => entry.id === id); if (item) { setSelected(id); setDraft(item); } }} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.title} getSubtitle={(item) => (item.short ?? item.text).fr} busy={busy} /><form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}><section className="admin-panel"><div className="admin-panel-heading"><h2>{selected ? "Modifier la formation" : "Nouvelle formation"}</h2><Button type="button" variant="ghost" size="sm" onClick={() => { setSelected(null); setDraft(blankTraining()); }}><Plus size={14} /> Nouveau</Button></div>{!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => setDraft((item) => ({ ...item, id }))} />}<TextField label="Titre" value={draft.title} required onChange={(title) => setDraft((item) => ({ ...item, title }))} /><BilingualField label="Phrase sous le titre" value={draft.short ?? draft.text} required onChange={(text) => setDraft((item) => ({ ...item, text, short: text }))} /><p className="admin-help">Les photos se choisissent dans Médias, avec « Formation associée ».</p><label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft((item) => ({ ...item, published: event.target.checked }))} /> Publier</label><div className="admin-form-footer"><Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Formation enregistrée.</p>}</div></section></form></div>;
}
