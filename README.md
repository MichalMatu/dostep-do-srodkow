# Dostęp do środków

Pierwsza wersja polskiego serwisu konsumenckiego. Zaczyna od objawu,
pokazuje następny krok i tworzy edytowalny szkic pisma do instytucji.
Nie diagnozuje przyczyn prawnych, nie liczy terminów i niczego nie wysyła.

## Uruchomienie

Wymaga Node.js 22+ (sprawdzano na 24). Bez instalowania paczek npm:

```sh
npm run dev         # http://127.0.0.1:4173/
npm test            # szybki test reguł i granic prywatności
npm run build       # statyczne pliki w dist/
```

Docelowy statyczny host ma serwować wyłącznie zawartość `dist/`, nie całe
repozytorium. ZIP do statycznego hostingu powinien mieć `index.html` w katalogu
głównym. Serwis nie jest usługą bankową ani poradą prawną.
Przed wydaniem produkcyjnym potrzebne są przegląd prawny i audyt dostępności.

## GitHub Pages

Repozytorium jest gotowe do publikacji statycznej z gałęzi `main` i katalogu
`/docs`. W ustawieniach GitHub Pages wybierz **Deploy from a branch**.
Katalog `public/` jest źródłem aplikacji. Polecenie `npm run build:pages`
odświeża pięć plików witryny w `docs/` bez modyfikowania dokumentacji.

## Zakres MVP

- Pięć odpowiedzi na pytanie o objaw, w tym brak wiedzy i podejrzenie oszustwa.
- Pierwsze kroki i lista dowodów do przygotowania osobno, bez uploadu.
- Prośba o wyjaśnienie albo reklamacja: edycja i druk samego pisma; PDF przez okno drukowania przeglądarki.
- Brak rejestracji, analityki, reklam, rankingu, zewnętrznych fontów i API.
- Wpisana treść pozostaje w otwartej karcie; wydruk lub zapis PDF
  tworzy kopię po stronie użytkownika. Log żądań hosta, jeśli występuje,
  nie jest tym samym co przechowywanie treści kreatora.

Czytaj [architekturę](docs/ARCHITECTURE.md), [źródła i plan walidacji](docs/RESEARCH.md),
[porównanie serwisów](docs/BENCHMARK.md), [podstawy i granice prawne](docs/LEGAL-BASIS.md) oraz [odbiór UX i QA](docs/QA.md).
