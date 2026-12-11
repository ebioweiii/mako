/**
 * Grid zones ([data-grid-zone]): a faint grid under a run of sections that
 * comes up out of a blur when the zone reaches the viewport, so it feels like
 * entering a new space. The hidden state lives in CSS under html.do-anim, so
 * without JS or with reduced motion the grid just shows.
 */
const zones = document.querySelectorAll<HTMLElement>('[data-grid-zone]');
if (zones.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -25% 0px' },
  );
  zones.forEach((z) => io.observe(z));
}

export {};
