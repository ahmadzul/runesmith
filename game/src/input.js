// Keyboard and pointer input, translated into the game's own verbs. The loop registers
// one handler object; this module knows nothing about screens or rules, only which
// key or canvas point means letter, cast, clear, confirm, pause or tap.

export function createInput(canvas, handlers) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = toLogical(event);
    handlers.tap(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) handlers.letter(key.toUpperCase());
    else if (key === 'Backspace') {
      event.preventDefault();
      handlers.backspace();
    } else if (key === 'Enter') handlers.cast();
    else if (key === 'Escape') handlers.clear();
    else if (key === ' ') {
      event.preventDefault();
      handlers.confirm();
    } else if (key === 'p' || key === 'P') handlers.pause();
  });

  return {};
}
