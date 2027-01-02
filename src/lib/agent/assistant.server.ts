import { databaseCounter } from "./limit.server";
import { lovableModel } from "./model.server";
import type { Counter, Model } from "./respond";

type Assistant = { model: Model; counter: Counter };

// The only place that chooses between the real AI and the one for trying. "DEV" is false in the published site: the whole
// condition is taken out of it, and "pnpm check:build" makes sure of that.
export async function assistantFor(visitor: string, address: string | undefined): Promise<Assistant> {
  if (import.meta.env.DEV && !process.env["LOVABLE_API_KEY"]) {
    const { fakeModel, fakeCounter } = await import("@/test/fake-assistant");
    return { model: fakeModel, counter: fakeCounter(visitor) };
  }
  return { model: lovableModel, counter: databaseCounter(visitor, address) };
}
