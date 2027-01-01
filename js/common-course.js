/* V26 前台基礎課程版
 * 共用功能：函式、物件、陣列、for 迴圈、DOM。進階：localStorage、JSON、sessionStorage、網址參數、SVG、圖片裁切、正規表示式、複合選擇器。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* ===== 樂器線上商城 共用程式（每一頁都會載入） ===== */

/* ---------- 小工具 ---------- */
// 課內 Ch06：用 getElementById() 尋找單一 ID 元素。
// [進階] 複合 CSS 選擇器仍使用 querySelector；這和 Ch09 的選擇器概念相同。
function $(sel, root) {
  if (root === undefined) root = document;
  if (root === document && /^#[A-Za-z0-9_-]+$/.test(sel)) {
    return document.getElementById(sel.substring(1));
  }
  return root.querySelector(sel);
}
function $$(sel, root) {
  if (root === undefined) root = document;
  var nodes = root.querySelectorAll(sel);
  var result = [];
  for (var i = 0; i < nodes.length; i++) {
    result.push(nodes[i]);
  }
  return result;
}
function money(n) {
  return 'NT$ ' + Number(n).toLocaleString('zh-TW');
}
// [進階] URLSearchParams 讀取網址 ?id=... 或 ?category=... 的參數。
function qs(name) {
  return new URLSearchParams(location.search).get(name);
}
function esc(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); });
}
function stars(n) {
  var r = Math.round(n);
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}
function toast(text) {
  var el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(function () { return (el.classList.remove('show')); }, 2200);
}

/* ---------- 呼叫後端 API（後端程式在 js/backend.js，於瀏覽器內執行） ---------- */
// 一般函式：直接取得模擬後端回傳的陣列，資料保存在本機。
function api(url, options) {
  if (options === undefined) options = {};

  var token = Auth.token();
  var result = Backend.handle(options.method || 'GET', url, options.body, token);
  var status = result[0];
  var data = result[1];
  if (status === 401 && token) Auth.clear(); // 登入過期
  if (status >= 400) throw new Error(data.error || '發生錯誤');
  return data;
}

/* ---------- 會員登入狀態（存在 localStorage） ---------- */
// [進階] localStorage / JSON 模擬登入狀態，Auth 是課內物件概念。
var Auth = {
  token: function () { return (localStorage.getItem('token')); },
  user: function () { return (JSON.parse(localStorage.getItem('user') || 'null')); },
  set: function (token, user) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); },
  setUser: function (user) { localStorage.setItem('user', JSON.stringify(user)); },
  clear: function () { localStorage.removeItem('token'); localStorage.removeItem('user'); },
  logout: function () { try { api('/api/logout', { method: 'POST' }); } catch (e) {} this.clear(); location.href = 'index.html'; },
  requireLogin: function () {
    if (!this.token()) { location.href = 'member.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return false; }
    return true;
  }
};

/* ---------- 購物車（存在 localStorage） ---------- */
// [進階] localStorage / JSON 保存購物車，數量與總金額使用課內陣列及計算。
var Cart = {
  items: function () { return (JSON.parse(localStorage.getItem('cart') || '[]')); },
  save: function (items) { localStorage.setItem('cart', JSON.stringify(items)); updateCartBadge(); },
  add: function (id, qty) {
  if (qty === undefined) qty = 1;

    var items = this.items();
    var found = false;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { items[i].qty += qty; found = true; break; }
    }
    if (!found) items.push({ id: id, qty: qty });
    this.save(items);
  },
  setQty: function (id, qty) {
    var items = this.items();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) items[i].qty = qty;
    }
    this.save(items);
  },
  remove: function (id) {
    var items = this.items();
    var remaining = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].id !== id) remaining.push(items[i]);
    }
    this.save(remaining);
  },
  clear: function () { this.save([]); },
  count: function () {
    var items = this.items();
    var total = 0;
    for (var i = 0; i < items.length; i++) {
      total = total + items[i].qty;
    }
    return total;
  }
};
function updateCartBadge() { CourseList.forEach($$('.cart-badge'), function (b) { return (b.textContent = Cart.count()); }); }

/* ---------- 收藏 ---------- */
// 收藏商品 ID 存在陣列，indexOf 判斷有無收藏。
var favoriteIds = (Auth.user() || {}).favorites || [];
function toggleFavorite(id, btn) {
  if (!Auth.token()) { toast('請先登入會員才能收藏商品'); setTimeout(function () { return (Auth.requireLogin()); }, 900); return; }
  try {
    var r = api('/api/favorites/' + id, { method: 'POST' });
    favoriteIds = r.favorites.slice();
    var u = Auth.user(); u.favorites = r.favorites; Auth.setUser(u);
    CourseList.forEach($$((".fav-btn[data-id=\"" + String(id) + "\"]")), function (b) { return (b.classList.toggle('active', r.added)); });
    toast(r.added ? '已加入收藏 ♥' : '已取消收藏');
    if (btn && btn.dataset.onremove && !r.added) { if (typeof window[btn.dataset.onremove] === 'function') window[btn.dataset.onremove](); }
  } catch (e) { toast(e.message); }
}

/* ---------- 商品圖與商品卡片 ---------- */
var CATEGORY_ICON = { acoustic: '🎸', electric: '🎸', keyboard: '🎹', drum: '🥁', strings: '🎻', amps: '<svg class="category-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M9 5V3h6v2M3 10h18M7 7.5h.01m4 0h.01m4 0h.01M7 13h10M7 16h10"/></svg>', studio: '<svg class="category-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8M9 6h6m-6 4h6"/></svg>', accessory: '🎧', course: '📖' };
var CATEGORY_NAME = { acoustic: '木吉他', electric: '電吉他', keyboard: '鍵盤樂器', drum: '爵士鼓', strings: '弦樂', amps: '音箱與效果器', studio: '錄音與音響設備', accessory: '樂器周邊配件', course: '教學課程' };

Object.defineProperty(CATEGORY_NAME, 'guitar', { value: '木吉他及電吉他', enumerable: false });

// 各商品的獨立正反面示意圖，依 SKU 與型號綁定；不以品牌或類別借用其他型號。
var MODEL_PHOTOS = {
  "E2001": ["Marshall MG15G", "gear-amps-1.png", 0, 3, 1.54815, 309.62963, 0.00000],
  "E2002": ["Marshall DSL40CR", "gear-amps-1.png", 1, 3, 1.45814, 291.62791, 49.15049],
  "E2003": ["Fender Mustang LT25", "gear-amps-1.png", 2, 3, 1.49642, 299.28401, 100.00000],
  "E2004": ["BOSS GT-1000", "gear-amps-2.png", 0, 3, 1.50120, 304.33735, 0.00000],
  "E2005": ["VOX AC15C1", "gear-amps-2.png", 1, 3, 1.43218, 290.34483, 50.12077],
  "E2006": ["Shure SM7B", "gear-amps-2.png", 2, 3, 1.50847, 305.81114, 100.00000],
  "E2007": ["Focusrite Scarlett 2i2 4th Gen", "gear-studio.png", 0, 3, 1.73857, 369.14286, 0.00000],
  "E2008": ["Yamaha HS5", "gear-studio.png", 1, 3, 1.07699, 228.67257, 48.14305],
  "E2009": ["AKAI MPK Mini MK3", "gear-studio.png", 2, 3, 1.61406, 342.70557, 100.00000],
  "E2010": ["D'Addario EXL110", "gear-acc-1.png", 0, 3, 1.26979, 268.75000, 0.00000],
  "E2011": ["Dunlop Tortex Standard 0.73mm", "gear-acc-1.png", 1, 3, 1.37585, 291.19639, 56.67060],
  "E2012": ["Kyser Quick-Change Capo", "gear-acc-1.png", 2, 3, 1.66076, 351.49864, 100.00000],
  "E2013": ["Hercules GS414B PLUS", "gear-acc-2.png", 0, 3, 1.04500, 209.00000, 0.00000],
  "E2014": ["Vic Firth American Classic 5A", "gear-acc-2.png", 1, 3, 3.48333, 696.66667, 55.86592],
  "E2015": ["Fender Professional Series 10ft Instrument Cable", "gear-acc-2.png", 2, 3, 1.32278, 264.55696, 100.00000],
  "A0001": ["Yamaha FG800", "guitar-a1.png", 0, 3, 1],
  "G1001": ["Yamaha F310", "guitar-a1.png", 1, 3, 1],
  "G1002": ["Yamaha C40", "guitar-a1.png", 2, 3, 1],
  "A0003": ["Taylor GS Mini", "guitar-a2.png", 0, 3, 1],
  "G1003": ["Taylor GS Mini Mahogany", "guitar-a2.png", 1, 3, 1],
  "G1004": ["Taylor 214ce", "guitar-a2.png", 2, 3, 1],
  "G1005": ["Martin D-28", "guitar-a3.png", 0, 3, 1],
  "G1006": ["Martin LX1 Little Martin", "guitar-a3.png", 1, 3, 1],
  "G1007": ["Takamine GD20", "guitar-a3.png", 2, 3, 1],
  "G1008": ["Cort Earth 70", "guitar-a4.png", 0, 2, 0.9486, 207.5949],
  "G1009": ["Fender CD-60S", "guitar-a4.png", 1, 2, 0.8816, 192.9412],
  "A0002": ["Fender Player Stratocaster", "guitar-e1.png", 0, 3, 1],
  "G1010": ["Fender Player II Stratocaster", "guitar-e1.png", 1, 3, 1],
  "G1011": ["Fender Player II Telecaster", "guitar-e1.png", 2, 3, 1],
  "A0004": ["Gibson Les Paul Standard 50s", "guitar-e2.png", 0, 3, 1],
  "G1012": ["Gibson Les Paul Standard '60s", "guitar-e2.png", 1, 3, 1],
  "G1013": ["Gibson SG Standard", "guitar-e2.png", 2, 3, 1],
  "G1014": ["Ibanez RG421", "guitar-e3.png", 0, 3, 1],
  "G1015": ["Ibanez GRX70QA", "guitar-e3.png", 1, 3, 1],
  "G1016": ["Yamaha Pacifica 112V", "guitar-e3.png", 2, 3, 1],
  "G1017": ["Epiphone Les Paul Standard 50s", "guitar-e4.png", 0, 3, 1],
  "G1018": ["Squier Classic Vibe '50s Stratocaster", "guitar-e4.png", 1, 3, 1],
  "G1019": ["PRS SE Custom 24", "guitar-e4.png", 2, 3, 1],
  'A0014': ["D'Addario EJ16",'models-accessories.png',0,3,1],
  'A0015': ['BOSS TU-3','models-accessories.png',1,3,1],
  'A0016': ['Audio-Technica ATH-M50x','models-accessories.png',2,3,1],
  'A0008': ['Pearl Roadshow','models-drums.png',0,2,0.989],
  'A0009': ['Roland TD-07KV','models-drums.png',1,2,0.989],
  'A0005': ['Yamaha P-145','models-keys.png',0,3,2.25],
  'A0006': ['Roland FP-30X','models-keys.png',1,3,2.25],
  'A0007': ['Casio CT-S300','models-keys.png',2,3,2.25],
  'A0011': ['Stentor 1500 Student II','models-strings.png',0,3,1],
  'A0012': ['Kala KA-15S','models-strings.png',1,3,1],
  'A0013': ['Yamaha VC5S','models-strings.png',2,3,1],
};
var MODEL_REFERENCES = {
  "E2001": "https://www.marshall.com/us/en/product/mg15g-combo?color=black%2Band%2Bgold&pid=1007046",
  "E2002": "https://www.marshall.com/tr/en/product/dsl40-combo?pid=DSL40CR-E",
  "E2003": "https://intl.fender.com/products/mustang-lt25",
  "E2004": "https://tw.boss.info/products/gt-1000/",
  "E2005": "https://voxamps.com/en-gb/product/ac15-custom/",
  "E2006": "https://info.shure.com/en-US/products/microphones/sm7b",
  "E2007": "https://focusrite.com/products/scarlett-2i2",
  "E2008": "https://tw.yamaha.com/zh/audio/music-audio-production/products/studio-monitors/hs-series/",
  "E2009": "https://cdn.inmusicbrands.com/akai/mpk3mini/MPK-mini-Quickstart-Guide-v1_3.pdf",
  "E2010": "https://www.daddario.com/products/exl110-xl-nickel-wound-electric-guitar-strings-regular-light-10-46?variant=43243608440897",
  "E2011": "https://www.jimdunlop.com/tortex-standard-pick-73mm/",
  "E2012": "https://kysermusical.com/products/acoustic-guitar-capo",
  "E2013": "https://www.herculesstands.com/files/file_pool/1/0o141122163744151623/hercules_product%20comparison_gs.pdf",
  "E2014": "https://vicfirth.com/collections/vic-firth-category-sticks-drum-set/products/american-classic-5a",
  "E2015": "https://www.fender.com/products/professional-series-instrument-cables?variant=45940700741854",
  "A0016": "https://docs.audio-technica.com/eu/M-Series_leaflet_ENG_L00053_V1.0.pdf",
  "A0001": "https://tw.yamaha.com/zh/musical-instruments/guitars-basses-amps/products/acoustic-guitars/fg-series/fg-800/lineup.html",
  "G1001": "https://tw.yamaha.com/zh/musical-instruments/guitars-basses-amps/products/acoustic-guitars/f-fx/lineup.html",
  "G1002": "https://tw.yamaha.com/zh/musical-instruments/guitars-basses-amps/products/classical-nylon-guitars/c-cx/",
  "A0003": "https://www.taylorguitars.com/guitars/acoustic/gs-mini",
  "G1003": "https://www.taylorguitars.com/guitars/acoustic/gs-mini-mahogany",
  "G1004": "https://www.taylorguitars.com/guitars/acoustic/214ce",
  "G1005": "https://www.martinguitar.com/10Y25D28.html",
  "G1006": "https://www.martinguitar.com/11LX1.html",
  "G1007": "https://www.takamine.com/gd20-ns",
  "G1008": "https://www.cortguitars.com/dp/earth70/",
  "G1009": "https://www.fender.com/products/cd-60s-dreadnought",
  "A0002": "https://www.fender.com/newsroom/271748-new-fender-gear-equips-players-with-innovative-design-and-timeless-craftsmanship-for-2023/",
  "G1010": "https://www.fender.com/products/player-ii-stratocaster?variant=45947062911198",
  "G1011": "https://www.fender.com/products/player-ii-telecaster",
  "A0004": "https://www.gibson.com/products/gibson-les-paul-standard-50s-goldtop?view=gibson",
  "G1012": "https://www.gibson.com/products/gibson-les-paul-standard-60s-figured-top-iced-tea",
  "G1013": "https://www.gibson.com/products/gibson-sg-standard-ebony?view=gibson",
  "G1014": "https://www.ibanez.com/eu/products/detail/rg421_1p_06.html",
  "G1015": "https://www.ibanez.com/usa/products/detail/grx70qa_5y_02.html",
  "G1016": "https://tw.yamaha.com/zh/musical-instruments/guitars-basses-amps/products/electric-guitars/pacifica/lineup.html",
  "G1017": "https://www.gibson.com/products/epiphone-les-paul-standard-50s-bourbon-burst?view=epiphone",
  "G1018": "https://www.fender.com/products/classic-vibe-50s-stratocaster",
  "G1019": "https://eu.prsguitars.com/electrics/model/se_custom_24",
  "A0005": "https://tw.yamaha.com/zh/musical-instruments/pianos/products/p-series/",
  "A0006": "https://tw.roland.com/products/fp-30x/",
  "A0007": "https://www.casio.com/us/electronic-musical-instruments/product.CT-S300/",
  "A0008": "https://pearldrum.com/en/products/drum-sets/roadshow/roadshow",
  "A0009": "https://tw.roland.com/products/td-07kv/",
  "A0011": "https://www.stentor-music.com/products/stentor-student-ii-violin-outfit-1500.html",
  "A0012": "https://kalabrand.com/products/ka-15s",
  "A0013": "https://usa.yamaha.com/musical-instruments/strings/products/acoustic-strings/vc5s/",
  "A0014": "https://www.daddario.com/collections/all-products/products/ej16-phosphor-bronze-acoustic-guitar-strings-light-12-53",
  "A0015": "https://tw.boss.info/products/tu-3/"
};
function modelPhoto(p) {
  var seed = CourseList.find(SEED_DATA.products, function (x) { return (x.sku === p.sku && x.brand === p.brand && (x.name === p.name || (MODEL_PHOTOS[x.sku] && MODEL_PHOTOS[x.sku][0] === p.name))); });
  if (!seed) return null; // 品牌或型號經後台更改後，不能沿用不相符的照片
  return MODEL_PHOTOS[seed.sku] || null;
}
function galleryCount(p) { return p && !p.image && modelPhoto(p) ? 2 : 1; }
// [進階] 以 SKU 配對圖片、CSS 背景裁切來顯示同張圖的不同商品。
function productArt(p, view, label) {
  if (view === undefined) view = 0;
  if (label === undefined) label = '';

  if (p.image) {
    return ("<div class=\"art model-art\"><img src=\"" + String(esc(p.image)) + "\" alt=\"" + String(esc(p.name)) + "\"></div>");
  }
  var entry = modelPhoto(p);
  if (entry) {
    var file = entry[1];
    var row = entry[2];
    var rows = entry[3];
    var ratio = entry[4];
    var verticalSize = entry[5];
    if (verticalSize === undefined) verticalSize = rows * 100;
    var customY = entry[6];
    var side = view === 1 ? '背面' : '正面';
    var y = customY == null ? (rows > 1 ? 100 * row/(rows-1) : 0) : customY;
    return ("<div class=\"art model-art\"><div class=\"model-photo" + String(file.startsWith('guitar-') ? ' white-backdrop' : '') + "\" role=\"img\" aria-label=\"" + String(esc(p.name)) + " " + String(side) + "\" style=\"--photo-ratio:" + String(ratio) + ";--photo-size:200% " + String(verticalSize) + "%;--photo-pos:" + String(view===1?100:0) + "% " + String(y) + "%;background-image:url('images/" + String(file) + "')\"></div></div>");
  }
  var pending = ['A0010','A0017'].includes(p.sku) ? '型號待確認' : p.category === 'course' ? '教學課程' : '商品圖片待確認';
  return ("<div class=\"art art-empty\"><span>" + String(esc(pending)) + "</span></div>");
}
function shade(hex, amt) { // 把顏色調亮一點
  var n = parseInt(hex.replace('#', ''), 16);
  var f = function (v) { return (Math.min(255, v + amt)); };
  return ("rgb(" + String(f(n >> 16)) + "," + String(f((n >> 8) & 255)) + "," + String(f(n & 255)) + ")");
}
var HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.3 5 6.8 5c2 0 3.4 1.1 4.2 2.3h2C13.8 6.1 15.2 5 17.2 5c3.5 0 5.6 3.6 4.3 6.8C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';

// 課內：利用 + 組合 HTML 字串與商品資料。
function productCard(p, opts) {
  if (opts === undefined) opts = {};

  return ("<div class=\"product-card\">\n" +
           "    <button class=\"fav-btn " +
           String(favoriteIds.indexOf(p.id) !== -1 ? 'active' : '') +
           "\" data-id=\"" +
           String(p.id) +
           "\" " +
           String(opts.onremove ? ("data-onremove=\"" + String(opts.onremove) + "\"") : '') +
           " aria-label=\"收藏\">" +
           String(HEART) +
           "</button>\n" +
           "    " +
           String(p.stock <= 0 ? '<span class="soldout">已售完</span>' : '') +
           "\n" +
           "    <a href=\"product.html?id=" +
           String(p.id) +
           "\">\n" +
           "      " +
           String(productArt(p, 0, p.image ? '' : p.brand)) +
           "\n" +
           "    </a>\n" +
           "    <a class=\"info\" href=\"product.html?id=" +
           String(p.id) +
           "\">\n" +
           "      <span class=\"brand\">" +
           String(esc(p.brand)) +
           "</span>\n" +
           "      <span class=\"name\">" +
           String(esc(p.name)) +
           "</span>\n" +
           "      " +
           String(p.reviewCount ? ("<span class=\"stars\">" + String(stars(p.rating)) + " <small>(" + String(p.reviewCount) + ")</small></span>") : '') +
           "\n" +
           "      <span class=\"price\">" +
           String(money(p.price)) +
           "</span>\n" +
           "    </a>\n" +
           "  </div>");
}
document.addEventListener('click', function (e) {
  var fav = e.target.closest('.fav-btn');
  if (fav) { e.preventDefault(); toggleFavorite(Number(fav.dataset.id), fav); }
});

/* ---------- 共用版面：header / nav / footer / 客服 ---------- */
var ICONS = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 3h3l2.5 12h11l2.5-9H6.3"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H9l-5 4z" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="10.5" r="1" fill="currentColor"/><circle cx="15" cy="10.5" r="1" fill="currentColor"/></svg>'
};

// 課內：DOM 動態建立全站共用頁首與頁尾；[進階] 多行 HTML 樣板、Cookie 偏好及訪客計數。
function renderLayout() {
  var user = Auth.user();
  document.body.insertAdjacentHTML('afterbegin', ("\n" +
    "    <header class=\"site-header\"><div class=\"inner\">\n" +
    "      <div><button class=\"icon-btn\" id=\"menuBtn\" aria-label=\"選單\">" +
    String(ICONS.menu) +
    "</button></div>\n" +
    "      <a href=\"index.html\" class=\"logo\"><span class=\"brand-symbol\" aria-hidden=\"true\"></span><span class=\"brand-wordmark\">RESONA <small>MUSIC</small></span></a>\n" +
    "      <div class=\"header-right\">\n" +
    "        <a class=\"icon-btn\" href=\"member.html\" aria-label=\"會員\" title=\"" +
    String(user ? esc(user.name) : '會員登入') +
    "\">" +
    String(ICONS.user) +
    "</a>\n" +
    "        <a class=\"icon-btn\" href=\"cart.html\" aria-label=\"購物車\">" +
    String(ICONS.cart) +
    "<span class=\"cart-badge\">0</span></a>\n" +
    "      </div>\n" +
    "    </div><nav class=\"resona-nav\" aria-label=\"主要導覽\"><a href=\"index.html\">首頁</a><a href=\"products.html\">全部商品</a>" +
    String(CourseList.map(Object.entries(CATEGORY_NAME), function (_courseInput1) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<a href=\"products.html?category=" + String(k) + "\">" + String(esc(v)) + "</a>")); }).join('')) +
    "<a href=\"news.html\">最新消息</a><a href=\"guestbook.html\">留言板</a><a href=\"guides.html\">選購指南</a><a href=\"about.html\">關於我們</a></nav></header>\n" +
    "    <div class=\"nav-mask\" id=\"navMask\"></div>\n" +
    "    <nav class=\"side-nav\" id=\"sideNav\">\n" +
    "      <div class=\"nav-head\"><strong>" +
    String(user ? '嗨，' + esc(user.name) : '歡迎光臨') +
    "</strong><button class=\"icon-btn\" id=\"navClose\">✕</button></div>\n" +
    "      <h4>商品分類</h4>\n" +
    "      " +
    String(CourseList.map(Object.entries(CATEGORY_NAME), function (_courseInput2) { var k = _courseInput2[0]; var v = _courseInput2[1]; return (("<a href=\"products.html?category=" + String(k) + "\">" + String(CATEGORY_ICON[k]) + " " + String(v) + "</a>")); }).join('')) +
    "\n" +
    "      <a href=\"products.html\">🛍️ 全部商品</a>\n" +
    "      <h4>網站功能</h4>\n" +
    "      <a href=\"index.html\">🏠 首頁</a>\n" +
    "      <a href=\"guestbook.html\">💬 留言板</a>\n" +
    "      <a href=\"news.html\">📰 最新消息</a>\n" +
    "      <a href=\"guides.html\">編輯專欄與選購指南</a>\n" +
    "      <a href=\"team.html\">👥 組員介紹與心得</a>\n" +
    "      <a href=\"member.html\">👤 會員中心</a>\n" +
    "      <a href=\"member.html?tab=favorites\">♥ 我的收藏</a>\n" +
    "      <a href=\"member.html?tab=orders\">📦 訂單查詢</a>\n" +
    "      <a href=\"member.html?tab=reviews\">★ 我的評價</a>\n" +
    "      <a href=\"member.html?tab=coupons\">🎫 會員優惠</a>\n" +
    "      <a href=\"cart.html\">🛒 購物車</a>\n" +
    "      <a href=\"about.html\">ℹ️ 關於我們</a>\n" +
    "      " +
    String(user && user.role === 'admin' ? '<a href="admin.html">⚙️ 後台管理</a>' : '') +
    "\n" +
    "      " +
    String(user ? '<a href="#" id="logoutLink">🚪 登出</a>' : '<a href="member.html">🔑 登入 / 註冊</a>') +
    "\n" +
    "    </nav>"));

  document.body.insertAdjacentHTML('beforeend', ("\n" +
    "    <footer class=\"site-footer\">\n" +
    "      <div class=\"inner\">\n" +
    "        <div class=\"col\"><h5>公司資訊</h5><a href=\"about.html\">關於我們</a><a href=\"team.html\">組員介紹與心得</a><a href=\"about.html#store\">門市資訊</a></div>\n" +
    "        <div class=\"col\"><h5>顧客服務</h5><a href=\"guestbook.html\">中文留言板</a><a href=\"member.html?tab=orders\">訂單查詢</a><a href=\"news.html\">最新消息</a><a href=\"guides.html\">選購指南</a></div>\n" +
    "        <div class=\"col\"><h5>會員與法規</h5><a href=\"member.html?tab=register\">加入會員</a><a href=\"about.html#rights\">會員優惠與權益</a><a href=\"about.html#privacy\">個資與 Cookie 聲明</a></div>\n" +
    "      </div>\n" +
    "      <div class=\"copyright\">© 2026 RESONA MUSIC 樂器線上商城｜多媒體程式設計期末專案<br>\n" +
    "        <span class=\"counter-badge\">累積訪客：<span class=\"visit-count\">0</span> 人次</span></div>\n" +
    "    </footer>\n" +
    "    <div class=\"cookie-banner hidden\" id=\"cookieBanner\">\n" +
    "      <p>為提供購物體驗與登入狀態，本網站會在瀏覽器儲存必要資料（localStorage）及 Cookie 偏好（詳見 <a href=\"about.html#privacy\">個資保護與 Cookie 聲明</a>）。</p>\n" +
    "      <div class=\"cookie-actions\">\n" +
    "        <button type=\"button\" class=\"btn btn-outline btn-sm\" style=\"color:#fff;border-color:#fff;background:none\" data-consent=\"essential\">僅必要 Cookie</button>\n" +
    "        <button type=\"button\" class=\"btn btn-primary btn-sm\" data-consent=\"all\">同意全部</button>\n" +
    "      </div>\n" +
    "    </div>\n" +
    "    <button class=\"chat-fab\" id=\"chatFab\" aria-label=\"線上客服\">" +
    String(ICONS.chat) +
    "</button>\n" +
    "    <div class=\"chat-box hidden\" id=\"chatBox\">\n" +
    "      <header><strong>線上客服</strong><button id=\"chatClose\">✕</button></header>\n" +
    "      <div class=\"chat-log\" id=\"chatLog\"><div class=\"m bot\">您好！我是樂器商城小幫手 🎵 有什麼可以幫您的嗎？</div></div>\n" +
    "      <div class=\"quick\">" +
    String(CourseList.map(['運費', '付款方式', '退換貨', '查詢訂單', '門市地址'], function (q) { return (("<button>" + String(q) + "</button>")); }).join('')) +
    "</div>\n" +
    "      <form id=\"chatForm\"><input placeholder=\"輸入訊息…\" autocomplete=\"off\"><button>送出</button></form>\n" +
    "    </div>"));

  // 選單開關
  var open = function (v) { $('#sideNav').classList.toggle('open', v); $('#navMask').classList.toggle('open', v); };
  $('#menuBtn').onclick = function () { return (open(true)); };
  $('#navClose').onclick = $('#navMask').onclick = function () { return (open(false)); };
  var lo = $('#logoutLink'); if (lo) lo.onclick = function (e) { e.preventDefault(); Auth.logout(); };

  // 客服
  var box = $('#chatBox');
  $('#chatFab').onclick = function () { return (box.classList.toggle('hidden')); };
  $('#chatClose').onclick = function () { return (box.classList.add('hidden')); };
  var ask = function (text) {
    var log = $('#chatLog');
    log.insertAdjacentHTML('beforeend', ("<div class=\"m me\">" + String(esc(text)) + "</div>"));
    log.scrollTop = log.scrollHeight;
    var r;
    try { r = api('/api/chat', { method: 'POST', body: { message: text } }); }
    catch (e) { r = { reply: '連線失敗，請稍後再試。' }; }
    setTimeout(function () { log.insertAdjacentHTML('beforeend', ("<div class=\"m bot\">" + String(esc(r.reply)) + "</div>")); log.scrollTop = log.scrollHeight; }, 400);
  };
  $('#chatForm').onsubmit = function (e) { e.preventDefault(); var i = $('input', e.target); if (i.value.trim()) { ask(i.value.trim()); i.value = ''; } };
  CourseList.forEach($$('.quick button'), function (b) { return (b.onclick = function () { return (ask(b.textContent)); }); });

  updateCartBadge();

  // 訪客計數：每次開啟瀏覽器分頁只算一次
  var counted = sessionStorage.getItem('visitCounted');
  try {
    var r = api('/api/counter', { method: counted ? 'GET' : 'POST' });
    sessionStorage.setItem('visitCounted', '1');
    CourseList.forEach($$('.visit-count'), function (el) { return (el.textContent = r.count.toLocaleString()); });
  } catch (e) { console.log(e.message); }

  window.addEventListener('storage', function (e) {
    if (e.key === 'musicshop_counter' || e.key === null) {
      try {
        var r = api('/api/counter');
        CourseList.forEach($$('.visit-count'), function (el) { el.textContent = Number(r.count).toLocaleString(); });
      } catch (err) {}
    }
  });

  // Cookie 同意提示
  if (!localStorage.getItem('cookieConsent')) $('#cookieBanner').classList.remove('hidden');
  CourseList.forEach($$('[data-consent]'), function (b) { return (b.onclick = function () {
    localStorage.setItem('cookieConsent', b.dataset.consent);
    $('#cookieBanner').classList.add('hidden');
  }); });
}

// 搜尋列（index、products、product 頁共用）
function searchBarHTML(value) {
  if (value === undefined) value = '';

  return ("<form class=\"search-bar\" action=\"products.html\">" + String(ICONS.search) + "<input name=\"q\" placeholder=\"搜尋商品或品牌…\" value=\"" + String(esc(value)) + "\"></form>");
}

if (!document.body.dataset.noLayout) renderLayout();

// 商品列表：逐一建立卡片，再將 HTML 放到頁面。
function renderProductCards(products) {
  var html = '';
  for (var i = 0; i < products.length; i++) {
    html += productCard(products[i]);
  }
  return html;
}
