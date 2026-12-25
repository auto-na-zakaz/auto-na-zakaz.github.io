/* ==========================================================================
   Lapin Cars — Выкуп Авто (Homepage v2 Interactive Script)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. City & GEO Data ---------- */
  const CITIES = {
    msk: {
      key: 'msk',
      name: 'Москва',
      prep: 'Москве и МО',
      phone: '8 (800) 302-59-21',
      phoneHref: 'tel:+78003025921',
      office: 'г. Москва, Краснопресненская набережная, 12',
      etaShort: 'Выезд по МСК и МО — 30–60 мин',
      districts: [
        { name: 'ЦАО', eta: '25–35 минут', hub: 'дежурит у м. Выставочная' },
        { name: 'ЗАО', eta: '30–40 минут', hub: 'дежурит на Кутузовском пр-те' },
        { name: 'ЮЗАО', eta: '35–45 минут', hub: 'дежурит на Ленинском пр-те' },
        { name: 'САО', eta: '30–45 минут', hub: 'дежурит у м. Динамо' },
        { name: 'СВАО', eta: '35–45 минут', hub: 'дежурит на пр-те Мира' },
        { name: 'ВАО', eta: '40–50 минут', hub: 'дежурит на ш. Энтузиастов' },
        { name: 'ЮАО', eta: '35–45 минут', hub: 'дежурит на Варшавском ш.' },
        { name: 'Одинцово', eta: '40–55 минут', hub: 'выезд с западного поста МКАД' },
        { name: 'Химки', eta: '35–50 минут', hub: 'дежурит у Ленинградского ш.' },
        { name: 'Мытищи', eta: '40–55 минут', hub: 'выезд с Ярославского ш.' }
      ]
    },
    spb: {
      key: 'spb',
      name: 'Санкт-Петербург',
      prep: 'Санкт-Петербурге и ЛО',
      phone: '+7 (812) 640-18-88',
      phoneHref: 'tel:+78126401888',
      office: 'Санкт-Петербург, Заневский пр., 72 к1, ТЦ «Заневский каскад 1», оф. 3-01',
      etaShort: 'Выезд по СПб и ЛО — 30–45 мин',
      districts: [
        { name: 'Центральный', eta: '25–35 минут', hub: 'выезд с Ладожской / центра' },
        { name: 'Приморский', eta: '30–45 минут', hub: 'дежурит у м. Комендантский пр.' },
        { name: 'Московский', eta: '30–40 минут', hub: 'дежурит на Московском пр.' },
        { name: 'Выборгский', eta: '35–45 минут', hub: 'дежурит у м. Озерки' },
        { name: 'Невский', eta: '25–35 минут', hub: 'дежурит на пр. Большевиков' },
        { name: 'Красногвардейский', eta: '20–30 минут', hub: 'рядом с нашим офисом и мастерской' },
        { name: 'Мурино', eta: '35–50 минут', hub: 'дежурит у съезда КАД Север' },
        { name: 'Кудрово', eta: '25–35 минут', hub: 'дежурит у ТЦ Мега Дыбенко' },
        { name: 'Пушкин', eta: '45–60 минут', hub: 'выезд по Пулковскому ш.' }
      ]
    }
  };

  let currentCity = 'msk';
  let currentDistrictIdx = 0;

  function getInitialCity() {
    const q = new URLSearchParams(window.location.search).get('city');
    if (q === 'msk' || q === 'spb') return q;
    const saved = localStorage.getItem('lc_vykup_city');
    if (saved === 'msk' || saved === 'spb') return saved;
    return 'msk';
  }

  function renderDistricts() {
    const c = CITIES[currentCity];
    const pillsWrap = document.querySelector('[data-geo-pills]');
    if (!pillsWrap) return;
    if (currentDistrictIdx >= c.districts.length) currentDistrictIdx = 0;

    pillsWrap.innerHTML = c.districts.map((d, i) => (
      '<button type="button" class="hv-district' + (i === currentDistrictIdx ? ' is-active' : '') +
      '" data-district-idx="' + i + '">' + d.name + '</button>'
    )).join('');

    pillsWrap.querySelectorAll('[data-district-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentDistrictIdx = Number(btn.getAttribute('data-district-idx'));
        renderDistricts();
      });
    });

    const d = c.districts[currentDistrictIdx];
    const set = (sel, txt) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = txt;
    };
    set('[data-geo-district-name]', d.name);
    set('[data-geo-hub]', d.hub);
    set('[data-geo-eta]', d.eta);
    set('[data-geo-office]', c.office);
    set('[data-geo-cta-district]', d.name);
  }

  function applyCity(cityKey) {
    currentCity = CITIES[cityKey] ? cityKey : 'msk';
    currentDistrictIdx = 0;
    localStorage.setItem('lc_vykup_city', currentCity);
    const c = CITIES[currentCity];

    document.querySelectorAll('[data-city-btn]').forEach(btn => {
      const active = btn.getAttribute('data-city-btn') === currentCity;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-city-prep]').forEach(el => { el.textContent = c.prep; });
    document.querySelectorAll('[data-city-name]').forEach(el => { el.textContent = c.name; });
    document.querySelectorAll('[data-city-eta-short]').forEach(el => { el.textContent = c.etaShort; });
    document.querySelectorAll('[data-city-office]').forEach(el => { el.textContent = c.office; });
    document.querySelectorAll('[data-city-phone]').forEach(el => {
      el.textContent = c.phone;
      if (el.tagName === 'A') el.setAttribute('href', c.phoneHref);
    });

    renderDistricts();
    updateHeroSlideCopy(activeSlide);
  }

  document.querySelectorAll('[data-city-btn]').forEach(btn => {
    btn.addEventListener('click', () => applyCity(btn.getAttribute('data-city-btn')));
  });

  /* ---------- 2. Sticky Header & Mobile Drawer ---------- */
  const header = document.querySelector('[data-header]');
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  const burger = document.querySelector('[data-burger]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.textContent = open ? '✕' : '☰';
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.textContent = '☰';
      });
    });
  }

  /* ---------- 3. Full-Screen Hero Slider + Progress Bar ---------- */
  const HERO_SLIDES = [
    {
      title: (c) => 'Выкупим автомобиль в ' + c.prep + ' <em>за 1 час</em> до 95% рынка',
      lead: () => 'Оценим за 5 минут по фото, бесплатно приедем в любой район и выплатим всю сумму по договору купли-продажи сразу на месте.'
    },
    {
      title: () => 'Закроем автокредит или залог в банке <em>в день обращения</em>',
      lead: () => 'Берём на себя запрос справки об остатке долга, погашение кредита и вывод из залога — разницу вы получаете сразу на руки или на счёт.'
    }
  ];

  const slideEls = Array.from(document.querySelectorAll('[data-hero-slide]'));
  const tabEls = Array.from(document.querySelectorAll('[data-slide-tab]'));
  const heroTitleEl = document.querySelector('[data-hero-title]');
  const heroLeadEl = document.querySelector('[data-hero-lead]');
  let activeSlide = 0;
  let slideTimer = null;

  function updateHeroSlideCopy(idx) {
    const c = CITIES[currentCity];
    const data = HERO_SLIDES[idx] || HERO_SLIDES[0];
    if (heroTitleEl) heroTitleEl.innerHTML = data.title(c);
    if (heroLeadEl) heroLeadEl.textContent = data.lead(c);
  }

  function setHeroSlide(idx) {
    activeSlide = (idx + slideEls.length) % slideEls.length;
    slideEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === activeSlide);
      const vid = el.querySelector('video');
      if (!vid) return;
      if (i === activeSlide) {
        if (!vid.getAttribute('src') && vid.dataset.videoSrc) vid.src = vid.dataset.videoSrc;
        if (vid.getAttribute('src')) {
          vid.muted = true;
          try { if (vid.readyState >= 1) vid.currentTime = 0; } catch (e) {}
          const p = vid.play();
          if (p && p.catch) p.catch(() => {});
        }
      } else if (vid.getAttribute('src')) {
        vid.pause();
        try { if (vid.readyState >= 1) vid.currentTime = 0; } catch (e) {}
      }
    });
    tabEls.forEach((tab, i) => {
      tab.classList.remove('is-active');
      if (i === activeSlide) {
        void tab.offsetWidth; // restart progress bar animation
        tab.classList.add('is-active');
      }
    });
    updateHeroSlideCopy(activeSlide);
    clearInterval(slideTimer);
    slideTimer = setInterval(() => setHeroSlide(activeSlide + 1), 7500);
  }

  slideEls.forEach((el, i) => {
    const vid = el.querySelector('video');
    if (!vid) return;
    vid.addEventListener('play', () => {
      if (i !== activeSlide) vid.pause();
    });
  });

  tabEls.forEach((tab, i) => {
    tab.addEventListener('click', () => setHeroSlide(i));
  });

  if (slideEls.length) setHeroSlide(0);

  /* ---------- 4. Express Form in Hero ---------- */
  const expressForm = document.querySelector('[data-express-form]');
  if (expressForm) {
    expressForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.querySelector('[data-express-msg]');
      if (msg) {
        msg.textContent = 'Заявка принята (демо-макет) — оценщик перезвонит через 5 минут с точной вилкой цены.';
        msg.classList.add('is-visible');
      }
    });
  }

  /* ---------- 5. Video Stories Slider & Modal ---------- */
  const STORIES = {
    process: {
      brand: 'BMW',
      title: 'Как проходит сделка за 45 минут',
      price: 'До 95% рынка',
      city: 'Москва и Санкт-Петербург',
      duration: '0:45',
      poster: 'assets/img/hero-garage.jpg',
      timeline: [
        ['00:00', 'Звонок или фото в мессенджер — называем предварительную вилку за 5 минут'],
        ['00:15', 'Бесплатный выезд оценщика: осмотр кузова толщиномером и сканер OBD'],
        ['00:30', 'Проверка по базам ГИБДД/ФССП и подписание официального ДКП от юрлица'],
        ['00:45', 'Моментальный перевод на карту, счёт или наличными — ключи передаёте после оплаты']
      ]
    },
    x1: {
      brand: 'BMW',
      title: 'BMW X1 xDrive20i, 2022',
      price: '2 680 000 ₽',
      city: 'Москва, ЗАО · 45 минут',
      duration: '0:42',
      poster: 'assets/img/car-x1.jpg',
      timeline: [
        ['11:10', 'Клиент прислал фото и VIN в Telegram — предварительная оценка 2,65–2,75 млн ₽'],
        ['11:45', 'Оценщик приехал к бизнес-центру в ЗАО, подтвердил заводской окрас'],
        ['12:15', 'Подписали ДКП и акт приёма-передачи на ООО «АВТОТЕХЦЕНТР ИРИНОВСКИЙ»'],
        ['12:30', 'Перевели 2 680 000 ₽ на карту собственника, авто уехало на площадку']
      ]
    },
    cla: {
      brand: 'Mercedes-Benz',
      title: 'Mercedes-Benz CLA 200, 2021 (в кредите)',
      price: '2 340 000 ₽',
      city: 'Санкт-Петербург, Приморский р-н · 2 часа',
      duration: '1:15',
      poster: 'assets/img/car-cla.jpg',
      timeline: [
        ['13:00', 'Осмотрели авто у дома клиента, остаток долга в банке — 890 000 ₽'],
        ['13:40', 'Вместе с собственником запросили справку и реквизиты на досрочное погашение'],
        ['14:25', 'Погасили кредит напрямую в банк, подписали ДКП и акт'],
        ['15:00', 'Выплатили клиенту разницу 1 450 000 ₽, сняли залог за 2 рабочих дня']
      ]
    },
    tonale: {
      brand: 'Другая марка',
      title: 'Alfa Romeo Tonale, 2023',
      price: '3 120 000 ₽',
      city: 'Москва, ЦАО · 55 минут',
      duration: '0:58',
      poster: 'assets/img/story-tonale.jpg',
      timeline: [
        ['15:00', 'Собственник хотел продать редкую модель без месячного ожидания на досках'],
        ['15:25', 'Встретились у офиса на Краснопресненской набережной'],
        ['15:45', 'Согласовали финальную цену 3 120 000 ₽ без торга «на месте»'],
        ['15:55', 'Выплата наличными через кассу с проверкой купюр и полным пакетом для ФНС']
      ]
    },
    multivan: {
      brand: 'VW',
      title: 'Volkswagen Multivan T7, 2022 (юрлицо)',
      price: '5 450 000 ₽',
      city: 'Санкт-Петербург, Центральный р-н · 1 день',
      duration: '1:08',
      poster: 'assets/img/story-multivan.jpg',
      timeline: [
        ['10:00', 'Осмотр корпоративного минивэна на парковке компании-собственника'],
        ['11:30', 'Юристы согласовали договор купли-продажи с выделением НДС 20%'],
        ['14:15', 'Оплата по безналичному расчёту с расчётного счёта на расчётный счёт'],
        ['16:00', 'Подписание УПД и передача автомобиля по акту приёма-передачи']
      ]
    },
    q2: {
      brand: 'Audi',
      title: 'Audi Q2 35 TFSI, 2021',
      price: '2 090 000 ₽',
      city: 'Москва, Химки · 50 минут',
      duration: '0:49',
      poster: 'assets/img/car-q2.jpg',
      timeline: [
        ['17:05', 'Обращение с сайта — нужно было срочно закрыть сделку до вылета'],
        ['17:40', 'Оценщик приехал в Химки, за 20 минут провёл полную диагностику'],
        ['18:05', 'Оформили ДКП, перевели 2 090 000 ₽ по СБП на счёт клиента'],
        ['18:15', 'Через 6 дней прислали в Telegram подтверждение перерегистрации в ГИБДД']
      ]
    }
  };

  const track = document.querySelector('[data-stories-track]');
  const btnPrev = document.querySelector('[data-stories-prev]');
  const btnNext = document.querySelector('[data-stories-next]');
  if (track && btnPrev && btnNext) {
    btnPrev.addEventListener('click', () => track.scrollBy({ left: -300, behavior: 'smooth' }));
    btnNext.addEventListener('click', () => track.scrollBy({ left: 300, behavior: 'smooth' }));
  }

  const modal = document.querySelector('[data-story-modal]');
  let modalCurrentBrand = 'BMW';

  function openStoryModal(id) {
    const s = STORIES[id];
    if (!s || !modal) return;
    modalCurrentBrand = s.brand;
    modal.querySelector('[data-modal-img]').src = s.poster;
    modal.querySelector('[data-modal-img]').alt = s.title;
    modal.querySelector('[data-modal-duration]').textContent = s.duration;
    modal.querySelector('[data-modal-title]').textContent = s.title;
    modal.querySelector('[data-modal-price]').textContent = s.price;
    modal.querySelector('[data-modal-city]').textContent = s.city;
    modal.querySelector('[data-modal-timeline]').innerHTML = s.timeline
      .map(([t, txt]) => '<li><span>' + t + '</span><div>' + txt + '</div></li>')
      .join('');
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeStoryModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-story]').forEach(btn => {
    btn.addEventListener('click', () => openStoryModal(btn.getAttribute('data-open-story')));
  });

  if (modal) {
    modal.querySelector('[data-modal-close]').addEventListener('click', closeStoryModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeStoryModal();
    });
    const modalCta = modal.querySelector('[data-modal-cta]');
    if (modalCta) {
      modalCta.addEventListener('click', () => {
        closeStoryModal();
        selectCalcBrand(modalCurrentBrand);
        const calcEl = document.getElementById('calc');
        if (calcEl) calcEl.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeStoryModal();
  });

  /* ---------- 6. Interactive Calculator with Sliders + 3-Bar Comparison ---------- */
  const BRAND_BASE = {
    'BMW': 2950000,
    'Mercedes-Benz': 3150000,
    'Audi': 2800000,
    'VW': 2250000,
    'Toyota': 2550000,
    'Kia': 1850000,
    'Hyundai': 1800000,
    'Skoda': 1950000,
    'Другая марка': 2100000
  };

  const COND_MULT = {
    excellent: { k: 1.0, label: 'Отличное состояние' },
    used: { k: 0.90, label: 'С пробегом / мелкие дефекты' },
    credit: { k: 0.94, label: 'В кредите или залоге' },
    dtp: { k: 0.64, label: 'После ДТП / битый' }
  };

  let calcState = {
    brand: 'BMW',
    cond: 'excellent',
    year: 2021,
    km: 65
  };

  const yearSlider = document.querySelector('[data-calc-year]');
  const kmSlider = document.querySelector('[data-calc-km]');

  function fmtRub(n) {
    return Math.round(n / 10000) * 10000;
  }
  function prettyRub(n) {
    return n.toLocaleString('ru-RU') + '\u00A0₽';
  }

  function paintSliderTrack(slider) {
    if (!slider) return;
    const min = Number(slider.min);
    const max = Number(slider.max);
    const val = Number(slider.value);
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.background = 'linear-gradient(90deg, #f5921e ' + pct + '%, rgba(255,255,255,0.12) ' + pct + '%)';
  }

  function updateCalc() {
    const base = BRAND_BASE[calcState.brand] || 2100000;
    const age = Math.max(0, 2026 - calcState.year);
    const ageFactor = Math.max(0.38, Math.pow(0.925, age));
    const kmFactor = Math.max(0.62, 1 - (calcState.km - 10) * 0.00145);
    const condObj = COND_MULT[calcState.cond] || COND_MULT.excellent;

    const market = Math.max(350000, base * ageFactor * kmFactor * condObj.k);
    const oursMid = fmtRub(market * 0.93);
    const oursLow = fmtRub(market * 0.89);
    const oursHigh = fmtRub(market * 0.95);
    const tradeIn = fmtRub(market * 0.78);
    const avito = fmtRub(market * 0.99);

    const set = (sel, txt) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = txt;
    };

    set('[data-year-val]', calcState.year + ' г.');
    set('[data-km-val]', calcState.km + ' 000 км');
    set('[data-calc-range]', oursLow.toLocaleString('ru-RU') + ' – ' + oursHigh.toLocaleString('ru-RU') + '\u00A0₽');
    set('[data-calc-summary]', calcState.brand + ' · ' + calcState.year + ' г. · ' + calcState.km + ' тыс. км · ' + condObj.label);

    set('[data-bar-ours-sum]', prettyRub(oursMid));
    set('[data-bar-trade-sum]', prettyRub(tradeIn));
    set('[data-bar-avito-sum]', prettyRub(avito));

    const maxBar = Math.max(avito, oursHigh, 1);
    const setW = (sel, v) => {
      const el = document.querySelector(sel);
      if (el) el.style.width = Math.min(100, Math.round((v / maxBar) * 100)) + '%';
    };
    setW('[data-bar-ours-fill]', oursMid);
    setW('[data-bar-trade-fill]', tradeIn);
    setW('[data-bar-avito-fill]', avito);

    paintSliderTrack(yearSlider);
    paintSliderTrack(kmSlider);
  }

  function selectCalcBrand(brandName) {
    const known = BRAND_BASE[brandName] ? brandName : 'Другая марка';
    calcState.brand = known;
    document.querySelectorAll('[data-calc-brand]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-calc-brand') === known);
    });
    updateCalc();
  }

  document.querySelectorAll('[data-calc-brand]').forEach(btn => {
    btn.addEventListener('click', () => selectCalcBrand(btn.getAttribute('data-calc-brand')));
  });

  document.querySelectorAll('[data-calc-cond]').forEach(btn => {
    btn.addEventListener('click', () => {
      calcState.cond = btn.getAttribute('data-calc-cond');
      document.querySelectorAll('[data-calc-cond]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateCalc();
    });
  });

  if (yearSlider) {
    yearSlider.addEventListener('input', () => {
      calcState.year = Number(yearSlider.value);
      updateCalc();
    });
  }
  if (kmSlider) {
    kmSlider.addEventListener('input', () => {
      calcState.km = Number(kmSlider.value);
      updateCalc();
    });
  }

  const calcForm = document.querySelector('[data-calc-form]');
  if (calcForm) {
    calcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.querySelector('[data-calc-msg]');
      if (msg) {
        msg.textContent = 'Оценка зафиксирована (демо-макет) — свяжемся в течение 5 минут.';
        msg.classList.add('is-visible');
      }
    });
  }

  updateCalc();

  /* ---------- 7. Live Brand Search ---------- */
  const brandSearch = document.querySelector('[data-brand-search]');
  const brandTags = Array.from(document.querySelectorAll('[data-brand-tag]'));
  const brandCount = document.querySelector('[data-brand-count]');
  const brandEmpty = document.querySelector('[data-brand-empty]');

  if (brandSearch && brandTags.length) {
    const filterBrands = () => {
      const q = brandSearch.value.trim().toLowerCase();
      let visible = 0;
      brandTags.forEach(tag => {
        const match = !q || tag.textContent.toLowerCase().includes(q);
        tag.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      if (brandCount) brandCount.textContent = visible + ' из ' + brandTags.length;
      if (brandEmpty) brandEmpty.classList.toggle('is-visible', visible === 0);
    };
    brandSearch.addEventListener('input', filterBrands);
    filterBrands();

    brandTags.forEach(tag => {
      tag.addEventListener('click', () => {
        selectCalcBrand(tag.textContent.trim());
        const calcEl = document.getElementById('calc');
        if (calcEl) calcEl.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* ---------- 8. Legal Document Tabs ---------- */
  const docTabs = Array.from(document.querySelectorAll('[data-doc-tab]'));
  const docPanes = Array.from(document.querySelectorAll('[data-doc-pane]'));
  docTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-doc-tab');
      docTabs.forEach(t => t.classList.toggle('is-active', t === tab));
      docPanes.forEach(p => p.classList.toggle('is-active', p.getAttribute('data-doc-pane') === target));
    });
  });

  /* ---------- 9. FAQ Accordion ---------- */
  document.querySelectorAll('[data-faq-q]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.hv-faq-item');
      const isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  /* ---------- 10. Safe Scroll Reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll('.hv-reveal'));
  if ('IntersectionObserver' in window && revealEls.length) {
    document.documentElement.classList.add('hv-js-ready');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '80px 0px' });

    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) {
        el.classList.add('is-visible');
      } else {
        io.observe(el);
      }
    });

    // Failsafe: never leave anything hidden on full-page captures
    setTimeout(() => {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }, 900);
  }

  /* Init City */
  applyCity(getInitialCity());

  /* ---------- 11. Mobile homepage: section scroll-snap + swipe carousels ---------- */
  (function initMobileSnap() {
    const root = document.documentElement;
    if (!root.classList.contains('hv-snap-home')) return;
    const mq = window.matchMedia('(max-width: 768px)');

    // FAQ (reviews) + FAQ block: split into its own snap screen on mobile only
    const reviewsSection = document.querySelector('[data-wp-block="acf/reviews-faq"]');
    let faqSection = null;
    if (reviewsSection) {
      const faqWrap = reviewsSection.querySelector('.hv-faq');
      const faqBlock = faqWrap ? faqWrap.parentElement : null;
      if (faqBlock && faqBlock !== reviewsSection) {
        faqSection = document.createElement('section');
        faqSection.className = 'hv-section hv-section--tone-mid hv-faq-section';
        faqSection.setAttribute('data-wp-block', 'acf/faq');
        faqSection.setAttribute('data-snap-faq', '');
        const inner = document.createElement('div');
        inner.className = 'hv-wrap';
        faqSection.appendChild(inner);
        faqSection._faqBlock = faqBlock;
        faqSection._faqHome = faqBlock.parentElement;
        faqSection._inner = inner;
        reviewsSection.parentElement.insertBefore(faqSection, reviewsSection.nextSibling);
      }
    }

    const carousels = [
      { sel: '[data-wp-block="acf/video-stories"] .hv-stories-track', hint: 'листайте' },
      { sel: '.hv-bento', hint: 'листайте услуги' },
      { sel: '.hv-cases-grid', hint: 'листайте кейсы' },
      { sel: '.hv-steps', hint: 'листайте этапы' },
      { sel: '.hv-reviews-grid', hint: 'листайте отзывы' }
    ];
    const built = [];

    carousels.forEach(cfg => {
      const track = document.querySelector(cfg.sel);
      if (!track) return;
      track.classList.add('hv-snap-car');
      const items = Array.from(track.children);
      const ind = document.createElement('div');
      ind.className = 'hv-snap-ind';
      ind.setAttribute('aria-hidden', 'true');
      ind.innerHTML = items.map((_, i) => '<span class="hv-snap-ind__dot' + (i === 0 ? ' is-active' : '') + '"></span>').join('') +
        '<span class="hv-snap-ind__count hv-num">1 / ' + items.length + '</span>' +
        '<span class="hv-snap-ind__hint">· ' + cfg.hint + ' →</span>';
      track.insertAdjacentElement('afterend', ind);
      const dots = Array.from(ind.querySelectorAll('.hv-snap-ind__dot'));
      const count = ind.querySelector('.hv-snap-ind__count');
      const update = () => {
        const left = track.scrollLeft;
        let best = 0, bestDist = Infinity;
        items.forEach((it, i) => {
          const d = Math.abs(it.offsetLeft - items[0].offsetLeft - left);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        if (left + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
        dots.forEach((d, i) => d.classList.toggle('is-active', i === best));
        count.textContent = (best + 1) + ' / ' + items.length;
      };
      track.addEventListener('scroll', () => window.requestAnimationFrame(update), { passive: true });
      built.push({ track, ind, update });
    });

    function placeFaq() {
      if (!faqSection) return;
      if (mq.matches) {
        faqSection._inner.appendChild(faqSection._faqBlock);
        faqSection.style.display = '';
      } else {
        faqSection._faqHome.appendChild(faqSection._faqBlock);
        faqSection.style.display = 'none';
      }
    }
    placeFaq();
    if (mq.addEventListener) mq.addEventListener('change', placeFaq);

    // FAQ on mobile: only one answer open at a time
    document.querySelectorAll('[data-faq-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!mq.matches) return;
        const item = btn.closest('.hv-faq-item');
        if (!item || !item.classList.contains('is-open')) return;
        const list = item.parentElement;
        list.querySelectorAll('.hv-faq-item.is-open').forEach(other => {
          if (other === item) return;
          other.classList.remove('is-open');
          const q = other.querySelector('[data-faq-q]');
          if (q) q.setAttribute('aria-expanded', 'false');
        });
      });
    });

    built.forEach(b => b.update());
  })();

})();
