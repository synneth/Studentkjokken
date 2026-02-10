# gr64

## Filer

### AuthContext.tsx

"Hjernen" for autentisering.

- Holder styr på om bruker er innlogget eller ikke i hele appen
- Lytter på Firebase for endringer i innloggingsstatus
- Gir funksjoner for å logge inn/ut

AuthProvider wrapper hele appen, så alle komponenter kan bruke useAuth() hook for å få tilgang til brukerinfo.

### ProtectedRoute.tsx

"Dørvakt" for beskyttede sider

- Sjekker om bruker er innlogget før den viser siden
- Hvis ikke innlogget -> sender til "/" (login-siden)
- Hvis innlogget -> viser siden
