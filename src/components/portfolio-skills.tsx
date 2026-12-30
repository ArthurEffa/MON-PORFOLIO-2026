import { Languages } from "lucide-react";
import { SchoolLogo } from "@/components/portfolio-marks";
import { ArrowRight } from "@/components/portfolio";
import { useLang } from "@/components/portfolio-hooks";
import { photoCutout } from "@/lib/photo-source";
import type { PortfolioContent } from "@/lib/portfolio-content";

// Skills and their tools, then diplomas and languages with the graduation photo after them.
export function Skills({ content }: { content: PortfolioContent }) {
  const l = useLang();
  const { profile, settings } = content;
  const photo = content.soutenancePhoto;
  const cutout = photo && photoCutout(photo);
  const extras = settings.sections.complementary ? content.complementary : [];
  return (
    <section id="competences" className="home-skills" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title" data-reveal="rise">{l === "fr" ? "Compétences" : "Skills"}</h2>
        {settings.sections.skills && <ul className="skill-grid">{content.expertise.map((item) => <li key={item.id} data-reveal="line"><h3>{item.title[l]}</h3><p>{item.tools.join(", ")}</p></li>)}</ul>}
      </div>
      <div className="container diplomas">
        <div>
          <h3 data-reveal="rise">{l === "fr" ? "Diplômes et langues" : "Education and languages"}</h3>
          <ul>
            {content.education.map((item) => <li key={item.id} data-reveal="fade"><SchoolLogo name={item.school} /><div><h4>{item.title[l]}</h4><p>{item.school.replace(" · ", ", ")}, {item.year}</p></div></li>)}
            <li data-reveal="fade"><span className="school-logo"><Languages size={34} strokeWidth={1.5} aria-hidden="true" /></span><div><h4>{l === "fr" ? "Langues" : "Languages"}</h4><p>{profile.languages[l].replace(" · ", ", ")}</p></div></li>
          </ul>
        </div>
        {photo && cutout && <div className="cutout"><div><img src={cutout.body} alt={photo.alt[l]} width={656} height={1038} loading="lazy" /></div><img src={cutout.hands} alt="" width={656} height={102} loading="lazy" /></div>}
        {photo && !cutout && <img src={photo.url} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" data-reveal="image" />}
      </div>
      {extras.length > 0 && <div className="container skill-block">
        <h3 data-reveal="rise">{l === "fr" ? "À lire aussi" : "Further reading"}</h3>
        <ul className="skill-grid">{extras.map((item) => <li key={item.id} data-reveal="line"><h4>{item.title[l]}</h4><p>{item.text[l]}</p><p className="skill-tools">{item.source}</p>{item.url && <a className="text-arrow" href={item.url} target="_blank" rel="noopener noreferrer">{l === "fr" ? "Consulter" : "Read more"}<ArrowRight size={18} aria-hidden="true" /></a>}</li>)}</ul>
      </div>}
    </section>
  );
}
