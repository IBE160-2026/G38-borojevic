---
title: Felleklar DESIGN
status: final
created: 2026-12-12
updated: 2026-12-13
sources:
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/prd.md
  - .docs/planning-artifacts/prds/prd-Felleklar-2026-12-11/addendum.md
  - .docs/planning-artifacts/briefs/brief-Felleklar-2026-09-08/brief.md
name: Felleklar · Ringboka
description: A free Norwegian course, quiz and field helper for felling a tree with a chainsaw, drawn as one tree stump that fills ring by ring. Earthy, calm, a little joyful; safety colors are never decoration.
colors:
  ground: '#F6F1E4'
  surface: '#FCF9F1'
  ink: '#2B2118'
  ink-secondary: '#5A4636'
  moss: '#4F6B3A'
  moss-deep: '#34482A'
  meadow: '#C9D6A3'
  meadow-deep: '#AFC385'
  path-sand: '#F1DCA6'
  ochre: '#E2A93B'
  bark: '#6B4A2F'
  bark-light: '#A57C55'
  signal: '#C4461A'
  signal-tint: '#F8DDCC'
  signal-text: '#9C3410'
  stop: '#8E2A1E'
  on-moss: '#FCF9F1'
  on-stop: '#F6F1E4'
  skin-illustration: '#E7BE96'
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.15
  heading-1:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.2
  heading-2:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.25
  number:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.2
  meta:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
  alarm:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: 0.02em
  hand:
    fontFamily: "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive"
    fontSize: 15px
    fontWeight: 400
rounded:
  sm: 4px
  md: 12px
  lg: 16px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  margin-mobile: 20px
  reading-width: 640px
  page-max: 1200px
  tap-min: 48px
components:
  button-primary:
    background: '{colors.moss}'
    text: '{colors.on-moss}'
    type: '{typography.label}'
    radius: '{rounded.md}'
    minHeight: '{spacing.tap-min}'
  button-secondary:
    background: transparent
    border: '2px {colors.ink}'
    text: '{colors.ink}'
    radius: '{rounded.md}'
    minHeight: '{spacing.tap-min}'
  stump:
    ring-done: ['{colors.meadow}', '{colors.meadow-deep}', '{colors.path-sand}']
    ring-current: '{colors.ochre}'
    ring-current-outline: '2px {colors.ink}'
    ring-open: '{colors.surface}'
    ring-open-outline: '1.5px dashed {colors.bark-light}'
    knot: '{colors.bark}'
    knot-edge: '{colors.path-sand}'
    bark-correct: '{colors.moss}'
    bark-locked: '2px dashed {colors.bark-light}'
    core-locked: '{colors.bark}'
    core-open: '{colors.ochre}'
  contents-row:
    number: '{typography.number}'
    text: '{typography.title}'
    leader: '1px dotted {colors.bark-light}'
    tick: '{colors.moss}'
    bookmark: '{colors.moss}'
    here-note: '{typography.hand}'
    minHeight: '{spacing.tap-min}'
  course-step:
    surface: '{colors.surface}'
    illustration-radius: '{rounded.lg}'
    width: '{spacing.reading-width}'
  key-value:
    number: '{typography.number}'
    caption: '{typography.meta}'
    background: '{colors.ground}'
    radius: '{rounded.md}'
  source-link:
    text: '{colors.moss-deep}'
    type: '{typography.meta}'
  answer-option:
    background: '{colors.surface}'
    border: '2px {colors.bark-light}'
    selected-border: '2px {colors.ink}'
    correct: '{colors.moss}'
    wrong: '{colors.bark}'
    radius: '{rounded.md}'
    minHeight: '{spacing.tap-min}'
  image-option:
    border: '2px {colors.bark-light}'
    selected-border: '3px {colors.ink}'
    radius: '{rounded.md}'
  order-card:
    background: '{colors.surface}'
    lifted-shadow: '0 6px 16px rgba(43,33,24,0.18)'
    radius: '{rounded.md}'
  hold-ring:
    track: '{colors.path-sand}'
    fill: '{colors.ochre}'
    outline: '2px {colors.ink}'
    size: 112px
  safety-gate:
    band: '{colors.signal}'
    band-text: '{colors.on-moss}'
    headline: '{typography.alarm}'
  saw-off-strip:
    background: '{colors.signal}'
    text: '{colors.on-moss}'
    type: '{typography.label}'
  warning-card:
    background: '{colors.signal-tint}'
    border: '2px {colors.signal}'
    title: '{colors.signal-text}'
    body: '{colors.ink}'
    radius: '{rounded.md}'
  hard-stop:
    background: '{colors.stop}'
    text: '{colors.on-stop}'
    headline: '{typography.display}'
  chat-bubble-user:
    background: '{colors.meadow}'
    text: '{colors.ink}'
    radius: '{rounded.lg}'
  chat-bubble-helper:
    background: '{colors.surface}'
    border: '1px {colors.bark-light}'
    label: '{typography.meta}'
    radius: '{rounded.lg}'
  plan-recap:
    background: '{colors.path-sand}'
    border: '2px {colors.ink}'
    radius: '{rounded.md}'
  demo-badge:
    background: '{colors.ink}'
    text: '{colors.path-sand}'
    type: '{typography.meta}'
    radius: '{rounded.full}'
  notice:
    background: '{colors.surface}'
    border-left: '4px {colors.moss}'
    type: '{typography.meta}'
---

## Brand & Style

Felleklar is a careful friend, not a certificate office. It teaches one serious thing, felling a tree with a chainsaw, to people who will stand next to that tree tomorrow. The tone is earthy and calm, with a small, real joy in progress: the stump fills, ring by ring.

The whole app is **one tree stump seen from above**. Each growth ring is a Course Step, filled from the core outward. The bark is the Quiz, 20 segments. The core is the Field Helper, locked until everything around it is done. Course, Quiz and Field Helper are layers of the same object, not separate sections. That keeps one mental model across the product: *how full is my stump?*

Drawings are flat and cartoon-like: simple shapes, a 2 px `{colors.ink}` outline on foreground figures, no outline on landscape, no gradients. Kari (green jacket, brown bob, ochre helmet) appears as the recurring person. Safety colors sit outside that world on purpose. Orange and deep red appear only when something can hurt you.

→ Visual reference: the [Ringboka mocks](mockups/ringboka/) (palette, illustration style, stump, contents list; `concept.md` explains them) and [mockups/safety-gate.html](mockups/safety-gate.html) (the Safety Gate as decided). **DESIGN.md and EXPERIENCE.md win on any conflict with a mock.** These things in the Ringboka SVGs no longer apply: the slider question (03-quiz), the Safety Gate checkbox (04-fieldhelper), page numbers in the contents list (02-course, 01-landing), the "Prøv Demo-modus" link on the locked Field Helper (04-fieldhelper), and the extra line about power lines on the Hard Stop (04-fieldhelper).

## Colors

The palette comes from concept 01 Skogsstien: birch, moss, meadow, bark and one warm ochre.

- **Ground `#F6F1E4` / Surface `#FCF9F1`.** Birch-white base and paper surfaces. Warm, not clinical. Surface is a step lighter, for cards and the reading column.
- **Ink `#2B2118`, Ink secondary `#5A4636`.** Bark-black text and outlines (14.0:1 and 7.9:1 on ground). Never grey text on a colored background.
- **Moss `#4F6B3A` / Moss deep `#34482A`.** The only action color: primary buttons, ticks, correct answers, links (`{colors.moss-deep}` for small link text). White on moss is 6.0:1.
- **Meadow `#C9D6A3`, Meadow deep `#AFC385`, Path sand `#F1DCA6`.** Filled rings, alternating so neighbouring rings stay distinct. Also the user's chat bubble. Ink on all of them is ≥ 10:1.
- **Ochre `#E2A93B`.** "You are here" and the moment of progress: the current ring, the open core, the hold-ring fill. Only ever with dark text (7.5:1). On ground it is 1.9:1, so an ochre shape always carries a 2 px `{colors.ink}` outline.
- **Bark `#6B4A2F` / Bark light `#A57C55`.** Wrong answers, knots, locked outlines. Light bark is 3.3:1, so it is for lines, dashes and borders only, never text.
- **Signal `#C4461A`, Signal tint `#F8DDCC`, Signal text `#9C3410`.** Safety only: the Safety Gate band, the saw-off strip, Warning cards. White on signal is 5.0:1. As text on light backgrounds use `{colors.signal-text}` (5.6:1 on tint); signal itself is 4.4:1 on ground and fails for small text.
- **Stop `#8E2A1E`.** Hard Stop only, full screen, birch text (7.5:1).
- **Skin `#E7BE96`.** Illustration only, never UI.

Rules: a wrong answer is bark, a right answer is moss, and **neither is ever orange**. Orange and red never appear in decoration, illustrations, celebrations or branding. Locked is dashed outline plus padlock, never greyed out.

## Typography

Three system stacks, no web fonts to load:

- **Serif (Georgia)** for headings, numbers and key values. It gives the book feel of the contents list and makes "70–80°" readable at a glance.
- **System sans** for UI and body text. Body text is `{typography.body}` at 16 px, a step up from the 15 px in the mocks, for reading in sunlight on a phone.
- **Handwriting stack** (`{typography.hand}`) for exactly one thing: the "du er her" note in the contents list. Nowhere else.

`{typography.alarm}` is reserved for "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE." and the Hard Stop referral. All-caps appears only there and on the saw-off strip. Ramp: display 28 · heading-1 24 · heading-2 20 · title 17 · body 16 · label 15 · meta 13. Nothing smaller than 13 px.

## Layout & Spacing

4 px base: 4 / 8 / 12 / 16 / 24 / 32 / 48. Phone margins are `{spacing.margin-mobile}`. Reading text sits in a single column no wider than `{spacing.reading-width}`, on every screen size.

- **Phone (from 360 px, designed at 390).** One column. Stump diagram on top, content below. The primary action sits at the bottom of the content and is never fixed over the text, so a Warning card is never covered.
- **Desktop (from 1024 px, designed at 1440).** Max `{spacing.page-max}`. The landing page and course overview put the stump to the right of the text. Course Steps, Quiz and Field Helper stay a centred reading column, the same as on a phone.

Every interactive target is at least `{spacing.tap-min}` (48 px) high.

## Elevation & Depth

Mostly flat: layers are told apart by tone (ground → surface) and 2 px outlines. There is one shadow, `order-card.lifted-shadow`, and only while a card is being dragged in an order question. The other depth device is the **zoom**: moving between Course, Quiz and Field Helper zooms on the same stump (behavior in EXPERIENCE.md). It stands in for depth, so cards are not stacked on cards.

## Shapes

`{rounded.md}` (12 px) for buttons, cards, answer options and Warning cards. `{rounded.lg}` (16 px) for illustration frames and chat bubbles. `{rounded.sm}` for ticks and small chips. `{rounded.full}` for the DEMO badge and the hold-ring. The stump is the one perfect circle in the product, so circles mean "growth/progress" and nothing else gets a circular container.

## Components

- **Stump** — concentric rings, one per Course Step, plus 20 bark segments and the core. Filled rings alternate meadow / meadow deep / path sand. The current ring is ochre with an ink outline. Open rings are surface with a dashed light-bark outline. Knots (missed quiz topics) are bark dots with a sand edge, on the ring of the Course Step they belong to. Correct bark segments are moss. Locked bark is a dashed outline. The core is bark with a padlock while locked, and ochre with a tick once open.
- **Contents row** — serif step number, title, dotted leader to "Ring N", and a moss tick in the margin when done. Done rows show "Les igjen". The current row has a moss bookmark ribbon (outside the tick) and the handwritten "du er her". Later rows are visible but show a padlock. The quiz and the Field Helper are the last two rows.
- **Course Step** — header ("‹ Innhold", step "8/12", small ring icon), one illustration framed at `{rounded.lg}`, short text, 1–3 Key values, Source link, primary button. Illustrations use three camera distances so steps look different: **Figur** (a person, e.g. protective equipment), **Kart** (top-down, e.g. Fall Zone and escape routes) and **Nærbilde** (close-up section, e.g. the felling notch).
- **Key value** — big serif number ("70–80°") over a meta caption ("åpning i kjeften"), on ground at `{rounded.md}`.
- **Source link** — "Kilde: Publisher Year ›" in meta, moss deep, underlined on focus and hover.
- **Answer option** — full-width row, a letter (A–D) on the left. Selected: ink border. After answering: moss fill + tick for correct, bark border + cross for the user's wrong pick.
- **Image option** — 2×2 grid of square illustrations with the same treatment as Answer option. A tick or cross badge, never color alone.
- **Order card** — numbered row with a grip handle and ▲/▼ arrow buttons on the right. While dragging, the card lifts (the one shadow) and a dashed slot shows where it will drop.
- **Result** — big serif score ("17 av 20"), one line verdict, a mini stump showing the knots, and one Knot row per missed topic ("Ring 4 · Drivstoff · Spørsmål 5 ›").
- **Lock state** — padlock on the core, a dashed outline, and a plain sentence saying what opens it. Never grey.
- **Safety Gate** — full-screen. A signal band on top holds the alarm headline. Below it on surface: the FR-10 lines in body, then the Hold-ring, then "Ikke nå · tilbake til kurset" as a text link.
- **Hold-ring** — 112 px round button with an ink outline and a sand track that fills ochre clockwise over 2 s. The label inside is "Hold inne". Under it: "Motorsagen er avslått, og jeg gjør dette på eget ansvar."
- **Saw-off strip** — a full-width signal strip pinned to the top: "Motorsagen skal være AV · hele økta". Shown from the Safety Gate until the session ends, Hard Stop included.
- **Warning card** — signal-tint card with a 2 px signal border, a triangle "!" and a title in signal text ("Diameter 35 cm (≥ 20 cm)"), with the reason in ink. Cards stack in a block above the answer, headed "N advarsler · står her hele økta".
- **Hard Stop** — the whole screen in stop red, a "STOPP" label, a cross over a small stump, the situation in display type, the referral in alarm type, and "Ingen flere råd om denne fellingen." Only "Avslutt økta" and one help link. No input field.
- **Answer bubble** — the helper's one answer in a surface bubble with a light-bark border, labelled "FELTHJELPER · EN MASKIN". The user's plan text is shown above it in a meadow bubble.
- **Plan recap** — a path-sand card with an ink border, "Slik forstår jeg planen din", and bullet facts, ending with "Stemmer ikke dette? Start en ny økt og rett svarene."
- **Risk-Check Form** — one question per row on surface, the label in label type, yes/no/vet ikke as segmented radio rows (ink border, moss fill when chosen), the diameter as a number field with "cm". Read-only in Demo Mode: same layout, values in ink, no borders on the inputs.
- **Photo slot** — one square thumbnail at `{rounded.md}` with a remove ×, or a dashed "+" slot when empty.
- **DEMO badge** — ink pill with sand text, "DEMO · uten KI-nøkkel", in the header on every screen while in Demo Mode.
- **Notice** — a surface block with a 4 px moss left border, an "i" and meta text, for storage and privacy notes.
- **Top nav (desktop)** — "Felleklar" wordmark, then Kurs · Quiz · Felthjelper · Kilder · Om innholdet. Locked parts show a small padlock.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Keep orange and red for safety only | Orange for wrong answers, knots, badges or decoration |
| Show locked as a dashed outline + padlock + a sentence | Grey out locked items |
| Pair every state color with an icon or word (tick, cross, "!", padlock) | Use color as the only signal |
| Use ochre only with ink text or an ink outline | Put ochre text or a thin ochre line on ground |
| Keep each Course Step's single illustration distinct (Figur / Kart / Nærbilde) | Reuse one hero image or add stock photos |
| Serif numbers for key values | Small grey caption text for anything safety-relevant |
| Sober celebration: the core turns ochre, a tick, one sentence | Confetti, trophies, streaks, "Gratulerer, du er klar!" |
| System font stacks | Named web fonts (Fraunces, Nunito, Inter …) |
