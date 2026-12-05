/* =====================================================================
   PHOTOS — edit titles, order or brand tags here.
   file: name in images/ (each has a large "name.webp" and small "name-s.webp")
   ===================================================================== */
const WORK = [
  { file: "photo-04", title: "Above the Clouds",   cat: "travel" },
  { file: "photo-17", title: "Festival Night",     cat: "travel" },
  { file: "photo-09", title: "Tender",             cat: "nature" },
  { file: "photo-06", title: "Wheel of Light",     cat: "travel" },
  { file: "photo-07", title: "Shapes of Light",    cat: "details" },
  { file: "photo-02", title: "Small World",        cat: "nature" },
  { file: "photo-15", title: "In the Clearing",    cat: "nature" },
  { file: "photo-11", title: "Fresh Cut",          cat: "details" },
  { file: "photo-01", title: "Some Endings Arrive Beautifully", cat: "travel" },
  { file: "photo-16", title: "Window Seat",        cat: "travel" },
  { file: "photo-05", title: "Night Route",        cat: "travel" },
  { file: "photo-03", title: "From Above",         cat: "travel" },
  { file: "photo-18", title: "Hide and Seek",      cat: "nature" },
  { file: "photo-19", title: "Steel and Sky",      cat: "architecture" },
  { file: "photo-20", title: "Little Guardian",    cat: "travel" },
  { file: "photo-21", title: "On Watch",           cat: "nature" },
  { file: "photo-22", title: "City on Fire",       cat: "travel" },
  { file: "photo-23", title: "Back of House",      cat: "travel" },
  { file: "photo-24", title: "Rooftop Lantern",    cat: "architecture" },
  { file: "photo-25", title: "Folded Light",       cat: "architecture" },
  { file: "photo-26", title: "Little Armor",       cat: "nature" },
  { file: "photo-27", title: "Quiet Pasture",      cat: "nature" },
  { file: "photo-28", title: "Floating Lanterns",  cat: "architecture" },
  { file: "photo-29", title: "Spiral Bloom",       cat: "architecture" },
  { file: "photo-30", title: "Walk With Me",       cat: "travel" },
  { file: "photo-31", title: "Letters, Unsorted",  cat: "details" },
];

const WORK_CATEGORIES = [
  { key: "travel", label: "Street &amp; Travel" },
  { key: "nature", label: "Nature" },
  { key: "architecture", label: "Architecture" },
  { key: "details", label: "Details" },
];

const TECH = [
  { file: "photo-10", title: "Full Circle",  tag: "Product Shoot" },
  { file: "photo-08", title: "Third Wave",   tag: "Product Shoot" },
  { file: "photo-14", title: "Red Line",     tag: "Product Shoot" },
  { file: "photo-13", title: "Unboxed",      tag: "Product Shoot" },
  { file: "photo-12", title: "Side Pocket",  tag: "Product Shoot" },
];
/* ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const big = (p) => `images/${p.file}.webp`;
const small = (p) => `images/${p.file}-s.webp`;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function haptic(ms = 10) { if (navigator.vibrate) navigator.vibrate(ms); }

/* ---------------- preloader: the device boots up ---------------- */
const preloader = $("#preloader");
const flash = $("#flash");
const bootEl = $("#boot");
const bootNet = $("#boot-net");
const bootFill = $("#boot-fill");
const bnNodes = $$(".bn-node:not(.bn-center)", bootNet);
const bnLines = $$(".bn-line", bootNet);
const bnPulses = $$(".bn-pulse", bootNet);
const bnCenter = $("#bn-center");
const bnRipple = $("#bn-ripple");

let loadDone = false, finished = false, bootSeqDone = false;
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

/* small light travels from each outer node inward along its line */
function travelPulse(i) {
  if (reduceMotion) return;
  const pulse = bnPulses[i];
  const node = bnNodes[i];
  const x1 = parseFloat(node.getAttribute("cx")), y1 = parseFloat(node.getAttribute("cy"));
  const x2 = 100, y2 = 100;
  const start = performance.now();
  pulse.style.opacity = "1";
  function tick(now) {
    const t = Math.min(1, (now - start) / BOOT_STEP);
    pulse.setAttribute("cx", x1 + (x2 - x1) * t);
    pulse.setAttribute("cy", y1 + (y2 - y1) * t);
    if (t < 1) requestAnimationFrame(tick);
    else pulse.style.opacity = "0";
  }
  requestAnimationFrame(tick);
}

/* the whole network tilts a little toward the cursor while it loads */
function onPreloaderMove(e) {
  const r = preloader.getBoundingClientRect();
  const fx = (e.clientX - r.left) / r.width - 0.5;
  const fy = (e.clientY - r.top) / r.height - 0.5;
  bootNet.style.transform = `rotate(${fx * 4}deg) translate(${fx * 4}px, ${fy * 4}px)`;
}
window.addEventListener("mousemove", onPreloaderMove);

const BOOT_STEP = reduceMotion ? 0 : (window.matchMedia("(max-width:640px)").matches ? 110 : 150);
function runBoot(i) {
  if (i >= bnNodes.length) {
    setTimeout(() => {
      bnCenter.classList.add("bloom");
      bnRipple.classList.add("go");
      bootFill.style.width = "100%";
      bootSeqDone = true;
      window.removeEventListener("mousemove", onPreloaderMove);
      if (loadDone) fireShutterAndFinish();
      else window.addEventListener("load", fireShutterAndFinish, { once: true });
    }, BOOT_STEP);
    return;
  }
  bnLines[i].classList.add("live");
  bnNodes[i].classList.add("live");
  travelPulse(i);
  bootFill.style.width = Math.round(((i + 1) / bnNodes.length) * 100) + "%";
  setTimeout(() => runBoot(i + 1), BOOT_STEP);
}
requestAnimationFrame(() => bootEl.classList.add("enter"));
runBoot(0);

window.addEventListener("load", () => { loadDone = true; if (bootSeqDone) fireShutterAndFinish(); });
setTimeout(fireShutterAndFinish, 2800); // hard cap, never block past this

function runHeroReveal() {
  $(".hero-cutout") && $(".hero-cutout").classList.add("in");
  $$(".hero-name, .reveal-line, .hero-reveal-up").forEach((el, i) => {
    setTimeout(() => el.classList.add("in"), 120 + 80 * i);
  });
  startHeroCycle();
}

/* ---------------- hero: cycling word behind the photo ---------------- */
const heroCycle = $("#hero-cycle");
const isMobileHero = window.matchMedia("(max-width:760px)").matches;

/* ---------------- scroll haptic ticks ----------------
   a short tick every fixed distance scrolled, like the detents on a
   mechanical wheel. Tied to touchmove rather than the generic "scroll"
   event on purpose — the Vibration API only reliably fires inside an
   active user gesture, and a 'scroll' event (especially the tail end of
   an inertial/momentum scroll after the finger has already lifted) often
   doesn't count as one, so vibrate() got silently dropped most of the
   time and only ever seemed to work right after a tap elsewhere had just
   established a gesture. touchmove fires while the finger is still down,
   which is a real, current gesture every time. Android Chrome only — iOS
   Safari has no Vibration API at all, so this silently does nothing
   there rather than ever feeling broken. */
if (isMobileHero && navigator.vibrate) {
  let lastTickY = null;
  const TICK_DISTANCE = 70;
  document.addEventListener("touchstart", (e) => { lastTickY = e.touches[0].clientY; }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    const y = e.touches[0].clientY;
    if (lastTickY === null) { lastTickY = y; return; }
    if (Math.abs(y - lastTickY) >= TICK_DISTANCE) {
      lastTickY = y;
      haptic(4);
    }
  }, { passive: true });
}

const heroDots = $$(".hero-dot");
function markActiveDot(i) {
  heroDots.forEach((d, idx) => d.classList.toggle("active", idx === i % heroDots.length));
}

function startHeroCycle() {
  if (!heroCycle || heroCycle.dataset.started) return;
  heroCycle.dataset.started = "1";
  if (isMobileHero) { startMobileHeroCycle(); return; }

  const words = ["SMARTPHONES", "AI", "FUTURE", "TECH"];
  const LEN = Math.max(...words.map((w) => w.length));
  const board = document.createElement("div");
  board.className = "flapboard";
  const tiles = [];
  for (let i = 0; i < LEN; i++) {
    const tile = document.createElement("div");
    tile.className = "flap";
    tile.innerHTML = "<b>&nbsp;</b>";
    board.appendChild(tile);
    tiles.push(tile);
  }
  heroCycle.appendChild(board);
  let hi = 0;
  function setWord(word) {
    const padded = word.padEnd(LEN, " ");
    tiles.forEach((tile, idx) => {
      const ch = padded[idx];
      const b = tile.querySelector("b");
      setTimeout(() => {
        tile.classList.add("flip");
        setTimeout(() => {
          b.innerHTML = ch === " " ? "&nbsp;" : ch;
          tile.classList.remove("flip");
        }, 160);
      }, idx * 45);
    });
  }
  function next() {
    setWord(words[hi]);
    markActiveDot(hi);
    hi = (hi + 1) % words.length;
    setTimeout(next, 2400);
  }
  setTimeout(next, 500);
}

/* mobile: the approved reference (hero-options/mobile-hero-final.html#P1c) anchors
   AI/FUTURE/TECH from a fixed EDGE, not their centre — SMARTPHONES is the only one
   centred. Anchoring by edge means that edge (the one closest to the body) always
   lands at the same spot regardless of word length or shrink, which is what makes it
   read as "touching" the body; a centre-point scheme (tried first here) doesn't
   preserve that, since the centre staying put still lets the near edge drift. Each
   word's anchor is stored as a fraction of the PHOTO's own rendered box, measured
   directly off P1c, so it's reproduced live from whatever this phone's photo size
   turns out to be rather than only matching the one aspect ratio it was measured on.
   anchor "left"/"right" also sets transform-origin to that edge, so the overflow
   guard below can shrink from the anchor without ever moving it. */
/* verified against the sandbox's resolved pixel size (not its clamp() expression,
   which is written in cqw against a differently-padded container and can't be
   compared directly) — at 390px wide this and P1c's clamp both resolve to ~37.85px */
const MOBILE_WORD_SIZE = "clamp(28px, 9.7vw, 44px)";
const MOBILE_WORD_CONFIG = [
  { text: "SMARTPHONES", yFrac: 0.3290, xFrac: 0.5000, anchor: "center", fontSize: MOBILE_WORD_SIZE },
  { text: "AI",          yFrac: 0.1515, xFrac: 0.2025, anchor: "right",  fontSize: MOBILE_WORD_SIZE },
  { text: "FUTURE",      yFrac: 0.3014, xFrac: 0.6086, anchor: "left",   fontSize: MOBILE_WORD_SIZE },
  { text: "TECH",        yFrac: 0.4514, xFrac: 0.2793, anchor: "right",  fontSize: MOBILE_WORD_SIZE },
];
function startMobileHeroCycle() {
  function buildTiles(word) {
    heroCycle.innerHTML = '<div class="flapboard"></div>';
    const board = heroCycle.firstElementChild;
    return [...word].map((ch) => {
      const tile = document.createElement("div");
      tile.className = "flap";
      tile.innerHTML = "<b>&nbsp;</b>";
      board.appendChild(tile);
      return { tile, ch };
    });
  }
  // Position is a direct pixel left/top of the word's own top-left corner, placed so its
  // centre lands on the calibrated point — not a percentage fed through transform(): a
  // percentage held in a custom property didn't reliably resolve inside translate() in
  // testing (confirmed via the raw matrix staying untranslated even though the custom
  // property read back correctly), which is why a centred word was rendering off-centre
  // with no warning. Scaling (the overflow safety net) is always from "center center", so
  // shrinking never moves the centre we just placed.
  // Each tile is a fixed 1ch width regardless of its letter, so the flapboard's size is
  // already final the instant the (blank) tiles exist — fit before the flip even starts,
  // not after, so there's no post-hoc snap once the letters land.
  function placeWord(cfg, heroRect, photoRect) {
    heroCycle.style.setProperty("--wscale", 1);
    const anchorX = photoRect.left - heroRect.left + cfg.xFrac * photoRect.width;
    const anchorY = photoRect.top - heroRect.top + cfg.yFrac * photoRect.height;
    const naturalRect = heroCycle.getBoundingClientRect();
    const margin = 10;
    // anchorX/anchorY are distances from the hero box's own top-left corner, not
    // viewport positions — so every margin check below has to stay in that same
    // hero-relative frame (0..heroRect.width, 0..heroRect.height). Comparing them
    // against heroRect.top/.right/.bottom directly (viewport-relative) only ever
    // came out right when the hero happened to sit flush at viewport (0,0) — true
    // on first load, false the instant the page is scrolled at all. Every cycle
    // tick that fired while scrolled anywhere but exactly the top computed a
    // bogus, usually tiny, scale from mixing the two frames.
    let left, originX, scale;
    if (cfg.anchor === "left") {
      left = anchorX;
      originX = "0%";
      scale = ((heroRect.width - margin) - left) / naturalRect.width;
    } else if (cfg.anchor === "right") {
      left = anchorX - naturalRect.width;
      originX = "100%";
      scale = (anchorX - margin) / naturalRect.width;
    } else {
      left = anchorX - naturalRect.width / 2;
      originX = "50%";
      const maxHalfW = Math.min(anchorX - margin, (heroRect.width - margin) - anchorX);
      scale = maxHalfW / (naturalRect.width / 2);
    }
    heroCycle.style.left = left + "px";
    heroCycle.style.top = anchorY - naturalRect.height / 2 + "px";
    heroCycle.style.transformOrigin = originX + " center";
    // height always scales from a vertically-centred origin, so the nearer top/bottom
    // edge sets a second, independent ceiling on top of whichever horizontal one above applies
    const maxHalfH = Math.min(anchorY - margin, (heroRect.height - margin) - anchorY);
    scale = Math.min(scale, maxHalfH / (naturalRect.height / 2));
    heroCycle.style.setProperty("--wscale", Math.max(0.4, Math.min(1, scale)).toFixed(3));
  }
  function setWord(cfg) {
    heroCycle.style.left = "";
    heroCycle.style.top = "";
    heroCycle.style.fontSize = cfg.fontSize;
    const heroRect = heroSection.getBoundingClientRect();
    const photoRect = heroParallax.getBoundingClientRect();
    const tiles = buildTiles(cfg.text);
    placeWord(cfg, heroRect, photoRect);
    tiles.forEach(({ tile, ch }, idx) => {
      const b = tile.querySelector("b");
      setTimeout(() => {
        tile.classList.add("flip");
        setTimeout(() => { b.textContent = ch; tile.classList.remove("flip"); }, 160);
      }, idx * 45);
    });
  }
  let wi = 0;
  function next() {
    setWord(MOBILE_WORD_CONFIG[wi]);
    markActiveDot(wi);
    wi = (wi + 1) % MOBILE_WORD_CONFIG.length;
    setTimeout(next, 2400);
  }
  setTimeout(next, 500);
}

/* ---------------- hero: mouse parallax between the photo and the word behind it ---------------- */
const heroSection = $("#hero");
const heroParallax = $("#hero-parallax");

// photo transform is composed from two independent sources (pointer/tilt translate,
// scroll-velocity skew below) in one place, so neither ever stomps the other's inline
// style — the same two-writers-one-property bug this project keeps running into.
let heroPX = 0, heroPY = 0, heroSkew = 0, heroRX = 0, heroRY = 0;
function applyHeroTransform() {
  heroParallax.style.transform =
    `translateX(calc(-50% + ${heroPX}px)) translateY(${heroPY}px) skewY(${heroSkew}deg) rotateX(${heroRX}deg) rotateY(${heroRY}deg)`;
}

// gated on hover-capability alone, this also fired on a mobile-width viewport being
// tested with a real mouse (e.g. the locked-size preview on a laptop): it overwrote
// the cycling word's own transform outright, yanking it off its calibrated anchor on
// every mousemove. A real phone never has hover, so isMobileHero being true here only
// ever happens in that mouse-on-narrow-viewport case — skip the whole effect then too.
const heroBioText = $("#hero-bio-text");

/* ---------------- hero: electric field of nodes around the bio quote ----------------
   a few faint nodes scattered just outside the text; jagged arcs crackle from the
   cursor to whichever ones it's close to. Sits behind the text (z-index 3 vs 4) so
   it reads as ambient spark activity around the words, never over them. */
const heroArcsCanvas = $("#hero-arcs");
let heroArcsMx = -999, heroArcsMy = -999, heroArcsNodes = [];
function sizeHeroArcsCanvas() {
  if (!heroArcsCanvas || !heroBioText || !heroSection) return;
  const bioRect = heroBioText.getBoundingClientRect();
  const heroRect = heroSection.getBoundingClientRect();
  const pad = 60;
  const width = bioRect.width + pad * 2, height = bioRect.height + pad * 2;
  heroArcsCanvas.style.left = (bioRect.left - heroRect.left - pad) + "px";
  heroArcsCanvas.style.top = (bioRect.top - heroRect.top - pad) + "px";
  heroArcsCanvas.width = width; heroArcsCanvas.height = height;
  heroArcsCanvas.style.width = width + "px"; heroArcsCanvas.style.height = height + "px";
  heroArcsNodes = [];
  const rx = width / 2, ry = height / 2;
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
    heroArcsNodes.push({
      x: rx + Math.cos(angle) * rx * (0.78 + Math.random() * 0.18),
      y: ry + Math.sin(angle) * ry * (0.78 + Math.random() * 0.18),
    });
  }
}
function jaggedArcPath(x1, y1, x2, y2) {
  const segs = 7; const p = new Path2D(); p.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    p.lineTo(x1 + (x2 - x1) * t + (Math.random() - 0.5) * 10, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 10);
  }
  p.lineTo(x2, y2);
  return p;
}
if (heroArcsCanvas && heroBioText && !isMobileHero && window.matchMedia("(hover: hover)").matches && !reduceMotion) {
  sizeHeroArcsCanvas();
  window.addEventListener("resize", sizeHeroArcsCanvas);
  const actx = heroArcsCanvas.getContext("2d");
  (function arcsLoop() {
    actx.clearRect(0, 0, heroArcsCanvas.width, heroArcsCanvas.height);
    if (heroArcsMx > -500) {
      heroArcsNodes.forEach((n) => {
        actx.beginPath(); actx.arc(n.x, n.y, 2, 0, Math.PI * 2);
        actx.fillStyle = "rgba(232,67,44,.5)"; actx.fill();
        const dist = Math.hypot(n.x - heroArcsMx, n.y - heroArcsMy);
        if (dist < 90 && Math.random() > 0.3) {
          actx.strokeStyle = `rgba(255,${(180 + Math.random() * 60) | 0},150,${0.5 + Math.random() * 0.5})`;
          actx.lineWidth = 1 + Math.random();
          actx.shadowColor = "#e8432c"; actx.shadowBlur = 8;
          actx.stroke(jaggedArcPath(heroArcsMx, heroArcsMy, n.x, n.y));
          actx.shadowBlur = 0;
        }
      });
    }
    requestAnimationFrame(arcsLoop);
  })();
}

if (heroSection && heroParallax && !isMobileHero && window.matchMedia("(hover: hover)").matches) {
  heroSection.addEventListener("mousemove", (e) => {
    const r = heroSection.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width - 0.5;
    const fy = (e.clientY - r.top) / r.height - 0.5;
    heroPX = fx * -10; heroPY = fy * -6;
    // same cursor data additionally tilts the photo in 3D (perspective is on
    // #hero) instead of just sliding it flat — a real depth cue, not just a
    // shift, since this is the hero's single most prominent element
    heroRY = fx * 10; heroRX = fy * -8;
    applyHeroTransform();
    if (heroCycle) heroCycle.style.transform = `translate(calc(-50% + ${fx * 22}px), calc(-50% + ${fy * 14}px))`;
    if (heroBioText) {
      const br = heroBioText.getBoundingClientRect();
      heroBioText.style.setProperty("--mx", e.clientX - br.left + "px");
      heroBioText.style.setProperty("--my", e.clientY - br.top + "px");
    }
    if (heroArcsCanvas) {
      const ar = heroArcsCanvas.getBoundingClientRect();
      heroArcsMx = e.clientX - ar.left; heroArcsMy = e.clientY - ar.top;
    }
  });
  heroSection.addEventListener("mouseleave", () => {
    heroPX = 0; heroPY = 0; heroRX = 0; heroRY = 0;
    applyHeroTransform();
    if (heroCycle) heroCycle.style.transform = "translate(-50%,-50%)";
    if (heroBioText) { heroBioText.style.setProperty("--mx", "-999px"); heroBioText.style.setProperty("--my", "-999px"); }
    heroArcsMx = -999; heroArcsMy = -999;
  });
}

/* ---------------- hero: device-tilt parallax (mobile has no mouse to parallax against) ----------------
   same transform math as the mouse version above, fed by the gyroscope instead of the cursor.
   Calibrates off whatever angle the phone is held at on the first reading, so picking the
   phone up at a natural angle doesn't start the photo already offset — only the tilt relative
   to that baseline moves it. */
if (heroSection && heroParallax && isMobileHero && window.DeviceOrientationEvent) {
  let tiltBaseline = null, tiltActive = false;
  function onTilt(e) {
    if (e.gamma === null || e.beta === null) return;
    if (!tiltBaseline) { tiltBaseline = { g: e.gamma, b: e.beta }; return; }
    const fx = Math.max(-1, Math.min(1, (e.gamma - tiltBaseline.g) / 22));
    const fy = Math.max(-1, Math.min(1, (e.beta - tiltBaseline.b) / 22));
    heroPX = fx * -8; heroPY = fy * -5;
    applyHeroTransform();
  }
  function startTilt() {
    if (tiltActive) return;
    tiltActive = true;
    window.addEventListener("deviceorientation", onTilt);
  }
  if (typeof DeviceOrientationEvent.requestPermission === "function") {
    // iOS only grants this from inside a user gesture, and the hero has none on load —
    // ask on the visitor's first tap anywhere, once, instead of never getting to ask at all.
    const grant = () => {
      DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") startTilt(); }).catch(() => {});
      window.removeEventListener("touchend", grant);
    };
    window.addEventListener("touchend", grant, { once: true });
  } else {
    startTilt();
  }
}

/* hero text fades out as you scroll past it, instead of just being cut off mid-scroll —
   the name/bio/eyebrow dissolve before the halfway point where the photo itself would
   otherwise be left awkwardly cropped by the viewport */
if (heroSection) {
  const heroExitIo = new IntersectionObserver(
    (entries) => entries.forEach((en) => heroSection.classList.toggle("leaving", en.intersectionRatio < 0.6)),
    { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] }
  );
  heroExitIo.observe(heroSection);
}

/* ---------------- hero: scroll-velocity skew ----------------
   a slight lean on the photo proportional to how fast the page is moving — gone the
   moment scrolling settles, via the same rAF loop that measures it, not a separate timer
   that could outlive or race the measurement. Composed through applyHeroTransform so it
   never fights the pointer/tilt translate above for the same transform property. */
if (heroParallax && !reduceMotion) {
  let lastScrollY = window.scrollY, skewLoopRunning = false;
  function skewLoop() {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    const target = Math.max(-6, Math.min(6, dy * 0.5));
    heroSkew += (target - heroSkew) * 0.25;
    applyHeroTransform();
    if (Math.abs(heroSkew) > 0.02 || Math.abs(dy) > 0.1) {
      requestAnimationFrame(skewLoop);
    } else {
      heroSkew = 0;
      applyHeroTransform();
      skewLoopRunning = false;
    }
  }
  window.addEventListener("scroll", () => {
    if (!skewLoopRunning) { skewLoopRunning = true; requestAnimationFrame(skewLoop); }
  }, { passive: true });
}

/* Deliberately NOT auto-correcting scroll position here anymore. Two different attempts
   (CSS scroll-snap, then a JS debounce-and-animate) both ended up feeling laggy/fighty —
   any code that grabs the scroll after the user has already scrolled reads as the page
   fighting them, no matter how it's animated. The transition is handled visually instead
   (hero text fading out above, the section-divider line below) so it looks intentional
   at whatever point you stop, without ever touching scroll position. */

/* click or tap the photo: a thin ring expands outward from that point and fades — works on touch too */
if (heroParallax) {
  heroParallax.addEventListener("click", (e) => {
    const r = heroParallax.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "hero-ripple";
    ripple.style.left = (e.clientX - r.left) + "px";
    ripple.style.top = (e.clientY - r.top) + "px";
    heroParallax.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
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
const cTrail = $$(".cursor-trail");
const trailPos = cTrail.map(() => ({ x: mx, y: my }));
(function loop() {
  rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
  cRing.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
  // each dot chases the one ahead of it, not the cursor directly — that's
  // what gives a comet tail its taper instead of every dot bunching at the
  // same lagged spot
  let leadX = mx, leadY = my;
  trailPos.forEach((p, i) => {
    p.x += (leadX - p.x) * 0.35; p.y += (leadY - p.y) * 0.35;
    cTrail[i].style.transform = `translate(${p.x}px,${p.y}px)`;
    cTrail[i].style.opacity = cursor.classList.contains("in-hero") ? String(0.5 - i * 0.11) : "0";
    leadX = p.x; leadY = p.y;
  });
  requestAnimationFrame(loop);
})();
cursor.classList.add("hide");
document.addEventListener("mouseover", (e) => {
  cursor.classList.toggle("in-hero", !!e.target.closest("#hero"));
  cursor.classList.toggle("hover", !!e.target.closest("[data-hover], .tile, button, a"));
  cursor.classList.toggle("tile-hover", !!e.target.closest(".tile"));
});
document.addEventListener("mouseleave", () => cursor.classList.add("hide"));
document.addEventListener("mouseenter", () => { if (moved) cursor.classList.remove("hide"); });

/* ---------------- header scroll progress + shrink ---------------- */
const progressBar = $("#progress-bar");
const siteHeader = $("#site-header");
function onScroll() {
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  progressBar.style.width = `${scrolled * 100}%`;
  siteHeader.classList.toggle("scrolled", h.scrollTop > 60);
}
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------------- header menu (hexagon trigger + slide panel) ---------------- */
const menuTrigger = $("#menu-trigger");
const menuPanel = $("#menu-panel");
const menuScrim = $("#menu-scrim");
// mobile only: rebuild each main nav link's text into split-flap tiles — the photo
// reveal above depends on :hover, which touch devices don't have, so this plays the
// flip-in once instead, each time the panel opens
const menuFlapLinks = window.matchMedia("(max-width:640px)").matches
  ? $$(".menu-link a").map((a) => {
      const word = a.textContent;
      const board = document.createElement("span");
      board.className = "menu-flapboard";
      const tiles = [...word].map((ch) => {
        const tile = document.createElement("span");
        tile.className = "menu-flap";
        tile.innerHTML = "<b>&nbsp;</b>";
        board.appendChild(tile);
        return { tile, ch };
      });
      a.textContent = "";
      a.appendChild(board);
      return tiles;
    })
  : [];
function playMenuFlap() {
  menuFlapLinks.forEach((tiles) => {
    tiles.forEach(({ tile, ch }, idx) => {
      setTimeout(() => {
        tile.classList.add("flip");
        setTimeout(() => { tile.querySelector("b").textContent = ch; tile.classList.remove("flip"); }, 150);
      }, idx * 35);
    });
  });
}
function toggleMenu(open) {
  const next = open ?? !menuPanel.classList.contains("open");
  menuPanel.classList.toggle("open", next);
  menuScrim.classList.toggle("open", next);
  menuTrigger.classList.toggle("open", next);
  menuTrigger.setAttribute("aria-expanded", String(next));
  menuPanel.setAttribute("aria-hidden", String(!next));
  if (next) playMenuFlap();
}
if (menuTrigger) {
  menuTrigger.addEventListener("click", () => { haptic(); toggleMenu(); });
  menuScrim.addEventListener("click", () => toggleMenu(false));
  $$(".menu-panel a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
}

/* ---------------- mobile thumb-zone quick-nav ---------------- */
const tabbar = $("#mobile-tabbar");
if (tabbar) {
  const tabLinks = $$("a", tabbar);
  const tabIndicator = $("#tab-indicator");
  const tabSections = ["work", "tech", "about", "contact"].map((id) => $("#" + id)).filter(Boolean);

  let indicatorReady = false;
  function moveIndicator(link) {
    if (!tabIndicator || !link) return;
    const baseLeft = tabLinks[0].offsetLeft;
    const toLeft = link.offsetLeft - baseLeft + 6;

    if (!indicatorReady) {
      indicatorReady = true;
      tabIndicator.style.left = toLeft + "px";
      return;
    }

    const fromLeft = tabIndicator.offsetLeft;
    const fromWidth = tabIndicator.offsetWidth;
    if (fromLeft === toLeft) return;

    // comet trail: a fading, shrinking ghost left at the old spot
    const ghost = document.createElement("div");
    ghost.className = "tab-trail-ghost";
    ghost.style.left = fromLeft + "px";
    ghost.style.width = fromWidth + "px";
    ghost.style.background = getComputedStyle(tabIndicator).backgroundColor;
    tabIndicator.insertAdjacentElement("beforebegin", ghost);
    requestAnimationFrame(() => { ghost.style.opacity = "0"; ghost.style.transform = "scale(.4)"; });
    setTimeout(() => ghost.remove(), 420);

    // liquid stretch: the indicator spans from old to new position first,
    // like it's being pulled, then contracts back to a round pill once it
    // arrives — a real shape change, not just a slide
    const stretchLeft = Math.min(fromLeft, toLeft);
    const stretchWidth = Math.abs(toLeft - fromLeft) + 46;
    tabIndicator.style.transition = "left .16s ease-out, width .16s ease-out";
    tabIndicator.style.left = stretchLeft + "px";
    tabIndicator.style.width = stretchWidth + "px";
    clearTimeout(tabIndicator._settleTimer);
    tabIndicator._settleTimer = setTimeout(() => {
      tabIndicator.style.transition = "left .22s var(--spring), width .22s var(--spring)";
      tabIndicator.style.left = toLeft + "px";
      tabIndicator.style.width = "46px";
    }, 160);
  }

  // Permanently floating over content, it kept landing on top of a photo's
  // caption or a section's own text — there's nowhere fixed to pin it that
  // never collides with something underneath. Auto-hiding it (shown only
  // near the top of a scroll pause, or scrolling up to go find it) means it's
  // only ever on screen when the page is still, not fighting live content.
  // Arriving at a new section is the one exception: it's forced back on
  // screen briefly so the indicator's slide into place is actually seen,
  // then left to the scroll-direction rule again — except About and Contact,
  // which are each one deliberately full-screen, carefully centred "page"
  // rather than a long scroll; a peek there reliably lands on the social
  // pills or the bio text, so those two don't get one, same as the hero.
  // Tapping a tab is its own case: the user already knows where they're
  // headed, so once the jump lands it should go straight back to hidden
  // instead of peeking — the peek is for confirming where organic scrolling
  // landed you, which a deliberate tap doesn't need.
  let onFullPage = true, menuOpen = false, lastY = window.scrollY, scrolledDown = false, peeking = false, peekTimer, justTapped = false, tapTimer, atFooter = false, footerPeeking = false, footerPeekTimer;
  function syncTabbar() {
    const scrollingDown = window.scrollY > lastY + 4;
    const scrollingUp = window.scrollY < lastY - 4;
    if (scrollingDown) scrolledDown = true;
    else if (scrollingUp || window.scrollY < 40) scrolledDown = false;
    lastY = window.scrollY;
    // reaching the true end of the page is a peek like any other — shown
    // briefly to confirm the quick-nav is there, not left on screen for as
    // long as someone happens to be reading the footer
    const footerShow = atFooter && footerPeeking;
    tabbar.classList.toggle("hide", justTapped || menuOpen || (!footerShow && (onFullPage || (!peeking && scrolledDown))));
  }
  window.addEventListener("scroll", syncTabbar, { passive: true });

  const tabIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        const link = tabLinks.find((l) => l.dataset.tab === id);
        tabLinks.forEach((l) => l.classList.toggle("active", l === link));
        moveIndicator(link);
        if (justTapped || id === "about" || id === "contact") return;
        peeking = true;
        syncTabbar();
        clearTimeout(peekTimer);
        peekTimer = setTimeout(() => { peeking = false; syncTabbar(); }, 1100);
      });
    },
    { rootMargin: "-40% 0px -40% 0px" }
  );
  tabSections.forEach((s) => tabIo.observe(s));

  const fullPageIds = new Set();
  const fullPageIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => { en.isIntersecting ? fullPageIds.add(en.target.id) : fullPageIds.delete(en.target.id); });
      onFullPage = fullPageIds.size > 0;
      syncTabbar();
    },
    { threshold: 0.5 }
  );
  [heroSection, $("#about"), $("#contact")].filter(Boolean).forEach((s) => fullPageIo.observe(s));

  const footerEl = $("footer");
  if (footerEl) {
    const footerIo = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        atFooter = en.isIntersecting;
        // sits just above the footer rather than over it, whatever its height is
        tabbar.style.bottom = atFooter ? `${footerEl.getBoundingClientRect().height + 16}px` : "";
        clearTimeout(footerPeekTimer);
        if (atFooter) {
          footerPeeking = true;
          syncTabbar();
          footerPeekTimer = setTimeout(() => { footerPeeking = false; syncTabbar(); }, 2000);
        } else {
          footerPeeking = false;
          syncTabbar();
        }
      }),
      { threshold: 0.95 }
    );
    footerIo.observe(footerEl);
  }
  if (menuTrigger) {
    const obs = new MutationObserver(() => { menuOpen = menuPanel.classList.contains("open"); syncTabbar(); });
    obs.observe(menuPanel, { attributes: true, attributeFilter: ["class"] });
  }

  // Tapping About (or Contact) from down near the footer could land a
  // little off — the phone's address bar tends to reappear as you scroll
  // up out of the footer, shrinking the viewport mid-scroll after the
  // browser already computed where "aligned to the top" meant on the
  // taller, toolbar-hidden viewport it started from. A corrective snap
  // once the scroll has had time to settle fixes the drift without
  // needing to detect the toolbar change directly.
  function navigateToTab(link) {
    const targetEl = $("#" + link.dataset.tab);
    if (!targetEl) return;
    targetEl.scrollIntoView({ behavior: "smooth" });
    // checked more than once, instantly rather than smoothly — a single
    // check risked firing before the toolbar had actually finished
    // reappearing (correcting too early, then drifting again right after),
    // and an "auto" corrective scroll inherits the site's smooth-scroll
    // default, which is a second slow animation stacked on the first.
    navigateToTab._timers?.forEach(clearTimeout);
    navigateToTab._timers = [500, 900, 1400].map((delay) =>
      setTimeout(() => {
        const top = targetEl.getBoundingClientRect().top;
        if (Math.abs(top) > 2) window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
      }, delay)
    );
  }

  // a tap-feel cue — this is the one spot on the site styled like a native
  // app's tab bar, so it's the one spot that gets a native-style haptic tick,
  // a ring that bursts outward from the tap, and the icon itself popping with
  // a little spring overshoot instead of just swapping color
  let justScrubbed = false;
  function tapFeedback(l) {
    haptic();
    const ripple = document.createElement("span");
    ripple.className = "tab-ripple";
    l.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
    l.classList.remove("pop");
    void l.offsetWidth;
    l.classList.add("pop");
    // hiding is held off until the pop/ripple have actually played out —
    // doing it immediately cut the feedback short, fading the whole bar out
    // from underneath an animation that was only a third of the way through
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => {
      justTapped = true;
      syncTabbar();
      tapTimer = setTimeout(() => { justTapped = false; syncTabbar(); }, 1200);
    }, 550);
  }
  tabLinks.forEach((l) => l.addEventListener("click", (e) => {
    // a drag that just finished already navigated and gave its own feedback —
    // the synthetic click a touch gesture fires afterward would otherwise
    // double up both
    if (justScrubbed) { e.preventDefault(); justScrubbed = false; return; }
    e.preventDefault();
    tapFeedback(l);
    navigateToTab(l);
  }));

  // ---------------- swipe-to-scrub: drag across the bar instead of tapping ----------------
  // a real native-control gesture, not just a prettier animation — the finger
  // scrubs live through sections with a tick at each one, snapping to wherever
  // it's released instead of needing a separate tap per section.
  let scrubStartX = null, scrubActive = false, scrubLastTab = null;
  tabbar.addEventListener("touchstart", (e) => {
    scrubStartX = e.touches[0].clientX;
    scrubActive = false;
  }, { passive: true });
  tabbar.addEventListener("touchmove", (e) => {
    const dx = e.touches[0].clientX - scrubStartX;
    if (!scrubActive && Math.abs(dx) > 8) scrubActive = true;
    if (!scrubActive) return;
    e.preventDefault();
    const x = e.touches[0].clientX;
    let closest = null, closestDist = Infinity;
    tabLinks.forEach((l) => {
      const r = l.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < closestDist) { closestDist = d; closest = l; }
    });
    if (closest && closest !== scrubLastTab) {
      scrubLastTab = closest;
      haptic(3);
      tabLinks.forEach((l) => l.classList.toggle("active", l === closest));
      moveIndicator(closest);
    }
  }, { passive: false });
  tabbar.addEventListener("touchend", () => {
    if (scrubActive && scrubLastTab) {
      justScrubbed = true;
      tapFeedback(scrubLastTab);
      navigateToTab(scrubLastTab);
    }
    scrubActive = false; scrubLastTab = null;
  }, { passive: true });
}

// magnetic pull on the social pills — same S5 concept from the social-links demo
$$(".menu-panel-social a").forEach((a) => {
  a.addEventListener("mousemove", (e) => {
    const r = a.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    a.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
  });
  a.addEventListener("mouseleave", () => { a.style.transform = ""; });
});

/* ---------------- scroll reveals (IntersectionObserver) ---------------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: 0.15 });
$$(".reveal-up, .section-divider").forEach((el) => io.observe(el));

// About's photo develops in every time it's scrolled into view, not just the
// first — unlike the reveals above, which read as "done" once and shouldn't repeat,
// this is a deliberate effect (demoed as combo "18" on mobile, "31" on desktop) that's
// the point of the section each time you return to it, so the class is removed on
// exit instead of unobserving. Covers both the mobile develop-in photo and the
// desktop stacked ghost/front composition.
const aboutPhotoIo = new IntersectionObserver((entries) => {
  entries.forEach((en) => en.target.classList.toggle("in", en.isIntersecting));
}, { threshold: 0.15 });
$$(".about-mobile-photo, .about-photos").forEach((el) => aboutPhotoIo.observe(el));

/* ---------------- about bio: reveal word-by-word ---------------- */
$$(".word-wave").forEach((p) => {
  const src = document.createElement("div");
  src.innerHTML = p.innerHTML;
  const wrap = (node) => {
    const out = [];
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (w.trim() === "") { out.push(document.createTextNode(w)); }
          else { const s = document.createElement("span"); s.textContent = w; s.className = "wv"; out.push(s); }
        });
      } else {
        const b = document.createElement(n.nodeName);
        b.className = n.className || "";
        wrap(n).forEach((c) => b.appendChild(c));
        out.push(b);
      }
    });
    return out;
  };
  p.innerHTML = "";
  wrap(src).forEach((n) => p.appendChild(n));
  const words = p.querySelectorAll(".wv, b");
  words.forEach((w, i) => {
    w.style.display = "inline-block"; w.style.opacity = "0"; w.style.transform = "translateY(10px)";
    w.style.transition = `opacity .5s ease ${i * 0.025}s, transform .5s cubic-bezier(.16,1,.3,1) ${i * 0.025}s`;
  });
  const wio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        words.forEach((w) => { w.style.opacity = "1"; w.style.transform = "none"; });
        wio.unobserve(e.target);
      }
    });
  }, { threshold: .4 });
  wio.observe(p);
});

/* ---------------- hero name: magnetic letters ----------------
   each letter nudges up and scales slightly as the cursor passes near it,
   decaying with distance — on the parent .focus span, not these new letter
   spans, so it never fights the entrance blur-in transition already there. */
if (!isMobileHero && window.matchMedia("(hover: hover)").matches) {
  $$(".hero-name .focus").forEach((el) => {
    const src = document.createElement("div");
    src.innerHTML = el.innerHTML;
    const wrapLetters = (node) => {
      const out = [];
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          [...n.textContent].forEach((ch) => {
            if (ch.trim() === "") { out.push(document.createTextNode(ch)); }
            else { const s = document.createElement("span"); s.textContent = ch; s.className = "letter"; out.push(s); }
          });
        } else {
          const b = document.createElement(n.nodeName);
          b.className = n.className || "";
          wrapLetters(n).forEach((c) => b.appendChild(c));
          out.push(b);
        }
      });
      return out;
    };
    el.innerHTML = "";
    wrapLetters(src).forEach((n) => el.appendChild(n));
  });
  const letters = $$(".hero-name .letter");
  if (letters.length) {
    document.addEventListener("mousemove", (e) => {
      letters.forEach((l) => {
        const r = l.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        const pull = Math.max(0, 1 - dist / 130);
        l.style.transform = pull > 0 ? `translateY(${-pull * 10}px) scale(${1 + pull * 0.18})` : "none";
      });
    });
  }
}

/* ---------------- uniform grid: every tile the same shape, cropped to fit ---------------- */
const canHover = window.matchMedia("(hover: hover)").matches;
function buildGrid(gridEl, list) {
  gridEl.innerHTML = "";
  list.forEach((p) => {
    const t = document.createElement("button");
    t.type = "button"; t.className = "tile";
    t.dataset.file = p.file;
    t.setAttribute("aria-label", `Open ${p.title}`);
    // each tile's own scatter angle + a slight random delay, so a whole row
    // crossing the reveal threshold at once still tosses in staggered rather
    // than snapping into place together
    t.style.setProperty("--rot", (Math.random() * 16 - 8).toFixed(1) + "deg");
    t.style.transitionDelay = Math.round(Math.random() * 120) + "ms";
    const tilt = document.createElement("div");
    tilt.className = "tile-tilt";
    const img = document.createElement("img");
    img.alt = p.title; img.loading = "lazy"; img.decoding = "async";
    img.sizes = "(max-width:640px) 45vw, (max-width:1000px) 30vw, 22vw";
    img.srcset = `${small(p)} 800w, ${big(p)} 1600w`;
    img.src = small(p);
    const done = () => img.classList.add("loaded");
    img.addEventListener("load", done);
    if (img.complete) done();
    const cap = document.createElement("span");
    cap.className = "tile-cap";
    cap.innerHTML = `<span class="cap-title">${p.title}</span>${p.tag ? `<span class="brand">${p.tag}</span>` : ""}`;
    tilt.appendChild(img);
    t.append(tilt, cap);
    t.addEventListener("click", () => { haptic(); openViewer(list, list.indexOf(p), t); });
    if (canHover) {
      t.addEventListener("mouseenter", () => t.classList.add("tilting"));
      t.addEventListener("mousemove", (e) => {
        const r = t.getBoundingClientRect();
        const fx = (e.clientX - r.left) / r.width - 0.5;
        const fy = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `rotateY(${fx * 8}deg) rotateX(${-fy * 8}deg)`;
      });
      t.addEventListener("mouseleave", () => {
        tilt.style.transform = "rotateY(0) rotateX(0)";
        t.classList.remove("tilting");
      });
    }
    io.observe(t);
    gridEl.appendChild(t);
  });
}

/* splits WORK into its categories and builds one labelled, uniform grid per category,
   plus a quick-jump nav of pills that tracks which category is in view */
function buildCategorizedGrid(containerEl, navEl, list, categories) {
  containerEl.innerHTML = "";
  if (navEl) navEl.innerHTML = "";
  const blocks = [];
  categories.forEach((cat) => {
    const items = list.filter((p) => p.cat === cat.key);
    if (!items.length) return;
    const section = document.createElement("div");
    section.className = "cat-block";
    section.id = `cat-${cat.key}`;
    section.innerHTML = `
      <div class="cat-head reveal-up">
        <span class="cat-head-label">${cat.label}</span>
        <span class="cat-head-count" data-count="${items.length}">00</span>
      </div>
      <div class="grid"></div>`;
    containerEl.appendChild(section);
    const headEl = section.querySelector(".cat-head");
    io.observe(headEl);
    const countEl = section.querySelector(".cat-head-count");
    const countUp = () => {
      const target = Number(countEl.dataset.count);
      let n = 0;
      const step = () => {
        n++; countEl.textContent = String(n).padStart(2, "0");
        if (n < target) setTimeout(step, 70);
      };
      step();
    };
    const countIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { countUp(); countIo.disconnect(); } });
    }, { threshold: 0.6 });
    countIo.observe(headEl);
    buildGrid(section.querySelector(".grid"), items);
    blocks.push(section);

    if (navEl) {
      const a = document.createElement("a");
      a.href = `#cat-${cat.key}`; a.textContent = cat.label.replace(/&amp;/g, "&");
      a.className = "cat-nav-pill"; a.dataset.hover = "";
      navEl.appendChild(a);
    }
  });

  if (navEl && blocks.length) {
    const navLinks = $$(".cat-nav-pill", navEl);
    const activeIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const idx = blocks.indexOf(en.target);
        if (idx === -1) return;
        if (en.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove("active"));
          navLinks[idx].classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    blocks.forEach((b) => activeIo.observe(b));
  }
}

buildCategorizedGrid($("#work-grid"), $("#work-cat-nav"), WORK, WORK_CATEGORIES);
buildGrid($("#tech-grid"), TECH);

/* ---------------- lightbox viewer ---------------- */
const viewer = $("#viewer");
const vImg = $("#v-img");
const vFilmstrip = $("#v-filmstrip");
let vList = [], vIndex = 0, lastFocus = null;

function buildFilmstrip() {
  vFilmstrip.innerHTML = "";
  vList.forEach((p, i) => {
    const th = document.createElement("div");
    th.className = "v-thumb";
    th.innerHTML = `<img src="${small(p)}" alt="${p.title}" loading="lazy">`;
    th.addEventListener("click", () => { vIndex = i; renderViewer(true); });
    vFilmstrip.appendChild(th);
  });
}
function updateFilmstripActive() {
  $$(".v-thumb", vFilmstrip).forEach((el, i) => {
    const active = i === vIndex;
    el.classList.toggle("active", active);
    if (active) el.scrollIntoView({ block: "nearest", inline: "center" });
  });
}
function renderViewer(animate) {
  const p = vList[vIndex];
  const vInfo = $("#v-info");
  const apply = () => {
    vImg.src = big(p); vImg.alt = p.title;
    $("#v-title").innerHTML = `${p.title}${p.tag ? `<span class="v-tag">${p.tag}</span>` : ""}`;
    $("#v-count").innerHTML = `<b>${String(vIndex + 1).padStart(2, "0")}</b> / ${String(vList.length).padStart(2, "0")}`;
    vImg.classList.remove("out");
    vInfo.classList.remove("out");
    updateFilmstripActive();
  };
  // the caption now fades/rises with the image instead of just snapping to the
  // new text mid-crossfade — the two were changing at different speeds before
  if (animate && !reduceMotion) {
    vImg.classList.add("out");
    vInfo.classList.add("out");
    setTimeout(apply, 200);
  } else apply();
  [1, -1].forEach((d) => { const n = new Image(); n.src = big(vList[(vIndex + d + vList.length) % vList.length]); });
}
function step(d) { haptic(6); vIndex = (vIndex + d + vList.length) % vList.length; renderViewer(true); }

/* ---------------- shared-element open/close: the image visibly grows out of the
   tile you tapped instead of a generic fade-in overlay appearing out of nowhere
   (the same trick Photos/Instagram use), and shrinks back into it on close. ---------------- */
let vGridEl = null;
function containRect(naturalW, naturalH) {
  const maxW = window.innerWidth * 0.88, maxH = window.innerHeight * 0.8;
  const w = maxW / maxH > naturalW / naturalH ? maxH * (naturalW / naturalH) : maxW;
  const h = maxW / maxH > naturalW / naturalH ? maxH : maxW / (naturalW / naturalH);
  return { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
}
function deltaTransform(fromRect, toRect) {
  const sx = fromRect.width / toRect.width, sy = fromRect.height / toRect.height;
  const tx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
  const ty = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
  return `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`;
}
function findTileFor(p) {
  if (!vGridEl) return null;
  return vGridEl.querySelector(`.tile[data-file="${CSS.escape(p.file)}"] img`);
}
function openViewer(list, i, originEl) {
  vList = list; vIndex = i; lastFocus = document.activeElement;
  vGridEl = originEl ? originEl.parentElement : null;
  buildFilmstrip();
  renderViewer(false);
  viewer.hidden = false;
  document.documentElement.style.overflow = "hidden";
  $("#v-close").focus();

  const originImg = originEl && originEl.querySelector("img");
  if (!reduceMotion && originImg && originImg.naturalWidth) {
    const fromRect = originImg.getBoundingClientRect();
    const toRect = containRect(originImg.naturalWidth, originImg.naturalHeight);
    viewer.classList.add("open");
    vImg.classList.add("morphing");
    vImg.style.transition = "none";
    vImg.style.transform = deltaTransform(fromRect, toRect);
    // a double rAF (wait-then-wait-again) to get past the "none" transition was
    // unreliable on real mobile browsers — it sometimes snapped straight to the
    // end state with no visible motion at all. Forcing a synchronous reflow right
    // here is the standard, dependable way to make the browser actually commit
    // the starting transform before the animated one is allowed to take over.
    void vImg.offsetWidth;
    vImg.style.transition = "transform .45s var(--ease)";
    vImg.style.transform = "none";
    setTimeout(() => { vImg.classList.remove("morphing"); vImg.style.transition = ""; }, 460);
  } else {
    viewer.classList.add("open");
  }
}
function closeViewer() {
  const p = vList[vIndex];
  const targetImg = p && findTileFor(p);
  document.documentElement.style.overflow = "";
  if (lastFocus) lastFocus.focus();
  if (!reduceMotion && targetImg) {
    const toRect = targetImg.getBoundingClientRect();
    const fromRect = vImg.getBoundingClientRect();
    viewer.classList.remove("open");
    vImg.classList.add("morphing");
    vImg.style.transition = "transform .4s var(--ease)";
    vImg.style.transform = deltaTransform(toRect, fromRect);
    setTimeout(() => {
      viewer.hidden = true;
      vImg.classList.remove("morphing");
      vImg.style.transition = ""; vImg.style.transform = "";
    }, 400);
  } else {
    viewer.classList.remove("open");
    setTimeout(() => { viewer.hidden = true; }, reduceMotion ? 0 : 320);
  }
}
$("#v-close").addEventListener("click", () => { haptic(); closeViewer(); });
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

/* ---------------- magnetic buttons: pills pull toward the cursor as it approaches, then spring back ----------------
   the pull and the reach are both capped so that two neighbouring pills (e.g. the email + Instagram
   buttons in Contact) can never be pulled far enough to touch each other, even from the gap between them. */
if (canHover) {
  const magnets = $$(".pill").map((btn) => ({ btn, inside: false }));
  const MAGNET_RADIUS = 36;
  const MAX_PULL = 14;
  const clamp = (v) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v));
  window.addEventListener("mousemove", (e) => {
    magnets.forEach((m) => {
      const r = m.btn.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const reach = MAGNET_RADIUS + Math.min(r.width, r.height) / 2;
      if (Math.hypot(dx, dy) < reach) {
        m.inside = true;
        m.btn.style.transform = `translate(${clamp(dx * 0.25)}px, ${clamp(dy * 0.3)}px)`;
      } else if (m.inside) {
        m.inside = false;
        m.btn.style.transform = "translate(0,0)";
      }
    });
  });
}
