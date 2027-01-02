import { beforeEach, describe, expect, it } from "vitest";
import { findAnswer, guides, owner, ownerGuide } from "@/lib/guide-answers";
import { decide, dropOffer, isWaiting, rememberAsk, type Ask } from "@/lib/guide-memory";
import { nextAsks } from "@/lib/guide-next";
import { destinationOf, isInSight, places, type Look } from "@/lib/guide-places";


const home: Look = { page: undefined, see: (place) => (place.startsWith("page/") || ["seavantis", "pakazure"].includes(place) ? "missing" : "away"), isPublished: () => true };
const onPage = (page: string): Look => ({ ...home, page, see: (place) => (place === "contact" ? "away" : "missing") });
const isOnSite = (project: string) => project !== "seavantis";
const leadsTo = (at: string, question: string, look = home) => {
  const { about, topic } = findAnswer(at in guides ? at : owner, question);
  return destinationOf(about, topic, at, look);
};
const saved = (): Ask[] => JSON.parse(sessionStorage.getItem("guide-talk") ?? "[]");

describe("where the guide offers to go", () => {
  it("only knows places of the list", () => {
    for (const { to } of ownerGuide.topics) if (to) expect(places[to] ?? places[`page/${to}`]).toBeDefined();
    for (const id of Object.keys(guides)) expect(places[`page/${id}`]).toBeDefined();
    for (const place of Object.values(places)) for (const text of [place?.to, place?.here]) expect(`${text?.fr}${text?.en}`).not.toMatch(/—|Douala|undefined/);
  });
  it("leads from a question to its place", () => {
    expect(leadsTo("hero", "C’est quoi Minerva ?")).toBe("minerva-hq");
    expect(leadsTo("hero", "Il forme qui ?")).toBe("training");
    expect(leadsTo("hero", "How can I contact him?")).toBe("contact");
    expect(leadsTo("experience", "Ses projets ?")).toBe("projects");
    expect(leadsTo("droo-vtc", "Comment le joindre ?")).toBe("contact");
  });
  it("offers nothing when already there, unknown or missing from the page", () => {
    expect(leadsTo("contact", "Comment le joindre ?")).toBeUndefined();
    expect(leadsTo("minerva-hq", "À quoi ça sert ?")).toBeUndefined();
    expect(leadsTo("minerva-hq", "Ses projets ?")).toBeUndefined();
    expect(leadsTo("hero", "Quelle heure est-il ?")).toBeUndefined();
    expect(leadsTo("hero", "C’est quoi Minerva ?", { ...home, isPublished: () => false })).toBeUndefined();
    expect(leadsTo("hero", "Il forme qui ?", { ...home, see: () => "missing" })).toBeUndefined();
  });
  it("leads to the page of a project", () => {
    expect(leadsTo("minerva-hq", "Son rôle ?")).toBe("page/minerva-hq");
    expect(leadsTo("hero", "C’est quoi SEAVANTIS ?")).toBe("page/seavantis");
    expect(leadsTo("page/droo-vtc", "C’est quoi Minerva ?", onPage("droo-vtc"))).toBe("page/minerva-hq");
    expect(leadsTo("page/droo-vtc", "Et Droo, son rôle ?", onPage("droo-vtc"))).toBeUndefined();
  });
  it("no longer talks about a project that left the site", () => {
    expect(findAnswer(owner, "C’est quoi SEAVANTIS ?", isOnSite)).toEqual({ about: owner, topic: -1 });
    expect(findAnswer(owner, "C’est quoi Droo ?", isOnSite).about).toBe("droo-vtc");
    expect(nextAsks([{ about: "seavantis", topic: 0 }], "hero", isOnSite).every(({ about }) => about === owner)).toBe(true);
  });
  it("leads from a page back to the sections of the home page", () => {
    expect(leadsTo("page/droo-vtc", "Il forme qui ?", onPage("droo-vtc"))).toBe("training");
    for (const id of Object.keys(guides)) expect(leadsTo(id, "Who does he train?", onPage(id))).toBe("training");
    expect(leadsTo("actions", "Comment le joindre ?", onPage("droo-vtc"))).toBe("contact");
  });
  it("knows what the visitor already sees", () => {
    // Header of 80, screen of 800: a project beside this one, the next row, then a title near the top, at the bottom and passed.
    expect(isInSight({ top: 200, bottom: 600 }, true, 80, 800)).toBe(true);
    expect(isInSight({ top: 700, bottom: 1100 }, true, 80, 800)).toBe(false);
    expect(isInSight({ top: 150, bottom: 210 }, false, 80, 800)).toBe(true);
    expect(isInSight({ top: 720, bottom: 780 }, false, 80, 800)).toBe(false);
    expect(isInSight({ top: -300, bottom: -240 }, false, 80, 800)).toBe(false);
  });
  it("speaks of the project that is named, and of the projects when there are several", () => {
    const named = findAnswer(owner, "Il a fait Minerva seul ?");
    expect(named.about).toBe("minerva-hq");
    expect(guides["minerva-hq"]?.topics[named.topic]?.answer.fr).toContain("travail d’équipe");
    expect(leadsTo("hero", "Minerva ou Droo ?")).toBe("projects");
  });
});

describe("choice of the visitor", () => {
  beforeEach(() => rememberAsk({ about: owner, topic: 0, to: "training" }));
  it("waits until it is made, and is made once", () => {
    expect(isWaiting(saved().at(-1))).toBe(true);
    decide("stayed");
    dropOffer();
    expect(saved().at(-1)?.choice).toBe("stayed");
  });
  it("is dropped with the card", () => {
    dropOffer();
    expect(saved().at(-1)?.choice).toBe("closed");
  });
  it("keeps where to come back to", () => {
    decide("left", { at: "hero", y: 12 });
    decide("arrived");
    expect(saved().at(-1)).toMatchObject({ choice: "arrived", from: { at: "hero", y: 12 } });
  });
});
