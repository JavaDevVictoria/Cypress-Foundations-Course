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

### Navbar hydration caveat — cart and cart-count tests

`NavigationWrapper` (`app/components/NavigationWrapper.tsx`) loads the navbar
with `next/dynamic(..., { ssr: false })` and no loading fallback. This means
the entire navbar — including the cart link and the `[data-testid=cart-count]`
badge — is absent from first paint and only appears after the JS chunk loads
and hydrates in the browser.

In `next dev`, the first route load also triggers on-demand compilation, which
can easily exceed Cypress's default 4-second command timeout.

Consequences for any test that touches the cart or the navbar:

1. **Wait for the navbar before interacting.** Clicks that land before
   hydration are lost because React's event handler is not yet attached.
   Always wait for a stable navbar element to be visible before clicking.

2. **Use the cart link as the hydration signal, not `cart-count`.** The
   `[data-testid=cart-count]` badge is conditionally rendered only when
   `itemCount > 0`, so it cannot confirm the navbar has loaded before an
   action. The cart link (`<a href="/cart">` in `Navigation.tsx`) is always
   rendered once hydration completes and is the reliable signal.

3. **Use an extended timeout on the navbar wait:**
   ```ts
   cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible");
   ```

4. **Set a viewport of at least 640px wide.** The cart link lives inside a
   `hidden sm:flex` container in `Navigation.tsx`; below the Tailwind `sm`
   breakpoint (640px) it is `display:none` and never becomes visible:
   ```ts
   cy.viewport(1280, 720);
   ```

Note: the underlying fragility is the `ssr:false` navbar with no loading
fallback. A more durable fix — removing `ssr:false`, adding a loading
fallback, or adding a stable `data-testid` to the navbar wrapper — would
eliminate the need for the extended timeout and the hydration-signal pattern.
That is an app change requiring an architectural decision; route it through the
architect rather than working around it in tests.

### Navbar re-renders after cart mutations — wait at the click site, not only in beforeEach

The `ssr:false` navbar does not just mount late — it also re-renders every time
cart state changes. Each `addToCart` call triggers a re-render of the entire
navbar via `CartContext`. During those re-renders the `<Link>` DOM node can
briefly detach and reattach, which means the click handler is momentarily
unregistered.

A hydration wait placed only in `beforeEach` is consumed at page load. By the
time a test clicks the cart link after an `addToCart` loop (N re-renders have
occurred since `beforeEach` ran), React may not yet have reattached the click
handler. Cypress will report the click command as passed, but the handler was
never called — a one-shot, lost click that no assertion timeout can recover.

**Symptom signature:** `cy.url().should("include", "/cart")` times out while
the URL stays on `/shop` or `/shop/seasonal`, even though the click "passed".
This means the click was lost, not that navigation was slow. Increasing the
`cy.url()` timeout will not help; fix the click instead.

**Fix — wait for the link to be visible at the click site:**

```ts
cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible").click();
```

This forces Cypress to retry until the element is stable immediately before
clicking, catching the window where React has reattached the handler after
the final re-render.

Selector note: use the precise attribute selector `a[href="/cart"]` rather than
`cy.contains("a", "Cart")`. The text-based form is order- and content-dependent
and more likely to match partial or duplicate text nodes during re-renders.

**General principle:** keep the `beforeEach` hydration wait (it stabilises
earlier interactions), but also add a wait-then-click at every navbar click site
that follows a cart mutation. The `beforeEach` wait alone is not sufficient once
cart state has changed.

### Pies-of-the-month list — aliasing async-streamed elements

`PiesOfTheMonth` (`app/components/PiesOfTheMonth.tsx`, used in `app/page.tsx`)
is an async React Server Component wrapped in `<Suspense>`. Its
`[data-testid=pie-item]` elements stream in after a data fetch and are not
present on first paint.

Aliasing those nodes in `beforeEach` with a bare `cy.get`:

```ts
// fragile — may capture mid-stream / mid-hydration state
cy.get("[data-testid=pie-item]").as("pieItems");
```

can intermittently grab a detached element captured during streaming. A test
reload typically clears it because it is a hydration-timing artifact, not a
real defect.

The alias mechanism itself is sound on Cypress 15 — `cy.get("@pieItems")`
re-queries the DOM when the stored elements detach. The flakiness is caused
by the alias being created before the list has settled.

**Recommended pattern — assert first, then alias:**

```ts
cy.get("[data-testid=pie-item]")
  .should("have.length.greaterThan", 0)
  .as("pieItems");
```

This blocks until the list has fully rendered before the alias is stored,
so subsequent `cy.get("@pieItems")` calls operate on live, stable elements.

**Alternative:** skip the alias and re-query the live selector per test:

```ts
cy.get("[data-testid=pie-item]") // built-in retry, no alias needed
```

This avoids the timing window entirely and is the simplest option when the
alias is only used once per test.