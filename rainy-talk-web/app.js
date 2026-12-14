/*
 * Rainy Talk — 画面の組み立てと操作（素の JS）
 * 画面：1 home / 2 counter / 3 rain stopped / 4 library
 * キー：1〜4 画面ジャンプ ／ R 雨を止める ／ 0 リセット
 */
(function () {
  'use strict';
  const D = window.RT;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAVY = '#1B1F33', CREAM = '#F3EEE4', AMBER = '#E8A951', BLUE = '#8FB8C9';

  /* ================= 状態 ================= */
  const state = {};
  function initState() {
    state.view = 1;
    state.tab = 'now';
    state.stopped = false;          // 自分の雨が止んだか（rain stopped 以降）
    state.posted = false;           // 投稿ボタンを押したか
    state.chat = D.chat.map((m) => Object.assign({}, m)).concat([{ note: D.ui.lighter }]);
    state.disk = null;              // library で開いているディスク
    state.umbrellas = {};           // 傘の反応（投稿ごとのオン／オフ）
  }

  /* ================= 便利関数 ================= */
  const cityName = (id) => (D.cities[id] ? D.cities[id].name : id.toUpperCase());
  const rainOf = (r) => (r === 'today' ? D.today.rain : r);

  // 現地時刻（UTC と時差から計算）
  function localTime(id) {
    const off = D.cities[id] ? D.cities[id].utc : 0;
    const m = (((D.now.utcHour + off) * 60 + D.now.utcMin) % 1440 + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }
  function timeLabel(id) {
    const same = D.cities[id] && D.cities[id].utc === D.cities[D.me.city].utc;
    return same ? localTime(id) : `${localTime(id)} ${D.ui.there}`;
  }

  // 文字列から決まる乱数（同じディスクなら毎回同じ柄）
  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return () => {
      h += 0x6D2B79F5; let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 写真：画像があれば表示、なければ紺〜青の仮画像
  function photo(file, cls) {
    const ph = 'linear-gradient(160deg, #1B1F33 0%, #2E3F63 50%, #6F98AE 100%)';
    const bg = file ? `url('assets/photos/${encodeURI(file)}'), ${ph}` : ph;
    return `<div class="photo ${cls || ''}" style="background-image:${bg}"></div>`;
  }

  /* ================= SVG：フロッピーディスク =================
   * rain：雨の強さの配列 → ラベルのドット柄
   * opts.spin：中の円盤が回る ／ opts.lines：ラベルに印刷する文字（大きいディスク用）
   */
  let uid = 0;
  function dots(rain, seed, x0, y0, w, h, rows, r) {
    const rnd = seeded(seed);
    const cols = rain.length, sx = w / cols, sy = h / rows;
    let s = '';
    for (let c = 0; c < cols; c++) {
      const v = Math.max(0, Math.min(1, rain[c]));
      for (let k = 0; k < rows; k++) {
        if (rnd() > v * 0.92 + 0.03) continue;
        const col = rnd() < 0.34 ? AMBER : NAVY;
        s += `<circle cx="${(x0 + sx * (c + 0.5)).toFixed(2)}" cy="${(y0 + sy * (k + 0.5)).toFixed(2)}" r="${r}" fill="${col}"/>`;
      }
    }
    return s;
  }

  function floppy(rain, seed, opts) {
    opts = opts || {};
    const id = 'w' + (++uid);
    let spokes = '';
    for (let a = 0; a < 360; a += 30) {
      const rad = a * Math.PI / 180;
      spokes += `<line x1="${50 + Math.cos(rad) * 14}" y1="${56 + Math.sin(rad) * 14}" x2="${50 + Math.cos(rad) * 44}" y2="${56 + Math.sin(rad) * 44}" stroke="#4B526F" stroke-width="${a % 90 ? 1.6 : 3.2}"/>`;
    }
    let label;
    if (opts.lines) {
      label = opts.lines.map((t, i) => `<text x="50" y="${53.5 + i * 7}" text-anchor="middle" font-size="5.4" font-weight="700" fill="${NAVY}">${esc(t)}</text>`).join('') +
        dots(rainOf(rain), seed, 18, 64, 64, 26, 5, 1.25);
    } else {
      label = dots(rainOf(rain), seed, 17, 48, 66, 42, 6, 1.55);
    }
    return `<svg class="floppy ${opts.spin ? 'spinning' : ''}" viewBox="0 0 100 100" aria-hidden="true">
      <defs><clipPath id="${id}"><rect x="56" y="8" width="11" height="24" rx="1.5"/></clipPath></defs>
      <path d="M8 3H87L97 13V92Q97 97 92 97H8Q3 97 3 92V8Q3 3 8 3Z" fill="#E3DAC7"/>
      <rect x="27" y="3" width="48" height="33" rx="2.5" fill="#B4B5B8"/>
      <rect x="56" y="8" width="11" height="24" rx="1.5" fill="${NAVY}"/>
      <g clip-path="url(#${id})"><g class="platter">${spokes}</g></g>
      <rect x="33" y="27" width="9" height="4" rx="1" fill="#6E7078"/>
      <rect x="13" y="43" width="74" height="51" rx="2.5" fill="${CREAM}"/>
      ${label}
      <rect x="6" y="88" width="4.5" height="4.5" rx="0.8" fill="${NAVY}"/>
      <rect x="89.5" y="88" width="4.5" height="4.5" rx="0.8" fill="${NAVY}"/>
    </svg>`;
  }

  // ユーザーのアイコン＝その人の今日のディスク（雨の中なら回転＋琥珀の live 点）
  function avatar(p, seed) {
    return `<div class="avatar">${floppy(p.rain, seed, { spin: p.live })}${p.live ? '<span class="live" title="live"></span>' : ''}</div>`;
  }

  /* ================= アイコン（線画） ================= */
  const ICON = {
    umbrella: '<svg viewBox="0 0 24 24"><path d="M3 12a9 8 0 0 1 18 0c-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0-1.5-1.2-3-1.2-4.5 0C6 10.8 4.5 10.8 3 12z" fill="currentColor"/><path d="M12 12v7a2 2 0 0 1-4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 4V2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    rain: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11z" fill="currentColor"/></svg>',
    cloud: '<svg viewBox="0 0 24 24"><path d="M6.5 18h11a4.5 4.5 0 0 0 .4-9 6 6 0 0 0-11.5 1.6A3.8 3.8 0 0 0 6.5 18z" fill="currentColor"/></svg>',
    cup: '<svg viewBox="0 0 24 24"><path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="currentColor"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 7.5c0-1.5 1.5-1.5 1.5-3M12.5 7.5c0-1.5 1.5-1.5 1.5-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="currentColor"/><rect x="7" y="3" width="8" height="5" rx="1" fill="#E8A951"/><rect x="6.5" y="12" width="9" height="6" rx="1" fill="#E8A951"/></svg>'
  };

  /* ================= 1. home ================= */
  function timeBand() {
    // 24 個の点＝世界の 24 の時間帯（UTC−11〜+12）。昼の地域は明るく、夜は暗く。
    // 雨の都市がある時間帯は雨の青、自分の時間帯は琥珀＋「you」
    const rainOffs = new Set(D.rainingCities.map((c) => D.cities[c].utc));
    const myOff = D.cities[D.me.city].utc;
    let s = '';
    for (let off = -11; off <= 12; off++) {
      const h = ((D.now.utcHour + off) % 24 + 24) % 24;
      const day = h >= 6 && h < 18;
      let cls = day ? 'day' : 'night';
      if (rainOffs.has(off)) cls = 'rain';
      if (off === myOff) cls = 'me';
      s += `<i class="${cls}" title="UTC${off >= 0 ? '+' : ''}${off} · ${String(h).padStart(2, '0')}h"></i>`;
    }
    const pos = ((myOff + 11) + 0.5) / 24 * 100;
    return `<div class="band lcd">
      <div class="band-dots">${s}</div>
      <div class="band-foot"><span class="band-key">24h · <b>rain</b></span><span class="band-you" style="left:${pos}%">${esc(D.ui.you)}</span></div>
    </div>`;
  }

  function post(p, key) {
    const when = p.ago ? p.ago : timeLabel(p.city);
    const on = state.umbrellas[key] ? 'on' : '';
    return `<article class="post">
      ${avatar(p, key)}
      <div class="post-main">
        <h3>${esc(cityName(p.city))} · ${esc(p.temp)} · ${esc(p.weather)}</h3>
        <div class="post-time">${esc(when)}</div>
        <p>${esc(p.text)}</p>
        <div class="post-actions">
          <button class="react ${on}" data-umbrella="${esc(key)}" aria-label="umbrella">${ICON.umbrella}</button>
          ${p.live ? `<button class="tune" data-go="2">${esc(D.ui.tuneIn)}</button>` : ''}
        </div>
      </div>
      ${p.photo ? photo(p.photo, 'post-photo') : ''}
    </article>`;
  }

  function routeText() {
    return D.cloudRoute.filter((r) => !r.next).map((r) =>
      r.now ? `<b class="amber">${esc(D.cities[r.city].name.toLowerCase())} ${esc(r.time)}</b> now`
            : `${esc(D.cities[r.city].name.toLowerCase())} ${esc(r.time)}`).join(' → ');
  }

  function routeMap() {
    const n = D.cloudRoute.length;
    const x = (i) => 24 + i * (292 / (n - 1));
    let s = '';
    for (let i = 0; i < n - 1; i++) {
      const next = D.cloudRoute[i + 1].next;
      s += `<line x1="${x(i)}" y1="34" x2="${x(i + 1)}" y2="34" stroke="${next ? BLUE : AMBER}" stroke-width="4" stroke-linecap="round" ${next ? 'stroke-dasharray="1 8"' : ''}/>`;
    }
    D.cloudRoute.forEach((r, i) => {
      const col = r.now ? AMBER : r.next ? BLUE : CREAM;
      s += `<circle cx="${x(i)}" cy="34" r="${r.now ? 8 : 6}" fill="${col}" ${r.now ? `stroke="${NAVY}" stroke-width="3"` : ''}/>`;
      s += `<text x="${x(i)}" y="14" text-anchor="middle" class="rm-city" fill="${col}">${esc(D.cities[r.city].name.toLowerCase())}</text>`;
      s += `<text x="${x(i)}" y="62" text-anchor="middle" class="rm-time" fill="${r.next ? BLUE : CREAM}">${esc(r.time)}${r.now ? ' now' : ''}</text>`;
    });
    return `<div class="route lcd"><div class="route-title">${ICON.cloud}<span>${esc(D.ui.sameCloud)}</span></div>
      <svg viewBox="0 0 340 70">${s}</svg></div>`;
  }

  function renderHome() {
    const t = D.ui.tabs;
    let body = '';
    if (state.tab === 'now') {
      const list = (state.posted ? [D.myPost] : []).concat(D.posts.now);
      body = `<button class="cloud-card" data-tab="cloud">
          <div class="cc-title">${esc(D.ui.sameCloud)}</div>
          <div class="cc-route">${routeText()}</div>
        </button>` + list.map((p, i) => post(p, (p === D.myPost ? 'me' : 'now' + i))).join('');
    } else if (state.tab === 'cloud') {
      body = routeMap() + D.posts.cloud.map((p, i) => post(p, 'cloud' + i)).join('');
    } else {
      body = `<div class="reg-row">${D.regulars.map((r) => `<span class="chip">${esc(r.city)} ×${esc(r.count)}</span>`).join('')}</div>` +
        D.posts.regulars.map((p, i) => post(p, 'reg' + i)).join('');
    }
    $('#v1').innerHTML = `
      <div class="home-top">
        <div class="tabs">${['now', 'cloud', 'regulars'].map((k) =>
          `<button class="tab ${state.tab === k ? 'active' : ''}" data-tab="${k}">${esc(t[k])}</button>`).join('')}</div>
        <button class="lib-btn" data-go="4" aria-label="library">${floppy(D.today.rain, 'libicon')}</button>
      </div>
      ${timeBand()}
      <div class="feed" id="feed">${body}</div>
      <button class="fab" data-post aria-label="post">${ICON.save}</button>`;
  }

  /* ================= 2. counter ================= */
  function chatItem(m) {
    if (m.note) return `<div class="note">${esc(m.note)}</div>`;
    const city = m.from === 'me' ? D.me.city : D.partner.city;
    let body;
    if (m.photo) body = photo(m.photo, 'chat-photo');
    else if (m.stamp) body = `<div class="bubble stamp">${ICON[m.stamp]}</div>`;
    else body = `<div class="bubble">${esc(m.text)}</div>`;
    return `<div class="msg ${m.from}"><div class="msg-time">${esc(D.cities[city].name.toLowerCase())} ${esc(m.time)}</div>${body}</div>`;
  }

  function renderCounter() {
    const me = D.cities[D.me.city], pa = D.cities[D.partner.city];
    $('#v2').innerHTML = `
      <div class="counter-top">
        <button class="round back" data-go="1" aria-label="back">${ICON.back}</button>
        <div class="lcd counter-lcd">${esc(me.name)} ${esc(localTime(D.me.city))} ⇄ ${esc(pa.name)} ${esc(localTime(D.partner.city))}</div>
      </div>
      <div class="bars">
        <div class="bar-row"><span>${esc(me.name.toLowerCase())}</span><i class="bar me" style="width:${D.chatBars.me * 100}%"></i></div>
        <div class="bar-row"><span>${esc(pa.name.toLowerCase())}</span><i class="bar partner" style="width:${D.chatBars.partner * 100}%"></i></div>
      </div>
      <div class="chat" id="chat">${state.chat.map(chatItem).join('')}</div>
      <div class="replies">
        <div class="reply-row">
          <button class="pill" data-reply="0">${esc(D.quickReplies[0])}</button>
          <button class="pill" data-reply="1">${esc(D.quickReplies[1])}</button>
        </div>
        <button class="pill wide amber" data-reply="2">${esc(D.quickReplies[2])}</button>
        <div class="stamp-row">${D.stamps.map((s) => `<button class="round stamp-btn" data-stamp="${s}" aria-label="${s}">${ICON[s]}</button>`).join('')}</div>
      </div>`;
    const chat = $('#chat');
    chat.scrollTop = chat.scrollHeight;
  }

  function say(m) {
    state.chat.push(Object.assign({ from: 'me', time: localTime(D.me.city) }, m));
    renderCounter();
  }

  /* ================= 3. rain stopped ================= */
  function renderStopped() {
    const msgs = state.chat.filter((m) => !m.note).length;
    const lines = [`${D.today.date} ${D.cities[D.me.city].name} ⇄ ${D.cities[D.partner.city].name}`,
      `${D.today.duration} · ${msgs} ${D.ui.msg}`];
    $('#v3').innerHTML = `
      <h1 class="stopped-title">${esc(D.ui.stoppedTitle)}</h1>
      <div class="stash">
        <div class="stash-disk">${floppy(D.today.rain, 'today', { lines })}</div>
        <svg class="sleeve" viewBox="0 0 300 230" aria-hidden="true">
          <path fill-rule="evenodd" d="M10 0H128A22 22 0 0 0 172 0H290Q300 0 300 10V220Q300 230 290 230H10Q0 230 0 220V10Q0 0 10 0Z M57 37H243V166H57Z"/>
          <text x="150" y="204" text-anchor="middle">rainy talk · ${esc(D.today.date)}</text>
        </svg>
      </div>
      <div class="detour">
        ${photo(D.detour.photo, 'detour-photo')}
        <p>${esc(D.detour.text)}</p>
      </div>`;
  }

  /* ================= 4. library ================= */
  function lineSVG(vals, color) {
    const W = 120, H = 34, n = vals.length;
    const pts = vals.map((v, i) => `${(4 + i * (W - 8) / (n - 1)).toFixed(1)},${(H - 4 - v * (H - 8)).toFixed(1)}`);
    return `<svg class="rainline" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 5"/></svg>`;
  }

  function renderLibrary() {
    const me = D.cities[D.me.city];
    const sel = state.disk != null ? D.library[state.disk] : null;
    const sides = sel ? `
      <div class="sides">
        <div class="side">
          <div class="side-h">${esc(D.ui.sideA)} · ${esc(me.name.toLowerCase())}</div>
          <div class="side-sub">${esc(D.ui.rainLabel)}: ${esc(sel.a.desc)} · ${esc(sel.a.temp)}</div>
          ${lineSVG(sel.a.line, AMBER)}
          ${photo(sel.a.photo, 'side-photo')}
        </div>
        <div class="side b">
          <div class="side-h">${esc(D.ui.sideB)} · ${esc(cityName(sel.city).toLowerCase())}</div>
          <div class="side-sub">${esc(D.ui.rainLabel)}: ${esc(sel.b.desc)} · ${esc(sel.b.temp)}</div>
          ${lineSVG(sel.b.line, BLUE)}
          ${photo(sel.b.photo, 'side-photo')}
        </div>
      </div>` : `<div class="sides-hint">${esc(D.ui.tapHint)}</div>`;
    $('#v4').innerHTML = `
      <div class="lib-scroll" id="lib-scroll">
        <div class="lcd lib-lcd">${esc(D.ui.libraryTitle)}</div>
        <div class="disk-grid">${D.library.map((d, i) => {
          const live = d.rain === 'today' && !state.stopped;
          return `<button class="disk ${state.disk === i ? 'sel' : ''}" data-disk="${i}">
            <div class="avatar big">${floppy(d.rain, d.date + d.city, { spin: live })}${live ? '<span class="live"></span>' : ''}</div>
            <b>${esc(d.date)}</b><span>${esc(me.name)} ⇄ ${esc(cityName(d.city))}</span>
          </button>`;
        }).join('')}</div>
        ${sides}
        <div class="lib-regulars">
          <span class="lib-reg-h">${esc(D.ui.regulars)}</span>
          ${D.regulars.map((r) => `<span class="chip">${esc(r.city)} ×${esc(r.count)}</span>`).join('')}
        </div>
      </div>`;
  }

  /* ================= ミニプレーヤー ================= */
  function renderMini() {
    const live = !state.stopped;
    const leds = D.meter.map((row) => `<div>${row.map((on) => `<i class="${on && live ? 'on' : ''}"></i>`).join('')}</div>`).join('');
    $('#mini').innerHTML = `
      <svg class="mini-disc ${live ? 'spinning' : ''}" viewBox="0 0 40 40" aria-hidden="true">
        <g class="platter"><circle cx="20" cy="20" r="15" fill="none" stroke="${CREAM}" stroke-width="5.5"/>
        <circle cx="20" cy="5" r="1.6" fill="${NAVY}"/></g>
        <circle cx="20" cy="20" r="6.5" fill="${AMBER}"/>
      </svg>
      <div class="mini-text">
        <b>${esc(D.cities[D.me.city].name)} ${esc(D.me.temp)}</b>
        <b>⇄ ${esc(D.cities[D.partner.city].name)} ${esc(D.partner.temp)}</b>
      </div>
      <div class="leds">${leds}</div>`;
  }

  /* ================= 画面切り替え ================= */
  function show(n) {
    state.view = n;
    if (n === 3) state.stopped = true;
    else if (n === 1 || n === 2) state.stopped = false;
    for (let i = 1; i <= 4; i++) $('#v' + i).classList.toggle('active', i === n);
    $('#screen').dataset.view = n;
    if (n === 1) renderHome();
    if (n === 2) renderCounter();
    if (n === 3) renderStopped();   // 作り直すので、入るたびに演出が 1 回だけ再生される
    if (n === 4) renderLibrary();
    renderMini();
  }

  function reset() { initState(); show(1); }

  /* ================= 入力 ================= */
  document.addEventListener('click', (e) => {
    const el = (sel) => e.target.closest(sel);
    let t;
    if ((t = el('[data-tab]'))) { state.tab = t.dataset.tab; renderHome(); $('#feed').scrollTop = 0; return; }
    if ((t = el('[data-umbrella]'))) { const k = t.dataset.umbrella; state.umbrellas[k] = !state.umbrellas[k]; t.classList.toggle('on', state.umbrellas[k]); return; }
    if ((t = el('[data-reply]'))) return say({ text: D.quickReplies[+t.dataset.reply] });
    if ((t = el('[data-stamp]'))) return say({ stamp: t.dataset.stamp });
    if ((t = el('[data-disk]'))) {
      const i = +t.dataset.disk;
      state.disk = state.disk === i ? null : i;
      renderLibrary();
      if (state.disk != null) { const sc = $('#lib-scroll'); sc.scrollTop = sc.scrollHeight; }
      return;
    }
    if (el('[data-post]')) { state.posted = true; state.tab = 'now'; renderHome(); return; }
    if (el('#mini')) return show(2);
    if ((t = el('[data-go]'))) return show(+t.dataset.go);
  });

  // ボタンを押してもフォーカス枠やスクロールが出ないように
  document.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') show(+k);
    else if (k === 'r') show(3);
    else if (k === '0') reset();
  });

  /* ================= スマホ枠をウィンドウに合わせて拡大縮小 ================= */
  function fit() {
    const phone = $('#phone');
    const s = Math.min((innerHeight - 40) / phone.offsetHeight, (innerWidth - 40) / phone.offsetWidth);
    phone.style.transform = `scale(${s})`;
  }
  addEventListener('resize', fit);

  /* ================= 初期化 ================= */
  $('#sb-time').textContent = localTime(D.me.city);
  reset();
  fit();
})();
