// =====================================================================
//  VOIX (Claude) — les répliques parlées du chapitre République / Saint-Michel.
//  Voix françaises Piper locales, listées dans voix/voix.json.
//  L'ancien générateur Windows écraserait ces prises.
//
//   Voix.preparer()                      charge et décode tout (appelé au début du chapitre)
//   Voix.dire("lila_patate")             joue une réplique ; renvoie sa durée (s)
//   Voix.dire(id, { t0, retard, vol, pan, vitesse, baisser:false })
//   Voix.choeur("s_tou", { t0, nombre, vol })   une foule qui crie la même chose
//   Voix.acclamer(force)                 « Ouais ! » de toute la foule (0 → 1)
//   Voix.horloge()                       l'heure du son (pour caler un rythme)
//  Sans fichier ou sans son : rien ne se passe, le jeu continue normalement.
// =====================================================================
(function () {
  let o = null;                                   // outils de sons.js (ac, maitre, reverbe…)
  if (window.Son && Son.etendre) Son.etendre((x) => { o = x; });
  const BASE = "illustrations/voix/";
  let manifeste = null, chargement = null;
  const bruts = {}, tampons = {}, enDecodage = {}, fichiers = {};

  // 1. Télécharger les fichiers (pas besoin d'avoir le son débloqué pour ça)
  function charger() {
    if (chargement) return chargement;
    chargement = fetch(BASE + "voix.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((m) => {
        manifeste = m || {};
        return Promise.all(Object.entries(manifeste).map(([id, v]) =>
          fichiers[id] = fetch(BASE + v.f).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (b) bruts[id] = b; }).catch(() => {})));
      })
      .catch(() => { manifeste = {}; });
    return chargement;
  }
  // 2. Transformer un fichier en son jouable (il faut que le son soit débloqué)
  function decoder(id) {
    if (tampons[id]) return Promise.resolve(tampons[id]);
    if (enDecodage[id]) return enDecodage[id];
    if (!o || !o.ac) return Promise.resolve(null);
    if (!bruts[id]) return (manifeste ? fichiers[id] || Promise.resolve() : charger())
      .then(() => bruts[id] ? decoder(id) : null);
    const copie = bruts[id].slice(0);
    enDecodage[id] = new Promise((ok) => {
      try {
        const p = o.ac.decodeAudioData(copie, (b) => { tampons[id] = b; ok(b); }, () => ok(null));
        if (p && p.catch) p.catch(() => ok(null));
      } catch (_) { ok(null); }
    });
    return enDecodage[id];
  }
  let preparation;
  function preparer() {
    if (!o?.ac) return charger();
    return preparation ||= charger().then(() => {
      if (!o || !o.ac) return;
      return Promise.all(Object.keys(bruts).map(decoder));
    });
  }
  // Dès que le son se débloque (premier toucher), on décode ce qui est déjà téléchargé
  for (const ev of ["pointerdown", "touchend"]) document.addEventListener(ev, () => { if (o && o.ac && manifeste) setTimeout(preparer, 50); }, { passive: true });

  const pret = () => !!(o && o.ac && o.ac.state === "running" && !(window.Son && Son.estCoupe()));
  function horloge() { return o && o.ac ? o.ac.currentTime - (o.ac.outputLatency || 0) : performance.now() / 1000; }
  function maintenant() { return o && o.ac ? o.ac.currentTime : 0; }

  let finParole = 0;
  function jouerTampon(b, { t0, vol = 1, pan = 0, vitesse = 1, echo = 0.1, dest, dialogue = false } = {}) {
    const ac = o.ac, s = ac.createBufferSource();
    s.buffer = b; s.playbackRate.value = vitesse;
    const g = ac.createGain(); g.gain.value = vol;
    s.connect(g);
    let sortie = g;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); sortie = p; }
    sortie.connect(dest || o.maitre);
    if (echo > 0 && o.reverbe) { const e = ac.createGain(); e.gain.value = echo; sortie.connect(e); e.connect(o.reverbe); }
    const debut = Math.max(ac.currentTime, t0 ?? ac.currentTime);
    if (dialogue) {
      finParole = debut + b.duration / vitesse;
      setTimeout(() => { if (pret()) o.baisserMusique?.(Math.max(0, finParole - maintenant() + .12)); }, Math.max(0,(debut-ac.currentTime)*1000));
    }
    s.start(debut);
    return b.duration / vitesse;
  }

  // Une réplique. Renvoie sa durée en secondes (0 si rien n'a été joué).
  function dire(id, op = {}) {
    if (!id) return 0;
    const d0 = manifeste && manifeste[id] ? manifeste[id].d : 0;
    if (!pret()) return 0;
    const b = tampons[id];
    const t0 = op.t0 ?? maintenant() + (op.retard || 0);
    const dialogue = op.baisser !== false && !/^(s_|c_|f_tchin)/.test(id);
    const lancer = (son) => {
      const debut = dialogue && finParole > t0 && finParole - t0 < .18 ? finParole + .035 : t0;
      return jouerTampon(son, { echo: .035, ...op, t0: debut, dialogue });
    };
    if (b) return lancer(b);
    decoder(id).then(bb => { if (bb && pret() && maintenant() - t0 < (dialogue ? .25 : .075)) lancer(bb); });
    return d0 / (op.vitesse || 1);
  }
  const duree = (id) => (manifeste && manifeste[id] ? manifeste[id].d : 0);
  const existe = (id) => !!(manifeste && manifeste[id]);

  // Une foule : plusieurs voix (hommes et femmes) un peu décalées, plus ou moins aiguës
  const GORGES = ["paul", "julie", "hortense"];
  function choeur(base, { t0, nombre = 6, vol = 0.6, ecart = 0.03, echo = 0.28, voix = GORGES } = {}) {
    if (!pret()) return;
    const T0 = t0 ?? maintenant();
    const k = .94 / Math.sqrt(Math.max(1, nombre));
    for (let i = 0; i < nombre; i++) {
      const v = voix[i % voix.length], b = tampons[`${base}_${v}`];
      const depart = T0 + Math.random() * ecart;
      const lancer = son => jouerTampon(son, { t0: depart, vol: vol*k*(.8+Math.random()*.35)*(depart < finParole ? .26 : 1), pan: (i%2 ? 1 : -1)*(.15+Math.random()*.65), vitesse: .947+Math.random()*.11, echo: echo*.55 });
      if (b) lancer(b);
      else decoder(base+"_"+v).then(son => { if (son && pret() && maintenant()-depart < .075) lancer(son); });
    }
  }
  // « Ouais ! » de toute la foule, plus le grondement (bruitage de sons-plus.js)
  function acclamer(force = 0.6, t0) {
    choeur("f_ouais", { t0, nombre: Math.round(4 + force * 8), vol: 0.35 + force * 0.45, ecart: 0.18 });
    if (window.Son) Son.jouer("ouais", force);
  }

  // Conversations lointaines, routées vers le volume de la scène.
  function murmure(dest, vol) {
    const ids = ["ami_foule","jc_jarrive","ami_pourjc","f_vasy","f_meilleur","jc_pardon","f_allez_julie"];
    const b = tampons[ids[Math.floor(Math.random()*ids.length)]];
    if (b && pret()) jouerTampon(b,{dest, vol: vol*(maintenant()<finParole ? .32 : 1), echo:0, pan:Math.random()*1.7-.85, vitesse:.87+Math.random()*.25});
  }
  window.Voix = { charger, preparer, dire, choeur, acclamer, duree, existe, horloge, maintenant, pret, murmure };
  charger();
})();
