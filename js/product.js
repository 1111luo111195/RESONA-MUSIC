/* V26 前台基礎課程版
 * 商品：照片切換、規格、評價、數量、加入購物車。進階：圖片定位與網址參數。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 商品詳細頁 */
$('#search').innerHTML = searchBarHTML();
var id = Number(qs('id'));
var product, view = 0, currentTab = 'intro', myRating = 5;

// 模擬 API：載入商品與評價。
function init() {
  try {
    product = api('/api/products/' + id);
  } catch (e) {
    $('main').innerHTML = '<div class="empty"><div class="big">😢</div>找不到這個商品<br><br><a class="btn btn-primary" href="products.html">回商品列表</a></div>';
    return;
  }
  var p = product;
  document.title = p.name + '｜RESONA MUSIC';
  $('#breadcrumb').innerHTML = ("<a href=\"index.html\">🏠 首頁</a> › <a href=\"products.html?category=" + String(p.category) + "\">" + String(CATEGORY_NAME[p.category]) + "</a> › <span>" + String(esc(p.name)) + "</span>");
  $('#name').textContent = p.name;
  $('#sku').innerHTML = ("商品編號：" + String(esc(p.sku)) + "　｜　品牌：" + String(esc(p.brand)) + "" + String(p.reviewCount ? ("　｜　<span style=\"color:#d9a43a\">" + String(stars(p.rating)) + "</span> " + String(p.rating) + "") : '') + "");
  $('#price').innerHTML = ("<small>NT$</small> " + String(p.price.toLocaleString()) + "");
  $('#stock').textContent = p.stock > 0 ? ("庫存 " + String(p.stock) + " 件") : '已售完';
  if (p.stock <= 0) { $('#addCart').disabled = $('#buyNow').disabled = true; }
  $('#moreLink').href = 'products.html?category=' + p.category;
  updateFavBtn();
  renderGallery();
  var photoReference = $('#photoReference');
  var reference = !p.image && modelPhoto(p) ? MODEL_REFERENCES[p.sku] : null;
  if (!p.image && modelPhoto(p)) {
    photoReference.hidden = false;
    photoReference.innerHTML = '圖片為外觀參考，顏色及細節以實際商品為準。' + (p.demoCatalog ? ' 價格與庫存為展示資料。' : '') + (reference ? (" <a href=\"" + String(esc(reference)) + "\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"text-decoration:underline\">原廠型號參考</a>") : '');
  }
  renderTab();
  var sameCategory = api('/api/products?category=' + p.category);
  var related = [];
  for (var i = 0; i < sameCategory.length; i++) {
    if (sameCategory[i].id !== p.id && related.length < 4) related.push(sameCategory[i]);
  }
  $('#related').innerHTML = renderProductCards(related) || '<p class="empty">目前沒有相關商品</p>';
}

/* 圖片切換 */
function renderGallery() {
  var count = galleryCount(product);
  view = Math.min(view, count - 1);
  $('#mainImg').innerHTML = productArt(product, view);
  var html = '';
  if (count > 1) {
    for (var i = 0; i < 2; i++) {
      var active = '';
      if (i === view) active = 'active';
      var side = '背面';
      if (i === 0) side = '正面';
      html += '<button class="photo-view-thumb ' + active + '" aria-pressed="' + (i === view) +
        '" type="button" aria-label="查看' + side + '">' + productArt(product, i) +
        '<span>' + side + '</span></button>';
    }
  }
  $('#thumbs').innerHTML = html;
  var buttons = $$('#thumbs .photo-view-thumb');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].onclick = function () {
      if (this.getAttribute('aria-label') === '查看正面') view = 0;
      else view = 1;
      renderGallery();
    };
  }
  $('#imgPrev').hidden = $('#imgNext').hidden = count < 2;
}
$('#imgPrev').onclick = function () { if (product) { var n = galleryCount(product); view = (view+n-1)%n; renderGallery(); } };
$('#imgNext').onclick = function () { if (product) { view = (view+1)%galleryCount(product); renderGallery(); } };

/* 數量選擇器 */
var getQty = function () { return (Math.max(1, Math.min(product.stock, parseInt($('#qty').value) || 1))); };
$('#minus').onclick = function () { $('#qty').value = Math.max(1, getQty() - 1); };
$('#plus').onclick = function () { $('#qty').value = Math.min(product.stock, getQty() + 1); };
$('#qty').onchange = function () { $('#qty').value = getQty(); };

/* 收藏 / 購物車 / 立即購買 */
function updateFavBtn() {
  var on = favoriteIds.indexOf(id) !== -1;
  $('#favBtn').textContent = on ? '♥ 已收藏' : '♡ 加入收藏';
  $('#favBtn').style.color = on ? '#d64545' : '';
}
$('#favBtn').onclick = function () { toggleFavorite(id); updateFavBtn(); };
$('#addCart').onclick = function () {
  var inCart = 0;
  var items = Cart.items();
  for (var i = 0; i < items.length; i++) {
    if (items[i].id === id) { inCart = items[i].qty; break; }
  }
  if (inCart + getQty() > product.stock) return toast(("庫存不足，購物車已有 " + String(inCart) + " 件"));
  Cart.add(id, getQty());
  toast(("已加入購物車（" + String(getQty()) + " 件）"));
};
$('#buyNow').onclick = function () {
  // 立即購買：只結帳這個商品，不影響購物車
  sessionStorage.setItem('buyNow', JSON.stringify([{ id: id, qty: getQty() }]));
  location.href = Auth.token() ? 'checkout.html?mode=buynow' : 'member.html?redirect=' + encodeURIComponent('checkout.html?mode=buynow');
};

/* 分頁：產品介紹 / 商品規格 / 顧客評價 */
var tabButtons = $$('#tabs button');
for (var i = 0; i < tabButtons.length; i++) {
  tabButtons[i].onclick = function () {
    currentTab = this.dataset.tab;
    for (var j = 0; j < tabButtons.length; j++) {
      tabButtons[j].classList.toggle('active', tabButtons[j] === this);
    }
    renderTab();
  };
}
function renderTab() {
  var p = product, panel = $('#panel');
  if (currentTab === 'intro') {
    panel.innerHTML = ("<h4>產品介紹</h4><p>" + String(esc(p.description)) + "</p>");
  } else if (currentTab === 'spec') {
    var rows = Object.entries(p.specs || {});
    panel.innerHTML = ("<h4>商品規格</h4>") + (rows.length
      ? ("<table class=\"spec-table\">" +
          String(CourseList.map(rows, function (_courseInput1) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<tr><th>" + String(esc(k)) + "</th><td>" + String(esc(v)) + "</td></tr>")); }).join('')) +
          "\n" +
          "         <tr><th>品牌</th><td>" +
          String(esc(p.brand)) +
          "</td></tr><tr><th>商品編號</th><td>" +
          String(esc(p.sku)) +
          "</td></tr></table>")
      : '<p>暫無規格資料</p>');
  } else {
    panel.innerHTML = ("<h4>顧客評價 " +
    String(p.reviewCount ? ("（" + String(p.demoRating ? '示範' : '') + "平均 " + String(p.rating) + " 分，共 " + String(p.reviewCount) + " 則）") : '') +
    "</h4>\n" +
    "      " +
    String(p.reviews.length ? CourseList.map(p.reviews.slice().reverse(), function (r) { return (("\n" +
    "        <div class=\"review\"><div class=\"who\">" +
    String(r.demo ? '示範評價' : esc(r.user)) +
    " <span class=\"stars\">" +
    String(stars(r.rating)) +
    "</span></div>\n" +
    "        <div>" +
    String(esc(r.text)) +
    "</div><small style=\"color:var(--muted)\">" +
    String(r.date) +
    "</small></div>")); }).join('') : '<p style="color:var(--muted)">還沒有評價，成為第一個評價的人吧！</p>') +
    "\n" +
    "      <div style=\"margin-top:16px\">\n" +
    "        " +
    String(Auth.token() ? ("\n" +
    "          <strong>撰寫評價</strong>\n" +
    "          <div class=\"star-input\" id=\"starInput\">" +
    String(CourseList.map([1, 2, 3, 4, 5], function (i) { return (("<button data-v=\"" + String(i) + "\">" + String(i <= myRating ? '★' : '☆') + "</button>")); }).join('')) +
    "</div>\n" +
    "          <textarea class=\"form-control\" id=\"reviewText\" rows=\"3\" placeholder=\"分享你的使用心得…\"></textarea>\n" +
    "          <button class=\"btn btn-primary btn-sm\" id=\"sendReview\" style=\"margin-top:8px\">送出評價</button>")
        : '<a class="btn btn-outline btn-sm" href="member.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop() + location.search) + '">登入後撰寫評價</a>') +
    "\n" +
    "      </div>");
    CourseList.forEach($$('#starInput button'), function (b) { return (b.onclick = function () {
      myRating = Number(b.dataset.v);
      CourseList.forEach($$('#starInput button'), function (x, i) { return (x.textContent = i < myRating ? '★' : '☆'); });
    }); });
    var send = $('#sendReview');
    if (send) send.onclick = function () {
      try {
        product = api(("/api/products/" + String(id) + "/reviews"), { method: 'POST', body: { rating: myRating, text: $('#reviewText').value } });
        toast('感謝您的評價！');
        renderTab();
      } catch (e) { toast(e.message); }
    };
  }
}

init();
