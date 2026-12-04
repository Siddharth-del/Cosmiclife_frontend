import { useEffect, useRef } from 'react';

/** Calls `onEnter` whenever the returned ref's element scrolls into view (used for infinite scroll). */
export function useInView<T extends Element>(onEnter: () => void, enabled = true) {
  const ref = useRef<T | null>(null);
  const cb = useRef(onEnter);
  cb.current = onEnter;

  useEffect(() => {
    const node = ref.current;
    if (!enabled || !node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) cb.current();
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [enabled]);

  return ref;
}
