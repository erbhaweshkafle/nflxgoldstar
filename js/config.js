/* =========================================================================
   GOLDSTAR GOAL RUSH — CAMPAIGN CONFIG
   Everything marketing normally changes lives in this one file.
   No build step: edit, commit, push to GitHub Pages.
   ========================================================================= */
window.GAME_CONFIG = {
  version: "3.0.0",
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
     power: faster shots (harder to save) · curve: bend strength
     accuracy: aim assist near the posts, less wind, easier height control
     price in stars · unlock: "tasks" = free once all 3 bonus tasks are done
     Colours draw the boots on your player. Images: assets/svg/shoes/<id>.svg            */
  shoes: [
    { id: "sky",     name: "Sky Runner",       tag: "Everyday knit runner",   power: 3, curve: 3, accuracy: 3, price: 0,
      upper: "#FAFCFF", accent: "#8EC8F0", sole: "#DCEBF8", url: "" },
    { id: "street",  name: "Kathmandu Street", tag: "Street style, gum sole",  power: 3, curve: 4, accuracy: 3, price: 25,
      upper: "#1C1F26", accent: "#FFFFFF", sole: "#C9A46A", url: "" },
    { id: "thunder", name: "Thunder Strike",   tag: "Built for power",         power: 5, curve: 2, accuracy: 3, price: 50,
      upper: "#D7182A", accent: "#111111", sole: "#111111", url: "" },
    { id: "himal",   name: "Himal Ice",        tag: "Pin-point accuracy",      power: 3, curve: 3, accuracy: 5, price: 80,
      upper: "#F2F5F9", accent: "#0F1F3D", sole: "#9CCBF5", url: "" },
    { id: "nepal",   name: "Nepal Edition",    tag: "Crimson & blue pride",    power: 4, curve: 4, accuracy: 4, price: 120, unlock: "tasks",
      upper: "#C8102E", accent: "#003893", sole: "#FFFFFF", url: "" },
    { id: "legend",  name: "Golden Legend",    tag: "The ultimate boot",       power: 5, curve: 5, accuracy: 5, price: 200,
      upper: "#F5C542", accent: "#D7182A", sole: "#F0D27A", url: "" },
  ],

  /* ---------------- Clubs, kits & home stadiums ----------------
     Kits are the clubs' own colours WITHOUT sponsors (from the jerseys you supplied;
     clubs with no jersey photo use their logo colours).
     shirt / sleeve / stripe (pattern colour) / accent (2nd pattern colour) / trim (collar & cuffs)
     pattern: solid | stripes | pinstripe | hoops | sash | halves | chevron | tonal | arrows | yoke | band
     logo: assets/logos/<id>.png  · scene: backdrop drawn in code (see README)
     active: false hides a club without deleting it.                                       */
  clubs: [
    { id: "kathmandu", name: "Kathmandu Rayzrs FC", short: "KTM", city: "Kathmandu", stadium: "Dasharath Rangasala",
      shirt: "#D7182A", sleeve: "#1E3F95", stripe: "#FFFFFF", trim: "#1E3F95", shorts: "#1E3F95", socks: "#D7182A", num: "#FFFFFF", pattern: "sash", gk: "#18C964",
      scene: ["himalaya", "city", "pagoda", "dharahara"], chant: "RISE KATHMANDU" },
    { id: "lalitpur", name: "Lalitpur City FC", short: "LAL", city: "Lalitpur", stadium: "ANFA Complex",
      shirt: "#C41E2A", stripe: "#161616", trim: "#E0A82E", shorts: "#161616", socks: "#C41E2A", num: "#FFFFFF", pattern: "stripes", gk: "#1E88E5",
      scene: ["himalaya", "city", "shikhara", "pagoda"], chant: "LALITPUR CITY" },
    { id: "pokhara", name: "Pokhara Thunders FC", short: "POK", city: "Pokhara", stadium: "Pokhara Rangasala",
      shirt: "#1F4FC8", sleeve: "#1A3FA6", accent: "#3FB6F0", trim: "#1A3FA6", shorts: "#1A3FA6", socks: "#1F4FC8", num: "#FFFFFF", pattern: "yoke", gk: "#F5B800",
      scene: ["fishtail", "hills", "city"], chant: "THUNDER POKHARA" },
    { id: "chitwan", name: "FC Chitwan", short: "CHI", city: "Bharatpur", stadium: "Chitwan Rangasala",
      shirt: "#2468B4", trim: "#FFFFFF", shorts: "#2468B4", socks: "#2468B4", num: "#FFFFFF", pattern: "solid", gk: "#FF7A00",
      scene: ["hills", "jungle", "city"], chant: "ROAR CHITWAN" },
    { id: "butwal", name: "Butwal Lumbini FC", short: "BUT", city: "Butwal", stadium: "Butwal Rangasala",
      shirt: "#8E1B22", stripe: "#7A161C", trim: "#E8A33C", shorts: "#8E1B22", socks: "#8E1B22", num: "#E8A33C", pattern: "tonal", gk: "#18C964",
      scene: ["hills", "stupa", "city"], chant: "LUMBINI PRIDE" },
    { id: "biratnagar", name: "Biratnagar City FC", short: "BCF", city: "Biratnagar", stadium: "Biratnagar Rangasala",
      shirt: "#1E4FA8", stripe: "#F05A28", accent: "#C8285A", trim: "#F3E3B0", shorts: "#1E4FA8", socks: "#1E4FA8", num: "#FFFFFF", pattern: "arrows", gk: "#18C964",
      scene: ["plains", "city", "temple"], chant: "BIRATNAGAR CITY" },
    { id: "dhangadhi", name: "Dhangadhi FC", short: "DHA", city: "Dhangadhi", stadium: "Dhangadhi Rangasala",
      shirt: "#F7C600", sleeve: "#F7C600", stripe: "#1F5AA8", trim: "#1F5AA8", shorts: "#1F5AA8", socks: "#F7C600", num: "#1F5AA8", pattern: "solid", gk: "#7B2FF7",
      scene: ["plains", "city", "temple"], chant: "COME ON DHANGADHI" },
    { id: "jhapa", name: "Jhapa FC", short: "JHA", city: "Jhapa", stadium: "Jhapa Rangasala",
      shirt: "#1E3A6E", stripe: "#D9822B", trim: "#D9822B", shorts: "#1E3A6E", socks: "#D9822B", num: "#F4E6D0", pattern: "chevron", gk: "#18C964",
      scene: ["kanchenjunga", "tea", "city"], chant: "THE ELEPHANTS" },
    { id: "birgunj-allstars", name: "Birgunj Allstars FC", short: "BAS", city: "Birgunj", stadium: "Birgunj Rangasala",
      shirt: "#141414", stripe: "#F7A21B", accent: "#E9C33A", trim: "#F7A21B", shorts: "#141414", socks: "#F7A21B", num: "#F7A21B", pattern: "band", gk: "#1E88E5",
      scene: ["plains", "clocktower", "city"], chant: "ALLSTARS BIRGUNJ" },
    { id: "birgunj-united", name: "Birgunj United FC", short: "BUFC", city: "Birgunj", stadium: "Birgunj Rangasala",
      shirt: "#1E3FA0", stripe: "#E21E26", trim: "#FFFFFF", shorts: "#FFFFFF", socks: "#1E3FA0", num: "#FFFFFF", pattern: "sash", gk: "#F5B800",
      scene: ["plains", "clocktower", "city"], chant: "BIRGUNJ UNITED" },
    { id: "dharan", name: "Dharan Bulls FC", short: "DHR", city: "Dharan", stadium: "Dharan Rangasala",
      shirt: "#13234B", stripe: "#E1251B", trim: "#E1251B", shorts: "#13234B", socks: "#E1251B", num: "#FFFFFF", pattern: "halves", gk: "#F5B800",
      scene: ["hills", "clocktower", "city"], chant: "CHARGE DHARAN" },
    { id: "karnali", name: "Karnali Surkhet FC", short: "KAR", city: "Surkhet", stadium: "Surkhet Rangasala",
      shirt: "#0E6B3A", stripe: "#0B5A30", trim: "#E2B13C", shorts: "#0E6B3A", socks: "#E2B13C", num: "#E2B13C", pattern: "tonal", gk: "#FF4FA3",
      scene: ["hills", "temple", "city"], chant: "THE SNOW LEOPARDS" },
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
