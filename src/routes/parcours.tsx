import { createFileRoute, redirect } from "@tanstack/react-router";

// Former page, now a section of the home page; old links keep working.
export const Route = createFileRoute("/parcours")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/", hash: "experience", search, statusCode: 301 });
  },
});
