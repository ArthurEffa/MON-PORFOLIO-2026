import { useEffect, useState } from "react";
import { createFileRoute, Outlet, Link, redirect, useRouter } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { ManageAccountButton, SignOutButton } from "@lovable.dev/lovable-auth-js";
import { AdminNav } from "@/components/admin/admin-nav";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { leaveOwnerMark } from "@/lib/guide-trace";
import { lovable } from "@/integrations/lovable-client";

const ADMIN_USER_ID = "8a55019d-3e10-4fec-99a8-2276659eb1fb";

export const Route = createFileRoute("/_admin")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/connexion-admin" });
    if (context.session.user.id !== ADMIN_USER_ID) throw redirect({ to: "/acces-refuse" });
    return { adminUser: context.session.user };
  },
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
});

function AdminAccount({ email }: { email: string }) {
  const router = useRouter();
  return (
    <div className="admin-account">
      <small>{email}</small>
      <ManageAccountButton client={lovable.auth} locale="fr">
        <button type="button" className="admin-account-button">Gérer mon compte</button>
      </ManageAccountButton>
      <SignOutButton client={lovable.auth} callbackURL="/" onSignedOut={() => { void router.invalidate(); }}>
        <button type="button" className="admin-account-button">Se déconnecter</button>
      </SignOutButton>
    </div>
  );
}

function AdminLayout() {
  const { adminUser } = Route.useRouteContext();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(leaveOwnerMark, []);
  const email = adminUser.email ?? "Compte administrateur";
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">Arthur EFFA</Link>
        <AdminNav />
        <AdminAccount email={email} />
      </aside>
      <div className="admin-main">
        <header className="admin-mobile-top">
          <Link to="/admin" className="admin-brand">Arthur EFFA</Link>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger className="admin-menu-button" aria-label="Ouvrir le menu"><Menu size={24} aria-hidden="true" /></SheetTrigger>
            <SheetContent side="left" className="admin-drawer">
              <SheetTitle className="admin-brand">Arthur EFFA</SheetTitle>
              <SheetDescription className="sr-only">Menu de l’administration</SheetDescription>
              <AdminNav onNavigate={() => setMenuOpen(false)} />
              <AdminAccount email={email} />
            </SheetContent>
          </Sheet>
        </header>
        <main className="admin-content"><Outlet /></main>
      </div>
    </div>
  );
}
