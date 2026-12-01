/* Fond animé de la page d'accueil : la scène de l'appli « Neige d'accueil » (neige.js, compilée depuis le Kotlin
   de l'appli Android) dessinée derrière la page, avec un petit panneau de réglages. Les réglages restent dans
   le navigateur (localStorage). Rien n'est envoyé nulle part. */
(function () {
  "use strict";
  var mod = window["fond-neige"];
  if (!mod || !document.createElement("canvas").getContext) return;
  var FondNeige = mod.fr.neigedebureau.android.FondNeige;

  // ------------------------------------------------------------ réglages
  var CLE = "fondNeige.v1";
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAUT = {
    on: !calme,       // fond animé (sinon le fond fixe de la page)
    theme: 0,         // 0 automatique (selon le mois), 1 hiver, 2 automne, 3 été, 4 printemps
    density: 1,       // 0 léger, 1 normal, 2 fort
    elves: 4,         // 0 à 6
    size: 1,          // taille des lutins : 0 petite, 1 moyenne, 2 grande
    stage: 0,         // hauteur de la scène des lutins en % (0 = selon l'écran)
    scenery: true,    // décor de saison dessiné (sinon ciel de nuit simple)
    shelves: true,    // la neige se pose sur les cadres de la page, les lutins y sautent
    decor: false,     // fenêtres, guirlandes et toboggans autour des cadres
    events: true, bottomSnow: true, tree: true, sleep: true, demo: false,
    fps: 24
  };
  var R = {};
  function charger() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { s = {}; }
    for (var k in DEFAUT) R[k] = (k in s && typeof s[k] === typeof DEFAUT[k]) ? s[k] : DEFAUT[k];
  }
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(R)); } catch (e) {} }
  charger();

  // ------------------------------------------------------------ canvas
  var cv = document.createElement("canvas");
  cv.id = "fond-neige"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block";
  document.body.insertBefore(cv, document.body.firstChild);
  var scene = new FondNeige(cv);
  var W = 0, H = 0;
  // netteté : la densité de pixels de l'écran (2 au plus) ; si les images coûtent trop cher, on repasse à 1
  var nette = Math.min(window.devicePixelRatio || 1, 2);

  function uMax() { return [1.4, 2, 2.8][R.size] || 2; }
  function stagePct() {
    if (R.stage > 0) return R.stage;
    // téléphone : en bas, au-dessus de la neige du bas ; grand écran : dans le ciel, sur les côtés de la page
    return innerWidth < 760 ? 88 : 24;
  }
  function appliquer() {
    scene.configure(R.theme, R.density, R.elves, stagePct(), R.events, R.bottomSnow, R.sleep, R.tree, R.scenery,
      R.decor && R.shelves, R.demo, false);
  }
  function taille() {
    var w = innerWidth, h = innerHeight;
    if (w === W && h === H) return false;
    W = w; H = h;
    scene.resize(w, h, nette, uMax());
    appliquer();
    return true;
  }

  // ------------------------------------------------------------ cadres de la page où la neige se pose
  var defile = 0, minuteur = 0;
  function cadres() {
    if (!R.shelves) { scene.setShelves([], 0); return; }
    var r = [];
    var els = document.querySelectorAll(".px:not(.fn-panneau)");
    for (var i = 0; i < els.length; i++) {
      var b = els[i].getBoundingClientRect();
      if (b.width < 60 || b.bottom < 0 || b.top > H || b.top < 8) continue;
      r.push(Math.max(0, b.left), b.top, Math.min(W, b.right), Math.min(H, b.bottom));
    }
    scene.setShelves(r, 2.5);
  }
  function surDefilement() {
    if (!R.shelves) return;
    scene.hideShelves(true);
    clearTimeout(minuteur);
    minuteur = setTimeout(function () { cadres(); scene.hideShelves(false); }, 220);
  }
  addEventListener("scroll", surDefilement, { passive: true });
  addEventListener("resize", function () { if (taille()) cadres(); });

  // ------------------------------------------------------------ toucher : clic sur le fond, pas sur un lien ou un cadre
  document.addEventListener("pointerdown", function (e) {
    if (!R.on || e.button > 0) return;
    if (e.target.closest && e.target.closest("a,button,input,select,label,.px,.fn-panneau,.fn-bouton")) return;
    scene.tap(e.clientX, e.clientY);
  });

  // ------------------------------------------------------------ boucle
  var dernier = 0, attente = 0, actif = false;
  function boucle(ts) {
    if (!R.on) { actif = false; return; }
    requestAnimationFrame(boucle);
    var dt = dernier ? (ts - dernier) / 1000 : 0;
    attente += dt; dernier = ts;
    if (attente < 1 / R.fps - 0.004) return;
    var pas = Math.min(attente, 0.1); attente = 0;
    var t0 = performance.now();
    try { scene.frame(pas); } catch (err) { console.error("fond neige :", err); R.on = false; montrer(); return; }
    mesure(performance.now() - t0);
  }
  var cumul = 0, n = 0;
  function mesure(ms) {
    if (nette <= 1) return;
    cumul += ms; n++;
    if (n < 48) return;
    if (cumul / n > 20) { nette = 1; W = 0; taille(); cadres(); }
    cumul = 0; n = 0;
  }
  function montrer() {
    cv.style.display = R.on ? "block" : "none";
    document.documentElement.classList.toggle("fn-anime", R.on);
    if (R.on && !actif) { actif = true; dernier = 0; requestAnimationFrame(boucle); }
  }

  // ------------------------------------------------------------ panneau de réglages
  var css = document.createElement("style");
  css.textContent = [
    ".fn-bouton{position:fixed;right:16px;bottom:16px;z-index:20;width:52px;height:52px;padding:0;border:0;cursor:pointer;",
    " background:var(--panel2);color:var(--snow);font:26px/1 var(--font);",
    " box-shadow:0 -3px 0 0 var(--line),0 3px 0 0 var(--line),-3px 0 0 0 var(--line),3px 0 0 0 var(--line),6px 6px 0 0 rgba(0,0,0,.45)}",
    ".fn-bouton:hover{background:#22355a}.fn-bouton:focus-visible{outline:3px solid var(--snow);outline-offset:5px}",
    ".fn-panneau{position:fixed;right:16px;bottom:84px;z-index:21;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - 110px);",
    " overflow:auto;padding:14px 16px 16px;font-size:18px}",
    ".fn-panneau[hidden]{display:none}",
    ".fn-panneau h2{font-size:24px;margin:0 0 10px}",
    ".fn-ligne{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:7px 0}",
    ".fn-ligne span{color:var(--fg)}.fn-ligne small{color:var(--muted);font-size:15px}",
    ".fn-panneau select,.fn-panneau input[type=range]{font:inherit;font-size:17px;color:var(--fg);background:var(--panel2);border:0;",
    " padding:3px 6px;box-shadow:0 -2px 0 0 var(--line),0 2px 0 0 var(--line),-2px 0 0 0 var(--line),2px 0 0 0 var(--line)}",
    ".fn-panneau input[type=range]{width:140px;padding:0;accent-color:var(--accent)}",
    ".fn-panneau input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent)}",
    ".fn-sep{height:3px;background:var(--line);margin:12px 0 10px}",
    ".fn-evts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}",
    ".fn-evts button,.fn-bas button{font:inherit;font-size:16px;color:var(--fg);background:var(--panel2);border:0;padding:5px 6px;cursor:pointer;",
    " box-shadow:0 -2px 0 0 var(--line),0 2px 0 0 var(--line),-2px 0 0 0 var(--line),2px 0 0 0 var(--line)}",
    ".fn-evts button:hover,.fn-bas button:hover{background:#22355a}",
    ".fn-bas{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px}",
    ".fn-panneau :focus-visible{outline:2px solid var(--snow);outline-offset:3px}",
    /* quand le fond anime la page, le fond fixe de la page s'efface derrière */
    ".fn-anime body{background-image:none}",
    /* titres posés directement sur le décor : une ombre pour rester lisibles sur les ciels clairs (été, printemps) */
    ".fn-anime h2,.fn-anime footer{text-shadow:2px 2px 0 rgba(0,0,0,.6),0 0 8px rgba(0,0,0,.45)}"
  ].join("\n");
  document.head.appendChild(css);

  var bouton = document.createElement("button");
  bouton.type = "button"; bouton.className = "fn-bouton";
  bouton.title = "Réglages du fond neige"; bouton.setAttribute("aria-label", "Réglages du fond neige");
  bouton.setAttribute("aria-expanded", "false"); bouton.setAttribute("aria-controls", "fn-panneau");
  bouton.textContent = "❄";
  var p = document.createElement("div");
  p.id = "fn-panneau"; p.className = "px fn-panneau"; p.hidden = true;
  p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Réglages du fond neige");

  function ligne(lib, champ, aide) {
    var l = document.createElement("label"); l.className = "fn-ligne";
    var s = document.createElement("span"); s.textContent = lib;
    if (aide) { var sm = document.createElement("small"); sm.textContent = " " + aide; s.appendChild(sm); }
    l.appendChild(s); l.appendChild(champ); return l;
  }
  function choix(cle, options, apres) {
    var s = document.createElement("select");
    options.forEach(function (o, i) { var op = document.createElement("option"); op.value = i; op.textContent = o; s.appendChild(op); });
    s.value = R[cle];
    s.addEventListener("change", function () { R[cle] = +s.value; garder(); (apres || appliquer)(); });
    return s;
  }
  function interrupteur(cle, apres) {
    var c = document.createElement("input"); c.type = "checkbox"; c.checked = R[cle];
    c.addEventListener("change", function () { R[cle] = c.checked; garder(); (apres || appliquer)(); });
    return c;
  }
  function curseur(cle, min, max, apres) {
    var c = document.createElement("input"); c.type = "range"; c.min = min; c.max = max; c.value = R[cle];
    c.addEventListener("input", function () { R[cle] = +c.value; garder(); (apres || appliquer)(); });
    return c;
  }
  function sep() { var d = document.createElement("div"); d.className = "fn-sep"; return d; }
  function refaire() { W = 0; taille(); cadres(); }

  function construire() {
    p.textContent = "";
    var h = document.createElement("h2"); h.textContent = "Fond neige"; p.appendChild(h);
    p.appendChild(ligne("Fond animé", interrupteur("on", function () { montrer(); if (R.on) refaire(); })));
    p.appendChild(ligne("Saison", choix("theme", ["Automatique", "Hiver", "Automne", "Été", "Printemps"])));
    p.appendChild(ligne("Flocons", choix("density", ["Légers", "Normaux", "Beaucoup"])));
    var nb = document.createElement("small");
    var cl = curseur("elves", 0, 6, function () { nb.textContent = R.elves; appliquer(); });
    var lr = ligne("Lutins", cl); nb.textContent = R.elves; lr.firstChild.appendChild(document.createTextNode(" ")); lr.firstChild.appendChild(nb);
    p.appendChild(lr);
    p.appendChild(ligne("Taille des lutins", choix("size", ["Petits", "Moyens", "Grands"], refaire)));
    var auto = R.stage === 0;
    var hs = curseur("stage", 10, 92, appliquer); if (auto) hs.value = stagePct();
    hs.addEventListener("input", function () { ca.checked = false; });
    var ca = document.createElement("input"); ca.type = "checkbox"; ca.checked = auto;
    ca.addEventListener("change", function () { R.stage = ca.checked ? 0 : +hs.value; hs.value = stagePct(); garder(); appliquer(); });
    p.appendChild(ligne("Hauteur de la scène", hs));
    p.appendChild(ligne("Hauteur automatique", ca));
    p.appendChild(sep());
    p.appendChild(ligne("Décor de saison", interrupteur("scenery"), "(sinon ciel de nuit)"));
    p.appendChild(ligne("Neige sur les cadres", interrupteur("shelves", function () { appliquer(); cadres(); })));
    p.appendChild(ligne("Guirlandes des cadres", interrupteur("decor")));
    p.appendChild(ligne("Sapin", interrupteur("tree")));
    p.appendChild(ligne("Neige en bas", interrupteur("bottomSnow")));
    p.appendChild(ligne("Événements", interrupteur("events"), "(père Noël, yeti…)"));
    p.appendChild(ligne("Dodo la nuit", interrupteur("sleep"), "(22 h – 7 h 30)"));
    p.appendChild(ligne("Mode démo", interrupteur("demo"), "(4× plus vite)"));
    p.appendChild(ligne("Images par seconde", choix("fpsIdx", ["15", "24", "30"], function () { R.fps = [15, 24, 30][R.fpsIdx]; garder(); })));
    p.appendChild(sep());
    var t = document.createElement("div"); t.textContent = "Déclencher maintenant"; p.appendChild(t);
    var ev = document.createElement("div"); ev.className = "fn-evts";
    [["Père Noël", 0], ["Étoile filante", 1], ["Rafale", 2], ["Tempête", 3], ["Ciel en fête", 4], ["Visiteur", 5],
     ["Feu de camp", 7], ["Bonnet envolé", 8]].forEach(function (e) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = e[0];
      b.addEventListener("click", function () { if (!R.on) { R.on = true; garder(); construire(); montrer(); refaire(); } scene.trigger(e[1]); });
      ev.appendChild(b);
    });
    p.appendChild(ev);
    var bas = document.createElement("div"); bas.className = "fn-bas";
    var info = document.createElement("small"); info.className = "muted";
    info.innerHTML = 'Le fond de l\'appli <a href="neige-d-accueil/">Neige d\'accueil</a>';
    var raz = document.createElement("button"); raz.type = "button"; raz.textContent = "Réglages d'origine";
    raz.addEventListener("click", function () { R = {}; for (var k in DEFAUT) R[k] = DEFAUT[k]; R.fpsIdx = 1; garder(); construire(); montrer(); refaire(); });
    bas.appendChild(info); bas.appendChild(raz); p.appendChild(bas);
  }
  R.fpsIdx = [15, 24, 30].indexOf(R.fps); if (R.fpsIdx < 0) { R.fpsIdx = 1; R.fps = 24; }
  construire();

  function ouvrir(o) {
    p.hidden = !o; bouton.setAttribute("aria-expanded", o ? "true" : "false");
    if (o) { var f = p.querySelector("input,select,button"); if (f) f.focus(); }
  }
  bouton.addEventListener("click", function () { ouvrir(p.hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !p.hidden) { ouvrir(false); bouton.focus(); } });
  document.addEventListener("pointerdown", function (e) { if (!p.hidden && !p.contains(e.target) && e.target !== bouton) ouvrir(false); });
  document.body.appendChild(p); document.body.appendChild(bouton);

  // ------------------------------------------------------------ départ
  taille();
  montrer();
  // les cadres une fois la police chargée (la mise en page bouge un peu)
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(cadres, 50); });

  // pour les captures et les essais
  window.fondNeige = { scene: scene, reglages: R, cadres: cadres };
})();
