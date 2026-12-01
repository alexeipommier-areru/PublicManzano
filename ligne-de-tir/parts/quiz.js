/* Quiz biathlon - autonome, vanilla JS. window.QuizGame.mount(container, {onEnd}) */
(function () {
  'use strict';

  var QUESTION_COUNT = 10, TIME_MS = 15000, COINS_PER = 15, COINS_BONUS = 50;

  // q(thème, difficulté 1-3, question, bonne réponse, [3 fausses], explication)
  function q(t, d, text, a, w, e) { return { t: t, d: d, q: text, a: a, w: w, e: e }; }
  var R = 'Règles', H = 'Histoire', G = 'Géographie', C = 'Culture', M = 'Matériel';

  var BANK = [
    // ---- Règles et formats
    q(R,1,"Combien de cibles faut-il viser à chaque séance de tir ?","5",["3","4","6"],"Chaque séance de tir comporte 5 cibles, avec 5 balles dans le chargeur."),
    q(R,1,"Quelles sont les deux positions de tir en biathlon ?","Couché et debout",["Couché et à genoux","Debout et assis","À genoux et debout"],"Le biathlète tire soit couché, soit debout, selon l'ordre propre à chaque épreuve."),
    q(R,1,"Quelle est la longueur du tour de pénalité (sprint, poursuite, mass start, relais) ?","150 m",["100 m","200 m","250 m"],"Chaque cible manquée oblige à parcourir une boucle de pénalité de 150 m."),
    q(R,2,"À l'individuel, quelle est la sanction pour chaque cible manquée ?","Une minute ajoutée au temps",["Un tour de pénalité de 150 m","Trente secondes ajoutées au temps","Un tir de rattrapage"],"L'individuel est la seule épreuve classique où l'on ajoute une minute par cible manquée."),
    q(R,2,"Quelle est la distance entre le pas de tir et les cibles ?","50 m",["10 m","25 m","100 m"],"Les cibles sont placées à 50 m du tireur."),
    q(R,3,"Quel est le diamètre de la cible en position couchée ?","45 mm",["25 mm","65 mm","115 mm"],"En position couchée, la zone à toucher ne mesure que 45 mm de diamètre."),
    q(R,3,"Quel est le diamètre de la cible en position debout ?","115 mm",["45 mm","85 mm","150 mm"],"La zone de la cible debout mesure 115 mm de diamètre, plus grande car la position est moins stable."),
    q(R,2,"Quelles sont les distances du sprint (hommes / femmes) ?","10 km / 7,5 km",["7,5 km / 10 km","12,5 km / 10 km","15 km / 12,5 km"],"Le sprint se court sur 10 km chez les hommes et 7,5 km chez les femmes."),
    q(R,2,"Quelles sont les distances de l'individuel (hommes / femmes) ?","20 km / 15 km",["15 km / 12,5 km","10 km / 7,5 km","25 km / 20 km"],"L'individuel est la plus longue épreuve : 20 km pour les hommes, 15 km pour les femmes."),
    q(R,3,"Quelles sont les distances de la poursuite (hommes / femmes) ?","12,5 km / 10 km",["10 km / 7,5 km","15 km / 12,5 km","20 km / 15 km"],"La poursuite se dispute sur 12,5 km chez les hommes et 10 km chez les femmes."),
    q(R,3,"Quelles sont les distances de la mass start (hommes / femmes) ?","15 km / 12,5 km",["12,5 km / 10 km","20 km / 15 km","10 km / 7,5 km"],"La mass start se court sur 15 km chez les hommes et 12,5 km chez les femmes."),
    q(R,2,"Combien de biathlètes prennent le départ d'une mass start ?","30",["20","40","60"],"La mass start réunit 30 participants, tous partis en même temps."),
    q(R,1,"Que signifie « mass start » en français ?","Départ groupé",["Départ décalé","Course par équipe","Contre-la-montre"],"Tous les concurrents s'élancent ensemble sur la même ligne de départ."),
    q(R,2,"Comment sont fixés les écarts de départ de la poursuite ?","Selon les écarts d'arrivée du sprint",["Par tirage au sort","Selon l'âge des athlètes","Selon le nombre de victoires"],"Le premier du sprint part en tête, les autres partent avec leur retard du sprint."),
    q(R,3,"Combien de biathlètes se qualifient pour la poursuite à l'issue du sprint (Coupe du monde) ?","60",["30","40","80"],"Les 60 premiers du sprint sont qualifiés pour la poursuite."),
    q(R,3,"À quel intervalle partent les concurrents d'un sprint ?","Toutes les 30 secondes",["Toutes les 10 secondes","Toutes les minutes","Tous en même temps"],"Au sprint, les départs sont donnés individuellement toutes les 30 secondes."),
    q(R,2,"Combien de cibles faut-il viser au total sur un sprint ?","10",["5","15","20"],"Le sprint comporte deux tirs de 5 cibles, un couché puis un debout."),
    q(R,2,"Combien de cibles faut-il viser au total à l'individuel ?","20",["10","15","25"],"L'individuel comporte quatre tirs de 5 cibles : couché, debout, couché, debout."),
    q(R,3,"Dans quel ordre se déroulent les tirs de la poursuite ?","Couché, couché, debout, debout",["Debout, debout, couché, couché","Couché, debout, couché, debout","Debout, couché, debout, couché"],"En poursuite (comme en mass start), on tire deux fois couché puis deux fois debout."),
    q(R,1,"Combien d'athlètes composent une équipe de relais classique ?","4",["2","3","5"],"Un relais réunit quatre relayeurs, chacun effectuant deux tirs."),
    q(R,2,"Comment est composé le relais mixte ?","2 femmes et 2 hommes",["4 femmes","3 hommes et 1 femme","1 femme et 1 homme"],"Le relais mixte aligne deux femmes et deux hommes."),
    q(R,3,"Combien de balles de réserve un relayeur peut-il utiliser à chaque tir ?","3",["1","2","5"],"Ces 3 balles se chargent une à une à la main ; au-delà, il faut courir un tour de pénalité."),
    q(R,2,"Comment se fait le passage de relais ?","Par un contact dans la zone d'échange",["Par un tir à deux","En se donnant la carabine","Par un signal sonore"],"Le relayeur suivant est lancé par un contact avec son coéquipier dans la zone d'échange."),
    q(R,3,"Quelle est la distance d'un relais masculin classique ?","4 × 7,5 km",["4 × 5 km","4 × 10 km","3 × 10 km"],"Chaque relayeur masculin parcourt 7,5 km, soit 30 km pour l'équipe."),
    q(R,3,"Comment est composé le relais mixte simple (single mixed) ?","1 femme et 1 homme",["2 femmes et 2 hommes","2 hommes","3 relayeurs mixtes"],"Le relais mixte simple oppose des duos formés d'une femme et d'un homme."),
    q(R,1,"Que voit-on sur une cible touchée ?","Elle devient blanche",["Elle devient verte","Elle devient rouge","Elle reste noire"],"Les cibles manquées restent noires, les cibles touchées deviennent blanches."),
    q(R,1,"Où le biathlète porte-t-il sa carabine pendant la course ?","Sur le dos",["À la main","Sur le ski","Un assistant la porte"],"La carabine est portée sur le dos tout au long de la course."),
    q(R,2,"Quelle technique de ski est utilisée en biathlon ?","La technique libre (pas de patineur)",["Uniquement le classique","Le télémark","Le ski alpin"],"Les biathlètes skient en technique libre, avec le pas de patineur."),
    q(R,1,"En quoi consiste le biathlon ?","Ski de fond et tir à la carabine",["Ski alpin et tir à l'arc","Ski de fond et saut à ski","Course à pied et tir au pistolet"],"Le biathlon associe l'effort du ski de fond à la précision du tir."),

    // ---- Matériel et vocabulaire
    q(M,2,"Quel calibre utilisent les carabines de biathlon ?",".22 LR (5,6 mm)",["7,62 mm","9 mm",".30-06"],"Il s'agit d'une arme de petit calibre, le .22 Long Rifle de 5,6 mm."),
    q(M,1,"Avec quelle arme tire un biathlète ?","Une carabine",["Un pistolet","Un arc","Un fusil de chasse"],"Les biathlètes utilisent une carabine à petit calibre."),
    q(M,2,"Comment se recharge une carabine de biathlon ?","À la main, par un mouvement de culasse",["Automatiquement à chaque tir","Par un assistant","Par un moteur électrique"],"L'arme fonctionne en coup par coup avec une action manuelle."),
    q(M,2,"À quoi servent les drapeaux placés près du pas de tir ?","À lire la force et la direction du vent",["À signaler les tours de pénalité","À indiquer le classement","À marquer la zone d'échange"],"Le vent dévie les balles : les drapeaux aident les tireurs à corriger leur visée."),
    q(M,2,"Que désigne le « fartage » ?","La préparation de la semelle des skis avec du fart",["L'entretien de la carabine","L'échauffement avant la course","Le chronométrage"],"Le fart est choisi selon la neige et la température pour améliorer la glisse."),
    q(M,1,"Comment appelle-t-on l'emplacement où les biathlètes tirent ?","Le pas de tir",["La zone d'échange","Le sas","Le podium"],"Le pas de tir (ou stand de tir) est l'aire où se déroulent les séances de tir."),

    // ---- Histoire
    q(H,1,"Que signifie le mot « biathlon » ?","Deux épreuves",["Deux tours","Deux armes","Deux équipes"],"Il vient du grec : « bi » (deux) et « athlon » (épreuve)."),
    q(H,1,"Quelle est l'origine du biathlon ?","La chasse et les patrouilles militaires nordiques",["Une fête de village alpine","Les courses de traîneaux","Les anciens tournois de chevalerie"],"Skier et chasser étaient vitaux en Scandinavie, et les armées nordiques ont ensuite organisé des patrouilles à ski."),
    q(H,2,"En quelle année le biathlon est-il apparu aux Jeux olympiques d'hiver (hommes) ?","1960",["1948","1972","1992"],"Le biathlon masculin est olympique depuis 1960, à Squaw Valley."),
    q(H,2,"En quelle année les femmes ont-elles pu participer au biathlon olympique ?","1992",["1980","1972","2002"],"Les premières épreuves féminines ont eu lieu aux Jeux d'Albertville en 1992."),
    q(H,3,"Où se sont déroulées les épreuves de biathlon des Jeux d'Albertville 1992 ?","Aux Saisies",["À Chamonix","À La Clusaz","À Courchevel"],"Les épreuves de ski de fond et de biathlon ont eu lieu aux Saisies, en Savoie."),
    q(H,3,"Quelle épreuve proche du biathlon a été présentée aux Jeux de Chamonix en 1924 ?","La patrouille militaire",["La course de traîneaux","Le tir à l'arc sur skis","Le combiné nordique"],"La patrouille militaire, ancêtre du biathlon, était au programme de Chamonix 1924."),
    q(H,3,"Quelle était la seule épreuve de biathlon aux Jeux de 1960 ?","Le 20 km individuel",["Le sprint","La poursuite","Le relais"],"En 1960, seul le 20 km individuel figurait au programme."),
    q(H,3,"En quelle année le relais est-il entré au programme olympique ?","1968",["1960","1976","1992"],"Le relais 4 × 7,5 km a fait ses débuts olympiques à Grenoble en 1968."),
    q(H,2,"Dans quel pays se sont tenus les Jeux de 1960, les premiers avec du biathlon ?","Aux États-Unis",["En Norvège","En Italie","En Suisse"],"Les Jeux d'hiver de 1960 ont eu lieu à Squaw Valley, en Californie."),
    q(H,2,"Dans quelle station ont eu lieu les épreuves de biathlon des Jeux de 2026 ?","Antholz-Anterselva",["Oberhof","Hochfilzen","Östersund"],"Les épreuves de biathlon de Milan-Cortina 2026 se sont tenues à Anterselva, dans le Tyrol du Sud."),

    // ---- Institutions et trophées
    q(H,1,"Que signifie IBU ?","International Biathlon Union",["Institut Belge d'Utilisation","International Bow Union","Instance du Biathlon Unifié"],"L'IBU, ou Union internationale de biathlon, organise la Coupe du monde."),
    q(H,1,"De quelle couleur est le dossard du leader du classement général ?","Jaune",["Rouge","Vert","Bleu"],"Le leader du classement général de la Coupe du monde porte le dossard jaune."),
    q(H,1,"Quel trophée récompense le vainqueur du classement général de la Coupe du monde ?","Le globe de cristal",["La carabine d'or","L'étoile polaire","Le bâton d'argent"],"Le globe de cristal est la récompense suprême de la Coupe du monde IBU."),
    q(H,2,"Que récompensent les « petits globes de cristal » ?","Le meilleur de chaque discipline",["Le meilleur tireur couché","Le plus jeune athlète","La meilleure nation"],"Un petit globe est décerné au vainqueur du classement de chaque discipline (sprint, poursuite, etc.)."),

    // ---- Géographie
    q(G,1,"Dans quel pays se trouve la station d'Oberhof ?","En Allemagne",["En Autriche","En Suède","En Finlande"],"Oberhof est une grande étape de la Coupe du monde, en Thuringe."),
    q(G,2,"Dans quel pays se trouve Östersund ?","En Suède",["En Norvège","En Finlande","En Russie"],"Östersund, en Suède, accueille régulièrement des étapes de Coupe du monde."),
    q(G,2,"Dans quel pays se trouve Hochfilzen ?","En Autriche",["En Suisse","En Italie","En Allemagne"],"Hochfilzen est une station du Tyrol autrichien."),
    q(G,2,"Dans quel pays se trouve Antholz-Anterselva ?","En Italie",["En Autriche","En Suisse","En Slovénie"],"Antholz-Anterselva est située dans le Tyrol du Sud, en Italie."),
    q(G,1,"Quelle étape de la Coupe du monde se déroule en France ?","Le Grand-Bornand",["Oberhof","Ruhpolding","Kontiolahti"],"Le Grand-Bornand, en Haute-Savoie, accueille régulièrement une étape."),
    q(G,2,"Dans quel pays se trouve Kontiolahti ?","En Finlande",["En Suède","En Norvège","En Estonie"],"Kontiolahti est située en Carélie du Nord, en Finlande."),
    q(G,3,"Dans quel pays se trouve Nové Město na Moravě ?","En Tchéquie",["En Slovaquie","En Pologne","En Slovénie"],"Cette ville tchèque accueille régulièrement une étape de la Coupe du monde."),
    q(G,3,"Dans quelle région d'Allemagne se trouve Ruhpolding ?","En Bavière",["En Thuringe","En Saxe","En Rhénanie"],"Ruhpolding est une étape classique, au pied des Alpes bavaroises."),
    q(G,2,"Dans quelle ville se trouve la colline de Holmenkollen ?","Oslo",["Bergen","Trondheim","Stockholm"],"Holmenkollen, célèbre pour le ski nordique, domine Oslo, en Norvège."),
    q(G,3,"Dans quel pays se trouve le plateau de Pokljuka ?","En Slovénie",["En Croatie","En Autriche","En Slovaquie"],"Pokljuka, dans les Alpes juliennes, est un site de biathlon slovène."),

    // ---- Culture
    q(C,1,"Quelle est la nationalité du biathlète Martin Fourcade ?","Française",["Norvégienne","Allemande","Suédoise"],"Martin Fourcade est l'un des plus grands champions français du biathlon."),
    q(C,2,"Quelle est la nationalité de Quentin Fillon Maillet ?","Française",["Norvégienne","Italienne","Autrichienne"],"Quentin Fillon Maillet est un biathlète français, multiple médaillé olympique."),
    q(C,3,"Combien de titres olympiques le Norvégien Ole Einar Bjørndalen a-t-il remportés ?","8",["4","6","13"],"Bjørndalen a remporté 8 titres olympiques, ce qui fait de lui une légende du biathlon."),
    q(C,3,"Quelle est la nationalité de Darya Domracheva, triple championne olympique à Sotchi en 2014 ?","Biélorusse",["Russe","Ukrainienne","Polonaise"],"Darya Domracheva a remporté trois titres à Sotchi pour la Biélorussie."),
    q(C,2,"Quelle est la nationalité de Magdalena Neuner, double championne olympique en 2010 ?","Allemande",["Autrichienne","Suédoise","Norvégienne"],"Magdalena Neuner est une championne allemande, titrée aux Jeux de Vancouver."),
    q(C,3,"Quelle est la nationalité de Kaisa Mäkäräinen, plusieurs fois lauréate du globe de cristal ?","Finlandaise",["Suédoise","Estonienne","Norvégienne"],"Kaisa Mäkäräinen est une biathlète finlandaise, habituée du haut du classement général."),
    q(C,2,"Quelle est la nationalité de Johannes Thingnes Bø ?","Norvégienne",["Suédoise","Danoise","Finlandaise"],"Johannes Thingnes Bø est un des champions norvégiens qui ont marqué le biathlon moderne."),
    q(C,2,"Dans quel pays se sont tenus les Jeux d'hiver de 2018, avec du biathlon ?","En Corée du Sud",["Au Japon","En Chine","En Russie"],"Les Jeux de Pyeongchang 2018 ont eu lieu en Corée du Sud.")
  ];

  var CSS = [
    '.qz-root{box-sizing:border-box;width:100%;max-width:560px;margin:0 auto;padding:16px;color:#eaf0f8;font-family:"Chakra Petch",system-ui,sans-serif;font-size:16px;line-height:1.4;overflow-wrap:anywhere}',
    '.qz-root *{box-sizing:border-box}',
    '.qz-panel{background:#16223a;border:1px solid #263756;border-radius:10px;padding:20px;max-width:100%}',
    '.qz-title{font-family:"Pixelify Sans",ui-monospace,monospace;color:#ffd23f;margin:0 0 12px;font-weight:600;line-height:1.15}',
    'h2.qz-title{font-size:26px}',
    '.qz-muted{color:#8b9cb8}',
    '.qz-center{text-align:center}',
    '.qz-btn{font:inherit;font-weight:700;cursor:pointer;border-radius:8px;border:1px solid #263756;background:#0c1320;color:#eaf0f8;padding:12px 18px;min-height:44px}',
    '.qz-btn:hover{border-color:#ffd23f}',
    '.qz-btn:focus-visible,.qz-choice:focus-visible{outline:2px solid #ffd23f;outline-offset:2px}',
    '.qz-btn-primary{background:#ffd23f;color:#0c1320;border-color:#ffd23f}',
    '.qz-btn-primary:hover{filter:brightness(1.08)}',
    '.qz-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;margin-bottom:8px}',
    '.qz-dots{display:flex;gap:4px;margin-bottom:10px}',
    '.qz-dot{flex:1;height:6px;border-radius:3px;background:#263756}',
    '.qz-dot.qz-ok{background:#5fd39a}.qz-dot.qz-ko{background:#ff7a6b}.qz-dot.qz-cur{background:#ffd23f}',
    '.qz-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}',
    '.qz-chip{font-size:12px;border:1px solid #263756;border-radius:999px;padding:2px 10px;color:#8b9cb8}',
    '.qz-timer{height:8px;background:#0c1320;border:1px solid #263756;border-radius:4px;overflow:hidden;margin-bottom:14px}',
    '.qz-timer-bar{height:100%;width:100%;background:#ffd23f;transform-origin:left center;transform:scaleX(1)}',
    '.qz-timer-bar.qz-low{background:#ff7a6b}',
    '.qz-question{font-size:19px;font-weight:600;line-height:1.35;margin:0 0 16px}',
    '.qz-choices{display:grid;gap:10px;margin:0;padding:0;list-style:none}',
    '.qz-choice{width:100%;display:flex;align-items:center;gap:12px;text-align:left;font:inherit;color:#eaf0f8;background:#0c1320;border:1px solid #263756;border-radius:8px;padding:12px;min-height:48px;cursor:pointer}',
    '.qz-choice:hover:not(:disabled){border-color:#ffd23f}',
    '.qz-choice:disabled{cursor:default}',
    '.qz-key{flex:none;width:26px;height:26px;border-radius:6px;border:1px solid #263756;display:inline-flex;align-items:center;justify-content:center;font-family:"Pixelify Sans",ui-monospace,monospace;color:#ffd23f;font-size:14px}',
    '.qz-choice.qz-right{border-color:#5fd39a;background:rgba(95,211,154,.16)}',
    '.qz-choice.qz-wrong{border-color:#ff7a6b;background:rgba(255,122,107,.16)}',
    '.qz-choice.qz-dim{opacity:.55}',
    '.qz-feedback{min-height:0;margin-top:14px;font-size:15px}',
    '.qz-feedback strong{display:block;margin-bottom:2px}',
    '.qz-feedback .qz-good{color:#5fd39a}.qz-feedback .qz-bad{color:#ff7a6b}',
    '.qz-actions{margin-top:14px;display:flex;justify-content:flex-end}',
    '.qz-hint{margin-top:12px;font-size:12px;color:#8b9cb8;text-align:center}',
    '.qz-score{font-family:"Pixelify Sans",ui-monospace,monospace;font-size:56px;color:#ffd23f;line-height:1;margin:8px 0}',
    '.qz-coins{font-size:20px;margin:6px 0 16px}',
    '@media (max-width:420px){.qz-root{padding:12px}.qz-panel{padding:14px}h2.qz-title{font-size:22px}.qz-question{font-size:17px}}',
    '@media (prefers-reduced-motion:reduce){.qz-root *{transition:none!important;animation:none!important}}'
  ].join('\n');

  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var DIFF = ['', 'Facile', 'Moyen', 'Difficile'];

  function mount(container, opts) {
    opts = opts || {};
    var root = el('div', 'qz-root');
    var style = el('style'); style.textContent = CSS;
    container.innerHTML = '';
    container.appendChild(style);
    container.appendChild(root);

    var destroyed = false, timerId = null;
    var game = null; // {qs, i, correct, results[], answered, deadline, cur}

    function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

    function showStart() {
      stopTimer(); game = null; root.innerHTML = '';
      var p = el('div', 'qz-panel qz-center');
      p.appendChild(el('h2', 'qz-title', 'Quiz Biathlon'));
      p.appendChild(el('p', 'qz-muted', QUESTION_COUNT + ' questions, 15 secondes par question. Règles, histoire, géographie et culture du biathlon.'));
      p.appendChild(el('p', '', 'Gagne 15 pièces par bonne réponse, et 50 de bonus pour un sans-faute !'));
      var b = el('button', 'qz-btn qz-btn-primary', 'Commencer'); b.type = 'button';
      b.addEventListener('click', startGame);
      p.appendChild(b);
      p.appendChild(el('div', 'qz-hint', 'Clavier : touches 1 à 4 pour répondre, Entrée pour continuer'));
      root.appendChild(p);
      focusSoon(b);
    }

    function focusSoon(n) { try { n.focus({ preventScroll: true }); } catch (e) {} }

    function startGame() {
      game = { qs: shuffle(BANK).slice(0, QUESTION_COUNT), i: 0, correct: 0, results: [], answered: false, ended: false };
      showQuestion();
    }

    function showQuestion() {
      stopTimer();
      var g = game, item = g.qs[g.i];
      g.answered = false;
      var choices = shuffle([item.a].concat(item.w)).map(function (t) { return { t: t, ok: t === item.a }; });
      g.cur = { item: item, choices: choices };
      root.innerHTML = '';
      var p = el('div', 'qz-panel');

      var top = el('div', 'qz-top');
      top.appendChild(el('span', 'qz-muted', 'Question ' + (g.i + 1) + ' / ' + QUESTION_COUNT));
      top.appendChild(el('span', '', 'Score : ' + g.correct));
      p.appendChild(top);

      var dots = el('div', 'qz-dots');
      for (var k = 0; k < QUESTION_COUNT; k++) {
        var c = 'qz-dot';
        if (k < g.results.length) c += g.results[k] ? ' qz-ok' : ' qz-ko'; else if (k === g.i) c += ' qz-cur';
        dots.appendChild(el('span', c));
      }
      p.appendChild(dots);

      var chips = el('div', 'qz-chips');
      chips.appendChild(el('span', 'qz-chip', item.t));
      chips.appendChild(el('span', 'qz-chip', DIFF[item.d]));
      p.appendChild(chips);

      var tm = el('div', 'qz-timer');
      tm.setAttribute('role', 'progressbar');
      tm.setAttribute('aria-label', 'Temps restant');
      tm.setAttribute('aria-valuemin', '0'); tm.setAttribute('aria-valuemax', '15'); tm.setAttribute('aria-valuenow', '15');
      var bar = el('div', 'qz-timer-bar'); tm.appendChild(bar); p.appendChild(tm);

      p.appendChild(el('h3', 'qz-question', item.q));

      var ul = el('ul', 'qz-choices');
      var btns = choices.map(function (ch, idx) {
        var li = el('li');
        var b = el('button', 'qz-choice'); b.type = 'button';
        b.appendChild(el('span', 'qz-key', String(idx + 1)));
        b.appendChild(el('span', '', ch.t));
        b.addEventListener('click', function () { answer(idx); });
        li.appendChild(b); ul.appendChild(li);
        return b;
      });
      p.appendChild(ul);

      var fb = el('div', 'qz-feedback'); fb.setAttribute('aria-live', 'polite'); p.appendChild(fb);
      var act = el('div', 'qz-actions');
      var next = el('button', 'qz-btn qz-btn-primary', g.i === QUESTION_COUNT - 1 ? 'Voir le résultat' : 'Suivante');
      next.type = 'button'; next.style.display = 'none';
      next.addEventListener('click', nextQuestion);
      act.appendChild(next); p.appendChild(act);
      p.appendChild(el('div', 'qz-hint', 'Touches 1 à 4 pour répondre · Entrée pour continuer'));
      root.appendChild(p);

      g.ui = { btns: btns, fb: fb, next: next, bar: bar, tm: tm };
      g.deadline = performance.now() + TIME_MS;
      timerId = setInterval(tick, 100);
      tick();
    }

    function tick() {
      var g = game; if (!g || g.answered) return;
      var left = g.deadline - performance.now();
      if (left <= 0) { answer(-1); return; }
      g.ui.bar.style.transform = 'scaleX(' + (left / TIME_MS).toFixed(3) + ')';
      g.ui.tm.setAttribute('aria-valuenow', String(Math.ceil(left / 1000)));
      if (left < 5000) g.ui.bar.classList.add('qz-low');
    }

    function answer(idx) {
      var g = game; if (!g || g.answered) return;
      g.answered = true; stopTimer();
      var ch = g.cur.choices, ui = g.ui, ok = idx >= 0 && ch[idx].ok;
      if (idx < 0) ui.bar.style.transform = 'scaleX(0)';
      if (ok) g.correct++;
      g.results.push(ok);
      ui.btns.forEach(function (b, k) {
        b.disabled = true;
        if (ch[k].ok) b.classList.add('qz-right');
        else if (k === idx) b.classList.add('qz-wrong');
        else b.classList.add('qz-dim');
      });
      ui.fb.innerHTML = '';
      var head = el('strong', ok ? 'qz-good' : 'qz-bad', ok ? 'Bonne réponse !' : (idx < 0 ? 'Temps écoulé !' : 'Raté !'));
      ui.fb.appendChild(head);
      ui.fb.appendChild(el('span', '', g.cur.item.e));
      ui.next.style.display = '';
      focusSoon(ui.next);
    }

    function nextQuestion() {
      var g = game; if (!g || !g.answered) return;
      g.i++;
      if (g.i >= QUESTION_COUNT) showResult(); else showQuestion();
    }

    function showResult() {
      stopTimer();
      var g = game, n = g.correct;
      var coins = n * COINS_PER + (n === QUESTION_COUNT ? COINS_BONUS : 0);
      root.innerHTML = '';
      var p = el('div', 'qz-panel qz-center');
      p.appendChild(el('h2', 'qz-title', 'Résultat'));
      p.appendChild(el('div', 'qz-score', n + ' / ' + QUESTION_COUNT));
      var msg = n === 10 ? 'Sans-faute, cible parfaite !' : n >= 8 ? 'Excellent tir !' : n >= 5 ? 'Pas mal, continue à t’entraîner.' : 'Retourne au pas de tir !';
      p.appendChild(el('p', 'qz-muted', msg));
      p.appendChild(el('div', 'qz-coins', '+' + coins + ' pièces' + (n === QUESTION_COUNT ? ' (dont 50 de bonus)' : '')));
      var b = el('button', 'qz-btn qz-btn-primary', 'Rejouer'); b.type = 'button';
      b.addEventListener('click', startGame);
      p.appendChild(b);
      root.appendChild(p);
      focusSoon(b);
      if (!g.ended) {
        g.ended = true;
        if (typeof opts.onEnd === 'function') {
          try { opts.onEnd({ correct: n, total: QUESTION_COUNT, coins: coins }); } catch (e) { setTimeout(function () { throw e; }); }
        }
      }
    }

    function onKey(e) {
      if (destroyed || !document.body.contains(root) || e.ctrlKey || e.metaKey || e.altKey) return;
      var g = game;
      if (g && !g.answered && g.ui && /^[1-4]$/.test(e.key)) {
        e.preventDefault(); answer(parseInt(e.key, 10) - 1);
      } else if (e.key === 'Enter') {
        if (e.target && e.target.closest && e.target.closest('button') && root.contains(e.target)) return; // le clic natif s'en charge
        if (!g) { e.preventDefault(); startGame(); }
        else if (g.answered) { e.preventDefault(); nextQuestion(); }
      }
    }
    document.addEventListener('keydown', onKey);

    showStart();

    return {
      destroy: function () {
        destroyed = true; stopTimer();
        document.removeEventListener('keydown', onKey);
        container.innerHTML = '';
      }
    };
  }

  window.QuizGame = { mount: mount, _bank: BANK };
})();
