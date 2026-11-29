// Strona „Gry” (games/index.html): karta każdej gry z ikoną, tytułem, jednym zdaniem z karty sklepu i odznakami
// sklepów, w których gra naprawdę jest. Generowana tutaj, nie w przeglądarce: strona niczego nie sprawdza i niczego nie śledzi.
// Użycie (Node 22): node tools/games.mjs    potem obejrzeć games/, commit i push.
// Uruchomić ponownie, gdy gra wejdzie do sklepu albo kraju albo zmieni się karta sklepu.
//
// Źródła: ../<gra>/docs/store/store.json (google.package, apple.bundleId, languages, listing, fields, langFiles)
// i pliki kart sklepów gier. To, czy gra jest w sklepie, sprawdzamy jak marketing_bot/lib/stores.mjs:
// karta Google Play (200 albo 404) i wyszukiwarka iTunes po bundle ID (kraje z APPLE_COUNTRIES).
//
// Odznaki (games/badges/, pliki lokalne, bez linkowania do cudzych serwerów):
// - Google Play: oficjalne PNG ze strony https://play.google.com/intl/en_us/badges/ (gp-<język>.png).
//   Zasady Google: odznaka tylko z linkiem do karty w Google Play, bez zmian w grafice, w języku strony,
//   na stronie dopisek „Google Play and the Google Play logo are trademarks of Google LLC.”
// - App Store: oficjalne SVG z Apple Marketing Tools (toolbox.marketingtools.apple.com, as-<język>.svg).
//   Zasady Apple: bez zmian w odznace, wysokość na ekranie co najmniej 40 px, wolne pole wokół co najmniej 1/4
//   wysokości odznaki, odznaka w języku strony, tylko z linkiem do aplikacji w App Store, dopisek o znakach Apple.
// - Linki App Store nie mają parametrów kampanii: do `ct=` potrzebny jest token dostawcy (`pt=`) z App Store
//   Connect (Analityka, Kampanie), którego tu nie mamy. Gdy właściciel go poda, wpisz go w APPLE_PROVIDER_TOKEN.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const STUDIO = path.resolve(ROOT, '..');
const OUT = path.join(ROOT, 'games');
const APPLE_PROVIDER_TOKEN = ''; // pt= z linku kampanii App Store Connect; pusty: linki App Store bez ct=
const APPLE_COUNTRIES = ['us', 'gb', 'jp', 'pl', 'de']; // gdzie pytamy iTunes; pl i de mówią, czy gra jest w UE
const LANGS = ['en', 'pl', 'de', 'es', 'fr', 'pt-BR', 'ja', 'ko'];
// Kolejność kart: najpierw gry w obu sklepach, na końcu zapowiedzi
const GAMES = [
  { dir: 'kapibara_wyscig', id: 'wheels' },
  { dir: 'kapibara_klocki', id: 'blocks' },
  { dir: 'kapibara_spokoj', id: 'calm' },
  { dir: 'kapibara_wars', id: 'wars' },
  { dir: 'kapibara_kosmos', id: 'cosmos' },
  { dir: 'kapibara_plac_zabaw', id: 'playground' },
  { dir: 'kapibara_podskoki', id: 'relay' },
  { dir: 'kapibara_onsen', id: 'onsen' },
  { dir: 'kapibara_wieza', id: 'tangerine' },
];
const UI = {
  en: { title: 'Our games', lead: 'Small games without ads, energy or loot boxes. Each one starts free.', soon: 'Coming soon', gp: 'Get it on Google Play', as: 'Download on the App Store', eu: 'App Store: not yet available in the EU.', back: 'Pondoodle Games' },
  pl: { title: 'Nasze gry', lead: 'Małe gry bez reklam, energii i skrzynek. Każda zaczyna się za darmo.', soon: 'Wkrótce', gp: 'Pobierz z Google Play', as: 'Pobierz z App Store', eu: 'App Store: jeszcze niedostępna w UE.', back: 'Pondoodle Games' },
  de: { title: 'Unsere Spiele', lead: 'Kleine Spiele ohne Werbung, Energie oder Lootboxen. Jedes startet kostenlos.', soon: 'Demnächst', gp: 'Jetzt bei Google Play', as: 'Laden im App Store', eu: 'App Store: in der EU noch nicht verfügbar.', back: 'Pondoodle Games' },
  es: { title: 'Nuestros juegos', lead: 'Juegos pequeños sin anuncios, energía ni cajas de botín. Todos empiezan gratis.', soon: 'Próximamente', gp: 'Disponible en Google Play', as: 'Descargar en el App Store', eu: 'App Store: aún no disponible en la UE.', back: 'Pondoodle Games' },
  fr: { title: 'Nos jeux', lead: 'Des petits jeux sans pub, sans énergie ni coffres à butin. Chacun commence gratuitement.', soon: 'Bientôt', gp: 'Disponible sur Google Play', as: 'Télécharger dans l’App Store', eu: 'App Store : pas encore disponible dans l’UE.', back: 'Pondoodle Games' },
  'pt-BR': { title: 'Nossos jogos', lead: 'Jogos pequenos sem anúncios, energia ou caixas de recompensa. Todos começam de graça.', soon: 'Em breve', gp: 'Disponível no Google Play', as: 'Baixar na App Store', eu: 'App Store: ainda não disponível na UE.', back: 'Pondoodle Games' },
  ja: { title: 'ゲーム一覧', lead: '広告、スタミナ、ガチャのない小さなゲーム。どれも無料で始められます。', soon: '近日公開', gp: 'Google Play で手に入れよう', as: 'App Store からダウンロード', eu: 'App Store：EU ではまだ配信していません。', back: 'Pondoodle Games' },
  ko: { title: '우리 게임', lead: '광고, 에너지, 뽑기 없는 작은 게임. 모두 무료로 시작해요.', soon: '출시 예정', gp: 'Google Play에서 다운로드', as: 'App Store에서 다운로드하기', eu: 'App Store: EU에서는 아직 이용할 수 없어요.', back: 'Pondoodle Games' },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Tytuł i krótki opis Google Play z pliku karty gry (JSON albo Markdown z blokami ```text pod ### gp.title)
function listing(dir, store, lang) {
  const file = (store.langFiles || {})[lang] || lang;
  const f = path.join(STUDIO, dir, 'docs/store', store.listing.replace('{lang}', lang).replace('{file}', file));
  if (!fs.existsSync(f)) return null;
  const src = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.json')) { const j = JSON.parse(src); return { title: j.title, short: j.short }; }
  const field = (k) => {
    const key = (store.fields || {})[k] || k;
    let m = src.match(new RegExp(`### ${key.replace('.', '\\.')}\\b[^\\n]*\\n+\`\`\`text\\n([\\s\\S]*?)\\n\`\`\``));
    if (m && /^= /.test(m[1])) return field(m[1].slice(2).trim());
    return m ? m[1].trim() : null;
  };
  return { title: field('title'), short: field('short') };
}

async function onPlay(pkg) {
  const r = await fetch(`https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}&hl=en`, { method: 'HEAD' });
  if (r.status === 404) return false;
  if (!r.ok) throw new Error(`Google Play: ${r.status} dla ${pkg}`);
  return true;
}
async function onApple(bundle) {
  const found = {};
  for (const c of APPLE_COUNTRIES) {
    const r = await fetch(`https://itunes.apple.com/lookup?bundleId=${encodeURIComponent(bundle)}&country=${c}`);
    if (!r.ok) throw new Error(`iTunes lookup: ${r.status} dla ${bundle}`);
    const id = (await r.json()).results?.[0]?.trackId;
    if (id) found[c] = id;
  }
  const id = Object.values(found)[0];
  return id ? { id, eu: Boolean(found.pl || found.de) } : null;
}

const games = [];
for (const g of GAMES) {
  const store = JSON.parse(fs.readFileSync(path.join(STUDIO, g.dir, 'docs/store/store.json'), 'utf8'));
  const text = {};
  for (const l of LANGS) { const t = listing(g.dir, store, l); if (t?.title && t?.short) text[l] = t; }
  if (!text.en) throw new Error(`${g.dir}: brak angielskiej karty sklepu`);
  const pkg = store.google?.package;
  const play = pkg && await onPlay(pkg) ? `https://play.google.com/store/apps/details?id=${pkg}` : null;
  const apple = store.apple?.bundleId ? await onApple(store.apple.bundleId) : null;
  // Ikona 256 px (2x dla 128 px na ekranie) prosto z grafiki sklepu
  const icon = path.join(STUDIO, g.dir, 'docs/store', store.graphics?.icon || 'graphics/icon-512.png');
  fs.mkdirSync(path.join(OUT, 'icons'), { recursive: true });
  execFileSync('sips', ['-Z', '256', icon, '--out', path.join(OUT, 'icons', `${g.id}.png`)], { stdio: 'ignore' });
  games.push({ ...g, text, play, apple: apple && { url: `https://apps.apple.com/app/id${apple.id}`, eu: apple.eu } });
  console.log(`${g.id.padEnd(11)} Google Play: ${play ? 'tak' : 'nie'}  App Store: ${apple ? (apple.eu ? 'tak' : 'tak, poza UE') : 'nie'}  języki: ${Object.keys(text).join(' ')}`);
}

const card = (g) => {
  const t = g.text.en;
  const badges = [];
  if (g.play) badges.push(`<a class="badge gp" data-store="gp" href="${esc(g.play)}"><img src="badges/gp-en.png" width="155" height="60" alt="${esc(UI.en.gp)}" data-i18n-alt="gp" data-badge="gp"></a>`);
  if (g.apple) badges.push(`<a class="badge as" data-store="as" href="${esc(g.apple.url)}"><img src="badges/as-en.svg" height="40" alt="${esc(UI.en.as)}" data-i18n-alt="as" data-badge="as"></a>`);
  const note = g.apple && !g.apple.eu ? `<p class="note" data-i18n="eu">${esc(UI.en.eu)}</p>` : '';
  const soon = badges.length ? '' : `<p class="soon" data-i18n="soon">${esc(UI.en.soon)}</p>`;
  return `<li class="game" id="${g.id}" data-game="${g.id}">
<img class="icon" src="icons/${g.id}.png" width="96" height="96" alt="">
<div><h2 data-t="title">${esc(t.title)}</h2>
<p data-t="short">${esc(t.short)}</p>
${badges.length ? `<p class="badges">${badges.join('')}</p>` : soon}${note}</div>
</li>`;
};

const texts = Object.fromEntries(games.map((g) => [g.id, g.text]));
const CSS = `:root{--bg:#fffdf7;--fg:#2b2236;--muted:#6a5a7a;--accent:#7a4a8c;--line:#e8e0f0;--code:#f3eef8}
@media (prefers-color-scheme:dark){:root{--bg:#1c1628;--fg:#efe9f7;--muted:#b6a8c6;--accent:#d7a8ff;--line:#3a3050;--code:#2a2238}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 16px 64px}h1{font-size:1.7em;line-height:1.25;margin:.6em 0 .3em}
a{color:var(--accent)}
nav{display:flex;gap:16px;flex-wrap:wrap;align-items:center;border-bottom:1px solid var(--line);padding-bottom:12px;font-size:.95em}nav .brand{font-weight:700;color:var(--fg);text-decoration:none;margin-right:auto}
footer{color:var(--muted);font-size:.85em;margin-top:56px;border-top:1px solid var(--line);padding-top:12px}
ul.list{list-style:none;padding:0;margin:24px 0 0}
li.game{display:flex;gap:16px;align-items:flex-start;padding:20px 0;border-top:1px solid var(--line)}
li.game .icon{flex:none;width:96px;height:96px;border-radius:22px}
li.game h2{font-size:1.15em;margin:0 0 .2em;line-height:1.3}li.game p{margin:0 0 .5em}
p.badges{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:.6em 0 0}
a.badge{display:inline-block;line-height:0}a.badge img{height:40px;width:auto;display:block}
a.badge.gp img{height:60px;margin:-10px -9px}
p.soon{color:var(--muted);font-weight:600}p.note{color:var(--muted);font-size:.85em}
@media (max-width:420px){li.game .icon{width:72px;height:72px;border-radius:16px}}`;

// Skrypt (opcjonalny, bez niego strona jest po angielsku i z czystymi linkami):
// 1) ?z=<kanał> z listy dopisuje do linków Google Play referrer z utm_source=<kanał>, utm_campaign=games-page
//    (i ct= do App Store, gdy jest token dostawcy). Nic nie zapisuje i nic nie wysyła.
// 2) język przeglądarki (albo ?lang=) wybiera teksty kart i odznaki w tym języku.
const JS = `(function(){var q=new URLSearchParams(location.search),T=${JSON.stringify(texts)},U=${JSON.stringify(UI)},L=${JSON.stringify(LANGS)},PT=${JSON.stringify(APPLE_PROVIDER_TOKEN)};
var z=q.get('z');if(['youtube','tiktok','instagram','reddit','press'].indexOf(z)>=0){document.querySelectorAll('a[data-store=gp]').forEach(function(a){a.href+= '&referrer='+encodeURIComponent('utm_source='+z+'&utm_campaign=games-page')});
if(PT)document.querySelectorAll('a[data-store=as]').forEach(function(a){a.href+='?pt='+PT+'&ct='+z+'&mt=8'})}
var want=(q.get('lang')||navigator.language||'en'),lang=L.indexOf(want)>=0?want:(want.toLowerCase().indexOf('pt')===0?'pt-BR':want.slice(0,2));if(L.indexOf(lang)<0||lang==='en')return;
var u=U[lang];document.documentElement.lang=lang;document.title=u.title+' · Pondoodle Games';document.querySelector('h1').textContent=u.title;document.querySelector('.lead').textContent=u.lead;
document.querySelectorAll('[data-i18n]').forEach(function(e){e.textContent=u[e.dataset.i18n]});
document.querySelectorAll('img[data-badge]').forEach(function(i){i.src='badges/'+i.dataset.badge+'-'+lang+(i.dataset.badge==='gp'?'.png':'.svg');i.alt=u[i.dataset.i18nAlt]});
document.querySelectorAll('li.game').forEach(function(li){var t=T[li.dataset.game][lang];if(!t)return;li.querySelector('[data-t=title]').textContent=t.title;li.querySelector('[data-t=short]').textContent=t.short})})();`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(UI.en.title)} · Pondoodle Games</title>
<meta name="description" content="Pondoodle Games: small capybara games without ads, on Google Play and the App Store">
<style>${CSS}</style>
</head>
<body>
<main>
<nav><a class="brand" href="../">Pondoodle Games</a><a href="../privacy/">Privacy · Prywatność</a></nav>
<h1>${esc(UI.en.title)}</h1>
<p class="lead">${esc(UI.en.lead)}</p>
<ul class="list">
${games.map(card).join('\n')}
</ul>
<footer>Pondoodle Games · pondoodlegames@yahoo.com<br>
Google Play and the Google Play logo are trademarks of Google LLC. Apple, the Apple logo and App Store are trademarks of Apple Inc., registered in the U.S. and other countries and regions.</footer>
</main>
<script>${JS}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log('zapisano games/index.html');

// Krótkie adresy kart gier: games/<id>/ przekierowuje do games/#<id>. Bez znaku #, bo w opisie YouTube
// „#wars” staje się hasztagiem (link do strony hasztagu i napis nad tytułem filmu). Używa ich marketing_bot (lib/stores.mjs, shortLine).
for (const g of GAMES) {
  const dir = path.join(OUT, g.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pondoodle Games</title>
<link rel="canonical" href="https://pondoodlegames.github.io/games/#${g.id}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=../#${g.id}">
</head>
<body>
<p><a href="../#${g.id}">Pondoodle Games: Google Play, App Store</a></p>
</body>
</html>
`);
}
console.log(`zapisano krótkie adresy: ${GAMES.map((g) => `games/${g.id}/`).join(', ')}`);
