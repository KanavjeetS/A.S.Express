/**
 * Calls `onChange` whenever the element enters or leaves the viewport
 * (with a small margin so loops start slightly before they become visible).
 * Used to pause canvas / WebGL / video work while it is off-screen, which
 * otherwise keeps the GPU and main thread busy during unrelated scrolling.
 *
 * Returns a cleanup function.
 */
export function observeVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    onChange(true);
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        onChange(entry.isIntersecting);
      }
    },
    { rootMargin: '120px 0px' },
  );
  io.observe(el);

  return () => io.disconnect();
}
