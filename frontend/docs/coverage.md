# Vitest Test Coverage – Full Workflow

Dette er steg-for-steg hvordan du setter opp og kjører test coverage i frontend-prosjektet med Vitest.

---

## Kommandoer i rekkefølge

```bash
# 1. Gå til frontend-mappen
cd frontend

# 2. Installer coverage-verktøy
npm install -D @vitest/coverage-v8

# 3. Kjør Vitest med coverage direkte (grunnleggende)
npm exec vitest run --coverage

# 4. Kjør coverage via npm-script (anbefalt for prosentvis oversikt)
npm run test:coverage
