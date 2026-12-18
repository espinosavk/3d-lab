// Live controls: a small panel of sliders, toggles and buttons for learning
// what each value in a study does.
//
// Reading a number in code tells you little. Dragging it while the picture
// changes tells you a lot. Each control carries one plain line saying what
// it does, so the panel doubles as the study's notes.
//
// HOW A SLIDER REACHES THE SHADER
// A TSL `uniform` is a value the shader reads fresh on every frame.
// JavaScript may change its `.value` at any time, and the next frame uses
// the new number. Nothing is rebuilt. A slider just writes to `.value`.

const STYLE_ID = 'lab-controls-style';

const CSS = `
.lab-controls {
  position: fixed;
  top: max(0.75rem, env(safe-area-inset-top));
  right: max(0.75rem, env(safe-area-inset-right));
  z-index: 10;
  width: min(19rem, calc(100vw - 1.5rem));
  max-height: calc(100dvh - 1.5rem);
  overflow-y: auto;
  box-sizing: border-box;
  font: 0.8125rem/1.4 system-ui, sans-serif;
  color: #14161d;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #c9c6bf;
  border-radius: 0.5rem;
}
.lab-controls:not([open]) {
  width: auto;
}
/* On a phone the open panel becomes a sheet along the bottom, no taller than
   45% of the screen, so the picture stays visible above it while you drag. */
@media (max-width: 40rem) {
  .lab-controls[open] {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    width: auto;
    max-height: 45dvh;
    border-radius: 0.5rem 0.5rem 0 0;
    border-width: 1px 0 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
}
.lab-controls summary {
  padding: 0.6rem 0.85rem;
  min-height: 1.5rem;
  cursor: pointer;
  font-weight: 600;
  user-select: none;
}
.lab-controls-body {
  display: grid;
  gap: 1rem;
  padding: 0.25rem 0.85rem 0.85rem;
}
.lab-controls-row {
  display: grid;
  gap: 0.2rem;
}
.lab-controls-head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-weight: 600;
}
.lab-controls output {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 400;
}
.lab-controls input[type='range'] {
  width: 100%;
  margin: 0.25rem 0;
  accent-color: #14161d;
}
.lab-controls-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}
.lab-controls input[type='checkbox'] {
  width: 1.1rem;
  height: 1.1rem;
  margin: 0;
  accent-color: #14161d;
}
.lab-controls-hint {
  margin: 0;
  color: #44464d;
}
.lab-controls-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.lab-controls button {
  font: inherit;
  padding: 0.45rem 0.8rem;
  min-height: 2.25rem;
  color: inherit;
  background: #fff;
  border: 1px solid #8b8d93;
  border-radius: 0.375rem;
  cursor: pointer;
}
`;

// How many decimals to show for a slider, worked out from its step:
// a step of 0.005 shows three decimals, a step of 1 shows none.
function decimalsFor(step) {
  const text = String(step);
  return text.includes('.') ? text.split('.')[1].length : 0;
}

/**
 * Create a controls panel in the top right corner of the page.
 * @param {object} [options]
 * @param {string} [options.title]  Label on the panel's open and close bar.
 * @param {boolean} [options.open]  Start open. Closed by default.
 */
export function createControls({ title = 'Controls', open = false } = {}) {
  // Add the panel's styles to the page once, however many panels there are.
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
  }

  // <details> is the browser's own open and close box. It works with the
  // keyboard and with screen readers without any code from us.
  const panel = document.createElement('details');
  panel.className = 'lab-controls';
  panel.open = open;

  const summary = document.createElement('summary');
  summary.textContent = title;

  const body = document.createElement('div');
  body.className = 'lab-controls-body';

  const buttons = document.createElement('div');
  buttons.className = 'lab-controls-buttons';

  panel.append(summary, body);
  document.body.append(panel);

  // Every control registers how to go back to its starting value.
  const resets = [];
  let count = 0;

  function addHint(row, hint) {
    if (!hint) return;
    const text = document.createElement('p');
    text.className = 'lab-controls-hint';
    text.textContent = hint;
    row.append(text);
  }

  /**
   * A slider tied to a TSL uniform, or to anything else with a `.value`.
   * @param {object} options
   * @param {string} options.label
   * @param {string} [options.hint]   One plain line: what this value does.
   * @param {{ value: number }} options.target  Usually a TSL uniform.
   * @param {number} options.min
   * @param {number} options.max
   * @param {number} [options.step]
   */
  function addSlider({ label, hint, target, min, max, step = 0.01 }) {
    const id = `lab-control-${++count}`;
    const start = target.value;
    const decimals = decimalsFor(step);

    const row = document.createElement('div');
    row.className = 'lab-controls-row';

    const head = document.createElement('div');
    head.className = 'lab-controls-head';
    const name = document.createElement('label');
    name.htmlFor = id;
    name.textContent = label;
    const readout = document.createElement('output');
    readout.htmlFor = id;
    head.append(name, readout);

    const input = document.createElement('input');
    input.type = 'range';
    input.id = id;
    input.min = min;
    input.max = max;
    input.step = step;

    const show = () => {
      readout.textContent = Number(target.value).toFixed(decimals);
    };
    // 'input' fires continuously while dragging, so the picture follows.
    input.addEventListener('input', () => {
      target.value = Number(input.value);
      show();
    });

    const reset = () => {
      target.value = start;
      input.value = start;
      show();
    };
    reset();
    resets.push(reset);

    row.append(head, input);
    addHint(row, hint);
    body.insertBefore(row, buttons.isConnected ? buttons : null);
  }

  /**
   * A checkbox. `onChange` runs with true or false when it is flipped.
   * @param {object} options
   * @param {string} options.label
   * @param {string} [options.hint]
   * @param {boolean} [options.value]  Starting state.
   * @param {(on: boolean) => void} options.onChange
   */
  function addToggle({ label, hint, value = true, onChange }) {
    const id = `lab-control-${++count}`;

    const row = document.createElement('div');
    row.className = 'lab-controls-row';

    const line = document.createElement('label');
    line.className = 'lab-controls-check';
    line.htmlFor = id;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = id;
    line.append(input, label);

    input.addEventListener('change', () => onChange(input.checked));

    const reset = () => {
      input.checked = value;
      onChange(value);
    };
    reset();
    resets.push(reset);

    row.append(line);
    addHint(row, hint);
    body.insertBefore(row, buttons.isConnected ? buttons : null);
  }

  /**
   * A button, for one-off actions like "start again".
   * @param {object} options
   * @param {string} options.label
   * @param {() => void} options.onClick
   */
  function addButton({ label, onClick }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', onClick);
    buttons.append(button);
    // The row of buttons always sits last in the panel.
    body.append(buttons);
  }

  /** Put every slider and toggle back to its starting value. */
  function reset() {
    for (const fn of resets) fn();
  }

  function dispose() {
    panel.remove();
  }

  return { addSlider, addToggle, addButton, reset, dispose, element: panel };
}
