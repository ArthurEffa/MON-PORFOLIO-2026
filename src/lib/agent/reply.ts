import { z } from "zod";

// What goes between the card and the server. The numbers are here only, for both sides.
export const limits = { letters: 200, perDay: 10, perAddress: 40, perMonth: 600 } as const;
// The room for one answer of the AI, in tokens. What it thinks counts in it: too small, the answer is cut before its end. Only
// what is used is paid, and the patience of respond.ts stops it anyway.
export const room = 8000;
// A list names at least three things, and stays short enough for the card.
export const listed = { least: 3, most: 4 } as const;
// Questions already asked that are sent with the new one, so that "and his role?" is understood.
export const pastSent = 4;

export const askedSchema = z.object({
  l: z.enum(["fr", "en"]),
  question: z.string().trim().min(1).max(limits.letters),
  // What the visitor is looking at: a project, or the owner.
  about: z.string().max(80),
  past: z.array(z.object({ question: z.string().max(limits.letters), answer: z.string().max(700) })).max(pastSent),
});
export type Asked = z.infer<typeof askedSchema>;

// "answered": written by the AI from the facts. "unstated", "opinion" and "offTopic": a fixed sentence of the site.
// "failed": slow, down or refused by our checks, and not counted. "day", "busy" and "month": a limit is reached, for this
// visitor, for this connection or for the whole site.
export const closings = ["day", "busy", "month"] as const;
export const replySchema = z.object({
  status: z.enum(["answered", "unstated", "opinion", "offTopic", "failed", ...closings]),
  text: z.string().optional(),
  // A short list after the text: a name and a few words.
  items: z.array(z.object({ name: z.string(), text: z.string() })).optional(),
  // The sheet of facts the answer comes from: the site decides where it leads.
  sheet: z.string().optional(),
  next: z.object({ question: z.string(), sheet: z.string() }).optional(),
});
// What the AI writes to ask for an answer the owner approved, in the language of the question.
export const modelId = (place: number, l: "fr" | "en") => `model/${place}/${l}`;
export type Reply = z.infer<typeof replySchema>;
export type Closing = (typeof closings)[number];
