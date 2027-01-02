





$('#search').innerHTML = searchBarHTML();
// 從網址讀取商品 ID，並轉成數字。
const id = Number(qs('id'));
let product, view = 0, currentTab = 'intro', myRating = 5;


// async/await 等待商品資料；try/catch 捕捉讀取失敗並顯示提示。
async function init() {
  try {
    product = await api('/api/products/' + id);
  } catch (e) {
    $('main').innerHTML = '<div class="empty"><div class="big">😢</div>找不到這個商品<br><br><a class="btn btn-primary" href="pages/products.html">回商品列表</a></div>';
    return;
  }
  var p = product;
  document.title = p.name + '｜RESONA MUSIC';
  $('#breadcrumb').innerHTML = ("<a href=\"index.html\">🏠 首頁</a> › <a href=\"pages/products.html?category=" + String(p.category) + "\">" + String(CATEGORY_NAME[p.category]) + "</a> › <span>" + String(esc(p.name)) + "</span>");
  $('#name').textContent = p.name;
  $('#sku').innerHTML = ("商品編號：" + String(esc(p.sku)) + "　｜　品牌：" + String(esc(p.brand)) + "" + String(p.reviewCount ? ("　｜　<span style=\"color:#d9a43a\">" + String(stars(p.rating)) + "</span> " + String(p.rating) + "") : '') + "");
  // 將價格加上千分位；條件運算子依庫存狀態顯示不同文字。
  $('#price').innerHTML = ("<small>NT$</small> " + String(p.price.toLocaleString()) + "");
  $('#stock').textContent = p.stock > 0 ? ("庫存 " + String(p.stock) + " 件") : '已售完';
  if (p.stock <= 0) { $('#addCart').disabled = $('#buyNow').disabled = true; }
  $('#moreLink').href = 'pages/products.html?category=' + p.category;
  updateFavBtn();
  renderGallery();
  var photoReference = $('#photoReference');
  var reference = !p.image && modelPhoto(p) ? MODEL_REFERENCES[p.sku] : null;
  if (!p.image && modelPhoto(p)) {
    photoReference.hidden = false;
    photoReference.innerHTML = '圖片為外觀參考，顏色及細節以實際商品為準。' + (p.demoCatalog ? ' 價格與庫存為展示資料。' : '') + (reference ? (" <a href=\"" + String(esc(reference)) + "\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"text-decoration:underline\">原廠型號參考</a>") : '');
  }
  renderTab();
  // filter 排除目前商品，slice(0,4) 最多顯示四項同分類商品。
  var related = CourseList.filter(await api('/api/products?category=' + p.category), function (x) { return (x.id !== p.id); }).slice(0, 4);
  $('#related').innerHTML = CourseList.map(related, function (x) { return (productCard(x)); }).join('') || '<p class="empty">目前沒有相關商品</p>';
}


// 依圖片索引更新大圖、縮圖與切換狀態。
function renderGallery() {
  var count = galleryCount(product);
  view = Math.min(view, count - 1);
  $('#mainImg').innerHTML = productArt(product, view);
  $('#thumbs').innerHTML = count > 1 ? CourseList.map([0, 1], function (i) { return (("<button class=\"photo-view-thumb " + String(i===view?'active':'') + "\" aria-pressed=\"" + String(i===view) + "\" type=\"button\" aria-label=\"查看" + String(i===0?'正面':'背面') + "\">" + String(productArt(product,i)) + "<span>" + String(i===0?'正面':'背面') + "</span></button>")); }).join('') : '';
  CourseList.forEach($$('#thumbs .photo-view-thumb'), function (el, i) {
    el.onclick = function () { view = i; renderGallery(); };
  });
  $('#imgPrev').hidden = $('#imgNext').hidden = count < 2;
}
// 以餘數 % 計算圖片索引，使上一張與下一張可以循環。
$('#imgPrev').onclick = function () { if (product) { const n = galleryCount(product); view = (view+n-1)%n; renderGallery(); } };
$('#imgNext').onclick = function () { if (product) { view = (view+1)%galleryCount(product); renderGallery(); } };


// Math.max 與 Math.min 限制購買數量介於 1 與庫存量之間。
const getQty = function () { return (Math.max(1, Math.min(product.stock, parseInt($('#qty').value) || 1))); };
$('#minus').onclick = function () { $('#qty').value = Math.max(1, getQty() - 1); };
$('#plus').onclick = function () { $('#qty').value = Math.min(product.stock, getQty() + 1); };
$('#qty').onchange = function () { $('#qty').value = getQty(); };


function updateFavBtn() {
  var on = favoriteIds.has(id);
  $('#favBtn').textContent = on ? '♥ 已收藏' : '♡ 加入收藏';
  $('#favBtn').style.color = on ? '#d64545' : '';
}
$('#favBtn').onclick = async function () { await toggleFavorite(id); updateFavBtn(); };
// 加入購物車前查詢既有數量，避免超過庫存。
$('#addCart').onclick = function () {
  var inCart = (CourseList.find(Cart.items(), function (i) { return (i.id === id); }) || { qty: 0 }).qty;
  if (inCart + getQty() > product.stock) return toast(("庫存不足，購物車已有 " + String(inCart) + " 件"));
  Cart.add(id, getQty());
  toast(("已加入購物車（" + String(getQty()) + " 件）"));
};
// 立即購買使用 sessionStorage 與 JSON.stringify 暫存這次購買的商品。
$('#buyNow').onclick = function () {

  sessionStorage.setItem('buyNow', JSON.stringify([{ id, qty: getQty() }]));
  location.href = Auth.token() ? 'pages/checkout.html?mode=buynow' : 'pages/member.html?redirect=' + encodeURIComponent('pages/checkout.html?mode=buynow');
};


CourseList.forEach($$('#tabs button'), function (b) { return (b.onclick = function () {
  currentTab = b.dataset.tab;
  CourseList.forEach($$('#tabs button'), function (x) { return (x.classList.toggle('active', x === b)); });
  renderTab();
}); });
// 依目前頁籤顯示產品介紹、規格或評論。
function renderTab() {
  var p = product, panel = $('#panel');
  if (currentTab === 'intro') {
    panel.innerHTML = ("<h4>產品介紹</h4><p>" + String(esc(p.description)) + "</p>");
  } else if (currentTab === 'spec') {
    // Object.entries 將規格物件轉成屬性名稱與值的配對陣列。
    const rows = Object.entries(p.specs || {});
    panel.innerHTML = ("<h4>商品規格</h4>") + (rows.length
      ? `<table class="spec-table">${CourseList.map(rows, function (_courseInput1) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<tr><th>" + String(esc(k)) + "</th><td>" + String(esc(v)) + "</td></tr>")); }).join('')}
         <tr><th>品牌</th><td>${esc(p.brand)}</td></tr><tr><th>商品編號</th><td>${esc(p.sku)}</td></tr></table>`
      : '<p>暫無規格資料</p>');
  } else {
    // 呈現資料中的平均評分、評論數與星等；評論以最新順序顯示。
    panel.innerHTML = `<h4>顧客評價 ${p.reviewCount ? ("（" + String(p.demoRating ? '示範' : '') + "平均 " + String(p.rating) + " 分，共 " + String(p.reviewCount) + " 則）") : ''}</h4>
      ${p.reviews.length ? CourseList.map(p.reviews.slice().reverse(), function (r) { return (`
        <div class="review"><div class="who">${r.demo ? '示範評價' : esc(r.user)} <span class="stars">${stars(r.rating)}</span></div>
        <div>${esc(r.text)}</div><small style="color:var(--muted)">${r.date}</small></div>`); }).join('') : '<p style="color:var(--muted)">還沒有評價，成為第一個評價的人吧！</p>'}
      <div style="margin-top:16px">
        ${Auth.token() ? `
          <strong>撰寫評價</strong>
          <div class="star-input" id="starInput">${CourseList.map([1, 2, 3, 4, 5], function (i) { return (("<button data-v=\"" + String(i) + "\">" + String(i <= myRating ? '★' : '☆') + "</button>")); }).join('')}</div>
          <textarea class="form-control" id="reviewText" rows="3" placeholder="分享你的使用心得…"></textarea>
          <button class="btn btn-primary btn-sm" id="sendReview" style="margin-top:8px">送出評價</button>`
        : '<a class="btn btn-outline btn-sm" href="pages/member.html?redirect=' + encodeURIComponent((location.pathname.includes('/pages/') ? 'pages/' : '') + location.pathname.split('/').pop() + location.search) + '">登入後撰寫評價</a>'}
      </div>`;
    // 讀取按鈕的 data-v 星數並更新星星顯示。
    CourseList.forEach($$('#starInput button'), function (b) { return (b.onclick = function () {
      myRating = Number(b.dataset.v);
      CourseList.forEach($$('#starInput button'), function (x, i) { return (x.textContent = i < myRating ? '★' : '☆'); });
    }); });
    const send = $('#sendReview');
    // 等待評價送出完成後重新顯示商品資料，錯誤時顯示提示。
    if (send) send.onclick = async function () {
      try {
        product = await api(("/api/products/" + String(id) + "/reviews"), { method: 'POST', body: { rating: myRating, text: $('#reviewText').value } });
        toast('感謝您的評價！');
        renderTab();
      } catch (e) { toast(e.message); }
    };
  }
}

init();
