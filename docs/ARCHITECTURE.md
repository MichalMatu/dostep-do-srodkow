# Architektura

## Decyzja dla MVP

HTML, CSS i natywne moduły JavaScript, bez frameworka i bez zależności
runtime. Dwa formularze i edytor nie potrzebują routingu klienta ani
frameworka komponentowego. Natywne formularze działają z klawiaturą,
a rozdzielenie katalogów ogranicza zakres plików publikowalnych.
Node.js dostarcza tylko podgląd, testy i kopiowanie plików do `dist/`.

| Granica | Odpowiedzialność |
| --- | --- |
| public/index.html i styles.css | Semantyka, kolejność i wygląd kroków |
| public/guide.js | Ograniczony katalog objawów, wynik i konstrukcja szkicu w czystej funkcji |
| public/app.js | Zarządzanie krokami, tekst użytkownika w DOM, kopiowanie i eksport |
| scripts/ | Lokalna statyczna strona i budowa artefaktu |
| tests/ | Testy czystych reguł i testy przeglądarkowe |

Nie ma backendu ani bazy. Przeglądarka pobiera statyczne zasoby, a sama
treść szkicu nie jest przesyłana. CSP zabrania m.in. połączeń aplikacji,
wysłania formularzy i uruchamiania obcych skryptów. Oficjalne źródła są
zwykłymi linkami. Hosting produkcyjny dodatkowo powinien wysyłać CSP i
nagłówki bezpieczeństwa, w tym frame-ancestors i no-referrer.

Astro warto rozważyć, jeśli pojawi się wiele wersjonowanych poradników i
osobnych publicznych ścieżek SEO. Backend i baza dopiero po odrębnej
decyzji o rejestrze przypadków: osobny model zagrożeń i prywatności,
retencja, zgoda, moderacja i audyt. Ranking dopiero przy wiarygodnych
porównywalnych danych. Sposób hostingu należy ustalić osobno.
