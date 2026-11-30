// The page showing it is working: told when it begins to wait on reads for what it shows
// and when it is done, it shows it is busy once a wait has lasted a moment, so a quick one
// shows nothing.

let lasting: ReturnType<typeof setTimeout> | undefined;

export function reading(busy: boolean, patience = 150) {
  clearTimeout(lasting);
  if (busy) lasting = setTimeout(() => document.body.classList.add("busy"), patience);
  else document.body.classList.remove("busy");
}
