// UTF-8. Edit the text inside each pair of backticks. Use ## for section
// headings, blank lines for paragraphs and **bold** for emphasis.
// Translation guide: ../TRANSLATING.md. No compilation required.
registerLanguage({
  code: "pl",
  name: "Polski",

  help: `
TV Titler 80 to prosta aplikacja napisana w HTML i JavaScripcie. Pozwala tworzyć napisy w stylu programów telewizyjnych z lat 80. i 90. Możesz też wczytać własny film i nadać mu wygląd nagrania z kasety VHS.

Na początek kliknij przycisk odtwarzania pod oknem podglądu. Pozostałe przykładowe sceny znajdziesz w menu **Projekt → Przykładowe projekty**. Polecenie **Projekt → Przywróć wprowadzenie** otwiera ponownie scenę początkową.

## Napisy i warstwy

Aby edytować napis, kliknij go w oknie podglądu lub wybierz jego nazwę na osi czasu. Treść i wygląd napisu zmienisz w zakładce **Tekst**. Trzy przyciski obok opcji **Wersaliki** pozwalają wyrównać wiersze do lewej, wyśrodkować je lub wyrównać do prawej. Aby przesunąć cały napis, przeciągnij go w oknie podglądu.

W zakładce **Ruch** wybierz **Bez ruchu** lub jeden z czterech kierunków przewijania. Napis nieruchomy możesz umieścić w dowolnym miejscu kadru. Napis przewijany w pionie możesz przesuwać na boki, a poziomy pasek podnieść lub opuścić.

Aby ukryć warstwę, kliknij ikonę oka obok jej nazwy. Kliknij ponownie, aby wyświetlić warstwę. W ten sposób porównasz tę samą klatkę z napisem i bez niego.

Pod osią czasu znajdziesz szablony napisów. Wybrany szablon zastąpi wszystkie napisy i ustali nową długość sceny. Tło i ustawienia sygnału pozostaną bez zmian. Wczytanie przykładowego projektu zastąpi całą scenę, łącznie z tłem i ustawieniami sygnału. W obu przypadkach możesz wycofać zmianę przyciskiem **Cofnij**.

## Oś czasu

Pasek na osi czasu pokazuje, kiedy napis jest widoczny. Przeciągnij lewą krawędź paska, aby zmienić moment pojawienia się napisu, lub prawą, aby zmienić moment jego zniknięcia. Aby przesunąć cały pasek, chwyć go za środek. Jeśli zajmuje całą długość sceny, najpierw go skróć.

W zakładce **Ruch** możesz podać oba czasy w sekundach od początku sceny. Jeśli podpis ma się pojawić po dwóch sekundach i pozostać na ekranie przez trzy sekundy, ustaw **Początek napisu** na 2 s, a **Koniec napisu** na 5 s. Pole **Długość sceny** dotyczy wszystkich warstw.

Scena może zawierać do 16 warstw. Warstwy położone wyżej na liście przesłaniają te pod nimi. Kolejność zmienisz, przeciągając uchwyt obok nazwy warstwy.

## Napisy końcowe i przewijane paski

Aby przygotować napisy końcowe, w zakładce **Ruch** wybierz **W górę (roll)**. W zakładce **Tekst** wpisz nazwy funkcji i nazwiska w osobnych wierszach.

Jeśli chcesz wyróżnić nazwy funkcji, zaznacz opcję **Osobny styl dla wierszy z gwiazdką**. Wpisz *Zdjęcia, a w następnym wierszu imię i nazwisko operatora. Dla słowa „Zdjęcia” możesz teraz wybrać inny krój pisma, rozmiar i kolor. Gwiazdka nie pojawi się na ekranie.

Przy przewijaniu poziomym (crawl) program łączy wszystkie wiersze w jeden pasek. Im więcej tekstu ma się zmieścić w tym samym czasie, tym szybciej przesuwa się pasek.

Jeśli napis porusza się nierówno, wypróbuj stały krok przewijania. Przy przewijaniu w pionie wybierz **Ustaw 2 linie na klatkę**, a przy przewijaniu w poziomie **Ustaw 2 piksele na klatkę**. Napis zacznie się przewijać w tym samym momencie. Program zmieni długość całej sceny tak, aby skończyła się wraz z przewijaniem.

## Krój pisma i wygląd liter

Wysokość liter określa, ile linii obrazu zajmuje wielka litera H. Interlinia to odległość między liniami bazowymi kolejnych wierszy. Przy wysokości liter równej 30 liniom i interlinii 150% odległość ta wynosi 45 linii obrazu.

Do podpisu z imieniem i nazwiskiem rozmówcy wypróbuj pogrubiony krój Inter o wysokości 30 linii, obrys o grubości 1 px i pełny cień przesunięty o 4 px. Do napisów końcowych dobrze pasuje Source Serif 4.

Żeby porównać obie odmiany kroju Plansza ’77, wybierz **Projekt → Przykładowe projekty → Dziennik PL**. Zarówno w życzeniach, jak i na przewijanym pasku użyto odmiany **Plansza ’77 Raster**. Wybierz jedną z warstw i w zakładce **Tekst** zmień krój na **Plansza ’77 Regular**. Obie odmiany są dostępne także bez połączenia z internetem.

Aby użyć własnego fontu, wybierz **Tekst → Wczytaj font** i wskaż plik TTF, OTF, WOFF lub WOFF2. Jeżeli plik zawiera pogrubioną odmianę kroju, pozostaw opcję **Pogrubienie** wyłączoną. Brakujące znaki przeglądarka może wyświetlić innym krojem. Edytor nie obsługuje składu od prawej do lewej.

W sekcji **Sygnał → Raster znaków** możesz zmienić wygładzanie krawędzi i odstępy między literami. Jeśli cienkie poziome linie migoczą, zwiększ wartość filtra pionowego.

## Podkład i przycinanie napisów

W sekcji **Tekst → Podkład** wybierz prostokąt, pas na całą szerokość kadru lub linie po obu stronach napisu. Możesz dostosować odstępy od liter, krycie i położenie podkładu, a także dodać ramkę do prostokąta lub pasa.

W zakładce **Przycinanie** wyznacz obszar, w którym ma być widoczny napis. Jeśli chcesz, by napisy końcowe znikały nieco poniżej górnej krawędzi kadru, zwiększ wartość w polu **Góra**. Tekst będzie się chował za wyznaczoną granicą wraz z obrysem i cieniem. Możesz też przyciąć podkład. Linie pomocnicze widać tylko w podglądzie.

## Tło sceny

W zakładce **Tło** wybierz grafikę, własny plik lub jednolity kolor. Zdjęcie lub film możesz też przeciągnąć do okna podglądu. Obsługiwane formaty zależą od przeglądarki. W przypadku filmu wypróbuj MP4 z kodekiem H.264.

W polu **Początek wideo** podaj, ile sekund od początku filmu chcesz pominąć. Kliknij **Dopasuj scenę do wideo**, aby scena skończyła się wraz z filmem. Jeśli chcesz nałożyć efekty tylko na film, ukryj wszystkie warstwy napisów.

Opcja **Zapętl wideo** powtarza film w tle, jeśli jest krótszy od sceny. Z kolei **Pętla** pod oknem podglądu pozwala wielokrotnie odtwarzać całą scenę w edytorze.

Jeśli zamierzasz usunąć tło w programie do montażu, w sekcji **Kluczowanie kolorem (chroma key)** wybierz **Zielony** lub **Niebieski**. Oba przyciski włączają tor **Czysty** i wyłączają ramkę boczną.

## Pasy barwne

W zakładce **Tło** wybierz **Przykładowe grafiki**, a następnie pasy barwne. Program sam dobiera planszę do systemu. W PAL i SECAM zobaczysz pasy EBU 100/0/75/0, a w obu wariantach NTSC planszę SMPTE EG 1 z polami PLUGE do oceny poziomu czerni.

Aby obejrzeć same pasy, ukryj napisy na osi czasu, wybierz tor **Czysty** i wyłącz ramkę boczną. Na tych planszach RGB możesz porównać, jak poszczególne efekty zmieniają wygląd kolorów.

## PAL, SECAM i NTSC

W zakładce **Sygnał** wybierz częstotliwość odświeżania, a następnie system barw. Przy **50 Hz** masz do wyboru PAL i SECAM. PAL był popularny w Europie Zachodniej. SECAM stosowano we Francji i w części krajów Europy Wschodniej, m.in. w Polsce w latach 80.

Przy **60 Hz** możesz wybrać jeden z dwóch wariantów NTSC. W USA i Japonii częstotliwość półobrazów w kolorowej telewizji NTSC wynosiła około 59,94 Hz. Do montażu w 60p wybierz równe 60 kl./s.

W telewizji z przeplotem dwa półobrazy tworzyły jedną klatkę. Generator zapisuje osobną pełną klatkę dla każdego półobrazu. W rezultacie dla PAL i SECAM otrzymasz 50 klatek na sekundę. Obraz w pliku ma proporcje 4:3 i wymiary 768 × 576 pikseli dla PAL i SECAM lub 640 × 480 pikseli dla NTSC.

## Odbiór telewizyjny i taśma

Tor **Czysty** zachowuje lekko schodkowane krawędzie liter. **Odbiór TV** symuluje obraz odbierany przez antenę. Wybierz **Taśma**, aby zobaczyć, jak wyglądałoby nagranie na VHS, S-VHS lub Betacam SP.

Aby połączyć oba efekty, zaznacz **Uwzględnij odbiór TV**. Jeśli chcesz uzyskać efekt domowego nagrania programu z anteny, wybierz **Najpierw odbiór TV**. Aby uzyskać efekt emisji programu z taśmy w studiu telewizyjnym, wybierz **Najpierw taśma**.

Betacam SP zapisuje jasność i kolor oddzielnie. Aby zobaczyć różnicę między PAL a SECAM, włącz również odbiór TV.

**Ramka boczna** zasłania brzegi kadru wraz z napisami. Program nakłada ją przed efektami sygnału, więc na nagraniu VHS brzegi ramki także się rozmyją. Szerokość każdego pasa podajesz w próbkach. Na całą linię obrazu przypada ich 720. Wpisz 0, aby wyłączyć wybrany pas.

## Zakłócenia obrazu

W trybach VHS i S-VHS suwak **Rozmycie obrazu** łagodzi też szum i smugi. Wypróbuj 32% dla VHS SP i 0% dla S-VHS. W ustawieniach przełączania głowic możesz zmienić położenie i siłę zakłócenia u dołu kadru.

Wahania koloru i smużenie najłatwiej zauważyć na intensywnej czerwieni. W systemie SECAM możesz także ustawić siłę smug na granicach barw i włączyć poświatę na brzegach kadru.

Włącz **Duże zaniki sygnału** i kliknij **Przejdź do zaniku**. Przycisk **Inny rozkład** zmienia czas i miejsce występowania zaników. Jeśli w scenie nie ma żadnego zaniku, zmniejsz wartość w polu **Średni odstęp** lub wydłuż scenę.

W trybach **Betacam SP** i **Kopia SP** większość dużych zaników trwa jedną klatkę. Gdy ustawisz **Kompensację zaników** na 100%, magnetowid powtórzy w całym uszkodzonym pasie sygnał jasności z ostatniej nieuszkodzonej linii. Każda linia zachowa własny kolor. Im mniejsza kompensacja, tym więcej widać szumu. Suwak **Rozmycie zaniku** zmiękcza ten szum oraz górną i dolną krawędź pasa.

Przy włączonym odbiorze TV możesz też odtworzyć zakłócenia typowe dla słabego sygnału z satelity analogowego. Na obrazie pojawią się krótkie jasne i ciemne kreski. Suwakami ustawisz ich liczbę i intensywność.

## Zapisywanie i otwieranie projektu

Przed zamknięciem karty wybierz **Projekt → Zapisz projekt**. Edytor nie zapisuje zmian automatycznie. Plik .titler.json zawiera napisy, ustawienia i nazwy użytych plików. Zachowaj osobno własne fonty, zdjęcia i filmy.

Aby wrócić do pracy, wybierz **Projekt → Otwórz projekt**. Jeśli edytor zgłosi brak plików, wczytaj je ponownie pod tymi samymi nazwami. W zakładce **Tekst** wskaż pliki fontów, a w zakładce **Tło** zdjęcie lub film.

## Eksport klatki lub filmu

Kliknij **Eksportuj** i wybierz format pliku. W formacie PNG zapiszesz bieżącą klatkę. Film zawsze obejmuje całą scenę od pierwszej klatki, niezależnie od miejsca zatrzymania podglądu. Edytor zapisuje film bez dźwięku.

Dostępność formatów MP4 (H.264) i WebM (VP8 lub VP9) zależy od przeglądarki. Do montażu możesz też zapisać film w formacie MOV. Wariant Motion JPEG zajmuje dużo miejsca.

Jeśli chcesz nałożyć napisy na inny film, wybierz PNG lub MOV z kanałem alfa. Na przezroczystym tle pozostaną napisy wraz z obrysem, cieniem i podkładem. Edytor pominie ramkę boczną i efekty sygnału. Przed wyborem MOV sprawdź, czy Twój program do montażu obsługuje klatki PNG w plikach MOV.

Kliknij **Przygotuj plik**, a po zakończeniu eksportu **Pobierz plik**. Podczas eksportu obraz zawsze przetwarza procesor (CPU), nawet gdy podgląd korzysta z akceleracji GPU. Jeżeli rozmiar danych przekroczy 500 MB, skróć scenę lub wybierz format z większą kompresją.

## Skróty klawiaturowe

**Spacja** uruchamia i zatrzymuje odtwarzanie. **Strzałki w lewo i w prawo** pozwalają przejść o jedną klatkę wstecz lub do przodu. **Home** przenosi na początek sceny, a **End** na koniec.

**G** pokazuje lub ukrywa bezpieczne marginesy. **F** przełącza tryb pełnoekranowy, a **L** włącza lub wyłącza powtarzanie podglądu.

**Ctrl+S** zapisuje projekt. **Ctrl+Z** cofa ostatnią zmianę, a **Ctrl+Shift+Z** ją ponawia. Na Macu zamiast Ctrl użyj klawisza ⌘.

Klawiszem **Tab** wybierz pasek warstwy na osi czasu. Strzałkami w lewo i w prawo przesuniesz go o jedną klatkę. Przytrzymaj **Alt**, aby przesunąć tylko początek paska, lub **Shift**, aby przesunąć tylko koniec. Strzałki w górę i w dół zmieniają kolejność warstw.

Poza osią czasu i polami edycji możesz przytrzymać **Alt** i użyć strzałek, aby precyzyjnie ustawić napis w oknie podglądu.
`,

  privacy: `
Edytor przetwarza pliki w przeglądarce na Twoim urządzeniu. Nie wysyła projektów, zdjęć, filmów ani fontów na serwer. Nie używa plików cookie i nie zbiera statystyk. Przed odświeżeniem strony lub zamknięciem karty zapisz projekt.

Pobraną wersję możesz uruchomić bez dostępu do internetu. Gdy korzystasz z wersji na GitHub Pages, przeglądarka pobiera pliki strony z serwerów GitHuba. GitHub rejestruje adres IP w celach bezpieczeństwa. Strony wymienione w źródłach otwierają się dopiero po kliknięciu odnośnika.
`,

  credits: `
Autorem pomysłu na TV Titler 80 jest **Hubert Siemiński**. Zaprojektował interfejs, dobrał materiały porównawcze, przygotował przykładowe projekty i oceniał wygląd napisów oraz efekty wideo. Zaprojektował również krój **Plansza ’77**, dostępny w odmianach Regular i Raster.

W pracach nad programem wykorzystano **ChatGPT (OpenAI)** i narzędzia Codex. Pomogły w analizie źródeł, pisaniu kodu edytora i filtrów obrazu, testowaniu programu oraz przygotowaniu tłumaczeń i dokumentacji. Sam edytor działa bez usług AI.

Kod programu i dokumentację udostępniono na licencji MIT. Ikony Lucide są objęte licencjami ISC i MIT, a dołączone fonty licencją SIL Open Font License 1.1. Szczegóły znajdziesz w plikach LICENSE i CREDITS.md oraz w folderze licenses.
`,

  // Translate only the values. Keep {placeholders} and keys unchanged.
  strings: {
    "ttfOtfWoffOrWoff2": "TTF, OTF, WOFF lub WOFF2",
    "theTitleCrossesTheFrameIn": "Napis przesunie się przez cały kadr w wyznaczonym czasie.",
    "aTelevisionTitlerInspiredByThe": "Generator napisów i symulator telewizji analogowej",
    "language": "Język",
    "project": "Projekt...",
    "rename": "Zmień nazwę...",
    "saveProject": "Zapisz projekt",
    "openProject": "Otwórz projekt...",
    "sampleProjects": "Przykładowe projekty",
    "refreshRate": "Odświeżanie",
    "colourSystem": "System barw",
    "includeTvReception": "Uwzględnij odbiór TV",
    "colourInstability": "Niestabilność koloru",
    "colourFluctuations": "Wahania koloru",
    "saturatedColourBleed": "Smużenie nasyconych barw",
    "onlyTheColourFluctuatesBleedShows": "Zmienia się kolor, a jasność obrazu pozostaje stała. Smużenie najlepiej widać na granicy intensywnej czerwieni z innymi barwami.",
    "edgeTint": "Poświata na brzegach kadru",
    "tintStrength": "Siła poświaty",
    "hue": "Odcień",
    "deepViolet": "Ciemny fiolet",
    "burgundy": "Bordo",
    "edge": "Strona",
    "right": "Prawy",
    "left": "Lewy",
    "bothSides": "Obie strony",
    "resetProject": "Przywróć wprowadzenie...",
    "untitledProject": "Projekt bez nazwy",
    "undo": "Cofnij",
    "redo": "Ponów",
    "undoCtrlZ": "Cofnij (Ctrl+Z)",
    "redoCtrlShiftZ": "Ponów (Ctrl+Shift+Z)",
    "helpAndSources": "Pomoc i źródła",
    "export": "Eksportuj",
    "preview": "Podgląd",
    "tvStandard": "Standard telewizyjny",
    "pal50Fps": "PAL 50 kl./s",
    "secam50Fps": "SECAM 50 kl./s",
    "ntsc60Fps": "NTSC 60 kl./s",
    "ntsc5994Fps": "NTSC 59,94 kl./s",
    "safeAreas": "Marginesy",
    "safeAreasG": "Pokaż lub ukryj bezpieczne marginesy (G)",
    "fullScreen": "Pełny ekran",
    "fullScreenF": "Pełny ekran (F)",
    "value4By3Output": "Obraz wyjściowy w proporcjach 4:3",
    "exitFullScreen": "Wyjdź z trybu pełnoekranowego",
    "startHome": "Przejdź do początku sceny (Home)",
    "previousFrame": "Poprzednia klatka",
    "playSpace": "Odtwórz (spacja)",
    "pauseSpace": "Pauza (spacja)",
    "nextFrame": "Następna klatka",
    "endEnd": "Przejdź do końca sceny (End)",
    "loopPreviewL": "Zapętl podgląd (L)",
    "loop": "Pętla",
    "duration": "Czas",
    "timeline": "Oś czasu",
    "layers": "Warstwy",
    "moveLayerUp": "Przenieś warstwę wyżej",
    "moveLayerDown": "Przenieś warstwę niżej",
    "addLayer": "Dodaj warstwę",
    "dragTheClipOrItsEdges": "Przeciągnij środek paska, aby przesunąć go w czasie. Przeciągnij krawędź, aby zmienić czas wyświetlania napisu.",
    "dragToReorder": "Przeciągnij, aby zmienić kolejność warstw",
    "layerOrder": "Zmień położenie warstwy na liście",
    "titleTemplates": "Szablony napisów",
    "editing": "Edycja",
    "text": "Tekst",
    "motion": "Ruch",
    "crop": "Przycinanie",
    "background": "Tło",
    "signal": "Sygnał",
    "privacyAndLicences": "Prywatność i licencje",
    "openingTitle": "Czołówka",
    "lowerThird": "Podpis",
    "credits": "Napisy końcowe",
    "ticker": "Pasek",
    "titleCard": "Plansza",
    "filmCrew": "Ekipa filmowa",
    "ruledTicker": "Pasek między liniami",
    "subtitle": "Podtytuł",
    "title": "Tytuł",
    "name": "Nazwisko",
    "role": "Funkcja",
    "list": "Lista",
    "comingUp": "Zapowiedzi",
    "crew": "Ekipa",
    "content": "Treść",
    "layer": "Warstwa",
    "selectLayer": "Wybierz warstwę",
    "hidden": " (ukryta)",
    "copy": " · kopia",
    "hide": "Ukryj",
    "show": "Pokaż",
    "add": "Dodaj",
    "duplicate": "Powiel",
    "delete": "Usuń",
    "typeHere": "Wpisz treść napisu",
    "titleText": "Treść napisu",
    "longLine": "Wiersz zajmuje ponad 90% szerokości kadru.",
    "fitToFrame": "Dopasuj do kadru",
    "thisLayerIsHiddenSelectShow": "Ta warstwa jest ukryta. Kliknij ikonę oka obok jej nazwy, aby pokazać napis.",
    "styleLinesStartingWithAnAsterisk": "Osobny styl dla wierszy z gwiazdką",
    "startALineWithForExample": "Wpisz gwiazdkę na początku wiersza, np. *Zdjęcia. Na ekranie pojawi się samo słowo „Zdjęcia”.",
    "typefaceFor": "Krój pisma",
    "height": "Wysokość liter",
    "colour": "Kolor liter",
    "typography": "Wygląd tekstu",
    "typeface": "Krój",
    "typeface2": "Krój pisma",
    "loadFont": "Wczytaj font...",
    "bold": "Pogrubienie",
    "italic": "Kursywa",
    "allCaps": "Wersaliki",
    "alignment": "Wyrównanie",
    "left2": "Do lewej",
    "centre": "Do środka",
    "right2": "Do prawej",
    "height2": "Wysokość",
    "width": "Szerokość",
    "tracking": "Odstępy między literami",
    "lineSpacing": "Interlinia",
    "textColour": "Kolor tekstu",
    "titleOpacity": "Krycie napisu",
    "lines": "linii",
    "outlineAndShadow": "Obrys i cień",
    "outline": "Obrys",
    "shadow": "Cień",
    "outlineColour": "Kolor obrysu",
    "shadowColour": "Kolor cienia",
    "outlineWidth": "Grubość obrysu",
    "shadowDistance": "Przesunięcie cienia",
    "solidShadow": "Pełny cień",
    "shadowDirection": "Kierunek cienia",
    "bottom": "Dół",
    "bottomRight": "Prawy dół",
    "right3": "Prawo",
    "topRight": "Prawa góra",
    "top": "Góra",
    "topLeft": "Lewa góra",
    "left3": "Lewo",
    "bottomLeft": "Lewy dół",
    "backing": "Podkład",
    "type": "Rodzaj",
    "none": "Brak",
    "box": "Prostokąt",
    "fullWidthBand": "Pas na całą szerokość",
    "sideRules": "Linie po bokach napisu",
    "rulesAboveAndBelow": "Linie nad i pod napisem",
    "backingColour": "Kolor podkładu",
    "opacity": "Krycie",
    "horizontalGap": "Odstęp w poziomie",
    "verticalGap": "Odstęp w pionie",
    "verticalOffset": "Przesunięcie w pionie",
    "lineThickness": "Grubość linii",
    "lineLength": "Długość linii",
    "setThicknessTo0ForAutomatic": "Ustaw grubość na 0, aby program dobrał ją do wielkości liter.",
    "border": "Grubość ramki",
    "borderColour": "Kolor ramki",
    "gapsAndLineLengthAreRelative": "Odstępy i długość linii podaje się w procentach wysokości wielkiej litery H.",
    "layerPosition": "Położenie warstwy",
    "horizontalPosition": "Poziomo",
    "verticalPosition": "Pionowo",
    "centre2": "Na środek",
    "dragTheTitleInThePreview": "Przeciągnij napis w oknie podglądu. Aby ustawić go dokładniej, przytrzymaj Alt i użyj strzałek.",
    "chooseColour": "Wybierz kolor",
    "white": "Biały",
    "black": "Czarny",
    "yellow": "Żółty",
    "red": "Czerwony",
    "skyBlue": "Błękitny",
    "purple": "Fioletowy",
    "green": "Zielony",
    "blue": "Niebieski",
    "navy": "Granatowy",
    "maroon": "Bordowy",
    "lightGrey": "Jasnoszary",
    "titleWindow": "Okno przycinania",
    "cropTheTextOutlineAndShadow": "Przytnij napis wraz z obrysem i cieniem",
    "theWindowStaysFixedMovingText": "Okno pozostaje w miejscu. Przewijany napis widać tylko w jego obrębie. Przycięcie napisu nie zmienia tła.",
    "distanceFromTheFrameEdge": "Odległość od krawędzi kadru",
    "left4": "Lewa strona",
    "right4": "Prawa strona",
    "visibleSdRaster": "Wymiary okna (SD)",
    "alsoCropTheBackingAndRules": "Przytnij też podkład i linie",
    "showGuidesInPreviewOnly": "Pokaż granice okna w podglądzie",
    "presets": "Gotowe ustawienia",
    "topAndBottom": "Góra i dół",
    "sides": "Boki",
    "value8AllAround": "Po 8%",
    "reset": "Wyzeruj",
    "topAndBottomCrops5At": "Ustawienie „Góra i dół” przycina 5% wysokości kadru u góry i 9% u dołu. Ustawienie „Boki” przycina po 8% szerokości z lewej i prawej strony.",
    "applyToAllLayers": "Zastosuj do wszystkich warstw",
    "titleMotion": "Ruch napisu",
    "still": "Bez ruchu",
    "upRoll": "W górę (roll)",
    "downRoll": "W dół (roll)",
    "leftCrawl": "W lewo (crawl)",
    "rightCrawl": "W prawo (crawl)",
    "theTextCrossesTheFrameIn": "Wszystkie wiersze połączą się w jeden poziomy pasek. Napis przesunie się przez cały kadr w wyznaczonym czasie.",
    "theTextCrossesTheFrameIn2": "Tekst przewinie się przez cały kadr w wyznaczonym czasie. Podział na wiersze pozostanie bez zmian.",
    "theTitleStaysInPlaceSet": "Napis pozostaje w miejscu. Poniżej możesz ustawić, kiedy ma się pojawić i zniknąć.",
    "playFromStart": "Odtwórz od początku",
    "timing": "Czas wyświetlania",
    "sceneDuration": "Długość sceny",
    "titleIn": "Początek napisu",
    "titleOut": "Koniec napisu",
    "toEnd": "Do końca",
    "travelPerFrame": "Przesunięcie na klatkę",
    "set2LinesPerFrame": "Ustaw 2 linie na klatkę",
    "set2PixelsPerFrame": "Ustaw 2 piksele na klatkę",
    "keepsTheInPointAndAdjusts": "Przewijanie rozpocznie się w tym samym momencie. Program zmieni długość całej sceny tak, aby skończyła się wraz z przewijaniem.",
    "fades": "Pojawianie się i zanikanie",
    "fadeIn": "Pojawianie się",
    "fadeOut": "Zanikanie",
    "imageSource": "Źródło tła",
    "sampleImages": "Przykładowe grafiki",
    "yourFile": "Własny plik",
    "colour2": "Kolor",
    "image": "Grafika",
    "colourBarsSmpte": "Pasy barwne · SMPTE",
    "colourBarsEbu": "Pasy barwne · EBU",
    "smpteEg1Ntsc75Bars": "Plansza SMPTE EG 1 dla NTSC zawiera pasy 75%, wąski rząd pól w odwróconej kolejności i pola PLUGE do oceny poziomu czerni. Przy zmianie systemu program sam dobierze planszę.",
    "ebuPalAndSecam100White": "Na planszy EBU dla PAL i SECAM poziom bieli wynosi 100%, pasów barwnych 75%, a czerni 0%. Przy zmianie systemu program sam dobierze planszę.",
    "forTheBareTestCardHide": "Aby zobaczyć samą planszę, ukryj napisy na osi czasu. W zakładce „Sygnał” wybierz tor „Czysty” i wyłącz ramkę boczną.",
    "bavarianMeadow": "Łąka w Bawarii",
    "parliamentInBudapest": "Parlament w Budapeszcie",
    "backgroundColour": "Kolor tła",
    "enterAHexColourOrChoose": "Wybierz kolor z palety lub wpisz jego kod szesnastkowy (HEX).",
    "detachFile": "Odłącz plik",
    "replaceFile": "Zmień plik",
    "loadVideoOrImage": "Wczytaj wideo lub obraz",
    "youCanAlsoDropAFile": "Plik możesz też przeciągnąć do okna podglądu. Obsługiwane formaty zależą od przeglądarki. Edytor pomija ścieżkę dźwiękową filmu.",
    "framing": "Kadrowanie",
    "fill": "Wypełnij",
    "fit": "Dopasuj",
    "stretch": "Rozciągnij",
    "barColour": "Kolor pasów",
    "videoOffset": "Początek wideo",
    "loopVideo": "Zapętl wideo",
    "matchSceneToVideo": "Dopasuj scenę do wideo",
    "green2": "Zielony",
    "bothButtonsSetASolidBackground": "Wybierz zielone lub niebieskie tło do kluczowania. Oba przyciski ustawiają tor „Czysty” i wyłączają ramkę boczną. Możesz też zapisać napisy jako PNG z przezroczystym tłem.",
    "deckBetacamSp": "Magnetowid – Betacam SP",
    "deckVhsSVhs": "Magnetowid – VHS / S-VHS",
    "wornTape": "Zużyta kopia",
    "spCopy": "Kopia SP",
    "betacamSpRecordsLumaAndColour": "Betacam SP zapisuje sygnały jasności i koloru na oddzielnych ścieżkach. W trybie „Kopia SP” wyraźniej widać szum, przesunięcie kolorów i krótkie zaniki sygnału.",
    "vhsSoftensColourMoreThanLuma": "Na nagraniu VHS granice barw są mniej wyraźne niż kontury wynikające z różnic jasności. S-VHS lepiej zachowuje drobne szczegóły obrazu.",
    "effectMix": "Siła efektu",
    "lumaBandwidth": "Pasmo jasności",
    "chromaBandwidth": "Pasmo koloru",
    "yCDelay": "Opóźnienie Y/C",
    "bYAndRYSkew": "Przesunięcie B–Y i R–Y",
    "samp": "pr.",
    "edgeRinging": "Echo krawędzi",
    "lumaNoise": "Szum jasności",
    "chromaNoise": "Szum koloru",
    "lineJitter": "Drżenie linii",
    "dropouts": "Drobne zaniki",
    "playbackBlur": "Rozmycie obrazu",
    "softensThePictureAndDeckNoise": "Filtr rozmywa w poziomie zarówno obraz, jak i szum taśmy. Przy 0% o ostrości decydują ustawienia pasma jasności i koloru.",
    "secamColourTrails": "Smugi koloru w SECAM",
    "switchingStrength": "Siła zakłócenia",
    "fromBottom": "Odległość od dołu",
    "lines2": "lin.",
    "distanceIsInLinesOfA": "Odległość od dołu podano w liniach dla kadru o wysokości 576 linii. W NTSC program przelicza ją dla obrazu o wysokości 480 linii.",
    "majorTapeDropouts": "Duże zaniki sygnału",
    "meanInterval": "Średni odstęp",
    "dropoutSize": "Rozmiar zaniku",
    "dropoutSoftness": "Rozmycie zaniku",
    "goToDropout": "Przejdź do zaniku",
    "reshuffle": "Inny rozkład",
    "atHighCompensationTheDeckMainly": "Większość zaników trwa jedną klatkę. Magnetowid powtarza sygnał jasności z linii tuż nad zanikiem. Suwak „Rozmycie zaniku” wpływa na krawędzie pasa i widoczny w nim szum.",
    "shortBurstsOfLightAndDark": "Krótkie serie jasnych i ciemnych smug pojawiają się niezależnie od drobnych zaników.",
    "analogueSatellite": "Analogowa telewizja satelitarna",
    "satelliteFmInterference": "Zakłócenia sygnału satelitarnego (FM)",
    "impulseDensity": "Gęstość impulsów",
    "impulseStrength": "Siła impulsów",
    "lightAndDarkStreaksMultiplyRapidly": "Im słabszy odbiór, tym więcej widać jasnych i ciemnych kresek. Ich widoczność zależy również od ustawień odbioru TV.",
    "increaseTheTapeMixToSee": "Aby zobaczyć zanik, zwiększ wartość suwaka „Siła efektu” w ustawieniach magnetowidu.",
    "noDropoutInThisSceneMake": "W tej scenie nie ma dużych zaników sygnału. Wydłuż scenę lub zmniejsz wartość w polu „Średni odstęp”.",
    "dropoutCompensation": "Kompensacja zaników",
    "atHighCompensationTheDeckReplaces": "Im silniejsza kompensacja, tym większą część brakującego sygnału magnetowid uzupełnia próbkami z poprzedniej linii obrazu.",
    "headSwitchingAtTheBottom": "Przełączanie głowic u dołu kadru",
    "oneYCSampleIsAbout": "Jedna próbka opóźnienia Y/C odpowiada ok. 74 ns. Na ekranie telewizora kineskopowego zwykle nie było widać zakłóceń przy przełączaniu głowic, ponieważ dolny brzeg kadru znajdował się poza ekranem.",
    "secamReception": "Odbiór w systemie SECAM",
    "goodReception": "Dobry odbiór",
    "weakReception": "Słaby odbiór",
    "secamMix": "Siła efektu SECAM",
    "residualCarrier": "Pozostałość podnośnej",
    "chromaDelay": "Opóźnienie koloru",
    "receptionNoise": "Szum odbioru",
    "colourImpulses": "Kolorowe zakłócenia",
    "theDecoderCombinesColourFromTwo": "Dekoder SECAM odtwarza kolor z dwóch kolejnych linii tego samego półobrazu. Na poziomych granicach barw mogą być widoczne drobne schodki. Ustaw siłę efektu SECAM na 0%, aby pominąć ten etap.",
    "reception": "Odbiór",
    "compositeMix": "Udział sygnału zespolonego",
    "yCCrosstalk": "Przesłuch Y/C",
    "videoPath": "Tor wideo",
    "sideBorders": "Ramka boczna",
    "vhsFrame": "Kadr VHS",
    "centredFrame": "Równe boki",
    "leftBorder": "Lewy pas",
    "rightBorder": "Prawy pas",
    "edgeSoftness": "Rozmycie krawędzi",
    "slightlyCurvedEdges": "Lekko zakrzywione krawędzie",
    "theBordersCoverThePictureAnd": "Pasy zasłaniają brzegi obrazu wraz z napisami. Dopiero potem program nakłada efekty. Szerokość podaje się w próbkach SD. Wpisz 0, aby wyłączyć pas po danej stronie.",
    "clean": "Czysty",
    "tape": "Taśma",
    "tvReception": "Odbiór TV",
    "order": "Kolejność",
    "tapeFirst": "Najpierw taśma",
    "tvReceptionFirst": "Najpierw odbiór TV",
    "theCleanPicturePreservesTheText": "Litery zachowują charakterystyczne, lekko schodkowane krawędzie.",
    "playBackTheTapeThenTransmit": "Tak wygląda program nadawany z taśmy i odbierany przez antenę.",
    "receiveAnOffAirSignalThen": "Tak wygląda program nagrany z anteny i odtworzony z taśmy.",
    "betacamSpRecordsComponentVideoEnable": "Betacam SP zapisuje obraz w postaci sygnału komponentowego. Zaznacz „Uwzględnij odbiór TV”, aby zobaczyć różnicę między PAL a SECAM.",
    "tapePlaybackOnly": "Obraz odtwarzany bezpośrednio z taśmy.",
    "offAirReceptionOnly": "Obraz odbierany przez antenę.",
    "simulateFields": "Symulacja półobrazów",
    "unavailable": "niedostępny",
    "gpuAcceleration": "Akceleracja GPU",
    "accelerationAffectsThePreviewAllExports": "Akceleracja GPU działa tylko w podglądzie. Przy eksporcie obraz zawsze przetwarza procesor (CPU).",
    "characterRaster": "Raster znaków",
    "early": "Wczesny",
    "classic": "Klasyczny",
    "late": "Późny",
    "edges": "Krawędzie liter",
    "value2LevelsHard": "2 poziomy (ostre)",
    "value4LevelsClassic": "4 poziomy (klasyczne)",
    "value16LevelsSoft": "16 poziomów (miękkie)",
    "value256Levels": "256 poziomów",
    "fontPairs": "Zgodnie z fontem",
    "value1PxGrid": "Siatka 1 px",
    "value2PxGrid": "Siatka 2 px",
    "value3PxGrid": "Siatka 3 px",
    "verticalFilter": "Filtr pionowy",
    "theGridRoundsAdvanceWidthsAnd": "Gdy wybierzesz siatkę, program zaokrągli szerokość każdego znaku do wielokrotności jej kroku i pominie kerning zapisany w foncie. Filtr pionowy ogranicza migotanie cienkich poziomych linii.",
    "outputFormat": "Format wyjściowy",
    "sdSamples": "Raster SD",
    "value43File": "Obraz w pliku",
    "pixelAspectCorrectionGivesA4": "Przy eksporcie program przelicza szerokość obrazu tak, aby plik miał proporcje 4:3 i kwadratowe piksele.",
    "close": "Zamknij",
    "layerName": "Nazwa warstwy",
    "projectName": "Nazwa projektu",
    "name2": "Nazwa",
    "save": "Zapisz",
    "seconds": "Długość sceny w sekundach",
    "from01To600S": "Wpisz czas od 0,1 do 600 s. Zmiana długości sceny może wpłynąć na prędkość przewijania napisów.",
    "apply": "Zastosuj",
    "resetTheScene": "Przywrócić wprowadzenie?",
    "thisReplacesTheCurrentTitlesAnd": "Scena początkowa zastąpi bieżące napisy, tło i ustawienia sygnału. Możesz cofnąć tę zmianę.",
    "reset2": "Przywróć",
    "projectsStoreTitlesAndSettingsKeep": "Plik projektu zawiera napisy i ustawienia. Własne filmy, zdjęcia i fonty zachowaj osobno.",
    "theSamplePhotosHaveChangedCheck": "Zestaw przykładowych zdjęć się zmienił. Sprawdź, czy w tle widać właściwe zdjęcie.",
    "relinkSourceFiles": "Dołącz ponownie pliki źródłowe",
    "readError": "Błąd odczytu",
    "chooseATitlerJsonOrRaster": "Wybierz projekt zapisany w tym edytorze. Plik powinien mieć rozszerzenie .titler.json lub .raster.json.",
    "cannotReadFile": "Nie udało się odczytać pliku",
    "checkThatTheFontIsA": "Sprawdź, czy plik fontu jest w formacie TTF, OTF, WOFF lub WOFF2 i czy nie jest uszkodzony.",
    "chooseAnImageOrAVideo": "Wybierz obraz lub film w formacie obsługiwanym przez przeglądarkę. W przypadku filmu wypróbuj MP4 z kodekiem H.264 lub WebM.",
    "fileReady": "Plik gotowy do pobrania",
    "savedFrame": "Podgląd wyeksportowanej klatki",
    "downloadFile": "Pobierz plik",
    "exportError": "Błąd eksportu",
    "fileFormat": "Format pliku",
    "movPngWithAlphaTitlesOnly": "MOV · PNG z kanałem alfa (same napisy)",
    "pngCurrentFrame": "PNG · bieżąca klatka",
    "pngTitleWithAlpha": "PNG · napisy z kanałem alfa",
    "value43Dimensions": "Wymiary obrazu (4:3)",
    "prepareFile": "Przygotuj plik",
    "exporting": "Eksportowanie",
    "preparingFrames": "Przygotowywanie klatek…",
    "keepThisTabOpenUntilThe": "Nie zamykaj tej karty do zakończenia eksportu.",
    "cancel": "Anuluj",
    "cancelling": "Anulowanie…",
    "exportCancelled": "Eksport anulowany",
    "solidColourAndCleanSignal": "Ustawiono jednolite tło i wyłączono efekty sygnału oraz ramkę boczną.",
    "windowSettingsAppliedToAllLayers": "Zastosowano te same ustawienia przycinania do wszystkich warstw.",
    "thisTitleNeedsOver10Minutes": "Przy tej prędkości przewijanie zajęłoby ponad 10 minut. Podziel tekst na krótsze części.",
    "all16LayersAreInUse": "W jednej scenie można umieścić do 16 warstw.",
    "previewingTheMidpointExportIncludesThe": "W podglądzie widać napis w połowie drogi. Film rozpocznie się od pierwszej klatki sceny.",
    "theBrowserPausedTheVideoStart": "Przeglądarka wstrzymała odtwarzanie filmu. Kliknij ponownie przycisk odtwarzania.",
    "splitTheLongestLineOrChoose": "Podziel najdłuższy wiersz na kilka krótszych lub wybierz przewijanie poziome.",
    "noH264ConfigurationChooseAnother": "Nie udało się utworzyć pliku MP4. Brakuje ustawień kodera H.264. Wybierz inny format eksportu.",
    "couldNotCreateTheImage": "Nie udało się utworzyć obrazu.",
    "couldNotReadTheVideoFrame": "Przeglądarka nie odczytała klatki filmu w tle. Spróbuj przekonwertować film do formatu MP4 lub WebM.",
    "theEncoderSkippedOrReorderedA": "Koder pominął klatkę lub zmienił kolejność klatek. Wybierz inny format, np. MOV.",
    "theFileExceeded500MbIn": "Rozmiar danych w pamięci przekroczył limit 500 MB. Skróć scenę lub wybierz format z większą kompresją.",
    "someFramesAreMissingTryMov": "W wyeksportowanym filmie brakuje klatek. Spróbuj ponownie z innym kodekiem lub wybierz MOV.",
    "chromaKey": "Kluczowanie kolorem (chroma key)",
    "tvSat": "TV (SAT)",
    "ntsc5994Fps2": "NTSC 59,94 kl./s",
    "ntsc60Fps2": "NTSC 60 kl./s",
    "pageTitle": "TV Titler 80 – telewizyjny generator napisów",
    "applyTemplate": "Zastosuj szablon „{name}”",
    "layerNumber": "Warstwa {n}",
    "paletteLabel": "Paleta kolorów dla pola „{name}”",
    "missingFont": "Brakuje fontu „{name}”. Wczytaj go ponownie.",
    "cropReadout": "{size} (kadr {frame})",
    "lineOne": "linia",
    "lineFew": "linie",
    "lineOther": "linii",
    "durationHint": "Film trwa {duration} s. Jeśli skończy się przed końcem sceny, na ekranie pozostanie ostatnia klatka. Aby powtarzać film, włącz „Zapętl wideo”.",
    "relinkFiles": "Brakuje plików ({files}). W zakładce „Tekst” wczytaj ponownie fonty, a w zakładce „Tło” zdjęcie lub film.",
    "loadedFont": "Wczytano font „{name}”",
    "loadedFile": "Wczytano plik „{name}”",
    "noPreview": "Ta przeglądarka nie obsługuje podglądu plików w tym formacie. Możesz pobrać plik i otworzyć go w innym programie.",
    "transparentTitles": "Napisy na przezroczystym tle",
    "fpsUnit": "kl./s",
    "kerning": "Kerning",
    "frameOne": "klatka",
    "frameFew": "klatki",
    "frameCount": "klatek",
    "noAudio": "bez dźwięku",
    "movForEditing": "plik MOV do montażu",
    "missingSources": "Przed eksportem wczytaj ponownie brakujące pliki ({files}).",
    "saveStill": "W pliku PNG znajdzie się klatka widoczna teraz w podglądzie.",
    "saveAlpha": "Plik PNG będzie zawierał napisy i podkłady na przezroczystym tle, bez ramki bocznej i efektów sygnału.",
    "saveMovie": "Film zostanie zapisany bez dźwięku i obejmie całą scenę od pierwszej klatki.",
    "savePngMovie": "W pliku znajdą się napisy i podkłady na przezroczystym tle, bez efektów sygnału. Do montażu potrzebny jest program obsługujący klatki PNG w plikach MOV. Plik może być duży.",
    "saveJpegMovie": "Pliki Motion JPEG zajmują dużo miejsca. Przy dłuższych scenach warto wybrać format z większą kompresją.",
    "saveEncoded": "Po zakończeniu kodowania kliknij „Pobierz plik”.",
    "missingAssets": "Brakuje plików programu",
    "extractFolder": "Rozpakuj cały folder TV-Titler-80 i sprawdź, czy zawiera podfoldery images, fonts i compat.",
    "sourcesHeading": "Materiały techniczne",
    "privacyHeading": "Prywatność",
    "creditsHeading": "Autorstwo i licencje",

    // Optional diagnostic page (tests/gpu.html)
    "gpuIntro": "Test porównuje wartości RGB uzyskane dwiema metodami renderowania obrazu (CPU i WebGL 2). Liczba klatek testowych wynosi {n}. Przeglądarka może obsługiwać WebGL programowo.",
    "gpuLimits": "Dla 8-bitowych składowych RGB średnia różnica musi być mniejsza niż 0,1. Co najmniej 99,9% różnic musi się mieścić w zakresie od 0 do 2, a największa nie może przekraczać 4. Jeśli test wykaże większe rozbieżności, wyłącz akcelerację GPU w zakładce „Sygnał”. Przy eksporcie obraz zawsze przetwarza procesor.",
    "gpuRow": "Lp.",
    "gpuSystem": "System",
    "gpuPath": "Tor",
    "gpuMean": "Średnia",
    "gpuPercentile": "P99,9",
    "gpuMax": "Maks.",
    "gpuResult": "Wynik",
    "gpuRun": "Uruchom",
    "gpuUnavailable": "Przeglądarka nie udostępnia WebGL 2. Edytor użyje procesora (CPU).",
    "gpuLoss": "zanik",
    "gpuBorders": "ramka",
    "gpuCheck": "Sprawdź",
    "gpuPassed": "Zaliczono {n} z {total}",
    "gpuInterrupted": "Przerwano test."
  }
});
