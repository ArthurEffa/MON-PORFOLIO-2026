import { Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { ToComplete } from "@/components/portfolio-media";
import { useLang } from "@/components/portfolio-hooks";
import { projectCover, type Project } from "@/lib/portfolio";
import { projectTechnologies } from "@/lib/technologies";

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

// Work done within a team: the share is named instead of the job title.
const contributions = new Map([
  ["minerva-hq", { fr: "Participation à l’agent IA et tests bêta internes", en: "Contribution to the AI agent and internal beta tests" }],
]);

// Role, result and technologies, in the same order for every project so that they can be compared.
function ProjectFacts({ project }: { project: Project }) {
  const l = useLang();
  const contribution = contributions.get(project.id);
  const technologies = projectTechnologies(project);
  return (
    <dl className="project-facts">
      {contribution ? <div><dt>Contribution</dt><dd>{contribution[l]}</dd></div> : <div><dt>{l === "fr" ? "Rôle" : "Role"}</dt><dd>{project.role[l]}</dd></div>}
      <div><dt>{l === "fr" ? "Résultat" : "Result"}</dt><dd>{project.result[l]}</dd></div>
      <div>
        <dt>Technologies</dt>
        <dd className="technologies">
          {technologies.map(({ name, logo }) => <span key={name} data-technology={name}>{logo && <img src={logo} alt="" width={22} height={22} loading="lazy" />}{name}</span>)}
          {technologies.length === 0 && <b>{l === "fr" ? "À compléter" : "To complete"}</b>}
        </dd>
      </div>
    </dl>
  );
}

// On a tile the link covers everything and shows only its arrow.
function ProjectLink({ project, tile = false }: { project: Project; tile?: boolean }) {
  const l = useLang();
  const action = l === "fr" ? "Voir le projet" : "View the project";
  return (
    <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className={tile ? "tile-link" : "button"} onClick={carryCover}>
      {!tile && action}<span className="sr-only">{tile && action} {project.name}</span><ArrowRight size={tile ? 24 : 18} aria-hidden="true" />
    </Link>
  );
}

function ProjectRow({ project, open, onToggle }: { project: Project; open: boolean; onToggle: (event: MouseEvent<HTMLElement>) => void }) {
  const l = useLang();
  const panel = `projet-${project.id}`;
  return (
    <li data-project={project.id}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={onToggle}>
          <span>{project.name}<small>{project.metric[l]}</small></span>
          {open ? <Minus size={24} aria-hidden="true" /> : <Plus size={24} aria-hidden="true" />}
        </button>
      </h3>
      <div id={panel} className="project-panel" hidden={!open}>
        <ProjectMedia project={project} />
        <p>{project.subtitle[l]}</p>
        <ProjectFacts project={project} />
        <ProjectLink project={project} />
      </div>
    </li>
  );
}

// One project open at a time. The row that was tapped stays under the finger while the other one closes.
function ProjectRows({ items }: { items: Project[] }) {
  const [openId, setOpenId] = useState(items[0]?.id);
  const toggle = (id: string, button: HTMLElement) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpenId((current) => (current === id ? undefined : id)));
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  };
  return (
    <ol className="container project-rows">
      {items.map((project) => <ProjectRow key={project.id} project={project} open={project.id === openId} onToggle={(event) => toggle(project.id, event.currentTarget)} />)}
    </ol>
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
            <ProjectLink project={project} tile />
          </li>
        ))}
      </ol>
      <ProjectRows items={items} />
    </>
  );
}
