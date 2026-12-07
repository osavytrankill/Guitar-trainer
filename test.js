const assert = require("assert");
const T = require("./theory.js");
const EX = require("./exercises.js");

assert.strictEqual(T.noteName(0), "Do");
assert.strictEqual(T.noteName(7), "Sol");
assert.strictEqual(T.noteName(11), "Si");
assert.strictEqual(T.noteName(13), "Do#");

assert.deepStrictEqual(T.majorScale(0), [0, 2, 4, 5, 7, 9, 11]);
assert.deepStrictEqual(T.majorScale(7).map(T.noteName), ["Sol", "La", "Si", "Do", "Ré", "Mi", "Fa#"]);

const doHarmonization = T.harmonizeMajor(0);
assert.deepStrictEqual(doHarmonization.map(h => h.triadName),
  ["Do", "Ré m", "Mi m", "Fa", "Sol", "La m", "Si dim"]);
assert.deepStrictEqual(doHarmonization.map(h => h.seventhName),
  ["Do maj7", "Ré m7", "Mi m7", "Fa maj7", "Sol7", "La m7", "Si m7b5"]);
assert.strictEqual(doHarmonization[4].seventhSemis[3], 10);

const solCircle = T.CIRCLE_OF_FIFTHS.find(k => k.pc === 7);
const nextPc = T.CIRCLE_OF_FIFTHS[(T.CIRCLE_OF_FIFTHS.indexOf(solCircle) + 1) % 12];
assert.strictEqual(nextPc.name, "Ré");

const ALL_THEMES = ["aleatoire", "notes", "intervalles", "cycle", "harmonisation"];
let generated = 0;
const seenModes = new Set();
const seenThemes = new Set();

for (const level of [0, 1, 2]) {
  const maxFret = EX.LEVELS[level].maxFret;
  for (const theme of ALL_THEMES) {
    for (const tuning of T.TUNINGS) {
      for (let i = 0; i < 40; i++) {
        const ex = EX.generate(theme, level, tuning);
        assert.ok(ex, "exercise must be generated");
        assert.ok(typeof ex.question === "string" && ex.question.length > 0, "question non vide");
        assert.ok(typeof ex.explain === "string" && ex.explain.length > 0, "explain non vide");
        assert.ok(["single", "multi"].includes(ex.mode), "mode valide");
        assert.ok(Array.isArray(ex.targets) && ex.targets.length > 0, "targets non vide");
        for (const t of ex.targets) {
          assert.ok(t.string >= 0 && t.string <= 5, "string dans [0;5]");
          assert.ok(t.fret >= 0 && t.fret <= maxFret, "fret <= maxFret du niveau");
        }
        if (ex.marker) {
          assert.ok(ex.marker.string >= 0 && ex.marker.string <= 5, "marker string valide");
          assert.ok(ex.marker.fret >= 0 && ex.marker.fret <= maxFret, "marker fret valide");
        }
        if (ex.mode === "multi") {
          assert.ok(ex.targets.length >= 2, "multi: au moins 2 cibles");
          const keys = ex.targets.map(t => t.string + ":" + t.fret);
          assert.strictEqual(new Set(keys).size, keys.length, "multi: pas de doublons");
        }
        seenModes.add(ex.mode);
        seenThemes.add(ex.theme);
        generated++;
      }
    }
  }
}

assert.ok(seenModes.has("single") && seenModes.has("multi"), "les deux modes doivent apparaître");
assert.ok(seenThemes.has("notes") && seenThemes.has("intervalles") &&
  seenThemes.has("cycle") && seenThemes.has("harmonisation"), "tous les thèmes doivent apparaître");

assert.strictEqual(EX.generate("notes", 0, T.TUNINGS[0]).theme, "notes");
assert.strictEqual(EX.generate("cycle", 2, T.TUNINGS[0]).theme, "cycle");

const std = T.TUNINGS[0];
const solPositions = T.positionsOfPc(std, 7, 12);
assert.ok(solPositions.some(p => p.string === 2 && p.fret === 0), "Sol corde 3 à vide en standard");
assert.ok(solPositions.every(p => (std.strings[p.string] + p.fret) % 12 === 7), "positions cohérentes");

console.log("OK —", generated, "exercices générés et validés, logique théorique vérifiée.");
