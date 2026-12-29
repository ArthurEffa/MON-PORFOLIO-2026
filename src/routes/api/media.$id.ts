import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.id;
        if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
        const { createPublicClient } = await import("@/lib/portfolio-content.server");
        const client = createPublicClient();
        const { data, error } = await client
          .from("media_items")
          .select("storage_path")
          .eq("id", id)
          .eq("published", true)
          .maybeSingle();
        if (error || !data?.storage_path) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const file = await supabaseAdmin.storage.from("portfolio-media").download(data.storage_path);
        if (file.error || !file.data) return new Response("Not found", { status: 404 });
        return new Response(file.data, {
          headers: {
            "Content-Type": file.data.type || "image/jpeg",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
