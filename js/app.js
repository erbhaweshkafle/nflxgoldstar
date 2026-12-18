/* =========================================================================
   Goldstar Goal Rush — app: screens, progression, locker, rewards, sharing
   ========================================================================= */
(function () {
  const CFG = window.GAME_CONFIG;
  CFG.clubs = CFG.clubs.filter((c) => c.active !== false);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const STORE = "gsnfl_goalrush_v2";
  const SKINS = ["#e2b08a", "#c68e64", "#a8714b", "#7d5236"];

  /* ---------------- saved state ---------------- */
  const defaults = {
    best: 0, careerGoals: 0, bestRunGoals: 0, games: 0, stars: 0,
    club: null, name: "", number: 10, skin: 1,
    shoe: "sky", owned: ["sky"],
    coupon: null, tasks: { facebook: false, instagram: false, share: false }, lead: false,
    lastDay: null, dayStreak: 0, bonusBallDay: null, loginDay: null, tutorialSeen: false,
    settings: { sound: true, crowd: true, vibration: true, aimGuide: true, quality: "high", time: "auto" },
  };
  let st = load();
  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { s = {}; }
    s = Object.assign({}, defaults, s);
    s.tasks = Object.assign({}, defaults.tasks, s.tasks);
    s.settings = Object.assign({}, defaults.settings, s.settings);
    if (!Array.isArray(s.owned) || !s.owned.length) s.owned = ["sky"];
    return s;
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) {} };

  /* ---------------- helpers ---------------- */
  function track(name, params) {
    params = params || {};
    try { window.dataLayer && window.dataLayer.push(Object.assign({ event: name }, params)); window.gtag && window.gtag("event", name, params); window.fbq && window.fbq("trackCustom", name, params); } catch (e) {}
    if (CFG.debug) console.log("[track]", name, params);
  }
  const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmt = (n) => Number(n || 0).toLocaleString("en-US");
  const club = () => CFG.clubs.find((c) => c.id === st.club) || CFG.clubs[1];
  const shoe = () => CFG.shoes.find((s) => s.id === st.shoe) || CFG.shoes[0];
  const allTasksDone = () => st.tasks.facebook && st.tasks.instagram && st.tasks.share;
  const discount = () => CFG.baseDiscount + (allTasksDone() ? CFG.bonusDiscount : 0);
  const unlocked = () => !!st.coupon;
  const look = () => ({ name: st.name || "GOLDSTAR", number: st.number || 10, skin: SKINS[st.skin] || SKINS[1] });
  const icon = (n) => `<i class="ico i-${n}"></i>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function toast(html, ms = 2300) {
    const t = $("#toast"); t.innerHTML = html; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), ms);
  }
  function show(id) { $$(".screen").forEach((s) => s.classList.toggle("open", s.id === id)); }
  let zTop = 20;
  const openM = (id) => { const m = $("#" + id); m.style.zIndex = ++zTop; m.classList.add("open"); };
  const closeM = (id) => $("#" + id).classList.remove("open");
  const anyModal = () => $$(".modal.open").length > 0;
  const haptic = (p) => { if (st.settings.vibration && navigator.vibrate) navigator.vibrate(p); };

  /* ---------------- events & time of day ---------------- */
  function activeEvent() {
    const t = todayStr(), e = (CFG.events || []).find((ev) => t >= ev.from && t <= ev.to);
    return e || (CFG.weekly && CFG.weekly[new Date().getDay()]) || null;
  }
  function timeOfDay() {
    const ev = activeEvent();
    if (st.settings.time !== "auto") return st.settings.time;
    if (ev && ev.time) return ev.time;
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h >= 6 && h < 16 ? "day" : h >= 16 && h < 18.5 ? "sunset" : "night";
  }

  /* ---------------- coupon codes ---------------- */
  const B32 = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function randId(n) { const a = new Uint32Array(n); crypto.getRandomValues(a); return Array.from(a, (v) => B32[v % 32]).join(""); }
  function makeCode(pct, id) { const body = `${CFG.couponPrefix}${pct}-${id.slice(0, 4)}-${id.slice(4, 8)}`, h = fnv(body + "|" + CFG.couponSalt); return `${body}-${B32[h % 32]}${B32[(h >>> 5) % 32]}`; }
  const couponCode = () => (st.coupon ? makeCode(discount(), st.coupon.id) : "");
  function unlockCoupon() { if (st.coupon) return false; st.coupon = { id: randId(8), at: Date.now() }; save(); track("coupon_unlocked", { goals: st.careerGoals }); return true; }

  /* ---------------- images ---------------- */
  const IMG = {};
  const SRC = {
    ball: "assets/svg/ball.svg", target: "assets/svg/target.svg", logoGs: "assets/svg/logo-goldstar.svg", logoNfl: "assets/svg/logo-nfl.svg",
    nfl: "assets/logos/nfl.png",
    title: "assets/svg/title-goal-rush.svg", shoePhoto: "assets/img/goldstar-shoe.jpg", stadiumPhoto: "assets/img/stadium-dusk.jpg", bootGold: "assets/svg/boot-golden.svg",
  };
  CFG.shoes.forEach((s) => (SRC["shoe_" + s.id] = `assets/svg/shoes/${s.id}.svg`));
  CFG.clubs.forEach((c) => (SRC["logo_" + c.id] = `assets/logos/${c.id}.png`));
  const logoSrc = (c) => `assets/logos/${c.id}.png`;
  const logoTag = (c, cls) => `<img class="${cls || "crest"}" src="${logoSrc(c)}" alt="${esc(c.name)} logo">`;
  async function loadAll() {
    const keys = Object.keys(SRC); let done = 0;
    const tick = () => { done++; $("#load-fill").style.width = Math.round((done / (keys.length + 2)) * 100) + "%"; };
    await Promise.all(keys.map((k) => Art.loadImg(SRC[k]).then((i) => { IMG[k] = i; tick(); })));
    try { await Promise.all([document.fonts.load("40px Anton"), document.fonts.load("800 20px Inter")]); } catch (e) {} tick();
    CFG.clubs.forEach((c) => (c.logoImg = IMG["logo_" + c.id]));
  }

  /* ---------------- scene / environment ---------------- */
  let rival = null;
  function pickRival() { const others = CFG.clubs.filter((c) => c.id !== club().id); rival = others[Math.floor(Math.random() * others.length)]; return rival; }
  async function setupScene() {
    if (!rival || rival.id === club().id) pickRival();
    await Game.setup({ club: club(), rival, tod: timeOfDay(), shoe: shoe(), look: look(), quality: st.settings.quality, aimGuide: st.settings.aimGuide, img: { ball: IMG.ball, target: IMG.target } });
  }

  /* ---------------- HUD ---------------- */
  function onHud(s) {
    $("#hud-score").textContent = fmt(s.score);
    $("#hud-level").textContent = "LEVEL " + s.level;
    $("#hud-stars").textContent = s.stars || 0;
    const lives = $("#hud-lives"); lives.innerHTML = "";
    for (let i = 0; i < Math.max(s.lives, 0); i++) lives.insertAdjacentHTML("beforeend", '<img src="assets/icons/ball-life.svg" alt="">');
    const sk = $("#hud-streak"); sk.hidden = s.streak < 2; sk.querySelector("b").textContent = "x" + Math.min(s.streak, 5);
    const boot = $("#hud-boot"); boot.hidden = s.boots <= 0 && !s.power; boot.classList.toggle("armed", !!s.power);
    $("#hud-boot-count").textContent = s.power ? "ON" : s.boots;
    const g = CFG.rewardMode === "single-run" ? s.goals : st.careerGoals;
    $("#hud-reward-fill").style.width = Math.min(100, (g / CFG.goalsToUnlock) * 100) + "%";
    $("#hud-reward-text").textContent = unlocked() ? `${discount()}% OFF UNLOCKED` : `${Math.min(g, CFG.goalsToUnlock)}/${CFG.goalsToUnlock} GOALS \u2192 ${CFG.baseDiscount}% OFF`;
  }
  function bigText(main, sub, cls, tags) {
    const fx = $("#fx"); fx.className = "fx " + (cls || "");
    fx.innerHTML = `<div class="fx-main">${main}</div>${sub ? `<div class="fx-sub">${sub}</div>` : ""}${tags && tags.length ? `<div class="fx-tags">${tags.map((t) => `<span>${t}</span>`).join("")}</div>` : ""}`;
    void fx.offsetWidth; fx.classList.add("play");
  }

  /* ---------------- game hooks ---------------- */
  let holdForCoupon = false, lastRun = null;
  const hooks = {
    onHud, haptic,
    onShot(shot) {
      const bits = [shot.D < 17 ? "PENALTY AREA" : "FREE KICK", Math.round(shot.D) + "M"];
      if (shot.wallN) bits.push("WALL \u00d7" + shot.wallN + (shot.jump ? " JUMPING" : ""));
      if (shot.target) bits.push("TARGET +250");
      $("#shot-info").textContent = bits.join("  \u00b7  ");
      setTimeout(() => Game.isPlaying() && SFX.whistle(1), 350);
      updateShoeBtn();
    },
    onResult(info, s) {
      window.__lastResult = info.type;
      if (info.type === "goal") {
        st.careerGoals++; st.stars += info.stars; save();
        const lines = ["GOAL!", "SUPER GOAL!", "WHAT A STRIKE!", "GOLAZO!", "UNSTOPPABLE!"];
        bigText(lines[Math.min(info.mult - 1, 4)], "+" + fmt(info.points) + "  \u00b7  \u2605 +" + info.stars + "  \u00b7  \u0917\u094b\u0932!", "goal", info.tags);
        if (info.earnedBoot) setTimeout(() => { toast('<img src="assets/svg/boot-golden.svg" alt=""><span><b>Golden Boot earned!</b> Tap it for an unstoppable shot</span>'); SFX.powerup(); }, 900);
        if (info.levelUp) setTimeout(() => levelBanner(info.levelUp), 1200);
        track("goal", { level: s.level, streak: s.streak, club: st.club });
        const reached = CFG.rewardMode === "single-run" ? s.goals >= CFG.goalsToUnlock : st.careerGoals >= CFG.goalsToUnlock;
        if (reached && !unlocked()) { unlockCoupon(); holdForCoupon = true; setTimeout(() => { SFX.unlock(); openRewards(true); }, 1700); }
      } else {
        const map = { saved: ["SAVED!", "The keeper read it"], blocked: ["BLOCKED!", "Bend it round the wall"], post: ["OFF THE POST!", "So close"], bar: ["CROSSBAR!", "Inches away"], wide: ["WIDE!", "Aim inside the posts"], over: ["OVER THE BAR!", "Swipe a little softer"] };
        const m = map[info.type] || ["MISS!", ""]; bigText(m[0], m[1], "miss");
      }
    },
    shouldHold: () => holdForCoupon,
    onGameOver: (s) => gameOver(s),
    onPause: () => openM("m-pause"),
    onTutorialDone: () => { st.tutorialSeen = true; save(); },
  };
  function levelBanner(L) {
    const n = { 2: "New angles", 3: "The wall arrives", 4: "Keeper warming up", 5: "Watch the wind", 6: "Bigger wall", 7: "The wall jumps!", 8: "Pro keeper", 9: "Legend mode", 10: "NFL LEGEND" };
    bigText("LEVEL " + L, n[L] || "", "level"); SFX.levelUp();
  }

  /* ---------------- flow ---------------- */
  async function startMatch() {
    SFX.init(); closeAll();
    pickRival(); await setupScene();
    const ev = activeEvent(); let lives = 3, bonus = false;
    if (st.bonusBallDay !== todayStr()) { lives = 4; bonus = true; st.bonusBallDay = todayStr(); }
    touchDay(); st.games++; save();
    show("screen-game");
    // match intro card
    const c = club();
    $("#intro-stadium").textContent = c.stadium.toUpperCase();
    $("#intro-home").textContent = c.name; $("#intro-away").textContent = rival.name;
    $("#intro-home-kit").innerHTML = logoTag(c, "intro-crest");
    $("#intro-away-kit").innerHTML = logoTag(rival, "intro-crest");
    $("#intro-sub").textContent = ev ? `${ev.name} \u00b7 ${ev.multiplier}\u00d7 POINTS` : unlocked() ? "Earn stars for new boots" : `Score ${CFG.goalsToUnlock} goals to win ${CFG.baseDiscount}% OFF`;
    const intro = $("#intro"); intro.hidden = false; intro.style.animation = "none"; void intro.offsetWidth; intro.style.animation = "";
    SFX.whistle(1); if (st.settings.crowd) SFX.startCrowd();
    Game.start({ lives, multiplier: ev ? ev.multiplier : 1, tutorial: !st.tutorialSeen });
    setTimeout(() => { intro.hidden = true; if (bonus) toast(icon("sun") + "<span><b>Daily bonus:</b> +1 extra ball today</span>"); }, 2100);
    track("game_start", { club: st.club, rival: rival.id, event: ev ? ev.name : "none", shoe: st.shoe });
  }
  function gameOver(s) {
    SFX.stopCrowd(); SFX.gameOver();
    const newBest = s.score > st.best; if (newBest) st.best = s.score;
    st.bestRunGoals = Math.max(st.bestRunGoals, s.goals);
    if (s.goals >= 10) st.stars += CFG.stars.perfectRun;
    save(); lastRun = Object.assign({}, s);
    const c = club();
    $("#go-home").innerHTML = logoTag(c, "board-crest") + c.short; $("#go-away").innerHTML = rival.short + logoTag(rival, "board-crest");
    $("#go-line").textContent = s.goals + " - " + s.saves;
    $("#go-score").textContent = fmt(s.score); $("#go-goals").textContent = s.goals; $("#go-streak").textContent = s.bestStreak;
    $("#go-stars").textContent = "+" + ((s.stars || 0) + (s.goals >= 10 ? CFG.stars.perfectRun : 0));
    $("#go-newbest").hidden = !newBest;
    const ch = challenge(); $("#go-challenge").hidden = !ch;
    if (ch) $("#go-challenge").textContent = s.score > ch.score ? `You beat your friend's ${fmt(ch.score)}! Send it back.` : `Your friend scored ${fmt(ch.score)}. Go again!`;
    const g = CFG.rewardMode === "single-run" ? st.bestRunGoals : st.careerGoals, left = Math.max(0, CFG.goalsToUnlock - g);
    $("#go-reward").innerHTML = unlocked()
      ? `<button class="btn btn-gold" data-act="rewards">${icon("ticket")} MY ${discount()}% OFF COUPON</button>`
      : `<div class="progress"><div style="width:${Math.min(100, (g / CFG.goalsToUnlock) * 100)}%"></div></div><p><b>${left} more goal${left === 1 ? "" : "s"}</b> to unlock <b>${CFG.baseDiscount}% OFF</b> at Goldstar</p>`;
    const next = CFG.shoes.find((x) => !st.owned.includes(x.id) && x.price > st.stars);
    const tips = ["Bend your swipe like a ')' to curl the ball round the wall.", "Keepers can't reach high AND wide. Aim for the top corners.", "A quick flick flies high. A gentle swipe stays low.", "3 goals in a row = Golden Boot. Save it for the jumping wall.", "Wind pushes the ball sideways. Aim against it.", "Turn on Aim guide in Settings to see the curve before you shoot."];
    $("#go-tip").textContent = next ? `${next.price - st.stars} more stars to unlock the ${next.name} boots.` : tips[Math.floor(Math.random() * tips.length)];
    setTimeout(() => openM("m-over"), 900);
    track("game_over", { score: s.score, goals: s.goals, level: s.level });
  }
  async function toMenu() {
    SFX.stopCrowd(); closeAll(); $("#intro").hidden = true;
    Game.stop(); show("screen-home"); renderHome();
  }
  function closeAll() { $$(".modal").forEach((m) => m.classList.remove("open")); }
  function touchDay() {
    const t = todayStr(); if (st.lastDay === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    st.dayStreak = st.lastDay === todayStr(y) ? st.dayStreak + 1 : 1; st.lastDay = t;
  }

  /* ---------------- home ---------------- */
  function challenge() {
    const q = new URLSearchParams(location.search), sc = parseInt(q.get("c"), 10);
    if (!sc || sc < 0 || sc > 9999999) return null;
    return { score: sc, club: CFG.clubs.find((c) => c.id === q.get("k")) };
  }
  function renderHome() {
    const c = club(), ev = activeEvent();
    $("#profile").innerHTML = logoTag(c, "profile-crest") + `<span><b>${esc(look().name)} #${st.number}</b><small>${c.name}</small></span>` + Art.jerseySVG(c, { size: 40, number: st.number, name: look().name });
    $$("#stars-count, .stars-mirror").forEach((e) => (e.textContent = fmt(st.stars)));
    $("#event-banner").hidden = !ev; if (ev) $("#event-banner").innerHTML = `${icon("bolt")} ${ev.name} \u00b7 ${ev.multiplier}\u00d7 POINTS TODAY`;
    const ch = challenge(); $("#challenge-banner").hidden = !ch;
    if (ch) $("#challenge-banner").innerHTML = `${icon("target")} ${ch.club ? `A ${esc(ch.club.name)} fan` : "Your friend"} scored <b>&nbsp;${fmt(ch.score)}</b>. Beat it!`;
    $("#challenge-banner").style.top = ev ? "" : "calc(64px + var(--st))";
    const g = CFG.rewardMode === "single-run" ? st.bestRunGoals : st.careerGoals;
    $("#reward-fill").style.width = Math.min(100, (g / CFG.goalsToUnlock) * 100) + "%";
    $("#reward-count").textContent = unlocked() ? discount() + "%" : `${Math.min(g, CFG.goalsToUnlock)}/${CFG.goalsToUnlock}`;
    $("#reward-title").innerHTML = unlocked() ? `COUPON READY \u00b7 <b>${discount()}% OFF</b>` : `SCORE ${CFG.goalsToUnlock} GOALS \u2192 <b>${CFG.baseDiscount}% OFF</b>`;
    $("#rewards-dot").hidden = !(unlocked() && !allTasksDone());
    $("#play-sub").textContent = `${c.stadium} \u00b7 ${c.city}`;
    const bonus = st.bonusBallDay !== todayStr();
    $("#daily-line").textContent = bonus ? "Daily bonus ready: +1 extra ball" : st.dayStreak > 1 ? `${st.dayStreak}-day streak. Keep it going tomorrow!` : "";
  }

  /* ---------------- club & kit ---------------- */
  function renderKit() {
    const c = club();
    $("#kit-preview").innerHTML = kitPair(c);
    $("#kit-name").value = st.name; $("#kit-number").value = st.number;
    $("#skin-row").innerHTML = SKINS.map((s, i) => `<button style="background:${s}" class="${i === st.skin ? "sel" : ""}" data-skin="${i}" aria-label="Skin tone ${i + 1}"></button>`).join("");
    $("#club-grid").innerHTML = CFG.clubs.map((k) => `<button class="club ${k.id === c.id && st.club ? "sel" : ""}" data-club="${k.id}">${logoTag(k, "club-crest")}<span><b>${k.name}</b><small>${k.stadium}</small></span>${Art.jerseySVG(k, { size: 34, front: true })}</button>`).join("");
  }
  function kitPair(c) {
    return `<div class="kp"><span>FRONT</span>${Art.jerseySVG(c, { size: 120, front: true, logo: logoSrc(c) })}</div><div class="kp"><span>BACK</span>${Art.jerseySVG(c, { size: 120, number: st.number, name: look().name })}</div>`;
  }
  let kitTimer = 0;
  function kitChanged() {
    st.name = $("#kit-name").value.toUpperCase().replace(/[^A-Z .'-]/g, "").slice(0, 12);
    st.number = Math.max(1, Math.min(99, parseInt($("#kit-number").value, 10) || 10));
    save();
    $("#kit-preview").innerHTML = kitPair(club());
    Game.setLook(look()); clearTimeout(kitTimer); kitTimer = setTimeout(renderHome, 200);
  }

  /* ---------------- boot locker ---------------- */
  function renderLocker() {
    $$(".stars-mirror").forEach((e) => (e.textContent = fmt(st.stars)));
    const bars = (n) => `<span class="bars">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
    $("#shoe-track").innerHTML = CFG.shoes.map((s) => {
      const own = st.owned.includes(s.id), eq = st.shoe === s.id;
      const viaTasks = s.unlock === "tasks" && allTasksDone();
      let btn;
      if (eq) btn = `<button class="btn btn-ghost" disabled>${icon("check")} EQUIPPED</button>`;
      else if (own || viaTasks) btn = `<button class="btn btn-gold" data-act="equip" data-shoe="${s.id}">EQUIP</button>`;
      else if (st.stars >= s.price) btn = `<button class="btn btn-primary" data-act="buy" data-shoe="${s.id}">UNLOCK ${icon("star")} ${s.price}</button>`;
      else btn = `<button class="btn btn-ghost" data-act="buy" data-shoe="${s.id}">${icon("lock")} ${icon("star")} ${s.price}${s.unlock === "tasks" ? " OR 3 TASKS" : ""}</button>`;
      const badge = eq ? `<span class="badge">EQUIPPED</span>` : own || viaTasks ? "" : `<span class="badge lock">${icon("lock")} LOCKED</span>`;
      return `<div class="shoe-card ${eq ? "equipped" : ""} ${own || viaTasks ? "" : "locked"}">${badge}
        <img class="shoe-img" src="assets/svg/shoes/${s.id}.svg" alt="${s.name}">
        <h3>${s.name}</h3><p class="tag">${s.tag}</p>
        <div class="stat"><span>POWER</span>${bars(s.power)}</div><div class="stat"><span>CURVE</span>${bars(s.curve)}</div><div class="stat"><span>ACCURACY</span>${bars(s.accuracy || s.control)}</div>
        ${btn}${s.url ? `<a class="shop" href="${s.url}" target="_blank" rel="noopener">See it at Goldstar \u2192</a>` : ""}</div>`;
    }).join("");
    $("#shoe-dots").innerHTML = CFG.shoes.map((s, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("");
    const idx = CFG.shoes.findIndex((s) => s.id === st.shoe);
    requestAnimationFrame(() => { const tr = $("#shoe-track"), card = tr.children[idx]; if (card) tr.scrollLeft = card.offsetLeft - 16; dotsUpdate(); });
  }
  function dotsUpdate() {
    const tr = $("#shoe-track"), w = tr.children[0] ? tr.children[0].offsetWidth + 12 : 1, i = Math.round(tr.scrollLeft / w);
    $$("#shoe-dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  }
  function buyShoe(id) {
    const s = CFG.shoes.find((x) => x.id === id);
    if (s.unlock === "tasks" && allTasksDone()) return equip(id);
    if (st.stars < s.price) {
      SFX.denied(); toast(icon("star") + `<span>You need <b>${s.price - st.stars} more stars</b>. Score goals to earn them!${s.unlock === "tasks" ? " Or finish the 3 Rewards tasks." : ""}</span>`, 2800); return;
    }
    st.stars -= s.price; st.owned.push(id); save(); SFX.buy(); track("shoe_unlock", { shoe: id });
    toast(icon("shoe") + `<span><b>${s.name}</b> unlocked!</span>`); equip(id);
  }
  function equip(id) {
    if (!st.owned.includes(id)) st.owned.push(id);
    st.shoe = id; save(); Game.setLook(null, shoe()); SFX.coin(); renderLocker(); renderHome(); track("shoe_equip", { shoe: id });
  }

  /* ---------------- rewards (coupon + tasks) ---------------- */
  function openRewards(fresh) {
    if (unlocked() && CFG.leadCapture && CFG.leadCapture.enabled && !st.lead) { openM("m-lead"); return; }
    renderRewards(fresh); openM("m-rewards");
  }
  function renderRewards(fresh) {
    const un = unlocked();
    $("#coupon-locked").hidden = un; $("#coupon-open").hidden = !un;
    $("#coupon-head").textContent = un ? (fresh ? "YOU UNLOCKED IT!" : "YOUR COUPON") : "REWARDS";
    const g = CFG.rewardMode === "single-run" ? st.bestRunGoals : st.careerGoals;
    $("#ring-num").textContent = Math.min(g, CFG.goalsToUnlock);
    $("#ring-fg").style.strokeDashoffset = 327 * (1 - Math.min(1, g / CFG.goalsToUnlock));
    if (un) {
      $("#coupon-pct").textContent = discount() + "%"; $("#coupon-code").textContent = couponCode();
      $("#coupon-valid").textContent = new Date(CFG.couponValidUntil + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      $("#ticket").classList.toggle("upgraded", allTasksDone()); $("#ticket").classList.toggle("fresh", !!fresh);
      setupScratch();
    }
    const t = st.tasks, done = [t.facebook, t.instagram, t.share].filter(Boolean).length;
    $("#tasks-fill").style.width = (done / 3) * 100 + "%"; $("#tasks-count").textContent = `${done}/3 done`;
    $$("#tasks .task").forEach((el) => { const k = el.dataset.task; el.classList.toggle("done", !!st.tasks[k]); el.classList.toggle("pending", !st.tasks[k] && !!pending[k]); });
    $("#tasks-title").innerHTML = allTasksDone() ? `BONUS UNLOCKED: <b>${discount()}% OFF + NEPAL EDITION BOOTS</b>` : `BONUS: <b>+${CFG.bonusDiscount}% OFF</b> + NEPAL EDITION BOOTS`;
    $("#terms").innerHTML = CFG.couponTerms.map((x) => `<li>${x}</li>`).join("");
  }
  const pending = {};
  function startTask(k) {
    if (st.tasks[k]) return;
    if (k === "share") { openShare("game"); return; }
    pending[k] = Date.now(); window.open(CFG.links[k], "_blank", "noopener"); renderRewards(); track("task_open", { task: k });
  }
  function completeTask(k) {
    if (st.tasks[k]) return;
    const was = allTasksDone(); st.tasks[k] = true; delete pending[k]; save(); SFX.coin(); track("task_done", { task: k });
    if (!was && allTasksDone()) {
      if (!st.owned.includes("nepal")) st.owned.push("nepal"); save();
      track("coupon_upgraded", { pct: discount() });
      setTimeout(() => { SFX.unlock(); toast(icon("gift") + `<span><b>Bonus unlocked!</b> ${unlocked() ? discount() + "% OFF coupon + " : ""}Nepal Edition boots</span>`, 3200); renderRewards(); const tk = $("#ticket"); tk.classList.add("flip"); setTimeout(() => tk.classList.remove("flip"), 900); }, 300);
    }
    renderRewards(); renderHome();
  }
  function checkPending() {
    const now = Date.now();
    Object.keys(pending).forEach((k) => { if (now - pending[k] >= CFG.taskMinSecondsAway * 1000) completeTask(k); else toast(icon("check") + "<span>Follow us on the page that opened, then come back</span>"); });
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(checkPending, 300); });
  window.addEventListener("focus", () => setTimeout(checkPending, 300));

  /* ---------------- sharing ---------------- */
  let shareCtx = "score", shareBlob = null;
  function shareUrl() {
    const u = new URL(CFG.gameUrl, location.href);
    if (shareCtx === "score" && lastRun) { u.searchParams.set("c", lastRun.score); u.searchParams.set("k", st.club || ""); }
    else if (st.club) u.searchParams.set("k", st.club);
    u.searchParams.set("utm_source", "share"); u.searchParams.set("utm_medium", "social"); u.searchParams.set("utm_campaign", "goal_rush");
    return u.toString();
  }
  function shareText() {
    const c = club();
    if (shareCtx === "score" && lastRun) return `I scored ${lastRun.goals} goals (${fmt(lastRun.score)} pts) for ${c.name} in ${CFG.gameName}! Beat me & win up to ${CFG.baseDiscount + CFG.bonusDiscount}% OFF Goldstar. ${CFG.hashtag}`;
    return `Play ${CFG.gameName} for ${c.name}: score ${CFG.goalsToUnlock} goals & win ${CFG.baseDiscount}% OFF Goldstar! ${CFG.hashtag}`;
  }
  function shared(ch) { track("share", { channel: ch, ctx: shareCtx }); if (!st.tasks.share) setTimeout(() => completeTask("share"), 2500); }
  async function openShare(ctx) {
    shareCtx = ctx; const blob = await makeCard().catch((e) => { console.warn("card", e); return null; });
    const file = blob ? new File([blob], "goldstar-goal-rush.png", { type: "image/png" }) : null;
    if (navigator.share) {
      try { const d = { title: CFG.gameName, text: shareText(), url: shareUrl() }; if (file && navigator.canShare && navigator.canShare({ files: [file] })) d.files = [file]; await navigator.share(d); shared("native"); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    shareBlob = blob; $("#share-preview").src = blob ? URL.createObjectURL(blob) : ""; openM("m-share");
  }
  function shareTo(ch) {
    const url = encodeURIComponent(shareUrl()), text = encodeURIComponent(shareText());
    const L = { facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`, whatsapp: `https://wa.me/?text=${text}%20${url}`, viber: `viber://forward?text=${text}%20${url}` };
    if (ch === "copy") copy(shareText() + " " + shareUrl()).then(() => toast(icon("link") + "<span>Link copied. Paste it anywhere!</span>"));
    else if (ch === "download") { if (shareBlob) download(shareBlob, "goldstar-goal-rush.png"); }
    else window.open(L[ch], "_blank", "noopener");
    shared(ch);
  }
  function copy(t) {
    const fb = () => { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); };
    return navigator.clipboard ? navigator.clipboard.writeText(t).catch(fb) : Promise.resolve(fb());
  }
  function download(b, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function cover(c, im, x, y, w, h) { if (!im || !im.naturalWidth) return; const s = Math.max(w / im.naturalWidth, h / im.naturalHeight); c.drawImage(im, x + (w - im.naturalWidth * s) / 2, y + (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); }
  function svgImg(str) { return Art.loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(str)); }
  async function makeCard() {
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const c = cv.getContext("2d"), cl = club();
    cover(c, IMG.stadiumPhoto, 0, 0, 1080, 1350);
    const g = c.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "rgba(15,31,61,.5)"); g.addColorStop(0.5, "rgba(15,31,61,.78)"); g.addColorStop(1, "rgba(15,31,61,.97)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    c.drawImage(IMG.logoGs, 60, 60, 360, 360 * IMG.logoGs.naturalHeight / IMG.logoGs.naturalWidth || 100); c.drawImage(IMG.nfl, 700, 62, 320, 99);
    c.drawImage(IMG.title, 160, 200, 760, 241);
    const jer = await svgImg(Art.jerseySVG(cl, { size: 300, number: st.number, name: look().name }));
    try { c.drawImage(jer, 470, 470, 300, 300); } catch (e) {}
    const lg = cl.logoImg; if (lg && lg.naturalWidth) { const sc = Math.min(220 / lg.naturalWidth, 220 / lg.naturalHeight); c.drawImage(lg, 330 - lg.naturalWidth * sc / 2, 620 - lg.naturalHeight * sc / 2, lg.naturalWidth * sc, lg.naturalHeight * sc); }
    c.textAlign = "center";
    if (shareCtx === "score" && lastRun) {
      c.font = "60px Anton"; c.fillStyle = "#FFD54A"; c.fillText(`I SCORED ${lastRun.goals} GOAL${lastRun.goals === 1 ? "" : "S"}`, 540, 850);
      c.font = "800 44px Inter"; c.fillStyle = "#fff"; c.fillText(fmt(lastRun.score) + " POINTS", 540, 915);
    } else { c.font = "64px Anton"; c.fillStyle = "#FFD54A"; c.fillText("CAN YOU SCORE 10?", 540, 870); }
    c.font = "600 34px Inter"; c.fillStyle = "#fff"; c.fillText("for " + cl.name + " \u00b7 " + cl.stadium, 540, 985);
    rr(c, 90, 1040, 900, 150, 28); c.fillStyle = "#D7182A"; c.fill();
    c.fillStyle = "#fff"; c.font = "62px Anton"; c.fillText("BEAT ME & WIN " + (CFG.baseDiscount + CFG.bonusDiscount) + "% OFF", 540, 1115);
    c.font = "600 30px Inter"; c.fillText("at authorised Goldstar showrooms", 540, 1165);
    c.font = "600 30px Inter"; c.fillStyle = "rgba(255,255,255,.85)"; c.fillText(CFG.hashtag + "  \u00b7  " + CFG.gameUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""), 540, 1285, 980);
    return new Promise((res) => cv.toBlob(res, "image/png"));
  }
  async function makeCouponImage() {
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350; const c = cv.getContext("2d");
    c.fillStyle = "#0F1F3D"; c.fillRect(0, 0, 1080, 1350);
    cover(c, IMG.stadiumPhoto, 0, 0, 1080, 520); c.fillStyle = "rgba(15,31,61,.55)"; c.fillRect(0, 0, 1080, 520);
    c.drawImage(IMG.logoGs, 60, 60, 360, 360 * IMG.logoGs.naturalHeight / IMG.logoGs.naturalWidth || 100); c.drawImage(IMG.nfl, 700, 62, 320, 99);
    c.textAlign = "center"; c.fillStyle = "#FFD54A"; c.font = "72px Anton"; c.fillText("GOAL RUSH REWARD", 540, 330);
    rr(c, 70, 420, 940, 720, 40); c.fillStyle = "#FFF8E6"; c.fill();
    c.fillStyle = "#D7182A"; rr(c, 70, 420, 940, 300, 40); c.fill(); c.fillRect(70, 600, 940, 120);
    c.fillStyle = "#fff"; c.font = "230px Anton"; c.fillText(discount() + "% OFF", 540, 650);
    c.fillStyle = "#0F1F3D"; c.font = "600 34px Inter"; c.fillText("YOUR COUPON CODE", 540, 800);
    c.font = "84px Anton"; c.fillText(couponCode(), 540, 900);
    c.font = "600 32px Inter"; c.fillStyle = "#334"; c.fillText("Valid until " + $("#coupon-valid").textContent, 540, 975); c.fillText("Show at any authorised Goldstar showroom", 540, 1025);
    c.font = "400 26px Inter"; c.fillStyle = "#667"; c.fillText("Issued " + new Date(st.coupon.at).toLocaleString("en-GB"), 540, 1080);
    c.fillStyle = "#fff"; rr(c, 330, 1160, 200, 160, 20); c.fill(); c.drawImage(IMG.shoePhoto, 345, 1160, 170, 160);
    c.textAlign = "left"; c.font = "48px Anton"; c.fillText("GOLDSTAR", 560, 1235); c.font = "600 28px Inter"; c.fillStyle = "#FFD54A"; c.fillText("\u00d7 Nepal Football League", 560, 1280);
    return new Promise((res) => cv.toBlob(res, "image/png"));
  }

  /* ---------------- scratch-to-reveal coupon ---------------- */
  const revealed = () => !!(st.coupon && st.coupon.revealed);
  function scratchFirst() { toast(icon("ticket") + "<span><b>Scratch the gold card</b> to reveal your code</span>"); SFX.denied(); const c = $("#scratch"); if (c) { c.classList.remove("nudge"); void c.offsetWidth; c.classList.add("nudge"); } }
  function setupScratch() {
    const wrap = $("#ticket .t-right"); let cvs = $("#scratch");
    if (revealed()) { if (cvs) cvs.remove(); return; }
    if (!cvs) { cvs = document.createElement("canvas"); cvs.id = "scratch"; wrap.appendChild(cvs); }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const r = wrap.getBoundingClientRect(); if (!r.width) return;
      const d = Math.min(2, window.devicePixelRatio || 1), w = r.width, h = r.height;
      cvs.width = Math.round(w * d); cvs.height = Math.round(h * d);
      const c = cvs.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
      const g = c.createLinearGradient(0, 0, w, h);
      [["#b8860b", 0], ["#ffe07a", 0.28], ["#d9a400", 0.5], ["#fff0b0", 0.72], ["#b07d00", 1]].forEach(([col, o]) => g.addColorStop(o, col));
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,255,255,0.22)";
      for (let y = 8; y < h; y += 18) for (let x = (y % 36) ? 6 : 15; x < w; x += 18) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 1.6 : 4; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
      c.fillStyle = "#5a3c00"; c.textAlign = "center"; c.font = "24px Anton, Impact, sans-serif"; c.fillText("SCRATCH HERE", w / 2, h / 2 - 2, w - 16);
      c.font = "600 11.5px Inter, sans-serif"; c.fillText("rub with your finger", w / 2, h / 2 + 18, w - 16);
      c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 30; c.strokeStyle = "#000";
      let down = false, lp = null, moves = 0, lastSnd = 0;
      const pos = (e) => { const b = cvs.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      const rub = (a, b2) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); if (performance.now() - lastSnd > 70) { SFX.scratch(); haptic(4); lastSnd = performance.now(); } };
      const check = () => {
        const data = c.getImageData(0, 0, cvs.width, cvs.height).data; let clear = 0, tot = 0;
        for (let i = 3; i < data.length; i += 4 * 53) { tot++; if (data[i] < 40) clear++; }
        if (clear / tot > 0.5) reveal();
      };
      const reveal = () => {
        if (revealed()) return; st.coupon.revealed = true; save();
        cvs.classList.add("gone"); setTimeout(() => cvs.remove(), 650);
        SFX.unlock(); haptic([40, 40, 90]); burst($("#ticket")); track("coupon_revealed");
      };
      cvs.onpointerdown = (e) => { down = true; lp = pos(e); try { cvs.setPointerCapture(e.pointerId); } catch (_) {} rub(lp, [lp[0] + 0.1, lp[1]]); };
      cvs.onpointermove = (e) => { if (!down) return; const p = pos(e); rub(lp, p); lp = p; if (++moves % 6 === 0) check(); };
      cvs.onpointerup = cvs.onpointercancel = () => { down = false; check(); };
    }));
  }
  function burst(el) {
    const cols = ["#F5B800", "#D7182A", "#ffffff", "#1E4FD8", club().shirt];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement("i"); p.className = "conf";
      p.style.cssText = `--x:${(Math.random() - 0.5) * 340}px;--y:${-80 - Math.random() * 220}px;--r:${Math.random() * 720}deg;background:${cols[i % cols.length]};left:${50 + (Math.random() - 0.5) * 30}%;animation-delay:${Math.random() * 0.15}s`;
      el.appendChild(p); setTimeout(() => p.remove(), 1600);
    }
  }

  /* ---------------- boots during the match ---------------- */
  function updateShoeBtn() { const im = $("#hud-shoe-img"); if (im) im.src = `assets/svg/shoes/${shoe().id}.svg`; }
  function openBootsSheet() {
    if (!Game.canSwap()) { toast(icon("shoe") + "<span>Change boots before your next kick</span>"); return; }
    Game.freeze(true); renderBootsSheet(); openM("m-boots");
  }
  function renderBootsSheet() {
    const el = $("#boot-list"); if (!el) return;
    $$(".stars-mirror").forEach((e) => (e.textContent = fmt(st.stars)));
    const mini = (lab, n) => `<span class="mstat"><em>${lab}</em>${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
    el.innerHTML = CFG.shoes.map((s) => {
      const own = st.owned.includes(s.id) || (s.unlock === "tasks" && allTasksDone()), eq = st.shoe === s.id;
      const btn = eq ? `<span class="b-eq">${icon("check")} ON</span>` : own ? `<button class="btn btn-gold sm" data-act="equip" data-shoe="${s.id}">WEAR</button>`
        : `<button class="btn ${st.stars >= s.price ? "btn-primary" : "btn-ghost"} sm" data-act="buy" data-shoe="${s.id}">${st.stars >= s.price ? "" : icon("lock")} ${icon("star")}${s.price}</button>`;
      return `<div class="boot-row ${eq ? "on" : ""} ${own ? "" : "locked"}"><img src="assets/svg/shoes/${s.id}.svg" alt=""><div class="br-mid"><b>${s.name}</b>${mini("PWR", s.power)}${mini("CRV", s.curve)}${mini("ACC", s.accuracy || s.control)}</div>${btn}</div>`;
    }).join("");
  }

  /* ---------------- settings ---------------- */
  function renderSettings() {
    $$("[data-set]").forEach((i) => (i.checked = !!st.settings[i.dataset.set]));
    $$("[data-seg]").forEach((g) => $$("button", g).forEach((b) => b.classList.toggle("on", st.settings[g.dataset.seg] === b.dataset.v)));
    $("#version").textContent = `${CFG.gameName} v${CFG.version} \u00b7 Goldstar \u00d7 NFL`;
  }
  async function applySettings(key) {
    SFX.setEnabled(st.settings.sound); SFX.setCrowd(st.settings.crowd);
    if (st.settings.crowd && Game.isPlaying()) SFX.startCrowd();
    if (key === "time" || key === "quality") { await setupScene(); }
    if (key === "aimGuide") { const e = Game.env(); if (e) e.aimGuide = st.settings.aimGuide; }
  }

  /* ---------------- wiring ---------------- */
  function bind() {
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const act = b.dataset.act; SFX.init(); if (!["buy", "equip"].includes(act)) SFX.click();
      switch (act) {
        case "start": await enterHome(); break;
        case "play": case "again": case "play-from-rewards": closeAll(); await startMatch(); break;
        case "menu": await toMenu(); break;
        case "locker": renderLocker(); openM("m-locker"); break;
        case "kit": renderKit(); openM("m-kit"); break;
        case "rewards": closeAll(); openRewards(false); break;
        case "help": openM("m-help"); break;
        case "settings": renderSettings(); openM("m-settings"); break;
        case "pause": Game.pause(); break;
        case "resume": closeM("m-pause"); Game.resume(); break;
        case "restart": closeAll(); await startMatch(); break;
        case "reset": openM("m-confirm"); break;
        case "reset-yes": localStorage.removeItem(STORE); location.href = location.pathname; break;
        case "close": {
          const m = b.closest(".modal"); m.classList.remove("open");
          if (m.id === "m-rewards" && holdForCoupon) { holdForCoupon = false; Game.next(); }
          if (m.id === "m-boots") { Game.freeze(false); break; }
          if (m.id === "m-settings" && $("#m-pause").classList.contains("open")) break;
          renderHome(); break;
        }
        case "boot": if (Game.armPower()) { SFX.powerup(); toast(icon("fire") + "<span><b>Golden Boot ON</b>. The keeper can't stop this one</span>"); } break;
        case "buy": buyShoe(b.dataset.shoe); renderBootsSheet(); break;
        case "equip": equip(b.dataset.shoe); renderBootsSheet(); if ($("#m-boots").classList.contains("open")) { const sh = shoe(); toast(`<img src="assets/svg/shoes/${sh.id}.svg" alt=""><span><b>${sh.name}</b> on. Power ${sh.power} \u00b7 Curve ${sh.curve} \u00b7 Accuracy ${sh.accuracy || sh.control}</span>`); setTimeout(() => { closeM("m-boots"); Game.freeze(false); }, 450); } break;
        case "task": startTask(b.dataset.task); break;
        case "copy-code": if (!revealed()) { scratchFirst(); break; } copy(couponCode()).then(() => toast(icon("copy") + "<span>Code copied</span>")); break;
        case "boots-ingame": openBootsSheet(); break;
        case "save-coupon": if (!revealed()) { scratchFirst(); break; } { const bl = await makeCouponImage(); if (bl) download(bl, `goldstar-coupon-${discount()}.png`); track("coupon_saved"); break; }
        case "showroom": window.open(CFG.links.showroomFinder, "_blank", "noopener"); track("showroom_click"); break;
        case "share-score": openShare("score"); break;
        case "share-to": shareTo(b.dataset.ch); break;
      }
    });
    $("#club-grid").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-club]"); if (!b) return;
      st.club = b.dataset.club; save(); SFX.coin(); renderKit(); renderHome(); track("club_select", { club: st.club });
      pickRival(); await setupScene();
    });
    $("#skin-row").addEventListener("click", (e) => { const b = e.target.closest("[data-skin]"); if (!b) return; st.skin = +b.dataset.skin; save(); renderKit(); Game.setLook(look()); });
    ["#kit-name", "#kit-number"].forEach((s) => $(s).addEventListener("input", kitChanged));
    $("#shoe-track").addEventListener("scroll", dotsUpdate, { passive: true });
    $$("[data-set]").forEach((i) => i.addEventListener("change", () => { st.settings[i.dataset.set] = i.checked; save(); applySettings(i.dataset.set); }));
    $$("[data-seg]").forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st.settings[g.dataset.seg] = b.dataset.v; save(); renderSettings(); applySettings(g.dataset.seg); }));
    $("#lead-form").addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const body = { name: fd.get("name"), phone: fd.get("phone"), club: st.club, code: couponCode(), ts: new Date().toISOString() };
      try { await fetch(CFG.leadCapture.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) }); } catch (err) {}
      st.lead = true; save(); closeM("m-lead"); renderRewards(true); openM("m-rewards"); track("lead_submitted");
    });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" && Game.isPlaying() && !anyModal()) Game.pause(); });
  }

  async function enterHome() {
    SFX.init(); SFX.enabled = st.settings.sound; SFX.setEnabled(st.settings.sound); SFX.setCrowd(st.settings.crowd);
    show("screen-home"); renderHome();
    if (st.loginDay !== todayStr()) { st.loginDay = todayStr(); st.stars += CFG.stars.dailyLogin; save(); setTimeout(() => { toast(icon("star") + `<span><b>Daily reward:</b> +${CFG.stars.dailyLogin} stars</span>`); SFX.coin(); renderHome(); }, 700); }
    if (!st.club) setTimeout(() => { renderKit(); openM("m-kit"); toast(icon("jersey") + "<span>Pick your club and put your name on the shirt</span>", 3000); }, 400);
  }

  async function boot() {
    $$("[data-pct-base]").forEach((el) => (el.textContent = CFG.baseDiscount + "%"));
    $$("[data-pct-bonus]").forEach((el) => (el.textContent = CFG.bonusDiscount + "%"));
    $$("[data-goals]").forEach((el) => (el.textContent = CFG.goalsToUnlock));
    const qk = new URLSearchParams(location.search).get("k");
    if (qk && !st.club && CFG.clubs.some((c) => c.id === qk)) { st.club = qk; save(); }
    bind();
    await loadAll();
    Game.init($("#game"), hooks);
    await setupScene(); Game.showcase();
    $("#load-fill").style.width = "100%"; $("#load-text").textContent = club().stadium.toUpperCase() + " IS READY";
    $("#btn-start").hidden = false;
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  boot();
})();
