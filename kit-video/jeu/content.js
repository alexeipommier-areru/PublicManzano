window.CONTENT = {
characters: [
{ id:"intendant", name:"Maître Odon", role:"intendant du domaine", color:"#6b4a8a", hat:"cap", when:{}, arrival:"Maître Odon vous attend sur le perron, un parchemin sous chaque bras." },
{ id:"fermiere", name:"Berthe Lavande", role:"fermière", color:"#c98a3c", hat:"hood", when:{minPop:4}, arrival:"Berthe Lavande arrive avec une vache têtue et une charrette qui grince." },
{ id:"bucheron", name:"Gaspard Hache", role:"bûcheron", color:"#3f6b3a", hat:"cap", when:{minPop:3}, arrival:"Gaspard Hache sort de la forêt, une hache sur l'épaule et des brindilles dans la barbe." },
{ id:"enfant", name:"Pimprenelle", role:"enfant curieuse", color:"#d9604f", hat:"none", when:{minPop:6}, arrival:"Une petite fille aux genoux écorchés vous suit depuis une heure. Elle s'appelle Pimprenelle." },
{ id:"marchand", name:"Ostrogoth le Colporteur", role:"marchand itinérant", color:"#8a5a2b", hat:"hood", when:{minPop:5, minDay:3}, arrival:"Ostrogoth le Colporteur déballe une charrette qui contient, jure-t-il, « tout ce dont vous rêvez »." },
{ id:"herboriste", name:"Sylvène", role:"herboriste", color:"#4f8a6a", hat:"hood", when:{minPop:8}, arrival:"Sylvène, l'herboriste, s'installe en lisière du bois, entourée de bouquets suspendus." },
{ id:"soeur", name:"Sœur Aldegonde", role:"sœur de la chapelle", color:"#e8e2d0", hat:"hood", when:{minPop:10}, arrival:"Sœur Aldegonde arrive à pied, un livre de prières dans une main et un fromage dans l'autre." },
{ id:"capitaine", name:"Capitaine Isaure", role:"capitaine de la garde", color:"#8a2f36", hat:"helmet", when:{minPop:12}, arrival:"Le capitaine Isaure franchit la route au pas cadencé, suivie de trois recrues et d'une chèvre." },
{ id:"barde", name:"Lucien Trille", role:"barde", color:"#c0508a", hat:"cap", when:{minPop:12, minDay:8}, arrival:"On entend Lucien Trille avant de le voir : un luth, un chant, et une dispute avec son propre chapeau." },
{ id:"forgeron", name:"Brann Marteau-Roux", role:"forgeron", color:"#5a5a66", hat:"none", when:{tier:3}, arrival:"Brann Marteau-Roux traîne une enclume sur un traîneau et demande où l'on peut faire du bruit." },
{ id:"naine", name:"Dagna Pierre-Chaude", role:"émissaire de Khazbar", color:"#a14b2a", hat:"helmet", when:{tier:3, minPop:35}, arrival:"Une naine en cotte de mailles, envoyée par Khazbar, inspecte vos murs d'un air sceptique." },
{ id:"mage", name:"Maëlis", role:"mage", color:"#3a4fa8", hat:"wizard", when:{tier:4}, arrival:"Maëlis descend d'une lueur bleutée en s'excusant d'avoir roussi le portail." }
],

scenes: [
// ===== ODON : histoire principale =====
{ id:"odon_accueil", char:"intendant", when:{}, lines:[
"Monseigneur ! Bienvenue à Val-Clair. Oui, c'est ici. Oui, le toit du manoir était plus haut dans mes souvenirs. Il a dû partir de lui-même.",
"Votre père vous lègue un manoir fatigué, quelques champs en friche, et une réputation... disons « atypique ». Tout reste à faire.",
"Un seigneur sans sujets n'est qu'un homme avec un grand chapeau. Il faut des maisons pour attirer des familles, puis des fermes pour les nourrir.",
"Commencez par deux maisons, Monseigneur. Cliquez sur un bâtiment, posez-le sur l'herbe, et laissez le charpentier faire. Il est lent, mais il est affectueux."],
choices:[
{ text:"Allons-y, Odon. Deux maisons, c'est parti.", effects:{ startQuest:"q_premiers_pas", setFlag:"odon_1" }, reply:"Voilà un seigneur qui ne perd pas de temps. Votre père aurait pleuré de joie. Ou de peur." },
{ text:"Dites-m'en d'abord un peu plus sur ce domaine.", effects:{ startQuest:"q_premiers_pas", setFlag:"odon_1", renom:1 }, reply:"Des collines douces, une rivière claire, et un mont qu'on évite de regarder trop longtemps. Mais chut, ça, c'est pour plus tard." }
]},
{ id:"odon_fermes", char:"intendant", when:{questDone:"q_premiers_pas"}, lines:[
"Bravo, Monseigneur ! Des murs, un toit : ce village a désormais une adresse. Reste un détail fâcheux : on ne mange pas du bois.",
"Il faut des fermes. Deux, pour commencer. Les gens qui ont faim sont charmants pendant une journée, puis ils deviennent... instructifs."],
choices:[
{ text:"Deux fermes, bien reçu.", effects:{ startQuest:"q_pain_quotidien", setFlag:"odon_2" }, reply:"Et n'oubliez pas : de la nourriture en réserve, c'est de la paix en conserve." }
]},
{ id:"odon_puits", char:"intendant", when:{questDone:"q_pain_quotidien"}, lines:[
"Les champs poussent, c'est parfait. Mais j'ai vu hier un villageois boire dans une flaque en la saluant poliment.",
"Un puits, Monseigneur. Il est temps d'avoir de l'eau qui ne soit pas un souvenir de pluie."],
choices:[
{ text:"Faites creuser ce puits.", effects:{ startQuest:"q_puits", setFlag:"odon_3" }, reply:"Je préviens les taupes qu'elles perdent un chantier." }
]},
{ id:"odon_dette", char:"intendant", when:{minDay:6, flag:"odon_3", notFlag:"dette_payee"}, lines:[
"Monseigneur, un détail que j'espérais vous cacher jusqu'à votre mariage. Votre père devait vingt pièces d'or au comte de Valmont.",
"Aldéric de Valmont me les réclame par un courrier à l'encre un peu trop appuyée. Il dit que c'est « amical ». Il a souligné « amical » trois fois."],
choices:[
{ text:"Payez-le : 20 or. Je ne veux pas de querelle.", effects:{ res:{or:-20}, renom:4, setFlag:"dette_payee", relation:{valmont:+8} }, reply:"Noble geste, Monseigneur. Le comte va sûrement l'encadrer. Et en tirer des conclusions sur votre bourse." },
{ text:"Dites-lui que je paierai quand le village tiendra debout.", effects:{ setFlag:"dette_ajournee", relation:{valmont:-6}, bonheur:+2 }, reply:"Audacieux. Je rédige une lettre pleine de promesses vagues. C'est mon art." }
]},
{ id:"odon_village", char:"intendant", when:{tier:2}, lines:[
"Quinze âmes, Monseigneur ! Val-Clair est officiellement un village. Le chroniqueur de Valmont devra changer le mot « hameau » dans ses moqueries.",
"Il y a une chose que les anciens racontent au coin du feu : sous le mont Brûlard dormirait le Wyrm de Cendre, un dragon plus vieux que le royaume.",
"Des histoires de grand-mères, bien sûr. Mais cette semaine, la vaisselle a tremblé deux fois. Et nous n'avons pas de géant sur le domaine. Je crois."],
choices:[
{ text:"Sornettes. Occupons-nous des sentiers du village.", effects:{ startQuest:"q_chemins", setFlag:"odon_village" }, reply:"Sagesse ou déni ? Les deux se ressemblent beaucoup en politique. Des chemins, donc." },
{ text:"Notez les secousses. Je veux tout savoir.", effects:{ startQuest:"q_chemins", setFlag:"odon_village", renom:2 }, reply:"Je les consigne. J'ai déjà un carnet pour les choses inquiétantes ; il est plus épais que celui des bonnes nouvelles." }
]},
{ id:"odon_secousses", char:"intendant", when:{tier:2, flag:"odon_village", minDay:12}, lines:[
"Monseigneur, ce matin les poules ont pondu des œufs tout chauds. Pas cuits, seulement tièdes, mais cela m'a donné à réfléchir.",
"Les bergers disent que le sol du mont Brûlard est tiède aussi. Et que les corbeaux ont déserté la pente est."],
choices:[
{ text:"Placez des guetteurs là-haut.", effects:{ res:{or:-10}, renom:1, setFlag:"odon_guetteurs" }, reply:"Des guetteurs, bien. Je choisirai des volontaires, c'est-à-dire des gens qui ne connaissent pas encore la paie." },
{ text:"Offrons un banquet aux bergers pour les rassurer.", effects:{ res:{nourriture:-15}, bonheur:+6 }, reply:"Le ventre plein est un excellent remède contre les prophéties. Provisoire, mais efficace." }
]},
{ id:"odon_bourg", char:"intendant", when:{tier:3}, lines:[
"Un bourg, Monseigneur ! Avec un marché et tout ! Je dois vous avouer que j'ai pleuré dans ma soupe en lisant le décret.",
"Hélas, tout ce qui grandit attire les regards : Valmont, Khazbar, la sylve d'Aelwen... Chacun veut savoir quel genre de seigneur vous êtes.",
"Autre chose : des cendres sont tombées sur la lessive de ce matin. Il n'y a aucun feu à vingt lieues. Je dis cela sans y attacher d'importance. J'y attache beaucoup d'importance."],
choices:[
{ text:"Amassons un trésor pour affronter l'avenir.", effects:{ startQuest:"q_tresor", setFlag:"odon_bourg" }, reply:"Un coffre bien rempli apaise les nerfs et fait taire les créanciers. Au travail." },
{ text:"Les cendres, ce sont les cheminées de la forge, non ?", effects:{ startQuest:"q_tresor", setFlag:"odon_bourg", bonheur:+3 }, reply:"Je veux bien le croire, Monseigneur. Je le croirai fort, même." }
]},
{ id:"odon_betail", char:"intendant", when:{tier:3, flag:"odon_bourg", minDay:25}, lines:[
"Monseigneur, trois vaches ont disparu de la pâture nord. Pas de traces de loup. Pas de traces de voleurs. Seulement un cercle d'herbe roussie.",
"Le fermier Hugon jure qu'il a vu une ombre « pas du tout bovine » filer vers le mont. Il refuse de dormir sans sa fourche."],
choices:[
{ text:"Doublez les rondes de nuit.", effects:{ res:{or:-15}, setFlag:"betail_ronde", renom:2 }, reply:"Les rondes de nuit, Monseigneur, c'est des gens fatigués avec des lanternes. Mais cela rassure." },
{ text:"Remboursons Hugon et n'en parlons plus.", effects:{ res:{or:-10}, bonheur:+4, setFlag:"betail_paye" }, reply:"Il a pleuré en recevant l'or. Il aimait ces vaches. Il leur avait donné des prénoms. L'une s'appelait Duchesse." }
]},
{ id:"odon_ville", char:"intendant", when:{tier:4}, lines:[
"Quatre-vingts habitants et une forge qui chante : Val-Clair est une ville, Monseigneur. Je me sens jeune. Mon genou, lui, me contredit.",
"Mais le mont Brûlard fume maintenant chaque matin. Les anciens parlent du Réveil. La chapelle est pleine, et la taverne aussi, ce qui est un très mauvais signe.",
"Il nous faut des remparts. De vrais murs, de pierre, pas de ces palissades qui rappellent un parc à moutons."],
choices:[
{ text:"Que l'on bâtisse un mur d'enceinte.", effects:{ startQuest:"q_remparts", setFlag:"odon_ville", renom:3 }, reply:"Un bon mur, c'est une conversation entre la ville et la peur. Il parle fort." }
]},
{ id:"odon_cendre", char:"intendant", when:{tier:4, flag:"odon_ville", minDay:60}, lines:[
"Monseigneur, la nuit dernière le ciel du nord était rouge. Pas un rouge de crépuscule : un rouge de chaudron qui bout.",
"J'ai relu les vieilles chroniques. Le Wyrm de Cendre, dit-on, se réveille quand une cité devient assez riche pour valoir la peine d'être brûlée.",
"Je ne dis pas que c'est notre faute. Je dis simplement que nous avons peut-être été trop doués."],
choices:[
{ text:"Alors soyons prêts. Rassemblez tout ce qu'il faut.", effects:{ buff:{id:"inspiration", days:2}, setFlag:"odon_cendre", renom:2 }, reply:"Voilà le courage que votre père n'a jamais eu, faute de budget. Je vais préparer les inventaires." },
{ text:"Prions pour que la chronique exagère.", effects:{ bonheur:+4, setFlag:"odon_cendre" }, reply:"Prier ne coûte rien, c'est son principal avantage. Je prierai aussi, en fixant le mur." }
]},
{ id:"odon_cite", char:"intendant", when:{tier:5}, lines:[
"Monseigneur... Cent cinquante habitants, une cathédrale, une cité. Je m'attendais à mourir avant de voir cela. Je m'en réjouis, et je m'en inquiète.",
"Sentez-vous ? Le sol bat comme un cœur. Le mont Brûlard s'ouvre, Monseigneur. Le Wyrm de Cendre est réveillé.",
"Toutes les cloches vont sonner. Le capitaine Isaure vous attend sur le rempart. Quoi que vous décidiez, je reste à vos côtés, genou compris."],
choices:[
{ text:"Aux remparts ! Que tous les bras valides me suivent !", effects:{ raid:60, setFlag:"wyrm_reveille", startQuest:"q_cite_defendue", bonheur:+5 }, reply:"Voilà un seigneur, Monseigneur ! Les gens vous suivront jusqu'au feu. Et, avec un peu de chance, pas dedans." },
{ text:"Sonnez le tocsin et ouvrez les réserves à tous.", effects:{ raid:60, setFlag:"wyrm_reveille", startQuest:"q_cite_defendue", res:{nourriture:-30}, buff:{id:"benediction", days:2} }, reply:"On ne combat pas le ventre vide, Monseigneur. La cité bénit votre générosité. Maintenant, courons." }
]},
{ id:"odon_epilogue", char:"intendant", when:{flag:"wyrm_vaincu"}, lines:[
"Il est parti, Monseigneur. Le Wyrm de Cendre a replongé dans son sommeil, ou dans la honte. Val-Clair tient debout, ses murs noircis mais fiers.",
"Les chroniqueurs de Valmont écrivent déjà que vous êtes un héros. Ils ajoutent « discutable » en marge, mais c'est leur façon de dire merci.",
"Je me souviens du jour où nous avions un manoir sans toit et trois poules. Regardez-nous maintenant. Votre père serait si fier. Et un peu jaloux.",
"La cité est à vous, Monseigneur. Bâtissez-la plus grande encore."],
choices:[
{ text:"Merci, Odon. Sans vous, rien de tout cela n'existerait.", effects:{ renom:10, bonheur:+10, buff:{id:"fete", days:3} }, reply:"Chut, Monseigneur, vous allez me faire pleurer dans mon parchemin." }
]},

// ===== BERTHE, fermière =====
{ id:"berthe_vache", char:"fermiere", when:{minPop:4}, lines:[
"Monseigneur, je suis Berthe. Veuve depuis deux hivers, avec une dette chez le meunier de Valmont et une vache qui m'obéit une fois sur trois.",
"Elle s'appelle Marguerite et elle me hait avec élégance. Mais elle donne du lait, et ici j'ai entendu dire qu'on prête les terres au mérite.",
"Je ne demande qu'un coin d'herbe et quelques graines pour semer. Je les rendrai au centuple, ou au moins au quintuple."],
choices:[
{ text:"Prenez ces graines, Berthe. Offertes.", effects:{ res:{nourriture:-10}, bonheur:+4, setFlag:"berthe_1", renom:1 }, reply:"Que le ciel vous bénisse, Monseigneur ! Marguerite aussi, mais elle ne le dira pas." },
{ text:"Je vous avance les graines, vous les rendrez à la récolte.", effects:{ res:{nourriture:-10}, setFlag:"berthe_1" }, reply:"Marché conclu. Je rembourse toujours, même les gens qui ne me l'ont pas demandé." }
]},
{ id:"berthe_marguerite", char:"fermiere", when:{flag:"berthe_1", building:"ferme"}, lines:[
"Monseigneur, Marguerite est malade. Elle ne mâche plus que d'un côté et elle me regarde avec des yeux d'orpheline.",
"L'herboriste n'est pas encore là. Le vétérinaire de Valmont demande dix pièces d'or pour un coup d'œil. Un coup d'œil, Monseigneur !"],
choices:[
{ text:"Payez-le. Sauvez Marguerite. (10 or)", effects:{ res:{or:-10}, bonheur:+6, setFlag:"berthe_2", renom:1 }, reply:"Merci, merci ! Elle va guérir, je le sens. Elle m'a regardée de travers : c'est bon signe." },
{ text:"Essayez une tisane de ma cuisine.", effects:{ res:{nourriture:-5}, setFlag:"berthe_2", bonheur:-2 }, reply:"Je vais essayer, Monseigneur. Si elle fait la grimace, je ne serai pas certaine que c'est la maladie." }
]},
{ id:"berthe_grenier", char:"fermiere", when:{tier:2, flag:"berthe_2"}, lines:[
"Monseigneur, la dernière récolte a pourri sous la pluie, faute d'un lieu sec. Les rats sont devenus gras, et insolents.",
"Il nous faut un grenier. Un vrai, avec des murs épais et un chat dedans. Je connais un chat qui cherche du travail."],
choices:[
{ text:"Un grenier, vous l'aurez.", effects:{ startQuest:"q_grenier", setFlag:"berthe_3" }, reply:"Le chat s'appelle Général. Il a l'air d'un monsieur sérieux." }
]},
{ id:"berthe_gaspard", char:"fermiere", when:{flag:"gaspard_2", minDay:20}, lines:[
"Monseigneur... on dit que Gaspard le bûcheron vient chaque soir déposer des fagots devant ma porte. Sans un mot, sans frapper.",
"J'ai trouvé ce matin un petit cœur sculpté dans une bûche. Un cœur, Monseigneur ! Je suis veuve, pas aveugle. Que dois-je faire ?"],
choices:[
{ text:"Invitez-le à dîner. Un seigneur ne s'oppose pas à l'amour.", effects:{ bonheur:+8, setFlag:"berthe_gaspard", renom:1 }, reply:"Vous êtes un romantique incurable. Je ferai un pot-au-feu. Et je cacherai Marguerite, elle est jalouse." },
{ text:"Les affaires du cœur ne regardent pas le seigneur.", effects:{ setFlag:"berthe_gaspard" }, reply:"Vous avez raison. Mais je n'ai pas dit non à votre sourire, Monseigneur." }
]},
{ id:"berthe_fils", char:"fermiere", when:{tier:3, flag:"berthe_3"}, lines:[
"Monseigneur, mon fils Tibaut est revenu de la guerre du Nord. Il n'a plus de bottes, plus de sourire, et un regard qui traverse les murs.",
"Il ne veut plus tenir une épée. Mais il se lève à l'aube pour regarder le mont Brûlard. Il dit qu'il y entend des choses.",
"Que dois-je faire de lui ? Il ne me parle pas. Il ne rit plus."],
choices:[
{ text:"Qu'il travaille à la ferme, auprès de vous.", effects:{ res:{nourriture:+25}, bonheur:+4, setFlag:"tibaut_ferme" }, reply:"Merci, Monseigneur. La terre guérit mieux que n'importe quel prêtre. Même moins bavarde." },
{ text:"Je le recommande à Isaure : la garde a besoin de bras.", effects:{ bonheur:+2, renom:3, setFlag:"tibaut_garde" }, reply:"Une épée, encore... Mais il y sera utile, et en compagnie. Je préfère cela à la solitude." }
]},

// ===== GASPARD, bûcheron =====
{ id:"gaspard_arrivee", char:"bucheron", when:{minPop:3}, lines:[
"Euh. Monseigneur. Bonjour. Je suis Gaspard. Je coupe du bois. Beaucoup. Je parle peu, les arbres aussi.",
"On m'a chassé du comté de Valmont parce que j'ai abattu le chêne du comte. Il était sur ma route. Il me gênait. Il m'a regardé de travers.",
"Si vous me donnez une scierie... enfin, un coin pour travailler, vous aurez du bois pour mille maisons."],
choices:[
{ text:"Bienvenue. Du bois, il m'en faut justement.", effects:{ startQuest:"q_bois", setFlag:"gaspard_1" }, reply:"Merci. Je coupe pas les arbres qu'on aime. Seulement ceux qui gênent." }
]},
{ id:"gaspard_fagots", char:"bucheron", when:{questDone:"q_bois"}, lines:[
"Monseigneur, je voudrais vous demander un conseil. Pas sur les arbres. Sur une femme. Berthe. La fermière.",
"Je lui dépose du bois chaque soir. Elle ne dit rien. Moi non plus. On a une conversation très profonde, je crois.",
"Je lui ai sculpté un petit cœur. J'ai ensuite voulu le reprendre. Trop tard, elle l'avait vu."],
choices:[
{ text:"Courage, Gaspard. Offrez-lui des fleurs, pas des fagots.", effects:{ bonheur:+3, setFlag:"gaspard_2" }, reply:"Des fleurs. Oui. Je sais où en trouver. Il y a un massif d'orties au nord, c'est joli aussi." },
{ text:"Laissez-lui le temps. Les arbres aussi, ça pousse lentement.", effects:{ bonheur:+2, setFlag:"gaspard_2" }, reply:"Vous parlez comme un arbre, Monseigneur. C'est un compliment." }
]},
{ id:"gaspard_chene", char:"bucheron", when:{tier:2, flag:"gaspard_1", minDay:18}, lines:[
"Monseigneur. Au bord de la sylve, il y a un chêne énorme. Mille ans, au moins. Son bois ferait trois maisons et un pont.",
"Mais il y a des rubans elfiques accrochés aux branches. Des rubans d'argent. Les elfes aiment ce chêne. Je ne sais pas si je dois couper."],
choices:[
{ text:"Coupez-le : la ville a besoin de bois.", effects:{ res:{bois:+80}, relation:{aelwen:-12}, setFlag:"chene_coupe" }, reply:"Ça va craquer fort. Je m'excuse auprès de lui d'abord, ça se fait." },
{ text:"Laissez-le debout. Respect aux anciens.", effects:{ relation:{aelwen:+10}, bonheur:+3, setFlag:"chene_epargne" }, reply:"Je suis content. Je lui ai déjà parlé. Il a dit merci. Enfin, il a bruissé." }
]},
{ id:"gaspard_hache", char:"bucheron", when:{tier:3, flag:"gaspard_1", minRes:{bois:100}}, lines:[
"Monseigneur, ma hache est cassée. Elle me suit depuis vingt ans, elle s'appelle Brigitte. Je ne peux pas la remplacer par n'importe quoi.",
"Le forgeron dit qu'il peut la réparer avec un alliage spécial. Ça coûte du fer et de l'or, mais Brigitte le mérite."],
choices:[
{ text:"Réparez Brigitte. (10 or)", effects:{ res:{or:-10, bois:+40}, bonheur:+3, buff:{id:"inspiration", days:1} }, reply:"Merci. Je lui ai promis qu'on ne se séparerait jamais. Elle a dit « tchak ». C'est oui." },
{ text:"Prenez une hache neuve, c'est moins sentimental.", effects:{ res:{or:-4}, bonheur:-2 }, reply:"Bon. Je la tiendrai, je ne l'aimerai pas, mais je la tiendrai." }
]},

// ===== PIMPRENELLE, enfant =====
{ id:"pim_questions", char:"enfant", when:{minPop:6}, lines:[
"Bonjour Monseigneur ! Pourquoi vous avez un chapeau ? Pourquoi les poules ne volent pas ? Pourquoi le mont a une cheminée ?",
"Maman dit que je pose trop de questions. Papa dit que c'est le début de la sagesse. Moi je dis que je veux tout savoir.",
"Vous voulez bien que je fasse l'inspection du domaine avec vous ? Je suis très sérieuse. J'ai un carnet."],
choices:[
{ text:"Nommée inspectrice officielle de Val-Clair !", effects:{ bonheur:+5, renom:1, setFlag:"pim_1" }, reply:"YOUPI ! Je note tout ! Première note : les moutons ont des yeux bizarres !" },
{ text:"Pose tes questions à Maître Odon, il adore ça.", effects:{ setFlag:"pim_1", bonheur:+2 }, reply:"Il m'a déjà promis quarante réponses. J'en ai déjà cinquante-et-une en réserve." }
]},
{ id:"pim_grotte", char:"enfant", when:{flag:"pim_1", tier:2}, lines:[
"Monseigneur ! J'ai trouvé une grotte au pied du mont Brûlard, avec un mur tout chaud. Chaud comme un pain ! Et il y avait de la cendre noire.",
"J'ai mis ma main dessus et le mur a respiré. Je jure ! Il a fait « fouuuuu ». Après, j'ai couru. Je ne suis pas bête, quand même.",
"Maman dit que je n'ai pas le droit d'y retourner. Mais j'ai pris des notes."],
choices:[
{ text:"Bravo, Pimprenelle. Mais promets de ne plus y aller.", effects:{ setFlag:"pim_grotte", renom:2, bonheur:+2 }, reply:"Promis ! Mais je croise les doigts. Les deux mains, même." },
{ text:"Montre-moi tes notes. Ça pourrait être important.", effects:{ setFlag:"pim_grotte", bonheur:+3 }, reply:"Voilà ! J'ai dessiné le mur, la cendre, et un grand œil. Je crois que je l'ai rêvé, l'œil." }
]},
{ id:"pim_peche", char:"enfant", when:{flag:"pim_1", minPop:20}, lines:[
"Monseigneur, y a des poissons dans la rivière ! Gros comme ça ! Je les ai comptés, ils sont soixante-deux, plus un qui boude.",
"Si on construisait un coin de pêche, on aurait de quoi manger tout l'hiver. Et moi, je pourrais tenir la canne. Pour surveiller."],
choices:[
{ text:"Une cabane de pêche, très bonne idée !", effects:{ startQuest:"q_peche", setFlag:"pim_peche" }, reply:"Je suis la cheffe pêcheuse ! Je prends ma canne ! Elle est en bois ! Comme toutes les cannes !" }
]},
{ id:"pim_griffon", char:"enfant", when:{tier:3, flag:"pim_grotte"}, lines:[
"Monseigneur, quand je serai grande, je serai capitaine des griffons ! Il y en a un qui vit sur la falaise. Il m'a regardée avec un seul œil !",
"Maman dit que les griffons mangent les enfants. J'ai dit que moi, j'ai un goût amer. Elle a ri. Elle riait peu, avant."],
choices:[
{ text:"Promets-moi de ne jamais l'approcher seule.", effects:{ bonheur:+3, setFlag:"pim_griffon" }, reply:"D'accord ! Mais je lui ai laissé un morceau de lard. Pour être polie." },
{ text:"Quand tu seras grande, je te financerai un nid !", effects:{ bonheur:+6, res:{or:-5}, setFlag:"pim_griffon", renom:1 }, reply:"C'est la plus belle phrase du monde ! Je vais l'écrire ! Avec une plume de griffon !" }
]},

// ===== OSTROGOTH, marchand =====
{ id:"ostro_arrivee", char:"marchand", when:{minPop:5, minDay:3}, lines:[
"Seigneur ! Ostrogoth le Colporteur, pour vous servir et pour vous vendre. Regardez : une épée de dragon, authentique, un peu rouillée mais c'est la patine !",
"Je parcours tous les comtés avec cette charrette. Tout s'échange, tout se vend, tout se discute, sauf le prix de l'épée de dragon.",
"Votre village est jeune mais prometteur. Avec un vrai marché, je m'installerais volontiers. Les clients adorent les nouveautés."],
choices:[
{ text:"Un marché : voilà qui m'intéresse. À vous de m'aider.", effects:{ startQuest:"q_marche", setFlag:"ostro_1" }, reply:"Alors cela se fête ! Je vous fais cinquante pour cent de remise sur ma première promesse." },
{ text:"Gardez votre épée, Ostrogoth. Mais bienvenue.", effects:{ startQuest:"q_marche", setFlag:"ostro_1", bonheur:+2 }, reply:"Un seigneur lucide ! C'est rare. J'en tire quelques larmes d'admiration." }
]},
{ id:"ostro_trades", char:"marchand", when:{questDone:"q_marche"}, lines:[
"Ah, le marché ! Cinq échanges, Monseigneur, voilà ce qu'il faut pour que la rumeur monte le long des routes : « Val-Clair commerce ».",
"Le commerce, c'est comme le fromage : au début ça sent mauvais, mais au bout d'un moment, tout le monde en redemande."],
choices:[
{ text:"Faisons tourner ce marché !", effects:{ startQuest:"q_trades", setFlag:"ostro_2" }, reply:"Je vous prépare une liste de clients. Certains sont réels." }
]},
{ id:"ostro_amulette", char:"marchand", when:{flag:"ostro_2", tier:3}, lines:[
"Monseigneur, j'ai en réserve cent amulettes « contre dragons ». Pierres de rivière peintes, mais très convaincantes.",
"Les paysans les achèteraient, vous le savez. Le sentiment de sécurité, ça se vend. Je vous laisse une part, bien sûr."],
choices:[
{ text:"Vendez-les, mais en toute honnêteté : ce sont des porte-bonheur.", effects:{ res:{or:+25}, bonheur:+4, setFlag:"ostro_3" }, reply:"Honnêteté ? Hum, je dois rajuster mon discours. Mais soit, « porte-bonheur » ça sonne bien." },
{ text:"Pas de mensonge dans mon bourg. Brisez ce commerce.", effects:{ renom:4, bonheur:+2, setFlag:"ostro_3" }, reply:"Je suis offensé, mais aussi un peu soulagé. Je n'aimais pas ces amulettes. Elles puaient la peinture." }
]},
{ id:"ostro_guilde", char:"marchand", when:{tier:4, flag:"ostro_3"}, lines:[
"Seigneur, la ville est grande, mais elle est sans guilde ! Les marchands de Valmont paient trois fois plus de taxes qu'ici, vous le saviez ?",
"Si on fondait une guilde des marchands, on aurait les caravanes, les rumeurs, les prix. Et des bonnes nouvelles : j'en serais le premier président.",
"Une chose encore : j'ai croisé des bouviers qui fuyaient le nord. Ils disaient avoir vu quelque chose de très grand voler au-dessus des cendres."],
choices:[
{ text:"Fondons cette guilde, Ostrogoth.", effects:{ startQuest:"q_guilde", setFlag:"ostro_4" }, reply:"Je prépare mon discours inaugural. Il commence par « Mes amis, mes clients, mes créanciers »." }
]},

// ===== SYLVÈNE, herboriste =====
{ id:"sylvene_arrivee", char:"herboriste", when:{minPop:8}, lines:[
"Je suis Sylvène. Oui, celle dont on dit qu'elle parle aux corbeaux. Non, je ne mange pas d'enfants. Je préfère les champignons.",
"J'ai quitté Valmont après une fièvre que j'ai guérie et que le prêtre a condamnée. Il appelait cela « sorcellerie ». Moi, de la botanique.",
"Si vous m'acceptez, je vous apporterai des plantes qui soignent. En échange, je demande qu'on cesse de faire un signe de croix quand je passe."],
choices:[
{ text:"Soyez la bienvenue. Les remèdes nous seront précieux.", effects:{ startQuest:"q_tisane", setFlag:"sylvene_1", bonheur:+3 }, reply:"Alors commençons : une tisane de bienvenue pour tout le village. Il me faut un peu de nourriture pour la décoction." }
]},
{ id:"sylvene_rumeur", char:"herboriste", when:{questDone:"q_tisane"}, lines:[
"Monseigneur, un murmure circule : on dit que ma tisane était ensorcelée. Elle contenait de la menthe, du tilleul et une pincée d'humour. C'est tout.",
"Le fermier Hugon a refusé de boire. Les autres ont eu peur de lui déplaire. Je me sens... regardée."],
choices:[
{ text:"Je boirai une tasse en public, devant tout le village.", effects:{ bonheur:+7, renom:2, setFlag:"sylvene_2" }, reply:"Vous allez adorer le goût, et regretter le tilleul à la fin. Mais ça fera taire les langues." },
{ text:"Les rumeurs finissent par mourir. Laissez faire.", effects:{ setFlag:"sylvene_2", bonheur:-3 }, reply:"Vous êtes sage, ou pressé. Peu importe, je reste ici. J'ai déjà planté mes bruyères." }
]},
{ id:"sylvene_bosquet", char:"herboriste", when:{tier:3, flag:"sylvene_2"}, lines:[
"Monseigneur, il existe un bosquet ancien au creux du vallon. Les elfes y chantaient à une époque. Je crois qu'on peut le faire renaître.",
"Il faut des jardins autour, des soins, de la patience. Deux jardins de plantes rares, pour commencer. Alors, la magie reviendra.",
"Ce bosquet pourrait soigner, protéger, apaiser. Mais il demande qu'on lui parle avec respect."],
choices:[
{ text:"Deux jardins d'herbes rares : c'est parti.", effects:{ startQuest:"q_jardin", setFlag:"sylvene_3" }, reply:"Merci. Je leur chante déjà des berceuses. Les carottes sont sensibles." }
]},
{ id:"sylvene_mere", char:"herboriste", when:{questDone:"q_jardin"}, lines:[
"Monseigneur, je vous dois un aveu. Ma mère était une elfe de la sylve. Elle a quitté mon père avant ma naissance. On m'a appelée « la bâtarde de la forêt ».",
"Depuis que le bosquet fleurit, j'entends sa voix dans les feuilles. Elle me demande de pardonner. Je ne sais pas si j'en suis capable.",
"Auriez-vous une parole à adresser aux elfes d'Aelwen ? Je n'ose pas leur écrire moi-même."],
choices:[
{ text:"J'enverrai un messager pour leur parler de vous.", effects:{ startQuest:"q_aelwen", relation:{aelwen:+12}, setFlag:"sylvene_4", bonheur:+3 }, reply:"Vous êtes bon, Monseigneur. Les elfes sont lents à répondre. Ils pensent en siècles." },
{ text:"Votre histoire vous appartient. Je n'interviendrai pas.", effects:{ setFlag:"sylvene_4", relation:{aelwen:-3} }, reply:"Je comprends. Parfois il vaut mieux laisser les feuilles tomber toutes seules." }
]},
{ id:"sylvene_cendre", char:"herboriste", when:{tier:4, flag:"sylvene_3", minDay:50}, lines:[
"Monseigneur, mes plantes meurent d'un seul côté, celui qui regarde vers le mont. Les feuilles noircissent, les racines sont tièdes.",
"L'ancienne magie parle d'un souffle de feu qui monte dans la terre. J'ai fait un baume de protection : il ne guérit pas, mais il prévient.",
"Je vous en offre une dose pour chacun de vos soldats. Que le Wyrm tousse, pas qu'il brûle."],
choices:[
{ text:"Distribuez le baume à la garde.", effects:{ res:{nourriture:-15}, buff:{id:"benediction", days:2}, setFlag:"sylvene_5" }, reply:"Il sent le thym et la peur. C'est la bonne recette." }
]},

// ===== SŒUR ALDEGONDE =====
{ id:"aldegonde_arrivee", char:"soeur", when:{minPop:10}, lines:[
"Que la paix soit sur vous, Monseigneur. Je suis sœur Aldegonde. Je viens bâtir une chapelle, ou la reconstruire, ou simplement la poser quelque part.",
"On m'a dit qu'il y avait ici une vieille ruine sacrée où poussent des orties. Je préfère les orties aux prêches de Valmont.",
"Je ne demande pas de luxe : quatre murs, un autel, et un coin pour mon fromage. Il se bonifie avec les prières."],
choices:[
{ text:"Construisons cette chapelle ensemble.", effects:{ startQuest:"q_priere", setFlag:"aldegonde_1" }, reply:"Béni soit votre zèle. Et votre budget, avec un peu de chance." }
]},
{ id:"aldegonde_doute", char:"soeur", when:{questDone:"q_priere"}, lines:[
"Monseigneur, je dois me confesser, ce qui est étrange quand on est la confesseuse. J'ai perdu ma foi, un peu, cet hiver.",
"Une vieille femme est morte dans mes bras, sans que personne ne la pleure. Ses enfants n'étaient pas venus. J'ai crié contre le ciel. Le ciel n'a pas répondu.",
"Il me reste mon fromage, mon livre et ce village. Peut-être est-ce assez. Mais j'ai peur de ne plus savoir prier."],
choices:[
{ text:"Vos prières n'ont pas besoin d'être parfaites. Venez dîner avec nous.", effects:{ bonheur:+8, setFlag:"aldegonde_2", renom:1 }, reply:"Merci. Aujourd'hui, ma prière sera une soupe. Une bonne." },
{ text:"Offrons à la chapelle quelques cierges. Pour les âmes oubliées.", effects:{ res:{or:-8}, bonheur:+6, setFlag:"aldegonde_2", buff:{id:"benediction", days:1} }, reply:"Chaque flamme est une réponse, Monseigneur. J'allume la première pour la vieille femme." }
]},
{ id:"aldegonde_hommage", char:"soeur", when:{flag:"aldegonde_2", tier:3}, lines:[
"Monseigneur, les anciens parlent de héros tombés pour défendre Val-Clair autrefois. Aucune stèle, aucun nom, rien sur la colline.",
"J'aimerais une statue, ou un monument, pour que les enfants sachent d'où ils viennent. Une statue en pierre taillée, quatre-vingts blocs au moins.",
"On n'a pas de héros sans mémoire. Et la mémoire, ça pèse."],
choices:[
{ text:"Livrons la pierre. La mémoire sera sculptée.", effects:{ startQuest:"q_hommage", setFlag:"aldegonde_3" }, reply:"Et je trouverai un sculpteur. Il aura le sens du pathétique, sans le ridicule." }
]},
{ id:"aldegonde_manuscrit", char:"soeur", when:{tier:4, flag:"aldegonde_3", minDay:55}, lines:[
"Monseigneur, dans les archives de la chapelle, j'ai déniché un manuscrit moisi. Il décrit le Wyrm de Cendre : écailles grises, souffle de braise, sommeil de mille ans.",
"Le texte ajoute qu'un cœur uni peut lui résister. Pas un cœur courageux, un cœur uni. Je crois que cela signifie tout le village, ensemble.",
"Voulez-vous que je prêche cette parole le dimanche ? Le moral en profiterait."],
choices:[
{ text:"Prêchez-la. Que Val-Clair soit uni.", effects:{ bonheur:+10, setFlag:"aldegonde_4", buff:{id:"benediction", days:2} }, reply:"Je prêcherai avec ferveur, et sans fromage. Cela vous donne la mesure de mon sérieux." },
{ text:"Gardons le secret. Pas de panique.", effects:{ bonheur:-3, setFlag:"aldegonde_4", renom:2 }, reply:"Je me tairai, Monseigneur. Mais les secrets, comme le fromage, ne se gardent pas toujours." }
]},
{ id:"aldegonde_cathedrale", char:"soeur", when:{tier:4, flag:"aldegonde_4", minPop:70}, lines:[
"Monseigneur, la chapelle déborde. Les gens dorment sur les bancs, et un homme a fait sa sieste dans les fonts baptismaux.",
"Une cathédrale ! Haute, claire, avec des vitraux qui chantent. Ce serait la gloire de Val-Clair, et un refuge si les temps deviennent durs."],
choices:[
{ text:"Une cathédrale, voilà un grand dessein.", effects:{ startQuest:"q_cathedrale", setFlag:"aldegonde_5" }, reply:"Que Dieu et vos maçons vous bénissent. Dans cet ordre, si possible." }
]},

// ===== BRANN, forgeron =====
{ id:"brann_arrivee", char:"forgeron", when:{tier:3}, lines:[
"Brann Marteau-Roux, forgeron de métier et de tempérament. Je fuis une dette de quarante pièces à Valmont et une ex-femme qui lance des marteaux.",
"Je n'ai besoin que d'une enclume, du fer, et d'un seigneur qui n'est pas trop curieux sur mon passé.",
"Je forge des clous, des fers, des épées. Je forge aussi des excuses, mais ce n'est pas en vente."],
choices:[
{ text:"Votre passé est le vôtre. Trouvons du fer.", effects:{ startQuest:"q_mine", setFlag:"brann_1" }, reply:"Vous êtes un homme généreux, ou naïf. Dans les deux cas, je ne dirai rien." }
]},
{ id:"brann_dagna", char:"forgeron", when:{flag:"brann_1", tier:3, minPop:35}, lines:[
"Monseigneur, cette naine de Khazbar... Dagna. Elle a regardé mon marteau et a ricané. Ricané ! Mon marteau a dix-sept ans de service !",
"Elle dit que mes lames sont « jolies » et que c'est une insulte. Je veux lui prouver que l'acier humain vaut l'acier nain."],
choices:[
{ text:"Faites un duel de forge. (Offrez le fer, 20 pierre)", effects:{ res:{pierre:-20, fer:-10}, bonheur:+6, relation:{khazbar:+8}, setFlag:"brann_2" }, reply:"Un duel ? Oh oui. Je vais forger une lame qui chante. Elle va chanter faux, mais elle chantera." },
{ text:"Évitez-la. Nous avons besoin de leur amitié.", effects:{ relation:{khazbar:+4}, setFlag:"brann_2", bonheur:-2 }, reply:"Je grogne dans ma barbe. Mais je me tais devant elle. Enfin, je tâcherai." }
]},
{ id:"brann_forge", char:"forgeron", when:{flag:"brann_2", minDay:35}, lines:[
"Monseigneur, avec une vraie forge, je pourrais fondre des armes dignes d'une ville. Haut-fourneau, soufflets, grands marteaux : tout est possible.",
"Je ne vous promets pas la paix. Je vous promets des lames qui tiennent. Pour la paix, voyez les moines."],
choices:[
{ text:"Construisons la grande forge.", effects:{ startQuest:"q_forge", setFlag:"brann_3" }, reply:"Alors on va faire du bruit. Beaucoup. Prévenez les voisins." }
]},
{ id:"brann_epee", char:"forgeron", when:{questDone:"q_forge", flag:"brann_3"}, lines:[
"Monseigneur, la forge chante. J'ai une lame sur l'enclume, ma meilleure. Elle est destinée à quelqu'un de grand. Ou de têtu.",
"Je pense au capitaine Isaure. Mais aussi à vous. Qui doit la porter ? Une épée choisit rarement. Elle subit."],
choices:[
{ text:"Offrez-la à Isaure : elle protégera la ville.", effects:{ bonheur:+5, renom:2, setFlag:"epee_isaure" }, reply:"Bon choix. Elle l'a déjà dans les mains, d'ailleurs. Elle a failli me la prendre." },
{ text:"Gardez-la pour moi. Je la mériterai.", effects:{ renom:6, setFlag:"epee_seigneur", bonheur:-1 }, reply:"Alors je la polis. Et je la nomme... « Val-Clair ». Un beau nom pour une lame un peu vaniteuse." }
]},

// ===== ISAURE, capitaine =====
{ id:"isaure_arrivee", char:"capitaine", when:{minPop:12}, lines:[
"Capitaine Isaure, de la garde libre. Voici mes hommes : Roland, Perrin, et Bouc. Bouc est une chèvre, mais elle a plus de bravoure que Perrin.",
"Votre village est ouvert comme un livre de prières. Un pillard pourrait entrer par la porte, la fenêtre ou le poulailler.",
"Une palissade, Monseigneur. Une vraie. Je vous propose de la tracer moi-même, et de la défendre jusqu'au dernier clou."],
choices:[
{ text:"Faites. Je compte sur vous, Capitaine.", effects:{ startQuest:"q_palissade", setFlag:"isaure_1" }, reply:"Je ne vous décevrai pas. Et Bouc non plus, probablement." }
]},
{ id:"isaure_veille", char:"capitaine", when:{questDone:"q_palissade"}, lines:[
"La palissade est solide, Monseigneur. Mais une palissade sans guetteur, c'est un très long mur qui espère.",
"Une tour de guet permettrait de voir venir les loups, les bandits et les créanciers. Je ne dirai pas dans quel ordre je les redoute."],
choices:[
{ text:"Une tour de guet, accordé.", effects:{ startQuest:"q_veille", setFlag:"isaure_2" }, reply:"Merci. Perrin va enfin avoir un endroit où dormir en service." }
]},
{ id:"isaure_valmont", char:"capitaine", when:{flag:"isaure_2", minDay:30}, lines:[
"Monseigneur, un courrier de Valmont m'est parvenu. Le comte me propose le grade de commandante de sa garde, avec un salaire triple.",
"J'ai déserté ses rangs il y a quatre ans. Il avait ordonné de brûler un village de paysans. Je n'ai pas obéi. Je pense qu'il ne l'a jamais digéré.",
"Je veux rester. Mais je veux aussi que vous sachiez ce que je laisse derrière moi."],
choices:[
{ text:"Je double votre solde. Restez à Val-Clair.", effects:{ res:{or:-15}, setFlag:"isaure_3", bonheur:+3, relation:{valmont:-5} }, reply:"Ce n'est pas l'argent, mais je prends. Mon honneur coûte moins cher que celui du comte." },
{ text:"Votre choix vous appartient. Je ne vous retiendrai pas.", effects:{ setFlag:"isaure_3", renom:3 }, reply:"Vous êtes un homme rare. Je reste. Pas pour vous : pour les gens qui dorment derrière vos murs." }
]},
{ id:"isaure_defense", char:"capitaine", when:{flag:"isaure_3", building:"tour_guet", minDay:40}, lines:[
"Monseigneur, la tour a signalé deux fois des silhouettes sur la crête. Ce n'étaient pas des bandits. Trop grandes, trop silencieuses.",
"Si une attaque vient, je veux que la garde sache déjà se battre. Un peu de pratique, un peu de sang-froid. Et de quoi s'équiper."],
choices:[
{ text:"Entraînez la garde. Je financerai le matériel. (15 or)", effects:{ res:{or:-15, fer:-5}, setFlag:"isaure_4", startQuest:"q_defense" }, reply:"Alors nous serons prêts. Au moins mieux que les voisins." },
{ text:"Entraînez-la avec ce que nous avons.", effects:{ setFlag:"isaure_4", startQuest:"q_defense", bonheur:-2 }, reply:"Ce sera rustique. Les gens ont déjà vu pire. Surtout Perrin." }
]},
{ id:"isaure_caserne", char:"capitaine", when:{tier:4, flag:"isaure_4"}, lines:[
"La ville croît, Monseigneur, et ma garde ne suit pas. Nous sommes douze pour quatre-vingts habitants. Les chiffres ne sont pas de mon côté.",
"Je propose une caserne : un lieu où loger, former, soigner les soldats. Et où Bouc pourra enfin avoir sa propre mangeoire."],
choices:[
{ text:"Construisons la caserne.", effects:{ startQuest:"q_caserne", setFlag:"isaure_5" }, reply:"Je suis fière de servir un seigneur qui sait écouter. Je ne dis pas cela tous les jours." }
]},
{ id:"isaure_plan", char:"capitaine", when:{tier:5, flag:"isaure_5"}, lines:[
"Monseigneur, les murs sont posés, la garde est prête. Mais si le Wyrm vient, il ne viendra pas pour nous demander la permission.",
"Je prévois trois lignes de défense, un guet permanent et des seaux d'eau partout. Les seaux d'eau, ce n'est pas glorieux, mais ça sauve les toits.",
"Je vous demande la permission de me préparer sans compter."],
choices:[
{ text:"Permission accordée. Prenez ce qu'il faut. (30 or, 20 fer)", effects:{ res:{or:-30, fer:-20}, buff:{id:"inspiration", days:3}, setFlag:"isaure_6" }, reply:"Je vous promets une défense digne de la légende. Si légende il y a." }
]},

// ===== LUCIEN, barde =====
{ id:"lucien_arrivee", char:"barde", when:{minPop:12, minDay:8}, lines:[
"Salut, noble seigneur ! Lucien Trille, barde itinérant, poète raté et débiteur chronique de quatorze auberges. Ma gloire est en route, mais elle a un peu de retard.",
"Je cherche un lieu où poser mon luth sans qu'on me jette des navets. Un endroit chaleureux, avec de la bière, du feu et un public affamé de rimes.",
"Vous avez une taverne ? Non ? Quelle tragédie ! Voilà un chant de désolation tout trouvé."],
choices:[
{ text:"Alors construisons une taverne, et vous y chanterez.", effects:{ startQuest:"q_taverne", setFlag:"lucien_1" }, reply:"Seigneur, vous avez la poésie des bâtisseurs. Je vous dédie ma prochaine ballade, avec un refrain flatteur." }
]},
{ id:"lucien_ballade", char:"barde", when:{questDone:"q_taverne"}, lines:[
"Monseigneur ! Ma première soirée à la taverne : trois verres brisés, un chat qui chante, et une larme dans l'œil de la boulangère. Un triomphe !",
"Je compose une ballade sur Val-Clair. Elle manque d'un titre digne. Je balance entre « Le Seigneur et la Chèvre » et « Val-Clair, ô terre de poules »."],
choices:[
{ text:"« Val-Clair, la terre qui se relève ». Plus noble.", effects:{ bonheur:+6, renom:3, setFlag:"lucien_2" }, reply:"Magnifique ! Je la chante en vers de douze pieds. Quatre-vingt-dix pour cent justes." },
{ text:"Gardez « Le Seigneur et la Chèvre ». C'est drôle.", effects:{ bonheur:+8, setFlag:"lucien_2", renom:-1 }, reply:"Ah ! Un homme de goût ! Capitaine Isaure va m'étrangler. Mais la chèvre sera ravie." }
]},
{ id:"lucien_amour", char:"barde", when:{flag:"lucien_2", tier:2}, lines:[
"Monseigneur, je suis éperdu. J'ai chanté pour Isaure, elle m'a répondu : « Si tu approches encore, je te plante ma lance dans le luth. »",
"Je crois qu'elle m'aime. Ou qu'elle aime mon luth. Ou qu'elle veut le brûler. Les femmes de guerre sont compliquées."],
choices:[
{ text:"Offrez-lui une chanson sans rimes. Elle appréciera la franchise.", effects:{ bonheur:+4, setFlag:"lucien_3" }, reply:"Sans rimes ? Mais c'est affreux ! ... C'est une idée de génie. Je la tente ce soir." },
{ text:"Laissez la capitaine tranquille. Elle a du travail.", effects:{ setFlag:"lucien_3", bonheur:-1, renom:1 }, reply:"Oui, oui. Je mets mon cœur en veilleuse. Un peu. Il bat plus fort chaque fois que je suis sage." }
]},
{ id:"lucien_fete", char:"barde", when:{flag:"lucien_3", tier:3}, lines:[
"Monseigneur ! Une fête, une grande fête, avec des guirlandes, des tartes, des jongleurs et un grand feu ! Voilà ce qui manque au bourg.",
"Quand un village rit ensemble, il tient plus longtemps. Et mon luth dit que vous en avez besoin.",
"Si le bonheur atteint soixante-cinq, je promets de déclamer l'ode complète au solstice. Soixante-cinq, pas moins."],
choices:[
{ text:"Organisons la fête : le peuple en a besoin.", effects:{ startQuest:"q_fete", setFlag:"lucien_4" }, reply:"La fête sera légendaire. Ou au moins mémorable. Ou au moins on s'en souviendra le lendemain." }
]},
{ id:"lucien_wyrm", char:"barde", when:{tier:4, flag:"lucien_4", minDay:60}, lines:[
"Monseigneur, j'ai rêvé d'une chanson, mais pas de moi. Les notes montaient du sol. Lentes, graves, comme un grand ronflement.",
"J'ai écrit les paroles : « Qui dort sous la cendre dort à regret ». Ce n'est pas une ballade joyeuse. Mais elle colle au moment.",
"Voulez-vous que je la chante à la taverne ? Ou la gardons-nous pour les temps difficiles ?"],
choices:[
{ text:"Chantez-la : le peuple doit connaître le danger.", effects:{ bonheur:-3, renom:3, buff:{id:"inspiration", days:2}, setFlag:"lucien_5" }, reply:"Je la chante ce soir. Et je boirai du lait après, pour la voix." },
{ text:"Gardez-la pour plus tard. Chantez-nous quelque chose de gai.", effects:{ bonheur:+7, setFlag:"lucien_5" }, reply:"Alors ce sera « La Tarte de Mère Gontran ». Elle contient quatorze couplets et un morceau de fromage." }
]},

// ===== MAËLIS, mage =====
{ id:"maelis_arrivee", char:"mage", when:{tier:4}, lines:[
"Pardonnez mon entrée, Monseigneur. Maëlis, mage. Je voulais arriver en douceur, et je suis arrivée en éclair. C'est une habitude.",
"J'étudie les failles du monde. J'ai entendu parler d'une pulsation sous le mont Brûlard. Une pulsation très ancienne, très patiente.",
"Je cherche une tour pour travailler, et un seigneur qui n'a pas peur de la magie. Vous m'avez l'air du bon modèle."],
choices:[
{ text:"Une tour de mage sera bâtie. Faites vos recherches.", effects:{ startQuest:"q_tour_mage", setFlag:"maelis_1" }, reply:"Merci. Je promets de ne pas enflammer plus de trois choses par semaine." }
]},
{ id:"maelis_experience", char:"mage", when:{questDone:"q_tour_mage"}, lines:[
"Monseigneur, ma tour est magnifique. Mon premier sort aussi : il a envoyé une chaise au plafond. Elle n'a pas apprécié.",
"J'ai une expérience puissante en tête : un cristal de veille qui capterait les souffles du Wyrm. Mais elle exige un grand sort, risqué, avec quelques flammes."],
choices:[
{ text:"Tentez-la. Le savoir vaut le risque.", effects:{ res:{cristaux:+10}, fire:true, setFlag:"maelis_2", renom:3 }, reply:"Excellent ! Un bâtiment prendra peut-être feu. Rien de grave. Presque rien." },
{ text:"Procédez avec prudence. Sans flammes.", effects:{ res:{cristaux:+3, or:-10}, setFlag:"maelis_2" }, reply:"Prudent. Moins spectaculaire, mais mon assurance sera ravie." }
]},
{ id:"maelis_pulsation", char:"mage", when:{flag:"maelis_2", minDay:60}, lines:[
"Le cristal parle, Monseigneur. La pulsation s'accélère. Elle était à un battement par jour. Elle est maintenant à un battement par heure.",
"Le Wyrm se réveille, doucement. Il a faim de chaleur, de richesse, de gloire. Il est attiré par la cité comme une phalène par une lanterne.",
"Je peux tisser une protection : un voile de magie autour de la ville. Il faudra des cristaux. Beaucoup."],
choices:[
{ text:"Tissez ce voile. (10 cristaux)", effects:{ res:{cristaux:-10}, buff:{id:"benediction", days:3}, setFlag:"maelis_3", renom:4 }, reply:"Le voile tiendra le temps d'un coup de colère. Pas plus. Mais c'est un début." },
{ text:"Gardez vos cristaux : misons sur nos épées.", effects:{ setFlag:"maelis_3", bonheur:-2 }, reply:"Comme vous voudrez. Mais je garde le sort prêt, au cas où. Comme une tarte dans le four." }
]},
{ id:"maelis_dernier", char:"mage", when:{tier:5, flag:"maelis_3"}, lines:[
"Monseigneur, la tour tremble, mes cristaux vibrent, mon chat s'est caché dans une armoire. C'est l'heure.",
"J'ai préparé un dernier sort : un éclat de lumière pure qui blessera le Wyrm. Mais il épuise toute ma réserve de cristaux.",
"Si je le lance trop tôt, il sera perdu. Trop tard, il sera inutile. Je vous demande de dire quand."],
choices:[
{ text:"Attendez mon signal, Maëlis.", effects:{ buff:{id:"inspiration", days:3}, setFlag:"maelis_4" }, reply:"J'attendrai. En retenant mon souffle et mes éternuements." },
{ text:"Lancez-le maintenant, pour affaiblir la bête.", effects:{ res:{cristaux:-15}, buff:{id:"benediction", days:2}, setFlag:"maelis_4", renom:5 }, reply:"Que la lumière soit ! Et que le plafond tienne." }
]},

// ===== DAGNA, naine émissaire =====
{ id:"dagna_arrivee", char:"naine", when:{tier:3, minPop:35}, lines:[
"Dagna Pierre-Chaude, émissaire du roi Thrain de Khazbar. Je suis venue juger votre bourg. Première impression : trop de bois, pas assez de pierre.",
"Les nains respectent ceux qui construisent solide et qui savent boire. Je vérifierai les deux. Le second avant le premier.",
"Si vous nous prouvez votre valeur, Khazbar vous ouvrira ses galeries. Sinon, je repars avec mon fût et mon mépris."],
choices:[
{ text:"Soyez la bienvenue, Dagna. Prouvons-vous.", effects:{ startQuest:"q_khazbar", setFlag:"dagna_1" }, reply:"Hm. Un seigneur qui ne se vexe pas. Voilà une première pierre." },
{ text:"Dites au roi que Val-Clair est fier de ses murs.", effects:{ relation:{khazbar:+4}, startQuest:"q_khazbar", setFlag:"dagna_1" }, reply:"Fier ? On verra si l'orgueil a de bonnes fondations." }
]},
{ id:"dagna_biere", char:"naine", when:{flag:"dagna_1", building:"taverne"}, lines:[
"On m'a servi votre bière. Elle est... aqueuse. Mais elle a de l'âme, comme un vieux nain qui a perdu ses dents.",
"Vous voulez mon avis ? Brassez plus fort, plus lent, plus noir. Et servez-la avec du pain de seigle, pas avec ces petits fromages mous.",
"Je vous propose un défi : un tonneau offert à Khazbar, pour montrer que vous savez faire. Mais attention : le roi boit comme un puits."],
choices:[
{ text:"Offrons un tonneau de ma meilleure bière. (15 nourriture, 10 or)", effects:{ res:{nourriture:-15, or:-10}, relation:{khazbar:+14}, bonheur:+3, setFlag:"dagna_2" }, reply:"Hm. Pas mal du tout. Je ne l'ai pas dit." },
{ text:"Je préfère envoyer de la pierre taillée.", effects:{ res:{pierre:-25}, relation:{khazbar:+10}, setFlag:"dagna_2" }, reply:"De la pierre ! Voilà un langage d'homme sensé." }
]},
{ id:"dagna_galeries", char:"naine", when:{flag:"dagna_2", tier:4}, lines:[
"Monseigneur, mon roi a un message. Ses mineurs ont entendu un grondement sous le mont Brûlard. Un grondement qu'on n'entend qu'une fois par millénaire.",
"Khazbar connaît la bête. Les nains l'appellent « Gor-Thûl, le Feu endormi ». Il y a eu une guerre il y a cinq siècles. Beaucoup de nains y ont perdu leur barbe, et plus.",
"Si vous voulez de l'aide, il faudra signer une alliance. Je peux en rédiger les clauses, mais il faut un geste de bonne foi."],
choices:[
{ text:"Je signe l'alliance et j'offre une rente. (20 or)", effects:{ res:{or:-20}, relation:{khazbar:+18}, setFlag:"alliance_khazbar", renom:5 }, reply:"Marché conclu, par la barbe de mes ancêtres. Les nains tiennent parole, même ivres." },
{ text:"Je réfléchis. L'alliance m'engagerait trop.", effects:{ relation:{khazbar:-4}, setFlag:"dagna_3" }, reply:"Réfléchissez vite, Monseigneur. Les dragons n'attendent pas la fin des délibérations." }
]},
{ id:"dagna_renfort", char:"naine", when:{flag:"wyrm_reveille"}, lines:[
"Monseigneur ! Les cors de Khazbar sonnent ! J'ai envoyé un pigeon, un vrai nain à plumes. Les renforts arrivent à la tombée du soir.",
"Ne les attendez pas avec des fleurs. Donnez-leur de la bière et un mur à tenir, et ils tiendront jusqu'à l'aube.",
"Je reste avec vous. Mon fût aussi, au cas où."],
choices:[
{ text:"Que les nains soient accueillis comme des frères.", effects:{ res:{nourriture:-20}, relation:{khazbar:+15}, buff:{id:"inspiration", days:2} }, reply:"Je vais vous dire quelque chose que je n'ai jamais dit à un humain : vous avez du cran." }
]}
],

quests: [
{ id:"q_premiers_pas", title:"Premiers pas", giver:"intendant", desc:"Construisez deux maisons de plus pour accueillir les premiers habitants de Val-Clair (cinq en tout).", goal:{ type:"build", building:"maison", count:5 }, reward:{ res:{bois:+40, or:+10}, renom:1 }, doneLines:["Deux toits, Monseigneur ! Ce village respire enfin. Les premiers colons seront ravis, ou du moins secs."] },
{ id:"q_pain_quotidien", title:"Le pain quotidien", giver:"intendant", desc:"Bâtissez deux fermes pour que personne ne mange plus les chaussures.", goal:{ type:"build", building:"ferme", count:2 }, reward:{ res:{nourriture:+30, bois:+20}, renom:1 }, doneLines:["Des champs ! Des sillons ! De l'espoir en rangées parallèles ! Je pleure, mais de façon digne."] },
{ id:"q_puits", title:"De l'eau claire", giver:"intendant", desc:"Creusez un puits au cœur du village.", goal:{ type:"build", building:"puits", count:1 }, reward:{ res:{pierre:+20, or:+10}, bonheur:+3 }, doneLines:["Voilà une eau qui ne parle pas de goût. Les villageois vous remercient. Les grenouilles aussi."] },
{ id:"q_bois", title:"Du bois, du bois", giver:"bucheron", desc:"Construisez une cabane de bûcheron pour fournir le bois dont la ville a besoin.", goal:{ type:"build", building:"bucheron", count:1 }, reward:{ res:{bois:+50}, bonheur:+2 }, doneLines:["Voilà un bel abri. J'y dors, j'y coupe, j'y parle aux écureuils. Merci, Monseigneur."] },
{ id:"q_tisane", title:"La tisane de bienvenue", giver:"herboriste", desc:"Livrez 25 nourriture à Sylvène pour sa tisane de bienvenue.", goal:{ type:"deliver", res:"nourriture", amount:25 }, reward:{ bonheur:+6, res:{or:+10}, renom:1 }, doneLines:["Voilà ! Une tasse chacun, avec une pincée de menthe et de rêve. Les gens vont dormir comme des loirs."] },
{ id:"q_chemins", title:"Chemins fleuris", giver:"intendant", desc:"Prolongez les chemins pour relier les maisons et épargner les bottes : douze morceaux en tout.", goal:{ type:"build", building:"chemin", count:12 }, reward:{ res:{pierre:+25, bois:+25}, renom:2 }, doneLines:["Les gens marchent maintenant au lieu de patauger. Un progrès notable, Monseigneur."] },
{ id:"q_grenier", title:"Le grenier de Général", giver:"fermiere", desc:"Construisez un grenier pour protéger les récoltes des rats et de l'humidité.", goal:{ type:"build", building:"grenier", count:1 }, reward:{ res:{nourriture:+40, or:+15}, bonheur:+3 }, doneLines:["Général a déjà pris ses quartiers. Il surveille le grain avec un air supérieur. Merci, Monseigneur."] },
{ id:"q_priere", title:"Une chapelle pour Val-Clair", giver:"soeur", desc:"Bâtissez une chapelle où les villageois pourront se recueillir.", goal:{ type:"build", building:"chapelle", count:1 }, reward:{ bonheur:+8, renom:3, res:{or:+15} }, doneLines:["Les cloches, enfin ! Chaque dimanche, le fromage et la prière seront mêlés. C'est un bon présage."] },
{ id:"q_palissade", title:"Une palissade pour dormir", giver:"capitaine", desc:"Dressez une palissade pour protéger les habitations des rôdeurs.", goal:{ type:"build", building:"palissade", count:1 }, reward:{ res:{bois:+30, fer:+5}, renom:2 }, doneLines:["Voilà un premier rempart. Bouc l'a déjà testé en essayant de le mordre. Verdict : solide."] },
{ id:"q_veille", title:"Les yeux de la nuit", giver:"capitaine", desc:"Érigez une tour de guet pour surveiller les alentours.", goal:{ type:"build", building:"tour_guet", count:1 }, reward:{ res:{or:+20, pierre:+20}, renom:2 }, doneLines:["De là-haut, on voit jusqu'au mont. Perrin en a le vertige, mais il tient bon. La tour est parfaite."] },
{ id:"q_taverne", title:"La Chèvre Rieuse", giver:"barde", desc:"Construisez une taverne où l'on pourra chanter, rire et se disputer.", goal:{ type:"build", building:"taverne", count:1 }, reward:{ bonheur:+8, res:{or:+20} }, doneLines:["La taverne est ouverte ! Le premier tonneau a déjà disparu. Je jure que je n'y suis pour rien. Hips."] },
{ id:"q_marche", title:"Place du marché", giver:"marchand", desc:"Bâtissez un marché pour accueillir les marchands et les échanges.", goal:{ type:"build", building:"marche", count:1 }, reward:{ res:{or:+30}, renom:3 }, doneLines:["Quel bel étal ! Des cris, des prix, des mensonges charmants : le cœur d'une ville bat enfin."] },
{ id:"q_trades", title:"Cinq bonnes affaires", giver:"marchand", desc:"Réalisez cinq échanges au marché pour faire connaître Val-Clair.", goal:{ type:"trades", amount:5 }, reward:{ res:{or:+40}, renom:3 }, doneLines:["Les caravanes commencent à parler de Val-Clair. Elles disent que le seigneur est fin négociateur. Évidemment, je les ai aidées."] },
{ id:"q_peche", title:"Cheffe pêcheuse", giver:"enfant", desc:"Construisez une cabane de pêche près de la rivière.", goal:{ type:"build", building:"peche", count:1 }, reward:{ res:{nourriture:+45}, bonheur:+4 }, doneLines:["J'ai attrapé un poisson ! Il m'a mordu ! C'est le plus beau jour de ma vie ! Merci, Monseigneur !"] },
{ id:"q_fete", title:"La Grande Fête", giver:"barde", desc:"Faites monter le bonheur du bourg à 65 : rires, tartes et bonne humeur.", goal:{ type:"bonheur", amount:65 }, reward:{ buff:{id:"fete", days:3}, renom:4, res:{or:+20} }, doneLines:["Quelle soirée ! Des rires, des chansons, un cochon dans la fontaine. Je compose déjà l'ode du lendemain."] },
{ id:"q_mine", title:"Du fer pour le forgeron", giver:"forgeron", desc:"Creusez une mine de fer pour fournir Brann en matière première.", goal:{ type:"build", building:"mine_fer", count:1 }, reward:{ res:{fer:+25}, renom:2 }, doneLines:["Du fer ! Du bon, du noir, du lourd ! Je vais vous forger des clous qui feront pâlir un roi."] },
{ id:"q_forge", title:"La forge qui chante", giver:"forgeron", desc:"Construisez une grande forge pour fabriquer des armes dignes d'une ville.", goal:{ type:"build", building:"forge", count:1 }, reward:{ res:{fer:+30, or:+25}, renom:4 }, doneLines:["Écoutez ça : clang, clang, clang ! Le plus beau des concerts. Merci, Monseigneur."] },
{ id:"q_khazbar", title:"L'amitié de Khazbar", giver:"naine", desc:"Gagnez la confiance des nains : relation avec Khazbar à 40.", goal:{ type:"relation", neighbor:"khazbar", amount:40 }, reward:{ res:{pierre:+60, fer:+20}, renom:5 }, doneLines:["Khazbar vous salue, Monseigneur. Mon roi parle de vous avec un grognement presque aimable. C'est un honneur rare."] },
{ id:"q_jardin", title:"Le jardin des simples", giver:"herboriste", desc:"Plantez deux jardins pour rendre vie au vieux bosquet enchanté.", goal:{ type:"build", building:"jardin", count:2 }, reward:{ unlock:"bosquet", bonheur:+8, renom:3 }, doneLines:["Il fleurit ! Entendez-vous le bosquet ? Il murmure. Vous pouvez désormais l'ériger au cœur de la ville."] },
{ id:"q_hommage", title:"Mémoire des héros", giver:"soeur", desc:"Livrez 80 pierres pour sculpter une statue en hommage aux anciens défenseurs.", goal:{ type:"deliver", res:"pierre", amount:80 }, reward:{ unlock:"statue", bonheur:+6, renom:4 }, doneLines:["La pierre sera taillée avec respect. Vous pouvez désormais ériger une statue où bon vous semble."] },
{ id:"q_defense", title:"Mettre en déroute", giver:"capitaine", desc:"Repoussez un assaut pour prouver que votre garde est à la hauteur.", goal:{ type:"defend", amount:1 }, reward:{ res:{or:+30, fer:+10}, renom:5 }, doneLines:["Vous avez vu ça ? Même Perrin n'a pas lâché son épée. Enfin, pas avant la fin."] },
{ id:"q_tour_mage", title:"La tour de Maëlis", giver:"mage", desc:"Construisez une tour de mage pour étudier les pulsations du mont.", goal:{ type:"build", building:"tour_mage", count:1 }, reward:{ res:{cristaux:+8}, renom:4 }, doneLines:["Elle brille ! Elle chante ! Elle fuit un peu par le toit, mais c'est du charme."] },
{ id:"q_remparts", title:"Les remparts de Val-Clair", giver:"intendant", desc:"Érigez un mur d'enceinte pour protéger la ville des assauts à venir.", goal:{ type:"build", building:"mur", count:1 }, reward:{ res:{pierre:+40, fer:+10}, renom:4 }, doneLines:["Voilà un beau mur, Monseigneur ! Je le caresse déjà. Ce n'est pas très digne, mais il est si rassurant."] },
{ id:"q_caserne", title:"Des casernes pour la garde", giver:"capitaine", desc:"Bâtissez une caserne pour loger et former les défenseurs.", goal:{ type:"build", building:"caserne", count:1 }, reward:{ res:{fer:+25, or:+25}, renom:4 }, doneLines:["Les recrues ont un lit, une soupe et une mangeoire pour Bouc. Que demander de plus ?"] },
{ id:"q_aelwen", title:"Une main tendue aux elfes", giver:"herboriste", desc:"Apaisez les relations avec la sylve d'Aelwen : relation à 40.", goal:{ type:"relation", neighbor:"aelwen", amount:40 }, reward:{ res:{cristaux:+10}, buff:{id:"benediction", days:2}, renom:5 }, doneLines:["Un message est arrivé dans les feuilles : « Que la lumière vous garde, enfant de mon enfant. » Ma mère a répondu."] },
{ id:"q_cathedrale", title:"La Cathédrale d'Aube", giver:"soeur", desc:"Élevez une cathédrale, gloire de la cité et refuge dans les jours sombres.", goal:{ type:"build", building:"cathedrale", count:1 }, reward:{ bonheur:+15, renom:8, buff:{id:"benediction", days:3} }, doneLines:["Les vitraux brillent, les voûtes chantent. Même mon fromage a voulu se convertir. Merci, Monseigneur."] },
{ id:"q_guilde", title:"La Guilde des Marchands", giver:"marchand", desc:"Fondez une guilde pour fédérer les marchands de la cité.", goal:{ type:"build", building:"guilde", count:1 }, reward:{ res:{or:+80}, renom:6 }, doneLines:["Président Ostrogoth, à votre service ! Premier acte : je vous offre un rabais. Oui, sur votre propre guilde."] },
{ id:"q_tresor", title:"Un coffre bien garni", giver:"intendant", desc:"Rassemblez 150 pièces d'or pour parer aux imprévus.", goal:{ type:"have", res:"or", amount:150 }, reward:{ res:{pierre:+40, bois:+40}, renom:4 }, doneLines:["Voilà un coffre qui ferait pâlir le comte. Je dors enfin la nuit. Presque."] },
{ id:"q_cite_defendue", title:"La Cité tient bon", giver:"intendant", desc:"Repoussez le Wyrm de Cendre et sauvez Val-Clair.", goal:{ type:"defend", amount:1 }, reward:{ renom:20, bonheur:+15, res:{or:+100, cristaux:+20} }, doneLines:["Il est parti. Val-Clair vit. Notez cette date, Monseigneur : on en parlera dans mille ans."] }
],

events: [
{ id:"ev_bandits_nuit", title:"Bandits dans la nuit", text:"Des silhouettes se faufilent entre les maisons, couteaux au clair. Un chef barbu réclame un « droit de passage », avec des fautes d'orthographe sur sa pancarte.", when:{night:true, minPop:8}, weight:3, choices:[
{ text:"Payer le tribut (15 or).", effects:{ res:{or:-15}, bonheur:-2 }, result:"Les bandits repartent satisfaits. Leur chef a même dit « merci », ce qui est presque touchant." },
{ text:"Sonner l'alarme et les combattre.", effects:{ raid:12 }, result:"Les cloches sonnent, les villageois se ruent, les bandits déguerpissent en trébuchant sur leurs lacets." } ] },
{ id:"ev_bandits_route", title:"Embuscade sur la route", text:"Une bande armée barre le chemin de Valmont et exige péage. Ils sont nombreux, mal rasés et très motivés.", when:{tier:2, minDay:15}, weight:2, choices:[
{ text:"Leur donner 25 or.", effects:{ res:{or:-25} }, result:"La caravane passe, les bandits comptent leurs pièces. L'honneur s'achète, parfois." },
{ text:"Envoyer la garde.", effects:{ raid:18, renom:2 }, result:"Après un échange de coups, de cris et d'insultes inventives, la route est libre." } ] },
{ id:"ev_loup_geant", title:"Le loup géant", text:"Un loup gros comme un bœuf rôde dans les bois. Il a dévoré un mouton, volé une botte, et regardé le seigneur d'un air presque philosophe.", when:{minPop:6, minDay:10}, weight:2, choices:[
{ text:"Organiser une chasse.", effects:{ raid:10, renom:2 }, result:"Après une poursuite homérique, le loup est chassé. Il laisse une botte, par politesse." },
{ text:"Lui laisser un mouton rôti.", effects:{ res:{nourriture:-12}, setFlag:"loup_ami" }, result:"Le loup s'en va, repu, et ne revient plus. On raconte qu'il a salué le village d'un hochement de tête." } ] },
{ id:"ev_caravane", title:"Une caravane de marchands", text:"Une longue file de chariots colorés arrive, escortée par des mules et par un chant de marchands. Les étals se montent déjà.", when:{building:"marche"}, weight:3, choices:[
{ text:"Acheter des provisions (20 or).", effects:{ res:{or:-20, nourriture:+40} }, result:"Les caisses s'ouvrent : fruits, farine, un peu de rêve. Le village est ravi." },
{ text:"Taxer leur passage.", effects:{ res:{or:+25}, relation:{valmont:-2} }, result:"Les marchands grognent mais paient. Ils repasseront, mais par la route de l'est." } ] },
{ id:"ev_chaman_nain", title:"Le chaman nain", text:"Un nain à barbe tressée plante un bâton au centre de la place et prédit « un grand tremblement ». Il demande de la bière pour sa prophétie.", when:{minPop:20}, weight:2, choices:[
{ text:"Lui offrir une chope.", effects:{ res:{nourriture:-4}, relation:{khazbar:+6}, bonheur:+2 }, result:"Le chaman boit, hoquette, et prédit une bonne récolte. C'est moins impressionnant, mais plus agréable." },
{ text:"Le chasser poliment.", effects:{ relation:{khazbar:-4} }, result:"Il repart en marmonnant dans sa barbe. Les poules semblent soulagées." } ] },
{ id:"ev_comete", title:"Une comète dans le ciel", text:"Une longue traînée de lumière traverse la nuit. Les enfants crient de joie, les anciens font des signes de croix, le barbier a déjà inventé une prophétie.", when:{night:true, minDay:20}, weight:2, choices:[
{ text:"Y voir un heureux présage.", effects:{ bonheur:+6, buff:{id:"inspiration", days:1} }, result:"Le peuple veille jusqu'à l'aube, riant sous les étoiles. Le moral grimpe." },
{ text:"Faire sonner les cloches par prudence.", effects:{ bonheur:-3, renom:1 }, result:"Les cloches sonnent, les gens sursautent, les chiens aboient. Mais la comète passe, indifférente." } ] },
{ id:"ev_enfant_perdu", title:"Enfant perdue dans la forêt", text:"Au soir, on s'aperçoit qu'une petite fille est partie cueillir des mûres et n'est pas revenue. Les torches s'allument.", when:{minPop:10}, weight:2, choices:[
{ text:"Organiser les recherches.", effects:{ bonheur:+5, renom:2 }, result:"On la retrouve au matin, endormie sur un tronc, un pot de mûres sur le ventre. Tout le village applaudit." },
{ text:"Offrir une récompense (10 or).", effects:{ res:{or:-10}, bonheur:+7 }, result:"La rumeur de la prime attire tout le monde. L'enfant est retrouvée en une heure. Elle réclame la prime." } ] },
{ id:"ev_mariage", title:"Un mariage au village", text:"Deux jeunes villageois veulent se marier, malgré les grincheux, les rivalités de familles et un cochon qui a mangé les alliances.", when:{minPop:12, building:"chapelle"}, weight:3, choices:[
{ text:"Offrir un banquet de noces.", effects:{ res:{nourriture:-20}, bonheur:+10, renom:2, buff:{id:"fete", days:1} }, result:"Les mariés sont radieux, les invités ivres, le cochon pardonné. Un jour à retenir." },
{ text:"Offrir un simple cadeau.", effects:{ res:{or:-5}, bonheur:+4 }, result:"On fête modestement. C'est tendre, un peu pauvre, mais sincère." } ] },
{ id:"ev_incendie_grange", title:"Incendie de grange", text:"Une grange s'embrase. Les flammes dansent, les villageois courent avec des seaux percés. Quelqu'un a laissé une lanterne sans surveillance.", when:{minPop:10, building:"ferme"}, weight:2, choices:[
{ text:"Former une chaîne de seaux.", effects:{ fire:true, bonheur:+3, renom:1 }, result:"On sauve ce qu'on peut. La grange brûle quand même, mais le reste du village est épargné." },
{ text:"Laisser brûler, protéger les maisons.", effects:{ fire:true, res:{nourriture:-15} }, result:"Dur mais sensé. Les maisons tiennent, et les gens se souviendront de l'odeur de roussi." } ] },
{ id:"ev_recolte", title:"Récolte exceptionnelle", text:"Les champs sont lourds, les épis dorés, les citrouilles ont des dimensions suspectes. On dit que Marguerite la vache a elle-même chanté pour les blés.", when:{building:"ferme", season:"ete"}, weight:3, choices:[
{ text:"Distribuer le surplus.", effects:{ res:{nourriture:+30}, bonheur:+6, buff:{id:"abondance", days:2} }, result:"Le grenier déborde, les ventres aussi. Les gens bénissent la saison." },
{ text:"Vendre le surplus aux marchands.", effects:{ res:{nourriture:+10, or:+25} }, result:"Les marchands partent chargés, vous aussi, en pièces sonnantes." } ] },
{ id:"ev_secheresse", title:"Les cieux sont secs", text:"Plusieurs semaines sans une goutte de pluie. La terre craque, les ruisseaux maigrissent, les poules pondent des œufs durs.", when:{minDay:20, season:"ete"}, weight:2, choices:[
{ text:"Organiser des prières à la pluie.", effects:{ buff:{id:"secheresse", days:2}, bonheur:+3 }, result:"On prie, on danse, on espère. La pluie est timide mais bienvenue." },
{ text:"Acheter de l'eau et du grain (25 or).", effects:{ res:{or:-25, nourriture:+25} }, result:"Les provisions arrivent. Les gens soupirent d'aise, la sécheresse persiste pourtant." } ] },
{ id:"ev_epidemie", title:"La toux du village", text:"Une toux étrange se répand. Les lits se remplissent, les marmites se vident, et le barbier propose des saignées à tout le monde, ce qui n'aide pas.", when:{minPop:20, building:"maison"}, weight:2, choices:[
{ text:"Faire venir les herbes les plus rares. (20 or)", effects:{ res:{or:-20}, buff:{id:"peste", days:1}, bonheur:+2 }, result:"Les remèdes calment la fièvre. Le mal recule, mais les gens se souviendront de la peur." },
{ text:"Prier et laisser faire.", effects:{ buff:{id:"peste", days:3}, bonheur:-6 }, result:"La toux dure, les prières durent aussi. Le village traverse un mauvais passage." } ] },
{ id:"ev_pelerins", title:"Des pèlerins", text:"Une troupe de pèlerins en capes grises demande l'hospitalité. Ils portent une relique, un sac d'oignons sacrés et une chanson très, très longue.", when:{building:"chapelle"}, weight:3, choices:[
{ text:"Les héberger et les nourrir.", effects:{ res:{nourriture:-15}, bonheur:+5, renom:3, buff:{id:"benediction", days:1} }, result:"Ils chantent, prient et bénissent chaque maison. Vous vous sentez léger, ou affamé." },
{ text:"Leur indiquer la route de Valmont.", effects:{ renom:-1 }, result:"Ils s'en vont, un peu vexés, vers une autre bénédiction." } ] },
{ id:"ev_chevalier_errant", title:"Le chevalier errant", text:"Sire Aymeric de la Triste Figure sollicite l'honneur de s'installer ici. Son cheval boite, son armure grince, son sourire est contagieux.", when:{minPop:20, tier:2}, weight:2, choices:[
{ text:"L'accueillir comme conseiller de guerre.", effects:{ pop:+1, renom:3, res:{or:-10} }, result:"Sire Aymeric s'installe dans la maison du coin. Il polit son casque, bien sûr." },
{ text:"Lui offrir un repas et l'envoyer ailleurs.", effects:{ res:{nourriture:-4}, bonheur:+2 }, result:"Il repart avec un panier, un merci, et une larme." } ] },
{ id:"ev_griffon", title:"Un griffon aperçu", text:"Une grande ombre ailée glisse au-dessus des champs. Les moutons se serrent, les enfants hurlent de joie, le fermier Hugon s'évanouit.", when:{tier:3}, weight:2, choices:[
{ text:"Laisser le griffon tranquille.", effects:{ renom:3, bonheur:+3, setFlag:"griffon_vu" }, result:"Le griffon survole le village trois fois puis disparaît vers la falaise. On le surnomme « le Voisin »." },
{ text:"Tenter de le chasser.", effects:{ raid:14, res:{or:-5} }, result:"La chasse s'embrouille, la bête s'envole. Elle vous toise avec mépris, et vous laisse une plume." } ] },
{ id:"ev_fees_lait", title:"Les fées voleuses de lait", text:"Chaque matin, les seaux de lait sont vides, et les bouteilles remplies de pétales. Un petit rire argenté flotte dans le crépuscule.", when:{minPop:10, building:"ferme", season:"printemps"}, weight:2, choices:[
{ text:"Laisser une soucoupe de lait pour elles.", effects:{ res:{nourriture:-5}, bonheur:+4, buff:{id:"abondance", days:1} }, result:"Le lendemain, les seaux sont pleins et il y a une pomme d'or dedans. Les fées sont de bonne composition." },
{ text:"Poster une garde aux étables.", effects:{ res:{or:-8}, bonheur:-2 }, result:"La garde reste debout toute la nuit et s'endort au matin. Les fées ont laissé une langue tirée sur le seau." } ] },
{ id:"ev_moissons", title:"La Fête des Moissons", text:"Les gerbes sont liées, les tonneaux de cidre ouverts. On danse sur la place, on mange jusqu'à ne plus pouvoir bouger, on oublie les soucis.", when:{season:"automne", building:"ferme", minPop:12}, weight:4, choices:[
{ text:"Offrir un grand banquet.", effects:{ res:{nourriture:-30}, bonheur:+12, buff:{id:"fete", days:2}, renom:2 }, result:"Le village danse jusqu'à l'aube. Il y aura des maux de tête, mais aussi des souvenirs." },
{ text:"Faire une fête modeste.", effects:{ res:{nourriture:-10}, bonheur:+5 }, result:"On rit un peu, on mange raisonnablement. C'est sage, et un peu terne." } ] },
{ id:"ev_nuit_lanternes", title:"La Nuit des Lanternes", text:"Chaque hiver, on allume des lanternes de papier pour les âmes parties et les promesses à venir. La neige tombe, les lueurs montent.", when:{season:"hiver", minPop:15}, weight:3, choices:[
{ text:"Offrir des lanternes à tout le monde. (10 or)", effects:{ res:{or:-10}, bonheur:+10, buff:{id:"benediction", days:1} }, result:"Mille lueurs montent au ciel. Des larmes, des rires, et un enfant qui a mis le feu à son bonnet." },
{ text:"Laisser chacun faire à sa façon.", effects:{ bonheur:+4 }, result:"Les lanternes sont plus modestes, mais la nuit reste belle." } ] },
{ id:"ev_tournoi", title:"Le Grand Tournoi", text:"Les chevaliers des comtés voisins s'annoncent : lances, bannières, trompettes. Un tournoi à Val-Clair ! L'honneur du domaine est en jeu, ainsi que quelques côtes.", when:{tier:3, building:"taverne"}, weight:2, choices:[
{ text:"Organiser le tournoi. (25 or)", effects:{ res:{or:-25}, renom:8, bonheur:+8, relation:{valmont:+5} }, result:"Les bannières flottent, les lances volent, le public hurle. Val-Clair est sur toutes les lèvres." },
{ text:"Décliner l'invitation.", effects:{ renom:-2, relation:{valmont:-3} }, result:"On murmure que le seigneur manque d'audace. Le comte de Valmont sourit." } ] },
{ id:"ev_ambassade_elfique", title:"Ambassade elfique", text:"Trois elfes aux longs manteaux traversent la place sans rien toucher du pied. L'un d'eux lâche, dans un souffle : « Vous avez un joli bourg. Pour des humains. »", when:{tier:3}, weight:2, choices:[
{ text:"Leur offrir un banquet raffiné. (15 or)", effects:{ res:{or:-15}, relation:{aelwen:+12}, renom:2 }, result:"Ils goûtent, hochent la tête, et déclarent le pain « presque poétique ». C'est un triomphe." },
{ text:"Leur demander ce qu'ils veulent exactement.", effects:{ relation:{aelwen:-4} }, result:"Les elfes échangent un regard blessé. Ils ne répondent pas, et quittent la place en silence." } ] },
{ id:"ev_valmont_dispute", title:"Dispute avec Valmont", text:"Le comte de Valmont envoie un messager : selon lui, la borne nord du domaine se trouve douze pas plus loin. Il a joint un plan, en couleurs, pour vous humilier.", when:{minPop:20, minDay:25}, weight:3, choices:[
{ text:"Négocier avec courtoisie. (10 or de cadeau)", effects:{ res:{or:-10}, relation:{valmont:+8}, renom:1 }, result:"Le comte se laisse amadouer. Il vous envoie un fromage, avec trois lignes de condescendance." },
{ text:"Refuser et défendre la borne.", effects:{ relation:{valmont:-10}, renom:3 }, result:"Le messager repart en soufflant. Le comte jurera de se venger, probablement par écrit." },
{ text:"Proposer un duel de poètes.", effects:{ relation:{valmont:+3}, bonheur:+5 }, result:"Le duel de poésie attire les foules. Le comte perd, mais il est ravi qu'on l'ait cru capable." } ] },
{ id:"ev_nain_pont", title:"Le nain ivre et le pont", text:"Un nain visiblement joyeux affirme qu'il peut bâtir un pont sur la rivière en une nuit. Il est très convaincant. Il est aussi très ivre.", when:{tier:2, minPop:15}, weight:2, choices:[
{ text:"Le laisser bâtir. (30 pierre)", effects:{ res:{pierre:-30}, relation:{khazbar:+10}, bonheur:+5, renom:2 }, result:"Au matin, le pont est là. Solide, droit. Le nain dort dessous. On dit qu'il a juré d'y laisser sa chope." },
{ text:"Le raccompagner dans une grange.", effects:{ bonheur:+2 }, result:"Il ronfle jusqu'au soir et se plaint d'une migraine. Aucun pont, aucun drame." } ] },
{ id:"ev_voyante", title:"La voyante", text:"Une vieille femme à la voix cassée lit dans les cendres du foyer. Elle annonce : « Un grand feu viendra du nord, mais un petit feu l'étouffera. »", when:{tier:3}, weight:2, choices:[
{ text:"Lui offrir une pièce pour sa prophétie.", effects:{ res:{or:-5}, bonheur:+3, setFlag:"voyante_vue" }, result:"Elle sourit : « Gardez l'espoir et un seau d'eau. » On ne sait pas laquelle des deux choses compte le plus." },
{ text:"Se moquer gentiment.", effects:{ bonheur:+2, renom:-1 }, result:"Elle hausse les épaules et s'en va. La nuit suivante, les cendres du foyer ont dessiné une flamme." } ] },
{ id:"ev_tresor_deterre", title:"Un trésor déterré", text:"En creusant un fossé, un villageois met au jour un coffre rouillé. À l'intérieur : des pièces anciennes, une couronne tordue et un mot que personne ne sait lire.", when:{minPop:15, minDay:20}, weight:2, choices:[
{ text:"Fondre l'or pour la ville.", effects:{ res:{or:+60}, renom:1 }, result:"L'or est bienvenu. Le mot reste un mystère, mais il a l'air un peu vexé." },
{ text:"Exposer le trésor à la chapelle.", effects:{ res:{or:+25}, bonheur:+8, renom:3 }, result:"Les villageois défilent, ébahis. Le trésor devient une légende et une attraction." } ] },
{ id:"ev_cendres", title:"Pluie de cendres", text:"Au matin, une fine poussière grise recouvre les toits. Aucun feu alentour. Les corbeaux ont déserté le village, et personne n'ose commenter.", when:{tier:3, minDay:30}, weight:2, choices:[
{ text:"Balayer et rassurer les gens.", effects:{ bonheur:-3, renom:1 }, result:"On balaye, on se tait, on regarde le mont. La peur est un fardeau qu'on ramasse à la pelle." },
{ text:"Consulter le mage ou l'herboriste.", effects:{ res:{or:-8}, bonheur:+2, buff:{id:"inspiration", days:1} }, result:"Leur conclusion est vague, mais elle apaise. Mieux vaut un doute savant qu'une peur nue." } ] },
{ id:"ev_secousse", title:"Le sol tremble", text:"Une secousse fait danser les assiettes et sursauter les chiens. Une fissure noire est apparue sur la colline du nord. Elle fume doucement.", when:{tier:2, minDay:15}, weight:2, choices:[
{ text:"Envoyer une équipe inspecter la fissure.", effects:{ res:{or:-8}, renom:2 }, result:"L'équipe revient pâle. Elle parle d'une chaleur sans feu et d'un souffle dans la roche." },
{ text:"Ne rien faire : les gens oublieront.", effects:{ bonheur:-3 }, result:"Les gens n'oublient pas. Mais ils font semblant, ce qui est presque pareil." } ] },
{ id:"ev_brigands_gue", title:"Les brigands du gué", text:"Une troupe armée bloque le gué en exigeant un péage pour passer. Ils prétendent être « une confrérie de commerçants indépendants ».", when:{tier:3, night:false}, weight:2, choices:[
{ text:"Payer pour éviter les ennuis. (30 or)", effects:{ res:{or:-30} }, result:"Ils prennent l'or, saluent, et disparaissent dans les roseaux. Le gué est libre, votre bourse l'est un peu moins." },
{ text:"Envoyer la garde.", effects:{ raid:22, renom:3 }, result:"La garde charge. Les « commerçants » se dispersent comme des canards." } ] },
{ id:"ev_orc_pillards", title:"Pillards des landes", text:"Des cris sauvages retentissent depuis la lande. Une horde de pillards, torches au poing, marche vers les champs de Val-Clair.", when:{tier:4, night:true}, weight:2, choices:[
{ text:"Payer un tribut pour les détourner. (50 or)", effects:{ res:{or:-50}, bonheur:-4 }, result:"Les pillards empochent l'or et s'en vont. Le village ne sera pas fier, mais il sera vivant." },
{ text:"Rassembler les défenseurs.", effects:{ raid:35, renom:5 }, result:"Un combat dur mais net. Les murs tiennent, les pillards fuient, et les bardes y trouvent leur compte." } ] },
{ id:"ev_peche_miraculeuse", title:"Pêche miraculeuse", text:"Les filets sortent de l'eau lourds de poissons argentés. Certains ont l'air étonnés, d'autres franchement vexés.", when:{building:"peche"}, weight:3, choices:[
{ text:"Distribuer le poisson à tous.", effects:{ res:{nourriture:+30}, bonheur:+5 }, result:"Grillades partout, odeurs de beurre, sourires gras. Une belle journée de rivière." },
{ text:"Saler et conserver.", effects:{ res:{nourriture:+45} }, result:"Le sel fait son œuvre. Les réserves gonflent, mais les villageois ont l'air de poissons eux-mêmes." } ] },
{ id:"ev_mine_effondrement", title:"Galerie instable", text:"Un grondement sourd retentit dans la mine de fer. Les mineurs sortent en courant, couverts de poussière et d'imprécations.", when:{building:"mine_fer"}, weight:2, choices:[
{ text:"Étayer les galeries. (15 bois, 10 pierre)", effects:{ res:{bois:-15, pierre:-10}, bonheur:+3 }, result:"Les galeries sont consolidées. Les mineurs reprennent le travail en grommelant, ce qui est bon signe." },
{ text:"Reprendre sans attendre.", effects:{ res:{fer:+10}, bonheur:-5 }, result:"Le fer afflue, la peur aussi. On croise les doigts. C'est une technique qui vieillit mal." } ] },
{ id:"ev_taverne_bagarre", title:"Bagarre à la taverne", text:"Une chope vole, un tabouret suit, puis tout le monde s'y met. Au milieu de la mêlée, Bouc la chèvre mange un chapeau.", when:{building:"taverne", night:true}, weight:3, choices:[
{ text:"Intervenir en personne.", effects:{ bonheur:+3, renom:2 }, result:"Votre arrivée calme les esprits. Un ivrogne vous embrasse, un autre vous pardonne d'être seigneur." },
{ text:"Laisser la garde s'en charger.", effects:{ res:{or:-5} }, result:"La garde calme tout le monde. Quelques tabourets en moins, mais l'ordre est rétabli." } ] },
{ id:"ev_wyrm_signal", title:"Le grondement", text:"Cette nuit, un grondement a roulé du mont Brûlard jusqu'aux portes. Les verres ont tinté, les enfants ont pleuré, les chiens se sont enroulés autour des pieds des maîtres.", when:{tier:4, minDay:70}, weight:2, choices:[
{ text:"Rassurer les villageois sur la place.", effects:{ bonheur:+4, renom:2 }, result:"Votre discours est maladroit, mais sincère. Les gens rentrent chez eux moins pâles." },
{ text:"Doubler les gardes aux murailles.", effects:{ res:{or:-15}, buff:{id:"inspiration", days:1} }, result:"Les sentinelles fixent le nord toute la nuit. Personne ne dort, mais personne n'est surpris." } ] },
{ id:"ev_tribut_dragon", title:"L'ombre sur la cité", text:"Une ombre immense survole la ville un instant, éclipsant le soleil. Puis elle s'éloigne. Les cloches ne sonnent pas : tout le monde est trop occupé à retenir son souffle.", when:{tier:5, notFlag:"wyrm_reveille"}, weight:1, choices:[
{ text:"Sonner l'alarme générale.", effects:{ bonheur:-4, buff:{id:"inspiration", days:2} }, result:"L'alarme sonne. Il n'y a pas d'attaque, mais personne ne s'en plaint." } ] },
{ id:"ev_meute_hurle", title:"La meute chante", text:"Cette nuit, les loups hurlent si près que les chiens se cachent sous les lits. Les bergers refusent de sortir. Quelque part dans les bois, une tanière a faim.", when:{night:true, flag:"loups", minDay:3}, weight:3, choices:[
{ text:"Allumer de grands feux autour des étables (10 bois).", effects:{ res:{bois:-10}, bonheur:1 }, result:"Les flammes dansent jusqu'à l'aube. Les loups tournent, grognent, puis renoncent. Les moutons, eux, n'ont pas fermé l'œil." },
{ text:"Laisser les bêtes dehors, tant pis.", effects:{ res:{nourriture:-10}, bonheur:-2 }, result:"Au matin, il manque deux brebis et une oie. L'oie, dit-on, s'est bien défendue." } ] },
{ id:"ev_fete_valmont", title:"La fête du hameau", text:"Un gamin essoufflé arrive du hameau de Valmont : on y fête les moissons, et l'on aimerait que le seigneur d'à côté envoie quelque chose à mettre sur la table.", when:{flag:"vu_valmont", minDay:5}, weight:2, choices:[
{ text:"Envoyer un chariot de vivres (20 nourriture).", effects:{ res:{nourriture:-20}, relation:{valmont:8}, bonheur:3 }, result:"On danse jusqu'au matin. Vos gens reviennent avec des chansons nouvelles et, pour certains, des fiancées." },
{ text:"Envoyer vos vœux, c'est déjà bien.", effects:{ relation:{valmont:-2} }, result:"Le gamin repart avec un parchemin très poli. Au hameau, on s'en sert pour allumer le feu." } ] },
{ id:"ev_eboulement_khazbar", title:"Éboulement au col", text:"Un nain couvert de poussière frappe à la porte du manoir. Un pan de montagne a glissé sur l'avant-poste de Khazbar. Ils ont besoin d'étais, et vite.", when:{flag:"vu_khazbar", minDay:6, minRes:{bois:20}}, weight:2, choices:[
{ text:"Envoyer 20 bois et des bras.", effects:{ res:{bois:-20, pierre:25}, relation:{khazbar:10} }, result:"La galerie est sauvée. Les nains ne disent pas merci : ils vous renvoient un chariot de belle pierre, ce qui revient au même." },
{ text:"Chacun ses montagnes.", effects:{ relation:{khazbar:-6} }, result:"Le nain repart sans un mot. Les nains ont la mémoire aussi dure que leurs enclumes." } ] },
{ id:"ev_cerf_blanc", title:"Le cerf blanc", text:"Vos chasseurs ont vu un cerf blanc comme neige à la lisière. Une messagère d'Aelwen arrive le même soir : cette bête est sacrée, et la Sylve vous prie de l'épargner.", when:{flag:"vu_aelwen", minDay:6}, weight:2, choices:[
{ text:"Promettre qu'on ne le touchera pas.", effects:{ relation:{aelwen:9}, bonheur:1 }, result:"La messagère s'incline. Le lendemain, le cerf traverse le village au petit jour, sans se presser, comme chez lui." },
{ text:"Un cerf est un cerf. Bon appétit.", effects:{ res:{nourriture:30}, relation:{aelwen:-10} }, result:"Le rôti est excellent. Le silence de la forêt, les jours suivants, l'est beaucoup moins." } ] },
{ id:"ev_cartographe", title:"Le cartographe ambulant", text:"Un petit homme chargé de rouleaux déploie une carte de la vallée, tachée de vin et pleine de monstres marins. « Tout y est, Monseigneur. Enfin, presque tout. »", when:{minDay:4, minRes:{or:20}}, weight:2, choices:[
{ text:"Acheter la carte (20 or).", effects:{ res:{or:-20}, reveal:9 }, result:"Entre deux dragons de fantaisie, la carte montre bel et bien un coin de pays que vos éclaireurs n'avaient pas vu." },
{ text:"On explorera nous-mêmes.", effects:{}, result:"Le cartographe remballe, vexé, et vous ajoute sur sa carte sous la forme d'un petit seigneur grincheux." } ] },
{ id:"ev_harde", title:"La harde", text:"Une harde de cerfs descend des collines et traverse les prés, si près des maisons qu'on entend leurs sabots. Les enfants sont aux fenêtres, les chasseurs aux arcs.", when:{minDay:3, minPop:6}, weight:2, choices:[
{ text:"Laisser passer et regarder.", effects:{ bonheur:3 }, result:"Tout le village s'arrête pour les voir. Pendant une heure, personne ne se plaint de rien, ce qui est un record." },
{ text:"Organiser une chasse.", effects:{ res:{nourriture:28}, bonheur:-1 }, result:"Le garde-manger se remplit. Pimprenelle boude jusqu'au dîner, puis reprend deux fois du civet." } ] },
{ id:"ev_cueillette", title:"La saison des champignons", text:"Les sous-bois sont couverts de champignons. Sylvène propose de mener la cueillette : elle connaît les bons, les mauvais, et ceux qui font voir des lutins.", when:{season:"automne", minPop:6}, weight:2, choices:[
{ text:"Suivre Sylvène à la lettre.", effects:{ res:{nourriture:22}, bonheur:1 }, result:"Des paniers pleins, et pas un seul malade. Sylvène accepte les remerciements avec une modestie très travaillée." },
{ text:"Ramasser tout ce qui pousse.", effects:{ res:{nourriture:35}, bonheur:-3 }, result:"Il y en a beaucoup. Trois villageois passent la nuit à saluer des lutins. Les autres ont très bien mangé." } ] },
{ id:"ev_brume", title:"Matin de brume", text:"Une brume épaisse est montée de la rivière. On n'y voit pas à dix pas. Un de vos éclaireurs jure avoir entendu des cloches, là-bas, où il n'y a rien.", when:{night:false, minDay:5}, weight:1, choices:[
{ text:"Envoyer quelqu'un voir.", effects:{ reveal:7, bonheur:-1 }, result:"Il revient crotté jusqu'aux oreilles, sans avoir trouvé de cloches, mais avec un bon croquis des terres traversées." },
{ text:"Attendre que ça se lève.", effects:{ bonheur:1 }, result:"On rallume le feu, on ressort le fromage. La brume se lève vers midi, emportant ses cloches avec elle." } ] }
]
};
