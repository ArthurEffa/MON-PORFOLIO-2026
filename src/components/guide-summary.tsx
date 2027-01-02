import { noteMove } from "@/lib/guide-trace";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { useLang } from "@/components/portfolio-hooks";
import { guides } from "@/lib/guide-answers";
import { useAsks } from "@/lib/guide-memory";
import { pageOf } from "@/lib/guide-places";
import type { PortfolioContent } from "@/lib/portfolio-content";

type Kind = "summary" | "message";

// What the visitor looked at becomes a text to forward, or a message to the owner. The visitor edits it and sends it: nothing leaves by itself.
export function GuideSummary({ content }: { content: PortfolioContent }) {
  const l = useLang();
  const asks = useAsks();
  const [kind, setKind] = useState<Kind>("summary");
  const [edited, setEdited] = useState<Partial<Record<Kind, string>>>({});
  const { profile, projects } = content;
  // The projects the conversation was about, and those it led to.
  const seen = new Set(asks.flatMap(({ about, to, choice }) => (to && (choice === "arrived" || choice === "back") ? [about, pageOf(to) ?? to] : [about])));
  const viewed = [...seen].flatMap((id) => projects.find((project) => project.id === id && guides[id]) ?? []);
  if (viewed.length === 0) return null;

  const isFrench = l === "fr";
  const names = new Intl.ListFormat(l, { type: "conjunction" }).format(viewed.map(({ name }) => name));
  const written: Record<Kind, string> = {
    summary: [
      isFrench ? "Arthur EFFA, ingénieur logiciel spécialisé en IA." : "Arthur EFFA, software engineer specialising in AI.",
      ...viewed.map(({ id, name }) => `${name}${isFrench ? " " : ""}: ${guides[id]?.keep[l] ?? ""}`),
      [profile.email, profile.phone, profile.linkedinUrl].join("\n"),
    ].join("\n\n"),
    message: isFrench
      ? `Bonjour Arthur,\n\nJ’ai regardé ${names} sur votre portfolio et j’aimerais en parler avec vous.\n\nQuand seriez-vous disponible pour un échange ?`
      : `Hello Arthur,\n\nI looked at ${names} on your portfolio and would like to talk about it with you.\n\nWhen would you be available for a call?`,
  };
  const text = edited[kind] ?? written[kind];
  const subject = isFrench ? "Votre portfolio" : "Your portfolio";
  const kinds: [Kind, string][] = isFrench
    ? [["summary", "Résumé à transférer"], ["message", "Message pour Arthur"]]
    : [["summary", "Summary to forward"], ["message", "Message to Arthur"]];
  return (
    <div className="guide-summary">
      <div className="container">
        <div>
          <h3>{isFrench ? `Vous avez regardé ${names}.` : `You looked at ${names}.`}</h3>
          <p>{isFrench ? "Le guide a préparé un texte. Vous pouvez le modifier avant de l’envoyer vous-même." : "The guide has prepared a text. You can edit it before sending it yourself."}</p>
          <div className="guide-kinds">
            {kinds.map(([name, label]) => <button key={name} type="button" aria-pressed={kind === name} onClick={() => setKind(name)}>{label}</button>)}
          </div>
        </div>
        <div>
          <textarea value={text} rows={11} aria-label={kinds.find(([name]) => name === kind)?.[1]} onChange={(event) => setEdited({ ...edited, [kind]: event.target.value })} />
          <div className="guide-send">
            <CopyButton key={kind} value={text} name={isFrench ? "le texte" : "the text"} />
            {kind === "message" && <>
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`} onClick={() => noteMove("wrote")}>{isFrench ? "Ouvrir dans mon e-mail" : "Open in my e-mail"}</a>
              <a href={`https://wa.me/${profile.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`} onClick={() => noteMove("wrote")} target="_blank" rel="noopener noreferrer">{isFrench ? "Ouvrir WhatsApp" : "Open WhatsApp"}<span className="sr-only"> {isFrench ? "(nouvel onglet)" : "(new tab)"}</span></a>
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}
