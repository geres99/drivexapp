# driverapp

Ekran główny aplikacji dla kierowcy (właściciela auta) wraz z drawerem. Projekt w Expo SDK 58, React Native, TypeScript. Nie ma backendu, dane leżą lokalnie w `src/data`.

## Założenia

- **Dla kogo.** Właściciel auta otwiera aplikację, żeby dowiedzieć się dwóch rzeczy: czy z autem wszystko w porządku i co ma zrobić dalej. Ekran główny odpowiada na to jednym stanem, jedną najpilniejszą sprawą i wynikiem od 0 do 100.
- **Cel biznesowy: sprzedaż części.** AutoFixer zarabia na częściach, więc każda potrzeba serwisowa prowadzi do konkretnego zakupu. To gotowy zestaw dopasowany do auta, który można dodać do koszyka jednym przyciskiem z ekranu głównego albo z drawera.
- **Dopasowanie zamiast sklepu.** Nie ma przeglądania katalogu. Pokazujemy tylko części, które pasują do tego auta (marka, model, rocznik, kod silnika), a na początku te potrzebne na najbliższe serwisy. Kierowca nie musi wiedzieć, czego szukać.
- **Bezpieczeństwo jako argument.** Gdy część trzeba wymienić w ciągu dwóch tygodni albo jej termin już minął, mówimy o tym głośno i na czerwono. Pokazujemy, czym grozi dalsza jazda i ile kosztuje naprawa po awarii w porównaniu z wymianą teraz. Czerwień pojawia się tylko wtedy, gdy sprawa jest naprawdę pilna. Wcześniej jest żółte „Wkrótce”, żeby ostrzeżenia nie spowszedniały.
- **Zamienniki.** Przy każdej części widać, o ile jest tańsza od oryginału, a koszyk sumuje oszczędność. Niższa cena ułatwia decyzję o wymianie od razu.
- **Uczciwość.** Koszty napraw są oznaczone jako szacunkowe („szac.”), a zamówienie jako demonstracyjne. Nie obiecujemy więcej, niż wiemy.
- **Marka.** Kolory, font (Montserrat) i zaokrąglenia pochodzą z pl.autofixer.com: granat `#1B2431` i pomarańczowe CTA `#EA580C`, w jasnym wariancie. Kontrast tekstu spełnia WCAG AA, czego pilnuje test.

## Uruchomienie

Wymagania: Node 24 (`.nvmrc`) oraz symulator iOS albo emulator Androida z zainstalowanym Expo Go.

```bash
npm install
npx expo start      # potem "i" (iOS) albo "a" (Android)
```

Testy logiki domenowej korzystają z wbudowanego runnera Node, więc nie wymagają żadnego frameworka:

```bash
npm run test:domain
npm run test:theme   # kontrast WCAG AA i limity odbicia sprężyn
npm run typecheck
npm run lint
```

## Co jest na ekranie

- **Stan auta.** Jedna odpowiedź na pytanie „czy z autem wszystko OK”: etykieta stanu, najpilniejsza rzecz do zrobienia („Olej i filtr oleju za 480 km”) i wynik od 0 do 100. Gdy jakaś część wymaga wymiany w ciągu dwóch tygodni, karta robi się czerwona („Pilna wymiana części”).
- **Wymaga wymiany.** Czerwona karta pod stanem auta, osobna dla każdej pilnej wymiany. Mówi, czym grozi dalsza jazda („Zużyty olej niszczy silnik”), zestawia szacowany koszt naprawy po awarii z ceną wymiany teraz (8 000 zł → 231 zł) i pokazuje gotowy zestaw dopasowany do auta. Przy każdym zamienniku widać, o ile jest tańszy od oryginału. Jeden przycisk dodaje cały zestaw do koszyka. Ta sama czerwień wraca w plakietce na przycisku „Dobierz części”, w liście serwisów i w drawerze.
- **Przebieg.** Kierowca aktualizuje go stepperem. Każda zmiana od razu przelicza terminy, kolory, kolejność serwisów i wynik.
- **Pasuje do Twojego auta.** To nie jest sklep. Pokazujemy tylko części kompatybilne z tym konkretnym autem (marka, model, rocznik, kod silnika) i potrzebne do serwisów, które się zbliżają.
- **Serwis.** Pozycje posortowane według pilności. Termin liczy się z tego, co nastąpi pierwsze: kilometrów (przeliczonych na dni na podstawie średniego dziennego przebiegu) albo kalendarza. Po kliknięciu „Zrobione” pozycja płynnie przesuwa się na swoje nowe miejsce.
- **Dobierz części (drawer).** Flow wzorowany na pl.autofixer.com: producent → model → wersja silnikowa → kategoria → części.
  - **Krok 1:** auto jest już wybrane, bo je znamy. Na górze czerwony baner z pilnymi wymianami i przyciskiem „Dodaj wszystko do koszyka”. Do tego wykres zużycia podzespołów (tapnięcie w słupek przenosi do kategorii) i losowa porada mechanika, inna przy każdym otwarciu.
  - **Krok 2:** kafelki kategorii ze zdjęciami.
  - **Krok 3:** tylko części pasujące do auta. Te potrzebne na najbliższy serwis są na górze, a pilne mają czerwony pasek „Wymaga wymiany”. Przy zamiennikach widać przekreśloną cenę oryginału i rabat.
  - **Animacja i gesty:** drawer otwiera się sprężyną bez odbicia (przeregulowanie 0,05%, kroki ok. 2%, pilnuje tego test), a zamyka gestem w dół, szybkim ruchem palca, tapnięciem w tło albo przyciskiem wstecz na Androidzie. Kroki przesuwają się w bok, elementy pojawiają się po kolei.
  - **Haptyka:** przy otwarciu, zamknięciu, przekroczeniu progu zamknięcia, wyborze kategorii, dodaniu do koszyka i zmianie ilości.
- **Koszyk.** Ikona z licznikiem w nagłówku, pasek koszyka w drawerze i szybkie „dodaj” na kartach części. Koszyk to modal ze zmianą ilości i podsumowaniem, które pokazuje też oszczędność na zamiennikach względem oryginałów. Zamówienie jest wyłącznie demonstracyjne.

„Dziś” jest na sztywno ustawione w `src/data/clock.ts`, dzięki czemu demo wygląda tak samo przy każdym uruchomieniu.

## Struktura

```
src/app/        trasy (Expo Router)
src/features/   ekran główny, drawer z doborem części, koszyk
src/components/ wspólne UI (BottomSheet, PressableScale, …)
src/domain/     czysta logika biznesowa + testy (node --test)
src/data/       dane przykładowe
src/theme/      tokeny: kolory, odstępy, typografia, ruch
```

## Kolejne kroki

- Onboarding i profil kierowcy: przy pierwszym uruchomieniu kierowca zakłada profil i wpisuje dane swojego auta (marka, model, rocznik, silnik, przebieg, ostatnie serwisy). Dziś auto i jego historia to dane przykładowe.
- Pełniejsza aktualizacja stanu podzespołów. Dziś przycisk „Zrobione” jest tylko przy pozycjach, które wymagają uwagi, więc nie da się zapisać wymiany części, która jeszcze nie była pilna. Kierowca powinien móc zapisać wymianę każdej części, z datą i przebiegiem.
- Lepszy sposób oznaczania wykonanego serwisu:
  - „Zrobione” wygląda dziś jak etykieta stanu, a nie przycisk, więc trzeba je przeprojektować tak, żeby było jasne, że można je kliknąć.
  - Przypadkowe kliknięcie jest dziś nieodwracalne. Potrzebne jest cofnięcie (np. komunikat z przyciskiem „Cofnij”) i możliwość edycji wpisu później.
- Testy E2E (np. Maestro): otwarcie i zamknięcie drawera, zmiana przebiegu, oznaczenie serwisu jako zrobionego.
- Zdjęcia produktów zamiast ikon kategorii (obecne obrazy to mocki z pl.autofixer.com).
- Wybór innego auta w kroku 1 i trwały zapis koszyka.
- Tryb ciemny: wszystkie kolory są już tokenami w `src/theme`.
- Prawdziwe dane o ryzyku i cenach oryginałów: koszty napraw i ceny OEM w `src/data/replacement.ts` i `src/data/parts.ts` to szacunkowe mocki.
- Trwały zapis zmian (przebieg, wykonane serwisy) w pamięci urządzenia.
