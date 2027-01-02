import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AdminPageHeader, mutationMessage } from "./admin-ui";
import type { Count } from "@/lib/agent/report";
import { periods, removeQuestion, reportQueryOptions, type Period, type Report } from "@/lib/agent/report.functions";
import { room } from "@/lib/agent/reply";
import { owner } from "@/lib/guide-answers";
import type { PortfolioContent } from "@/lib/portfolio-content";

const periodNames: Record<Period, string> = { 7: "7 jours", 30: "30 jours", 365: "12 mois" };
// The sheets of facts, and why a question has none.
const subjectNames: Partial<Record<string, string>> = {
  owner: "Arthur en général", practical: "Infos pratiques", contact: "Contact", jobs: "Expérience", trainings: "Formations à l’IA", skills: "Compétences",
  education: "Diplômes", projects: "Ses projets", unstated: "Sans réponse", opinion: "Avis demandé", offTopic: "Hors sujet",
};
const shownSubjects = 8;

function useSubjectName(content: PortfolioContent) {
  return (subject: string) => content.projects.find(({ id }) => subject === `project/${id}`)?.name ?? subjectNames[subject] ?? "Autres";
}
// Subjects without a name of their own are counted together, like those past the eighth.
function grouped(counts: readonly Count[], nameOf: (subject: string) => string): Count[] {
  const named = counts.map(({ name, count }) => ({ name: nameOf(name), count }));
  const kept = named.filter(({ name }) => name !== "Autres").slice(0, shownSubjects);
  const others = named.filter((count) => !kept.includes(count)).reduce((sum, { count }) => sum + count, 0);
  return others > 0 ? [...kept, { name: "Autres", count: others }] : kept;
}
function inWords(seconds: number | undefined) {
  if (seconds === undefined) return "-";
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole} s`;
  const rest = whole % 60;
  return `${Math.floor(whole / 60)} min${rest ? ` ${String(rest).padStart(2, "0")}` : ""}`;
}
const whole = (value: number) => value.toLocaleString("fr-FR");
const dollars = (value: number) => (value < 0.01 ? "moins de 0,01 $" : `${value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`);
const dayOf = (at: string) => new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

function Bars({ counts }: { counts: readonly Count[] }) {
  const most = Math.max(1, ...counts.map(({ count }) => count));
  if (counts.length === 0) return <p className="assistant-none">Rien pour le moment.</p>;
  return (
    <ol className="assistant-bars">
      {counts.map(({ name, count }) => <li key={name}><span><i style={{ width: `${(count / most) * 100}%` }} /><b>{name}</b></span><strong>{count}</strong></li>)}
    </ol>
  );
}

// The number stands on its column.
const columnHeight = 130;
function Stops({ stops }: { stops: readonly number[] }) {
  const most = Math.max(1, ...stops);
  return (
    <>
      <ol className="assistant-stops">
        {stops.map((count, index) => (
          <li key={index}>
            <span className="sr-only">{`Question ${index + 1} : ${count} discussion${count > 1 ? "s" : ""}`}</span>
            <span aria-hidden="true">{count > 0 && count}<i style={{ height: `${(count / most) * columnHeight}px` }} /></span>
            <small aria-hidden="true">{index + 1}</small>
          </li>
        ))}
      </ol>
      <p className="assistant-axis" aria-hidden="true">Numéro de la question</p>
    </>
  );
}

function Unanswered({ lines, nameOf }: { lines: Report["unanswered"]; nameOf: (subject: string) => string }) {
  const queries = useQueryClient();
  const remove = useServerFn(removeQuestion);
  const removal = useMutation({ mutationFn: (id: number) => remove({ data: { id } }), onSuccess: () => queries.invalidateQueries({ queryKey: ["assistant"] }) });
  return (
    <section className="admin-panel assistant-wide">
      <h2>Questions restées sans réponse</h2>
      <p>Le site ne donnait pas l’information. Chaque texte s’efface après 30 jours.</p>
      {lines.length === 0
        ? <p className="assistant-none">Aucune. L’assistant a su répondre, ou personne ne l’a encore interrogé.</p>
        : <ul className="assistant-lines">
          {lines.map(({ id, question, about, at }) => (
            <li key={id}>
              <b>{question.replace(/ ([?!])/g, "\u00a0$1")}</b>
              <span>{about === owner ? "Arthur" : nameOf(`project/${about}`)}, {dayOf(at)}</span>
              <button type="button" disabled={removal.isPending} onClick={() => removal.mutate(id)}>Retirer<span className="sr-only"> « {question} »</span></button>
            </li>
          ))}
        </ul>}
      {removal.isError && <p role="alert" className="admin-form-error">{mutationMessage(removal.error)}</p>}
      <Link to="/admin/$module" params={{ module: "profil" }} activeOptions={{ exact: true, includeHash: true }} className="text-link">Compléter mes infos pratiques</Link>
    </section>
  );
}

export function AssistantFigures({ report, content }: { report: Report; content: PortfolioContent }) {
  const nameOf = useSubjectName(content);
  const { talks, questions, seconds, contacts, steps, details, ai } = report;
  const figures = [
    { value: talks, label: talks > 1 ? "discussions" : "discussion" },
    { value: questions, label: questions > 1 ? "questions posées" : "question posée" },
    { value: inWords(seconds), label: "durée habituelle" },
    { value: contacts, label: "allées vers le contact" },
  ];
  const settings = [
    { label: "« OK, on y va » cliqué", value: `${details.went} sur ${details.offers}` },
    { label: "Message proposé, accepté", value: `${details.accepted} sur ${details.invited}` },
    { label: "Suggestions suivies", value: `${details.suggested} sur ${questions}` },
    { label: "Limite des 10 atteinte", value: details.limit },
    { label: "Sur téléphone", value: `${details.phone} sur ${talks}` },
    { label: "En anglais", value: `${details.english} sur ${talks}` },
    { label: "Pannes de l’IA", value: details.failed },
  ];
  const spent = ai && [
    { label: "Réponses écrites par l’IA", value: whole(ai.calls) },
    { label: "Envoyés par question", value: whole(ai.sent) },
    { label: "Dont déjà en mémoire", value: `${Math.round(ai.reused * 100)} %` },
    { label: "Reçus par réponse", value: whole(ai.received) },
    { label: "La plus longue", value: `${whole(ai.longest)} sur ${whole(room)}` },
    { label: "Coût estimé", value: dollars(ai.dollars) },
  ];
  return (
    <>
      <dl className="assistant-figures">{figures.map(({ value, label }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="admin-dashboard-grid assistant-grid">
        <Unanswered lines={report.unanswered} nameOf={nameOf} />
        <section className="admin-panel"><h2>Ce qui les intéresse</h2><p>Questions par sujet</p><Bars counts={grouped(report.subjects, nameOf)} /></section>
        <section className="admin-panel"><h2>Où ils s’arrêtent</h2><p>Nombre de discussions, selon la dernière question posée</p><Stops stops={report.stops} /></section>
        <section className="admin-panel"><h2>Jusqu’au contact</h2><p>Combien de discussions arrivent à chaque étape</p><Bars counts={[{ name: "Discussion commencée", count: steps.started }, { name: "Au moins 2 questions", count: steps.continued }, { name: "Allée vers le contact", count: steps.contact }, { name: "E-mail, téléphone ou réseau cliqué", count: steps.wrote }]} /></section>
        <section className="admin-panel"><h2>Juste avant le contact</h2><p>Le dernier sujet avant le clic</p><Bars counts={grouped(report.before, nameOf)} /></section>
        <section className="admin-panel assistant-wide"><h2>En détail</h2><p>Pour régler l’assistant</p><dl className="assistant-details">{settings.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
        <section className="admin-panel assistant-wide">
          <h2>Tokens de l’IA</h2>
          <p>Un token, c’est environ 4 caractères. Coût au tarif d’OpenAI, celui de Lovable peut être différent.</p>
          {spent ? <dl className="assistant-details">{spent.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p className="assistant-none">Rien pour le moment.</p>}
        </section>
      </div>
    </>
  );
}

// What the visitors ask the assistant, and what leads them to write.
export function AssistantAdmin({ content }: { content: PortfolioContent }) {
  const [days, setDays] = useState<Period>(30);
  const { data, error, isPlaceholderData, refetch } = useQuery({ ...reportQueryOptions(days), placeholderData: keepPreviousData });
  return (
    <>
      <AdminPageHeader title="Assistant" description="Ce que les visiteurs demandent, et ce qui les mène à vous écrire." action={
        <div className="assistant-periods" role="group" aria-label="Période">
          {periods.map((period) => <button key={period} type="button" aria-pressed={period === days} onClick={() => setDays(period)}>{periodNames[period]}</button>)}
        </div>
      } />
      {data?.isExample && <p className="assistant-example">Chiffres d’exemple : ce site tourne sur votre ordinateur. Vos propres essais s’y ajoutent.</p>}
      {error
        ? <div className="admin-state-card" role="alert"><h2>Chiffres indisponibles</h2><p>{error.message}</p><button type="button" className="text-link" onClick={() => { void refetch(); }}>Réessayer</button></div>
        : data
          ? <div className="assistant-report" data-old={isPlaceholderData}>{data.talks === 0 && <p className="assistant-example">Aucune discussion sur cette période.</p>}<AssistantFigures report={data} content={content} /></div>
          : <p role="status">Lecture des chiffres</p>}
    </>
  );
}
