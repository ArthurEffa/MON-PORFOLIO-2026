import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { saveProfile } from "@/lib/admin.functions";
import { practicalKeys, type PortfolioContent, type PracticalKey, type ProfileContent } from "@/lib/portfolio-content";

const practicalLabels: Record<PracticalKey, string> = {
  availability: "Disponibilité (date de début, préavis)",
  contracts: "Contrats acceptés (CDI, freelance, mission…)",
  remote: "Télétravail ou sur place",
  mobility: "Mobilité (déplacements, changement de pays)",
  salary: "Salaire",
};

export function ProfileAdmin({ content }: { content: PortfolioContent }) {
  const [draft, setDraft] = useState<ProfileContent>(content.profile);
  const save = useServerFn(saveProfile);
  const refresh = useAdminRefresh();
  const mutation = useMutation({
    mutationFn: (profile: ProfileContent) => {
      const { portrait: _portrait, ...data } = profile;
      return save({ data });
    },
    onSuccess: () => refresh(),
  });
  const update = (patch: Partial<ProfileContent>) => setDraft((current) => ({ ...current, ...patch }));
  return (
    <>
      <AdminPageHeader title="Profil" description="Votre identité, vos coordonnées et les textes qui vous présentent." />
      <form className="admin-form" onSubmit={(event) => { event.preventDefault(); mutation.mutate(draft); }}>
        <section className="admin-panel">
          <h2>Identité</h2>
          <div className="admin-field-grid">
            <TextField label="Nom court" value={draft.name} required onChange={(name) => update({ name })} />
            <TextField label="Nom complet" value={draft.fullName} required onChange={(fullName) => update({ fullName })} />
            <TextField label="E-mail" value={draft.email} type="email" required onChange={(email) => update({ email })} />
            <TextField label="Téléphone" value={draft.phone} type="tel" required onChange={(phone) => update({ phone })} />
            <TextField label="LinkedIn" value={draft.linkedinUrl} type="url" required onChange={(linkedinUrl) => update({ linkedinUrl })} />
          </div>
          <BilingualField label="Lieu (pied de page)" value={draft.location} required onChange={(location) => update({ location })} />
          <BilingualField label="Grand titre d’accueil" value={draft.intro} textarea required onChange={(intro) => update({ intro })} />
          <BilingualField label="Phrase sous le grand titre" value={draft.heroText ?? { fr: "", en: "" }} textarea onChange={(heroText) => update({ heroText })} />
          <BilingualField label="Langues" value={draft.languages} required onChange={(languages) => update({ languages })} />
        </section>
        <section className="admin-panel">
          <h2>Infos pratiques</h2>
          <p className="admin-help">L’assistant du site s’en servira pour répondre aux recruteurs. Ce que vous écrivez ici est public. Si une case est vide, il dira que le site ne le précise pas et proposera de vous écrire.</p>
          {practicalKeys.map((key) => <BilingualField key={key} label={practicalLabels[key]} value={draft.practical?.[key] ?? { fr: "", en: "" }} onChange={(value) => update({ practical: { ...draft.practical, [key]: value } })} />)}
        </section>
        <section className="admin-panel">
          <h2>CV à télécharger</h2>
          <p className="admin-help">Le bouton « Télécharger mon CV » apparaît sur le site dès qu’une nouvelle adresse remplace l’un des trois anciens documents.</p>
          {draft.cvs.map((cv, index) => <div className="admin-repeatable" key={index}><BilingualField label={`CV ${index + 1} · titre`} value={cv.label} onChange={(label) => update({ cvs: draft.cvs.map((item, i) => i === index ? { ...item, label } : item) })} /><TextField label="Adresse du fichier (vide : CV masqué)" value={cv.url} onChange={(url) => update({ cvs: draft.cvs.map((item, i) => i === index ? { ...item, url } : item) })} /></div>)}
        </section>
        <div className="admin-form-footer"><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Enregistrement…" : "Enregistrer le profil"}</Button>{mutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(mutation.error)}</p>}{mutation.isSuccess && <p className="admin-form-success" role="status">Profil enregistré.</p>}</div>
      </form>
    </>
  );
}
