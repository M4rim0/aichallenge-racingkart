/*
 * Rainy Talk — ダミーデータ（文言・都市・数値はすべてここで差し替え可能）
 *
 * - 文字列を書き換えれば、画面の表示がそのまま変わります（日本語化もここで）。
 * - 写真は assets/photos/ に置いたファイル名を指定します。
 *   ファイルがない場合は、紺〜青のグラデーションの仮画像が表示されます。
 * - rain / series の配列は 0.0〜1.0 の「雨の強さ」。ジャケットのドット柄や
 *   グラフはこの配列から自動生成されます（強いほど粒がぎっしり）。
 *
 * 時刻の設定：東京 21:37 ／ シアトル 04:37（東京から −17 時間）
 *   チャットの時刻もこの関係に合わせてあります（東京 21:18 ＝ シアトル 04:18）。
 */
window.RT_DATA = {
  /* ---------- 画面共通の文言 ---------- */
  ui: {
    appName: "Rainy Talk",
    rec: "REC",
    rainStopped: "RAIN STOPPED",
    saved: "SAVED",
    closed: "CLOSED",
    rainingNow: "Raining now",
    regulars: "Regulars",
    libraryTitle: "23 RAINY DAYS · 14 CITIES",
    msgUnit: "MSG",
    photoUnit: "PHOTOS",
    // 発表者向けのキー操作ヒント（H キーで表示／非表示）
    keyHint: "1–4 画面　R 雨がやむ　S 晴れの日　0 リセット　F11 全画面　H ヒント"
  },

  /* ---------- 今日の雨（自分と相手） ---------- */
  me: {
    city: "TOKYO",
    temp: "13°C",
    weather: "LIGHT RAIN",
    time: "21:37"
  },
  partner: {
    city: "SEATTLE",
    cityLabel: "Seattle",
    temp: "9°C",
    weather: "DRIZZLE",
    time: "04:37"
  },
  today: {
    date: "12.14",
    duration: "1H 25M",          // 東京 20:12 〜 21:37
    meterLevel: 3,               // ミニプレーヤーの雨メーター（0〜5）
    // 今日のジャケットの柄（雨の強さの推移）
    rain: [0.2, 0.3, 0.45, 0.6, 0.72, 0.58, 0.42, 0.35, 0.45, 0.62, 0.78, 0.86,
           0.72, 0.52, 0.38, 0.32, 0.42, 0.56, 0.66, 0.52, 0.36, 0.26, 0.2, 0.15]
  },

  /* ---------- フルプレーヤーの2都市の雨グラフ ---------- */
  series: {
    me:      [0.30, 0.38, 0.52, 0.70, 0.84, 0.72, 0.55, 0.42, 0.38, 0.46, 0.62, 0.80, 0.74, 0.56, 0.44, 0.40],
    partner: [0.16, 0.18, 0.22, 0.26, 0.24, 0.20, 0.18, 0.20, 0.26, 0.32, 0.36, 0.30, 0.24, 0.20, 0.22, 0.24]
  },

  /* ---------- 相手の最新の一言（フルプレーヤー下のカード） ---------- */
  latest: {
    city: "SEATTLE",
    time: "04:37",
    text: "Listening to the rain on the skylight while brewing coffee.",
    photo: "seattle-skylight.jpg"
  },

  /* ---------- チャット ----------
   * from: "partner"（相手・左・クリーム） / "me"（自分・右・琥珀）
   * time はそれぞれの都市の現地時刻。
   * photo を指定すると写真メッセージ、stamp を指定するとスタンプになります。
   * 初期状態は 12 件（うち写真 3 枚）→ RAIN STOPPED の「12 MSG · 3 PHOTOS」と一致。
   */
  chat: [
    { from: "partner", time: "03:14", text: "Is anyone else up? It's drizzling here." },
    { from: "me",      time: "20:15", text: "Hi from Tokyo! Light rain here too." },
    { from: "partner", time: "03:22", photo: "seattle-window.jpg" },
    { from: "me",      time: "20:31", photo: "tokyo-street.jpg" },
    { from: "partner", time: "03:48", text: "Your street looks like a movie set." },
    { from: "me",      time: "20:52", stamp: "umbrella" },
    { from: "partner", time: "04:18", text: "It just started pouring here. Is it raining over there too?" },
    { from: "me",      time: "21:19", text: "Yeah, gentle drizzle. Can't sleep, so watching the street." },
    { from: "partner", time: "04:20", photo: "seattle-bus.jpg" },
    { from: "me",      time: "21:21", text: "The city feels so peaceful when everything is damp." },
    { from: "partner", time: "04:33", stamp: "cup" },
    { from: "partner", time: "04:37", text: "Listening to the rain on the skylight while brewing coffee." }
  ],

  // チャット下の定型文ボタン
  quickReplies: ["Heavy here", "Warm tea", "Safe travels", "Listening", "Same here", "Good night"],

  // スタンプ（アイコンは app.js 内の SVG。順番とラベルだけ変更可）
  stamps: [
    { id: "rain",     label: "Rain" },
    { id: "cloud",    label: "Cloud" },
    { id: "umbrella", label: "Umbrella" },
    { id: "cup",      label: "Cup" }
  ],

  /* ---------- 寄り道カード（RAIN STOPPED 画面） ---------- */
  detour: {
    text: "Seattle's pick: a small coffee shop with a window seat · 3 min",
    photo: "coffee-shop.jpg"
  },

  /* ---------- ライブラリ（晴れの日） ----------
   * rain 配列の形と平均値で、ジャケットの柄がはっきり変わります。
   */
  library: [
    { date: "12.14", a: "TOKYO", b: "SEATTLE", rain: "today" }, // 今日の雨（today.rain を使う）
    { date: "12.03", a: "TOKYO", b: "SEATTLE",            // 霧雨：まばら
      rain: [0.14, 0.18, 0.2, 0.24, 0.2, 0.28, 0.24, 0.18, 0.14, 0.2, 0.24, 0.3, 0.34, 0.3, 0.24, 0.2, 0.18, 0.24, 0.28, 0.24, 0.18, 0.14, 0.18, 0.14] },
    { date: "11.28", a: "TOKYO", b: "LONDON",             // 本降り：ぎっしり
      rain: [0.62, 0.72, 0.8, 0.86, 0.9, 0.96, 0.9, 0.86, 0.92, 1, 0.96, 0.9, 0.86, 0.8, 0.86, 0.92, 0.96, 1, 0.96, 0.9, 0.86, 0.8, 0.76, 0.7] },
    { date: "11.21", a: "TOKYO", b: "TAIPEI",             // にわか雨：とがった山
      rain: [0.08, 0.12, 0.9, 0.96, 0.2, 0.08, 0.12, 0.8, 1, 0.3, 0.08, 0.08, 0.18, 0.86, 0.92, 0.24, 0.08, 0.12, 0.7, 0.96, 0.4, 0.12, 0.08, 0.08] },
    { date: "11.09", a: "TOKYO", b: "BERGEN",             // だんだん強く
      rain: [0.12, 0.16, 0.2, 0.26, 0.3, 0.36, 0.42, 0.48, 0.54, 0.6, 0.66, 0.72, 0.78, 0.84, 0.88, 0.9, 0.94, 0.96, 1, 1, 0.96, 0.92, 0.88, 0.84] },
    { date: "10.30", a: "TOKYO", b: "SEATTLE",            // だんだん弱く
      rain: [0.9, 0.86, 0.8, 0.82, 0.74, 0.68, 0.7, 0.6, 0.54, 0.5, 0.44, 0.46, 0.38, 0.32, 0.3, 0.26, 0.22, 0.24, 0.18, 0.16, 0.14, 0.12, 0.1, 0.08] },
    { date: "10.17", a: "TOKYO", b: "MUMBAI",             // 土砂降り
      rain: [0.94, 1, 1, 0.96, 1, 1, 0.98, 1, 1, 1, 0.96, 1, 1, 0.98, 1, 1, 1, 0.96, 1, 1, 0.98, 1, 1, 0.96] },
    { date: "10.02", a: "TOKYO", b: "VANCOUVER",          // 真ん中だけ強い
      rain: [0.08, 0.1, 0.12, 0.16, 0.22, 0.3, 0.42, 0.56, 0.7, 0.82, 0.92, 0.98, 0.96, 0.88, 0.76, 0.6, 0.46, 0.34, 0.24, 0.16, 0.12, 0.1, 0.08, 0.06] },
    { date: "09.24", a: "TOKYO", b: "LONDON",             // ふた山の小雨
      rain: [0.3, 0.42, 0.5, 0.44, 0.32, 0.22, 0.16, 0.14, 0.18, 0.26, 0.4, 0.5, 0.42, 0.3, 0.2, 0.14, 0.12, 0.16, 0.24, 0.36, 0.46, 0.4, 0.3, 0.22] },
    { date: "09.11", a: "TOKYO", b: "SEATTLE",            // 波のような雨
      rain: [0.5, 0.7, 0.4, 0.6, 0.8, 0.5, 0.3, 0.6, 0.9, 0.6, 0.3, 0.5, 0.8, 0.6, 0.4, 0.7, 0.9, 0.5, 0.3, 0.5, 0.7, 0.4, 0.3, 0.5] }
  ],

  // 「Raining now」：いま雨が降っている他の人のディスク
  rainingNow: [
    { city: "LONDON",   temp: "11°C", weather: "RAIN" },
    { city: "PORTLAND", temp: "8°C",  weather: "DRIZZLE" },
    { city: "TAIPEI",   temp: "18°C", weather: "SHOWERS" },
    { city: "BERGEN",   temp: "6°C",  weather: "HEAVY RAIN" },
    { city: "HANOI",    temp: "21°C", weather: "DRIZZLE" }
  ],

  // 「Regulars」：よく一緒に雨宿りする都市
  regulars: [
    { city: "Seattle", count: 3 },
    { city: "London",  count: 2 }
  ]
};
