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
  { file: "photo-10", title: "Full Circle",  tag: "Product Shoot", w: 1280, h: 1280 },
  { file: "photo-08", title: "Third Wave",   tag: "Product Shoot", w:  864, h: 1276 },
  { file: "photo-05", title: "Night Route",  tag: "Product Shoot", w: 1200, h: 1600 },
  { file: "photo-03", title: "From Above",   tag: "Product Shoot", w: 1200, h: 1599 },
  { file: "photo-14", title: "Red Line",     tag: "Product Shoot", w: 1600, h:  900 },
  { file: "photo-13", title: "Unboxed",      tag: "Product Shoot", w: 1600, h:  900 },
  { file: "photo-12", title: "Side Pocket",  tag: "Product Shoot", w: 1599, h: 1155 },
];
/* ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const big = (p) => `images/${p.file}.webp`;
const small = (p) => `images/${p.file}-s.webp`;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- preloader: the device boots up ---------------- */
const preloader = $("#preloader");
const flash = $("#flash");
const bootLog = $("#boot-log");
const bootFill = $("#boot-fill");
const BOOT_LINES = [
  "KUSHAL_GOWDA_A.SYS",
  "DISPLAY......... OK",
  "LENS ARRAY....... OK",
  "PORTFOLIO........ OK",
];
const totalChars = BOOT_LINES.reduce((n, l) => n + l.length, 0);
let charsDone = 0, bootOut = "";
const bnNodes = $$("[id^='bn']", $("#boot-net"));
const bnLines = $$("[id^='bl']", $("#boot-net"));
bnNodes[0] && bnNodes[0].classList.add("live"); // first node: always on

function colorizeOK(s) { return s.replace(/OK$/, '<span class="ok">OK</span>'); }
function typeBoot(li, ci) {
  if (li >= BOOT_LINES.length) { bootLog.innerHTML = bootOut + '<span class="cursor-blink"></span>'; return; }
  const line = BOOT_LINES[li];
  if (ci <= line.length) {
    bootLog.innerHTML = bootOut + colorizeOK(line.slice(0, ci)) + '<span class="cursor-blink"></span>';
    if (ci > 0) { charsDone++; bootFill.style.width = Math.min(100, (charsDone / totalChars) * 100) + "%"; }
    setTimeout(() => typeBoot(li, ci + 1), reduceMotion ? 0 : 7 + Math.random() * 10);
  } else {
    bootOut += colorizeOK(line) + "\n";
    if (bnLines[li]) bnLines[li].classList.add("live");
    if (bnNodes[li + 1]) bnNodes[li + 1].classList.add("live");
    setTimeout(() => typeBoot(li + 1, 0), reduceMotion ? 0 : 90);
  }
}
typeBoot(0, 0);

let loadDone = false, finished = false;
document.body.style.overflow = "hidden";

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
setTimeout(() => { if (loadDone) fireShutterAndFinish(); else window.addEventListener("load", fireShutterAndFinish, { once: true }); }, 1500);
setTimeout(fireShutterAndFinish, 2800); // hard cap, never block past this

function runHeroReveal() {
  $$(".hero-name, .reveal-line").forEach((el, i) => {
    setTimeout(() => el.classList.add("in"), 80 * i);
  });
}

/* ---------------- custom cursor ---------------- */
const cursor = $("#cursor");
const cDot = $("#cursor-dot");
const cRing = $("#cursor-ring");
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, moved = false;
window.addEventListener("mousemove", (e) => {
  if (!moved) { moved = true; cursor.classList.remove("hide"); }
  mx = e.clientX; my = e.clientY;
  cDot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
});
(function loop() {
  rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
  cRing.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
  requestAnimationFrame(loop);
})();
cursor.classList.add("hide");
document.addEventListener("mouseover", (e) => {
  cursor.classList.toggle("hover", !!e.target.closest("[data-hover], .tile, button, a"));
});
document.addEventListener("mouseleave", () => cursor.classList.add("hide"));
document.addEventListener("mouseenter", () => { if (moved) cursor.classList.remove("hide"); });

/* ---------------- hero: generative network, no photos, mouse-reactive ---------------- */
(function () {
  const canvas = $("#net-canvas");
  const hero = $("#hero");
  if (!canvas || !hero) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, particles = [], raf = null;
  const mouse = { x: -9999, y: -9999 };
  const LINK_DIST = 125, MOUSE_DIST = 170;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(24, Math.min(75, Math.round((w * h) / 17000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.3 + 0.6,
      accent: Math.random() < 0.16,
    }));
    draw();
  }

  function step() {
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST) {
          ctx.strokeStyle = `rgba(232,67,44,${(1 - d / LINK_DIST) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < MOUSE_DIST) {
        ctx.strokeStyle = `rgba(232,67,44,${(1 - dm / MOUSE_DIST) * 0.4})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.fillStyle = p.accent ? "rgba(232,67,44,.85)" : "rgba(244,241,234,.42)";
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function frame() { step(); draw(); raf = requestAnimationFrame(frame); }
  function start() { if (!raf && !reduceMotion) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  resize();
  window.addEventListener("resize", resize);
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
  new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? start() : stop()));
  }).observe(hero);
})();

/* ---------------- film-strip ticker ---------------- */
const filmstrip = $("#filmstrip");
if (filmstrip) {
  const words = ["PRODUCT", "SMARTPHONE", "TRAVEL", "STREET", "NATURE", "AI", "FUTURE"];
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
    cap.innerHTML = `<span>${p.title}</span>${p.tag ? `<span class="brand">${p.tag}</span>` : ""}`;
    t.append(img, cap);
    t.addEventListener("click", () => openViewer(list, list.indexOf(p)));
    io.observe(t);
    if (!reduceMotion && window.matchMedia("(hover:hover)").matches) {
      t.addEventListener("mousemove", (e) => {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        t.classList.add("tilting");
        t.style.transform = `perspective(800px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg) scale(1.03)`;
        t.style.boxShadow = `${(-px * 26).toFixed(1)}px ${(16 - py * 12).toFixed(1)}px 36px rgba(0,0,0,.5)`;
      });
      t.addEventListener("mouseleave", () => {
        t.classList.remove("tilting");
        t.style.transform = ""; t.style.boxShadow = "";
      });
    }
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
    $("#v-title").textContent = p.tag ? `${p.title} — ${p.tag}` : p.title;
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
