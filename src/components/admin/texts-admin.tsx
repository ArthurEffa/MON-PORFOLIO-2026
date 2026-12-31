import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, BilingualField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { saveSettings } from "@/lib/admin.functions";
import { defaultTexts, textGroups } from "@/lib/site-texts";
import type { Copy } from "@/lib/copy";
import type { PortfolioContent } from "@/lib/portfolio-content";

export function TextsAdmin({ content }: { content: PortfolioContent }) {
  const [draft, setDraft] = useState<Record<string, Copy>>({ ...defaultTexts, ...content.settings.texts });
  const [open, setOpen] = useState(0);
  const save = useServerFn(saveSettings);
  const refresh = useAdminRefresh();
  const mutation = useMutation({ mutationFn: (texts: Record<string, Copy>) => save({ data: { ...content.settings, texts } }), onSuccess: () => refresh() });
  const group = textGroups[open];
  return (
    <>
      <AdminPageHeader title="Textes du site" description="Les titres, les boutons, les chiffres et les petites phrases qui ne dépendent pas d’un projet." />
      <div className="admin-tabs">
        {textGroups.map(({ title }, index) => <Button key={title} type="button" variant={index === open ? "default" : "outline"} aria-pressed={index === open} onClick={() => setOpen(index)}>{title}</Button>)}
      </div>
      <form className="admin-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(draft); }}>
        {group && <section className="admin-panel">
          <h2>{group.title}</h2>
          {group.help && <p className="admin-help">{group.help}</p>}
          {group.fields.map(({ key, label, optional = false }) => <BilingualField key={key} label={label} value={draft[key] ?? defaultTexts[key]} required={!optional} onChange={(value) => setDraft((current) => ({ ...current, [key]: value }))} />)}
        </section>}
        <div className="admin-form-footer"><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Enregistrement…" : "Enregistrer les textes"}</Button>{mutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(mutation.error)}</p>}{mutation.isSuccess && <p className="admin-form-success" role="status">Textes enregistrés.</p>}</div>
      </form>
    </>
  );
}
