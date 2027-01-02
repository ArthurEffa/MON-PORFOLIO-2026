import { beforeEach, describe, expect, it } from "vitest";
import { findAnswer, guides, owner, ownerGuide } from "@/lib/guide-answers";
import { decide, dropOffer, isWaiting, rememberAsk, type Ask } from "@/lib/guide-memory";
import { destinationOf, isInSight, places } from "@/lib/guide-places";

const everywhere = () => true;
const leadsTo = (at: string, question: string, isOnPage: (place: string) => boolean = everywhere) => {
  const { about, topic } = findAnswer(at in guides ? at : owner, question);
  return destinationOf(about, topic, at, isOnPage);
};
const saved = (): Ask[] => JSON.parse(sessionStorage.getItem("guide-talk") ?? "[]");

describe("where the guide offers to go", () => {
  it("only knows places of the list", () => {
    for (const { to } of ownerGuide.topics) if (to) expect(places[to]).toBeDefined();
    for (const id of Object.keys(guides)) expect(places[id]).toBeDefined();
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
    expect(leadsTo("minerva-hq", "Son rôle ?")).toBeUndefined();
    expect(leadsTo("minerva-hq", "Ses projets ?")).toBeUndefined();
    expect(leadsTo("hero", "Quelle heure est-il ?")).toBeUndefined();
    expect(leadsTo("hero", "C’est quoi Minerva ?", () => false)).toBeUndefined();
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
