/* =========================================================================
   GOLDSTAR GOAL RUSH — CAMPAIGN CONFIG
   Everything marketing normally changes lives in this one file.
   No build step: edit, commit, push to GitHub Pages.
   ========================================================================= */
window.GAME_CONFIG = {
  version: "2.0.0",
  gameName: "Goldstar Goal Rush",
  gameUrl: "https://erbhaweshkafle.github.io/nflxgoldstar/", // ← set after publishing
  hashtag: "#GoldstarGoalRush",
  leagueTagline: "Your City. Your Club. Our League.",

  /* ---------------- Reward rules ---------------- */
  goalsToUnlock: 10,
  rewardMode: "career",          // "career" (goals add up across games) | "single-run" (all in one game)
  baseDiscount: 10,
  bonusDiscount: 5,
  couponValidUntil: "2027-03-31",
  couponPrefix: "GSNFL",
  couponSalt: "change-me-goldstar-2027",   // CHANGE before launch (verify.html reads this same file)
  couponTerms: [
    "Valid at any authorised Goldstar showroom in Nepal.",
    "One coupon per customer. Show this screen or the saved image at billing.",
    "Not valid with other offers. Staff record every code on redemption.",
  ],

  /* ---------------- Social / links ---------------- */
  links: {
    facebook: "https://www.facebook.com/YOUR-GOLDSTAR-PAGE",
    instagram: "https://www.instagram.com/YOUR-GOLDSTAR-HANDLE",
    tiktok: "https://www.tiktok.com/@YOUR-GOLDSTAR-HANDLE",
    showroomFinder: "https://www.google.com/maps/search/Goldstar+showroom+Nepal",
  },
  taskMinSecondsAway: 4,
  leadCapture: { enabled: false, endpoint: "" },   // see README

  /* ---------------- Stars economy (in-game currency) ---------------- */
  stars: { perGoal: 1, perBonusTag: 1, dailyLogin: 5, perfectRun: 5 },

  /* ---------------- Boot Locker (Goldstar shoes) ----------------
     power: faster shots (harder to save) · curve: bend strength · control: less wind, easier height
     price in stars · unlock: "tasks" = free once all 3 bonus tasks are done
     Colours are used to draw the boots on your player. Images live in assets/svg/shoes/<id>.svg      */
  shoes: [
    { id: "sky",     name: "Sky Runner",       tag: "Everyday knit runner",     power: 3, curve: 3, control: 3, price: 0,
      upper: "#FAFCFF", accent: "#8EC8F0", sole: "#DCEBF8", url: "" },
    { id: "street",  name: "Kathmandu Street",  tag: "Street style, gum sole",   power: 3, curve: 4, control: 3, price: 25,
      upper: "#1C1F26", accent: "#FFFFFF", sole: "#C9A46A", url: "" },
    { id: "thunder", name: "Thunder Strike",    tag: "Built for power",          power: 5, curve: 2, control: 3, price: 50,
      upper: "#D7182A", accent: "#111111", sole: "#111111", url: "" },
    { id: "himal",   name: "Himal Ice",         tag: "Precision & control",      power: 3, curve: 3, control: 5, price: 80,
      upper: "#F2F5F9", accent: "#0F1F3D", sole: "#9CCBF5", url: "" },
    { id: "nepal",   name: "Nepal Edition",     tag: "Crimson & blue pride",     power: 4, curve: 4, control: 4, price: 120, unlock: "tasks",
      upper: "#C8102E", accent: "#003893", sole: "#FFFFFF", url: "" },
    { id: "legend",  name: "Golden Legend",     tag: "The ultimate boot",        power: 5, curve: 5, control: 4, price: 200,
      upper: "#F5C542", accent: "#D7182A", sole: "#F0D27A", url: "" },
  ],

  /* ---------------- Clubs & home stadiums ----------------
     pattern: solid | stripes | hoops | sash | halves | pinstripe | chevron
     scene (backdrop, drawn in code): himalaya, fishtail, kanchenjunga, hills, jungle, tea, plains,
       city, pagoda, shikhara, stupa, clocktower, dharahara, temple, lake
     Please check kit colours & stadium names against official club info.                         */
  clubs: [
    { id: "dhangadhi", name: "Dhangadhi FC",        short: "DHA", city: "Dhangadhi", stadium: "Dhangadhi Rangasala",
      shirt: "#F5B800", trim: "#111111", shorts: "#111111", socks: "#F5B800", pattern: "solid",   gk: "#7B2FF7",
      scene: ["plains", "city", "temple"], chant: "COME ON DHANGADHI" },
    { id: "kathmandu", name: "Kathmandu Rayzrs FC", short: "KTM", city: "Kathmandu", stadium: "Dasharath Rangasala",
      shirt: "#D7182A", trim: "#FFFFFF", shorts: "#FFFFFF", socks: "#D7182A", pattern: "sash",    gk: "#18C964",
      scene: ["himalaya", "city", "pagoda", "dharahara"], chant: "RISE KATHMANDU" },
    { id: "lalitpur",  name: "Lalitpur City FC",    short: "LAL", city: "Lalitpur", stadium: "ANFA Complex",
      shirt: "#5B2A86", trim: "#F5B800", shorts: "#5B2A86", socks: "#F5B800", pattern: "pinstripe", gk: "#FF7A00",
      scene: ["himalaya", "city", "shikhara", "pagoda"], chant: "LALITPUR ROYALS" },
    { id: "chitwan",   name: "Chitwan FC",          short: "CHI", city: "Bharatpur", stadium: "Chitwan Rangasala",
      shirt: "#0B5D3B", trim: "#F5B800", shorts: "#0F1F3D", socks: "#0B5D3B", pattern: "hoops",   gk: "#FF4FA3",
      scene: ["hills", "jungle", "city"], chant: "ROAR CHITWAN" },
    { id: "pokhara",   name: "Pokhara Thunders FC", short: "POK", city: "Pokhara", stadium: "Pokhara Rangasala",
      shirt: "#1E4FD8", trim: "#FFFFFF", shorts: "#0F1F3D", socks: "#1E4FD8", pattern: "chevron", gk: "#F5B800",
      scene: ["fishtail", "hills", "lake", "city"], chant: "THUNDER POKHARA" },
    { id: "butwal",    name: "Butwal Lumbini FC",   short: "BUT", city: "Butwal", stadium: "Butwal Rangasala",
      shirt: "#B3121F", trim: "#F5B800", shorts: "#B3121F", socks: "#FFFFFF", pattern: "halves",  gk: "#00B3A6",
      scene: ["hills", "stupa", "city"], chant: "LUMBINI PRIDE" },
    { id: "jhapa",     name: "Jhapa FC",            short: "JHA", city: "Jhapa", stadium: "Jhapa Rangasala",
      shirt: "#FF7A00", trim: "#0F1F3D", shorts: "#0F1F3D", socks: "#FF7A00", pattern: "hoops",   gk: "#1E4FD8",
      scene: ["kanchenjunga", "tea", "city"], chant: "JHAPA ON FIRE" },
    { id: "birgunj",   name: "Birgunj Allstars FC", short: "BIR", city: "Birgunj", stadium: "Birgunj Rangasala",
      shirt: "#00A0B0", trim: "#FFFFFF", shorts: "#FFFFFF", socks: "#00A0B0", pattern: "stripes", gk: "#D7182A",
      scene: ["plains", "clocktower", "city"], chant: "ALLSTARS BIRGUNJ" },
    { id: "karnali",   name: "Karnali Surkhet FC",  short: "KAR", city: "Surkhet", stadium: "Surkhet Rangasala",
      shirt: "#0B7A3B", trim: "#FFFFFF", shorts: "#FFFFFF", socks: "#0B7A3B", pattern: "sash",    gk: "#F5B800",
      scene: ["hills", "temple", "city"], chant: "KARNALI STRONG" },
    { id: "dharan",    name: "Dharan Bulls FC",     short: "DHR", city: "Dharan", stadium: "Dharan Rangasala",
      shirt: "#111111", trim: "#D7182A", shorts: "#111111", socks: "#D7182A", pattern: "stripes", gk: "#18C964",
      scene: ["hills", "clocktower", "city"], chant: "CHARGE DHARAN" },
  ],

  /* ---------------- LED board messages ---------------- */
  adboard: ["GOLDSTAR", "NEPAL FOOTBALL LEAGUE", "SCORE 10  ·  WIN 10% OFF", "GOLDSTAR  ×  NFL", "MADE FOR NEPAL"],

  /* ---------------- Events (come-back hooks) ---------------- */
  events: [
    { name: "MATCHDAY MADNESS", from: "2026-12-19", to: "2026-12-20", multiplier: 2, time: "night" },
    { name: "NEW YEAR KICK-OFF", from: "2026-12-31", to: "2027-01-01", multiplier: 2, time: "night" },
  ],
  weekly: { 6: { name: "SUPER SATURDAY", multiplier: 2, time: "night" } }, // 0=Sun … 6=Sat

  debug: false,
};
