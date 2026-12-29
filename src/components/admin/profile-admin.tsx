import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, BilingualField, TextField, useAdminRefresh, mutationMessage } from "./admin-ui";
import { saveProfile } from "@/lib/admin.functions";
import type { PortfolioContent, ProfileContent } from "@/lib/portfolio-content";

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
          <BilingualField label="Localisation" value={draft.location} required onChange={(location) => update({ location })} />
          <BilingualField label="Titre affiché" value={draft.title} required onChange={(title) => update({ title })} />
          <BilingualField label="Libellé d’accueil (après votre nom)" value={draft.role} required onChange={(role) => update({ role })} />
          <BilingualField label="Grand titre d’accueil" value={draft.intro} textarea required onChange={(intro) => update({ intro })} />
          <BilingualField label="Sous-titre d’accueil (ligne de preuve)" value={draft.proof ?? { fr: "", en: "" }} textarea onChange={(proof) => update({ proof })} />
          <BilingualField label="Langues" value={draft.languages} required onChange={(languages) => update({ languages })} />
        </section>
        <section className="admin-panel">
          <h2>Pages du portfolio</h2>
          <BilingualField label="Récit de Parcours · première phrase" value={draft.aboutIntro} textarea required onChange={(aboutIntro) => update({ aboutIntro })} />
          <BilingualField label="Phrase de contact" value={draft.contactIntro} textarea required onChange={(contactIntro) => update({ contactIntro })} />
          <BilingualField label="Contexte de contact" value={draft.contactContext} textarea required onChange={(contactContext) => update({ contactContext })} />
          {draft.aboutWork.map((text, index) => <BilingualField key={index} label={`Récit de Parcours · paragraphe ${index + 1}`} value={text} textarea onChange={(value) => update({ aboutWork: draft.aboutWork.map((item, i) => i === index ? value : item) })} />)}
        </section>
        <section className="admin-panel">
          <h2>Chiffres clés de l’accueil</h2>
          {draft.results.map((result, index) => <div className="admin-repeatable" key={index}><BilingualField label={`Chiffre ${index + 1} · valeur`} value={result.value} onChange={(value) => update({ results: draft.results.map((item, i) => i === index ? { ...item, value } : item) })} /><BilingualField label="Libellé" value={result.label} onChange={(label) => update({ results: draft.results.map((item, i) => i === index ? { ...item, label } : item) })} /></div>)}
        </section>
        <section className="admin-panel">
          <h2>CV à télécharger</h2>
          <p className="admin-help">Le bouton « Télécharger mon CV » apparaît sur le site dès qu’une nouvelle adresse remplace l’un des trois anciens documents.</p>
          {draft.cvs.map((cv, index) => <div className="admin-repeatable" key={index}><BilingualField label={`CV ${index + 1} · titre`} value={cv.label} onChange={(label) => update({ cvs: draft.cvs.map((item, i) => i === index ? { ...item, label } : item) })} /><TextField label="Adresse du fichier" value={cv.url} type="url" required onChange={(url) => update({ cvs: draft.cvs.map((item, i) => i === index ? { ...item, url } : item) })} /></div>)}
        </section>
        <div className="admin-form-footer"><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Enregistrement…" : "Enregistrer le profil"}</Button>{mutation.isError && <p className="admin-form-error" role="alert">{mutationMessage(mutation.error)}</p>}{mutation.isSuccess && <p className="admin-form-success" role="status">Profil enregistré.</p>}</div>
      </form>
    </>
  );
}
