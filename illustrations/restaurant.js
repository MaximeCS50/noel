// =====================================================================
//  LE RESTAURANT À SAINT-MICHEL (Claude) — JC, Nénette, Maxime… et Lila.
//   Restaurant.repas  : « Protège tes frites ! » (Lila veut lui « mettre une patate »)
//   Restaurant.sortie : les quatre sortent au bord de la Seine, devant Notre-Dame,
//                       et descendent dans le métro Saint-Michel.
//  Personnages : images de Codex (Art.papa, Art.nenette, Maxime, Lila).
//  Décor, mains et assiette dessinés au code (remplaçables par des images).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, ombre, POLICE } = window.Atelier;

  // Une bulle de dialogue qui reste entière dans l'écran (texte réduit si la phrase est très longue)
  function bulleDans(ctx, W, txt, x, y, a, taille = 14) {
    ctx.save(); ctx.font = `800 ${taille}px ${POLICE}`; const larg = ctx.measureText(txt).width + 26; ctx.restore();
    const k = larg > W - 16 ? (W - 16) / larg : 1, demi = Math.min(larg, W - 16) / 2 + 4;
    bulle(ctx, txt, limite(x, demi, W - demi), y, a, taille * k);
  }
  const S = (n, ...a) => window.Son && Son.jouer(n, ...a);
  const hasard = (a, b) => a + Math.random() * (b - a);
  const choisir = (a) => a[Math.floor(Math.random() * a.length)];

  // ------------------------------------------------------------------
  //  Notre-Dame de nuit, éclairée (silhouette simplifiée)
  // ------------------------------------------------------------------
  function notreDame(c, x, base, h, t = 0) {
    const u = h / 100;
    c.save(); c.translate(x, base);
    const lum = "#efd29a", ombreF = "#c9a76c", noir = "#3b2a1c";
    const g = c.createRadialGradient(0, -50 * u, 10 * u, 0, -50 * u, 90 * u);
    g.addColorStop(0, "rgba(255,210,140,0.35)"); g.addColorStop(1, "rgba(255,210,140,0)");
    c.fillStyle = g; c.fillRect(-100 * u, -140 * u, 200 * u, 150 * u);
    // flèche et toit
    c.fillStyle = ombreF; c.beginPath(); c.moveTo(36 * u, -66 * u); c.lineTo(39 * u, -118 * u); c.lineTo(42 * u, -66 * u); c.fill();
    c.fillStyle = ombreF; c.fillRect(30 * u, -50 * u, 44 * u, 50 * u);
    c.fillStyle = "#6d6a70"; c.beginPath(); c.moveTo(30 * u, -50 * u); c.lineTo(34 * u, -60 * u); c.lineTo(70 * u, -60 * u); c.lineTo(74 * u, -50 * u); c.fill();
    c.fillStyle = "#4a3320"; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect((40 + i * 9) * u, -40 * u, 4 * u, 14 * u, [2 * u, 2 * u, 0, 0]); c.fill(); }
    // tours et façade
    c.fillStyle = lum;
    c.fillRect(-36 * u, -92 * u, 25 * u, 92 * u); c.fillRect(11 * u, -92 * u, 25 * u, 92 * u);
    c.fillRect(-11 * u, -66 * u, 22 * u, 66 * u);
    c.fillStyle = ombreF; c.fillRect(-36 * u, -92 * u, 25 * u, 3 * u); c.fillRect(11 * u, -92 * u, 25 * u, 3 * u);
    c.fillRect(-36 * u, -44 * u, 72 * u, 3 * u); c.fillRect(-36 * u, -66 * u, 72 * u, 2.5 * u);
    // baies des tours
    c.fillStyle = noir;
    for (const tx of [-23.5, 23.5]) for (const dx of [-5, 5]) { c.beginPath(); c.roundRect((tx + dx - 2.6) * u, -87 * u, 5.2 * u, 17 * u, [2.6 * u, 2.6 * u, 0, 0]); c.fill(); }
    // galerie
    for (let i = 0; i < 12; i++) { c.fillRect((-34 + i * 6) * u, -63 * u, 2.6 * u, 8 * u); }
    // rosace
    c.fillStyle = "#4a3320"; c.beginPath(); c.arc(0, -52 * u, 8 * u, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,200,120,0.7)"; c.lineWidth = 0.8 * u;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, -52 * u); c.lineTo(Math.cos(a) * 8 * u, -52 * u + Math.sin(a) * 8 * u); c.stroke(); }
    // trois portails
    c.fillStyle = noir;
    for (const px of [-23.5, 0, 23.5]) { c.beginPath(); c.moveTo((px - 6) * u, 0); c.lineTo((px - 6) * u, -24 * u); c.quadraticCurveTo(px * u, -34 * u, (px + 6) * u, -24 * u); c.lineTo((px + 6) * u, 0); c.fill(); }
    c.fillStyle = "rgba(255,230,170,0.25)"; c.fillRect(-36 * u, -92 * u, 6 * u, 92 * u);
    c.restore();
  }
  function cielNuit(c, W, y0, y1, t) {
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#0c1430"); g.addColorStop(1, "#2a2f5a");
    c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
    c.fillStyle = "#fff";
    for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = y0 + ((i * 53) % Math.max(1, (y1 - y0) * 0.6)); c.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t * 0.8 + i)); c.fillRect(x, y, 1.6, 1.6); }
    c.globalAlpha = 1;
    c.fillStyle = "#f6f1dc"; c.beginPath(); c.arc(W * 0.86, y0 + 24, 11, 0, 7); c.fill();
  }

  // ------------------------------------------------------------------
  //  Les quatre personnages
  // ------------------------------------------------------------------
  function lila(ctx,o){
    const p=(o.pas||0)*1.7+16;
    const n=o.vue==='dos'?(o.x>128?3:2):o.marche?4+(Math.floor(p)%4+4)%4:1;
    const y=o.y-(o.marche?Math.abs(Math.sin(p*Math.PI/2))*4:Math.sin(o.temps*2)*1.3);
    if(!Planche.perso(ctx,Art.lila15,n,o.x,y,o.h,1,o.alpha??1)&&window.Lila)Lila.dessiner(ctx,o);
  }
  function maxime(ctx, o) { if (window.Maxime) return Maxime.dessiner(ctx, o); }

  // Une main (et son bras) qui vient du bord : de (ex, ey) jusqu'à (x, y)


  // Les poignets et les points de contact sont repérés sur les quatre poses.
  function mancheBras(c,x,y,fin,largeur,ton){
    const clair=ton==="#f4f4f2", bleu=ton==="#8b93c9";
    const g=c.createLinearGradient(0,y-largeur,0,y+largeur);
    const tons=clair?["#c9b9ac","#fff9e9","#ecdfcb","#b6a398"]:
      bleu?["#536392","#aebee9","#8095d0","#485783"]:["#181729","#4c4957","#302f3e","#171726"];
    tons.forEach((v,i)=>g.addColorStop(i/3,v));
    c.beginPath();c.moveTo(fin,y-largeur-4);c.lineTo(x,y-largeur);
    c.lineTo(x,y+largeur);c.lineTo(fin,y+largeur+4);c.closePath();
    c.fillStyle=g;c.fill();c.strokeStyle=clair?"#72534a":tons[0];c.lineWidth=1.2;c.stroke();
  }

  function bras(c,ex,ey,x,y,{manche,ouverte=1,rouge=0,frite=null,clap=false}){
    const img=Guide.poses;
    if(!img.naturalWidth) return;
    c.save();c.translate(x,y);
    c.shadowColor="#411c1644";c.shadowBlur=5;c.shadowOffsetY=4;
    if(clap){
      c.save();c.rotate(-Math.PI/2);
      mancheBras(c,-55,0,-500,11,manche);c.restore();
      c.drawImage(img,125,510,380,700,-32,-39,52.4,96.6);
      c.restore();return;
    }
    const a=Math.atan2(y-ey,x-ex), miroir=ex>x?-1:1;
    c.rotate(a);c.scale(1,miroir);
    const prise=1-ouverte, recul=Math.sin(Math.PI*Math.min(1,(1-rouge)*5));
    const distance=Math.hypot(y-ey,x-ex);
    const levee=Math.sin(Math.min(1,distance/170)*Math.PI)*ouverte;
    c.translate(0,-5*levee-6*recul);
    c.rotate(.115-.08*levee-.24*recul);
    const z=manche==="#f4f4f2"?.15:.162;
    const poignet=(82-553)*z;
    mancheBras(c,poignet,(335-250-prise*25)*z,Math.min(poignet-10,-distance-34),z*72,manche);
    if(frite) dessinerFrite(c,0,0,frite.l,miroir*(frite.a-a)-.115,9);
    c.scale(z,z);
    if(prise>.78){
      c.drawImage(img,650,110,550,320,-514,-165,550,320);
    }else{
      // Flexion de la dernière articulation de l'index puis contact avec le pouce.
      c.translate(-553,-250-prise*25);
      c.save();c.beginPath();c.rect(0,0,501,440);c.rect(501,248,112,192);c.clip();
      c.drawImage(img,20,110,594,320,20,110,594,320);c.restore();
      c.shadowColor="transparent";
      c.translate(501,173);c.rotate(.66*prise);
      c.drawImage(img,494,120,116,117,-7,-53,116,117);
    }
    c.restore();
  }

  function impact(c,p,k){
    c.save(); c.translate(p.x,p.y);
    if(p.touche){
      c.save(); c.globalAlpha=1-lisse((k-.45)/.55);
      for(let i=0;i<11;i++){
        c.rotate(Math.PI*2/11);
        const r=24+32*k;
        c.fillStyle=i%2?"#fff6cd":"#ffc232";
        c.beginPath();c.moveTo(r,-3);c.lineTo(r+17*(1-k),0);c.lineTo(r,3);c.fill();
      }
      c.restore();
    }
    c.save(); c.globalAlpha=1-lisse((k-.45)/.55);
    const h=12+76*k*k*k-8*Math.sin(k*Math.PI*2);
    c.translate(0,h); c.rotate(-.16+.24*k);
    const z=1+.13*Math.sin(k*7); c.scale(z,z);
    bras(c,0,490,0,-12,{manche:"#8b93c9",peau:"#edb38c",ouverte:1,clap:true});
    c.restore();
    if(p.touche){
      c.globalAlpha=1-lisse((k-.65)/.35);c.translate(0,-38-18*k);c.rotate(-.14);
      const z=.82+.29*Math.sin(Math.min(1,k*3)*Math.PI)+.18*k;c.scale(z,z);
      c.font="1000 23px Sora, sans-serif";c.textAlign="center";c.lineJoin="round";
      c.strokeStyle="#fff6d8";c.lineWidth=8;c.strokeText("PAF !",0,0);
      c.strokeStyle="#592636";c.lineWidth=5;c.strokeText("PAF !",0,0);
      c.fillStyle="#ffcf39";c.fillText("PAF !",0,0);
    }
    c.restore();
  }

  function dessinerFrite(ctx, x, y, l, a, epais = 9) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        if(Art.objets15.naturalWidth){
          ctx.shadowColor='#5023066b';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
          const largeur=l>75?l*1.03:l*1.26;Planche.objet(ctx,Math.abs(a)>.5?0:1,-largeur/2,-epais*.79,largeur,epais*1.58);
        }else{
    ctx.fillStyle = "#f2c14e"; ctx.strokeStyle = "#c98f23"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(-l / 2, -epais / 2, l, epais, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,240,180,0.7)"; ctx.fillRect(-l / 2 + 3, -epais / 2 + 1, l - 8, 1.6);
        }
    ctx.restore();
  }

  // ==================================================================
  //  LE REPAS — « Protège tes frites ! »
  // ==================================================================
  const MANCHES = [
    { titre: "Manche 1 · Lila a faim", essais: 4, vitesse: 75, feinte: 0, qui: ["lila"] },
    { titre: "Manche 2 · Lila est rusée", essais: 5, vitesse: 115, feinte: 0.45, qui: ["lila"], ruse: 2 },
    { titre: "Manche 3 · Maxime s'en mêle !", essais: 6, vitesse: 120, feinte: 0.3, qui: ["lila", "max"] },
  ];
  function repas(zone) {
    let fond = null, Hc = 0;
    let phase = "intro", tP = 0, iM = 0, essais = 0, frites = [], mains = [], sauvees = 0, volees = 0, tapes = 0;
    let bloque = 0, claque = null, paroles = [], tNow = 0, ruse = null, regarde = -9;
    let lilaX = -50, lilaAssise = false, tug = 0, crac = -1, tugFin = -1;
    Son.musique("bistrot", { vol: 0.5 });
    Son.ambiance("brasserie", true, 0.9);
    const aller = (p, t) => { phase = p; tP = t; };
    const dire = (qui, txt, duree = 2, id) => {
      paroles = paroles.filter((p) => p.qui !== qui); paroles.push({ qui, txt, t: tNow, duree });
      if (id && window.Voix) Voix.dire(id, { pan: qui === "lila" ? -0.25 : qui === "max" ? 0.35 : qui === "nenette" ? -0.4 : 0 });
    };
    // choisir une réplique au hasard : [texte, voix]
    const replique = (qui, liste, duree) => { const [txt, id] = choisir(liste); dire(qui, txt, duree, id); };
    // 16 frites sur la moitié gauche de l'assiette
    function servir(pl) {
      frites = [];
      for (let i = 0; i < 16; i++) {
        const a = hasard(-0.9, 0.9) + (i % 2 ? Math.PI / 2 : 0), r = Math.sqrt(Math.random()) * pl.r * 0.36;
        const an = hasard(0, Math.PI * 2);
        frites.push({ x: pl.x - pl.r * 0.3 + Math.cos(an) * r, y: pl.y - pl.r * 0.05 + Math.sin(an) * r * 0.9, a, l: hasard(34, 46), la: true, x0: 0, y0: 0 });
      }
      frites.forEach((f) => { f.x0 = f.x; f.y0 = f.y; });
    }
    function nouvelleMain(qui, t, pnl, delai = hasard(0.5, 1.4)) {
      const cote = qui === "max" ? 1 : -1;
      return { qui, cote, etat: "attente", t0: t + delai, x: 0, y: 0, ex: cote < 0 ? pnl.x - 30 : pnl.x + pnl.w + 30, ey: hasard(pnl.y + pnl.h * 0.25, pnl.y + pnl.h * 0.85), cible: null, frite: null, rouge: 0, feinte: false };
    }
    const libres = () => frites.filter((f) => f.la && !mains.some((m) => m.cible === f));
    Restaurant.etat = () => ({ phase, iM, mains, sauvees, volees, tapes, tug, frites: frites.filter((f) => f.la).length });   // pour les tests
    return lancerScene(zone, {
      appui(p, e) {
        const t = e.t;
        if (phase === "finale") { tug = Math.min(1, tug + 0.075); S("pression", Math.round(tug * 20)); vibrer(8); claque = { x: p.x, y: p.y, t, touche: false }; return; }
        if (phase !== "jeu") return;
        // la ruse de Lila : le bouton « Regarder Notre-Dame »
        if (ruse && ruse.bouton && Math.hypot(p.x - ruse.bouton.x, p.y - ruse.bouton.y) < 70) { regarde = t; ruse.bouton = null; S("pop"); dire("lila", "Hi hi hi…", 1.6, "lila_hihi"); return; }
        if (t < bloque || t - regarde < 1.8) return;
        let touche = null;
        for (const m of mains) { if (m.etat === "attente" || m.etat === "fuite" || m.etat === "fini") continue; if (Math.hypot(p.x - m.x, p.y - m.y) < 48) { touche = m; break; } }
        claque = { x: p.x, y: p.y, t, touche: !!touche };
        if (touche) {
          tapes++; S("paf"); vibrer(30);
          if (touche.frite) { touche.frite.la = true; touche.frite.x = touche.frite.x0; touche.frite.y = touche.frite.y0; touche.frite = null; }
          touche.ouverteAvant = touche.etat==="approche"; touche.etat = "fuite"; touche.rouge = 1; touche.cible = null;
          if (!window.Voix) setTimeout(() => S("aie"), 120);
          if (ruse && touche === ruse.main) { ruse.dejoue = true; ruse.bouton = null; dire("lila", "Pfff… il est trop fort !", 2, "lila_tropfort"); }
          else if (touche.qui === "max") replique("max", [["Eh ! Je suis ton fils !", "max_fils"], ["Aïe ! Radin !", "max_radin"], ["Juste une, papa !", "max_une"]]);
          else replique("lila", [["Aïe !", "lila_aie"], ["Radin !", "lila_radin"], ["Rooh, une seule !", "lila_une"], ["T'es pas drôle !", "lila_pasdrole"], ["Méchant !", "lila_mechant"]]);
          if (Math.random() < 0.3) setTimeout(() => dire("nenette", "Ha ha ha !", 1.4, "nen_rire"), 900);
        } else { bloque = t + 0.35; S("clac"); }
      },
      dessin(ctx, e, dt) {
        const { W, H, t } = e, dp = t - tP; tNow = t;
        const yS = Math.round(H * 0.45);
        const pnl = { x: 12, y: yS + 8, w: W - 24, h: H - yS - 22 };
        const pl = { x: W / 2, y: pnl.y + pnl.h * 0.54, r: Math.min(150, pnl.h * 0.37, W * 0.4) };
        if (!fond || Hc !== H) { Hc = H; fond = decorSalle(W, yS); }
        if (!frites.length) servir(pl);
        logique(t, dp, dt, { W, H, pnl, pl, yS });
        // ------------------------------------------------ la salle
        if(Art.bistro15.naturalWidth){
          Planche.fond(ctx,Art.bistro15,0,0,0,W,yS);
          if(ruse?.bouton){ctx.fillStyle='rgba(255,195,68,'+(.11+.09*Math.sin(t*7))+')';ctx.fillRect(188,0,202,yS*.68)}
        }else{
        ctx.drawImage(fond, 0, 0, W, yS);
        // la fenêtre : Notre-Dame qui brille (plus fort pendant la ruse)
        const fx = 214, fy = 34, fw = 160, fh = yS * 0.42;
        ctx.save(); ctx.beginPath(); ctx.rect(fx, fy, fw, fh); ctx.clip();
        cielNuit(ctx, W, fy, fy + fh, t);
        notreDame(ctx, fx + fw * 0.5, fy + fh * 0.86, fh * 0.75, t);
        ctx.fillStyle = "#16244a"; ctx.fillRect(fx, fy + fh * 0.86, fw, fh * 0.14);
        ctx.fillStyle = "rgba(255,210,140,0.35)"; for (let i = 0; i < 6; i++) ctx.fillRect(fx + fw * 0.3 + Math.sin(t * 2 + i) * 6, fy + fh * 0.88 + i * 3, fw * 0.4 - i * 6, 1.5);
        if (ruse && ruse.bouton) { ctx.fillStyle = `rgba(255,230,160,${0.25 + 0.2 * Math.sin(t * 8)})`; ctx.fillRect(fx, fy, fw, fh); }
        ctx.restore();
        ctx.strokeStyle = "#3a2216"; ctx.lineWidth = 7; ctx.strokeRect(fx, fy, fw, fh); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx + fw / 2, fy); ctx.lineTo(fx + fw / 2, fy + fh); ctx.stroke();
        }
        // les trois à table (debout derrière la table = assis)
        const yT = yS - 58, hP = Math.min(186, yS * 0.5);
        const pieds = yT + hP * 0.5;
        const rit = paroles.some((p) => p.qui === "nenette" && t - p.t < p.duree);
        ombre(ctx, 80, yT + 4, 40, 8, 0.2);
        Art.nenette(ctx, 80, pieds - (rit ? Math.abs(Math.sin(t * 14)) * 3 : 0), hP * 0.93, rit ? 1 : 0, 1, false);
        Art.papa(ctx, 200, pieds - (phase === "finale" ? Math.abs(Math.sin(t * 10)) * 3 : 0), hP, null, false, 1, phase === "finale" ? Math.sin(t * 9) * 0.03 : 0);
        const levee = mains.some((m) => m.qui === "max" && m.etat !== "attente" && m.etat !== "fini") ? -8 : 0;
        maxime(ctx, { x: 318, y: pieds + levee, h: hP * 1.02, vue: "face", sens: -1, temps: t, ombre: false });
        // la table
        if(Art.bistro15.naturalWidth){
          Planche.image(ctx,Art.bistro15,192,166,186,22,0,yT,W,yS-yT);
        }else{
        ctx.fillStyle = "#f7f4ee"; ctx.beginPath(); ctx.moveTo(14, yT); ctx.lineTo(W - 14, yT); ctx.lineTo(W, yT + 26); ctx.lineTo(0, yT + 26); ctx.fill();
        ctx.fillStyle = "#e9e4da"; ctx.fillRect(0, yT + 26, W, yS - yT - 26);
        ctx.fillStyle = "rgba(0,0,0,0.05)"; for (let x = 20; x < W; x += 40) ctx.fillRect(x, yT + 26, 2, yS - yT - 26);
        }
        for (const [x, rouge] of [[80, 1], [200, 0], [318, 1]]) {
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, yT + 12, 30, 7, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 1; ctx.stroke();
          Figurant.verre(ctx, x + 38, yT + 10, 18, { liquide: rouge ? "#7a1626" : "#e9c45a", niveau: 0.5 });
        }
        ctx.fillStyle = "#c98f3d"; ctx.beginPath(); ctx.ellipse(140, yT + 9, 16, 5, 0, 0, 7); ctx.fill();
        for (let i = 0; i < 5; i++) dessinerFrite(ctx, 192 + i * 4, yT + 9 - (i % 2) * 2, 16, 0.4 + i * 0.3, 4);
        // Lila : elle entre, puis s'assoit au premier plan, de dos
        if (phase !== "intro" || dp > 2.4) {
          const yL = yS + 46;
          if (!lilaAssise) {
            lilaX = Math.min(128, lilaX + dt * 120);
            lila(ctx, { x: lilaX, y: yL, h: hP * 1.05, marche: lilaX < 128, pas: lilaX / 40, sens: 1, temps: t });
            if (lilaX >= 128 && phase !== "intro") lilaAssise = true;
          } else {
            const tend = mains.some((m) => m.qui === "lila" && (m.etat === "approche" || m.etat === "pince"));
            lila(ctx, { x: 128 + (tend ? 6 : 0), y: yL + (phase === "finale" ? Math.sin(t * 9) * 2 : 0), h: hP * 1.05, vue: !tend&&paroles.some(p=>p.qui==="lila"&&t-p.t<p.duree)?"face":"dos", temps: t, ombre: false });
          }
        }
        // bulles
        const pos = { jc: [200, yT - hP * 0.62], lila: [127, yS - hP*1.05+18], nenette: [96, yT - hP * 0.5], max: [300, yT - hP * 0.55] };
        for (const p of paroles) {
          const a = lisse((t - p.t) / 0.2) * (1 - lisse((t - p.t - p.duree) / 0.25));
          if (a <= 0) continue;
          const [bx, by] = pos[p.qui];
          bulleDans(ctx, W, p.txt, bx, Math.max(40, by), a, 14);
        }
        paroles = paroles.filter((p) => t - p.t < p.duree + 0.3);
        // le bouton de la ruse
        if (ruse && ruse.bouton) {
          ruse.bouton.x = 214 + 160 / 2; ruse.bouton.y = 34 + yS * 0.42 + 30; /* Claude 15/12 : fx/fy/fw/fh n'existaient que sans l'image du bistro */
          pilule(ctx, "Regarder Notre-Dame", ruse.bouton.x - 20, ruse.bouton.y, { taille: 14.5, pouls: Math.sin(t * 7) * 0.041, fond: "#fff3c4", couleur: "#6a4300", gras: 900 });
        }
        // ------------------------------------------------ l'assiette en gros plan
        ctx.save();
        ctx.beginPath(); ctx.roundRect(pnl.x, pnl.y, pnl.w, pnl.h, 24); ctx.save(); ctx.clip();
        if(Art.scene15.naturalWidth){
          const side=Math.max(pnl.w,pnl.h*.94);Planche.fond(ctx,Art.scene15,2,pl.x-side*.5,pnl.y,side,Math.max(side,pnl.h));
        }else{
        ctx.fillStyle = "#f6f2ea"; ctx.fillRect(pnl.x, pnl.y, pnl.w, pnl.h);
        ctx.strokeStyle = "rgba(190,40,40,0.13)"; ctx.lineWidth = 14;
        for (let x = pnl.x + 10; x < pnl.x + pnl.w; x += 46) { ctx.beginPath(); ctx.moveTo(x, pnl.y); ctx.lineTo(x, pnl.y + pnl.h); ctx.stroke(); }
        for (let y = pnl.y + 10; y < pnl.y + pnl.h; y += 46) { ctx.beginPath(); ctx.moveTo(pnl.x, y); ctx.lineTo(pnl.x + pnl.w, y); ctx.stroke(); }
        // couverts de JC
        ctx.fillStyle = "#b9bec6"; ctx.beginPath(); ctx.roundRect(pl.x + pl.r + 14, pl.y - pl.r * 0.8, 9, pl.r * 1.6, 4); ctx.fill();
        ctx.beginPath(); ctx.roundRect(pl.x - pl.r - 22, pl.y - pl.r * 0.8, 8, pl.r * 1.6, 4); ctx.fill();
        // l'assiette
        ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.beginPath(); ctx.ellipse(pl.x + 5, pl.y + 8, pl.r, pl.r * 0.9, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.r, pl.r * 0.9, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "#d9d4c8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.r * 0.78, pl.r * 0.7, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = "#1f3f7a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.r * 0.95, pl.r * 0.855, 0, 0, 7); ctx.stroke();
        // le steak
        const sx = pl.x + pl.r * 0.42, sy = pl.y + pl.r * 0.1;
        ctx.fillStyle = "#6b3420"; ctx.beginPath(); ctx.ellipse(sx, sy, pl.r * 0.36, pl.r * 0.27, 0.3, 0, 7); ctx.fill();
        ctx.strokeStyle = "#3e1c10"; ctx.lineWidth = 4; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(sx - pl.r * 0.22, sy + i * 13 - 8); ctx.lineTo(sx + pl.r * 0.22, sy + i * 13 + 8); ctx.stroke(); }
        ctx.fillStyle = "#f4e27a"; ctx.beginPath(); ctx.ellipse(sx + 8, sy - 6, 13, 8, 0.3, 0, 7); ctx.fill();
        ctx.fillStyle = "#5c9a3c"; ctx.beginPath(); ctx.ellipse(pl.x + pl.r * 0.2, pl.y - pl.r * 0.55, 20, 9, -0.4, 0, 7); ctx.fill();
        }
        // les frites
        if (phase !== "finale" && phase !== "crac" && phase !== "bilan" && phase !== "fin") for (const f of frites) if (f.la) dessinerFrite(ctx, f.x, f.y, f.l, f.a);
        // les mains voleuses
        for (const m of mains) {
          if (m.etat === "attente" || m.etat === "fini") continue;
          const lilaMain = m.qui === "lila";
          bras(ctx, m.ex, m.ey, m.x, m.y, { manche: lilaMain ? "#f4f4f2" : "#1d1d22", peau: lilaMain ? "#f2c9a6" : "#e8b48c", ouverte: m.etat === "approche" ? 1 : m.etat === "pince" ? 1-lisse((t-m.tPince)/(t-regarde<1.8?.1:.32)) : m.etat==="fuite" ? (m.ouverteAvant ? 1 : lisse((1-m.rouge)*12)) : 0, t, rouge: m.rouge, frite: m.frite });
          if (m.etat === "approche" && !m.feinte) { ctx.strokeStyle = `rgba(255,120,60,${0.35 + 0.3 * Math.sin(t * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.x, m.y, 40, 0, 7); ctx.stroke(); }
        }
        // finale : la plus grosse frite
        if (phase === "finale" || phase === "crac" || phase === "bilan" || phase === "fin") finale(ctx, t, dp, pl, pnl);
        // la claque de JC
        if (claque && t-claque.t < .30) impact(ctx,claque,(t-claque.t)/.30);
        // JC regarde Notre-Dame : l'assiette est sans surveillance
        if (t - regarde < 1.8) { ctx.fillStyle = "rgba(10,12,30,0.72)"; ctx.fillRect(pnl.x, pnl.y, pnl.w, pnl.h); pilule(ctx, "Oh… qu'elle est belle…", W / 2, pnl.y + 60, { taille: 16, fond: "rgba(15,18,38,0.8)" }); }
        ctx.restore();
        ctx.beginPath(); ctx.roundRect(pnl.x, pnl.y, pnl.w, pnl.h, 24); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.stroke();
        ctx.restore();
        // compteurs et consignes
        if (phase === "jeu" || phase === "pause") {
          const reste = frites.filter((f) => f.la).length;
          pilule(ctx, `Frites : ${reste} / 16`, pnl.x + 66, pnl.y + 26, { taille: 14, fond: "#ffcf3a", couleur: "#3a2600", gras: 900 });
          pilule(ctx, MANCHES[iM].titre, W / 2 + 56, pnl.y + 26, { taille: 12.5, alpha: phase === "pause" ? 1 : 1 - lisse((dp - 2.5) / 0.4) });
        }
        if (phase === "consigne") pilule(ctx, "Tape sur les mains qui volent tes frites !", W / 2, pnl.y + 30, { taille: 13.5, alpha: lisse(dp / 0.3) });
        if (phase === "intro" && dp < 2.4) pilule(ctx, "« Et un steak-frites pour monsieur ! »", W / 2, pnl.y + 30, { taille: 14, alpha: lisse(dp / 0.3) * (1 - lisse((dp - 2.1) / 0.3)) });
        // la main-guide : tant que JC n'a donné aucune claque, elle montre où taper
        if (window.Guide && phase === "jeu" && iM === 0 && tapes === 0) {
          const m = mains.find((q) => q.etat === "approche" || q.etat === "pince" || q.etat === "retire");
          if (m) Guide.main(ctx, m.x, m.y, { geste: "tap", t: t * 1.5, taille: 50, alpha: 0.9 });
        }
        voile(ctx, W, H, 1 - lisse(t / 0.6));
        if (phase === "fin") { const a = lisse(dp / 0.8); voile(ctx, W, H, a); if (a >= 1) { Son.ambiance("brasserie", false); e.terminer(sauvees); } }
      },
    });

    function logique(t, dp, dt, g) {
      const { pnl, pl } = g;
      switch (phase) {
        case "intro":
          if (dp > 0.3 && dp - dt <= 0.3 && window.Voix) Voix.dire("serveur_steak", { pan: 0.5 });
          if (dp > 2.2 && dp - dt <= 2.2) dire("jc", "Ah, enfin à table !", 1.8, "jc_atable");
          if (dp > 3.6 && dp - dt <= 3.6) { S("carillonPorte"); }
          if (dp > 4.3 && dp - dt <= 4.3) dire("lila", "Coucou tout le monde !", 1.8, "lila_coucou");
          if (dp > 6.2 && dp - dt <= 6.2) { dire("lila", "Oh, des frites ! Je vais te mettre une patate !", 3, "lila_patate"); }
          if (dp > 9.6 && dp - dt <= 9.6) dire("jc", "Touche pas à mes frites !", 1.8, "jc_touchepas");
          if (dp > 11.4) { aller("consigne", t); Son.musique("chapardage", { vol: 0.5 }); }
          break;
        case "consigne": if (dp > 2.2) { aller("jeu", t); demarrerManche(t, g); } break;
        case "jeu": {
          for (const m of mains) mainLogique(m, t, dt, g);
          const reste = frites.filter((f) => f.la).length;
          const actives = mains.filter((m) => m.etat !== "fini");
          if (!actives.length) {
            if (essais > 0 && reste > 3) {
              const M = MANCHES[iM];
              for (const qui of M.qui) if (essais > 0) { essais--; mains.push(nouvelleMain(qui, t, pnl)); }
              mains = mains.filter((m) => m.etat !== "fini");
              if (M.ruse && !ruse && essais === M.essais - M.ruse) lancerRuse(t, g);
            } else {
              iM++;
              if (iM >= MANCHES.length || reste <= 3) { aller("finaleIntro", t); dire("lila", "Bon… il reste la plus grosse frite…", 2.6, "lila_grosse"); }
              else { aller("pause", t); if (iM === 2) { dire("max", "Moi aussi j'ai faim, papa !", 2.2, "max_faim"); setTimeout(() => dire("nenette", "Ha ha ha !", 1.4, "nen_rire"), 1700); } else dire("lila", "Attends, j'ai une idée…", 2, "lila_idee"); }
            }
          }
          break;
        }
        case "pause": if (dp > 3.2) { aller("jeu", t); demarrerManche(t, g); } break;
        case "finaleIntro": if (dp > 3) { aller("finale", t); tug = 0; dire("jc", "Jamais !", 1.4, "jc_jamais"); Son.musique("guinguette", { vol: 0.5 }); } break;
        case "finale":
          tug = Math.max(-1, tug - dt * (0.22 + dp * 0.04));
          if (dp - dt < 1 && dp >= 1) dire("lila", "Elle est à moi !", 1.4, "lila_amoi");
          if (dp > 4.8 || tug >= 1) { aller("crac", t); crac = t; S("crac"); vibrer([30, 20, 60]); tugFin = tug; }
          break;
        case "crac":
          if (dp > 0.6 && dp - dt <= 0.6) { S("miam"); dire("lila", "Bon… moitié-moitié !", 2, "lila_moitie"); }
          if (dp > 2.6 && dp - dt <= 2.6) { if (tugFin > 0.3) dire("jc", "J'ai le plus gros bout !", 1.8, "jc_grosbout"); else dire("jc", "Bon… d'accord !", 1.8, "jc_daccord"); }
          if (dp > 4.6) { aller("bilan", t); sauvees = frites.filter((f) => f.la).length; S("reussi"); Son.musique("bistrot", { vol: 0.5 }); }
          break;
        case "bilan": if (dp > 4.2) aller("fin", t); break;
      }
    }
    function demarrerManche(t, g) {
      const M = MANCHES[iM];
      essais = M.essais; mains = [];
      for (const qui of M.qui) { essais--; mains.push(nouvelleMain(qui, t, g.pnl, 0.6)); }
    }
    function lancerRuse(t, g) {
      ruse = { bouton: { x: 0, y: 0 }, main: null, dejoue: false, t };
      dire("lila", "Oh ! Regarde, Notre-Dame qui brille !", 2.6, "lila_notredame");
      const m = mains[mains.length - 1]; if (m) { ruse.main = m; m.t0 = t + 0.8; m.lente = true; }
      setTimeout(() => { if (ruse) ruse.bouton = null; }, 4200);
    }
    function mainLogique(m, t, dt, g) {
      const M = MANCHES[iM], { pnl } = g;
      m.rouge = Math.max(0, m.rouge - dt * 0.8);
      const regardeAilleurs = t - regarde < 1.8;
      switch (m.etat) {
        case "attente":
          if (t > m.t0) {
            const libre = libres(); if (!libre.length) { m.etat = "fini"; return; }
            m.cible = choisir(libre); m.etat = "approche"; m.x = m.ex; m.y = m.ey; m.t0 = t; m.feinte = false; m.aFeinte = false;
            if (m.qui === "lila" && Math.random() < 0.3 && !(ruse && m === ruse.main)) replique("lila", [["Juste une…", "lila_juste"], ["Hop hop hop…", "lila_hop"], ["Je goûte !", "lila_gouter"]], 1.2);
          }
          break;
        case "approche": {
          const c = m.cible; if (!c || !c.la) { m.cible = choisir(libres()) || null; if (!m.cible) { m.etat = "fuite"; } return; }
          const dx = c.x - m.x, dy = c.y - m.y, d = Math.hypot(dx, dy);
          let v = (m.lente ? 0.7 : 1) * M.vitesse * (regardeAilleurs ? 2.2 : 1);
          if (m.feinte) { v = -90; if (t - m.tFeinte > 0.45) { m.feinte = false; m.dash = true; } }
          else if (!m.aFeinte && M.feinte && d < 120 && Math.random() < M.feinte) { m.aFeinte = true; m.feinte = true; m.tFeinte = t; }
          else if (!m.aFeinte && d < 120) m.aFeinte = true;
          if (m.dash) v *= 2.4;
          if (d < 6) { m.x=c.x; m.y=c.y; m.etat = "pince"; m.tPince = t; m.dash = false; S("tap"); return; }
          const pas = Math.min(d, v * dt);
          m.x += (dx / d) * pas; m.y += (dy / d) * pas;
          break;
        }
        case "pince":
          if (t - m.tPince > (regardeAilleurs ? 0.1 : 0.32)) { m.cible.la = false; m.frite = m.cible; m.etat = "retire"; }
          break;
        case "retire": {
          const dx = m.ex - m.x, dy = m.ey - m.y, d = Math.hypot(dx, dy), v = 250 * (regardeAilleurs ? 1.5 : 1);
          if (d < 8) {
            m.etat = "fini"; volees++; m.frite = null; S("miam");
            if (ruse && m === ruse.main && !ruse.dejoue) { ruse.dejoue = true; dire("lila", "Ha ha, trop facile !", 1.8, "lila_facile"); }
            else if (m.qui === "max") replique("max", [["Miam !", "max_miam"], ["Merci papa !", "max_merci"]], 1.4);
            else replique("lila", [["Miam !", "lila_miam"], ["Trop bonnes !", "lila_bonnes"], ["Merci JC !", "lila_merci"]], 1.4);
            return;
          }
          const pas = Math.min(d, v * dt); m.x += (dx / d) * pas; m.y += (dy / d) * pas;
          break;
        }
        case "fuite": {
          const dx = m.ex - m.x, dy = m.ey - m.y, d = Math.hypot(dx, dy);
          if (d < 8) { m.etat = "fini"; return; }
          const pas = Math.min(d, 430 * dt); m.x += (dx / d) * pas; m.y += (dy / d) * pas;
          break;
        }
      }
    }
    function finale(ctx, t, dp, pl, pnl) {
      const cx = pl.x, cy = pl.y;
      const k = phase === "finale" ? tug : tugFin;
      const casse = phase !== "finale";
      const decal = k * 50;
      const ouv = casse ? lisse((t - crac) / 0.4) * 46 : 0;
      // la grosse frite, tirée des deux côtés
      if (!casse) dessinerFrite(ctx, cx + decal, cy, 210, 0, 20);
      else {
        dessinerFrite(ctx, cx + decal - 52 - ouv, cy + ouv * 0.3, 104 - k * 30, -0.15 * (ouv / 46), 20);
        dessinerFrite(ctx, cx + decal + 52 + ouv, cy + ouv * 0.3, 104 + k * 30, 0.15 * (ouv / 46), 20);
      }
      bras(ctx, pnl.x - 30, cy + 40, cx + decal - 105 - ouv, cy, { manche: "#f4f4f2", peau: "#f2c9a6", ouverte: 0, t: 0 });
      bras(ctx, pnl.x + pnl.w + 30, cy + 60, cx + decal + 105 + ouv, cy, { manche: "#8b93c9", peau: "#e7b58f", ouverte: 0, t: 0 });
      if (casse && t - crac < 1) { ctx.save(); ctx.translate(cx + decal, cy - 40 - (t - crac) * 30); pilule(ctx, "CRAC !", 0, 0, { taille: 24 }); ctx.restore(); }
      if (phase === "finale") {
        const bx = pnl.x + 40, bw = pnl.w - 80, by = pnl.y + 70;
        ctx.fillStyle = "rgba(20,20,30,0.7)"; ctx.beginPath(); ctx.roundRect(bx - 8, by - 14, bw + 16, 28, 14); ctx.fill();
        ctx.fillStyle = "#f2c9a6"; ctx.fillRect(bx, by - 6, bw / 2, 12); ctx.fillStyle = "#8b93c9"; ctx.fillRect(bx + bw / 2, by - 6, bw / 2, 12);
        const mx = bx + bw / 2 + k * bw / 2; ctx.fillStyle = "#ffcf3a"; ctx.beginPath(); ctx.arc(mx, by, 11, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = `800 11px ${POLICE}`; ctx.textAlign = "left"; ctx.fillText("Lila", bx, by - 22); ctx.textAlign = "right"; ctx.fillText("JC", bx + bw, by - 22);
        pilule(ctx, "La plus grosse frite ! TAPE VITE pour tirer", pnl.x + pnl.w / 2, pnl.y + 30, { taille: 13, fond: "#ffcf3a", couleur: "#3a2600", gras: 900 });
        if (window.Guide && dp < 2.5) Guide.main(ctx, cx + 60, cy + 50, { geste: "tap", t: t * 2.4, taille: 50 });
      }
      if (phase === "bilan" || phase === "fin") {
        window.Atelier.carte(ctx, "Les frites sont partagées !", "Bon appétit !", pnl.x + pnl.w / 2, pnl.y + 105, lisse(dp / 0.4), Math.min(300, pnl.w - 40));
      }
    }
  }

  // Décor de la brasserie (mis en cache)
  function decorSalle(W, H) {
    const c = document.createElement("canvas"), k = 2;
    c.width = W * k; c.height = H * k;
    const x = c.getContext("2d"); x.scale(k, k);
    const mur = x.createLinearGradient(0, 0, 0, H); mur.addColorStop(0, "#7a2a26"); mur.addColorStop(1, "#4e1916");
    x.fillStyle = mur; x.fillRect(0, 0, W, H);
    x.fillStyle = "#3a1f14"; x.fillRect(0, H * 0.55, W, H * 0.45);
    x.fillStyle = "#4d2a1b"; for (let i = 0; i < 6; i++) { x.beginPath(); x.roundRect(10 + i * 64, H * 0.6, 54, H * 0.32, 4); x.fill(); }
    x.fillStyle = "#c8a45a"; x.fillRect(0, H * 0.55 - 4, W, 5);
    // miroir doré à gauche
    x.fillStyle = "#c8a45a"; x.beginPath(); x.roundRect(18, 30, 170, H * 0.42, 10); x.fill();
    const mi = x.createLinearGradient(18, 30, 188, 30 + H * 0.42); mi.addColorStop(0, "#9aa7a9"); mi.addColorStop(1, "#6f7c80");
    x.fillStyle = mi; x.beginPath(); x.roundRect(25, 37, 156, H * 0.42 - 14, 7); x.fill();
    x.fillStyle = "rgba(255,255,255,0.16)"; x.beginPath(); x.moveTo(40, 37); x.lineTo(80, 37); x.lineTo(40, 110); x.fill();
    x.fillStyle = "#f7efd9"; x.font = `700 12px ${POLICE}`; x.textAlign = "center";
    x.fillText("Plat du jour", 103, 60); x.font = `800 15px ${POLICE}`; x.fillText("Steak-frites", 103, 80);
    // globes lumineux
    for (const gx of [100, 300]) {
      x.strokeStyle = "#2a1a10"; x.lineWidth = 2; x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 20); x.stroke();
      const g = x.createRadialGradient(gx, 26, 2, gx, 26, 40); g.addColorStop(0, "rgba(255,230,170,0.85)"); g.addColorStop(0.3, "rgba(255,220,150,0.3)"); g.addColorStop(1, "rgba(255,220,150,0)");
      x.fillStyle = g; x.fillRect(gx - 40, -14, 80, 80);
      x.fillStyle = "#fff3d0"; x.beginPath(); x.arc(gx, 26, 9, 0, 7); x.fill();
    }
    // porte d'entrée (à gauche)
    x.fillStyle = "#2b170e"; x.fillRect(0, H * 0.25, 18, H * 0.75);
    return c;
  }

  // ==================================================================
  //  LA SORTIE — au bord de la Seine, jusqu'au métro Saint-Michel
  // ==================================================================
  function entree(c,x,y,avant){
    c.save();c.translate(x,y);
    c.scale(.82,1);
    c.lineJoin=c.lineCap="round";
    const vert="#132d29", or="#ddb36e";
    function trait(d,v,w=1){c.strokeStyle=v;c.lineWidth=w;c.stroke(new Path2D(d))}
    function fond(d,v){c.fillStyle=v;c.fill(new Path2D(d))}
    function boite(x,y,w,h,r,v){
      c.fillStyle=v;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
    }
    function degrade(y,h,...tons){
      const g=c.createLinearGradient(0,y,0,y+h);
      tons.forEach((v,i)=>g.addColorStop(i/(tons.length-1),v));return g;
    }
    function halo(x,y,r){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,"#ffdda98c");g.addColorStop(1,"#ff9b3600");
      boite(x-r,y-r,2*r,2*r,0,g);
    }
    function grille(x,y,n){
      c.save();c.translate(x,y);
      for(let i=0;i<n;i++){
        c.save();c.translate(38*i,0);
        const d="M1 0V-64 M19 0C18 -22 -12 -30 11 -52 Q19 -60 27 -52 C50 -30 20 -22 19 0 M19 -55V-12";
        trait(d,"#101a1e",3.7);trait(d,"#487063",1.3);
        boite(16,-41,6,6,3,or);c.restore();
      }
      for(const h of [-66,-59,-6]){
        boite(-3,h,n*38+6,6,2,vert);boite(-3,h,n*38+6,1.5,1,"#b19e70");
      }
      for(let i=0;i<=n;i+=2){
        const u=38*i;
        boite(u-5,-72,10,75,3,vert);boite(u-3,-70,2,67,1,"#53776a");
        boite(u-8,-10,16,12,2,vert);boite(u-7,-69,14,3,1,or);
        boite(u-6,-81,12,12,6,degrade(-81,12,or,vert));
      }
      c.restore();
    }
    if(!avant){
      // Ombre de contact sur les pavés et seuil de plain-pied.
      c.save();c.shadowColor="#170f20b0";c.shadowBlur=14;c.shadowOffsetY=6;
      fond("M-33 42L25 -48H295L245 55H-33Z","#201628a8");c.restore();
      fond("M-43 36L19 -47H35L-26 40Z",degrade(-47,87,"#966f59","#72545a","#b38972"));
      trait("M-31 36L30 -45","#edc39a",1.4);
      fond("M-28 41L32 -44H288L237 49Z",degrade(-44,92,"#513a35","#211c29","#090b14"));
      // Nez de marche en pierre éclairés depuis le palier.
      c.save();c.clip(new Path2D("M-28 41L32 -44H288L237 49Z"));
      for(let i=0;i<6;i++){
        c.save();c.translate(i*19,i*17);
        c.globalAlpha=1-i*.15;
        fond("M-28 41L32 -44H52L-8 41Z",degrade(-44,85,"#99765c","#c5a180","#816454"));
        trait("M-8 41L52 -44","#ffe6ad",2);
        fond("M-8 41L52 -44V-27L-8 58Z","#362932");c.restore();
      }
      trait("M37 -16L191 111","#191e25",7);trait("M37 -18L191 109",or,2);
      c.restore();
      boite(25,-50,263,10,1,degrade(-50,10,"#d3a27a","#70534c","#35252a"));
      grille(42,-45,6);
      // Portique en fonte côté Seine, derrière les voyageurs.
      for(const u of [34,240]){
        c.save();c.translate(u,0);
        const t="M0 -43 C0 -124 1 -197 0 -251";
        trait(t,"#091e20",14);trait(t,"#396254",8);trait(t,"#78917b",1.5);
        boite(-12,-79,24,36,5,vert);boite(-10,-84,20,6,2,or);
        boite(-15,-56,30,12,2,degrade(-56,12,"#997851","#2e443c","#10201f"));
        for(const h of [-236,-174,-92])boite(-10,h,20,4,2,or);
        halo(0,-260,64);
        boite(-15,-275,30,30,14,"#7e4326");
        boite(-13,-274,26,27,13,degrade(-274,27,"#fff9ce","#ffc36b","#e56932"));
        boite(-7,-271,9,13,5,"#fff9d1");boite(-7,-280,14,6,3,vert);
        c.restore();
      }
      const arc="M34 -182Q38 -241 137 -241Q236 -241 240 -182";
      trait(arc,vert,11);trait(arc,"#77957b",2);
      boite(43,-233,188,47,19,vert);boite(47,-229,180,39,16,or);
      boite(49,-227,176,35,14,degrade(-227,35,"#fff9db","#edca86"));
      c.textAlign="center";c.textBaseline="middle";
      c.fillStyle="#223c33";c.font="bold 23px Georgia,serif";c.fillText("M É T R O",137,-208);
      boite(67,-187,140,28,6,"#d4b578");boite(69,-185,136,24,4,"#132c48");
      c.fillStyle="#fff6e3";c.font="bold 15px system-ui";c.fillText("Saint-Michel",137,-173);
      halo(88,-20,53);
    }else{
      c.save();c.shadowColor="#160d1dd9";c.shadowBlur=5;c.shadowOffsetY=3;
      fond("M-32 37H244L293 -45V-29L244 56H-32Z","#36242b");c.restore();
      fond("M244 39L293 -45V-29L244 56Z","#503941");
      fond("M219 39L270 -46H293L244 39Z",degrade(-46,85,"#886454","#ad846d","#775751"));
      trait("M244 39L293 -45","#d3a080",1.6);
      for(let i=1;i<4;i++){
        c.save();c.translate(i*12.5,-i*21);
        trait("M219 39H244V55","#44323a",1.2);c.restore();
      }
      for(let i=0;i<6;i++){
        const u=-32+46*i;
        boite(u,38,45,17,1,degrade(38,17,"#523a36","#957064","#715053","#473038"));
        boite(u,32,45.5,8,1,degrade(32,8,"#916952","#c69879","#f0c49b","#66443c"));
      }
      // Bases des montants scellées dans la margelle.
      for(let i=0;i<4;i++)boite(-20+i*76,32,24,5,2,"#342327b0");
      grille(-8,34,6);
      for(let j=1;j<=4;j++){
        const u=220+j*11, v=34-j*16;
        boite(u-2,v-66,4,66,2,vert);
      }
      trait("M220 -31L271 -111",vert,6);trait("M220 -33L271 -113",or,1.4);
    }
    c.restore();
  }
  function sortie(zone) {
    const LONG = 780;
    let x = 160, v = 0, tenu = false, aTouche = false, fin = -1;
    const dits = new Set();
    const local = location.protocol === "file:" ? new Audio() : null;
    function parler(id) {
      if (!local || Voix.existe(id)) return Voix.dire(id);
      if (Son.estCoupe()) return;
      local.src = "illustrations/voix/"+id+".mp3";
      local.play().catch(()=>{});
    }
    Son.musique("bistrot", { vol: 0.45 });
    Son.ambiance("ville", true, 0.5);
    return lancerScene(zone, {
      appui() { tenu = true; aTouche = true; },
      leve() { tenu = false; },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        v += ((tenu && fin < 0 ? 95 : 0) - v) * Math.min(1, dt * 5);
        x = Math.min(LONG, x + v * dt);
        if (t % 0.45 < dt && v > 20) S("pasPave");
        if (x>=LONG && fin<0) fin=t;
        if(local) local.muted=Son.estCoupe() || document.hidden;
        const duree=fin<0?0:t-fin;
        // Une seule caméra pour le quai, le seuil et les deux rambardes.
        // Elle s'arrête avant le palier, puis les voyageurs seuls avancent.
        const yS=H*.8, seuil=LONG+60;
        const finCamera=seuil-Math.min(192,W*.46);
        const cam=Math.min(x-113,finCamera);
        const mx=seuil-cam;
        // ciel et Notre-Dame (de l'autre côté de la Seine)
        if(Art.quai15.naturalWidth){
          const largeur=Math.max(H*2,W+finCamera-47);
          const origine=Math.max(W+finCamera-largeur, Math.min(47,W/2-H+465));
          ctx.drawImage(Art.quai15,origine-cam,0,largeur,H);
        }else{
        cielNuit(ctx, W, 0, H * 0.5, t);
        const pX = 260 - cam * 0.3;
        ctx.fillStyle = "#26294a"; ctx.fillRect(0, H * 0.4, W, H * 0.12);
        for (let i = 0; i < 8; i++) { const bx = ((i * 90 - cam * 0.3) % 760 + 760) % 760 - 60; ctx.fillStyle = "#31345a"; ctx.fillRect(bx, H * 0.36 + (i % 3) * 6, 70, H * 0.16); ctx.fillStyle = "rgba(255,220,140,0.6)"; for (let j = 0; j < 3; j++) ctx.fillRect(bx + 10 + j * 20, H * 0.39 + (i % 3) * 6, 6, 8); }
        notreDame(ctx, pX, H * 0.49, H * 0.28, t);
        ctx.fillStyle = "#4a4436"; ctx.fillRect(0, H * 0.49, W, H * 0.014);
        for (let i = 0; i < 9; i++) { const ax = ((i * 70 - cam * 0.3) % 700 + 700) % 700 - 60; if (Math.abs(ax - pX) < H * 0.16) continue; ctx.fillStyle = "#1d2a22"; ctx.beginPath(); ctx.arc(ax, H * 0.47, 20, 0, 7); ctx.arc(ax + 16, H * 0.475, 15, 0, 7); ctx.fill(); }
        // la Seine
        const eau = ctx.createLinearGradient(0, H * 0.5, 0, H * 0.62); eau.addColorStop(0, "#1b2950"); eau.addColorStop(1, "#0f1835");
        ctx.fillStyle = eau; ctx.fillRect(0, H * 0.5, W, H * 0.12);
        for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,215,140,${0.25 + 0.2 * Math.sin(t * 2 + i)})`; ctx.fillRect(pX - 40 + Math.sin(t * 1.5 + i) * 8, H * 0.51 + i * 5, 80 - i * 4, 2); }
        // le quai, les boîtes des bouquinistes, les réverbères
        ctx.fillStyle = "#8a7e6a"; ctx.fillRect(0, H * 0.62, W, H * 0.06);
        ctx.fillStyle = "#6b604f"; ctx.fillRect(0, H * 0.62, W, 4);
        for (let i = 0; i < 6; i++) { const bx = i * 140 - cam + 40; if (bx < -80 || bx > W + 20) continue; ctx.fillStyle = "#24533a"; ctx.fillRect(bx, H * 0.6, 60, 22); ctx.fillStyle = "#2f6a4a"; ctx.fillRect(bx - 2, H * 0.6 - 4, 64, 6); }
        const trottoir = ctx.createLinearGradient(0, H * 0.68, 0, H); trottoir.addColorStop(0, "#5d5a63"); trottoir.addColorStop(1, "#3c3a42");
        ctx.fillStyle = trottoir; ctx.fillRect(0, H * 0.68, W, H * 0.32);
        ctx.strokeStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 20; i++) { const lx = i * 40 - (cam % 40); ctx.beginPath(); ctx.moveTo(lx, H * 0.68); ctx.lineTo(lx - 30, H); ctx.stroke(); }
        for (let i = 0; i < 6; i++) {
          const lx = i * 160 - cam + 90; if (lx < -40 || lx > W + 40) continue;
          ctx.strokeStyle = "#1f2a24"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, H * 0.7); ctx.lineTo(lx, H * 0.48); ctx.stroke();
          const g = ctx.createRadialGradient(lx, H * 0.47, 2, lx, H * 0.47, 60); g.addColorStop(0, "rgba(255,220,150,0.6)"); g.addColorStop(1, "rgba(255,220,150,0)");
          ctx.fillStyle = g; ctx.fillRect(lx - 60, H * 0.47 - 60, 120, 120);
          ctx.fillStyle = "#ffe7b0"; ctx.beginPath(); ctx.arc(lx, H * 0.47, 7, 0, 7); ctx.fill();
        }
        }

        // Le quai reste à niveau. La cage d'escalier passe sous le muret.
        if(mx<W+60) entree(ctx,mx,yS,false);
        const marche = v>8 || fin>=0;
        const persos = [
          { qui: "lila", dx: -194, h: 142 }, { qui: "max", dx: -128, h: 152 }, { qui: "nen", dx: -64, h: 138 }, { qui: "jc", dx: 0, h: 148 },
        ];
        for (const p of persos) {

          const trajet = (fin<0?x-LONG:duree*101)+p.dx;
          const bas = Math.max(0,trajet);
          const marches = bas/19;
          const hauteur = 17*(Math.floor(marches)+lisse((marches%1-.1)/.75));
          if(hauteur>205) continue;
          const pas=x/23+persos.indexOf(p)*.5+duree*4.4;
          const bouge=marche, h=p.h;
          const sx=mx+trajet-.18*bas, sy=yS+hauteur+(1-lisse(bas/30))*5*Math.sin(persos.indexOf(p)*2)
            -(bouge?Math.abs(Math.sin(pas*Math.PI/2))*3:0);
          const al=1;
          ctx.save();
          ctx.beginPath();ctx.rect(0,0,W,yS+38);ctx.clip();
          if(bas<40) ombre(ctx,sx,sy,24,6,.3*(1-bas/40));
          if (p.qui === "jc") Art.papa(ctx, sx, sy, h, bouge ? pas : null, false, al);
          else if (p.qui === "nen") { if (bouge) Art.pasNenette(ctx, sx, sy, h, pas, false, al, false); else Art.nenette(ctx, sx, sy, h, 0, al); }
          else if (p.qui === "max") maxime(ctx, { x: sx, y: sy, h, marche: bouge, pas, sens: 1, temps: t, alpha: al, ombre: false });
          else lila(ctx, { x: sx, y: sy, h, marche: bouge, pas, sens: 1, temps: t, alpha: al, ombre: false });
          ctx.restore();
        }
        if(mx<W+60) entree(ctx,mx,yS,true);
        // dialogues au fil de la balade
        const dial = [[200, "lila", "Merci pour les frites, JC !", "lila_mercifrites"], [400, "jc", "Tu me dois une patate !", "jc_patate"], [590, "nen", "Regardez Notre-Dame…", "nen_regardez"], [740, "max", "Direction Porte d'Orléans !", "max_direction"]];
        for (const [seuil, qui, txt, id] of dial) {
          if (x > seuil && !dits.has(seuil)) { dits.add(seuil); dits[seuil] = t; parler(id); }
          if (dits.has(seuil) && t - dits[seuil] < 2.4) {
            const p = persos.find((q) => q.qui === qui), sx = mx + x-LONG + p.dx + duree*101;
            const haut = seuil>=590 ? yS-287-(qui==="nen"?48:0) : yS-p.h-20-(qui==="lila"?46:0);
            bulleDans(ctx, W, txt, sx, haut, lisse((t - dits[seuil]) / 0.2) * (1 - lisse((t - dits[seuil] - 2.1) / 0.3)), 14);
          }
        }
        if (!aTouche && t > 1.2) {
          pilule(ctx, "Garde le doigt appuyé pour marcher", W / 2, H * 0.9, { taille: 14, pouls: Math.sin(t * 5) * 0.036 });
          if (window.Guide) Guide.main(ctx, W - 72, H * 0.77, { geste: "maintien", t, taille: 50 });
        }
        voile(ctx, W, H, 1 - lisse(t / 0.7));
        if (fin > 0) { const a = lisse((t - fin - 4.25) / 0.8); voile(ctx, W, H, a); if (a >= 1) { Son.ambiance("ville", false); e.terminer(); } }
      },
    });
  }

  window.Restaurant = { repas, sortie, notreDame };
})();
