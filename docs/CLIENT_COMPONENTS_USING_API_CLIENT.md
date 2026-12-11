# Componente client care folosesc `apiClient`

Inventar al fișierelor care importă sau apelează `apiClient` din componente client. Lista reflectă codul găsit în `src/` la 11 decembrie 2026.

`src/lib/api-client.ts` începe cu directiva `"use server"`. Când o componentă client importă și apelează `apiClient`, funcția este invocată ca Server Action; cererea HTTP din `apiClient` se execută pe server.

## Import direct în fișiere cu `"use client"`

### XForm

- `src/components/XForm/form-multiselect.tsx` — caută opțiuni prin `searchUrl`.
- `src/components/XForm/XFormOld.tsx` — implementarea veche XForm; include încă apeluri directe.

### Dashboard și componente comune

- `src/components/FilterableTable/DeleteActionBtn.tsx` — șterge o înregistrare.
- `src/components/EvaluationRules/EvaluationRulesForm.tsx`
- `src/components/ui/DynamicMatrix.tsx`
- `src/components/sections/Header/components/useBrokerShortList.ts` — încarcă lista scurtă de brokeri.

### ChallengeMatrix

- `src/components/ChallengeMatrix/CategoriesContainer.tsx`
- `src/components/ChallengeMatrix/ChallengeTabForm.tsx`
- `src/components/ChallengeMatrix/AmountsContainer.tsx`
- `src/components/ChallengeMatrix/ChallengeMatrixController.tsx`
- `src/components/ChallengeMatrix/StaticMatrixOld.tsx` — implementare veche.
- `src/components/ChallengeMatrix/StepsContainer.tsx`

### Profilul brokerului

- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_Contests/Contests.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_AccountLinks/AccountCompanies.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_AccountLinks/Accounts.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_Companies/Companies.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_Companies/CompanyRegulators.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_ReferalsAndNotes/ReferalLinksAndNotes.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_Promotions/Promotions.tsx`
- `src/app/[locale]/(dashboard)/control-panel/[brokerId]/broker-profile/[...optionCategory]/_EvaluationSteps/EvaluationSteps.tsx`

## Apeluri din module folosite de componente client

Aceste fișiere nu au neapărat directiva `"use client"` proprie, dar sunt importate de componente client și folosesc `apiClient`:

- `src/components/XForm/submitHandler.ts` — folosit de `XForm.tsx` la salvarea formularului.
- `src/components/FilterableTable/ToggleActiveBtn.tsx` — inclus în tabelul client `FilterableTable.tsx`.

## Acțiuni server folosite de componente client

Aceste module exportă Server Actions care apelează `apiClient` pe server:

- `src/components/XForm/actions.ts` — obține configurația formularului și datele itemului pentru XForm.
- `src/components/ChallengeMatrix/matrix-actions.ts` — acțiuni pentru ChallengeMatrix.
- `src/lib/newsletter-actions.ts` — acțiunea `subscribeToNewsletter`, apelată din `NewsletterSignupForm.tsx`.
- `src/app/[locale]/(site)/forex-brokers/forex-rebates/[brokerSlug]/submitBrokerRebate.ts` — acțiunea `submitBrokerRebate`, apelată din hookul client `useBrokerRebateForm.ts`.

## Notă despre `server-only`

Adăugarea `import "server-only"` în `src/lib/api-client.ts` ar afecta importurile directe din componentele client enumerate mai sus. Pentru a marca implementarea internă ca server-only, apelurile client trebuie mai întâi mutate în Server Actions dedicate, iar componentele client trebuie să importe acele acțiuni.
