





(function () {



  var audioCtx = null;

  // AI 輔助（音色試聽）：建立 Web Audio API 音訊環境。
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }


  // 設定各種樂器的頻率、波形與音量，合成試聽音色。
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
  // 將音訊取樣資料繪製成波形。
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

  // 使用音訊分析器及 requestAnimationFrame 即時更新波形。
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
    // querySelectorAll 取得所有音色按鈕，供後續逐一設定點擊事件。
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




  var quizState = { type: null, budget: null };
  if(play) $('#resetPick').onclick=function () {
    quizState.type=quizState.budget=null;
    $('#types').hidden=false;$('#budgets').hidden=$('#resetPick').hidden=true;
    $('#steps').value=1;resultBox.classList.remove('show');resultBox.innerHTML='';
    CourseList.forEach(document.querySelectorAll('.quiz-btn'), function (b) { return (b.classList.remove('selected')); });
  };
  const resultBox = document.getElementById('quiz-result');


  // AI 輔助（選琴小幫手）：依樂器類型與預算查詢商品並動態呈現推薦結果。
  async function updateQuizResult() {
    if (!resultBox || !quizState.type || !quizState.budget) return;

    // 使用 URLSearchParams 組合多條件查詢參數。
    var query = new URLSearchParams();
    query.set('category', quizState.type);
    if (quizState.budget === 'low') {
      query.set('max', '10000');
    } else {
      query.set('min', '10001');
    }

    var href = ("pages/products.html?" + String(query.toString()) + "");
    var matched = [];
    if (typeof api === 'function') {
      try {
        matched = await api(("/api/products?" + String(query.toString()) + ""));
      } catch (_) {}
    }

    var fallbackNote = '';
    if (!matched.length && typeof api === 'function') {
      try {
        matched = await api(("/api/products?category=" + String(encodeURIComponent(quizState.type)) + ""));
        fallbackNote = '（此預算區間目前無完全符合型號，以下為同系列精選推薦）';
      } catch (_) {}
    }

    if(!quizState.budget)return;
    var cardsHtml = CourseList.map(matched.slice(0, 3), function (p) { return (`
      <a class="quiz-rec-item" href="pages/product.html?id=${p.id}">
        <small>${typeof esc === 'function' ? esc(p.brand) : p.brand}</small>
        <strong>${typeof esc === 'function' ? esc(p.name) : p.name}</strong>
        <span>NT$ ${Number(p.price).toLocaleString()}</span>
      </a>
    `); }).join('');

    var budgetText = quizState.budget === 'low' ? 'NT$ 10,000 以下' : '超過 NT$ 10,000';
    resultBox.innerHTML = `
      <div style="font-size:13px;color:var(--brown-dark)">
        符合條件的推薦清單（${budgetText}）<span style="color:var(--muted)">${fallbackNote}</span>
      </div>
      ${cardsHtml ? ("<div class=\"quiz-rec-list\">" + String(cardsHtml) + "</div>") : ''}
      <a class="resona-editorial-link" href="${href}">查看全部符合條件商品 ↗</a>
    `;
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




  var productGrid = document.getElementById('list');
  if (productGrid && location.pathname.includes('pages/products.html')) {
    // AI 輔助（商品比較）：使用 Set 儲存商品 ID，避免重複選取。
    const compareIds = new Set();

    const dock = document.createElement('div');
    dock.className = 'compare-dock';
    dock.innerHTML = `
      <span style="font-size:13px;color:var(--brown-dark);letter-spacing:.04em">規格比較清單（最多 3 項）：</span>
      <div class="compare-dock-items" id="compare-dock-items"></div>
      <button type="button" class="btn btn-primary btn-sm" id="open-compare-modal">開始並排比較</button>
      <button type="button" class="btn btn-outline btn-sm" id="clear-compare">清空</button>
    `;
    document.body.appendChild(dock);

    const backdrop = document.createElement('div');
    backdrop.className = 'compare-modal-backdrop';
    backdrop.innerHTML = `
      <div class="compare-modal" role="dialog" aria-modal="true">
        <div class="compare-modal-head">
          <h3>Gear Comparison 器材規格並排比較</h3>
          <button type="button" class="btn btn-outline btn-sm" id="close-compare-modal">關閉 ✕</button>
        </div>
        <div id="compare-table-wrap"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    // 動態加入商品比較按鈕並同步選取狀態。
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


    async function refreshCompareDock() {
      var itemsWrap = document.getElementById('compare-dock-items');
      if (!compareIds.size) {
        dock.classList.remove('show');
        return;
      }
      dock.classList.add('show');
      var all = await api('/api/products');
      var selected = CourseList.filter(all, function (p) { return (compareIds.has(p.id)); });
      itemsWrap.innerHTML = CourseList.map(selected, function (p) { return (`
        <span class="compare-chip">
          ${esc(p.name)}
          <button type="button" data-remove-compare="${p.id}" aria-label="移除">×</button>
        </span>
      `); }).join('');
    }

    // 使用 MutationObserver 監聽商品列表變動，重新加入比較按鈕。
    // 建立監聽器，後續透過 observe 監聽商品列表，讓新卡片也具備比較功能。
    const observer = new MutationObserver(injectCompareButtons);
    observer.observe(productGrid, { childList: true });
    injectCompareButtons();

    document.addEventListener('click', async function (e) {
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

    document.getElementById('open-compare-modal').onclick = async function () {
      if (compareIds.size < 2) {
        if (typeof toast === 'function') toast('請至少選擇 2 項器材進行比較');
        return;
      }
      var all = await api('/api/products');
      var items = CourseList.filter(all, function (p) { return (compareIds.has(p.id)); });
      // 整合各商品的規格欄位並去除重複項目，供比較表格使用。
      // Object.keys 取得規格名稱，flatMap 合併各商品的規格名稱，Set 去除重複，... 展開成陣列。
      var specKeys = [...new Set(CourseList.flatMap(items, function (p) { return (Object.keys(p.specs || {})); }))];

      var rows = [
        ("<tr><th>型號名稱</th>" + String(CourseList.map(items, function (p) { return (("<td><strong><a href=\"pages/product.html?id=" + String(p.id) + "\" style=\"text-decoration:underline\">" + String(esc(p.name)) + "</a></strong></td>")); }).join('')) + "</tr>"),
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




  if (location.pathname.includes('pages/product.html') && typeof qs === 'function') {
    const pid = Number(qs('id'));
    if (pid && typeof api === 'function') {
      api('/api/products/' + pid).then(async function (p) {
        var actionsEl = document.querySelector('.product-main .actions');
        if (actionsEl && ['electric', 'acoustic', 'amps', 'keyboard'].includes(p.category)) {
          const box = document.createElement('div');
          box.className = 'pdp-tone-box';
          const btns = p.category === 'acoustic'
            ? ("<button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"acoustic\">Acoustic 木吉他原聲試聽</button>")
            : p.category === 'keyboard'
            ? ("<button type=\"button\" class=\"tone-btn\" data-pdp-mode=\"piano\">Grand Piano 鋼琴音色試聽</button>")
            : `<button type="button" class="tone-btn" data-pdp-mode="clean">Clean 清音試聽</button>
               <button type="button" class="tone-btn" data-pdp-mode="overdrive">Overdrive 破音試聽</button>`;

          box.innerHTML = `
            <div class="pdp-tone-title"><span>TONE PREVIEW 線上音色試聽</span><span>Web Audio 實時合成</span></div>
            <div class="tone-controls">${btns}</div>
            <div class="tone-wave-bar" id="pdp-wave">
              <span class="tone-bars"><i></i><i></i><i></i><i></i></span>
              <span id="pdp-tone-status">點擊按鈕試聽此系列音色特性</span>
            </div>
          `;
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
          const accessories = CourseList.filter(await api('/api/products?category=accessory'), function (x) { return (x.id !== p.id && x.stock > 0); }).slice(0, 3);
          if (accessories.length) {
            const rig = document.createElement('section');
            rig.className = 'pdp-rig-section';
            rig.innerHTML = `
              <div class="section-title editorial-title" style="margin-bottom:12px;padding-bottom:12px">
                <h3 style="font-size:22px">Complete Your Rig <span>推薦周邊搭配加購</span></h3>
              </div>
              <div class="pdp-rig-grid">
                ${CourseList.map(accessories, function (acc) { return (`
                  <div class="pdp-rig-card">
                    <div>
                      <small style="color:var(--brown);letter-spacing:.08em;text-transform:uppercase">${esc(acc.brand)}</small>
                      <div style="margin-top:4px"><a href="pages/product.html?id=${acc.id}"><strong>${esc(acc.name)}</strong></a></div>
                    </div>
                    <div class="pdp-rig-foot">
                      <span style="font-size:14px;color:var(--brown-dark)">NT$ ${acc.price.toLocaleString()}</span>
                      <button type="button" class="btn btn-outline btn-sm" data-quick-add="${acc.id}">＋ 加購</button>
                    </div>
                  </div>
                `); }).join('')}
              </div>
            `;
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
      }).catch(function () {});
    }
  }
})();
