import { z } from "zod";
import type { Copy } from "./copy";

export type ContentJson =
  | string
  | number
  | boolean
  | null
  | ContentJson[]
  | { [key: string]: ContentJson | undefined };

export const contentJsonSchema: z.ZodType<ContentJson> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(contentJsonSchema),
    z.record(z.string(), contentJsonSchema),
  ]),
);

export const copySchema = z.object({ fr: z.string(), en: z.string() });
export const photoSchema = z.object({
  url: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: copySchema,
  caption: copySchema,
});

export type PhotoItem = z.infer<typeof photoSchema>;
export type Project = {
  id: string;
  name: string;
  org: string;
  year: string;
  tags: string[];
  subtitle: Copy;
  role: Copy;
  context: Copy;
  actions: Copy[];
  aiFunctions?: Copy[] | undefined;
  result: Copy;
  metric: Copy;
  tools: string[];
  media: Copy;
  photo?: PhotoItem;
  photos?: PhotoItem[];
  liveUrl?: string | undefined;
  githubUrl?: string | undefined;
  featured?: boolean | undefined;
  problem?: Copy | undefined;
  short?: Copy | undefined;
  shownRole?: Copy | undefined;
  teamWork?: boolean | undefined;
  technologies?: string[] | undefined;
  home?: boolean | undefined;
  noImage?: boolean | undefined;
  position?: number;
  published?: boolean;
};

export const projectDataSchema = z.object({
  name: z.string(),
  org: z.string(),
  year: z.string(),
  tags: z.array(z.string()),
  subtitle: copySchema,
  role: copySchema,
  context: copySchema,
  actions: z.array(copySchema),
  aiFunctions: z.array(copySchema).optional(),
  result: copySchema,
  metric: copySchema,
  tools: z.array(z.string()),
  media: copySchema,
  liveUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  featured: z.boolean().optional(),
  problem: copySchema.optional(),
  short: copySchema.optional(),
  shownRole: copySchema.optional(),
  teamWork: z.boolean().optional(),
  technologies: z.array(z.string()).optional(),
  home: z.boolean().optional(),
  noImage: z.boolean().optional(),
});
export type ProjectData = z.infer<typeof projectDataSchema>;

export type Expertise = {
  id: string;
  title: Copy;
  desc: Copy;
  tools: string[];
  position?: number;
  published?: boolean;
};
export const expertiseDataSchema = z.object({
  title: copySchema,
  desc: copySchema,
  tools: z.array(z.string()),
});

export type TimelineItem = {
  id: string;
  date: string;
  dateEn?: string | undefined;
  company: string;
  role: Copy;
  desc: Copy;
  projectId?: string | undefined;
  shownRole?: Copy | undefined;
  logo?: string | undefined;
  position?: number;
  published?: boolean;
};
export const timelineDataSchema = z.object({
  date: z.string(),
  dateEn: z.string().optional(),
  company: z.string(),
  role: copySchema,
  desc: copySchema,
  projectId: z.string().optional(),
  shownRole: copySchema.optional(),
  logo: z.string().optional(),
});

export type TrainingItem = {
  id: string;
  title: string;
  kind: Copy;
  text: Copy;
  short?: Copy | undefined;
  photos?: PhotoItem[];
  position?: number;
  published?: boolean;
};
export const trainingDataSchema = z.object({
  title: z.string(),
  kind: copySchema,
  text: copySchema,
  short: copySchema.optional(),
});

export type EducationItem = {
  id: string;
  year: string;
  title: Copy;
  school: string;
  logo?: string | undefined;
  position?: number;
  published?: boolean;
};
export const educationDataSchema = z.object({
  year: z.string(),
  title: copySchema,
  school: z.string(),
  logo: z.string().optional(),
});

export type ComplementaryItem = {
  id: string;
  kind: "testimonial" | "reference" | "publication";
  title: Copy;
  text: Copy;
  source: string;
  url: string;
  position?: number;
  published?: boolean;
};
export const complementaryDataSchema = z.object({
  kind: z.enum(["testimonial", "reference", "publication"]),
  title: copySchema,
  text: copySchema,
  source: z.string(),
  url: z.string(),
});

export type ProfileFact = { label: Copy; value: Copy };
export type ProfileResult = { value: Copy; label: Copy };
export type CvLink = { url: string; label: Copy };

// What a recruiter needs to know and the pages do not show. An empty one is not stated: the assistant says so.
export const practicalKeys = ["availability", "contracts", "remote", "mobility", "salary"] as const;
export type PracticalKey = (typeof practicalKeys)[number];
export type Practical = { [key in PracticalKey]?: Copy | undefined };

export type ProfileContent = {
  name: string;
  fullName: string;
  title: Copy;
  role: Copy;
  intro: Copy;
  proof?: Copy | undefined;
  heroText?: Copy | undefined;
  practical?: Practical | undefined;
  // The story, contact texts and results are kept because the published site still reads them; no longer shown or edited here.
  aboutIntro: Copy;
  aboutWork: Copy[];
  contactIntro: Copy;
  contactContext: Copy;
  email: string;
  phone: string;
  location: Copy;
  linkedinUrl: string;
  languages: Copy;
  principles: Copy[];
  facts: ProfileFact[];
  results: ProfileResult[];
  cvs: CvLink[];
  portrait?: PhotoItem;
};

export const profileSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  title: copySchema,
  role: copySchema,
  intro: copySchema,
  proof: copySchema.optional(),
  heroText: copySchema.optional(),
  practical: z.object({
    availability: copySchema.optional(),
    contracts: copySchema.optional(),
    remote: copySchema.optional(),
    mobility: copySchema.optional(),
    salary: copySchema.optional(),
  }).optional(),
  aboutIntro: copySchema,
  aboutWork: z.array(copySchema),
  contactIntro: copySchema,
  contactContext: copySchema,
  email: z.string().email(),
  phone: z.string(),
  location: copySchema,
  linkedinUrl: z.string().url(),
  languages: copySchema,
  principles: z.array(copySchema),
  facts: z.array(z.object({ label: copySchema, value: copySchema })),
  results: z.array(z.object({ value: copySchema, label: copySchema })),
  cvs: z.array(z.object({ url: z.string(), label: copySchema })),
});

export type SiteSettings = {
  siteUrl: string;
  ogImageUrl: string;
  seoTitle: Copy;
  seoDescription: Copy;
  sections: {
    projects: boolean;
    training: boolean;
    skills: boolean;
    experiences: boolean;
    complementary: boolean;
    gallery: boolean;
  };
  texts?: Record<string, Copy> | undefined;
  // True once the trainings, Kribi included, are all rows of the database.
  trainingStored?: boolean | undefined;
};
export const settingsSchema = z.object({
  siteUrl: z.string().url(),
  ogImageUrl: z.string(),
  seoTitle: copySchema,
  seoDescription: copySchema,
  sections: z.object({
    projects: z.boolean(),
    training: z.boolean(),
    skills: z.boolean(),
    experiences: z.boolean(),
    complementary: z.boolean(),
    gallery: z.boolean(),
  }),
  texts: z.record(z.string(), copySchema).optional(),
  trainingStored: z.boolean().optional(),
});

export type MediaItem = PhotoItem & {
  id: string;
  position: number;
  published: boolean;
  kind: "photo" | "screenshot" | "document";
  storagePath: string | null;
  projectId: string | null;
  trainingId: string | null;
  profileKey: string | null;
  educationKey: string | null;
  showInGallery: boolean;
  galleryLabel: Copy | null;
  linkTo: "/a-propos" | "/realisations/$slug" | null;
  linkSlug: string | null;
  linkHash: string | null;
};

export type PortfolioContent = {
  profile: ProfileContent;
  settings: SiteSettings;
  projects: Project[];
  expertise: Expertise[];
  timeline: TimelineItem[];
  training: TrainingItem[];
  education: EducationItem[];
  complementary: ComplementaryItem[];
  media: MediaItem[];
  soutenancePhoto?: PhotoItem;
};

export const collectionModules = [
  "projects",
  "experiences",
  "skills",
  "education_items",
  "training_items",
  "complementary_content",
] as const;
export type CollectionModule = (typeof collectionModules)[number];
export type CollectionRow = {
  id: string;
  position: number;
  published: boolean;
  data: ContentJson;
};

// The owner writes the family name in capitals, uses no long dash and no "≈", took part in Minerva within a team, speaks of
// his team without counting it and does not give a city; stored texts may still say otherwise. The names of the schools keep theirs.
export function withOwnerSpelling<T>(content: T): T {
  const spelled: T = JSON.parse(JSON.stringify(content).replace(/\b(Arthur|Junior) Effa\b/g, "$1 EFFA").replace(/\s*—\s*/g, ", ")
    .replace("J’ai développé un agent qui crée factures", "J’ai participé à l’agent IA qui crée factures")
    .replace("I built an agent that creates invoices", "I contributed to the AI agent that creates invoices")
    .replaceAll('"fr":"≈ 350"', '"fr":"+300"').replaceAll('"en":"≈ 350"', '"en":"300+"')
    .replaceAll(/≈\s*(?=\d+ people)/g, "about ").replaceAll(/≈\s*/g, "environ ")
    .replaceAll(" de cinq personnes", "").replaceAll(/\bfive-person /g, "")
    .replaceAll(/,? (?:·|à|in) Douala\b/g, "").replaceAll(/\bDouala, (?=Camero)/g, ""));
  return spelled;
}
