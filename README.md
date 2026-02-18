# Dokumentasjon - Studentkjøkkenet 2.0 (gr64)

## Oversikt

Dette er en webapplikasjon for deling av oppskrifter, bygget med React, Firebase og TypeScript.

## Teknologier

### Frontend
- **React** - UI-rammeverk
- **TypeScript** - Type-sikkerhet
- **Vite** - Build-tool og dev-server
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI-komponenter
- **React Router** - Navigasjon

### Backend
- **Firebase Authentication** - Brukerautentisering
- **Cloud Firestore** - Database for oppskrifter og brukerdata
- **Firebase Storage** - Lagring av bilder

## Arkitektur

### Mappestruktur
frontend/src/
├── components/      # Gjenbrukbare UI-komponenter (shadcn/ui)
├── contexts/        # React Context (AuthContext)
├── features/        # Funksjonsspesifikke komponenter
├── hooks/           # Custom React hooks
├── lib/             # Konfigurasjon og hjelpefunksjoner
└── pages/           # Sidekomponenter


### Viktige konsepter

#### Autentisering
- **AuthContext** holder global autentiseringstilstand
- **ProtectedRoute** beskytter sider som krever innlogging
- Firebase Authentication håndterer pålogging/registrering

#### State Management
- React Context for global state (autentisering)
- Custom hooks for datahenting (useRecipes, useCreateRecipe)
- Lokale state for komponentspesifikk logikk

#### Data Flow
1. Komponenter bruker custom hooks for å hente data
2. Hooks kommuniserer med Firebase Firestore
3. Data caches og oppdateres ved endringer
4. UI oppdateres automatisk ved state-endringer

### Installasjon

```bash
cd frontend
npm install
npm run dev
```
## KI-deklarasjon

Vi har brukt GitHub Copilot som et hjelpeverktøy i utviklingen av denne applikasjonen for kodegenerering, debugging og dokumentasjon. All AI-generert kode er gjennomgått og forstått av teamet før implementering.
