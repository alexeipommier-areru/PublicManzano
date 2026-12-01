/* Module 8 — La sécurité (guide : Marie) */
(function () {
'use strict';
const D2R = Math.PI / 180;

const CSS = `
.securite-plan{display:block;width:100%;max-width:340px;height:auto;margin:0 auto;touch-action:manipulation}
.securite-plan .hull{fill:var(--card);stroke:var(--ink);stroke-width:2.5}
.securite-plan .cabin{fill:var(--sea-deep);stroke:var(--ink);stroke-width:2}
.securite-plan .cock{fill:var(--sea);stroke:var(--ink);stroke-width:1.5}
.securite-plan .mastc{fill:var(--ink)}
.securite-plan .boom{stroke:var(--ink-soft);stroke-width:4;stroke-linecap:round}
.securite-plan .rail{stroke:var(--ink);stroke-width:3;fill:none;stroke-linecap:round}
.securite-plan .life{stroke:var(--accent);stroke-width:2.5;stroke-dasharray:7 5;fill:none}
.securite-plan .wheel{stroke:var(--ink);stroke-width:2;fill:none}
.securite-plan .lbl{font-family:var(--f-display);font-weight:700;font-size:14px;letter-spacing:.12em;fill:var(--ink-soft);text-anchor:middle}
.securite-plan .lbl.bb{fill:var(--babord)} .securite-plan .lbl.tb{fill:var(--tribord-ink)}
.securite-hot{cursor:pointer;outline:none}
.securite-hot circle{fill:var(--card);stroke:var(--ink);stroke-width:2.5}
.securite-hot.int circle{stroke-dasharray:4 3}
.securite-hot text{fill:var(--ink);font-family:var(--f-mono);font-size:14px;font-weight:700;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.securite-hot:hover circle{fill:var(--sea)}
.securite-hot:focus-visible circle{stroke:var(--accent);stroke-width:4.5}
.securite-hot.sel circle{fill:var(--accent);stroke:var(--accent)} .securite-hot.sel text{fill:var(--accent-ink)}
.securite-hot.ok circle{fill:var(--tribord);stroke:var(--tribord)} .securite-hot.ok text{fill:var(--card)}
.securite-hot.ko circle{fill:var(--babord);stroke:var(--babord)} .securite-hot.ko text{fill:var(--card)}
.securite-fiche{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:12px 14px;min-height:150px}
.securite-fiche h3{font-size:1.35rem;text-transform:uppercase;margin-bottom:4px}
.securite-fiche ul{margin:6px 0 0;padding-left:20px}
.securite-fiche li{margin:3px 0}
.securite-fiche .lieu{color:var(--ink-soft)}
.securite-target{font-family:var(--f-display);font-size:1.35rem;font-weight:700}
.securite-target b{color:var(--accent)}
.securite-msg{padding:10px 14px;border-radius:var(--radius);background:var(--sea);border-left:5px solid var(--ink);max-width:70ch}
.securite-msg.ok{border-color:var(--tribord)} .securite-msg.ko{border-color:var(--babord)}
.securite-chips{display:flex;flex-wrap:wrap;gap:6px}
.securite-chips .chip{min-height:44px}
.securite-og{display:flex;flex-direction:column;gap:12px}
.securite-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
.securite-card{text-align:left;border:2px solid var(--line);background:var(--card);border-radius:var(--radius);padding:10px 14px;min-height:48px;cursor:pointer;font:inherit;color:inherit}
.securite-card:hover:not([disabled]){border-color:var(--ink)}
.securite-card.bad{border-color:var(--babord);animation:securite-shake .35s}
.securite-card[disabled]{opacity:.35;cursor:default}
@keyframes securite-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.securite-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.securite-steps li{border-left:5px solid var(--tribord);background:var(--card);padding:8px 12px;border-radius:0 var(--radius) var(--radius) 0;border-top:1px solid var(--line);border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
.securite-steps li b.n{font-family:var(--f-mono);color:var(--tribord-ink);margin-right:6px}
.securite-steps li small{display:block;color:var(--ink-soft);font-size:.92rem;line-height:1.4;margin-top:2px}
.securite-radio .securite-card,.securite-radio .securite-steps li{font-family:var(--f-mono);font-size:.92rem}
.securite-radio .securite-steps li small{font-family:var(--f-body)}
.securite-radio .securite-steps li{border-left-color:var(--accent)} .securite-radio .securite-steps li b.n{color:var(--accent)}
.securite-trio{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.securite-sig{border:1px solid var(--line);border-top:8px solid var(--ink);border-radius:var(--radius);padding:10px 12px;background:var(--card)}
.securite-sig h3{font-size:1.5rem;text-transform:uppercase}
.securite-sig.m{border-top-color:var(--babord)} .securite-sig.p{border-top-color:var(--buoy-yellow)} .securite-sig.s{border-top-color:var(--c-bruno)}
.securite-sig p{margin-top:4px;font-size:.95rem}
.securite-sig .say-it{font-family:var(--f-mono);font-size:.85rem;color:var(--ink-soft)}
.securite-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.securite-pick .btn{border-radius:var(--radius);white-space:normal;min-height:48px}
@media(max-width:480px){.securite-pick{grid-template-columns:1fr}}
.securite-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.securite-nums div{background:var(--ink);color:var(--paper);border-radius:var(--radius);padding:10px 12px}
.securite-nums b{display:block;font-family:var(--f-mono);font-size:1.6rem;font-weight:500;line-height:1.1}
.securite-nums span{font-size:.9rem;opacity:.9}
.securite-ans{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.securite-ans .btn{border-radius:var(--radius);white-space:normal;text-align:left;min-height:56px}
@media(max-width:520px){.securite-ans{grid-template-columns:1fr}}
.securite-meta{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-family:var(--f-mono);font-size:.85rem;color:var(--ink-soft)}
.securite-sit{font-weight:600}
.securite-check{display:flex;flex-direction:column;gap:8px}
.securite-check label{display:flex;gap:12px;align-items:flex-start;min-height:48px;padding:10px 14px;border:1px solid var(--line);border-radius:var(--radius);background:var(--card);cursor:pointer}
.securite-check input{width:24px;height:24px;flex:none;accent-color:var(--accent);margin-top:1px}
.securite-check label.on{border-color:var(--tribord);background:color-mix(in srgb,var(--tribord) 10%,var(--card))}
.securite-check b{display:block}
.securite-check small{color:var(--ink-soft);font-size:.93rem;line-height:1.35;display:block}
.securite-bar{height:8px;background:var(--sea);border-radius:4px;overflow:hidden}
.securite-bar i{display:block;height:100%;background:var(--tribord);transition:width .3s}
`;

const WIND_NAMES = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'];
const windName = d => WIND_NAMES[Math.round(((d % 360) + 360) % 360 / 45) % 8];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Matériel de sécurité (section 1) ---------- */
const ITEMS = [
  { id: 'gilet', nom: 'Brassière (gilet de sauvetage)', x: 106, y: 405,
    ou: 'Dans le coffre de cockpit bâbord : un gilet à la taille de chacun.',
    pts: ['On le <b>porte</b> : un gilet rangé dans un coffre ne sauve personne.',
          'Il est <b>réglé</b> : sangles serrées et <b>sous-cutale</b> (la sangle qui passe entre les jambes) bouclée, sinon il remonte sur le visage dans l\'eau.',
          'Gonflable : on vérifie la cartouche de gaz et le témoin avant de partir.'] },
  { id: 'harnais', nom: 'Harnais et longe', x: 194, y: 405,
    ou: 'Dans le coffre de cockpit tribord.',
    pts: ['La longe se clipse sur le harnais, l\'autre bout sur un point solide : on s\'attache <b>avant</b> de quitter le cockpit.',
          'Une longe courte : on veut rester à bord, pas être traîné le long de la coque.',
          'On se déplace de ligne de vie en ligne de vie, sans jamais se détacher.'] },
  { id: 'ligne', nom: 'Lignes de vie', x: 224, y: 232,
    ou: 'Sur le pont, de chaque côté, de l\'avant jusqu\'au cockpit.',
    pts: ['Des sangles (ou câbles) tendues sur les passavants : on y accroche sa longe pour aller à l\'avant.',
          'On ne s\'accroche pas aux <b>filières</b> (le garde-corps) : elles ne sont pas faites pour retenir une personne.',
          'On passe du côté au vent, la main sur le bateau : « une main pour soi, une main pour le bateau ».'] },
  { id: 'bouee', nom: 'Bouée fer à cheval + feu à retournement', x: 208, y: 487,
    ou: 'Sur le balcon arrière, à portée du barreur : c\'est la jaune de la photo.',
    pts: ['Elle se détache et se lance d\'un seul geste, vers la personne.',
          'Le <b>feu à retournement</b> s\'allume tout seul une fois à l\'eau : il montre où est la personne, surtout la nuit.',
          'On la jette tout de suite après le cri : elle soutient la personne et marque l\'endroit.'] },
  { id: 'vhff', nom: 'VHF fixe', x: 178, y: 300, int: true,
    ou: 'À l\'intérieur, à la table à cartes.',
    pts: ['En navigation, on garde la <b>veille sur le canal 16</b>.',
          'Le bouton rouge « DISTRESS » (ASN) : appui prolongé (quelques secondes) = alerte de détresse avec la position, si le GPS est relié.',
          'Antenne en haut du mât : la portée est de l\'ordre de 20 à 30 milles.'] },
  { id: 'vhfp', nom: 'VHF portable', x: 114, y: 447,
    ou: 'Au poste de barre, dans son sac étanche.',
    pts: ['Batterie chargée avant de sortir, et on sait où elle est.',
          'Portée plus courte que la fixe (antenne basse, quelques milles).',
          'Elle suit l\'équipage si on doit quitter le bateau : dans le radeau, c\'est elle qui appelle.'] },
  { id: 'fusees', nom: 'Fusées et feux à main', x: 194, y: 365,
    ou: 'Dans le cockpit, dans un sac étanche près de la descente.',
    pts: ['Fusées à parachute rouges, feux à main rouges : on les utilise seulement en <b>détresse</b>, pour être vu de loin.',
          'Elles ont une <b>date limite</b> : on la vérifie avant la saison.',
          'On les tient sous le vent, bras tendu, loin des voiles et de la tête.'] },
  { id: 'extincteur', nom: 'Extincteurs', x: 122, y: 300, int: true,
    ou: 'Au pied de la descente et près du moteur.',
    pts: ['Un près de la descente (on y accède sans traverser le feu), un près du moteur.',
          'On vise la <b>base</b> des flammes, pas la fumée.',
          'Le manomètre doit être dans le vert, la date de contrôle valide.'] },
  { id: 'couverture', nom: 'Couverture de survie', x: 122, y: 250, int: true,
    ou: 'Dans le sac de survie, près de la descente.',
    pts: ['Contre le froid et l\'hypothermie : une personne mouillée refroidit très vite, même en été.',
          'Après une récupération : on la sort du vent, on enlève si possible les vêtements mouillés et on l\'enveloppe.',
          'Elle prend peu de place : une dans le sac de survie, une dans le radeau.'] },
  { id: 'trousse', nom: 'Trousse de secours', x: 178, y: 250, int: true,
    ou: 'Dans le carré, dans un coffre marqué d\'une croix verte.',
    pts: ['Compresses, pansements, désinfectant, bandes, ciseaux : tout le monde sait où elle est.',
          'On la complète avec les médicaments personnels de l\'équipage (et le médicament contre le mal de mer).',
          'En cas de doute sur une blessure, on appelle le <b>196</b> : le CROSS peut te mettre en relation avec un médecin.'] },
  { id: 'radeau', nom: 'Radeau de survie', x: 150, y: 160,
    ou: 'Sur le rouf, dans son conteneur, sur un support facile à larguer.',
    pts: ['Dernier recours : on n\'y monte que lorsque BiWi coule. Tant que BiWi flotte, il est le meilleur radeau (plus grand, plus visible).',
          'Sa bosse reste amarrée au bateau : on tire dessus fort pour le gonfler.',
          'On emporte la VHF portable, des fusées et de l\'eau.'] },
  { id: 'lampe', nom: 'Lampe étanche', x: 106, y: 365,
    ou: 'Dans une poche du cockpit, près de la descente.',
    pts: ['Étanche, avec des piles de rechange. La frontale laisse les mains libres.',
          'La nuit, elle sert à lire la carte et à se signaler.',
          'Une lumière rouge garde les yeux habitués à l\'obscurité.'] }
];

/* ---------- Homme à la mer (section 2) ---------- */
const MOB_STEPS = [
  { id: 'cri', label: 'Crier « Un homme à la mer ! »',
    why: 'Tout l\'équipage doit savoir, tout de suite. Sans cri, personne ne regarde et personne n\'agit.',
    now: 'Avant toute chose, il faut alerter tout le monde : on crie.' },
  { id: 'bras', label: 'Désigner Thibaut du bras, sans le quitter des yeux',
    why: 'Une tête dans les vagues est minuscule et disparaît vite. Une personne ne fait que ça : bras tendu, yeux fixés sur lui, jusqu\'à la fin.',
    now: 'Maintenant, il faut que quelqu\'un garde Thibaut en vue : on le désigne du bras.' },
  { id: 'bouee', label: 'Lancer la bouée fer à cheval et le feu',
    why: 'Elle flotte, elle le soutient, et elle te montre où il est. À 6 nœuds, BiWi s\'éloigne de 3 mètres chaque seconde : il faut la lancer vite.',
    now: 'Thibaut a besoin d\'un flotteur, et l\'équipage d\'un repère : on lance la bouée et le feu.' },
  { id: 'mob', label: 'Appuyer sur MOB du GPS',
    why: 'Une seule pression : le GPS mémorise la position exacte de la chute et indique cap et distance pour y retourner, même si tu perds la bouée de vue.',
    now: 'Pendant qu\'une personne le montre, une autre enregistre la position : bouton MOB.' },
  { id: 'manoeuvre', label: 'Manœuvrer pour revenir (quick-stop)',
    why: 'Tout est en place : on revient. Le plus tôt possible, avec une manœuvre simple qu\'on a déjà répétée.',
    now: 'Le repérage et la bouée sont faits : c\'est le moment de manœuvrer pour revenir.' },
  { id: 'mayday', label: 'Appeler MAYDAY sur le canal 16 si on ne le récupère pas rapidement',
    why: 'Si la personne est perdue de vue ou si la récupération traîne, on lance MAYDAY sur le canal 16 : le CROSS déclenche les secours pendant qu\'on continue les recherches.',
    now: 'On y pense, mais on essaie d\'abord de revenir : MAYDAY si la récupération échoue ou traîne.' }
];
const MOB_TRAPS = [
  { id: 'saute', label: 'Sauter à l\'eau pour l\'aider',
    why: 'Non : cela fait deux personnes à l\'eau, et plus personne à bord pour barrer. On reste à bord, on lance la bouée.' },
  { id: 'attend', label: 'Attendre de voir s\'il nage',
    why: 'Surtout pas : à 6 nœuds BiWi s\'éloigne de 3 mètres par seconde, et l\'eau de la Manche est froide. Chaque seconde compte : on agit.' }
];

/* ---------- Message MAYDAY (section 3) ---------- */
const RADIO_STEPS = [
  { id: 'a', label: 'MAYDAY, MAYDAY, MAYDAY',
    why: 'On commence par le mot de détresse, trois fois : tous les bateaux à l\'écoute comprennent que c\'est grave.',
    now: 'D\'abord, on dit au monde entier que c\'est une détresse.' },
  { id: 'b', label: 'Ici voilier BiWi, BiWi, BiWi',
    why: 'Ensuite qui parle, trois fois : si le message est mal entendu, le nom reste compris.',
    now: 'Il faut dire qui appelle, après le mot de détresse.' },
  { id: 'c', label: 'MAYDAY BiWi',
    why: 'On rappelle le mot de détresse et le nom du bateau, une seule fois, pour introduire le message.',
    now: 'Avant les détails, on rappelle une fois « MAYDAY » et le nom du bateau.' },
  { id: 'd', label: 'Position : 6 milles dans le nord-ouest de l\'entrée du Havre',
    why: 'La position en premier : si la liaison coupe, les secours savent déjà où chercher.',
    now: 'La position est l\'information la plus importante : elle passe en premier.' },
  { id: 'e', label: 'Nous prenons l\'eau, le bateau coule',
    why: 'La nature de la détresse, en une phrase claire : on ne raconte pas l\'histoire.',
    now: 'Maintenant, la nature de la détresse en une phrase.' },
  { id: 'f', label: 'Demandons assistance immédiate',
    why: 'On dit ce dont on a besoin : ici de l\'aide tout de suite.',
    now: 'Il reste à dire l\'aide dont on a besoin.' },
  { id: 'g', label: '5 personnes à bord',
    why: 'Le nombre de personnes à bord permet aux secours de savoir combien chercher et d\'envoyer les moyens adaptés.',
    now: 'Les secours doivent savoir combien de personnes sont à bord.' },
  { id: 'h', label: 'Voilier blanc de 12 mètres, gilets mis, radeau prêt',
    why: 'Les autres informations utiles : description du bateau, gilets, radeau. Peu de mots, que du concret.',
    now: 'Les autres informations utiles viennent après les chiffres essentiels.' },
  { id: 'i', label: 'À vous',
    why: 'On rend la main : on lâche le bouton « émission » et on écoute la réponse du CROSS.',
    now: 'On finit en rendant la parole, puis on attend la réponse.' }
];
const RADIO_TRAPS = [
  { id: 'x', label: 'Bonjour, désolé de déranger, on a un petit souci…',
    why: 'Pas de politesse ni de détour : en détresse, on va droit au but, avec les mots du message.' }
];

/* ---------- Situations VHF ---------- */
const VHF_Q = [
  { q: 'BiWi prend l\'eau, la pompe ne suit plus et l\'eau monte dans le carré. Le skipper prépare le radeau.', a: 'mayday',
    why: 'Le bateau coule : danger grave et imminent pour les personnes, c\'est un <b>MAYDAY</b>.' },
  { q: 'Martin s\'est coupé la main avec un winch. Ça saigne, mais il est conscient, le bateau est stable et vous pouvez rentrer, avec un avis médical.', a: 'panpan',
    why: 'Un blessé, mais aucun danger immédiat pour le bateau : c\'est une urgence, un <b>PAN PAN</b>. Si son état empire, on passe en MAYDAY.' },
  { q: 'Tu croises un conteneur à demi immergé qui dérive dans le chenal. Personne n\'est en danger, mais d\'autres bateaux pourraient le heurter.', a: 'securite',
    why: 'Information utile à la navigation, sans personne en danger : <b>SÉCURITÉ</b> (prononcé « sécurité » trois fois).' },
  { q: 'Panne de moteur et plus un souffle de vent, à 8 milles de la côte. Le courant te pousse lentement, rien en vue de dangereux. Tu demandes un remorquage.', a: 'panpan',
    why: 'Avarie sans danger grave immédiat : <b>PAN PAN</b>, message d\'urgence.' },
  { q: 'Un incendie s\'est déclaré dans le local moteur. Le feu progresse, l\'extincteur ne suffit pas.', a: 'mayday',
    why: 'Un feu qui progresse met l\'équipage en danger grave et imminent : <b>MAYDAY</b>.' }
];
const VHF_LABEL = { mayday: 'MAYDAY', panpan: 'PAN PAN', securite: 'SÉCURITÉ' };

/* ---------- Règles de barre (section 4) ---------- */
const SIM_W = 640, SIM_H = 400;
const M0 = { x: 320, y: 190 };
const SCENARIOS = [
  { id: 'bt', title: 'Deux voiliers qui se croisent', twd: 0, M: M0, T: 5,
    biwi: { mode: 'sail', h: 60, v: 30 }, other: { type: 'sail', h: 300, v: 30 },
    answer: 'give', gw: 'biwi', turn: 45, slow: 1, rule: 'Règle 12 (a)(i)',
    why: 'Les deux voiliers ont des <b>amures différentes</b> : BiWi reçoit le vent par bâbord, l\'autre par tribord. Le voilier qui a le vent par bâbord (bâbord amures) s\'écarte. C\'est BiWi : tu manœuvres franchement, par exemple en abattant pour passer derrière lui.' },
  { id: 'wind', title: 'Même amure, tu es au vent', twd: 0, M: M0, T: 5,
    biwi: { mode: 'sail', h: 250, v: 30 }, other: { type: 'sail', h: 290, v: 30 },
    answer: 'give', gw: 'biwi', turn: 35, slow: 1, rule: 'Règle 12 (a)(ii)',
    why: 'Les deux voiliers ont le vent par tribord : <b>même amure</b>. Le vent vient du nord, et BiWi est le plus au nord : il est <b>au vent</b>. Le bateau au vent s\'écarte de celui qui est sous le vent. Tu peux lofer pour passer au vent de lui, par exemple.' },
  { id: 'lee', title: 'Même amure, tu es sous le vent', twd: 0, M: M0, T: 5,
    biwi: { mode: 'sail', h: 290, v: 30 }, other: { type: 'sail', h: 250, v: 30 },
    answer: 'stay', gw: 'other', turn: 35, slow: 1, rule: 'Règle 12 (a)(ii) et règle 17',
    why: 'Même amure, mais cette fois BiWi est le plus au sud : il est <b>sous le vent</b>. C\'est l\'autre voilier, au vent, qui s\'écarte. Tu gardes cap et vitesse. Mais tu surveilles : s\'il ne bouge pas, la règle 17 te demande d\'agir.' },
  { id: 'over', title: 'Tu arrives derrière un voilier', twd: 0, M: M0, T: 3.2,
    biwi: { mode: 'sail', h: 270, v: 34, start: { x: 500, y: 195 } }, other: { type: 'sail', h: 270, v: 20, start: { x: 408, y: 195 } },
    answer: 'give', gw: 'biwi', turn: 30, slow: 1, rule: 'Règle 13',
    why: 'BiWi <b>rattrape</b> un voilier plus lent, par l\'arrière. Le bateau qui rattrape s\'écarte toujours, quelles que soient les amures ou la position au vent. L\'autre n\'a rien à faire : tu choisis ton côté et tu passes largement.' },
  { id: 'sailmotor', title: 'Un bateau à moteur arrive par ta droite', twd: 0, M: M0, T: 5,
    biwi: { mode: 'sail', h: 90, v: 26 }, other: { type: 'motor', h: 0, v: 34 },
    answer: 'stay', gw: 'other', turn: 60, slow: 0.3, rule: 'Règle 18 (a), puis règle 17',
    why: 'Un navire à moteur s\'écarte d\'un voilier (règle 18), <b>même s\'il te voit à sa gauche et toi lui à ta droite</b> : la règle « à droite » est celle des bateaux à moteur entre eux. Tu es privilégié. Mais en mer ouverte, ne compte pas sur lui : il ne t\'a peut-être pas vu. Si tu vois qu\'il ne bouge pas, tu manœuvres (règle 17).' },
  { id: 'cargo', title: 'Un cargo dans le chenal du Havre', twd: 0, M: M0, T: 5, channel: true,
    biwi: { mode: 'sail', h: 90, v: 30 }, other: { type: 'cargo', h: 0, v: 22 },
    answer: 'give', gw: 'biwi', turn: 0, slow: 0, rule: 'Règles 9 et 18',
    why: 'Un cargo ne peut naviguer qu\'à l\'intérieur du chenal : il ne peut pas s\'écarter, et il lui faut souvent plus d\'un mille pour s\'arrêter. Un voilier <b>ne doit pas le gêner</b>, même s\'il est « sous voiles ». BiWi attend, ou traverse perpendiculairement et vite quand la voie est libre. Au Havre, on écoute le canal 12.' },
  { id: 'motsail', title: 'Tu es au moteur, un voilier arrive par ta gauche', twd: 0, M: M0, T: 5,
    biwi: { mode: 'motor', h: 0, v: 30 }, other: { type: 'sail', h: 90, v: 26 },
    answer: 'give', gw: 'biwi', turn: 0, slow: 0.35, rule: 'Règle 18 (a)',
    why: 'Dès que le moteur tourne, BiWi est un <b>navire à moteur</b>, même avec la grand-voile hissée. Un navire à moteur s\'écarte d\'un voilier : c\'est BiWi qui s\'écarte, ici en ralentissant pour passer derrière lui.' },
  { id: 'head', title: 'Deux bateaux à moteur face à face', twd: 0, M: M0, T: 4.8,
    biwi: { mode: 'motor', h: 0, v: 28, start: { x: 320, y: 340 } }, other: { type: 'motor', h: 180, v: 28, start: { x: 307, y: 60 } },
    answer: 'give', gw: 'both', turn: 28, slow: 1, rule: 'Règle 14',
    why: 'Route à contre-bord entre navires à moteur : <b>les deux</b> viennent sur tribord pour se croiser bâbord contre bâbord. Il n\'y a pas de privilégié : tu t\'écartes tôt et franchement vers la droite, et l\'autre fait de même.' },
  { id: 'crossR', title: 'Au moteur : un bateau à moteur arrive par ta droite', twd: 0, M: M0, T: 5,
    biwi: { mode: 'motor', h: 0, v: 30 }, other: { type: 'motor', h: 270, v: 30 },
    answer: 'give', gw: 'biwi', turn: 55, slow: 0.8, rule: 'Règle 15',
    why: 'Croisement entre bateaux à moteur : celui qui voit l\'autre sur <b>son tribord</b> s\'écarte. Ici, l\'autre est à ta droite : c\'est à toi de passer derrière lui. Mémo de nuit : tu vois son feu rouge, tu laisses passer.' },
  { id: 'crossL', title: 'Au moteur : un bateau à moteur arrive par ta gauche', twd: 0, M: M0, T: 5,
    biwi: { mode: 'motor', h: 0, v: 30 }, other: { type: 'motor', h: 90, v: 30 },
    answer: 'stay', gw: 'other', turn: 55, slow: 0.75, rule: 'Règles 15 et 17',
    why: 'Croisement entre bateaux à moteur : l\'autre est sur ta <b>gauche</b>, il te voit sur sa droite : c\'est lui qui s\'écarte. Tu gardes cap et vitesse, mais tu surveilles : s\'il ne réagit pas, tu dois agir (règle 17).' }
];

CSLH.registerModule({
  id: 'securite',
  render(root, api) {
    const h = api.h, S = api.sail, term = api.term;
    const killers = [];
    let alive = true;
    killers.push(() => { alive = false; });
    const timeouts = [];
    function later(fn, ms) { const id = setTimeout(() => { if (alive) fn(); }, ms); timeouts.push(id); return id; }
    killers.push(() => timeouts.forEach(clearTimeout));

    if (!document.getElementById('securite-style')) {
      const st = document.createElement('style');
      st.id = 'securite-style'; st.textContent = CSS;
      document.head.appendChild(st);
    }

    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    /* boucle d'animation d'un canvas : ne dessine que s'il est visible */
    function runner(canvas, draw) {
      let raf = 0, last = 0, visible = true, io = null;
      function tick(ts) {
        raf = 0;
        if (!alive) return;
        if (!visible) { last = 0; return; }
        const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
        last = ts;
        draw(dt);
        raf = requestAnimationFrame(tick);
      }
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver(es => {
          visible = es[es.length - 1].isIntersecting;
          if (visible && !raf && alive) raf = requestAnimationFrame(tick);
        });
        io.observe(canvas);
      }
      raf = requestAnimationFrame(tick);
      killers.push(() => { alive = false; cancelAnimationFrame(raf); raf = 0; if (io) io.disconnect(); });
    }

    /* jeu « remets dans l'ordre » (sections 2 et 3) */
    function orderGame(parent, cfg) {
      const wrap = h('div', { class: 'securite-og' + (cfg.cls ? ' ' + cfg.cls : '') });
      parent.append(wrap);
      let idx, errors, cards;
      const fb = h('div', { class: 'securite-msg', role: 'status', 'aria-live': 'polite' });
      const prompt = h('div', { class: 'securite-target' });
      const pool = h('div', { class: 'securite-cards' });
      const list = h('ol', { class: 'securite-steps', 'aria-label': cfg.listLabel || 'Ton ordre' });
      const end = h('div');
      wrap.append(prompt, fb, pool, list, end);

      function start() {
        idx = 0; errors = 0;
        list.innerHTML = ''; end.innerHTML = '';
        fb.className = 'securite-msg'; fb.innerHTML = cfg.start;
        pool.innerHTML = '';
        cards = shuffle(cfg.steps.concat(cfg.traps || [])).map(s => {
          const b = h('button', { type: 'button', class: 'securite-card', html: s.label, 'on:click': () => pick(s, b) });
          pool.append(b);
          return b;
        });
        refresh();
      }
      function refresh() { prompt.innerHTML = idx < cfg.steps.length ? 'Action ' + (idx + 1) + ' sur ' + cfg.steps.length + ' : laquelle maintenant ?' : (cfg.doneTitle || 'Dans l\'ordre !'); }
      function pick(s, btn) {
        if (idx >= cfg.steps.length) return;
        const cur = cfg.steps[idx];
        if (s === cur) {
          btn.disabled = true;
          list.append(h('li', null, h('b', { class: 'n' }, (idx + 1) + '.'), h('span', { html: s.label }), h('small', { html: s.why })));
          fb.className = 'securite-msg ok'; fb.innerHTML = '<b>Oui. </b>' + s.why;
          idx++;
          refresh();
          if (idx >= cfg.steps.length) finish();
        } else {
          errors++;
          btn.classList.remove('bad'); void btn.offsetWidth; btn.classList.add('bad');
          fb.className = 'securite-msg ko';
          if (!cfg.steps.includes(s)) fb.innerHTML = '<b>Non. </b>' + s.why;
          else if (cfg.steps.indexOf(s) < idx) fb.innerHTML = 'Celle-ci est déjà faite.';
          else fb.innerHTML = '<b>Pas encore. </b>' + cur.now;
        }
      }
      function finish() {
        end.append(h('div', { class: 'securite-msg ok', html: cfg.done(errors) }),
          h('div', { class: 'controls', style: { marginTop: '10px' } }, h('button', { type: 'button', class: 'btn', 'on:click': start }, 'Recommencer')));
      }
      start();
    }

    /* ======================= 1. Avant de larguer les amarres ======================= */
    (function sec1() {
      const body = api.section(root, 'Avant de larguer les amarres', { lead: 'Le matériel de sécurité de BiWi' });
      api.say(body, 'marie', 'Avant de larguer les amarres, on fait le tour du bateau, et <b>chacun</b> sait où se trouve chaque chose. En cas de problème, on n\'a pas le temps de chercher. Voici le plan de pont de BiWi vu du dessus, l\'avant en haut.');
      let mode = 'explore', found, targets, tIdx, misses;
      const ctl = h('div', { class: 'controls' });
      const btnE = h('button', { type: 'button', class: 'btn on', 'on:click': () => setMode('explore') }, 'Découvrir le bateau');
      const btnF = h('button', { type: 'button', class: 'btn', 'on:click': () => setMode('find') }, 'Où est… ? (6 objets)');
      ctl.append(btnE, btnF);
      body.append(ctl);

      const row = h('div', { class: 'row', style: { alignItems: 'flex-start' } });
      const left = h('div', { class: 'grow', style: { flexBasis: '300px' } });
      const right = h('div', { class: 'grow', style: { flexBasis: '300px' } });
      row.append(left, right);
      body.append(row);

      const svgWrap = h('div');
      svgWrap.innerHTML = `
<svg class="securite-plan" viewBox="0 0 300 540" role="group" aria-label="Plan de pont de BiWi vu du dessus, l'avant en haut">
  <path class="hull" d="M150 18 C205 70 252 170 250 300 C249 380 232 450 218 505 L82 505 C68 450 51 380 50 300 C48 170 95 70 150 18 Z"/>
  <path class="cabin" d="M124 118 Q150 106 176 118 L196 220 L200 337 L100 337 L104 220 Z"/>
  <path class="cock" d="M92 350 L208 350 L214 478 L86 478 Z"/>
  <path class="life" d="M224 130 L224 345"/><path class="life" d="M76 130 L76 345"/>
  <path class="rail" d="M82 505 L218 505 M82 505 L86 470 M218 505 L214 470"/>
  <line class="boom" x1="150" y1="212" x2="150" y2="420"/>
  <circle class="mastc" cx="150" cy="212" r="6"/>
  <circle class="wheel" cx="150" cy="458" r="14"/><circle class="wheel" cx="150" cy="458" r="3"/>
  <text class="lbl" x="150" y="12">AVANT</text>
  <text class="lbl" x="150" y="530">ARRIÈRE</text>
  <text class="lbl bb" x="26" y="300" transform="rotate(-90 26 300)">BÂBORD (rouge)</text>
  <text class="lbl tb" x="276" y="300" transform="rotate(90 276 300)">TRIBORD (vert)</text>
  <g id="securite-hots"></g>
</svg>`;
      left.append(svgWrap);
      const legend = h('p', { style: { fontSize: '.88rem', color: 'var(--ink-soft)', textAlign: 'center', marginTop: '6px' } }, 'Cercle en pointillé = rangé à l\'intérieur. Trait magenta = ligne de vie.');
      left.append(legend);

      const hots = svgWrap.querySelector('#securite-hots');
      const NS = 'http://www.w3.org/2000/svg';
      const hotEl = {};
      ITEMS.forEach((it, i) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'securite-hot' + (it.int ? ' int' : ''));
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('data-id', it.id);
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', it.x); c.setAttribute('cy', it.y); c.setAttribute('r', 19);
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', it.x); t.setAttribute('y', it.y);
        g.append(c, t);
        g.addEventListener('click', () => clickItem(it));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clickItem(it); } });
        hots.append(g);
        hotEl[it.id] = { g, t, i };
      });

      const info = h('div', { class: 'securite-msg' });
      const fiche = h('div', { class: 'securite-fiche', 'aria-live': 'polite' });
      const chips = h('div', { class: 'securite-chips' });
      right.append(info, h('div', { style: { height: '10px' } }), fiche, h('div', { style: { height: '10px' } }), chips);

      ITEMS.forEach((it, i) => chips.append(h('button', { type: 'button', class: 'chip', 'data-id': it.id, 'on:click': () => clickItem(it) }, (i + 1) + ' · ' + it.nom)));

      function labelsFor(m) {
        ITEMS.forEach(it => {
          const e = hotEl[it.id];
          e.t.textContent = m === 'explore' ? String(e.i + 1) : '?';
          e.g.setAttribute('aria-label', m === 'explore' ? (e.i + 1) + ' : ' + it.nom : 'Emplacement à identifier');
          e.g.classList.remove('ok', 'ko', 'sel');
        });
        chips.style.display = m === 'explore' ? '' : 'none';
      }
      function showFiche(it) {
        fiche.innerHTML = '';
        fiche.append(h('h3', null, it.nom), h('p', { class: 'lieu', html: '<b>Où ?</b> ' + it.ou }), h('ul', { html: it.pts.map(p => '<li>' + p + '</li>').join('') }));
      }
      function setMode(m) {
        mode = m;
        btnE.classList.toggle('on', m === 'explore'); btnF.classList.toggle('on', m === 'find');
        labelsFor(m);
        if (m === 'explore') {
          info.className = 'securite-msg'; info.innerHTML = 'Touche un numéro sur le plan (ou un nom dans la liste) : sa fiche s\'affiche.';
          fiche.innerHTML = '<p style="color:var(--ink-soft)">La fiche de l\'objet apparaît ici : où il est rangé, et ce qu\'il faut savoir.</p>';
        } else {
          targets = shuffle(ITEMS).slice(0, 6); tIdx = 0; found = 0; misses = 0;
          fiche.innerHTML = '<p style="color:var(--ink-soft)">Chaque clic affiche la fiche de ce que tu touches, bon ou mauvais.</p>';
          askNext();
        }
      }
      function askNext() {
        if (tIdx >= targets.length) {
          info.className = 'securite-msg ok';
          info.innerHTML = '<span class="securite-target">Tour du bateau terminé !</span><br>' + (misses === 0 ? 'Sans faute : tu sais où est tout le matériel.' : misses + ' erreur' + (misses > 1 ? 's' : '') + '. Refais un tour pour mémoriser.') + ' ';
          info.append(h('button', { type: 'button', class: 'btn small', 'on:click': () => setMode('find') }, 'Rejouer'));
          return;
        }
        info.className = 'securite-msg';
        info.innerHTML = '<div class="securite-meta"><span>Objet ' + (tIdx + 1) + ' / 6</span><span>' + misses + ' erreur' + (misses > 1 ? 's' : '') + '</span></div><div class="securite-target">Où est : <b>' + targets[tIdx].nom + '</b> ?</div>';
      }
      function clickItem(it) {
        showFiche(it);
        const e = hotEl[it.id];
        if (mode === 'explore') {
          Object.values(hotEl).forEach(x => x.g.classList.remove('sel'));
          e.g.classList.add('sel');
          return;
        }
        if (tIdx >= targets.length) return;
        if (it === targets[tIdx]) {
          e.g.classList.remove('ko'); e.g.classList.add('ok'); e.t.textContent = String(e.i + 1);
          tIdx++; askNext();
          if (tIdx < targets.length) info.insertAdjacentHTML('afterbegin', '<div style="color:var(--tribord-ink);font-weight:700">Bien vu : c\'est ça.</div>');
        } else {
          misses++;
          e.g.classList.add('ko');
          later(() => e.g.classList.remove('ko'), 900);
          info.className = 'securite-msg ko';
          info.innerHTML = '<div class="securite-meta"><span>Objet ' + (tIdx + 1) + ' / 6</span><span>' + misses + ' erreur' + (misses > 1 ? 's' : '') + '</span></div>Ce n\'est pas ça : tu as touché <b>' + it.nom + '</b>. Lis sa fiche, puis cherche encore : <b>' + targets[tIdx].nom + '</b>.';
        }
      }
      setMode('explore');

      api.callout(body, 'retenir', '<b>Une brassière par personne à bord est obligatoire</b>. On la fait <b>porter</b> aux enfants tout le temps, et tout le monde la porte <b>la nuit, par mauvais temps et quand on est seul sur le pont</b>. Un gilet se porte, il ne se range pas. Et on s\'attache <b>dès que ça bouge</b> : harnais, longe, ligne de vie.');
    })();

    /* ======================= 2. Un homme à la mer ! ======================= */
    (function sec2() {
      const body = api.section(root, 'Un homme à la mer !', { lead: 'Les 6 réflexes, dans l\'ordre' });
      api.say(body, 'marie', 'Une scène pour t\'entraîner. Il est 15 h 10, BiWi file au travers sous un vent de nord force 4. Tu es à la barre, Bruno est dans le cockpit. Thibaut passe sur le pont, un coup de gîte, son pied glisse : <b>il tombe à l\'eau, derrière le bateau</b>. Il porte son gilet : il flotte et te regarde. Que fais-tu, dans quel ordre ? Attention : deux cartes sont des pièges.');
      orderGame(body, {
        steps: MOB_STEPS, traps: MOB_TRAPS,
        start: 'Choisis la première action. À chaque choix, on t\'explique pourquoi.',
        listLabel: 'Les actions dans l\'ordre',
        doneTitle: 'Les 6 réflexes sont dans l\'ordre',
        done: e => (e === 0 ? 'Sans faute !' : e + ' erreur' + (e > 1 ? 's' : '') + '.') + ' Retiens la logique : <b>alerter, surveiller, flotter, marquer la position, revenir, appeler</b>. Regarde maintenant comment BiWi revient.'
      });

      api.say(body, 'bruno', 'La manœuvre la plus simple pour un équipage qui s\'entraîne s\'appelle le <b>quick-stop</b>. On ne touche à aucune écoute. On ' + term('Virement de bord', 'vire') + ' tout de suite : le génois, qui n\'a pas été choqué, se retrouve <b>à contre</b> et freine le bateau. On reste près de la personne, on la garde à vue, puis on revient la prendre <b>au près, à vitesse lente</b>, la personne sous le vent.');

      /* animation canvas */
      const isNarrow = () => window.innerWidth < 560;
      let NARROW = isNarrow();
      let W = NARROW ? 420 : 640, X0 = NARROW ? 170 : 0; const H = 360;
      const canvas = h('canvas', { class: 'stage', role: 'img', 'aria-label': 'Animation vue de dessus d\'une manœuvre de récupération d\'un équipier tombé à l\'eau' });
      let ctx = api.setupCanvas(canvas, W, H); canvas.__lw = W;
      let rzT = 0;
      const onRz = () => { clearTimeout(rzT); rzT = setTimeout(() => { if (isNarrow() === NARROW) return; NARROW = isNarrow(); W = NARROW ? 420 : 640; X0 = NARROW ? 170 : 0; ctx = api.setupCanvas(canvas, W, H); canvas.__lw = W; }, 150); };
      window.addEventListener('resize', onRz); window.addEventListener('orientationchange', onRz);
      killers.push(() => { clearTimeout(rzT); window.removeEventListener('resize', onRz); window.removeEventListener('orientationchange', onRz); });
      const caption = h('div', { class: 'securite-msg', 'aria-live': 'polite' });
      const bPlay = h('button', { type: 'button', class: 'btn primary', 'on:click': () => { if (st.t >= st.total - 0.05) restart(); st.playing = !st.playing; upBtn(); } }, 'Lancer');
      const bRe = h('button', { type: 'button', class: 'btn', 'on:click': () => { restart(); st.playing = true; upBtn(); } }, 'Recommencer');
      body.append(h('div', { class: 'panel' }, canvas, h('div', { style: { height: '10px' } }), caption, h('div', { style: { height: '10px' } }), h('div', { class: 'controls' }, bPlay, bRe)));

      // trajectoire (tortue) : cap, vitesse et vitesse de rotation par tronçon
      const TWD = 0, PX_KN = 6.5;
      const SEGS = [
        // durée, v0, v1, rotation (°/s), phase
        [5.75, 40, 40, 0, 0], [2.4, 40, 34, 0, 1], [4.5, 30, 16, 30, 2], [3.5, 16, 24, 30, 3], [5.5, 26, 26, 0, 3],
        [4.875, 22, 14, -40, 4], [1.5, 14, 8, 0, 5], [1.8, 8, 0, 25, 6], [2.5, 0, 0, 0, 6]
      ];
      const path = [];
      (function build() {
        let x = 560, y = 180, hd = 270, t = 0; const dt = 1 / 30;
        path.push({ t: 0, x, y, h: hd, v: 40, ph: 0 });
        SEGS.forEach(([dur, v0, v1, r, ph]) => {
          const n = Math.round(dur / dt);
          for (let i = 0; i < n; i++) {
            const v = v0 + (v1 - v0) * (i / n);
            hd += r * dt; x += Math.sin(hd * D2R) * v * dt; y -= Math.cos(hd * D2R) * v * dt; t += dt;
            path.push({ t, x, y, h: hd, v, ph });
          }
        });
      })();
      const T_MOB = SEGS[0][0];
      const P0 = (function () { const p = path.find(q => q.t >= T_MOB); return { x: p.x, y: p.y }; })();
      const CAPS = [
        'BiWi file au travers, vent de nord. Thibaut est sur le pont… et tombe à l\'eau.',
        '<b>1.</b> On crie, on désigne du bras, on lance la bouée, on appuie sur MOB. BiWi, lui, avance encore d\'une ou deux longueurs.',
        '<b>2. Quick-stop : on vire tout de suite, sans toucher aux écoutes.</b> Le génois reste bordé : il est maintenant à contre et freine BiWi.',
        '<b>3.</b> On abat et on tourne autour de la personne, en la gardant à vue. Le bateau reste maîtrisé : on ne s\'éloigne pas.',
        '<b>4.</b> On vire de nouveau, pour revenir sur Thibaut au <b>près</b>, une allure où l\'on peut s\'arrêter vite : il suffit de lofer.',
        '<b>5.</b> Approche <b>lente</b>, Thibaut sous le vent de BiWi : la coque lui fait un abri contre le vent et les vagues.',
        '<b>6.</b> On loffe, tête au vent : BiWi s\'arrête, les voiles faseyent. <b>Moteur au point mort</b> : l\'hélice reste loin de Thibaut. On le récupère à bord.'
      ];
      const st = { t: 0, playing: false, total: path[path.length - 1].t };
      function upBtn() { bPlay.textContent = st.playing ? 'Pause' : (st.t > 0.1 && st.t < st.total - 0.05 ? 'Reprendre' : (st.t >= st.total - 0.05 ? 'Rejouer' : 'Lancer')); }
      function restart() { st.t = 0; st.playing = false; upBtn(); }
      function stateAt(t) {
        const f = clamp(t * 30, 0, path.length - 1), i = Math.floor(f), j = Math.min(path.length - 1, i + 1), k = f - i;
        const a = path[i], b = path[j];
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: a.h + (b.h - a.h) * k, v: a.v + (b.v - a.v) * k, ph: a.ph };
      }
      const tackStart = SEGS[0][0] + SEGS[1][0], tackEnd = tackStart + SEGS[2][0];
      let lastCap = -1;

      runner(canvas, dt => {
        if (st.playing) { st.t += dt; if (st.t >= st.total) { st.t = st.total; st.playing = false; upBtn(); } }
        const C = api.colors();
        const s = stateAt(st.t);
        ctx.save(); ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = C.sea; ctx.fillRect(0, 0, W, H);
        ctx.translate(-X0, 0);
        // houle décorative
        ctx.strokeStyle = C.line; ctx.lineWidth = 1;
        for (let r = 0; r < 6; r++) { ctx.beginPath(); for (let x = X0; x <= X0 + W; x += 16) { const y = 40 + r * 62 + Math.sin(x / 38 + r * 1.7) * 3; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        // trace
        ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.6; ctx.beginPath();
        const iEnd = Math.floor(st.t * 30);
        for (let i = 0; i <= iEnd && i < path.length; i += 2) { const p = path[i]; i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.restore();
        // personne (dérive lente sous le vent)
        const drift = Math.max(0, st.t - T_MOB) * 0.4;
        const pp = { x: P0.x, y: P0.y + drift };
        if (st.t >= T_MOB) {
          // position MOB enregistrée
          ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P0.x - 6, P0.y - 6); ctx.lineTo(P0.x + 6, P0.y + 6); ctx.moveTo(P0.x + 6, P0.y - 6); ctx.lineTo(P0.x - 6, P0.y + 6); ctx.stroke();
          ctx.fillStyle = C.accent; ctx.font = fsz(ctx, 12, '700', '"JetBrains Mono", monospace'); ctx.textAlign = 'left'; ctx.fillText('MOB', P0.x + 10, P0.y - 8);
          // bouée lancée
          if (st.t >= T_MOB + 1.2) {
            ctx.strokeStyle = C.yellow; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(pp.x + 13, pp.y + 6, 7, 0.5, 5.8); ctx.stroke();
          }
          // Thibaut
          const pulse = 11 + Math.sin(performance.now() / 280) * 2;
          ctx.strokeStyle = C.babord; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pp.x, pp.y, pulse, 0, 7); ctx.stroke();
          ctx.fillStyle = C.card; ctx.beginPath(); ctx.arc(pp.x, pp.y, 5.5, 0, 7); ctx.fill();
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = C.ink; ctx.font = fsz(ctx, 13, '700', '"Source Sans 3", sans-serif'); ctx.textAlign = 'right'; ctx.fillText('Thibaut', pp.x - 16, pp.y + 5);
        }
        // voiles
        const kn = s.v / PX_KN;
        const awa = S.apparent(kn, s.h, 12, TWD).awa;
        const twa = S.twa(s.h, TWD);
        const nearWind = Math.abs(twa) < 36;
        let boom = S.trim(awa), genoa = S.trim(awa);
        const backed = st.t >= tackStart && st.t < tackEnd + 1.4;
        if (backed) genoa = S.trim(S.twa(270, TWD)); // reste du côté d'avant le virement : à contre
        if (nearWind) { boom = Math.sign(boom || 1) * 7; genoa = Math.sign(genoa || 1) * 7; }
        api.drawBoatTop(ctx, { x: s.x, y: s.y, heading: s.h, scale: 0.55, boom, genoa, mainFlap: nearWind || s.v < 3, genoaFlap: nearWind || s.v < 3 });
        ctx.fillStyle = C.ink; ctx.font = fsz(ctx, 13, '700', '"Source Sans 3", sans-serif'); ctx.textAlign = 'center';
        ctx.fillText('BiWi', s.x, s.y + 42);
        if (backed && s.ph !== 0) { ctx.fillStyle = C.accent; ctx.fillText('génois à contre', s.x, s.y + 58); }
        // vent
        drawWindArrow(ctx, C, TWD, X0 + 58, 50);
        // légende de l'allure
        ctx.fillStyle = C.ink; ctx.font = fsz(ctx, 13, '600', '"JetBrains Mono", monospace'); ctx.textAlign = 'right';
        ctx.fillText(S.allure(twa).court + ' · ' + S.amures(twa) + ' amures', X0 + W - 12, H - 12);
        ctx.restore();
        // texte de la phase
        const cap = st.t < T_MOB ? 0 : s.ph;
        if (cap !== lastCap) { lastCap = cap; caption.innerHTML = CAPS[cap]; canvas.setAttribute('aria-label', 'Manœuvre de récupération, vue de dessus. ' + caption.textContent); }
      });
      upBtn();
      caption.innerHTML = CAPS[0];
      lastCap = 0;

      api.callout(body, 'retenir', '<ol style="margin:4px 0 0;padding-left:20px"><li><b>Crier</b> « Un homme à la mer ! »</li><li><b>Désigner</b> du bras, sans jamais quitter des yeux.</li><li><b>Lancer</b> la bouée fer à cheval et le feu.</li><li><b>MOB</b> sur le GPS.</li><li><b>Revenir</b> : quick-stop, approche lente au près, personne sous le vent, moteur au point mort près d\'elle (l\'hélice !). On peut aussi revenir au moteur, voiles affalées, en faisant très attention à l\'hélice.</li><li><b>MAYDAY</b> sur le canal 16 si on ne la récupère pas vite.</li></ol>');
    })();

    /* ======================= 3. La VHF en urgence ======================= */
    (function sec3() {
      const body = api.section(root, 'La VHF en urgence', { lead: 'MAYDAY, PAN PAN, SÉCURITÉ' });
      api.say(body, 'marie', 'La VHF a trois niveaux d\'appel. Tout se joue sur le <b>canal 16</b>, celui de la veille et de la détresse. Le mot que tu prononces dit tout de suite aux autres si la situation est grave.');
      body.append(h('div', { class: 'securite-trio', html: `
<div class="securite-sig m"><h3>MAYDAY</h3><p><b>Détresse :</b> danger grave et imminent pour les personnes (bateau qui coule, incendie, homme à la mer perdu).</p><p class="say-it">« MAYDAY » (à prononcer comme « m'aider »)</p></div>
<div class="securite-sig p"><h3>PAN PAN</h3><p><b>Urgence :</b> situation sérieuse mais pas de danger immédiat (avarie, blessé, panne).</p><p class="say-it">« PAN PAN » (à prononcer « panne panne »)</p></div>
<div class="securite-sig s"><h3>SÉCURITÉ</h3><p><b>Information :</b> avis important pour la navigation ou la météo (objet flottant, coup de vent).</p><p class="say-it">« SÉCURITÉ » (« sécurité »)</p></div>` }));

      body.append(h('h3', { style: { fontSize: '1.3rem', textTransform: 'uppercase', marginTop: '6px' } }, 'Exercice : quel message ?'));
      const box = h('div', { class: 'securite-og' });
      body.append(box);
      let qi, good;
      function ask() {
        box.innerHTML = '';
        if (qi >= VHF_Q.length) {
          box.append(h('div', { class: 'securite-msg ok', html: '<b>' + good + ' / ' + VHF_Q.length + '.</b> ' + (good === VHF_Q.length ? 'Sans faute : le bon mot au bon moment.' : 'La question à te poser : y a-t-il un danger grave et imminent pour des personnes ? Oui : MAYDAY. Non, mais c\'est urgent : PAN PAN. Simple information : SÉCURITÉ.') }),
            h('div', { class: 'controls' }, h('button', { type: 'button', class: 'btn', 'on:click': () => { qi = 0; good = 0; ask(); } }, 'Recommencer')));
          return;
        }
        const q = VHF_Q[qi];
        box.append(h('div', { class: 'securite-meta' }, h('span', null, 'Situation ' + (qi + 1) + ' / ' + VHF_Q.length), h('span', null, good + ' bonne' + (good > 1 ? 's' : ''))),
          h('p', { class: 'securite-sit', html: q.q }));
        const pick = h('div', { class: 'securite-pick' });
        const fbk = h('div');
        ['mayday', 'panpan', 'securite'].forEach(k => {
          const b = h('button', { type: 'button', class: 'btn', 'on:click': () => {
            const ok = k === q.a; if (ok) good++;
            pick.querySelectorAll('button').forEach(x => { x.disabled = true; });
            b.classList.add('on');
            fbk.append(h('div', { class: 'securite-msg ' + (ok ? 'ok' : 'ko'), html: '<b>' + (ok ? 'Exact. ' : 'Pas tout à fait : c\'est ' + VHF_LABEL[q.a] + '. ') + '</b>' + q.why }),
              h('div', { class: 'controls', style: { marginTop: '10px' } }, h('button', { type: 'button', class: 'btn primary', 'on:click': () => { qi++; ask(); } }, qi + 1 < VHF_Q.length ? 'Situation suivante' : 'Voir mon score')));
          } }, VHF_LABEL[k]);
          pick.append(b);
        });
        box.append(pick, fbk);
      }
      qi = 0; good = 0; ask();

      body.append(h('h3', { style: { fontSize: '1.3rem', textTransform: 'uppercase', marginTop: '10px' } }, 'Construis ton message MAYDAY'));
      api.say(body, 'marie', 'BiWi coule, à 6 milles dans le nord-ouest de l\'entrée du Havre. Vous êtes cinq à bord. Tu appuies sur le bouton « émission » et tu parles <b>lentement et clairement</b>. Remets les blocs dans l\'ordre du message.');
      orderGame(body, {
        cls: 'securite-radio', steps: RADIO_STEPS, traps: RADIO_TRAPS,
        start: 'Canal 16, puissance maximum : tu commences par… quoi ?',
        listLabel: 'Ton message radio',
        doneTitle: 'Message complet',
        done: e => (e === 0 ? 'Sans faute !' : e + ' erreur' + (e > 1 ? 's' : '') + '.') + ' Ensuite, tu <b>écoutes</b>. Sans réponse du CROSS, tu répètes le message.'
      });

      body.append(h('div', { class: 'securite-nums', html: `
<div><b>Canal 16</b><span>VHF : veille et détresse. Tout bateau à l'écoute peut te répondre.</span></div>
<div><b>196</b><span>Téléphone : urgence en mer, il joint le CROSS depuis un portable (si le réseau passe).</span></div>
<div><b>CROSS Jobourg</b><span>Il coordonne les secours en mer au large du Havre.</span></div>` }));
      api.callout(body, 'retenir', '<b>MAYDAY</b> = danger grave et imminent. <b>PAN PAN</b> = urgence. <b>SÉCURITÉ</b> = information. Canal <b>16</b> en VHF, <b>196</b> au téléphone, le <b>CROSS Jobourg</b> coordonne les secours. Un message de détresse : mot de détresse, nom du bateau, <b>position</b>, nature, aide demandée, nombre de personnes, « à vous ».');
    })();

    /* ======================= 4. Les règles de barre ======================= */
    (function sec4() {
      const body = api.section(root, 'Les règles de barre', { lead: 'Qui s\'écarte ? (RIPAM)' });
      api.say(body, 'marie', 'Deux bateaux qui se rapprochent : <b>qui doit s\'écarter ?</b> C\'est le RIPAM (le règlement international pour prévenir les abordages), « les règles de barre ». Pour deux voiliers, tout dépend des ' + term('Amures') + ' : on les lit sur la ' + term('Bôme', 'bôme') + '. <b>La bôme est du côté opposé au vent.</b> Bôme à droite : le vent vient de la gauche, c\'est bâbord amures. Bôme à gauche : tribord amures. Et le bateau « au vent », c\'est celui qui est du côté d\'où vient le vent.');
      body.append(api.callout(null, 'astuce', 'Pour décider, pose-toi les questions <b>dans cet ordre</b> :<ol style="margin:4px 0 0;padding-left:20px"><li>Y a-t-il un chenal et un gros navire qui ne peut pas manœuvrer ? Tu ne le gênes pas.</li><li>Est-ce que tu rattrapes l\'autre par l\'arrière ? Tu t\'écartes.</li><li>Moteur ou voile ? Au moteur, tu t\'écartes d\'un voilier.</li><li>Voilier contre voilier : amures différentes, bâbord amures s\'écarte. Même amure, le bateau au vent s\'écarte.</li><li>Moteur contre moteur : face à face, chacun sur tribord. En croisement, celui qui voit l\'autre sur son tribord s\'écarte.</li></ol>'));

      const order = shuffle(SCENARIOS);
      const meta = h('div', { class: 'securite-meta' });
      const title = h('div', { class: 'securite-target' });
      const canvas = h('canvas', { class: 'stage', role: 'img' });
      const isNarrow = () => window.innerWidth < 560;
      let NARROW = isNarrow();
      let VW = NARROW ? 420 : SIM_W, VX = NARROW ? 110 : 0;
      let ctx = api.setupCanvas(canvas, VW, SIM_H); canvas.__lw = VW;
      let rzT = 0;
      const onRz = () => { clearTimeout(rzT); rzT = setTimeout(() => { if (isNarrow() === NARROW) return; NARROW = isNarrow(); VW = NARROW ? 420 : SIM_W; VX = NARROW ? 110 : 0; ctx = api.setupCanvas(canvas, VW, SIM_H); canvas.__lw = VW; if (sc) drawSim(); }, 150); };
      window.addEventListener('resize', onRz); window.addEventListener('orientationchange', onRz);
      killers.push(() => { clearTimeout(rzT); window.removeEventListener('resize', onRz); window.removeEventListener('orientationchange', onRz); });
      const q = h('p', { style: { fontWeight: '600' } }, 'Que fais-tu, à la barre de BiWi ?');
      const bStay = h('button', { type: 'button', class: 'btn', 'on:click': () => answer('stay') }, 'Je suis privilégié, je garde mon cap et ma vitesse');
      const bGive = h('button', { type: 'button', class: 'btn', 'on:click': () => answer('give') }, 'Je m\'écarte');
      const ans = h('div', { class: 'securite-ans' }, bStay, bGive);
      const bHint = h('button', { type: 'button', class: 'btn small', 'on:click': () => { hint = !hint; bHint.classList.toggle('on', hint); bHint.textContent = hint ? 'Masquer l\'indice' : 'Indice : afficher les amures'; } }, 'Indice : afficher les amures');
      const fb = h('div');
      const nextWrap = h('div', { class: 'controls', style: { marginTop: '10px' } });
      body.append(h('div', { class: 'panel' }, meta, title, h('div', { style: { height: '8px' } }), canvas, h('div', { style: { height: '10px' } }), q, h('div', { style: { height: '8px' } }), ans, h('div', { style: { height: '8px' } }), h('div', { class: 'controls' }, bHint)), fb, nextWrap);

      let si = 0, good = 0, sc = null, boats = [], mode = 'preview', tt = 0, answered = false, hint = false, trails = [];
      const endBox = h('div');
      body.append(endBox);

      function mkBoat(def, name, type, sc) {
        const start = def.start || { x: sc.M.x - Math.sin(def.h * D2R) * def.v * sc.T, y: sc.M.y + Math.cos(def.h * D2R) * def.v * sc.T };
        return { name, type, mode: def.mode || (type === 'sail' ? 'sail' : 'motor'), x: start.x, y: start.y, x0: start.x, y0: start.y, h: def.h, h0: def.h, v: def.v, v0: def.v };
      }
      function setup(i) {
        sc = order[i]; mode = 'preview'; tt = 0; answered = false; hint = false; trails = [[], []];
        bHint.classList.remove('on'); bHint.textContent = 'Indice : afficher les amures';
        boats = [mkBoat(sc.biwi, 'BiWi', sc.biwi.mode === 'motor' ? 'motor' : 'sail', sc), mkBoat(sc.other, '', sc.other.type, sc)];
        boats[0].biwi = true;
        meta.innerHTML = '<span>Situation ' + (i + 1) + ' / ' + order.length + '</span><span>' + good + ' bonne' + (good > 1 ? 's' : '') + '</span>';
        title.textContent = sc.title;
        canvas.setAttribute('aria-label', 'Situation vue de dessus : ' + sc.title);
        bStay.disabled = bGive.disabled = false; bStay.classList.remove('on'); bGive.classList.remove('on');
        fb.innerHTML = ''; nextWrap.innerHTML = '';
        canvas.setAttribute('aria-label', 'Vue de dessus : ' + describe(sc));
      }
      function describe(s) {
        const b = s.biwi.mode === 'motor' ? 'BiWi au moteur' : 'BiWi à la voile';
        const o = { sail: 'un autre voilier', motor: 'un bateau à moteur', cargo: 'un cargo dans le chenal' }[s.other.type];
        return b + ', vent de ' + windName(s.twd) + ', face à ' + o + '.';
      }
      function amuresText(b, def) {
        const twa = S.twa(def.h, sc.twd);
        const side = twa >= 0 ? 'tribord' : 'bâbord', boom = twa >= 0 ? 'bâbord (à gauche)' : 'tribord (à droite)';
        return 'reçoit le vent par ' + side + ', bôme à ' + boom + ' : <b>' + side + ' amures</b>';
      }
      function windwardInfo() {
        // même amure : lequel est au vent ? projection sur l'axe du vent
        const wx = Math.sin(sc.twd * D2R), wy = -Math.cos(sc.twd * D2R); // vers d'où vient le vent
        const a = boats[0].x0 * wx + boats[0].y0 * wy, b = boats[1].x0 * wx + boats[1].y0 * wy;
        return a > b ? 'BiWi' : 'l\'autre voilier';
      }
      function answer(a) {
        if (answered) return;
        answered = true;
        const ok = a === sc.answer; if (ok) good++;
        bStay.disabled = bGive.disabled = true;
        (a === 'stay' ? bStay : bGive).classList.add('on');
        // lecture de la situation
        let lecture = '';
        if (sc.biwi.mode === 'sail' && sc.other.type === 'sail') {
          lecture = '<br><i>Lecture : BiWi ' + amuresText(boats[0], sc.biwi) + '. L\'autre voilier ' + amuresText(boats[1], sc.other) + '.' + (S.amures(S.twa(sc.biwi.h, sc.twd)) === S.amures(S.twa(sc.other.h, sc.twd)) && sc.id !== 'over' ? ' Même amure : le bateau au vent est ' + windwardInfo() + '.' : '') + '</i>';
        }
        const verdict = sc.answer === 'stay' ? 'Tu es privilégié : tu gardes cap et vitesse.' : (sc.gw === 'both' ? 'Personne n\'est privilégié : tu t\'écartes sur tribord.' : 'Tu dois t\'écarter.');
        fb.innerHTML = '';
        fb.append(h('div', { class: 'securite-msg ' + (ok ? 'ok' : 'ko'), html: '<b>' + (ok ? 'Exact. ' : 'Pas tout à fait. ') + verdict + ' <span class="mono">' + sc.rule + '</span></b><br>' + sc.why + lecture }));
        fb.append(h('div', { class: 'securite-msg', style: { marginTop: '8px' }, html: '<b>Règle 17.</b> Même privilégié, tu ne fermes pas les yeux : dès qu\'il apparaît que l\'autre ne manœuvre pas, tu peux manœuvrer à ton tour, et tu dois le faire quand la collision ne peut plus être évitée par lui seul. Au besoin, cinq coups brefs de corne pour montrer que tu as un doute.' }));
        nextWrap.append(h('button', { type: 'button', class: 'btn primary', 'on:click': next }, si + 1 < order.length ? 'Situation suivante' : 'Voir mon score'));
        mode = 'resolve'; tt = 0; boats.forEach(b => { b.x = b.x0; b.y = b.y0; b.h = b.h0; b.v = b.v0; }); trails = [[], []];
        meta.innerHTML = '<span>Situation ' + (si + 1) + ' / ' + order.length + '</span><span>' + good + ' bonne' + (good > 1 ? 's' : '') + '</span>';
      }
      function next() {
        si++;
        if (si >= order.length) {
          fb.innerHTML = ''; nextWrap.innerHTML = '';
          endBox.innerHTML = '';
          endBox.append(h('div', { class: 'securite-msg ' + (good >= order.length * 0.7 ? 'ok' : 'ko'), html: '<b>' + good + ' / ' + order.length + ' bonnes réponses.</b> ' + (good >= order.length * 0.8 ? 'Tu as les règles de barre en tête.' : 'Reprends l\'ordre des questions du début de la section, puis refais un tour.') }),
            h('div', { class: 'controls', style: { marginTop: '10px' } }, h('button', { type: 'button', class: 'btn', 'on:click': () => { si = 0; good = 0; endBox.innerHTML = ''; order.splice(0, order.length, ...shuffle(SCENARIOS)); setup(0); } }, 'Recommencer')));
          si = order.length - 1;
          mode = 'resolve'; tt = 0; // l'animation continue de tourner
          return;
        }
        setup(si);
      }

      function stepBoat(b, dt) {
        if (mode === 'resolve' && b.gw) {
          if (tt > 0.4) { const target = b.h0 + b.gw.turn; b.h += clamp(target - b.h, -40 * dt, 40 * dt); }
          if (tt > 0.3) { const tv = b.v0 * b.gw.slow; b.v += (tv - b.v) * Math.min(1, dt * 1.5); }
        }
        b.x += Math.sin(b.h * D2R) * b.v * dt; b.y -= Math.cos(b.h * D2R) * b.v * dt;
      }
      function assignGW() {
        boats.forEach(b => { b.gw = null; });
        const g = { turn: sc.turn, slow: sc.slow };
        if (sc.gw === 'biwi') boats[0].gw = g; else if (sc.gw === 'other') boats[1].gw = g; else { boats[0].gw = g; boats[1].gw = g; }
      }

      runner(canvas, dt => {
        if (!sc) return;
        if (mode === 'resolve') {
          if (tt === 0) assignGW();
          if (tt < 9) { tt += dt; boats.forEach(b => stepBoat(b, dt)); }
        } else {
          tt += dt;
          if (tt > sc.T + 0.6) { tt = 0; boats.forEach(b => { b.x = b.x0; b.y = b.y0; b.h = b.h0; b.v = b.v0; }); trails = [[], []]; }
          else if (tt <= sc.T) boats.forEach(b => stepBoat(b, dt));
        }
        boats.forEach((b, i) => { const t = trails[i]; const l = t[t.length - 1]; if (!l || Math.hypot(l[0] - b.x, l[1] - b.y) > 5) t.push([b.x, b.y]); });
        drawSim();
      });

      function drawSim() {
        const C = api.colors();
        ctx.save(); ctx.clearRect(0, 0, VW, SIM_H);
        ctx.fillStyle = C.sea; ctx.fillRect(0, 0, VW, SIM_H);
        ctx.translate(-VX, 0);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1;
        for (let r = 0; r < 7; r++) { ctx.beginPath(); for (let x = VX; x <= VX + VW; x += 16) { const y = 30 + r * 60 + Math.sin(x / 40 + r * 2.1) * 3; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        if (sc.channel) drawChannel(ctx, C);
        // trajectoires prévues (pointillés) en prévisualisation
        if (mode === 'preview') {
          ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.4;
          boats.forEach(b => { ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.sin(b.h * D2R) * 230, b.y - Math.cos(b.h * D2R) * 230); ctx.stroke(); });
          ctx.restore();
        } else {
          ctx.save(); ctx.setLineDash([3, 5]); ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.4;
          trails.forEach(t => { ctx.beginPath(); t.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
          ctx.restore();
        }
        boats.forEach((b, i) => {
          const showHint = hint || answered;
          if (b.type === 'sail') {
            const awa = S.apparent(5, b.h, 12, sc.twd).awa;
            const tr = S.trim(awa);
            const nearWind = Math.abs(S.twa(b.h, sc.twd)) < 36;
            api.drawBoatTop(ctx, { x: b.x, y: b.y, heading: b.h, scale: 0.55, boom: tr, genoa: tr, color: i === 0 ? '#ffffff' : C.yellow, mainFlap: nearWind || b.v < 4, genoaFlap: nearWind || b.v < 4 });
          } else if (b.type === 'motor' && b.biwi) {
            api.drawBoatTop(ctx, { x: b.x, y: b.y, heading: b.h, scale: 0.55, boom: false, genoa: false, color: '#ffffff' });
            drawWake(ctx, C, b);
          } else if (b.type === 'motor') {
            drawMotor(ctx, C, b);
          } else {
            drawCargo(ctx, C, b);
          }
          // étiquette
          let txt = b.biwi ? 'BiWi' : { sail: 'Voilier', motor: 'Bateau à moteur', cargo: 'Cargo' }[b.type];
          if (b.type === 'sail' && showHint) txt += ' · ' + S.amures(S.twa(b.h0, sc.twd)) + ' amures';
          if (b.biwi && b.type === 'motor') txt += ' · moteur';
          drawTag(ctx, C, b.x, b.y - (b.type === 'cargo' ? 0 : 0), txt, b);
        });
        drawWindArrow(ctx, C, sc.twd, VX + 58, 50);
        ctx.restore();
      }
      function drawTag(ctx, C, x, y, txt, b) {
        ctx.font = fsz(ctx, 12, '700', '"Source Sans 3", sans-serif'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(txt).width + 12;
        const ty = y + (b.type === 'cargo' ? 0 : 0) - (b.type === 'cargo' ? 0 : 0);
        let px = clamp(x, VX + w / 2 + 4, VX + VW - w / 2 - 4), py = clamp(b.biwi ? ty + 46 : ty - 46, 14, SIM_H - 14);
        if (b.type === 'cargo') { px = clamp(x + 70, VX + w / 2 + 4, VX + VW - w / 2 - 4); py = clamp(y, 14, SIM_H - 14); }
        ctx.fillStyle = C.card; ctx.globalAlpha = 0.88;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px - w / 2, py - 10, w, 20, 6) : ctx.rect(px - w / 2, py - 10, w, 20); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.fillText(txt, px, py + 0.5);
        ctx.textBaseline = 'alphabetic';
      }
      setup(0);
      root.__securite = { SCENARIOS, order, simulate };
      api.callout(body, 'retenir', '<b>Voilier contre voilier</b> : amures différentes, <b>bâbord amures s\'écarte</b> (règle 12) ; même amure, <b>le bateau au vent s\'écarte</b> ; le bateau qui <b>rattrape</b> s\'écarte toujours (règle 13). <b>Moteur</b> : il s\'écarte d\'un voilier (règle 18), sauf dans un chenal où le voilier ne gêne pas un gros navire (règle 9) ; face à face, chacun sur tribord (règle 14) ; en croisement, celui qui voit l\'autre sur son tribord s\'écarte (règle 15). <b>Privilégié</b> ne veut pas dire aveugle : si l\'autre ne manœuvre pas, tu agis (règle 17).');
    })();

    /* ======================= 5. Les bons réflexes ======================= */
    (function sec5() {
      const body = api.section(root, 'Les bons réflexes', { lead: 'Le mémo avant chaque sortie' });
      api.say(body, 'marie', 'La sécurité, ce sont surtout de petites habitudes avant et pendant la sortie. Coche ce que tu fais à chaque fois : ta liste est enregistrée sur cet appareil.');
      const LIST = [
        ['Regarder la météo et la marée', 'Vent et force prévus (Beaufort), état de la mer, heure de la pleine mer : un débutant sort jusqu\'à force 4.'],
        ['Dire à quelqu\'un à terre où l\'on va', 'Où, avec qui, à quelle heure on rentre. Si on ne rentre pas, il sait qui appeler : le 196.'],
        ['Mettre les gilets', 'Réglés et sous-cutales bouclées. Les enfants toujours ; tous la nuit, par mauvais temps ou seuls sur le pont.'],
        ['S\'attacher dès que ça bouge', 'Harnais et longe, accrochés à la ligne de vie, avant de quitter le cockpit.'],
        ['Crème solaire, eau, casquette', 'Le soleil et le vent fatiguent. On boit avant d\'avoir soif et on mange un peu.'],
        ['Mal de mer : regarder l\'horizon', 'Les yeux sur l\'horizon, pas sur la carte ou le téléphone. Respirer l\'air frais.'],
        ['Rester dehors, dans le cockpit', 'L\'air frais aide ; la cabine fermée aggrave. On s\'assied, on ne descend pas.'],
        ['Prendre la barre', 'Barrer occupe le cerveau et soulage : si tu te sens mal, demande la barre.']
      ];
      const saved = new Set(api.store.get('securite.check', []));
      const bar = h('div', { class: 'securite-bar' }, h('i'));
      const cnt = h('div', { class: 'securite-meta' });
      const wrap = h('div', { class: 'securite-check' });
      body.append(cnt, bar, wrap);
      function upd() {
        cnt.innerHTML = '<span>' + saved.size + ' / ' + LIST.length + ' réflexes</span><span>' + (saved.size === LIST.length ? 'Prêt à appareiller' : '') + '</span>';
        bar.firstChild.style.width = (saved.size / LIST.length * 100) + '%';
      }
      LIST.forEach(([t, d], i) => {
        const cb = h('input', { type: 'checkbox', id: 'securite-ck' + i });
        cb.checked = saved.has(i);
        const lab = h('label', { class: cb.checked ? 'on' : '', for: 'securite-ck' + i }, cb, h('span', null, h('b', null, t), h('small', null, d)));
        cb.addEventListener('change', () => {
          if (cb.checked) saved.add(i); else saved.delete(i);
          lab.classList.toggle('on', cb.checked);
          api.store.set('securite.check', Array.from(saved));
          upd();
        });
        wrap.append(lab);
      });
      upd();
      api.callout(body, 'retenir', 'Avant de partir : <b>météo, quelqu\'un à terre prévenu, gilets, harnais</b>. En mer : <b>on s\'attache dès que ça bouge</b>, on boit, on se protège du soleil. Mal de mer : <b>horizon, dehors, barre</b>.');
    })();

    /* ======================= 6. Quiz ======================= */
    (function sec6() {
      const body = api.section(root, 'Quiz', { lead: 'Chef de quart : 60 % pour le badge' });
      api.quiz(body, 'securite');
    })();

    return () => { killers.forEach(k => { try { k(); } catch (e) {} }); };
  }
});

/* ---------- dessins partagés ---------- */
/* police du canvas : jamais moins de 13 px à l'écran */
function fsz(ctx, px, wt, fam) {
  const cv = ctx.canvas, lw = cv.__lw || 0, cw = cv.clientWidth || 0;
  const ratio = lw && cw ? cw / lw : 1;
  return wt + ' ' + Math.round(Math.max(px, 13 / ratio) * 10) / 10 + 'px ' + fam;
}
function drawWindArrow(ctx, C, twd, x, y) {
  const to = (twd + 180) * D2R;
  const dx = Math.sin(to), dy = -Math.cos(to);
  ctx.save();
  ctx.fillStyle = C.card; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.fillStyle = C.accent; ctx.lineWidth = 3;
  const x0 = x - dx * 16, y0 = y - dy * 16, x1 = x + dx * 14, y1 = y + dy * 14;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const a = Math.atan2(dy, dx);
  ctx.beginPath(); ctx.moveTo(x1 + dx * 6, y1 + dy * 6);
  ctx.lineTo(x1 + Math.cos(a + 2.5) * 9, y1 + Math.sin(a + 2.5) * 9); ctx.lineTo(x1 + Math.cos(a - 2.5) * 9, y1 + Math.sin(a - 2.5) * 9); ctx.closePath(); ctx.fill();
  const txt = 'Vent de ' + windName(twd);
  ctx.font = fsz(ctx, 11, '700', '"Source Sans 3", sans-serif'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 10;
  ctx.fillStyle = C.card; ctx.globalAlpha = 0.9; ctx.fillRect(x - w / 2, y + 33, w, 16); ctx.globalAlpha = 1;
  ctx.fillStyle = C.ink; ctx.fillText(txt, x, y + 41);
  ctx.restore();
}
function drawChannel(ctx, C) {
  const x0 = 265, x1 = 375;
  ctx.save();
  ctx.fillStyle = C.seaDeep; ctx.globalAlpha = 0.55; ctx.fillRect(x0, 0, x1 - x0, SIM_H); ctx.globalAlpha = 1;
  ctx.setLineDash([10, 8]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0, SIM_H); ctx.moveTo(x1, 0); ctx.lineTo(x1, SIM_H); ctx.stroke();
  ctx.setLineDash([]); ctx.fillStyle = C.inkSoft; ctx.font = fsz(ctx, 12, '700', '"Barlow Condensed", sans-serif'); ctx.textAlign = 'center';
  ctx.translate(320, 30); ctx.rotate(-Math.PI / 2 * 0); ctx.fillText('CHENAL', 0, 0);
  ctx.restore();
}
function drawWake(ctx, C, b) {
  if (b.v < 3) return;
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.h * D2R);
  ctx.strokeStyle = C.card; ctx.globalAlpha = 0.7; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, 33); ctx.lineTo(-14, 60); ctx.moveTo(6, 33); ctx.lineTo(14, 60); ctx.stroke();
  ctx.restore();
}
function drawMotor(ctx, C, b) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.h * D2R);
  ctx.beginPath();
  ctx.moveTo(0, -27); ctx.bezierCurveTo(10, -12, 11, 8, 10, 24); ctx.lineTo(-10, 24); ctx.bezierCurveTo(-11, 8, -10, -12, 0, -27); ctx.closePath();
  ctx.fillStyle = C.babord; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = C.card; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.lineTo(7, 14); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillRect(-5, -2, 10, 3);
  ctx.restore();
  drawWake(ctx, C, { x: b.x, y: b.y, h: b.h, v: b.v });
}
function drawCargo(ctx, C, b) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.h * D2R);
  ctx.beginPath();
  ctx.moveTo(0, -80); ctx.bezierCurveTo(16, -62, 17, -40, 17, -20); ctx.lineTo(17, 70); ctx.lineTo(-17, 70); ctx.lineTo(-17, -20); ctx.bezierCurveTo(-17, -40, -16, -62, 0, -80); ctx.closePath();
  ctx.fillStyle = C.inkSoft; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  const cols = [C.babord, C.yellow, C.tribord, C.accent];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = cols[(r + c * 2) % 4]; ctx.globalAlpha = 0.85; ctx.fillRect(-14 + c * 15, -45 + r * 19, 13, 17); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.card; ctx.fillRect(-13, 40, 26, 26); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(-13, 40, 26, 26);
  ctx.restore();
}

/* simulation sans dessin (tests) : distance minimale BiWi / autre, avec la manœuvre correcte */
function simulate(sc, resolve) {
  const mk = (def, type) => {
    const s = def.start || { x: sc.M.x - Math.sin(def.h * D2R) * def.v * sc.T, y: sc.M.y + Math.cos(def.h * D2R) * def.v * sc.T };
    return { type, x: s.x, y: s.y, x0: s.x, y0: s.y, h: def.h, h0: def.h, v: def.v, v0: def.v };
  };
  const b = [mk(sc.biwi, 'biwi'), mk(sc.other, sc.other.type)];
  const g = { turn: sc.turn, slow: sc.slow };
  const gw = [sc.gw === 'biwi' || sc.gw === 'both' ? g : null, sc.gw === 'other' || sc.gw === 'both' ? g : null];
  const dt = 1 / 60; let min = 1e9, maxXBiwi = -1e9, tt = 0, minAt = 0;
  for (let t = 0; t < (resolve ? 9 : sc.T); t += dt) {
    tt = t;
    b.forEach((x, i) => {
      if (resolve && gw[i]) {
        if (t > 0.4) x.h += clamp(x.h0 + gw[i].turn - x.h, -40 * dt, 40 * dt);
        if (t > 0.3) x.v += (x.v0 * gw[i].slow - x.v) * Math.min(1, dt * 1.5);
      }
      x.x += Math.sin(x.h * D2R) * x.v * dt; x.y -= Math.cos(x.h * D2R) * x.v * dt;
    });
    const d = Math.hypot(b[0].x - b[1].x, b[0].y - b[1].y);
    if (d < min) { min = d; minAt = t; }
    maxXBiwi = Math.max(maxXBiwi, b[0].x);
  }
  return { min, minAt, maxXBiwi, end: b.map(x => ({ x: x.x, y: x.y, h: x.h })) };
}
})();
