const loadComponent = async (selector, file) => {
  const host = document.querySelector(selector);
  if (!host) return;

  try {
    const response = await fetch(file);
    const html = await response.text();
    host.innerHTML = html;

    if (file.includes('navbar')) {
      initNavbarInteractions(host);
    }

    if (file.includes('footer')) {
      const year = host.querySelector('#current-year');
      if (year) year.textContent = new Date().getFullYear();
    }
  } catch (error) {
    console.error(`Failed to load ${file}`, error);
  }
};

const initNavbarInteractions = (root) => {
  const toggle = root.querySelector('.nav-toggle');
  const links = root.querySelector('.nav-links');

  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
};

document.addEventListener('DOMContentLoaded', () => {
  loadComponent('#navbar-placeholder', 'components/navbar.html');
  loadComponent('#footer-placeholder', 'components/footer.html');

  const scrollButtons = document.querySelectorAll('[data-scroll-target]');
  scrollButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.scrollTarget);
      target?.scrollIntoView({ behavior: 'smooth' });
    });
  });
});
