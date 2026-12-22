# pepperfilter w Safari na Macu

**[Pobierz pepperfilter 2.1.8 Beta 1 dla Safari (ZIP)](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-safari-2.1.8.zip)** · [Wróć do instrukcji głównej](../README.md)

| Chcę | Co wybrać |
| --- | --- |
| Wypróbować dodatek bez Xcode | [Tymczasowe rozszerzenie](#jak-włączyć-rozszerzenie) |
| Zbudować aplikację do testów | [Finder, Terminal lub gotowy ZIP](#testowa-aplikacja-macos) |
| Podpisać aplikację własnym certyfikatem | [Projekt w Xcode](#lokalny-projekt-xcode-i-podpis-apple-development) |

[Safari usuwa tymczasowe rozszerzenie po 24 godzinach lub po zamknięciu przeglądarki](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), zależnie od tego, co nastąpi wcześniej. Przed zamknięciem Safari [zapisz kopię ustawień](#filtry-i-kopie-ustawień).

## Jak włączyć rozszerzenie

1. Pobierz ZIP z linku powyżej. Jeśli Safari go rozpakuje, zachowaj folder z plikiem `manifest.json`.
2. W **Safari → Settings → Advanced** zaznacz **Show features for web developers**. Jeśli widzisz już kartę **Developer**, pomiń ten krok.
3. W **Settings → Developer** kliknij **Add Temporary Extension…**. Potwierdź komunikat Safari i wskaż pobrany ZIP lub rozpakowany folder.
4. W **Settings → Extensions → Temporary** włącz **pepperfilter**. Jeśli używasz kilku profili, w **Manage Profiles…** wybierz ten, w którym otwierasz Pepper.pl.

   <img src="images/rozszerzenia.png" alt="Ustawienia rozszerzeń Safari. Pepperfilter jest włączony w profilu Personal w sekcji Temporary, nad listą Installed." width="836">

5. Otwórz [Pepper.pl](https://www.pepper.pl/) i kliknij papryczkę na pasku narzędzi Safari. Gdy pojawi się pytanie o dostęp do **pepper.pl**, wybierz **Always Allow on This Website**. Dostęp do wszystkich witryn jest zbędny.

   <img src="images/dostep.png" alt="Safari pyta o dostęp do pepper.pl. Drugi przycisk to Always Allow on This Website." width="316">

6. Odśwież kartę za pomocą **⌘R**. Obok strzałek głosowania powinna pojawić się papryczka. Kliknij ją, żeby ukryć ofertę lub zablokować sklep.

![Przycisk pepperfilter obok głosów na liście okazji w Safari](images/okazje.png)

**Nie widać papryczki?** Sprawdź **Safari → Settings → Extensions → pepperfilter → Edit Websites…** i zezwól na działanie na Pepper.pl. Odśwież stronę. W preferencjach dodatku pozostaw wyłączoną opcję „Wyłącz menu przy ofertach”.

## Filtry i kopie ustawień

Kliknij papryczkę na pasku Safari. W panelu możesz rozdzielać frazy przecinkami lub wpisywać je w osobnych wierszach. Po wpisaniu `TCL, Hisense, 1,5 l` i kliknięciu **Dodaj** powstaną trzy frazy — `TCL`, `Hisense` i `1,5 l`. Przecinek między cyframi pozostaje częścią liczby.

Wybierz **Wszystkie ustawienia → Listy blokad**. Tutaj każdy wiersz to jedna fraza. Dzięki temu po imporcie starszej kopii `Samsung, Xiaomi` nadal oznacza jedną frazę. Jeśli chcesz blokować obie marki osobno, kliknij **Rozdziel po przecinkach** i potwierdź zmianę. Przycisk działa na całym polu. Osobno możesz rozdzielić wyjątki.

W **Warunkach ofert** możesz ustawić przedział cenowy i ukryć oferty sponsorowane.

<details>
<summary>Zobacz warunki ofert w Safari</summary>

![Ustawienia progów, cen i kategorii oraz opcja Ukryj sponsorowane](images/ustawienia.png)

</details>

Safari przechowuje profile i filtry lokalnie. [Funkcja storage.sync w Safari nie synchronizuje danych między urządzeniami](https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility). W sekcji **Profile i kopie** użyj **Eksportuj JSON**, a po ponownej instalacji wybierz **Importuj JSON**. Wyeksportuj osobno każdy potrzebny profil.

## Testowa aplikacja macOS

1. Zainstaluj pełne Xcode i Pythona 3. Uruchom Xcode raz, aby dokończyć instalację.
2. Na [stronie projektu w gałęzi beta](https://github.com/erjot74/pepperfilter-releases/tree/beta) wybierz **Code → Download ZIP** i rozpakuj źródła.
3. Otwórz folder z plikiem `Build macOS.command`. W tym folderze wykonuj też polecenia Terminala.

### Ze źródeł

Zainstaluj też Node.js i npm (testowaliśmy Node.js 24 i npm 11). Przy pierwszym uruchomieniu npm może potrzebować internetu do pobrania zależności.

- **Finder** — kliknij dwukrotnie [Build macOS.command](../Build%20macOS.command). Po udanej kompilacji Finder zaznaczy gotowe archiwum.
- **Terminal** — uruchom poniższe polecenie. Wybierz tę opcję również wtedy, gdy Node.js działa tylko w Terminalu lub plik `.command` nie ma uprawnień do uruchomienia.

```sh
npm run build:macos
```

[Skrypt](build_macos.py) instaluje zależności z pliku blokady i buduje rozszerzenie w katalogu tymczasowym. Nie wymaga wcześniejszego `npm ci`. Wykrywa wersję i narzędzie dostępne w Xcode (`safari-web-extension-packager` lub starsze `safari-web-extension-converter`).

### Z gotowego ZIP-a Safari

Wystarczą Xcode, Python 3 i [skrypt z tego repozytorium](build_macos.py). Pobierz z [tego samego wydania](https://github.com/erjot74/pepperfilter-releases/releases) ZIP dla Safari i `SHA256SUMS.txt`. Zachowaj nierozpakowany ZIP. Dostosuj ścieżkę poniżej i porównaj wynik `shasum` z wpisem dla Safari w `SHA256SUMS.txt`. Jeśli sumy się różnią, przerwij.

```sh
zip="$HOME/Downloads/pepperfilter-safari-2.1.8.zip"
shasum -a 256 "$zip"
```

<!-- end downloads -->

Po sprawdzeniu sumy uruchom w tym samym oknie Terminala poniższe polecenie. Ten wariant pomija Node.js i npm.

```sh
python3 safari/build_macos.py "$zip"
```

### Wynik i uruchomienie

Skrypt zapisuje każdy wynik w osobnym podkatalogu `dist/macos/`. Znajdziesz tam `PepperFilter-macOS-test-<wersja>.zip`. Przed zapisaniem wyniku skrypt sprawdza wersję, podpis ad hoc aplikacji i rozszerzenia oraz zgodność zasobów z ZIP-em Safari.

1. Zapisz kopię ustawień i wyłącz poprzednią kopię dodatku.
2. Rozpakuj archiwum, otwórz `PepperFilter.app` i przejdź do ustawień rozszerzeń Safari.
3. Przy testach bez certyfikatu postępuj według [instrukcji Apple](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension). Opcja **Allow unsigned extensions** resetuje się po zamknięciu Safari.
4. Włącz pepperfilter, zezwól na działanie na Pepper.pl i odśwież kartę.

**To aplikacja do testów.** Podpis ad hoc nie zapewnia stałej instalacji. Do [dystrybucji poza Mac App Store](https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension) potrzebne są podpis Developer ID Application i notaryzacja.

<details>
<summary>Gotowa aplikacja z GitHub Actions i własny katalog wynikowy</summary>

Po udanym zadaniu WebKit w [GitHub Actions](https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml) pobierz z sekcji **Artifacts** paczkę `pepperfilter-macos-test-<wersja>` (dostępna przez 7 dni). W rozpakowanym katalogu uruchom `shasum -a 256 -c SHA256SUMS.txt`. Workflow podaje wersje macOS, Safari i Xcode w podsumowaniu. Nie publikuje aplikacji w wydaniach.

Aby wskazać katalog wynikowy tak jak w GitHub Actions, użyj `python3 safari/build_macos.py "$zip" macos`. Skrypt odmówi nadpisania istniejącego pliku.

</details>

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

## Jak odtworzyć paczkę

[Budowanie z repozytorium](../docs/rozwoj.md#budowanie-z-repozytorium) tworzy ZIP dla Safari w katalogu `dist/`. Porównaj jego sumę z `SHA256SUMS.txt` dla tej samej wersji. Dla 2.1.8 Beta 1 obowiązuje [osobna procedura](../docs/rozwoj.md#jak-odtworzyć-dokładne-sumy-wersji-218-beta-1).

## Test w WebKit

Na Macu z Xcode i SDK macOS 15.4 lub nowszym po [zbudowaniu rozszerzenia ze źródeł](../docs/rozwoj.md#budowanie-z-repozytorium) wykonaj w głównym katalogu repozytorium poniższe polecenia. Test działa w osobnej sesji WebKit na lokalnych przykładach ofert. Symuluje wybór pliku i potwierdzenie importu. Nie zmienia ustawień Safari.

```sh
version=$(node -p "require('./package.json').version")
swiftc -target "$(uname -m)-apple-macosx15.4" -parse-as-library safari/WebKitSmoke.swift -o /tmp/pepperfilter-webkit
/tmp/pepperfilter-webkit "$PWD/dist/pepperfilter-safari-$version.zip"
```

[Test](WebKitSmoke.swift) sprawdza uprawnienia rozszerzenia, panel, listę ukrytych ofert, licznik, doładowanie kolejnej oferty, pauzę i przywracanie profilu. Sprawdza też eksport i import JSON oraz zachowanie ustawień po anulowaniu importu lub wskazaniu błędnego pliku. Od 2.1.8 obejmuje również oba separatory fraz, liczby dziesiętne, powtórzenia i rozdzielanie wyjątków.

## Sprawdzone wersje

| pepperfilter | macOS | Safari | Co sprawdzono w Safari |
| --- | --- | --- | --- |
| 2.1.7 | 27.3 | 27.3 | Instalacja tymczasowa, dostęp do Pepper.pl, ustawienia i menu przy ofertach na stronie głównej i w wynikach wyszukiwania. |
| 2.1.8 Beta 1 | 27.3 | 27.3 | Aktualizacja lokalnie podpisanej aplikacji z 2.1.7, działanie po restarcie Safari, filtrowanie wyników wyszukiwania oraz eksport i import JSON. |

W 2.1.8 Beta 1 wpisanie `TCL, Hisense, 1,5 l` w panelu utworzyło trzy frazy. Po imporcie kopii w formacie 2.1.7 fraza `Samsung, Xiaomi` i wyjątek `TCL, Hisense` pozostały pojedynczymi wpisami. Po przywróceniu kopii wartości wszystkich 21 pól zgadzały się z oryginałem.

Testy WebKit obu wersji przeszły na Macu z Apple Silicon, macOS 27.3 (26C62) i Xcode 27.3. Wersja 15.4 to minimalna wersja macOS ustawiona przy kompilacji. Działanie na macOS 15.4 i na komputerach z procesorem Intel wymaga osobnego sprawdzenia.

<details>
<summary>Archiwalna instrukcja dla 2.1.7</summary>

Punktem wyjścia jest [ZIP Chromium 2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-chromium-2.1.7.zip). Możesz go też zbudować z [oryginalnych źródeł](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-2.1.7-source.zip) zgodnie z dołączoną instrukcją.

[Skrypt](build.py) sprawdza SHA-256 paczki Chromium, usuwa opcję `open_in_tab` i ogranicza uprawnienia do tych samych dwóch adresów co skrypt filtrujący (`https://pepper.pl/*` i `https://www.pepper.pl/*`). [Poprawka panelu](panel.patch) ukrywa synchronizację w Safari, obsługuje brak dostępu do aktywnej karty i dostosowuje widok do wąskiego okna. Kod filtrowania pozostaje bez zmian.

Uruchom w katalogu `safari` z Pythonem 3 i Gitem. Podaj ścieżkę do pobranego pliku Chromium. Skrypt tworzy nowy plik i odmawia nadpisania istniejącego.

```sh
python3 build.py ~/Downloads/pepperfilter-chromium-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
shasum -a 256 pepperfilter-safari-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
```

SHA-256 paczki Safari w repozytorium wynosi `7f387909207e860902f3c20c5be91fe4d0851e2c87e097d8da570d8ad5f2918d`. Jeśli biblioteki kompresji dają inne sumy, porównaj zawartość obu archiwów po rozpakowaniu.

</details>
