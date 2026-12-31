// Меню → позиции; фраза официанта → строки заказа. Без сети и без ИИ, всё на телефоне.
const cents = s => Math.round(parseFloat(String(s).trim().replace(',', '.')) * 100);
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9а-яё]+/g, '-').replace(/^-|-$/g, '');

function parseMenu(text, src) {
  let cat = 'Своё', st = 'k'; const out = [], seen = {}, bad = [];
  text.split('\n').forEach(raw => {
    const l = raw.trim(); if (!l) return;
    if (l[0] === '#') { const [c, s] = l.slice(1).split('|').map(x => x.trim()); cat = c || 'Своё'; st = s === 'b' ? 'b' : 'k'; return; }
    const [n, p = '', ru = '', al = '', opt = '', desc = ''] = l.split('|').map(x => x.trim());
    const vs = p.split('/').map(x => { const i = x.indexOf('='); return i < 0 ? ['', cents(x)] : [x.slice(0, i).trim(), cents(x.slice(i + 1))]; });
    if (!n || vs.some(v => !(v[1] >= 0))) { bad.push(l); return; }
    let id = src + ':' + slug(n); if (seen[id]) id += '-' + ++seen[id]; else seen[id] = 1;
    out.push({ id, n, ru, vs, al: al ? al.split(',').map(x => x.trim()) : [], opt: opt || null, desc, cat, st, src });
  });
  out.bad = bad; return out;
}

const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'u',я:'a' };
const END = /(ыми|ими|ого|его|ому|ему|ами|ями|ая|яя|ое|ее|ые|ие|ый|ий|ой|ую|юю|ов|ев|ей|ам|ям|ах|ях|ом|ем|а|я|о|е|ы|и|у|ю|ь)$/;
function key(w) {
  w = w.toLowerCase().replace(/ё/g, 'е');
  if (/[а-я]/.test(w)) { const s = w.replace(END, ''); if (s.length >= 3) w = s; }
  else if (w.length > 4) w = w.replace(/s$/, '');
  return w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[а-я]/g, c => TR[c]).replace(/([a-z])\1/g, '$1');
}
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return p[b.length];
}
// 0 = точно, 1–2 = с опечаткой, 9 = не то
function near(a, b) {
  if (a === b) return 0;
  const n = Math.min(a.length, b.length), max = n >= 8 ? 2 : n >= 5 ? 1 : 0;
  if (!max || a[0] !== b[0]) return 9;
  const d = lev(a, b, max); return d <= max ? d : 9;
}

const STOP = new Set('с со и а на в во к по еще ещё пожалуйста будет будут хочет хотят берет берёт возьмет возьмёт дайте дай мне нам ему ей им тоже потом затем плюс соус соусом прожарка прожарки степень порция порции порцию штука штуки штук стакан бокал бокала бутылка бутылку бутылки кружка кружку кружки раз он она это the a an and with of for un ar'.split(' '));
const NUM = { один:1,одна:1,одно:1,одну:1,одного:1,два:2,две:2,двух:2,пара:2,пару:2,три:3,трех:3,трёх:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12,тринадцать:13,четырнадцать:14,пятнадцать:15,шестнадцать:16,семнадцать:17,восемнадцать:18,девятнадцать:19,двадцать:20,one:1,two:2,three:3,four:4,five:5,six:6,viens:1,divi:2,divas:2,trīs:3,četri:4 };
const CREW = { двое:2,трое:3,четверо:4,пятеро:5,шестеро:6,семеро:7,восьмеро:8,двоих:2,троих:3,четверых:4 };
const ORD = [/^(перв|first$|pirm)/, /^(втор|second$|otr)/, /^(трет|third$|treš)/, /^(четв[её]рт|fourth$|ceturt)/, /^(пят[^ьеи]|fifth$|piekt)/, /^(шест[^ьие]|sixth$)/, /^(седьм|seventh$)/, /^(восьм[^иье]|eighth$)/, /^(девят[^ьие])/, /^(десят[^ьие])/, ...['один', 'две', 'три', 'четыр', 'пят', 'шест', 'сем', 'восем', 'девят'].map(x => new RegExp('^' + x + 'надцат[^ьи]')), /^двадцат[^ьи]/];
const ALW = [[/^орех|^орешк/, 'орехи'], [/^арахис/, 'арахис'], [/^молок|^молоч|^лактоз/, 'молоко'], [/^глют/, 'глютен'], [/^яйц|^яиц/, 'яйца'], [/^рыб/, 'рыба'], [/^морепр/, 'морепродукты'], [/^мед$/, 'мёд'], [/^со(я|ю|и)$/, 'соя'], [/^сельдер/, 'сельдерей'], [/^горчиц/, 'горчица'], [/^кунжут/, 'кунжут'], [/^сульфит/, 'сульфиты']];
const numOf = w => /^\d{1,2}$/.test(w) ? +w : NUM[w] || 0;
const ordOf = w => { const m = w.match(/^(\d{1,2})-?(й|я|е|му|ый|ой|го|ому|ая)$/); if (m) return +m[1]; return ORD.findIndex(r => r.test(w)) + 1; };

function tokenize(s) {
  s = ' ' + s.toLowerCase().replace(/ё/g, 'е') + ' ';
  s = s.replace(/двадцать четыре(?![а-я])/g, '24').replace(/(^|\s)(восемьсот|800)(\s*(г|гр|грамм[а-я]*))?(?=[\s,.])/g, ' §0,8 ').replace(/(^|\s)(четыреста|400)(\s*(г|гр|грамм[а-я]*))?(?=[\s,.])/g, ' §0,4 ');
  s = s.replace(/(^|[^\d])0[.,]?(33|75|15|5|3|4|8)(?=\D)(\s*(л|литра|l|кг|kg|кило|килограмма?)(?=[\s,.]))?/g, '$1 §0,$2 ')
    .replace(/ноль\s*(целых\s*)?(тридцать три|33)(?![а-я\d])/g, ' §0,33 ').replace(/ноль\s*(целых\s*)?(семьдесят пять|75)(?![а-я\d])/g, ' §0,75 ')
    .replace(/(^|\s)бокал(а|ов|у|ом|ы|чик|чика)?(?=[\s,.])/g, ' §Glass ').replace(/(^|\s)бутыл(ка|ки|ку|кой|ок|очка|очку)(?=[\s,.])/g, ' §Bottle ')
    .replace(/ноль\s*(целых\s*)?(пять|5)(?![а-я])/g, ' §0,5 ').replace(/ноль\s*(целых\s*)?(три|3)(?![а-я])/g, ' §0,3 ')
    .replace(/пол[\s-]?литр[а-я]*/g, ' §0,5 ')
    .replace(/(три|трех|3)([.,]0)?\s*(литр[а-я]*|л(?=[\s,.]))/g, ' §3,0 ').replace(/(пять|пяти|5)([.,]0)?\s*(литр[а-я]*|л(?=[\s,.]))/g, ' §5,0 ')
    .replace(/((один|1)([.,]0)?\s*)?(литров[а-я]*|литр(?![а-я]))/g, ' §1,0 ')
    .replace(/(^|\s)(больш(ой|ое|ая|ую|ого|их|ие))(?=[\s,.])/g, ' §max ').replace(/(^|\s)(маленьк(ий|ое|ая|ую|ого|их|ие))(?=[\s,.])/g, ' §min ');
  return (s.match(/§(max|min|Glass|Bottle|\d,\d+)|\d+-(?:й|я|е|му|ый|ой|го|ому|ая)(?![а-я])|[\p{L}\d&]+|[,.;:\n!?]/gu) || [])
    .map(w => /^[,.;:\n!?]$/.test(w) ? { sep: 1 } : w[0] === '§' ? { size: w.slice(1) } : { w, k: key(w), stop: STOP.has(w) });
}
const words = s => tokenize(s).filter(t => !t.sep && !t.stop && t.k).map(t => t.k);

function buildIndex(items, SYN) {
  const al = [];
  items.forEach(it => {
    const add = (txt, o) => { const ks = words(txt); if (ks.length) al.push({ ks, it, o }); };
    add(it.n); if (it.ru && !it.al.length) it.ru.split(/[,/]/).forEach(r => add(r));
    it.al.forEach(a => { const [t, o] = a.split('>'); add(t, o); });
  });
  const syn = {}; Object.keys(SYN).forEach(k => syn[k] = [k, ...SYN[k].split(',')].map(words).filter(x => x.length));
  return { al, syn };
}
// Совпадение списка ключей начиная с i. Возвращает {n: следующая позиция, c: цена опечаток} или null
function matchAt(T, i, ks) {
  let c = 0, j = i;
  for (const k of ks) {
    while (j > i && T[j] && T[j].stop) j++;
    const t = T[j]; if (!t || t.sep || t.size || !t.k) return null;
    const d = near(t.k, k); if (d > 2) return null; c += d; j++;
  }
  return { n: j, c };
}
function bestItem(T, i, ix) {
  let best = null, hits = [];
  for (const a of ix.al) {
    const tries = a.ks.length === 2 ? [a.ks, [a.ks[1], a.ks[0]]] : [a.ks];
    for (const ks of tries) {
      const m = matchAt(T, i, ks); if (!m) continue;
      const s = ks.length * 10 - m.c;
      if (!best || s > best.s) { best = { s, n: m.n, len: ks.length }; hits = [a]; } else if (s === best.s) hits.push(a);
    }
  }
  if (!best) return null;
  const u = []; hits.forEach(a => { if (!u.some(x => x.it === a.it)) u.push(a); });
  return { ...best, hits: u };
}
function bestLabel(T, i, labels, ix) {
  let best = null;
  labels.forEach((l, li) => (ix.syn[l] || [words(l)]).forEach(ks => { const m = ks.length && matchAt(T, i, ks); if (m) { const s = ks.length * 10 - m.c; if (!best || s > best.s) best = { s, n: m.n, li, len: ks.length }; } }));
  return best;
}

// al: [{seat: n | 0 = не ясно у кого, what}], аллергия относится к гостю, а не к блюду
// → {table, guests, al, lines:[{seats:[n]|'each'|0, qty, cands:[item], v, o, note}], unknown:[]}
function parseOrder(text, ix, OPTS, seat = 0) {
  const T = tokenize(text), R = { table: null, guests: null, lines: [], al: [], unknown: [] };
  let cur = seat || 0, fresh = false, qty = 0, size = null, note = '', last = null, clause = null;
  const setSize = (l, z) => {
    // «бутылка поретти»: у того же пива есть отдельная бутылочная позиция
    const it = l.cands[0], n = it.vs.length, bot = z === 'Bottle' && l.cands.length === 1 && ix.al.find(a => a.it.n === it.n + ' bottle'); if (bot) { l.cands = [bot.it]; l.v = 0; return true; } if (l.v != null || n < 2) return false;
    const i = z === 'max' ? n - 1 : z === 'min' ? 0 : it.vs.findIndex(v => v[0] === (v[0] === 'Glass' || v[0] === 'Bottle' ? { '0,15': 'Glass', '0,75': 'Bottle' }[z] || z : z === '0,3' ? '0,33' : z) || v[0] === z + ' kg');
    if (i < 0 || (/^m/.test(z) && !/^\d/.test(it.vs[0][0]))) return false; l.v = i; return true;
  };
  // «16 крылышек» и «крылышки 16»: число значит размер порции, а не 16 порций
  const pcs = (l, n) => { const i = l.cands.length === 1 && l.v == null ? l.cands[0].vs.findIndex(v => v[0] === n + ' pcs') : -1; if (i < 0) return false; l.v = i; return true; };
  const flush = () => { if (qty && last && !last.q) { last.qty = qty; last.q = 1; } qty = 0; };
  // «два бургера, один без лука»: пожелание только одной порции
  const addNote = s => { let L = clause || last; if (!L) { note = s; return; }
    if (qty && L.q && L.qty > qty) { L.qty -= qty; L = last = clause = { ...L, qty, q: 1 }; R.lines.push(L); qty = 0; }
    L.note = L.note ? L.note + ', ' + s : s; };
  const seatTo = (s, join) => { flush(); size = null; if (join && fresh && Array.isArray(cur) && Array.isArray(s)) cur = [...new Set([...cur, ...s])]; else cur = s; fresh = true; last = clause = null; };
  for (let i = 0; i < T.length;) {
    const t = T[i];
    if (t.sep) { flush(); clause = null; i++; continue; }
    if (t.size) { if (!(clause && setSize(clause, t.size)) ) size = t.size; i++; continue; }
    const w = t.w, nx = T[i + 1] || {}, n2 = T[i + 2] || {};
    // стол и число гостей
    const tb = /^(стол|столик|table|galds)$/;
    if (tb.test(w) && (T[i - 1] || {}).w !== 'на') { const o = nx.w === 'номер' ? n2 : nx, v = o.w && (numOf(o.w) || (/^\d+$/.test(o.w) ? +o.w : 0) || ordOf(o.w)); if (v) { R.table = v; i += nx.w === 'номер' ? 3 : 2; continue; } }
    if (tb.test(nx.w || '') && ordOf(w)) { R.table = ordOf(w); i += 2; continue; }
    if (CREW[w]) { R.guests = CREW[w]; i++; continue; }
    if (numOf(w) && /^(гост(я|ей|ями)|человека?|персон[аы]?|людей|guests|people)$/.test(nx.w || '')) { R.guests = numOf(w); i += 2; continue; }
    if (w === 'один' && nx.w === 'гость') { R.guests = 1; i += 2; continue; }
    // кому
    if (/^(общ(ее|ий|ая|ие|ак)|посередине|поделить|shared)$/.test(w)) { seatTo(0); i++; continue; }
    if (w === 'на' && /^(всех|стол|компанию|центр)$/.test(nx.w || '')) { seatTo(0); i += 2; continue; }
    if (w === 'в' && nx.w === 'центр') { seatTo(0); i += 2; continue; }
    if (/^(каждому|всем|каждый|everyone)$/.test(w)) { seatTo('each'); i++; continue; }
    if (/^(гост(ь|ю|я)|персон[аеы]|мест[оу]|номер|seat|guest)$/.test(w)) { const o = nx.w && (numOf(nx.w) || ordOf(nx.w)); if (o && !ordOf((T[i - 1] || {}).w || '')) { seatTo([o], 1); i += 2; } else i++; continue; }
    const od = ordOf(w); if (od) { seatTo([od], 1); i++; continue; }
    // "1 и 3 по мохито", "первому и 2"
    if (numOf(w) && nx.w === 'и' && n2.w && numOf(n2.w) && (T[i + 3] || {}).w === 'по') { seatTo([numOf(w), numOf(n2.w)]); i += 4; continue; }
    // аллергия: «у второго аллергия на орехи и молоко», «аллергия на рыбу у третьего»
    if (/^аллерги/.test(w)) {
      const what = []; let j = i + 1; if ((T[j] || {}).w === 'на') j++;
      while (T[j] && T[j].w && !ordOf(T[j].w)) { const x = T[j].w, k = ALW.find(a => a[0].test(x)); if (k) what.push(k[1]); else if (!what.length && !T[j].stop) what.push(x); else if (x !== 'и' || !ALW.some(a => a[0].test((T[j + 1] || {}).w || ''))) break; j++; }
      let s = cur; const u = T[j] || {}, g = T[j + 1] || {}, g2 = T[j + 2] || {};
      if (u.w === 'у' && g.w && ordOf(g.w)) { s = [ordOf(g.w)]; j += 2; } else if (u.w === 'у' && /^гост/.test(g.w || '') && g2.w && (numOf(g2.w) || ordOf(g2.w))) { s = [numOf(g2.w) || ordOf(g2.w)]; j += 3; }
      (Array.isArray(s) ? s : [s === 'each' ? 0 : s]).forEach(n => R.al.push({ seat: n, what: what.join(', ') || 'уточнить' })); fresh = false; i = j; continue; }
    // «второй то же самое»
    if ((w === 'то' && nx.w === 'же') || (/^(тоже|также|так)$/.test(w) && nx.w === 'самое')) {
      flush(); const p = [...R.lines].reverse().find(l => l.seats !== cur), c = p ? R.lines.filter(l => l.seats === p.seats) : [];
      if (c.length) { c.forEach(l => R.lines.push({ ...l, seats: cur, q: 1 })); last = R.lines.at(-1); clause = null; fresh = false; i += w === 'то' && n2.w === 'самое' ? 3 : 2; continue; } }
    // комментарий
    if (/^(лимон(ом|чиком)|льдом)$/.test(w) && /^со?$/.test((T[i - 1] || {}).w || '') && (clause || last) && !bestItem(T, i, ix)) { addNote(w === 'льдом' ? 'со льдом' : 'с лимоном'); i++; continue; }
    if (/^(без|безо|не)$/.test(w) && nx.w && !(clause && clause.cands[0].opt && clause.o == null && bestLabel(T, i, OPTS[clause.cands[0].opt].l, ix)) && !(clause && clause.v == null && clause.cands[0].vs.length > 1 && bestLabel(T, i, clause.cands[0].vs.map(v => v[0]), ix))) {
      addNote(w + ' ' + nx.w); i += 2; continue; }
    if (/^(отдельн|побольше|поменьше|поостр|неостр|остр(о|ый|ое|ее)$|горяч(ее|ий)$)/.test(w)) {
      const hit = bestItem(T, i, ix);
      if (!hit) { addNote(w); i++; continue; }
    }
    // позиция или уточнение к предыдущей
    const hit = t.stop && w !== 'соус' ? null : bestItem(T, i, ix);
    if (clause && clause.cands.length === 1) {
      const it = clause.cands[0];
      if (it.vs.length > 1 && clause.v == null) { const m = bestLabel(T, i, it.vs.map(v => v[0]), ix); if (m && (!hit || hit.len <= m.len)) { clause.v = m.li; i = m.n; continue; } }
      if (it.opt && clause.o == null) { const j = w === 'соус' ? i + 1 : i, m = bestLabel(T, j, OPTS[it.opt].l, ix); if (m && (!hit || hit.len <= m.len + (j - i))) { clause.o = OPTS[it.opt].l[m.li]; i = m.n; continue; } }
    }
    if (hit) {
      // «стейк филе миньон»: общее слово и сразу точное название
      if (clause && clause.cands.length > 1 && hit.hits.every(h => clause.cands.includes(h.it)) && hit.hits.length < clause.cands.length) { const p = R.lines.pop(); if (!qty && p.q) qty = p.qty; }
      last = clause = { seats: cur, qty: qty || 1, q: qty ? 1 : 0, cands: hit.hits.map(h => h.it), v: null, o: hit.hits.length === 1 ? hit.hits[0].o || null : null, note };
      if (last.q && pcs(last, last.qty)) { last.qty = 1; last.q = 0; } if (size) setSize(last, size); size = null;
      qty = 0; note = ''; fresh = false; R.lines.push(last); i = hit.n; continue;
    }
    const n = numOf(w); if (n && clause && pcs(clause, n)) { i++; continue; } if (n) { flush(); qty = n; i++; continue; }
    if (!t.stop && w.length > 1) R.unknown.push(w);
    i++;
  }
  flush();
  R.lines.forEach(l => { if (l.v == null) l.v = l.cands[0].vs.length < 2 ? 0 : null; });
  return R;
}
if (typeof module !== 'undefined') module.exports = { parseMenu, buildIndex, parseOrder, words, key };
