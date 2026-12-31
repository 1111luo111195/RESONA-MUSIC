/* 商品詳細頁 */
$('#search').innerHTML = searchBarHTML();
const id = Number(qs('id'));
let product, view = 0, currentTab = 'intro', myRating = 5;

async function init() {
  try {
    product = await api('/api/products/' + id);
  } catch (e) {
    $('main').innerHTML = '<div class="empty"><div class="big">😢</div>找不到這個商品<br><br><a class="btn btn-primary" href="products.html">回商品列表</a></div>';
    return;
  }
  const p = product;
  document.title = p.name + '｜RESONA MUSIC';
  $('#breadcrumb').innerHTML = `<a href="index.html">🏠 首頁</a> › <a href="products.html?category=${p.category}">${CATEGORY_NAME[p.category]}</a> › <span>${esc(p.name)}</span>`;
  $('#name').textContent = p.name;
  $('#sku').innerHTML = `商品編號：${esc(p.sku)}　｜　品牌：${esc(p.brand)}${p.reviewCount ? `　｜　<span style="color:#d9a43a">${stars(p.rating)}</span> ${p.rating}` : ''}`;
  $('#price').innerHTML = `<small>NT$</small> ${p.price.toLocaleString()}`;
  $('#stock').textContent = p.stock > 0 ? `庫存 ${p.stock} 件` : '已售完';
  if (p.stock <= 0) { $('#addCart').disabled = $('#buyNow').disabled = true; }
  $('#moreLink').href = 'products.html?category=' + p.category;
  updateFavBtn();
  renderGallery();
  const photoReference = $('#photoReference');
  const reference = !p.image && modelPhoto(p) ? MODEL_REFERENCES[p.sku] : null;
  if (!p.image && modelPhoto(p)) {
    photoReference.hidden = false;
    photoReference.innerHTML = '圖片為外觀參考，顏色及細節以實際商品為準。' + (p.demoCatalog ? ' 價格與庫存為展示資料。' : '') + (reference ? ` <a href="${esc(reference)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">原廠型號參考</a>` : '');
  }
  renderTab();
  const related = (await api('/api/products?category=' + p.category)).filter(x => x.id !== p.id).slice(0, 4);
  $('#related').innerHTML = related.map(x => productCard(x)).join('') || '<p class="empty">目前沒有相關商品</p>';
}

/* 圖片切換 */
function renderGallery() {
  const count = galleryCount(product);
  view = Math.min(view, count - 1);
  $('#mainImg').innerHTML = productArt(product, view);
  $('#thumbs').innerHTML = count > 1 ? [0, 1].map(i =>
    `<button class="photo-view-thumb ${i===view?'active':''}" aria-pressed="${i===view}" type="button" aria-label="查看${i===0?'正面':'背面'}">${productArt(product,i)}<span>${i===0?'正面':'背面'}</span></button>`
  ).join('') : '';
  $$('#thumbs .photo-view-thumb').forEach((el, i) => {
    el.onclick = () => { view = i; renderGallery(); };
  });
  $('#imgPrev').hidden = $('#imgNext').hidden = count < 2;
}
$('#imgPrev').onclick = () => { if (product) { const n = galleryCount(product); view = (view+n-1)%n; renderGallery(); } };
$('#imgNext').onclick = () => { if (product) { view = (view+1)%galleryCount(product); renderGallery(); } };

/* 數量選擇器 */
const getQty = () => Math.max(1, Math.min(product.stock, parseInt($('#qty').value) || 1));
$('#minus').onclick = () => { $('#qty').value = Math.max(1, getQty() - 1); };
$('#plus').onclick = () => { $('#qty').value = Math.min(product.stock, getQty() + 1); };
$('#qty').onchange = () => { $('#qty').value = getQty(); };

/* 收藏 / 購物車 / 立即購買 */
function updateFavBtn() {
  const on = favoriteIds.has(id);
  $('#favBtn').textContent = on ? '♥ 已收藏' : '♡ 加入收藏';
  $('#favBtn').style.color = on ? '#d64545' : '';
}
$('#favBtn').onclick = async () => { await toggleFavorite(id); updateFavBtn(); };
$('#addCart').onclick = () => {
  const inCart = (Cart.items().find(i => i.id === id) || { qty: 0 }).qty;
  if (inCart + getQty() > product.stock) return toast(`庫存不足，購物車已有 ${inCart} 件`);
  Cart.add(id, getQty());
  toast(`已加入購物車（${getQty()} 件）`);
};
$('#buyNow').onclick = () => {
  // 立即購買：只結帳這個商品，不影響購物車
  sessionStorage.setItem('buyNow', JSON.stringify([{ id, qty: getQty() }]));
  location.href = Auth.token() ? 'checkout.html?mode=buynow' : 'member.html?redirect=' + encodeURIComponent('checkout.html?mode=buynow');
};

/* 分頁：產品介紹 / 商品規格 / 顧客評價 */
$$('#tabs button').forEach(b => b.onclick = () => {
  currentTab = b.dataset.tab;
  $$('#tabs button').forEach(x => x.classList.toggle('active', x === b));
  renderTab();
});
function renderTab() {
  const p = product, panel = $('#panel');
  if (currentTab === 'intro') {
    panel.innerHTML = `<h4>產品介紹</h4><p>${esc(p.description)}</p>`;
  } else if (currentTab === 'spec') {
    const rows = Object.entries(p.specs || {});
    panel.innerHTML = `<h4>商品規格</h4>` + (rows.length
      ? `<table class="spec-table">${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
         <tr><th>品牌</th><td>${esc(p.brand)}</td></tr><tr><th>商品編號</th><td>${esc(p.sku)}</td></tr></table>`
      : '<p>暫無規格資料</p>');
  } else {
    panel.innerHTML = `<h4>顧客評價 ${p.reviewCount ? `（${p.demoRating ? '示範' : ''}平均 ${p.rating} 分，共 ${p.reviewCount} 則）` : ''}</h4>
      ${p.reviews.length ? p.reviews.slice().reverse().map(r => `
        <div class="review"><div class="who">${r.demo ? '示範評價' : esc(r.user)} <span class="stars">${stars(r.rating)}</span></div>
        <div>${esc(r.text)}</div><small style="color:var(--muted)">${r.date}</small></div>`).join('') : '<p style="color:var(--muted)">還沒有評價，成為第一個評價的人吧！</p>'}
      <div style="margin-top:16px">
        ${Auth.token() ? `
          <strong>撰寫評價</strong>
          <div class="star-input" id="starInput">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}">${i <= myRating ? '★' : '☆'}</button>`).join('')}</div>
          <textarea class="form-control" id="reviewText" rows="3" placeholder="分享你的使用心得…"></textarea>
          <button class="btn btn-primary btn-sm" id="sendReview" style="margin-top:8px">送出評價</button>`
        : '<a class="btn btn-outline btn-sm" href="member.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop() + location.search) + '">登入後撰寫評價</a>'}
      </div>`;
    $$('#starInput button').forEach(b => b.onclick = () => {
      myRating = Number(b.dataset.v);
      $$('#starInput button').forEach((x, i) => x.textContent = i < myRating ? '★' : '☆');
    });
    const send = $('#sendReview');
    if (send) send.onclick = async () => {
      try {
        product = await api(`/api/products/${id}/reviews`, { method: 'POST', body: { rating: myRating, text: $('#reviewText').value } });
        toast('感謝您的評價！');
        renderTab();
      } catch (e) { toast(e.message); }
    };
  }
}

init();
