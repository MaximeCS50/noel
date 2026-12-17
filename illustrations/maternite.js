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
    el.innerHTML = `<div class="main"><svg viewBox="0 0 30 34" aria-hidden="true"><path d="M11 18V6.5a2.5 2.5 0 0 1 5 0V15m0-1.5a2.5 2.5 0 0 1 5 0V16m0-1a2.5 2.5 0 0 1 5 0v6.5C26 28 22 32 16.5 32h-1c-3.6 0-6.2-1.7-7.8-4.6L4.3 21a2.3 2.3 0 0 1 3.9-2.4L11 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="mot"></div>`;
    window.Guide?.illustrer?.(el.querySelector(".main"));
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

        await attendre(1300);
        poissonVolant = { t: 0 }; S("whoosh");
        await attendre(900);
      S("plouf");
        await attendre(2200);
        phase = "fini";
        aide.detruire();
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
      if(bebeBras.actif){
        const u=bebeBras.t;
        Art.portrait(ctx,Art.bras,L,H,u,"Bienvenue, Maxime !","1er avril");
        if(poissonVolant){
          const k=poissonVolant.t;
          poisson(L-64,H*.84-23*Math.sin(k*Math.PI),k*.86,-.24+.12*Math.sin(temps*4));
        }
        return;
      }

      for (const t of textes) {
        const age = t.max - t.vie, s = 1 + Math.max(0, 0.25 - age) * 2;
        ctx.globalAlpha = Math.min(1, t.vie * 3);
        ctx.save(); ctx.translate(Math.max(110, Math.min(L - 110, t.x)), t.y - age * 12); ctx.scale(s, s);
        window.Atelier.pilule(ctx, t.texte, 0, 0, { taille: 18 });
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }

    function decor() {
ctx.drawImage(Art.chambre,0,0,L,H);

      // petit calendrier mural (Claude 15/12) : accroché à un clou, discret
      { const cx = L - 112, y = 88, w = 40, h = 50;
        ctx.save(); ctx.translate(cx, y); ctx.rotate(0.04);
        ctx.strokeStyle = "rgba(90,70,50,0.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(0, -6); ctx.lineTo(9, 6); ctx.stroke();
        ctx.fillStyle = "#8a7a66"; ctx.beginPath(); ctx.arc(0, -6, 2, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(60,45,30,0.16)"; ctx.beginPath(); ctx.roundRect(-w / 2 + 2, 7, w, h, 4); ctx.fill();
        ctx.fillStyle = "#fffdf7"; ctx.beginPath(); ctx.roundRect(-w / 2, 5, w, h, 4); ctx.fill();
        ctx.fillStyle = "#e88a72"; ctx.beginPath(); ctx.roundRect(-w / 2, 5, w, 15, [4, 4, 0, 0]); ctx.fill();
        ctx.fillStyle = "#6b5a48"; for (const k of [-11, 11]) { ctx.beginPath(); ctx.roundRect(k - 1.5, 2, 3, 7, 1.5); ctx.fill(); }
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff"; ctx.font = "700 7.5px Sora,DM Sans,system-ui"; ctx.letterSpacing = "1.2px"; ctx.fillText("AVRIL", 0.6, 13.5); ctx.letterSpacing = "0px";
        ctx.fillStyle = "#3a3448"; ctx.font = "800 22px Sora,DM Sans,system-ui"; ctx.fillText("1", 0, 35);
        ctx.fillStyle = "rgba(58,52,72,0.18)"; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) ctx.fillRect(-17 + c * 7.6, 49 + r * 4, 4, 1.6);
        ctx.restore(); ctx.textBaseline = "alphabetic"; }
      ctx.save(); ctx.translate(L - 93, 136); ctx.scale(0.5, 0.5); poisson(0, 0, 0.4, 0.4); ctx.restore();
      // plaque de service (style C, Claude 15/12) : carte blanche, croix corail, nom en Sora
      { const w = 214, x = L / 2 - w / 2, y = 28;
        ctx.fillStyle = "#d6cbb6"; ctx.beginPath(); ctx.roundRect(x, y + 4, w, 40, 12); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(x, y, w, 40, 12); ctx.fill();
        ctx.fillStyle = "#f06f56"; ctx.beginPath(); ctx.roundRect(x + 8, y + 8, 24, 24, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillRect(x + 17.5, y + 12, 5, 16); ctx.fillRect(x + 12, y + 17.5, 16, 5);
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#181a33"; ctx.font = "800 15px Sora,DM Sans,system-ui"; ctx.fillText("Maternité", x + 42, y + 14);
        ctx.fillStyle = "#3245c4"; ctx.font = "700 9.5px Sora,DM Sans,system-ui"; ctx.letterSpacing = "2px"; ctx.fillText("MONTFERMEIL", x + 42, y + 28); ctx.letterSpacing = "0px";
        ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; }

    }

    function berceau(b) {
      const { x, y } = b;
      ctx.save();ctx.translate(x,y);ctx.scale(.79,.80);ctx.translate(-x,-y);
      ctx.fillStyle = "rgba(40,50,40,0.18)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 56, 14, 0, 0, 7); ctx.fill();
      Art.accessoire(ctx,"lit",0,x,y,122,110);

      const o = b.ouvert;
      ctx.translate(x,y);
      const hauteur = 48-36*o;
      const couverture = () => Art.accessoire(ctx,"lit",1,0,-105+hauteur-4*o,110,hauteur);
      const pli = Math.min(1,Math.max(0,(o-.55)/.4));
      ctx.save();
      ctx.globalAlpha *= pli;
      couverture();
      ctx.restore();
      // Le matelas est derrière la paroi avant, entre les deux montants.
      if (o > .001 && b.contenu !== "vide") {
        ctx.save();
        ctx.globalAlpha *= Math.min(1,o*3);
        ctx.beginPath();
        ctx.roundRect(-47,-115,94,50,12);
        ctx.clip();
        const enfant = b.contenu === "bebe";
        const ombre = ctx.createRadialGradient(0,-78,0,0,-78,41);
        ombre.addColorStop(0,"rgba(27,46,70,.52)");
        ombre.addColorStop(1,"rgba(27,46,70,0)");
        ctx.fillStyle = ombre;
        ctx.beginPath();
        ctx.ellipse(0,-78,41,9,0,0,Math.PI*2);
        ctx.fill();
        if (enfant) {
          ctx.save();
          ctx.translate(0,-85);
          ctx.scale(1,.80);
          ctx.rotate(-.60);
          bebe(0,0,.92,false);
          ctx.restore();
        } else {
          poisson(0,-85,.69,-.07);
        }
        // Repasser le plastique translucide et sa lèvre brillante devant le contenu.
        ctx.beginPath();
        ctx.moveTo(-50,-84);
        ctx.quadraticCurveTo(-44,-78,-32,-78);
        ctx.lineTo(32,-78);
        ctx.quadraticCurveTo(44,-78,50,-84);
        ctx.lineTo(50,-60);
        ctx.lineTo(-50,-60);
        ctx.clip();
        ctx.globalAlpha *= .48;
        Art.accessoire(ctx,"lit",0,0,0,122,110);
        ctx.restore();
      }
      // La couverture se replie vers le bord du fond.
      ctx.globalAlpha *= 1-pli;
      couverture();
      ctx.restore();
    }

    function bebe(x, y, t, reveille) {
if(Art.naissance.naturalWidth){ctx.drawImage(Art.naissance,0,582,644,616,x-32*t,y-31*t,64*t,62*t);return}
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
if(Art.naissance.naturalWidth){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(Art.naissance,657,632,644,479,-34*t,-25*t,68*t,50*t);ctx.restore();return}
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
ctx.textAlign="center";const marche=lisse((t-.5)/3.6),ouvre=lisse((marche-.55)/.3);
 ctx.drawImage(Art.hopital,0,0,862,1180,0,0,L,SOL);
 ctx.drawImage(Art.hopital,0,1180,862,644,0,SOL,L,H-SOL);
 if(ouvre>0){
 const w=ouvre*57,h=SOL*.225;
 ctx.fillStyle="#ffdc96";ctx.fillRect(210-w,SOL-h,w*2,h);
 const l=ctx.createRadialGradient(210,SOL,0,210,SOL,130);
 l.addColorStop(0,"#fff9d6");l.addColorStop(1,"#fff3c000");
 ctx.fillStyle=l;ctx.fillRect(210-w,SOL-h,2*w,h*1.7);
 }

      // JC et Nénette, vus de dos, marchent vers la porte (retour.png : 4 pas, JC en haut, Nénette en bas)
      const r = images.retour;
      const passe = lisse((marche - 0.9) / 0.1);         // ils franchissent la porte
      for (const [ligne, dx] of [[0, -44], [1, 44]]) {
        const y = H * 1.02 + (SOL + 4 - H * 1.02) * marche;
        const h = 175 - 105 * marche;
        const x = L / 2 + dx * (1 - 0.54 * marche);
        if (typeof ombreSol === "function") ombreSol(ctx, x, y, h * 0.22, h * 0.05, 0, 0.6 * (1 - passe));
        if (!r || !r.naturalWidth) continue;
        const w = r.width / 4, b = r.height / 2;
        const pas = marche < 1 && !reduit ? Math.floor(t * 7 + ligne * 2) % 4 : 1;
        ctx.save(); ctx.globalAlpha = 1 - passe;
        if(ligne===0||!Art.jeune(ctx,x,y,h,pas,"dos")){
          ctx.drawImage(r, w * pas, b * ligne, w, b, x - h / 2, y - h * 0.98, h, h);
        }
        ctx.restore();
      }
      // Légende
      const legende = lisse((t - 0.7) / 0.4) * (1 - lisse((t - 4) / 0.4));
      if (legende > 0) {
        // même style que les en-têtes de scène : carte sombre discrète (Claude 15/12)
        { const cy = Math.max(64, H * 0.08), w = 300, h = 62;
          ctx.save(); ctx.globalAlpha = legende; ctx.translate(0, (1 - legende) * -8);
          ctx.fillStyle = "rgba(24,26,51,0.74)"; ctx.beginPath(); ctx.roundRect(L / 2 - w / 2, cy - h / 2, w, h, 16); ctx.fill();
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = "#f5cd6a"; ctx.font = "700 10px Sora,DM Sans,system-ui"; ctx.letterSpacing = "2px"; ctx.fillText("MONTFERMEIL · 1ER AVRIL", L / 2, cy - 13); ctx.letterSpacing = "0px";
          ctx.fillStyle = "#fff"; ctx.font = "700 16px Sora,DM Sans,system-ui"; ctx.fillText("Quelqu'un les attend…", L / 2, cy + 10);
          ctx.restore(); }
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
    await Art.charger("maternite");
    Art.charger("paris");
    await arriveeHopital(zone, images);
    if (window.Son) { S("porte"); Son.ambiance("ville", false); Son.musique("douceNuit", { vol: 0.6 }); }
    // Nénette garde sa coiffure et son foulard devant les couffins.
    const dessinerPersonne = (ctx, p) => {
      const img = p.jc ? images.jc : images.nenette;
      const h = 94 * p.taille;
      if (typeof ombreSol === "function") ombreSol(ctx, p.x, p.y, h * 0.24, h * 0.06, 0, 0.55);
      if (!img || !img.naturalWidth) return;
      const w = img.width / 4, b = img.height;
      const ancien=p.dernier||[p.x,p.y],d=Math.hypot(p.x-ancien[0],p.y-ancien[1]);p.dernier=[p.x,p.y];
      p.pas=(p.pas||0)+d/18;
      if(p.nenette&&Art.jeune(ctx,p.x,p.y,h,d>.04?p.pas:null,"dos"))return;
      if(d>.04&&images.retour?.naturalWidth){
        const i=images.retour,w=i.width/4,b=i.height/2;
        ctx.drawImage(i,Math.floor(p.pas)%4*w,p.jc?0:b,w,b,p.x-h/2,p.y-h*.98,h,h);
      }else ctx.drawImage(img,w*3,0,w,b,p.x-(h*w/b)/2,p.y-h*.985,h*w/b,h);
    };
    const resultat = await poissonDAvril(zone, { dessinerPersonne });
    if (suite) suite(resultat);
  };
})();
