# FXRebate --- Migrarea Next.js către Cloudflare Workers cu Vinext

Documentație tehnică • 25 noiembrie 2026 • Branch: `cloudflare-vinext`

## 1. Obiectiv și arhitectură

Frontendul Next.js este mutat de pe VPS în Cloudflare Workers, fără rescrierea aplicației. Laravel, MySQL și Nginx rămân pe VPS. Vinext adaptează aplicația Next.js la Vite și runtime-ul Workers. Nu este un server Node.js standalone.

``` mermaid
flowchart LR
    B[Browser] --> W[FXRebate frontend Worker]
    W --> T[Cloudflare Tunnel HTTPS]
    T --> N[Nginx VPS]
    N --> L[Laravel PHP-FPM]
    L --> M[(MySQL)]
    W --> S[Response Store Worker]
    S --> D[(Durable Object SQLite)]
    S --> R[(R2 cache bodies)]
    W --> A[(R2 assets existent)]
```

  ---------------------------------------------------------------------------------------------------
  Componentă                          Configurație
  ----------------------------------- ---------------------------------------------------------------
  Frontend                            https://fxrebate-frontend.office-b11.workers.dev

  API temporar                        https://jeffrey-venice-roads-comment.trycloudflare.com/api/v1

  VPS                                 141.98.155.230

  Worker principal                    `fxrebate-frontend`

  Worker cache                        `fxrebate-response-store`

  Bucket cache                        `fxrebate-response-store-cache-bodies`

  Bucket assets existent              `fxrebate` (alt cont Cloudflare)

  Cont deployment                     ID `b114de8e86f4343e7d19abd39a844cdb`
  ---------------------------------------------------------------------------------------------------

**Limitare:** API-ul folosește Quick Tunnel, fără adresă stabilă sau SLA. Configurația actuală este pentru testare, nu pentru producție definitivă.

## 2. Fluxul zilnic de lucru

Din directorul `frontend`:

``` bash
pnpm dev:vinext
pnpm build:vinext
pnpm deploy:vinext
```

Prima comandă pornește dezvoltarea locală, a doua compilează aplicația, a treia publică build-ul deja generat. Nu este necesar să redeployăm Response Store la fiecare modificare de frontend.

Loguri live:

``` bash
pnpm dlx wrangler tail fxrebate-frontend
```

## 3. Pregătirea VPS-ului

În `/var/www/fxrebate`, serviciul Next.js a fost eliminat din Docker Compose, împreună cu dependența Nginx de acesta. Laravel PHP-FPM, MySQL și Nginx au rămas active.

``` bash
cd /var/www/fxrebate
docker compose up -d --remove-orphans
docker compose ps
docker compose exec laravel php artisan migrate:status
```

Ultima comandă este o verificare recomandată, nu o verificare confirmată în sesiune. Nu utiliza `docker compose down -v`: ar putea elimina volumul bazei de date.

MySQL folosește volumul existent `db_data`. Portul publicat 5307 ar trebui restricționat la `127.0.0.1:5307:3306` dacă accesul extern nu este necesar. Au apărut avertismente privind variabilele DB_PASSWORD și MYSQL_ROOT_PASSWORD; valorile originale au fost restaurate în Compose. Verificarea finală a persistenței DB rămâne recomandată. Nu publica parolele în Git.

Configurație Nginx minimală orientativă (nu reprezintă o copie verificată a fișierului final):

``` nginx
server {
    listen 80 default_server;
    server_name _;
    root /var/www/html/public;
    index index.php;
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    location = /index.php {
        internal;
        include fastcgi_params;
        fastcgi_pass laravel:9000;
        fastcgi_param SCRIPT_FILENAME $document_root/index.php;
    }
    location ~ /\.(?!well-known) { deny all; }
}
```

## 4. Instalarea Vinext

``` bash
git status
pnpm dlx vinext check
pnpm dlx vinext@1.4.6 init
pnpm approve-builds
pnpm install
```

Rezultatul verificării: compatibilitate raportată 94%, 30 suportate, 2 parțiale, 1 problemă. Importurile Next.js și bibliotecile uzuale au trecut verificarea. `cacheComponents` și imaginile necesită atenție; `__dirname`/`__filename` în eslint.config.mjs a fost semnalat, fără dovadă că afectează runtime-ul.

Alegeri la init: Cloudflare, caching activ, Workers Response Store prin service binding separat, Cloudflare Images, fără prerender automat și fără pre-warm. Au fost generate `vite.config.ts` și `cloudflare.config.ts`, actualizate package.json, lockfile și gitignore. React/React DOM au trecut de la 19.2.4 la 19.3.1. Versiuni observate: Vinext 1.4.6, Vite 8.3.0, cf 1.0.0-rc.4, Wrangler 4.167.0, Cloudflare Vite plugin 2.0.0-rc.4.

În `pnpm-workspace.yaml` au fost aprobate build scripts pentru `sharp` și `workerd`. La instalarea Wrangler au fost aprobate și esbuild/workerd. Workerd este runtime-ul local Workers, nu un server Next.js.

## 5. Configurația Vite

``` ts
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { responseStoreServiceBinding } from "./cloudflare.config";
import { responseStoreAdapter } from "@vinext/cloudflare/cache/response-store-adapter";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";

export default defineConfig({
  plugins: [
    vinext({ cache: responseStoreAdapter(), images: { optimizer: imagesOptimizer() } }),
    cloudflare({
      auxiliaryWorkers: [{ config: responseStoreServiceBinding }],
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
    }),
  ],
});
```

Vite compilează mediile RSC, SSR și client, plus workerul auxiliar. Au rămas avertismente despre sourcemaps, importuri dinamice și eval în lottie-web. Build-ul a reușit, dar nu toate comportamentele runtime au fost testate. Pentru typecheck standalone, initializerul a recomandat includerea `.cloudflare/types` în tsconfig și `cf workers types`; aplicarea nu este confirmată.

## 6. Corectarea build-ului standalone

Primul build a eșuat la `emitStandaloneOutput`: `No build output found .../dist`. Cauza tratată a fost `output: "standalone"` din next.config.ts, destinat deploymentului Node.js.

``` ts
output: process.env.VINEXT_BUILD === "true" ? undefined : "standalone",
```

Păstrăm astfel compatibilitatea cu build-ul Next.js clasic și dezactivăm standalone pentru Vinext. Build-ul ulterior a reușit. Configurația existentă `cacheComponents: true` nu a fost eliminată, dar compatibilitatea sa completă nu este demonstrată.

## 7. Configurația Cloudflare

`cloudflare.config.ts` (reconstituită din configurația discutată, cu URL-ul nou):

``` ts
import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersResponseStoreServiceBindingConfig } from "@vinext/cloudflare/cache/config";

const responseStore = await createWorkersResponseStoreServiceBindingConfig({
  worker: { name: "fxrebate-response-store", compatibilityDate: "2026-11-25" },
  bucket: "fxrebate-response-store-cache-bodies",
});
export const responseStoreServiceBinding = responseStore.serviceBindingWorker;

export default defineConfig({
  worker: defineWorker({
    ...responseStore.applicationWorker,
    name: "fxrebate-frontend",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-25",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...responseStore.applicationWorker.env,
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      NEXT_PUBLIC_API_URL: bindings.text("https://jeffrey-venice-roads-comment.trycloudflare.com/api/v1"),
      NEXT_PUBLIC_BASE_URL: bindings.text("https://fxrebate-frontend.office-b11.workers.dev"),
      CLOUDFLARE_R2_ENDPOINT: bindings.text("https://ea8d2289dfa7abbf5625cd3ab0cb3620.r2.cloudflarestorage.com"),
      CLOUDFLARE_R2_BUCKET: bindings.text("fxrebate"),
      CLOUDFLARE_R2_PUBLIC_URL: bindings.text("https://pub-3cbdb33cc7ba41f996c3316b5dd20bbc.r2.dev"),
      CLOUDFLARE_R2_ACCESS_KEY_ID: bindings.secret(),
      CLOUDFLARE_R2_SECRET_ACCESS_KEY: bindings.secret(),
      REVALIDATE_SECRET: bindings.secret(),
    },
  }),
});
```

`nodejs_compat` activează compatibilitatea Node în Workers; data de compatibilitate este relevantă pentru comportamentul `process.env`. Valorile text sunt configurație runtime, iar secret bindings nu conțin valorile secretelor în sursă. ASSETS servește resurse statice, IMAGES oferă integrarea de optimizare imagini. Service binding permite apelarea workerului cache fără URL public.

## 8. Variabile de mediu și scripturi

Problema observată: deși `.env.production` și bindings erau configurate, bundle-ul conținea fallback-ul `http://localhost:8080/api/v1`. Cauza exactă din loader nu a fost demonstrată. Soluția verificată a fost încărcarea explicită prin Node înainte de Vite.

`.env.production`:

``` dotenv
NEXT_PUBLIC_BASE_URL=https://fxrebate-frontend.office-b11.workers.dev
NEXT_PUBLIC_API_URL=https://jeffrey-venice-roads-comment.trycloudflare.com/api/v1
```

Scripturi finale discutate (build verificat; deployment prin alias propus, deploymentul echivalent direct a funcționat):

``` json
{
  "dev:vinext": "vite dev --port 3001",
  "build:vinext": "VINEXT_BUILD=true node --env-file=.env.production ./node_modules/vite/bin/vite.js build",
  "deploy:vinext": "cf deploy --prebuilt --mode production --secrets-file .env.secrets",
  "deploy:response-store": "cf deploy --prebuilt --mode production --worker fxrebate-response-store"
}
```

Acesta este un fragment de package.json, nu înlocui întregul fișier. Scriptul Node necesită o versiune cu suport `--env-file` (Node 20.6+). Variabilele deja exportate în shell au prioritate.

### Development local --- propunere încă netestată

`.env.development`:

``` dotenv
NEXT_PUBLIC_BASE_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

Portul 8080 presupune că Laravel local ascultă acolo. Script propus:

``` json
"dev:vinext": "node --env-file=.env.development ./node_modules/vite/bin/vite.js dev --port 3001"
```

Vite încarcă în general `.env`, `.env.local`, `.env.[mode]`, `.env.[mode].local`, în această ordine crescătoare a priorității. Totuși expunerea în `process.env` și runtime-ul Workerd nu sunt identice cu `import.meta.env`; de aceea verificăm efectiv bundle-ul și requesturile. Nu presupunem că secretele locale sunt automat bindings Workerd. Eliminarea `NODE_ENV=production` din fișierele comune a fost recomandată, nu confirmată.

În `src/constants.ts` API-ul este ales prin `process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"`. `LARAVEL_API_URL` nu a fost găsit în sursele inspectate. Variabilele NEXT_PUBLIC sunt publice și pot fi incluse la build; nu pune secrete în ele. MapTiler și variabilele de logging trebuie verificate separat.

## 9. Secrete

``` bash
touch .env.secrets
chmod 600 .env.secrets
# Adaugă .env.secrets în .gitignore
nano .env.secrets
git check-ignore .env .env.local .env.production .env.secrets
```

Conținut orientativ, fără valori reale:

``` dotenv
CLOUDFLARE_R2_ACCESS_KEY_ID=<valoare>
CLOUDFLARE_R2_SECRET_ACCESS_KEY=<valoare>
REVALIDATE_SECRET=<valoare>
```

IPREGISTRY_API_KEY nu era disponibil, astfel bindingul a fost eliminat. JWT_SECRET și SUPER_ADMIN_EMAIL/NAME nu au fost găsite în scanarea directă `process.env` din src; verifică utilizările indirecte înainte de eliminare definitivă. Fișierele .env, .env.local, .env.production au fost confirmate ignorate de Git; verifică și .env.secrets. Ignorarea nu șterge istoricul Git.

`cf deploy --secrets-file` încarcă valorile la deployment; declarațiile `bindings.secret()` definesc tipul bindingului. Nu include secrete în bundle sau documentație. CLI poate expanda `$VAR` în dotenv; pentru valori cu dolari literali folosește escaping sau JSON conform help-ului CLI. Rotește credențialele expuse anterior. Disponibilitatea efectivă a tuturor secretelor în runtime nu este încă testată.

## 10. Autentificarea CLI și R2

Wrangler și noul CLI `cf` au avut autentificări separate:

``` bash
pnpm dlx wrangler logout
pnpm dlx wrangler login
pnpm dlx wrangler whoami
pnpm exec cf auth login
pnpm exec cf auth whoami
```

Ambele au fost autentificate în contul de deployment. Nu copia tokenurile OAuth în documentație.

``` bash
pnpm dlx wrangler r2 bucket list
pnpm dlx wrangler r2 bucket create fxrebate-response-store-cache-bodies
```

Bucketul nou a fost creat cu succes. Bucketul de assets existent este în alt cont și folosește acces S3 prin credențiale. Bucketul cache este accesat prin binding nativ, fără chei S3 suplimentare.

## 11. Response Store și deployment inițial

``` bash
pnpm build:vinext
ls -la .cloudflare/output/v1/workers/
grep -nE '"(name|bucket_name|service)"' .cloudflare/output/v1/workers/*/worker.config.json
pnpm run deploy:response-store
pnpm exec cf deploy --prebuilt --mode production --secrets-file .env.secrets
```

Response Store a fost publicat cu succes; mesajul `No targets deployed` este normal pentru workerul intern fără workers.dev și preview URLs. Folosește Durable Object SQLite pentru metadata și R2 pentru corpuri cache. Nu presupunem că orice pagină este cache-uită. Datele private și autentificate trebuie excluse. Verificarea hit/miss, invalidare, TTL și revalidare rămâne necesară. În configul generat s-au observat denumiri diferite pentru exporturile service binding; deploymentul a reușit, dar funcționarea cache-ului trebuie verificată.

Inspectarea build-ului:

``` bash
python3 -m json.tool .cloudflare/output/v1/workers/default/worker.config.json
# Verifică URL-ul compilat, nu doar bindingul runtime:
grep -RloF 'https://jeffrey-venice-roads-comment.trycloudflare.com/api/v1' \
  .cloudflare/output/v1/workers/default/bundle/ --include='*.js' | head -10
```

Ultima verificare a returnat un fișier RSC JavaScript: URL-ul nou este inclus în bundle fără export manual la fiecare build.

## 12. Cloudflare Tunnel

Workerul a primit 403 la accesul direct prin IP, deși curl local primea JSON. Nginx nu înregistra requesturile Worker. Restricția accesului direct la IP a fost o explicație probabilă, nu o cauză demonstrată exhaustiv. Quick Tunnel HTTPS a rezolvat conectivitatea observată.

Inițial tunelul a rulat interactiv cu `docker run --rm -it`. Apoi a fost oprit și recreat în background:

``` bash
docker run -d \
  --name fxrebate-tunnel \
  --restart unless-stopped \
  --network host \
  cloudflare/cloudflared:latest \
  tunnel --no-autoupdate --url http://127.0.0.1:80

docker logs fxrebate-tunnel
docker ps --filter name=fxrebate-tunnel
```

Conexiunea QUIC a fost înregistrată cu succes, toate pre-checks PASS. Avertismentele ICMP și UDP buffer nu au blocat conexiunea HTTP. `--network host` permite accesul la Nginx pe portul 80 al VPS. Containerul este independent de Compose și rămâne activ după închiderea SSH. Politica restart îl repornește, dar **nu păstrează garantat URL-ul Quick Tunnel**.

Dacă URL-ul se schimbă, actualizează `.env.production` și bindingul NEXT_PUBLIC_API_URL din cloudflare.config.ts, apoi build și deploy. Pentru producție: domeniu propriu, named tunnel cu hostname stabil sau endpoint HTTPS direct securizat. Restricționează accesul direct la origin după validarea arhitecturii definitive.

## 13. Probleme rezolvate în aplicație

### Lottie

Fetch-urile top-level către localhost:3000 au primit HTML în loc de JSON când Vite rula pe 3001. Apoi dynamic import a produs o eroare React lazy cu obiect în loc de componentă. Soluția:

``` tsx
const Lottie = dynamic(() => import('lottie-react').then(mod => mod.default), { ssr: false });
```

Fișierele dark/light au aproximativ 2.1 MB și 352 KB. În loc de import direct sau fetch server-side la inițializarea modulului, componenta încarcă doar tema curentă în browser:

``` tsx
const [animationData, setAnimationData] = useState<object | null>(null);
useEffect(() => {
  if (!mounted || !resolvedTheme) return;
  const controller = new AbortController();
  const theme = resolvedTheme === 'dark' ? 'dark' : 'light';
  fetch(`/assets/lottie/FX-Hero-${theme}-graphic.json`, { signal: controller.signal })
    .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
    .then(setAnimationData)
    .catch(error => { if (error.name !== 'AbortError') console.error(error); });
  return () => controller.abort();
}, [mounted, resolvedTheme]);
```

Ambele instanțe mobile/desktop folosesc `animationData` și se afișează condiționat. Funcționarea locală a fost confirmată; optimizarea suplimentară la o singură instanță și schimbarea temei trebuie testate.

### Traduceri

După rezolvarea tunelului, eroarea `No valid translations found for layout (footer)` provenea din datele lipsă. Utilizatorul a încărcat traducerile și pagina a început să funcționeze.

### Magic Link

Frontendul trimite emailul prin Server Action către `/login-with-email`; Laravel generează linkul. Inițial linkul indica localhost:3000, apoi ruta `/en/verify-token` era duplicată. Configurația backend trebuie să conțină numai originea frontendului, fără rută (numele exact al variabilei trebuie verificat în Laravel):

``` dotenv
FRONTEND_URL=https://fxrebate-frontend.office-b11.workers.dev
```

``` bash
grep -Rn 'verify-token' backend/app backend/config backend/routes backend/resources
docker compose exec laravel php artisan config:clear
```

Linkul corect are forma `/en/verify-token?token=...`. Frontendul verifică tokenul prin POST `/magic-link/verify` și setează cookie-ul bearer_token HttpOnly, plus user_data. Loginul a părut funcțional; persistența după refresh nu a fost confirmată explicit. Activează Secure în producție, elimină fragmentele tokenurilor din loguri, nu reutiliza magic links expuse și verifică domeniul cookie-urilor Laravel (în test a apărut localhost). Nu autoriza operațiuni pe baza cookie-ului user_data modificabil de client.

## 14. Performanță măsurată

Test efectuat de utilizator din calculatorul local, cinci requesturi curl consecutive, toate HTTP 200:

  Request     TTFB (ms)   Total (ms)    Bytes
  --------- ----------- ------------ --------
  1             129.750      483.218   149357
  2             248.900      391.999   149116
  3              99.459      233.773   149357
  4             104.167      186.533   148563
  5             103.556      189.125   149116
  Medie         137.166      296.930   149102

``` bash
for i in 1 2 3 4 5; do
  curl -o /dev/null -sS -w 'HTTP: %{http_code} | TTFB: %{time_starttransfer}s | Total: %{time_total}s | Size: %{size_download} bytes\n' \
    https://fxrebate-frontend.office-b11.workers.dev/en
done
```

TTFB bun pentru eșantionul măsurat. Nu dovedește cache hit sau viteza percepută în browser. Următorul test: Chrome DevTools Network, Disable cache, No throttling, hard refresh; măsoară transferul JS, imagini, Lottie, DOMContentLoaded, Load, LCP și hidratarea. Compară separat latența API-ului. Nu există încă măsurători Lighthouse confirmate.

## 15. Checklist și rollback

-   [x] Vinext init și build Cloudflare reușit.
-   [x] Worker principal și Response Store publicate.
-   [x] Bucket cache creat și bindings generate.
-   [x] API prin Quick Tunnel, traduceri și homepage HTTP 200.
-   [x] Quick Tunnel în background și build cu env explicit automatizat.
-   [x] Magic Link aparent funcțional.
-   [ ] Confirmă scriptul local cu .env.development și secretele Workerd.
-   [ ] Confirmă aliasul deploy:vinext din package.json.
-   [ ] Testează refresh autentificat, logout, permisiuni, filtre, navigare RSC, Suspense, R2 și uploaduri.
-   [ ] Verifică cache hit/miss, invalidarea și izolarea datelor private.
-   [ ] Configurează hostname API permanent și HTTPS; rotește secretele expuse.
-   [ ] Verifică securitatea cookies, loguri și accesul direct la VPS.
-   [ ] Măsoară performanța completă în browser.

Rollback frontend: păstrează commiturile și build-ul stabil; poți reveni la commitul anterior, reconstrui și redeploya cu configurația și URL-ul API actuale. Verifică și opțiunile de rollback ale deploymenturilor Cloudflare în dashboard înainte de utilizare. Pentru revenirea la Next.js pe VPS, restaurează serviciul Next.js și configurația Nginx din Git, verifică env și rulează Compose fără ștergerea volumelor. Aceste proceduri sunt recomandări, nu rollback-uri testate.

Documentul reconstituie pașii din conversație, nu este un audit direct al repository-ului sau al contului Cloudflare. Valorile secrete au fost omise intenționat. Actualizează documentul după testele rămase.
