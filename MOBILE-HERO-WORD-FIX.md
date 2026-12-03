# Mobile hero cycling-word: debugging log

Every bug hit today while getting the mobile hero's cycling word (SMARTPHONES /
AI / FUTURE / TECH, behind the photo) to match the approved sandbox reference,
in the order they came up, and how each cause was actually found — not just the
fix. Kept because this took a full day across several wrong turns; the next
time something in this area looks "off," read this before re-diagnosing from
scratch.

Reference used throughout: `~/projects/hero-options/mobile-hero-final.html#P1c`,
the sandbox's approved candidate. Every claim below was checked by actually
measuring the live DOM with Playwright (`getBoundingClientRect`,
`getComputedStyle`) and/or screenshotting it — not by reading the code and
assuming it was right.

## Bug 1 — the cycling word's font-size didn't match the approved sandbox

**Symptom:** the mobile word looked a slightly different size than the sandbox's
P1c reference at the same width.

**How it was found:** read the actual computed `font-size` off both pages at the
same viewport width with `getComputedStyle`, rather than comparing the two
`clamp()` expressions by eye. Real site: `clamp(28px, 9.7vw, 44px)`; sandbox:
`clamp(34px, 12.5cqw, 54px)`. Different-looking expressions, but at the widths
checked they resolved to 37.83px vs 37.85px — a 0.02px difference, i.e. already
matching. The clamp values themselves don't need to be identical between the
two files because they're resolving against different bases (see Bug 2 below) —
what has to match is the resolved pixel size, and it did.

**Outcome at the time:** not a bug — ruled out correctly by measuring the
resolved value instead of the source expression.

**Came back for real, later the same day:** the `placeWord()` rewrite (Bug 7)
changed `MOBILE_WORD_SIZE` to `clamp(32px, 10.7vw, 50px)` as part of that
rework, without re-checking the resolved size against the sandbox — and this
time it actually was wrong: 41.73px vs the sandbox's 37.85px at 390px wide, a
real ~10% oversize, found the same way (measuring both resolved values side by
side). Fixed by reverting to the already-verified `clamp(28px, 9.7vw, 44px)`.
The lesson from the first pass (compare resolved pixels, not clamp source) is
what caught this — but only because it was applied *again* after a later
change, not assumed to still hold from the first check.

## Bug 2 — considered, and correctly rejected: `cqw` vs `vw`

The sandbox's hero uses `container-type:inline-size` so its `WORD_SIZE` can be
expressed in `cqw` (container-query width), while the real site's hero uses
plain `vw`. Tempting to assume this was a bug — it isn't, once measured: the
sandbox's hero has 40px of horizontal padding, so its container width for `cqw`
purposes is `heroWidth − 40`, while the real site's `#hero` has zero padding and
spans the full viewport. Tried adding `container-type` to the real `#hero`
anyway to make the units line up conceptually — reverted it, because `cqw` on a
zero-padding container resolves to the exact same number as `vw` there, so it
would have changed nothing except adding an unused container context. Recorded
here so it isn't re-tried and re-reverted next time.

## Bug 3 — a sandbox demo variant broke its own centering (never shipped)

**Where:** `~/projects/hero-options/mobile-hero-v2.html` — a sandbox-only
mistake, caught before it reached the real site, but the same root cause as
Bug 4 below and worth keeping next to it.

**What happened:** simplified the real site's hero-photo markup down to a
single `<img>` carrying both an inline `transform:translateX(-50%)` (centering)
*and* a stylesheet `animation:breathe{...transform:scale()...}` (the looping
"breathing" effect), "for simplicity." A running CSS animation's keyframe value
for a property always wins over any other declaration for that same property —
including inline styles — for as long as the animation runs. Since the
breathing animation is `infinite`, it permanently overwrote the centering
transform, and the photo rendered off-centre.

**Why the real site doesn't have this bug:** `css/style.css` already splits
this into three nested layers on purpose — `.hero-photo-parallax` (owns
centering), `.hero-photo-breathe` (owns the looping animation),
`.hero-cutout` img (owns the one-time entrance transition) — specifically so no
two transform-driven concerns ever share one element. The demo had collapsed
that apart "for simplicity" without noticing the comment explaining why it was
there.

**Also recorded in memory** as `kushalgowda-portfolio-transform-conflict-mistake`,
because the first response to the user reporting "not centered" was — again —
to blame caching (added `no-store` headers, suggested hard refresh/incognito)
across several turns before actually measuring the rendered DOM. Same mistake
as Bug 4's first theory, below, on a different element, on a different day in
the same project.

**Rule going forward:** never put more than one transform-affecting concern
(positioning, a looping animation, a one-time transition) on the same element.
Before collapsing a nested-wrapper pattern "for simplicity" in a demo, check
whether a comment explains why the nesting is there.

## Bug 4 — a word could render off-centre with no warning

**Symptom:** SMARTPHONES (the one centred word) wasn't landing at centre.

**Wrong first theory:** browser/server cache. Spent several turns suggesting hard
refresh, `no-store` headers, incognito — all wrong, and the user kept saying so.
(See `MEMORY.md` / `kushalgowda-portfolio-transform-conflict-mistake.md` — this
exact mistake, blaming cache before measuring, had already happened once before
in this project and happened again here.)

**Real cause, found by instrumenting the DOM directly:**
`getComputedStyle(el).transform` was read as the raw matrix — this is the only
way to know what the browser actually resolved, as opposed to what the
stylesheet/custom-property *says*. It showed zero horizontal translation even
though `getPropertyValue('--wtx')` correctly read back `"-50%"`. In this
particular code path a CSS custom property holding a percentage, fed through
`transform:translate(var(--wtx), ...)`, was not resolving.

**Fix:** stopped feeding a percentage through a custom property into
`translate()`; compute the exact pixel position in JS with
`getBoundingClientRect()` and set it as a literal `left`/`top`, every time.

**Caveat found later:** re-tested the identical pattern in isolation afterward
(`transform:translate(var(--wtx,0),0)` with `--wtx:-50%`) and it resolved fine.
So the percentage-in-custom-property mechanism itself is not reliably broken —
something else in that specific moment was the actual cause, most likely stale
state from mid-refactor, not the mechanism in general. Left the pixel-based
approach in place anyway since it's simpler to reason about and already
verified correct; don't assume the underlying mechanism is unsafe elsewhere.

## Bug 5 — the overflow safety net only checked two sides

The original guard (`fitWord`) only checked left/right overflow against the
hero's bounds. A word anchored near the top/bottom, or one that wrapped to a
second line, could clip vertically with nothing catching it. Fixed by checking
all four edges (`top`, `bottom`, `left`, `right`) with a 10px margin.

## Bug 6 — the overflow guard under-corrected by half

**Symptom (from the user's real screenshots):** FUTURE clipped on the right
(missing "FUT", only "...URE" visible), TECH clipped on the left (missing "TE",
only ":CH" visible). My own automated checks at the time said everything was
fine — a real, measured contradiction, not something to wave away as "must be
your cache" again.

**How it was actually found:** re-ran the exact same measurement
(`getBoundingClientRect()` on the hero, the photo, and every individual `.flap`
tile) against the *live* server, not trusting the earlier "clean" run. At
390×844, FUTURE's right edge measured **384.25px** against a hero that's 390
wide with a 10px margin (so the limit is 380px) — clipped by 4.25px, letter by
letter, exactly where the screenshots showed it.

**Root cause:** the safety net shrank the word by scaling it *from its centre*
(`transform-origin:center center`). When the overflow is one-sided (true for
every word except the centred SMARTPHONES), scaling from the centre only pulls
the overflowing edge in by **half** the correction needed — the other half of
the shrink is spent pulling in the opposite edge, which was already fine.
Worked out on paper against the measured numbers: 8.44px of overflow needed
correcting, the computed scale factor only removed 4.2px, leaving exactly the
4.25px of clipping seen in the screenshot.

**Fix:** stopped computing scale from "how much did the natural box overflow"
and instead computed it from "how much room is there between the anchor point
and the *nearest* edge" — which is immune to the half-correction error by
construction.

## Bug 7 — centre-anchoring wasn't actually the approved design

**Symptom:** after fixing bugs 4–6, nothing clipped anymore, but AI/FUTURE/TECH
still didn't look right — not touching the body the way P1c does. The user
flagged this as "SMARTPHONES also has an issue" (it didn't clip, but the
underlying model was still wrong for the other three, and it was worth
re-checking all four rather than assuming SMARTPHONES was fine because the
numbers happened to be in bounds).

**How it was found:** went back and actually read the sandbox's own config
(`WORD_CONFIG` in `mobile-hero-final.html`) instead of continuing to patch the
port. It anchors AI/FUTURE/TECH from a fixed **edge** (`transform-origin:
"left center"` or `"right center"`), not a centre point — only SMARTPHONES is
centred. Anchoring by edge means that edge always lands at the same spot next
to the body regardless of word length or shrink; a centre-point scheme (what
had been built on the real site) lets the near edge drift even when the centre
itself is "correct," which is why it never quite matched the reference no
matter how precisely the centre was calibrated.

**Fix:** re-measured the real anchor fractions directly off rendered P1c (not
off the config's own authored percentages, which are relative to the *sandbox's*
`.hero` box and don't transfer 1:1 to the real site's differently-proportioned
hero) — specifically, each word's anchor edge and vertical centre as a fraction
of the **photo's own rendered box**, which does transfer across different hero
proportions. Rewrote `placeWord()` in `js/main.js` to anchor left/right/centre
per word exactly like the sandbox, with `transform-origin` set to match so
shrinking never drags the anchor away from the body.

## How every one of these was actually confirmed, not just asserted

1. Measured the real server (`localhost:5500`) with a scripted, fresh Playwright
   browser — never trusted a single run; the first capture after page load was
   usually unreliable (headless Chromium throttles timers on a backgrounded tab,
   so a "word" sampled too early is often still the pre-cycle empty state, not a
   bug — worth knowing before reading a blank capture as a failure).
2. Pulled exact per-letter coordinates (`.flap` tiles, not just the parent word
   box) and compared them against the hero's bounds, numerically.
3. Took real screenshots and looked at them, cropped tightly to the word's own
   bounding box where the full-page screenshot was ambiguous (e.g. a decorative
   `.hero-scanline` crossing the same row as FUTURE looked like a clipped extra
   character at full-page scale; cropping showed FUTURE was fully intact).
4. Tested at three widths — 390×844, 430×932 (~6.8"), 360×800 — every time,
   since a fix that only works at one width isn't actually fixed.
5. Compared against screenshots of the sandbox's own P1c rendering at the same
   width, not just against the hero's numeric bounds — "doesn't clip" and
   "matches the approved look" are different bars, and bug 7 only showed up by
   checking the second one.

## Where things stand

`js/main.js`, `MOBILE_WORD_CONFIG` — one entry per word, each with `yFrac` and
`xFrac` as a fraction of the photo's own box, plus `anchor: "left" | "right" |
"center"`. `placeWord()` converts that to a live pixel position and a safety-net
scale every time a word is shown, re-measuring the actual photo and hero
rectangles at that moment — works whatever the photo's own rendered size turns
out to be on the device actually being used, not just the one size it was
checked against.
