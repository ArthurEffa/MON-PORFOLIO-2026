import { describe, expect, it } from "vitest";
import { findAnswer, guideOf, owner } from "@/lib/guide-answers";
import type { Ask } from "@/lib/guide-memory";
import { leads, nextAsks } from "@/lib/guide-next";

const ask = (question: string, more: Partial<Ask> = {}): Ask => ({ ...findAnswer(owner, question), ...more });
const offered = (asks: Ask[], at?: string) => nextAsks(asks, at).map(({ about, topic }) => `${about}: ${guideOf(about)?.topics[topic]?.question.fr}`);

describe("questions to go on with", () => {
  it("only offers questions that exist", () => {
    for (const lead of leads) expect(guideOf(owner)?.topics.some(({ question }) => question.fr === lead)).toBe(true);
    expect(offered([])).toEqual([]);
  });
  it("stays on the project that was talked about", () => {
    expect(offered([ask("C’est quoi Safewings ?")], "hero")).toEqual(["safewings-gestock: Son rôle ?", "safewings-gestock: Et l’IA ?"]);
  });
  it("starts with the section, and never asks twice", () => {
    expect(offered([ask("Son poste ?")], "experience")).toEqual(["arthur: Ses points forts ?", "arthur: Ses projets ?"]);
    expect(offered([ask("Son poste ?"), ask("Ses points forts ?")], "experience")).toEqual(["arthur: Ses projets ?", "arthur: Il forme qui ?"]);
  });
  it("speaks of the project it led to", () => {
    expect(offered([ask("Et l’IA ?", { to: "safewings-gestock", choice: "arrived" })], "safewings-gestock")[0]).toMatch(/^safewings-gestock/);
  });
  it("leads to the owner when the site does not answer", () => {
    expect(offered([ask("Quel est son salaire ?")], "hero")[0]).toBe("arthur: Le contacter ?");
  });
});

describe("a technology", () => {
  it("says yes with the project that proves it, wherever it is asked", () => {
    for (const about of [owner, "minerva-hq"]) for (const question of ["Il connaît React ?", "Does he know React?", "TypeScript ?"]) {
      const found = findAnswer(about, question);
      expect(guideOf(found.about)?.topics[found.topic]?.answer.fr).toMatch(/^Oui\. .*React/);
    }
    for (const question of ["Il connaît Python ?", "Does he know Next.js?", "Il fait du PHP ?"]) {
      const found = findAnswer(owner, question);
      expect(guideOf(found.about)?.topics[found.topic]?.answer.fr).toMatch(/^Oui\./);
    }
    expect(findAnswer(owner, "Il connaît React Native ?").topic).toBe(-1);
    expect(findAnswer(owner, "Minerva utilise React ?").about).toBe("minerva-hq");
  });
});
