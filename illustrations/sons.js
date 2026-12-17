// =====================================================================
//  SONS ET MUSIQUES (Claude) — tout est fabriqué au code avec Web Audio :
//  aucun fichier son à télécharger.
//   Son.jouer("pop")                 un bruitage
//   Son.ambiance("station", true)    un fond sonore en boucle (false pour l'arrêter)
//   Son.regler("metro", {vitesse})   change un fond sonore en direct (vitesse, régime…)
//   Son.musique("musette")           une musique en boucle (null pour l'arrêter)
//   Son.annonce("Porte d'Orléans")   voix d'annonce du métro (voix française du téléphone)
//  Le son ne démarre qu'après le premier toucher (règle des téléphones) ; ce qui a été
//  demandé avant est mémorisé puis lancé à ce moment-là. Téléphone en silencieux = rien.
// Musique originale de la variante illustrée. Les identifiants historiques servent de repères aux scènes.
// =====================================================================
(function () {
  let ac = null, maitre = null, reverbe = null, coupe = false;
  const ambiances = {};
  const voulu = { ambiances: new Map(), musique: null };   // ce que les scènes demandent

  // ------------------------------------------------------------------
  //  Démarrage (premier toucher)
  // ------------------------------------------------------------------
  function debloquer() {
    try {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        ac = new C();
        maitre=ac.createGain();maitre.gain.value=coupe ? 0 : .72;
        // Réduire les pointes des freins et des clochettes sur haut-parleur de téléphone.
        const grave=filtre("highpass",55,.64),doux=filtre("highshelf",2200,.7);
        doux.gain.value=-4;
        const comp=ac.createDynamicsCompressor();
        comp.threshold.value=-17;comp.ratio.value=3.2;comp.knee.value=12;
        comp.attack.value=.008;comp.release.value=.24;
        maitre.connect(grave);grave.connect(doux);doux.connect(comp);comp.connect(ac.destination);
        reverbe = creerReverbe();
        if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); } catch (_) {} }
        relancer();
      }
      if (ac.state === "suspended") ac.resume();
    } catch (_) { /* pas de son : tant pis */ }
  }
  for (const ev of ["pointerdown", "touchend", "click"]) document.addEventListener(ev, debloquer, { capture: true, passive: true });

  // Écho de grande salle carrelée (station de métro, église…) : une « réponse » de bruit qui s'éteint
  function creerReverbe() {
    try {
      const d=1.35,n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(2,n,ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const x = b.getChannelData(c);
        for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4);
      }
      const cv = ac.createConvolver(); cv.buffer = b;
      const g=niveau(.36);
      cv.connect(g); g.connect(maitre);
      return cv;
    } catch (_) { return null; }
  }

  // ------------------------------------------------------------------
  //  Briques de base
  // ------------------------------------------------------------------
  let tampon = null;
  function bruitBlanc() {
    if (tampon) return tampon;
    tampon = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = tampon.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return tampon;
  }
  const bruit = () => { const s = ac.createBufferSource(); s.buffer = bruitBlanc(); s.loop = true; return s; };
  const filtre = (type, freq, q = 1) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; };
  const niveau = (v) => { const g = ac.createGain(); g.gain.value = v; return g; };
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);   // numéro de note (MIDI) → fréquence
  const hasard = (a, b) => a + Math.random() * (b - a);

  // Branche un son vers sa sortie (+ gauche/droite, + écho si demandé)
  function relier(g, o) {
    let dest = o.dest || maitre;
    if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); p.connect(dest); dest = p; }
    g.connect(dest);
    if (o.echo && reverbe) { const e = niveau(o.echo); g.connect(e); e.connect(reverbe); }
  }

  // Une note : oscillateur + enveloppe (attaque rapide, décroissance douce)
  function note(freq, duree, o = {}) {
    const { type = "sine", glisse = 0, retard = 0, attaque = 0.006 } = o;
    const vol = Math.max(0.0002, o.vol ?? 0.25);
    const t0 = o.t0 != null ? o.t0 : ac.currentTime + retard;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type=type==="sawtooth"||type==="square"?"triangle":type;osc.frequency.setValueAtTime(freq,t0);
    if (glisse) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glisse), t0 + duree);
    if (o.vibrato) {
      const l = ac.createOscillator(), lg = niveau(freq * 0.012);
      l.frequency.value = o.vibrato; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + duree + 0.05);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol,t0+Math.min(Math.max(.007,attaque),duree*.45));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    let sortie = osc;
    if (o.filtre) { const f = filtre(o.filtre[0], o.filtre[1], o.filtre[2] || 1); osc.connect(f); sortie = f; }
    sortie.connect(g); relier(g, o);
    osc.start(t0); osc.stop(t0 + duree + 0.05);
  }

  // Une note tenue (accordéon, sonnerie de portes…) : niveau constant puis relâche
  function tenu(freq, duree, o = {}) {
    const vol = Math.max(0.0002, o.vol ?? 0.1);
    const t0 = o.t0 != null ? o.t0 : ac.currentTime + (o.retard || 0);
    const g = ac.createGain();
    const oscs = (o.desaccord || [0]).map((d) => {
      const s=ac.createOscillator();s.type=o.type==="sine"?"sine":"triangle";s.frequency.value=freq;s.detune.value=d;return s;
    });
    let entree = g;
    if (o.filtre) { const f = filtre(o.filtre[0], o.filtre[1], o.filtre[2] || 1); f.connect(g); entree = f; }
    for (const s of oscs) s.connect(entree);
    let l = null;
    if (o.vibrato) {
      l = ac.createOscillator(); const lg = niveau(o.profondeur || 4);
      l.frequency.value = o.vibrato; l.connect(lg); for (const s of oscs) lg.connect(s.detune);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.035);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.04, duree - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree + 0.08);
    relier(g, o);
    for (const s of [...oscs, l]) if (s) { s.start(t0); s.stop(t0 + duree + 0.12); }
  }

  // Un souffle de bruit filtré
  function souffle(duree, o = {}) {
    const { freq = 1200, q = 1, type = "bandpass", vers = 0, retard = 0, attaque = 0.005 } = o;
    const vol = Math.max(0.0002, o.vol ?? 0.2);
    const t0 = o.t0 != null ? o.t0 : ac.currentTime + retard;
    const s = bruit();
    const f = filtre(type, freq, q);
    f.frequency.setValueAtTime(freq, t0);
    if (vers) f.frequency.exponentialRampToValueAtTime(vers, t0 + duree);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(attaque, duree * 0.8));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
    s.connect(f); f.connect(g); relier(g, o);
    s.loop=true;s.start(t0,Math.random()*.5);s.stop(t0+duree+.05);
  }

  // Timbres de bois et de feutre. La frappe s'éteint avant la résonance.
  function touche(f,t,d,v,dest,brillance=.17){
    const freq=f>1200?f/2:f;
    const gain=v*Math.min(1,Math.sqrt(680/freq));
    const duree=Math.max(.15,Math.min(3,d));
    for(const [partiel,force,longueur] of [[1,1,1],[2.001,brillance,.54],[3.007,brillance*.34,.28]]){
      const o=ac.createOscillator(),g=niveau(0);
      o.frequency.value=freq*partiel;
      const pic=gain*force,fin=t+duree*longueur;
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(pic,t+.011);
      g.gain.exponentialRampToValueAtTime(pic*.34,t+(fin-t)*.32);
      g.gain.exponentialRampToValueAtTime(.00001,fin);
      o.connect(g);g.connect(dest||maitre);o.start(t);o.stop(fin+.02);
    }
  }
  function cloche(freq,retard=0,vol=.16,o={}){
    touche(freq,ac.currentTime+retard,1.35,vol*.69,o.dest,.23);
  }
  function motif(notes,pas=.12,v=.076,d=.83){
    const t=ac.currentTime;
    notes.forEach((n,j)=>touche(N(n),t+j*pas,d,v*(1-j*.07),maitre));
  }
  function pasSol(f,grain,vol){
    const variation=hasard(.93,1.06);
    note(f*variation,.125,{vol,glisse:-f*.32});
    souffle(.11,{vol:grain,freq:f*5*variation,q:.65,attaque:.014});
    souffle(.09,{vol:grain*.46,freq:f*3,q:.7,retard:.056});
  }

  // ------------------------------------------------------------------
  //  Petits bruits de la vie (servent aux bruitages ET aux ambiances)
  // ------------------------------------------------------------------
  function oiseau(o = {}) {
    const base = hasard(2600, 4800), n = 2 + Math.floor(Math.random() * 4), pan = o.pan ?? hasard(-0.8, 0.8);
    const espece = Math.floor(Math.random() * 3), v = o.vol ?? 0.03;
    for (let i = 0; i < n; i++) {
      const r = (o.retard || 0) + i * (espece === 0 ? 0.09 : 0.14);
      if (espece === 0) note(base * (1 + i * 0.04), 0.07, { vol: v, glisse: 900, retard: r, pan, dest: o.dest });
      else if (espece === 1) note(base, 0.1, { vol: v * 0.8, glisse: -1200, retard: r, pan, dest: o.dest });
      else note(base * 0.8, 0.16, { vol: v * 0.7, retard: r, pan, dest: o.dest, vibrato: 28 });
    }
  }
  function clochette(o = {}) {          // cloche de vache, au loin
    const f = hasard(500, 640), v = o.vol ?? 0.03, pan = o.pan ?? hasard(-0.6, 0.6);
    for (const r of Math.random() < 0.5 ? [0] : [0, 0.32]) {
      note(f, 1.2, { vol: v, retard: r, pan, dest: o.dest });
      note(f * 2.76, 0.6, { vol: v * 0.5, retard: r, pan, dest: o.dest });
      note(f * 5.4, 0.3, { vol: v * 0.25, retard: r, pan, dest: o.dest });
    }
  }
  function meuh(o = {}) {
    const t0 = ac.currentTime + (o.retard || 0), d = 1.35, v = o.vol ?? 0.09, f0 = hasard(118, 150);
    const s = ac.createOscillator(); s.type = "sawtooth";
    s.frequency.setValueAtTime(f0 * 0.85, t0); s.frequency.linearRampToValueAtTime(f0, t0 + 0.25); s.frequency.linearRampToValueAtTime(f0 * 0.78, t0 + d);
    const f1 = filtre("bandpass", 350, 3), f2 = filtre("bandpass", 1100, 5);
    f1.frequency.setValueAtTime(320, t0); f1.frequency.linearRampToValueAtTime(720, t0 + 0.35); f1.frequency.linearRampToValueAtTime(430, t0 + d);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.2);
    g.gain.setValueAtTime(v, t0 + d - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    const m = niveau(0.5);
    s.connect(f1); s.connect(f2); f2.connect(m); f1.connect(g); m.connect(g);
    relier(g, { ...o, echo: o.echo ?? 0.25, pan: o.pan ?? hasard(-0.5, 0.5) });
    s.start(t0); s.stop(t0 + d + 0.1);
  }
  function voiture(o = {}) {            // voiture qui passe, de gauche à droite (ou l'inverse)
    const t0 = ac.currentTime + (o.retard || 0), d = hasard(2.2, 3.2), sens = Math.random() < 0.5 ? -1 : 1, v = o.vol ?? 0.05;
    const s = bruit(), f = filtre("lowpass", 400, 0.7), g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    f.frequency.setValueAtTime(300, t0); f.frequency.linearRampToValueAtTime(900, t0 + d * 0.5); f.frequency.linearRampToValueAtTime(350, t0 + d);
    const m = ac.createOscillator(); m.type = "sawtooth";
    const mf = filtre("lowpass", 380), mg = niveau(0.3);
    const fm = hasard(80, 110);
    m.frequency.setValueAtTime(fm, t0); m.frequency.setValueAtTime(fm, t0 + d * 0.45); m.frequency.linearRampToValueAtTime(fm * 0.82, t0 + d * 0.6);   // effet Doppler
    s.connect(f); f.connect(g); m.connect(mf); mf.connect(mg); mg.connect(g);
    let dest = o.dest || maitre;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(-0.85 * sens, t0); p.pan.linearRampToValueAtTime(0.85 * sens, t0 + d); p.connect(dest); dest = p; }
    g.connect(dest);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + d + 0.1); m.start(t0); m.stop(t0 + d + 0.1);
  }
  function klaxon(o = {}) {
    const v = o.vol ?? 0.05;
    for (const r of [0, 0.22]) for (const f of [415, 523]) note(f, 0.16, { type: "square", vol: v, retard: (o.retard || 0) + r, filtre: ["lowpass", 1800], dest: o.dest, pan: o.pan, attaque: 0.01 });
  }
  function pigeon(o = {}) {
    const v = o.vol ?? 0.05, r = o.retard || 0, pan = o.pan ?? hasard(-0.7, 0.7);
    note(320, 0.28, { vol: v, glisse: 50, retard: r, type: "triangle", filtre: ["lowpass", 700], dest: o.dest, pan, attaque: 0.06 });
    note(370, 0.42, { vol: v * 1.1, glisse: -90, retard: r + 0.3, type: "triangle", filtre: ["lowpass", 700], dest: o.dest, pan, attaque: 0.08, vibrato: 9 });
  }
  function talon(o = {}) {               // talons sur le carrelage, dans l'écho
    note(hasard(1700, 2500), 0.035, { type: "triangle", vol: o.vol ?? 0.016, dest: o.dest, echo: o.echo ?? 0.5, pan: hasard(-0.8, 0.8) });
  }
  function voix(o = {}) {                // murmure de voix lointaines
    const f = hasard(110, 240), d = hasard(0.12, 0.42);
    note(f, d, { type: "sawtooth", vol: o.vol ?? 0.01, glisse: hasard(-40, 40), attaque: 0.04, filtre: ["bandpass", hasard(600, 1300), 3], dest: o.dest, echo: o.echo ?? 0.6, pan: hasard(-0.7, 0.7) });
  }
  function clocheEglise(o = {}) {        // cloches lointaines du village
    const f = N(o.note ?? 55), v = o.vol ?? 0.05;
    for (let i = 0; i < (o.coups || 3); i++) {
      const r = (o.retard || 0) + i * 1.7;
      note(f, 3.6, { vol: v, retard: r, dest: o.dest, echo: 0.6 });
      note(f * 2.4, 2.2, { vol: v * 0.4, retard: r, dest: o.dest });
      note(f * 3.0, 1.6, { vol: v * 0.3, retard: r, dest: o.dest });
      note(f * 4.2, 1.0, { vol: v * 0.2, retard: r, dest: o.dest });
    }
  }
  function choc(t0, dest, v = 0.22) {    // joint de rail
    note(72, 0.09, { t0, vol: v, type: "triangle", glisse: -20, dest });
    souffle(0.05, { t0, vol: v * 0.3, freq: 1500, dest });
  }

  // ------------------------------------------------------------------
  //  Bruitages
  // ------------------------------------------------------------------
  const sons = {
    pop:()=>motif([67,74],.054,.078,.36),
    tap:()=>touche(493,ac.currentTime,.23,.058,maitre,.09),
    rate:()=>motif([62,57],.108,.06,.36),
    clac:()=>pasSol(272,.092,.115),
    whoosh:()=>souffle(.54,{vol:.14,freq:420,vers:1480,q:.64,attaque:.13}),
    boum: () => { note(110, 0.3, { vol: 0.35, glisse: -60 }); souffle(0.18, { vol: 0.15, freq: 300, type: "lowpass" }); },
    titre:()=>motif([60,67,72,76],.145,.09,1.6),
    // Pas : herbe, parquet, pavés, neige
    pas:()=>pasSol(156,.045,.055),
    pasHerbe:()=>pasSol(110,.062,.025),
    pasParquet:()=>pasSol(158,.046,.054),
    pasPave:()=>pasSol(196,.06,.052),
    pasNeige:()=>souffle(.25,{vol:.084,freq:1050,vers:540,q:.45,attaque:.035}),
    bisou:()=>{souffle(.18,{freq:940,vers:1460,vol:.087,attaque:.052});note(540,.115,{vol:.06,glisse:150,retard:.061})},
    porte: () => { note(180, 0.25, { type: "triangle", vol: 0.12, glisse: -40 }); souffle(0.2, { vol: 0.06, freq: 500 }); },
    grincement: () => { note(190, 0.7, { type: "sawtooth", vol: 0.035, glisse: 70, attaque: 0.1, filtre: ["bandpass", 1300, 6], vibrato: 13 }); },
    // Wouf ! : une note qui chute dans un filtre « gueule » + un peu de souffle
    wouf:(aigu=1)=>{
      // Deux appels brefs avec une attaque soufflée et une voyelle qui s'arrondit.
      for(const r of [0,.265]){
        const t=ac.currentTime+r, f=hasard(280,315)*aigu*(r ? .81 : 1),d=r ? .225 : .17;
        const source=ac.createOscillator(),gain=niveau(0);
        source.type="sawtooth";
        source.frequency.setValueAtTime(f*.78,t);
        source.frequency.exponentialRampToValueAtTime(f*1.36,t+.024);
        source.frequency.exponentialRampToValueAtTime(f*.72,t+d*.75);
        source.frequency.linearRampToValueAtTime(f*.63,t+d);
        const gorge=filtre("bandpass",870,1.4);
        gorge.frequency.setValueAtTime(1150,t);
        gorge.frequency.exponentialRampToValueAtTime(530,t+d*.7);
        const lfo=ac.createOscillator(),grain=niveau(21);
        lfo.frequency.value=44;lfo.connect(grain);grain.connect(source.frequency);
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.linearRampToValueAtTime(.174,t+.019);
        gain.gain.linearRampToValueAtTime(.108,t+d*.43);
        gain.gain.exponentialRampToValueAtTime(.0001,t+d);
        source.connect(gorge);gorge.connect(gain);relier(gain,{echo:.15});
        for(const n of [source,lfo]){n.start(t);n.stop(t+d+.02)}
        souffle(.23,{vol:.146,freq:1260,vers:570,attaque:.026,q:.92,retard:r+.01});
      }
    },
    gratte:()=>souffle(.13,{vol:.055,freq:hasard(1050,1820),q:.75,attaque:.018}),
    notif:()=>motif([71,78],.15,.095,1.12),
    reussi:()=>{baisserMusique(1.35);motif([60,64,67,74],.112,.084,1.15)},
    etincelle:()=>motif([76,79,83],.089,.046,.86),
    ronflement: () => souffle(1.1, { vol: 0.07, freq: 160, q: 3, attaque: 0.5 }),
    viveLeVent:()=>{
      baisserMusique(1.7);
      const t=ac.currentTime;
      [38,54,57,61,64].forEach((n,j)=>corde(N(n),t+.042*j,2.1,j ? .054:.10,maitre,"piano"));
      corde(N(69),t+.61,1.48,.068,maitre,"piano");
    },

    // --- Auvergne : la cour et la mobylette ---
    meuh: () => meuh({ vol: 0.11 }),
    clochette: () => clochette({ vol: 0.05 }),
    oiseau: () => oiseau({ vol: 0.04 }),
    selle: () => { note(140, 0.18, { type: "triangle", vol: 0.1, glisse: -30 }); souffle(0.1, { vol: 0.04, freq: 700 }); },
    kick: () => {                                    // coup de pédale : le moteur tousse « teuf-teuf »
      for (const [r, v] of [[0, 0.22], [0.13, 0.13]]) {
        note(64, 0.13, { type: "sawtooth", vol: v, glisse: 26, retard: r, filtre: ["lowpass", 520] });
        souffle(0.08, { vol: v * 0.4, freq: 300, type: "lowpass", retard: r });
      }
      souffle(0.06, { vol: 0.05, freq: 2600, q: 2 });
    },
    demarrage: () => {                               // le moteur prend : pétarade qui accélère
      let r = 0;
      for (let i = 0; i < 11; i++) { note(55 + i * 6, 0.1, { type: "sawtooth", vol: 0.17, retard: r, filtre: ["lowpass", 700 + i * 70] }); r += 0.14 - i * 0.008; }
    },
    klaxon: () => klaxon({ vol: 0.07 }),
    esquive:()=>motif([67,72],.077,.042,.32),
    voiture: () => voiture({ vol: 0.07 }),

    // --- Métro parisien ---
    carillon: () => { cloche(N(79), 0, 0.09, { echo: 0.5 }); cloche(N(76), 0.42, 0.09, { echo: 0.5 }); cloche(N(72), 0.84, 0.1, { echo: 0.5 }); },
    freinage: () => {
      souffle(1.55,{freq:560,vers:185,vol:.145,q:.58,attaque:.26,echo:.22});
      note(1120,1.6,{vol:.012,glisse:-410,attaque:.32,vibrato:3,echo:.2});
      souffle(.78,{freq:1480,vers:620,q:.9,vol:.055,retard:.41,attaque:.1});
    },
    pschitt:()=>{souffle(.67,{vol:.085,freq:1860,vers:530,q:.55,attaque:.038});pasSol(118,.066,.12)},
    buzzer:()=>{tenu(587,.73,{type:"sine",vol:.031,echo:.24});tenu(880,.7,{type:"sine",vol:.011,echo:.16})},
    fermeture: () => { note(85, 0.25, { vol: 0.28, glisse: -25, echo: 0.3 }); souffle(0.12, { vol: 0.1, freq: 900, echo: 0.3 }); },
    departRame: () => {                              // le sifflement des moteurs qui montent
      note(140, 3.5, { type: "sawtooth", vol: 0.04, glisse: 460, attaque: 1.2, filtre: ["lowpass", 1200], echo: 0.3 });
      note(420, 3.5, { vol: 0.014, glisse: 1380, attaque: 1.2, echo: 0.3 });
    },

    // --- Rencontre, maternité ---
    trouve:()=>{baisserMusique(1.6);motif([60,64,67,71,74,79],.094,.088,1.21)},
    coeur:()=>motif([71,76],.16,.061,1.03),
    glisse: () => souffle(0.28, { vol: 0.06, freq: 600, vers: 1400, q: 0.9, attaque: 0.1 }),
    plouf: () => { note(380, 0.14, { type: "triangle", vol: 0.18, glisse: -220 }); souffle(0.1, { vol: 0.08, freq: 1200, q: 1.5, retard: 0.02 }); },
    trombone: () => {                                // « wouin wouin wouin wouiiin » : la blague du poisson
      baisserMusique(2.4);
      let r = 0;
      for (const [n, d] of [[58, 0.3], [57, 0.3], [56, 0.3], [55, 1.1]]) {
        tenu(N(n), d * 0.92, { type: "sawtooth", vol: 0.07, retard: r, filtre: ["lowpass", 950], vibrato: n === 55 ? 5.5 : 0, profondeur: 25 });
        r += d;
      }
    },
    berceuse:()=>{
      baisserMusique(2);
      [50,57,61,66].forEach((n,j)=>corde(N(n),ac.currentTime+.12*j,2.45,.045,maitre,"nappe"));
    },

    // --- Paris, appartement, parc ---
    pigeon: () => pigeon({ vol: 0.07 }),
    envol: () => { for (let i = 0; i < 7; i++) souffle(0.05, { vol: 0.07, freq: 1300, q: 0.8, retard: i * 0.06 }); },
    clic:()=>{pasSol(440,.065,.044);note(985,.12,{vol:.031,retard:.025})},
    galop: () => { for (let i = 0; i < 6; i++) souffle(0.03, { vol: 0.04, freq: 1500, retard: i * 0.07 }); },
    lancer:()=>souffle(.44,{vol:.104,freq:620,vers:1740,q:.7,attaque:.06}),
    interrupteur:()=>pasSol(325,.09,.055),
    plaid: () => souffle(0.7, { vol: 0.09, freq: 700, vers: 350, q: 0.5, attaque: 0.2 }),
    reve:()=>motif([83,79,76,71,67,64,60],.17,.064,1.75),

    // --- Noël ---
    cloches: () => clocheEglise({ vol: 0.05 }),
    dechire:()=>{for(let i=0;i<6;i++)souffle(.085,{vol:.095,freq:hasard(780,2280),q:.7,retard:i*.019})},
    ruban:()=>souffle(.55,{vol:.096,freq:1550,vers:560,q:.64,attaque:.08}),
    ouvre:()=>{pasSol(176,.07,.07);motif([64,71,76],.124,.074,1.27)},
    vibre:()=>{for(const r of [0,.32])tenu(146,.16,{vol:.047,retard:r})},
    confettis:()=>{motif([67,72,76,79,83],.081,.048,1);souffle(.45,{vol:.09,freq:1130,vers:2450})},
  };

  const dernierSon=new Map();
  function jouer(nom,...args){
    if(ac&&!coupe&&["wouf","pas","pasParquet","gratte","clic","dechire"].includes(nom)){
      const maintenant=ac.currentTime;
      const intervalle=nom==="wouf" ? .40 : nom==="dechire" ? .035 : .055;
      if(maintenant-(dernierSon.get(nom)??-1)<intervalle)return;
      dernierSon.set(nom,maintenant);
    }
    if (!ac || coupe || ac.state !== "running") return;
    try { sons[nom] && sons[nom](...args); } catch (_) { /* jamais bloquant */ }
  }

  // ------------------------------------------------------------------
  //  Ambiances en boucle
  // ------------------------------------------------------------------
  function demarrer(A, ...sources) { for (const s of sources) { s.start(); A.sources.push(s); } }
  // Un petit événement qui revient au hasard (oiseau, voiture, crépitement…)
  function repeter(A, min, max, fn) {
    const place = A.minuteurs.length; A.minuteurs.push(0);
    const tic = () => {
      if (!A.actif) return;
      if (ac.state === "running") { try { fn(); } catch (_) {} }
      A.minuteurs[place] = setTimeout(tic, hasard(min, max) * 1000);
    };
    A.minuteurs[place] = setTimeout(tic, hasard(min * 0.3, max * 0.6) * 1000);
  }
  function lit(A, g, type, freq, q, v) {           // un fond de bruit filtré
    const s = bruit(), f = filtre(type, freq, q), n = niveau(v);
    s.connect(f); f.connect(n); n.connect(g); demarrer(A, s);
    return { f, n };
  }
  function balancer(A, param, vitesse, ampleur) {  // fait onduler doucement un réglage
    const l = ac.createOscillator(), lg = niveau(ampleur);
    l.frequency.value = vitesse; l.connect(lg); lg.connect(param); demarrer(A, l);
  }

  const FABRIQUES = {
    vent(g, A) {
      const { f, n } = lit(A, g, "bandpass", 480, 0.6, 0.06);
      balancer(A, f.frequency, 0.11, 260); balancer(A, n.gain, 0.07, 0.03);
    },
    neige(g, A) {                                    // vent d'hiver feutré + cloches du village au loin
      const { f, n } = lit(A, g, "bandpass", 420, 0.5, 0.05);
      balancer(A, f.frequency, 0.09, 220); balancer(A, n.gain, 0.06, 0.025);
      lit(A, g, "highpass", 5000, 0.5, 0.006);
      repeter(A, 14, 26, () => clocheEglise({ vol: 0.025, note: 52, coups: 3, dest: g }));
    },
    feu(g, A) {
      lit(A, g, "lowpass", 600, 1, 0.05);
      repeter(A,.18,.76,()=>souffle(.065,{vol:hasard(.046,.108),freq:hasard(630,2100),q:1.14,dest:g}));
    },
    campagne(g, A) {                                 // été en Auvergne : oiseaux, vaches, brise
      const { f } = lit(A, g, "bandpass", 360, 0.5, 0.02);
      balancer(A, f.frequency, 0.08, 120);
      repeter(A, 0.4, 2.4, () => oiseau({ vol: 0.025, dest: g }));
      repeter(A, 3, 8, () => clochette({ vol: 0.022, dest: g }));
      repeter(A, 9, 20, () => meuh({ vol: 0.05, dest: g }));
    },
    moteur(g, A) {                                   // mobylette deux-temps : « brrrrm »
      const a=ac.createOscillator(),b=ac.createOscillator();a.type="triangle";b.type="sine";
      const f=filtre("lowpass",650,.85),trem=niveau(.67),m=niveau(.063);
      const l=ac.createOscillator(),lg=niveau(.27);
      l.connect(lg); lg.connect(trem.gain);
      a.connect(f); b.connect(f); f.connect(trem); trem.connect(m); m.connect(g);
      const air = lit(A, g, "bandpass", 900, 0.6, 0.012);  // vent de la vitesse
      const regler = ({ regime = 1 } = {}) => {
        const fr = 40 + regime * 48, t = ac.currentTime;
        a.frequency.setTargetAtTime(fr, t, 0.15); b.frequency.setTargetAtTime(fr * 0.5, t, 0.15);
        l.frequency.setTargetAtTime(fr * 0.5, t, 0.15); f.frequency.setTargetAtTime(600 + regime * 900, t, 0.15);
        air.n.gain.setTargetAtTime(0.006 + regime * 0.014, t, 0.3);
      };
      regler({ regime: 0.5 }); demarrer(A, a, b, l);
      return { regler };
    },
    metro(g, A) {                                    // dans la rame : roulement, moteurs qui sifflent, joints de rail
      const fond = lit(A, g, "lowpass", 260, 1, 0.16);
      const w=ac.createOscillator();w.type="triangle";const wf=filtre("bandpass",630,1.1),wg=niveau(0);
      w.connect(wf); wf.connect(wg); wg.connect(g);
      const w2 = ac.createOscillator(), w2g = niveau(0); w2.connect(w2g); w2g.connect(g);
      let v = 0.8;
      const regler = ({ vitesse } = {}) => {
        if (vitesse == null) return;
        v = Math.max(0, Math.min(1.2, vitesse)); const t = ac.currentTime;
        fond.n.gain.setTargetAtTime(0.05 + v * 0.14, t, 0.25); fond.f.frequency.setTargetAtTime(160 + v * 260, t, 0.25);
        w.frequency.setTargetAtTime(90 + v * 330, t, 0.2); wf.frequency.setTargetAtTime(300 + v * 900, t, 0.2);
        wg.gain.setTargetAtTime(v > 0.03 ? 0.022 + v * 0.045 : 0.0001, t, 0.25);
        w2.frequency.setTargetAtTime(180 + v * 660, t, 0.2); w2g.gain.setTargetAtTime(v > 0.03 ? 0.004 + v * 0.007 : 0.0001, t, 0.25);
      };
      const place = A.minuteurs.length; A.minuteurs.push(0);
      const joints = () => {
        if (!A.actif) return;
        if (v > 0.08 && ac.state === "running") { const t0 = ac.currentTime; choc(t0, g, 0.08 + v * 0.1); choc(t0 + 0.12, g, 0.07 + v * 0.08); }
        A.minuteurs[place] = setTimeout(joints, v > 0.08 ? 1300 / (0.35 + v) : 400);
      };
      A.minuteurs[place] = setTimeout(joints, 500);
      regler({ vitesse: A.params?.vitesse ?? 0.8 }); demarrer(A, w, w2);
      return { regler };
    },
    station(g, A) {                                  // station de métro : foule, pas, rames au loin, écho
      const { n } = lit(A, g, "bandpass", 430, 0.7, 0.035);
      balancer(A, n.gain, 0.23, 0.012);
      if (reverbe) { const e = niveau(0.5); g.connect(e); e.connect(reverbe); }
      repeter(A, 0.12, 0.6, () => voix({ vol: 0.009, dest: g }));
      repeter(A, 0.25, 1.1, () => talon({ vol: 0.014, dest: g }));
      repeter(A, 10, 20, () => { souffle(4, { vol: 0.05, freq: 220, type: "lowpass", attaque: 1.6, dest: g }); note(300, 4, { type: "sawtooth", vol: 0.005, glisse: 200, attaque: 1.6, filtre: ["lowpass", 900], dest: g }); });
    },
    ville(g, A) {                                    // rue de Paris : circulation, klaxons, pigeons
      lit(A, g, "lowpass", 320, 0.7, 0.05);
      lit(A, g, "bandpass", 900, 0.5, 0.01);
      repeter(A, 2.5, 6.5, () => voiture({ vol: 0.04, dest: g }));
      repeter(A, 12, 26, () => klaxon({ vol: 0.012, dest: g, pan: hasard(-0.8, 0.8) }));
      repeter(A, 5, 12, () => pigeon({ vol: 0.03, dest: g }));
      repeter(A, 1.5, 4, () => oiseau({ vol: 0.012, dest: g }));
    },
    parc(g, A) {                                     // parc Montsouris : feuillage, oiseaux, un pigeon
      const { n } = lit(A, g, "bandpass", 2800, 0.4, 0.012);
      balancer(A, n.gain, 0.12, 0.007);
      lit(A, g, "lowpass", 250, 0.7, 0.015);           // la ville, loin derrière les arbres
      repeter(A, 1.1, 3.2, () => oiseau({ vol: 0.018, dest: g }));
      repeter(A, 7, 15, () => pigeon({ vol: 0.025, dest: g }));
    },
    interieur(g, A) {                                // appartement : pendule, Paris étouffé derrière la fenêtre
      lit(A, g, "lowpass", 220, 0.7, 0.018);
      let tic = true;
      repeter(A, 1, 1, () => { note(tic ? 1280 : 980, 0.025, { type: "triangle", vol: 0.012, dest: g }); tic = !tic; });
      repeter(A, 6, 14, () => voiture({ vol: 0.012, dest: g }));
    },
    nuit(g, A) {                                     // la sieste : pendule, silence douillet
      lit(A, g, "lowpass", 180, 0.7, 0.012);
      let tic = true;
      repeter(A, 1, 1, () => { note(tic ? 1120 : 940, 0.025, { type: "triangle", vol: 0.009, dest: g }); tic = !tic; });
      repeter(A, 12, 24, () => voiture({ vol: 0.007, dest: g }));
    },
  };

  function ambiance(nom, actif, vol = 1, params) {
    if (actif) voulu.ambiances.set(nom, { vol, params }); else voulu.ambiances.delete(nom);
    if (!ac || coupe) return;
    const A0 = ambiances[nom];
    if (!actif) {
      if (!A0) return;
      A0.actif = false; delete ambiances[nom];
      try { A0.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.35); } catch (_) {}
      setTimeout(() => A0.stop(), 1800);
      return;
    }
    if (A0) { A0.g.gain.setTargetAtTime(vol, ac.currentTime, 0.3); if (params) A0.regler?.(params); return; }
    const fab = FABRIQUES[nom]; if (!fab) return;
    try {
      const g = niveau(0.0001); g.connect(maitre);
      const A = { actif: true, g, minuteurs: [], sources: [], params };
      const r = fab(g, A) || {};
      A.regler = r.regler;
      A.stop = () => {
        A.actif = false; A.minuteurs.forEach(clearTimeout);
        for (const s of A.sources) { try { s.stop(); } catch (_) {} }
        try { g.disconnect(); } catch (_) {}
      };
      g.gain.setTargetAtTime(vol, ac.currentTime, 0.5);
      ambiances[nom] = A;
    } catch (_) {}
  }
  function regler(nom, params) {
    const v = voulu.ambiances.get(nom); if (v) v.params = { ...v.params, ...params };
    try { ambiances[nom]?.regler?.(params); } catch (_) {}
  }

  // ------------------------------------------------------------------
  //  Musiques (petit séquenceur : notes programmées un peu à l'avance)
  // ------------------------------------------------------------------
  // Chaque ligne décrit une mesure de quatre temps : basse, voicing, puis phrases libres.
  // Une mélodie commune passe du salon feutré au groove de la balade.
  const MORCEAUX={
    weWish:{tempo:82,rythme:.56,mesures:[
      [38,[54,57,61,64],[[.72,69,1.25],[2.55,66,1.3]]],
      [37,[52,57,61,64],[[.22,64,1.2],[2.78,61,.64],[3.55,62,.45]]],
      [35,[50,54,57,61],[[.15,66,1.6],[2.62,64,.8]]],
      [40,[50,56,59,61],[[1.54,59,1.38]]],
      [33,[49,52,56,59],[[.33,61,2],[3.52,64,.5]]],
      [42,[52,57,61,64],[[.6,68,1.18],[2.26,66,1.26]]],
      [35,[50,54,57,61],[[1.47,62,.74],[2.58,61,.78]]],
      [40,[50,54,56,61],[]]
    ]},
    musette:{tempo:94,rythme:.84,mesures:[
      [38,[53,57,60,64],[[.36,65,.72],[1.65,69,.94],[3.33,67,.56]]],
      [43,[53,57,59,64],[[.46,64,1.5],[3.52,62,.44]]],
      [36,[52,55,59,62],[[.27,64,1.8],[2.66,59,.57]]],
      [41,[52,57,60,64],[[1.18,62,.92],[2.57,60,.85]]],
      [40,[50,55,59,62],[[.56,67,1.12],[2.36,64,.84]]],
      [33,[49,55,58,64],[[1.45,61,1.7]]],
      [38,[53,57,60,64],[[.15,62,1.35],[2.68,65,.72],[3.48,64,.42]]],
      [43,[53,57,59,64],[[.45,62,1.42]]]
    ]},
    deck:{tempo:101,rythme:1,mesures:[
      [41,[52,55,57,60],[[.55,64,.68],[1.52,69,.86],[3.28,67,.58]]],
      [40,[52,55,60,62],[[.37,64,1.59]]],
      [38,[53,57,60,64],[[1.58,65,.7],[2.35,62,1.16]]],
      [43,[53,57,59,62],[[.58,59,.86],[3.6,62,.37]]],
      [36,[52,55,59,62],[[.32,64,1.1],[2.59,67,.71]]],
      [33,[52,55,60,64],[[.59,69,.82],[1.77,67,.45],[2.57,64,1.17]]],
      [38,[53,57,60,64],[[1.02,62,1.35]]],
      [43,[53,57,59,64],[]]
    ]},
    douceNuit:{tempo:63,rythme:0,mesures:[
      [38,[54,57,61,64],[[1.27,66,2.13]]],
      [35,[50,54,57,61],[[.32,64,1.7],[2.65,61,1.3]]],
      [43,[54,57,59,62],[[1.4,62,1.93]]],
      [33,[52,57,59,62],[]],
      [42,[52,57,61,64],[[.63,69,2.12]]],
      [35,[50,54,57,61],[[.76,66,.89],[1.98,64,1.96]]],
      [40,[50,54,55,59],[[1.22,59,1.83]]],
      [33,[52,55,59,61],[[.84,61,1.5]]]
    ]},
    viveLeVent:{tempo:77,rythme:.42,mesures:[
      [38,[54,57,61,64],[[.6,69,1.7],[2.72,66,.84]]],
      [42,[52,57,61,64],[[1.22,64,1.8]]],
      [43,[54,57,59,62],[[.54,62,.84],[1.88,66,1.41]]],
      [33,[52,55,59,61],[[.83,64,1.54]]]
    ]}
  };
  function compiler(m){
    const ev=[];
    m.mesures.forEach(([racine,accord,phrase],i)=>{
      const ajouter=(temps,n,d,voix,v)=>ev.push({t:i*4+temps,n,d,voix,v});
      ajouter(0,racine,2.55,"basse",.112);
      accord.forEach((n,j)=>ajouter(.048+j*(m.rythme ? .022:.092),n,m.rythme?2.36:3.64,m.rythme?"piano":"nappe",.048));
      for(const [t,n,d] of phrase)ajouter(t,n,d,"solo",.088);
      if(!m.rythme)return;
      if(i%2===0)ajouter(2.61,racine+7,1.08,"basse",.067);
      else ajouter(3.48,racine+12,.51,"basse",.054);
      if(i%3!==1)accord.slice(1).forEach((n,j)=>ajouter(2.52+j*.019,n,.88,"piano",.03));
      for(const b of [1.035,3.04])ajouter(b,0,.47,"balai",.068*m.rythme);
      if(m.rythme>.7)for(const b of [.58,2.60,3.63])ajouter(b,0,.19,"balai",.026*m.rythme);
    });
    ev.sort((a,b)=>a.t-b.t);
    return {ev,total:m.mesures.length*4};
  }

  // Harmoniques douces, léger désaccord des cordes, relâchement indépendant de la pulsation.
  const formes={};
  function corde(f,t,d,v,dest,voix){
    const basse=voix==="basse",nappe=voix==="nappe",solo=voix==="solo";
    if(!formes[voix]){
      const harm=new Float32Array(basse?[0,1,.65,.31,.16,.065]:nappe?[0,1,.27,.11,.05]:solo?[0,1,.32,.14,.026,.016]:[0,1,.18,.1,.036]);
      formes[voix]=ac.createPeriodicWave(new Float32Array(harm.length),harm);
    }
    const attaque=nappe ? .23:basse ? .015:.021;
    const fin=t+d+(basse ? .21:nappe ? .84:.56);
    const g=niveau(0);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v,t+attaque);
    g.gain.exponentialRampToValueAtTime(v*(nappe ? .75:.37),t+Math.max(attaque+.035,d*.76));
    g.gain.exponentialRampToValueAtTime(.00001,fin);g.connect(dest);
    const o=ac.createOscillator();o.setPeriodicWave(formes[voix]);o.frequency.value=f;
    if(basse){o.frequency.setValueAtTime(f*1.029,t);o.frequency.exponentialRampToValueAtTime(f,t+.083)}
    o.connect(g);o.start(t);o.stop(fin+.02);
    if(nappe||solo){
      const doublure=ac.createOscillator(),niveau2=niveau(.19);
      doublure.frequency.value=f*1.0038;doublure.connect(niveau2);niveau2.connect(g);
      doublure.start(t);doublure.stop(fin+.02);
    }
  }

  let morceau = null, busBase = 1;
  function musique(nom, opts = {}) {
    voulu.musique = nom ? { nom, opts } : null;
    if (!ac || coupe) return;
    if(morceau&&morceau.nom===nom){
      busBase=.9*(opts.vol??1);
      morceau.bus.gain.setTargetAtTime(busBase,ac.currentTime,.45);return;
    }
    arreterMorceau();
    const m = MORCEAUX[nom]; if (!m) return;
    const c = m.compile || (m.compile = compiler(m));
    const bus = niveau(0.0001); bus.connect(maitre);
    if (reverbe) { const e = niveau(0.18); bus.connect(e); e.connect(reverbe); }
    busBase = .9*(opts.vol??1);
    bus.gain.setTargetAtTime(busBase, ac.currentTime, 0.8);
    const temps=60/m.tempo;
    morceau={nom,m,bus,ev:c.ev,total:c.total,temps,i:0,debut:ac.currentTime+.18};
    morceau.minuteur = setInterval(planifier, 100);
    planifier();
  }
  function planifier() {
    const M = morceau; if (!M || !ac || ac.state !== "running") return;
    const horizon = ac.currentTime + 0.45;
    for (let garde = 0; garde < 80; garde++) {
      const e = M.ev[M.i], t = M.debut + e.t * M.temps;
      if (t > horizon) break;
      if (t > ac.currentTime - 0.05) {
        try {
          const f = e.n ? N(e.n) : 0, d = e.d * M.temps;
          if(e.voix==="balai")souffle(d,{t0:t,dest:M.bus,vol:e.v,freq:1750,vers:680,q:.5,attaque:.038});
          else corde(f,t,d,e.v,M.bus,e.voix);
        } catch (_) {}
      }
      M.i++;
      if (M.i >= M.ev.length) { M.i = 0; M.debut += M.total * M.temps; }
    }
    // retard trop grand (onglet en pause…) : on recale le morceau sur maintenant
    if (M.debut + M.ev[M.i].t * M.temps < ac.currentTime - 1) { M.debut = ac.currentTime + 0.2 - M.ev[M.i].t * M.temps; }
  }
  function arreterMorceau() {
    if (!morceau) return;
    clearInterval(morceau.minuteur);
    const b = morceau.bus; morceau = null;
    try { b.gain.setTargetAtTime(0.0001, ac.currentTime, 0.45); } catch (_) {}
    setTimeout(() => { try { b.disconnect(); } catch (_) {} }, 2600);
  }
  // La musique s'efface un instant pour laisser passer une fanfare
  function baisserMusique(duree) {
    if (!morceau || !ac) return;
    const g = morceau.bus.gain, t = ac.currentTime;
    try { g.cancelScheduledValues(t); g.setTargetAtTime(busBase * 0.25, t, 0.08); g.setTargetAtTime(busBase, t + duree, 0.7); } catch (_) {}
  }

  // ------------------------------------------------------------------
  //  Annonce vocale du métro (voix française du téléphone, si elle existe)
  // ------------------------------------------------------------------
  function annonce(texte, retard = 1100) {
    if (!ac || coupe) return;
    setTimeout(() => {
      try {
        if (coupe || document.hidden) return;
        if (texte === "Porte d'Orléans" && window.Voix?.existe("ann_orleans")) {
          Voix.dire("ann_orleans", { vol: .95 });
          return;
        }
        if (!("speechSynthesis" in window)) return;
        const voixFr = speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
        if (!voixFr.length) return;                  // pas de voix française : on s'abstient
        const u = new SpeechSynthesisUtterance(texte);
        u.lang = "fr-FR"; u.voice = voixFr.find((v) => /fr-FR/i.test(v.lang)) || voixFr[0];
        u.rate=.94; u.pitch=1; u.volume=.64;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (_) {}
    }, retard);
  }

  // ------------------------------------------------------------------
  //  Couper / reprendre
  // ------------------------------------------------------------------
  function relancer() {
    if (!ac || coupe) return;
    for (const [nom, { vol, params }] of voulu.ambiances) ambiance(nom, true, vol, params);
    if (voulu.musique) musique(voulu.musique.nom, voulu.musique.opts);
  }
  function couper(oui) {
    // Couper également les répliques et les effets déjà lancés.
    if (maitre) maitre.gain.setTargetAtTime(oui ? 0 : .72, ac.currentTime, .012);
    if (oui) {
      for (const n of Object.keys(ambiances)) {
        const A = ambiances[n]; A.actif = false; delete ambiances[n];
        try { A.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2); } catch (_) {}
        setTimeout(() => A.stop(), 900);
      }
      arreterMorceau();
      try { speechSynthesis.cancel(); } catch (_) {}
    }
    coupe = oui;
    if (!oui) relancer();
  }
  // Tout arrêter d'un coup (changement de chapitre)
  function silence() {
    for (const n of [...voulu.ambiances.keys()]) ambiance(n, false);
    musique(null);
    arreterMorceau();
  }

  // Téléphone verrouillé ou autre appli ouverte : on met le son en pause, puis on le reprend au retour
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    try { if (document.hidden) { ac.suspend(); speechSynthesis.cancel(); } else if (!coupe) ac.resume(); } catch (_) {}
  });

  // Petit bouton haut-parleur (en haut à droite), retenu d'une partie à l'autre
  try { coupe = localStorage.getItem("jc-son") === "non"; } catch (_) {}
  function bouton() {
    const jeu = document.getElementById("jeu") || document.body;
    const b = document.createElement("button");
    b.className = "bouton-son"; b.type = "button";
    const maj = () => { b.textContent = coupe ? "🔇" : "🔊"; b.setAttribute("aria-label", coupe ? "Remettre le son" : "Couper le son"); };
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => {
      e.stopPropagation(); couper(!coupe); maj();
      try { localStorage.setItem("jc-son", coupe ? "non" : "oui"); } catch (_) {}
      if (!coupe) { debloquer(); jouer("pop"); }
    });
    maj(); jeu.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bouton); else bouton();

  // Point d'accroche (Claude) : sons-plus.js ajoute ses bruitages, ambiances et musiques
  // (République, restaurant…) sans modifier ce fichier.
  const outils = {
    get ac() { return ac; }, get maitre() { return maitre; }, get reverbe() { return reverbe; },
    note, tenu, souffle, touche, cloche, motif, pasSol, bruit, filtre, niveau, N, hasard, relier,
    demarrer, repeter, lit, balancer, baisserMusique, sons, FABRIQUES, MORCEAUX,
  };
  function etendre(f) { try { f(outils); } catch (e) { console.warn(e); } }
  window.Son = { jouer, ambiance, regler, musique, annonce, silence, debloquer, couper, estCoupe: () => coupe, etendre };
})();
