import { describe, expect, it, vi } from "vitest";
import { keepQuestion, subjectOf, type Event, type Trace } from "@/lib/agent/journal";
import { hasContact, withoutContact } from "@/lib/agent/personal";
import { summarise } from "@/lib/agent/report";
import { said } from "@/lib/guide-said";
import { fakeJournal } from "./fake-journal";

const trace: Trace = { talk: "a".repeat(32), via: "written", device: "phone", l: "fr" };
const empty = () => fakeJournal({ events: [], unanswered: [] });
const event = (talk: string, minute: number, more: Partial<Event> = {}): Event => ({ talk, at: new Date(Date.UTC(2027, 0, 2, 10, minute)).toISOString(), kind: "question", status: "answered", subject: "skills", via: "written", device: "phone", l: "fr", left: 5, ...more });

const answered = (typed: string) => said.answer({ about: "arthur", topic: -1, typed, reply: { status: "answered", text: "Oui." } }, "fr");

describe("what is kept", () => {
  it("keeps the subject of an answer, never its text", async () => {
    const journal = empty();
    await keepQuestion(journal, trace, { status: "answered", subject: "skills", left: 9 }, { question: "Il connaît Python ?", about: "arthur" });
    const { events, unanswered } = await journal.read(30);
    expect(events).toMatchObject([{ kind: "question", subject: "skills", left: 9 }]);
    expect(JSON.stringify(events)).not.toContain("Python");
    expect(unanswered).toEqual([]);
  });
  it("keeps the text of a question without an answer, and nothing else with it", async () => {
    const journal = empty();
    const asked = { question: "Écrivez à moi@exemple.com ou au 06 12 34 56 78, il est libre quand ?", about: "arthur", past: [{ question: "secret", answer: "secret" }] };
    await keepQuestion(journal, trace, { status: "unstated", left: 8 }, asked);
    const { unanswered } = await journal.read(30);
    expect(Object.keys(unanswered[0] ?? {}).toSorted()).toEqual(["about", "at", "id", "question"]);
    expect(unanswered[0]?.question).toBe("Écrivez à [e-mail] ou au [numéro], il est libre quand ?");
  });
  it("leaves the years and the small numbers", () => { expect(withoutContact("En 2026, avec 300 jeunes ?")).toBe("En 2026, avec 300 jeunes ?"); });
  it("tells the visitor that their contact details were left out, and only then", () => {
    expect(answered("Il connaît Python ?")).toBe("Oui.");
    expect(hasContact("Rappelez-moi au 06 12 34 56 78")).toBe(true);
    expect(answered("Rappelez-moi au 06 12 34 56 78")).toMatch(/^Oui\. Je n’ai pas gardé vos coordonnées/);
  });
  it("keeps nothing without a trace, nor when a limit was reached", async () => {
    const journal = empty();
    await keepQuestion(journal, undefined, { status: "answered", left: 9 });
    await keepQuestion(journal, trace, { status: "day", left: 0 });
    expect((await journal.read(30)).events).toEqual([]);
  });
  it("never costs the visitor an answer", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const broken = { ...empty(), note: async () => { throw new Error("down"); } };
    await expect(keepQuestion(broken, trace, { status: "answered", left: 9 })).resolves.toBeUndefined();
  });
  it("names the subject of a prepared question", () => {
    expect(subjectOf("minerva-hq", 0)).toBe("project/minerva-hq");
    expect(subjectOf("arthur", 9)).toBe("contact");
    expect(subjectOf("unknown", 0)).toBe("more");
  });
});

describe("what is counted", () => {
  const figures = summarise({ events: [
    event("a", 0), event("a", 1, { subject: "project/minerva-hq", via: "suggested" }), event("a", 3, { subject: undefined, status: "unstated" }), event("a", 3.5, { kind: "invited", status: undefined, subject: undefined }), event("a", 3.6, { kind: "accepted", status: undefined, subject: undefined }), event("a", 4, { kind: "contact", status: undefined, subject: undefined }), event("a", 5, { kind: "wrote", status: undefined, subject: undefined }),
    event("b", 0, { l: "en", device: "computer", left: 0 }), event("b", 1, { status: "failed", subject: undefined }), event("b", 2, { kind: "stayed", status: undefined, subject: undefined }),
    // A link followed before any question is not a conversation.
    event("c", 0, { kind: "contact", status: undefined, subject: undefined }),
  ] });
  it("counts conversations and questions, without failures", () => { expect(figures).toMatchObject({ talks: 2, questions: 4, seconds: 180, contacts: 1 }); });
  it("says where they stop", () => { expect(figures.stops).toEqual([1, 0, 1, 0, 0, 0, 0, 0, 0, 0]); });
  it("ranks the subjects, and says what came before the contact", () => {
    expect(figures.subjects[0]).toEqual({ name: "skills", count: 2 });
    expect(figures.before).toEqual([{ name: "unstated", count: 1 }]);
  });
  it("follows the way to the contact", () => { expect(figures.steps).toEqual({ started: 2, continued: 1, contact: 1, wrote: 1 }); });
  it("counts the details", () => { expect(figures.details).toEqual({ went: 0, offers: 1, invited: 1, accepted: 1, suggested: 1, limit: 1, phone: 1, english: 1, failed: 1 }); });
  it("holds without anything", () => { expect(summarise({ events: [] })).toMatchObject({ talks: 0, questions: 0, seconds: undefined, subjects: [] }); });
});
