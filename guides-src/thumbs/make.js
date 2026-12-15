// Renders guide thumbnails (1200x675) to /public/guides with Playwright.
// Run: node guides-src/thumbs/make.js
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..", "..");

const vial = `<svg viewBox="0 0 200 260" width="300"><defs><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcfcf"/><stop offset="1" stop-color="#111111"/></linearGradient></defs>
<rect x="62" y="10" width="76" height="34" rx="6" fill="#16181d"/><rect x="70" y="44" width="60" height="16" fill="#d6d6d6"/>
<rect x="50" y="60" width="100" height="180" rx="18" fill="#fff" stroke="#16181d" stroke-width="6"/>
<rect x="56" y="130" width="88" height="104" rx="13" fill="url(#l)"/><rect x="66" y="80" width="12" height="130" rx="6" fill="#fff" opacity=".7"/>
<g fill="#16181d"><rect x="132" y="95" width="18" height="4"/><rect x="132" y="125" width="18" height="4"/><rect x="132" y="155" width="18" height="4"/></g></svg>`;
const chain = `<div class="chain">${["Gly","Ala","Leu","Pro","Lys"].map((a,i)=>`<span class="${i%2?'alt':''}">${a}</span>`).join("<i></i>")}</div>`;
const bars = (pairs) => `<div class="bars">${pairs.map(([l,h,c])=>`<div><b style="height:${h}%;background:${c}"></b><span>${l}</span></div>`).join("")}</div>`;
const ring = `<svg viewBox="0 0 200 200" width="300"><circle cx="100" cy="100" r="80" fill="none" stroke="#f1f1f1" stroke-width="22"/><circle cx="100" cy="100" r="80" fill="none" stroke="#111111" stroke-width="22" stroke-linecap="round" stroke-dasharray="503" stroke-dashoffset="125" transform="rotate(-90 100 100)"/><text x="100" y="108" text-anchor="middle" font-size="58" font-weight="900" fill="#16181d" font-family="Helvetica">90</text><text x="100" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="#2b2b2b" font-family="Helvetica" letter-spacing="3">DAYS</text></svg>`;
const split = `<div class="art"><div class="week">${[["Mon","Push"],["Tue","Pull"],["Wed","Legs"],["Thu","Rest"],["Fri","Upper"],["Sat","Lower"],["Sun","Rest"]].map(([d,m])=>`<div class="${m==="Rest"?"rest":""}"><small>${d}</small><b>${m}</b></div>`).join("")}</div><div class="sets"><span>4 × 8</span><span>3 × 10</span><span>3 × 12</span></div></div>`;
const protocol = `<div class="art"><div class="day">${[["6:30","Wake + water","#cfcfcf"],["7:00","High-protein breakfast","#111111"],["12:30","Lunch · 50g protein","#111111"],["17:30","Train","#16181d"],["20:00","Last meal","#111111"],["22:30","Sleep · 8 hrs","#cfcfcf"]].map(([t,l,c])=>`<div><time>${t}</time><i style="background:${c}"></i><span>${l}</span></div>`).join("")}</div></div>`;
const recomp = `<div class="art"><svg viewBox="0 0 400 300" width="420"><g stroke="#ececec" stroke-width="2">${[60,120,180,240].map(y=>`<line x1="30" x2="380" y1="${y}" y2="${y}"/>`).join("")}</g>
<path d="M30 70 C130 80 230 190 380 240" fill="none" stroke="#d0d0d0" stroke-width="12" stroke-linecap="round"/>
<path d="M30 240 C130 230 230 110 380 60" fill="none" stroke="#111111" stroke-width="12" stroke-linecap="round"/>
<circle cx="205" cy="152" r="14" fill="#16181d"/><circle cx="205" cy="152" r="6" fill="#fff"/>
<text x="380" y="40" text-anchor="end" font-family="Helvetica" font-weight="900" font-size="26" fill="#2b2b2b">MUSCLE ↑</text>
<text x="380" y="285" text-anchor="end" font-family="Helvetica" font-weight="900" font-size="26" fill="#8f8f8f">FAT ↓</text></svg></div>`;
const abs = `<div class="art dark"><div class="pack">${Array.from({length:6}).map(()=>"<b></b>").join("")}</div><div class="bf"><span>Body fat</span><div><i></i></div><em>10–12%</em></div></div>`;
const thumbs = [
  { id: "starting-peps", tag: "Free guide", title: "Starting <span>Peptides</span>", sub: "What they are, what they do & what the science says", art: `<div class="art">${vial}${chain}</div>` },
  { id: "personal-split", tag: "My exact program", title: "My Training <span>Split</span>", sub: "Every day, exercise, set & rep I train with", art: split, bg: "b" },
  { id: "skinny-fat-fix", tag: "Lose the gut · build muscle", title: "The Skinny <span>Fat Fix</span>", sub: "The roadmap I used to fill out my frame", bg: "c", art: `<div class="art"><div class="groups"><div>${bars([["Before",80,"#d0d0d0"],["After",38,"#d0d0d0"]])}<h5>Fat ↓</h5></div><div>${bars([["Before",42,"#cfcfcf"],["After",88,"#111111"]])}<h5>Muscle ↑</h5></div></div><p class="arrow">Soft → Strong</p></div>` },
  { id: "recomp-blueprint", tag: "Build muscle · burn fat", title: "The Recomp <span>Blueprint</span>", sub: "Get leaner and stronger at the same time", art: recomp, bg: "b" },
  { id: "abs-blueprint", tag: "Visible six-pack", title: "Abs <span>Unlocked</span>", sub: "The body fat, training & diet that reveal your abs", art: abs, bg: "d" },
  { id: "first-90-days", tag: "For beginners", title: "Your First <span>90 Days</span>", sub: "From zero to results: what to lift, eat & do", art: `<div class="art">${ring}</div>` },
];

const css = `.ring{position:absolute;overflow:visible;filter:drop-shadow(0 0 6px #fff) drop-shadow(0 0 12px rgba(212,175,55,.35))}
.rays{position:absolute;left:30%;top:-900px;width:1800px;height:1800px;margin-left:-900px;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,250,232,1) 0deg 4deg,rgba(255,250,232,0) 4deg 11deg);-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 0%,rgba(0,0,0,.5) 30%,transparent 60%)}
*{box-sizing:border-box;margin:0}body{width:1200px;height:675px;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;color:#16181d;overflow:hidden}
.t{position:relative;width:1200px;height:675px;background:linear-gradient(135deg,#ffffff 0%,#fbf8f0 55%,#ebe5d6 100%);display:flex;align-items:center;padding:0 64px;gap:48px;overflow:hidden}
.t:before{content:"";position:absolute;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,1),rgba(255,255,255,0) 65%);right:-180px;top:-220px}
.t:after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(0,0,0,0.039) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,0.039) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(ellipse at 30% 50%,#000 20%,transparent 70%)}
.txt{position:relative;z-index:1;flex:1.15}.brand{font-weight:800;color:#111111;font-size:22px;letter-spacing:.02em}
.tag{display:inline-block;margin-top:26px;background:#111111;color:#fff;font-weight:800;text-transform:uppercase;letter-spacing:.14em;font-size:17px;padding:9px 18px;border-radius:999px}
h1{margin-top:22px;font-size:84px;line-height:.95;font-weight:900;text-transform:uppercase;letter-spacing:-.02em}h1 span{color:#b08a2a;display:block}
.sub{margin-top:22px;font-size:25px;color:#4b5563;max-width:520px;line-height:1.3}
.side{position:relative;z-index:1;flex:.85;height:560px;display:flex;align-items:center;justify-content:center}
.photo{width:100%;height:100%;border-radius:28px;background-size:cover;box-shadow:0 30px 70px -25px rgba(0,0,0,0.33);border:6px solid #fff;position:relative}
.pair{display:flex;gap:12px;width:100%;height:100%}.pair .photo{flex:1}
.photo em{position:absolute;left:12px;bottom:12px;font-style:normal;font-weight:800;font-size:20px;background:rgba(22,24,29,.75);color:#fff;padding:6px 14px;border-radius:999px}.photo em.hi{background:#111111}
.art{width:100%;height:100%;border-radius:28px;background:#fff;box-shadow:0 30px 70px -25px rgba(0,0,0,0.248);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
.chain{display:flex;align-items:center}.chain span{width:52px;height:52px;border-radius:50%;background:#111111;color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center}.chain span.alt{background:#cfcfcf}.chain i{width:14px;height:4px;background:#16181d}
.bars{display:flex;align-items:flex-end;gap:14px;height:280px}.bars div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;width:64px}.bars b{width:100%;border-radius:12px 12px 4px 4px;display:block}.bars span{margin-top:10px;font-weight:800;font-size:16px;color:#4b5563;text-transform:uppercase}
.groups{display:flex;gap:40px}.groups h5{text-align:center;font-size:26px;font-weight:900;margin-top:8px}.bars span{font-size:13px}.arrow{font-size:30px;font-weight:900;color:#2b2b2b}.t.b{background:linear-gradient(135deg,#ffffff 0%,#f8f4ea 50%,#e6dfcd 100%)}.t.c{background:linear-gradient(135deg,#ffffff 0%,#f8f4ea 60%,#e6dfcd 100%)}.t.d{background:linear-gradient(135deg,#ffffff 0%,#f8f4ea 60%,#e2dac6 100%)}
.week{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;width:88%}.week div{background:#111111;color:#fff;border-radius:14px;height:190px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:14px 0}.week div:nth-child(odd){background:#2b2b2b}.week div.rest{background:#efefef;color:#8f8f8f}
.week small{font-size:15px;font-weight:800;text-transform:uppercase;opacity:.85}.week b{writing-mode:vertical-rl;transform:rotate(180deg);font-size:24px;font-weight:900;text-transform:uppercase;letter-spacing:.06em}
.sets{display:flex;gap:12px}.sets span{border:3px solid #16181d;border-radius:999px;padding:8px 18px;font-weight:900;font-size:22px}
.day{display:flex;flex-direction:column;gap:14px;width:82%;position:relative}.day:before{content:"";position:absolute;left:96px;top:10px;bottom:10px;width:4px;background:#ececec}
.day div{display:flex;align-items:center;gap:18px;position:relative}.day time{width:78px;text-align:right;font-weight:900;font-size:20px;color:#2b2b2b}.day i{width:18px;height:18px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 2px #ececec;flex:none}.day span{font-weight:700;font-size:22px;background:#f5f5f5;padding:10px 16px;border-radius:12px;flex:1}
.art.dark{background:#16181d}.pack{display:grid;grid-template-columns:repeat(2,96px);gap:14px}.pack b{height:78px;border-radius:24px;background:linear-gradient(160deg,#cfcfcf,#111111);box-shadow:inset 0 -8px 0 rgba(0,0,0,.18)}
.bf{display:flex;align-items:center;gap:14px;color:#fff;font-weight:800}.bf span{text-transform:uppercase;font-size:15px;letter-spacing:.12em;opacity:.7}.bf div{width:180px;height:12px;border-radius:9px;background:#2c3038}.bf i{display:block;width:30%;height:100%;border-radius:9px;background:#ffffff}.bf em{font-style:normal;font-size:24px;color:#cfcfcf}`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 675 } });
  for (const t of thumbs) {
    await p.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div class="t ${t.bg||""}"><div class="rays"></div><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".3" stop-color="#d4af37"/><stop offset=".5" stop-color="#fff6d6"/><stop offset=".7" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient></defs></svg><svg class="ring" style="left:20px;top:-30px;width:560px;transform:rotate(-3deg);opacity:0.5" viewBox="0 0 80 18" aria-hidden="true"><ellipse cx="40" cy="9" rx="31" ry="5" fill="none" stroke="url(#goldRing)" stroke-width="3" vector-effect="non-scaling-stroke"/><ellipse cx="40" cy="8.4" rx="31" ry="5" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><svg class="ring" style="left:300px;top:560px;width:300px;transform:rotate(6deg);opacity:0.6" viewBox="0 0 80 18" aria-hidden="true"><ellipse cx="40" cy="9" rx="31" ry="5" fill="none" stroke="url(#goldRing)" stroke-width="3" vector-effect="non-scaling-stroke"/><ellipse cx="40" cy="8.4" rx="31" ry="5" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><svg class="ring" style="left:-60px;top:600px;width:200px;transform:rotate(-8deg);opacity:0.5" viewBox="0 0 80 18" aria-hidden="true"><ellipse cx="40" cy="9" rx="31" ry="5" fill="none" stroke="url(#goldRing)" stroke-width="3" vector-effect="non-scaling-stroke"/><ellipse cx="40" cy="8.4" rx="31" ry="5" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1" vector-effect="non-scaling-stroke"/></svg><div class="txt"><div class="brand">Ascend Coaching</div><div class="tag">${t.tag}</div><h1>${t.title}</h1><p class="sub">${t.sub}</p></div><div class="side">${t.art}</div></div></body></html>`);
    await p.screenshot({ path: path.join(root, "public/guides", `${t.id}.jpg`), type: "jpeg", quality: 85 });
  }
  await b.close();
})();
