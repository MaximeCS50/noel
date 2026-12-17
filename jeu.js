// =====================================================================
//  « Sur les pas de JC » — le moteur du jeu
//  Le jeu est une suite de scènes qui s'enchaînent toutes seules.
//  Pas d'explications au début : si Papa hésite, une petite main
//  apparaît discrètement pour montrer le geste.
// =====================================================================

// Raccourcis vers les éléments de la page (définis dans index.html)
const scene = document.getElementById("scene");
const rideau = document.getElementById("rideau");
const panneau = document.getElementById("panneau");
const panneauTexte = document.getElementById("panneau-texte");
const aide = document.getElementById("aide");
const aideTexte = document.getElementById("aide-texte");

// ---------------------------------------------------------------------
//  Les étapes de sa vie, dans l'ordre.
//  Pour l'instant ce sont des scènes provisoires qui passent toutes
//  seules ; chaque mini-jeu viendra remplacer la sienne (étapes 2 à 7).
//  - nom   : affiché sur le panneau « prochaine étape »
//  - texte : la phrase de la scène
//  - fond  : couleurs provisoires du décor
// ---------------------------------------------------------------------
const ETAPES = [
  { nom: "Auvergne",       texte: "Tout a commencé ici, en Auvergne…",                  fond: ["#8fc7e8", "#cfe8c0"] },
  { nom: "La route",       texte: "Direction Paris !",                                  fond: ["#f6c27a", "#7fae6a"] },
  { nom: "Ligne 5",        texte: "En voiture !",                                       fond: ["#f28e42", "#f6ecd9"] },
  { nom: "Nénette",        texte: "À 20 ans, tu as rencontré Maman.",                   fond: ["#f4a6a0", "#fde3d4"] },
  { nom: "Le 93",          texte: "Puis Maxime est arrivé.",                            fond: ["#a8c8f0", "#f6ecd9"] },
  { nom: "Aux commandes",  texte: "Conducteur de métro et toujours là pour les copains.", fond: ["#3a3f55", "#f28e42"] },
  { nom: "Le parc",        texte: "Il cherche… il choppe !",                            fond: ["#9fd4f0", "#79b85a"] },
  { nom: "Paris gourmand", texte: "Paris, la bonne bouffe et les belles fringues.",     fond: ["#f6d29a", "#d9785a"] },
  { nom: "La Sieste",      texte: "Chut… l'heure sacrée.",                              fond: ["#4a4f8a", "#c7a9d9"] },
  { nom: "Réveil",         texte: "Tiens… on est rentré en Auvergne ?",                 fond: ["#f8c48a", "#cfe8c0"] },
  { nom: "Le cadeau",      texte: "Cadeau débloqué !",                                  fond: ["#2b3a9c", "#f6ecd9"] },
];

let numero = 0;          // numéro de l'étape en cours
let minuteurAide = null; // minuteur de la petite main d'aide

// =====================================================================
//  OUTILS DU MOTEUR (réutilisés par tous les mini-jeux)
// =====================================================================

// Attendre un certain temps (en millisecondes) avant de continuer
function attendre(ms) {
  return new Promise((suite) => setTimeout(suite, ms));
}

// Change de scène avec le rideau en cercle : il se ferme, on dessine
// la nouvelle scène, puis il se rouvre.
async function changerScene(dessiner) {
  rideau.classList.add("ferme");
  await attendre(600);
  cacherAide();
  scene.innerHTML = "";
  scene.onclick = null;
  dessiner();
  rideau.classList.remove("ferme");
  await attendre(550);
}

// Fait glisser le panneau « prochaine étape » quelques secondes
async function montrerPanneau(texte) {
  panneauTexte.textContent = texte;
  panneau.classList.add("visible");
  await attendre(2200);
  panneau.classList.remove("visible");
}

// Si le joueur ne fait rien pendant « delai » ms, une main apparaît
// à l'endroit indiqué (x et y en % de l'écran) avec un mot très court.
function aideSiHesite(x, y, texte, delai = 3500) {
  cacherAide();
  minuteurAide = setTimeout(() => {
    aide.style.left = x + "%";
    aide.style.top = y + "%";
    aideTexte.textContent = texte;
    aide.classList.add("visible");
  }, delai);
}

function cacherAide() {
  clearTimeout(minuteurAide);
  aide.classList.remove("visible");
}

// =====================================================================
//  DÉCOR : ciel du soir sur les volcans d'Auvergne, étoiles et neige
// =====================================================================
function decorAuvergne() {
  let html = `<div class="ciel-nuit"></div>`;

  // Étoiles dans le haut du ciel
  for (let i = 0; i < 40; i++) {
    html += `<div class="etoile" style="left:${Math.random() * 100}%;top:${Math.random() * 45}%;
      animation-delay:${-Math.random() * 3}s"></div>`;
  }

  // Les volcans (puys) en trois plans, du plus loin au plus proche
  html += `
    <svg class="decor-bas" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
      <path fill="#6a3a62" d="M0 300 L0 170 L40 150 L70 110 L92 108 L120 150 L160 140 L200 88 L228 86 L262 140 L300 122 L332 94 L352 95 L382 130 L400 126 L400 300Z"/>
      <path fill="#f6ecd9" opacity=".55" d="M70 110 L92 108 L98 118 L88 116 L80 121 L74 117Z M200 88 L228 86 L236 99 L222 96 L212 101 L205 96Z"/>
      <path fill="#43264c" d="M0 300 L0 212 L60 192 L110 160 L136 158 L180 200 L240 206 L290 170 L312 168 L362 202 L400 196 L400 300Z"/>
      <path fill="#24152e" d="M0 300 L0 246 Q100 226 200 242 T400 236 L400 300Z"/>
      <g fill="#ffd27a">
        <rect x="58" y="252" width="4" height="4"/><rect x="70" y="250" width="4" height="4"/>
        <rect x="300" y="248" width="4" height="4"/><rect x="312" y="251" width="4" height="4"/>
        <rect x="324" y="249" width="4" height="4"/>
      </g>
    </svg>`;

  // Neige qui tombe
  for (let i = 0; i < 22; i++) {
    html += `<div class="flocon" style="left:${Math.random() * 100}%;font-size:${8 + Math.random() * 12}px;
      animation-duration:${6 + Math.random() * 6}s;animation-delay:${-Math.random() * 12}s">❄</div>`;
  }
  return html;
}

// =====================================================================
//  LES SCÈNES
// =====================================================================

// Scène 1 : « Joyeux Noël Papa ! » puis passage automatique au titre
async function sceneAccueil() {
  await changerScene(() => {
    scene.innerHTML = decorAuvergne() + `
      <div class="centre"><div class="voeux">Joyeux Noël<small>Papa</small></div></div>`;
  });
  await attendre(3800);
  sceneTitre();
}

// Scène 2 : le titre. Un toucher n'importe où lance le voyage.
async function sceneTitre() {
  await changerScene(() => {
    // Empreintes de pas qui montent en diagonale, une par une
    // Une empreinte de chaussure dessinée : semelle + talon
    const semelle = `<svg viewBox="0 0 20 40" width="14" height="28"><ellipse cx="10" cy="12" rx="8" ry="11" fill="#f6ecd9"/>
      <ellipse cx="10" cy="32" rx="6" ry="7" fill="#f6ecd9"/></svg>`;
    let pas = "";
    for (let i = 0; i < 8; i++) {
      const gauche = 10 + i * 11 + (i % 2) * 3;
      const bas = 10 + i * 12 + (i % 2) * 14;
      pas += `<div class="empreinte" style="left:${gauche}%;bottom:${bas}px;
        transform:rotate(55deg);animation-delay:${1 + i * 0.35}s">${semelle}</div>`;
    }
    scene.innerHTML = decorAuvergne() + `
      <div class="centre">
        <div class="plaque">
          <h1>Sur les pas<br>de <em>JC</em></h1>
          <div class="ligne"><span></span><span></span><span></span><span></span><span></span></div>
        </div>
      </div>
      <div class="empreintes">${pas}</div>`;
  });
  aideSiHesite(50, 72, "Touche l'écran", 4000);
  scene.onclick = () => {
    scene.onclick = null;
    numero = 0;
    lancerEtape();
  };
}

// Les étapes de sa vie (provisoires : elles passent toutes seules)
async function lancerEtape() {
  const etape = ETAPES[numero];
  await changerScene(() => {
    scene.innerHTML = `
      <div class="centre provisoire" style="background:linear-gradient(${etape.fond[0]}, ${etape.fond[1]})">
        <div class="texte">${etape.texte}</div>
      </div>`;
  });
  await montrerPanneau(etape.nom);
  await attendre(1500);   // provisoire : sera remplacé par le mini-jeu
  etapeSuivante();
}

function etapeSuivante() {
  numero++;
  if (numero < ETAPES.length) lancerEtape();
  else sceneAccueil();
}

// C'est parti
if (location.hash === "#intro") sceneAccueil();
// Raccourcis de test (Claude) : #maternite, #parc, #sieste, #cadeau
else if (typeof raccourciTest === "function" && raccourciTest(scene, location.hash)) { /* scène lancée directement */ }
else if (document.getElementById("carte-noel")) {
  scene.append(document.getElementById("carte-noel").content.cloneNode(true));
  const carte = scene.querySelector(".carte-jc");
  const bouton = carte.querySelector("button");
  carte.addEventListener("click", async event => {
    if (event.target !== bouton || Number(getComputedStyle(bouton).opacity) < 0.5) {
      carte.classList.add("lisible");
      return;
    }
    if (bouton.disabled) return;
    bouton.disabled = true;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      carte.style.transition = "opacity 350ms";
      carte.style.opacity = "0";
      await new Promise(resolve => setTimeout(resolve, 350));
    }
    ouvrirCour(scene);
  });
}
else ouvrirCour(scene);

// Changer le raccourci dans l'adresse (#terrasse, #estrade…) recharge la page,
// sinon l'ancienne scène reste affichée (surtout sur iPhone).
window.addEventListener("hashchange", () => { if (location.hash.length > 1) location.reload(); });
