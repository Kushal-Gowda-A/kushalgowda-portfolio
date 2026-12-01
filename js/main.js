/* =====================================================================
   PHOTOS — edit titles, order or brand tags here.
   file: name in images/ (each has a large "name.webp" and small "name-s.webp")
   ===================================================================== */
const WORK = [
  { file: "photo-04", title: "Above the Clouds",   w: 1200, h: 1599 },
  { file: "photo-17", title: "Festival Night",      w: 1200, h: 1600 },
  { file: "photo-09", title: "Tender",              w: 1042, h: 1280 },
  { file: "photo-06", title: "Wheel of Light",      w: 1200, h: 1599 },
  { file: "photo-07", title: "Shapes of Light",     w: 1280, h: 1600 },
  { file: "photo-02", title: "Small World",         w: 1200, h: 1599 },
  { file: "photo-15", title: "In the Clearing",     w:  960, h: 1280 },
  { file: "photo-11", title: "Fresh Cut",           w:  960, h: 1280 },
  { file: "photo-01", title: "Some Endings Arrive Beautifully", w: 1153, h: 1536 },
  { file: "photo-16", title: "Window Seat",         w: 1200, h: 1600 },
];

const TECH = [
  { file: "photo-10", title: "Full Circle",  brand: "OnePlus 12",      w: 1280, h: 1280 },
  { file: "photo-08", title: "Third Wave",   brand: "OnePlus 12",      w:  864, h: 1276 },
  { file: "photo-05", title: "Night Route",  brand: "OPPO Find X9 Pro",w: 1200, h: 1600 },
  { file: "photo-03", title: "From Above",   brand: "OPPO Find X9 Pro",w: 1200, h: 1599 },
  { file: "photo-14", title: "Red Line",     brand: "OnePlus",         w: 1600, h:  900 },
  { file: "photo-13", title: "Unboxed",      brand: "OnePlus Nord",    w: 1600, h:  900 },
  { file: "photo-12", title: "Side Pocket",  brand: "OnePlus Nord",    w: 1599, h: 1155 },
];
/* ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const big = (p) => `images/${p.file}.webp`;
const small = (p) => `images/${p.file}-s.webp`;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- preloader: the camera hunts focus, locks, fires ---------------- */
const preloader = $("#preloader");
const flash = $("#flash");
const preName = $("#pre-name");
"KUSHAL GOWDA A".split("").forEach((ch) => {
  const s = document.createElement("span");
  s.textContent = ch === " " ? "  " : ch;
  preName.appendChild(s);
});
const nameSpans = $$("span", preName);

const AP = ["ƒ/1.4", "ƒ/2", "ƒ/2.8", "ƒ/4", "ƒ/5.6", "ƒ/8", "ƒ/11"];
const SS = ["1/30", "1/60", "1/125", "1/250", "1/500", "1/1000", "1/2000"];
const ISOV = ["ISO 100", "ISO 200", "ISO 400", "ISO 800", "ISO 1600"];
const mAp = $("#m-ap"), mSs = $("#m-ss"), mIso = $("#m-iso");
let meterTimers = [];
if (!reduceMotion) {
  meterTimers.push(setInterval(() => { mAp.textContent = AP[Math.floor(Math.random() * AP.length)]; }, 70));
  meterTimers.push(setInterval(() => { mSs.textContent = SS[Math.floor(Math.random() * SS.length)]; }, 55));
  meterTimers.push(setInterval(() => { mIso.textContent = ISOV[Math.floor(Math.random() * ISOV.length)]; }, 90));
}

let loadDone = false, finished = false;
document.body.style.overflow = "hidden";

setTimeout(() => {
  meterTimers.forEach(clearInterval);
  mAp.textContent = "ƒ/2.8"; mSs.textContent = "1/500s"; mIso.textContent = "ISO 100";
  preloader.classList.add("locked");
  nameSpans.forEach((s, i) => setTimeout(() => s.classList.add("in"), 140 + i * 24));
}, 1100);

function fireShutterAndFinish() {
  if (finished) return;
  finished = true;
  preloader.classList.add("shut");
  flash.classList.add("pop");
  requestAnimationFrame(() => preloader.classList.add("done"));
  document.body.style.overflow = "";
  runHeroReveal();
}
window.addEventListener("load", () => { loadDone = true; });
setTimeout(() => { if (loadDone) fireShutterAndFinish(); else window.addEventListener("load", fireShutterAndFinish, { once: true }); }, 2150);
setTimeout(fireShutterAndFinish, 3400); // hard cap, never block past this

function runHeroReveal() {
  $$(".hero-name, .reveal-line").forEach((el, i) => {
    setTimeout(() => el.classList.add("in"), 80 * i);
  });
  $$(".hud-af, .hud-tag").forEach((el, i) => {
    setTimeout(() => el.classList.add("in"), 500 + 110 * i);
  });
}

/* ---------------- custom cursor: viewfinder reticle ---------------- */
const cursor = $("#cursor");
const reticle = $("#reticle");
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, moved = false;
window.addEventListener("mousemove", (e) => {
  if (!moved) { moved = true; cursor.classList.remove("hide"); }
  mx = e.clientX; my = e.clientY;
});
(function loop() {
  rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
  reticle.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
  requestAnimationFrame(loop);
})();
cursor.classList.add("hide");
document.addEventListener("mouseover", (e) => {
  cursor.classList.toggle("hover", !!e.target.closest("[data-hover], .tile, button, a"));
});
document.addEventListener("mouseleave", () => cursor.classList.add("hide"));
document.addEventListener("mouseenter", () => { if (moved) cursor.classList.remove("hide"); });

/* ---------------- film-strip ticker ---------------- */
const filmstrip = $("#filmstrip");
if (filmstrip) {
  const words = ["TRAVEL", "STREET", "NATURE", "PRODUCT", "TECH"];
  const row = () => words.map((w) => `<span class="hole"></span><span class="word">${w}</span>`).join("") + `<span class="hole"></span>`;
  const track = document.createElement("div");
  track.className = "track";
  track.innerHTML = row() + row();
  filmstrip.appendChild(track);
}

/* ---------------- header scroll progress ---------------- */
const progressBar = $("#progress-bar");
function onScroll() {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  progressBar.style.width = `${scrolled * 100}%`;
}
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------------- scroll reveals (IntersectionObserver) ---------------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: 0.15 });
$$(".reveal-up").forEach((el) => io.observe(el));

/* ---------------- justified grid (no cropping) ---------------- */
function buildGrid(gridEl, list) {
  gridEl.innerHTML = "";
  const tiles = list.map((p) => {
    const t = document.createElement("button");
    t.type = "button"; t.className = "tile";
    t.setAttribute("aria-label", `Open ${p.title}`);
    const img = document.createElement("img");
    img.alt = p.title; img.loading = "lazy"; img.decoding = "async";
    img.width = p.w; img.height = p.h;
    img.srcset = `${small(p)} 800w, ${big(p)} 1600w`;
    img.src = small(p);
    const done = () => img.classList.add("loaded");
    img.addEventListener("load", done);
    if (img.complete) done();
    const cap = document.createElement("span");
    cap.className = "tile-cap";
    cap.innerHTML = `<span>${p.title}</span>${p.brand ? `<span class="brand">${p.brand}</span>` : ""}`;
    t.append(img, cap);
    t.addEventListener("click", () => openViewer(list, list.indexOf(p)));
    io.observe(t);
    return { el: t, img, ratio: p.w / p.h };
  });

  function layout() {
    const width = gridEl.clientWidth;
    if (!width) return;
    const mobile = width < 600;
    const gap = mobile ? 8 : width < 1000 ? 12 : 16;
    const target = mobile ? 230 : width < 1100 ? 320 : Math.min(460, width / 3.2);
    gridEl.style.setProperty("--gap", gap + "px");
    $$(".row", gridEl).forEach((r) => r.remove());

    let row = [], sum = 0;
    const flush = (last) => {
      if (!row.length) return;
      const free = width - gap * (row.length - 1);
      let h = free / sum;
      if (last && h > target * 1.15) h = target;
      const r = document.createElement("div");
      r.className = "row";
      row.forEach((t) => {
        const w = Math.floor(h * t.ratio);
        t.el.style.width = w + "px"; t.el.style.height = Math.round(h) + "px";
        t.img.sizes = `${w}px`;
        r.appendChild(t.el);
      });
      gridEl.appendChild(r);
      row = []; sum = 0;
    };
    tiles.forEach((t) => {
      row.push(t); sum += t.ratio;
      if (sum * target + gap * (row.length - 1) >= width) flush(false);
    });
    flush(true);
  }
  layout();
  let w = gridEl.clientWidth;
  new ResizeObserver(() => { if (gridEl.clientWidth !== w) { w = gridEl.clientWidth; layout(); } }).observe(gridEl);
}
buildGrid($("#work-grid"), WORK);
buildGrid($("#tech-grid"), TECH);

/* ---------------- lightbox viewer ---------------- */
const viewer = $("#viewer");
const vImg = $("#v-img");
let vList = [], vIndex = 0, lastFocus = null;

function renderViewer(animate) {
  const p = vList[vIndex];
  const apply = () => {
    vImg.src = big(p); vImg.alt = p.title;
    $("#v-title").textContent = p.brand ? `${p.title} — ${p.brand}` : p.title;
    $("#v-count").textContent = `${vIndex + 1} / ${vList.length}`;
    vImg.classList.remove("out");
  };
  if (animate && !reduceMotion) { vImg.classList.add("out"); setTimeout(apply, 200); } else apply();
  [1, -1].forEach((d) => { const n = new Image(); n.src = big(vList[(vIndex + d + vList.length) % vList.length]); });
}
function step(d) { vIndex = (vIndex + d + vList.length) % vList.length; renderViewer(true); }
function openViewer(list, i) {
  vList = list; vIndex = i; lastFocus = document.activeElement;
  renderViewer(false);
  viewer.hidden = false;
  requestAnimationFrame(() => viewer.classList.add("open"));
  document.documentElement.style.overflow = "hidden";
  $("#v-close").focus();
}
function closeViewer() {
  viewer.classList.remove("open");
  document.documentElement.style.overflow = "";
  setTimeout(() => { viewer.hidden = true; }, reduceMotion ? 0 : 320);
  if (lastFocus) lastFocus.focus();
}
$("#v-close").addEventListener("click", closeViewer);
$("#v-prev").addEventListener("click", () => step(-1));
$("#v-next").addEventListener("click", () => step(1));
$("#v-stage").addEventListener("click", (e) => { if (e.target.id === "v-stage") closeViewer(); });
document.addEventListener("keydown", (e) => {
  if (viewer.hidden) return;
  if (e.key === "Escape") closeViewer();
  else if (e.key === "ArrowLeft") step(-1);
  else if (e.key === "ArrowRight") step(1);
});
let touchX = null, touchY = null;
viewer.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
viewer.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeViewer();
  touchX = touchY = null;
});

/* ---------------- copy email ---------------- */
const toast = $("#toast");
let toastTimer;
function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200); }
$("#copy-email").addEventListener("click", async () => {
  const email = "withkushalgowda@gmail.com";
  try { await navigator.clipboard.writeText(email); say("Email copied"); }
  catch { window.location.href = "mailto:" + email; }
});

$("#year").textContent = new Date().getFullYear();
