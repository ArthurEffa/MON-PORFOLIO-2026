import { call } from "./database.server";
import { recordsSchema, type Journal } from "./journal";

// documentation/lovable/statistiques.sql
export const databaseJournal: Journal = {
  note: async (event, unanswered) => { await call("assistant_note", { _event: event, _unanswered: unanswered ?? null }); },
  read: async (days) => recordsSchema.parse(await call("assistant_report", { _days: days })),
  remove: async (id) => { await call("assistant_remove_question", { _id: id }); },
  isExample: false,
};
