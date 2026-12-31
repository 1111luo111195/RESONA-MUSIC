/* 會員中心：登入、註冊、訂單查詢、收藏清單、修改個人資料 */
const redirect = qs('redirect');

function afterLogin(token, user) {
  Auth.set(token, user);
  location.href = redirect || 'member.html';
}

/* ---------- 未登入 ---------- */
function showGuest(which = 'login') {
  $('#guest').classList.remove('hidden');
  $$('[data-g]').forEach(b => b.classList.toggle('active', b.dataset.g === which));
  $('#loginForm').classList.toggle('hidden', which !== 'login');
  $('#registerForm').classList.toggle('hidden', which !== 'register');
}
$$('[data-g]').forEach(b => b.onclick = () => showGuest(b.dataset.g));

$('#loginForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  try {
    const r = await api('/api/login', { method: 'POST', body: { username: f.username.value.trim(), password: f.password.value } });
    afterLogin(r.token, r.user);
  } catch (err) { $('#loginErr').textContent = err.message; }
};
$('#registerForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  if (f.password.value !== f.password2.value) return $('#regErr').textContent = '兩次輸入的密碼不一致';
  const body = { username: f.username.value.trim(), password: f.password.value, name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() };
  try {
    await api('/api/register', { method: 'POST', body });
    const r = await api('/api/login', { method: 'POST', body: { username: body.username, password: body.password } });
    toast('註冊成功，歡迎加入！');
    afterLogin(r.token, r.user);
  } catch (err) { $('#regErr').textContent = err.message; }
};

/* ---------- 已登入 ---------- */
let me;
async function showMember() {
  try { me = await api('/api/me'); } catch (e) { return showGuest(); }
  Auth.setUser(me);
  favoriteIds = new Set(me.favorites);
  $('#member').classList.remove('hidden');
  $('#hello').textContent = `${me.name}，您好！`;
  $('#since').textContent = `會員帳號：${me.username}　｜　加入日期：${me.createdAt}`;
  if (me.role === 'admin') $('#adminLink').classList.remove('hidden');
  $('#logout').onclick = () => Auth.logout();
  $$('[data-t]').forEach(b => b.onclick = () => showTab(b.dataset.t));
  showTab(['orders', 'favorites', 'reviews', 'coupons', 'profile'].includes(qs('tab')) ? qs('tab') : 'orders');
}

async function showTab(tab) {
  $$('[data-t]').forEach(b => b.classList.toggle('active', b.dataset.t === tab));
  history.replaceState(null, '', '?tab=' + tab);
  const box = $('#tabContent');
  if (tab === 'orders') {
    const orders = await api('/api/orders');
    box.innerHTML = orders.length ? orders.map(o => `
      <div class="order-card">
        <div class="head"><strong>${o.orderNo}</strong><span class="status s-${o.status}">${o.status}</span></div>
        <div style="font-size:14px;color:var(--muted)">${new Date(o.createdAt).toLocaleString('zh-TW')}｜${o.shipping}｜${o.payment}</div>
        <div style="margin:6px 0;font-size:14px">${o.items.map(i => esc(i.name) + ' × ' + i.qty).join('、')}</div>
        <div class="head" style="margin:0"><strong style="color:var(--brown)">${money(o.total)}</strong>
          <span><a class="btn btn-outline btn-sm" href="order.html?id=${o.id}">訂單明細</a>
          ${o.status === '待處理' ? `<button class="btn btn-sm btn-danger" data-cancel="${o.id}">取消訂單</button>` : ''}</span></div>
      </div>`).join('') : '<div class="empty"><div class="big">📦</div>還沒有訂單喔<br><br><a class="btn btn-primary" href="products.html">去逛逛</a></div>';
    $$('[data-cancel]').forEach(b => b.onclick = async () => {
      if (!confirm('確定要取消這筆訂單嗎？')) return;
      try { await api(`/api/orders/${b.dataset.cancel}/cancel`, { method: 'POST' }); toast('訂單已取消'); showTab('orders'); }
      catch (e) { toast(e.message); }
    });
  } else if (tab === 'favorites') {
    const favs = await api('/api/favorites');
    box.innerHTML = favs.length ? `<div class="product-grid">${favs.map(p => productCard(p, { onremove: 'reloadFavs' })).join('')}</div>`
      : '<div class="empty"><div class="big">♡</div>還沒有收藏商品，點商品上的愛心即可收藏</div>';
  } else if (tab === 'reviews') {
    const list = await api('/api/my-reviews');
    box.innerHTML = list.length ? list.map(r => `
      <div class="order-card">
        <div class="head"><a href="product.html?id=${r.productId}"><strong>${esc(r.productName)}</strong></a><small style="color:var(--muted)">${r.date}</small></div>
        <div style="color:#d9a43a">${stars(r.rating)}</div><div>${esc(r.text)}</div>
      </div>`).join('') : '<div class="empty"><div class="big">★</div>還沒有寫過評價，到商品頁的「顧客評價」分頁就能撰寫喔</div>';
  } else if (tab === 'coupons') {
    const list = await api('/api/coupons');
    box.innerHTML = `<p style="margin-bottom:12px;font-size:14px;color:var(--muted)">結帳時輸入優惠代碼即可折抵；單筆訂單滿 NT$3,000 另享免運。</p>
      <div class="coupon-grid">${list.map(c => `
        <div class="coupon-card">
          <span class="coupon-code">${esc(c.code)}</span>
          <strong>${esc(c.title)}</strong>
          <small style="color:var(--muted)">${esc(c.description)}</small>
          <small>${c.type === 'percent' ? (c.value % 10 === 0 ? c.value / 10 : c.value) + ' 折' : '折抵 ' + money(c.value)}${c.min ? '｜滿 ' + money(c.min) : ''}${c.category ? '｜限' + CATEGORY_NAME[c.category] : ''}${c.firstOnly ? '｜限首購' : ''}</small>
        </div>`).join('')}</div>`;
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
    $('#profileForm').onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const body = Object.fromEntries(['name', 'phone', 'email', 'address', 'oldPassword', 'newPassword'].map(k => [k, f[k].value]));
      try { me = await api('/api/me', { method: 'PUT', body }); Auth.setUser(me); toast('資料已更新'); $('#hello').textContent = `${me.name}，您好！`; f.oldPassword.value = f.newPassword.value = ''; $('#profErr').textContent = ''; }
      catch (err) { $('#profErr').textContent = err.message; }
    };
  }
}
window.reloadFavs = () => showTab('favorites');

if (Auth.token()) showMember();
else showGuest(qs('tab') === 'register' ? 'register' : 'login');
