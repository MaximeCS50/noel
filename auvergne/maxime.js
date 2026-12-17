// =====================================================================
//  MAXIME (Claude) — personnage PROVISOIRE dessiné au code, d'après la fiche
//  de prive/personnages.md (chignon châtain, lunettes rondes noires, moustache
//  et barbe légère, t-shirt noir, sacoche en bandoulière). Aucune photo utilisée.
//  Il sera remplacé par une illustration (Codex/ChatGPT) quand elle existera.
//
//  Maxime.dessiner(ctx, { x, y, h, vue, sens, pas, marche, geste, temps, alpha })
//    x, y   : position des pieds          h : taille à l'écran (du sol au chignon)
//    vue    : "face" | "dos" | "profil"   sens : 1 (regarde à droite) ou -1
//    pas    : avancement de la marche     marche : true pendant qu'il marche
//    geste  : null | "tend" | "porte" | "chut" | "salut"
//  Renvoie { main: {x, y}, tete: {x, y} } en coordonnées écran (pour poser un objet
//  dans ses mains ou une bulle au-dessus de sa tête).
// =====================================================================
(function () {
  const C = {
    peau: "#efc29d", peauO: "#d69a74", peauC: "#fadcc2",
    chev: "#6d4429", chevO: "#4a2b17", chevC: "#9c6b42",
    tee: "#25262b", teeC: "#3f414a", col: "#34363d",
    jean: "#3f5683", jeanO: "#2b3b5e", jeanC: "#53699a",
    basket: "#f6f6f3", semelle: "#d5d5ce", lacet: "#c3c7cf",
    sac: "#4c3528", sacC: "#6a4a37", sangle: "#33241a",
    lunettes: "#141414",
  };
  const PI = Math.PI;
  const ell = (ctx, x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, PI * 2); };
  function trait(ctx, x1, y1, x2, y2, epaisseur, couleur) {
    ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  // Un membre : bord sombre + cœur clair = petit effet de volume
  function membre(ctx, x1, y1, x2, y2, r, fonce, clair) {
    trait(ctx, x1, y1, x2, y2, r * 2, fonce);
    trait(ctx, x1 - r * 0.25, y1, x2 - r * 0.25, y2, r * 1.15, clair);
  }
  function basket(ctx, x, y, sens = 0) {
    ctx.fillStyle = C.semelle; ell(ctx, x + sens * 2, y - 1, 12.5, 4.2); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 12, 0, y);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e3e3dd");
    ctx.fillStyle = g; ell(ctx, x + sens * 2, y - 5, 11.5, 6.5); ctx.fill();
    ctx.strokeStyle = C.lacet; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 4 + sens * 3, y - 9); ctx.lineTo(x + 4 + sens * 3, y - 9); ctx.stroke();
  }

  // ------------------------------------------------------------------
  //  Tête
  // ------------------------------------------------------------------
  function teteFace(ctx, t, geste) {
    // chignon (derrière, dépasse en haut)
    const gc = ctx.createRadialGradient(-4, -208, 2, 0, -203, 14);
    gc.addColorStop(0, C.chevC); gc.addColorStop(1, C.chevO);
    ctx.fillStyle = gc; ell(ctx, 0, -202, 13, 11); ctx.fill();
    ctx.fillStyle = "#2c1a0e"; ctx.fillRect(-7, -193.5, 14, 3);
    // oreilles
    for (const s of [-1, 1]) { ctx.fillStyle = C.peauO; ell(ctx, s * 32, -156, 6, 8.5); ctx.fill(); ctx.fillStyle = C.peau; ell(ctx, s * 31, -156, 3.6, 5.8); ctx.fill(); }
    // visage
    const gv = ctx.createRadialGradient(-10, -172, 4, 0, -158, 40);
    gv.addColorStop(0, C.peauC); gv.addColorStop(0.6, C.peau); gv.addColorStop(1, C.peauO);
    ctx.fillStyle = gv; ell(ctx, 0, -158, 32, 36); ctx.fill();
    // joues
    for (const s of [-1, 1]) {
      const j = ctx.createRadialGradient(s * 20, -146, 0, s * 20, -146, 8);
      j.addColorStop(0, "rgba(232,120,100,0.28)"); j.addColorStop(1, "rgba(232,120,100,0)");
      ctx.fillStyle = j; ctx.fillRect(s * 20 - 8, -154, 16, 16);
    }
    // barbe légère le long de la mâchoire
    ctx.fillStyle = "rgba(104,64,38,0.42)";
    ctx.beginPath(); ctx.moveTo(-32, -156);
    ctx.bezierCurveTo(-30, -131, -16, -121, 0, -121); ctx.bezierCurveTo(16, -121, 30, -131, 32, -156);
    ctx.bezierCurveTo(27, -141, 17, -134, 0, -133); ctx.bezierCurveTo(-17, -134, -27, -141, -32, -156);
    ctx.fill();
    // nez
    ctx.fillStyle = "rgba(196,128,96,0.45)"; ell(ctx, 0, -151, 4.2, 3); ctx.fill();
    ctx.fillStyle = "rgba(255,240,225,0.5)"; ell(ctx, -1.2, -153, 1.6, 1.2); ctx.fill();
    // bouche
    if (geste === "chut") { ctx.fillStyle = "#7a3b2a"; ell(ctx, 0, -137, 2.6, 2.2); ctx.fill(); }
    else {
      ctx.strokeStyle = "#7a3b2a"; ctx.lineWidth = 1.9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-7.5, -139.5); ctx.quadraticCurveTo(0, -133.5, 7.5, -139.5); ctx.stroke();
    }
    // moustache
    ctx.strokeStyle = "rgba(92,56,32,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-9, -143); ctx.quadraticCurveTo(0, -147.5, 9, -143); ctx.stroke();
    // cheveux tirés en arrière
    const gh = ctx.createLinearGradient(-30, -200, 30, -160);
    gh.addColorStop(0, C.chevC); gh.addColorStop(0.55, C.chev); gh.addColorStop(1, C.chevO);
    ctx.fillStyle = gh;
    ctx.beginPath(); ctx.moveTo(-33, -156);
    ctx.bezierCurveTo(-37, -190, -18, -199, 0, -198); ctx.bezierCurveTo(18, -199, 37, -190, 33, -156);
    ctx.bezierCurveTo(29, -169, 15, -178, 0, -179); ctx.bezierCurveTo(-15, -178, -29, -169, -33, -156);
    ctx.fill();
    ctx.strokeStyle = "rgba(160,110,70,0.55)"; ctx.lineWidth = 1;
    for (const dx of [-16, -6, 5, 15]) { ctx.beginPath(); ctx.moveTo(dx * 1.1, -180 + Math.abs(dx) * 0.2); ctx.quadraticCurveTo(dx * 0.8, -192, dx * 0.4, -197); ctx.stroke(); }
    // sourcils
    ctx.strokeStyle = C.chevO; ctx.lineWidth = 2.6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 7, -174); ctx.quadraticCurveTo(s * 13, -177, s * 20, -174); ctx.stroke(); }
    // yeux (clignent de temps en temps)
    const cligne = (t % 4.3) < 0.12;
    for (const s of [-1, 1]) {
      if (cligne) { ctx.strokeStyle = "#2a1a12"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(s * 13 - 3, -163); ctx.lineTo(s * 13 + 3, -163); ctx.stroke(); }
      else { ctx.fillStyle = "#2a1a12"; ell(ctx, s * 13, -163, 2.7, 3.3); ctx.fill(); ctx.fillStyle = "#fff"; ell(ctx, s * 13 - 0.9, -164.4, 0.9, 0.9); ctx.fill(); }
    }
    // lunettes rondes
    ctx.fillStyle = "rgba(220,235,255,0.12)";
    for (const s of [-1, 1]) { ell(ctx, s * 13, -163, 9.6, 9.6); ctx.fill(); }
    ctx.strokeStyle = C.lunettes; ctx.lineWidth = 2.3;
    for (const s of [-1, 1]) { ell(ctx, s * 13, -163, 9.6, 9.6); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-3.6, -164); ctx.quadraticCurveTo(0, -166.5, 3.6, -164); ctx.stroke();
    ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 22.5, -165); ctx.lineTo(s * 31, -162); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 13, -163, 6.5, -2.6, -1.9); ctx.stroke(); }
  }

  function teteDos(ctx) {
    for (const s of [-1, 1]) { ctx.fillStyle = C.peauO; ell(ctx, s * 32, -157, 6, 8.5); ctx.fill(); }
    ctx.fillStyle = C.peauO; ctx.fillRect(-9, -134, 18, 12);
    const gh = ctx.createRadialGradient(-8, -180, 4, 0, -160, 42);
    gh.addColorStop(0, C.chevC); gh.addColorStop(0.5, C.chev); gh.addColorStop(1, C.chevO);
    ctx.fillStyle = gh; ell(ctx, 0, -161, 33, 35); ctx.fill();
    // nuque un peu plus claire (cheveux remontés)
    ctx.fillStyle = "rgba(214,154,116,0.55)"; ell(ctx, 0, -131, 13, 6); ctx.fill();
    // mèches peignées vers le chignon
    ctx.strokeStyle = "rgba(160,110,70,0.5)"; ctx.lineWidth = 1.1;
    for (const dx of [-24, -14, -5, 5, 14, 24]) { ctx.beginPath(); ctx.moveTo(dx, -134 - Math.abs(dx) * 0.5); ctx.quadraticCurveTo(dx * 0.8, -170, dx * 0.15, -192); ctx.stroke(); }
    // chignon bien visible
    const gc = ctx.createRadialGradient(-4, -201, 2, 0, -196, 15);
    gc.addColorStop(0, C.chevC); gc.addColorStop(1, C.chevO);
    ctx.fillStyle = gc; ell(ctx, 0, -195, 14, 12); ctx.fill();
    ctx.fillStyle = "#2c1a0e"; ctx.fillRect(-7, -185, 14, 3.2);
    // branches des lunettes derrière les oreilles
    ctx.strokeStyle = C.lunettes; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 33, -163); ctx.lineTo(s * 30, -152); ctx.stroke(); }
  }

  function teteProfil(ctx, t) {
    // chignon derrière la tête
    const gc = ctx.createRadialGradient(-22, -198, 2, -19, -192, 14);
    gc.addColorStop(0, C.chevC); gc.addColorStop(1, C.chevO);
    ctx.fillStyle = gc; ell(ctx, -19, -193, 12.5, 11); ctx.fill();
    ctx.fillStyle = C.peauO; ctx.fillRect(-8, -132, 15, 12);
    // visage
    const gv = ctx.createRadialGradient(10, -170, 4, 2, -158, 40);
    gv.addColorStop(0, C.peauC); gv.addColorStop(0.6, C.peau); gv.addColorStop(1, C.peauO);
    ctx.fillStyle = gv;
    ctx.beginPath(); ctx.moveTo(-28, -150);
    ctx.bezierCurveTo(-32, -192, 22, -205, 28, -172);
    ctx.quadraticCurveTo(29, -164, 33, -155);                 // nez
    ctx.quadraticCurveTo(34, -151, 29, -150);
    ctx.quadraticCurveTo(29, -143, 28, -137);
    ctx.bezierCurveTo(27, -124, 8, -120, -6, -124);
    ctx.bezierCurveTo(-18, -128, -26, -138, -28, -150);
    ctx.fill();
    // barbe
    ctx.fillStyle = "rgba(104,64,38,0.42)";
    ctx.beginPath(); ctx.moveTo(-6, -150); ctx.bezierCurveTo(-4, -130, 12, -122, 27, -128);
    ctx.lineTo(28, -137); ctx.bezierCurveTo(18, -134, 8, -138, 2, -150); ctx.fill();
    ctx.strokeStyle = "rgba(92,56,32,0.8)"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(22, -143); ctx.lineTo(29, -144); ctx.stroke();
    ctx.strokeStyle = "#7a3b2a"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(21, -138); ctx.quadraticCurveTo(25, -136, 28, -139); ctx.stroke();
    // oreille
    ctx.fillStyle = C.peauO; ell(ctx, -6, -157, 6, 8.5); ctx.fill(); ctx.fillStyle = C.peau; ell(ctx, -5, -157, 3.4, 5.6); ctx.fill();
    // cheveux
    const gh = ctx.createLinearGradient(-20, -200, 20, -160);
    gh.addColorStop(0, C.chevC); gh.addColorStop(1, C.chevO);
    ctx.fillStyle = gh;
    ctx.beginPath(); ctx.moveTo(-29, -148);
    ctx.bezierCurveTo(-34, -192, 18, -206, 27, -176);
    ctx.bezierCurveTo(16, -182, 4, -178, -2, -170);
    ctx.bezierCurveTo(-8, -164, -12, -160, -13, -150);
    ctx.quadraticCurveTo(-20, -140, -29, -148);
    ctx.fill();
    // sourcil, œil, lunettes
    ctx.strokeStyle = C.chevO; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(14, -175); ctx.quadraticCurveTo(19, -177, 25, -174); ctx.stroke();
    const cligne = (t % 4.3) < 0.12;
    if (cligne) { ctx.strokeStyle = "#2a1a12"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(17, -163); ctx.lineTo(22, -163); ctx.stroke(); }
    else { ctx.fillStyle = "#2a1a12"; ell(ctx, 20, -163, 2.2, 3.2); ctx.fill(); }
    ctx.fillStyle = "rgba(220,235,255,0.14)"; ell(ctx, 20, -163, 5.5, 9.4); ctx.fill();
    ctx.strokeStyle = C.lunettes; ctx.lineWidth = 2.2; ell(ctx, 20, -163, 5.5, 9.4); ctx.stroke();
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(15, -166); ctx.lineTo(-4, -162); ctx.stroke();
  }

  // ------------------------------------------------------------------
  //  Corps
  // ------------------------------------------------------------------
  function sacoche(ctx, x, y) {
    const g = ctx.createLinearGradient(x, y, x, y + 18);
    g.addColorStop(0, C.sacC); g.addColorStop(1, C.sac);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, 25, 18, 4); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.roundRect(x, y, 25, 8, [4, 4, 0, 0]); ctx.fill();
    ctx.fillStyle = "#b8a27a"; ctx.fillRect(x + 10.5, y + 6, 4, 4);
  }
  function maillot(ctx, dos) {
    const g = ctx.createLinearGradient(-27, 0, 27, 0);
    g.addColorStop(0, C.teeC); g.addColorStop(0.45, C.tee); g.addColorStop(1, "#1b1c20");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-27, -114);
    ctx.quadraticCurveTo(-24, -123, -11, -124);
    if (dos) ctx.quadraticCurveTo(0, -121, 11, -124); else ctx.quadraticCurveTo(0, -115, 11, -124);
    ctx.quadraticCurveTo(24, -123, 27, -114);
    ctx.lineTo(24, -62); ctx.quadraticCurveTo(0, -57, -24, -62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-11, -124);
    if (dos) ctx.quadraticCurveTo(0, -121, 11, -124); else ctx.quadraticCurveTo(0, -115, 11, -124);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-14, -100); ctx.quadraticCurveTo(-8, -84, -12, -68); ctx.stroke();
  }

  function corpsFace(ctx, o, dos) {
    const ph = (o.pas || 0) * PI, m = o.marche ? 1 : 0;
    const anc = {};
    // jambes (une se lève à chaque pas)
    for (const s of [-1, 1]) {
      const leve = m * Math.max(0, Math.sin(ph + (s > 0 ? PI : 0))) * 7;
      membre(ctx, s * 10, -66, s * 10.5, -10 - leve, 8.5, C.jeanO, C.jean);
      basket(ctx, s * 11, -1 - leve);
    }
    maillot(ctx, dos);
    // sangle et sacoche
    if (dos) { trait(ctx, 21, -121, -19, -67, 3.6, C.sangle); ctx.save(); ctx.beginPath(); ctx.rect(-40, -80, 16, 30); ctx.clip(); sacoche(ctx, -38, -76); ctx.restore(); }
    else { trait(ctx, -21, -121, 19, -67, 3.6, C.sangle); sacoche(ctx, 11, -77); }
    // bras
    const geste = dos ? null : o.geste;
    for (const s of [-1, 1]) {
      const balance = m * Math.sin(ph + (s > 0 ? 0 : PI)) * 4;
      let coude = [s * 31, -93], main = [s * 31, -67 + balance];
      if (geste === "tend") { coude = [s * 28, -90]; main = [s * 13, -96]; }
      if (geste === "porte") { coude = [s * 29, -88]; main = [s * 14, -84]; }
      if (geste === "chut" && s > 0) { coude = [24, -100]; main = [5, -134]; }
      if (geste === "salut" && s > 0) { const v = Math.sin((o.temps || 0) * 9) * 6; coude = [38, -112]; main = [46 + v, -146]; }
      membre(ctx, s * 25, -114, coude[0], coude[1], 8.2, "#1b1c20", C.teeC);
      membre(ctx, coude[0], coude[1], main[0], main[1], 5.6, C.peauO, C.peau);
      ctx.fillStyle = C.peau; ell(ctx, main[0], main[1], 6.4, 6.4); ctx.fill();
      if (geste === "chut" && s > 0) { trait(ctx, main[0], main[1] - 2, main[0] - 1, main[1] - 12, 3.4, C.peau); }
      if (s > 0) anc.droite = main; else anc.gauche = main;
    }
    ctx.fillStyle = C.peauO; ctx.fillRect(-8, -131, 16, 10);
    if (dos) teteDos(ctx); else teteFace(ctx, o.temps || 0, geste);
    anc.main = [(anc.gauche[0] + anc.droite[0]) / 2, (anc.gauche[1] + anc.droite[1]) / 2];
    return anc;
  }

  function corpsProfil(ctx, o) {
    const ph = (o.pas || 0) * PI, m = o.marche ? 1 : 0;
    const jambe = (s, fonce) => {
      const a = m * Math.sin(ph + (s > 0 ? 0 : PI)) * 0.34;
      const genou = [Math.sin(a) * 28, -64 + Math.cos(a) * 28];
      const plie = m * Math.max(0, -Math.sin(ph + (s > 0 ? 0 : PI))) * 0.38;
      const pied = [genou[0] + Math.sin(a - plie) * 28, genou[1] + Math.cos(a - plie) * 28];
      membre(ctx, 0, -64, genou[0], genou[1], 8.5, fonce ? "#22304c" : C.jeanO, fonce ? C.jeanO : C.jean);
      membre(ctx, genou[0], genou[1], pied[0], pied[1] - 4, 8, fonce ? "#22304c" : C.jeanO, fonce ? C.jeanO : C.jean);
      ctx.save(); if (fonce) ctx.filter = "brightness(0.85)"; basket(ctx, pied[0] + 3, pied[1] + 4, 1); ctx.restore();
    };
    const bras = (s, fonce) => {
      const a = -m * Math.sin(ph + (s > 0 ? 0 : PI)) * 0.45;
      const coude = [Math.sin(a) * 25, -114 + Math.cos(a) * 25];
      const main = [coude[0] + Math.sin(a + 0.35) * 24, coude[1] + Math.cos(a + 0.35) * 24];
      membre(ctx, 0, -114, coude[0], coude[1], 8, fonce ? "#141518" : "#1b1c20", fonce ? "#2a2c33" : C.teeC);
      membre(ctx, coude[0], coude[1], main[0], main[1], 5.4, C.peauO, fonce ? C.peauO : C.peau);
      ctx.fillStyle = fonce ? C.peauO : C.peau; ell(ctx, main[0], main[1], 6, 6); ctx.fill();
      return main;
    };
    jambe(-1, true); bras(-1, true);
    jambe(1, false);
    // buste de profil
    const g = ctx.createLinearGradient(-16, 0, 18, 0);
    g.addColorStop(0, "#1b1c20"); g.addColorStop(0.6, C.tee); g.addColorStop(1, C.teeC);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-15, -124, 31, 64, [12, 14, 8, 8]); ctx.fill();
    trait(ctx, -12, -121, 12, -70, 3.4, C.sangle);
    sacoche(ctx, 6, -78);
    const main = bras(1, false);
    teteProfil(ctx, o.temps || 0);
    return { main, droite: main, gauche: main };
  }

  function dessiner(ctx, o) {
    const h = o.h || 140, k = h / 212, sens = o.sens || 1, vue = o.vue || "face";
    const bob = o.marche ? -Math.abs(Math.sin((o.pas || 0) * PI)) * 2.6 : Math.sin((o.temps || 0) * 1.8) * 0.6;
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    if (o.ombre !== false) {
      ctx.fillStyle = "rgba(20,12,30,0.22)"; ell(ctx, o.x, o.y, h * 0.15, h * 0.035); ctx.fill();
    }
    ctx.translate(o.x, o.y); ctx.scale(k * (vue === "profil" ? sens : 1), k); ctx.translate(0, bob);
    const anc = vue === "profil" ? corpsProfil(ctx, o) : corpsFace(ctx, o, vue === "dos");
    ctx.restore();
    const ecran = (p) => ({ x: o.x + p[0] * k * (vue === "profil" ? sens : 1), y: o.y + (p[1] + bob) * k });
    return { main: ecran(anc.main), droite: ecran(anc.droite), gauche: ecran(anc.gauche), tete: { x: o.x, y: o.y - 214 * k } };
  }

  window.Maxime = { dessiner };
})();
