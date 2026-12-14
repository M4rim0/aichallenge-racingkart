/*
 * HTML 版のビルド：src/ と assets/ を 1 つの HTML ファイルにまとめる
 *   npm run build:web  →  web/rainy-talk.html
 *
 * - CSS・JS はすべてファイル内に埋め込み
 * - フォントは使っている文字だけに絞って（サブセット化）WOFF2 で埋め込み
 * - assets/photos/ にある写真（jpg / jpeg / png / webp）も埋め込み
 * できた HTML は 1 ファイルだけで、オフラインでもスマホでも開けます。
 */
const fs = require('fs');
const path = require('path');
const subsetFont = require('subset-font');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

(async () => {
  const html = read('src/index.html');
  const css = read('src/style.css');
  const scripts = ['src/data.js', 'src/graphics.js', 'src/app.js'].map(read);

  // 画面に出る可能性のある文字を集める（ASCII はすべて含める）
  let chars = '';
  for (let c = 0x20; c < 0x7f; c++) chars += String.fromCharCode(c);
  chars += '°⇄·×–—…’“”' + html + scripts.join('');

  const font = async (file) => {
    const buf = fs.readFileSync(path.join(root, 'assets/fonts', file));
    const out = await subsetFont(buf, chars, { targetFormat: 'woff2' });
    return 'data:font/woff2;base64,' + out.toString('base64');
  };
  const dotFont = await font('DotGothic16-Regular.ttf');
  const sansFont = await font('NotoSansJP.ttf');

  const webCss = css
    .replace(/url\("\.\.\/assets\/fonts\/DotGothic16-Regular\.ttf"\) format\("truetype"\)/, `url("${dotFont}") format("woff2")`)
    .replace(/url\("\.\.\/assets\/fonts\/NotoSansJP\.ttf"\) format\("truetype"\)/, `url("${sansFont}") format("woff2")`);

  // 写真
  const photos = {};
  const photoDir = path.join(root, 'assets/photos');
  const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
  for (const f of fs.existsSync(photoDir) ? fs.readdirSync(photoDir) : []) {
    const type = mime[path.extname(f).toLowerCase()];
    if (type) photos[f] = `data:${type};base64,` + fs.readFileSync(path.join(photoDir, f)).toString('base64');
  }

  const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
  const out = html
    .replace(/\s*<meta http-equiv="Content-Security-Policy"[\s\S]*?>/, '')
    .replace('<title>Rainy Talk</title>',
      '<title>Rainy Talk</title>\n  <meta name="claude:search" content="A phone app mock-up of Rainy Talk, a social app that opens only on rainy days and pairs two cities. Screens show a spinning square disc player, a city-to-city chat with quick replies and stamps, a rain-stopped screen where the disc slides into a dotted sleeve, and a library of sleeves. Navy, cream and amber with pixel lettering.">\n  <meta name="theme-color" content="#1B1F33">')
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${webCss}\n</style>`)
    .replace(/\s*<script src="data\.js"><\/script>\s*<script src="graphics\.js"><\/script>\s*<script src="app\.js"><\/script>/,
      () => `\n  <script>window.RT_PHOTOS = ${JSON.stringify(photos)};</script>\n` +
        scripts.map((s) => `  <script>\n${safe(s)}\n  </script>`).join('\n'));

  fs.mkdirSync(path.join(root, 'web'), { recursive: true });
  const dest = path.join(root, 'web/rainy-talk.html');
  fs.writeFileSync(dest, out);
  console.log(`web/rainy-talk.html  ${(out.length / 1024).toFixed(0)} KB  (photos: ${Object.keys(photos).length})`);
})();
