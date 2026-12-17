// =====================================================================
//  FIGURANTS (Claude) — la foule de la manif, les copains de l'apéro, le patron,
//  les CRS. Dessinés au code (formes simples, style figurine) en attendant
//  d'éventuelles images de Codex : chaque type a sa fonction, facile à remplacer.
//
//   const f = Figurant.creer(graine, { rouge: true })      (même graine = même personne)
//   Figurant.dessiner(ctx, f, { x, y, h, pose, temps, bouche, torseNu, saut, alpha, sens })
//     pose : "bas" | "applaudit" | "haut" | "poing" | "tshirt" | "verre" | "boit"
//            | "tend" (main tendue pour taper dedans) | "court" | "fuit"
//   Figurant.drapeau(ctx, x, y, h, temps, couleur, texte)     drapeau sur son mât
//   Figurant.banderole(ctx, x1, x2, y, h, texte, temps)
//   Figurant.crs(ctx, x, y, h, temps, { marche, sens })
//   Figurant.verre(ctx, x, y, h, { liquide, niveau, trouble })  petit verre tenu en main
// =====================================================================
// Décors du chapitre. Les coordonnées des découpes sont exprimées sur une planche de 380 unités.
const Planche=(()=>{
  function image(c,i,sx,sy,sw,sh,x,y,w,h){
    if(!i?.naturalWidth)return false;
    const k=i.naturalWidth/380;
    c.drawImage(i,sx*k,sy*k,sw*k,sh*k,x,y,w,h);return true;
  }
  function fond(c,i,n,x,y,w,h){return image(c,i,2+n%2*190,2+Math.floor(n/2)*190,186,186,x,y,w,h)}
  const cases=[[3,49,121,22],[128,44,119,30],[247,19,131,69],[31,111,65,108],[155,102,69,118],[289,132,57,73],[2,221,126,148],[152,219,75,151],[256,219,124,138]];
  function objet(c,n,x,y,w,h){return image(c,Art.objets15,...cases[n],x,y,w,h)}
  function perso(c,i,n,x,y,h,sens=1,a=1){
    if(!i.naturalWidth)return false;
    const w=i.width/4,b=i.height/2;
    c.save();c.translate(x,y);c.scale(sens,1);c.globalAlpha*=a;
    // Cette planche est asymétrique : la séparation passe sous les chaussures.
    if(i===Art.mains15){
      const debut=n<4?0:.54*i.height, fin=n<4?.538*i.height:i.height;
      const hauteur=fin-debut, largeur=h*w/hauteur;
      c.drawImage(i,n%4*w+1,debut,w-2,hauteur,-largeur/2,-h,largeur,h);
    }else c.drawImage(i,n%4*w+1,Math.floor(n/4)*b+1,w-2,b-2,-h*w/b/2,-h,h*w/b,h);
    c.restore();return true
  }
  function foule(c,f,o){
    const t=o.temps??o.t??0, run=['court','fuit'].includes(o.pose), h=o.h, dir=o.sens||1;
    const n=f.tablier?7:o.pose==='tend'&&f.graine>=300&&f.graine<900?3:f.graine===11?0:f.graine===27?5:1+Math.floor(f.phase*191)%14;
    const main=o.checkPossible&&Art.mains15.naturalWidth;
    const i=main||run&&f.fille&&Art.mains15.naturalWidth?Art.mains15:run?Art.course15:n>=7&&!f.tablier?Art.renfort15:Art.camarades15;
    if(!i.naturalWidth)return false;
    const phase=t*(run?16:3)+f.phase, bob=run?Math.abs(Math.sin(phase*Math.PI/2))*.041:0;
    c.save();c.globalAlpha*=o.alpha??1;c.translate(o.x,o.y);
    if(o.ombre!==false){c.fillStyle='#23101a42';c.beginPath();c.ellipse(0,0,h*.21,h*.043,0,0,7);c.fill()}
    c.translate(0,-(o.saut||0)-h*bob);
    if(o.pose==='drapeau')Figurant.drapeau(c,-dir*h*.21,-h*.47,h*.75,t+f.phase);
    if(o.pose==='boit')c.rotate(dir*.09);
    const ancien=i===Art.camarades15;
    if(main)perso(c,i,Math.floor(f.phase*42)%4,dir*h*.035,0,h,-dir);
    else perso(c,i,run?4+Math.floor(phase)%4:ancien?n:n-7,0,ancien?h*(n<4?.053:.039):i===Art.mains15?h*.013:h*.019,h*(ancien?1.13:1),dir);
    c.restore();return true
  }
  const accessoires=[[16,0,100,124],[129,1,122,123],[280,0,72,125],[3,126,104,121],[147,127,82,121],[251,126,129,117],[18,247,94,132],[128,253,122,122],[250,248,126,127]];
  function service(c,n,x,y,w,h){return image(c,Art.service15,...accessoires[n],x,y,w,h)}
  return {image,fond,objet,perso,foule,service}
})();
(function () {
  const PEAUX = ["#f3cda9", "#e7b58f", "#d29a71", "#b97c52", "#8d5a37", "#f6d7bd", "#6e4429"];
  const CHEVEUX = ["#2a1c13", "#4b311f", "#6d4b2f", "#9b7c55", "#cfc8bd", "#161616", "#8b3c1d", "#d8b46a"];
  const ROUGES = ["#d42a24", "#c4211c", "#e2372d", "#b71d19", "#d9302a"];
  const AUTRES = ["#2f3b52", "#efeee6", "#3b5f45", "#5f4b8b", "#c9a04a", "#1f2533", "#7a8796"];
  const PANTALONS = ["#2b3550", "#3a3f46", "#5a4a3a", "#1f2a44", "#6b6f78", "#41506b"];
  const POLICE = '"DM Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  function alea(graine) {
    let s = Math.abs(Math.floor(graine * 7919 + 104729)) % 4294967296;
    return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }
  function creer(graine, op = {}) {
    const r = alea(graine + 1), p = (a) => a[Math.floor(r() * a.length)];
    const rouge = op.rouge ?? r() < 0.8;
    const fille = op.fille ?? r() < 0.38;
    return {
      graine,
      peau: p(PEAUX), cheveux: p(CHEVEUX),
      coupe: fille ? p([2, 2, 3, 4]) : p([0, 0, 1, 3, 5]),     // 0 court, 1 dégarni, 2 long, 3 bouclé, 4 queue, 5 brosse
      haut: rouge ? p(ROUGES) : p(AUTRES), rouge, fille,
      chasuble: rouge && r() < 0.35, casquette: rouge && !fille && r() < 0.35, lunettes: r() < 0.22,
      barbe: !fille && r() < 0.3, moustache: !fille && r() < 0.25,
      pantalon: p(PANTALONS), large: 0.88 + r() * 0.3, grand: 0.92 + r() * 0.14,
      phase: r() * 6.28, vif: 0.75 + r() * 0.5, ventre: !fille && r() < 0.3,
      tshirtOk: !fille && r() < 0.6, drapeau: rouge && r() < 0.16,
      ...op,
    };
  }

  // Silhouette simplifiée (foule sur les côtés ou au loin) : très peu de dessin,
  // pour que le jeu reste fluide même avec beaucoup de monde.
  //   bras : 0 bras en bas, 1 un poing levé, 2 les deux bras en l'air
  function silhouette(ctx, f, { x, y, h, t = 0, bras = 0, alpha = 1, saut = 0 }) {
    if(Planche.foule(ctx,f,{x,y,h,t,alpha,saut}))return;
    if (alpha <= 0.02 || h < 3) return;
    const u = h / 100 * (f.grand || 1), L = f.large || 1, yy = y - saut;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = f.pantalon; ctx.fillRect(x - 9 * u * L, yy - 38 * u, 18 * u * L, 37 * u);
    if (bras > 0) {
      const k = Math.sin(t * 6 + f.phase) * 7 * u;
      ctx.strokeStyle = f.haut; ctx.lineWidth = 6.5 * u; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 11 * u * L, yy - 68 * u); ctx.lineTo(x + 16 * u, yy - 104 * u - k);
      if (bras > 1) { ctx.moveTo(x - 11 * u * L, yy - 68 * u); ctx.lineTo(x - 16 * u, yy - 104 * u + k); }
      ctx.stroke();
      ctx.fillStyle = f.peau; ctx.beginPath(); ctx.arc(x + 16 * u, yy - 106 * u - k, 4 * u, 0, 7);
      if (bras > 1) { ctx.moveTo(x - 12 * u, yy - 106 * u + k); ctx.arc(x - 16 * u, yy - 106 * u + k, 4 * u, 0, 7); }
      ctx.fill();
    }
    ctx.fillStyle = f.chasuble ? "#ef3b2f" : f.haut; ctx.beginPath(); ctx.roundRect(x - 15 * u * L, yy - 73 * u, 30 * u * L, 37 * u, 8 * u); ctx.fill();
    ctx.fillStyle = f.peau; ctx.beginPath(); ctx.arc(x, yy - 85 * u, 12 * u, 0, 7); ctx.fill();
    ctx.fillStyle = f.casquette ? "#d42a24" : f.cheveux; ctx.beginPath(); ctx.arc(x, yy - 87 * u, 12.6 * u, Math.PI, 0); ctx.fill();
    ctx.restore();
  }

  // Bras : épaule → coude → main, manche puis peau
  function bras(ctx, sx, sy, mx, my, cote, u, manche, peau, poing) {
    const dx = mx - sx, dy = my - sy, l = Math.hypot(dx, dy) || 1;
    const ex = (sx + mx) / 2 + (-dy / l) * 4 * u * cote * -1, ey = (sy + my) / 2 + (dx / l) * 4 * u * cote * -1 + 2 * u;
    ctx.lineCap = "round";
    ctx.strokeStyle = peau; ctx.lineWidth = 5.6 * u;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(mx, my); ctx.stroke();
    ctx.strokeStyle = manche; ctx.lineWidth = 7.4 * u;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (ex - sx) * 0.75, sy + (ey - sy) * 0.75); ctx.stroke();
    ctx.strokeStyle = peau; ctx.lineWidth = 5.8 * u;
    ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * 0.7, sy + (ey - sy) * 0.7); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = peau; ctx.beginPath(); ctx.arc(mx, my, (poing ? 4.3 : 3.8) * u, 0, 7); ctx.fill();
  }

  function dessiner(ctx, f, o) {
    if(Planche.foule(ctx,f,o))return;
    const h = o.h * (f.grand || 1), u = h / 100, t = o.temps || 0, ph = f.phase || 0;
    const pose = o.pose || "bas", detail = h > 46;
    const ecrire = (txt, x, y) => { ctx.save(); if (o.sens === -1) ctx.scale(-1, 1); ctx.fillText(txt, o.sens === -1 ? -x : x, y); ctx.restore(); };
    const nu = !!(o.torseNu && f.tshirtOk) || f.nu;
    const L = f.large || 1;
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.translate(o.x, o.y);
    if (o.ombre !== false) { ctx.fillStyle = "rgba(20,15,25,0.24)"; ctx.beginPath(); ctx.ellipse(0, 0, 15 * u * L, 3.4 * u, 0, 0, 7); ctx.fill(); }
    ctx.translate(0, -(o.saut || 0));
    if (o.sens === -1) ctx.scale(-1, 1);
    if (o.penche) ctx.rotate(o.penche);
    const coursant = pose === "court" || pose === "fuit";
    const jamb = coursant ? Math.sin(t * 13 + ph) : 0;
    // --- jambes et chaussures ---
    ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      const fx = s * 5.6 * u * L + (coursant ? s * jamb * 7 * u : 0), fy = -4 * u - (coursant ? Math.max(0, s * jamb) * 7 * u : 0);
      ctx.strokeStyle = f.pantalon; ctx.lineWidth = 9.6 * u * L;
      ctx.beginPath(); ctx.moveTo(s * 5.2 * u * L, -37 * u); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = f.chaussures || "#2a2a2e"; ctx.beginPath(); ctx.ellipse(fx + s * 1.2 * u, fy + 1.4 * u, 6.2 * u, 3.2 * u, 0, 0, 7); ctx.fill();
    }
    // --- buste ---
    const tw = 15 * u * L, hw = 13.4 * u * L * (f.ventre ? 1.12 : 1);
    const haut = nu ? f.peau : f.haut;
    ctx.beginPath();
    ctx.moveTo(-tw, -65 * u); ctx.quadraticCurveTo(-tw - 1 * u, -71 * u, -tw + 6 * u, -72.5 * u); ctx.lineTo(tw - 6 * u, -72.5 * u);
    ctx.quadraticCurveTo(tw + 1 * u, -71 * u, tw, -65 * u);
    ctx.quadraticCurveTo(hw + (f.ventre ? 3 * u : 0), -48 * u, hw, -37 * u); ctx.lineTo(-hw, -37 * u);
    ctx.quadraticCurveTo(-hw - (f.ventre ? 3 * u : 0), -48 * u, -tw, -65 * u); ctx.closePath();
    ctx.fillStyle = haut; ctx.fill();
    if (detail) {
      const g = ctx.createLinearGradient(-tw, 0, tw, 0);
      g.addColorStop(0, "rgba(255,255,255,0.16)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,0.2)");
      ctx.fillStyle = g; ctx.fill();
    }
    if (nu && detail) {
      ctx.strokeStyle = "rgba(90,40,20,0.35)"; ctx.lineWidth = 1.1 * u;
      ctx.beginPath(); ctx.arc(-5.5 * u, -62 * u, 5 * u, 0.3, 2.6); ctx.stroke(); ctx.beginPath(); ctx.arc(5.5 * u, -62 * u, 5 * u, 0.5, 2.8); ctx.stroke();
      ctx.fillStyle = "rgba(90,40,20,0.45)"; ctx.beginPath(); ctx.arc(0, -45 * u, 0.9 * u, 0, 7); ctx.fill();
    }
    if (f.gilet && !nu) {          // gilet sans manches (patron de café)
      ctx.fillStyle = f.gilet;
      ctx.beginPath(); ctx.moveTo(-tw + 1 * u, -66 * u); ctx.lineTo(-3 * u, -50 * u); ctx.lineTo(-hw, -38 * u); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tw - 1 * u, -66 * u); ctx.lineTo(3 * u, -50 * u); ctx.lineTo(hw, -38 * u); ctx.closePath(); ctx.fill();
    }
    if (f.tablier && !nu) {
      ctx.fillStyle = "#f7f4ec"; ctx.beginPath(); ctx.roundRect(-hw + 1 * u, -44 * u, 2 * hw - 2 * u, 28 * u, 3 * u); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 0.8 * u; ctx.stroke();
    }
    if (f.chasuble && !nu) {        // chasuble rouge FO avec bandes claires
      ctx.fillStyle = "#ef3b2f";
      ctx.beginPath(); ctx.moveTo(-tw + 2 * u, -70 * u); ctx.lineTo(-4 * u, -70 * u); ctx.lineTo(0, -58 * u); ctx.lineTo(4 * u, -70 * u); ctx.lineTo(tw - 2 * u, -70 * u);
      ctx.lineTo(hw - 1 * u, -38 * u); ctx.lineTo(-hw + 1 * u, -38 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,240,200,0.85)"; ctx.fillRect(-hw + 1 * u, -46 * u, 2 * hw - 2 * u, 2.4 * u);
      if (detail) { ctx.fillStyle = "#fff"; ctx.font = `900 ${7.5 * u}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ecrire("FO", 0, -52 * u); }
    } else if (f.rouge && !nu && f.logo && detail) {
      ctx.fillStyle = "#fff"; ctx.font = `900 ${6.5 * u}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ecrire("FO", 0, -58 * u);
    }
    // --- tête ---
    const hy = -85 * u, hr = 12.6 * u;
    ctx.fillStyle = f.peau; ctx.fillRect(-4 * u, -76 * u, 8 * u, 6 * u);
    if (f.coupe === 2 || f.coupe === 4) {                       // cheveux longs, derrière
      ctx.fillStyle = f.cheveux;
      ctx.beginPath(); ctx.ellipse(0, hy + (f.coupe === 2 ? 6 : 0) * u, hr * 1.12, hr * (f.coupe === 2 ? 1.45 : 1.08), 0, 0, 7); ctx.fill();
      if (f.coupe === 4) { ctx.beginPath(); ctx.ellipse(hr * 0.9, hy + 4 * u, 3.5 * u, 7 * u, -0.5, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = f.peau;
    ctx.beginPath(); ctx.ellipse(-hr * 0.94, hy + 1 * u, 2.4 * u, 3.4 * u, 0, 0, 7); ctx.ellipse(hr * 0.94, hy + 1 * u, 2.4 * u, 3.4 * u, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.94, hr, 0, 0, 7); ctx.fill();
    if (detail) {
      const g = ctx.createRadialGradient(-4 * u, hy - 5 * u, 1 * u, 0, hy, hr * 1.1);
      g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(80,30,10,0.16)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.94, hr, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = f.cheveux;
    if (f.casquette) {
      ctx.fillStyle = "#d42a24";
      ctx.beginPath(); ctx.ellipse(0, hy - 5 * u, hr * 1.02, hr * 0.72, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(-hr * 1.02, hy - 6 * u, hr * 2.04, 2.5 * u);
      ctx.beginPath(); ctx.ellipse(0, hy - 4 * u, hr * 1.15, 2.6 * u, 0, 0, Math.PI); ctx.fill();
      if (detail) { ctx.fillStyle = "#fff"; ctx.font = `900 ${5.5 * u}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ecrire("FO", 0, hy - 9 * u); }
    } else if (f.coupe === 0 || f.coupe === 5) {
      ctx.beginPath(); ctx.ellipse(0, hy - 5 * u, hr * 0.98, hr * (f.coupe === 5 ? 0.62 : 0.7), 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-hr * 0.82, hy - 2 * u, 2.6 * u, 4 * u, 0, 0, 7); ctx.ellipse(hr * 0.82, hy - 2 * u, 2.6 * u, 4 * u, 0, 0, 7); ctx.fill();
    } else if (f.coupe === 1) {
      ctx.beginPath(); ctx.ellipse(-hr * 0.86, hy - 1 * u, 2.8 * u, 5 * u, 0, 0, 7); ctx.ellipse(hr * 0.86, hy - 1 * u, 2.8 * u, 5 * u, 0, 0, 7); ctx.fill();
      if (detail) { ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.ellipse(-3 * u, hy - 8 * u, 4 * u, 2 * u, -0.4, 0, 7); ctx.fill(); }
    } else if (f.coupe === 3) {
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; ctx.beginPath(); ctx.arc(Math.cos(a) * hr * 0.92, hy - 2 * u + Math.sin(a) * hr * 0.85, 4.2 * u, 0, 7); ctx.fill(); }
    } else {
      ctx.beginPath(); ctx.ellipse(0, hy - 4 * u, hr * 1.04, hr * 0.78, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-hr, hy - 4 * u); ctx.quadraticCurveTo(-hr * 0.2, hy - 2 * u, 0, hy - 9 * u); ctx.quadraticCurveTo(hr * 0.3, hy - 3 * u, hr, hy - 4 * u); ctx.fill();
    }
    if (detail) {
      const b = o.bouche ?? 0;
      ctx.fillStyle = "#2a1d18";
      if (o.yeuxFermes) { ctx.strokeStyle = "#2a1d18"; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.arc(-4.4 * u, hy - 0.5 * u, 2 * u, 0.2, Math.PI - 0.2); ctx.moveTo(6.4 * u, hy - 0.5 * u); ctx.arc(4.4 * u, hy - 0.5 * u, 2 * u, 0.2, Math.PI - 0.2); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(-4.4 * u, hy - 0.5 * u, 1.45 * u, 1.9 * u, 0, 0, 7); ctx.ellipse(4.4 * u, hy - 0.5 * u, 1.45 * u, 1.9 * u, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = "rgba(230,110,90,0.28)"; ctx.beginPath(); ctx.ellipse(-7 * u, hy + 3.5 * u, 2.6 * u, 1.6 * u, 0, 0, 7); ctx.ellipse(7 * u, hy + 3.5 * u, 2.6 * u, 1.6 * u, 0, 0, 7); ctx.fill();
      if (f.barbe) { ctx.fillStyle = f.cheveux; ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.ellipse(0, hy + 6.5 * u, hr * 0.8, 6 * u, 0, 0, Math.PI); ctx.fill(); ctx.globalAlpha /= 0.85; }
      if (b > 0.2) { ctx.fillStyle = "#5a1f1f"; ctx.beginPath(); ctx.ellipse(0, hy + 6 * u, 3.2 * u, (1.2 + 3.6 * b) * u, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = "#7a3b2e"; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.arc(0, hy + 4 * u, 3.3 * u, 0.25, Math.PI - 0.25); ctx.stroke(); }
      if (f.moustache) { ctx.fillStyle = f.cheveux === "#cfc8bd" ? "#9a9288" : f.cheveux; ctx.beginPath(); ctx.ellipse(-2.6 * u, hy + 3.4 * u, 3 * u, 1.4 * u, 0.2, 0, 7); ctx.ellipse(2.6 * u, hy + 3.4 * u, 3 * u, 1.4 * u, -0.2, 0, 7); ctx.fill(); }
      if (f.lunettes) { ctx.strokeStyle = "#1c1c20"; ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.arc(-4.4 * u, hy - 0.5 * u, 3.2 * u, 0, 7); ctx.moveTo(7.6 * u, hy - 0.5 * u); ctx.arc(4.4 * u, hy - 0.5 * u, 3.2 * u, 0, 7); ctx.moveTo(-1.2 * u, hy - 0.8 * u); ctx.lineTo(1.2 * u, hy - 0.8 * u); ctx.stroke(); }
      if (o.rouge) { ctx.fillStyle = `rgba(230,40,30,${0.4 * o.rouge})`; ctx.beginPath(); ctx.ellipse(0, hy + 1 * u, hr * 0.9, hr * 0.85, 0, 0, 7); ctx.fill(); }
    }
    // --- bras (devant le corps) ---
    const sy = -68 * u, sx = tw - 2.5 * u, bat = Math.sin(t * (o.cadence || 7) + ph);
    let m;
    switch (pose) {
      case "applaudit": { const e = 2.5 + 5 * Math.abs(Math.sin(t * 9 + ph)); m = [[-e * u, -60 * u], [e * u, -60 * u]]; break; }
      case "haut": m = [[-22 * u + bat * 3 * u, -110 * u], [22 * u - bat * 3 * u, -110 * u]]; break;
      case "poing": { const k = o.battement ?? (0.5 + 0.5 * bat); m = [[-18 * u, -42 * u], [14 * u, -88 * u - k * 22 * u]]; break; }
      case "deuxPoings": { const k = o.battement ?? (0.5 + 0.5 * bat); m = [[-14 * u, -88 * u - k * 22 * u], [14 * u, -88 * u - k * 22 * u]]; break; }
      case "tshirt": m = [[-18 * u, -42 * u], [10 * u + Math.cos(t * 13 + ph) * 7 * u, -112 * u + Math.sin(t * 13 + ph) * 4 * u]]; break;
      case "drapeau": m = [[-18 * u, -42 * u], [13 * u, -72 * u]]; break;
      case "verre": m = [[-18 * u, -42 * u], [12 * u, -56 * u]]; break;
      case "boit": m = [[-18 * u, -42 * u], [4 * u, -78 * u]]; break;
      case "tend": m = [[-18 * u, -42 * u], [26 * u, -64 * u]]; break;
      case "court": m = [[-17 * u - jamb * 7 * u, -50 * u], [17 * u + jamb * 7 * u, -50 * u]]; break;
      case "fuit": m = [[-23 * u, -104 * u + jamb * 7 * u], [23 * u, -104 * u - jamb * 7 * u]]; break;
      default: m = [[-17.5 * u + Math.sin(t * 1.3 + ph) * u, -40 * u], [17.5 * u - Math.sin(t * 1.3 + ph) * u, -40 * u]];
    }
    const manche = nu ? f.peau : f.manche || f.haut;
    const poing = pose === "poing" || pose === "deuxPoings" || pose === "fuit";
    bras(ctx, -sx, sy, m[0][0], m[0][1], -1, u, manche, f.peau, poing);
    bras(ctx, sx, sy, m[1][0], m[1][1], 1, u, manche, f.peau, poing);
    if (pose === "tshirt") {        // le t-shirt qui tourne au-dessus de la tête
      const a = t * 13 + ph;
      ctx.fillStyle = f.haut; ctx.save(); ctx.translate(m[1][0], m[1][1]); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * u, -6 * u, 18 * u, 2 * u); ctx.quadraticCurveTo(12 * u, 6 * u, 0, 3 * u); ctx.fill(); ctx.restore();
    }
    if (pose === "drapeau" || (f.drapeau && pose !== "fuit" && pose !== "court" && pose !== "tshirt" && o.drapeauOk !== false)) {
      const k = pose === "drapeau" ? 1 : 0;
      if (k) drapeau(ctx, m[1][0], m[1][1], 62 * u, t + ph, f.couleurDrapeau || "#d42a24", f.texteDrapeau || "FO");
    }
    if ((pose === "verre" || pose === "boit") && o.verre !== false) verre(ctx, m[1][0] + (pose === "boit" ? -1 : 0) * u, m[1][1] + 2 * u, 11 * u, o.verreContenu || {});
    ctx.restore();
  }

  function drapeau(ctx, x, y, h, t, couleur = "#d42a24", texte = "FO") {
    ctx.save();
    ctx.strokeStyle = "#5b4636"; ctx.lineWidth = Math.max(1.4, h * 0.03); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.2); ctx.lineTo(x, y - h); ctx.stroke();
    const w = h * 0.78, fh = h * 0.5, top = y - h + h * 0.02, n = 7;
    const vague = (k) => Math.sin(t * 5 - k * 4) * fh * 0.13 * k;
    const pli=ctx.createLinearGradient(x,top,x+w,top);
    [couleur,'#ff453b','#9c0818','#ed2723','#be0617'].forEach((col,i)=>pli.addColorStop(i/4,col));
    ctx.fillStyle=pli;ctx.beginPath();ctx.moveTo(x,top);
    for (let i = 0; i <= n; i++) { const k = i / n; ctx.lineTo(x + w * k, top + vague(k)); }
    for (let i = n; i >= 0; i--) { const k = i / n; ctx.lineTo(x + w * k, top + fh + vague(k)); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let i = 0; i < n; i += 2) { const k = i / n; ctx.fillRect(x + w * k, top + vague(k), w / n, fh); }
    if (texte && h > 26) {
      ctx.fillStyle = "#fff"; ctx.font = `900 ${fh * 0.5}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tx = x + w * 0.5, ty = top + fh * 0.52 + vague(0.5);
      if (ctx.getTransform && ctx.getTransform().a < 0) { ctx.translate(tx, ty); ctx.scale(-1, 1); ctx.fillText(texte, 0, 0); } else ctx.fillText(texte, tx, ty);
    }
    ctx.restore();
  }

  function banderole(ctx, x1, x2, y, h, texte, t, { fond = "#f6f1e6", couleur = "#c4211c" } = {}) {
    ctx.save();
    const n = 12, w = x2 - x1, ond = (k) => Math.sin(t * 2.2 + k * 7) * h * 0.06;
    if(texte==='FORCE OUVRIÈRE'){
      fond=ctx.createLinearGradient(x1,y,x2,y);
      ['#b50021','#ef2825','#c7091a','#ec2828','#a00714'].forEach((col,i)=>fond.addColorStop(i/4,col));
      couleur='#fff';
    }
    ctx.fillStyle = fond; ctx.beginPath(); ctx.moveTo(x1, y);
    for (let i = 0; i <= n; i++) { const k = i / n; ctx.lineTo(x1 + w * k, y + ond(k) + Math.sin(k * Math.PI) * h * 0.08); }
    for (let i = n; i >= 0; i--) { const k = i / n; ctx.lineTo(x1 + w * k, y + h + ond(k) * 1.4 + Math.sin(k * Math.PI) * h * 0.14); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = couleur; ctx.font = `900 ${h * 0.48}px ${POLICE}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(texte, x1 + w / 2, y + h * 0.56 + ond(0.5), w * 0.92);
    ctx.strokeStyle = "#6b5440"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y - h * 0.3); ctx.lineTo(x1, y + h * 2.2); ctx.moveTo(x2, y - h * 0.3); ctx.lineTo(x2, y + h * 2.2); ctx.stroke();
    ctx.restore();
  }

  function crs(ctx, x, y, h, t, { marche = true, sens = 1, phase = 0, alpha = 1 } = {}) {
    const cycle=t*13+phase;
    if(Art.course15.naturalWidth){
      ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle="#10122666";ctx.beginPath();ctx.ellipse(x,y,h*.22,h*.043,0,0,7);ctx.fill();ctx.restore();
      Planche.perso(ctx,Art.course15,marche?Math.floor(cycle)%4:1,x,y-h*.035*Math.abs(Math.sin(cycle*Math.PI/2)),h,sens,alpha);return;
    }
    const u = h / 100, j = marche ? Math.sin(t * 9 + phase) : 0;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
    ctx.fillStyle = "rgba(10,10,20,0.25)"; ctx.beginPath(); ctx.ellipse(0, 0, 18 * u, 3.6 * u, 0, 0, 7); ctx.fill();
    ctx.scale(sens, 1);
    ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      const fx = s * 6 * u + s * j * 6 * u, fy = -4 * u - Math.max(0, s * j) * 5 * u;
      ctx.strokeStyle = "#1c2232"; ctx.lineWidth = 11 * u;
      ctx.beginPath(); ctx.moveTo(s * 6 * u, -38 * u); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = "#0d0f14"; ctx.beginPath(); ctx.ellipse(fx + 2 * u, fy + 1.5 * u, 7 * u, 3.6 * u, 0, 0, 7); ctx.fill();
    }
    // buste rembourré
    ctx.fillStyle = "#1f2638"; ctx.beginPath(); ctx.roundRect(-17 * u, -74 * u, 34 * u, 40 * u, 8 * u); ctx.fill();
    ctx.fillStyle = "#151a27"; ctx.beginPath(); ctx.ellipse(-15 * u, -70 * u, 7 * u, 5 * u, -0.3, 0, 7); ctx.ellipse(15 * u, -70 * u, 7 * u, 5 * u, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = "#0e121b"; ctx.fillRect(-16 * u, -40 * u, 32 * u, 4 * u);
    // casque à visière
    ctx.fillStyle = "#1b2235"; ctx.beginPath(); ctx.arc(0, -86 * u, 13.5 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(160,190,225,0.55)"; ctx.beginPath(); ctx.roundRect(-11 * u, -88 * u, 22 * u, 12 * u, 4 * u); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(-8 * u, -86 * u, 9 * u, 1.6 * u);
    ctx.fillStyle = "#2c3654"; ctx.beginPath(); ctx.arc(-4 * u, -95 * u, 4 * u, 0, 7); ctx.fill();
    // bras et bouclier transparent
    ctx.strokeStyle = "#1f2638"; ctx.lineWidth = 8 * u;
    ctx.beginPath(); ctx.moveTo(12 * u, -68 * u); ctx.lineTo(22 * u, -56 * u); ctx.stroke();
    ctx.fillStyle = "rgba(190,210,230,0.42)"; ctx.strokeStyle = "rgba(40,50,70,0.9)"; ctx.lineWidth = 2.2 * u;
    ctx.beginPath(); ctx.roundRect(18 * u, -92 * u, 15 * u, 72 * u, 5 * u); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(21 * u, -86 * u, 2.4 * u, 56 * u);
    ctx.restore();
  }

  // Petit verre (pastis, poire…) ; (x, y) = bas du verre, h = hauteur
  function verre(ctx, x, y, h, { liquide = "#e9b21c", niveau = 0.6, trouble = 0, shot = false } = {}) {
    const w = h * (shot ? 0.62 : 0.5);
    ctx.save(); ctx.translate(x, y);
    const top = -h, bas = 0;
    if (niveau > 0) {
      const ly = bas - h * 0.92 * niveau;
      ctx.fillStyle = trouble > 0 ? mel(liquide, "#f4e7a8", trouble) : liquide;
      ctx.beginPath(); ctx.moveTo(-w * 0.44, ly); ctx.lineTo(w * 0.44, ly); ctx.lineTo(w * 0.4, bas - h * 0.06); ctx.lineTo(-w * 0.4, bas - h * 0.06); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = Math.max(1, h * 0.06);
    ctx.beginPath(); ctx.moveTo(-w / 2, top); ctx.lineTo(-w * 0.42, bas); ctx.lineTo(w * 0.42, bas); ctx.lineTo(w / 2, top); ctx.stroke();
    ctx.restore();
  }
  // Mélange de deux couleurs « #rrggbb » (k = 0 → a, 1 → b)
  function mel(a, b, k) {
    const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    const r = [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k));
    return `rgb(${r[0]},${r[1]},${r[2]})`;
  }

  window.Figurant = { creer, dessiner, silhouette, drapeau, banderole, crs, verre, melange: mel };
})();
