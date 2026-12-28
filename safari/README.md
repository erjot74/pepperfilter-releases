# pepperfilter w Safari na Macu

**[Pobierz pepperfilter 2.2.3 Beta 1 dla Safari (eksperymentalna)](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-safari-2.2.3.zip)** · [Wróć do instrukcji głównej](../README.md)

To instalacja tymczasowa. Możesz wypróbować dodatek bez Xcode i konta deweloperskiego Apple. [Safari usuwa go po 24 godzinach lub po zamknięciu przeglądarki](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), zależnie od tego, co nastąpi wcześniej. Przed zamknięciem Safari wyeksportuj ustawienia, które chcesz zachować.

## Jak włączyć rozszerzenie

1. Pobierz ZIP z linku powyżej. Jeśli Safari go rozpakuje, zachowaj folder z plikiem `manifest.json`.
2. W **Safari → Settings → Advanced** zaznacz **Show features for web developers**. Jeśli widzisz już kartę **Developer**, pomiń ten krok.
3. W **Settings → Developer** kliknij **Add Temporary Extension…**. Potwierdź komunikat Safari i wskaż pobrany ZIP lub rozpakowany folder.
4. W **Settings → Extensions → Temporary** włącz **pepperfilter**. Jeśli używasz kilku profili, w **Manage Profiles…** wybierz ten, w którym otwierasz Pepper.pl.

   <img src="images/rozszerzenia.png" alt="Ustawienia rozszerzeń Safari. Pepperfilter jest włączony w profilu Personal w sekcji Temporary, nad listą Installed." width="836">

5. Otwórz [Pepper.pl](https://www.pepper.pl/) i kliknij papryczkę na pasku narzędzi Safari. Gdy pojawi się pytanie o dostęp do **pepper.pl**, wybierz **Always Allow on This Website**. To druga opcja. Dostęp do wszystkich witryn jest zbędny.

   <img src="images/dostep.png" alt="Safari pyta o dostęp do pepper.pl. Drugi przycisk to Always Allow on This Website." width="316">

6. Odśwież kartę za pomocą **⌘R**. Obok strzałek głosowania powinna pojawić się papryczka. Kliknij ją, żeby ukryć ofertę lub zablokować sklep.

![Przycisk pepperfilter obok głosów na liście okazji w Safari](images/okazje.png)

**Nie widać papryczki?** Sprawdź **Safari → Settings → Extensions → pepperfilter → Edit Websites…** i zezwól na działanie na Pepper.pl. Odśwież stronę. W preferencjach dodatku pozostaw wyłączoną opcję „Wyłącz menu przy ofertach”.

## Filtry i kopie ustawień

W wersji 2.2.3 Beta 1 kliknij papryczkę na pasku Safari. Nowy panel pokazuje od razu ukryte okazje wraz z powodami i przyciskami **Przywróć**. Listę możesz zwinąć. Wąski panel układa wybór sklepu i okazji pionowo. Po wstrzymaniu filtrowania wyświetla komunikat o pauzie. W panelu możesz rozdzielać frazy przecinkami lub wpisywać je w osobnych wierszach. Po wpisaniu `TCL, Hisense, 1,5 l` i kliknięciu **Dodaj** powstaną trzy frazy — `TCL`, `Hisense` i `1,5 l`. Przecinek między cyframi pozostaje częścią liczby.

Wybierz **Ustawienia → Listy blokad**. Tutaj każdy wiersz to jedna fraza. Dzięki temu po imporcie starszej kopii `Samsung, Xiaomi` nadal oznacza jedną frazę. Jeśli chcesz blokować obie marki osobno, kliknij **Rozdziel po przecinkach** i potwierdź zmianę. Przycisk działa na całym polu. Osobno możesz rozdzielić wyjątki.

W **Warunkach ofert** możesz ustawić przedział cenowy i ukryć oferty sponsorowane.

<details>
<summary>Zobacz warunki ofert w Safari</summary>

![Ustawienia progów, cen i kategorii oraz opcja Ukryj sponsorowane](images/ustawienia.png)

</details>

Safari przechowuje profile i filtry lokalnie. [Funkcja storage.sync w Safari nie synchronizuje danych między urządzeniami](https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility). W sekcji **Profile i kopie** użyj **Eksportuj JSON**, a po ponownej instalacji wybierz **Importuj JSON**. Wyeksportuj osobno każdy potrzebny profil.

## Jak odtworzyć paczkę

Wykonaj [instrukcję budowania z repozytorium](../docs/rozwoj.md#budowanie-z-repozytorium). Skrypt [build.py](../build.py) tworzy ZIP dla Safari w katalogu `dist/`. Porównaj sumę z [SHA256SUMS.txt wydania 2.2.3](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/SHA256SUMS.txt). Dla wcześniejszej wersji zachowano [procedurę odtworzenia 2.1.8 Beta 1](../docs/rozwoj.md#jak-odtworzyć-dokładne-sumy-wersji-218-beta-1).

### Archiwalna instrukcja dla 2.1.7

Punktem wyjścia jest [ZIP Chromium 2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-chromium-2.1.7.zip). Możesz go też zbudować z [oryginalnych źródeł](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-2.1.7-source.zip) zgodnie z dołączoną instrukcją.

[Skrypt](build.py) sprawdza SHA-256 paczki Chromium, usuwa opcję `open_in_tab` i ogranicza uprawnienia do tych samych dwóch adresów co skrypt filtrujący (`https://pepper.pl/*` i `https://www.pepper.pl/*`). [Poprawka panelu](panel.patch) ukrywa synchronizację w Safari, obsługuje brak dostępu do aktywnej karty i dostosowuje widok do wąskiego okna. Kod filtrowania pozostaje bez zmian.

Uruchom w katalogu `safari` z Pythonem 3 i Gitem. Podaj ścieżkę do pobranego pliku Chromium. Skrypt tworzy nowy plik i odmawia nadpisania istniejącego.

```sh
python3 build.py ~/Downloads/pepperfilter-chromium-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
shasum -a 256 pepperfilter-safari-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
```

SHA-256 paczki Safari w repozytorium wynosi `7f387909207e860902f3c20c5be91fe4d0851e2c87e097d8da570d8ad5f2918d`. Jeśli biblioteki kompresji dają inne sumy, porównaj zawartość obu archiwów po rozpakowaniu.

## Sprawdzone wersje

| pepperfilter | macOS | Safari | Co sprawdzono w Safari |
| --- | --- | --- | --- |
| 2.1.7 | 27.3 | 27.3 | Instalacja tymczasowa, dostęp do Pepper.pl, ustawienia i menu przy ofertach na stronie głównej i w wynikach wyszukiwania. |
| 2.1.8 Beta 1 | 27.3 | 27.3 | Aktualizacja lokalnie podpisanej aplikacji z 2.1.7, działanie po restarcie Safari, filtrowanie wyników wyszukiwania oraz eksport i import JSON. |

W 2.1.8 Beta 1 wpisanie `TCL, Hisense, 1,5 l` w panelu utworzyło trzy frazy. Po imporcie kopii w formacie 2.1.7 fraza `Samsung, Xiaomi` i wyjątek `TCL, Hisense` pozostały pojedynczymi wpisami. Po przywróceniu kopii wartości wszystkich 21 pól zgadzały się z oryginałem.

Testy WebKit obu wersji przeszły na Macu z Apple Silicon, macOS 27.3 (26C62) i Xcode 27.3. Wersja 15.4 to minimalna wersja macOS ustawiona przy kompilacji. Działanie na macOS 15.4 i na komputerach z procesorem Intel wymaga osobnego sprawdzenia.

## Test w WebKit

Na Macu z Xcode i SDK macOS 15.4 lub nowszym uruchom w katalogu `safari` poniższe polecenia. Test działa w osobnej sesji WebKit na lokalnych przykładach ofert. Symuluje wybór pliku i potwierdzenie importu. Nie zmienia ustawień Safari.

```sh
swiftc -target "$(uname -m)-apple-macosx15.4" -parse-as-library WebKitSmoke.swift -o /tmp/pepperfilter-webkit
/tmp/pepperfilter-webkit ../dist/pepperfilter-safari-2.2.3.zip --reinject
```

[Test](WebKitSmoke.swift) sprawdza uprawnienia rozszerzenia, panel, listę ukrytych ofert, licznik, doładowanie kolejnej oferty, pauzę i przywracanie profilu. Sprawdza też eksport i import JSON oraz zachowanie ustawień po anulowaniu importu lub wskazaniu błędnego pliku. Od 2.1.8 obejmuje również oba separatory fraz, liczby dziesiętne, powtórzenia i rozdzielanie wyjątków.

## Testowa aplikacja macOS

[Skrypt](build_macos.py) tworzy tymczasowy projekt Xcode z ZIP-a Safari, buduje aplikację i sprawdza wersję, podpis ad hoc oraz zgodność plików rozszerzenia z ZIP-em. Wymaga Pythona 3 i Xcode. Nie korzysta z certyfikatu dewelopera. Po zbudowaniu ZIP-a uruchom w katalogu `safari` poniższe polecenie.

```sh
python3 build_macos.py ../dist/pepperfilter-safari-2.2.3.zip /tmp/pepperfilter-test
```

Skrypt wykrywa narzędzie dostępne w Xcode (`safari-web-extension-packager` lub starsze `safari-web-extension-converter`).

Wynik znajdziesz w `/tmp/pepperfilter-test/PepperFilter-macOS-test-2.2.3.zip`. Skrypt nie nadpisuje istniejącej paczki.

[GitHub Actions](../.github/workflows/testy.yml) korzysta z tego samego ZIP-a Safari, który przechodzi test WebKit. W podsumowaniu znajdziesz wersje macOS, Safari i Xcode na maszynie testowej. Po udanym zbudowaniu aplikacji w sekcji **Artifacts** przez 7 dni dostępny jest osobny pakiet `pepperfilter-macos-test-<wersja>`. Zawiera ZIP z aplikacją i plik `SHA256SUMS.txt`. Po rozpakowaniu artefaktu sprawdzisz sumę poleceniem `shasum -a 256 -c SHA256SUMS.txt`.

**Paczka macOS służy wyłącznie do testów.** Podpis ad hoc nie zapewnia stałej instalacji w Safari. Workflow nie publikuje aplikacji w wydaniach GitHub. Do dystrybucji poza Mac App Store potrzebne są podpis Developer ID Application i notaryzacja. [Instrukcja dystrybucji Apple](https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension).

## Lokalny projekt Xcode i podpis Apple Development

Po [zbudowaniu rozszerzenia](../docs/rozwoj.md#budowanie-z-repozytorium) uruchom w głównym katalogu repozytorium poniższe polecenie. Wybierz własny, unikalny identyfikator aplikacji. Projekt powstanie poza repozytorium i będzie korzystał z plików w `dist/safari/`.

```sh
mkdir -p "$HOME/Developer"
xcrun safari-web-extension-packager "$PWD/dist/safari" --project-location "$HOME/Developer" --app-name PepperFilter --macos-only --swift
```

Jeśli Xcode nie znajduje `safari-web-extension-packager`, w powyższym poleceniu użyj `safari-web-extension-converter`.

1. W Xcode otwórz **Signing & Capabilities** kolejno dla aplikacji i rozszerzenia. Wybierz ten sam zespół w **Team** i sprawdź, czy oba komponenty używają podpisu **Apple Development**. Potrzebujesz własnej tożsamości deweloperskiej skonfigurowanej w Xcode.
2. Wyeksportuj ustawienia poprzedniej kopii do JSON i wyłącz ją w Safari. W Xcode wybierz schemat **PepperFilter**, urządzenie **My Mac** i **Product → Run**.
3. W **Safari → Settings → Extensions** włącz rozszerzenie i zezwól na działanie na Pepper.pl. Po ponownym uruchomieniu Safari sprawdź, czy dodatek pozostaje aktywny.

Przy kolejnej aktualizacji uruchom ponownie `python3 build.py` i zbuduj aplikację w tym samym projekcie. Jeśli zmieniła się lista plików rozszerzenia, sprawdź też zasoby w Xcode. [Tworzenie projektu](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari) i [uruchamianie rozszerzenia](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) opisuje Apple.
