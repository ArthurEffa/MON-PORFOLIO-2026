import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { ToComplete } from "@/components/portfolio-media";
import { useLang } from "@/components/portfolio-hooks";
import { comesByItself, ProjectGuide, type Live } from "@/components/project-guide";
import { guides } from "@/lib/guide-answers";
import { rememberAsk, useTalks, type Ask } from "@/lib/guide-memory";
import { projectCover, type Project } from "@/lib/portfolio";
import { projectTechnologies } from "@/lib/technologies";

// Only the capture of the project that was clicked travels to its page, whole even if the guide was showing a detail of it.
function carryCover(event: MouseEvent<HTMLElement>) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  const cover = event.currentTarget.closest("[data-project]")?.querySelector<HTMLElement>(".project-media img");
  if (cover) Object.assign(cover.style, { viewTransitionName: "project-cover", transition: "none", transform: "none" });
}

function ProjectMedia({ project }: { project: Project }) {
  const l = useLang();
  const cover = projectCover(project);
  return (
    <div className="project-media" data-empty={!cover}>
      {cover ? <img src={cover.url} alt={cover.alt[l]} width={cover.width} height={cover.height} loading="lazy" /> : !project.noImage && <ToComplete>{l === "fr" ? "une capture ou un schéma de ce projet." : "a screenshot or diagram of this project."}</ToComplete>}
    </div>
  );
}

// Time to stay on a project before the guide comes, to leave it before it goes, and for it to find an answer.
const wait = { come: 200, leave: 150, think: 550 };

// The capture, the name, one line and the logos. The link covers all of it; everything else is on the project page.
// One guide for all the projects: its star travels from one to the other.
export function FeaturedProjects({ items }: { items: Project[] }) {
  const l = useLang();
  const area = useRef<HTMLDivElement>(null);
  const lastStar = useRef<{ x: number; y: number }>(undefined);
  const moving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const thinking = useRef<ReturnType<typeof setTimeout>>(undefined);
  const talks = useTalks();
  const [open, setOpen] = useState<string>();
  const [minimized, setMinimized] = useState<readonly string[]>([]);
  const [live, setLive] = useState<{ id: string; state: Live }>();

  useEffect(() => () => { clearTimeout(moving.current); clearTimeout(thinking.current); }, []);

  const show = (id: string | undefined) => {
    clearTimeout(moving.current);
    if (id === open) return;
    // An answer is written word by word once, not each time the guide comes back.
    if (live?.state === "fresh") setLive(undefined);
    setOpen(id);
  };
  const minimize = (id: string, isMinimized: boolean) => {
    if (live?.state === "fresh") setLive(undefined);
    setMinimized(isMinimized ? [...minimized, id] : minimized.filter((other) => other !== id));
  };
  const ask = (id: string, question: Ask) => {
    clearTimeout(thinking.current);
    rememberAsk(id, question);
    setMinimized(minimized.filter((other) => other !== id));
    setLive({ id, state: "thinking" });
    thinking.current = setTimeout(() => setLive({ id, state: "fresh" }), wait.think);
  };
  // The star starts from where it was last, or from the middle of the projects. Same curve as --ease-soft.
  const land = useCallback((star: HTMLElement) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || !comesByItself()) return;
    const { left, top } = star.getBoundingClientRect();
    const to = { x: left - box.left, y: top - box.top };
    const from = lastStar.current ?? { x: box.width / 2, y: to.y - 120 };
    lastStar.current = to;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    star.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(0.37, 0, 0.63, 1)" });
  }, []);

  // Under a button, a touch anywhere else sends the guide away.
  useEffect(() => {
    if (!open) return;
    const press = ({ target }: PointerEvent) => {
      if (!comesByItself() && target instanceof Element && target.closest("[data-project]")?.getAttribute("data-project") !== open) setOpen(undefined);
    };
    document.addEventListener("pointerdown", press);
    return () => document.removeEventListener("pointerdown", press);
  }, [open]);

  const enter = (id: string) => {
    if (!comesByItself()) return;
    clearTimeout(moving.current);
    moving.current = setTimeout(() => show(id), wait.come);
  };
  // A question already begun keeps the guide there, wherever the mouse goes.
  const leave = (event: MouseEvent<HTMLElement>) => {
    if (!comesByItself()) return;
    clearTimeout(moving.current);
    const isTyping = document.activeElement instanceof HTMLInputElement && document.activeElement.value !== "" && event.currentTarget.contains(document.activeElement);
    if (!isTyping) moving.current = setTimeout(() => show(undefined), wait.leave);
  };
  const focus = (event: FocusEvent<HTMLElement>, id: string) => {
    if (comesByItself() && event.target.matches(":focus-visible")) show(id);
  };
  // Only the project that has the guide sends it away: a click on another one also takes the focus from this one.
  const blur = (event: FocusEvent<HTMLElement>, id: string) => {
    if (open === id && comesByItself() && !event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(":hover")) show(undefined);
  };
  const press = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !open) return;
    if (talks.some(({ id }) => id === open) && !minimized.includes(open)) return minimize(open, true);
    const card = event.currentTarget;
    if (document.activeElement?.closest(".guide-band")) card.querySelector<HTMLElement>(".guide-open")?.focus();
    show(undefined);
  };

  return (
    <div ref={area} className="container guide-area">
      <ol className="shots">
        {items.map((project) => {
          const { id, name } = project;
          const guide = guides[id];
          return (
            <li key={id} data-project={id} data-reveal="capture" {...(guide && { onMouseEnter: () => enter(id), onMouseLeave: leave, onFocus: (event: FocusEvent<HTMLElement>) => focus(event, id), onBlur: (event: FocusEvent<HTMLElement>) => blur(event, id), onKeyDown: press })}>
              {guide
                ? <ProjectGuide id={id} name={name} guide={guide} isOpen={open === id} asks={talks.find((talk) => talk.id === id)?.asks ?? []} isMinimized={minimized.includes(id)} live={live?.id === id ? live.state : undefined} onToggle={() => show(open === id ? undefined : id)} onLand={land}
                    onAsk={(question) => ask(id, question)} onMinimize={(isMinimized) => minimize(id, isMinimized)}>
                    <ProjectMedia project={project} />
                  </ProjectGuide>
                : <ProjectMedia project={project} />}
              <div className="shot-caption">
                <div>
                  <h3><Link to="/realisations/$slug" params={{ slug: id }} search={(p) => p} className="shot-link" onClick={carryCover}>{name}</Link></h3>
                  <p>{(project.short ?? project.subtitle)[l]}</p>
                </div>
                <ul className="tech-logos" aria-label="Technologies">
                  {projectTechnologies(project).map(({ name: technology, logo }) => logo && <li key={technology}><img src={logo} alt={technology} width={20} height={20} loading="lazy" /></li>)}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
