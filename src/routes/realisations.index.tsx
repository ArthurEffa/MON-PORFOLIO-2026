import { createFileRoute, redirect } from "@tanstack/react-router";

// Former page, now a section of the home page; old links keep working.
export const Route = createFileRoute("/realisations/")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/", hash: "projets", search, statusCode: 301 });
  },
});
