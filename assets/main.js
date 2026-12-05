// Cursor blob (desktop only)
const blob = document.getElementById('blob');
if (blob && matchMedia('(pointer:fine)').matches) {
  window.addEventListener('mousemove', (e) => {
    blob.style.left = e.clientX + 'px';
    blob.style.top = e.clientY + 'px';
  });
  document.querySelectorAll('a, button, .project-card, input, textarea').forEach((el) => {
    el.addEventListener('mouseenter', () => { blob.style.width = '60px'; blob.style.height = '60px'; blob.style.background = 'var(--pink)'; });
    el.addEventListener('mouseleave', () => { blob.style.width = '24px'; blob.style.height = '24px'; blob.style.background = 'var(--lime)'; });
  });
} else if (blob) { blob.style.display = 'none'; }

// Scroll progress
const prog = document.getElementById('progress');
if (prog) {
  const onScroll = () => {
    const h = document.documentElement;
    const p = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    prog.style.width = p + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Animated counters
const animateCount = (el) => {
  const target = parseFloat(el.dataset.to);
  const suffix = el.dataset.suffix || '';
  const dur = 1400;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(target * eased);
    el.textContent = (target >= 1000 ? val.toLocaleString() : val) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if ('IntersectionObserver' in window) {
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.4 });
  document.querySelectorAll('.count').forEach((el) => countIO.observe(el));
}

// Reveal + entrance animations.
// Prefer GSAP when available; otherwise fall back to IntersectionObserver so
// content is never left hidden if the GSAP CDN fails to load.
const hasGsap = typeof window.gsap !== 'undefined';

if (hasGsap) {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  if (document.getElementById('h1-l1')) gsap.from('#h1-l1', { y: 80, opacity: 0, duration: 0.7, ease: 'power3.out' });
  if (document.getElementById('h1-l2')) gsap.from('#h1-l2', { y: 80, opacity: 0, duration: 0.7, delay: 0.1, ease: 'power3.out' });
  if (document.getElementById('h1-l3')) gsap.from('#h1-l3', { y: 40, opacity: 0, duration: 0.7, delay: 0.22, ease: 'power3.out' });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, rotate: 0, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 82%' },
    });
  });

  gsap.utils.toArray('.project-card').forEach((card, i) => {
    gsap.from(card, {
      y: 60, opacity: 0, duration: 0.7, delay: i * 0.06, ease: 'power2.out',
      scrollTrigger: { trigger: card, start: 'top 88%' },
    });
  });
} else if ('IntersectionObserver' in window) {
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.style.transition = 'opacity .7s ease, transform .7s ease';
        e.target.style.opacity = '1';
        e.target.style.transform = 'none';
        revealIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));
}

// Contact form topic chips (index only)
document.querySelectorAll('.topic').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.topic').forEach((x) => { x.style.background = ''; x.style.color = ''; });
    b.style.background = 'var(--ink)';
    b.style.color = 'white';
    const input = document.getElementById('topic-input');
    if (input) input.value = b.dataset.val;
  });
});

// Contact form submit (Formspree AJAX) — index only
async function submitForm(e) {
  e.preventDefault();
  const f = e.target;

  // Stamp the visitor's local date/time and fold the chosen topic into the subject
  const dateInput = f.querySelector('input[name="date"]');
  if (dateInput) dateInput.value = new Date().toString();
  const topicInput = f.querySelector('#topic-input');
  const subjectInput = f.querySelector('input[name="_subject"]');
  if (subjectInput) {
    subjectInput.value = 'New enquiry' + (topicInput && topicInput.value ? ' — ' + topicInput.value : '') + ' from shivmpndy.com';
  }

  const status = document.getElementById('form-status');
  const btn = f.querySelector('button[type="submit"]');
  const originalBtnText = btn.textContent;

  btn.disabled = true;
  btn.textContent = 'Sending…';
  if (status) {
    status.classList.remove('hidden');
    status.style.color = '';
    status.textContent = '> Transmitting…';
  }

  try {
    const res = await fetch(f.action, {
      method: 'POST',
      body: new FormData(f),
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      if (status) {
        status.style.color = 'var(--ink)';
        status.textContent = "✓ Sent. I'll reply within 24h.";
      }
      f.reset();
      document.querySelectorAll('.topic').forEach((x) => { x.style.background = ''; x.style.color = ''; });
      const input = document.getElementById('topic-input');
      if (input) input.value = '';
    } else {
      const data = await res.json().catch(() => ({}));
      if (status) {
        status.style.color = '#B91C1C';
        status.textContent = '✗ ' + (data.errors?.[0]?.message || 'Submission failed. Try again.');
      }
    }
  } catch (err) {
    if (status) {
      status.style.color = '#B91C1C';
      status.textContent = '✗ Network error. Try again.';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = originalBtnText;
  }
  return false;
}

window.submitForm = submitForm;
