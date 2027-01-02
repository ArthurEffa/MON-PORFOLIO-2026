import { z } from "zod";
import { owner, guideOf } from "../guide-answers";
import { withoutContact } from "./personal";
import { closings, type Reply } from "./reply";

// What is kept about the conversations, for the page "Assistant" of the administration: a subject, a result and an hour.
// "talk" is a number drawn for one conversation. It is never linked to the visitor, to the cookie or to the address.
const talk = z.string().regex(/^[0-9a-f]{32}$/);
export const vias = ["written", "prepared", "suggested"] as const;
export const traceSchema = z.object({ talk, via: z.enum(vias), device: z.enum(["phone", "computer"]), l: z.enum(["fr", "en"]) });
export type Trace = z.infer<typeof traceSchema>;
// "went" and "stayed": the two answers to an offer. "contact": led to the contact section. "wrote": used a way to reach him.
// "invited": was offered a message for him, "accepted": asked for it.
export const moveSchema = z.object({ talk, kind: z.enum(["went", "stayed", "contact", "wrote", "invited", "accepted"]) });
export type Move = z.infer<typeof moveSchema>;

// What the AI used for a question. "reused" is the part of "sent" it had in memory, "thought" the part of "received" nobody reads.
const count = z.number().int().nonnegative();
export const tokensSchema = z.object({ sent: count, reused: count, received: count, thought: count });
export type Tokens = z.infer<typeof tokensSchema>;

export const eventSchema = z.object({
  talk: z.string(),
  at: z.string(),
  kind: z.enum(["question", "went", "stayed", "contact", "wrote", "invited", "accepted"]),
  subject: z.string().nullish(),
  status: z.string().nullish(),
  via: z.string().nullish(),
  device: z.string().nullish(),
  l: z.string().nullish(),
  left: z.number().nullish(),
  tokens: tokensSchema.nullish(),
});
export type Event = z.infer<typeof eventSchema>;
export const recordsSchema = z.object({
  events: z.array(eventSchema),
  // The text is kept only when the site had no answer, and for 30 days.
  unanswered: z.array(z.object({ id: z.number(), at: z.string(), question: z.string(), about: z.string() })),
});
export type Records = z.infer<typeof recordsSchema>;
export type Unanswered = { question: string; about: string };

export type Journal = {
  note: (event: Omit<Event, "at">, unanswered?: Unanswered) => Promise<void>;
  read: (days: number) => Promise<Records>;
  remove: (id: number) => Promise<void>;
  // Made-up figures, on the computer of whoever works on the site.
  isExample: boolean;
};

const sheetOf: Partial<Record<string, string>> = { training: "trainings", experience: "jobs", skills: "skills", contact: "contact", projects: "projects" };
// The subject of a prepared question, named like the sheets of facts.
export function subjectOf(about: string, topic: number): string {
  if (about !== owner) return guideOf(about) ? `project/${about}` : "more";
  return sheetOf[guideOf(owner)?.topics[topic]?.to ?? ""] ?? "owner";
}

const isClosing = (status: Reply["status"]) => closings.some((closing) => closing === status);

// A question that was counted. Keeping it never costs the visitor their answer.
export async function keepQuestion(journal: Journal, trace: Trace | undefined, { status, subject, left, tokens }: { status: Reply["status"]; subject?: string | undefined; left: number; tokens?: Tokens | undefined }, unanswered?: Unanswered) {
  if (!trace || isClosing(status)) return;
  try {
    await journal.note({ ...trace, kind: "question", status, subject, left, tokens }, status === "unstated" && unanswered ? { about: unanswered.about, question: withoutContact(unanswered.question) } : undefined);
  } catch (error) {
    console.error("The question was not kept:", error instanceof Error ? error.message : "unknown");
  }
}
