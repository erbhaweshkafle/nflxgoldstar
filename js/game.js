/* =========================================================================
   Goldstar Goal Rush — game engine
   Third-person free-kick shooter in your club's home stadium.
   Ball flight is ONE smooth curve: a parabola sideways (swipe bend + wind)
   and a gravity arc upward — no zig-zags, no mid-air direction changes.
   ========================================================================= */
(function () {
  const G = {};
  const W = 400;
  const CAM_H = 2.5, CAM_BACK = 6.5, BALL_R = 0.11, GRAV = 7.5;
  const GOAL_W = 3.66, GOAL_H = 2.44, WALL_Z = 9.15;

  let cv, cx, H = 760, F = 900, HZ = 300, scale = 1, offX = 0, offY = 0, dpr = 1;
  let hooks = {}, raf = 0, last = 0, mode = "idle", paused = false;
  let S = null, shot = null, ball = null, keeper = null, wall = null, striker = null;
  let parts = [], popups = [], ripple = null, shake = 0, flashT = 0, excite = 0.05, sbFlash = 0;
  let swipe = null, tutorial = false, time = 0, adScroll = 0, waveX = -999;
  let C = { x: 0, z: -CAM_BACK, fx: 0, fz: 1 }, runId = 0;
  let env = null, fxQ = [], pyroUntil = 0, pyroY = 0;                     // {club, rival, tod, shoe, look, quality, stadium, img{}}
  let grass = null;

  /* ---------------- setup ---------------- */
  G.init = function (canvas, h) {
    cv = canvas; cx = cv.getContext("2d"); hooks = h || {};
    let rt = 0; window.addEventListener("resize", () => { resize(); clearTimeout(rt); rt = setTimeout(() => env && rebuildStadium(), 180); });
    resize();
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", () => (swipe = null));
    document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play") G.pause(); });
    grass = makeGrass();
    last = performance.now(); raf = requestAnimationFrame(loop);
  };

  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, env && env.quality === "low" ? 1.25 : 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    H = Math.max(640, Math.min(920, (W * r.height) / Math.max(1, r.width)));
    scale = Math.min(r.width / W, r.height / H);
    offX = (r.width - W * scale) / 2; offY = (r.height - H * scale) / 2;
    const ratio = CAM_H / CAM_BACK;
    F = Math.min((0.74 * W * (16 + CAM_BACK)) / (2 * GOAL_W), (H * 0.79 - H * 0.34) / ratio);
    HZ = H * 0.79 - ratio * F;
  }

  G.setup = async function (o) {
    env = Object.assign({}, o);
    resize();
    try { await document.fonts.load("20px Anton"); } catch (e) {}
    const r = env.rival, gk = { "#18C964": r.gk, "#18C965": r.gk, "#0F1F3E": r.shorts === r.gk ? "#111111" : r.shorts, "#0F1F3F": "#111111" };
    const df = { "#1E4FD8": r.shirt, "#1E4FD9": r.socks, "#FFFFFE": r.trim, "#FFFFFD": r.shorts };
    const [k1, k2, d1] = await Promise.all([
      Art.recolor("assets/svg/keeper.svg", gk), Art.recolor("assets/svg/keeper-dive.svg", gk), Art.recolor("assets/svg/defender.svg", df),
    ]);
    env.img = Object.assign({}, env.img || {}, { keeper: k1, keeperDive: k2, defender: d1 });
    rebuildStadium();
    if (mode !== "play") idleScene();
  };
  function rebuildStadium() {
    env.stadium = new Art.Stadium({ W, dpr: Math.min(dpr, 2), tod: env.tod, club: env.club, rival: env.rival, quality: env.quality });
  }
  G.setLook = function (look, shoe) { if (!env) return; if (look) env.look = look; if (shoe) env.shoe = shoe; };
  G.env = () => env;

  function makeGrass() {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(Math.random() * 64, Math.random() * 64, 1, 2 + Math.random() * 2); }
    return c;
  }

  /* ---------------- difficulty ---------------- */
  function levelParams(L) {
    // gentle start (first-time players should score), pro by level 8-10
    return {
      idleAmp: 0.35 + 0.13 * L, idleSpd: 1.0 + 0.16 * L,
      reaction: Math.max(0.13, 0.48 - 0.035 * L), error: Math.max(0.3, 2.6 - 0.24 * L),
      diveSpd: 3.4 + 0.65 * L, reach: 1.6 + 0.14 * L, body: Math.min(1.05, 0.72 + 0.035 * L),
    };
  }
  const stat = (k) => (env && env.shoe ? (env.shoe[k] != null ? env.shoe[k] : k === "accuracy" ? env.shoe.control || 3 : 3) : 3);

  /* ---------------- lifecycle ---------------- */
  function idleScene() {
    mode = "idle"; tutorial = false; runId++;
    S = { score: 0, goals: 0, saves: 0, level: 1, lives: 3, streak: 0, boots: 0, power: false, mult: 1, over: false };
    newShot(true);
  }
  G.showcase = function () { idleScene(); paused = false; };
  G.start = function (opts) {
    opts = opts || {};
    S = { score: 0, goals: 0, saves: 0, shots: 0, streak: 0, bestStreak: 0, lives: opts.lives || 3, level: 1, boots: 0, power: false,
      mult: opts.multiplier || 1, colors: [env.club.shirt, env.club.trim, "#F5B800", "#ffffff"], over: false, stars: 0 };
    tutorial = !!opts.tutorial; parts = []; popups = []; ripple = null; runId++; fxQ = []; pyroUntil = 0;
    mode = "play"; paused = false; excite = 0.3;
    newShot(); emitHud();
  };
  G.stop = function () { idleScene(); };
  G.pause = function () { if (mode !== "play" || paused) return; paused = true; hooks.onPause && hooks.onPause(); };
  G.resume = function () { paused = false; last = performance.now(); };
  G.isPlaying = () => mode === "play";
  G.freeze = function (on) { if (mode !== "play") return; paused = !!on; if (!on) last = performance.now(); };
  G.canSwap = () => mode === "play" && !paused && ball && ball.state === "rest" && striker.state === "idle" && !S.over;
  G.armPower = function () {
    if (!S || S.boots <= 0 || S.power || ball.state !== "rest") return false;
    S.boots--; S.power = true; emitHud(); return true;
  };
  G.state = () => S;
  G.next = function () { if (mode === "play" && S && !S.over) { newShot(); emitHud(); } };
  function emitHud() { hooks.onHud && hooks.onHud(Object.assign({}, S, { shot })); }
  const rnd = (a, b) => a + Math.random() * (b - a);

  function newShot(idle) {
    const L = S.level;
    const D = idle ? 18 : L === 1 ? 16 : L === 2 ? rnd(16, 18.5) : rnd(17, 22.5);
    const bx = idle ? 0 : L === 1 ? 0 : L === 2 ? rnd(-1.5, 1.5) : rnd(-3.2, 3.2);
    let wallN = !idle && L >= 3 ? Math.min(2 + Math.floor((L - 3) / 2), 4) : 0;
    const wind = !idle && L >= 5 && Math.random() < 0.6 ? (Math.random() < 0.5 ? -1 : 1) * rnd(1, 1.2 + 0.35 * (L - 5)) : 0;
    const target = !idle && L >= 2 && Math.random() < 0.4 ? { x: (Math.random() < 0.5 ? -1 : 1) * rnd(2.2, 3.0), y: rnd(0.6, 1.9), r: 0.45 } : null;
    shot = { D, bx, wallN, jump: L >= 7, wind, target, p: levelParams(L) };
    const vx = -bx, vz = D + CAM_BACK, len = Math.hypot(vx, vz);
    C.fx = vx / len; C.fz = vz / len; C.x = bx - CAM_BACK * C.fx; C.z = -CAM_BACK * C.fz;
    ball = { x: bx, y: BALL_R, z: 0, rot: 0, state: "rest", trail: [], t: 0 };
    keeper = { x: bx * 0.18, y: 1.15, a: 0, phase: Math.random() * 6, dive: false, react: 0, base: bx * 0.18 };
    wall = null;
    if (wallN) {
      const side = bx >= 0 ? 1 : -1, postX = side * GOAL_W * 0.55, wx = bx + (postX - bx) * (WALL_Z / D);
      const xs = []; for (let i = 0; i < wallN; i++) xs.push(wx + (i - (wallN - 1) / 2) * 0.62);
      wall = { xs, jumpT: -1, z: WALL_Z };
    }
    // striker stands back-left of the ball, in camera-aligned coordinates
    const rx = C.fz, rz = -C.fx;
    const at = (back, left) => ({ x: bx - C.fx * back - rx * left, z: -C.fz * back - rz * left });
    striker = { start: at(1.25, 0.55), plant: at(0.4, 0.27), pos: at(1.25, 0.55), state: "idle", t: 0 };
    if (!idle) hooks.onShot && hooks.onShot(shot, S);
  }

  /* ---------------- projection ---------------- */
  function cam(x, y, z) { const px = x - C.x, pz = z - C.z; return [px * C.fz - pz * C.fx, y - CAM_H, px * C.fx + pz * C.fz]; }
  function proj(c) { return [W / 2 + (c[0] * F) / c[2], HZ - (c[1] * F) / c[2], F / c[2]]; }
  function P(x, y, z) { return proj(cam(x, y, z)); }
  const NEAR = 0.3;
  function clipPoly(pts) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], ain = a[2] >= NEAR, bin = b[2] >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
    }
    return out;
  }
  function polyPath(world) {
    const c = clipPoly(world.map((p) => cam(p[0], p[1], p[2]))); if (c.length < 3) return false;
    cx.beginPath(); c.forEach((q, i) => { const s = proj(q); i ? cx.lineTo(s[0], s[1]) : cx.moveTo(s[0], s[1]); }); cx.closePath(); return true;
  }
  function seg(a, b) {
    let ca = cam(a[0], a[1], a[2]), cb = cam(b[0], b[1], b[2]);
    if (ca[2] < NEAR && cb[2] < NEAR) return null;
    if (ca[2] < NEAR) { const t = (NEAR - ca[2]) / (cb[2] - ca[2]); ca = ca.map((v, i) => v + (cb[i] - v) * t); }
    if (cb[2] < NEAR) { const t = (NEAR - cb[2]) / (ca[2] - cb[2]); cb = cb.map((v, i) => v + (ca[i] - v) * t); }
    return [proj(ca), proj(cb)];
  }
  function unprojectToGoal(sx, sy, D) {
    const X = (sx - W / 2) / F, Y = (HZ - sy) / F;
    const dx = X * C.fz + C.fx, dy = Y, dz = -X * C.fx + C.fz, t = (D - C.z) / dz;
    return { x: C.x + dx * t, y: CAM_H + dy * t };
  }

  /* ---------------- input ---------------- */
  function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - offX) / scale, y: (e.clientY - r.top - offY) / scale, t: performance.now() }; }
  function onDown(e) {
    if (mode !== "play" || paused || ball.state !== "rest" || S.over) return;
    const p = toLogical(e); if (p.y < HZ + 60) return;
    swipe = { pts: [p] }; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    window.SFX && SFX.init();
  }
  function onMove(e) { if (!swipe) return; swipe.pts.push(toLogical(e)); if (swipe.pts.length > 90) swipe.pts.splice(1, 1); }
  function onUp() {
    if (!swipe) return; const pts = swipe.pts; swipe = null;
    const plan = planFromSwipe(pts); if (!plan) return;
    // start the run-up; the ball leaves the boot at the contact frame
    ball.state = "runup"; ball.plan = plan; striker.state = "kick"; striker.t = 0;
    if (tutorial) { tutorial = false; hooks.onTutorialDone && hooks.onTutorialDone(); }
    window.SFX && SFX.runup && SFX.runup();
  }
  // turn a swipe into ONE smooth shot: aim point + a single bend amount
  function planFromSwipe(pts) {
    if (pts.length < 2) return null;
    const a = pts[0], b = pts[pts.length - 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 30 || dy > -10) return null;
    const ux = dx / len, uy = dy / len; if (uy > -0.3) return null;
    let k = pts.length - 1; while (k > 0 && b.t - pts[k].t < 150) k--;
    const recent = Math.hypot(b.x - pts[k].x, b.y - pts[k].y) / Math.max(16, b.t - pts[k].t);
    const speed = Math.max(recent, len / Math.max(30, b.t - a.t));
    // bend = average signed distance of the path from its straight chord (smooth, ignores finger wobble)
    let sum = 0, n = 0;
    for (const p of pts) { sum += ux * (p.y - a.y) - uy * (p.x - a.x); n++; }
    const bow = (sum / n) / len;
    const curve = Math.max(-1, Math.min(1, -bow * 6.5));
    return aimFrom(ux, uy, len, speed, Math.abs(curve) < 0.12 ? 0 : curve);
  }
  function aimFrom(ux, uy, len, speed, curve) {
    const bs = P(ball.x, BALL_R, 0), gm = P(0, GOAL_H / 2, shot.D);
    const reach = len * Math.max(0.85, Math.min(2.2, 0.6 + speed * 0.55));
    const along = (gm[1] - bs[1]) / uy;
    const aim = unprojectToGoal(bs[0] + ux * along * 0.97, gm[1], shot.D);
    const h = reach / (bs[1] - gm[1]);
    const band = 0.6 + 0.04 * stat("accuracy");
    aim.y = Math.max(BALL_R, Math.min(4.5, ((h - 0.5) / band) * GOAL_H));
    // accuracy = aim assist: near-misses just outside the frame are pulled into the corner
    const acc = stat("accuracy"), mag = 0.07 * acc;
    if (Math.abs(aim.x) > GOAL_W - 0.3 && Math.abs(aim.x) < GOAL_W + mag) aim.x = Math.sign(aim.x) * (GOAL_W - 0.32);
    if (aim.y > GOAL_H - 0.25 && aim.y < GOAL_H + mag && Math.abs(aim.x) < GOAL_W) aim.y = GOAL_H - 0.3;
    G._last = { aim, h, speed, len, curve };
    return { aim, speed, curve };
  }
  // the whole trajectory is fixed at kick time: x(t), y(t), z(t) are smooth polynomials
  function launch(plan) {
    const D = shot.D, aim = plan.aim, power = S.power;
    let T = Math.max(0.5, Math.min(1.05, 1.1 - plan.speed * 0.22)) * Math.pow(D / 16, 0.75) * (1 - (stat("power") - 3) * 0.06);
    if (power) T *= 0.62;
    const bend = plan.curve * 9 * (0.55 + 0.15 * stat("curve"));
    const wind = shot.wind * (1.3 - 0.1 * stat("accuracy"));
    const ground = aim.y < 0.32;
    const g = ground ? 0 : GRAV;
    const tr = {
      x0: ball.x, T, ax: bend + wind,
      vx: (aim.x - ball.x - 0.5 * bend * T * T) / T,          // lands on aim (wind is NOT compensated: aim against it)
      vy: ground ? 0 : (aim.y - BALL_R + 0.5 * g * T * T) / T, g,
      vz: D / T,
    };
    Object.assign(ball, { state: "flight", t: 0, tr, curve: plan.curve, power, spin: plan.curve * 28 + 14, passedWall: false, passedKeeper: false, result: null, trail: [] });
    S.shots++; S.power = false;
    // keeper reads the opening direction only (so bent shots fool him)
    const p = shot.p, Tk = (D - 0.2) / tr.vz;
    const seenX = tr.x0 + tr.vx * Tk, seenY = BALL_R + tr.vy * Tk - 0.5 * g * Tk * Tk;
    const err = p.error * (Math.random() * 2 - 1) * (Math.abs(plan.curve) > 0.35 ? 1.5 : 1);
    keeper.plan = { x: seenX + err, y: Math.max(0.3, Math.min(2.25, seenY + err * 0.35)) };
    // early levels: the keeper sometimes guesses a side (like a real penalty keeper) and gets wrong-footed
    if (Math.random() < Math.max(0.08, 0.5 - 0.06 * S.level)) keeper.plan = { x: (Math.random() < 0.5 ? -1 : 1) * rnd(1.2, 2.6), y: rnd(0.6, 1.8) };
    keeper.react = (power ? 0.7 : p.reaction) + (stat("power") - 3) * 0.015;
    if (wall && shot.jump) wall.jumpT = 0.12;
    window.SFX && (SFX.kick(power ? 1.3 : Math.min(1.2, 0.7 + plan.speed * 0.2)), SFX.whoosh());
    hooks.haptic && hooks.haptic(15);
    excite = Math.max(excite, 0.25);
    emitHud();
  }
  function trajAt(tr, t) {
    return { x: tr.x0 + tr.vx * t + 0.5 * tr.ax * t * t, y: BALL_R + tr.vy * t - 0.5 * tr.g * t * t, z: tr.vz * t };
  }

  /* ---------------- update ---------------- */
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.033, (ts - last) / 1000); last = ts;
    if (!env || !env.stadium || !shot) return;
    if (!paused) { time += dt; adScroll += dt * 34; update(dt); }
    draw();
  }

  function update(dt) {
    const p = shot.p;
    // striker
    striker.t += dt;
    if (striker.state === "kick") {
      const k = Math.min(1, striker.t / Art.RUN), e = k * k * (3 - 2 * k);
      striker.pos = { x: striker.start.x + (striker.plant.x - striker.start.x) * e, z: striker.start.z + (striker.plant.z - striker.start.z) * e };
      if (ball.state === "runup" && striker.t >= Art.CONTACT) launch(ball.plan);
      if (striker.t > 1.4 && ball.result) {
        striker.state = ball.result === "goal" ? "celebrate" : "dejected"; striker.t = 0;
        striker.celeb = Art.CELEBRATIONS[Math.floor(Math.random() * Art.CELEBRATIONS.length)];
      }
    }
    if (striker.state === "celebrate" && striker.celeb === "airplane" && striker.t < 1.8) {
      const side = Math.sin(striker.t * 2.4) * 0.9, fw = 1.6;             // banking run toward the goal
      striker.pos.x += (C.fz * side + C.fx * fw) * dt; striker.pos.z += (-C.fx * side + C.fz * fw) * dt;
    }
    // scheduled fireworks / pyro
    for (const f of fxQ) if (!f.done && time >= f.at) { f.done = true; f.kind === "fw" ? firework(f.x, f.y) : null; }
    fxQ = fxQ.filter((f) => !f.done);
    if (pyroUntil > time) for (const px of [30, 110, 290, 370]) for (let i = 0; i < 2; i++)
      parts.push({ x: px + rnd(-6, 6), y: pyroY, vx: rnd(-15, 15), vy: rnd(-260, -160), g: 60, life: rnd(0.35, 0.6), max: 0.6, size: rnd(4, 8), color: Math.random() < 0.5 ? "#FFB300" : "#FF5A1F", rot: 0, type: "fire" });
    // keeper
    if (ball.state !== "flight" || ball.t < keeper.react) {
      if (!keeper.dive) { keeper.x = keeper.base + Math.sin(time * p.idleSpd + keeper.phase) * p.idleAmp; keeper.y = 1.15 + Math.abs(Math.sin(time * 4)) * 0.03; }
    } else if (keeper.plan && !keeper.dive) {
      keeper.dive = true;
      let dx = Math.max(-p.reach, Math.min(p.reach, keeper.plan.x - keeper.x)), ty = keeper.plan.y;
      if (Math.abs(dx) > 2.0) ty = Math.min(ty, 1.6);
      keeper.tx = keeper.x + dx; keeper.ty = Math.max(0.45, Math.min(2.0, ty)); keeper.ta = Math.max(-1, Math.min(1, dx / 2.2)) * 1.35;
    }
    if (keeper.dive) {
      const sp = p.diveSpd * dt;
      keeper.x += Math.sign(keeper.tx - keeper.x) * Math.min(sp, Math.abs(keeper.tx - keeper.x));
      keeper.y += Math.sign(keeper.ty - keeper.y) * Math.min(sp * 0.8, Math.abs(keeper.ty - keeper.y));
      keeper.a += (keeper.ta - keeper.a) * Math.min(1, dt * 10);
    }
    if (wall && wall.jumpT >= 0) { wall.jumpT += dt; if (wall.jumpT > 0.9) wall.jumpT = -1; }
    if (ball.state === "flight" || ball.state === "loose") stepBall(dt);
    for (const q of parts) { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; q.rot += (q.vr || 0) * dt; }
    parts = parts.filter((q) => q.life > 0);
    for (const u of popups) { u.y -= 40 * dt; u.life -= dt; } popups = popups.filter((u) => u.life > 0);
    if (ripple) { ripple.t += dt; if (ripple.t > 1.6) ripple = null; }
    shake = Math.max(0, shake - dt * 2.5); flashT = Math.max(0, flashT - dt * 2); sbFlash = Math.max(0, sbFlash - dt);
    excite += ((mode === "play" ? 0.12 : 0.06) - excite) * Math.min(1, dt * 0.7);
    if (mode === "idle") { waveX += dt * 140; if (waveX > (env.stadium.BW + 200)) waveX = -300 - Math.random() * 600; }
  }
  function wallJumpY() { return wall && wall.jumpT >= 0 ? Math.sin(Math.min(1, wall.jumpT / 0.55) * Math.PI) * 0.5 : 0; }

  function stepBall(dt) {
    const b = ball; b.t += dt; const pz = b.z;
    if (b.state === "flight") {
      const q = trajAt(b.tr, b.t); b.x = q.x; b.y = q.y; b.z = q.z;
    } else {
      // after the outcome: simple ballistic motion with soft bounces
      b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < BALL_R) { b.y = BALL_R; b.vy = Math.abs(b.vy) > 1 ? -b.vy * 0.45 : 0; b.vx *= 0.85; b.vz *= 0.85; }
      if (b.result === "goal" && b.z > shot.D + 1.75) { b.z = shot.D + 1.75; b.vz = -Math.abs(b.vz) * 0.12; b.vx *= 0.4; }
      if (b.t > 3) b.state = "done";
    }
    b.rot += b.spin * dt;
    b.trail.push({ x: b.x, y: b.y, z: b.z }); if (b.trail.length > 16) b.trail.shift();
    if (b.power && b.state === "flight") for (let i = 0; i < 3; i++) {
      const s = P(b.x, b.y, b.z);
      parts.push({ x: s[0] + rnd(-5, 5), y: s[1] + rnd(-5, 5), vx: rnd(-30, 30), vy: rnd(-60, 10), life: rnd(0.25, 0.5), max: 0.5, size: rnd(3, 7), color: Math.random() < 0.5 ? "#FFB300" : "#FF4D00", rot: 0, type: "fire" });
    }
    if (b.state !== "flight") return;
    if (wall && !b.passedWall && pz < wall.z && b.z >= wall.z) {
      b.passedWall = true; const jy = wallJumpY();
      for (const wx of wall.xs) if (Math.abs(b.x - wx) < 0.36 && b.y < 1.85 + jy && b.y > jy - 0.05) return outcome("blocked");
    }
    const kz = shot.D - 0.2;
    if (!b.passedKeeper && pz < kz && b.z >= kz) { b.passedKeeper = true; if (keeperHits(b.x, b.y)) return outcome("saved"); }
    if (pz < shot.D && b.z >= shot.D) {
      const ax = Math.abs(b.x);
      const hitPost = Math.abs(ax - GOAL_W) < BALL_R + 0.07 && b.y < GOAL_H + 0.05;
      const hitBar = Math.abs(b.y - GOAL_H) < BALL_R + 0.07 && ax < GOAL_W + 0.05;
      if (hitPost || hitBar) return outcome(hitBar && !hitPost ? "bar" : "post");
      if (ax < GOAL_W - BALL_R && b.y < GOAL_H - BALL_R) return outcome("goal");
      return outcome(b.y >= GOAL_H ? "over" : "wide");
    }
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  }
  function keeperHits(x, y) {
    const k = keeper, ux = Math.sin(k.a), uy = Math.cos(k.a);
    const bl = shot.p.body;
    if (distSeg(x, y, k.x - ux * bl, k.y - uy * bl, k.x + ux * bl, k.y + uy * bl) < 0.27 + BALL_R) return true;
    if (!k.dive || Math.abs(k.a) < 0.3) {
      const hx = 0.71, hy = 0.97, l = [k.x - hx * uy + hy * ux, k.y + hx * ux + hy * uy], r = [k.x + hx * uy + hy * ux, k.y - hx * ux + hy * uy];
      return distSeg(x, y, l[0], l[1], r[0], r[1]) < 0.16 + BALL_R;
    }
    return false;
  }

  function outcome(type) {
    const b = ball, tr = b.tr, t = b.t;
    // hand over to loose-ball physics, starting from the curve's own velocity (smooth hand-off)
    b.vx = tr.vx + tr.ax * t; b.vy = tr.vy - tr.g * t; b.vz = tr.vz;
    b.state = "loose"; b.result = type; b.t = 0;
    const s = P(b.x, b.y, b.z), info = { type, x: b.x, y: b.y, curve: b.curve, power: b.power };
    if (type === "goal") {
      S.goals++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      const mult = Math.min(S.streak, 5); let pts = 100; const tags = [];
      if (Math.abs(b.x) > 2.5 && b.y > 1.5) { pts += 100; tags.push("TOP BINS"); }
      if (Math.abs(b.curve) > 0.45) { pts += 50; tags.push("BANANA KICK"); }
      if (shot.target && Math.hypot(b.x - shot.target.x, b.y - shot.target.y) < shot.target.r + 0.08) { pts += 250; tags.push("BULLSEYE"); }
      if (b.power) { pts += 50; tags.push("GOLDEN BOOT"); }
      pts *= mult * S.mult; S.score += pts;
      Object.assign(info, { points: pts, tags, mult, stars: 1 + tags.length });
      S.stars = (S.stars || 0) + info.stars;
      b.vz *= 0.35; b.vx *= 0.3; b.vy = Math.min(b.vy, 0.5);
      ripple = { x: b.x, y: b.y, t: 0 }; confetti(s[0], s[1], 70);
      for (let i = 0; i < 5; i++) fxQ.push({ kind: "fw", at: time + 0.3 + i * 0.35, x: rnd(40, W - 40), y: rnd(40, Math.max(80, HZ - 150)) });
      pyroUntil = time + 1.6;
      shake = 0.5; flashT = 1; excite = 1; sbFlash = 2.5;
      if (S.streak % 3 === 0 && S.boots < 3) { S.boots++; info.earnedBoot = true; }
      const nl = Math.min(10, 1 + Math.floor(S.goals / 3)); if (nl > S.level) { S.level = nl; info.levelUp = nl; }
      window.SFX && (SFX.net(), SFX.cheer(1 + (mult - 1) * 0.15));
      hooks.haptic && hooks.haptic([30, 40, 60]);
    } else {
      S.streak = 0; S.lives--; S.saves++;
      if (type === "saved") { b.vz = -Math.abs(b.vz) * 0.22; b.vx = (b.x - keeper.x) * 3 + rnd(-1.5, 1.5); b.vy = rnd(1.5, 3.5); sparks(s[0], s[1], "#ffffff"); window.SFX && SFX.save(); excite = 0.6; }
      else if (type === "blocked") { b.vz = -Math.abs(b.vz) * 0.2; b.vx = rnd(-3, 3); b.vy = rnd(2, 4); sparks(s[0], s[1], "#ffffff"); window.SFX && SFX.save(); }
      else if (type === "post" || type === "bar") {
        if (type === "bar") { b.vy = -Math.abs(b.vy) * 0.4 + 1.5; b.vz = -b.vz * 0.35; } else { b.vx = -b.vx * 0.5 - Math.sign(b.x) * 2; b.vz = -b.vz * 0.3; }
        sparks(s[0], s[1], "#FFD54A"); shake = 0.4; window.SFX && SFX.post(); excite = 0.8;
      } else { window.SFX && SFX.groan(); }
      if (type !== "post" && type !== "bar" && type !== "wide" && type !== "over") window.SFX && setTimeout(() => SFX.groan(), 120);
      hooks.haptic && hooks.haptic(80);
    }
    hooks.onResult && hooks.onResult(info, S);
    emitHud();
    const myRun = runId;
    setTimeout(() => {
      if (mode !== "play" || myRun !== runId) return;
      if (S.lives <= 0) { S.over = true; hooks.onGameOver && hooks.onGameOver(S); return; }
      if (hooks.shouldHold && hooks.shouldHold()) return;
      newShot(); emitHud();
    }, type === "goal" ? 2100 : 1700);
  }

  /* ---------------- particles ---------------- */
  function confetti(x, y, n) {
    const cols = S.colors || ["#D7182A", "#F5B800", "#fff"];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), sp = rnd(120, 420); parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 420, life: rnd(1.2, 2.2), max: 2.2, size: rnd(4, 9), color: cols[i % cols.length], rot: rnd(0, 6), vr: rnd(-10, 10), type: "confetti" }); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; parts.push({ x, y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, g: 0, life: 0.6, max: 0.6, size: 12, color: "#FFD54A", rot: a, vr: 4, type: "star" }); }
  }
  function firework(x, y) {
    const cols = [env.club.shirt, env.club.stripe || env.club.trim, "#FFD54A", "#ffffff"], c = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2, sp = rnd(70, 130); parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 60, life: rnd(0.9, 1.3), max: 1.3, size: rnd(1.6, 2.6), color: c, rot: 0, type: "spark" }); }
    window.SFX && SFX.firework && SFX.firework();
  }
  function sparks(x, y, color) { for (let i = 0; i < 22; i++) { const a = rnd(0, Math.PI * 2), sp = rnd(80, 260); parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 300, life: rnd(0.3, 0.7), max: 0.7, size: rnd(2, 4), color, rot: 0, type: "spark" }); } }

  /* ---------------- drawing ---------------- */
  function draw() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = "#0b1226"; cx.fillRect(0, 0, cv.width, cv.height);
    const sx = shake > 0 ? rnd(-1, 1) * shake * 7 : 0, sy = shake > 0 ? rnd(-1, 1) * shake * 7 : 0;
    cx.setTransform(scale * dpr, 0, 0, scale * dpr, (offX + sx) * dpr, (offY + sy) * dpr);
    drawBackground(); drawGround(); drawAdboards();
    const items = [{ z: shot.D + 1.2, f: drawNet }];
    if (shot.target) items.push({ z: shot.D - 0.05, f: drawTarget });
    items.push({ z: shot.D - 0.2, f: drawKeeper }, { z: shot.D - 0.01, f: drawFrame });
    if (wall) items.push({ z: wall.z, f: drawWall });
    items.push({ z: ball.z, f: drawBall });
    const spz = cam(striker.pos.x, 0, striker.pos.z)[2] - CAM_BACK;
    items.push({ z: spz, f: drawStriker });
    items.sort((a, b) => b.z - a.z).forEach((i) => i.f());
    drawAimGuide(); drawParticles(); drawSwipe();
    if (tutorial && mode === "play" && ball.state === "rest") drawTutorial();
    if (shot.wind && mode === "play") drawWind();
    if (flashT > 0) { cx.fillStyle = `rgba(255,236,170,${flashT * 0.16})`; cx.fillRect(0, 0, W, H); }
  }

  function drawBackground() {
    const st = env.stadium, bgBottom = P(0, 0, shot.D + 6.5)[1] + 3; pyroY = bgBottom - 14;
    const ox = W / 2 - st.BW / 2 - Math.atan2(C.fx, C.fz) * W * 0.9, oy = bgBottom - st.BH;
    const sky = Art.skyColors(env.tod), g = cx.createLinearGradient(0, oy, 0, oy + 230);
    sky.forEach((c, i) => g.addColorStop(i / (sky.length - 1), c));
    cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, bgBottom + 20);
    const wv = mode === "idle" ? waveX : -999;
    st.draw(cx, ox, oy, time, excite, [0, W], { home: env.club.short, away: env.rival.short, g: S.goals || 0, s: S.saves || 0, flash: sbFlash }, wv);
  }

  function drawGround() {
    const D = shot.D, night = env.tod === "night", dusk = env.tod === "sunset";
    const base = night ? "#1e6a2b" : dusk ? "#2b7f37" : "#2f9640";
    cx.fillStyle = base; cx.fillRect(-20, HZ - 2, W + 40, H - HZ + 40);
    const c1 = night ? "#227532" : dusk ? "#318d3e" : "#37a548", c2 = night ? "#1b6228" : dusk ? "#287532" : "#2c8a3c";
    for (let z = -8, i = 0; z < D + 7; z += 2.6, i++) { cx.fillStyle = i % 2 ? c1 : c2; if (polyPath([[-40, 0, z], [40, 0, z], [40, 0, z + 2.6], [-40, 0, z + 2.6]])) cx.fill(); }
    // grass texture + light pool
    const top = P(0, 0, D + 6.5)[1];
    cx.save(); cx.globalAlpha = 0.6; cx.fillStyle = cx.createPattern(grass, "repeat"); cx.fillRect(-20, top, W + 40, H - top + 20); cx.restore();
    if (night) { const r = cx.createRadialGradient(W / 2, H * 0.62, 20, W / 2, H * 0.62, W * 0.9); r.addColorStop(0, "rgba(255,255,230,0.12)"); r.addColorStop(1, "rgba(0,0,0,0.25)"); cx.fillStyle = r; cx.fillRect(-20, top, W + 40, H - top + 20); }
    cx.fillStyle = "rgba(255,255,255,0.85)";
    const line = (x1, z1, x2, z2) => {
      const w = 0.06, dx = x2 - x1, dz = z2 - z1, l = Math.hypot(dx, dz), nx = (-dz / l) * w, nz = (dx / l) * w;
      if (polyPath([[x1 + nx, 0, z1 + nz], [x2 + nx, 0, z2 + nz], [x2 - nx, 0, z2 - nz], [x1 - nx, 0, z1 - nz]])) cx.fill();
    };
    line(-28, D, 28, D);
    line(-9.16, D - 5.5, 9.16, D - 5.5); line(-9.16, D - 5.5, -9.16, D); line(9.16, D - 5.5, 9.16, D);
    line(-20.16, D - 16.5, 20.16, D - 16.5); line(-20.16, D - 16.5, -20.16, D); line(20.16, D - 16.5, 20.16, D);
    for (let i = 0; i < 14; i++) { const a1 = Math.PI * (0.29 + (i / 14) * 0.42), a2 = Math.PI * (0.29 + ((i + 1) / 14) * 0.42); line(Math.cos(a1) * 9.15, D - 11 - Math.sin(a1) * 9.15, Math.cos(a2) * 9.15, D - 11 - Math.sin(a2) * 9.15); }
    const ps = P(0, 0, D - 11); cx.beginPath(); cx.ellipse(ps[0], ps[1], 0.12 * ps[2], 0.05 * ps[2], 0, 0, 7); cx.fill();
  }

  function drawAdboards() {
    const z = shot.D + 5, h = 0.95;
    cx.save();
    if (!polyPath([[-18, 0, z], [18, 0, z], [18, h, z], [-18, h, z]])) { cx.restore(); return; }
    cx.fillStyle = "#070b18"; cx.fill(); cx.clip();
    const a = P(-18, 0, z), b = P(-18, h, z), c = P(18, h, z), top = Math.min(b[1], c[1]), bot = Math.max(a[1], P(18, 0, z)[1]);
    const fh = (bot - top) * 0.6;
    cx.font = `${fh}px Anton, Impact, sans-serif`; cx.textBaseline = "middle";
    const msgs = (GAME_CONFIG.adboard || []).concat([env.club.chant || env.club.name.toUpperCase()]);
    const cols = ["#FFD54A", "#ffffff", Art.lum(env.club.shirt) < 0.2 ? env.club.trim : env.club.shirt];
    let x = a[0] - (adScroll % 3000), i = 0;
    const logo = env.club.logoImg, lh = (bot - top) * 0.9;
    while (x < c[0] + 20 && i < 80) {
      const m = msgs[i % msgs.length]; cx.fillStyle = cols[i % 3]; cx.fillText(m, x, (top + bot) / 2 + 1); x += cx.measureText(m).width + fh * 0.8;
      if (logo && logo.naturalWidth) { cx.drawImage(logo, x, top + (bot - top - lh) / 2, lh, lh); x += lh + fh * 0.8; } else { cx.fillText("\u2605", x, (top + bot) / 2 + 1); x += fh * 1.6; }
      i++;
    }
    cx.fillStyle = "rgba(255,255,255,0.08)"; cx.fillRect(a[0], top, c[0] - a[0], (bot - top) * 0.35);
    cx.restore();
  }

  function netPoint(u, v, D) {
    const x = -GOAL_W + u * GOAL_W * 2, y = v * GOAL_H; let z = D + 2 - v * 1.0;
    if (ripple) { const d2 = (x - ripple.x) ** 2 + (y - ripple.y) ** 2; z += 0.9 * Math.exp(-ripple.t * 3) * Math.cos(ripple.t * 16) * Math.exp(-d2 / 0.9); }
    return [x, y, z];
  }
  function drawNet() {
    const D = shot.D;
    cx.fillStyle = "rgba(255,255,255,0.06)";
    if (polyPath([[-GOAL_W, 0, D + 2], [GOAL_W, 0, D + 2], [GOAL_W, GOAL_H, D + 1], [-GOAL_W, GOAL_H, D + 1]])) cx.fill();
    cx.strokeStyle = "rgba(255,255,255,0.5)"; cx.lineWidth = 0.8; cx.beginPath();
    const NU = 18, NV = 7, L = (s) => { if (s) { cx.moveTo(s[0][0], s[0][1]); cx.lineTo(s[1][0], s[1][1]); } };
    for (let i = 0; i <= NU; i++) for (let j = 0; j < NV; j++) L(seg(netPoint(i / NU, j / NV, D), netPoint(i / NU, (j + 1) / NV, D)));
    for (let j = 0; j <= NV; j++) for (let i = 0; i < NU; i++) L(seg(netPoint(i / NU, j / NV, D), netPoint((i + 1) / NU, j / NV, D)));
    for (const sx of [-GOAL_W, GOAL_W]) for (let j = 0; j <= 5; j++) { const y = (j / 5) * GOAL_H; L(seg([sx, y, D], [sx, y, D + 2 - y / GOAL_H])); }
    for (let i = 0; i <= NU; i += 2) { const x = -GOAL_W + (i / NU) * GOAL_W * 2; L(seg([x, GOAL_H, D], [x, GOAL_H, D + 1])); }
    cx.stroke();
  }
  function drawFrame() {
    const D = shot.D, w = 0.12;
    cx.fillStyle = "rgba(0,0,0,0.25)";
    [[-GOAL_W, -GOAL_W + 0.6], [GOAL_W - 0.6, GOAL_W]].forEach(() => {});
    cx.fillStyle = "#ffffff";
    [[-GOAL_W - w / 2, -GOAL_W + w / 2], [GOAL_W - w / 2, GOAL_W + w / 2]].forEach(([a, b]) => { if (polyPath([[a, 0, D], [b, 0, D], [b, GOAL_H + w / 2, D], [a, GOAL_H + w / 2, D]])) cx.fill(); });
    if (polyPath([[-GOAL_W - w / 2, GOAL_H - w / 2, D], [GOAL_W + w / 2, GOAL_H - w / 2, D], [GOAL_W + w / 2, GOAL_H + w / 2, D], [-GOAL_W - w / 2, GOAL_H + w / 2, D]])) cx.fill();
    cx.fillStyle = "rgba(0,0,0,0.2)";
    if (polyPath([[-GOAL_W + w / 2, GOAL_H - w / 2, D], [GOAL_W - w / 2, GOAL_H - w / 2, D], [GOAL_W - w / 2, GOAL_H - w / 4, D], [-GOAL_W + w / 2, GOAL_H - w / 4, D]])) cx.fill();
  }
  function drawTarget() {
    const t = shot.target, p = P(t.x, t.y, shot.D - 0.05), r = t.r * p[2], pulse = 1 + Math.sin(time * 6) * 0.06;
    cx.save(); cx.globalAlpha = ball.result === "goal" ? 0.5 : 0.95;
    if (env.img.target) cx.drawImage(env.img.target, p[0] - r * pulse, p[1] - r * pulse, r * 2 * pulse, r * 2 * pulse);
    cx.restore();
  }
  function drawKeeper() {
    const k = keeper, p = P(k.x, k.y, shot.D - 0.2), hpx = 2.3 * p[2], wpx = hpx * 0.8, sh = P(k.x, 0, shot.D - 0.2);
    cx.fillStyle = "rgba(0,0,0,0.3)"; cx.beginPath(); cx.ellipse(sh[0], sh[1], 0.55 * p[2], 0.1 * p[2], 0, 0, 7); cx.fill();
    const sprite = k.dive && Math.abs(k.a) > 0.25 ? env.img.keeperDive : env.img.keeper;
    cx.save(); cx.translate(p[0], p[1]); cx.rotate(k.a); if (sprite) cx.drawImage(sprite, -wpx / 2, -hpx / 2, wpx, hpx); cx.restore();
  }
  function drawWall() {
    const jy = wallJumpY();
    for (const wx of wall.xs) {
      const sh = P(wx, 0, wall.z); cx.fillStyle = "rgba(0,0,0,0.3)"; cx.beginPath(); cx.ellipse(sh[0], sh[1], 0.3 * sh[2], 0.07 * sh[2], 0, 0, 7); cx.fill();
      const top = P(wx - 0.37, 1.85 + jy, wall.z), bot = P(wx + 0.37, jy, wall.z);
      if (env.img.defender) cx.drawImage(env.img.defender, top[0], top[1], bot[0] - top[0], bot[1] - top[1]);
    }
  }
  function drawBall() {
    const b = ball; if (b.z > shot.D + 12) return;
    if (b.state === "flight" || b.state === "loose") {
      // smooth comet trail along the actual path
      cx.lineCap = "round";
      for (let i = 1; i < b.trail.length; i++) {
        const p0 = P(b.trail[i - 1].x, b.trail[i - 1].y, b.trail[i - 1].z), p1 = P(b.trail[i].x, b.trail[i].y, b.trail[i].z);
        const k = i / b.trail.length;
        cx.strokeStyle = b.power ? `rgba(255,170,0,${k * 0.5})` : `rgba(255,255,255,${k * 0.28})`;
        cx.lineWidth = BALL_R * p1[2] * 1.6 * k; cx.beginPath(); cx.moveTo(p0[0], p0[1]); cx.lineTo(p1[0], p1[1]); cx.stroke();
      }
    }
    const sh = P(b.x, 0, b.z), p = P(b.x, b.y, b.z); if (p[2] <= 0) return;
    const r = BALL_R * p[2];
    cx.fillStyle = `rgba(0,0,0,${0.35 / (1 + b.y)})`; cx.beginPath(); cx.ellipse(sh[0], sh[1], r * 1.1, r * 0.35, 0, 0, 7); cx.fill();
    if (b.power || (S && S.power && b.state === "rest")) {
      const gl = cx.createRadialGradient(p[0], p[1], r * 0.5, p[0], p[1], r * 2.6); gl.addColorStop(0, "rgba(255,200,0,0.7)"); gl.addColorStop(1, "rgba(255,120,0,0)");
      cx.fillStyle = gl; cx.beginPath(); cx.arc(p[0], p[1], r * 2.6, 0, 7); cx.fill();
    }
    cx.save(); cx.translate(p[0], p[1]); cx.rotate(b.rot); if (env.img.ball) cx.drawImage(env.img.ball, -r, -r, r * 2, r * 2); cx.restore();
    if (b.state === "rest" && mode === "play" && !paused) {
      cx.strokeStyle = `rgba(255,213,74,${0.45 + Math.sin(time * 5) * 0.3})`; cx.lineWidth = 2;
      cx.beginPath(); cx.ellipse(sh[0], sh[1], r * 2.2, r * 0.8, 0, 0, 7); cx.stroke();
    }
  }
  function drawStriker() {
    const sp = striker, c = cam(sp.pos.x, 0, sp.pos.z); if (c[2] < 0.5) return;
    const p = proj(c), s = F / c[2];
    let pose;
    if (sp.state === "kick") pose = Art.poseKick(sp.t);
    else if (sp.state === "dejected") pose = Art.poseDejected(sp.t);
    else pose = Art.poseIdle(time);
    if (sp.state === "celebrate") pose = Art.poseCelebrate(sp.t, sp.celeb);
    const shoe = S && (S.power || ball.power) ? GAME_CONFIG.shoes.find((x) => x.id === "legend") : env.shoe;
    Art.drawStriker(cx, p[0], p[1], s, pose, env.club, shoe, env.look);
    if (S && S.power && ball.state === "rest") {
      for (let i = 0; i < 2; i++) parts.push({ x: p[0] + 0.12 * s + rnd(-8, 8), y: p[1] - rnd(0, 10), vx: rnd(-20, 20), vy: rnd(-60, -20), life: 0.4, max: 0.4, size: rnd(2, 5), color: "#FFB300", rot: 0, type: "fire" });
    }
  }
  // dotted preview of the exact curve the ball will take
  function drawAimGuide() {
    if (!swipe || !env.aimGuide || ball.state !== "rest" || swipe.pts.length < 3) return;
    const plan = planFromSwipe(swipe.pts); if (!plan) return;
    const D = shot.D, T = 1, bend = plan.curve * 9 * (0.55 + 0.15 * stat("curve")), aim = plan.aim, ground = aim.y < 0.32, g = ground ? 0 : GRAV;
    const tr = { x0: ball.x, vx: (aim.x - ball.x - 0.5 * bend) / T, vy: ground ? 0 : (aim.y - BALL_R + 0.5 * g) / T, g, ax: bend, vz: D / T };
    const ok = Math.abs(aim.x) < GOAL_W - BALL_R && aim.y < GOAL_H - BALL_R;
    cx.fillStyle = ok ? "rgba(255,255,255,0.85)" : "rgba(255,90,90,0.85)";
    for (let i = 1; i <= 18; i++) { const q = trajAt(tr, (i / 18) * T * 0.98), s = P(q.x, q.y, q.z); cx.beginPath(); cx.arc(s[0], s[1], Math.max(1.4, 0.04 * s[2]), 0, 7); cx.fill(); }
    const e = P(aim.x, aim.y, D); cx.strokeStyle = ok ? "#FFD54A" : "#ff5a5a"; cx.lineWidth = 2.5;
    cx.beginPath(); cx.arc(e[0], e[1], 9, 0, 7); cx.stroke(); cx.beginPath(); cx.moveTo(e[0] - 14, e[1]); cx.lineTo(e[0] - 5, e[1]); cx.moveTo(e[0] + 5, e[1]); cx.lineTo(e[0] + 14, e[1]); cx.moveTo(e[0], e[1] - 14); cx.lineTo(e[0], e[1] - 5); cx.moveTo(e[0], e[1] + 5); cx.lineTo(e[0], e[1] + 14); cx.stroke();
  }
  function drawParticles() {
    for (const q of parts) {
      const a = Math.max(0, Math.min(1, q.life / (q.max * 0.5)));
      cx.save(); cx.globalAlpha = a; cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.color;
      if (q.type === "confetti") cx.fillRect(-q.size / 2, -q.size / 4, q.size, q.size / 2);
      else if (q.type === "star") { starPath(0, 0, q.size * a, q.size * 0.42 * a); cx.fill(); }
      else { cx.beginPath(); cx.arc(0, 0, q.size * (q.type === "fire" ? a : 1), 0, 7); cx.fill(); }
      cx.restore();
    }
    for (const u of popups) {
      cx.save(); cx.globalAlpha = Math.min(1, u.life * 2); cx.font = `${u.size}px Anton, Impact, sans-serif`; cx.textAlign = "center";
      cx.lineWidth = 5; cx.strokeStyle = "rgba(15,31,61,0.9)"; cx.strokeText(u.text, u.x, u.y); cx.fillStyle = u.color; cx.fillText(u.text, u.x, u.y); cx.restore();
    }
  }
  function starPath(x, y, R, r) { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; cx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cx.closePath(); }
  // smoothed finger trail (moving average → no jagged zig-zag)
  function drawSwipe() {
    if (!swipe || swipe.pts.length < 2) return;
    const raw = swipe.pts, pts = raw.map((p, i) => {
      let sx = 0, sy = 0, n = 0; for (let k = Math.max(0, i - 3); k <= Math.min(raw.length - 1, i + 3); k++) { sx += raw[k].x; sy += raw[k].y; n++; }
      return { x: sx / n, y: sy / n };
    });
    cx.save(); cx.lineCap = "round"; cx.lineJoin = "round";
    for (const [w, c] of [[12, "rgba(255,213,74,0.25)"], [4, "rgba(255,255,255,0.9)"]]) {
      cx.lineWidth = w; cx.strokeStyle = c; cx.beginPath(); cx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2; cx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my); }
      cx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); cx.stroke();
    }
    cx.restore();
  }
  function drawTutorial() {
    const bs = P(shot.bx, BALL_R, 0), cyc = (time % 2) / 1.3; if (cyc > 1) return;
    const e = 1 - Math.pow(1 - cyc, 2), gm = P(2.2, 1.6, shot.D);
    const at = (k) => [bs[0] + (gm[0] - bs[0]) * k * 0.7 + Math.sin(k * Math.PI) * 26, bs[1] + 14 + (gm[1] - bs[1]) * k * 0.7];
    cx.save(); cx.globalAlpha = 1 - cyc * 0.5;
    cx.strokeStyle = "rgba(255,255,255,0.75)"; cx.setLineDash([6, 8]); cx.lineWidth = 3; cx.beginPath();
    for (let i = 0; i <= 24; i++) { const q = at((i / 24) * e); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); } cx.stroke(); cx.setLineDash([]);
    const q = at(e); cx.fillStyle = "rgba(255,255,255,0.95)"; cx.beginPath(); cx.arc(q[0], q[1], 11, 0, 7); cx.fill();
    cx.strokeStyle = "rgba(255,213,74,0.9)"; cx.lineWidth = 3; cx.beginPath(); cx.arc(q[0], q[1], 17 + Math.sin(time * 10) * 2, 0, 7); cx.stroke();
    cx.font = "15px Anton, Impact, sans-serif"; cx.textAlign = "center"; cx.fillStyle = "#fff"; cx.strokeStyle = "rgba(0,0,0,0.6)"; cx.lineWidth = 4;
    cx.strokeText("SWIPE UP TO SHOOT", W / 2, bs[1] + 70); cx.fillText("SWIPE UP TO SHOOT", W / 2, bs[1] + 70);
    cx.restore();
  }
  function drawWind() {
    const x = W - 60, y = HZ - 30, dir = Math.sign(shot.wind);
    cx.save(); cx.fillStyle = "rgba(10,18,40,0.8)"; cx.beginPath(); cx.roundRect ? cx.roundRect(x - 46, y - 16, 98, 32, 9) : cx.rect(x - 46, y - 16, 98, 32); cx.fill();
    cx.translate(x - 22, y); cx.fillStyle = "#8EC8F0";
    for (let i = 0; i < 3; i++) { const o = ((time * 30 + i * 12) % 36) - 18; cx.globalAlpha = 0.4 + 0.2 * i; cx.fillRect(dir * o - 6, -6 + i * 4, 12, 2.5); }
    cx.globalAlpha = 1; cx.font = "800 11px Inter, sans-serif"; cx.fillStyle = "#fff"; cx.textBaseline = "middle";
    cx.fillText("WIND " + (dir > 0 ? "\u2192 " : "\u2190 ") + Math.abs(shot.wind).toFixed(1), 18, 0);
    cx.restore();
  }

  window.Game = G;
})();
