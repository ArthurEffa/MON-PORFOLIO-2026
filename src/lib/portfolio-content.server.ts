import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  copySchema,
  educationDataSchema,
  expertiseDataSchema,
  profileSchema,
  projectDataSchema,
  settingsSchema,
  timelineDataSchema,
  trainingDataSchema,
  complementaryDataSchema,
  withOwnerSpelling,
  type CollectionModule,
  type CollectionRow,
  type MediaItem,
  type PhotoItem,
  type PortfolioContent,
  type Project,
} from "./portfolio-content";
import { completeContent } from "./portfolio-complete";
import { defaultEducation, defaultProfile, defaultSettings } from "./portfolio-defaults";
import {
  portraitPhoto as fallbackPortrait,
  projects as fallbackProjects,
  expertise as fallbackExpertise,
  timeline as fallbackTimeline,
  training as fallbackTraining,
  soutenancePhoto as fallbackSoutenance,
} from "./portfolio";

export function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Le contenu public n’est pas disponible.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

type Client = SupabaseClient<Database>;

async function readCollection(client: Client, table: CollectionModule): Promise<CollectionRow[]> {
  const { data, error } = await client
    .from(table)
    .select("id, position, published, data")
    .order("position")
    .order("id");
  if (error) throw new Error(`Impossible de lire ${table}.`);
  return data ?? [];
}

function toPhoto(row: {
  url: string;
  width: number;
  height: number;
  alt: unknown;
  caption: unknown;
}): PhotoItem {
  return {
    url: row.url,
    width: row.width,
    height: row.height,
    alt: copySchema.parse(row.alt),
    caption: copySchema.parse(row.caption),
  };
}

function toMedia(row: {
  id: string;
  position: number;
  published: boolean;
  kind: string;
  url: string;
  storage_path: string | null;
  width: number;
  height: number;
  alt: unknown;
  caption: unknown;
  project_id: string | null;
  training_id: string | null;
  profile_key: string | null;
  education_key: string | null;
  show_in_gallery: boolean;
  gallery_label: unknown;
  link_to: string | null;
  link_slug: string | null;
  link_hash: string | null;
}): MediaItem {
  const linkTo = row.link_to === "/a-propos" || row.link_to === "/realisations/$slug" ? row.link_to : null;
  const kind = row.kind === "screenshot" || row.kind === "document" ? row.kind : "photo";
  const galleryLabel = row.gallery_label ? copySchema.parse(row.gallery_label) : null;
  return {
    ...toPhoto(row),
    id: row.id,
    position: row.position,
    published: row.published,
    kind,
    storagePath: row.storage_path,
    projectId: row.project_id,
    trainingId: row.training_id,
    profileKey: row.profile_key,
    educationKey: row.education_key,
    showInGallery: row.show_in_gallery,
    galleryLabel,
    linkTo,
    linkSlug: row.link_slug,
    linkHash: row.link_hash,
  };
}

export async function readPortfolio(client: Client): Promise<PortfolioContent> {
  const [projectRows, experienceRows, skillRows, educationRows, trainingRows, complementaryRows] =
    await Promise.all([
      readCollection(client, "projects"),
      readCollection(client, "experiences"),
      readCollection(client, "skills"),
      readCollection(client, "education_items"),
      readCollection(client, "training_items"),
      readCollection(client, "complementary_content"),
    ]);
  const [profileResult, settingsResult, mediaResult] = await Promise.all([
    client.from("site_profile").select("data").eq("id", "main").maybeSingle(),
    client.from("site_settings").select("data").eq("id", "main").maybeSingle(),
    client.from("media_items").select("*").order("position").order("id"),
  ]);
  if (profileResult.error || settingsResult.error || mediaResult.error) {
    throw new Error("Impossible de lire le profil ou les médias.");
  }
  const media = (mediaResult.data ?? []).map(toMedia);
  const projects: Project[] = projectRows.map((row) => {
    const data = projectDataSchema.parse(row.data);
    const photos = media.filter((item) => item.projectId === row.id).map(toPhoto);
    return {
      id: row.id,
      ...data,
      position: row.position,
      published: row.published,
      ...(photos.length === 1 ? { photo: photos[0] } : {}),
      ...(photos.length > 1 ? { photos } : {}),
    };
  });
  const training = trainingRows.map((row) => {
    const data = trainingDataSchema.parse(row.data);
    const photos = media.filter((item) => item.trainingId === row.id).map(toPhoto);
    return {
      id: row.id,
      ...data,
      position: row.position,
      published: row.published,
      ...(photos.length > 0 ? { photos } : {}),
    };
  });
  const profile = profileResult.data
    ? profileSchema.parse(profileResult.data.data)
    : defaultProfile;
  const portraitMedia = media.find((item) => item.profileKey === "portrait");
  const soutenanceMedia = media.find((item) => item.educationKey === "soutenance");
  return {
    profile: portraitMedia ? { ...profile, portrait: toPhoto(portraitMedia) } : profile,
    settings: settingsResult.data ? settingsSchema.parse(settingsResult.data.data) : defaultSettings,
    projects,
    expertise: skillRows.map((row) => ({
      id: row.id,
      ...expertiseDataSchema.parse(row.data),
      position: row.position,
      published: row.published,
    })),
    timeline: experienceRows.map((row) => ({
      id: row.id,
      ...timelineDataSchema.parse(row.data),
      position: row.position,
      published: row.published,
    })),
    training,
    education: educationRows.map((row) => ({
      id: row.id,
      ...educationDataSchema.parse(row.data),
      position: row.position,
      published: row.published,
    })),
    complementary: complementaryRows.map((row) => ({
      id: row.id,
      ...complementaryDataSchema.parse(row.data),
      position: row.position,
      published: row.published,
    })),
    media,
    ...(soutenanceMedia ? { soutenancePhoto: toPhoto(soutenanceMedia) } : {}),
  };
}

// What visitors see: the published rows, with the corrections of the site.
export const readPublishedPortfolio = async () => completeContent(withOwnerSpelling(await readPortfolio(createPublicClient())));

export function fallbackPortfolioContent(): PortfolioContent {
  return {
    profile: { ...defaultProfile, portrait: fallbackPortrait },
    settings: defaultSettings,
    projects: fallbackProjects,
    expertise: fallbackExpertise,
    timeline: fallbackTimeline,
    training: fallbackTraining,
    education: defaultEducation,
    complementary: [],
    media: [],
    soutenancePhoto: fallbackSoutenance,
  };
}
