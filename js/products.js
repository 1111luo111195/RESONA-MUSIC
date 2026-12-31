/* 商品列表頁：分類、搜尋、篩選、排序 */
const params = new URLSearchParams(location.search);
$('#search').innerHTML = searchBarHTML(params.get('q') || '');
['brand', 'min', 'max', 'sort'].forEach(k => { if (params.get(k)) $('#' + k).value = params.get(k); });

function renderHead() {
  const cat = params.get('category'), q = params.get('q');
  const title = cat ? CATEGORY_NAME[cat] : q ? `搜尋「${q}」` : '全部商品';
  $('#breadcrumb').innerHTML = `<a href="index.html">🏠 首頁</a> › <a href="products.html">樂器分類</a> › <span>${esc(title)}</span>`;
  document.title = title + '｜RESONA MUSIC';
  $('#chips').innerHTML = `<a href="products.html" class="${!cat ? 'active' : ''}">全部</a>` +
    Object.entries(CATEGORY_NAME).map(([k, v]) =>
      `<a href="products.html?category=${k}" class="${cat === k ? 'active' : ''}">${CATEGORY_ICON[k]} ${v}</a>`).join('');
}

async function load() {
  ['brand', 'min', 'max', 'sort'].forEach(k => {
    const v = $('#' + k).value;
    v ? params.set(k, v) : params.delete(k);
  });
  history.replaceState(null, '', '?' + params.toString());
  const list = await api('/api/products?' + params.toString());
  $('#count').textContent = `共 ${list.length} 項商品`;
  $('#list').innerHTML = list.length ? list.map(p => productCard(p)).join('')
    : '<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div>找不到符合條件的商品，換個關鍵字試試看吧！</div>';
}

(async () => {
  const brands = await api('/api/brands');
  $('#brand').insertAdjacentHTML('beforeend', brands.map(b => `<option>${esc(b)}</option>`).join(''));
  if (params.get('brand')) $('#brand').value = params.get('brand');
  renderHead();
  load();
})();
['brand', 'sort'].forEach(k => $('#' + k).onchange = load);
['min', 'max'].forEach(k => $('#' + k).onchange = load);
