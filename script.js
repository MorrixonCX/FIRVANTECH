/* Firvantech — interacciones de la landing */
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const header = document.querySelector('.site-header');
  const menuBtn = document.querySelector('.menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = [...document.querySelectorAll('.nav a')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sombra del header al scrollear ---------- */
  const onScrollHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- menú móvil ---------- */
  const closeMenu = () => {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menú');
    mobileNav.hidden = true;
    document.body.classList.remove('menu-open');
  };

  const openMenu = () => {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Cerrar menú');
    mobileNav.hidden = false;
    document.body.classList.add('menu-open');
  };

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      menuBtn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- año del footer ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- scrollspy ---------- */
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      if (!id || !id.startsWith('#')) return null;
      const section = document.querySelector(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (sections.length) {
    let ticking = false;

    const updateActive = () => {
      ticking = false;
      const offset = window.scrollY + 130;
      let current = null;

      sections.forEach((item) => {
        if (item.section.offsetTop <= offset) current = item;
      });

      sections.forEach(({ link }) => {
        link.classList.toggle('is-active', current ? link === current.link : false);
      });
    };

    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateActive);
      },
      { passive: true }
    );
    updateActive();
  }

  /* ---------- animación de entrada ---------- */
  const revealItems = [...document.querySelectorAll('.reveal')];

  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      revealItems.forEach((item) => observer.observe(item));
    }
  }

  /* ---------- FAQ: una abierta a la vez ---------- */
  const faqItems = [...document.querySelectorAll('.faq-item')];
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- formulario a WhatsApp ---------- */
  const form = document.getElementById('consulta-form');
  const status = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        if (status) status.textContent = 'Revisá los campos marcados para poder enviar la consulta.';
        return;
      }

      const data = new FormData(form);
      const nombre = String(data.get('nombre') || '').trim();
      const telefono = String(data.get('telefono') || '').trim();
      const equipo = String(data.get('equipo') || '').trim();
      const zona = String(data.get('zona') || '').trim();
      const problema = String(data.get('problema') || '').trim();

      const message = [
        'Hola Firvantech, quiero coordinar una visita.',
        '',
        `Nombre: ${nombre}`,
        `Teléfono: ${telefono}`,
        `Equipo: ${equipo}`,
        `Zona: ${zona}`,
        `Problema: ${problema}`,
      ].join('\n');

      const url = `https://wa.me/5491163667864?text=${encodeURIComponent(message)}`;

      if (status) status.textContent = 'Abriendo WhatsApp con tu consulta…';
      window.open(url, '_blank', 'noopener');
      if (status) status.textContent = 'Listo: enviá el mensaje en WhatsApp para completar la consulta.';
    });
  }
})();
