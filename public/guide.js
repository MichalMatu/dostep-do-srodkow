export const guidance = Object.freeze({
  account: {
    title: 'Ustal zakres ograniczenia',
    action: 'Skontaktuj się z instytucją oficjalnym kanałem. Zapytaj, których usług dotyczy ograniczenie i jakie czynności możesz jeszcze wykonać.',
    limit: 'Sam brak dostępu nie wskazuje przyczyny. Nie zakładaj awarii ani zajęcia, jeśli nie ma takiej informacji.',
    fact: 'Mam ograniczony dostęp do rachunku lub środków.',
    records: ['Kiedy zauważono problem.', 'Które funkcje nadal działają, a które nie.', 'Treść komunikatu i potwierdzenia wcześniejszych kontaktów.'],
  },
  payment: {
    title: 'Sprawdź, której operacji dotyczy problem',
    action: 'Zapisz rodzaj operacji i komunikat. Zapytaj instytucję, czy dotyczy to jednego zlecenia, metody płatności czy szerszego ograniczenia.',
    limit: 'Jeżeli widzisz operację, której nie rozpoznajesz, wybierz ścieżkę podejrzenia oszustwa.',
    fact: 'Mam problem z wykonaniem płatności, przelewu lub użyciem karty.',
    records: ['Data, rodzaj i status operacji.', 'Dokładna treść komunikatu.', 'Informacja, czy inne metody płatności działają.'],
  },
  authority: {
    title: 'Sprawdź, kto wskazany jest w zawiadomieniu',
    action: 'Zachowaj otrzymane pismo. Zapytaj instytucję, w jakim zakresie może wyjaśnić ograniczenie i czy może wskazać organ oraz dane zawiadomienia.',
    limit: 'Kreator nie ustala podstawy zajęcia. Jeśli masz decyzję lub termin na reakcję, skorzystaj z indywidualnej pomocy prawnej; pismo do banku nie zastępuje reakcji na dokument organu.',
    fact: 'W komunikacie dotyczącym mojego rachunku wskazano zajęcie lub organ.',
    records: ['Data doręczenia i pełna treść zawiadomienia.', 'Nazwa organu i sygnatura, jeśli podano.', 'Informacja o zakresie ograniczenia przekazana przez instytucję.'],
  },
  fraud: {
    title: 'Zgłoś podejrzenie oszustwa od razu',
    action: 'Skontaktuj się niezwłocznie z bankiem przez oficjalną infolinię. Zgłoś operację lub ryzyko przejęcia dostępu i poproś o zabezpieczenie rachunku oraz karty.',
    limit: 'Nie czekaj na ten szkic. Nie podawaj kodów, haseł ani danych karty rozmówcy, który sam do Ciebie zadzwonił.',
    fact: 'Chcę wyjaśnić operację, której nie rozpoznaję, lub zgłoszone przeze mnie ryzyko przejęcia dostępu.',
    records: ['Potwierdzenie zgłoszenia i numer sprawy otrzymany od banku.', 'Data i szczegóły nierozpoznanej operacji.', 'Podejrzane wiadomości lub komunikaty; nie klikaj zawartych w nich linków.'],
  },
  unknown: {
    title: 'Zacznij od prośby o wyjaśnienie',
    action: 'Skontaktuj się z instytucją oficjalnym kanałem. Poproś o opis zakresu ograniczenia i następny krok po Twojej stronie.',
    limit: 'Nie musisz samodzielnie wybierać podstawy prawnej ani rozpoznawać rodzaju blokady.',
    fact: 'Nie wiem, jakiego rodzaju ograniczenie dotyczy moich usług.',
    records: ['Kiedy po raz pierwszy pojawił się problem.', 'Co udało się zrobić, a co nie.', 'Komunikaty i odpowiedzi instytucji, jeśli są dostępne.'],
  },
});

export function getGuidance(symptom) {
  return Object.hasOwn(guidance, symptom) ? guidance[symptom] : guidance.unknown;
}

export function buildDraft({ symptom, kind, notes = '' }) {
  const advice = getGuidance(symptom);
  const complaint = kind === 'complaint';
  const userNote = typeof notes === 'string' ? notes.trim().slice(0, 800) : '';
  const requests = [
    '1. Proszę wskazać, jakie usługi i operacje są objęte ograniczeniem.',
    '2. Proszę, w zakresie dopuszczonym przepisami, wyjaśnić przyczynę ograniczenia oraz wskazać działania, które mogę podjąć.',
    '3. Proszę o potwierdzenie przyjęcia pisma i przekazanie odpowiedzi.',
  ];
  if (symptom === 'authority') requests.push('4. Jeśli instytucja może udzielić tej informacji, proszę o wskazanie organu i oznaczenia sprawy.');
  return [
    '[Miejscowość i data]',
    'Do: [nazwa instytucji]',
    '',
    complaint ? 'Reklamacja dotycząca dostępu do usług' : 'Prośba o wyjaśnienie ograniczenia dostępu do usług',
    '',
    advice.fact,
    userNote || '[Wpisz datę wystąpienia problemu, komunikat i opis zdarzenia.]',
    ...(complaint ? ['[Wskaż, z czym się nie zgadzasz i jakiego rozwiązania oczekujesz.]'] : []),
    '',
    ...requests,
    '',
    '[Dane wymagane przez instytucję dodaj w jej oficjalnym kanale.]',
    '[Podpis, jeżeli jest wymagany w wybranym kanale]',
  ].join('\n');
}
