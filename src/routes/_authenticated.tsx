import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { getStoredSession } from "@/services/sessionStore";

// The session lives in the browser (localStorage), so these pages are rendered in the
// browser only: the server could never know whether the guest is signed in.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: ({ location }) => {
    if (!getStoredSession()) {
      throw redirect({ to: "/bejelentkezes", search: { redirect: location.href } });
    }
  },
  component: () => <Outlet />,
});
