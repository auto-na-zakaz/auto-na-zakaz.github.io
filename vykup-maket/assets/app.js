/* Lapin Cars Выкуп Авто — Интерактив макета (город, калькулятор, фильтры, FAQ, меню) */
(function () {
  const CITIES = {
    msk: {
      key: 'msk',
      name: 'Москва',
      prep: 'Москве и МО',
      gen: 'Москвы и Московской области',
      phone: '8 (800) 302-59-21',
      phoneHref: 'tel:+78003025921',
      address: 'г. Москва, Краснопресненская набережная, 12',
      eta: 'Выезд оценщика по МСК и МО — 30–60 мин',
      zones: 'ЦАО, САО, СВАО, ВАО, ЮВАО, ЮАО, ЮЗАО, ЗАО, СЗАО, Новая Москва, Химки, Мытищи, Одинцово, Балашиха, Подольск, Королёв'
    },
    spb: {
      key: 'spb',
      name: 'Санкт-Петербург',
      prep: 'Санкт-Петербурге и ЛО',
      gen: 'Санкт-Петербурга и Ленинградской области',
      phone: '+7 (812) 640-18-88',
      phoneHref: 'tel:+78126401888',
      address: 'Санкт-Петербург, Заневский пр., д. 72, к. 1, ТЦ «Заневский каскад 1», офис 3-01 (3 этаж)',
      eta: 'Выезд оценщика по СПб и ЛО — 30–45 мин',
      zones: 'Все 18 районов СПб, Мурино, Кудрово, Всеволожск, Пушкин, Колпино, Гатчина, Выборг, Петергоф, Сестрорецк'
    }
  };

  function getInitialCity() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('city');
    if (q === 'msk' || q === 'spb') return q;
    const saved = localStorage.getItem('lc_vykup_city');
    if (saved === 'msk' || saved === 'spb') return saved;
    return 'msk';
  }

  function applyCity(cityKey) {
    const c = CITIES[cityKey] || CITIES.msk;
    localStorage.setItem('lc_vykup_city', c.key);

    document.querySelectorAll('[data-city-btn]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-city-btn') === c.key);
      btn.setAttribute('aria-pressed', btn.getAttribute('data-city-btn') === c.key ? 'true' : 'false');
    });

    document.querySelectorAll('[data-city-name]').forEach(el => { el.textContent = c.name; });
    document.querySelectorAll('[data-city-prep]').forEach(el => { el.textContent = c.prep; });
    document.querySelectorAll('[data-city-gen]').forEach(el => { el.textContent = c.gen; });
    document.querySelectorAll('[data-city-address]').forEach(el => { el.textContent = c.address; });
    document.querySelectorAll('[data-city-eta]').forEach(el => { el.textContent = c.eta; });
    document.querySelectorAll('[data-city-zones]').forEach(el => { el.textContent = c.zones; });
    document.querySelectorAll('[data-city-phone]').forEach(el => {
      el.textContent = c.phone;
      if (el.tagName === 'A') el.setAttribute('href', c.phoneHref);
    });
  }

  document.querySelectorAll('[data-city-btn]').forEach(btn => {
    btn.addEventListener('click', () => applyCity(btn.getAttribute('data-city-btn')));
  });
  applyCity(getInitialCity());

  // Mobile menu
  const burger = document.querySelector('[data-burger]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // FAQ Accordion
  document.querySelectorAll('.lc-faq__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.lc-faq__item');
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  // Buyout Calculator
  const calcForm = document.querySelector('[data-calc-form]');
  if (calcForm) {
    const BRAND_BASE = {
      'BMW': 3400000,
      'Mercedes-Benz': 3600000,
      'Audi': 3100000,
      'Porsche': 6200000,
      'Volkswagen': 2150000,
      'Toyota': 2750000,
      'Kia': 1750000,
      'Hyundai': 1680000,
      'Skoda': 1900000,
      'Geely': 2100000,
      'Chery': 1850000,
      'Другая марка': 1600000
    };
    const COND_MULT = {
      'excellent': { k: 0.94, label: 'Отличное (до 95% рынка)' },
      'good': { k: 0.89, label: 'Хорошее (мелкие следы эксплуатации)' },
      'credit': { k: 0.90, label: 'В кредите / залоге (гасим долг сами)' },
      'dtp': { k: 0.68, label: 'После ДТП / требует кузовного ремонта' },
      'broken': { k: 0.58, label: 'Не на ходу / неисправность ДВС или КПП' }
    };

    const fmt = n => Math.round(n / 10000) * 10000;
    const fmtRub = n => fmt(n).toLocaleString('ru-RU') + ' ₽';

    function recalc() {
      const brand = calcForm.querySelector('[name="brand"]').value;
      const year = parseInt(calcForm.querySelector('[name="year"]').value, 10) || 2021;
      const mileage = parseInt(calcForm.querySelector('[name="mileage"]').value, 10) || 65000;
      const cond = calcForm.querySelector('[name="condition"]').value || 'excellent';

      const base = BRAND_BASE[brand] || 1800000;
      const age = Math.max(0, 2026 - year);
      const ageFactor = Math.max(0.32, Math.pow(0.915, age));
      const kmFactor = Math.max(0.65, 1 - (mileage / 450000));
      const condObj = COND_MULT[cond] || COND_MULT.excellent;

      const mid = base * ageFactor * kmFactor * condObj.k;
      const low = mid * 0.94;
      const high = mid * 1.04;

      const priceEl = document.querySelector('[data-calc-price]');
      const condEl = document.querySelector('[data-calc-cond]');
      const timeEl = document.querySelector('[data-calc-time]');
      if (priceEl) priceEl.textContent = fmtRub(low) + ' — ' + fmtRub(high);
      if (condEl) condEl.textContent = condObj.label;
      if (timeEl) timeEl.textContent = cond === 'credit' ? '2–3 часа (с закрытием кредита)' : '1–2 часа в день обращения';
    }

    calcForm.addEventListener('input', recalc);
    calcForm.addEventListener('change', recalc);
    recalc();
  }

  // Demo form submission handler
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const res = form.querySelector('.lc-form-result');
      if (res) {
        res.classList.add('is-visible');
      }
    });
  });

  // Category / City filters (Cases, Blog, Reviews)
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const targetName = group.getAttribute('data-filter-group');
    const items = document.querySelectorAll('[data-filter-item="' + targetName + '"]');
    group.querySelectorAll('[data-filter-val]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-filter-val');
        group.querySelectorAll('[data-filter-val]').forEach(b => b.classList.toggle('is-active', b === btn));
        items.forEach(item => {
          const tags = (item.getAttribute('data-tags') || '').split(',');
          const show = val === 'all' || tags.includes(val);
          item.style.display = show ? '' : 'none';
        });
      });
    });
  });
})();
