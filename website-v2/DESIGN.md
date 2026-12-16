# DESIGN.md — website-v2 (teacher app)

Style: **B · Playful rounded**, **Blue** palette. Source preview: `website/docs/redesign/style-options.html#b-light-blue`.
This file holds the rules for this app. The values live in `src/index.css`.

## Goal

- More white space, less noise. A teacher should see the main action at once.
- Soft and rounded. Every tap gives feedback.
- Light and dark themes. Check both for every screen.

## Tokens (src/index.css)

- Use the shadcn token names: `background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`.
  - `muted` is a **background** color. `muted-foreground` is the soft text color.
  - `accent` is a soft blue background (icon tiles, hover). `accent-foreground` is its text.
- Extra tokens for this style:

| Token | Use |
|---|---|
| `primary-edge` | Darker bottom edge of solid buttons and the active nav pill |
| `hero`, `hero-edge`, `hero-foreground`, `hero-muted` | The one colored hero card per screen |
| `progress` | Amber fill of progress bars |
| `success` / `success-soft`, `warning` / `warning-soft`, `destructive-soft` | Status text and soft backgrounds |
| `shadow-card` | Card shadow (light). Dark cards use a 1px ring instead |

- No raw hex colors in components. Use a token or add one to `index.css` (light **and** dark).
  - Exception: brand logos (for example `components/icons/GoogleIcon.tsx`).
- Text contrast: 4.5:1 or more for every text pair, in both themes.

## Type

- Font: Nunito Variable (self-hosted, has Vietnamese).
- Body: 14–16px. Labels: 12px minimum. Line height 1.5 (Vietnamese stacked diacritics need ≥ 1.4).
- Titles: `font-extrabold tracking-tight`. Page title `text-3xl`/`md:text-4xl`. Card title `text-lg`.

## Shape

- `--radius: 1rem`. The radius scale multiplies it (`rounded-xl` ≈ 22px, `rounded-4xl` ≈ 42px).
- Cards: `rounded-xl` (from the Card component). Floating sidebar: `rounded-[30px]`. Create box: `rounded-[34px]`. Hero cards: `rounded-4xl`.
- Buttons, badges, tabs, nav items: pill (`rounded-full`).
- Icon tiles: `size-11`/`size-12` with `rounded-2xl`. Avatars: circle.
- No square corners. No thick dark borders.

## Spacing

- 4px grid (Tailwind spacing). Page content: max width 1160px, side padding 20px (mobile) / 40px (md+).
- Gap between page sections: 28px (`gap-7`). Gap inside a grid of cards: 20px (`gap-5`).
- Card padding: 28px (default Card), 20px (`size="sm"`).

## App layout (chosen on 2026-12-16: "C home + A pages")

- Options page: `docs/redesign/layout-options.html` (A, B, C, D). The user chose C for the home page and A for the rest.
- **Shell (A, rounded):** a floating sidebar (`variant="floating"`): 12px from the window edge (top, bottom, left), `rounded-[30px]`, `shadow-float`. The top-bar toggle icon sits 12px from it.
  - Collapsed, it is an icon rail (like C). Tooltips show the labels.
  - Collapse / expand button (`SidebarToggle`): in the sidebar header, right of the logo (like ChatGPT, Linear). In the collapsed rail the logo is the button: on hover it changes to the expand icon. Shortcut ⌘B / Ctrl+B. The top bar shows a toggle only on mobile, to open the sheet.
  - The active item is a blue pill that slides between items (`layoutId="nav-active-pill"`).
- **Home (C):** no blue hero card. The **create box** is the hero: drop a textbook, pick Exam or Slides, "Start".
  - Files can be dropped anywhere on the page (`usePageFileDrag`).
  - "Start" opens Upload Hub with the files and the mode (`UploadHandoffState`).
  - No free-text prompt: the generation API takes settings, not text.
- Below the box: "Continue" (3 exam cards) and one card with 3 numbers.

## Layout rules (per screen)

- **One hero**: the main action or the main number. On other pages only the hero may use the `hero` color.
- **Max 3 stats** in a row.
- **3–5 list rows** on the first view. Put the rest behind "View all".
- No chart on the first view of the Dashboard. Charts live on Analytics.
- At most 4 quick actions on a screen.

## Motion

- Library: `motion` (`motion/react`). Presets in `src/lib/motion.ts`:
  - `SPRING`: UI moves (nav pill, tabs, lifts). `SOFT_SPRING`: things that enter. `POP`: small success pops.
  - `staggerList` + `fadeUpItem`: sections and cards enter one after another (60 ms).
- CSS: `ease-spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`). Press feedback on everything clickable: buttons `scale-95` + push down 3px, cards `active:scale-[0.98]`, hover lift `-translate-y-1` + `shadow-float`.
- Chosen patterns (demos: `docs/redesign/motion-demos.html`):

| # | Pattern | Page (phase) | How in React |
|---|---|---|---|
| 1 | Drag files to upload: box springs up, icon bounces, page-wide drop, file chips pop in, bar fills, check pops | Dashboard (1), Upload Hub (2) | `usePageFileDrag`, `AnimatePresence` + `motion.li layout` |
| 2 | Generating: ring + %, step checks pop, questions appear one by one | Generating (2) | `useMotionValue` + `useTransform` |
| 3 | Reorder questions: card lifts, others slide | Review (2) | keep `@dnd-kit/sortable` (keyboard support) + `motion.li layout` |
| 4 | Pick the correct answer: green frame slides | Review, Exam detail (2–3) | `layoutId="correct-answer"` |
| 5 | Save + celebrate: button → spinner → "Đã lưu", burst, toast | Review (2) | `Celebrate` + `sonner` |
| 6 | Delete with undo: row folds, toast "Hoàn tác" 5 s | Generated exams / slides (3) | `AnimatePresence` exit `{ height: 0, opacity: 0 }` |
| 7 | Tabs: pill slides, panel slides from the side you moved to | Exam detail (3) | `layoutId` + `AnimatePresence mode="wait"` |
| 8 | Numbers and charts grow when they scroll into view, once | Dashboard (1), Analytics (4) | `CountUp`, `whileInView` + `viewport={{ once: true, amount: 0.4 }}` |

- `Celebrate` (`components/common/Celebrate.tsx`): only after a main success (exam saved, deck created). Never on navigation.

### Reduce motion (teacher setting)

- Account menu → "Giảm chuyển động" checkbox. Saved in localStorage `tm-reduce-motion` (`on` / `off`). No choice yet = follow the OS.
- `MotionPreferenceProvider` applies it in two places:
  - motion/react: `<MotionConfig reducedMotion="always" | "never">`. Layout animations jump.
  - CSS: the class `reduce-motion` on `<html>`. The Tailwind `motion-reduce:` and `motion-safe:` variants read this class (see `index.css`), and a global rule stops CSS animations and transitions.
- In code, read it with `useMotionPreference().reduced`. Do not use motion's `useReducedMotion()` (it reads only the OS).
- Every new animation needs a reduced version: show the end state at once.

## Glass

- Only on layers that float over scrolling content: the sticky top bar (`bg-background/80 backdrop-blur-md`), menus, dialogs, toasts.
- The floating sidebar is solid (`bg-sidebar`): content never scrolls under it.
- Content (cards, rows, forms) stays on solid surfaces. Never glass on glass.

## Status badges

| Exam status | Badge variant | Look |
|---|---|---|
| `ready` | `ready` | green text on soft green, dot |
| `draft` | `draft` | grey on muted, dot |
| `generating` | `generating` | blue on soft blue, dot |
| `failed` | `failed` | red on soft red, dot |
| waiting for review | `pending` | amber on soft amber, dot |

Use `components/common/StatusBadge.tsx` for exam status.

## Checklist before you show a screen

1. One clear hero?
2. Any square corner or thick dark border?
3. Light and dark both look right?
4. Every click gives feedback?
5. Long Vietnamese strings fit (no clipped text)?
6. Keyboard focus ring visible? Targets at least 44px?
