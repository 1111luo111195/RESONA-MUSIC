/* V26 前台基礎課程版
 * 購物車：陣列、for 迴圈、if 判斷、加總、事件。進階：localStorage、JSON、事件委派。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 購物車：新增、刪除、修改數量、自動計算金額 */
var products = {};
var options;

// 取得商品資料，再用 for 迴圈計算金額。
function render() {
  var items = Cart.items();
  if (!items.length) {
    $('#items').innerHTML = '<div class="empty"><div class="big">🛒</div>購物車是空的<br><br><a class="btn btn-primary" href="products.html">去逛逛</a></div>';
    $('#summary').classList.add('hidden');
    $('#clearAll').classList.add('hidden');
    return;
  }
  // 從後端取得最新價格與庫存
  var all = api('/api/products');
  products = {};
  for (var i = 0; i < all.length; i++) {
    products[all[i].id] = all[i];
  }
  // 移除已下架商品
  var valid = [];
  for (var i = 0; i < items.length; i++) {
    if (products[items[i].id]) valid.push(items[i]);
  }
  if (valid.length !== items.length) { Cart.save(valid); toast('部分商品已下架，已從購物車移除'); }

  var cartHTML = '';
  var cartHTMLRows = valid;
  for (var cartHTMLIndex = 0; cartHTMLIndex < cartHTMLRows.length; cartHTMLIndex++) {
    var i = cartHTMLRows[cartHTMLIndex];
    var p = products[i.id];
    cartHTML += "<div class=\"cart-item\">\n" +
             "      <a href=\"product.html?id=" +
             String(p.id) +
             "\">" +
             String(productArt(p)) +
             "</a>\n" +
             "      <div>\n" +
             "        <a class=\"name\" href=\"product.html?id=" +
             String(p.id) +
             "\">" +
             String(esc(p.name)) +
             "</a>\n" +
             "        <div class=\"unit\">" +
             String(money(p.price)) +
             " / 件　庫存 " +
             String(p.stock) +
             "</div>\n" +
             "        <div class=\"qty\" style=\"margin-top:6px\">\n" +
             "          <button data-act=\"minus\" data-id=\"" +
             String(p.id) +
             "\">−</button>\n" +
             "          <input value=\"" +
             String(i.qty) +
             "\" data-id=\"" +
             String(p.id) +
             "\" inputmode=\"numeric\">\n" +
             "          <button data-act=\"plus\" data-id=\"" +
             String(p.id) +
             "\">＋</button>\n" +
             "        </div>\n" +
             "        " +
             String(i.qty > p.stock ? ("<div class=\"msg-error\">庫存不足，最多可購買 " + String(p.stock) + " 件</div>") : '') +
             "\n" +
             "      </div>\n" +
             "      <div class=\"right\"><strong>" +
             String(money(p.price * i.qty)) +
             "</strong><button class=\"remove\" data-id=\"" +
             String(p.id) +
             "\">刪除</button></div>\n" +
             "    </div>";
  }
  $('#items').innerHTML = cartHTML;

  var subtotal = 0;
  for (var i = 0; i < valid.length; i++) {
    subtotal += products[valid[i].id].price * valid[i].qty;
  }
  var free = options.freeShipping;
  var overStock = false;
  for (var i = 0; i < valid.length; i++) {
    if (valid[i].qty > products[valid[i].id].stock) overStock = true;
  }
  $('#summary').classList.remove('hidden');
  $('#summary').innerHTML = ("\n" +
    "    <div class=\"summary-row\"><span>商品小計（" +
    String(Cart.count()) +
    " 件）</span><span>" +
    String(money(subtotal)) +
    "</span></div>\n" +
    "    <div class=\"summary-row\"><span>運費</span><span>" +
    String(subtotal >= free ? '免運費 🎉' : '結帳時依配送方式計算') +
    "</span></div>\n" +
    "    " +
    String(subtotal < free ? ("<p style=\"font-size:13px;color:var(--brown)\">再買 " + String(money(free - subtotal)) + " 即可享免運！</p>") : '') +
    "\n" +
    "    <div class=\"summary-row total\"><span>總計</span><span>" +
    String(money(subtotal)) +
    "</span></div>\n" +
    "    <div style=\"display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:12px\">\n" +
    "      <a class=\"btn btn-outline\" href=\"products.html\">繼續購物</a>\n" +
    "      <button class=\"btn btn-primary\" id=\"checkout\" " +
    String(overStock ? 'disabled' : '') +
    ">前往結帳</button>\n" +
    "    </div>");
  $('#checkout').onclick = function () {
    location.href = Auth.token() ? 'checkout.html' : 'member.html?redirect=' + encodeURIComponent('checkout.html');
  };
}

$('#items').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  var id = Number(b.dataset.id);
  var items = Cart.items();
  var cur;
  for (var i = 0; i < items.length; i++) {
    if (items[i].id === id) { cur = items[i]; break; }
  }
  if (b.classList.contains('remove')) { Cart.remove(id); toast('已從購物車移除'); }
  else if (b.dataset.act === 'minus') { if (cur.qty > 1) Cart.setQty(id, cur.qty - 1); }
  else if (b.dataset.act === 'plus') {
    if (cur.qty >= products[id].stock) return toast('已達庫存上限');
    Cart.setQty(id, cur.qty + 1);
  }
  render();
});
$('#items').addEventListener('change', function (e) {
  if (e.target.tagName !== 'INPUT') return;
  var id = Number(e.target.dataset.id);
  var v = Math.max(1, Math.min(products[id].stock, parseInt(e.target.value) || 1));
  Cart.setQty(id, v);
  render();
});
$('#clearAll').onclick = function (e) { e.preventDefault(); if (confirm('確定要清空購物車嗎？')) { Cart.clear(); render(); } };

(function () { options = api('/api/options'); render(); })();
