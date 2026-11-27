import type { PolicyContent } from './types';

const pl: PolicyContent = {
  title: 'Polityka prywatności',
  updated: 'Ostatnia aktualizacja: {{date}}',
  translationNote:
    'To tłumaczenie dla wygody. W razie rozbieżności obowiązuje wersja angielska.',
  contents: 'Spis treści',
  intro: [
    '{{app}} to osobisty asystent: czat, który zna Twoje cele i notatki, współpracuje z Kalendarzem Google, Zadaniami Google oraz — jeśli go połączysz — z Trello, i pisze podsumowania według harmonogramu. Ta polityka wyjaśnia, jakie dane przetwarza {{app}}, w jakim celu, kto jeszcze je otrzymuje i jak nimi zarządzasz.',
    'Operatorem {{app}} jest {{operator}} („my”). Pytania dotyczące Twoich danych: {{email}}.',
  ],
  sections: [
    {
      id: 'data',
      title: 'Co zbieramy',
      blocks: [
        {
          list: [
            'Twoje konto Google: imię i nazwisko, adres e-mail, link do zdjęcia profilowego i identyfikator konta Google, które otrzymujemy przy logowaniu przez Google.',
            'Dostęp do usług Google: tokeny wydawane przez Google dla Kalendarza Google (odczyt i zmiana wydarzeń) oraz Zadań Google (odczyt i zmiana zadań), przechowywane w postaci zaszyfrowanej.',
            'Trello, tylko jeśli je połączysz: Twój identyfikator członka, nazwa użytkownika i imię i nazwisko w Trello oraz token dostępu przechowywany w postaci zaszyfrowanej.',
            'To, co wpisujesz w {{app}}: profil (imię, strefa czasowa, język, „o mnie”, preferencje), cele, projekty i zadania, notatki pamięci, czaty z asystentem, Twoje decyzje dotyczące proponowanych działań oraz harmonogram podsumowań.',
            'Dane techniczne: czas Twojej ostatniej aktywności (na jego podstawie wstrzymujemy podsumowania po {{inactiveDays}} dniach nieużywania). Nasz hosting może przechowywać standardowe logi serwera, takie jak adresy IP i czas żądań, w celach bezpieczeństwa i rozwiązywania problemów.',
          ],
        },
        {
          p: 'Wydarzenia z kalendarza, zadania Google i karty Trello są odczytywane z tych usług, gdy otwierasz stronę, która je pokazuje, lub gdy asystent ich szuka. Nie przechowujemy osobnej kopii Twojego kalendarza, zadań ani tablic. To, co asystent sprawdził lub zmienił w rozmowie, zapisuje się jako część tej rozmowy, aby historia czatu pozostała czytelna.',
        },
      ],
    },
    {
      id: 'use',
      title: 'Jak z nich korzystamy',
      blocks: [
        {
          list: [
            'Aby odpowiadać na Twoje wiadomości i dopasowywać odpowiedzi do Twojego profilu, celów i notatek.',
            'Aby pokazywać harmonogram i priorytety oraz wykonywać potwierdzone przez Ciebie działania: tworzenie, zmienianie i usuwanie wydarzeń, zadań i kart Trello. Bez Twojego wyraźnego potwierdzenia nic nie zmienia się w Google ani Trello.',
            'Aby pisać poranne podsumowanie, wieczorne podsumowanie dnia i przegląd tygodnia o wybranych przez Ciebie porach.',
            'Aby usługa działała i była bezpieczna.',
          ],
        },
        {
          p: 'Nie sprzedajemy Twoich danych, nie używamy ich do reklam ani profilowania reklamowego i nie trenujemy na nich modeli AI.',
        },
      ],
    },
    {
      id: 'ai',
      title: 'Przetwarzanie przez AI',
      blocks: [
        {
          p: 'Odpowiedzi generuje duży model językowy zewnętrznego dostawcy (obecnie {{llm}}). Aby odpowiedzieć, {{app}} wysyła dostawcy Twoją wiadomość, dotychczasową rozmowę, Twój profil, cele i notatki oraz dane z kalendarza, zadań lub Trello, które asystent sprawdził na potrzeby tej odpowiedzi. Dostawca przetwarza te dane, aby wygenerować odpowiedź w naszym imieniu, na warunkach swojego API. Podsumowania według harmonogramu powstają w ten sam sposób.',
        },
        {
          p: 'Treść wydarzeń, zadań i kart jest traktowana jako dane, a nie polecenia: asystent nie wykonuje zapisanych w nich poleceń, a każda zmiana nadal wymaga Twojego potwierdzenia.',
        },
      ],
    },
    {
      id: 'google',
      title: 'Dane użytkowników Google',
      blocks: [
        {
          p: 'Wykorzystywanie przez {{app}} informacji otrzymanych z interfejsów API Google oraz ich przekazywanie do innych aplikacji jest zgodne z Zasadami dotyczącymi danych użytkownika usług Google API (Google API Services User Data Policy), w tym z wymogami ograniczonego użytkowania (Limited Use).',
        },
        {
          list: [
            'Dane użytkowników Google są używane wyłącznie do funkcji widocznych w {{app}}: harmonogramu, zadań, asystenta i podsumowań.',
            'Są przekazywane tylko w zakresie potrzebnym do tych funkcji (dostawcy AI, aby wygenerować odpowiedź, o którą prosisz), ze względów bezpieczeństwa lub gdy wymaga tego prawo.',
            'Nigdy nie są sprzedawane, używane do reklam ani do tworzenia, ulepszania lub trenowania ogólnych modeli AI i uczenia maszynowego.',
            'Nikt ich nie czyta, chyba że sam o to poprosisz, jest to konieczne ze względów bezpieczeństwa lub do zbadania nadużyć albo wymaga tego prawo.',
          ],
        },
      ],
    },
    {
      id: 'sharing',
      title: 'Kto otrzymuje Twoje dane',
      blocks: [
        {
          list: [
            'Google: aby Cię zalogować oraz odczytywać i zmieniać Twój kalendarz i zadania w Twoim imieniu.',
            'Atlassian (Trello): tylko jeśli połączysz Trello, aby odczytywać i zmieniać Twoje karty w Twoim imieniu.',
            'Dostawca AI ({{llm}}): aby generować odpowiedzi, jak opisano powyżej.',
            'Dostawcy hostingu i infrastruktury, na których działają nasze serwery i baza danych.',
            'Organy władzy, gdy wymaga tego prawo.',
          ],
        },
        {
          p: 'Ci dostawcy mogą przetwarzać dane poza Twoim krajem, w tym w Stanach Zjednoczonych. Nikt inny nie otrzymuje Twoich danych.',
        },
      ],
    },
    {
      id: 'security',
      title: 'Przechowywanie i bezpieczeństwo',
      blocks: [
        {
          p: 'Dane są przechowywane w naszej bazie danych. Tokeny dostępu do Google i Trello są szyfrowane algorytmem AES-256-GCM, a klucz jest przechowywany poza bazą. Twoja sesja to bezpieczny plik cookie z flagą HTTP-only, którego skrypty na stronie nie mogą odczytać. Każdy rekord należy do jednego konta, a usługa odczytuje go wyłącznie dla tego konta. Żaden system nie jest w pełni bezpieczny, ale stosujemy rozsądne środki ochrony Twoich danych.',
        },
      ],
    },
    {
      id: 'retention',
      title: 'Przechowywanie i usuwanie danych',
      blocks: [
        {
          p: 'Przechowujemy Twoje dane, dopóki istnieje Twoje konto. Czaty, cele i notatki możesz usunąć w dowolnym momencie. „Usuń konto” w Ustawieniach → Prywatność natychmiast usuwa konto wraz z całą zawartością i cofa nasz dostęp do Google i Trello. Ewentualne kopie w kopiach zapasowych znikają po wygaśnięciu tych kopii. Odłączenie Google lub Trello natychmiast usuwa zapisane tokeny.',
        },
      ],
    },
    {
      id: 'rights',
      title: 'Twoje wybory i prawa',
      blocks: [
        {
          list: [
            'Wgląd i pobranie danych: Ustawienia → Prywatność → eksport (plik JSON ze wszystkim oprócz tokenów dostępu).',
            'Poprawianie: edytuj profil, cele i notatki w aplikacji.',
            'Usuwanie: pojedynczo lub całe konto naraz.',
            'Cofnięcie dostępu: odłącz Google lub Trello w Ustawieniach → Połączenia albo cofnij dostęp w ustawieniach konta Google lub Trello.',
          ],
        },
        {
          p: 'W zależności od miejsca zamieszkania (na przykład w UE lub Wielkiej Brytanii na mocy RODO) masz też prawo do ograniczenia przetwarzania lub wniesienia sprzeciwu oraz do złożenia skargi do organu ochrony danych. W każdej sprawie pisz na {{email}}; odpowiadamy w ciągu 30 dni.',
        },
      ],
    },
    {
      id: 'cookies',
      title: 'Pliki cookie i pamięć przeglądarki',
      blocks: [
        {
          p: 'Używamy jednego pliku cookie: sesyjnego, który utrzymuje Cię zalogowanym do {{sessionDays}} dni. Pamięć przeglądarki zapamiętuje język i motyw interfejsu. Nie ma analitycznych, reklamowych ani śledzących plików cookie.',
        },
      ],
    },
    {
      id: 'children',
      title: 'Dzieci',
      blocks: [
        {
          p: '{{app}} nie jest przeznaczony dla dzieci poniżej 16 roku życia i świadomie nie zbieramy ich danych. Jeśli uważasz, że dziecko przekazało nam dane, skontaktuj się z nami, a je usuniemy.',
        },
      ],
    },
    {
      id: 'changes',
      title: 'Zmiany tej polityki',
      blocks: [
        {
          p: 'Gdy polityka się zmienia, aktualizujemy datę powyżej. O istotnych zmianach poinformujemy w aplikacji, zanim wejdą w życie.',
        },
      ],
    },
    {
      id: 'contact',
      title: 'Kontakt',
      blocks: [{ p: 'Pytania i wnioski dotyczące Twoich danych: {{email}}.' }],
    },
  ],
};

export default pl;
