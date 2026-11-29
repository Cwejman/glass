// Keys the chassis answers wherever they are pressed, as a binding gives them: a key,
// with mod for the command key on a Mac and control elsewhere, shift, alt, joined by +,
// as mod+k. A key pressed with nothing more is not taken while typing, so typing stays
// typing. What each key does is whoever binds it says.

export type Binding = { keys: string; act(): void };

// Whether a key pressed is the one a binding names.
export function matches(keys: string, event: KeyboardEvent, mac = /Mac|iPhone|iPad/.test(navigator.platform)) {
  const parts = keys.toLowerCase().split("+");
  const key = parts.at(-1)!;
  const wants = new Set(parts.slice(0, -1));
  const command = mac ? event.metaKey : event.ctrlKey;
  return (
    event.key.toLowerCase() === key &&
    wants.has("mod") === command &&
    wants.has("shift") === event.shiftKey &&
    wants.has("alt") === event.altKey
  );
}

// The bindings answered within the document, until the function returned is called.
export function keyed(bindings: readonly Binding[], within: Document = document): () => void {
  const pressed = (event: KeyboardEvent) => {
    const typing = (event.target as Element | null)?.closest?.("input, textarea, [contenteditable]");
    for (const { keys, act } of bindings) {
      if (!matches(keys, event)) continue;
      if (typing && !keys.includes("+")) continue;
      event.preventDefault();
      act();
      return;
    }
  };
  within.addEventListener("keydown", pressed);
  return () => within.removeEventListener("keydown", pressed);
}
