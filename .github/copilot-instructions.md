# Project instructions

## Project context

This repository is an AI-assisted Playwright test automation framework for
[Automation Exercise](https://automationexercise.com). The stack is
Playwright, TypeScript, Node.js, Playwright MCP, the Playwright AI agents
(planner, generator, and healer), GitHub Actions, Jenkins, and Docker.

The test scope is 40 scenarios, all implemented:

- 26 UI test cases listed at
  [automationexercise.com/test_cases](https://automationexercise.com/test_cases)
  (TC01–TC26).
- 14 API endpoints listed at
  [automationexercise.com/api_list](https://automationexercise.com/api_list)
  (API01–API14).

The repository should substantiate its framework, scenario coverage, AI-assisted
workflow, cross-browser execution, reporting, and CI/CD claims with committed
implementation and execution evidence. Never claim a test, feature, or pipeline
works unless the repository and its results demonstrate it.

## Work boundaries

Work one roadmap phase at a time, as the user approves it. Do not change test
code in CI/CD or documentation phases unless the user asks for it.

The Playwright planner, generator, and healer were generated with
`npx playwright init-agents --loop=vscode`; do not hand-write replacements.

## Project conventions

- Use TypeScript strict mode and the Playwright Test runner.
- Follow the Page Object Model. Page objects contain locators and actions;
  assertions belong in tests.
- Prefer accessible locators (`getByRole`, `getByLabel`, `getByText`) and
  `data-qa` attributes. Use XPath only when no suitable alternative exists.
- Do not use hard waits such as `waitForTimeout`; use web-first assertions and
  condition-based waiting.
- Name UI specs `tcNN-kebab-title.spec.ts` and API specs
  `apiNN-kebab-title.spec.ts`, preserving the site's numbering.
- Keep tests independent and safe to run in parallel.
- Use the project's custom fixtures and shared helpers rather than duplicating
  setup or lifecycle logic.
- Keep code passing `npm run lint`, `npm run typecheck` and
  `npx prettier --check .`.

## Known site and test-data behavior

- Google ads and full-screen vignette pop-ups can intercept clicks. The shared
  `adBlock` fixture blocks ad domains with `page.route()`; do not scatter
  ad-blocking logic across tests.
- API responses may use HTTP 200 for an error. Assert the JSON body's
  `responseCode`, not just the HTTP status. Verify this behavior in the first
  API test before relying on it in further tests.
- Tests that need a user must create a unique user (for example, with a Faker
  email) and delete it afterward so parallel runs do not collide or leave
  unnecessary test data behind.

## Quality and AI-assisted workflow

- Never add retries, hard waits, `test.skip`/`test.fixme` or weaker assertions
  to hide flakiness; if the live site causes a failure, record it in
  `AI-NOTES.md` instead.
- Run the relevant validation and browser projects before marking work complete.
  A test is not complete until it passes on Chromium, Firefox, and WebKit.
- Preserve useful failure evidence, including traces, screenshots, and videos,
  as configured in `playwright.config.ts` and the CI pipelines.
- AI-drafted or AI-healed tests require human-style review and correction.
  Record every AI mistake and its human fix in `AI-NOTES.md` using:
  `Test ID · Agent (planner/generator/healer) · What the AI did wrong · Fix
  applied · Category (locator / wait / assertion / logic / flaky / hallucinated
  step)`.
- Keep architecture documentation and the test inventory aligned with the
  actual implementation and test status.
