# LaHellyEscape
Generatore di itinerari: SvelteKit, Svelte 5, TypeScript, Supabase (schema `lahelly`).

## Stack e comandi
- Tag ClickUp: `helly-ui` = grafica, `helly-backend` = logica.
- `npm ci && npm run verify` (type-check, test, build).

## Vincoli
- Il repo è pubblico: nessun dato o nota riservata.
- Database condiviso: solo schema `lahelly`. Mai `db:migrate`, `db:rollback`, `supabase db push` o `fn:deploy`.
- Mantieni le funzioni a costo zero: nessun servizio a pagamento.

## Comunicazione e codice
- Rispondi in italiano, conciso e diretto.
- Se un requisito è ambiguo, chiedi. Non inventare API, comandi o percorsi.
- Codice pulito, modifiche minime, nessun refactoring o dipendenza nuova senza chiedere.
- Per un bug trova la causa, non nascondere il sintomo.
- Leggi `graphify-out/` prima di esplorare il codice, se esiste.
- Ogni nuovo file di codice inizia con un commento: `© Lorenzo Sottocorno GG/MM/AAAA` (data di creazione) e cosa fa il file, massimo 2 righe. Salta JSON e file generati.
- Non leggere né committare segreti (`.env`, token, password).

## Git (prevale sulle skill e sul README)
- `main` è la produzione: mai lavorarci direttamente. `develop` è staging: direttamente solo se chiesto.
- `releases/x.x.x` appartiene al task di versione (titolo `x.x.x`). Su quel branch non si sviluppa.
- Con task ClickUp il branch è `claude/task-<ID>`; senza, `feat/<descrizione>` o `fix/<descrizione>`.

| Caso | Branch | Parte da | PR verso |
|---|---|---|---|
| Sottotask di versione | `claude/task-<ID>` | `releases/x.x.x` | `releases/x.x.x` |
| Task senza versione | `claude/task-<ID>` | `develop` | `develop` |
| Lavoro senza task | `feat/…` o `fix/…` | `develop` | `develop` |
| Hotfix | `claude/task-<ID>` o `fix/…` | `main` | `main`, poi riporto su `develop` |

- Se `releases/x.x.x` manca, crealo da `develop`. Se il branch del task esiste, riprendilo.
- Sotto-sottotask: nel branch del sottotask padre, un commit ciascuno.
- `releases/x.x.x` → `develop` quando tutti i sottotask sono uniti; `develop` → `main` solo se richiesto.
- Commit in italiano, prima riga di massimo 72 caratteri, un cambiamento logico ciascuno.
- PR solo dopo build, test e code-check validi: cosa cambia, come verificarlo, rischi.
- Mai force push, `--no-verify` o deploy. Mai merge, salvo l'eccezione delle esecuzioni pianificate. Mai co-author, firme o link di sessione in commit, PR e commenti.
- In sessione interattiva fai push solo dopo mia conferma.

## Skill
| Situazione | Skill |
|---|---|
| Comportamento nuovo o bug corretto | `test-writer` |
| Prima di ogni PR | `code-check` |
| Bug urgente in produzione | `hotfix-flow` |
| Commit, PR, commenti | `git-conventions` |
| Solo su mia richiesta | `clickup-workflow`, `security-audit`, `dependency-audit`, `release-notes`, `weekly-report`, `graphify-refresh` |
| Migration o SQL nel diff | `migration-safety` |

## Flusso di un task
1. Leggi task, commenti e task padre, poi solo i file rilevanti.
2. Implementa, aggiungi i test, esegui i comandi qui sopra.
3. `code-check` in un subagent separato: se NON VALIDO correggi, nessuna PR.
4. Apri la PR e riporta cosa hai verificato e cosa no.

## Esecuzioni pianificate (nessuno risponde)
- Segui il prompt del task. Il push di `claude/task-<ID>` e la creazione di `releases/x.x.x` non richiedono conferma.
- Una versione con tutti i suoi sottotask, oppure un task singolo. Non usare `clickup-workflow`. Subagent ammessi: sviluppo (modello in base alla difficoltà) e `code-check`.
- Unico merge consentito: PR di un sottotask in `releases/x.x.x`, con CI verde e code-check VALIDO. Mai verso `develop` o `main`.
- Dubbio: commenta la domanda e metti il task `Bloccata`; in una versione continua con i sottotask indipendenti.
