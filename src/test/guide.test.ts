import { describe, expect, it } from "vitest";
import { answerTo, guides, type Guide } from "@/lib/guide-answers";
import { projects } from "@/lib/portfolio";

const all = Object.entries(guides).flatMap(([id, guide]) => (guide ? [{ id, guide }] : []));
const guideOf = (id: string): Guide => {
  const guide = guides[id];
  if (!guide) throw new Error(`No guide for ${id}`);
  return guide;
};

const topicOf = (guide: Guide, question: string) => guide.topics[answerTo(guide, question)];

describe("guide of the projects", () => {
  it("answers in both languages, about existing projects", () => {
    for (const { id, guide } of all) {
      expect(projects.some((project) => project.id === id)).toBe(true);
      for (const text of [guide.keep, ...guide.topics.flatMap(({ question, answer }) => [question, answer])]) {
        expect(text.fr).not.toBe("");
        expect(text.en).not.toBe("");
        expect(text.fr + text.en).not.toMatch(/—|Douala/);
      }
    }
  });
  it("finds the topic of a free question", () => {
    const sentinelle = guideOf("sentinelle-uptime");
    expect(topicOf(sentinelle, "Quelles technologies ?")?.question.fr).toBe("Technique");
    expect(topicOf(sentinelle, "Il l’a développé seul ?")?.question.fr).toBe("Son rôle ?");
    expect(topicOf(guideOf("safewings-gestock"), "How does the AI agent work?")?.question.en).toBe("And the AI?");
  });
  it("finds nothing rather than a wrong answer", () => {
    for (const { guide } of all) for (const question of ["Combien ça coûte ?", "Quelle heure est-il ?", "?!", "Is he any good?"]) expect(answerTo(guide, question)).toBe(-1);
  });
  it("presents Minerva as teamwork and the Droo agent as planned", () => {
    const minerva = guideOf("minerva-hq");
    expect(minerva.keep.fr).toContain("En équipe");
    expect(minerva.topics.find(({ question }) => question.fr === "Son rôle ?")?.answer.fr).toContain("travail d’équipe");
    for (const { answer } of minerva.topics) expect(answer.fr).not.toMatch(/Arthur a (créé|développé|conçu)/);
    expect(guideOf("droo-vtc").topics.find(({ question }) => question.fr === "Et l’IA ?")?.answer.fr).toContain("prévu");
  });
});
