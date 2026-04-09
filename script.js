// ── Nav scroll effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ── Typing animation
  const phrases = [
    "Je crée, j'apprends, je construis.",
    "Passionnée par le web & le design.",
    "Future développeuse front-end.",
    "Curieuse. Déterminée. Créative.",
  ];
  let pi = 0, ci = 0, deleting = false;
  const el = document.getElementById('typing');

  function type() {
    const current = phrases[pi];
    if (!deleting) {
      el.textContent = current.slice(0, ++ci);
      if (ci === current.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = current.slice(0, --ci);
      if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; }
    }
    setTimeout(type, deleting ? 40 : 70);
  }
  type();

  // ── Scroll reveal
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal, .reveal-left').forEach(el => obs.observe(el));

  // ── Form
  function handleSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('.form-submit');
    btn.textContent = 'Message envoyé ✓';
    btn.style.background = '#c9a96e';
    setTimeout(() => {
      btn.textContent = 'Envoyer →';
      btn.style.background = '';
      e.target.reset();
    }, 3000);
  }
 
