(function (global) {
  const SHARP_NAMES = ["Do", "Do#", "Ré", "Ré#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

  const CIRCLE_OF_FIFTHS = [
    { pc: 0, name: "Do" }, { pc: 7, name: "Sol" }, { pc: 2, name: "Ré" },
    { pc: 9, name: "La" }, { pc: 4, name: "Mi" }, { pc: 11, name: "Si" },
    { pc: 6, name: "Fa#" }, { pc: 1, name: "Ré♭" }, { pc: 8, name: "La♭" },
    { pc: 3, name: "Mi♭" }, { pc: 10, name: "Si♭" }, { pc: 5, name: "Fa" }
  ];

  const SIMPLE_KEYS = [0, 7, 2, 9, 4, 5];

  const INTERVALS = [
    { semis: 1, label: "demi-ton" },
    { semis: 2, label: "ton (seconde majeure)" },
    { semis: 3, label: "tierce mineure" },
    { semis: 4, label: "tierce majeure" },
    { semis: 5, label: "quarte juste" },
    { semis: 7, label: "quinte juste" },
    { semis: 9, label: "sixte majeure" },
    { semis: 10, label: "septième mineure" },
    { semis: 11, label: "septième majeure" },
    { semis: 12, label: "octave" }
  ];

  const TRIAD_SUFFIX = { "": "", "m": " m", "dim": " dim" };
  const TRIAD_SEMIS = { "": [0, 4, 7], "m": [0, 3, 7], "dim": [0, 3, 6] };
  const SEVENTH_SUFFIX = { "7": "7", "maj7": " maj7", "m7": " m7", "m7b5": " m7b5" };
  const SEVENTH_SEMIS = { "7": [0, 4, 7, 10], "maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "m7b5": [0, 3, 6, 10] };

  const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
  const DEGREES = [
    { numeral: "I", quality: "", seventh: "maj7" },
    { numeral: "ii", quality: "m", seventh: "m7" },
    { numeral: "iii", quality: "m", seventh: "m7" },
    { numeral: "IV", quality: "", seventh: "maj7" },
    { numeral: "V", quality: "", seventh: "7" },
    { numeral: "vi", quality: "m", seventh: "m7" },
    { numeral: "vii°", quality: "dim", seventh: "m7b5" }
  ];
  const ORDINALS = ["1er", "2e", "3e", "4e", "5e", "6e", "7e"];
  const TONE_LABELS = ["fondamentale", "tierce", "quinte", "septième"];

  const TUNINGS = [
    { id: "standard", label: "Standard — Mi La Ré Sol Si Mi", strings: [4, 11, 7, 2, 9, 4] },
    { id: "dropd", label: "Drop D — Ré La Ré Sol Si Mi", strings: [4, 11, 7, 2, 9, 2] },
    { id: "dadgad", label: "DADGAD — Ré La Ré Sol La Ré", strings: [2, 9, 2, 7, 9, 2] },
    { id: "openg", label: "Open G — Ré Sol Ré Sol Si Ré", strings: [2, 7, 2, 7, 11, 2] },
    { id: "eb", label: "Demi-ton bas — Mi♭ La♭ Ré♭ Sol♭ Si♭ Mi♭", strings: [3, 10, 6, 1, 8, 3] }
  ];

  function noteName(pc) {
    return SHARP_NAMES[((pc % 12) + 12) % 12];
  }

  function majorScale(rootPc) {
    return MAJOR_STEPS.map(s => (rootPc + s) % 12);
  }

  function triadName(rootPc, quality) {
    return noteName(rootPc) + TRIAD_SUFFIX[quality];
  }

  function seventhName(rootPc, id) {
    return noteName(rootPc) + SEVENTH_SUFFIX[id];
  }

  function harmonizeMajor(rootPc) {
    return DEGREES.map((d, i) => {
      const root = (rootPc + MAJOR_STEPS[i]) % 12;
      return {
        numeral: d.numeral,
        ordinal: ORDINALS[i],
        rootPc: root,
        triadQuality: d.quality,
        triadName: triadName(root, d.quality),
        triadSemis: TRIAD_SEMIS[d.quality],
        seventhName: seventhName(root, d.seventh),
        seventhSemis: SEVENTH_SEMIS[d.seventh]
      };
    });
  }

  function randInt(n) {
    return Math.floor(Math.random() * n);
  }

  function pick(arr) {
    return arr[randInt(arr.length)];
  }

  function positionsOfPc(tuning, pc, maxFret, stringIdx) {
    const out = [];
    const target = ((pc % 12) + 12) % 12;
    for (let s = 0; s < tuning.strings.length; s++) {
      if (stringIdx !== undefined && stringIdx !== null && s !== stringIdx) continue;
      for (let f = 0; f <= maxFret; f++) {
        if ((tuning.strings[s] + f) % 12 === target) out.push({ string: s, fret: f });
      }
    }
    return out;
  }

  const api = {
    SHARP_NAMES, CIRCLE_OF_FIFTHS, SIMPLE_KEYS, INTERVALS,
    TRIAD_SUFFIX, TRIAD_SEMIS, SEVENTH_SUFFIX, SEVENTH_SEMIS,
    MAJOR_STEPS, DEGREES, ORDINALS, TONE_LABELS, TUNINGS,
    noteName, majorScale, triadName, seventhName, harmonizeMajor,
    randInt, pick, positionsOfPc
  };

  global.Theory = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
