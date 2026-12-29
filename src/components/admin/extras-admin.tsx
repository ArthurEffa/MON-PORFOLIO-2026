import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, AdminList, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { deleteCollectionItem, reorderCollection, saveCollectionItem } from "@/lib/admin.functions";
import { c } from "@/lib/copy";
import type { ComplementaryItem, PortfolioContent } from "@/lib/portfolio-content";

const blank = (): ComplementaryItem => ({ id: "nouveau-contenu", kind: "publication", title: c("", ""), text: c("", ""), source: "", url: "" });

export function ExtrasAdmin({ content }: { content: PortfolioContent }) {
  const [selected, setSelected] = useState<string | null>(content.complementary[0]?.id ?? null);
  const [draft, setDraft] = useState<ComplementaryItem>(content.complementary[0] ?? blank());
  const save = useServerFn(saveCollectionItem);
  const remove = useServerFn(deleteCollectionItem);
  const reorder = useServerFn(reorderCollection);
  const refresh = useAdminRefresh();
  const saveMutation = useMutation({ mutationFn: (item: ComplementaryItem) => { const { id, position, published, ...data } = item; return save({ data: { module: "complementary_content", id, data, position: position ?? 0, published: published ?? true } }); }, onSuccess: () => refresh() });
  const deleteMutation = useMutation({ mutationFn: (id: string) => remove({ data: { module: "complementary_content", id } }), onSuccess: () => { setSelected(null); setDraft(blank()); refresh(); } });
  const reorderMutation = useMutation({ mutationFn: (rows: { id: string; position: number }[]) => reorder({ data: { module: "complementary_content", ids: rows.map((row) => row.id) } }), onSuccess: () => refresh() });
  const move = (id: string, direction: "up" | "down") => {
    const index = content.complementary.findIndex((item) => item.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= content.complementary.length) return;
    const rows = content.complementary.map((item, i) => ({ id: item.id, position: i }));
    [rows[index], rows[target]] = [rows[target]!, rows[index]!];
    reorderMutation.mutate(rows.map((row, i) => ({ ...row, position: i })));
  };
  const busy = saveMutation.isPending || deleteMutation.isPending || reorderMutation.isPending;
  return (
    <>
      <AdminPageHeader title="Contenus complémentaires" description="Témoignages, références ou publications. Une catégorie vide n’apparaît pas sur le site." action={<Button variant="outline" onClick={() => { setSelected(null); setDraft(blank()); }}><Plus size={15} /> Nouveau contenu</Button>} />
      <div className="admin-editor-layout">
        <AdminList items={content.complementary} selectedId={selected} onSelect={(id) => { const item = content.complementary.find((entry) => entry.id === id); if (item) { setSelected(id); setDraft(item); } }} onMove={move} onDelete={(id) => deleteMutation.mutate(id)} getTitle={(item) => item.title.fr} getSubtitle={(item) => `${item.kind} · ${item.source}`} busy={busy} />
        <form className="admin-form" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(draft); }}>
          <section className="admin-panel">
            <h2>{selected ? "Modifier le contenu" : "Nouveau contenu"}</h2>
            {!selected && <TextField label="Identifiant" value={draft.id} required onChange={(id) => setDraft((item) => ({ ...item, id }))} />}
            <div className="admin-field"><span>Type de contenu</span><div className="admin-choice-row">{(["publication", "testimonial", "reference"] as const).map((kind) => <Button key={kind} type="button" variant={draft.kind === kind ? "default" : "outline"} size="sm" onClick={() => setDraft((item) => ({ ...item, kind }))}>{kind === "publication" ? "Publication" : kind === "testimonial" ? "Témoignage" : "Référence"}</Button>)}</div></div>
            <BilingualField label="Titre" value={draft.title} required onChange={(title) => setDraft((item) => ({ ...item, title }))} />
            <BilingualField label="Texte" value={draft.text} textarea required onChange={(text) => setDraft((item) => ({ ...item, text }))} />
            <TextField label="Source ou auteur" value={draft.source} required onChange={(source) => setDraft((item) => ({ ...item, source }))} />
            <TextField label="Lien externe (facultatif)" value={draft.url ?? ""} type="url" onChange={(url) => setDraft((item) => ({ ...item, url }))} />
            <label className="admin-checkbox"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft((item) => ({ ...item, published: event.target.checked }))} /> Publier ce contenu</label>
            <div className="admin-form-footer"><Button type="submit" disabled={busy}>{saveMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button>{saveMutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(saveMutation.error)}</p>}{saveMutation.isSuccess && <p className="admin-form-success" role="status">Contenu enregistré.</p>}</div>
          </section>
        </form>
      </div>
    </>
  );
}
