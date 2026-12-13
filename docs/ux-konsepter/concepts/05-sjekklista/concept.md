# 05 · Sjekklista (The Pre-flight Checklist)

**One line:** Felleklar works like a pilot's pre-flight checklist printed on an outdoor gear tag. Every piece of knowledge is a line you physically confirm, and one big bottom button moves you on only when the list is done.

## Dynamics

**Progression mechanic: confirm, then advance.** The whole product uses one interaction pattern: a row with a statement and a large square box on the right (36 px box, 50–58 px row, fine to hit with gloves on). The bottom action bar (64 px button inside a 112 px bar) is grey and names what is still missing ("2 PUNKTER IGJEN", "1 BRYTER IGJEN"). When the last box is ticked it turns forest ink and names the next action ("FERDIG, NESTE"). The same pattern appears in all three parts:
- **Kurs:** each Course Step ends with 3 key values ("Skår 70–80° åpent", "Hengsel 10 %, helst maks 15 %"). You tick each one before "Ferdig, neste" opens. This makes you reread the numbers once more. It is not a test.
- **Quiz:** every answer is locked with "LÅS SVARET". The 20-segment progress bar fills in ink, and you only see whether answers were right on the result tag.
- **Felthjelper:** the Safety Gate is three switches. During the risk dialogue the AI repeats the plan back as a checklist the user confirms ("Stemmer").

**Unlocking.** Steps unlock in order, and locked rows show a padlock. When a padlock opens (Kurs → Quiz, Quiz → Felthjelper), it springs open with a short upward bounce (200 ms), and the new row slides in tinted moss green. Locks always come with a way back ("Fortsett kurset").

**Transitions.** Each screen holds one thing. Moving forward is a horizontal push (content slides left, 220 ms, ease-out). Going back with the arrow pushes right. The result tag "stamps" in from above (scale 1.06 → 1, 160 ms, one long haptic pulse). No confetti. Hard Stop floods the screen red from the bottom (250 ms), and the back button disappears.

**Micro-interactions.**
- Check drop: the tick falls 6 px into the box and settles (120 ms), the row turns moss green, and the phone gives a short 15 ms haptic tick. This is the signature moment and it is identical everywhere.
- Drag-to-order: press and hold lifts the row with a shadow and a 2° tilt, the row below slides aside, and a soft haptic plays on drop.
- Toggle switches in the Safety Gate: a heavier 30 ms "click" haptic, and the switch reads PÅ/AV in text, not only by colour.
- Respects `prefers-reduced-motion`: drops and stamps become instant state changes, and haptics stay.

**The annunciator.** From the Safety Gate to the end of the session, a 44 px signal-orange strip is fixed under the status bar: "● MOTORSAGEN SKAL VÆRE AV · Hele økta". It never scrolls away, and it is also present on the Hard Stop screen. It works like a cockpit warning lamp: always on, never animated, never dismissable.

## Palette

| Role | Hex | Use |
|---|---|---|
| Oat (ground) | `#EDE4D0` | Page background, canvas-like |
| Canvas (surface) | `#F8F3E6` | Rows, cards, tag faces, bottom bar |
| Forest ink | `#1D2A22` | Text, primary buttons, strokes (≈13:1 on oat) |
| Ink 2 | `#544B3A` | Secondary text (≈6:1 on oat) |
| Rule | `#CDBF9F` | Hairlines, disabled buttons, empty progress |
| Tan leather | `#9C6332` | Tag stitching, "not passed yet" marks, large type only |
| Light leather | `#D9AE7E` | Gear tag fill, illustration wood, type chips |
| Moss | `#2F5B3A` | Confirmed / ticked / unlocked |
| Moss light | `#CBD8BA` | Confirmed row tint |
| Signal orange | `#EE6A1F` | **Safety only**: annunciator, Safety Gate headline, Warnings, fall zone. Ink text on it (≈4.6:1) |
| Signal light | `#FBD9C2` | Warning card fill |
| Stop red | `#9E2A1E` | Hard Stop only, oat text on it (≈6:1) |

The rule: orange and red never decorate. Quiz failure uses leather, not red, so red keeps its meaning.

## Type

- **Headlines and labels:** Barlow Condensed 700 (self-hosted). Fallbacks are Avenir Next Condensed and Arial Narrow. Its sturdy, condensed letters look like gear-label print and fit long Norwegian words ("FELTHJELPEREN") in a big button. Labels use uppercase with +1 px tracking.
- **Body:** Atkinson Hyperlegible 400/700, 16–17 px on phones. It was built for low vision, so it reads well in sunlight glare. Numbers are large and condensed ("19 / 20", "12 %").

## Illustration style

These are bold pictograms with a cartoon touch: one 4.5 px ink stroke, flat fills from the palette, and a shared ground band with a ground line. Each one sits in a framed "label panel" (rounded 10 px, 2.5 px ink frame). Each Course Step gets its own subject. In this set: the smiling worker in helmet and earmuffs giving a thumbs-up (01), the trunk cross-section with a 70–80° notch, the removed wedge drawn as a ghost and the hinge in moss (08), and a top-down view of the fall zone with two 45° escape paths and a tiny orange person (07). The chainsaw pictogram is reused for the kickback hotspot question. The warmth comes from the cartoon cues (rosy cheeks, a thumbs-up glove, a small person), never from decoration. Only safety objects are orange (helmet, fall zone, saw body).

## Question types used (03-quiz.svg)

1. **Put the steps in order (drag):** clear the escape routes → notch → back cut → wedge.
2. **Tap the hotspot:** "Trykk på kastsonen på sverdet". The tap is marked, but the correct answer is not shown until the result. The whole bar is one big tap target.
3. **Estimate on a slider:** hinge width as % of diameter. A live readout ("12 %") and a stump diagram with the hinge band update as you drag. There are − / + buttons for 1 % steps, and the answer is accepted inside the correct range.

Also planned for the bank: multiple choice, true/false with a "why" reveal, and scenario judgement (Kari's power line).

## Safety states

- **Safety Gate (S7):** an orange headline block "SLÅ AV MOTORSAGEN FØR DU BRUKER DETTE." and three switches, each a separate statement turned on separately. You cannot scroll past them, and the button counts down "1 BRYTER IGJEN". It runs every session.
- **Warning cards (S9):** separate cards above the chat, never inside a chat bubble. They have a light-orange fill, a 3 px orange frame and a triangle icon, and the title starts with "ADVARSEL ·". They stack, and they stay for the whole session (the counter "2 ADVARSLER" sits in the top bar).
- **Hard Stop (S10):** the screen turns red with an octagon and the word STOPP in large letters, the reason, and "Ikke fell selv. Kontakt netteier." A canvas referral card ("Hvem ringer jeg?") follows. The only button is "AVSLUTT ØKTA". The annunciator stays.
- **Honest wording throughout:** "Jeg godkjenner ikke fellingen, jeg peker bare på risiko." "Gir ingen papirer. Godkjenner ingen felling. Erstatter ikke kurs med instruktør." The word "sertifikat" is never used, and nothing says "trygt" about a specific felling.

## The landing page (S0)

The promise is presented as a **gear tag**: a leather-colour tag with a grommet and stitching, hanging from a branch. Like the label on a jacket, it has fixed sections: INNHOLD / BRUK / GRENSER, plus the three principles (TENK SMART · IKKE JOBB ALENE · HODE FØR MUSKLER). The headline reads "Fell ett tre. Punkt for punkt." Under it, "Slik virker det" is one three-box checklist (Kurs → Quiz, locked → Felthjelper, locked) that reads as the list you are about to work through. A browser-storage notice and a DEMO-MODUS badge are always visible. On the phone, the tag becomes the checklist itself, with START KURSET in the bottom action bar. **Returning user:** the first box is already ticked or shows "6 / 12". The button reads "FORTSETT: PUNKT 07", and a line under the tag says "Sist brukt i denne nettleseren".

## Journey in this concept

- **Kari** (birch by the fence, borrowed saw): she reads the tag on her phone in the garden and taps START KURSET. Over two days she ticks 36 key values across 12 steps. On her first attempt she scores 17/20, and the tag reads "IKKE BESTÅTT ENNÅ" in leather, not red. Three rows link straight to steps 03, 04 and 09. She rereads them and retries with about half the questions new, and scores 19/20. The tag stamps in and the Felthjelper unlocks. She turns on the three switches and photographs the birch (about 15 cm), and the AI asks for the diameter first. There are no Warnings. The plan is repeated as a checklist and she confirms it. It never says "go".
- **Per** (spruce 35 cm, shed 4 m away): he cannot skip the course, because the steps unlock in order with no exceptions. In the Felthjelper two Warning cards stack above the chat and stay there. The AI repeats his plan back, he confirms that his wife stands outside the fall zone, and the annunciator stays orange above everything.
- **Assessor:** DEMO-MODUS badge → pick 1 of 10 scenarios → goes straight to the same Safety Gate. Scenario 07 shows the power-line Hard Stop.

## Strengths

- One pattern (row + box + bottom bar) runs through the whole product. That makes it learnable in seconds, cheap to build (one `ChecklistRow` and one `ActionBar` component) and very consistent.
- Ticking the key values turns passive reading into active confirmation, which supports learning without adding a gamified layer.
- Safety colours keep their meaning because orange and red are reserved. The annunciator makes "saw off" impossible to miss.
- Large targets, high-contrast ink on oat and condensed headings suit a phone in the sun and gloved hands.

## Risks and weaknesses

- **Checkbox fatigue:** 36 course ticks plus 20 locks could turn into mindless tapping. Mitigation: keep it to 2–3 ticks per step, and make each tick a fact, not "I have read this".
- **False sense of compliance:** a ticked list can feel like a permit. The copy has to keep saying "this approves nothing", especially on the Felthjelper plan checklist.
- The look is utilitarian. The delight depends on the check-drop moment and the cartoon pictograms. If either is executed weakly, the app will feel like a form.
- Condensed uppercase headlines need care at 200 % zoom and with screen readers (use real text, not letter-spaced images).
- Haptics only work on Android browsers (`navigator.vibrate`), not on iOS Safari, so the visual drop has to carry the moment on its own.

## Self-critique (1–10)

| Criterion | Score | Why |
|---|---|---|
| Delight | 6 | Warm pictograms and the gear tag help, but the concept is deliberately sober. The joy is in the tactile tick, not the visuals |
| Clarity | 9 | One thing per screen, one pattern everywhere, and the button always says what is missing |
| Safety visibility | 9 | Fixed annunciator, reserved orange and red, separate stacking Warning cards, and a Hard Stop with no way back |
| Dynamics | 8 | Strong sequential flow, satisfying confirm moments and clear unlocks. Less spatial "journey" feeling than map-style concepts |
| Feasibility for one student developer | 9 | Two core components, still images, CSS transitions only, and the drag list is the only non-trivial interaction |
