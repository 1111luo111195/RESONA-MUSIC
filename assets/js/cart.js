





let products = {};
let options;


// 取得購物車資料並重新產生商品列表，沒有商品時顯示空購物車。
async function render() {
  var items = Cart.items();
  if (!items.length) {
    $('#items').innerHTML = '<div class="empty"><div class="big">🛒</div>購物車是空的<br><br><a class="btn btn-primary" href="pages/products.html">去逛逛</a></div>';
    $('#summary').classList.add('hidden');
    $('#clearAll').classList.add('hidden');
    return;
  }

  // await 取得商品資料，Object.fromEntries 建立以商品 ID 為索引的物件。
  var all = await api('/api/products');
  products = Object.fromEntries(CourseList.map(all, function (p) { return ([p.id, p]); }));

  // filter 保留仍存在的商品，移除已下架的項目。
  var valid = CourseList.filter(items, function (i) { return (products[i.id]); });
  if (valid.length !== items.length) { Cart.save(valid); toast('部分商品已下架，已從購物車移除'); }

  // map 將每項有效商品轉換成購物車 HTML。
  $('#items').innerHTML = CourseList.map(valid, function (i) {
    var p = products[i.id];
    return `<div class="cart-item">
      <a href="pages/product.html?id=${p.id}">${productArt(p)}</a>
      <div>
        <a class="name" href="pages/product.html?id=${p.id}">${esc(p.name)}</a>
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

  // reduce 從 0 開始，逐筆加總商品單價乘以數量的金額。
  var subtotal = CourseList.reduce(valid, function (s, i) { return (s + products[i.id].price * i.qty); }, 0);
  var free = options.freeShipping;
  // some 檢查是否有任一商品數量超過庫存。
  var overStock = CourseList.some(valid, function (i) { return (i.qty > products[i.id].stock); });
  $('#summary').classList.remove('hidden');
  $('#summary').innerHTML = `
    <div class="summary-row"><span>商品小計（${Cart.count()} 件）</span><span>${money(subtotal)}</span></div>
    <div class="summary-row"><span>運費</span><span>${subtotal >= free ? '免運費 🎉' : '結帳時依配送方式計算'}</span></div>
    ${subtotal < free ? ("<p style=\"font-size:13px;color:var(--brown)\">再買 " + String(money(free - subtotal)) + " 即可享免運！</p>") : ''}
    <div class="summary-row total"><span>總計</span><span>${money(subtotal)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:12px">
      <a class="btn btn-outline" href="pages/products.html">繼續購物</a>
      <button class="btn btn-primary" id="checkout" ${overStock ? 'disabled' : ''}>前往結帳</button>
    </div>`;
  // 透過條件運算子，依登入狀態前往結帳或登入頁。
  $('#checkout').onclick = function () {
    location.href = Auth.token() ? 'pages/checkout.html' : 'pages/member.html?redirect=' + encodeURIComponent('pages/checkout.html');
  };
}

// 事件委派：在列表上監聽點擊，再用 closest 找出被按下的按鈕。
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
// parseInt 將輸入轉為整數，限制數量後重新顯示。
$('#items').addEventListener('change', function (e) {
  if (e.target.tagName !== 'INPUT') return;
  var id = Number(e.target.dataset.id);
  var v = Math.max(1, Math.min(products[id].stock, parseInt(e.target.value) || 1));
  Cart.setQty(id, v);
  render();
});
$('#clearAll').onclick = function (e) { e.preventDefault(); if (confirm('確定要清空購物車嗎？')) { Cart.clear(); render(); } };

// 立即執行的非同步函式，先取得運費設定再顯示購物車。
(async function () { options = await api('/api/options'); render(); })();
