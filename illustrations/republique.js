// =====================================================================
//  CHAPITRE « RÉPUBLIQUE » (Claude) — entre la maternité et Porte d'Orléans.
//   Republique.terrasse  : l'apéro avec les camarades (mini-jeu à boire)
//   Republique.cortege   : JC traverse la foule jusqu'à l'estrade
//   Republique.estrade   : « Chauffe la foule ! » (rythme), puis la charge des CRS
//   Chapitre.jouer       : enchaîne tout le chapitre (avec restaurant.js)
//  Décors et figurants dessinés au code : Codex peut les remplacer par des images
//  (chaque élément a sa petite fonction : ciel, immeubles, monument, tonneau…).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, attendre, ombre, POLICE } = window.Atelier;
  // Les scènes sont dans republique-commun.js, terrasse.js, cortege.js et estrade.js
  const { terrasse, cortege, estrade } = window.Republique;
  const { carton } = window.RepCommun;

  // ==================================================================
  //  L'enchaînement du chapitre (appelé par suite.js)
  // ==================================================================
  const ETAPES = ["retour", "terrasse", "cortege", "estrade", "charge", "stmichel", "restaurant", "sortie"];
  async function jouer(zone, images, depart = "retour") {
    const d = Math.max(0, ETAPES.indexOf(depart === "poire" ? "terrasse" : depart));
    const vider = () => { zone.innerHTML = ""; };
    const manifPrete=d<=4?Art.charger('manif'):null;
    if(d>0&&manifPrete)await manifPrete;
    const repasPret=Art.charger('resto');
    let chaleur = 0.15;
    if (window.Voix) Voix.preparer();
    if (d <= 0) {
      vider(); await carton(zone, ["Quelques jours plus tard…", "JC reprend les commandes", "de sa rame !"], 4.2);
      await manifPrete;
      vider(); entete(zone, "JC reprend le service", "Direction République");
      await Cabine.conduire(zone, images, { depuis: "Montfermeil", vers: "République", distance: 300, signal: 135, quai: "manif" });
    }
    if (d <= 1) { vider(); /* Claude 15/12 : en-tête retiré, il chevauchait la première bulle */ await terrasse(zone, { poireDirecte: depart === "poire" }); }
    if (d <= 2) { vider(); const checks = await cortege(zone); chaleur = 0.12 + Math.min(0.25, (checks || 0) * 0.03); }
    if (d <= 4) { vider(); await estrade(zone, { chaleur, directCharge: d === 4 }); }
    Son.musique(null);
    if (d <= 5) {
      // Le métro « normal » (vu de côté, comme au début du jeu) jusqu'à Saint-Michel
      vider(); entete(zone, "Vite, au métro !", "Direction Saint-Michel");
      await window.Atelier.metroVers(zone, images, "République", "Saint-Michel", { phrase: "Ouf… loin des gaz !" });
    }
    await repasPret;
    if (d <= 6) { vider(); await Restaurant.repas(zone); }
    if (d <= 7) { vider(); await Restaurant.sortie(zone); }
    vider();
  }
  window.Chapitre = { etapes: [...ETAPES, "poire"], jouer };
})();

