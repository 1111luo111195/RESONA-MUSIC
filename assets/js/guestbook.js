





const me = Auth.user();
if (me) $('#gbForm').author.value = me.name;

// 判斷目前會員是否為留言本人或管理員，決定是否顯示刪除按鈕。
function canDelete(g) { return me && (me.role === 'admin' || g.userId === me.id); }


// 等待留言資料，外層 map 產生主留言，內層 map 產生所屬回覆。
async function render() {
  var list = await api('/api/guestbook');
  $('#list').innerHTML = list.length ? CourseList.map(list, function (g) { return (`
    <div class="gb-item">
      <div class="gb-head"><span class="gb-author">${esc(g.author)}</span><span>${esc(g.createdAt)}</span></div>
      ${g.title ? ("<div class=\"gb-title\">" + String(esc(g.title)) + "</div>") : ''}
      <div class="gb-content">${esc(g.content)}</div>
      ${g.replies.length ? `<div class="gb-replies">${CourseList.map(g.replies, function (r) { return (`
        <div class="gb-reply">
          <div class="gb-head"><span class="gb-author">↳ ${esc(r.author)}</span><span>${esc(r.createdAt)}</span></div>
          <div class="gb-content">${esc(r.content)}</div>
          ${canDelete(r) ? ("<div class=\"gb-actions\"><button data-del=\"" + String(r.id) + "\">刪除</button></div>") : ''}
        </div>`); }).join('')}</div>` : ''}
      <div class="gb-actions">
        <button data-reply="${g.id}">回覆</button>
        ${canDelete(g) ? ("<button data-del=\"" + String(g.id) + "\">刪除</button>") : ''}
      </div>
      <form class="hidden" data-reply-form="${g.id}" style="margin-top:8px">
        <div class="form-row">
          <input class="form-control" name="author" placeholder="暱稱" value="${me ? esc(me.name) : ''}" required maxlength="80">
          <input class="form-control" name="content" placeholder="回覆內容" required maxlength="2000">
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:6px">送出回覆</button>
      </form>
    </div>`); }).join('') : '<div class="empty"><div class="big">💬</div>還沒有留言，來當第一個吧！</div>';
}

// 阻止表單直接送出並重新整理；改由非同步請求發布留言。
$('#gbForm').onsubmit = async function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    await api('/api/guestbook', { method: 'POST', body: { author: f.author.value, title: f.title.value, content: f.content.value } });
    f.title.value = f.content.value = ''; $('#gbErr').textContent = '';
    toast('留言已發布！'); render();
  } catch (err) { $('#gbErr').textContent = err.message; }
};
// 事件委派：在留言列表統一監聽點擊，以 dataset 判斷回覆或刪除。
$('#list').addEventListener('click', async function (e) {
  var b = e.target.closest('button'); if (!b) return;
  if (b.dataset.reply) $(("[data-reply-form=\"" + String(b.dataset.reply) + "\"]")).classList.toggle('hidden');
  if (b.dataset.del) {
    if (!confirm('確定要刪除這則留言嗎？')) return;
    // 等待刪除處理完成再重新載入留言；catch 顯示錯誤。
    try { await api('/api/guestbook/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); render(); }
    catch (err) { toast(err.message); }
  }
});
// 取得回覆表單中的 parentId，將回覆與原留言關聯。
$('#list').addEventListener('submit', async function (e) {
  e.preventDefault();
  var f = e.target;
  try {
    await api('/api/guestbook', { method: 'POST', body: { author: f.author.value, content: f.content.value, parentId: f.dataset.replyForm } });
    toast('回覆已發布！'); render();
  } catch (err) { toast(err.message); }
});
render();
