# CLAUDE.md — Cypress Foundations Course

Working notes for AI agents operating in this repository.

## Project Overview

**Bethany's Pie Shop** — a Next.js / React e-commerce demo used as the
test subject for a Cypress end-to-end testing course.

## Tech Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Cypress 15 (E2E tests only — no unit test framework)

## Cypress Testing Conventions

### File and selector conventions

- Test files live in `cypress/e2e/` and use the `.cy.ts` extension.
- `baseUrl` is `http://localhost:3000` (configured in `cypress.config.ts`).
- Each `describe` block uses `beforeEach(() => { cy.visit("/"); })`.
- Selectors use `[data-testid=...]` attributes. Prefer this over class-,
  text-, or structure-based selectors.

### Prefer adding a `data-testid` over working around a missing hook

When no reliable selector exists, the correct fix is a small source change —
add a `data-testid` to the component — not a test-only workaround.

Example: the carousel "Shop Now" navigation test targets
`[data-testid=carousel-shop-button]`, an attribute added to the `<Link>` in
`app/components/HeroCarousel.tsx`.

### Do not use `cy.clock()` to work around the auto-advancing carousel

`HeroCarousel` advances slides on a 5-second `setInterval`. Avoid freezing
timers to keep a slide visible:

1. **Unnecessary** — `[data-testid=carousel-shop-button]` is always in the DOM
   and clickable regardless of which slide is visually active; opacity and
   transitions do not affect Cypress actionability. Use `.first().click()`.
2. **Risky** — freezing timers around Next.js App Router navigation can stall
   React's scheduler, causing intermittent timeouts.

General principle: keep tests simple. A single `cy.get` + `.click()` beats any
amount of timer manipulation.
