/*
 * Rainy Talk — 画面の組み立てと操作
 * 画面：1 Now raining / 2 Counter / 3 Rain stopped / 4 Library
 * キー：1〜4 画面ジャンプ, R 雨を止める, S 晴れの日, 0 リセット, H ヒント表示, F11 全画面(main.js)
 */
(function () {
  const D = window.RT_DATA;
  const G = window.RT_GFX;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const state = { view: 1, chat: [] };
  const todayRain = D.today.rain;
  const rainOf = (day) => (day.rain === 'today' ? todayRain : day.rain);

  /* ================= 1. Now raining ================= */
  function renderPlayer() {
    const me = D.me, p = D.partner, l = D.latest;
    $('#view-1').innerHTML = `
      <div class="player">
        <div class="player-head">
          <div class="ph-main dot">${esc(me.city)} ${esc(me.temp)} ${esc(me.weather)}</div>
          <div class="ph-sub dot">⇄ ${esc(p.city)} ${esc(p.temp)} ${esc(p.weather)} · ${esc(p.time)}</div>
        </div>
        <div class="player-deck">
          <i class="screw s1"></i><i class="screw s2"></i><i class="screw s3"></i><i class="screw s4"></i>
          ${G.discHTML('big spinning', `<div class="rec"><span class="rec-dot"></span>${esc(D.ui.rec)}</div>`)}
        </div>
        <div class="player-graph">
          ${G.graphSVG(D.series)}
          <div class="legend dot"><span class="lg me">${esc(me.city)}</span><span class="lg partner">${esc(p.city)}</span></div>
        </div>
      </div>
      <div class="latest card-cream" data-go="2">
        <div class="latest-text">
          <div class="label dot">${esc(l.city)} · ${esc(l.time)}</div>
          <p>${esc(l.text)}</p>
          <span class="latest-icon">${G.ICONS.umbrella}</span>
        </div>
        <div class="photo latest-photo" style='${G.photoStyle(l.photo)}'></div>
      </div>`;
  }

  /* ================= 2. Counter（チャット） ================= */
  function msgHTML(m) {
    const city = m.from === 'me' ? D.me.city : D.partner.city;
    let body;
    if (m.photo) body = `<div class="photo chat-photo" style='${G.photoStyle(m.photo)}'></div>`;
    else if (m.stamp) body = `<div class="bubble stamp">${G.ICONS[m.stamp] || ''}</div>`;
    else body = `<div class="bubble">${esc(m.text)}</div>`;
    return `<div class="msg ${m.from}"><div class="label dot">${esc(city)} · ${esc(m.time)}</div>${body}</div>`;
  }

  function renderChat() {
    const me = D.me, p = D.partner;
    $('#view-2').innerHTML = `
      <div class="chat-head">
        <div>
          <div class="ch-main dot">${esc(me.city)} ${esc(me.temp)}</div>
          <div class="ch-sub dot">⇄ ${esc(p.city)} ${esc(p.temp)}</div>
        </div>
        <div class="ch-time">
          <div class="dot ch-clock">${esc(me.time)}</div>
          <div class="dot ch-clock2">${esc(p.city)} ${esc(p.time)}</div>
        </div>
      </div>
      <div class="chat-log" id="chat-log"></div>
      <div class="chat-tools">
        <div class="quick hscroll">${D.quickReplies.map((q, i) => `<button class="chip" data-quick="${i}">${esc(q)}</button>`).join('')}</div>
        <div class="stamps">${D.stamps.map((s) => `<button class="stamp-btn" data-stamp="${esc(s.id)}" title="${esc(s.label)}">${G.ICONS[s.id] || ''}</button>`).join('')}</div>
      </div>`;
    renderChatLog();
  }

  function renderChatLog() {
    const log = $('#chat-log');
    if (!log) return;
    log.innerHTML = state.chat.map(msgHTML).join('');
    log.scrollTop = log.scrollHeight;
  }

  function addMine(msg) {
    state.chat.push(Object.assign({ from: 'me', time: D.me.time }, msg));
    renderChatLog();
  }

  /* ================= 3. Rain stopped ================= */
  function chatStats() {
    const msgs = state.chat.length;
    const photos = state.chat.filter((m) => m.photo).length;
    return `${D.today.duration} · ${msgs} ${D.ui.msgUnit} · ${photos} ${D.ui.photoUnit}`;
  }

  function renderStopped() {
    $('#view-3').innerHTML = `
      <h1 class="big-title">${esc(D.ui.rainStopped)}</h1>
      <div class="stash">
        ${G.discHTML('stash-disc')}
        <div class="jacket jacket-large">
          <div class="jacket-art">${G.jacketSVG(todayRain, D.today.date + D.partner.city, { rows: 24 })}</div>
          <div class="jacket-title dot">${esc(D.today.date)} ${esc(D.me.city)} ⇄ ${esc(D.partner.city)}</div>
          <div class="jacket-meta dot" id="stats">${esc(chatStats())}</div>
        </div>
      </div>
      <div class="detour card-cream">
        <p>${esc(D.detour.text)}</p>
        <div class="photo detour-photo" style='${G.photoStyle(D.detour.photo)}'></div>
      </div>`;
  }

  /* ================= 4. Library ================= */
  function renderLibrary() {
    $('#view-4').innerHTML = `
      <div class="lib-scroll">
        <h1 class="lib-title dot">${esc(D.ui.libraryTitle)}</h1>
        <div class="lib-grid-wrap"><div class="lib-grid">
          ${D.library.map((d) => `
            <div class="jacket sleeve">
              <div class="sleeve-flap"></div>
              <div class="jacket-art">${G.jacketSVG(rainOf(d), d.date + d.b, { rows: 16 })}</div>
              <div class="sleeve-date dot">${esc(d.date)}</div>
              <div class="sleeve-cities dot">${esc(d.a)} ⇄ ${esc(d.b)}</div>
            </div>`).join('')}
        </div></div>
        <h2 class="lib-h">${esc(D.ui.rainingNow)}</h2>
        <div class="hscroll now-row">
          ${D.rainingNow.map((r) => `
            <div class="now-card">
              ${G.discHTML('tiny spinning')}
              <div><div class="dot now-city">${esc(r.city)}</div><div class="dot now-temp">${esc(r.temp)} ${esc(r.weather)}</div></div>
            </div>`).join('')}
        </div>
        <h2 class="lib-h">${esc(D.ui.regulars)}</h2>
        <div class="hscroll reg-row">
          ${D.regulars.map((r) => `<span class="reg-chip"><span class="dot">${esc(r.city)}</span> ×<span class="dot">${esc(r.count)}</span></span>`).join('')}
        </div>
      </div>`;
  }

  /* ================= ミニプレーヤー ================= */
  function renderMini() {
    const mini = $('#mini');
    const v = state.view;
    let mainText, subText, level, spinning;
    if (v === 3) {
      mainText = D.ui.saved; subText = `${D.today.date} ${D.me.city} ⇄ ${D.partner.city}`; level = 1; spinning = false;
    } else if (v === 4) {
      mainText = D.ui.closed; subText = ''; level = 0; spinning = false;
    } else {
      mainText = `${D.me.city} ${D.me.temp}`; subText = `⇄ ${D.partner.city} ${D.partner.temp}`; level = D.today.meterLevel; spinning = true;
    }
    let meter = '';
    for (let i = 0; i < 5; i++) meter += `<i class="${i < level ? 'on' : ''}"></i>`;
    mini.className = `mini-${v}`;
    mini.innerHTML = `
      ${G.discHTML('mini-disc ' + (spinning ? 'spinning' : ''))}
      <div class="mini-text">
        <div class="mini-main dot">${esc(mainText)}</div>
        ${subText ? `<div class="mini-sub dot">${esc(subText)}</div>` : ''}
      </div>
      <div class="meter">${meter}</div>`;
  }

  /* ================= 画面切り替え ================= */
  function show(n) {
    state.view = n;
    document.querySelectorAll('.view').forEach((el) => el.classList.toggle('active', el.id === 'view-' + n));
    $('#screen').dataset.view = n;
    if (n === 2) renderChatLog();
    if (n === 3) {
      renderStopped();                 // 毎回作り直す → アニメーションは入るたびに1回だけ再生
    }
    renderMini();
  }

  function reset() {
    state.chat = D.chat.map((m) => Object.assign({}, m));
    renderPlayer();
    renderChat();
    renderLibrary();
    show(1);
  }

  /* ================= 入力 ================= */
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick]');
    if (q) return addMine({ text: D.quickReplies[+q.dataset.quick] });
    const s = e.target.closest('[data-stamp]');
    if (s) return addMine({ stamp: s.dataset.stamp });
    if (e.target.closest('#mini')) return show(1);
    const go = e.target.closest('[data-go]');
    if (go) return show(+go.dataset.go);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') show(+k);
    else if (k === 'r') show(3);
    else if (k === 's') show(4);
    else if (k === '0') reset();
    else if (k === 'h') $('#keyhint').classList.toggle('hidden');
  });

  // ボタンを押してもフォーカスで列がスクロールしないようにする
  document.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });

  // 横スクロール列はマウスホイールでも横に動かす
  document.addEventListener('wheel', (e) => {
    const row = e.target.closest('.hscroll');
    if (row && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      row.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  /* ================= 表示サイズの調整 =================
   * PC：スマホ型の枠をウィンドウに合わせて拡大縮小
   * スマホ（幅 600px 以下）：枠なしで端末いっぱいに表示（幅に合わせて拡大縮小、高さは端末に合わせる）
   */
  function fit() {
    const phone = $('#phone');
    const W = window.innerWidth, H = window.innerHeight;
    const mobile = W <= 600;
    document.body.classList.toggle('mobile', mobile);
    if (mobile) {
      let scale = W / 390, h = H / scale, x = 0;
      if (h < 600) { scale = H / 600; h = 600; x = (W - 390 * scale) / 2; }   // 横向きなど
      const cs = getComputedStyle(document.documentElement);
      phone.style.setProperty('--h', h + 'px');
      phone.style.setProperty('--x', x + 'px');
      phone.style.setProperty('--safe-top', (parseFloat(cs.getPropertyValue('--sat')) || 0) / scale + 'px');
      phone.style.setProperty('--safe-bottom', (parseFloat(cs.getPropertyValue('--sab')) || 0) / scale + 'px');
      phone.style.transform = `scale(${scale})`;
      document.body.classList.toggle('short', h < 780);
    } else {
      phone.style.removeProperty('--h');
      document.body.classList.remove('short');
      const w = phone.offsetWidth, h = phone.offsetHeight;
      phone.style.transform = `scale(${Math.min((H - 32) / h, (W - 32) / w)})`;
    }
  }
  window.addEventListener('resize', fit);

  /* ================= スマホ用：左右スワイプで画面を切り替え =================
   * 左へスワイプ：1 → 2 → 3（雨がやむ演出）→ 4 ／ 右へスワイプ：戻る
   * 1 の画面で右へスワイプ：最初の状態にリセット
   */
  let touch = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    touch = e.touches.length === 1 && !e.target.closest('.hscroll') ? { x: t.clientX, y: t.clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (dx < 0 && state.view < 4) show(state.view + 1);
    else if (dx > 0 && state.view > 1) show(state.view - 1);
    else if (dx > 0 && state.view === 1) reset();
  }, { passive: true });

  /* ================= 初期化 ================= */
  document.title = D.ui.appName;
  $('#sb-time').textContent = D.me.time;
  $('#keyhint').textContent = D.ui.keyHint;
  $('#screen').style.setProperty('--rain-window', `url(${G.rainWindowTexture(390, 844)})`);
  reset();
  fit();
})();
