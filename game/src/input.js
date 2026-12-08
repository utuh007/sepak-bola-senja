// Keyboard and pointer input for Sepak Bola Senja.
// Movement keys are held (WASD or arrows) and read every frame.
// Space shoots, Shift (or X) passes, Enter confirms, R restarts.
// A mouse click aims a shot at the clicked spot. One-shot presses are
// queued as flags and taken once by the loop, so a press between frames
// is never lost.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_SHOOT = 4;
export const ACTION_PASS = 8;

const MOVE_KEYS = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export function createInput(canvas, toLogical) {
  const held = new Set();
  let actions = 0;
  let clicked = null;
  let mouseX = -1;
  let mouseY = -1;

  function logicalPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return toLogical(x, y);
  }

  window.addEventListener('keydown', (event) => {
    if (MOVE_KEYS[event.code]) {
      held.add(event.code);
      event.preventDefault();
      return;
    }
    if (event.repeat) return;
    if (event.code === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.code === 'KeyR') actions |= ACTION_RESTART;
    else if (event.code === 'Space') actions |= ACTION_SHOOT;
    else if (event.code === 'ShiftLeft' || event.code === 'ShiftRight' || event.code === 'KeyX') actions |= ACTION_PASS;
    else return;
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });

  window.addEventListener('blur', () => {
    held.clear();
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = logicalPoint(event);
    mouseX = point.x;
    mouseY = point.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = logicalPoint(event);
    mouseX = point.x;
    mouseY = point.y;
    clicked = { x: point.x, y: point.y };
  });

  canvas.addEventListener('pointerleave', () => {
    mouseX = -1;
    mouseY = -1;
  });

  return {
    move() {
      let x = 0;
      let y = 0;
      for (const code of held) {
        const delta = MOVE_KEYS[code];
        if (delta) {
          x += delta[0];
          y += delta[1];
        }
      }
      if (x !== 0 && y !== 0) {
        const length = Math.hypot(x, y);
        x /= length;
        y /= length;
      }
      return { x, y };
    },
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
  };
}
