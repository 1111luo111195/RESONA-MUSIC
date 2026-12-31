/* 購物車：新增、刪除、修改數量、自動計算金額 */
let products = {};
let options;

async function render() {
  const items = Cart.items();
  if (!items.length) {
    $('#items').innerHTML = '<div class="empty"><div class="big">🛒</div>購物車是空的<br><br><a class="btn btn-primary" href="products.html">去逛逛</a></div>';
    $('#summary').classList.add('hidden');
    $('#clearAll').classList.add('hidden');
    return;
  }
  // 從後端取得最新價格與庫存
  const all = await api('/api/products');
  products = Object.fromEntries(all.map(p => [p.id, p]));
  // 移除已下架商品
  const valid = items.filter(i => products[i.id]);
  if (valid.length !== items.length) { Cart.save(valid); toast('部分商品已下架，已從購物車移除'); }

  $('#items').innerHTML = valid.map(i => {
    const p = products[i.id];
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
        ${i.qty > p.stock ? `<div class="msg-error">庫存不足，最多可購買 ${p.stock} 件</div>` : ''}
      </div>
      <div class="right"><strong>${money(p.price * i.qty)}</strong><button class="remove" data-id="${p.id}">刪除</button></div>
    </div>`;
  }).join('');

  const subtotal = valid.reduce((s, i) => s + products[i.id].price * i.qty, 0);
  const free = options.freeShipping;
  const overStock = valid.some(i => i.qty > products[i.id].stock);
  $('#summary').classList.remove('hidden');
  $('#summary').innerHTML = `
    <div class="summary-row"><span>商品小計（${Cart.count()} 件）</span><span>${money(subtotal)}</span></div>
    <div class="summary-row"><span>運費</span><span>${subtotal >= free ? '免運費 🎉' : '結帳時依配送方式計算'}</span></div>
    ${subtotal < free ? `<p style="font-size:13px;color:var(--brown)">再買 ${money(free - subtotal)} 即可享免運！</p>` : ''}
    <div class="summary-row total"><span>總計</span><span>${money(subtotal)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:12px">
      <a class="btn btn-outline" href="products.html">繼續購物</a>
      <button class="btn btn-primary" id="checkout" ${overStock ? 'disabled' : ''}>前往結帳</button>
    </div>`;
  $('#checkout').onclick = () => {
    location.href = Auth.token() ? 'checkout.html' : 'member.html?redirect=' + encodeURIComponent('checkout.html');
  };
}

$('#items').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const id = Number(b.dataset.id);
  const cur = Cart.items().find(i => i.id === id);
  if (b.classList.contains('remove')) { Cart.remove(id); toast('已從購物車移除'); }
  else if (b.dataset.act === 'minus') { if (cur.qty > 1) Cart.setQty(id, cur.qty - 1); }
  else if (b.dataset.act === 'plus') {
    if (cur.qty >= products[id].stock) return toast('已達庫存上限');
    Cart.setQty(id, cur.qty + 1);
  }
  render();
});
$('#items').addEventListener('change', e => {
  if (e.target.tagName !== 'INPUT') return;
  const id = Number(e.target.dataset.id);
  const v = Math.max(1, Math.min(products[id].stock, parseInt(e.target.value) || 1));
  Cart.setQty(id, v);
  render();
});
$('#clearAll').onclick = e => { e.preventDefault(); if (confirm('確定要清空購物車嗎？')) { Cart.clear(); render(); } };

(async () => { options = await api('/api/options'); render(); })();
