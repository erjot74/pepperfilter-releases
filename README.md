<h1 align="center"><img src="logo.png" width="41" align="middle" alt=""> pepperfilter</h1>

<p align="center">
  Ukrywaj okazje na <a href="https://www.pepper.pl/"><strong>Pepper.pl</strong></a> według sklepu, autora, tematu lub słów w tytule.
</p>

<p align="center">
  <a href="https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.2.3-beta.1"><img src="https://img.shields.io/badge/wersja-2.2.3%20Beta%201-b94a0b" alt="Wersja 2.2.3 Beta 1"></a>
  <a href="https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml"><img src="https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml/badge.svg?branch=main" alt="Wynik testów na gałęzi main"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencja-MIT-1b68ac" alt="Licencja MIT"></a>
  <a href="PRIVACY.md"><img src="https://img.shields.io/badge/filtry-lokalne-7353aa" alt="Filtry działają lokalnie"></a>
</p>

<p align="center">
  <strong>
    <a href="https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-firefox-2.2.3.zip">Firefox</a> &nbsp;
    <a href="https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-chromium-2.2.3.zip">Chrome</a> &nbsp;
    <a href="https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-chromium-2.2.3.zip">Edge</a> &nbsp;
    <a href="https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-safari-2.2.3.zip">Safari</a>
  </strong>
</p>

![Makieta Safari z panelem pepperfilter 2.2.2. Po ukryciu telewizorów TCL i Hisense z pięciu przykładowych ofert zostały trzy.](pepperfilter.png)

<p align="center"><em>pepperfilter 2.2.2 w Safari na przykładowej stronie. Przy każdej ukrytej ofercie widać powód i przycisk <strong>Przywróć</strong>.</em></p>

**2.2.3 Beta 1** — poprawka obsługi profili w kilku otwartych kartach ustawień. Wybór profilu nie zmienia się po usunięciu innego profilu, a przy usuwaniu widoczna jest jego nazwa. Dzięki [IGI2](https://github.com/IGI2) za [PR #21](https://github.com/erjot74/pepperfilter-releases/pull/21).

## Pierwszy filtr

1. [Zainstaluj dodatek](docs/instalacja.md) na komputerze. Na [Pepper.pl](https://www.pepper.pl/) wyszukaj `telewizor`.
2. Kliknij papryczkę na pasku przeglądarki. Wpisz `TCL, Hisense` i wybierz **Dodaj**.
3. Z wyników znikną okazje z **TCL** lub **Hisense** w tytule. W panelu sprawdzisz, która fraza ukryła każdą z nich.

<a name="pobierz-223-beta-1"></a>
<a name="pobierz-222-beta-1"></a>

<details>
<summary><strong>Pobieranie i instalacja na komputerze</strong></summary>

Kliknij nazwę przeglądarki u góry strony lub pobierz ZIP z tabeli. Dodatek instalujesz i aktualizujesz ręcznie.

| Przeglądarka | Paczka | Instrukcja |
| --- | --- | --- |
| Firefox 142+ | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-firefox-2.2.3.zip) | [Do restartu przeglądarki](docs/instalacja.md#firefox-142-lub-nowszy) |
| Chrome | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-chromium-2.2.3.zip) | [Tryb dewelopera](docs/instalacja.md#google-chrome) |
| Edge | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-chromium-2.2.3.zip) | [Tryb dewelopera](docs/instalacja.md#microsoft-edge) |
| Safari | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-safari-2.2.3.zip) | [Tymczasowa na macOS](safari/README.md) |

Eksperymentalna wersja dla **Safari** działa do zamknięcia przeglądarki lub przez 24 godziny, zależnie od tego, co nastąpi wcześniej.

Przed aktualizacją oraz przed zakończeniem sesji z dodatkiem tymczasowym [zrób kopię ustawień](docs/instalacja.md#kopia-ustawień). Zapisz osobny plik JSON dla każdego profilu.

[Pakiet Desktop dla Firefoksa, Chrome i Edge](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.2.3-beta.1/pepperfilter-Desktop-2.2.3.zip) · [Weryfikacja paczek](docs/rozwoj.md#jak-sprawdzić-kod-przed-instalacją)

</details>

<details>
<summary><strong>Jak ukryć lub przywrócić jedną okazję?</strong></summary>

Kliknij papryczkę obok głosów przy ofercie i wybierz **Ukryj**. Z tego samego menu zablokujesz sklep lub autora.

Żeby przywrócić ofertę, otwórz panel na pasku przeglądarki. Jeśli lista ukrytych okazji jest zwinięta, rozwiń ją. Kliknij **Przywróć** przy wybranej pozycji.

Tak wygląda panel Safari w jasnym i ciemnym motywie. W tym przykładzie fraza „TCL” ukryła telewizor, a blokada sklepu Allegro ukryła słuchawki.

<picture>
  <source media="(max-width: 600px)" srcset="docs/safari-galeria-pionowo.png">
  <img src="docs/safari-galeria.png" alt="Jasny i ciemny panel Safari na przykładowych danych. Z ośmiu ofert zniknęły dwie. Telewizor ukryła fraza „TCL”, a słuchawki blokada sklepu Allegro.">
</picture>

Po przywróceniu telewizora na liście ukrytych ofert zostają tylko słuchawki. Filtr „TCL” nadal działa dla innych ofert.

<p align="center"><img src="docs/safari-przywrocono.png" width="376" alt="Po przywróceniu telewizora panel Safari pokazuje jedną ukrytą ofertę i potwierdzenie „Przywrócono okazję”."></p>

</details>

<a name="filtry-tematyczne-w-wersji-220"></a>

<details>
<summary><strong>Jak ukryć oferty last minute lub samochody?</strong></summary>

W panelu wybierz **Ustawienia → Tematy** (w pozostałych przeglądarkach **Wszystkie ustawienia → Tematy**). Zaznacz **Last minute** lub **Samochody**, żeby zostawić pozostałe oferty podróży i motoryzacji.

![Ustawienia Safari 2.2.2. Zaznaczone są tylko dwie podkategorie, Last minute i Samochody.](pepperfilter-options.png)

Domyślnie wszystkie tematy są wyłączone. Szerszy filtr obejmuje też podkategorię. Gdy go wyłączysz, wróci poprzedni wybór podkategorii.

Dodatek rozpoznaje tematy po etykietach i słowach w tytułach, więc czasem się myli. Własne etykiety możesz dodać w **Warunki ofert → Kategorie do ukrycia**.

</details>

<details>
<summary><strong>Jak działają frazy i wyjątki?</strong></summary>

W panelu oddzielaj frazy przecinkami lub nowymi wierszami. Wpis `TCL, Hisense, 1,5 l` tworzy trzy reguły. Przecinek między cyframi pozostaje częścią liczby. Gdy pasuje kilka fraz, panel pokazuje pierwszą z listy.

W ustawieniach otwórz **Listy blokad**. Każda linia to jedna fraza. Żeby podzielić starsze wpisy, kliknij **Rozdziel po przecinkach** i potwierdź zmianę całej listy.

Frazy w polu **Wyjątki w tytule** mają pierwszeństwo przed blokadami. Jeśli blokujesz sklep, a chcesz widzieć jego oferty konkretnego produktu, wpisz tu nazwę tego produktu.

</details>

<details>
<summary><strong>Zapowiedź nowych ustawień Safari · PR #19</strong></summary>

[Propozycja zmian w PR #19](https://github.com/erjot74/pepperfilter-releases/pull/19) dodaje pasek boczny i opcjonalny podgląd filtrów na sześciu przykładowych ofertach. Wersja 2.2.3 Beta 1 nie zawiera jeszcze tych zmian.

![Propozycja z PR #19. Obok list blokad widać sześć przykładowych ofert i powody ich ukrycia.](https://raw.githubusercontent.com/IGI2/pepperfilter-releases/651e0bfd962f900c5a402f098a1d3cd7a202086a/preview.png)

</details>

## Pomoc i prywatność

[Sprawdź rozwiązania typowych problemów](docs/instalacja.md#jeśli-coś-nie-działa) lub [zgłoś błąd](https://github.com/erjot74/pepperfilter-releases/issues/new). Podaj wersję przeglądarki i dodatku, link do okazji oraz kroki potrzebne do odtworzenia błędu. Zgłoszenia są publiczne. Zasłoń prywatne dane i zachowaj pliki ustawień dla siebie.

Filtry działają lokalnie, bez analityki i serwera autora. [Jak pepperfilter przechowuje dane](PRIVACY.md)

<a name="kod-źródłowy"></a>
<a name="budowanie-z-repozytorium"></a>
<a name="jak-odtworzyć-dokładne-sumy-wersji-218-beta-1"></a>

## O projekcie

[Wydania i historia zmian](https://github.com/erjot74/pepperfilter-releases/releases) · [Źródła](src/) · [Budowanie i testy](docs/rozwoj.md) · [Licencja MIT](LICENSE)

pepperfilter to bezpłatny projekt niezależny od Pepper.pl. Dzięki [IGI2](https://github.com/IGI2) za wersję Safari, [nowy panel](https://github.com/erjot74/pepperfilter-releases/pull/17) i pomysł na obsługę wielu fraz!

Jeśli dodatek Ci się przydaje, możesz [postawić mi kawę ☕](https://buycoffee.to/pepperfilter).
