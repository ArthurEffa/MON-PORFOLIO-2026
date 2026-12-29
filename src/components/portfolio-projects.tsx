import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { MouseEvent } from "react";
import { ToComplete } from "@/components/portfolio-media";
import { useLang } from "@/components/portfolio-hooks";
import { projectCover, type Project } from "@/lib/portfolio";

// Only the capture of the project that was clicked travels to its page.
function carryCover(event: MouseEvent<HTMLElement>) {
  const cover = event.currentTarget.closest("[data-project]")?.querySelector<HTMLElement>(".project-media img");
  if (cover) cover.style.viewTransitionName = "project-cover";
}

export function ProjectMedia({ project }: { project: Project }) {
  const l = useLang();
  const cover = projectCover(project);
  return (
    <div className="project-media" data-empty={!cover}>
      {cover ? <img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} loading="lazy" /> : <ToComplete>{l === "fr" ? "une capture ou un schéma de ce projet." : "a screenshot or diagram of this project."}</ToComplete>}
    </div>
  );
}

// Each project is a full panel that slides over the previous one.
export function ProjectStack({ items }: { items: Project[] }) {
  const l = useLang();
  return (
    <ol className="project-stack">
      {items.map((project) => (
        <li key={project.id} data-project={project.id}>
          <div className="stack-text">
            <h3>{project.name}</h3>
            <p className="stack-lead">{project.subtitle[l]}</p>
            <p className="stack-tools">{project.tools.slice(0, 3).join(", ")}</p>
            <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className="button" onClick={carryCover}>
              {l === "fr" ? "Voir le projet" : "View the project"}<span className="sr-only"> {project.name}</span><ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ProjectMedia project={project} />
        </li>
      ))}
    </ol>
  );
}
