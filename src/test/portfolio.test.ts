import { describe, it, expect } from "vitest";
import { guides } from "@/lib/guide-answers";
import {
  projects,
  expertise,
  isAI,
  isFeatured,
  projectCover,
  timeline,
  timelineDate,
  training,
  linkedinUrl,
} from "@/lib/portfolio";
import { defaultEducation, defaultProfile, defaultSettings } from "@/lib/portfolio-defaults";

import { completeContent, kribiTraining } from "@/lib/portfolio-complete";
import { withOwnerSpelling, type PortfolioContent } from "@/lib/portfolio-content";
import { defaultTexts, siteText, textGroups } from "@/lib/site-texts";

const content: PortfolioContent = {
  profile: defaultProfile, settings: defaultSettings, projects, expertise, timeline, training,
  education: defaultEducation, complementary: [], media: [],
};
const minervaWith = (more: object) => completeContent({ ...content, projects: projects.filter(({ id }) => id === "minerva-hq").map((item) => ({ ...item, ...more })) }).projects[0];
const trainingIds = (settings: PortfolioContent["settings"]) =>
  completeContent({ ...content, settings }).training.map((item) => item.id);
const shownTitle = (fr: string) => completeContent({ ...content, profile: { ...defaultProfile, intro: { fr, en: "Title" } } }).profile.intro.fr;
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
  it("shows the current title over the one stored before, and keeps a title written in the administration", () => {
    expect(shownTitle("J’intègre l’IA dans les logiciels de gestion des entreprises.")).toBe(defaultProfile.intro.fr);
    expect(shownTitle("Mon titre")).toBe("Mon titre");
  });
  it("says what the owner monitors in his job, even when the older text is stored", () => {
    const stored = { fr: "Pilotage d’une équipe de cinq personnes, produits IA, supervision et accompagnement des collaborateurs.", en: "Leading" };
    const [job] = completeContent(withOwnerSpelling({ ...content, timeline: timeline.slice(0, 1).map((item) => ({ ...item, desc: stored })) })).timeline;
    expect(job?.desc.fr).toContain("surveillance des services informatiques");
  });
  it("shows four featured projects first, in the requested order", () => {
    expect(projects.filter(isFeatured).map((p) => p.id)).toEqual([
      "minerva-hq",
      "safewings-gestock",
      "droo-vtc",
      "sentinelle-uptime",
    ]);
  });
  it("lists the five other projects after them", () => {
    expect(projects.filter((p) => !isFeatured(p)).map((p) => p.id)).toEqual([
      "agents-business-plans",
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
    expect(defaultProfile.results.map((r) => r.value.fr)).toEqual(["3 jours → ½ journée", "+300", "1,5×"]);
  });
  it("describes each project with at most five actions", () => {
    for (const p of projects) expect(p.actions.length).toBeLessThanOrEqual(5);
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
  it("lets the administration change every fixed text, once each", () => {
    const keys = textGroups.flatMap((group) => group.fields.map((field) => field.key));
    expect(keys.toSorted()).toEqual(Object.keys(defaultTexts).toSorted());
  });
  it("shows the saved text, the French one when English is missing, and nothing for an emptied figure", () => {
    const texts = { "home.button": { fr: "Mes projets", en: "" }, "figure1.value": { fr: "", en: "" } };
    expect(siteText(texts, "home.button", "en")).toBe("Mes projets");
    expect(siteText(texts, "figure1.value", "fr")).toBe("");
    expect(siteText(texts, "figure2.value", "fr")).toBe("9");
  });
  it("never replaces a saved value by the one of the code", () => {
    const saved = { short: { fr: "Ma phrase", en: "My line" }, shownRole: { fr: "Mon poste", en: "My job" }, technologies: ["Go"], teamWork: false, home: false };
    const [first] = completeContent({ ...content, projects: projects.slice(0, 1).map((item) => ({ ...item, ...saved })) }).projects;
    expect(first).toMatchObject(saved);
  });
  it("places the managers in Garoua, and gives no number for BCS, even when the older texts are stored", () => {
    const older = new Map([
      ["garoua-2026", "300 jeunes formés à l’IA générative pour créer, financer, développer et promouvoir leurs projets."],
      ["bcs-2025", "Environ 50 managers et cadres formés à l’IA générative ; accompagnement des équipes sur plusieurs jours."],
    ]);
    const stored = training.map((item) => ({ ...item, text: { fr: older.get(item.id) ?? item.text.fr, en: item.text.en } }));
    const shown = completeContent(withOwnerSpelling({ ...content, training: stored })).training;
    const textOf = (id: string) => shown.filter((item) => item.id === id).map(({ text, short }) => `${text.fr} ${short?.fr}`).join("");
    expect(textOf("garoua-2026")).toMatch(/300 jeunes.*50 managers/);
    expect(textOf("bcs-2025")).toContain("Une équipe");
    expect(textOf("bcs-2025")).not.toMatch(/\d/);
  });
  it("no longer shows the sign the owner refuses, even when it is stored", () => {
    const stored = { value: { fr: "≈ 350", en: "≈ 350" }, proof: { fr: "≈ 350 personnes formées", en: "≈ 350 people trained" } };
    expect(withOwnerSpelling(stored)).toEqual({ value: { fr: "+300", en: "300+" }, proof: { fr: "environ 350 personnes formées", en: "about 350 people trained" } });
  });
  it("tells what the AI does in Safewings and at BCS, even when the older lines are stored", () => {
    const older = new Map([
      ["safewings-gestock", "J’ai intégré un agent conversationnel et un agent assistant qui vérifient les ventes, les créent après validation humaine et aident à l’analyse et au support, le tout testé en bêta interne."],
      ["agents-business-plans", "J’ai créé des agents GPT spécialisés (RAG) sur le droit camerounais et le Code général des impôts."],
    ]);
    const stored = projects.map((item) => ({ ...item, name: item.name.replace("Assistant IA pour", "Agents IA pour"), actions: older.has(item.id) ? [{ fr: older.get(item.id) ?? "", en: "-" }] : item.actions }));
    const shown = completeContent({ ...content, projects: stored }).projects;
    const linesOf = (id: string) => shown.find((item) => item.id === id)?.actions.map(({ fr }) => fr) ?? [];
    expect(linesOf("safewings-gestock")).toHaveLength(3);
    expect(linesOf("safewings-gestock")[0]).toContain("fichier Excel");
    expect(linesOf("agents-business-plans")[0]).toContain("cite les articles");
    const bcs = JSON.stringify([shown.find((item) => item.id === "agents-business-plans"), timeline.filter((job) => job.projectId === "agents-business-plans"), guides["agents-business-plans"]]).replaceAll("agents-business-plans", "");
    expect(bcs).not.toMatch(/agent/i);
  });
  it("explains Minerva and its problem, even when the older context is stored, and keeps what the owner wrote", () => {
    const older = { fr: "Développement du workspace IA et de la page de présentation d’un SaaS de gestion financière.", en: "-" };
    expect(minervaWith({ context: older })?.context.fr).toContain("petites entreprises de services");
    expect(minervaWith({})?.problem?.fr).toContain("Excel");
    const old = { url: "/a/minerva-hq.webp", width: 1, height: 1, alt: older, caption: older };
    expect(minervaWith({ photo: old, photos: undefined })?.photos).toHaveLength(4);
    expect(minervaWith({ photo: { ...old, url: "/api/media/1" }, photos: undefined })?.photo?.url).toBe("/api/media/1");
    const stored = withOwnerSpelling([{ fr: "J’ai développé un agent qui crée factures et écritures à partir de consignes ou de justificatifs, en calculant HT, TVA et retenues à la source.", en: "-" }]);
    expect(minervaWith({ actions: stored })?.actions[0]?.fr).toContain("fusionné le chatbot");
    const dropped = { fr: "J’ai coordonné les tutoriels vidéo publiés sur YouTube.", en: "-" };
    const storedRow = minervaWith({ actions: [...stored, dropped], aiFunctions: undefined, result: { fr: "Un workspace IA intégré aux opérations financières.", en: "-" } });
    expect(storedRow?.actions).toHaveLength(1);
    expect(minervaWith({ tools: ["Supabase", "Tests bêta"] })?.tools).toEqual(["Supabase"]);
    expect(storedRow?.aiFunctions).toHaveLength(3);
    expect(storedRow?.result.fr).toContain("IA unique");
    expect(JSON.stringify([minervaWith({}), guides["minerva-hq"]])).not.toMatch(/crée (les )?factures|creates invoices/);
    expect(minervaWith({ problem: { fr: "Mon texte", en: "My text" } })?.problem?.fr).toBe("Mon texte");
  });
  it("replaces the old website screenshot of Droo with the screens of the app", () => {
    const droo = project("droo-vtc");
    const older: object = { photos: undefined, photo: { url: "/a/droo-mobility.webp", width: 1, height: 1, alt: { fr: "-", en: "-" }, caption: { fr: "-", en: "-" } } };
    const stored = completeContent({ ...content, projects: droo ? [{ ...droo, ...older }] : [] }).projects[0];
    expect(stored?.photos?.map(({ caption }) => caption.fr)).toEqual(["L’espace client", "L’espace chauffeur", "L’espace propriétaire"]);
    expect(stored?.photo?.url).toContain("droo-carte");
  });
  it("adds the Kribi training only until the trainings are stored", () => {
    expect(trainingIds(defaultSettings)).toContain(kribiTraining.id);
    expect(trainingIds({ ...defaultSettings, trainingStored: true })).not.toContain(kribiTraining.id);
  });
  it("gives no city, except in the names of the schools", () => {
    const stored = { a: "Ingénieur logiciel à Douala : agents IA", b: "Software engineer in Douala: AI", c: "Douala, Cameroun", d: "Université de Douala" };
    expect(withOwnerSpelling(stored)).toEqual({ a: "Ingénieur logiciel : agents IA", b: "Software engineer: AI", c: "Cameroun", d: "Université de Douala" });
    for (const text of publicTexts) expect(text).not.toContain("Douala");
  });
  it("presents artificial intelligence as the first of six skill areas", () => {
    expect(expertise[0]?.id).toBe("ia");
    expect(expertise).toHaveLength(6);
  });
  it("points to Arthur EFFA's LinkedIn profile", () =>
    expect(linkedinUrl).toBe("https://www.linkedin.com/in/arthur-effa/"));
});
