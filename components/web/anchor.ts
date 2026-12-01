// What was pressed held where it was on the screen while what it changed is drawn again:
// growing or contracting moves everything around a press, and whoever pressed should not
// be carried away from it. For a moment after a press, each frame, whatever scrolls around
// the pressed element is moved by however far the element has moved, so it stays put.
// Only the browser's scroll is touched; nothing of the field.

const settling = 2500;

export function anchored(element: Element): void {
  const scroller = scrollerOf(element);
  const at = element.getBoundingClientRect().top;
  const until = performance.now() + settling;
  // The page may draw the pressed element anew, so it is found again each frame by what it
  // is: the holon it stands in, its kind and its words.
  const holon = element.closest("[data-holon]")?.getAttribute("data-holon");
  const kind = element.className;
  const words = element.textContent;
  const found = (): Element | null => {
    if (element.isConnected) return element;
    const within = holon ? document.querySelectorAll(`[data-holon="${CSS.escape(holon)}"]`) : [document];
    for (const place of within)
      for (const each of place.querySelectorAll(`.${CSS.escape(kind.split(" ")[0]!)}`))
        if (each.textContent === words) return each;
    return null;
  };
  const hold = () => {
    const now = found();
    if (!now || performance.now() > until) return;
    const moved = now.getBoundingClientRect().top - at;
    if (Math.abs(moved) >= 1) scroller.scrollBy({ top: moved, behavior: "instant" as ScrollBehavior });
    requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
}

// The nearest ancestor that scrolls, else the page.
function scrollerOf(element: Element): Element {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return document.scrollingElement ?? document.documentElement;
}
