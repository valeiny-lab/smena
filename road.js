// Дорога официанта: вид разделов, пожелания, что спросить, что предложить, как зачитать. Без экрана, чтобы проверять тестами.
const CATS = [ // [раздел, фигурка в food.webp, цвет]
  [/кран/i, 0, '#8f5c00'], [/бут|сидр/i, 1, '#1f6b3a'], [/коктейл/i, 2, '#b3401f'], [/без ?алк/i, 3, '#1d5c8f'], [/горячее/i, 4, '#6b4330'], [/милкш/i, 5, '#a83268'],
  [/закуск/i, 6, '#a04c08'], [/компани/i, 7, '#704418'], [/салат|суп/i, 8, '#2c7029'], [/бургер/i, 9, '#a32a2a'], [/пицц/i, 10, '#b0361a'], [/паст/i, 11, '#7d5f00'],
  [/основн/i, 12, '#5b2b4f'], [/гарнир|соус/i, 13, '#a82834'], [/десерт/i, 14, '#8e3b73'], [/завтрак/i, 15, '#24666e'],
];
const look = cat => { const c = CATS.find(x => x[0].test(cat)); return c ? { i: c[1], k: c[2] } : { i: -1, k: '#5346a5' }; };

// Пожелания: по-русски → по-английски (для зачитывания)
const ING = { 'лук':['лука','onion'],'красный лук':['красного лука','red onion'],'зелёный лук':['зелёного лука','green onion'],'карамелизованный лук':['карамелизованного лука','caramelized onion'],'огурчики':['огурчиков','pickles'],'солёный огурец':['солёного огурца','pickles'],'огурец':['огурца','cucumber'],'кетчуп':['кетчупа','ketchup'],'чеддер':['чеддера','cheddar'],'салат':['салата','lettuce'],'бекон':['бекона','bacon'],'яйцо':['яйца','egg'],'томат':['томата','tomato'],'томаты':['томатов','tomatoes'],'дижонез':['дижонеза','dijonnaise'],'чесночный майонез':['чесночного майонеза','garlic mayo'],'соус BBQ':['соуса BBQ','BBQ sauce'],'сладкий соус BBQ':['соуса BBQ','BBQ sauce'],'гавайский соус':['гавайского соуса','hawaiian sauce'],'моцарелла':['моцареллы','mozzarella'],'креветки':['креветок','shrimp'],'ананас':['ананаса','pineapple'],'ананас гриль':['ананаса','pineapple'],'халапеньо':['халапеньо','jalapeno'],'артишок':['артишока','artichoke'],'артишоки':['артишоков','artichokes'],'базилик':['базилика','basil'],'орегано':['орегано','oregano'],'грибы':['грибов','mushrooms'],'фасоль':['фасоли','beans'],'ветчина':['ветчины','ham'],'болгарский перец':['болгарского перца','bell pepper'],'голубой сыр':['голубого сыра','blue cheese'],'пармезан':['пармезана','parmesan'],'руккола':['рукколы','arugula'],'кровяная колбаса':['кровяной колбасы','blood sausage'],'пепперони':['пепперони','pepperoni'],'оливки':['оливок','olives'],'курица':['курицы','chicken'],'мята':['мяты','mint'],'сахар':['сахара','sugar'],'сахарный сироп':['сиропа','syrup'],'клубника':['клубники','strawberry'],'мёд':['мёда','honey'],'авокадо':['авокадо','avocado'],'чеснок':['чеснока','garlic'],'сыр':['сыра','cheese'],'соус':['соуса','sauce'],'лёд':['льда','ice'],'лимон':['лимона','lemon'],'картошка фри':['картошки фри','fries'] };
const HOW = { 'с лимоном':'with lemon','с лимоном и льдом':'with lemon and ice','со льдом':'with ice','больше льда':'extra ice','с соломинкой':'with a straw','больше соуса':'extra sauce','больше сыра':'extra cheese','поострее':'spicier','не острое':'not spicy','соус отдельно':'sauce on the side','хорошо прожарить':'well done','разрезать пополам':'cut in half','принести первым':'bring first','вместе со всеми':'together with the others','с собой':'to go','комнатной температуры':'room temperature','всё сразу':'everything together','напитки сразу':'drinks first','есть аллергия':'allergy','ребёнок':'child','вегетарианец':'vegetarian' };
const NOTE_EN = { ...HOW }; Object.values(ING).forEach(([g, e]) => NOTE_EN['без ' + g] = 'no ' + e);
const noteEn = s => s.split(', ').map(x => NOTE_EN[x] || x).join(', ');
function wishes(it, st) {
  const d = (it?.desc || '').split(/Аллерг|С картошкой|подаётся/)[0].replace(/\.\s*$/, '').split(',').map(x => x.trim()).filter(x => ING[x]);
  const base = st === 'b' ? ['лёд', 'лимон', 'сахар'] : ['лук', 'соус', 'сыр', 'чеснок'];
  const no = [...d, ...base.filter(x => !d.some(y => y === x || y.endsWith(' ' + x) || y.startsWith(x + ' ')))];
  return { no: [...new Set(no.map(x => 'без ' + ING[x][0]))].slice(0, 12),
    add: st === 'b' ? ['с лимоном', 'больше льда', 'с соломинкой'] : ['больше соуса', 'больше сыра', 'поострее'],
    how: st === 'b' ? ['комнатной температуры', 'принести первым', 'с собой'] : ['соус отдельно', 'не острое', 'хорошо прожарить', 'разрезать пополам', 'принести первым', 'вместе со всеми', 'с собой'] };
}

// Как назвать позицию гостю
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const ruOf = o => (SYN[o] || o).split(',')[0];
function sayName(l, BY, lang) {
  if (lang === 'en') return l.n;
  if (lang === 'lv') return l.o && ['soda', 'pepsi', 'fever'].includes(l.opt) ? l.o : NAME_LV[l.n] || HOUSE_LV[l.n] || l.n;
  const it = BY[l.it]; if (!it) return cap(l.ru || l.n);
  if (l.o && ['soda', 'pepsi', 'fever'].includes(l.opt)) return cap(ruOf(l.o));
  const a0 = (it.al[0] || '').split('>')[0], pre = (w, s) => s.includes(w) ? s : w + ' ' + s;
  if (/^Пиво/.test(it.cat) || !it.ru) return cap(a0 || it.n);
  if (/Пицц/.test(it.cat)) return cap(pre('пицц', it.ru) === it.ru ? it.ru : 'пицца ' + it.ru);
  if (/бургер/i.test(it.cat) && /burger/i.test(it.n)) return cap(pre('бургер', it.ru));
  if (/Милкш/.test(it.cat)) return cap('милкшейк ' + it.ru);
  if (/соус/i.test(it.cat) && it.vs[0][1] <= 300) return cap('соус ' + it.ru.split(',')[0]);
  const h = it.ru.split(',')[0], dup = Object.values(BY).some(x => x !== it && x.ru.split(',')[0] === h);
  return cap(dup ? it.ru : h);
}
function sayMore(l, lang) {
  if (lang === 'lv') return [l.v && (/^\d/.test(l.v) ? l.v + ' l' : OPT_LV[l.v] || l.v), l.o && !['soda', 'pepsi', 'fever'].includes(l.opt) && (l.opt === 'sauce' ? 'mērce: ' : '') + (OPT_LV[l.o] || l.o), l.note && noteLv(l.note)].filter(Boolean).join(', ');
  const en = lang === 'en', v = l.v && (/^\d/.test(l.v) ? l.v + (en ? ' l' : ' л') : en ? l.v : ruOf(l.v));
  const o = l.o && !(!en && ['soda', 'pepsi', 'fever'].includes(l.opt)) && (en ? (l.opt === 'sauce' ? 'sauce: ' : '') + l.o : (l.opt === 'sauce' ? 'соус: ' : l.opt === 'cook' ? 'прожарка: ' : '') + ruOf(l.o));
  return [v, o, l.note && (en ? noteEn(l.note) : l.note)].filter(Boolean).join(', ');
}

// Очередь вопросов: сначала обязательное, потом соусы, потом не больше одного предложения на гостя
const HOUSE = { balsam: { n: 'Riga Black Balsam Currant, shot', ru: 'шот рижского смородинового бальзама' }, dbl: { n: 'Extra shot (double)', ru: 'двойной шот' } };
const HOUSE_LV = { 'Riga Black Balsam Currant, shot': 'Rīgas upeņu balzama šots', 'Extra shot (double)': 'Dubultais šots' };
const nutKey = (l, g, n) => 'n' + l.id + ':' + g.join() + n[0];
function queue(t, BY, stop = {}) {
  const Q = [], isNew = t.lines.filter(l => l.st === 'new'), cat = l => BY[l.it]?.cat || '';
  const push = q => { if (!t.asked[q.key]) Q.push(q); };
  const nuts = () => t.lines.filter(l => l.st !== 'done').forEach(l => { const n = nutsOf(BY[l.it] || { n: l.n, ru: l.ru, desc: '' }, l.o), g = n ? nutGuests(t, l.seat) : []; if (g.length) push({ key: nutKey(l, g, n), kind: 'nut', seat: l.seat, line: l.id, nut: n, g }); });
  const algs = () => { for (let s = 1; s <= t.n; s++) { const a = otherAl(t.al[s]), L = a.length && !t.off?.[s] ? t.lines.filter(l => l.st !== 'done' && (l.seat === s || !l.seat) && (l.k === 'k' || /коктейл|милкш|горячее/i.test(cat(l)))) : []; if (L.length) push({ key: 'g' + s + a.join() + L.map(l => l.id).join(), kind: 'alg', seat: s, al: a, ids: L.map(l => l.id) }); } };
  if (!isNew.length) { nuts(); algs(); return Q; }
  const find = (...n) => n.map(x => Object.values(BY).find(i => i.n === x)).filter(i => i && !stop[i.id]).map(i => ({ t: 'item', id: i.id }));
  push({ key: 'all', kind: 'all', seat: 0, ru: 'Есть аллергии или особые пожелания?', en: 'Any allergies or special requests?', lv: 'Vai ir alerģijas vai īpašas vēlmes?' });
  nuts(); algs();
  isNew.filter(l => l.opt && !l.o).forEach(l => {
    const r = sayName(l, BY, 'ru').toLowerCase();
    push({ key: 'o' + l.id, kind: 'opt', seat: l.seat, line: l.id, ...(l.opt === 'sauce' ? { ru: `Какой соус к «${r}»?`, en: `Which sauce with the ${l.n}?`, lv: `${sayName(l, BY, 'lv')}: kādu mērci vēlaties?` } : l.opt === 'cook' ? { ru: 'Как прожарить стейк?', en: 'How would you like your steak cooked?', lv: 'Kā pagatavot jūsu steiku?' } : { ru: `${cap(r)}: что выбираете?`, en: `${l.n}: which one would you like?`, lv: `${NAME_LV[l.n] || l.n}: ko izvēlaties?` }) });
  });
  const offers = [];
  for (let s = 0; s <= t.n; s++) {
    const N = isNew.filter(l => l.seat === s), all = t.lines.filter(l => l.seat === s); if (!N.length) continue;
    const has = (L, r) => L.find(l => r.test(cat(l))), sauced = all.some(l => /соус/i.test(cat(l)) && l.p <= 300);
    const steak = N.find(l => l.opt === 'cook'), bur = has(N, /бургер/i), piz = has(N, /пицц/i), fry = N.find(l => /Fries$|Fish and Chips/.test(l.n));
    if (!sauced) {
      const c = steak ? find('Peppercorn Sauce', 'Demi Glace Sauce', 'Chimichuri Sauce', 'Cheese sauce') : bur || fry ? find('Cheese sauce', 'Garlic sauce', 'Ketchup', 'BBQ sauce') : piz ? find('Garlic sauce', 'Sweet Chili', 'BBQ sauce') : [];
      if (c.length) push({ key: 's' + s + (steak || bur || fry || piz).id, kind: 'offer', sauce: 1, seat: s, line: (steak || bur || fry || piz).id, c, ...(steak ? { ru: 'Какой соус к стейку?', en: 'Which sauce with your steak?', lv: 'Kādu mērci pie steika?' } : piz ? { ru: 'Соус к пицце? Чесночный отлично подходит.', en: 'A dip for the pizza? Garlic goes really well.', lv: 'Vai pie picas vēlaties mērci? Ķiploku ļoti labi piestāv.' } : { ru: 'Какой соус к картошке?', en: 'Which dip for your fries?', lv: 'Kādu mērci pie kartupeļiem?' }) });
    }
    const alc = all.filter(l => /Пиво кран|коктейл|^T?7? ?Пиво/i.test(cat(l)) && !/Non Alc/.test(l.n)).reduce((a, l) => a + l.q, 0);
    const cola = N.find(l => l.opt === 'pepsi'), mix = has(N, /коктейл/i), small = N.find(l => /кран/i.test(cat(l)) && l.v === '0,3'), hot = has(N, /горячее/i);
    const food = N.find(l => l.k === 'k' && !/десерт|соус/i.test(cat(l))), drink = all.some(l => l.k === 'b');
    let o = null;
    if (cola && !/лимон/.test(cola.note)) push({ key: 'l' + cola.id, kind: 'offer', seat: s, line: cola.id, c: [{ t: 'note', v: 'с лимоном и льдом' }, { t: 'note', v: 'с лимоном' }], ru: 'Колу с лимоном и льдом?', en: 'Lemon and ice in your cola?', lv: 'Kolu ar citronu un ledu?' });
    if (cola && alc < 3) o = { line: cola.id, c: [{ t: 'house', id: 'balsam' }], ru: 'А в колу рижского смородинового бальзама? Местная классика.', en: 'How about Riga blackcurrant balsam in that cola? A local classic.', lv: 'Varbūt kolai pievienot Rīgas upeņu balzamu? Vietējā klasika.', adult: 1 };
    else if (mix && alc < 3) o = { line: mix.id, c: [{ t: 'house', id: 'dbl' }], ru: 'Праздник же! Сделать двойной?', en: 'It is a party! Shall we make it a double?', lv: 'Svētki taču! Varbūt dubulto?', adult: 1 };
    else if (small && alc < 3) o = { line: small.id, c: [{ t: 'var', v: '0,5' }], ru: 'Может, сразу большое, 0,5?', en: 'Go for the large one, 0.5?', lv: 'Varbūt uzreiz lielo, 0,5?', adult: 1 };
    else if (steak && !all.some(l => /гарнир/i.test(cat(l)) && l.p > 300)) o = { line: steak.id, c: find('French Fries', 'Grilled Vegetables', 'Mashed Potatoes', 'Sweet Potatoes'), ru: 'Что на гарнир к стейку?', en: 'Which side with your steak?', lv: 'Kādas piedevas pie steika?' };
    else if (hot && !has(all, /десерт/i)) o = { line: hot.id, c: find('New York Cheesecake', 'Chocolate Fondant', 'Napoleon Cake', 'Cheesecake with Caramel'), ru: 'К горячему чизкейк или фондан?', en: 'A cheesecake or a fondant with that?', lv: 'Varbūt pie tā siera kūku vai fondānu?' };
    else if (food && !drink && s) o = { line: food.id, c: [{ t: 'go' }], ru: 'Что будете пить?', en: 'What would you like to drink?', lv: 'Ko vēlaties dzert?' };
    if (o && o.c.length) offers.push({ key: 'u' + s + o.line, kind: 'offer', seat: s, ...o });
  }
  const beers = isNew.filter(l => /кран/i.test(cat(l))).reduce((a, l) => a + l.q, 0);
  if (beers >= 2 && !t.lines.some(l => /закуск|компани/i.test(cat(l)))) { const c = find('Beer Plate', 'Onion Rings', 'Nachos', 'BBQ Chicken Wings'); if (c.length) offers.push({ key: 'ubeer', kind: 'offer', seat: 0, c, ru: 'К пиву закуску на всех? Есть пивная тарелка.', en: 'Something to share with the beer? We have a beer plate.', lv: 'Varbūt pie alus kādu uzkodu visiem? Mums ir alus uzkodu plate.' }); }
  const kid = s => /реб[её]н|дет/i.test((t.wish[s] || '') + (t.tags[s] || ''));
  offers.filter(o => !(o.adult && kid(o.seat))).forEach(push);
  // Стол обходим один раз: сначала общее и аллергии, потом гость за гостем, общие блюда в конце
  const rank = q => q.kind === 'all' ? -2 : q.kind === 'nut' || q.kind === 'alg' ? -1 : q.seat || 99;
  return Q.map((q, i) => [q, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
}
// Чай за смену: наличные и карта отдельно. Смена меняется в 6 утра, а не в полночь. tip: undefined = не записали, 0/0 = не оставили.
const shiftOf = at => new Date(at - 6 * 36e5).toDateString();
function tipSum(open, closed, now) {
  const r = { c: 0, k: 0, yes: 0, no: 0 }, add = t => { if (!t.tip) return; r.c += t.tip.c; r.k += t.tip.k; t.tip.c + t.tip.k ? r.yes++ : r.no++; };
  Object.values(open).forEach(add); closed.filter(x => shiftOf(x.at) === shiftOf(now)).forEach(x => add(x.t));
  return { ...r, all: r.c + r.k };
}
if (typeof module !== 'undefined') module.exports = { tipSum, look, wishes, sayName, sayMore, queue, nutKey, noteEn, HOUSE, ING, NOTE_EN, CATS };
