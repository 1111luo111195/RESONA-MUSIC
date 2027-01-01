/* 課程版 V24｜購物車：迴圈計算總價、DOM 更新數量及移除商品。
進階保留：async/await、localStorage（經由 Cart）、多行 HTML 樣板。
課內：Ch01–06 的傳統 function、var、if/else、陣列、迴圈、DOM。
CourseList 是本專題自訂的 for 迴圈工具（見 course-helpers.js）；let/const 用於保留區塊作用域。
標註進階的語法為維持原功能而保留，不需假稱為課堂教過。 */
/* 購物車：新增、刪除、修改數量、自動計算金額 */
let products = {};
let options;

// [進階] async/await 取得商品資料；數量與金額本身使用課內陣列。
async function render() {
  var items = Cart.items();
  if (!items.length) {
    $('#items').innerHTML = '<div class="empty"><div class="big">🛒</div>購物車是空的<br><br><a class="btn btn-primary" href="products.html">去逛逛</a></div>';
    $('#summary').classList.add('hidden');
    $('#clearAll').classList.add('hidden');
    return;
  }
  // 從後端取得最新價格與庫存
  var all = await api('/api/products');
  products = Object.fromEntries(CourseList.map(all, function (p) { return ([p.id, p]); }));
  // 移除已下架商品
  var valid = CourseList.filter(items, function (i) { return (products[i.id]); });
  if (valid.length !== items.length) { Cart.save(valid); toast('部分商品已下架，已從購物車移除'); }

  $('#items').innerHTML = CourseList.map(valid, function (i) {
    var p = products[i.id];
    return `<div class="cart-item">
      <a href="product.html?id=${p.id}">${productArt(p)}</a>
      <div>
        <a class="name" href="product.html?id=${p.id}">${esc(p.name)}</a>
        <div class="unit">${money(p.price)} / 件　庫存 ${p.stock}</div>
        <div class="qty" style="margin-top:6px">
          <button data-act="minus" data-id="${p.id}">−</button>
          <input value="${i.qty}" data-id="${p.id}" inputmode="numeric">
          <button data-act="plus" data-id="${p.id}">＋</button>
        </div>
        ${i.qty > p.stock ? ("<div class=\"msg-error\">庫存不足，最多可購買 " + String(p.stock) + " 件</div>") : ''}
      </div>
      <div class="right"><strong>${money(p.price * i.qty)}</strong><button class="remove" data-id="${p.id}">刪除</button></div>
    </div>`;
  }).join('');

  var subtotal = CourseList.reduce(valid, function (s, i) { return (s + products[i.id].price * i.qty); }, 0);
  var free = options.freeShipping;
  var overStock = CourseList.some(valid, function (i) { return (i.qty > products[i.id].stock); });
  $('#summary').classList.remove('hidden');
  $('#summary').innerHTML = `
    <div class="summary-row"><span>商品小計（${Cart.count()} 件）</span><span>${money(subtotal)}</span></div>
    <div class="summary-row"><span>運費</span><span>${subtotal >= free ? '免運費 🎉' : '結帳時依配送方式計算'}</span></div>
    ${subtotal < free ? ("<p style=\"font-size:13px;color:var(--brown)\">再買 " + String(money(free - subtotal)) + " 即可享免運！</p>") : ''}
    <div class="summary-row total"><span>總計</span><span>${money(subtotal)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:12px">
      <a class="btn btn-outline" href="products.html">繼續購物</a>
      <button class="btn btn-primary" id="checkout" ${overStock ? 'disabled' : ''}>前往結帳</button>
    </div>`;
  $('#checkout').onclick = function () {
    location.href = Auth.token() ? 'checkout.html' : 'member.html?redirect=' + encodeURIComponent('checkout.html');
  };
}

$('#items').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  var id = Number(b.dataset.id);
  var cur = CourseList.find(Cart.items(), function (i) { return (i.id === id); });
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

(async function () { options = await api('/api/options'); render(); })();
