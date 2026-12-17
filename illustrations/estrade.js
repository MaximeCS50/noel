// =====================================================================
//  CHAPITRE « RÉPUBLIQUE » — 3. l'estrade puis la charge des CRS (Claude).
//  Outils partagés : republique-commun.js (window.RepCommun).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, attendre, ombre, POLICE } = window.Atelier;
  const { bulleDans, S, hasard, cache, fondPlace, bouffee, creerFumees, brasero, jcFace, jcDos, megaphone } = window.RepCommun;

  // ==================================================================
  //  3. L'ESTRADE — « Chauffe la foule ! », puis la charge des CRS
  // ==================================================================
  // Les slogans : JC lance chaque syllabe (le joueur tape), la foule répond (en chœur).
  // [texte affiché, voix (fichiers s_xxx_jc / _paul / _julie / _hortense, ou "clap"), voyelle de secours]
  const SLOGANS = [
    { bpm: 88, texte: ["TOUS", "EN", "SEM", "BLE !"], sylls: [["TOUS", "s_tou", "ou"], ["EN", "s_zan", "an"], ["SEM", "s_sang", "an"], ["BLE !", "s_bleu", "e"]] },
    { bpm: 98, texte: ["ON", "LÂCHE", "RIEN !", "CLAP !"], sylls: [["ON", "s_on", "o"], ["LÂCHE", "s_lache", "a"], ["RIEN !", "s_rien", "è"], ["CLAP !", "clap", null]] },
    { bpm: 108, texte: ["J", "C !", "J", "C !"], sylls: [["J", "s_ji", "i"], ["C !", "s_ce", "é"], ["J", "s_ji", "i"], ["C !", "s_ce", "é"]] },
  ];
  // Chaque slogan : 4 temps de décompte, puis 2 fois (4 temps pour JC + 4 temps pour la foule)
  const TEMPS_SLOGAN = 20;
  function reflets(c,W,H,t){
    c.save();
    c.globalCompositeOperation="screen";
    for(const bord of [0,W]){
      const onde=.5+.5*Math.sin(t*8+(bord?Math.PI:0));
      const y=H*(.39+.08*Math.sin(t*2.7));
      const g=c.createRadialGradient(bord,y,0,bord,y,W*.85);
      g.addColorStop(0,"#bdeaff");g.addColorStop(.21,"#328cff");
      g.addColorStop(.58,"#074bdf90");g.addColorStop(1,"#00228800");
      c.globalAlpha=lisse(t/.45)*(.23+.62*onde);
      c.fillStyle=g;c.fillRect(0,0,W,H);
      c.save();c.globalAlpha*=.47;c.translate(0,H*.82-y*.38);c.scale(1,.38);
      c.fillRect(0,0,W,H);c.restore();
    }
    c.restore();
  }

  // Même repère pour les pavés, les pieds de JC et la verrière.
  function boucheMetro(c,W,H,seuil){
    const x=-W*.5, w=Math.min(W*.82,H*.42), h=w*1.17;
    c.save();
    ombre(c,x-w*.4,seuil,w*.12,w*.033,.65);
    ombre(c,x+w*.4,seuil,w*.12,w*.033,.65);
    ombre(c,x,seuil,w*.54,w*.062,.58);
    Planche.objet(c,6,x-w/2,seuil-h*.966,w,h);
    const plaque=seuil-h*.48;
    c.fillStyle="#142f33";c.strokeStyle="#dfbd79";c.lineWidth=2;
    c.beginPath();c.roundRect(x-w*.244,plaque-w*.06,w*.488,w*.12,7);c.fill();c.stroke();
    c.fillStyle="#fff0ba";c.textAlign="center";c.textBaseline="middle";
    c.font="900 "+Math.round(w*.078)+"px "+POLICE;c.fillText("MÉTRO",x,plaque);
    for(let i=0;i<7;i++){
      const u=i/7, r=w*(.259-.134*u);
      c.fillStyle=i<3?"#c5a17b":"#83522f";
      c.fillRect(x-r,seuil-w*.115*(2*u-u*u),2*r,1.8);
    }
    c.restore();
  }

  const profilJC=new Image();
  function courir(c,W,H,temps,seuil,hJ){
    const elan=lisse(temps/.94), saut=lisse((temps-.68)/.44);
    const course=lisse((temps-.75)/1.62), marches=lisse((temps-2.37)/1.18);
    const x=W*(.5-.09*elan-.91*course);
    // Longer la façade puis tourner entre les deux piliers.
    const sol=H*(.975-.291*elan)+(seuil-H*.684)*lisse((temps-1.72)/.65);
    const taille=hJ*(1-.24*elan-.185*course-.31*marches);
    const pas=temps*13;
    const bond=Math.sin(Math.PI*saut)*H*.043;
    if(marches>=1)return;
    if(!marches)ombre(c,x,sol,taille*.22,taille*.04,.35-bond/H*5);
    c.save();
    if(marches>0){
      c.beginPath();c.rect(-W,0,W*2,seuil);c.clip();
    }
    const y=sol-bond+marches*hJ*.33;
    if(profilJC.naturalWidth && temps>=.81 && temps<2.13){
      // Le trois-quarts relie les foulées de profil aux pas de dos.
      const virage=temps<.94 || temps>=1.94;
      // Caler les appuis sur le trajet parcouru, même quand JC ralentit.
      const depart=lisse((.94-.75)/1.62), arrivee=lisse((1.94-.75)/1.62);
      const phase=12*limite((course-depart)/(arrivee-depart),0,1);
      const pose=virage?4:Math.floor(phase)%4;
      const centre=[135,382,637,134,382][pose];
      const haut=[8,8,8,262,262][pose], h=[234,237,237,241,242][pose];
      const levee=virage?0:Math.pow(Math.cos((phase-.5)*Math.PI/2),2);
      c.translate(x,y-taille*.036*levee);
      c.rotate(-.11*Math.sin(Math.PI*course));
      c.drawImage(profilJC,centre-105,haut,210,h,-105*taille/h,-taille,210*taille/h,taille);
    }else jcDos(c,x,y-Math.abs(Math.sin(pas))*3,taille,{pas,angle:-.105*Math.sin(Math.PI*course)});
    c.restore();
  }

  function estrade(zone, { chaleur: c0 = 0.12, directCharge = false } = {}) {
    if(!profilJC.src)profilJC.src="illustrations/mobile/jc-profil04.webp";
    const V = window.Voix, R = () => window.SonRythme || {};
    let fond = null, Hc = 0, foule = [], fumees = creerFumees(), confettis = [], crs = [], grenades = [];
    let rangsVisuels=[];
    let chaleur = directCharge ? 1 : c0, phase = directCharge ? "boum" : "micro", tP = 0, larsen = false;
    let slo = null, notes = { parfait: 0, bien: 0, rate: 0 }, popups = [], cri = 0, saut = 0, pulse = 0, aTape = false, attente = null;
    let tCourant = 0, msg = "", tMsg = -9, tapsPression = 0, tCharge = -1, jcX = 195, flash = 0, palier = 0;
    const aller = (p, t) => { phase = p; tP = t; };
    const dire = (txt, t, id) => { msg = txt; tMsg = t; if (id && V) V.dire(id); };
    Son.musique(null);
    Son.ambiance("manif", true, 1, { chaleur: Math.max(0.3, chaleur) });
    Son.ambiance("batucada", true, 0.6, { chaleur: 0.3, tempo: 96 });

    // ---- L'horloge du rythme : celle du son quand il marche (images et sons restent calés)
    let decal = 0;
    const horloge = () => {
      const p = performance.now() / 1000;
      if (V && V.pret()) { const a = V.horloge(); decal = a - p; return a; }
      return p + decal;
    };
    const versSon = (tj) => tj + (V && V.pret() ? V.maintenant() - V.horloge() : 0);
    if (window.Republique) Republique.etatEstrade = () => ({ phase, slo, notes, chaleur, now: horloge() });   // pour les tests

    function demarrerSlogan(i, t0) {
      const b = 60 / SLOGANS[i].bpm;
      slo = { i, t0, b, notes: [], prochain: 0, fin: t0 + TEMPS_SLOGAN * b, reussis: [0, 0], dernier: -1 };
      for (let rep = 0; rep < 2; rep++) for (let k = 0; k < 4; k++) slo.notes.push({ rep, k, t: t0 + (4 + rep * 8 + k) * b, res: null, tRes: 0 });
    }
    // Les sons d'un temps (programmés un peu à l'avance, pile à l'heure)
    function programmerTemps(n) {
      const S0 = SLOGANS[slo.i], b = slo.b, tj = slo.t0 + n * b, ta = versSon(tj), r = R();
      if (n < 4) {
        if (r.tic) r.tic(ta, n === 0);
        if (slo.i === 0 && V) V.dire(["c_un", "c_deux", "c_trois", "c_quatre"][n], { t0: ta, baisser: false, vol: 0.95 });
        if (r.surdo) r.surdo(ta, 0.22);
        return;
      }
      if (r.surdo) r.surdo(ta, n % 2 === 0 ? 0.42 : 0.28);
      if (r.caisse) r.caisse(ta + b / 2, 0.05 + chaleur * 0.06);
      if (chaleur > 0.4 && r.tamborim) r.tamborim(ta + b * 0.75, 0.04 + chaleur * 0.04);
      const rel = n - 4, rep = Math.floor(rel / 8), k = rel % 8;
      if (k >= 4) {                                             // la foule répond
        const s = S0.sylls[k - 4], reussis = slo.reussis[rep];
        const force = limite(0.35 + reussis * 0.12 + chaleur * 0.35, 0.3, 1);
        if (s[1] === "clap") { for (let j = 0; j < 10; j++) if (r.clap) r.clap(ta + Math.random() * 0.035, 0.07 + force * 0.07, (Math.random() - 0.5) * 1.6); }
        else if (V && V.existe(s[1] + "_paul")) V.choeur(s[1], { t0: ta, nombre: Math.round(4 + force * 8), vol: 0.55 + force * 0.5, ecart: 0.035 });
        else if (r.foule) r.foule(ta, s[2], 0.05 + force * 0.08);
        setTimeout(() => { cri = 1; }, Math.max(0, (tj - horloge()) * 1000));
      }
    }
    function jouerSyllabeJC(s) {
      if (s[1] === "clap") { S("clap", 0.3); return; }
      if (V && V.existe(s[1] + "_jc")) V.dire(s[1] + "_jc", { baisser: false, vol: 1.2, echo: 0.22 });
      else S("appel", s[2]);
    }

    return lancerScene(zone, {
      appui(p, e) {
        const t = e.t;
        if (phase === "micro" && t - tP > 0.6) { S("micro"); setTimeout(() => { S("larsen"); larsen = true; }, 420); vibrer(20); aller("larsen", t); return; }
        if (phase === "pret" && t - tP > 0.6) { aller("slogans", t); demarrerSlogan(0, horloge() + 0.6); Son.ambiance("batucada", false); return; }
        if (phase === "slogans" && slo) {
          const tj = horloge() - 0.025;                         // petit délai du doigt sur l'écran
          let meilleur = null, ecart = 9;
          for (const n of slo.notes) { if (n.res) continue; const d = tj - n.t; if (Math.abs(d) < Math.abs(ecart)) { ecart = d; meilleur = n; } }
          if (meilleur && Math.abs(ecart) < 0.26) {
            aTape = true;
            const a = Math.abs(ecart), res = a < 0.09 ? "parfait" : "bien";
            meilleur.res = res; meilleur.tRes = t; notes[res]++; slo.reussis[meilleur.rep]++;
            chaleur = Math.min(0.8, chaleur + (res === "parfait" ? 0.022 : 0.014));
            jouerSyllabeJC(SLOGANS[slo.i].sylls[meilleur.k]); saut = 1; vibrer(12);
            popups.push({ txt: res === "parfait" ? "Parfait !" : a < 0.17 ? "Bien !" : "Juste !", t, c: res === "parfait" ? "#6dfca0" : "#ffd23a" });
          } else if (tj > slo.t0 + 3 * slo.b) { S("esquive"); popups.push({ txt: "Attends la bulle…", t, c: "#ffb3a6" }); }
          return;
        }
        if (phase === "pression") {
          tapsPression++; chaleur = Math.min(1, chaleur + 0.012); S("pression", tapsPression % 24); saut = 1; vibrer(8);
          if (tapsPression % 6 === 0 && V) V.choeur("f_he", { nombre: 5, vol: 0.55, ecart: 0.08 });
        }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e, dp = t - tP;
        if (!fond || Hc !== H) {
          Hc = H;
          fond = fondPlace(W, Math.round(H * 0.42), { horizon: Math.round(H * 0.3), monumentH: 210, monumentX: W / 2, hImmeubles: 150 });
          // Trois groupes mobiles en arrière-plan, chacun pré-dessiné une seule fois.
          if(Art.renfort15.naturalWidth)rangsVisuels=[0,1,2].map(groupe=>cache(W,H*.5,c=>{
            for(let j=groupe;j<55;j+=3){
              const k=j%11,row=Math.floor(j/11);
              Planche.perso(c,Art.renfort15,(j*3+row)%8,k*38+12*(row%2)+Math.sin(j*72)*5,H*(.151+row*.047),51+row*7,k%3?1:-1);
            }
          }));
          const rangs = [[10, 0.36, 36], [9, 0.42, 48], [8, 0.49, 62], [7, 0.57, 78], [6, 0.655, 96]];
          foule = []; let n = 0;
          rangs.forEach(([nb, yy, h], ri) => { for (let i = 0; i < nb; i++) { const f = Figurant.creer(1000 + n++, { rouge: Math.random() < 0.86 }); foule.push({ f, x: (i + 0.5 + (ri % 2 ? 0.25 : -0.1) + hasard(-0.15, 0.15)) * (W / nb), y: H * yy + hasard(-4, 4), h: h * hasard(0.94, 1.06), seuil: hasard(0.1, 0.65), ph: hasard(0, 6), rang: ri, drapeau: Math.random() < 0.13, fumi: Math.random() < 0.07 && ri < 4, fuite: 0, sensFuite: 0 }); } });
        }
        // ------------------------------------------------ logique
        saut = Math.max(0, saut - dt * 5); flash = Math.max(0, flash - dt * 2); cri = Math.max(0, cri - dt * 2.5); pulse = Math.max(0, pulse - dt * 4);
        const now = horloge();
        switch (phase) {
          case "larsen": if (dp > 1.6) { larsen = false; dire("Un, deux… Camarades !", t, "jc_micro"); if (V) V.acclamer(0.45); else S("ouais", 0.4); aller("consigne", t); } break;
          case "consigne":
            if (dp > 2.4 && dp - dt <= 2.4) dire("Répétez après moi !", t, "jc_repetez");
            if (dp > 4.2) aller("pret", t);
            break;
          case "slogans": {
            if (attente && now >= attente.quand) { demarrerSlogan(attente.i, attente.debut); attente = null; }
            if (!slo) break;
            // programmer les temps qui arrivent
            while (slo.prochain < TEMPS_SLOGAN && slo.t0 + slo.prochain * slo.b < now + 0.3) { programmerTemps(slo.prochain); slo.prochain++; }
            const n = Math.floor((now - slo.t0) / slo.b);
            if (n !== slo.dernier && now >= slo.t0) { slo.dernier = n; pulse = 1; }
            for (const nt of slo.notes) if (!nt.res && now - nt.t > 0.26) { nt.res = "rate"; nt.tRes = t; notes.rate++; chaleur = Math.max(0, chaleur - 0.006); }
            if (now > slo.fin + 0.2) {
              const i = slo.i + 1;
              if (V) V.acclamer(0.4 + chaleur * 0.5); else S("ouais", chaleur);
              slo = null;
              if (i >= SLOGANS.length) { aller("pressionConsigne", t); Son.ambiance("batucada", true, 0.8, { chaleur: 0.8, tempo: 128 }); }
              else {
                const entre = i === 1 ? ["Plus fort !", "jc_plusfort"] : ["Et maintenant… pour JC !", "ami_pourjc"];
                setTimeout(() => dire(entre[0], tMsgMaintenant(), entre[1]), 900);
                attente = { i, quand: now + 1.2, debut: now + 3.4 };
              }
            }
            break;
          }
          case "pressionConsigne": if (dp > 0.3 && dp - dt <= 0.3) dire("Faites monter la pression !", t, "jc_pression"); if (dp > 2.6) aller("pression", t); break;
          case "pression":
            chaleur = Math.min(1, chaleur + dt * (dp > 5 ? 0.1 : 0.015));
            if (chaleur > 0.86 && palier < 1) { palier = 1; if (V) V.choeur("f_allez", { nombre: 9, vol: 0.9, ecart: 0.12 }); }
            if (chaleur >= 1) {
              aller("boum", t); S("explosion"); if (V) V.acclamer(1); else S("ouais", 1); S("applaudir", 1); flash = 1; vibrer([60, 40, 120]);
              for (let i = 0; i < 120; i++) confettis.push({ x: hasard(0, W), y: hasard(-H * 0.3, 0), vy: hasard(60, 160), vx: hasard(-30, 30), c: ["#ff3b30", "#ffd23a", "#ffffff", "#ff8a3a"][i % 4], r: hasard(0, 6) });
            }
            break;
          case "boum": if (dp > (directCharge ? 0.8 : 4.4)) { aller("charge", t); tCharge = t; S("sirene"); Son.ambiance("batucada", false); Son.regler("manif", { chaleur: 0.3 }); } break;
          case "charge": {
            if (dp > 0.6 && !crs.length) { for (let i = 0; i < 10; i++) crs.push({ cote: i < 5 ? -1 : 1, x: i < 5 ? -40 - (i % 5) * 26 : W + 40 + (i % 5) * 26, y: H * (0.44 + (i % 5) * 0.05), ph: i }); if (V) V.dire("crs_disperse", { vol: 1.1, pan: -0.3 }); }
            crs.forEach((c, i) => { c.x += c.cote * -1 * 42 * dt; c.x = c.cote < 0 ? Math.min(c.x, 64 + (i % 5) * 20) : Math.max(c.x, W - 64 - (i % 5) * 20); });
            if (dp > 1.2 && grenades.length < 5 && Math.random() < dt * 2.4) { const s = Math.random() < 0.5 ? -1 : 1; grenades.push({ x: s < 0 ? 10 : W - 10, y: H * 0.5, vx: -s * hasard(80, 150), vy: -hasard(220, 300), t: 0 }); S("gaz"); }
            for (const gr of grenades) { gr.t += dt; if (gr.t < 1) { gr.vy += 480 * dt; gr.x += gr.vx * dt; gr.y += gr.vy * dt; } else if (Math.random() < dt*8) fumees.ajouter(gr.x + hasard(-14, 14), gr.y, { couleur: "235,235,232", taille: 12, vy: -22, vx: hasard(-26, 19), vie: 3, grossit: 17 }); }
            if (dp > 0.8) for (const g of foule) if (!g.fuite) { g.fuite = t + g.rang*.18 + hasard(0,.64);
              g.sensFuite = (g.x+hasard(-65,65)<W/2) ? -1 : 1; }
            if (dp > 1.4 && dp - dt <= 1.4) S("panique");
            if (dp > 2.6 && dp - dt <= 2.6) dire("Oh oh…", t, "jc_ohoh");
            if (dp > 3.8 && dp - dt <= 3.8) { dire("Tous au métro !", t, "jc_metro"); S("sifflet"); }
            if (dp > 8.2) aller("fin", t);
            break;
          }
          case "fin": break;
        }
        tCourant = t;
        Son.regler("manif", { chaleur: phase === "charge" || phase === "fin" ? 0.25 : phase === "slogans" ? Math.min(0.35, chaleur) : chaleur });
        if ((phase === "slogans" || phase === "pression" || phase === "boum") && chaleur > 0.55) for (const g of foule) if (g.fumi && Math.random() < dt * 10) fumees.ajouter(g.x + 8 + hasard(-3, 3), g.y - g.h * 1.15, { couleur: "225,55,45", taille: g.h * 0.08, vy: -30, vx: 10, vie: 2.2, grossit: 7 });
        fumees.maj(dt);
        // ------------------------------------------------ dessin
        const fuite=phase==="charge"?t-tCharge-4.1:-1;
        const camera=W*lisse((fuite-.67)/1.65), seuil=H*.577;
        ctx.save();
        ctx.translate(camera,0);
        const place=Art.place15;
        if(camera>0){
          // Prolongement de la place à gauche de l'estrade.
          ctx.save();ctx.scale(-1,1);
          ctx.fillStyle="#8f8577";ctx.fillRect(0,0,W,H);
          if(place.naturalWidth)ctx.drawImage(place,place.width*.07,0,place.width*.405,place.height*.535,0,0,W,H*.31+1);
          ctx.fillStyle="rgba(230,70,40,.15)";ctx.fillRect(0,0,W,H*.31);
          Planche.fond(ctx,Art.poste15,3,0,H*.31,W,H*.44);
          ctx.translate(0,H*1.5);ctx.scale(1,-1);
          Planche.fond(ctx,Art.poste15,3,0,H*.31,W,H*.44);
          ctx.restore();
          for(const sens of [-1,1]){
            ctx.save();ctx.globalAlpha=.48;
            Planche.objet(ctx,8,-W*.5+sens*W*.45-W*.4,H*.06-fuite*13,W*.8,H*.41);
            ctx.restore();
          }
          boucheMetro(ctx,W,H,seuil);
        }
        if(place.naturalWidth)ctx.drawImage(place,place.width*.07,0,place.width*.86,place.height*.535,0,0,W,H*.31+1);
        else ctx.drawImage(fond,0,0,W,Math.round(H*.31));
        const rougeCiel = phase === "charge" || phase === "fin" ? 0.15 : chaleur * 0.28;
        ctx.fillStyle = `rgba(230,70,40,${rougeCiel})`; ctx.fillRect(0, 0, W, H * 0.31);
        ctx.fillStyle = "#8f8577"; ctx.fillRect(0, H * 0.31, W, H * 0.44);
        Planche.fond(ctx,Art.poste15,3,0,H*.31,W,H*.44);
        if(Art.renfort15.naturalWidth){
          ctx.save();ctx.globalAlpha*=phase==='charge'?1-lisse(dp/2):phase==='fin'?0:1;
          rangsVisuels.forEach((g,i)=>{
            const k=phase==="charge"?lisse((dp-.32*i)/1.85):0;
            for(const sens of [-1,1])ctx.drawImage(g,sens<0?0:g.width/2,0,g.width/2,g.height,
              (sens<0?0:W/2)+sens*k*W*.54,H*(.26+.034*k),W/2,H*.5);
          });
          ctx.restore()
        }
        if (chaleur > 0.5 && phase !== "charge" && phase !== "fin") { const f = lisse((chaleur - 0.5) / 0.3); brasero(ctx, 26, H * 0.45, 46, t, f); brasero(ctx, W - 26, H * 0.45, 46, t + 1, f); }
        const rythme = slo ? ((now - slo.t0) / slo.b) : t * 1.6;
        const sautFoule = (g) => {
          if (phase === "charge" || phase === "fin") return 0;
          const ch = chaleur - g.seuil;
          return ch > 0.25 ? Math.abs(Math.sin(rythme * Math.PI + g.ph * 0.2)) * g.h * 0.04 * Math.min(1, ch * 2) : 0;
        };
        let fumeeVisible=false;
        for(const g of foule){
          if(!fumeeVisible&&g.rang===3&&phase!=="charge"&&phase!=="fin"){fumees.dessiner(ctx);fumeeVisible=true}
          let x = g.x, y = g.y, alpha = 1, pose = "bas", torseNu = false;
          if (g.fuite && t > g.fuite) {
            const k = t - g.fuite;
            x+=g.sensFuite*k*(99+g.rang*13+g.ph*9);
            y+=k*(g.rang<3?26+g.ph*5:-12+g.ph*3);
            alpha=1-lisse((k-2.25)/.55);
            pose = (g.ph > 3) ? "fuit" : "court";
            if (alpha <= 0) continue;
          } else {
            const ch = chaleur - g.seuil;
            if (g.drapeau && ch > -0.1 && x>g.h*.23 && x+g.h*.42<W) { pose="haut"; Republique.drapeauFO(ctx,x-g.h*.21,y-g.h*.47,g.h*.82,t+g.ph); }
            else if (cri > 0.3 && ch > -0.3) pose = g.ph > 3 ? "poing" : "deuxPoings";
            else if (ch < -0.15) pose = "bas";
            else if (ch < 0.05) pose = "applaudit";
            else if (ch < 0.3) pose = g.ph > 3 ? "poing" : "deuxPoings";
            else if (g.f.tshirtOk && chaleur > 0.78) { pose = "tshirt"; torseNu = true; }
            else pose = g.ph > 2 ? "haut" : "deuxPoings";
          }
          const batt = slo ? 0.5 + 0.5 * Math.cos(rythme * Math.PI * 2) : undefined;
          Figurant.dessiner(ctx, g.f, { x, y, h: g.h, pose, temps: t, alpha, torseNu, sens: g.fuite && t > g.fuite ? g.sensFuite : 1, saut: sautFoule(g) + cri * g.h * 0.015, battement: batt, bouche: cri > 0.2 ? 0.9 : chaleur > g.seuil ? 0.3 + 0.7 * Math.abs(Math.sin(t * 5 + g.ph)) : 0 });
          if (g.fumi && chaleur > 0.55 && !(g.fuite && t > g.fuite)) { const fx = x + 8, fy = y - g.h * 1.12 - sautFoule(g); ctx.fillStyle = "#ff3b26"; ctx.beginPath(); ctx.arc(fx, fy, 3 + Math.random() * 2, 0, 7); ctx.fill(); const gl = ctx.createRadialGradient(fx, fy, 0, fx, fy, 22); gl.addColorStop(0, "rgba(255,80,40,0.6)"); gl.addColorStop(1, "rgba(255,80,40,0)"); ctx.fillStyle = gl; ctx.fillRect(fx - 22, fy - 22, 44, 44); }
        }
        if (phase !== "charge" && phase !== "fin") Figurant.banderole(ctx, W * 0.18, W * 0.82, H * 0.3 + 6, 24, "FORCE OUVRIÈRE", t);
        // CRS et grenades
        for (const c of crs) Figurant.crs(ctx, c.x, c.y, 70 + (c.y - H * 0.44) * 0.22, t, { sens: c.cote > 0 ? -1 : 1, phase: c.ph });
        for (const gr of grenades) if (gr.t < 1) { ctx.fillStyle = "#444"; ctx.beginPath(); ctx.arc(gr.x, gr.y, 4, 0, 7); ctx.fill(); }
        if (phase === "charge" || phase === "fin") {
          for(const gr of grenades){
            const age=gr.t-1;
            if(age<0)continue;
            const r=40+125*lisse(age/2);
            ctx.save();ctx.globalAlpha=.65*lisse(age/.6);
            Planche.objet(ctx,8,gr.x-r*.56+Math.sin(age*2)*10,gr.y-r*.94,r,r);
            ctx.restore();
          }
          fumees.dessiner(ctx);
        }
        // gyrophares
        if(phase!=='charge'&&phase!=='fin'){
          for(const sens of [-1,1]){
            const fx=sens<0?22:W-22, fy=H*.718;
            brasero(ctx,fx,fy,65,t+sens,.65+chaleur*.35);
            ctx.save();
            for(let j=0;j<8;j++){
              const u=(t*.37+j/8)%1, r=33+u*87;
              ctx.globalAlpha=Math.sin(Math.PI*u)*(.29+.27*chaleur);
              ctx.drawImage(bouffee("230,54,30"),fx-r/2-sens*u*26+Math.sin(u*6+t)*10,fy-75-u*H*.27-r/2,r,r);
            }
            ctx.restore()
          }
        }
        // l'estrade
        const yE = H * 0.74;
        if(Art.scene15.naturalWidth){
          Planche.fond(ctx,Art.scene15,1,0,yE,W,H-yE);
        }else{
        ctx.fillStyle = "#6b4a30"; ctx.fillRect(0, yE, W, H - yE);
        ctx.fillStyle = "#7c5838"; for (let y = yE + 10; y < H; y += 20) ctx.fillRect(0, y, W, 2);
        ctx.fillStyle = "#4e3422"; ctx.fillRect(0, yE, W, 6);
        }
        const yJ = H * 0.975, hJ = Math.min(205, H * 0.23);
        // Une fois sur les pavés, JC passe derrière l'enceinte gauche.
        if(fuite>=1.05) courir(ctx,W,H,fuite,seuil,hJ);
        const boom = Math.max(saut, cri, pulse * 0.6);
        if(Art.service15.naturalWidth){
          const k=Art.service15.naturalWidth/380, h=Math.min(H*.211,W*.43), w=h*.47;
          for(const sens of [-1,1]){
            const x=sens<0?w*.61:W-w*.61, y=yE+H*.129;
            ombre(ctx,x,y-3,w*.66,w*.14,.55);
            ctx.drawImage(Art.service15,(sens<0?135:192)*k,7*k,55*k,115*k,x-w/2,y-h,w,h);
          }
        }else{
        for (const s of [-1, 1]) { const x = W / 2 + s * 150; ctx.fillStyle = "#1e1f24"; ctx.beginPath(); ctx.roundRect(x - 26, yE - 40, 52, 92, 6); ctx.fill(); ctx.fillStyle = "#3a3c44"; ctx.beginPath(); ctx.arc(x, yE - 12, 16 + boom * 3, 0, 7); ctx.arc(x, yE + 30, 12 + boom * 3, 0, 7); ctx.fill(); }
        }
        // le micro
        const xMicro = W / 2 + 19, yMicro = H * 0.77;
        if (jcX < 200) { ctx.strokeStyle = "#222"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2 + 44, yJ); ctx.lineTo(W / 2 + 44, H * 0.79); ctx.lineTo(W / 2 + 22, H * 0.772); ctx.stroke(); ctx.fillStyle = "#333"; ctx.beginPath(); ctx.ellipse(xMicro, yMicro, 7, 10, -0.6, 0, 7); ctx.fill(); }
        if(jcX<200)Planche.service(ctx,2,xMicro-10,yMicro-15,20,36);
        // JC
        if(fuite>=0 && fuite<1.05) courir(ctx,W,H,fuite,seuil,hJ);
        else if(fuite<0) {
          ombre(ctx,jcX,yJ,hJ*.21,hJ*.035,.35);
          if(phase==="charge"&&t-tCharge>=2.6)jcFace(ctx,jcX,yJ,hJ,{rouge:.5,t});
          else jcDos(ctx,W/2,yJ-saut*14,hJ,{angle:Math.sin(t*3)*.02-saut*.04});
        }
        // confettis
        for (const c of confettis) { c.y += c.vy * dt; c.x += c.vx * dt + Math.sin(t * 3 + c.r) * 0.5; ctx.fillStyle = c.c; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(t * 4 + c.r); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore(); }
        ctx.restore();
        if(phase==="charge"){
          reflets(ctx,W,H,t-tCharge);
          if(msg&&t-tMsg<1.5){
            const u=lisse(fuite/.94);
            bulleDans(ctx,W,msg,jcX-W*.09*u+camera,yJ-hJ-25-H*.235*u,1,16);
          }
          if(fuite>3.55){
            ctx.fillStyle="rgba(240,240,238,"+lisse((fuite-3.55)/.54)+")";
            ctx.fillRect(0,0,W,H);
          }
        }
        // manomètre
        if (phase !== "charge" && phase !== "fin") manometre(ctx, 64, 92, 46, chaleur, t);
        // ------------------------------------------------ la piste du rythme
        const yPiste = H * 0.705, G = window.Guide;
        if (phase === "consigne" || phase === "pret" || phase === "slogans") piste(ctx, W, yPiste, now, t, dp);
        // consignes et messages
        const yC = H * 0.705;
        if (phase === "micro") {
          pilule(ctx, "Tape sur le micro pour l'allumer", W / 2, H * 0.62, { taille: 14, alpha: 0.75 + 0.25 * Math.sin(t * 5) });
          if (G && dp > 0.6) G.main(ctx, xMicro, yMicro, { geste: "tap", t, taille: 58 });
        }
        if (phase === "larsen" && larsen) { ctx.fillStyle = `rgba(255,255,255,${0.15 * Math.abs(Math.sin(t * 40))})`; ctx.fillRect(0, 0, W, H); pilule(ctx, "Iiiiiiiiiiiih !", W / 2, yC, { taille: 16, gras: 900, fond: "#ffe2dc" }); }
        if ((phase === "consigne" || phase === "pret" || phase === "larsen" || phase === "slogans" || phase === "pressionConsigne") && msg && t - tMsg < 1.9)
          bulleDans(ctx, W, msg, W / 2, H * 0.8, lisse((t - tMsg) / 0.2) * (1 - lisse((t - tMsg - 1.6) / 0.3)), 16);
        if (phase === "pressionConsigne") {
          pilule(ctx, "Tape le plus vite possible !", W / 2, H * 0.62, { taille: 15, fond: "#ffe2dc", gras: 900, alpha: lisse((dp - 0.6) / 0.3) });
          if (G && dp > 0.8) G.main(ctx, W / 2, H * 0.68, { geste: "tap", t: t * 2, taille: 60 });
        }
        if (phase === "pression") {
          pilule(ctx, "TAPE ! TAPE ! TAPE !", W / 2, yC, { taille: 18 + saut * 3, fond: "#ffcf3a", couleur: "#5a1200", gras: 900 });
          if (G && dp < 3 && tapsPression < 6) G.main(ctx, W / 2 + 70, yC + 10, { geste: "tap", t: t * 2.2, taille: 52 });
        }
        if (phase === "boum" && !directCharge) {
          const a = lisse((dp - 0.4) / 0.4);
          const parfaits = notes.parfait, reussis = notes.parfait + notes.bien;
          const titre = parfaits >= 16 ? "Tribun légendaire" : reussis >= 16 ? "Roi de République" : "Le camarade qui chauffe";
          pilule(ctx, "La foule est BOUILLANTE !", W / 2, H * 0.6, { taille: 20, alpha: a, fond: "#ffcf3a", couleur: "#5a1200", gras: 900 });
          pilule(ctx, `« ${titre} » · ${reussis} / 24 en rythme`, W / 2, H * 0.6 + 40, { taille: 14, alpha: lisse((dp - 1) / 0.4) });
        }
        if (phase === "charge" && t - tCharge < 2.4) pilule(ctx, "Les CRS chargent !", W / 2, H * 0.16, { taille: 17, fond: "#dfe7ff", couleur: "#14306b", gras: 900, alpha: lisse((t - tCharge - 0.3) / 0.3) });
        if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`; ctx.fillRect(0, 0, W, H); }
        voile(ctx, W, H, 1 - lisse(t / 0.6));
        if (phase === "fin") { ctx.fillStyle = "rgb(240,240,238)"; ctx.fillRect(0, 0, W, H); Son.ambiance("manif", false); e.terminer(notes.parfait); }
      },
    });
    function tMsgMaintenant() { return tCourant; }

    // ---- La piste : les bulles glissent vers le cercle (le mégaphone) ----
    function piste(ctx, W, y, now, t, dp) {
      const xT = 66, pas = 74, hP = 66;
      const S0 = SLOGANS[slo ? slo.i : attente ? attente.i : 0];
      const apparition = phase === "slogans" ? 1 : lisse(dp / 0.4);
      ctx.save(); ctx.globalAlpha = apparition;
      // le bandeau
      ctx.fillStyle = "rgba(14,10,18,0.82)"; ctx.beginPath(); ctx.roundRect(10, y - hP / 2, W - 20, hP, 22); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.moveTo(xT + 30, y); ctx.lineTo(W - 20, y); ctx.stroke(); ctx.setLineDash([]);
      // la cible : un cercle avec un mégaphone, qui bat la mesure
      const rC = 27 + pulse * 4;
      ctx.fillStyle = "rgba(255,210,58,0.16)"; ctx.beginPath(); ctx.arc(xT, y, rC, 0, 7); ctx.fill();
      ctx.strokeStyle = "#ffd23a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(xT, y, rC, 0, 7); ctx.stroke();
      megaphone(ctx, xT, y, 15);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (slo) {
        const b = slo.b;
        for (let n = 0; n < TEMPS_SLOGAN; n++) {
          const tn = slo.t0 + n * b, x = xT + ((tn - now) / b) * pas;
          if (x < -30 || x > W + 40) continue;
          if (n < 4) {                                           // le décompte
            const passe = x < xT - 2;
            ctx.fillStyle = passe ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.85)";
            ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
            ctx.fillStyle = "#1a1420"; ctx.font = `900 14px ${POLICE}`; ctx.fillText(String(n + 1), x, y + 1);
            continue;
          }
          const rel = n - 4, rep = Math.floor(rel / 8), k = rel % 8;
          if (k < 4) {                                            // la syllabe de JC (à taper)
            const nt = slo.notes.find((q) => q.rep === rep && q.k === k), s = S0.sylls[k];
            let a = 1, sc = 1, fond = "#ffd23a", texte = "#2b1a00", xx = x;
            if (nt && nt.res === "rate") { fond = "#6c6470"; texte = "#d8d2dc"; a = Math.max(0, 1 - (t - nt.tRes) * 1.5); }
            else if (nt && nt.res) { const k2 = (t - nt.tRes) / 0.35; if (k2 > 1) continue; sc = 1 + k2 * 0.7; a = 1 - k2; fond = nt.res === "parfait" ? "#6dfca0" : "#ffe68a"; xx = xT; }
            if (a <= 0) continue;
            ctx.save(); ctx.globalAlpha *= a; ctx.translate(xx, y); ctx.scale(sc, sc);
            if (s[1] === "clap" && !(nt && nt.res)) fond = "#ff9a3a";
            {
              ctx.font = `900 ${s[0].length > 4 ? 14 : 17}px ${POLICE}`;
              const w = Math.max(42, ctx.measureText(s[0]).width + 22);
              ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.roundRect(-w / 2, -18, w, 40, 20); ctx.fill();
              ctx.fillStyle = fond; ctx.beginPath(); ctx.roundRect(-w / 2, -20, w, 40, 20); ctx.fill();
              ctx.fillStyle = texte; ctx.fillText(s[0], 0, 1);
            }
            ctx.restore();
          } else {                                                // la réponse de la foule (automatique)
            const s = S0.sylls[k - 4], passe = x < xT;
            ctx.save(); ctx.globalAlpha *= passe ? Math.max(0, 1 - (xT - x) / 50) : 0.85;
            ctx.fillStyle = "#c4211c";
            { ctx.font = `800 12px ${POLICE}`; const w = Math.max(30, ctx.measureText(s[0]).width + 14); ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 13); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(s[0], x, y + 1); }
            ctx.restore();
          }
        }
        // à qui de crier ? (étiquette au-dessus de la piste)
        const n = (now - slo.t0) / b, rel = n - 4, k = rel - Math.floor(rel / 8) * 8;
        const tour = n < 3.5 ? "pret" : rel >= 15.5 ? "fin" : k >= 3.5 && k < 7.5 ? "foule" : "toi";
        const etiq = tour === "pret" ? "Prépare-toi…" : tour === "toi" ? "À TOI !" : tour === "foule" ? "LA FOULE RÉPOND" : "";
        if (etiq) { ctx.font = `900 12px ${POLICE}`; ctx.textAlign = "left"; ctx.fillStyle = tour === "foule" ? "#ff9a8a" : "#ffd23a"; ctx.fillText(etiq, 22, y - hP / 2 - 9); }
        // les paroles du slogan, en grand (la syllabe en cours s'allume)
        const actif = rel >= -0.5 && rel < 15.5 ? Math.round(k) % 4 : -1;
        paroles(ctx, W, y - hP / 2 - 38, S0.texte, actif, tour === "foule" ? "#ff8a7a" : "#ffd23a", Math.abs(n - Math.round(n)) < 0.25);
      } else {
        // avant de commencer (ou entre deux slogans) : les paroles et les bulles qui attendent
        ctx.font = `900 17px ${POLICE}`;
        S0.sylls.forEach((s, i) => {
          const x = xT + (i + 1.2) * 68;
          ctx.fillStyle = s[1] === "clap" ? "#ff9a3a" : "#ffd23a"; const w = Math.max(42, ctx.measureText(s[0]).width + 22); ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 40, 20); ctx.fill(); ctx.fillStyle = "#2b1a00"; ctx.fillText(s[0], x, y + 1);
        });
        paroles(ctx, W, y - hP / 2 - 38, S0.texte, -1, "#ffd23a", false);
      }
      // les « Parfait ! / Bien ! » au-dessus de la cible
      popups = popups.filter((p) => t - p.t < 0.7);
      for (const p of popups) { const k = (t - p.t) / 0.7; pilule(ctx, p.txt, xT + 44, y + hP / 2 + 16 + k * 8, { taille: 13, alpha: 1 - lisse((k - 0.6) / 0.4), fond: "#1a1420", couleur: p.c, gras: 900 }); }
      ctx.restore();
      // consignes
      const G = window.Guide;
      if (phase === "consigne" || phase === "pret") {
        pilule(ctx, "Tape quand une bulle jaune arrive dans le cercle", W / 2, y - hP / 2 - 82, { taille: 13, alpha: lisse((dp - 0.3) / 0.4) });
        pilule(ctx, "JC crie la syllabe… et la foule répond !", W / 2, y - hP / 2 - 118, { taille: 13, alpha: lisse((dp - 0.9) / 0.4), fond: "#ffe2dc", couleur: "#7a1a10" });
        if (G) G.main(ctx, xT, y, { geste: "tap", t, taille: 54, alpha: lisse((dp - 0.6) / 0.4) });
        if (phase === "pret") pilule(ctx, "Prêt ? Tape pour commencer !", W / 2, y + hP / 2 + 26, { taille: 15, fond: "#ffcf3a", couleur: "#3a2600", gras: 900, alpha: 0.94 + 0.06 * Math.sin(t * 5) });
      } else if (phase === "slogans" && slo && slo.i === 0 && !aTape && G) {
        // la main tape pile sur les temps tant que le joueur n'a rien réussi
        G.main(ctx, xT, y, { geste: "tap", t: ((now - slo.t0) / slo.b + 0.55) / 1.25, taille: 54 });
      }
    }
    function paroles(ctx, W, yL, mots, actif, couleur, allume) {
      ctx.save();
      ctx.font = `900 22px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const largeurs = mots.map((m) => ctx.measureText(m).width + 14), total = largeurs.reduce((a, c) => a + c, 0);
      ctx.fillStyle = "rgba(14,10,18,0.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - total / 2 - 14, yL - 20, total + 28, 40, 20); ctx.fill();
      let xx = W / 2 - total / 2;
      mots.forEach((m, i) => {
        const c = i === actif ? couleur : "rgba(255,255,255,0.75)";
        ctx.save(); ctx.translate(xx + largeurs[i] / 2, yL + 1); if (i === actif && allume) ctx.scale(1.18, 1.18);
        ctx.fillStyle = m === "CLAP !" && i !== actif ? "rgba(255,170,90,0.9)" : c; ctx.fillText(m, 0, 0);
        ctx.restore();
        xx += largeurs[i];
      });
      ctx.restore();
    }
  }
  function manometre(ctx, x, y, r, v, t) {
    ctx.save();
    ctx.fillStyle = "#1c1d22"; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, 7); ctx.fill();
    ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    Planche.service(ctx,8,x-r-9,y-r-9,r*2+18,r*2+18);
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    const zones = [["#7ec8e3", 0, 0.3], ["#ffd23a", 0.3, 0.6], ["#ff8a3a", 0.6, 0.85], ["#ff3b30", 0.85, 1]];
    for (const [c, d, f] of zones) { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, r - 8, a0 + (a1 - a0) * d, a0 + (a1 - a0) * f); ctx.stroke(); }
    const tremble = v > 0.95 ? Math.sin(t * 50) * 0.04 : 0, a = a0 + (a1 - a0) * v + tremble;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12)); ctx.stroke();
    ctx.fillStyle = "#c4211c"; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = `800 9px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PRESSION", x, y + r * 0.45);
    const mot = v < 0.3 ? "Tiède" : v < 0.6 ? "Chaud" : v < 0.85 ? "Brûlant" : "BOUILLANT";
    ctx.fillStyle = "#fff"; ctx.font = `900 12px ${POLICE}`; ctx.fillText(mot, x, y + r + 18);
    ctx.restore();
  }


  window.Republique = Object.assign(window.Republique || {}, { estrade });
})();
