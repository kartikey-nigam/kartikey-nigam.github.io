const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Theme toggle, with a circular wipe from the button where supported
const themeBtn = document.getElementById('themeBtn');
themeBtn.addEventListener('click', () => {
  const apply = () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };
  if (reduce || !document.startViewTransition) return apply();
  const r = themeBtn.getBoundingClientRect();
  root.style.setProperty('--vx', r.left + r.width / 2 + 'px');
  root.style.setProperty('--vy', r.top + r.height / 2 + 'px');
  document.startViewTransition(apply);
});

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Active nav link
const links = [...document.querySelectorAll('.links a')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach((s) => spy.observe(s));

// Experience: light each role when it reaches the middle of the screen
const lit = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('lit'); lit.unobserve(e.target); } });
}, { rootMargin: '-40% 0px -40% 0px' });
document.querySelectorAll('.timeline > li').forEach((li) => lit.observe(li));

// Writing cards: type the incident line once
const typer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    typer.unobserve(e.target);
    const el = e.target, text = el.dataset.text;
    let i = 0;
    el.classList.add('typing');
    const tick = () => {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 28); else el.classList.remove('typing');
    };
    setTimeout(tick, 250);
  });
}, { threshold: 0.6 });
if (!reduce) {
  document.querySelectorAll('.incident').forEach((el) => {
    el.dataset.text = el.textContent;
    el.setAttribute('aria-label', el.textContent);
    el.textContent = '';
    typer.observe(el);
  });
}

// Cursor effects (desktop only): card spotlight and magnetic primary button
if (fine && !reduce) {
  document.querySelectorAll('.card, .t-card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
  const btn = document.querySelector('.btn.primary');
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'px');
    btn.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5) * 8 + 'px');
  });
  btn.addEventListener('pointerleave', () => { btn.style.setProperty('--tx', '0px'); btn.style.setProperty('--ty', '0px'); });
}

// Work filters
document.querySelectorAll('.filters button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach((b) => b.classList.toggle('active', b === btn));
    const f = btn.dataset.f;
    document.querySelectorAll('#work .card').forEach((c) => {
      c.classList.toggle('hide', f !== 'all' && !c.dataset.tags.split(' ').includes(f));
    });
  });
});

document.getElementById('yr').textContent = new Date().getFullYear();
