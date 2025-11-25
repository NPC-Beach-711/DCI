// NPC site JS: footer year, mobile menu, featured slider

document.addEventListener('DOMContentLoaded', () => {
  // ----- Footer year -----
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ----- Build mobile menu from primary nav -----
  const primaryNav = document.querySelector('nav.primary ul');
  const mobile = document.getElementById('mobile-menu');
  const btn = document.querySelector('.hamburger');

  if (primaryNav && mobile) {
    const clone = primaryNav.cloneNode(true);
    clone.style.gap = '0';
    mobile.appendChild(clone);
    mobile.hidden = true;

    if (btn) {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        mobile.hidden = expanded;
      });
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) {
        mobile.hidden = true;
        btn && btn.setAttribute('aria-expanded', 'false');
      }
    });

    mobile.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        mobile.hidden = true;
        btn && btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ----- Featured slider (no dependencies) -----
  const slider = document.querySelector('.feature-slider');
  if (!slider) return;

  const track   = slider.querySelector('.feature-track');
  const slides  = Array.from(slider.querySelectorAll('.feature-slide'));
  const prevBtn = slider.querySelector('.feature-nav.prev');
  const nextBtn = slider.querySelector('.feature-nav.next');
  const dotsWrap = slider.parentElement.querySelector('.feature-dots');

  let index = 0;
  let autoplay = null;
  const delayMs = 6000;

  // If there's only one slide: show it, hide controls/dots, and bail.
  if (slides.length <= 1) {
    track.style.transform = 'translateX(0)';
    prevBtn?.setAttribute('hidden', '');
    nextBtn?.setAttribute('hidden', '');
    if (dotsWrap) dotsWrap.style.display = 'none';
    slides.forEach((s, si) => s.setAttribute('aria-hidden', si === 0 ? 'false' : 'true'));
    return; // nothing else to do
  }

  // Build dots
  if (dotsWrap) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'feature-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
  }
  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.feature-dot')) : [];

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.setAttribute('aria-selected', di === index ? 'true' : 'false'));
    slides.forEach((s, si) => s.setAttribute('aria-hidden', si === index ? 'false' : 'true'));
  }

  function startAutoplay() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopAutoplay();
    autoplay = setInterval(() => goTo(index + 1), delayMs);
  }
  function stopAutoplay() {
    if (autoplay) clearInterval(autoplay);
    autoplay = null;
  }

  // Buttons
  prevBtn?.addEventListener('click', () => { goTo(index - 1); startAutoplay(); });
  nextBtn?.addEventListener('click', () => { goTo(index + 1); startAutoplay(); });

  // Pause on hover/focus
  const featured = slider.closest('.featured');
  featured.addEventListener('mouseenter', stopAutoplay);
  featured.addEventListener('mouseleave', startAutoplay);
  featured.addEventListener('focusin', stopAutoplay);
  featured.addEventListener('focusout', startAutoplay);

  // Keyboard navigation
  featured.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
  });

  // Initialize
  goTo(0);
  startAutoplay();
});
