/*
 * Rainy Talk — 描画まわり（ディスク・ジャケットのドット柄・雨グラフ・アイコン）
 * すべてローカルで生成（SVG / CSS / canvas）。外部リソースは使いません。
 */
(function () {
  const C = {
    navy: '#1B1F33', navy2: '#2A3150', cream: '#F3EEE4',
    amber: '#E8A951', amberLight: '#F0C987', blue: '#8FB8C9', blueDim: '#B9D2DC'
  };

  /* ---- 文字列から決まる乱数（同じ日付なら毎回同じ柄になる） ---- */
  function seeded(seedText) {
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6D2B79F5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- ジャケットのドット柄 ----
   * rain: 0〜1 の配列。列ごとの高さ＝その時間の雨の強さ。
   * 平均の強さで「粒の詰まり具合・大きさ・降ってくる粒の数」が変わるので、
   * 小雨はまばら、土砂降りはぎっしりになる。
   */
  function jacketSVG(rain, seedText, opts) {
    opts = opts || {};
    const cols = rain.length;
    const rows = opts.rows || 15;
    const cell = 10;
    const W = cols * cell, H = rows * cell;
    const rnd = seeded(seedText || 'rain');
    const mean = rain.reduce((a, b) => a + b, 0) / cols;
    const fill = Math.min(0.98, 0.18 + 0.85 * mean);       // 粒の詰まり具合
    const baseR = cell * (0.26 + 0.16 * mean);              // 粒の大きさ
    const dropChance = 0.02 + 0.22 * mean;                   // 上から降る粒
    let dots = '';

    for (let c = 0; c < cols; c++) {
      const v = Math.max(0, Math.min(1, rain[c]));
      const h = Math.max(1, Math.round(v * (rows - 2)));
      const cx = c * cell + cell / 2;
      for (let r = 0; r < rows; r++) {
        const cy = H - (r * cell + cell / 2);
        if (r < h) {
          if (rnd() > fill && r > 0) continue;
          const t = r / h;
          let col;
          if (t < 0.48) col = rnd() < 0.18 ? C.amberLight : C.amber;
          else if (t < 0.86) col = rnd() < 0.15 ? C.blue : C.navy;
          else col = rnd() < 0.5 ? C.blue : C.navy2;
          const rr = baseR * (0.85 + rnd() * 0.3);
          dots += `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${rr.toFixed(2)}" fill="${col}"/>`;
        } else if (r > h + 1 && rnd() < dropChance * (0.4 + v)) {
          const rr = baseR * (0.55 + rnd() * 0.25);
          dots += `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${rr.toFixed(2)}" fill="${C.blue}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`;
        }
      }
    }
    return `<svg class="pattern" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">${dots}</svg>`;
  }

  /* ---- フルプレーヤーの2都市の雨グラフ（ドットの曲線） ---- */
  function smooth(values, n) {
    // Catmull-Rom で間を補間してドットを並べる
    const out = [];
    const L = values.length;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * (L - 1);
      const k = Math.floor(x), t = x - k;
      const p0 = values[Math.max(0, k - 1)], p1 = values[k];
      const p2 = values[Math.min(L - 1, k + 1)], p3 = values[Math.min(L - 1, k + 2)];
      const t2 = t * t, t3 = t2 * t;
      out.push(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3));
    }
    return out;
  }

  function graphSVG(series) {
    const W = 300, H = 104, pad = 8, n = 46;
    let s = '';
    for (let i = 1; i < 4; i++) {
      const y = (H / 4) * i;
      s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="rgba(143,184,201,.12)" stroke-width="1"/>`;
    }
    for (let i = 1; i < 8; i++) {
      const x = (W / 8) * i;
      s += `<line y1="0" y2="${H}" x1="${x}" x2="${x}" stroke="rgba(143,184,201,.08)" stroke-width="1"/>`;
    }
    const draw = (vals, color, r) => {
      smooth(vals, n).forEach((v, i) => {
        const x = pad + (i / (n - 1)) * (W - pad * 2);
        const y = H - pad - Math.max(0, Math.min(1, v)) * (H - pad * 2);
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color}"/>`;
      });
    };
    draw(series.partner, C.blue, 2.3);
    draw(series.me, C.amber, 2.6);
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }

  /* ---- 四角いディスク（ケースの窓から丸い円盤が見える） ---- */
  function discHTML(cls, extra) {
    return `<div class="disc ${cls || ''}">
      <div class="disc-case">
        <div class="disc-groove"></div>
        <div class="disc-window"><div class="disc-platter"><div class="disc-hub"></div></div></div>
        <div class="disc-shutter"></div>
        <div class="disc-notch"></div>
        <div class="disc-gloss"></div>
        ${extra || ''}
      </div>
    </div>`;
  }

  /* ---- スタンプなどのアイコン（線画 SVG） ---- */
  const ICONS = {
    rain: `<svg viewBox="0 0 32 32"><path d="M9 17h14a5 5 0 0 0 0-10 7 7 0 0 0-13.3 1.6A4.3 4.3 0 0 0 9 17z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11 21l-1.5 4M16 21l-1.5 4M21 21l-1.5 4" stroke="#8FB8C9" stroke-width="2" stroke-linecap="round"/></svg>`,
    cloud: `<svg viewBox="0 0 32 32"><path d="M8 23h16a6 6 0 0 0 0-12 8 8 0 0 0-15.2 2A5 5 0 0 0 8 23z" fill="#8FB8C9" fill-opacity=".35" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    umbrella: `<svg viewBox="0 0 32 32"><path d="M4 15a12 10 0 0 1 24 0c-2-1.6-4-1.6-6 0-2-1.6-4-1.6-6 0-2-1.6-4-1.6-6 0-2-1.6-4-1.6-6 0z" fill="#E8A951" stroke="#E8A951" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 15v10a2.5 2.5 0 0 1-5 0" fill="none" stroke="#E8A951" stroke-width="2" stroke-linecap="round"/><path d="M16 5V3" stroke="#E8A951" stroke-width="2" stroke-linecap="round"/></svg>`,
    cup: `<svg viewBox="0 0 32 32"><path d="M6 12h16v7a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M22 14h2a3 3 0 0 1 0 6h-2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 9c0-2 2-2 2-4M16 9c0-2 2-2 2-4" fill="none" stroke="#E8A951" stroke-width="1.8" stroke-linecap="round"/></svg>`
  };

  /* ---- 背景用：雨の窓の質感（水滴と筋）を一度だけ生成 ---- */
  function rainWindowTexture(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    const rnd = seeded('window');
    // 流れ落ちた筋
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w, y = rnd() * h * 0.7, len = 60 + rnd() * 220;
      const grad = g.createLinearGradient(x, y, x, y + len);
      grad.addColorStop(0, 'rgba(190,215,230,0)');
      grad.addColorStop(1, 'rgba(190,215,230,0.22)');
      g.strokeStyle = grad;
      g.lineWidth = 1 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (rnd() - .5) * 8, y + len * .3, x + (rnd() - .5) * 8, y + len * .6, x + (rnd() - .5) * 6, y + len);
      g.stroke();
    }
    // 水滴
    for (let i = 0; i < 340; i++) {
      const x = rnd() * w, y = rnd() * h;
      const r = rnd() < 0.85 ? 0.8 + rnd() * 2.2 : 3 + rnd() * 4;
      const grad = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r);
      grad.addColorStop(0, 'rgba(230,240,248,0.55)');
      grad.addColorStop(0.6, 'rgba(160,195,215,0.18)');
      grad.addColorStop(1, 'rgba(160,195,215,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(x, y, r, r * (1 + rnd() * 0.3), 0, 0, Math.PI * 2);
      g.fill();
    }
    return cv.toDataURL('image/png');
  }

  /* ---- 写真：画像があれば表示、なければ紺〜青のグラデーション（仮画像） ---- */
  function photoStyle(file) {
    const fallback = 'radial-gradient(circle at 22% 70%, rgba(232,169,81,.35) 0 6%, transparent 14%),' +
      'radial-gradient(circle at 70% 62%, rgba(143,184,201,.45) 0 5%, transparent 13%),' +
      'radial-gradient(circle at 52% 80%, rgba(243,238,228,.22) 0 4%, transparent 10%),' +
      'linear-gradient(160deg, #1B1F33 0%, #2B3A5C 45%, #5F8BA3 100%)';
    if (!file) return `background-image:${fallback}`;
    // HTML 版：写真はファイル内に埋め込み済み（なければ仮画像）
    if (window.RT_PHOTOS) {
      const src = window.RT_PHOTOS[file];
      return src ? `background-image:url("${src}"),${fallback}` : `background-image:${fallback}`;
    }
    // url() が読めない場合はその層が描画されず、下のグラデーションが見える
    return `background-image:url("../assets/photos/${encodeURI(file)}"),${fallback}`;
  }

  window.RT_GFX = { jacketSVG, graphSVG, discHTML, ICONS, rainWindowTexture, photoStyle, seeded };
})();
