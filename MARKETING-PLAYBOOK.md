# Goldstar Goal Rush — Marketing & Growth Playbook

**Goal:** turn NFL football excitement into Goldstar showroom visits, social followers and brand love.
**Funnel:** See it → Play → Get hooked → Unlock 10% → Follow + Share (+5%) → Visit a showroom → Buy → Bring friends.

---

## What's already built into the game

| Hook | Why it works |
|---|---|
| **10 goals = 10% OFF** progress bar on every screen | A clear goal plus visible progress keeps people playing ("just 3 more!"). |
| **+5% for Follow FB + Follow IG + Share** | Turns every coupon into 2 new followers and 1 share. |
| **Challenge links** (`?c=1450&k=dharan`) | A friend's score shows as "A Dharan Bulls FC fan scored 1,450. Beat it?" Rivalry drives replays. |
| **Auto-made score card image** (1080×1350) | Ready for Instagram/Facebook Stories and WhatsApp status, already branded. |
| **Your club's home stadium** (10 clubs, local landmarks, crowd in club colours, card display) | City pride. "That's OUR stadium" screenshots get shared in fan groups. |
| **Your name & number on the shirt** | Personal, so people screenshot it and post it. |
| **Rival club every match** (keeper & wall in their kit) | Derby feelings: "I scored 8 past Dharan's keeper". |
| **Boot Locker: 6 Goldstar boots with stats**, unlocked with stars | Players *want* the product: each boot is a showcase. Add product links in config so a tap goes straight to the real shoe. |
| **Nepal Edition boots unlock with the 3 social tasks** | Gives a second reason, beyond the +5%, to follow and share. |
| **Golden Boot power-up** (golden Goldstar boots on your striker) | The product *is* the power. Players link the boot with "unstoppable". |
| **LED ad boards** behind the goal (editable text) | Brand messages are seen on every single shot. |
| **Daily bonus ball + day streak** | A reason to open the game every day. |
| **Event days** (2× points, night stadium theme) | Matchdays, festivals and Super Saturday give a reason to come back. |
| **Add to Home Screen** (PWA) and works offline | It sits on the phone like an app. |
| **Nepali touch**: pagoda skyline, Himalayas, prayer flags, "गोल!" | Feels local and proud, made for Nepal. |
| **Analytics events + UTM tags** | You can measure plays → unlocks → showroom clicks. |

---

## Launch plan (6 weeks)

### Week 0 — Prep
- Replace placeholder logos and social links, set the coupon end date, and brief **every showroom** (one-pager + `verify.html` bookmarked on the billing phone).
- Create one **shared Google Sheet** "Goal Rush redemptions" (code, showroom, date, bill no.).
- Print **A4/A3 QR posters** for showrooms, the stadium and colleges: *"Score 10 goals. Win 10% OFF. Scan & play."*

### Week 1 — Soft launch
- Staff and friends play first; post 3 teaser reels: *"Can you score 10?"* (screen-record the game, add crowd audio).
- Fix any feedback, then bump `sw.js` VERSION.

### Week 2 — Big launch on a matchday
- Turn on a `MATCHDAY MADNESS` event (2× points) in `config.js`.
- Put the QR on the stadium LED/big screen at half-time: *"Beat the keeper on your phone, win Goldstar 10% OFF."*
- Ask all 10 NFL clubs to share the game link with their club pre-selected: `…/?k=kathmandu` (works now, since the club is read from the challenge link).

### Weeks 3–5 — Keep it hot
- **Weekly "Top Scorer" contest:** players post their score card with `#GoldstarGoalRush` + tag @goldstar. Top 3 each week win a free pair of shoes. (Winners are judged from the posted screenshots, so nothing needs to change in the game code.)
- **Club war:** every Monday post *"Which club's fans scored most this week?"* based on hashtag posts. Rivalry posts get comments and shares.
- **Creator challenge:** 5–10 Nepali football/TikTok creators try to "score 10 in one go". Use `rewardMode: "single-run"` for a special creator week if you want it harder.
- **Festival events:** add dates for Tihar/Dashain/Losar/New Year with 2× points.

### Week 6 — Final whistle
- "Last 72 hours to claim your coupon" countdown posts, then a results video with redemption numbers and winners.

---

## Content ideas (copy-ready)

- Reel: POV swipe → keeper dives → **GOAL!** → coupon unlock. Caption: *"Swipe. Score. Save 10%. Link in bio ⚽"*
- Story poll: *"Top corner 🎯 or power shot 🔥?"* with link sticker to the game.
- Carousel: *"5 tricks to beat the Goal Rush keeper"* (curve, top corners, golden boot, wind, target).
- Showroom photo: customer holding new shoes + phone showing the coupon. *"Scored 10. Scored new Goldstars."*
- Nepali caption: *"१० गोल गर्नुहोस्, गोल्डस्टारमा १०% छुट पाउनुहोस्!"*

## In-showroom playbook
1. Greet: "Did you play Goal Rush?" Show the poster QR.
2. Check the code at `verify.html` → apply the discount → log it in the shared sheet.
3. Ask them to post a photo with `#GoldstarGoalRush` (optional freebie: socks/keychain).
4. Hand a small card with the QR: "Challenge your friends."

## KPIs to watch (Google Analytics)
- Plays per day, average games per player (target >3)
- `coupon_unlocked` / `game_start` (target 25–40%)
- `task_done` share rate (target >50% of unlockers)
- `showroom_click`, and redemptions in the shared sheet (the real ROI)
- Shares → new players (`utm_source=share` sessions)
- Instagram/Facebook follower growth during the campaign

## Boot-drop campaigns (new)
- Each new Goldstar launch = a new boot in the Locker. Add it to `config.js` → `shoes` + an SVG in `assets/svg/shoes/`.
- "Unlock the new boot in-game this week, buy it in-store with your coupon." Post the boot's stats card on Instagram.
- Limited events: make a boot cost fewer stars during a launch weekend (edit `price`).

## Easy upgrades later
- Real online leaderboard (Firebase/Supabase, ~1 day of work)
- Server-side unique codes (one per phone number via the lead form) for proper fraud control
- Seasonal skins: Dashain kite sky, Tihar lights, monsoon rain
- New Goldstar product drops as unlockable boot skins ("score 25 to unlock the new runner")
