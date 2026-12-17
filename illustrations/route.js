// Une seule coordonnée à contrôler : la hauteur de la mobylette sur la chaussée.
function ouvrirRoute(scene,images){
  Art.charger("maternite");
  scene.innerHTML='<div id="cour"><canvas aria-label="Route de Paris"></canvas><div class="bande"><span id="indication" hidden></span></div></div>';
  const zone=scene.firstChild, toile=zone.firstChild,c=toile.getContext('2d'),aide=zone.querySelector('span');
  const {pilote,paysage,rame,decor,haies,tunnel,quai,passant,vaches,bagages}=images;
  const W=390, borne=(x,a,b)=>Math.max(a,Math.min(x,b));
  let rencontre;
  // Claude : le même trajet en métro sert deux fois (Paris → Nénette, puis Nénette → Montfermeil).
  let depuis='Paris',vers='Nénette',gestesMetro;
  let H,avant=performance.now(),temps=0,voie=1,but=1,doigt=null,essais=0,evites=0,dernierGeste=-9;
  let phase='route',distance=0,vitesse=0,attente=0,saut=-3,arret=0;
  const reduit=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function taille(){
    const echelle=zone.clientWidth/W;
    H=zone.clientHeight/echelle;
    const k=echelle*Math.min(2,devicePixelRatio);
    if(toile.width===Math.floor(W*k)&&toile.height===Math.floor(H*k))return;
    toile.width=W*k;toile.height=H*k;c.setTransform(k,0,0,k,0,0);
    if(phase==='fin')vers==='Nénette'?rencontre(0,H):arriveeMontfermeil(0);
  }
  taille();
  const observer=new ResizeObserver(taille);observer.observe(zone);
  // La voie finale est lisible avant que le joueur ait à réagir.
  // Claude : 4 obstacles de plus et une route plus rapide, pour plus de rythme.
  const passages=[2.92,4.96,5.74,6.52,8.48,9.27,10.06,11.50,12.54,13.58,14.34,15.10,16.92];
  const obstacles=[
    ['vache',1],['foin',0],['pommes',1],['oie',2],['pommes',0],['vache',2],['vache',0],
    ['foin',2],['oie',0],['travaux',1],['valises',2],['valises',0],['passant',1]
  ].map(([type,p],i)=>({type,p,passage:passages[i]}));
  const vitesseRoute=232;
  let rythme=.96,penche=0;
  // Physique (Claude) : particules (fumée, poussière), secousse de caméra à l'atterrissage.
  let particules=[],secousse=0,atterri=true,fumee=0;
  const SAUT=1.0;                                   // durée du salto par-dessus un obstacle
  const profondeur=p=>.9+.075*p;                    // voie du haut = plus loin = un peu plus petit
  function nuage(x,y,vx,vy,r,croit,vie,couleur,alpha){particules.push({x,y,vx,vy,r,croit,vie,age:0,couleur,alpha})}
  function majParticules(dt){
    for(const q of particules){q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.exp(-2.2*dt);q.vy*=Math.exp(-2.2*dt)}
    particules=particules.filter(q=>q.age<q.vie);
  }
  function dessinerParticules(){
    for(const q of particules){
      const k=q.age/q.vie;
      const r=q.r+q.croit*k,g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);
      g.addColorStop(0,q.couleur);g.addColorStop(1,q.couleur+'00');
      c.globalAlpha=q.alpha*(1-k)*(1-k);c.fillStyle=g;
      c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
  }
  const accessoires={
    oie:[135,8,462,475,57],pommes:[845,12,540,470,65],
    travaux:[61,510,630,470,87],valises:[832,517,585,490,70]
  };
  let origineY,glisse;
  zone.onpointerdown=e=>{
    if(doigt!==null||phase==='fin')return;
    doigt=e.pointerId;
    try{zone.setPointerCapture(doigt)}catch{}origineY=e.clientY;glisse=false;
  };
  zone.onpointermove=e=>{
    if(e.pointerId!==doigt||phase!=='route')return;
    const delta=e.clientY-origineY;
    const seuil=borne(zone.clientHeight*.024,13,22);
    if(Math.abs(delta)<(glisse?seuil*3:seuil))return;
    but=borne(but+Math.sign(delta),0,2);
    origineY=e.clientY;glisse=true;dernierGeste=temps;
  };
  zone.onpointercancel=zone.onpointerup=e=>{
    if(e.pointerId!==doigt)return;
    if(!glisse&&phase==='route'&&e.type==='pointerup'){
      const y=(e.clientY-zone.getBoundingClientRect().top)/zone.clientHeight;
      but=borne(Math.round((y-.47)/.155),0,2);dernierGeste=temps;
    }
    doigt=null;
  };
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function texte(m,x,y,size,color){
    c.fillStyle=color;c.textAlign='center';c.font='800 '+size+'px Sora,DM Sans,system-ui';c.fillText(m,x,y);
  }
  function conseil(txt){
    aide.hidden=!txt;
    if(txt&&aide.textContent!==txt)aide.textContent=txt;
  }
  function route(dt){
    // Une accélération douce entre les champs et Paris. La vitesse s'adapte
    // après deux chocs, sans déplacer les obstacles par rapport au bitume.
    const cible=(1+.32*courbe((temps-1.5)/13))*(essais>=2?.9:1);
    rythme+=(cible-rythme)*(1-Math.exp(-3*dt));
    temps+=dt*(temps>18.5?1:rythme);
    const t=temps;
    const sol=t*vitesseRoute;
    if(t>=18.5){
      virage(t-18.5);
      premierPlan(t);
      return;
    }
    const avance=borne(t/18,0,1);
    const largeur=Math.max(W*1.94,H*.99);
    rect(0,0,W,H,'#a8c94e');
    if(paysage.naturalWidth)c.drawImage(paysage,-(largeur-W)*avance,0,largeur,H*.33);
    // Deux plans indépendants donnent du relief au paysage.
    for(let i=0;i<5;i++){
      const x=495+i*645-sol;
      if(x>-130&&x<510&&t<14)peindreObjet(c,{type:7,x,y:H*.335,w:74},haies,t*1000);
    }
    const ville=borne((t-13.6)/2,0,1);
if(ville)Art.trottoir(c,W*(1-ville),.32*H,W,.034*H,sol+W*(1-ville),false);
    const bitume=c.createLinearGradient(0,.35*H,0,.84*H);
    bitume.addColorStop(0,'#49575d');bitume.addColorStop(.12,'#71777d');
    bitume.addColorStop(.85,'#85858a');bitume.addColorStop(1,'#62666b');
    rect(0,.35*H,W,.49*H,bitume);
for(const y of [.35,.84]){rect(0,H*y-2,W,4,'#43444b85');rect(0,H*y+(y===.35?5:-7),W,2,'#fff8ddcc')}

    for(let i=0;i<6;i++)for(const y of [.515,.67])rect(i*92-sol%92,H*y,47,3,'#fffae596');
    for(let i=0;i<155;i++){
      const x=(i*173.7-sol%412+412)%412-8;
      rect(x,H*(.36+.46*((i*73)%349)/349),2+i%8,1,i%2?'#ffffff16':'#25232b18');
    }
    for(let i=0;i<5;i++){
      const x=i*122-sol%122;
      if(x>W*(1-ville)){
        rect(x,H*.345-29,6,30,'#314450');rect(x-1,H*.345-26,8,4,'#eedfc0');
        continue;
      }
      rect(x,H*.345-22,7,23,'#fff6dc');rect(x,H*.345-18,7,6,'#cb4429');
    }
    if(t>14){
      const x=452-(t-15)*vitesseRoute,y=H*.341;
      const panneau=x+113;
      rect(panneau-3,y-101,6,101,'#1c413c');
      c.fillStyle='#ff892c';c.beginPath();c.arc(panneau,y-108,19,0,Math.PI*2);c.fill();
      texte('5',panneau,y-100,22,'#202632');
    }
    // Le panneau routier reste lisible sur les petits écrans.
    c.save();c.translate(20,Math.max(14,.05*H));
    c.fillStyle='#124c42';c.strokeStyle='#fff9e7';c.lineWidth=3;
    c.beginPath();c.roundRect(0,0,132,44,7);c.fill();c.stroke();
    texte('PARIS  →',66,29,20,'#fff9e7');c.restore();
    // Libérer le ciel avant que la tour Eiffel n'entre dans le cadre.
    c.save();c.globalAlpha=borne((14-t)/1.2,0,1);
    for(let i=0;i<obstacles.length;i++){
      const o=obstacles[i];
      // pastilles style C (Claude) : beurre = réussi (coche), corail = raté, contour blanc = à venir
      const px=174+i*17,py=.05*H+22;
      c.beginPath();c.arc(px,py,7,0,Math.PI*2);
      if(o.fini){c.fillStyle=o.rate?'#f06f56':'#f5cd6a';c.fill();
        c.strokeStyle=o.rate?'#fff':'#22308f';c.lineWidth=2;c.lineCap='round';c.beginPath();
        if(o.rate){c.moveTo(px-2.5,py-2.5);c.lineTo(px+2.5,py+2.5);c.moveTo(px+2.5,py-2.5);c.lineTo(px-2.5,py+2.5)}
        else{c.moveTo(px-3,py);c.lineTo(px-1,py+2.5);c.lineTo(px+3.2,py-2.5)}c.stroke()}
      else{c.fillStyle='#00000033';c.fill();c.strokeStyle='#ffffffcc';c.lineWidth=2;c.stroke()}
    }
    c.restore();
    const hauteur=p=>(.47+.155*p)*H;
    if(t>17.9)but=1;
    penche+=(borne(but-voie,-1,1)-penche)*(1-Math.exp(-19*dt));
    voie+=(but-voie)*(1-Math.exp(-15*dt));
    const xjc=92;
    function conducteur(){
      const y=hauteur(voie),k=profondeur(voie);
      const hSaut=Math.min(125,H*.15);
      const tau=t-saut;
      let z=0,tangage=0,ecrase=0;
      if(tau>=0&&tau<SAUT){
        // Parabole de gravité (monte vite, plane, redescend) et salto arrière complet,
        // terminé un peu avant de toucher le sol pour atterrir bien à plat.
        const s=tau/SAUT;
        z=4*hSaut*s*(1-s);
        tangage=-Math.PI*2*courbe((s-.06)/.8);
      }else if(tau>=SAUT&&tau<SAUT+.5){
        const a=tau-SAUT;                              // amortisseurs après l'atterrissage
        ecrase=Math.exp(-9*a)*Math.cos(22*a);
        if(!atterri){
          atterri=true;secousse=1;navigator.vibrate?.(25);window.Son&&Son.jouer('boum');
          for(const dx of [-47,35])for(let i=0;i<7;i++)
            nuage(xjc+dx*k,y,(Math.random()-.5)*150-90,-Math.random()*40,3+Math.random()*3,10,.55,'#d9d2c4',.55);
        }
      }
      const hauteurRelative=z/hSaut;
      // Ombre au sol : large et diffuse, plus deux ombres de contact sous les pneus.
      ombreSol(c,xjc,y+1,(78-22*hauteurRelative)*k,10*k,0,.6-.35*hauteurRelative);
      for(const dx of [-47,35])ombreSol(c,xjc+dx*k,y+1,15*k*(1-.5*hauteurRelative),3.2*k,0,.75*(1-hauteurRelative));
      const vibration=reduit||z>0?0:Math.sin(t*19)*.45+Math.sin(t*31+.7)*.25;
      c.save();
      c.translate(xjc,y-z+vibration);
      c.scale(k*(1+.05*ecrase),k*(1-.07*ecrase));        // les pneus s'écrasent un peu au contact
      if(!reduit){
        c.translate(-6,-58);c.rotate(tangage+.07*penche);c.translate(6,58);   // tourne autour du centre de la moto
      }
      if(pilote.naturalWidth)c.drawImage(pilote,1086,0,1086,724,-91,-116,177,118);
      // Les reflets des jantes tournent sur les axes, sans déplacer la fourche.
      if(!reduit){
        roue(-47,-18,18,sol);
        roue(35,-21,20,sol);
      }
      c.restore();
      // Petite fumée du pot d'échappement, qui reste sur place pendant que la route défile.
      fumee-=dt;
      if(!reduit&&fumee<0&&z===0){
        fumee=.06;
        nuage(xjc-78*k,y-18*k,-vitesseRoute*rythme*.55-20,-8-Math.random()*10,2.5,9,.6,'#c9ccd1',.32);
      }
    }
    let trace=false;
    for(const ob of obstacles){
      const x=92+ob.passage*vitesseRoute-sol;
      if(x< -100||x>500)continue;
      const p=ob.p,y=hauteur(p);
      // Zone de choc (Claude) : testée pendant tout le passage de l'obstacle le long de la
      // moto, pour qu'un changement de voie qui le prend de flanc déclenche aussi le saut.
      if(!ob.fini){
        const sousLaMoto=x<=xjc+80&&x>=xjc-72;
        if(sousLaMoto&&Math.abs(voie-ob.p)<.55&&t-saut>=SAUT){
          ob.fini=ob.rate=true;essais++;saut=t;atterri=false;window.Son&&Son.jouer('whoosh');
        }else if(x<xjc-72){ob.fini=true;ob.rate=false;evites++}
      }
      if(p>voie&&!trace){conducteur();trace=true}
      const kp=profondeur(p);
      c.save();c.translate(x,y);c.scale(kp,kp);c.translate(-x,-y);
      ombreSol(c,x,y,ob.type==='passant'?26:48,9,0,.54);
      ombreSol(c,x,y+1,ob.type==='passant'?14:28,3,0,.5);
      if(accessoires[ob.type]&&bagages.naturalWidth){
        const [sx,sy,sw,sh,w]=accessoires[ob.type],h=w*sh/sw;
        c.drawImage(bagages,sx,sy,sw,sh,x-w/2,y-h+2,w,h);
      }else if(ob.type==='passant'){
        if(passant.naturalWidth)c.drawImage(passant,x-40,y-118,80,120);
      }else if(ob.type==='vache'){
        if(vaches.naturalWidth)c.drawImage(vaches,0,194,543,327,x-55,y-64,110,66);
      }else if(decor.naturalWidth){
        c.drawImage(decor,704,728,466,420,x-36,y-68,72,68);
      }
      c.restore();
    }
    if(!trace)conducteur();
    majParticules(dt);dessinerParticules();
    // Vent de la vitesse : de fines traînées passent le long du pilote, vers l'arrière.
    if(!reduit){
      const yv=hauteur(voie);
      for(let i=0;i<7;i++){
        const cycle=((t*2.6*rythme+i*.37)%1),x=xjc+110-cycle*260,y=yv-20-((i*37)%80);
        const l=40+i%3*22,a=.32*Math.sin(cycle*Math.PI);
        const g=c.createLinearGradient(x,0,x+l,0);
        g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'rgba(255,255,255,'+a+')');g.addColorStop(1,'#ffffff00');
        c.fillStyle=g;c.fillRect(x,y,l,1.6);
      }
    }
    const proche=sol*1.45;                            // le premier plan défile plus vite que la route
    const talus=c.createLinearGradient(0,.84*H,0,H);
    talus.addColorStop(0,'#d7c58c');talus.addColorStop(.18,'#acc85b');talus.addColorStop(1,'#55873e');
    rect(0,H*.848,W,H*.16,talus);
    for(let i=0;i<10;i++){
      const x=i*59-proche%59-40;
      peindreObjet(c,{type:'bois',x,y:.939*H,pente:0},decor,t*1000);
      rect(x+42,H*.939-26,18,6,'#a8663b');rect(x+42,H*.939-14,18,5,'#b67b50');
    }
    for(let i=0;i<9;i++){
      const x=i*86-proche%774;
      for(const a of [x,x+774])if(a>-82&&a<W+82)
        peindreObjet(c,{type:[5,5,6,4,5,6,5,4,6][i],x:a,y:H+19+i%3*9,w:125-i%3*11},haies,t*1000);
    }
    if(ville){
      c.save();c.globalAlpha=ville;
Art.trottoir(c,0,H*.84,W,H*.16,proche,true);

      for(let i=0;i<4;i++){
        const x=i*188-proche%188,y=H*.98;
        ombreSol(c,x,y,36,9,0,.43);
        rect(x-5,y-77,10,77,'#203d40');rect(x-7,y-76,14,7,'#ebdfce');
      }
      c.restore();
    }
    // Rideau de feuillage cour → route. Avant, il disparaissait d'un coup alors qu'il
    // couvrait encore les trois quarts de l'écran (l'« accroc ») : il glisse maintenant
    // en accélérant jusqu'à sortir entièrement à gauche.
    // Il repart à la vitesse exacte où la cour l'a laissé (3,1 écrans/s), sans à-coup.
    // Le dernier paramètre ne doit jamais valoir 0 (sinon prairie.js dessine la façade à la place).
    if(t<.42){
      const w=Math.max(W*2.35,H*2.1),v=W*3.1,a=(W/2+w/2+40-v*.42)/(.42*.42);
      const x=W/2-v*t-a*t*t;
      peindreObjet(c,{type:5,x,y:H*1.22,w},haies,1+t*1000);
    }
    premierPlan(t);
    conseil(t>17.8?'Bienvenue à Paris !':t-saut<SAUT+.3?'Hop !':t>1&&t<7&&dernierGeste<0?'Glisse vers le haut ou le bas':'');
  }
  // Angle de rue en un seul plan, avec ombre portée sur les deux bords.
  function premierPlan(t){
    if(reduit||!Art.passage.naturalWidth)return;
    const u=(t-18.5)/.83;
    if(Math.abs(u)>=1)return;
    const w=Math.max(W*1.14,H*.52),x=(W-w)/2-(W+w+92)*u*.5;
    c.save();c.shadowColor="#14152c85";c.shadowBlur=30;
    c.drawImage(Art.passage,x,-6,w,H+12);c.shadowBlur=0;
    for(const bord of [x,x+w]){
      const g=c.createLinearGradient(bord-12,0,bord+12,0);
      g.addColorStop(0,"#2e201700");g.addColorStop(.5,"#30221866");g.addColorStop(1,"#30221800");
      c.fillStyle=g;c.fillRect(bord-12,0,24,H);
    }
    c.restore();
  }

  function roue(x,y,r,sol){
    c.save();c.translate(x,y);
    c.rotate(sol/(r+2));
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);
      rect(5,-.55,r-8,1.1,'#faf4e1ae');
      if(i%3===0){
        c.beginPath();c.arc(0,0,r-2,0,.49);
        c.strokeStyle='#fffbec';c.lineWidth=1.5;c.stroke();
      }
    }
    rect(r-1,-1.5,2,3,'#fdb44a');
    c.restore();
  }
  function courbe(x){
    x=borne(x,0,1);
    return x*x*(3-2*x);
  }
  // La caméra quitte le profil au dernier virage et suit JC sous le pont.
  function virage(t){
    conseil('');
    const p=borne(t/2.5,0,1),x=263,y=H*.415;
    const zoom=reduit?1:1+.45*p+2.6*p**5;
    c.save();c.translate(x,y);c.scale(zoom,zoom);c.translate(-x,-y);
    const largeur=Math.max(W*1.94,H*.99);
    c.drawImage(paysage,W-largeur,0,largeur,H*.33);
    rect(0,H*.30,W,H,'#827971');
    // Blocs de pierre et corniche du pont.
    const rayon=Math.min(87,H*.113),haut=y-rayon-55;
    const pierre=c.createLinearGradient(0,haut,0,y+55);
    pierre.addColorStop(0,'#f3d9ac');pierre.addColorStop(.58,'#be9c76');pierre.addColorStop(1,'#655244');
    rect(0,haut,W,y+56-haut,pierre);
    for(let i=0;haut+i*15<y+55;i++){
      const ligne=haut+i*15;
      rect(0,ligne,W,1,'#51382852');
      for(let j=i%2*23;j<W;j+=46)rect(j,ligne,1,15,'#50362d57');
    }
    for(let j=0;j<W;j+=9)rect(j,haut-24,2,24,'#243b40');
    rect(0,haut-24,W,4,'#20393d');rect(0,haut-6,W,8,'#ffebc5');
    rect(0,haut+2,W,6,'#724d3e99');
    c.save();c.translate(x,y);
    for(let i=0;i<17;i++){
      c.beginPath();c.arc(0,0,rayon+19,Math.PI,Math.PI+Math.PI/17);
      c.arc(0,0,rayon,Math.PI+Math.PI/17,Math.PI,true);c.closePath();
      c.fillStyle=['#ddc39e','#f9e3be','#f5d6ab'][i%3];c.fill();
      c.strokeStyle='#896d54';c.stroke();c.rotate(Math.PI/17);
    }
    c.restore();
    for(let i=0;i<8;i++){
      const r=rayon*(1-i*.115);
      c.beginPath();c.arc(x,y,r,Math.PI,2*Math.PI);c.lineTo(x+r,y+55);c.lineTo(x-r,y+55);
      c.fillStyle=['#463d3a','#332f32','#28252a','#211e23','#181822','#13141c','#101018','#090a10'][i];c.fill();
    }
    const route=c.createLinearGradient(0,y,0,H);
    route.addColorStop(0,'#090a10');route.addColorStop(.17,'#414049');route.addColorStop(.38,'#747980');route.addColorStop(1,'#85858a');
    rect(0,y+55,W,H,route);
    // Les bords de chaussée convergent au même point que la mobylette.
    c.beginPath();c.moveTo(x,y);c.lineTo(x+rayon,y+55);c.lineTo(x-rayon,y+55);c.fillStyle=route;c.fill();
    for(const cote of [-1,1]){
      c.beginPath();c.moveTo(x+cote*rayon,y+55);c.lineTo(x+cote*W*1.6,H);
      c.lineTo(x+cote*W*3,H);c.lineTo(x+cote*W,y+55);c.fillStyle='#b8aa96';c.fill();
      c.strokeStyle='#f6e1ba';c.lineWidth=4;c.stroke();
    }
    for(const [type,centre,w] of [[7,41,131],[5,103,103],[4,145,49],[6,381,67]]){
      peindreObjet(c,{type,x:centre,y:y+60,w},haies,0);
    }
    // Perspective : les bords de la chaussée se rejoignent au point de fuite (x, fuite).
    const fuite=y-16,bouche=y+55;
    const versEcran=(X,f)=>[x+X*f,fuite+(H-fuite)*f];
    // Tirets au sol qui arrivent vers la caméra : c'est eux qui donnent la vitesse.
    const fMin=(bouche-fuite)/(H-fuite);
    for(const X of [-W*.5,W*.5])for(let i=0;i<8;i++){
      const z1=1+((i*2.6-t*11)%20.8+20.8)%20.8,z2=z1+1.1;
      const f1=1/z1,f2=1/z2;
      if(f2<fMin)continue;
      const [ax,ay]=versEcran(X-6,f1),[bx]=versEcran(X+6,f1),[cx,cy]=versEcran(X+6,f2),[dx]=versEcran(X-6,f2);
      c.globalAlpha=.8*Math.min(1,(f2-fMin)*9);c.fillStyle='#fffae5';
      c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,ay);c.lineTo(cx,cy);c.lineTo(dx,cy);c.closePath();c.fill();
    }
    c.globalAlpha=1;
    // Les lampes du tunnel défilent vers nous, anneau après anneau.
    for(let j=0;j<8;j++){
      const d=((j-t*2.2)%8+8)%8,r=rayon*(1-d*.115);
      if(r<4)continue;
      c.globalAlpha=Math.min(1,(8-d)/2)*Math.min(1,d*1.5);
      for(const cote of [-1,1])rect(x+cote*r*.79-3,y-r*.52,Math.max(1.5,6*r/rayon),Math.max(1,3*r/rayon),'#ffdd8e');
    }
    c.globalAlpha=1;
    // Gravillons et taches du bitume qui foncent vers la caméra.
    if(!reduit)for(let i=0;i<26;i++){
      const z=1+((i*.83-t*9)%7.2+7.2)%7.2,f=1/z;
      if(f<fMin)continue;
      const X=((i*97)%200-100)/100*W*.45,[gx,gy]=versEcran(X,f);
      c.globalAlpha=.5*Math.min(1,(f-fMin)*6);
      rect(gx,gy,1+3*f,1+1.2*f,i%3?'#3a3d44':'#a9abb0');
    }
    c.globalAlpha=1;
    c.restore();                                        // fin du zoom de la caméra
    // Caméra qui suit (Claude) : la mobylette reste à la même place et à la même taille
    // à l'écran pendant que le pont et la route foncent vers nous. C'est la caméra qui
    // avance avec elle : plus d'effet de glissade ni de rapetissement.
    // Pilotage : JC louvoie d'un côté à l'autre de la voie en penchant dans chaque courbe,
    // puis se recentre et fonce vers la bouche du tunnel.
    const calme=1-courbe((p-.45)/.4);
    const pxM=W*.5-40+42*Math.sin(t*1.3)*calme,pyM=H*(.84-.05*courbe((p-.5)/.5));
    const vitesseX=42*1.3*Math.cos(t*1.3)*calme;          // vitesse sur le côté → inclinaison
    const echelleM=1.3-.12*courbe((p-.5)/.5),axe=.288;    // image vue de 3/4 arrière, axe à 16,5°
    ombreSol(c,pxM+42*echelleM,pyM-10*echelleM,70*echelleM,12*echelleM,-axe,.55);
    ombreSol(c,pxM,pyM,16*echelleM,4*echelleM,-axe,.75);
    ombreSol(c,pxM+60*echelleM,pyM-18*echelleM,13*echelleM,3.5*echelleM,-axe,.65);
    fumee-=1/60;
    if(!reduit&&fumee<0&&p<.85){
      fumee=.045;
      nuage(pxM-16,pyM-22,-70-Math.random()*60,45+Math.random()*30,4,26,.7,'#c9ccd1',.3);
    }
    majParticules(1/60);dessinerParticules();
    c.save();c.translate(pxM,pyM);
    // Suspension (petites bosses du bitume) et léger balancement du pilote.
    const bosse=reduit?0:Math.sin(t*23)*.7+Math.sin(t*37+1)*.5;
    c.rotate(reduit?0:vitesseX*.0017);                  // penche du côté où il tourne
    c.scale(echelleM,echelleM);
    const sousLePont=courbe((p-.5)/.32);
    if(sousLePont>0)c.filter='brightness('+(1-.7*sousLePont)+')';
    c.drawImage(pilote,0,0,1086,724,-62,-120+bosse,180,120);
    c.restore();
    c.save();c.globalAlpha=courbe((p-.76)/.24);rect(0,0,W,H,'#090a10');c.restore();
    if(p===1){
      phase='metro';doigt=null;toile.setAttribute('aria-label','Métro vers Nénette');
    }
  }
  // Chaque battant coulisse dans la caisse. Les vitres et les poignées
  // proviennent de la rame elle-même pour garder les mêmes reflets.
  function portes(gauche,y,largeur,ouverture){
    const k=largeur/2172;
    c.save();c.translate(gauche,y);c.scale(k,k);
    for(const centre of [229,758,1292,1817]){
      c.save();c.translate(centre,185);
      c.beginPath();c.roundRect(-84,0,168,336,13);c.clip();
      const fond=c.createLinearGradient(0,0,0,336);
      ['#291f1b','#c29c60','#795537','#392c23','#16161b'].forEach((col,i)=>fond.addColorStop(i/4,col));
      rect(-84,0,168,336,fond);
      c.drawImage(rame,951,205,149,159,-75,21,150,159);
      rect(-73,186,146,91,'#b88851');rect(-3,19,6,260,'#574835');
      rect(-75,17,150,6,'#ffe7a2');rect(-84,327,168,9,'#dbc19b');
      for(const sens of [-1,1]){
        const debut=sens===-1?-84:0;
        c.drawImage(rame,centre+debut,185,84,336,debut+sens*73*ouverture,0,84,336);
      }
      c.restore();
    }
    c.restore();
  }
  // Trajet adapté du labo de Claude : accélération au doigt et freinage automatique.
  function metro(dt){
    attente+=dt;
    const reste=45-distance;
    if(reste>0){
      const limite=Math.sqrt(7*reste);
      const cible=doigt!==null?15:0;
      const suivant=Math.min(limite,borne(cible,vitesse-1.6*dt,vitesse+4.5*dt));
      distance=Math.min(45,distance+(vitesse+suivant)*dt/2);
      vitesse=suivant;
      if(45-distance<.003)distance=45;
    }
    if(distance===45)arret+=dt;
    const avance=distance/45;
    rect(0,0,W,H,'#142433');
    const longueur=Math.max(W,H*2/3);
    // Une seule distance pour les traverses, le tunnel et le début du quai.
    const defilement=distance*36;
    const gauche=(45-distance)*36;
    const entree=courbe(1-gauche/W);
    // Le champignon du rail est à 66,7 % de l'image du quai.
    const rail=Math.round(H*.667);

    if(tunnel.naturalWidth){
      for(let x=gauche-longueur;x>-longueur;x-=longueur)
        c.drawImage(tunnel,x,-H*.1,longueur+1,H*1.1);
      const ballast=c.createLinearGradient(0,rail-20,0,rail+65);
      ballast.addColorStop(0,'#15141c00');ballast.addColorStop(.35,'#0e1118ef');ballast.addColorStop(1,'#0e111800');
      rect(0,rail-20,W,85,ballast);
      for(let x=-(defilement%35);x<W+20;x+=35){
        c.fillStyle='#4b3b32';c.beginPath();c.moveTo(x,rail-18);c.lineTo(x+14,rail-18);
        c.lineTo(x+10,rail+25);c.lineTo(x-7,rail+25);c.fill();
        rect(x-3,rail+7,13,4,'#1d1918');
      }
      rect(0,rail-16,W,6,'#231e1d');rect(0,rail-16,W,1,'#8e7964');
    }
    if(gauche<W+80){
      if(quai.naturalWidth)c.drawImage(quai,gauche,0,W,H);
      texte(vers,gauche+195,H*.35+9,27,'white');
      // Encadrement en fonte et ombre portée de la voûte sur la faïence.
      const seuil=c.createLinearGradient(gauche-65,0,gauche+78,0);
      ['#08080c00','#09090ce8','#150e0bf5','#20181766','#35200c00'].forEach((col,i)=>seuil.addColorStop(i/4,col));
      rect(gauche-65,0,143,H,seuil);
      const montant=c.createLinearGradient(gauche-27,0,gauche+4,0);
      ['#100f11','#534335','#221f1c','#322c29','#19171a','#96764d'].forEach((col,i)=>montant.addColorStop(i/5,col));
      rect(gauche-27,0,31,rail,montant);
      for(let j=9;j<rail;j+=21)rect(gauche-21,j,3,3,'#927d60');
    }
    const front=333+48*avance;
    const longueurRame=Math.min(529,H*.77);
    const hauteurRame=longueurRame/3;
    // Les quatre roues du sprite de profil touchent la ligne 684 sur 724.
    const y=rail-hauteurRame*684/724;
    const lumiere=c.createRadialGradient(front,rail-55,1,front,rail-55,92);
    lumiere.addColorStop(0,'#ffecb388');lumiere.addColorStop(1,'#ffdb9000');
    rect(front-92,rail-147,184,184,lumiere);
    rect(0,rail,W,8,'#251f1e');rect(0,rail+5,W,2,'#584941');
    rect(0,rail,W,2,'#d4c7af');
    ombreSol(c,front-180,rail+3,256,9,0,.8);
    if(rame.naturalWidth){
      c.save();
      // Éclairer les tôles sous les lampes sans rendre la rame transparente.
      const reflet=Math.cos(defilement/longueur*4*Math.PI);
      c.filter='brightness('+(1-(1-entree)*(.22+.07*reflet))+')';
      c.drawImage(rame,front-longueurRame,y,longueurRame,hauteurRame);
      c.restore();
      if(arret>.23)portes(front-longueurRame,y,longueurRame,courbe((arret-.23)/.78));
      for(const axe of [219,510,1571,1866]){
        ombreSol(c,front-longueurRame*(1-axe/2172),rail,15,2.4,0,.96);
      }
    }
    // Les piliers proches défilent plus vite que la paroi.
    const pilier=505-(distance*104)%681;
    if(pilier<gauche&&avance<.69){
      const acier=c.createLinearGradient(pilier,0,pilier+24,0);
      ['#06080b','#46403a','#171718','#08090b','#312e2a','#08090d'].forEach((col,i)=>acier.addColorStop(i/5,col));
      rect(pilier,0,24,H,acier);
    }
    if(gauche<W+64){
      // Le quai au premier plan masque la voie sous les pieds du joueur.
      const bord=gauche-48;
      const noir=c.createLinearGradient(bord,0,bord+60,0);
      noir.addColorStop(0,'#08080b00');noir.addColorStop(.6,'#09090cf5');noir.addColorStop(1,'#0c0b0c00');
      rect(bord,rail+8,60,H,noir);
    }
    c.save();c.globalAlpha=1-courbe((avance-.89)/.11);
    c.fillStyle='#0e1e2cf2';c.beginPath();c.roundRect(23,36,344,80,18);c.fill();
    texte(depuis,72,68,17,'#fff');texte(vers,308,68,17,'#fff');
    rect(72,88,236,5,'#a26548');rect(72,88,236*avance,5,'#ff812e');
    for(const x of [72,308,72+236*avance]){
      c.fillStyle=x===308?'#fff':'#ff922f';c.beginPath();c.arc(x,90,8,0,Math.PI*2);c.fill();
    }
    c.restore();
    if(attente<.55){
      c.save();c.globalAlpha=1-courbe(attente/.55);rect(0,0,W,H,'#090a10');c.restore();
    }
    conseil(distance<45&&attente>1.3&&doigt===null&&vitesse<2?'Garde le doigt posé':'');
    if(arret>1.2&&vers==='Nénette'){
      phase='quai';conseil('');
      // On garde les gestes du métro pour le trajet suivant.
      gestesMetro=[zone.onpointerdown,zone.onpointermove,zone.onpointerup,zone.onpointercancel];
      zone.onpointerdown=zone.onpointermove=zone.onpointerup=zone.onpointercancel=null;
      rencontre=quaiNenette(toile,c,images,portes,courbe,reduit);
    }else if(arret>1.2&&vers==='Montfermeil'&&phase==='metro'){
      phase='montfermeil';conseil('');sortie=0;
      zone.onpointerdown=zone.onpointermove=zone.onpointerup=zone.onpointercancel=null;
      toile.setAttribute('aria-label','Montfermeil : JC et Nénette descendent vers l’hôpital');
    }
  }
  // Étape B (Claude) : à Montfermeil, JC et Nénette descendent de la rame, s'avancent sur
  // le quai, puis partent vers la sortie « Hôpital ». Aucun geste demandé : c'est une transition.
  let sortie=0;
  const couple=[
    {img:images.jc,frames:4,dx:43,retard:0,pas:0,haut:1.05},
    {img:images.nenette,frames:4,dx:-43,retard:.26,pas:1.3,haut:1}
  ];
  function arriveeMontfermeil(dt){
    sortie+=dt;
    metro(0);                                           // le quai et la rame, portes ouvertes
    const rail=Math.round(H*.667),sol=rail+H*.087;
    const longueurRame=Math.min(529,H*.77),k=longueurRame/2172;
    const porte=381-longueurRame+1292*k;                // la porte au milieu de l'écran
    const hBase=Math.min(150,H*.17),avantPlan=H*.95;   // taille et ligne des pieds au premier plan
    // Panneau de sortie, posé sur un pied au bord du quai.
    const panneau=courbe((sortie-1.1)/.4);
    if(panneau>0){
const px=W-110,py=H*.66;
      c.save();c.globalAlpha=panneau;
      ombreSol(c,px+42,H*.86,22,4,0,.6);
      rect(px+40,py+20,5,H*.86-py-20,'#2b3a46');
Art.sortie(c,px+42,py,'Hôpital');

      c.restore();
    }
    for(const p of couple){
      const s=Math.max(0,sortie-p.retard);
      // 1) sort de la porte et descend vers nous ; 2) tourne et part à droite.
      const u=courbe(s/1.1),v=Math.max(0,s-1.45);
      const x=porte+p.dx*(.56+.44*u)+v*v*30+v*120;
      const y=rail+4+(avantPlan-rail-4)*u-(p.dx<0?6:0)*u;
      const h=hBase*p.haut*(.5+.5*u);
      const enMarche=s>0&&(s<1.1||v>0);
      if(enMarche)p.pas+=dt*7.5;
      if(!p.img.naturalWidth||x>W+60)continue;
      c.save();
      c.globalAlpha=courbe(s/.3);
      ombreSol(c,x,y+1,h*.3,h*.07,0,.75);
      c.translate(x,y);
      // Petit rebond à chaque pas : le corps monte quand la jambe passe sous lui.
      const rebond=enMarche&&!reduit?Math.abs(Math.sin(p.pas*Math.PI/2))*h*.018:0;
      const w=p.img.width/p.frames,b=p.img.height;
      let pose=0;
      if(p.img===images.jc&&enMarche)pose=[0,1,0,2][Math.floor(p.pas)%4];
      const jeune=p.img===images.nenette&&Art.jeune(c,0,-rebond,h,enMarche?p.pas:null,v===0?'face':'profil');
      if(jeune){c.restore();continue}
      if(p.img===images.nenette&&enMarche&&Art.marche.naturalWidth)Art.maman(c,0,-rebond,h,p.pas,v===0);
      else c.drawImage(p.img,w*pose,0,w,b,-h*w/b/2,-h-rebond+h*.015,h*w/b,h);
      c.restore();
    }
    const noir=courbe((sortie-2.9)/.6);
    if(noir>0){c.save();c.globalAlpha=noir;rect(0,0,W,H,'#090a10');c.restore()}
    if(sortie>3.6&&phase==='montfermeil'){
      // Étapes C et D : la maternité (auvergne/maternite.js), puis la suite du voyage.
      phase='fin';observer.disconnect();
      if(typeof ouvrirMaternite==='function')ouvrirMaternite(scene,images,()=>apresMaternite(scene,images));
    }
  }
  function quaiActif(dt){
    if(rencontre(dt,H)){
      // La rame est repartie avec JC et Nénette : on enchaîne sur le trajet vers Montfermeil.
      phase='metro';depuis='Nénette';vers='Montfermeil';
      distance=vitesse=attente=arret=0;doigt=null;
      [zone.onpointerdown,zone.onpointermove,zone.onpointerup,zone.onpointercancel]=gestesMetro;
      toile.setAttribute('aria-label','Métro vers Montfermeil');
    }
  }
  function image(t){
    if(!zone.isConnected)return;
    const dt=borne((t-avant)/1000,0,.05);avant=t;
    if(phase==='route'){
      c.save();
      if(secousse>0&&!reduit){const a=secousse*secousse*3.2;c.translate(Math.sin(t*.09)*a,Math.cos(t*.077)*a)}
      secousse=Math.max(0,secousse-dt*3.5);
      route(dt);
      c.restore();
    }else if(phase==='metro')metro(dt);
    else if(phase==='montfermeil')arriveeMontfermeil(dt);
    else quaiActif(dt);
    if(phase!=='fin')requestAnimationFrame(image);
  }
  // Sons (Claude) : un petit chef d'orchestre qui suit la phase et la vitesse
  let phaseSon='',freine=false,parti=false,arrive=false,evitesSon=0;
  function sons(){
    const S=window.Son;if(!S)return;
    if(phase!==phaseSon){
      if(phase==='route'){S.ambiance('moteur',true,1,{regime:.6});S.ambiance('campagne',true,.45);S.musique('viveLeVent',{vol:.8})}
      else if(phase==='metro'){S.ambiance('moteur',false);S.ambiance('campagne',false);S.ambiance('station',false);S.ambiance('metro',true,1,{vitesse:0});S.musique(null);freine=parti=arrive=false}
      else if(phase==='quai'||phase==='montfermeil'){S.ambiance('metro',false);S.ambiance('station',true)}
      phaseSon=phase;
    }
    if(phase==='route'){
      S.regler('moteur',{regime:temps>18.5?1.25:.55+rythme*.55});
      if(temps>11)S.ambiance('campagne',false);
      if(evites>evitesSon){evitesSon=evites;S.jouer('esquive')}
    }else if(phase==='metro'){
      S.regler('metro',{vitesse:vitesse/15});
      if(!parti&&vitesse>1){parti=true;S.jouer('departRame')}
      if(!freine&&45-distance<5&&vitesse>2.5){freine=true;S.jouer('freinage')}
      if(!arrive&&distance===45){arrive=true;S.ambiance('metro',false);S.jouer('pschitt');S.jouer('carillon');S.annonce(vers==='Nénette'?'Station Nénette':'Montfermeil');S.ambiance('station',true)}
    }
  }
  const imageSansSon=image;
  image=t=>{imageSansSon(t);try{sons()}catch(_){}};
  image(performance.now());                          // première image immédiate : pas d'écran vide
}
