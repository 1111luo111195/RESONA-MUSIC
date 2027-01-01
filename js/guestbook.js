/* V26 前台基礎課程版
 * 留言板：表單、for 迴圈、if 判斷、字串與 DOM。進階：事件委派。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* 顧客留言板：發表留言、回覆、刪除自己的留言（管理員可刪除全部） */
var me = Auth.user();
if (me) $('#gbForm').author.value = me.name;

function canDelete(g) { return me && (me.role === 'admin' || g.userId === me.id); }

// 模擬 API：留言與回覆保存於本機。
function render() {
  var list = api('/api/guestbook');
  var messageHTML = '';
  var messageHTMLRows = list;
  for (var messageHTMLIndex = 0; messageHTMLIndex < messageHTMLRows.length; messageHTMLIndex++) {
    var g = messageHTMLRows[messageHTMLIndex];
    messageHTML += "\n" +
    "    <div class=\"gb-item\">\n" +
    "      <div class=\"gb-head\"><span class=\"gb-author\">" +
    String(esc(g.author)) +
    "</span><span>" +
    String(esc(g.createdAt)) +
    "</span></div>\n" +
    "      " +
    String(g.title ? ("<div class=\"gb-title\">" + String(esc(g.title)) + "</div>") : '') +
    "\n" +
    "      <div class=\"gb-content\">" +
    String(esc(g.content)) +
    "</div>\n" +
    "      " +
    String(g.replies.length ? ("<div class=\"gb-replies\">" +
    String(CourseList.map(g.replies, function (r) { return (("\n" +
    "        <div class=\"gb-reply\">\n" +
    "          <div class=\"gb-head\"><span class=\"gb-author\">↳ " +
    String(esc(r.author)) +
    "</span><span>" +
    String(esc(r.createdAt)) +
    "</span></div>\n" +
    "          <div class=\"gb-content\">" +
    String(esc(r.content)) +
    "</div>\n" +
    "          " +
    String(canDelete(r) ? ("<div class=\"gb-actions\"><button data-del=\"" + String(r.id) + "\">刪除</button></div>") : '') +
    "\n" +
    "        </div>")); }).join('')) +
    "</div>") : '') +
    "\n" +
    "      <div class=\"gb-actions\">\n" +
    "        <button data-reply=\"" +
    String(g.id) +
    "\">回覆</button>\n" +
    "        " +
    String(canDelete(g) ? ("<button data-del=\"" + String(g.id) + "\">刪除</button>") : '') +
    "\n" +
    "      </div>\n" +
    "      <form class=\"hidden\" data-reply-form=\"" +
    String(g.id) +
    "\" style=\"margin-top:8px\">\n" +
    "        <div class=\"form-row\">\n" +
    "          <input class=\"form-control\" name=\"author\" placeholder=\"暱稱\" value=\"" +
    String(me ? esc(me.name) : '') +
    "\" required maxlength=\"80\">\n" +
    "          <input class=\"form-control\" name=\"content\" placeholder=\"回覆內容\" required maxlength=\"2000\">\n" +
    "        </div>\n" +
    "        <button class=\"btn btn-primary btn-sm\" style=\"margin-top:6px\">送出回覆</button>\n" +
    "      </form>\n" +
    "    </div>";
  }
  $('#list').innerHTML = list.length ? messageHTML : '<div class="empty"><div class="big">💬</div>還沒有留言，來當第一個吧！</div>';
}

$('#gbForm').onsubmit = function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    api('/api/guestbook', { method: 'POST', body: { author: f.author.value, title: f.title.value, content: f.content.value } });
    f.title.value = f.content.value = ''; $('#gbErr').textContent = '';
    toast('留言已發布！'); render();
  } catch (err) { $('#gbErr').textContent = err.message; }
};
$('#list').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b) return;
  if (b.dataset.reply) $(("[data-reply-form=\"" + String(b.dataset.reply) + "\"]")).classList.toggle('hidden');
  if (b.dataset.del) {
    if (!confirm('確定要刪除這則留言嗎？')) return;
    try { api('/api/guestbook/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); render(); }
    catch (err) { toast(err.message); }
  }
});
$('#list').addEventListener('submit', function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    api('/api/guestbook', { method: 'POST', body: { author: f.author.value, content: f.content.value, parentId: f.dataset.replyForm } });
    toast('回覆已發布！'); render();
  } catch (err) { toast(err.message); }
});
render();
