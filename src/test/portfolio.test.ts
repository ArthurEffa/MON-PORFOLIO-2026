import { describe, it, expect } from "vitest";
import {
  projects,
  expertise,
  filterProjects,
  isAI,
  isFeatured,
  projectCover,
  projectFilters,
  timeline,
  timelineDate,
  training,
  linkedinUrl,
} from "@/lib/portfolio";
import { defaultEducation, defaultProfile, defaultSettings } from "@/lib/portfolio-defaults";

const project = (id: string) => projects.find((item) => item.id === id);
const publicTexts = [
  ...projects.flatMap((p) => [p.name, p.org, p.subtitle, p.role, p.context, p.result, ...p.actions]),
  ...timeline.flatMap((t) => [t.date, t.dateEn ?? "", t.role, t.desc]),
  ...training.flatMap((t) => [t.title, t.kind, t.text]),
  ...defaultEducation.map((e) => e.title),
  defaultProfile.intro,
  defaultProfile.proof ?? "",
  defaultProfile.aboutIntro,
  ...defaultProfile.aboutWork,
  defaultProfile.contactIntro,
  ...defaultProfile.results.flatMap((r) => [r.value, r.label]),
  defaultSettings.seoDescription,
].flatMap((text) => (typeof text === "string" ? [text] : [text.fr, text.en]));

describe("Portfolio content rules", () => {
  it("shows four featured projects first, in the requested order", () => {
    expect(projects.filter(isFeatured).map((p) => p.id)).toEqual([
      "minerva-hq",
      "safewings-gestock",
      "agents-business-plans",
      "droo-vtc",
    ]);
    expect(projects.slice(0, 4).every(isFeatured)).toBe(true);
  });
  it("lists the five other projects after them", () => {
    expect(projects.filter((p) => !isFeatured(p)).map((p) => p.id)).toEqual([
      "sentinelle-uptime",
      "pakazure",
      "ova-recettes",
      "parlym-stocks",
      "seavantis",
    ]);
  });
  it("keeps the Garoua training out of the projects and of the experience timeline", () => {
    expect(project("formation-garoua")).toBeUndefined();
    expect(timeline.some((item) => item.company === "Garoua")).toBe(false);
    expect(training.find((item) => item.id === "garoua-2026")?.photos).toHaveLength(4);
  });
  it("lists the four impact entries, with the three JCIA photos", () => {
    expect(training.map((item) => item.id)).toEqual(["garoua-2026", "bcs-2025", "eisam-2026", "enspy-jcia-2025"]);
    expect(training.find((item) => item.id === "enspy-jcia-2025")?.photos).toHaveLength(3);
  });
  it("does not present Droo Mobility as an AI project", () => {
    const droo = project("droo-vtc");
    expect(droo && isAI(droo)).toBe(false);
    expect(droo?.tools).not.toContain("Agents IA");
    expect(droo?.result.fr).toContain("prévu pour la V2");
  });
  it("never mentions the CVs or missing figures in public texts", () => {
    for (const text of publicTexts) {
      expect(text).not.toMatch(/\bCVs?\b/);
      expect(text).not.toMatch(/aucun (gain|résultat)|inventé|No numerical/i);
    }
  });
  it("writes each date in one language only", () => {
    for (const item of timeline) {
      expect(timelineDate(item, "fr")).not.toContain("/");
      expect(timelineDate(item, "en")).not.toContain("/");
    }
    const internship = timeline.find((item) => item.id === "exp-02");
    expect(internship && timelineDate(internship, "fr")).toBe("Janvier – Juillet 2026");
    expect(internship && timelineDate(internship, "en")).toBe("January – July 2026");
  });
  it("names the engineering degree correctly", () => {
    const degree = defaultEducation[0];
    expect(degree?.title.fr).toBe("Diplôme d’ingénieur en génie logiciel");
    expect(degree?.school).toBe("École Nationale Supérieure Polytechnique de Douala");
    expect(degree?.year).toBe("2023–2026");
  });
  it("keeps exactly three key figures", () => {
    expect(defaultProfile.results.map((r) => r.value.fr)).toEqual(["3 jours → ½ journée", "≈ 350", "1,5×"]);
  });
  it("describes each project with at most three actions", () => {
    for (const p of projects) expect(p.actions.length).toBeLessThanOrEqual(3);
  });
  it("offers the four project filters and falls back to every project", () => {
    expect(projectFilters.map((f) => f.id)).toEqual(["ia", "logiciel", "pilotage", "si"]);
    expect(filterProjects(projects, "pilotage").map((p) => p.id)).toEqual(["minerva-hq", "droo-vtc", "parlym-stocks"]);
    expect(filterProjects(projects, "unknown")).toEqual(projects);
    expect(filterProjects(projects, undefined)).toHaveLength(9);
  });
  it("links each experience to an existing project only", () => {
    for (const item of timeline) {
      if (item.projectId) expect(project(item.projectId)).toBeDefined();
    }
  });
  it("associates the supplied live links and screenshots with their projects", () => {
    for (const [id, url] of [
      ["minerva-hq", "https://hq.minervax.co"],
      ["sentinelle-uptime", "https://sentinelleuptime.lovable.app"],
      ["droo-vtc", "https://droomobility.co"],
      ["safewings-gestock", "https://gestock.saas.safewings-insur.cm/login"],
    ] as const) {
      expect(project(id)?.liveUrl).toBe(url);
      expect(project(id) && projectCover(project(id)!)).toBeDefined();
    }
    expect(project("pakazure")?.photo?.url).toContain("kribi-2024-accompagnement.jpg");
    expect(project("agents-business-plans") && projectCover(project("agents-business-plans")!)).toBeUndefined();
  });
  it("presents artificial intelligence as the first of six skill areas", () => {
    expect(expertise[0]?.id).toBe("ia");
    expect(expertise).toHaveLength(6);
  });
  it("points to Arthur Effa's LinkedIn profile", () =>
    expect(linkedinUrl).toBe("https://www.linkedin.com/in/arthur-effa/"));
});
