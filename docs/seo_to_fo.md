# Verificare SEO / CLS

## Context

Raportul primit indică un CLS de **0,425** și descrie o încărcare în mai multe etape: apare loaderul cu logo, apoi conținutul, iar logo-ul din header apare ulterior. Am făcut o inspecție statică a codului, fără modificări și fără să reproduc măsurătoarea în browser. Prin urmare, cauzele de mai jos sunt indicii din cod, nu atribuirea numerică a scorului.

## Ce am găsit

### 1. Headerul este ascuns la primul render

`src/components/sections/Header/index.tsx` folosește `useMounted()` și returnează `null` până rulează efectul din client. Headerul sticky este introdus ulterior, după ce pagina a început să fie afișată, și poate deplasa conținutul de sub el.

Logo-ul din `src/components/ui/Logo.tsx` are aceeași condiție de montare. Imaginile au `width` și `height`, deci spațiul lor este definit odată ce componenta există; însă linkul și imaginile nu sunt randate deloc la primul render. Logo-ul este și `loading="lazy"`, deși apare în partea de sus a paginii.

Meniul desktop și unele controale din header au propriile condiții `useMounted()`. Astfel, headerul poate apărea în mai multe etape.

### 2. Conținutul Hero este ascuns la primul render

`src/components/Hero/Content.tsx` returnează `null` până la montare. Pagina de start (`src/app/[locale]/(site)/page.tsx`) folosește `<Hero />` înaintea secțiunilor următoare. Când Hero-ul este introdus după hidratare, conținutul de sub el își schimbă poziția. Acesta este un candidat important pentru deplasările observate.

Animația Lottie se încarcă separat după montare. Fiind decorativă și poziționată absolut în Hero, merită investigată separat; conținutul esențial al Hero-ului nu ar trebui să depindă de încărcarea animației.

### 3. Alte secțiuni apar doar după montare

- `src/components/InfiniteImageScroll.tsx` ascunde caruselele de parteneri și metode de plată până la montare.
- `src/components/AnimatedTestimonials.tsx` ascunde întreaga secțiune până la montare.

Acestea pot produce deplasări suplimentare, în special când sunt în zona vizibilă sau aproape de ea.

### 4. Fallback-ul Suspense ocupă tot ecranul

`src/app/[locale]/(site)/layout.tsx` folosește `LogoLayoutSkeleton` ca fallback. În `src/components/LogoLayoutSkeleton.tsx`, containerul are `h-svh` și centrează loaderul pe tot ecranul. Fallback-ul explică loaderul observat înaintea paginii. Codul singur nu confirmă că el produce scorul CLS raportat; acest lucru trebuie verificat în raportul de performanță, cu elementele care s-au deplasat.

### 5. Fontul poate contribui secundar

Satoshi este declarat cu `next/font/local` în `src/lib/fonts.ts`, aplicat din layout-ul rădăcină, dar are `preload: false`. Dacă fontul ajunge târziu, unele texte se pot rearanja la schimbarea fontului. Este un aspect de măsurat; condițiile de montare de mai sus par candidați mai direcți.

## Ce merită abordat la remediere

1. Randarea structurii headerului și a conținutului principal Hero de la primul render. Păstrarea condițiilor de montare pentru comportamente strict client-side, precum meniuri interactive sau animații.
2. Păstrarea unor dimensiuni stabile pentru header, logo și secțiunile care au nevoie de fallback.
3. Decizia dacă loaderul pe tot ecranul rămâne sau este înlocuit cu un fallback care rezervă spațiul structurii paginii. Nu este necesară eliminarea lui fără măsurători.
4. Verificarea preîncărcării fontului Satoshi și a momentului în care se schimbă geometria textului.
5. Repetarea măsurătorii CLS într-un raport de browser/Lighthouse cu atribuirea elementelor deplasate, pentru a confirma contribuția fiecărei cauze.

## Starea verificării

Inspecție statică a codului. Nu s-au modificat componentele aplicației și nu s-a reprodus scorul **0,425**. Cauzele sunt prioritizate după structura găsită în cod, nu după o măsurare pe elemente.
