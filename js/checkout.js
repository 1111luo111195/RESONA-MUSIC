/* 課程版 V24｜結帳：表單讀值、條件判斷、計算優惠與運費。
進階保留：async/await、解構、可選鏈與模擬 API；沒有真正金流。
課內：Ch01–06 的傳統 function、var、if/else、陣列、迴圈、DOM。
CourseList 是本專題自訂的 for 迴圈工具（見 course-helpers.js）；let/const 用於保留區塊作用域。
標註進階的語法為維持原功能而保留，不需假稱為課堂教過。 */
/* 結帳：填寫收件人 → 選配送 → 選付款 → 確認訂單 → 完成 */
if (!Auth.requireLogin()) throw new Error('need login');

const buyNow = qs('mode') === 'buynow';
const items = buyNow ? JSON.parse(sessionStorage.getItem('buyNow') || '[]') : Cart.items();
if (!items.length) location.href = 'cart.html';

let options, products, me;
let coupon = null; // { code, discount, title }

function calc() {
  var subtotal = CourseList.reduce(items, function (s, i) { return (s + products[i.id].price * i.qty); }, 0);
  var ship = $('input[name=shipping]:checked')?.value;
  var fee = !ship || subtotal >= options.freeShipping ? 0 : options.shipping[ship].fee;
  var discount = coupon ? coupon.discount : 0;
  return { subtotal, fee, discount, total: Math.max(0, subtotal - discount + fee) };
}
function renderMini() {
  const { subtotal, fee, discount, total } = calc();
  $('#miniSummary').innerHTML = `
    ${CourseList.map(items, function (i) { return (("<div class=\"summary-row\"><span>" + String(esc(products[i.id].name)) + " × " + String(i.qty) + "</span><span>" + String(money(products[i.id].price * i.qty)) + "</span></div>")); }).join('')}
    ${discount ? ("<div class=\"summary-row\" style=\"color:var(--success)\"><span>優惠折抵（" + String(esc(coupon.code)) + "）</span><span>− " + String(money(discount)) + "</span></div>") : ''}
    <div class="summary-row"><span>運費</span><span>${subtotal >= options.freeShipping ? '免運費' : money(fee)}</span></div>
    <div class="summary-row total"><span>應付金額</span><span>${money(total)}</span></div>`;
}

(async function () {
  [options, me] = await Promise.all([api('/api/options'), api('/api/me')]);
  const all = await api('/api/products');
  products = Object.fromEntries(CourseList.map(all, function (p) { return ([p.id, p]); }));
  if (CourseList.some(items, function (i) { return (!products[i.id]); })) { toast('有商品已下架'); return setTimeout(function () { return (location.href = 'cart.html'); }, 1000); }

  $('#shipping').innerHTML = CourseList.map(Object.entries(options.shipping), function (_courseInput1, i) { var k = _courseInput1[0]; var v = _courseInput1[1]; return (("<label><input type=\"radio\" name=\"shipping\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v.name) + "<span class=\"fee\">" + String(v.fee ? money(v.fee) : '免運費') + "</span></label>")); }).join('');
  $('#payment').innerHTML = CourseList.map(Object.entries(options.payment), function (_courseInput2, i) { var k = _courseInput2[0]; var v = _courseInput2[1]; return (("<label><input type=\"radio\" name=\"payment\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v) + "</label>")); }).join('');
  $('#cardFields').classList.remove('hidden');
  CourseList.forEach($$('input[name=shipping]'), function (r) { return (r.onchange = renderMini); });
  CourseList.forEach($$('input[name=payment]'), function (r) { return (r.onchange = function () { return ($('#cardFields').classList.toggle('hidden', r.value !== 'card' || !r.checked)); }); });
  renderMini();
})();

$('#same').onchange = function (e) {
  if (!e.target.checked) return;
  var f = $('#form');
  f.name.value = me.name; f.phone.value = me.phone; f.email.value = me.email; f.address.value = me.address;
};
$('#applyCoupon').onclick = async function () {
  var code = $('#couponInput').value.trim();
  var msg = $('#couponMsg');
  if (!code) { coupon = null; msg.className = ''; msg.textContent = ''; return renderMini(); }
  try {
    coupon = await api('/api/coupons/check', { method: 'POST', body: { code, items } });
    msg.className = 'msg-ok'; msg.textContent = ("已套用「" + String(coupon.title) + "」，折抵 " + String(money(coupon.discount)) + "");
  } catch (err) {
    coupon = null; msg.className = 'msg-error'; msg.textContent = err.message;
  }
  renderMini();
};
$('#cardNo').oninput = function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); };

let orderData;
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
  $('#submit').onclick = async function () {
    $('#submit').disabled = true;
    try {
      const order = await api('/api/orders', { method: 'POST', body: orderData });
      if (buyNow) sessionStorage.removeItem('buyNow'); else Cart.clear();
      location.href = ("order.html?id=" + String(order.id) + "&done=1");
    } catch (err) {
      $('#err').textContent = err.message;
      $('#submit').disabled = false;
    }
  };
};
