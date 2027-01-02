import { beforeEach, describe, expect, it } from "vitest";
import { guideOf, guides, owner, ownerGuide } from "@/lib/guide-answers";
import { decide, dropOffer, isPending, isWaiting, rememberAsk, settle, withdraw, type Ask } from "@/lib/guide-memory";
import { nextAsks } from "@/lib/guide-next";
import { aboutOf, destinationOf, destinationOfSheet, isInSight, places, type Look } from "@/lib/guide-places";


const home: Look = { page: undefined, see: (place) => (place.startsWith("page/") || ["seavantis", "pakazure"].includes(place) ? "missing" : "away"), isPublished: () => true };
const onPage = (page: string): Look => ({ ...home, page, see: (place) => (place === "contact" ? "away" : "missing") });
const isOnSite = (project: string) => project !== "seavantis";
const leadsTo = (at: string, about: string, question: string, look = home) => destinationOf(about, guideOf(about)?.topics.findIndex(({ question: { fr } }) => fr === question) ?? -1, at, look);
const saved = (): Ask[] => JSON.parse(sessionStorage.getItem("guide-talk-2") ?? "[]");

describe("where the guide offers to go", () => {
  it("only knows places of the list", () => {
    for (const { to } of ownerGuide.topics) if (to) expect(places[to] ?? places[`page/${to}`]).toBeDefined();
    for (const id of Object.keys(guides)) expect(places[`page/${id}`]).toBeDefined();
    for (const place of Object.values(places)) for (const text of [place?.to, place?.here]) expect(`${text?.fr}${text?.en}`).not.toMatch(/—|Douala|undefined/);
  });
  it("leads from a question to its place", () => {
    expect(leadsTo("hero", "minerva-hq", "À quoi ça sert ?")).toBe("minerva-hq");
    expect(leadsTo("hero", owner, "Il forme qui ?")).toBe("training");
    expect(leadsTo("experience", owner, "Ses projets ?")).toBe("projects");
    expect(leadsTo("droo-vtc", owner, "Le contacter ?")).toBe("contact");
  });
  it("offers nothing when already there, unknown or missing from the page", () => {
    expect(leadsTo("contact", owner, "Le contacter ?")).toBeUndefined();
    expect(leadsTo("minerva-hq", "minerva-hq", "À quoi ça sert ?")).toBeUndefined();
    expect(leadsTo("minerva-hq", owner, "Ses projets ?")).toBeUndefined();
    expect(leadsTo("hero", owner, "Inconnue ?")).toBeUndefined();
    expect(leadsTo("hero", "minerva-hq", "À quoi ça sert ?", { ...home, isPublished: () => false })).toBeUndefined();
    expect(leadsTo("hero", owner, "Il forme qui ?", { ...home, see: () => "missing" })).toBeUndefined();
  });
  it("leads to the page of a project", () => {
    expect(leadsTo("minerva-hq", "minerva-hq", "Son rôle ?")).toBe("page/minerva-hq");
    expect(leadsTo("hero", "seavantis", "À quoi ça sert ?")).toBe("page/seavantis");
    expect(leadsTo("page/droo-vtc", "minerva-hq", "À quoi ça sert ?", onPage("droo-vtc"))).toBe("page/minerva-hq");
    expect(leadsTo("page/droo-vtc", "droo-vtc", "Son rôle ?", onPage("droo-vtc"))).toBeUndefined();
  });
  it("leads from the sheet the AI used to its place", () => {
    expect(destinationOfSheet("project/minerva-hq", "hero", home)).toBe("minerva-hq");
    expect(destinationOfSheet("project/minerva-hq", "minerva-hq", home)).toBe("page/minerva-hq");
    expect(destinationOfSheet("jobs", "hero", home)).toBe("experience");
    expect(destinationOfSheet("education", "hero", home)).toBe("skills");
    for (const sheet of ["owner", "practical", "more", "", "project/inconnu", "https://exemple.com"]) expect(destinationOfSheet(sheet, "hero", home)).toBeUndefined();
    expect(aboutOf("project/minerva-hq")).toBe("minerva-hq");
    expect(aboutOf("jobs")).toBe(owner);
  });
  it("no longer suggests anything about a project that left the site", () => {
    expect(nextAsks([{ about: "seavantis", topic: 0 }], "hero", isOnSite).every(({ about }) => about === owner)).toBe(true);
  });
  it("leads from a page back to the sections of the home page", () => {
    expect(leadsTo("page/droo-vtc", owner, "Il forme qui ?", onPage("droo-vtc"))).toBe("training");
    for (const id of Object.keys(guides)) expect(leadsTo(id, owner, "Il forme qui ?", onPage(id))).toBe("training");
    expect(leadsTo("actions", owner, "Le contacter ?", onPage("droo-vtc"))).toBe("contact");
  });
  it("knows what the visitor already sees", () => {
    // Header of 80, screen of 800: a project beside this one, the next row, then a title near the top, at the bottom and passed.
    expect(isInSight({ top: 200, bottom: 600 }, true, 80, 800)).toBe(true);
    expect(isInSight({ top: 700, bottom: 1100 }, true, 80, 800)).toBe(false);
    expect(isInSight({ top: 150, bottom: 210 }, false, 80, 800)).toBe(true);
    expect(isInSight({ top: 720, bottom: 780 }, false, 80, 800)).toBe(false);
    expect(isInSight({ top: -300, bottom: -240 }, false, 80, 800)).toBe(false);
  });
});

describe("a typed question", () => {
  it("waits for its answer, then keeps it", () => {
    const asked: Ask = { about: owner, topic: -1, typed: "Il connaît React ?" };
    rememberAsk(asked);
    expect(isPending(saved().at(-1))).toBe(true);
    settle(asked, { status: "answered", text: "Oui.", sheet: "skills" }, { about: owner, to: "skills" });
    expect(saved().at(-1)).toMatchObject({ typed: "Il connaît React ?", to: "skills", reply: { text: "Oui." } });
  });
  it("is left out when it is asked again", () => {
    const asked: Ask = { about: owner, topic: -1, typed: "Encore ?", reply: { status: "failed" } };
    rememberAsk(asked);
    withdraw(asked);
    expect(saved().some(({ typed }) => typed === "Encore ?")).toBe(false);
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
