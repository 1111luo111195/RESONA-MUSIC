





const redirect = qs('redirect');

// 保存登入憑證及會員資料後，前往原本要開啟的頁面或會員中心。
function afterLogin(token, user) {
  Auth.set(token, user);
  location.href = redirect || 'pages/member.html';
}


function showGuest(which = 'login') {
  $('#guest').classList.remove('hidden');
  CourseList.forEach($$('[data-g]'), function (b) { return (b.classList.toggle('active', b.dataset.g === which)); });
  $('#loginForm').classList.toggle('hidden', which !== 'login');
  $('#registerForm').classList.toggle('hidden', which !== 'register');
}
CourseList.forEach($$('[data-g]'), function (b) { return (b.onclick = function () { return (showGuest(b.dataset.g)); }); });

// preventDefault 阻止表單直接重新整理；await 等待登入請求，catch 顯示錯誤。
$('#loginForm').onsubmit = async function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    const r = await api('/api/login', { method: 'POST', body: { username: f.username.value.trim(), password: f.password.value } });
    afterLogin(r.token, r.user);
  } catch (err) { $('#loginErr').textContent = err.message; }
};
// 註冊前確認兩次密碼一致，註冊成功再登入。
$('#registerForm').onsubmit = async function (e) {
  e.preventDefault();
  var f = e.target;
  if (f.password.value !== f.password2.value) return $('#regErr').textContent = '兩次輸入的密碼不一致';
  var body = { username: f.username.value.trim(), password: f.password.value, name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() };
  try {
    await api('/api/register', { method: 'POST', body });
    const r = await api('/api/login', { method: 'POST', body: { username: body.username, password: body.password } });
    toast('註冊成功，歡迎加入！');
    afterLogin(r.token, r.user);
  } catch (err) { $('#regErr').textContent = err.message; }
};


let me;

// 取得目前登入的會員資料，若驗證失敗則顯示登入介面。
async function showMember() {
  try { me = await api('/api/me'); } catch (e) { return showGuest(); }
  Auth.setUser(me);
  // Set 集合用來記錄不重複的收藏商品 ID。
  favoriteIds = new Set(me.favorites);
  $('#member').classList.remove('hidden');
  $('#hello').textContent = ("" + String(me.name) + "，您好！");
  $('#since').textContent = ("會員帳號：" + String(me.username) + "　｜　加入日期：" + String(me.createdAt) + "");
  if (me.role === 'admin') $('#adminLink').classList.remove('hidden');
  $('#logout').onclick = function () { return (Auth.logout()); };
  CourseList.forEach($$('[data-t]'), function (b) { return (b.onclick = function () { return (showTab(b.dataset.t)); }); });
  showTab(['orders', 'favorites', 'reviews', 'coupons', 'profile'].includes(qs('tab')) ? qs('tab') : 'orders');
}

// 依頁籤載入相應的會員資料；replaceState 更新網址而不重新整理。
async function showTab(tab) {
  CourseList.forEach($$('[data-t]'), function (b) { return (b.classList.toggle('active', b.dataset.t === tab)); });
  // 使用目前頁面的網址，避免 <base href="../"> 將網址變成網站根目錄。
  var pageUrl = new URL(location.href);
  pageUrl.search = 'tab=' + encodeURIComponent(tab);
  pageUrl.hash = '';
  try {
    history.replaceState(null, '', pageUrl.href);
  } catch (err) {
    // 部分本機瀏覽環境不允許修改網址，仍繼續載入頁面資料。
    console.warn('無法更新網址參數', err);
  }
  var box = $('#tabContent');
  if (tab === 'orders') {
    // 讀取個人歷史訂單，再用 map 產生訂單卡片。
    const orders = await api('/api/orders');
    box.innerHTML = orders.length ? CourseList.map(orders, function (o) { return (`
      <div class="order-card">
        <div class="head"><strong>${o.orderNo}</strong><span class="status s-${o.status}">${o.status}</span></div>
        <div style="font-size:14px;color:var(--muted)">${new Date(o.createdAt).toLocaleString('zh-TW')}｜${o.shipping}｜${o.payment}</div>
        <div style="margin:6px 0;font-size:14px">${CourseList.map(o.items, function (i) { return (esc(i.name) + ' × ' + i.qty); }).join('、')}</div>
        <div class="head" style="margin:0"><strong style="color:var(--brown)">${money(o.total)}</strong>
          <span><a class="btn btn-outline btn-sm" href="pages/order.html?id=${o.id}">訂單明細</a>
          ${o.status === '待處理' ? ("<button class=\"btn btn-sm btn-danger\" data-cancel=\"" + String(o.id) + "\">取消訂單</button>") : ''}</span></div>
      </div>`); }).join('') : '<div class="empty"><div class="big">📦</div>還沒有訂單喔<br><br><a class="btn btn-primary" href="pages/products.html">去逛逛</a></div>';
    // 確認使用者同意後送出取消訂單請求，再更新訂單畫面。
    CourseList.forEach($$('[data-cancel]'), function (b) { return (b.onclick = async function () {
      if (!confirm('確定要取消這筆訂單嗎？')) return;
      try { await api(("/api/orders/" + String(b.dataset.cancel) + "/cancel"), { method: 'POST' }); toast('訂單已取消'); showTab('orders'); }
      catch (e) { toast(e.message); }
    }); });
  } else if (tab === 'favorites') {
    const favs = await api('/api/favorites');
    box.innerHTML = favs.length ? ("<div class=\"product-grid\">" + String(CourseList.map(favs, function (p) { return (productCard(p, { onremove: 'reloadFavs' })); }).join('')) + "</div>")
      : '<div class="empty"><div class="big">♡</div>還沒有收藏商品，點商品上的愛心即可收藏</div>';
  } else if (tab === 'reviews') {
    // 載入會員自己的評價與星等紀錄。
    const list = await api('/api/my-reviews');
    box.innerHTML = list.length ? CourseList.map(list, function (r) { return (`
      <div class="order-card">
        <div class="head"><a href="pages/product.html?id=${r.productId}"><strong>${esc(r.productName)}</strong></a><small style="color:var(--muted)">${r.date}</small></div>
        <div style="color:#d9a43a">${stars(r.rating)}</div><div>${esc(r.text)}</div>
      </div>`); }).join('') : '<div class="empty"><div class="big">★</div>還沒有寫過評價，到商品頁的「顧客評價」分頁就能撰寫喔</div>';
  } else if (tab === 'coupons') {
    // 載入可用優惠券，將清單動態產生成卡片。
    const list = await api('/api/coupons');
    box.innerHTML = `<p style="margin-bottom:12px;font-size:14px;color:var(--muted)">結帳時輸入優惠代碼即可折抵；單筆訂單滿 NT$3,000 另享免運。</p>
      <div class="coupon-grid">${CourseList.map(list, function (c) { return (`
        <div class="coupon-card">
          <span class="coupon-code">${esc(c.code)}</span>
          <strong>${esc(c.title)}</strong>
          <small style="color:var(--muted)">${esc(c.description)}</small>
          <small>${c.type === 'percent' ? (c.value % 10 === 0 ? c.value / 10 : c.value) + ' 折' : '折抵 ' + money(c.value)}${c.min ? '｜滿 ' + money(c.min) : ''}${c.category ? '｜限' + CATEGORY_NAME[c.category] : ''}${c.firstOnly ? '｜限首購' : ''}</small>
        </div>`); }).join('')}</div>`;
  } else {
    box.innerHTML = `
      <form class="card" id="profileForm">
        <h3 style="margin-bottom:14px">個人資料</h3>
        <div class="form-row">
          <div class="form-group"><label>姓名</label><input class="form-control" name="name" value="${esc(me.name)}" required></div>
          <div class="form-group"><label>手機</label><input class="form-control" name="phone" value="${esc(me.phone)}"></div>
        </div>
        <div class="form-group"><label>Email</label><input class="form-control" type="email" name="email" value="${esc(me.email)}" required></div>
        <div class="form-group"><label>地址</label><input class="form-control" name="address" value="${esc(me.address)}"></div>
        <h4 style="margin:18px 0 10px">修改密碼（不修改請留空）</h4>
        <div class="form-row">
          <div class="form-group"><label>舊密碼</label><input class="form-control" type="password" name="oldPassword"></div>
          <div class="form-group"><label>新密碼</label><input class="form-control" type="password" name="newPassword" minlength="6"></div>
        </div>
        <button class="btn btn-primary btn-block">儲存變更</button>
        <p class="msg-error" id="profErr"></p>
      </form>`;
    $('#profileForm').onsubmit = async function (e) {
      e.preventDefault();
      var f = e.target;
      // map 先產生欄位名稱與值的配對，Object.fromEntries 再組成送出的物件。
      var body = Object.fromEntries(CourseList.map(['name', 'phone', 'email', 'address', 'oldPassword', 'newPassword'], function (k) { return ([k, f[k].value]); }));
      try { me = await api('/api/me', { method: 'PUT', body }); Auth.setUser(me); toast('資料已更新'); $('#hello').textContent = ("" + String(me.name) + "，您好！"); f.oldPassword.value = f.newPassword.value = ''; $('#profErr').textContent = ''; }
      catch (err) { $('#profErr').textContent = err.message; }
    };
  }
}
window.reloadFavs = function () { return (showTab('favorites')); };

// 根據登入憑證是否存在，選擇顯示會員中心或登入註冊畫面。
if (Auth.token()) showMember();
else showGuest(qs('tab') === 'register' ? 'register' : 'login');
