// =====================================================================
//  ROCKY (Claude) — Jack Russell blanc, tache feu sur l'œil et l'oreille,
//  harnais noir. Dessiné au code (pas d'image), vu de profil 3/4.
//
//  Rocky.dessiner(ctx, r) dessine Rocky et renvoie la position de l'anneau du
//  harnais (pour accrocher la laisse). r = {
//    x, y        : position au sol (entre les pattes)
//    z           : hauteur en l'air (saut), 0 par défaut
//    sens        : 1 = regarde à droite, -1 = à gauche
//    pose        : "debout" | "trot" | "course" | "saut" | "assis" | "salut" | "dort"
//    pas         : avancement du cycle de marche (augmente quand il avance)
//    temps       : horloge (secondes) pour la queue, la respiration…
//    echelle     : taille (1 = environ 40 unités de haut)
//    aboie       : 0..1, gueule ouverte
//    joie        : 0..1, vitesse de la queue
//    salto       : 0..1 tour complet ; frisbee : true s'il l'a dans la gueule
//    nage        : true = seule la tête dépasse de l'eau
//    sansOmbre   : true pour ne pas dessiner d'ombre
//  }
// =====================================================================
(function () {
  const BLANC = "#fbfaf7", BLANC_OMBRE = "#d9d6cf", LOIN = "#e3e0da";
  const FEU = "#c77a3a", FEU_FONCE = "#93542a", NOIR = "#1d1e22";

  function dessiner(ctx, r) {
    const t = r.temps || 0, s = r.echelle || 1, sens = r.sens || 1, z = r.z || 0;
    const pose = r.pose || "debout", p = r.pas || 0, joie = r.joie == null ? 0.6 : r.joie;
    const anneau = { x: r.x + sens * s * 2, y: r.y - z - s * 31 };

    ctx.save();
    ctx.translate(r.x, r.y);
    if (!r.sansOmbre && !r.nage) {
      const k = 1 / (1 + z / 60);
      ctx.fillStyle = `rgba(20,25,35,${0.28 * k})`;
      ctx.beginPath(); ctx.ellipse(0, 1, 22 * s * k, 5 * s * k, 0, 0, 7); ctx.fill();
    }
    ctx.translate(0, -z);
    if (r.nage) {
      ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.ellipse(0, 0, 22 * s, 6 * s, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.rect(-60 * s, -80 * s, 120 * s, 80 * s); ctx.clip();
      ctx.translate(0, 16 * s);
    }
    ctx.scale(s * sens, s);
    if (r.salto) { ctx.translate(0, -20); ctx.rotate(-r.salto * Math.PI * 2); ctx.translate(0, 20); }

    if (pose === "dort") { dort(ctx, t); ctx.restore(); return anneau; }
    if (pose === "assis") { assis(ctx, t, joie, r); ctx.restore(); anneau.y = r.y - z - s * 36; anneau.x = r.x + sens * s * 1; return anneau; }

    // --- Posture du corps : tangage (salut, galop) et rebond ---
    let tangage = 0, rebond = 0;
    if (pose === "salut") { tangage = 0.32; rebond = 5; }
    if (pose === "course") { tangage = Math.sin(p) * 0.12; rebond = -Math.abs(Math.sin(p)) * 3; }
    if (pose === "trot") rebond = -Math.abs(Math.sin(p)) * 1.6;
    if (pose === "saut") tangage = -0.18;
    const pivot = { x: -2, y: -21 };
    const corps = (x, y) => {
      const dx = x - pivot.x, dy = y - pivot.y, c = Math.cos(tangage), sn = Math.sin(tangage);
      return { x: pivot.x + dx * c - dy * sn, y: pivot.y + dx * sn + dy * c + rebond };
    };

    // --- Pattes : de l'attache (épaule/hanche) jusqu'au pied ---
    const ampli = pose === "course" ? 0.95 : pose === "trot" ? 0.55 : 0;
    function patte(ax, ay, phase, devant, loin) {
      const a = corps(ax, ay);
      let pied;
      if (pose === "saut") pied = { x: a.x + (devant ? 10 : -10), y: a.y + 11 };
      else if (pose === "salut" && devant) pied = { x: a.x + 9, y: 0 };
      else {
        const ang = Math.sin(p + phase) * ampli;
        const leve = Math.max(0, Math.cos(p + phase)) * (pose === "course" ? 6 : 3) * (ampli ? 1 : 0);
        pied = { x: ax + Math.sin(ang) * 14, y: -leve };
      }
      ctx.strokeStyle = loin ? LOIN : BLANC;
      ctx.lineWidth = 6.2; ctx.lineCap = "round";
      const genou = { x: (a.x + pied.x) / 2 + (devant ? -1.5 : 2), y: (a.y + pied.y) / 2 };
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(genou.x, genou.y, pied.x, pied.y - 1.5); ctx.stroke();
      ctx.fillStyle = loin ? LOIN : BLANC;
      ctx.beginPath(); ctx.ellipse(pied.x + 1.5, pied.y - 1.6, 3.6, 2.2, 0, 0, 7); ctx.fill();
    }
    const galop = pose === "course";
    patte(-16, -17, galop ? 0.6 : 0, false, true);
    patte(9, -17, galop ? 0 : Math.PI, true, true);

    // --- Queue (remue plus vite quand il est content) ---
    const vitesseQueue = 9 + joie * 14, ampliQueue = 0.25 + joie * 0.35;
    // dressée vers le haut et l'arrière, elle balance de part et d'autre
    const q = corps(-20, -26), angle = -2.05 + Math.sin(t * vitesseQueue) * ampliQueue + tangage * 0.8;
    ctx.strokeStyle = BLANC; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(q.x + 1, q.y + 1);
    ctx.quadraticCurveTo(q.x - 3, q.y - 3, q.x + Math.cos(angle) * 12, q.y + Math.sin(angle) * 12);
    ctx.stroke();

    // --- Corps ---
    ctx.save();
    ctx.translate(0, rebond);
    ctx.translate(pivot.x, pivot.y); ctx.rotate(tangage); ctx.translate(-pivot.x, -pivot.y);
    const g = ctx.createLinearGradient(0, -33, 0, -11);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#f4f2ed"); g.addColorStop(1, BLANC_OMBRE);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.bezierCurveTo(-23, -31, -12, -31, 0, -30);
    ctx.bezierCurveTo(9, -30, 15, -32, 18, -25);
    ctx.bezierCurveTo(20, -18, 15, -12, 9, -12);
    ctx.bezierCurveTo(1, -10, -9, -12, -15, -13);
    ctx.bezierCurveTo(-21, -14, -22, -17, -22, -22);
    ctx.fill();
    // petites taches feu sur le dos (comme le vrai Rocky : discrètes)
    ctx.fillStyle = "rgba(199,122,58,0.55)";
    ctx.beginPath(); ctx.ellipse(-13, -27, 4, 2.2, 0.2, 0, 7); ctx.fill();
    // Harnais noir : sangle de poitrail + dos, anneau argenté
    ctx.fillStyle = NOIR;
    ctx.beginPath(); ctx.moveTo(4, -30.5); ctx.lineTo(10.5, -30); ctx.lineTo(15.5, -13.5); ctx.lineTo(9.5, -12.2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(6, -31); ctx.lineTo(6, -27.6); ctx.lineTo(-8, -27); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3b3d44"; ctx.fillRect(5, -29, 1.6, 15);
    ctx.strokeStyle = "#c9ccd3"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(2, -32, 2.2, 0, 7); ctx.stroke();
    ctx.restore();

    // --- Pattes du côté visible ---
    patte(-13, -16, galop ? 0.9 : Math.PI, false, false);
    patte(12, -16, galop ? 0.3 : 0, true, false);

    // --- Tête ---
    const tete = corps(19, -31);
    ctx.save();
    ctx.translate(tete.x, tete.y);
    ctx.rotate(pose === "salut" ? 0.15 : pose === "course" ? 0.12 : Math.sin(t * 1.3) * 0.04);
    teteProfil(ctx, t, r.aboie || 0, pose === "course" ? 1 : 0);
    if (r.frisbee) {
      ctx.fillStyle = "#ff8a2a"; ctx.beginPath(); ctx.ellipse(14, 4, 9, 3.4, -0.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffb36b"; ctx.beginPath(); ctx.ellipse(14, 3.2, 6, 1.8, -0.2, 0, 7); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return anneau;
  }

  // Tête vue de profil, origine à la base du crâne
  function teteProfil(ctx, t, aboie, vent) {
    // oreille du fond (blanche, mouchetée)
    ctx.fillStyle = LOIN;
    ctx.beginPath(); ctx.moveTo(-3, -9); ctx.quadraticCurveTo(-9, -16, -12, -9); ctx.quadraticCurveTo(-8, -6, -4, -5); ctx.fill();
    // crâne
    const g = ctx.createRadialGradient(-1, -7, 2, 0, -3, 13);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e6e3dc");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -3, 9.6, 8.6, 0, 0, 7); ctx.fill();
    // museau + mâchoire (s'ouvre quand il aboie)
    ctx.beginPath(); ctx.ellipse(9, 0.5, 8, 5, 0.08, 0, 7); ctx.fill();
    if (aboie > 0) {
      ctx.fillStyle = "#7a2c2c";
      ctx.beginPath(); ctx.moveTo(6, 3); ctx.lineTo(16, 2 + aboie * 1.5); ctx.lineTo(15, 4 + aboie * 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#efeae2";
      ctx.beginPath(); ctx.ellipse(10, 5 + aboie * 4, 6, 2.4, 0.35 * aboie, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(60,40,40,0.45)"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(8, 4); ctx.quadraticCurveTo(12, 5, 15.5, 3); ctx.stroke();
    }
    // tache feu autour de l'œil et sur le haut de la tête
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -3, 9.6, 8.6, 0, 0, 7); ctx.clip();
    const f = ctx.createRadialGradient(1, -6, 1, 1, -5, 9);
    f.addColorStop(0, FEU); f.addColorStop(1, FEU_FONCE);
    ctx.fillStyle = f;
    ctx.beginPath(); ctx.ellipse(1.5, -7, 8.5, 6.2, 0.25, 0, 7); ctx.fill();
    ctx.restore();
    // œil
    ctx.fillStyle = NOIR; ctx.beginPath(); ctx.ellipse(4.2, -3.6, 1.9, 2.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(4.9, -4.3, 0.7, 0, 7); ctx.fill();
    // truffe
    ctx.fillStyle = NOIR; ctx.beginPath(); ctx.ellipse(16.4, -0.6, 2.7, 2.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.beginPath(); ctx.arc(16.6, -1.6, 0.8, 0, 7); ctx.fill();
    // oreille visible : feu, repliée, qui bat au vent quand il court
    const bat = Math.sin(t * 14) * 0.25 * vent;
    ctx.save(); ctx.translate(-2, -10); ctx.rotate(-0.2 - bat);
    ctx.fillStyle = FEU_FONCE;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-1, -6, -7, -4); ctx.quadraticCurveTo(-5, 1, -3, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Assis : arrière-train au sol, pattes avant droites, tête haute
  function assis(ctx, t, joie, r) {
    // queue qui balaie le sol
    ctx.strokeStyle = BLANC; ctx.lineWidth = 4.2; ctx.lineCap = "round";
    const balaie = Math.sin(t * (8 + joie * 12)) * 5;
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-22, -3, -27, -2 + balaie * 0.3 + balaie); ctx.stroke();
    // patte avant du fond
    ctx.strokeStyle = LOIN; ctx.lineWidth = 6.2;
    ctx.beginPath(); ctx.moveTo(6, -20); ctx.lineTo(6, -1.5); ctx.stroke();
    // corps incliné
    ctx.save(); ctx.translate(-3, -16); ctx.rotate(-0.75);
    const g = ctx.createLinearGradient(0, -12, 0, 10);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, BLANC_OMBRE);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 17, 10.5, 0, 0, 7); ctx.fill();
    ctx.restore();
    // cuisse
    ctx.fillStyle = "#f3f1ec"; ctx.beginPath(); ctx.ellipse(-8, -8, 9, 7.5, -0.2, 0, 7); ctx.fill();
    ctx.fillStyle = BLANC; ctx.beginPath(); ctx.ellipse(-2, -1.5, 6, 2.4, 0, 0, 7); ctx.fill();
    // harnais
    ctx.fillStyle = NOIR;
    ctx.beginPath(); ctx.moveTo(2, -33); ctx.lineTo(8, -32); ctx.lineTo(13, -18); ctx.lineTo(7, -16.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#c9ccd3"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(1, -36, 2.2, 0, 7); ctx.stroke();
    // patte avant visible
    ctx.strokeStyle = BLANC; ctx.lineWidth = 6.2;
    ctx.beginPath(); ctx.moveTo(10, -19); ctx.lineTo(11, -1.5); ctx.stroke();
    ctx.fillStyle = BLANC; ctx.beginPath(); ctx.ellipse(12.5, -1.6, 3.6, 2.2, 0, 0, 7); ctx.fill();
    // tête
    ctx.save(); ctx.translate(10, -38); ctx.rotate(Math.sin(t * 1.7) * 0.06 - 0.05);
    teteProfil(ctx, t, r.aboie || 0, 0);
    ctx.restore();
  }

  // Endormi en boule : respiration lente
  function dort(ctx, t) {
    const souffle = 1 + Math.sin(t * 1.8) * 0.035;
    ctx.save(); ctx.scale(1, souffle);
    const g = ctx.createRadialGradient(-4, -14, 3, 0, -9, 24);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#dcd9d2");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -9, 21, 10.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(199,122,58,0.5)"; ctx.beginPath(); ctx.ellipse(-8, -15, 5, 2.6, 0.2, 0, 7); ctx.fill();
    ctx.restore();
    // queue enroulée devant
    ctx.strokeStyle = "#f1eee8"; ctx.lineWidth = 4.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-19, -6); ctx.quadraticCurveTo(-12, 2, 4, 0); ctx.stroke();
    // tête posée sur les pattes
    ctx.save(); ctx.translate(12, -9); ctx.rotate(0.25);
    ctx.fillStyle = "#f7f5f0"; ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 7, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 2, 6.5, 4.2, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = FEU; ctx.beginPath(); ctx.ellipse(1, -3, 6.5, 4.6, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = FEU_FONCE; ctx.beginPath(); ctx.ellipse(-4, -3, 4, 5, 0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = NOIR; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(3, -1.5, 1.8, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = NOIR; ctx.beginPath(); ctx.ellipse(14, 1.5, 2.2, 1.9, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  window.Rocky = { dessiner };
})();
