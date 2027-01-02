






// URLSearchParams 取得網址中的分類、搜尋字詞及篩選條件。
const params = new URLSearchParams(location.search);
$('#search').innerHTML = searchBarHTML(params.get('q') || '');
CourseList.forEach(['brand', 'min', 'max', 'sort'], function (k) { if (params.get(k)) $('#' + k).value = params.get(k); });

// 根據目前分類或搜尋字詞更新標題及分類選單。
function renderHead() {
  var cat = params.get('category'), q = params.get('q');
  // ? : 為條件運算子，依判斷結果選擇兩種值之一。
  var title = cat ? CATEGORY_NAME[cat] : q ? ("搜尋「" + String(q) + "」") : '全部商品';
  $('#breadcrumb').innerHTML = ("<a href=\"index.html\">🏠 首頁</a> › <a href=\"pages/products.html\">樂器分類</a> › <span>" + String(esc(title)) + "</span>");
  document.title = title + '｜RESONA MUSIC';
  $('#chips').innerHTML = ("<a href=\"pages/products.html\" class=\"" + String(!cat ? 'active' : '') + "\">全部</a>") +
    CourseList.map(Object.entries(CATEGORY_NAME), function (_courseInput1) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<a href=\"pages/products.html?category=" + String(k) + "\" class=\"" + String(cat === k ? 'active' : '') + "\">" + String(CATEGORY_ICON[k]) + " " + String(v) + "</a>")); }).join('');
}


// 整理品牌、最低價、最高價及排序條件，等待符合條件的商品資料。
async function load() {
  CourseList.forEach(['brand', 'min', 'max', 'sort'], function (k) {
    var v = $('#' + k).value;
    v ? params.set(k, v) : params.delete(k);
  });
  // history.replaceState 更新網址而不重新整理頁面。
  // 使用目前頁面的網址，避免 <base href="../"> 將網址變成網站根目錄。
  var pageUrl = new URL(location.href);
  pageUrl.search = params.toString();
  pageUrl.hash = '';
  try {
    history.replaceState(null, '', pageUrl.href);
  } catch (err) {
    // 部分本機瀏覽環境不允許修改網址，仍繼續載入頁面資料。
    console.warn('無法更新網址參數', err);
  }
  var list = await api('/api/products?' + params.toString());
  $('#count').textContent = ("共 " + String(list.length) + " 項商品");
  // CourseList.map 將每項商品轉成卡片 HTML，join 合併成一段文字。
  $('#list').innerHTML = list.length ? CourseList.map(list, function (p) { return (productCard(p)); }).join('')
    : '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div>找不到符合條件的商品，換個關鍵字試試看吧！</div>';
}

// 立即執行的非同步函式：先載入品牌，再顯示商品。
(async function () {
  var brands = await api('/api/brands');
  $('#brand').insertAdjacentHTML('beforeend', CourseList.map(brands, function (b) { return (("<option>" + String(esc(b)) + "</option>")); }).join(''));
  if (params.get('brand')) $('#brand').value = params.get('brand');
  renderHead();
  load();
})();
// 篩選或排序欄位改變時重新執行 load。
CourseList.forEach(['brand', 'sort'], function (k) { return ($('#' + k).onchange = load); });
CourseList.forEach(['min', 'max'], function (k) { return ($('#' + k).onchange = load); });
