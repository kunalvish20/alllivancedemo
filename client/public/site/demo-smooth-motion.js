/* Progressive entrance motion for every visible content group in demos 2 and 3. */
(() => {
  const demo = document.documentElement.dataset.demo;
  if (!['2', '3'].includes(demo) || !Element.prototype.animate ||
      !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ease = 'cubic-bezier(.22,1,.36,1)';
  const targets = [];
  const seen = new Set();
  const add = (el) => {
    if (!el || seen.has(el) || el.hidden || el.closest('[hidden], [aria-hidden="true"]')) return;
    seen.add(el);
    targets.push(el);
  };
  const addAll = (selector, root = document) => root.querySelectorAll(selector).forEach(add);

  addAll('.site-header .logo, .site-header .nav, .site-header .hdr-actions, .demo-review-bar');
  addAll('main .home-hero .wc-hero-title > :not(.arch-hero-description), main .home-hero .arch-hero-description > *, main .home-hero .meridian-hero-description > *, main .home-hero .wc-hero-note .btn, main .home-hero .booking-tabs, main .home-hero .booking-fields > *');
  addAll('main .site-hero .crumbs, main .site-hero .eyebrow, main .site-hero h1, main .site-hero .meridian-interior-description > *, main .site-hero .copy > p, main .site-hero .copy > ul, main .site-hero .copy > ol, main .site-hero .site-photo');
  addAll('main .page-head .wrap > *');

  document.querySelectorAll('main .content-section, main .demo-workspace-gallery, main .india-community').forEach(section => {
    addAll('.section-title > *, .explore-photos-head > *, .demo-workspace-gallery h2, .india-intro > *', section);
    section.querySelectorAll('.section-copy > *').forEach(child => {
      if (child.matches('ul,ol')) child.querySelectorAll(':scope > li').forEach(add);
      else if (child.matches('.enquiry-form')) child.querySelectorAll(':scope > *:not([hidden])').forEach(add);
      else if (child.matches('.photo-grid,.gallery-grid,.explore-gallery-grid,.centre-grid,.process-grid')) child.querySelectorAll(':scope > *').forEach(add);
      else add(child);
    });
    addAll('.explore-gallery-grid > *, .demo-gallery-grid > *, .india-visual, .india-metrics > *, .india-actions > *', section);
  });
  addAll('.site-footer .editorial-footer-copy > .eyebrow, .site-footer .editorial-footer-copy > h2, .site-footer .editorial-footer-copy > .editorial-footer-lead, .site-footer .editorial-footer-visual, .site-footer .fgrid .col, .site-footer .demo-switcher > *, .site-footer .fbase > *');

  const play = (el, delay = 0) => {
    if (el.matches(':hover, :focus-within') || el.closest('[hidden]')) return;
    el.animate([
      {opacity: .68, transform: 'translate3d(0,14px,0)'},
      {opacity: 1, transform: 'translate3d(0,0,0)'}
    ], {duration: demo === '3' ? 640 : 580, delay, easing: ease, fill: 'backwards'});
  };

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      play(entry.target, Number(entry.target.dataset.smoothDelay || 0));
    }
  }, {threshold: .06, rootMargin: '0px 0px -20px 0px'});

  targets.forEach((el, index) => {
    const rect = el.getBoundingClientRect();
    const delay = Math.min(index % 4, 3) * 45;
    if (rect.top < innerHeight && rect.bottom > 0) play(el, delay);
    else if (rect.top >= innerHeight) {
      el.dataset.smoothDelay = String(delay);
      observer.observe(el);
    }
  });

  const heroImage = document.querySelector('main .home-hero-media > img');
  if (heroImage) heroImage.animate(
    [{transform:'scale(1.035)'},{transform:'scale(1)'}],
    {duration:900,easing}
  );
})();
