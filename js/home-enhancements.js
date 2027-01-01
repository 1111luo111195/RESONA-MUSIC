/* V26 前台基礎課程版
 * 【進階功能專用】Web Audio API、Canvas、requestAnimationFrame、ResizeObserver、matchMedia、Set、區塊作用域、比較與推薦。為保留原有互動效果，並非課堂基礎範圍。
 * 課內重點：Ch01–06 的 var、function、if/else、for、陣列、物件、DOM。
 * CourseList 是專題自己的迴圈工具，保留於需要回呼的區段。
 */
/* RESONA MUSIC — 全站互動功能擴充（首頁、商品列表比較器、商品單頁試聽與配件加購） */
(function () {
  /* =========================================================
     1. Web Audio API 即時音色試聽引擎
     ========================================================= */
  var audioCtx = null;
  // [進階] Web Audio API：建立瀏覽器音訊環境。
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // [進階] 音色是程式合成的示範音，不是原廠錄音。
  function playTonePreview(mode, statusEl, waveBarEl) {
    var ctx = getCtx();
    if (!ctx) {
      if (statusEl) statusEl.textContent = '您的瀏覽器不支援即時音色合成。';
      return;
    }
    var presets = {
      clean: {
        freqs: [164.81, 207.65, 246.94, 329.63, 415.30],
        type: 'sine',
        gain: 0.2,
        stagger: 0.045,
        label: '正在試聽：Clean 清音（Emaj9 單線圈通透分解）'
      },
      overdrive: {
        freqs: [146.83, 220.00, 293.66],
        type: 'sawtooth',
        gain: 0.14,
        stagger: 0.025,
        drive: true,
        label: '正在試聽：Overdrive 破音（D5 強力五度和弦刷弦）'
      },
      acoustic: {
        freqs: [196.00, 246.94, 293.66, 369.99, 493.88],
        type: 'triangle',
        gain: 0.24,
        stagger: 0.06,
        label: '正在試聽：Acoustic 木吉他（Gmaj7 雲杉面板溫暖共鳴）'
      },
      piano: {
        freqs: [261.63, 329.63, 392.00, 493.88],
        type: 'sine',
        gain: 0.22,
        stagger: 0.03,
        label: '正在試聽：Grand Piano（Cmaj7 原聲鋼琴泛音）'
      }
    };

    var cfg = presets[mode] || presets.clean;
    var now = ctx.currentTime;
    var master = ctx.createGain();
    master.gain.setValueAtTime(cfg.gain, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

    var dest = master;
    if (cfg.drive) {
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(44100);
      for (let i = 0; i < 44100; i++) {
        const x = (i * 2) / 44100 - 1;
        curve[i] = Math.tanh(x * 4.2);
      }
      shaper.curve = curve;
      shaper.connect(master);
      dest = shaper;
    }
    if (document.querySelector('#trace')) monitor(ctx,master,mode);
    else master.connect(ctx.destination);

    CourseList.forEach(cfg.freqs, function (f, idx) {
      var osc = ctx.createOscillator();
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(f, now + idx * cfg.stagger);
      osc.connect(dest);
      osc.start(now + idx * cfg.stagger);
      osc.stop(now + 2.3);
    });

    if (statusEl) statusEl.textContent = cfg.label;
    if (waveBarEl) {
      waveBarEl.classList.add('playing');
      clearTimeout(waveBarEl._timer);
      waveBarEl._timer = setTimeout(function () { return (waveBarEl.classList.remove('playing')); }, 2200);
    }
  }

  let output, frame, end, current = 'clean';
  var play = document.querySelector('#playTone'), canvas = document.querySelector('#trace');
  function paint(data) {
    var g = canvas.getContext('2d');
    g.clearRect(0,0,850,155);
    g.beginPath();
    for(let i=0;i<850;i++) g.lineTo(i,77+(data ? (data[i]-128)*.59 : Math.sin(i*.16)*Math.sin(i*.023)*32*Math.sin(i*Math.PI/850)));
    g.strokeStyle='#ffca80';g.lineWidth=3;g.stroke();
  }
  function stop() {
    clearTimeout(end);cancelAnimationFrame(frame);
    if(output) output.disconnect();
    output=null;paint();
    play.textContent='播放'+document.querySelector('.deck .active').lastChild.textContent;
    document.querySelector('#tone-status').textContent='合成音色 · '+play.textContent.slice(2);
  }
  // [進階] Analyser 與 Canvas 波形以及 requestAnimationFrame 畫面更新。
  function monitor(ctx,master,mode){
    stop();
    var analyser=ctx.createAnalyser(),samples=new Uint8Array(1024);
    output=ctx.createGain();output.gain.value=document.querySelector('#level').value/100;
    master.connect(analyser).connect(output).connect(ctx.destination);
    function draw(){analyser.getByteTimeDomainData(samples);paint(samples);frame=requestAnimationFrame(draw)}
    draw();play.textContent='停止播放';end=setTimeout(stop,2300);
  }
  if(play){
    paint();
    const buttons=document.querySelectorAll('.deck .tone-btn');
    buttons[0].classList.add('active');
    CourseList.forEach(buttons, function (btn) { return (btn.onclick=function () {
      CourseList.forEach(buttons, function (b) { return (b.classList.toggle('active',b===btn)); });
      current=btn.dataset.mode;
      playTonePreview(current,document.querySelector('#tone-status'));
    }); });
    play.onclick=function () { return (output?stop():playTonePreview(current,document.querySelector('#tone-status'))); };
    document.querySelector('#level').oninput=function (e) {if(output) output.gain.value=e.target.value/100};
    CourseList.forEach(document.querySelectorAll('.choices button'), function (btn) {
      btn.insertAdjacentHTML('afterbegin',productArt(CourseList.find(SEED_DATA.products, function (p) { return (p.category===btn.dataset.value); })));
    });
  }
  // Brand marquee — continuous, seamless, and independent of Tone Studio.
  var brandStrip = document.querySelector('#brands');
  if (brandStrip) {
    const marks = brandStrip.closest('.marks');
    const toggle = marks.querySelector('[data-brand-toggle]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduceMotion.matches, hovered = false, focused = false;
    let holdUntil = 0, offset = 0, last = 0, cycle = 0;
    const updateToggle = function () {
      toggle.textContent = paused ? '播放' : '暫停';
      toggle.setAttribute('aria-label', paused ? '播放品牌跑馬燈' : '暫停品牌跑馬燈');
    };
    updateToggle();
    toggle.addEventListener('click', function () { paused = !paused; updateToggle(); });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', function (e) { paused = e.matches; updateToggle(); });
    brandStrip.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovered = true; });
    brandStrip.addEventListener('pointerleave', function () { hovered = false; });
    brandStrip.addEventListener('focusin', function () { focused = true; });
    brandStrip.addEventListener('focusout', function (e) { focused = brandStrip.contains(e.relatedTarget); });
    const hold = function () { holdUntil = performance.now() + 1800; };
    CourseList.forEach(['touchstart', 'touchmove', 'touchend', 'wheel'], function (event) { return (brandStrip.addEventListener(event, hold, { passive: true })); });
    function showBrandStrip(list) {
      var names = CourseList.filter(list, function (x) { return (x && x !== '音樂教室'); });
      if (!names.length) { marks.hidden = true; return; }
      var makeGroup = function (duplicate) {
        var group = document.createElement('div');
        group.className = 'brand-loop-group';
        if (duplicate) group.setAttribute('aria-hidden', 'true');
        CourseList.forEach(names, function (name) {
          var a = document.createElement('a');
          a.href = 'products.html?brand=' + encodeURIComponent(name);
          a.textContent = name;
          if (duplicate) a.tabIndex = -1;
          group.appendChild(a);
        });
        return group;
      };
      var first = makeGroup(false), second = makeGroup(true);
      brandStrip.replaceChildren(first, second);
      var measure = function () {
        cycle = first.getBoundingClientRect().width;
        second.hidden = cycle <= brandStrip.clientWidth;
        toggle.hidden = second.hidden;
        CourseList.forEach(marks.querySelectorAll('[data-brand-step]'), function (b) { return (b.hidden = second.hidden); });
        if (second.hidden) { brandStrip.scrollLeft = 0; offset = 0; }
        else if (cycle) offset = brandStrip.scrollLeft % cycle;
      };
      measure();
      if (window.ResizeObserver) new ResizeObserver(measure).observe(brandStrip);
      window.addEventListener('resize', measure);
      var step = function (direction) {
        if (cycle <= brandStrip.clientWidth) return;
        hold();
        offset = ((brandStrip.scrollLeft + direction * Math.min(brandStrip.clientWidth * .65, cycle)) % cycle + cycle) % cycle;
        brandStrip.scrollLeft = offset;
      };
      CourseList.forEach(marks.querySelectorAll('[data-brand-step]'), function (b) { return (b.addEventListener('click', function () { return (step(Number(b.dataset.brandStep))); })); });
      var frame = function (now) {
        var delta = last ? Math.min(now - last, 50) : 0;
        last = now;
        if (cycle > brandStrip.clientWidth && !paused && !hovered && !focused && !document.hidden && now >= holdUntil) {
          if (Math.abs(brandStrip.scrollLeft - offset) > 1.1) offset = brandStrip.scrollLeft;
          offset = (offset + delta * .042) % cycle;
          brandStrip.scrollLeft = offset;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
    try { showBrandStrip(api('/api/brands')); } catch (e) { marks.hidden = true; }
  }
  /* =========================================================
     2. 首頁新手選琴小幫手（精準帶入 min / max 與即時推薦）
     ========================================================= */
  var quizState = { type: null, budget: null };
  if(play) $('#resetPick').onclick=function () {
    quizState.type=quizState.budget=null;
    $('#types').hidden=false;$('#budgets').hidden=$('#resetPick').hidden=true;
    $('#steps').value=1;resultBox.classList.remove('show');resultBox.innerHTML='';
    CourseList.forEach(document.querySelectorAll('.quiz-btn'), function (b) { return (b.classList.remove('selected')); });
  };
  const resultBox = document.getElementById('quiz-result');

  // 取得商品清單，使用條件與迴圈篩選。
  function updateQuizResult() {
    if (!resultBox || !quizState.type || !quizState.budget) return;

    var query = new URLSearchParams();
    query.set('category', quizState.type);
    if (quizState.budget === 'low') {
      query.set('max', '10000');
    } else {
      query.set('min', '10001');
    }

    var href = ("products.html?" + String(query.toString()) + "");
    var matched = [];
    if (typeof api === 'function') {
      try {
        matched = api(("/api/products?" + String(query.toString()) + ""));
      } catch (_) {}
    }

    var fallbackNote = '';
    if (!matched.length && typeof api === 'function') {
      try {
        matched = api(("/api/products?category=" + String(encodeURIComponent(quizState.type)) + ""));
        fallbackNote = '（此預算區間目前無完全符合型號，以下為同系列精選推薦）';
      } catch (_) {}
    }

    if(!quizState.budget)return;
    var cardsHtml = CourseList.map(matched.slice(0, 3), function (p) { return (("\n" +
    "      <a class=\"quiz-rec-item\" href=\"product.html?id=" +
    String(p.id) +
    "\">\n" +
    "        <small>" +
    String(typeof esc === 'function' ? esc(p.brand) : p.brand) +
    "</small>\n" +
    "        <strong>" +
    String(typeof esc === 'function' ? esc(p.name) : p.name) +
    "</strong>\n" +
    "        <span>NT$ " +
    String(Number(p.price).toLocaleString()) +
    "</span>\n" +
    "      </a>\n" +
    "    ")); }).join('');

    var budgetText = quizState.budget === 'low' ? 'NT$ 10,000 以下' : '超過 NT$ 10,000';
    resultBox.innerHTML = ("\n" +
    "      <div style=\"font-size:13px;color:var(--brown-dark)\">\n" +
    "        符合條件的推薦清單（" +
    String(budgetText) +
    "）<span style=\"color:var(--muted)\">" +
    String(fallbackNote) +
    "</span>\n" +
    "      </div>\n" +
    "      " +
    String(cardsHtml ? ("<div class=\"quiz-rec-list\">" + String(cardsHtml) + "</div>") : '') +
    "\n" +
    "      <a class=\"resona-editorial-link\" href=\"" +
    String(href) +
    "\">查看全部符合條件商品 ↗</a>\n" +
    "    ");
    resultBox.classList.add('show');
  }

  CourseList.forEach(document.querySelectorAll('.quiz-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.dataset.group;
      CourseList.forEach(document.querySelectorAll((".quiz-btn[data-group=\"" + String(group) + "\"]")), function (b) { return (b.classList.remove('selected')); });
      btn.classList.add('selected');
      quizState[group] = btn.dataset.value;
      if(group==='type'){
        $('#types').hidden=true;$('#budgets').hidden=false;$('#resetPick').hidden=false;
        $('#picked').textContent='第二步　'+btn.lastChild.textContent+'的預算是多少？';
        $('#steps').value=2;
      }else{
        $('#budgets').hidden=true;$('#steps').value=3;updateQuizResult();
      }
    });
  });

  /* =========================================================
     3. 首頁維修保養預約表單
     ========================================================= */
  var serviceForm = document.getElementById('service-form');
  if (serviceForm) {
    serviceForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = serviceForm.querySelector('[name="name"]').value.trim();
      var service = serviceForm.querySelector('[name="service"]').value;
      var date = serviceForm.querySelector('[name="date"]').value;
      var msg = ("已收到 " + String(name) + " 的「" + String(service) + "」預約（" + String(date) + "），技師將於 24 小時內聯繫確認。");
      if (typeof toast === 'function') toast(msg);
      else alert(msg);
      serviceForm.reset();
    });
  }

  /* =========================================================
     4. 商品列表頁 (products.html)：規格並排比較器
     ========================================================= */
  var productGrid = document.getElementById('list');
  if (productGrid && location.pathname.includes('products.html')) {
    const compareIds = new Set();

    const dock = document.createElement('div');
    dock.className = 'compare-dock';
    dock.innerHTML = ("\n" +
    "      <span style=\"font-size:13px;color:var(--brown-dark);letter-spacing:.04em\">規格比較清單（最多 3 項）：</span>\n" +
    "      <div class=\"compare-dock-items\" id=\"compare-dock-items\"></div>\n" +
    "      <button type=\"button\" class=\"btn btn-primary btn-sm\" id=\"open-compare-modal\">開始並排比較</button>\n" +
    "      <button type=\"button\" class=\"btn btn-outline btn-sm\" id=\"clear-compare\">清空</button>\n" +
    "    ");
    document.body.appendChild(dock);

    const backdrop = document.createElement('div');
    backdrop.className = 'compare-modal-backdrop';
    backdrop.innerHTML = ("\n" +
    "      <div class=\"compare-modal\" role=\"dialog\" aria-modal=\"true\">\n" +
    "        <div class=\"compare-modal-head\">\n" +
    "          <h3>Gear Comparison 器材規格並排比較</h3>\n" +
    "          <button type=\"button\" class=\"btn btn-outline btn-sm\" id=\"close-compare-modal\">關閉 ✕</button>\n" +
    "        </div>\n" +
    "        <div id=\"compare-table-wrap\"></div>\n" +
    "      </div>\n" +
    "    ");
    document.body.appendChild(backdrop);

    function injectCompareButtons() {
      CourseList.forEach(productGrid.querySelectorAll('.product-card'), function (card) {
        if (card.querySelector('.compare-toggle-btn')) return;
        var favBtn = card.querySelector('.fav-btn');
        if (!favBtn) return;
        var pid = Number(favBtn.dataset.id);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'compare-toggle-btn' + (compareIds.has(pid) ? ' active' : '');
        btn.dataset.pid = pid;
        btn.textContent = compareIds.has(pid) ? '✓ 已選比較' : '＋ 比較';
        card.appendChild(btn);
      });
    }

    // [進階] 即時取得商品內容，更新規格並排比較。
    function refreshCompareDock() {
      var itemsWrap = document.getElementById('compare-dock-items');
      if (!compareIds.size) {
        dock.classList.remove('show');
        return;
      }
      dock.classList.add('show');
      var all = api('/api/products');
      var selected = CourseList.filter(all, function (p) { return (compareIds.has(p.id)); });
      itemsWrap.innerHTML = CourseList.map(selected, function (p) { return (("\n" +
    "        <span class=\"compare-chip\">\n" +
    "          " +
    String(esc(p.name)) +
    "\n" +
    "          <button type=\"button\" data-remove-compare=\"" +
    String(p.id) +
    "\" aria-label=\"移除\">×</button>\n" +
    "        </span>\n" +
    "      ")); }).join('');
    }

    const observer = new MutationObserver(injectCompareButtons);
    observer.observe(productGrid, { childList: true });
    injectCompareButtons();

    document.addEventListener('click', function (e) {
      var toggle = e.target.closest('.compare-toggle-btn');
      if (toggle) {
        e.preventDefault();
        const pid = Number(toggle.dataset.pid);
        if (compareIds.has(pid)) {
          compareIds.delete(pid);
        } else {
          if (compareIds.size >= 3) {
            if (typeof toast === 'function') toast('最多同時比較 3 項器材');
            return;
          }
          compareIds.add(pid);
        }
        injectCompareButtons();
        CourseList.forEach(productGrid.querySelectorAll('.compare-toggle-btn'), function (b) {
          var id = Number(b.dataset.pid);
          b.classList.toggle('active', compareIds.has(id));
          b.textContent = compareIds.has(id) ? '✓ 已選比較' : '＋ 比較';
        });
        refreshCompareDock();
      }

      var rem = e.target.closest('[data-remove-compare]');
      if (rem) {
        const pid = Number(rem.dataset.removeCompare);
        compareIds.delete(pid);
        CourseList.forEach(productGrid.querySelectorAll((".compare-toggle-btn[data-pid=\"" + String(pid) + "\"]")), function (b) {
          b.classList.remove('active');
          b.textContent = '＋ 比較';
        });
        refreshCompareDock();
      }
    });

    document.getElementById('clear-compare').onclick = function () {
      compareIds.clear();
      CourseList.forEach(productGrid.querySelectorAll('.compare-toggle-btn'), function (b) {
        b.classList.remove('active');
        b.textContent = '＋ 比較';
      });
      refreshCompareDock();
    };

    document.getElementById('open-compare-modal').onclick = function () {
      if (compareIds.size < 2) {
        if (typeof toast === 'function') toast('請至少選擇 2 項器材進行比較');
        return;
      }
      var all = api('/api/products');
      var items = CourseList.filter(all, function (p) { return (compareIds.has(p.id)); });
      var specKeys = [...new Set(CourseList.flatMap(items, function (p) { return (Object.keys(p.specs || {})); }))];

      var rows = [
        ("<tr><th>型號名稱</th>" + String(CourseList.map(items, function (p) { return (("<td><strong><a href=\"product.html?id=" + String(p.id) + "\" style=\"text-decoration:underline\">" + String(esc(p.name)) + "</a></strong></td>")); }).join('')) + "</tr>"),
        ("<tr><th>品牌</th>" + String(CourseList.map(items, function (p) { return (("<td>" + String(esc(p.brand)) + "</td>")); }).join('')) + "</tr>"),
        ("<tr><th>售價</th>" + String(CourseList.map(items, function (p) { return (("<td style=\"color:var(--brown);font-weight:600\">NT$ " + String(p.price.toLocaleString()) + "</td>")); }).join('')) + "</tr>"),
        ...CourseList.map(specKeys, function (k) { return (("<tr><th>" + String(esc(k)) + "</th>" + String(CourseList.map(items, function (p) { return (("<td>" + String(esc((p.specs && p.specs[k]) || '—')) + "</td>")); }).join('')) + "</tr>")); })
      ];

      document.getElementById('compare-table-wrap').innerHTML = ("<table class=\"compare-table\">" + String(rows.join('')) + "</table>");
      backdrop.classList.add('open');
    };

    document.getElementById('close-compare-modal').onclick = function () { return (backdrop.classList.remove('open')); };
    backdrop.onclick = function (e) { if (e.target === backdrop) backdrop.classList.remove('open'); };
  }

  /* =========================================================
     5. 商品詳情頁 (product.html)：專屬音色試聽 ＋ 推薦周邊加購
     ========================================================= */
  if (location.pathname.includes('product.html') && typeof qs === 'function') {
    const pid = Number(qs('id'));
    if (pid && typeof api === 'function') {
      function showProductExtras(p) {
        var actionsEl = document.querySelector('.product-main .actions');
        if (actionsEl && ['electric', 'acoustic', 'amps', 'keyboard'].includes(p.category)) {
          const box = document.createElement('div');
          box.className = 'pdp-tone-box';
          const btns = p.category === 'acoustic'
            ? ("<button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"acoustic\">Acoustic 木吉他原聲試聽</button>")
            : p.category === 'keyboard'
            ? ("<button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"piano\">Grand Piano 鋼琴音色試聽</button>")
            : ("<button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"clean\">Clean 清音試聽</button>\n" +
                "               <button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"overdrive\">Overdrive 破音試聽</button>");

          box.innerHTML = ("\n" +
    "            <div class=\"pdp-tone-title\"><span>TONE PREVIEW 線上音色試聽</span><span>Web Audio 實時合成</span></div>\n" +
    "            <div class=\"tone-controls\">" +
    String(btns) +
    "</div>\n" +
    "            <div class=\"tone-wave-bar\" id=\"pdp-wave\">\n" +
    "              <span class=\"tone-bars\"><i></i><i></i><i></i><i></i></span>\n" +
    "              <span id=\"pdp-tone-status\">點擊按鈕試聽此系列音色特性</span>\n" +
    "            </div>\n" +
    "          ");
          actionsEl.insertAdjacentElement('afterend', box);

          CourseList.forEach(box.querySelectorAll('[data-pdp-mode]'), function (b) {
            b.addEventListener('click', function () {
              CourseList.forEach(box.querySelectorAll('[data-pdp-mode]'), function (x) { return (x.classList.remove('active')); });
              b.classList.add('active');
              playTonePreview(b.dataset.pdpMode, document.getElementById('pdp-tone-status'), document.getElementById('pdp-wave'));
            });
          });
        }

        var panelEl = document.getElementById('panel');
        if (panelEl) {
          const accessories = CourseList.filter(api('/api/products?category=accessory'), function (x) { return (x.id !== p.id && x.stock > 0); }).slice(0, 3);
          if (accessories.length) {
            const rig = document.createElement('section');
            rig.className = 'pdp-rig-section';
            rig.innerHTML = ("\n" +
    "              <div class=\"section-title editorial-title\" style=\"margin-bottom:12px;padding-bottom:12px\">\n" +
    "                <h3 style=\"font-size:22px\">Complete Your Rig <span>推薦周邊搭配加購</span></h3>\n" +
    "              </div>\n" +
    "              <div class=\"pdp-rig-grid\">\n" +
    "                " +
    String(CourseList.map(accessories, function (acc) { return (("\n" +
    "                  <div class=\"pdp-rig-card\">\n" +
    "                    <div>\n" +
    "                      <small style=\"color:var(--brown);letter-spacing:.08em;text-transform:uppercase\">" +
    String(esc(acc.brand)) +
    "</small>\n" +
    "                      <div style=\"margin-top:4px\"><a href=\"product.html?id=" +
    String(acc.id) +
    "\"><strong>" +
    String(esc(acc.name)) +
    "</strong></a></div>\n" +
    "                    </div>\n" +
    "                    <div class=\"pdp-rig-foot\">\n" +
    "                      <span style=\"font-size:14px;color:var(--brown-dark)\">NT$ " +
    String(acc.price.toLocaleString()) +
    "</span>\n" +
    "                      <button type=\"button\" class=\"btn btn-outline btn-sm\" data-quick-add=\"" +
    String(acc.id) +
    "\">＋ 加購</button>\n" +
    "                    </div>\n" +
    "                  </div>\n" +
    "                ")); }).join('')) +
    "\n" +
    "              </div>\n" +
    "            ");
            panelEl.insertAdjacentElement('afterend', rig);

            CourseList.forEach(rig.querySelectorAll('[data-quick-add]'), function (btn) {
              btn.addEventListener('click', function () {
                var accId = Number(btn.dataset.quickAdd);
                if (typeof Cart !== 'undefined') {
                  Cart.add(accId, 1);
                  if (typeof toast === 'function') toast('已將推薦配件加入購物車');
                }
              });
            });
          }
        }
      }
      try { showProductExtras(api('/api/products/' + pid)); } catch (e) {}
    }
  }
})();
