# Budowanie, weryfikacja i testy

[← pepperfilter](../README.md) · [Budowanie](#budowanie-z-repozytorium) · [Weryfikacja](#jak-sprawdzić-kod-przed-instalacją) · [Testy ręczne](#co-sprawdzić-w-kilka-minut)

## Kod źródłowy

Kod możesz czytać bezpośrednio na GitHubie. W [manifeście](../src/manifest.json) sprawdzisz uprawnienia, w [filter.js](../src/filter.js) obsługę ofert, w [common.js](../src/common.js) reguły filtrowania, a w [panel.js](../src/panel.js) ustawienia. Zobacz też [obsługę wiadomości](../src/background.js), [testy](../test.cjs) i [zasady prywatności](../PRIVACY.md).

Gałąź [main](https://github.com/erjot74/pepperfilter-releases/tree/main) zawiera kod aktualnego wydania publicznego. [beta](https://github.com/erjot74/pepperfilter-releases/tree/beta) służy do testów przed kolejnym wydaniem. Obie mogą wskazywać ten sam kod.

| Wydanie | Kod w GitHubie | Porównanie |
| --- | --- | --- |
| [2.2.3 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.2.3-beta.1) | [Źródła 2.2.3](https://github.com/erjot74/pepperfilter-releases/tree/v2.2.3-beta.1) | [Zmiany od 2.2.2](https://github.com/erjot74/pepperfilter-releases/compare/v2.2.2-beta.1...v2.2.3-beta.1) |
| [2.2.2 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.2.2-beta.1) | [Źródła 2.2.2](https://github.com/erjot74/pepperfilter-releases/tree/v2.2.2-beta.1) | [Zmiany od 2.2.1](https://github.com/erjot74/pepperfilter-releases/compare/v2.2.1-beta.1...v2.2.2-beta.1) |
| [2.2.1 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.2.1-beta.1) | [Źródła 2.2.1](https://github.com/erjot74/pepperfilter-releases/tree/v2.2.1-beta.1) | [Zmiany od 2.2.0](https://github.com/erjot74/pepperfilter-releases/compare/v2.2.0-beta.1...v2.2.1-beta.1) |
| [2.2.0 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.2.0-beta.1) | [Źródła 2.2.0](https://github.com/erjot74/pepperfilter-releases/tree/v2.2.0-beta.1) | [Zmiany od 2.1.10](https://github.com/erjot74/pepperfilter-releases/compare/v2.1.10-beta.1...v2.2.0-beta.1) |
| [2.1.10 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.10-beta.1) | [Źródła 2.1.10](https://github.com/erjot74/pepperfilter-releases/tree/v2.1.10-beta.1) | [Zmiany od 2.1.9](https://github.com/erjot74/pepperfilter-releases/compare/v2.1.9-beta.1...v2.1.10-beta.1) |
| [2.1.9 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.9-beta.1) | [Źródła 2.1.9](https://github.com/erjot74/pepperfilter-releases/tree/v2.1.9-beta.1) | [Zmiany od 2.1.8](https://github.com/erjot74/pepperfilter-releases/compare/8882cbd14d172a75f2f05030ed9cee97f7bceeef...v2.1.9-beta.1) |
| [2.1.8 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.8-beta.1) | [Źródła 2.1.8](https://github.com/erjot74/pepperfilter-releases/tree/8882cbd14d172a75f2f05030ed9cee97f7bceeef) | [Zmiany od 2.1.7](https://github.com/erjot74/pepperfilter-releases/compare/317e88e92c46e9df2838e7329c9bb0509718b735...8882cbd14d172a75f2f05030ed9cee97f7bceeef) |
| [2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.7-beta.1) | [Źródła 2.1.7](https://github.com/erjot74/pepperfilter-releases/tree/317e88e92c46e9df2838e7329c9bb0509718b735) | [Zmiany od 2.1.6](https://github.com/erjot74/pepperfilter-releases/compare/7b00d3eb2d7a381ccf44f5885ebc611cf76d0d46...317e88e92c46e9df2838e7329c9bb0509718b735) |
| [2.1.6 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.6-beta.1) | [Źródła 2.1.6](https://github.com/erjot74/pepperfilter-releases/tree/7b00d3eb2d7a381ccf44f5885ebc611cf76d0d46) | Pierwsza publiczna beta |

W trzech pierwszych wydaniach kod był dołączony osobno jako ZIP. Ich oryginalne tagi `v…` zachowują dawny stan repozytorium. Linki w tabeli wskazują konkretne commity ze źródłami, więc pozostaną aktualne po zmianach w `main`. W katalogu `safari/` pozostały również archiwalne materiały z 2.1.7. Aktualną wersję dla Safari buduje [build.py](../build.py) z tego samego katalogu `src/` co pozostałe wersje.

## Budowanie z repozytorium

Użyj Gita, Node.js 24, npm 11 i Pythona 3.12. W świeżym katalogu wykonaj poniższe polecenia.

```bash
git clone https://github.com/erjot74/pepperfilter-releases.git
cd pepperfilter-releases
npm ci --ignore-scripts
python3 build.py
npm test
npm run lint
```

Gotowe paczki znajdziesz w `dist/`. W Firefoksie i Chromium skrypt [bundle.cjs](../bundle.cjs) łączy RE2JS z kodem z `src/common.js` w pliku `engine.js`. [GitHub Actions](https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml) buduje paczki z plików w Git. Dla 2.2.1 Beta 1 porównaj sumy ZIP-ów z plikiem SHA256SUMS.txt wydania. Aby odtworzyć wszystkie pięć paczek, uruchom dodatkowo `python3 package_release.py --dist dist` z czystego checkoutu tagu (wymaga Git). Niżej zachowaliśmy osobną procedurę odtwarzania 2.1.8.

W paczce Safari `engine.js` zawiera samą bibliotekę RE2JS. Skrypt `build.py` dołącza `common.js` do `panel.js` i `filter.js`. Każdy z tych skryptów ma własny zakres zmiennych i uruchamia się raz na dokument.

## Jak sprawdzić kod przed instalacją?

Rozpakuj ZIP dla swojej przeglądarki. W paczce Desktop wybierz folder `Firefox` lub `Chrome-Edge`. W pliku `manifest.json` sprawdzisz uprawnienia i zakres działania. Kod uruchamiany przez przeglądarkę znajdziesz w `filter.js`, `engine.js`, `background.js` i `panel.js`. Plik `engine.js` zawiera również bibliotekę RE2JS.

W Windows sprawdzisz pakiet Desktop 2.2.3 w PowerShellu.

```powershell
Get-FileHash .\pepperfilter-Desktop-2.2.3.zip -Algorithm SHA256
```

Porównaj wynik z [SHA256SUMS.txt wydania 2.2.3 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/SHA256SUMS.txt). W tym pliku znajdziesz sumy wszystkich pięciu paczek. Dla wcześniejszej wersji 2.1.8 zachowano [jej oryginalne sumy](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/SHA256SUMS.txt).

## Jak odtworzyć dokładne sumy wersji 2.1.8 Beta 1

W tej becie esbuild zapisał w komentarzu w `engine.js` ścieżkę do zależności. Zwykła instalacja npm daje ten sam kod z innym komentarzem. Aby sprawdzić zgodność paczek z wydaniem, wykonaj poniższe polecenia w pustym katalogu w Linuksie (Node.js 24, npm 11, Python 3.12). Nazwa folderu `v217` odtwarza ścieżkę. Wszystkie zależności pochodzą z pliku blokady 2.1.8.

```bash
mkdir -p v217 work
git clone https://github.com/erjot74/pepperfilter-releases.git work/project
cd work/project
git switch --detach 8882cbd14d172a75f2f05030ed9cee97f7bceeef
npm ci --ignore-scripts
mv node_modules ../../v217/
ln -s ../../v217/node_modules node_modules
python3 build.py
npm test
npm run lint
sha256sum dist/*.zip
```

Porównaj wynik z sumami dla wydania 2.1.8 Beta 1. [Instrukcja dla Safari](../safari/README.md#jak-odtworzyć-paczkę) zawiera też wskazówki do uruchomienia testu WebKit.

## Testy automatyczne

[GitHub Actions](../.github/workflows/testy.yml) uruchamia testy po wysłaniu zmian i w PR-ach do `main` oraz `beta`, po wysłaniu tagu `v*` i na żądanie. Testy obejmują logikę filtrów, walidację dodatku dla Firefoksa i lokalne przykłady ofert w Firefoksie, Chrome, Edge i WebKit. [Wyniki ostatnich uruchomień](https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml)

W [teście WebKit](../safari/WebKitSmoke.swift) możesz dopisać `--reinject` po ścieżce do ZIP-a. Test najpierw sprawdza komunikat po odmowie dostępu do Pepper.pl i powrót licznika po przyznaniu dostępu w izolowanej sesji. Następnie ponownie ładuje skrypty panelu i sprawdza, czy nie wystąpił błąd składni ani zmiana funkcji obsługującej formularz. Przy sprawdzaniu starszych wydań możesz pominąć tę opcję.

## Co sprawdzić w kilka minut

Najlepiej użyć osobnego profilu przeglądarki do testów. Jeśli pojawi się pytanie o dostęp do witryny, zezwól na działanie na Pepper.pl. **Nie wykonuj wpłaty w ramach testu.** Formularz BuyCoffee.to obsługuje prawdziwe płatności.

| Próba | Oczekiwany wynik |
| --- | --- |
| Na liście okazji kliknij papryczkę przy strzałkach głosowania. | Otwiera się menu, liczba głosów nie zmienia się. Na wąskim ekranie może być widoczna sama papryczka. |
| Wybierz „Ukryj” przy dwóch różnych ofertach. Kliknij papryczkę na pasku przeglądarki → „Pokaż ukryte okazje” → „Przywróć” przy jednej z nich. | Wraca tylko wybrana oferta. Lista w panelu dotyczy kart wczytanych na bieżącej stronie. |
| Przy dowolnej widocznej okazji wybierz „Ustawienia” na dole menu → „Listy blokad”. | Druga oferta jest na liście ręcznie ukrytych okazji. Możesz ją przywrócić. W „Przywróconych okazjach” sprawdzisz wyjątki. |
| Wybierz „Blokuj sklep” przy ofercie z nazwą sklepu zapisaną jako zwykły tekst. | Oferty pasujące do nazwy znikają. Gdy karta nie podaje sklepu, przycisk jest nieaktywny. |
| Wstrzymaj filtrowanie przełącznikiem na pasku, potem włącz je ponownie. | Ukryte oferty wracają na czas pauzy. Reguły pozostają zapisane. |
| Przewiń listę, sprawdź nowo wczytane oferty i odśwież stronę. | Filtry nadal działają. Przy każdej ofercie z włączonym menu widzisz jeden przycisk. |

Po teście sprawdź w **Listach blokad**, które reguły chcesz zachować. „Cofnij wyjątek” ponownie poddaje ofertę zwykłym filtrom. Oferta pozostanie widoczna, jeśli żadna reguła jej nie blokuje.

[Instrukcja instalacji](instalacja.md) · [Zgłaszanie błędów](../README.md#pomoc-i-prywatność)
