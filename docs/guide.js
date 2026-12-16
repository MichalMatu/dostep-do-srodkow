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
    action: 'Nie musisz zgadywać rodzaju blokady. Możesz od razu zapytać bank na piśmie o zakres, podstawę w możliwym zakresie i następny krok. Nie musisz czekać na odpowiedź z infolinii, jeśli chcesz już złożyć reklamację.',
    limit: 'Odpowiedź może nie zawierać chronionych szczegółów. Sam brak informacji nie oznacza, że zastosowano konkretny rodzaj blokady.',
    fact: 'Nie wiem, jakiego rodzaju ograniczenie dotyczy moich usług.',
    records: ['Kiedy po raz pierwszy pojawił się problem.', 'Co udało się zrobić, a co nie.', 'Komunikaty i odpowiedzi instytucji, jeśli są dostępne.'],
  },
});

export function getGuidance(symptom) {
  return Object.hasOwn(guidance, symptom) ? guidance[symptom] : guidance.unknown;
}

const topics = Object.freeze({
  balance: 'Saldo i dostępne środki',
  payment: 'Status konkretnej operacji',
  authority: 'Organ i zawiadomienie',
  documents: 'Dokumenty, o które poprosił bank',
});

export const followUpTopics = Object.freeze({
  scope: 'Zakres ograniczenia',
  category: 'Rodzaj lub podstawa ograniczenia',
  action: 'Następny krok',
  ...topics,
});

const questions = Object.freeze({
  scope: 'Co dokładnie jest ograniczone: dostęp do bankowości, karta, konkretna operacja czy możliwość dysponowania środkami? Od kiedy, w jakim zakresie i jaka część środków, jeśli dotyczy, pozostaje dostępna?',
  category: 'Jaka jest kategoria ograniczenia i możliwa do podania podstawa? Czy chodzi o decyzję instytucji, wykonanie działania organu czy problem związany z konkretną operacją? Proszę podać informacje wyłącznie w zakresie dopuszczonym prawem.',
  action: 'Co mogę teraz zrobić? Jakie dane lub dokumenty są potrzebne, w jakim oficjalnym kanale i kiedy mogę spodziewać się następnej informacji, jeśli da się to określić?',
  balance: 'Z czego wynika różnica między saldem a dostępną kwotą? Czy widoczna pozycja jest rezerwacją przy płatności, rozliczoną operacją czy innym ograniczeniem? Proszę o informację o dalszym rozliczeniu lub zwolnieniu kwoty, jeśli można ją podać.',
  payment: 'Czy wskazane zlecenie odrzucono, nadal jest w toku, czy nie zostało wykonane z innej przyczyny? Jeśli informacja może być przekazana, proszę o przyczynę i sposób sprostowania ewentualnego błędu.',
  authority: 'Czy otrzymane przeze mnie zawiadomienie dotyczy tego ograniczenia? Jeśli można udzielić tych informacji, proszę o wskazanie właściwego organu, podstawy i danych dokumentu, które pomogą ustalić dalszą drogę.',
  documents: 'Których dokumentów nadal brakuje? Proszę wskazać ich zakres, bezpieczny kanał dostarczenia i sposób potwierdzenia odbioru.',
});

const topicDefaults = Object.freeze({ payment: 'payment', authority: 'authority' });

function selectedKeys(values, dictionary) {
  return Array.isArray(values) ? [...new Set(values.filter(key => Object.hasOwn(dictionary, key)))] : [];
}

function numbered(keys) {
  return keys.map((key, index) => (index + 1) + '. ' + followUpTopics[key] + ': ' + questions[key]);
}

export function buildFollowUp(missing) {
  const keys = selectedKeys(missing, followUpTopics);
  if (!keys.length) return '';
  return [
    '[Miejscowość i data]', 'Do: [nazwa instytucji]', '', 'Prośba o uzupełnienie odpowiedzi',
    '', 'Dotyczy: [numer poprzedniej sprawy, data pisma i odpowiedzi, jeśli są dostępne].',
    'Dziękuję za odpowiedź. Proszę o uzupełnienie poniższych kwestii, w zakresie dopuszczonym prawem:',
    '', ...numbered(keys), '', 'Jeśli szczegółów nie można przekazać, proszę wskazać, jakie działania mogę podjąć w tej samej sprawie.',
    'Ta prośba nie dotyczy punktów, na które już udzielono odpowiedzi.', '',
    '[Dane wymagane przez instytucję dodaj w jej oficjalnym kanale.]',
  ].join('\n');
}

export function buildDraft({ symptom, kind, notes = '', additional = [] }) {
  const advice = getGuidance(symptom);
  const complaint = kind === 'complaint';
  const userNote = typeof notes === 'string' ? notes.trim().slice(0, 800) : '';
  const defaults = Object.hasOwn(topicDefaults, symptom) ? [topicDefaults[symptom]] : [];
  const keys = [...new Set(['scope', 'category', 'action', ...defaults, ...selectedKeys(additional, topics)])];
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
    'Proszę odnieść się do każdego z poniższych punktów w zakresie dopuszczonym prawem.',
    ...numbered(keys),
    'Proszę o potwierdzenie przyjęcia pisma i o numer sprawy, jeśli został nadany. Jeżeli nie można podać szczegółów, proszę wskazać możliwy kolejny krok.',
    '',
    '[Dane wymagane przez instytucję dodaj w jej oficjalnym kanale.]',
    '[Podpis, jeżeli jest wymagany w wybranym kanale]',
  ].join('\n');
}
