/* 課程版 V24｜商品列表：表單篩選、迴圈建立商品卡片、DOM 事件。
進階保留：async/await、URLSearchParams、history.replaceState、解構。
課內：Ch01–06 的傳統 function、var、if/else、陣列、迴圈、DOM。
CourseList 是本專題自訂的 for 迴圈工具（見 course-helpers.js）；let/const 用於保留區塊作用域。
標註進階的語法為維持原功能而保留，不需假稱為課堂教過。 */
/* 商品列表頁：分類、搜尋、篩選、排序 */
// [進階] 讀取網址參數以保留商品分類、篩選和排序。
const params = new URLSearchParams(location.search);
$('#search').innerHTML = searchBarHTML(params.get('q') || '');
CourseList.forEach(['brand', 'min', 'max', 'sort'], function (k) { if (params.get(k)) $('#' + k).value = params.get(k); });

function renderHead() {
  var cat = params.get('category'), q = params.get('q');
  var title = cat ? CATEGORY_NAME[cat] : q ? ("搜尋「" + String(q) + "」") : '全部商品';
  $('#breadcrumb').innerHTML = ("<a href=\"index.html\">🏠 首頁</a> › <a href=\"products.html\">樂器分類</a> › <span>" + String(esc(title)) + "</span>");
  document.title = title + '｜RESONA MUSIC';
  $('#chips').innerHTML = ("<a href=\"products.html\" class=\"" + String(!cat ? 'active' : '') + "\">全部</a>") +
    CourseList.map(Object.entries(CATEGORY_NAME), function (_courseInput1) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<a href=\"products.html?category=" + String(k) + "\" class=\"" + String(cat === k ? 'active' : '') + "\">" + String(CATEGORY_ICON[k]) + " " + String(v) + "</a>")); }).join('');
}

// [進階] async/await 取得清單；商品卡片使用陣列與 DOM。
async function load() {
  CourseList.forEach(['brand', 'min', 'max', 'sort'], function (k) {
    var v = $('#' + k).value;
    v ? params.set(k, v) : params.delete(k);
  });
  history.replaceState(null, '', '?' + params.toString());
  var list = await api('/api/products?' + params.toString());
  $('#count').textContent = ("共 " + String(list.length) + " 項商品");
  $('#list').innerHTML = list.length ? CourseList.map(list, function (p) { return (productCard(p)); }).join('')
    : '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div>找不到符合條件的商品，換個關鍵字試試看吧！</div>';
}

(async function () {
  var brands = await api('/api/brands');
  $('#brand').insertAdjacentHTML('beforeend', CourseList.map(brands, function (b) { return (("<option>" + String(esc(b)) + "</option>")); }).join(''));
  if (params.get('brand')) $('#brand').value = params.get('brand');
  renderHead();
  load();
})();
CourseList.forEach(['brand', 'sort'], function (k) { return ($('#' + k).onchange = load); });
CourseList.forEach(['min', 'max'], function (k) { return ($('#' + k).onchange = load); });
