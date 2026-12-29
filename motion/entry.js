/* Olea Group motion layer. Source for public/js/motion.js (see motion/README.md to rebuild).
   One timing curve for everything: cubic-bezier(.4, 0, .2, 1), the same value as --ease in index.html */
import { animate, inView } from 'motion';
import BezierEasing from 'bezier-easing';

const CURVE = [0.4, 0, 0.2, 1];
const ease = BezierEasing(...CURVE);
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

  /* 60+ ticks up from 0 to 60 when the dots start. Until then the real "60+" stays in the page
     (hidden by .nf-wait), so search engines and screen readers never read "0+" */
  document.querySelectorAll('.nf').forEach(span => {
    const to = +span.dataset.to, suf = span.dataset.suf || '', box = span.closest('[data-nf-watch]');
    span.classList.add('nf-wait');
    inView(box ? document.querySelector(box.dataset.nfWatch) : span, () => {
      span.textContent = '0' + suf;
      span.classList.remove('nf-wait');
      animate(0, to, { duration: 1.6, delay: .15, ease: CURVE, onUpdate: v => { span.textContent = Math.round(v) + suf; } });
    }, { amount: .4 });
  });
}
