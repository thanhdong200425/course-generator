// Shared helpers for the option pages: icons, theme, reduced motion, and small Motion helpers.
// Motion is the vanilla build of the same library the app uses (window.Motion, version 15.0.3).

const ICONS = {
  home: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  spark: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  slides: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  gear: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  upload: '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  grip: '<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  replay: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
}

/** Inline SVG icon (Lucide paths). */
function icon(name, cls = "") {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ""}</svg>`
}

/** Replace every <i data-icon="name" data-size="sm"> with an SVG. */
function hydrateIcons(root = document) {
  root.querySelectorAll("i[data-icon]").forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, el.dataset.size ?? "")
  })
}

// ---------- Theme ----------
function setupTheme(button) {
  const apply = (dark) => {
    document.documentElement.classList.toggle("dark", dark)
    button.innerHTML = icon(dark ? "moon" : "sun")
    button.setAttribute("aria-label", dark ? "Dark theme (click for light)" : "Light theme (click for dark)")
  }
  const fromHash = /dark/.test(location.hash)
  apply(fromHash || matchMedia("(prefers-color-scheme: dark)").matches)
  button.addEventListener("click", () => apply(!document.documentElement.classList.contains("dark")))
}

// ---------- Reduced motion ----------
// Real OS setting, plus a checkbox on the page to try it without changing the OS.
let forceReduced = false
const reduced = () => forceReduced || matchMedia("(prefers-reduced-motion: reduce)").matches
function setupReducedToggle(input) {
  input.checked = reduced()
  document.documentElement.classList.toggle("reduce", input.checked)
  input.addEventListener("change", () => {
    forceReduced = input.checked
    // The "reduce" class stops the CSS loops (spinners, moving bars) too.
    document.documentElement.classList.toggle("reduce", input.checked)
  })
}

// ---------- Motion helpers ----------
const { animate, stagger, press, inView } = window.Motion
const SPRING = { type: "spring", stiffness: 380, damping: 30 }
const SOFT = { type: "spring", stiffness: 220, damping: 24 }

/** Fade + rise children in, one after another. */
function enter(els, { y = 14, delay = 0 } = {}) {
  const list = Array.from(els)
  if (!list.length) return
  if (reduced()) { list.forEach((e) => { e.style.opacity = 1; e.style.transform = "none" }); return }
  return animate(list, { opacity: [0, 1], y: [y, 0] }, { ...SOFT, delay: stagger(0.06, { startDelay: delay }) })
}

/** Spring press on everything that matches (scale 0.95, back with overshoot). */
function pressFeedback(selector, scale = 0.95) {
  press(selector, (el) => {
    if (reduced() || el.disabled) return
    animate(el, { scale }, { type: "spring", stiffness: 600, damping: 30 })
    return () => animate(el, { scale: 1 }, { type: "spring", stiffness: 500, damping: 14 })
  })
}

/** Count a number up from 0 when it scrolls into view. */
function countUp(el, to, suffix = "") {
  if (reduced()) { el.textContent = to + suffix; return }
  animate(0, to, { duration: 0.9, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = Math.round(v) + suffix) })
}

/**
 * Move a highlight pill under the active item (the "shared layout" effect).
 * In React this is <motion.span layoutId="nav-pill" />; here we measure and spring it.
 */
function movePill(pill, target, { instant = false } = {}) {
  const host = pill.offsetParent
  if (!host || !target) return
  const a = host.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const to = { x: b.left - a.left + host.scrollLeft, y: b.top - a.top + host.scrollTop, width: b.width, height: b.height }
  if (instant || reduced() || !pill.dataset.placed) {
    // duration 0 (not style.transform): Motion must own x/y, or the next spring starts from 0.
    animate(pill, to, { duration: 0 })
    pill.dataset.placed = "1"
    return
  }
  animate(pill, { x: to.x, y: to.y, width: to.width, height: to.height }, { type: "spring", stiffness: 420, damping: 34 })
}
