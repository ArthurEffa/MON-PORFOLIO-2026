import { createFileRoute, redirect } from "@tanstack/react-router";

// Former page, now a section of the home page; old links keep working.
export const Route = createFileRoute("/contact")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/", hash: "contact", search, statusCode: 301 });
  },
});
