/**
 * Smoothly scrolls to a section by DOM id without mutating the browser URL hash.
 * Respects the user's reduced-motion preference.
 * @param {string} sectionId
 * @param {Event} [event]
 */
export function scrollToSection(sectionId, event) {
  event?.preventDefault();
  const target = document.getElementById(sectionId);
  if (!target) return;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
