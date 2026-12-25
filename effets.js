"use strict";
/* Ce qui s'échappe du téléphone quand une invitation s'ouvre */
window.EFFETS = (() => {
  const toile = document.getElementById("envol"), x = toile.getContext("2d");
  const petit = Math.min(screen.width, screen.height) < 700, D = petit ? 1 : Math.min(1.5, devicePixelRatio || 1);
  let leger = (navigator.hardwareConcurrency || 8) <= 4 ? .6 : 1;
  const alea = (a, b) => a + Math.random() * (b - a), un = t => t[Math.floor(Math.random() * t.length)];
  let L = 0, H = 0, vivants = [], tourne = false, avant = 0;
  const taille = () => { L = innerWidth; H = innerHeight; toile.width = L * D; toile.height = H * D; };
  addEventListener("resize", taille); taille();

  /* Chaque dessin est fait une seule fois, dans une petite image */
  const image = (c, d) => { const t = document.createElement("canvas"); t.width = t.height = 128; const g = t.getContext("2d"); g.translate(64, 64); g.fillStyle = g.strokeStyle = c; d(g, c); return t; };
  const poly = (g, pts) => { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); };
  const petale = g => { g.beginPath(); g.moveTo(0, 52); g.bezierCurveTo(-58, 8, -34, -54, 0, -36); g.bezierCurveTo(34, -54, 58, 8, 0, 52); g.fill(); g.globalAlpha = .25; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-12, -6, 7, 26, .35, 0, 7); g.fill(); };
  const papier = g => g.fillRect(-20, -42, 40, 84);
  const rond = g => { g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); };
  const serpentin = g => { g.lineWidth = 13; g.lineCap = "round"; g.beginPath(); for (let i = -50; i <= 50; i += 2) g.lineTo(i, Math.sin(i / 9) * 20); g.stroke(); };
  const etoile = g => { poly(g, Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 38 : 56, a = i * Math.PI / 8; return [Math.cos(a) * r, Math.sin(a) * r]; })); g.fillStyle = "#006a4e"; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); };
  const eclat = g => { g.globalAlpha = .9; const p = [[-44, -30], [20, -54], [50, 12], [-6, 52]]; poly(g, p); g.globalAlpha = .35; g.fillStyle = "#fff"; poly(g, [[-44, -30], [20, -54], [-6, 0]]); };
  const nuage = g => { for (const [a, b, r] of [[-28, 10, 30], [0, -6, 36], [28, 8, 30], [0, 18, 30]]) { const d = g.createRadialGradient(a, b, 0, a, b, r); d.addColorStop(0, "rgba(255,255,255,.95)"); d.addColorStop(.55, "rgba(255,255,255,.7)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(-64, -64, 128, 128); } };
  const chapeau = g => { g.fillStyle = "#0c1238"; g.beginPath(); g.moveTo(-28, 4); g.lineTo(-28, 28); g.quadraticCurveTo(0, 44, 28, 28); g.lineTo(28, 4); g.fill(); g.fillStyle = "#17226b"; poly(g, [[-60, -6], [0, -32], [60, -6], [0, 20]]); g.strokeStyle = "#ff5fae"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -6); g.lineTo(44, 4); g.lineTo(44, 34); g.stroke(); g.fillStyle = "#ff5fae"; g.fillRect(38, 32, 12, 20); };
  const chaise = (g, c) => { g.beginPath(); g.roundRect(-26, -20, 52, 48, 12); g.fill(); g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(-42, 12); g.lineTo(-42, -22); g.quadraticCurveTo(-42, -42, -22, -42); g.lineTo(22, -42); g.quadraticCurveTo(42, -42, 42, -22); g.lineTo(42, 12); g.stroke(); };
  const lot = (cs, ...ds) => () => cs.flatMap(c => ds.map(d => image(c, d)));

  /* n : combien, t : taille, v : force, g : poids, frein, vie en secondes, d'où ça part */
  const TYPES = {
    enveloppe: { d: lot(["#ff7fb0", "#ffd0de", "#f7a823", "#e0246f"], petale), n: 120, t: [16, 46], v: [260, 1050], g: 190, frein: 1.5, vie: [3, 5.5], balance: 90 },
    bougies: { d: lot(["#c4260b", "#8ad4e6", "#1d1140", "#ffffff", "#f2652a"], papier, rond, serpentin), n: 110, t: [12, 34], v: [500, 1500], g: 620, frein: 1.7, vie: [2.6, 4.5], balance: 40 },
    nuages: { d: lot(["#fff"], nuage), n: 26, t: [180, 560], v: [250, 900], g: -14, frein: .75, vie: [2.2, 4], balance: 0, plat: true },
    broderie: { d: lot(["#ffd35c", "#f1b936", "#fff0b8"], etoile), n: 85, t: [12, 44], v: [200, 900], g: 50, frein: 1.5, vie: [3, 5], balance: 26 },
    vitrail: { d: lot(["#e8344e", "#2f6bff", "#ffc21f", "#19a974", "#8d4bff", "#ff7a2f"], eclat), n: 100, t: [18, 74], v: [300, 1250], g: 90, frein: 1.4, vie: [2.6, 4.6], balance: 10 },
    rideau: { d: lot(["#ffc21f", "#ffffff", "#0a857d"], papier, serpentin), n: 95, t: [14, 40], v: [450, 1400], g: 560, frein: 1.6, vie: [2.6, 4.4], balance: 46 },
    surligneur: { d: lot(["#17226b"], chapeau), n: 34, t: [54, 130], v: [900, 1650], g: 1150, frein: .55, vie: [3, 4.2], balance: 0, haut: true },
    chaise: { d: lot(["#2a1038", "#ff8a3d", "#ffffff"], chaise), n: 56, t: [20, 62], v: [250, 1150], g: 0, frein: 1.5, vie: [2.6, 4.2], balance: 0 }
  };
  const pas = t => {
    const dt = Math.min(.04, (t - avant) / 1000); avant = t;
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, L, H);
    vivants = vivants.filter(p => (p.age += dt) < p.vie && p.y < H + 200);
    for (const p of vivants) {
      const f = Math.exp(-p.frein * dt); p.vx *= f; p.vy = p.vy * f + p.g * dt;
      p.x += (p.vx + Math.sin(p.age * 2.2 + p.ph) * p.balance) * dt; p.y += p.vy * dt; p.a += p.va * dt;
      x.globalAlpha = Math.min(1, (p.vie - p.age) * 1.6, p.age * 12);
      const c = Math.cos(p.a), s = Math.sin(p.a), k = p.t / 128, e = p.plat ? 1 : .35 + .65 * Math.abs(Math.cos(p.age * p.tour + p.ph));
      x.setTransform(D * k * c * e, D * k * s * e, -D * k * s, D * k * c, D * p.x, D * p.y); x.drawImage(p.img, -64, -64);
    }
    if (vivants.length) requestAnimationFrame(pas); else { tourne = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, toile.width, toile.height); }
  };
  const lancer = (nom, cx, cy) => {
    const T = TYPES[nom]; T.img ??= T.d();
    const e = Math.min(1.7, Math.max(.75, L / 1000)), n = Math.round(T.n * leger * (L < 700 ? .5 : 1));
    if (vivants.length > 130) vivants.splice(0, vivants.length - 130);
    for (let i = 0; i < n; i++) {
      const a = T.haut ? alea(-2.45, -.7) : alea(0, 6.283), v = alea(...T.v) * e;
      vivants.push({ img: un(T.img), x: cx, y: cy, vx: Math.cos(a) * v * (L > H ? 1.25 : .8), vy: Math.sin(a) * v - T.g * .35, a: T.haut || T.plat ? alea(-.5, .5) : alea(0, 6.28), va: T.plat ? 0 : alea(-2.4, 2.4), tour: T.haut ? 0 : alea(1, 4), ph: T.haut ? 0 : alea(0, 6), t: alea(...T.t) * e, g: T.g, frein: T.frein, balance: T.balance, plat: T.plat, age: 0, vie: alea(...T.vie) });
    }
    if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(pas); }
  };
  return { lancer, vider() { vivants = []; }, alleger() { leger = .35; if (vivants.length > 30) vivants.length = 30; }, combien: () => vivants.length };
})();
