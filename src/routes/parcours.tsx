import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useLang, PageIntro, PhotoCarousel, ArrowRight } from "@/components/portfolio";
import { SchoolName } from "@/components/portfolio-marks";
import { PublicError, PublicNotFound } from "@/components/public-state";
import { portfolioQueryOptions } from "@/lib/portfolio-query";
import { c, langOf, meta, timelineDate } from "@/lib/portfolio";

export const Route = createFileRoute("/parcours")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQueryOptions()),
  head: ({ loaderData, match }) => meta(
    c("Parcours", "Background"),
    c("Le parcours d’Arthur Effa : expériences, formations IA dispensées, diplôme d’ingénieur en génie logiciel et compétences.", "Arthur Effa’s background: experience, AI training delivered, software engineering degree and skills."),
    langOf(match.search),
    loaderData?.settings,
  ),
  component: Background,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function Background() {
  const l = useLang();
  const { data: content } = useSuspenseQuery(portfolioQueryOptions());
  const { profile, settings } = content;
  return (
    <main id="top">
      <PageIntro title={l === "fr" ? "Parcours" : "Background"}>
        <div className="story"><p>{profile.aboutIntro[l]}</p>{profile.aboutWork.map((text) => <p key={text.fr}>{text[l]}</p>)}</div>
      </PageIntro>
      {settings.sections.experiences && <section className="container section" aria-labelledby="experience-title">
        <h2 id="experience-title" className="section-title">{l === "fr" ? "Expériences" : "Experience"}</h2>
        <ol className="timeline">
          {content.timeline.map((item) => {
            const project = content.projects.find((entry) => entry.id === item.projectId);
            return (
              <li key={item.id} data-reveal>
                <span className="timeline-date">{timelineDate(item, l)}</span>
                <div>
                  <h3>{item.role[l]}</h3>
                  <p className="timeline-company">{item.company}</p>
                  <p>{item.desc[l]}</p>
                  {project && <Link to="/realisations/$slug" params={{ slug: project.id }} search={(p) => p} className="inline-link">{l === "fr" ? "Voir le projet" : "View the project"} : {project.name}<ArrowRight size={16} aria-hidden="true" /></Link>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>}
      {settings.sections.training && <section id="impact" className="container section" aria-labelledby="impact-title">
        <h2 id="impact-title" className="section-title">{l === "fr" ? "Impact & transmission" : "Impact & knowledge sharing"}</h2>
        <div className="impact-grid">
          {content.training.map((item) => (
            <article key={item.id} id={item.id} data-reveal>
              <p className="impact-kind">{item.kind[l]}</p>
              <h3>{item.title}</h3>
              <p>{item.text[l]}</p>
              {item.photos && item.photos.length > 0 && <PhotoCarousel label={item.title} photos={item.photos} />}
            </article>
          ))}
        </div>
      </section>}
      <section className="container section education" aria-labelledby="education-title">
        <div>
          <h2 id="education-title" className="section-title">{l === "fr" ? "Formation académique" : "Education"}</h2>
          <ul className="education-list">
            {content.education.map((item) => <li key={item.id}><span>{item.year}</span><div><h3>{item.title[l]}</h3><SchoolName name={item.school} /></div></li>)}
          </ul>
        </div>
        {content.soutenancePhoto && <figure id="soutenance" className="defence-photo" data-reveal><img src={content.soutenancePhoto.url} alt={content.soutenancePhoto.alt[l]} width={content.soutenancePhoto.width} height={content.soutenancePhoto.height} loading="lazy" /></figure>}
      </section>
      {settings.sections.skills && <section className="container section" aria-labelledby="skills-title">
        <h2 id="skills-title" className="section-title">{l === "fr" ? "Compétences" : "Skills"}</h2>
        <div className="skills-grid">
          {content.expertise.map((item) => <article key={item.id} data-reveal><h3>{item.title[l]}</h3><p>{item.desc[l]}</p><ul className="tags">{item.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul></article>)}
        </div>
      </section>}
      {settings.sections.complementary && content.complementary.length > 0 && <section className="container section" aria-labelledby="more-title">
        <h2 id="more-title" className="section-title">{l === "fr" ? "Contenus complémentaires" : "Additional content"}</h2>
        <div className="impact-grid">{content.complementary.map((item) => <article key={item.id}><h3>{item.title[l]}</h3><p>{item.text[l]}</p><p className="timeline-company">{item.source}</p>{item.url && <a className="inline-link" href={item.url} target="_blank" rel="noopener noreferrer">{l === "fr" ? "Consulter" : "Read more"}<ArrowRight size={16} aria-hidden="true" /></a>}</article>)}</div>
      </section>}
      <section className="container section languages" aria-labelledby="languages-title">
        <h2 id="languages-title" className="section-title">{l === "fr" ? "Langues" : "Languages"}</h2>
        <p className="languages-value">{profile.languages[l]}</p>
        <p>{l === "fr" ? "Références disponibles sur demande." : "References available on request."}</p>
      </section>
    </main>
  );
}
