// Adaptation de labo/nenette.js pour le même canevas que le trajet.
function quaiNenette(toile,c,images,portes,courbe,reduit){
  const {quai,rame,nenette,jc,voyageurs,passageres:traversee,marcheurs,retour}=images;
  const W=390, hasard=Math.random;
  let t=0,phase='arrivee',debut=0,erreurs=0,bulle,sol,H;
  const reponses=['Moi, c’est Gérard.','Vous cherchez qui ?','Pas moi !','Elle est par là… ou pas.','Pardon ?'];
  const foule=[];
  // Claude : cette image est maintenant préchargée par cour.js (avant, elle ne partait qu'à
  // l'arrivée sur le quai, donc 6 figurants manquaient au début et Nénette se voyait tout de suite).
  const extras=images.extras||Object.assign(new Image(),{src:'auvergne/passageres.webp',onerror(){this.onerror=null;this.src='auvergne/passageres.png'}});
  // La foule et Nénette n'apparaissent qu'une fois TOUTES leurs images arrivées.
  // Sur téléphone, une image « chargée » n'est pas encore « décodée » : elle peut rester
  // invisible quelques instants au premier dessin. On force le décodage de toutes les images
  // du quai, puis on les dessine une fois hors écran, avant de montrer la foule.
  const imagesQuai=[voyageurs,marcheurs,traversee,nenette,extras];
  // La version illustrée fournit la planche validée. Repli sur le foulard si elle manque.
  const jeune=document.getElementById('nenette-jeune');
  const modelePret=()=>jeune?.naturalWidth===1536;
  let decodees=false,apparition=-1;
  Promise.all([...imagesQuai,...(jeune?[jeune]:[])].map(i=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}))).then(()=>{
    const essai=document.createElement('canvas').getContext('2d');
    for(const i of imagesQuai)if(i.naturalWidth)essai.drawImage(i,0,0,1,1);
    decodees=true;
  });
  const pret=()=>decodees&&imagesQuai.every(i=>i.complete&&i.naturalWidth);
  // Petits groupes séparés par des allées. Chaque figurine n'apparaît qu'une fois.
  const places=[
    [40,102,201,267,340],
    [38,100,163,221,296,351],
    [30,92,155,216,280,345],
    [55,121,207,269,333],
    [41,106,180,254,320]
  ];
  const modeles=Array.from({length:20},(_,i)=>i).concat(24,25,27,30,33,35);
  for(let i=modeles.length-1;i>0;i--){
    const j=Math.floor(hasard()*(i+1));
    [modeles[i],modeles[j]]=[modeles[j],modeles[i]];
  }
  const rangCible=1+Math.floor(hasard()*3);
  const colonne=1+Math.floor(hasard()*(places[rangCible].length-2));
  let maman;
  places.forEach((xs,rang)=>xs.forEach((x,i)=>{
    const cible=rang===rangCible&&i===colonne;
    const p={x:x+hasard()*8-4,r:(rang+.04+hasard()*.29+(i%2?.13:0))/4.5,
      dir:i%2?-1:1,modele:cible?null:modeles.pop(),pas:hasard()*6,echelle:.96+hasard()*.08};
    if(cible){maman=p;p.dir=1;p.echelle=1}
    foule.push(p);
  }));
  // Claude : 13 voyageurs de plus, avec les mêmes modèles, glissés entre les rangs pour
  // que Nénette soit plus dure à repérer. Jamais juste devant son visage.
  for(const [entre,xs] of [[.5,[72,160,300]],[1.5,[132,250,322]],[2.5,[62,188,248,312]],[3.5,[92,168,292]]]){
    for(const x0 of xs){
      let x=x0+hasard()*14-7;
      const r=(entre+.04+hasard()*.2)/4.5;
      if(Math.abs(x-maman.x)<34&&r>maman.r&&r-maman.r<.24)x+=x<maman.x?-30:30;
      foule.push({x,r,dir:hasard()<.5?-1:1,modele:Math.floor(hasard()*20),pas:hasard()*6,echelle:.94+hasard()*.1});
    }
  }
  const voisins=foule.filter(p=>p!==maman);
  // Un seul voisin masque une épaule, jamais le visage ni le foulard.
  const voisin=voisins.reduce((a,b)=>Math.hypot(a.x-maman.x,(a.r-maman.r)*480)<
    Math.hypot(b.x-maman.x,(b.r-maman.r)*480)?a:b);
  voisin.x=maman.x+12;
  voisin.r=maman.r+.076;
  voisin.echelle=.97;
  // Quatre cycles de pas indépendants dans les allées entre les groupes.
  for(const [ligne,r,dir,x] of [[0,.166,1,39],[1,.845,-1,325],[2,.38,-1,148],[3,.625,1,247]]){
    // Si un couloir traverse la tête de Nénette, le décaler derrière elle.
    const profondeur=r>maman.r&&r-maman.r<.128?maman.r-.065:r;
    const p={ligne,r:profondeur,dir,x,pas:0,echelle:.97};
    foule.push(p);voisins.push(p);
  }
  const papa={x:0,y:0,dir:1,pas:0};
  const couche=p=>p===papa||p===maman;
  const hauteur=p=>Math.min(96,(H-sol)*.183)*(p.echelle||1)*(.87+.22*(p.r||0));
  const pied=p=>sol+65+p.r*(H-sol-79);
  const changer=nom=>{phase=nom;debut=t;
    // Sons (Claude) : retrouvailles, bisou, puis la rame qui repart (sonnerie, portes, moteurs)
    const S=window.Son;if(!S)return;
    if(nom==='rejoint')S.jouer('trouve');
    else if(nom==='bisou'){S.jouer('bisou');setTimeout(()=>S.jouer('coeur'),250)}
    else if(nom==='depart'){S.jouer('buzzer');setTimeout(()=>S.jouer('fermeture'),1250)}
  };
  toile.setAttribute('aria-label','Où est Nénette ? Touche son visage sur le quai');
  // #cour * {pointer-events:none} rend le canevas insensible au doigt :
  // on écoute donc le conteneur #cour, qui reçoit bien les touchers.
  toile.parentElement.onpointerdown=e=>{
    if(phase!=='cherche')return;
    const b=toile.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
    const touche=p=>Math.abs(p.x-x)<Math.max(21,hauteur(p)*.27)&&y>p.y-hauteur(p)-9&&y<p.y+4;
    if(touche(maman)){
      bulle=null;changer('rejoint');navigator.vibrate?.(40);
      papa.x=maman.x+(maman.x<195?32:-32);papa.y=H+90;
      maman.dir=Math.sign(papa.x-maman.x);papa.dir=-maman.dir;
      for(const p of voisins)p.origine=p.x;
    }else{
      const p=voisins.filter(touche).sort((a,b)=>b.y-a.y)[0];
      if(p){bulle={p,texte:reponses[erreurs++%reponses.length],fin:t+1.6};navigator.vibrate?.(12);window.Son&&Son.jouer('rate')}
    }
  };
  function marche(p,x,y,pas){
    const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
    if(Math.abs(dx)>2)p.dir=Math.sign(dx);
    if(d<=pas){p.x=x;p.y=y;return true}
    p.x+=dx*pas/d;p.y+=dy*pas/d;p.pas+=pas/9;return false;
  }
  function etiquette(message,x,y,taille=15){
    // Style C (Claude) : « Direction… » = consigne, le reste = bulle de dialogue
    const A=window.Atelier;
    if(A){c.save();if(/^Direction/.test(message))A.pilule(c,message,x,y-6,{taille:taille*.85});else A.bulle(c,message,x,y+10,1,taille*.85);c.restore();return}
    c.font='700 '+taille+'px DM Sans,system-ui';c.textAlign='center';
    const w=c.measureText(message).width+29;
    x=Math.min(W-w/2-5,Math.max(w/2+5,x));
    c.fillStyle='#fffaee';c.beginPath();c.roundRect(x-w/2,y-22,w,33,13);c.fill();
    c.fillStyle='#15223b';c.fillText(message,x,y);
  }
  function dessiner(p,h,coucou){
    const marcheJC=p===papa&&phase==='rejoint';
    const pas=Math.sin(p.pas);
    // Appui sous les chaussures, puis ombre diffuse dans le sens des néons.
    ombreSol(c,p.x+h*.065,p.y+h*.026,h*.32,h*.088,.13,.8);
    ombreSol(c,p.x,p.y-h*.008,h*.185,h*.038,0,.98);
    c.save();c.translate(p.x,p.y);c.scale(p.dir,1);
    // Les passagers attendent sur place. Seul le haut du corps respire.
    if(!reduit){
      if(!couche(p)&&p.ligne===undefined)c.transform(1,0,.012*Math.sin(t*1.25+p.pas),1+.005*Math.cos(t*2+p.pas),0,0);
      else if(marcheJC)c.scale(1,1-.022*Math.abs(pas));
    }
    if(p===maman&&modelePret()){
      const pose=phase==='bisou'?2:phase==='partent'?3:coucou?1:0;
      const pas=pose===3&&p.enMarche?Math.sin(p.foulee*Math.PI):0;
      if(pas<0)c.scale(-1,1);
      // Chaque pose est centrée sur ses appuis, y compris le bisou penché.
      const centre=[.30,.31,.215,.23][pose];
      c.drawImage(jeune,384*pose,182,384,731,-h*centre,-h*(.986+.025*Math.abs(pas)),h*384/731,h);
    }else if(couche(p)&&phase==='partent'&&retour.naturalWidth){
      const w=retour.width/4,b=retour.height/2;
      const frame=p.enMarche?Math.floor(p.foulee)%4:1;
      const hauteur=h*1.04;
      c.drawImage(retour,w*frame,p===papa?0:b,w,b,-hauteur/2,-hauteur*.98,hauteur,hauteur);
    }else if(p===maman){
      // Physique (Claude) : les images de JC et Nénette ont ~1,5 % de vide sous les
      // semelles ; on les descend d'autant pour que les pieds touchent leur ombre.
      c.translate(0,h*.015);
      const pose=phase==='bisou'?2:phase==='partent'?3:coucou?1:0;
      const w=nenette.width/4;
      const largeur=h*w/nenette.height;
      c.drawImage(nenette,w*pose,0,w,nenette.height,-largeur/2,-h,largeur,h);
    }else if(p===papa){
      c.translate(0,h*.015);
      const pose=phase==='partent'?3:marcheJC?[0,1,0,2][Math.floor(p.pas)%4]:0;
      if(phase==='bisou')c.translate(h*.043*courbe((t-debut)/.35),0);
      c.drawImage(jc,543*pose,0,543,724,-h*.35,-h,h*.70,h);
    }else if(p.ligne!==undefined){
      const feuille=p.ligne<2?marcheurs:traversee;
      const w=feuille.width/4,b=feuille.height/2;
      const frame=Math.floor(p.pas)%4;
      const centre=p.ligne<2?[.56,.5,.53,.49][frame]:.5;
      c.drawImage(feuille,w*frame,b*(p.ligne%2),w,b,-h*centre,-h*.986,h,h);
    }else{
      if(p.modele>=20&&extras.naturalWidth){
        const id=p.modele-20,w=extras.width/4,b=extras.height/4;
        const centre=[.60,.53,.49,.42][id%4];
        c.drawImage(extras,id%4*w,Math.floor(id/4)*b,w,b,-h*centre,-h,h,h);
        c.restore();return;
      }
      // Les rangs du dessin ne font pas exactement la même hauteur.
      const lignes=[0,298,589,865,1122],centres=[164,437,704,973,1249];
      const rang=Math.floor((p.modele%20)/5),col=p.modele%5;
      const b=lignes[rang+1]-lignes[rang],w=236;
      c.drawImage(voyageurs,centres[col]-w/2,lignes[rang],w,b,-h*w/(2*b),-h,h*w/b,h);
    }
    c.restore();
  }
  return function dessinerQuai(dt,hauteurEcran){
    t+=dt;H=hauteurEcran;
    const age=t-debut,pan=courbe(t/1.26);
    const cadre=phase==='bisou'?courbe(age/.42):phase==='partent'?1-courbe(age/.65):0;
    c.save();
    if(cadre&&!reduit){
      const k=1+cadre*1.12;
      const decalage=(point,max)=>Math.min(0,Math.max(max*(1-k),max/2-point*k));
      c.translate(decalage(maman.x+maman.dir*15,W)*cadre,decalage(maman.y-42,H)*cadre);
      c.scale(k,k);
    }
    const rail=Math.round(H*.667)-pan*H*.385;
    sol=rail+H*.087;
    const depart=phase==='depart'?Math.max(0,age-.55):0;
    const fermeture=phase==='depart'?courbe(age/.48):0;
    // Le même quai glisse vers le haut et découvre le sol au premier plan.
    const bas=rail-H*.667;
    c.drawImage(quai,0,bas,W,H);
    c.drawImage(quai,0,quai.height*.917,quai.width,quai.height*.083,0,bas+H*.917-1,W,H*.084-bas+1);
    const ombre=c.createLinearGradient(0,sol,0,H);
    ombre.addColorStop(0,'#1b202600');ombre.addColorStop(.24,'#1b20269c');ombre.addColorStop(1,'#11161dcb');
    c.fillStyle=ombre;c.fillRect(0,sol,W,H-sol);
    // Les reflets des lampes se prolongent sur l'asphalte noir.
    for(const x of [37,195,350]){
      c.save();c.translate(x,sol);c.scale(1,5);
      const reflet=c.createRadialGradient(0,0,0,0,0,103);
      reflet.addColorStop(0,'#ffb76236');reflet.addColorStop(1,'#ffbb6d00');
      c.fillStyle=reflet;c.fillRect(-104,0,208,104);c.restore();
    }
    c.fillStyle='white';c.font='800 27px DM Sans,system-ui';c.textAlign='center';
    c.fillText('Nénette',195,bas+H*.35+9);
    const largeur=Math.min(529,H*.77),avant=381+depart*depart*395;
    const y=rail-largeur*684/2172;
    c.fillStyle='#423830';c.fillRect(0,rail,W,6);
    c.fillStyle='#d4c7af';c.fillRect(0,rail,W,2);
    c.drawImage(rame,avant-largeur,y,largeur,largeur/3);
    if(fermeture<1)portes(avant-largeur,y,largeur,1-fermeture);
    const cabine=avant-largeur*.073;
    const ouverture=courbe((t-.35)/.8)*(1-fermeture);
    if(ouverture){
      const porte=y+largeur*.085;
      c.save();c.beginPath();c.roundRect(cabine-14*ouverture,porte,28*ouverture,largeur*.155,3);c.clip();
      const fond=c.createLinearGradient(0,porte,0,porte+largeur*.155);
      ['#191719','#7f6444','#5b4431','#231e1a'].forEach((col,i)=>fond.addColorStop(i/3,col));
      c.fillStyle=fond;c.fillRect(cabine-14,porte,28,largeur*.155);
      c.fillStyle='#ffcb74';c.fillRect(cabine-9,porte+4,18,2);
      c.fillStyle='#282628';c.fillRect(cabine-11,porte+10,18,26);
      c.fillStyle='#cfb882';c.fillRect(cabine+9,porte+5,1.5,largeur*.14);
      c.restore();
    }
    if(phase==='arrivee'&&pan===1&&pret())changer('cherche');
    const cherche=phase==='cherche',attend=cherche||phase==='arrivee';
    const depuisIndice=age-Math.max(7,14-2*erreurs);
    const signe=cherche&&depuisIndice>0&&(depuisIndice%3<1.4||age>26);
    if(attend){
      for(const p of foule){
        p.y=pied(p);
        if(p.ligne===undefined||reduit||!cherche)continue;
        const distance=[62,54,67,59][p.ligne]*dt;
        p.x+=distance*p.dir;
        p.pas+=distance/(hauteur(p)*.214);
        if(p.x>W+43)p.x=-42;
        if(p.x< -43)p.x=W+42;
      }
    }else{
      for(const p of voisins){
        if(phase==='rejoint')p.x=p.origine+Math.sign(p.origine-maman.x)*Math.max(0,86-Math.abs(p.origine-maman.x))*courbe(age/.7);
      }
      if(phase==='rejoint'&&marche(papa,maman.x+maman.dir*hauteur(maman)*.34,maman.y,dt*230)){
        changer('bisou');papa.dir=-maman.dir;
      }
      else if(phase==='bisou'&&age>1.46){
        changer('partent');
        // La personne de droite entre en premier. Les deux passent par la porte.
        for(const p of [papa,maman]){
          p.origineX=p.x;p.origineY=p.y;p.dir=1;p.foulee=1;
          p.retard=p.x>Math.min(papa.x,maman.x)?0:.34;
        }
      }else if(phase==='partent'){
        let aBord=true;
        for(const p of [papa,maman]){
          const longueur=Math.hypot(cabine-p.origineX,rail-30-p.origineY);
          const u=Math.min(1,Math.max(0,age-p.retard)*143/longueur);
          const x=p.origineX+(cabine-p.origineX)*(1-(1-u)**1.35);
          const y=p.origineY+(rail-30-p.origineY)*u;
          const distance=Math.hypot(x-p.x,y-p.y);
          p.enMarche=distance>0;
          p.foulee+=distance/(hauteur(maman)*(.19-.04*u));
          p.x=x;p.y=y;
          if(u<1)aBord=false;
        }
        if(aBord)changer('depart');
      }
    }
    if(attend&&pret()&&apparition<0)apparition=t;
    const fondu=apparition<0?0:courbe((t-apparition)/.35);
    const pile=attend?(pret()?[...foule]:[]):phase==='rejoint'?[...foule,papa]:[maman,papa];
    for(const p of pile.sort((a,b)=>a.y-b.y)){
      c.save();
      if(couche(p)){
        if(phase==='depart'){c.restore();continue}
        if(phase==='partent')c.globalAlpha=courbe((p.y-rail+30)/30);
      }else c.globalAlpha=attend?courbe((t-.35)/.8):phase==='rejoint'?1-courbe(age/.7):0;
      // Claude : avant, la foule apparaissait en fondu mais Nénette d'un coup, donc on la
      // repérait tout de suite. Tout le monde (elle comprise) apparaît maintenant ensemble.
      if(attend)c.globalAlpha=fondu*courbe((t-.35)/.8);
      const profondeur=phase==='partent'?Math.min(1,Math.max(0,(p.y-rail)/(pied(maman)-rail))):1;
      const h=couche(p)?hauteur(maman)*(p===papa?1.05:1)*(.78+.22*profondeur):hauteur(p);
      dessiner(p,h,p===maman&&signe);
      c.restore();
    }
    if(cherche){
      // Bandeau style C (Claude) : carte blanche, ombre pleine, portrait cerclé de corail
      c.fillStyle='#d6cbb6';c.beginPath();c.roundRect(52,17,286,62,20);c.fill();
      c.fillStyle='#fff';c.beginPath();c.roundRect(52,12,286,62,20);c.fill();
      c.fillStyle='#181a33';c.font='800 21px Sora,DM Sans,system-ui';c.textAlign='center';c.fillText('Où est Nénette ?',221,51);
      c.fillStyle='#f06f56';c.beginPath();c.arc(88,43,30,0,7);c.fill();
      c.save();c.beginPath();c.arc(88,43,26,0,7);c.fillStyle='#ffcb83';c.fill();c.clip();
      if(modelePret())c.drawImage(jeune,78,174,255,255,60,16,56,56);
      else c.drawImage(nenette,98,0,340,340,60,16,56,56);
      c.restore();
      if(bulle&&bulle.fin>t)etiquette(bulle.texte,bulle.p.x,bulle.p.y-hauteur(bulle.p)-13);
      if(age>26){
        // flèche dessinée (style C) au lieu de l'emoji
        const fy=maman.y-hauteur(maman)-34+Math.sin(age*5)*4;
        c.fillStyle='#c9503a';c.beginPath();c.arc(maman.x,fy+3,17,0,7);c.fill();
        c.fillStyle='#f06f56';c.beginPath();c.arc(maman.x,fy,17,0,7);c.fill();
        c.strokeStyle='#fff';c.lineWidth=3.4;c.lineCap=c.lineJoin='round';c.beginPath();
        c.moveTo(maman.x,fy-7);c.lineTo(maman.x,fy+7);c.moveTo(maman.x-6,fy+1);c.lineTo(maman.x,fy+7);c.lineTo(maman.x+6,fy+1);c.stroke();
      }
    }else if(phase==='rejoint'){
      etiquette('La voilà !',maman.x,maman.y-hauteur(maman)-14-Math.min(age,1)*10,19);
    }else if(phase==='bisou'){
      c.fillStyle='#ff6267';c.font='bold 31px DM Sans,system-ui';
      c.fillText('♥',(papa.x+maman.x)/2,maman.y-hauteur(maman)-16-age*19);
    }else if(depart>.65)etiquette('Direction Montfermeil !',195,sol+68,19);
    c.restore();
    return depart>1.55;
  };
}
