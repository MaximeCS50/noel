// =====================================================================
//  CHAPITRE « RÉPUBLIQUE » — 1. l'apéro en terrasse (Claude).
//  Outils partagés : republique-commun.js (window.RepCommun).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, attendre, ombre, POLICE } = window.Atelier;
  const { bulleDans, S, hasard, fondPlace, creerFoule, jcFace } = window.RepCommun;

  // ==================================================================
  //  1. L'APÉRO EN TERRASSE — « Le Zinc des Camarades »
  // ==================================================================
  function terrasse(zone, { poireDirecte = false } = {}) {
    let fond = null, Hc = 0;
    const amis = [
      { f: Figurant.creer(11, { rouge: true, casquette: true, fille: false, barbe: false, moustache: true, coupe: 0, lunettes: false, chasuble: false, logo: true, haut: "#d42a24" }), x: 82, sens: 1 },
      { f: Figurant.creer(27, { rouge: true, chasuble: true, fille: false, casquette: false, coupe: 1, moustache: true, ventre: true }), x: 306, sens: -1 },
    ];
    const patron = { f: Figurant.creer(3, { rouge: false, haut: "#f4f1ea", manche: "#f4f1ea", gilet: "#2b2b30", tablier: true, moustache: true, coupe: 1, cheveux: "#2b2018", ventre: true }) };
    const loin = creerFoule(26, 7, { x0: 10, x1: 380, y0: 0, y1: 1, h0: 18, h1: 26, drapeaux: 0.3 });
    let manche = "intro", tM = 0, ivresse = 0, points = 0;
    let niveau = 0.14, trouble = 0, tenu = false, versSon = 0, resultat = "", reaction = "";
    let anneau = 0, kTchin = 0, tchinRes = [], vitesseAnneau = 90, deuxCotes = false;
    let gx = 0, gCible = 0, cubes = [], dedans = 0, rates = 0, tCube = 0;
    let poireX = 0, poireV = 0, essais = 0, eclats = [];
    let doigtPoire = null, centreY = 0, priseA = 0, yDoigt = 0, levee = 0;
    const hauteurPoire = 62;
    let hic = 0, tHic = 6, secousse = 0, patronX = 460, tNow = 0, tR = -9, aGlisse = false;
    let qui = "jc";
    // une réplique : la bulle au-dessus du bon personnage + sa voix
    const dire = (txt, q = "jc", id) => { reaction = txt; tR = tNow; qui = q; if (id && window.Voix) Voix.dire(id); };
    Son.musique("guinguette", { vol: 0.5 });
    Son.ambiance("terrasse", true, 0.9);
    Son.ambiance("manif", true, 0.35, { chaleur: 0.25 });
    const aller = (m, t) => { manche = m; tM = t; };
    if (window.Republique) Republique.etatTerrasse = () => ({ manche, anneau, niveau, poireX, poireY: centreY, essais, levee, gx, cubes, points });   // pour les tests

    return lancerScene(zone, {
      appui(p, e) {
        const t = e.t; yDoigt = p.y + (manche === "culsec" ? levee : 0);
        if (manche === "verse_attente" || manche === "verse") { tenu = true; if (manche === "verse_attente") aller("verse", t); }
        else if (manche === "tchin" && anneau > 0 && !tchinRes[kTchin]) jugerTchin(t);
        else if (manche === "glacons") gCible = p.x;
        else if (manche === "culsec") doigtPoire = p;
        else if (manche === "poire" || manche === "poire_intro") {
          doigtPoire = p;
          testerPrise(t);
        }
      },
      glisse(p, e) {
        if (manche === "glacons") { gCible = p.x; aGlisse = true; }
        if (manche === "poire" || manche === "poire_intro") {
          doigtPoire = p;
          testerPrise(e.t);
        }
        if (manche === "culsec") {
          levee = limite(yDoigt - p.y, 0, 52);
          if (levee >= 52) { S("whoosh"); aller("culsec_boit", e.t); }
        }
      },
      leve(p, e) {
        doigtPoire = null;
        if (manche === "verse") { tenu = false; jugerVerse(e.t); }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e, dm = t - tM; tNow = t;
        const yS = Math.round(H * 0.47);
        if (!fond || Hc !== H) { Hc = H; fond = fondPlace(W, yS, { horizon: Math.round(yS * 0.6), monumentH: 120, monumentX: 268, hImmeubles: 140 }); }
        const yB = Math.round(yS * 0.6);
        const pnl = { x: 5, y: yS + 5, w: W - 10, h: H - yS - 10 }; // Claude 15/12 : cadre agrandi (était x 12, marge bas 22)
        const yZinc = pnl.y + pnl.h * 0.56, yG = pnl.y + pnl.h * 0.86, gh = Math.min(170, pnl.h * 0.44), gw = gh * 0.56;
        if (!gx) { gx = W * 0.42; gCible = gx; }
        centreY = yG - 6 - hauteurPoire / 2;
        logique(t, dm, dt, { W, pnl, yG, gh, gw });
        // -------- scène du haut : la terrasse --------
        if(Art.bistro15.naturalWidth){
          Planche.fond(ctx,Art.bistro15,2,0,0,W,yS);
        }else{
        ctx.drawImage(fond, 0, 0, W, yS);
        }
        for (const g of loin) {
          const y = yB + 6 + g.y * 26, ch = 0.25 + ivresse * 0.1;
          Figurant.dessiner(ctx, g.f, { x: g.x, y, h: g.h, temps: t, pose: g.drapeau ? "drapeau" : Math.sin(t * 0.7 + g.ph) > 0.6 - ch ? "poing" : "bas", ombre: false });
        }
        // jardinières de la terrasse
        const yJ = yS * 0.83;
        if(Art.bistro15.naturalWidth){
          // Les jardinières font partie du décor.
        }else{
        ctx.fillStyle = "#a9a296"; ctx.fillRect(0, yJ, W, yS - yJ);
        ctx.fillStyle = "rgba(0,0,0,0.06)"; for (let x = 0; x < W; x += 26) ctx.fillRect(x, yJ, 1, yS - yJ);
        for (const [x0, x1] of [[-6, 150], [240, 396]]) {
          ctx.fillStyle = "#4f7a3a"; for (let x = x0 + 8; x < x1; x += 16) { ctx.beginPath(); ctx.arc(x, yJ - 22 + Math.sin(x) * 3, 12, 0, 7); ctx.fill(); }
          ctx.fillStyle = "#7b4f33"; ctx.fillRect(x0, yJ - 18, x1 - x0, 20); ctx.fillStyle = "#94603f"; ctx.fillRect(x0, yJ - 18, x1 - x0, 4);
        }
        }
        // les copains, JC derrière son tonneau
        const hA = yS * 0.36, hJ = yS * 0.42;
        const boitA = manche === "boit" || manche === "boit2";
        for (const a of amis) {
          const pose = boitA && dm > 0.3 && dm < 1.8 ? "boit" : "verre";
          Figurant.dessiner(ctx, a.f, { x: a.x, y: yS - 6, h: hA, temps: t, pose, sens: a.sens, bouche: reaction && Math.sin(t * 12) > 0 ? 0.6 : 0, verreContenu: { liquide: "#e9c45a", niveau: boitA && dm > 1 ? 0.1 : 0.6 } });
        }
        const penche = (manche === "boit" || manche === "boit2") && dm > 0.3 && dm < 1.8 ? -0.1 : manche === "culsec_boit" ? -0.14 : Math.sin(t * 1.2) * 0.025 * ivresse;
        const rouge = manche === "wouh" || manche === "bilan" ? 1 : ivresse * 0.25;
        const tJC = jcFace(ctx, 195, yS - 6, hJ, { angle: penche + hic * 0.04, rouge, vapeur: manche === "wouh" ? 1 : 0, t });
        // le tonneau-table
        const tx = 195, ty = yS - 4, th = hJ * 0.42;
        if(Art.service15.naturalWidth){
          Planche.service(ctx,0,tx-43,ty-th-20,86,th+22);
        }else{
        ctx.fillStyle = "#6b4127"; ctx.beginPath(); ctx.ellipse(tx, ty - th * 0.5, 44, th * 0.55, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#83522f"; ctx.fillRect(tx - 40, ty - th, 80, th);
        ctx.fillStyle = "#4b4f57"; ctx.fillRect(tx - 41, ty - th * 0.82, 82, 4); ctx.fillRect(tx - 41, ty - th * 0.22, 82, 4);
        ctx.fillStyle = "#9a6a43"; ctx.beginPath(); ctx.ellipse(tx, ty - th, 44, 8, 0, 0, 7); ctx.fill();
        }
        Figurant.verre(ctx, tx - 18, ty - th - 1, 15, { liquide: "#e9c45a", niveau: 0.6 });
        Figurant.verre(ctx, tx + 20, ty - th - 1, 12, { liquide: "#f5f0e0", niveau: 0.2 });
        ctx.fillStyle = "#e9e4da"; ctx.beginPath(); ctx.ellipse(tx + 2, ty - th - 2, 9, 3, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#c58b4a"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(tx - 2 + i * 2.5, ty - th - 4, 1.6, 0, 7); ctx.fill(); }
        // le patron (pour la poire)
        if (manche.startsWith("poire") || manche.startsWith("cul") || manche === "glacons_intro") {
          patronX += (W - 40 - patronX) * Math.min(1, dt * 3);
          Figurant.dessiner(ctx, patron.f, { x: patronX, y: yS - 2, h: hA * 1.05, temps: t, pose: "tend", sens: -1, bouche: Math.sin(t * 11) > 0 && dm < 2 ? 0.5 : 0 });
        } else patronX = 460;
        // le store rouge en haut
        if(Art.bistro15.naturalWidth){
          ctx.fillStyle="#50130d77";ctx.fillRect(0,0,W,30);
        }else{
        ctx.fillStyle = "#b51f1a"; ctx.fillRect(0, 0, W, 30);
        for (let x = 0; x < W; x += 26) { ctx.fillStyle = x / 26 % 2 ? "#b51f1a" : "#f3ede2"; ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x + 26, 30); ctx.arc(x + 13, 30, 13, 0, Math.PI); ctx.fill(); }
        }
        ctx.fillStyle = "#fff"; ctx.font = `800 14px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("LE ZINC DES CAMARADES · CAFÉ · TABAC", W / 2, 15);
        // bulles
        if (reaction) {
          const dr = t - tR, a = lisse(dr / 0.25) * (1 - lisse((dr - 2.6) / 0.3));
          const parle = qui === "patron" ? patronX - 40 : qui === "ami1" ? 92 : qui === "ami2" ? 296 : 195;
          bulleDans(ctx, W, reaction, parle, yS * 0.33, a, 13.5);
        }
        if (hic > 0.05) { pilule(ctx, "hic !", tJC.tete.x + 46, tJC.tete.y - 30, { taille: 13, alpha: hic, fond: "#fff", gras: 800 }); }
        // -------- panneau du bas : le comptoir en gros plan --------
        ctx.save();
        const sway = ivresse * (manche === "bilan" ? 0.5 : 1);
        ctx.translate(W / 2, pnl.y + pnl.h / 2); ctx.rotate(Math.sin(t * 1.05) * 0.011 * sway + (secousse > 0 ? Math.sin(t * 60) * 0.02 * secousse : 0));
        ctx.translate(-W / 2 + Math.sin(t * 0.8) * 3 * sway, -(pnl.y + pnl.h / 2));
        ctx.beginPath(); ctx.roundRect(pnl.x, pnl.y, pnl.w, pnl.h, 24); ctx.save(); ctx.clip();
        if(Art.scene15.naturalWidth){
          Planche.fond(ctx,Art.scene15,3,pnl.x,pnl.y,pnl.w,pnl.h);
          ctx.fillStyle="#160d0a26";ctx.fillRect(pnl.x,pnl.y,pnl.w,yZinc-pnl.y);
          
        }else{
        const mur = ctx.createLinearGradient(0, pnl.y, 0, yZinc); mur.addColorStop(0, "#5e3022"); mur.addColorStop(1, "#3c1c14");
        ctx.fillStyle = mur; ctx.fillRect(pnl.x, pnl.y, pnl.w, yZinc - pnl.y);
        // miroir et ardoise
        ctx.fillStyle = "#c8a45a"; ctx.beginPath(); ctx.roundRect(pnl.x + 18, pnl.y + 18, pnl.w * 0.5, (yZinc - pnl.y) * 0.62, 8); ctx.fill();
        ctx.fillStyle = "#7f8f98"; ctx.beginPath(); ctx.roundRect(pnl.x + 23, pnl.y + 23, pnl.w * 0.5 - 10, (yZinc - pnl.y) * 0.62 - 10, 6); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.moveTo(pnl.x + 40, pnl.y + 23); ctx.lineTo(pnl.x + 70, pnl.y + 23); ctx.lineTo(pnl.x + 40, pnl.y + 80); ctx.fill();
        ctx.fillStyle = "#1f2420"; ctx.beginPath(); ctx.roundRect(pnl.x + pnl.w * 0.6, pnl.y + 16, pnl.w * 0.34, (yZinc - pnl.y) * 0.7, 6); ctx.fill();
        ctx.fillStyle = "#eef2ea"; ctx.font = `700 12px ${POLICE}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
        ["Pastis … 3,50", "Poire … 4,00", "Demi … 3,00", "Café … 1,20"].forEach((l, i) => ctx.fillText(l, pnl.x + pnl.w * 0.6 + 9, pnl.y + 26 + i * 18, pnl.w * 0.34 - 14));
        // le zinc
        const z = ctx.createLinearGradient(0, yZinc, 0, pnl.y + pnl.h); z.addColorStop(0, "#d9dde2"); z.addColorStop(0.5, "#aeb4bb"); z.addColorStop(1, "#8a9098");
        ctx.fillStyle = z; ctx.fillRect(pnl.x, yZinc, pnl.w, pnl.h);
        ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(pnl.x, yZinc, pnl.w, 3);
        ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.ellipse(W * 0.3, yZinc + 40, 120, 10, 0, 0, 7); ctx.fill();
        }
        dessinManche(ctx, t, t - tM, { W, pnl, yZinc, yG, gh, gw });
        ctx.restore();
        ctx.beginPath(); ctx.roundRect(pnl.x, pnl.y, pnl.w, pnl.h, 24); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke();
        ctx.restore();
        // titre de la manche
        const titres = { verse: "1 · Le petit jaune", tchin: "2 · Tchin !", glacons: "3 · La deuxième, avec glaçons", poire: "4 · La poire du patron", culsec: "4 · Cul sec !" };
        const cle = Object.keys(titres).find((k) => manche.startsWith(k) || (k === "verse" && manche === "intro") || (k === "tchin" && manche === "boit") || (k === "glacons" && manche === "boit2"));
        // Claude (15/12) : titres de manche retirés à la demande de Maxime (trop de textes superposés)
        if (false && cle && manche !== "bilan") pilule(ctx, deuxCotes && (manche === "tchin" || manche === "boit2") ? "3 · Tchin à trois !" : titres[cle], W / 2, pnl.y + 2, { taille: 13, fond: "#ffcf3a", couleur: "#3a2600", gras: 800 });
        voile(ctx, W, H, 1 - lisse(t / 0.7));
        if (manche === "fin") { const a = lisse(dm / 0.8); voile(ctx, W, H, a); if (a >= 1) { Son.ambiance("terrasse", false); e.terminer(points); } }
      },
    });

    function jugerVerse(t) {
      if (niveau >= 0.995) { resultat = "Ça déborde !"; dire("Eh ! Ça déborde !", "ami1", "ami_deborde"); }
      else if (niveau < 0.7) { resultat = "Un peu fort, JC !"; points += 1; dire("Ouh, il est costaud celui-là !", "ami1", "ami_fort"); }
      else if (niveau <= 0.9) { resultat = "Parfait, le petit jaune !"; points += 2; dire("Ah ça, c'est un pastis de syndicaliste !", "ami2", "ami_parfait"); S("reussi"); }
      else { resultat = "Un peu clair… mais ça passe !"; points += 1; dire("On dirait du lait, JC !", "ami2", "ami_clair"); }
      aller("verse_fin", t);
    }
    function jugerTchin(t) {
      const ecart = Math.abs(anneau - 26);
      const res = ecart <= 8 ? "Tchin parfait !" : ecart <= 18 ? "Tchin !" : anneau > 26 ? "Trop tôt !" : "Trop tard !";
      tchinRes[kTchin] = { res, t };
      if (ecart <= 18) {
        S("tchin"); points += ecart <= 8 ? 2 : 1; vibrer(18);
      } else S("esquive");
    }
    function testerPrise(t) {
      // Marge tactile autour du verre, balancement du comptoir compris.
      if (!doigtPoire || Math.abs(doigtPoire.x-poireX)>39 || Math.abs(doigtPoire.y-centreY)>49) return;
      priseA = t;
      yDoigt = doigtPoire.y;
      levee = 0;
      points += essais === 0 ? 2 : 1;
      S("clonk"); S("reussi"); vibrer(25);
      reaction = "";
      aller("culsec", t);
    }
    function servirPoire(t, largeur) {
      poireX = largeur * .83;
      essais = 0;
      aller("poire_intro", t);
      dire("Et pour finir… la petite poire de la maison !", "patron", "patron_poire");
    }
    function logique(t, dm, dt, g) {
      if (poireDirecte && manche === "intro") {
        ivresse = 2;
        servirPoire(t, g.W);
        return;
      }
      if (hic > 0) hic = Math.max(0, hic - dt * 1.6);
      if (secousse > 0) secousse = Math.max(0, secousse - dt * 1.5);
      if (ivresse >= 2 && t > tHic) { tHic = t + hasard(4, 7); hic = 1; S("hic"); }
      switch (manche) {
        case "intro":
          if (dm > 0.5 && !reaction) dire("JC ! Un petit jaune avant la manif ?", "ami1", "ami_jaune");
          if (dm > 3.1 && dm - dt <= 3.1) dire("Allez, un petit !", "jc", "jc_allez");
          if (dm > 4.3) { aller("verse_attente", t); }
          break;
        case "verse":
          if (tenu) {
            niveau = Math.min(1.02, niveau + dt * 0.2); trouble = limite((niveau - 0.14) / 0.6, 0, 1);
            if (t > versSon) { versSon = t + 0.09; S("verse", niveau); }
            if (niveau >= 1.02) { tenu = false; jugerVerse(t); }
          }
          break;
        case "verse_fin":
          if (dm > 3) {
            aller("tchin", t); kTchin = 0; anneau = 90; tchinRes = [];
            // Une seule invitation au changement de manche, même à 120 images/s.
            dire("Tchin, les camarades !", "ami2", "ami_tchin");
          }
          break;
        case "tchin": {
          if (!tchinRes[kTchin]) { anneau -= dt * vitesseAnneau; if (anneau < 0) { tchinRes[kTchin] = { res: "Trop tard !", t }; S("esquive"); } }
          else if (t - tchinRes[kTchin].t > 0.85) {
            kTchin++; anneau = 90; vitesseAnneau = deuxCotes ? 100 : 90 + kTchin * 14;
            const fin = deuxCotes ? 1 : 3;
            if (kTchin >= fin) { aller(deuxCotes ? "boit2" : "boit", t); S("glou"); }
          }
          break;
        }
        case "boit": case "boit2":
          if (dm > 0.3 && dm < 1.6) niveau = Math.max(0, 0.84 - (dm - 0.3) / 1.3 * 0.84);
          if (dm > 1.7 && dm - dt <= 1.7) { dire("Ahhh… ça fait du bien !", "jc", "jc_ahh"); ivresse++; }
          if (dm > 3.4) {
            if (manche === "boit") { aller("glacons_intro", t); niveau = 0.14; trouble = 0; dedans = 0; cubes = []; rates = 0; dire("La deuxième ! Avec des glaçons ?", "patron", "patron_glacons"); }
            else servirPoire(t, g.W);
          }
          break;
        case "glacons_intro": if (dm > 2.4) { aller("glacons", t); tCube = t + 0.4; reaction = ""; } break;
        case "glacons": {
          gx += (gCible - gx) * Math.min(1, dt * 7); gx += Math.sin(t * 2.3) * ivresse * 0.7;
          gx = limite(gx, g.pnl.x + g.gw * 0.7, g.pnl.x + g.pnl.w - g.gw * 0.7);
          if (t > tCube && cubes.filter((c) => !c.fini).length < 2 && dedans < 3) {
            tCube = t + hasard(0.8, 1.2);
            const x = rates >= 4 ? limite(gx + hasard(-12, 12), g.pnl.x + 40, g.pnl.x + g.pnl.w - 40) : hasard(g.pnl.x + 40, g.pnl.x + g.pnl.w - 40);
            cubes.push({ x, y: g.pnl.y + 10, vy: 60, rot: hasard(0, 3), fini: false, sol: false });
          }
          const haut = g.yG - g.gh * 0.95;
          for (const c of cubes) {
            if (c.fini) continue;
            const avant = c.y; c.vy += 520 * dt; c.y += c.vy * dt; c.rot += dt * 3;
            if (!c.sol && avant < haut && c.y >= haut) {
              if (Math.abs(c.x - gx) < g.gw * 0.42) { c.fini = true; dedans++; S("glacon"); vibrer(12); }
            }
            if (!c.fini && c.y > g.yG - 8) { if (!c.sol) { c.sol = true; c.vy = -160; rates++; S("clonk"); } else if (c.y > g.pnl.y + g.pnl.h + 20) c.fini = true; }
            if (c.sol) c.x += (c.x < W2(g) ? -1 : 1) * 60 * dt;
          }
          if (dedans >= 3) { points += rates <= 1 ? 3 : rates <= 3 ? 2 : 1; aller("glacons_fin", t); dire("Trois glaçons, au boulot !", "ami2", "ami_glacons"); }
          break;
        }
        case "glacons_fin":
          gx += (W2(g) - gx) * Math.min(1, dt * 3);
          if (dm > 0.5 && dm < 1.9) { niveau = Math.min(0.84, niveau + dt * 0.55); trouble = limite((niveau - 0.14) / 0.6, 0, 1); if (t > versSon) { versSon = t + 0.1; S("verse", niveau); } }
          if (dm > 2.3) { aller("tchin", t); deuxCotes = true; kTchin = 0; anneau = 90; tchinRes = []; vitesseAnneau = 100; reaction = ""; }
          break;
        case "poire_intro":
          if (dm > 2.6) {
            aller("poire", t);
            poireV = Math.max(108, 198 - essais * 45);
            S("glisseVerre"); reaction = "";
          }
          break;
        case "poire":
          poireX -= poireV * dt;
          if (essais >= 2) poireX = Math.max(g.W / 2, poireX);
          testerPrise(t);
          if (manche === "poire") {
            if (poireX < 18) { essais++; S("casse"); vibrer(40); eclats = Array.from({ length: 9 }, () => ({ x: 20, y: g.yG - 10, vx: hasard(-40, 120), vy: hasard(-220, -60) })); aller("poire_casse", t); if (essais >= 2) dire("Bon… je vous apporte la dernière.", "patron", "patron_derniere"); else dire("Oups ! Je vous en remets une.", "patron", "patron_oups"); }
          }
          break;
        case "poire_casse":
          for (const c of eclats) { c.vy += 600 * dt; c.x += c.vx * dt; c.y += c.vy * dt; }
          if (dm > 1.8) {
            poireX = g.W * .83;
            aller("poire_intro", t - 1.7);
          }
          break;
        case "culsec":
          if (!doigtPoire) levee *= Math.exp(-dt*12);
          if (dm > .2 && !reaction) dire("Allez, cul sec !", "ami1", "ami_culsec");
          break;
        case "culsec_boit": if (dm > 0.9) { aller("wouh", t); S("wouh"); points += 1; ivresse = 3; secousse = 1; vibrer([40, 30, 80]); dire("Wouh ! Elle arrache, la poire !", "jc", "jc_wouh"); } break;
        case "wouh": if (dm > 2.6) { aller("bilan", t); reaction = ""; S("reussi"); } break;
        case "bilan": if (dm > 4.4) { aller("fin", t); } if (dm > 1.4 && !reaction) dire("Allez JC, la foule t'attend !", "ami2", "ami_foule"); break;
      }
    }
    function W2(g) { return g.W * 0.42; }

    function dessinManche(ctx, t, dm, g) {
      const { W, pnl, yZinc, yG, gh, gw } = g;
      const cx = W * 0.42;
      if (manche === "intro" || manche.startsWith("verse")) {
        grandVerre(ctx, cx, yG, gh, { niveau, trouble, t });
        // bande « bon dosage »
        const b1 = yG - gh * (.08+.84*.9), b0 = yG - gh * (.08+.84*.7);
        for(const cote of [-1,1]){
          ctx.fillStyle="#62eb94";ctx.fillRect(cx+cote*gw*.58-3,b1,6,b0-b1);
          ctx.fillStyle="#bdffda";ctx.fillRect(cx+cote*gw*.58-5,b1,10,2);ctx.fillRect(cx+cote*gw*.58-5,b0,10,2);
        }
        ctx.fillStyle = "#c9ffd6"; ctx.font = `800 11px ${POLICE}`; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText("bon dosage", cx - gw * 0.68, (b0 + b1) / 2);
        const verse = manche === "verse" && tenu;
        carafe(ctx, verse ? cx + gh * .86 : cx + gw * 1.75, verse ? yG - gh * 1.05 : yG, gh * .95, verse ? -1.05 : 0, t, verse ? yG - gh * (.08+.84*Math.min(1,niveau)) : null, cx);
        if (manche === "verse_attente") {
          pilule(ctx, "Garde le doigt appuyé pour verser l'eau", W / 2, pnl.y + 44, { taille: 13.5, pouls: Math.sin(t * 5) * 0.037 });
          if (window.Guide) Guide.main(ctx, cx + gw * 1.75, yG - gh * 0.55, { geste: "maintien", t, taille: 56 });
        }
        if (manche === "verse") pilule(ctx, "Lâche quand c'est dans le vert !", W / 2, pnl.y + 44, { taille: 13.5 });
        if (manche === "verse_fin") pilule(ctx, resultat, W / 2, pnl.y + 44, { taille: 16, fond: "#fff7dc", couleur: "#5a3d00", gras: 800 });
        
      } else if (manche === "tchin") {
        const contact = { x: cx + (deuxCotes ? 0 : kTchin%2 ? -1 : 1)*gw*.48, y: yG - gh * 0.75 };
        const ecart = Math.max(0, anneau - 26) * 1.6, r = tchinRes[kTchin];
        const recule = r ? lisse((t - r.t) / 0.5) * 60 : 0;
        const cotes = deuxCotes ? [1, -1] : [kTchin % 2 ? -1 : 1];
        grandVerre(ctx, cx, yG, gh, { niveau: 0.84, trouble: 1, glacons: deuxCotes ? 3 : 0, t, angle: 0, main: true });
        for (const s of cotes) {
          const ax = cx + s * (gw * 1.125 + ecart + recule);
          grandVerre(ctx, ax, yG - 6, gh * 0.92, { niveau: 0.8, trouble: 1, t, angle: -s * 0.12, main: true, invite:true, sens:s, peau: s > 0 ? "#e7b58f" : "#d29a71" });
        }
        if (!r) {
          ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(contact.x, contact.y, 26, 0, 7); ctx.stroke();
          ctx.strokeStyle = Math.abs(anneau - 26) < 10 ? "#6dfca0" : "#ffcf3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(contact.x, contact.y, Math.max(1, anneau), 0, 7); ctx.stroke();
          pilule(ctx, "Tape quand le cercle touche le verre !", W / 2, pnl.y + 44, { taille: 13.5 });
          if (window.Guide && kTchin === 0 && !deuxCotes) Guide.main(ctx, contact.x, contact.y, { geste: "tap", t: (26 - anneau) / vitesseAnneau + 0.4, taille: 52, alpha: 0.85 });
        } else {
          const a = 1 - lisse((t - r.t - 0.5) / 0.3);
          pilule(ctx, r.res, contact.x, contact.y - 46 - (t - r.t) * 20, { taille: 18, alpha: a, fond: r.res.startsWith("Tchin") ? "#fff7dc" : "#ffe2dc", gras: 900 });
          if (r.res.startsWith("Tchin")) for (let i = 0; i < 8; i++) { const an = i * 0.785, k = lisse((t - r.t) / 0.4); ctx.strokeStyle = `rgba(255,240,170,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(contact.x + Math.cos(an) * (20 + k * 10), contact.y + Math.sin(an) * (20 + k * 10)); ctx.lineTo(contact.x + Math.cos(an) * (30 + k * 26), contact.y + Math.sin(an) * (30 + k * 26)); ctx.stroke(); }
        }
      } else if (manche === "boit" || manche === "boit2") {
        const a = dm > 0.2 && dm < 1.8 ? -lisse((dm - 0.2) / 0.4) * 0.9 * (1 - lisse((dm - 1.4) / 0.4)) : 0;
        grandVerre(ctx, cx, yG - (a ? 40 : 0) * Math.min(1, -a * 2), gh, { niveau, trouble: 1, glacons: manche === "boit2" ? 3 : 0, t, angle: a, main: true });
        if (dm > 0.4 && dm < 1.7) pilule(ctx, "Glou… glou… glou…", W / 2, pnl.y + 44, { taille: 15, gras: 800 });
        if (dm > 1.7) pilule(ctx, "Ahhh !", W / 2, pnl.y + 44, { taille: 18, fond: "#fff7dc", gras: 900 });
      } else if (manche.startsWith("glacons")) {
        const ex = manche === "glacons_intro" ? cx : gx;
        grandVerre(ctx, ex, yG, gh, { niveau, trouble, glacons: dedans, t, main: true });
        for (const c of cubes) if (!c.fini) glacon(ctx, c.x, c.y, 18, c.rot);
        if (manche === "glacons") {
          pilule(ctx, `Glisse le verre pour attraper les glaçons : ${dedans} / 3`, W / 2, pnl.y + 44, { taille: 13 });
          if (window.Guide && dm < 3.5 && !aGlisse) Guide.main(ctx, ex, yG - gh * 0.45, { geste: "glisseH", t, taille: 50 });
        }
        if (manche === "glacons_fin" && dm > 0.5 && dm < 1.9) carafe(ctx, ex + gh * .86, yG - gh * 1.05, gh * 0.95, -1.05, t, yG - gh * (.08+.84*Math.min(1,niveau)), ex);
      } else if (manche.startsWith("poire")) {
        const yc = yG - 6;
        if (manche !== "poire_casse") {
          const bouge = manche === "poire" && !(essais >= 2 && poireX <= W/2);
          ctx.save();
          ctx.fillStyle = "#35180f66";
          ctx.beginPath(); ctx.ellipse(poireX,yc,24,5,0,0,7); ctx.fill();
          ctx.shadowColor = "#ffda77"; ctx.shadowBlur = 13;
          petitVerre(ctx,poireX,yc,hauteurPoire);
          ctx.restore();
          if (bouge) {
            ctx.strokeStyle = "#fff1bdad"; ctx.lineWidth = 2;
            for (let i=0;i<3;i++) {
              const y=yc-18-i*11;
              ctx.beginPath();ctx.moveTo(poireX+24,y);ctx.lineTo(poireX+39+i*5,y);ctx.stroke();
            }
          }
          pilule(ctx, "Pose ton doigt sur le verre pour l’arrêter !", W/2,pnl.y+54,{taille:14});
          if (!bouge && window.Guide) Guide.main(ctx,poireX+18,centreY+10,{geste:"maintien",t,taille:45});
        }
        if (manche === "poire_casse") {
          ctx.fillStyle = "rgba(220,240,255,0.9)";
          for (const c of eclats) { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + 5, c.y + 2); ctx.lineTo(c.x + 1, c.y + 6); ctx.fill(); }
          pilule(ctx, "CRASH !", W / 2, pnl.y + 44, { taille: 17, fond: "#ffe2dc", gras: 900 });
        }
      } else if (manche.startsWith("culsec") || manche === "wouh" || manche === "bilan" || manche === "fin") {
        if (manche.startsWith("culsec")) {
          const k=manche==="culsec_boit"?lisse(dm/.8):0;
          const approche=lisse((t-priseA)/.32);
          // Main gauche de JC : pouce à gauche, manche en bas à gauche.
          const x=poireX+(W/2-poireX)*approche;
          grandVerre(ctx,x,yG-6-14*approche-levee-65*k,hauteurPoire+14*approche,
            {niveau:.88*(1-k),poire:true,main:true,sens:-1,angle:k*1.48,ouverture:1-lisse((t-priseA)/.16)});
          if (manche === "culsec") {
            pilule(ctx,"Glisse vers le haut pour boire !",W/2,pnl.y+50,{taille:14});
            if (window.Guide && dm>.65 && levee<5) Guide.main(ctx,W/2+68,yG-82,{geste:"haut",t,taille:48});
          }
        } else if (manche === "wouh") {
          const s = 1 + Math.sin(dm * 9) * 0.06 * (1 - lisse(dm / 2));
          ctx.save(); ctx.translate(W / 2, (pnl.y + yG) / 2); ctx.scale(s, s); ctx.rotate(Math.sin(dm * 7) * 0.05);
          pilule(ctx, "WOUH !", 0, 0, { taille: 34 }); ctx.restore();
          for (let i = 0; i < 10; i++) { const an = i * 0.63 + dm, r = 90 + lisse(dm) * 40; const sx = W / 2 + Math.cos(an) * r, sy = (pnl.y + yG) / 2 + Math.sin(an) * r * 0.55; ctx.fillStyle = "#ffd23a"; ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? 2.6 : 9; ctx.lineTo(sx + Math.cos(k * Math.PI / 4) * rr, sy + Math.sin(k * Math.PI / 4) * rr); } ctx.fill(); }
        } else {
          // Claude 15/12 : encadré « L'apéro de JC / Santé ! » retiré à la demande de Maxime
        }
      }
    }
  }

  // ---- accessoires du comptoir ----
  // Paume derrière le verre, doigts repliés sur la paroi avant.
  function prise(c,w,peau,sens,devant,invite=false,ouverture=0,poire=false) {
    c.save(); c.scale(sens*w/100,w/100);
    c.lineWidth=1.25;c.lineJoin="round";c.lineCap="round";
    function forme(d,couleur,trait="#743722"){
      const p=new Path2D(d);c.fillStyle=couleur;c.fill(p);
      if(trait){c.strokeStyle=trait;c.stroke(p)}
    }
    function volume(x,y,X,Y){
      const g=c.createLinearGradient(x,y,X,Y);
      g.addColorStop(0,"#ffe2bf");g.addColorStop(.33,peau);
      g.addColorStop(.77,Figurant.melange(peau,"#b35b37",.39));g.addColorStop(1,"#a75637");
      return g;
    }
    const chair=volume(26,-75,42,10);
    if(!devant){
      // Les autres bras arrivent des côtés de la table, celui de JC du bas.
      if(invite){
        forme("M40 -73 Q67 -66 91 -62 L160 -70 L166 -4 L85 -12 Q52 -11 31 -21 Z",chair);
        forme("M89 -69 L340 -112 L340 12 L94 -8 Z",sens>0?"#803028":"#425970","#322831");
        forme("M84 -68 L96 -70 L101 -8 L88 -9 Z","#e6d7bf");
      }else{
        forme("M-12 -32 C14 -19 20 -4 23 25 L80 19 Q63 -21 65 -53 Z",chair);
        forme(poire ? "M15 14 L79 -5 L272 710 L79 710 Z" : "M15 14 L79 -5 L164 275 L33 286 Z","#344d69","#162b45");
        forme("M17 7 L76 -10 L82 8 L19 26 Z","#eadbc5");
        forme("M25 29 L77 14 L81 22 L25 37 Z","#506886",null);
      }
      forme("M54 -23 Q39 -4 6 -16 L-29 -27 Q-51 -31 -48 -59 L-45 -77 Q-42 -93 -22 -93 L22 -91 Q59 -89 67 -60 Z",chair);
    }else{
      // Extrémités des doigts sur le bord opposé au pouce.
      for(let j=3;j>=0;j--){
        c.save();c.translate(-45+j*1.35,-82+j*16);
        c.rotate(-.16+j*.07-ouverture*(1.12-j*.24));
        const l=21+[1,5,2,-4][j]+ouverture*(28-j*4);
        c.scale(l/24,1-j*.025);
        forme("M-4 -1 Q-2 -9 8 -8 L18 -7 C28 -6 28 6 19 8 L6 9 Q-5 9 -4 -1",volume(0,-8,0,9));
        {
          forme("M13 -4 Q24 -7 23 1 Q23 6 13 5 Q10 1 13 -4","#f6c3a6","#b27555");
          forme("M13 -3 Q18 -5 21 -3 L14 -2 Z","#ffebd4",null);
        }
        c.restore();
      }
      {
        c.translate(56,-36);c.rotate(ouverture*.93);c.translate(-56,36);
        // Le pouce part de la paume et traverse la face visible du verre.
        forme("M62 -27 C51 -14 40 -16 35 -30 L31 -47 Q29 -52 17 -54 L-2 -60 C-16 -65 -12 -80 1 -80 Q16 -80 30 -75 C45 -74 61 -72 67 -56 Q71 -43 62 -27",volume(38,-81,20,-28));
        forme("M-3 -77 Q6 -78 10 -74 L7 -64 Q-6 -63 -7 -70 Q-7 -74 -3 -77","#f5c2a4","#b97757");
        forme("M-4 -74 Q1 -77 8 -73 Q2 -74 -5 -71 Z","#ffead0",null);
        c.strokeStyle="#ac62449c";c.lineWidth=1;
        c.beginPath();c.moveTo(20,-73);c.quadraticCurveTo(16,-68,18,-64);
        c.moveTo(49,-31);c.quadraticCurveTo(54,-40,63,-44);c.stroke();
      }
    }
    c.restore();
  }

  function grandVerre(ctx,x,yBas,h,{niveau=0,trouble=0,glacons=0,t=0,angle=0,main:tenu=false,peau="#f0c39b",sens=1,poire=false,invite=false,ouverture=0}={}) {
    const w=h*(poire ? .62 : .56), pied=w*.382, bord=w*.5;
    ctx.save();ctx.translate(x,yBas);ctx.rotate(angle);
    const mainVerre=devant=>{
      ctx.save();
      if(invite)ctx.translate(0,-h*.13);
      prise(ctx,poire?Math.max(40,w):w,peau,sens,devant,invite,ouverture,poire);
      ctx.restore();
    };
    if(tenu) mainVerre(false);
    const contour = new Path2D();
    contour.moveTo(-bord,-h);contour.lineTo(-pied,-h*.055);
    contour.bezierCurveTo(-pied,0,pied,0,pied,-h*.055);
    contour.lineTo(bord,-h);contour.closePath();
    ctx.save();ctx.clip(contour);
    ctx.fillStyle="#bce9ff30";ctx.fillRect(-w,-h,w*2,h);
    const ly=-h*(.08+.84*limite(niveau,0,1));
    ctx.save();
    ctx.beginPath();ctx.rect(-w,-h,w*2,h*.925);ctx.clip();
    if(niveau>.002){
      // La surface reste horizontale quand le poignet tourne.
      ctx.save();ctx.rotate(-angle);
      const surface=Math.max(ly*Math.cos(angle),-h*Math.cos(angle)+bord*Math.abs(Math.sin(angle)));
      const g=ctx.createLinearGradient(0,surface,0,h*.36);
      g.addColorStop(0,poire?"#ffffe8ca":Figurant.melange("#fbc03b","#fff2b1",trouble));
      g.addColorStop(1,poire?"#bcdde0be":Figurant.melange("#9b4706","#dfb552",trouble));
      ctx.fillStyle=g;ctx.fillRect(-2*h,surface,4*h,3*h);
      ctx.fillStyle="#fffbe88a";ctx.beginPath();ctx.ellipse(0,surface,h*.7,h*.023,0,0,7);ctx.fill();
      ctx.restore();
    }
    for(let i=0;i<glacons;i++) glacon(ctx,(i-1)*w*.22,Math.min(-h*.15-i*7,ly+5+i*6+Math.sin(t*2+i)*2),w*.2,i*.7+Math.sin(t+i)*.1);
    ctx.restore();
    const reflets=ctx.createLinearGradient(-bord,0,bord,0);
    for(const [u,c] of [[0,"#38221055"],[.14,"#ffffffaa"],[.18,"#ffffff11"],[.7,"#ffffff00"],[.87,"#52320e3d"],[1,"#ffffffe6"]])reflets.addColorStop(u,c);
    ctx.fillStyle=reflets;ctx.fillRect(-w,-h,w*2,h);
    ctx.fillStyle="#eafaff99";ctx.fillRect(-w,-h*.075,w*2,h*.08);
    ctx.restore();
    ctx.strokeStyle="#edfcffdb";ctx.lineWidth=Math.max(1.3,w*.027);ctx.stroke(contour);
    ctx.beginPath();ctx.ellipse(0,-h,bord,w*.06,0,0,7);ctx.fillStyle="#f1ffff42";ctx.fill();ctx.stroke();
    if(poire){
      ctx.fillStyle="#b8d558";ctx.beginPath();ctx.ellipse(0,-h*.68,w*.09,w*.14,.25,0,7);ctx.fill();
    }
    if(tenu) mainVerre(true);
    ctx.restore();
  }
  function glacon(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = "rgba(225,245,255,0.82)"; ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fillRect(-s * 0.3, -s * 0.3, s * 0.22, s * 0.12);
    ctx.restore();
  }
  function carafe(ctx, x, yBas, h, angle, t, ySurface, xVerre) {
    const w = h * 0.5;
    if (angle && ySurface != null) {
      const bec = { x: x - Math.cos(-angle) * w * 0.2 - Math.sin(-angle) * h * 0.95, y: yBas - Math.cos(angle) * h * 0.95 + Math.sin(-angle) * w * 0.2 };
      ctx.strokeStyle = "rgba(210,235,255,0.85)"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bec.x, bec.y);
      for (let i = 1; i <= 8; i++) { const k = i / 8; ctx.lineTo(bec.x + (xVerre + 4 - bec.x) * k + Math.sin(t * 30 + i) * 1.5, bec.y + (ySurface - bec.y) * k); }
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(xVerre + hasard(-10, 14), ySurface - 2, 2.5, 0, 7); ctx.fill(); }
    }
    ctx.save(); ctx.translate(x, yBas); ctx.rotate(angle);
        if(Art.objets15.naturalWidth){
          Planche.objet(ctx,4,-w*.58,-h,w*1.16,h);
        }else{
    ctx.fillStyle = "rgba(200,230,250,0.38)"; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-w * 0.18, -h); ctx.lineTo(w * 0.14, -h); ctx.quadraticCurveTo(w * 0.16, -h * 0.62, w * 0.5, -h * 0.4);
    ctx.quadraticCurveTo(w * 0.56, 0, 0, 0); ctx.quadraticCurveTo(-w * 0.56, 0, -w * 0.5, -h * 0.4); ctx.quadraticCurveTo(-w * 0.2, -h * 0.62, -w * 0.18, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(160,205,240,0.5)"; ctx.beginPath(); ctx.moveTo(-w * 0.48, -h * 0.32); ctx.lineTo(w * 0.48, -h * 0.32); ctx.quadraticCurveTo(w * 0.5, -h * 0.02, 0, -h * 0.02); ctx.quadraticCurveTo(-w * 0.5, -h * 0.02, -w * 0.48, -h * 0.32); ctx.fill();
        }
    ctx.restore();
  }
  function petitVerre(ctx,x,y,h,niveau=1,tenu=false,angle=0){
    grandVerre(ctx,x,y,h,{niveau:niveau*.88,poire:true,main:tenu,angle});
  }

  window.Republique = Object.assign(window.Republique || {}, { terrasse });
})();
