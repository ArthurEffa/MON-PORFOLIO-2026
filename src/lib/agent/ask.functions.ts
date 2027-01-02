import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { readPublishedPortfolio } from "../portfolio-content.server";
import { assistantFor, journalFor } from "./assistant.server";
import { keepQuestion, moveSchema, subjectOf, traceSchema } from "./journal";
import { askedSchema } from "./reply";
import { respond } from "./respond";

// A random number, only to count the questions of the day. It says nothing about the visitor and goes away after a day.
const cookie = "assistant-visitor";
const day = 60 * 60 * 24;

function assistant() {
  const visitor = z.uuid().safeParse(getCookie(cookie)).data ?? crypto.randomUUID();
  setCookie(cookie, visitor, { httpOnly: true, secure: !import.meta.env.DEV, sameSite: "lax", path: "/", maxAge: day });
  const address = getRequestHeader("cf-connecting-ip") ?? getRequestIP();
  return assistantFor(visitor, address);
}

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator(askedSchema.extend({ trace: traceSchema.optional() }))
  .handler(async ({ data: { trace, ...asked } }) => {
    const { journal, ...rest } = await assistant();
    const { tokens, ...answer } = await respond(asked, { read: readPublishedPortfolio, ...rest });
    await keepQuestion(journal, trace, { status: answer.reply.status, subject: answer.reply.sheet, left: answer.left, tokens }, asked);
    return answer;
  });

// A prepared question was clicked: it counts like the others.
export const countPrepared = createServerFn({ method: "POST" })
  .inputValidator(z.object({ about: z.string().max(80), topic: z.number().int().min(0).max(99), trace: traceSchema.optional() }))
  .handler(async ({ data: { about, topic, trace } }) => {
    const { counter, journal } = await assistant();
    const taken = await counter.takePrepared();
    await keepQuestion(journal, trace, { status: taken.closing ?? "answered", subject: subjectOf(about, topic), left: taken.left });
    return taken;
  });

// What the visitor did with an answer: went where it leads, or to the contact.
export const noteAssistant = createServerFn({ method: "POST" })
  .inputValidator(moveSchema)
  .handler(async ({ data }) => {
    await (await journalFor()).note(data);
  });
