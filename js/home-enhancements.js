/* RESONA MUSIC — 全站互動功能擴充（首頁、商品列表比較器、商品單頁試聽與配件加購） */
(function () {
  /* =========================================================
     1. Web Audio API 即時音色試聽引擎
     ========================================================= */
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTonePreview(mode, statusEl, waveBarEl) {
    const ctx = getCtx();
    if (!ctx) {
      if (statusEl) statusEl.textContent = '您的瀏覽器不支援即時音色合成。';
      return;
    }
    const presets = {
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

    const cfg = presets[mode] || presets.clean;
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(cfg.gain, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

    let dest = master;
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

    cfg.freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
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
      waveBarEl._timer = setTimeout(() => waveBarEl.classList.remove('playing'), 2200);
    }
  }

  let output, frame, end, current = 'clean';
  const play = document.querySelector('#playTone'), canvas = document.querySelector('#trace');
  function paint(data) {
    const g = canvas.getContext('2d');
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
  function monitor(ctx,master,mode){
    stop();
    const analyser=ctx.createAnalyser(),samples=new Uint8Array(1024);
    output=ctx.createGain();output.gain.value=document.querySelector('#level').value/100;
    master.connect(analyser).connect(output).connect(ctx.destination);
    function draw(){analyser.getByteTimeDomainData(samples);paint(samples);frame=requestAnimationFrame(draw)}
    draw();play.textContent='停止播放';end=setTimeout(stop,2300);
  }
  if(play){
    paint();
    const buttons=document.querySelectorAll('.deck .tone-btn');
    buttons[0].classList.add('active');
    buttons.forEach(btn=>btn.onclick=()=>{
      buttons.forEach(b=>b.classList.toggle('active',b===btn));
      current=btn.dataset.mode;
      playTonePreview(current,document.querySelector('#tone-status'));
    });
    play.onclick=()=>output?stop():playTonePreview(current,document.querySelector('#tone-status'));
    document.querySelector('#level').oninput=e=>{if(output) output.gain.value=e.target.value/100};
    document.querySelectorAll('.choices button').forEach(btn=>{
      btn.insertAdjacentHTML('afterbegin',productArt(SEED_DATA.products.find(p=>p.category===btn.dataset.value)));
    });
    const strip=document.querySelector('#brands');
    api('/api/brands').then(list=>{
      strip.innerHTML=list.filter(x=>x && x!=='音樂教室').map(x=>'<a href="products.html?brand='+encodeURIComponent(x)+'">'+esc(x)+'</a>').join('');
    });
    document.querySelectorAll('.marks button').forEach((b,i)=>b.onclick=()=>{
      const max=strip.scrollWidth-strip.clientWidth;
      strip.scrollTo({left:i?(strip.scrollLeft>=max-1?0:strip.scrollLeft+strip.clientWidth*.8):(strip.scrollLeft<1?max:strip.scrollLeft-strip.clientWidth*.8),behavior:'smooth'});
    });
  }
  /* =========================================================
     2. 首頁新手選琴小幫手（精準帶入 min / max 與即時推薦）
     ========================================================= */
  const quizState = { type: null, budget: null };
  if(play) $('#resetPick').onclick=()=>{
    quizState.type=quizState.budget=null;
    $('#types').hidden=false;$('#budgets').hidden=$('#resetPick').hidden=true;
    $('#steps').value=1;resultBox.classList.remove('show');resultBox.innerHTML='';
    document.querySelectorAll('.quiz-btn').forEach(b=>b.classList.remove('selected'));
  };
  const resultBox = document.getElementById('quiz-result');

  async function updateQuizResult() {
    if (!resultBox || !quizState.type || !quizState.budget) return;

    const query = new URLSearchParams();
    query.set('category', quizState.type);
    if (quizState.budget === 'low') {
      query.set('max', '10000');
    } else {
      query.set('min', '10001');
    }

    const href = `products.html?${query.toString()}`;
    let matched = [];
    if (typeof api === 'function') {
      try {
        matched = await api(`/api/products?${query.toString()}`);
      } catch (_) {}
    }

    let fallbackNote = '';
    if (!matched.length && typeof api === 'function') {
      try {
        matched = await api(`/api/products?category=${encodeURIComponent(quizState.type)}`);
        fallbackNote = '（此預算區間目前無完全符合型號，以下為同系列精選推薦）';
      } catch (_) {}
    }

    if(!quizState.budget)return;
    const cardsHtml = matched.slice(0, 3).map(p => `
      <a class="quiz-rec-item" href="product.html?id=${p.id}">
        <small>${typeof esc === 'function' ? esc(p.brand) : p.brand}</small>
        <strong>${typeof esc === 'function' ? esc(p.name) : p.name}</strong>
        <span>NT$ ${Number(p.price).toLocaleString()}</span>
      </a>
    `).join('');

    const budgetText = quizState.budget === 'low' ? 'NT$ 10,000 以下' : '超過 NT$ 10,000';
    resultBox.innerHTML = `
      <div style="font-size:13px;color:var(--brown-dark)">
        符合條件的推薦清單（${budgetText}）<span style="color:var(--muted)">${fallbackNote}</span>
      </div>
      ${cardsHtml ? `<div class="quiz-rec-list">${cardsHtml}</div>` : ''}
      <a class="resona-editorial-link" href="${href}">查看全部符合條件商品 ↗</a>
    `;
    resultBox.classList.add('show');
  }

  document.querySelectorAll('.quiz-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      document.querySelectorAll(`.quiz-btn[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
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
  const serviceForm = document.getElementById('service-form');
  if (serviceForm) {
    serviceForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = serviceForm.querySelector('[name="name"]').value.trim();
      const service = serviceForm.querySelector('[name="service"]').value;
      const date = serviceForm.querySelector('[name="date"]').value;
      const msg = `已收到 ${name} 的「${service}」預約（${date}），技師將於 24 小時內聯繫確認。`;
      if (typeof toast === 'function') toast(msg);
      else alert(msg);
      serviceForm.reset();
    });
  }

  /* =========================================================
     4. 商品列表頁 (products.html)：規格並排比較器
     ========================================================= */
  const productGrid = document.getElementById('list');
  if (productGrid && location.pathname.includes('products.html')) {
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

    function injectCompareButtons() {
      productGrid.querySelectorAll('.product-card').forEach(card => {
        if (card.querySelector('.compare-toggle-btn')) return;
        const favBtn = card.querySelector('.fav-btn');
        if (!favBtn) return;
        const pid = Number(favBtn.dataset.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'compare-toggle-btn' + (compareIds.has(pid) ? ' active' : '');
        btn.dataset.pid = pid;
        btn.textContent = compareIds.has(pid) ? '✓ 已選比較' : '＋ 比較';
        card.appendChild(btn);
      });
    }

    async function refreshCompareDock() {
      const itemsWrap = document.getElementById('compare-dock-items');
      if (!compareIds.size) {
        dock.classList.remove('show');
        return;
      }
      dock.classList.add('show');
      const all = await api('/api/products');
      const selected = all.filter(p => compareIds.has(p.id));
      itemsWrap.innerHTML = selected.map(p => `
        <span class="compare-chip">
          ${esc(p.name)}
          <button type="button" data-remove-compare="${p.id}" aria-label="移除">×</button>
        </span>
      `).join('');
    }

    const observer = new MutationObserver(injectCompareButtons);
    observer.observe(productGrid, { childList: true });
    injectCompareButtons();

    document.addEventListener('click', async e => {
      const toggle = e.target.closest('.compare-toggle-btn');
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
        productGrid.querySelectorAll('.compare-toggle-btn').forEach(b => {
          const id = Number(b.dataset.pid);
          b.classList.toggle('active', compareIds.has(id));
          b.textContent = compareIds.has(id) ? '✓ 已選比較' : '＋ 比較';
        });
        refreshCompareDock();
      }

      const rem = e.target.closest('[data-remove-compare]');
      if (rem) {
        const pid = Number(rem.dataset.removeCompare);
        compareIds.delete(pid);
        productGrid.querySelectorAll(`.compare-toggle-btn[data-pid="${pid}"]`).forEach(b => {
          b.classList.remove('active');
          b.textContent = '＋ 比較';
        });
        refreshCompareDock();
      }
    });

    document.getElementById('clear-compare').onclick = () => {
      compareIds.clear();
      productGrid.querySelectorAll('.compare-toggle-btn').forEach(b => {
        b.classList.remove('active');
        b.textContent = '＋ 比較';
      });
      refreshCompareDock();
    };

    document.getElementById('open-compare-modal').onclick = async () => {
      if (compareIds.size < 2) {
        if (typeof toast === 'function') toast('請至少選擇 2 項器材進行比較');
        return;
      }
      const all = await api('/api/products');
      const items = all.filter(p => compareIds.has(p.id));
      const specKeys = [...new Set(items.flatMap(p => Object.keys(p.specs || {})))];

      const rows = [
        `<tr><th>型號名稱</th>${items.map(p => `<td><strong><a href="product.html?id=${p.id}" style="text-decoration:underline">${esc(p.name)}</a></strong></td>`).join('')}</tr>`,
        `<tr><th>品牌</th>${items.map(p => `<td>${esc(p.brand)}</td>`).join('')}</tr>`,
        `<tr><th>售價</th>${items.map(p => `<td style="color:var(--brown);font-weight:600">NT$ ${p.price.toLocaleString()}</td>`).join('')}</tr>`,
        ...specKeys.map(k => `<tr><th>${esc(k)}</th>${items.map(p => `<td>${esc((p.specs && p.specs[k]) || '—')}</td>`).join('')}</tr>`)
      ];

      document.getElementById('compare-table-wrap').innerHTML = `<table class="compare-table">${rows.join('')}</table>`;
      backdrop.classList.add('open');
    };

    document.getElementById('close-compare-modal').onclick = () => backdrop.classList.remove('open');
    backdrop.onclick = e => { if (e.target === backdrop) backdrop.classList.remove('open'); };
  }

  /* =========================================================
     5. 商品詳情頁 (product.html)：專屬音色試聽 ＋ 推薦周邊加購
     ========================================================= */
  if (location.pathname.includes('product.html') && typeof qs === 'function') {
    const pid = Number(qs('id'));
    if (pid && typeof api === 'function') {
      api('/api/products/' + pid).then(async p => {
        const actionsEl = document.querySelector('.product-main .actions');
        if (actionsEl && ['electric', 'acoustic', 'amps', 'keyboard'].includes(p.category)) {
          const box = document.createElement('div');
          box.className = 'pdp-tone-box';
          const btns = p.category === 'acoustic'
            ? `<button type="button" class="tone-btn" data-pdp-mode="acoustic">Acoustic 木吉他原聲試聽</button>`
            : p.category === 'keyboard'
            ? `<button type="button" class="tone-btn" data-pdp-mode="piano">Grand Piano 鋼琴音色試聽</button>`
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

          box.querySelectorAll('[data-pdp-mode]').forEach(b => {
            b.addEventListener('click', () => {
              box.querySelectorAll('[data-pdp-mode]').forEach(x => x.classList.remove('active'));
              b.classList.add('active');
              playTonePreview(b.dataset.pdpMode, document.getElementById('pdp-tone-status'), document.getElementById('pdp-wave'));
            });
          });
        }

        const panelEl = document.getElementById('panel');
        if (panelEl) {
          const accessories = (await api('/api/products?category=accessory')).filter(x => x.id !== p.id && x.stock > 0).slice(0, 3);
          if (accessories.length) {
            const rig = document.createElement('section');
            rig.className = 'pdp-rig-section';
            rig.innerHTML = `
              <div class="section-title editorial-title" style="margin-bottom:12px;padding-bottom:12px">
                <h3 style="font-size:22px">Complete Your Rig <span>推薦周邊搭配加購</span></h3>
              </div>
              <div class="pdp-rig-grid">
                ${accessories.map(acc => `
                  <div class="pdp-rig-card">
                    <div>
                      <small style="color:var(--brown);letter-spacing:.08em;text-transform:uppercase">${esc(acc.brand)}</small>
                      <div style="margin-top:4px"><a href="product.html?id=${acc.id}"><strong>${esc(acc.name)}</strong></a></div>
                    </div>
                    <div class="pdp-rig-foot">
                      <span style="font-size:14px;color:var(--brown-dark)">NT$ ${acc.price.toLocaleString()}</span>
                      <button type="button" class="btn btn-outline btn-sm" data-quick-add="${acc.id}">＋ 加購</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `;
            panelEl.insertAdjacentElement('afterend', rig);

            rig.querySelectorAll('[data-quick-add]').forEach(btn => {
              btn.addEventListener('click', () => {
                const accId = Number(btn.dataset.quickAdd);
                if (typeof Cart !== 'undefined') {
                  Cart.add(accId, 1);
                  if (typeof toast === 'function') toast('已將推薦配件加入購物車');
                }
              });
            });
          }
        }
      }).catch(() => {});
    }
  }
})();
