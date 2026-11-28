# pondoodlegames.github.io

Strona Pondoodle Games na GitHub Pages: polityki prywatności wszystkich gier pod jednym adresem.

- `https://pondoodlegames.github.io/privacy/kapibara-wars/`
- `https://pondoodlegames.github.io/privacy/plac-zabaw/`
- `https://pondoodlegames.github.io/privacy/spokoj/`
- `https://pondoodlegames.github.io/privacy/kapibary-na-kolkach/`
- `https://pondoodlegames.github.io/privacy/wieza/`
- `https://pondoodlegames.github.io/privacy/onsen/`

Strony pomocy (źródła w `src/help/<gra>.<język>.md`, jedna strona na język):

- `https://pondoodlegames.github.io/kapibary-na-kolkach/pomoc/`
- `https://pondoodlegames.github.io/kapibary-na-kolkach/help/`
- `https://pondoodlegames.github.io/onsen/pomoc/`
- `https://pondoodlegames.github.io/onsen/help/`

Treść zmienia się w `src/<gra>.md` (po angielsku i po polsku), potem `node build.mjs`, commit i push. Polityka musi się zgadzać z deklaracjami w sklepach (`docs/store/DATA_SAFETY.md` w projekcie gry) i z kodem: jeśli gra zacznie cokolwiek wysyłać, najpierw zmieniamy politykę.

Strony nie ładują nic z zewnątrz: bez krojów z sieci, skryptów, ciasteczek i liczników. Adresy w `slug` są niezależne od tytułów gier, które mogą się jeszcze zmienić.

## Strona gier

`https://pondoodlegames.github.io/games/`: karta każdej gry z ikoną, tytułem i krótkim opisem z karty sklepu oraz odznakami tylko tych sklepów, w których gra naprawdę jest. Generuje ją `node tools/games.mjs` (Node 22, czyta `../<gra>/docs/store/`, sprawdza sklepy w chwili generowania). Uruchom ponownie, gdy gra wejdzie do sklepu albo kraju.

- Adres z kanałem do opisów kont: `https://pondoodlegames.github.io/games/?z=youtube` (także `tiktok`, `instagram`, `reddit`, `press`). Skrypt dopisuje kanał do linków Google Play (`referrer` z `utm_source`, widoczny w Play Console). Linki App Store zostają bez parametrów, dopóki w `tools/games.mjs` nie ma tokenu dostawcy (`APPLE_PROVIDER_TOKEN`).
- Język kart według przeglądarki (8 języków studia) albo `?lang=ja`. Bez JavaScriptu strona jest po angielsku.
- Odznaki są lokalne (`games/badges/`), oficjalne i bez zmian; zasady Google i Apple są opisane w nagłówku `tools/games.mjs`.
