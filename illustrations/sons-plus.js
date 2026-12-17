// =====================================================================
//  SONS EN PLUS (Claude) — chapitre « République » et « Saint-Michel ».
//  Bruitages Web Audio et rumeur de foule issue des voix du jeu.
//  S'accroche à Son.etendre() (voir la fin de sons.js).
//
//  Bruitages : tchin, glou, hic, ahh, glacon, verse(niveau), glisseVerre, casse, wouh,
//    larsen, micro, ouais(force), slogan(voyelle, force), surdo, caisse, tamborim, agogo,
//    sifflet, corne, petard, fumigene, sirene, gaz, panique, paf, aie, miam, crac,
//    carillonPorte, levier, bipCabine, alarme, freinUrgence, klaxonMetro, check,
//    bouscule, pression(n), explosion, rire
//  Ambiances : batucada {chaleur, tempo}, manif {chaleur}, terrasse, brasserie
//  Musiques  : guinguette (apéro), bistrot (restaurant), chapardage (les frites de Lila)
// =====================================================================
(function () {
  if (!window.Son || !Son.etendre) return;
  Son.etendre((o) => {
    const { note, tenu, souffle, filtre, niveau, hasard, relier, lit, balancer, repeter, sons, FABRIQUES, MORCEAUX } = o;
    const T = () => o.ac.currentTime;
    const choisir = (a) => a[Math.floor(Math.random() * a.length)];

    // ---------------------------------------------------------------
    //  Briques
    // ---------------------------------------------------------------
    // Oscillateur « brut » (scie) adouci par un filtre : cornes, sirènes
    function brut(freq, duree, { t0 = T(), vol = 0.05, dest, pan, coupure = 1800, glisse = 0, vibrato = 0 } = {}) {
      const ac = o.ac, s = ac.createOscillator(), f = filtre("lowpass", coupure, 0.8), g = ac.createGain();
      s.type = "sawtooth"; s.frequency.setValueAtTime(freq, t0);
      if (glisse) s.frequency.linearRampToValueAtTime(freq + glisse, t0 + duree);
      if (vibrato) { const l = ac.createOscillator(), lg = niveau(freq * 0.02); l.frequency.value = vibrato; l.connect(lg); lg.connect(s.frequency); l.start(t0); l.stop(t0 + duree + 0.05); }
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
      g.gain.setValueAtTime(vol, t0 + duree * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
      s.connect(f); f.connect(g); relier(g, { dest, pan }); s.start(t0); s.stop(t0 + duree + 0.05);
    }
    // Une « voix de foule » : beaucoup de gorges un peu fausses, filtrées sur une voyelle
    const VOYELLES = { a: [800, 1250], e: [450, 1900], i: [300, 2300], o: [480, 900], u: [330, 800], an: [650, 1050], ou: [320, 750], é: [420, 2000], è: [600, 1800] };
    function foule(voyelle, duree, vol = 0.1, retard = 0, op = {}) {
      const ac = o.ac, t0 = T() + Math.max(0, retard), [f1, f2] = VOYELLES[voyelle] || VOYELLES.a;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.06, duree * 0.3));
      g.gain.setValueAtTime(vol, t0 + duree * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
      const b1 = filtre("bandpass", f1, 4), b2 = filtre("bandpass", f2, 6), m2 = niveau(0.6);
      b1.connect(g); b2.connect(m2); m2.connect(g);
      const n = op.voix || 7;
      for (let i = 0; i < n; i++) {
        const s = ac.createOscillator(); s.type = "sawtooth";
        const f = hasard(110, 270) * (op.hauteur || 1), d = t0 + hasard(0, 0.05);
        s.frequency.setValueAtTime(f, d); s.frequency.linearRampToValueAtTime(f * (op.glisse || 0.94), t0 + duree);
        s.detune.value = hasard(-35, 35);
        const sg = niveau(1.6 / n); s.connect(sg); sg.connect(b1); sg.connect(b2);
        s.start(d); s.stop(t0 + duree + 0.05);
      }
      souffle(duree, { vol: vol * 0.45, freq: (f1 + f2) / 2, q: 0.8, t0, dest: op.dest, attaque: 0.03 });
      relier(g, { dest: op.dest, echo: op.echo ?? 0.22, pan: op.pan });
    }
    // Percussions de manif (batucada)
    function surdo(t0, vol = 0.4, dest) {
      const ac = o.ac, s = ac.createOscillator(), g = ac.createGain();
      s.type = "sine"; s.frequency.setValueAtTime(96, t0); s.frequency.exponentialRampToValueAtTime(47, t0 + 0.32);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
      s.connect(g); relier(g, { dest }); s.start(t0); s.stop(t0 + 0.65);
      souffle(0.07, { t0, vol: vol * 0.22, freq: 380, type: "lowpass", dest });
    }
    function caisse(t0, vol = 0.1, dest) {
      souffle(0.1, { t0, vol, freq: 2700, q: 0.7, dest, attaque: 0.002 });
      note(195, 0.06, { t0, vol: vol * 0.5, type: "triangle", glisse: -60, dest });
    }
    function tamborim(t0, vol = 0.08, dest) { note(860, 0.06, { t0, vol, type: "triangle", glisse: -220, dest }); souffle(0.03, { t0, vol: vol * 0.5, freq: 5200, q: 1, dest, attaque: 0.002 }); }
    function agogo(t0, haut, vol = 0.06, dest) { const f = haut ? 950 : 712; note(f, 0.22, { t0, vol, dest }); note(f * 2.41, 0.1, { t0, vol: vol * 0.35, dest }); }
    function apito(t0, vol = 0.05, dest, pan) { note(2950, 0.2, { t0, vol, vibrato: 30, dest, pan }); }
    function corne(t0, vol = 0.04, dest, pan) { for (const f of [415, 523]) brut(f, 0.6, { t0, vol: vol / 2, dest, pan, coupure: 2200 }); }
    function petard(t0, vol = 0.12, dest, pan) {
      souffle(0.05, { t0, vol, freq: 1800, q: 0.4, dest, pan, attaque: 0.001 });
      note(70, 0.25, { t0, vol: vol * 0.7, glisse: -30, dest, pan });
    }
    function rire(dest, pan = hasard(-0.7, 0.7), vol = 0.025) {
      const h = hasard(0.9, 1.5);
      for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) foule("a", 0.11, vol, i * 0.15, { voix: 2, hauteur: h, glisse: 0.9, dest, pan, echo: 0.05 });
    }
    // Un vrai claquement de mains : 3 petites rafales de bruit très rapprochées, puis la résonance
    function clap(t0, vol = 0.2, dest, pan) {
      for (let i = 0; i < 3; i++) souffle(0.014, { t0: t0 + i * 0.010, vol: vol * 0.75, freq: 1150 + i * 120, q: 1.2, attaque: 0.001, dest, pan });
      souffle(0.14, { t0: t0 + 0.031, vol, freq: 1300, q: 0.9, attaque: 0.002, dest, pan });
    }
    // Grésillement de radio (talkie du PCC)
    function radio(t0, vol = 0.05) {
      souffle(0.16, { t0, vol, freq: 2400, q: 0.6, attaque: 0.003 });
      note(1050, 0.07, { t0: t0 + 0.02, vol: vol * 0.7, type: "square" });
    }
    function tasse(dest) { const f = hasard(1900, 2700), pan = hasard(-0.7, 0.7); note(f, 0.12, { vol: 0.012, dest, pan }); note(f * 1.48, 0.08, { vol: 0.006, dest, pan, retard: 0.01 }); }
    function sirene(vol = 0.035) {
      for (let i = 0; i < 8; i++) brut(i % 2 ? 580 : 435, 0.44, { t0: T() + i * 0.46, vol: vol * (i < 2 ? 0.6 : 1) * (i > 5 ? 0.7 : 1), coupure: 1600, pan: -0.6 + i * 0.15 });
    }

    // ---------------------------------------------------------------
    //  Bruitages
    // ---------------------------------------------------------------
    Object.assign(sons, {
      tchin: () => { for (const [f, v, d] of [[2480, 0.05, 0.8], [3930, 0.03, 0.6], [6150, 0.016, 0.4]]) note(f, d, { vol: v, echo: 0.15 }); },
      clonk: () => { note(880, 0.14, { vol: 0.06 }); note(1370, 0.09, { vol: 0.025 }); },
      glou: () => { for (let i = 0; i < 3; i++) note(hasard(240, 300), 0.13, { vol: 0.09, glisse: -130, retard: i * 0.2 }); },
      hic: () => { note(380, 0.08, { vol: 0.09, glisse: 420 }); souffle(0.06, { vol: 0.04, freq: 1100 }); },
      ahh: () => { souffle(0.9, { vol: 0.06, freq: 950, vers: 480, q: 0.7, attaque: 0.08 }); note(150, 0.75, { vol: 0.03, type: "triangle", glisse: -35, attaque: 0.12 }); },
      verse: (n = 0) => { souffle(0.1, { vol: 0.045, freq: 520 + n * 1100 + hasard(-60, 60), q: 4 }); if (Math.random() < 0.5) note(480 + n * 700 + hasard(-50, 50), 0.05, { vol: 0.02, glisse: 160 }); },
      glacon: () => { note(hasard(2300, 2900), 0.16, { vol: 0.05 }); note(hasard(1500, 1800), 0.1, { vol: 0.03, retard: 0.05 }); souffle(0.06, { vol: 0.04, freq: 1700 }); },
      glisseVerre: () => souffle(1.1, { vol: 0.05, freq: 2600, vers: 1200, q: 1.3, attaque: 0.05 }),
      casse: () => { for (let i = 0; i < 8; i++) note(hasard(2500, 5400), 0.22, { vol: 0.028, retard: i * 0.022 }); souffle(0.3, { vol: 0.1, freq: 4200, q: 0.6, attaque: 0.002 }); },
      wouh: () => { souffle(0.8, { vol: 0.11, freq: 700, vers: 2300, q: 0.8, attaque: 0.03 }); foule("ou", 0.7, 0.06, 0, { voix: 2, hauteur: 1.2, glisse: 1.5 }); },
      larsen: () => { note(2860, 1.3, { vol: 0.045, attaque: 0.7 }); note(4290, 1.2, { vol: 0.012, attaque: 0.8 }); },
      micro: () => { note(95, 0.08, { vol: 0.16 }); note(95, 0.08, { vol: 0.16, retard: 0.24 }); souffle(0.05, { vol: 0.05, freq: 400, type: "lowpass", retard: 0.24 }); },
      ouais: (force = 0.5) => { foule("é", 0.5 + force * 0.5, 0.04 + 0.1 * force, 0, { voix: 10, glisse: 1.06 }); souffle(0.8 + force, { vol: 0.04 + 0.07 * force, freq: 1300, q: 0.4, attaque: 0.06 }); },
      slogan: (voyelle = "a", force = 0.5) => foule(voyelle, 0.28, 0.05 + 0.09 * force, 0, { voix: 9 }),
      appel: (voyelle = "a") => foule(voyelle, 0.24, 0.1, 0, { voix: 2, hauteur: 0.78, glisse: 0.97, echo: 0.45 }),
      surdo: (v = 0.45) => surdo(T(), v),
      caisse: (v = 0.1) => caisse(T(), v),
      tamborim: (v = 0.08) => tamborim(T(), v),
      agogo: (h = 0) => agogo(T(), h),
      sifflet: () => { apito(T(), 0.06); apito(T() + 0.24, 0.06); },
      corne: () => corne(T(), 0.05),
      petard: () => petard(T(), 0.14, undefined, hasard(-0.5, 0.5)),
      fumigene: () => souffle(2.6, { vol: 0.05, freq: 3200, q: 0.4, attaque: 0.3 }),
      sirene: () => { sirene(.022); window.Son.regler("manif", { charge: true }); },
      gaz: () => { note(320, 0.06, { vol: 0.1 }); souffle(1.8, { vol: 0.06, freq: 2600, vers: 900, q: 0.5, attaque: 0.05, retard: 0.06 }); },
      panique: () => { for (let i = 0; i < 3; i++) foule(choisir(["a", "o"]), hasard(0.3, 0.6), 0.014, i * 0.16, { voix: 4, hauteur: 1.2, glisse: 1.12, pan: hasard(-0.8, 0.8) }); },
      paf: () => { clap(T(), 0.34); note(170, 0.09, { vol: 0.12, glisse: -70 }); },
      clap: (v = 0.22) => clap(T(), v, undefined, hasard(-0.3, 0.3)),
      radio: () => radio(T()),
      radioFin: () => { souffle(0.09, { vol: 0.04, freq: 2600, q: 0.6, attaque: 0.003 }); note(820, 0.06, { vol: 0.03, type: "square", retard: 0.03 }); },
      tic: (fort = false) => note(fort ? 1760 : 1320, 0.05, { vol: fort ? 0.08 : 0.05 }),
      applaudir: (force = 0.6) => { const n = Math.round(6 + force * 18); for (let i = 0; i < n; i++) clap(T() + hasard(0, 1.4), hasard(0.04, 0.09) * (0.6 + force), undefined, hasard(-0.9, 0.9)); },
      aie: () => foule("a", 0.25, 0.05, 0, { voix: 2, hauteur: 1.7, glisse: 0.7, echo: 0.05 }),
      miam: () => { for (let i = 0; i < 4; i++) souffle(0.05, { vol: 0.06, freq: hasard(1500, 3000), q: 1.5, retard: i * 0.09, attaque: 0.003 }); },
      crac: () => { souffle(0.05, { vol: 0.2, freq: 2300, q: 0.8, attaque: 0.002 }); note(820, 0.05, { vol: 0.05 }); },
      carillonPorte: () => { note(1568, 1, { vol: 0.045, echo: 0.2 }); note(1976, 1, { vol: 0.04, retard: 0.15, echo: 0.2 }); },
      levier: () => { note(240, 0.05, { vol: 0.06 }); souffle(0.04, { vol: 0.04, freq: 1300, attaque: 0.002 }); },
      bipCabine: () => { note(1320, 0.11, { vol: 0.045 }); note(1320, 0.11, { vol: 0.045, retard: 0.17 }); },
      alarme: () => { for (let i = 0; i < 4; i++) note(880, 0.14, { vol: 0.06, retard: i * 0.24, type: "triangle" }); },
      freinUrgence: () => souffle(1.7, { vol: 0.11, freq: 3300, vers: 1300, q: 2, attaque: 0.02 }),
      klaxonMetro: () => tenu(330, 0.6, { vol: 0.05, desaccord: [0, 9] }),
      check: () => { clap(T(), 0.3); note(330, 0.06, { vol: 0.05 }); },
      bouscule: () => { note(120, 0.1, { vol: 0.09 }); souffle(0.1, { vol: 0.05, freq: 600 }); },
      pression: (n = 0) => note(260 + n * 9, 0.07, { vol: 0.045, type: "triangle" }),
      explosion: () => { petard(T(), 0.2); souffle(1.6, { vol: 0.12, freq: 600, vers: 180, type: "lowpass", attaque: 0.01 }); for (let i = 0; i < 5; i++) petard(T() + 0.25 + i * hasard(0.08, 0.2), 0.08, undefined, hasard(-0.8, 0.8)); },
      rire: () => rire(undefined, hasard(-0.3, 0.3), 0.05),
    });

    // ---------------------------------------------------------------
    //  Ambiances
    // ---------------------------------------------------------------
    // Batucada de manif. chaleur 0 → 1 ajoute des instruments (surdo, caisse, agogo,
    // tamborim, sifflets, cris). Les pas sont programmés un peu à l'avance.
    FABRIQUES.batucada = (g, A) => {
      let chaleur = A.params?.chaleur ?? 0.3, tempo = A.params?.tempo ?? 112, pas = 0, prochain = 0;
      const tic = () => {
        if (!A.actif) return;
        if (o.ac.state === "running") {
          const dur = 60 / tempo / 4;
          if (prochain < T() - 0.2) prochain = T() + 0.05;
          while (prochain < T() + 0.25) {
            const s = pas % 16, mesure = Math.floor(pas / 16), t0 = prochain, c = chaleur;
            if (s === 4 || s === 12) surdo(t0, 0.3 + 0.18 * c, g);
            else if (s === 0 || s === 8 || (c > 0.6 && s === 14)) surdo(t0, 0.12 + 0.07 * c, g);
            if (c > 0.2) caisse(t0, ([0, 3, 6, 8, 11, 14].includes(s) ? 0.085 : 0.03) * (0.6 + c), g);
            if (c > 0.4 && [0, 2, 5, 8, 10, 13].includes(s)) agogo(t0, s % 5 === 0, 0.025 + 0.03 * c, g);
            if (c > 0.55 && [0, 3, 6, 10, 12, 14].includes(s)) tamborim(t0, 0.04 + 0.05 * c, g);
            if (c > 0.72 && s === 0 && mesure % 4 === 0) { apito(t0, 0.045, g); apito(t0 + dur * 2, 0.045, g); }
            if (c > 0.85 && s === 12 && mesure % 2 === 1) foule("é", 0.3, 0.08, t0 - T(), { dest: g });
            pas++; prochain += dur;
          }
        }
        A.minuteurs[0] = setTimeout(tic, 60);
      };
      A.minuteurs.push(setTimeout(tic, 20));
      return { regler: (p = {}) => { if (p.chaleur != null) chaleur = p.chaleur; if (p.tempo) tempo = p.tempo; } };
    };
    // La foule de la manif (au loin ou tout autour) : rumeur, sifflets, cornes, pétards, chants
    FABRIQUES.manif = (g, A) => {
      let chaleur = A.params?.chaleur ?? 0.4;
      let charge = A.params?.charge ? T() : null;
      const rue = filtre("lowpass", 930, .55);
      rue.connect(g);
      repeter(A, .17, .39, () => {
        if (charge === null) window.Voix?.murmure(rue, .065 + .065*chaleur);
      });
      // Courses en sens opposés, avec un impact sourd puis le frottement de la semelle.
      for (const cote of [-1, 1]) repeter(A, .19, .29, () => {
        if (charge === null) return;
        const dt = T()-charge;
        if (dt < .55 || dt > 7.3) return;
        const pan = cote * (.85 - .24*dt);
        const vol = hasard(.035,.075)*Math.min(1,dt/2,(7.3-dt)/2);
        note(hasard(108,158), .1, {dest:g, pan, vol, glisse:-55, type:"triangle"});
        souffle(.12, {dest:g, pan, vol:vol*.85, freq:hasard(650,1250), vers:320, retard:.015});
      });
      const fond = lit(A, g, "bandpass", 520, 0.6, 0.05);
      balancer(A, fond.n.gain, 0.17, 0.012);
      const aigu = lit(A, g, "bandpass", 1600, 0.9, 0.01);
      repeter(A, 0.7, 2.4, () => { if (charge === null && Math.random() < 0.3 + chaleur * 0.6) apito(T() + hasard(0, 0.2), 0.01 + 0.018 * chaleur, g, hasard(-0.8, 0.8)); });
      repeter(A, 3, 8, () => charge === null && corne(T(), 0.012 + 0.025 * chaleur, g, hasard(-0.7, 0.7)));
      repeter(A, 1.6, 5, () => { if (chaleur > 0.45) petard(T(), 0.03 + 0.07 * chaleur, g, hasard(-0.8, 0.8)); });
      const regler = (p = {}) => {
        if (p.charge) charge = T();
        if (p.chaleur == null) return; chaleur = p.chaleur; const t = T();
        fond.n.gain.setTargetAtTime(0.03 + 0.06 * chaleur, t, 0.4); aigu.n.gain.setTargetAtTime(0.005 + 0.018 * chaleur, t, 0.4);
      };
      regler({ chaleur });
      return { regler };
    };
    // Terrasse de café : conversations, tasses, percolateur, rires, la manif au loin
    FABRIQUES.terrasse = (g, A) => {
      const f = lit(A, g, "bandpass", 470, 0.5, 0.032); balancer(A, f.n.gain, 0.21, 0.01);
      lit(A, g, "bandpass", 1500, 0.7, 0.005);
      repeter(A, 0.5, 2.2, () => tasse(g));
      repeter(A, 10, 20, () => souffle(2.2, { vol: 0.018, freq: 3300, q: 0.6, attaque: 0.4, dest: g }));
      repeter(A, 4, 9, () => rire(g));
      repeter(A, 3, 7, () => foule("ou", 0.8, 0.012, 0, { dest: g, pan: -0.7, voix: 5 }));
      repeter(A, 4, 9, () => apito(T(), 0.006, g, -0.8));
    };
    // Brasserie : couverts, verres, conversations feutrées, un bouchon de temps en temps
    FABRIQUES.brasserie = (g, A) => {
      const f = lit(A, g, "bandpass", 430, 0.5, 0.028); balancer(A, f.n.gain, 0.19, 0.008);
      repeter(A, 0.4, 1.6, () => { const fr = hasard(2600, 3800), pan = hasard(-0.7, 0.7); note(fr, 0.07, { vol: 0.009, dest: g, pan }); if (Math.random() < 0.5) note(fr * 1.1, 0.06, { vol: 0.006, dest: g, pan, retard: 0.08 }); });
      repeter(A, 1, 3, () => tasse(g));
      repeter(A, 6, 13, () => rire(g, hasard(-0.7, 0.7), 0.018));
      repeter(A, 18, 35, () => { note(520, 0.06, { vol: 0.03, glisse: 300, dest: g }); souffle(0.08, { vol: 0.03, freq: 1600, dest: g }); });
    };

    // Sons programmés à une heure précise (jeu de rythme de l'estrade) : t0 = heure du son
    const ok = () => o.ac && o.ac.state === "running" && !(window.Son && Son.estCoupe());
    window.SonRythme = {
      surdo: (t0, v = 0.4) => { if (ok()) surdo(t0, v); },
      caisse: (t0, v = 0.1) => { if (ok()) caisse(t0, v); },
      tamborim: (t0, v = 0.08) => { if (ok()) tamborim(t0, v); },
      agogo: (t0, haut = false, v = 0.06) => { if (ok()) agogo(t0, haut, v); },
      sifflet: (t0, v = 0.05) => { if (ok()) apito(t0, v); },
      clap: (t0, v = 0.2, pan = 0) => { if (ok()) clap(t0, v, undefined, pan); },
      tic: (t0, fort = false) => { if (ok()) note(fort ? 1760 : 1320, 0.05, { t0, vol: fort ? 0.09 : 0.06 }); },
      foule: (t0, voyelle = "é", vol = 0.08) => { if (ok()) foule(voyelle, 0.3, vol, Math.max(0, t0 - T())); },
    };

    // ---------------------------------------------------------------
    //  Musiques (même format que les morceaux de sons.js :
    //  [basse, accord de 4 notes, [[temps, note, durée], …]] par mesure de 4 temps)
    // ---------------------------------------------------------------
    // Apéro en terrasse : petite valse-musette pressée, version 4 temps (original)
    MORCEAUX.guinguette = { tempo: 118, rythme: 1, mesures: [
      [41, [53, 57, 60, 64], [[0, 72, 0.5], [0.5, 69, 0.5], [1, 72, 0.5], [1.5, 77, 1], [2.5, 76, 0.5], [3, 74, 0.5], [3.5, 72, 0.5]]],
      [38, [53, 57, 60, 62], [[0, 74, 1], [1, 72, 0.5], [1.5, 69, 0.5], [2, 70, 1], [3, 69, 1]]],
      [43, [53, 55, 58, 62], [[0, 67, 0.5], [0.5, 70, 0.5], [1, 74, 1], [2, 72, 0.5], [2.5, 70, 0.5], [3, 69, 1]]],
      [36, [52, 55, 58, 62], [[0, 67, 1.5], [1.5, 64, 0.5], [2, 67, 0.5], [2.5, 70, 0.5], [3, 72, 1]]],
      [41, [53, 57, 60, 64], [[0, 77, 0.5], [0.5, 76, 0.5], [1, 77, 0.5], [1.5, 81, 1], [2.5, 79, 0.5], [3, 77, 1]]],
      [46, [53, 58, 62, 65], [[0, 74, 1], [1, 77, 0.5], [1.5, 74, 0.5], [2, 70, 1.5], [3.5, 72, 0.5]]],
      [36, [52, 55, 58, 64], [[0, 72, 0.5], [0.5, 74, 0.5], [1, 76, 0.5], [1.5, 77, 0.5], [2, 79, 1], [3, 76, 1]]],
      [41, [53, 57, 60, 65], [[0, 77, 2]]],
    ] };
    // Restaurant : swing feutré de brasserie (original)
    MORCEAUX.bistrot = { tempo: 92, rythme: 0.8, mesures: [
      [43, [53, 58, 62, 65], [[0.5, 70, 0.5], [1, 74, 1], [2.5, 72, 0.5], [3, 70, 1]]],
      [36, [52, 55, 58, 64], [[0, 69, 1.5], [2, 67, 0.5], [2.5, 69, 0.5], [3, 70, 1]]],
      [41, [52, 57, 60, 64], [[0, 72, 2], [2.5, 69, 0.5], [3, 72, 1]]],
      [38, [54, 57, 60, 62], [[0, 74, 1], [1, 72, 0.5], [1.5, 70, 0.5], [2, 69, 2]]],
      [43, [53, 58, 62, 65], [[0, 67, 0.5], [0.5, 70, 0.5], [1, 74, 0.5], [1.5, 77, 1], [3, 74, 1]]],
      [39, [55, 58, 62, 63], [[0, 75, 1.5], [2, 74, 0.5], [2.5, 72, 0.5], [3, 70, 1]]],
      [45, [55, 57, 60, 63], [[0, 72, 1], [1, 69, 1], [2, 66, 1], [3, 69, 1]]],
      [38, [54, 57, 60, 62], [[0, 66, 1], [1, 69, 1], [2, 74, 2]]],
    ] };
    // Les frites de Lila : petite marche sur la pointe des pieds, notes piquées (original)
    MORCEAUX.chapardage = { tempo: 116, rythme: 1, mesures: [
      [33, [57, 60, 64, 69], [[0, 69, 0.25], [0.5, 72, 0.25], [1, 71, 0.25], [1.5, 69, 0.25], [2, 68, 0.5], [3, 64, 0.5]]],
      [40, [56, 59, 62, 64], [[0, 64, 0.25], [0.5, 68, 0.25], [1, 71, 0.25], [1.5, 74, 0.25], [2, 72, 0.5], [3, 71, 0.5]]],
      [33, [57, 60, 64, 69], [[0, 69, 0.25], [0.5, 72, 0.25], [1, 76, 0.25], [1.5, 75, 0.25], [2, 76, 0.25], [2.5, 72, 0.25], [3, 69, 0.5]]],
      [38, [53, 57, 62, 65], [[0, 74, 0.25], [0.5, 72, 0.25], [1, 71, 0.25], [1.5, 69, 0.25], [2, 68, 0.75], [3, 71, 0.5]]],
      [33, [57, 60, 64, 69], [[0, 76, 0.25], [0.5, 74, 0.25], [1, 72, 0.25], [1.5, 71, 0.25], [2, 69, 0.5], [3, 72, 0.5]]],
      [41, [53, 57, 60, 65], [[0, 72, 0.25], [0.5, 74, 0.25], [1, 76, 0.5], [2, 77, 0.25], [2.5, 76, 0.25], [3, 74, 0.5]]],
      [40, [56, 59, 62, 64], [[0, 71, 0.25], [0.5, 68, 0.25], [1, 64, 0.25], [1.5, 68, 0.25], [2, 71, 0.25], [2.5, 74, 0.25], [3, 76, 0.5]]],
      [33, [57, 60, 64, 69], [[0, 69, 0.5], [2, 57, 0.25], [2.5, 57, 0.25]]],
    ] };
  });
})();
