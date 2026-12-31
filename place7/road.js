// Дорога официанта: вид разделов, пожелания, что спросить, что предложить, как зачитать. Без экрана, чтобы проверять тестами.
const CATS = [ // [раздел, фигурка в food.webp, цвет]
  [/кран/i, 0, '#8f5c00'], [/бут|сидр/i, 1, '#1f6b3a'], [/вино|просекко/i, 2, '#8a1f45'], [/коктейл/i, 2, '#b3401f'], [/виски|коньяк/i, 1, '#7a4a16'], [/водка|джин/i, 1, '#3f5f7a'], [/бальзам|лик[её]р/i, 1, '#4a3560'],
  [/без ?алк/i, 3, '#1d5c8f'], [/кофе|чай/i, 4, '#6b4330'], [/закуск/i, 6, '#a04c08'], [/салат|суп/i, 8, '#2c7029'], [/бургер/i, 9, '#a32a2a'], [/пицц/i, 10, '#b0361a'], [/паст/i, 11, '#7d5f00'], [/добавк/i, 9, '#5d4a1f'],
  [/основн/i, 12, '#5b2b4f'], [/гарнир|соус/i, 13, '#a82834'], [/десерт/i, 14, '#8e3b73'], [/завтрак/i, 15, '#24666e'],
];
const look = cat => { const c = CATS.find(x => x[0].test(cat)); return c ? { i: c[1], k: c[2] } : { i: -1, k: '#5346a5' }; };

// Пожелания: по-русски → по-английски (для зачитывания)
const ING = { 'лук':['лука','onion'],'красный лук':['красного лука','red onion'],'зелёный лук':['зелёного лука','green onion'],'карамелизованный лук':['карамелизованного лука','caramelized onion'],'огурчики':['огурчиков','pickles'],'солёный огурец':['солёного огурца','pickles'],'огурец':['огурца','cucumber'],'кетчуп':['кетчупа','ketchup'],'чеддер':['чеддера','cheddar'],'салат':['салата','lettuce'],'бекон':['бекона','bacon'],'яйцо':['яйца','egg'],'томат':['томата','tomato'],'томаты':['томатов','tomatoes'],'дижонез':['дижонеза','dijonnaise'],'чесночный майонез':['чесночного майонеза','garlic mayo'],'соус BBQ':['соуса BBQ','BBQ sauce'],'сладкий соус BBQ':['соуса BBQ','BBQ sauce'],'гавайский соус':['гавайского соуса','hawaiian sauce'],'моцарелла':['моцареллы','mozzarella'],'креветки':['креветок','shrimp'],'ананас':['ананаса','pineapple'],'ананас гриль':['ананаса','pineapple'],'халапеньо':['халапеньо','jalapeno'],'артишок':['артишока','artichoke'],'артишоки':['артишоков','artichokes'],'базилик':['базилика','basil'],'орегано':['орегано','oregano'],'грибы':['грибов','mushrooms'],'фасоль':['фасоли','beans'],'ветчина':['ветчины','ham'],'болгарский перец':['болгарского перца','bell pepper'],'голубой сыр':['голубого сыра','blue cheese'],'пармезан':['пармезана','parmesan'],'руккола':['рукколы','arugula'],'кровяная колбаса':['кровяной колбасы','blood sausage'],'пепперони':['пепперони','pepperoni'],'оливки':['оливок','olives'],'курица':['курицы','chicken'],'мята':['мяты','mint'],'сахар':['сахара','sugar'],'сахарный сироп':['сиропа','syrup'],'клубника':['клубники','strawberry'],'мёд':['мёда','honey'],'авокадо':['авокадо','avocado'],'чеснок':['чеснока','garlic'],'сыр':['сыра','cheese'],'соус':['соуса','sauce'],'лёд':['льда','ice'],'лимон':['лимона','lemon'],'картошка фри':['картошки фри','fries'],'хрустящий лук':['хрустящего лука','crispy onions'],'луковые кольца':['луковых колец','onion rings'],'жареное яйцо':['яйца','egg'],'варёное яйцо':['яйца','egg'],'огуречно-горчичный соус':['огуречно-горчичного соуса','cucumber-mustard sauce'],'огуречный соус':['огуречного соуса','cucumber sauce'],'гуакамоле':['гуакамоле','guacamole'],'песто':['песто','pesto'],'твёрдый сыр':['твёрдого сыра','hard cheese'],'фета':['феты','feta'],'изюм':['изюма','raisins'],'сельдерей':['сельдерея','celery'],'миндаль':['миндаля','almonds'],'фундук':['фундука','hazelnuts'],'кедровые орехи':['кедровых орехов','pine nuts'],'сухарики':['сухариков','croutons'],'укропный соус':['укропного соуса','dill sauce'],'соус дзадзики':['соуса дзадзики','tzatziki'],'сырно-чесночный соус':['сырно-чесночного соуса','cheese & garlic sauce'],'коктейльный соус':['коктейльного соуса','cocktail sauce'],'соус сладкий чили':['сладкого чили','sweet chilli'],'лосось':['лосося','salmon'],'томатный соус':['томатного соуса','tomato sauce'],'трюфельный соус':['трюфельного соуса','truffle sauce'],'вяленые томаты':['вяленых томатов','sun-dried tomatoes'],'шоколадный соус':['шоколадного соуса','chocolate sauce'],'соус манго':['соуса манго','mango sauce'],'джем':['джема','jam'],'капустный салат':['капустного салата','coleslaw'],'чиабатта':['чиабатты','ciabatta'],'сливки':['сливок','cream'],'тост':['тоста','toast'] };
const HOW = { 'в коктейль':'in the cocktail','в колу':'in the cola','двойной в один бокал':'double, in one glass','с лимоном':'with lemon','с лимоном и льдом':'with lemon and ice','со льдом':'with ice','больше льда':'extra ice','с соломинкой':'with a straw','больше соуса':'extra sauce','больше сыра':'extra cheese','поострее':'spicier','не острое':'not spicy','соус отдельно':'sauce on the side','хорошо прожарить':'well done','разрезать пополам':'cut in half','принести первым':'bring first','вместе со всеми':'together with the others','с собой':'to go','комнатной температуры':'room temperature','всё сразу':'everything together','напитки сразу':'drinks first','есть аллергия':'allergy','ребёнок':'child','вегетарианец':'vegetarian' };
const NOTE_EN = { ...HOW }; Object.values(ING).forEach(([g, e]) => NOTE_EN['без ' + g] = 'no ' + e);
const noteEn = s => s.split(', ').map(x => NOTE_EN[x] || x).join(', ');
function wishes(it, st) {
  const d = (it?.desc || '').split(/Аллерг|С картошкой|подаётся/)[0].replace(/\.\s*$/, '').split(',').map(x => x.trim()).filter(x => ING[x]);
  if (/капустным салатом/.test(it?.desc || '')) d.push('капустный салат', 'картошка фри');
  const base = st === 'b' ? ['лёд', 'лимон', 'сахар'] : ['лук', 'соус', 'сыр', 'чеснок'];
  const no = [...d, ...base.filter(x => !d.some(y => y === x || y.endsWith(' ' + x) || y.startsWith(x + ' ')))];
  return { no: [...new Set(no.map(x => 'без ' + ING[x][0]))].slice(0, 16),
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
  if (/^(Пиво|Виски|Водка|Бальзам)/.test(it.cat) || !it.ru) return cap(a0 || it.n);
  if (/Пицц/.test(it.cat)) return cap(pre('пицц', it.ru) === it.ru ? it.ru : 'пицца ' + it.ru);
  if (/бургер/i.test(it.cat) && /burger/i.test(it.n)) return cap(pre('бургер', it.ru));
  if (/соус/i.test(it.cat) && it.vs[0][1] < 400) return cap('соус ' + it.ru.split(',')[0]);
  const h = it.ru.split(',')[0], dup = Object.values(BY).some(x => x !== it && x.ru.split(',')[0] === h);
  return cap(dup ? it.ru : h);
}
function sayMore(l, lang) {
  const cnt = /^[\d,]+ (pcs|kg)$/.test(l.v || '') && (lang === 'en' ? l.v : l.v.replace('pcs', lang === 'lv' ? 'gab.' : 'шт.').replace('kg', lang === 'lv' ? 'kg' : 'кг'));
  if (lang === 'lv') return [cnt || l.v && (/^\d/.test(l.v) ? l.v + ' l' : OPT_LV[l.v] || l.v), l.o && !['soda', 'pepsi', 'fever'].includes(l.opt) && (l.opt === 'sauce' ? 'mērce: ' : '') + (OPT_LV[l.o] || l.o), l.note && noteLv(l.note)].filter(Boolean).join(', ');
  const en = lang === 'en', v = cnt || l.v && (/^\d/.test(l.v) ? l.v + (en ? ' l' : ' л') : en ? l.v : ruOf(l.v));
  const o = l.o && !(!en && ['soda', 'pepsi', 'fever'].includes(l.opt)) && (en ? (l.opt === 'sauce' ? 'sauce: ' : '') + l.o : (l.opt === 'sauce' ? 'соус: ' : l.opt === 'cook' ? 'прожарка: ' : '') + ruOf(l.o));
  return [v, o, l.note && (en ? noteEn(l.note) : l.note)].filter(Boolean).join(', ');
}

// Очередь вопросов: сначала обязательное, потом соусы, потом не больше одного предложения на гостя
const HOUSE = {}; // позиции не из меню, цену которых вписывают вручную; сейчас таких нет
// Двойной коктейль = обычный + шот его основного алкоголя. У шприцев и лонг-айленда одного основного нет, их не удваиваем.
const VODKA = ['Finlandia', 'Smirnoff Red'], GIN = ["Gordon's London Dry Gin", 'Bulldog London Dry Gin'], RUM = ['Havana Club 3YO', 'Havana Club Especial'], TEQ = ['Jose Cuervo Especial Silver', 'Jose Cuervo Especial Gold'], WHI = ["Jack Daniel's", 'Jameson', 'Bushmills Original'];
const BASE = { Manhattan: WHI, 'Old Fashioned': WHI, 'Whiskey Sour': WHI, Negroni: GIN, 'Gin Fizz': GIN, 'Gin Sour': GIN, Margarita: TEQ, 'Bloody Mary': VODKA, 'Pornstar Martini': VODKA, 'Espresso Martini': VODKA, 'Mai Tai': RUM, Mojito: RUM, 'Strawberry Mojito': RUM };
const HOUSE_LV = { 'Riga Black Balsam Currant, shot': 'Rīgas upeņu balzama šots', 'Extra shot (double)': 'Dubultais šots' };
const nutKey = (l, g, n) => 'n' + l.id + ':' + g.join() + n[0];
function queue(t, BY, stop = {}) {
  const Q = [], isNew = t.lines.filter(l => l.st === 'new'), cat = l => BY[l.it]?.cat || '';
  const push = q => { if (!t.asked[q.key]) Q.push(q); };
  const nuts = () => t.lines.filter(l => l.st !== 'done').forEach(l => { const n = nutsOf(BY[l.it] || { n: l.n, ru: l.ru, desc: '' }, l.o), g = n ? nutGuests(t, l.seat) : []; if (g.length) push({ key: nutKey(l, g, n), kind: 'nut', seat: l.seat, line: l.id, nut: n, g }); });
  const algs = () => { for (let s = 1; s <= t.n; s++) { const a = otherAl(t.al[s]), L = a.length && !t.off?.[s] ? t.lines.filter(l => l.st !== 'done' && (l.seat === s || !l.seat) && (l.k === 'k' || /коктейл|кофе|лик[её]р/i.test(cat(l)))) : []; if (L.length) push({ key: 'g' + s + a.join() + L.map(l => l.id).join(), kind: 'alg', seat: s, al: a, ids: L.map(l => l.id) }); } };
  if (!isNew.length) { nuts(); algs(); return Q; }
  const find = (...n) => n.map(x => Object.values(BY).find(i => i.n === x)).filter(i => i && !stop[i.id]).map(i => ({ t: 'item', id: i.id }));
  push({ key: 'all', kind: 'all', seat: 0, ru: 'Есть аллергии или особые пожелания?', en: 'Any allergies or special requests?', lv: 'Vai ir alerģijas vai īpašas vēlmes?' });
  nuts(); algs();
  isNew.filter(l => l.opt && !l.o).forEach(l => {
    const r = sayName(l, BY, 'ru').toLowerCase();
    push({ key: 'o' + l.id, kind: 'opt', seat: l.seat, line: l.id, ...(l.opt === 'sauce' ? { ru: `Какой соус к «${r}»?`, en: `Which sauce with the ${l.n}?`, lv: `${sayName(l, BY, 'lv')}: kādu mērci vēlaties?` } : l.opt === 'cook' ? { ru: 'Как прожарить стейк?', en: 'How would you like your steak cooked?', lv: 'Kā pagatavot jūsu steiku?' } : { ru: `${cap(r)}: что выбираете?`, en: `${l.n}: which one would you like?`, lv: `${NAME_LV[l.n] || l.n}: ko izvēlaties?` }) });
  });
  const offers = [], isDrink = l => /пиво|вино|коктейл|виски|водка|бальзам/i.test(cat(l)) && l.n !== 'Carlsberg Organic' || /^(Mulled Wine|Irish Coffee)$/.test(l.n);
  for (let s = 0; s <= t.n; s++) {
    const N = isNew.filter(l => l.seat === s), all = t.lines.filter(l => l.seat === s); if (!N.length) continue;
    const has = (L, r) => L.find(l => r.test(cat(l))), sauced = all.some(l => /соус/i.test(cat(l)) && l.p < 400);
    const steak = N.find(l => l.opt === 'cook'), bur = has(N, /бургер/i), piz = has(N, /пицц/i), fry = N.find(l => /^(French Fries|Sweet Potatoes|Sweet Potato Fries)$/.test(l.n));
    // В одном меню картошка входит в бургер, в другом нет: тогда предлагаем её, а не соус к ней
    const dry = bur && !/картошкой фри/.test(BY[bur.it]?.desc || ''), side = all.some(l => /гарнир/i.test(cat(l)) && l.p > 400);
    // Соусы платные и в меню отдельной строкой: бургер и стейк уже со своим соусом, поэтому это предложение, а не вопрос
    if (!sauced) {
      const c = steak ? find('Truffle Sauce', 'Cheese & Garlic Sauce', 'Homemade Bourbon BBQ Sauce', 'Homemade BBQ Sauce') : bur && !dry || fry ? find('Cheese & Garlic Sauce', 'Truffle Sauce', 'Homemade Bourbon BBQ Sauce', 'Homemade BBQ Sauce', 'Sweet Chilli Sauce') : piz ? find('Cheese & Garlic Sauce', 'Sweet Chilli Sauce', 'Truffle Sauce') : [];
      if (c.length) push({ key: 's' + s + (steak || bur || fry || piz).id, kind: 'offer', sauce: 1, seat: s, line: (steak || bur || fry || piz).id, c, ...(steak ? { ru: 'Добавить к стейку трюфельный соус?', en: 'Some truffle sauce with your steak?', lv: 'Vai pie steika vēlaties trifeļu mērci?' } : piz ? { ru: 'Соус к пицце? Сырно-чесночный отлично подходит.', en: 'A dip for the pizza? Cheese and garlic goes really well.', lv: 'Vai pie picas vēlaties mērci? Siera un ķiploku ļoti labi piestāv.' } : { ru: 'Какой соус к картошке?', en: 'Which dip for your fries?', lv: 'Kādu mērci pie kartupeļiem?' }) });
    }
    const alc = all.filter(isDrink).reduce((a, l) => a + l.q * (l.v === 'Bottle' ? 5 : 1), 0);
    const cola = N.find(l => /^Coca/.test(l.n)), mix = N.find(l => BASE[l.n] && find(...BASE[l.n]).length), small = N.find(l => /кран/i.test(cat(l)) && l.v === '0,33'), hot = has(N, /кофе/i), shot = N.find(l => /виски|водка/i.test(cat(l)) && l.q === 1 && !l.note);
    const food = N.find(l => l.k === 'k' && !/десерт|соус/i.test(cat(l))), drink = all.some(l => l.k === 'b'), chal = N.find(l => /^Pork (Chalagach|Tomahawk)$/.test(l.n));
    let o = null;
    if (dry && !side) push({ key: 'f' + s + bur.id, kind: 'offer', seat: s, line: bur.id, c: find('French Fries', 'Sweet Potato Fries', 'Grilled Vegetables'), ru: 'Картошку фри к бургеру?', en: 'Fries with your burger?', lv: 'Vai pie burgera vēlaties frī kartupeļus?' });
    if (cola && !/лимон/.test(cola.note)) push({ key: 'l' + cola.id, kind: 'offer', seat: s, line: cola.id, c: [{ t: 'note', v: 'с лимоном и льдом' }, { t: 'note', v: 'с лимоном' }], ru: 'Колу с лимоном и льдом?', en: 'Lemon and ice in your cola?', lv: 'Kolu ar citronu un ledu?' });
    if (cola && alc < 3 && !shot && find('Rīgas Balzams Upeņu').length) o = { line: cola.id, c: find('Rīgas Balzams Upeņu').map(c => ({ ...c, note: 'в колу' })), ru: 'А в колу рижского смородинового бальзама? Местная классика.', en: 'How about Riga blackcurrant balsam in that cola? A local classic.', lv: 'Varbūt kolai pievienot Rīgas upeņu balzamu? Vietējā klasika.', adult: 1 };
    else if (shot && alc < 3) o = { line: shot.id, c: [{ t: 'x2' }], ru: 'Праздник же! Сделать двойной?', en: 'It is a party! Shall we make it a double?', lv: 'Svētki taču! Varbūt dubulto?', adult: 1 };
    else if (mix && alc < 3) o = { line: mix.id, c: find(...BASE[mix.n]).slice(0, 1).map(c => ({ ...c, note: 'в коктейль', q: mix.q })), ru: 'Праздник же! Сделать двойной?', en: 'It is a party! Shall we make it a double?', lv: 'Svētki taču! Varbūt dubulto?', adult: 1 };
    else if (small && alc < 3) o = { line: small.id, c: [{ t: 'var', v: '0,5' }], ru: 'Может, сразу большое, 0,5?', en: 'Go for the large one, 0.5?', lv: 'Varbūt uzreiz lielo, 0,5?', adult: 1 };
    else if (chal && !side) o = { line: chal.id, c: find('French Fries', 'Grilled Vegetables', 'Mashed Potatoes', 'Sweet Potatoes', 'Sweet Potato Fries'), ...(/Tom/.test(chal.n) ? { ru: 'Что на гарнир к томагавку? С ним только салат.', en: 'Which side with the tomahawk? It comes with salad only.', lv: 'Kādas piedevas pie tomahauka? Klāt ir tikai salāti.' } : { ru: 'Что на гарнир к чалагачу? С ним только салат.', en: 'Which side with the chalagach? It comes with salad only.', lv: 'Kādas piedevas pie čalagača? Klāt ir tikai salāti.' }) };
    else if (steak && s && !all.some(isDrink)) o = { line: steak.id, c: find('Tenuta Castiglioni Chianti DOCG', 'Mascota Vineyards Opi Malbec', 'House Red wine'), ru: 'Бокал красного к стейку? Кьянти очень подойдёт.', en: 'A glass of red with your steak? The Chianti is a great match.', lv: 'Varbūt pie steika glāzi sarkanvīna? Kjanti ļoti labi piestāv.', adult: 1 };
    else if (hot && !has(all, /десерт/i)) o = { line: hot.id, c: find('Mascarpone Cheesecake', 'Apple Cake', 'Ice Cream Selection'), ru: 'К горячему чизкейк или яблочный пирог?', en: 'A cheesecake or an apple cake with that?', lv: 'Varbūt pie tā siera kūku vai ābolu kūku?' };
    else if (food && !drink && s) o = { line: food.id, c: [{ t: 'go' }], ru: 'Что будете пить?', en: 'What would you like to drink?', lv: 'Ko vēlaties dzert?' };
    if (o && o.c.length) offers.push({ key: 'u' + s + o.line, kind: 'offer', seat: s, ...o });
  }
  const beers = isNew.filter(l => /кран/i.test(cat(l))).reduce((a, l) => a + l.q, 0);
  if (beers >= 2 && !t.lines.some(l => /закуск/i.test(cat(l)))) { const c = find('Beer Platter for Two', 'Beer Snack Platter', 'Garlic Croutons', 'Onion Rings', 'Fried Sprats', 'Breaded Fried Sprats'); if (c.length) offers.push({ key: 'ubeer', kind: 'offer', seat: 0, c, ru: 'К пиву закуску на всех? Есть пивная тарелка.', en: 'Something to share with the beer? We have a beer platter.', lv: 'Varbūt pie alus kādu uzkodu visiem? Mums ir alus uzkodu plate.' }); }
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
