import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin } from "./admin.server";
import { readPortfolio } from "./portfolio-content.server";
import { defaultSettings } from "./portfolio-defaults";
import { completeContent, kribiTraining } from "./portfolio-complete";
import {
  collectionModules,
  contentJsonSchema,
  copySchema,
  profileSchema,
  settingsSchema,
  withOwnerSpelling,
} from "./portfolio-content";
import { streamResponse } from "@lovable.dev/ai-gateway";

const moduleSchema = z.enum(collectionModules);
const collectionInput = z.object({
  module: moduleSchema,
  id: z.string().min(1).max(120),
  position: z.number().int().min(0),
  published: z.boolean(),
  data: z.record(z.string(), contentJsonSchema),
});
const idInput = z.object({ module: moduleSchema, id: z.string().min(1).max(120) });
const reorderInput = z.object({ module: moduleSchema, ids: z.array(z.string().min(1)).max(500) });
const mediaInput = z.object({
  id: z.string().uuid(),
  position: z.number().int().min(0),
  published: z.boolean(),
  kind: z.enum(["photo", "screenshot", "document"]),
  url: z.string().min(1),
  storagePath: z.string().nullable(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: copySchema,
  caption: copySchema,
  projectId: z.string().nullable(),
  trainingId: z.string().nullable(),
  profileKey: z.string().nullable(),
  educationKey: z.string().nullable(),
  showInGallery: z.boolean(),
  galleryLabel: copySchema.nullable(),
  linkTo: z.enum(["/a-propos", "/realisations/$slug"]).nullable(),
  linkSlug: z.string().nullable(),
  linkHash: z.string().nullable(),
});

// The Kribi training lives in the code until the owner first changes the trainings: it then becomes a row like the others.
async function storeTrainings() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [settings, rows] = await Promise.all([
    supabaseAdmin.from("site_settings").select("data").eq("id", "main").maybeSingle(),
    supabaseAdmin.from("training_items").select("id"),
  ]);
  if (settings.error || rows.error) throw new Error("Les formations n’ont pas pu être lues.");
  const current = settings.data ? settingsSchema.parse(settings.data.data) : defaultSettings;
  if (current.trainingStored) return;
  if (!rows.data.some((row) => row.id === kribiTraining.id)) {
    const { id, ...data } = kribiTraining;
    const { error } = await supabaseAdmin.from("training_items").insert({ id, data, position: rows.data.length, published: true });
    if (error) throw new Error("La formation de Kribi n’a pas pu être enregistrée.");
  }
  const { error } = await supabaseAdmin.from("site_settings").upsert({ id: "main", data: { ...current, trainingStored: true }, updated_at: new Date().toISOString() });
  if (error) throw new Error("Les formations n’ont pas pu être préparées.");
}

export const getAdminPortfolio = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    return completeContent(withOwnerSpelling(await readPortfolio(context.supabase)));
  });

export const saveCollectionItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(collectionInput)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.module === "training_items") await storeTrainings();
    const { error } = await supabaseAdmin.from(data.module).upsert(
      {
        id: data.id,
        position: data.position,
        published: data.published,
        data: data.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) throw new Error("Le contenu n’a pas pu être enregistré.");
    return { ok: true };
  });

export const deleteCollectionItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.module === "training_items") await storeTrainings();
    const { error } = await supabaseAdmin.from(data.module).delete().eq("id", data.id);
    if (error) throw new Error("Le contenu n’a pas pu être supprimé.");
    return { ok: true };
  });

export const reorderCollection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(reorderInput)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.module === "training_items") await storeTrainings();
    for (const [index, id] of data.ids.entries()) {
      const { error } = await supabaseAdmin
        .from(data.module)
        .update({ position: index, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw new Error("L’ordre n’a pas pu être enregistré.");
    }
    return { ok: true };
  });

export const saveProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(profileSchema)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("site_profile").upsert({
      id: "main",
      data,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Le profil n’a pas pu être enregistré.");
    return { ok: true };
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(settingsSchema)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Written by the server only: a page opened before the change must not undo it.
    const { data: stored, error: readError } = await supabaseAdmin.from("site_settings").select("data").eq("id", "main").maybeSingle();
    if (readError) throw new Error("Les paramètres n’ont pas pu être lus.");
    const trainingStored = stored ? settingsSchema.parse(stored.data).trainingStored : undefined;
    const { error } = await supabaseAdmin.from("site_settings").upsert({
      id: "main",
      data: { ...data, ...(trainingStored ? { trainingStored } : {}) },
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Les paramètres n’ont pas pu être enregistrés.");
    return { ok: true };
  });

export const saveMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(mediaInput)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.trainingId === kribiTraining.id) await storeTrainings();
    const { error } = await supabaseAdmin.from("media_items").update({
      position: data.position,
      published: data.published,
      kind: data.kind,
      url: data.url,
      storage_path: data.storagePath,
      width: data.width,
      height: data.height,
      alt: data.alt,
      caption: data.caption,
      project_id: data.projectId,
      training_id: data.trainingId,
      profile_key: data.profileKey,
      education_key: data.educationKey,
      show_in_gallery: data.showInGallery,
      gallery_label: data.galleryLabel,
      link_to: data.linkTo,
      link_slug: data.linkSlug,
      link_hash: data.linkHash,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) throw new Error("Le média n’a pas pu être enregistré.");
    return { ok: true };
  });

export const deleteMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const existing = await supabaseAdmin.from("media_items").select("storage_path").eq("id", data.id).maybeSingle();
    if (existing.error) throw new Error("Le média n’a pas pu être supprimé.");
    if (existing.data?.storage_path) {
      const removed = await supabaseAdmin.storage.from("portfolio-media").remove([existing.data.storage_path]);
      if (removed.error) throw new Error("Le fichier n’a pas pu être supprimé.");
    }
    const { error } = await supabaseAdmin.from("media_items").delete().eq("id", data.id);
    if (error) throw new Error("Le média n’a pas pu être supprimé.");
    return { ok: true };
  });

export const uploadMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Fichier manquant.");
    return input;
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const file = data.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      throw new Error("Choisissez une image JPG, PNG ou WebP.");
    }
    if (file.size > 10 * 1024 * 1024) throw new Error("L’image ne doit pas dépasser 10 Mo.");
    const width = Number(data.get("width"));
    const height = Number(data.get("height"));
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new Error("Les dimensions de l’image sont illisibles.");
    }
    const requestedId = data.get("id");
    const id = typeof requestedId === "string" && requestedId ? requestedId : crypto.randomUUID();
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const storagePath = `portfolio/${id}.${extension}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const previous = await supabaseAdmin.from("media_items").select("storage_path").eq("id", id).maybeSingle();
    if (previous.error) throw new Error("Le média n’a pas pu être remplacé.");
    const uploaded = await supabaseAdmin.storage.from("portfolio-media").upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });
    if (uploaded.error) throw new Error("L’image n’a pas pu être importée.");
    const text = (name: string) => {
      const value = data.get(name);
      return typeof value === "string" ? value : "";
    };
    const nullable = (name: string) => text(name) || null;
    const link = text("linkTo");
    const linkTo = link === "/a-propos" || link === "/realisations/$slug" ? link : null;
    if (text("trainingId") === kribiTraining.id) await storeTrainings();
    const { error } = await supabaseAdmin.from("media_items").upsert({
      id,
      position: Number(data.get("position")) || 0,
      published: data.get("published") !== "false",
      kind: text("kind") === "screenshot" ? "screenshot" : "photo",
      url: `/api/media/${id}`,
      storage_path: storagePath,
      width,
      height,
      alt: { fr: text("altFr"), en: text("altEn") },
      caption: { fr: text("captionFr"), en: text("captionEn") },
      project_id: nullable("projectId"),
      training_id: nullable("trainingId"),
      profile_key: nullable("profileKey"),
      education_key: nullable("educationKey"),
      show_in_gallery: data.get("showInGallery") === "true" || data.get("showInGallery") === "on",
      gallery_label: text("galleryLabelFr") || text("galleryLabelEn")
        ? { fr: text("galleryLabelFr"), en: text("galleryLabelEn") }
        : null,
      link_to: linkTo,
      link_slug: nullable("linkSlug"),
      link_hash: nullable("linkHash"),
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Le média n’a pas pu être enregistré.");
    if (previous.data?.storage_path && previous.data.storage_path !== storagePath) {
      await supabaseAdmin.storage.from("portfolio-media").remove([previous.data.storage_path]);
    }
    return { ok: true, id };
  });

export const translateText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ text: z.string().min(1).max(12000) }))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        input: `Translate the following French portfolio text into professional English. Return only the translation, without quotes or commentary. Preserve facts, numbers and names.\n\n${data.text}`,
      });
      let text = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
      }
      if (!text.trim()) throw new Error("empty translation");
      return { text: text.trim() };
    } catch (error) {
      console.error("Translation failed", error);
      throw new Error("La traduction n’a pas pu être proposée. Vous pouvez la saisir manuellement.", { cause: error });
    }
  });
