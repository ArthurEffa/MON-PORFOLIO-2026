// Created by the Lovable Auth integration. Edit to tune SDK options; it is
// only re-created when deleted.
import { APIError, createAuthServer, type AuthServer } from "@lovable.dev/lovable-auth-js/server";

import { AUTH_SETUP } from "@/integrations/auth/setup";

const ADMIN_EMAIL = "effajunior237@gmail.com";
const ADMIN_USER_ID = "8a55019d-3e10-4fec-99a8-2276659eb1fb";

let instance: AuthServer | null = null;

export function getAuth(): AuthServer {
  if (!instance) {
    instance = createAuthServer({
      setup: AUTH_SETUP,
      trustRequestOrigin: true,
      errorURL: "/connexion-admin",
      hooks: {
        session: {
          create: {
            before: async ({ user }) => {
              const email = user.email?.toLowerCase();
              const allowed = email ? email === ADMIN_EMAIL : user.id === ADMIN_USER_ID;
              if (!allowed) {
                throw new APIError(403, "Accès réservé à l’administrateur du portfolio.");
              }
            },
          },
        },
      },
    });
  }
  return instance;
}
