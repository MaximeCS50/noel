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
      if (depart === "parc") { lots = [{ t: "parc", x: -40, fin: 300 }, { t: "bati", x: 300, v: 2 }, { t: "bati", x: 300 + tuile, v: 0, maison: true }]; x0 = 150; maison = 2; xFin = 300 + tuile + (PORTE.x + PORTE.w / 2) * sB; LR = 300 + 2 * tuile; }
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
        camX += (limite(x - W * 0.42, 0, LR - W) - camX) * Math.min(1, dt * 5);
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
        // --- Personnages (du fond vers l'avant) ---
        const entree = depart === "metro" ? lisse((t - 0.1) / 0.8) : depart === "immeuble" ? lisse((t - 0.7) / 0.5) : 1;
        const sortie = arrive > 0 ? lisse((t - arrive - 0.35) / 0.7) : 0;
        const alpha = entree * (1 - sortie);
        const monte = depart === "metro" ? (1 - entree) * 50 : 0;
        const enMarche = v > 5;
        const frame = enMarche ? [0, 1, 0, 2][Math.floor(pas) % 4] : 0;
        const rebond = enMarche ? Math.abs(Math.sin(pas * Math.PI / 2)) * hJC * 0.018 : 0;
        const versPorte = arrivee === "immeuble" ? sortie * 10 : 0;
        // Nénette (un peu en retrait), bisou si on touche
        const nx = x - 52, ny = yP - 8 - versPorte + monte;
        const fait = t - bisou < 0.9;
        ombre(ctx, nx, ny + 2, hJC * 0.26, hJC * 0.06, 0.4 * alpha);
        personnage(ctx, images.nenette, fait ? 2 : 0, nx, ny - (enMarche ? Math.abs(Math.sin(pas * Math.PI / 2 + 1)) * 3 : 0), hJC * 0.97, { alpha, penche: enMarche ? Math.sin(pas * Math.PI) * 0.025 : 0 });
        if (fait) effets.ajouter({ x: nx + 22, y: ny - hJC * 0.8, vx: 30, vy: -40, vie: 1, type: "coeur", taille: 6 });
        // JC
        ombre(ctx, x, yP + 2 - versPorte + monte, hJC * 0.28, hJC * 0.065, 0.45 * alpha);
        personnage(ctx, images.jc, frame, x, yP - rebond - versPorte + monte, hJC, { alpha });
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
        for (let ax = 250; ax < LR + 200; ax += 400) arbre(ctx, ax, yC - 4, H, soir);
        for (let lx = 60; lx < LR + 200; lx += 400) reverbere(ctx, lx, yC - 2, H, soir, t);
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
          for (let lx = 60; lx < LR + 200; lx += 400) {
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
      const g = ctx.createLinearGradient(0, yS, 0, yC);
      g.addColorStop(0, "#bdb6aa"); g.addColorStop(1, "#d6d0c5");
      ctx.fillStyle = g; ctx.fillRect(camX - 10, yS, W + 20, yC - yS);
      ctx.strokeStyle = "rgba(90,80,70,0.18)"; ctx.lineWidth = 1;
      for (let k = 1; k < 3; k++) { const y = yS + (yC - yS) * k / 3; ctx.beginPath(); ctx.moveTo(camX - 10, y); ctx.lineTo(camX + W + 10, y); ctx.stroke(); }
      for (let xx = Math.floor(camX / 70) * 70; xx < camX + W + 70; xx += 70) { ctx.beginPath(); ctx.moveTo(xx, yS); ctx.lineTo(xx - 10, yC); ctx.stroke(); }
      ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(camX - 10, yS, W + 20, 4);
      // bordure + caniveau
      ctx.fillStyle = "#e9e5dc"; ctx.fillRect(camX - 10, yC, W + 20, 6);
      ctx.fillStyle = "#8f8a82"; ctx.fillRect(camX - 10, yC + 6, W + 20, 5);
      const r = ctx.createLinearGradient(0, yC + 11, 0, H);
      r.addColorStop(0, "#4d5058"); r.addColorStop(1, "#3c3e45");
      ctx.fillStyle = r; ctx.fillRect(camX - 10, yC + 11, W + 20, H - yC);
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      const yl = yC + 11 + (H - yC - 11) * 0.82;
      for (let xx = Math.floor(camX / 90) * 90; xx < camX + W + 90; xx += 90) ctx.fillRect(xx, yl, 48, 4);
    }
    function metro(ctx, mx, yP, yC, t, devant) {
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
    const yM = Math.round(H * 0.3);
    return {
      yM,
      fenetre: { x: 24, y: Math.round(H * 0.045), w: 100, h: yM - Math.round(H * 0.045) },
      porte: { x: 312, y: yM - Math.round(H * 0.22), w: 60, h: Math.round(H * 0.22) },
      crochet: { x: 290, y: yM - Math.round(H * 0.19) },
      canape: { x: 150, y: yM - 46, w: 142, h: 112 },
      lampe: { x: 133, y: yM + 46 },
      tapis: { x: 54, y: yM + H * 0.15, w: 282, h: H * 0.24 },
      table: { x: 148, y: yM + H * 0.205, w: 100, h: 56 },
      fauteuil: { x: 52, y: H * 0.8 },
      panier: { x: 326, y: H * 0.835 },
      plante: { x: 26, y: yM + 52 },
      piste: { cx: 196, cy: yM + H * 0.29, rx: 150, ry: H * 0.135 },
    };
  }
  const fondsSalon = new Map();
  function fondSalon(W, H, dpr) {
    const cle = `${W}x${Math.round(H)}x${dpr}`;
    if (fondsSalon.has(cle)) return fondsSalon.get(cle);
    const P = salonPlan(W, H);
    const c = document.createElement("canvas"); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
    const x = c.getContext("2d"); x.scale(dpr, dpr);
    // --- Mur crème à moulures ---
    const m = x.createLinearGradient(0, 0, 0, P.yM); m.addColorStop(0, "#efe5d2"); m.addColorStop(1, "#e4d6bd");
    x.fillStyle = m; x.fillRect(0, 0, W, P.yM);
    x.strokeStyle = "rgba(255,255,255,0.6)"; x.lineWidth = 2;
    for (const [mx, mw] of [[140, 158]]) { x.strokeRect(mx, P.yM * 0.12, mw, P.yM * 0.5); }
    x.strokeStyle = "rgba(150,125,90,0.25)"; x.lineWidth = 1;
    for (const [mx, mw] of [[140, 158]]) { x.strokeRect(mx + 2, P.yM * 0.12 + 2, mw, P.yM * 0.5); }
    x.fillStyle = "#f6efe2"; x.fillRect(0, 6, W, 7); x.fillStyle = "rgba(120,100,70,0.2)"; x.fillRect(0, 13, W, 2);
    // --- Tableau : souvenir d'Auvergne (les puys) ---
    const T = { x: 188, y: P.yM * 0.2, w: 62, h: 44 };
    x.fillStyle = "#b08a4a"; x.fillRect(T.x - 5, T.y - 5, T.w + 10, T.h + 10);
    const tg = x.createLinearGradient(0, T.y, 0, T.y + T.h); tg.addColorStop(0, "#a9d6ee"); tg.addColorStop(1, "#f2e3b8");
    x.fillStyle = tg; x.fillRect(T.x, T.y, T.w, T.h);
    x.fillStyle = "#6e9c57"; x.beginPath(); x.moveTo(T.x, T.y + T.h); x.quadraticCurveTo(T.x + 16, T.y + 14, T.x + 30, T.y + T.h * 0.7); x.quadraticCurveTo(T.x + 44, T.y + 10, T.x + T.w, T.y + T.h * 0.8); x.lineTo(T.x + T.w, T.y + T.h); x.fill();
    x.fillStyle = "#4f7d45"; x.beginPath(); x.moveTo(T.x, T.y + T.h); x.quadraticCurveTo(T.x + 30, T.y + T.h * 0.6, T.x + T.w, T.y + T.h); x.fill();
    // --- Porte d'entrée haussmannienne ---
    const D = P.porte;
    x.fillStyle = "#d9ccb4"; x.fillRect(D.x - 6, D.y - 6, D.w + 12, D.h + 6);
    x.fillStyle = "#f7f2e8"; x.fillRect(D.x, D.y, D.w, D.h);
    x.strokeStyle = "rgba(150,130,100,0.45)"; x.lineWidth = 1.2;
    x.strokeRect(D.x + 7, D.y + 8, D.w - 14, D.h * 0.42); x.strokeRect(D.x + 7, D.y + D.h * 0.5 + 4, D.w - 14, D.h * 0.42);
    x.fillStyle = "#c9a646"; x.beginPath(); x.arc(D.x + 9, D.y + D.h * 0.52, 3, 0, 7); x.fill();
    // crochet
    x.fillStyle = "#b8942f"; x.fillRect(P.crochet.x - 8, P.crochet.y - 4, 16, 5); x.beginPath(); x.arc(P.crochet.x, P.crochet.y + 2, 3, 0, 7); x.fill();
    // --- Parquet point de Hongrie ---
    const sol = { y: P.yM, h: H - P.yM };
    x.save(); x.beginPath(); x.rect(0, sol.y, W, sol.h); x.clip();
    let graine = 11; const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    const cw = 30, ep = 11;
    for (let col = 0; col * cw < W + cw; col++) {
      const s = col % 2 ? 1 : -1;
      for (let r = -3; r * ep < sol.h + 40; r++) {
        const y0 = sol.y + r * ep + (s < 0 ? cw * 0.5 : 0), x0 = col * cw;
        const teinte = 30 + alea() * 12, lum = 52 + alea() * 12;
        x.fillStyle = `hsl(${teinte},${45 + alea() * 10}%,${lum}%)`;
        x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + cw, y0 + s * cw * 0.5); x.lineTo(x0 + cw, y0 + s * cw * 0.5 + ep); x.lineTo(x0, y0 + ep); x.fill();
        x.strokeStyle = "rgba(90,55,25,0.25)"; x.lineWidth = 0.7; x.stroke();
      }
    }
    const lum = x.createLinearGradient(0, sol.y, W, H);
    lum.addColorStop(0, "rgba(255,240,210,0.28)"); lum.addColorStop(1, "rgba(60,30,10,0.22)");
    x.fillStyle = lum; x.fillRect(0, sol.y, W, sol.h);
    x.restore();
    // plinthe
    x.fillStyle = "#f7f1e6"; x.fillRect(0, P.yM - 9, W, 9); x.fillStyle = "rgba(0,0,0,0.12)"; x.fillRect(0, P.yM, W, 4);
    // --- Tapis berbère ---
    const R = P.tapis;
    x.fillStyle = "rgba(0,0,0,0.12)"; x.beginPath(); x.roundRect(R.x + 3, R.y + 5, R.w, R.h, 14); x.fill();
    x.fillStyle = "#efe6d6"; x.beginPath(); x.roundRect(R.x, R.y, R.w, R.h, 14); x.fill();
    x.strokeStyle = "#2f2a28"; x.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const yy = R.y + 16 + i * (R.h - 32) / 5;
      x.beginPath();
      for (let k = 0; k <= 14; k++) { const xx = R.x + 16 + k * (R.w - 32) / 14; x.lineTo(xx, yy + (k % 2 ? 6 : -6)); }
      x.stroke();
    }
    x.strokeStyle = "rgba(47,42,40,0.5)"; x.lineWidth = 1; x.beginPath(); x.roundRect(R.x + 6, R.y + 6, R.w - 12, R.h - 12, 10); x.stroke();
    fondsSalon.set(cle, c);
    return c;
  }
  // Éléments du salon dessinés à chaque image (fenêtre animée, meubles triés en profondeur)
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
    const L = P.lampe;
    ombre(ctx, L.x, L.y, 14, 4, 0.3);
    ctx.fillStyle = "#2b2b2f"; ctx.fillRect(L.x - 1.5, L.y - 120, 3, 120); ctx.fillRect(L.x - 10, L.y - 3, 20, 4);
    ctx.fillStyle = allumee ? "#ffe3a3" : "#e9dcc0";
    ctx.beginPath(); ctx.moveTo(L.x - 12, L.y - 120); ctx.lineTo(L.x + 12, L.y - 120); ctx.lineTo(L.x + 18, L.y - 96); ctx.lineTo(L.x - 18, L.y - 96); ctx.fill();
  }
  function table(ctx, P) {
    const T = P.table;
    ombre(ctx, T.x + T.w / 2, T.y + T.h, T.w * 0.55, 8, 0.3);
    ctx.fillStyle = "#6b4a2e"; for (const lx of [T.x + 8, T.x + T.w - 12]) ctx.fillRect(lx, T.y + 22, 4, T.h - 20);
    ctx.fillStyle = "#8b6440"; ctx.beginPath(); ctx.roundRect(T.x, T.y, T.w, 28, 8); ctx.fill();
    ctx.fillStyle = "#a57a50"; ctx.beginPath(); ctx.roundRect(T.x, T.y - 2, T.w, 24, 8); ctx.fill();
    ctx.fillStyle = "#e9e2d2"; ctx.fillRect(T.x + 16, T.y + 4, 26, 14);          // livre
    ctx.fillStyle = "#2b3a9c"; ctx.fillRect(T.x + 16, T.y + 4, 4, 14);
    ctx.fillStyle = "#f4f1ea"; ctx.beginPath(); ctx.ellipse(T.x + 70, T.y + 10, 9, 5, 0, 0, 7); ctx.fill();  // tasse
    ctx.fillStyle = "#6b3f22"; ctx.beginPath(); ctx.ellipse(T.x + 70, T.y + 9, 6, 3, 0, 0, 7); ctx.fill();
  }
  function fauteuil(ctx, P) {
    const F = P.fauteuil;
    ombre(ctx, F.x, F.y, 46, 9, 0.3);
    ctx.fillStyle = "#b0603f"; ctx.beginPath(); ctx.roundRect(F.x - 42, F.y - 96, 84, 56, 16); ctx.fill();
    ctx.fillStyle = "#c97452"; ctx.beginPath(); ctx.roundRect(F.x - 36, F.y - 54, 72, 44, 10); ctx.fill();
    ctx.fillStyle = "#9c5437"; ctx.beginPath(); ctx.roundRect(F.x - 46, F.y - 66, 18, 58, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(F.x + 28, F.y - 66, 18, 58, 8); ctx.fill();
    ctx.fillStyle = "#2a2a2a"; ctx.fillRect(F.x - 38, F.y - 10, 5, 10); ctx.fillRect(F.x + 33, F.y - 10, 5, 10);
  }
  function plaidPlie(ctx, x, y) {
    ctx.fillStyle = "#e9c35c"; ctx.beginPath(); ctx.roundRect(x - 26, y - 14, 52, 18, 6); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.3)"; for (let i = 0; i < 4; i++) ctx.fillRect(x - 20 + i * 12, y - 14, 4, 18);
    ctx.fillStyle = "#d9a843"; ctx.fillRect(x - 26, y - 2, 52, 3);
  }
  function panier(ctx, P) {
    const B = P.panier;
    ombre(ctx, B.x, B.y + 6, 50, 10, 0.3);
    ctx.fillStyle = "#8a7660"; ctx.beginPath(); ctx.ellipse(B.x, B.y - 6, 46, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#cdb9a0"; ctx.beginPath(); ctx.ellipse(B.x, B.y - 8, 36, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e86a8a"; ctx.save(); ctx.translate(B.x + 36, B.y + 10); ctx.rotate(-0.3);   // os en caoutchouc
    ctx.fillRect(-8, -2, 16, 4); for (const s of [-1, 1]) for (const u of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 9, u * 2.5, 3, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function plante(ctx, P, t) {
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
          if (phase === "intro") { R.x = 300; R.y = P.yM + 150; }
          laisse.x = P.crochet.x - 2; laisse.y = P.crochet.y + 58;
        }
        tPhase += dt;
        // ------------- logique -------------
        R.vz -= 1200 * dt; R.z = Math.max(0, R.z + R.vz * dt); if (R.z === 0) R.vz = 0;
        R.aboie = Math.max(0, R.aboie - dt);
        const S = P.piste;
        if (phase === "intro") {
          R.pose = "assis"; R.sens = 1; R.joie = 1;
          if (tPhase > 0.9 && tPhase < 1) { R.aboie = 0.3; Son.jouer("wouf"); Son.jouer("porte"); }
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
            laisse.x += (P.crochet.x - 2 - laisse.x) * k; laisse.y += (P.crochet.y + 58 - laisse.y) * k;
          }
        } else if (phase === "depart") {
          // Rocky tire vers la porte, JC et Nénette suivent
          if (tPhase > 0.8) {
            const cx = P.porte.x + 30, cy = P.yM + 30;
            const d = Math.hypot(cx - R.x, cy - R.y);
            if (d > 4) { const k = Math.min(1, 190 * dt / d); R.sens = cx > R.x ? 1 : -1; R.x += (cx - R.x) * k; R.y += (cy - R.y) * k; R.pose = "trot"; R.pas += dt * 18; }
          } else R.pose = R.z > 0 ? "saut" : "assis";
          if (tPhase > 3.4) { Son.ambiance("interieur", false); e.terminer(); }
        }

        // ------------- dessin -------------
        ctx.drawImage(fond, 0, 0, W, H);
        fenetre(ctx, P, t, false);
        // lumière du jour qui entre par la fenêtre
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.16;
        ctx.fillStyle = "#fff3d0"; ctx.beginPath(); ctx.moveTo(P.fenetre.x, P.yM); ctx.lineTo(P.fenetre.x + P.fenetre.w, P.yM); ctx.lineTo(P.fenetre.x + P.fenetre.w + 140, P.yM + 260); ctx.lineTo(P.fenetre.x + 60, P.yM + 260); ctx.fill();
        ctx.restore();
        // porte d'entrée : s'ouvre à l'arrivée, puis au départ
        const ouvre = phase === "intro" ? lisse((tPhase - 0.7) / 0.5) * (1 - lisse((tPhase - 2.6) / 0.5)) : phase === "depart" ? lisse((tPhase - 1.2) / 0.4) : 0;
        if (ouvre > 0.01) {
          const D = P.porte;
          ctx.fillStyle = "#4a3b2e"; ctx.fillRect(D.x, D.y, D.w, D.h);
          ctx.fillStyle = "#f7f2e8"; ctx.fillRect(D.x, D.y, D.w * (1 - ouvre * 0.82), D.h);
        }
        if (!laisse.accrochee && !laisse.tenue && laisse.retour === 0 && phase !== "laisse") laisseAccrochee(ctx, P, t);

        // Personnages : JC et Nénette entrent, regardent la scène
        const entree = lisse((tPhase - 1.1) / 1.2);
        const pileur = [];
        const jcPos = phase === "intro" ? { x: 330 - 62 * entree, y: P.yM + 26 + 64 * entree } : { x: 268, y: P.yM + 90 };
        const nePos = phase === "intro" ? { x: 342 + 2 * entree, y: P.yM + 20 + 78 * entree } : { x: 344, y: P.yM + 98 };
        let aJC = phase === "intro" ? lisse((tPhase - 1.05) / 0.4) : 1, poseJC = phase === "intro" && tPhase < 2.3 ? [0, 1, 0, 2][Math.floor(tPhase * 7) % 4] : 0;
        let poseN = phase === "attrape" || (phase === "laisse" && Math.floor(t * 0.6) % 3 === 0) ? 1 : 0;
        if (phase === "depart") {
          const u = lisse((tPhase - 1.4) / 1.3);
          jcPos.x += (P.porte.x + 26 - jcPos.x) * u; jcPos.y += (P.yM + 6 - jcPos.y) * u;
          nePos.x += (P.porte.x + 40 - nePos.x) * u; nePos.y += (P.yM + 4 - nePos.y) * u;
          poseJC = tPhase > 1.4 ? 3 : 0; poseN = tPhase > 1.4 ? 3 : 1; aJC = 1 - lisse((tPhase - 2.4) / 0.6);
        }
        const hJC = 148;
        pileur.push({ y: nePos.y, f: () => { ombre(ctx, nePos.x, nePos.y, 26, 6, 0.3 * aJC); personnage(ctx, images.nenette, poseN, nePos.x, nePos.y, hJC * 0.96, { alpha: aJC }); } });
        pileur.push({ y: jcPos.y, f: () => { ombre(ctx, jcPos.x, jcPos.y, 28, 7, 0.32 * aJC); personnage(ctx, images.jc, poseJC, jcPos.x, jcPos.y, hJC, { alpha: aJC }); } });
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
        pileur.push({ y: P.fauteuil.y, f: () => { fauteuil(ctx, P); plaidPlie(ctx, P.fauteuil.x, P.fauteuil.y - 52); } });
        pileur.push({ y: P.panier.y, f: () => panier(ctx, P) });
        pileur.push({ y: P.plante.y, f: () => plante(ctx, P, t) });
        pileur.sort((a, b) => a.y - b.y).forEach((o) => o.f());

        // La laisse : au crochet, dans la main, ou accrochée au harnais
        if (laisse.tenue || laisse.retour > 0 || (phase === "laisse" && !laisse.accrochee)) {
          const k = P.crochet, dist = Math.hypot(laisse.x - k.x, laisse.y - k.y);
          ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 4; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(k.x, k.y + 2); ctx.quadraticCurveTo((k.x + laisse.x) / 2, Math.max(k.y, laisse.y) + Math.max(10, 60 - dist * 0.2), laisse.x, laisse.y - 6); ctx.stroke();
          mousqueton(ctx, laisse.x, laisse.y);
          if (!laisse.tenue && laisse.retour === 0) { // aide : la main fantôme glisse du mousqueton vers Rocky
            const a = R.anneau || { x: R.x, y: R.y - 36 };
            const u = (t * 0.55) % 1, ee = lisse(u / 0.8);
            const hx = laisse.x + (a.x - laisse.x) * ee, hy = laisse.y + (a.y - laisse.y) * ee - Math.sin(ee * Math.PI) * 40;
            ctx.save(); ctx.globalAlpha = (tPhase > 1.2 ? 0.85 : 0) * (1 - lisse((u - 0.8) / 0.2));
            ctx.font = "38px serif"; ctx.textAlign = "center"; ctx.fillText("👆", hx + 6, hy + 34); ctx.restore();
            ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(laisse.x, laisse.y); ctx.quadraticCurveTo((laisse.x + a.x) / 2, Math.min(laisse.y, a.y) - 40, a.x, a.y); ctx.stroke(); ctx.restore();
          }
        }
        if (laisse.accrochee && R.anneau) {
          // la laisse relie Rocky à la main de JC
          const mx = jcPos.x + 26, my = jcPos.y - 64;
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
        if (phase === "laisse") pilule(ctx, "Glisse la laisse jusqu'à son harnais", W / 2, H - 44, { taille: 15, alpha: lisse(tPhase / 0.4) });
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
    const departMaxime = () => ({ x: P.fauteuil.x + 64, y: P.fauteuil.y + 16 });
    const arriveeMaxime = () => ({ x: P.canape.x + P.canape.w + 24, y: P.canape.y + P.canape.h + 34 });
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
      const a = Maxime.dessiner(ctx, { x, y, h, vue, sens, marche, pas, geste, temps: t });
      M.x = x; M.y = y; M.tete = a.tete; M.main = a.main;
      if (porte) {
        const px = vue === "profil" ? x + sens * h * 0.1 : a.main.x, py = vue === "profil" ? y - h * 0.43 : a.main.y - 4;
        ctx.save(); ctx.translate(px, py); ctx.scale(0.85, 0.85); plaidPlie(ctx, 0, 0); ctx.restore();
      }
    }
    return lancerScene(zone, {
      appui(p, e) {
        tap = { x: p.x, y: p.y, t: e.t };
        if (tous > 0) return;
        const pres = (x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
        if (fait.lampe < 0 && pres(P.lampe.x, P.lampe.y - 100, 52)) { fait.lampe = e.t; Son.jouer("interrupteur"); }
        else if (fait.plaid < 0 && (pres(P.fauteuil.x, P.fauteuil.y - 56, 56) || pres(departMaxime().x, departMaxime().y - 70, 52))) { fait.plaid = e.t; Son.jouer("pop"); setTimeout(() => Son.jouer("plaid"), (VOL[0] + 0.1) * 1000); }
        else if (fait.rocky < 0 && pres(P.panier.x, P.panier.y - 22, 60)) { fait.rocky = e.t; Son.jouer("wouf", 0.9); setTimeout(() => Son.jouer("galop"), 150); }
        else { Son.jouer("tap"); return; }
        vibrer(15);
        if (fait.lampe > 0 && fait.plaid > 0 && fait.rocky > 0) tous = Math.max(e.t, fait.plaid + VOL[1] + 0.4);   // le rêve attend que le plaid soit posé
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cle !== `${W}x${H}`) { cle = `${W}x${H}`; P = salonPlan(W, H); fond = fondSalon(W, H, dpr); }
        const C = P.canape;
        const lampeOff = fait.lampe > 0 ? lisse((t - fait.lampe) / 0.5) : 0;
        ctx.drawImage(fond, 0, 0, W, H);
        fenetre(ctx, P, t, true);
        laisseAccrochee(ctx, P, 0);
        const pile = [];
        pile.push({ y: C.y + C.h, f: () => {
          canape(ctx, P);
          // JC allongé sur le canapé, la tête sur l'accoudoir gauche
          const img = images.jc;
          if (img && img.naturalWidth) {
            const souffle = 1 + Math.sin(t * (tous > 0 ? 1.2 : 1.8)) * 0.012;
            ctx.save(); ctx.translate(C.x + C.w / 2 + 8, C.y + 62); ctx.rotate(-Math.PI / 2 + 0.05); ctx.scale(souffle, 1);
            personnage(ctx, img, 0, 0, 56, 168);
            ctx.restore();
          }
          // plaid qui vole du fauteuil jusqu'à JC
          if (fait.plaid > 0 && t - fait.plaid >= VOL[0]) {
            const u = lisse((t - fait.plaid - VOL[0]) / (VOL[1] - VOL[0]));
            if (u < 1) {
              const T = arriveeMaxime(), x0 = M.main ? M.main.x : T.x - 10, y0 = M.main ? M.main.y : T.y - 90, x1 = C.x + C.w / 2 + 22, y1 = C.y + 66;
              const xx = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 50;
              ctx.save(); ctx.translate(xx, yy); ctx.rotate(-u * 0.6); ctx.scale(1 + u * 0.5, 1 + u * 0.6); plaidPlie(ctx, 0, 0); ctx.restore();
            } else {
              ctx.fillStyle = "#e9c35c"; ctx.beginPath(); ctx.roundRect(C.x + C.w / 2 - 22, C.y + 44, 88, 42, 14); ctx.fill();
              ctx.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 5; i++) ctx.fillRect(C.x + C.w / 2 - 14 + i * 17, C.y + 44, 5, 42);
              ctx.fillStyle = "#d9a843"; ctx.fillRect(C.x + C.w / 2 - 22, C.y + 80, 88, 4);
            }
          }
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
        pile.push({ y: P.fauteuil.y, f: () => { fauteuil(ctx, P); if (fait.plaid < 0 || t - fait.plaid < 0.2) plaidPlie(ctx, P.fauteuil.x, P.fauteuil.y - 52); } });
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
        ctx.globalAlpha = 0.18 * lampeOff; ctx.fillStyle = "#9fb4ff";
        ctx.beginPath(); ctx.moveTo(P.fenetre.x, P.yM); ctx.lineTo(P.fenetre.x + P.fenetre.w, P.yM); ctx.lineTo(P.fenetre.x + P.fenetre.w + 150, P.yM + 280); ctx.lineTo(P.fenetre.x + 70, P.yM + 280); ctx.fill();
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
          if (fait.plaid < 0 && t > 1.6) bulle(ctx, "Papa s'endort… on l'aide ?", M.tete.x, M.tete.y - 4, lisse((t - 1.6) / 0.4) * (1 - lisse((t - 5.2) / 0.4)), 13);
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
