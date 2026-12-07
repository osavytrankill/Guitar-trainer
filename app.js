(function () {
  const T = window.Theory;
  const EX = window.Exercises;

  const state = {
    theme: "aleatoire",
    level: 0,
    tuning: T.TUNINGS[0],
    showNames: false,
    exercise: null,
    answered: false,
    remaining: []
  };

  const els = {
    theme: document.getElementById("theme"),
    level: document.getElementById("level"),
    tuning: document.getElementById("tuning"),
    showNames: document.getElementById("show-names"),
    next: document.getElementById("next"),
    question: document.getElementById("question"),
    progress: document.getElementById("progress"),
    feedback: document.getElementById("feedback"),
    fretboard: document.getElementById("fretboard")
  };

  function fillSelect(select, items, format) {
    items.forEach((item, i) => {
      const o = document.createElement("option");
      o.value = typeof item.id !== "undefined" ? item.id : i;
      o.textContent = format(item, i);
      select.appendChild(o);
    });
  }

  fillSelect(els.theme, EX.THEMES, t => t.label);
  fillSelect(els.level, EX.LEVELS, l => l.label);
  fillSelect(els.tuning, T.TUNINGS, t => t.label);

  els.theme.addEventListener("change", () => {
    state.theme = els.theme.value;
    newExercise();
  });
  els.level.addEventListener("change", () => {
    state.level = +els.level.value;
    newExercise();
  });
  els.tuning.addEventListener("change", () => {
    state.tuning = T.TUNINGS.find(t => t.id === els.tuning.value);
    newExercise();
  });
  els.showNames.addEventListener("change", () => {
    state.showNames = els.showNames.checked;
    renderFretboard();
  });
  els.next.addEventListener("click", newExercise);
  els.fretboard.addEventListener("click", onCellClick);

  function newExercise() {
    state.exercise = EX.generate(state.theme, state.level, state.tuning);
    state.answered = false;
    state.remaining = state.exercise.targets.map(t => t.string + ":" + t.fret);
    els.feedback.textContent = "";
    els.feedback.className = "feedback";
    renderQuestion();
    renderFretboard();
  }

  function renderQuestion() {
    const ex = state.exercise;
    els.question.innerHTML = ex.question;
    if (ex.mode === "multi") {
      const found = ex.targets.length - state.remaining.length;
      els.progress.textContent = found + " / " + ex.targets.length + " notes trouvées";
    } else {
      els.progress.textContent = "";
    }
  }

  function renderFretboard() {
    const ex = state.exercise;
    els.fretboard.innerHTML = "";
    for (let s = 0; s < 6; s++) {
      const label = document.createElement("div");
      label.className = "string-label";
      label.textContent = "corde " + (s + 1) + " — " + T.noteName(state.tuning.strings[s]);
      els.fretboard.appendChild(label);
      for (let f = 0; f <= 12; f++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cell" + (f === 0 ? " open" : "");
        btn.dataset.string = s;
        btn.dataset.fret = f;
        if (state.showNames) {
          const n = document.createElement("span");
          n.className = "note-name";
          n.textContent = T.noteName((state.tuning.strings[s] + f) % 12);
          btn.appendChild(n);
        }
        if (ex.marker && ex.marker.string === s && ex.marker.fret === f) {
          const m = document.createElement("span");
          m.className = "marker";
          m.textContent = ex.marker.label;
          btn.appendChild(m);
        }
        els.fretboard.appendChild(btn);
      }
    }
    const corner = document.createElement("div");
    els.fretboard.appendChild(corner);
    for (let f = 0; f <= 12; f++) {
      const num = document.createElement("div");
      num.className = "fret-number";
      num.textContent = f;
      els.fretboard.appendChild(num);
    }
  }

  function onCellClick(e) {
    const btn = e.target.closest("button.cell");
    if (!btn || state.answered) return;
    const s = +btn.dataset.string;
    const f = +btn.dataset.fret;
    const key = s + ":" + f;
    const ex = state.exercise;
    if (ex.mode === "multi") {
      const idx = state.remaining.indexOf(key);
      if (idx !== -1) {
        state.remaining.splice(idx, 1);
        btn.classList.add("hit");
        if (state.remaining.length === 0) {
          succeed();
        } else {
          renderQuestion();
        }
        return;
      }
      fail(btn);
      return;
    }
    if (ex.targets.some(t => t.string === s && t.fret === f)) {
      btn.classList.add("hit");
      succeed();
    } else {
      fail(btn);
    }
  }

  function revealTargets() {
    state.exercise.targets.forEach(t => {
      const cell = els.fretboard.querySelector(
        'button.cell[data-string="' + t.string + '"][data-fret="' + t.fret + '"]'
      );
      if (cell && !cell.classList.contains("hit")) cell.classList.add("reveal");
    });
  }

  function succeed() {
    state.answered = true;
    els.feedback.className = "feedback ok";
    els.feedback.textContent = "✓ Correct ! " + state.exercise.explain;
    els.progress.textContent = "";
    setTimeout(() => {
      if (state.answered) newExercise();
    }, 1400);
  }

  function fail(btn) {
    state.answered = true;
    btn.classList.add("miss");
    revealTargets();
    els.feedback.className = "feedback ko";
    els.feedback.textContent = "✗ Raté. " + state.exercise.explain + " — Clique sur « Exercice suivant ».";
    els.progress.textContent = "";
  }

  newExercise();
})();
