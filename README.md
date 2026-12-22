<h1 align="center"><img src="logo.png" width="36" alt=""> pepperfilter</h1>

<p align="center">
  Ukrywaj okazje na <a href="https://www.pepper.pl/">Pepper.pl</a> według sklepu, autora lub słów w tytule.<br>
  <a href="docs/instalacja.md">Instalacja</a> · <a href="#pierwszy-filtr">Pierwszy filtr</a> · <a href="docs/instalacja.md#jeśli-coś-nie-działa">Pomoc</a> · <a href="PRIVACY.md">Prywatność</a>
</p>

## Pobierz 2.1.8 Beta 1

| Przeglądarka | Paczka | Instalacja |
| --- | --- | --- |
| **Firefox 142+** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-firefox-2.1.8.zip) | [Tymczasowa](docs/instalacja.md#firefox-142-lub-nowszy) |
| **Google Chrome** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-chromium-2.1.8.zip) | [Tryb dewelopera](docs/instalacja.md#google-chrome) |
| **Microsoft Edge** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-chromium-2.1.8.zip) | [Tryb dewelopera](docs/instalacja.md#microsoft-edge) |
| **Safari na Macu** | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-safari-2.1.8.zip) | [Tymczasowa](safari/README.md) |

[Pakiet Desktop dla Firefoksa, Chrome i Edge](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-Desktop-2.1.8.zip) · [Wszystkie wydania](https://github.com/erjot74/pepperfilter-releases/releases)

**Tylko na komputery.** Dodatek instalujesz i aktualizujesz ręcznie. W Firefoksie wczytaj go ponownie po restarcie przeglądarki. Eksperymentalna wersja dla Safari wygasa po zamknięciu przeglądarki lub po 24 godzinach, zależnie od tego, co nastąpi wcześniej.

> **Aktualizujesz dodatek?** Najpierw [zrób kopię ustawień](docs/instalacja.md#kopia-ustawień). Jeśli widzisz przycisk **Eksportuj wszystko**, możesz zapisać wszystkie profile w jednym pliku.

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

[Źródła](src/) · [Budowanie i testy](docs/rozwoj.md) · [Weryfikacja paczek](docs/rozwoj.md#jak-odtworzyć-dokładne-sumy-wersji-218-beta-1) · [Licencja MIT](LICENSE)

pepperfilter to bezpłatny projekt niezależny od Pepper.pl. Dzięki [IGI2](https://github.com/IGI2) za wersję Safari i pomysł na obsługę wielu fraz!

Jeśli dodatek Ci się przydaje, możesz [postawić mi kawę ☕](https://buycoffee.to/pepperfilter).
