// =====================================================================
//  LA SUITE DU VOYAGE (Claude) — après la maternité
//   Métro Montfermeil → Porte d'Orléans → l'appartement du 14e où Rocky attend
//   (paris.js) → balade jusqu'au parc Montsouris → frisbee (ci-dessous) → retour,
//   la sieste → réveil en Auvergne sous la neige, la cheminée, le cadeau gratté
//   sur le téléphone (noel.js).
//  Ce fichier contient aussi la « boîte à outils » commune : window.Atelier.
//  Tout est enfermé dans une fonction pour ne pas gêner jeu.js.
// =====================================================================
(function () {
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

  // Charge une image si une adresse est donnée, sinon renvoie null
  function chargerImage(src) {
    if (!src) return Promise.resolve(null);
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => ok(null);
      img.src = src;
    });
  }

  const lisse = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const limite = (v, a, b) => Math.max(a, Math.min(b, v));
  const charger = (nom) => { const i = new Image(); i.src = "auvergne/" + nom; return i; };
  const POLICE = '"DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  // -------------------------------------------------------------------
  //  Pilule de texte (consignes) et bulle de dialogue
  // -------------------------------------------------------------------
  // Style C « Le Parcours » (Claude, 15/12) : polices Sora + DM Sans, couleurs bleu roi, corail, beurre
  const BC = { encre: "#181a33", corail: "#f06f56", corail2: "#c9503a", beurre: "#f5cd6a", beurre2: "#d9aa3e", creme3: "#d6cbb6" };
  const TITRE = '"Sora", ' + POLICE, TEXTE = '"DM Sans", ' + POLICE;
  const DOIGT = new Path2D("M11 18V6.5a2.5 2.5 0 0 1 5 0V15m0-1.5a2.5 2.5 0 0 1 5 0V16m0-1a2.5 2.5 0 0 1 5 0v6.5C26 28 22 32 16.5 32h-1c-3.6 0-6.2-1.7-7.8-4.6L4.3 21a2.3 2.3 0 0 1 3.9-2.4L11 22");
  if (document.fonts) ["700 16px Sora", "800 16px Sora", "700 16px 'DM Sans'"].forEach(f => document.fonts.load(f).catch(() => {}));
  const GESTES = /^(garde|tape|glisse|pousse|tire|lâche|touche|donne|guide|passe|avance|gratte|appuie)/i;
  // Le genre du message décide de sa forme : aucun appel des chapitres n'a besoin de changer
  function genre(texte, fond) {
    if (fond && /rgba?\(\s*(1?\d|2\d),/.test(fond)) return "nuit";
    const lettres = texte.replace(/[^A-Za-zÀ-ÿ]/g, "");
    if (lettres.length > 2 && lettres === lettres.toUpperCase()) return "cri";
    if (texte.length <= 14 && /!$/.test(texte)) return "cri";
    if (/^(trop vite|feu rouge|les crs)/i.test(texte)) return "alerte";
    if (GESTES.test(texte)) return "geste";
    return "info";
  }
  const rond = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  // Consigne : carte blanche (doigt corail pour un geste), alerte corail, cri en autocollant, nuit sombre
  function pilule(ctx, texte, x, y, { taille = 16, alpha = 1, fond, couleur, pouls = 0 } = {}) {
    if (alpha <= 0.01) return;
    const g = genre(texte, fond);
    ctx.save(); ctx.globalAlpha *= Math.min(1, alpha);
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    // pouls : la bulle « respire » en grossissant, sans changer la taille du texte (donc sans changer de ligne)
    const pop = (0.94 + 0.06 * Math.min(1, alpha)) * (1 + pouls);
    ctx.translate(x, y); ctx.scale(pop, pop);
    if (g === "cri") {
      ctx.font = `800 ${taille * 1.15}px ${TITRE}`;
      const w = ctx.measureText(texte).width + taille * 1.6, h = taille * 2.3;
      ctx.rotate(-0.05);
      ctx.fillStyle = BC.beurre2; rond(ctx, -w / 2, -h / 2 + 4, w, h, 12); ctx.fill();
      ctx.fillStyle = BC.beurre; rond(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill();
      ctx.fillStyle = BC.encre; ctx.textAlign = "center"; ctx.fillText(texte, 0, 1);
      ctx.restore(); return;
    }
    const icone = g === "geste" || g === "alerte", t = taille * 0.95;
    ctx.font = `700 ${t}px ${TEXTE}`;
    const pad = taille * 0.95, ic = icone ? taille * 2 : 0;
    const ecran = (ctx.canvas.clientWidth || 360) - 28;
    const place = Math.min(300, ecran) - pad * 2 - (icone ? ic + taille * 0.55 : 0);
    let lignes = [texte];
    if (ctx.measureText(texte).width > place) {          // trop long : deux lignes équilibrées
      const mots = texte.split(" "); let mieux = null;
      for (let i = 1; i < mots.length; i++) {
        const a = mots.slice(0, i).join(" "), b = mots.slice(i).join(" ");
        const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
        if (!mieux || m < mieux.m) mieux = { a, b, m };
      }
      if (mieux) lignes = [mieux.a, mieux.b];
    }
    const tw = Math.max(...lignes.map(l => ctx.measureText(l).width)), interligne = t * 1.25;
    const h = taille * 2.6 + (lignes.length - 1) * interligne, w = tw + pad * 2 + (icone ? ic + taille * 0.55 : 0);
    const sombre = g === "nuit", alerte = g === "alerte";
    ctx.shadowColor = "rgba(24,26,51,.22)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = sombre ? "rgba(0,0,0,.35)" : alerte ? BC.corail2 : BC.creme3; rond(ctx, -w / 2, -h / 2 + 5, w, h, 16); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = sombre ? "rgba(24,26,51,.9)" : alerte ? BC.corail : "#fff"; rond(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
    let tx = -w / 2 + pad;
    if (icone) {
      const ix = -w / 2 + taille * 0.42, iy = -ic / 2;
      ctx.fillStyle = alerte ? "#fff" : BC.corail; rond(ctx, ix, iy, ic, ic, 11); ctx.fill();
      ctx.save(); ctx.translate(ix + ic * 0.17, iy + ic * 0.12); ctx.scale(ic / 46, ic / 46);
      if (alerte) { ctx.font = `800 26px ${TITRE}`; ctx.fillStyle = BC.corail; ctx.textAlign = "center"; ctx.fillText("!", 15, 18); }
      else if (window.Guide?.poses?.naturalWidth) Guide.doigt(ctx,12,-2,37,{appuye:1});
      else { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(DOIGT); }
      ctx.restore();
      tx = ix + ic + taille * 0.6;
    }
    ctx.fillStyle = sombre ? (couleur || "#fff") : alerte ? "#fff" : BC.encre;
    ctx.font = `700 ${t}px ${TEXTE}`;
    lignes.forEach((l, i) => ctx.fillText(l, tx, 1 + (i - (lignes.length - 1) / 2) * interligne));
    ctx.restore();
  }

  // Encadré de fin de manche (style C) : carte blanche, ombre pleine, titre Sora, sous-titre corail
  function carte(ctx, titre, sous, cx, cy, alpha = 1, largeur = 280, tailleSous = 16) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, alpha);
    const k = 0.92 + 0.08 * Math.min(1, alpha); ctx.translate(cx, cy); ctx.scale(k, k);
    const h = sous ? 96 : 64, x = -largeur / 2, y = -h / 2;
    ctx.shadowColor = "rgba(24,26,51,.25)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fillStyle = BC.creme3; rond(ctx, x, y + 6, largeur, h, 20); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "#fff"; rond(ctx, x, y, largeur, h, 20); ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = BC.encre; ctx.font = `800 19px ${TITRE}`; ctx.fillText(titre, 0, sous ? -14 : 1, largeur - 28);
    if (sous) { ctx.fillStyle = BC.corail2; ctx.font = `700 ${tailleSous}px ${TEXTE}`; ctx.fillText(sous, 0, 18, largeur - 28); }
    ctx.restore();
  }

  // La pointe de l'index suit le geste. Pastille de secours pendant le chargement.
  function main(ctx, x, y, r = 22) {
    if (window.Guide?.poses?.naturalWidth) return Guide.doigt(ctx,x,y-12,2.5*r);
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = BC.corail2; ctx.beginPath(); ctx.arc(0, 4, r, 0, 7); ctx.fill();
    ctx.fillStyle = BC.corail; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.scale(r / 22, r / 22); ctx.translate(-15, -17);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(DOIGT);
    ctx.restore();
  }

  // Bulle de dialogue « Pastille » : blanche, un peu penchée, ombre pleine, pointe courbe vers la bouche
  function bulle(ctx, texte, x, y, alpha = 1, taille = 15) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, alpha);
    ctx.font = `700 ${taille}px ${TITRE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const w = ctx.measureText(texte).width + taille * 2, h = taille * 2.5, by = y - h - 14;
    const k = 0.86 + 0.14 * Math.min(1, alpha);
    ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
    const ecran = ctx.canvas.clientWidth || 360;
    const cx = Math.max(w / 2 + 6, Math.min(x + Math.min(w * 0.22, 26), ecran - w / 2 - 6));
    const tout = () => {
      ctx.beginPath(); ctx.roundRect(cx - w / 2, by, w, h, h / 2.2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 12, by + h - 2);
      ctx.quadraticCurveTo(x - 6, by + h + 8, x - 3, y); ctx.quadraticCurveTo(x + 4, by + h + 6, x + 8, by + h - 2); ctx.closePath(); ctx.fill();
    };
    ctx.rotate(-0.025);
    ctx.save(); ctx.translate(0, 5); ctx.fillStyle = BC.creme3; tout(); ctx.restore();
    ctx.fillStyle = "#fff"; tout();
    ctx.fillStyle = BC.encre; ctx.fillText(texte, cx, by + h / 2 + 1);
    ctx.restore();
  }

  // -------------------------------------------------------------------
  //  Personnage dessiné depuis une planche d'images (4 poses côte à côte)
  //  pieds en (x, y), hauteur h
  // -------------------------------------------------------------------
  function personnage(ctx, img, pose, x, y, h, { miroir = false, alpha = 1, ligne = 0, lignes = 1, poses = 4, pieds = 0.015, penche = 0 } = {}) {
    if (!img || !img.naturalWidth || alpha <= 0) return;
    const w = img.width / poses, b = img.height / lignes, l = h * w / b;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
    if (penche) ctx.rotate(penche);
    if (miroir) ctx.scale(-1, 1);
    ctx.drawImage(img, w * pose, b * ligne, w, b, -l / 2, -h + h * pieds, l, h);
    ctx.restore();
  }
  // Ombre douce au sol
  function ombre(ctx, x, y, rx, ry, a = 0.3) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(15,18,30,${a})`); g.addColorStop(0.6, `rgba(15,18,30,${a * 0.6})`); g.addColorStop(1, "rgba(15,18,30,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill();
    ctx.restore();
  }
  function voile(ctx, W, H, a, couleur = "9,10,16") {
    if (a <= 0.003) return;
    ctx.fillStyle = `rgba(${couleur},${Math.min(1, a)})`; ctx.fillRect(-5, -5, W + 10, H + 10);
  }

  // -------------------------------------------------------------------
  //  Une scène : un canevas, une boucle d'animation, les gestes du doigt.
  //  def = { largeur, dessin(ctx, etat, dt), appui(p, etat), glisse(p, etat), leve(p, etat) }
  //  etat.terminer(valeur) termine la scène (la promesse renvoie la valeur).
  // -------------------------------------------------------------------
  function lancerScene(zone, def) {
    const W = def.largeur || 390;
    const ecran = creerCanevas(zone);
    const c = ecran.canvas, ctx = ecran.ctx;
    const etat = { t: 0, W, H: 844, k: 1, fini: false, doigt: null };
    return new Promise((resolve) => {
      const pos = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / etat.k, y: (e.clientY - r.top) / etat.k, id: e.pointerId }; };
      c.addEventListener("pointerdown", (e) => {
        if (etat.fini || etat.doigt !== null) return;
        try { c.setPointerCapture(e.pointerId); } catch (_) { /* sans gravité */ }
        etat.doigt = e.pointerId;
        const p = pos(e); etat.dernier = p;
        def.appui && def.appui(p, etat);
      });
      c.addEventListener("pointermove", (e) => {
        if (etat.fini || e.pointerId !== etat.doigt) return;
        const p = pos(e); etat.dernier = p;
        def.glisse && def.glisse(p, etat);
      });
      const lever = (e) => {
        if (e.pointerId !== etat.doigt) return;
        etat.doigt = null;
        if (!etat.fini && def.leve) def.leve(pos(e), etat);
      };
      c.addEventListener("pointerup", lever); c.addEventListener("pointercancel", lever);
      etat.terminer = (v) => { if (etat.fini) return; etat.fini = true; c.remove(); resolve(v); };
      let avant = performance.now();
      function boucle(m) {
        if (etat.fini) return;
        // Sécurité : si la scène a été retirée de la page, on arrête de l'animer (pas de calcul pour rien)
        if (!c.isConnected) { etat.fini = true; return; }
        const dt = Math.min((m - avant) / 1000, 0.05); avant = m;
        const r = zone.getBoundingClientRect();
        // Zone invisible (taille nulle) : on attend, sans dessiner ni avancer le temps
        if (r.width < 2 || r.height < 2) { requestAnimationFrame(boucle); return; }
        etat.t += dt;
        if (Math.abs(r.width - ecran.largeur) > 1 || Math.abs(r.height - ecran.hauteur) > 1) ecran.ajuster();
        etat.k = ecran.largeur / W; etat.H = ecran.hauteur / etat.k;
        const dpr = c.width / Math.max(1, ecran.largeur);
        ctx.setTransform(dpr * etat.k, 0, 0, dpr * etat.k, 0, 0);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        try { def.dessin(ctx, etat, dt); } catch (err) { console.error(err); }
        requestAnimationFrame(boucle);
      }
      requestAnimationFrame(boucle);
    });
  }

  // Titre de lieu, même style que « Un été en Auvergne » au début du jeu
  function entete(zone, petit, grand, duree = 4300) {
    const el = document.createElement("header");
    el.className = "entete";
    el.innerHTML = `<small>${petit}</small><h1>${grand}</h1>`;
    el.style.animationDuration = duree + "ms";
    if (window.Son) setTimeout(() => Son.jouer("titre"), 250);
    zone.appendChild(el);
    setTimeout(() => el.remove(), duree + 200);
  }

  // Flocons de neige sur deux profondeurs, poussés par un petit vent
  function creerNeige(n = 90) {
    const flocons = Array.from({ length: n }, () => ({ x: Math.random() * 420, y: Math.random() * 900, p: Math.random(), ph: Math.random() * 7 }));
    return {
      maj(dt, W, H, vent = 12) {
        for (const f of flocons) {
          const v = 22 + f.p * 48;
          f.y += v * dt; f.x += (vent * (0.4 + f.p) + Math.sin(f.ph += dt * (1 + f.p)) * 14) * dt;
          if (f.y > H + 6) { f.y = -6; f.x = Math.random() * (W + 40) - 20; }
          if (f.x > W + 8) f.x = -8; if (f.x < -8) f.x = W + 8;
        }
      },
      dessiner(ctx, alpha = 1) {
        ctx.save();
        for (const f of flocons) {
          ctx.globalAlpha = alpha * (0.45 + f.p * 0.5);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(f.x, f.y, 0.9 + f.p * 2.3, 0, 7); ctx.fill();
        }
        ctx.restore();
      },
    };
  }

  // -------------------------------------------------------------------
  //  Métro : même rame et même tunnel que le premier trajet.
  //  On garde le doigt posé pour avancer. Avec descente, JC et Nénette
  //  descendent de la rame et partent vers la sortie.
  // -------------------------------------------------------------------
  function metroVers(zone, images, depuis, vers, { descente = false, sortie = "Sortie →", phrase = "" } = {}) {
    let distance = 0, vitesse = 0, arret = 0, attente = 0, tenu = false, porte = false, parti = false, freine = false;
    const couple = [
      {img:images.jc,dx:43,retard:0,pas:0,haut:1.05},
      {img:images.nenette,dx:-43,retard:.26,pas:1.3,haut:1},
    ];
    // Sons : sonnerie et fermeture des portes au départ, puis la rame (sa vitesse règle le bruit)
    Son.musique(null); Son.ambiance("station", false); Son.ambiance("metro", true, 1, { vitesse: 0 });
    Son.jouer("buzzer"); setTimeout(() => Son.jouer("fermeture"), 1250);
    return lancerScene(zone, {
      appui: () => { tenu = true; },
      leve: () => { tenu = false; },
      dessin(ctx, e, dt) {
        const { W, H } = e;
        attente += dt;
        const reste = 45 - distance;
        if (reste > 0) {
          const plafond = Math.sqrt(7 * reste), cible = tenu ? 15 : 0;
          const suivant = Math.min(plafond, Math.max(vitesse - 1.6 * dt, Math.min(cible, vitesse + 4.5 * dt)));
          distance = Math.min(45, distance + (vitesse + suivant) * dt / 2); vitesse = suivant;
          if (45 - distance < 0.003) distance = 45;
          Son.regler("metro", { vitesse: vitesse / 15 });
          if (!parti && vitesse > 1) { parti = true; Son.jouer("departRame"); }
          if (!freine && reste < 5 && vitesse > 2.5) { freine = true; Son.jouer("freinage"); }
        } else {
          arret += dt;
          if (!porte) {
            porte = true; Son.ambiance("metro", false); Son.jouer("pschitt"); Son.jouer("carillon");
            Son.annonce(vers); Son.ambiance("station", true);
          }
        }
        // Tunnel, traverses, quai d'arrivée
        ctx.fillStyle = "#142433"; ctx.fillRect(0, 0, W, H);
        const longueur = Math.max(W, H * 2 / 3), gauche = (45 - distance) * 36, rail = Math.round(H * 0.667);
        const defile = distance * 36;
        if (images.tunnel && images.tunnel.naturalWidth)
          for (let x = gauche - longueur; x > -longueur; x -= longueur) ctx.drawImage(images.tunnel, x, -H * 0.1, longueur + 1, H * 1.1);
        for (let x = -(defile % 35); x < W + 20; x += 35) { ctx.fillStyle = "#4b3b32"; ctx.fillRect(x, rail - 16, 12, 40); }
        if (gauche < W + 80 && images.quai && images.quai.naturalWidth) {
          ctx.drawImage(images.quai, gauche, 0, W, H);
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
          ctx.font = `800 ${vers.length > 11 ? 22 : 27}px ${POLICE}`;
          ctx.fillText(vers, gauche + 195, H * 0.35 + 9);
        }
        const front = 333 + 48 * (distance / 45), L = Math.min(529, H * 0.77), h = L / 3, y = rail - h * 684 / 724;
        ctx.fillStyle = "#251f1e"; ctx.fillRect(0, rail, W, 8);
        ombre(ctx, front - L / 2, rail + 3, L * 0.5, 9, 0.55);
        if (images.rame && images.rame.naturalWidth) {
          // petite vibration de la rame quand elle roule
          const tremble = vitesse > 1 ? Math.sin(e.t * 40) * 0.5 * (vitesse / 15) : 0;
          ctx.drawImage(images.rame, front - L, y + tremble, L, h);
        }
        // Lignes de vitesse dans le tunnel
        if (vitesse > 4) {
          ctx.strokeStyle = `rgba(255,236,200,${(vitesse - 4) / 30})`; ctx.lineWidth = 1.5;
          for (let i = 0; i < 7; i++) {
            const yy = (i * 97 + 31) % (H * 0.6) + H * 0.05, xx = W - ((e.t * vitesse * 60 + i * 173) % (W + 200));
            ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 40 + vitesse * 4, yy); ctx.stroke();
          }
        }
        // Barre du trajet
        const avance = distance / 45;
        ctx.save(); ctx.globalAlpha = 1 - lisse((avance - 0.89) / 0.11);
        ctx.fillStyle = "#0e1e2cf2"; ctx.beginPath(); ctx.roundRect(23, 36, 344, 80, 18); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = `800 ${vers.length > 11 ? 15 : 17}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        ctx.fillText(depuis, 92, 68); ctx.fillText(vers, 290, 68);
        ctx.fillStyle = "#a26548"; ctx.fillRect(72, 88, 236, 5); ctx.fillStyle = "#ff812e"; ctx.fillRect(72, 88, 236 * avance, 5);
        for (const x of [72, 308, 72 + 236 * avance]) { ctx.fillStyle = x === 308 ? "#fff" : "#ff922f"; ctx.beginPath(); ctx.arc(x, 90, 8, 0, 7); ctx.fill(); }
        ctx.restore();
        if (distance < 45 && attente > 1.3 && !tenu && vitesse < 2) pilule(ctx, "Garde le doigt posé pour rouler", W / 2, H - 70, { taille: 15, alpha: 0.75 + 0.25 * Math.sin(e.t * 4) });

        // Descente : JC et Nénette sortent de la rame et partent vers la sortie
        let fin = arret > 1.6;
        if (descente) {
          const s0 = Math.max(0, arret - 0.5);
          fin = s0 > 3.6;
          if (s0 > 0) {
            const porteX = front - L + 1292 * (L / 2172);
            const hBase = Math.min(150, H * 0.17), avantPlan = H * 0.95;
            const panneau = lisse((s0 - 1.1) / 0.4);
            if (panneau > 0) {
              const px = W - 112, py = H * 0.66;
              ctx.save(); ctx.globalAlpha = panneau;
              ombre(ctx, px + 48, H * 0.86, 22, 4, 0.5);
              ctx.fillStyle = "#2b3a46"; ctx.fillRect(px + 46, py + 20, 5, H * 0.86 - py - 20);
              Art.sortie(ctx,px+48,py,sortie);
              ctx.restore();
            }
            for (const p of couple) {
              const s = Math.max(0, s0 - p.retard);
              const u = lisse(s / 1.1), v = Math.max(0, s - 1.45);
            const x=porteX+p.dx*(.56+.44*u)+v*v*30+v*120;
            const yy=rail+4+(avantPlan-rail-4)*u-(p.dx<0?6:0)*u;
              const hh = hBase * p.haut * (0.5 + 0.5 * u);
              const marche = s > 0 && (s < 1.1 || v > 0);
              if (marche) p.pas += dt * 7.5;
              if (x > W + 60) continue;
              ombre(ctx, x, yy + 1, hh * 0.3, hh * 0.07, 0.5 * lisse(s / 0.3));
              const rebond = marche ? Math.abs(Math.sin(p.pas * Math.PI / 2)) * hh * 0.018 : 0;
            if(p.img===images.jc)Art.papa(ctx,x,yy-rebond,hh,marche?p.pas:null,false,lisse(s/.3));
            else if(marche)Art.pasNenette(ctx,x,yy-rebond,hh,p.pas,false,lisse(s/.3));
            else Art.nenette(ctx,x,yy,hh,0,lisse(s/.3));

            }
          }
        }
        voile(ctx, W, H, Math.max(1 - lisse(attente / 0.55), descente ? lisse((arret - 3.4) / 0.6) : lisse((arret - 0.9) / 0.6)));
        if (fin) { Son.ambiance("metro", false); Son.ambiance("station", false); e.terminer(); }
      },
    });
  }

  // -------------------------------------------------------------------
  //  Raccourcis de test : index.html#maternite, #metro14, #paris, #balade,
  //  #parc, #sieste, #noel, #salon, #cadeau (déballage), #telephone
  // -------------------------------------------------------------------
  const ETAPES = ["metro14", "paris", "balade", "parc", "sieste", "noel", "salon", "cadeau", "telephone"];
  window.raccourciTest = function (scene, hash) {
    const nom = hash.slice(1);
    const chapitre = window.Chapitre && Chapitre.etapes.includes(nom);   // République → Saint-Michel (republique.js)
    if (nom !== "maternite" && !ETAPES.includes(nom) && !chapitre) return false;
    // (sans extension = .webp, avec repli sur le .png si le téléphone ne lit pas le WebP)
    const noms = { haies: "haies", tunnel: "galerie.jpg", quai: "faience.jpg", rame: "profil", nenette: "foulard", jc: "blanc", retour: "retour", immeuble: "boulevard.jpg", hiver: "hameau-hiver.jpg" };
    const images = {};
    const attentes = Object.entries(noms).map(([k, n]) => new Promise((ok) => {
      const i = new Image(), simple = !n.includes(".");
      let repli = simple;
      i.onload = ok;
      i.onerror = () => { if (repli) { repli = false; i.src = "auvergne/" + n + ".png"; } else ok(); };
      i.src = "auvergne/" + n + (simple ? ".webp" : ""); images[k] = i;
    }));
Promise.all(attentes).then(() => {
      if (nom === "maternite") ouvrirMaternite(scene, images, () => apresMaternite(scene, images));
      else apresMaternite(scene, images, nom);
    });
    return true;
  };

  // -------------------------------------------------------------------
  //  Enchaînement de toute la fin du voyage
  // -------------------------------------------------------------------
  window.apresMaternite = async function (scene, images, depart = window.Chapitre ? "retour" : "metro14") {
    scene.innerHTML = '<div class="maternite suite"></div>';
    const zone = scene.firstChild;
    // Images de la suite, chargées pendant le trajet
    images.immeuble = images.immeuble || (images.haies && images.haies.boulevard) || charger("boulevard.jpg");
    images.hiver = images.hiver || charger("hameau-hiver.jpg");
    const d = Math.max(0, ETAPES.indexOf(depart));
    if(d<=4) await Art.charger("paris");
    if(d>=4) await Art.charger("noel");
    const vider = () => { zone.innerHTML = ""; };
    // Nouveau chapitre (Claude) : métro conduit → République → Saint-Michel, puis on reprend ici
    if (window.Chapitre && Chapitre.etapes.includes(depart)) { await Chapitre.jouer(zone, images, depart); vider(); }
    if (d <= 0) await metroVers(zone, images, window.Chapitre ? "Saint-Michel" : "Montfermeil", "Porte d'Orléans", { descente: true, sortie: "Paris 14ᵉ →", phrase: "Direction Paris 14ᵉ !" });
    if (d <= 1) { vider(); await Paris.rue(zone, images, { depart: "metro", arrivee: "immeuble" }); vider(); await Paris.appartement(zone, images); }
    if (d <= 2) { vider(); await Paris.rue(zone, images, { depart: "immeuble", arrivee: "parc", rocky: true }); }
    if (d <= 3) {
      vider();
      entete(zone, "Une balade au", "Parc Montsouris");
      await attendre(1600);
      const jcDos = (ctx, e) => {
        const img = images.jc; if (!img || !img.naturalWidth) return;
        ombre(ctx, e.x, e.y, 26, 7, 0.35);
        Art.papa(ctx,e.x,e.y,117,null,true,1,-.22*Math.sin(Math.PI*e.lancer));
      };
      const rockyParc = (ctx, r) => Rocky.dessiner(ctx, {
        x: r.x, y: r.y, z: r.z, sens: r.sens, nage: r.nage, frisbee: r.frisbee, temps: r.temps, echelle: 1.05,
        pose: r.etat === "saute" ? "saut" : r.etat === "cherche" || r.etat === "ramene" ? "course" : "debout",
        pas: r.pas * 1.6, salto: r.salto ? r.salto - 1 : 0, joie: r.etat === "content" ? 1 : 0.6,
      });
      const familleParc=temps=>[
        {y:868,f:ctx=>{
          ombre(ctx,310,868,22,6,.3);
          Art.nenette(ctx,310,868-Math.abs(Math.sin(temps*1.2))*1.5,104,Math.floor(temps/3)%4===1?1:0,1,true);
        }},
        {y:873,f:ctx=>{
          const u=lisse(temps/1.35);
          Maxime.dessiner(ctx,{x:46+u*65,y:878-5*u,h:108,temps,marche:u<1,pas:u*5,sens:1});
        }}
      ];
      Son.ambiance("parc", true); Son.musique("deck", { vol: 0.7 });
      await lancerFrisbee(zone, { lancers: 5, dessinerJC: jcDos, dessinerRocky: rockyParc, autres: familleParc });
      Son.ambiance("parc", false);
      vider();
      await Paris.rue(zone, images, { depart: "parc", arrivee: "immeuble", rocky: true, soir: true });
    }
    if (d <= 4) { const hiver=Art.charger("noel"); vider(); await Paris.sieste(zone, images); await hiver; }
    if (d <= 5) { vider(); await Noel.dehors(zone, images); }
    if (d <= 6) { vider(); await Noel.salon(zone, images); }
    if (d <= 7) { vider(); await Noel.deballage(zone, images); }
    vider();
    await Noel.telephone(zone, images);
    vider();
    Noel.final(zone, scene);
  };

  window.Atelier = { lisse, limite, charger, pilule, bulle, main, carte, personnage, ombre, voile, lancerScene, entete, creerNeige, creerAide, vibrer, attendre, metroVers, POLICE };

  // ----- Frisbee (copié de labo/frisbee.js) -----
  async function lancerFrisbee(zone, options = {}) {
    const o = Object.assign({ lancers: 5 }, options);
    const MONDE_L = 420, MONDE_H = 1000, PORTEE = 820, S_CHOPPE = 0.88;
    const ETANG = { x: 112, y: 330, rx: 92, ry: 50 };
    const ANNEAUX = [[215, 620], [330, 440], [118, 335], [290, 220], [150, 150]];
    const ARBRES = [[40, 560, 1.1], [385, 640, 1], [372, 310, 1.1], [30, 120, 1.2], [400, 90, 0.9], [215, 40, 1.3], [60, 870, 0.9]];
    const BANC = { x: 340, y: 780 };

    const ecran = creerCanevas(zone);
    const { ctx } = ecran;
    const aide = creerAide(zone);
    const compteur = document.createElement("div");
    compteur.className = "compteur";
    Object.assign(compteur.style,{top:"auto",bottom:"calc(env(safe-area-inset-bottom) + 10px)",fontSize:"13px",background:"#142417ad"});zone.appendChild(compteur);

    const sol = peindreSol();
    const jc = { x: 210, y: 900, lancer: 0 };
    const rocky = { x: 248, y: 906, z: 0, vz: 0, etat: "attend", sens: -1, pas: 0, salto: 0, nage: false, frisbee: false };
    const disque = { vole: false, t: 0, duree: 1, x: 0, y: 0, z: 0, tourne: 0 };
    let lancer = 0, choppes = 0, anneaux = 0, ratesDeSuite = 0;
    let vise = null, doigt = null, pret = true, fini = false, finir = null;
    let textes = [], gouttes = [], temps = 0;
    

    majCompteur();
    aideSiBesoin();

    return new Promise((terminer) => {
      const c = ecran.canvas;
      c.addEventListener("pointerdown", (e) => {
        if (!pret || doigt) return;
        try { c.setPointerCapture(e.pointerId); } catch (_) { /* sans gravité */ }
        doigt = { id: e.pointerId, ...positionDoigt(e, zone) };
        aide.cacher();
      });
      c.addEventListener("pointermove", (e) => {
        if (!doigt || e.pointerId !== doigt.id) return;
        const p = positionDoigt(e, zone);
        const dx = p.x - doigt.x, dy = p.y - doigt.y;
        vise = Math.hypot(dx, dy) < 12 ? null : calculerVisee(dx, dy);
      });
      const lever = (e) => {
        if (!doigt || e.pointerId !== doigt.id) return;
        doigt = null;
        if (vise && e.type === "pointerup") lancerDisque(vise);
        else aideSiBesoin();
        vise = null;
      };
      c.addEventListener("pointerup", lever);
      c.addEventListener("pointercancel", lever);

      finir = async () => {
        fini = true;
        aide.detruire();
        await attendre(520);
        compteur.remove();
        terminer({ choppes, anneaux, lancers: o.lancers });
      };

      let avant = performance.now();
      function boucle(maintenant) {
        const dt = Math.min((maintenant - avant) / 1000, 0.033);
        avant = maintenant;
        temps += dt;
        mettreAJour(dt);
        dessiner();
        if (!fini) requestAnimationFrame(boucle);
      }
      requestAnimationFrame(boucle);
    });

    // ---------------------------------------------------------------
    //  Visée : le glissement du doigt donne direction et distance
    // ---------------------------------------------------------------
    function zoom() { return ecran.largeur / MONDE_L; }
    function anneauActuel() { return ANNEAUX[lancer % ANNEAUX.length]; }
    function rayonAnneau() { return 34 + Math.min(ratesDeSuite, 3) * 12; }

    function calculerVisee(dx, dy) {
      let vx=dx/zoom()*3.4,vy=dy*MONDE_H/ecran.hauteur*3.4;
      const d = Math.hypot(vx, vy);
      if (d > PORTEE) { vx *= PORTEE / d; vy *= PORTEE / d; }
      let x = Math.max(20, Math.min(MONDE_L - 20, jc.x + vx));
      let y = Math.max(40, Math.min(MONDE_H - 60, jc.y - 30 + vy));
      const [ax, ay] = anneauActuel();
      if (ratesDeSuite >= 2 && Math.hypot(x - ax, y - ay) < rayonAnneau() * 1.8) { x = ax; y = ay; }
      return { x, y };
    }

    // Le frisbee suit une courbe (il « tourne » un peu, comme un vrai)
    function trajet(arrivee) {
      const depart = { x: jc.x + 10, y: jc.y - 6 };
      const dx = arrivee.x - depart.x, dy = arrivee.y - depart.y, d = Math.max(Math.hypot(dx, dy), 1);
      const courbe = Math.min(d * 0.16, 70);
      const ctrl = { x: (depart.x + arrivee.x) / 2 + (dy / d) * courbe, y: (depart.y + arrivee.y) / 2 - (dx / d) * courbe };
      return { depart, ctrl, arrivee, d };
    }
    function pointSur(tr, s) {
      const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s;
      return { x: a * tr.depart.x + b * tr.ctrl.x + c * tr.arrivee.x, y: a * tr.depart.y + b * tr.ctrl.y + c * tr.arrivee.y };
    }
    function hauteur(tr, s) { return 4 * (40 + tr.d * 0.1) * s * (1 - s) + 44 * (1 - s); }
    function dansEtang(p) { return ((p.x - ETANG.x) / ETANG.rx) ** 2 + ((p.y - ETANG.y) / ETANG.ry) ** 2 < 1; }

    // ---------------------------------------------------------------
    //  Lancer : on calcule tout de suite où et quand Rocky va chopper
    // ---------------------------------------------------------------
    function lancerDisque(cible) {
      pret = false;
      aide.cacher();
      const tr = trajet(cible);
      Object.assign(disque, tr, { vole: true, t: 0, duree: 0.75 + tr.d / 520, tourne: 0 });
      jc.lancer = 1; window.Son && Son.jouer("lancer");
      const [ax, ay] = anneauActuel();
      disque.dansAnneau = Math.hypot(cible.x - ax, cible.y - ay) < rayonAnneau();
      const p = pointSur(tr, S_CHOPPE);
      disque.dansEtang = dansEtang(p);
      // Rocky arrive au point de chope juste avant le frisbee, puis saute (sommet au bon moment)
      const tChope = disque.duree * S_CHOPPE;
      const course = Math.hypot(p.x - rocky.x, p.y - rocky.y);
      rocky.but = p;
      rocky.vitesse = Math.max(240, course / Math.max(tChope - 0.45, 0.3));
      rocky.etat = "cherche";
      rocky.tSaut = tChope - 0.28;
      vibrer(20);
      if (lancer === 0) dire("Il cherche…", jc.x, jc.y - 130, "#fff", 0.9);
    }

    // ---------------------------------------------------------------
    //  Mise à jour de la scène
    // ---------------------------------------------------------------
    function mettreAJour(dt) {
      jc.lancer = Math.max(0, jc.lancer - dt * 3);

      if (disque.vole) {
        disque.t += dt;
        const s = Math.min(disque.t / disque.duree, 1);
        const p = pointSur(disque, s);
        disque.x = p.x; disque.y = p.y; disque.z = hauteur(disque, s);
        disque.tourne += dt * 22;
      }

      const r = rocky;
      if (r.etat === "cherche") {
        avancer(r, r.but, r.vitesse * dt);
        if (disque.t >= r.tSaut) { r.etat = "saute"; r.vz = 330; r.salto = disque.dansAnneau ? 1 : 0; r.tSautDebut = temps; if (window.Son) Son.jouer(r.salto ? "whoosh" : "tap"); }
      } else if (r.etat === "saute") {
        r.z += r.vz * dt; r.vz -= 1180 * dt;
        if (r.salto) r.salto = 1 + Math.min((temps - r.tSautDebut) / 0.56, 1);
        if (disque.vole && disque.t >= disque.duree * S_CHOPPE) choppe();
        if (r.z <= 0) {
          r.z = 0; r.salto = 0;
          if (disque.vole) choppe();               // sécurité : il choppe dans tous les cas
          if (disque.dansEtang) { r.nage = true; eclabousser(r.x, r.y); dire("Plouf !", r.x, r.y - 60, "#d8f3ff", 0.9); }
          r.etat = "content"; r.tContent = 0.55;
        }
      } else if (r.etat === "content") {
        r.tContent -= dt;
        if (r.tContent <= 0) { r.etat = "ramene"; r.but = { x: jc.x + 38, y: jc.y + 6 }; }
      } else if (r.etat === "ramene") {
        if (avancer(r, r.but, (r.nage ? 120 : 260) * dt)) deposer();
        if (r.nage && !dansEtang(r)) { r.nage = false; eclabousser(r.x, r.y); }
      }

      for (const t of textes) t.vie -= dt;
      textes = textes.filter((t) => t.vie > 0);
      for (const g of gouttes) { g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.vz -= 600 * dt; }
      gouttes = gouttes.filter((g) => g.z > 0);
    }

    // Avance vers un point ; renvoie vrai une fois arrivé
    function avancer(r, but, pas) {
      const dx = but.x - r.x, dy = but.y - r.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 2) r.sens = Math.sign(dx);
      if (d > pas) { r.x += (dx / d) * pas; r.y += (dy / d) * pas; r.pas += pas / 14; return false; }
      r.x = but.x; r.y = but.y;
      return true;
    }

    function choppe() {
      disque.vole = false;
      rocky.frisbee = true;
      choppes++; if (window.Son) { Son.jouer("clac"); setTimeout(() => Son.jouer("wouf", 1.1), 380); if (disque.dansAnneau) setTimeout(() => Son.jouer("reussi"), 200); }
      vibrer(35);
      if (disque.dansAnneau) {
        anneaux++; ratesDeSuite = 0;
        dire("Salto ! Il choppe !", rocky.x, rocky.y - 100, "#ffd65a", 1.4);
      } else {
        ratesDeSuite++;
        dire(["Il choppe !", "Choppé !", "Trop fort, Rocky !"][choppes % 3], rocky.x, rocky.y - 90, "#fff", 1.2);
      }
      majCompteur();
    }

    function deposer() {
      rocky.etat = "attend";
      rocky.frisbee = false;
      rocky.sens = -1;
      lancer++;
      majCompteur();
      if (lancer >= o.lancers) { finir(); return; }
      pret = true;
      aideSiBesoin();
    }

    function aideSiBesoin() {
      // Petite main seulement si le joueur hésite ; elle montre le geste « glisser vers le haut »
      const z = zoom();
      const x = (jc.x * z / ecran.largeur) * 100;
      const y=(jc.y-40)*100/MONDE_H;
      aide.siHesite(lancer === 0 ? 1800 : 2800, x, Math.min(y, 88), "Glisse pour viser", "vise");
    }

    function majCompteur() {
      compteur.textContent = `Frisbee ${Math.min(lancer + 1, o.lancers)}/${o.lancers} · Saltos : ${anneaux}`;
    }
    function dire(texte, x, y, couleur, vie) { textes.push({ texte, x, y, couleur, vie, max: vie }); }
    function eclabousser(x, y) {
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 70;
        gouttes.push({ x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5, vz: 150 + Math.random() * 160 });
      }
    }

    // ---------------------------------------------------------------
    //  Dessin (formes provisoires ; Codex peut remplacer JC et Rocky
    //  par ses images avec dessinerJC / dessinerRocky)
    // ---------------------------------------------------------------
    function dessiner() {
      const z = zoom(), dpr = ecran.canvas.width / ecran.largeur;
      // Le parc entier tient dans une vue fixe. Le terrain et les cibles partagent le même repère.
      ctx.setTransform(dpr*z,0,0,dpr*ecran.hauteur/MONDE_H,0,0);
ctx.drawImage(Art.montsouris,0,0,MONDE_L,MONDE_H);
      dessinerAnneau();
      if (vise) dessinerVisee();
      if (disque.vole) ombre(disque.x, disque.y, 12 - Math.min(disque.z, 120) / 20, 0.3);

      // Tout ce qui « tient debout » est trié de haut en bas : on passe devant / derrière
const pile=[];

      pile.push({ y: jc.y, f: () => (o.dessinerJC ? o.dessinerJC(ctx, { ...jc, pret, temps }) : dessinerJC()) });
      pile.push({ y: rocky.y, f: () => (o.dessinerRocky ? o.dessinerRocky(ctx, { ...rocky, temps }) : dessinerRocky()) });
      if (disque.vole) pile.push({ y: disque.y + 1, f: () => frisbee(disque.x, disque.y - disque.z, disque.tourne) });
    if (o.autres) for (const a of o.autres(temps)) pile.push({ y: a.y, f: () => a.f(ctx) });   // (Claude) Nénette au parc
      pile.sort((a,b)=>a.y-b.y).forEach(p=>{
        ctx.save();ctx.translate(0,p.y);ctx.scale(1,z*MONDE_H/ecran.hauteur);ctx.translate(0,-p.y);p.f();ctx.restore();
      });

      for (const g of gouttes) { ctx.fillStyle = "rgba(225,245,255,0.9)"; ctx.beginPath(); ctx.arc(g.x, g.y - g.z, 2.4, 0, 7); ctx.fill(); }
      for (const t of textes) {
        const age = t.max - t.vie, s = 1 + Math.max(0, 0.25 - age) * 2;
        ctx.globalAlpha = Math.min(1, t.vie * 3);
        ctx.save(); ctx.translate(Math.max(90, Math.min(MONDE_L - 90, t.x)), t.y - age * 30); ctx.scale(s, s);
        pilule(ctx, t.texte, 0, 0, { taille: 17 });
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }

    function ombre(x, y, r, a = 0.28) {
      ctx.fillStyle = `rgba(30,40,20,${a})`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.55, 0, 0, 7); ctx.fill();
    }

    function dessinerAnneau() {
      if (!pret && !disque.vole) return;
      if(pret&&!vise){
        const [ax,ay]=anneauActuel();
        ctx.save();ctx.translate(ax,ay);
        ctx.strokeStyle='#fff9ce';ctx.lineWidth=2;ctx.globalAlpha=.72;
        ctx.beginPath();ctx.ellipse(0,0,rayonAnneau()+6+4*Math.sin(temps*4),rayonAnneau()*.5+4,0,0,7);ctx.stroke();
        ctx.fillStyle='#15372ee8';ctx.beginPath();ctx.roundRect(-75,34,150,29,14);ctx.fill();
        ctx.fillStyle='#ffed9f';ctx.textAlign='center';ctx.font='bold 14px DM Sans,system-ui';
        ctx.fillText(lancer?'Relance vers ici':'Glisse vers ici',0,54);
        ctx.restore();
      }
      const [x, y] = anneauActuel(), r = rayonAnneau(), p = 1 + Math.sin(temps * 4) * 0.05;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
      ctx.fillStyle = "rgba(95,55,0,0.45)"; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#ffd65a"; ctx.lineWidth = 4; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -temps * 20;
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.5, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#ffd65a"; ctx.font = "900 22px DM Sans,system-ui"; ctx.textAlign = "center";
      ctx.fillText("★",0,7);
      ctx.restore();
    }

    function dessinerVisee() {
      const tr = trajet(vise);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      for (let i = 1; i < 18; i++) {
        const s = i / 18, p = pointSur(tr, s);
        ctx.beginPath(); ctx.arc(p.x, p.y - hauteur(tr, s), 3.2, 0, 7); ctx.fill();
      }
      const [ax, ay] = anneauActuel();
      const bon = Math.hypot(vise.x - ax, vise.y - ay) < rayonAnneau();
      ctx.strokeStyle = bon ? "#ffd65a" : "rgba(255,255,255,0.95)"; ctx.lineWidth = 3;
      ctx.fillStyle = bon ? "rgba(255,214,90,0.4)" : "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.ellipse(vise.x, vise.y, 24, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
    }

    function frisbee(x, y, tourne) {
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "#c83a2a"; ctx.beginPath(); ctx.ellipse(0, 2, 15, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ef5a3c"; ctx.beginPath(); ctx.ellipse(0, 0, 15, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.5, 0, tourne, tourne + 2.2); ctx.stroke();
      ctx.restore();
    }

    function arbre(x, y, t) {
      ombre(x + 14 * t, y + 2, 30 * t, 0.25);
      ctx.save(); ctx.translate(x, y); ctx.scale(t, t);
      ctx.fillStyle = "#6b4a2e"; ctx.fillRect(-6, -46, 12, 46);
      const b = Math.sin(temps * 1.3 + x) * 1.5;
      for (const [bx, by, br, col] of [[-24, -70, 30, "#3f7a3a"], [22, -72, 30, "#3f7a3a"], [0, -96, 34, "#4b8a40"], [-14, -84, 26, "#5c9c47"], [14, -104, 20, "#6faf52"]]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx + b, by, br, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,200,0.16)"; ctx.beginPath(); ctx.arc(-6 + b, -110, 16, 0, 7); ctx.fill();
      ctx.restore();
    }

    function banc() {
      const { x, y } = BANC;
      ombre(x + 6, y + 2, 30, 0.22);
      ctx.fillStyle = "#4a3a2c"; ctx.fillRect(x - 34, y - 14, 4, 14); ctx.fillRect(x + 30, y - 14, 4, 14);
      ctx.fillStyle = "#a8743f"; ctx.fillRect(x - 38, y - 20, 76, 8);
      ctx.fillStyle = "#8d5f32"; ctx.fillRect(x - 38, y - 38, 76, 7); ctx.fillRect(x - 38, y - 28, 76, 6);
    }

    // JC vu de dos (il lance vers le haut de l'écran)
    function dessinerJC() {
      const { x, y } = jc, l = jc.lancer;
      ombre(x, y, 16, 0.3);
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "#2f3a52"; ctx.fillRect(-9, -34, 8, 34); ctx.fillRect(1, -34, 8, 34);
      ctx.fillStyle = "#c9d6e3"; ctx.beginPath(); ctx.roundRect(-14, -66, 28, 36, 8); ctx.fill();
      ctx.strokeStyle = "#e7b892"; ctx.lineWidth = 7; ctx.lineCap = "round";
      const a = -0.4 - l * 1.9;
      ctx.beginPath(); ctx.moveTo(11, -60); ctx.lineTo(11 + Math.cos(a) * 22, -60 + Math.sin(a) * 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -60); ctx.lineTo(-17, -38); ctx.stroke();
      ctx.fillStyle = "#e7b892"; ctx.beginPath(); ctx.arc(0, -78, 12, 0, 7); ctx.fill();
      ctx.fillStyle = "#9a9a9a"; ctx.beginPath(); ctx.arc(0, -80, 12, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      if (pret && !vise) frisbee(18, -52, 0);
      ctx.restore();
    }

    // Rocky : Jack Russell blanc, tache marron sur l'œil et l'oreille, harnais noir
    function dessinerRocky() {
      const r = rocky;
      if (!r.nage) ombre(r.x, r.y, 15 - Math.min(r.z, 80) / 10, 0.3);
      ctx.save(); ctx.translate(r.x, r.y - r.z);
      if (r.nage) {                         // seule la tête dépasse de l'eau
        ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.ellipse(0, 0, 20, 6, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.rect(-40, -60, 80, 60); ctx.clip();
        ctx.translate(0, 14);
      }
      ctx.scale(r.sens, 1);
      if (r.salto) { ctx.translate(0, -16); ctx.rotate(-(r.salto - 1) * Math.PI * 2); ctx.translate(0, 16); }
      const court = r.etat === "cherche" || r.etat === "ramene";
      const jambe = court ? Math.sin(r.pas * 2.2) * 6 : 0;
      ctx.strokeStyle = "#f3efe6"; ctx.lineWidth = 5; ctx.lineCap = "round";
      const pattes = r.etat === "saute" ? [[-12, -8, -21, -3], [12, -8, 21, -5]]
        : r.etat === "attend" ? [[-10, -8, -12, 0], [10, -8, 8, 0]]
        : [[-12, -8, -12 + jambe, 0], [-6, -8, -6 - jambe, 0], [8, -8, 8 - jambe, 0], [13, -8, 13 + jambe, 0]];
      for (const [a, b, c2, d] of pattes) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); }
      ctx.lineWidth = 4;
      const q = Math.sin(temps * (r.etat === "attend" || r.etat === "content" ? 18 : 10)) * 0.5;
      ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(-16 - Math.cos(1 + q) * 12, -16 - Math.sin(1 + q) * 12); ctx.stroke();
      ctx.fillStyle = "#f6f2ea"; ctx.beginPath(); ctx.ellipse(0, -15, 18, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#c08a55"; ctx.beginPath(); ctx.ellipse(-8, -19, 6, 4, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "#1d1d22"; ctx.fillRect(4, -25, 5, 19);
      const th = r.etat === "attend" ? -3 : 0;
      ctx.fillStyle = "#f6f2ea"; ctx.beginPath(); ctx.ellipse(19, -26 + th, 10, 9, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(27, -22 + th, 6, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#b07a45"; ctx.beginPath(); ctx.ellipse(18, -29 + th, 5.5, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#a06a38"; ctx.beginPath(); ctx.ellipse(13, -27 + th, 4, 7, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#1d1d22"; ctx.beginPath(); ctx.arc(20, -29 + th, 1.8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(32, -23 + th, 2, 0, 7); ctx.fill();
      if (r.frisbee) frisbee(31, -19 + th, 0);
      ctx.restore();
    }

    // Sol du parc peint une seule fois (herbe, allée, étang, fleurs)
    function peindreSol() {
      const s = document.createElement("canvas");
      s.width = MONDE_L * 2; s.height = MONDE_H * 2;
      const g = s.getContext("2d"); g.scale(2, 2);
      let graine = 7;
      const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
      const herbe = g.createLinearGradient(0, 0, MONDE_L, MONDE_H);
      herbe.addColorStop(0, "#6fa24e"); herbe.addColorStop(0.5, "#8cbc58"); herbe.addColorStop(1, "#78ab4f");
      g.fillStyle = herbe; g.fillRect(0, 0, MONDE_L, MONDE_H);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = i % 2 ? "rgba(255,250,170,0.07)" : "rgba(30,80,30,0.07)";
        g.beginPath(); g.ellipse(hasard() * MONDE_L, hasard() * MONDE_H, 4 + hasard() * 26, 2 + hasard() * 9, 0, 0, 7); g.fill();
      }
      g.lineCap = "round";
      const allee = new Path2D("M 150 1010 C 170 860 300 820 300 700 S 200 520 260 420 S 420 300 440 260");
      for (const [c, w] of [["#b9a06a", 58], ["#d8c08a", 48], ["#e4cf9c", 36]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(allee); }
      const { x, y, rx, ry } = ETANG;
      g.fillStyle = "#5f8f4a"; g.beginPath(); g.ellipse(x, y + 4, rx + 8, ry + 7, 0, 0, 7); g.fill();
      const eau = g.createRadialGradient(x - 20, y - 12, 10, x, y, rx);
      eau.addColorStop(0, "#9fd8e8"); eau.addColorStop(1, "#4a9bb8");
      g.fillStyle = eau; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 2;
      for (const [a, b, l] of [[-30, -14, 22], [20, 8, 30], [-5, 20, 18]]) { g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(x + a + l, y + b); g.stroke(); }
      for (let i = 0; i < 260; i++) {
        const fx = hasard() * MONDE_L, fy = hasard() * MONDE_H;
        if (((fx - x) / (rx + 10)) ** 2 + ((fy - y) / (ry + 10)) ** 2 < 1) continue;
        if (i % 3) { g.strokeStyle = "rgba(50,100,40,0.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - 2, fy - 6); g.moveTo(fx, fy); g.lineTo(fx + 3, fy - 5); g.stroke(); }
        else { g.fillStyle = ["#fff8e0", "#ffd24a", "#f59ab0"][(i >> 2) % 3]; g.beginPath(); g.arc(fx, fy, 2.2, 0, 7); g.fill(); }
      }
      return s;
    }
  }

})();
