import { createHmac } from "node:crypto";
import { z } from "zod";
import { call } from "./database.server";
import { closings, limits } from "./reply";
import type { Counter } from "./respond";

const takenSchema = z.object({ left: z.number().int(), closing: z.enum(closings).nullish().transform((closing) => closing ?? undefined) });

// The address is turned into a code that changes every day, and that nobody can turn back without the server key.
const codeOf = (address: string) => createHmac("sha256", process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "").update(`${new Date().toISOString().slice(0, 10)} ${address}`).digest("hex");

const take = async (visitor: string, address: string | undefined, isPrepared: boolean) =>
  takenSchema.parse(await call("assistant_take", { _visitor: visitor, _address: address ? codeOf(address) : null, _is_prepared: isPrepared, _per_day: limits.perDay, _per_address: limits.perAddress, _per_month: limits.perMonth }));

export const databaseCounter = (visitor: string, address: string | undefined): Counter => ({
  take: () => take(visitor, address, false),
  takePrepared: () => take(visitor, undefined, true),
  giveBack: async () => { await call("assistant_give_back", { _visitor: visitor }); },
});
