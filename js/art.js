/* =========================================================================
   Goldstar Goal Rush — ART: club stadiums, crowd, kits, striker rig
   Everything here is vector-drawn in code so it can take any club's colours.
   ========================================================================= */
(function () {
  const A = {};

  /* ---------------- colour + random helpers ---------------- */
  A.rng = (seed) => { let s = seed >>> 0 || 7; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  A.hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
  function rgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((x) => x + x).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  A.shade = (h, amt) => {
    const c = rgb(h).map((v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  A.rgba = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  A.lum = (h) => { const c = rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; };
  A.ink = (bg, pref) => (Math.abs(A.lum(bg) - A.lum(pref)) > 0.35 ? pref : A.lum(bg) > 0.55 ? "#0F1F3D" : "#FFFFFF");

  /* ---------------- SVG recolouring (keeper / wall templates) ---------------- */
  const svgCache = {};
  A.recolor = function (url, map) {
    const key = url + JSON.stringify(map);
    if (svgCache[key]) return svgCache[key];
    svgCache[key] = fetch(url).then((r) => r.text()).then((txt) => {
      for (const k in map) txt = txt.split(k).join(map[k]).split(k.toLowerCase()).join(map[k]);
      return loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(txt));
    }).catch(() => loadImg(url));
    return svgCache[key];
  };
  function loadImg(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = src; }); }
  A.loadImg = loadImg;

  /* ---------------- kit pattern (on any clipped path) ---------------- */
  A.kitFill = function (c, kit, x, y, w, h, mirror) {
    const st = kit.stripe || kit.trim, ac = kit.accent || st, p = kit.pattern;
    c.fillStyle = kit.shirt; c.fillRect(x, y, w, h);
    c.fillStyle = st;
    if (p === "stripes") { const n = 7, sw = w / n; for (let i = 1; i < n; i += 2) c.fillRect(x + i * sw, y, sw, h); }
    else if (p === "pinstripe") { const n = 10, sw = w / n; for (let i = 1; i < n; i++) c.fillRect(x + i * sw - w * 0.008, y, w * 0.016, h); }
    else if (p === "hoops") { const n = 7, sh = h / n; for (let i = 1; i < n; i += 2) c.fillRect(x, y + i * sh, w, sh); }
    else if (p === "halves") { c.fillRect(mirror ? x : x + w / 2, y, w / 2, h); }
    else if (p === "sash") {
      c.beginPath(); const s = mirror ? -1 : 1, x0 = mirror ? x + w : x;
      c.moveTo(x0, y + h * 0.05); c.lineTo(x0 + s * w * 0.28, y); c.lineTo(x0 + s * w * 1.05, y + h * 0.78); c.lineTo(x0 + s * w * 1.05, y + h * 1.05); c.closePath(); c.fill();
    } else if (p === "chevron") {
      c.beginPath(); c.moveTo(x, y + h * 0.18); c.lineTo(x + w / 2, y + h * 0.42); c.lineTo(x + w, y + h * 0.18); c.lineTo(x + w, y + h * 0.33); c.lineTo(x + w / 2, y + h * 0.57); c.lineTo(x, y + h * 0.33); c.closePath(); c.fill();
    } else if (p === "tonal") {
      c.strokeStyle = st; c.lineWidth = Math.max(1, w * 0.018); const g = w / 5;
      for (let yy = y; yy < y + h + g; yy += g) for (let xx = x + ((Math.round((yy - y) / g) % 2) * g) / 2; xx < x + w + g; xx += g) {
        c.beginPath(); c.moveTo(xx, yy - g * 0.32); c.lineTo(xx + g * 0.32, yy); c.lineTo(xx, yy + g * 0.32); c.lineTo(xx - g * 0.32, yy); c.closePath(); c.stroke();
      }
    } else if (p === "arrows") {
      for (let i = 0; i < 5; i++) {
        const yy = y + h * (0.06 + i * 0.13), t = h * 0.07; c.globalAlpha = Math.max(0.15, 1 - i * 0.22);
        const gg = c.createLinearGradient(x, 0, x + w, 0); gg.addColorStop(0, st); gg.addColorStop(0.5, ac); gg.addColorStop(1, st); c.fillStyle = gg;
        for (let k = 0; k < 4; k++) { const x0 = x + (k / 4) * w, xm = x0 + w / 8, x1 = x0 + w / 4; c.beginPath(); c.moveTo(x0, yy + t); c.lineTo(xm, yy); c.lineTo(x1, yy + t); c.lineTo(x1, yy + t * 1.8); c.lineTo(xm, yy + t * 0.8); c.lineTo(x0, yy + t * 1.8); c.closePath(); c.fill(); }
      }
      c.globalAlpha = 1;
    } else if (p === "yoke") {
      const gg = c.createLinearGradient(0, y, 0, y + h * 0.45); gg.addColorStop(0, ac); gg.addColorStop(1, A.rgba(ac, 0)); c.fillStyle = gg; c.fillRect(x, y, w, h * 0.45);
    } else if (p === "band") {
      c.fillRect(x, y + h * 0.27, w, h * 0.15); c.fillStyle = ac; c.fillRect(x, y + h * 0.25, w, h * 0.02); c.fillRect(x, y + h * 0.42, w, h * 0.02);
    } else { c.fillStyle = A.shade(kit.shirt, -0.18); c.fillRect(x, y, w * 0.09, h); c.fillRect(x + w * 0.91, y, w * 0.09, h); }
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "rgba(0,0,0,0.30)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(0.55, "rgba(255,255,255,0.10)"); g.addColorStop(1, "rgba(0,0,0,0.34)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
  };
  A.numColor = (kit) => kit.num || A.ink(kit.shirt, kit.trim);
  A.sleeveColor = (kit) => kit.sleeve || (kit.pattern === "arrows" ? kit.stripe : kit.shirt);

  /* ---------------- UI jersey (SVG string, back view with name & number) ---------------- */
  let jid = 0;
  A.jerseySVG = function (kit, o) {
    o = o || {}; const id = "j" + (++jid), size = o.size || 48;
    const st = kit.stripe || kit.trim, ac = kit.accent || st, p = kit.pattern, ink = A.numColor(kit), sl = A.sleeveColor(kit);
    const torso = "M28 8 Q50 17 72 8 L77 14 L76 94 H24 L23 14Z";
    const sL = "M28 8 L6 19 L14 43 L25 38 L23 14Z", sR = "M72 8 L94 19 L86 43 L75 38 L77 14Z";
    let pat = "", defs = "";
    if (p === "stripes") for (let i = 1; i < 7; i += 2) pat += `<rect x="${22 + i * 8}" y="0" width="8" height="100" fill="${st}"/>`;
    else if (p === "pinstripe") for (let i = 1; i < 10; i++) pat += `<rect x="${22 + i * 5.6}" y="0" width="1.1" height="100" fill="${st}"/>`;
    else if (p === "hoops") for (let i = 1; i < 7; i += 2) pat += `<rect x="0" y="${8 + i * 12.4}" width="100" height="12.4" fill="${st}"/>`;
    else if (p === "halves") pat = `<rect x="${o.front ? 0 : 50}" y="0" width="50" height="100" fill="${st}"/>`;
    else if (p === "sash") pat = o.front ? `<path d="M22 4 L36 4 L80 100 L62 100Z" fill="${st}"/>` : `<path d="M64 4 L78 4 L36 100 L18 100Z" fill="${st}"/>`;
    else if (p === "chevron") pat = `<path d="M22 22 L50 42 L78 22 L78 34 L50 54 L22 34Z" fill="${st}"/>`;
    else if (p === "tonal") { defs += `<pattern id="${id}t" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M5 1.5 L8.5 5 L5 8.5 L1.5 5Z" fill="none" stroke="${st}" stroke-width="1"/></pattern>`; pat = `<rect width="100" height="100" fill="url(#${id}t)"/>`; }
    else if (p === "arrows") { defs += `<linearGradient id="${id}a" x1="0" x2="1"><stop offset="0" stop-color="${st}"/><stop offset=".5" stop-color="${ac}"/><stop offset="1" stop-color="${st}"/></linearGradient>`; for (let i = 0; i < 5; i++) pat += `<path d="M22 ${20 + i * 12} L36 ${14 + i * 12} L50 ${20 + i * 12} L64 ${14 + i * 12} L78 ${20 + i * 12} L78 ${25 + i * 12} L64 ${19 + i * 12} L50 ${25 + i * 12} L36 ${19 + i * 12} L22 ${25 + i * 12}Z" fill="url(#${id}a)" opacity="${(1 - i * 0.2).toFixed(2)}"/>`; }
    else if (p === "yoke") { defs += `<linearGradient id="${id}y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ac}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></linearGradient>`; pat = `<rect x="0" y="0" width="100" height="46" fill="url(#${id}y)"/>`; }
    else if (p === "band") pat = `<rect x="0" y="34" width="100" height="14" fill="${st}"/><rect x="0" y="32" width="100" height="2" fill="${ac}"/><rect x="0" y="48" width="100" height="2" fill="${ac}"/>`;
    const nm = esc(o.name || "").slice(0, 12);
    let txt = "";
    if (o.front) { if (o.logo) txt = `<image href="${o.logo}" x="57" y="20" width="15" height="15" preserveAspectRatio="xMidYMid meet"/>`; txt += `<path d="M30 27 l3 -3 l3 3 l-3 3z" fill="${ink}" opacity=".0"/>`; }
    else if (o.number != null) txt = `<text x="50" y="${nm ? 33 : 40}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="9" letter-spacing=".6" fill="${ink}">${nm}</text><text x="50" y="${nm ? 77 : 74}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${nm ? 36 : 40}" fill="${ink}" stroke="rgba(0,0,0,.3)" stroke-width=".8">${o.number}</text>`;
    else txt = `<text x="50" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="22" fill="${ink}">${kit.short || ""}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><defs>${defs}<clipPath id="${id}"><path d="${torso}"/></clipPath>
      <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
      <path d="${sL}" fill="${sl}"/><path d="${sR}" fill="${sl}"/>
      <g clip-path="url(#${id})"><rect width="100" height="100" fill="${kit.shirt}"/>${pat}<rect width="100" height="100" fill="url(#${id}g)"/></g>
      <path d="M6.5 20 L14.5 42 M93.5 20 L85.5 42" stroke="${kit.trim}" stroke-width="3.5"/>
      <path d="M28 7 Q50 18 72 7" fill="none" stroke="${kit.trim}" stroke-width="4.5"/>
      <path d="${torso}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><path d="${sL}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><path d="${sR}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>${txt}</svg>`;
  };
  function esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  /* =======================================================================
     STADIUM — built once per match into offscreen canvases
     ======================================================================= */
  const SKY = {
    day: ["#3d86d6", "#7fb9ee", "#d7ecfb"],
    sunset: ["#2a2758", "#8b4a79", "#f2905f", "#ffcb84"],
    night: ["#030714", "#0a1533", "#1a2b58"],
  };
  A.skyTop = (tod) => SKY[tod][0];
  A.skyColors = (tod) => SKY[tod];

  A.Stadium = function (o) {
    this.o = o;
    const BW = (this.BW = Math.round(o.W * 1.9)), BH = (this.BH = 340);
    this.dpr = o.dpr;
    const tod = (this.tod = o.tod), club = o.club, rival = o.rival, R = A.rng(A.hash(club.id + tod));
    this.back = mk(BW, BH, o.dpr); this.front = mk(BW, BH, o.dpr);
    const b = this.back.getContext("2d"), f = this.front.getContext("2d");
    b.scale(o.dpr, o.dpr); f.scale(o.dpr, o.dpr);
    this.Y = { roof: 188, upper: 212, band: 262, lower: 274, wall: 322 };
    paintSky(b, BW, BH, tod, R);
    paintScene(b, BW, club.scene || [], tod, R);
    paintFlags(b, BW, tod);
    paintStand(b, f, BW, this.Y, club, rival, tod, o);
    this.towers = [{ x: 34, top: 46 }, { x: BW - 34, top: 46 }, { x: BW * 0.27, top: 110 }, { x: BW * 0.73, top: 110 }];
    paintTowers(b, this.towers, BH, tod);
    this.crowd = buildCrowd(this, club, rival, o.quality, R);
    this.flags = buildFanFlags(this, club, rival, R);
    this.glow = glowSprite();
    this.board = { x: BW * 0.27 - 16, y: 116, w: 120, h: 38 }; this.club = club; this.rival = rival;
  };
  function mk(w, h, dpr) { const c = document.createElement("canvas"); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); return c; }

  function paintSky(c, W, H, tod, R) {
    const s = SKY[tod], g = c.createLinearGradient(0, 0, 0, 230);
    s.forEach((col, i) => g.addColorStop(i / (s.length - 1), col));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (tod === "night") {
      for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; const r = R() < 0.1 ? 1.3 : 0.7; c.fillRect(R() * W, R() * 170, r, r); }
      const mx = W * 0.8, my = 40; c.fillStyle = "#f3f0de"; c.beginPath(); c.arc(mx, my, 11, 0, 7); c.fill();
      c.fillStyle = s[0]; c.beginPath(); c.arc(mx + 5, my - 3, 10, 0, 7); c.fill();
    } else {
      const cl = tod === "day" ? "rgba(255,255,255,0.85)" : "rgba(255,170,140,0.45)";
      for (let i = 0; i < 7; i++) cloud(c, R() * W, 20 + R() * 90, 30 + R() * 50, cl, R);
      if (tod === "sunset") { const sx = W * 0.62, sy = 182; const sg = c.createRadialGradient(sx, sy, 2, sx, sy, 120); sg.addColorStop(0, "rgba(255,240,190,0.95)"); sg.addColorStop(0.15, "rgba(255,200,120,0.6)"); sg.addColorStop(1, "rgba(255,160,90,0)"); c.fillStyle = sg; c.fillRect(sx - 120, sy - 120, 240, 240); }
    }
  }
  function cloud(c, x, y, w, col, R) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 5; i++) { const cx = x + (i / 4 - 0.5) * w, r = w * (0.18 + R() * 0.16); c.moveTo(cx + r, y); c.arc(cx, y - r * 0.3 * Math.sin((i / 4) * Math.PI), r, 0, 7); }
    c.fill();
  }

  function ridge(c, W, base, pts, col, snow, snowY) {
    c.beginPath(); c.moveTo(0, base + 40);
    pts.forEach((p) => c.lineTo(p[0], p[1])); c.lineTo(W, base + 40); c.closePath();
    c.fillStyle = col; c.fill();
    if (snow) {
      c.save(); c.clip();
      c.fillStyle = snow; c.beginPath(); c.moveTo(0, snowY);
      for (let x = 0; x <= W; x += 8) c.lineTo(x, snowY + Math.sin(x * 0.11) * 6 + Math.sin(x * 0.037) * 9);
      c.lineTo(W, 0); c.lineTo(0, 0); c.closePath(); c.fill();
      // shaded faces
      c.fillStyle = "rgba(60,70,120,0.18)";
      for (let i = 1; i < pts.length - 1; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] < pts[i + 1][1]) {
        c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i][0] + 26, base + 30); c.lineTo(pts[i][0] + 4, base + 30); c.closePath(); c.fill();
      }
      c.restore();
    }
  }
  function range(W, base, R, minY, maxY, step) {
    const pts = []; let y = base - 10;
    for (let x = -10; x <= W + 10; x += step) { y = Math.max(minY, Math.min(maxY, y + (R() - 0.5) * step * 1.6)); pts.push([x, y]); }
    return pts;
  }

  function paintScene(c, W, scene, tod, R) {
    const night = tod === "night", dusk = tod === "sunset";
    const far = night ? "#1b2648" : dusk ? "#7d6a9e" : "#9db5d6";
    const snow = night ? "#a9b6d6" : dusk ? "#fde4ee" : "#ffffff";
    const has = (k) => scene.includes(k);
    if (has("himalaya")) ridge(c, W, 200, range(W, 200, R, 78, 150, 14), far, snow, 120);
    if (has("kanchenjunga")) {
      const pts = range(W, 200, R, 120, 165, 16).map((p) => { const d = Math.abs(p[0] - W * 0.68); return [p[0], d < 90 ? Math.min(p[1], 62 + d * 0.75 + R() * 8) : p[1]]; });
      ridge(c, W, 200, pts, far, snow, 112);
    }
    if (has("fishtail")) {
      const pk = W * 0.56;
      const pts = range(W, 200, R, 105, 160, 16).map((p) => {
        const d = p[0] - pk; let y = p[1];
        if (Math.abs(d) < 70) y = Math.min(y, 36 + Math.abs(d) * 1.6);
        if (Math.abs(d - 12) < 10) y = Math.min(y, 30 + Math.abs(d - 12) * 1.5);
        return [p[0], y];
      });
      pts.push([pk, 34], [pk + 12, 28]); pts.sort((a, b) => a[0] - b[0]);
      ridge(c, W, 200, pts, far, snow, 104);
    }
    const hillA = night ? "#152038" : dusk ? "#5b4a6e" : "#6f9a8a", hillB = night ? "#101a2c" : dusk ? "#3f3a55" : "#4c7d5a";
    if (has("hills") || has("jungle") || has("tea") || has("himalaya") || has("kanchenjunga") || has("fishtail")) {
      ridge(c, W, 212, range(W, 212, R, 150, 196, 22), hillA);
      ridge(c, W, 220, range(W, 220, R, 168, 205, 26), hillB);
    }
    if (has("tea")) { c.strokeStyle = night ? "rgba(60,120,70,0.25)" : "rgba(150,210,120,0.45)"; c.lineWidth = 2; for (let y = 176; y < 210; y += 5) { c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, y + Math.sin(x * 0.02 + y) * 3); c.stroke(); } }
    if (has("plains")) { c.fillStyle = night ? "#121c30" : dusk ? "#4b3f5c" : "#5f8f6a"; c.fillRect(0, 196, W, 30); trees(c, W, 198, R, night ? "#0d1524" : dusk ? "#32294a" : "#3f6e48", 40); }
    if (has("jungle")) trees(c, W, 200, R, night ? "#0c1424" : dusk ? "#2f2a44" : "#2f5e3a", 70);
    // city blocks
    if (has("city")) {
      let x = 0;
      const facades = night ? ["#1a2036", "#20263f", "#161b30"] : dusk ? ["#5a4a66", "#6b5068", "#4e4260"] : ["#c98a6a", "#e9dcc8", "#b5634a", "#d8c7a8", "#9fb2c8"];
      while (x < W) {
        const bw = 12 + R() * 22, bh = 16 + R() * 38;
        c.fillStyle = facades[Math.floor(R() * facades.length)]; c.fillRect(x, 212 - bh, bw, bh + 20);
        c.fillStyle = night ? "#ffcf6b" : "rgba(30,40,60,0.45)";
        for (let wy = 212 - bh + 4; wy < 208; wy += 6) for (let wx = x + 2; wx < x + bw - 3; wx += 5) if (R() < (night ? 0.35 : 0.5)) c.fillRect(wx, wy, 2.2, 3);
        if (!night && R() < 0.3) { c.fillStyle = "#3b3b4a"; c.fillRect(x + bw * 0.3, 212 - bh - 6, 2, 6); }
        x += bw + R() * 3;
      }
    }
    const L = night ? "#0e1428" : dusk ? "#3a2c4a" : null;
    if (has("pagoda")) pagoda(c, W * 0.64, 214, 1.15, L, night);
    if (has("temple")) pagoda(c, W * 0.38, 214, 0.75, L, night);
    if (has("dharahara")) dharahara(c, W * 0.44, 214, L, night);
    if (has("shikhara")) shikhara(c, W * 0.46, 214, L, night);
    if (has("stupa")) stupa(c, W * 0.54, 214, L, night);
    if (has("clocktower")) clocktower(c, W * 0.5, 214, L, night);
    // atmospheric haze near the stand
    const hz = c.createLinearGradient(0, 150, 0, 215);
    hz.addColorStop(0, "rgba(255,255,255,0)"); hz.addColorStop(1, night ? "rgba(40,60,120,0.25)" : dusk ? "rgba(255,170,130,0.25)" : "rgba(220,235,250,0.35)");
    c.fillStyle = hz; c.fillRect(0, 150, W, 70);
  }
  function trees(c, W, base, R, col, n) {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) { const x = R() * W, r = 5 + R() * 9; c.beginPath(); c.arc(x, base - r * 0.6, r, 0, 7); c.arc(x + r * 0.7, base - r * 0.3, r * 0.8, 0, 7); c.fill(); c.fillRect(x - 1, base - 4, 2, 10); }
  }
  function pagoda(c, x, base, s, L, night) {
    const roof = L || "#5a2a1c", wall = L || "#9c4a2a", gold = night ? "#a07a20" : "#e2b33b";
    c.save(); c.translate(x, base); c.scale(s, s);
    c.fillStyle = L || "#8d7d6a"; c.fillRect(-30, -10, 60, 10); c.fillRect(-24, -16, 48, 6);
    const tiers = [[-16, 22, 26], [-36, 17, 21], [-53, 12, 16]];
    tiers.forEach(([y, hw, rw]) => {
      c.fillStyle = wall; c.fillRect(-hw * 0.7, y, hw * 1.4, -y - (y === -16 ? 0 : 0) > 0 ? 10 : 10);
      c.fillRect(-hw * 0.7, y, hw * 1.4, 10);
      c.fillStyle = roof; c.beginPath(); c.moveTo(-rw - 6, y + 2); c.quadraticCurveTo(-rw * 0.5, y - 2, -hw * 0.6, y - 10); c.lineTo(hw * 0.6, y - 10); c.quadraticCurveTo(rw * 0.5, y - 2, rw + 6, y + 2); c.closePath(); c.fill();
    });
    c.fillStyle = gold; c.beginPath(); c.moveTo(-3, -63); c.lineTo(0, -80); c.lineTo(3, -63); c.closePath(); c.fill(); c.fillRect(-4, -64, 8, 3);
    c.restore();
  }
  function dharahara(c, x, base, L, night) {
    c.save(); c.translate(x, base);
    const body = L || "#f1ebe0";
    c.fillStyle = L || "#cfc5b5"; c.fillRect(-12, -14, 24, 14);
    c.fillStyle = body; c.beginPath(); c.moveTo(-9, -14); c.lineTo(-5, -108); c.lineTo(5, -108); c.lineTo(9, -14); c.closePath(); c.fill();
    c.fillStyle = L ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.10)"; c.beginPath(); c.moveTo(3, -14); c.lineTo(2, -108); c.lineTo(5, -108); c.lineTo(9, -14); c.closePath(); c.fill();
    for (let y = -30; y > -100; y -= 18) { c.fillStyle = L || "#d8cfc0"; c.fillRect(-8 + (-y - 14) * 0.035, y, 16 - (-y - 14) * 0.07, 2.5); }
    c.fillStyle = L || "#e9e2d4"; c.beginPath(); c.arc(0, -113, 8, Math.PI, 0); c.fill(); c.fillRect(-8, -113, 16, 5);
    c.fillStyle = night ? "#a07a20" : "#d9a930"; c.fillRect(-1, -128, 2, 14);
    if (night) { c.fillStyle = "#ffd77a"; for (let y = -40; y > -100; y -= 20) c.fillRect(-1.5, y, 3, 3); }
    c.restore();
  }
  function shikhara(c, x, base, L, night) {
    c.save(); c.translate(x, base); const st = L || "#cdb896", dk = L || "#9e8a69";
    c.fillStyle = dk; c.fillRect(-26, -10, 52, 10);
    for (let i = 0; i < 3; i++) { const y = -10 - i * 14, w = 24 - i * 5; c.fillStyle = st; c.fillRect(-w, y - 12, w * 2, 12); c.fillStyle = dk; for (let k = -w + 3; k < w; k += 7) c.fillRect(k, y - 10, 3, 8); }
    c.fillStyle = st; c.beginPath(); c.moveTo(-10, -52); c.quadraticCurveTo(-8, -78, 0, -92); c.quadraticCurveTo(8, -78, 10, -52); c.closePath(); c.fill();
    c.fillStyle = night ? "#a07a20" : "#e2b33b"; c.fillRect(-1, -100, 2, 9);
    c.restore();
  }
  function stupa(c, x, base, L, night) {
    c.save(); c.translate(x, base);
    c.fillStyle = L || "#e8e4da"; c.fillRect(-40, -8, 80, 8); c.fillRect(-32, -14, 64, 6);
    c.fillStyle = L || "#f7f5ef"; c.beginPath(); c.ellipse(0, -14, 28, 22, 0, Math.PI, 0); c.fill();
    c.fillStyle = L || "#e2b33b"; c.fillRect(-8, -44, 16, 10);
    if (!L) { c.fillStyle = "#1d2a5a"; c.fillRect(-6, -41, 4, 2); c.fillRect(2, -41, 4, 2); }
    c.fillStyle = L || "#e2b33b"; c.beginPath(); c.moveTo(-7, -44); c.lineTo(0, -74); c.lineTo(7, -44); c.closePath(); c.fill();
    c.restore();
  }
  function clocktower(c, x, base, L, night) {
    c.save(); c.translate(x, base);
    c.fillStyle = L || "#e9e0cf"; c.fillRect(-9, -92, 18, 92);
    c.fillStyle = L || "#b55a3c"; c.beginPath(); c.moveTo(-12, -92); c.lineTo(0, -110); c.lineTo(12, -92); c.closePath(); c.fill();
    c.fillStyle = night ? "#ffe9a8" : "#fff"; c.beginPath(); c.arc(0, -78, 6.5, 0, 7); c.fill();
    c.strokeStyle = "#222"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -78); c.lineTo(0, -83); c.moveTo(0, -78); c.lineTo(3.5, -77); c.stroke();
    c.fillStyle = L ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; c.fillRect(3, -92, 6, 92);
    c.restore();
  }
  function paintFlags(c, W, tod) {
    const cols = ["#1E4FD8", "#FFFFFF", "#D7182A", "#18C964", "#F5B800"];
    const lines = [[0.02, 0.48, 120, 158], [0.5, 0.98, 130, 165]];
    lines.forEach(([a, b, y0, sag]) => {
      const x0 = W * a, x1 = W * b; c.strokeStyle = "rgba(40,40,40,0.6)"; c.lineWidth = 0.7; c.beginPath();
      for (let i = 0; i <= 40; i++) { const t = i / 40, x = x0 + (x1 - x0) * t, y = y0 + (sag - y0) * 4 * t * (1 - t); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
      for (let i = 0; i < 30; i++) { const t = (i + 0.5) / 30, x = x0 + (x1 - x0) * t, y = y0 + (sag - y0) * 4 * t * (1 - t); c.fillStyle = cols[i % 5]; c.globalAlpha = tod === "night" ? 0.55 : 0.95; c.fillRect(x - 3, y, 6, 8); }
      c.globalAlpha = 1;
    });
  }
  function paintStand(b, f, W, Y, club, rival, tod, o) {
    const night = tod === "night";
    const dim = (h, a) => (night ? A.shade(h, -0.45 + (a || 0)) : tod === "sunset" ? A.shade(h, -0.2 + (a || 0)) : A.shade(h, a || 0));
    // stand body + seats
    b.fillStyle = dim("#1b2440"); b.fillRect(0, Y.upper - 6, W, 340 - Y.upper + 6);
    const seat = dim(club.shirt, -0.25), seat2 = dim(club.shirt, -0.45);
    for (let y = Y.upper; y < Y.band; y += 5.2) { b.fillStyle = (Math.round(y) % 2) ? seat : seat2; b.fillRect(0, y, W, 3.2); }
    for (let y = Y.lower; y < Y.wall; y += 5.2) { b.fillStyle = (Math.round(y) % 2) ? seat : seat2; b.fillRect(0, y, W, 3.2); }
    // aisles
    b.fillStyle = dim("#2a3352"); for (let x = 60; x < W; x += 120) { b.fillRect(x, Y.upper, 4, Y.band - Y.upper); b.fillRect(x + 60, Y.lower, 4, Y.wall - Y.lower); }
    // roof canopies on the two sides (centre open so the city shows)
    [[0, W * 0.36], [W * 0.7, W]].forEach(([x0, x1]) => {
      b.fillStyle = dim("#0e1428"); b.fillRect(x0, Y.roof + 14, x1 - x0, Y.upper - Y.roof - 10);
      const g = b.createLinearGradient(0, Y.roof, 0, Y.roof + 16); g.addColorStop(0, dim("#eef2f8")); g.addColorStop(1, dim("#9aa6bd"));
      b.fillStyle = g; b.beginPath(); b.moveTo(x0, Y.roof + 4); b.lineTo(x1, Y.roof + 4); b.lineTo(x1, Y.roof + 16); b.lineTo(x0, Y.roof + 16); b.fill();
      b.strokeStyle = dim("#c9d1e0"); b.lineWidth = 0.8; b.beginPath();
      for (let x = x0; x < x1; x += 10) { b.moveTo(x, Y.roof + 4); b.lineTo(x + 10, Y.roof + 16); b.moveTo(x + 10, Y.roof + 4); b.lineTo(x, Y.roof + 16); }
      b.stroke();
      b.fillStyle = dim("#8b95ab"); for (let x = x0 + 18; x < x1; x += 44) b.fillRect(x, Y.roof + 16, 2, Y.upper - Y.roof - 12);
    });
    // roof fascia: stadium name (left) + club name (right), with crests
    const fascia = (x0, x1, text) => {
      b.fillStyle = night ? "#1a2238" : club.shirt; b.fillRect(x0, Y.roof + 4, x1 - x0, 12);
      b.fillStyle = night ? A.shade(club.trim, -0.1) : A.numColor(club); b.font = "9px Anton, Impact, sans-serif"; b.textAlign = "center"; b.textBaseline = "middle";
      b.fillText(text, (x0 + x1) / 2, Y.roof + 10.5, x1 - x0 - 40);
      if (club.logoImg && club.logoImg.naturalWidth) { b.drawImage(club.logoImg, x0 + 6, Y.roof - 1, 18, 18); b.drawImage(club.logoImg, x1 - 24, Y.roof - 1, 18, 18); }
      b.textAlign = "start";
    };
    fascia(W * 0.04, W * 0.34, club.stadium.toUpperCase());
    fascia(W * 0.72, W * 0.98, club.name.toUpperCase());
    // FRONT layer: LED band, banners, front hoarding
    f.fillStyle = "#0a0f22"; f.fillRect(0, Y.band, W, Y.lower - Y.band);
    f.font = "8px Anton, Impact, sans-serif"; f.textBaseline = "middle";
    let x = 4, i = 0; const msgs = ["GOLDSTAR", club.chant || club.name.toUpperCase(), "NEPAL FOOTBALL LEAGUE", "GOLDSTAR × " + club.short];
    while (x < W) { const m = msgs[i % msgs.length] + "   •   "; f.fillStyle = i % 2 ? club.shirt === "#111111" ? "#fff" : A.shade(club.shirt, 0.35) : "#FFD54A"; f.fillText(m, x, Y.band + 6.5); x += f.measureText(m).width; i++; }
    // front wall in club colour with stripe
    f.fillStyle = dim(club.shirt, -0.1); f.fillRect(0, Y.wall, W, 340 - Y.wall);
    f.fillStyle = dim(club.trim); f.fillRect(0, Y.wall, W, 2);
    // banners hung on the lower tier
    crestBanner(f, W * 0.5 - 125, Y.upper + 4, 250, 42, club, night);
    banner(f, W * 0.5 - 70, Y.lower + 16, 140, 20, club.shirt, club.trim, club.chant || club.name.toUpperCase(), night);
    [W * 0.5 - 125 - 44, W * 0.5 + 125 + 10].forEach((fx) => crestFlag(f, fx, Y.upper + 3, 34, 42, club, night));
    banner(f, W * 0.18, Y.lower + 22, 84, 16, "#0F1F3D", "#F5B800", "★ GOLDSTAR ★", night);
    banner(f, W * 0.72, Y.lower + 20, 70, 15, club.trim, club.shirt, club.short + " ULTRAS", night);
    // away pocket fence
    f.strokeStyle = "rgba(200,210,230,0.5)"; f.lineWidth = 1; const ax = W * 0.84;
    f.beginPath(); f.moveTo(ax, Y.lower); f.lineTo(ax, Y.wall); f.stroke();
    banner(f, ax + 8, Y.lower + 26, 56, 13, rival.shirt, rival.trim, rival.short + " AWAY", night);
    if (rival.logoImg && rival.logoImg.naturalWidth) f.drawImage(rival.logoImg, ax + 22, Y.lower + 4, 22, 22);
  }
  function banner(c, x, y, w, h, bg, fg, text, night) {
    c.save(); c.fillStyle = night ? A.shade(bg, -0.2) : bg; c.fillRect(x, y, w, h);
    c.strokeStyle = fg; c.lineWidth = 1.2; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    c.fillStyle = A.ink(bg, fg); c.font = `${Math.round(h * 0.62)}px Anton, Impact, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(text, x + w / 2, y + h / 2 + 0.5, w - 8);
    c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(x, y + h - 2, w, 2);
    c.restore();
  }
  function crestBanner(c, x, y, w, h, club, night) {
    c.save(); c.fillStyle = night ? A.shade(club.shirt, -0.25) : club.shirt; c.fillRect(x, y, w, h);
    c.fillStyle = club.stripe || club.trim; c.fillRect(x, y, w, 3); c.fillRect(x, y + h - 3, w, 3);
    c.strokeStyle = club.trim; c.lineWidth = 1.2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (club.logoImg && club.logoImg.naturalWidth) c.drawImage(club.logoImg, x + 6, y + 3, h - 6, h - 6);
    c.fillStyle = A.numColor(club); c.textBaseline = "middle"; c.textAlign = "left";
    c.font = `${Math.round(h * 0.42)}px Anton, Impact, sans-serif`; c.fillText(club.name.toUpperCase(), x + h + 4, y + h * 0.38, w - h - 10);
    c.font = `${Math.round(h * 0.24)}px Anton, Impact, sans-serif`; c.fillStyle = A.rgba(A.numColor(club), 0.8); c.fillText(club.chant || "", x + h + 4, y + h * 0.75, w - h - 10);
    c.restore();
  }
  function crestFlag(c, x, y, w, h, club, night) {
    c.save(); c.fillStyle = night ? A.shade(club.shirt, -0.25) : club.shirt;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x + w / 2, y + h - 6); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.strokeStyle = club.trim; c.lineWidth = 1.2; c.stroke();
    if (club.logoImg && club.logoImg.naturalWidth) c.drawImage(club.logoImg, x + 3, y + 4, w - 6, w - 6);
    c.restore();
  }
  function paintTowers(c, towers, H, tod) {
    towers.forEach((t) => {
      const w = t.top < 80 ? 3 : 2;
      c.fillStyle = tod === "night" ? "#2a3048" : "#6c7690"; c.fillRect(t.x - w / 2, t.top, w, H - t.top);
      c.strokeStyle = c.fillStyle; c.lineWidth = 0.6; c.beginPath();
      for (let y = t.top + 10; y < 200; y += 10) { c.moveTo(t.x - 3, y); c.lineTo(t.x + 3, y + 10); }
      c.stroke();
      const bw = t.top < 80 ? 26 : 16, bh = t.top < 80 ? 16 : 10;
      c.fillStyle = tod === "night" ? "#3a4260" : "#c8cfdc"; c.fillRect(t.x - bw / 2, t.top - bh, bw, bh);
      c.fillStyle = tod === "day" ? "#eef3fb" : "#fffbe8";
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) c.fillRect(t.x - bw / 2 + 2 + k * (bw - 4) / 5, t.top - bh + 2 + r * (bh - 3) / 3, (bw - 4) / 5 - 1, (bh - 3) / 3 - 1);
    });
  }
  function glowSprite() {
    const c = mk(128, 128, 1), g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 1, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,240,1)"); r.addColorStop(0.12, "rgba(255,250,215,0.7)"); r.addColorStop(0.4, "rgba(255,240,190,0.18)"); r.addColorStop(1, "rgba(255,240,190,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c;
  }

  /* ---------------- crowd ---------------- */
  function buildCrowd(S, club, rival, quality, R) {
    const W = S.BW, Y = S.Y, gx = quality === "low" ? 6 : 4.2, gy = 5.2;
    const groups = new Map(); const add = (col, x, y, ph) => { if (!groups.has(col)) groups.set(col, []); groups.get(col).push(x, y, ph); };
    // tifo mask: club short name in the centre of the upper tier
    const tw = W * 0.3, tx0 = W * 0.5 - tw / 2, th = Y.band - Y.upper;
    const m = document.createElement("canvas"); m.width = Math.round(tw / gx); m.height = Math.round(th / gy);
    const mc = m.getContext("2d"); mc.fillStyle = "#000"; mc.fillRect(0, 0, m.width, m.height);
    mc.fillStyle = "#fff"; mc.font = `${m.height * 1.05}px Anton, Impact, sans-serif`; mc.textAlign = "center"; mc.textBaseline = "middle"; mc.fillText(club.short, m.width / 2, m.height / 2 + 1, m.width * 0.9);
    const md = mc.getImageData(0, 0, m.width, m.height).data;
    const homeCols = [club.shirt, club.shirt, club.stripe || club.trim, club.trim, "#ffffff", "#2b3550", "#7a8193", club.shorts];
    const awayCols = [rival.shirt, rival.trim];
    function tier(y0, y1, tifo) {
      for (let y = y0 + 3; y < y1 - 1; y += gy) for (let x = 2; x < W; x += gx) {
        if (R() < 0.07) continue;
        const jx = x + (R() - 0.5) * 1.2; let col;
        if (x > W * 0.84 && y0 === Y.lower) col = awayCols[R() < 0.7 ? 0 : 1];
        else if (tifo && x > tx0 && x < tx0 + tw) {
          const mx = Math.floor((x - tx0) / gx), my = Math.floor((y - y0) / gy);
          col = md[(my * m.width + mx) * 4] > 120 ? A.numColor(club) : club.shirt;
        } else col = homeCols[Math.floor(R() * homeCols.length)];
        add(col, jx, y, R() * 6.28);
      }
    }
    tier(Y.upper, Y.band, false); tier(Y.lower, Y.wall, false);
    const out = []; groups.forEach((arr, col) => out.push({ col, pts: new Float32Array(arr) }));
    return out;
  }
  function buildFanFlags(S, club, rival, R) {
    const f = [];
    for (let i = 0; i < 16; i++) f.push({ x: 20 + R() * (S.BW * 0.8), y: S.Y.lower + 6 + R() * 30, c1: R() < 0.5 ? club.shirt : (club.stripe || club.trim), c2: club.trim, ph: R() * 6, w: 10 + R() * 6 });
    for (let i = 0; i < 4; i++) f.push({ x: S.BW * 0.85 + R() * S.BW * 0.12, y: S.Y.lower + 8 + R() * 20, c1: rival.shirt, c2: rival.trim, ph: R() * 6, w: 9 });
    for (let i = 0; i < 8; i++) f.push({ x: 20 + R() * (S.BW * 0.9), y: S.Y.upper + 8 + R() * 30, c1: club.shirt, c2: club.trim, ph: R() * 6, w: 8 });
    return f;
  }

  /* per-frame stadium draw. ox/oy = where the bg canvas's top-left goes (logical px) */
  A.Stadium.prototype.draw = function (c, ox, oy, t, excite, view, sb, wave) {
    const S = this, BW = S.BW, BH = S.BH;
    c.drawImage(S.back, ox, oy, BW, BH);
    // crowd
    const x0 = view[0] - ox - 6, x1 = view[1] - ox + 6;
    const amp = 0.35 + excite * 3.2, spd = 5 + excite * 9;
    const skin = S.tod === "night" ? "#5a4234" : "#b07c58";
    const dark = S.tod === "night" ? 0.5 : S.tod === "sunset" ? 0.82 : 1;
    c.save(); c.translate(ox, oy);
    c.beginPath(); c.fillStyle = skin;
    const heads = [];
    for (const g of S.crowd) {
      const p = g.pts; c.beginPath();
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i]; if (x < x0 || x > x1) continue;
        let a = amp; if (wave > -500) { const d = x - wave; a += 4 * Math.exp(-(d * d) / 1400); }
        const bob = Math.max(0, Math.sin(t * spd + p[i + 2])) * a;
        const y = p[i + 1] - bob;
        c.rect(x - 1.6, y - 0.6, 3.2, 3.6);
        if (excite > 0.4 && (p[i + 2] > 3.5)) c.rect(x - 2.2, y - 5.2, 0.9, 3.6), c.rect(x + 1.3, y - 5.2, 0.9, 3.6);
        heads.push(x, y);
      }
      c.fillStyle = dark < 1 ? A.shade(g.col, dark - 1) : g.col; c.fill();
    }
    c.beginPath(); for (let i = 0; i < heads.length; i += 2) c.rect(heads[i] - 1.05, heads[i + 1] - 2.8, 2.1, 2.2);
    c.fillStyle = skin; c.fill();
    // waving fan flags
    for (const fl of S.flags) {
      if (fl.x < x0 - 20 || fl.x > x1) continue;
      const lift = excite * 4;
      c.fillStyle = "#ddd"; c.fillRect(fl.x, fl.y - 16 - lift, 0.8, 16);
      c.beginPath(); const w = fl.w, top = fl.y - 16 - lift;
      c.moveTo(fl.x + 0.8, top);
      for (let k = 0; k <= 6; k++) c.lineTo(fl.x + 0.8 + (k / 6) * w, top + Math.sin(t * 7 + fl.ph + k * 0.9) * 1.6);
      for (let k = 6; k >= 0; k--) c.lineTo(fl.x + 0.8 + (k / 6) * w, top + 7 + Math.sin(t * 7 + fl.ph + k * 0.9) * 1.6);
      c.fillStyle = fl.c1; c.fill();
      c.fillStyle = fl.c2; c.fillRect(fl.x + 1, top + 2.6 + Math.sin(t * 7 + fl.ph + 0.9) * 1.6, w * 0.95, 1.6);
    }
    // camera flashes
    if (excite > 0.3) { c.fillStyle = "#fff"; for (let i = 0; i < 30; i++) if (Math.random() < excite * 0.35) c.fillRect(x0 + Math.random() * (x1 - x0), S.Y.upper + Math.random() * (S.Y.wall - S.Y.upper), 2, 2); }
    c.restore();
    c.drawImage(S.front, ox, oy, BW, BH);
    // floodlight glow
    if (S.tod !== "day") {
      c.save(); c.globalCompositeOperation = "lighter";
      for (const tw of S.towers) { const r = tw.top < 80 ? 120 : 70; c.globalAlpha = S.tod === "night" ? 0.95 : 0.45; c.drawImage(S.glow, ox + tw.x - r / 2, oy + tw.top - 8 - r / 2, r, r); }
      c.restore();
    }
    // stadium scoreboard
    if (sb) {
      const B = S.board, bx = ox + B.x, by = oy + B.y;
      c.fillStyle = "#3b4258"; c.fillRect(bx + B.w / 2 - 2, by + B.h, 4, 40);
      c.fillStyle = "#05070f"; c.fillRect(bx, by, B.w, B.h); c.strokeStyle = "#5a6380"; c.lineWidth = 1.5; c.strokeRect(bx, by, B.w, B.h);
      c.textAlign = "center"; c.textBaseline = "middle";
      if (sb.flash > 0 && Math.floor(t * 6) % 2 === 0) { c.fillStyle = "#FFD54A"; c.font = "17px Anton, Impact, sans-serif"; c.fillText("GOAL!", bx + B.w / 2, by + B.h / 2 + 1); }
      else {
        const hl = S.club.logoImg, al = S.rival.logoImg;
        if (hl && hl.naturalWidth) c.drawImage(hl, bx + 4, by + 5, 28, 28);
        if (al && al.naturalWidth) c.drawImage(al, bx + B.w - 32, by + 5, 28, 28);
        c.font = "7px Anton, Impact, sans-serif"; c.fillStyle = "#8EC8F0"; c.fillText(sb.home + "  v  " + sb.away, bx + B.w / 2, by + 9);
        c.font = "17px Anton, Impact, sans-serif"; c.fillStyle = "#FF9A3D"; c.fillText(sb.g + " - " + sb.s, bx + B.w / 2, by + 25);
      }
      c.textAlign = "start";
    }
  };

  /* =======================================================================
     STRIKER — back-view rig, drawn in club kit with name & number
     ======================================================================= */
  const P0 = { jump: 0, bob: 0, lean: 0.05, tilt: 0, head: 0,
    L: { a: 0.04, b: 0.06, pt: 0 }, R: { a: -0.04, b: 0.08, pt: 0 },
    AL: { a: 0.05, sp: 0.2, fa: 0.25, fsp: 0.12 }, AR: { a: -0.05, sp: 0.2, fa: 0.2, fsp: 0.12 } };
  A.poseIdle = function (t) {
    const p = clone(P0), br = Math.sin(t * 2.2);
    p.bob = br * 0.006; p.AL.a = 0.05 + br * 0.03; p.AR.a = -0.05 - br * 0.03; p.lean = 0.06 + br * 0.01;
    return p;
  };
  A.poseRun = function (ph) {
    const s = Math.sin(ph), p = clone(P0);
    p.L.a = 0.75 * s; p.L.b = 0.3 + 1.1 * Math.max(0, -s);
    p.R.a = -0.75 * s; p.R.b = 0.3 + 1.1 * Math.max(0, s);
    p.AL.a = -0.7 * s; p.AL.fa = p.AL.a + 1.3; p.AR.a = 0.7 * s; p.AR.fa = p.AR.a + 1.3;
    p.AL.sp = p.AR.sp = 0.22; p.AL.fsp = p.AR.fsp = 0.05;
    p.lean = 0.28; p.bob = -Math.abs(Math.cos(ph)) * 0.03; p.jump = Math.max(0, Math.sin(ph * 2)) * 0.035;
    return p;
  };
  // kick timeline: 0..RUN run-up · RUN..RUN+0.10 plant & back-swing · then strike (contact at A.CONTACT) · follow through
  A.RUN = 0.3; A.CONTACT = 0.45;
  A.poseKick = function (t) {
    if (t < A.RUN) return A.poseRun((t / A.RUN) * Math.PI * 2.2 + 0.4);
    const p = clone(P0);
    if (t < A.RUN + 0.1) {
      const k = (t - A.RUN) / 0.1;
      p.L.a = lerp(0.4, 0.15, k); p.L.b = 0.25;
      p.R.a = lerp(-0.4, -0.75, k); p.R.b = lerp(0.9, 1.9, k);
      p.AL.sp = lerp(0.3, 1.1, k); p.AL.a = 0.3; p.AL.fa = 0.4; p.AL.fsp = lerp(0.3, 1.2, k);
      p.AR.a = lerp(0.2, -0.5, k); p.AR.sp = 0.45; p.AR.fa = -0.2; p.AR.fsp = 0.4;
      p.lean = 0.3; p.tilt = lerp(0, 0.18, k);
      return p;
    }
    if (t < A.RUN + 0.18) {
      const k = (t - A.RUN - 0.1) / 0.08, e = k * k * (3 - 2 * k);
      p.L.a = 0.15; p.L.b = 0.28;
      p.R.a = lerp(-0.75, 1.25, e); p.R.b = lerp(1.9, 0.08, e); p.R.pt = 0.9 * e;
      p.AL.sp = 1.15; p.AL.a = 0.35; p.AL.fa = 0.5; p.AL.fsp = 1.25; p.AR.a = lerp(-0.5, 0.6, e); p.AR.sp = 0.4; p.AR.fa = 0.9; p.AR.fsp = 0.3;
      p.lean = lerp(0.3, 0.12, e); p.tilt = lerp(0.18, -0.1, e);
      return p;
    }
    const k = Math.min(1, (t - A.RUN - 0.18) / 0.6), e = 1 - (1 - k) * (1 - k);
    p.L.a = lerp(0.15, 0.04, e); p.L.b = lerp(0.28, 0.06, e); p.jump = Math.sin(Math.min(1, k * 2) * Math.PI) * 0.05;
    p.R.a = lerp(1.25, -0.04, e); p.R.b = lerp(0.08, 0.08, e); p.R.pt = lerp(0.9, 0, e);
    p.AL.sp = lerp(1.15, 0.2, e); p.AL.a = 0.2; p.AL.fa = 0.3; p.AL.fsp = lerp(1.25, 0.12, e);
    p.AR.a = lerp(0.6, -0.05, e); p.AR.sp = 0.3; p.AR.fa = lerp(0.9, 0.2, e); p.AR.fsp = 0.15;
    p.lean = lerp(0.12, 0.05, e); p.tilt = lerp(-0.1, 0, e);
    return p;
  };
  A.CELEBRATIONS = ["jump", "airplane", "fist", "knee"];
  A.poseCelebrate = function (t, type) {
    const p = clone(P0);
    if (type === "airplane") {               // arms out, banking, running to the corner
      const r = A.poseRun(t * 9); Object.assign(p, r);
      const bank = Math.sin(t * 2.4) * 0.35;
      p.AL = { a: 0.1, sp: 1.55, fa: 0.1, fsp: 1.6 }; p.AR = { a: 0.1, sp: 1.55, fa: 0.1, fsp: 1.6 };
      p.tilt = bank; p.lean = 0.12; return p;
    }
    if (type === "fist") {                  // fist pumps with knee lifts
      const k = Math.sin(t * 9);
      p.AR = { a: 0.2, sp: 2.55 + k * 0.25, fa: 0.1, fsp: 2.95 + k * 0.2 };
      p.AL = { a: 0.6, sp: 0.6, fa: 1.8, fsp: 1.6 };
      p.R.a = Math.max(0, k) * 0.9; p.R.b = Math.max(0, k) * 1.4; p.jump = Math.max(0, k) * 0.06; p.lean = 0.05; return p;
    }
    if (type === "knee") {                  // knee slide, arms to the sky
      const d = Math.min(1, t / 0.35);
      p.jump = -0.44 * d; p.L = { a: 0.05, b: 1.5 * d, pt: 0.6 * d }; p.R = { a: -0.05, b: 1.5 * d, pt: 0.6 * d };
      const pump = Math.sin(t * 6) * 0.1;
      p.AL = { a: 0, sp: 2.4 + pump, fa: 0, fsp: 2.7 + pump }; p.AR = { a: 0, sp: 2.4 - pump, fa: 0, fsp: 2.7 - pump };
      p.lean = -0.18 * d; p.head = 0.3 * d; return p;
    }
    const j = Math.abs(Math.sin(t * 5.5));   // jump with arms up
    p.jump = j * 0.2; p.L.b = 0.2 + j * 0.6; p.L.a = j * 0.3; p.R.b = 0.2 + j * 0.6; p.R.a = j * 0.25;
    const pump = Math.sin(t * 11) * 0.15;
    p.AL = { a: 0, sp: 2.65 + pump, fa: 0, fsp: 2.95 + pump }; p.AR = { a: 0, sp: 2.65 - pump, fa: 0, fsp: 2.95 - pump };
    p.lean = -0.05; return p;
  };
  A.poseDejected = function (t) {
    const p = clone(P0), s = Math.sin(t * 1.5) * 0.02;
    p.AL = { a: 0.25, sp: 2.1, fa: 0.4, fsp: 3.9 + s }; p.AR = { a: 0.25, sp: 2.1, fa: 0.4, fsp: 3.9 - s };
    p.lean = -0.04; p.head = -0.15; p.L.b = 0.1; p.R.b = 0.1; return p;
  };
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clone(p) { return JSON.parse(JSON.stringify(p)); }

  A.drawStriker = function (c, x, y, s, P, kit, shoe, look) {
    // x,y feet midpoint on ground (screen px), s = px per metre
    const FX = 0.36, FY = -0.42;
    const V = (a, len) => [FX * Math.sin(a) * len * s, (Math.cos(a) + FY * Math.sin(a)) * len * s];
    const skin = look.skin, hair = look.hair || "#15110d";
    // shadow
    c.fillStyle = "rgba(0,0,0,0.32)"; c.beginPath(); c.ellipse(x + 0.05 * s, y, 0.36 * s * (1 - P.jump), 0.08 * s, 0, 0, 7); c.fill();
    const by = y - P.jump * s;
    const hipY = by - 0.95 * s + P.bob * s;
    const hipL = [x - 0.1 * s, hipY], hipR = [x + 0.1 * s, hipY];
    const leg = (hip, L) => {
      const k = V(L.a, 0.46), knee = [hip[0] + k[0], hip[1] + k[1]];
      const sa = L.a - L.b, sh = V(sa, 0.44), ank = [knee[0] + sh[0], knee[1] + sh[1]];
      const fa = sa + Math.PI / 2 - (L.pt || 0), fd = [0.17 * Math.sin(fa) * 0.2 * s, (Math.cos(fa) - 0.55 * Math.sin(fa)) * 0.2 * s], toe = [ank[0] + fd[0], ank[1] + fd[1]];
      return { hip, knee, ank, toe, sa, a: L.a };
    };
    const lL = leg(hipL, P.L), lR = leg(hipR, P.R);
    // shoulders
    const lean = P.lean, sc = [x + lean * 0.22 * s, hipY - 0.53 * s + Math.abs(lean) * 0.03 * s];
    const tw = 0.205 * s, sL = [sc[0] - Math.cos(P.tilt) * tw, sc[1] + Math.sin(P.tilt) * tw], sR = [sc[0] + Math.cos(P.tilt) * tw, sc[1] - Math.sin(P.tilt) * tw];
    const arm = (sh, A2, side) => {
      const u = [side * Math.sin(A2.sp) * Math.cos(A2.a) * 0.3 * s + FX * Math.sin(A2.a) * 0.3 * s, Math.cos(A2.sp) * Math.cos(A2.a) * 0.3 * s + FY * Math.sin(A2.a) * 0.3 * s];
      const el = [sh[0] + u[0], sh[1] + u[1]];
      const f = [side * Math.sin(A2.fsp) * Math.cos(A2.fa) * 0.28 * s + FX * Math.sin(A2.fa) * 0.28 * s, Math.cos(A2.fsp) * Math.cos(A2.fa) * 0.28 * s + FY * Math.sin(A2.fa) * 0.28 * s];
      return { sh, el, hand: [el[0] + f[0], el[1] + f[1]], fwd: Math.sin(A2.a) };
    };
    const aL = arm(sL, P.AL, -1), aR = arm(sR, P.AR, 1);
    const line = (p, q, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
    c.lineCap = "round"; c.lineJoin = "round";

    const drawThigh = (l) => line(l.hip, l.knee, 0.16 * s, skin);
    const drawShin = (l) => {
      line(l.knee, l.ank, 0.125 * s, skin);
      const sk = [l.knee[0] + (l.ank[0] - l.knee[0]) * 0.18, l.knee[1] + (l.ank[1] - l.knee[1]) * 0.18];
      line(sk, l.ank, 0.13 * s, kit.socks);
      const st = [l.knee[0] + (l.ank[0] - l.knee[0]) * 0.3, l.knee[1] + (l.ank[1] - l.knee[1]) * 0.3];
      line(sk, st, 0.135 * s, A.shade(kit.socks, -0.2)); // sock band
      // boot: heel-heavy teardrop seen from behind, sole + stripes + Goldstar heel logo
      const heel = [l.ank[0] + (l.toe[0] - l.ank[0]) * 0.05, l.ank[1] + 0.045 * s], toe = [l.toe[0], l.toe[1] + 0.035 * s];
      const ang = Math.atan2(toe[1] - heel[1], toe[0] - heel[0]), rH = 0.068 * s, rT = 0.047 * s;
      const hull = (dy, grow) => {
        c.beginPath();
        c.arc(heel[0], heel[1] + dy, rH + grow, ang + Math.PI / 2, ang - Math.PI / 2);
        c.arc(toe[0], toe[1] + dy, rT + grow, ang - Math.PI / 2, ang + Math.PI / 2);
        c.closePath();
      };
      hull(0.028 * s, 0.004 * s); c.fillStyle = shoe.sole; c.fill();
      hull(0, 0); c.fillStyle = shoe.upper; c.fill();
      c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 0.008 * s; c.stroke();
      c.strokeStyle = shoe.accent; c.lineWidth = 0.016 * s;
      for (let i = 0; i < 3; i++) { const k = 0.35 + i * 0.16, px = heel[0] + (toe[0] - heel[0]) * k, py = heel[1] + (toe[1] - heel[1]) * k; c.beginPath(); c.moveTo(px - 0.05 * s, py + 0.01 * s); c.lineTo(px - 0.01 * s, py - 0.035 * s); c.stroke(); }
      c.fillStyle = "#F5B800"; c.beginPath(); c.arc(heel[0], heel[1] + 0.01 * s, 0.02 * s, 0, 7); c.fill();
    };
    const drawArm = (a) => { line(a.sh, a.el, 0.115 * s, skin); line(a.el, a.hand, 0.1 * s, skin); const cuff = [a.sh[0] + (a.el[0] - a.sh[0]) * 0.5, a.sh[1] + (a.el[1] - a.sh[1]) * 0.5], cuff2 = [a.sh[0] + (a.el[0] - a.sh[0]) * 0.56, a.sh[1] + (a.el[1] - a.sh[1]) * 0.56];
      line(a.sh, cuff, 0.135 * s, A.sleeveColor(kit)); line(cuff, cuff2, 0.137 * s, kit.trim); };

    // legs (upper parts), farther legs first
    const legs = [lL, lR].sort((p, q) => Math.sin(q.a) - Math.sin(p.a));
    legs.forEach((l) => { drawThigh(l); if (l.sa > -0.6) drawShin(l); });
    // arms that swing away (behind the torso)
    [aL, aR].forEach((a) => { if (a.fwd > 0.15) drawArm(a); });
    // shorts
    c.fillStyle = kit.shorts;
    [lL, lR].forEach((l) => { const e = [l.hip[0] + (l.knee[0] - l.hip[0]) * 0.42, l.hip[1] + (l.knee[1] - l.hip[1]) * 0.42]; line(l.hip, e, 0.205 * s, kit.shorts); });
    c.fillRect(x - 0.2 * s, hipY - 0.07 * s, 0.4 * s, 0.13 * s);
    c.fillStyle = A.rgba(kit.trim, 0.9); c.fillRect(x - 0.205 * s, hipY - 0.07 * s, 0.03 * s, 0.13 * s); c.fillRect(x + 0.175 * s, hipY - 0.07 * s, 0.03 * s, 0.13 * s);
    // torso / jersey
    const wL = [x - 0.19 * s, hipY - 0.04 * s], wR = [x + 0.19 * s, hipY - 0.04 * s];
    c.save(); c.beginPath();
    c.moveTo(sL[0] - 0.03 * s, sL[1] + 0.02 * s);
    c.quadraticCurveTo(sc[0], sc[1] - 0.05 * s, sR[0] + 0.03 * s, sR[1] + 0.02 * s);
    c.quadraticCurveTo(sR[0] + 0.01 * s, (sR[1] + wR[1]) / 2, wR[0], wR[1]);
    c.lineTo(wL[0], wL[1]);
    c.quadraticCurveTo(sL[0] - 0.01 * s, (sL[1] + wL[1]) / 2, sL[0] - 0.03 * s, sL[1] + 0.02 * s);
    c.closePath(); c.clip();
    const bx = Math.min(sL[0], wL[0]) - 0.05 * s, byy = Math.min(sL[1], sR[1]) - 0.08 * s, bw = Math.max(sR[0], wR[0]) - bx + 0.05 * s, bh = wL[1] - byy + 0.04 * s;
    A.kitFill(c, kit, bx, byy, bw, bh, true);
    // name + number
    const ink = A.numColor(kit);
    c.translate(sc[0], sc[1]); c.rotate(-P.tilt * 0.8);
    c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = `${Math.max(6, 0.068 * s)}px Anton, Impact, sans-serif`;
    const out = A.lum(ink) > 0.5 ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.6)";
    c.strokeStyle = out; c.lineJoin = "round";
    c.lineWidth = 0.014 * s; c.strokeText((look.name || "").toUpperCase().slice(0, 12), 0, 0.13 * s, 0.34 * s);
    c.fillText((look.name || "").toUpperCase().slice(0, 12), 0, 0.13 * s, 0.34 * s);
    c.font = `${0.22 * s}px Anton, Impact, sans-serif`;
    c.lineWidth = 0.02 * s; c.strokeText(String(look.number), 0, 0.36 * s); c.fillText(String(look.number), 0, 0.36 * s);
    c.restore();
    // collar
    c.strokeStyle = kit.trim; c.lineWidth = 0.035 * s; c.beginPath(); c.moveTo(sc[0] - 0.07 * s, sc[1] - 0.025 * s); c.quadraticCurveTo(sc[0], sc[1] + 0.015 * s, sc[0] + 0.07 * s, sc[1] - 0.025 * s); c.stroke();
    // head
    const hc = [sc[0] + lean * 0.06 * s, sc[1] - 0.15 * s + P.head * 0.05 * s];
    line([sc[0], sc[1]], [hc[0], hc[1] + 0.06 * s], 0.1 * s, skin);
    c.fillStyle = skin; c.beginPath(); c.arc(hc[0], hc[1], 0.1 * s, 0, 7); c.fill();
    c.fillStyle = hair; c.beginPath();
    c.moveTo(hc[0] - 0.1 * s, hc[1] + 0.02 * s);
    c.bezierCurveTo(hc[0] - 0.12 * s, hc[1] - 0.12 * s, hc[0] + 0.12 * s, hc[1] - 0.12 * s, hc[0] + 0.1 * s, hc[1] + 0.02 * s);
    c.quadraticCurveTo(hc[0] + 0.05 * s, hc[1] + 0.075 * s, hc[0], hc[1] + 0.07 * s);
    c.quadraticCurveTo(hc[0] - 0.05 * s, hc[1] + 0.075 * s, hc[0] - 0.1 * s, hc[1] + 0.02 * s);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.08)"; c.beginPath(); c.ellipse(hc[0] - 0.03 * s, hc[1] - 0.05 * s, 0.04 * s, 0.025 * s, -0.4, 0, 7); c.fill();
    c.fillStyle = skin; c.beginPath(); c.ellipse(hc[0] - 0.098 * s, hc[1] + 0.015 * s, 0.018 * s, 0.032 * s, 0.2, 0, 7); c.ellipse(hc[0] + 0.098 * s, hc[1] + 0.015 * s, 0.018 * s, 0.032 * s, -0.2, 0, 7); c.fill();
    // front limbs
    [lL, lR].forEach((l) => { if (l.sa <= -0.6) drawShin(l); });
    [aL, aR].forEach((a) => { if (a.fwd <= 0.15) drawArm(a); });
  };

  window.Art = A;
})();
