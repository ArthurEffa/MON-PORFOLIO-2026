import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import type { MouseEvent } from "react";
import bcs from "@/assets/logo-bcs.png";
import ips from "@/assets/logo-ips.png";
import ova from "@/assets/logo-ova.png";
import kribi from "@/assets/logo-port-kribi.png";
import publicity from "@/assets/logo-publicity-design.png";
import { PhotoCarousel } from "@/components/photo-carousel";
import { useLang, useOpenRow } from "@/components/portfolio-hooks";
import { timelineDate, type Project } from "@/lib/portfolio";
import { kribiPhoto } from "@/lib/portfolio-career";
import type { TimelineItem, TrainingItem } from "@/lib/portfolio-content";

type Lang = ReturnType<typeof useLang>;
type Entry = { id: string; company: string; date: string; role: string; place: string; text: string; result?: string | undefined; project?: Project | undefined };

// Official logos. A company without one shows its name.
const logos = new Map([
  ["IPS Engineering Africa", ips],
  ["Business Consulting and Services", bcs],
  ["OVA Consulting", ova],
  ["BCS · Publicity and Design", publicity],
  ["Port Autonome de Kribi", kribi],
]);

// Support given to colleagues during the internship; it has no row of its own in the database.
const kribiSupport = {
  id: "kribi-2024",
  title: "Port Autonome de Kribi · 2024",
  text: { fr: "Accompagnement des collaborateurs dans la prise en main des assistants numériques.", en: "Helping colleagues get started with the digital assistants." },
  photos: [kribiPhoto],
};

function fromJob(item: TimelineItem, projects: Project[], l: Lang): Entry {
  const project = projects.find((entry) => entry.id === item.projectId);
  const [role = ""] = item.role[l].split(" · ");
  const result = project?.result[l];
  return {
    id: item.id,
    company: item.company,
    date: timelineDate(item, l),
    role,
    place: item.company.replace(" · ", ", "),
    text: item.desc[l],
    // Only a measured result is worth a second line here; the others are on the project page.
    result: result && /\d/.test(result) ? result : undefined,
    project,
  };
}

function CompanyLogo({ company }: { company: string }) {
  const logo = logos.get(company);
  return logo ? <img src={logo} alt="" loading="lazy" /> : null;
}

function JobText({ entry }: { entry: Entry }) {
  return <><p>{entry.text}</p>{entry.result && <p><strong>{entry.result}</strong></p>}</>;
}

function JobLine({ entry }: { entry: Entry }) {
  const l = useLang();
  const { project } = entry;
  return (
    <li>
      <p className="job-date">{entry.date}</p>
      <div>
        <h3>{project ? <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p}>{entry.role}<span className="sr-only">, {l === "fr" ? "voir le projet" : "view the project"} {project.name}</span></Link> : entry.role}</h3>
        <JobText entry={entry} />
      </div>
      <p className="job-company"><CompanyLogo company={entry.company} />{entry.place}</p>
    </li>
  );
}

function JobRow({ entry, open, onToggle }: { entry: Entry; open: boolean; onToggle: (event: MouseEvent<HTMLElement>) => void }) {
  const l = useLang();
  const { project } = entry;
  const panel = `poste-${entry.id}`;
  return (
    <li>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panel} onClick={onToggle}>
          <span className="job-logo"><CompanyLogo company={entry.company} /></span>
          <span>{entry.role}<small><b>{entry.place}</b>{entry.date}</small></span>
          {open ? <Minus size={22} aria-hidden="true" /> : <Plus size={22} aria-hidden="true" />}
        </button>
      </h3>
      <div id={panel} className="job-panel" hidden={!open}>
        <JobText entry={entry} />
        {project && <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p}>{l === "fr" ? "Voir le projet" : "View the project"}<span className="sr-only"> {project.name}</span></Link>}
      </div>
    </li>
  );
}

// Lines in three columns on a computer or tablet, rows that open on a phone. CSS shows one of the two.
export function Experience({ jobs, projects }: { jobs: TimelineItem[]; projects: Project[] }) {
  const l = useLang();
  const { openId, toggle } = useOpenRow(jobs[0]?.id);
  const entries = jobs.map((item) => fromJob(item, projects, l));
  return (
    <>
      <div className="container"><ol className="job-lines">{entries.map((entry) => <JobLine key={entry.id} entry={entry} />)}</ol></div>
      <ol className="container job-rows">{entries.map((entry) => <JobRow key={entry.id} entry={entry} open={entry.id === openId} onToggle={(event) => toggle(entry.id, event.currentTarget)} />)}</ol>
    </>
  );
}

// Training he gives: its own block under the jobs. Sessions with photos first, the others as plain lines.
export function Training({ items }: { items: TrainingItem[] }) {
  const l = useLang();
  const shown = items.flatMap((item) => {
    // The view of the whole workshop opens the series.
    const photos = item.photos?.toSorted((a, b) => Number(b.url.includes("atelier")) - Number(a.url.includes("atelier")));
    return photos?.length ? [{ ...item, photos }] : [];
  });
  const others = items.filter((item) => !item.photos?.length);
  return (
    <div className="container home-training">
      <h3>{l === "fr" ? "Je forme aussi les équipes à l’IA" : "I also train teams in AI"}</h3>
      <div className="training-pair">
        {[...shown, kribiSupport].map((item) => (
          <article key={item.id}>
            <PhotoCarousel photos={item.photos} />
            <h4>{item.title.replaceAll(" · ", ", ")}</h4>
            <p>{item.text[l]}</p>
          </article>
        ))}
        {others.map((item) => <article key={item.id} data-text="true"><h4>{item.title.replaceAll(" · ", ", ")}</h4><p>{item.text[l]}</p></article>)}
      </div>
    </div>
  );
}
