/* ==========================================================================
   Lapin Cars — Inner Pages v2 Helpers (forms & category filters)
   ========================================================================== */
(function () {
  'use strict';

  /* Additional forms on inner pages */
  document.querySelectorAll('[data-inner-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.parentElement.querySelector('[data-form-msg]') || form.querySelector('[data-form-msg]');
      if (msg) {
        msg.textContent = 'Заявка принята (демо-макет) — оценщик перезвонит через 5 минут с предварительной вилкой цены.';
        msg.classList.add('is-visible');
      }
    });
  });

  /* Filterable grids (cases, reviews, blog) */
  document.querySelectorAll('[data-filter-group]').forEach(group => {
    const buttons = Array.from(group.querySelectorAll('[data-filter-btn]'));
    const targetId = group.getAttribute('data-filter-group');
    const container = document.querySelector('[data-filter-target="' + targetId + '"]');
    if (!container) return;
    const items = Array.from(container.querySelectorAll('[data-filter-item]'));

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-filter-btn');
        buttons.forEach(b => b.classList.toggle('is-active', b === btn));
        items.forEach(item => {
          const tags = (item.getAttribute('data-tags') || '').split(',').map(s => s.trim());
          const show = val === 'all' || tags.includes(val);
          item.classList.toggle('is-hidden', !show);
        });
      });
    });
  });
})();
