import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { noteMove } from "@/lib/guide-trace";
import { useLang } from "@/components/portfolio-hooks";

// The word stays the same width while it changes, so the row does not move.
// The result is announced beside the button: a status inside a button is not read, and leaves the word out of its name.
export function CopyButton({ value, name }: { value: string; name: string }) {
  const l = useLang();
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  const labels = {
    ready: l === "fr" ? "Copier" : "Copy",
    copied: l === "fr" ? "Copié" : "Copied",
    failed: l === "fr" ? "Échec" : "Failed",
  };
  const copy = () => {
    noteMove("wrote");
    return navigator.clipboard.writeText(value).then(() => setState("copied"), () => setState("failed"));
  };
  return (
    <>
      <button type="button" className="copy-button" onClick={copy} onBlur={() => setState("ready")}>
        {state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        <span><b key={state}>{labels[state]}</b></span><span className="sr-only"> {name}</span>
      </button>
      <span role="status" className="sr-only">{state === "ready" ? "" : labels[state]}</span>
    </>
  );
}
