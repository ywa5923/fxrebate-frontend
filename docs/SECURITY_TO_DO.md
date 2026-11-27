# FXRebate — SECURITY_TO_DO

Actualizat: 25 noiembrie 2026

Mediu: frontend Next.js / Vinext pe Cloudflare Workers; backend Laravel, Nginx, PHP-FPM și MySQL pe VPS. Aplicația este în testare, dar API-ul este public.

## P0 — Autentificare și secrete

- [ ] Separă `src/lib/auth-actions.ts` (`'use server'`) de `src/lib/auth-server.ts` (`import 'server-only'`).
- [ ] Mută `getBearerToken`, `setAuthCookie`, `clearAuthCookies`, `getLoggedInUserData`, `isAuthenticated`, `isSuperAdmin` în modulul intern; verifică și `getBrokerInfo` și importurile existente.
- [ ] Păstrează ca acțiuni publice doar funcțiile necesare, precum `authenticateWithMagicLink`, `requestMagicLink`, `logoutUser`; verifică autentificarea și autorizarea fiecărei acțiuni expuse.
- [ ] Verifică dacă buildul expune funcții interne drept Server Actions; nu permite returnarea bearer tokenului către client.
- [ ] Elimină logarea fragmentelor de token din `authenticateWithMagicLink` și `setAuthCookie`.
- [ ] Elimină logarea permisiunilor, datelor complete ale utilizatorului, răspunsurilor sensibile și stack trace-urilor inutile; verifică destinația loggerului.
- [ ] Activează `secure` pentru `bearer_token` și `user_data` pe HTTPS; verifică NODE_ENV în Vinext și funcționarea locală.
- [ ] Păstrează `httpOnly: true` pentru `bearer_token`, `sameSite: 'lax'`, `path: '/'`.
- [ ] Verifică utilizările `user_data`; dacă este posibil, activează HttpOnly sau elimină cookie-ul. Nu utiliza datele sale pentru autorizare.
- [ ] Verifică expirarea tokenului Sanctum în raport cu durata cookie-ului (7 zile).
- [ ] Implementează/verifică revocarea tokenului Sanctum la logout, nu doar ștergerea cookie-urilor.
- [ ] Verifică tokenurile Magic Link: expirare, utilizare unică, rate limiting, răspunsuri care nu permit enumerarea conturilor.
- [ ] Verifică autorizarea Laravel pentru fiecare resursă și broker; nu te baza pe verificările UI.
- [ ] Rotește secretele/tokenurile expuse anterior și verifică istoricul Git; nu include secrete în repository sau loguri.

## P1 — Laravel și VPS

- [ ] Confirmă `APP_DEBUG=false` în configurația efectivă; API-ul este public chiar în testare.
- [ ] Confirmă `APP_URL=https://api.fxrebate.eu` și corectează prefixul duplicat din `FRONTEND_URL`, dacă nu a fost deja corectat.
- [ ] Verifică dependențele de APP_ENV înainte de trecerea la staging/production.
- [ ] Verifică `SANCTUM_STATEFUL_DOMAINS` și CORS; păstrează numai originile necesare, în funcție de fluxul real de autentificare.
- [ ] Verifică portul MySQL 5307; dacă nu este necesar extern, elimină publicarea sau limitează la 127.0.0.1 și verifică firewallul.
- [ ] Verifică porturile publice și accesul SSH; actualizări de securitate și backupuri cu restaurare testată.
- [ ] Verifică rate limiting Laravel/Nginx, inclusiv Magic Link; nu activa limite pe IP înainte de a înțelege IP-urile Workerului și proxy-urile de încredere.
- [ ] Evaluează HSTS după stabilizarea HTTPS; nu activa includeSubDomains/preload fără verificarea tuturor subdomeniilor.
- [ ] Verifică dimensiunea logurilor, accesul la fișiere și absența secretelor din loguri.
- [ ] Păstrează configurațiile Docker/Nginx de producție într-un loc versionat fără secrete; separă-le de configurația locală.
- [ ] Verifică queue/scheduler după schimbările de configurație; repornește workerii de lungă durată dacă este necesar.

## P1 — Cloudflare și cache

- [ ] Verifică că Response Store nu cachează răspunsuri private, pagini autentificate, tokenuri, cookie-uri sau Server Actions sensibile.
- [ ] Verifică separarea cache-ului pe limbă, zonă și filtre, precum și invalidarea cache-ului.
- [ ] Verifică protecția endpointurilor de revalidare și stocarea secretelor în bindings, nu în variabile publice.
- [ ] Verifică accesul și permisiunile R2; aplică privilegiul minim.
- [ ] Verifică securitatea logurilor Worker și lipsa datelor de autentificare din acestea.
- [ ] La migrarea domeniului principal, verifică DNS, TLS, email, URL-uri de autentificare și cookie-uri.

## Teste după refactorizare

- [ ] Login Magic Link local și pe Worker, refresh, acces la control panel, logout și expirare.
- [ ] Verifică în DevTools atributele cookie-urilor fără a copia valorile tokenurilor.
- [ ] Verifică accesul neautentificat și accesul între conturi/brokeri diferiți.
- [ ] Verifică că tokenul nu apare în răspunsurile Server Actions sau loguri.
- [ ] Rulează buildul Vinext, testele și deploy-ul; verifică logurile după deploy.

## Finalizate / confirmate

- [x] HTTPS pentru api.fxrebate.eu cu Let's Encrypt.
- [x] Reînnoire automată Certbot și deploy hook pentru reload Nginx; dry-run reușit.
- [x] Redirect HTTP → HTTPS (308) și excepție ACME HTTP-01 testate.
- [x] Quick Tunnel temporar eliminat.
- [x] Configurație Laravel sesiuni confirmată: domain=null, secure=true, http_only=true, same_site=lax, database, 120 minute.
- [x] Logging Laravel confirmat: daily, debug, 14 zile.
- [x] Autentificare Magic Link funcțională înainte de refactorizare.

## Primul pas de lucru

```bash
grep -rn 'auth-actions' src/
grep -rn 'user_data' src/
```

Analizează importurile înainte de mutarea funcțiilor. Lista este un plan de remediere, nu un audit complet; punctele nebifate sunt de verificat sau implementat, nu vulnerabilități confirmate în toate cazurile.
