import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { useLang } from "@/components/portfolio-hooks";
import { guides } from "@/lib/guide-answers";
import { useAsks } from "@/lib/guide-memory";
import { listed, messageFor, viewedIn } from "@/lib/guide-message";
import { noteMove } from "@/lib/guide-trace";
import type { PortfolioContent } from "@/lib/portfolio-content";

type Kind = "message" | "summary";

// What was talked about becomes a message to the owner, or a text to forward. The visitor edits it and sends it: nothing leaves by itself.
export function GuideSummary({ content }: { content: PortfolioContent }) {
  const l = useLang();
  const asks = useAsks();
  const [chosen, setChosen] = useState<Kind>("message");
  const [edited, setEdited] = useState<Partial<Record<Kind, string>>>({});
  const { profile, projects } = content;
  if (asks.length === 0) return null;

  const isFrench = l === "fr";
  const viewed = viewedIn(asks, projects);
  const names = viewed.map(({ name }) => name);
  // A summary is about projects: without any, only the message remains.
  const kind: Kind = viewed.length > 0 ? chosen : "message";
  const written: Record<Kind, string> = {
    message: messageFor(asks, names, l),
    summary: [
      isFrench ? "Arthur EFFA, ingénieur logiciel spécialisé en IA." : "Arthur EFFA, software engineer specialising in AI.",
      ...viewed.map(({ id, name }) => `${name}${isFrench ? " " : ""}: ${guides[id]?.keep[l] ?? ""}`),
      [profile.email, profile.phone, profile.linkedinUrl].join("\n"),
    ].join("\n\n"),
  };
  const text = edited[kind] ?? written[kind];
  const subject = isFrench ? "Votre portfolio" : "Your portfolio";
  const labels: Record<Kind, string> = isFrench
    ? { message: "Message pour Arthur", summary: "Résumé à transférer" }
    : { message: "Message to Arthur", summary: "Summary to forward" };
  const title = viewed.length === 0 ? (isFrench ? "Votre message pour Arthur" : "Your message to Arthur") : isFrench ? `Vous avez regardé ${listed(names, l)}.` : `You looked at ${listed(names, l)}.`;
  return (
    <div className="guide-summary">
      <div className="container">
        <div>
          <h3 data-place="message" tabIndex={-1}>{title}</h3>
          <p>{isFrench ? "L’assistant a préparé un texte. Vous pouvez le modifier avant de l’envoyer vous-même." : "The assistant has prepared a text. You can edit it before sending it yourself."}</p>
          {viewed.length > 0 && <div className="guide-kinds">
            {(["message", "summary"] as const).map((name) => <button key={name} type="button" aria-pressed={kind === name} onClick={() => setChosen(name)}>{labels[name]}</button>)}
          </div>}
        </div>
        <div>
          <textarea value={text} rows={11} aria-label={labels[kind]} onChange={(event) => setEdited({ ...edited, [kind]: event.target.value })} />
          <div className="guide-send">
            {kind === "message" && <>
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`} onClick={() => noteMove("wrote")}>{isFrench ? "Ouvrir dans mon e-mail" : "Open in my e-mail"}</a>
              <a href={`https://wa.me/${profile.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`} onClick={() => noteMove("wrote")} target="_blank" rel="noopener noreferrer">{isFrench ? "Ouvrir WhatsApp" : "Open WhatsApp"}<span className="sr-only"> {isFrench ? "(nouvel onglet)" : "(new tab)"}</span></a>
            </>}
            <CopyButton key={kind} value={text} name={isFrench ? "le texte" : "the text"} />
          </div>
        </div>
      </div>
    </div>
  );
}
