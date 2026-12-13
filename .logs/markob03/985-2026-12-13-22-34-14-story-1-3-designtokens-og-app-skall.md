# Story 1.3: designtokens, delt UI og app-skallet

## 2026-12-13 kl. 22:36 — markob03

### Oppgave
Story 1.3 bygd autonomt med `bmad-build-auto`: designtokens fra DESIGN.md som Tailwind-tokens, de delte UI-komponentene, app-skallet med DEMO-merke og lint-regelen som hindrer at feature-mapper importerer hverandre. Kjøringen fortsatte på det uferdige arbeidet fra en avbrutt kjøring (`f2c53b0`).

### Plan
- Spesifikasjon: [sprint/spec-1-3-design-tokens-shared-ui-and-the-app-shell.md](../../sprint/spec-1-3-design-tokens-shared-ui-and-the-app-shell.md) (Code Map, oppgaver, akseptkriterier, triage-logg og resultat).
- Planen var å fullføre WIP-en i stedet for å skrive den på nytt:
  - tokennavn som i DESIGN.md og skriftstørrelser i rem, slik at 200 % tekst virker
  - `AppShell` på forsiden og en ny 404-side
  - regex i `no-restricted-imports`
  - Vitest-tester (tokens, kontrast, komponenter, lint-regel) og Playwright-tester av skallet
- Baseline for gjennomgangen var `ae00dda` (før WIP-commiten), slik at også det uferdige arbeidet ble gjennomgått.
- Gjennomgangen hadde fire lag i parallell: Blind Hunter, Edge Case Hunter, Verification Gap og Intent Alignment.

### Prompts og KI-styring
- Bestillingen:
  > Run the bmad-build-auto skill for Story 1.3: Design tokens, shared UI and the app shell (sprint key 1-3-design-tokens-shared-ui-and-the-app-shell in sprint/sprint-status.yaml, story text in docs/epics.md).
- **Feil i den KI-genererte WIP-koden som ble rettet:**
  - Base-stilene lå utenfor `@layer`, så lenkefargen overstyrte `text-ink`.
  - `page.tsx` brukte `text-3xl`, som ikke finnes etter token-reset.
  - Tokenene het `h1`/`h2`, ikke `heading-1`/`heading-2`.
  - Skriftstørrelsene var i px, så 200 % tekst skalerte ikke.
  - Hake, kryss og «i» i Notice lå i sirkler, som DESIGN.md reserverer for stubben.
  - Lint-regelen bommet på dypere relative stier.
- **Gjennomgangen fant 57 punkter:** 3 medium, 43 low, 10 false og 1 maybe-false. 12 ble rettet:
  - DEMO-merket hentet status på nytt og blinket ved hver navigasjon. Status caches nå per sidelasting.
  - Tailwind-klasser som theme-reset fjerner, ga stille ingen CSS. En test fanger dem nå.
  - Dynamisk `import()` slapp forbi grensen mellom feature-mapper. `no-restricted-syntax` stopper den nå.
  - `ButtonLink` var bygget før noen story trengte den (AR27), og er fjernet.
  - Flere kontrastpar testes.
  - Det finnes nå tester for BackLink og en låst nav-lenke, og for Tab-rekkefølge og 48 px på 404-siden.
  - `passWithNoTests` er fjernet.
  - Resten er avvist med begrunnelse i triage-loggen i spesifikasjonen.
- Spesifikasjonen ble ikke endret etter gjennomgangen (ingen bad_spec).

### Resultat
- **Commits på `story/1.3-design-tokens-app-shell`:**
  - `be1ee2d`: start
  - `98d3119`: implementasjon
  - `b5c8de8`: funn fra gjennomgangen rettet
  - sprint-status satt til `done`
- **Nye og endrede filer:**
  - `web/app/globals.css`
  - `web/app/page.tsx`, `web/app/not-found.tsx`
  - `web/components/ui/` (Button, Notice, IconBadge, LiveRegion)
  - `web/components/layout/` (AppShell, Header, TopNav, Footer, BackLink, DemoBadge, nav)
  - `web/eslint.config.mjs`, `web/vitest.config.ts`
  - `web/tests/` (tokens, ui, feature-boundaries, conventions, source-files)
  - `web/e2e/shell.spec.ts`
- **Sjekker kjørt, alle grønne:**
  - `npm run lint`, `npm run format:check` og `npx tsc --noEmit`
  - `npm test`: 79 tester i 5 filer
  - `npx playwright test`: 22 tester
  - I `api/`: `uv run ruff check`, `uv run ruff format --check` og `uv run pytest` (13 tester)
- **Manuell sjekk fra akseptkriteriet:** en midlertidig `web/features/course/Bad.ts` med import fra `features/quiz` ga 2 lint-feil. Fila ble slettet og aldri committet.
- **Ett nytt issue (#36) og ingen `needs-owner`-punkter.** Storyen har ingen Docker- eller telefonkriterier.

### Åpne punkter
- **#36: DEMO-merkets status-cache har ingen automatisk test.** Ingen ruter har klientnavigasjon før `/kilder` finnes, så testen bør komme i Story 1.4.
- **#25, punktet «ErrorCode/PROMPT_VERSION vs AR27»,** er en dokumentasjonsbeslutning og er ikke tatt her. Lint-fixturen for web-regelen fra #25 er laget. Api-delen av DRY-regelen gjenstår.
