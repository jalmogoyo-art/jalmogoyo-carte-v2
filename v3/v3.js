/* JALMOGOYO – tablet menu, version 3.
 * Same content as v2: dishes, prices, translations and allergens come from ../js/menu-data.js
 * (single source of truth, shared with v2), lunch rules from ../js/schedule.js.
 * Only the presentation changes here. */
(function () {
  'use strict';

  var DATA = window.MENU_DATA;
  var APP = window.APP_VERSION || { build: 'dev' };
  var SCHED = window.MENU_SCHEDULE;
  var ONLINE = /^https?:/.test(location.protocol);
  var IDLE_SECONDS = 180;
  var UPDATE_CHECK_MINUTES = 5;
  var LANGS = ['fr', 'en', 'de', 'ko'];
  var LANG_SHORT = { fr: 'FR', en: 'EN', de: 'DE', ko: '한' };
  var BASE = '';

  /* ------------------------------------------------------------------ */
  /* Editorial choices of v3 (to confirm with the owner / sales data)   */
  /* ------------------------------------------------------------------ */
  // At most one "Signature" dish per category, shown first and larger.
  var SIGNATURE = ['bulgogi', 'dakgangjeong', 'samgyeopsal', 'bibimbap-beef', 'yukgaejang'];
  // Dishes shown in the big carousel of the home screen.
  var HERO = ['bbq-assortment', 'bulgogi', 'bibimbap-beef', 'fondue', 'dakgangjeong'];
  // Photo of each category tile on the home screen.
  var COVER = { suggestions: 'bbq-assortment', lunch: 'jeyuk-bokkeum', starters: 'haemul-pajeon', mains: 'bulgogi',
    bbq: 'samgyeopsal', bibimbap: 'bibimbap-seafood', stews: 'yukgaejang', desserts: 'dessert-mango' };
  var CAT_KO = { suggestions: '추천', lunch: '점심', starters: '전채', mains: '요리', bbq: '구이', bibimbap: '비빔밥',
    stews: '찌개', desserts: '디저트', drinks: '술' };
  // Welcome screen slideshow.
  var SLIDES = ['img/dishes/large/bbq-assortment.jpg', 'img/dishes/kitchen-3.jpg', 'img/dishes/large/bibimbap-beef.jpg',
    'img/dishes/kitchen-2.jpg', 'img/dishes/large/samgyeopsal.jpg', 'img/dishes/room-2.jpg'];
  // Suggested drinks (ids from the drinks section of menu-data.js).
  function pairingFor(d) {
    var c = d._cat.id;
    if (c === 'desserts' || c === 'drinks') return c === 'desserts' ? ['h-tea', 'g-ginseng'] : [];
    if (c === 'bbq' || c === 'suggestions') return ['d-soju', 'w-pinot-noir'];
    if (d.spicy) return ['d-makgeolli', 'd-korean-beer'];
    return ['d-korean-beer', 'd-sansachun'];
  }

  /* ------------------------------------------------------------------ */
  /* Texts                                                              */
  /* ------------------------------------------------------------------ */
  var UI = {
    fr: {
      home: 'Accueil', must: 'Nos incontournables', mustSub: 'Les plats que l’on vous conseille',
      menu: 'La carte', menuSub: 'Touchez une rubrique', discover: 'Découvrir', chef: 'Suggestion du chef', sig: 'Signature',
      dishes: '{n} plats', drinksN: '{n} boissons', now: 'Servi maintenant',
      veg: 'Végétarien', mild: 'Non piquant', allergens: 'Allergènes', spicy1: 'Légèrement piquant', spicy2: 'Piquant',
      perPerson: '/ pers.', two: 'Minimum 2 personnes · prix par personne', twoShort: '2 pers. min.', rice: 'Riz & petits mets inclus',
      pair: 'Se marie bien avec', alDish: 'Allergènes (indicatif)', flavors: 'Parfums',
      alTitle: 'Allergies ou intolérances ?', alSub: 'Touchez ce que vous ne pouvez pas manger : les plats qui en contiennent seront masqués.',
      alWarn: 'Information indicative. Les recettes, sauces et petits mets peuvent contenir d’autres allergènes ou des traces. En cas d’allergie, signalez-la toujours à votre serveur.',
      alClear: 'Tout effacer', alOk: 'Voir les plats', hidden: '{n} plat(s) masqué(s) par vos filtres.', reset: 'Effacer les filtres',
      none: 'Aucun plat ne correspond à ces filtres. Demandez conseil à notre équipe : certains plats peuvent parfois être adaptés.',
      korean: 'Spécialités coréennes', koreanSub: 'À découvrir avec votre repas', ko: 'Corée', bio: 'Bio', glass: 'le verre',
      guideT: 'Première fois en cuisine coréenne ?', guideS: 'Barbecue, banchan, dolsot : le mode d’emploi en 1 minute',
      g1t: 'Le barbecue à table', g1: 'La viande se grille sur le barbecue au centre de votre table. Enveloppez une bouchée dans une feuille de salade avec un peu de sauce et de petits mets.',
      g2t: 'Les banchan', g2: 'Les petits mets servis avec les plats marqués « riz & petits mets inclus ». Ils se partagent entre tous.',
      g3t: 'Le dolsot', g3: 'Le bibimbap arrive dans un bol de pierre brûlant : mélangez tout de suite, le riz grille doucement au fond.',
      g4t: 'Le piquant', g4: 'Un piment : légèrement piquant. Deux piments : piquant. Demandez-nous, certains plats peuvent être adaptés.',
      hours: 'Ouvert du mardi au samedi · 12h00 – 14h00 · 19h00 – 22h00', close: 'Fermer'
    },
    en: {
      home: 'Home', must: 'Our must-tries', mustSub: 'The dishes we recommend',
      menu: 'The menu', menuSub: 'Tap a section', discover: 'Discover', chef: 'Chef’s suggestion', sig: 'Signature',
      dishes: '{n} dishes', drinksN: '{n} drinks', now: 'Served now',
      veg: 'Vegetarian', mild: 'Not spicy', allergens: 'Allergens', spicy1: 'Slightly spicy', spicy2: 'Spicy',
      perPerson: '/ person', two: 'Minimum 2 persons · price per person', twoShort: 'min. 2 pers.', rice: 'Rice & side dishes included',
      pair: 'Goes well with', alDish: 'Allergens (for guidance)', flavors: 'Flavours',
      alTitle: 'Allergies or intolerances?', alSub: 'Tap what you cannot eat: dishes containing it will be hidden.',
      alWarn: 'For guidance only. Recipes, sauces and side dishes may contain other allergens or traces. If you have an allergy, always tell your waiter.',
      alClear: 'Clear all', alOk: 'Show dishes', hidden: '{n} dish(es) hidden by your filters.', reset: 'Clear filters',
      none: 'No dish matches these filters. Please ask our team: some dishes can sometimes be adapted.',
      korean: 'Korean specialities', koreanSub: 'To discover with your meal', ko: 'Korea', bio: 'Organic', glass: 'per glass',
      guideT: 'New to Korean food?', guideS: 'Barbecue, banchan, dolsot: the 1-minute guide',
      g1t: 'Barbecue at the table', g1: 'The meat is grilled on the barbecue in the middle of your table. Wrap a bite in a lettuce leaf with a little sauce and side dishes.',
      g2t: 'Banchan', g2: 'The small side dishes served with dishes marked “rice & side dishes included”. They are for everyone to share.',
      g3t: 'Dolsot', g3: 'Bibimbap comes in a sizzling stone bowl: mix it right away and the rice turns crispy at the bottom.',
      g4t: 'Spice', g4: 'One chili: slightly spicy. Two chilies: spicy. Just ask us, some dishes can be adapted.',
      hours: 'Open Tuesday to Saturday · 12:00 – 14:00 · 19:00 – 22:00', close: 'Close'
    },
    de: {
      home: 'Start', must: 'Unsere Highlights', mustSub: 'Gerichte, die wir empfehlen',
      menu: 'Die Speisekarte', menuSub: 'Tippen Sie auf eine Rubrik', discover: 'Entdecken', chef: 'Empfehlung des Küchenchefs', sig: 'Signature',
      dishes: '{n} Gerichte', drinksN: '{n} Getränke', now: 'Jetzt serviert',
      veg: 'Vegetarisch', mild: 'Nicht scharf', allergens: 'Allergene', spicy1: 'Leicht scharf', spicy2: 'Scharf',
      perPerson: '/ Pers.', two: 'Ab 2 Personen · Preis pro Person', twoShort: 'ab 2 Pers.', rice: 'Reis & Beilagen inklusive',
      pair: 'Passt dazu', alDish: 'Allergene (ohne Gewähr)', flavors: 'Sorten',
      alTitle: 'Allergien oder Unverträglichkeiten?', alSub: 'Tippen Sie an, was Sie nicht essen dürfen: Gerichte, die es enthalten, werden ausgeblendet.',
      alWarn: 'Angaben ohne Gewähr. Rezepte, Saucen und Beilagen können weitere Allergene oder Spuren enthalten. Bitte informieren Sie bei einer Allergie immer Ihre Bedienung.',
      alClear: 'Alles löschen', alOk: 'Gerichte anzeigen', hidden: '{n} Gericht(e) durch Ihre Filter ausgeblendet.', reset: 'Filter löschen',
      none: 'Kein Gericht entspricht diesen Filtern. Fragen Sie unser Team: Manche Gerichte können angepasst werden.',
      korean: 'Koreanische Spezialitäten', koreanSub: 'Zum Entdecken zum Essen', ko: 'Korea', bio: 'Bio', glass: 'das Glas',
      guideT: 'Zum ersten Mal koreanisch?', guideS: 'Barbecue, Banchan, Dolsot: die Anleitung in 1 Minute',
      g1t: 'Barbecue am Tisch', g1: 'Das Fleisch wird auf dem Grill in der Mitte Ihres Tisches gegrillt. Wickeln Sie einen Bissen mit etwas Sauce und Beilagen in ein Salatblatt.',
      g2t: 'Banchan', g2: 'Die kleinen Beilagen zu den Gerichten mit „Reis & Beilagen inklusive“. Sie werden von allen geteilt.',
      g3t: 'Dolsot', g3: 'Bibimbap kommt in einer heißen Steinschale: sofort umrühren, dann wird der Reis am Boden knusprig.',
      g4t: 'Schärfe', g4: 'Eine Chili: leicht scharf. Zwei Chilis: scharf. Fragen Sie uns, manche Gerichte können angepasst werden.',
      hours: 'Geöffnet Dienstag bis Samstag · 12:00 – 14:00 · 19:00 – 22:00', close: 'Schließen'
    },
    ko: {
      home: '처음으로', must: '꼭 드셔 보세요', mustSub: '저희가 추천하는 메뉴',
      menu: '메뉴', menuSub: '원하는 메뉴를 눌러 주세요', discover: '자세히 보기', chef: '셰프 추천', sig: '시그니처',
      dishes: '{n}개 메뉴', drinksN: '{n}가지 음료', now: '지금 주문 가능',
      veg: '채식', mild: '안 매운 메뉴', allergens: '알레르기', spicy1: '약간 매운맛', spicy2: '매운맛',
      perPerson: '/ 1인', two: '2인 이상 주문 · 1인 가격', twoShort: '2인 이상', rice: '공기밥 · 반찬 포함',
      pair: '함께 즐기면 좋은 음료', alDish: '알레르기 성분 (참고용)', flavors: '맛',
      alTitle: '알레르기나 못 드시는 음식이 있나요?', alSub: '드실 수 없는 재료를 선택하면 해당 재료가 들어간 메뉴가 숨겨집니다.',
      alWarn: '참고용 정보입니다. 양념, 소스, 반찬에 다른 알레르기 유발 성분이 들어 있을 수 있습니다. 알레르기가 있으시면 꼭 직원에게 말씀해 주세요.',
      alClear: '모두 지우기', alOk: '메뉴 보기', hidden: '필터로 {n}개 메뉴가 숨겨졌습니다.', reset: '필터 해제',
      none: '조건에 맞는 메뉴가 없습니다. 직원에게 문의해 주세요. 일부 메뉴는 조정이 가능할 수 있습니다.',
      korean: '한국 전통 음료', koreanSub: '식사와 함께 즐겨 보세요', ko: '한국', bio: '유기농', glass: '잔',
      guideT: '한국 음식이 처음이신가요?', guideS: '구이, 반찬, 돌솥 — 1분 안내',
      g1t: '테이블 구이', g1: '테이블 가운데 그릴에서 고기를 구워 드세요. 상추에 고기와 쌈장, 반찬을 올려 한입에 즐겨 보세요.',
      g2t: '반찬', g2: '“공기밥 · 반찬 포함” 메뉴와 함께 나오는 작은 곁들임 요리입니다. 함께 나눠 드세요.',
      g3t: '돌솥', g3: '뜨거운 돌솥에 담겨 나옵니다. 바로 비벼 드시면 바닥의 밥이 바삭하게 눌어요.',
      g4t: '매운 정도', g4: '고추 하나: 약간 매운맛. 고추 둘: 매운맛. 일부 메뉴는 조정이 가능하니 말씀해 주세요.',
      hours: '화~토 영업 · 12:00 – 14:00 · 19:00 – 22:00', close: '닫기'
    }
  };

  var ALLERGENS = ['gluten', 'crustaceans', 'eggs', 'fish', 'peanuts', 'soy', 'milk', 'nuts', 'celery', 'mustard', 'sesame', 'sulphites', 'lupin', 'molluscs'];
  var AL_NAMES = {
    fr: { gluten: 'Gluten (blé)', crustaceans: 'Crustacés (crevettes…)', eggs: 'Œufs', fish: 'Poissons', peanuts: 'Arachides', soy: 'Soja', milk: 'Lait', nuts: 'Fruits à coque', celery: 'Céleri', mustard: 'Moutarde', sesame: 'Sésame', sulphites: 'Sulfites', lupin: 'Lupin', molluscs: 'Mollusques (seiche, calamar…)' },
    en: { gluten: 'Gluten (wheat)', crustaceans: 'Crustaceans (shrimp…)', eggs: 'Eggs', fish: 'Fish', peanuts: 'Peanuts', soy: 'Soy', milk: 'Milk', nuts: 'Tree nuts', celery: 'Celery', mustard: 'Mustard', sesame: 'Sesame', sulphites: 'Sulphites', lupin: 'Lupin', molluscs: 'Molluscs (squid…)' },
    de: { gluten: 'Gluten (Weizen)', crustaceans: 'Krebstiere (Garnelen…)', eggs: 'Eier', fish: 'Fisch', peanuts: 'Erdnüsse', soy: 'Soja', milk: 'Milch', nuts: 'Schalenfrüchte', celery: 'Sellerie', mustard: 'Senf', sesame: 'Sesam', sulphites: 'Sulfite', lupin: 'Lupinen', molluscs: 'Weichtiere (Tintenfisch…)' },
    ko: { gluten: '글루텐 (밀)', crustaceans: '갑각류 (새우 등)', eggs: '달걀', fish: '생선', peanuts: '땅콩', soy: '대두 (콩)', milk: '우유', nuts: '견과류', celery: '셀러리', mustard: '겨자', sesame: '참깨', sulphites: '아황산염', lupin: '루핀', molluscs: '연체류 (오징어 등)' }
  };

  /* ------------------------------------------------------------------ */
  /* Icons                                                              */
  /* ------------------------------------------------------------------ */
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    dumpling: '<path d="M3 15c0-5 4-9 9-9s9 4 9 9H3z"/><path d="M8 7.5c.5 1 .5 2 0 3M12 6c.5 1.2.5 2.5 0 3.7M16 7.5c.5 1 .5 2 0 3"/><path d="M3 15h18"/>',
    bowl: '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M9 20h6"/><path d="M14 3l5 6M17 3l3 5"/>',
    fire: '<path d="M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 1.5.5 2.5 1.5 3 0-3 .5-6 1.5-8.5z"/><path d="M4 21h16"/>',
    stone: '<path d="M4 10h16l-1.5 8a3 3 0 01-3 2.5h-7a3 3 0 01-3-2.5z"/><path d="M8 10c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5"/><circle cx="12" cy="6" r="1.4"/>',
    pot: '<path d="M4 9h16v6a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M2 11h2M20 11h2M9 5c0-1 1-1 1-2M13 5c0-1 1-1 1-2"/>',
    glass: '<path d="M7 3h10l-1 8a4 4 0 01-8 0z"/><path d="M12 15v6M8.5 21h7"/>',
    icecream: '<path d="M7 10a5 5 0 0110 0"/><path d="M6 10h12l-6 11z"/><path d="M9 14.5l6-3M10.5 17.5l3.5-1.8"/>',
    leaf: '<path d="M20 4C10 4 4 9 4 16c0 1.4.3 2.6.8 3.6C7 13 11 10 15 8.5 11.5 11 8.6 14.6 6.6 20.4 8 21 9.5 21 11 21c6 0 9-6 9-17z"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    people: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="8" r="3"/><path d="M2.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6M11.5 15c1.2-.7 2.9-1 4-.9 3 0 5.5 2.6 5.5 5.9"/>',
    rice: '<path d="M3 12h18a9 8 0 01-18 0z"/><path d="M6 12c0-3 2.7-5 6-5s6 2 6 5"/><path d="M9 21h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    arrow: '<path d="M9 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  var CHILI = '<path d="M15.5 6.2c2.6.6 4.4 2.9 4 5.7-.6 4.9-6.3 9.4-13.3 9.6-2 .1-3.4-.7-2.8-1.3 4-1.3 7-4.4 8.1-8.6.6-2.3 1.7-4.8 4-5.4z"/>';
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || ICONS.star) + '</svg>'; }
  function chilis(n) { var s = ''; for (var i = 0; i < n; i++) s += '<svg viewBox="0 0 24 24" aria-hidden="true">' + CHILI + '</svg>'; return s; }

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */
  var state = { lang: 'fr', view: 'home', veg: false, mild: false, allergens: {}, group: null, sub: null };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function tr(o) { return o ? (o[state.lang] || o.fr || o.en) : null; }
  function ui(k, vars) {
    var s = (UI[state.lang] && UI[state.lang][k]) || UI.fr[k] || '';
    if (vars) Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtOne(n) {
    var cents = Math.round(n * 100) % 100, e = Math.floor(Math.round(n * 100) / 100), c = ('0' + cents).slice(-2);
    if (state.lang === 'en') return '€' + e + (cents ? '.' + c : '');
    if (state.lang === 'ko') return e + (cents ? '.' + c : '') + '€';
    return e + (cents ? ',' + c : '') + ' €';
  }
  function num(part) { return parseFloat(String(part).trim().replace(',', '.')); }
  function fmtPrice(p) {
    if (typeof p === 'number') return fmtOne(p);
    return String(p).split('/').map(function (x) { return fmtOne(num(x)); }).join(' / ');
  }
  function priceHtml(d) { return fmtPrice(d.price) + (d.two ? '<span class="per">' + esc(ui('perPerson')) + '</span>' : ''); }
  function img(name) { return BASE + 'img/dishes/' + name + '.jpg'; }
  function imgLarge(name) { return BASE + 'img/dishes/large/' + name + '.jpg'; }
  function title(d) { var t = tr(d.t) || {}; return t.title || d.name; }
  function desc(d) { var t = tr(d.t) || {}; return t.desc || ''; }
  // Lunch items keep their dish name in "name"; for desserts the title is a precision ("1, 2 ou 3 pièces")
  // Desserts in French: the title of menu-data is a precision ("1, 2 ou 3 pièces"), the name is the dish.
  function frDessert(d) { return d._cat.id === 'desserts' && state.lang === 'fr'; }
  // Dishes (not desserts, not drinks): the Korean name is the title (« Gun Mandu », « Dakgangjeong »…),
  // the translation comes underneath. In Korean the title stays in hangeul.
  function koFirst(d) { return !d._cat.drinks && d._cat.id !== 'desserts' && !!d.name && state.lang !== 'ko'; }
  function cardTitle(d) { return koFirst(d) ? d.name : frDessert(d) ? d.name : title(d); }
  function subLine(d) {
    if (koFirst(d)) return '<div class="card__name">' + esc(title(d)) + '<span class="ko">' + esc(d.ko) + '</span></div>';
    if (frDessert(d)) return '<div class="card__name">' + esc(title(d)) + '</div>';
    if (d._cat.id === 'desserts') return '<div class="card__name"><span class="ko" style="margin:0">' + esc(d.ko) + '</span></div>';
    return '<div class="card__name">' + esc(d.name) + '<span class="ko">' + esc(d.ko) + '</span></div>';
  }

  var dishIndex = {};
  DATA.categories.forEach(function (c) { c.items.forEach(function (d) { d._cat = c; dishIndex[d.id] = d; }); });

  // ?now=2026-12-01T12:30 simulates another moment (testing the lunch menus)
  var NOW_TEST = (/[?&]now=([^&]+)/.exec(location.search) || [])[1];
  function now() { return NOW_TEST ? new Date(decodeURIComponent(NOW_TEST)) : new Date(); }
  function visibleCats() {
    return DATA.categories.filter(function (c) { return !c.onlyAt || SCHED.isShown(c.onlyAt, now(), DATA.closedDays); });
  }
  function activeAllergens() { return ALLERGENS.filter(function (k) { return state.allergens[k]; }); }
  function filtersOn() { return state.veg || state.mild || activeAllergens().length > 0; }
  function matches(d) {
    if (state.veg && !d.veg) return false;
    if (state.mild && d.spicy) return false;
    var act = activeAllergens();
    if (act.length && (d.al || []).some(function (k) { return act.indexOf(k) >= 0; })) return false;
    return true;
  }
  function catItems(c) {
    var items = c.items.slice();
    var sig = items.filter(function (d) { return SIGNATURE.indexOf(d.id) >= 0; })[0];
    if (sig) { items.splice(items.indexOf(sig), 1); items.unshift(sig); }
    return items;
  }

  /* ------------------------------------------------------------------ */
  /* Chrome: nav, tools, languages                                      */
  /* ------------------------------------------------------------------ */
  function renderChrome() {
    document.documentElement.lang = state.lang;
    var cats = visibleCats();
    $('#nav').innerHTML =
      '<button class="nav-btn' + (state.view === 'home' ? ' is-on' : '') + '" data-act="view" data-view="home">' + icon('home') + esc(ui('home')) + '</button>' +
      cats.map(function (c) {
        return '<button class="nav-btn' + (state.view === c.id ? ' is-on' : '') + '" data-act="view" data-view="' + c.id + '">' +
          icon(c.icon) + esc(tr(c.t).title) + (c.onlyAt ? '<span class="dot"></span>' : '') + '</button>';
      }).join('');
    var isDrinks = state.view === 'drinks';
    var n = activeAllergens().length;
    $('#tools').innerHTML = isDrinks ? '' :
      '<button class="chip' + (state.veg ? ' is-on' : '') + '" data-act="veg">' + icon('leaf') + esc(ui('veg')) + '</button>' +
      '<button class="chip' + (state.mild ? ' is-on' : '') + '" data-act="mild">' + icon('snow') + esc(ui('mild')) + '</button>' +
      '<button class="chip' + (n ? ' is-on' : '') + '" data-act="allergens">' + icon('shield') + esc(ui('allergens')) + (n ? '<span class="count">' + n + '</span>' : '') + '</button>';
    $('#langs').innerHTML = LANGS.map(function (l) {
      return '<button class="lang-mini' + (l === state.lang ? ' is-on' : '') + '" data-act="lang" data-lang="' + l + '" lang="' + l + '">' + LANG_SHORT[l] + '</button>';
    }).join('');
    var c = DATA.categories.filter(function (x) { return x.id === state.view; })[0];
    $('#crumb').innerHTML = c ? esc(tr(c.t).title) : '<span class="ko">잘 먹어요</span>';
  }

  /* ------------------------------------------------------------------ */
  /* Home                                                               */
  /* ------------------------------------------------------------------ */
  var heroIdx = 0, heroTimer = null;
  function heroItems() { return HERO.map(function (id) { return dishIndex[id]; }).filter(Boolean); }

  function renderHome() {
    var hs = heroItems();
    var hero = '<section class="hero" id="hero">' + hs.map(function (d, i) {
      var label = d._cat.id === 'suggestions' ? ui('chef') : ui('sig');
      return '<button class="hero__slide' + (i === heroIdx ? ' is-on' : '') + '" data-act="dish" data-id="' + d.id + '" tabindex="' + (i === heroIdx ? 0 : -1) + '">' +
        '<img src="' + imgLarge(d.img) + '" alt="" loading="' + (i ? 'lazy' : 'eager') + '"><span class="hero__shade"></span>' +
        '<span class="badge-tag">' + icon('star') + esc(label) + '</span>' +
        '<span class="hero__text"><p class="hero__ko ko">' + esc(d.ko) + '</p><h2 class="hero__name">' + esc(cardTitle(d)) + '</h2>' +
        '<p class="hero__desc">' + (koFirst(d) ? '<b>' + esc(title(d)) + '.</b> ' : '') + esc(desc(d)) + '</p>' +
        '<span class="hero__cta"><span class="hero__price">' + priceHtml(d) + '</span><span class="btn btn--red">' + esc(ui('discover')) + icon('arrow') + '</span></span></span>' +
        '</button>';
    }).join('') +
      '<div class="hero__dots">' + hs.map(function (d, i) {
        return '<button data-act="hero" data-i="' + i + '" class="' + (i === heroIdx ? 'is-on' : '') + '" aria-label="' + (i + 1) + '"><i></i></button>';
      }).join('') + '</div></section>';

    var tiles = visibleCats().map(function (c) {
      var live = !!c.onlyAt;
      var meta;
      if (c.drinks) meta = ui('drinksN', { n: c.items.length });
      else meta = ui('dishes', { n: c.items.length });
      var inner = '<span class="tile__ko ko">' + esc(CAT_KO[c.id] || '') + '</span>' +
        (live ? '<span class="tile__live">' + esc(ui('now')) + '</span>' : '') +
        '<span class="tile__txt"><span class="tile__name">' + esc(tr(c.t).title) + '</span><br><span class="tile__meta">' + esc(meta) + '</span></span>';
      if (COVER[c.id]) {
        return '<button class="tile' + (live ? ' tile--live' : '') + '" data-act="view" data-view="' + c.id + '">' +
          '<img src="' + img(COVER[c.id]) + '" alt="" loading="lazy">' + inner + '</button>';
      }
      return '<button class="tile tile--type" data-act="view" data-view="' + c.id + '"><span class="tile__big ko">' + esc(CAT_KO[c.id] || '') + '</span>' +
        inner.replace('<span class="tile__ko ko">' + esc(CAT_KO[c.id] || '') + '</span>', '') + '</button>';
    }).join('');

    return hero +
      '<h2 class="h2">' + esc(ui('menu')) + '<small>' + esc(ui('menuSub')) + '</small></h2><div style="height:12px"></div>' +
      '<div class="tiles">' + tiles + '</div>' +
      '<button class="guide-card" data-act="guide"><span class="guide-card__ko ko">처음</span><span><b>' + esc(ui('guideT')) + '</b><span>' + esc(ui('guideS')) + '</span></span>' + icon('arrow') + '</button>' +
      infoFooter();
  }

  function startHero() {
    clearInterval(heroTimer);
    heroTimer = setInterval(function () { if (state.view === 'home' && $('#sheet').hidden) setHero(heroIdx + 1); }, 6500);
  }
  function setHero(i) {
    var n = heroItems().length;
    heroIdx = (i + n) % n;
    $$('.hero__slide').forEach(function (s, k) { s.classList.toggle('is-on', k === heroIdx); s.tabIndex = k === heroIdx ? 0 : -1; });
    $$('.hero__dots button').forEach(function (b, k) { b.classList.toggle('is-on', k === heroIdx); });
  }

  function infoFooter() {
    return '<p class="version">' + esc(DATA.address) + ' · ' + esc(DATA.phone) + '<br>' + esc(DATA.version) + ' · v3 · build ' + esc(APP.build) + '</p>';
  }

  /* ------------------------------------------------------------------ */
  /* Food category                                                      */
  /* ------------------------------------------------------------------ */
  function cardHtml(d, wide) {
    var c = d._cat, sig = SIGNATURE.indexOf(d.id) >= 0;
    var tagsL = (sig ? '<span class="pill pill--sig">' + esc(ui('sig')) + '</span>' : '') +
      (d.two ? '<span class="pill">' + icon('people') + esc(ui('twoShort')) + '</span>' : '');
    var tagsR = (d.veg ? '<span class="pill pill--veg">' + icon('leaf') + '</span>' : '') +
      (d.spicy ? '<span class="pill pill--hot" aria-label="' + esc(ui(d.spicy > 1 ? 'spicy2' : 'spicy1')) + '">' + chilis(d.spicy) + '</span>' : '');
    var top = (!c.noNum && d.num ? '<span class="card__num">' + esc(d.num) + '</span>' : '') + '<span class="card__title">' + esc(cardTitle(d)) + '</span>';
    var name = subLine(d);
    return '<button class="card' + (wide ? ' card--wide' : '') + (d.img ? '' : ' card--noimg') + '" data-act="dish" data-id="' + d.id + '">' +
      (d.img ? '<div class="card__img"><img src="' + (wide ? imgLarge(d.img) : img(d.img)) + '" alt="" loading="lazy">' +
        '<div class="card__tags">' + tagsL + '</div><div class="card__tags-r">' + tagsR + '</div></div>' : '') +
      '<div class="card__body">' + (wide ? '<div class="card__bigko ko">' + esc(d.ko) + '</div>' : '') +
      '<div class="card__top">' + top + '</div>' + name +
      (desc(d) ? '<div class="card__desc">' + esc(desc(d)) + '</div>' : '') +
      '<div class="card__price">' + priceHtml(d) + '</div></div></button>';
  }

  function renderCategory(c) {
    var items = catItems(c), shown = items.filter(matches), hiddenN = items.length - shown.length;
    var head = '<div class="cat-head"><div><h1>' + esc(tr(c.t).title) + '<span class="ko">' + esc(CAT_KO[c.id] || '') + '</span></h1>' +
      (tr(c.t).sub ? '<p>' + esc(tr(c.t).sub) + '</p>' : '') + '</div></div>';
    var intro = c.intro ? '<div class="notice">' + icon('info') + '<span>' + esc(tr(c.intro)) + '</span></div>' : '';
    var filt = hiddenN ? '<div class="notice notice--warn">' + icon('shield') + '<span>' + esc(ui('hidden', { n: hiddenN })) +
      ' <button class="btn btn--ghost" style="min-height:44px;margin-left:8px" data-act="reset">' + esc(ui('reset')) + '</button></span></div>' : '';
    var body = shown.length
      ? '<div class="grid">' + shown.map(function (d, i) { return cardHtml(d, i === 0 && d.img && (SIGNATURE.indexOf(d.id) >= 0 || c.id === 'suggestions')); }).join('') + '</div>'
      : '<div class="empty">' + esc(ui('none')) + '</div>';
    var foot = c.foot ? '<div class="foot">' + [].concat(c.foot).map(function (f) { return '<span>' + esc(tr(f)) + '</span>'; }).join('') + '</div>' : '';
    return head + intro + filt + body + foot + infoFooter();
  }

  /* ------------------------------------------------------------------ */
  /* Drinks                                                             */
  /* ------------------------------------------------------------------ */
  function drinkPairs(d) {          // [[size, price], …]
    if (d.sizes) return d.sizes.map(function (s) { return [s[0], s[1]]; });
    var sizes = String(d.size || '').split('/').map(function (s) { return s.trim(); });
    var prices = typeof d.price === 'number' ? [d.price] : String(d.price).split('/').map(num);
    return prices.map(function (p, i) { return [sizes[i] || sizes[0] || '', p]; });
  }
  function drinkRow(d) {
    var t = tr(d.t) || {}, pairs = drinkPairs(d);
    var price = d.sizes
      ? '<div class="sizes">' + pairs.map(function (p) { return '<span>' + esc(p[0]) + '</span>'; }).join('') + pairs.map(function (p) { return '<b>' + fmtOne(p[1]) + '</b>'; }).join('') + '</div>'
      : '<div class="row__p">' + pairs.map(function (p) { return fmtOne(p[1]); }).join(' / ') + '<small>' + esc(pairs.map(function (p) { return p[0]; }).filter(Boolean).join(' / ')) + '</small></div>';
    var meta = (d.year ? '<span>' + esc(d.year) + '</span>' : '') + (d.bio ? '<span class="mini mini--bio">' + esc(ui('bio')) + '</span>' : '') +
      (d.korean ? '<span class="mini mini--ko">' + esc(ui('ko')) + '</span>' : '');
    return '<div class="row"><div class="row__main"><div class="row__t">' + esc(t.title) + '</div>' + (t.desc ? '<div class="row__d">' + esc(t.desc) + '</div>' : '') +
      (meta ? '<div class="row__m">' + meta + '</div>' : '') + '</div>' + price + '</div>';
  }
  function renderDrinks(c) {
    var kor = c.items.filter(function (d) { return d.korean; });
    var spot = '<h2 class="h2">' + esc(ui('korean')) + '<small>' + esc(ui('koreanSub')) + '</small></h2><div style="height:12px"></div><div class="spot">' +
      kor.map(function (d) {
        var t = tr(d.t) || {}, p = drinkPairs(d), ko = (d.t.ko && d.t.ko.title) || '';
        return '<div class="spot__item"><span class="spot__ko ko">' + esc(ko.split(' (')[0]) + '</span><span class="spot__t">' + esc(t.title) + '</span>' +
          (t.desc ? '<span class="spot__d">' + esc(t.desc) + '</span>' : '') +
          '<span class="spot__p">' + p.map(function (x) { return fmtOne(x[1]); }).join(' / ') + ' <small style="font-weight:400;color:var(--muted)">' + esc(p.map(function (x) { return x[0]; }).join(' / ')) + '</small></span></div>';
      }).join('') + '</div>';
    if (!state.group || !c.groups.some(function (g) { return g.id === state.group; })) state.group = c.groups[0].id;
    var g = c.groups.filter(function (x) { return x.id === state.group; })[0];
    var tabs = '<div class="tabs">' + c.groups.map(function (x) {
      return '<button class="tab' + (x.id === state.group ? ' is-on' : '') + '" data-act="group" data-group="' + x.id + '">' + esc(tr(x.t)) + '</button>';
    }).join('') + '</div>';
    var items = c.items.filter(function (d) { return d.group === g.id; });
    var body;
    if (g.subs) {
      if (!state.sub || !g.subs.some(function (s) { return s.id === state.sub; })) state.sub = g.subs[0].id;
      body = '<div class="subtabs">' + g.subs.map(function (s) {
        return '<button class="tab' + (s.id === state.sub ? ' is-on' : '') + '" data-act="sub" data-sub="' + s.id + '">' + esc(tr(s.t)) + '</button>';
      }).join('') + '</div><div class="list">' + items.filter(function (d) { return d.sub === state.sub; }).map(drinkRow).join('') + '</div>';
    } else body = '<div class="list">' + items.map(drinkRow).join('') + '</div>';
    var note = g.note ? '<div class="foot"><span>' + esc(tr(g.note)) + '</span></div>' : '';
    return '<div class="cat-head"><div><h1>' + esc(tr(c.t).title) + '<span class="ko">음료 · 주류</span></h1></div></div>' + spot + tabs + body + note +
      (c.note ? '<p class="legal">' + esc(tr(c.note)) + '</p>' : '') + infoFooter();
  }

  /* ------------------------------------------------------------------ */
  /* View switching                                                     */
  /* ------------------------------------------------------------------ */
  function render(keepScroll) {
    var v = $('#view'), y = v.scrollTop;
    if (state.view !== 'home' && !visibleCats().some(function (c) { return c.id === state.view; })) state.view = 'home';
    renderChrome();
    var c = DATA.categories.filter(function (x) { return x.id === state.view; })[0];
    v.innerHTML = state.view === 'home' ? renderHome() : c.drinks ? renderDrinks(c) : renderCategory(c);
    if (keepScroll) { v.style.scrollBehavior = 'auto'; v.scrollTop = y; v.style.scrollBehavior = ''; }
    else {
      v.style.scrollBehavior = 'auto'; v.scrollTop = 0; v.style.scrollBehavior = '';
      v.classList.remove('is-entering'); void v.offsetWidth; v.classList.add('is-entering');
    }
    if (state.view === 'home') startHero();
  }
  function go(view) { state.view = view; state.sub = null; render(false); }

  /* ------------------------------------------------------------------ */
  /* Dish sheet                                                         */
  /* ------------------------------------------------------------------ */
  var current = null;
  function sequence() {   // dishes of the current screen, in display order
    if (state.view === 'home') return heroItems();
    var c = DATA.categories.filter(function (x) { return x.id === state.view; })[0];
    return c && !c.drinks ? catItems(c).filter(matches) : [current];
  }
  function openDish(id) {
    var d = dishIndex[id]; if (!d) return;
    current = d;
    var media = $('#sheet-media');
    media.className = 'sheet__media' + (d.img ? '' : ' sheet__media--none');
    media.innerHTML = (d.img ? '<img src="' + imgLarge(d.img) + '" alt="">' : '') + '<span class="bigko ko">' + esc(d.ko || '') + '</span>';
    var tags = [];
    if (SIGNATURE.indexOf(d.id) >= 0) tags.push('<span class="pill pill--sig">' + esc(ui('sig')) + '</span>');
    if (d.veg) tags.push('<span class="pill pill--veg">' + icon('leaf') + esc(ui('veg')) + '</span>');
    if (d._cat.id !== 'desserts') tags.push(d.spicy ? '<span class="pill pill--hot">' + chilis(d.spicy) + '&nbsp;' + esc(ui(d.spicy > 1 ? 'spicy2' : 'spicy1')) + '</span>'
      : '<span class="pill">' + icon('snow') + esc(ui('mild')) + '</span>');
    if (d.rice) tags.push('<span class="pill">' + icon('rice') + esc(ui('rice')) + '</span>');
    if (d.two) tags.push('<span class="pill">' + icon('people') + esc(ui('two')) + '</span>');
    var flav = d.flavors ? '<div class="box"><h3>' + esc(tr(d.flavors.title) || ui('flavors')) + '</h3><div class="flav">' +
      d.flavors.list.map(function (f) { return tr(f); }).sort(function (a, b) { return a.localeCompare(b, state.lang); })
        .map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</div></div>' : '';
    var pairs = pairingFor(d).map(function (id) { return dishIndex[id]; }).filter(Boolean);
    var pairHtml = pairs.length ? '<div class="box"><h3>' + esc(ui('pair')) + '</h3><div class="pairs">' + pairs.map(function (p) {
      var pp = drinkPairs(p)[0];
      return '<div class="pair"><b>' + esc((tr(p.t) || {}).title) + '</b><span>' + esc(pp[0]) + ' · ' + fmtOne(pp[1]) + '</span></div>';
    }).join('') + '</div></div>' : '';
    var al = d.al && d.al.length ? '<div class="box"><h3>' + esc(ui('alDish')) + '</h3><div class="al-list">' +
      d.al.map(function (k) { return '<span>' + esc(AL_NAMES[state.lang][k]) + '</span>'; }).join('') + '</div></div>' : '';
    var roman = frDessert(d) ? title(d) : d._cat.id === 'desserts' ? d.name
      : (d.num && !d._cat.noNum ? 'N° ' + d.num + ' · ' : '') + (koFirst(d) ? title(d) : d.name);
    $('#sheet-body').innerHTML =
      '<h2>' + esc(cardTitle(d)) + '</h2><div class="sheet__roman">' + esc(roman) + '</div>' +
      '<div class="tags">' + tags.join('') + '</div>' +
      (desc(d) ? '<p class="sheet__desc">' + esc(desc(d)) + '</p>' : '') +
      '<div class="sheet__price">' + fmtPrice(d.price) + (d.two ? '<small>' + esc(ui('perPerson')) + '</small>' : '') + '</div>' +
      flav + pairHtml + al;
    $('#sheet-body').scrollTop = 0;
    var seq = sequence();
    $$('.sheet__step').forEach(function (b) { b.hidden = seq.length < 2; });
    $('#sheet').hidden = false;
  }
  function stepDish(delta) {
    var seq = sequence(), i = seq.indexOf(current);
    if (i < 0 || seq.length < 2) return;
    openDish(seq[(i + delta + seq.length) % seq.length].id);
  }
  function closeSheet() { $('#sheet').hidden = true; current = null; }

  /* ------------------------------------------------------------------ */
  /* Panels: allergens & guide                                          */
  /* ------------------------------------------------------------------ */
  var panelKind = null;
  function openPanel(kind) { panelKind = kind; renderPanel(); $('#panel').hidden = false; }
  function closePanel() { $('#panel').hidden = true; if (panelKind === 'allergens') render(true); panelKind = null; }
  function renderPanel() {
    var close = '<button class="sheet__close" data-act="close-panel" aria-label="' + esc(ui('close')) + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    if (panelKind === 'allergens') {
      $('#panel-card').innerHTML = close + '<h2>' + esc(ui('alTitle')) + '</h2><p>' + esc(ui('alSub')) + '</p><div class="al-grid">' +
        ALLERGENS.map(function (k) {
          return '<button class="al-btn' + (state.allergens[k] ? ' is-on' : '') + '" data-act="al" data-al="' + k + '" aria-pressed="' + !!state.allergens[k] + '"><i></i>' + esc(AL_NAMES[state.lang][k]) + '</button>';
        }).join('') + '</div><p class="panel__warn">' + esc(ui('alWarn')) + '</p>' +
        '<div class="panel__actions"><button class="btn btn--ghost" data-act="al-clear">' + esc(ui('alClear')) + '</button>' +
        '<button class="btn btn--red" data-act="close-panel">' + esc(ui('alOk')) + '</button></div>';
    } else {
      var steps = [['g1t', 'g1', '구이'], ['g2t', 'g2', '반찬'], ['g3t', 'g3', '돌솥'], ['g4t', 'g4', '매운맛']];
      $('#panel-card').innerHTML = close + '<h2>' + esc(ui('guideT')) + '</h2><p>' + esc(ui('guideS')) + '</p><div class="steps">' +
        steps.map(function (s, i) {
          return '<div class="step"><span class="step__n">' + (i + 1) + '</span><div><b>' + esc(ui(s[0])) + (state.lang !== 'ko' ? '<span class="ko">' + s[2] + '</span>' : '') + '</b><p>' + esc(ui(s[1])) + '</p></div></div>';
        }).join('') + '</div>';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Welcome, idle, updates                                             */
  /* ------------------------------------------------------------------ */
  var slideIdx = 0, slideTimer = null;
  function buildSlides() {
    $('#slides').innerHTML = SLIDES.map(function (s, i) {
      return '<div class="slide' + (i === 0 ? ' is-on' : '') + '" style="background-image:url(\'' + BASE + s + '\')"></div>';
    }).join('');
    clearInterval(slideTimer);
    slideTimer = setInterval(function () {
      if ($('#welcome').hidden) return;
      var sl = $$('.slide'); sl[slideIdx].classList.remove('is-on');
      slideIdx = (slideIdx + 1) % sl.length;
      void sl[slideIdx].offsetWidth; sl[slideIdx].classList.add('is-on');
    }, 7000);
  }
  function start(lang) {
    state.lang = LANGS.indexOf(lang) >= 0 ? lang : 'fr';
    state.veg = state.mild = false; state.allergens = {}; state.group = null; state.sub = null; heroIdx = 0;
    go('home');
    $('#app').hidden = false;
    var w = $('#welcome'); w.classList.add('is-leaving');
    setTimeout(function () { w.hidden = true; w.classList.remove('is-leaving'); }, 500);
  }
  function goWelcome() {
    closeSheet(); $('#panel').hidden = true; panelKind = null;
    $('#welcome').hidden = false;
    checkUpdate();
  }

  var updatePending = false;
  function isIdle() { return !$('#welcome').hidden; }
  window.isIdle = isIdle;
  function applyUpdate() {
    if (!updatePending || !isIdle()) return;
    try {
      var last = JSON.parse(sessionStorage.getItem('jm-reload') || 'null');
      if (last && last.build === updatePending && Date.now() - last.at < 15 * 60 * 1000) return;
      sessionStorage.setItem('jm-reload', JSON.stringify({ build: updatePending, at: Date.now() }));
    } catch (e) {}
    location.reload();
  }
  function checkUpdate() {
    if (!ONLINE || !window.fetch) return;
    fetch(BASE + 'version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) { if (v && v.build && String(v.build) !== String(APP.build)) updatePending = String(v.build); applyUpdate(); })
      .catch(function () {});
  }
  var idleTimer = null;
  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { if ($('#welcome').hidden) goWelcome(); }, IDLE_SECONDS * 1000);
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                             */
  /* ------------------------------------------------------------------ */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-act], .lang-btn');
    if (!el) return;
    if (el.classList.contains('lang-btn')) { start(el.getAttribute('data-lang')); return; }
    var act = el.getAttribute('data-act');
    switch (act) {
      case 'welcome': goWelcome(); break;
      case 'view': go(el.getAttribute('data-view')); break;
      case 'lang': state.lang = el.getAttribute('data-lang'); render(true); if (current) openDish(current.id); break;
      case 'veg': state.veg = !state.veg; render(true); break;
      case 'mild': state.mild = !state.mild; render(true); break;
      case 'reset': state.veg = state.mild = false; state.allergens = {}; render(true); break;
      case 'allergens': openPanel('allergens'); break;
      case 'guide': openPanel('guide'); break;
      case 'al': var k = el.getAttribute('data-al'); state.allergens[k] = !state.allergens[k]; renderPanel(); break;
      case 'al-clear': state.allergens = {}; renderPanel(); break;
      case 'close-panel': closePanel(); break;
      case 'dish': if (!swiped) openDish(el.getAttribute('data-id')); break;
      case 'close': closeSheet(); break;
      case 'step': stepDish(+el.getAttribute('data-step')); break;
      case 'hero': setHero(+el.getAttribute('data-i')); startHero(); break;
      case 'group': state.group = el.getAttribute('data-group'); state.sub = null; render(true); break;
      case 'sub': state.sub = el.getAttribute('data-sub'); render(true); break;
    }
  });

  // Swipe: dish sheet (previous / next) and home carousel
  var sx = null, sy = null, swiped = false;
  document.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; swiped = false; }, true);
  document.addEventListener('pointerup', function (e) {
    if (sx == null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (!$('#sheet').hidden && e.target.closest('.sheet__card')) { swiped = true; stepDish(dx < 0 ? 1 : -1); }
    else if (e.target.closest('#hero')) { swiped = true; setHero(heroIdx + (dx < 0 ? 1 : -1)); startHero(); }
    setTimeout(function () { swiped = false; }, 50);
  }, true);

  ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) { document.addEventListener(ev, resetIdle, { passive: true, capture: true }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('#panel').hidden) closePanel(); else closeSheet(); }
    if (!$('#sheet').hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) stepDish(e.key === 'ArrowRight' ? 1 : -1);
  });

  // Lunch menus appear / disappear on their own (checked every minute)
  var lastCats = visibleCats().length;
  setInterval(function () {
    var n = visibleCats().length;
    if (n !== lastCats) { lastCats = n; if ($('#app').hidden === false) render(true); }
  }, 60 * 1000);

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */
  $('#welcome-hours').textContent = UI.fr.hours + '  ·  ' + UI.ko.hours;
  buildSlides();
  resetIdle();
  if (ONLINE) {
    setInterval(checkUpdate, UPDATE_CHECK_MINUTES * 60 * 1000);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register(BASE + 'sw.js', { updateViaCache: 'none' }).catch(function () {});
  }
  // ?lang=fr&view=mains&dish=bulgogi opens a screen directly (handy for testing)
  var q = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (m, k, v) { q[k] = decodeURIComponent(v); });
  if (q.lang) {
    start(q.lang); $('#welcome').hidden = true;
    if (q.view) go(q.view);
    if (q.dish) openDish(q.dish);
    if (q.panel) openPanel(q.panel);
  }
})();
