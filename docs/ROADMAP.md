# Roadmap

Each slice builds, is tested, and works on its own.

1. **Scaffold** (S-001), **done 2026-11-07:**
   - the repo and docs
   - the stack copied from stead
   - the friendly tokens and Nunito
   - Home, Place and Settings screens (no inventory yet)
   - the service worker and update banner
   - the CI workflow

   **Not yet:** real app icons (an SVG placeholder for now). The repo and Pages deployment were set up the same day.
2. **Local inventory** (S-006), **done 2026-11-07:**
   - IndexedDB through `idb`
   - the three places, the overview by place, then category
   - add, take, move and delete with the sheets
   - the category guess and the default place
   - the scanner and the Open Food Facts lookup (from stead)
   - search across everything

   **Checked in the preview:** adding (the guess, the place), moving, taking the last one out, delete with confirm, search, a reload, typing on the scan screen without a camera, dark mode.
   **Not yet:** Playwright e2e tests run offline; the camera and "Du har allerede" with a real barcode (on an iPhone).

   **Then (S-007):** the fridge is optional and off by default, a choice in Indstillinger.
3. **Keeping times** (S-009, S-010), **done 2026-11-07:**
   - 409 food types from FoodKeeper (101 produce names from stead, 308 drafted)
   - the rules engine with tests (chicken in the freezer, mince in the fridge, opened jam, milk with a date, out of the freezer, and a use-by sweep over all types)
   - the type guessed from the name, package dates, "Åbnet i dag", moves restarting the clock
   - "Brug snart" on Home, the keep-by line in every list
   - a "Sådan regner appen" page

   **Checked in the preview:** adding with the guessed type and a live date, the package date and its kind, "Brug snart", "Åbnet i dag" and undo, the rules page.
   **Replaced by S-021 (2026-11-25):** the food types and estimates are gone; the app shows only the dates the user gives.
4. **Accounts and households** (S-011), **built 2026-11-08:**
   - the schema with row-level security and its functions (`supabase/migrations/`), 12 tests on real Postgres (PGlite)
   - sign-in with an email code, create or join a household, invite with a link and a code, leave, sign out
   - "Husstand" in Indstillinger; the Supabase library loads only there

   **Checked in the preview:** the Husstand row, an invite link opening the screen, "not set up" without a key, the sign-in form.
   **Then (S-012):** the sign-in link in the email works too, for trying it out with Supabase's built-in email.
   **2026-11-08:** the migration is applied (checked: the tables exist and refuse signed-out reads) and the publishable key is in the app.
   **Not yet:** the email template and custom SMTP (`supabase/README.md`); sign-in and invites end to end; the fridge setting moving from the phone to the household (slice 5).
5. **Sync:** the outbox, pulls, Realtime, count operations, deletion markers; tests with two clients.
**After use, round three (S-025, 2026-12-03):** a search field on Hjem that opens Søg; the add form on one screen with its button always in view; no "Slags" when adding; "not found" as a floating message. **Not yet checked on the iPhone:** the keyboard from the Hjem field, the button above the keyboard, the not-found message.

**After use, round two (S-024, 2026-11-26):** Shelfwise's floating menu (Tilføj · Scan · Søg); "Hvor lægger du ting?" before Scan and Tilføj; search as a sheet; the iPhone's month wheel; grey group headings and counts at the right; undo on delete; barcode memory remembers the settled size and group and respects the chosen place; a tidy-up of shared parts and dead code. **Not yet checked on the iPhone:** the month wheel, the menu above the home bar, scanning a known barcode, "Fortryd".

**After use (S-021–S-023, 2026-11-25):** no guessed dates, one "Dato" (a month outside the fridge); 12 kinds of food; "Åbnet i dag" and "Sådan regner appen" gone; the place as a field in the add form (buttons up to three, a dropdown above); a size field with a unit dropdown; capitalised names and no brands from scans (drinks excepted); one line for the same thing; Steder ordered by dragging with no selector; the look of Shelfwise, light only. **Not yet checked on the iPhone:** the month and year dropdowns, the size field with the keyboard, scanning a branded product, and the new look.

**Between slices (S-019, 2026-11-14):** the page-scroll fix after closing a sheet; places alphabetical by default, or in an own order by dragging; Playwright tests in WebKit and Chromium, run in CI before every deploy.

**Between slices (S-014, S-015, 2026-11-08):** Tænk's Danish freezer times where shorter; "bedst før" counts in the freezer; the place is chosen before adding; a sticky sheet header; one field style; search within a place; "Del"; a first start.

**Between slices (S-013, 2026-11-08):** the household's own places, each Frost, Køl or Tørvarer; defaults Fryser, Skabe and Viktualiekammer; the fridge switch is gone. Server migration `20261108120000_places.sql` to apply.

6. **Shared catalogue:** saving typed products, filling in from them, reporting a wrong one, an optional "Tilføj til Open Food Facts".
7. **Ready to share:**
   - a privacy page
   - export and deleting the account
   - real icons and a final name
   - an accessibility pass
   - iPhone checks: offline in a shop, the camera, the email code in the installed app, two phones syncing
