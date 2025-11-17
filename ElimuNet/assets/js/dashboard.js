const API_BASE_DASH = 'http://localhost:4000/api';

const materialsData = {
  notes: [],
  books: [],
  papers: [],
  schemes: [],
  videos: [],
  quizzes: []
};

const filterTypes = ['notes', 'books', 'papers', 'schemes'];
const filterState = filterTypes.reduce((acc, type) => {
  acc[type] = { search: '', classLevel: 'all', subject: 'all', topic: 'all' };
  return acc;
}, {});

const createCard = (item, type) => {
  const meta = item.subject
    ? `<p class="resource-meta">${item.subject}${item.classLevel ? ' • ' + item.classLevel : ''}</p>`
    : '';
  const description = item.description
    ? `<p>${item.description}</p>`
    : `<p class="muted">${item.topic ? 'Topic: ' + item.topic : ''}</p>`;
  const fileUrl = item.fileUrl || '#';

  let actions = '';
  if (type === 'quizzes') {
    actions = `
      <div class="card-actions">
        <button class="btn btn-primary" type="button">Take Quiz</button>
      </div>
    `;
  } else if (type === 'videos') {
    actions = `
      <div class="card-actions">
        <a class="btn btn-primary" href="${item.fileUrl || '#'}" target="_blank" rel="noopener" ${
      item.fileUrl ? '' : 'aria-disabled="true"'
    }>Watch</a>
        <a class="btn btn-secondary" href="${item.fileUrl || '#'}" ${
      item.fileUrl ? 'download' : 'aria-disabled="true"'
    }>Download</a>
      </div>
    `;
  } else {
    actions = `
      <div class="card-actions">
        <a class="btn btn-primary" href="${fileUrl}" target="_blank" rel="noopener" ${
      item.fileUrl ? '' : 'aria-disabled="true"'
    }>View</a>
        <a class="btn btn-secondary" href="${fileUrl}" ${
      item.fileUrl ? 'download' : 'aria-disabled="true"'
    }>Download</a>
      </div>
    `;
  }

  return `
    <article class="resource-card" data-class="${item.classLevel || ''}" data-subject="${
    item.subject || ''
  }" data-topic="${item.topic || ''}">
      <h3>${item.title}</h3>
      ${meta}
      ${description}
      ${actions}
    </article>
  `;
};

const renderList = (type, data) => {
  const container = document.querySelector(`[data-list="${type}"]`);
  if (!container) return;
  if (!data.length) {
    container.innerHTML = '<p class="muted">No resources match your filters yet.</p>';
    return;
  }
  container.innerHTML = data.map((item) => createCard(item, type)).join('');
};

const populateFilterOptions = (type) => {
  const data = materialsData[type];
  if (!data) return;
  const uniqueValues = (key) => [...new Set(data.map((item) => item[key]))].filter(Boolean).sort();

  const classSelect = document.querySelector(`[data-filter="class"][data-target="${type}"]`);
  const subjectSelect = document.querySelector(`[data-filter="subject"][data-target="${type}"]`);
  const topicSelect = document.querySelector(`[data-filter="topic"][data-target="${type}"]`);

  const fillOptions = (select, values) => {
    if (!select) return;
    values.forEach((value) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  };

  fillOptions(classSelect, uniqueValues('classLevel'));
  fillOptions(subjectSelect, uniqueValues('subject'));
  fillOptions(topicSelect, uniqueValues('topic'));
};

const applyFilters = (type) => {
  const data = materialsData[type];
  if (!data) return;
  const { search, classLevel, subject, topic } = filterState[type];
  const filtered = data.filter((item) => {
    const matchesSearch = `${item.title} ${item.description}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesClass = classLevel === 'all' || item.classLevel === classLevel;
    const matchesSubject = subject === 'all' || item.subject === subject;
    const matchesTopic = topic === 'all' || item.topic === topic;
    return matchesSearch && matchesClass && matchesSubject && matchesTopic;
  });
  renderList(type, filtered);
};

const initFilters = () => {
  filterTypes.forEach((type) => {
    populateFilterOptions(type);
    applyFilters(type);

    const searchInput = document.querySelector(`[data-search="${type}"]`);
    const classSelect = document.querySelector(`[data-filter="class"][data-target="${type}"]`);
    const subjectSelect = document.querySelector(
      `[data-filter="subject"][data-target="${type}"]`
    );
    const topicSelect = document.querySelector(`[data-filter="topic"][data-target="${type}"]`);

    searchInput?.addEventListener('input', (event) => {
      filterState[type].search = event.target.value.trim();
      applyFilters(type);
    });

    classSelect?.addEventListener('change', (event) => {
      filterState[type].classLevel = event.target.value;
      applyFilters(type);
    });

    subjectSelect?.addEventListener('change', (event) => {
      filterState[type].subject = event.target.value;
      applyFilters(type);
    });

    topicSelect?.addEventListener('change', (event) => {
      filterState[type].topic = event.target.value;
      applyFilters(type);
    });
  });
};

const renderStaticSections = () => {
  renderList('videos', materialsData.videos);
  renderList('quizzes', materialsData.quizzes);
};

const loadMaterialsFromBackend = () => {
  return fetch(`${API_BASE_DASH}/materials`)
    .then((res) => res.json())
    .then((data) => {
      if (!data.materials) return;

      Object.keys(materialsData).forEach((key) => {
        materialsData[key] = [];
      });

      data.materials.forEach((m) => {
        if (!materialsData[m.type]) return;
        materialsData[m.type].push({
          title: m.title,
          description: m.description,
          classLevel: m.classLevel,
          subject: m.subject,
          topic: m.topic,
          fileUrl: m.fileUrl
        });
      });
      filterTypes.forEach((type) => applyFilters(type));
      renderStaticSections();
    })
    .catch(() => {
      filterTypes.forEach((type) => applyFilters(type));
      renderStaticSections();
    });
};

const initSidebarLinks = () => {
  const sidebar = document.querySelector('.sidebar');
  const links = sidebar?.querySelectorAll('[data-section-link]');
  const panels = document.querySelectorAll('[data-section-panel]');

  const showPanel = (id) => {
    panels.forEach((panel) => {
      const isTarget = panel.id === id;
      panel.classList.toggle('active', isTarget);
      panel.setAttribute('aria-hidden', !isTarget);
    });
  };

  links?.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.dataset.sectionLink;
      links.forEach((anchor) => anchor.classList.remove('active'));
      link.classList.add('active');
      showPanel(targetId);
      sidebar?.classList.remove('open');
    });
  });

  const defaultActive = sidebar?.querySelector('[data-section-link].active');
  if (defaultActive) {
    showPanel(defaultActive.dataset.sectionLink);
  } else {
    showPanel('notes');
  }
};

const initSidebarToggle = () => {
  const sidebar = document.querySelector('.sidebar');
  const toggleButtons = document.querySelectorAll('.sidebar-toggle');
  toggleButtons.forEach((btn) =>
    btn.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
    })
  );

  document.addEventListener('click', (event) => {
    if (!sidebar?.classList.contains('open')) return;
    if (!sidebar.contains(event.target) && !event.target.closest('.sidebar-toggle')) {
      sidebar.classList.remove('open');
    }
  });
};

const initPhotoUpload = () => {
  const trigger = document.getElementById('triggerUpload');
  const input = document.getElementById('photoUpload');
  const preview = document.getElementById('profilePhoto');

  trigger?.addEventListener('click', () => input?.click());

  input?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

const initUploadForm = (user) => {
  const form = document.getElementById('upload-form');
  if (!form) return;

  const feedback = form.querySelector('.form-feedback');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!user || user.role !== 'teacher') {
      feedback.textContent = 'Only teachers can upload materials.';
      return;
    }

    const formData = new FormData(form);
    const title = (formData.get('title') || '').toString().trim();
    const type = formData.get('type');

    if (!title || !type) {
      feedback.textContent = 'Please provide a title and material type.';
      return;
    }

    const token = localStorage.getItem('elimunetToken');

    fetch(`${API_BASE_DASH}/materials`, {
      method: 'POST',
      headers: {
        Authorization: token ? `Bearer ${token}` : ''
      },
      body: formData
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          feedback.textContent = data.error || 'Unable to upload material.';
          return;
        }
        feedback.textContent = 'Material uploaded successfully.';
        form.reset();
        loadMaterialsFromBackend();
      })
      .catch(() => {
        feedback.textContent = 'Network error. Please try again.';
      });
  });
};

const initNavShadow = () => {
  const mainArea = document.querySelector('.dashboard-main');
  if (!mainArea) return;

  const attach = () => {
    const nav = document.querySelector('.primary-nav');
    if (!nav) {
      setTimeout(attach, 100);
      return;
    }

    const toggleShadow = () => {
      if (mainArea.scrollTop > 8) {
        nav.classList.add('nav-scrolled');
      } else {
        nav.classList.remove('nav-scrolled');
      }
    };

    mainArea.addEventListener('scroll', toggleShadow);
    toggleShadow();
  };

  attach();
};

const requireAuth = () => {
  const raw = localStorage.getItem('elimunetUser');
  if (!raw) {
    window.location.href = 'login.html';
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem('elimunetUser');
    window.location.href = 'login.html';
    return null;
  }
};

const hydrateUserUI = (user) => {
  if (!user) return;
  const namePlaceholders = document.querySelectorAll('[data-user-name]');
  namePlaceholders.forEach((el) => {
    el.textContent = user.fullName || 'Learner';
  });
  const emailEl = document.getElementById('profileEmail');
  if (emailEl && !emailEl.dataset.locked) {
    emailEl.value = user.email || emailEl.value;
    emailEl.dataset.locked = 'true';
  }
  const nameEl = document.getElementById('profileName');
  if (nameEl && !nameEl.dataset.locked) {
    nameEl.value = user.fullName || nameEl.value;
    nameEl.dataset.locked = 'true';
  }
  const roleEl = document.getElementById('profileRole');
  if (roleEl && user.role) {
    roleEl.value = user.role;
  }

  if (user.role !== 'teacher') {
    document.querySelectorAll('[data-teacher-only]').forEach((el) => {
      el.style.display = 'none';
    });
  }
};

const initDashboard = () => {
  const user = requireAuth();
  hydrateUserUI(user);
  initSidebarToggle();
  initSidebarLinks();
  initFilters();
  loadMaterialsFromBackend();
  initPhotoUpload();
  initNavShadow();
  initUploadForm(user);

  const logoutLink = document.getElementById('logout-link');
  if (logoutLink) {
    logoutLink.addEventListener('click', () => {
      localStorage.removeItem('elimunetToken');
      localStorage.removeItem('elimunetUser');
    });
  }
};

document.addEventListener('DOMContentLoaded', initDashboard);
