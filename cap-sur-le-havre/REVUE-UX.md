# REVUE UX / pedagogie - "Cap sur Le Havre"

Reviewer: UX/usability expert. Persona: Alexei, adult beginner, on a phone (390 px wide) and sometimes a PC, who must be ready to sail with Bruno, Marie, Martin and Thibaut.
Copy proposals are in French (product language). Everything else is in English.

## Method and limits

- No browser was available. All findings come from reading `index.html`, `DESIGN.md`, `BRIEF-DEV.md`, `data/glossaire.js`, the first lines of `data/quiz.js`, and the code of the 8 modules. `bateau.js`, `vent.js`, `manoeuvres.js` and `bouees.js` were read almost entirely. `port.js`, `carte.js`, `balisage.js` and `securite.js` were read at section level plus a few key interactions.
- Scale arguments are computed (canvas logical width vs ~358 px usable on a 390 px phone). They should be confirmed with a real 390 px screenshot.
- Not verified: the interior of `port.js` (map hit areas), `securite.js` (deck-plan hit areas, right-of-way simulator) and the second half of `balisage.js` (cardinal and instrument widgets). Recommendations touching them are marked "to verify".
- No code was modified. Only this file was created.

## What already works well (keep it)

- Consistent spine: Bruno/Marie speech bubble, then manipulation, then "A retenir", then a Quiz. Short sentences, informal "tu", crew with distinct tones.
- Feedback after a mistake is usually specific and explains why (bateau finder, vent challenges, port scenes, quiz `explain`). Correct/incorrect is never color-only (words, check/cross marks).
- Mobile intentions are real: big hold-to-steer pad (68 px) in the buoy game, automatic sail trim option, tap-to-select then tap-to-place instead of drag and drop, `prefers-reduced-motion`, dark mode, keyboard fallbacks.
- The 6-reflex man-overboard order game with "trap" cards, the "virer ou empanner ?" decision game and the port traffic scenes are the strongest pedagogy in the game.

---

# HAUTE (9)

### H1. Every canvas traps the thumb: the page cannot be scrolled when a swipe starts on a canvas
- Where: `index.html`, CSS rule `.stage { ... touch-action: none; }`. Applies to ALL canvases: `vent.js` (4 canvases), `manoeuvres.js` steppers, `bateau.js` section 3, `bouees.js`, `securite.js`.
- Problem: on a phone the canvases are about 358 px wide, i.e. the whole width minus 16 px margins. A swipe that starts on one cannot scroll, so Alexei is stuck and has to find the 16 px gutter. Most of these canvases are not interactive at all (animations, steppers, the wind-arrow rose in section 1).
- Fix:
  1. Remove `touch-action:none` from `.stage`. Set `touch-action: pan-y` by default.
  2. Keep `touch-action:none` only where a drag is really needed: the allure rose in `vent.js` section 2 (`.vent-cv.drag canvas`).
  3. For that rose, only start a drag when the pointer-down is within about 30 logical px of the heading handle (the magenta dot, drawn at `polar(cx, cy, 292, heading)`), and show the hint "Attrape le point magenta". Other touches then scroll the page. Keep the Lofer/Abattre buttons, which are already there.

### H2. Text inside canvases is unreadable on a phone
- Where, with computed on-screen size at 358 px wide:
  - `bouees.js` `draw()`: `pillText(..., 18/24/28)` on a 720 px canvas, scale 0.5, so about 9 to 14 px. The wind label `'700 14px JetBrains Mono'` is about 7 px. Mini-map digits (11 px) are about 5.5 px.
  - `manoeuvres.js` `stepper().draw`: "zone morte" and wind label at 15 to 18 px on a 560 px canvas, scale 0.64, so about 10 to 11.5 px.
  - `vent.js` `draw` of the rose: the angle labels (`b + '°'`, 19 px on 640, scale 0.56) are about 10.6 px. The tell-tale labels (22 px) are about 12 px.
  - `balisage.js` `lateral()` `draw()`: SVG zone text `font-size="10.5"` and `"12"` on a 400 unit viewBox, about 9.5 to 11 px.
- Fix: add a shared helper in `index.html`, e.g. `api.fs(px, canvas, W)` returning `Math.max(px, 13 / (canvas.clientWidth / W))`. Use it for every `ctx.font` in modules, or build narrow canvases with a smaller logical size as `securite.js` already does with `NARROW`. Minimum target: 13 px on screen. Move critical data (chrono, target buoy, wind speed) out of the canvas: the DOM `.bouees-status` and `.instr` already duplicate them, so hide the tiny canvas copies below 600 px. In `balisage.js` use font-size 14+ viewBox units and shorten the label.

### H3. Buoy game on a phone: Bruno's live feedback is off-screen while playing
- Where: `bouees.js`, `game = h('div', ..., selRow, introBox, topRow, autoLbl, statusEl, liveEl, canvas, pad, sailPad, instr, endBox)`. The bubble `liveEl` (`min-height: 6.6em`) sits ABOVE the canvas, and the steering pad is BELOW it.
- Problem: from Depart/Pause (top) to the pad (bottom) is about 700 px, more than one phone screen. While the thumbs hold "Babord/Tribord", the user sees canvas plus pad but not Bruno. The time-critical messages ("Mauvais cote", "Aie... +10 s", "Le vent refuse !", "Tu es face au vent") are missed. This is the module where the pedagogy depends on that live feedback.
- Fix (mobile, width < 600 px):
  1. Order: canvas, then pad, then a ONE-line Bruno banner (`liveEl` compact, `min-height:0`, `aria-live`), then status, then instruments (collapsed in a `<details>`).
  2. Put Pause inside the pad row (a third 68 px button), and keep Depart/zoom above the canvas.
  3. Alternatively draw the current Bruno message as a banner at the bottom of the canvas (with the readable font from H2).
  4. Collapse `introBox` (1 to 2 long bubbles) into a `<details open>` "Consigne du niveau" that auto-closes on Depart.

### H4. Module order: the Port module (4) depends on things taught in modules 6, 7 and 8
- Where: `index.html` `CSLH.META` order and the `<script>` order.
- Evidence:
  - `port.js` scenes use the priority rules ("regle 9", "navire a moteur", "face a face : chacun sur tribord"), taught only in `securite.js` ("Les regles de barre").
  - `port.js` uses VHF channels 9/12/16 (re-taught in module 8), red-left buoyage (re-taught in module 7), marnage/tenue du plein (re-taught in module 6).
  - `port.js` glossary popups for "Marnage" and "Tenue du plein" appear before the real lesson.
  - Module 3 mentions "force 5" before Beaufort is taught (module 7).
- Fix: reorder to: 1 bateau, 2 vent, 3 manoeuvres, 4 securite, 5 bouees, 6 balisage, 7 carte, 8 port, so the Port becomes the final integration "le jour J". This puts the man-overboard drill and the right-of-way rules right after the manoeuvres they depend on (quick-stop needs the tack). Change `num` in `CSLH.META`, the `<script>` order, `DESIGN.md` ids list, and the "Module N" wording in `pageHome` (Bruno's welcome text says "module 1 ... le 2 ... parcours de bouees"). To verify before moving: that `securite.js` does not rely on balisage or carte concepts (nothing seen so far).
- If reordering is refused: add a "Avant ce module" line on the Port page ("Tu verras les regles de barre au module 8, reviens ici apres") and make the quiz of module 4 not ask about rules from 7/8.

### H5. Safety comes last, and nothing says it at the start
- Where: `pageHome()` in `index.html` (welcome bubble) and `bateau.js` section 1. Safety is module 8.
- Problem: a first-time sailor reads 7 modules before hearing "gilet", "une main pour soi", "tu ne touches a rien sans l'ordre de Bruno", "tu baisses la tete". Reading order also matters for a user who stops after module 3.
- Fix:
  1. In `pageHome()`, under Bruno's bubble, add a short card "3 regles d'or avant de monter a bord": "1. Gilet de sauvetage sur toi des que tu es a bord. 2. Une main pour toi, une main pour le bateau. 3. Tu fais ce que Bruno dit, et si tu ne comprends pas, tu demandes."
  2. Repeat as an `api.callout(b, 'attention', ...)` at the end of `bateau.js` section 1.
  3. See H4 for moving "La securite" to position 4.

### H6. Home screen: no primary action, and the module list starts about 1000 px down on a phone
- Where: `pageHome()` in `index.html`. Order on a phone: hero (title, intro, 300 px rose art), Bruno bubble, 4 crew cards (2 x 2), THEN the module grid and the badges.
- Problem: "what do I do?" is answered only inside Bruno's bubble text. No button. The recommended module is not visually distinguished. Status text "Avec Bruno" is a guide name, not a state, and a failed quiz (score < 60 %) looks identical to "never started".
- Fix:
  1. Right after `.intro`, add a full-width `.btn.primary`: "Commencer : Le bateau" (no progress) or "Continuer : <firstTodo.title>" (linking to `'#' + firstTodo.id`).
  2. On <= 720 px hide `.hero-art`, or reduce it to about 120 px.
  3. Replace the 4 crew cards with one row of 4 avatars + names (roles shown in modules). They are context, not content.
  4. Mark the next module card (`.modcard.next`: accent border plus label "Prochaine etape"). Status labels: "A faire", "Quiz a refaire - 50 %", "OK Badge Mousse - 85 %".
  5. Remove the dead state "Bientot a bord" / `.locked` (all 8 modules exist).

### H7. Modules are very long, with no index, no section counter and no way to resume
- Where: `pageModule()` / `CSLH.section()` in `index.html`. Counts: bateau 6 sections, vent 6, manoeuvres 6 (with 4 steppers and 4 games), carte 7, balisage 7, securite 6. On a phone each section is 3 to 8 screens.
- Problem: the user cannot see how far they are, cannot jump to the Quiz, and after a reload starts again at the top. Fatigue and dropout risk for an adult learning in short sessions.
- Fix:
  1. Under `.mod-head`, auto-generate "Dans ce module" (a numbered list of anchors to each `<section>`), plus an estimate ("environ 15 min").
  2. In `CSLH.section()` give each section an `id` and show "2 / 6" in the header; store visited sections with `api.store` and show a check mark.
  3. At the end of each section, a small "Section suivante" link.
  4. Optional: save the last section and offer "Reprendre ou tu en etais".
  5. Each module opens with 2 or 3 lines "A la fin tu sauras : ...".

### H8. Cognitive load: advanced content is mixed into the mandatory path
- Where and what:
  - `bateau.js` `PARTS`: 23 numbered points on one drawing, including latte, barre de fleche, pataras, bande de ris, hale-bas, bas-hauban (section 4). A crew member needs about 10 (coque, cockpit, barre, bome, GV, genois, mat, filieres, bouee fer a cheval, jupe/echelle, pare-battage) plus winch, which is missing from `PARTS` although it appears everywhere in module 3.
  - `manoeuvres.js`: spi (6 steps, tangon, bras) and the 9-step reefing sequence are skipper-level tasks for a first outing.
  - `carte.js` section 5: declinaison/deviation/"cap compas", relevements, "regle Cras". The "A retenir" says literally "Cap vrai = (atan2 de l'ecart est/nord)", which is code, not language. Section 2 and 3 (hauteur d'eau, douziemes) matter far more.
  - `balisage.js`: instruments plus a timed 12-draw drill with points (see M11).
- Fix:
  1. Add `core: true` to about 10 `PARTS`; the "Retrouve-le" game draws only from core by default (`getIds`), with a button "Toutes les pieces". Add a `winch` part.
  2. Wrap spi, the reef animation, carte sections 5 and 6, and balisage instruments in `<details>` titled "Pour aller plus loin - pas indispensable pour ta premiere sortie".
  3. In `data/quiz.js` add `adv: true` to questions on these and exclude them from the quiz (or at least from the 60 % rule).
  4. Replace the atan2 sentence with: "Le cap se lit sur la rose de la carte : 000 = nord, 090 = est, 180 = sud, 270 = ouest."

### H9. Glossary pop-ups: broken lookups, wrong entries, terms used before they are defined
- Where and why:
  1. `glossFind()` in `index.html` does not match `t('Grand-voile')` (first term of the whole game, `bateau.js:485`: "grand voile" is not a prefix of "grande voile"). Same for `term('Avant-port')` (`port.js:348`), `term('Deviation')`, `term('Amer')` (`carte.js:541, 546`): the popover shows "Definition a venir dans le glossaire." (no matching entry in `data/glossaire.js`).
  2. `t('Amure','amure')` in `bateau.js:793/857` ("le point d'amure") resolves to the entry "Amures" (side the wind comes from), not "Point d'amure". Use `t("Point d'amure", 'amure')` and `t("Point d'ecoute", 'ecoute')`.
  3. Defined AFTER use: in `vent.js` section 2 the instruments, the canvas ("BABORD amures") and the 6 challenges ("tribord amures") are used before `T('Amures')` appears, in the final "A retenir". "Cap" is a HUD label in modules 2, 3 and 5 but explained only in module 6.
  4. Never wrapped although they are in the glossary: au vent / sous le vent (used in module 1 genois text, in module 2 tell-tale labels "Penon sous le vent", and in "A retenir"), lit du vent, winch, tangon, drisse/balancine/bosse de ris (module 3 reef), Beaufort, gite (only once). Not in the glossary and not explained: auloffee (module 3, 4 times), erre, contre-barre, affaler, ridoirs, GV (used from `vent.js` on, defined only as a part name `Grand-voile (GV)`).
  5. Speed abbreviation "nd" (instruments in vent, manoeuvres, bouees; "12 nd" on canvases) vs "noeuds" in prose. `Noeud` is only defined in module 6.
- Fix: (a) add the 3 missing glossary entries ("Avant-port", "Deviation", "Amer") and a `norm()` alias for "grand-voile"; (b) make `glossFind` return null for ambiguous prefixes and log in dev; (c) in `vent.js` section 2's intro bubble add `T('Amures')` with one line: "Amures : le cote d'ou vient le vent. Vent par la droite = tribord amures."; (d) wrap "au vent / sous le vent / lit du vent" in the vent intro; (e) write "nœuds" in full, or define "nd" once in the first instrument panel ("nd = nœuds"); (f) define GV in `bateau.js` section 1 ("la grand-voile, ou GV").

---

# MOYENNE (11)

### M10. Step-by-step players: autoplay is too fast and the layout hides the canvas while reading
- Where: `manoeuvres.js` `stepper().replay()`: `autoId = later(nxt, 4200)` (4.2 s per step) while each card carries 40 to 80 words (roles + said + note). Layout `.manoeuvres-st` on mobile: canvas, HUD (2 x 2), 3 buttons, card, THEN the step list.
- Problem: "Rejouer tout" moves on before an adult can read the card (and `aria-live="polite"` on the card re-announces every 4 s). On a phone the canvas leaves the screen as soon as the user scrolls to read the card.
- Fix: 9 s per step (or a "Lecture auto" toggle off by default and "Etape suivante" as the main action). Put the step buttons and the step title directly under the canvas, then card, then the list (hide the list in a `<details>` on mobile). Shorten the HUD to 2 cells on mobile.

### M11. Vent section 2 (first real interaction of the module): the challenge UI is split around the canvas
- Where: `vent.js` section 2: `body.append(tabs, chBox, cb.box, note, ctl, instr, adv)`. `chBox` (question + feedback + "Valider") is ABOVE the canvas; the controls Lofer/Abattre are BELOW it.
- Problem: on a 667 to 800 px high phone with the 100 px sticky bar, the user drags/taps the boat then must scroll up to "Valider" and back down for the feedback. Also the paragraph "Clique dans le dessin puis utilise les fleches du clavier" is shown on touch devices (useless), and in section 1 the 8 compass buttons are visible but disabled during the example (`setButtons(false)` in `intro()`), with the only active button ("A toi de jouer") below them.
- Fix: order = tabs, challenge question (one line), canvas, controls (Lofer / Abattre / Changer d'amures), "Valider" + feedback, then instruments and advice. Show the keyboard sentence only when `matchMedia('(hover:hover)')`. In section 1 `intro()` hide `btnRow` until "A toi de jouer".

### M12. Reefing slider contradicts its own text and the Beaufort scale
- Where: `manoeuvres.js` `rigs[]` indexed by `bf.force - 2`. Result: force 4 ("Jolie brise") shows "1 ris... Bonne brise : on prend un ris"; force 5 ("Bonne brise") shows "2 ris... Vent frais... on rentre"; force 6 and above show "Grand frais".
- Problem: the section intro says "a partir de force 5" for the first reef; the slider recommends it at force 4 and "on rentre" at force 5, while the labels name the wrong forces. DESIGN.md says a beginner sails up to force 4, caution at 5, warning from 7. Alexei would memorize false thresholds, which is a safety issue.
- Fix: rebuild the table by force: F0-3 full sail; F4 "Jolie brise, tu peux sortir, surveille la gite"; F5 "Bonne brise, un ris, prudence pour un debutant"; F6 "Vent frais, 2 ris, on ne sort pas en debutant"; F7+ "Grand frais, on reste au port". Use `bf.nom` from the API instead of hard-coded names, and write the sentence "Debutant : on sort jusqu'a force 4" once.

### M13. Bateau profile drawing on a phone: tiny hotspots, cluster, detail card below the fold
- Where: `bateau.js` section 2: `.bateau-hot .hit{r:34px}` at max-width 640 px, in viewBox units; the viewBox is 800 wide, shown at about 358 px (scale 0.45), so the hit target is about 30 px diameter and the visible dot about 19 px. Points 4, 5, 6 (mat, barre de fleche, hauban) and 1, 2, 3 are within 60 to 100 units. The zoom button exists ("Agrandir le schema") but is off by default. The detail card (`fiche`) is under the SVG; after a tap nothing visible changes in the viewport if the card is below it, and in zoom mode the frame is 520 px tall.
- Fix: on width < 640 px default to the zoomed view (class `zoom`) or default to the list of parts (the `<details>` "Voir la liste des pieces" is a much better phone entry, so open it by default and make the chips 44 px high). After `pick()` call `fiche.scrollIntoView({block:'nearest', behavior:'smooth'})` (respect reduced motion) or display the card as a sticky bottom sheet. Keep the "Decouvertes : n / 23" counter visible near the drawing, not only in the card.

### M14. Too much reading before the first interaction
- Where: `bateau.js` section 1 (Bruno 45 words, 4-card grid, Martin bubble, BATTERIE SVG, callout: NO interaction); `manoeuvres.js` section 1 (3 bubbles, 9 order cards each with "Dit par" and a sentence, and only then "Joue la scene"); `vent.js` section 1 is fine.
- Fix: `bateau.js`: right after the BATTERIE drawing, add a 3-question "Gauche ou droite ?" tap exercise (reuse the section 3 sector quiz in a reduced form) before the callout. `manoeuvres.js`: show 3 order cards (Pare a virer ?, Pare !, On vire !) and put the 6 others in a `<details>` "Les autres ordres du bord"; move "Joue la scene" above the card list. Remove the "id" card grid in `bateau.js` section 1 (12 m / 1 mat / ...) or keep one line.

### M15. Quiz: no review of mistakes, explanation may be below the fold, one threshold for everything
- Where: `CSLH.quiz()` in `index.html`: `answer()` appends `.explain` and `nx` at the bottom with `focus({preventScroll:true})`; `finish()` shows only the score and generic messages.
- Fix:
  1. After `answer()`, call `explain.scrollIntoView({block:'nearest'})`.
  2. Keep a `missed` array. On the result screen, show "A revoir" (question + `explain`), and, if each question gets a `sec` field in `data/quiz.js`, a link to the matching section anchor (needs H7 anchors).
  3. On a failed attempt do not display the empty progress as "0 bonne" only; say what is missing: "Il te manque 2 bonnes reponses pour le badge".
  4. Safety module: require 80 % (or show missed items regardless), because a 60 % pass on "homme a la mer" leaves a real knowledge gap.
  5. The quiz intro is a Bruno bubble in `bateau.js` and `vent.js` only, a bare "Quiz" elsewhere: harmonize (see M18).

### M16. The final memo is too thin to make Alexei "ready to board"
- Where: `pageMemo()` in `index.html` (8 static callouts, no module renders it: `modules.memo` does not exist).
- Missing: the 6 man-overboard reflexes; the beginner wind limits ("je sors jusqu'a force 4, prudence a 5, jamais au-dela sans Bruno"); the 3 crew commands (Pare a virer ? / Pare ! / On vire !) and "baisse la tete" for the boom; how to check water depth (sonde + maree vs tirant d'eau 1,9 m); cardinal marks and lights in 1 line; what to wear and bring (a "Jour J" checklist). It is also not linked to the modules or to progress, and is only reachable from the top bar and the last pager button.
- Fix: structure in 3 blocks: "Avant de partir", "A bord", "En cas de probleme" (about 12 items, one line each, each with a link "revoir : module N"). Add a self-check "Je sais l'expliquer" checkbox per item stored via `api.store`. Add `@media print` and a "Imprimer / enregistrer en PDF" button. From the home page at 8/8, make "Ouvre ton memo" the primary button. A module "Resume en 5 lignes" at the top of each Quiz section (from `data` or the "A retenir") could feed the memo automatically.

### M17. Badges and progress do not motivate much
- Where: `pageHome()` badge row; `CSLH.complete()` toast (`2600 ms`, "Badge obtenu : Mousse (anchor)"); `META.badge` names.
- Problem: the badge row repeats the cards (a number in a circle plus a name), with no icon and no new information. The toast vanishes in 2.6 s, right on top of the quiz result. No milestone ("4/8", "8/8"). Badge names mix ranks (Mousse, Equipier, Barreur, Navigateur, Chef de quart) with non-ranks ("Lit du vent", "Capitainerie", "Vigie"). "Chef de quart" for a beginner who passed 60 % overpromises.
- Fix: put the badge inside the module card when earned and remove the separate "Tes badges" row; use one progress bar "3 / 8 badges - mi-parcours". Toast 5 s, and say what is next ("Prochaine etape : Les manoeuvres"). At 8/8 Bruno's bubble: "Tu es pret a embarquer. Relis ton memo et on se retrouve sur le ponton." with the memo button. Rename badges consistently as ranks: Mousse, Matelot, Equipier, Barreur, Navigateur, Vigie, Second, Equipier confirme (to your taste), avoiding overstated titles.

### M18. Inconsistencies of vocabulary and structure between modules
- "Pres" has three names: `S.ALLURES` has "Pres serre" (40-50) and "Pres (bon plein)" (50-75), the rose labels say "Bon plein", the text says "pres", `manoeuvres.js` says "pres bon plein (ici 55)" but the virement cap 45 is shown in the HUD as "Pres serre". Define once in `vent.js` section 2: "Pres = tout l'intervalle 40-75. Pres serre (40-50) = tout pres de la zone morte. Bon plein (50-75) = l'allure confortable." and reuse the same words in manoeuvres, bouees and memo.
- Speed "nd" vs "noeuds"; "GV" vs "grand-voile" vs glossary "Grande voile"; "lofer" vs "loffer" (`securite.js` caption 6: "On loffe"); "barrer" vs "barre".
- Section titles: only `carte.js` numbers its sections ("1. Lire une carte" ... "7. Quiz"); others don't. Quiz section: Bruno bubble + badge name in bateau/vent; "Verifie ce que tu as retenu" only in manoeuvres/port/carte; securite "Chef de quart : 60 % pour le badge". Standardize on: lead "Valide ton badge <nom> (60 %)" plus a short Marie/Bruno bubble.
- "A retenir" placement: before the order games in manoeuvres, after in others; 4 separate callouts at the end in bouees. Prefer one "A retenir" per section, right after the manipulation.
- Characters: DESIGN.md gives Martin the naive questions and Thibaut the typical mistakes; in `bateau.js` Thibaut asks the naive questions ("Donc l'ecoute, c'est une corde ?") and Martin gives the mnemonic. Either update DESIGN.md or swap. Minor but confusing for the "who is who" the home page promises.

### M19. Touch targets and the sticky top bar on phones
- Where: `index.html` CSS: `.topnav a` (padding 6px 10px, about 34 px high), `.btn.small` (36 px), `.chip` (36 px), glossary `.chip` filters, `.term` inline buttons (about 20 px), `.pop` has no close button.
- Problem: below the 44 px guideline in the most-used navigation. `.topbar` is sticky and wraps on 2 rows at 390 px (brand 1.45 rem + 3 pills + progress pill), about 100 px lost on every screen, which also reduces the room for canvases (see H1, M11).
- Fix: `@media (max-width:720px){ .topbar{position:static} .topnav a,.chip,.btn.small{min-height:44px; display:inline-flex; align-items:center} .progress-pill{...} }` or keep it sticky but one-row (icon + title, nav as 3 icon buttons). Give `.term` `padding-block:.2em` and `touch-action:manipulation`. Add a small "Fermer" or tap-anywhere hint and a "Voir au glossaire" link in `.pop`.

### M20. Buoyage exercise: labels read as a double negation, tiny text, and a stress timer
- Where: `balisage.js` lateral section (`bal-hit` zones labelled "bouee a / tribord", SVG text 10.5 to 12 units) and the training section ("12 tirages chronometres", points, bonus under 6 s).
- Problem: the user must translate "I want the red buoy on my left when entering" into "tap the zone saying 'bouee a babord'", which is the opposite side on screen. The instruction in `intro()` explains it, but reading it each round is heavy. A points-for-speed drill is in tension with "la pedagogie prime sur le jeu" for a learner.
- Fix: label the zones by what the helm does ("Passer a gauche" / "Passer a droite") and show the consequence after the tap ("la bouee reste a ta droite = tribord"); font >= 14 units. Make the timer optional (default off, button "Mode chrono"), keep the explanation text in all cases.

### M21. Contrast of the green used for "correct"
- Where: `index.html` `--tribord: #1d8a4b`. On white `--card` the ratio is about 4.4:1 (just below 4.5 for body text); on `--sea` (#d5e7ec) about 3.4:1. Used as text color in `.callout.astuce .k`, `.vent-fb.ok`, `.bateau-fb.ok` (inside `.panel`, which is sea-colored), `.bal-ok`, and in `.st.done` on the home cards.
- Fix: darken the light-theme green for TEXT only (e.g. a new `--tribord-ink: #14703a`), keep the bright one for fills and borders. Also `.instr small` is 0.7 rem (11 px) at 75 % opacity: raise to 0.78 rem and 100 % opacity.

---

# BASSE (5)

### L22. Glossary page
- Where: `pageGlossaire()` in `index.html`.
- Fix: show a link "Voir dans le module N" using `g.module` (already in the data); add a result count under the search ("12 mots"); make category chips 44 px; the `.term` button should carry `aria-expanded` and the popover `aria-live="polite"`.

### L23. Controls that look active but do nothing, and locked levels without a reason
- Where: `port.js:512` (scene tabs: `if (running && !answered) return;` silently ignores a tap); `bouees.js:358` ("2. La bouee au vent (verrouille)" with no hint how to unlock; level chips are `.chip`, 36 px).
- Fix: set `disabled` and `aria-disabled` plus a title text while a scene is running ("Termine d'abord cette situation"). For bouees, write "(verrouille : finis le niveau 1)", and consider unlocking all levels (the game is a practice area, and gating may block a learner who struggles on level 1).

### L24. Offline and language
- Where: `index.html` lines 3 to 4 load Google Fonts from the network; the page has no `lang` attribute visible in the shell (the file starts with `<title>`).
- Problem: on the boat or in the marina the phone may have no data. Fonts fall back to system fonts (acceptable), but nothing guarantees that the game itself loads offline. Screen readers pronounce French badly without `lang="fr"`.
- Fix: ensure `<html lang="fr">` in the host page; ask the developer if a simple offline cache of the files is possible (at least the Memo). Keep the font stack fallbacks (they exist).

### L25. One-time viewport decisions that do not follow rotation or resize
- Where: `securite.js:507` `const NARROW = window.innerWidth < 560;` (canvas size fixed at render); `bouees.js:218` `zoomI = window.innerWidth < 600 ? 2 : 1`.
- Fix: recompute on `resize`/`orientationchange` (debounced), or choose with CSS only. Also `securite.js` uses the canvas `role="img"` with a static label; update the label with the caption text for screen readers.

---

## Inconsistencies between flows (summary)

| Topic | Where it differs |
|---|---|
| Quiz opening | Bruno bubble + badge name (bateau, vent); plain lead (manoeuvres, port, carte, bouees); "Chef de quart : 60 %" (securite) |
| Section titles | numbered only in carte |
| "A retenir" | after the manipulation in most modules, before the order games in manoeuvres, 4 separate callouts at the end in bouees |
| Wind-force advice | "reef from force 5" (text) vs "reef at force 4, go home at 5" (slider) vs DESIGN "beginner up to 4" |
| Allure names | pres / pres serre / bon plein used interchangeably |
| Units | nd vs noeuds |
| Characters | DESIGN roles for Martin/Thibaut inverted in module 1 |

## Not verified, to check on a real phone

1. `port.js` map hot spots (POI circles) and `securite.js` deck plan (`clickItem`) sizes against 44 px.
2. `balisage.js` cardinals section and the instruments widgets (second half of the file).
3. Real screen position of Depart, canvas and pad in `bouees.js` at 390 x 664 and 390 x 844.
4. Whether `securite.js` depends on concepts taught in modules 6 or 7 before reordering (H4).

## Suggested order of work

1. H1, H2, H3 (mobile blockers) and H9 (visible bugs: "Definition a venir", wrong "Amure").
2. H6, H7, H5 (home and navigation, safety message).
3. M12 (wrong wind thresholds), H4 (module order), H8 (core vs advanced content).
4. Memo and quiz recap (M16, M15), then the remaining Moyenne and Basse items.
