/* V26 前台基礎課程版
 * 結帳：表單、for 迴圈、if 條件、金額計算。進階：localStorage、sessionStorage、JSON、網址參數。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 結帳：填寫收件人 → 選配送 → 選付款 → 確認訂單 → 完成 */
if (!Auth.requireLogin()) throw new Error('need login');

var buyNow = qs('mode') === 'buynow';
var items = buyNow ? JSON.parse(sessionStorage.getItem('buyNow') || '[]') : Cart.items();
if (!items.length) location.href = 'cart.html';

var options, products, me;
var coupon = null; // { code, discount, title }

function calc() {
  var subtotal = 0;
  for (var i = 0; i < items.length; i++) {
    subtotal += products[items[i].id].price * items[i].qty;
  }
  var selectedShipping = $('input[name=shipping]:checked');
  var ship;
  if (selectedShipping) ship = selectedShipping.value;
  var fee = !ship || subtotal >= options.freeShipping ? 0 : options.shipping[ship].fee;
  var discount = coupon ? coupon.discount : 0;
  return { subtotal: subtotal, fee: fee, discount: discount, total: Math.max(0, subtotal - discount + fee) };
}
function renderMini() {
  var amounts = calc();
  var subtotal = amounts.subtotal;
  var fee = amounts.fee;
  var discount = amounts.discount;
  var total = amounts.total;
  $('#miniSummary').innerHTML = ("\n" +
    "    " +
    String(CourseList.map(items, function (i) { return (("<div class=\"summary-row\"><span>" + String(esc(products[i.id].name)) + " × " + String(i.qty) + "</span><span>" + String(money(products[i.id].price * i.qty)) + "</span></div>")); }).join('')) +
    "\n" +
    "    " +
    String(discount ? ("<div class=\"summary-row\" style=\"color:var(--success)\"><span>優惠折抵（" + String(esc(coupon.code)) + "）</span><span>− " + String(money(discount)) + "</span></div>") : '') +
    "\n" +
    "    <div class=\"summary-row\"><span>運費</span><span>" +
    String(subtotal >= options.freeShipping ? '免運費' : money(fee)) +
    "</span></div>\n" +
    "    <div class=\"summary-row total\"><span>應付金額</span><span>" +
    String(money(total)) +
    "</span></div>");
}

function initCheckout() {
  options = api('/api/options');
  me = api('/api/me');
  var all = api('/api/products');
  products = {};
  for (var i = 0; i < all.length; i++) {
    products[all[i].id] = all[i];
  }
  for (var i = 0; i < items.length; i++) {
    if (!products[items[i].id]) {
      toast('有商品已下架');
      return setTimeout(function () { location.href = 'cart.html'; }, 1000);
    }
  }

  var shippingHTML = '';
  var shippingHTMLRows = Object.entries(options.shipping);
  for (var shippingHTMLIndex = 0; shippingHTMLIndex < shippingHTMLRows.length; shippingHTMLIndex++) {
    var _courseInput1 = shippingHTMLRows[shippingHTMLIndex];
    var i = shippingHTMLIndex;
    var k = _courseInput1[0];
    var v = _courseInput1[1];
    shippingHTML += "<label><input type=\"radio\" name=\"shipping\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v.name) + "<span class=\"fee\">" + String(v.fee ? money(v.fee) : '免運費') + "</span></label>";
  }
  $('#shipping').innerHTML = shippingHTML;
  var paymentHTML = '';
  var paymentHTMLRows = Object.entries(options.payment);
  for (var paymentHTMLIndex = 0; paymentHTMLIndex < paymentHTMLRows.length; paymentHTMLIndex++) {
    var _courseInput2 = paymentHTMLRows[paymentHTMLIndex];
    var i = paymentHTMLIndex;
    var k = _courseInput2[0];
    var v = _courseInput2[1];
    paymentHTML += "<label><input type=\"radio\" name=\"payment\" value=\"" + String(k) + "\" " + String(i === 0 ? 'checked' : '') + "> " + String(v) + "</label>";
  }
  $('#payment').innerHTML = paymentHTML;
  $('#cardFields').classList.remove('hidden');
  CourseList.forEach($$('input[name=shipping]'), function (r) { return (r.onchange = renderMini); });
  CourseList.forEach($$('input[name=payment]'), function (r) { return (r.onchange = function () { return ($('#cardFields').classList.toggle('hidden', r.value !== 'card' || !r.checked)); }); });
  renderMini();
}
initCheckout();

$('#same').onchange = function (e) {
  if (!e.target.checked) return;
  var f = $('#form');
  f.name.value = me.name; f.phone.value = me.phone; f.email.value = me.email; f.address.value = me.address;
};
$('#applyCoupon').onclick = function () {
  var code = $('#couponInput').value.trim();
  var msg = $('#couponMsg');
  if (!code) { coupon = null; msg.className = ''; msg.textContent = ''; return renderMini(); }
  try {
    coupon = api('/api/coupons/check', { method: 'POST', body: { code: code, items: items } });
    msg.className = 'msg-ok'; msg.textContent = ("已套用「" + String(coupon.title) + "」，折抵 " + String(money(coupon.discount)) + "");
  } catch (err) {
    coupon = null; msg.className = 'msg-error'; msg.textContent = err.message;
  }
  renderMini();
};
$('#cardNo').oninput = function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); };

var orderData;
$('#form').onsubmit = function (e) {
  e.preventDefault();
  var f = e.target;
  orderData = {
    items: items,
    recipient: { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), address: f.address.value.trim() },
    shipping: $('input[name=shipping]:checked').value,
    payment: $('input[name=payment]:checked').value,
    note: f.note.value.trim(),
    couponCode: coupon ? coupon.code : ''
  };
  var amounts = calc();
  var subtotal = amounts.subtotal;
  var fee = amounts.fee;
  var discount = amounts.discount;
  var total = amounts.total;
  var r = orderData.recipient;
  $('#form').classList.add('hidden');
  $('#step2').classList.remove('active'); $('#step3').classList.add('active');
  $('#confirm').classList.remove('hidden');
  $('#confirm').innerHTML = ("\n" +
    "    <div class=\"card\"><div class=\"section-title\" style=\"margin-top:0\"><h3>確認訂單內容</h3></div>\n" +
    "      " +
    String(CourseList.map(items, function (i) { return (("<div class=\"summary-row\"><span>" + String(esc(products[i.id].name)) + " × " + String(i.qty) + "</span><span>" + String(money(products[i.id].price * i.qty)) + "</span></div>")); }).join('')) +
    "\n" +
    "      <div class=\"summary-row\"><span>商品小計</span><span>" +
    String(money(subtotal)) +
    "</span></div>\n" +
    "      " +
    String(discount ? ("<div class=\"summary-row\" style=\"color:var(--success)\"><span>優惠折抵（" + String(esc(coupon.code)) + "）</span><span>− " + String(money(discount)) + "</span></div>") : '') +
    "\n" +
    "      <div class=\"summary-row\"><span>運費（" +
    String(options.shipping[orderData.shipping].name) +
    "）</span><span>" +
    String(money(fee)) +
    "</span></div>\n" +
    "      <div class=\"summary-row total\"><span>應付金額</span><span>" +
    String(money(total)) +
    "</span></div>\n" +
    "    </div>\n" +
    "    <div class=\"card\"><div class=\"section-title\" style=\"margin-top:0\"><h3>收件與付款</h3></div>\n" +
    "      <table class=\"spec-table\">\n" +
    "        <tr><th>收件人</th><td>" +
    String(esc(r.name)) +
    "　" +
    String(esc(r.phone)) +
    "</td></tr>\n" +
    "        <tr><th>地址</th><td>" +
    String(esc(r.address)) +
    "</td></tr>\n" +
    "        <tr><th>配送方式</th><td>" +
    String(options.shipping[orderData.shipping].name) +
    "</td></tr>\n" +
    "        <tr><th>付款方式</th><td>" +
    String(options.payment[orderData.payment]) +
    "</td></tr>\n" +
    "        " +
    String(orderData.note ? ("<tr><th>備註</th><td>" + String(esc(orderData.note)) + "</td></tr>") : '') +
    "\n" +
    "      </table>\n" +
    "    </div>\n" +
    "    <div style=\"display:grid;grid-template-columns:1fr 2fr;gap:8px\">\n" +
    "      <button class=\"btn btn-outline\" id=\"back\">上一步</button>\n" +
    "      <button class=\"btn btn-primary\" id=\"submit\">確認下單</button>\n" +
    "    </div>\n" +
    "    <p class=\"msg-error\" id=\"err\"></p>");
  window.scrollTo(0, 0);
  $('#back').onclick = function () {
    $('#confirm').classList.add('hidden'); $('#form').classList.remove('hidden');
    $('#step3').classList.remove('active'); $('#step2').classList.add('active');
  };
  $('#submit').onclick = function () {
    $('#submit').disabled = true;
    try {
      var order = api('/api/orders', { method: 'POST', body: orderData });
      if (buyNow) sessionStorage.removeItem('buyNow'); else Cart.clear();
      location.href = ("order.html?id=" + String(order.id) + "&done=1");
    } catch (err) {
      $('#err').textContent = err.message;
      $('#submit').disabled = false;
    }
  };
};
