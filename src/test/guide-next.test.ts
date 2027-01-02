import { describe, expect, it } from "vitest";
import type { Reply } from "@/lib/agent/reply";
import { guideOf, owner } from "@/lib/guide-answers";
import type { Ask } from "@/lib/guide-memory";
import { leads, nextAsks } from "@/lib/guide-next";

const ask = (question: string, about = owner, more: Partial<Ask> = {}): Ask => ({ about, topic: guideOf(about)?.topics.findIndex(({ question: { fr } }) => fr === question) ?? -1, ...more });
const typed = (reply: Reply, about = owner): Ask => ({ about, topic: -1, typed: "Une question ?", reply });
const offered = (asks: Ask[], at?: string, isOpen = true) => nextAsks(asks, at, () => true, isOpen).map(({ about, topic, written }) => written ?? `${about}: ${guideOf(about)?.topics[topic]?.question.fr}`);
const safewings = "safewings-gestock";
const answered = (sheet = `project/${safewings}`): Reply => ({ status: "answered", text: "Oui.", sheet, next: { question: "Comment la base est-elle protégée ?", sheet } });

describe("questions to go on with", () => {
  it("only offers questions that exist", () => {
    for (const lead of leads) expect(guideOf(owner)?.topics.some(({ question }) => question.fr === lead)).toBe(true);
    expect(offered([])).toEqual([]);
  });
  it("stays on the project that was talked about", () => {
    expect(offered([ask("À quoi ça sert ?", safewings)], "hero")).toEqual(["safewings-gestock: Son rôle ?", "safewings-gestock: Et l’IA ?"]);
  });
  it("starts with the section, and never asks twice", () => {
    expect(offered([ask("Son poste ?")], "experience")).toEqual(["arthur: Ses atouts ?", "arthur: Ses projets ?"]);
    expect(offered([ask("Son poste ?"), ask("Ses atouts ?")], "experience")).toEqual(["arthur: Ses projets ?", "arthur: Il forme qui ?"]);
  });
  it("does not ask for the projects again once they were listed", () => {
    expect(offered([typed({ status: "answered", text: "Voici :", sheet: "projects" })], "projects")).not.toContain("arthur: Ses projets ?");
  });
  it("speaks of the project it led to", () => {
    expect(offered([ask("Son expérience en IA ?", owner, { to: safewings, choice: "arrived" })], safewings)[0]).toMatch(/^safewings-gestock/);
  });
  it("leads to the owner when the site does not answer", () => {
    for (const status of ["unstated", "opinion", "offTopic"] as const) expect(offered([typed({ status })], "hero")[0]).toBe("arthur: Le contacter ?");
  });
});

describe("the way to the owner", () => {
  const three = [ask("À quoi ça sert ?", safewings), ask("Son rôle ?", safewings), typed(answered("jobs"))];
  it("is one of the two suggestions from the third question", () => {
    expect(offered(three.slice(0, 2), "hero")).not.toContain("arthur: Le contacter ?");
    expect(offered(three, "hero")).toEqual(["Comment la base est-elle protégée ?", "arthur: Le contacter ?"]);
  });
  it("is not insisted on once it was offered", () => {
    expect(offered([...three.slice(0, 2), { ...ask("Et l’IA ?", safewings), invite: "declined" }], "hero")).not.toContain("arthur: Le contacter ?");
  });
});

describe("the question the AI suggests", () => {
  it("comes with one that moves forward: his role, then how to reach him", () => {
    expect(offered([typed(answered(), safewings)], "hero")).toEqual(["Comment la base est-elle protégée ?", "safewings-gestock: Son rôle ?"]);
    expect(offered([ask("Son rôle ?", safewings), typed(answered("jobs"), safewings)], "hero")[1]).toBe("arthur: Le contacter ?");
  });
  it("leaves the subject after two questions, and goes when no question is left", () => {
    expect(offered([ask("Son rôle ?", safewings), typed(answered(), safewings)], "hero")).not.toContain("Comment la base est-elle protégée ?");
    expect(offered([typed(answered(), safewings)], "hero", false)).toEqual(["safewings-gestock: À quoi ça sert ?", "safewings-gestock: Son rôle ?"]);
  });
});
