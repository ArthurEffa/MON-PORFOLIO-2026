import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AssistantAdmin } from "@/components/admin/assistant-admin";
import { completeContent } from "@/lib/portfolio-complete";
import { fallbackPortfolioContent } from "@/lib/portfolio-content.server";

// The page needs an account: here it is opened without one, on made-up figures.
const { server } = vi.hoisted(() => ({ server: { days: [] as number[], remove: [] as number[], isDown: false } }));
vi.mock("@tanstack/react-router", async (original) => ({ ...(await original<object>()), Link: ({ children }: { children: string }) => <a href="#profil">{children}</a> }));
vi.mock("@tanstack/react-start", async (original) => ({ ...(await original<object>()), useServerFn: (call: unknown) => call }));
vi.mock("@/lib/agent/report.functions", async () => {
  const [{ fakeJournal }, { summarise }] = await Promise.all([import("./fake-journal"), import("@/lib/agent/report")]);
  const journal = fakeJournal();
  return {
    periods: [7, 30, 365],
    removeQuestion: async ({ data: { id } }: { data: { id: number } }) => { server.remove.push(id); await journal.remove(id); },
    reportQueryOptions: (days: number) => ({ queryKey: ["assistant", "report", days], retry: false, queryFn: async () => {
      server.days.push(days);
      if (server.isDown) throw new Error("Les chiffres de l’assistant n’ont pas pu être lus.");
      const records = await journal.read(days);
      return { ...summarise(records), unanswered: records.unanswered, isExample: true };
    } }),
  };
});

let root: Root;
let client: QueryClient;
let page: HTMLElement;
const pause = () => act(async () => { await new Promise((resolve) => { setTimeout(resolve, 20); }); });
// Until nothing is being read any more, however busy the computer is.
const settle = async () => {
  await pause();
  await vi.waitFor(async () => {
    await pause();
    expect(client.isFetching() + client.isMutating()).toBe(0);
    expect(page.textContent).not.toContain("Lecture des chiffres");
  }, { timeout: 4000 });
};
const press = async (words: string) => {
  [...page.querySelectorAll("button")].find((button) => button.textContent.startsWith(words))?.click();
  await settle();
};
const open = async () => {
  const content = completeContent(fallbackPortfolioContent());
  act(() => { root.render(<QueryClientProvider client={client}><AssistantAdmin content={content} /></QueryClientProvider>); });
  await settle();
};
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  server.days = [];
  client = new QueryClient();
  page = document.body.appendChild(document.createElement("div"));
  root = createRoot(page);
});
afterEach(() => { act(() => { root.unmount(); }); page.remove(); server.isDown = false; });

it("shows the last 30 days, then the period that is chosen", async () => {
  await open();
  expect(page.textContent).toContain("discussions");
  expect(page.textContent).toContain("Chiffres d’exemple");
  const before = page.querySelector(".assistant-figures dd")?.textContent;
  await press("7 jours");
  expect(server.days).toEqual([30, 7]);
  expect(page.querySelector("[aria-pressed=true]")?.textContent).toBe("7 jours");
  expect(page.querySelector(".assistant-figures dd")?.textContent).not.toBe(before);
});
it("takes a question away", async () => {
  await open();
  const lines = page.querySelectorAll(".assistant-lines li").length;
  await press("Retirer");
  expect(server.remove).toEqual([1]);
  expect(page.querySelectorAll(".assistant-lines li")).toHaveLength(lines - 1);
});
it("says when the figures cannot be read, and tries again", async () => {
  server.isDown = true;
  await open();
  expect(page.textContent).toContain("Chiffres indisponibles");
  server.isDown = false;
  await press("Réessayer");
  expect(page.textContent).toContain("Ce qui les intéresse");
});
