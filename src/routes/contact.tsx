import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Mail, Phone, Copy, Check, Linkedin } from "lucide-react";
import { useState } from "react";
import { useLang, useHydrated, PageIntro, CVLinks } from "@/components/portfolio";
import { availableCvs } from "@/lib/portfolio-cv";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, langOf, meta } from "@/lib/portfolio";

export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Contact", "Contact"),
    c("Contacter Arthur Effa, ingénieur logiciel à Douala : e-mail, LinkedIn et téléphone.", "Contact Arthur Effa, software engineer in Douala: email, LinkedIn and phone."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Contact,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function Contact() {
  const l = useLang();
  const ready = useHydrated();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const profile = content.profile;
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setCopyError(false); } catch { setCopyError(true); }
  }
  return (
    <main id="top">
      <PageIntro title="Contact"><p className="page-lead">{profile.contactIntro[l]}</p></PageIntro>
      <section className="container contact-layout">
        <ul className="contact-methods">
          <li><Mail size={22} aria-hidden="true" /><div><span>E-mail</span><a href={`mailto:${profile.email}`}>{profile.email}</a></div><button type="button" onClick={copy} data-hydrated={ready ? "true" : "false"} aria-label={l === "fr" ? "Copier l’adresse e-mail" : "Copy email address"}>{copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}</button></li>
          <li><Linkedin size={22} aria-hidden="true" /><div><span>LinkedIn</span><a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">linkedin.com/in/arthur-effa</a></div></li>
          <li><Phone size={22} aria-hidden="true" /><div><span>{l === "fr" ? "Téléphone" : "Phone"}</span><a href={`tel:${profile.phone.replaceAll(" ", "")}`}>{profile.phone}</a></div></li>
          <li className="copy-status" role="status">{copied ? (l === "fr" ? "Adresse copiée." : "Address copied.") : copyError ? (l === "fr" ? "Copie indisponible. Vous pouvez sélectionner l’adresse ci-dessus." : "Copy unavailable. You can select the address above.") : ""}</li>
        </ul>
        {availableCvs(profile).length > 0 && <div id="cv" className="cv-panel"><h2>{l === "fr" ? "Télécharger mon CV" : "Download my CV"}</h2><p>{l === "fr" ? "À choisir selon le poste visé." : "Pick the one for the role."}</p><CVLinks /></div>}
      </section>
    </main>
  );
}
