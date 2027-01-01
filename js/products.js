/* V26 前台基礎課程版
 * 商品清單：for、for...in、if、function、DOM。進階：URLSearchParams、history.replaceState。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 商品列表頁：分類、搜尋、篩選、排序 */
// [進階] 讀取網址參數以保留商品分類、篩選和排序。
var params = new URLSearchParams(location.search);
$('#search').innerHTML = searchBarHTML(params.get('q') || '');
var filterNames = ['brand', 'min', 'max', 'sort'];
for (var i = 0; i < filterNames.length; i++) {
  var key = filterNames[i];
  if (params.get(key)) $('#' + key).value = params.get(key);
}

function renderHead() {
  var cat = params.get('category'), q = params.get('q');
  var title = cat ? CATEGORY_NAME[cat] : q ? ("搜尋「" + String(q) + "」") : '全部商品';
  $('#breadcrumb').innerHTML = ("<a href=\"index.html\">🏠 首頁</a> › <a href=\"products.html\">樂器分類</a> › <span>" + String(esc(title)) + "</span>");
  document.title = title + '｜RESONA MUSIC';
  var html = '<a href="products.html" class="' + (!cat ? 'active' : '') + '">全部</a>';
  // for...in 逐一讀取分類物件的屬性。
  for (var k in CATEGORY_NAME) {
    var active = '';
    if (cat === k) active = 'active';
    html += '<a href="products.html?category=' + k + '" class="' + active + '">' +
      CATEGORY_ICON[k] + ' ' + CATEGORY_NAME[k] + '</a>';
  }
  $('#chips').innerHTML = html;
}

// 取得清單，再用 for 迴圈建立商品卡片。
function load() {
  for (var i = 0; i < filterNames.length; i++) {
    var k = filterNames[i];
    var v = $('#' + k).value;
    if (v) params.set(k, v);
    else params.delete(k);
  }
  history.replaceState(null, '', '?' + params.toString());
  var list = api('/api/products?' + params.toString());
  $('#count').textContent = ("共 " + String(list.length) + " 項商品");
  $('#list').innerHTML = list.length ? renderProductCards(list)
    : '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div>找不到符合條件的商品，換個關鍵字試試看吧！</div>';
}

function initProducts() {
  var brands = api('/api/brands');
  var html = '';
  for (var i = 0; i < brands.length; i++) {
    html += '<option>' + esc(brands[i]) + '</option>';
  }
  $('#brand').insertAdjacentHTML('beforeend', html);
  if (params.get('brand')) $('#brand').value = params.get('brand');
  renderHead();
  load();
}
initProducts();
for (var i = 0; i < filterNames.length; i++) {
  $('#' + filterNames[i]).onchange = load;
}
