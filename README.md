# QualiAdept QA Automation Bootcamp – Sesiunea 12: Web-First Assertions

Repository-ul Sesiunii 12 (Modulul 5 – Strategii de Localizare și Asertări): asertări web-first care se
reîncearcă (`toBeVisible`, `toBeEnabled`, `toBeChecked`, `toHaveText`, `toHaveValue`, `toHaveCount`,
`toHaveAttribute`, `toContainClass`, `toHaveURL`), `expect.soft`, `expect.poll`, iFrame-uri, tab-uri noi,
dialoguri native și **Zero Non-Retrying Assertions & Clean Code Policy**.

Aplicația testată: **Task Tracker v1.2**, publicată la <https://tasktracker.qualiadept.eu>.
Copia locală identică este în `task-tracker/` (`BASE_URL=http://localhost:3000`).

## Pornire rapidă

```bash
git clone https://github.com/gdatcu/qualiadept-s12-asertari.git
cd qualiadept-s12-asertari
npm install
npx playwright install
npm test
```

Cerințe: Node.js 22, 24 sau 26 și `@playwright/test` 1.65 (din `package.json`).

📋 Toate comenzile de rulare (selecție, depanare, rapoarte, screenshot/video/trace, device-uri): [CHEATSHEET.md](CHEATSHEET.md) · English: [CHEATSHEET_en.md](CHEATSHEET_en.md)

## Ce conține

| Folder / fișier | Conținut |
|---|---|
| `tests/s12/` | Exemplele și rezolvările din capitolele 1–7 ale materialului |
| `tests/helpers/` | `chaos.ts` (pop-up-ul Chaos) și `verifica-task.ts` (Marea finală din Workbook) |
| `tests/task-tracker/` | Suita A – Task Tracker v1.2, pe Chromium, Firefox și WebKit |
| `tests/todomvc/` | Suita B – TodoMVC (aplicație publică de antrenament) |
| `tests/playground/` | Suita C – UI Testing Playground (vizibilitate, progres, alerte, cadre) |
| `tests/the-internet/` | Suita D – The Internet (confirm, prompt, ferestre, cadre imbricate) |
| `tests/assertion-lab/` | Anti-pattern-uri intenționate și un test care pică (rulează doar la cerere) |
| `tests/tema/` | Starter-ul temei (Modulul 12 pe certify.qualiadept.eu) – **fără soluție** |
| `scripts/check-hygiene.mjs` | Zero Non-Retrying Assertions & Clean Code Policy |
| `task-tracker/` | Copia locală a aplicației v1.2 (cu `ghid.html` și `raport.html`) |

## Scripturi

| Comandă | Ce face |
|---|---|
| `npm test` | Proiectele implicite (Suita A × 3 browsere, exemplele, TodoMVC, Playground, The Internet) |
| `npm run test:tracker` | Doar Suita A |
| `npm run test:exemple` | Exemplele din material |
| `npm run test:playground` | Doar Suita C |
| `npm run test:internet` | Doar Suita D |
| `npm run test:lab` | `assertion-lab` (pică intenționat) |
| `npm run test:tema` | Starter-ul temei |
| `npm run check:hygiene` | Verificarea politicii pe `tests/` (fără `assertion-lab` și `tema`) |
| `npm run report` | Raportul HTML |

## Tema M12

Starter-ul este în `tests/tema/task-tracker-assertions.spec.ts`. Platforma evaluează tema în două etape:
Stage 1 (11 reguli statice, inclusiv pe comentarii) și Stage 2 (execuție reală în Chromium, fără retries,
minimum 5 teste). Nu lăsa în fișier verificări vechi comentate (`// expect(await …)`).

Site-urile publice (TodoMVC, UI Testing Playground, The Internet) se pot schimba fără anunț;
testele pe ele nu intră în CI-ul echipei.
