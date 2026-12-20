// Tiny shared store: which "stage" currently owns the screen.
// The Tech Stack scene sets it to "tech" so the page-wide galaxy can fade out and pause.
let current = null;
const listeners = new Set();

export function getStage() {
  return current;
}

export function subscribeStage(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setStage(name) {
  if (name === current) return;
  current = name;

  if (name) {
    document.documentElement.dataset.stage = name;
  } else {
    delete document.documentElement.dataset.stage;
  }

  listeners.forEach((listener) => listener());
}