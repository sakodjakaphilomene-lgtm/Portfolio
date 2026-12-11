// ── Barre de navigation : ombre au défilement + menu mobile
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
  const toggle = navbar.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const ouvert = navbar.classList.toggle('open');
      toggle.setAttribute('aria-expanded', ouvert);
    });
    navbar.querySelectorAll('ul a').forEach((a) =>
      a.addEventListener('click', () => navbar.classList.remove('open'))
    );
  }
}

// ── Texte tapé à la machine (page d'accueil uniquement)
const el = document.getElementById('typing');
if (el) {
  const phrases = [
    'Je conçois, je code, je déploie.',
    'Future développeuse d’applications.',
    'BTS SIO option SLAM.',
    'Curieuse. Déterminée. Créative.',
  ];
  let pi = 0, ci = 0, deleting = false;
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
}

// ── Apparition des blocs au défilement
const obs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal, .reveal-left').forEach((b) => obs.observe(b));

// ── Formulaire de contact : le message part vraiment (service HeroTofu),
//    on affiche juste « Envoi… » pendant l'envoi.
const form = document.querySelector('.contact-form');
if (form) {
  form.addEventListener('submit', () => {
    const btn = form.querySelector('.form-submit');
    if (btn) btn.textContent = 'Envoi…';
  });
}
