<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Routing is TanStack Router (file routes in `src/routes`), not React Router or `src/pages`: the stack only supports it.
- Pages, components and hooks never read data directly: they call `authService`, `reservationService` or `tableService` in `src/services`. Why: the mocks get swapped for the ASP.NET Core API by changing one line per service.
- Lovable Cloud is enabled but unused: app data still goes only through `src/services` (mocks now, the separately built ASP.NET Core API later). Add no server functions or tables unless the user asks.
- Only `src/services/mock/*` and `sessionStore.ts` touch localStorage; real HTTP goes through `src/services/apiClient.ts` only.
- The session is browser-only, so routes under `src/routes/_authenticated` use `ssr: false` and the gate reads `getStoredSession()` in `beforeLoad`.
- Room geometry, capacities and mergeable pairs live only in `src/data/layout.ts`; restaurant name and booking rules only in `src/data/restaurant.ts`.
- Table assignment stays a pure function in `src/lib/assignTables.ts` with tests in `src/test/assignTables.test.ts`; UI components never choose tables.
- No `any`; errors shown to guests are `ServiceError`s with Hungarian messages.
