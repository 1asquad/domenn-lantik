/* ============================================================
   DOMENN LANTIK — Shared Scripts
   Navigation, animations, form handling, marquee
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* --- Sticky header --- */
  const header = document.querySelector('.site-header');
  if (header) {
    const updateHeader = () => {
      header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  /* --- Active nav link --- */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link:not(.nav-cta)').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (!currentPath && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* --- Mobile menu --- */
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- Scroll reveal --- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  /* --- Smooth scroll for hash links --- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 90;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      }
    });
  });

  /* --- Contact form (homepage/contact page) --- */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      // Honeypot
      if (form._honey && form._honey.value) return;

      // Clear errors
      form.querySelectorAll('.form-feedback').forEach(el => {
        el.className = 'form-feedback';
      });

      let valid = true;

      const required = form.querySelectorAll('[required]');
      required.forEach(field => {
        const feedback = document.getElementById(field.name + 'Feedback');
        if (!field.value.trim()) {
          if (feedback) {
            feedback.className = 'form-feedback error';
            feedback.textContent = 'Ce champ est requis.';
          }
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          if (feedback) {
            feedback.className = 'form-feedback error';
            feedback.textContent = 'Veuillez entrer une adresse email valide.';
          }
          valid = false;
        }
      });

      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = '';
      btn.classList.add('btn-loading');
      btn.disabled = true;

      fetch('https://formsubmit.co/ajax/gestiondl.280@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      })
        .then(r => r.json())
        .then(() => {
          form.reset();
          btn.classList.remove('btn-loading');
          btn.textContent = original;
          btn.disabled = false;
          showToast('✅ Message envoyé avec succès !');
        })
        .catch(() => {
          btn.classList.remove('btn-loading');
          btn.textContent = original;
          btn.disabled = false;
          showToast('❌ Erreur lors de l\'envoi. Veuillez réessayer.');
        });
    });
  }

  /* --- Toast notification --- */
  function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.innerHTML = '<p id="toastMsg"></p>';
      toast.style.cssText = `
        position:fixed; bottom:2rem; right:2rem; z-index:9999;
        background:var(--earth-900, #2A1F14); color:#fff;
        padding:1rem 1.5rem; font-size:0.85rem; font-weight:300;
        border:1px solid rgba(197,160,89,0.3); box-shadow:0 10px 40px rgba(0,0,0,0.3);
        transform:translateY(100px); opacity:0;
        transition:all 0.4s ease;
      `;
      document.body.appendChild(toast);
    }
    toast.querySelector('#toastMsg').textContent = message;
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
    setTimeout(() => {
      toast.style.transform = 'translateY(100px)';
      toast.style.opacity = '0';
    }, 4000);
  }

  /* --- Logo carousel: clone for seamless loop --- */
  document.querySelectorAll('.logo-track').forEach(track => {
    const items = track.innerHTML;
    track.innerHTML = items + items;
  });

  /* --- Interactive domaine selector --- */
  const preview = document.getElementById('domainePreview');
  const previewLabel = document.getElementById('domaineLabel');
  const detailPanel = document.getElementById('domaineDetail');
  const selectorItems = document.querySelectorAll('.selector-item');
  if (preview && selectorItems.length) {
    selectorItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        const img = item.dataset.img;
        const name = item.dataset.name;
        const desc = item.dataset.desc;
        if (img) {
          preview.style.opacity = '0';
          if (previewLabel) previewLabel.style.opacity = '0';
          setTimeout(() => {
            preview.src = img;
            preview.style.opacity = '1';
            if (previewLabel) {
              previewLabel.textContent = name;
              previewLabel.style.opacity = '1';
            }
          }, 150);
        }
        if (detailPanel && desc) {
          detailPanel.querySelector('p').style.opacity = '0';
          setTimeout(() => {
            detailPanel.querySelector('p').textContent = desc;
            detailPanel.querySelector('p').style.opacity = '1';
          }, 120);
        }
        selectorItems.forEach(s => s.classList.remove('active'));
        item.classList.add('active');
      });
    });
  }

  /* --- Domaine full-screen slider --- */
  const dsSlides = document.querySelectorAll('.ds-slide');
  const dsProgress = document.getElementById('dsProgress');
  const dsCurrent = document.getElementById('dsCurrent');
  if (dsSlides.length && dsProgress) {
    let dsIdx = 0;
    let dsTimer;

    const goToSlide = (i) => {
      dsSlides[dsIdx].classList.remove('active');
      dsIdx = (i + dsSlides.length) % dsSlides.length;
      dsSlides[dsIdx].classList.add('active');
      if (dsCurrent) dsCurrent.textContent = String(dsIdx + 1).padStart(2, '0');
      dsProgress.style.width = ((dsIdx + 1) / dsSlides.length * 100) + '%';
    };

    const startAuto = () => { dsTimer = setInterval(() => goToSlide(dsIdx + 1), 8000); };
    startAuto();

    document.querySelector('.ds-next')?.addEventListener('click', () => { clearInterval(dsTimer); goToSlide(dsIdx + 1); startAuto(); });
    document.querySelector('.ds-prev')?.addEventListener('click', () => { clearInterval(dsTimer); goToSlide(dsIdx - 1); startAuto(); });

    // Init progress
    dsProgress.style.width = ((dsIdx + 1) / dsSlides.length * 100) + '%';
  }

  /* ═══════════ HERO CAROUSEL — Auto-cycle ═══════════ */
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (slides.length && dots.length) {
    let current = 0;
    let interval;

    const goTo = (i) => {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
    };

    // Start cycling after entrance animations complete
    setTimeout(() => {
      interval = setInterval(() => goTo(current + 1), 6000);
    }, 4000);

    // Click dots
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        clearInterval(interval);
        goTo(i);
        interval = setInterval(() => goTo(current + 1), 6000);
      });
    });
  }

  /* --- Split-text hero title --- */
  const titleEl = document.querySelector('.hero-title-split');
  if (titleEl) {
    const text = titleEl.textContent.trim();
    titleEl.innerHTML = '';
    [...text].forEach((char, i) => {
      const span = document.createElement('span');
      span.className = char === ' ' ? 'char space' : 'char';
      span.textContent = char;
      span.style.animationDelay = `${i * 0.04}s`;
      titleEl.appendChild(span);
    });
  }

  /* --- Chapter progress indicator (Storytelling pattern) --- */
  const sections = document.querySelectorAll('.section, .quote-hero, .hero-carousel');
  if (sections.length > 2) {
    const indicator = document.createElement('div');
    indicator.className = 'chapter-indicator';
    indicator.innerHTML = '<span class="chapter-current">01</span><span class="chapter-sep">/</span><span class="chapter-total">0' + (sections.length - 1) + '</span>';
    document.body.appendChild(indicator);

    const chapterCurrent = indicator.querySelector('.chapter-current');
    window.addEventListener('scroll', () => {
      let active = 1;
      sections.forEach((sec, i) => {
        const top = sec.getBoundingClientRect().top;
        if (top < window.innerHeight * 0.5) active = i + 1;
      });
      const num = Math.min(active, sections.length - 1);
      chapterCurrent.textContent = String(num).padStart(2, '0');
    }, { passive: true });
  }

  /* --- Gold sparkle burst --- */
  setTimeout(() => {
    const ht = document.querySelector('.hero-title-split');
    if (!ht) return;
    const rect = ht.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 20; i++) {
      const s = document.createElement('div');
      s.className = 'sparkle';
      const a = (Math.PI * 2 * i) / 20;
      const d = 40 + Math.random() * 80;
      s.style.cssText = `left:${cx}px;top:${cy}px;--sx:${Math.cos(a)*d}px;--sy:${Math.sin(a)*d - Math.random()*30}px;animation-delay:${Math.random()*0.3}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 2000);
    }
  }, 800);

});


  /* --- Testimonial pill selector --- */
  const testimonialData = [
    {
      quote: "Revenez à la terre, c'est là qu'il y a à boire et à manger.",
      role: "Fondatrice de Domenn Lantik & An Lot Jaden Pou Limanité"
    },
    {
      quote: "Le cacao fait partie de nous et c'est une fierté de transmettre mes connaissances à ces femmes.",
      role: "Présidente de la filière Cacao, collaboratrice des ateliers"
    },
    {
      quote: "Ainsi pourrons-nous proposer une agriculture plus respectueuse du vivant et sans pesticides.",
      role: "Cultivatrice et formatrice sur l'igname"
    }
  ];

  let testimonialActive = 0;
  let testimonialAnimating = false;
  const testimonialQuote = document.getElementById('testimonialQuote');
  const testimonialRole = document.getElementById('testimonialRole');
  const tpillBtns = document.querySelectorAll('.tpill');

  window.testimonialSelect = (index) => {
    if (index === testimonialActive || testimonialAnimating) return;
    testimonialAnimating = true;

    testimonialQuote.style.opacity = '0';
    testimonialQuote.style.filter = 'blur(4px)';
    testimonialQuote.style.transform = 'scale(0.98)';
    testimonialRole.style.opacity = '0';
    testimonialRole.style.transform = 'translateY(0.5rem)';

    setTimeout(() => {
      testimonialQuote.textContent = testimonialData[index].quote;
      testimonialRole.textContent = testimonialData[index].role;

      tpillBtns[testimonialActive].classList.remove('active');
      tpillBtns[index].classList.add('active');
      testimonialActive = index;

      testimonialQuote.style.opacity = '';
      testimonialQuote.style.filter = '';
      testimonialQuote.style.transform = '';
      testimonialRole.style.opacity = '';
      testimonialRole.style.transform = '';

      setTimeout(() => { testimonialAnimating = false; }, 400);
    }, 200);
  };
