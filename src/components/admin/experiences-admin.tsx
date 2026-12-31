import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminPageHeader, AdminList, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { LogoField } from "./logo-field";
import { deleteCollectionItem, reorderCollection, saveCollectionItem } from "@/lib/admin.functions";
import { c } from "@/lib/copy";
import type { PortfolioContent, TimelineItem } from "@/lib/portfolio-content";

const blank = (): TimelineItem => ({ id: "nouvelle-experience", date: "", company: "", role: c("", ""), desc: c("", "") });

export function ExperiencesAdmin({ content }: { content: PortfolioContent }) {
  const [selected, setSelected] = useState<string | null>(content.timeline[0]?.id ?? null);
  const [draft, setDraft] = useState<TimelineItem>(content.timeline[0] ?? blank());
  const save = useServerFn(saveCollectionItem);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({
    mutationFn: (item: TimelineItem) => {
      const { id, position, published, ...data } = item;
      return save({ data: { module: "experiences", id, data, position: position ?? 0, published: published ?? true } });
    },
    onSuccess: () => refresh(),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { module: "experiences", id } }),
    onSuccess: () => { setSelected(null); setDraft(blank()); refresh(); },
  });
  const reorderMutation = useMutation({
    mutationFn: (items: { id: string; position: number }[]) => reorder({ data: { module: "experiences", ids: items.map((item) => item.id) } }),
    onSuccess: () => refresh(),
  });
  const select = (id: string) => {
    const item = content.timeline.find((entry) => entry.id === id);
    if (item) { setSelected(id); setDraft(item); }
  };
  const move = (id: string, direction: "up" | "down") => {
    const index = content.timeline.findIndex((item) => item.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= content.timeline.length) return;
    const items = content.timeline.map((item, i) => ({ id: item.id, position: i }));
    [items[index], items[target]] = [items[target]!, items[index]!];
    reorderMutation.mutate(items.map((item, i) => ({ ...item, position: i })));
  };
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  return (
    <>
      <AdminPageHeader title="Expériences" description="Vos postes, dans l’ordre où ils apparaissent. Le premier est affiché en grand." action={<Button size="lg" onClick={() => { setSelected(null); setDraft(blank()); }}><Plus size={15} /> Nouvelle expérience</Button>} />
      <div className="admin-editor-layout">
        <AdminList items={content.timeline} selectedId={selected} onSelect={select} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.company} getSubtitle={(item) => `${item.date} · ${(item.shownRole ?? item.role).fr}`} busy={busy} />
        <form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}>
          <section className="admin-panel">
            <h2>{selected ? "Modifier l’expérience" : "Nouvelle expérience"}</h2>
            {!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => setDraft((item) => ({ ...item, id }))} />}
            <div className="admin-field-grid">
              <TextField label="Période (français)" value={draft.date} required onChange={(date) => setDraft((item) => ({ ...item, date }))} />
              <TextField label="Période (anglais)" value={draft.dateEn ?? ""} onChange={(dateEn) => setDraft((item) => ({ ...item, dateEn }))} />
              <TextField label="Organisation" value={draft.company} required onChange={(company) => setDraft((item) => ({ ...item, company }))} />
            </div>
            <BilingualField label="Fonction" value={draft.shownRole ?? draft.role} required onChange={(role) => setDraft((item) => ({ ...item, role, shownRole: role }))} />
            <LogoField value={draft.logo} media={content.media} onChange={(logo) => setDraft(({ logo: _old, ...item }) => (logo ? { ...item, logo } : item))} />
            <label className="admin-field"><span>Projet lié</span><Select value={draft.projectId ?? "none"} onValueChange={(value) => setDraft(({ projectId: _old, ...item }) => (value === "none" ? item : { ...item, projectId: value }))}><SelectTrigger><SelectValue placeholder="Aucun" /></SelectTrigger><SelectContent><SelectItem value="none">Aucun</SelectItem>{content.projects.map((project) => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent></Select></label>
            <label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft((item) => ({ ...item, published: event.target.checked }))} /> Publier cette expérience</label>
            <div className="admin-form-footer">
              <Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button>
              {saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}
              {saveMutation.isSuccess && <p className="admin-form-success" role="status">Expérience enregistrée.</p>}
            </div>
          </section>
        </form>
      </div>
    </>
  );
}
