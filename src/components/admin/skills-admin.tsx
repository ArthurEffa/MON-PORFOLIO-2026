import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AdminPageHeader, AdminList, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { deleteCollectionItem, reorderCollection, saveCollectionItem } from "@/lib/admin.functions";
import { c } from "@/lib/copy";
import type { Expertise, PortfolioContent } from "@/lib/portfolio-content";

const blank = (): Expertise => ({ id: "nouvelle-competence", title: c("", ""), desc: c("", ""), tools: [] });

export function SkillsAdmin({ content }: { content: PortfolioContent }) {
  const [selected, setSelected] = useState<string | null>(content.expertise[0]?.id ?? null);
  const [draft, setDraft] = useState<Expertise>(content.expertise[0] ?? blank());
  const save = useServerFn(saveCollectionItem);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({
    mutationFn: (item: Expertise) => {
      const { id, position, published, ...data } = item;
      return save({ data: { module: "skills", id, data, position: position ?? 0, published: published ?? true } });
    },
    onSuccess: () => refresh(),
  });
  const deleteMutation = useMutation({ mutationFn: (id: string) => remove({ data: { module: "skills", id } }), onSuccess: () => { setSelected(null); setDraft(blank()); refresh(); } });
  const reorderMutation = useMutation({ mutationFn: (items: { id: string; position: number }[]) => reorder({ data: { module: "skills", ids: items.map((item) => item.id) } }), onSuccess: () => refresh() });
  const move = (id: string, direction: "up" | "down") => {
    const index = content.expertise.findIndex((item) => item.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= content.expertise.length) return;
    const items = content.expertise.map((item, i) => ({ id: item.id, position: i }));
    [items[index], items[target]] = [items[target]!, items[index]!];
    reorderMutation.mutate(items.map((item, i) => ({ ...item, position: i })));
  };
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  return (
    <>
      <AdminPageHeader title="Compétences" description="Vos domaines d’expertise, dans l’ordre où ils doivent apparaître." action={<Button variant="outline" onClick={() => { setSelected(null); setDraft(blank()); }}><Plus size={15} /> Nouveau domaine</Button>} />
      <div className="admin-editor-layout">
        <AdminList items={content.expertise} selectedId={selected} onSelect={(id) => { const item = content.expertise.find((entry) => entry.id === id); if (item) { setSelected(id); setDraft(item); } }} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.title.fr} getSubtitle={(item) => `${item.tools.length} compétences`} busy={busy} />
        <form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}>
          <section className="admin-panel">
            <h2>{selected ? "Modifier le domaine" : "Nouveau domaine"}</h2>
            {!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => setDraft((item) => ({ ...item, id }))} />}
            <BilingualField label="Titre" value={draft.title} required onChange={(title) => setDraft((item) => ({ ...item, title }))} />
            <BilingualField label="Description" value={draft.desc} textarea required onChange={(desc) => setDraft((item) => ({ ...item, desc }))} />
            <label className="admin-field"><span>Compétences, une par ligne</span><Textarea value={draft.tools.join("\n")} onChange={(event) => setDraft((item) => ({ ...item, tools: event.target.value.split("\n").map((value) => value.trim()).filter(Boolean) }))} /></label>
            <label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft((item) => ({ ...item, published: event.target.checked }))} /> Publier ce domaine</label>
            <div className="admin-form-footer"><Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Compétences enregistrées.</p>}</div>
          </section>
        </form>
      </div>
    </>
  );
}
