# Task Tracker – CHANGELOG

## v1.2 (decembrie 2026, Sesiunea 12 – Web-First Assertions)
- Link **Raport** (`data-testid="report-link"`) în secțiunea listei, deasupra spinner-ului. Se deschide într-un **tab nou**
  (`target="_blank"`) la `raport.html?total=N&finalizate=M`; adresa se actualizează la fiecare schimbare a listei
  (MutationObserver pe `#task-list`).
- Pagina nouă **raport.html**: titlul „Raport – QA Task Tracker”, h2 „Raport task-uri”, `report-total` („Total: N”),
  `report-done` („Finalizate: M”). Nu încarcă `app.js` (fără pop-up Chaos).
- **Ghidul rapid** într-un iframe same-origin (`<iframe title="Ghid rapid" data-testid="help-frame" src="ghid.html">`),
  într-un card nou sub listă, **fără h2** (numărul de titluri h2 din pagină rămâne 2).
- Pagina nouă **ghid.html**: h1 „Ghid rapid”, două paragrafe, butonul „Am înțeles” (`help-ack-btn`) și mesajul
  „Ghid citit ✓” (`help-status`, `role="status"`, ascuns cu `hidden` până la click; după click butonul devine dezactivat).
- `data-app-version="1.2"` pe `<body>` și `<meta name="app-version" content="1.2">`.

### Neschimbat (intenționat)
- Banner-ul (`header.navbar`) are același conținut: aria snapshot-ul din S11 rămâne valid.
- În pagina principală: 5 `listitem`, 2 titluri h2, butoanele și textele din v1.1. Elementele din iframe nu intră în
  `page.getByRole(...)`.
- Cele două `alert()` native (eroare la salvare / la ștergere) și bug-urile TT-58 (hover pe Șterge) și TT-61
  („Salvează” rămâne dezactivat după o eroare de rețea, deși câmpul are text) – folosite în S12.
- Niciun `confirm()` nou: Playwright închide automat dialogurile netratate, iar un confirm pe „Șterge” ar strica tema M11.

## v1.1 (noiembrie 2026, Sesiunea 10)
- Prioritate (`select-task-priority`), checkbox de finalizare (`checkbox-task-${id}`), `priority-${id}`.
