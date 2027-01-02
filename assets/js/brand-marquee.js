

// AI 輔助（品牌跑馬燈）：實作品牌列表循環移動與互動控制。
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


  try {
    var result = Backend.handle('GET', '/api/brands');
    if (result[0] === 200) {
      for (var i = 0; i < result[1].length; i++) {
        var brand = result[1][i];
        if (brand && brand !== '音樂教室') names.push(brand);
      }
    }
  } catch (e) {

  }

  if (names.length > 0) {
    var group = document.createElement('div');
    group.className = 'brand-loop-group';
    for (var i = 0; i < names.length; i++) {
      var link = document.createElement('a');
      link.href = 'pages/products.html?brand=' + encodeURIComponent(names[i]);
      link.textContent = names[i];
      group.appendChild(link);
    }
    strip.replaceChild(group, first);
    first = group;
  }


  // 複製品牌列表，讓捲動可以無縫循環。
  var second = first.cloneNode(true);
  second.setAttribute('aria-hidden', 'true');
  var links = second.getElementsByTagName('a');
  for (var i = 0; i < links.length; i++) links[i].tabIndex = -1;
  strip.appendChild(second);

  // 計算列表寬度，作為循環移動的依據。
  function measure() {
    cycle = first.offsetWidth;
    second.hidden = cycle <= strip.clientWidth;
    if (second.hidden) strip.scrollLeft = 0;
    else if (strip.scrollLeft >= cycle) strip.scrollLeft %= cycle;
  }


  // 滑鼠、鍵盤及觸控操作時暫停自動移動。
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


  for (var i = 0; i < arrows.length; i++) {
    arrows[i].onclick = function () {
      if (second.hidden || cycle === 0) return;
      var direction = Number(this.getAttribute('data-brand-step'));
      var next = strip.scrollLeft + direction * Math.round(strip.clientWidth * 0.65);
      strip.scrollLeft = ((next % cycle) + cycle) % cycle;
    };
  }


  // 控制捲動位置，並在循環邊界重設位置。
  function move() {
    if (hovered || keyboardFocus || touching || document.hidden) return;
    if (motion && motion.matches) return;
    if (cycle === 0 || second.hidden) return;
    var next = strip.scrollLeft + 1;
    if (next >= cycle) next = 0;
    strip.scrollLeft = next;
  }

  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  // 使用定時器持續執行跑馬燈移動。
  setInterval(move, 25);
}
initBrandMarquee();
