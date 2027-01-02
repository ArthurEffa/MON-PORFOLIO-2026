import { useLang } from "@/components/portfolio-hooks";
import { isWaiting, type Ask, type Origin } from "@/lib/guide-memory";
import { places } from "@/lib/guide-places";

type Props = {
  ask: Ask;
  isLast: boolean;
  // How long the answer takes to be written, when it is being written.
  delay: number;
  onGo: (to: string) => void;
  onStay: () => void;
  onBack: (from: Origin) => void;
};

function Said({ children }: { children: string }) {
  const isFrench = useLang() === "fr";
  return <p className="guide-asked guide-said"><span className="sr-only">{isFrench ? "Vous :" : "You:"} </span>{children}</p>;
}

// Under an answer: the offer to go there with its two buttons, then what the visitor chose.
export function GuideChoice({ ask, isLast, delay, onGo, onStay, onBack }: Props) {
  const l = useLang();
  const isFrench = l === "fr";
  const { to, choice, from } = ask;
  const place = to === undefined ? undefined : places[to];
  if (to === undefined || !place || choice === "closed") return null;
  if (isWaiting(ask)) {
    return isLast && (
      <div className="guide-offer" style={{ animationDelay: `${delay}ms` }}>
        <p>{isFrench ? `Je vous emmène ${place.to.fr} ?` : `Shall I take you ${place.to.en}?`}</p>
        <div>
          <button type="button" onClick={() => onGo(to)}>{isFrench ? "OK, on y va" : "OK, let’s go"}</button>
          <button type="button" onClick={onStay}>{isFrench ? "Rester ici" : "Stay here"}</button>
        </div>
      </div>
    );
  }
  if (choice === "stayed") return <Said>{isFrench ? "Rester ici" : "Stay here"}</Said>;
  return (
    <>
      <Said>{isFrench ? "OK, on y va" : "OK, let’s go"}</Said>
      {choice !== "left" && <p>{isFrench ? `Voici ${place.here.fr}. Que voulez-vous savoir ?` : `Here we are: ${place.here.en}. What would you like to know?`}</p>}
      {choice === "arrived" && isLast && from && <button type="button" className="guide-back" onClick={() => onBack(from)}>{isFrench ? "Revenir où j’étais" : "Back to where I was"}</button>}
      {choice === "back" && <Said>{isFrench ? "Revenir où j’étais" : "Back to where I was"}</Said>}
    </>
  );
}
