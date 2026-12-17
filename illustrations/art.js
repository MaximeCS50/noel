// Images propres à l'édition illustrée. Aucun accès aux photos sources.
const Art=(()=>{

  // Aucune demande réseau avant la route. Les raccourcis chargent leur propre chapitre.
  const images={},attentes={};
  const groupes={
    manif:'mains15 station15 scene15 poste15 place15 camarades15 renfort15 course15 objets15 service15 bistro15',
    resto:'adulte nenetteadulte service15 scene15 lila15 quai15 objets15 bistro15',
    maternite:'passage marche nenettepas hopital chambre naissance bras lit',
    paris:'adulte nenetteadulte rue grille bocage montsouris sejour mobilier mobilierparis angled chien famille sable marchemax pascharge porteur rubans',
    noel:'hiver adulte nenetteadulte chalet famille marchemax pascharge meubles souliers porteur remise tableNoel rubans'
  };
  for(const id of Object.values(groupes).join(' ').split(' ')) images[id]??=new Image();
  function charger(nom){
    return Promise.all(groupes[nom].split(' ').map(id=>attentes[id]??=new Promise(ok=>{
      const i=images[id];
      i.onload=ok;
      i.onerror=()=>{
        i.onerror=ok;
        const v2=!'bocage rue montsouris meubles chien famille hiver chalet souliers naissance'.split(' ').includes(id);
        i.src=id==='bocage'?'auvergne/bocage.png':'illustrations/'+id+(v2?'-v2':'')+'.png';
      };
      i.src='illustrations/mobile/'+id+'.webp';
    })));
  }
  // Plaque « Sortie » du métro parisien (Claude, 15/12) : bleu émaillé, liseré blanc, flèche en carré blanc
  function sortie(c,x,y,nom){
    const lieu=nom.replace(/\s*[→>]\s*$/,''),L=132,H=54,x0=-L/2,y0=-H/2;
    c.save();c.translate(x,y);
    c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=8;c.shadowOffsetY=3;
    c.fillStyle='#1f3d8f';c.beginPath();c.roundRect(x0,y0,L,H,5);c.fill();c.shadowColor='transparent';
    const g=c.createLinearGradient(0,y0,0,y0+H);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.5,'rgba(255,255,255,0)');
    c.fillStyle=g;c.beginPath();c.roundRect(x0,y0,L,H,5);c.fill();
    c.strokeStyle='#fff';c.lineWidth=1.6;c.beginPath();c.roundRect(x0+3.5,y0+3.5,L-7,H-7,3);c.stroke();
    const fx=x0+L-36,fy=y0+11;
    c.fillStyle='#fff';c.beginPath();c.roundRect(fx,fy,26,32,3);c.fill();
    c.strokeStyle='#1f3d8f';c.lineWidth=3.2;c.lineCap=c.lineJoin='round';
    c.beginPath();c.moveTo(fx+6,fy+16);c.lineTo(fx+20,fy+16);c.moveTo(fx+14,fy+10);c.lineTo(fx+20,fy+16);c.lineTo(fx+14,fy+22);c.stroke();
    c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';
    c.font='800 17px "DM Sans",system-ui,sans-serif';c.fillText('Sortie',x0+12,y0+20);
    c.font='600 11.5px "DM Sans",system-ui,sans-serif';c.fillStyle='rgba(255,255,255,.88)';c.fillText(lieu,x0+12,y0+38,L-58);
    c.restore();
  }
  function trottoir(c,x,y,w,h,defile,bas){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,bas?'#847f7a':'#827f7c');g.addColorStop(.24,'#b8b2a7');g.addColorStop(1,'#d3cbbb');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const bord=bas?0:h-10;
    for(let i=0;i<Math.ceil(w/78)+2;i++){
      const a=i*78-(defile%78)-1;
      c.strokeStyle='#443a332b';c.lineWidth=1;c.beginPath();c.moveTo(a,0);c.lineTo(a-9,h);c.stroke();
      c.fillStyle='#e6dfd0';c.fillRect(a,bord,77,6);
      c.fillStyle='#fff5e0';c.fillRect(a,bord,77,1.3);
      c.fillStyle='#827d76';c.fillRect(a,bord+6,77,4);
    }
    for(let i=0;i<240;i++){
      c.fillStyle=i%2?'#ffffff30':'#42372b24';
      c.fillRect(((i*97-defile)%512+512)%512,(i*17.53)%h,1+i%3,.9);
    }
    for(let a=200-defile%477;a<w;a+=477){
      const b=bas?13:h-20;c.fillStyle='#555451';c.fillRect(a,b,39,9);
      c.fillStyle='#282c2f';for(let j=2;j<38;j+=4)c.fillRect(a+j,b+1,2,7);
    }
    c.restore();
  }
  const objets=[[0,35,470,325],[475,9,335,363],[820,94,434,245],[4,465,440,312],[522,370,214,430],[812,353,442,446],[46,805,378,443],[443,812,368,421],[844,837,408,379]];
  function objet(c,id,x,y,w,h){
    const moderne=[[5,111,530,334],[588,80,363,384],[1020,150,500,295],[32,634,472,301],[658,518,219,467],[1030,510,436,478]];
    const biais=[null,[76,6,532,621],[298,503,901,521],[869,88,567,414]];
    const r=biais[id]||moderne[id]||objets[id];
    c.save();
    if(id<6){
      const angle=[-.016,0,0,0,.01,.04][id];
      c.translate(x,y);c.rotate(angle);
      c.fillStyle='#422b1f26';c.beginPath();c.ellipse(6,-h*.075,w*.49,h*.12,0,0,7);c.fill();
      c.transform(1,0,angle*.44,1,0,0);x=0;y=0;
    }
    c.shadowColor='#3923164d';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=4;
    if(id===1){c.beginPath();c.moveTo(-w*.5,-h);c.lineTo(w*.5,-h);c.lineTo(w*.5,-h*.23);c.lineTo(w*.04,0);c.lineTo(-w*.5,0);c.closePath();c.clip()}
    if(id===2){c.beginPath();c.moveTo(-w*.50,-h*.52);c.lineTo(-w*.18,-h*.86);c.lineTo(w*.44,-h*1.04);c.lineTo(w*.5,-h*.87);c.lineTo(w*.5,0);c.lineTo(-w*.50,0);c.closePath();c.clip()}
    c.drawImage(biais[id]?images.angled:id<6?images.mobilier:images.meubles,...r,x-w/2,y-h,w,h);c.restore();
  }
  // Les objets interactifs et leurs ombres partagent le même point au sol.
  function meuble(c,id,x,y,w,h){
    const r=[[26,11,590,639],[639,86,612,518],[10,706,625,543],[715,609,465,645]][id];
    c.save();c.fillStyle="#2a203327";
    c.beginPath();c.ellipse(x-4,y-h*.09,w*.46,h*.13,-.08,0,7);c.fill();
    c.shadowColor="#24192538";c.shadowOffsetX=-4;c.shadowOffsetY=3;c.shadowBlur=6;
    c.drawImage(images.mobilierparis,...r,x-w/2,y-h,w,h);c.restore();
  }
  function dessinerCuir(c,C,n=0){
    const sy=[62,534,1015][n];
    c.drawImage(images.sable,10,sy,1004,436,C.x,C.y,C.w,C.h);
  }
  function salon(c,w,h,nuit){
    // Conserver les fenêtres à droite et le passage du côté du frigo.
    c.drawImage(images.sejour,0,66,910,1662,0,0,w,h);
    if(nuit){c.fillStyle='#1520478c';c.fillRect(0,0,w,h)}
  }
  // Les six cases sont ancrées à la semelle, même quand les jambes se croisent.
  function pose(c,i,n,x,y,h,sens,alpha,angle=0,ancre=.5){
    const w=i.width/3,b=i.height/2;
    if(!w)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sens,1);c.globalAlpha*=alpha;
    c.drawImage(i,(n%3)*w,Math.floor(n/3)*b,w,b,-h*ancre,-h*.97,h,h);c.restore();
  }
  function papa(c,x,y,h,pas=null,dos=false,alpha=1,angle=0){
    const n=pas==null?0:[1,0,2,0][Math.floor(pas)%4];
    // Retourner la vue de dos sur un pas sur deux pour alterner les pieds.
    pose(c,images.adulte,n+(dos?3:0),x,y,h,dos&&n===2?-1:1,alpha,angle,n===0?.53:.5);
  }
  function maman(c,x,y,h,pas,face=false,alpha=1){
    const n=[0,1,2,1][Math.floor(pas)%4];
    pose(c,images.marche,n+(face?3:0),x,y,h,face&&n===2?-1:1,alpha,0,.51);
  }
  // Trois rangées : profil, face et dos. Les appuis sont centrés sur les pieds.
  function jeune(c,x,y,h,pas,vue){
    const i=images.nenettepas;
    if(!i.naturalWidth)return false;
    const rang={profil:0,face:1,dos:2}[vue];
    const temps=pas==null?1:Math.floor(pas)%4;
    const col=[0,1,2,1][temps];
    const centre=[[225,633,1039],[227,630,1037],[223,628,1029]][rang][col];
    c.save();c.translate(x,y);
    // Les deux poses de face et de dos avancent le même pied sur la planche.
    if(rang!==0&&col===2)c.scale(-1,1);
    c.drawImage(i,centre-180,418*rang,360,418,-h*180/418,-h*.975,h*360/418,h);
    c.restore();
    return true;
  }
  // Réservée aux scènes qui suivent la maternité.
  function nenette(c,x,y,h,n=0,alpha=1,miroir=false){
    const i=images.nenetteadulte,w=i.width/4,b=i.height/2;
    if(!w)return;
    c.save();c.globalAlpha*=alpha;c.translate(x,y);
    if(miroir)c.scale(-1,1);
    c.drawImage(i,(n%4)*w,Math.floor(n/4)*b,w,b,-h*.5,-h*.98,h,h);
    c.restore();
  }
  function pasNenette(c,x,y,h,pas,dos=false,alpha=1,miroir=false){
    const p=Math.floor(pas)%4;
    const frame=dos?(p%2?7:3):[4,5,6,5][p];
    nenette(c,x,y,h,frame,alpha,dos?p>=2:miroir);
  }
  function porter(c,x,y,h,pas,plaid,sens){
    const offre=pas==null;
    const n=(offre?2:Math.floor(pas*2)%2)+(plaid?3:0);
    const ancre=offre?.34:.46;
    const bond=offre?0:Math.abs(Math.sin(pas*2*Math.PI))*h*.023;
    if(!offre&&images.pascharge.naturalWidth){
      const i=images.pascharge,w=i.width/4,b=i.height/2;
      const cycle=Math.floor(pas*3.4)%4;
      c.save();c.translate(x,y-bond);c.scale(sens,1);
      c.drawImage(i,w*cycle,plaid?b:0,w,b,-h*.48,-h*.97,h,h);c.restore();
    }else pose(c,images.porteur,n,x,y-bond,h,sens,1,0,ancre);
    return {main:{x:x+sens*h*(offre?.39:.18),y:y-h*(offre?.60:.53)-10},tete:{x,y:y-h*.95}};
  }
  function accessoire(c,nom,n,x,y,w,h){
    const cases=nom==='lit'?[[29,77,834,776],[897,245,844,437]]:
      [[36,128,575,395],[653,60,567,530],[0,642,625,507],[629,655,625,515]];
    c.drawImage(images[nom],...cases[n],x-w/2,y-h,w,h);
  }
  function portrait(c,i,w,h,progress,titre,date){
    const u=Math.min(1,Math.max(0,progress)),a=u*u*(3-2*u);
    c.save();c.globalAlpha*=a;
    const fond=c.createLinearGradient(0,0,0,h);
    fond.addColorStop(0,titre?'#204448':'#49180f');fond.addColorStop(1,titre?'#0c292f':'#1a0a11');
    c.fillStyle=fond;c.fillRect(0,0,w,h);
    const largeur=Math.min(w*1.08,h*.75)*(1.08-.08*a),haut=largeur*1.25,top=(h-haut)*.42;
    c.drawImage(i,(w-largeur)/2,top,largeur,haut);
    const fondu=c.createLinearGradient(0,top,0,top+haut);
    fondu.addColorStop(0,titre?'#204448':'#49180f');fondu.addColorStop(.14,'transparent');fondu.addColorStop(.78,'transparent');fondu.addColorStop(1,titre?'#0c292f':'#1a0a11');
    c.fillStyle=fondu;c.fillRect(0,top-.5,w,haut+1);
    if(titre){
      c.textAlign='center';c.fillStyle='#ffe2a1';c.font='bold 17px DM Sans,system-ui';c.fillText(date,w/2,h*.787);
      c.fillStyle='#fff9eb';c.font='800 30px Sora, DM Sans, system-ui';c.fillText(titre,w/2,h*.84,w*.86);
    }
    c.restore();
  }
  function famille(c,o,ligne=0){
    const h=o.h||140,s=o.sens||1;
    const pose=o.vue==='dos'?3:o.marche?[1,0,2,0][Math.floor(Math.abs(o.pas||0)*2)%4]:0;
    const anime=ligne===0&&o.marche&&images.marchemax.naturalWidth;
    const i=anime?images.marchemax:images.famille,w=i.width/4,b=i.height/2;
    c.save();c.globalAlpha*=o.alpha??1;c.translate(o.x,o.y);c.scale(s,1);
    if(o.ombre!==false)ombreSol(c,0,0,h*.27,h*.05,0,.7);
    if(anime){
      const phase=Math.abs(o.pas||0),n=Math.floor(phase)%4;
      const saut=Math.sin(phase*Math.PI/2)**2*h*.022;
      c.drawImage(i,n*w,o.vue==='dos'?b:0,w,b,-h*.5,-h*.97-saut,h,h);
    }else c.drawImage(i,pose*w,b*ligne,w,b,-h*.5,-h,h,h);
    c.restore();
  }
  const dessinMaxime=Maxime.dessiner;
  Maxime.dessiner=(c,o)=>{
    if(!images.famille.naturalWidth)return dessinMaxime(c,o);
    // Garder les points d'accroche du paquet calculés par le modèle de Claude.
    c.save();c.beginPath();c.rect(0,0,0,0);c.clip();
    const points=dessinMaxime(c,o);c.restore();famille(c,o);return points;
  };
  window.Lila={dessiner:(c,o)=>famille(c,o,1)};
  const chien=Rocky.dessiner;
  Rocky.dessiner=(c,r)=>{
    if(!images.chien.naturalWidth||r.nage)return chien(c,r);
    const s=r.echelle||1,z=r.z||0,sens=r.sens||1;
    const marche=r.pose==='course'||r.pose==='trot';
    const phase=Math.abs(r.pas||0)*.81;
    const cycle=[3,4,5,4][Math.floor(phase*2/Math.PI)%4];
    const pose=r.frisbee?7:({assis:1,dort:2,salut:8,trot:cycle,course:cycle,saut:3}[r.pose]??0);
    const bas=[389,381,372,705,745,761,1210,1180,1192][pose];
    const dim=[54,54,49,60,54,55,60,64,55][pose];
    c.save();c.translate(r.x,r.y);c.scale(s*sens,s);
    if(!r.sansOmbre)ombreSol(c,0,0,30,6,0,.75/(1+z/60));
    const bond=marche?Math.sin(phase)**2:0;
    const u=r.salto||0;
    c.translate(0,-z/s-21-bond*4);
    c.rotate(-u*u*(3-2*u)*2*Math.PI+(marche?.045*Math.sin(phase*2):0));
    c.scale(1+bond*.04,1-bond*.035);c.translate(0,21);
    const y=[0,410,789][Math.floor(pose/3)],x=pose%3*418;
    const ratio=dim/418;
    c.drawImage(images.chien,x,y,418,bas-y,-dim/2,-(bas-y)*ratio,dim,(bas-y)*ratio);
    c.restore();return {x:r.x+sens*s*2,y:r.y-z-s*31};
  };
  return {...images,jeune,nenette,pasNenette,meuble,dessinerCuir,objet,salon,charger,sortie,trottoir,papa,maman,porter,accessoire,portrait};
})();

