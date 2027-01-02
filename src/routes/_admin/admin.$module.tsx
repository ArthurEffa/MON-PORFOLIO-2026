import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { adminQueryOptions } from "@/lib/admin-query";
import { AdminError, AdminNotFound } from "@/components/admin/admin-ui";
import { AssistantAdmin } from "@/components/admin/assistant-admin";
import { ProfileAdmin } from "@/components/admin/profile-admin";
import { ExperiencesAdmin } from "@/components/admin/experiences-admin";
import { ProjectsAdmin } from "@/components/admin/projects-admin";
import { SkillsAdmin } from "@/components/admin/skills-admin";
import { EducationAdmin } from "@/components/admin/education-admin";
import { ExtrasAdmin } from "@/components/admin/extras-admin";
import { MediaAdmin } from "@/components/admin/media-admin";
import { TextsAdmin } from "@/components/admin/texts-admin";
import { SettingsAdmin } from "@/components/admin/settings-admin";

const modules = ["assistant", "profil", "textes", "experiences", "projets", "competences", "formations", "contenus", "medias", "parametres"] as const;
type Module = (typeof modules)[number];
function isModule(value: string): value is Module {
  return modules.some((module) => module === value);
}

export const Route = createFileRoute("/_admin/admin/$module")({
  loader: async ({ context, params }) => {
    if (!isModule(params.module)) throw notFound();
    return context.queryClient.ensureQueryData(adminQueryOptions());
  },
  head: () => ({ meta: [{ title: "Contenu | Administration" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ModulePage,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
});

function ModulePage() {
  const { module } = Route.useParams();
  const { data } = useSuspenseQuery(adminQueryOptions());
  if (module === "assistant") return <AssistantAdmin content={data} />;
  if (module === "profil") return <ProfileAdmin content={data} />;
  if (module === "textes") return <TextsAdmin content={data} />;
  if (module === "experiences") return <ExperiencesAdmin content={data} />;
  if (module === "projets") return <ProjectsAdmin content={data} />;
  if (module === "competences") return <SkillsAdmin content={data} />;
  if (module === "formations") return <EducationAdmin content={data} />;
  if (module === "contenus") return <ExtrasAdmin content={data} />;
  if (module === "medias") return <MediaAdmin content={data} />;
  if (module === "parametres") return <SettingsAdmin content={data} />;
  return <AdminNotFound />;
}
