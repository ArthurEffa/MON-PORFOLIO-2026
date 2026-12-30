import { SchoolName } from "@/components/portfolio-marks";
import { ArrowRight } from "@/components/portfolio";
import { useLang } from "@/components/portfolio-hooks";
import type { PortfolioContent } from "@/lib/portfolio-content";

// Skills, then diplomas, then languages: three separate blocks, one under the other.
export function Skills({ content }: { content: PortfolioContent }) {
  const l = useLang();
  const { profile, settings } = content;
  const lead = profile.aboutWork[1];
  const photo = content.soutenancePhoto;
  const extras = settings.sections.complementary ? content.complementary : [];
  return (
    <section id="competences" className="home-skills" aria-labelledby="skills-title">
      <div className="container">
        <h2 id="skills-title">{l === "fr" ? "Compétences" : "Skills"}</h2>
        {lead && <p className="section-lead">{lead[l]}</p>}
        {settings.sections.skills && <ul className="skill-grid">{content.expertise.map((item) => <li key={item.id}><h4>{item.title[l]}</h4><p>{item.desc[l]}</p><p className="skill-tools">{item.tools.join(", ")}</p></li>)}</ul>}
      </div>
      <div className="container skill-block">
        <h3>{l === "fr" ? "Diplômes" : "Education"}</h3>
        <div className="diplomas">
          {photo && <img src={photo.url} alt={photo.alt[l]} width={photo.width} height={photo.height} loading="lazy" />}
          <ul>{content.education.map((item) => <li key={item.id}><h4>{item.title[l]}</h4><SchoolName name={item.school} /><p className="skill-tools">{item.year}</p></li>)}</ul>
        </div>
      </div>
      <div className="container skill-block">
        <h3>{l === "fr" ? "Langues" : "Languages"}</h3>
        <p>{profile.languages[l].replace(" · ", ", ")}. {l === "fr" ? "Références disponibles sur demande." : "References available on request."}</p>
      </div>
      {extras.length > 0 && <div className="container skill-block">
        <h3>{l === "fr" ? "À lire aussi" : "Further reading"}</h3>
        <ul className="skill-grid">{extras.map((item) => <li key={item.id}><h4>{item.title[l]}</h4><p>{item.text[l]}</p><p className="skill-tools">{item.source}</p>{item.url && <a className="text-arrow" href={item.url} target="_blank" rel="noopener noreferrer">{l === "fr" ? "Consulter" : "Read more"}<ArrowRight size={18} aria-hidden="true" /></a>}</li>)}</ul>
      </div>}
    </section>
  );
}
