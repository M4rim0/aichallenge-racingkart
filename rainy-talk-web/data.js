/*
 * Rainy Talk — ダミーデータ（投稿・チャット・ディスク・都市・雨のデータはすべてここ）
 *
 * ・文言を書き換えれば、そのまま画面に反映されます（日本語化もここで）。
 * ・rain / line の配列は 0.0〜1.0 の「雨の強さ」。ディスクのラベルのドット柄や
 *   雨の線グラフは、この配列から自動で描かれます（強い日ほど点がぎっしり）。
 * ・photo は assets/photos/ に置いた画像のファイル名。なければ仮画像（紺〜青）になります。
 *
 * 時刻：いまは「東京 12月14日 21:37」＝ 世界標準時（UTC）12:37。
 *   各都市の現地時刻は cities の utc（時差）から自動で計算します。
 *   例）シアトル UTC−8 → 04:37 ／ ポルト UTC+0 → 12:37 ／ ベルゲン UTC+1 → 13:37
 */
window.RT = {
  now: { utcHour: 12, utcMin: 37 },

  /* ---------- 都市（時差は 12 月の値） ---------- */
  cities: {
    tokyo:    { name: "TOKYO",    utc: 9 },
    osaka:    { name: "OSAKA",    utc: 9 },
    fukuoka:  { name: "FUKUOKA",  utc: 9 },
    sendai:   { name: "SENDAI",   utc: 9 },
    seoul:    { name: "SEOUL",    utc: 9 },
    taipei:   { name: "TAIPEI",   utc: 8 },
    berlin:   { name: "BERLIN",   utc: 1 },
    paris:    { name: "PARIS",    utc: 1 },
    bergen:   { name: "BERGEN",   utc: 1 },
    london:   { name: "LONDON",   utc: 0 },
    porto:    { name: "PORTO",    utc: 0 },
    seattle:  { name: "SEATTLE",  utc: -8 },
    portland: { name: "PORTLAND", utc: -8 }
  },

  /* ---------- 自分と、いま話している相手 ---------- */
  me:      { city: "tokyo",   temp: "13°C", weather: "LIGHT RAIN" },
  partner: { city: "seattle", temp: "9°C",  weather: "DRIZZLE" },

  /* ---------- 画面の文言 ---------- */
  ui: {
    tabs: { now: "raining now", cloud: "same cloud", regulars: "regulars" },
    you: "you",
    there: "there",            // 「12:37 there」の there
    tuneIn: "tune.in",
    sameCloud: "same cloud",
    stoppedTitle: "rain stopped. your disk is ready.",
    libraryTitle: "23 rainy days · 14 cities",
    regulars: "regulars",
    sideA: "side.a",
    sideB: "side.b",
    rainLabel: "rain",
    tapHint: "tap a disk to open side.a / side.b",
    lighter: "seattle's rain is getting lighter",
    msg: "MSG"
  },

  /* ---------- ミニプレーヤーの LED（2 段 × 8 個、1＝点灯） ---------- */
  meter: [
    [1, 1, 0, 1, 1, 1, 0, 0],
    [1, 1, 1, 1, 0, 1, 1, 0]
  ],

  /* ---------- 24 時間の帯：いま雨が降っている都市 ---------- */
  rainingCities: ["seattle", "portland", "london", "porto", "bergen", "taipei", "osaka", "tokyo"],

  /* ---------- 雨雲のルート（same cloud） ---------- */
  cloudRoute: [
    { city: "fukuoka", time: "18:10" },
    { city: "osaka",   time: "19:40" },
    { city: "tokyo",   time: "21:30", now: true },
    { city: "sendai",  time: "~23:10", next: true }
  ],

  /* ---------- タイムラインの投稿 ----------
   * live: true … いま雨の中（ディスクが回る・琥珀の点・tune.in ボタン）
   * ago を書くと現地時刻の代わりにその文言を表示（same cloud 用）
   * rain はその人の今日のディスクの柄
   */
  posts: {
    now: [
      { city: "seattle", temp: "9°C",  weather: "DRIZZLE", live: true,
        text: "can't sleep. drizzle on the skylight, kettle's on.", photo: "seattle-street.jpg",
        rain: [0.2, 0.3, 0.3, 0.4, 0.5, 0.4, 0.3, 0.3, 0.4, 0.5, 0.4, 0.3, 0.2, 0.3, 0.3, 0.2] },
      { city: "porto",   temp: "5°C",  weather: "RAIN", live: true,
        text: "just grabbed coffee, rain won't stop",
        rain: [0.6, 0.7, 0.8, 0.7, 0.9, 0.8, 0.7, 0.8, 0.9, 1, 0.8, 0.7, 0.8, 0.9, 0.7, 0.6] },
      { city: "osaka",   temp: "11°C", weather: "RAIN", live: false,
        text: "the cloud just left, streets still shining", photo: "osaka-night.jpg",
        rain: [0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.5, 0.3, 0.1, 0.1, 0, 0, 0, 0, 0, 0] },
      { city: "bergen",  temp: "6°C",  weather: "RAIN", live: true,
        text: "cold wind, streets are quiet",
        rain: [0.4, 0.5, 0.4, 0.6, 0.5, 0.7, 0.6, 0.5, 0.6, 0.7, 0.6, 0.5, 0.6, 0.5, 0.4, 0.5] },
      { city: "london",  temp: "11°C", weather: "RAIN", live: true,
        text: "lunch under an awning, again.", photo: "london-awning.jpg",
        rain: [0.3, 0.1, 0.5, 0.2, 0.6, 0.1, 0.4, 0.7, 0.2, 0.5, 0.1, 0.6, 0.3, 0.2, 0.5, 0.3] },
      { city: "taipei",  temp: "18°C", weather: "SHOWERS", live: true,
        text: "scooters lined up under the arcade. warm rain.",
        rain: [0, 0.1, 0.9, 1, 0.2, 0, 0.1, 0.8, 0.9, 0.1, 0, 0, 0.7, 1, 0.3, 0] }
    ],
    cloud: [
      { city: "tokyo",   temp: "13°C", weather: "LIGHT RAIN", live: true, ago: "now under this cloud",
        text: "it's here. umbrellas opening all down the street.", photo: "tokyo-crossing.jpg",
        rain: [0.1, 0.2, 0.3, 0.4, 0.5, 0.5, 0.6, 0.5, 0.4, 0.4, 0.5, 0.6, 0.5, 0.4, 0.3, 0.3] },
      { city: "osaka",   temp: "11°C", weather: "RAIN", live: false, ago: "2h ago under this cloud",
        text: "the cloud just left, streets still shining", photo: "osaka-night.jpg",
        rain: [0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.5, 0.3, 0.1, 0.1, 0, 0, 0, 0, 0, 0] },
      { city: "fukuoka", temp: "12°C", weather: "RAIN", live: false, ago: "3h ago under this cloud",
        text: "first drops hit the yatai roofs. ramen tastes better in the rain.",
        rain: [0.7, 0.9, 1, 0.8, 0.6, 0.4, 0.3, 0.2, 0.1, 0, 0, 0, 0, 0, 0, 0] }
    ],
    regulars: [
      { city: "seattle", temp: "9°C",  weather: "DRIZZLE", live: true, ago: "3 rainy days together",
        text: "can't sleep. drizzle on the skylight, kettle's on.", photo: "seattle-street.jpg",
        rain: [0.2, 0.3, 0.3, 0.4, 0.5, 0.4, 0.3, 0.3, 0.4, 0.5, 0.4, 0.3, 0.2, 0.3, 0.3, 0.2] },
      { city: "london",  temp: "11°C", weather: "RAIN", live: true, ago: "2 rainy days together",
        text: "lunch under an awning, again.", photo: "london-awning.jpg",
        rain: [0.3, 0.1, 0.5, 0.2, 0.6, 0.1, 0.4, 0.7, 0.2, 0.5, 0.1, 0.6, 0.3, 0.2, 0.5, 0.3] }
    ]
  },

  // 投稿ボタンを押したときに一番上に追加される自分の投稿
  myPost: { city: "tokyo", temp: "13°C", weather: "LIGHT RAIN", live: true,
    text: "talking with seattle. two cities, one kind of rain.", rain: "today" },

  /* ---------- カウンター（チャット） ----------
   * from: "partner"（シアトル・左・雨の青）／ "me"（東京・右・クリーム）
   * time はそれぞれの現地時刻（東京 21 時台 ⇔ シアトル 4 時台、時差 17 時間）
   * stamp: rain / cloud / umbrella / cup、photo: 写真ファイル名
   * 初期状態は 12 件 → rain stopped の「12 MSG」
   */
  chat: [
    { from: "partner", time: "04:02", text: "anyone up? it's raining in seattle" },
    { from: "me",      time: "21:03", text: "tokyo here. it just started drizzling" },
    { from: "partner", time: "04:06", text: "night shift's over. waiting for the bus" },
    { from: "me",      time: "21:09", text: "stay dry. the streets here are all reflections" },
    { from: "me",      time: "21:10", stamp: "cup" },
    { from: "partner", time: "04:14", text: "warm tea is a good idea" },
    { from: "me",      time: "21:18", text: "convenience store coffee, walking home" },
    { from: "partner", time: "04:20", stamp: "rain" },
    { from: "partner", time: "04:24", text: "still raining here, only 9°C now" },
    { from: "partner", time: "04:29", text: "wind picked up a bit, quiet now" },
    { from: "me",      time: "21:31", text: "same here, just started again in tokyo" },
    { from: "partner", time: "04:35", photo: "bus-window.jpg" }
  ],
  // チャットの雨の強さのバー（0〜1）
  chatBars: { me: 0.86, partner: 0.58 },

  quickReplies: ["same.here", "take.care", "see.you.next.rain"],
  stamps: ["rain", "cloud", "umbrella", "cup"],

  /* ---------- rain stopped ---------- */
  today: {
    date: "12.14",
    duration: "1H 25M",
    rain: [0.3, 0.5, 0.4, 0.7, 0.6, 0.8, 0.5, 0.4, 0.6, 0.9, 0.7, 0.5, 0.6, 0.8, 0.5, 0.3]
  },
  detour: { text: "seattle's pick: a small coffee shop with a window seat · 3 min", photo: "coffee-shop.jpg" },

  /* ---------- library（すべて東京と相手の組み合わせ） ----------
   * a = side.a（東京＝自分）、b = side.b（相手）
   */
  library: [
    { date: "12.14", city: "seattle", rain: "today",
      a: { desc: "steady", temp: "13°C", line: [0.3, 0.5, 0.4, 0.7, 0.6, 0.8, 0.6, 0.7, 0.8, 0.6], photo: "tokyo-crossing.jpg" },
      b: { desc: "easing", temp: "9°C",  line: [0.7, 0.8, 0.7, 0.6, 0.6, 0.5, 0.4, 0.4, 0.3, 0.2], photo: "seattle-street.jpg" } },
    { date: "12.12", city: "london",
      rain: [0.8, 0.9, 1, 0.9, 0.8, 0.9, 1, 1, 0.9, 0.8, 0.9, 1, 0.9, 0.8, 0.9, 0.8],
      a: { desc: "light", temp: "11°C", line: [0.2, 0.3, 0.3, 0.2, 0.3, 0.4, 0.3, 0.2, 0.2, 0.3], photo: "tokyo-station.jpg" },
      b: { desc: "heavy", temp: "8°C",  line: [0.7, 0.8, 0.9, 1, 0.9, 0.9, 1, 0.8, 0.9, 0.8], photo: "london-awning.jpg" } },
    { date: "12.10", city: "porto",
      rain: [0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1, 0.1],
      a: { desc: "drizzle", temp: "12°C", line: [0.2, 0.1, 0.2, 0.2, 0.1, 0.2, 0.1, 0.2, 0.1, 0.1], photo: "" },
      b: { desc: "drizzle", temp: "10°C", line: [0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.2, 0.1, 0.1, 0.2], photo: "" } },
    { date: "12.08", city: "seoul",
      rain: [0, 0, 0.2, 0.6, 1, 1, 0.6, 0.2, 0, 0, 0.2, 0.6, 1, 1, 0.6, 0.2],
      a: { desc: "bursts", temp: "9°C",  line: [0.1, 0.5, 0.9, 0.4, 0.1, 0.5, 0.9, 0.4, 0.1, 0.2], photo: "" },
      b: { desc: "bursts", temp: "4°C",  line: [0.2, 0.6, 1, 0.5, 0.2, 0.6, 1, 0.5, 0.2, 0.1], photo: "" } },
    { date: "12.05", city: "berlin",
      rain: [0.1, 0.15, 0.2, 0.3, 0.35, 0.4, 0.5, 0.55, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 1, 1],
      a: { desc: "building", temp: "10°C", line: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], photo: "" },
      b: { desc: "steady",   temp: "3°C",  line: [0.4, 0.5, 0.4, 0.5, 0.5, 0.4, 0.5, 0.4, 0.5, 0.4], photo: "" } },
    { date: "11.30", city: "paris",
      rain: [1, 0.9, 0.85, 0.8, 0.7, 0.65, 0.6, 0.5, 0.45, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1, 0.05],
      a: { desc: "fading", temp: "12°C", line: [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1], photo: "" },
      b: { desc: "fading", temp: "7°C",  line: [0.9, 0.8, 0.8, 0.6, 0.5, 0.5, 0.3, 0.2, 0.2, 0.1], photo: "" } },
    { date: "11.24", city: "seattle",
      rain: [0.5, 0.2, 0.8, 0.3, 0.6, 0.1, 0.9, 0.4, 0.7, 0.2, 0.5, 0.8, 0.3, 0.6, 0.2, 0.7],
      a: { desc: "gusty", temp: "14°C", line: [0.5, 0.2, 0.8, 0.3, 0.7, 0.2, 0.9, 0.4, 0.6, 0.3], photo: "" },
      b: { desc: "gusty", temp: "8°C",  line: [0.3, 0.7, 0.2, 0.8, 0.4, 0.6, 0.2, 0.7, 0.3, 0.5], photo: "" } },
    { date: "11.18", city: "london",
      rain: [0, 0.1, 0.2, 0.4, 0.6, 0.8, 1, 1, 1, 1, 0.8, 0.6, 0.4, 0.2, 0.1, 0],
      a: { desc: "peaked", temp: "15°C", line: [0.1, 0.3, 0.6, 0.9, 1, 1, 0.8, 0.5, 0.3, 0.1], photo: "" },
      b: { desc: "peaked", temp: "9°C",  line: [0, 0.2, 0.5, 0.8, 1, 0.9, 0.7, 0.4, 0.2, 0.1], photo: "" } },
    { date: "11.09", city: "seattle",
      rain: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6],
      a: { desc: "all day", temp: "16°C", line: [0.6, 0.6, 0.5, 0.6, 0.6, 0.6, 0.5, 0.6, 0.6, 0.6], photo: "" },
      b: { desc: "all day", temp: "10°C", line: [0.6, 0.5, 0.6, 0.6, 0.6, 0.5, 0.6, 0.6, 0.5, 0.6], photo: "" } }
  ],

  regulars: [
    { city: "seattle", count: 3 },
    { city: "london",  count: 2 }
  ]
};
