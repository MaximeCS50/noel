// =====================================================================
//  PARIS 14e (Claude)
//   Paris.rue()         : la rue haussmannienne (métro → immeuble, immeuble → parc,
//                         parc → immeuble le soir). On touche l'écran : bisou ou « Wouf ! »
//   Paris.appartement() : Rocky fait la fête. On l'attrape quand il s'arrête,
//                         puis on glisse la laisse jusqu'à son harnais.
//   Paris.sieste()      : trois gestes doux (lampe, plaid, Rocky) et JC s'endort…
//  Tout est dessiné au code, sauf JC, Nénette (images de Codex) et la façade.
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, personnage, ombre, voile, lancerScene, entete, creerNeige, vibrer, POLICE } = window.Atelier;
  const hasard = (a, b) => a + Math.random() * (b - a);

  // Petit cœur (pour les câlins de Rocky)
  function coeur(ctx, x, y, r, couleur = "#ff5d7a") {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
    ctx.fill();
  }
  // Particules simples (poussière, cœurs, plumes)
  function particules() {
    const liste = [];
    return {
      ajouter(p) { liste.push(Object.assign({ vx: 0, vy: 0, g: 0, vie: 1, age: 0, taille: 4, type: "rond", couleur: "rgba(200,190,170,0.6)" }, p)); },
      maj(dt) {
        for (let i = liste.length - 1; i >= 0; i--) {
          const p = liste[i];
          p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > p.vie) liste.splice(i, 1);
        }
      },
      dessiner(ctx) {
        for (const p of liste) {
          const u = p.age / p.vie;
          ctx.save(); ctx.globalAlpha = (1 - u) * (p.alpha || 1);
          if (p.type === "coeur") coeur(ctx, p.x, p.y, p.taille * (0.6 + u * 0.6));
          else { ctx.fillStyle = p.couleur; ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (0.6 + u * 1.2), 0, 7); ctx.fill(); }
          ctx.restore();
        }
      },
    };
  }

  // Feuillage en grappe : beaucoup de petites boules, ombre en bas, lumière en haut à gauche
  // (dessiné une seule fois dans une petite image, puis recopié : bien plus léger pour le téléphone)
  const cacheFeuillage = new Map();
  function feuillage(ctx, cx, cy, R, graine = 1, clair = "#a5d173", fonce = "#365f34") {
    const cle = `${Math.round(R)}|${graine}|${clair}|${fonce}`;
    let img = cacheFeuillage.get(cle);
    if (!img) {
      img = document.createElement("canvas"); const d = 2, m = R * 1.25;
      img.width = img.height = Math.ceil(m * 2 * d);
      const x = img.getContext("2d"); x.scale(d, d); x.translate(m, m);
      feuillageDessin(x, 0, 0, R, graine, clair, fonce);
      cacheFeuillage.set(cle, img);
    }
    const m = R * 1.25;
    ctx.drawImage(img, cx - m, cy - m, m * 2, m * 2);
  }
  function feuillageDessin(ctx, cx, cy, R, graine, clair, fonce) {
    let s = graine * 9301 + 49297;
    const alea = () => ((s = (s * 233280 + 49297) % 233280) / 233280);
    ctx.fillStyle = fonce; ctx.beginPath(); ctx.ellipse(cx, cy + R * 0.12, R * 0.98, R * 0.82, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 16; i++) {
      const a = alea() * Math.PI * 2, d = Math.sqrt(alea()) * R * 0.72, r = R * (0.22 + alea() * 0.2);
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
      const lum = 1 - (y - (cy - R)) / (2 * R) * 0.9 + (cx - x) / R * 0.2;
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
      g.addColorStop(0, lum > 0.6 ? clair : "#79a956"); g.addColorStop(1, fonce);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  function nuages(ctx, W, yMax, t, decal) {
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (const [x0, y, r] of [[40, 0.12, 22], [230, 0.2, 30], [400, 0.08, 18], [620, 0.16, 26]]) {
      const x = ((x0 - decal * 0.15 + t * 6) % (W + 260) + W + 260) % (W + 260) - 120;
      ctx.beginPath(); ctx.ellipse(x, y * yMax, r * 1.6, r * 0.7, 0, 0, 7); ctx.ellipse(x + r, y * yMax - r * 0.3, r, r * 0.8, 0, 0, 7); ctx.ellipse(x - r * 0.9, y * yMax + 2, r * 0.9, r * 0.6, 0, 0, 7); ctx.fill();
    }
  }

  // ===================================================================
  //  LA RUE
  // ===================================================================
  function rue(zone, images, { depart, arrivee, rocky = false, soir = false }) {
    const img = images.immeuble;
    const IW = 941, IH = 1672, PORTE = { x: 322, y: 1265, w: 298, h: 407 };
    let sB = 0.6, tuile = 565;
    // Les « lots » de la rue : façades et parc, et où l'on part / arrive
    let lots = [], x0 = 0, xFin = 0, LR = 0, maison = 0;
    function plan(H) {
      const hJC = Math.min(150, H * 0.18);
      sB = (hJC / 0.55) / PORTE.h; tuile = IW * sB;
      const portePos = (i) => i * tuile + (PORTE.x + PORTE.w / 2) * sB;
      if (depart === "metro") { lots = [{ t: "bati", x: 0, v: 1 }, { t: "bati", x: tuile, v: 0, maison: true }]; x0 = 108; maison = 1; xFin = portePos(1); LR = 2 * tuile; }
      if (depart === "immeuble") { lots = [{ t: "bati", x: 0, v: 0, maison: true }, { t: "bati", x: tuile, v: 2, coupe: tuile + 380 }, { t: "parc", x: tuile + 380 }]; x0 = portePos(0); maison = 0; xFin = tuile + 380 + 170; LR = tuile + 380 + 330; }
      if (depart === "parc") { lots = [{ t: "parc", x: -40, fin: 300 }, { t: "bati", x: 300, v: 2 }, { t: "bati", x: 300 + tuile, v: 0, maison: true }]; x0 = 202; maison = 2; xFin = 300 + tuile + (PORTE.x + PORTE.w / 2) * sB; LR = 300 + 2 * tuile; }
    }
    let Hplan = 0, x = 0, v = 0, pas = 0, pasRocky = 0, camX = 0;
    let saut = { z: 0, vz: 0 }, aboie = 0, bisou = -9, touches = 0, arrive = -1, porteOuv = 0;
    const effets = particules();
    const pigeons = [];
    const voitures = [];
    let prochaineVoiture = 1.2;
    const VMAX = 138;
    let dernierPas = 0;
    // Sons : la rue de Paris et une valse musette (plus douce le soir)
    Son.ambiance("ville", true, soir ? 0.75 : 1); Son.musique("musette", { vol: soir ? 0.55 : 0.75 });
    if (arrivee === "parc" || depart === "parc") Son.ambiance("parc", true, 0.5);

    return lancerScene(zone, {
      appui(p, e) {
        touches++;
        if (rocky) {
          if (saut.z <= 0.5) { saut.vz = 330; aboie = 0.35; Son.jouer("wouf"); vibrer(15); }
        } else if (e.t - bisou > 1) { bisou = e.t; Son.jouer("bisou"); }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        if (Hplan !== H) {
          Hplan = H; plan(H); x = x0; camX = limite(x - W * 0.4, 0, LR - W);
          pigeons.length = 0;
          for (const k of [0.3, 0.55, 0.78]) pigeons.push({ x: x0 + (xFin - x0) * k + hasard(-30, 30), y: 0, dy: hasard(6, 26), vol: false, vx: 0, vy: 0, z: 0, ph: hasard(0, 7), sens: Math.random() < 0.5 ? -1 : 1 });
        }
        const yS = H * 0.7, yP = yS + H * 0.075, yC = yS + H * 0.13;
        const hJC = Math.min(150, H * 0.18);
        // --- Marche : démarre doucement, freine devant l'arrivée ---
        const debut = depart === "metro" ? 0.9 : depart === "immeuble" ? 1.1 : 0.3;
        if (t > debut && arrive < 0) {
          const reste = xFin - x;
          v = Math.min(VMAX, v + 240 * dt);
          if (reste < (v * v) / (2 * 260)) v = Math.sqrt(Math.max(0, 2 * 260 * reste));
          x += v * dt;
          if (reste < 1.5) { x = xFin; v = 0; arrive = t; Son.jouer(arrivee === "parc" ? "pop" : "porte"); }
        }
        pas += dt * v / 21; pasRocky += dt * v / 7;
        if (Math.floor(pas) !== dernierPas) { dernierPas = Math.floor(pas); if (v > 20 && dernierPas % 2) Son.jouer("pasPave"); }
        camX+=(limite(x-W*(rocky ? .58 : .46),0,LR-W)-camX)*Math.min(1,dt*5);
        saut.vz -= 1100 * dt; saut.z = Math.max(0, saut.z + saut.vz * dt); if (saut.z === 0) saut.vz = 0;
        aboie = Math.max(0, aboie - dt);

        // --- Ciel ---
        const ciel = ctx.createLinearGradient(0, 0, 0, yS);
        if (soir) { ciel.addColorStop(0, "#5b5f9e"); ciel.addColorStop(0.6, "#e59a7a"); ciel.addColorStop(1, "#f7c98f"); }
        else { ciel.addColorStop(0, "#8ec5ea"); ciel.addColorStop(1, "#dff0f7"); }
        ctx.fillStyle = ciel; ctx.fillRect(0, 0, W, yS);
        nuages(ctx, W, yS, t, camX);

        ctx.save(); ctx.translate(-camX, 0);
        // --- Façades et parc ---
        for (const lot of lots) {
          if (lot.t === "bati") batiment(ctx, lot, yS, t, soir);
          else parc(ctx, lot, yS, yP, t);
        }
        // --- Trottoir, bordure, chaussée ---
        trottoir(ctx, yS, yC, H, camX, W);
        // Bouche de métro au départ
        if (depart === "metro") metro(ctx, 58, yP, yC, t, false);
        // Porte de l'immeuble qui s'ouvre (départ ou arrivée)
        const lotMaison = lots[maison];
        if (depart === "immeuble") porteOuv = 1 - lisse((t - 0.9) / 0.6);
        else if (arrivee === "immeuble" && arrive > 0) porteOuv = lisse((t - arrive) / 0.6);
        if (porteOuv > 0.01) porteLumiere(ctx, lotMaison.x, yS, porteOuv);

        // --- Pigeons qui s'envolent quand on approche ---
        for (const pg of pigeons) {
          if (!pg.vol && Math.abs(pg.x - (x + (rocky ? 80 : 30))) < 95) { pg.vol = true; pg.vx = hasard(70, 130); pg.vy = hasard(-260, -190); Son.jouer("envol"); }
          if (pg.vol) { pg.vy += 140 * dt; pg.x += pg.vx * dt; pg.z -= pg.vy * dt; pg.vy = Math.min(pg.vy, -60); }
          pg.ph += dt * (pg.vol ? 22 : 3);
        }
// Les plantations restent aux jonctions des façades, hors des accès.
        for(const lot of lots){
          if(lot.t!=='bati'||lot.x<160||Math.abs(lot.x-xFin)<115)continue;
          arbre(ctx,lot.x+6,yP-22,H,soir);
        }
        const entree = depart === "metro" ? lisse((t - 0.1) / 0.8) : depart === "immeuble" ? lisse((t - 0.7) / 0.5) : 1;
        const sortie = arrive > 0 ? lisse((t - arrive - 0.35) / 0.7) : 0;
        const alpha = entree * (1 - sortie);
        const monte = depart === "metro" ? (1 - entree) * 50 : 0;
        const enMarche = v > 5;
        const frame = enMarche ? [0, 1, 0, 2][Math.floor(pas) % 4] : 0;
        const rebond = enMarche ? Math.abs(Math.sin(pas * Math.PI / 2)) * hJC * 0.018 : 0;
        const versPorte = arrivee === "immeuble" ? sortie * 10 : 0;
        for(const lot of lots)if(lot.t==='bati'&&!lot.coupe)reverbere(ctx,lot.x+tuile*.82,yS+6,H,soir,t);
        // Nénette (un peu en retrait), bisou si on touche
        const rapproche=lisse((t-bisou)/.26)*(1-lisse((t-bisou-.6)/.3));
        const espace=hJC*.56;
        const nx=x-espace+rapproche*(espace-49),ny=yP-9-versPorte+monte;
        if(rocky){
          const xx=x-espace*1.95, yy=yP-15-versPorte;
          Maxime.dessiner(ctx,{x:xx,y:yy,h:hJC*.91,sens:1,temps:t,marche:enMarche,pas:pas+.6,alpha});
        }
        const fait = t - bisou < 0.9;
        ombre(ctx, nx, ny + 2, hJC * 0.26, hJC * 0.06, 0.4 * alpha);
        if(enMarche&&!fait)Art.pasNenette(ctx,nx,ny-Math.abs(Math.sin(pas*Math.PI/2+1))*3,hJC*.97,pas+.8,false,alpha);
        else Art.nenette(ctx,nx,ny,hJC*.97,fait?2:0,alpha);
        if (fait) effets.ajouter({ x: nx + 22, y: ny - hJC * 0.8, vx: 30, vy: -40, vie: 1, type: "coeur", taille: 6 });
        // JC
        ombre(ctx, x, yP + 2 - versPorte + monte, hJC * 0.28, hJC * 0.065, 0.45 * alpha);
        Art.papa(ctx,x,yP-rebond-versPorte+monte,hJC,enMarche?pas:null,false,alpha);
        // Rocky en laisse
        if (rocky) {
          const rx = x + 78, ry = yP + 12;
          const anneau = Rocky.dessiner(ctx, { x: rx, y: ry, z: saut.z, sens: 1, pose: saut.z > 1 ? "saut" : enMarche ? "trot" : "debout", pas: pasRocky, temps: t, echelle: 1.08, aboie: aboie > 0 ? 1 : 0, joie: 0.8, sansOmbre: alpha < 0.5 });
          // la laisse : de la main de JC à l'anneau du harnais, avec un peu de mou
          const mx = x + hJC * 0.17, my = yP - hJC * 0.43 - rebond;
          ctx.save(); ctx.globalAlpha = alpha;
          ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo((mx + anneau.x) / 2, Math.max(my, anneau.y) + 16 - Math.min(14, v / 10), anneau.x, anneau.y); ctx.stroke();
          ctx.restore();
          if (aboie > 0.15) bulle(ctx, "Wouf !", rx + 18, ry - 52 - saut.z, 1, 15);
        }
        // Pigeons (devant, près de la bordure)
        for (const pg of pigeons) pigeon(ctx, pg.x, yP + pg.dy - pg.z, pg.ph, pg.vol, pg.sens);
        // Bouche de métro : la rambarde de devant passe devant eux
        if (depart === "metro") metro(ctx, 58, yP, yC, t, true);
        // Arbres et réverbères au bord du trottoir (devant les passants)

        
        // Voitures qui passent
        prochaineVoiture -= dt;
        if (prochaineVoiture < 0) { prochaineVoiture = hasard(2.4, 4.2); voitures.push({ x: camX + W + 120, v: hasard(230, 320), c: ["#c0392b", "#2c3e8f", "#ecf0f1", "#1e1e24", "#e6b422"][Math.floor(hasard(0, 5))] }); }
        for (let i = voitures.length - 1; i >= 0; i--) {
          const vo = voitures[i]; vo.x -= vo.v * dt;
          voiture(ctx, vo.x, yC + (H - yC) * 0.62, vo.c, vo.x * 0.06);
          if (vo.x < camX - 200) voitures.splice(i, 1);
        }
        effets.maj(dt); effets.dessiner(ctx);
        ctx.restore();

        // Lumière du soir : teinte orangée + halos des réverbères
        if (soir) {
          ctx.save(); ctx.globalCompositeOperation = "multiply";
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8d86c9"); g.addColorStop(1, "#f0b48e");
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = "lighter";
          for(const lot of lots){if(lot.t!=="bati"||lot.coupe)continue;const lx=lot.x+tuile*.82;
            const sx = lx - camX; if (sx < -120 || sx > W + 120) continue;
            const hl = ctx.createRadialGradient(sx, yC - H * 0.42, 0, sx, yC - H * 0.42, 110);
            hl.addColorStop(0, "rgba(255,190,110,0.55)"); hl.addColorStop(1, "rgba(255,190,110,0)");
            ctx.fillStyle = hl; ctx.fillRect(sx - 120, yC - H * 0.42 - 120, 240, 240);
          }
          ctx.restore();
        }
        // Textes
        if (depart === "metro" && t < 0.2 && !e.titre) { e.titre = true; entete(zone, "Porte d'Orléans", "Paris 14ᵉ"); }
        if (depart === "parc" && !e.titre) { e.titre = true; }
        const aide = rocky ? "Touche l'écran : Rocky aboie !" : "Touche l'écran pour un bisou";
        if (touches === 0 && t > 2.2 && arrive < 0) pilule(ctx, aide, W / 2, H - 46, { taille: 14, alpha: lisse((t - 2.2) / 0.4) });
        if (depart === "parc") pilule(ctx, "Fin de journée… retour à la maison", W / 2, 60, { taille: 15, alpha: lisse((t - 0.4) / 0.4) * (1 - lisse((t - 3.4) / 0.4)) });
        if (depart === "immeuble") pilule(ctx, "Direction le parc Montsouris !", W / 2, 60, { taille: 15, alpha: lisse((t - 1) / 0.4) * (1 - lisse((t - 4.2) / 0.4)) });
        voile(ctx, W, H, Math.max(1 - lisse(t / 0.5), arrive > 0 ? lisse((t - arrive - 0.6) / 0.6) : 0));
        if (arrive > 0 && t - arrive > 1.25) { Son.ambiance("ville", false); Son.ambiance("parc", false); e.terminer(); }
      },
    });

    // ---------------- décors de la rue ----------------
    function batiment(ctx, lot, yS, t, soir) {
      const hB = IH * sB, xg = lot.x, xd = lot.coupe || lot.x + tuile;
      ctx.save();
      ctx.beginPath(); ctx.rect(xg, yS - hB - 10, xd - xg, hB + 10); ctx.clip();
      if (img && img.naturalWidth) ctx.drawImage(img, xg, yS - hB, tuile, hB);
      else { ctx.fillStyle = "#e8d3a8"; ctx.fillRect(xg, yS - hB, tuile, hB); }
      // Variantes : boulangerie, café… (stores au-dessus des fenêtres du rez-de-chaussée)
      const fen = (fx) => ({ x: xg + fx * sB, y: yS - (1672 - 1275) * sB, w: 130 * sB });
      if (lot.v === 1) { store(ctx, fen(75), "BOULANGERIE", "#f4ead7", "#2b4c8c"); store(ctx, fen(735), "PÂTISSERIE", "#f4ead7", "#2b4c8c"); }
      if (lot.v === 2) { store(ctx, fen(75), "CAFÉ", "#b8322a", "#fff3e0"); store(ctx, fen(735), "FLEURS", "#2f6b45", "#fff3e0"); }
      if (lot.maison) {
        // plaque de rue bleue, au coin
        const px = xg + 40, py = yS - 520 * sB;
        ctx.fillStyle = "#1f3f8f"; ctx.beginPath(); ctx.roundRect(px, py, 112, 40, 4); ctx.fill();
        ctx.strokeStyle = "#2f7d4f"; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.strokeRect(px + 5, py + 5, 102, 30);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = `600 8px ${POLICE}`; ctx.fillText("14ᵉ Arrᵗ", px + 56, py + 15);
        ctx.font = `800 12px ${POLICE}`; ctx.fillText("PORTE D'ORLÉANS", px + 56, py + 30);
      }
      if (lot.coupe) { // mur pignon au bout de la rangée d'immeubles
        ctx.fillStyle = "#d9c49b"; ctx.fillRect(xd - 14, yS - hB, 14, hB);
      }
      ctx.restore();
      if (soir) { // fenêtres allumées
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (const fx of [140, 800]) {
          const cx = xg + fx * sB, cy = yS - (1672 - 1400) * sB;
          if (cx > xd) continue;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60); g.addColorStop(0, "rgba(255,200,120,0.45)"); g.addColorStop(1, "rgba(255,200,120,0)");
          ctx.fillStyle = g; ctx.fillRect(cx - 60, cy - 60, 120, 120);
        }
        ctx.restore();
      }
    }
    function store(ctx, f, texte, toile, encre) {
      const y = f.y - 8, h = 34;
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(f.x - 10, y + h, f.w + 20, 6);
      ctx.fillStyle = toile;
      ctx.beginPath(); ctx.moveTo(f.x - 8, y); ctx.lineTo(f.x + f.w + 8, y); ctx.lineTo(f.x + f.w + 16, y + h); ctx.lineTo(f.x - 16, y + h); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      for (let i = 0; i < 6; i += 2) { const a = f.x - 8 + (f.w + 16) * i / 6, b = f.x - 8 + (f.w + 16) * (i + 1) / 6; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.lineTo(b + (b - f.x - f.w / 2) * 0.12, y + h); ctx.lineTo(a + (a - f.x - f.w / 2) * 0.12, y + h); ctx.fill(); }
      // festons
      ctx.fillStyle = toile;
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(f.x - 16 + (f.w + 32) * (i + 0.5) / 7, y + h, (f.w + 32) / 14, 0, Math.PI); ctx.fill(); }
      ctx.fillStyle = encre; ctx.textAlign = "center"; ctx.font = `800 ${Math.min(12, f.w / 7)}px ${POLICE}`;
      ctx.fillText(texte, f.x + f.w / 2, y + h * 0.62);
    }
    function porteLumiere(ctx, lx, yS, o) {
      const px = lx + PORTE.x * sB, py = yS - (IH - PORTE.y) * sB, pw = PORTE.w * sB, ph = PORTE.h * sB;
      const l = pw * 0.86 * o;
      const g = ctx.createLinearGradient(0, py, 0, py + ph);
      g.addColorStop(0, "#5a3a22"); g.addColorStop(1, "#f2c27a");
      ctx.fillStyle = g; ctx.fillRect(px + pw / 2 - l / 2, py + ph * 0.06, l, ph * 0.94);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = o * 0.5;
      const h = ctx.createRadialGradient(px + pw / 2, yS, 0, px + pw / 2, yS, 110);
      h.addColorStop(0, "rgba(255,200,120,0.8)"); h.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = h; ctx.fillRect(px - 60, yS - 110, pw + 120, 200);
      ctx.restore();
    }
    function trottoir(ctx, yS, yC, H, camX, W) {
      Art.trottoir(ctx,camX-10,yS,W+20,yC-yS+10,camX-10,false);
      // bordure + caniveau
      
      const r = ctx.createLinearGradient(0, yC + 11, 0, H);
      r.addColorStop(0, "#4d5058"); r.addColorStop(1, "#3c3e45");
      ctx.fillStyle = r; ctx.fillRect(camX - 10, yC + 11, W + 20, H - yC);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      const yl = yC + 11 + (H - yC - 11) * 0.82;
      for (let xx = Math.floor(camX / 90) * 90; xx < camX + W + 90; xx += 90) ctx.fillRect(xx, yl, 48, 4);
    }
    function metro(ctx, mx, yP, yC, t, devant) {
if(Art.rue.naturalWidth){if(!devant)ctx.drawImage(Art.rue,1010,398,662,485,mx-84,yP-134,183,135);return}
      // bouche de métro : trémie dans le trottoir + garde-corps vert + mât « MÉTRO »
      const w = 120, y0 = yP - 8;
      if (!devant) {
        ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.roundRect(mx - w / 2 + 4, y0 - 4, w - 8, 26, 3); ctx.fill();
        ctx.fillStyle = "#4b4b55"; for (let i = 0; i < 4; i++) ctx.fillRect(mx - w / 2 + 8, y0 + i * 6, w - 16, 2);
        // mât et enseigne
        const sx = mx + w / 2 - 4;
        ctx.fillStyle = "#1e3b2c"; ctx.fillRect(sx - 3, y0 - 168, 6, 170);
        ctx.fillStyle = "#1e3b2c"; ctx.beginPath(); ctx.roundRect(sx - 40, y0 - 196, 80, 26, 6); ctx.fill();
        ctx.fillStyle = "#f3e6b8"; ctx.font = `800 13px ${POLICE}`; ctx.textAlign = "center"; ctx.fillText("MÉTRO", sx, y0 - 178);
        ctx.fillStyle = "#e98a3a"; ctx.beginPath(); ctx.arc(sx, y0 - 206, 7, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,170,90,0.35)"; ctx.beginPath(); ctx.arc(sx, y0 - 206, 13, 0, 7); ctx.fill();
        // garde-corps du fond
        balustrade(ctx, mx - w / 2, y0 - 6, w, 30);
      } else {
        balustrade(ctx, mx - w / 2, y0 + 24, w, 26);
      }
    }
    function balustrade(ctx, x, y, w, h) {
      ctx.strokeStyle = "#1e3b2c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y - h); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let i = 0; i <= 12; i++) { const xx = x + w * i / 12; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y - h); ctx.stroke(); }
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const xx = x + w * (i + 0.5) / 6; ctx.moveTo(xx + 6, y - h * 0.5); ctx.arc(xx, y - h * 0.5, 6, 0, 7); }
      ctx.stroke();
    }
    function parc(ctx, lot, yS, yP, t) {
      if(Art.grille.naturalWidth){
        const w=(lot.fin||LR+60)-lot.x,centre=lot.x+w*.5;
        const h=Math.min(yS*.86,w*1.14);
        ctx.save();
        const ombre=ctx.createRadialGradient(centre,yS,0,centre,yS,w*.62);
        ombre.addColorStop(0,'#1c352779');ombre.addColorStop(1,'#15312100');
        ctx.fillStyle=ombre;ctx.fillRect(lot.x-30,yS-8,w+60,14);
        ctx.drawImage(Art.grille,lot.x-34,yS-h+10,w+68,h);
        ctx.restore();return;
      }
      const xg = lot.x, xd = lot.fin || LR + 60;
      // pelouse et massifs derrière la grille
      ctx.fillStyle = "#6f9f52"; ctx.fillRect(xg, yS - 60, xd - xg, 60);
      for (let i = 0; xg + i * 120 < xd + 60; i++) {           // grands arbres du fond
        const ax = xg + 40 + i * 120, r = 110 + (i % 3) * 22, ay = yS - 150 - r * 0.9;
        ctx.fillStyle = "#4f4130"; ctx.fillRect(ax - 8, ay, 16, yS - ay);
        feuillage(ctx, ax, ay, r, i + 3, "#8fbf68", "#2f5a32");
      }
      for (let i = 0; xg + i * 70 < xd; i++) {                 // massifs devant
        const ax = xg + 30 + i * 70 + (i % 2) * 18, ay = yS - 40 - (i % 3) * 18, r = 54 + (i % 3) * 14;
        ctx.fillStyle = "#5c4a36"; ctx.fillRect(ax - 5, ay - r * 0.3, 10, r * 0.5);
        feuillage(ctx, ax, ay - r * 0.7, r, i + 11);
      }
      // muret + grille verte à pointes dorées
      ctx.fillStyle = "#cfc6b4"; ctx.fillRect(xg, yS - 18, xd - xg, 18);
      ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(xg, yS - 4, xd - xg, 4);
      const porteX = lot.fin ? lot.fin - 150 : xg + 170;
      for (let xx = xg + 4; xx < xd; xx += 11) {
        if (Math.abs(xx - porteX) < 46) continue;
        ctx.fillStyle = "#1f3a2c"; ctx.fillRect(xx, yS - 118, 3, 100);
        ctx.fillStyle = "#c9a646"; ctx.beginPath(); ctx.moveTo(xx - 2, yS - 118); ctx.lineTo(xx + 1.5, yS - 128); ctx.lineTo(xx + 5, yS - 118); ctx.fill();
      }
      ctx.fillStyle = "#1f3a2c"; ctx.fillRect(xg, yS - 100, xd - xg, 3); ctx.fillRect(xg, yS - 40, xd - xg, 3);
      // piliers de l'entrée et enseigne
      for (const s of [-1, 1]) {
        const px = porteX + s * 52;
        ctx.fillStyle = "#e2dacb"; ctx.fillRect(px - 14, yS - 170, 28, 170);
        ctx.fillStyle = "#cbbfa9"; ctx.fillRect(px - 17, yS - 178, 34, 12);
        ctx.fillStyle = "#1f3a2c"; ctx.beginPath(); ctx.arc(px, yS - 190, 9, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "#1f3a2c"; ctx.beginPath(); ctx.roundRect(porteX - 70, yS - 222, 140, 30, 6); ctx.fill();
      ctx.strokeStyle = "#c9a646"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#e9cf7a"; ctx.font = `800 13px ${POLICE}`; ctx.textAlign = "center"; ctx.fillText("PARC MONTSOURIS", porteX, yS - 202);
      // allée qui entre dans le parc
      ctx.fillStyle = "#d8c7a0"; ctx.beginPath(); ctx.moveTo(porteX - 36, yS); ctx.lineTo(porteX + 36, yS); ctx.lineTo(porteX + 22, yS - 60); ctx.lineTo(porteX - 22, yS - 60); ctx.fill();
    }
    function arbre(ctx, ax, y, H, soirTeinte) {
if(Art.bocage.naturalWidth){const h=Math.min(H*.47,tuile*.69);ctx.drawImage(Art.bocage,0,0,644,594,ax-h*.54,y-h,h*1.08,h);return}
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(ax, y + 3, 24, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#2a2d30"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ax, y, 24, 5, 0, 0, 7); ctx.stroke();
      const g = ctx.createLinearGradient(ax - 8, 0, ax + 8, 0); g.addColorStop(0, "#7a6a58"); g.addColorStop(1, "#4d4136");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(ax - 9, y); ctx.lineTo(ax - 6, -10); ctx.lineTo(ax + 6, -10); ctx.lineTo(ax + 9, y); ctx.fill();
      // feuillage qui déborde en haut de l'écran
      feuillage(ctx, ax, 30, 120, Math.round(ax / 10));
    }
    function reverbere(ctx, lx, y, H, soirAllume, t) {
      ctx.fillStyle = "#23272b";
      ctx.fillRect(lx - 3, y - H * 0.42, 6, H * 0.42);
      ctx.fillRect(lx - 7, y - 16, 14, 16);
      ctx.beginPath(); ctx.moveTo(lx - 12, y - H * 0.42 - 2); ctx.lineTo(lx + 12, y - H * 0.42 - 2); ctx.lineTo(lx + 8, y - H * 0.42 - 30); ctx.lineTo(lx - 8, y - H * 0.42 - 30); ctx.fill();
      ctx.fillStyle = soirAllume ? "#ffd58a" : "#cfd9de"; ctx.fillRect(lx - 7, y - H * 0.42 - 26, 14, 20);
    }
    function pigeon(ctx, px, py, ph, vol, sens) {
      ctx.save(); ctx.translate(px, py); ctx.scale(vol ? 1 : sens, 1);
      if (!vol) { ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.beginPath(); ctx.ellipse(0, 1, 8, 2, 0, 0, 7); ctx.fill(); }
      const picore = vol ? 0 : Math.max(0, Math.sin(ph * 2)) * 4;
      ctx.fillStyle = "#8b93a1"; ctx.beginPath(); ctx.ellipse(0, -6, 8, 5, -0.1, 0, 7); ctx.fill();
      ctx.fillStyle = "#6f7685"; ctx.beginPath(); ctx.ellipse(6, -9 + picore, 3.6, 3.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#7fb29a"; ctx.beginPath(); ctx.ellipse(4, -6 + picore * 0.5, 2.5, 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e0a15e"; ctx.beginPath(); ctx.moveTo(9, -9 + picore); ctx.lineTo(12, -8 + picore); ctx.lineTo(9, -7.6 + picore); ctx.fill();
      ctx.fillStyle = "#5a606c"; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-13, -4); ctx.lineTo(-8, -3); ctx.fill();
      if (vol) { const a = Math.sin(ph) * 0.9; ctx.fillStyle = "#9aa2ae"; ctx.beginPath(); ctx.ellipse(-1, -8, 3, 11, 1.2 + a, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = "#c96f6f"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1, -2); ctx.lineTo(-1, 0); ctx.moveTo(2, -2); ctx.lineTo(2, 0); ctx.stroke(); }
      ctx.restore();
    }
    function voiture(ctx, vx, vy, couleur, roue) {
if(Art.rue.naturalWidth){const rouge=couleur.charCodeAt(1)%2;ctx.save();ctx.translate(vx,vy);if(!rouge)ctx.scale(-1,1);ctx.drawImage(Art.rue,rouge?926:0,0,845,397,-81,-71,162,74);ctx.restore();return}
      ctx.save(); ctx.translate(vx, vy);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 2, 82, 7, 0, 0, 7); ctx.fill();
      const g = ctx.createLinearGradient(0, -48, 0, 0); g.addColorStop(0, couleur); g.addColorStop(1, "rgba(0,0,0,0.35)");
      ctx.fillStyle = couleur;
      ctx.beginPath(); ctx.moveTo(-80, -12); ctx.quadraticCurveTo(-82, -30, -60, -32); ctx.lineTo(-38, -34); ctx.quadraticCurveTo(-20, -56, 20, -54); ctx.quadraticCurveTo(44, -52, 56, -34); ctx.quadraticCurveTo(80, -30, 82, -14); ctx.lineTo(80, -6); ctx.lineTo(-80, -6); ctx.fill();
      ctx.fillStyle = g; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = "#a9c3d6";
      ctx.beginPath(); ctx.moveTo(-30, -36); ctx.quadraticCurveTo(-16, -50, 0, -50); ctx.lineTo(0, -36); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -36); ctx.lineTo(6, -50); ctx.quadraticCurveTo(36, -50, 46, -36); ctx.fill();
      ctx.fillStyle = "#ffe9a8"; ctx.fillRect(-81, -24, 6, 5);
      ctx.fillStyle = "#c0392b"; ctx.fillRect(77, -24, 5, 5);
      for (const rx of [-50, 50]) {
        ctx.fillStyle = "#1a1a1e"; ctx.beginPath(); ctx.arc(rx, -6, 13, 0, 7); ctx.fill();
        ctx.fillStyle = "#a7acb3"; ctx.beginPath(); ctx.arc(rx, -6, 6, 0, 7); ctx.fill();
        ctx.strokeStyle = "#6c7077"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx, -6); ctx.lineTo(rx + Math.cos(roue) * 6, -6 + Math.sin(roue) * 6); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ===================================================================
  //  LE SALON (dessiné une fois par taille d'écran, réutilisé par la sieste)
  // ===================================================================
  function salonPlan(W, H) {
    const yM=H*.315;
    return {
      yM,fenetre:{x:324,y:H*.04,w:66,h:H*.28},
      porte:{x:150,y:H,w:90,h:0},
      crochet:{x:14,y:H*.313},
      canape:{x:85,y:H*.341,w:208,h:94},
      lampe:{x:69,y:H*.341+74},
      tapis:{x:50,y:H*.52,w:286,h:H*.245},
      table:{x:103,y:H*.341+105,w:168,h:60},
      fauteuil:{x:331,y:H*.341+119},
      panier:{x:325,y:H*.835},
      plante:{x:43,y:H*.341+114},
      piste:{cx:195,cy:H*.7,rx:103,ry:H*.102},
    };
  }
  // Le tapis et les ombres restent au sol quand Rocky passe devant.
  function fondSalon(W,H,dpr,nuit=false) {
    const P=salonPlan(W,H), c=document.createElement("canvas");
    c.width=Math.ceil(W*dpr); c.height=Math.ceil(H*dpr);
    const x=c.getContext("2d"); x.scale(dpr,dpr);
    Art.salon(x,W,H,false);
    const y=P.canape.y+P.canape.h;
    function ombreDouce(cx,cy,w,h,alpha,angle=0) {
      x.save(); x.translate(cx,cy); x.rotate(angle); x.scale(w,h);
      const g=x.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,"rgba(47,29,26,"+alpha+")");
      g.addColorStop(.55,"rgba(47,29,26,"+alpha*.62+")");
      g.addColorStop(1,"rgba(47,29,26,0)");
      x.fillStyle=g; x.fillRect(-1,-1,2,2); x.restore();
    }
    // Laine chinée, avec des bords qui convergent vers la cuisine.
    function tapis(m) {
      x.beginPath(); x.moveTo(81+m,y-18+m); x.lineTo(302-m,y-18+m);
      x.lineTo(338-m,y+94-m); x.lineTo(40+m,y+94-m); x.closePath();
    }
    x.save(); tapis(0); x.shadowColor="#35201880"; x.shadowBlur=4*dpr;
    x.shadowOffsetY=2*dpr; x.shadowOffsetX=-2*dpr;
    const laine=x.createLinearGradient(48,y,320,y+50);
    laine.addColorStop(0,"#ab9380"); laine.addColorStop(.6,"#d4c1a8"); laine.addColorStop(1,"#e8dbc4");
    x.fillStyle=laine; x.fill(); x.restore();
    x.save(); tapis(0); x.clip();
    for(const m of [4,7,12]){tapis(m);x.strokeStyle=m===7?"#fff6df77":"#72534466";x.stroke()}
    let seed=23;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<18000;i++){
      x.fillStyle=i%2?"#fff9e833":"#59352726";
      x.fillRect(40+rnd()*298,y-18+rnd()*112,1.8,.65);
    }
    x.restore();
    ombreDouce(164,y-5,153,23,.54);
    ombreDouce(187,y-5,111,12,.72);
    for(const xx of [101,277])ombreDouce(xx,y-1,12,4,.72);
    for(const [p,w,h] of [[P.lampe,20,6],[P.plante,24,7],[P.fauteuil,42,12]]){
      ombreDouce(p.x-15,p.y-2,w*1.7,h*1.4,.34,-.16);
      ombreDouce(p.x,p.y-3,w,h,.58);
    }
    const tx=P.table.x+84,ty=P.table.y+55;
    ombreDouce(tx-9,ty-13,105,26,.54);
    for(const dx of [-72,-5,5,72])ombreDouce(tx+dx,ty,10,4,.65);
    ombreDouce(P.panier.x-9,P.panier.y+4,65,16,.55);
    if(nuit){x.fillStyle="#1520478c";x.fillRect(0,0,W,H)}
    return c;
  }
  function fenetre(ctx, P, t, nuit) {
    const F = P.fenetre;
    const g = ctx.createLinearGradient(0, F.y, 0, F.y + F.h);
    if (nuit) { g.addColorStop(0, "#141b3d"); g.addColorStop(1, "#38407a"); } else { g.addColorStop(0, "#9fd2f0"); g.addColorStop(1, "#e3f1f6"); }
    ctx.fillStyle = g; ctx.fillRect(F.x, F.y, F.w, F.h);
    // toits de Paris
    ctx.fillStyle = nuit ? "#232845" : "#8d9aac";
    ctx.beginPath(); ctx.moveTo(F.x, F.y + F.h * 0.62);
    for (const [dx, dy] of [[10, 0.6], [18, 0.5], [34, 0.5], [40, 0.58], [58, 0.56], [64, 0.46], [80, 0.46], [86, 0.55], [100, 0.55]]) ctx.lineTo(F.x + dx, F.y + F.h * dy);
    ctx.lineTo(F.x + F.w, F.y + F.h); ctx.lineTo(F.x, F.y + F.h); ctx.fill();
    if (nuit) {
      ctx.fillStyle = "#fbf3cf"; ctx.beginPath(); ctx.arc(F.x + 72, F.y + 26, 9, 0, 7); ctx.fill();
      ctx.fillStyle = "#141b3d"; ctx.beginPath(); ctx.arc(F.x + 76, F.y + 23, 8, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffd27a";
      for (const [dx, dy] of [[14, 0.7], [44, 0.66], [70, 0.62], [90, 0.72]]) ctx.fillRect(F.x + dx, F.y + F.h * dy, 3, 4);
    }
    // croisillons + rideaux
    ctx.strokeStyle = "#f8f4ec"; ctx.lineWidth = 4; ctx.strokeRect(F.x, F.y, F.w, F.h);
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(F.x + F.w / 2, F.y); ctx.lineTo(F.x + F.w / 2, F.y + F.h);
    for (let k = 1; k < 4; k++) { ctx.moveTo(F.x, F.y + F.h * k / 4); ctx.lineTo(F.x + F.w, F.y + F.h * k / 4); }
    ctx.stroke();
    ctx.strokeStyle = "#2b2f36"; ctx.lineWidth = 1.5;
    ctx.beginPath(); for (let k = 0; k <= 10; k++) { ctx.moveTo(F.x + k * F.w / 10, F.y + F.h - 26); ctx.lineTo(F.x + k * F.w / 10, F.y + F.h); } ctx.moveTo(F.x, F.y + F.h - 26); ctx.lineTo(F.x + F.w, F.y + F.h - 26); ctx.stroke();
    for (const s of [-1, 1]) {
      const cx = s < 0 ? F.x - 8 : F.x + F.w - 10, ond = Math.sin(t * 0.8 + s) * 1.5;
      const rg = ctx.createLinearGradient(cx, 0, cx + 18, 0); rg.addColorStop(0, "#2f4a7a"); rg.addColorStop(0.5, "#46689f"); rg.addColorStop(1, "#2a416b");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(cx, F.y - 8); ctx.lineTo(cx + 18, F.y - 8); ctx.quadraticCurveTo(cx + 14 + ond, F.y + F.h * 0.5, cx + 20, F.y + F.h + 4); ctx.lineTo(cx - 2, F.y + F.h + 4); ctx.quadraticCurveTo(cx + 3 - ond, F.y + F.h * 0.5, cx, F.y - 8); ctx.fill();
    }
    ctx.fillStyle = "#8a6a3a"; ctx.fillRect(F.x - 14, F.y - 12, F.w + 28, 4);
  }
  function canape(ctx, P) {
    if(Art.sable.naturalWidth)return Art.dessinerCuir(ctx,P.canape);
    const C = P.canape;
    ombre(ctx, C.x + C.w / 2, C.y + C.h - 4, C.w * 0.6, 10, 0.3);
    const g = ctx.createLinearGradient(0, C.y, 0, C.y + C.h);
    g.addColorStop(0, "#3f6e73"); g.addColorStop(1, "#2c5256");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(C.x, C.y, C.w, 54, 14); ctx.fill();             // dossier
    ctx.fillStyle = "#4b8288"; ctx.beginPath(); ctx.roundRect(C.x + 12, C.y + 42, C.w - 24, 50, 10); ctx.fill(); // assise
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(C.x + C.w / 2 - 1, C.y + 44, 2, 46);
    ctx.fillStyle = "#35626a";
    ctx.beginPath(); ctx.roundRect(C.x - 4, C.y + 28, 22, 72, 10); ctx.fill();
    ctx.beginPath(); ctx.roundRect(C.x + C.w - 18, C.y + 28, 22, 72, 10); ctx.fill();
    ctx.fillStyle = "#e7c35a"; ctx.beginPath(); ctx.roundRect(C.x + 22, C.y + 20, 30, 26, 8); ctx.fill();   // coussin
    ctx.fillStyle = "#d9604a"; ctx.beginPath(); ctx.roundRect(C.x + C.w - 54, C.y + 20, 30, 26, 8); ctx.fill();
    ctx.fillStyle = "#2a2a2a"; ctx.fillRect(C.x + 6, C.y + C.h - 14, 5, 12); ctx.fillRect(C.x + C.w - 11, C.y + C.h - 14, 5, 12);
  }
  function lampe(ctx, P, allumee) {
    if(Art.mobilier.naturalWidth){ctx.save();if(!allumee)ctx.filter="brightness(.91) saturate(.72)";Art.objet(ctx,4,P.lampe.x,P.lampe.y,48,121);ctx.restore();return}
    const L = P.lampe;
    ombre(ctx, L.x, L.y, 14, 4, 0.3);
    ctx.fillStyle = "#2b2b2f"; ctx.fillRect(L.x - 1.5, L.y - 120, 3, 120); ctx.fillRect(L.x - 10, L.y - 3, 20, 4);
    ctx.fillStyle = allumee ? "#ffe3a3" : "#e9dcc0";
    ctx.beginPath(); ctx.moveTo(L.x - 12, L.y - 120); ctx.lineTo(L.x + 12, L.y - 120); ctx.lineTo(L.x + 18, L.y - 96); ctx.lineTo(L.x - 18, L.y - 96); ctx.fill();
  }
  function table(ctx, P) {
    // Vue de face, parallèle au canapé. Les deux carrés partagent le bord central.
    ctx.save(); ctx.translate(P.table.x+84,P.table.y+55);
    for(const fond of [true,false]){
      for(const dx of [-72,-5,5,72]){
        const x=fond?dx*.89:dx, y=fond?-33:0;
        const g=ctx.createLinearGradient(x-4,0,x+4,0);
        g.addColorStop(0,"#aba098");g.addColorStop(.28,"#d1c9c4");g.addColorStop(1,"#f4efea");
        ctx.fillStyle=g;ctx.fillRect(x-4,y-27,8,27);
        ctx.fillStyle=fond?"#55413666":"#60453722";ctx.fillRect(x-4,y-27,8,5);
      }
    }
    const bord=ctx.createLinearGradient(-78,0,78,0);
    bord.addColorStop(0,"#c6bbb3");bord.addColorStop(1,"#ece7e2");
    ctx.fillStyle=bord;ctx.fillRect(-78,-29,156,7);
    ctx.beginPath();ctx.moveTo(-78,-29);ctx.lineTo(-69,-62);
    ctx.lineTo(69,-62);ctx.lineTo(78,-29);ctx.closePath();
    const dessus=ctx.createLinearGradient(-57,-64,45,-22);
    dessus.addColorStop(0,"#e3dbd6");dessus.addColorStop(1,"#fffdf9");
    ctx.fillStyle=dessus;ctx.fill();ctx.strokeStyle="#fff9ef";ctx.lineWidth=.8;ctx.stroke();
    ctx.fillStyle="#84766c99";ctx.fillRect(-.5,-62,1,40);
    // Garder le livre et la tasse de la photo, sans incliner la tasse.
    if(Art.mobilierparis.naturalWidth){
      ctx.translate(-61,-57);ctx.scale(.233,.233);ctx.translate(-72,-386);
      ctx.beginPath();ctx.moveTo(72,455);ctx.lineTo(119,404);ctx.lineTo(193,422);
      ctx.lineTo(200,386);ctx.lineTo(246,386);ctx.lineTo(270,414);ctx.lineTo(265,447);
      ctx.lineTo(191,451);ctx.lineTo(146,478);ctx.closePath();ctx.clip();
      ctx.drawImage(Art.mobilierparis,0,0,640,640);
    }
    ctx.restore();
  }
  function fauteuil(ctx, P) {
    if(Art.mobilierparis.naturalWidth)return Art.meuble(ctx,0,P.fauteuil.x,P.fauteuil.y,90,98);
    const F = P.fauteuil;
    ombre(ctx, F.x, F.y, 46, 9, 0.3);
    ctx.fillStyle = "#b0603f"; ctx.beginPath(); ctx.roundRect(F.x - 42, F.y - 96, 84, 56, 16); ctx.fill();
    ctx.fillStyle = "#c97452"; ctx.beginPath(); ctx.roundRect(F.x - 36, F.y - 54, 72, 44, 10); ctx.fill();
    ctx.fillStyle = "#9c5437"; ctx.beginPath(); ctx.roundRect(F.x - 46, F.y - 66, 18, 58, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(F.x + 28, F.y - 66, 18, 58, 8); ctx.fill();
    ctx.fillStyle = "#2a2a2a"; ctx.fillRect(F.x - 38, F.y - 10, 5, 10); ctx.fillRect(F.x + 33, F.y - 10, 5, 10);
  }
  function plaidPlie(ctx, x, y) {
    Art.accessoire(ctx,"rubans",3,x,y+14,58,40);

  }
  function panier(ctx, P) {
if(Art.mobilier.naturalWidth)return Art.objet(ctx,3,326,P.panier.y+13,101,58);
    const B = P.panier;
    ombre(ctx, B.x, B.y + 6, 50, 10, 0.3);
    ctx.fillStyle = "#8a7660"; ctx.beginPath(); ctx.ellipse(B.x, B.y - 6, 46, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#cdb9a0"; ctx.beginPath(); ctx.ellipse(B.x, B.y - 8, 36, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e86a8a"; ctx.save(); ctx.translate(B.x + 36, B.y + 10); ctx.rotate(-0.3);   // os en caoutchouc
    ctx.fillRect(-8, -2, 16, 4); for (const s of [-1, 1]) for (const u of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 9, u * 2.5, 3, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function plante(ctx, P, t) {
    if(Art.mobilierparis.naturalWidth)return Art.meuble(ctx,3,P.plante.x,P.plante.y,58,76);
    const L = P.plante;
    ombre(ctx, L.x, L.y, 18, 5, 0.3);
    ctx.fillStyle = "#c46a45"; ctx.beginPath(); ctx.moveTo(L.x - 14, L.y - 26); ctx.lineTo(L.x + 14, L.y - 26); ctx.lineTo(L.x + 10, L.y); ctx.lineTo(L.x - 10, L.y); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42 + Math.sin(t * 0.9 + i) * 0.03, l = 40 + (i % 3) * 10;
      const ex = L.x + Math.cos(a) * l, ey = L.y - 26 + Math.sin(a) * l;
      ctx.strokeStyle = "#3d6b3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L.x, L.y - 26); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = i % 2 ? "#4f8a48" : "#3f7a3e"; ctx.beginPath(); ctx.ellipse(ex, ey, 12, 7, a, 0, 7); ctx.fill();
    }
  }
  function laisseAccrochee(ctx, P, t) {
    const k = P.crochet, s = Math.sin(t * 1.4) * 2;
    ctx.fillStyle="#9f7244";ctx.beginPath();ctx.roundRect(k.x-13,k.y-5,26,10,4);ctx.fill();
    ctx.fillStyle="#ece0cc";ctx.beginPath();ctx.arc(k.x,k.y,4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(k.x, k.y + 2); ctx.quadraticCurveTo(k.x - 14, k.y + 30, k.x - 2 + s, k.y + 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(k.x, k.y + 2); ctx.quadraticCurveTo(k.x + 12, k.y + 28, k.x - 2 + s, k.y + 52); ctx.stroke();
    mousqueton(ctx, k.x - 2 + s, k.y + 58);
  }
  function mousqueton(ctx, x, y) {
    ctx.strokeStyle = "#c9ccd3"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x - 4, y - 6, 8, 13, 4); ctx.stroke();
    ctx.fillStyle = "#8d929b"; ctx.fillRect(x - 1.5, y - 10, 3, 5);
  }

  // ===================================================================
  //  L'APPARTEMENT : attraper Rocky, puis lui mettre la laisse
  // ===================================================================
  function appartement(zone, images) {
    let P = null, fond = null, cle = "";
    const effets = particules();
    // Rocky
    const R = { x: 330, y: 0, z: 0, vz: 0, sens: -1, pose: "assis", pas: 0, aboie: 0, joie: 1, theta: 0, dir: 1, v: 0, vmax: 290, minuteur: 2.2, pause: 0, dureePause: 1.0, rates: 0 };
    let phase = "intro", tPhase = 0, debutJeu = 0, tapis = [];
    let laisse = { tenue: false, x: 0, y: 0, retour: 0, accrochee: false };
    let tap = null;
    const changer = (p) => { phase = p; tPhase = 0; };
    Son.ambiance("interieur", true); Son.musique("musette", { vol: 0.5 });

    return lancerScene(zone, {
      appui(p, e) {
        tap = { x: p.x, y: p.y, t: e.t };
        if (phase === "jeu") {
          const d = Math.hypot(p.x - R.x, p.y - (R.y - 22 - R.z));
          if (d < 62) {
            if (R.v < 80 || R.rates >= 3) { attrape(e); }
            else {
              R.vz = 300; R.rates++; R.vmax *= 0.8; R.dureePause += 0.35; R.aboie = 0.3;
              Son.jouer("wouf", 1.15); Son.jouer("galop"); tapis.push({ texte: ["Hop !", "Raté !", "Trop rapide !"][R.rates % 3], x: R.x, y: R.y - 60, t: e.t });
            }
          } else Son.jouer("tap");
        } else if (phase === "laisse" && !laisse.accrochee) {
          if (Math.hypot(p.x - laisse.x, p.y - laisse.y) < 60) { laisse.tenue = true; Son.jouer("pop"); }
        }
      },
      glisse(p) { if (laisse.tenue) { laisse.x = p.x; laisse.y = p.y; } },
      leve(p, e) {
        if (!laisse.tenue) return;
        laisse.tenue = false;
        const a = R.anneau || { x: R.x, y: R.y - 30 };
        if (Math.hypot(laisse.x - a.x, laisse.y - a.y) < 66) {
          laisse.accrochee = true; Son.jouer("clic"); vibrer(40);
          setTimeout(() => { Son.jouer("reussi"); }, 150);
          R.vz = 320; R.aboie = 0.5; Son.jouer("wouf");
          for (let i = 0; i < 6; i++) effets.ajouter({ x: R.x, y: R.y - 40, vx: hasard(-60, 60), vy: hasard(-120, -60), vie: 1.1, type: "coeur", taille: 6 });
          changer("depart");
        } else { laisse.retour = 1; Son.jouer("rate"); }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        window.__salon = { R, laisse, phase };   // pour les tests automatiques
        if (cle !== `${W}x${H}`) {
          cle = `${W}x${H}`; P = salonPlan(W, H); fond = fondSalon(W, H, dpr);
          if(phase==="intro"){R.x=P.piste.cx+P.piste.rx;R.y=P.piste.cy;}
          laisse.x = P.crochet.x - 2; laisse.y = P.crochet.y + 58;
        }
        tPhase += dt;
        // ------------- logique -------------
        R.vz -= 1200 * dt; R.z = Math.max(0, R.z + R.vz * dt); if (R.z === 0) R.vz = 0;
        R.aboie = Math.max(0, R.aboie - dt);
        const S = P.piste;
        if (phase === "intro") {
          R.pose = "assis"; R.sens = 1; R.joie = 1;
          if(tPhase>=.9&&tPhase-dt<.9){R.aboie=.3;Son.jouer("wouf");Son.jouer("porte")}
          if (tPhase > 1.6 && R.z === 0 && tPhase < 3.6) { R.vz = 280; R.pose = "saut"; if (Math.random() < 0.5) { R.aboie = 0.25; Son.jouer("wouf", 1.1); } effets.ajouter({ x: R.x + 10, y: R.y - 50, vx: hasard(-20, 20), vy: -60, vie: 1, type: "coeur", taille: 5 }); }
          if (R.z > 0) R.pose = "saut";
          if (tPhase > 4) {
            changer("jeu"); debutJeu = t;
            R.theta = Math.atan2((R.y - S.cy) / S.ry, (R.x - S.cx) / S.rx); R.v = 120;
            tapis.push({ texte: "Il fait la fête !", x: R.x, y: R.y - 70, t });
          }
        } else if (phase === "jeu") {
          // Course autour du tapis, avec des arrêts « on joue ? »
          if (R.pause > 0) {
            R.pause -= dt; R.v = Math.max(0, R.v - 1400 * dt);
            R.pose = R.v < 30 ? "salut" : "course";
            if (R.rates >= 3) R.pause = Math.max(R.pause, 0.5);
            if (R.pause <= 0) { R.minuteur = hasard(1.5, 2.6); if (Math.random() < 0.35) R.dir *= -1; }
          } else {
            R.v = Math.min(R.vmax, R.v + 520 * dt);
            R.minuteur -= dt;
            if (R.minuteur <= 0) { R.pause = R.dureePause; R.aboie = 0.3; Son.jouer("wouf", 1.05); }
            R.pose = "course";
          }
          const vitTheta = R.v / Math.hypot(S.rx * Math.sin(R.theta), S.ry * Math.cos(R.theta));
          R.theta += R.dir * vitTheta * dt;
          const nx = S.cx + S.rx * Math.cos(R.theta), ny = S.cy + S.ry * Math.sin(R.theta);
          if (Math.abs(nx - R.x) > 0.3) R.sens = nx > R.x ? 1 : -1;
          R.x = nx; R.y = ny; R.pas += R.v * dt / 10;
          if (R.v > 150 && Math.random() < dt * 18) effets.ajouter({ x: R.x - R.sens * 18, y: R.y - 2, vx: -R.sens * 30, vy: -10, vie: 0.5, taille: 3, couleur: "rgba(190,160,120,0.5)" });
        } else if (phase === "attrape") {
          // il trotte jusqu'au milieu du tapis et s'assoit
          const cx = 196, cy = P.tapis.y + P.tapis.h * 0.78;
          const d = Math.hypot(cx - R.x, cy - R.y);
          if (d > 3) { const k = Math.min(1, 160 * dt / d); R.sens = cx > R.x ? 1 : -1; R.x += (cx - R.x) * k; R.y += (cy - R.y) * k; R.pose = "trot"; R.pas += dt * 16; }
          else { R.pose = "assis"; R.sens = 1; }
          if (tPhase > 1.6) changer("laisse");
        } else if (phase === "laisse") {
          R.pose = "assis"; R.sens = 1;
          if (laisse.retour > 0) {
            laisse.retour = Math.max(0, laisse.retour - dt * 3.5);
            const k = 1 - Math.pow(laisse.retour, 2);
        // Le mousqueton revient vers la main en mouvement.
          }
        } else if (phase === "depart") {
          // Rocky tire vers la porte, JC et Nénette suivent
          if (tPhase > 0.8) {
            const cx=196,cy=H*1.09;
            const d = Math.hypot(cx - R.x, cy - R.y);
            if (d > 4) { const k = Math.min(1, 190 * dt / d); R.sens = cx > R.x ? 1 : -1; R.x += (cx - R.x) * k; R.y += (cy - R.y) * k; R.pose = "trot"; R.pas += dt * 18; }
          } else R.pose = R.z > 0 ? "saut" : "assis";
          if (tPhase > 3.4) { Son.ambiance("interieur", false); e.terminer(); }
        }

        // ------------- dessin -------------
        ctx.drawImage(fond,0,0,W,H);

        // Les trois entrées sont dans le prolongement de la pièce, au premier plan.
        if(phase==="intro"||phase==="jeu"||(phase==="attrape"&&tPhase<.58))laisseAccrochee(ctx,P,t);
        const entree = lisse((tPhase - 1.1) / 1.2);
        const pileur = [];
        const debut=phase==="intro",prend=phase==="attrape",tient=phase==="laisse"||phase==="depart";
        const u=debut?lisse((tPhase-.64)/1.62):1;
        const sortie=phase==="depart"?lisse((tPhase-1.24)/1.65):0;
        const jcPos={x:65+14*(1-u),y:H*(.63+.56*(1-u))};
        const nePos={x:341-12*(1-u),y:H*(.63+.55*(1-u)+.56*sortie)};
        const va=prend?lisse(tPhase/.58):1;
        const pres=prend?lisse((tPhase-.58)/1.02):1;
        if(prend||tient){
          jcPos.x=65-32*va+72*pres;
          jcPos.y=H*(.63-.18*va+.261*pres+.49*sortie);
        }
        let aJC=1-lisse((sortie-.66)/.34),poseN=prend||phase==="laisse"?1:0;
        const hJC=Math.min(141,H*.195)+(prend||tient?6*pres:0);
        const arriveMax=debut?lisse((tPhase-1.6)/1.65):1;
        const departMax=phase==="depart"?lisse(tPhase/1.1):0;
        const yMax=H*(.897+.34*(1-arriveMax+departMax));
        pileur.push({y:yMax,f:()=>Maxime.dessiner(ctx,{x:64+70*(1-arriveMax+departMax),y:yMax,
          h:Math.min(157,H*.206),sens:arriveMax<1?-1:1,vue:arriveMax<1?"dos":"face",
          marche:arriveMax<1||departMax>0,pas:(arriveMax+departMax)*8,temps:t})});
        const entre=debut&&u>0&&u<1,sort=sortie>0;
        const marche=entre||sort||prend;
        
        const mainJC={x:jcPos.x+21,y:jcPos.y-hJC*.42};
        if(!laisse.tenue&&!laisse.accrochee&&(prend||tient)){
          const k=1-laisse.retour*laisse.retour;
          laisse.x+=(mainJC.x+10-laisse.x)*k;laisse.y+=(mainJC.y+54-laisse.y)*k;
        }
        pileur.push({y:nePos.y,f:()=>{
          const {x,y}=nePos;ombre(ctx,x,y,26,6,.3*aJC);
          if(entre)Art.pasNenette(ctx,x,y,hJC*.97,t*8,true,aJC);
          else if(sort)Art.pasNenette(ctx,x,y,hJC*.96,t*7,false,aJC,true);
          else Art.nenette(ctx,x,y,hJC*.95,poseN,aJC,true);
        }});
        pileur.push({y:jcPos.y,f:()=>{
          ombre(ctx,jcPos.x,jcPos.y,28,7,.32*aJC);
          Art.papa(ctx,jcPos.x,jcPos.y,hJC,marche?t*8:null,entre||(prend&&tPhase<.58),aJC);
        }});

        // Rocky
        pileur.push({
          y: R.y, f: () => {
            if (phase === "jeu" && R.pause > 0 && t - debutJeu > 3) { // aide : anneau qui pulse quand il s'arrête
              ctx.save(); ctx.strokeStyle = `rgba(255,214,90,${0.5 + 0.4 * Math.sin(t * 10)})`; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.ellipse(R.x, R.y, 50, 15, 0, 0, 7); ctx.stroke(); ctx.restore();
            }
            R.anneau = Rocky.dessiner(ctx, { x: R.x, y: R.y, z: R.z, sens: R.sens, pose: R.z > 2 ? "saut" : R.pose, pas: R.pas, temps: t, echelle: 1.6, aboie: R.aboie > 0 ? 1 : 0, joie: R.joie });
            if (R.aboie > 0.1 && phase !== "jeu") bulle(ctx, "Wouf !", R.x + 12, R.y - 80 - R.z, 1, 14);
          },
        });
        // Meubles
        pileur.push({ y: P.canape.y + P.canape.h, f: () => canape(ctx, P) });
        pileur.push({ y: P.lampe.y, f: () => lampe(ctx, P, false) });
        pileur.push({ y: P.table.y + P.table.h, f: () => table(ctx, P) });
        pileur.push({ y: P.fauteuil.y, f: () => { fauteuil(ctx, P); plaidPlie(ctx, P.fauteuil.x-6, P.fauteuil.y - 42); } });
        pileur.push({ y: P.panier.y, f: () => panier(ctx, P) });
        pileur.push({ y: P.plante.y, f: () => plante(ctx, P, t) });
        pileur.sort((a, b) => a.y - b.y).forEach((o) => o.f());

        // Même lumière latérale sur le mobilier et les personnages.
        const jour=ctx.createLinearGradient(0,0,W,0);
        jour.addColorStop(0,"#52363421");
        jour.addColorStop(.42,"#ad714511");
        jour.addColorStop(1,"#fff1c522");
        ctx.fillStyle=jour; ctx.fillRect(0,0,W,H);
        // La laisse : au crochet, dans la main, ou accrochée au harnais
        if((prend&&tPhase>=.58)||laisse.tenue||laisse.retour>0||(phase==="laisse"&&!laisse.accrochee)){
          const k=mainJC,dist=Math.hypot(laisse.x-k.x,laisse.y-k.y);

          ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 4; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(k.x, k.y + 2); ctx.quadraticCurveTo((k.x + laisse.x) / 2, Math.max(k.y, laisse.y) + Math.max(10, 60 - dist * 0.2), laisse.x, laisse.y - 6); ctx.stroke();
          mousqueton(ctx, laisse.x, laisse.y);
          if(phase==="laisse"&&!laisse.tenue&&laisse.retour===0){
            const a = R.anneau || { x: R.x, y: R.y - 36 };
            const u = (t * 0.55) % 1, ee = lisse(u / 0.8);
            const hx = laisse.x + (a.x - laisse.x) * ee, hy = laisse.y + (a.y - laisse.y) * ee - Math.sin(ee * Math.PI) * 40;
            ctx.save(); ctx.globalAlpha = (tPhase > 1.2 ? 0.85 : 0) * (1 - lisse((u - 0.8) / 0.2));
            ctx.font = "38px serif"; ctx.textAlign = "center"; window.Atelier.main(ctx, hx + 6, (hy + 34) + 12); ctx.restore();
            ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(laisse.x, laisse.y); ctx.quadraticCurveTo((laisse.x + a.x) / 2, Math.min(laisse.y, a.y) - 40, a.x, a.y); ctx.stroke(); ctx.restore();
          }
        }
        if (laisse.accrochee && R.anneau) {
          // la laisse relie Rocky à la main de JC
          const mx=mainJC.x,my=mainJC.y;
          ctx.save(); ctx.globalAlpha = phase === "depart" ? 1 - lisse((tPhase - 2.4) / 0.6) : 1;
          ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 3.2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(R.anneau.x, R.anneau.y); ctx.quadraticCurveTo((mx + R.anneau.x) / 2, Math.max(my, R.anneau.y) + 26, mx, my); ctx.stroke();
          ctx.restore();
        }
        effets.maj(dt); effets.dessiner(ctx);
        // Petits textes qui s'envolent (« Hop ! »)
        for (let i = tapis.length - 1; i >= 0; i--) {
          const o = tapis[i], age = t - o.t;
          if (age > 1.1) { tapis.splice(i, 1); continue; }
          pilule(ctx, o.texte, o.x, o.y - age * 30, { taille: 13, alpha: 1 - lisse((age - 0.7) / 0.4) });
        }
        if (tap && t - tap.t < 0.35) { const u = (t - tap.t) / 0.35; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tap.x, tap.y, 8 + u * 22, 0, 7); ctx.stroke(); }

        // Consignes
        if (phase === "jeu") pilule(ctx, R.rates >= 3 ? "Il se laisse faire… touche-le !" : "Touche Rocky quand il s'arrête !", W / 2, H - 44, { taille: 15, alpha: lisse((t - debutJeu) / 0.4) });
        if (phase === "attrape") pilule(ctx, "Attrapé ! Quel coquin…", W / 2, H - 44, { taille: 15 });
        if(phase==="laisse")pilule(ctx,"Glisse le crochet sur Rocky",W/2,H-44,{taille:15,alpha:lisse(tPhase/.4)});
        if (phase === "depart") pilule(ctx, "En route pour le parc !", W / 2, H - 44, { taille: 15 });
        if (t < 0.2 && !e.titre) { e.titre = true; entete(zone, "Paris 14ᵉ", "Rocky attend…"); }
        voile(ctx, W, H, Math.max(1 - lisse(t / 0.6), phase === "depart" ? lisse((tPhase - 2.8) / 0.6) : 0));
      },
    });

    function attrape(e) {
      changer("attrape"); R.pause = 0; R.v = 0; R.vz = 220; R.aboie = 0.4;
      Son.jouer("reussi"); Son.jouer("wouf"); vibrer(35);
      for (let i = 0; i < 8; i++) effets.ajouter({ x: R.x, y: R.y - 40, vx: hasard(-70, 70), vy: hasard(-140, -60), g: 60, vie: 1.2, type: "coeur", taille: 6 });
    }
  }

  // ===================================================================
  //  LA SIESTE : lampe, plaid, Rocky… et JC s'endort
  // ===================================================================
  function sieste(zone, images) {
    let P = null, fond = null, cle = "";
    const fait = { lampe: -1, plaid: -1, rocky: -1 };
    let tous = -1, ronfle = 0, pasMaxime = 0, reve = false;
    const neige = creerNeige(70);
    const effets = particules();
    let tap = null;
    // Maxime (Claude) : debout près du fauteuil ; au toucher du plaid, il le prend,
    // traverse le salon et le pose sur Papa, puis « Chut… ».
    const M = { x: 0, y: 0, main: null, tete: null };
    const MARCHE = [0.45, 2.85], VOL = [2.85, 3.45];
    const departMaxime=()=>({x:324,y:P.fauteuil.y+154});
    const arriveeMaxime=()=>({x:P.canape.x+P.canape.w+2,y:P.canape.y+P.canape.h+56});
    function dessinerMaxime(ctx, t, H) {
      const S = departMaxime(), T = arriveeMaxime();
      const taille = (y) => 112 + (y - P.yM) / (H - P.yM) * 46;
      let x = S.x, y = S.y, vue = "face", geste = null, marche = false, sens = 1, pas = 0, porte = false;
      const r = fait.plaid > 0 ? t - fait.plaid : -1;
      if (r >= 0 && r < MARCHE[0]) { geste = "porte"; porte = r > 0.2; }
      else if (r >= MARCHE[0] && r < MARCHE[1]) {
        const u = (r - MARCHE[0]) / (MARCHE[1] - MARCHE[0]), k = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
        x = S.x + (T.x - S.x) * k; y = S.y + (T.y - S.y) * k; vue = "profil"; sens = T.x > S.x ? 1 : -1; marche = true;
        pas = (r - MARCHE[0]) * 2.3; porte = true;
        if (Math.floor(pas) !== pasMaxime) { pasMaxime = Math.floor(pas); Son.jouer("pasParquet"); }
      } else if (r >= MARCHE[1]) { x = T.x; y = T.y; geste = r < VOL[1] ? "tend" : r < 6 ? "chut" : null; }
      const h = taille(y);
      let a;
      if(r>=.2&&r<VOL[1]){
        const tend=r>VOL[0]-.22;
        const sens=-1;
        const avance=lisse((r-VOL[0]+.22)/.6);
        a=Art.porter(ctx,x-14*avance,y-17*avance,h,tend?null:pas,true,sens);
      }else a=Maxime.dessiner(ctx,{x,y,h,vue,sens:r>0?-1:sens,marche,pas,geste,temps:t});
      M.x=x;M.y=y;M.tete=a.tete;M.main=a.main;

    }
    return lancerScene(zone, {
      appui(p, e) {
        tap = { x: p.x, y: p.y, t: e.t };
        if (tous > 0) return;
        const pres = (x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
        if (fait.lampe < 0 && pres(P.lampe.x, P.lampe.y - 94, 52)) { fait.lampe = e.t; Son.jouer("interrupteur"); }
        else if (fait.plaid < 0 && (pres(P.fauteuil.x, P.fauteuil.y - 42, 56) || pres(departMaxime().x, departMaxime().y - 70, 52))) { fait.plaid = e.t; Son.jouer("pop"); setTimeout(() => Son.jouer("plaid"), (VOL[0] + 0.1) * 1000); }
        else if (fait.rocky < 0 && pres(P.panier.x, P.panier.y - 22, 60)) { fait.rocky = e.t; Son.jouer("wouf", 0.9); setTimeout(() => Son.jouer("galop"), 150); }
        else { Son.jouer("tap"); return; }
        vibrer(15);
        if (fait.lampe > 0 && fait.plaid > 0 && fait.rocky > 0) tous = Math.max(e.t, fait.plaid + VOL[1] + 0.4);   // le rêve attend que le plaid soit posé
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cle !== `${W}x${H}`) { cle = `${W}x${H}`; P = salonPlan(W, H); fond = fondSalon(W, H, dpr,true); }
        const C = P.canape;
        const lampeOff = fait.lampe > 0 ? lisse((t - fait.lampe) / 0.5) : 0;
        ctx.drawImage(fond,0,0,W,H);

        laisseAccrochee(ctx, P, 0);
        const pile = [];
        pile.push({ y: C.y + C.h, f: () => {
          const age=fait.plaid<0?-1:t-fait.plaid;
          const pose=lisse((age-VOL[0]-.05)/.48);
          const x=C.x,y=C.y;
          ctx.save();ctx.shadowColor="#2918204a";ctx.shadowOffsetY=5;ctx.shadowBlur=8;
          Art.dessinerCuir(ctx,C,1);ctx.restore();
          if(pose>0){
            ctx.save();ctx.beginPath();
            ctx.rect(x+C.w*(1-pose),y,C.w*pose,C.h);ctx.clip();
            Art.dessinerCuir(ctx,C,2);ctx.restore();
          }
          if(pose<1){ctx.fillStyle="#ffffffcc";ctx.font="bold 14px Georgia";ctx.fillText("z",x+44,y-6+3*Math.sin(t*2));}

          // Rocky saute sur le canapé et se roule en boule au pied de JC
          if (fait.rocky > 0) {
            const u = lisse((t - fait.rocky) / 0.8);
            const x0 = P.panier.x, y0 = P.panier.y - 8, x1 = C.x + C.w - 30, y1 = C.y + 84;
            const rx = x0 + (x1 - x0) * u, ry = y0 + (y1 - y0) * u, z = Math.sin(u * Math.PI) * 90;
            Rocky.dessiner(ctx, { x: rx, y: ry, z, sens: -1, pose: u < 1 ? "saut" : "dort", temps: t, echelle: 1.1, sansOmbre: u >= 1 });
          }
        } });
        pile.push({ y: P.lampe.y, f: () => lampe(ctx, P, lampeOff < 1) });
        pile.push({ y: P.table.y + P.table.h, f: () => table(ctx, P) });
        pile.push({ y: P.fauteuil.y, f: () => { fauteuil(ctx, P); if (fait.plaid < 0 || t - fait.plaid < 0.2) plaidPlie(ctx, P.fauteuil.x-6, P.fauteuil.y - 42); } });
        pile.push({ y: M.y || departMaxime().y, f: () => dessinerMaxime(ctx, t, H) });
        pile.push({ y: P.panier.y, f: () => { panier(ctx, P); if (fait.rocky < 0) Rocky.dessiner(ctx, { x: P.panier.x - 4, y: P.panier.y - 8, sens: -1, pose: "assis", temps: t, echelle: 1.15, sansOmbre: true, joie: 0.4 }); } });
        pile.push({ y: P.plante.y, f: () => plante(ctx, P, t) });
        pile.sort((a, b) => a.y - b.y).forEach((o) => o.f());

        // Lumière du soir : la lampe chaude, puis le clair de lune
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = `rgba(${Math.round(255 - 150 * lampeOff)},${Math.round(214 - 110 * lampeOff)},${Math.round(170 - 10 * lampeOff)},1)`;
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        if (lampeOff < 1) {
          const g = ctx.createRadialGradient(P.lampe.x, P.lampe.y - 100, 0, P.lampe.x, P.lampe.y - 60, 220);
          g.addColorStop(0, `rgba(255,190,100,${0.3 * (1 - lampeOff)})`); g.addColorStop(1, "rgba(255,190,100,0)");
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        ctx.globalAlpha=.19*lampeOff;
        const lune=ctx.createRadialGradient(W,H*.22,12,W,H*.24,W*.95);
        lune.addColorStop(0,'#aecbff');lune.addColorStop(.55,'#8baeff62');lune.addColorStop(1,'#597ece00');
        ctx.fillStyle=lune;ctx.fillRect(0,0,W,H);
        ctx.restore();

        // Zzz : de plus en plus gros à chaque geste
        const nb = (fait.lampe > 0) + (fait.plaid > 0) + (fait.rocky > 0);
        for (let i = 0; i < 1 + nb; i++) {
          const k = (t * 0.45 + i / (1 + nb)) % 1;
          ctx.save(); ctx.globalAlpha = (1 - k) * 0.9; ctx.fillStyle = "#fff"; ctx.font = `900 ${14 + nb * 4 + i * 3}px ${POLICE}`; ctx.textAlign = "center";
          ctx.fillText("Z", C.x + 10 + k * 26 + i * 6, C.y + 10 - k * 80); ctx.restore();
        }
        if (tous > 0 && t - ronfle > 2.4) { ronfle = t; Son.jouer("ronflement"); }

        // Aides : les trois objets à toucher pulsent doucement
        if (tous < 0) {
          const cibles = [[fait.lampe, P.lampe.x, P.lampe.y - 100], [fait.plaid, P.fauteuil.x, P.fauteuil.y - 56], [fait.rocky, P.panier.x, P.panier.y - 22]];
          for (const [f, cx, cy] of cibles) {
            if (f > 0 || t < 2) continue;
            ctx.save(); ctx.strokeStyle = `rgba(255,230,160,${0.45 + 0.35 * Math.sin(t * 4 + cx)})`; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(cx, cy, 30 + 4 * Math.sin(t * 4 + cx), 0, 7); ctx.stroke(); ctx.restore();
          }
          // liste des gestes
          const items = [["Éteindre la lampe", fait.lampe], ["Le plaid", fait.plaid], ["Rocky au chaud", fait.rocky]];
          ctx.save(); ctx.globalAlpha = lisse((t - 1.4) / 0.5);
          ctx.fillStyle = "rgba(15,18,38,0.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - 170, H - 96, 340, 70, 18); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = `800 14px ${POLICE}`; ctx.textAlign = "center"; ctx.fillText("Aide JC à faire sa sieste", W / 2, H - 72);
          items.forEach(([n, f], i) => {
            const x = W / 2 - 112 + i * 112, y = H - 46;
            ctx.fillStyle = f > 0 ? "#7ee08a" : "rgba(255,255,255,0.25)"; ctx.beginPath(); ctx.arc(x - 40, y - 4, 7, 0, 7); ctx.fill();
            if (f > 0) { ctx.strokeStyle = "#13361a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 44, y - 4); ctx.lineTo(x - 41, y - 1); ctx.lineTo(x - 36, y - 8); ctx.stroke(); }
            ctx.fillStyle = f > 0 ? "#c9f5cf" : "#e6e8f2"; ctx.font = `600 11.5px ${POLICE}`; ctx.textAlign = "left"; ctx.fillText(n, x - 29, y);
          });
          ctx.restore();
        }
        if (tap && t - tap.t < 0.35) { const u = (t - tap.t) / 0.35; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tap.x, tap.y, 8 + u * 22, 0, 7); ctx.stroke(); }

        // Bulles de Maxime
        if (M.tete) {
          if (fait.plaid < 0 && t > 1.6) bulle(ctx, "Papa s'endort… on l'aide ?", Math.min(M.tete.x,W-115), M.tete.y - 4, lisse((t - 1.6) / 0.4) * (1 - lisse((t - 5.2) / 0.4)), 13);
          const r = t - fait.plaid;
          if (fait.plaid > 0 && r > VOL[1]) bulle(ctx, "Chut… Papa dort !", M.tete.x - 20, M.tete.y - 4, lisse((r - VOL[1]) / 0.3) * (1 - lisse((r - 5.6) / 0.4)), 13);
        }
        // Le rêve : vignette qui se ferme, flocons qui tourbillonnent, puis blanc
        if (tous > 0 && t >= tous) {
          const r = t - tous;
          if (r > 1.2 && !reve) { reve = true; Son.jouer("reve"); }
          if (r > 1.6) pilule(ctx, "Chut… il rêve de l'Auvergne", W / 2, H * 0.12, { taille: 15, alpha: lisse((r - 1.6) / 0.4) * (1 - lisse((r - 4.2) / 0.3)), fond: "rgba(15,18,38,0.75)", couleur: "#fff" });
          const v = lisse((r - 1.2) / 2.2);
          if (v > 0) {
            const g = ctx.createRadialGradient(C.x + 40, C.y + 40, 40 + 300 * (1 - v), C.x + 40, C.y + 40, 60 + 520 * (1 - v));
            g.addColorStop(0, "rgba(10,12,30,0)"); g.addColorStop(1, `rgba(10,12,30,${0.92 * v})`);
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            neige.maj(dt, W, H, 30 + 60 * v); neige.dessiner(ctx, v);
          }
          voile(ctx, W, H, lisse((r - 3.6) / 1.0), "255,255,255");
          if (r > 4.8) e.terminer();
        }
        if (t < 0.2 && !e.titre) { e.titre = true; entete(zone, "De retour à la maison", "La Sieste"); Son.ambiance("nuit", true); Son.musique("douceNuit", { vol: 0.75 }); }
        if (tous > 0 && t - tous > 4.7) Son.ambiance("nuit", false);
        voile(ctx, W, H, 1 - lisse(t / 0.6));
      },
    });
  }

  window.Paris = { rue, appartement, sieste, coeur, particules };
})();
