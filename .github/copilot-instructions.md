# Project instructions

## Project context

This repository is an AI-assisted Playwright test automation framework for
[Automation Exercise](https://automationexercise.com). The target stack is
Playwright, TypeScript, Node.js, Playwright MCP, the Playwright AI agents
(planner, generator, and healer), GitHub Actions, Jenkins, and Docker.

The eventual test scope is 40 scenarios:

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

## Current phase boundary

The current phase is limited to custom agent definitions and project
documentation, following the user's one-step-at-a-time approval sequence.
Until the user approves moving beyond this phase, create only the specifically
requested agent definition or documentation files. Do **not** create or modify
test code, page objects, fixtures, application/framework utilities, Playwright
or TypeScript configuration, lint configuration, pipelines, Docker files, or
other project implementation.

The Playwright planner, generator, and healer are installed/generated later
with `npx playwright init-agents --loop=vscode`; do not hand-write replacements.

## Project conventions

When implementation is authorized:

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
- Keep formatting and linting consistent with the eventual ESLint and Prettier
  configuration.

## Known site and test-data behavior

- Google ads and full-screen vignette pop-ups can intercept clicks. The planned
  shared fixture must block ad domains with `page.route()`; do not scatter
  ad-blocking logic across tests.
- API responses may use HTTP 200 for an error. Assert the JSON body's
  `responseCode`, not just the HTTP status. Verify this behavior in the first
  API test before relying on it in further tests.
- Tests that need a user must create a unique user (for example, with a Faker
  email) and delete it afterward so parallel runs do not collide or leave
  unnecessary test data behind.

## Quality and AI-assisted workflow

- Run the relevant validation and browser projects before marking work complete.
  A test is not complete until it passes on Chromium, Firefox, and WebKit.
- Preserve useful failure evidence, including traces, screenshots, and videos,
  according to the eventual Playwright configuration and CI setup.
- AI-drafted or AI-healed tests require human-style review and correction.
  Record every AI mistake and its human fix in `AI-NOTES.md` using:
  `Test ID · Agent (planner/generator/healer) · What the AI did wrong · Fix
  applied · Category (locator / wait / assertion / logic / flaky / hallucinated
  step)`.
- Keep architecture documentation and the test inventory aligned with the
  actual implementation and test status.
