// Carte en coordonnées de jeu. Le sol est calculé une fois, les objets sont triés
// à chaque image pour que JC puisse passer devant et derrière les arbres.
function prairie() {
  const sol=document.createElement('canvas');
  sol.width=2400; sol.height=2600;
  const g=sol.getContext('2d');
  g.scale(2,2); g.translate(400,400);
  let seed=127;
  const hasard=()=> (seed=seed*16807%2147483647)/2147483647;
  const tache=(x,y,w,h,c)=>{
    g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  };
  const vert=g.createLinearGradient(0,-400,200,900);
  ['#47664e','#779455','#b1bc65','#98a954','#527449'].forEach((c,i)=>vert.addColorStop(i/4,c));
  g.fillStyle=vert;g.fillRect(-400,-400,1200,1300);
  for(let i=0;i<2400;i++)tache(hasard()*1200-400,hasard()*1300-400,hasard()*48,hasard()*17,i%2?'#fff16c0e':'#2473490c');
  // Virage du chemin vers la sortie du hameau.
  const chemin=new Path2D('M 62 950 C 80 690 320 650 194 467 C 86 305 358 340 493 193 S 630 -60 920 -100');
  const allee=new Path2D('M 162 380 Q 110 327 34 306');
  const rive=new Path2D('M -420 545 Q -140 410 -175 250 T -15 -80 Q 280 -110 520 -380');
  g.lineCap='round';
  for(let i=0;i<4;i++)for(const [ligne,base] of [[chemin,140],[allee,80],[rive,91]]){
    const couleurs=ligne===rive?['#548861','#dbce87','#76d1c6','#48b5bc']:['#a8b262','#c1b86d','#d5b57a','#e9ca93'];
    g.strokeStyle=couleurs[i];g.lineWidth=base+[26,13,5,0][i];g.stroke(ligne);
  }
  g.lineWidth=146;
  for(let i=0;i<3700;i++){
    const x=hasard()*1200-400,y=hasard()*1300-400;
    if(g.isPointInStroke(chemin,(x+400)*2,(y+400)*2)||g.isPointInStroke(allee,(x+400)*2,(y+400)*2)){
      tache(x,y,1+hasard()*5,1.4,i%2?'#bd784a32':'#fff2bb65');
    }else if(!g.isPointInStroke(rive,(x+400)*2,(y+400)*2)){
      g.fillStyle=i%2?'#4b903866':'#e2ee7366';
      g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y-6);g.lineTo(x+2,y-2);g.lineTo(x+5,y-7);g.lineTo(x+4,y);g.fill();
      if(i%37===0)for(let k=0;k<4;k++){
        const a=x+hasard()*20,b=y+hasard()*13;
        tache(a,b+2,3,2,'#648b3b');tache(a,b,3,2.4,i%3?'#fffce1':'#ffb937');tache(a,b,1.1,1,'#e79532');
      }
    }
  }
  // Taches de lumière, herbes et petits cailloux irréguliers sur les bas-côtés.
  for(let i=0;i<1900;i++){
    const x=hasard()*810-180,y=hasard()*850-80;
    g.lineWidth=162;
    if(!g.isPointInStroke(chemin,(x+400)*2,(y+400)*2))continue;
    g.lineWidth=125;
    if(g.isPointInStroke(chemin,(x+400)*2,(y+400)*2))continue;
    const r=1+hasard()*5;
    tache(x,y,r,r*.6,'#ad824a65');
    tache(x-1,y-1,r,r*.53,i%2?'#f8da9e':'#d6b273');
  }
  const objets=[];
  function ajouter(type,x,y,w){objets.push({type,x,y,w})}
  for(let i=0;i<16;i++){
    ajouter(1,-260+i*72,-45+hasard()*58,113+hasard()*90);
    const x=-240+i*75;
    if(x<28||x>204)ajouter(i%3?1:7,x,830+hasard()*66,104+hasard()*72);
  }
  for(const [x,y,w] of [[-90,100,174],[98,98,201],[516,115,130],[505,465,158],[-62,527,188],[1,691,231],[442,767,225],[610,550,197],[420,47,146]])ajouter(1,x,y,w);
  ajouter(8,295,58,115);ajouter(8,474,420,104);
  ajouter(0,42,297,267);
  ajouter(9,24,562,137);ajouter(9,407,511,148);
  ajouter(2,352,157,103);ajouter(2,230,102,72);
  // Foin regroupé en meule dans la parcelle, passage libre devant la ferme.
  for(const [x,y,w] of [[389,546,88],[453,558,81],[420,525,74]])ajouter(3,x,y,w);
  for(const [x,y,n,pente] of [[156,162,7,.21],[-180,364,4,-.17],[475,510,5,.27],[-184,602,3,-.23]]){
    for(let i=0;i<=n;i++)objets.push({type:'bois',x:x+i*43,y:y+i*43*pente,pente,fin:i===n});
  }
  for(const item of [
    [7,-79,261,123],[7,509,385,95],[7,458,742,145],
    
    [5,431,228,60],
    [4,329,488,54],[6,343,494,35],
    [4,373,719,101],
    [5,329,756,110],[4,-16,541,72],[5,513,592,91]
  ])ajouter(...item);
  for(const {x,y,w,type} of objets){
    if(type==='bois')continue;
    ombreSol(g,x+w*.24,y-w*.05,w*.65,w*.27,.21,.33);
  }
  return {sol,objets};
}
function ombreSol(c,x,y,rx,ry,angle,alpha){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
  const ombre=c.createRadialGradient(0,0,0,0,0,1);
  ombre.addColorStop(0,'rgba(39,31,42,'+alpha+')');
  ombre.addColorStop(1,'rgba(39,31,42,0)');
  c.fillStyle=ombre;c.fillRect(-1,-1,2,2);c.restore();
}
function peindreObjet(c,o,img,t){
  const {type,x,y,w}=o;
  // Les quatre bandes du premier plan urbain partagent la même façade.
  // La première dessine le bâtiment entier pour ne laisser aucun raccord.
  if(type===5&&w>=706&&t===0&&img.boulevard?.naturalWidth){
    const hauteur=c.canvas.height/c.getTransform().d;
    if(y<hauteur*.45){
      const largeur=Math.max(460,hauteur*img.boulevard.width/img.boulevard.height);
      c.save();c.shadowColor='#080c1777';c.shadowBlur=22;
      c.drawImage(img.boulevard,x-largeur/2,0,largeur,hauteur+1);
      c.restore();
    }
    return;
  }
  c.save();c.translate(x,y);
  if(type==='bois'){
    c.lineCap='round';
    for(const [couleur,z,r] of [['#39462550',6,6],['#75462e',-13,6],['#ce8e54',-15,4],['#764126',-25,7],['#efb673',-28,4]]){
      if(o.fin)break;
      c.strokeStyle=couleur;c.lineWidth=r;c.beginPath();c.moveTo(0,z);c.lineTo(43,z+43*o.pente);c.stroke();
    }
    c.fillStyle='#77412e';c.fillRect(-5,-36,10,37);
    c.fillStyle='#b87342';c.fillRect(-5,-36,6,35);
    c.fillStyle='#ffd598';c.fillRect(-5,-37,10,4);
  }else{
    const [sx,sy,sw,sh]=[[36,58,568,563],[629,42,615,583],[48,738,559,400],[704,728,466,420],[36,148,560,361],[640,78,600,451],[36,821,560,325],[719,642,427,552]][type];
    ombreSol(c,0,-w*.035,w*.55,w*.15,0,.55);
    if(type===1&&x%3<1)c.scale(-1,1);
    if(type===1)c.rotate(.012*Math.sin(t*.0016+x));
    if(type===2)c.rotate(.025*Math.sin(t*.002+x));
    if(img.naturalWidth)c.drawImage(img,sx,sy,sw,sh,-w/2,-w*sh/sw,w,w*sh/sw);
  }
  c.restore();
}
