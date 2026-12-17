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
//  Musiques : airs traditionnels libres de droits (Vive le vent, Douce nuit, We wish you a
//  merry Christmas, Deck the halls, berceuse de Brahms) et une valse musette originale.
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
        maitre = ac.createGain(); maitre.gain.value = 0.6;
        // petit compresseur : évite que plusieurs sons ensemble saturent
        const comp = ac.createDynamicsCompressor();
        maitre.connect(comp); comp.connect(ac.destination);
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
      const d = 2.3, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const x = b.getChannelData(c);
        for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4);
      }
      const cv = ac.createConvolver(); cv.buffer = b;
      const g = ac.createGain(); g.gain.value = 0.55;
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
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (glisse) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glisse), t0 + duree);
    if (o.vibrato) {
      const l = ac.createOscillator(), lg = niveau(freq * 0.012);
      l.frequency.value = o.vibrato; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + duree + 0.05);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(attaque, duree * 0.8));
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
      const s = ac.createOscillator(); s.type = o.type || "sawtooth"; s.frequency.value = freq; s.detune.value = d; return s;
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
    s.start(t0, Math.random() * 0.5); s.stop(t0 + duree + 0.05);
  }

  // Cloche douce (boîte à musique) : fondamentale + harmoniques qui s'éteignent
  function cloche(freq, retard = 0, vol = 0.16, o = {}) {
    note(freq, 1.3, { ...o, vol, retard });
    note(freq * 2.01, 0.7, { ...o, vol: vol * 0.35, retard });
    note(freq * 3.98, 0.35, { ...o, vol: vol * 0.12, retard });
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
    pop: () => note(520, 0.12, { type: "triangle", vol: 0.18, glisse: 320 }),
    tap: () => note(880, 0.06, { type: "sine", vol: 0.12, glisse: -300 }),
    rate: () => note(300, 0.18, { type: "triangle", vol: 0.12, glisse: -120 }),
    clac: () => { souffle(0.05, { vol: 0.3, freq: 3500, q: 3 }); note(1900, 0.06, { type: "square", vol: 0.05 }); },
    whoosh: () => souffle(0.45, { vol: 0.22, freq: 400, vers: 2600, q: 0.8, attaque: 0.15 }),
    boum: () => { note(110, 0.3, { vol: 0.35, glisse: -60 }); souffle(0.18, { vol: 0.15, freq: 300, type: "lowpass" }); },
    titre: () => { [79, 84, 88].forEach((n, i) => note(N(n), 1.3, { type: "triangle", vol: 0.05, retard: i * 0.13, echo: 0.3 })); souffle(0.9, { vol: 0.04, freq: 3000, vers: 6000, q: 0.6, attaque: 0.3 }); },
    // Pas : herbe, parquet, pavés, neige
    pas: () => souffle(0.07, { vol: 0.06, freq: 900, q: 0.7 }),
    pasHerbe: () => souffle(0.07, { vol: 0.045, freq: hasard(1500, 2200), q: 0.7 }),
    pasParquet: () => { note(hasard(140, 175), 0.05, { type: "triangle", vol: 0.06 }); souffle(0.03, { vol: 0.025, freq: 2400 }); },
    pasPave: () => { souffle(0.05, { vol: 0.05, freq: hasard(1100, 1500), q: 1.1 }); note(230, 0.03, { type: "triangle", vol: 0.02 }); },
    pasNeige: () => souffle(0.16, { vol: 0.08, freq: 2400, q: 0.6, type: "highpass", attaque: 0.03 }),
    bisou: () => { note(900, 0.12, { vol: 0.12, glisse: 700 }); note(1400, 0.08, { vol: 0.06, retard: 0.09, glisse: 300 }); },
    porte: () => { note(180, 0.25, { type: "triangle", vol: 0.12, glisse: -40 }); souffle(0.2, { vol: 0.06, freq: 500 }); },
    grincement: () => { note(190, 0.7, { type: "sawtooth", vol: 0.035, glisse: 70, attaque: 0.1, filtre: ["bandpass", 1300, 6], vibrato: 13 }); },
    // Wouf ! : une note qui chute dans un filtre « gueule » + un peu de souffle
    wouf: (aigu = 1) => {
      for (const [r, f] of [[0, 1], [0.17, 0.92]]) {
        const t0 = ac.currentTime + r;
        const o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(520 * aigu * f, t0);
        o.frequency.exponentialRampToValueAtTime(240 * aigu * f, t0 + 0.11);
        fl.type = "bandpass"; fl.Q.value = 2.5; fl.frequency.setValueAtTime(1300 * aigu, t0);
        fl.frequency.exponentialRampToValueAtTime(700, t0 + 0.12);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.3, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        o.connect(fl); fl.connect(g); g.connect(maitre);
        o.start(t0); o.stop(t0 + 0.2);
        souffle(0.08, { vol: 0.05, freq: 1800, retard: r });
      }
    },
    gratte: () => souffle(0.09, { vol: 0.07, freq: 2600 + Math.random() * 1800, q: 1.4 }),
    notif: () => { cloche(N(84), 0, 0.12); cloche(N(91), 0.12, 0.1); },
    reussi: () => { baisserMusique(1.6); [72, 76, 79, 84].forEach((n, i) => cloche(N(n), i * 0.09, 0.13)); },
    etincelle: () => [96, 100, 103].forEach((n, i) => cloche(N(n), i * 0.05, 0.05)),
    ronflement: () => souffle(1.1, { vol: 0.07, freq: 160, q: 3, attaque: 0.5 }),
    // Fanfare finale : « Vive le vent » (air traditionnel) en boîte à musique
    viveLeVent: () => {
      baisserMusique(6);
      const air = [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4],
        [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2]];
      let r = 0;
      for (const [n, d] of air) { cloche(N(n + 12), r, 0.11); r += d * 0.2; }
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
    esquive: () => { note(N(84), 0.09, { type: "triangle", vol: 0.05 }); note(N(88), 0.12, { type: "triangle", vol: 0.05, retard: 0.06 }); },
    voiture: () => voiture({ vol: 0.07 }),

    // --- Métro parisien ---
    carillon: () => { cloche(N(79), 0, 0.09, { echo: 0.5 }); cloche(N(76), 0.42, 0.09, { echo: 0.5 }); cloche(N(72), 0.84, 0.1, { echo: 0.5 }); },
    freinage: () => {
      note(2900, 1.6, { vol: 0.028, glisse: -500, attaque: 0.35, echo: 0.4, vibrato: 7 });
      note(3550, 1.2, { vol: 0.014, glisse: -300, retard: 0.3, attaque: 0.3, echo: 0.4 });
      souffle(1.4, { vol: 0.07, freq: 300, type: "lowpass", attaque: 0.2, echo: 0.3 });
    },
    pschitt: () => { souffle(0.55, { vol: 0.13, freq: 4500, type: "highpass", attaque: 0.01, echo: 0.35 }); note(160, 0.12, { type: "triangle", vol: 0.1, retard: 0.42, echo: 0.3 }); },
    buzzer: () => { tenu(740, 1.25, { type: "square", vol: 0.028, filtre: ["lowpass", 2600], echo: 0.4 }); tenu(1110, 1.25, { type: "square", vol: 0.016, filtre: ["lowpass", 2600], echo: 0.4 }); },
    fermeture: () => { note(85, 0.25, { vol: 0.28, glisse: -25, echo: 0.3 }); souffle(0.12, { vol: 0.1, freq: 900, echo: 0.3 }); },
    departRame: () => {                              // le sifflement des moteurs qui montent
      note(140, 3.5, { type: "sawtooth", vol: 0.04, glisse: 460, attaque: 1.2, filtre: ["lowpass", 1200], echo: 0.3 });
      note(420, 3.5, { vol: 0.014, glisse: 1380, attaque: 1.2, echo: 0.3 });
    },

    // --- Rencontre, maternité ---
    trouve: () => { baisserMusique(2); [72, 74, 76, 79, 81, 84, 86, 88, 91].forEach((n, i) => note(N(n), 0.9, { type: "triangle", vol: 0.06, retard: i * 0.045, echo: 0.2 })); cloche(N(96), 0.45, 0.06); },
    coeur: () => { cloche(N(88), 0, 0.07); cloche(N(91), 0.1, 0.06); },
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
    berceuse: () => {                                // début de la berceuse de Brahms
      baisserMusique(4);
      let r = 0;
      for (const [n, d] of [[76, 0.5], [76, 0.5], [79, 2], [76, 0.5], [76, 0.5], [79, 2], [76, 0.5], [79, 0.5], [84, 1], [83, 1.5], [81, 0.5], [81, 1], [79, 2]]) { cloche(N(n), r, 0.08); r += d * 0.3; }
    },

    // --- Paris, appartement, parc ---
    pigeon: () => pigeon({ vol: 0.07 }),
    envol: () => { for (let i = 0; i < 7; i++) souffle(0.05, { vol: 0.07, freq: 1300, q: 0.8, retard: i * 0.06 }); },
    clic: () => { note(3400, 0.03, { type: "square", vol: 0.025 }); note(2500, 0.05, { type: "square", vol: 0.02, retard: 0.04 }); },
    galop: () => { for (let i = 0; i < 6; i++) souffle(0.03, { vol: 0.04, freq: 1500, retard: i * 0.07 }); },
    lancer: () => souffle(0.35, { vol: 0.14, freq: 900, vers: 3000, q: 0.9, attaque: 0.05 }),
    interrupteur: () => { note(3000, 0.02, { type: "square", vol: 0.03 }); note(1200, 0.04, { type: "triangle", vol: 0.06, retard: 0.01 }); },
    plaid: () => souffle(0.7, { vol: 0.09, freq: 700, vers: 350, q: 0.5, attaque: 0.2 }),
    reve: () => { [96, 91, 88, 84, 79, 76, 72].forEach((n, i) => note(N(n), 1.1, { type: "triangle", vol: 0.045, retard: i * 0.07, echo: 0.5 })); },

    // --- Noël ---
    cloches: () => clocheEglise({ vol: 0.05 }),
    dechire: () => { for (let i = 0; i < 7; i++) souffle(hasard(0.04, 0.08), { vol: 0.09, freq: hasard(2500, 6000), q: 1.2, retard: i * 0.035 }); },
    ruban: () => souffle(0.4, { vol: 0.05, freq: 3500, vers: 7000, q: 3, attaque: 0.05 }),
    ouvre: () => { note(520, 0.12, { type: "triangle", vol: 0.16, glisse: 320 }); [96, 100, 103].forEach((n, i) => cloche(N(n), 0.1 + i * 0.05, 0.05)); },
    vibre: () => { for (const r of [0, 0.35]) tenu(170, 0.22, { type: "square", vol: 0.05, filtre: ["lowpass", 500], retard: r }); },
    confettis: () => { for (let i = 0; i < 14; i++) note(hasard(1800, 4300), 0.05, { type: "triangle", vol: 0.02, retard: Math.random() * 0.6 }); },
  };

  function jouer(nom, ...args) {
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
      repeter(A, 0.06, 0.48, () => souffle(0.03, { vol: hasard(0.08, 0.18), freq: hasard(2000, 5000), q: 4, dest: g }));
      repeter(A, 2.5, 6, () => { for (let i = 0; i < 4; i++) souffle(0.02, { vol: 0.05, freq: hasard(3000, 5500), q: 5, retard: i * 0.04 + Math.random() * 0.03, dest: g }); });
    },
    campagne(g, A) {                                 // été en Auvergne : oiseaux, vaches, brise
      const { f } = lit(A, g, "bandpass", 360, 0.5, 0.02);
      balancer(A, f.frequency, 0.08, 120);
      repeter(A, 0.4, 2.4, () => oiseau({ vol: 0.025, dest: g }));
      repeter(A, 3, 8, () => clochette({ vol: 0.022, dest: g }));
      repeter(A, 9, 20, () => meuh({ vol: 0.05, dest: g }));
    },
    moteur(g, A) {                                   // mobylette deux-temps : « brrrrm »
      const a = ac.createOscillator(), b = ac.createOscillator(); a.type = "sawtooth"; b.type = "square";
      const f = filtre("lowpass", 900, 1.4), trem = niveau(0.6), m = niveau(0.06);
      const l = ac.createOscillator(); l.type = "square"; const lg = niveau(0.4);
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
      const w = ac.createOscillator(); w.type = "sawtooth";
      const wf = filtre("bandpass", 800, 3), wg = niveau(0);
      w.connect(wf); wf.connect(wg); wg.connect(g);
      const w2 = ac.createOscillator(), w2g = niveau(0); w2.connect(w2g); w2g.connect(g);
      let v = 0.8;
      const regler = ({ vitesse } = {}) => {
        if (vitesse == null) return;
        v = Math.max(0, Math.min(1.2, vitesse)); const t = ac.currentTime;
        fond.n.gain.setTargetAtTime(0.05 + v * 0.14, t, 0.25); fond.f.frequency.setTargetAtTime(160 + v * 260, t, 0.25);
        w.frequency.setTargetAtTime(90 + v * 330, t, 0.2); wf.frequency.setTargetAtTime(300 + v * 900, t, 0.2);
        wg.gain.setTargetAtTime(v > 0.03 ? 0.03 + v * 0.06 : 0.0001, t, 0.25);
        w2.frequency.setTargetAtTime(180 + v * 660, t, 0.2); w2g.gain.setTargetAtTime(v > 0.03 ? 0.006 + v * 0.012 : 0.0001, t, 0.25);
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
      repeter(A, 0.3, 1.6, () => oiseau({ vol: 0.03, dest: g }));
      repeter(A, 7, 15, () => pigeon({ vol: 0.025, dest: g }));
    },
    interieur(g, A) {                                // appartement : pendule, Paris étouffé derrière la fenêtre
      lit(A, g, "lowpass", 220, 0.7, 0.018);
      let tic = true;
      repeter(A, 1, 1, () => { note(tic ? 2600 : 2150, 0.025, { type: "triangle", vol: 0.012, dest: g }); tic = !tic; });
      repeter(A, 6, 14, () => voiture({ vol: 0.012, dest: g }));
    },
    nuit(g, A) {                                     // la sieste : pendule, silence douillet
      lit(A, g, "lowpass", 180, 0.7, 0.012);
      let tic = true;
      repeter(A, 1, 1, () => { note(tic ? 2400 : 2000, 0.025, { type: "triangle", vol: 0.009, dest: g }); tic = !tic; });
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
  // Mélodie : [note, durée en temps] (0 = silence). Accords : [fondamentale, "M"|"m"|"7", durée].
  const MORCEAUX = {
    // Vive le vent (couplet + refrain), en grelots pour la mobylette
    viveLeVent: {
      tempo: 152, octave: 12, instr: "boite", style: "marche", grelots: true, vol: 0.8,
      melodie: [
        [67, 1], [76, 1], [74, 1], [72, 1], [67, 3], [67, 0.5], [67, 0.5], [67, 1], [76, 1], [74, 1], [72, 1], [69, 4],
        [69, 1], [77, 1], [76, 1], [74, 1], [71, 4], [79, 1], [79, 1], [77, 1], [74, 1], [76, 4],
        [67, 1], [76, 1], [74, 1], [72, 1], [67, 4], [67, 1], [76, 1], [74, 1], [72, 1], [69, 4],
        [69, 1], [77, 1], [76, 1], [74, 1], [79, 1], [79, 1], [79, 1], [79, 1], [81, 1], [79, 1], [77, 1], [74, 1], [72, 4],
        [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
        [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
        [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
        [77, 1], [77, 1], [77, 1], [77, 1], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
      ],
      accords: [
        [48, "M", 8], [48, "M", 4], [53, "M", 4], [53, "M", 4], [55, "M", 4], [55, "7", 4], [48, "M", 4],
        [48, "M", 8], [48, "M", 4], [53, "M", 4], [53, "M", 4], [55, "M", 4], [55, "7", 4], [48, "M", 4],
        [48, "M", 16], [53, "M", 4], [48, "M", 4], [50, "7", 4], [55, "7", 4],
        [48, "M", 16], [53, "M", 4], [48, "M", 4], [55, "7", 4], [48, "M", 4],
      ],
    },
    // Douce nuit (berceuse de la sieste, du rêve et de la neige)
    douceNuit: {
      tempo: 92, octave: 12, instr: "boite", style: "berceuse", vol: 0.85, pause: 3,
      melodie: [
        [67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
        [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3],
        [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
        [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
        [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3],
        [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 3], [0, 3],
      ],
      accords: [
        [48, "M", 12], [55, "M", 3], [55, "7", 3], [48, "M", 6], [53, "M", 6], [48, "M", 6], [53, "M", 6], [48, "M", 6],
        [55, "M", 3], [55, "7", 3], [48, "M", 9], [55, "7", 3], [48, "M", 6],
      ],
    },
    // We wish you a merry Christmas (accueil dans la cour, écran final)
    weWish: {
      tempo: 150, octave: 12, instr: "celesta", style: "valse", vol: 0.75,
      melodie: [
        [67, 1], [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1],
        [74, 1], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1], [67, 1],
        [76, 1], [76, 0.5], [77, 0.5], [76, 0.5], [74, 0.5], [72, 1], [69, 1], [67, 0.5], [67, 0.5],
        [69, 1], [74, 1], [71, 1], [72, 2],
      ],
      accords: [[0, "", 1], [48, "M", 3], [53, "M", 3], [50, "7", 3], [55, "M", 3], [52, "7", 3], [57, "m", 3], [55, "7", 3], [48, "M", 2]],
    },
    // Deck the halls (« fa la la ») : le frisbee au parc
    deck: {
      tempo: 132, octave: 12, instr: "boite", style: "marche", grelots: true, vol: 0.75,
      melodie: [
        [67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [62, 0.5], [64, 0.5], [65, 0.5], [62, 0.5], [64, 1.5], [62, 0.5], [60, 1], [59, 1], [60, 2],
        [67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [62, 0.5], [64, 0.5], [65, 0.5], [62, 0.5], [64, 1.5], [62, 0.5], [60, 1], [59, 1], [60, 2],
        [62, 1.5], [64, 0.5], [65, 1], [62, 1], [64, 1.5], [65, 0.5], [67, 1], [62, 1], [64, 0.5], [66, 0.5], [67, 1], [69, 0.5], [71, 0.5], [72, 1], [71, 1], [69, 1], [67, 2],
        [67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [69, 0.5], [69, 0.5], [69, 0.5], [69, 0.5], [67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 2],
      ],
      accords: [
        [48, "M", 8], [55, "M", 4], [55, "7", 2], [48, "M", 2],
        [48, "M", 8], [55, "M", 4], [55, "7", 2], [48, "M", 2],
        [55, "M", 4], [48, "M", 4], [50, "7", 4], [55, "M", 4],
        [48, "M", 8], [53, "M", 4], [55, "7", 2], [48, "M", 2],
      ],
    },
    // Valse musette originale (Claude) : Paris, la rue et l'appartement
    musette: {
      tempo: 168, octave: 0, instr: "accordeon", style: "valse", instrAccord: "accordeonCourt", vol: 0.7,
      melodie: [
        [67, 1], [72, 1], [76, 1], [79, 2], [77, 0.5], [76, 0.5], [74, 1], [77, 1], [81, 1], [79, 3],
        [77, 1], [76, 1], [74, 1], [76, 2], [72, 1], [74, 1], [67, 1], [71, 1], [72, 3],
        [76, 1], [79, 1], [76, 1], [74, 2], [72, 0.5], [71, 0.5], [69, 1], [72, 1], [77, 1], [76, 3],
        [74, 1], [77, 1], [71, 1], [72, 1], [76, 1], [69, 1], [71, 1], [74, 1], [67, 1], [72, 3],
        [81, 1], [79, 0.5], [77, 0.5], [76, 1], [74, 2], [76, 1], [77, 1], [76, 0.5], [74, 0.5], [72, 1], [71, 2], [67, 1],
        [69, 1], [71, 1], [72, 1], [74, 1], [76, 1], [77, 1], [76, 1.5], [74, 0.5], [72, 1], [74, 3],
        [67, 1], [72, 1], [76, 1], [79, 2], [77, 0.5], [76, 0.5], [74, 1], [77, 1], [81, 1], [79, 3],
        [77, 1], [76, 1], [74, 1], [76, 2], [72, 1], [74, 1], [67, 1], [71, 1], [72, 3],
      ],
      accords: [
        [48, "M", 6], [50, "m", 3], [55, "M", 3], [55, "7", 3], [48, "M", 3], [55, "M", 3], [48, "M", 3],
        [48, "M", 3], [55, "M", 3], [53, "M", 3], [48, "M", 3], [55, "7", 3], [57, "m", 3], [55, "M", 3], [48, "M", 3],
        [53, "M", 3], [55, "M", 3], [50, "m", 3], [55, "M", 3], [57, "m", 3], [50, "m", 3], [48, "M", 3], [55, "7", 3],
        [48, "M", 6], [50, "m", 3], [55, "M", 3], [55, "7", 3], [48, "M", 3], [55, "M", 3], [48, "M", 3],
      ],
    },
  };

  function compiler(m) {
    const ev = []; let t = 0;
    for (const [n, d] of m.melodie) { if (n) ev.push({ t, n: n + (m.octave || 0), d, voix: "mel" }); t += d; }
    let ta = 0;
    for (const [r, type, d] of m.accords || []) {
      if (r) {
        const iv = type === "m" ? [0, 3, 7] : type === "7" ? [0, 4, 7, 10] : [0, 4, 7];
        for (let b = 0; b < d; b++) {
          const tb = ta + b;
          if (m.style === "valse") {
            if (b % 3 === 0) ev.push({ t: tb, n: r, d: 1, voix: "basse" });
            else for (const i of iv.slice(1, 3)) ev.push({ t: tb, n: r + 12 + i, d: 0.5, voix: "accord" });
          } else if (m.style === "marche") {
            if (b % 2 === 0) ev.push({ t: tb, n: b % 4 === 0 ? r : r + 7 - 12 * (r + 7 > 57 ? 1 : 0), d: 1, voix: "basse" });
            else for (const i of iv.slice(1)) ev.push({ t: tb, n: r + 12 + i, d: 0.5, voix: "accord" });
          } else if (m.style === "berceuse") {
            ev.push({ t: tb, n: [r + 12, r + 12 + iv[2], r + 24 + iv[1]][b % 3], d: 2, voix: "harpe" });
          }
        }
        if (m.grelots) for (let b = 0; b < d; b += 0.5) ev.push({ t: ta + b, n: 0, d: 0.5, voix: "grelot", fort: b % 1 === 0 });
      }
      ta += d;
    }
    ev.sort((a, b) => a.t - b.t);
    return { ev, total: Math.max(t, ta) };
  }

  const INSTR = {
    boite(f, t0, d, v, dest) { note(f, Math.max(0.8, d + 0.5), { t0, dest, vol: v }); note(f * 2.005, 0.6, { t0, dest, vol: v * 0.3 }); note(f * 4.01, 0.25, { t0, dest, vol: v * 0.1 }); },
    celesta(f, t0, d, v, dest) { note(f, Math.max(0.7, d + 0.3), { t0, dest, vol: v, type: "triangle" }); note(f * 2, 0.5, { t0, dest, vol: v * 0.3 }); note(f * 4, 0.2, { t0, dest, vol: v * 0.08 }); },
    pizz(f, t0, d, v, dest) { note(f, 0.35, { t0, dest, vol: v, type: "triangle" }); note(f * 2, 0.2, { t0, dest, vol: v * 0.45 }); },
    harpe(f, t0, d, v, dest) { note(f, 1.5, { t0, dest, vol: v, type: "triangle", attaque: 0.004 }); note(f * 2, 0.6, { t0, dest, vol: v * 0.3 }); },
    accordeon(f, t0, d, v, dest) { tenu(f, d * 0.92, { t0, dest, vol: v * 0.55, desaccord: [-5, 9], filtre: ["lowpass", 2300, 0.7], vibrato: 5.2, profondeur: 3 }); },
    accordeonCourt(f, t0, d, v, dest) { tenu(f, 0.26, { t0, dest, vol: v * 0.5, desaccord: [-5, 9], filtre: ["lowpass", 1600, 0.7] }); },
    grelot(f, t0, d, v, dest) { souffle(0.06, { t0, dest, vol: v, freq: 7500, q: 1.5 }); note(hasard(5200, 6100), 0.05, { t0, dest, vol: v * 0.4 }); },
  };

  let morceau = null, busBase = 1;
  function musique(nom, opts = {}) {
    voulu.musique = nom ? { nom, opts } : null;
    if (!ac || coupe) return;
    if (morceau && morceau.nom === nom) return;
    arreterMorceau();
    const m = MORCEAUX[nom]; if (!m) return;
    const c = m.compile || (m.compile = compiler(m));
    const bus = niveau(0.0001); bus.connect(maitre);
    if (reverbe) { const e = niveau(0.18); bus.connect(e); e.connect(reverbe); }
    busBase = 0.9 * (m.vol || 1) * (opts.vol || 1);
    bus.gain.setTargetAtTime(busBase, ac.currentTime, 0.8);
    const temps = 60 / (opts.tempo || m.tempo);
    morceau = { nom, m, bus, ev: c.ev, total: c.total + (m.pause ?? 1), temps, i: 0, debut: ac.currentTime + 0.35 };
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
          if (e.voix === "mel") INSTR[M.m.instr](f, t, d, 0.1, M.bus);
          else if (e.voix === "accord") INSTR[M.m.instrAccord || "pizz"](f, t, d, 0.028, M.bus);
          else if (e.voix === "basse") INSTR.pizz(f, t, d, 0.06, M.bus);
          else if (e.voix === "harpe") INSTR.harpe(f, t, d, 0.03, M.bus);
          else if (e.voix === "grelot") INSTR.grelot(0, t, d, e.fort ? 0.022 : 0.012, M.bus);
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
    if (!ac || coupe || !("speechSynthesis" in window)) return;
    setTimeout(() => {
      try {
        if (coupe || document.hidden) return;
        const voixFr = speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
        if (!voixFr.length) return;                  // pas de voix française : on s'abstient
        const u = new SpeechSynthesisUtterance(texte);
        u.lang = "fr-FR"; u.voice = voixFr.find((v) => /fr-FR/i.test(v.lang)) || voixFr[0];
        u.rate = 0.9; u.pitch = 1.05; u.volume = 0.85;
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
    if (oui) {
      for (const n of Object.keys(ambiances)) {
        const A = ambiances[n]; delete ambiances[n];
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

  window.Son = { jouer, ambiance, regler, musique, annonce, silence, debloquer, couper, estCoupe: () => coupe };
})();
