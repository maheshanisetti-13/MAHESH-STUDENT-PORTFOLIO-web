'use strict';

(() => {
  // Elements (guarded)
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const navbar = document.querySelector('.navbar');
  const contactForm = document.querySelector('.contact-form');

  // Helpers
  const setNavOpen = (open) => {
    if (!hamburger || !navMenu) return;
    hamburger.setAttribute('aria-expanded', String(!!open));
    navMenu.classList.toggle('show', !!open);
    hamburger.classList.toggle('active', !!open);
  };

  // Mobile nav toggle
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      setNavOpen(!expanded);
    });
  }

  // Close mobile menu when clicking a nav link
  if (navLinks && navLinks.length) {
    navLinks.forEach(link => link.addEventListener('click', () => setNavOpen(false)));
  }

  // Close menu on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setNavOpen(false);
  });

  // Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      setNavOpen(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Navbar appearance on scroll (debounced)
  let scrollTimeout;
  const onScroll = () => {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      if (!navbar) return;
      if (window.scrollY > 90) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Simple notification utility (ARIA friendly)
  function showNotification(message, type = 'info', timeout = 4500) {
    try {
      const prev = document.querySelector('.site-notification');
      if (prev) prev.remove();

      const n = document.createElement('div');
      n.className = `site-notification ${type}`;
      n.setAttribute('role', 'status');
      n.setAttribute('aria-live', 'polite');
      n.innerHTML = `
        <div class="site-notification__inner">
          <span class="site-notification__text">${message}</span>
          <button class="site-notification__close" aria-label="Dismiss">&times;</button>
        </div>
      `;

      Object.assign(n.style, {
        position: 'fixed',
        top: '90px',
        right: '20px',
        background: type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#2563eb',
        color: '#fff',
        padding: '12px 16px',
        borderRadius: '10px',
        boxShadow: '0 8px 30px rgba(2,6,23,0.12)',
        zIndex: 12000,
        maxWidth: '360px',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        opacity: '0',
        transform: 'translateX(12px)',
        transition: 'opacity .28s ease, transform .28s ease'
      });

      document.body.appendChild(n);

      requestAnimationFrame(() => {
        n.style.opacity = '1';
        n.style.transform = 'translateX(0)';
      });

      const closeBtn = n.querySelector('.site-notification__close');
      if (closeBtn) {
        Object.assign(closeBtn.style, {
          marginLeft: '8px',
          background: 'transparent',
          border: 'none',
          color: '#fff',
          fontSize: '1.2rem',
          cursor: 'pointer',
          lineHeight: 1
        });
        closeBtn.addEventListener('click', () => n.remove());
      }

      const t = setTimeout(() => n.remove(), timeout);
      n.addEventListener('mouseenter', () => clearTimeout(t));
      const escHandler = (ev) => { if (ev.key === 'Escape') n.remove(); };
      document.addEventListener('keydown', escHandler, { once: true });
    } catch (err) {
      // fail silently if notifications can't be shown
      // console.warn('Notification error', err);
    }
  }

  // Contact form handling
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = contactForm.querySelector('input[type="text"], input[name="name"]');
      const emailInput = contactForm.querySelector('input[type="email"], input[name="email"]');
      const messageInput = contactForm.querySelector('textarea, [name="message"]');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name || !email || !message) {
        showNotification('Please complete all fields before sending.', 'error');
        return;
      }

      // Replace with real submission logic / fetch call if needed
      showNotification("Message sent — thanks! I'll get back to you soon.", 'success');
      contactForm.reset();
    });
  }

  // IntersectionObserver animations (if supported)
  if ('IntersectionObserver' in window) {
    const ioOptions = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          ent.target.style.opacity = '1';
          ent.target.style.transform = 'translateY(0)';
          ent.target.style.transition = 'opacity .55s ease, transform .55s ease';
          io.unobserve(ent.target);
        }
      });
    }, ioOptions);

    document.querySelectorAll('.skill-tag, .project-card').forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.willChange = 'transform, opacity';
      io.observe(el);
    });
  }

  // Typewriter for hero title (non-blocking)
  function initTypewriter() {
    const heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;
    const highlight = heroTitle.querySelector('.highlight');
    const fullText = heroTitle.textContent.trim();
    const highlightText = highlight ? highlight.textContent : '';
    const beforeText = highlight ? fullText.replace(highlightText, '').trim() : fullText;
    heroTitle.innerHTML = ''; // start empty

    let i = 0;
    function step() {
      if (i <= beforeText.length) {
        const typed = beforeText.slice(0, i);
        heroTitle.innerHTML = typed + (highlight ? `<span class="highlight">${highlightText}</span>` : '');
        i++;
        setTimeout(step, 45);
      }
    }
    step();
  }
  window.addEventListener('load', initTypewriter);

  // Fade-in page load
  window.addEventListener('load', () => {
    try {
      document.documentElement.style.scrollBehavior = 'smooth';
      document.body.style.opacity = '0';
      document.body.style.transition = 'opacity .36s ease';
      setTimeout(() => { document.body.style.opacity = '1'; }, 80);
    } catch (err) { /* ignore */ }
  });

  // Update footer year
  (function updateYear() {
    const footerP = document.querySelector('.footer p');
    if (!footerP) return;
    const year = new Date().getFullYear();
    footerP.textContent = footerP.textContent.replace(/\b\d{4}\b/, String(year));
  })();
})();