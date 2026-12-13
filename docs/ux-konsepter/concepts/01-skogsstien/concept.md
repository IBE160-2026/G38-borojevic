# 01 · Skogsstien (The Forest Trail)

**One line:** Felleklar is one walk. You go through the garden gate, follow 12 marked posts along a trail, take the exam in a clearing, and only then does the fog lift over *your tree*.

Direction pinned whole by the orchestrator's brief (world + first surface named), so no concept-seed roll was run.

## Files

| File | Content |
|---|---|
| `00-flow.svg` | Dynamics map drawn as the trail itself: S0–S12, transitions with notes, fog = locked, Kari's path in ochre, fail loop back along the trail, Hard Stop exit |
| `01-landing.svg` | S0 desktop 1440 + phone 390, first visit, Demo badge |
| `02-course.svg` | S1 trail map + Post 1 (Figur), Post 7 (Kart), Post 8 (Nærbilde) |
| `03-quiz.svg` | Place escape routes, Choose the right image, Scenario judgement + result fail 17/20 and pass 19/20 |
| `04-fieldhelper.svg` | S7 Safety sign (hold to confirm), S9 Per's spruce with two stacked Warnings, S10 Hard Stop (DEMO scenario) |

## The dynamics

**Progression mechanic.** Progress is distance walked. A thin ochre line (the walked trail) grows from the gate. On S1 the trail runs bottom to top: done posts are filled ochre discs with a tick, the current post has a ring and Kari standing next to it, later posts are dashed discs under fog. In every Course Step a 12-dot mini trail sits under the top bar, so you always know where you stand on the walk.

**Unlocking = fog lifting.** Nothing is greyed out. Locked parts sit under mist: posts after the current one, the clearing (quiz) until post 12, and the tree (Field Helper) until 19/20. Each "Ferdig" pushes the fog edge one post further. The mist is the only "locked" metaphor, used consistently, plus a small lock where a tap would otherwise be confusing ("Treet ditt" in the nav before passing → S6: fog and lock, "Gå stien først", link back to the current post).

**Transitions (described as camera moves over one wide landscape):**
- S0 → S1: the gate swings open, the camera pans right and tilts onto the trail; the landing scene *is* the top of the map.
- S1 → S2: zoom into the current waymark; the post's illustration panel grows out of the disc.
- S2 → S2 ("Ferdig, gå til post N+1"): a short sideways pan (about 300 ms, ease-out), Kari takes a step on the mini trail, the next dot fills ochre.
- Post 12 → S3 → S4: the fog in front of the clearing rolls back (mask wipe from bottom), 20 stones appear in a row as the quiz progress.
- S5 fail: the camera pans *backwards* along the trail; the missed posts rise as glowing waymarks (3, 7, 9) and Kari turns around. Each lit post is a link. Primary action takes you to the first lit post; "Prøv igjen nå" is secondary.
- S5 pass: the camera keeps going forward past the clearing, the fog over the tree thins to wisps, the trail ends at an ochre ring painted on the birch. Sober: one sentence, plus the "not a certificate" box.
- S7: a signboard stands at the forest edge before the tree. Confirm = tick the box + **hold the button** (about 2 s fill). Scroll or close does not count. On release, the sign lifts and the orange "Motorsagen skal være AV" strip snaps to the top of the screen, where it stays for the whole session.
- S9: Warnings drop in *above* the chat as cards in a stack (newest at the bottom of the stack), with a counter "2 advarsler · står her hele økta". They never scroll away with the conversation.
- S10: the trail is barred. The whole screen turns deep red, the conversation is gone, only the referral and two ways out.

**Micro-interactions.** Waymark discs fill with a small "paint" stroke; the drag-to-place quiz snaps markers to 45° rings with a haptic tick; a wrong answer shows the correct one in moss and yours in bark brown (never in signal orange, that colour is reserved for safety). `prefers-reduced-motion`: all pans become cross-fades, fog becomes a static overlay.

## Palette

| Role | Name | Hex |
|---|---|---|
| Ground / page | Bjørkehvit (birch) | `#F6F1E4` |
| Raised surface | Papir | `#FCF9F1` |
| Text | Barksvart | `#2B2118` |
| Secondary text | Bark 2 | `#5A4636` |
| Primary action, correct | Mose | `#4F6B3A` (white text 5.8:1) |
| Deep moss | | `#34482A` |
| Meadow / fields | | `#C9D6A3`, `#AFC385` |
| Bark (posts, wrong answer) | | `#6B4A2F`, `#A57C55` |
| Walked trail, waymarks, sun | Solokker | `#E2A93B` (only with dark text) |
| Trail sand | | `#F1DCA6` |
| Fog | white at 55–90 % with blur | `#FFFFFF`, `#EEF0EA` |
| **Safety only** | Signaloransje | `#C4461A` (white text ≈4.9:1), tint `#F8DDCC`, text on tint `#9C3410` |
| **Hard Stop** | Dyp rød | `#8E2A1E` (birch text > 8:1) |

Rule: orange and red never appear in decoration, progress or wrong answers. If you see orange, it is about your body or the saw.

## Type

- Headlines: **Fraunces** (soft, warm old-style serif, self-hosted), fallback Iowan Old Style / Georgia. Gives the "trail sign / guidebook" voice.
- UI and body: **Nunito** (rounded sans, friendly, good at 16 px in sunlight), fallback Avenir Next / Segoe UI / system-ui. Weights 500/600/700 only. Tabular numerals for key values (70–80°, 10–15 %).

## Illustration style

Flat cartoon, no gradients on objects, one 2 px bark-black outline on foreground objects and none on landscape. Every Course Step panel is a framed window onto the same world, but each uses one of three **camera distances**, which is how 12 steps stay distinct without 12 styles:
- **Figur** (person, warm ochre ground): Post 1 gear, Post 3 start-up and kickback, Post 11 when something goes wrong.
- **Kart** (top-down, meadow ground): Post 6 tree assessment, Post 7 fall direction and escape routes, Post 12 rules.
- **Nærbilde** (close-up, bark-paper ground): Post 2 saw parts, Post 8 notch, Post 9 hinge/back cut, Post 10 wedges.
Seasons/time of day can vary the ground tint (Post 5 årstid in winter light). Kari is the recurring figure (green jacket, brown bob), Per appears in his own scenario.

## Question types used

1. **Plasser på kartet:** drag two waymark posts onto the top-down map; markers snap to 45° rings; "Sjekk" stays disabled until both are placed; "Angre" undoes.
2. **Velg riktig bilde:** 2×2 hinge illustrations with the hinge painted ochre; feedback panel explains the number (10–15 % of 30 cm).
3. **Scenario:** Kari, birch 12 m, power line 15 m; three option cards; wrong answer explains the 2× tree-height rule and links to Post 7.
Also fits the world well (not drawn): "spot the error in the scene" (Kari's neighbour standing in the fall zone), slider for hinge %.

## Safety states

- Pinned orange strip "Motorsagen skal være AV · hele økta" from S7 to the end of the session, including S10.
- Warnings: orange-tinted cards with full orange border and triangle icon, stacked above the chat, never in a chat bubble.
- Hard Stop: full-screen deep red, birch-coloured line drawing of the barred trail, the referral in a large birch box ("Kontakt netteier. Ikke fell selv."), no input field.
- Demo Mode: an ochre "DEMO-MODUS" badge in the header from the landing page on, and "DEMO · scenario N" on every Field Helper screen.

## The user's journey

Kari opens Felleklar in the garden: she sees herself at a gate, a trail and a tree hidden in fog. She walks 12 posts (S1 shows "Du er her, Kari" at post 7), the fog clears onto the clearing, she gets 17/20 and the camera pans back: posts 3, 7 and 9 light up. She rereads them, passes with 19/20, and the trail continues to her birch. Every visit to the Field Helper starts at the orange sign. Per walks the same trail without a shortcut; at his spruce two Warning cards stack and stay visible while the dialogue goes on.

## Strengths

- One metaphor explains the whole product at a glance: order, mandatory steps, lock, retry, destination. The landing page tells "Kurs → Quiz → Felthjelper" as a place, not a feature row.
- Failing is spatial and specific (lit posts behind you), which supports learning instead of shame.
- Fog as the single lock vocabulary; orange kept for safety only, so warnings keep their force.
- The three camera distances give a scalable illustration system for 12+ steps.

## Risks and weaknesses

- Risk of feeling like a game ("walk to unlock") which could undercut the serious tone; the sober pass screen and the orange sign must hold the line.
- Panning landscape transitions cost effort and performance on cheap phones; static fallback must be good on its own.
- 12 illustrations + landscape scenes is a lot of drawing for one student (mitigated by one set of reusable SVG parts: spruce, birch, waymark, Kari).
- The trail map on S1 is long on a phone; for 14 steps it needs scrolling, and labels can collide with the winding path.
- Ochre on light ground cannot carry text; it is only fills, which must be enforced in code.

## Self-critique (1–10)

| Criterion | Score | Why |
|---|---|---|
| Delight | 8 | Warm, specific world, Kari on the trail, fog lifting; could use more charm in small moments |
| Clarity | 8 | Progress and locks are instantly legible; S1 map gets dense at 12+ posts |
| Safety visibility | 9 | Orange reserved, pinned strip, stacked cards, full-screen red stop |
| Dynamics | 9 | Every transition has one meaning (forward pan, backward pan, fog lift, sign lift) |
| Feasibility for one student | 6 | Core is plain SVG + CSS; pans and 12 illustrations are the expensive part |
