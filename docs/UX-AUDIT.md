# Odbiór wizualny kreatora

## Punkt wyjścia

Użytkownik jest pod presją: ma rozpoznać objaw, szybko odróżnić podejrzenie
oszustwa od zwykłego problemu i zobaczyć następny możliwy krok. Dopiero
potem przygotowuje pismo. Zastosowano listę kontrolną
[no-slop-ui](https://github.com/LeoStehlik/no-slop-ui/blob/master/SKILL.md)
(0.8.3): jasna hierarchia działań, porównanie od tego samego stanu,
sprawdzenie klawiatury i małych ekranów. Nie instalowano tego projektu.

## Zmiany

- Wybór objawu ma mocniejszą, widoczną granicę. Zaznaczenie pokazują
  jednocześnie natywne radio, obrys i tło; zwykłe najechanie myszą pozostaje
  wizualnie słabsze, a urządzenia dotykowe nie dziedziczą koloru najechania.
- Pasek kroków dzieli szerokość równo, a aktywny etap ma tekst, numer oraz
  podkreślenie. Na kolejnych ekranach duży nagłówek się zmniejsza, neutralne
  wprowadzenie znika i pierwszy krok lub edytor zajmuje więcej miejsca.
  Nie zmieniono kolejności fokusu ani nawigacji.
- Pilne ostrzeżenie stanowi osobny, łatwy do rozpoznania obszar. Na
  telefonie link do niego jest nad wyborem, a po użyciu wskazany panel
  wyraźnie się obrysowuje. W ścieżce odpowiedzi główna instrukcja jest
  oddzielona od uwag i checklisty.
- Główne przyciski i ostrzeżenie mobilne mają co najmniej 44 px
  wysokości. Obrys klawiatury jest widoczny na całej etykiecie,
  również przy systemowych wymuszonych kolorach. Edytor zawija tekst
  i pozostaje skalowalny w pionie.
- Nie dodano fontów zewnętrznych, animacji, śledzenia, danych ani zmian
  treści prawnej. CSS nie zmienia mechanizmu działania formularzy.

## Pomiary 16 grudnia 2026

Porównanie tego samego zrzutu HTML/JS i neutralnego startu; jedyną zmienną
był arkusz CSS. Wszystkie trzy ekrany sprawdzono w Chromium przy
320×740, 390×844, 768×1024 i 1440×900. Brak poziomego przewijania
strony. Poniżej dolna krawędź pierwszego przycisku „Pokaż, co zrobić”,
mierzona od góry dokumentu w CSS px:

| Widok | Przed | Po | Wniosek |
| --- | ---: | ---: | --- |
| 320×740 | 1152 | 1112 | Wymaga przewinięcia. |
| 390×844 | 1028 | 938 | O 90 px bliżej; nadal poniżej pierwszego ekranu. |
| 768×1024 | 905 | 836 | Widoczny na starcie. |
| 1440×900 | 956 | 848 | Widoczny na starcie, wcześniej wymagał przewinięcia. |

Na małym ekranie nie dodano przyklejonego przycisku, który przykrywałby
odpowiedzi. Jeśli w pilotażu ludzie nie dotrą do akcji, kolejnym krokiem
jest skrócenie opisu lub nazw objawów bez usuwania rozróżnienia między
jedną płatnością, całym kontem i zawiadomieniem o zajęciu.

Obliczone pary kontrastu: tekst 15,61:1 na bieli; tekst pomocniczy
7,65:1 na tle strony; biała etykieta głównej akcji 8,93:1; obrys pola
3,85:1 na bieli; standardowy obrys fokusu 7,16:1 na bieli; tekst
ostrzeżenia 10,88:1 na jego tle. Jasna krawędź panelu nie służy do
identyfikacji kontrolki.

## Dowód i nierozwiązane kwestie

- 12 porównań zrzutów: trzy etapy × cztery szerokości, po tym samym
  wyborze w obu wersjach; aktualny ekran porównywano od tej samej pozycji.
- axe-core 4.10.3, reguły WCAG 2 A/AA oraz 2.1 A/AA: zero wykrytych
  naruszeń w trzech etapach przy 390 i 1440 px, oddzielnie przed i po.
  To nie jest pełna certyfikacja dostępności.
- Dodatkowy test Chromium: nawigacja Tab i strzałkami, zaznaczenie,
  44 px głównych przycisków, link i obrys ostrzeżenia, fokus nagłówka
  w zwykłych i wymuszonych kolorach.
- Brak sprawdzenia na fizycznym iPhonie/Androidzie, z czytnikiem ekranu
  lub z użytkownikiem. Nie testowano zewnętrznego wdrożenia. Ocena
  prawna treści stanowi osobny warunek publikacji.
