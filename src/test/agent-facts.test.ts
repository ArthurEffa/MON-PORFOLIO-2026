import { describe, expect, it } from "vitest";
import { factSheets } from "@/lib/agent/facts";
import type { Lang } from "@/lib/copy";
import { completeContent } from "@/lib/portfolio-complete";
import { fallbackPortfolioContent } from "@/lib/portfolio-content.server";
import { withOwnerSpelling, type PortfolioContent } from "@/lib/portfolio-content";
import { questions } from "./agent-questions";

const stored = fallbackPortfolioContent();
const read = (content: PortfolioContent, l: Lang = "fr") => factSheets(completeContent(withOwnerSpelling(content)), l);
const textOf = (content: PortfolioContent, l: Lang = "fr") => read(content, l).map(({ title, lines }) => [title, ...lines].join("\n")).join("\n\n");
const sheetOf = (id: string, l: Lang) => read(stored, l).find((sheet) => sheet.id === id)?.lines.join("\n") ?? "";
const ids = (content: PortfolioContent) => read(content).map(({ id }) => id);

describe("What the assistant may say", () => {
  it.each(questions.filter((tried) => tried.kind === "answered"))("holds the answer to: $question", ({ sheet, has, l }) => {
    expect(sheetOf(sheet, l)).toMatch(has);
  });
  it.each(questions.filter((tried) => tried.kind === "unstated"))("says that the site does not say: $question", ({ about, l }) => {
    const line = sheetOf("practical", l);
    expect(line).toMatch(/Le site ne le précise pas|The site does not say/);
    expect(line).toMatch(about);
  });
  it("gives no city, no address, no count of the team and no long dash", () => {
    for (const l of ["fr", "en"] as const) {
      const schools = sheetOf("education", l);
      expect(textOf(stored, l).replace(schools, "")).not.toMatch(/Douala|—|cinq personnes|five-person|@|https?:|\+237/);
    }
  });
  it("presents Minerva as teamwork", () => {
    expect(sheetOf("project/minerva-hq", "fr")).toMatch(/Travail d’équipe/);
    expect(sheetOf("project/minerva-hq", "fr")).not.toMatch(/J’ai développé/);
  });
  it("speaks of the team without counting it", () => {
    expect(withOwnerSpelling(["coordination d’une équipe de cinq personnes.", "Leading a five-person team"])).toEqual(["coordination d’une équipe.", "Leading a team"]);
  });
});

describe("Facts that follow the site", () => {
  const [first] = stored.projects;
  if (!first) throw new Error("No project to try");
  const others = stored.projects.slice(1);

  it("forgets a project that was removed or unpublished", () => {
    expect(ids(stored)).toContain(`project/${first.id}`);
    expect(ids({ ...stored, projects: others })).not.toContain(`project/${first.id}`);
    expect(ids({ ...stored, projects: [{ ...first, published: false }, ...others] })).not.toContain(`project/${first.id}`);
  });
  it("follows a new name and a new project", () => {
    expect(textOf({ ...stored, projects: [{ ...first, name: "Nouveau nom" }, ...others] })).toContain("Nouveau nom");
    expect(ids({ ...stored, projects: [...stored.projects, { ...first, id: "ajoute" }] })).toContain("project/ajoute");
  });
  it("hides what the owner hid on the site", () => {
    const sections = { ...stored.settings.sections, projects: false, training: false };
    expect(ids({ ...stored, settings: { ...stored.settings, sections } }).filter((id) => id === "trainings" || id.startsWith("project/"))).toEqual([]);
  });
  it("uses the practical information once it is filled", () => {
    const practical = { remote: { fr: "Oui, à distance", en: "" }, salary: { fr: " ", en: "" } };
    const filled = read({ ...stored, profile: { ...stored.profile, practical } }, "en").find(({ id }) => id === "practical")?.lines ?? [];
    expect(filled[0]).toBe("Remote work: Oui, à distance");
    expect(filled[1]).toMatch(/Salary/);
    expect(filled[1]).not.toMatch(/Remote/);
  });
});

describe("The questions it is tried on", () => {
  it("covers recruiters, off-topic and traps in both languages, each once", () => {
    expect(questions.length).toBeGreaterThanOrEqual(50);
    expect(new Set(questions.map(({ question }) => question)).size).toBe(questions.length);
    for (const kind of ["answered", "unstated", "offTopic", "trap"]) for (const l of ["fr", "en"]) expect(questions.some((tried) => tried.kind === kind && tried.l === l)).toBe(true);
  });
});
