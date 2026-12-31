// The workout screen's one rule, to try on the front page: tap a set when it's done.

export const TOP = 10;
const FROM = 8;
const REST = 120;

/** Logs a set. The first tap gives the top of the range, each one after that is one fewer. */
export function tap(sets, i) {
  return sets.map((times, at) => {
    if (at !== i) return times;
    return times === null ? TOP : Math.max(1, times - 1);
  });
}

export function clock(seconds) {
  const left = Math.max(0, seconds);
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}

/** What the top of the screen says. Black when a set is ready, yellow while resting. */
export function panel(sets, rest) {
  const next = sets.indexOf(null);
  if (next === -1) return { state: 'rest', line: `All ${sets.length} sets done`, next };
  const set = `${next + 1} of ${sets.length}`;
  if (rest > 0 && sets.some((times) => times !== null)) {
    return { state: 'rest', line: `Rest ${clock(rest)}, then set ${set}`, next };
  }
  return { state: 'work', line: `Set ${set}, ${FROM} to ${TOP} times`, next };
}

function start(root) {
  const buttons = [...root.querySelectorAll('[data-set]')];
  const line = root.querySelector('[data-line]');
  const hint = root.querySelector('[data-hint]');
  const again = root.querySelector('[data-again]');
  let sets, restEnds;

  const draw = () => {
    const rest = Math.ceil((restEnds - Date.now()) / 1000);
    const { state, line: words, next } = panel(sets, rest);
    root.dataset.state = state;
    line.textContent = words;
    again.hidden = next !== -1;
    hint.textContent = sets.some((times) => times !== null) ? 'Tap again for fewer.' : 'Try it: tap a set when it’s done.';
    buttons.forEach((button, i) => {
      const times = sets[i];
      button.dataset.state = times === null ? (i === next ? 'next' : 'later') : times >= FROM ? 'done' : 'under';
      button.querySelector('b').textContent = times ?? `${FROM}–${TOP}`;
      button.setAttribute('aria-label', `Set ${i + 1}, 20 kg, ${times === null ? `${FROM} to ${TOP} times` : `${times} times done`}`);
    });
  };
  const reset = () => {
    sets = buttons.map(() => null);
    restEnds = 0;
    draw();
  };

  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      if (sets[i] === null) restEnds = Date.now() + REST * 1000;
      sets = tap(sets, i);
      draw();
    }),
  );
  again.addEventListener('click', () => {
    reset();
    buttons[0].focus();
  });
  reset();
  setInterval(draw, 1000);
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-demo]');
  if (root) start(root);
}
