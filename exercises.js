(function (global) {
  const T = global.Theory;

  const LEVELS = [
    { label: "Débutant (frettes 0 à 5)", maxFret: 5 },
    { label: "Intermédiaire (frettes 0 à 9)", maxFret: 9 },
    { label: "Avancé (frettes 0 à 12)", maxFret: 12 }
  ];

  const THEMES = [
    { id: "aleatoire", label: "Aléatoire" },
    { id: "notes", label: "Notes & manche" },
    { id: "intervalles", label: "Intervalles" },
    { id: "cycle", label: "Cycle des quintes" },
    { id: "harmonisation", label: "Harmonisation" }
  ];

  function stringLabel(tuning, s) {
    return `corde ${s + 1} (à vide : ${T.noteName(tuning.strings[s])})`;
  }

  function genNoteOnString(ctx) {
    const { tuning, maxFret } = ctx;
    const s = T.randInt(6);
    const pcs = [];
    for (let f = 0; f <= maxFret; f++) {
      const pc = (tuning.strings[s] + f) % 12;
      if (!pcs.includes(pc)) pcs.push(pc);
    }
    const pc = T.pick(pcs);
    const targets = T.positionsOfPc(tuning, pc, maxFret, s);
    const name = T.noteName(pc);
    return {
      theme: "notes",
      mode: "single",
      question: `Clique la note <b>${name}</b> sur la ${stringLabel(tuning, s)}.`,
      targets,
      explain: `${name} se trouve en case ${targets.map(t => t.fret).join(" et ")} de cette corde.`
    };
  }

  function genScaleOnString(ctx) {
    const { tuning, maxFret } = ctx;
    const key = T.randInt(12);
    const scale = T.majorScale(key);
    const s = T.randInt(6);
    const targets = [];
    for (let f = 0; f <= maxFret; f++) {
      if (scale.includes((tuning.strings[s] + f) % 12)) targets.push({ string: s, fret: f });
    }
    if (targets.length < 4 || targets.length > 8) return null;
    return {
      theme: "notes",
      mode: "multi",
      question: `Clique toutes les notes de la gamme de <b>${T.noteName(key)} majeur</b> sur la ${stringLabel(tuning, s)}.`,
      targets,
      explain: `Notes de ${T.noteName(key)} majeur : ${scale.map(T.noteName).join(" – ")}.`
    };
  }

  function genIntervalSameString(ctx) {
    const { level, tuning, maxFret } = ctx;
    const pool = T.INTERVALS.filter(i => i.semis <= (level === 0 ? 5 : maxFret));
    const iv = T.pick(pool);
    if (iv.semis > maxFret) return null;
    const maxStart = maxFret - iv.semis;
    if (maxStart < 0) return null;
    const s = T.randInt(6);
    const f = T.randInt(maxStart + 1);
    const startPc = (tuning.strings[s] + f) % 12;
    const name = T.noteName(startPc);
    return {
      theme: "intervalles",
      mode: "single",
      marker: { string: s, fret: f, label: name },
      question: `Sur la ${stringLabel(tuning, s)}, la note <b>${name}</b> est marquée en bleu. Clique la note située une <b>${iv.label}</b> au-dessus (vers les aigus).`,
      targets: [{ string: s, fret: f + iv.semis }],
      explain: `${name} + ${iv.label} (${iv.semis} demi-tons) = ${T.noteName(startPc + iv.semis)}.`
    };
  }

  function genIntervalAnywhere(ctx) {
    const { level, tuning, maxFret } = ctx;
    if (level === 0) return null;
    const pool = T.INTERVALS.filter(i => i.semis <= maxFret);
    const iv = T.pick(pool);
    const pc = T.randInt(12);
    const markerPositions = T.positionsOfPc(tuning, pc, maxFret);
    const targets = T.positionsOfPc(tuning, pc + iv.semis, maxFret);
    if (!markerPositions.length || !targets.length) return null;
    const m = T.pick(markerPositions);
    const name = T.noteName(pc);
    return {
      theme: "intervalles",
      mode: "single",
      marker: { string: m.string, fret: m.fret, label: name },
      question: `La note <b>${name}</b> est marquée en bleu. Clique une note située une <b>${iv.label}</b> au-dessus, n'importe où sur le manche.`,
      targets,
      explain: `${name} + ${iv.label} (${iv.semis} demi-tons) = ${T.noteName(pc + iv.semis)}.`
    };
  }

  function genCircle(ctx) {
    const { level, tuning, maxFret } = ctx;
    const keyPc = level === 0 ? T.pick(T.SIMPLE_KEYS) : T.randInt(12);
    const backwards = level >= 1 && T.randInt(2) === 0;
    const targetPc = backwards ? (keyPc + 5) % 12 : (keyPc + 7) % 12;
    const keyName = T.noteName(keyPc);
    const targetName = T.noteName(targetPc);
    return {
      theme: "cycle",
      mode: "single",
      question: backwards
        ? `Cycle des quintes : nous sommes sur la tonalité de <b>${keyName}</b>. Clique la note de la tonalité <b>précédente</b> (sa quarte juste).`
        : `Cycle des quintes : nous sommes sur la tonalité de <b>${keyName}</b>. Clique la note de la tonalité <b>suivante</b> (sa quinte juste).`,
      targets: T.positionsOfPc(tuning, targetPc, maxFret),
      explain: backwards
        ? `Dans le cycle des quintes, on recule d'une quarte juste : la tonalité précédente de ${keyName} est ${targetName}.`
        : `Dans le cycle des quintes, on avance d'une quinte juste : la tonalité suivant ${keyName} est ${targetName}.`
    };
  }

  function genRelativeMinor(ctx) {
    const { level, tuning, maxFret } = ctx;
    if (level === 0) return null;
    const keyPc = T.randInt(12);
    const rel = (keyPc + 9) % 12;
    return {
      theme: "cycle",
      mode: "single",
      question: `Clique la tonique de la <b>relative mineure</b> de <b>${T.noteName(keyPc)} majeur</b>.`,
      targets: T.positionsOfPc(tuning, rel, maxFret),
      explain: `La relative mineure de ${T.noteName(keyPc)} majeur est ${T.noteName(rel)} mineur (même armure, une tierce mineure en dessous).`
    };
  }

  function genDegreeRoot(ctx) {
    const { level, tuning, maxFret } = ctx;
    const keyPc = level === 0 ? T.pick(T.SIMPLE_KEYS) : T.randInt(12);
    const deg = T.randInt(7);
    const h = T.harmonizeMajor(keyPc)[deg];
    const reveal = level === 0 ? ` (${h.triadName})` : "";
    return {
      theme: "harmonisation",
      mode: "single",
      question: `Harmonisation : dans la tonalité de <b>${T.noteName(keyPc)} majeur</b>, clique la fondamentale de l'accord du <b>${h.ordinal} degré</b>${reveal}.`,
      targets: T.positionsOfPc(tuning, h.rootPc, maxFret),
      explain: `Le ${h.ordinal} degré de ${T.noteName(keyPc)} majeur est ${h.triadName} / ${h.seventhName}, de tonique ${T.noteName(h.rootPc)}.`
    };
  }

  const TRIAD_FULL = { "": "majeur", "m": "mineur", "dim": "diminué" };

  function triadFullName(rootPc, q) {
    return T.noteName(rootPc) + " " + TRIAD_FULL[q];
  }

  function genTriadTone(ctx) {
    const { level, tuning, maxFret } = ctx;
    const qualities = level === 0 ? ["", "m"] : ["", "m", "dim"];
    const q = T.pick(qualities);
    const rootPc = T.randInt(12);
    const toneIdx = level === 0 ? 1 : T.pick([1, 2]);
    const semis = T.TRIAD_SEMIS[q][toneIdx];
    const name = triadFullName(rootPc, q);
    const tones = T.TRIAD_SEMIS[q].map(x => T.noteName(rootPc + x));
    return {
      theme: "harmonisation",
      mode: "single",
      question: `Clique la <b>${T.TONE_LABELS[toneIdx]}</b> de l'accord de <b>${name}</b>.`,
      targets: T.positionsOfPc(tuning, rootPc + semis, maxFret),
      explain: `${name} = ${tones.join(" – ")} ; sa ${T.TONE_LABELS[toneIdx]} est ${T.noteName(rootPc + semis)}.`
    };
  }

  function genSeventhTone(ctx) {
    const { level, tuning, maxFret } = ctx;
    if (level < 2) return null;
    const id = T.pick(["7", "maj7", "m7"]);
    const rootPc = T.randInt(12);
    const toneIdx = T.pick([1, 2, 3]);
    const semis = T.SEVENTH_SEMIS[id][toneIdx];
    const name = T.seventhName(rootPc, id);
    const tones = T.SEVENTH_SEMIS[id].map(x => T.noteName(rootPc + x));
    return {
      theme: "harmonisation",
      mode: "single",
      question: `Clique la <b>${T.TONE_LABELS[toneIdx]}</b> de l'accord de <b>${name}</b>.`,
      targets: T.positionsOfPc(tuning, rootPc + semis, maxFret),
      explain: `${name} = ${tones.join(" – ")} ; sa ${T.TONE_LABELS[toneIdx]} est ${T.noteName(rootPc + semis)}.`
    };
  }

  function genDegreeSeventh(ctx) {
    const { level, tuning, maxFret } = ctx;
    if (level < 2) return null;
    const keyPc = T.randInt(12);
    const deg = T.randInt(7);
    const h = T.harmonizeMajor(keyPc)[deg];
    const toneIdx = T.pick([1, 3]);
    const semis = h.seventhSemis[toneIdx];
    return {
      theme: "harmonisation",
      mode: "single",
      question: `Dans la tonalité de <b>${T.noteName(keyPc)} majeur</b>, l'accord du <b>${h.ordinal} degré</b> est <b>${h.seventhName}</b>. Clique sa <b>${T.TONE_LABELS[toneIdx]}</b>.`,
      targets: T.positionsOfPc(tuning, h.rootPc + semis, maxFret),
      explain: `${h.seventhName} = ${h.seventhSemis.map(x => T.noteName(h.rootPc + x)).join(" – ")} ; sa ${T.TONE_LABELS[toneIdx]} est ${T.noteName(h.rootPc + semis)}.`
    };
  }

  function genChordOnString(ctx) {
    const { level, tuning, maxFret } = ctx;
    if (level === 0) return null;
    const keyPc = T.randInt(12);
    const deg = T.randInt(7);
    const h = T.harmonizeMajor(keyPc)[deg];
    const s = T.randInt(6);
    const pcs = h.triadSemis.map(x => (h.rootPc + x) % 12);
    const targets = [];
    for (let f = 0; f <= maxFret; f++) {
      if (pcs.includes((tuning.strings[s] + f) % 12)) targets.push({ string: s, fret: f });
    }
    if (targets.length < 3 || targets.length > 6) return null;
    return {
      theme: "harmonisation",
      mode: "multi",
      question: `Dans la tonalité de <b>${T.noteName(keyPc)} majeur</b>, l'accord du <b>${h.ordinal} degré</b> est <b>${h.triadName}</b>. Clique ses 3 notes sur la ${stringLabel(tuning, s)}.`,
      targets,
      explain: `${h.triadName} = ${pcs.map(T.noteName).join(" – ")}.`
    };
  }

  const GENERATORS = [
    { theme: "notes", fn: genNoteOnString },
    { theme: "notes", minLevel: 1, fn: genScaleOnString },
    { theme: "intervalles", fn: genIntervalSameString },
    { theme: "intervalles", minLevel: 1, fn: genIntervalAnywhere },
    { theme: "cycle", fn: genCircle },
    { theme: "cycle", minLevel: 1, fn: genRelativeMinor },
    { theme: "harmonisation", fn: genDegreeRoot },
    { theme: "harmonisation", fn: genTriadTone },
    { theme: "harmonisation", minLevel: 1, fn: genChordOnString },
    { theme: "harmonisation", minLevel: 2, fn: genSeventhTone },
    { theme: "harmonisation", minLevel: 2, fn: genDegreeSeventh }
  ];

  function generate(themeId, level, tuning) {
    const maxFret = LEVELS[level].maxFret;
    const ctx = { level, maxFret, tuning };
    const pool = GENERATORS.filter(g =>
      (themeId === "aleatoire" || g.theme === themeId) &&
      (g.minLevel === undefined || level >= g.minLevel)
    );
    for (let i = 0; i < 80; i++) {
      const ex = T.pick(pool).fn(ctx);
      if (ex && ex.targets && ex.targets.length) return ex;
    }
    return genNoteOnString(ctx);
  }

  const api = { LEVELS, THEMES, GENERATORS, generate, stringLabel };
  global.Exercises = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
