// Renders the 3D interlocking rings (same look as the site hero) to a transparent PNG
// used on the guide covers and thumbnails. Run: node guides-src/rings/make.js
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const css = fs.readFileSync(path.join(__dirname, "..", "..", "src/app/globals.css"), "utf8");
const block = css.slice(css.indexOf("/* 3D interlocking rings"), css.indexOf(".hero-rings {"));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 480 }, deviceScaleFactor: 2 });
  await p.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:transparent}${block}
  .rings3d{animation:none;transform:rotateX(-20deg) rotateY(-22deg) rotateZ(-3deg)}
  .rings3d-stage{--r:130px;--band:18px;left:50%;top:50%;margin-left:-390px;margin-top:-195px;filter:drop-shadow(0 18px 24px rgba(120,95,50,.22))}</style></head>
  <body><div class="rings3d-stage"><div class="rings3d"><span class="ring3d ring3d-a"></span><span class="ring3d ring3d-b"></span><span class="ring3d ring3d-c"></span></div></div></body></html>`);
  await p.screenshot({ path: path.join(__dirname, "rings.png"), omitBackground: true });
  await b.close();
})();
