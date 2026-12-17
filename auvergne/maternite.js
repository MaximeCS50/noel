// =====================================================================
//  MATERNITÉ DE MONTFERMEIL — étapes C et D (Claude)
//   C. JC et Nénette arrivent à pied devant la maternité (vus de dos) et entrent.
//   D. Mini-jeu « Poisson d'avril ! » (repris de labo/maternite.js, validé par Maxime),
//      avec les images de JC et Nénette de Codex.
//  Tout est enfermé dans une fonction pour ne pas gêner jeu.js (noms en double).
//  Utilisation : ouvrirMaternite(scene, images, suite)  → suite() appelée à la fin.
// =====================================================================
(function () {
  const S = (nom) => window.Son && Son.jouer(nom);   // (Claude) bruitages

  // ----- Outils (copiés de labo/outils.js) -----
  function attendre(ms) {
    return new Promise((suite) => setTimeout(suite, ms));
  }

  // ---------------------------------------------------------------------
  //  Aide discrète : une main qui montre le geste, seulement si le joueur hésite.
  //  geste : "tap" (toucher), "maintien" (garder le doigt), "glisse" (glisser)
  //  x et y : position en % de la zone de jeu
  // ---------------------------------------------------------------------
  function creerAide(zone) {
    const el = document.createElement("div");
    el.className = "aide";
    el.innerHTML = `<div class="main">👆</div><div class="mot"></div>`;
    zone.appendChild(el);
    let minuteur = null;

    const aide = {
      montrer(x, y, mot, geste = "tap") {
        el.style.left = x + "%";
        el.style.top = y + "%";
        el.querySelector(".mot").textContent = mot;
        el.className = "aide visible " + geste;
      },
      cacher() {
        clearTimeout(minuteur);
        el.classList.remove("visible");
      },
      // Montre l'aide après « delai » ms, sauf si aide.cacher() est appelé avant
      siHesite(delai, x, y, mot, geste) {
        aide.cacher();
        minuteur = setTimeout(() => aide.montrer(x, y, mot, geste), delai);
      },
      detruire() {
        aide.cacher();
        el.remove();
      },
    };
    return aide;
  }

  // ---------------------------------------------------------------------
  //  Écran de fin : message + étoiles (0 à 3), puis disparaît tout seul
  // ---------------------------------------------------------------------
  async function afficherFin(zone, message, etoiles = 3, duree = 2200) {
    const el = document.createElement("div");
    el.className = "fin";
    el.innerHTML = `<div class="message">${message}</div>`;
    zone.appendChild(el);
    await attendre(30);
    el.classList.add("visible");
    await attendre(duree);
    el.classList.remove("visible");
    await attendre(400);
    el.remove();
  }

  // ---------------------------------------------------------------------
  //  Canevas net sur les écrans haute définition (téléphones)
  //  Renvoie { canvas, ctx, largeur, hauteur } en pixels « CSS »
  // ---------------------------------------------------------------------
  function creerCanevas(zone) {
    const canvas = document.createElement("canvas");
    zone.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const info = { canvas, ctx, largeur: 0, hauteur: 0 };
    function ajuster() {
      const r = zone.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      info.largeur = r.width;
      info.hauteur = r.height;
    }
    ajuster();
    info.ajuster = ajuster;
    return info;
  }

  // Position du doigt (ou de la souris) dans la zone, en pixels CSS
  function positionDoigt(e, zone) {
    const r = zone.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // Petite vibration du téléphone si c'est possible (ignoré sinon)
  function vibrer(ms = 30) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }


  // ----- Mini-jeu (copié de labo/maternite.js) -----
  async function poissonDAvril(zone, options = {}) {
    const o = Object.assign({}, options);
    const L = 420;
    const ecran = creerCanevas(zone);
    const { ctx } = ecran;
    const aide = creerAide(zone);
    const zoom = () => ecran.largeur / L;
    const H = ecran.hauteur / zoom();
    const SOL = 330, YB = Math.min(SOL + 250, H - 230);       // ligne des berceaux
    const PLACES = [85, 210, 335];

    const berceaux = PLACES.map((x, i) => ({ place: i, x, y: YB, ouvert: 0, cibleOuvert: 0, contenu: "vide", bouge: 0 }));
    const jc = { x: 170, y: Math.min(H - 40, YB + 190), dos: true, haut: "#f4f4f0", bas: "#23324f", cheveux: "#9a9a9a", coiffure: "court", peau: "#e7b892", taille: 1.5, jc: true, poisson: 0 };
    const nenette = { x: 262, y: Math.min(H - 46, YB + 184), dos: true, haut: "#7a8c4e", bas: "#1e1e24", cheveux: "#2a1c14", coiffure: "carre", peau: "#f1c9a5", taille: 1.42, nenette: true };
    const bebeBras = { actif: false, x: 0, y: 0, t: 0 };

    let manche = 0, erreurs = 0, erreursManche = 0, temps = 0;
    let phase = "attente", bon = null, textes = [], poissonVolant = null, attenteChoix = null;

    return new Promise((terminer) => {
      ecran.canvas.addEventListener("pointerdown", (e) => {
        if (phase !== "choix") return;
        const p = positionDoigt(e, zone), z = zoom();
        const x = p.x / z, y = p.y / z;
        const b = berceaux.find((c) => Math.abs(x - c.x) < 58 && y > c.y - 95 && y < c.y + 30);
        if (b) attenteChoix(b);
      });

      let avant = performance.now();
      function boucle(maintenant) {
        const dt = Math.min((maintenant - avant) / 1000, 0.033);
        avant = maintenant;
        temps += dt;
        mettreAJour(dt);
        dessiner();
        if (phase !== "fini") requestAnimationFrame(boucle);
      }
      requestAnimationFrame(boucle);

      // ----- Déroulé de la partie -----
      (async () => {
        await attendre(500);
        while (true) {
          const ok = await jouerManche();
          if (!ok) continue;                      // raté : on rejoue la même manche, plus lentement
          if (manche === 0) {
            dire("Poisson d'avril !", 210, YB - 150, "#ff9a3c", 2); S("plouf"); S("trombone");
            vibrer([30, 60, 30]);
            await attendre(2100);
            dire("Pour de vrai, cette fois !", 210, YB - 150, "#fff", 1.6); S("pop");
            await attendre(1200);
            fermerTout(); await attendre(500);
            manche = 1; erreursManche = 0;
          } else break;
        }
        // Fin : bébé Maxime dans les bras de JC… et le poisson dans le dos
        dire("Bienvenue, Maxime !", 210, YB - 150, "#ffd65a", 2.4); S("reussi"); setTimeout(() => S("berceuse"), 1400);
        vibrer(40);
        await attendre(900);
        bebeBras.actif = true; bebeBras.t = 0; bebeBras.depart = { x: bon.x, y: bon.y - 30 };
        bon.contenu = "vide";
        await attendre(1300);
        poissonVolant = { t: 0 }; S("whoosh");
        await attendre(900);
        dire("Poisson d'avril, Papa !", 210, H - 210, "#ff9a3c", 2.2); S("plouf");
        await attendre(2200);
        phase = "fini";
        aide.detruire();
        await afficherFin(zone, "Né un 1er avril !");
        terminer({ erreurs });
      })();
    });

    // Une manche : montrer le bébé, mélanger, laisser choisir. Renvoie vrai si c'est le bon berceau.
    async function jouerManche() {
      // Manche 1 : facile (3 mélanges lents). Manche 2 : vraiment plus dure (9 mélanges rapides),
      // elle ne se simplifie qu'un tout petit peu à chaque erreur : on peut galérer, mais on rejoue en boucle.
      const melanges = manche === 0 ? Math.max(2, 3 - erreursManche) : Math.max(5, 9 - erreursManche);
      const duree = manche === 0 ? 0.8 + erreursManche * 0.1 : Math.min(0.5, 0.34 + erreursManche * 0.04);
      berceaux.forEach((b) => (b.contenu = "vide"));
      bon = berceaux[Math.floor(Math.random() * 3)];
      bon.contenu = "bebe";
      phase = "montre";
      bon.cibleOuvert = 1; S("coeur");
      await attendre(1500);
      fermerTout();
      await attendre(500);
      phase = "melange";
      let precedent = -1;
      for (let i = 0; i < melanges; i++) {
        let a, b;
        do { a = Math.floor(Math.random() * 3); b = (a + 1 + Math.floor(Math.random() * 2)) % 3; } while (a * 3 + b === precedent);
        precedent = a * 3 + b;
        await echanger(a, b, duree);
      }
      if (manche === 0) bon.contenu = "poisson";      // la blague : le bébé est devenu un poisson !
      phase = "choix";
      aide.siHesite(4000, (bon.x / L) * 100, ((bon.y + 30) / H) * 100, "", "tap");
      const choisi = await new Promise((ok) => (attenteChoix = ok));
      phase = "revele";
      aide.cacher();
      choisi.cibleOuvert = 1; S("pop");
      if (choisi === bon) { erreursManche = 0; return true; }
      erreurs++; erreursManche++;
      vibrer(15); S("rate");
      dire("Raté !", choisi.x, choisi.y - 110, "#fff", 1.2);
      await attendre(700);
      if (manche === 0) bon.contenu = "bebe";
      bon.cibleOuvert = 1;
      dire("Il était là !", bon.x, bon.y - 110, "#ffd65a", 1.4);
      await attendre(1600);
      fermerTout();
      await attendre(600);
      return false;
    }

    function fermerTout() { berceaux.forEach((b) => (b.cibleOuvert = 0)); }

    // Échange de place de deux berceaux : l'un passe devant, l'autre derrière (vue 3/4)
    function echanger(placeA, placeB, duree) {
      const a = berceaux.find((b) => b.place === placeA), b = berceaux.find((c) => c.place === placeB);
      a.anim = { de: PLACES[placeA], vers: PLACES[placeB], sens: 1, t: 0, duree };
      b.anim = { de: PLACES[placeB], vers: PLACES[placeA], sens: -1, t: 0, duree };
      a.place = placeB; b.place = placeA; S("glisse");
      return attendre(duree * 1000 + 40);
    }

    // ---------------------------------------------------------------
    function mettreAJour(dt) {
      for (const b of berceaux) {
        b.ouvert += (b.cibleOuvert - b.ouvert) * (1 - Math.exp(-10 * dt));
        if (b.anim) {
          const a = b.anim;
          a.t = Math.min(a.t + dt, a.duree);
          const s = a.t / a.duree, e = s * s * (3 - 2 * s);
          b.x = a.de + (a.vers - a.de) * e;
          b.y = YB + a.sens * Math.sin(Math.PI * s) * 55;
          if (a.t >= a.duree) { b.anim = null; b.x = a.vers; b.y = YB; }
        }
      }
      if (bebeBras.actif) bebeBras.t = Math.min(1, bebeBras.t + dt / 0.9);
      if (poissonVolant) poissonVolant.t = Math.min(1, poissonVolant.t + dt / 0.7);
      for (const t of textes) t.vie -= dt;
      textes = textes.filter((t) => t.vie > 0);
    }

    function dire(texte, x, y, couleur, vie) { textes.push({ texte, x, y, couleur, vie, max: vie }); }

    // ---------------------------------------------------------------
    //  Dessin (formes provisoires ; Codex habillera)
    // ---------------------------------------------------------------
    function dessiner() {
      const z = zoom(), dpr = ecran.canvas.width / ecran.largeur;
      ctx.setTransform(dpr * z, 0, 0, dpr * z, 0, 0);
      decor();
      const pile = berceaux.map((b) => ({ y: b.y, f: () => berceau(b) }));
      pile.push({ y: nenette.y, f: () => personne(nenette) });
      pile.push({ y: jc.y, f: () => personne(jc) });
      pile.sort((a, b) => a.y - b.y).forEach((p) => p.f());
      if (bebeBras.actif) {
        const t = bebeBras.t, e = t * t * (3 - 2 * t);
        const x = bebeBras.depart.x + (jc.x + 30 - bebeBras.depart.x) * e;
        const y = bebeBras.depart.y + (jc.y - 64 - bebeBras.depart.y) * e - Math.sin(Math.PI * t) * 40;
        bebe(x, y, 1.15, true);
      }
      if (poissonVolant) {
        const t = poissonVolant.t, e = t * t * (3 - 2 * t);
        const x = nenette.x - 20 + (jc.x - nenette.x + 24) * e, y = jc.y - 66 - Math.sin(Math.PI * t) * 30;
        poisson(x, y, 0.75, t * 0.3);
      }
      for (const t of textes) {
        const age = t.max - t.vie, s = 1 + Math.max(0, 0.25 - age) * 2;
        ctx.globalAlpha = Math.min(1, t.vie * 3);
        ctx.save(); ctx.translate(Math.max(110, Math.min(L - 110, t.x)), t.y - age * 12); ctx.scale(s, s);
        ctx.font = "900 28px DM Sans,system-ui"; ctx.textAlign = "center";
        ctx.lineWidth = 7; ctx.strokeStyle = "rgba(40,30,20,0.6)"; ctx.strokeText(t.texte, 0, 0);
        ctx.fillStyle = t.couleur; ctx.fillText(t.texte, 0, 0);
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }

    function decor() {
      // Mur de la chambre, fenêtre, calendrier du 1er avril
      ctx.fillStyle = "#f6ecd2"; ctx.fillRect(0, 0, L, SOL);
      ctx.fillStyle = "#eadcb8"; ctx.fillRect(0, SOL - 30, L, 30);
      ctx.fillStyle = "#cfe8f6"; ctx.fillRect(40, 120, 120, 110);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.strokeRect(40, 120, 120, 110);
      ctx.beginPath(); ctx.moveTo(100, 120); ctx.lineTo(100, 230); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(L - 120, 130, 74, 84, 6); ctx.fill();
      ctx.fillStyle = "#d9463a"; ctx.beginPath(); ctx.roundRect(L - 120, 130, 74, 22, [6, 6, 0, 0]); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 12px DM Sans,system-ui"; ctx.textAlign = "center"; ctx.fillText("AVRIL", L - 83, 146);
      ctx.fillStyle = "#333"; ctx.font = "900 42px DM Sans,system-ui"; ctx.fillText("1", L - 83, 200);
      poisson(L - 52, 140, 0.4, 0.4);
      ctx.fillStyle = "#3a7d8c"; ctx.beginPath(); ctx.roundRect(L / 2 - 120, 34, 240, 30, 6); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 14px DM Sans,system-ui"; ctx.fillText("MATERNITÉ · MONTFERMEIL", L / 2, 54);
      // Sol carrelé
      ctx.fillStyle = "#d7ebe2"; ctx.fillRect(0, SOL, L, H - SOL);
      ctx.strokeStyle = "rgba(0,0,0,0.05)"; ctx.lineWidth = 1;
      for (let y = SOL + 40; y < H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L, y); ctx.stroke(); }
      for (let x = 0; x < L; x += 60) { ctx.beginPath(); ctx.moveTo(x, SOL); ctx.lineTo(x, H); ctx.stroke(); }
    }

    function berceau(b) {
      const { x, y } = b;
      ctx.fillStyle = "rgba(40,50,40,0.18)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 56, 14, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#b9a789"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 36, y); ctx.lineTo(x - 30, y - 34); ctx.moveTo(x + 36, y); ctx.lineTo(x + 30, y - 34); ctx.stroke();
      // nacelle
      ctx.fillStyle = "#fbf8f2"; ctx.beginPath(); ctx.ellipse(x, y - 48, 52, 22, 0, 0, Math.PI); ctx.fill();
      ctx.fillRect(x - 52, y - 62, 104, 14);
      ctx.fillStyle = "#e3eef8"; ctx.beginPath(); ctx.ellipse(x, y - 62, 52, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#9cc3e0"; ctx.fillRect(x - 52, y - 54, 104, 4);
      // contenu (visible quand la couverture est soulevée)
      if (b.ouvert > 0.15) {
        if (b.contenu === "bebe") bebe(x, y - 66, 1, false);
        if (b.contenu === "poisson") poisson(x, y - 66, 1.05, Math.sin(temps * 8) * 0.15);
      }
      // couverture : glisse vers l'arrière quand on ouvre
      const o = b.ouvert;
      ctx.save(); ctx.translate(x, y - 62 - o * 26); ctx.globalAlpha = 1 - o * 0.55;
      ctx.fillStyle = "#8fb8dc"; ctx.beginPath(); ctx.ellipse(0, 0, 48, 14 - o * 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#a9cbe8"; ctx.beginPath(); ctx.ellipse(-6, -4, 22, 7 - o * 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      for (const [px, py] of [[-28, 2], [0, -6], [24, 3], [12, 6]]) { ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 7); ctx.fill(); }
      ctx.restore();
      // indice : le bébé qui dort fait des petits « z » (après deux erreurs)
      if (erreursManche >= (manche === 0 ? 2 : 3) && b.contenu !== "vide" && phase !== "montre") {
        ctx.fillStyle = "rgba(60,80,120,0.75)"; ctx.font = "800 15px DM Sans,system-ui"; ctx.textAlign = "center";
        const k = (temps * 0.8) % 1;
        ctx.globalAlpha = 1 - k; ctx.fillText("z", x + 18 + k * 10, y - 84 - k * 26); ctx.globalAlpha = 1;
      }
    }

    // Bébé Maxime : petit bonnet bleu, joues roses
    function bebe(x, y, t, reveille) {
      ctx.save(); ctx.translate(x, y); ctx.scale(t, t);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(0, 12, 22, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#f3d2b4"; ctx.beginPath(); ctx.arc(0, -4, 15, 0, 7); ctx.fill();
      ctx.fillStyle = "#7fb0de"; ctx.beginPath(); ctx.arc(0, -7, 15.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -22, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(240,130,130,0.45)"; ctx.beginPath(); ctx.arc(-8, 1, 3.5, 0, 7); ctx.arc(8, 1, 3.5, 0, 7); ctx.fill();
      ctx.strokeStyle = "#5a3a2a"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      if (reveille) { ctx.fillStyle = "#3a2a20"; ctx.beginPath(); ctx.arc(-5, -4, 1.8, 0, 7); ctx.arc(5, -4, 1.8, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(-5, -4, 2.5, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(5, -4, 2.5, 0.2, Math.PI - 0.2); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 3, 3, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.restore();
    }

    // Poisson d'avril en papier, orange, avec un œil rigolo
    function poisson(x, y, t, angle) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(t, t);
      ctx.fillStyle = "#ff9a3c";
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(32, -12); ctx.lineTo(32, 12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-2, 0, 24, 13, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#e07a1f"; ctx.lineWidth = 2;
      for (const px of [-2, 6]) { ctx.beginPath(); ctx.arc(px, 0, 8, -1, 1); ctx.stroke(); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-14, -3, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-15, -3, 2.2, 0, 7); ctx.fill();
      ctx.restore();
    }

    // JC et Nénette, vus de dos en bas de l'écran
    function personne(p) {
      if (o.dessinerPersonne) {
        o.dessinerPersonne(ctx, p, temps);
        // le poisson collé dans le dos de JC (dessiné par-dessus l'image)
        if (p.jc && poissonVolant && poissonVolant.t >= 1) poisson(p.x + 4, p.y - 44 * p.taille, 0.6, 0.3 + Math.sin(temps * 3) * 0.05);
        return;
      }
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.taille, p.taille);
      ctx.fillStyle = "rgba(30,30,30,0.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 14, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = p.bas; ctx.fillRect(-7, -24, 6, 24); ctx.fillRect(1, -24, 6, 24);
      if (p.jc) { ctx.fillStyle = p.peau; ctx.fillRect(-7, -12, 6, 12); ctx.fillRect(1, -12, 6, 12); }   // short
      ctx.fillStyle = p.haut; ctx.beginPath(); ctx.roundRect(-11, -48, 22, 27, 6); ctx.fill();
      ctx.strokeStyle = p.peau; ctx.lineWidth = 4; ctx.lineCap = "round";
      const porte = p.jc && bebeBras.t > 0.9;
      if (porte) { ctx.beginPath(); ctx.moveTo(-10, -42); ctx.lineTo(-4, -56); ctx.moveTo(10, -42); ctx.lineTo(4, -56); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(-12, -26); ctx.moveTo(10, -44); ctx.lineTo(12, -26); ctx.stroke(); }
      ctx.fillStyle = p.peau; ctx.beginPath(); ctx.arc(0, -55, 8, 0, 7); ctx.fill();
      ctx.fillStyle = p.cheveux;
      if (p.coiffure === "carre") { ctx.beginPath(); ctx.arc(0, -56, 9, 0, 7); ctx.fill(); ctx.fillRect(-9, -56, 18, 10); }
      else { ctx.beginPath(); ctx.arc(0, -56, 8.4, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); }
      ctx.restore();
      // le poisson collé dans le dos de JC
      if (p.jc && poissonVolant && poissonVolant.t >= 1) poisson(p.x + 2, p.y - 50 * p.taille, 0.55, 0.3 + Math.sin(temps * 3) * 0.05);
    }
  }
  // -------------------------------------------------------------------
  //  Étape C : l'arrivée devant la maternité (cinématique de ~5 s)
  // -------------------------------------------------------------------
  function arriveeHopital(zone, images) {
    const L = 420;
    const ecran = creerCanevas(zone);
    const { ctx } = ecran;
    const zoom = () => ecran.largeur / L;
    const H = ecran.hauteur / zoom();
    const SOL = Math.round(H * 0.56);                 // pied de la façade
    const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lisse = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    let t = 0, presse = false;
    return new Promise((fini) => {
      zone.addEventListener("pointerdown", () => (presse = true));
      let avant = performance.now();
      function boucle(maintenant) {
        const dt = Math.min((maintenant - avant) / 1000, 0.05);
        avant = maintenant;
        t += dt * (presse ? 2.2 : 1);                    // toucher l'écran accélère un peu
        dessiner();
        if (t < 5.6) requestAnimationFrame(boucle);
        else { ecran.canvas.remove(); fini(); }
      }
      requestAnimationFrame(boucle);
    });

    function dessiner() {
      const z = zoom(), dpr = ecran.canvas.width / ecran.largeur;
      ctx.setTransform(dpr * z, 0, 0, dpr * z, 0, 0);
      // Ciel de printemps et nuages qui passent
      const ciel = ctx.createLinearGradient(0, 0, 0, SOL);
      ciel.addColorStop(0, "#8fc9ee"); ciel.addColorStop(1, "#e6f3f8");
      ctx.fillStyle = ciel; ctx.fillRect(0, 0, L, SOL);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (const [x0, y, r] of [[60, 50, 22], [250, 80, 28], [380, 40, 18]]) {
        const x = ((x0 + t * 9) % (L + 120)) - 60;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x + r, y + 4, r * 0.8, 0, 7); ctx.arc(x - r, y + 6, r * 0.7, 0, 7); ctx.fill();
      }
      // Façade de la maternité
      const haut = SOL - 330;
      ctx.fillStyle = "#e9dcc4"; ctx.fillRect(14, haut, L - 28, 330);
      ctx.fillStyle = "#d6c6a8"; ctx.fillRect(10, haut - 12, L - 20, 14);
      ctx.fillStyle = "#cdbb9b"; ctx.fillRect(14, SOL - 22, L - 28, 22);
      for (let r = 0; r < 3; r++) for (let col = 0; col < 6; col++) {
        const x = 30 + col * 62, y = haut + 18 + r * 62;
        if (r === 2 && col > 1 && col < 4) continue;    // place pour l'enseigne
        ctx.fillStyle = "#fff"; ctx.fillRect(x - 3, y - 3, 46, 44);
        const vitre = ctx.createLinearGradient(x, y, x + 40, y + 38);
        vitre.addColorStop(0, "#a8d2ea"); vitre.addColorStop(1, "#6fa3c4");
        ctx.fillStyle = vitre; ctx.fillRect(x, y, 40, 38);
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x + 4, y + 4, 8, 30);
        if ((r + col) % 3 === 0) { ctx.fillStyle = "#c95c4a"; ctx.fillRect(x - 2, y + 38, 44, 6); ctx.fillStyle = "#e8a0c0"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + 4 + k * 8, y + 37, 3.5, 0, 7); ctx.fill(); } }
      }
      // Enseigne
      ctx.fillStyle = "#2c7d8c"; ctx.beginPath(); ctx.roundRect(L / 2 - 105, SOL - 190, 210, 44, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "900 25px DM Sans,system-ui"; ctx.textAlign = "center"; ctx.fillText("MATERNITÉ", L / 2, SOL - 159);
      ctx.fillStyle = "#3b4b55"; ctx.font = "700 12px DM Sans,system-ui"; ctx.fillText("Hôpital de Montfermeil", L / 2, SOL - 133);
      // Auvent et portes vitrées qui s'ouvrent quand le couple arrive
      const marche = lisse((t - 0.5) / 3.6);
      const ouvre = lisse((marche - 0.55) / 0.3);
      ctx.fillStyle = "#ffe6b0"; ctx.fillRect(L / 2 - 62, SOL - 112, 124, 112);
      ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(L / 2 - 40, SOL - 100, 80, 6);
      for (const sens of [-1, 1]) {
        const x = L / 2 + sens * (31 + ouvre * 54) - 31;
        ctx.fillStyle = "rgba(170,210,230,0.75)"; ctx.fillRect(x, SOL - 112, 62, 112);
        ctx.strokeStyle = "#8a9aa4"; ctx.lineWidth = 3; ctx.strokeRect(x, SOL - 112, 62, 112);
      }
      ctx.fillStyle = "#5d6970"; ctx.fillRect(L / 2 - 92, SOL - 128, 184, 16);
      ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(L / 2 - 92, SOL - 112, 184, 8);
      // Panneau lumineux de la date : la blague arrive…
      ctx.fillStyle = "#1d1d22"; ctx.beginPath(); ctx.roundRect(L - 128, SOL - 200, 100, 40, 6); ctx.fill();
      ctx.fillStyle = (Math.floor(t * 2) % 2 || reduit) ? "#ffb347" : "#ff9a3c";
      ctx.font = "800 16px DM Sans,system-ui"; ctx.fillText("1er AVRIL", L - 78, SOL - 174);
      // Panneau « H » bleu sur un poteau
      ctx.fillStyle = "#56616a"; ctx.fillRect(56, SOL - 120, 5, 120);
      ctx.fillStyle = "#1d5fa8"; ctx.beginPath(); ctx.roundRect(38, SOL - 150, 42, 42, 6); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "900 28px DM Sans,system-ui"; ctx.fillText("H", 59, SOL - 119);
      // Parvis pavé qui file vers la porte
      const sol = ctx.createLinearGradient(0, SOL, 0, H);
      sol.addColorStop(0, "#d3cabb"); sol.addColorStop(1, "#b2a796");
      ctx.fillStyle = sol; ctx.fillRect(0, SOL, L, H - SOL);
      ctx.fillStyle = "#e4ddd0"; ctx.beginPath();
      ctx.moveTo(L / 2 - 62, SOL); ctx.lineTo(L / 2 + 62, SOL); ctx.lineTo(L / 2 + 150, H); ctx.lineTo(L / 2 - 150, H); ctx.fill();
      ctx.strokeStyle = "rgba(90,80,60,0.12)"; ctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(L / 2 + i * 22, SOL); ctx.lineTo(L / 2 + i * 70, H); ctx.stroke(); }
      for (let k = 1; k < 9; k++) { const y = SOL + (H - SOL) * (k / 9) ** 1.6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L, y); ctx.stroke(); }
      if (images.haies && images.haies.naturalWidth && typeof peindreObjet === "function") {
        for (const [type, x, w] of [[7, 60, 110], [4, 130, 50], [6, 300, 60], [7, 370, 110]]) peindreObjet(ctx, { type, x, y: SOL + 8, w }, images.haies, 1);
      }
      // JC et Nénette, vus de dos, marchent vers la porte (retour.png : 4 pas, JC en haut, Nénette en bas)
      const r = images.retour;
      const passe = lisse((marche - 0.9) / 0.1);         // ils franchissent la porte
      for (const [ligne, dx] of [[0, -22], [1, 24]]) {
        const y = H * 1.02 + (SOL + 4 - H * 1.02) * marche;
        const h = 175 - 105 * marche;
        const x = L / 2 + dx * (1 - 0.45 * marche);
        if (typeof ombreSol === "function") ombreSol(ctx, x, y, h * 0.22, h * 0.05, 0, 0.6 * (1 - passe));
        if (!r || !r.naturalWidth) continue;
        const w = r.width / 4, b = r.height / 2;
        const pas = marche < 1 && !reduit ? Math.floor(t * 7 + ligne * 2) % 4 : 1;
        ctx.save(); ctx.globalAlpha = 1 - passe;
        ctx.drawImage(r, w * pas, b * ligne, w, b, x - h / 2, y - h * 0.98, h, h);
        ctx.restore();
      }
      // Légende
      const legende = lisse((t - 0.7) / 0.4) * (1 - lisse((t - 4) / 0.4));
      if (legende > 0) {
        ctx.save(); ctx.globalAlpha = legende;
        ctx.fillStyle = "rgba(255,250,238,0.95)"; ctx.beginPath(); ctx.roundRect(L / 2 - 150, H - 120, 300, 52, 18); ctx.fill();
        ctx.fillStyle = "#15223b"; ctx.font = "800 17px DM Sans,system-ui"; ctx.fillText("Montfermeil, un 1er avril…", L / 2, H - 98);
        ctx.font = "600 13px DM Sans,system-ui"; ctx.fillText("Quelqu'un les attend à la maternité !", L / 2, H - 79);
        ctx.restore();
      }
      // Fondu d'entrée (noir) et de sortie (blanc, la lumière de l'hôpital)
      const noir = 1 - lisse(t / 0.6), blanc = lisse((t - 4.7) / 0.8);
      if (noir > 0) { ctx.fillStyle = `rgba(9,10,16,${noir})`; ctx.fillRect(0, 0, L, H); }
      if (blanc > 0) { ctx.fillStyle = `rgba(255,252,245,${blanc})`; ctx.fillRect(0, 0, L, H); }
    }
  }

  // -------------------------------------------------------------------
  //  Point d'entrée : C puis D, puis suite()
  // -------------------------------------------------------------------
  window.ouvrirMaternite = async function (scene, images, suite) {
    scene.innerHTML = '<div class="maternite"></div>';
    const zone = scene.firstChild;
    if (window.Son) { Son.ambiance("station", false); Son.ambiance("metro", false); Son.ambiance("ville", true, 0.6); Son.musique(null); }
    await arriveeHopital(zone, images);
    if (window.Son) { S("porte"); Son.ambiance("ville", false); Son.musique("douceNuit", { vol: 0.6 }); }
    // JC et Nénette vus de dos : dernière pose de blanc.png et de foulard.png
    const dessinerPersonne = (ctx, p) => {
      const img = p.jc ? images.jc : images.nenette;
      const h = 70 * p.taille;
      if (typeof ombreSol === "function") ombreSol(ctx, p.x, p.y, h * 0.24, h * 0.06, 0, 0.55);
      if (!img || !img.naturalWidth) return;
      const w = img.width / 4, b = img.height;
      ctx.drawImage(img, w * 3, 0, w, b, p.x - (h * w / b) / 2, p.y - h * 0.985, h * w / b, h);
    };
    const resultat = await poissonDAvril(zone, { dessinerPersonne });
    if (suite) suite(resultat);
  };
})();
