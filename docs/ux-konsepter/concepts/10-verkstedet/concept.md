# 10 · Verkstedet (The Workbench)

**One line:** You learn felling by *doing* each move with your thumb on a small plywood workbench: turn the notch dial, drag the hinge slider, place the escape routes. The value shows up when you get it right. The quiz hands you the same tools without the answer key, and the Field Helper clears the bench and goes quiet.

Files: `00-flow.svg` (dynamics map), `01-landing.svg` (desktop 1440 + phone 390 + returning-user phone), `02-course.svg` (S1, three S2 steps, S3), `03-quiz.svg` (four question types, S5 pass and fail), `04-fieldhelper.svg` (S7, S8, S9, S10).

## The dynamics

**Progression mechanic: pegs on a tool wall.** The course overview (S1, «Verktøyveggen») is a wall of 12 pegs. Done = a filled felt-green peg with a tick. Current = a brass peg on a raised paper strip ("Fortsett"). Not started = an empty ring. Progress at the top of every step is a **workshop ruler** that fills in felt green, with mm ticks. Steps run in a fixed order and there is no skip, not even for Per.

**Learn by doing (S2).** Each Course Step is one board (birch ply, four brass screws) holding one illustration you control:
- *Steg 1 Verneutstyr*: tap the missing gear on a figure. The readout counts «6 av 7 på», and the button stays a greyed «Ta på alt for å gå videre» until everything is on.
- *Steg 8 Retrettvei*: drag two brass knobs until both routes sit 45° backwards. The readout shows «45° · 45°».
- *Steg 9 Fellingskjæret*: turn a brass half-dial. The notch in the trunk opens or closes live, and the cut-out wedge floats out beside it. The readout shows «74°».
- Planned for the other steps: tilt the tree to read its lean (Steg 6), drag the hinge band (Steg 10), drag the fall arrow away from obstacles (Steg 7).

**Feedback states, the same three everywhere.** *For lite* and *for mye* use hatched signal-orange zones with a chip in orange-ink text. *Riktig* is a felt-green chip, and the dark readout (monospaced, brass-coloured numbers) settles. «Ferdig, neste» unlocks only after you have reached the *riktig* state once. After that you can still move the dial freely to explore. The value is printed in plain text under the board («Åpning 70–80° · Dybde 20–25 % · Bredde ≥ 2/3»), so nothing depends on the manipulative alone. That also covers screen readers and anyone who can't drag.

**Unlocking.** Locks are small graphite padlocks. When the last peg fills (S3), the wall is drawn "full", the padlock on «Quiz» opens with one short brass "click" (the shackle lifts, about 200 ms), and the text reads «Quizen er låst opp». Passing 19/20 opens the Field Helper the same way. There is one unlock moment per phase and nothing else moves.

**Course → Quiz → Field Helper transitions.**
- Course → Quiz: the bench looks the same, but the answer key is gone. The slider has no green zone, the stump's hinge band is neutral brass, and you confirm with a dark «Lås svaret» button. Only after you lock the answer do you see right or wrong, with the reason and a source («Les steg 3»).
- Quiz → Field Helper: "Benken ryddes". The playful tools disappear, colours go calmer, and a graphite «Motorsagen skal være AV» bar pins itself to the top for the rest of the session. The only thing you can still manipulate is drawing on **your own photo** (lean arrow, distance line, undo).

**Micro-interactions and motion (UI only, subtle; content images stay still):**
- Dial and slider move with light detents every 5° / 1 %, plus a soft haptic tick on phones that support it. Entering the green zone gives one gentle haptic and the chip fades in.
- A row you hold in an ordering question lifts (shadow, nudged 10 px), and the other rows slide aside with an ease-out.
- The safety-gate hold button fills left to right over 2 s and empties if you let go.
- Hard Stop has no animation at all. It just replaces the screen.
- With `prefers-reduced-motion`, everything happens instantly and the readouts still update.

## Palette

| Role | Name | Hex |
|---|---|---|
| Ground / boards | Birch ply | `#EFE3CC` (grain `#E0CDAA`, edge `#CDB48C`) |
| Cards, answer rows | Paper | `#FBF7EF` |
| Primary action, *riktig*, done | Felt green | `#2F5D46` (mat `#35634B`, tint `#DCE8DF`) |
| Text, readouts, locks | Graphite | `#1F2226`, secondary `#4A4F55` |
| Handles, knobs, current step, screws | Brass | `#B08A3E`, dark `#6E521C`, light `#E9D9B1` |
| Warning cards, *for lite / for mye* zones | Signal orange | `#EE6A26` (graphite text on it, ≈5:1), orange-ink text `#A9400D` on ply/paper |
| Hard Stop | Deep red | `#9E2B1F` (white text ≈7.6:1) |

Orange appears only for warnings and "off" feedback. Felt green means "right / go". Brass means "you can grab this". That gives a clear grammar for touch: **brass = draggable**.

## Type

- **Archivo** (self-hosted, fallback Helvetica Neue / Arial) for everything: headlines at 800, body at 400–500. A workshop sans, plain and sturdy.
- **JetBrains Mono** (fallback SF Mono / Menlo) only for values and measurements: «74°», «12 %», «17/20», «Steg 10», «EN 381-5». It is used for figures, not as decoration.

## Illustration style

Flat cartoon with a 2–2.5 px graphite outline, one material palette (bark `#8A6446`, cut wood `#E8C58E` with ring lines, leaf `#5E8B4E`, signal-orange workwear) and no gradients. Each step's drawing sits on a felt mat or plywood board, so the whole system reads as "objects on a workbench". Every step gets its own subject and its own viewpoint: the figure from the front (PPE), the garden from above (escape route, fall direction), the trunk from the side (notch), the stump from above (hinge), the saw from the side (kickback), and the tree against a plumb line (lean). Photos in the Field Helper are the user's own. In the mockups they are drawn as illustrated stand-ins.

## Question types used

1. **Still inn glideren** (set the slider): hinge width in % of diameter, with no answer zone shown.
2. **Trykk i tegningen** (tap in the illustration): tap the kickback zone on the bar.
3. **Sett i rekkefølge** (drag to order): retreat path → notch → back cut → wedge.
4. **Vurder situasjonen** (scenario judgement): Kari's 12 m birch with a power line 15 m away. The worked answer shows the 24 m Fall Zone.
Also planned in the same grammar: *vri skiven* (notch angle dial), *legg retrettveiene* (place two arrows), *velg riktig bilde* (2×2 hinges), *sant/usant + hvorfor*.

## How safety looks

- **Safety Gate (S7):** a graphite plate with the exact text «SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE.», then the two required statements. Confirming takes two switches («Sagen min er slått av», «Jeg forstår at dette er en maskin») and a 2-second hold. You can't scroll past it, and it repeats every session.
- **Saw-off reminder:** the graphite bar is pinned at the top from S7 until the session ends, including on Hard Stop.
- **Warnings (S9):** full signal-orange cards with a warning triangle, *stacked* above the chat (the second card sits visibly on top of the first). They are never mixed into chat bubbles. Per sees «Bygning innenfor fallsonen» and «Diameter 35 cm ≥ 20 cm».
- **Hard Stop (S10):** a full deep-red screen: «Stopp. Strømledning innenfor fallsonen.», then a white plate «Kontakt netteier. Ikke fell selv.» There are only two actions (read Steg 7 / end session) and an explicit «Ingen knapp for å fortsette.»
- The Field Helper never says «trygt» or «godkjent». It repeats the plan back («Slik forstår jeg planen din»).

## The user's journey (Kari)

Kari opens felleklar.no on her phone in the garden. Before reading anything she drags the fall arrow away from the house, and two dotted escape routes appear behind the tree. She taps «Start kurset». Over 12 pegs she puts the gear on a figure, turns the notch dial until the chip turns green and lays out her escape routes. When the wall is full, the quiz lock clicks open. She scores 17/20. Three orange pegs appear, and each one links to its step («Steg 10 · Hengsel: hvor bred? Du stilte 22 %.»). She goes back to Steg 10, drags the hinge again, retries, gets half new questions and scores 19/20. A calm green plate opens the Field Helper. She flips both switches, holds for 2 seconds and uploads her birch (~15 cm). There are no warnings, but the AI asks about diameter first, then about people nearby, and repeats her plan back.

Per gets the same course (no skipping). In the Field Helper he marks his spruce's lean and the 4 m distance to the shed on his own photo. Two warnings stack above the conversation.

## Strengths

- The most memorable way to learn the *numbers*: 70–80°, 10–15 % and 45° end up in the thumb, not just the eye.
- Learning and testing feel like one continuous thing, because the quiz uses the same tools with the answer key removed.
- One clear touch grammar (brass = grab, green = right, orange = off) that carries all the way into safety colours.
- The Field Helper's change of tone (bench cleared, pinned saw-off bar) makes the move from "learning" to "real tree" felt, not just announced.
- The landing page hands the visitor something to do in the first viewport, which is the concept's promise in miniature.

## Risks / weaknesses

- **Build cost.** Each manipulative is custom SVG plus pointer and keyboard handling (12 of them, and some reused in the quiz). For one student developer, this is the most expensive concept. Mitigation: build 3 reusable primitives (dial, slider, drag-point) and one tap-hotspot, then configure each step from data.
- **Accessibility.** Dragging needs keyboard (arrow keys step the value), screen-reader values (`aria-valuenow`, «74 grader, riktig») and a plain-text fallback. All of this is planned but adds work.
- **"Game" risk.** If tuned too playfully, the manipulatives could make felling feel like a toy. The sober palette and the quiet Field Helper are the counterweight, and the copy must stay serious.
- PRD says "exactly one image" per step. Here the image is interactive. It must still be one illustration, which the concept respects, but the product owner should confirm that an interactive drawing counts.
- Fine dragging is harder with cold hands or gloves outdoors. The targets are large (≥ 44 px brass knobs), and every value can also be set with +/- steps.

## Self-critique (1–10)

| Criterion | Score | Why |
|---|---|---|
| Delight | 8 | Turning the dial and seeing the wedge open is a real "aha", and the workshop materials are warm. Could use one more playful touch on the landing page. |
| Clarity | 8 | One grammar across all screens and the values are always in text. Mono readouts plus chips are very scannable. |
| Safety visibility | 9 | Pinned saw-off bar, stacked orange cards outside the chat, full-red Stop without a continue button, and a gate that takes a hold and can't be scrolled past. |
| Dynamics | 9 | Most interaction-forward concept. Progression, unlock clicks, the quiz as "the same tools without the answer key" and the bench being cleared for the Field Helper all add up to one coherent story. |
| Feasibility (one student) | 5 | The manipulatives are the cost. It is feasible only with the primitive-based approach and a limited set of interactive steps in v1. |
