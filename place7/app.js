{
const $ = s => document.querySelector(s), E = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const eur = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
const pl = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c); };
const COL = ['#ff9d85','#7cc9ff','#ffe066','#86e3ab','#cfa6ff','#ffb35c','#ff9fd0','#5fdcd3','#c8e86b','#b9c3ff'];
const col = s => s ? `--c:${COL[(s - 1) % 10]}` : '';
const P = { back:'M15 5l-7 7 7 7', plus:'M12 5v14M5 12h14', x:'M6 6l12 12M18 6L6 18', gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', dots:'M5 12h.01M12 12h.01M19 12h.01', search:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.5 4.5', mic:'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5.5 11a6.5 6.5 0 0013 0M12 17.5V21', ask:'M4 5h16v11h-9l-5 4v-4H4zM12 7.5a2 2 0 011 3.7M12 13.5h.01', ear:'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11', till:'M4 11h16v9H4zM7 11V4h10v7M8 15h.01M12 15h.01M16 15h.01', bill:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', plate:'M4 17h16M6 17a6 6 0 0112 0M12 8V6', info:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01' };
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

// ---------- данные ----------
const KEY = PLACE.key;
const DEF = { open: {}, closed: [], tables: Array.from({ length: 20 }, (_, i) => String(i + 1)), menus: [PLACE.menu], custom: '', stop: {}, use: {}, pct: 10, min: PLACE.min, z: 1, house: {}, say: 'ru', lang: 'ru-RU', id: 1 };
let S = { ...DEF }, saveOk = true;
try { S = { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const fix = t => { t.wish ??= {}; t.asked ??= {}; t.off ??= {}; return t; }; // Меню сменилось 31.12: сервис 10 % теперь с девяти гостей, старые списки опций убраны
if (S.mv !== 2) { S.mv = 2; S.menus = [PLACE.menu]; S.min = PLACE.min; S.pct = 10; S.stop = {}; S.use = {}; Object.values(S.open).forEach(t => t.lines.forEach(l => { if (l.opt && !OPTS[l.opt]) l.opt = null; })); }
Object.values(S.open).forEach(fix); S.closed.forEach(c => fix(c.t));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch { if (saveOk) setTimeout(() => toast('Память телефона недоступна: заказ не сохранится'), 0); saveOk = false; } };
let ITEMS = [], IX, BY = {};
function loadMenu() {
  ITEMS = S.menus.filter(m => MENUS[m]).flatMap(m => parseMenu(MENUS[m].text, m)).concat(parseMenu(S.custom, 'my'));
  BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));
  ITEMS.forEach(i => i.find = words([i.n, i.ru, i.desc, i.cat, ...i.al.map(a => a.split('>')[0])].join(' ')));
  IX = buildIndex(ITEMS, SYN);
}
loadMenu();
let ui = { v: 'floor', f: 'all', t: null, tab: 'menu', seat: 1, grp: 'b', cat: null, q: null, sel: {}, rd: 0, by: 'cat' };
const T = () => S.open[ui.t];
const goTab = v => { ui.tab = v; ui.q = null; if (v === 'read') ui.rd = 0; $('#toast').className = ''; };
const newT = n => ({ n, off: {}, tags: {}, al: {}, wish: {}, asked: {}, paid: {}, lines: [], t: Date.now(), svc: null });
const buzz = k => { try { const h = window.Telegram?.WebApp?.HapticFeedback; h && window.Telegram.WebApp.initData ? h.impactOccurred(k || 'light') : navigator.vibrate?.(12); } catch {} };
let tt; function toast(m, undo, line) { const e = $('#toast'); e.innerHTML = `<span>${E(m)}</span>${line ? `<button class="wi" data-a="line" data-v="${line}">Пожелание</button>` : ''}${undo ? '<button data-a="undo">Отменить</button>' : '<button data-a="hush" aria-label="Скрыть">Ок</button>'}`; e.className = 'o'; clearTimeout(tt); tt = setTimeout(() => e.className = '', undo ? 6000 : 3500); }
let prev; const snap = () => prev = JSON.stringify({ open: S.open, closed: S.closed, ui: { v: ui.v, t: ui.t, tab: ui.tab, seat: ui.seat } });
const mut = (fn, msg) => { snap(); const line = fn(); save(); render(); if (msg) toast(msg, 1, line > 0 && line); };

// off: гость ушёл, его номер остаётся пустым, чтобы остальные не сдвинулись
const live = t => Array.from({ length: t.n }, (_, i) => i + 1).filter(s => !t.off[s]);
const seatsOf = s => s === 'each' ? live(T()) : Array.isArray(s) ? s : [s];
const who = s => s === 0 ? 'на стол' : s === 'each' ? 'каждому' : 'гость ' + s;
function putHouse(id, q) { const p = S.house[id], ids = put({ id: 'house:' + id, n: HOUSE[id].n, ru: HOUSE[id].ru, vs: [['', p ?? 0]], opt: null, st: 'b' }, 0, null, '', q.seat, 1); if (p == null) T().lines.find(l => l.id === ids[0]).np = 1; delete S.use['house:' + id]; }
function put(it, vi, o, note, seats, q) {
  const t = T(), ids = [];
  seatsOf(seats).forEach(s => {
    delete t.off[s];
    const v = it.vs[vi || 0], same = t.lines.find(l => l.it === it.id && l.st === 'new' && !l.tk && l.seat === s && l.v === v[0] && l.o === (o || null) && l.note === (note || '') && (!it.opt || o));
    if (same) { same.q += q; ids.push(same.id); return; }
    const l = { id: S.id++, it: it.id, n: it.n, ru: it.ru, p: v[1], v: v[0], opt: it.opt, o: o || null, note: note || '', seat: s, q, st: 'new', t: Date.now(), k: it.st };
    t.lines.push(l); ids.push(l.id);
  });
  S.use[it.id] = (S.use[it.id] || 0) + 1; return ids;
}
const missing = l => l.opt && !l.o && OPTS[l.opt];
const desc = l => [l.v, l.o !== l.n && l.o, l.note].filter(Boolean).join(' · ');

// ---------- счёт ----------
const svcOn = t => t.svc ?? live(t).length >= S.min;
function bill(t) {
  const sh = Array(t.n).fill(0); let com = 0;
  t.lines.forEach(l => { const s = l.p * l.q; l.seat ? sh[l.seat - 1] += s : com += s; });
  const G = live(t), each = Math.floor(com / G.length); let rest = com - each * G.length;
  G.forEach(s => { sh[s - 1] += each + (rest-- > 0 ? 1 : 0); });
  const sub = sh.reduce((a, b) => a + b, 0), full = svcOn(t) ? sh.map(x => x + Math.round(x * S.pct / 100)) : sh;
  const due = full.map((x, i) => x - (t.paid[i + 1] || 0)), total = full.reduce((a, b) => a + b, 0);
  return { sub, com, full, due, total, svc: total - sub, left: due.reduce((a, b) => a + b, 0) };
}

// ---------- экраны ----------
function waits(t) { const w = t.lines.filter(l => l.st === 'sent'); return { n: w.reduce((a, l) => a + l.q, 0), m: w.length ? Math.floor((Date.now() - Math.min(...w.map(l => l.s || l.t))) / 6e4) : 0 }; }
const fig = i => i < 0 ? '' : `<i class="fig" style="--x:${i % 4};--y:${i >> 2}" aria-hidden="true"></i>`;
const lk = l => look(BY[l.it]?.cat || (l.k === 'b' ? 'коктейл' : ''));
function floor() {
  const open = Object.keys(S.open), run = open.flatMap(k => S.open[k].lines.filter(l => l.st === 'sent').map(l => ({ l, k }))).sort((a, b) => a.l.s - b.l.s);
  const list = ui.f === 'open' ? S.tables.filter(k => S.open[k]) : S.tables;
  return `<div class="top"><h1>${E(PLACE.title)}<small>${open.length ? pl(open.length, 'открытый стол', 'открытых стола', 'открытых столов') : 'Все столы свободны'}${tips().all ? ' · чай ' + eur(tips().all) : ''}</small></h1><button class="ic" data-a="settings" aria-label="Настройки">${ic('gear')}</button></div>
  <div class="seg">${[['all', 'Все'], ['open', 'Мои'], ['run', 'Нести' + (run.length ? ' · ' + run.length : '')]].map(([k, n]) => `<button data-a="f" data-v="${k}" class="${ui.f === k ? 'on' : ''}">${n}</button>`).join('')}</div>
  <div class="body" data-k="floor">${ui.f === 'run' ? run.map(({ l, k }) => `<div class="ln"><button class="m" data-a="open" data-v="${E(k)}"><b>Стол ${E(k)}, ${who(l.seat)}</b><em>${l.q}× ${E(l.n)}${desc(l) ? ' · ' + E(desc(l)) : ''} · ${Math.floor((Date.now() - l.s) / 6e4)} мин</em></button><button class="ck go" data-a="served" data-v="${l.id}" data-t="${E(k)}">Отнёс</button></div>`).join('') || '<div class="em">Нести пока нечего. Здесь появится всё, что уже пробито в кассу.</div>'
  : `<div class="tabs">${list.map(k => { const t = S.open[k]; if (!t) return `<button class="tb" data-a="open" data-v="${E(k)}"><b>${E(k)}</b><span>Свободен</span></button>`;
    const w = waits(t), nw = t.lines.filter(l => l.st === 'new').length, hd = t.lines.filter(l => l.st === 'hold').length, paid = t.lines.length && bill(t).left <= 0; return `<button class="tb ${w.n && w.m >= 20 ? 'late' : w.n || nw ? 'wait' : 'busy'}" data-a="open" data-v="${E(k)}"><b>${E(k)}</b><span>${nw ? 'Пробить: ' + nw : w.n ? `Ждут ${w.m} мин` : hd ? 'Придержано: ' + hd : paid ? 'Оплачен' : pl(live(t).length, 'гость', 'гостя', 'гостей')}</span></button>`; }).join('')}</div>${ui.f === 'open' && !list.length ? '<div class="em">Открытых столов нет.</div>' : ''}`}</div>
  <div class="bar"><button class="f go mic" data-a="say">${ic('mic')}Надиктовать</button></div>`;
}
const seatStrip = () => { const t = T(), n = s => t.lines.filter(l => l.seat === s).reduce((a, l) => a + l.q, 0);
  return `<div class="seats" data-k="seats" style="${col(+ui.seat || 0)}"><button class="seat w ${ui.seat === 0 ? 'on' : ''}" data-a="seat" data-v="0">Стол${n(0) ? `<i>${n(0)}</i>` : ''}</button>${Array.from({ length: t.n }, (_, i) => i + 1).map(s => `<button class="seat ${ui.seat === s ? 'on' : ''} ${t.off[s] ? 'gone' : ''}" style="${col(s)}" data-a="seat" data-v="${s}" aria-label="Гость ${s}">${s}${t.al[s] || t.wish[s] ? '!' : ''}${t.tags[s] ? `<i>${E(t.tags[s])}</i>` : n(s) ? `<i>${n(s)}</i>` : ''}</button>`).join('')}<button class="seat w ${ui.seat === 'each' ? 'on' : ''}" data-a="seat" data-v="each">Каждому</button><button class="seat w" data-a="addg" aria-label="Добавить гостя">+</button></div>`; };
const inSeat = id => T().lines.filter(l => l.it === id && l.st === 'new' && (ui.seat === 'each' || l.seat === ui.seat)).reduce((a, l) => a + l.q, 0);
const card = i => { const q = inSeat(i.id), st = S.stop[i.id], one = i.vs.length < 2;
  return `<div class="it ${st ? 'stop' : ''}" style="--k:${look(i.cat).k}"><button data-a="add" data-v="${E(i.id)}" data-n="${one ? 0 : -1}"><b>${E(i.n)}</b>${i.ru ? `<em>${E(i.ru)}</em>` : ''}${nutBadge(i)}${one ? `<span class="pr">${st ? 'Стоп' : eur(i.vs[0][1])}</span>` : ''}</button><button class="inf" data-a="info" data-v="${E(i.id)}" ${q ? 'data-q' : ''} aria-label="О блюде">${q ? `<u>${q}</u>` : ic('info')}</button>${one ? '' : `<div class="vs ${/^[\d,]+$/.test(i.vs[0][0]) ? "" : "w"}">${i.vs.map((v, k) => `<button data-a="add" data-v="${E(i.id)}" data-n="${k}"><b>${E(SYN[v[0]] ? cap(ruOf(v[0])) : v[0])}</b>${eur(v[1])}</button>`).join('')}</div>`}</div>`; };
const top12 = () => ITEMS.filter(i => S.use[i.id]).sort((a, b) => S.use[b.id] - S.use[a.id]).slice(0, 12);
const nutBadge = i => { const n = nutsOf(i); return n ? `<span class="nut ${n[0]}">${n[0] === 'yes' ? 'Орехи' : 'Орехи?'}</span>` : ''; };
const nutLine = l => { const n = nutsOf(BY[l.it] || { n: l.n, ru: l.ru, desc: '' }, l.o), g = n ? nutGuests(T(), l.seat) : []; return g.length ? { n, g, key: nutKey(l, g, n), ok: T().asked[nutKey(l, g, n)] } : null; };
const nutWarn = l => { const x = nutLine(l); return x ? `<em class="al" style="color:#ff8d7d">⚠ ${x.n[0] === 'yes' ? 'Орехи' : 'Возможны орехи'}, аллергия: гость ${x.g.join(', ')}${x.ok ? ' · с кухней уточнено' : ''}</em>` : ''; };
const nutCard = (l, x) => `<div class="nw ${x.n[0]}">Гость ${x.g.join(', ')}: аллергия на орехи.<br>${E(l.n)}: ${x.n[0] === 'yes' ? 'орехи есть' : 'орехи возможны'}<small>Почему: ${E(x.n[1])}. ${x.n[0] === 'yes' ? 'Лучше предложи другое.' : 'Спроси кухню до заказа.'} Уточни и про следы орехов.</small></div>`;
function nutCheck(ids) { const l = T().lines.find(l => ids.includes(l.id) && nutLine(l) && !nutLine(l).ok); if (!l) return; sheet('Стоп, аллергия', nutCard(l, nutLine(l)), `<button class="no" data-a="nutdel" data-v="${l.id}">Убрать блюдо</button><button data-a="nutok" data-v="${l.id}">Кухня сказала: можно</button>`, { nut: ids }); }
const nice = c => c.replace(/^T7 /, 'Table7: ');
function gridHtml() {
  if (ui.q != null) { const w = words(ui.q); if (!w.length) return '<div class="em">Ищи по названию или составу: «креветки», «мохито», «халапеньо».</div>';
    const r = ITEMS.filter(i => w.every(k => i.find.some(f => f.startsWith(k) || near(f, k) < 2)));
    return (r.length ? `<div class="fill" style="min-height:0">${r.map(card).join('')}</div>` : '<div class="em">В меню такого нет.</div>') + `<button data-a="own" style="width:100%;margin-top:8px">Добавить «${E(ui.q)}» вручную</button>`; }
  if (ui.cat) return `<div class="fill">${(ui.cat === '*' ? top12() : ITEMS.filter(i => i.st === ui.grp && i.cat === ui.cat)).map(card).join('')}</div>`;
  const c = cats(); return `<div class="fill">${top12().length > 3 && c.length % 2 ? `<button class="cat" style="--k:#5346a5" data-a="cat" data-v="*"><span>Частое</span></button>` : ''}${c.map(x => { const l = look(x); return `<button class="cat" style="--k:${l.k}" data-a="cat" data-v="${E(x)}">${fig(l.i)}<span>${E(nice(x))}</span></button>`; }).join('')}</div>`;
}
const cats = () => [...new Set(ITEMS.filter(i => i.st === ui.grp).map(i => i.cat))];
function menuTop() {
  if (ui.q != null) return `<div class="seg"><input id="q" value="${E(ui.q)}" placeholder="Название или состав" autocomplete="off" enterkeyhint="search"><button class="ic" style="flex:none" data-a="noq" aria-label="Закрыть поиск">${ic('x')}</button></div>`;
  if (ui.cat) { const l = look(ui.cat); return `<button class="chead" style="--k:${l.k}" data-a="cat" data-v="">${ic('back')}${E(ui.cat === '*' ? 'Частое' : nice(ui.cat))}${fig(l.i)}</button>`; }
  return `<div class="two"><button data-a="grp" data-v="b" class="${ui.grp === 'b' ? 'cur' : ''}">Напитки</button><button data-a="grp" data-v="k" class="${ui.grp === 'k' ? 'cur' : ''}">Еда</button><button class="ic" style="width:60px" data-a="q" aria-label="Поиск">${ic('search')}</button></div>`;
}
function orderTab() {
  const t = T(); if (!t.lines.length) return '<div class="em">Заказ пуст. Нажми «Дозаказ» или надиктуй.</div>';
  return (t.lines.filter(l => l.st === 'sent').length > 1 ? '<button data-a="servedall" style="width:100%;margin-bottom:6px">Всё отнёс</button>' : '') + [...Array(t.n + 1).keys()].map(s => { const L = t.lines.filter(l => l.seat === s); if (!L.length) return '';
    return `<div class="gh"><span class="dot" style="${col(s)}">${s || 'Стол'}</span><span>${s ? E(t.tags[s] || 'Гость ' + s) : 'Общее'}${t.wish[s] ? ` <span class="need">${E(t.wish[s])}</span>` : ''}${t.al[s] ? ` <span class="al">аллергия: ${E(t.al[s])}</span>` : ''}</span><span>${eur(L.reduce((a, l) => a + l.p * l.q, 0))}</span></div>` + L.map(l => `<div class="ln"><button class="m" data-a="line" data-v="${l.id}"><b>${l.q > 1 ? l.q + '× ' : ''}${E(l.n)}</b>${desc(l) ? `<em>${E(desc(l))}</em>` : ''}${missing(l) ? `<em class="need">${E(missing(l).t)}?</em>` : ''}${nutWarn(l)}${l.np ? '<em class="need">Узнай цену</em>' : ''}</button>${{ new: `<button class="ck" data-a="line" data-v="${l.id}">Изменить</button>`, hold: `<button class="ck" data-a="fire" data-v="${l.id}">Придержано. Пустить</button>`, sent: `<button class="ck sent" data-a="served" data-v="${l.id}">Отнёс?</button>`, done: `<button class="ck done" data-a="unserve" data-v="${l.id}">На столе</button>` }[l.st]}</div>`).join(''); }).join('');
}
function billTab() {
  const t = T(), b = bill(t), nw = t.lines.filter(l => l.st === 'new' || l.st === 'hold').length;
  return `<div class="gh" style="align-items:flex-end"><b class="big">${eur(Math.abs(b.left))}</b><span>${b.left < 0 ? 'вернуть гостям, оплачено больше' : b.left !== b.total ? 'осталось из ' + eur(b.total) : 'весь стол'}</span></div>
  ${nw ? `<p class="need">Ещё не пробито в кассу: ${nw}</p>` : ''}${t.lines.some(l => l.np) ? '<p class="need">Есть позиции без цены: узнай в баре</p>' : ''}
  ${Array.from({ length: t.n }, (_, i) => i + 1).map(s => { const d = b.due[s - 1]; return `<button class="pay ${ui.sel[s] ? 'sel' : ''}" data-a="${d < 0 ? 'refund' : 'sel'}" data-v="${s}" ${d === 0 ? 'disabled' : ''}><span class="dot" style="${col(s)}">${s}</span><span>${E(t.tags[s] || 'Гость ' + s)}<small>${t.off[s] ? 'ушёл' : d < 0 ? '<span class="need">переплата: верни и нажми</span>' : t.paid[s] ? 'оплачено ' + eur(t.paid[s]) : b.com ? 'вместе с долей общего' : ''}</small></span><b>${eur(Math.abs(d))}</b></button>`; }).join('')}
  <label class="sw"><input type="checkbox" id="svc" ${svcOn(t) ? 'checked' : ''}><span>Сервис ${S.pct} %${b.svc ? ' · ' + eur(b.svc) : ''}</span></label>
  <button data-a="tip" style="width:100%;margin-bottom:8px">Чай: ${tipT(t)}</button>
  <button data-a="copybill" style="width:100%">Скопировать счёт текстом</button>`;
}
// Латышская фраза под вопросом гостю, если сам вопрос показан на другом языке
const lvHelp = lv => S.say === 'lv' ? '' : `<span class="lvq" lang="lv">${E(lv)}</span>`;
const news = () => T().lines.filter(l => l.st === 'new');
const Q = () => queue(T(), BY, S.stop);
// --- шаг «Спросить»: один вопрос на экран
const chTxt = c => { if (c.note === 'в коктейль') return ['Да, двойной', `${c.q > 1 ? c.q + ' шота' : 'шот'} ${BY[c.id].n} · ${eur(BY[c.id].vs[0][1] * c.q)}`]; if (c.t === 'item') return [BY[c.id].n, `${sayName({ it: c.id }, BY, 'ru')} · ${eur(BY[c.id].vs[0][1])}`]; if (c.t === 'x2') return ['Да, двойной', 'вторая порция 40 мл в тот же бокал']; if (c.t === 'house') return [cap(HOUSE[c.id].ru), S.house[c.id] != null ? '+ ' + eur(S.house[c.id]) : 'цену спроси в баре']; if (c.t === 'note') return ['Да, ' + c.v, 'бесплатно']; if (c.t === 'var') return ['Да, большое ' + c.v, '']; return ['Выбрать напиток', '']; };
function askTab() {
  const q = Q()[0], t = T(); if (!q) return `<div class="card"><div class="say" style="--c:var(--ok)">Всё спросили. Теперь зачитай заказ гостям.</div></div>`;
  const l = q.line && t.lines.find(x => x.id === q.line);
  if (q.kind === 'nut') return `<div class="card">${nutCard(l, { n: q.nut, g: q.g })}<div class="fill c1"><button class="op" style="--k:#a32a2a" data-a="nutdel" data-v="${l.id}">Убрать блюдо${l.st !== 'new' ? '<small>Оно уже в кассе: отмени его и там</small>' : ''}</button><button class="op" style="--k:#1d5c8f" data-a="nutok" data-v="${l.id}">Кухня сказала: можно</button></div></div>`;
  if (q.kind === 'alg') return `<div class="card"><div class="nw ask">Гость ${q.seat}: аллергия, ${E(q.al.join(', '))}.<br>Спроси кухню про эти блюда:<small>Отметки взяты из номеров аллергенов в меню. Следы на кухне меню не показывает.</small></div>${q.ids.map(i => { const x = t.lines.find(y => y.id === i), h = alHit(BY[x.it], q.al, x.v), kn = alNums(BY[x.it]) && q.al.every(a => AL_NO[a]); return `<div class="ln"><button class="m" data-a="line" data-v="${i}"><b>${E(x.n)}</b>${h.length ? `<em class="al" style="color:#ff8d7d">⚠ по меню есть: ${E(h.join(', '))}</em>` : `<em>${kn ? 'в аллергенах меню не указано' : 'меню не говорит, спроси'}</em>`}${x.st === 'sent' ? '<em>уже в кассе</em>' : ''}</button><button class="ck" data-a="line" data-v="${i}">Изменить</button></div>`; }).join('')}<button class="no" style="background:#1d5c8f;margin-top:auto" data-a="nope">Кухня проверила</button></div>`;
  const body = q.kind === 'all'
    ? `<div class="fill">${live(t).map(s => s - 1).map(i => `<button class="op" style="--k:${COL[i % 10]};color:#10211a" data-a="guest" data-v="${i + 1}">Гость ${i + 1}<small>${E([t.al[i + 1] && 'аллергия: ' + t.al[i + 1], t.wish[i + 1]].filter(Boolean).join(', ') || 'записать')}</small></button>`).join('')}<button class="op" data-a="guest" data-v="0">Весь стол<small>${E(t.wish[0] || 'записать')}</small></button></div>`
    : q.kind === 'opt' ? `<div class="fill ${OPTS[l.opt].l.length > 8 ? 'c3' : OPTS[l.opt].l.length < 6 ? 'c1' : ''}">${optBtns(l, 'aopt')}</div>`
    : `<div class="fill c1">${q.c.map((c, i) => { const [a, b] = chTxt(c); return `<button class="op" style="--k:${c.t === 'item' ? look(BY[c.id].cat).k : c.t === 'house' ? '#5346a5' : '#1d5c8f'}" data-a="yes" data-v="${i}">${E(a)}${b ? `<small>${E(b)}</small>` : ''}</button>`; }).join('')}</div>`;
  return `<div class="card"><div class="say" style="${col(q.seat)}"><span><small>${q.seat ? 'Гость ' + q.seat + (t.tags[q.seat] ? ', ' + E(t.tags[q.seat]) : '') : 'Весь стол'}${q.adult ? ' · только 18+' : ''}</small>${E(q[S.say])}</span>${l ? fig(lk(l).i) : ''}${lvHelp(q.lv)}</div>${body}<button class="no" ${q.kind === 'all' ? 'style="background:#1f6b3a"' : ''} data-a="nope">${q.kind === 'all' ? 'Записал, дальше' : q.kind === 'opt' ? 'Спрошу позже' : 'Нет, спасибо'}</button></div>`;
}
// --- шаг «Зачитать»: один гость на экран
const readSeats = () => { const t = T(), L = news(); return [...Array(t.n).keys()].map(i => i + 1).concat(0).filter(s => L.some(l => l.seat === s)); };
function readTab() {
  const t = T(), R = readSeats(); if (!R.length) return '<div class="em">Новых позиций нет, зачитывать нечего.</div>'; ui.rd = Math.min(ui.rd, R.length - 1);
  const s = R[ui.rd], g = S.say, w = (ru, lv, en) => ({ ru, lv, en })[g], L = news().filter(l => l.seat === s);
  return `<div class="card"><div class="rd" style="${col(s)}"><span class="fr">${s ? w('Гость', 'Viesis', 'Guest') + ' ' + s + (t.tags[s] ? ', ' + E(t.tags[s]) : '') + w(', вам:', ', jums:', ', for you:') : w('На всех, в центр стола:', 'Visiem, galda vidū:', 'To share:')}</span>${L.map(l => `<button data-a="line" data-v="${l.id}">${l.q > 1 ? l.q + ' × ' : ''}${E(sayName(l, BY, S.say))}${sayMore(l, S.say) ? `<small>${E(sayMore(l, S.say))}</small>` : ''}${missing(l) ? `<small>⚠ ${E(missing(l).t)}: спроси</small>` : ''}</button>`).join('')}${t.al[s] ? `<p>${w('Аллергия', 'Alerģija', 'Allergy')}: ${E(w(t.al[s], algLv(t.al[s]), algEn(t.al[s])))}</p>` : ''}${t.wish[s] ? `<p>${E(w(t.wish[s], noteLv(t.wish[s]), noteEn(t.wish[s])))}</p>` : ''}<p class="fr">${w('Всё верно?', 'Vai viss pareizi?', 'Is that right?')}${lvHelp('Vai viss pareizi?')}</p></div></div>`;
}
// --- шаг «Касса»: крупный список, нажал = вбил
function agg() {
  const g = {}; news().forEach(l => { const k = [ui.by === 'seat' ? l.seat : '', l.n, l.v, l.o, l.note].join('|'); (g[k] ??= { l, q: 0, s: [], ids: [] }); g[k].q += l.q; g[k].s.push((l.seat || 'стол') + (l.q > 1 ? '×' + l.q : '')); g[k].ids.push(l.id); });
  const ord = [...new Set(ITEMS.map(i => i.cat))], c = l => BY[l.it]?.cat || (l.k === 'b' ? 'Бар, вручную' : 'Кухня, вручную');
  return Object.values(g).map(x => ({ ...x, h: ui.by === 'seat' ? (x.l.seat ? 'Гость ' + x.l.seat : 'На стол') : nice(c(x.l)), k: look(c(x.l)).k, z: ui.by === 'seat' ? x.l.seat : (ord.indexOf(c(x.l)) + 1 || 999) })).sort((a, b) => a.z - b.z);
}
function tillTab() {
  const t = T(), G = agg(); let h = '';
  if (!G.length) return '<div class="em">Всё уже пробито.</div>';
  return `<div class="seg" style="padding:0 0 6px"><button data-a="by" data-v="cat" class="${ui.by === 'cat' ? 'on' : ''}">По разделам</button><button data-a="by" data-v="seat" class="${ui.by === 'seat' ? 'on' : ''}">По гостям</button><button data-a="copytk" class="ic" style="flex:none;width:96px">Копия</button></div>
  ${[...Array(t.n + 1).keys()].map(s => (t.al[s] ? `<div class="alb">Гость ${s}, аллергия: ${E(t.al[s])}${algLvOnly(t.al[s]) ? `<br>Alerģija: ${E(algLvOnly(t.al[s]))}` : ''}</div>` : '') + (t.wish[s] ? `<div class="alb wi">${s ? 'Гость ' + s : 'Весь стол'}: ${E(t.wish[s])}${noteLvOnly(t.wish[s]) ? `<br>${E(noteLvOnly(t.wish[s]))}` : ''}</div>` : '')).join('')}
  ${G.map(x => { const hd = x.h !== h ? `<div class="kh" style="--k:${ui.by === 'seat' && x.l.seat ? COL[(x.l.seat - 1) % 10] + ';color:#10211a' : x.k}">${E(h = x.h)}</div>` : '', on = news().filter(l => x.ids.includes(l.id)).every(l => l.tk); return `${hd}<button class="kr ${on ? 't' : ''}" style="--k:${x.k}" data-a="tick" data-v="${x.ids.join()}"><span class="n">${on ? '✓' : x.q}</span><span class="m"><b>${E(x.l.n)}${x.l.v ? ' · ' + E(x.l.v) : ''}</b>${x.l.o || x.l.note ? `<em>${E([x.l.o !== x.l.n && x.l.o, x.l.note].filter(Boolean).join(' · '))}</em>` : ''}${noteLvOnly(x.l.note) ? `<em class="lv" lang="lv">${E(noteLvOnly(x.l.note))}</em>` : ''}${[...new Set(news().filter(l => x.ids.includes(l.id)).map(nutWarn))].join('')}${missing(x.l) ? `<em>⚠ ${E(missing(x.l).t)}: не уточнили</em>` : ''}${ui.by === 'cat' ? `<i>кому: ${x.s.join(', ')}</i>` : ''}</span></button>`; }).join('')}<p style="color:var(--mut);font-size:16px">Нажимай на строку, когда вбил её. Сама в кассу программа не отправляет.</p>`;
}
const STEPS = [['menu', 'Заказ', 'plus', '#ffc93c'], ['ask', 'Спросить', 'ask', '#ff9d85'], ['read', 'Зачитать', 'ear', '#7cc9ff'], ['till', 'Касса', 'till', '#7fe0a6'], ['bill', 'Счёт', 'bill', '#cfa6ff']];
const nx = (tab, txt) => `<button class="f nx" style="--k:${STEPS.find(x => x[0] === tab)[3]}" data-a="tab" data-v="${tab}">${txt}</button>`;
function table() {
  const t = T(), b = bill(t), nw = news(), cnt = nw.reduce((a, l) => a + l.q, 0), sel = Object.keys(ui.sel).filter(s => ui.sel[s] && b.due[s - 1] > 0), q = Q().length, R = readSeats(), tk = nw.filter(l => l.tk).length, more = Q().filter(x => x.kind === 'offer' && !x.sauce).length;
  const pay = sel.length ? sel.reduce((a, s) => a + b.due[s - 1], 0) : b.left, mic = `<button class="mic ${cnt ? '' : 'f go'}" data-a="say" aria-label="Диктовать">${ic('mic')}${cnt ? '' : 'Диктовать'}</button>`;
  const next = cnt ? q ? nx('ask', `Дальше: спросить`) : nx('read', 'Дальше: зачитать') : '', sweet = !cnt && t.lines.length && t.lines.every(l => l.st === 'done') && !t.lines.some(l => /десерт/i.test(BY[l.it]?.cat || ''));
  const bar = { menu: mic + next, order: cnt ? mic + next : q ? nx('ask', 'Проверь аллергию') : (sweet ? '<button class="f" style="background:#8e3b73" data-a="sweet">Десерт?</button>' : '') + '<button class="f go" data-a="more">Дозаказ</button>' + nx('bill', 'Счёт'),
    ask: q ? more > 1 && Q()[0].kind === 'offer' && !Q()[0].sauce ? `<button class="f" data-a="skip">Больше не предлагать (${more})</button>` : '' : nx('read', 'Дальше: зачитать'), read: !R.length ? nx('menu', 'К заказу') : ui.rd < R.length - 1 ? `<button class="f nx" style="--k:#7cc9ff" data-a="ok">Верно, следующий гость</button>` : nx('till', 'Всё верно, к кассе'),
    till: cnt ? `<button class="f nx" style="--k:#7fe0a6" data-a="punch">${tk && tk < nw.length ? `Пробито ${tk} из ${nw.length}` : 'Всё пробито'}</button>` : nx('bill', 'К счёту'),
    bill: b.left <= 0 ? '<button class="f go" data-a="close">Закрыть стол</button>' : `<button class="f go" data-a="pay">${sel.length ? (sel.length > 1 ? 'Гости ' : 'Гость ') + sel.join(', ') : 'Весь стол'}: ${eur(pay)} оплачено</button>` }[ui.tab];
  const lang = ui.tab === 'ask' || ui.tab === 'read';
  return `<div class="top"><button class="ic" data-a="floor" aria-label="К столам">${ic('back')}</button><h1>Стол ${E(ui.t)}<small>${pl(live(t).length, 'гость', 'гостя', 'гостей')} · ${eur(b.total)}</small></h1>${lang ? `<button data-a="saylang" aria-label="Язык гостей">${S.say.toUpperCase()}</button>` : `<button class="ic ${ui.tab === 'order' ? 'on' : ''}" data-a="tab" data-v="order" aria-label="Весь заказ">${ic('list')}</button>`}<button class="ic" data-a="tmenu" aria-label="Стол: ещё">${ic('dots')}</button></div>
  <div class="path">${STEPS.map(([k, n, i, c]) => `<button data-a="tab" data-v="${k}" style="--k:${c}" class="${ui.tab === k ? 'cur' : ''}" ${ui.tab === k ? 'aria-current="step"' : ''}>${ic(i)}${n}${k === 'ask' && q ? `<u>${q}</u>` : ''}</button>`).join('')}</div>
  ${ui.tab === 'menu' ? menuTop() : ''}
  ${ui.tab === 'ask' ? askTab() : ui.tab === 'read' ? readTab() : `<div class="body" id="grid" data-k="${ui.tab + (ui.tab === 'menu' ? ui.cat + ui.grp : '')}">${{ menu: gridHtml, order: orderTab, till: tillTab, bill: billTab }[ui.tab]()}</div>`}
  ${ui.tab === 'menu' ? seatStrip() : ''}${bar ? `<div class="bar">${bar}</div>` : '<div style="height:var(--sb)"></div>'}`;
}
const OC = { Rare: '#b3202c', 'Medium rare': '#a63a35', Medium: '#96503c', 'Medium well': '#7a4a34', 'Well done': '#54382b', Ketchup: '#b3202c', Mayonnaise: '#6f6a4e', Mustard: '#8f6a00', Garlic: '#5d6b4a', 'Sweet Chili': '#b8431c', Sourcream: '#5b6f85', BBQ: '#6b2f1e', Siracha: '#c0341d', 'Cheese sauce': '#966000', 'Demi Glace': '#4d3026', Peppercorn: '#54534a', Chimichuri: '#2c7029', Light: '#966000', Dark: '#4a2c1c' };
const optBtns = (l, a) => OPTS[l.opt].l.map(o => `<button data-a="${a}" data-v="${E(o)}" class="${a === 'lopt' ? '' : 'op '}${l.o === o ? 'on' : ''}" ${OC[o] && a !== 'lopt' ? `style="--k:${OC[o]}"` : ''}>${E(o)}${SYN[o] ? `<small>${E((a === 'lopt' ? ' ' : '') + ruOf(o))}</small>` : ''}</button>`).join('');
function render() {
  const pos = {}; document.querySelectorAll('#app [data-k]').forEach(e => pos[e.dataset.k] = [e.scrollLeft, e.scrollTop]);
  if (ui.v === 'table' && !T()) ui.v = 'floor';
  const foc = document.activeElement?.id === 'q' && ui.q != null;
  $('#app').innerHTML = ui.v === 'floor' ? floor() : table();
  document.querySelectorAll('#app [data-k]').forEach(e => { const p = pos[e.dataset.k]; if (p) { e.scrollLeft = p[0]; e.scrollTop = p[1]; } });
  awake();
  if (foc && $('#q')) { const q = $('#q'); q.focus(); q.setSelectionRange(99, 99); }
}

let wl; const awake = async () => { try { if (ui.v === 'table' && ['ask', 'read', 'till'].includes(ui.tab)) { if (!wl || wl.released) wl = await navigator.wakeLock?.request('screen'); } else if (wl) { wl.release(); wl = null; } } catch {} };
// ---------- шторки ----------
let sh = null;
function sheet(title, body, foot, o = {}) { sh = o; $('#toast').className = ''; guard(); $('#sh').innerHTML = `<div class="sheet ${o.full ? 'full' : ''}" role="dialog" aria-label="${E(title)}"><header><h3>${E(title)}</h3><button class="ic" data-a="x" aria-label="Закрыть">${ic('x')}</button></header><div class="in">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`; $('#sh').className = 'o'; }
function shut() { stopRec(); $('#sh').className = ''; $('#sh').innerHTML = ''; sh = null; }
let guarded = false; function guard() { if (!guarded) { guarded = true; try { history.pushState(1, ''); } catch {} } }
addEventListener('popstate', () => { guarded = false; if (sh) shut(); else if (ui.v === 'table') { ui.v = 'floor'; render(); } if (ui.v === 'table') guard(); });

const secHtml = (n, k, L, cur, act) => `<div class="sec" style="--k:${k}"><h2>${n}</h2><div class="wrap">${L.map(x => `<button data-a="${act}" data-v="${E(x)}" class="${cur.split(', ').includes(x) ? 'on' : ''}">${E(x)}</button>`).join('')}</div></div>`;
function lineSheet(id) {
  const t = T(), l = t.lines.find(x => x.id === id); if (!l) return shut();
  const it = BY[l.it], w = wishes(it, l.k), y = sh?.line === id ? $('.sheet .in')?.scrollTop : 0;
  sheet(l.n, `<div class="step"><button data-a="q-" aria-label="Меньше">−</button><b>${l.q}</b><button data-a="q+" aria-label="Больше">+</button><span style="margin-left:auto;font-weight:800;font-size:22px">${eur(l.p * l.q)}</span></div>
  ${l.st === 'sent' || l.st === 'done' ? '<p class="need">Уже пробито: любое изменение внеси и в кассу. «+» добавит новую порцию, её нужно будет пробить.</p>' : ''}${l.q > 1 ? '<button data-a="split" style="width:100%;margin-top:8px">Отделить одну порцию</button>' : ''}
  ${l.np || /^(own|house):/.test(l.it) ? `<h2>Цена за порцию, €</h2><input id="lp" inputmode="decimal" value="${l.np ? '' : (l.p / 100).toFixed(2).replace('.', ',')}" placeholder="Узнай в баре">` : ''}
  <h2>Пожелание</h2><input id="note" value="${E(l.note)}" placeholder="Своими словами или голосом">
  ${secHtml('Убрать', '#a32a2a', w.no, l.note, 'lnote')}${secHtml('Добавить', '#1f6b3a', w.add, l.note, 'lnote')}${secHtml('Как подать', '#1d5c8f', w.how, l.note, 'lnote')}
  ${l.opt && OPTS[l.opt] ? `<div class="sec" style="--k:#8f5c00"><h2>${E(OPTS[l.opt].t)}</h2><div class="wrap">${optBtns(l, 'lopt')}</div></div>` : ''}
  ${it && it.vs.length > 1 ? `<h2>Вариант</h2><div class="wrap">${it.vs.map((v, i) => `<button data-a="lvar" data-v="${i}" class="${l.v === v[0] ? 'on' : ''}">${E(/^\d/.test(v[0]) ? v[0] : cap(ruOf(v[0])))} · ${eur(v[1])}</button>`).join('')}</div>` : ''}
  <h2>Кому</h2><div class="wrap">${[...Array(t.n + 1).keys()].map(s => `<button class="seat ${l.seat === s ? 'on' : ''}" style="${col(s)}" data-a="lseat" data-v="${s}">${s || 'Стол'}</button>`).join('')}</div>`,
  `<button data-a="ldel" style="background:#5a2a25">Удалить</button>${l.st === 'new' && l.k === 'k' ? '<button data-a="lhold">Придержать</button>' : ''}<button class="go" data-a="x">Готово</button>`, { line: id, full: 1 }); if (y) $('.sheet .in').scrollTop = y;
}
function pickSheet(ids) { const l = T().lines.find(x => x.id === ids[0]), n = OPTS[l.opt].l.length; sheet(`${l.n}: ${OPTS[l.opt].t.toLowerCase()}?`, `<div class="fill ${n > 8 ? 'c3' : n < 6 ? 'c1' : ''}">${optBtns(l, 'askopt')}</div>`, '<button class="no" data-a="x">Спрошу позже</button>', { pick: ids, full: 1 }); }
const GW = ['напитки сразу', 'всё сразу', 'вегетарианец', 'ребёнок', 'не острое', 'без лука', 'без чеснока'];
function infoSheet(id) { const i = BY[id]; sheet(i.n, `<p style="color:var(--ink)">${E(i.ru)}</p><p class="big" style="font-size:20px;color:var(--go)">${i.vs.map(v => (v[0] ? E(v[0]) + ' · ' : '') + eur(v[1])).join('<br>')}</p><h2>Состав из меню</h2><p style="color:var(--ink)">${E(i.desc) || 'В меню состав не указан.'}</p>${nutsOf(i) ? `<p><span class="nut ${nutsOf(i)[0]}">${nutsOf(i)[0] === 'yes' ? 'Орехи есть' : 'Орехи возможны, это догадка'}</span></p><p style="color:var(--ink)">${E(cap(nutsOf(i)[1]))}.</p>` : ''}${/Аллерг/.test(i.desc) ? '<p>1 глютен, 2 ракообразные, 3 яйца, 4 рыба, 5 арахис, 6 соя, 7 молоко, 8 орехи, 9 сельдерей, 10 горчица, 11 кунжут, 12 сульфиты, 13 люпин, 14 моллюски</p>' : ''}<p>При аллергии уточняй на кухне: в меню бывает указано не всё.</p>`, `<button data-a="stop" data-v="${E(id)}">${S.stop[id] ? 'Снова в наличии' : 'В стоп-лист'}</button>`); }
function guestSheet(s) { const t = T(); sheet(s ? 'Гость ' + s : 'Весь стол', `<h2>Пожелание</h2><input id="wish" maxlength="120" value="${E(t.wish[s])}" placeholder="Своими словами или голосом">${secHtml('Частое', '#1d5c8f', GW, t.wish[s] || '', 'gwish')}${s ? `<div class="sec" style="--k:#a32a2a"><h2>Аллергия</h2><div class="wrap" style="margin-bottom:8px">${Object.keys(ALG).map(x => `<button data-a="gal" data-v="${x}" class="${(t.al[s] || '').split(', ').includes(x) ? 'on' : ''}">${x}</button>`).join('')}</div><input id="alg" maxlength="60" value="${E(t.al[s])}" placeholder="Например, орехи"></div><div class="sec" style="--k:#5346a5"><h2>Как запомнить</h2><div class="wrap" style="margin-bottom:8px">${['очки', 'борода', 'у окна', 'красное', 'чёрное', 'именинник'].map(x => `<button data-a="tag" data-v="${x}" class="${t.tags[s] === x ? 'on' : ''}">${x}</button>`).join('')}</div><input id="tag" maxlength="16" value="${E(t.tags[s])}" placeholder="Имя или примета"></div>` : ''}`, `${s && live(t).length > 1 && !t.off[s] ? '<button data-a="rmg">Гость ушёл</button>' : ''}<button class="go" data-a="x">Готово</button>`, { guest: s, full: 1 }); }
function houseSheet(id, q) { sheet(cap(HOUSE[id].ru), '<p>Этой позиции в меню нет. Узнай цену в баре, впиши один раз, и дальше она запомнится.</p><h2>Цена, €</h2><input id="hp" inputmode="decimal" placeholder="0,00">', '<button data-a="housego" data-v="0">Пока без цены</button><button class="go" data-a="housego" data-v="1">Добавить</button>', { house: id, q }); $('#hp').focus(); }
// ---------- чай ----------
const tipT = t => t.tip ? t.tip.c + t.tip.k ? eur(t.tip.c + t.tip.k) : 'не оставили' : 'не записан';
const tips = () => tipSum(S.open, S.closed, Date.now());
// i: номер закрытого стола или null для открытого; end: после записи закрыть стол
function tipSheet(i, end) {
  const c = i == null ? null : S.closed[i], t = c ? c.t : T(), p = t.tip || { c: 0, k: 0 }, way = sh?.way || 'c';
  sheet(`Стол ${c ? c.k : ui.t}: чай оставили?`, `<div class="wrap ways">${[['c', 'Наличными'], ['k', 'Картой']].map(([k, n]) => `<button data-a="tipway" data-v="${k}" class="${way === k ? 'on' : ''}">${n}${p[k] ? '<br>' + eur(p[k]) : ''}</button>`).join('')}</div>
  <div class="tips">${[1, 2, 5, 10, 20, 50].map(e => `<button data-a="tipadd" data-v="${e * 100}">+${e} €</button>`).join('')}</div>
  <div class="wrap" style="flex-wrap:nowrap"><input id="tipv" inputmode="decimal" placeholder="Другая сумма, €" style="flex:1;min-width:0"><button data-a="tipown">Добавить</button></div>
  <p style="font-size:22px;color:var(--ink)">Чай: <b>${eur(p.c + p.k)}</b></p>${p.c + p.k ? '<button data-a="tipzero">Сбросить сумму</button>' : ''}`,
  `${p.c + p.k ? '' : '<button data-a="tipno">Не оставили</button>'}${p.c + p.k || !end ? `<button class="go" data-a="tipok">${end ? 'Записать и закрыть стол' : 'Готово'}</button>` : ''}`, { tip: i, end, way });
}
const tipPut = f => { const t = sh.tip == null ? T() : S.closed[sh.tip].t, { tip, end } = sh; t.tip = f(t.tip || { c: 0, k: 0 }); save(); render(); tipSheet(tip, end); };
const shutTable = no => mut(() => { if (no) T().tip = { c: 0, k: 0 }; S.closed.push({ k: ui.t, t: T(), sum: bill(T()).total, at: Date.now() }); S.closed = S.closed.slice(-100); delete S.open[ui.t]; ui.v = 'floor'; }, `Стол ${ui.t} закрыт`);
function settings() {
  const tp = tips();
  const my = parseMenu(S.custom, 'my');
  sheet('Настройки', `<h2>Чай за смену</h2><p style="font-size:26px;color:var(--ink)"><b>${eur(tp.all)}</b></p><p>Наличными ${eur(tp.c)}, картой ${eur(tp.k)}. Оставили: ${tp.yes}, не оставили: ${tp.no}. Считается с 6 утра.</p><h2>Размер</h2><div class="wrap">${[[1, 'Обычно'], [1.12, 'Крупно'], [1.25, 'Огромно']].map(([z, n]) => `<button data-a="z" data-v="${z}" class="${S.z === z ? 'on' : ''}">${n}</button>`).join('')}</div>
  ${Object.keys(HOUSE).length ? '<h2>Цены для предложений</h2>' : ''}${Object.keys(HOUSE).map(h => `<label class="sw"><span style="flex:1">${E(cap(HOUSE[h].ru))}, €</span><input id="h-${h}" data-house="${h}" inputmode="decimal" style="width:100px" value="${S.house[h] != null ? (S.house[h] / 100).toFixed(2).replace('.', ',') : ''}" placeholder="?"></label>`).join('')}
  ${Object.keys(MENUS).length < 2 ? '' : '<h2>Меню</h2>'}${Object.keys(MENUS).length < 2 ? '' : Object.keys(MENUS).map(m => `<label class="sw"><input type="checkbox" data-menu="${m}" ${S.menus.includes(m) ? 'checked' : ''}><span>${MENUS[m].name}</span></label>`).join('')}
  <h2>Своё меню, например новогоднее</h2><p>Одна строка на блюдо: Название | цена | по-русски. Раздел начинается с #, в конце b для бара или k для кухни.</p><textarea id="custom" rows="6" spellcheck="false" placeholder="# Новый год | b&#10;Punch | 0,33=6/0,5=8 | пунш&#10;# Праздничное | k&#10;Duck | 24,9 | утка">${E(S.custom)}</textarea><p id="cust">${S.custom ? 'Сейчас позиций: ' + my.length : ''}</p><button data-a="savemenu">Сохранить меню</button>
  <h2>Зал</h2><label class="sw"><span style="flex:1">Сколько столов</span><input id="ntab" type="number" inputmode="numeric" min="1" max="99" value="${S.tables.length}" style="width:90px;height:46px"></label>
  <label class="sw"><span style="flex:1">Сервис, если гостей от</span><input id="min" type="number" inputmode="numeric" min="1" max="99" value="${S.min}" style="width:90px;height:46px"></label>
  <label class="sw"><span style="flex:1">Сервис, %</span><input id="pct" type="number" inputmode="numeric" min="0" max="30" value="${S.pct}" style="width:90px;height:46px"></label>
  <h2>Язык диктовки</h2><div class="wrap">${[['ru-RU', 'Русский'], ['en-US', 'English']].map(([k, n]) => `<button data-a="lang" data-v="${k}" class="${S.lang === k ? 'on' : ''}">${n}</button>`).join('')}</div>
  ${Object.keys(S.stop).length ? `<h2>Стоп-лист</h2><div class="wrap">${Object.keys(S.stop).map(i => `<button data-a="stop" data-v="${E(i)}">${E(BY[i]?.n || i)} ×</button>`).join('')}</div>` : ''}
  <h2>Закрытые столы</h2>${S.closed.length ? S.closed.map((c, i) => `<div class="ln cl"><span class="m" style="flex:1;padding:10px 0 10px 12px"><b>Стол ${E(c.k)} · ${eur(c.sum)}</b><em>${new Date(c.at).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}, ${pl(c.t.n, 'гость', 'гостя', 'гостей')}<br>${c.void ? 'убран без оплаты' : 'Чай: ' + tipT(c.t)}</em></span>${c.void ? '' : `<button class="ck" data-a="tip" data-v="${i}">Чай</button>`}<button class="ck" data-a="reopen" data-v="${i}">Вернуть</button></div>`).reverse().join('') : '<p>Пока нет.</p>'}`, '', { set: 1 });
}

// ---------- диктовка ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, want = false, base = '', D = null, picks = {};
function say() { picks = {}; D = null; sheet('Диктуй заказ', `<textarea id="say" placeholder="${ui.v === 'floor' ? 'Стол 5, трое. Первый цезарь с курицей и светлое 0,5, второй…' : 'Первый цезарь с курицей и светлое 0,5. Второму чикен бургер без лука. На всех гренки.'}"></textarea><p id="hint"></p><div id="res"></div>`, `<button class="mic" data-a="rec" id="rec">${ic('mic')}Говорить</button><button class="go" data-a="commit" id="commit" disabled>Добавить</button>`, { say: 1 }); if (SR) startRec(); else kb(); }
function kb(m) { const h = $('#hint'); if (h) h.textContent = (m ? m + ' ' : '') + 'Нажми на поле и включи микрофон на клавиатуре телефона.'; $('#say')?.focus(); }
function recUi() { const b = $('#rec'); if (b) { b.className = 'mic' + (want ? ' rec' : ''); b.innerHTML = ic('mic') + (want ? 'Стоп' : 'Говорить'); } }
function startRec() {
  if (!SR) return kb(); want = true; base = $('#say').value.trim(); recUi(); $('#hint').textContent = 'Слушаю…'; let started = false, tries = 0;
  const run = () => { const r = rec = new SR(); r.lang = S.lang; r.interimResults = true; r.continuous = false; let last = '';
    r.onstart = () => { started = true; };
    r.onresult = e => { if (rec !== r) return; last = [...e.results].map(x => x[0].transcript).join(' ').trim(); tries = 0; const s = $('#say'); if (s) { s.value = (base ? base + ', ' : '') + last; parseSay(); } };
    r.onerror = e => { if (rec !== r) return; if (!/no-speech|aborted/.test(e.error)) { want = false; recUi(); kb('Микрофон здесь недоступен.'); } };
    r.onend = () => { if (rec !== r) return; if (last) base = (base ? base + ', ' : '') + last; if (want && tries++ < 4 && $('#say')) setTimeout(() => want && rec === r && run(), 150); else { want = false; rec = null; recUi(); const h = $('#hint'); if (h && h.textContent === 'Слушаю…') h.textContent = ''; } };
    try { r.start(); } catch { want = false; recUi(); kb('Микрофон не включился.'); } };
  run(); setTimeout(() => { if (want && !started) { stopRec(); kb('Микрофон не ответил.'); } }, 6000);
}
function stopRec() { want = false; const r = rec; rec = null; try { r?.abort(); } catch {} recUi(); const h = $('#hint'); if (h && h.textContent === 'Слушаю…') h.textContent = ''; }
function parseSay() {
  const inT = ui.v === 'table', r = parseOrder($('#say').value, IX, OPTS, inT && ui.seat !== 'each' ? ui.seat : inT ? 0 : 0);
  if (inT && ui.seat === 'each') r.lines.forEach(l => { if (l.seats === 0) l.seats = 'each'; });
  r.lines.forEach((l, i) => { const p = picks[i + ':' + l.cands[0].id + l.cands.length]; l.key = i + ':' + l.cands[0].id + l.cands.length; l.c = l.cands; if (p) { if (p.it) { l.cands = [BY[p.it]]; l.v = l.cands[0].vs.length < 2 ? 0 : null; } if (p.v != null) l.v = p.v; l.off = p.off; } });
  r.al.forEach(a => { if (!a.seat && inT && typeof ui.seat === 'number' && ui.seat) a.seat = ui.seat; });
  r.to = r.table ? String(r.table) : inT ? ui.t : null; D = r;
  const L = r.lines.filter(l => !l.off), bad = L.filter(l => l.cands.length > 1 || l.v == null).length;
  $('#res').innerHTML = `${r.to && (r.to !== ui.t || !inT) ? `<p style="color:var(--ink)"><b>Стол ${E(r.to)}${r.guests ? ', ' + pl(r.guests, 'гость', 'гостя', 'гостей') : ''}</b></p>` : ''}${!r.to && $('#say').value ? '<p class="need">Назови номер стола: «стол 5».</p>' : ''}
  ${r.lines.map(l => { if (l.off) return ''; const one = l.cands.length === 1, it = l.cands[0], k = E(l.key);
    return `<div class="dr"><div class="ln"><span style="padding-left:10px;display:flex;gap:3px">${(l.seats === 'each' ? ['Каждому'] : l.seats === 0 ? ['Стол'] : l.seats).map(s => `<span class="dot" style="${+s ? col(+s) : ''}">${s}</span>`).join('')}</span><span class="m" style="flex:1;padding:10px 0"><b>${l.qty > 1 ? l.qty + '× ' : ''}${one ? E(it.n) : 'Что именно?'}</b>${one && S.stop[it.id] ? '<em class="al">В стоп-листе</em>' : ''}<em>${[one && l.v != null && it.vs[l.v][0], l.o, l.note].filter(Boolean).map(E).join(' · ')}</em></span><button class="ic" style="background:none" data-a="doff" data-v="${k}" aria-label="Убрать">${ic('x')}</button></div>${!one ? `<div class="pk">${l.cands.map(c => `<button data-a="dit" data-v="${k}" data-n="${E(c.id)}">${E(c.n)}</button>`).join('')}</div>` : l.v == null ? `<div class="pk">${it.vs.map((v, i) => `<button data-a="dv" data-v="${k}" data-n="${i}">${E(v[0])} · ${eur(v[1])}</button>`).join('')}</div>` : ''}</div>`; }).join('')}
  ${r.al.map(a => `<div class="alb">Аллергия, ${a.seat ? 'гость ' + a.seat : 'у кого, не понял: запишу всему столу'}: ${E(a.what)}</div>`).join('')}
  ${r.unknown.length ? `<p class="need">Не понял: ${E(r.unknown.join(', '))}</p>` : ''}`;
  const b = $('#commit'); b.disabled = !r.to || bad > 0 || (!L.length && !r.guests && !r.al.length); b.textContent = bad ? `Уточни: ${bad}` : L.length ? `Добавить ${L.reduce((a, l) => a + l.qty * (Array.isArray(l.seats) ? l.seats.length : 1), 0)}` : r.al.length ? 'Записать аллергию' : r.guests ? 'Открыть стол' : 'Добавить';
}
function commit() {
  const r = D, L = r.lines.filter(l => !l.off); shut();
  mut(() => {
    if (!S.tables.includes(r.to)) S.tables.push(r.to);
    const max = Math.min(30, Math.max(1, r.guests || 0, ...L.flatMap(l => Array.isArray(l.seats) ? l.seats : []), ...r.al.map(a => a.seat)));
    if (!S.open[r.to]) S.open[r.to] = newT(max); go(r.to); T().n = Math.max(T().n, max);
    L.forEach(l => put(l.cands[0], l.v, l.o, l.note, l.seats, l.qty)); ui.tab = L.length || T().lines.length ? 'order' : 'menu';
    r.al.forEach(a => (a.seat ? [a.seat] : live(T())).forEach(s => { T().al[s] = [...new Set([...(T().al[s] || '').split(', '), ...a.what.split(', ')].filter(Boolean))].join(', '); }));
  }, L.length ? 'Добавлено в заказ' : r.al.length ? 'Аллергия записана' : 'Стол открыт');
}

// ---------- действия ----------
function go(k) { ui = { ...ui, v: 'table', t: k, tab: 'menu', seat: 1, q: null, cat: null, sel: {}, rd: 0 }; guard(); }
const curL = () => T().lines.find(l => l.id === sh?.line);
const edit = fn => { const l = curL(); if (l) { fn(l); delete l.tk; save(); render(); lineSheet(l.id); } };
const copy = async s => { try { await navigator.clipboard.writeText(s); toast('Скопировано'); } catch { toast('Не вышло скопировать'); } };
const A = {
  hush() { $('#toast').className = ''; },
  undo() { const p = JSON.parse(prev); S.open = p.open; S.closed = p.closed; Object.assign(ui, p.ui, { sel: {} }); $('#toast').className = ''; save(); render(); },
  x() { shut(); }, floor() { ui.v = 'floor'; render(); }, f(v) { ui.f = v; render(); }, settings, say,
  open(k) { if (S.open[k]) { go(k); if (S.open[k].lines.length) ui.tab = 'order'; return render(); }
    sheet(`Стол ${k}: сколько гостей?`, `<div class="nums">${Array.from({ length: 12 }, (_, i) => `<button style="${col(i + 1)}" data-a="new" data-v="${i + 1}">${i + 1}</button>`).join('')}</div><p>Больше двенадцати добавишь кнопкой «+» у стола.</p>`, '', { k }); },
  new(n) { const k = sh.k; shut(); S.open[k] = newT(+n); go(k); ui.grp = 'b'; ui.cat = null; save(); render(); },
  tab(v) { goTab(v); render(); }, more() { goTab('menu'); ui.cat = null; render(); }, sweet() { goTab('menu'); ui.grp = 'k'; ui.cat = cats().find(c => /десерт/i.test(c)) || null; ui.seat = 0; render(); toast('Vai vēlaties desertu?'); },
  guest(s) { guestSheet(+s); }, gwish(v) { const s = sh.guest, w = T().wish, a = (w[s] || '').split(', ').filter(Boolean); w[s] = (a.includes(v) ? a.filter(x => x !== v) : [...a, v]).join(', '); save(); render(); guestSheet(s); },
  nope() { const q = Q()[0]; T().asked[q.key] = 1; save(); render(); },
  aopt(o) { const q = Q()[0]; T().lines.find(l => l.id === q.line).o = o; buzz(); save(); render(); },
  yes(i) { const q = Q()[0], c = q.c[i], t = T(), l = t.lines.find(x => x.id === q.line); buzz();
    if (c.t === 'house' && S.house[c.id] == null) return houseSheet(c.id, q);
    if (c.t === 'go') { t.asked[q.key] = 1; goTab('menu'); ui.seat = q.seat; ui.grp = 'b'; ui.cat = null; save(); return render(); }
    mut(() => { t.asked[q.key] = 1; if (c.t === 'item') put(BY[c.id], 0, null, c.note || '', q.seat, c.q || 1); else if (c.t === 'x2') { l.q *= 2; l.note = 'двойной в один бокал'; } else if (c.t === 'house') putHouse(c.id, q); else if (c.t === 'note') l.note = [l.note, c.v].filter(Boolean).join(', '); else if (c.t === 'var') { const v = BY[l.it].vs.find(x => x[0] === c.v); l.v = v[0]; l.p = v[1]; } }, 'Записал: ' + chTxt(c)[0].replace(/^Да, /, '')); },
  housego(k) { const p = cents($('#hp').value), { house, q } = sh; if (k === '1' && !(p >= 0)) return toast('Впиши цену'); shut(); mut(() => { if (k === '1') S.house[house] = p; T().asked[q.key] = 1; putHouse(house, q); }, 'Записал: ' + HOUSE[house].ru); },
  ok() { ui.rd++; render(); }, saylang() { S.say = { ru: 'lv', lv: 'en', en: 'ru' }[S.say]; save(); render(); }, z(v) { S.z = +v; save(); zoom(); settings(); },
  by(v) { ui.by = v; render(); }, tick(v) { const a = v.split(','), L = T().lines.filter(l => a.includes(String(l.id))), on = L.every(l => l.tk); L.forEach(l => { l.tk = !on; }); buzz(); save(); render(); },
  seat(v) { v = v === 'each' ? v : +v; if (T().off[v]) { delete T().off[v]; ui.seat = v; save(); render(); return toast(`Гость ${v} снова за столом`); } if (v && v !== 'each' && ui.seat === v) return guestSheet(v); ui.seat = v; render(); },
  addg() { if (T().n >= 40) return toast('Больше сорока гостей за столом не помещается'); T().n++; ui.seat = T().n; save(); render(); const r = $('[data-k=seats]'); r.scrollLeft = r.scrollWidth; },
  grp(v) { ui.grp = v; ui.cat = null; render(); }, cat(v) { ui.cat = v || null; render(); $('#grid').scrollTop = 0; },
  q() { ui.q = ''; render(); $('#q').focus(); }, noq() { ui.q = null; render(); },
  add(id, n) { const i = BY[id]; if (n < 0) return toast('Выбери вариант под названием'); if (S.stop[id]) return toast(i.n + ': в стоп-листе'); buzz();
    let ids; mut(() => { ids = put(i, +n, null, '', ui.seat, 1); return ids[0]; }, `${i.n} → ${who(ui.seat)}`); if (i.opt) pickSheet(ids); else nutCheck(ids); },
  askopt(o) { const ids = sh.pick; T().lines.forEach(l => { if (ids.includes(l.id)) l.o = o; }); shut(); save(); render(); const l = T().lines.find(x => x.id === ids[0]); toast(`${l.n}, ${o}`, 0, l.id); nutCheck(ids); },
  nutok(id) { const l = T().lines.find(l => l.id == id), x = nutLine(l), n = sh?.nut; if (x) T().asked[x.key] = 1; shut(); save(); render(); if (n) nutCheck(n); },
  nutdel(id) { const n = sh?.nut; shut(); const l = T().lines.find(l => l.id == id); mut(() => { T().lines = T().lines.filter(x => x !== l); }, 'Убрано: ' + l.n); if (n) nutCheck(n); },
  gal(v) { const s = sh.guest, m = T().al, a = (m[s] || '').split(', ').filter(Boolean); m[s] = (a.includes(v) ? a.filter(x => x !== v) : [...a, v]).join(', '); save(); render(); guestSheet(s); },
  info: infoSheet, stop(id) { S.stop[id] ? delete S.stop[id] : S.stop[id] = 1; save(); sh?.set ? settings() : shut(); render(); const w = S.stop[id] ? Object.keys(S.open).filter(k => S.open[k].lines.some(l => l.it === id && l.st !== 'done')) : []; if (w.length) toast('Уже заказали, стол: ' + w.join(', ')); },
  own() { const n = ui.q; sheet(n, '<h2>Цена, €</h2><input id="ownp" inputmode="decimal" placeholder="0,00">', '<button data-a="owngo" data-v="b">Это бар</button><button class="go" data-a="owngo" data-v="k">Это кухня</button>', { own: n }); $('#ownp').focus(); },
  owngo(k) { const p = cents($('#ownp').value), n = sh.own; if (!(p >= 0)) return toast('Впиши цену'); shut(); ui.q = null; mut(() => { put({ id: 'own:' + slug(n), n, ru: '', vs: [['', p]], opt: null, st: k }, 0, null, '', ui.seat, 1); delete S.use['own:' + slug(n)]; }, n + ' в заказе'); },
  line(id) { if (sh && sh.line !== +id) shut(); lineSheet(+id); $('#toast').className = ''; }, 'q-'() { edit(l => { if (l.q > 1) l.q--; }); }, 'q+'() { const l = curL(); if (l.st === 'new' || l.st === 'hold') return edit(l => { l.q++; }); shut(); mut(() => { T().lines.push({ ...l, id: S.id++, q: 1, st: 'new', tk: false, s: null, t: Date.now() }); }, 'Ещё одна порция: пробей её'); },
  split() { const l = curL(), id = S.id++; T().lines.splice(T().lines.indexOf(l) + 1, 0, { ...l, id, q: 1 }); l.q--; save(); render(); shut(); lineSheet(id); },
  servedall() { mut(() => { T().lines.forEach(l => { if (l.st === 'sent') l.st = 'done'; }); }, 'Всё на столе'); },
  skip() { mut(() => { Q().forEach(q => { if (q.kind === 'offer' && !q.sauce) T().asked[q.key] = 1; }); }, 'Предложения пропущены'); },
  lseat(v) { edit(l => { l.seat = +v; delete T().off[v]; }); }, lvar(v) { edit(l => { const x = BY[l.it].vs[v]; l.v = x[0]; l.p = x[1]; }); }, lopt(v) { edit(l => { l.o = l.o === v ? null : v; }); },
  lnote(v) { edit(l => { const a = l.note.split(', ').filter(Boolean); l.note = (a.includes(v) ? a.filter(x => x !== v) : [...a, v]).join(', '); }); },
  ldel() { const l = curL(); shut(); mut(() => { T().lines = T().lines.filter(x => x !== l); }, 'Удалено: ' + l.n + (/sent|done/.test(l.st) ? '. Отмени и в кассе' : '')); }, lhold() { const l = curL(); shut(); mut(() => { l.st = 'hold'; }, 'Придержано: ' + l.n); },
  fire(id) { mut(() => { T().lines.find(l => l.id == id).st = 'new'; }, 'Можно пробивать'); },
  served(id, n, el) { const t = S.open[el.dataset.t || ui.t]; buzz(); mut(() => { t.lines.find(l => l.id == id).st = 'done'; }, 'На столе'); }, unserve(id) { mut(() => { T().lines.find(l => l.id == id).st = 'sent'; }, 'Вернул в «Нести»'); },
  punch() { const L = news(), k = L.filter(l => l.tk), P = k.length ? k : L; mut(() => { P.forEach(l => { l.st = 'sent'; l.s = Date.now(); delete l.tk; }); if (P.length === L.length) ui.tab = 'order'; }, P.length === L.length ? 'Заказ в кассе' : 'Отмечено: ' + P.length); },
  copytk() { copy(`Стол ${ui.t}\n` + T().lines.filter(l => l.st === 'new').map(l => `${l.q}x ${l.n}${desc(l) ? ' (' + desc(l) + ')' : ''}${noteLvOnly(l.note) ? ' [' + noteLvOnly(l.note) + ']' : ''}, ${who(l.seat)}`).join('\n') + Object.entries(T().al).filter(([, v]) => v).map(([s, v]) => `\nАЛЛЕРГИЯ гость ${s}: ${v}`).join('') + Object.entries(T().wish).filter(([, v]) => v).map(([s, v]) => `\n${+s ? 'Гость ' + s : 'Весь стол'}: ${v}`).join('')); },
  tag(v) { T().tags[sh.guest] = v; save(); render(); guestSheet(sh.guest); },
  rmg() { const s = sh.guest; shut(); if (T().paid[s]) return toast('Гость уже оплатил: оставь его в счёте'); mut(() => { const t = T(); t.lines.forEach(l => { if (l.seat === s) l.seat = 0; }); delete t.tags[s]; delete t.al[s]; delete t.wish[s]; t.off[s] = 1; while (t.off[t.n]) { delete t.off[t.n]; t.n--; } ui.seat = live(t)[0]; ui.sel = {}; }, 'Гость убран, его заказ стал общим'); },
  sel(s) { ui.sel[s] = !ui.sel[s]; render(); },
  pay() { mut(() => { const t = T(), b = bill(t), s = Object.keys(ui.sel).filter(x => ui.sel[x] && b.due[x - 1] > 0); (s.length ? s : b.due.map((_, i) => i + 1)).forEach(x => { t.paid[x] = (t.paid[x] || 0) + b.due[x - 1]; }); ui.sel = {}; }, 'Оплата отмечена'); },
  refund(s) { mut(() => { const t = T(); t.paid[s] += bill(t).due[s - 1]; }, `Гостю ${s} вернули лишнее`); },
  close() { if (!T().lines.length) return mut(() => { delete S.open[ui.t]; ui.v = 'floor'; }, `Стол ${ui.t} свободен`); T().tip ? shutTable() : tipSheet(null, true); },
  tip(i) { tipSheet(i == null ? null : +i); }, tipway(v) { const x = $("#tipv").value; sh.way = v; tipSheet(sh.tip, sh.end); $("#tipv").value = x; }, tipadd(v) { buzz(); tipPut(p => ({ ...p, [sh.way]: p[sh.way] + +v })); },
  tipown() { const c = cents($('#tipv').value); if (!(c > 0)) return toast('Впиши сумму'); tipPut(p => ({ ...p, [sh.way]: p[sh.way] + c })); }, tipzero() { tipPut(() => ({ c: 0, k: 0 })); },
  tipno() { if (sh.end) { shut(); return shutTable(1); } $('#tipv').value = ''; tipPut(() => ({ c: 0, k: 0 })); A.tipok(); },
  tipok() { const { tip, end } = sh, c = cents($('#tipv').value); if (c > 0) tipPut(p => ({ ...p, [sh.way]: p[sh.way] + c })); shut(); if (end) shutTable(); else if (tip != null) settings(); else render(); },
  reopen(i) { const c = S.closed[i]; if (S.open[c.k]) return toast(`Стол ${c.k} сейчас занят`); shut(); mut(() => { S.closed.splice(i, 1); S.open[c.k] = c.t; if (!S.tables.includes(c.k)) S.tables.push(c.k); go(c.k); ui.tab = 'bill'; }, 'Стол снова открыт'); },
  copybill() { const t = T(), b = bill(t); copy(`Стол ${ui.t}\n` + [...Array(t.n + 1).keys()].map(s => { const L = t.lines.filter(l => l.seat === s); return L.length || s ? `\n${s ? t.tags[s] || 'Гость ' + s : 'Общее'}\n${L.map(l => `${l.q}x ${l.n}${l.v ? ' ' + l.v : ''} ${eur(l.p * l.q)}\n`).join('')}${s ? `К оплате: ${eur(b.due[s - 1])}\n` : ''}` : ''; }).join('') + `\n${b.svc ? `Сервис ${S.pct} %: ${eur(b.svc)}\n` : ''}Итого: ${eur(b.total)}`); },
  tmenu() { sheet('Стол ' + ui.t, `<button data-a="guest" data-v="0" class="go" style="width:100%">Пожелание всего стола</button><h2>Пересадить за стол</h2><div class="wrap">${S.tables.filter(k => !S.open[k]).map(k => `<button data-a="move" data-v="${E(k)}">${E(k)}</button>`).join('') || '<p>Свободных нет.</p>'}</div>${Object.keys(S.open).length > 1 ? `<h2>Сдвинули столы: добавить сюда</h2><div class="wrap">${Object.keys(S.open).filter(k => k !== ui.t).map(k => `<button data-a="join" data-v="${E(k)}">${E(k)}</button>`).join('')}</div>` : ''}`, '<button data-a="kill" style="color:var(--bad)">Убрать стол без оплаты</button>'); },
  move(k) { shut(); mut(() => { S.open[k] = T(); delete S.open[ui.t]; ui.t = k; }, 'Теперь это стол ' + k); }, kill() { shut(); const k = ui.t; mut(() => { if (T().lines.length) S.closed = [...S.closed, { k, t: T(), sum: bill(T()).total, at: Date.now(), void: 1 }].slice(-100); delete S.open[k]; ui.v = 'floor'; }, `Стол ${k} убран`); },
  // Сдвинули столы: гости второго получают следующие номера
  join(k) { shut(); mut(() => { const t = T(), o = fix(S.open[k]), d = t.n; o.lines.forEach(l => { t.lines.push({ ...l, seat: l.seat && l.seat + d }); }); for (const f of ['tags', 'al', 'wish', 'paid', 'off']) Object.keys(o[f]).forEach(s => { if (+s) t[f][+s + d] = o[f][s]; else if (f === 'wish' && o.wish[0]) t.wish[0] = [t.wish[0], o.wish[0]].filter(Boolean).join(', '); }); Object.assign(t.asked, o.asked); if (o.tip) t.tip = { c: (t.tip?.c || 0) + o.tip.c, k: (t.tip?.k || 0) + o.tip.k }; t.n += o.n; delete S.open[k]; }, `Стол ${k} теперь здесь`); },
  lang(v) { S.lang = v; save(); settings(); },
  savemenu() { const v = $('#custom').value, r = parseMenu(v, 'my'); if (r.bad.length) { $('#cust').className = 'need'; $('#cust').textContent = 'Нет цены или ошибка: ' + r.bad.slice(0, 3).join('; '); return; } S.custom = v; save(); loadMenu(); ui.cat = null; render(); settings(); toast('Меню сохранено: ' + pl(r.length, 'позиция', 'позиции', 'позиций')); },
  rec() { want ? stopRec() : startRec(); }, commit,
  doff(k) { picks[k] = { ...picks[k], off: 1 }; parseSay(); }, dit(k, n) { picks[k] = { ...picks[k], it: n, v: null }; parseSay(); }, dv(k, n) { picks[k] = { ...picks[k], v: +n }; parseSay(); },
};
document.addEventListener('click', e => { if (e.target.id === 'sh') return shut(); const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b.dataset.n, b); });
document.addEventListener('input', e => { const i = e.target.id, v = e.target.value;
  if (i === 'q') { ui.q = v; $('#grid').innerHTML = gridHtml(); } else if (i === 'say') { if (want) stopRec(); parseSay(); }
  else if (i === 'lp') { const l = curL(), c = cents(v); if (l && c >= 0) { l.p = c; delete l.np; save(); render(); } }
  else if (i === 'note') { const l = curL(); if (l) { l.note = v; save(); render(); } } else if (i === 'tag' || i === 'alg' || i === 'wish') { T()[{ tag: 'tags', alg: 'al', wish: 'wish' }[i]][sh.guest] = v; save(); render(); } });
document.addEventListener('change', e => { const i = e.target.id, m = e.target.dataset.menu, n = Math.round(+e.target.value);
  if (e.target.dataset.house) { const c = cents(e.target.value), h = e.target.dataset.house; if (c >= 0) { S.house[h] = c; Object.values(S.open).forEach(t => t.lines.forEach(l => { if (l.np && l.it === 'house:' + h) { l.p = c; delete l.np; } })); } else delete S.house[h]; save(); }
  else if (m) { S.menus = e.target.checked ? [...S.menus, m] : S.menus.filter(x => x !== m); save(); loadMenu(); ui.cat = null; render(); }
  else if (i === 'svc') { T().svc = e.target.checked; save(); render(); } else if ((i === 'min' && n > 0) || (i === 'pct' && n >= 0)) { S[i] = n; save(); render(); }
  else if (i === 'ntab' && n > 0 && n < 100) { S.tables = [...new Set([...Array.from({ length: n }, (_, k) => String(k + 1)), ...Object.keys(S.open)])]; save(); render(); } });
const zoom = () => { const h = document.documentElement; h.style.setProperty('--z', S.z); h.toggleAttribute('data-big', S.z > 1.1); }; zoom();
setInterval(() => { if (ui.v === 'floor' && !sh) render(); }, 30000);
render();

if (location.hash.includes('tgWebAppData')) { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = () => { const w = window.Telegram?.WebApp; try { w.ready(); w.expand(); w.enableClosingConfirmation(); w.disableVerticalSwipes?.(); } catch {} }; document.head.append(s); }
try { if (location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); } catch {}
}
