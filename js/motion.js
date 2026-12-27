// Native scrolling and small, one-time animations keep touch scrolling responsive.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const motion = (() => {
  const running = new Set();
  const seen = new WeakSet();
  let observer;

  function reveal(element) {
    if (seen.has(element)) return;
    seen.add(element);
    if (motionPreference.matches || !element.animate) return;
    const animation = element.animate([
      { opacity: 0, translate: '0 20px' },
      { opacity: 1, translate: '0 0' }
    ], {
      duration: 620,
      delay: Number(element.dataset.delay) || 0,
      easing: 'cubic-bezier(.2,.7,.2,1)',
      fill: 'backwards'
    });
    running.add(animation);
    animation.finished.catch(() => {}).finally(() => running.delete(animation));
  }

  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        reveal(entry.target);
      });
    }, { threshold: 0.08 });
  }

  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) running.forEach(animation => animation.cancel());
  });

  return {
    observe(elements) {
      elements.forEach(element => observer ? observer.observe(element) : reveal(element));
    },
    forget(elements) {
      elements.forEach(element => observer?.unobserve(element));
    }
  };
})();

motion.observe(document.querySelectorAll('.section-head, .visit > div, .reviews > h2'));

const progress = document.querySelector('.scroll-progress');
const backTop = document.querySelector('.back-top');
let scrollFrame = 0;
function updateScroll() {
  scrollFrame = 0;
  const distance = document.documentElement.scrollHeight - innerHeight;
  const fraction = distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
  const shouldHide = scrollY < innerHeight * 0.7;
  // Keep a keyboard user's focused control available until focus moves away.
  if (!shouldHide || document.activeElement !== backTop) backTop.hidden = shouldHide;
}
function queueScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}
addEventListener('scroll', queueScrollUpdate, { passive: true });
addEventListener('resize', queueScrollUpdate);
addEventListener('load', queueScrollUpdate);
if (typeof ResizeObserver === 'function') new ResizeObserver(queueScrollUpdate).observe(document.body);
backTop.addEventListener('click', () => {
  document.querySelector('.brand').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: motionPreference.matches ? 'instant' : 'smooth' });
});
backTop.addEventListener('blur', queueScrollUpdate);
updateScroll();
