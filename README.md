# Playwright AI Test Framework

End-to-end UI and API tests for [Automation Exercise](https://automationexercise.com), written in Playwright and
TypeScript with AI agents (planner, generator, healer). The AI drafted, reviewed and fixed the tests, and the
repository owner then personally checked them.

[![Playwright Tests](https://github.com/AhinsaAru/playwright-ai-test-framework/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/AhinsaAru/playwright-ai-test-framework/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)

**Live report:** <https://ahinsaaru.github.io/playwright-ai-test-framework/>, the HTML report of the latest `main`
run, deployed to GitHub Pages by the workflow after every push to `main` and every manual run on `main`.

## What's covered

| Suite | Scenarios | Runs on | Tests in the suite |
| --- | --- | --- | --- |
| UI | All 26 published [test cases](https://automationexercise.com/test_cases) (TC01–TC26) | Chromium, Firefox, WebKit | 78 |
| API | All 14 published [API scenarios](https://automationexercise.com/api_list) (API01–API14) | `api` project (no browser) | 18 |
| Smoke | Home page loads; API-created user can log in and out | Chromium, Firefox, WebKit | 6 |
| **Total** | | | **102** |

Some API scenarios have more than one test (for example, API10 checks each invalid-login case). The status of every
scenario is in [docs/TEST-INVENTORY.md](docs/TEST-INVENTORY.md).

Latest recorded results (details in [AI-NOTES.md](AI-NOTES.md)):

| Where | Result |
| --- | --- |
| Local, full suite, no retries (2026-12-20) | 100 passed, 2 failed, 10.7 min. Both failures were the live site (no response from `add_to_cart`, "queue full" page). |
| Jenkins build #2 (local Docker, 2 retries) | 102 tests: 99 passed, 3 flaky (passed on retry), 0 failed, 10.1 min |
| GitHub Actions | Varies by run. The public site sometimes blocks GitHub-hosted runners (HTTP 403 or a JavaScript challenge page), which fails every test in that job. See [CI/CD](#cicd). |

The tests run against a public demo site that is often under heavy load. Failures caused by the site ("This website is
under heavy load (queue full)", Cloudflare 520 pages, HTTP 500/503 on some endpoints) are recorded and explained, not
hidden with extra retries, hard waits, skips or weaker assertions.

## Architecture

```text
playwright-ai-test-framework/
├── .github/
│   ├── agents/              # Custom agent definitions + Playwright planner/generator/healer
│   └── workflows/
│       └── playwright.yml   # GitHub Actions: test matrix, merged report, Pages deploy
├── docs/
│   ├── ARCHITECTURE.md      # Design decisions and conventions
│   ├── TEST-INVENTORY.md    # Status of all 40 scenarios
│   └── images/              # Jenkins screenshots
├── fixtures/                # adBlock, pages, apiClient, testUser, newUser → merged in index.ts (@fixtures)
├── jenkins/                 # Dockerfile, docker-compose.yml and plugins for a local Jenkins
├── pages/                   # BasePage + 11 page objects
│   └── components/          # Header, Footer, CartModal
├── specs/                   # Markdown test plans written by the planner
├── tests/
│   ├── seed.spec.ts         # Seed test used by the planner and generator
│   ├── ui/                  # tc01-…tc26-*.spec.ts, framework-smoke.spec.ts, helpers/checkout.ts
│   └── api/                 # api01-…api14-*.spec.ts
├── utils/
│   ├── api/                 # ApiClient and response schemas
│   └── data/                # Faker user factory, addresses, upload file
├── AI-NOTES.md              # Every AI mistake found and how it was fixed
├── Jenkinsfile
└── playwright.config.ts
```

How the code is layered:

```mermaid
flowchart LR
    subgraph Fixtures["fixtures/ (@fixtures)"]
        AB[adBlock<br/>blocks ad domains]
        PG[pages<br/>page objects]
        AC[apiClient]
        TU[testUser / newUser<br/>unique user, API cleanup]
    end
    subgraph POM["pages/"]
        BP[BasePage] --> P[HomePage, ProductsPage,<br/>CartPage, CheckoutPage, ...]
        C[Header, Footer, CartModal]
    end
    U[utils/<br/>ApiClient, schemas, data] --> AC
    U --> TU
    PG --> POM
    Fixtures --> UI[tests/ui<br/>TC01–TC26]
    AC --> API[tests/api<br/>API01–API14]
```

How the tests run in CI:

```mermaid
flowchart LR
    T[push to main / pull request / manual] --> M{test matrix}
    M --> CH[chromium]
    M --> FF[firefox]
    M --> WK[webkit]
    M --> AP[api]
    CH & FF & WK & AP --> R[merge-reports<br/>one HTML report]
    R -->|main: push or manual run| D[deploy to GitHub Pages]
    J[Jenkins: nightly + SCM poll] --> JS[Checkout → Install → Lint → Test<br/>in the Playwright Docker image]
    JS --> JR[JUnit trend + HTML report]
```

Key conventions (full list in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)):

- Page objects hold locators and actions; assertions stay in the specs.
- Locators use roles, labels, text and `data-qa` (`testIdAttribute: 'data-qa'`); no XPath and no hard waits.
- Ad domains are blocked with `page.route()`, because ads and vignette pop-ups cover the page.
- Every test that creates a user gets a unique Faker user and deletes it through the API afterwards, so tests can
  run in parallel.
- The site's API returns HTTP 200 with `text/html` even for errors. The real result is the JSON body's
  `responseCode`, so every API test checks both.

## AI-assisted workflow

```mermaid
flowchart LR
    PL[planner<br/>explores the site with MCP] --> SP[specs/*.md plans]
    SP --> GE[generator<br/>drafts the specs]
    GE --> QA[qa-reviewer<br/>checks against the plan,<br/>moves code into page objects]
    QA -->|fails| HE[healer<br/>proposes a fix]
    HE --> QA
    QA -->|passes on all 3 browsers| OW[repository owner<br/>personal check]
    OW --> INV[TEST-INVENTORY.md]
    QA --> AN[AI-NOTES.md]
```

The planner and generator used the `playwright-test` MCP server. Claude Code drove them and also acted as the
reviewer and healer. API tests were written by the `api-test-engineer` agent. After the AI review and fixes, the
repository owner personally checked the tests. Every mistake found in review was logged in [AI-NOTES.md](AI-NOTES.md): **51 entries**.

| By agent | Entries |
| --- | --- |
| generator (36 in total: 20 playwright-test MCP, 10 Claude Code, 6 source not recorded) | 36 |
| api-test-engineer | 6 |
| healer (Claude Code), including fixes to its own earlier code | 5 |
| page objects that already existed (`ProductsPage`, `BasePage`) | 2 |
| planner | 1 |
| reviewer (Claude Code) | 1 |

| By category | Entries |
| --- | --- |
| assertion: plan results not checked, or checked too weakly | 21 |
| flaky: race conditions and timing | 10 |
| logic | 8 |
| structure: wrong imports, no page objects, wrong title format | 7 |
| hallucinated step: steps skipped or replaced by a direct URL | 4 |
| locator | 1 |

Three examples from the log:

1. **The review form reloaded the page (TC21, flaky).** The generated test submitted the review as soon as the form
   was visible. The site attaches its submit handler in an inline script at the end of `<body>`, so a fast submit
   posted the form natively and reloaded the page (2 of 12 runs). The fix, `BasePage.waitForScripts()`, waits for
   DOMContentLoaded and later fixed the same race in add-to-cart, remove-from-cart, subscribe and search.
2. **A test that could only pass on the recording machine (TC17, logic).** The generator started at `/view_cart` and
   removed products that its own recording session had put in the cart. In a fresh browser the cart is empty. The
   test now adds both products itself before removing them.
3. **A healer fix that made things worse (TC14–TC16, TC24, flaky).** The "Your order has been placed successfully!"
   message is shown for only milliseconds before the page navigates, so the check missed it in 5 of 15 runs. The
   healer's attempt to hold the request with `page.route()` deadlocked the click until the test timed out. Both
   attempts were removed. The test now relies on the "Order Placed!" confirmation page, a weaker check that the
   repository owner approved.

## How to run

Requirements: Node.js (LTS) and npm.

```bash
npm ci
npx playwright install --with-deps   # browsers; add a name (e.g. chromium) for just one
```

| Task | Command |
| --- | --- |
| Full suite (3 browsers + API) | `npm test` |
| One browser | `npx playwright test --project=chromium` (or `npm run test:chromium`) |
| API tests only | `npm run test:api` |
| UI tests only | `npm run test:ui` |
| One test case | `npx playwright test tests/ui/tc09-search-product.spec.ts --project=firefox` |
| Open the HTML report | `npm run report` |
| Lint / type check | `npm run lint`, `npm run typecheck` |

Debugging with the trace viewer:

```bash
npx playwright test tests/ui/tc12-add-products-in-cart.spec.ts --project=webkit --trace=on
npx playwright show-report                     # open the test, then its trace
npx playwright show-trace test-results/<test-folder>/trace.zip
npx playwright test --debug                    # step through with the inspector
```

On CI a trace is kept on the first retry, and screenshots and videos are kept for failed tests.

## CI/CD

### GitHub Actions

[.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs on pushes to `main`, on pull requests to
`main` and on demand. Changes that touch only Markdown files or `docs/` do not start a run:

- One job per project (chromium, firefox, webkit, api), each with one worker to put less load on the site.
- Blob reports from all jobs are merged into one HTML report. Pushes to `main` and manual runs
  on `main` deploy it to GitHub Pages.
- JUnit XML and, on failure, `test-results/` (traces, screenshots, videos) are uploaded as artifacts.
- The `github` reporter shows failures as annotations on the run.

Known limitation: the public site's bot protection sometimes blocks GitHub-hosted runner IPs. When that happens every
test in the job fails, on every retry, with HTTP 403 or a JavaScript challenge page instead of the site. Re-running
the job on a new runner, or using Jenkins on your own machine, avoids it. It is not worked around in the tests.

### Jenkins

The [Jenkinsfile](Jenkinsfile) is a declarative pipeline that runs inside the official
`mcr.microsoft.com/playwright:v1.66.0-noble` image: Checkout → Install → Lint → Test, nightly and on SCM changes.
It publishes JUnit results (test trend) and the Playwright HTML report, and archives `test-results/` when a build
fails. [jenkins/README-jenkins.md](jenkins/README-jenkins.md) explains how to start a local Jenkins with Docker
Compose.

| Stage view | Test result trend |
| --- | --- |
| ![Jenkins stage view](docs/images/jenkins-stage-view.png) | ![Jenkins test result trend](docs/images/jenkins-test-trend.png) |

| Playwright report in Jenkins | Flaky tests |
| --- | --- |
| ![Playwright HTML report published in Jenkins](docs/images/jenkins-playwright-report.png) | ![Flaky tests in the Jenkins report](docs/images/jenkins-flaky-tests.png) |

## Tech stack

| Area | Tools |
| --- | --- |
| Testing | Playwright Test 1.66 (UI + API), page object model, custom fixtures |
| Language | TypeScript 6.0 (strict) |
| Test data | Faker 10 |
| Code quality | ESLint 10 with `eslint-plugin-playwright`, Prettier 3 |
| AI | Playwright planner / generator / healer agents, `playwright-test` MCP server, Claude Code, custom agents in `.github/agents/` |
| CI/CD | GitHub Actions, GitHub Pages, Jenkins (Docker, HTML Publisher, JUnit) |
