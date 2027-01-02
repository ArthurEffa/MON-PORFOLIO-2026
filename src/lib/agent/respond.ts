import type { PortfolioContent } from "../portfolio-content";
import { checkAnswer } from "./check";
import { factSheets, type Sheet } from "./facts";
import type { Asked, Closing, Reply } from "./reply";
import { promptFor, type Prompt } from "./rules";

// The two things that change between the tests, this computer and the site online.
export type Model = (prompt: Prompt, sheets: readonly Sheet[], signal: AbortSignal) => Promise<string>;
export type Counter = {
  // Counts a question before the AI is called, or says which limit is reached.
  take: () => Promise<{ left: number; closing?: Closing | undefined }>;
  // The visitor gets the question back when there was no answer. The other limits keep it: the AI was called.
  giveBack: () => Promise<void>;
  // A question whose answer is already written: it counts for the visitor only, the AI is not called.
  takePrepared: () => Promise<{ left: number; closing?: Closing | undefined }>;
};
export type Answer = { reply: Reply; left: number };

// Longer than this, the visitor would rather write to Arthur.
const patience = 15_000;

export async function respond(asked: Asked, { read, model, counter, wait = patience }: { read: () => Promise<PortfolioContent>; model: Model; counter: Counter; wait?: number }): Promise<Answer> {
  // Both take a moment: they are done together.
  const [{ left, closing }, content] = await Promise.all([counter.take(), read().catch(() => undefined)]);
  if (closing) return { reply: { status: closing }, left };
  try {
    if (!content) throw new Error("the content could not be read");
    const sheets = factSheets(content, asked.l);
    const facts = [...sheets, ...factSheets(content, asked.l === "fr" ? "en" : "fr")];
    const signal = AbortSignal.timeout(wait);
    const late = new Promise<never>((_, reject) => { signal.addEventListener("abort", () => { reject(new Error("too slow")); }); });
    const before = [...asked.past.map(({ question }) => question), asked.question];
    // Refused once, it is told why and tries again. Refused twice, the visitor is told that there is no answer.
    let problem: string | undefined;
    for (let attempt = 0; attempt < 2; attempt++) {
      const checked = checkAnswer(await Promise.race([model(promptFor(sheets, asked, problem), sheets, signal), late]), facts, before);
      if ("reply" in checked) return { reply: checked.reply, left };
      problem = checked.problem;
    }
    throw new Error(`refused: ${problem}`);
  } catch (error) {
    // Never what the visitor wrote.
    console.error("The assistant did not answer:", error instanceof Error ? error.message : "unknown");
    await counter.giveBack();
    return { reply: { status: "failed" }, left: left + 1 };
  }
}
