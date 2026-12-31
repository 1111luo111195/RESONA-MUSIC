/**
 * 樂器線上商城 - 「後端」程式（在瀏覽器裡執行，不需要伺服器、不需要資料庫）
 *
 * 這個檔案模擬一個後端 API：前端呼叫 api('/api/products') 時，會交給這裡的路由處理，
 * 資料存放在瀏覽器的 localStorage（初始資料在 js/data.js）。
 * 路由寫法跟 Node.js 後端相同：route('GET', '/api/products', handler)
 *
 * 注意：localStorage 是每個瀏覽器各自一份，所以每個人打開都會從初始資料開始。
 * 想清除所有資料恢復初始狀態：在後台「總覽」按「重設所有資料」。
 */
const Backend = (() => {
  const PREFIX = 'musicshop_';

  /* ---------- 資料讀寫（localStorage） ---------- */
  function load(name) {
    const raw = localStorage.getItem(PREFIX + name);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(SEED_DATA[name] ?? []));
  }
  function save(name, data) { localStorage.setItem(PREFIX + name, JSON.stringify(data)); }
  // Migrate the stored catalog once without resetting customer or admin data.
  function migrateGuitars() {
    if (localStorage.getItem(PREFIX + 'catalog_guitars_v1')) return;
    const raw = localStorage.getItem(PREFIX + 'products');
    if (raw) {
      const list = JSON.parse(raw);
      for (const p of list) {
        if (p.category === 'guitar') {
          const known = SEED_DATA.products.find(x => x.sku === p.sku && x.name === p.name);
          p.category = known?.category || (/電吉他|Stratocaster|Telecaster|Les Paul|SG Standard|Pacifica|Ibanez|PRS/i.test(p.name) && !/電木|民謠|古典/.test(p.name) ? 'electric' : 'acoustic');
        }
      }
      for (const seed of SEED_DATA.products.filter(p => p.demoCatalog)) {
        const model = seed.brand + ' ' + seed.specs['型號'];
        if (list.some(p => p.name === seed.name || p.name === model)) continue;
        const p = JSON.parse(JSON.stringify(seed));
        if (list.some(x => x.id === p.id)) p.id = nextId(list);
        if (list.some(x => x.sku === p.sku)) p.sku = 'G' + p.id + '-NEW';
        list.push(p);
      }
      save('products', list);
    }
    localStorage.setItem(PREFIX + 'catalog_guitars_v1', '1');
  }
  function categoryMatches(actual, requested) {
    return actual === requested || (requested === 'guitar' && ['acoustic', 'electric'].includes(actual));
  }
  migrateGuitars();
  // Add new catalog records + clearly marked examples without overwriting genuine user reviews.
  function migrateGear() {
    const key = PREFIX + 'catalog_gear_v1';
    if (localStorage.getItem(key)) return;
    const raw = localStorage.getItem(PREFIX + 'products');
    if (raw) {
      const list = JSON.parse(raw);
      for (const seed of SEED_DATA.products) {
        const p = list.find(x => x.sku === seed.sku && (x.name === seed.name || (seed.sku === 'A0015' && x.name === 'Boss TU-3 調音效果器'))) || list.find(x => x.name === seed.name && x.brand === seed.brand);
        if (!p) {
          if (seed.gearCatalog) {
            const copy = JSON.parse(JSON.stringify(seed));
            if (list.some(x => x.id === copy.id)) copy.id = nextId(list);
            if (list.some(x => x.sku === copy.sku)) copy.sku = 'E' + copy.id + '-NEW';
            list.push(copy);
          }
          continue;
        }
        if (seed.sku === 'A0016' && p.category === 'accessory') p.category = 'studio';
        if (seed.sku === 'A0015' && p.name === 'Boss TU-3 調音效果器') { p.brand = seed.brand; p.name = seed.name; }
        p.reviews ||= [];
        for (const r of p.reviews) {
          if (seed.reviews.some(x => x.demo && !x.sampleId && x.user === r.user && x.rating === r.rating && x.text === r.text && x.date === r.date)) r.demo = true;
        }
        for (const r of seed.reviews.filter(x => x.sampleId)) {
          if (!p.reviews.some(x => x.sampleId === r.sampleId)) p.reviews.push(JSON.parse(JSON.stringify(r)));
        }
      }
      save('products', list);
    }
    localStorage.setItem(key, '1');
  }
  migrateGear();
  function uniqueId(name, list) {
    const key = PREFIX + 'highwater_' + name;
    const id = Math.max(nextId(list), Number(localStorage.getItem(key) || 0) + 1, nextId(SEED_DATA[name] || []));
    localStorage.setItem(key, String(id)); return id;
  }
  function nextId(list) { return list.reduce((m, x) => Math.max(m, x.id), 0) + 1; }

  /* ---------- 密碼雜湊（簡易版，課程展示用） ---------- */
  function hashString(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  function randomToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  }
  function hashPassword(password, salt = randomToken().slice(0, 8)) {
    return salt + ':' + hashString(salt + password);
  }
  function checkPassword(password, stored) {
    if (stored.startsWith('PLAIN:')) return stored.slice(6) === password; // 初始資料
    return hashPassword(password, stored.split(':')[0]) === stored;
  }

  /* ---------- 登入狀態 ---------- */
  let sessions;
  function refreshSessions() { sessions = new Map(Object.entries(JSON.parse(localStorage.getItem(PREFIX + 'sessions') || '{}'))); }
  function saveSessions() { localStorage.setItem(PREFIX + 'sessions', JSON.stringify(Object.fromEntries(sessions))); }
  function currentUser(token) {
    const userId = sessions.get(token);
    if (!userId) return null;
    return load('users').find(u => u.id === userId && !u.disabled) || null;
  }
  function publicUser(u) { const { password, ...rest } = u; return rest; }

  /* ---------- 路由表 ---------- */
  const routes = [];
  function route(method, pattern, handler, opts = {}) {
    const keys = [];
    const regex = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    routes.push({ method, regex, keys, handler, ...opts });
  }

  const CATEGORIES = [
    { id: 'acoustic', name: '木吉他', icon: '🎸' },
    { id: 'electric', name: '電吉他', icon: '🎸' },
    { id: 'keyboard', name: '鍵盤樂器', icon: '🎹' },
    { id: 'drum', name: '爵士鼓', icon: '🥁' },
    { id: 'strings', name: '弦樂', icon: '🎻' },
    { id: 'amps', name: '音箱與效果器', icon: '🎛️' },
    { id: 'studio', name: '錄音與音響設備', icon: '🎙️' },
    { id: 'accessory', name: '樂器周邊配件', icon: '🎧' },
    { id: 'course', name: '教學課程', icon: '📖' }
  ];
  const ORDER_STATUS = ['待處理', '處理中', '已出貨', '已完成', '已取消'];
  const SHIPPING = { home: { name: '宅配到府', fee: 120 }, store: { name: '超商取貨', fee: 60 }, pickup: { name: '門市自取', fee: 0 } };
  const PAYMENT = { card: '信用卡', atm: 'ATM 轉帳', cod: '貨到付款' };

  /* ===== 公開 API ===== */
  route('GET', '/api/categories', () => [200, CATEGORIES]);
  route('GET', '/api/options', () => [200, { shipping: SHIPPING, payment: PAYMENT, orderStatus: ORDER_STATUS, freeShipping: 3000 }]);

  route('GET', '/api/products', ({ query }) => {
    let list = load('products');
    const { category, q, brand, min, max, sort, hot } = query;
    if (category) list = list.filter(p => categoryMatches(p.category, category));
    if (brand) list = list.filter(p => p.brand === brand);
    if (hot) list = list.filter(p => p.hot);
    if (min) list = list.filter(p => p.price >= Number(min));
    if (max) list = list.filter(p => p.price <= Number(max));
    if (q) {
      const kw = q.toLowerCase();
      list = list.filter(p => (p.name + ' ' + p.brand + ' ' + p.description).toLowerCase().includes(kw));
    }
    const sorters = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      'newest': (a, b) => b.createdAt.localeCompare(a.createdAt),
      'rating': (a, b) => avgRating(b) - avgRating(a)
    };
    if (sorters[sort]) list = [...list].sort(sorters[sort]);
    return [200, list.map(withRating)];
  });
  route('GET', '/api/brands', () => [200, [...new Set(load('products').map(p => p.brand))].sort()]);

  route('GET', '/api/products/:id', ({ params }) => {
    const p = load('products').find(p => p.id === Number(params.id));
    return p ? [200, withRating(p)] : [404, { error: '找不到商品' }];
  });

  route('POST', '/api/products/:id/reviews', ({ params, body, user }) => {
    const products = load('products');
    const p = products.find(p => p.id === Number(params.id));
    if (!p) return [404, { error: '找不到商品' }];
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    if (!body.text || !body.text.trim()) return [400, { error: '請輸入評價內容' }];
    p.reviews.push({ user: user.name, userId: user.id, rating, text: body.text.trim().slice(0, 300), date: today() });
    save('products', products);
    return [201, withRating(p)];
  }, { auth: true });

  route('GET', '/api/news', ({ query }) => {
    let list = load('news').sort((a, b) => b.date.localeCompare(a.date));
    if (query.type) list = list.filter(n => n.type === query.type);
    if (query.banner) list = list.filter(n => n.banner);
    return [200, list];
  });
  route('GET', '/api/news/:id', ({ params }) => {
    const n = load('news').find(n => n.id === Number(params.id));
    return n ? [200, n] : [404, { error: '找不到消息' }];
  });

  /* ===== 會員 ===== */
  route('POST', '/api/register', ({ body }) => {
    const { username, password, name, email, phone } = body;
    if (!username || !password || !name || !email) return [400, { error: '請填寫所有必填欄位' }];
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return [400, { error: '帳號需為 3-20 個英數字或底線' }];
    if (password.length < 6) return [400, { error: '密碼至少 6 個字元' }];
    const users = load('users');
    if (users.some(u => u.username === username)) return [409, { error: '此帳號已被註冊' }];
    const user = {
      id: uniqueId('users', users), username, password: hashPassword(password), name, email, phone: phone || '',
      address: '', role: 'member', favorites: [], disabled: false, createdAt: today()
    };
    users.push(user);
    save('users', users);
    return [201, publicUser(user)];
  });

  route('POST', '/api/login', ({ body }) => {
    const user = load('users').find(u => u.username === body.username);
    if (!user || !checkPassword(body.password || '', user.password)) return [401, { error: '帳號或密碼錯誤' }];
    if (user.disabled) return [403, { error: '此帳號已被停用，請聯絡客服' }];
    const token = randomToken();
    sessions.set(token, user.id); saveSessions();
    return [200, { token, user: publicUser(user) }];
  });

  route('POST', '/api/logout', ({ req }) => {
    sessions.delete(req.token); saveSessions();
    return [200, { ok: true }];
  });

  route('GET', '/api/me', ({ user }) => [200, publicUser(user)], { auth: true });

  route('PUT', '/api/me', ({ user, body }) => {
    const users = load('users');
    const u = users.find(x => x.id === user.id);
    for (const k of ['name', 'email', 'phone', 'address']) if (body[k] !== undefined) u[k] = String(body[k]);
    if (body.newPassword) {
      if (!checkPassword(body.oldPassword || '', u.password)) return [400, { error: '舊密碼錯誤' }];
      if (body.newPassword.length < 6) return [400, { error: '新密碼至少 6 個字元' }];
      u.password = hashPassword(body.newPassword);
    }
    save('users', users);
    return [200, publicUser(u)];
  }, { auth: true });

  /* ===== 收藏 ===== */
  route('GET', '/api/favorites', ({ user }) => {
    const products = load('products');
    return [200, user.favorites.map(id => products.find(p => p.id === id)).filter(Boolean).map(withRating)];
  }, { auth: true });
  route('POST', '/api/favorites/:id', ({ user, params }) => {
    const users = load('users');
    const u = users.find(x => x.id === user.id);
    const id = Number(params.id);
    if (u.favorites.includes(id)) u.favorites = u.favorites.filter(x => x !== id);
    else u.favorites.push(id);
    save('users', users);
    return [200, { favorites: u.favorites, added: u.favorites.includes(id) }];
  }, { auth: true });

  /* ===== 訂單 ===== */
  route('POST', '/api/orders', ({ user, body }) => {
    const { items, recipient, shipping, payment, note } = body;
    if (!Array.isArray(items) || items.length === 0) return [400, { error: '購物車是空的' }];
    if (!recipient || !recipient.name || !recipient.phone || !recipient.address) return [400, { error: '請填寫完整收件人資料' }];
    if (!SHIPPING[shipping]) return [400, { error: '請選擇配送方式' }];
    if (!PAYMENT[payment]) return [400, { error: '請選擇付款方式' }];

    const products = load('products');
    const lines = [];
    const combined = new Map();
    for (const it of items) {
      const id = Number(it?.id), qty = Number(it?.qty);
      if (!Number.isSafeInteger(id) || !Number.isSafeInteger(qty) || qty <= 0) return [400, { error: '數量錯誤' }];
      combined.set(id, (combined.get(id) || 0) + qty);
    }
    for (const [id, qty] of combined) {
      const p = products.find(p => p.id === id);
      if (!p) return [400, { error: '有商品已下架，請重新整理購物車' }];
      if (!(qty > 0)) return [400, { error: '數量錯誤' }];
      if (p.stock < qty) return [400, { error: `「${p.name}」庫存不足（剩 ${p.stock} 件）` }];
      lines.push({ id: p.id, name: p.name, price: p.price, qty, subtotal: p.price * qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
    const shippingFee = subtotal >= 3000 ? 0 : SHIPPING[shipping].fee;
    let discount = 0, couponCode = '';
    if (body.couponCode && String(body.couponCode).trim()) {
      const r = applyCoupon(String(body.couponCode), lines, products, user);
      if (r.error) return [400, { error: r.error }];
      discount = r.discount; couponCode = r.code;
    }
    lines.forEach(l => { products.find(p => p.id === l.id).stock -= l.qty; });
    save('products', products);
    const orders = load('orders');
    const order = {
      id: nextId(orders),
      orderNo: 'MS' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + String(nextId(orders)).padStart(4, '0'),
      userId: user.id, username: user.username, items: lines, subtotal, discount, couponCode, shippingFee, total: Math.max(0, subtotal - discount + shippingFee),
      recipient: { name: recipient.name, phone: recipient.phone, address: recipient.address, email: recipient.email || '' },
      shipping: SHIPPING[shipping].name, payment: PAYMENT[payment], note: note || '',
      status: '待處理', createdAt: new Date().toISOString()
    };
    orders.push(order);
    save('orders', orders);
    return [201, order];
  }, { auth: true });

  route('GET', '/api/orders', ({ user }) =>
    [200, load('orders').filter(o => o.userId === user.id).sort((a, b) => b.id - a.id)], { auth: true });

  route('GET', '/api/orders/:id', ({ user, params }) => {
    const o = load('orders').find(o => o.id === Number(params.id));
    if (!o || (o.userId !== user.id && user.role !== 'admin')) return [404, { error: '找不到訂單' }];
    return [200, o];
  }, { auth: true });

  route('POST', '/api/orders/:id/cancel', ({ user, params }) => {
    const orders = load('orders');
    const o = orders.find(o => o.id === Number(params.id) && o.userId === user.id);
    if (!o) return [404, { error: '找不到訂單' }];
    if (o.status !== '待處理') return [400, { error: '訂單已在處理中，無法取消' }];
    o.status = '已取消';
    restock(o);
    save('orders', orders);
    return [200, o];
  }, { auth: true });

  /* ===== 線上客服（關鍵字自動回覆） ===== */
  route('POST', '/api/chat', ({ body }) => {
    const msg = String(body.message || '');
    const rules = [
      [/運費|免運|寄送|配送/, '單筆訂單滿 NT$3,000 免運費！宅配 NT$120、超商取貨 NT$60、門市自取免運費。'],
      [/付款|刷卡|信用卡|轉帳/, '我們提供信用卡、ATM 轉帳與貨到付款三種付款方式。'],
      [/退貨|退款|換貨/, '商品到貨 7 天內可申請退換貨，請保持商品完整並至「會員中心 > 我的訂單」聯絡我們。'],
      [/訂單|查詢|出貨/, '登入後到「會員中心 > 我的訂單」即可查看訂單狀態喔！'],
      [/課程|教學|上課/, '我們有吉他、鋼琴、爵士鼓等入門課程，可在「教學課程」分類查看並直接購買。'],
      [/保養|維修/, '吉他維修與保養服務請攜帶樂器至門市，或來電 (02)1234-5678 預約。'],
      [/門市|地址|營業/, '門市地址：台北市大安區音樂路 88 號，營業時間 11:00–21:00。'],
      [/你好|哈囉|hi|hello/i, '您好！我是樂器商城小幫手 🎵 請問有什麼可以幫您？']
    ];
    const hit = rules.find(([re]) => re.test(msg));
    return [200, { reply: hit ? hit[1] : '感謝您的詢問！客服人員將盡快回覆您。您也可以詢問：運費、付款、退貨、訂單、課程、門市。' }];
  });

  /* ===== 後台管理（需 admin 權限） ===== */
  route('GET', '/api/admin/stats', () => {
    const orders = load('orders').filter(o => o.status !== '已取消');
    return [200, {
      visitors: load('counter'),
      users: load('users').filter(u => u.role === 'member').length,
      products: load('products').length,
      orders: orders.length,
      revenue: orders.reduce((s, o) => s + o.total, 0),
      pending: orders.filter(o => o.status === '待處理').length,
      lowStock: load('products').filter(p => p.stock <= 3).map(p => ({ id: p.id, name: p.name, stock: p.stock }))
    }];
  }, { admin: true });

  // 會員管理
  route('GET', '/api/admin/users', () => [200, load('users').map(publicUser)], { admin: true });
  route('PUT', '/api/admin/users/:id', ({ params, body, user }) => {
    const users = load('users');
    const u = users.find(x => x.id === Number(params.id));
    if (!u) return [404, { error: '找不到會員' }];
    if (u.id === user.id && (body.disabled || body.role === 'member')) return [400, { error: '不能停用或降級自己的帳號' }];
    for (const k of ['name', 'email', 'phone', 'address']) if (body[k] !== undefined) u[k] = String(body[k]);
    if (body.role === 'admin' || body.role === 'member') u.role = body.role;
    if (body.disabled !== undefined) u.disabled = !!body.disabled;
    if (body.resetPassword) u.password = hashPassword(body.resetPassword);
    save('users', users);
    return [200, publicUser(u)];
  }, { admin: true });
  route('DELETE', '/api/admin/users/:id', ({ params, user }) => {
    if (Number(params.id) === user.id) return [400, { error: '不能刪除自己的帳號' }];
    const list = load('users');
    if (!list.some(x => x.id === Number(params.id))) return [404, { error: '找不到資料' }];
    const key = PREFIX + 'highwater_users';
    localStorage.setItem(key, String(Math.max(Number(localStorage.getItem(key) || 0), nextId(list)-1)));
    save('users', list.filter(x => x.id !== Number(params.id)));
    return [200, { ok: true }];
  }, { admin: true });

  // 商品管理
  function cleanProduct(body, p = {}) {
    const fields = ['name', 'brand', 'category', 'description', 'image', 'color', 'sku'];
    for (const k of fields) if (body[k] !== undefined) p[k] = String(body[k]);
    if (body.price !== undefined) p.price = Math.max(0, Number(body.price) || 0);
    if (body.stock !== undefined) p.stock = Math.max(0, Math.floor(Number(body.stock) || 0));
    if (body.hot !== undefined) p.hot = !!body.hot;
    if (body.specs !== undefined && typeof body.specs === 'object') p.specs = body.specs;
    return p;
  }
  route('POST', '/api/admin/products', ({ body }) => {
    if (!body.name || !body.category || body.price === undefined) return [400, { error: '名稱、分類、價格為必填' }];
    const products = load('products');
    const p = cleanProduct(body, { id: uniqueId('products', products), reviews: [], specs: {}, hot: false, image: '', color: '#c8a27a', createdAt: today() });
    if (!p.sku) p.sku = 'A' + String(p.id).padStart(4, '0');
    if (products.some(x => x.sku === p.sku)) return [409, { error: '商品編號重複' }];
    products.push(p);
    save('products', products);
    return [201, p];
  }, { admin: true });
  route('PUT', '/api/admin/products/:id', ({ params, body }) => {
    const products = load('products');
    const p = products.find(x => x.id === Number(params.id));
    if (!p) return [404, { error: '找不到商品' }];
    cleanProduct(body, p);
    if (!p.name.trim() || !p.sku.trim() || products.some(x => x.id !== p.id && x.sku === p.sku)) return [400, { error: '商品名稱或編號無效、重複' }];
    save('products', products);
    return [200, p];
  }, { admin: true });
  route('DELETE', '/api/admin/products/:id', ({ params }) => {
    const list = load('products');
    if (!list.some(x => x.id === Number(params.id))) return [404, { error: '找不到資料' }];
    const key = PREFIX + 'highwater_products';
    localStorage.setItem(key, String(Math.max(Number(localStorage.getItem(key) || 0), nextId(list)-1)));
    save('products', list.filter(x => x.id !== Number(params.id)));
    return [200, { ok: true }];
  }, { admin: true });

  // 訂單管理
  route('GET', '/api/admin/orders', ({ query }) => {
    let list = load('orders').sort((a, b) => b.id - a.id);
    if (query.status) list = list.filter(o => o.status === query.status);
    if (query.q) list = list.filter(o => (o.orderNo + o.username + o.recipient.name).includes(query.q));
    return [200, list];
  }, { admin: true });
  route('PUT', '/api/admin/orders/:id', ({ params, body }) => {
    const orders = load('orders');
    const o = orders.find(x => x.id === Number(params.id));
    if (!o) return [404, { error: '找不到訂單' }];
    if (!ORDER_STATUS.includes(body.status)) return [400, { error: '狀態錯誤' }];
    if (body.status === '已取消' && o.status !== '已取消') restock(o);
    if (o.status === '已取消' && body.status !== '已取消') {
      const products = load('products'), quantities = new Map();
      for (const l of o.items) quantities.set(l.id, (quantities.get(l.id) || 0) + l.qty);
      for (const [id, qty] of quantities) {
        const p = products.find(p => p.id === id);
        if (!p || p.stock < qty) return [400, { error: '商品已下架或庫存不足，無法恢復訂單' }];
      }
      for (const [id, qty] of quantities) products.find(p => p.id === id).stock -= qty;
      save('products', products);
    }
    o.status = body.status;
    save('orders', orders);
    return [200, o];
  }, { admin: true });

  // 網站管理（最新消息 / 活動公告）
  route('POST', '/api/admin/news', ({ body }) => {
    if (!body.title) return [400, { error: '請輸入標題' }];
    const news = load('news');
    const n = { id: nextId(news), type: body.type === 'event' ? 'event' : 'news', title: body.title, tag: body.tag || '最新消息',
      content: body.content || '', banner: !!body.banner, date: body.date || today() };
    news.push(n);
    save('news', news);
    return [201, n];
  }, { admin: true });
  route('PUT', '/api/admin/news/:id', ({ params, body }) => {
    const news = load('news');
    const n = news.find(x => x.id === Number(params.id));
    if (!n) return [404, { error: '找不到消息' }];
    for (const k of ['title', 'tag', 'content', 'date']) if (body[k] !== undefined) n[k] = String(body[k]);
    if (body.type !== undefined) n.type = body.type === 'event' ? 'event' : 'news';
    if (body.banner !== undefined) n.banner = !!body.banner;
    save('news', news);
    return [200, n];
  }, { admin: true });
  route('DELETE', '/api/admin/news/:id', ({ params }) => {
    const list = load('news');
    if (!list.some(x => x.id === Number(params.id))) return [404, { error: '找不到資料' }];
    const key = PREFIX + 'highwater_news';
    localStorage.setItem(key, String(Math.max(Number(localStorage.getItem(key) || 0), nextId(list)-1)));
    save('news', list.filter(x => x.id !== Number(params.id)));
    return [200, { ok: true }];
  }, { admin: true });

  /* ===== 優惠券（同 JSP 版規則） ===== */
  // percent：value=90 代表 9 折；fixed：直接折抵金額；min：門檻（有限定分類時只算該分類小計）；firstOnly：僅限首購
  function applyCoupon(codeInput, lines, products, user) {
    const code = codeInput.trim().toUpperCase();
    const c = load('coupons').find(c => c.code.toUpperCase() === code && c.active);
    if (!c) return { error: '優惠代碼無效或已停用' };
    if (!Number.isFinite(c.value) || c.value <= 0 || (c.type === 'percent' && (c.value < 1 || c.value > 99))) return { error: '優惠券設定錯誤' };
    if (c.firstOnly && load('orders').some(o => o.userId === user.id && o.status !== '已取消'))
      return { error: `優惠券「${c.code}」僅限首購使用` };
    const elig = c.category
      ? lines.filter(l => categoryMatches((products.find(p => p.id === l.id) || {}).category, c.category)).reduce((s, l) => s + l.subtotal, 0)
      : lines.reduce((s, l) => s + l.subtotal, 0);
    if (elig < c.min) return { error: `優惠券「${c.code}」需滿 NT$ ${c.min.toLocaleString()}${c.category ? '（限指定分類）' : ''}` };
    const discount = c.type === 'percent' ? Math.round(elig * (100 - c.value) / 100) : Math.min(c.value, elig);
    return { discount, code: c.code, title: c.title };
  }
  route('GET', '/api/coupons', () => [200, load('coupons').filter(c => c.active)]);
  route('POST', '/api/coupons/check', ({ body, user }) => {
    const products = load('products');
    if (!Array.isArray(body.items) || !body.items.length || body.items.some(it => !Number.isSafeInteger(Number(it?.qty)) || Number(it.qty) <= 0 || !products.some(p => p.id === Number(it.id)))) return [400, { error: '購物車商品或數量錯誤' }];
    const lines = body.items.map(it => {
      const p = products.find(p => p.id === Number(it.id));
      return p ? { id: p.id, subtotal: p.price * Number(it.qty) } : null;
    }).filter(Boolean);
    const r = applyCoupon(String(body.code || ''), lines, products, user);
    return r.error ? [400, r] : [200, r];
  }, { auth: true });

  /* ===== 留言板（訪客也能留言；登入會員可刪除自己的留言，管理員可刪除全部） ===== */
  route('GET', '/api/guestbook', () => {
    const all = load('guestbook');
    const tops = all.filter(g => !g.parentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return [200, tops.map(t => ({ ...t, replies: all.filter(r => r.parentId === t.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) }))];
  });
  route('POST', '/api/guestbook', ({ body, user }) => {
    const author = String(body.author || (user && user.name) || '').trim().slice(0, 80);
    const content = String(body.content || '').trim().slice(0, 2000);
    const parentId = Number(body.parentId) || null;
    if (!author || !content) return [400, { error: parentId ? '請填寫暱稱與回覆內容' : '請填寫暱稱與留言內容' }];
    const list = load('guestbook');
    if (parentId && !list.some(g => g.id === parentId && !g.parentId)) return [400, { error: '找不到要回覆的留言' }];
    const now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
    const g = { id: nextId(list), userId: user ? user.id : null, parentId, author, title: String(body.title || '').trim().slice(0, 120), content, createdAt: now };
    list.push(g);
    save('guestbook', list);
    return [201, g];
  });
  route('DELETE', '/api/guestbook/:id', ({ params, user }) => {
    const id = Number(params.id);
    const list = load('guestbook');
    const g = list.find(x => x.id === id);
    if (!g) return [404, { error: '找不到留言' }];
    if (user.role !== 'admin' && g.userId !== user.id) return [403, { error: '只能刪除自己的留言' }];
    save('guestbook', list.filter(x => x.id !== id && x.parentId !== id));
    return [200, { ok: true }];
  }, { auth: true });

  /* ===== 組員介紹、訪客計數、我的評價 ===== */
  route('GET', '/api/team', () => [200, load('team')]);
  route('GET', '/api/counter', () => [200, { count: load('counter') }]);
  route('POST', '/api/counter', () => { const n = load('counter') + 1; save('counter', n); return [200, { count: n }]; });
  route('GET', '/api/my-reviews', ({ user }) => {
    const out = [];
    load('products').forEach(p => p.reviews.forEach(r => {
      if (r.userId === user.id) out.push({ productId: p.id, productName: p.name, ...r });
    }));
    return [200, out.sort((a, b) => b.date.localeCompare(a.date))];
  }, { auth: true });

  /* ===== 後台：優惠券管理 ===== */
  function cleanCoupon(b, c = {}) {
    if (b.code !== undefined) c.code = String(b.code).trim().toUpperCase();
    if (b.title !== undefined) c.title = String(b.title);
    if (b.type !== undefined) c.type = b.type === 'fixed' ? 'fixed' : 'percent';
    if (b.value !== undefined) c.value = Math.max(0, Number(b.value) || 0);
    if (b.min !== undefined) c.min = Math.max(0, Number(b.min) || 0);
    if (b.category !== undefined) c.category = b.category || null;
    if (b.firstOnly !== undefined) c.firstOnly = !!b.firstOnly;
    if (b.active !== undefined) c.active = !!b.active;
    if (b.description !== undefined) c.description = String(b.description);
    return c;
  }
  route('GET', '/api/admin/coupons', () => [200, load('coupons')], { admin: true });
  route('POST', '/api/admin/coupons', ({ body }) => {
    const list = load('coupons');
    const c = cleanCoupon(body, { id: nextId(list), active: true, firstOnly: false, category: null, min: 0, description: '' });
    if (!c.code || !c.title || !Number.isFinite(c.value) || c.value <= 0 || !Number.isFinite(c.min)) return [400, { error: '代碼、名稱、折扣為必填' }];
    if (c.type === 'percent' && (c.value < 1 || c.value > 99)) return [400, { error: '折扣比例請填 1–99（例如 90 代表 9 折）' }];
    if (list.some(x => x.code === c.code)) return [409, { error: '優惠代碼重複' }];
    list.push(c); save('coupons', list);
    return [201, c];
  }, { admin: true });
  route('PUT', '/api/admin/coupons/:id', ({ params, body }) => {
    const list = load('coupons');
    const c = list.find(x => x.id === Number(params.id));
    if (!c) return [404, { error: '找不到優惠券' }];
    cleanCoupon(body, c);
    if (!c.code || !c.title || !Number.isFinite(c.value) || c.value <= 0 || !Number.isFinite(c.min) || (c.type === 'percent' && (c.value < 1 || c.value > 99))) return [400, { error: '優惠券資料或折扣範圍錯誤' }];
    if (list.some(x => x.id !== c.id && x.code === c.code)) return [409, { error: '優惠代碼重複' }];
    save('coupons', list);
    return [200, c];
  }, { admin: true });
  route('DELETE', '/api/admin/coupons/:id', ({ params }) => {
    const list = load('coupons');
    if (!list.some(x => x.id === Number(params.id))) return [404, { error: '找不到資料' }];
    const key = PREFIX + 'highwater_coupons';
    localStorage.setItem(key, String(Math.max(Number(localStorage.getItem(key) || 0), nextId(list)-1)));
    save('coupons', list.filter(x => x.id !== Number(params.id)));
    return [200, { ok: true }];
  }, { admin: true });

  /* ---------- 共用小函式 ---------- */
  function today() { return new Date().toISOString().slice(0, 10); }
  function ratingReviews(p) {
    const reviews = p.reviews || [];
    const genuine = reviews.filter(r => !r.demo);
    return genuine.length ? genuine : reviews;
  }
  function avgRating(p) { const rr = ratingReviews(p); return rr.length ? rr.reduce((s,r) => s + r.rating,0)/rr.length : 0; }
  function withRating(p) { const rr = ratingReviews(p); return { ...p, rating: Math.round(avgRating(p) * 10) / 10, reviewCount: rr.length, demoRating: rr.length > 0 && rr.every(r=>r.demo), demoReviewCount: (p.reviews || []).filter(r=>r.demo).length }; }
  function restock(order) {
    const products = load('products');
    order.items.forEach(l => { const p = products.find(p => p.id === l.id); if (p) p.stock += l.qty; });
    save('products', products);
  }


  /* ---------- 處理一個 API 請求（相當於伺服器收到 HTTP request） ---------- */
  function handle(method, url, body, token) {
    const u = new URL(url, 'http://local');
    const r = routes.find(r => r.method === method && r.regex.test(u.pathname));
    if (!r) return [404, { error: '找不到 API' }];
    const m = u.pathname.match(r.regex);
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    refreshSessions();
    const user = currentUser(token);
    if ((r.auth || r.admin) && !user) return [401, { error: '請先登入會員' }];
    if (r.admin && user.role !== 'admin') return [403, { error: '需要管理員權限' }];
    try {
      return r.handler({ req: { token }, params, query: Object.fromEntries(u.searchParams), body: JSON.parse(JSON.stringify(body || {})), user });
    } catch (e) {
      console.error(e);
      return [500, { error: e.message || '發生錯誤' }];
    }
  }
  function reset() {
    Object.keys(localStorage).filter(k => k.startsWith(PREFIX) && k !== PREFIX + 'counter').forEach(k => localStorage.removeItem(k));
  }
  return { handle, reset };
})();
