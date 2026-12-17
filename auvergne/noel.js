// =====================================================================
//  NOËL EN AUVERGNE (Claude)
//   Noel.dehors()    : JC se réveille dans le hameau sous la neige (le même qu'au
//                      début du jeu, en hiver), marche jusqu'à la maison illuminée.
//   Noel.salon()     : au coin du feu, dans son fauteuil, sur son téléphone…
//                      une notification : un cadeau !
//   Noel.telephone() : l'écran du téléphone, le ticket à gratter :
//                      « Félicitations, tu as gagné une nouvelle paire d'Air Max 1 ! »
//   Noel.final()     : Joyeux Noël Papa !
//  Les chaussures sont dessinées au code (aux couleurs de la vraie paire, sans logo).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, personnage, ombre, voile, lancerScene, entete, creerNeige, vibrer, POLICE } = window.Atelier;
  const hasard = (a, b) => a + Math.random() * (b - a);

  // ===================================================================
  //  LES AIR MAX 1 (bleu roi, crème, blanc, gris) — sans logo
  //  Dessinées dans une boîte de 300 × 150, la pointe à gauche.
  // ===================================================================
  function chaussure(ctx, x, y, largeur, { miroir = false, ombrePortee = true } = {}) {
    const s = largeur / 300;
    ctx.save(); ctx.translate(x, y); ctx.scale(miroir ? -s : s, s);
    if (ombrePortee) {
      const g = ctx.createRadialGradient(150, 146, 10, 150, 146, 160);
      g.addColorStop(0, "rgba(20,25,50,0.35)"); g.addColorStop(1, "rgba(20,25,50,0)");
      ctx.save(); ctx.scale(1, 0.12); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(150, 146 / 0.12, 160, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.translate(0, 142); ctx.scale(1, 1.28); ctx.translate(0, -142);   // silhouette plus « chunky »
    const BLEU = "#2d3aa3", BLEU_F = "#1f2878", CREME = "#ebe2cf", BLANC = "#f8f8f6", GRIS = "#a9aeb8";
    // Semelle extérieure translucide
    ctx.fillStyle = "#b8c6ea";
    ctx.beginPath(); ctx.moveTo(14, 124); ctx.lineTo(296, 122); ctx.quadraticCurveTo(302, 134, 290, 141); ctx.lineTo(24, 142); ctx.quadraticCurveTo(6, 140, 14, 124); ctx.fill();
    // Semelle intermédiaire crème
    const ms = ctx.createLinearGradient(0, 96, 0, 126); ms.addColorStop(0, "#f6f1e6"); ms.addColorStop(1, "#ddd3bf");
    ctx.fillStyle = ms;
    ctx.beginPath(); ctx.moveTo(10, 116); ctx.quadraticCurveTo(22, 113, 60, 112); ctx.quadraticCurveTo(150, 110, 230, 104); ctx.lineTo(296, 95); ctx.quadraticCurveTo(304, 110, 296, 124); ctx.lineTo(14, 126); ctx.quadraticCurveTo(4, 122, 10, 116); ctx.fill();
    // Bulle d'air visible au talon
    const air = ctx.createLinearGradient(0, 104, 0, 120); air.addColorStop(0, "#e9f1ff"); air.addColorStop(1, "#9fb6e6");
    ctx.fillStyle = air; ctx.beginPath(); ctx.roundRect(226, 105, 56, 15, 7); ctx.fill();
    ctx.strokeStyle = "rgba(60,80,140,0.45)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillRect(232, 108, 30, 2.5);
    // Tige (dessus de la chaussure)
    const tige = new Path2D();
    tige.moveTo(10, 115);
    tige.bezierCurveTo(-4, 98, 4, 72, 40, 64);
    tige.bezierCurveTo(80, 56, 118, 54, 150, 44);
    tige.lineTo(198, 24);
    tige.bezierCurveTo(206, 8, 224, 4, 232, 12);
    tige.bezierCurveTo(244, 28, 262, 30, 280, 24);
    tige.quadraticCurveTo(294, 22, 298, 32);
    tige.bezierCurveTo(304, 60, 300, 84, 296, 96);
    tige.lineTo(230, 104); tige.quadraticCurveTo(150, 110, 60, 112); tige.quadraticCurveTo(22, 113, 10, 115);
    tige.closePath();
    ctx.fillStyle = BLANC; ctx.fill(tige);
    ctx.save(); ctx.clip(tige);
    // maille sur l'avant
    ctx.fillStyle = "rgba(150,155,170,0.25)";
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(22 + i * 11 + (j % 2) * 5, 82 + j * 7, 1.3, 0, 7); ctx.fill(); }
    // empiècements crème
    ctx.fillStyle = CREME;
    ctx.beginPath(); ctx.moveTo(116, 62); ctx.bezierCurveTo(148, 52, 178, 36, 204, 22); ctx.lineTo(244, 28); ctx.bezierCurveTo(240, 52, 236, 72, 228, 88); ctx.bezierCurveTo(200, 84, 170, 86, 150, 90); ctx.bezierCurveTo(132, 82, 122, 72, 116, 62); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 92); ctx.bezierCurveTo(8, 74, 30, 68, 52, 68); ctx.lineTo(56, 76); ctx.bezierCurveTo(34, 76, 16, 82, 8, 98); ctx.fill();
    // talon gris
    ctx.fillStyle = GRIS;
    ctx.beginPath(); ctx.moveTo(246, 30); ctx.bezierCurveTo(262, 34, 278, 26, 292, 26); ctx.lineTo(304, 44); ctx.bezierCurveTo(300, 60, 290, 66, 276, 70); ctx.bezierCurveTo(262, 70, 252, 60, 246, 30); ctx.fill();
    // garde-boue bleu roi (bas de la tige, remonte au talon)
    const bleu = ctx.createLinearGradient(0, 60, 0, 116); bleu.addColorStop(0, BLEU); bleu.addColorStop(1, BLEU_F);
    ctx.fillStyle = bleu;
    ctx.beginPath(); ctx.moveTo(-4, 120); ctx.lineTo(-4, 96); ctx.bezierCurveTo(18, 86, 42, 84, 64, 89); ctx.bezierCurveTo(94, 96, 124, 97, 152, 91); ctx.bezierCurveTo(178, 85, 202, 85, 222, 91); ctx.bezierCurveTo(244, 97, 262, 90, 274, 70); ctx.bezierCurveTo(282, 58, 292, 52, 310, 52); ctx.lineTo(310, 120); ctx.closePath(); ctx.fill();
    // coutures
    ctx.setLineDash([3, 3]); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 100); ctx.bezierCurveTo(18, 91, 42, 89, 64, 94); ctx.bezierCurveTo(94, 101, 124, 102, 152, 96); ctx.bezierCurveTo(178, 90, 202, 90, 222, 96); ctx.bezierCurveTo(244, 102, 264, 95, 278, 75); ctx.stroke();
    ctx.setLineDash([]);
    // volume : lumière en haut, ombre en bas
    const vol = ctx.createLinearGradient(0, 10, 0, 115); vol.addColorStop(0, "rgba(255,255,255,0.25)"); vol.addColorStop(0.6, "rgba(255,255,255,0)"); vol.addColorStop(1, "rgba(10,15,40,0.18)");
    ctx.fillStyle = vol; ctx.fillRect(-10, 0, 320, 120);
    ctx.restore();
    // intérieur du col
    ctx.fillStyle = "#373c58";
    ctx.beginPath(); ctx.moveTo(214, 22); ctx.bezierCurveTo(230, 28, 252, 32, 268, 31); ctx.bezierCurveTo(280, 30, 288, 27, 294, 28); ctx.lineTo(290, 34); ctx.bezierCurveTo(268, 38, 238, 37, 214, 30); ctx.fill();
    // languette
    ctx.fillStyle = "#f3efe6";
    ctx.beginPath(); ctx.moveTo(192, 30); ctx.bezierCurveTo(196, 12, 210, 2, 226, 4); ctx.bezierCurveTo(232, 12, 230, 22, 224, 30); ctx.fill();
    ctx.fillStyle = BLEU; ctx.beginPath(); ctx.roundRect(206, 8, 14, 7, 2); ctx.fill();
    // lacets bleus et œillets
    const a = { x: 128, y: 62 }, b = { x: 206, y: 25 };
    for (let i = 0; i < 6; i++) {
      const u = i / 5, px = a.x + (b.x - a.x) * u, py = a.y + (b.y - a.y) * u;
      ctx.fillStyle = "#2a2f45"; ctx.beginPath(); ctx.arc(px + 4, py + 6, 1.8, 0, 7); ctx.fill();
      if (i < 5) {
        const qx = a.x + (b.x - a.x) * (u + 0.2), qy = a.y + (b.y - a.y) * (u + 0.2);
        ctx.strokeStyle = BLEU; ctx.lineWidth = 4.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(px - 4, py - 6); ctx.lineTo(qx + 5, qy + 5); ctx.stroke();
        ctx.strokeStyle = "#4352c4"; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(px + 5, py + 5); ctx.lineTo(qx - 4, qy - 6); ctx.stroke();
      }
    }
    // contour léger
    ctx.strokeStyle = "rgba(25,30,60,0.35)"; ctx.lineWidth = 1.4; ctx.stroke(tige);
    ctx.restore();
  }
  // La paire, comme sur une photo de boutique
  function paire(ctx, cx, cy, largeur) {
    chaussure(ctx, cx - largeur * 0.42, cy - largeur * 0.2, largeur * 0.78);
    chaussure(ctx, cx - largeur * 0.36, cy + largeur * 0.02, largeur * 0.86);
  }

  // Bokeh chaud (lumières floues du salon), pour l'arrière-plan du téléphone
  function bokeh(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a140c"); g.addColorStop(1, "#120a08");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 14; i++) {
      const x = (i * 97 + 30) % W, y = (i * 173 + 60) % H, r = 30 + (i % 4) * 18, a = 0.08 + 0.05 * Math.sin(t * 1.3 + i);
      const c = ctx.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, i % 3 ? `rgba(255,150,60,${a})` : `rgba(255,220,120,${a})`); c.addColorStop(1, "rgba(255,150,60,0)");
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ===================================================================
  //  DEHORS : le hameau sous la neige. Papa se réveille en Auvergne ;
  //  on le guide du doigt jusqu'à la porte, Nénette et Maxime le suivent.
  // ===================================================================
  function dehors(zone, images) {
    const img = images.hiver;
    const IW = 1145, IH = 1374;
    const CHEMIN = [[372, 1345], [368, 1150], [357, 960], [347, 800], [342, 690], [337, 640], [326, 606]];
    const longueurs = [0]; for (let i = 1; i < CHEMIN.length; i++) longueurs.push(longueurs[i - 1] + Math.hypot(CHEMIN[i][0] - CHEMIN[i - 1][0], CHEMIN[i][1] - CHEMIN[i - 1][1]));
    const total = longueurs[longueurs.length - 1];
    // Point du chemin à la distance d (avant le début : on prolonge vers le bas de l'image)
    function surChemin(d) {
      if (d < 0) {
        const [x0, y0] = CHEMIN[0], [x1, y1] = CHEMIN[1], l = Math.hypot(x1 - x0, y1 - y0);
        return [x0 + (x1 - x0) / l * d, y0 + (y1 - y0) / l * d, (x1 - x0) / l, (y1 - y0) / l];
      }
      for (let i = 1; i < CHEMIN.length; i++) if (d <= longueurs[i]) {
        const [x0, y0] = CHEMIN[i - 1], [x1, y1] = CHEMIN[i], l = longueurs[i] - longueurs[i - 1], u = (d - longueurs[i - 1]) / l;
        return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, (x1 - x0) / l, (y1 - y0) / l];
      }
      const n = CHEMIN.length - 1; return [CHEMIN[n][0], CHEMIN[n][1], 0, -1];
    }
    // Distance du point du chemin le plus proche d'un point de l'image
    function projeter(ix, iy) {
      let best = 0, bd = Infinity;
      for (let d = 0; d <= total; d += 4) { const [x, y] = surChemin(d), e = Math.hypot(x - ix, (y - iy) * 0.8); if (e < bd) { bd = e; best = d; } }
      return best;
    }
    const tailleA = (iy) => 92 + (limite(iy, 606, 1345) - 606) / (1345 - 606) * (255 - 92);
    const FENETRES = [[258, 402, 34, 52], [400, 368, 32, 58], [340, 314, 18, 26], [240, 532, 30, 56], [402, 474, 30, 64]];
    const GUIRLANDE = [[163, 418], [488, 340]];
    const neige = creerNeige(110);
    // Les trois marcheurs : JC devant, Nénette et Maxime derrière lui (en V)
    const DEPART = 200;   // Papa se réveille un peu plus haut sur le chemin : la famille est juste derrière lui
    const jc = { d: DEPART, cible: DEPART, pas: 0, dernier: 0, bouge: false };
    const suiveurs = [
      { qui: "nenette", ecart: 0.5, cote: -0.6, pas: 0, dernier: 0, bouge: false },
      { qui: "maxime", ecart: 0.78, cote: 0.58, pas: 0.5, dernier: 0, bouge: false },
    ];
    for (const m of suiveurs) m.d = DEPART - m.ecart * tailleA(surChemin(DEPART)[1]);
    let arrive = -1, dernierGeste = 0, guide = false, doigt = null;
    let cam = null;
    const traces = [], fumee = [];
    Son.ambiance("neige", true); Son.musique("douceNuit", { vol: 0.7 });
    const versImage = (p, e) => [(p.x - e.W / 2) / cam.s + cam.cx, (p.y - e.H / 2) / cam.s + cam.cy];
    function viser(p, e) {
      if (!cam || arrive > 0) return;
      const [ix, iy] = versImage(p, e);
      jc.cible = iy < 720 && Math.abs(ix - 330) < 200 ? total : projeter(ix, iy);   // toucher la maison = aller à la porte
      dernierGeste = e.t; guide = true;
    }
    function avancer(m, cible, vitesse, dt) {
      const ecart = cible - m.d;
      m.bouge = Math.abs(ecart) > 2;
      if (!m.bouge) { m.d = cible; return 0; }
      const pas = Math.sign(ecart) * Math.min(Math.abs(ecart), vitesse * dt);
      m.d += pas;
      return Math.abs(pas);
    }
    function trace(m, x, y, h, dir) {
      traces.push({ x: x + (m.dernier % 2 ? 1 : -1) * h * 0.07, y: y - 2, r: h * 0.045, a: 0.42 });
      if (traces.length > 160) traces.shift();
    }
    return lancerScene(zone, {
      appui(p, e) { if (e.t > 1.2) { doigt = p; viser(p, e); Son.jouer("tap"); } },
      glisse(p, e) { if (doigt) viser(p, e); },
      leve() { doigt = null; },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        // --- JC avance vers l'endroit montré ---
        let [jx, jy] = surChemin(jc.d);
        let hJ = tailleA(jy);
        if (arrive < 0) {
          const fait = avancer(jc, jc.cible, hJ * 0.8, dt);
          jc.pas += fait / (hJ * 0.2);
          if (Math.floor(jc.pas) !== jc.dernier) { jc.dernier = Math.floor(jc.pas); trace(jc, jx, jy, hJ); Son.jouer("pasNeige"); }
          if (jc.d >= total - 1) { arrive = t; jc.bouge = false; Son.jouer("porte"); setTimeout(() => Son.jouer("grincement"), 120); }
          [jx, jy] = surChemin(jc.d); hJ = tailleA(jy);
        }
        // --- Nénette et Maxime suivent ---
        for (const m of suiveurs) {
          const [, y0] = surChemin(Math.max(0, m.d));
          const h = tailleA(y0);
          const but = arrive > 0 ? total : Math.max(0, jc.d - m.ecart * hJ);
          const fait = avancer(m, but, h * (m.d < but - h * 0.3 ? 1.05 : 0.82), dt);
          m.pas += fait / (h * 0.2);
          if (Math.floor(m.pas) !== m.dernier && m.pos) { m.dernier = Math.floor(m.pas); trace(m, m.pos.x, m.pos.y, h); }
        }
        // --- caméra : on s'approche de la maison à mesure que Papa avance ---
        const prog = limite((jc.d - DEPART) / (total - DEPART), 0, 1), fin = arrive > 0 ? lisse((t - arrive - 0.9) / 1.8) : 0;
        const s0 = H / (IH - 120), sV = s0 * (1 + 0.35 * prog + 0.9 * fin);
        let cxV = 345 + (326 - 345) * prog, cyV = IH - (H / 2) / s0;
        cyV = cyV + (560 - cyV) * (prog * 0.85 + fin * 0.15);
        cxV = limite(cxV, (W / 2) / sV, IW - (W / 2) / sV); cyV = limite(cyV, (H / 2) / sV, IH - (H / 2) / sV);
        if (!cam) cam = { s: sV, cx: cxV, cy: cyV };
        const k = Math.min(1, dt * 3);
        cam.s += (sV - cam.s) * k; cam.cx += (cxV - cam.cx) * k; cam.cy += (cyV - cam.cy) * k;
        const { s, cx, cy } = cam;
        const X = (ix) => (ix - cx) * s + W / 2, Y = (iy) => (iy - cy) * s + H / 2;
        // --- décor ---
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-cx, -cy);
        if (img && img.naturalWidth) ctx.drawImage(img, 0, 0, IW, IH); else { ctx.fillStyle = "#dfe6f2"; ctx.fillRect(0, 0, IW, IH); }
        ctx.globalCompositeOperation = "multiply";
        const bleu = ctx.createLinearGradient(0, 0, 0, IH); bleu.addColorStop(0, "#6d7bc0"); bleu.addColorStop(1, "#aab5e0");
        ctx.globalAlpha = 0.75; ctx.fillStyle = bleu; ctx.fillRect(0, 0, IW, IH);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        // traces de pas dans la neige
        for (const tr of traces) { ctx.fillStyle = `rgba(50,60,115,${tr.a})`; ctx.beginPath(); ctx.ellipse(tr.x, tr.y, tr.r, tr.r * 0.55, 0, 0, 7); ctx.fill(); }
        // fenêtres allumées
        ctx.globalCompositeOperation = "lighter";
        for (const [fx, fy, fw, fh] of FENETRES) {
          const scintille = 0.85 + 0.15 * Math.sin(t * 7 + fx);
          ctx.fillStyle = `rgba(255,180,90,${0.55 * scintille})`; ctx.fillRect(fx, fy, fw, fh);
          const g = ctx.createRadialGradient(fx + fw / 2, fy + fh / 2, 0, fx + fw / 2, fy + fh / 2, fh * 1.3);
          g.addColorStop(0, `rgba(255,170,80,${0.35 * scintille})`); g.addColorStop(1, "rgba(255,170,80,0)");
          ctx.fillStyle = g; ctx.fillRect(fx - fh, fy - fh, fw + fh * 2, fh * 3);
        }
        // guirlande lumineuse sous le toit
        const [[gx0, gy0], [gx1, gy1]] = GUIRLANDE, n = 22;
        const couleurs = ["255,77,77", "255,210,63", "63,209,107", "77,166,255"];
        for (let i = 0; i <= n; i++) {
          const kk = i / n, seg = (kk * 5) % 1;
          const x = gx0 + (gx1 - gx0) * kk, y = gy0 + (gy1 - gy0) * kk + Math.sin(seg * Math.PI) * 9;
          const a = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7), c = couleurs[i % 4];
          const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
          g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18);
          ctx.fillStyle = `rgba(${c},1)`; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
        }
        // porte qui s'ouvre : lumière chaude sur la neige
        const ouvre = arrive > 0 ? lisse((t - arrive) / 0.4) * (1 - lisse((t - arrive - 2.4) / 0.4)) : 0;
        if (ouvre > 0) {
          ctx.fillStyle = `rgba(255,190,100,${0.9 * ouvre})`; ctx.fillRect(312, 503, 28 * ouvre, 93);
          const g = ctx.createRadialGradient(326, 610, 0, 326, 610, 120);
          g.addColorStop(0, `rgba(255,180,90,${0.45 * ouvre})`); g.addColorStop(1, "rgba(255,180,90,0)");
          ctx.fillStyle = g; ctx.fillRect(200, 500, 260, 240);
        }
        ctx.globalCompositeOperation = "source-over";
        // couronne de Noël sur la porte
        ctx.strokeStyle = "#2f6b3a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(326, 528, 9, 0, 7); ctx.stroke();
        ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.moveTo(326, 537); ctx.lineTo(320, 544); ctx.lineTo(326, 540); ctx.lineTo(332, 544); ctx.fill();
        for (let i = 0; i < 6; i++) { ctx.fillStyle = "#e23b3b"; ctx.beginPath(); ctx.arc(326 + Math.cos(i) * 9, 528 + Math.sin(i) * 9, 1.6, 0, 7); ctx.fill(); }
        // fumée de la cheminée
        if (Math.random() < dt * 6) fumee.push({ x: 116 + hasard(-4, 4), y: 178, r: 8, age: 0 });
        for (let i = fumee.length - 1; i >= 0; i--) {
          const f = fumee[i]; f.age += dt; f.y -= dt * 34; f.x += dt * (12 + f.age * 8); f.r += dt * 9;
          if (f.age > 4) { fumee.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(225,230,245,${0.32 * (1 - f.age / 4)})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
        }
        // repère : la porte pulse doucement tant qu'on n'est pas arrivé
        if (arrive < 0 && t > 6) {
          const a = 0.35 + 0.3 * Math.sin(t * 3.2);
          ctx.strokeStyle = `rgba(255,220,150,${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(326, 600, 34 + 4 * Math.sin(t * 3.2), 10, 0, 0, 7); ctx.stroke();
        }
        // --- les marcheurs, du plus loin au plus proche ---
        const pile = [];
        const entreeJC = arrive > 0 ? lisse((t - arrive - 0.2) / 0.5) : 0;
        pile.push({ y: jy, f: () => {
          if (entreeJC >= 1) return;
          ombre(ctx, jx, jy, hJ * 0.24, hJ * 0.06, 0.35 * (1 - entreeJC));
          const frame = jc.bouge ? Math.floor(jc.pas) % 4 : 1;
          const rebond = jc.bouge ? Math.abs(Math.sin(jc.pas * Math.PI)) * hJ * 0.012 : 0;
          personnage(ctx, images.retour, frame, jx, jy - entreeJC * 8 - rebond, hJ * (1 - entreeJC * 0.1), { lignes: 2, ligne: 0, alpha: 1 - entreeJC, pieds: 0.02 });
        } });
        for (const m of suiveurs) {
          const [px, py, dx, dy] = surChemin(m.d);
          const h = tailleA(py), x = px + (-dy) * m.cote * h * 0.55 * (arrive > 0 ? 1 - lisse((m.d - total + 60) / 60) : 1), y = py + dx * m.cote * h * 0.1;
          const fondu = arrive > 0 && m.d >= total - 3 ? (m.fin ??= t, lisse((t - m.fin) / 0.5)) : 0;
          m.pos = { x, y };
          if (fondu >= 1) continue;
          pile.push({ y, f: () => {
            ombre(ctx, x, y, h * 0.24, h * 0.06, 0.35 * (1 - fondu));
            if (m.qui === "nenette") {
              const frame = m.bouge ? Math.floor(m.pas) % 4 : 1;
              const rebond = m.bouge ? Math.abs(Math.sin(m.pas * Math.PI)) * h * 0.012 : 0;
              personnage(ctx, images.retour, frame, x, y - rebond, h * 0.95, { lignes: 2, ligne: 1, alpha: 1 - fondu, pieds: 0.02 });
            } else {
              Maxime.dessiner(ctx, { x, y, h: h * 0.86, vue: "dos", marche: m.bouge, pas: m.pas, temps: t, alpha: 1 - fondu, ombre: false });
            }
            m.ecran = { x, y, h };
          } });
        }
        pile.sort((a, b) => a.y - b.y).forEach((o) => o.f());
        ctx.restore();
        // neige qui tombe (devant)
        neige.maj(dt, W, H, 18); neige.dessiner(ctx, 0.95);
        // --- textes ---
        if (t > 0.5 && !e.titre) { e.titre = true; entete(zone, "Un Noël en", "Auvergne", 4600); }
        if (!guide && arrive < 0) bulle(ctx, "Tiens… on est rentré en Auvergne ?", X(jx), Y(jy - hJ * 1.02), lisse((t - 1.4) / 0.4) * (1 - lisse((t - 5) / 0.3)), 14);
        const mx = suiveurs[1].ecran;
        if (mx && arrive < 0) bulle(ctx, "Allez Papa, on rentre au chaud !", X(mx.x), Y(mx.y - mx.h * 0.92), lisse((t - 5.4) / 0.4) * (1 - lisse((t - 8.4) / 0.3)), 13);
        if (arrive < 0) {
          const attente = guide ? t - dernierGeste : t - 6;
          if (!guide && t > 5) pilule(ctx, "Guide Papa jusqu'à la porte : touche le chemin", W / 2, 118, { taille: 13.5, alpha: lisse((t - 5) / 0.4) });
          // petite main qui montre la porte si on hésite
          if ((guide && !jc.bouge && attente > 5) || (!guide && t > 9)) {
            const px = X(326), py = Y(600), u = (t * 0.8) % 1;
            ctx.save(); ctx.globalAlpha = 0.85 * Math.sin(u * Math.PI); ctx.font = "34px serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
            ctx.fillText("👆", px + 6, py + 6 + (1 - u) * 18); ctx.restore();
          }
        }
        voile(ctx, W, H, 1 - lisse(t / 1.2), "255,255,255");
        const sortie = arrive > 0 ? lisse((t - arrive - 2.6) / 0.8) : 0;
        voile(ctx, W, H, sortie, "40,18,8");
        if (sortie >= 1) { Son.ambiance("neige", false); e.terminer(); }
      },
    });
  }

  // ===================================================================
  //  SALON : le coin du feu, le fauteuil, le téléphone
  // ===================================================================
  const fondsChalet = new Map();
  function fondChalet(W, H, dpr) {
    const cle = `${W}x${Math.round(H)}x${dpr}`;
    if (fondsChalet.has(cle)) return fondsChalet.get(cle);
    const c = document.createElement("canvas"); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
    const x = c.getContext("2d"); x.scale(dpr, dpr);
    const yS = H * 0.62;
    let graine = 5; const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    // mur de pierres volcaniques
    x.fillStyle = "#b9ab95"; x.fillRect(0, 0, W, yS);
    for (let r = 0; r * 22 < yS + 22; r++) {
      for (let k = -1; k * 34 < W + 34; k++) {
        const px = k * 34 + (r % 2) * 17 + alea() * 6, py = r * 22 + alea() * 4, pw = 28 + alea() * 10, ph = 17 + alea() * 4;
        const l = 30 + alea() * 16;
        x.fillStyle = `hsl(${25 + alea() * 10},${10 + alea() * 8}%,${l}%)`;
        x.beginPath(); x.roundRect(px, py, pw, ph, 6); x.fill();
        x.fillStyle = "rgba(255,240,220,0.08)"; x.beginPath(); x.roundRect(px + 2, py + 1, pw - 6, ph * 0.4, 4); x.fill();
      }
    }
    const om = x.createLinearGradient(0, 0, 0, yS); om.addColorStop(0, "rgba(20,10,5,0.55)"); om.addColorStop(1, "rgba(20,10,5,0.15)");
    x.fillStyle = om; x.fillRect(0, 0, W, yS);
    // poutres
    x.fillStyle = "#3b2516"; x.fillRect(0, 0, W, H * 0.045);
    for (const px of [0, W - 22]) x.fillRect(px, 0, 22, yS);
    x.fillStyle = "rgba(255,200,140,0.08)"; x.fillRect(0, H * 0.04, W, 3);
    // plancher en perspective
    const pg = x.createLinearGradient(0, yS, 0, H); pg.addColorStop(0, "#5e3a20"); pg.addColorStop(1, "#8a5832");
    x.fillStyle = pg; x.fillRect(0, yS, W, H - yS);
    x.strokeStyle = "rgba(30,15,5,0.35)"; x.lineWidth = 1;
    for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(W / 2 + i * 18, yS); x.lineTo(W / 2 + i * 80, H); x.stroke(); }
    for (let k = 1; k < 8; k++) { const y = yS + (H - yS) * Math.pow(k / 8, 1.5); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    x.fillStyle = "#2b1a10"; x.fillRect(0, yS - 4, W, 6);
    // tapis devant la cheminée
    x.fillStyle = "#8e2b22"; x.beginPath(); x.ellipse(W / 2, H * 0.76, 150, 46, 0, 0, 7); x.fill();
    x.strokeStyle = "#e8c98a"; x.lineWidth = 3; x.beginPath(); x.ellipse(W / 2, H * 0.76, 136, 38, 0, 0, 7); x.stroke();
    x.strokeStyle = "rgba(232,201,138,0.5)"; x.lineWidth = 1.5; x.beginPath(); x.ellipse(W / 2, H * 0.76, 110, 28, 0, 0, 7); x.stroke();
    // fenêtre (mur de gauche)
    x.fillStyle = "#3b2516"; x.fillRect(28, H * 0.12, 64, H * 0.3);
    // cheminée en pierre
    const C = { x: W / 2 - 100, w: 200, y: H * 0.27 };
    x.fillStyle = "#8b8174"; x.fillRect(C.x, C.y, C.w, yS - C.y);
    for (let r = 0; r < 12; r++) for (let k = 0; k < 6; k++) {
      const px = C.x + k * 34 + (r % 2) * 14 - 6, py = C.y + r * 22;
      if (py > yS - 10) continue;
      x.fillStyle = `hsl(30,${8 + alea() * 6}%,${44 + alea() * 14}%)`;
      x.beginPath(); x.roundRect(px, py, 30, 18, 5); x.fill();
    }
    // foyer
    const F = { x: W / 2 - 62, y: H * 0.39, w: 124, h: yS - H * 0.39 };
    const fg = x.createLinearGradient(0, F.y, 0, F.y + F.h); fg.addColorStop(0, "#0d0806"); fg.addColorStop(1, "#2a140a");
    x.fillStyle = fg; x.beginPath(); x.moveTo(F.x, F.y + F.h); x.lineTo(F.x, F.y + 20); x.quadraticCurveTo(F.x + F.w / 2, F.y - 14, F.x + F.w, F.y + 20); x.lineTo(F.x + F.w, F.y + F.h); x.fill();
    // linteau en chêne
    x.fillStyle = "#5a3820"; x.fillRect(W / 2 - 118, H * 0.255, 236, 22);
    x.fillStyle = "rgba(255,220,170,0.12)"; x.fillRect(W / 2 - 118, H * 0.255, 236, 4);
    fondsChalet.set(cle, c);
    return c;
  }

  function flamme(ctx, x, y, l, h, t, ph) {
    const balance = Math.sin(t * 7 + ph) * l * 0.25 + Math.sin(t * 13 + ph * 2) * l * 0.1;
    const hh = h * (0.85 + 0.15 * Math.sin(t * 9 + ph * 3));
    const g = ctx.createLinearGradient(0, y, 0, y - hh);
    g.addColorStop(0, "rgba(255,245,180,0.95)"); g.addColorStop(0.35, "rgba(255,170,50,0.9)"); g.addColorStop(0.8, "rgba(230,70,20,0.55)"); g.addColorStop(1, "rgba(200,40,10,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - l / 2, y);
    ctx.bezierCurveTo(x - l / 2, y - hh * 0.4, x + balance - l * 0.2, y - hh * 0.7, x + balance, y - hh);
    ctx.bezierCurveTo(x + balance + l * 0.2, y - hh * 0.7, x + l / 2, y - hh * 0.4, x + l / 2, y);
    ctx.fill();
  }

  // Le paquet cadeau de Maxime (papier rouge, ruban doré) ; (x, y) = milieu du bas
  function paquetCadeau(ctx, x, y, l, t) {
    const h = l * 0.74, x0 = x - l / 2, y0 = y - h;
    const g = ctx.createLinearGradient(x0, 0, x0 + l, 0);
    g.addColorStop(0, "#e0453c"); g.addColorStop(1, "#a6231d");
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y0, l, h, l * 0.06); ctx.fill();
    ctx.fillStyle = "rgba(255,215,120,0.6)";
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x0 + l * ((i * 0.37 + 0.1) % 1), y0 + h * ((i * 0.61 + 0.2) % 1), l * 0.025, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#f1c24b"; ctx.fillRect(x - l * 0.07, y0, l * 0.14, h); ctx.fillRect(x0, y0 + h * 0.42, l, h * 0.16);
    const s = l / 40, b = Math.sin(t * 3) * 0.05;
    ctx.save(); ctx.translate(x, y0); ctx.rotate(b);
    ctx.fillStyle = "#e5ad2c";
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 7 * s, -5 * s, 8 * s, 5 * s, k * 0.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#f6d46a"; ctx.beginPath(); ctx.arc(0, -3 * s, 3.4 * s, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ===================================================================
  //  SALON : le coin du feu. Maxime arrive avec un paquet ;
  //  on le prend (toucher ou glisser) pour le donner à Papa.
  // ===================================================================
  function salon(zone, images) {
    const neige = creerNeige(28);
    const etincelles = [];
    let fond = null, cle = "";
    const ENTREE = 3.0, ARRIVEE = 5.8;
    const colis = { x: 0, y: 0, tenu: false, retour: 0, dx: 0, dy: 0, bouge: 0, depuis: null };
    let recu = -1, dernier = null, pasMaxime = -1, cible = { x: 0, y: 0 }, teteMaxime = null;
    Son.ambiance("feu", true); Son.musique("viveLeVent", { vol: 0.42, tempo: 112 });
    function recevoir(e) {
      if (recu > 0) return;
      recu = e.t; colis.depuis = { x: colis.x, y: colis.y }; colis.tenu = false;
      Son.jouer("pop"); setTimeout(() => Son.jouer("etincelle"), 500); vibrer(25);
    }
    return lancerScene(zone, {
      appui(p, e) {
        if (recu > 0 || e.t < ARRIVEE + 0.3) return;
        if (Math.hypot(p.x - colis.x, p.y - colis.y) < 64) {
          colis.tenu = true; colis.retour = 0; colis.dx = colis.x - p.x; colis.dy = colis.y - p.y; colis.bouge = 0; dernier = p; Son.jouer("tap");
        }
      },
      glisse(p) {
        if (!colis.tenu) return;
        colis.bouge += Math.hypot(p.x - dernier.x, p.y - dernier.y); dernier = p;
        colis.x = p.x + colis.dx; colis.y = p.y + colis.dy;
      },
      leve(p, e) {
        if (!colis.tenu) return;
        colis.tenu = false;
        // un simple toucher suffit aussi ; sinon il faut le lâcher près de Papa
        if (colis.bouge < 12 || Math.hypot(colis.x - cible.x, colis.y - cible.y) < 110) recevoir(e);
        else { colis.retour = 1; Son.jouer("rate"); }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cle !== `${W}x${H}`) { cle = `${W}x${H}`; fond = fondChalet(W, H, dpr); }
        const yS = H * 0.62, fyA = H * 0.775;
        cible = { x: W / 2 + 4, y: fyA - 64 };
        // zoom final vers Papa qui tient le paquet
        const z = recu > 0 ? lisse((t - recu - 1.3) / 1.0) : 0;
        ctx.save();
        if (z > 0) { const k = 1 + z * 2.6; ctx.translate(cible.x, cible.y); ctx.scale(k, k); ctx.translate(-cible.x, -cible.y); }
        ctx.drawImage(fond, 0, 0, W, H);
        // fenêtre : nuit et neige
        const Fx = 34, Fy = H * 0.13, Fw = 52, Fh = H * 0.28;
        ctx.save(); ctx.beginPath(); ctx.rect(Fx, Fy, Fw, Fh); ctx.clip();
        const nuit = ctx.createLinearGradient(0, Fy, 0, Fy + Fh); nuit.addColorStop(0, "#0f1838"); nuit.addColorStop(1, "#2c3a6e");
        ctx.fillStyle = nuit; ctx.fillRect(Fx, Fy, Fw, Fh);
        ctx.fillStyle = "#dfe7f5"; ctx.beginPath(); ctx.moveTo(Fx, Fy + Fh); ctx.quadraticCurveTo(Fx + 26, Fy + Fh * 0.78, Fx + Fw, Fy + Fh * 0.86); ctx.lineTo(Fx + Fw, Fy + Fh); ctx.fill();
        ctx.translate(Fx, Fy); neige.maj(dt, Fw, Fh, 6); neige.dessiner(ctx, 0.9);
        ctx.restore();
        ctx.strokeStyle = "#4a2e1a"; ctx.lineWidth = 4; ctx.strokeRect(Fx, Fy, Fw, Fh);
        ctx.beginPath(); ctx.moveTo(Fx + Fw / 2, Fy); ctx.lineTo(Fx + Fw / 2, Fy + Fh); ctx.moveTo(Fx, Fy + Fh / 2); ctx.lineTo(Fx + Fw, Fy + Fh / 2); ctx.stroke();
        ctx.fillStyle = "#f3f6fb"; ctx.beginPath(); ctx.roundRect(Fx - 4, Fy + Fh - 2, Fw + 8, 7, 3); ctx.fill();
        // --- le feu ---
        const fx = W / 2, fy = yS - 6;
        ctx.fillStyle = "#4a2a16"; ctx.save(); ctx.translate(fx, fy - 6); ctx.rotate(0.12); ctx.beginPath(); ctx.roundRect(-46, -7, 92, 14, 7); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(fx, fy - 10); ctx.rotate(-0.16); ctx.fillStyle = "#5a3420"; ctx.beginPath(); ctx.roundRect(-42, -7, 84, 13, 7); ctx.fill(); ctx.restore();
        ctx.fillStyle = "#ff7a2a"; ctx.beginPath(); ctx.ellipse(fx, fy - 4, 44, 5, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        flamme(ctx, fx - 26, fy - 10, 30, 52, t, 0.3);
        flamme(ctx, fx + 24, fy - 10, 32, 58, t, 1.7);
        flamme(ctx, fx - 4, fy - 12, 44, 86, t, 2.9);
        flamme(ctx, fx + 8, fy - 12, 26, 64, t, 4.1);
        if (Math.random() < dt * 9) etincelles.push({ x: fx + hasard(-30, 30), y: fy - 40, vx: hasard(-12, 12), vy: hasard(-80, -40), age: 0 });
        for (let i = etincelles.length - 1; i >= 0; i--) {
          const s = etincelles[i]; s.age += dt; s.x += s.vx * dt + Math.sin(t * 8 + i) * 0.3; s.y += s.vy * dt;
          if (s.age > 1.2) { etincelles.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(255,200,90,${1 - s.age / 1.2})`; ctx.beginPath(); ctx.arc(s.x, s.y, 1.4, 0, 7); ctx.fill();
        }
        ctx.restore();
        // linteau : guirlande de sapin, chaussettes de toute la famille, couronne
        guirlandeSapin(ctx, W / 2 - 116, H * 0.255, 232, t);
        const noms = ["JC", "Nénette", "Maxime", "Annie", "Pierre"], coul = ["#c62f2f", "#2f7d4f", "#2b3a9c", "#b8323f", "#3c7a52"];
        noms.forEach((n, i) => chaussette(ctx, W / 2 - 94 + i * 47, H * 0.277, coul[i], n, t + i, 0.92));
        couronne(ctx, W / 2, H * 0.17, t);
        // --- le sapin et les cadeaux ---
        sapin(ctx, W - 58, yS + 6, H * 0.4, t);
        cadeaux(ctx, W - 58, yS + 18);
        // --- Nénette, près de la fenêtre ---
        const contente = recu > 0 && t - recu < 1.2;
        ombre(ctx, 66, H * 0.705, 24, 6, 0.3);
        personnage(ctx, images.nenette, contente ? 2 : 0, 66, H * 0.705, 150);
        if (contente && Math.random() < dt * 6) etincelles.push({ x: 80, y: H * 0.6, vx: 20, vy: -40, age: 0.4 });
        // --- Maxime entre par la droite avec le paquet ---
        const xD = W + 60, xA = W / 2 + 100, yM = H * 0.722, hM = 170;
        let mx = xA, vue = "face", marche = false, geste = "tend";
        if (t < ENTREE) mx = xD;
        else if (t < ARRIVEE) {
          const u = (t - ENTREE) / (ARRIVEE - ENTREE), k = 1 - (1 - u) * (1 - u);
          mx = xD + (xA - xD) * k; vue = "profil"; marche = u < 0.96; geste = "porte";
          const n = Math.floor(k * 8); if (n !== pasMaxime) { pasMaxime = n; Son.jouer("pasParquet"); }
        }
        if (recu > 0) geste = t - recu < 1.6 ? "salut" : null;
        if (colis.tenu || colis.retour > 0) geste = "tend";
        let main = null;
        if (t >= ENTREE) {
          ombre(ctx, mx, yM, 30, 7, 0.3);
          const a = Maxime.dessiner(ctx, { x: mx, y: yM, h: hM, vue, sens: -1, marche, pas: (t - ENTREE) * 2.2, geste, temps: t, ombre: false });
          main = a.main; teteMaxime = a.tete;
        }
        // le paquet suit ses mains, ou y revient s'il a été lâché trop loin
        if (main && recu < 0 && !colis.tenu) {
          const bx = main.x, by = main.y + 10;
          if (colis.retour > 0) {
            const k = Math.min(1, dt * 7); colis.x += (bx - colis.x) * k; colis.y += (by - colis.y) * k;
            if (Math.hypot(colis.x - bx, colis.y - by) < 3) colis.retour = 0;
          } else { colis.x = bx; colis.y = by; }
        }
        const devant = colis.tenu || colis.retour > 0 || recu > 0;
        if (main && !devant) paquetCadeau(ctx, colis.x, colis.y + 15, 42, t);
        // --- lumière du feu sur la pièce ---
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const pulse = 0.22 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
        const lum = ctx.createRadialGradient(fx, fy - 40, 10, fx, fy - 40, H * 0.55);
        lum.addColorStop(0, `rgba(255,150,60,${pulse})`); lum.addColorStop(1, "rgba(255,150,60,0)");
        ctx.fillStyle = lum; ctx.fillRect(0, 0, W, H);
        ctx.restore();
        // --- Papa dans son fauteuil, de dos ---
        personnage(ctx, images.jc, 3, W / 2 - 4, fyA + 66, 192);
        fauteuilDos(ctx, W / 2, fyA, H);
        // le paquet tenu au doigt, qui revient, ou qui vole jusqu'aux mains de Papa
        if (devant) {
          let px = colis.x, py = colis.y;
          if (recu > 0) {
            const u = lisse((t - recu) / 0.6);
            px = colis.depuis.x + (cible.x - colis.depuis.x) * u; py = colis.depuis.y + (cible.y - colis.depuis.y) * u - Math.sin(u * Math.PI) * 44;
          }
          if (colis.tenu || recu > 0) {
            ctx.save(); ctx.globalCompositeOperation = "lighter";
            const gl = ctx.createRadialGradient(px, py, 0, px, py, 56); gl.addColorStop(0, "rgba(255,220,140,0.35)"); gl.addColorStop(1, "rgba(255,220,140,0)");
            ctx.fillStyle = gl; ctx.fillRect(px - 56, py - 56, 112, 112); ctx.restore();
          }
          paquetCadeau(ctx, px, py + 16, colis.tenu ? 48 : 44, t);
        }
        // vignettage chaleureux
        const vg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.25, W / 2, H * 0.5, H * 0.75);
        vg.addColorStop(0, "rgba(20,8,2,0)"); vg.addColorStop(1, "rgba(20,8,2,0.55)");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        ctx.restore();
        // --- textes et aides ---
        if (t > 0.6 && t < ENTREE + 0.4) pilule(ctx, "Au chaud, au coin du feu…", W / 2, H - 46, { taille: 15, alpha: lisse((t - 0.6) / 0.4) * (1 - lisse((t - ENTREE) / 0.3)) });
        if (teteMaxime && t > ARRIVEE - 0.2 && recu < 0) bulle(ctx, "Joyeux Noël Papa ! 🎁", Math.min(W - 112, teteMaxime.x - 16), teteMaxime.y + 4, lisse((t - ARRIVEE + 0.2) / 0.35), 13);
        if (teteMaxime && recu > 0) bulle(ctx, "Ouvre-le !", teteMaxime.x - 6, teteMaxime.y + 4, lisse((t - recu - 0.4) / 0.3), 14);
        if (recu < 0 && t > ARRIVEE + 1) {
          pilule(ctx, "Donne le paquet de Maxime à Papa", W / 2, H - 46, { taille: 14, alpha: lisse((t - ARRIVEE - 1) / 0.4) });
          // si on hésite : une main glisse du paquet jusqu'à Papa
          if (!colis.tenu && colis.retour === 0 && t > ARRIVEE + 3.5) {
            const u = ((t - ARRIVEE - 3.5) * 0.6) % 1, k = lisse(u / 0.8);
            const hx = colis.x + (cible.x - colis.x) * k, hy = colis.y + (cible.y - colis.y) * k - Math.sin(k * Math.PI) * 44;
            ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,235,190,0.5)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(colis.x, colis.y); ctx.quadraticCurveTo((colis.x + cible.x) / 2, Math.min(colis.y, cible.y) - 70, cible.x, cible.y); ctx.stroke(); ctx.setLineDash([]);
            ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = "30px serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText("👆", hx + 4, hy + 4); ctx.restore();
          }
        }
        voile(ctx, W, H, 1 - lisse(t / 0.8), "40,18,8");
        voile(ctx, W, H, recu > 0 ? lisse((t - recu - 1.8) / 0.5) : 0, "18,10,8");
        if (recu > 0 && t - recu > 2.35) e.terminer();
      },
    });
  }

  // ===================================================================
  //  DÉBALLAGE : gros plan sur le paquet de Maxime, sur les genoux de Papa.
  //  1) tirer le ruban  2) déchirer le papier  3) ouvrir la boîte :
  //  le téléphone de Papa en sort, avec une notification… le jeu à gratter.
  // ===================================================================
  function deballage(zone, images) {
    const NB = 7;
    const bandes = Array.from({ length: NB }, (_, i) => ({ i, arrache: -1, vx: 0, vy: 0, vr: 0 }));
    let etape = "ruban", tEtape = 0, course = 0, dernier = null, depuisAppui = 0, largeur = 390;
    const ruban = { tenu: false, x: 0, y: 0, lache: -1 };
    let ouvert = -1, notif = -1, touche = -1, B = { x: 0, y: 0, w: 1, h: 1 }, nbArrache = 0;
    const changer = (n, t) => { etape = n; tEtape = t; };
    Son.ambiance("feu", true, 0.55);
    const dansPaquet = (p) => p.x > B.x - 24 && p.x < B.x + B.w + 24 && p.y > B.y - 50 && p.y < B.y + B.h + 24;
    function arracher(x, t, sens) {
      let i = Math.max(0, Math.min(NB - 1, Math.floor((x - B.x) / (B.w / NB))));
      if (bandes[i].arrache > 0) { const libre = bandes.filter((b) => b.arrache < 0).sort((a, b) => Math.abs(a.i - i) - Math.abs(b.i - i))[0]; if (!libre) return; i = libre.i; }
      const b = bandes[i];
      b.arrache = t; b.vx = sens * hasard(160, 280); b.vy = hasard(-380, -260); b.vr = sens * hasard(2, 5);
      nbArrache++; Son.jouer("dechire"); vibrer(12);
      if (nbArrache >= NB) changer("boite", t + 0.5);
    }
    function defaireRuban(t) { if (ruban.lache > 0) return; ruban.lache = t; ruban.tenu = false; Son.jouer("ruban"); changer("papier", t + 0.7); }
    return lancerScene(zone, {
      appui(p, e) {
        dernier = p; depuisAppui = 0;
        if (etape === "ruban") {
          if (dansPaquet(p)) { ruban.tenu = true; ruban.x = p.x; ruban.y = p.y; Son.jouer("tap"); }
        } else if (etape === "papier") course = 0;
        else if (etape === "boite" && e.t > tEtape && ouvert < 0 && dansPaquet(p)) { ouvert = e.t; Son.jouer("ouvre"); vibrer(20); }
        else if (etape === "telephone" && notif > 0 && e.t - notif > 0.5 && touche < 0) { touche = e.t; Son.jouer("pop"); vibrer(20); }
      },
      glisse(p, e) {
        if (!dernier) return;
        const d = Math.hypot(p.x - dernier.x, p.y - dernier.y), sens = p.x < dernier.x ? -1 : 1;
        dernier = p; depuisAppui += d;
        if (etape === "ruban" && ruban.tenu) {
          ruban.x = p.x; ruban.y = p.y;
          if (Math.hypot(p.x - (B.x + B.w / 2), p.y - B.y) > 120) defaireRuban(e.t);
        } else if (etape === "papier" && e.t > tEtape && dansPaquet(p)) {
          course += d;
          if (course > 72) { course = 0; arracher(p.x, e.t, sens); }
        }
      },
      leve(p, e) {
        const tap = depuisAppui < 10;
        dernier = null;
        if (etape === "ruban" && ruban.tenu) { ruban.tenu = false; if (tap) defaireRuban(e.t); }      // un simple toucher défait aussi le nœud
        else if (etape === "papier" && e.t > tEtape && tap && dansPaquet(p)) arracher(p.x, e.t, p.x < largeur / 2 ? -1 : 1);
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        largeur = W;
        B = { x: W / 2 - 118, y: H * 0.42, w: 236, h: 170 };
        // --- fond : le feu flou derrière, le plaid sur les genoux de Papa ---
        const fondG = ctx.createLinearGradient(0, 0, 0, H); fondG.addColorStop(0, "#2a140c"); fondG.addColorStop(1, "#120806");
        ctx.fillStyle = fondG; ctx.fillRect(0, 0, W, H);
        bokeh(ctx, W, H, t);
        const yP = H * 0.62;
        ctx.fillStyle = "#8f2620"; ctx.beginPath(); ctx.moveTo(0, yP + 20); ctx.quadraticCurveTo(W / 2, yP - 30, W, yP + 20); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
        ctx.strokeStyle = "rgba(245,230,205,0.5)"; ctx.lineWidth = 3;
        for (let r = 1; r < 8; r++) {
          const y = yP + r * 32; ctx.beginPath();
          for (let x = -18, j = 0; x <= W + 18; x += 18, j++) { const yy = y + (j % 2 ? 6 : -6); j === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
          ctx.stroke();
        }
        const v = ctx.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.5, H * 0.7); v.addColorStop(0, "rgba(255,170,80,0.12)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
        // la boîte s'efface quand le téléphone passe devant
        const avance = ouvert > 0 ? lisse((t - ouvert - 1.25) / 0.7) : 0;
        ctx.save(); ctx.globalAlpha = 1 - avance; ctx.translate(0, avance * 160);
        const monte = ouvert > 0 ? lisse((t - ouvert - 0.25) / 1.0) : 0;
        if (ouvert > 0) telephoneDePapa(ctx, W / 2, B.y + 60 - monte * 150, 0.8, t, false);
        // --- la boîte en carton ---
        boiteCarton(ctx, B, ouvert > 0 ? lisse((t - ouvert) / 0.6) : 0);
        // --- le papier cadeau, en bandes ---
        for (const b of bandes) {
          const x0 = B.x + b.i * B.w / NB, x1 = x0 + B.w / NB;
          if (b.arrache > 0 && t - b.arrache > 1.6) continue;
          ctx.save();
          if (b.arrache > 0) {
            const a = t - b.arrache, cx = (x0 + x1) / 2, cy = B.y + B.h / 2;
            ctx.translate(cx + b.vx * a, cy + b.vy * a + 600 * a * a); ctx.rotate(b.vr * a); ctx.translate(-cx, -cy);
            ctx.globalAlpha *= 1 - lisse((a - 1) / 0.6);
          }
          bandePapier(ctx, B, x0, x1, b.i, bandes);
          ctx.restore();
        }
        // --- le ruban, le nœud et l'étiquette ---
        if (ruban.lache < 0 || t - ruban.lache < 0.8) {
          const a = ruban.lache > 0 ? lisse((t - ruban.lache) / 0.8) : 0;
          ctx.save(); ctx.globalAlpha *= 1 - a; ctx.translate(0, a * 120);
          const kx = B.x + B.w / 2, ky = B.y - 14, s = 1.9;
          ctx.fillStyle = "#f1c24b"; ctx.fillRect(kx - 12, B.y - 22, 24, B.h + 22); ctx.fillRect(B.x, B.y + B.h * 0.42, B.w, 24);
          ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(kx - 12, B.y - 22, 5, B.h + 22);
          ctx.fillStyle = "#e5ad2c";
          for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(kx + k * 16 * s, ky - 9 * s, 17 * s, 10 * s, k * 0.5, 0, 7); ctx.fill(); }
          ctx.fillStyle = "#f6d46a"; ctx.beginPath(); ctx.arc(kx, ky - 4, 9 * s, 0, 7); ctx.fill();
          // la queue du ruban suit le doigt quand on tire
          const qx = ruban.tenu ? ruban.x : kx + 44 + Math.sin(t * 2) * 2, qy = ruban.tenu ? ruban.y : ky + 30;
          ctx.strokeStyle = "#e5ad2c"; ctx.lineWidth = 12; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(kx + 6, ky); ctx.quadraticCurveTo((kx + qx) / 2 + 10, Math.max(ky, qy) + 10, qx, qy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(kx - 6, ky); ctx.quadraticCurveTo(kx - 26, ky + 22, kx - 34, ky + 32); ctx.stroke();
          // étiquette « Pour Papa »
          ctx.save(); ctx.translate(B.x + 34, B.y + 10); ctx.rotate(-0.16 + Math.sin(t * 1.6) * 0.03);
          ctx.fillStyle = "#f7efdf"; ctx.beginPath(); ctx.roundRect(-34, -18, 92, 44, 7); ctx.fill();
          ctx.strokeStyle = "#c9a46a"; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = "#7a2a20"; ctx.font = "italic 700 14px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Pour Papa", 12, -4);
          ctx.fillStyle = "#5b4a3a"; ctx.font = `600 10.5px ${POLICE}`; ctx.fillText("de Maxime ♥", 12, 12);
          ctx.restore();
          if (etape === "ruban" && !ruban.tenu) {
            ctx.strokeStyle = `rgba(255,240,190,${0.5 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(qx, qy, 18 + 3 * Math.sin(t * 4), 0, 7); ctx.stroke();
          }
          ctx.restore();
        }
        // les mains de Papa qui tiennent la boîte
        for (const k of [-1, 1]) mainTient(ctx, W / 2 + k * (B.w / 2), B.y + B.h * 0.66, k, H, W);
        ctx.restore();
        // le téléphone passe devant, s'allume et vibre
        if (avance > 0) {
          if (notif < 0 && avance >= 1) { notif = t; changer("telephone", t); Son.jouer("vibre"); setTimeout(() => Son.jouer("notif"), 350); vibrer([40, 60, 40]); }
          const zz = touche > 0 ? lisse((t - touche) / 0.9) : 0;
          const tremble = notif > 0 && touche < 0 && (t - notif) % 1.8 < 0.45 ? Math.sin(t * 90) * 2 : 0;
          telephoneDePapa(ctx, W / 2 + tremble, B.y + 60 - 150 + avance * (H * 0.46 - B.y + 90), 0.8 + avance * 0.55 + zz * 2.4, t, notif > 0, avance);
        }
        // --- consignes ---
        let consigne = "";
        if (etape === "ruban") consigne = "Tire sur le ruban !";
        else if (etape === "papier" && t > tEtape) consigne = `Déchire le papier ! (${nbArrache}/${NB})`;
        else if (etape === "boite" && t > tEtape && ouvert < 0) consigne = "Ouvre la boîte !";
        else if (etape === "telephone" && touche < 0 && t - notif > 0.8) consigne = "Touche la notification";
        if (consigne && t > 0.8) pilule(ctx, consigne, W / 2, H - 46, { taille: 15, alpha: lisse((t - 0.8) / 0.4) });
        if (t < 3.4) pilule(ctx, "Le cadeau de Maxime", W / 2, H * 0.12, { taille: 15, alpha: lisse((t - 0.3) / 0.4) * (1 - lisse((t - 3) / 0.4)), fond: "rgba(20,10,6,0.6)", couleur: "#ffe7b8" });
        if (etape === "papier" && t > tEtape + 2.5 && nbArrache < 2) {
          const u = (t * 0.9) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = "32px serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillText("👆", B.x + 30 + u * (B.w - 60), B.y + B.h * 0.3); ctx.restore();
        }
        voile(ctx, W, H, 1 - lisse(t / 0.7), "18,10,8");
        voile(ctx, W, H, touche > 0 ? lisse((t - touche - 0.45) / 0.45) : 0, "10,14,40");
        if (touche > 0 && t - touche > 0.95) { Son.ambiance("feu", false); e.terminer(); }
      },
    });
  }

  // Une bande de papier cadeau (face avant + morceau du dessus) ; bords déchirés si la voisine est partie
  function bandePapier(ctx, B, x0, x1, i, bandes) {
    const haut = (x) => B.x + 16 + (x - B.x) / B.w * (B.w - 32);
    const dentsD = bandes[i + 1] && bandes[i + 1].arrache > 0, dentsG = bandes[i - 1] && bandes[i - 1].arrache > 0;
    ctx.beginPath();
    ctx.moveTo(haut(x0), B.y - 22); ctx.lineTo(haut(x1), B.y - 22); ctx.lineTo(x1, B.y);
    for (let y = B.y, j = 0; y <= B.y + B.h; y += 10, j++) ctx.lineTo(x1 + (dentsD ? (j % 2 ? 3 : -3) : 0), y);
    ctx.lineTo(x0, B.y + B.h);
    for (let y = B.y + B.h, j = 0; y >= B.y; y -= 10, j++) ctx.lineTo(x0 + (dentsG ? (j % 2 ? 3 : -3) : 0), y);
    ctx.closePath();
    const g = ctx.createLinearGradient(B.x, 0, B.x + B.w, 0);
    g.addColorStop(0, "#e2463d"); g.addColorStop(1, "#a3221c");
    ctx.fillStyle = g; ctx.fill();
    if (dentsD || dentsG) { ctx.strokeStyle = "rgba(255,245,235,0.85)"; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.save(); ctx.clip();
    ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(B.x, B.y - 22, B.w, 22);
    ctx.fillStyle = "rgba(255,214,110,0.75)";
    for (let k = 0; k < 40; k++) { const px = B.x + ((k * 37) % B.w), py = B.y - 14 + ((k * 53) % (B.h + 8)); ctx.beginPath(); ctx.arc(px, py, k % 3 ? 2 : 3.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.font = "14px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let k = 0; k < 8; k++) ctx.fillText("❄", B.x + 20 + ((k * 71) % (B.w - 30)), B.y + 22 + ((k * 47) % (B.h - 30)));
    ctx.restore();
  }

  // La boîte en carton sous le papier ; « ouvre » de 0 à 1 soulève le couvercle
  function boiteCarton(ctx, B, ouvre) {
    const g = ctx.createLinearGradient(B.x, 0, B.x + B.w, 0);
    g.addColorStop(0, "#d4a866"); g.addColorStop(1, "#a97c41");
    ctx.fillStyle = g; ctx.fillRect(B.x, B.y, B.w, B.h);
    ctx.fillStyle = "rgba(90,55,20,0.85)"; ctx.font = "italic 700 26px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("Joyeux Noël", B.x + B.w / 2, B.y + B.h * 0.6);
    ctx.font = `700 12px ${POLICE}`; ctx.fillText("★  PAPA  ★", B.x + B.w / 2, B.y + B.h * 0.8);
    if (ouvre > 0) {
      // intérieur, et lumière de l'écran qui s'échappe
      ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(B.x + 16, B.y - 22); ctx.lineTo(B.x + B.w - 16, B.y - 22); ctx.lineTo(B.x + B.w, B.y); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const l = ctx.createRadialGradient(B.x + B.w / 2, B.y - 10, 0, B.x + B.w / 2, B.y - 60, 170);
      l.addColorStop(0, `rgba(160,200,255,${0.55 * ouvre})`); l.addColorStop(1, "rgba(160,200,255,0)");
      ctx.fillStyle = l; ctx.fillRect(B.x - 80, B.y - 220, B.w + 160, 260); ctx.restore();
    }
    // couvercle
    ctx.save();
    ctx.translate(B.x + B.w / 2, B.y - 10 - ouvre * 170); ctx.rotate(-ouvre * 0.5); ctx.globalAlpha *= 1 - lisse((ouvre - 0.6) / 0.4);
    ctx.fillStyle = "#e0bb7c"; ctx.beginPath(); ctx.moveTo(-B.w / 2 - 4, 10); ctx.lineTo(-B.w / 2 + 14, -12); ctx.lineTo(B.w / 2 - 14, -12); ctx.lineTo(B.w / 2 + 4, 10); ctx.fill();
    ctx.fillStyle = "#c19253"; ctx.fillRect(-B.w / 2 - 4, 10, B.w + 8, 26);
    ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(-B.w / 2 - 4, 10, B.w + 8, 3);
    ctx.restore();
  }

  // Petite icône « paquet cadeau » centrée en (x, y), de côté c
  function iconeCadeau(ctx, x, y, c) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#c62f2f"; ctx.beginPath(); ctx.roundRect(-c / 2, -c / 2, c, c, c * 0.26); ctx.fill();
    const b = c * 0.56;
    ctx.fillStyle = "#fff3dc"; ctx.fillRect(-b / 2, -b * 0.2, b, b * 0.7);
    ctx.fillStyle = "#ffe7b8"; ctx.fillRect(-b * 0.58, -b * 0.42, b * 1.16, b * 0.26);
    ctx.fillStyle = "#e0453c"; ctx.fillRect(-b * 0.08, -b * 0.42, b * 0.16, b * 0.92);
    ctx.beginPath(); ctx.ellipse(-b * 0.2, -b * 0.52, b * 0.2, b * 0.12, 0.5, 0, 7); ctx.ellipse(b * 0.2, -b * 0.52, b * 0.2, b * 0.12, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Le téléphone de Papa (allumé), vu de face, centré en (x, y) ; avec ou sans la notification du jeu
  function telephoneDePapa(ctx, x, y, k, t, avecNotif, tenu = 0) {
    const w = 118 * k, h = 240 * k;
    ctx.save(); ctx.translate(x, y);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 0.8); halo.addColorStop(0, "rgba(120,170,255,0.28)"); halo.addColorStop(1, "rgba(120,170,255,0)");
    ctx.fillStyle = halo; ctx.fillRect(-h, -h, h * 2, h * 2); ctx.restore();
    // les mains de Papa (paumes et manches derrière le téléphone)
    if (tenu > 0) {
      ctx.save(); ctx.globalAlpha *= tenu;
      for (const s of [-1, 1]) {
        ctx.strokeStyle = "#8fa6bd"; ctx.lineCap = "round"; ctx.lineWidth = 40 * k;
        ctx.beginPath(); ctx.moveTo(s * w * 0.42, h * 0.36); ctx.quadraticCurveTo(s * w * 0.75, h * 0.7, s * w * 0.95, h * 1.3); ctx.stroke();
        ctx.fillStyle = "#d39a76"; ctx.beginPath(); ctx.ellipse(s * w * 0.4, h * 0.27, 26 * k, 40 * k, s * 0.35, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = "#121318"; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18 * k); ctx.fill();
    ctx.strokeStyle = "#3a3c44"; ctx.lineWidth = 2 * k; ctx.stroke();
    const sx = -w / 2 + 5 * k, sy = -h / 2 + 5 * k, sw = w - 10 * k, sh = h - 10 * k;
    const ecran = ctx.createLinearGradient(0, sy, 0, sy + sh); ecran.addColorStop(0, "#1c2a6b"); ecran.addColorStop(0.6, "#2d3aa3"); ecran.addColorStop(1, "#6b4b8f");
    ctx.fillStyle = ecran; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 14 * k); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.roundRect(-16 * k, sy + 5 * k, 32 * k, 9 * k, 5 * k); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = `200 ${34 * k}px ${POLICE}`; ctx.fillText("20:24", 0, sy + 62 * k);
    ctx.font = `500 ${8.5 * k}px ${POLICE}`; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillText("jeudi 24 décembre", 0, sy + 76 * k);
    if (avecNotif) {
      ctx.fillStyle = "rgba(255,255,255,0.93)"; ctx.beginPath(); ctx.roundRect(sx + 6 * k, sy + 92 * k, sw - 12 * k, 48 * k, 10 * k); ctx.fill();
      iconeCadeau(ctx, sx + 20 * k, sy + 110 * k, 18 * k);
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#15161a"; ctx.font = `800 ${7.6 * k}px ${POLICE}`; ctx.fillText("Sur les pas de JC", sx + 34 * k, sy + 106 * k);
      ctx.fillStyle = "#4a4d57"; ctx.font = `500 ${6.8 * k}px ${POLICE}`; ctx.fillText("Un cadeau t'attend…", sx + 34 * k, sy + 117 * k);
      ctx.fillText("de la part de Maxime", sx + 34 * k, sy + 128 * k);
    }
    // les doigts qui enserrent les bords
    if (tenu > 0) {
      ctx.save(); ctx.globalAlpha *= tenu;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i % 2 ? "#e2ab86" : "#d9a07c";
        ctx.beginPath(); ctx.ellipse(s * (w / 2 + 1 * k), h * (0.14 + i * 0.075), 7 * k, 9.5 * k, 0, 0, 7); ctx.fill();
      }
      // le pouce de droite, posé sur le bord de l'écran
      ctx.fillStyle = "#e2ab86"; ctx.beginPath(); ctx.ellipse(w * 0.42, h * 0.33, 7 * k, 16 * k, -0.5, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Une main de Papa qui tient le côté de la boîte (s = -1 à gauche, 1 à droite)
  function mainTient(ctx, x, y, s, H, W) {
    ctx.save();
    ctx.strokeStyle = "#8fa6bd"; ctx.lineCap = "round"; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.moveTo(x + s * 22, y + 30); ctx.quadraticCurveTo(x + s * 46, y + 150, W / 2 + s * (W / 2 + 10), H * 0.96); ctx.stroke();
    ctx.strokeStyle = "#7d94ab"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + s * 22, y + 36, 21, s > 0 ? Math.PI * 0.05 : Math.PI * 0.45, s > 0 ? Math.PI * 0.55 : Math.PI * 0.95); ctx.stroke();
    // paume sur le côté
    ctx.fillStyle = "#d39a76"; ctx.beginPath(); ctx.ellipse(x + s * 10, y + 8, 17, 30, s * 0.12, 0, 7); ctx.fill();
    // quatre doigts posés sur la face avant
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? "#e2ab86" : "#dca27e";
      ctx.beginPath(); ctx.roundRect(x - s * 16 - 11, y - 16 + i * 11, 22, 10, 5); ctx.fill();
    }
    // pouce au-dessus
    ctx.fillStyle = "#e2ab86"; ctx.beginPath(); ctx.ellipse(x - s * 4, y - 26, 7, 13, s * 0.6, 0, 7); ctx.fill();
    ctx.restore();
  }

  function guirlandeSapin(ctx, x, y, w, t) {
    for (let i = 0; i <= 30; i++) {
      const k = i / 30, px = x + w * k, py = y + 4 + Math.sin(k * Math.PI * 3) * 6 + 6;
      ctx.fillStyle = i % 2 ? "#2f6b3a" : "#24552e"; ctx.beginPath(); ctx.ellipse(px, py, 7, 5, k * 3, 0, 7); ctx.fill();
    }
    for (let i = 0; i < 9; i++) {
      const k = (i + 0.5) / 9, px = x + w * k, py = y + 12 + Math.sin(k * Math.PI * 3) * 6;
      ctx.fillStyle = i % 3 === 0 ? "#d9b44a" : "#c62f2f"; ctx.beginPath(); ctx.arc(px, py + 4, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(px - 1, py + 3, 1, 0, 7); ctx.fill();
    }
  }
  function chaussette(ctx, x, y, couleur, nom, t, echelle = 1) {
    const b = Math.sin(t * 1.5) * 0.03;
    ctx.save(); ctx.translate(x, y); ctx.rotate(b); ctx.scale(echelle, echelle);
    ctx.fillStyle = couleur;
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(10, 8); ctx.lineTo(10, 38); ctx.quadraticCurveTo(10, 48, 22, 48); ctx.quadraticCurveTo(30, 50, 28, 58); ctx.quadraticCurveTo(24, 64, 6, 62); ctx.quadraticCurveTo(-10, 60, -10, 44); ctx.fill();
    ctx.fillStyle = "#f4f1ea"; ctx.beginPath(); ctx.roundRect(-17, 1, 34, 14, 5); ctx.fill();
    ctx.fillStyle = "#3a2a20"; ctx.font = `800 ${nom.length > 5 ? 7.4 : 8.6}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(nom, 0, 8.5);
    ctx.restore();
  }
  function couronne(ctx, x, y, t) {
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; ctx.fillStyle = i % 2 ? "#2f6b3a" : "#3c7f46"; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 8, 5, a + 1.2, 0, 7); ctx.fill(); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; ctx.fillStyle = "#d63a32"; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 2.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#c62f2f"; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x - 10, y + 34); ctx.lineTo(x - 2, y + 30); ctx.lineTo(x, y + 22); ctx.lineTo(x + 2, y + 30); ctx.lineTo(x + 10, y + 34); ctx.fill();
  }
  function sapin(ctx, x, y, h, t) {
    ombre(ctx, x, y, 52, 10, 0.4);
    ctx.fillStyle = "#4a2e1a"; ctx.fillRect(x - 6, y - 18, 12, 18);
    const etages = 5;
    for (let i = 0; i < etages; i++) {
      const k = i / etages, base = y - 14 - h * k * 0.82, l = 58 * (1 - k * 0.72), hh = h * 0.3;
      const g = ctx.createLinearGradient(x - l, 0, x + l, 0); g.addColorStop(0, "#1c4f31"); g.addColorStop(0.45, "#2f7a49"); g.addColorStop(1, "#16402a");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, base - hh); ctx.quadraticCurveTo(x - l * 0.5, base - hh * 0.4, x - l, base); ctx.quadraticCurveTo(x, base + 8, x + l, base); ctx.quadraticCurveTo(x + l * 0.5, base - hh * 0.4, x, base - hh); ctx.fill();
    }
    // guirlande lumineuse qui scintille
    const couleurs = ["255,90,90", "255,215,90", "120,220,140", "110,170,255"];
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 26; i++) {
      const k = (i * 0.618) % 1, yy = y - 20 - h * 0.86 * k, l = 52 * (1 - k * 0.8);
      const xx = x + Math.sin(i * 2.4) * l * 0.85;
      const a = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.9), c = couleurs[i % 4];
      const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, 8); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.fillRect(xx - 8, yy - 8, 16, 16);
      ctx.fillStyle = `rgba(${c},1)`; ctx.beginPath(); ctx.arc(xx, yy, 1.8, 0, 7); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 9; i++) {
      const k = ((i * 0.37) % 0.85) + 0.05, yy = y - 18 - h * 0.8 * k, xx = x + Math.cos(i * 2.1) * 46 * (1 - k * 0.8);
      ctx.fillStyle = i % 2 ? "#c62f2f" : "#d9b44a"; ctx.beginPath(); ctx.arc(xx, yy, 4, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.beginPath(); ctx.arc(xx - 1.3, yy - 1.3, 1.2, 0, 7); ctx.fill();
    }
    // étoile
    const ey = y - 18 - h * 0.86 - 14, s = 1 + 0.08 * Math.sin(t * 3);
    ctx.save(); ctx.translate(x, ey); ctx.scale(s, s);
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 26); g.addColorStop(0, "rgba(255,220,120,0.6)"); g.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = g; ctx.fillRect(-26, -26, 52, 52);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#ffd34d"; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 11; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.fill(); ctx.restore();
  }
  function cadeaux(ctx, x, y) {
    const boite = (bx, by, w, h, c, r) => {
      ctx.fillStyle = c; ctx.fillRect(bx, by - h, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(bx, by - h, w, 4);
      ctx.fillStyle = r; ctx.fillRect(bx + w / 2 - 2.5, by - h, 5, h); ctx.fillRect(bx, by - h / 2 - 2.5, w, 5);
      ctx.beginPath(); ctx.ellipse(bx + w / 2 - 6, by - h - 4, 6, 3.5, -0.5, 0, 7); ctx.ellipse(bx + w / 2 + 6, by - h - 4, 6, 3.5, 0.5, 0, 7); ctx.fill();
    };
    boite(x - 56, y, 40, 22, "#2d3aa3", "#f2d06b");   // la boîte à chaussures…
    boite(x - 12, y + 4, 26, 30, "#c62f2f", "#f4f1ea");
    boite(x + 16, y + 2, 30, 20, "#2f7d4f", "#e9c35c");
  }
  function fauteuilDos(ctx, x, y, H) {
    const g = ctx.createLinearGradient(x - 110, 0, x + 110, 0);
    g.addColorStop(0, "#4a1f14"); g.addColorStop(0.35, "#7a3424"); g.addColorStop(0.65, "#6e2e20"); g.addColorStop(1, "#3c1810");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 124, H + 10);
    ctx.lineTo(x - 124, y + 10);
    ctx.bezierCurveTo(x - 126, y - 44, x - 104, y - 54, x - 84, y - 26);  // oreille gauche
    ctx.bezierCurveTo(x - 70, y - 40, x + 70, y - 40, x + 84, y - 26);    // haut du dossier
    ctx.bezierCurveTo(x + 104, y - 54, x + 126, y - 44, x + 124, y + 10); // oreille droite
    ctx.lineTo(x + 124, H + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,150,0.18)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(20,6,2,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 84, y - 18); ctx.lineTo(x - 84, H); ctx.moveTo(x + 84, y - 18); ctx.lineTo(x + 84, H); ctx.stroke();
    // capitons
    ctx.fillStyle = "rgba(20,8,4,0.45)";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - (r % 2); k++) { ctx.beginPath(); ctx.arc(x - 54 + k * 36 + (r % 2) * 18, y + 4 + r * 30, 2.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = "rgba(255,200,160,0.12)"; ctx.beginPath(); ctx.ellipse(x - 30, y - 22, 50, 7, 0, 0, 7); ctx.fill();
    // reflet du feu sur le cuir
    ctx.strokeStyle = "rgba(255,170,90,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 80, y - 26); ctx.bezierCurveTo(x - 64, y - 38, x + 64, y - 38, x + 80, y - 26); ctx.stroke();
  }

  // ===================================================================
  //  LE TÉLÉPHONE : le ticket à gratter
  // ===================================================================
  function telephone(zone, images) {
    let geo = null, cle = "", feuille = null, fctx = null;
    const GRILLE = 16; let cases = null, grattees = 0, total = 1;
    let precedent = null, revele = -1, premier = -1, bouton = null, dernierSon = 0;
    const confettis = [], paillettes = [];
    function preparer(W, H) {
      const pw = Math.min(W * 0.88, H * 0.86 / 2.05), ph = pw * 2.05;
      const px = W / 2 - pw / 2, py = H / 2 - ph / 2;
      const ecran = { x: px + pw * 0.04, y: py + pw * 0.04, w: pw * 0.92, h: ph - pw * 0.08 };
      const carte = { x: ecran.x + 16, y: ecran.y + ecran.h * 0.25, w: ecran.w - 32, h: ecran.h * 0.44 };
      geo = { pw, ph, px, py, ecran, carte };
      // la feuille d'or à gratter, sur un canevas à part
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      feuille = document.createElement("canvas"); feuille.width = Math.ceil(carte.w * dpr); feuille.height = Math.ceil(carte.h * dpr);
      fctx = feuille.getContext("2d"); fctx.scale(dpr, dpr);
      const g = fctx.createLinearGradient(0, 0, carte.w, carte.h);
      g.addColorStop(0, "#b98b2e"); g.addColorStop(0.3, "#f6dc84"); g.addColorStop(0.5, "#c99a3c"); g.addColorStop(0.75, "#f2d27a"); g.addColorStop(1, "#a97a25");
      fctx.fillStyle = g; fctx.beginPath(); fctx.roundRect(0, 0, carte.w, carte.h, 16); fctx.fill();
      fctx.globalAlpha = 0.25; fctx.fillStyle = "#fff";
      for (let i = 0; i < 40; i++) { const x = (i * 53) % carte.w, y = (i * 97) % carte.h; flocon(fctx, x, y, 5 + (i % 3) * 3); }
      fctx.globalAlpha = 1;
      fctx.fillStyle = "rgba(90,60,10,0.85)"; fctx.textAlign = "center"; fctx.textBaseline = "middle";
      fctx.font = `900 ${Math.round(carte.w * 0.1)}px ${POLICE}`; fctx.fillText("GRATTE ICI", carte.w / 2, carte.h / 2 - 12);
      fctx.font = `600 ${Math.round(carte.w * 0.05)}px ${POLICE}`; fctx.fillText("avec ton doigt", carte.w / 2, carte.h / 2 + 18);
      fctx.font = `${Math.round(carte.w * 0.12)}px serif`; fctx.fillText("🎁", carte.w / 2, carte.h / 2 - carte.h * 0.28);
      fctx.globalCompositeOperation = "destination-out"; fctx.lineCap = "round"; fctx.lineJoin = "round";
      cases = new Uint8Array(Math.ceil(carte.w / GRILLE) * Math.ceil(carte.h / GRILLE)); total = cases.length; grattees = 0;
    }
    function flocon(c, x, y, r) {
      c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle; c.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); }
      c.restore();
    }
    function gratter(a, b) {
      const C = geo.carte;
      const ax = a.x - C.x, ay = a.y - C.y, bx = b.x - C.x, by = b.y - C.y;
      fctx.lineWidth = 46; fctx.beginPath(); fctx.moveTo(ax, ay); fctx.lineTo(bx + 0.1, by); fctx.stroke();
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 8)), col = Math.ceil(C.w / GRILLE);
      for (let i = 0; i <= n; i++) {
        const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
        for (let cx = Math.floor((x - 20) / GRILLE); cx <= Math.floor((x + 20) / GRILLE); cx++)
          for (let cy = Math.floor((y - 20) / GRILLE); cy <= Math.floor((y + 20) / GRILLE); cy++) {
            if (cx < 0 || cy < 0 || cx >= col || cy * col + cx >= total) continue;
            const dx = (cx + 0.5) * GRILLE - x, dy = (cy + 0.5) * GRILLE - y;
            if (dx * dx + dy * dy < 22 * 22 && !cases[cy * col + cx]) { cases[cy * col + cx] = 1; grattees++; }
          }
      }
      for (let i = 0; i < 2; i++) paillettes.push({ x: b.x, y: b.y, vx: hasard(-60, 60), vy: hasard(-30, 50), age: 0 });
    }
    return lancerScene(zone, {
      appui(p, e) {
        if (revele > 0) {
          if (bouton && p.x > bouton.x && p.x < bouton.x + bouton.w && p.y > bouton.y - 10 && p.y < bouton.y + bouton.h + 10 && e.t - revele > 2.5) { Son.jouer("pop"); e.terminer(); }
          return;
        }
        const C = geo.carte;
        if (p.x > C.x - 10 && p.x < C.x + C.w + 10 && p.y > C.y - 10 && p.y < C.y + C.h + 10) { precedent = p; gratter(p, p); if (premier < 0) premier = e.t; }
      },
      glisse(p, e) {
        if (!precedent || revele > 0) return;
        gratter(precedent, p); precedent = p;
        if (e.t - dernierSon > 0.07) { dernierSon = e.t; Son.jouer("gratte"); }
        if (grattees / total > 0.5) reveler(e);
      },
      leve(p, e) { precedent = null; if (revele < 0 && grattees / total > 0.42) reveler(e); },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        if (cle !== `${W}x${H}`) { cle = `${W}x${H}`; preparer(W, H); }
        const { pw, ph, px, py, ecran: S, carte: C } = geo;
        bokeh(ctx, W, H, t);
        // le téléphone
        const entree = lisse(t / 0.6);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(0.92 + 0.08 * entree, 0.92 + 0.08 * entree); ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = entree;
        ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.beginPath(); ctx.roundRect(px + 4, py + 10, pw, ph, pw * 0.13); ctx.fill();
        const corps = ctx.createLinearGradient(px, 0, px + pw, 0); corps.addColorStop(0, "#3a3c44"); corps.addColorStop(0.5, "#17181c"); corps.addColorStop(1, "#33353c");
        ctx.fillStyle = corps; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, pw * 0.13); ctx.fill();
        ctx.fillStyle = "#2a2b31"; ctx.fillRect(px - 2.5, py + ph * 0.2, 3, 40); ctx.fillRect(px + pw - 0.5, py + ph * 0.25, 3, 60);
        // écran
        ctx.save(); ctx.beginPath(); ctx.roundRect(S.x, S.y, S.w, S.h, pw * 0.1); ctx.clip();
        const fondE = ctx.createLinearGradient(0, S.y, 0, S.y + S.h); fondE.addColorStop(0, "#14204f"); fondE.addColorStop(0.55, "#24358f"); fondE.addColorStop(1, "#101634");
        ctx.fillStyle = fondE; ctx.fillRect(S.x, S.y, S.w, S.h);
        for (let i = 0; i < 26; i++) { const x = S.x + (i * 67 + t * 8 * (1 + i % 3)) % S.w, y = S.y + (i * 131 + t * 22 * (1 + i % 2)) % S.h; ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.6, 0, 7); ctx.fill(); }
        // barre d'état
        ctx.fillStyle = "#fff"; ctx.font = `700 13px ${POLICE}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText("20:24", S.x + 24, S.y + 22);
        ctx.fillRect(S.x + S.w - 30, S.y + 17, 20, 10); ctx.fillStyle = "#14204f"; ctx.fillRect(S.x + S.w - 28, S.y + 19, 3, 6); ctx.fillStyle = "#fff"; ctx.fillRect(S.x + S.w - 9, S.y + 20, 2, 4);
        for (let i = 0; i < 4; i++) ctx.fillRect(S.x + S.w - 58 + i * 5, S.y + 27 - (i + 1) * 2.5, 3, (i + 1) * 2.5);
        ctx.fillStyle = "#050507"; ctx.beginPath(); ctx.roundRect(S.x + S.w / 2 - 44, S.y + 10, 88, 24, 12); ctx.fill();
        // en-tête de l'appli
        ctx.textAlign = "center";
        ctx.fillStyle = "#f2d27a"; ctx.font = `700 12px ${POLICE}`; ctx.fillText("★  SUR LES PAS DE JC  ★", S.x + S.w / 2, S.y + S.h * 0.11);
        ctx.fillStyle = "#fff"; ctx.font = `italic 900 ${Math.round(S.w * 0.085)}px Georgia, serif`; ctx.fillText("Ton cadeau de Noël", S.x + S.w / 2, S.y + S.h * 0.17);
        ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.font = `500 12px ${POLICE}`; ctx.fillText("De la part de Maxime · 24 décembre", S.x + S.w / 2, S.y + S.h * 0.215);
        // la carte : dessous, les chaussures
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.roundRect(C.x, C.y + 4, C.w, C.h, 16); ctx.fill();
        const fc = ctx.createLinearGradient(0, C.y, 0, C.y + C.h); fc.addColorStop(0, "#fbf6ea"); fc.addColorStop(1, "#efe4cc");
        ctx.fillStyle = fc; ctx.beginPath(); ctx.roundRect(C.x, C.y, C.w, C.h, 16); ctx.fill();
        ctx.fillStyle = "#14204f"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s < 0 ? C.x : C.x + C.w, C.y + C.h * 0.62, 9, 0, 7); ctx.fill(); }
        ctx.setLineDash([3, 5]); ctx.strokeStyle = "rgba(45,58,163,0.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(C.x + 14, C.y + C.h * 0.62); ctx.lineTo(C.x + C.w - 14, C.y + C.h * 0.62); ctx.stroke(); ctx.setLineDash([]);
        const flotte = revele > 0 ? Math.sin(t * 2) * 3 : 0;
        paire(ctx, C.x + C.w / 2 - C.w * 0.02, C.y + C.h * 0.36 + flotte, C.w * 0.82);
        ctx.fillStyle = "#2d3aa3"; ctx.font = `900 ${Math.round(C.w * 0.1)}px ${POLICE}`; ctx.fillText("AIR MAX 1", C.x + C.w / 2, C.y + C.h * 0.75);
        ctx.fillStyle = "#6b6f80"; ctx.font = `600 ${Math.round(C.w * 0.045)}px ${POLICE}`; ctx.fillText("Bleu roi · crème · blanc", C.x + C.w / 2, C.y + C.h * 0.86);
        // la feuille d'or par-dessus
        const disparait = revele > 0 ? lisse((t - revele) / 0.5) : 0;
        if (disparait < 1) { ctx.save(); ctx.globalAlpha = 1 - disparait; ctx.drawImage(feuille, C.x, C.y, C.w, C.h); ctx.restore(); }
        // reflet qui passe sur la feuille
        if (revele < 0) {
          const k = ((t * 0.35) % 1.6) - 0.3;
          ctx.save(); ctx.beginPath(); ctx.roundRect(C.x, C.y, C.w, C.h, 16); ctx.clip();
          const r = ctx.createLinearGradient(C.x + C.w * k - 40, C.y, C.x + C.w * k + 40, C.y + C.h);
          r.addColorStop(0, "rgba(255,255,255,0)"); r.addColorStop(0.5, "rgba(255,255,255,0.22)"); r.addColorStop(1, "rgba(255,255,255,0)");
          ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = r; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.restore();
        }
        // paillettes d'or arrachées
        for (let i = paillettes.length - 1; i >= 0; i--) {
          const p = paillettes[i]; p.age += dt; p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.age > 0.8) { paillettes.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(240,200,100,${1 - p.age / 0.8})`; ctx.fillRect(p.x, p.y, 2.5, 2.5);
        }
        // sous la carte : consigne, puis félicitations
        const bas = C.y + C.h;
        if (revele < 0) {
          ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = `600 14px ${POLICE}`; ctx.fillText("Gratte le ticket pour découvrir ton cadeau", S.x + S.w / 2, bas + 34);
          if (premier < 0 && t > 1.5) { const k = (t * 0.8) % 1; ctx.save(); ctx.globalAlpha = 0.9 * (1 - lisse((k - 0.75) / 0.25)); ctx.font = "40px serif"; ctx.fillText("👆", C.x + C.w * (0.25 + 0.5 * k), C.y + C.h * (0.55 + 0.15 * Math.sin(k * 12)) + 20); ctx.restore(); }
        } else {
          const a = lisse((t - revele - 0.3) / 0.5);
          ctx.save(); ctx.globalAlpha = a;
          ctx.fillStyle = "#f6d77d"; ctx.font = `italic 900 ${Math.round(S.w * 0.11)}px Georgia, serif`;
          ctx.fillText("Félicitations !", S.x + S.w / 2, bas + 40 - (1 - a) * 10);
          ctx.fillStyle = "#fff"; ctx.font = `700 ${Math.round(S.w * 0.05)}px ${POLICE}`;
          ctx.fillText("Tu as gagné une nouvelle", S.x + S.w / 2, bas + 72);
          ctx.fillText("paire d'Air Max 1 !", S.x + S.w / 2, bas + 94);
          ctx.restore();
          const b = lisse((t - revele - 2.5) / 0.4);
          if (b > 0) {
            bouton = { x: S.x + S.w / 2 - 100, y: S.y + S.h - 78, w: 200, h: 46 };
            ctx.save(); ctx.globalAlpha = b;
            const bg = ctx.createLinearGradient(0, bouton.y, 0, bouton.y + bouton.h); bg.addColorStop(0, "#ffe08a"); bg.addColorStop(1, "#e0a93c");
            ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(bouton.x, bouton.y, bouton.w, bouton.h, 23); ctx.fill();
            ctx.fillStyle = "#3a2508"; ctx.font = `800 16px ${POLICE}`; ctx.fillText("Joyeux Noël !  ›", S.x + S.w / 2, bouton.y + bouton.h / 2 + 1);
            ctx.restore();
          }
        }
        // confettis dans l'écran
        for (let i = confettis.length - 1; i >= 0; i--) {
          const c = confettis[i]; c.age += dt; c.vy += 260 * dt; c.vx *= 0.99; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
          if (c.y > S.y + S.h + 20) { confettis.splice(i, 1); continue; }
          ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.scale(1, Math.cos(c.age * 9 + c.r)); ctx.fillStyle = c.c; ctx.fillRect(-4, -2.5, 8, 5); ctx.restore();
        }
        ctx.restore(); // fin de l'écran
        // reflet sur la vitre
        const vitre = ctx.createLinearGradient(px, py, px + pw, py + ph * 0.5);
        vitre.addColorStop(0, "rgba(255,255,255,0.08)"); vitre.addColorStop(0.4, "rgba(255,255,255,0)");
        ctx.fillStyle = vitre; ctx.beginPath(); ctx.roundRect(S.x, S.y, S.w, S.h, pw * 0.1); ctx.fill();
        ctx.restore();
        voile(ctx, W, H, 1 - lisse(t / 0.5), "18,10,8");
      },
    });
    function reveler(e) {
      if (revele > 0) return;
      revele = e.t; vibrer([60, 40, 120]);
      Son.musique(null); Son.jouer("reussi"); Son.jouer("confettis"); setTimeout(() => Son.jouer("viveLeVent"), 700);
      const S = geo.ecran;
      const palette = ["#f6d77d", "#ffffff", "#e04848", "#4caf6a", "#6f8cff", "#ffb347"];
      for (let i = 0; i < 120; i++) confettis.push({ x: S.x + Math.random() * S.w, y: S.y - Math.random() * 120, vx: hasard(-40, 40), vy: hasard(40, 220), r: hasard(0, 6), vr: hasard(-6, 6), c: palette[i % palette.length], age: 0 });
    }
  }

  // ===================================================================
  //  FIN : Joyeux Noël Papa !
  // ===================================================================
  function final(zone, scene) {
    const neige = creerNeige(120);
    Son.ambiance("feu", false);
    setTimeout(() => Son.musique("weWish", { vol: 0.75 }), 2600);
    lancerScene(zone, {
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0d1640"); g.addColorStop(0.6, "#2b3a9c"); g.addColorStop(1, "#c9774a");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // collines enneigées
        ctx.fillStyle = "#dfe6f5"; ctx.beginPath(); ctx.moveTo(0, H * 0.8); ctx.quadraticCurveTo(W * 0.3, H * 0.7, W * 0.6, H * 0.78); ctx.quadraticCurveTo(W * 0.85, H * 0.84, W, H * 0.76); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
        ctx.fillStyle = "#f4f7fd"; ctx.beginPath(); ctx.moveTo(0, H * 0.9); ctx.quadraticCurveTo(W * 0.5, H * 0.82, W, H * 0.92); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
        neige.maj(dt, W, H, 10); neige.dessiner(ctx, 0.9);
        const a = lisse((t - 0.3) / 0.8);
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#f6d77d"; ctx.font = `700 12px ${POLICE}`; ctx.fillText("S U R   L E S   P A S   D E   J C", W / 2, H * 0.3);
        ctx.fillStyle = "#fff9ea"; ctx.font = `italic 900 50px Georgia, serif`;
        ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 12;
        ctx.fillText("Joyeux Noël", W / 2, H * 0.38 - (1 - a) * 10);
        ctx.fillText("Papa !", W / 2, H * 0.38 + 56 - (1 - a) * 10);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255,249,234,0.85)"; ctx.font = `500 15px ${POLICE}`;
        ctx.fillText("De l'Auvergne à Paris… et retour.", W / 2, H * 0.38 + 112);
        ctx.restore();
        paire(ctx, W / 2 - 8, H * 0.64 + Math.sin(t * 1.6) * 4, 200 * lisse((t - 0.8) / 0.6));
      },
    });
    const b = document.createElement("button");
    b.className = "suite"; b.textContent = "↻ Rejouer";
    b.style.opacity = "0"; b.style.transition = "opacity .6s"; setTimeout(() => (b.style.opacity = "1"), 2500);
    b.onclick = () => { location.hash = ""; typeof ouvrirCour === "function" ? ouvrirCour(scene) : location.reload(); };
    zone.appendChild(b);
  }

  window.Noel = { dehors, salon, deballage, telephone, final, chaussure, paire };
})();
