import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { saveSettings } from "@/lib/admin.functions";
import type { PortfolioContent, SiteSettings } from "@/lib/portfolio-content";

const sectionLabels: { key: keyof SiteSettings["sections"]; label: string }[] = [
  { key: "projects", label: "Réalisations" },
  { key: "skills", label: "Compétences" },
  { key: "experiences", label: "Expériences" },
  { key: "training", label: "Formations" },
  { key: "complementary", label: "Compléments" },
];

export function SettingsAdmin({ content }: { content: PortfolioContent }) {
  const [draft, setDraft] = useState<SiteSettings>(content.settings);
  const save = useServerFn(saveSettings);
  const refresh = useAdminRefresh();
  const mutation = useMutation({ mutationFn: (settings: SiteSettings) => save({ data: { ...settings, texts: content.settings.texts } }), onSuccess: () => refresh() });
  const update = (patch: Partial<SiteSettings>) => setDraft((current) => ({ ...current, ...patch }));
  return (
    <>
      <AdminPageHeader title="Paramètres" description="L’adresse du site, son titre dans Google et les sections visibles." />
      <form className="admin-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(draft); }}>
        <section className="admin-panel">
          <h2>Google et partage</h2>
          <TextField label="Adresse publique du site" value={draft.siteUrl} type="url" required onChange={(siteUrl) => update({ siteUrl })} />
          <TextField label="Image de partage (URL absolue)" value={draft.ogImageUrl} type="url" required onChange={(ogImageUrl) => update({ ogImageUrl })} />
          <BilingualField label="Titre dans Google" value={draft.seoTitle} required onChange={(seoTitle) => update({ seoTitle })} />
          <BilingualField label="Description dans Google" value={draft.seoDescription} textarea required onChange={(seoDescription) => update({ seoDescription })} />
        </section>
        <section className="admin-panel">
          <h2>Sections publiques</h2>
          <p className="admin-help">Masquez une section sans supprimer son contenu. Les changements s’appliquent à la page d’accueil et aux pages concernées.</p>
          <div className="admin-settings-list">{sectionLabels.map(({ key, label }) => <label className="admin-checkbox" key={key}><input type="checkbox" checked={draft.sections[key]} onChange={(event) => update({ sections: { ...draft.sections, [key]: event.target.checked } })} /> {label}</label>)}</div>
        </section>
        <div className="admin-form-footer"><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Enregistrement…" : "Enregistrer les paramètres"}</Button>{mutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(mutation.error)}</p>}{mutation.isSuccess && <p className="admin-form-success" role="status">Paramètres enregistrés.</p>}</div>
      </form>
    </>
  );
}
