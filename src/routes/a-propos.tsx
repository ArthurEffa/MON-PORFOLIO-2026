import { createFileRoute, redirect } from "@tanstack/react-router";

// The former address of the Parcours page; old links keep working.
export const Route = createFileRoute("/a-propos")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/parcours", search, statusCode: 301 });
  },
});
