import { Link } from "@tanstack/react-router";
import bcs from "@/assets/logo-bcs.png";
import ips from "@/assets/logo-ips.png";
import ova from "@/assets/logo-ova.png";
import kribi from "@/assets/logo-port-kribi.png";
import publicity from "@/assets/logo-publicity-design.png";
import { PhotoCarousel } from "@/components/photo-carousel";
import { useLang, useTexts } from "@/components/portfolio-hooks";
import { timelineDate, type Project } from "@/lib/portfolio";
import type { TimelineItem, TrainingItem } from "@/lib/portfolio-content";

type Lang = ReturnType<typeof useLang>;
type Entry = { id: string; date: string; role: string; place: string; logo: string | undefined; project?: Project | undefined };

// Official logos, unless another one is chosen in the administration. A company without one shows its name.
const logos = new Map([
  ["IPS Engineering Africa", ips],
  ["Business Consulting and Services", bcs],
  ["OVA Consulting", ova],
  ["BCS · Publicity and Design", publicity],
  ["Port Autonome de Kribi", kribi],
]);

function fromJob(item: TimelineItem, projects: Project[], l: Lang): Entry {
  return {
    id: item.id,
    date: timelineDate(item, l),
    role: (item.shownRole ?? item.role)[l],
    place: item.company.replace(" · ", ", "),
    logo: item.logo ?? logos.get(item.company),
    project: projects.find((entry) => entry.id === item.projectId),
  };
}

function CompanyLogo({ entry }: { entry: Entry }) {
  const { logo } = entry;
  return <div className="job-logo">{logo ? <img src={logo} alt="" loading="lazy" /> : <b aria-hidden="true">{entry.place}</b>}</div>;
}

// The job title leads to the project done there, when it has a page.
function JobTitle({ entry }: { entry: Entry }) {
  const l = useLang();
  const { project, role } = entry;
  if (!project) return <h3>{role}</h3>;
  return <h3><Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p}>{role}<span className="sr-only">, {l === "fr" ? "voir le projet" : "view the project"} {project.name}</span></Link></h3>;
}

// The current job in large, then the others by date.
export function Experience({ jobs, projects }: { jobs: TimelineItem[]; projects: Project[] }) {
  const l = useLang();
  const [current, ...others] = jobs.map((item) => fromJob(item, projects, l));
  if (!current) return null;
  return (
    <ol className="container jobs">
      <li className="job-current" data-reveal="follow"><CompanyLogo entry={current} /><div><JobTitle entry={current} /><p>{current.place}<span>{current.date}</span></p></div></li>
      {others.map((entry) => <li key={entry.id} data-reveal="follow"><CompanyLogo entry={entry} /><div><JobTitle entry={entry} /><p>{entry.place}<span>{entry.date}</span></p></div></li>)}
    </ol>
  );
}

// Training he gives: its own dark band under the jobs. Sessions with photos first, the others side by side as text.
export function Training({ items }: { items: TrainingItem[] }) {
  const l = useLang();
  const t = useTexts();
  const shown = items.flatMap((item) => {
    // The view of the whole workshop opens the series.
    const photos = item.photos?.toSorted((a, b) => Number(b.url.includes("atelier")) - Number(a.url.includes("atelier")));
    return photos?.length ? [{ ...item, photos }] : [];
  });
  const others = items.filter((item) => !item.photos?.length);
  return (
    <div className="home-training">
      <div className="container"><h3 data-reveal="rise" data-stop="training">{t("training.title")}</h3></div>
      <div className="container shots">
        {shown.map((item) => (
          <article key={item.id} data-reveal="photos">
            <PhotoCarousel photos={item.photos} />
            <div><h4>{item.title.replaceAll(" · ", ", ")}</h4><p>{(item.short ?? item.text)[l]}</p></div>
          </article>
        ))}
        {others.length > 0 && <div className="training-others">{others.map((item) => <article key={item.id} data-reveal="fade"><h4>{item.title.replaceAll(" · ", ", ")}</h4><p>{(item.short ?? item.text)[l]}</p></article>)}</div>}
      </div>
    </div>
  );
}
