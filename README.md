# NOIR – table reservation (frontend)

Frontend of a restaurant/guesthouse table reservation app. The UI is in Hungarian.
There is **no backend yet**: every data call goes through a service layer that is
currently backed by mock implementations (localStorage). The real ASP.NET Core Web API
can be plugged in without touching pages or components.

Built with React + TypeScript, Tailwind CSS, shadcn/ui, React Hook Form + Zod and
TanStack Router/Query (TanStack Start).

```sh
bun install
bun run dev      # http://localhost:8080
bun run test     # Vitest, incl. the table assignment algorithm
```

Demo account (mock only): `demo@noir.hu` / `Demo1234`.

## Folder structure

```text
src/
  routes/                 pages (file-based routing)
    index.tsx               /               landing page
    bejelentkezes.tsx       /bejelentkezes  login
    regisztracio.tsx        /regisztracio   register
    _authenticated.tsx      gate: redirects to login, returns afterwards
    _authenticated/
      foglalas.tsx          /foglalas       reservation flow
      foglalasaim.tsx       /foglalasaim    my reservations
  components/
    layout/                 Navbar, Footer, AuthCard
    reservation/            FloorPlan (SVG), SectionPicker, forms, cards
    ui/                     shadcn/ui
  context/AuthContext.tsx   token + user, persisted
  hooks/                    useAuth, useReservations (queries + mutations)
  services/                 <- the only layer that knows where data comes from
    apiClient.ts            single HTTP client: base URL + JWT header
    authService.ts          interface + which implementation is active
    reservationService.ts
    tableService.ts
    sessionStore.ts         persisted session (token + user)
    errors.ts               ServiceError used by UI, mocks and API client
    mock/                   localStorage implementations + seed data
  lib/
    assignTables.ts         pure table assignment algorithm (+ MERGE_SEAT_PENALTY)
    sectionAvailability.ts  free seats / "can this party fit" per section
    timeSlots.ts            slots, 2-hour overlap rule
    validation.ts           Zod schemas (Hungarian messages)
  data/
    layout.ts               sections, tables, positions, mergeable pairs
    restaurant.ts           name, opening slots, party size limits
  types/index.ts            shared DTO types
  test/                     Vitest tests
```

## Replacing the mock services with the ASP.NET Core API

1. **Set the base URL.** Create `.env` with
   `VITE_API_BASE_URL=https://localhost:5001/api`. `src/services/apiClient.ts` reads it,
   adds `Authorization: Bearer <token>` from the stored session to every request and turns
   error responses into `ServiceError`.

2. **Write the real implementations** next to the mocks, one per interface. Example:

   ```ts
   // src/services/api/apiReservationService.ts
   import { apiClient } from "../apiClient";
   import type { ReservationService } from "../reservationService";
   import type { Reservation } from "@/types";

   export const apiReservationService: ReservationService = {
     listMine: () => apiClient.get<Reservation[]>("reservations/mine"),
     create: (input) => apiClient.post<Reservation>("reservations", input),
     cancel: (id) => apiClient.delete<Reservation>(`reservations/${id}`),
   };
   ```

3. **Switch one line per service.** At the bottom of `authService.ts`,
   `reservationService.ts` and `tableService.ts`:

   ```ts
   export const reservationService: ReservationService = apiReservationService; // was mockReservationService
   ```

4. Delete `src/services/mock/` (and the demo-account box on the login page, which imports
   `DEMO_USER` from it).

### Endpoints the UI expects

| Service method | Suggested endpoint | Request | Response |
| --- | --- | --- | --- |
| `authService.login` | `POST /auth/login` | `{ email, password }` | `AuthSession` `{ token, user }` |
| `authService.register` | `POST /auth/register` | `{ name, email, phone, password }` | `AuthSession` |
| `authService.logout` | `POST /auth/logout` (optional) | – | 204 |
| `tableService.getLayout` | `GET /layout` | – | `RestaurantLayout` |
| `tableService.getAvailability` | `GET /tables/availability?date=yyyy-MM-dd&time=HH:mm` | – | `Availability` `{ date, time, occupiedTableIds }` |
| `reservationService.listMine` | `GET /reservations/mine` | – | `Reservation[]` |
| `reservationService.create` | `POST /reservations` | `CreateReservationInput` | `Reservation` |
| `reservationService.cancel` | `DELETE /reservations/{id}` | – | `Reservation` (status `cancelled`) |

All shapes are in `src/types/index.ts`. Dates are `yyyy-MM-dd`, times `HH:mm` (local restaurant time).

### Errors

Return ASP.NET Core `ProblemDetails`; `detail` is shown to the guest (write it in Hungarian).
An optional `code` field maps to `ServiceError.code`: `INVALID_CREDENTIALS`, `EMAIL_TAKEN`,
`TABLE_TAKEN`, `NOT_FOUND`, `VALIDATION`, `UNAUTHORIZED`. Without `code`, the HTTP status
is used (401/403 → `UNAUTHORIZED`, 404 → `NOT_FOUND`, 409 → `TABLE_TAKEN`, 400/422 → `VALIDATION`).

### Things the backend must own

- **Double booking.** The frontend shows availability and the mock re-checks before saving,
  but only the server can guarantee it: `POST /reservations` must verify inside a transaction
  that none of the tables has an active reservation whose 2-hour stay overlaps, and answer
  `409` otherwise (the UI then sends the guest back to the section step).
- **Table assignment.** Today `assignTables` runs in the browser after the guest picks a
  section, so the confirmation screen can show the table. For production either keep that and
  validate the proposed `tableIds` on the server, or port `src/lib/assignTables.ts` to C# and
  let the server assign (the function is pure, and `src/test/assignTables.test.ts` documents
  the expected behaviour).
- **Passwords and tokens.** The mock stores plain-text passwords and a fake token in
  localStorage. The real API should hash passwords and issue a JWT; the frontend only stores
  what `login`/`register` return.

## Changing the room

Everything about the room is in `src/data/layout.ts`: section outlines, each table's
capacity, position, size and rotation, and `MERGEABLE_PAIRS` (which neighbouring tables can
be pushed together). The floor plan, availability and the algorithm all read from it.
Booking hours, the 2-hour stay and the 1–12 guest limit are in `src/data/restaurant.ts`.
