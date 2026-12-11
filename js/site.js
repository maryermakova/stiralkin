const Q = location.search;
const NOANIM = /[?&]noanim/.test(Q) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesk = () => innerWidth >= 1200;
const SHOT = Number((/[?&]shot=(\d+)/.exec(Q) || [])[1]) || 0;   // для снимков всей страницы: высота «экрана»
const VH = () => SHOT || innerHeight;
let Z = 1;
/* проверка: ?from=faq — показать страницу начиная с блока #faq (для снимков) */
const FROM = (/[?&]from=([\w-]+)/.exec(Q) || [])[1];
if (FROM && document.getElementById(FROM)) { let el = document.getElementById(FROM).previousElementSibling; while (el) { if (el.tagName === 'SECTION') el.style.display = 'none'; el = el.previousElementSibling; } }

/* Автомасштаб: на компьютере макет 1920 подстраивается под ширину окна; на планшете и телефоне — своя раскладка */
function fit(){
  Z = isDesk() ? innerWidth / 1920 : 1;
  document.body.style.zoom = Z === 1 ? '' : Z;
  document.documentElement.style.setProperty('--vh', (VH() / Z) + 'px');
  stepsSize(); mapSize();
}

/* Мобильное меню */
const hdr = document.querySelector('.hdr'), burger = document.querySelector('.burger');
burger.addEventListener('click', () => { const o = hdr.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', e => {
  /* 11.12: «Услуги» на телефоне/планшете раскрывает список категорий, меню не закрывает */
  if (a.classList.contains('dd') && !isDesk()) { e.preventDefault(); const w = a.parentNode, o = w.classList.toggle('open'); a.setAttribute('aria-expanded', o); return; }
  hdr.classList.remove('open'); burger.setAttribute('aria-expanded', false);
}));

/* 11.12: плавный переход к блоку на этой же странице — и для «#блок», и для «index.html#блок», когда мы уже на главной */
const samePage = u => u.origin === location.origin && u.pathname.replace(/(index\.html)?$/, '') === location.pathname.replace(/(index\.html)?$/, '');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const u = new URL(a.href, location.href); if (!u.hash || u.hash.length < 2 || !samePage(u)) return;
  const el = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (!el) return;
  e.preventDefault();
  el.scrollIntoView({behavior: NOANIM ? 'auto' : 'smooth', block: 'start'});
  history.replaceState(null, '', u.hash);
});

/* Этапы: на компьютере экран закреплён, лента едет вбок при прокрутке страницы; на телефоне — листается пальцем */
const stSec = document.querySelector('.steps-sec'), stTrack = document.querySelector('.st-track'), stBar = document.querySelector('.st-bar');
let stDist = 0;
function stepsSize(){
  if (!stSec) return;
  if (!isDesk()) { stSec.style.height = ''; stTrack.style.transform = ''; return; }
  stDist = Math.max(0, stTrack.scrollWidth - 1920);
  stSec.style.height = (VH() / Z + stDist) + 'px';
  stepsMove();
}
function stepsMove(){
  if (!stSec || !isDesk()) return;
  const r = stSec.getBoundingClientRect(), pin = stSec.firstElementChild.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - pin.height)));
  stTrack.style.transform = `translate3d(${-p * stDist}px,0,0)`;
  stBar.style.setProperty('--sp', p);
}
addEventListener('scroll', () => requestAnimationFrame(stepsMove), {passive: true});

/* Плавное появление блоков при прокрутке */
if (!NOANIM && 'IntersectionObserver' in window) {
  const groups = ['.head', '.svc', '.ext', '.why', '.about .l', '.about .r', '.promo', '.pop', '.rv', '.vid', '.cards3', '.faq .list', '.addr', '.dlv', '.order', '.wk-nav', '.st-track', '.kinds', '.tbl', '.eq-st', '.eq', '.care', '.team', '.rec', '.cl', '.let', '.ct-g', '.bl', '.tl'];
  const items = [];
  groups.forEach(sel => document.querySelectorAll(sel).forEach(g => {
    const kids = ['.head', '.about .l', '.about .r', '.dlv', '.order', '.wk-nav', '.st-track', '.tbl'].includes(sel) ? [g] : [...g.children];
    kids.filter(el => !el.matches('.tl-l')).forEach((el, i) => { el.classList.add('rv-in'); el.style.setProperty('--d', (Math.min(i, 5) * 0.08) + 's'); items.push(el); });
  }));
  const io = new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
  items.forEach(el => io.observe(el));
}

/* Наши работы: рычажок «до/после» и стрелки ленты */
document.querySelectorAll('.cmp input').forEach(r => r.addEventListener('input', () => r.parentNode.style.setProperty('--p', r.value + '%')));
const track = document.querySelector('.wk-track');
if (track) {
  const wkStep = () => track.firstElementChild.offsetWidth + (isDesk() ? 32 : 12);
  document.querySelector('.wk-nav .prev').onclick = () => track.scrollBy({left: -wkStep(), behavior: 'smooth'});
  document.querySelector('.wk-nav .next').onclick = () => track.scrollBy({left: wkStep(), behavior: 'smooth'});
}

/* Подсказки к лентам на телефоне и планшете: точки + «Листайте →» (надпись гаснет после первого свайпа) */
const ARROW = '<svg viewBox="0 0 20 20"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 10h11m-4-4.5 4.5 4.5-4.5 4.5"/></svg>';
document.querySelectorAll('.ext, .pop, .promo, .rv:not(.rv-all), .vid:not(.vid-all), .cards3, .wk-track, .st-track, .eq, .care, .team, .rec').forEach(rail => {
  const n = rail.children.length; if (n < 2) return;
  const box = document.createElement('div');
  box.className = 'swipe';
  box.innerHTML = '<span class="dots">' + '<i></i>'.repeat(n) + '</span><span class="hint">Листайте' + ARROW + '</span>';
  rail.after(box);
  const dots = [...box.querySelectorAll('.dots i')];
  const upd = () => {
    const first = rail.children[0], step = first.offsetWidth + (parseFloat(getComputedStyle(rail).columnGap) || 12);
    let k = Math.round(rail.scrollLeft / step);
    if (rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 4) k = n - 1;
    dots.forEach((d, i) => d.classList.toggle('on', i === k));
    if (rail.scrollLeft > 10) box.classList.add('used');
  };
  rail.addEventListener('scroll', () => requestAnimationFrame(upd), {passive: true});
  upd();
});

/* Карта: OpenStreetMap через Leaflet (без рекламы), грузится, когда блок близко.
   На компьютере страница масштабирована (zoom) — у карты обратный масштаб, чтобы мышь попадала точно */
const mapEl = document.getElementById('map');
let map = null, mapStarted = false;
const POINTS = [
  {n: 'Стиралкин', a: 'ул. Генерала Лизюкова, 27', ll: [51.7060456, 39.1707654]},
  {n: 'Стиралкин', a: 'ул. Старых Большевиков, 53Е', ll: [51.674582, 39.249890]},
  {n: 'Стиралкин', a: 'ул. Ленинградская, 55А', ll: [51.6375497, 39.2390857]}
];
function mapSize(){
  if (!mapEl) return;
  if (isDesk()) { mapEl.style.zoom = 1 / Z; mapEl.style.width = (1696 * Z) + 'px'; mapEl.style.height = (600 * Z) + 'px'; mapEl.style.marginTop = (32 * Z) + 'px'; mapEl.style.borderRadius = (8 * Z) + 'px'; }
  else { mapEl.style.zoom = ''; mapEl.style.width = ''; mapEl.style.height = ''; mapEl.style.marginTop = ''; mapEl.style.borderRadius = ''; }
  if (map) map.invalidateSize();
}
function mapFail(){ mapEl.innerHTML = '<p class="map-fail">Карта не загрузилась. Адреса пунктов — выше</p>'; }
function initMap(){
  const L = window.L; if (!L) { mapFail(); return; }
  map = L.map(mapEl, {scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false});
  map.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
  const icon = L.divIcon({className: '', html: '<span class="map-pin"></span>', iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -16]});
  POINTS.forEach(p => L.marker(p.ll, {icon, title: p.a, keyboard: true}).addTo(map)
    .bindPopup(`<b>${p.n}</b><span>${p.a}</span><a href="https://yandex.ru/maps/?rtext=~${p.ll.join(',')}" target="_blank" rel="noopener">Маршрут</a>`));
  if (document.body.classList.contains('p-contacts')) document.querySelectorAll('.mm').forEach(miniMap);
  map.fitBounds(L.latLngBounds(POINTS.map(p => p.ll)), {padding: [70, 70]});
}
/* «Контакты»: маленькие карты у каждого адреса (неподвижные, по клику — маршрут) */
function miniMap(el){
  const ll = el.dataset.ll.split(',').map(Number);
  const m = L.map(el, {zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false}).setView(ll, 16);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18}).addTo(m);
  L.marker(ll, {icon: L.divIcon({className: '', html: '<span class="map-pin"></span>', iconSize: [26, 26], iconAnchor: [13, 13]}), interactive: false}).addTo(m);
}
function loadMap(){
  if (mapStarted || !mapEl) return; mapStarted = true;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  document.head.appendChild(css);
  const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  s.onload = initMap; s.onerror = mapFail; document.head.appendChild(s);
}
if (mapEl) {
  if ('IntersectionObserver' in window && !/[?&]map/.test(Q)) {
    const mio = new IntersectionObserver(en => { if (en[0].isIntersecting) { mio.disconnect(); loadMap(); } }, {rootMargin: '800px 0px'});
    mio.observe(mapEl);
  } else loadMap();
}

/* История компании: линия заполняется по мере прокрутки */
const tl = document.querySelector('.tl');
if (tl) {
  const tlMove = () => { const r = tl.getBoundingClientRect(); tl.style.setProperty('--tp', Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))); };
  addEventListener('scroll', () => requestAnimationFrame(tlMove), {passive: true}); tlMove();
}

/* Кнопки «Показать ещё»: открывают спрятанные карточки (класс hid) */
document.querySelectorAll('[data-more]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll(b.dataset.more + ' .hid').forEach(el => el.classList.remove('hid'));
  b.parentNode.remove();
}));

/* Блог: вкладки «Статьи / Новости» */
document.querySelectorAll('[data-tab]').forEach(t => t.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
  document.querySelectorAll('[data-kind]').forEach(c => { c.hidden = c.dataset.kind !== t.dataset.tab; c.classList.add('in'); });
  const more = document.querySelector('[data-more]'); if (more) more.parentNode.hidden = t.dataset.tab !== 'st';
}));

/* ===== Всплывающие окна и формы ===== */
const popOpen = id => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); const d = document.getElementById('pop-' + id); if (d) { d.showModal(); d.focus(); document.documentElement.classList.add('lock'); } };
document.querySelectorAll('[data-pop]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); popOpen(b.dataset.pop); }));
document.querySelectorAll('dialog.dlg').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });   // клик мимо окна или по крестику
  d.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('lock'); });
});
/* Маска телефона */
document.querySelectorAll('input[type=tel]').forEach(i => i.addEventListener('input', () => {
  let d = i.value.replace(/\D/g, '');
  i.classList.remove('err');
  if (!d || d === '7' && i.value.length < 2) { i.value = ''; return; }
  d = d.replace(/^[78]/, '').slice(0, 10);
  let s = '+7';
  if (d.length) s += ' (' + d.slice(0, 3);
  if (d.length > 3) s += ') ' + d.slice(3, 6);
  if (d.length > 6) s += '-' + d.slice(6, 8);
  if (d.length > 8) s += '-' + d.slice(8, 10);
  i.value = s;
}));
/* Отправка заявок → send.php (адрес почты знает только сервер).
   На диске, localhost и github.io/netlify — демо: сразу «спасибо», без отправки. */
const T0 = Date.now();
const DEMO = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname) || /(github\.io|netlify\.app)$/.test(location.hostname);
let lastBtn = '';
document.addEventListener('click', e => { const b = e.target.closest('[data-pop]'); if (b) lastBtn = b.textContent.trim(); }, true);
try { const u = new URLSearchParams(location.search), m = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].filter(k => u.get(k)).map(k => k + '=' + u.get(k)).join(' '); if (m) sessionStorage.setItem('utm', m); } catch (e) {}
document.querySelectorAll('form.form').forEach(f => {
  const hp = document.createElement('input');   // ловушка для ботов: скрытое поле
  hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
  hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  f.appendChild(hp);
  f.querySelectorAll('.chk input').forEach(c => c.addEventListener('change', () => c.parentNode.classList.remove('err')));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const tel = f.querySelector('input[type=tel]'), bad = [], btn = f.querySelector('[type=submit]');
    f.querySelector('.f-err')?.remove();
    if (tel.value.replace(/\D/g, '').length !== 11) { tel.classList.add('err'); bad.push(tel); }
    f.querySelectorAll('.chk input').forEach(c => { if (!c.checked) { c.parentNode.classList.add('err'); bad.push(c); } });
    if (bad.length) { bad[0].focus(); return; }
    const box = f.closest('dialog, .bcta, section'), h = box && box.querySelector('h2, h3, .h2, .h3');
    const calc = f.closest('.bcta')?.querySelector('.calc');
    const data = new FormData();
    data.append('phone', tel.value);
    data.append('form', (h ? h.textContent : '').replace(/\s+/g, ' ').trim());
    data.append('button', f.closest('dialog') ? lastBtn : (btn ? btn.textContent.trim() : ''));
    data.append('page', document.title + ' — ' + location.pathname);
    data.append('utm', sessionStorage.getItem('utm') || '');
    if (calc) data.append('calc', calc.dataset.sum || '');
    data.append('website', hp.value);
    data.append('dt', String(Math.round((Date.now() - T0) / 1000)));
    if (DEMO) { f.reset(); popOpen('ok'); return; }
    if (btn) btn.disabled = true;
    let ok = false;
    try { const r = await fetch('send.php', {method: 'POST', body: data}); ok = r.ok && (await r.json()).ok; } catch (err) {}
    if (btn) btn.disabled = false;
    if (ok) { f.reset(); popOpen('ok'); return; }
    const p = document.createElement('p');
    p.className = 'f-err';
    p.innerHTML = 'Не получилось отправить заявку. Позвоните нам: <a href="tel:+74732299249">+7 (473) 22-99-249</a>';
    (btn || f.lastElementChild).insertAdjacentElement('afterend', p);
  });
});
const POP = (/[?&]pop=(\w+)/.exec(Q) || [])[1]; if (POP) popOpen(POP);   // проверка: ?pop=order

/* 10.12: калькулятор стирки для бизнеса (цены из прайса). Сумма → data-sum, уходит в заявку полем calc */
document.querySelectorAll('.calc').forEach(c => {
  const sel = c.querySelector('select'), num = c.querySelector('.qty input'), out = c.querySelector('.sum b'), un = c.querySelector('.qty .u'), note = c.querySelector('.sum small');
  const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' р';
  const calc = () => {
    const o = sel.selectedOptions[0], p = +o.dataset.p, min = +(o.dataset.min || 0);
    let q = Math.max(1, Math.min(999, parseInt(num.value, 10) || 1)); num.value = q;
    const s = Math.max(p * q, min);
    un.textContent = o.dataset.u;
    out.textContent = fmt(s);
    note.textContent = min && p * q < min ? 'минимальный заказ ' + fmt(min) : '';
    c.dataset.sum = o.textContent.trim() + ' × ' + q + ' ' + o.dataset.u + ' = ' + fmt(s);
  };
  sel.addEventListener('change', calc); num.addEventListener('input', calc);
  c.querySelectorAll('.qty button').forEach(b => b.addEventListener('click', () => { num.value = (parseInt(num.value, 10) || 1) + (+b.dataset.d); calc(); }));
  calc();
});

fit(); addEventListener('resize', fit);
