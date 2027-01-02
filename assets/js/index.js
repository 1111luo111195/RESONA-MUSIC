





$('#search').innerHTML = searchBarHTML();
$('#search .search-bar').insertAdjacentHTML('beforeend','<button type="submit" class="search-btn">搜尋</button>');
// 取得設定為廣告的消息，初始化首頁輪播。
async function initCarousel() {
  var news = await api('/api/news?banner=1');
  // 展開運算子 ... 將消息陣列的各項資料加入新陣列，並在最前面放品牌封面。
  var list = [{cover:true}, ...news];
  var track = $('#track'), dots = $('#dots');
  // 依消息 ID 產生輪播內容及連結；Roland 與吉他優惠各有指定商品頁。
  track.innerHTML = CourseList.map(list, function (n) { return (n.cover ? `
    <a class="slide brand-cover" href="pages/products.html">
      <div class="slide-visual"><img src="assets/images/hero-guitar.png" alt="木吉他琴弦與木紋特寫" fetchpriority="high"></div>
      <div class="slide-copy"><h2>Find your <em>resonance.</em></h2><p>找到與你共鳴的聲音。</p><span class="slide-link">探索樂器系列 <span aria-hidden="true">↗</span></span></div>
    </a>` : `
    <a class="slide news-slide" href="${Number(n.id) === 2 ? 'pages/product.html?id=6' : Number(n.id) === 1 ? 'pages/products.html?category=guitar' : 'pages/news.html?id=' + n.id}">
      <div class="slide-visual"><img src="assets/images/${[1,2,3].includes(+n.id) ? "campaign-"+Number(n.id)+".jpg" : "hero-guitar.png"}" alt="" loading="lazy"></div>
      <div class="slide-copy"><span class="slide-tag">${esc(n.tag)}</span><h2>${esc(n.title)}</h2><p>${esc(n.content)}</p><span class="slide-link">了解更多 <span aria-hidden="true">↗</span></span></div>
    </a>`); }).join('');
  // map 按照圖片數量產生對應的圓點按鈕。
  dots.innerHTML = CourseList.map(list, function (_, i) { return (("<button data-i=\"" + String(i) + "\" aria-label=\"第 " + String(i + 1) + " 則\"></button>")); }).join('');
  $('#prev').hidden = $('#next').hidden = list.length < 2;
  var index = 0, timer;
  // 以餘數 % 計算循環索引，再用 translateX 移動輪播圖片。
  var go = function (i) {
    index = (i + list.length) % list.length;
    track.style.transform = ("translateX(-" + String(index * 100) + "%)");
    CourseList.forEach($$('#dots button'), function (d, j) {
      d.classList.toggle('active', j === index);
      d.setAttribute('aria-current', j === index ? 'true' : 'false');
    });
    CourseList.forEach($$('.slide', track), function (s, j) { return (s.tabIndex = j === index ? 0 : -1); });
  };
  // setInterval 定時切換圖片；clearInterval 先停止舊計時器，避免重複執行。
  var auto = function () { clearInterval(timer); if(list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { return (go(index + 1)); }, 6500); };
  $('#prev').onclick = function () { go(index - 1); auto(); };
  $('#next').onclick = function () { go(index + 1); auto(); };
  CourseList.forEach($$('#dots button'), function (d) { return (d.onclick = function () { go(Number(d.dataset.i)); auto(); }); });
  // 記錄手指滑動前後的水平座標，依距離與方向切換圖片。
  var startX = null;
  track.addEventListener('touchstart', function (e) { return (startX = e.touches[0].clientX); }, {passive: true});
  track.addEventListener('touchend', function (e) {
    if(startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if(Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); auto(); }
    startX = null;
  });
  // 滑鼠移入停止輪播，移出重新啟動計時器。
  $('#carousel').addEventListener('mouseenter', function () { return (clearInterval(timer)); });
  $('#carousel').addEventListener('mouseleave', auto);
  go(0); auto();
}

async function init() {
  // Promise.all 同時等待分類、消息及精選商品資料。
  const [cats, news, hot] = await Promise.all([api('/api/categories'),api('/api/news'),api('/api/products?hot=1')]);

  var categoryMarks = {
    acoustic: '<path d="M43 11h14l2 11-5 7v25c6 2 8 7 7 12-1 4 1 7 5 10 8 6 8 18 1 24-9 7-25 7-34 0-7-6-7-18 1-24 4-3 6-6 5-10-1-5 1-10 7-12V29l-5-7z" fill-rule="evenodd"/><path d="M48 26h4v37h-4z" fill="var(--mark-cutout)"/><circle cx="50" cy="73" r="8" fill="var(--mark-cutout)"/><rect x="39" y="87" width="22" height="4" rx="2" fill="var(--mark-cutout)"/><path d="M39 16h5m-5 7h5m12-7h5m-5 7h5" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    electric: '<path d="M47 11h15v9l-9 8v34c10-10 19-12 21-4 1 5-7 10-5 16 4 5 7 11 2 17-7 9-31 10-40 2-8-7-6-17-2-23 3-5 3-9 0-13-4-7 3-10 10-3l8 8V26z"/><path d="M49 26h3v59h-3zM40 73h19v5H40zm0 9h19v5H40z" fill="var(--mark-cutout)"/><path d="M63 14h5m-5 4h5m-5 4h5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    keyboard: '<rect x="10" y="28" width="80" height="49" rx="6"/><rect x="15" y="34" width="70" height="36" rx="2" fill="var(--mark-cutout)"/><path d="M25 34v36m10-36v36m10-36v36m10-36v36m10-36v36m10-36v36" stroke="currentColor" stroke-width="1.8"/><path d="M22 34h6v23h-6zm10 0h6v23h-6zm20 0h6v23h-6zm10 0h6v23h-6zm10 0h6v23h-6z"/>',
    drum: '<path d="M14 28h24v5H14zM24 33h4v34h-4zM9 68l15-5h4l14 5v4l-16-4-15 4z"/><ellipse cx="26" cy="23" rx="17" ry="4"/><path d="M64 19h23v5H64zm9 5h4v34h-4z"/><ellipse cx="75" cy="15" rx="17" ry="4"/><circle cx="53" cy="71" r="25"/><circle cx="53" cy="71" r="18" fill="var(--mark-cutout)"/><circle cx="53" cy="71" r="13"/><rect x="37" y="36" width="18" height="13" rx="3"/><rect x="57" y="33" width="16" height="13" rx="3"/><path d="m33 90-8 8m48-8 8 8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    strings: '<path d="M44 7h12l2 10-5 7v23c7-1 13 4 12 11-1 4-3 5-3 9 0 5 7 7 7 15 0 12-8 19-19 19s-19-7-19-19c0-8 7-10 7-15 0-4-2-5-3-9-1-7 5-12 12-11V24l-5-7z"/><path d="M49 20h2v67h-2zM44 82h12v5H44z" fill="var(--mark-cutout)"/><path d="M42 63c-5-2-6 5-4 8m20-8c5-2 6 5 4 8" stroke="var(--mark-cutout)" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M76 15h4v84h-4zM72 94h12v5H72z"/><path d="M41 13h4m-4 6h4m10-6h4m-4 6h4" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    amps: '<rect x="11" y="22" width="78" height="65" rx="5"/><rect x="16" y="43" width="68" height="39" rx="2" fill="var(--mark-cutout)"/><circle cx="23" cy="33" r="4" fill="var(--mark-cutout)"/><circle cx="37" cy="33" r="3" fill="var(--mark-cutout)"/><circle cx="50" cy="33" r="3" fill="var(--mark-cutout)"/><circle cx="63" cy="33" r="3" fill="var(--mark-cutout)"/><path d="M36 22v-7h28v7" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 50h60m-60 8h60m-60 8h60m-60 8h60" stroke="currentColor" stroke-width="1.5"/>',
    studio: '<rect x="12" y="12" width="76" height="87" rx="5"/><circle cx="50" cy="35" r="12" fill="var(--mark-cutout)"/><circle cx="50" cy="70" r="23" fill="var(--mark-cutout)"/><circle cx="50" cy="70" r="11"/>',
    accessory: '<path d="M19 54V41a31 31 0 0 1 62 0v13h-8V41a23 23 0 0 0-46 0v13z"/><rect x="16" y="47" width="21" height="32" rx="8"/><rect x="63" y="47" width="21" height="32" rx="8"/><path d="M31 54v18m38-18v18" stroke="var(--mark-cutout)" stroke-width="3.5" stroke-linecap="round"/><path d="M79 78v5c0 6-6 10-13 10H54" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="49" y="88" width="11" height="8" rx="4"/>',
    course: '<path d="M9 30c14-6 28-4 39 4v53c-12-8-26-9-39-3zM91 30c-14-6-28-4-39 4v53c12-8 26-9 39-3z"/><path d="M18 88c12-3 22-1 32 4 10-5 20-7 32-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M17 43c9-2 17-1 23 3m-23 8c9-2 17-1 23 3m-23 8c9-2 17-1 23 3" fill="none" stroke="var(--mark-cutout)" stroke-width="2.4" stroke-linecap="round"/><path d="M69 66V43l13-3v20" fill="none" stroke="var(--mark-cutout)" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="64" cy="67" rx="6" ry="4" fill="var(--mark-cutout)"/><ellipse cx="77" cy="61" rx="6" ry="4" fill="var(--mark-cutout)"/>'
  };
  var categoryLabels = {acoustic:'Acoustic Guitars',electric:'Electric Guitars',keyboard:'Keyboards',drum:'Drums',strings:'Strings',amps:'Amps & Effects',studio:'Studio & Audio',accessory:'Accessories',course:'Lessons'};
  $('#categories').innerHTML = CourseList.map(cats, function (c) { return (`<a class="category-mark-link" href="pages/products.html?category=${encodeURIComponent(c.id)}">
    <svg class="category-mark" viewBox="0 0 100 110" fill="currentColor" aria-hidden="true" focusable="false">${categoryMarks[c.id] || categoryMarks.course}</svg>
    <strong>${esc(c.name)}</strong><small>${esc(categoryLabels[c.id] || '')}</small>
  </a>`); }).join('');
  var photoForNews = function (n) {
    var t = n.title + ' ' + n.tag;
    if (/門市|營業|店休|聖誕/.test(t)) return 'store';
    if (/課程|音樂營|招生/.test(t)) return '5';
    if (/鋼琴|鍵盤/.test(t)) return '1';
    if (/配件|優惠券/.test(t)) return '4';
    if (/吉他/.test(t)) return '0';
    return 'default';
  };
  var newsVisual = function (n) { return (("<div class=\"journal-image\"><div class=\"editorial-photo photo-" + String(photoForNews(n)) + "\" aria-hidden=\"true\"></div></div>")); };
  // slice 取前幾項資料，再用 map 與 join 產生消息卡片。
  var recentNews = news.slice(0,5);
  $('#news').innerHTML = recentNews.length ? CourseList.map(recentNews, function (n) { return (`
    <a class="journal-card" href="pages/news.html?id=${encodeURIComponent(n.id)}">
      ${newsVisual(n)}
      <div class="journal-card-copy">
        <div class="journal-meta"><span>${esc(n.tag)}</span><time datetime="${esc(n.date)}">${esc(n.date)}</time></div>
        <h4>${esc(n.title)}</h4><p>${esc(n.content)}</p>
      </div>
    </a>`); }).join('') : '<p class="empty">目前沒有最新消息</p>';
  // 將前八項精選商品轉換成卡片。
  $('#hot').innerHTML = CourseList.map(hot.slice(0,8), function (p) { return (productCard(p)); }).join('');
}
// catch 捕捉非同步初始化失敗，顯示錯誤訊息。
initCarousel().catch(function (e) {$('#track').textContent=e.message;});
init().catch(function (e) { return (toast(e.message)); });
