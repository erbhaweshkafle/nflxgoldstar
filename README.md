# Goldstar Goal Rush — NFL Edition (v3)

A mobile-first HTML5 football game for **Goldstar × Nepal Football League**.
Pick your club, put your name on the shirt, lace up a pair of Goldstar boots and take free kicks in your club's own home stadium against a rival keeper and wall.
**10 goals unlock 10% OFF** at any authorised Goldstar showroom. **3 quick tasks add +5%** and unlock the *Nepal Edition* boots.

It's pure static HTML/CSS/JS with no build step, no server and no frameworks. Everything is drawn as vector art in code or as SVG, so it works on GitHub Pages as-is.

---

## 1. Publish on GitHub Pages

1. Create a public repo, e.g. `goldstar-goal-rush`, and upload **everything in this folder** (keep the folders, including the hidden `.nojekyll`).
2. Settings → **Pages** → *Deploy from a branch* → `main` / `(root)` → Save. Your game is live after about a minute at `https://YOUR-USERNAME.github.io/goldstar-goal-rush/`.
3. In `js/config.js` set `gameUrl` to that address.
4. In `index.html`, make `og:image` a **full** URL (`https://…/assets/img/og-image.png`) so Facebook and WhatsApp show the preview card.
5. Every time you change files later, bump `VERSION` in `sw.js` (`goalrush-v3`, …) so returning players get the update.

> To test on your own computer, use a tiny web server (e.g. `python -m http.server`) rather than double-clicking `index.html`. Browsers block some features on `file://`, and the keeper and wall would show default colours.

## 2. Before launch: must-change list

| File | What |
|---|---|
| `js/config.js` → `links` | Real Goldstar Facebook / Instagram / TikTok / showroom-finder URLs |
| `js/config.js` → `couponSalt` | Your own secret phrase (verify.html reads the same file) |
| `js/config.js` → `couponValidUntil`, `couponTerms` | Campaign dates and T&Cs |
| `js/config.js` → `clubs` | **Check every club's kit colours, pattern and stadium name** against official info |
| `js/config.js` → `shoes` | Boot names, stats, star prices; add `url` to link each boot to its product page |
| `js/config.js` → `events` | Your real matchday / festival dates (2× points + night stadium) |
| `assets/svg/logo-goldstar.svg` | **Replace with the official Goldstar logo** (same filename). The NFL logo and all club crests are the official files you supplied (`assets/logos/`). |
| `js/config.js` → `events` | The sample "MATCHDAY MADNESS" runs 19–20 Dec 2026 (2× points, night stadium). Change or delete it. |
| `index.html` `<head>` | Paste Google Analytics and/or Meta Pixel |

## 3. What's in the game

**v3 additions**
- **Official crests** for 12 clubs (`assets/logos/<club-id>.png`), shown on the giant stand banner, crest flags, roof fascia, LED boards, scoreboard (home & away), VS intro, club picker, profile and share card. Add a club by dropping its PNG there and adding an entry in `config.js`. Set `active: false` to hide one.
- **Kits from your jersey photos without sponsors**: Lalitpur City (red/black stripes, gold trim), Butwal Lumbini (maroon motif, gold trim), Biratnagar City (blue with orange chevrons), Pokhara Thunders (blue with sky yoke), FC Chitwan (blue, white trim). Clubs without a photo use their crest colours.
- **Change boots mid-match** (BOOTS button, bottom-left, between kicks). The new **Accuracy** stat pulls shots that would just miss past the post or bar into the corner, reduces wind and makes height easier.
- **Scratch-to-reveal coupon**: a gold foil card you rub off with your finger; Copy and Save unlock after the reveal.
- **Stadium sound**: a pea-whistle before every kick and at full time, a crowd bed (rumble, murmur, dhol drums, clap chants, fan whistles, horns), an "AAAH" roar with applause, horns and a chant on goals, "OOH" on the woodwork, groans on misses, fireworks.
- **Goal celebrations**: jump, airplane run, fist pump and knee slide (random), with fireworks, pyro flames on the stand, crowd jumping and a GOAL! flash on the scoreboard.

**Team-wise environment**
- 12 clubs, each with its **own home stadium**: city skyline and landmarks (Kathmandu has Dharahara and a pagoda, Pokhara has Machhapuchhre, Butwal has a stupa, Jhapa has Kanchenjunga and tea gardens, Lalitpur has a shikhara temple, Dharan and Birgunj have clock towers, Chitwan has jungle hills…), crowd in club colours, a **card display spelling the club code**, waving fan flags, club banners, the LED band and a live stadium scoreboard.
- Each match draws a **rival club**: their keeper and defensive wall wear the rival kit, and away fans sit in their own section.
- **Day / dusk / night** follows the real clock in Nepal (or set it in Settings). Night gives floodlight glow and phone torches in the stands. Event days are forced to night.

**Your player**
- Animated striker seen from behind in **your club's kit** (stripes, hoops, sash, halves, pinstripes, chevron), with **your name and number on the back**, 4 skin tones, and your **Goldstar boots on his feet**.
- Run-up, plant, strike, follow-through. He celebrates goals and puts his hands on his head after misses.

**Boot Locker (Goldstar shoes)**
- 6 boots: Sky Runner (based on your product photo), Kathmandu Street, Thunder Strike, Himal Ice, Nepal Edition and Golden Legend.
- Stats change the gameplay: **Power** (faster shots, harder to save), **Curve** (stronger bend), **Control** (less wind, easier height control).
- Unlocked with **stars**. Stars come from goals (+1, plus +1 per bonus like Top Bins or Bullseye), a daily login (+5), and a 10-goal game (+5). The Nepal Edition also unlocks free when all 3 bonus tasks are done.

**Shooting physics (no zig-zag)**
- Each shot is fixed at the moment of the kick as **one smooth curve**: a constant sideways bend (from your swipe and the wind) plus a real gravity arc. It never changes direction mid-air.
- The bend is read from the *average* shape of your swipe, so finger wobble doesn't matter. Gentle swipes give low shots that skim the grass. The finger trail is smoothed.
- An **aim guide** (on by default, toggle in Settings) shows the dotted path and target ring while you swipe.
- The keeper reads the ball's *opening* direction, so bent shots fool him. He can't reach high **and** wide.

**Progression and hooks**
- Levels every 3 goals: new angles → wall (L3) → wind (L5) → bigger wall → jumping wall (L7) → pro keeper.
- ×5 combo, Golden Boot power-up every 3-goal streak, 🎯 target bonus, top-corner bonus.
- Daily bonus ball, daily stars, day streak, event days, challenge links (`?c=SCORE&k=CLUB`), club links (`?k=pokhara` pre-selects the club).

**Settings**: sound effects, crowd and drums, vibration, aim guide, match time (Auto/Day/Dusk/Night), graphics (High/Low), how to play, reset progress.

## 4. Rewards and showroom check

- Coupon format `GSNFL10-ABCD-EFGH-XY` (becomes `GSNFL15-…` after the tasks). The last 2 characters are a checksum.
- Players can copy the code, **save the coupon as an image**, or open the showroom finder.
- **`verify.html`**: bookmark it on each billing counter. Type the code to get **VALID 10% / 15%**, **NOT VALID** or **EXPIRED**, then mark it redeemed.

### Honest limitations of a static site
- **Follows and shares can't be verified** without a server, so tasks are honour-based: the page opens, and the task is ticked when the player returns after 4+ seconds.
- **Codes can be forged by someone technical**, because the checksum logic is visible in the page source. It stops casual made-up codes. For real control, log every redeemed code in **one shared Google Sheet** across showrooms (one code = one use). The redeemed marks in verify.html are per device only.
- Clearing browser data resets a player's progress. Showroom-side logging is your safeguard.
- Optional lead capture (name + mobile before the coupon) can post to a Google Apps Script:
  ```js
  function doPost(e){ const d=JSON.parse(e.postData.contents);
    SpreadsheetApp.getActiveSheet().appendRow([new Date(),d.name,d.phone,d.club,d.code]);
    return ContentService.createTextOutput("ok"); }
  ```
  Deploy as a Web app (Anyone), then set `leadCapture: { enabled: true, endpoint: "URL" }` and mention the data use in your T&Cs.

## 5. File map
```
index.html            game, menus, sheets
verify.html           showroom coupon checker (noindex)
manifest.webmanifest  install to home screen
sw.js                 offline cache (bump VERSION on every deploy)
css/style.css         game UI
js/config.js          ← EDIT: rewards, links, clubs, stadiums, boots, events, ad boards
js/art.js             stadium builder, crowd, kits, animated striker
js/game.js            camera, physics, keeper AI, wall, input, effects
js/audio.js           all sounds, synthesized live (no audio files)
js/app.js             screens, stars, locker, rewards, tasks, sharing, settings
assets/svg/           ball, keeper + dive, wall defender (recoloured per rival), target,
                      Goldstar logo, title, golden boot, shoes/ (6 Goldstar boots)
assets/logos/         official club crests + NFL logo (PNG, transparent)
assets/icons/         UI icon set (SVG), favicon, app icons
assets/img/           your stadium & shoe photos, og-image.png
assets/fonts/         Anton + Inter (self-hosted, SIL OFL)
MARKETING-PLAYBOOK.md launch & growth plan
```

## 6. Analytics events
`game_start` (club, rival, shoe, event), `goal`, `coupon_revealed`, `game_over`, `coupon_unlocked`, `task_open`, `task_done`, `coupon_upgraded`, `coupon_saved`, `showroom_click`, `share`, `club_select`, `shoe_unlock`, `shoe_equip`, `lead_submitted`.
