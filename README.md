<h1 align="center"><img src="logo.png" width="36" alt=""> pepperfilter</h1>

<p align="center">
  <a href="https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.8-beta.1"><img alt="2.1.8 Beta 1" src="https://img.shields.io/badge/wersja-2.1.8%20Beta%201-c4510a"></a>
  <a href="https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml?query=branch%3Abeta"><img alt="Testy gałęzi beta" src="https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml/badge.svg?branch=beta"></a>
  <a href="LICENSE"><img alt="Licencja MIT" src="https://img.shields.io/badge/licencja-MIT-576574"></a>
</p>

<p align="center">
  Ukrywaj okazje na <a href="https://www.pepper.pl/">Pepper.pl</a> według sklepu, autora lub słów w tytule.<br>
  <a href="docs/instalacja.md">Instalacja</a> · <a href="#pierwszy-filtr">Pierwszy filtr</a> · <a href="docs/instalacja.md#jeśli-coś-nie-działa">Pomoc</a> · <a href="PRIVACY.md">Prywatność</a>
</p>

<a name="pobierz-218-beta-1"></a>

## Pobierz

| Przeglądarka | Paczka | Instalacja |
| --- | --- | --- |
| **Firefox 142+** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-firefox-2.1.8.zip) | [Tymczasowa](docs/instalacja.md#firefox-142-lub-nowszy) |
| **Chrome i Edge** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-chromium-2.1.8.zip) | [Chrome](docs/instalacja.md#google-chrome) · [Edge](docs/instalacja.md#microsoft-edge) |
| **Safari na Macu** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-safari-2.1.8.zip) | [Tymczasowa](safari/README.md) |

[Pakiet Desktop dla Firefoksa, Chrome i Edge](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-Desktop-2.1.8.zip) · [Wszystkie wydania](https://github.com/erjot74/pepperfilter-releases/releases)

<!-- end downloads -->

Dodatek działa na komputerach. Instalujesz go i aktualizujesz ręcznie. W Firefoksie wczytaj dodatek ponownie po restarcie przeglądarki.

> **Aktualizujesz dodatek?** Najpierw [zrób kopię ustawień](docs/instalacja.md#kopia-ustawień). Zapisz osobny plik JSON dla każdego profilu.

### Safari na Macu

[Wypróbuj rozszerzenie bez Xcode](safari/README.md#jak-włączyć-rozszerzenie). Safari usuwa je po zamknięciu przeglądarki lub po 24 godzinach, zależnie od tego, co nastąpi wcześniej.

Masz Xcode? [Zbuduj aplikację testową](safari/README.md#testowa-aplikacja-macos) z Findera lub poleceniem `npm run build:macos`.

<details>
<summary>Co nowego w ostatnich wersjach?</summary>

- [2.1.8 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.8-beta.1) — wiele fraz naraz, zachowanie przecinków w starszych regułach i osobny ZIP dla Safari.
- [Wszystkie wydania i listy zmian](https://github.com/erjot74/pepperfilter-releases/releases)

</details>

## Pierwszy filtr

Na Pepper.pl wyszukaj `telewizor`. Kliknij papryczkę na pasku przeglądarki, wpisz `TCL, Hisense` i wybierz **Dodaj**. Z wyników znikną oferty z TCL lub Hisense w tytule.

![Przykładowe wyniki w makiecie Safari. Z pięciu ofert zostały trzy. Panel pepperfilter pokazuje dwie ukryte oferty i przyciski Przywróć.](pepperfilter.png)

- **Ukryj jedną okazję** — kliknij papryczkę obok głosów i wybierz **Ukryj**. Z tego samego menu zablokujesz sklep lub autora.
- **Przywróć ofertę** — w panelu na pasku wybierz **Pokaż ukryte okazje**, a potem **Przywróć** przy wybranej pozycji.

<details>
<summary><strong>Jak działają listy blokad i wyjątki?</strong></summary>

W panelu oddzielaj frazy przecinkami lub wpisuj je w osobnych wierszach. Wpis `TCL, Hisense, 1,5 l` utworzy trzy reguły. Przecinek między cyframi pozostanie częścią liczby.

Wybierz **Wszystkie ustawienia → Listy blokad**. Tutaj jeden wiersz oznacza jedną frazę. Starsze wpisy z przecinkami pozostaną bez zmian, dopóki nie wybierzesz **Rozdziel po przecinkach** i nie potwierdzisz podziału całej listy.

Frazy w polu **Wyjątki w tytule** mają pierwszeństwo przed blokadami.

W panelu wybierz **Pokaż ukryte okazje**. Jeśli ofertę ukryła fraza w tytule, pod nazwą oferty zobaczysz jej zapis z listy, np. **Fraza w tytule · „TCL”**. Gdy pasuje kilka fraz, zobaczysz pierwszą z listy.

![Ustawienia pepperfilter w makiecie Safari. W polu Frazy w tytule widać trzy osobne wpisy — TCL, Hisense i 1,5 l.](pepperfilter-options.png)

</details>

## Pomoc i prywatność

[Sprawdź rozwiązania typowych problemów](docs/instalacja.md#jeśli-coś-nie-działa) lub [zgłoś błąd](https://github.com/erjot74/pepperfilter-releases/issues/new). Podaj wersję przeglądarki i dodatku, link do okazji oraz kroki potrzebne do odtworzenia błędu. Zgłoszenia są publiczne. Zasłoń prywatne dane i zachowaj pliki ustawień dla siebie.

Filtry działają lokalnie, bez analityki i serwera autora. [Jak pepperfilter przechowuje dane](PRIVACY.md)

<a name="kod-źródłowy"></a>
<a name="budowanie-z-repozytorium"></a>
<a name="jak-odtworzyć-dokładne-sumy-wersji-218-beta-1"></a>

## O projekcie

[Źródła](src/) · [Budowanie i testy](docs/rozwoj.md) · [Weryfikacja paczek](docs/rozwoj.md#jak-sprawdzić-kod-przed-instalacją) · [Licencja MIT](LICENSE)

pepperfilter to bezpłatny projekt niezależny od Pepper.pl. Dzięki [IGI2](https://github.com/IGI2) za wersję Safari i pomysł na obsługę wielu fraz!

Jeśli dodatek Ci się przydaje, możesz [postawić mi kawę ☕](https://buycoffee.to/pepperfilter).
