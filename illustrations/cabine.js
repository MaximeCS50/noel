// =====================================================================
//  CABINE DE CONDUITE (Claude) — Papa conduit sa rame, vue de son poste.
//   await Cabine.conduire(zone, images, { depuis, vers, distance, signal, quai })
//  Le levier (manipulateur) : glisser le doigt vers le haut = traction,
//  vers le bas = frein ; il reste où on le laisse. But : s'arrêter pile au repère.
//  On ne perd jamais : trop loin → petite marche arrière ; feu grillé → freinage
//  d'urgence puis on repart.
//  quai : "manif" (République, les camarades en rouge l'attendent) ou "normal".
//  signal : distance (m) d'un feu rouge dans le tunnel, ou null.
// =====================================================================
(function () {
  const { lisse, limite, pilule, bulle, voile, lancerScene, vibrer, POLICE } = window.Atelier;
  const S = (n, ...a) => window.Son && Son.jouer(n, ...a);

  function voyageursDuQuai(type, D) {
    const liste = [];
    if (type === "manif") {
      for (let i = 0; i < 36; i++) {
        const f = Figurant.creer(500 + i, { rouge: i % 7 !== 0 });
        const bout = i < 12;     // le groupe qui attend Papa au bout du quai
        liste.push({ f, z: bout ? D + 10 + (i % 4) * 2.4 + Math.random() : D - 125 + Math.random() * 122, X: bout ? 2.15 + Math.floor(i/4)*1.13 + Math.random()*.42 : 2.1 + Math.random()*3.1, drapeau: i % 4 === 1, phase: i });
      }
    } else {
      for (let i = 0; i < 16; i++) {
        const f = Figurant.creer(900 + i, { rouge: false });
        liste.push({ f, z: D - 120 + Math.random() * 128, X: 2.3 + Math.random() * 2.9, drapeau: false, phase: i });
      }
    }
    return liste.sort((a, b) => b.z - a.z);
  }

  // Matières déroulées sur 16 mètres. Chaque ligne représente une hauteur
  // du mur, une portion de la voûte ou une bande du sol.
  function matieres(vers) {
    const toile=document.createElement("canvas");
    toile.width=1024; toile.height=2496;
    const c=toile.getContext("2d");
    let graine=513;
    const hasard=()=> (graine=Math.imul(1664525,graine)+1013904223>>>0)/4294967296;
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function carreaux(y,h,clair){
      const pas=clair?12:24;
      rect(0,y,1024,h,clair?"#918171":"#191619");
      for(let j=0;j<h;j+=pas)for(let i=-(j/pas%2)*pas;i<1024;i+=pas*2){
        const l=(clair?80:26)+hasard()*(clair?10:12);
        rect(i,y+j,pas*2-1,pas-1,"hsl(32 24% "+l+"%)");
        rect(i,y+j,pas*2-1,1,clair?"#fffdf3":"#ac886455");
        rect(i,y+j+pas-2,pas*2-1,1,"#432d1b40");
      }
    }
    rect(0,0,1024,448,"#231e1d");
    for(let i=0;i<32000;i++){
      const x=hasard()*1024,y=hasard()*447,r=2+hasard()*6;
      c.fillStyle="hsl(27 12% "+(10+hasard()*23)+"%)";
      c.beginPath();c.moveTo(x,y);c.lineTo(x+r*.68,y-r*.2);
      c.lineTo(x+r,y+r*.4);c.lineTo(x+r*.32,y+r*.77);c.lineTo(x-r*.16,y+r*.4);
      c.closePath();c.fill();
      c.strokeStyle="#100e0b73";c.stroke();
      c.fillStyle="#f1cc9740";c.beginPath();c.moveTo(x,y);
      c.lineTo(x+r*.68,y-r*.2);c.lineTo(x+r*.33,y+r*.25);c.fill();
    }
    const ombre=c.createLinearGradient(0,0,0,448);
    for(const [u,col] of [[0,"#08070acf"],[.37,"#09061177"],[.5,"#08070a12"],[.64,"#08070a94"],[1,"#08070add"]])ombre.addColorStop(u,col);
    rect(0,0,1024,448,ombre);
    rect(0,448,1024,256,"#877568");
    for(let j=0;j<8;j++)for(let i=0;i<1024;i+=48)
      rect(i,448+j*32,47,31,"hsl(31 15% "+(51+hasard()*7)+"%)");
    rect(0,448,1024,10,"#f7e4c4");rect(0,464,1024,10,"#efa826");
    for(let i=0;i<1024;i+=5)rect(i,452,2,2,"#bca98c");
    for(let i=0;i<1024;i+=256){
      const reflet=c.createRadialGradient(i+128,520,0,i+128,520,114);
      reflet.addColorStop(0,"#ffeab170");reflet.addColorStop(1,"#ffdda000");
      rect(i,448,256,256,reflet);
    }
    rect(0,704,1024,64,"#433a33");
    for(let i=0;i<1024;i+=32)rect(i,704,1,64,"#1e1a18");
    rect(0,704,1024,7,"#ac9380");
    carreaux(768,768,false);
    for(const y of [818,827,836,883,891]){
      rect(0,y,1024,6,"#110f10");rect(0,y,1024,1,"#85735a");
    }
    for(let i=0;i<1024;i+=128){
      rect(i,794,6,115,"#201e1c");rect(i,794,2,115,"#74634e");
    }
    carreaux(1536,960,true);
    for(const y of [1540,1700]){
      rect(0,y,1024,13,"#12314b");rect(0,y+13,1024,2,"#d19747");
    }
    // Affiches peintes en coordonnées du mur de droite.
    c.save();c.translate(1024,0);c.scale(-1,1);
    for(const i of [68,654]){
      rect(i,1572,88,116,"#382821");rect(i+3,1575,82,110,"#ffe5af");
      rect(i+6,1578,76,104,i===68?"#51898b":"#b44b33");
      c.fillStyle="#ffd678";c.beginPath();c.arc(i+47,1613,20,0,7);c.fill();
      for(let j=0;j<3;j++){
        c.fillStyle=["#ba733e","#704439","#223344"][j];c.beginPath();
        c.moveTo(i+6,1630+j*15);c.lineTo(i+30+j*18,1604+j*19);
        c.lineTo(i+82,1646+j*12);c.lineTo(i+82,1682);c.lineTo(i+6,1682);c.fill();
      }
      c.fillStyle="#ffe8ac";c.font="bold 12px Georgia";c.fillText(i===68?"AUVERGNE":"VACANCES",i+8,1676,72);
    }
    rect(284,1575,276,65,"#775535");rect(286,1577,272,61,"#fff1c8");rect(289,1580,266,55,"#112c52");
    c.font="bold 39px Georgia";c.fillStyle="#fff6d8";c.textAlign="center";c.fillText(vers,422,1620,246);
    c.restore();
    // Ombres des nervures et lumière locale des suspensions.
    for(const [y,h,clair] of [[768,768,false],[1536,960,true]]){
      for(let i=0;i<1024;i+=256){
        rect(i,y,12,h,clair?"#80684f88":"#171419");
        rect(i+1,y,2,h,clair?"#fff4d7":"#806549");
        const g=c.createLinearGradient(i,y,i+256,y);
        g.addColorStop(0,clair?"#39251170":"#100f17cf");
        g.addColorStop(.48,clair?"#fff1c52b":"#e7923026");
        g.addColorStop(1,clair?"#39251170":"#100f17cf");
        rect(i,y,256,h,g);
        for(const ligne of clair?[1975,2249]:[782,984,1512]){
          c.shadowBlur=25;c.shadowColor=clair?"#ffdb85":"#ff9b27";
          rect(i+55,ligne-6,146,14,"#432e20");rect(i+59,ligne-4,138,9,"#fff9d6");
          c.shadowBlur=0;
        }
      }
    }
    rect(0,768,1024,768,"#09081a3b");
    // Les détails plus fins qu'un pixel sont filtrés avant le trajet.
    const niveaux=[new Uint32Array(c.getImageData(0,0,1024,toile.height).data.buffer)];
    let source=toile;
    for(let j=1;j<=4;j++){
      const petit=document.createElement("canvas");
      petit.width=source.width/2;petit.height=source.height/2;
      const pinceau=petit.getContext("2d");
      pinceau.drawImage(source,0,0,petit.width,petit.height);
      niveaux.push(new Uint32Array(pinceau.getImageData(0,0,petit.width,petit.height).data.buffer));
      source=petit;
    }
    return niveaux;
  }

  // Depuis la cabine, un rayon par pixel rencontre le sol, le mur ou
  // la voûte elliptique. Seule la distance parcourue change entre deux images.
  function perspective(W,H,cx,cy,F,CAM,texture) {
    const toile=document.createElement("canvas");toile.width=W;toile.height=H;
    const c=toile.getContext("2d"), image=c.createImageData(W,H);
    const pixels=new Uint32Array(image.data.buffer);
    function plan(station){
      const largeur=station?5.55:3.3, hauteur=station?3.15:2.55, rayon=station?2.45:1.75;
      const table=new Int32Array(W*H);
      for(let i=0;i<table.length;i++){
        const u=(i%W+.5-cx)/F,v=(cy-Math.floor(i/W)-.5)/F;
        let d=largeur/Math.abs(u),y=CAM+d*v,ligne;
        if(y>hauteur){
          const a=(u/largeur)**2+(v/rayon)**2,b=(CAM-hauteur)*v/rayon**2;
          d=(Math.sqrt(b*b+a*(1-((CAM-hauteur)/rayon)**2))-b)/a;
          const angle=Math.acos(Math.max(-1,Math.min(1,-u*d/largeur)));
          ligne=(station?1728:960)+Math.min(.99999,angle/Math.PI)*(station?768:576);
        }else if(y<0){
          d=-CAM/v;ligne=224+u*d*40;
        }else ligne=station?1536+(hauteur-y)*64:768+(hauteur-y)*74;
        if(station && u>0 && v<0){
          const bord=1.55/u, sol=(1-CAM)/v;
          if(sol<=bord && bord<d){d=bord;ligne=704-64*(CAM+v*d-1)}
          else if(sol>bord && sol<d){d=sol;ligne=448+(u*d-1.55)*64}
        }
        // Le mur gauche reçoit uniquement les carreaux, sans écriture inversée.
        if(station && u<0 && ligne>=1536 && ligne<1728)ligne=1810+(ligne-1536)*.68;
        const niveau=d<4?0:d<7?1:d<12?2:d<22?3:4;
        table[i]=(niveau<<28)+((ligne>>niveau)<<16)+Math.min(65535,Math.round(d*64));
      }
      return table;
    }
    const tunnel=plan(false),quai=plan(true);
    return (ctx,x,debut,fin)=>{
      const pos=Math.round(x*64), entree=Math.round(debut*64), sortie=Math.round(fin*64);
      for(let i=0;i<pixels.length;i++){
        let p=tunnel[i],d=p&65535;
        if(d>=entree && d<sortie){p=quai[i];d=p&65535}
        const niveau=p>>>28;
        pixels[i]=d>=sortie?0xff191518:texture[niveau][(((p>>>16)&4095)<<(10-niveau))+(((d+pos)&1023)>>niveau)];
      }
      c.putImageData(image,0,0);ctx.drawImage(toile,0,0);
    };
  }

  function conduire(zone, images, op = {}) {
    const depuis = op.depuis || "Montfermeil", vers = op.vers || "République";
    const D = op.distance || 300, VMAX = 25, F = 290, CAM = 2.0;
    const SIG = op.signal || null, quai = op.quai || "normal";
    const P0 = D - 130, P1 = D + 22;                     // le quai (en mètres)
    const texture=matieres(vers);
    let projeter, hauteurVue;
    const voyageurs = voyageursDuQuai(quai, D);
    let effort = 0, course = 120;
    let x = 0, v = 0, levier = 0, levier0 = 0, y0 = 0, tenu = false, aTouche = false, cranAvant = 0;
    let etat = "route", tStop = -1, tArrive = -1, recul = false, urgence = false, depart = false, freinSon = false;
    let feu = SIG ? "rouge" : null, tFeuArret = -1, grille = false, urgenceFeu = false, tVert = -1, dernierTap = -9, klaxonX = 0, klaxonY = 0, resultat = "";
    let pccAnnonce = false, radioTxt = "", tRadio = -9;
    window.Cabine.etat = () => ({ x, v, levier, etat, feu, D, SIG, resultat });   // pour les tests
    // Message radio du PCC (poste de commande) : grésillement, puis la voix
    const pcc = (id, texte, t) => { radioTxt = texte; tRadio = t; S("radio"); setTimeout(() => { const d = window.Voix ? Voix.dire(id, { vol: 1.1 }) : 0; setTimeout(() => S("radioFin"), (d || 1.4) * 1000 + 80); }, 180); };
    Son.musique(null); Son.ambiance("station", false); Son.ambiance("metro", true, 1, { vitesse: 0 });
    setTimeout(() => S("bipCabine"), 500);

    return lancerScene(zone, {
      appui(p, e) {
        if (Math.hypot(p.x - klaxonX, p.y - klaxonY) < 34) { S("klaxonMetro"); vibrer(15); return; }
        tenu = true; levier0 = levier; y0 = p.y; dernierTap = e.t;
      },
      glisse(p) {
        if (!tenu || etat !== "route" || urgence || recul || (tStop >= 0 && x >= D-7)) return;
        let l = limite(levier0 - (p.y - y0) / course, -1, 1);
        if (Math.abs(l) < 0.07) l = 0;                   // cran du neutre
        if (Math.abs(l) === 1) { y0 = p.y; levier0 = l; }
        levier = l; aTouche = true;
        const cran = Math.round(levier * 4);
        if (cran !== cranAvant) { cranAvant = cran; S("levier"); vibrer(6); }
      },
      leve() { tenu = false; },
      dessin(ctx, e, dt) {
        const { W, H, t } = e;
        // ------------------------------------------------- physique
        if (etat === "route") {
          let a;
          if (urgence) a = -6.5;
          else if (recul) a = 0;
          else a = levier > 0 ? 3.6 * levier * (1 - v / (VMAX + 4)) : levier < 0 ? 5.6 * levier : -0.25;
          if (x > D + 7 && a > 0) a = -0.22;          // repère dépassé : plus de traction, on attend la marche arrière
          // Mise en tension progressive, frein plus réactif que la traction.
          effort += (a - effort) * (1 - Math.exp(-dt / (a < effort ? .16 : .38)));
          if (urgence) effort = a;
          if (!recul) {
            const avant = v;
            v = limite(v + effort * dt, 0, VMAX);
            x += (avant + v) * .5 * dt;
            if (!v) effort = 0;
          }
          else { x = Math.max(D, x - 2.6 * dt); if (x <= D) { recul = false; arriver(t, "recul"); } }
          Son.regler("metro", { vitesse: v / 16 });
          if (!depart && v > 0.6) { depart = true; S("departRame"); }
          if (!freinSon && levier < -0.4 && v > 8) { freinSon = true; S("freinage"); }
          if (levier >= 0) freinSon = false;
          // feu rouge
          if (feu === "rouge" && SIG) {
            if (!pccAnnonce && SIG - x < 125) { pccAnnonce = true; pcc("pcc_rouge", "PCC à JC : signal fermé. Arrêtez-vous !", t); }
            if (x > SIG - 0.5 && !grille) { grille = true; urgence = true; urgenceFeu = true; S("alarme"); S("freinUrgence"); vibrer([80, 40, 80]); }
            if (v < 0.05 && depart && x > SIG - 170) {
              if (tFeuArret < 0) tFeuArret = t;
              if (t - tFeuArret > (grille ? 1.3 : 1.5)) {
                feu = "vert"; tVert = t; S("carillon"); urgence = false; urgenceFeu = false; levier = Math.min(levier, 0);
                pcc(grille ? "pcc_calme" : "pcc_vert", grille ? "PCC à JC… on se calme ! Voie libre." : "Voie libre. Vous pouvez repartir.", t);
              }
            }
            else tFeuArret = -1;
          }
          // trop vite près du bout du quai : freinage d'urgence automatique
          if (!urgence && !recul && v > .05 && x > D - 70 && x + (v * v) / 13 > D + 2) { urgence = true; S("freinUrgence"); }
          // arrêt
          if (v < 0.05 && depart && !recul) {
            if (tStop < 0) tStop = t;
            if (urgence && x > D - 60) { urgence = false; levier = 0; }
            if (t - tStop > 0.35 && (feu !== "rouge" || x > SIG)) {
              if (Math.abs(x - D) <= 7) arriver(t, "ok");
              else if (x > D + 7) { recul = true; levier = 0; S("bipCabine"); }
            }
          } else tStop = -1;
        }
        function arriver(tt, comment) {
          etat = "quai"; tArrive = tt; v = 0; levier = 0; urgence = false;
          const ecart = Math.abs(x - D);
          resultat = comment === "recul" ? "Petite marche arrière… et voilà !" : ecart < 1.5 ? "Au centimètre près !" : ecart < 4 ? "Pile au repère !" : "Bien arrêté !";
          Son.ambiance("metro", false);
          const V = window.Voix, bravo = ecart < 4 && comment !== "recul";
          // l'ordre des sons à l'arrivée : portes, PCC, annonce, la foule qui scande, JC qui salue
          setTimeout(() => { S("pschitt"); S("carillon"); Son.ambiance("station", true, 0.8); if (quai === "manif") Son.ambiance("manif", true, 0.9, { chaleur: 0.6 }); }, 450);
          if (bravo) setTimeout(() => pcc("pcc_bravo", "Bel arrêt, JC !", tArrive + 0.7), 700);
          setTimeout(() => {
            const idAnnonce = "ann_" + vers.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace(/^saintmichel.*/, "stmichel");
            if (V && V.existe(idAnnonce)) V.dire(idAnnonce, { vol: 0.95 }); else Son.annonce(vers, 0);
          }, 2000);
          if (quai === "manif") {
            setTimeout(() => {
              if (!V) { S("ouais", 0.8); return; }
              V.acclamer(0.7);
              const t0 = V.maintenant() + 0.4;
              for (let i = 0; i < 4; i++) V.choeur(i % 2 ? "s_ce" : "s_ji", { t0: t0 + i * 0.42, nombre: 8, vol: 0.85, ecart: 0.04 });
            }, 2900);
            setTimeout(() => { if (V) V.dire("jc_salut"); }, 4900);
          }
        }

        // ------------------------------------------------- pare-brise : le tunnel
        const Hv = Math.round(H * 0.6), cx = 195, cy = Hv * 0.45;
        const P = (X, Y, Z) => ({ x: cx + (F * X) / Z, y: cy + (F * (CAM - Y)) / Z, k: F / Z });
        ctx.save();
        ctx.beginPath(); ctx.roundRect(8, 6, W - 16, Hv - 4, 22); ctx.clip();
        const fond = ctx.createLinearGradient(0, 0, 0, Hv); fond.addColorStop(0, "#0c0e13"); fond.addColorStop(0.5, "#15181f"); fond.addColorStop(1, "#262a31");
        ctx.fillStyle = fond; ctx.fillRect(0, 0, W, Hv);
        const Za = P0 - x, Zb = P1 - x;
        // Les parois, les câbles et les voies partagent la position de la cabine.
        const bande = (X,Y,dx,dy,z1,z2,couleur) => {
          ctx.fillStyle = couleur;
          ctx.beginPath();
          for(const p of [P(X,Y,z1),P(X+dx,Y+dy,z1),P(X+dx,Y+dy,z2),P(X,Y,z2)]) ctx.lineTo(p.x,p.y);
          ctx.closePath(); ctx.fill();
        };
        if(hauteurVue!==Hv){
          projeter=perspective(W,Hv,cx,cy,F,CAM,texture);
          hauteurVue=Hv;
        }
        projeter(ctx,x,Za,Zb);
        // Les accessoires ont eux aussi une position fixe le long des rails.
        if(Za>0){
          for(const sens of [-1,1]){
            bande(1.47*sens,.08,1.8*sens,0,1,Za,"#211e1ccb");
            bande(1.47*sens,.09,.075*sens,0,1,Za,"#af8b5e");
          }
          for(let zw=P0-2;zw>x+3;zw-=4){
            const d=zw-x;
            if(d>57)continue;
            for(const sens of [-1,1]){
              const p=P(sens*3.23,2.25,d),r=p.k*.86;
              const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
              g.addColorStop(0,"#ffb33f66");g.addColorStop(1,"#ffb33f00");
              ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
            }
          }
        }
        if(Zb>1.3 && Za<260){
          ctx.save();
          if(Za>0){
            const k=F/Za;
            ctx.beginPath();ctx.roundRect(cx-3.3*k,cy-2.3*k,6.6*k,4.3*k,[1.75*k,1.75*k,0,0]);ctx.clip();
          }
          const proche=Math.max(1,Za);
          bande(-1.56,.16,-4,0,proche,Zb,"#3d352dd9");
          bande(-1.56,0,0,.16,proche,Zb,"#211b19");
          bande(-1.56,.16,-.09,0,proche,Zb,"#ac9480");
          for(let zw=P1-1;zw>x+proche;zw-=2){
            const d=zw-x;
            if(d>70)continue;
            bande(-1.56,.16,-4,0,d,d+.035,"#18151a");
            bande(1.56,.93,0,-.93,d,d+.13,"#17161980");
          }
          // Portique de sortie.
          const sortie=P(0,0,Zb), k=sortie.k;
          ctx.fillStyle="#3e342e";ctx.beginPath();
          ctx.roundRect(cx-5.55*k,cy-3.6*k,11.1*k,4.6*k,[2.45*k,2.45*k,0,0]);ctx.fill();
          ctx.fillStyle="#100f13";ctx.strokeStyle="#ab9473";ctx.lineWidth=.11*k;
          ctx.beginPath();ctx.roundRect(cx-2.4*k,cy-2.25*k,4.8*k,4.25*k,[2.2*k,2.2*k,0,0]);ctx.fill();ctx.stroke();
          for(const sens of [-1,1]){
            ctx.fillStyle="#ffdda5";ctx.fillRect(cx+(sens*3.9-.5)*k,cy-1.6*k,k,.12*k);
          }
          // Assises orange et pieds métalliques, du fond vers la cabine.
          for(let zw=P1-5;zw>P0+3;zw-=16){
            for(let j=0;j<4;j++){
              const d=zw-x-j*.73;
              if(d<5 || d>80)continue;
              const base=P(4.8,1,d);
              ctx.fillStyle="#27140677";ctx.beginPath();
              ctx.ellipse(base.x,base.y,.55*base.k,.06*base.k,0,0,7);ctx.fill();
              bande(4.77,1,0,.43,d,d+.1,"#372e2c");
              bande(4.53,1.38,.58,.04,d,d+.68,"#ffad47");
              bande(4.53,1.38,0,-.09,d,d+.68,"#ae4219");
              bande(5.11,1.42,.09,.55,d,d+.68,"#c74a15");
              bande(5.2,1.97,-.04,.04,d,d+.68,"#ffbe62");
            }
          }
          for(let zw=P1-2;zw>P0;zw-=5){
            const d=zw-x;
            if(d<proche || d>80)continue;
            const debut=Math.max(proche,d-3.4);
            for(const sens of [-1,1]){
              const X=sens*2.35;
              for(const zFixe of [d,d-3.25]){
                if(zFixe<proche)continue;
                const a=P(X,5.36,zFixe),b=P(X,3.8,zFixe);
                ctx.fillStyle="#564331";ctx.fillRect(a.x,a.y,Math.max(.7,.025*a.k),b.y-a.y);
              }
              bande(X,3.8,0,.08,debut,d,"#69513a");
              bande(X,3.8,.18*sens,0,debut,d,"#fffde8");
            }
          }
          // voyageurs (ou les camarades !)
          for (const g of voyageurs) {
            const Z = g.z - x; if (Z < 3.2 || Z > 150) continue;
            const p = P(g.X, 1, Z), h = p.k * 1.72;
            if (h < 5) continue;
            const arrive = etat === "quai";
            const pose = quai === "manif" ? (g.drapeau ? "drapeau" : arrive || Z < 40 ? (g.phase % 3 ? "haut" : "applaudit") : "bas") : "bas";
            const saut = 0;
            Figurant.dessiner(ctx, g.f, { x: p.x, y: p.y, h, pose, temps: t, saut, bouche: quai === "manif" && Z < 40 ? 0.5 + 0.5 * Math.sin(t * 5 + g.phase) : 0 });
          }
          if (quai === "manif") {
            const Z1 = D + 13 - x, Z2 = D + 13 - x;
            if (Z1 > 3.2 && Z1 < 160) {
              const a = P(1.7, 3.65, Z1), b = P(5.3, 3.65, Z2);
              Figurant.banderole(ctx, Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.y, b.y), Math.max(8, a.k * 0.55), "ON T'ATTEND JC !", t);
            }
          }
          ctx.restore();
        }
        // ---- voie : rails, traverses, rail de traction ----
        for(let i=1;i<=53;i++){
          const d=1+i*1.15-x%1.15;
          const a=P(-1.13,0,d), b=P(1.13,0,d);
          const ht=Math.max(.45,F*CAM*.23/(d*d));
          ctx.fillStyle="#120d09bb";ctx.fillRect(a.x,b.y,b.x-a.x,ht*1.28);
          ctx.fillStyle="#72533bb5";ctx.fillRect(a.x,b.y,b.x-a.x,ht);
          ctx.fillStyle="#c79b6f70";ctx.fillRect(a.x,b.y,b.x-a.x,ht*.18);
          for(const sens of [-1,1]){
            const vis=P(.86*sens,.015,d);
            ctx.fillStyle="#251c16";ctx.fillRect(vis.x-a.k*.05,vis.y,a.k*.1,ht*.85);
          }
        }
        for(const X of [-.72,.72,1.25]){
          bande(X-.075,.025,.15,0,1,150,"#101217");
          bande(X-.048,.12,.096,0,1,150,X>1?"#a88a5b":"#89715b");
          bande(X-.045,.125,.023,0,1,100,"#e2c390");
        }
        // Assombrissement du pourtour du pare-brise.
        const ombrage=ctx.createRadialGradient(cx,cy,35,cx,cy,Hv*.68);
        ombrage.addColorStop(0,"#120e0800");ombrage.addColorStop(.66,"#1b15222a");ombrage.addColorStop(1,"#080815aa");
        ctx.fillStyle=ombrage;ctx.fillRect(0,0,W,Hv);
        // ---- feu de signalisation ----
        if (SIG) {
          const Z = SIG - x;
          if (Z > 1.8 && Z < 320) {
            const p = P(2.7, 2.3, Z), r = Math.max(1.6, p.k * 0.13);
            ctx.fillStyle = "#08090b"; ctx.beginPath(); ctx.roundRect(p.x - r * 1.4, p.y - r * 3.2, r * 2.8, r * 5.6, r * 0.6); ctx.fill();
            const allume = feu === "rouge" ? [255, 60, 50] : [60, 255, 120], ly = feu === "rouge" ? p.y - r * 1.5 : p.y + r * 1.3;
            const g = ctx.createRadialGradient(p.x, ly, 0, p.x, ly, r * 7); g.addColorStop(0, `rgba(${allume},0.75)`); g.addColorStop(1, `rgba(${allume},0)`);
            ctx.fillStyle = g; ctx.fillRect(p.x - r * 7, ly - r * 7, r * 14, r * 14);
            ctx.fillStyle = `rgb(${allume})`; ctx.beginPath(); ctx.arc(p.x, ly, r, 0, 7); ctx.fill();
            ctx.strokeStyle = "#3a3d44"; ctx.lineWidth = Math.max(1, r * 0.5); ctx.beginPath(); ctx.moveTo(p.x, p.y + r * 2.4); ctx.lineTo(p.x, P(2.7, 0, Z).y); ctx.stroke();
          }
        }
        // ---- règle de précision près du repère ----
        const reste = D - x;
        if (etat === "route" && reste < 70 && reste > -30) {
          const a = lisse((70 - reste) / 15), bx = 40, bw = W - 80, by = Hv - 46;
          ctx.save(); ctx.globalAlpha = a;
          ctx.fillStyle = "rgba(10,12,18,0.72)"; ctx.beginPath(); ctx.roundRect(bx - 12, by - 22, bw + 24, 44, 14); ctx.fill();
          const ech = (m) => bx + bw * (1 - limite((m + 30) / 100, 0, 1));       // 70 m … -30 m
          ctx.fillStyle = "rgba(80,220,120,0.85)"; ctx.fillRect(ech(7), by - 7, ech(-7) - ech(7), 14);
          ctx.fillStyle = "#fff"; ctx.fillRect(ech(0) - 1.5, by - 12, 3, 24);
          ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.font = `700 10px ${POLICE}`; ctx.textAlign = "center"; ctx.fillText("REPÈRE", ech(0), by + 18);
          const mx = ech(reste);
          ctx.fillStyle = "#ffcf3a"; ctx.beginPath(); ctx.moveTo(mx, by - 9); ctx.lineTo(mx - 8, by - 19); ctx.lineTo(mx + 8, by - 19); ctx.fill();
          ctx.fillRect(mx - 2, by - 10, 4, 20);
          ctx.restore();
        }
        // reflets sur la vitre
        ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.beginPath(); ctx.moveTo(40, 6); ctx.lineTo(120, 6); ctx.lineTo(30, Hv); ctx.lineTo(8, Hv); ctx.fill();
        ctx.restore();
        // cadre du pare-brise
        ctx.strokeStyle = "#0a0b0e"; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(8, 6, W - 16, Hv - 4, 22); ctx.stroke();
        // trajet (en haut)
        const avance = limite(x / D, 0, 1);
        ctx.fillStyle = "rgba(10,14,24,0.78)"; ctx.beginPath(); ctx.roundRect(28, 18, W - 56, 50, 16); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = `800 ${vers.length > 12 ? 12.5 : 14}px ${POLICE}`; ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left"; ctx.fillText(depuis, 44, 40); ctx.textAlign = "right"; ctx.fillText(vers, W - 44, 40);
        ctx.fillStyle = "#8b5a3c"; ctx.fillRect(48, 52, W - 96, 4); ctx.fillStyle = "#ff922f"; ctx.fillRect(48, 52, (W - 96) * avance, 4);
        for (const px of [48, W - 48, 48 + (W - 96) * avance]) { ctx.fillStyle = px === W - 48 ? "#fff" : "#ff922f"; ctx.beginPath(); ctx.arc(px, 54, 6, 0, 7); ctx.fill(); }

        // ------------------------------------------------- tableau de bord
        const yT = Hv + 4, hT = H - yT;
        const tb = ctx.createLinearGradient(0, yT, 0, H); tb.addColorStop(0, "#30343c"); tb.addColorStop(1, "#1a1c21");
        ctx.fillStyle = tb; ctx.fillRect(0, yT, W, hT);
        ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(0, yT, W, 3);
        Planche.fond(ctx,Art.poste15,1,0,yT,W,hT);
        // compteur de vitesse
        const kx = 76, ky = yT + Math.min(hT * 0.42, 120), kr = Math.min(60, hT * 0.28);
        ctx.fillStyle = "#101216"; ctx.beginPath(); ctx.arc(kx, ky, kr + 8, 0, 7); ctx.fill();
        ctx.strokeStyle = "#3c414b"; ctx.lineWidth = 3; ctx.stroke();
        Planche.service(ctx,8,kx-kr-11,ky-kr-11,2*kr+22,2*kr+22);
        const ang = (kmh) => Math.PI * 0.75 + (kmh / 100) * Math.PI * 1.5;
        ctx.strokeStyle = "rgba(255,80,60,0.8)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(kx, ky, kr - 4, ang(88), ang(100)); ctx.stroke();
        for (let k = 0; k <= 100; k += 10) {
          const a = ang(k); ctx.strokeStyle = "#cfd3da"; ctx.lineWidth = k % 20 ? 1.2 : 2.2;
          ctx.beginPath(); ctx.moveTo(kx + Math.cos(a) * (kr - 2), ky + Math.sin(a) * (kr - 2)); ctx.lineTo(kx + Math.cos(a) * (kr - (k % 20 ? 8 : 13)), ky + Math.sin(a) * (kr - (k % 20 ? 8 : 13))); ctx.stroke();
          if (k % 20 === 0) { ctx.fillStyle = "#9aa1ad"; ctx.font = `700 10px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(k, kx + Math.cos(a) * (kr - 24), ky + Math.sin(a) * (kr - 24)); }
        }
        const kmh = v * 3.6, an = ang(kmh);
        ctx.strokeStyle = "#ff5a3c"; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx + Math.cos(an) * (kr - 10), ky + Math.sin(an) * (kr - 10)); ctx.stroke();
        ctx.fillStyle = "#ff5a3c"; ctx.beginPath(); ctx.arc(kx, ky, 5, 0, 7); ctx.fill();
        ctx.fillStyle = "#e8ebf0"; ctx.font = `800 17px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(Math.round(kmh), kx, ky + kr * 0.5);
        ctx.fillStyle = "#7d8592"; ctx.font = `700 9px ${POLICE}`; ctx.fillText("km/h", kx, ky + kr * 0.5 + 14);
        // écran d'info
        const ix = 148, iy = yT + 22, iw = 100, ih = 74;
        ctx.fillStyle = "#0b1a14"; ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 8); ctx.fill();
        ctx.fillStyle = "#6dfca0"; ctx.font = `700 10px ${POLICE}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        ctx.fillText("PROCHAIN ARRÊT", ix + 8, iy + 16);
        ctx.font = `800 ${vers.length > 11 ? 10.5 : 13}px ${POLICE}`; ctx.fillText(vers, ix + 8, iy + 33, iw - 14);
        ctx.font = `700 11px ${POLICE}`;
        ctx.fillText(etat === "quai" ? "À quai" : recul ? "Recul…" : reste > 0 ? `Repère : ${Math.ceil(reste)} m` : `Dépassé : ${Math.ceil(-reste)} m`, ix + 8, iy + 52);
        if (feu) { ctx.fillStyle = feu === "rouge" ? "#ff6655" : "#6dfca0"; ctx.fillText(feu === "rouge" ? "● Signal fermé" : "● Voie libre", ix + 8, iy + 67); }
        // klaxon
        klaxonX = ix + iw / 2; klaxonY = iy + ih + Math.min(44, hT * 0.2);
        ctx.fillStyle = "#3a1f1c"; ctx.beginPath(); ctx.arc(klaxonX, klaxonY, 21, 0, 7); ctx.fill();
        ctx.fillStyle = "#c9342a"; ctx.beginPath(); ctx.arc(klaxonX, klaxonY - 2, 18, 0, 7); ctx.fill();
        Planche.service(ctx,7,klaxonX-28,klaxonY-28,56,56);
        ctx.fillStyle = "#fff"; ctx.font = `800 9px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KLAXON", klaxonX, klaxonY - 2);
        // le manipulateur (levier)
        const lx = W - 48, lt = yT + 26, lb = H - 34, lm = (lt + lb) / 2, ly = lm - levier * (lb - lt) / 2;
        ctx.fillStyle = "#0e1013"; ctx.beginPath(); ctx.roundRect(lx - 9, lt - 6, 18, lb - lt + 12, 9); ctx.fill();
        for (let i = -4; i <= 4; i++) { const yy = lm - (i / 4) * (lb - lt) / 2; ctx.fillStyle = i > 0 ? "#5fd08a" : i < 0 ? "#f0a040" : "#fff"; ctx.fillRect(lx - 24, yy - 1, i === 0 ? 14 : 9, 2); }
        ctx.font = `800 11px ${POLICE}`; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillStyle = "#5fd08a"; ctx.fillText("Traction", lx - 34, lt + 4);
        ctx.fillStyle = "#cfd3da"; ctx.fillText("0", lx - 34, lm);
        ctx.fillStyle = "#f0a040"; ctx.fillText("Frein", lx - 34, lb - 4);
        course = (lb-lt)/2;
        ctx.save(); ctx.translate(lx,ly);
        const metal = ctx.createLinearGradient(0,-18,0,18);
        ["#24252a","#c8c5b9","#6c6862","#25242a"].forEach((c,i)=>metal.addColorStop(i/3,c));
        const grip = ctx.createLinearGradient(0,-14,0,14);
        ["#ff9569","#dd472a","#a72615","#591811"].forEach((c,i)=>grip.addColorStop(i/3,c));
        const bloc = (x,y,w,h,r,c) => {ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
        bloc(-30,-14,60,40,11,"#09090a99");
        bloc(-30,-18,60,36,9,metal);
        bloc(-26,-15,52,30,7,grip);
        for(let j=-18;j<=18;j+=6) bloc(j,-10,2,20,1,"#421a153d");
        bloc(-20,-11,40,2,1,"#ffcf9c9c");
        bloc(-4,-2,8,4,2,"#fff3d4");
        ctx.restore();

        // ------------------------------------------------- consignes et messages
        const yC = Hv + 2, G = window.Guide;
        // le message radio du PCC (affiché comme un petit écran de radio)
        if (t - tRadio < 3.6 && radioTxt) {
          const a = lisse((t - tRadio) / 0.2) * (1 - lisse((t - tRadio - 3.2) / 0.4));
          ctx.save(); ctx.globalAlpha = a;
          ctx.font = `800 13px ${POLICE}`; const w = Math.min(W - 40, ctx.measureText(radioTxt).width + 64);
          ctx.fillStyle = "rgba(8,22,14,0.92)"; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 80, w, 40, 12); ctx.fill();
          ctx.strokeStyle = "#6dfca0"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#6dfca0"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.font = `900 10px ${POLICE}`; ctx.fillText("RADIO", W / 2 - w / 2 + 10, 100);
          for (let i = 0; i < 4; i++) { const hb = 3 + Math.abs(Math.sin(t * 18 + i * 1.7)) * 9; ctx.fillRect(W / 2 - w / 2 + 48 + i * 4, 100 - hb / 2, 2.5, hb); }
          ctx.fillStyle = "#e9fff0"; ctx.font = `800 13px ${POLICE}`; ctx.textAlign = "center"; ctx.fillText(radioTxt, W / 2 + 26, 100, w - 76);
          ctx.restore();
        }
        if (etat === "route") {
          if (!aTouche && t > 1.6) {
            pilule(ctx, "Pousse le levier vers le haut pour rouler", W / 2, yC - 92, { taille: 13.5, alpha: lisse((t - 1.6) / 0.4) });
            if (G) G.main(ctx, lx + 8, lm - 40, { geste: "haut", t, taille: 46, alpha: lisse((t - 1.6) / 0.4) });
          } else if (urgence && !urgenceFeu) pilule(ctx, "Trop vite ! Freinage automatique", W / 2, yC - 92, { taille: 13.5, fond: "#ffe2dc", couleur: "#a3261b" });
          else if (urgenceFeu) pilule(ctx, "Feu rouge grillé ! Freinage d'urgence", W / 2, yC - 92, { taille: 13.5, fond: "#ffe2dc", couleur: "#a3261b" });
          else if (feu === "rouge" && SIG - x < 150 && SIG - x > 0) {
            pilule(ctx, v > 0.1 ? "Feu rouge ! Arrête-toi avant le signal" : "Attends le feu vert…", W / 2, yC - 92, { taille: 13.5, fond: "#ffe9e4", couleur: "#a3261b" });
            if (v > 3 && levier >= 0 && G) G.main(ctx, lx + 8, lm + 40, { geste: "bas", t, taille: 46 });
          }
          else if (tVert > 0 && t - tVert < 2.4) {
            pilule(ctx, grille ? "Voie libre… mais doucement, JC !" : "Voie libre ! Tu peux repartir", W / 2, yC - 92, { taille: 13.5, fond: "#e4ffe9", couleur: "#1c6b3a" });
            if (levier <= 0 && G) G.main(ctx, lx + 8, lm - 40, { geste: "haut", t, taille: 46 });
          }
          else if (reste < v*v/10 + v*.95 + 4 && reste > 0 && v > 3) {
            pilule(ctx, "Tire le levier vers le bas pour freiner", W / 2, yC - 92, { taille: 13.5, alpha: 0.8 + 0.2 * Math.sin(t * 6) });
            if (levier >= 0 && G) G.main(ctx, lx + 8, lm + 40, { geste: "bas", t, taille: 46 });
          }
          else if (v < 0.05 && depart && reste > 7 && reste < 200 && feu !== "rouge") {
            pilule(ctx, "Encore un peu… avance jusqu'au repère", W / 2, yC - 92, { taille: 13.5 });
            if (levier <= 0 && G) G.main(ctx, lx + 8, lm - 40, { geste: "haut", t, taille: 46, alpha: 0.85 });
          }
          else if (recul) pilule(ctx, "Un peu trop loin… petite marche arrière", W / 2, yC - 92, { taille: 13.5 });
        } else {
          const a = lisse((t - tArrive - 0.3) / 0.4);
          pilule(ctx, resultat, W / 2, yC - 92, { taille: 16, alpha: a, fond: "#fff7dc", couleur: "#5a3d00", gras: 800 });
          if (quai === "manif") bulle(ctx, "JC ! JC ! On t'attendait !", W * 0.68, Hv * 0.42, lisse((t - tArrive - 2.9) / 0.3) * (1 - lisse((t - tArrive - 4.7) / 0.3)), 14);
          if (quai === "manif" && t - tArrive > 4.9) bulle(ctx, "Salut les camarades !", W * 0.36, Hv * 0.55, lisse((t - tArrive - 4.9) / 0.3), 15);
        }
        voile(ctx, W, H, 1 - lisse(t / 0.8));
        const fin = etat === "quai" ? lisse((t - tArrive - (quai === "manif" ? 6.1 : 4.2)) / 0.7) : 0;
        voile(ctx, W, H, fin);
        if (fin >= 1) { Son.ambiance("station", false); Son.ambiance("metro", false); e.terminer(); }
      },
    });
  }

  window.Cabine = { conduire };
})();
