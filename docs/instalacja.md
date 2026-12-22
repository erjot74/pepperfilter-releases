# Instalacja i aktualizacja pepperfilter

[← Pobierz dodatek](../README.md#pobierz-218-beta-1) · [Firefox](#firefox-142-lub-nowszy) · [Chrome](#google-chrome) · [Edge](#microsoft-edge) · [Safari](../safari/README.md)

Wersja 2.1.8 Beta 1 jest przeznaczona na komputery. Nie wymaga konta GitHub ani Mozilla. Poniższe kroki dotyczą Windows. Pakietu Desktop 2.1.8 nie testowaliśmy na macOS ani w Linuksie. Na Macu skorzystaj z [instrukcji dla Safari ze zrzutami ekranu](../safari/README.md).

## Kopia ustawień

Kliknij papryczkę na pasku i wybierz **Wszystkie ustawienia → Profile i kopie**.

- **Eksportuj wszystko** zapisuje bieżące ustawienia i wszystkie profile w pliku `pepperfilter-profiles.json` (do 10 MB).
- **Eksportuj ustawienia** zapisuje tylko bieżące ustawienia w pliku `pepperfilter.json` (do 1 MB). Ten format obsługują też starsze wersje.
- Jeśli masz tylko przycisk **Eksportuj JSON** (np. w 2.1.9 Beta 1), zapisz najpierw bieżące ustawienia. Potem zastosuj kolejno każdy profil i zapisz go w osobnym pliku.

Pełną kopię wczytasz w wersji z przyciskiem **Eksportuj wszystko**. Wybierz **Importuj JSON** i sprawdź listę zmian. Po potwierdzeniu dodatek zastąpi bieżące ustawienia i profile o identycznych nazwach, doda nowe i zachowa pozostałe. Starszy plik zmieni tylko bieżące ustawienia.

Pliki mogą zawierać nicki i tytuły ofert. Przechowuj je w bezpiecznym miejscu. Przed aktualizacją wyłącz poprzednią kopię dodatku lub skrypt.

W Firefoksie i Safari wyeksportuj ustawienia również przed zakończeniem sesji z dodatkiem tymczasowym. W Safari ustawienia pozostają na urządzeniu. W innych przeglądarkach możesz dodatkowo wybrać **Wyślij** i potwierdzić zapis bieżących ustawień bez profili w pamięci synchronizacji. [Więcej o prywatności](../PRIVACY.md)

## Przygotowanie plików

1. Pobierz ZIP dla swojej przeglądarki lub pakiet Desktop z [tabeli pobierania](../README.md#pobierz-218-beta-1). Pomiń archiwa „Source code”.
2. Kliknij ZIP prawym przyciskiem, wybierz **Wyodrębnij wszystkie** i wskaż nowy folder, np. `Dokumenty\pepperfilter\2.1.8`.
3. Odszukaj `manifest.json`. W pojedynczej paczce jest bezpośrednio w rozpakowanym folderze. Pakiet Desktop zawiera `START.txt` oraz foldery `Firefox` i `Chrome-Edge`. W Chrome i Edge pozostaw folder w tym samym miejscu po instalacji.

[Jak sprawdzić zawartość ZIP-a i sumę SHA-256](rozwoj.md#jak-sprawdzić-kod-przed-instalacją)

## Firefox 142 lub nowszy

1. [Rozpakuj ZIP](#przygotowanie-plików). Na pasku adresu wpisz `about:debugging#/runtime/this-firefox`. Możesz też otworzyć `about:debugging` i wybrać **Ten Firefox**.
2. Kliknij **Wczytaj tymczasowy dodatek…** (Load Temporary Add-on).
3. Otwórz rozpakowany folder (w pakiecie Desktop wybierz `Firefox`), zaznacz **plik** `manifest.json` i kliknij **Otwórz**. Sprawdź, czy pepperfilter jest na liście tymczasowych rozszerzeń.
4. Otwórz [Pepper.pl](https://www.pepper.pl/) lub odśwież kartę. W menu rozszerzeń pod ikoną puzzla możesz przypiąć pepperfilter do paska.

**Po ponownym uruchomieniu Firefoksa** powtórz kroki 1–4. Nie trzeba ponownie pobierać ZIP-a. Przed restartem warto wyeksportować ustawienia.

## Google Chrome

1. [Rozpakuj ZIP](#przygotowanie-plików). Na pasku adresu wpisz `chrome://extensions/`.
2. W prawym górnym rogu włącz **Tryb dewelopera** (Developer mode).
3. Kliknij **Załaduj rozpakowane** (Load unpacked). Wskaż **folder** zawierający `manifest.json` (w pakiecie Desktop to `Chrome-Edge`). Kliknij **Wybierz folder**.
4. Sprawdź, czy karta pepperfilter pokazuje wersję 2.1.8 i włączony przełącznik. W menu puzzla kliknij pinezkę przy pepperfilter. Odśwież [Pepper.pl](https://www.pepper.pl/).

## Microsoft Edge

1. [Rozpakuj ZIP](#przygotowanie-plików). Na pasku adresu wpisz `edge://extensions/`.
2. Włącz **Tryb dewelopera** (Developer mode). Jeśli nie widzisz przełącznika, rozwiń menu po lewej.
3. Kliknij **Załaduj rozpakowane** (Load unpacked). Zaznacz **folder** z plikiem `manifest.json` (w pakiecie Desktop to `Chrome-Edge`) i potwierdź wybór.
4. Sprawdź, czy pepperfilter 2.1.8 jest włączony. W menu **Rozszerzenia** wybierz wyświetlanie pepperfilter na pasku narzędzi. Odśwież [Pepper.pl](https://www.pepper.pl/).

## Safari na Macu

[Wczytaj dodatek tymczasowy w Safari](../safari/README.md). Otwórz Pepper.pl, kliknij papryczkę na pasku i wybierz **Always Allow on This Website**. Rozszerzenie z ZIP-a działa do zamknięcia Safari lub przez 24 godziny, zależnie od tego, co nastąpi wcześniej.

## Przywracanie ustawień

Wybierz **Wszystkie ustawienia → Profile i kopie → Importuj JSON**, wskaż plik i potwierdź zmianę. Aby wrócić do poprzedniej wersji, wyłącz nową kopię i włącz starą. W Firefoksie wskaż ponownie manifest poprzedniej wersji.

## Jeśli coś nie działa

- **Brak manifestu** – upewnij się, że ZIP jest rozpakowany. W Firefoksie wybierasz plik, a w Chrome i Edge folder zawierający ten plik. W osobnej paczce dla jednej przeglądarki manifest leży bezpośrednio w rozpakowanym katalogu.
- **Nie widać papryczki** – otwórz listę okazji na Pepper.pl, odśwież ją i sprawdź dostęp rozszerzenia do witryny. Włącz filtrowanie. W **Preferencjach** opcja „Wyłącz menu przy ofertach” powinna być odznaczona.
- **Dwa przyciski przy ofercie** – sprawdź, czy jednocześnie działa starsza kopia dodatku lub skrypt użytkownika.
- **Komputer służbowy blokuje instalację** – skonsultuj się z administratorem.

[Jak zgłosić błąd](../README.md#pomoc-i-prywatność) · [Pierwszy filtr](../README.md#pierwszy-filtr)
