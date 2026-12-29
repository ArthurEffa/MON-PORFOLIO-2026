import { Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useState, type MouseEvent } from "react";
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
    <div className="project-media" data-empty={!cover} data-reveal="image">
      {cover ? <img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} loading="lazy" /> : <ToComplete>{l === "fr" ? "une capture ou un schéma de ce projet." : "a screenshot or diagram of this project."}</ToComplete>}
    </div>
  );
}

// Role, result and tools, in the same order for every project so that they can be compared.
function ProjectFacts({ project }: { project: Project }) {
  const l = useLang();
  return (
    <dl className="project-facts">
      <div><dt>{l === "fr" ? "Rôle" : "Role"}</dt><dd>{project.role[l]}</dd></div>
      <div><dt>{l === "fr" ? "Résultat" : "Result"}</dt><dd>{project.result[l]}</dd></div>
      {project.tools.length > 0 && <div><dt>{l === "fr" ? "Outils" : "Tools"}</dt><dd>{project.tools.join(", ")}</dd></div>}
    </dl>
  );
}

function ProjectLink({ project, className }: { project: Project; className: string }) {
  const l = useLang();
  return (
    <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className={className} onClick={carryCover}>
      {l === "fr" ? "Voir le projet" : "View the project"}<span className="sr-only"> {project.name}</span><ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
}

function ProjectRow({ project, startsOpen }: { project: Project; startsOpen: boolean }) {
  const l = useLang();
  const [open, setOpen] = useState(startsOpen);
  const panel = `projet-${project.id}`;
  return (
    <li data-project={project.id}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)}>
          <span>{project.name}<small>{project.metric[l]}</small></span>
          {open ? <Minus size={24} aria-hidden="true" /> : <Plus size={24} aria-hidden="true" />}
        </button>
      </h3>
      <div id={panel} className="project-panel" hidden={!open}>
        <ProjectMedia project={project} />
        <p>{project.subtitle[l]}</p>
        <ProjectFacts project={project} />
        <ProjectLink project={project} className="button" />
      </div>
    </li>
  );
}

// Four tiles on a computer or tablet, rows that open on a phone. CSS shows one of the two.
export function FeaturedProjects({ items }: { items: Project[] }) {
  const l = useLang();
  return (
    <>
      <ol className="container project-tiles">
        {items.map((project) => (
          <li key={project.id} data-project={project.id}>
            <ProjectMedia project={project} />
            <h3>{project.name}</h3>
            <p>{project.subtitle[l]}</p>
            <ProjectFacts project={project} />
            <ProjectLink project={project} className="text-arrow" />
          </li>
        ))}
      </ol>
      <ol className="container project-rows">
        {items.map((project, index) => <ProjectRow key={project.id} project={project} startsOpen={index === 0} />)}
      </ol>
    </>
  );
}
