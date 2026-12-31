# MathQuest

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [MathQuest na CappySoft.pl](https://cappysoft.pl/2026/11/08/mathquest/)

Edukacyjna gra RPG w przeglądarce, w której matematyka napędza cały świat. Gracz, młody adept Akademii Matemagii, przemierza sześć krain, wykonuje misje i walczy z potworami, rozwiązując zadania. Każda poprawna odpowiedź to zaklęcie, a każdy błąd to lekcja z pełnym rozwiązaniem.

- **Trzy poziomy edukacyjne**: szkoła podstawowa, liceum, technikum. Zadania są generowane losowo (64 rodzaje).
- **Dwa języki**: polski i angielski (przełącznik PL | EN).
- **Dwa motywy**: jasny i ciemny (przełącznik ☀ | ☾).
- **Panel nauczyciela** chroniony PIN-em: wyniki uczniów, analiza błędów, wybór krain i działów, limit czasu gry.
- **Zapis postępów** w przeglądarce (localStorage). Gra nie potrzebuje serwera.

© 2026 CappySoft.pl

---

## Szybki start

Wymagany Node.js 20 lub nowszy (zalecany 22, zob. `.nvmrc`).

```bash
npm install
```

```bash
npm run dev
```

Gra działa wtedy pod adresem http://localhost:5173 i odświeża się po każdej zmianie w kodzie.

| Polecenie | Co robi |
|---|---|
| `npm run dev` | serwer deweloperski z automatycznym odświeżaniem |
| `npm test` | testy wszystkich generatorów zadań w obu językach (Vitest) |
| `npm run build` | wersja produkcyjna w folderze `dist/` |
| `npm run preview` | podgląd zbudowanej wersji z `dist/` |
| `npm run build:single` | cała gra w jednym pliku `dist-single/index.html` (np. do wysłania mailem) |

## Publikacja na GitHub Pages

Repozytorium zawiera gotowy workflow `.github/workflows/deploy.yml`. Po każdym pushu do gałęzi `main` uruchamia testy, buduje grę i publikuje ją na Pages.

1. Utwórz repozytorium na GitHubie i wypchnij do niego zawartość tego folderu (gałąź `main`).
2. W repozytorium otwórz **Settings → Pages** i w polu **Source** wybierz **GitHub Actions**.
3. Poczekaj na zakończenie workflow w zakładce **Actions**. Adres gry pojawi się w podsumowaniu, zwykle `https://<użytkownik>.github.io/<repozytorium>/`.

Wybierz źródło „GitHub Actions”, a nie „Deploy from a branch”. Plik `index.html` w głównym katalogu to plik źródłowy Vite: wskazuje na kod TypeScript z `src/`, którego przeglądarka nie uruchomi bez zbudowania. Workflow buduje grę i publikuje gotowy wynik.

Ścieżki w zbudowanej grze są względne (`base: './'` w `vite.config.ts`), więc działa zarówno pod adresem `/<repozytorium>/`, jak i na własnej domenie.

---

## Struktura projektu

```
index.html                 strona wejściowa (Vite)
public/                    pliki kopiowane bez zmian (favicon)
src/
  main.tsx                 start aplikacji: język, motyw, renderowanie
  App.tsx                  przełączanie ekranów, pasek gry, stopka
  styles.css               wszystkie style; kolory motywów jako zmienne CSS
  game/                    LOGIKA GRY (czysty TypeScript, bez Reacta)
    types.ts               typy domenowe: zadania, krainy, misje, przedmioty, zapis
    i18n.ts                funkcja T(pl, en) i wybór języka
    math/                  moduł zadań matematycznych
      genA.ts              generatory: szkoła podstawowa
      genB.ts              generatory: liceum
      genC.ts              generatory: technikum
      engine.ts            rejestr kategorii i tworzenie zadań
      check.ts             sprawdzanie odpowiedzi (ułamki, przecinek/kropka, jednostki)
      format.ts, helpers.ts, rng.ts
      engine.test.ts       testy generatorów
    data/                  TREŚĆ GRY (najczęściej edytowane pliki)
      lands.ts             6 krain: opisy, lokacje, kolory, tematy zadań
      enemies.ts           przeciwnicy i bossowie
      missions.ts          misje główne, poboczne, specjalne i dzienne
      items.ts             przedmioty, mikstury, elementy wyglądu, sklep
      achievements.ts      osiągnięcia
    systems/
      battle.ts            walka turowa
      missions.ts          dostępność krain i misji, nagrody, misje dzienne
      progression.ts       XP, poziomy, umiejętności, statystyki, osiągnięcia
      storage.ts           zapis gry (localStorage) za interfejsem SaveRepository
  ui/                      WARSTWA PREZENTACJI (React)
    GameContext.tsx        stan gry, nawigacja, powiadomienia
    theme.ts               motyw jasny / ciemny
    sound.ts               efekty dźwiękowe (Web Audio, bez plików)
    components/            elementy wspólne: przyciski, paski, okna, pasek gry, widok walki
    tasks/                 karta zadania i 8 typów odpowiedzi
    art/                   grafika SVG: postać, potwory, mapy, ilustracje zadań
    screens/               ekrany gry (start, mapa, kraina, misja, ekwipunek, nauczyciel…)
```

Zasada podziału: `src/game` nie importuje niczego z `src/ui`. Logikę gry można więc testować i rozwijać niezależnie od wyglądu.

---

## Jak wprowadzać najczęstsze zmiany

### Teksty i tłumaczenia

Każdy tekst widoczny dla gracza ma wersję polską i angielską:

```ts
import { T } from '../game/i18n';

T('Rozpocznij przygodę', 'Start the adventure');
```

Dodając nowy tekst, zawsze podawaj oba języki. Liczby formatuj przez `fmt()` z `src/game/math/format.ts`: wstawia przecinek albo kropkę dziesiętną zależnie od języka.

### Nowy rodzaj zadania

1. W pliku dla danego poziomu (`genA.ts`, `genB.ts` lub `genC.ts`) dopisz funkcję generatora. Dostaje trudność (1–3) i generator losowy `r`, a zwraca treść, odpowiedź, kroki rozwiązania, dwie podpowiedzi i wyjaśnienie:

   ```ts
   function perimeterSquare(d: Difficulty, r: Rng): GenOut {
     const a = r.int(2, 5 * d);
     return {
       prompt: T(`Oblicz obwód kwadratu o boku ${a} cm.`, `Calculate the perimeter of a square with side ${a} cm.`),
       answer: num(4 * a, { unit: 'cm' }),
       steps: [`4 · ${a} = ${4 * a} cm`],
       hints: [T('Kwadrat ma 4 równe boki.', 'A square has 4 equal sides.'), `4 · ${a}`],
       explanation: `${4 * a} cm`,
     };
   }
   ```

2. Dodaj wpis na końcu listy `CATEGORIES_A` (odpowiednio `_B`, `_C`) z unikalnym `id`, nazwą i działem (`branch`).
3. Dopisz `id` kategorii do tematów wybranej krainy w `src/game/data/lands.ts` (`topics.A`, `topics.B` lub `topics.C`).
4. Uruchom `npm test`. Test sam znajdzie nową kategorię i wygeneruje z niej po 300 zadań na każdym poziomie trudności, w obu językach. Sprawdzi, czy wyświetlana odpowiedź jest akceptowana i czy w tekstach nie ma `NaN` ani `undefined`.

Dostępne typy odpowiedzi (`answer.kind`): `number`, `choice`, `fill`, `order`, `match`, `sort`, `point`, `error`. Gotowe pomocnicze funkcje (`num`, `choice`, `match`, `order`, `sort`) są w `src/game/math/helpers.ts`. Zasada: najpierw wylosuj wynik, a dane zadania wylicz z niego, żeby odpowiedź zawsze była poprawna i „ładna”.

### Nowa misja

W `src/game/data/missions.ts` dodaj wpis funkcją `m(...)`. Misja składa się z etapów:

- `story(kto, tekst)`: rozmowa z postacią,
- `puzzle(tytuł, opis, liczbaZadań, tematy?)`: seria zadań; liczą się tylko poprawne odpowiedzi,
- `battle(idPrzeciwnika, tekst)`: walka,
- `explore(tytuł, opis, wybory, znalezisko)`: eksploracja z zagadką.

`requires` to lista misji, które trzeba ukończyć wcześniej, a `location` to identyfikator lokacji z `lands.ts`, w której misja się pojawia.

### Nowy przeciwnik, przedmiot lub osiągnięcie

- **Przeciwnik**: wpis w `src/game/data/enemies.ts`. Wygląd wybierasz polem `shape` (np. `goblin`, `dragon`, `cube`) oraz `colors` i `glyph`, bez rysowania grafiki. Pole `topicIdx` wskazuje, z których tematów krainy przeciwnik losuje zadania.
- **Przedmiot**: wpis w `src/game/data/items.ts`. Element wyglądu z polem `price` trafia automatycznie do sklepu.
- **Osiągnięcie**: wpis w `src/game/data/achievements.ts` z funkcją `check(save)` zwracającą `true`, gdy warunek jest spełniony.

### Kolory i motywy

Kolory są zmiennymi CSS w bloku „Motywy” na początku `src/styles.css`: `:root` dla motywu jasnego i `:root[data-theme='dark']` dla ciemnego. W regułach komponentów używaj zmiennych (`var(--surface)`, `var(--ink)`, `var(--paper)` itd.), a nie kolorów wpisanych na stałe. Wtedy oba motywy działają same.

### Zapis danych i backend

Cały zapis przechodzi przez interfejs `SaveRepository` w `src/game/systems/storage.ts`. Domyślnie dane trafiają do localStorage przeglądarki. Aby zapisywać postępy na serwerze, napisz własną implementację tego interfejsu (np. przez REST API) i podmień eksport `repository`. Zmiana struktury zapisu wymaga podniesienia `SCHEMA_VERSION` i uzupełnienia funkcji `migrate()`.

---

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/MathQuest/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Dostępność

Gra obsługuje klawiaturę (także wykres i sortowanie), ma duże pola klikalne, wyciszenie dźwięku, wyłączanie animacji (respektuje `prefers-reduced-motion`), tryb wysokiego kontrastu i skalowanie tekstu. Układ działa od szerokości 320 px.

## Dostępność

Stan dostępności (WCAG 2.2 AA) opisuje [DOSTEPNOSC.md](DOSTEPNOSC.md).
