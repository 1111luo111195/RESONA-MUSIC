





if (!Auth.requireLogin()) throw new Error('need login');

// 判斷是否為立即購買模式，從 sessionStorage 或購物車取得商品資料。
const buyNow = qs('mode') === 'buynow';
const items = buyNow ? JSON.parse(sessionStorage.getItem('buyNow') || '[]') : Cart.items();
if (!items.length) location.href = 'pages/cart.html';

let options, products, me;
let coupon = null;

// reduce 加總商品金額，再計算運費、折扣及應付總額。
function calc() {
  var subtotal = CourseList.reduce(items, function (s, i) { return (s + products[i.id].price * i.qty); }, 0);
  // ?. 為選擇性串連，未選配送方式時回傳 undefined，避免讀取不存在的屬性。
  var ship = $('input[name=shipping]:checked')?.value;
  // 以條件運算子判斷免運門檻與配送費用。
  var fee = !ship || subtotal >= options.freeShipping ? 0 : options.shipping[ship].fee;
  var discount = coupon ? coupon.discount : 0;
  return { subtotal, fee, discount, total: Math.max(0, subtotal - discount + fee) };
}
// 解構 calc 回傳物件，取得小計、運費、折扣與總額。
function renderMini() {
  const { subtotal, fee, discount, total } = calc();
  $('#miniSummary').innerHTML = `
    ${CourseList.map(items, function (i) { return (("<div class=\"summary-row\"><span>" + String(esc(products[i.id].name)) + " × " + String(i.qty) + "</span><span>" + String(money(products[i.id].price * i.qty)) + "</span></div>")); }).join('')}
    ${discount ? ("<div class=\"summary-row\" style=\"color:var(--success)\"><span>優惠折抵（" + String(esc(coupon.code)) + "）</span><span>− " + String(money(discount)) + "</span></div>") : ''}
    <div class="summary-row"><span>運費</span><span>${subtotal >= options.freeShipping ? '免運費' : money(fee)}</span></div>
    <div class="summary-row total"><span>應付金額</span><span>${money(total)}</span></div>`;
}

(async function () {
  // Promise.all 同時等待多個資料請求完成，再以解構取得結果。
  [options, me] = await Promise.all([api('/api/options'), api('/api/me')]);
  const all = await api('/api/products');
  // Object.fromEntries 將商品資料轉成可用 ID 查找的物件。
  products = Object.fromEntries(CourseList.map(all, function (p) { return ([p.id, p]); }));
  if (CourseList.some(items, function (i) { return (!products[i.id]); })) { toast('有商品已下架'); return setTimeout(function () { return (location.href = 'pages/cart.html'); }, 1000); }

  $('#shipping').innerHTML = CourseList.map(Object.entries(options.shipping), function (_courseInput1, i) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<label><input type=\"radio\" name=\"shipping\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v.name) + "<span class=\"fee\">" + String(v.fee ? money(v.fee) : '免運費') + "</span></label>")); }).join('');
  $('#payment').innerHTML = CourseList.map(Object.entries(options.payment), function (_courseInput2, i) { var k = _courseInput2[0]; var v = _courseInput2[1]; return (("<label><input type=\"radio\" name=\"payment\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v) + "</label>")); }).join('');
  $('#cardFields').classList.remove('hidden');
  CourseList.forEach($$('input[name=shipping]'), function (r) { return (r.onchange = renderMini); });
  CourseList.forEach($$('input[name=payment]'), function (r) { return (r.onchange = function () { return ($('#cardFields').classList.toggle('hidden', r.value !== 'card' || !r.checked)); }); });
  renderMini();
})();

// 勾選同會員資料時，自動填入姓名、電話、Email 及地址。
$('#same').onchange = function (e) {
  if (!e.target.checked) return;
  var f = $('#form');
  f.name.value = me.name; f.phone.value = me.phone; f.email.value = me.email; f.address.value = me.address;
};
// 送出優惠券代碼與購買商品，等待資料處理端驗證條件並回傳折扣。
$('#applyCoupon').onclick = async function () {
  var code = $('#couponInput').value.trim();
  var msg = $('#couponMsg');
  if (!code) { coupon = null; msg.className = ''; msg.textContent = ''; return renderMini(); }
  try {
    coupon = await api('/api/coupons/check', { method: 'POST', body: { code, items } });
    msg.className = 'msg-ok'; msg.textContent = ("已套用「" + String(coupon.title) + "」，折抵 " + String(money(coupon.discount)) + "");
  // catch 捕捉優惠券驗證失敗，清除折扣並顯示原因。
  } catch (err) {
    coupon = null; msg.className = 'msg-error'; msg.textContent = err.message;
  }
  renderMini();
};
// 正規表示式移除非數字、限制卡號長度並每四位加入空格。
$('#cardNo').oninput = function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); };

let orderData;
// 將表單內容整理成訂單物件，顯示訂單確認畫面。
$('#form').onsubmit = function (e) {
  e.preventDefault();
  var f = e.target;
  orderData = {
    items,
    recipient: { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), address: f.address.value.trim() },
    shipping: $('input[name=shipping]:checked').value,
    payment: $('input[name=payment]:checked').value,
    note: f.note.value.trim(),
    couponCode: coupon ? coupon.code : ''
  };
  const { subtotal, fee, discount, total } = calc();
  var r = orderData.recipient;
  $('#form').classList.add('hidden');
  $('#step2').classList.remove('active'); $('#step3').classList.add('active');
  $('#confirm').classList.remove('hidden');
  $('#confirm').innerHTML = `
    <div class="card"><div class="section-title" style="margin-top:0"><h3>確認訂單內容</h3></div>
      ${CourseList.map(items, function (i) { return (("<div class=\"summary-row\"><span>" + String(esc(products[i.id].name)) + " × " + String(i.qty) + "</span><span>" + String(money(products[i.id].price * i.qty)) + "</span></div>")); }).join('')}
      <div class="summary-row"><span>商品小計</span><span>${money(subtotal)}</span></div>
      ${discount ? ("<div class=\"summary-row\" style=\"color:var(--success)\"><span>優惠折抵（" + String(esc(coupon.code)) + "）</span><span>− " + String(money(discount)) + "</span></div>") : ''}
      <div class="summary-row"><span>運費（${options.shipping[orderData.shipping].name}）</span><span>${money(fee)}</span></div>
      <div class="summary-row total"><span>應付金額</span><span>${money(total)}</span></div>
    </div>
    <div class="card"><div class="section-title" style="margin-top:0"><h3>收件與付款</h3></div>
      <table class="spec-table">
        <tr><th>收件人</th><td>${esc(r.name)}　${esc(r.phone)}</td></tr>
        <tr><th>地址</th><td>${esc(r.address)}</td></tr>
        <tr><th>配送方式</th><td>${options.shipping[orderData.shipping].name}</td></tr>
        <tr><th>付款方式</th><td>${options.payment[orderData.payment]}</td></tr>
        ${orderData.note ? ("<tr><th>備註</th><td>" + String(esc(orderData.note)) + "</td></tr>") : ''}
      </table>
    </div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px">
      <button class="btn btn-outline" id="back">上一步</button>
      <button class="btn btn-primary" id="submit">確認下單</button>
    </div>
    <p class="msg-error" id="err"></p>`;
  window.scrollTo(0, 0);
  $('#back').onclick = function () {
    $('#confirm').classList.add('hidden'); $('#form').classList.remove('hidden');
    $('#step3').classList.remove('active'); $('#step2').classList.add('active');
  };
  // 避免重複送出；等待建立訂單成功後清除本次購買資料並跳轉。
  $('#submit').onclick = async function () {
    $('#submit').disabled = true;
    try {
      const order = await api('/api/orders', { method: 'POST', body: orderData });
      if (buyNow) sessionStorage.removeItem('buyNow'); else Cart.clear();
      location.href = ("pages/order.html?id=" + String(order.id) + "&done=1");
    // 若建立訂單失敗，顯示錯誤並恢復送出按鈕。
    } catch (err) {
      $('#err').textContent = err.message;
      $('#submit').disabled = false;
    }
  };
};
