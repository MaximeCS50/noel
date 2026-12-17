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
const photo = baskets.naturalWidth ? baskets : Art.souliers;
    if(photo.naturalWidth){ctx.drawImage(photo,cx-largeur*.5,cy-largeur*.25,largeur,largeur*.5);return}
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
      {qui:"nenette",ecart:.64,cote:-.92,pas:0,dernier:0,bouge:false},
      {qui:"maxime",ecart:.97,cote:.87,pas:.5,dernier:0,bouge:false},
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
ctx.drawImage(Art.hiver,0,0,IW,IH);

        // traces de pas dans la neige
        for (const tr of traces) { ctx.fillStyle = `rgba(50,60,115,${tr.a})`; ctx.beginPath(); ctx.ellipse(tr.x, tr.y, tr.r, tr.r * 0.55, 0, 0, 7); ctx.fill(); }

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
        Art.papa(ctx,jx,jy-entreeJC*8-rebond,hJ*(1-entreeJC*.1),jc.bouge?jc.pas:null,true,1-entreeJC);
        } });
        for (const m of suiveurs) {
          const [px, py, dx, dy] = surChemin(m.d);
          const h=tailleA(py),ecarte=arrive>0?1-lisse((m.d-total+50)/50):1;
          const x=px+(-dy)*m.cote*h*.62*ecarte,y=py+dx*m.cote*h*.17;
          const fondu = arrive > 0 && m.d >= total - 3 ? (m.fin ??= t, lisse((t - m.fin) / 0.5)) : 0;
          m.pos = { x, y };
          if (fondu >= 1) continue;
          pile.push({ y, f: () => {
            ombre(ctx, x, y, h * 0.24, h * 0.06, 0.35 * (1 - fondu));
            if (m.qui === "nenette") {

              const rebond = m.bouge ? Math.abs(Math.sin(m.pas * Math.PI)) * h * 0.012 : 0;
              Art.pasNenette(ctx,x,y-rebond,h*.95,m.bouge?m.pas:0,true,1-fondu);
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
            window.Atelier.main(ctx, px + 6, (py + 6 + (1 - u) * 18) + 12); ctx.restore();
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
    return Art.accessoire(ctx,"rubans",2,x,y,l,l*.81);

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

ctx.drawImage(Art.chalet,0,0,W,H);const fx=W/2, fy=H*.55;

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

        // --- Nénette, près de la fenêtre ---
        const contente = recu > 0 && t - recu < 1.2;
        ombre(ctx, 66, H * 0.705, 24, 6, 0.3);
        Art.nenette(ctx,66,H*.705,150,contente?2:0);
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
          const tend=colis.tenu||colis.retour>0||recu>0;
          const a=tend?Maxime.dessiner(ctx,{x:mx,y:yM,h:hM,sens:-1,ombre:false}):
            Art.porter(ctx,mx,yM,hM,marche?(t-ENTREE)*2.1:null,false,-1);
          if(tend)a.main={x:mx-.39*hM,y:yM-.6*hM-10};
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

        // --- lumière du feu sur la pièce ---
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const pulse = 0.22 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
        const lum = ctx.createRadialGradient(fx, fy - 40, 10, fx, fy - 40, H * 0.55);
        lum.addColorStop(0, `rgba(255,150,60,${pulse})`); lum.addColorStop(1, "rgba(255,150,60,0)");
        ctx.fillStyle = lum; ctx.fillRect(0, 0, W, H);
        ctx.restore();
        // --- Papa dans son fauteuil, de dos ---
        Art.papa(ctx,W/2-4,fyA+66,192,null,true);
        fauteuilDos(ctx, W / 2, fyA, H);
        // le paquet tenu au doigt, qui revient, ou qui vole jusqu'aux mains de Papa
        if (devant) {
          let px = colis.x, py = colis.y;
          if (recu > 0) {
            const u = lisse((t - recu) / 0.6);
            px=colis.depuis.x+(cible.x-colis.depuis.x)*u;py=colis.depuis.y+(cible.y-colis.depuis.y)*u;
          }
          if (colis.tenu || recu > 0) {
            ctx.save(); ctx.globalCompositeOperation = "lighter";
            const gl = ctx.createRadialGradient(px, py, 0, px, py, 56); gl.addColorStop(0, "rgba(255,220,140,0.35)"); gl.addColorStop(1, "rgba(255,220,140,0)");
            ctx.fillStyle = gl; ctx.fillRect(px - 56, py - 56, 112, 112); ctx.restore();
          }
          if(recu<0||t-recu<.32)paquetCadeau(ctx,px,py+20,55,t);
        }
        // vignettage chaleureux
        const vg = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.25, W / 2, H * 0.5, H * 0.75);
        vg.addColorStop(0, "rgba(20,8,2,0)"); vg.addColorStop(1, "rgba(20,8,2,0.55)");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        ctx.restore();
        // --- textes et aides ---
        if (t > 0.6 && t < ENTREE + 0.4) pilule(ctx, "Au chaud, au coin du feu…", W / 2, H - 46, { taille: 15, alpha: lisse((t - 0.6) / 0.4) * (1 - lisse((t - ENTREE) / 0.3)) });
        if (teteMaxime && t > ARRIVEE - 0.2 && recu < 0) bulle(ctx, "Joyeux Noël Papa ! 🎁", Math.min(W - 112, teteMaxime.x - 16), teteMaxime.y + 4, lisse((t - ARRIVEE + 0.2) / 0.35), 13);
        if(recu>0)Art.portrait(ctx,Art.remise,W,H,(t-recu)/.35);
        if (recu < 0 && t > ARRIVEE + 1) {
          pilule(ctx, "Donne le paquet de Maxime à Papa", W / 2, H - 46, { taille: 14, alpha: lisse((t - ARRIVEE - 1) / 0.4) });
          // si on hésite : une main glisse du paquet jusqu'à Papa
          if (!colis.tenu && colis.retour === 0 && t > ARRIVEE + 3.5) {
            const u = ((t - ARRIVEE - 3.5) * 0.6) % 1, k = lisse(u / 0.8);
            const hx = colis.x + (cible.x - colis.x) * k, hy = colis.y + (cible.y - colis.y) * k - Math.sin(k * Math.PI) * 44;
            ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,235,190,0.5)"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(colis.x, colis.y); ctx.quadraticCurveTo((colis.x + cible.x) / 2, Math.min(colis.y, cible.y) - 70, cible.x, cible.y); ctx.stroke(); ctx.setLineDash([]);
            ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = "30px serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; window.Atelier.main(ctx, hx + 4, (hy + 4) + 12); ctx.restore();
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
        ctx.drawImage(Art.tableNoel,0,0,W,H);
        ctx.save();ctx.globalAlpha=.22;ctx.fillStyle="#321108";ctx.fillRect(0,0,W,H);ctx.restore();

        const v = ctx.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.5, H * 0.7); v.addColorStop(0, "rgba(255,170,80,0.12)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
        ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
        // la boîte s'efface quand le téléphone passe devant
        const avance = ouvert > 0 ? lisse((t - ouvert - 1.25) / 0.7) : 0;
        ctx.save(); ctx.globalAlpha = 1 - avance; ctx.translate(0, avance * 160);
        const monte = ouvert > 0 ? lisse((t - ouvert - 0.25) / 1.0) : 0;
        if (ouvert > 0) telephoneDePapa(ctx, W / 2, B.y + 60 - monte * 150, 0.8, t, false);
        // --- la boîte en carton ---
        ctx.save();ctx.shadowColor="#220900a6";ctx.shadowOffsetY=16;ctx.shadowBlur=23;
        ctx.fillStyle="#482518";ctx.fillRect(B.x,B.y,B.w,B.h);ctx.restore();
        boiteCarton(ctx,B,ouvert>0?Math.min(1,(t-ouvert)/.96):0);
        // --- le papier cadeau, en bandes ---
        for (const b of bandes) {
          const x0 = B.x + b.i * B.w / NB, x1 = x0 + B.w / NB;
          if (b.arrache > 0 && t - b.arrache > 1.6) continue;
          ctx.save();
          if (b.arrache > 0) {
            const a = t - b.arrache, cx = (x0 + x1) / 2, cy = B.y + B.h / 2;
            const vol=Math.min(1,a/1.04), vent=Math.sin(9*a+b.i);
            ctx.translate(cx+b.vx*vol*.42+8*vent*vol,cy+b.vy*.5*vol+vol*vol*390);
            ctx.rotate(b.vr*vol*.64);
            ctx.transform(1,.2*vent*vol,.16*vent*vol,1-.6*vol,0,0);
            ctx.translate(-cx,-cy);ctx.globalAlpha*=1-lisse((a-.82)/.32);
          }
          bandePapier(ctx, B, x0, x1, b.i, bandes);
          ctx.restore();
        }
        // --- le ruban, le nœud et l'étiquette ---
        if(ruban.lache<0||t-ruban.lache<1.6){
          const age=ruban.lache<0?0:t-ruban.lache, u=Math.min(1,age/.9), v=lisse(u);
          const dir=ruban.x<B.x+B.w/2?-1:1;
          const kx=B.x+B.w/2,ky=B.y-14;
          const bx=kx+dir*111*(1-(1-u)**2),by=ky+(B.h+88)*u*u-175*u*(1-u)-13*Math.sin(Math.PI*lisse((age-.9)/.2));
          ctx.save();ctx.globalAlpha*=1-lisse((age-1.22)/.38);
          const qx=ruban.tenu?ruban.x:kx+39,qy=ruban.tenu?ruban.y:ky+33;
          const soie=(x,y,w,h)=>{
            const g=w<h?ctx.createLinearGradient(x,0,x+w,0):ctx.createLinearGradient(0,y,0,y+h);
            ['#b26824','#faca72','#ffe7a4','#daa04d','#a15c1c'].forEach((col,i)=>g.addColorStop(i/4,col));
            ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
          };
          const libre=lisse(age/.34);
          if(libre<1){ctx.save();ctx.globalAlpha*=1-libre;
            soie(B.x,B.y+B.h*.44,B.w,20);soie(kx-11,B.y-22,22,B.h+22);ctx.restore()}
          if(age>0){
            ctx.save();ctx.globalAlpha*=libre;
            for(const s of [-1,1]){
              const dy=90*(1-v)+15,dx=dir*(-47+s*30);
              ctx.beginPath();ctx.moveTo(bx,by);
              ctx.bezierCurveTo(bx+33*s,by+dy*.72,bx+dx-20*s,by+dy*.35,bx+dx,by+dy+9*s*Math.sin(13*u));
              for(const [w,col] of [[13,'#ad6620'],[10,'#edb552'],[4,'#ffe9a8']]){ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()}
            }ctx.restore()
          }
          ctx.save();ctx.translate(bx,by);ctx.scale(1-.24*v,1-.43*v);
          ctx.rotate(age?dir*(v*.72+.34*Math.sin(7*u)):ruban.tenu?Math.atan2(qy-ky,qx-kx)*.28:Math.sin(t*2)*.028);
          ctx.shadowColor='#46180188';ctx.shadowOffsetY=4;ctx.shadowBlur=4;
          Art.accessoire(ctx,'rubans',1,0,63,134,106);ctx.restore();
          if(ruban.tenu){ctx.strokeStyle='#e7ae56';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(kx+4,ky);ctx.quadraticCurveTo(kx+18,qy+9,qx,qy);ctx.stroke();}

          // étiquette « Pour Papa »
          ctx.save();ctx.translate(B.x+34-18*v,B.y+10+(B.h+37)*u*u-80*u*(1-u));ctx.rotate(-.16-.37*v+.18*Math.sin(u*11));
          ctx.fillStyle = "#f7efdf"; ctx.beginPath(); ctx.roundRect(-34, -18, 92, 44, 7); ctx.fill();
          ctx.strokeStyle = "#c9a46a"; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = "#7a2a20"; ctx.font = "800 14px Sora, DM Sans, system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Pour Papa", 12, -4);
          ctx.fillStyle = "#5b4a3a"; ctx.font = `600 10.5px ${POLICE}`; ctx.fillText("de Maxime ♥", 12, 12);
          ctx.restore();
          if (etape === "ruban" && !ruban.tenu) {
            ctx.strokeStyle = `rgba(255,240,190,${0.5 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(qx, qy, 18 + 3 * Math.sin(t * 4), 0, 7); ctx.stroke();
          }
          ctx.restore();
        }

        ctx.restore();
        // le téléphone passe devant, s'allume et vibre
        if (avance > 0) {
          if (notif < 0 && avance >= 1) { notif = t; changer("telephone", t); Son.jouer("vibre"); setTimeout(() => Son.jouer("notif"), 350); vibrer([40, 60, 40]); }
          const zz = touche > 0 ? lisse((t - touche) / 0.9) : 0;

          telephoneDePapa(ctx,W/2,B.y+60-150+avance*(H*.46-B.y+90),.8+avance*.79+zz*2.4,t,notif>0,notif>0?lisse((t-notif)/.34):0);
        }
        // --- consignes ---
        let consigne = "";
        if (etape === "ruban") consigne = "Tire sur le ruban !";
        else if (etape === "papier" && t > tEtape) consigne = `Déchire le papier ! (${nbArrache}/${NB})`;
        else if (etape === "boite" && t > tEtape && ouvert < 0) consigne = "Ouvre la boîte !";
        else if (etape === "telephone" && touche < 0 && t - notif > 0.8) consigne = "Touche la notification";
        if (consigne && t > 0.8) pilule(ctx, consigne, W / 2, H - 46, { taille: 15, alpha: lisse((t - 0.8) / 0.4) });

        if (etape === "papier" && t > tEtape + 2.5 && nbArrache < 2) {
          const u = (t * 0.9) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = "32px serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
          window.Atelier.main(ctx, B.x + 30 + u * (B.w - 60), (B.y + B.h * 0.3) + 12); ctx.restore();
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
    const libre=bandes[i].arrache>0,dentsD=libre||bandes[i+1]?.arrache>0,dentsG=libre||bandes[i-1]?.arrache>0;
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
    ctx.drawImage(Art.rubans,62,151,511,341,B.x,B.y-23,B.w,B.h+24);
    ctx.fillStyle="#ffc96b33";ctx.fillRect(B.x,B.y-22,B.w,22);

    ctx.restore();
  }

  // La boîte en carton sous le papier ; « ouvre » de 0 à 1 soulève le couvercle
  function boiteCarton(ctx, B, ouvre) {
    const g=ctx.createLinearGradient(B.x,B.y,B.x+B.w,B.y+B.h);
    g.addColorStop(0,"#224460");g.addColorStop(.5,"#152745");g.addColorStop(1,"#081932");
    ctx.fillStyle=g;ctx.fillRect(B.x,B.y,B.w,B.h);
    ctx.strokeStyle="#dcb677";ctx.lineWidth=1;ctx.strokeRect(B.x+9,B.y+10,B.w-18,B.h-20);
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffdf9a";
    ctx.font="800 26px Sora, DM Sans, system-ui";ctx.fillText("Joyeux Noël",B.x+B.w/2,B.y+B.h*.51);
    ctx.font="bold 14px DM Sans,system-ui";ctx.letterSpacing="4px";ctx.fillText("PAPA",B.x+B.w/2,B.y+B.h*.73);ctx.letterSpacing="0px";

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
    ctx.translate(B.x+B.w/2-270*ouvre,B.y-10-490*ouvre+785*ouvre*ouvre);
    ctx.rotate(-ouvre*1.1);ctx.shadowColor="#14091188";ctx.shadowOffsetY=9;ctx.shadowBlur=10;
    ctx.fillStyle="#344e72";ctx.beginPath();ctx.moveTo(-B.w/2-4,10);ctx.lineTo(-B.w/2+14,-12);ctx.lineTo(B.w/2-14,-12);ctx.lineTo(B.w/2+4,10);ctx.fill();
    ctx.fillStyle="#122544";ctx.fillRect(-B.w/2-4,10,B.w+8,26);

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

    ctx.fillStyle = "#121318"; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18 * k); ctx.fill();
    ctx.strokeStyle = "#3a3c44"; ctx.lineWidth = 2 * k; ctx.stroke();
    const sx = -w / 2 + 5 * k, sy = -h / 2 + 5 * k, sw = w - 10 * k, sh = h - 10 * k;
    const ecran = ctx.createLinearGradient(0, sy, 0, sy + sh); ecran.addColorStop(0, "#1c2a6b"); ecran.addColorStop(0.6, "#2d3aa3"); ecran.addColorStop(1, "#6b4b8f");
    ctx.fillStyle = ecran; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 14 * k); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.roundRect(-16 * k, sy + 5 * k, 32 * k, 9 * k, 5 * k); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = `200 ${34 * k}px ${POLICE}`; ctx.fillText("20:24", 0, sy + 62 * k);
    ctx.font = `500 ${8.5 * k}px ${POLICE}`; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fillText("jeudi 24 décembre", 0, sy + 76 * k);
    if(avecNotif){
      ctx.save();ctx.beginPath();ctx.roundRect(sx,sy,sw,sh,14*k);ctx.clip();
      ctx.translate(0,sy+(94-28*(1-tenu))*k);ctx.scale(k,k);ctx.globalAlpha*=tenu;
      ctx.fillStyle="#fffaf4f5";ctx.beginPath();ctx.roundRect(-49,0,98,33,8);ctx.fill();
      Art.accessoire(ctx,"rubans",2,-34,24,20,17);
      ctx.fillStyle="#22182c";ctx.textAlign="left";ctx.font="bold 8.6px DM Sans,system-ui";
      ctx.fillText("Cadeau de Max",-19,14,63);
      ctx.fillStyle="#66586b";ctx.font="7px DM Sans,system-ui";ctx.fillText("Touche pour ouvrir",-19,24,63);
      ctx.restore();
    }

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
if(Art.meubles.naturalWidth)return Art.objet(ctx,6,x,H+37,240,H-y+70);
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
  const canape = new Image(), baskets = new Image(), maison = new Image(), cuir = new Image();
  const horloge = new Image(), fenetre = new Image(), titres = new Image();
  function telephone(zone, images) {
    cuir.src = "illustrations/fin07-cuir.webp";
    horloge.src = "illustrations/fin07-horloge.webp";
    fenetre.src = "illustrations/fin07-fenetre.webp";
    titres.src = "illustrations/fin07-titres.webp";
    maison.src = "illustrations/fin07-carte.webp";
    canape.src = "illustrations/fin07-canape.webp";
    baskets.src = "illustrations/fin07-paire.webp";
    let geo = null, cle = "", feuille = null, fctx = null;
    const GRILLE = 16; let cases = null, grattees = 0, total = 1;
    let precedent = null, revele = -1, premier = -1, dernierSon = 0;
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
      Art.accessoire(fctx,"rubans",2,carte.w/2,carte.h*.32,carte.w*.23,carte.w*.19);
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
        if (revele > 0) return;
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
        ctx.drawImage(Art.tableNoel,0,0,W,H);ctx.fillStyle="#16091794";ctx.fillRect(0,0,W,H);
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
        ctx.fillStyle = "#f2d27a"; ctx.font = `700 12px ${POLICE}`; ctx.letterSpacing = "3px"; ctx.fillText("SUR LES PAS DE JC", S.x + S.w / 2, S.y + S.h * 0.11);
        ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(S.w * 0.085)}px Sora, DM Sans, system-ui`; ctx.fillText("Ton cadeau de Noël", S.x + S.w / 2, S.y + S.h * 0.17);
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
if(premier<0&&t>1.5){const k=(t*.8)%1;ctx.save();ctx.globalAlpha=.9*(1-lisse((k-.75)/.25));ctx.translate(C.x+C.w*(.25+.5*k),C.y+C.h*(.68+.08*Math.sin(k*12)));ctx.fillStyle="#ffffff99";ctx.strokeStyle="#784011";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fillStyle="#784011";ctx.fill();ctx.restore()}
        } else {
          const a = lisse((t - revele - 0.3) / 0.5);
          ctx.save(); ctx.globalAlpha = a;
          ctx.fillStyle = "#f6d77d"; ctx.font = `800 ${Math.round(S.w * 0.11)}px Sora, DM Sans, system-ui`;
          ctx.fillText("Félicitations !", S.x + S.w / 2, bas + 40 - (1 - a) * 10);
          ctx.fillStyle = "#fff"; ctx.font = `700 ${Math.round(S.w * 0.05)}px ${POLICE}`;
          ctx.fillText("Tu as gagné une nouvelle", S.x + S.w / 2, bas + 72);
          ctx.fillText("paire d'Air Max 1 !", S.x + S.w / 2, bas + 94);
          ctx.restore();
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
        const sortie = revele < 0 ? 0 : lisse((t - revele - 4) / 0.45);
        voile(ctx, W, H, Math.max(sortie, 1 - lisse(t / 0.5)), "18,10,8");
        if (sortie >= 1) e.terminer();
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
  // Découpe douce autour du ventre et des mains, préparée une seule fois.
  function ventreJC(image) {
    const couche = document.createElement("canvas");
    const largeur = image.naturalWidth, hauteur = image.naturalHeight;
    couche.width = Math.round(largeur * .38);
    couche.height = Math.round(hauteur * .14);
    const c = couche.getContext("2d");
    c.drawImage(image, -Math.round(largeur * .50), -Math.round(hauteur * .55));
    c.scale(couche.width, couche.height);
    const masque = c.createRadialGradient(.5,.5,.21,.5,.5,.5);
    masque.addColorStop(0, "#000");
    masque.addColorStop(1, "transparent");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = masque;
    c.fillRect(0,0,1,1);
    return couche;
  }

  // Sons propres à la fin, sur le même circuit que le bouton de son du jeu.
  Son.etendre(outils => {
    const { sons, note, souffle, relier, filtre, niveau } = outils;
    // Une inspiration légère, sans hauteur de voix ni vibration artificielle.
    sons.reposJC = () => {
      const t=outils.ac.currentTime;
      const air=outils.bruit(), grave=filtre("highpass",170,.55);
      const doux=filtre("lowpass",1120,.55), g=niveau(0);
      air.connect(grave); grave.connect(doux); doux.connect(g);
      relier(g,{echo:.08,pan:.08});
      g.gain.setValueAtTime(0,t);
      for(const [retard,v] of [[.18,.042],[.46,.096],[.77,.079],[1.12,.016],[1.34,0]]){
        g.gain.linearRampToValueAtTime(v,t+retard);
      }
      air.start(t); air.stop(t+1.36);
    };
    // Une pulsation commune à la comtoise, au montage et à la partition.
    sons.minuitJC = () => {
      souffle(.046,{freq:1800,vol:.055});
      for (const [f,d,v] of [[196,2.1,.10],[392,1.8,.128],[395,1.68,.052],[471,1.23,.032],[589,1.37,.041],[813,.84,.024],[1099,.5,.018]]) {
        note(f,d,{vol:v*.57,attaque:.017,echo:.24});
      }
    };
    sons.finalTic = (fort) => {
      souffle(.047,{freq:fort?3200:2180,q:3,vol:fort?.13:.075});
      note(fort?1360:970,.083,{vol:fort?.022:.012,glisse:-20,echo:.14});
      note(196,.12,{vol:.026,glisse:-12});
    };
    sons.finalPlan = (plan) => {
      const origine = outils.ac.currentTime;
      const hz = outils.N;
      function piano(n,retard,volume) {
        const bus=niveau(1);
        relier(bus,{echo:.42,pan:(n-65)*.012});
        outils.touche(hz(n),origine+retard,2.95,volume,bus,.17);
      }
      function cordes(notes,retard,duree,force) {
        // Trois pupitres légèrement désaccordés. Attaque lente et arche de volume.
        notes.forEach((n,j)=>{
          const grave=j===0, t=origine+retard+j*.032;
          const g=niveau(0);
          const f=filtre("lowpass",grave?385:1180,.55);
          f.connect(g);relier(g,{echo:.34,pan:j%2?.28:-.3});
          const v=force*(grave?1:.54);
          g.gain.setValueAtTime(0,t);
          g.gain.linearRampToValueAtTime(v*.53,t+duree*.18);
          g.gain.linearRampToValueAtTime(v,t+duree*.51);
          g.gain.linearRampToValueAtTime(v*.48,t+duree*.74);
          g.gain.linearRampToValueAtTime(0,t+duree);
          for(const d of [-6,0,7]) {
            const osc=outils.ac.createOscillator();
            osc.type=d?"triangle":"sine";
            osc.frequency.value=hz(n);
            osc.detune.setValueAtTime(d,t);
            osc.detune.linearRampToValueAtTime(d*1.6,t+duree);
            osc.connect(f);osc.start(t);osc.stop(t+duree+.02);
          }
        });
      }
      if(plan===0){
        cordes([38,45,57,64],0,4,.034);
        piano(69,.38,.106); piano(76,1.88,.059);
        piano(62,3.37,.092);cordes([34,53,60,65],2.96,3.93,.031);
        souffle(6.7,{freq:220,vers:480,attaque:2.9,q:.6,vol:.052});
        for(let i=0;i<20;i++) souffle(.055+.05*(i%3),{freq:880+(i*73)%950,vol:.018,retard:.3+i*.319+Math.sin(i*9)*.13,pan:-.4});
      } else {
        // La basse se résout en majeur à mesure qu'on découvre la maison.
        cordes([34,46,53,62,69],0,4.2,.047);
        cordes([36,48,55,64,67],2.6,4.15,.048);
        cordes([41,48,57,60,67],5.42,5.32,.045);
        for(const [n,t,v] of [[53,0,.104],[69,.32,.113],[72,1.82,.094],[67,3.05,.11],[64,3.8,.072],[62,4.55,.064],[65,5.63,.12],[72,5.84,.086],[77,6.12,.069],[81,7.85,.041],[65,10.82,.044],[72,10.88,.022]]) piano(n,t,v);
        souffle(3.2,{freq:130,vers:670,q:.64,vol:.105,attaque:1.75,retard:1.92});
        souffle(5.5,{freq:640,vers:178,q:.75,vol:.058,attaque:1.26,retard:4.15});
        note(82,2.45,{glisse:-9,attaque:.23,retard:4.02,vol:.075});
      }
    };
  });

  // Les bords de la pierre se fondent dans le mur sous la neige.
  let encadrement;
  function pierreEtVolets(){
    const c=document.createElement("canvas");
    c.width=fenetre.naturalWidth;c.height=fenetre.naturalHeight;
    const g=c.getContext("2d");
    g.drawImage(fenetre,0,0);
    g.globalCompositeOperation="destination-in";
    for (const axe of [0,1]) {
      const masque=g.createLinearGradient(0,0,axe?0:c.width,axe?c.height:0);
      masque.addColorStop(0,"transparent");masque.addColorStop(axe?.11:.055,"black");
      masque.addColorStop(axe?.89:.945,"black");masque.addColorStop(1,"transparent");
      g.fillStyle=masque;g.fillRect(0,0,c.width,c.height);
    }
    return c;
  }

  function ouvrirCarreaux(ctx,vitre){
    ctx.beginPath();
    if(vitre.cadre){
      // Intérieur des neuf carreaux, mesuré sur l'image de 480 × 320.
      for(const [x,w] of [[170,43],[217,44],[265,43]]){
        for(const [y,h] of [[81,45],[130,47],[181,46]]){
          const a=vitre.cadre;
          ctx.rect(a.x+a.k*x,a.y+a.k*y,a.k*w,a.k*h);
        }
      }
    }else ctx.rect(vitre.x,vitre.y,vitre.w,vitre.h);
    ctx.clip();
  }

  // La fenêtre sert de raccord entre le fauteuil et la maison.
  // Les coordonnées suivent le cadrage d'origine du paysage (480 x 684).
  function paysage(ctx,W,H,t) {
    const elan=lisse((t-11.28)/4.86);
    const fin=Math.max(W*1.09,H*.556);
    const w=fin*Math.exp((fenetre.naturalWidth?4.38:3.28)*(1-elan))*(1+.045*(1-lisse((t-15)/6)));
    const h=w*maison.naturalHeight/maison.naturalWidth;
    const centre=H*.495+(H*.505-fin*maison.naturalHeight/maison.naturalWidth*.277)*elan;
    const x=(W-w)*.5, y=Math.max(H-h,centre-h*(fenetre.naturalWidth?.729:.723));
    const vitre={x:x+w*.397,y:y+h*.688,w:w*.206,h:h*.071};
    if(y>0){
      ctx.save();
      ctx.translate(x,y+1);ctx.scale(1,-1);
      ctx.drawImage(maison,0,0,w,h);
      ctx.restore();
    }
    ctx.drawImage(maison,x,y,w,h);
    if(fenetre.naturalWidth){
      encadrement ??= pierreEtVolets();
      const k=w*.329/480, cx=W/2, cy=y+h*.729;
      const gauche=cx-239*k, haut=cy-154*k;
      ctx.drawImage(encadrement,gauche,haut,480*k,320*k);
      Object.assign(vitre,{x:cx-69*k,y:cy-73*k,w:138*k,h:146*k,
        cadre:{x:gauche,y:haut,k}});
    }
    if(t>14.1){
      for(let i=0;i<8;i++){
        const p=((t-14.1)*.142+i/8)%1;
        const sx=x+w*(.705+.118*p+.009*Math.sin(i+3*p));
        lueur(ctx,sx,y+h*(.512-.126*p),w*(.016+.039*p),"#92abc9",
          .073*lisse((t-14.1)/2)*Math.sin(Math.PI*p));
      }
    }
    return vitre;
  }

  function neigeDeNuit(ctx,W,H,t) {
    const alpha=lisse((t-12.18)/2.75);
    if(!alpha) return;
    ctx.save();
    // Trois profondeurs de neige, à vitesses différentes. Les flocons
    // les plus proches quittent le cadre pendant le recul.
    for(let i=0;i<145;i++){
      const d=(i*.382)%1, age=t-12;
      const v=(i*.633+age*(.023+.096*d*d))%1;
      const x=((i*.2397+age*.016*d+.021*Math.sin(age*.85+i))%1)*W;
      const y=v*H, r=.37+1.6*d*d;
      ctx.globalAlpha=alpha*(.22+.43*d)*Math.min(1,v*8,(1-v)*10)*(v<.44?.46:.87);
      if(d>.88){
        const neige=ctx.createRadialGradient(x,y,0,x,y,3*r);
        neige.addColorStop(0,"#e4f2ffbb");neige.addColorStop(1,"#c0dcff00");
        ctx.fillStyle=neige;ctx.fillRect(x-3*r,y-3*r,6*r,6*r);
      }else{
        ctx.fillStyle="#e1edff";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
      }
    }
    ctx.restore();
  }

  function titreSurLeCiel(ctx,W,H,t) {
    if(t<14.25) return;
    ctx.save();
    const taille=Math.min(1,H/746);
    ctx.translate(W/2,H*.267);
    ctx.scale(taille,taille);
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.shadowColor="#020711";ctx.shadowBlur=9;
    // Trois lignes vectorisées puis réunies dans une image transparente.
    function ligne(debut,duree,haut,hauteur,y,largeur,texte,police){
      const a=lisse((t-debut)/duree);
      if(!a) return;
      ctx.globalAlpha=a;
      const k=largeur/1440, dy=y+(1-a)*5;
      if(titres.naturalWidth){
        ctx.drawImage(titres,0,haut,1440,hauteur,-largeur/2,dy-hauteur*k/2,largeur,hauteur*k);
      }else{
        ctx.font=police;ctx.fillStyle="#ffe5b6";ctx.fillText(texte,0,dy);
      }
    }
    ligne(14.25,1.9,0,192,-91,299,"SUR LES PAS DE JC","600 13px Sora, sans-serif");
    ligne(14.95,2.35,192,474,-8,326,"FIN","98px Georgia, serif");
    ctx.globalAlpha=lisse((t-16.33)/1.72);
    ctx.fillStyle="#ffdda5";ctx.shadowColor="#f4a54b";ctx.shadowBlur=14;
    ctx.beginPath();ctx.moveTo(0,53);ctx.lineTo(1.7,59);ctx.lineTo(7,61);ctx.lineTo(1.7,62);ctx.lineTo(0,69);ctx.lineTo(-1.7,62);ctx.lineTo(-7,61);ctx.lineTo(-1.7,59);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle="#ebc68c80";
    ctx.fillRect(-57,61,42,.7);ctx.fillRect(15,61,42,.7);
    ctx.shadowColor="#020711";ctx.shadowBlur=7;
    ligne(16.33,1.72,739,346,107,333,"Joyeux Noël Papa !","italic 30px Georgia, serif");
    ctx.restore();
  }

  function lueur(ctx,x,y,r,couleur,intensite){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,couleur);g.addColorStop(1,"rgba(255,157,48,0)");
    ctx.save();ctx.globalCompositeOperation="screen";
    ctx.globalAlpha*=intensite;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
  }

  function detail(ctx,W,H,t,image,cadran){
    const p=cadran?(t-3.32)/3.35:t/3.32;
    const k=Math.max(W/image.naturalWidth,H/image.naturalHeight)*(cadran?1+.075*p:1.26-.22*p);
    const w=k*image.naturalWidth,h=k*image.naturalHeight;
    const x=(W-w)*(cadran?.5:.84-.56*p),y=(H-h)*(cadran?.46:.68);
    ctx.drawImage(image,x,y,w,h);
    const feu=.19+.042*Math.sin(9*t)+.039*Math.cos(17*t);
    if(!cadran){
      lueur(ctx,x+w*.14,y+h*.145,w*.36,"#ff9b23",feu*2);
      lueur(ctx,x+w*(.665+p*.134),y+h*.637,w*.075,"#ffc062",feu);
      return;
    }
    // Balancier derrière la vitre de la comtoise, en rythme avec les tics.
    ctx.save();
    ctx.translate(x,y);ctx.scale(w/960,h/1706);
    ctx.beginPath();ctx.roundRect(291,1366,378,471,71);ctx.clip();
    const fond=ctx.createLinearGradient(0,1366,0,1706);
    fond.addColorStop(0,"#0d0603");fond.addColorStop(1,"#201006");
    ctx.fillStyle=fond;ctx.fillRect(290,1366,380,345);
    ctx.translate(480,854);
    ctx.rotate(.041*Math.cos((t-.35)*Math.PI));
    ctx.translate(-480,-854);
    ctx.beginPath();ctx.rect(455,1350,43,243);
    ctx.moveTo(631,1730);ctx.arc(480,1730,156,0,Math.PI*2);ctx.clip();
    ctx.drawImage(image,0,0,960,1706);
    ctx.restore();
    // Les deux aiguilles se rejoignent sur le XII au coup de cloche.
    const reste=1-lisse((t-3.36)/3);
    ctx.save();
    ctx.translate(x+.5*w,y+374*h/853);ctx.scale(w/480,h/853);
    ctx.shadowColor="#32150380";ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;ctx.shadowBlur=3;
    for(const [longueur,largeur,angle] of [[107,6,.035],[157,3.8,.42]]){
      ctx.save();ctx.rotate(-reste*angle);
      ctx.fillStyle="#241916";ctx.strokeStyle="#775333";ctx.lineWidth=.85;
      ctx.beginPath();ctx.moveTo(0,-longueur);
      for(const cote of [1,-1]){
        if(cote===-1) ctx.moveTo(0,-longueur);
        ctx.lineTo(cote*largeur,-longueur*.78);
        ctx.quadraticCurveTo(cote*largeur*2.35,-longueur*.65,cote*largeur*.59,-longueur*.54);
        ctx.lineTo(cote*largeur,13);ctx.lineTo(0,24);
      }
      ctx.fill();ctx.stroke();
      ctx.shadowBlur=ctx.shadowOffsetX=ctx.shadowOffsetY=0;
      ctx.fillStyle="#d1994b";ctx.beginPath();ctx.arc(0,-longueur*.68,largeur*.55,0,7);ctx.fill();ctx.restore();
    }
    ctx.fillStyle="#37201c";ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();
    ctx.fillStyle="#c79151";ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill();ctx.restore();
    lueur(ctx,x+w*(.13+p*.07),y+h*(.35-.08*p),w*.12,"#ffeab0",feu);
  }

  function salonDeNuit(ctx,W,H,t,image,ventre,vitre){
    const souffle=t-7.5;
    const recul=lisse((t-8.32)/4.15);
    const z=2.48-.13*lisse((t-6.64)/1.7)-1.35*recul;
    const k=W*z/image.naturalWidth,w=image.naturalWidth*k,h=image.naturalHeight*k;
    const x=W-w, y=H*.432-h*.474+(H*.568-W*image.naturalHeight/image.naturalWidth*.526)*recul;
    if(y>0) ctx.drawImage(image,0,0,image.naturalWidth,2,x,0,w,y+1);
    ctx.drawImage(image,x,y,w,h);
    if(ventre){
      const inspiration=lisse(souffle/1.05)*(1-lisse((souffle-1.05)/2.3));
      const a=inspiration+.04*Math.sin(31*souffle)*inspiration;
      ctx.drawImage(ventre,x+(Math.round(image.naturalWidth*.5)-a*2)*k,
        y+(Math.round(image.naturalHeight*.55)-a*6)*k,ventre.width*k,ventre.height*k);
    }
    // Reflets de la cheminée sur le cuir et le profil de JC.
    const lumiere=.092+.027*Math.sin(t*7)+.017*Math.sin(t*11.4)+.01*Math.sin(t*26);
    lueur(ctx,x+w*.45,y+h*.506,w*.26,"#ff9a30",lumiere*2);
    lueur(ctx,x+w*.713,y+h*.483,w*.165,"#ffac57",lumiere);
    for(const [u,v] of [[.036,.255],[.105,.342],[.075,.441],[.156,.496]]){
      lueur(ctx,x+w*u,y+h*v,w*.046,"#ffd577",.37+.24*Math.cos(t*2.7+v*57));
    }
    if(vitre){
      const a=lisse((t-12.15)/1.9);
      ctx.fillStyle="rgba(255,177,70,"+(.12*a)+")";
      ctx.fillRect(0,0,W,H);
    }
  }

  function final(zone, scene) {
    const b=document.createElement("button");
    b.className="suite"; b.textContent="↻ Rejouer";
    b.style.cssText="opacity:0;visibility:hidden;transition:opacity 1s;background:#08121dd9;border:1px solid #e5ba7490;color:#ffedcd;font-size:14px";
    b.disabled=true;
    Son.ambiance("feu",false);
    const sons=[[0,"finalPlan",0]];
    for(let i=0;i<6;i++) sons.push([i+.35,"finalTic",i>=3]);
    sons.push([6.36,"minuitJC"]);
    sons.push([7.5,"reposJC"],[9.18,"finalPlan",1]);
    let ventre=null;
    lancerScene(zone,{
      dessin(ctx,{W,H,t}){
        while(sons.length && t>=sons[0][0]){
          const [,nom,arg]=sons.shift(); Son.jouer(nom,arg);
        }
        if(t>=21.12&&b.disabled){
          b.disabled=false;b.style.visibility="visible";b.style.opacity="1";
        }
        ctx.save();
        const image=canape.naturalWidth?canape:Art.chalet;
        if(t<6.66){
          const cadran=t>=3.32;
          const plan=cadran?horloge:cuir;
          if(plan.naturalWidth) detail(ctx,W,H,t,plan,cadran);
          else ctx.drawImage(image,0,0,W,H);
        } else {
          const dehors=t>=11.28 && maison.naturalWidth;
          const vitre=dehors?paysage(ctx,W,H,t):null;
          {
            if(!ventre && image===canape) ventre=ventreJC(image);
            ctx.save();
            if(vitre){
              ouvrirCarreaux(ctx,vitre);
              // Garder JC dans la fenêtre jusqu'au dernier photogramme.
              const distance=lisse((t-12.1)/1.93);
              ctx.globalAlpha=1-.19*distance;
              const echelle=Math.min(1,vitre.w/W);
              const centre=vitre.y+vitre.h*.5;
              const cible=H-W*image.naturalHeight/image.naturalWidth*.527;
              ctx.translate(W*.5*(1-echelle),distance*(centre-cible*echelle));
              ctx.scale(echelle,echelle);
            }
            salonDeNuit(ctx,W,H,t,image,ventre,vitre);
            ctx.restore();
          }
          if(vitre){
            const flash=lisse((t-12.2)/1.55)*(1-lisse((t-13.75)/2.5));
            lueur(ctx,W/2,vitre.y+vitre.h/2,W*.62,"#ffab40",flash*.29);
            const echo=Math.max(0,t-20);
            const sursaut=echo<.6?Math.sin(echo*5.2)**2:0;
            lueur(ctx,W/2,vitre.y+vitre.h/2,vitre.w*.88,"#ff9933",.08+.02*Math.sin(t*4)+.26*sursaut);
            neigeDeNuit(ctx,W,H,t);
          }else if(t>13){
            ctx.fillStyle="rgba(1,10,20,"+(.86*lisse((t-13)/2))+")";ctx.fillRect(0,0,W,H);
          }
        }
        const vignette=ctx.createRadialGradient(W/2,H*.48,W*.31,W/2,H*.48,H*.65);
        vignette.addColorStop(0,"#00000000");vignette.addColorStop(1,"#010309a0");
        ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
        titreSurLeCiel(ctx,W,H,t);
        voile(ctx,W,H,1-lisse(t/.58),"18,10,8");
        ctx.restore();
      },
    });
    b.onclick = () => { location.hash = ""; typeof ouvrirCour === "function" ? ouvrirCour(scene) : location.reload(); };
    zone.appendChild(b);
  }

  window.Noel = { dehors, salon, deballage, telephone, final, chaussure, paire };
})();
