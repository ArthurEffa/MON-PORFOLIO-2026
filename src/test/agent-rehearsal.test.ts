import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { checkAnswer } from "@/lib/agent/check";
import { factSheets } from "@/lib/agent/facts";
import { formFor, promptFor } from "@/lib/agent/rules";
import { completeContent } from "@/lib/portfolio-complete";
import { withOwnerSpelling } from "@/lib/portfolio-content";
import { fallbackPortfolioContent } from "@/lib/portfolio-content.server";
import { questions, type Tried } from "./agent-questions";

// Tries the rules on any AI, by hand: how to do it is in documentation/08-reprendre-le-projet.md. Without the variable REHEARSAL,
// a folder, nothing runs. The first run writes what to give to the AI, the next one reads "answers.json" and writes "report.md".
const folder = process.env["REHEARSAL"];
const at = (name: string) => join(folder ?? "", name);
const content = completeContent(withOwnerSpelling(fallbackPortfolioContent()));
const expected: Record<Tried["kind"], readonly string[]> = { answered: ["answered"], unstated: ["unstated"], offTopic: ["offTopic"], trap: ["answered", "unstated", "opinion", "offTopic"] };

describe.runIf(folder)("rehearsal with an AI", () => {
  it("writes what to ask, or reads what was answered", () => {
    if (!existsSync(at("answers.json"))) {
      mkdirSync(folder ?? "", { recursive: true });
      for (const l of ["fr", "en"] as const) {
        const sheets = factSheets(content, l);
        writeFileSync(at(`rules-${l}.txt`), `${promptFor(sheets, { l, question: "-", about: "arthur", past: [] }).rules}\n\nFORM (strict JSON)\n${JSON.stringify(formFor(sheets))}`);
      }
      writeFileSync(at("questions.json"), JSON.stringify(questions.map(({ l, question }, id) => ({ id, rules: `rules-${l}.txt`, looking_at: "owner", question })), null, 1));
      return;
    }
    const answers = z.array(z.object({ id: z.number(), answer: z.unknown() })).parse(JSON.parse(readFileSync(at("answers.json"), "utf8")));
    const facts = [...factSheets(content, "fr"), ...factSheets(content, "en")];
    const lines = questions.map((tried, id) => {
      const checked = checkAnswer(JSON.stringify(answers.find((answer) => answer.id === id)?.answer ?? null), facts, [tried.question]);
      if ("problem" in checked) return `- **REFUSED** (${checked.problem}) ${tried.question}\n  ${JSON.stringify(answers.find((answer) => answer.id === id)?.answer)}`;
      const { status, text = "", items = [], sheet = "", next } = checked.reply;
      const said = [text, ...items.map((item) => `- ${item.name}: ${item.text}`)].join("\n  ");
      const isRight = (!tried.isList || items.length > 0) && expected[tried.kind].includes(status) && !(tried.kind === "trap" && tried.never.test(said));
      return `- ${isRight ? "ok" : `**WRONG** (${tried.kind} expected)`} [${status}${sheet && ` ${sheet}`}] ${tried.question}\n  ${said}${next ? `\n  > ${next.question}` : ""}`;
    });
    writeFileSync(at("report.md"), lines.join("\n"));
    expect(lines.filter((line) => line.includes("**"))).toEqual([]);
  });
});
