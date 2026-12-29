/* Olea Group motion layer. Source for public/js/motion.js (see motion/README.md to rebuild).
   One timing curve for everything: cubic-bezier(.4, 0, .2, 1), the same value as --ease in index.html */
import { animate, inView } from 'motion';
import NumberFlow, { define } from 'number-flow';
import BezierEasing from 'bezier-easing';

const CURVE = [0.4, 0, 0.2, 1];
const ease = BezierEasing(...CURVE);
const css = `cubic-bezier(${CURVE.join(',')})`;
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* site.js reads this, so the canvas dot fields use the same curve */
window.oleaMotion = { ease, curve: CURVE };

if (calm) root.classList.remove('mo');
else {
  /* Section reveals: a short fade and rise, staggered inside each row */
  const reveal = (el, i = 0) => inView(el, () => {
    animate(el, { opacity: [0, 1], transform: ['translateY(22px)', 'none'] }, { duration: .75, delay: i * .08, ease: CURVE });
  }, { amount: .2, margin: '0px 0px -6% 0px' });
  document.querySelectorAll('.intro, .funds .foot, .scope .wrap > h3, .count > div:first-child, .invest .say, .invest dl, .about .wrap, .contact .wrap').forEach(el => {
    const kids = el.matches('.intro, .about .wrap, .contact .wrap') ? [...el.children] : [el];
    kids.forEach((k, i) => reveal(k, i));
  });
  document.querySelectorAll('.three').forEach(row => [...row.children].forEach((k, i) => reveal(k, i)));

  /* Smoother in-page scrolling on the same curve; any wheel, touch or key stops it */
  let run = null;
  const stop = () => { run?.stop(); run = null; };
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true }));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1), to = id && id !== 'top' ? document.getElementById(id) : null;
    if (id && id !== 'top' && !to) return;
    e.preventDefault(); stop();
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const end = to ? Math.min(to.getBoundingClientRect().top + scrollY - pad, root.scrollHeight - innerHeight) : 0;
    const from = scrollY, dist = Math.abs(end - from);
    root.style.scrollBehavior = 'auto';
    run = animate(from, end, { duration: Math.min(1.2, .45 + dist / 4000), ease: CURVE, onUpdate: v => scrollTo(0, v) });
    run.then(() => { root.style.scrollBehavior = ''; run = null; });
    history.pushState(null, '', '#' + (id || 'top'));
    if (to) { if (!to.hasAttribute('tabindex')) to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }); }
  });

  /* Figures that roll up when they come into view. The page text stays as written for no-JS readers */
  define('number-flow', NumberFlow);
  const timing = { duration: 1300, easing: css };
  const roll = (span, start) => {
    const nf = document.createElement('number-flow');
    nf.numberPrefix = span.dataset.pre || '';
    nf.numberSuffix = span.dataset.suf || '';
    Object.assign(nf, { transformTiming: timing, spinTiming: timing, opacityTiming: { duration: 450, easing: css } });
    nf.animated = false; nf.update(0);
    span.replaceChildren(nf);
    requestAnimationFrame(() => { nf.animated = true; start(() => nf.update(+span.dataset.to)); });
  };
  document.querySelectorAll('.nf').forEach(span => roll(span, go => {
    const watch = span.closest('[data-nf-watch]') ? document.querySelector(span.closest('[data-nf-watch]').dataset.nfWatch) : span;
    inView(watch, () => { setTimeout(go, 150); }, { amount: .4 });
  }));
}
