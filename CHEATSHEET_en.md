# Playwright Cheatsheet – running tests

*QualiAdept QA Automation Bootcamp · Playwright 1.65*

🇷🇴 Versiunea în română: [CHEATSHEET.md](CHEATSHEET.md)

> **🧭 How to use this sheet**
>
> Run every command from the project folder (`qualiadept-s12-asertari` or your own project). Replace anything between `< >` with your own value. You can always see the full list of options with `npx playwright test --help` or in the [official documentation](https://playwright.dev/docs/test-cli).

## 1. First time on a new computer

**Installation (once per project)**

```bash
node -v                              # Node.js 22 or newer
npm install                          # the dependencies in package.json
npx playwright install               # the browsers: Chromium, Firefox, WebKit
npx playwright install chromium      # Chromium only (faster)
npx playwright --version             # which Playwright version you have
```

## 2. The scripts in the session repo

| Command | What it runs |
|---|---|
| `npm test` | All default projects (Task Tracker × 3 browsers, the examples, the public sites) |
| `npm run test:tracker` | Only the Task Tracker suite, on Chromium, Firefox and WebKit |
| `npm run test:exemple` | The examples from the material |
| `npm run test:tema` | The homework starter |
| `npm run test:ui` | UI mode (graphical interface, re-runs on save) |
| `npm run report` | Opens the latest HTML report |
| `npm run check:hygiene` | Checks the Zero Non-Retrying Assertions & Clean Code rules |

The options below also work with the scripts if you put them after `--`: `npm test -- --headed` or `npm run test:tracker -- -g "adaugă"`.

## 3. WHAT to run: selecting tests

Every command starts with `npx playwright test`; the table shows only what you add after it.

| npx playwright test … | Effect |
|---|---|
| *(nothing)* | All tests, all projects |
| `tests/s12/` | One folder |
| `02-stare` | Files whose name contains the text |
| `tests/s12/02-stare.spec.ts:15` | Only the test on line 15 |
| `-g "Salvează"` | Tests whose title contains the text (regex) |
| `-g "@smoke"` | Tests with the `@smoke` tag |
| `-G "@lent"` | Everything **except** the matching tests |
| `--project=task-tracker-chromium` | A single project (browser / device) |
| `--project="task-tracker-*"` | Several projects, with a wildcard |
| `--last-failed` | Only the tests that failed in the previous run |
| `--only-changed` | Only the modified, uncommitted files (Git) |
| `--list` | Lists the tests without running them |

## 4. HOW to run: visible, debugging, repeating

| Command | Effect |
|---|---|
| `--headed` | You see the browser (it runs hidden by default) |
| `--ui` | UI mode: pick tests, see the steps and the DOM at each step |
| `--debug` | Playwright Inspector, step by step (implies `--headed`, 1 worker, no timeout) |
| `--workers=1` | No parallelism: one test after another |
| `-x` | Stops at the first failed test |
| `--repeat-each=10` | Runs each test 10 times (hunting flaky tests) |
| `--retries=2` | Retries failed tests at most 2 times |
| `--fail-on-flaky-tests` | Fails the run if a test passes only on retry |
| `--timeout=60000` | 60 s timeout per test, for this run only |
| `--reporter=line` | A different console report: `list`, `line`, `dot`, `html`… |
| `--trace=on` | Forces the trace for all tests without touching the config |

**Frequently used combinations**

```bash
npx playwright test --project=task-tracker-chromium --headed -x
npx playwright test tests/s12/04-iframe.spec.ts --debug
npx playwright test -g "TT-61" --repeat-each=5 --workers=1
npx playwright test --last-failed --trace=on
```

## 5. AFTER the run: report and trace

**Reports and evidence**

```bash
npx playwright show-report                          # the HTML report (playwright-report/)
npx playwright show-trace test-results/<folder>/trace.zip
npx playwright show-trace                           # opens the viewer, then you load the file
```

Screenshots, videos and traces of failed tests are in `test-results/<test-name>/`. A trace can also be opened on [trace.playwright.dev](https://trace.playwright.dev), directly in the browser.

## 6. Screenshot, video and trace: quick switch-on

| Option (in `use`) | Values | Recommended |
|---|---|---|
| `screenshot` | `'off'`, `'on'`, `'only-on-failure'` | `'only-on-failure'` |
| `video` | `'off'`, `'on'`, `'retain-on-failure'`, `'on-first-retry'` | `'retain-on-failure'` |
| `trace` | `'off'`, `'on'`, `'on-first-retry'`, `'retain-on-failure'`… | `'on-first-retry'` |

There is no command-line option for screenshots and video. The trick: tie them once to an environment variable, then switch them on whenever you want without changing the config again.

**playwright.config.ts (use fragment)**

```ts
use: {
  screenshot: process.env.SCREENSHOT === 'on' ? 'on' : 'only-on-failure',
  video: process.env.VIDEO === 'on' ? 'on' : 'retain-on-failure',
  trace: 'on-first-retry',
},
```

**Video and screenshots for one run**

```bash
# PowerShell (Windows)
$env:VIDEO="on"; $env:SCREENSHOT="on"
npx playwright test --project=task-tracker-chromium
Remove-Item Env:VIDEO, Env:SCREENSHOT
# bash (macOS / Linux / Git Bash)
VIDEO=on SCREENSHOT=on npx playwright test --project=task-tracker-chromium
```

For a single test file only, write at the top of it: `test.use({ video: 'on', screenshot: 'on' });`

## 7. Only on a specific browser or device

A **project** in the config = one browser or one emulated device. You add the project once, then pick it with `--project`.

**playwright.config.ts (projects fragment)**

```ts
projects: [
  { name: 'task-tracker-chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } },
  { name: 'Mobile Safari', use: { ...devices['iPhone 15'] } },   // uses WebKit
],
```

**Running on a device**

```bash
# quotes, because the name has a space
npx playwright test --project="Mobile Safari"
# every project starting with Mobile, with the browser visible
npx playwright test --project="Mobile*" --headed
# the list of available devices
node -e "console.log(Object.keys(require('@playwright/test').devices))"
# record a test directly on an emulated phone
npx playwright codegen --device="iPhone 15" https://tasktracker.qualiadept.eu
```

For a single file you change only what you need, for example `test.use({ viewport: { width: 375, height: 667 }, locale: 'ro-RO' });`. For a complete phone (user agent, touch, WebKit), use a project.

## 8. Target environment and environment variables

| Variable | PowerShell | bash |
|---|---|---|
| `BASE_URL` (the local app) | `$env:BASE_URL="http://localhost:3000"` | `BASE_URL=http://localhost:3000` |
| `CI` (simulate the CI server) | `$env:CI="true"` | `CI=true` |
| `PWDEBUG` (Inspector) | `$env:PWDEBUG="1"` | `PWDEBUG=1` |

In bash you put the variable right before the command (`BASE_URL=http://localhost:3000 npx playwright test`) and it applies only to that command. In PowerShell you set it separately and it stays active until you close the terminal; remove it with `Remove-Item Env:BASE_URL`.

## 9. Problem → command

| Situation | What you run |
|---|---|
| "Executable doesn't exist" | `npx playwright install` |
| I want to see what the test does | `--headed` or `--ui` |
| A test fails and I don't understand why | `--debug`, then `show-report` → the test's trace |
| It fails only sometimes | `--repeat-each=10 --workers=1` |
| I fixed it and want to re-run only the failures | `--last-failed` |
| The run takes too long | `--project=<a single project>` or a single file |
| `net::ERR_CONNECTION_REFUSED` on localhost | The local app is not running, or `BASE_URL` is still set |
| "test.only is not allowed" | `CI` is set and a `test.only` was left in the code |
