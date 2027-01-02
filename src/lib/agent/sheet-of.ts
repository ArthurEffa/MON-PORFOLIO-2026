import { guides, type Topic } from "../guide-answers";

const sheetOf: Partial<Record<string, string>> = { training: "trainings", experience: "jobs", skills: "skills", contact: "contact", projects: "projects" };
// The sheet of facts behind a prepared answer about the owner, found from the place it leads to.
export const sheetOfTopic = ({ to = "" }: Pick<Topic, "to">) => (guides[to] ? `project/${to}` : sheetOf[to] ?? "owner");
