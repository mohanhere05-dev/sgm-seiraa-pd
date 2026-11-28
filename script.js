/* =========================================================
   Sree Gokulam Motors – Sierra Landing Page
   ========================================================= */

// Models shown in the "Select Model" dropdown for each fuel type – edit as needed
const MODELS = {
  petrol: ['Smart', 'Pure', 'Adventure', 'Accomplished'],
  diesel: ['Smart', 'Pure', 'Adventure', 'Accomplished']
};

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- AOS ---------- */
  AOS.init({ duration: 900, once: true, offset: 60, easing: 'ease-out-cubic' });

  /* ---------- Hero video: make sure it plays (mobile autoplay) ---------- */
  const video = document.querySelector('.hero-video');
  if (video) {
    video.muted = true;
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    // Pause when off-screen, resume when visible
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        entry.isIntersecting ? tryPlay() : video.pause();
      }, { threshold: 0.15 }).observe(video);
    }
    // Some phones need a first touch before playing
    document.addEventListener('touchstart', tryPlay, { once: true, passive: true });
  }

  /* ---------- Booking form ---------- */
  document.querySelectorAll('.js-booking-form').forEach(form => {
    const fuelInput = form.querySelector('input[name="fuel"]');
    const modelSelect = form.querySelector('.js-model-select');

    const setFuel = fuel => {
      fuelInput.value = fuel;
      form.querySelectorAll('.fuel-toggle__btn').forEach(b =>
        b.classList.toggle('active', b.dataset.fuel === fuel));
      modelSelect.innerHTML = '<option value="">Select Model*</option>' +
        MODELS[fuel].map(m => `<option value="${m}">Sierra ${m} – ${fuel === 'petrol' ? 'Petrol' : 'Diesel'}</option>`).join('');
    };

    form.querySelectorAll('.fuel-toggle__btn').forEach(btn =>
      btn.addEventListener('click', () => setFuel(btn.dataset.fuel)));
    setFuel('petrol');

    // Digits only for mobile number
    const phone = form.querySelector('input[name="phone"]');
    phone.addEventListener('input', () => { phone.value = phone.value.replace(/\D/g, '').slice(0, 10); });

    form.querySelectorAll('[required]').forEach(f =>
      f.addEventListener('input', () => f.classList.remove('is-invalid')));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      let valid = true;

      form.querySelectorAll('[required]').forEach(f => {
        const ok = f.value.trim() !== '' && f.checkValidity();
        f.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        msg.className = 'form-msg err';
        msg.textContent = 'Please fill all fields (10-digit mobile number).';
        return;
      }

      const data = Object.fromEntries(new FormData(form));
      console.log('Booking enquiry:', data);
      // TODO: send `data` to your backend / CRM here, e.g.
      // fetch('send-mail.php', { method: 'POST', body: new FormData(form) });

      msg.className = 'form-msg ok';
      msg.textContent = `Thank you ${data.name}! Our team will contact you shortly.`;
      form.reset();
      setFuel('petrol');

      // Go to the thank-you page (details passed in sessionStorage, not in the URL)
      try { sessionStorage.setItem('sierraEnquiry', JSON.stringify({ name: data.name, model: data.model, fuel: data.fuel })); } catch (err) {}
      setTimeout(() => { window.location.href = 'thankyou.html'; }, 900);
    });
  });

  /* ---------- Escape tabs: refresh AOS after switching ---------- */
  document.querySelectorAll('.escape-tabs button').forEach(btn => {
    btn.addEventListener('shown.bs.tab', () => AOS.refresh());
  });
});

/* =========================================================
   SECTION 5 : COLOUR PICKER
   Click a dot -> show the car image with the same data-index
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const cars = document.querySelectorAll('.colour-car');
  const dots = document.querySelectorAll('.colour-dot');
  const nameEl = document.querySelector('.js-colour-name');
  if (!cars.length || !dots.length) return;

  // Warn in the browser console if any image path is wrong
  cars.forEach(img => img.addEventListener('error', () =>
    console.warn('Colour image not found – check file name/path:', img.getAttribute('src'))));

  dots.forEach(dot => {
    dot.style.setProperty('--dot-body', dot.dataset.color);
    dot.style.setProperty('--dot-roof', dot.dataset.roof);

    dot.addEventListener('click', () => {
      const i = dot.dataset.index;
      dots.forEach(d => { d.classList.toggle('active', d === dot); d.setAttribute('aria-checked', d === dot); });
      cars.forEach(car => car.classList.toggle('active', car.dataset.index === i));
      nameEl.textContent = dot.dataset.name;
    });
  });
});

/* =========================================================
   SECTION 6 : FEATURES THAT SIERRA STAYS STRONG
   Click a feature -> matching image + description.
   Auto-plays every 5s; pauses on hover / after a click.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('.strong-features');
  if (!section) return;
  const items = section.querySelectorAll('.sf-item');
  const imgs = section.querySelectorAll('.sf-img');
  const desc = section.querySelector('.js-sf-desc');
  const AUTOPLAY_MS = 5000;   // set to 0 to turn auto-play off
  let current = 0, timer = null, paused = false;

  imgs.forEach(img => img.addEventListener('error', () =>
    console.warn('Feature image not found – check file name/path:', img.getAttribute('src'))));

  function show(i) {
    if (i === current && items[i].classList.contains('active')) return;
    current = i;
    items.forEach((it, n) => it.classList.toggle('active', n === i));
    imgs.forEach((im, n) => im.classList.toggle('active', n === i));
    desc.classList.add('is-changing');
    setTimeout(() => { desc.textContent = items[i].dataset.desc; desc.classList.remove('is-changing'); }, 250);
  }

  function start() {
    if (!AUTOPLAY_MS) return;
    clearInterval(timer);
    timer = setInterval(() => { if (!paused) show((current + 1) % items.length); }, AUTOPLAY_MS);
  }

  items.forEach((it, i) => it.addEventListener('click', () => { show(i); start(); }));
  section.addEventListener('mouseenter', () => paused = true);
  section.addEventListener('mouseleave', () => paused = false);

  // Only auto-play while the section is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { e.isIntersecting ? start() : clearInterval(timer); }, { threshold: 0.3 }).observe(section);
  } else { start(); }
});


/* =========================================================
   SECTION 7 : VARIANTS – "Book Now" pre-selects the model in the form
   ========================================================= */
document.addEventListener('click', e => {
  const btn = e.target.closest('.js-book-variant');
  if (!btn) return;
  const select = document.querySelector('#bookForm .js-model-select');
  if (!select) return;
  const opt = [...select.options].find(o => o.value === btn.dataset.model);
  if (opt) select.value = opt.value;
  setTimeout(() => document.querySelector('#bookForm input[name="name"]')?.focus({ preventScroll: true }), 600);
});

/* =========================================================
   SECTION 9 (and any video with class "js-autoplay"):
   play only while visible on screen
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('video.js-autoplay').forEach(v => {
    v.muted = true;
    const play = () => v.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? play() : v.pause(); }, { threshold: 0.25 }).observe(v);
    } else { play(); }
  });
});

/* =========================================================
   THANK YOU PAGE (thankyou.html)
   Everything below only runs when those elements exist.
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  if (!document.body.classList.contains('ty-page')) return;

  /* ---------- Personalise with the submitted details ---------- */
  try {
    const saved = JSON.parse(sessionStorage.getItem('sierraEnquiry') || 'null');
    if (saved) {
      const first = (saved.name || '').trim().split(' ')[0];
      if (first) document.querySelector('.js-ty-name').textContent = ', ' + first;
      if (saved.model) {
        const fuel = saved.fuel ? ' ' + saved.fuel.charAt(0).toUpperCase() + saved.fuel.slice(1) : '';
        document.querySelector('.js-ty-model').textContent = ' ' + saved.model + fuel;
      }
    }
  } catch (err) {}

  /* ---------- Footer year ---------- */
  const yr = document.querySelector('.js-year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Testimonial slider ---------- */
  document.querySelectorAll('.js-ty-slider').forEach(slider => {
    const track = slider.querySelector('.js-track');
    const prev = slider.querySelector('.js-prev');
    const next = slider.querySelector('.js-next');
    const dotsWrap = slider.querySelector('.js-dots');
    const cards = track.children;

    const perView = () => Math.max(1, Math.round(track.clientWidth / cards[0].getBoundingClientRect().width));
    const pages = () => Math.max(1, Math.ceil(cards.length / perView()));
    const step = () => track.clientWidth + parseFloat(getComputedStyle(track).gap || 0);

    function buildDots() {
      dotsWrap.innerHTML = '';
      const n = pages();
      slider.classList.toggle('is-static', n <= 1);
      for (let i = 0; i < n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        b.addEventListener('click', () => track.scrollTo({ left: i * step(), behavior: 'smooth' }));
        dotsWrap.appendChild(b);
      }
      update();
    }
    function update() {
      const max = track.scrollWidth - track.clientWidth;
      const i = Math.round(track.scrollLeft / step());
      [...dotsWrap.children].forEach((d, n) => d.classList.toggle('active', n === i));
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    }
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', buildDots);
    buildDots();
  });

  /* ---------- YouTube: show thumbnail, load video on click ---------- */
  document.querySelectorAll('.yt-lite').forEach(box => {
    const id = box.dataset.id;
    if (id && !id.startsWith('VIDEO_ID')) {
      box.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
    }
    box.addEventListener('click', () => {
      if (!id || id.startsWith('VIDEO_ID')) { console.warn('Add the YouTube video ID in data-id'); return; }
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.title = box.dataset.title || 'YouTube video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      box.innerHTML = '';
      box.appendChild(iframe);
      box.style.cursor = 'default';
    }, { once: true });
  });
});
