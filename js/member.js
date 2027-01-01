/* V26 前台基礎課程版
 * 會員：表單、if 判斷、陣列、for 迴圈、DOM。進階：localStorage、JSON、網址狀態。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 會員中心：登入、註冊、訂單查詢、收藏清單、修改個人資料 */
var redirect = qs('redirect');

function afterLogin(token, user) {
  Auth.set(token, user);
  location.href = redirect || 'member.html';
}

/* ---------- 未登入 ---------- */
function showGuest(which) {
  if (which === undefined) which = 'login';

  $('#guest').classList.remove('hidden');
  CourseList.forEach($$('[data-g]'), function (b) { return (b.classList.toggle('active', b.dataset.g === which)); });
  $('#loginForm').classList.toggle('hidden', which !== 'login');
  $('#registerForm').classList.toggle('hidden', which !== 'register');
}
CourseList.forEach($$('[data-g]'), function (b) { return (b.onclick = function () { return (showGuest(b.dataset.g)); }); });

$('#loginForm').onsubmit = function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    var r = api('/api/login', { method: 'POST', body: { username: f.username.value.trim(), password: f.password.value } });
    afterLogin(r.token, r.user);
  } catch (err) { $('#loginErr').textContent = err.message; }
};
$('#registerForm').onsubmit = function (e) {
  e.preventDefault();
  var f = e.target;
  if (f.password.value !== f.password2.value) return $('#regErr').textContent = '兩次輸入的密碼不一致';
  var body = { username: f.username.value.trim(), password: f.password.value, name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() };
  try {
    api('/api/register', { method: 'POST', body: body });
    var r = api('/api/login', { method: 'POST', body: { username: body.username, password: body.password } });
    toast('註冊成功，歡迎加入！');
    afterLogin(r.token, r.user);
  } catch (err) { $('#regErr').textContent = err.message; }
};

/* ---------- 已登入 ---------- */
var me;
// 模擬 API：會員驗證、訂單和收藏。
function showMember() {
  try { me = api('/api/me'); } catch (e) { return showGuest(); }
  Auth.setUser(me);
  favoriteIds = me.favorites.slice();
  $('#member').classList.remove('hidden');
  $('#hello').textContent = ("" + String(me.name) + "，您好！");
  $('#since').textContent = ("會員帳號：" + String(me.username) + "　｜　加入日期：" + String(me.createdAt) + "");
  if (me.role === 'admin') $('#adminLink').classList.remove('hidden');
  $('#logout').onclick = function () { return (Auth.logout()); };
  CourseList.forEach($$('[data-t]'), function (b) { return (b.onclick = function () { return (showTab(b.dataset.t)); }); });
  showTab(['orders', 'favorites', 'reviews', 'coupons', 'profile'].includes(qs('tab')) ? qs('tab') : 'orders');
}

function showTab(tab) {
  CourseList.forEach($$('[data-t]'), function (b) { return (b.classList.toggle('active', b.dataset.t === tab)); });
  history.replaceState(null, '', '?tab=' + tab);
  var box = $('#tabContent');
  if (tab === 'orders') {
    var orders = api('/api/orders');
    var orderHTML = '';
    var orderHTMLRows = orders;
    for (var orderHTMLIndex = 0; orderHTMLIndex < orderHTMLRows.length; orderHTMLIndex++) {
      var o = orderHTMLRows[orderHTMLIndex];
      orderHTML += "\n" +
    "      <div class=\"order-card\">\n" +
    "        <div class=\"head\"><strong>" +
    String(o.orderNo) +
    "</strong><span class=\"status s-" +
    String(o.status) +
    "\">" +
    String(o.status) +
    "</span></div>\n" +
    "        <div style=\"font-size:14px;color:var(--muted)\">" +
    String(new Date(o.createdAt).toLocaleString('zh-TW')) +
    "｜" +
    String(o.shipping) +
    "｜" +
    String(o.payment) +
    "</div>\n" +
    "        <div style=\"margin:6px 0;font-size:14px\">" +
    String(CourseList.map(o.items, function (i) { return (esc(i.name) + ' × ' + i.qty); }).join('、')) +
    "</div>\n" +
    "        <div class=\"head\" style=\"margin:0\"><strong style=\"color:var(--brown)\">" +
    String(money(o.total)) +
    "</strong>\n" +
    "          <span><a class=\"btn btn-outline btn-sm\" href=\"order.html?id=" +
    String(o.id) +
    "\">訂單明細</a>\n" +
    "          " +
    String(o.status === '待處理' ? ("<button class=\"btn btn-sm btn-danger\" data-cancel=\"" + String(o.id) + "\">取消訂單</button>") : '') +
    "</span></div>\n" +
    "      </div>";
    }
    box.innerHTML = orders.length ? orderHTML : '<div class="empty"><div class="big">📦</div>還沒有訂單喔<br><br><a class="btn btn-primary" href="products.html">去逛逛</a></div>';
    CourseList.forEach($$('[data-cancel]'), function (b) { return (b.onclick = function () {
      if (!confirm('確定要取消這筆訂單嗎？')) return;
      try { api(("/api/orders/" + String(b.dataset.cancel) + "/cancel"), { method: 'POST' }); toast('訂單已取消'); showTab('orders'); }
      catch (e) { toast(e.message); }
    }); });
  } else if (tab === 'favorites') {
    var favs = api('/api/favorites');
    box.innerHTML = favs.length ? ("<div class=\"product-grid\">" + String(CourseList.map(favs, function (p) { return (productCard(p, { onremove: 'reloadFavs' })); }).join('')) + "</div>")
      : '<div class="empty"><div class="big">♡</div>還沒有收藏商品，點商品上的愛心即可收藏</div>';
  } else if (tab === 'reviews') {
    var list = api('/api/my-reviews');
    var reviewHTML = '';
    var reviewHTMLRows = list;
    for (var reviewHTMLIndex = 0; reviewHTMLIndex < reviewHTMLRows.length; reviewHTMLIndex++) {
      var r = reviewHTMLRows[reviewHTMLIndex];
      reviewHTML += "\n" +
    "      <div class=\"order-card\">\n" +
    "        <div class=\"head\"><a href=\"product.html?id=" +
    String(r.productId) +
    "\"><strong>" +
    String(esc(r.productName)) +
    "</strong></a><small style=\"color:var(--muted)\">" +
    String(r.date) +
    "</small></div>\n" +
    "        <div style=\"color:#d9a43a\">" +
    String(stars(r.rating)) +
    "</div><div>" +
    String(esc(r.text)) +
    "</div>\n" +
    "      </div>";
    }
    box.innerHTML = list.length ? reviewHTML : '<div class="empty"><div class="big">★</div>還沒有寫過評價，到商品頁的「顧客評價」分頁就能撰寫喔</div>';
  } else if (tab === 'coupons') {
    var list = api('/api/coupons');
    box.innerHTML = ("<p style=\"margin-bottom:12px;font-size:14px;color:var(--muted)\">結帳時輸入優惠代碼即可折抵；單筆訂單滿 NT$3,000 另享免運。</p>\n" +
                      "      <div class=\"coupon-grid\">" +
                      String(CourseList.map(list, function (c) { return (("\n" +
    "        <div class=\"coupon-card\">\n" +
    "          <span class=\"coupon-code\">" +
    String(esc(c.code)) +
    "</span>\n" +
    "          <strong>" +
    String(esc(c.title)) +
    "</strong>\n" +
    "          <small style=\"color:var(--muted)\">" +
    String(esc(c.description)) +
    "</small>\n" +
    "          <small>" +
    String(c.type === 'percent' ? (c.value % 10 === 0 ? c.value / 10 : c.value) + ' 折' : '折抵 ' + money(c.value)) +
    String(c.min ? '｜滿 ' + money(c.min) : '') +
    String(c.category ? '｜限' + CATEGORY_NAME[c.category] : '') +
    String(c.firstOnly ? '｜限首購' : '') +
    "</small>\n" +
    "        </div>")); }).join('')) +
                      "</div>");
  } else {
    box.innerHTML = ("\n" +
                      "      <form class=\"card\" id=\"profileForm\">\n" +
                      "        <h3 style=\"margin-bottom:14px\">個人資料</h3>\n" +
                      "        <div class=\"form-row\">\n" +
                      "          <div class=\"form-group\"><label>姓名</label><input class=\"form-control\" name=\"name\" value=\"" +
                      String(esc(me.name)) +
                      "\" required></div>\n" +
                      "          <div class=\"form-group\"><label>手機</label><input class=\"form-control\" name=\"phone\" value=\"" +
                      String(esc(me.phone)) +
                      "\"></div>\n" +
                      "        </div>\n" +
                      "        <div class=\"form-group\"><label>Email</label><input class=\"form-control\" type=\"email\" name=\"email\" value=\"" +
                      String(esc(me.email)) +
                      "\" required></div>\n" +
                      "        <div class=\"form-group\"><label>地址</label><input class=\"form-control\" name=\"address\" value=\"" +
                      String(esc(me.address)) +
                      "\"></div>\n" +
                      "        <h4 style=\"margin:18px 0 10px\">修改密碼（不修改請留空）</h4>\n" +
                      "        <div class=\"form-row\">\n" +
                      "          <div class=\"form-group\"><label>舊密碼</label><input class=\"form-control\" type=\"password\" name=\"oldPassword\"></div>\n" +
                      "          <div class=\"form-group\"><label>新密碼</label><input class=\"form-control\" type=\"password\" name=\"newPassword\" minlength=\"6\"></div>\n" +
                      "        </div>\n" +
                      "        <button class=\"btn btn-primary btn-block\">儲存變更</button>\n" +
                      "        <p class=\"msg-error\" id=\"profErr\"></p>\n" +
                      "      </form>");
    $('#profileForm').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target;
      var body = {};
      var fields = ['name', 'phone', 'email', 'address', 'oldPassword', 'newPassword'];
      for (var i = 0; i < fields.length; i++) {
        body[fields[i]] = f[fields[i]].value;
      }
      try { me = api('/api/me', { method: 'PUT', body: body }); Auth.setUser(me); toast('資料已更新'); $('#hello').textContent = ("" + String(me.name) + "，您好！"); f.oldPassword.value = f.newPassword.value = ''; $('#profErr').textContent = ''; }
      catch (err) { $('#profErr').textContent = err.message; }
    };
  }
}
window.reloadFavs = function () { return (showTab('favorites')); };

if (Auth.token()) showMember();
else showGuest(qs('tab') === 'register' ? 'register' : 'login');
