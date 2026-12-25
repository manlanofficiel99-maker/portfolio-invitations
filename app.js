"use strict";
const racine = document.documentElement;
const C = window.PORTFOLIO, M = C.maquettes, $ = id => document.getElementById(id);
const el = (t, a = {}, ...e) => { const n = document.createElement(t); for (const k in a) k === "class" ? n.className = a[k] : n.setAttribute(k, a[k]); n.append(...e); return n; };
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), partie = (p, a, b) => borne((p - a) / (b - a));
const image = (n, alt = "", vite) => { const i = el("img", { alt, width: 624, height: 1350, decoding: "async", loading: vite ? "eager" : "lazy", draggable: "false" }); i.src = `images/${n}.webp`; return i; };
const intitule = m => m.titre.join(" ");
let prenom = "";
const adresse = m => C.base + m.id + "/" + (prenom ? "?invite=" + encodeURIComponent(prenom) : "");

$("logo").textContent = $("pied-nom").textContent = C.nom;

/* La roue de l'accueil : la carte du haut s'ouvre */
const roue = $("roue"), cartes = [], PAS = 360 / 16;
for (let i = 0; i < 16; i++) {
  const m = M[i % 8], a = el("a", { class: "carton", href: "#" + m.id }, image(m.id + "-0", "", true), image(m.id + "-1", "", true));
  if (i < 8) a.setAttribute("aria-label", "Voir la maquette : " + intitule(m)); else { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
  a.style.transformOrigin = "50% calc(var(--w)*4.05)";
  a.style.top = "calc(var(--w)*-4.05)"; a.style.transform = `rotate(${i * PAS}deg)`;
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { angle = -i * PAS; arret = true; tourner(); } });
  cartes.push(a); roue.append(a);
}
let elan = 0, angle = calme ? 0 : 14, arret = calme, tire = null, visible = true, avant = 0;
const tourner = () => {
  roue.style.transform = `rotate(${angle}deg)`;
  cartes.forEach((c, i) => { const d = ((i * PAS + angle) % 360 + 540) % 360 - 180; c.classList.toggle("ouvert", Math.abs(d) < PAS * .56); });
};
const mesurer = () => $("scene-roue").style.setProperty("--haut", document.querySelector(".accroche").getBoundingClientRect().bottom - $("accueil").getBoundingClientRect().top + 34 + "px");
const boucle = t => { const dt = Math.min(50, t - avant); avant = t; if (visible && !arret && !tire && !menuOuvert()) { angle -= dt * (.006 + elan); elan *= Math.exp(-dt / 420); tourner(); } requestAnimationFrame(boucle); };
const zone = $("scene-roue");
let glisse = false;
zone.addEventListener("pointerdown", e => { if (e.button) return; tire = { x: e.clientX, a: angle }; glisse = false; });
addEventListener("pointermove", e => { if (!tire) return; const d = e.clientX - tire.x; if (Math.abs(d) > 6) glisse = true; if (glisse) { angle = tire.a + d * .09; tourner(); } });
for (const f of ["pointerup", "pointercancel"]) addEventListener(f, () => { tire = null; });
zone.addEventListener("click", e => { if (glisse) { e.preventDefault(); glisse = false; } }, true);
zone.addEventListener("dragstart", e => e.preventDefault());
new IntersectionObserver(r => { visible = r[0].isIntersecting; }).observe($("accueil"));
const etatPause = () => { $("pause").setAttribute("aria-pressed", arret); $("pause").querySelector(".vh").textContent = arret ? "Faire tourner la roue" : "Arrêter la roue"; };
$("pause").addEventListener("click", () => { arret = !arret; etatPause(); });

/* Une façon de s'ouvrir par évènement. p va de 0 (fermé) à 1 (ouvert) */
const cercle = (x, y) => (e, p) => { e.b[0].style.clipPath = `circle(${p * 120}% at ${x}% ${y}%)`; };
const GESTES = {
  enveloppe: { a: 2, b: 1, fait(e, p) { e.a[0].style.clipPath = "inset(0 0 52% 0)"; e.a[1].style.clipPath = "inset(48% 0 0 0)"; e.a[0].style.transform = `translateY(${-p * 52}%)`; e.a[1].style.transform = `translateY(${p * 54}%)`; } },
  bougies: { a: 1, b: 1, dessus: true, fait(e, p) { e.noir.style.opacity = partie(p, 0, .35); cercle(50, 62)(e, partie(p, .42, 1)); } },
  nuages: { a: 2, b: 1, fait(e, p) { e.a[0].style.clipPath = "inset(0 50% 0 0)"; e.a[1].style.clipPath = "inset(0 0 0 50%)"; e.a.forEach((n, i) => { n.style.transform = `translateX(${(i ? 1 : -1) * p * 55}%)`; n.style.opacity = 1 - partie(p, .45, 1); }); } },
  broderie: { a: 1, b: 1, dessus: true, fait(e, p) { e.b[0].style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`; e.trait.style.left = `calc(${p * 100}% - 3px)`; e.trait.style.opacity = p > 0 && p < 1 ? 1 : 0; } },
  vitrail: { a: 1, b: 1, dessus: true, fait: cercle(50, 14) },
  rideau: { a: 1, b: 1, fait(e, p) { e.a[0].style.transform = `translateY(${-p * 101}%)`; } },
  surligneur: { a: 1, b: 8, dessus: true, fait(e, p) { e.b.forEach((n, i) => { n.style.clipPath = `inset(${i * 12.5}% ${100 - partie(p, i * .09, i * .09 + .37) * 100}% ${Math.max(0, 87.3 - i * 12.5)}% 0)`; }); } },
  chaise: { a: 1, b: 1, dessus: true, fait: cercle(50, 40.5) }
};
/* Une façon d'envahir l'écran par évènement. q va de 0 (rien) à 1 (tout l'écran) */
const arrondi = n => n.toFixed(2);
const ENTREES = {
  enveloppe: q => `polygon(0 0,100% 0,100% ${arrondi(q * 170 - 62)}%,50% ${arrondi(q * 170)}%,0 ${arrondi(q * 170 - 62)}%)`,
  bougies: q => `circle(${arrondi(q * 135)}% at 50% 100%)`,
  nuages: q => `inset(0 ${arrondi(50 - q * 50)}% 0 ${arrondi(50 - q * 50)}%)`,
  broderie: q => { const R = Math.hypot(innerWidth, innerHeight) * .72 * q; return "polygon(" + Array.from({ length: 16 }, (_, i) => { const d = (i % 2 ? .77 : 1.02) * R, t = i * Math.PI / 8 + q; return `calc(50% + ${arrondi(Math.cos(t) * d)}px) calc(50% + ${arrondi(Math.sin(t) * d)}px)`; }).join() + ")"; },
  vitrail: q => { const l = q * 80, y = 110 - q * 270, p = []; for (let i = 0; i <= 8; i++) p.push([50 - l * Math.cos(i / 8 * 1.5708), y + 75 * (1 - Math.sin(i / 8 * 1.5708) ** .8)]); const d = p.map(([X, Y]) => [100 - X, Y]).reverse(); return "polygon(" + [[50 - l, 160], ...p, ...d, [50 + l, 160]].map(([X, Y]) => `${arrondi(X)}% ${arrondi(Y)}%`).join() + ")"; },
  rideau: q => `inset(${arrondi(100 - q * 100)}% 0 0 0)`,
  surligneur: q => `polygon(0 0,${arrondi(q * 135)}% 0,${arrondi(q * 135 - 32)}% 100%,0 100%)`,
  chaise: q => `circle(${arrondi(q * 120)}% at 50% 40%)`
};
/* Un texte dont chaque lettre s'élargit à son tour */
const lettres = lignes => {
  const tout = [], n = lignes.map(t => { const s = el("span", { "aria-hidden": "true" }); for (const c of t) { const l = el("i", {}, c); tout.push(l); s.append(l); } return s; });
  return { n, tout };
};
let CRAN = innerWidth < 900 ? 10 : 2;
const elargir = (tout, p) => tout.forEach((l, i) => { const d = i / tout.length * .45, q = partie(p, d, d + .55), w = Math.round((50 + (1 - (1 - q) ** 3) * 100) / CRAN) * CRAN; if (l.w !== w) { l.w = w; l.style.fontVariationSettings = `"wdth" ${w}`; } });
const larg = matchMedia("(min-width:900px) and (min-height:600px)");
const scenes = M.map(m => {
  const g = GESTES[m.geste], e = { m, g, a: [], b: [], noir: el("div", { class: "noir" }), trait: el("div", { class: "trait" }), fixe: false, sens: M.indexOf(m) % 2 ? -1 : 1, arme: true };
  for (let i = 0; i < g.a; i++) e.a.push(image(m.id + "-0"));
  for (let i = 0; i < g.b; i++) e.b.push(image(m.id + "-1", i ? "" : `La page d'invitation, une fois ouverte : ${intitule(m)}`));
  const ecran = el("div", { class: "ecran" }, ...(g.dessus ? [...e.a, e.noir, ...e.b, e.trait] : [...e.b, ...e.a]));
  e.tel = el("div", { class: "tel" }, ecran);
  const mots = lettres(m.titre); e.lettres = mots.tout;
  e.titre = el("h2", { class: "titre" }, el("span", { class: "vh" }, intitule(m)), ...mots.n);
  e.lien = el("a", { class: "btn plein", target: "_blank", rel: "noopener noreferrer" });
  e.essai = el("button", { class: "btn essai", type: "button", "aria-pressed": "false" }, "L'essayer ici");
  e.essai.addEventListener("click", () => {
    e.fixe = !e.fixe;
    if (e.fixe) {
      const f = el("iframe", { title: "Maquette : " + intitule(m), sandbox: "allow-scripts allow-same-origin allow-popups allow-forms", referrerpolicy: "no-referrer" });
      f.src = adresse(m); f.style.transform = `scale(${ecran.clientWidth / 390})`; f.style.height = ecran.clientHeight / (ecran.clientWidth / 390) + "px"; ecran.append(f);
    } else ecran.querySelector("iframe").remove();
    e.essai.textContent = e.fixe ? "Refermer" : "L'essayer ici"; e.essai.setAttribute("aria-pressed", e.fixe); suivre();
  });
  e.sec = el("section", { class: "maquette", id: m.id, "data-sol": m.sol, "data-encre": m.encre, "data-groupe": "maquettes" },
    el("div", { class: "colle" }, el("div", { class: "dire" }, e.titre, el("div", { class: "bas" }, el("p", {}, m.texte), el("div", { class: "actions" }, e.lien, e.essai))), e.tel));
  e.colle = e.sec.firstChild; e.dire = e.colle.firstChild;
  e.sec.addEventListener("focusin", x => { if (!calme && x.target.matches(":focus-visible") && (e.t < .72 || e.t > 1.8)) placer(e.sec); });
  e.sec.style.setProperty("--sol", m.sol); e.sec.style.setProperty("--encre", m.encre); e.sec.style.setProperty("--lignes", m.titre.length);
  $("scenes").append(e.sec);
  return e;
});
addEventListener("resize", () => scenes.forEach(e => { if (e.fixe && !larg.matches) e.essai.click(); }));

/* Trois phrases qui s'ouvrent au défilement */
const phrases = [["Pas d'application", "à installer."], ["Pas de compte", "à créer."], ["Un lien,", "c'est ouvert."]].map(t => {
  const m = lettres(t), n = el("p", { class: "phrase" }, el("span", { class: "vh" }, t.join(" ")), ...m.n);
  $("phrases").append(n); return { n, lettres: m.tout };
});

/* Les huit invitations volent vers le visiteur derrière ces phrases */
const VOL = [[-.8, -1], [.7, 1], [.45, -1], [-.6, 1], [.9, -1], [.25, 1], [-.35, -1], [-.95, 1]];
const envolees = calme ? [] : M.map((m, i) => { const n = el("div", { class: "envolee" }, image(m.id + "-1")); $("phrases").prepend(n); return { n, x: VOL[i][0], y: VOL[i][1], d: i * .34 }; });

/* Un titre, une fois grand ouvert, remplit juste sa place */
const ajuster = () => [...scenes.map(e => [e.titre, e.lettres]), ...phrases.map(f => [f.n, f.lettres])].forEach(([t, ls]) => {
  ls.forEach(l => { l.w = 0; l.style.fontVariationSettings = '"wdth" 150'; });
  const f = parseFloat(getComputedStyle(t).fontSize);
  t.style.setProperty("--em", (Math.max(...[...t.querySelectorAll("span:not(.vh)")].map(s => s.getBoundingClientRect().width / (t.offsetWidth ? t.getBoundingClientRect().width / t.offsetWidth : 1))) / f * 1.02).toFixed(2));
});

const sections = [...document.querySelectorAll("[data-sol]")], liens = [...document.querySelectorAll("nav a")];
const defile = $("arguments"), contient = $("contient"), epingle = matchMedia("(min-width:821px) and (min-height:640px)");
let ici = null, doux = scrollY, souplesse = .16, actif = false, sx = 0, sy = 0, px = 0, py = 0, posBrute = scrollY;
let P = {};
const reperer = () => {
  const y = n => n.getBoundingClientRect().top + scrollY;
  scenes.forEach((e, i) => { e.y = y(e.sec); e.u = e.sec.offsetHeight / (calme ? 1 : i === scenes.length - 1 ? 2.65 : 3.35); });
  sections.forEach(n => { n.haut = y(n); });
  P = { arg: y(defile), argH: defile.offsetHeight, con: y(contient), conH: contient.offsetHeight, form: y($("demande")), bande: Math.max(...phrases.map(f => f.n.offsetHeight)) / 2 + 14, vol: envolees[0]?.n.offsetHeight || 0 };
};
const grands = [document.querySelector("h1"), document.querySelector(".accroche")];
/* Hors de l'écran, une scène est éteinte. Au clavier, elles restent toutes atteignables */
let clavier = false;
addEventListener("keydown", e => { if (e.key === "Tab" && !clavier) { clavier = true; scenes.forEach(s => { s.colle.style.visibility = ""; }); } }, true);
const lisse = t => t * t * (3 - 2 * t);
const dessiner = () => {
  const H = innerHeight;
  for (const e of scenes) {
    const t = e.t = (doux - e.y) / e.u;
    if (calme) { if (!e.pose) { e.pose = true; e.g.fait(e, 1); elargir(e.lettres, 1); } continue; }
    const dedans = t > -.05 && t < 2.5;
    if (!dedans) { if (e.la !== false) { e.la = false; e.colle.style.clipPath = "inset(50%)"; e.colle.style.visibility = clavier ? "" : "hidden"; e.q = -1; e.arme = t < 0; } continue; }
    if (e.la !== true) { e.la = true; e.colle.style.visibility = ""; }
    const q = e.fixe ? 1 : partie(t, 0, .7), p = e.fixe ? 1 : partie(t, .62, 1.5), s = partie(t, 1.65, 2.35), dernier = e === scenes.at(-1);
    if (q !== e.q) { e.q = q; e.colle.style.clipPath = q >= 1 ? "none" : ENTREES[e.m.geste](q * q * .35 + q * .65); }
    if (p !== e.p) { e.p = p; e.g.fait(e, p); elargir(e.lettres, partie(t, .3, 1.4)); }
    const v = lisse(partie(t, .15, 1.15)), sens = e.sens, sort = dernier ? 0 : s;
    e.tel.style.transform = e.fixe ? "none" : `perspective(1500px) translate3d(${arrondi(sort * sens * -60)}px,${arrondi((1 - v) * H * .34 - sort * 40)}px,0) rotateY(${arrondi((1 - v) * sens * 46 + px * 9)}deg) rotateX(${arrondi((1 - v) * 16 - py * 7)}deg) rotateZ(${arrondi((1 - v) * sens * -13)}deg) scale(${arrondi(.78 + v * .22 - sort * .16)})`;
    e.dire.style.transform = larg.matches ? `translate3d(${arrondi((1 - v) * sens * 90 + px * -10)}px,${arrondi(-sort * 70)}px,0)` : "none";
    if (p < .15) e.arme = true;
    if (e.arme && p > .5) { e.arme = false; if (document.visibilityState === "visible") { const b = e.tel.getBoundingClientRect(); EFFETS.lancer(e.m.geste, b.left + b.width / 2, b.top + b.height * .45); } }
  }
  if (!calme) {
    const a = partie(doux, 0, scenes[0].y + scenes[0].u * .7);
    if (a !== P.a) { P.a = a; const z = `scale(${arrondi(1 + a * .35)})`; grands.forEach(n => { n.style.transform = z; }); roue.style.scale = arrondi(1 + a * .35); }
    const f = (doux - P.arg) / (P.argH - H) * 3;
    phrases.forEach((o, i) => { const k = f - i; if (k < -1.2 || k > 1.6) { if (!o.off) { o.off = true; o.n.style.visibility = "hidden"; } return; } o.off = false; o.n.style.visibility = "";
      const fin = i === 2, ap = partie(k, i ? -.12 : -.5, .2), va = fin ? 0 : partie(k, .82, 1.05);
      elargir(o.lettres, partie(k, i ? 0 : -.4, .62)); o.n.style.opacity = arrondi(ap * (1 - va)); o.n.style.transform = `translate3d(0,${arrondi((1 - ap) * 90 - va * 90)}px,0) scale(${arrondi(1 + va * .25)})`; });
    envolees.forEach(o => { const z = (f + .75 - o.d) / 1.15, voir = z > 0 && z < 1 && f > -1 && f < 4; if (o.voir !== voir) { o.voir = voir; o.n.style.visibility = voir ? "visible" : "hidden"; } if (!voir) return;
      const k = .16 / (1.09 - z), L = innerWidth; o.n.style.zIndex = Math.round(z * 90); o.n.style.opacity = arrondi(Math.min(1, z * 6));
      o.n.style.transform = `translate3d(${arrondi(o.x * L * (.2 + .34 * k) + px * -30 * k)}px,${arrondi(o.y * (P.bande + P.vol * k * .53 + H * .1 * k) + py * -12 * k)}px,0) rotate(${arrondi(o.x * (18 - z * 26))}deg) scale(${k.toFixed(3)})`; });
    if (f > 2.45 && !P.fete && f < 3.2) { P.fete = true; EFFETS.lancer("bougies", innerWidth / 2, H * .55); } if (f < 1.8) P.fete = false;
    if (epingle.matches) { const k = Math.min(5, Math.max(0, Math.floor((doux - P.con) / (P.conH - H) * 6))); if (k !== ouvert) montrer(k); }
    const g = lisse(partie(doux, P.form - H * 1.02, P.form - H * .42));
    if (g !== P.g) { P.g = g; $("demande").style.transform = g >= 1 ? "none" : `perspective(1400px) rotateX(${arrondi((1 - g) * -62)}deg) scale(${arrondi(.86 + g * .14)})`; }
  }
};
const entete = () => {
  const y = scrollY + 40, s = scenes.filter(e => !calme ? scrollY >= e.y + e.u * .5 : e.y <= y).pop();
  let n = s ? s.sec : sections[0];
  for (const x of sections) if (!x.classList.contains("maquette") && x.id !== "accueil" && x.haut <= y) n = x;
  if (n === ici) return; ici = n;
  $("tete").style.setProperty("--sol", n.dataset.sol); $("tete").style.setProperty("--encre", n.dataset.encre);
  document.querySelector("meta[name=theme-color]").content = n.dataset.sol;
  liens.forEach(l => { (l.hash === "#" + n.id || (l.dataset.groupe && l.dataset.groupe === n.dataset.groupe)) ? l.setAttribute("aria-current", "location") : l.removeAttribute("aria-current"); });
};
/* Téléphone peu puissant : on garde le spectacle, on allège les détails */
let dernier = 0, moyenne = 16, mesures = 0, allege = false;
const surveiller = t => {
  const d = t - dernier; dernier = t; if (allege || d > 400 || document.visibilityState !== "visible") return;
  moyenne += (d - moyenne) * .06;
  if (++mesures > 45 && moyenne > 36) { allege = true; CRAN = 25; EFFETS.alleger(); racine.classList.add("allege"); }
};
const image1 = t => {
  surveiller(t);
  const d = scrollY - doux; if (Math.abs(d) > innerHeight * 4) doux = scrollY;
  doux = Math.abs(d) < .4 ? scrollY : doux + d * souplesse; if (doux === scrollY) souplesse = .16;
  px += (sx - px) * .09; py += (sy - py) * .09;
  dessiner();
  actif = doux !== scrollY || Math.abs(sx - px) + Math.abs(sy - py) > .004;
  if (actif) requestAnimationFrame(image1); else { px = sx; py = sy; }
};
const demander = () => { if (!actif) { actif = true; dernier = performance.now(); requestAnimationFrame(image1); } };
const suivre = () => { entete(); if (calme) { doux = scrollY; dessiner(); } else demander(); };
addEventListener("scroll", () => { elan = Math.max(-.05, Math.min(.05, elan + (scrollY - posBrute) * .00016)); posBrute = scrollY; suivre(); }, { passive: true });
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !calme) addEventListener("pointermove", e => { sx = e.clientX / innerWidth * 2 - 1; sy = e.clientY / innerHeight * 2 - 1; demander(); }, { passive: true });
let largeur = innerWidth;
addEventListener("resize", () => { mesurer(); if (innerWidth !== largeur) { largeur = innerWidth; ajuster(); scenes.forEach(e => { e.p = e.q = -1; }); } reperer(); suivre(); });

/* Les liens du site : la couleur d'arrivée couvre l'écran, puis la suite s'ouvre toute seule */
const placer = cible => {
  reperer();
  const e = scenes.find(s => s.sec === cible), rac = document.documentElement;
  const y = e ? (calme ? e.y : e.y + e.u * 1.54) : cible.id === "accueil" ? 0 : cible.getBoundingClientRect().top + scrollY + (cible.id === "arguments" ? innerHeight * .2 : 0);
  rac.style.scrollBehavior = "auto"; scrollTo(0, y); rac.style.scrollBehavior = "";
  if (e && !calme) { doux = e.y + e.u * .66; e.arme = true; souplesse = .045; } else doux = scrollY;
  posBrute = scrollY; suivre();
};
let voyage = false;
document.addEventListener("click", ev => {
  const a = ev.target.closest('a[href^="#"]'); if (!a || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  const cible = document.getElementById(a.hash.slice(1)); if (!cible || cible.id === "contenu") return;
  ev.preventDefault(); if (voyage) return;
  const finir = () => { placer(cible); history.pushState(null, "", a.hash); cible.tabIndex = -1; cible.focus({ preventScroll: true }); };
  if (calme) return finir();
  voyage = true; EFFETS.vider();
  const c = $("couvre"), b = a.getBoundingClientRect(), X = ev.clientX || b.left + b.width / 2, Y = ev.clientY || b.top + b.height / 2;
  c.style.background = cible.dataset.sol; c.style.visibility = "visible";
  const aller = c.animate([{ clipPath: `circle(0px at ${X}px ${Y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${X}px ${Y}px)` }], { duration: 620, easing: "cubic-bezier(.7,0,.3,1)", fill: "both" });
  let fait = false;
  const suite = () => { if (fait) return; fait = true; finir(); const r = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "both" }); const ranger = () => { aller.cancel(); r.cancel(); c.style.visibility = ""; voyage = false; }; r.onfinish = ranger; setTimeout(ranger, 700); };
  aller.onfinish = suite; setTimeout(suite, 900);
});
addEventListener("hashchange", () => { const c = location.hash && document.getElementById(location.hash.slice(1)); if (c && c.dataset.sol && !voyage) placer(c); });

/* Le prénom de l'invité */
const nommer = () => {
  prenom = $("nom").value.trim();
  const n = prenom || $("nom").placeholder || "…";
  $("nom").style.setProperty("--n", Math.max(10, ($("nom").value || $("nom").placeholder).length));
  $("bulle-texte").textContent = `Bonjour ${n}, voici ton invitation à notre mariage :`;
  const lien = C.base + "mariage/?invite=" + encodeURIComponent(n);
  $("bulle-lien").textContent = lien; $("voir-nom").href = lien; $("voir-nom").textContent = "Ouvrir pour " + n; $("copie").textContent = "";
  scenes.forEach(e => { e.lien.href = adresse(e.m); e.lien.textContent = prenom ? "Ouvrir pour " + prenom : "Ouvrir l'invitation"; e.lien.setAttribute("aria-label", `${e.lien.textContent} : ${intitule(e.m)} (nouvel onglet)`); });
};
$("nom").addEventListener("input", nommer);
const demo = async () => {
  const c = $("nom"), Z = t => new Promise(f => setTimeout(f, t)), stop = () => c.value || $("prenom").contains(document.activeElement) && document.activeElement !== $("prenom");
  for (const mot of ["Oncle Moussa", "Mariam", "Tante Fati"]) {
    while (c.placeholder && !stop()) { c.placeholder = c.placeholder.slice(0, -1); await Z(38); }
    for (let i = 1; i <= mot.length && !stop(); i++) { c.placeholder = mot.slice(0, i); nommer(); await Z(85); }
    if (stop()) break;
    $("bulle").animate([{ transform: "scale(.9) rotate(-1.5deg)" }, { transform: "scale(1.03) rotate(.6deg)" }, { transform: "none" }], { duration: 480, easing: "ease-out" });
    await Z(1300);
  }
  c.placeholder = "Tante Fati"; nommer();
};
$("copier").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("bulle-lien").textContent); $("copie").textContent = "Lien copié."; }
  catch { $("copie").textContent = "La copie n'a pas marché. Sélectionnez le lien pour le copier."; }
});

/* Ce que contient chaque page */
const F = [
  ["Le compte à rebours", "Les jours, les heures et les minutes avant la fête.", "anniversaire-1"],
  ["Le programme", "Chaque étape a son heure, son lieu et le numéro de la personne qui accueille.", "f-inauguration"],
  ["La réponse", "L'invité dit s'il vient, et à combien. Les réponses se rangent dans une liste à part.", "f-anniversaire"],
  ["L'itinéraire", "Un bouton ouvre le chemin dans Google Maps.", "f-bapteme"],
  ["Le cadeau", "Les numéros Orange Money et Moov Money se copient d'un geste.", "f-bapteme-musulman"],
  ["L'album", "Après la fête, la même adresse peut montrer les photos.", "f-diplome"]
];
const lignes = F.map(([t, d, i], k) => {
  const b = el("button", { type: "button", "aria-controls": "d" + k }, t), v = el("div", { class: "detail", id: "d" + k }, el("p", {}, d), el("div", { class: "vue" }, image(i)));
  b.addEventListener("click", () => { if (!calme && epingle.matches) scrollTo({ top: P.con + (P.conH - innerHeight) * (k + .5) / 6 }); else { montrer(k); reperer(); } });
  $("fonctions").append(el("li", {}, el("h3", {}, b), v));
  return { b, v };
});
let ouvert = 0;
const montrer = k => { ouvert = k; lignes.forEach((l, i) => { l.b.setAttribute("aria-expanded", i === k); l.v.hidden = i !== k; }); };
montrer(0);

/* La demande */
[...M.map(intitule), "Autre évènement"].forEach(t => $("evenement").append(el("option", { value: t }, t)));
$("demande").addEventListener("submit", e => {
  e.preventDefault();
  const d = $("date").value.trim();
  const t = `Bonjour, je voudrais une page d'invitation.\nÉvènement : ${$("evenement").value}` + (d ? `\nDate : ${d}` : "");
  if (!calme) { const b = e.submitter?.getBoundingClientRect(); if (b) EFFETS.lancer("enveloppe", b.left + b.width / 2, b.top); }
  open(`https://wa.me/${C.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t)}`, "_blank", "noopener,noreferrer");
});

/* Pied de page et menu */
M.forEach((m, i) => $(i < 4 ? "pied-1" : "pied-2").append(el("li", {}, el("a", { href: "#" + m.id }, intitule(m)))));
const menu = $("menu");
function menuOuvert() { return menu.classList.contains("ouvert"); }
const basculer = o => { menu.classList.toggle("ouvert", o); $("burger").setAttribute("aria-expanded", o); if (o) $("fermer").focus(); };
$("burger").addEventListener("click", () => basculer(true));
$("fermer").addEventListener("click", () => { basculer(false); $("burger").focus(); });
menu.addEventListener("click", e => { if (e.target.closest("a")) basculer(false); });
document.addEventListener("click", e => { if (menuOuvert() && !menu.contains(e.target) && !$("burger").contains(e.target)) basculer(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menuOuvert()) { basculer(false); $("burger").focus(); } });

nommer(); etatPause(); mesurer(); tourner(); ajuster(); reperer(); suivre();
document.fonts.ready.then(() => { mesurer(); ajuster(); scenes.forEach(e => { e.p = e.q = -1; }); reperer(); suivre(); });
addEventListener("load", () => { reperer(); suivre(); });

/* L'enveloppe du début, puis la roue arrive en tournant */
const partir = () => {
  if (racine.classList.contains("fini")) return; racine.classList.add("parti", "fini");
  if (calme) return;
  avant = performance.now(); requestAnimationFrame(boucle);
  if (!location.hash) { elan = .26; $("roue").animate([{ top: "calc(var(--w)*6.4)" }, {}], { duration: 1500, easing: "cubic-bezier(.16,1.1,.3,1)" }); }
};
if (racine.classList.contains("parti")) partir();
else { const t = setTimeout(partir, 900); for (const f of ["pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(f, () => { clearTimeout(t); partir(); }, { once: true, passive: true }); }

/* Les titres et les blocs qui arrivent à l'écran */
const oeil = new IntersectionObserver(r => r.forEach(x => { if (x.isIntersecting) { x.target.classList.add("vu"); oeil.unobserve(x.target); if (x.target.id === "nom" && !calme) demo(); } }), { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll(".prenom h2,.contient h2,.commander h2,.commander li,#nom").forEach(n => oeil.observe(n));
if (location.hash) { const c = document.getElementById(location.hash.slice(1)); if (c && c.dataset.sol) addEventListener("load", () => setTimeout(() => placer(c), 60)); }
