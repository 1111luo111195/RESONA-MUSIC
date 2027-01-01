/* V26 前台基礎課程版
 * 首頁：輪播、分類、最新消息、商品卡片。進階：matchMedia、觸控事件與 SVG。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* RESONA 首頁 */
$('#search').innerHTML = searchBarHTML();
$('#search .search-bar').insertAdjacentHTML('beforeend','<button type="submit" class="search-btn">搜尋</button>');
function initCarousel() {
  var news = api('/api/news?banner=1');
  var list = [{cover:true}];
  for (var i = 0; i < news.length; i++) {
    list.push(news[i]);
  }
  var track = $('#track'), dots = $('#dots');
  var slideHTML = '';
  var slideHTMLRows = list;
  for (var slideHTMLIndex = 0; slideHTMLIndex < slideHTMLRows.length; slideHTMLIndex++) {
    var n = slideHTMLRows[slideHTMLIndex];
    slideHTML += n.cover ? ("\n" +
    "    <a class=\"slide brand-cover\" href=\"products.html\">\n" +
    "      <div class=\"slide-visual\"><img src=\"images/hero-guitar.png\" alt=\"木吉他琴弦與木紋特寫\" fetchpriority=\"high\"></div>\n" +
    "      <div class=\"slide-copy\"><h2>Find your <em>resonance.</em></h2><p>找到與你共鳴的聲音。</p><span class=\"slide-link\">探索樂器系列 <span aria-hidden=\"true\">↗</span></span></div>\n" +
    "    </a>") : ("\n" +
              "    <a class=\"slide news-slide\" href=\"news.html?id=" +
              String(n.id) +
              "\">\n" +
              "      <div class=\"slide-visual\"><img src=\"images/" +
              String([1,2,3].includes(+n.id) ? "campaign-"+Number(n.id)+".jpg" : "hero-guitar.png") +
              "\" alt=\"\" loading=\"lazy\"></div>\n" +
              "      <div class=\"slide-copy\"><span class=\"slide-tag\">" +
              String(esc(n.tag)) +
              "</span><h2>" +
              String(esc(n.title)) +
              "</h2><p>" +
              String(esc(n.content)) +
              "</p><span class=\"slide-link\">了解更多 <span aria-hidden=\"true\">↗</span></span></div>\n" +
              "    </a>");
  }
  track.innerHTML = slideHTML;
  var dotHTML = '';
  var dotHTMLRows = list;
  for (var dotHTMLIndex = 0; dotHTMLIndex < dotHTMLRows.length; dotHTMLIndex++) {
    var _ = dotHTMLRows[dotHTMLIndex];
    var i = dotHTMLIndex;
    dotHTML += "<button data-i=\"" + String(i) + "\" aria-label=\"第 " + String(i + 1) + " 則\"></button>";
  }
  dots.innerHTML = dotHTML;
  $('#prev').hidden = $('#next').hidden = list.length < 2;
  var index = 0, timer;
  var go = function (i) {
    index = (i + list.length) % list.length;
    track.style.transform = ("translateX(-" + String(index * 100) + "%)");
    CourseList.forEach($$('#dots button'), function (d, j) {
      d.classList.toggle('active', j === index);
      d.setAttribute('aria-current', j === index ? 'true' : 'false');
    });
    CourseList.forEach($$('.slide', track), function (s, j) { return (s.tabIndex = j === index ? 0 : -1); });
  };
  var auto = function () { clearInterval(timer); if(list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { return (go(index + 1)); }, 6500); };
  $('#prev').onclick = function () { go(index - 1); auto(); };
  $('#next').onclick = function () { go(index + 1); auto(); };
  CourseList.forEach($$('#dots button'), function (d) { return (d.onclick = function () { go(Number(d.dataset.i)); auto(); }); });
  var startX = null;
  track.addEventListener('touchstart', function (e) { return (startX = e.touches[0].clientX); }, {passive: true});
  track.addEventListener('touchend', function (e) {
    if(startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if(Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); auto(); }
    startX = null;
  });
  $('#carousel').addEventListener('mouseenter', function () { return (clearInterval(timer)); });
  $('#carousel').addEventListener('mouseleave', auto);
  go(0); auto();
}

function init() {
  var cats = api('/api/categories');
  var news = api('/api/news');
  var hot = api('/api/products?hot=1');
  // Original monochrome instrument pictograms, distinct from the editorial photos.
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
  var categoryHTML = '';
  var categoryHTMLRows = cats;
  for (var categoryHTMLIndex = 0; categoryHTMLIndex < categoryHTMLRows.length; categoryHTMLIndex++) {
    var c = categoryHTMLRows[categoryHTMLIndex];
    categoryHTML += "<a class=\"category-mark-link\" href=\"products.html?category=" +
    String(encodeURIComponent(c.id)) +
    "\">\n" +
    "    <svg class=\"category-mark\" viewBox=\"0 0 100 110\" fill=\"currentColor\" aria-hidden=\"true\" focusable=\"false\">" +
    String(categoryMarks[c.id] || categoryMarks.course) +
    "</svg>\n" +
    "    <strong>" +
    String(esc(c.name)) +
    "</strong><small>" +
    String(esc(categoryLabels[c.id] || '')) +
    "</small>\n" +
    "  </a>";
  }
  $('#categories').innerHTML = categoryHTML;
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
  var recentNews = news.slice(0,5);
  var newsHTML = '';
  var newsHTMLRows = recentNews;
  for (var newsHTMLIndex = 0; newsHTMLIndex < newsHTMLRows.length; newsHTMLIndex++) {
    var n = newsHTMLRows[newsHTMLIndex];
    newsHTML += "\n" +
    "    <a class=\"journal-card\" href=\"news.html?id=" +
    String(encodeURIComponent(n.id)) +
    "\">\n" +
    "      " +
    String(newsVisual(n)) +
    "\n" +
    "      <div class=\"journal-card-copy\">\n" +
    "        <div class=\"journal-meta\"><span>" +
    String(esc(n.tag)) +
    "</span><time datetime=\"" +
    String(esc(n.date)) +
    "\">" +
    String(esc(n.date)) +
    "</time></div>\n" +
    "        <h4>" +
    String(esc(n.title)) +
    "</h4><p>" +
    String(esc(n.content)) +
    "</p>\n" +
    "      </div>\n" +
    "    </a>";
  }
  $('#news').innerHTML = recentNews.length ? newsHTML : '<p class="empty">目前沒有最新消息</p>';
  $('#hot').innerHTML = renderProductCards(hot.slice(0, 8));
}
try { initCarousel(); } catch (e) { $('#track').textContent = e.message; }
try { init(); } catch (e) { toast(e.message); }
