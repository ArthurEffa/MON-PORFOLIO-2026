import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { ToComplete } from "@/components/portfolio-media";
import { useLang } from "@/components/portfolio-hooks";
import { type Live } from "@/components/guide-panel";
import { ProjectGuide } from "@/components/project-guide";
import { guides } from "@/lib/guide-answers";
import { answer } from "@/lib/guide-ask";
import { comesByItself } from "@/lib/guide-flight";
import { dropOffer, useAsks, type Ask } from "@/lib/guide-memory";
import { focusPanel, isTravelling, useHost } from "@/lib/guide-move";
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

// Time to stay on a project before the guide comes, and to leave it before it goes.
const wait = { come: 200, leave: 150 };

// The capture, the name, one line and the logos. The link covers all of it; everything else is on the project page.
// One guide for all the projects.
export function FeaturedProjects({ items }: { items: Project[] }) {
  const l = useLang();
  const moving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asked = useRef<Ask>(undefined);
  const folding = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asks = useAsks();
  // The project the visitor was brought to: the mouse is elsewhere, and only counts once it moves.
  const arrived = useRef<{ id: string; hasMoved: boolean }>(undefined);
  const [open, setOpen] = useState<string>();
  // Where the conversation is unfolded; the other projects show their questions.
  const [talking, setTalking] = useState<string>();
  const [live, setLive] = useState<{ id: string; state: Live }>();

  useEffect(() => () => { clearTimeout(moving.current); clearTimeout(folding.current); asked.current = undefined; }, []);

  // Closed with its cross, which gives the focus back to the project: that must not bring it again.
  const isClosing = useRef(false);
  const putAway = (id: string) => {
    isClosing.current = true;
    requestAnimationFrame(() => { isClosing.current = false; });
    show(undefined);
    // Once faded: the conversation must not fold up in view. It waits behind "Resume".
    folding.current = setTimeout(() => minimize(id, true), 200);
  };
  const show = (id: string | undefined) => {
    clearTimeout(moving.current);
    clearTimeout(folding.current);
    if (id === open) return;
    arrived.current = undefined;
    // An answer is written word by word once, not each time the guide comes back.
    if (live?.state === "fresh") setLive(undefined);
    setOpen(id);
  };
  const minimize = (id: string, isMinimized: boolean) => {
    if (live?.state === "fresh") setLive(undefined);
    if (isMinimized) dropOffer();
    setTalking(isMinimized ? undefined : id);
  };
  const ask = (id: string, question: Ask, placeOf: (sheet: string) => string | undefined) => {
    asked.current = question;
    setTalking(id);
    setLive({ id, state: "thinking" });
    void answer(question, asks, l, placeOf).then(() => { if (asked.current === question) setLive({ id, state: "fresh" }); });
  };
  useHost({
    has: (place) => items.some(({ id }) => id === place && guides[id]),
    open: (id) => {
      show(id);
      setTalking(id);
      const mark = { id, hasMoved: false };
      arrived.current = mark;
      // The browser also says "move" when the page has scrolled under a still mouse.
      const move = ({ movementX, movementY }: PointerEvent) => {
        if (movementX === 0 && movementY === 0) return;
        mark.hasMoved = true;
        window.removeEventListener("pointermove", move);
      };
      window.addEventListener("pointermove", move);
      focusPanel(id);
    },
  });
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
    if (!comesByItself() || isTravelling() || (arrived.current && !arrived.current.hasMoved)) return;
    clearTimeout(moving.current);
    moving.current = setTimeout(() => show(id), wait.come);
  };
  // A question already begun keeps the guide there, wherever the mouse goes.
  const leave = (event: MouseEvent<HTMLElement>, id: string) => {
    if (!comesByItself() || (arrived.current && arrived.current.id !== id)) return;
    clearTimeout(moving.current);
    const isTyping = document.activeElement instanceof HTMLInputElement && document.activeElement.value !== "" && event.currentTarget.contains(document.activeElement);
    if (!isTyping) moving.current = setTimeout(() => show(undefined), wait.leave);
  };
  const focus = (event: FocusEvent<HTMLElement>, id: string) => {
    if (!isClosing.current && comesByItself() && event.target.matches(":focus-visible")) show(id);
  };
  // Only the project that has the guide sends it away: a click on another one also takes the focus from this one.
  const blur = (event: FocusEvent<HTMLElement>, id: string) => {
    if (open === id && comesByItself() && !event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(":hover")) show(undefined);
  };
  const press = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || !open) return;
    const card = event.currentTarget;
    if (document.activeElement?.closest(".guide-band")) card.querySelector<HTMLElement>(".guide-open")?.focus();
    putAway(open);
  };

  return (
    <div className="container guide-area">
      <ol className="shots">
        {items.map((project) => {
          const { id, name } = project;
          const guide = guides[id];
          return (
            <li key={id} data-project={id} data-reveal="capture" {...(guide && { onMouseEnter: () => enter(id), onMouseLeave: (event: MouseEvent<HTMLElement>) => leave(event, id), onFocus: (event: FocusEvent<HTMLElement>) => focus(event, id), onBlur: (event: FocusEvent<HTMLElement>) => blur(event, id), onKeyDown: press })}>
              {guide
                ? <ProjectGuide id={id} name={name} guide={guide} isOpen={open === id} asks={asks} isMinimized={talking !== id} live={live?.id === id ? live.state : undefined} onToggle={() => (open === id ? putAway(id) : show(id))} onDepart={() => { show(undefined); setTalking(undefined); }}
                    onAsk={(question, placeOf) => ask(id, question, placeOf)} onMinimize={(isMinimized) => minimize(id, isMinimized)}>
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
