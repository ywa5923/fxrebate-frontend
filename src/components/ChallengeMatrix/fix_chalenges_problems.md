# Challenge Matrix — probleme și plan de remediere

## Context

Fișiere analizate: `ChallengeMatrixController.tsx`, `StaticMatrix.tsx`, `loadMatrixData.ts`.

Analiza este statică. Nu au fost executate teste și nu au fost inspectate implementările `apiClient`, `createEmptyMatrix`, tipurile complete sau endpointurile Laravel. Păstrăm arhitectura existentă și corectăm întâi problemele funcționale.

## P0 — Integritatea datelor

### 1. Race condition la schimbarea taburilor

- [ ] Împiedică requesturile vechi să suprascrie matricea curentă.

`StaticMatrix` execută `loadHeadersAndData()` la schimbarea selecției. Dacă requestul pentru amount 10.000 se termină după cel pentru 50.000, poate suprascrie datele celui din urmă. Salvarea poate trimite datele vechi cu ID-urile noi.

Folosește `useRef` pentru identificarea requestului activ:

```tsx
const requestIdRef = useRef(0);

// La începutul loadHeadersAndData:
const requestId = ++requestIdRef.current;
setLoading(true);

// După await loadMatrixData și în catch:
if (requestId !== requestIdRef.current) return;

// În finally:
if (requestId === requestIdRef.current) {
  setLoading(false);
}
```

La cleanup invalidează requestul. Opțional folosește `AbortController` dacă `apiClient` acceptă `signal`. Aplică verificarea și reîncărcărilor declanșate după salvare; nu permite unei operații vechi să actualizeze selecția nouă.

### 2. Izolarea state-ului fiecărei matrici

- [ ] Adaugă o cheie stabilă pe `StaticMatrix` în `ChallengeMatrixController`.

```tsx
key={JSON.stringify([
  brokerId,
  challengeState.categoryId,
  challengeState.stepId,
  challengeState.amountId,
  derivedState.stepSlug,
  type,
  locale,
  is_admin,
])}
```

Include și `zoneId`/`language` dacă devin variabile în părinte. React va remonta formularul când identitatea matricei se schimbă. Inițializează loading la `true` și nu permite salvarea până la încărcarea cu succes a matricei curente. Un `key` nu anulează requesturile HTTP și nu înlocuiește protecția împotriva requesturilor concurente din aceeași instanță.

**Decizie de produs:** schimbarea tabului pierde draftul local; adaugă confirmare pentru modificări nesalvate dacă acestea trebuie protejate.

### 3. Blocarea acțiunilor în timpul încărcării sau după eroare

- [ ] Dezactivează Save, Clone, Publish și inputurile în timpul operațiilor incompatibile.
- [ ] Verifică aceleași condiții și în handlers.
- [ ] La eșecul încărcării, golește datele vechi sau afișează explicit o stare de eroare fără posibilitatea salvării.
- [ ] Nu folosi exclusiv `loading` ca dovadă că datele sunt valide; urmărește și succesul încărcării pentru identitatea curentă.

## P1 — Buguri funcționale

### 4. Formatul matricei: array vs object

`loadMatrixData` folosește `initialData.map`, dar `StaticMatrix` pornește cu `{}` și folosește `{ ...prev }`, transformând un array într-un obiect cu chei numerice. Payloadul JSON diferă înainte și după editare.

- [ ] Verifică contractul Laravel și `createEmptyMatrix`.
- [ ] Dacă matricea este un array bidimensional dens, uniformizează tipul și toate actualizările:

```tsx
export type StaticMatrixData = StaticMatrixCell[][];
const [matrixData, setMatrixData] = useState<StaticMatrixData>([]);

setMatrixData(prev => {
  const next = [...prev];
  const row = [...next[rowIndex]];
  const cell = { ...row[colIndex] };
  if (is_admin && type === 'challenge') {
    cell.public_value = value;
    cell.is_updated_entry = false;
  } else {
    cell.value = value;
  }
  row[colIndex] = cell;
  next[rowIndex] = row;
  return next;
});
```

Aplică aceeași regulă în `CopyValueToPublicValue`, resetări și placeholder mode. Verifică ordinea celulelor față de headers și comportamentul pentru matrici incomplete.

### 5. Placeholder mode nu trebuie să depindă de amount

- [ ] Corectează `canShowMatrix` (presupunând că placeholder-ele nu depind de amount, conform payloadului de salvare):

```tsx
canShowMatrix: Boolean(
  selectedStepSlug && challengeState.stepId &&
  challengeState.categoryId &&
  (type === 'placeholder' || challengeState.amountId)
)
```

- [ ] Ascunde întreaga secțiune Amounts în placeholder mode.
- [ ] Adaptează mesajele de selecție și transmite `amountId={null}` în placeholder mode, dacă API-ul confirmă contractul.

### 6. Inputurile extra citesc alt câmp decât cel modificat

În placeholder mode, adminul citește `public_url`/`public_value`, dar `onChange` și salvarea folosesc `url`/`value`. Inputul controlat poate părea blocat.

- [ ] Definește `const isPublicEditing = is_admin && type === 'challenge';`.
- [ ] Folosește aceeași condiție pentru citire, editare, validare și payload în `affiliate_link`, `affiliate_master_link`, `evaluation_cost_discount` și celule.
- [ ] Ascunde informațiile Broker Value în placeholder mode dacă nu sunt relevante.

```tsx
value={isPublicEditing
  ? matrixExtraData?.affiliate_link?.public_url ?? ''
  : matrixExtraData?.affiliate_link?.url ?? ''}
```

### 7. Selecția invalidă după router.refresh()

Inițializatorul `useState` nu rulează din nou doar pentru că `categories` s-a schimbat. După ștergerea unui tab, ID-ul selectat poate rămâne invalid.

- [ ] Reconciliază selecția cu noile props, păstrând ID-urile valide și alegând primul element disponibil pentru cele invalide.

```tsx
useEffect(() => {
  setChallengeState(prev => {
    const category = categories.find(c => c.id === prev.categoryId)
      ?? categories[0];
    const step = category?.steps.find(s => s.id === prev.stepId)
      ?? category?.steps[0];
    const amount = category?.amounts.find(a => a.id === prev.amountId)
      ?? category?.amounts[0];
    return {
      categoryId: category?.id ?? null,
      stepId: step?.id ?? null,
      amountId: amount?.id ?? null,
    };
  });
}, [categories]);
```

Verifică și apartenența amount-ului în `canShowMatrix`, înainte de reconciliere. Alternativ, derivează selecția efectivă validă direct din props. Permite adăugarea primei categorii: early return pentru lista goală ascunde controalele de adăugare.

### 8. Permisiuni

- [ ] Respectă `can_edit` și la inputuri, Copy, Clone și Publish, dacă acestea folosesc aceeași permisiune.
- [ ] Dacă există permisiuni distincte, folosește `can_clone` și `can_publish`.
- [ ] Verifică `can_manage` pentru acțiunile de administrare a taburilor.
- [ ] Verifică autorizarea independent în Laravel, inclusiv câmpurile admin-only. Ascunderea rândurilor în React nu este o măsură de securitate.

## P2 — Robusteză și consistență

### 9. Dependințele useEffect

- [ ] Include `brokerId`, `type`, `is_admin` pe lângă dependențele existente.
- [ ] Stabilizează funcția de încărcare prin `useCallback` sau mută logica în effect/custom hook, fără a suprima regulile exhaustive-deps.
- [ ] Invalidează requestul în cleanup.

### 10. Transformări imutabile în loadMatrixData

Nu modifica direct obiectele primite de la API, inclusiv `affiliate_link`, `affiliate_master_link` și `evaluation_cost_discount`.

```tsx
matrixData = initialData.map(row => row.map(cell => {
  const shouldCopy = is_admin &&
    isValueEmpty(cell.public_value) && !isValueEmpty(cell.value);
  return {
    ...cell,
    ...(shouldCopy && {
      public_value: cell.value,
      has_copied_public_value: true,
    }),
    placeholder: matrix_placeholders_array?.[
      `${cell.row_slug}-${cell.col_slug}`
    ] ?? null,
  };
}));
```

### 11. Contractul API și tratarea erorilor

- [ ] Folosește `UseTokenAuth.Yes` și `ErrorMode.Return` consecvent pentru ambele requesturi, după verificarea contractului `apiClient`.
- [ ] Validează `brokerId` pentru challenge mode înainte de construirea URL-ului; evită `/challenges/undefined`.
- [ ] Folosește `URLSearchParams` și pentru headers.
- [ ] Verifică tipul matricei înainte de `.map`; simplifică verificarea de lungime dacă formatul este array.
- [ ] Simplifică `type === 'placeholder' || false` la `type === 'placeholder'`.
- [ ] Corectează typo `headearsResponse` și mesajul concatenat `Failed to load matrix dataNo data received`.
- [ ] Tratează excepțiile din Delete și Clone; folosește `try/finally` pentru resetarea indicatorilor de operație.
- [ ] Evită toasturile de eroare pentru requesturi depășite/anulate; ideal loaderul returnează eroarea și callerul decide dacă o afișează.

### 12. State rezidual și validare

- [ ] Resetează `copiedCells`, `linkErrors`, `showValidation` și dialogurile la schimbarea matricei.
- [ ] Marchează `hasChanges = true` după Copy, inclusiv câmpurile extra.
- [ ] Verifică dacă validarea celulelor este intenționat dezactivată (`hasEmptyCells = false`, `showError = false`). Nu activa obligativitatea tuturor celulelor fără confirmarea regulilor de business.
- [ ] Nu calcula procentul pentru input gol: `Number('')` produce zero.
- [ ] Verifică dacă `language="en"` este intenționat independent de `locale`.
- [ ] După Clone, reîncarcă explicit matricea dacă este necesar; `router.refresh()` nu garantează rerularea effectului cu aceleași dependențe.
- [ ] Verifică dacă editarea în timpul salvării trebuie blocată, pentru a evita pierderea modificărilor la reload.

## P3 — Optimizare și refactorizare

### 13. Cache pentru headers

Headers depind în URL de `language` și `stepSlug`, nu de amount. Păstrează separat cache-ul lor, de exemplu prin SWR, cu o cheie care include și contextul de autentificare dacă răspunsul depinde de acesta. Invalidează cache-ul la modificarea configurației headers.

Exemplu: cinci amounts din același step necesită acum 10 requesturi; cu headers reutilizate, 6 requesturi (reducere teoretică de 40%). Păstrează `Promise.all` pentru încărcările independente care nu sunt deja în cache.

### 14. Separarea componentei StaticMatrix

```text
ChallengeMatrix/
  ChallengeMatrixController.tsx
  StaticMatrix.tsx
  MatrixGrid.tsx
  MatrixCell.tsx
  MatrixExtraFields.tsx
  MatrixActions.tsx
  hooks/
    useMatrixData.ts
    useMatrixEditor.ts
    useMatrixActions.ts
  services/
    loadMatrixData.ts
    saveMatrixData.ts
    cloneMatrix.ts
    publishMatrix.ts
  utils/
    createEmptyMatrix.ts
    transformMatrixData.ts
    validateMatrix.ts
    formatAmount.ts
```

`useMatrixData`: încărcare, headers, erori și concurență. `useMatrixEditor`: draft, editare, copy, validare. `useMatrixActions`: salvare, publicare, clonare. Păstrează o singură sursă de adevăr pentru draft. Zustand nu este necesar pentru acest formular local.

## Teste de regresie și criterii de acceptare

- [ ] Schimbă rapid amount A → B → C; întârzie răspunsul A. Numai C trebuie afișat și salvat.
- [ ] Simulează eșecul încărcării B după afișarea A; nu se pot salva datele A în B.
- [ ] Schimbă brokerul, step-ul, limba și rolul; datele corespund selecției curente.
- [ ] Salvează înainte și după editarea unei celule; structura JSON a matricei rămâne identică.
- [ ] Deschide placeholder fără amounts și editează toate cele trei câmpuri extra ca admin; valorile sunt vizibile și persistă după reload.
- [ ] Șterge categoria, step-ul și amount-ul activ; selecția revine la o combinație validă. Verifică și lista goală.
- [ ] Verifică rolurile view-only, broker și admin, inclusiv apeluri directe neautorizate către API.
- [ ] Copiază o valoare, salvează și schimbă tabul; indicatorii de copy nu se transferă între matrici.
- [ ] Simulează erori de rețea la load/save/delete/clone/publish; indicatorii se resetează corect.
- [ ] Verifică procent gol, zero, valori numerice și URL-uri invalide.
- [ ] Verifică clonarea și reîncărcarea, precum și schimbarea tabului în timpul salvării.
- [ ] Verifică numărul de requesturi pentru headers la schimbarea amounts.

## Ordine recomandată de implementare

1. Protecția integrității datelor (P0).
2. Formatul matricei și placeholder mode.
3. Selecția taburilor și permisiunile.
4. Tratarea erorilor, state-ul rezidual și validarea.
5. Teste de regresie.
6. Refactorizarea progresivă și cache-ul headers.

Nu rescrie întreaga componentă înainte de stabilizarea comportamentului. Modificările de contract API și regulile de business trebuie confirmate înainte de implementare.
