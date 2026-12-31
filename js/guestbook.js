/* 顧客留言板：發表留言、回覆、刪除自己的留言（管理員可刪除全部） */
const me = Auth.user();
if (me) $('#gbForm').author.value = me.name;

function canDelete(g) { return me && (me.role === 'admin' || g.userId === me.id); }

async function render() {
  const list = await api('/api/guestbook');
  $('#list').innerHTML = list.length ? list.map(g => `
    <div class="gb-item">
      <div class="gb-head"><span class="gb-author">${esc(g.author)}</span><span>${esc(g.createdAt)}</span></div>
      ${g.title ? `<div class="gb-title">${esc(g.title)}</div>` : ''}
      <div class="gb-content">${esc(g.content)}</div>
      ${g.replies.length ? `<div class="gb-replies">${g.replies.map(r => `
        <div class="gb-reply">
          <div class="gb-head"><span class="gb-author">↳ ${esc(r.author)}</span><span>${esc(r.createdAt)}</span></div>
          <div class="gb-content">${esc(r.content)}</div>
          ${canDelete(r) ? `<div class="gb-actions"><button data-del="${r.id}">刪除</button></div>` : ''}
        </div>`).join('')}</div>` : ''}
      <div class="gb-actions">
        <button data-reply="${g.id}">回覆</button>
        ${canDelete(g) ? `<button data-del="${g.id}">刪除</button>` : ''}
      </div>
      <form class="hidden" data-reply-form="${g.id}" style="margin-top:8px">
        <div class="form-row">
          <input class="form-control" name="author" placeholder="暱稱" value="${me ? esc(me.name) : ''}" required maxlength="80">
          <input class="form-control" name="content" placeholder="回覆內容" required maxlength="2000">
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:6px">送出回覆</button>
      </form>
    </div>`).join('') : '<div class="empty"><div class="big">💬</div>還沒有留言，來當第一個吧！</div>';
}

$('#gbForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target;
  try {
    await api('/api/guestbook', { method: 'POST', body: { author: f.author.value, title: f.title.value, content: f.content.value } });
    f.title.value = f.content.value = ''; $('#gbErr').textContent = '';
    toast('留言已發布！'); render();
  } catch (err) { $('#gbErr').textContent = err.message; }
};
$('#list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.reply) $(`[data-reply-form="${b.dataset.reply}"]`).classList.toggle('hidden');
  if (b.dataset.del) {
    if (!confirm('確定要刪除這則留言嗎？')) return;
    try { await api('/api/guestbook/' + b.dataset.del, { method: 'DELETE' }); toast('已刪除'); render(); }
    catch (err) { toast(err.message); }
  }
});
$('#list').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  try {
    await api('/api/guestbook', { method: 'POST', body: { author: f.author.value, content: f.content.value, parentId: f.dataset.replyForm } });
    toast('回覆已發布！'); render();
  } catch (err) { toast(err.message); }
});
render();
