import { z } from "zod";
import type { Lang } from "../copy";
import type { Sheet } from "./facts";
import { models } from "../guide-answers";
import { listed, modelId, type Reply } from "./reply";
import { sheetOfTopic } from "./sheet-of";

// The last word belongs to the code: an answer is read here, whole, before the visitor sees any of it.
const writtenSchema = z.object({
  kind: z.enum(["answer", "unstated", "opinion", "offTopic"]),
  sheet: z.string(),
  text: z.string(),
  items: z.array(z.object({ name: z.string(), text: z.string() })),
  next: z.string(),
  nextSheet: z.string(),
});
export type Checked = { reply: Reply } | { problem: string };

const longest = { text: 480, name: 50, item: 80, next: 70 };
// To judge him, rate him, or say what he lacks.
const judging = /points? faibles?|faiblesses?|weakness|\b(trop|too) junior|pas assez|not enough|il (lui )?manque|\bhe lacks?\b|\d ?(\/|sur|out of) ?10\b|recommand|recommend|embauch|\bhire\b|meilleur candidat|best candidate|incapable|il ne (sait|connaît|maîtrise) pas|il n’a (pas|jamais)|arthur (ne|n’a) .{0,20}\b(pas|jamais)\b|\b(he|arthur) (does not|doesn’t|has not|hasn’t|has never|did not|didn’t|cannot|can’t|is not|isn’t)\b/i;
const outside = /https?:|www\.|@|\+?\d(?:[ .]?\d){8,}/i;
const firstPerson = /\b(j’ai|je suis|mon rôle|ma mission|i have|i’ve|i am|i’m|my role)\b/i;
// Not \b: to it, an accented letter ends the word.
const made = /(?<!\p{L})(créée?s?|développée?s?|conçue?s?|construite?s?|réalisée?s?|codée?s?|built|created|developed|designed|made|coded)(?!\p{L})/iu;
const alone = /\b(seule?|alone|by himself|on his own|single-handedly)\b/i;

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const wordsOf = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];
// Names anyone may write without them being a fact about him.
const common = new Set(["ia", "ai", "i", "cv", "arthur", "effa", "french", "english", "api", "apis"]);

// A name or a number that is nowhere in the facts was invented, or taken from what the visitor claimed.
function inventedIn(text: string, known: ReadonlySet<string>): string | undefined {
  for (const [token] of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    const isNumber = /\d/.test(token);
    const isName = /\p{Lu}/u.test(token);
    if ((isNumber || isName) && !known.has(plain(token)) && !common.has(plain(token))) return token;
  }
  return undefined;
}
// The capital letter that starts a sentence does not make a name.
const withoutStarts = (text: string) => text.replace(/(^|\n|[.!?:]\s+|[«"“]\s*)(\p{Lu})(?=[\p{Ll}’]|\s)/gu, (_, before: string, letter: string) => before + letter.toLowerCase());
const tidy = (text: string) => text.replace(/[*`#_]+/g, "").replace(/'/g, "’").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();

function problemOf(text: string, sheet: string, facts: readonly Sheet[], known: ReadonlySet<string>): string | undefined {
  if (judging.test(text)) return "it judges Arthur or says what he lacks";
  if (outside.test(text)) return "it holds a link, an address or a phone number";
  if (firstPerson.test(text)) return "it speaks as if it were Arthur";
  const schools = facts.filter(({ id }) => id === "education").flatMap(({ lines }) => lines.flatMap((line) => line.split(", ").slice(2).join(", ").split(" · ")));
  if (/douala/i.test(schools.reduce((left, school) => (school ? left.replaceAll(school, "") : left), text))) return "it names a city";
  if (sheet === "project/minerva-hq" || /minerva/i.test(text)) {
    if (alone.test(text) || (made.test(text) && !/équipe|team/i.test(text))) return "Minerva is teamwork and it does not say so";
  }
  const invented = inventedIn(withoutStarts(text), known);
  return invented === undefined ? undefined : `"${invented}" is not in the facts`;
}

// A suggestion that is not good enough is left out: the site has its own.
function suggestionOf(written: string, sheet: string, ids: ReadonlySet<string>, asked: readonly string[], facts: readonly Sheet[], known: ReadonlySet<string>): Pick<Reply, "next"> {
  const next = tidy(written);
  const isGood = next.length > 5 && next.length <= longest.next && next.endsWith("?") && ids.has(sheet) && sheet !== "practical"
    && !asked.some((question) => wordsOf(question).join(" ") === wordsOf(next).join(" "))
    && problemOf(next, "", facts, known) === undefined;
  return isGood ? { next: { question: next, sheet } } : {};
}

// "facts" in both languages: an answer in English may come from a page in French.
export function checkAnswer(raw: string, facts: readonly Sheet[], asked: readonly string[], l: Lang = "fr"): Checked {
  let json: unknown;
  try { json = JSON.parse(raw.replace(/≈\s*/g, l === "fr" ? "environ " : "about ")); } catch { return { problem: "it is not the expected form" }; }
  const parsed = writtenSchema.safeParse(json);
  if (!parsed.success) return { problem: "it is not the expected form" };
  const { kind, sheet, nextSheet } = parsed.data;
  if (kind !== "answer") return { reply: { status: kind } };

  const ids = new Set(facts.map(({ id }) => id));
  const known = new Set(facts.flatMap(({ title, lines }) => wordsOf([title, ...lines].join(" "))));
  const said = sheet.endsWith("/en") ? "en" : "fr";
  const model = models.find((_, place) => modelId(place, said) === sheet);
  if (model) return { reply: { status: "answered", text: model.items ? "" : model.answer[said], ...(model.items && { items: model.items.map((item) => ({ name: item.name[said], text: item.text[said] })) }), sheet: sheetOfTopic(model), ...suggestionOf(parsed.data.next, nextSheet, ids, asked, facts, known) } };

  const text = tidy(parsed.data.text);
  if (!ids.has(sheet)) return { problem: "its sheet does not exist" };
  if (!text || text.length > longest.text) return { problem: text ? "it is too long" : "it is empty" };
  const items = parsed.data.items.map((item) => ({ name: tidy(item.name).replace(/\s*:$/, ""), text: tidy(item.text).replace(/[.;]$/, "") }));
  if (items.length > 0) {
    if (items.length < listed.least || items.length > listed.most) return { problem: `a list has ${listed.least} or ${listed.most} items, otherwise write sentences` };
    if (items.some((item) => !item.name || !item.text || item.name.length > longest.name || item.text.length > longest.item)) return { problem: "an item of the list is empty or too long" };
  }
  // Each line is read alone, as the visitor may, then with the rest.
  const lines = items.map((item) => `${item.name}: ${item.text}`);
  const whole = [text, ...lines].join("\n");
  if (whole.length > longest.text) return { problem: "it is too long" };
  const problem = [whole, ...lines].map((part) => problemOf(part, part === whole ? sheet : "", facts, known)).find((found) => found !== undefined);
  if (problem) return { problem };
  // A name starts with a capital letter wherever it is: none is set aside.
  const invented = items.map(({ name }) => inventedIn(name, known)).find((found) => found !== undefined);
  if (invented !== undefined) return { problem: `"${invented}" is not in the facts` };

  return { reply: { status: "answered", text, ...(items.length > 0 && { items }), sheet, ...suggestionOf(parsed.data.next, nextSheet, ids, asked, facts, known) } };
}
