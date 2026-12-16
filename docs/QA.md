# Odbiór i UX

`npm test`: pięć ścieżek, neutralny fallback, limit notatki, brak kodu
odpowiedzialnego za utrwalanie lub wysyłkę treści. `npm run build` kopiuje
wyłącznie publiczne pliki aplikacji.

Odbiór przeglądarkowy: użyj Python Playwright oraz Chromium,
np. `CHROMIUM_PATH=/ścieżka/do/chromium python tests/browser.py`.
Skrypt nie modyfikuje zewnętrznych usług. Testuje lokalny serwer, wyłącznie
syntetyczne wpisy, 320/390/768/1440 px, wszystkie ścieżki, fokus, brak przewijania w poziomie, układ akcji druku, PDF, reset i odświeżenie. Pełny audyt dostępności z
czytnikiem ekranu oraz fizyczne telefony pozostają osobnym odbiorem.

## Review według no-slop-ui

Użyto [zasad autora](https://github.com/LeoStehlik/no-slop-ui/blob/master/SKILL.md)
jako listy kontrolnej projektu; nie instalowano ani nie uruchamiano tego repo.

- W pierwszym widoku jest pytanie, pięć odpowiedzi i jedna akcja kreatora.
- Kolejny widok nazywa pierwszy krok. Nie używa kart statystyk, gradientów,
  animacji, marketingowych odznak ani fikcyjnych danych.
- Na telefonie wskazówka o oszustwie jest dostępna nad wyborem objawu.
- Szkic nie jest wysłany. Przycisk pobrania robi realny plik TXT.
  Odmowa dostępu do schowka zaznacza tekst i wyjaśnia, jak skopiować ręcznie.
- Publiczna demonstracja bez deklaracji gotowości do wydania produkcyjnego.

## Wynik pierwszego odbioru

PASS (16 grudnia 2026): 8 testów Node, build statyczny oraz Chromium na
320, 390, 768 i 1440 px. Sprawdzono rzeczywisty plik TXT, kopiowanie i
ręczne obejście odmowy schowka, przejście klawiszami, reset, brak ruchu
poza lokalnym hostem i brak danych w localStorage/sessionStorage.
Oficjalne źródła pozostały widoczne przy wyłączonym JavaScript.
Nie sprawdzano hosta produkcyjnego ani nie wykonywano przeglądu prawnego.

## Dalszy przebieg i druk

Kolejne próby obejmują odpowiedź banku bez ujawniania jej treści,
zaznaczenie brakujących punktów, eksport uzupełnienia, zachowanie
ręcznej edycji przy powrocie i odmowę zastąpienia zmienionego szkicu.
Przycisk „Drukuj pismo” otwiera okno systemowe. Papier i PDF zawierają
tylko bieżący tekst, bez formularza i nawigacji. Test obejmuje pusty
szkic, polskie znaki i dokument wielostronicowy; gdy dostępny jest
pdftotext, weryfikuje zachowanie pierwszego i ostatniego wiersza
i brak treści interfejsu w PDF. Fizyczna drukarka nie jest częścią testu.

## Akcje edytora

Przy edytorze jest jedna główna akcja: „Drukuj pismo”. PDF można
zapisać w oknie drukowania przeglądarki. Wstecz i reset są akcjami
pomocniczymi. Testy pobierania TXT i schowka opisane wyżej dotyczą
poprzednich wersji aplikacji.
