(() => {
  'use strict';

  /* NAV SCROLL */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.style.background = window.scrollY > 60
      ? 'rgba(13,27,62,.98)'
      : 'rgba(13,27,62,.92)';
  }, { passive: true });

  /* HAMBURGER */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    })
  );

  /* CAROUSEL */
  const track = document.getElementById('carouselTrack');
  const slides = track.querySelectorAll('.carousel-slide');
  const dotsContainer = document.getElementById('carouselDots');
  let current = 0;
  let autoInterval;
  let isAnimating = false;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Ir a diapositiva ' + (i + 1));
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    dotsContainer.appendChild(dot);
  });

  function goTo(idx) {
    if (isAnimating) return;
    isAnimating = true;
    const next = (idx + slides.length) % slides.length;
    if (next === current) { isAnimating = false; return; }

    slides[current].classList.remove('active');
    dotsContainer.children[current].classList.remove('active');
    dotsContainer.children[current].setAttribute('aria-selected', 'false');

    current = next;

    track.style.transform = 'translateX(-' + (current * 100) + '%)';

    slides[current].classList.add('active');
    dotsContainer.children[current].classList.add('active');
    dotsContainer.children[current].setAttribute('aria-selected', 'true');

    setTimeout(() => { isAnimating = false; }, 700);
  }

  document.getElementById('nextBtn').addEventListener('click', () => { goTo(current + 1); resetAuto(); });
  document.getElementById('prevBtn').addEventListener('click', () => { goTo(current - 1); resetAuto(); });

  function startAuto() { autoInterval = setInterval(() => goTo(current + 1), 5000); }
  function resetAuto() { clearInterval(autoInterval); startAuto(); }
  startAuto();

  /* Carousel touch/swipe with visual feedback */
  let touchStartX = 0;
  let touchCurrentX = 0;
  let isSwiping = false;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchCurrentX = touchStartX;
    isSwiping = true;
    track.style.transition = 'none';
  }, { passive: true });

  track.addEventListener('touchmove', e => {
    if (!isSwiping) return;
    touchCurrentX = e.changedTouches[0].screenX;
    const diff = touchCurrentX - touchStartX;
    const offset = -(current * 100) + (diff / track.offsetWidth * 100);
    track.style.transform = 'translateX(' + offset + '%)';
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!isSwiping) return;
    isSwiping = false;
    track.style.transition = '';
    const diff = touchStartX - touchCurrentX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
    } else {
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
    }
    resetAuto();
  }, { passive: true });

  /* Pause carousel on hover/focus */
  const carousel = document.getElementById('carousel');
  carousel.addEventListener('mouseenter', () => clearInterval(autoInterval));
  carousel.addEventListener('mouseleave', startAuto);

  /* Keyboard support for carousel */
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { goTo(current - 1); resetAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); resetAuto(); }
  });

  /* COUNTER */
  function animateCount(el, target) {
    let count = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      count = Math.min(count + step, target);
      el.textContent = count;
      if (count >= target) clearInterval(timer);
    }, 28);
  }

  let countersStarted = false;
  function startCounters() {
    if (countersStarted) return;
    countersStarted = true;
    document.querySelectorAll('[data-count]').forEach(el =>
      animateCount(el, parseInt(el.dataset.count))
    );
  }

  /* SCROLL REVEAL */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) startCounters();
    }, { threshold: .5 }).observe(heroStats);
  }

  /* BACK TO TOP */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => backToTop.classList.toggle('show', window.scrollY > 400), { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* FORM - Formspree Integration */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> &nbsp;Enviando...';

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          formStatus.textContent = '¡Mensaje enviado correctamente! Nos pondremos en contacto pronto.';
          formStatus.className = 'form-status success';
          contactForm.reset();
        } else {
          throw new Error('Error en el servidor');
        }
      } catch {
        formStatus.textContent = 'Hubo un error al enviar. Por favor, intenta de nuevo o contáctanos directamente.';
        formStatus.className = 'form-status error';
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> &nbsp;Enviar Solicitud';

      setTimeout(() => {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }, 6000);
    });
  }
})();
