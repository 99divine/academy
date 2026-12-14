/* Keep each original Google Form href as the fallback if this script cannot load. */
(function () {
  'use strict';
  const plans = ['diagnosis-personal', 'diagnosis-team', 'personal-1', 'personal-4',
    'personal-12', 'team-1', 'team-4', 'team-8', 'role-group'];
  const coaches = ['gyomin', 'supreme', 'recommend'];
  const source = 'https://docs.google.com/forms/d/e/1FAIpQLSd738PNvQuBUKwyvN-IblDNBwb-klqbaFOfXgGxkTiOFucQGQ/viewform';
  const links = Array.from(document.querySelectorAll('a[data-ga][href="' + source + '"]'));
  let selectedCoach = 2;
  let selectedPlan = null;

  function updateLinks() {
    const lang = document.documentElement.lang === 'ko' ? 'ko' : 'ja';
    const active = document.querySelector('.cp-tab[aria-selected="true"]');
    const tab = active && active.dataset.tab;
    const defaultPlan = tab === 'team' ? 1 : tab === 'role' ? 8 : 0;
    links.forEach(link => {
      const plan = link.dataset.plan ? plans.indexOf(link.dataset.plan)
        : selectedPlan === null ? defaultPlan : selectedPlan;
      const coach = link.dataset.coach ? coaches.indexOf(link.dataset.coach) : selectedCoach;
      if (plan < 0 || coach < 0) return;
      link.href = 'apply.html?plan=' + plan + '&coach=' + coach + '&lang=' + lang;
      link.removeAttribute('target');
    });
  }

  // If a visitor returns via Back, keep the explicit choice for a second selection.
  links.forEach(link => link.addEventListener('click', () => {
    const coach = coaches.indexOf(link.dataset.coach);
    const plan = plans.indexOf(link.dataset.plan);
    if (coach >= 0) selectedCoach = coach;
    if (plan >= 0) selectedPlan = plan;
    updateLinks();
  }));
  const changes = new MutationObserver(records => {
    if (records.some(r => r.attributeName === 'aria-selected')) selectedPlan = null;
    updateLinks();
  });
  changes.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.querySelectorAll('.cp-tab').forEach(tab =>
    changes.observe(tab, { attributes: true, attributeFilter: ['aria-selected'] }));
  updateLinks();
})();
