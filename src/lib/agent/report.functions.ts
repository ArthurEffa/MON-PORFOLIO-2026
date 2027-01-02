import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "../admin.server";
import { journalFor } from "./assistant.server";
import { summarise } from "./report";

export const periods = [7, 30, 365] as const;
const periodSchema = z.object({ days: z.union(periods.map((days) => z.literal(days))) });
export type Period = (typeof periods)[number];

export const getAssistantReport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(periodSchema)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const journal = await journalFor();
    try {
      const records = await journal.read(data.days);
      return { ...summarise(records), unanswered: records.unanswered, isExample: journal.isExample };
    } catch (error) {
      console.error("The report could not be read:", error instanceof Error ? error.message : "unknown");
      throw new Error("Les chiffres de l’assistant n’ont pas pu être lus.", { cause: error });
    }
  });
export type Report = Awaited<ReturnType<typeof getAssistantReport>>;

export const removeQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    await (await journalFor()).remove(data.id);
    return { ok: true };
  });

export const reportQueryOptions = (days: Period) => queryOptions({ queryKey: ["assistant", "report", days], queryFn: () => getAssistantReport({ data: { days } }), staleTime: 30_000 });
