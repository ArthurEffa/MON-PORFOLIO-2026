import { Link } from "@tanstack/react-router";
import type { MouseEvent } from "react";
import { ToComplete } from "@/components/portfolio-media";
import { useLang } from "@/components/portfolio-hooks";
import { projectCover, type Project } from "@/lib/portfolio";
import { shortLine } from "@/lib/portfolio-short";
import { projectTechnologies } from "@/lib/technologies";

// Only the capture of the project that was clicked travels to its page.
function carryCover(event: MouseEvent<HTMLElement>) {
  const cover = event.currentTarget.closest("[data-project]")?.querySelector<HTMLElement>(".project-media img");
  if (cover) cover.style.viewTransitionName = "project-cover";
}

function ProjectMedia({ project }: { project: Project }) {
  const l = useLang();
  const cover = projectCover(project);
  return (
    <div className="project-media" data-empty={!cover} data-reveal="image">
      {cover ? <img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} loading="lazy" /> : <ToComplete>{l === "fr" ? "une capture ou un schéma de ce projet." : "a screenshot or diagram of this project."}</ToComplete>}
    </div>
  );
}

// The capture, the name, one line and the logos. The link covers all of it; everything else is on the project page.
export function FeaturedProjects({ items }: { items: Project[] }) {
  const l = useLang();
  return (
    <ol className="container shots">
      {items.map((project) => (
        <li key={project.id} data-project={project.id}>
          <ProjectMedia project={project} />
          <div className="shot-caption">
            <div data-reveal="rise">
              <h3><Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className="shot-link" onClick={carryCover}>{project.name}</Link></h3>
              <p>{shortLine(project.id, project.subtitle)[l]}</p>
            </div>
            <ul className="tech-logos" aria-label="Technologies" data-reveal="each">
              {projectTechnologies(project).map(({ name, logo }) => logo && <li key={name}><img src={logo} alt={name} title={name} width={20} height={20} loading="lazy" /></li>)}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
