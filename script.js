const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* 1. Navbar: shrink on scroll + active link */
const navbar = $('#navbar');
const navToggle = $('#navToggle');
const navMenu = $('#navMenu');
const links  = $$('.nav-link');
const targets = links.map(l => $(l.getAttribute('href')));
function onScroll(){
  navbar.classList.toggle('scrolled', scrollY > 40);
  const y = scrollY + innerHeight / 3;
  let cur = null;
  targets.forEach((t, i) => { if (t && t.offsetTop <= y) cur = links[i]; });
  links.forEach(l => l.classList.toggle('active', l === cur));
}
if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 860) {
        navbar.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
  addEventListener('resize', () => {
    if (window.innerWidth > 860) {
      navbar.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}
addEventListener('scroll', onScroll, { passive:true });
onScroll();

/* 2. Hero portrait parallax (desktop only) */
const heroImg = $('#heroImg');
if (matchMedia('(hover:hover) and (min-width:861px)').matches && !reduce) {
  addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth  - .5) * 14;
    const y = (e.clientY / innerHeight - .5) * 8;
    heroImg.style.setProperty('--parallax-x', `${x}px`);
    heroImg.style.setProperty('--parallax-y', `${y}px`);
  });
}

/* 3. Reveal on scroll + skill bars */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    en.target.querySelectorAll?.('.skills').forEach(s => s.classList.add('go'));
    io.unobserve(en.target);
  });
}, { threshold:.15 });
$$('.reveal').forEach(el => io.observe(el));

/* 4. Projects carousel */
const track = $('#track'), prev = $('#prev'), next = $('#next');
const projects = $$('.project'), dots = $$('.carousel-dot');
const step = () => projects[1]
  ? projects[1].offsetLeft - projects[0].offsetLeft
  : projects[0].offsetWidth;
function updateCarousel(){
  const max = track.scrollWidth - track.clientWidth;
  prev.disabled = track.scrollLeft <= 2;
  next.disabled = track.scrollLeft >= max - 2;
  const activeIndex = projects.reduce((closest, project, index) => {
    const currentDistance = Math.abs(project.offsetLeft - projects[0].offsetLeft - track.scrollLeft);
    const closestDistance = Math.abs(projects[closest].offsetLeft - projects[0].offsetLeft - track.scrollLeft);
    return currentDistance < closestDistance ? index : closest;
  }, 0);
  dots.forEach((dot, index) => {
    dot.classList.toggle('active', index === activeIndex);
    if (index === activeIndex) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}
prev.addEventListener('click', () => track.scrollBy({ left:-step(), behavior:'smooth' }));
next.addEventListener('click', () => track.scrollBy({ left: step(), behavior:'smooth' }));
dots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    track.scrollTo({ left: projects[index].offsetLeft - projects[0].offsetLeft, behavior:'smooth' });
  });
});
track.addEventListener('scroll', updateCarousel, { passive:true });
addEventListener('resize', updateCarousel);
updateCarousel();

/* 5. Contact form validation (front-end only) */
const form = $('#form'), status = $('#status');
form.addEventListener('submit', e => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll('[required]').forEach(f => {
    const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
    f.classList.toggle('err', bad);
    if (bad) ok = false;
  });
  status.className = 'status full ' + (ok ? 'ok' : 'bad');
  status.textContent = ok ? 'Thank you! Your message is ready to send.' : 'Please fill in all required fields correctly.';
  if (ok) form.reset();
});

/* 6. Footer year */
$('#year').textContent = new Date().getFullYear();
