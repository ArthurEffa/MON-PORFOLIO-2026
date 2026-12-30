import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/components/portfolio-hooks";
import { timelineDate, type Project } from "@/lib/portfolio";
import { kribiPhoto, soutenancePhoto } from "@/lib/portfolio-career";
import type { PhotoItem, TimelineItem, TrainingItem } from "@/lib/portfolio-content";
import { projectTechnologies } from "@/lib/technologies";

type Lang = ReturnType<typeof useLang>;
type Entry = { id: string; date: string; role: string; place: string; text: string; result?: string | undefined; photo?: PhotoItem | undefined; project?: Project | undefined };

const jobPhotos = new Map([["safewings-gestock", soutenancePhoto], ["pakazure", kribiPhoto]]);

function fromJob(item: TimelineItem, projects: Project[], l: Lang): Entry {
  const project = projects.find((entry) => entry.id === item.projectId);
  const [role = "", detail] = item.role[l].split(" · ");
  const result = project?.result[l];
  return {
    id: item.id,
    date: timelineDate(item, l),
    role,
    place: [item.company.replace(" · ", ", "), detail?.toLowerCase()].filter(Boolean).join(", "),
    text: item.desc[l],
    // Only a measured result is worth a second line here; the others are on the project page.
    result: result && /\d/.test(result) ? result : undefined,
    photo: jobPhotos.get(item.projectId ?? ""),
    project,
  };
}

function Row({ entry }: { entry: Entry }) {
  const l = useLang();
  const { project, photo } = entry;
  const technologies = project ? projectTechnologies(project) : [];
  return (
    <li>
      <p className="work-date">{entry.date}</p>
      <div>
        <h3>{project ? <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p}>{entry.role}<span className="sr-only">, {l === "fr" ? "voir le projet" : "view the project"} {project.name}</span><ArrowRight size={20} aria-hidden="true" /></Link> : entry.role}</h3>
        <p className="work-place">{entry.place}</p>
        <p>{entry.text}</p>
        {entry.result && <p><strong>{entry.result}</strong></p>}
        {technologies.length > 0 && <p className="work-tech">{technologies.map(({ name, logo }) => <span key={name} data-technology={name}>{logo && <img src={logo} alt="" width={18} height={18} loading="lazy" />}{name}</span>)}</p>}
      </div>
      {photo && <img className="work-photo" src={photo.url} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" />}
    </li>
  );
}

export function Experience({ jobs, projects }: { jobs: TimelineItem[]; projects: Project[] }) {
  const l = useLang();
  return <ol className="container work-list">{jobs.map((item) => <Row key={item.id} entry={fromJob(item, projects, l)} />)}</ol>;
}

// Training he gives: its own block under the jobs. Sessions with photos first, the others as plain lines.
export function Training({ items }: { items: TrainingItem[] }) {
  const l = useLang();
  const shown = items.flatMap((item) => {
    const photo = item.photos?.find((entry) => entry.url.includes("atelier")) ?? item.photos?.[0];
    return photo ? [{ ...item, photo }] : [];
  });
  const others = items.filter((item) => !item.photos?.length);
  return (
    <div className="container home-training">
      <h3>{l === "fr" ? "Je forme aussi les équipes à l’IA" : "I also train teams in AI"}</h3>
      <div className="training-pair">
        {shown.map((item) => (
          <article key={item.id}>
            <div data-reveal="image"><img src={item.photo.url} alt={item.photo.alt[l]} width={item.photo.width} height={item.photo.height} loading="lazy" /></div>
            <h4>{item.title.replaceAll(" · ", ", ")}</h4>
            <p>{item.text[l]}</p>
          </article>
        ))}
        {others.map((item) => <article key={item.id}><h4>{item.title.replaceAll(" · ", ", ")}</h4><p>{item.text[l]}</p></article>)}
      </div>
    </div>
  );
}
