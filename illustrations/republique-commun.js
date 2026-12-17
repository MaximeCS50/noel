// =====================================================================
//  CHAPITRE « RÉPUBLIQUE » — outils partagés par les scènes (Claude).
//  Chargé AVANT terrasse.js, cortege.js, estrade.js et republique.js.
//  Décors dessinés au code (ciel, immeubles, monument…), fumées, JC, carton.
//  Tout est rangé dans window.RepCommun.
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, attendre, ombre, POLICE } = window.Atelier;

  // Une bulle de dialogue qui reste entière dans l'écran (texte réduit si la phrase est très longue)
  function bulleDans(ctx, W, txt, x, y, a, taille = 14) {
    ctx.save(); ctx.font = `800 ${taille}px ${POLICE}`; const larg = ctx.measureText(txt).width + 26; ctx.restore();
    const k = larg > W - 16 ? (W - 16) / larg : 1, demi = Math.min(larg, W - 16) / 2 + 4;
    bulle(ctx, txt, limite(x, demi, W - demi), y, a, taille * k);
  }
  const S = (n, ...a) => window.Son && Son.jouer(n, ...a);
  const hasard = (a, b) => a + Math.random() * (b - a);
  function alea(graine) { let s = graine * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  // ------------------------------------------------------------------
  //  Décor de la place (mis en cache : dessiné une seule fois)
  // ------------------------------------------------------------------
  function cache(w, h, dessin) {
    const c = document.createElement("canvas"), k = 2;
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const x = c.getContext("2d"); x.scale(k, k); dessin(x, w, h);
    return c;
  }
  function ciel(c, W, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#86b6dd"); g.addColorStop(0.55, "#efc9a0"); g.addColorStop(1, "#f6dcb6");
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
    c.fillStyle = "rgba(255,255,255,0.55)";
    for (const [x, y, r] of [[60, y0 + 30, 16], [84, y0 + 26, 20], [108, y0 + 32, 14], [280, y0 + 50, 13], [300, y0 + 45, 18], [322, y0 + 52, 12]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }
  function immeubles(c, W, base, hMax, graine = 3) {
    const r = alea(graine);
    let x = -14, i = 0;
    while (x < W + 14) {
      const w = 62 + r() * 44, h = hMax * (0.8 + r() * 0.2), top = base - h, toit = h * 0.2;
      c.fillStyle = ["#efe3c9", "#e8d9bb", "#f3e9d4", "#e3d2b2"][i % 4]; c.fillRect(x, top + toit, w, h - toit);
      c.fillStyle = "rgba(120,90,50,0.08)"; c.fillRect(x + w - 5, top + toit, 5, h - toit);
      c.fillStyle = "#7d8999"; c.beginPath(); c.moveTo(x - 1, top + toit); c.lineTo(x + 7, top + 5); c.lineTo(x + w - 7, top + 5); c.lineTo(x + w + 1, top + toit); c.fill();
      c.fillStyle = "#b9785b"; c.fillRect(x + w * 0.22, top - 5, 7, 11); c.fillRect(x + w * 0.68, top - 3, 6, 9);
      const n = Math.max(2, Math.floor(w / 19)), fw = w / n;
      for (let j = 0; j < n; j++) { c.fillStyle = "#9aa7b8"; c.beginPath(); c.roundRect(x + j * fw + fw * 0.3, top + toit * 0.4, fw * 0.4, toit * 0.48, [3, 3, 0, 0]); c.fill(); }
      const etages = 5, eh = (h - toit) / etages;
      for (let e = 0; e < etages; e++) {
        const y = top + toit + e * eh;
        if (e === 0 || e === 3) { c.fillStyle = "#3b3b40"; c.fillRect(x + 2, y + eh * 0.78, w - 4, 1.6); }
        for (let j = 0; j < n; j++) {
          const fx = x + j * fw + fw * 0.28, fy = y + eh * 0.2;
          if (e === etages - 1 && j % 3 === 1) { c.fillStyle = "#6d3f2d"; c.fillRect(fx - 2, fy, fw * 0.48, eh * 0.8); continue; }
          c.fillStyle = (j + e + i) % 5 === 0 ? "#f6d48a" : "#4f5d70"; c.fillRect(fx, fy, fw * 0.44, eh * 0.58);
          c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(fx, fy, fw * 0.44, 1.5);
        }
      }
      c.fillStyle = "rgba(60,40,30,0.25)"; c.fillRect(x, base - eh * 0.9, w, eh * 0.9);
      x += w; i++;
    }
  }
  // La statue de la République (silhouette simple : marches, piédestal, statue en bronze)
  function monument(c, x, base, h) {
    const u = h / 100;
    c.save(); c.translate(x, base);
    c.fillStyle = "#cbc2ae"; c.fillRect(-34 * u, -6 * u, 68 * u, 6 * u); c.fillRect(-28 * u, -11 * u, 56 * u, 5 * u);
    c.fillStyle = "#576a4c"; c.beginPath(); c.ellipse(-20 * u, -15 * u, 9 * u, 5 * u, 0, 0, 7); c.ellipse(20 * u, -15 * u, 9 * u, 5 * u, 0, 0, 7); c.fill();
    const g = c.createLinearGradient(-14 * u, 0, 14 * u, 0); g.addColorStop(0, "#ddd4c0"); g.addColorStop(1, "#b9af98");
    c.fillStyle = g; c.beginPath(); c.moveTo(-17 * u, -11 * u); c.lineTo(-12 * u, -56 * u); c.lineTo(12 * u, -56 * u); c.lineTo(17 * u, -11 * u); c.fill();
    c.fillStyle = "#64765a"; c.fillRect(-15 * u, -32 * u, 30 * u, 6 * u);
    c.fillStyle = "#cfc6b1"; c.fillRect(-14 * u, -60 * u, 28 * u, 5 * u);
    c.fillStyle = "#5c7253";
    c.beginPath(); c.moveTo(-9 * u, -60 * u); c.lineTo(-5 * u, -84 * u); c.lineTo(5 * u, -84 * u); c.lineTo(9 * u, -60 * u); c.fill();
    c.beginPath(); c.arc(0, -88 * u, 3.6 * u, 0, 7); c.fill();
    c.strokeStyle = "#5c7253"; c.lineWidth = 2.6 * u; c.lineCap = "round";
    c.beginPath(); c.moveTo(3 * u, -82 * u); c.lineTo(8 * u, -99 * u); c.stroke();
    c.fillStyle = "#6f8a62"; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(9 * u + i * 1.6 * u, -100 * u + i * 2.4 * u, 2.4 * u, 1.1 * u, 0.6, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(-3 * u, -80 * u); c.lineTo(-9 * u, -70 * u); c.stroke();
    c.fillStyle = "#4f6347"; c.fillRect(-12 * u, -74 * u, 5 * u, 8 * u);
    c.restore();
  }
  function arbre(c, x, base, h) {
    c.fillStyle = "#6b5a46"; c.fillRect(x - h * 0.03, base - h * 0.45, h * 0.06, h * 0.45);
    for (const [dx, dy, r, col] of [[0, -0.62, 0.3, "#557a3e"], [-0.18, -0.52, 0.22, "#4c7037"], [0.2, -0.5, 0.22, "#5e8545"], [0.02, -0.78, 0.2, "#679050"]]) {
      c.fillStyle = col; c.beginPath(); c.arc(x + dx * h, base + dy * h, r * h, 0, 7); c.fill();
    }
  }
  function fondPlace(W, haut, { horizon, monumentH = 140, monumentX = W / 2, hImmeubles = 150 }) {
    return cache(W, haut, (c) => {
      if(Art.place15.naturalWidth){
        const i=Art.place15,h=haut/.769;
        c.drawImage(i,0,0,W,h);return;
      }
      ciel(c, W, 0, horizon);
      immeubles(c, W, horizon, hImmeubles);
      arbre(c, 24, horizon + 6, 120); arbre(c, W - 20, horizon + 8, 126);
      const sol = c.createLinearGradient(0, horizon, 0, haut);
      sol.addColorStop(0, "#b7ab98"); sol.addColorStop(1, "#8f8577");
      c.fillStyle = sol; c.fillRect(0, horizon, W, haut - horizon);
      monument(c, monumentX, horizon + 4, monumentH);
    });
  }

  // ------------------------------------------------------------------
  //  Une petite foule « lointaine » (figurants vus de face)
  // ------------------------------------------------------------------
  function creerFoule(n, graine, { x0 = 0, x1 = 390, y0, y1, h0, h1, drapeaux = 0.18 }) {
    const r = alea(graine), liste = [];
    for (let i = 0; i < n; i++) {
      const k = r(), f = Figurant.creer(graine * 100 + i, { rouge: r() < 0.85 });
      liste.push({ f, x: x0 + r() * (x1 - x0), y: y0 + k * (y1 - y0), h: h0 + k * (h1 - h0), drapeau: r() < drapeaux, seuil: 0.15 + r() * 0.55, ph: r() * 6 });
    }
    return liste.sort((a, b) => a.y - b.y);
  }

  // Petites fumées (fumigènes rouges, gaz lacrymogène blanc)
  // Une bouffée de fumée douce (image préparée une fois par couleur)
  const BOUFFEES = {};
  function bouffee(couleur) {
    if (BOUFFEES[couleur]) return BOUFFEES[couleur];
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${couleur},1)`); g.addColorStop(0.45, `rgba(${couleur},0.55)`); g.addColorStop(1, `rgba(${couleur},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    if(Art.objets15.naturalWidth){
      x.clearRect(0,0,64,64);Planche.objet(x,8,1,1,62,62);
      x.globalCompositeOperation="source-in";x.fillStyle="rgb("+couleur+")";x.fillRect(0,0,64,64);
      x.globalCompositeOperation="destination-in";x.fillStyle=g;x.fillRect(0,0,64,64);
    }
    return (BOUFFEES[couleur] = c);
  }
  function creerFumees() {
    const liste = [];
    return {
      ajouter(x, y, { couleur = "230,60,50", vx = 0, vy = -18, taille = 14, vie = 3.2, grossit = 10 } = {}) { if (liste.length < 260) liste.push({ x, y, vx: vx + hasard(-8, 8), vy, r: taille, t: 0, vie, couleur, grossit }); },
      maj(dt) { for (const p of liste) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * (p.grossit ?? 10); } for (let i = liste.length - 1; i >= 0; i--) if (liste[i].t > liste[i].vie) liste.splice(i, 1); },
      dessiner(ctx) { ctx.save(); for (const p of liste) { ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, p.t / p.vie)) * 0.55; ctx.drawImage(bouffee(p.couleur), p.x - p.r * 1.4, p.y - p.r * 1.4, p.r * 2.8, p.r * 2.8); } ctx.restore(); },
      get nombre() { return liste.length; },
    };
  }
  function flamme(ctx, x, y, h, t) {
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.28, f = Math.sin(t * 13 + i * 2) * 0.12 + 1;
      ctx.fillStyle = ["#ff7a1a", "#ffb02e", "#fff1a8"][i];
      ctx.beginPath(); ctx.moveTo(x - h * 0.32 * k, y);
      ctx.quadraticCurveTo(x - h * 0.3 * k, y - h * 0.6 * k * f, x + Math.sin(t * 9 + i) * h * 0.08, y - h * k * f);
      ctx.quadraticCurveTo(x + h * 0.3 * k, y - h * 0.6 * k * f, x + h * 0.32 * k, y); ctx.fill();
    }
  }
  function brasero(ctx, x, y, h, t, feu) {
    if(feu>.1&&Art.objets15.naturalWidth){
      const size=h*(1.38+.09*Math.sin(16*t));ctx.save();
      ctx.shadowColor='#ff6a17';ctx.shadowBlur=14*feu;
      Planche.objet(ctx,7,x-h*.35,y-size,h*.7,size);ctx.restore();return
    }
    ctx.fillStyle = "#3b3f46"; ctx.beginPath(); ctx.roundRect(x - h * 0.3, y - h * 0.62, h * 0.6, h * 0.62, 4); ctx.fill();
    ctx.fillStyle = "#555b65"; ctx.fillRect(x - h * 0.3, y - h * 0.48, h * 0.6, 3); ctx.fillRect(x - h * 0.3, y - h * 0.2, h * 0.6, 3);
    if (feu > 0) flamme(ctx, x, y - h * 0.6, h * 0.9 * feu, t);
  }

  // JC debout (image de Codex) avec quelques effets : rougeur, vapeur, petit verre
  function jcFace(ctx, x, y, h, { angle = 0, rouge = 0, vapeur = 0, t = 0, pas = null, alpha = 1 } = {}) {
    Art.papa(ctx, x, y, h, pas, false, alpha, angle);
    if (alpha < 1) return { tete: { x, y: y - 0.775 * h } };
    const tx = x - 0.013 * h + Math.sin(angle) * 0.77 * h, ty = y - 0.775 * h * Math.cos(angle);
    if (rouge > 0) {
      const g = ctx.createRadialGradient(tx, ty + h * 0.03, 0, tx, ty + h * 0.03, h * 0.12);
      g.addColorStop(0, `rgba(235,45,35,${0.42 * rouge})`); g.addColorStop(1, "rgba(235,45,35,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty + h * 0.03, h * 0.12, 0, 7); ctx.fill();
    }
    if (vapeur > 0) {
      for (let i = 0; i < 6; i++) {
        const k = ((t * 1.4 + i / 6) % 1), cote = i % 2 ? 1 : -1;
        ctx.fillStyle = `rgba(255,255,255,${0.8 * vapeur * (1 - k)})`;
        ctx.beginPath(); ctx.arc(tx + cote * (h * 0.13 + k * h * 0.12), ty - h * 0.02 - k * h * 0.22, h * (0.025 + k * 0.04), 0, 7); ctx.fill();
      }
    }
    return { tete: { x: tx, y: ty } };
  }
  function jcDos(ctx, x, y, h, { angle = 0, pas = null } = {}) { Art.papa(ctx, x, y, h, pas, true, 1, angle); }

  // Un petit mégaphone (dessiné)
  function megaphone(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25);
    ctx.fillStyle = "#ffd23a"; ctx.strokeStyle = "#3a2600"; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.28); ctx.lineTo(s * 0.55, -s * 0.75); ctx.lineTo(s * 0.55, s * 0.75); ctx.lineTo(-s * 0.7, s * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c4211c"; ctx.beginPath(); ctx.roundRect(-s * 0.95, -s * 0.3, s * 0.32, s * 0.6, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a2600"; ctx.beginPath(); ctx.roundRect(-s * 0.55, s * 0.25, s * 0.2, s * 0.55, 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
    for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(s * 0.6, 0, s * 0.35 * i, -0.6, 0.6); ctx.stroke(); }
    ctx.restore();
  }

  // ==================================================================
  //  Transition : « Quelques jours plus tard… »
  // ==================================================================
  function carton(zone, lignes, duree = 3.4) {
    return lancerScene(zone, {
      appui(p, e) { if (e.t > 1) e.t = Math.max(e.t, duree - 0.6); },
      dessin(ctx, e) {
        const { W, H, t } = e;
        ctx.fillStyle = "#0b0d14"; ctx.fillRect(0, 0, W, H);
        if(Art.station15.naturalWidth){
          const zoom=H*(1.08+Math.min(t,4)*.03);
          ctx.drawImage(Art.station15,W/2-zoom*.43,(H-zoom)/2,zoom,zoom);
          const ombre=ctx.createLinearGradient(0,0,0,H);
          ombre.addColorStop(0,'#100d1855');ombre.addColorStop(.52,'#080c19eb');ombre.addColorStop(1,'#0e0716a1');
          ctx.fillStyle=ombre;ctx.fillRect(0,0,W,H);
        }
        // Style C (Claude) : première ligne en étiquette beurre, les suivantes en grand titre Sora
        lignes.forEach((l, i) => {
          const a = lisse((t - 0.3 - i * 0.7) / 0.5) * (1 - lisse((t - duree + 0.5) / 0.5));
          if (a <= 0.01) return;
          ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          const y = H * 0.42 + (i === 0 ? -6 : i * 36) + (1 - a) * 8;
          if (i === 0) {
            ctx.font = `700 12px Sora, ${POLICE}`; ctx.letterSpacing = "1.5px";
            const w = ctx.measureText(l.toUpperCase()).width + 22;
            ctx.translate(W / 2, y); ctx.rotate(-0.04);
            ctx.fillStyle = "#d9aa3e"; ctx.beginPath(); ctx.roundRect(-w / 2, -13, w, 26, 8); ctx.fill();
            ctx.fillStyle = "#f5cd6a"; ctx.beginPath(); ctx.roundRect(-w / 2, -16, w, 26, 8); ctx.fill();
            ctx.fillStyle = "#181a33"; ctx.fillText(l.toUpperCase(), 0, -2);
          } else {
            ctx.font = `800 27px Sora, ${POLICE}`; ctx.letterSpacing = "-0.5px"; ctx.fillStyle = i === lignes.length - 1 ? "#f5cd6a" : "#fff";
            ctx.fillText(l, W / 2, y);
          }
          ctx.restore();
        });
        if (t > duree) e.terminer();
      },
    });
  }


  window.RepCommun = { bulleDans, S, hasard, alea, cache, ciel, immeubles, monument, arbre, fondPlace, creerFoule, bouffee, creerFumees, flamme, brasero, jcFace, jcDos, megaphone, carton };
  // Les éléments de décor restent aussi visibles sous window.Republique (comme avant)
  window.Republique = Object.assign(window.Republique || {}, { carton, monument, immeubles, fondPlace, jcFace, jcDos });
})();
