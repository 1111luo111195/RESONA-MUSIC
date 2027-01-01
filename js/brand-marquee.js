/* 品牌跑馬燈：課內 var、function、if、for、setInterval、DOM 事件。
   進階補充：scrollLeft、offsetWidth、matchMedia 與 touch 事件。 */
function initBrandMarquee() {
  var strip = document.getElementById('brands');
  if (!strip) return;

  var marks = strip.parentNode;
  var arrows = marks.getElementsByTagName('button');
  var first = strip.getElementsByClassName('brand-loop-group')[0];
  var names = [];
  var hovered = false;
  var keyboardFocus = false;
  var touching = false;
  var cycle = 0;
  var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  // 從既有後端讀取品牌；若讀取失敗，保留 HTML 中的原始品牌連結。
  try {
    var result = Backend.handle('GET', '/api/brands');
    if (result[0] === 200) {
      for (var i = 0; i < result[1].length; i++) {
        var brand = result[1][i];
        if (brand && brand !== '音樂教室') names.push(brand);
      }
    }
  } catch (e) {
    // 使用首頁既有品牌，不隱藏跑馬燈。
  }

  if (names.length > 0) {
    var group = document.createElement('div');
    group.className = 'brand-loop-group';
    for (var i = 0; i < names.length; i++) {
      var link = document.createElement('a');
      link.href = 'products.html?brand=' + encodeURIComponent(names[i]);
      link.textContent = names[i];
      group.appendChild(link);
    }
    strip.replaceChild(group, first);
    first = group;
  }

  // 複製第二組：跑到第一組末端時可無縫接回開頭。
  var second = first.cloneNode(true);
  second.setAttribute('aria-hidden', 'true');
  var links = second.getElementsByTagName('a');
  for (var i = 0; i < links.length; i++) links[i].tabIndex = -1;
  strip.appendChild(second);

  function measure() {
    cycle = first.offsetWidth;
    second.hidden = cycle <= strip.clientWidth;
    if (second.hidden) strip.scrollLeft = 0;
    else if (strip.scrollLeft >= cycle) strip.scrollLeft %= cycle;
  }

  // 進階補充：滑鼠移入整個品牌列（含左右箭頭）時暫停。
  marks.onpointerenter = function (e) {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') hovered = true;
  };
  marks.onpointerleave = function () { hovered = false; };
  marks.addEventListener('focusin', function (e) {
    keyboardFocus = e.target.matches(':focus-visible');
  });
  marks.addEventListener('focusout', function (e) {
    if (!marks.contains(e.relatedTarget)) keyboardFocus = false;
  });

  strip.addEventListener('touchstart', function () { touching = true; }, { passive: true });
  strip.addEventListener('touchend', function () { touching = false; hovered = false; }, { passive: true });
  strip.addEventListener('touchcancel', function () { touching = false; hovered = false; }, { passive: true });

  // 左右箭頭可手動切換；滑鼠移開後不需要再按播放。
  for (var i = 0; i < arrows.length; i++) {
    arrows[i].onclick = function () {
      if (second.hidden || cycle === 0) return;
      var direction = Number(this.getAttribute('data-brand-step'));
      var next = strip.scrollLeft + direction * Math.round(strip.clientWidth * 0.65);
      strip.scrollLeft = ((next % cycle) + cycle) % cycle;
    };
  }

  // 每 25 毫秒向前移動 1 像素，直到回到第一組。
  function move() {
    if (hovered || keyboardFocus || touching || document.hidden) return;
    if (motion && motion.matches) return; // 尊重裝置的減少動態效果設定
    if (cycle === 0 || second.hidden) return;
    var next = strip.scrollLeft + 1;
    if (next >= cycle) next = 0;
    strip.scrollLeft = next;
  }

  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  setInterval(move, 25);
}
initBrandMarquee();
