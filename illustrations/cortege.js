// =====================================================================
//  CHAPITRE « RÉPUBLIQUE » — 2. le cortège (Claude).
//  Outils partagés : republique-commun.js (window.RepCommun).
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, entete, vibrer, attendre, ombre, POLICE } = window.Atelier;
  const { bulleDans, S, alea, fondPlace, jcDos } = window.RepCommun;

  // ==================================================================
  //  2. LE CORTÈGE — JC traverse la foule jusqu'à l'estrade
  // ==================================================================
  // Le tissu et son impression ondulent ensemble.
  let toile;
  function drapeauFO(c,x,y,h,t){
    if(!toile)toile=RepCommun.cache(192,124,g=>{
      g.fillStyle="#ce1426";g.fillRect(0,0,192,124);
      g.fillStyle="#fff6e8";g.fillRect(0,88,192,31);
      g.textAlign="center";g.textBaseline="middle";
      g.font="900 99px Arial";g.fillText("FO",96,48,158);
      g.font="bold 20px Arial";g.fillStyle="#b90d1d";g.fillText("TRANSPORTS",96,105,173);
      g.fillStyle="#ffb5a080";g.fillRect(4,0,3,124);
    });
    c.save();c.translate(x,y);c.rotate(-.045+.023*Math.sin(t*2));
    c.fillStyle="#544033";c.fillRect(-1,-h,2,h*1.17);
    c.fillStyle="#ebd5a5";c.fillRect(-1,-h,.85,h*1.17);
    const n=16, dx=h*.76/n;
    for(let i=0;i<n;i++){
      const u=i/n, a=u*9-t*3.6, top=-h+h*u*(.055+.059*Math.sin(a));
      c.drawImage(toile,i*toile.width/n,0,toile.width/n,toile.height,i*dx,top,dx+.5,h*.49);
      c.fillStyle=Math.cos(a)>0?"#ffeac9":"#420012";
      c.globalAlpha=.22*Math.abs(Math.cos(a));c.fillRect(i*dx,top,dx+.1,h*.49);c.globalAlpha=1;
    }
    c.restore();
  }
  function cortege(zone) {
    const ZFIN = 30, K = 62, V0 = 2.6, V = window.Voix;
    const r = alea(21), gens = [];
    let prochain = 4.2, coteTend = 1;
    // Le couloir : un rang de camarades de chaque côté (certains tendent la main)…
    for (let z = 3.5; z < ZFIN - 1.5; z += 0.85) {
      for (const cote of [-1, 1]) {
        const tend = cote === coteTend && z >= prochain;
        if (tend) { prochain = z + 3.0; coteTend = -coteTend; }
        gens.push({ f: Figurant.creer(300 + gens.length, { rouge: r() < 0.85 }), z: z + r() * 0.4, X: cote * (tend ? 1.75 : 1.85 + r() * 0.4), cote, tend, check: false, ph: r() * 6 });
      }
    }
    // … et derrière eux, une foule serrée (dessinée en silhouettes simples pour rester fluide)
    for (let z = 2.5; z < ZFIN + 4; z += 0.68) {
      for (const cote of [-1, 1]) {
        const n = 1 + (r() < 0.8 ? 1 : 0);
        for (let j = 0; j < n; j++) gens.push({ f: Figurant.creer(900 + gens.length, { rouge: r() < 0.8 }), z: z + r() * 0.4, X: cote * (2.45 + j * 0.85 + r() * 0.5), cote, sil: true, bras: r() < 0.35 ? 2 : r() < 0.6 ? 1 : 0, ph: r() * 6, drapeau: j === 0 && r() < 0.12 });
      }
    }
    let z = 0, X = 0, Xc = 0, X0 = 0, x0 = 0, tenu = false, checks = 0, bulleTxt = "", tBulle = -9, fin = -1, tBouscule = 0, aBouge = false, tVoix = 0, tConsigne2 = null;
    // Groupes latéraux en quinconce, indépendants du tirage des mains.
    const publicFO = alea(604);
    for (const cote of [-1,1]) {
      for (let x=4.1;x<21;x+=.78) {
        for (let profondeur=Math.max(9,x*1.35);profondeur<ZFIN+1.5;profondeur+=1.35) {
          gens.push({X:cote*(x+publicFO()*.42),z:profondeur+publicFO()*.85,
            cote,sil:true,f:Figurant.creer(1700+gens.length,{rouge:publicFO()<.72}),
            bras:publicFO()<.24?1:0,ph:publicFO()*6});
        }
      }
    }
    // Contour du podium dans le quart inférieur gauche de poste15.
    // L'ouverture laisse voir la place entre les enceintes.
    const podium = new Path2D(
      'M2 618 L2 450 16 447 34 31 76 25 86 47 554 47 564 26 600 30 618 447 625 450 625 616 570 615 535 619 461 616 400 620 324 617 253 620 174 616 85 619 28 620 Z '+
      'M183 241 H233 V262 H250 V241 H407 V262 H424 V241 H464 V380 H450 V424 H195 V380 H183 Z');
    let fond = null, Hc = 0;
    Son.musique(null);
    Son.ambiance("terrasse", false);
    Son.ambiance("manif", true, 0.9, { chaleur: 0.5 });
    Son.ambiance("batucada", true, 0.8, { chaleur: 0.4, tempo: 112 });
    setTimeout(() => { if (V) V.dire("jc_jarrive"); }, 500);
    const dire = (txt, t) => { bulleTxt = txt; tBulle = t; };
    if (window.Republique) Republique.etatCortege = () => ({ z, X, checks, mains: gens.filter((g) => g.tend) });   // pour les tests
    // Ce que crie la foule quand JC tape dans une main
    const ENCOURAGEMENTS = [["Allez JC !", "chœur", "f_allez"], ["Vas-y camarade !", "f_vasy"], ["T'es le meilleur, JC !", "f_meilleur"], ["Allez JC !", "chœur", "f_allez"]];
    return lancerScene(zone, {
      appui(p) { tenu = true; x0 = p.x; X0 = Xc; },
      glisse(p) { if (tenu) { Xc = limite(X0 + (p.x - x0) / 62, -1.4, 1.4); aBouge = true; } },
      leve() { tenu = false; },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        const yH = Math.round(H * 0.36), yJ = H * 0.86;
        if (!fond || Hc !== H) {
          Hc=H;
          const place=Art.place15;
          fond=RepCommun.cache(W,yH+80,c=>{
            if(place.naturalWidth)c.drawImage(place,place.width*.07,0,place.width*.86,place.height*.535,0,0,W,yH+6);
            else c.drawImage(fondPlace(W,yH+4,{horizon:yH}),0,0,W,yH+4);
            // Petits groupes au pied du monument, dessinés une seule fois.
            const hasard=alea(48);
            for(let rang=0;rang<5;rang++){
              const h=21+rang*6;
              for(let j=0;j<32;j++){
                const px=j*13+hasard()*8-6, py=yH+9+rang*10+hasard()*8;
                Planche.perso(c,Art.renfort15,Math.floor(hasard()*8),px,py,h,j%2?1:-1);
              }
            }
          });
        }
        // avancer (en douceur au départ, un tout petit zigzag : l'apéro…)
        const v = fin < 0 ? V0 * lisse((t - 0.8) / 1.2) : 0;
        z = Math.min(ZFIN, z + v * dt);
        const derive = (Math.sin(t * 0.9) * 0.5 + Math.sin(t * 2.3) * 0.2) * 0.28;
        X += (Xc + derive - X) * Math.min(1, dt * 9);
        if (Math.abs(X) > 1.36 && t > tBouscule) {
          tBouscule = t + 2.2; S("bouscule"); vibrer(15);
          const p = ["Pardon, camarade !", "jc_pardon"], q = ["Laissez passer !", "jc_laissez"], c = Math.random() < 0.5 ? p : q;
          dire(c[0], t); if (V) V.dire(c[1]);
        }
        X = limite(X, -1.42, 1.42);
        // décor
        const sol = ctx.createLinearGradient(0, yH, 0, H); sol.addColorStop(0, "#a99d8b"); sol.addColorStop(1, "#7f776c");
        ctx.fillStyle = sol; ctx.fillRect(0, yH, W, H - yH);
        // JC prend de l'avance, puis la caméra le suit sans le rattraper.
        // Un seul repère pour les joints, les chaussures et la scène.
        const avance = 1.65*(1-Math.exp(-z/4)) + 1.3*lisse((z-22)/8);
        const camera = z-avance, recul = 6;
        const P = (Xw, zw) => {
          const d = zw-camera+recul, s = recul/d;
          return {x: W/2+Xw*K*s, y:yH+(yJ-yH)*s, s, d};
        };
        // Prolonger la place jusqu'aux pieds des derniers rangs.
        const brume=ctx.createLinearGradient(0,yH,0,yH+H*.13);
        brume.addColorStop(0,"#55382eaa");brume.addColorStop(1,"#58382a00");
        ctx.fillStyle=brume;ctx.fillRect(0,yH,W,H*.13);
        for(let rang=Math.floor(camera)+52;rang>=Math.floor(camera)-2;rang--){
          const a=P(0,rang), b=P(0,rang+1);
          // Texture de pierre découpée par rangée, solidaire des joints.
          if(Art.poste15.naturalWidth && a.y-b.y>1){
            const u=Art.poste15.width/380;
            const demiLargeur=Math.max(W*.51,5*K*a.s);
            ctx.save();ctx.globalAlpha=.48*lisse((a.y-yH)/(H*.15));
            ctx.drawImage(Art.poste15,193*u,(194+((rang+120)%8)*21)*u,183*u,21*u,
              W/2-demiLargeur,b.y,2*demiLargeur,a.y-b.y+.5);
            ctx.restore();
          }
          ctx.fillStyle = rang%2 ? "#efe0c311" : "#392b2210";
          ctx.fillRect(0,b.y,W,a.y-b.y);
          ctx.strokeStyle="#30212338";ctx.lineWidth=Math.max(.4,a.s);
          ctx.beginPath();ctx.moveTo(0,a.y);ctx.lineTo(W,a.y);
          for(let j=-4;j<=4;j++){
            const u=j*1.35+(rang%2 ? .675 : 0);
            ctx.moveTo(P(u,rang).x,a.y);ctx.lineTo(P(u,rang+1).x,b.y);
          }
          ctx.stroke();
        }
        ctx.drawImage(fond,0,0,W,yH+80);
        // l'estrade au bout
        const pe = P(0, ZFIN + 1.6);
        // Les rangs lointains se referment derrière la scène.
        for(let rang=17;rang>=0;rang--){
          const bord=Math.ceil((W/2+30)/(.78*K*P(0,ZFIN+2.4+rang*1.55).s))+1;
          for(let j=-bord;j<=bord;j++){
            const p=P(j*.78+.39*(rang%2)+.18*Math.sin(j*31+rang),ZFIN+2+rang*1.55+.38*Math.sin(j*13+rang));
            if(p.x<-30||p.x>W+30)continue;
            const hauteur=(148+11*Math.sin(j*11+rang*4))*p.s;
            if(rang<3)ombre(ctx,p.x,p.y,hauteur*.21,hauteur*.035,.28);
            Planche.perso(ctx,Art.renfort15,(j+rang*3)&7,p.x,p.y+hauteur*.018,hauteur,j<0?1:-1);
          }
        }
        if (pe.d > 0.5) {
          const w = 9.2 * K * pe.s + 67*(1-z/ZFIN), hS = w*.25, top = pe.y - hS;
        if(Art.poste15.naturalWidth){
          const hauteur=w*.83;
          ombre(ctx,pe.x,pe.y,w*.57,w*.054,.42);
          for(const sens of [-1,1]){
            drapeauFO(ctx,pe.x+(sens<0?-.78:.505)*w,pe.y-w*.23,w*.35,t+sens);
          }
          ctx.save();
          ctx.translate(pe.x-w/2,pe.y-hauteur);
          ctx.scale(w/627,hauteur/619);
          ctx.clip(podium,"evenodd");
          const demi=Art.poste15.naturalWidth/2;
          ctx.drawImage(Art.poste15,0,demi,demi,demi,0,0,627,627);
          ctx.restore();
        }else{
          ctx.fillStyle = "#5a3a26"; ctx.fillRect(pe.x - w / 2, top, w, hS);
          ctx.fillStyle = "#c4211c"; ctx.fillRect(pe.x - w / 2, top + hS * 0.25, w, hS * 0.75);
          ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.max(8, hS * 0.4)}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("FORCE OUVRIÈRE", pe.x, top + hS * 0.62, w * 0.9);
          ctx.fillStyle = "#2a2a30"; for (const s of [-1, 1]) ctx.fillRect(pe.x + s * w * 0.44 - 10 * pe.s, top - hS * 1.2, 20 * pe.s, hS * 1.2);
          ctx.fillStyle = "#7a5a40"; for (let i = 0; i < 4; i++) ctx.fillRect(pe.x - w * 0.08, top + hS - i * hS * 0.25, w * 0.16, hS * 0.06);
        }
        }
        // la foule, du plus loin au plus près
        const visibles = [];
        for (const g of gens) {
          const d = g.z - camera + recul;
          if (d > 3 && d < 38 && Math.abs(g.X)*K*recul < (W/2+40)*d)
            visibles.push({ g, p: P(g.X, g.z) });
        }
        visibles.sort((a, b) => b.p.d - a.p.d);
        let jcDessine = false;
        const dessinerJC = () => {
          jcDessine = true;
          const pj = P(X, z);
          const monte = fin > 0 ? lisse((t - fin) / 1.2) : 0;
          const cible = P(0,ZFIN+1.6);
          const px = pj.x*(1-monte), py = pj.y+(cible.y-1.75*K*cible.s-pj.y)*monte;
          const pied = px+cible.x*monte, taille = 150*(pj.s+(cible.s-pj.s)*monte);
          ombre(ctx,pied,py,taille*.2,taille*.038,.32);
          jcDos(ctx,pied,py,taille,{pas:v>.2 || (monte>0 && monte<1) ? z*1.7+monte*5 : null, angle:derive*.08});
        };
        let prochaineMain = null;
        for (const { g, p } of visibles) {
          if (!jcDessine && g.z < z) dessinerJC();
          const a = lisse((p.d-3)/1.2);
          if (g.sil) {
            const h = 150 * p.s * 0.92;
            if (p.x < -40 || p.x > W + 40) continue;
            Figurant.silhouette(ctx, g.f, { x: p.x, y: p.y, h, t, bras: g.bras, alpha: a, saut: 0 });
            if (g.drapeau && p.d > 5 && p.x>0 && p.x+h*.6<W) drapeauFO(ctx,p.x+h*.12,p.y-h*.7,h*.67,t+g.ph);
            continue;
          }
          // taper dans la main
          if (g.tend && !g.check) {
            if (g.z - z < 0.3 && g.z - z > -0.6) {
              if (Math.abs(X - g.X) < 1.02) {
                g.check = true; checks++; S("check"); vibrer(20);
                const c = ENCOURAGEMENTS[(checks - 1) % ENCOURAGEMENTS.length];
                dire(c[0], t);
                if (V && t > tVoix) { tVoix = t + 0.9; if (c[1] === "chœur") V.choeur(c[2], { nombre: 6, vol: 0.8, ecart: 0.08 }); else V.dire(c[1], { vol: 0.95, pan: g.cote * 0.5 }); }
              } else if (g.z - z < -0.5) g.check = "rate";
            }
            if (!g.check && g.z - z > -0.2 && (!prochaineMain || g.z < prochaineMain.g.z)) prochaineMain = { g, p };
          }
          let pose = g.drapeau ? "drapeau" : g.tend && !g.check ? "tend" : Math.sin(t * 2 + g.ph) > 0.3 ? "poing" : "applaudit";
          if (g.check === true) pose = "haut";
          Figurant.dessiner(ctx, g.f, { checkPossible:g.tend, x: p.x, y: p.y, h: 150 * p.s * 0.92, pose, sens: g.cote > 0 ? -1 : 1, temps: t, alpha: a, saut: 0, bouche: Math.sin(t * 6 + g.ph) > 0.4 ? 0.6 : 0 });
          if (g.tend && !g.check) {
            const hx = p.x - g.cote * 24 * p.s, hy = p.y - 90 * p.s, rr = 13 * p.s + 5;
            const proche = g.z - z < 3;
            ctx.fillStyle = `rgba(255,220,80,${proche ? 0.25 : 0.12})`; ctx.beginPath(); ctx.arc(hx, hy, rr * 1.25, 0, 7); ctx.fill();
            ctx.strokeStyle = `rgba(255,220,80,${0.55 + 0.4 * Math.sin(t * 8)})`; ctx.lineWidth = proche ? 4 : 3; ctx.beginPath(); ctx.arc(hx, hy, rr, 0, 7); ctx.stroke();
          }
        }
        if (!jcDessine) dessinerJC();
        // une petite flèche au sol montre de quel côté est la prochaine main
        const pj = P(X, z);
        if (prochaineMain && fin < 0) {
          const g = prochaineMain.g, d = g.z - z;
          if (d < 4.5 && Math.abs(X - g.X) > 0.9) {
            const sens = Math.sign(g.X - X), ax = pj.x + sens * 58, ay = pj.y - 18, k = 0.6 + 0.4 * Math.sin(t * 9);
            ctx.save(); ctx.globalAlpha = lisse((4.5 - d) / 1) * k; ctx.fillStyle = "#ffd23a"; ctx.strokeStyle = "#5a3d00"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(ax + sens * 22, ay); ctx.lineTo(ax, ay - 14); ctx.lineTo(ax, ay - 6); ctx.lineTo(ax - sens * 16, ay - 6); ctx.lineTo(ax - sens * 16, ay + 6); ctx.lineTo(ax, ay + 6); ctx.lineTo(ax, ay + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
        // bulle et consignes
        if (t - tBulle < 1.5) bulleDans(ctx, W, bulleTxt, pj.x, pj.y - 170*pj.s, lisse((t - tBulle) / 0.15) * (1 - lisse((t - tBulle - 1.2) / 0.3)), 13.5);
        const G = window.Guide;
        // Claude 15/12 : les deux consignes passent l'une après l'autre, au même endroit (elles se superposaient)
        if (t > 0.8 && t < 3.6 && !aBouge) {
          pilule(ctx, "Glisse ton doigt à gauche ou à droite", W / 2, H * 0.36, { taille: 13.5, alpha: lisse((t - 0.8) / 0.4) * (1 - lisse((t - 3.3) / 0.3)) });
          if (G) G.main(ctx, W / 2, H * 0.6, { geste: "glisseH", t, taille: 54, alpha: lisse((t - 1) / 0.4) });
        }
        if (tConsigne2 === null && t > 3.6) tConsigne2 = t;
        if (tConsigne2 !== null && t - tConsigne2 < 4.2) pilule(ctx, "Passe tout près des mains tendues pour taper dedans !", W / 2, H * 0.36, { taille: 13, alpha: lisse((t - tConsigne2) / 0.4) * (1 - lisse((t - tConsigne2 - 3.8) / 0.4)) });
        pilule(ctx, `${checks} check${checks > 1 ? "s" : ""}`, 58, 36, { taille: 14, fond: "#ffcf3a", couleur: "#3a2600", gras: 800 });
        if (t < 2.4) bulle(ctx, "J'arrive, les camarades !", W / 2, H * 0.5, lisse((t - 0.4) / 0.3) * (1 - lisse((t - 2.1) / 0.3)), 14);
        if (z >= ZFIN && fin < 0) { fin = t; if (V) V.acclamer(0.7); else S("ouais", 0.7); Son.regler("batucada", { chaleur: 0.6 }); }
        voile(ctx, W, H, 1 - lisse(t / 0.6));
        if (fin > 0) { const a = lisse((t - fin - 0.9) / 0.6); voile(ctx, W, H, a); if (a >= 1) e.terminer(checks); }
      },
    });
  }


  window.Republique = Object.assign(window.Republique || {}, { cortege, drapeauFO });
})();
