// Affiche la date et l'heure (ex. 2026-12-07_22h15) : sert à nommer le dossier d'un lancement.
var d = new Date(), p = function (x) { return ("0" + x).slice(-2); };
console.log(d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + "h" + p(d.getMinutes()));
