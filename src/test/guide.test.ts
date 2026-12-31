import { describe, expect, it } from "vitest";
import { answerTo, guides, ownerGuide, type Guide } from "@/lib/guide-answers";
import { alongside, arrival, bow, climb, leanTo, pointAt, seenFrom } from "@/lib/guide-path";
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

describe("questions about the owner", () => {
  it("answers in both languages, without a city", () => {
    for (const text of ownerGuide.topics.flatMap(({ question, answer }) => [question, answer])) {
      expect(text.fr).not.toBe("");
      expect(text.en).not.toBe("");
      expect(text.fr + text.en).not.toMatch(/—|Douala/);
    }
  });
  it("finds who he is, his job and how to reach him", () => {
    expect(topicOf(ownerGuide, "C’est qui ?")?.question.fr).toBe("Qui est Arthur ?");
    expect(topicOf(ownerGuide, "What is his job?")?.question.en).toBe("His job?");
    expect(topicOf(ownerGuide, "Comment le joindre ?")?.question.fr).toBe("Le contacter ?");
    expect(answerTo(ownerGuide, "Quelle heure ?")).toBe(-1);
  });
  it("has questions of its own for each section", () => {
    for (const place of ["projects", "others", "experience", "training", "skills", "contact"]) expect(ownerGuide.topics.filter(({ places }) => places?.includes(place)).length).toBe(2);
    expect(topicOf(ownerGuide, "Il forme qui ?")?.question.fr).toBe("Il forme qui ?");
  });
  it("never gives him Minerva alone", () => {
    for (const { answer } of ownerGuide.topics) expect(answer.fr).not.toMatch(/(créé|développé|conçu) Minerva/);
  });
});

describe("flight of the star", () => {
  const [from, to] = [{ x: 300, y: 500 }, { x: 320, y: 1600 }];
  const line = alongside(from, 1400, to);
  it("goes from one stop to the other along the free column", () => {
    expect(pointAt(line, 0)).toEqual(from);
    expect(pointAt(line, line.length)).toEqual(to);
    expect(pointAt(line, line.length / 2).x).toBeCloseTo(1400);
  });
  it("leans towards a mouse that is near, a little", () => {
    const star = { x: 100, y: 100 };
    expect(leanTo(star, { x: 300, y: 100 })).toEqual({ x: 0, y: 0 });
    expect(leanTo(star, star)).toEqual({ x: 0, y: 0 });
    expect(leanTo(star, { x: 160, y: 100 })).toEqual({ x: 3, y: 0 });
    for (let x = 101; x < 220; x++) expect(leanTo(star, { x, y: 100 }).x).toBeLessThanOrEqual(6);
  });
  it("comes from below when the page goes back up", () => {
    const way = climb(from, 1400, 600, 60);
    expect(pointAt(way, 0)).toEqual({ x: 1400, y: 1100 });
    expect(pointAt(way, way.length)).toEqual(from);
    expect(Math.min(...way.points.map(({ y }) => y))).toBeGreaterThanOrEqual(from.y);
  });
  it("stays in the left margin between two titles, and on the screen", () => {
    for (const x of [34, 42, 210]) {
      const across = bow({ x, y: 500 }, { x, y: 1600 }).points.map((point) => point.x);
      expect(Math.max(...across)).toBe(x);
      expect(Math.min(...across)).toBeGreaterThan(12);
    }
  });
  it("starts at the edge of the screen when it comes from further away", () => {
    expect(seenFrom(line, 0, 2000)).toBe(0);
    expect(pointAt(line, seenFrom(line, 1200, 2000)).y).toBeGreaterThan(1100);
    expect(pointAt(arrival(to, 90, 56), 0)).toEqual({ x: 410, y: 1544 });
  });
});
