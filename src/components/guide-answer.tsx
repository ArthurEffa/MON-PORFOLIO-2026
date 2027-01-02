import { useEffect, useState, type ReactNode } from "react";
import { useLang } from "@/components/portfolio-hooks";
import type { Ask } from "@/lib/guide-memory";
import { said } from "@/lib/guide-said";

// Between two words, then the breath before what follows the answer.
const wordTime = 55;
const breath = 400;
const wordsOf = (text: string) => (text ? text.split(" ") : []);

// What follows an answer comes once it is written.
export const writingTime = (ask: Ask | undefined, l: "fr" | "en") => (ask ? wordsOf(said.answer(ask, l)).length * wordTime + breath : 0);

// Whether the answer is still being written: until then, nothing around it speaks of what comes after it.
export function useWriting(ask: Ask | undefined, isFresh: boolean) {
  const l = useLang();
  const [written, setWritten] = useState<Ask>();
  useEffect(() => {
    if (!isFresh || !ask) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setWritten(ask), isStill ? 0 : writingTime(ask, l));
    return () => clearTimeout(timer);
  }, [ask, isFresh, l]);
  return isFresh && ask !== undefined && written !== ask;
}

function Words({ text, from }: { text: string; from: number }) {
  return wordsOf(text).map((word, place) => <span key={place} style={{ animationDelay: `${(from + place) * wordTime}ms` }}>{word} </span>);
}

// A few sentences, or one that introduces a short list. The words come one after the other when the answer is fresh.
export function GuideAnswer({ ask, isFresh, children }: { ask: Ask; isFresh: boolean; children?: ReactNode }) {
  const l = useLang();
  const { text, items, after } = said.parts(ask, l);
  const colon = l === "fr" ? "\u00a0:" : ":";
  const lines = items.map(({ name, text: detail }) => ({ name: `${name}${colon}`, detail }));
  const starts = lines.map((_, index) => lines.slice(0, index).reduce((count, { name, detail }) => count + wordsOf(name).length + wordsOf(detail).length, wordsOf(text).length));
  const end = wordsOf(said.answer(ask, l)).length - wordsOf(after).length;
  return (
    <>
      {(text || lines.length === 0) && <p className="guide-answer" data-fresh={isFresh}><Words text={text} from={0} />{lines.length === 0 && <><Words text={after} from={end} />{children}</>}</p>}
      {lines.length > 0 && <ul className="guide-answer guide-list" data-fresh={isFresh}>
        {lines.map(({ name, detail }, index) => {
          const start = starts[index] ?? 0;
          return <li key={name} style={{ animationDelay: `${start * wordTime}ms` }}><b><Words text={name} from={start} /></b><Words text={detail} from={start + wordsOf(name).length} /></li>;
        })}
      </ul>}
      {lines.length > 0 && after && <p className="guide-answer guide-after" data-fresh={isFresh}><Words text={after} from={end} /></p>}
    </>
  );
}
