# Cypress Learning Notes

Personal notes from completing the Pluralsight Cypress skill path
(https://app.pluralsight.com/paths/skill/cypress) over two days.

---

## Table of Contents

1. [Cypress Fundamentals](#1-cypress-fundamentals)
2. [Selectors and Commands](#2-selectors-and-commands)
3. [Debugging and Timeouts](#3-debugging-and-timeouts)
4. [Network Control and Mocking](#4-network-control-and-mocking)
5. [Fixtures and Test Data](#5-fixtures-and-test-data)
6. [State and Advanced Topics](#6-state-and-advanced-topics)
7. [WebSockets](#7-websockets)
8. [CI/CD Integration](#8-cicd-integration)
9. [Notes on the Cypress-Foundations-Course Project](#9-notes-on-the-cypress-foundations-course-project)

---

## 1. Cypress Fundamentals

### What Cypress is

Cypress is an end-to-end testing framework for web applications. Unlike older
tools such as Selenium that communicate with the browser through a remote
WebDriver protocol, Cypress runs directly inside the browser process alongside
the application under test. This gives it a fundamentally different execution
model: it can observe DOM events, network requests, and JavaScript execution in
real time without the latency and synchronisation problems that plagued
WebDriver-based tooling.

The practical result is a more reliable and developer-friendly testing
experience: no separately managed browser driver binaries, deterministic
assertions rather than manual sleeps, and a rich interactive test runner that
lets you step through a test visually.

### What it provides out of the box

- **Automatic waiting** — Cypress automatically retries commands and assertions
  until they pass or the timeout elapses. You almost never need `sleep` or
  explicit waits for DOM elements to appear; Cypress polls the DOM on your
  behalf.
- **Debugging support** — the interactive Test Runner (open mode) shows each
  command, its before/after DOM snapshot, the full command log, and a live
  preview of the application at every step.
- **Network traffic control** — you can intercept, inspect, stub, and modify
  HTTP and WebSocket traffic without any proxy configuration.
- **Spies, stubs, and clocks** — Cypress wraps Sinon.js, giving you the ability
  to spy on function calls, stub return values, and manipulate the system clock
  — all from within your test code.
- **Cross-browser testing** — Cypress supports Chromium-based browsers
  (Chrome, Edge, Electron) and Firefox. Electron is the default headless
  target. Safari support is not available as of Cypress 15.

### Language support — a clarification

The Cypress course materials and some older documentation say "the only
language Cypress will ever support is JavaScript." This is an overstatement
worth clarifying. **TypeScript is fully supported for test code.** Cypress
ships with type definitions and transpiles `.cy.ts` files automatically, so
you can write test files in TypeScript with full IDE autocompletion and type
checking. The Cypress API itself is implemented in JavaScript, but that is an
internal detail — the language you write your tests in can be TypeScript, and
for any typed codebase it is the better choice.

### Key constraints

- **All commands must start with `cy.`** — the `cy` object is the root of
  Cypress's command chain. Every action (clicking, typing, visiting a URL,
  intercepting a request) is a method on `cy` or on the subject yielded by
  the previous command.
- **One browser at a time** — a single Cypress process drives a single browser
  instance. You cannot open two browsers in a single test run. Parallelism
  is achieved by running multiple Cypress processes concurrently (see the
  CI/CD section).
- **Framework agnostic** — Cypress does not care whether the application is
  built with React, Vue, Angular, Next.js, plain HTML, or anything else. It
  drives a real browser and tests the rendered output.
- **Node.js required** — Cypress is distributed as an npm package. You must
  have Node.js installed before running `npm install cypress`.

### Hooks

Cypress supports the same four lifecycle hooks as Mocha, the test runner it
is built on:

| Hook | Runs |
|------|------|
| `before` | Once before all tests in a `describe` block |
| `beforeEach` | Before every individual test (`it` block) |
| `afterEach` | After every individual test |
| `after` | Once after all tests in a `describe` block |

`beforeEach` is the most commonly used hook. A typical pattern is to call
`cy.visit("/")` in `beforeEach` so every test in a describe block starts from
a clean page load:

```ts
describe("Homepage", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("shows the hero carousel", () => {
    cy.get("[data-testid=carousel-shop-button]").should("be.visible");
  });
});
```

### Focusing and skipping tests

- `.only()` — appended to a `describe` or `it` block, runs only that block
  and skips all others in the file. Useful for isolating a failing test.
  A secondary use is to verify that a test is genuinely independent — if it
  passes in isolation but fails when the suite runs in full, there is a state
  leak between tests.
- `.skip()` — marks a test or block to be skipped entirely. Useful for
  temporarily disabling a test that is broken or not yet relevant, without
  deleting it.

Neither should be committed to version control — they are debugging aids, not
a permanent test configuration.

---

## 2. Selectors and Commands

### Querying elements

`cy.get(selector)` is the primary way to find DOM elements. It accepts any
valid CSS selector. Because Cypress retries automatically, a `cy.get` for an
element that has not yet rendered will keep polling until the element appears
or the timeout expires — you do not need to wait manually.

`cy.contains(text)` finds the first element whose visible text matches the
given string or regular expression. It is convenient for asserting that
readable content is on the page, but it is fragile as a click target because
copy changes or i18n will break it. Prefer `data-testid` selectors for
actions; reserve `cy.contains` for text-content assertions.

### Chaining commands correctly

Cypress commands form a chain where each command operates on the subject
yielded by the previous one. Action commands — `.click()` and `.type()` in
particular — must always appear at the end of the chain, after any filtering,
traversal, or assertions. Placing an action in the middle of a chain, or
chaining further selectors after an action, produces unreliable tests because
Cypress cannot guarantee the DOM state at that point in the chain is what you
expect.

```ts
// Correct
cy.get("[data-testid=add-to-cart]").should("be.visible").click();
cy.get("[data-testid=search-input]").type("lemon tart");

// Fragile — chaining a selector after an action
cy.get("form").click().get("input"); // do not do this
```

### Useful utility commands

- `cy.visit(url)` — navigates the browser to the given URL. When `baseUrl` is
  set in `cypress.config.ts`, you pass a path such as `"/shop"` rather than a
  full absolute URL, which makes tests portable across environments.
- `cy.window()` — yields the browser's `window` object, useful for asserting
  on global state or dispatching custom events.
- `.its(property)` — yields a nested property of the current subject, e.g.
  `cy.window().its("localStorage")`.
- `cy.log(message)` — writes a message to the Cypress command log. Useful for
  annotating a test's progress when debugging.
- `cy.screenshot()` — captures a screenshot of the current state of the
  application. In run mode, Cypress also takes screenshots automatically on
  test failure.

---

## 3. Debugging and Timeouts

### Interactive debugging with `.pause()`

Appending `.pause()` to any Cypress command chain pauses test execution at
that point and hands control to the Test Runner's step-through interface. You
can then click the Play button to advance one command at a time. This is the
Cypress-native debugging tool and should be the first thing you reach for when
a test behaves unexpectedly.

```ts
cy.get("[data-testid=checkout-button]").pause().click();
```

Remove `.pause()` before committing — it will halt an automated pipeline run
indefinitely.

### Using the browser debugger

For deeper debugging, place the `debugger` statement in your test code above
the line of interest, open Chrome DevTools in the Cypress browser window, and
then run the test. Execution will pause at the `debugger` statement and you
can inspect scope, the DOM, and network state exactly as you would during
normal application development.

### Timeouts

Cypress's default command timeout is **4 seconds**. If a command does not
succeed within that window, the test fails. There are several ways to control
this:

**Global default — `defaultCommandTimeout` in `cypress.config.ts`:**

```ts
export default defineConfig({
  defaultCommandTimeout: 10000, // ms
  e2e: { baseUrl: "http://localhost:3000" },
});
```

Raising the global timeout helps on slow development servers (such as
Next.js on-demand compilation in `next dev`), but means every failing
command takes longer to report. Use with awareness of the trade-off.

**Per-command timeout option:**

```ts
cy.get("[data-testid=slow-element]", { timeout: 15000 }).should("be.visible");
```

This is the preferred approach for known slow elements — it keeps the global
timeout reasonable while giving specific commands the extra time they need.

**Retries:**

```ts
export default defineConfig({
  retries: { runMode: 2, openMode: 0 },
  e2e: { baseUrl: "http://localhost:3000" },
});
```

Retries re-run a failing test up to the configured number of times. They are
useful for tests that are flaky due to genuine environmental variance (e.g.
an external service that occasionally times out), but they are a last resort
and should **not** be used as a substitute for understanding and fixing the
actual source of flakiness. Do not combine a high `defaultCommandTimeout` with
a high retry count — the combined effect is very slow feedback on genuinely
broken tests.

### `cy.clock()`

`cy.clock()` replaces the browser's native `Date`, `setTimeout`,
`setInterval`, and `clearTimeout`/`clearInterval` with Cypress-controlled
stubs. Once installed, you can advance simulated time with `cy.tick(ms)`,
which triggers any timers that would have fired in that interval without
waiting for real wall-clock time to pass.

This is powerful for testing time-dependent UI (e.g. a toast that auto-dismisses
after 3 seconds) but risky in modern framework applications. Frameworks like
React and Next.js use timers internally for scheduling renders, and freezing
those timers can stall React's reconciler and cause intermittent test timeouts.
Use `cy.clock()` narrowly — for a specific assertion — and restore real timers
with `cy.clock().invoke("restore")` as soon as you are done.

### Parallelising tests locally

To run tests in parallel on a local machine (without Cypress Cloud), use the
`cypress-split` package in combination with the `concurrently` package. `cypress-split`
divides the spec file list across multiple Cypress processes, and `concurrently`
launches those processes side-by-side in one terminal session. This is useful
when the full test suite is slow enough to benefit from local parallelism.

---

## 4. Network Control and Mocking

### `cy.intercept()`

`cy.intercept()` registers a listener for HTTP (and WebSocket) traffic that
matches a given method and URL pattern. It can be used in three ways:

1. **Spy only** — observe that a request was made without changing anything:
   ```ts
   cy.intercept("GET", "/api/pies").as("getPies");
   cy.wait("@getPies"); // pauses until the request completes
   ```

2. **Stub the response** — return a canned response instead of hitting the
   server. The request never reaches the server:
   ```ts
   cy.intercept("GET", "/api/pies", { fixture: "pies.json" }).as("getPies");
   ```

3. **Modify the response** — let the real request through but transform the
   response before Cypress delivers it to the application:
   ```ts
   cy.intercept("GET", "/api/pies", (req) => {
     req.reply((res) => {
       res.body.items = [];
     });
   });
   ```

### `cy.wait()`

`cy.wait()` is used in two forms:

- `cy.wait("@alias")` — waits for a `cy.intercept`-aliased request to
  complete. This is the preferred use. It gives you a deterministic point in
  the test where you know the network call has finished before you assert on
  the result.
- `cy.wait(ms)` — pauses for a fixed number of milliseconds. Avoid this form.
  A hard-coded sleep is the most fragile synchronisation mechanism possible
  because it guesses how long an operation takes rather than observing it.

### When and why to mock

Mocking (stubbing) network responses is valuable in several situations:

- **Simulate complex data states** — loading a page with hundreds of items,
  edge cases like empty lists, or specific price formatting, without needing
  that data to exist in a database.
- **Simulate server errors** — returning HTTP 500 or 503 to verify your error
  UI behaves correctly, which would be difficult to trigger reliably against a
  real server.
- **Test scenarios not reproducible in pre-production** — rate-limited
  third-party APIs, payment gateway sandbox limitations, or geofenced content.
- **Develop tests before the backend exists** — stub the expected API contract
  and build the UI tests against the stub; the tests run green as soon as the
  real API matches the contract.
- **Replace unreliable endpoints** — an external analytics or feature-flag
  service that has intermittent outages should not cause your core UI tests to
  fail. Stubbing it removes the dependency.

### Sensitive data

Never hardcode credentials, API keys, or personal data in test files. Even
if the repository is private today, hardcoded secrets create a permanent
historical leak in version control. Cypress reads `cypress.env.json` at
startup and makes its contents available as `Cypress.env("keyName")`. This
file **must be added to `.gitignore`**. For CI pipelines, inject secrets as
environment variables or CI secret variables (see the CI/CD section).

---

## 5. Fixtures and Test Data

### Fixtures

Fixtures are static data files, usually JSON, stored in the `cypress/fixtures/`
directory. They are used to feed predictable, version-controlled test data to
`cy.intercept` stubs or directly into a test. Because fixtures are checked into
version control they guarantee reproducible test runs — the same data, every
time.

```ts
cy.intercept("GET", "/api/menu", { fixture: "menu.json" });
```

### Generating dynamic data with faker.js

When you need a unique or varied value for each test run — a random email
address to register a new user, a unique order reference, a name that must
not already exist in the database — the `@faker-js/faker` library generates
plausible-looking random data on demand. Import it in your test file and call
it during test setup rather than in a fixture, so each test run gets fresh
values:

```ts
import { faker } from "@faker-js/faker";
const email = faker.internet.email();
```

### Fetching data from APIs and databases

- `cy.request(method, url, body)` makes an HTTP request from within the test
  and yields the response. Use it to set up or tear down server state without
  going through the UI — for example, creating a test user via a REST API
  before visiting the login page.
- For test environments backed by SQLite, the `cypress-sqlite3` plugin can
  execute database queries directly from test code, which is useful for
  seeding data or asserting on persisted state.
- GraphQL APIs work well with `cy.request` — simply POST to the GraphQL
  endpoint with a `query` body.

### Cypress plugins

Cypress's plugin API (configured in `cypress.config.ts` via the
`setupNodeEvents` callback) lets you extend Cypress with custom Node.js code.
The plugin ecosystem covers database access, accessibility scanning, visual
regression, performance budgets, and more. Evaluate plugins carefully: prefer
well-maintained ones with active GitHub histories.

---

## 6. State and Advanced Topics

### Understanding application state in tests

Web applications maintain state in many places simultaneously, and Cypress
tests need to account for all of them:

- **Component state** — local `useState` or class component state within a
  single React/Vue component. Navigating away from a page discards this.
- **Global/shared state via a library** — Redux stores, React Context
  providers, Zustand or Jotai atoms. This state survives route changes within
  an SPA and may persist across `cy.visit` calls if the page does not unmount
  the provider.
- **Server state / cache** — data held by a query cache such as React Query
  or SWR. Stale entries can cause a test to see old data.
- **Browser storage** — `localStorage`, `sessionStorage`, cookies. These
  persist across page navigations and can leak between tests unless you clear
  them in `beforeEach`.

A common source of test instability is state leaking from one test into the
next. Use `beforeEach` to reset known state: call `cy.clearLocalStorage()`,
`cy.clearCookies()`, and whatever API or UI action resets server-side state
before each test.

### `cy.window()` and `.its()`

`cy.window()` yields the application's `window` object. Combined with `.its()`,
you can read or assert on any property of `window` — for example, checking that
a Redux store was populated after an API call, or that a custom event was
dispatched. This is a lower-level technique; reach for it when you need to
verify something that the rendered UI does not directly expose.

---

## 7. WebSockets

### What WebSockets are and why they need testing

HTTP follows a request/response model: the client asks, the server answers, and
the connection closes. A WebSocket connection stays open bidirectionally, so
the server can push messages to the client at any time without the client
polling. This enables real-time features: live dashboards, chat, notifications,
collaborative editing, and live order-tracking updates.

An e-commerce example: when any user places an order, the backend broadcasts
a message over a WebSocket connection, and every connected client displays a
"New order placed!" banner simultaneously. Because this behaviour is driven by
a server push rather than a user action in the current tab, testing it requires
either a real WebSocket connection to a test server, or intercepting/simulating
the WebSocket messages in Cypress.

### Testing WebSockets with Cypress

Cypress 15 supports intercepting WebSocket connections via `cy.intercept()`.
You can match WebSocket upgrade requests and stub the messages the server
sends, allowing you to test client-side handling of real-time events without
needing a live WebSocket server:

```ts
cy.intercept("GET", "/ws", (req) => {
  req.reply({ statusCode: 101 }); // WebSocket upgrade
});
```

For more complex scenarios — asserting that the client sends a specific
message, or sequencing a series of server pushes — consider a lightweight
WebSocket mock server (e.g. `mock-socket`) running inside the Cypress test
environment.

---

## 8. CI/CD Integration

### Overview

One of Cypress's design goals is pipeline-readiness. The same `npm install`
that sets up your development environment also installs everything Cypress
needs to run in a CI/CD pipeline — no separate browser driver management, no
system-level WebDriver installation.

### Open mode vs run mode

Cypress has two operational modes:

- **Open mode** (`npx cypress open` / `npm run cy:open`) — launches the
  interactive Electron-based Test Runner GUI. Used during local development
  for writing and debugging tests. Not suitable for CI because it requires a
  display and waits for user input.
- **Run mode** (`npx cypress run`) — runs all matching specs headlessly,
  writes results to the terminal, captures screenshots on failure, and
  optionally records a video of each spec. This is the mode used in CI
  pipelines.

### Base URL and multi-environment configuration

Set `baseUrl` in `cypress.config.ts` so individual test files use relative
paths (`cy.visit("/shop")`) rather than absolute URLs. This single change
makes the entire suite portable: point it at `http://localhost:3000` for
local development, `https://staging.example.com` for a staging pipeline, or
any other target by overriding `baseUrl` on the command line:

```bash
npx cypress run --config baseUrl=https://staging.example.com
```

### Spec selection

`specPattern` in `cypress.config.ts` controls which files Cypress treats as
test specs (default: `cypress/e2e/**/*.cy.{js,ts}`). `excludeSpecPattern`
excludes matching files. In a CI pipeline you might run only smoke tests on
every PR and the full suite on nightly builds by pointing to different
patterns.

### Cypress Cloud and parallelisation

Cypress Cloud (the hosted service at `cloud.cypress.io`) provides:

- **Remote parallelisation** — split a spec list across N CI machines, each
  running `cypress run --parallel --record` (note: `--parallel` requires
  `--record`), with Cypress Cloud balancing the load. Set the record key via
  the `CYPRESS_RECORD_KEY` environment variable injected as a CI secret —
  never pass `--key <key>` on the command line, which would expose the secret
  in the build log. This is consistent with the "never hardcode secrets"
  guidance in the Security section above.
- **Test analytics** — flakiness detection, duration trends, failure history.
- **Screenshot and video storage** — artifacts are uploaded automatically.

For teams that cannot or do not want to use Cypress Cloud, `cypress-split`
(mentioned in the local parallelism section) works with `concurrently` to
achieve the same spec-splitting locally or across CI matrix jobs without
the cloud service.

### Reporters and test result publishing

Cypress's underlying test runner is Mocha, so any Mocha-compatible reporter
works. In CI pipelines, JUnit XML output is the standard format for publishing
test results to the pipeline UI (Jenkins, Azure DevOps, GitHub Actions all
consume JUnit XML natively):

```bash
npm install --save-dev cypress-multi-reporters mocha-junit-reporter
```

`cypress.config.ts`:
```ts
reporter: "cypress-multi-reporters",
reporterOptions: {
  reporterEnabled: "spec, mocha-junit-reporter",
  mochaJunitReporterReporterOptions: {
    mochaFile: "cypress/results/results-[hash].xml",
  },
},
```

`cypress-multi-reporters` lets you emit both a human-readable `spec` output to
the terminal and a machine-readable JUnit XML file simultaneously, without
choosing one or the other.

### Screenshots and videos as build artifacts

In run mode, Cypress automatically captures screenshots on test failure and
saves them to `cypress/screenshots/`. Video recording of full spec runs is
written to `cypress/videos/`. Both directories should be archived as build
artifacts in the pipeline so you can review them after a failure without
re-running the suite.

### Security in pipelines

- Never store secrets in `cypress.env.json` and commit that file. Add it to
  `.gitignore`.
- In CI pipelines, inject secrets as environment variables. Cypress picks up
  any environment variable prefixed with `CYPRESS_` and makes it available as
  `Cypress.env("MY_SECRET")` (the `CYPRESS_` prefix is stripped).
- Be cautious with third-party GitHub Actions — scrutinise actions from
  external organisations before granting them access to secrets. Pin actions
  to a specific commit SHA rather than a mutable tag.

---

### GitHub Actions (course example)

The course demonstrated a GitHub Actions workflow. A minimal example:

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  cypress:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: "npm"
      - run: npm ci
      - run: npm run build
      - name: Run Cypress tests
        uses: cypress-io/github-action@v6
        with:
          start: npm start
          wait-on: "http://localhost:3000"
          wait-on-timeout: 60
```

The official `cypress-io/github-action` handles installing Cypress, starting
the server, waiting for it to be ready, and running the suite.

---

### Jenkins (practical addition — not covered by the course)

The course only demonstrated GitHub Actions, but Jenkins is widely used in
enterprise environments. The following Declarative Pipeline is an adaptable
template for running Cypress inside Jenkins.

**Option A — Docker agent using the official Cypress image**

The `cypress/included` Docker image bundles Node.js, all required browser
dependencies, and Cypress itself. Using it as the pipeline agent is the
simplest approach because there is nothing to install at the OS level.
Note: `cypress/included` bundles Cypress + browsers and does not require
`npm install` to install Cypress; `cypress/base` and `cypress/browsers`
provide system dependencies only and require `npm ci` (or `npm install`) to
install Cypress from your `package.json`.

```groovy
// Jenkinsfile (Declarative Pipeline)
pipeline {
  agent {
    docker {
      image 'cypress/included:<your-cypress-version>'   // pin to a tag that actually exists on Docker Hub (https://hub.docker.com/r/cypress/included/tags); match the Cypress version in package.json
      // Run as root so Cypress can write screenshots/videos inside the workspace.
      // Note: --user root is fine for simple/local setups, but enterprise
      // environments should make the workspace writable by the agent user
      // and avoid running containers as root.
      args '--user root'
    }
  }

  environment {
    // Inject secrets from Jenkins credentials store — never hardcode
    CYPRESS_API_KEY = credentials('cypress-api-key')
    CI = 'true'
  }

  stages {
    stage('Install dependencies') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Build application') {
      steps {
        sh 'npm run build'
      }
    }

    stage('Run E2E tests') {
      steps {
        // start-server-and-test starts the app, waits for the URL,
        // runs cypress, then shuts the server down cleanly
        sh 'npx start-server-and-test start http://localhost:3000 "npx cypress run"'
      }
      post {
        always {
          // Archive screenshots and videos regardless of pass/fail
          archiveArtifacts artifacts: 'cypress/screenshots/**/*.png', allowEmptyArchive: true
          archiveArtifacts artifacts: 'cypress/videos/**/*.mp4', allowEmptyArchive: true
          // Publish JUnit results to Jenkins test result UI.
          // allowEmptyResults: true prevents a build failure when no XML was
          // produced (e.g. reporter not configured). Option A must include the
          // reporter configuration below if you want JUnit output.
          junit allowEmptyResults: true, testResults: 'cypress/results/*.xml'
        }
      }
    }
  }
}
```

#### Reporter configuration file (reporter-config.json)

Both Option B and the Azure DevOps example use `--reporter-options configFile=reporter-config.json`. Commit this file at the repository root before using those pipelines:

```json
{
  "reporterEnabled": "spec, mocha-junit-reporter",
  "mochaJunitReporterReporterOptions": {
    "mochaFile": "cypress/results/results-[hash].xml",
    "toConsole": false
  }
}
```

Install the required dev dependencies: `npm i -D cypress-multi-reporters mocha-junit-reporter`

Alternative: instead of CLI flags (`--reporter` / `--reporter-options`), you can set `reporter` and `reporterOptions` directly in `cypress.config.ts` (as shown earlier in the Reporters section above), in which case the `--reporter` and `--reporter-options` flags can be dropped from the pipeline commands.

**Option B — Node.js agent with npm cache**

If your Jenkins agents have Node.js installed but not Docker, use the
`tools` block to select a NodeJS installation managed by the Jenkins
NodeJS plugin, and cache the `node_modules` and Cypress binary directories
between builds for faster runs.

```groovy
// Jenkinsfile (Declarative Pipeline)
pipeline {
  agent any

  tools {
    nodejs 'NodeJS-22' // name of the NodeJS installation in Jenkins Global Tools
  }

  environment {
    CYPRESS_CACHE_FOLDER = "${WORKSPACE}/.cypress-cache"
    CYPRESS_API_KEY      = credentials('cypress-api-key')
    CI                   = 'true'
  }

  stages {
    stage('Install') {
      steps {
        // Cache node_modules between builds using Jenkins stash or
        // a shared NFS mount; here we just restore if available
        sh 'npm ci'
      }
    }

    stage('Build') {
      steps {
        sh 'npm run build'
      }
    }

    stage('E2E Tests') {
      steps {
        sh '''
          npx start-server-and-test \
            start \
            http://localhost:3000 \
            "npx cypress run \
              --reporter cypress-multi-reporters \
              --reporter-options configFile=reporter-config.json"
        '''
      }
      post {
        always {
          archiveArtifacts artifacts: 'cypress/screenshots/**/*.png', allowEmptyArchive: true
          archiveArtifacts artifacts: 'cypress/videos/**/*.mp4',      allowEmptyArchive: true
          junit allowEmptyResults: true, testResults: 'cypress/results/*.xml'
        }
      }
    }
  }
}
```

**Jenkins-specific notes:**

- **`start-server-and-test`** is a small npm package that starts a server
  process, polls a URL until it returns HTTP 2xx, runs your test command,
  then kills the server. Install it with `npm install --save-dev start-server-and-test`.
  It removes the need for manual `wait-on` scripting. Note: the `start`
  script name maps to `npm run start` (Next.js production server), which
  requires a prior `npm run build`; use `dev` instead to map to `npm run dev`
  for a dev server (no build step required, but slower cold starts).
- **`CYPRESS_CACHE_FOLDER`** — by default Cypress unpacks its binary to
  `~/.cache/cypress`. On ephemeral Jenkins agents the home directory may not
  persist between builds, causing Cypress to re-download the binary every
  time. Setting `CYPRESS_CACHE_FOLDER` to a workspace-relative path and
  caching that folder between builds avoids the re-download.
- **Credentials** — use `credentials('id')` to inject Jenkins secrets into
  environment variables. The value is masked in the build log. Never pass
  secrets as plain text in pipeline scripts.
- **Parallelism with matrix builds** — to split the spec suite across
  multiple Jenkins agents, use a `matrix` block with the `SPLIT` (total
  number of machines) and `SPLIT_INDEX` (zero-based index of the current
  machine) environment variables consumed by `cypress-split`. Verify the
  exact variable names against the cypress-split README, as they can change
  between versions. Alternatively, record to Cypress Cloud and let it
  balance the load.
- **Environment-specific baseUrl** — override `baseUrl` per environment by
  passing `--config baseUrl=https://staging.example.com` to `cypress run`,
  and parameterise the Jenkins job to accept an environment name as a build
  parameter.

---

### Azure DevOps (practical addition — not covered by the course)

Azure DevOps Pipelines are widely used alongside Jenkins in enterprise
environments. The following `azure-pipelines.yml` is an adaptable template.

```yaml
# azure-pipelines.yml
trigger:
  - main
  - feature/*

pool:
  vmImage: ubuntu-latest

variables:
  NODE_VERSION: "22"
  # npm_config_cache: cache the npm content cache, not node_modules directly
  # (Microsoft discourages caching node_modules; npm ci rebuilds it from cache)
  npm_config_cache: $(Pipeline.Workspace)/.npm
  # Mark as a pipeline variable group secret, not hardcoded here
  # CYPRESS_API_KEY: $(cypressApiKey)

stages:
  - stage: E2ETests
    displayName: "End-to-End Tests"
    jobs:
      - job: Cypress
        displayName: "Cypress E2E"
        steps:
          # Install the correct Node.js version
          - task: NodeTool@0
            inputs:
              versionSpec: "$(NODE_VERSION)"
            displayName: "Install Node.js"

          # Cache the npm content cache (not node_modules directly — Microsoft
          # discourages caching node_modules). npm ci rebuilds node_modules from
          # the cached content cache, which is fast and correct.
          - task: Cache@2
            inputs:
              key: 'npm | "$(Agent.OS)" | package-lock.json'
              restoreKeys: |
                npm | "$(Agent.OS)"
              path: $(npm_config_cache)
            displayName: "Cache npm content cache"

          # Cache the Cypress binary separately (large download)
          - task: Cache@2
            inputs:
              key: 'cypress | "$(Agent.OS)" | package-lock.json'
              restoreKeys: |
                cypress | "$(Agent.OS)"
              path: $(HOME)/.cache/Cypress
            displayName: "Cache Cypress binary"

          - script: npm ci
            displayName: "Install dependencies"

          - script: npm run build
            displayName: "Build application"

          # Run Cypress via start-server-and-test
          - script: |
              npx start-server-and-test \
                start \
                http://localhost:3000 \
                "npx cypress run \
                  --reporter cypress-multi-reporters \
                  --reporter-options configFile=reporter-config.json"
            displayName: "Run Cypress tests"
            env:
              CYPRESS_API_KEY: $(cypressApiKey)   # injected from variable group
              CI: "true"

          # Publish JUnit test results to the Tests tab in the pipeline UI
          - task: PublishTestResults@2
            condition: always()
            inputs:
              testResultsFormat: "JUnit"
              testResultsFiles: "cypress/results/*.xml"
              mergeTestResults: true
              testRunTitle: "Cypress E2E"
            displayName: "Publish test results"

          # Archive screenshots (uploaded to pipeline artifacts)
          - task: PublishBuildArtifacts@1
            condition: always()
            inputs:
              pathtoPublish: "cypress/screenshots"
              artifactName: "cypress-screenshots"
            displayName: "Publish screenshots"

          # Archive videos
          - task: PublishBuildArtifacts@1
            condition: always()
            inputs:
              pathtoPublish: "cypress/videos"
              artifactName: "cypress-videos"
            displayName: "Publish videos"
```

**Azure DevOps-specific notes:**

- **Variable groups and secrets** — store sensitive values such as
  `CYPRESS_API_KEY` in a Library variable group, mark them as secrets, and
  reference them as `$(variableName)` in the YAML. Map them to environment
  variables in the `env:` block of the script step — they will be masked in
  the build log and are never embedded in the YAML file itself.
- **`condition: always()`** — ensures that result publishing and artifact
  upload steps run even when the Cypress step fails. Without this condition,
  a test failure would skip the artifact upload and you would have no evidence
  to investigate.
- **Parallelism with matrix strategy** — to split the suite across multiple
  agents, define a `strategy.matrix` block with `SPLIT` (total number of
  machines) and `SPLIT_INDEX` (zero-based index) entries, install
  `cypress-split`, and have each matrix leg run its assigned subset of specs.
  Verify the exact variable names against the cypress-split README, as they
  can change between versions. Alternatively, configure Cypress Cloud
  recording and let it handle load balancing via `--parallel --record`.
- **Environment targeting** — add a pipeline variable `BASE_URL` and pass it
  to `cypress run --config baseUrl=$(BASE_URL)`. Different pipeline definitions
  (or pipeline run parameters) can then target staging vs. production without
  changing the test files.
- **Self-hosted agents** — if you run Cypress on a self-hosted Azure agent,
  ensure the agent machine has the required Linux browser dependencies
  installed. The easiest solution is to base the agent image on
  `cypress/base:22` (the Cypress base Docker image), which provides all system
  dependencies without bundling the Cypress binary itself.
- **`PublishTestResults@2`** — renders test results in the "Tests" tab of the
  pipeline run, with pass/fail counts, duration, and a diff view for flaky
  tests. This only works when the JUnit XML files exist, which requires
  `cypress-multi-reporters` and `mocha-junit-reporter` to be configured.
- **`PublishBuildArtifacts@1` warnings on clean runs** — the `PublishBuildArtifacts@1`
  and `PublishTestResults@2` steps may warn (or fail) on a fully-passing run if
  the `cypress/screenshots` or `cypress/videos` directories were not created
  (Cypress skips them when there are no failures or videos are disabled).
  Consider adding `continueOnError: true` to those steps, or add a shell step
  that creates the directories before the publish steps run.

---

## 9. Notes on the Cypress-Foundations-Course Project

This section captures what is specific to the **Bethany's Pie Shop** project
used throughout the course, including hard-won lessons about flakiness that
are not covered in the Pluralsight material.

### Project overview

The application under test is Bethany's Pie Shop, a Next.js 15 (App Router)
e-commerce demo built with React, TypeScript, and Tailwind CSS. The test suite
is written in TypeScript using Cypress 15 (installed version 15.18.0). There is
no unit test framework — Cypress is the only testing tool.

Tests live in `cypress/e2e/` and use the `.cy.ts` extension. The `baseUrl` is
`http://localhost:3000`, configured in `cypress.config.ts`. To open the
interactive Test Runner, run `npm run cy:open`.

### Selector convention: always prefer `data-testid`

All selectors in this project use `[data-testid=...]` attributes rather than
CSS classes, element text, or DOM structure. This is deliberate: class names
are styling concerns that change with design work, text content changes with
copy edits, and structure changes with refactoring. A `data-testid` attribute
exists purely for the test and survives all three kinds of change.

When a selector does not exist, the correct fix is a small source change —
add a `data-testid` to the component in the application code — not a
workaround in the test file using `.contains()`, visibility tricks, or
positional selectors. The carousel `[data-testid=carousel-shop-button]` on
`HeroCarousel.tsx` is an example of exactly this pattern.

### Do not use `cy.clock()` to freeze the hero carousel

The hero carousel in `HeroCarousel.tsx` advances slides on a 5-second
`setInterval`. It might seem tempting to freeze the timer with `cy.clock()`
to keep a specific slide visible, but this is wrong for two reasons. First,
it is unnecessary: the `[data-testid=carousel-shop-button]` element is always
present in the DOM and always clickable regardless of which slide is currently
visible — opacity and CSS transitions do not affect Cypress actionability.
Second, freezing timers in a Next.js App Router application is risky because
React's internal scheduler also uses timers; stalling them can cause
intermittent reconciler timeouts.

The correct test is simply: `cy.get("[data-testid=carousel-shop-button]").first().click()`.

### The navbar hydration problem — the single most important flakiness lesson

The navigation bar is loaded via `next/dynamic(..., { ssr: false })` with no
loading fallback. This means the navbar — including the cart link and the
cart-count badge — is completely absent from the initial HTML that Cypress
sees on first page load. It only appears after the JavaScript bundle has loaded
and React has hydrated the component in the browser.

On top of that, in `next dev` mode, the first request to a route triggers
on-demand compilation, which can easily take longer than Cypress's default
4-second timeout.

The practical consequences for any test that touches the cart or the navbar:

1. **Wait explicitly for the navbar before interacting.** If you click the cart
   link before hydration completes, React's event handler is not yet attached
   and the click is silently lost. Cypress reports the click as passed, but
   nothing happens.

2. **Use the cart link as the hydration signal.** The `[data-testid=cart-count]`
   badge is only rendered when `itemCount > 0`, so it cannot prove the navbar
   is ready before you add anything to the cart. The always-present
   `a[href="/cart"]` anchor is the reliable signal:
   ```ts
   cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible");
   ```

3. **Set viewport to at least 640px wide.** The cart link is inside a
   `hidden sm:flex` Tailwind container. Below the `sm` breakpoint (640px) it
   is `display:none`, so `should("be.visible")` will never pass. Always
   set `cy.viewport(1280, 720)` — ideally in the spec's `beforeEach`.

### Navbar re-renders after cart mutations — wait at the click site, not just in `beforeEach`

This is a subtler problem than the initial hydration delay. Every time an item
is added to the cart, `CartContext` triggers a re-render of the entire navbar.
During that re-render, the `<Link>` DOM node can briefly detach and reattach,
which means the click handler is momentarily unregistered.

A hydration wait placed only in `beforeEach` is consumed at page load time. By
the time a test adds several items to the cart and then tries to navigate to
`/cart`, N re-renders have occurred since `beforeEach` ran. The navbar link may
still be in a transitional state. Cypress will successfully click the element
(the element exists and is visible), but the click handler was not yet attached,
so the navigation never happens.

**Symptom:** `cy.url().should("include", "/cart")` times out on `/shop`.
Increasing the URL assertion timeout does not help — the click was already lost.

**Fix:** place a wait-then-click at every navbar click site that follows a cart
mutation:
```ts
cy.get('a[href="/cart"]', { timeout: 15000 }).should("be.visible").click();
```

The `beforeEach` hydration wait is still useful (it stabilises interactions
at the start of the test), but it is not sufficient on its own once cart state
has changed.

### Async RSC pages and extended heading timeouts

Several pages in Bethany's Pie Shop are built with async React Server Components
wrapped in `<Suspense>` boundaries with `loading.tsx` fallbacks. When Cypress
navigates to one of these pages, it may initially see only the loading skeleton.
The actual page heading — which your test is likely asserting on — does not
appear until the server-side data fetch completes and React has streamed the
full component.

For these pages, extend the timeout on heading assertions to give the RSC time
to resolve:
```ts
cy.get("h1", { timeout: 15000 }).should("contain", "Seasonal Pies");
```

### Aliasing async-streamed lists — assert first, then alias

The pies-of-the-month list on the homepage is an async RSC wrapped in
`<Suspense>`. If you alias the list in `beforeEach` before it has finished
loading, the alias can capture a detached element from an intermediate hydration
state, causing intermittent test failures.

The fix is to assert on the list length before creating the alias, which forces
Cypress to wait until the list has fully rendered:
```ts
cy.get("[data-testid=pie-item]")
  .should("have.length.greaterThan", 0)
  .as("pieItems");
```

Alternatively, skip the alias entirely and re-query the live selector in each
test — Cypress's built-in retry handles the wait automatically:
```ts
cy.get("[data-testid=pie-item]") // retries until elements exist
```

### Prettier setup

The project uses Prettier for code formatting. Configuration is in
`.prettierrc.json` (2-space indent, double quotes, semicolons, trailing commas,
with `prettier-plugin-tailwindcss` for automatic Tailwind class sorting). To
format all files, run:

```bash
npm run format
```

---

*Notes compiled from the Pluralsight Cypress skill path, completed June 2026.*
