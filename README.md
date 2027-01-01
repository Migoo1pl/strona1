# VIDORA — portal wideo

Responsywny, statyczny portal wideo w HTML/CSS/JavaScript, przygotowany do publikacji przez GitHub Pages.

## Co działa w tej wersji
- publiczna biblioteka materiałów, wyszukiwarka i filtrowanie kategorii;
- odtwarzanie filmów z YouTube w osadzonym odtwarzaczu;
- panel administratora: dodawanie, edycja i usuwanie wpisów;
- miniatury automatycznie pobierane z YouTube lub ustawiane własnym adresem;
- układ dostosowany do telefonu i komputera.

## WAŻNE — ograniczenie GitHub Pages
GitHub Pages hostuje wyłącznie statyczne pliki. Ta wersja zapisuje treści w `localStorage` przeglądarki. Oznacza to, że:
- wpisy dodane w panelu są widoczne tylko w tej samej przeglądarce i na tym samym urządzeniu;
- inni odwiedzający nie zobaczą automatycznie Twoich nowych wpisów;
- hasło wpisane w `app.js` nie jest prawdziwym zabezpieczeniem — każdy może pobrać pliki strony i odczytać je z kodu.

Nie publikuj tu poufnych danych ani nie traktuj panelu jako bezpiecznego systemu logowania.

## Jak uruchomić
1. Rozpakuj archiwum.
2. Otwórz `index.html` w przeglądarce.
3. Kliknij „Panel administratora”.
4. Hasło demonstracyjne: `zmien-to-haslo`.

## Jak opublikować na GitHub Pages
1. Utwórz nowe publiczne repozytorium na GitHubie, np. `vidora-portal`.
2. Wgraj do głównego katalogu repozytorium pliki `index.html`, `style.css`, `app.js` i `README.md`.
3. Otwórz **Settings → Pages**.
4. W sekcji **Build and deployment** wybierz **Deploy from a branch**.
5. Wybierz branch `main` oraz folder `/ (root)`, następnie zapisz.
6. Po zakończeniu publikacji GitHub pokaże adres strony.

## Jak dodać materiały dla wszystkich odwiedzających — na razie
W tej wersji należy edytować tablicę `starterVideos` w `app.js`, zapisać zmiany i wypchnąć je do repozytorium. GitHub Pages opublikuje aktualizację po wdrożeniu.

## Docelowa wersja z prawdziwym panelem
Żeby dodawać wpisy z panelu i publikować je wszystkim bez ręcznej edycji plików, potrzebny jest backend/CMS z autoryzacją, np. Supabase albo Decap CMS z odpowiednim dostawcą logowania i zapisem do repozytorium. Sam GitHub Pages nie zapewnia bazy danych ani bezpiecznego logowania administratora.

## Wideo
W tej wersji formularz przyjmuje linki YouTube (np. `https://www.youtube.com/watch?v=...`). Nie przesyłaj dużych plików MP4 do repozytorium GitHub — użyj hostingu wideo lub storage zewnętrznego i dodaj odpowiednią integrację.
