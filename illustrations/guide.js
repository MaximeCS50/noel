// =====================================================================
//  Main de tutoriel. La planche mains2.png sert aussi au restaurant.
//
//   Guide.main(ctx, x, y, { geste, t, taille, alpha, vers })
//     (x, y) = l'endroit que le bout du doigt doit toucher
//     geste : "tap"      le doigt tape (petit rond qui s'agrandit)
//             "maintien" le doigt reste appuyé (un anneau se remplit)
//             "glisseH"  le doigt glisse de gauche à droite
//             "haut"     le doigt glisse vers le haut
//             "bas"      le doigt glisse vers le bas
//             "chemin"   le doigt va de (x, y) à vers = {x, y}
//   Guide.doigt(ctx, x, y, taille, { alpha, appuye, angle })  la main seule
// =====================================================================
(function () {

  const poses = new Image();
  poses.src = new URL("mains2.png", document.currentScript.src).href;
  // Les aides HTML gardent leurs animations et leur positionnement.
  function illustrer(element) {
    if (!element) return;
    const poser = () => {
      element.replaceChildren();
      Object.assign(element.style, {
        background: 'url("' + poses.src + '") 103% 94% / 180% auto no-repeat',
        borderRadius: "0", boxShadow: "none", filter: "drop-shadow(0 3px 3px #311b2044)",
        width: "62px", height: "62px"
      });
    };
    if (poses.naturalWidth) poser();
    else poses.addEventListener("load", poser, {once:true});
  }
  illustrer(document.querySelector("#aide .main-aide"));
  function doigt(ctx,x,y,taille=70,{alpha=1,appuye=0,angle=-.24}={}){
    if (!poses.naturalWidth) return;
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.translate(x,y);
    ctx.rotate(angle+.07*appuye);
    const z=taille*(1.08-.08*appuye)/650;
    ctx.scale(z,z);
    ctx.shadowColor="#34182966";ctx.shadowOffsetY=3-appuye*2;ctx.shadowBlur=4-appuye*2;
    ctx.drawImage(poses,730,520,395,690,-194,-28,395,690);
    ctx.restore();
  }

  function onde(ctx, x, y, k, couleur = "255,255,255", r0 = 8, r1 = 34) {
    ctx.save();
    ctx.strokeStyle = `rgba(${couleur},${(1 - k) * 0.9})`; ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(x, y, r0 + (r1 - r0) * k, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(${couleur},${(1 - k) * 0.35})`; ctx.beginPath(); ctx.arc(x, y, r0 * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const frac = (x) => ((x % 1) + 1) % 1;
  const lisse = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function main(ctx, x, y, { geste = "tap", t = 0, taille = 70, alpha = 1, vers = null, couleur = "255,255,255" } = {}) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    if (geste === "tap") {
      const u = frac(t * 1.25);                                   // un tap par cycle
      const leve = u < 0.45 ? lisse(1 - u / 0.45) : u < 0.55 ? 0 : lisse((u - 0.55) / 0.45);
      if (u > 0.45) onde(ctx, x, y, (u - 0.45) / 0.55, couleur);
      doigt(ctx, x + leve * 6, y + leve * 12, taille, { appuye: 1 - leve });
    } else if (geste === "maintien") {
      const u = frac(t * 0.6);
      ctx.strokeStyle = `rgba(${couleur},0.35)`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(${couleur},0.95)`; ctx.beginPath(); ctx.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lisse(u / 0.85)); ctx.stroke();
      doigt(ctx, x, y, taille, { appuye: .94+.06*Math.cos(2*Math.PI*u) });
    } else {
      let ax = x, ay = y, bx = x, by = y;
      const d = taille * 1.3;
      if (geste === "glisseH") { ax = x - d; bx = x + d; }
      else if (geste === "haut") { ay = y + d * 0.8; by = y - d * 0.8; }
      else if (geste === "bas") { ay = y - d * 0.8; by = y + d * 0.8; }
      else if (geste === "chemin" && vers) { bx = vers.x; by = vers.y; }
      const u = frac(t * (geste === "glisseH" ? 0.55 : 0.75));
      let k;
      if (geste === "glisseH") k = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);     // aller-retour
      else k = lisse(u / 0.75);
      const px = ax + (bx - ax) * k, py = ay + (by - ay) * k;
      // la trace du geste
      ctx.save();
      ctx.strokeStyle = `rgba(${couleur},0.5)`; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.setLineDash([2, 12]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
      if (geste !== "glisseH") {           // pointe de flèche au bout
        const an = Math.atan2(by - ay, bx - ax);
        ctx.fillStyle = `rgba(${couleur},0.8)`; ctx.beginPath();
        ctx.moveTo(bx + Math.cos(an) * 12, by + Math.sin(an) * 12);
        ctx.lineTo(bx + Math.cos(an + 2.5) * 14, by + Math.sin(an + 2.5) * 14);
        ctx.lineTo(bx + Math.cos(an - 2.5) * 14, by + Math.sin(an - 2.5) * 14); ctx.fill();
      }
      ctx.restore();
      const visible = geste === "glisseH" ? 1 : u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15;
      ctx.fillStyle = `rgba(${couleur},0.35)`; ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
      doigt(ctx, px, py, taille, { appuye: 1, alpha: visible });
    }
    ctx.restore();
  }

  window.Guide = { poses, illustrer, main, doigt, onde };
})();
