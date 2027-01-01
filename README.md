# VIDORA — kompletny pakiet projektu

## Pliki strony (GitHub Pages)
W katalogu głównym repozytorium `strona1` umieść:
- `index.html`
- `style.css`
- `app.js`

## Supabase
`supabase-schema.sql` to schemat tabeli i polityk RLS. Przed uruchomieniem zamień `YOUR_ADMIN_EMAIL@example.com` na dokładny adres administratora. Ten sam adres ustaw w `app.js` i `worker/wrangler.toml`.

W Supabase ustaw Site URL oraz Redirect URLs na `https://migoo1pl.github.io/strona1/`.

## Konfiguracja wymagająca danych z Twoich kont
W `app.js` uzupełnij:
- `SUPABASE_URL` — Project URL
- `SUPABASE_ANON_KEY` — publiczny anon/publishable key
- `UPLOAD_WORKER_URL` — adres wdrożonego Workera
- `VIDEO_PUBLIC_BASE_URL` — publiczna domena dostarczania obiektów R2
- `ADMIN_EMAIL` — email administratora

W `worker/wrangler.toml` ustaw adres Supabase, email administratora, nazwę bucketa i dozwolony origin. Sekrety ustaw komendami z `worker/README.md`.

## Ważne
- Nie umieszczaj service-role key ani sekretów R2 w `app.js` ani w repozytorium.
- W tym pakiecie nie ma Twoich prywatnych danych logowania ani sekretów. Zostawiłem bezpieczne pola do uzupełnienia, bo nie wolno zgadywać tych wartości.
- Nie zmieniaj nazw plików `index.html`, `style.css`, `app.js`.
- Samo przygotowanie plików nie wdraża Workera ani nie konfiguruje kont Supabase/Cloudflare.
- R2 nie transkoduje filmów. Dla zgodności używaj MP4 H.264 + AAC.
