import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, getRequestIP, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { readPublishedPortfolio } from "../portfolio-content.server";
import { assistantFor } from "./assistant.server";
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
  .inputValidator(askedSchema)
  .handler(async ({ data }) => respond(data, { read: readPublishedPortfolio, ...(await assistant()) }));

// A prepared question was clicked: it counts like the others.
export const countPrepared = createServerFn({ method: "POST" }).handler(async () => (await assistant()).counter.takePrepared());
