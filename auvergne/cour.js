function ouvrirCour(scene) {
  scene.innerHTML = `
    <div id="cour">
      <canvas></canvas>
      <header class="lieu"><small>Un été en</small><h1>Auvergne</h1></header>
      <div hidden id="manette"><i></i></div>
      <div class="bande" aria-live="polite">
        <span hidden id="indication">Touche la mobylette</span>
        <button hidden id="action">Monter</button>
        <div hidden class="compteur"><i></i><i></i><i></i><i></i></div>
      </div>
    </div>`;
  const q = s => scene.querySelector(s);
  const cour=q('#cour'), joy=q('#manette'),action=q('#action'), indice=q('#indication'), compteur=q('.compteur');
  const toile=q('canvas'), c=toile.getContext('2d');
  // Chargement (Claude) : la cour (décor, JC, mobylette) arrive EN PREMIER, seule, pour
  // s'afficher vite sur téléphone ; les images de la suite ne partent qu'ensuite. Les grands
  // décors sans transparence sont en .jpg (6 fois plus légers que le .png, même rendu).
  const enAttente=[];
  let restants=3,courPrete=false;
  const arrivee=()=>{
    if(--restants>0)return;
    courPrete=true;for(const [img,src] of enAttente)img.src=src;enAttente.length=0;
  };
  // Optimisation (Claude) : les personnages et décors détourés sont en .webp (5 fois plus légers
  // que le .png, même rendu) ; si un vieux téléphone ne sait pas lire le WebP, on reprend le .png.
  const charger=(nom,prioritaire)=>{
    const img=new Image(),simple=!nom.includes('.'),src='auvergne/'+nom+(simple?'.webp':'');
    let secours=simple;
    img.addEventListener('error',()=>{if(secours){secours=false;img.src='auvergne/'+nom+'.png'}else if(prioritaire)arrivee()});
    if(prioritaire)img.addEventListener('load',arrivee);
    if(prioritaire||courPrete)img.src=src;else enAttente.push([img,src]);
    return img;
  };
  const hameau=charger('hameau.jpg',true);
  const jc=charger('blanc',true),moto=charger('argent',true),decor=charger('domaine'),haies=charger('haies');
  const pilote=charger('pilote'),paysage=charger('trajet.jpg'),rame=charger('profil');
  const tunnel=charger('galerie.jpg'),quai=charger('faience.jpg'),passant=charger('passant'),vaches=charger('vaches');
  const bagages=charger('bagages');
  const passageres=charger('passage'),marcheurs=charger('marcheurs');
  const voyageurs=charger('attente'),nenette=charger('foulard');
  const retour=charger('retour'),extras=charger('passageres');
  haies.boulevard=charger('boulevard.jpg');
  // La silhouette est réglée une seule fois au chargement, en conservant la tête.
  const marche=document.createElement('canvas');
  marche.width=2172; marche.height=724;
  jc.onload=()=>{
    const dessin=marche.getContext('2d');
    for(let i=0;i<4;i++)for(let ligne=0;ligne<724;ligne++){
      const retrait=26*Math.max(0,Math.min(1,(ligne-218)/115,(585-ligne)/155));
      dessin.drawImage(jc,i*543,ligne,543,1,i*543+retrait,ligne,543-2*retrait,1);
    }
  };
  let x=199,y=521,cx=227,cy=445,doigt=null,cible=null,phase='libre',coups=0;
  let dernier=performance.now(),pas=0,sens=1,depart=0,secousse=0;
  const mob={x:304,y:320}, joueur={};
  const limite=(n,min,max)=>Math.min(max,Math.max(min,n));
  const proche=()=>Math.hypot(x-mob.x,y-mob.y)<102;
  let w,h,zoom,dpr;
  function taille(){
    w=cour.clientWidth;h=cour.clientHeight;dpr=Math.min(devicePixelRatio,2);
    zoom=Math.max(h/1130,w/960,Math.min(w/514,h/782));
    if(toile.width===Math.floor(w*dpr)&&toile.height===Math.floor(h*dpr))return;
    toile.width=w*dpr;toile.height=h*dpr;
  }
  taille();
  const observer=new ResizeObserver(taille);observer.observe(cour);
  let rappel;
  function aider(){
    clearTimeout(rappel);indice.hidden=true;
    rappel=setTimeout(()=>{indice.hidden=phase!=='libre'||proche()||!!doigt||!!cible},3800);
  }
  function monter(){
    window.Son&&Son.jouer('selle');
    phase='assis';cible=null;doigt=null;joy.hidden=true;
    clearTimeout(rappel);indice.hidden=true;
    action.hidden=compteur.hidden=false;
    action.textContent='Tapote pour démarrer';
  }
  function demarrer(){
    if(phase!=='assis')return;
    secousse=performance.now();
    compteur.children[coups++].classList.add('ok');
    if(window.Son)coups<4?Son.jouer('kick'):(Son.jouer('demarrage'),Son.ambiance('moteur',true,1,{regime:.25}));
    if(coups===4){
      phase='depart';depart=0;
      action.hidden=compteur.hidden=true;
    }
  }
  action.onclick=()=>phase==='assis'?demarrer():monter();
  cour.onpointerdown=e=>{
    if(e.target.closest('button')||doigt||['depart','fin'].includes(phase))return;
    if(phase==='assis'){demarrer();return}
    try{cour.setPointerCapture(e.pointerId)}catch{}
    const r=cour.getBoundingClientRect();
    doigt={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,glisse:false};
    joy.style.left=e.clientX-r.left+'px'; joy.style.top=e.clientY-r.top+'px';
    cible=null; aider();
  };
  cour.onpointermove=e=>{
    if(doigt?.id!==e.pointerId)return;
    const dx=e.clientX-doigt.x,dy=e.clientY-doigt.y,d=Math.hypot(dx,dy);
    doigt.glisse ||= d>8;
    if(!doigt.glisse)return;
    joy.hidden=false;
    doigt.dx=dx/Math.max(34,d); doigt.dy=dy/Math.max(34,d);
    joy.firstElementChild.style.transform='translate('+doigt.dx*29+'px,'+doigt.dy*29+'px)';
  };
  cour.onpointerup=cour.onpointercancel=e=>{
    if(doigt?.id!==e.pointerId)return;
    const tap=!doigt.glisse&&e.type==='pointerup';
    doigt=null;joy.hidden=true;aider();
    if(!tap)return;
    const r=cour.getBoundingClientRect();
    const a=(e.clientX-r.left-w/2)/zoom+cx,b=(e.clientY-r.top-h/2)/zoom+cy;
    if(Math.hypot(a-guide.x,b-guide.y)<32||(Math.abs(a-mob.x)<77&&b>mob.y-149&&b<mob.y+20)){
      if(proche())monter();
      else cible=itineraire(261,348,true);
    }else cible=itineraire(a,b,false);
  };
  // Limites de la clairière et bases des éléments solides.
  function libre(a,b){
    // Coordonnées du chemin et du parvis sur le dessin du hameau.
    const u=a+334,v=b+240;
    if(v<490||v>1080||u<220||u>761)return false;
    if(v<Math.max(490,661-(u-300)*.39)||v<575&&u<519)return false;
    if(v>800&&u>Math.max(420,705-(v-800)*1.6))return false;
    if(v>845&&u<285)return false;
    return !(Math.abs(a-mob.x)<52&&Math.abs(b-mob.y+19+.46*(a-mob.x))<18);
  }
  // Cherche un passage sur une grille, puis supprime les détours superflus.
  function itineraire(a,b,moto){
    function direct(p,q){
      const n=Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/4);
      for(let i=1;i<=n;i++){
        if(!libre(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n))return false;
      }
      return true;
    }
    const origine={x,y},but={x:a,y:b};
    const file=[origine], vus=new Set([x+','+y]);
    let fin=origine,mini=Infinity;
    for(let i=0;i<file.length;i++){
      const p=file[i], d=Math.hypot(a-p.x,b-p.y);
      if(d<mini){mini=d;fin=p}
      if(d<14&&direct(p,but)){fin={...but,avant:p};break}
      for(const [u,v] of [[12,0],[-12,0],[0,12],[0,-12]]){
        const q={x:p.x+u,y:p.y+v,avant:p},cle=q.x+','+q.y;
        if(vus.has(cle))continue;
        vus.add(cle);
        if(libre(q.x,q.y))file.push(q);
      }
    }
    let suite=null;
    while(fin!==origine){
      suite={x:fin.x,y:fin.y,moto,suite};
      let p=fin.avant;
      while(p.avant&&direct(p.avant,fin))p=p.avant;
      fin=p;
    }
    return suite;
  }
  function ombre(a,b,r){
    ombreSol(c,a+8,b-1,r*1.6,r*.47,.11,.44);
    ombreSol(c,a,b-3,r,r*.27,0,.6);
  }
  const guide={x:304,y:200};
  function dessiner(t,pose){
    c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(w/2-cx*zoom),dpr*(h/2-cy*zoom));
    if(hameau.naturalWidth)c.drawImage(hameau,-334,-240,1145,1374);
    joueur.y=y;
    const couches=[mob];
    if(phase==='libre')couches.push(joueur);
    for(const o of couches.sort((a,b)=>a.y-b.y)){
      if(o===joueur){
        ombre(x,y,28); c.save();c.translate(x,y);
        c.scale(sens,1);
        // Physique (Claude) : les semelles restent collées au sol (l'image a 2 px de vide
        // sous les pieds). En marchant, le corps penche un peu vers l'avant et se tasse
        // très légèrement à chaque appui, au lieu de décoller l'image entière.
        if(pose&&pose!==3){const appui=Math.abs(Math.sin(pas*Math.PI));c.transform(1,0,-.045,1-.018*appui,0,0)}
        c.drawImage(marche,pose*543,0,543,724,-47,-123,94,125);
        c.restore();
      }else if(o===mob){
        const {x:a,y:b}=mob;
        c.save();c.translate(a,b);
        const tailleRoute=1-.32*(a-304)/518;
        c.scale(tailleRoute,tailleRoute);
        c.rotate(inclinaison);
        c.translate(-a,-b);
        const libre=phase==='libre';
        const taille=libre?151:169;
        ombreSol(c,a+9,b-13,91,23,-.33,.40);
        ombreSol(c,a,b-18,62,13,-.42,.48);
        ombreSol(c,a-38,b-2,18,5,-.4,.74);
        ombreSol(c,a+42,b-37,17,5,-.42,.7);
        const sursaut=t-secousse<180?Math.sin((t-secousse)*.05)*3:0;
        if(libre&&moto.naturalWidth)c.drawImage(moto,0,0,887,887,a-taille/2,b-taille,taille,taille);
        if(!libre&&pilote.naturalWidth)c.drawImage(pilote,0,0,1086,724,a-131,b-145+sursaut,221,147);
        c.restore();
      }
    }
    if(phase==='libre'){
      const bord=w/(2*zoom)-29,haut=h/(2*zoom)-40;
      guide.x=limite(mob.x,cx-bord,cx+bord);
      guide.y=limite(mob.y-148,cy-haut,cy+haut);
      c.save();c.translate(guide.x,guide.y+Math.sin(t*.005)*4);
      if(Math.abs(mob.x-cx)>bord||mob.y<cy-haut)
        c.rotate(Math.atan2(mob.y-48-guide.y,mob.x-guide.x)-Math.PI/2);
      c.lineCap=c.lineJoin='round';
      for(const [color,width] of [['#863b21',11],['#fffbdb',7]]){
        c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(-10,-6);c.lineTo(0,3);c.lineTo(10,-6);c.stroke();
      }
      c.restore();
    }
  }
  // Milieu de la voie entre le muret et la prairie, du parking au virage.
  const sortie=[[638,560],[750,534],[846,487],[914,449],[951,402],[981,354],[1030,308],[1100,282],[1196,257]];
  let inclinaison=0;
  function suivreChemin(d){
    for(let i=1;i<sortie.length;i++){
      const [x0,y0]=sortie[i-1],[x1,y1]=sortie[i];
      const longueur=Math.hypot(x1-x0,y1-y0);
      if(d<=longueur||i===sortie.length-1){
        const f=Math.min(1,d/longueur);
        mob.x=x0-334+f*(x1-x0);mob.y=y0-240+f*(y1-y0);
        return (y1-y0)/longueur;
      }
      d-=longueur;
    }
  }
  function boucle(t){
    if(!cour.isConnected)return;
    const dt=limite((t-dernier)/1000,0,.05);dernier=t;
    if(!courPrete){
      // Petit écran d'attente tant que la cour (décor, JC, mobylette) n'est pas arrivée.
      const L=toile.width,Ht=toile.height;
      c.setTransform(1,0,0,1,0,0);c.fillStyle='#86b951';c.fillRect(0,0,L,Ht);
      c.fillStyle='#fff9dd';c.font='700 '+Math.round(L/16)+'px DM Sans,system-ui';c.textAlign='center';
      c.fillText('Chargement'+'.'.repeat(1+Math.floor(t/400)%3),L/2,Ht/2);
      requestAnimationFrame(boucle);return;
    }
    let pose=0;
    if(phase==='libre'){
      let dx=doigt?.dx||0,dy=doigt?.dy||0;
      const vitesse=225*dt;
      if(cible){
        const a=cible.x-x,b=cible.y-y,d=Math.hypot(a,b);
      if(d<4){
        const point=cible;
        cible=point.suite;
        if(!cible&&point.moto&&proche())monter();
      }
        else {dx=a/Math.max(d,vitesse);dy=b/Math.max(d,vitesse)}
      }
      const ax=x,ay=y,avantPas=pas;
      if(libre(x+dx*vitesse,y))x+=dx*vitesse;
      if(libre(x,y+dy*vitesse))y+=dy*vitesse;
      const distance=Math.hypot(x-ax,y-ay);
      if(distance<.01&&dt&&cible&&(dx||dy))cible=null;
      pas+=distance/25;
      if(Math.floor(pas/2)!==Math.floor(avantPas/2))window.Son&&Son.jouer('pasHerbe');
      if(Math.abs(dx)>.1)sens=Math.sign(dx);
      if(distance>.01)pose=dy<-.65&&Math.abs(dx)<.4?3:[1,0,2,0][Math.floor(pas)%4];
      if(phase==='libre')action.hidden=!proche()||!!cible;
      if(proche())indice.hidden=true;
    }
    const route=phase==='depart';
    if(route){
      depart+=dt;
      const f=limite(depart/2.45,0,1);
      window.Son&&Son.regler('moteur',{regime:.25+f*.9});
      const pente=suivreChemin(670*f*f);
      inclinaison+=((pente+.44)*.3-inclinaison)*(1-Math.exp(-11*dt));
      if(f===1){
        observer.disconnect();
        ouvrirRoute(scene,{pilote,paysage,rame,decor,haies,tunnel,quai,passant,vaches,bagages,voyageurs,nenette,jc,marcheurs,passageres,retour,extras});
        return;
      }
    }
    const suivi=1-Math.exp(-6*dt);
    const tx=phase==='libre'?x+28:mob.x+(route?72:12);
    const ty=phase==='libre'?y-76:mob.y-54;
    const rx=w/(2*zoom),ry=h/(2*zoom);
    cx=limite(cx+(tx-cx)*suivi,-334+rx,811-rx);
    cy=limite(cy+(ty-cy)*suivi,-240+ry,1134-ry);
    dessiner(t,pose);
    // Une branche proche masque le changement d'angle à la sortie du virage.
    if(route&&depart>2.16){
      c.save();c.setTransform(dpr,0,0,dpr,0,0);
      const x=w/2+w*3.1*(2.45-depart);
      peindreObjet(c,{type:5,x,y:h*1.22,w:Math.max(w*2.35,h*2.1)},haies,t);
      c.restore();
    }
    if(phase!=='fin')requestAnimationFrame(boucle);
  }
  // Sons (Claude) : l'été en Auvergne, avec un air de Noël en boîte à musique
  if(window.Son){Son.silence();Son.ambiance('campagne',true);Son.musique('weWish',{vol:.8})}
  aider();requestAnimationFrame(boucle);
}

