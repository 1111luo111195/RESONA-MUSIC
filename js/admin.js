/* ===== 後台管理：會員管理、商品管理、訂單管理、網站管理 ===== */
let options;

/* ---------- 登入檢查 ---------- */
async function boot() {
  const user = Auth.user();
  if (!Auth.token() || !user || user.role !== 'admin') return showLogin();
  try { const me = await api('/api/me'); if (me.role !== 'admin') return showLogin('此帳號沒有管理員權限'); }
  catch (e) { return showLogin(); }
  options = await api('/api/options');
  $('#loginView').classList.add('hidden');
  $('#side').classList.remove('hidden');
  $('#main').classList.remove('hidden');
  $('#adminName').textContent = '👤 ' + user.name;
  $$('[data-page]').forEach(b => b.onclick = () => go(b.dataset.page));
  $('#logout').onclick = e => { e.preventDefault(); Auth.logout(); };
  go(location.hash.slice(1) || 'dashboard');
}
function showLogin(msg = '') {
  $('#side').classList.add('hidden'); $('#main').classList.add('hidden');
  $('#loginView').classList.remove('hidden');
  $('#loginErr').textContent = msg;
}
$('#adminLogin').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  try {
    const r = await api('/api/login', { method: 'POST', body: { username: f.username.value, password: f.password.value } });
    if (r.user.role !== 'admin') return showLogin('此帳號沒有管理員權限');
    Auth.set(r.token, r.user);
    boot();
  } catch (err) { showLogin(err.message); }
};

const pages = { dashboard, users, products, orders, news, coupons, guestbook };
function go(page) {
  if (!pages[page]) page = 'dashboard';
  location.hash = page;
  $$('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  pages[page]().catch(e => toast(e.message));
}

/* ---------- 共用：彈出視窗 ---------- */
function modal(title, bodyHTML, onSave) {
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `<form class="modal"><h3>${title}</h3>${bodyHTML}
    <p class="msg-error"></p>
    <div class="foot"><button type="button" class="btn btn-outline" data-close>取消</button><button class="btn btn-primary">儲存</button></div></form>`;
  document.body.appendChild(mask);
  const close = () => mask.remove();
  $('[data-close]', mask).onclick = close;
  mask.onclick = e => { if (e.target === mask) close(); };
  $('form', mask).onsubmit = async e => {
    e.preventDefault();
    try { await onSave(e.target); close(); } catch (err) { $('.msg-error', mask).textContent = err.message; }
  };
  return mask;
}

/* ===== 總覽 ===== */
async function dashboard() {
  const s = await api('/api/admin/stats');
  const recent = (await api('/api/admin/orders')).slice(0, 5);
  $('#main').innerHTML = `
    <h2>📊 總覽 <button class="btn btn-sm btn-danger" id="resetAll">重設所有資料</button></h2>
    <div class="stat-grid">
      <div class="stat"><div class="num" id="adminVisitCount">${Number(s.visitors).toLocaleString()}</div><div class="lbl">累積訪客人次</div></div>
      <div class="stat"><div class="num">${s.users}</div><div class="lbl">會員人數</div></div>
      <div class="stat"><div class="num">${s.products}</div><div class="lbl">商品數量</div></div>
      <div class="stat"><div class="num">${s.orders}</div><div class="lbl">有效訂單</div></div>
      <div class="stat"><div class="num">${s.pending}</div><div class="lbl">待處理訂單</div></div>
      <div class="stat"><div class="num">${money(s.revenue)}</div><div class="lbl">營業額</div></div>
    </div>
    <div class="card"><h3 style="margin-bottom:10px">⚠️ 庫存不足（≤ 3 件）</h3>
      ${s.lowStock.length ? s.lowStock.map(p => `<div class="summary-row"><span>${esc(p.name)}</span><strong style="color:var(--danger)">${p.stock} 件</strong></div>`).join('') : '<p style="color:var(--muted)">目前沒有庫存不足的商品</p>'}
    </div>
    <div class="card"><h3 style="margin-bottom:10px">🕒 最新訂單</h3>
      ${recent.length ? recent.map(o => `<div class="summary-row"><span>${o.orderNo}　${esc(o.recipient.name)}</span><span><span class="status s-${o.status}">${o.status}</span>　${money(o.total)}</span></div>`).join('') : '<p style="color:var(--muted)">還沒有訂單</p>'}
    </div>`;
  $('#resetAll').onclick = () => {
    if (!confirm('確定要把商品、會員、訂單、消息全部恢復成初始範例資料嗎？')) return;
    Backend.reset(); localStorage.removeItem('cart'); Auth.clear(); location.reload();
  };
}

/* ===== 會員管理：會員資料、帳號管理 ===== */
async function users() {
  const list = await api('/api/admin/users');
  $('#main').innerHTML = `<h2>👥 會員管理 <small style="font-size:14px;color:var(--muted)">共 ${list.length} 位</small></h2>
    <div class="toolbar"><input class="form-control" id="kw" placeholder="搜尋帳號 / 姓名 / Email"></div>
    <div class="table-wrap"><table class="data"><thead><tr>
      <th>ID</th><th>帳號</th><th>姓名</th><th>Email</th><th>手機</th><th>身分</th><th>狀態</th><th>加入日期</th><th>操作</th>
    </tr></thead><tbody id="rows"></tbody></table></div>`;
  const draw = kw => {
    $('#rows').innerHTML = list.filter(u => !kw || (u.username + u.name + u.email).toLowerCase().includes(kw.toLowerCase())).map(u => `<tr>
      <td>${u.id}</td><td>${esc(u.username)}</td><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td>
      <td>${u.role === 'admin' ? '<span class="status" style="background:var(--brown-dark)">管理員</span>' : '會員'}</td>
      <td>${u.disabled ? '<span class="status" style="background:#999">停用</span>' : '<span class="status s-已完成">正常</span>'}</td>
      <td>${u.createdAt}</td>
      <td><button class="btn btn-outline btn-sm" data-edit="${u.id}">編輯</button>
          <button class="btn btn-sm btn-light" data-toggle="${u.id}">${u.disabled ? '啟用' : '停用'}</button>
          <button class="btn btn-sm btn-danger" data-del="${u.id}">刪除</button></td></tr>`).join('');
  };
  draw('');
  $('#kw').oninput = e => draw(e.target.value);
  $('#rows').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.toggle) {
        const u = list.find(x => x.id == b.dataset.toggle);
        await api('/api/admin/users/' + u.id, { method: 'PUT', body: { disabled: !u.disabled } });
        toast(u.disabled ? '已啟用帳號' : '已停用帳號'); users();
      } else if (b.dataset.del) {
        if (!confirm('確定要刪除這位會員嗎？此動作無法復原')) return;
        await api('/api/admin/users/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); users();
      } else if (b.dataset.edit) {
        const u = list.find(x => x.id == b.dataset.edit);
        modal('編輯會員：' + esc(u.username), `
          <div class="form-row"><div class="form-group"><label>姓名</label><input class="form-control" name="name" value="${esc(u.name)}"></div>
          <div class="form-group"><label>手機</label><input class="form-control" name="phone" value="${esc(u.phone)}"></div></div>
          <div class="form-group"><label>Email</label><input class="form-control" name="email" value="${esc(u.email)}"></div>
          <div class="form-group"><label>地址</label><input class="form-control" name="address" value="${esc(u.address)}"></div>
          <div class="form-row"><div class="form-group"><label>身分</label><select class="form-control" name="role">
            <option value="member" ${u.role === 'member' ? 'selected' : ''}>一般會員</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>管理員</option></select></div>
          <div class="form-group"><label>重設密碼（留空不改）</label><input class="form-control" name="resetPassword" minlength="6"></div></div>`,
          async f => {
            const body = { name: f.name.value, phone: f.phone.value, email: f.email.value, address: f.address.value, role: f.role.value };
            if (f.resetPassword.value) body.resetPassword = f.resetPassword.value;
            await api('/api/admin/users/' + u.id, { method: 'PUT', body }); toast('已儲存'); users();
          });
      }
    } catch (err) { toast(err.message); }
  };
}

/* ===== 商品管理：上架、修改、刪除 ===== */
async function products() {
  const [list, cats] = await Promise.all([api('/api/products'), api('/api/categories')]);
  $('#main').innerHTML = `<h2>🎸 商品管理 <button class="btn btn-primary btn-sm" id="addBtn">＋ 上架新商品</button></h2>
    <div class="toolbar">
      <input class="form-control" id="kw" placeholder="搜尋商品名稱 / 品牌">
      <select class="form-control" id="cat"><option value="">全部分類</option>${cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
    </div>
    <div class="table-wrap"><table class="data"><thead><tr>
      <th>圖</th><th>編號</th><th>商品名稱</th><th>分類</th><th>品牌</th><th>價格</th><th>庫存</th><th>熱門</th><th>操作</th>
    </tr></thead><tbody id="rows"></tbody></table></div>`;
  const draw = () => {
    const kw = $('#kw').value.toLowerCase(), cat = $('#cat').value;
    $('#rows').innerHTML = list.filter(p => (!cat || p.category === cat) && (!kw || (p.name + p.brand).toLowerCase().includes(kw))).map(p => `<tr>
      <td>${productArt(p)}</td><td>${esc(p.sku)}</td><td class="wrap"><a href="product.html?id=${p.id}" target="_blank">${esc(p.name)}</a></td>
      <td>${CATEGORY_NAME[p.category] || p.category}</td><td>${esc(p.brand)}</td><td>${money(p.price)}</td>
      <td style="${p.stock <= 3 ? 'color:var(--danger);font-weight:700' : ''}">${p.stock}</td><td>${p.hot ? '🔥' : ''}</td>
      <td><button class="btn btn-outline btn-sm" data-edit="${p.id}">修改</button> <button class="btn btn-sm btn-danger" data-del="${p.id}">刪除</button></td></tr>`).join('');
  };
  draw();
  $('#kw').oninput = draw; $('#cat').onchange = draw;
  $('#addBtn').onclick = () => productForm(null, cats);
  $('#rows').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.edit) productForm(list.find(p => p.id == b.dataset.edit), cats);
    if (b.dataset.del) {
      if (!confirm('確定要刪除（下架）這個商品嗎？')) return;
      try { await api('/api/admin/products/' + b.dataset.del, { method: 'DELETE' }); } catch (err) { toast(err.message); return; }
      toast('商品已刪除'); products();
    }
  };
}
function productForm(p, cats) {
  const isNew = !p;
  p = p || { name: '', brand: '', category: 'acoustic', price: '', stock: 10, description: '', image: '', color: '#b8977a', hot: false, specs: {}, sku: '' };
  const specRow = (k = '', v = '') => `<div class="spec-row"><input class="form-control" placeholder="項目" value="${esc(k)}"><input class="form-control" placeholder="內容" value="${esc(v)}"><button type="button" class="btn btn-sm btn-outline" onclick="this.parentNode.remove()">✕</button></div>`;
  const m = modal(isNew ? '上架新商品' : '修改商品', `
    <div class="form-group"><label>商品名稱 *</label><input class="form-control" name="name" value="${esc(p.name)}" required></div>
    <div class="form-row">
      <div class="form-group"><label>分類 *</label><select class="form-control" name="category">${cats.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
      <div class="form-group"><label>品牌</label><input class="form-control" name="brand" value="${esc(p.brand)}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>價格 *</label><input class="form-control" type="number" min="0" name="price" value="${p.price}" required></div>
      <div class="form-group"><label>庫存</label><input class="form-control" type="number" min="0" name="stock" value="${p.stock}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>商品編號（留空自動產生）</label><input class="form-control" name="sku" value="${esc(p.sku)}"></div>
      <div class="form-group"><label>代表色（無圖片時使用）</label><input class="form-control" type="color" name="color" value="${esc(p.color)}" style="height:42px"></div>
    </div>
    <div class="form-group"><label>圖片網址（可留空，例如 /images/guitar.jpg）</label><input class="form-control" name="image" value="${esc(p.image)}"></div>
    <div class="form-group"><label>產品介紹</label><textarea class="form-control" name="description" rows="3">${esc(p.description)}</textarea></div>
    <div class="form-group"><label>商品規格</label><div id="specs">${Object.entries(p.specs).map(([k, v]) => specRow(k, v)).join('')}</div>
      <button type="button" class="btn btn-sm btn-outline" id="addSpec">＋ 新增規格</button></div>
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="hot" ${p.hot ? 'checked' : ''}> 設為熱門商品（顯示在首頁）</label>`,
    async f => {
      const specs = {};
      $$('.spec-row', f).forEach(r => { const [k, v] = $$('input', r).map(i => i.value.trim()); if (k) specs[k] = v; });
      const body = { name: f.name.value, category: f.category.value, brand: f.brand.value, price: f.price.value, stock: f.stock.value,
        sku: f.sku.value, color: f.color.value, image: f.image.value, description: f.description.value, hot: f.hot.checked, specs };
      if (isNew) await api('/api/admin/products', { method: 'POST', body });
      else await api('/api/admin/products/' + p.id, { method: 'PUT', body });
      toast(isNew ? '商品已上架' : '商品已更新'); products();
    });
  $('#addSpec', m).onclick = () => $('#specs', m).insertAdjacentHTML('beforeend', specRow());
}

/* ===== 訂單管理：訂單查詢、訂單處理 ===== */
async function orders() {
  $('#main').innerHTML = `<h2>📦 訂單管理</h2>
    <div class="toolbar">
      <input class="form-control" id="kw" placeholder="搜尋訂單編號 / 帳號 / 收件人">
      <select class="form-control" id="st"><option value="">全部狀態</option>${options.orderStatus.map(s => `<option>${s}</option>`).join('')}</select>
    </div>
    <div class="table-wrap"><table class="data"><thead><tr>
      <th>訂單編號</th><th>下單時間</th><th>會員</th><th>收件人</th><th>商品</th><th>金額</th><th>配送 / 付款</th><th>狀態</th><th></th>
    </tr></thead><tbody id="rows"></tbody></table></div>`;
  let list = [];
  const load = async () => {
    const q = new URLSearchParams({ q: $('#kw').value, status: $('#st').value });
    list = await api('/api/admin/orders?' + q);
    $('#rows').innerHTML = list.length ? list.map(o => `<tr>
      <td>${o.orderNo}</td><td>${new Date(o.createdAt).toLocaleString('zh-TW')}</td><td>${esc(o.username)}</td>
      <td>${esc(o.recipient.name)}<br><small>${esc(o.recipient.phone)}</small></td>
      <td class="wrap">${o.items.map(i => esc(i.name) + ' × ' + i.qty).join('<br>')}</td>
      <td><strong>${money(o.total)}</strong></td><td>${o.shipping}<br><small>${o.payment}</small></td>
      <td><select class="form-control" data-id="${o.id}" style="padding:4px 8px">${options.orderStatus.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td><button class="btn btn-outline btn-sm" data-view="${o.id}">明細</button></td></tr>`).join('')
      : '<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:30px">沒有訂單</td></tr>';
  };
  await load();
  $('#kw').oninput = load; $('#st').onchange = load;
  $('#rows').onchange = async e => {
    if (!e.target.dataset.id) return;
    try { await api('/api/admin/orders/' + e.target.dataset.id, { method: 'PUT', body: { status: e.target.value } }); toast('訂單狀態已更新為「' + e.target.value + '」'); }
    catch (err) { toast(err.message); load(); }
  };
  $('#rows').onclick = e => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    const o = list.find(x => x.id == b.dataset.view);
    const m = modal('訂單明細 ' + o.orderNo, `
      ${o.items.map(i => `<div class="summary-row"><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.subtotal)}</span></div>`).join('')}
      ${o.discount ? `<div class="summary-row"><span>優惠折抵（${esc(o.couponCode)}）</span><span>− ${money(o.discount)}</span></div>` : ''}
      <div class="summary-row"><span>運費</span><span>${money(o.shippingFee)}</span></div>
      <div class="summary-row total"><span>總計</span><span>${money(o.total)}</span></div>
      <table class="spec-table" style="margin-top:10px">
        <tr><th>會員帳號</th><td>${esc(o.username)}</td></tr>
        <tr><th>收件人</th><td>${esc(o.recipient.name)}　${esc(o.recipient.phone)}</td></tr>
        <tr><th>Email</th><td>${esc(o.recipient.email)}</td></tr>
        <tr><th>地址</th><td>${esc(o.recipient.address)}</td></tr>
        <tr><th>配送 / 付款</th><td>${o.shipping}　/　${o.payment}</td></tr>
        <tr><th>備註</th><td>${esc(o.note) || '—'}</td></tr>
        <tr><th>狀態</th><td><span class="status s-${o.status}">${o.status}</span></td></tr>
      </table>`, async () => {});
    $('.btn-primary', m).textContent = '關閉';
  };
}

/* ===== 網站管理：最新消息、活動公告 ===== */
async function news() {
  const list = await api('/api/news');
  $('#main').innerHTML = `<h2>📰 網站管理（最新消息 / 活動公告） <button class="btn btn-primary btn-sm" id="addBtn">＋ 新增消息</button></h2>
    <div class="table-wrap"><table class="data"><thead><tr>
      <th>日期</th><th>類型</th><th>標籤</th><th>標題</th><th>首頁輪播</th><th>操作</th>
    </tr></thead><tbody>${list.map(n => `<tr>
      <td>${n.date}</td><td>${n.type === 'event' ? '活動公告' : '最新消息'}</td><td><span class="status">${esc(n.tag)}</span></td>
      <td class="wrap">${esc(n.title)}</td><td>${n.banner ? '✅' : ''}</td>
      <td><button class="btn btn-outline btn-sm" data-edit="${n.id}">編輯</button> <button class="btn btn-sm btn-danger" data-del="${n.id}">刪除</button></td></tr>`).join('')}
    </tbody></table></div>`;
  const form = n => {
    const isNew = !n;
    n = n || { type: 'news', tag: '最新消息', title: '', content: '', banner: false, date: new Date().toISOString().slice(0, 10) };
    modal(isNew ? '新增消息' : '編輯消息', `
      <div class="form-row">
        <div class="form-group"><label>類型</label><select class="form-control" name="type">
          <option value="news" ${n.type === 'news' ? 'selected' : ''}>最新消息</option><option value="event" ${n.type === 'event' ? 'selected' : ''}>活動公告</option></select></div>
        <div class="form-group"><label>標籤</label><input class="form-control" name="tag" value="${esc(n.tag)}" list="tags">
          <datalist id="tags"><option>新品上市</option><option>優惠活動</option><option>音樂資訊</option><option>課程招生</option><option>門市公告</option></datalist></div>
      </div>
      <div class="form-group"><label>標題 *</label><input class="form-control" name="title" value="${esc(n.title)}" required></div>
      <div class="form-group"><label>內容</label><textarea class="form-control" name="content" rows="4">${esc(n.content)}</textarea></div>
      <div class="form-row">
        <div class="form-group"><label>日期</label><input class="form-control" type="date" name="date" value="${n.date}"></div>
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="banner" ${n.banner ? 'checked' : ''}> 顯示在首頁輪播</label>
      </div>`, async f => {
        const body = { type: f.type.value, tag: f.tag.value, title: f.title.value, content: f.content.value, date: f.date.value, banner: f.banner.checked };
        if (isNew) await api('/api/admin/news', { method: 'POST', body });
        else await api('/api/admin/news/' + n.id, { method: 'PUT', body });
        toast('已儲存'); news();
      });
  };
  $('#addBtn').onclick = () => form();
  $('#main tbody').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.edit) form(list.find(n => n.id == b.dataset.edit));
    if (b.dataset.del && confirm('確定要刪除這則消息嗎？')) { await api('/api/admin/news/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); news(); }
  };
}

/* ===== 優惠券管理 ===== */
async function coupons() {
  const list = await api('/api/admin/coupons');
  const desc = c => (c.type === 'percent' ? c.value + '%（' + (c.value % 10 === 0 ? c.value / 10 : c.value) + ' 折）' : '折 ' + money(c.value));
  $('#main').innerHTML = `<h2>🎫 優惠券管理 <button class="btn btn-primary btn-sm" id="addBtn">＋ 新增優惠券</button></h2>
    <div class="table-wrap"><table class="data"><thead><tr>
      <th>代碼</th><th>名稱</th><th>折扣</th><th>門檻</th><th>限定分類</th><th>限首購</th><th>狀態</th><th>操作</th>
    </tr></thead><tbody>${list.map(c => `<tr>
      <td><strong>${esc(c.code)}</strong></td><td class="wrap">${esc(c.title)}</td><td>${desc(c)}</td><td>${money(c.min)}</td>
      <td>${c.category ? CATEGORY_NAME[c.category] : '全館'}</td><td>${c.firstOnly ? '✅' : ''}</td>
      <td>${c.active ? '<span class="status s-已完成">啟用</span>' : '<span class="status" style="background:#999">停用</span>'}</td>
      <td><button class="btn btn-outline btn-sm" data-edit="${c.id}">編輯</button> <button class="btn btn-sm btn-danger" data-del="${c.id}">刪除</button></td></tr>`).join('')}
    </tbody></table></div>`;
  const form = c => {
    const isNew = !c;
    c = c || { code: '', title: '', type: 'percent', value: 90, min: 0, category: null, firstOnly: false, active: true, description: '' };
    modal(isNew ? '新增優惠券' : '編輯優惠券', `
      <div class="form-row">
        <div class="form-group"><label>優惠代碼 *</label><input class="form-control" name="code" value="${esc(c.code)}" required style="text-transform:uppercase"></div>
        <div class="form-group"><label>名稱 *</label><input class="form-control" name="title" value="${esc(c.title)}" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>折扣方式</label><select class="form-control" name="type">
          <option value="percent" ${c.type === 'percent' ? 'selected' : ''}>打折（90 = 9 折）</option><option value="fixed" ${c.type === 'fixed' ? 'selected' : ''}>折抵金額</option></select></div>
        <div class="form-group"><label>折扣數值 *</label><input class="form-control" type="number" min="1" name="value" value="${c.value}" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>消費門檻</label><input class="form-control" type="number" min="0" name="min" value="${c.min}"></div>
        <div class="form-group"><label>限定分類</label><select class="form-control" name="category"><option value="">全館</option><option value="guitar" ${c.category === 'guitar' ? 'selected' : ''}>木吉他及電吉他</option>
          ${Object.entries(CATEGORY_NAME).map(([k, v]) => `<option value="${k}" ${c.category === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label>說明</label><input class="form-control" name="description" value="${esc(c.description)}"></div>
      <label style="display:inline-flex;gap:6px;margin-right:16px"><input type="checkbox" name="firstOnly" ${c.firstOnly ? 'checked' : ''}> 僅限首購</label>
      <label style="display:inline-flex;gap:6px"><input type="checkbox" name="active" ${c.active ? 'checked' : ''}> 啟用</label>`,
      async f => {
        const body = { code: f.code.value, title: f.title.value, type: f.type.value, value: f.value.value, min: f.min.value,
          category: f.category.value, description: f.description.value, firstOnly: f.firstOnly.checked, active: f.active.checked };
        if (isNew) await api('/api/admin/coupons', { method: 'POST', body });
        else await api('/api/admin/coupons/' + c.id, { method: 'PUT', body });
        toast('已儲存'); coupons();
      });
  };
  $('#addBtn').onclick = () => form();
  $('#main tbody').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.edit) form(list.find(c => c.id == b.dataset.edit));
    if (b.dataset.del && confirm('確定要刪除這張優惠券嗎？')) { await api('/api/admin/coupons/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); coupons(); }
  };
}

/* ===== 留言管理 ===== */
async function guestbook() {
  const list = await api('/api/guestbook');
  const rows = list.flatMap(g => [g, ...g.replies]);
  $('#main').innerHTML = `<h2>💬 留言管理 <small style="font-size:14px;color:var(--muted)">共 ${rows.length} 則</small></h2>
    <div class="table-wrap"><table class="data"><thead><tr><th>時間</th><th>暱稱</th><th>類型</th><th>標題 / 內容</th><th>操作</th></tr></thead>
    <tbody>${rows.map(g => `<tr>
      <td>${esc(g.createdAt)}</td><td>${esc(g.author)}${g.userId ? ' <small>(會員)</small>' : ''}</td><td>${g.parentId ? '回覆' : '留言'}</td>
      <td class="wrap">${g.title ? '<strong>' + esc(g.title) + '</strong><br>' : ''}${esc(g.content)}</td>
      <td><button class="btn btn-sm btn-danger" data-del="${g.id}">刪除</button></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--muted)">沒有留言</td></tr>'}
    </tbody></table></div>`;
  $('#main tbody').onclick = async e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    if (!confirm('確定要刪除嗎？（刪除留言會一併刪除它的回覆）')) return;
    await api('/api/guestbook/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); guestbook();
  };
}

boot();

window.addEventListener('storage', e => { if (e.key === 'token' || e.key === 'musicshop_sessions' || e.key === 'musicshop_users' || e.key === null) { if (!Auth.token()) showLogin('請重新登入'); else api('/api/me').then(u => { if (u.role !== 'admin') showLogin('權限已變更'); }).catch(() => showLogin('請重新登入')); } });

window.addEventListener('storage', e => { if (e.key === 'musicshop_counter' || e.key === null) { const el = document.getElementById('adminVisitCount'); if (el) api('/api/admin/stats').then(s => { el.textContent = Number(s.visitors).toLocaleString(); }).catch(() => {}); } });
