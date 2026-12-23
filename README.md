# Urlaubsplaner – Frontend

![Frontend-Tests](https://github.com/YuliyaChtcherbo/webtechnologien-frontend/actions/workflows/npm.yml/badge.svg)

Mit dem Urlaubsplaner legst du deine Reisen mit Ziel und Zeitraum an, teilst sie auf Wunsch mit anderen und behältst mit Filtern und Sortierung den Überblick.

- **App:** https://webtechnologien-frontend-561z.onrender.com
- **Backend:** [webtechnologien-backend](https://github.com/edanurakgun/webtechnologien-backend)

Die App läuft bei Render im kostenlosen Tarif. Nach einer längeren Pause kann es beim ersten Aufruf bis zu einer Minute dauern, bis die Reisen erscheinen, weil das Backend erst aufwachen muss.

## So benutzt du die App

1. **Anmelden:** Öffne die App. Du wirst zur Login-Seite von Okta weitergeleitet. Hast du noch kein Konto, klicke dort auf **Sign up** und registriere dich. Je nach Einstellung fragt Okta zusätzlich nach einem zweiten Faktor.
2. **Reise anlegen:** Trage unter **Neue Reise** das Ziel sowie Start und Ende im Format TT.MM.JJJJ ein. Mit **öffentlich** sehen alle eingeloggten Personen die Reise, sonst nur du. Mit **erledigt** markierst du Reisen, die schon stattgefunden haben. Klicke dann auf **Hinzufügen**.
3. **Reisen ansehen:** Die Liste zeigt deine eigenen und alle öffentlichen Reisen, sortiert nach Datum, die älteste zuerst. Bei öffentlichen Reisen steht dahinter, von wem sie sind.
4. **Filtern:** Mit **Sichtbarkeit** (privat oder öffentlich), **Status** (geplant oder erledigt) und dem Zeitraum **Von** und **Bis** grenzt du die Liste ein. Beim Zeitraum erscheinen alle Reisen, die ihn berühren.
5. **Löschen:** Eigene Reisen löschst du mit **Löschen** und bestätigst die Rückfrage. Öffentliche Reisen anderer kannst du nur ansehen.
6. **Abmelden:** Oben rechts über **Logout**.

## Technik

- Vue 3 mit Composition API (`<script setup>`) und TypeScript, gebaut mit Vite
- Bootstrap 5 als CSS-Bibliothek, eigene Farbpalette „Sonnenuntergang“ in `src/assets/main.css`
- axios für die Anfragen ans Backend
- Okta für den Login (`@okta/okta-vue`, `@okta/okta-auth-js`)
- Vitest und Vue Test Utils für die Tests

Login und Rechte, zum Beispiel wer welche Reise löschen darf, prüft das Frontend.

### Aufbau

| Datei                             | Aufgabe                                                  |
| --------------------------------- | -------------------------------------------------------- |
| `src/App.vue`                     | Navigationsleiste mit Login-Status und Logout            |
| `src/components/DynamicForm.vue`  | lädt, speichert, löscht, filtert und sortiert die Reisen |
| `src/components/TravelForm.vue`   | Formular „Neue Reise“                                    |
| `src/components/TravelFilter.vue` | Filter nach Sichtbarkeit, Status und Zeitraum            |
| `src/components/TravelCard.vue`   | Anzeige einer Reise                                      |
| `src/datum.ts`                    | Umrechnen und Vergleichen von Daten im Format TT.MM.JJJJ |
| `src/okta.ts`                     | Verbindung zu Okta                                       |
| `src/router/index.ts`             | Seiten und Login-Pflicht für die Startseite              |

## Lokal starten

Voraussetzungen: Node.js 24 (ab 24.12) oder 22 (ab 22.18) und ein laufendes Backend auf `http://localhost:8080`, siehe [README des Backends](https://github.com/edanurakgun/webtechnologien-backend#lokal-starten).

```sh
npm install
npm run dev
```

Die App läuft dann auf http://localhost:5173. Den Port bitte nicht ändern: Nur diese Adresse ist bei Okta und im Backend (CORS) freigegeben.

Die Adresse des Backends steht in der Umgebungsvariable `VITE_BACKEND_BASE_URL`: lokal in `.env.development`, auf Render in den Einstellungen des Frontends.

## Tests

```sh
npm run test:unit -- --run
```

Ohne `-- --run` laufen die Tests bei jeder Änderung am Code automatisch neu, beenden mit `q`.

Die Tests laufen außerdem bei jedem Push auf `main` automatisch auf GitHub (`.github/workflows/npm.yml`), zusammen mit Typprüfung und Build.

Weitere Befehle:

- `npm run build`: Typprüfung und Build für die Veröffentlichung
- `npm run lint`: Code mit ESLint und oxlint prüfen und, wo möglich, automatisch korrigieren
