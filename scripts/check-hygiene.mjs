// Zero Fragile Selectors & Clean Code Policy (S11)
// + Zero Non-Retrying Assertions Policy (S12)
// Folosire: node scripts/check-hygiene.mjs [fișiere sau foldere...]
// Implicit verifică tests/, fără folderele cu greșeli intenționate.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const Q = `['"\`]`;
const inLocator = (rest) => new RegExp(`\\.locator\\(\\s*${Q}${rest}`);
const TAGURI = '(?:div|ul|li|span|button|input)\\b';

const REGULI = [
  { regex: inLocator('\\/\\/'), mesaj: 'XPath în locator' },
  { regex: /xpath=/, mesaj: 'XPath explicit' },
  { regex: /\bcss=/, mesaj: 'CSS explicit' },
  { regex: inLocator('[.#]'), mesaj: 'clasă sau ID CSS' },
  { regex: inLocator(TAGURI), mesaj: 'tag HTML în locator' },
  { regex: /\.nth\(/, mesaj: 'index nth()' },
  { regex: /\bpage\.pause\s*\(|\.pause\s*\(\s*\)/, mesaj: 'pauză de debug' },
  { regex: /\bwaitForTimeout\s*\(/, mesaj: 'hard wait' },
  { regex: /\bforce\s*:\s*true\b/, mesaj: 'acțiune forțată' },
  {
    regex: new RegExp(`\\.goto\\(\\s*${Q}https?:\\/\\/`),
    mesaj: 'URL absolut în goto()',
  },
  { regex: /expect\(\s*await\b/, mesaj: 'asertare fără reîncercare' },
  { regex: /\b(?:test|describe)\.only\s*\(/, mesaj: 'test.only uitat' },
];

// S12: citiri „o singură dată” (fotografii ale paginii)
const CITIRI = [
  'isVisible', 'isHidden', 'isChecked', 'isEnabled', 'isDisabled',
  'inputValue', 'textContent', 'innerText', 'getAttribute', 'count',
];
for (const metoda of CITIRI) {
  REGULI.push({
    regex: new RegExp(`\\.${metoda}\\s*\\(`),
    mesaj: `citire fără reîncercare: ${metoda}()`,
  });
}

const IGNORATE_IMPLICIT = ['assertion-lab', 'tema'];

const colecteaza = (cale, explicit) => {
  if (statSync(cale).isFile()) {
    return /\.(spec|test)\.ts$/.test(cale) || explicit ? [cale] : [];
  }
  return readdirSync(cale)
    .filter((nume) => explicit || !IGNORATE_IMPLICIT.includes(nume))
    .flatMap((nume) => colecteaza(join(cale, nume), false));
};

const argumente = process.argv.slice(2);
const fisiere = (argumente.length ? argumente : ['tests'])
  .flatMap((cale) => colecteaza(cale, argumente.length > 0));

let probleme = 0;
for (const fisier of fisiere) {
  readFileSync(fisier, 'utf8').split(/\r?\n/).forEach((linie, i) => {
    for (const { regex, mesaj } of REGULI) {
      if (regex.test(linie)) {
        probleme++;
        console.log(`❌ ${fisier}:${i + 1}  ${mesaj}  →  ${linie.trim()}`);
      }
    }
  });
}
console.log(probleme
  ? `\n${probleme} problemă(e) găsite.`
  : `✅ ${fisiere.length} fișiere verificate, nicio problemă.`);
process.exit(probleme ? 1 : 0);
